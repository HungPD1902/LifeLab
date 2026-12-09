'use strict';
const $=s=>document.querySelector(s), assets='assets/';
// Three 4 × 5 maps (Figma "Board game 4", new level design). Cells are numbered row by row
// from 0; edges are the barriers between a cell and the one below it: 'wall' (orange bar),
// 'door' (wooden plank, check it first) or 'hot' (a door with fire behind it). The stairs are
// under the exit cell, the lift (map 1 only) under the elevator cell. `fog` lists the rows
// hidden under a "?" cover until the hint is used or the player walks into them. Shortest
// routes: 10 + 10 + 9 = 29 steps (the last step down to the stairs counts); all three share 32.
const levels=[
 {title:'Tìm lối thang bộ',cols:4,rows:5,start:2,exit:19,elevator:16,fog:[3,4],fire:[3,4,11,14],smoke:[0,5,7,13],walls:[],edges:[[8,12,'door'],[9,13,'wall'],[10,14,'hot'],[11,15,'wall']]},
 {title:'Cánh cửa nóng',cols:4,rows:5,start:2,exit:17,fog:[3,4],towel:1,fire:[0,3,4,12,13],smoke:[6,7,9,10,19],walls:[],edges:[[8,12,'hot'],[9,13,'wall'],[10,14,'wall'],[11,15,'door']]},
 {title:'Gọi cứu hộ 114',cols:4,rows:5,start:1,exit:19,towel:6,phone:13,fire:[0,3,9,15],smoke:[5,7,10,12,18],walls:[],edges:[[12,16,'wall'],[13,17,'door'],[14,18,'wall'],[15,19,'wall']]}
];
const MOVES=32,BEST=29;
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
let phonePenalty=0;
let stage=0,pos,moves=MOVES,towel,called,checked,hotSeen,hinted=-1,fogged=false,score=0,completed=new Set(),sound=false,audio,finished=false,visited=new Set();
try{sound=localStorage.getItem('rescue-sound')==='true'}catch{}
function beep(){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);o.frequency.value=520;o.start();o.stop(audio.currentTime+.1)}catch{}}
function say(s){$('#status').textContent=s}
function modal(title,body,buttons,icon='icon.PNG'){const prev=document.activeElement;document.querySelector('.modal').classList.remove('art-modal','call-modal','call-wrong');$('#modalActions').className='';$('#modalTitle').textContent=title;$('#modalBody').innerHTML=body;$('#modalIcon').innerHTML=icon?`<img src="${assets+icon}" alt="">`:'';$('#modalActions').replaceChildren();buttons.forEach(([label,fn,secondary])=>{let b=document.createElement('button');b.textContent=label;b.className=secondary?'secondary':'';b.onclick=()=>{$('#overlay').hidden=true;fn?.();if($('#overlay').hidden)prev?.focus()};$('#modalActions').append(b)});$('#overlay').hidden=false;$('#overlay button, #overlay input')?.focus()}
function artPopup(kind,title,buttons){
 modal(title,'',buttons,null);
 const panel=document.querySelector('.modal');panel.classList.add('art-modal');panel.dataset.popup=kind;
 $('#modalBody').innerHTML=`<img class=popup-art src="${assets}popup-${kind}.svg?v=2" alt="${title}">`;
 $('#modalActions').className=buttons.length===2?'art-actions pair':'art-actions';
}
function start(n=0){if(n===0){moves=MOVES;completed.clear();score=0;phonePenalty=0}finished=false;stage=n;pos=levels[n].start;visited=new Set();towel=false;called=false;checked=false;hotSeen=0;hinted=-1;fogged=!!levels[n].fog;$('#overlay').hidden=true;render();say(n?'Hãy nhặt khăn gần vị trí xuất phát.':'Dùng D-Pad để di chuyển. Mỗi ô đi được tốn 1 lượt.');introduceStage(n)}
function type(i){let l=levels[stage];if(l.fire.includes(i))return['v2/fire.webp','Lửa'];if(l.smoke?.includes(i))return['v2/smoke.webp','Khói'];if(l.walls.includes(i))return[null,'Tường'];if(i===l.hot)return[hotSeen?'smoke.GIF':'door.PNG',hotSeen?'Cửa nóng':'Cửa'];if(i===l.towel&&!towel)return['v2/towel.png',stage===2?'Khăn ướt':'Khăn'];if(i===l.phone)return['v2/phone.png',called?'Đã gọi 114':'Điện thoại'];return[null,'']}
// "Lượt đi" pill ("Button game 2"): its colour and icon follow the shared moves left. Each icon
// keeps its place in the design file, hence its own viewBox.
const moveIcons={ok:['37 32 32 32','<path d="M53 32C61.8364 32 69 39.1636 69 48C69 56.8364 61.8364 64 53 64C44.1636 64 37 56.8364 37 48C37 39.1636 44.1636 32 53 32ZM59.8066 42.6748C59.5892 42.6958 59.3782 42.7572 59.1865 42.8555C58.9947 42.9538 58.8254 43.0877 58.6895 43.248L51.6348 51.167L47.9854 47.75C47.6759 47.4704 47.2612 47.3158 46.8311 47.3193C46.401 47.3228 45.9897 47.484 45.6855 47.7686C45.3814 48.0532 45.2088 48.4384 45.2051 48.8408C45.2014 49.243 45.3665 49.6305 45.665 49.9199L50.5869 54.5254C50.7481 54.6761 50.9409 54.794 51.1533 54.8711C51.3658 54.9482 51.5936 54.9823 51.8213 54.9727C52.0488 54.963 52.2716 54.9091 52.4756 54.8145C52.6797 54.7197 52.8609 54.5857 53.0068 54.4219L61.209 45.2129C61.353 45.0588 61.4634 44.8789 61.5322 44.6846C61.601 44.4903 61.6275 44.285 61.6104 44.0811C61.5932 43.877 61.5321 43.6779 61.4316 43.4961C61.3312 43.3144 61.1924 43.1534 61.0244 43.0225C60.8564 42.8915 60.6622 42.7931 60.4531 42.7334C60.244 42.6737 60.0242 42.6539 59.8066 42.6748Z" fill-rule="evenodd" clip-rule="evenodd" fill="#69992A"/>'],alert:['37 114 32 32','<path d="M53 114C61.8366 114 69 121.163 69 130C69 138.837 61.8366 146 53 146C44.1634 146 37 138.837 37 130C37 121.163 44.1634 114 53 114ZM53 135.286C51.8954 135.286 51 136.182 51 137.286C51.0001 138.391 51.8955 139.286 53 139.286C54.1045 139.286 54.9999 138.391 55 137.286C55 136.182 54.1046 135.286 53 135.286ZM53 121C51.8954 121 51 121.895 51 123V131C51 132.105 51.8954 133 53 133C54.1046 133 55 132.105 55 131V123C55 121.895 54.1046 121 53 121Z" fill="var(--mark)"/>'],danger:['37 278 32 32','<path d="M46.6031 283.485C49.4462 278.838 56.5538 278.838 59.3971 283.485L67.9996 297.544C70.8427 302.191 67.2884 308 61.6021 308H44.398C38.7118 308 35.1575 302.191 38.0006 297.544L46.6031 283.485ZM53.0006 299.001C51.8961 299.001 51.0006 299.896 51.0006 301.001C51.0007 302.105 51.8962 303 53.0006 303.001C54.1051 303.001 55.0004 302.105 55.0006 301.001C55.0006 299.896 54.1051 299.001 53.0006 299.001ZM53.0006 285.001C51.8961 285.001 51.0006 285.896 51.0006 287.001V295.001C51.0007 296.105 51.8962 297 53.0006 297.001C54.1051 297.001 55.0004 296.105 55.0006 295.001V287.001C55.0006 285.896 54.1051 285.001 53.0006 285.001Z" fill="var(--mark)"/>']};
function renderMoves(){const level=moves>12?'ok':moves>6?'warn':moves>3?'low':'danger',box=$('.moves');$('#moves').textContent=moves+'/'+MOVES;if(box.dataset.level===level)return;box.dataset.level=level;box.classList.remove('ok','warn','low','danger');box.classList.add(level);const [box2,art]=moveIcons[level==='ok'?'ok':level==='danger'?'danger':'alert'];$('#hint').innerHTML=`<svg viewBox="${box2}" aria-hidden="true">${art}</svg>`}
// The player is one sprite above the board that slides from cell to cell (with a small hop)
// instead of being redrawn inside the new cell; a new stage or a resize puts it in place.
let hero,heroAt=null;
function placeHero(){const wrap=$('.board-wrap'),board=$('#board'),cell=board.children[pos];if(!cell)return;if(!hero){hero=document.createElement('div');hero.className='hero';hero.setAttribute('aria-hidden','true');hero.innerHTML='<img alt="">'}if(hero.parentNode!==wrap)wrap.append(hero);const img=hero.firstChild,src=assets+(towel?'v2/hero-towel.png':'icon.PNG');if(img.getAttribute('src')!==src)img.setAttribute('src',src);const moved=heroAt!==null&&heroAt.stage===stage&&heroAt.pos!==pos,to=`translate(${board.offsetLeft+cell.offsetLeft}px,${board.offsetTop+cell.offsetTop}px)`;hero.classList.toggle('towel',!!towel);hero.style.width=cell.offsetWidth+'px';hero.style.height=cell.offsetHeight+'px';if(moved){hero.style.transform=to;img.classList.remove('hop');void img.offsetWidth;img.classList.add('hop')}else{hero.style.transition='none';hero.style.transform=to;void hero.offsetWidth;hero.style.transition=''}heroAt={stage,pos}}
addEventListener('resize',()=>{if(heroAt)placeHero()});
function render(){let l=levels[stage];renderMoves();$('#stages').replaceChildren();let stageButton=document.createElement('button');stageButton.innerHTML=`<span>Màn</span><span class="stage-number">${stage+1}/3</span>`;stageButton.className='active';stageButton.setAttribute('aria-current','step');stageButton.onclick=()=>modal('Hành trình thoát hiểm',`<p>Màn ${stage+1}/3 · Còn ${moves} lượt dùng chung.</p>`,[['Tiếp tục chơi'],['Chơi lại từ màn 1',()=>start(0),true]],null);$('#stages').append(stageButton);$('#board').style.gridTemplateColumns=`repeat(${l.cols},1fr)`;$('#board').style.gridTemplateRows=`repeat(${l.rows},1fr)`;$('#stairExit').classList.remove('hinted');$('#exits').style.setProperty('--cols',l.cols);const lift=$('#elevatorExit');lift.style.display=l.elevator==null?'none':'';if(l.elevator!=null)lift.style.gridColumn=String(l.elevator%l.cols+1);$('#stairExit').style.gridColumn=String(l.exit%l.cols+1);$('#stairExit').style.gridRow='1';lift.style.gridRow='1';$('#board').replaceChildren();for(let i=0;i<l.cols*l.rows;i++){let [img,label]=type(i),c=document.createElement('div');c.className='cell'+(visited.has(i)?' visited':'')+(i===pos?' player':'')+(l.walls.includes(i)?' wall':'')+(i===hinted?' hinted':'')+(l.smoke?.includes(i)?' smoky':'');const covered=fogged&&inFog(i);if(covered)c.classList.add('covered');c.setAttribute('aria-label',i===pos?'Vị trí của bạn':covered?'Ô bị che':label||'Lối đi');if(i===pos||covered)img=null;if(img)c.innerHTML=(l.fire.includes(i)?`<img class="fire-base" src="${assets}v2/fire-base.svg" alt="">`:'')+`<img src="${assets+img}" alt="">`;$('#board').append(c)}renderEdges();renderFog();placeHero()}
function lose(msg){finished=true;modal('Thử lại nhé!',`<p>${msg}</p>`,[['Chơi lại hành trình',()=>start(0)]],'icon sad.PNG')}
function win(){
 finished=true;completed.add(stage);
 if(stage<levels.length-1){start(stage+1);return}
 score=points();render();modal('Giải cứu thành công!',`<p>Bạn đã hoàn thành cả hành trình thoát hiểm.<br>Dùng <b>${MOVES-moves}</b>/${MOVES} bước (ít nhất ${BEST}) · Điểm: <b>${score}/100</b></p>`,[['Chơi lại từ đầu',()=>start(0)],['Xem lại bản đồ',null,true]]);
}
const callAnswers=['Thông báo về tình trạng đám cháy','Địa chỉ nơi xảy ra cháy','Tình trạng người mắc kẹt','Nguyên nhân gây cháy'];
// "map3 Lựa chọn gọi 114": six answers in two columns; a chosen one turns solid blue. Right
// answers: Tình trạng cháy, Địa chỉ, Số người mắc kẹt, Nguyên nhân cháy. A wrong pick costs a
// move ("map3 gọi sai") and sends the player back to the board, to step on the phone again.
function callCard(title,body,buttons){modal(title,body,buttons,null);document.querySelector('.modal').classList.add('call-modal');$('#modalIcon').innerHTML='<span class="call-chip">Liên hệ 114</span>'}
function phone(){
 const choices=['Tình trạng cháy','Giá trị tài sản','Địa chỉ','Số người mắc kẹt','Vật đang cháy','Nguyên nhân cháy'];
 callCard('Bạn sẽ nói gì?','<div class="call-grid">'+choices.map((v,i)=>`<button type="button" class="call-option" data-i="${i}" aria-pressed="false">${v}</button>`).join('')+'</div>',[['Xác nhận',()=>{
  const picks=[...$('#modalBody').querySelectorAll('.call-option[aria-pressed="true"]')].map(n=>+n.dataset.i);
  if(picks.length===4&&[0,2,3,5].every(i=>picks.includes(i))){called=true;render();modal('CHÍNH XÁC!','<p>Bạn đã cung cấp đủ thông tin cho cứu hộ.</p><ul class="answer-list">'+callAnswers.map(v=>`<li>${v}</li>`).join('')+'</ul>',[['Tiếp tục',()=>{say('Đã gọi 114. Hãy đến thang bộ.');checkEnd()}]],'phone.PNG');return}
  phonePenalty++;moves=Math.max(0,moves-1);render();
  callCard('-1 lượt','<img class="call-mascot" src="assets/v2/mascot-sad.webp" alt=""><p>Câu trả lời chưa chính xác rồi,<br>hãy thử lại nhé!</p>',[['Thử lại',()=>{losePenalty('Đi ra rồi quay lại điện thoại để gọi lại 114.');checkEnd()}]]);
  document.querySelector('.modal').classList.add('call-wrong');
 }]]);
 $('#modalBody').querySelectorAll('.call-option').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')));
}
// Score: 100 for the shortest 27 steps, 10 less for each extra step (32 steps: 50).
function points(){return Math.max(0,100-Math.max(0,MOVES-moves-BEST)*10)}
// A lost move flies up from the "Lượt đi" pill.
function losePenalty(text){say(text);const box=$('.moves');if(!box)return;const tag=document.createElement('span');tag.className='move-penalty';tag.textContent='−1';box.append(tag);setTimeout(()=>tag.remove(),1100);const note=document.createElement('div');note.className='move-toast';note.textContent=text;document.querySelector('.board-wrap')?.append(note);setTimeout(()=>note.remove(),2200)}
function checkEnd(){if(moves===0&&$('#overlay').hidden)lose('Bạn đã dùng hết '+MOVES+' lượt chung cho cả 3 màn. Hãy thử lại từ màn 1.')}
function move(d){if(!$('#overlay').hidden||finished)return;if(moves<=0){checkEnd();return}let l=levels[stage],[dx,dy]=dirs[d],x=pos%l.cols+dx,y=Math.floor(pos/l.cols)+dy,n=y*l.cols+x;if(d==='down'&&y===l.rows){leave(x);return}if(x<0||x>=l.cols||y<0||y>=l.rows){say('Bạn đang ở mép bản đồ. Hãy chọn hướng khác.');return}if(!passEdge(pos,n,d))return;if(l.walls.includes(n)){say('Có tường chắn. Hãy tìm đường vòng.');return}if(l.fire.includes(n)){pos=n;visited.add(n);moves--;render();lose('Bạn đã chạm vào lửa! Hành trình kết thúc. Hãy tránh các ô lửa khi thử lại.');return}if(n===l.hot){hotSeen++;render();if(hotSeen>1){lose('Bạn tiếp tục chọn cửa nóng. Hãy kiểm tra cửa và tìm lối ra khác.');return}modal('Cánh cửa đang nóng!','<p>Không mở cửa này. Có khói phía sau cửa; hãy lùi lại và chọn cửa còn lại.</p>',[['Tìm lối khác']], 'smoke.GIF');return}pos=n;visited.add(n);moves--;hinted=-1;beep();if(inFog(n))fogged=false;const choked=l.smoke?.includes(n)&&!towel&&n!==l.towel;if(choked){moves=Math.max(0,moves-1);losePenalty('Đi qua khói khi chưa có khăn: mất thêm 1 lượt!')}const foundTowel=n===l.towel&&!towel;if(foundTowel){towel=true;say('Đã nhặt khăn! Tiếp tục quan sát lối thoát.')}else if(!choked)say(towel?'Đã có khăn · '+(called?'Đã gọi 114':'Tiếp tục tìm lối thoát.'):'Quan sát các ô và tránh khu vực có lửa.');render();if(foundTowel&&stage!==1){artPopup('towel','KHĂN TAY. Hãy sử dụng khăn tay ẩm để tránh hít phải khói độc khi thoát hiểm nhé!',[['Xác nhận',checkEnd]]);return}if(n===l.phone&&!called){artPopup('phone','ĐIỆN THOẠI. Hãy sử dụng điện thoại để liên hệ 114 sớm nhất!',[['Xác nhận',phone]]);return}if(n===l.exit)say('Thang bộ ở ngay bên dưới. Nhấn xuống để ra khỏi board.');checkEnd()}
function hint(){if(fogged){fogged=false;render();say('Đã mở phần bản đồ bị che. Quan sát kỹ trước khi chọn cửa!');return}let l=levels[stage],target=stage>0&&!towel?l.towel:stage===2&&!called?l.phone:l.exit;if(pos===target&&target===l.exit){$('#stairExit').classList.add('hinted');say('Nhấn xuống để đến thang bộ bên dưới board.');return}let q=[[pos,[]]],seen=new Set([pos]);while(q.length){let [p,path]=q.shift();if(p===target&&path.length){hinted=path[0];render();say('Ô viền xanh là bước tiếp theo. '+(target===l.towel?'Hãy lấy khăn trước.':target===l.phone?'Đến điện thoại để gọi 114.':'Tiến đến lối thoát an toàn.'));return}for(let [dx,dy] of Object.values(dirs)){let x=p%l.cols+dx,y=Math.floor(p/l.cols)+dy,n=y*l.cols+x;if(x<0||x>=l.cols||y<0||y>=l.rows||seen.has(n)||l.walls.includes(n)||l.fire.includes(n)||n===l.hot||['wall','hot'].includes(edgeAt(p,n)))continue;seen.add(n);q.push([n,[...path,n]])}}say('Bạn đã đến mục tiêu. Hãy hoàn thành tương tác tại đây.')}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(b.dataset.dir));$('#hint').onclick=hint;document.addEventListener('keydown',e=>{if(!$('#overlay').hidden){if(e.key==='Tab'){let f=[...$('#overlay').querySelectorAll('button,input')],a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}return}let d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(d){e.preventDefault();move(d)}});start(0);

function leave(col){
 if(finished||!$('#overlay').hidden)return;
 const l=levels[stage];
 if(Math.floor(pos/l.cols)!==l.rows-1||pos%l.cols!==col){say('Di chuyển đến ô hàng cuối phía trên lối ra rồi nhấn xuống.');return}
 if(l.elevator!=null&&col===l.elevator%l.cols){finished=true;modal('Thử lại nhé!','<p>Không sử dụng thang máy khi xảy ra cháy: thang máy có thể mất điện và bị kẹt giữa các tầng. Hãy đi thang bộ.</p>',[['Chơi lại hành trình',()=>start(0)]],'elevator.PNG');return}
 if(col!==l.exit%l.cols){say('Không có lối ra ở đây. Hãy đến ô phía trên thang bộ.');return}
 if(stage===2&&!called){say('Bạn cần gọi cứu hộ 114 trước khi rời đi.');return}
 if(moves<=0){checkEnd();return}
 moves--;beep();if(stage<2&&moves===0){render();checkEnd();return}win();
}
$('#elevatorExit').onclick=()=>{const l=levels[stage];if(l.elevator!=null)leave(l.elevator%l.cols)};
$('#stairExit').onclick=()=>leave(levels[stage].exit%levels[stage].cols);

function edgeAt(a,b){return levels[stage].edges.find(e=>(e[0]===a&&e[1]===b)||(e[1]===a&&e[0]===b))?.[2]}
function passEdge(a,b,d){
 const edge=edgeAt(a,b);
 if(edge==='wall'){say('Có tường chắn. Hãy đi qua cửa.');return false}
 if((edge==='hot')||(edge==='door'&&!checked)){
  const proceed=()=>{if(edge==='hot'){
   hotSeen++;render();artPopup('hotdoor','Cửa rất nóng, bạn đừng đi tiếp nhé!',[['Xác nhận',()=>say('Hãy tìm cửa khác để thoát hiểm.')]]);
  }else{checked=true;move(d)}};
  artPopup('door','Kiểm tra cửa trước khi đi tiếp?', [['Có',proceed],['Không',()=>{if(edge==='hot')proceed();else{checked=true;move(d)}},true]]);return false;
 }

 return true;
}
// The "?" cover over the rows of `fog`, until it is lifted.
function inFog(i){const l=levels[stage];return !!l.fog?.includes(Math.floor(i/l.cols))}
function renderFog(){
 const l=levels[stage];if(!fogged||!l.fog)return;
 const fog=document.createElement('div'),first=Math.min(...l.fog);
 fog.className='fog';fog.setAttribute('aria-label','Khu vực bị che, dùng gợi ý để xem');
 fog.style.gridRow=`${first+1} / span ${l.fog.length}`;fog.style.gridColumn='1 / -1';
 fog.style.setProperty('--cols',l.cols);fog.style.setProperty('--rows',l.fog.length);
 fog.innerHTML='<img class="fog-art" src="assets/v2/fog.svg" alt="">';
 $('#board').append(fog);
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
