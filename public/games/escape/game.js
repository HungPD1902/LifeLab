'use strict';
const $=s=>document.querySelector(s), assets='assets/';
// Three 4 × 5 maps (Figma "Board game 4"). Cells are numbered row by row from 0; edges are
// the barriers between a cell and the one below it: 'wall' (orange bar), 'door' (wooden
// plank, check it first) or 'hot' (a door with fire behind it). The stairs are under the
// bottom-right cell, the lift under the bottom-left one. Shortest routes: 10 + 8 + 9 = 27
// steps (the last step down to the stairs counts); all three share 32.
const levels=[
 {title:'Tìm lối thang bộ',cols:4,rows:5,start:2,exit:19,elevator:16,fire:[3,4,11],smoke:[0,5,7],walls:[],edges:[[8,12,'door'],[9,13,'wall'],[10,14,'hot'],[11,15,'wall']]},
 {title:'Cánh cửa nóng',cols:4,rows:5,start:2,exit:19,elevator:16,towel:1,fire:[0,3,4],smoke:[6,7,9,10],walls:[],edges:[[8,12,'hot'],[9,13,'wall'],[10,14,'wall'],[11,15,'door']]},
 {title:'Gọi cứu hộ 114',cols:4,rows:5,start:1,exit:19,elevator:16,towel:6,phone:13,fire:[0,3,9,15],smoke:[5,7,10,12],walls:[],edges:[[12,16,'wall'],[13,17,'door'],[14,18,'wall'],[15,19,'wall']]}
];
const MOVES=32,BEST=27;
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
let phonePenalty=0;
let stage=0,pos,moves=MOVES,towel,called,checked,hotSeen,hinted=-1,score=0,completed=new Set(),sound=false,audio,finished=false,visited=new Set();
try{sound=localStorage.getItem('rescue-sound')==='true'}catch{}
function beep(){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);o.frequency.value=520;o.start();o.stop(audio.currentTime+.1)}catch{}}
function say(s){$('#status').textContent=s}
function modal(title,body,buttons,icon='icon.PNG'){const prev=document.activeElement;document.querySelector('.modal').classList.remove('art-modal');$('#modalActions').className='';$('#modalTitle').textContent=title;$('#modalBody').innerHTML=body;$('#modalIcon').innerHTML=icon?`<img src="${assets+icon}" alt="">`:'';$('#modalActions').replaceChildren();buttons.forEach(([label,fn,secondary])=>{let b=document.createElement('button');b.textContent=label;b.className=secondary?'secondary':'';b.onclick=()=>{$('#overlay').hidden=true;fn?.();if($('#overlay').hidden)prev?.focus()};$('#modalActions').append(b)});$('#overlay').hidden=false;$('#overlay button, #overlay input')?.focus()}
function artPopup(kind,title,buttons){
 modal(title,'',buttons,null);
 const panel=document.querySelector('.modal');panel.classList.add('art-modal');panel.dataset.popup=kind;
 $('#modalBody').innerHTML=`<img class=popup-art src="${assets}popup-${kind}.svg" alt="${title}">`;
 $('#modalActions').className=buttons.length===2?'art-actions pair':'art-actions';
}
function start(n=0){if(n===0){moves=MOVES;completed.clear();score=0;phonePenalty=0}finished=false;stage=n;pos=levels[n].start;visited=new Set();towel=false;called=false;checked=false;hotSeen=0;hinted=-1;$('#overlay').hidden=true;render();say(n?'Hãy nhặt khăn gần vị trí xuất phát.':'Dùng D-Pad để di chuyển. Mỗi ô đi được tốn 1 lượt.');introduceStage(n)}
function type(i){let l=levels[stage];if(l.fire.includes(i))return['v2/fire.webp','Lửa'];if(l.smoke?.includes(i))return['v2/smoke.webp','Khói'];if(l.walls.includes(i))return[null,'Tường'];if(i===l.hot)return[hotSeen?'smoke.GIF':'door.PNG',hotSeen?'Cửa nóng':'Cửa'];if(i===l.towel&&!towel)return['v2/towel.png',stage===2?'Khăn ướt':'Khăn'];if(i===l.phone)return['v2/phone.png',called?'Đã gọi 114':'Điện thoại'];return[null,'']}
// "Lượt đi" pill (Figma "Game 2 map2"): its colour and icon follow the shared moves left.
const moveIcons={ok:'<circle cx="17.5" cy="17.5" r="17.5" fill="#449400"/><path d="M10 18l5 5 10-11" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',alert:'<circle cx="17.5" cy="17.5" r="17.5" fill="var(--mark)"/><rect x="15" y="7.5" width="5" height="14" rx="2.5" fill="#fff"/><circle cx="17.5" cy="26.5" r="2.6" fill="#fff"/>',danger:'<path d="M14.1 4.4a4 4 0 0 1 6.9 0l13 22.6a4 4 0 0 1-3.5 6H4.5A4 4 0 0 1 1 27L14.1 4.4z" fill="var(--mark)"/><rect x="15" y="11" width="5" height="12" rx="2.5" fill="#fff"/><circle cx="17.5" cy="27.4" r="2.6" fill="#fff"/>'};
function renderMoves(){const level=moves>12?'ok':moves>6?'warn':moves>3?'low':'danger',box=$('.moves');$('#moves').textContent=moves+'/'+MOVES;if(box.dataset.level===level)return;box.dataset.level=level;box.classList.remove('ok','warn','low','danger');box.classList.add(level);$('#hint').innerHTML=`<svg viewBox="0 0 35 35" aria-hidden="true">${moveIcons[level==='ok'?'ok':level==='danger'?'danger':'alert']}</svg>`}
// The player is one sprite above the board that slides from cell to cell (with a small hop)
// instead of being redrawn inside the new cell; a new stage or a resize puts it in place.
let hero,heroAt=null;
function placeHero(){const wrap=$('.board-wrap'),board=$('#board'),cell=board.children[pos];if(!cell)return;if(!hero){hero=document.createElement('div');hero.className='hero';hero.setAttribute('aria-hidden','true');hero.innerHTML='<img alt="">'}if(hero.parentNode!==wrap)wrap.append(hero);const img=hero.firstChild,src=assets+(towel?'v2/hero-towel.png':'icon.PNG');if(img.getAttribute('src')!==src)img.setAttribute('src',src);const moved=heroAt!==null&&heroAt.stage===stage&&heroAt.pos!==pos,to=`translate(${board.offsetLeft+cell.offsetLeft}px,${board.offsetTop+cell.offsetTop}px)`;hero.classList.toggle('towel',!!towel);hero.style.width=cell.offsetWidth+'px';hero.style.height=cell.offsetHeight+'px';if(moved){hero.style.transform=to;img.classList.remove('hop');void img.offsetWidth;img.classList.add('hop')}else{hero.style.transition='none';hero.style.transform=to;void hero.offsetWidth;hero.style.transition=''}heroAt={stage,pos}}
addEventListener('resize',()=>{if(heroAt)placeHero()});
function render(){let l=levels[stage];renderMoves();$('#stages').replaceChildren();let stageButton=document.createElement('button');stageButton.innerHTML=`<span>Màn</span><span class="stage-number">${stage+1}/3</span>`;stageButton.className='active';stageButton.setAttribute('aria-current','step');stageButton.onclick=()=>modal('Hành trình thoát hiểm',`<p>Màn ${stage+1}/3 · Còn ${moves} lượt dùng chung.</p>`,[['Tiếp tục chơi'],['Chơi lại từ màn 1',()=>start(0),true]],null);$('#stages').append(stageButton);$('#board').style.gridTemplateColumns=`repeat(${l.cols},1fr)`;$('#board').style.gridTemplateRows=`repeat(${l.rows},1fr)`;$('#stairExit').classList.remove('hinted');$('#exits').style.setProperty('--cols',l.cols);$('#elevatorExit').style.gridColumn='1';$('#stairExit').style.gridColumn=String(l.cols);$('#board').replaceChildren();for(let i=0;i<l.cols*l.rows;i++){let [img,label]=type(i),c=document.createElement('div');c.className='cell'+(visited.has(i)?' visited':'')+(i===pos?' player':'')+(l.walls.includes(i)?' wall':'')+(i===hinted?' hinted':'')+(l.smoke?.includes(i)?' smoky':'');c.setAttribute('aria-label',i===pos?'Vị trí của bạn':label||'Lối đi');if(i===pos)img=null;if(img)c.innerHTML=`<img src="${assets+img}" alt="">`;$('#board').append(c)}renderEdges();placeHero()}
function lose(msg){finished=true;modal('Thử lại nhé!',`<p>${msg}</p>`,[['Chơi lại hành trình',()=>start(0)]],'icon sad.PNG')}
function win(){
 finished=true;completed.add(stage);
 if(stage<levels.length-1){start(stage+1);return}
 score=points();render();modal('Giải cứu thành công!',`<p>Bạn đã hoàn thành cả hành trình thoát hiểm.<br>Dùng <b>${MOVES-moves}</b>/${MOVES} bước (ít nhất ${BEST}) · Điểm: <b>${score}/100</b></p>`,[['Chơi lại từ đầu',()=>start(0)],['Xem lại bản đồ',null,true]]);
}
const callAnswers=['Thông báo về tình trạng đám cháy','Địa chỉ nơi xảy ra cháy','Tình trạng người mắc kẹt','Nguyên nhân gây cháy'];
function phone(){
 const choices=[callAnswers[0],'Giá trị tài sản trong nhà',callAnswers[1],callAnswers[2],'Màu sắc đồ đạc',callAnswers[3]];
 modal('GỌI CỨU HỘ 114','<p>Chọn 4 thông tin cần cung cấp:</p>'+choices.map((v,i)=>`<label><input type="checkbox" value="${i}">${v}</label>`).join(''),[['Xác nhận',()=>{
 const picks=[...$('#modalBody').querySelectorAll('input:checked')].map(n=>+n.value);
 const correct=picks.length===4&&[0,2,3,5].every(i=>picks.includes(i));
 called=true;if(!correct){phonePenalty=1;moves=Math.max(0,moves-1);losePenalty('Trả lời chưa đúng: mất 1 lượt đi!')}render();
 modal(correct?'CHÍNH XÁC!':'CÁC ĐÁP ÁN ĐÚNG', '<p>'+ (correct?'Bạn đã cung cấp đủ thông tin cho cứu hộ.':'Bạn chọn chưa đúng nên bị trừ 1 lượt đi.')+'</p><ul class="answer-list">'+callAnswers.map(v=>`<li>${v}</li>`).join('')+'</ul><p class="call-note">Nếu chưa biết nguyên nhân, hãy nói rõ chưa xác định; không phỏng đoán.</p>',[['Tiếp tục',()=>{say('Đã gọi 114. Hãy đến thang bộ.');checkEnd()}]],'phone.PNG');
 }]],'phone.PNG');
}
// Score: 100 for the shortest 27 steps, 10 less for each extra step (32 steps: 50).
function points(){return Math.max(0,100-Math.max(0,MOVES-moves-BEST)*10)}
// A lost move flies up from the "Lượt đi" pill.
function losePenalty(text){say(text);const box=$('.moves');if(!box)return;const tag=document.createElement('span');tag.className='move-penalty';tag.textContent='−1';box.append(tag);setTimeout(()=>tag.remove(),1100);const note=document.createElement('div');note.className='move-toast';note.textContent=text;document.querySelector('.board-wrap')?.append(note);setTimeout(()=>note.remove(),2200)}
function checkEnd(){if(moves===0&&$('#overlay').hidden)lose('Bạn đã dùng hết '+MOVES+' lượt chung cho cả 3 màn. Hãy thử lại từ màn 1.')}
function move(d){if(!$('#overlay').hidden||finished)return;if(moves<=0){checkEnd();return}let l=levels[stage],[dx,dy]=dirs[d],x=pos%l.cols+dx,y=Math.floor(pos/l.cols)+dy,n=y*l.cols+x;if(d==='down'&&y===l.rows){leave(x);return}if(x<0||x>=l.cols||y<0||y>=l.rows){say('Bạn đang ở mép bản đồ. Hãy chọn hướng khác.');return}if(!passEdge(pos,n,d))return;if(l.walls.includes(n)){say('Có tường chắn. Hãy tìm đường vòng.');return}if(l.fire.includes(n)){pos=n;visited.add(n);moves--;render();lose('Bạn đã chạm vào lửa! Hành trình kết thúc. Hãy tránh các ô lửa khi thử lại.');return}if(n===l.hot){hotSeen++;render();if(hotSeen>1){lose('Bạn tiếp tục chọn cửa nóng. Hãy kiểm tra cửa và tìm lối ra khác.');return}modal('Cánh cửa đang nóng!','<p>Không mở cửa này. Có khói phía sau cửa; hãy lùi lại và chọn cửa còn lại.</p>',[['Tìm lối khác']], 'smoke.GIF');return}pos=n;visited.add(n);moves--;hinted=-1;beep();const choked=l.smoke?.includes(n)&&!towel&&n!==l.towel;if(choked){moves=Math.max(0,moves-1);losePenalty('Đi qua khói khi chưa có khăn: mất thêm 1 lượt!')}const foundTowel=n===l.towel&&!towel;if(foundTowel){towel=true;say('Đã nhặt khăn! Tiếp tục quan sát lối thoát.')}else if(!choked)say(towel?'Đã có khăn · '+(called?'Đã gọi 114':'Tiếp tục tìm lối thoát.'):'Quan sát các ô và tránh khu vực có lửa.');render();if(foundTowel){artPopup('towel','KHĂN TAY. Hãy sử dụng khăn tay ẩm để tránh hít phải khói độc khi thoát hiểm nhé!',[['Xác nhận',checkEnd]]);return}if(n===l.phone&&!called){artPopup('phone','ĐIỆN THOẠI. Hãy sử dụng điện thoại để liên hệ 114 sớm nhất!',[['Xác nhận',phone]]);return}if(n===l.exit)say('Thang bộ ở ngay bên dưới. Nhấn xuống để ra khỏi board.');checkEnd()}
function hint(){let l=levels[stage],target=stage>0&&!towel?l.towel:stage===2&&!called?l.phone:l.exit;if(pos===target&&target===l.exit){$('#stairExit').classList.add('hinted');say('Nhấn xuống để đến thang bộ bên dưới board.');return}let q=[[pos,[]]],seen=new Set([pos]);while(q.length){let [p,path]=q.shift();if(p===target&&path.length){hinted=path[0];render();say('Ô viền xanh là bước tiếp theo. '+(target===l.towel?'Hãy lấy khăn trước.':target===l.phone?'Đến điện thoại để gọi 114.':'Tiến đến lối thoát an toàn.'));return}for(let [dx,dy] of Object.values(dirs)){let x=p%l.cols+dx,y=Math.floor(p/l.cols)+dy,n=y*l.cols+x;if(x<0||x>=l.cols||y<0||y>=l.rows||seen.has(n)||l.walls.includes(n)||l.fire.includes(n)||n===l.hot||['wall','hot'].includes(edgeAt(p,n)))continue;seen.add(n);q.push([n,[...path,n]])}}say('Bạn đã đến mục tiêu. Hãy hoàn thành tương tác tại đây.')}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(b.dataset.dir));$('#hint').onclick=hint;document.addEventListener('keydown',e=>{if(!$('#overlay').hidden){if(e.key==='Tab'){let f=[...$('#overlay').querySelectorAll('button,input')],a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}return}let d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(d){e.preventDefault();move(d)}});start(0);

function leave(col){
 if(finished||!$('#overlay').hidden)return;
 const l=levels[stage];
 if(Math.floor(pos/l.cols)!==l.rows-1||pos%l.cols!==col){say('Di chuyển đến ô hàng cuối phía trên lối ra rồi nhấn xuống.');return}
 if(col===0){finished=true;modal('Thử lại nhé!','<p>Không sử dụng thang máy khi xảy ra cháy: thang máy có thể mất điện và bị kẹt giữa các tầng. Hãy đi thang bộ.</p>',[['Chơi lại hành trình',()=>start(0)]],'elevator.PNG');return}
 if(col!==l.cols-1){say('Không có lối ra ở đây. Hãy đến ô phía trên thang bộ.');return}
 if(stage===2&&!called){say('Bạn cần gọi cứu hộ 114 trước khi rời đi.');return}
 if(moves<=0){checkEnd();return}
 moves--;beep();if(stage<2&&moves===0){render();checkEnd();return}win();
}
$('#elevatorExit').onclick=()=>leave(0);
$('#stairExit').onclick=()=>leave(levels[stage].cols-1);

function edgeAt(a,b){return levels[stage].edges.find(e=>(e[0]===a&&e[1]===b)||(e[1]===a&&e[0]===b))?.[2]}
function passEdge(a,b,d){
 const edge=edgeAt(a,b);
 if(edge==='wall'){say('Có tường chắn. Hãy đi qua cửa.');return false}
 if((edge==='hot')||(edge==='door'&&!checked)){
  const proceed=()=>{if(edge==='hot'){
   hotSeen++;render();artPopup('hot','Cửa rất nóng, đi tiếp?', [['Có',()=>lose('Bạn đã chọn đi qua cửa nóng. Hãy tìm lối thoát khác.')],['Không',()=>say('Hãy tìm cửa khác để thoát hiểm.'),true]]);
  }else{checked=true;move(d)}};
  artPopup('door','Kiểm tra cửa trước khi đi tiếp?', [['Có',proceed],['Không',()=>{if(edge==='hot')proceed();else{checked=true;move(d)}},true]]);return false;
 }

 return true;
}
function renderEdges(){
 const l=levels[stage];
 for(const [a,b,type] of l.edges){
  const edge=document.createElement('div'),col=a%l.cols,row=Math.floor(a/l.cols)+1;
  edge.className='barrier '+type+(type==='door'&&checked?' opened':'');edge.setAttribute('aria-label',type==='wall'?'Tường ngăn':type==='hot'?'Cửa nóng':'Cửa đi');
  // #board has 7px padding and 7px gaps (board-v2.css): each piece spans its column and
  // half of each gap beside it, on the line between the two rows.
  edge.style.left=`calc(3.5px + (100% - 7px) * ${col/l.cols})`;edge.style.width=`calc((100% - 7px) / ${l.cols})`;edge.style.top=`calc(3.5px + (100% - 7px) * ${row/l.rows})`;
  edge.innerHTML='<img class="wall-bar" src="assets/v2/wall.svg" alt="">'+(type==='wall'?'':'<img class="gate-plank" src="assets/v2/door.png" alt="">');
  if(type==='hot'&&hotSeen)edge.innerHTML+='<img class="gate-smoke" src="assets/smoke.GIF" alt="">';
  $('#board').append(edge);
 }
}





function introduceStage(n){
 const explain=checkEnd;
 if(n===0)artPopup('intro','TÌM ĐƯỜNG THOÁT HIỂM. Hãy quan sát và tìm đường ngắn nhất để thoát hiểm an toàn nhé!',[['Bắt đầu nào!',explain]]);
 else if(n===1)artPopup('towel','KHĂN TAY. Hãy sử dụng khăn tay ẩm để tránh hít phải khói độc khi thoát hiểm nhé!',[['Xác nhận',explain]]);
 else artPopup('phone','ĐIỆN THOẠI. Hãy sử dụng điện thoại để liên hệ 114 sớm nhất!',[['Xác nhận',explain]]);
}


$('#instructions').onclick=()=>artPopup('intro','TÌM ĐƯỜNG THOÁT HIỂM. Hãy quan sát và tìm đường ngắn nhất để thoát hiểm an toàn nhé!',[['Bắt đầu nào!']]);
