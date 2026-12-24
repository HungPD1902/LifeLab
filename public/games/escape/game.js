'use strict';
const $=s=>document.querySelector(s), assets='assets/';
// Three 4 × 5 maps (Figma "Board game 4", new level design). Cells are numbered row by row
// from 0; edges are the barriers between a cell and the one below it: 'wall' (orange bar),
// 'door' (wooden plank, check it first) or 'hot' (a door with fire behind it). The stairs are
// under the exit cell, the lift under the elevator cell. `fog` lists the rows
// hidden under a "?" cover until the hint is used or the player walks into them. Shortest
// routes (Figma 1890:8605): 9 + 10 + 10 = 29 steps, the step down to the stairs being free;
// all three share 34. Fire always blocks the way, smoke blocks it until the towel is picked up.
const levels=[
 {title:'Gọi cứu hộ 114',cols:4,rows:5,start:2,exit:19,elevator:16,fog:[3,4],phone:6,fire:[4,11,18],smoke:[],walls:[],edges:[[8,12,'door'],[9,13,'wall'],[10,14,'wall'],[11,15,'wall']]},
 {title:'Vượt qua khói',cols:4,rows:5,start:1,exit:19,elevator:16,fog:[3,4],towel:2,fire:[4,11,15],smoke:[6,9,12,18],walls:[],edges:[[8,12,'door'],[9,13,'wall'],[10,14,'wall'],[11,15,'wall']]},
 {title:'Cánh cửa nóng',cols:4,rows:5,start:2,exit:16,elevator:19,fog:[3,4],towel:1,fire:[3,4,12,13],smoke:[7,9,10,19],walls:[],edges:[[8,12,'hot'],[9,13,'wall'],[10,14,'wall'],[11,15,'door']]}
];
// Tutorial: the first two moves of map 1 (first time only), a hand on the button to press.
// Before it, openingScene shows the empty board, then the fire, then the phone.
const TUT_STEPS=[
 ['down','Ấn vào nút này để <b>đi xuống</b> nhé!'],
 ['down','Giỏi lắm! Ấn nút <b>đi xuống</b> và nhớ <b>tránh ô có lửa</b> nhé!']];
let tut=false,tutStep=0,tutDone=false,fireHidden=false,flaring=false,phoneHidden=false,opening=false,phonePop=false,openTimer;
const L=()=>levels[stage];
const MOVES=34,BEST=29;const seenPop=new Set();function onceArt(k,text,btns,skip){if(seenPop.has(k)){skip?.();return}seenPop.add(k);artPopup(k,text,btns)}
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
// Runs once the 114 call is answered (the tutorial goes on from there).
let afterCall=null;
let stage=0,pos,moves=MOVES,towel,called,checked,hotSeen,hinted=-1,fogged=false,score=0,completed=new Set(),finished=false,visited=new Set();
function say(s){$('#status').textContent=s}
function modal(title,body,buttons,icon='icon.PNG'){const prev=document.activeElement;document.querySelector('.modal').classList.remove('art-modal','call-modal','call-wrong','call-ok','llx-card','llx-intro');$('#modalActions').className='';$('#modalTitle').textContent=title;$('#modalBody').innerHTML=body;$('#modalIcon').innerHTML=icon?`<img src="${assets+icon}" alt="">`:'';$('#modalActions').replaceChildren();buttons.forEach(([label,fn,secondary])=>{let b=document.createElement('button');b.textContent=label;b.className=secondary?'secondary':'';b.onclick=()=>{$('#overlay').hidden=true;fn?.();if($('#overlay').hidden)prev?.focus()};$('#modalActions').append(b)});$('#overlay').hidden=false;$('#overlay button, #overlay input')?.focus()}
// Figma popups (Intro 1890:9347, Khăn ẩm 1522:7256, Gọi 114 1522:7273, Cửa nóng 1922:9060): the
// shared card of ../shared/popup.css with its title, picture, text and one button.
const POPUPS={
 intro:['TÌM ĐƯỜNG<br>THOÁT HIỂM','../shared/img/intro-mascot.png','Hãy quan sát và <b>tìm đường ngắn nhất</b> để thoát hiểm an toàn nhé!'],
 towel:['KHĂN TAY',assets+'v2/pop-towel.webp','Hãy sử dụng khăn tay ẩm để tránh hít phải khói độc khi thoát hiểm nhé!'],
 phone:['Điện thoại',assets+'v2/pop-phone.webp','Khi gặp đám cháy bé hãy gọi ngay cho <b>114</b> để thông báo về tình trạng cháy cho các chú cảnh sát biết nhé!'],
 hotdoor:['Cửa rất nóng, bạn đừng đi tiếp nhé!',assets+'v2/hand-stop.svg',''],
 // Figma "Game 2 · Popup và hướng dẫn" (1:2437): moving on to a new map, its new item.
 map2:['Map 2',assets+'v2/pop-towel.webp','<b class="llx-item">Khăn tay ẩm</b><br>Dùng để tránh hít phải khói độc!'],
 map3:['Map 3',null,'<b class="llx-item">Cửa nóng</b><br>Sau cửa có lửa, bé đừng mở cửa nhé!']
};
for(const src of [...Object.values(POPUPS).map(p=>p[1]).filter(Boolean),assets+'v2/pop-sad.webp'])new Image().src=src;
function artPopup(kind,title,buttons){
 modal(title,'',buttons,null);
 const panel=document.querySelector('.modal'),[heading,art,text]=POPUPS[kind];
 Sfx.play(kind==='hotdoor'?'hot':kind==='phone'?'phone':kind==='towel'?'pickup':'pop');panel.classList.add('art-modal','llx-card');panel.classList.toggle('llx-intro',kind==='intro');panel.dataset.popup=kind;
 $('#modalTitle').innerHTML=heading;$('#modalIcon').innerHTML=art?`<img class="popup-art" src="${art}" alt="">`:`<span class="popup-art hot-art"><img class="hot-fire" src="${assets}v2/fire.webp" alt=""><img class="hot-door" src="${assets}v2/door.png" alt=""></span>`;
 $('#modalBody').innerHTML=text?`<p class="llx-text">${text}</p>`:'';
}
// `quiet`: the map is only put in place; its introduction comes later (slideTo).
function start(n=0,quiet=false){clearTimeout(openTimer);endSlide();opening=phonePop=false;if(tut)tutEnd();Sfx.music(true);if(n===0){moves=MOVES;completed.clear();score=0}finished=false;afterCall=null;stage=n;pos=levels[n].start;visited=new Set();towel=false;called=false;checked=false;hotSeen=0;hinted=-1;fogged=!!levels[n].fog;fireHidden=phoneHidden=n===0&&!tutDone&&!seenPop.has('intro');flaring=false;$('#overlay').hidden=true;render();say(n?'Hãy nhặt khăn trước khi đi qua khói.':'Dùng D-Pad để di chuyển. Mỗi ô đi được tốn 1 lượt.');if(!quiet)introduceStage(n)}
function type(i){let l=L();if(l.fire.includes(i)&&fireHidden)return[null,''];if(l.fire.includes(i))return['v2/fire.webp','Lửa'];if(l.smoke?.includes(i))return['v2/smoke.webp','Khói'];if(l.walls.includes(i))return[null,'Tường'];if(i===l.hot)return[hotSeen?'smoke.GIF':'door.PNG',hotSeen?'Cửa nóng':'Cửa'];if(i===l.towel&&!towel)return['v2/towel.png',stage===2?'Khăn ướt':'Khăn'];if(i===l.phone)return called||phoneHidden||visited.has(i)?[null,'']:['v2/phone.png','Điện thoại'];return[null,'']}
// "Lượt đi" pill ("Button game 2"): its colour and icon follow the shared moves left. Each icon
// keeps its place in the design file, hence its own viewBox.
const moveIcons={ok:['37 32 32 32','<path d="M53 32C61.8364 32 69 39.1636 69 48C69 56.8364 61.8364 64 53 64C44.1636 64 37 56.8364 37 48C37 39.1636 44.1636 32 53 32ZM59.8066 42.6748C59.5892 42.6958 59.3782 42.7572 59.1865 42.8555C58.9947 42.9538 58.8254 43.0877 58.6895 43.248L51.6348 51.167L47.9854 47.75C47.6759 47.4704 47.2612 47.3158 46.8311 47.3193C46.401 47.3228 45.9897 47.484 45.6855 47.7686C45.3814 48.0532 45.2088 48.4384 45.2051 48.8408C45.2014 49.243 45.3665 49.6305 45.665 49.9199L50.5869 54.5254C50.7481 54.6761 50.9409 54.794 51.1533 54.8711C51.3658 54.9482 51.5936 54.9823 51.8213 54.9727C52.0488 54.963 52.2716 54.9091 52.4756 54.8145C52.6797 54.7197 52.8609 54.5857 53.0068 54.4219L61.209 45.2129C61.353 45.0588 61.4634 44.8789 61.5322 44.6846C61.601 44.4903 61.6275 44.285 61.6104 44.0811C61.5932 43.877 61.5321 43.6779 61.4316 43.4961C61.3312 43.3144 61.1924 43.1534 61.0244 43.0225C60.8564 42.8915 60.6622 42.7931 60.4531 42.7334C60.244 42.6737 60.0242 42.6539 59.8066 42.6748Z" fill-rule="evenodd" clip-rule="evenodd" fill="#69992A"/>'],alert:['37 114 32 32','<path d="M53 114C61.8366 114 69 121.163 69 130C69 138.837 61.8366 146 53 146C44.1634 146 37 138.837 37 130C37 121.163 44.1634 114 53 114ZM53 135.286C51.8954 135.286 51 136.182 51 137.286C51.0001 138.391 51.8955 139.286 53 139.286C54.1045 139.286 54.9999 138.391 55 137.286C55 136.182 54.1046 135.286 53 135.286ZM53 121C51.8954 121 51 121.895 51 123V131C51 132.105 51.8954 133 53 133C54.1046 133 55 132.105 55 131V123C55 121.895 54.1046 121 53 121Z" fill="var(--mark)"/>'],danger:['37 278 32 32','<path d="M46.6031 283.485C49.4462 278.838 56.5538 278.838 59.3971 283.485L67.9996 297.544C70.8427 302.191 67.2884 308 61.6021 308H44.398C38.7118 308 35.1575 302.191 38.0006 297.544L46.6031 283.485ZM53.0006 299.001C51.8961 299.001 51.0006 299.896 51.0006 301.001C51.0007 302.105 51.8962 303 53.0006 303.001C54.1051 303.001 55.0004 302.105 55.0006 301.001C55.0006 299.896 54.1051 299.001 53.0006 299.001ZM53.0006 285.001C51.8961 285.001 51.0006 285.896 51.0006 287.001V295.001C51.0007 296.105 51.8962 297 53.0006 297.001C54.1051 297.001 55.0004 296.105 55.0006 295.001V287.001C55.0006 285.896 54.1051 285.001 53.0006 285.001Z" fill="var(--mark)"/>']};
function renderMoves(){const level=moves>4?'ok':moves>1?'warn':'danger',box=$('.moves');$('#moves').textContent=moves+'/'+MOVES;if(box.dataset.level===level)return;box.dataset.level=level;box.classList.remove('ok','warn','low','danger');box.classList.add(level);const [box2,art]=moveIcons[level==='ok'?'ok':level==='danger'?'danger':'alert'];$('#hint').innerHTML=`<svg viewBox="${box2}" aria-hidden="true">${art}</svg>`}
// The player is one sprite above the board that slides from cell to cell (with a small hop)
// instead of being redrawn inside the new cell; a new stage or a resize puts it in place.
let hero,heroAt=null;
function placeHero(){const wrap=$('.board-wrap'),board=$('#board'),cell=board.children[pos];if(!cell)return;if(!hero){hero=document.createElement('div');hero.className='hero';hero.setAttribute('aria-hidden','true');hero.innerHTML='<img alt="">'}if(hero.parentNode!==wrap)wrap.append(hero);const img=hero.firstChild,src=assets+(towel?'v2/hero-towel.png':'icon.PNG');if(img.getAttribute('src')!==src)img.setAttribute('src',src);const moved=heroAt!==null&&heroAt.stage===stage&&heroAt.pos!==pos,to=`translate(${board.offsetLeft+cell.offsetLeft}px,${board.offsetTop+cell.offsetTop}px)`;hero.classList.toggle('towel',!!towel);hero.style.width=cell.offsetWidth+'px';hero.style.height=cell.offsetHeight+'px';if(moved){hero.style.transform=to;img.classList.remove('hop');void img.offsetWidth;img.classList.add('hop')}else{hero.style.transition='none';hero.style.transform=to;void hero.offsetWidth;hero.style.transition=''}heroAt={stage,pos}}
addEventListener('resize',()=>{if(heroAt)placeHero()});
function render(){let l=L();renderMoves();$('#stages').replaceChildren();let stageButton=document.createElement('button');stageButton.innerHTML=`<span>Màn</span><span class="stage-number">${stage+1}/3</span>`;stageButton.className='active';stageButton.setAttribute('aria-current','step');stageButton.onclick=()=>modal('Hành trình thoát hiểm',`<p>Màn ${stage+1}/3 · Còn ${moves} lượt dùng chung.</p>`,[['Tiếp tục chơi'],['Chơi lại từ màn 1',()=>start(0),true]],null);$('#stages').append(stageButton);$('#board').style.gridTemplateColumns=`repeat(${l.cols},1fr)`;$('#board').style.gridTemplateRows=`repeat(${l.rows},1fr)`;$('#stairExit').classList.remove('hinted');$('#exits').style.setProperty('--cols',l.cols);const lift=$('#elevatorExit');lift.style.display=l.elevator==null?'none':'';if(l.elevator!=null)lift.style.gridColumn=String(l.elevator%l.cols+1);$('#stairExit').style.gridColumn=String(l.exit%l.cols+1);$('#stairExit').style.gridRow='1';lift.style.gridRow='1';$('#board').replaceChildren();for(let i=0;i<l.cols*l.rows;i++){let [img,label]=type(i),c=document.createElement('div');c.className='cell'+(visited.has(i)?' visited':'')+(i===pos?' player':'')+(l.walls.includes(i)?' wall':'')+(i===hinted?' hinted':'')+(l.smoke?.includes(i)?' smoky':'')+(flaring&&l.fire.includes(i)?' flare':'')+(phonePop&&i===l.phone?' phone-pop':'');const covered=fogged&&inFog(i);if(covered)c.classList.add('covered');c.setAttribute('aria-label',i===pos?'Vị trí của bạn':covered?'Ô bị che':label||'Lối đi');if(i===pos||covered)img=null;if(img)c.innerHTML=(l.fire.includes(i)?`<img class="fire-base" src="${assets}v2/fire-base.svg" alt="">`:'')+`<img src="${assets+img}" alt="">`;$('#board').append(c)}renderEdges();renderFog();placeHero()}
function lose(msg){finished=true;Sfx.music(false);modal('Thử lại nhé!',`<p>${msg}</p>`,[['Chơi lại hành trình',()=>start(0)]],'icon sad.PNG')}
// The finished board slides out to the left while the next map comes in from the right; the next
// map's card follows once it stands still. The board that leaves is a copy, for the picture only.
function endSlide(){$('#game').classList.remove('sliding');document.querySelectorAll('.leaving').forEach(n=>n.remove())}
function slideTo(next){
 const game=$('#game'),parts=['.board-wrap','#exits'].map($);
 game.classList.add('sliding');
 const old=parts.map(el=>{const copy=el.cloneNode(true);copy.classList.add('leaving');copy.setAttribute('aria-hidden','true');copy.inert=true;copy.querySelectorAll('.hop').forEach(n=>n.classList.remove('hop'));
  Object.assign(copy.style,{position:'absolute',gridArea:'auto',margin:0,left:el.offsetLeft+'px',top:el.offsetTop+'px',width:el.offsetWidth+'px',height:el.offsetHeight+'px'});return copy});
 start(next,true);opening=true;game.classList.add('sliding');game.append(...old);
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=calm?1:750,how={duration,easing:'cubic-bezier(.45,.05,.25,1)',fill:'both'};
 old.forEach(el=>el.animate({translate:['0 0','-390px 0'],opacity:[1,0]},how));
 parts.forEach(el=>el.animate({translate:['390px 0','0 0'],opacity:[0,1]},{...how,fill:'backwards'}));
 const card=()=>{if(window.LifeLabPause?.isOpen){openTimer=setTimeout(card,200);return}endSlide();opening=false;artPopup('map'+(next+1),'Map '+(next+1),[['Xác nhận',()=>introduceStage(next)]])};
 openTimer=setTimeout(card,duration+200);
}
function win(){
 finished=true;completed.add(stage);
 // Moving on: the next map slides in, then its card (Figma 1:2437) shows over it.
 if(stage<levels.length-1){const next=stage+1;Sfx.play('clear');if(next===1)seenPop.add('towel');slideTo(next);return}
 Sfx.music(false);score=points();render();modal('Giải cứu thành công!',`<p>Bạn đã hoàn thành cả hành trình thoát hiểm.<br>Dùng <b>${MOVES-moves}</b>/${MOVES} bước (ít nhất ${BEST}) · Điểm: <b>${score}/100</b></p>`,[['Chơi lại từ đầu',()=>start(0)],['Xem lại bản đồ',null,true]]);
}
// Picking up the phone: the "Điện thoại" card says to call 114 at once; "Xác nhận" makes the call.
function phone(after){
 artPopup('phone','Điện thoại',[['Xác nhận',()=>{called=true;render();say('Đã gọi 114. Hãy đến thang bộ.');if(after){after();return}const next=afterCall;afterCall=null;if(next)next();else checkEnd()}]]);
}
// Score: 100 for the shortest 29 steps (5 left), 10 less for each extra step (34 steps: 50).
function points(){return Math.max(0,100-Math.max(0,MOVES-moves-BEST)*10)}
// A cell that cannot be entered: no move is spent, a notice on the board says why.
function blocked(text){say(text);$('.move-toast')?.remove();const note=document.createElement('div');note.className='move-toast';note.textContent=text;document.querySelector('.board-wrap')?.append(note);setTimeout(()=>note.remove(),2200)}
// Standing above the stairs with no moves left is not a loss: the step down is free.
function checkEnd(){if(moves===0&&pos!==L().exit&&$('#overlay').hidden)lose('Bạn đã dùng hết '+MOVES+' lượt chung cho cả 3 màn. Hãy thử lại từ màn 1.')}
// Every press is heard: a step when the player moves, a bump when something is in the way.
function move(d){if(!$('#overlay').hidden||finished||flaring||opening||$('.tut-focus')||window.LifeLabPause?.isOpen)return;if(tut){tutMove(d);return}const before=moves;step(d);if(moves<before)Sfx.play('step',d);else if(!finished&&$('#overlay').hidden)Sfx.play('bump')}
function step(d){if(moves<=0&&pos!==L().exit){checkEnd();return}let l=L(),[dx,dy]=dirs[d],x=pos%l.cols+dx,y=Math.floor(pos/l.cols)+dy,n=y*l.cols+x;if(d==='down'&&y===l.rows){leave(x);return}if(x<0||x>=l.cols||y<0||y>=l.rows){say('Bạn đang ở mép bản đồ. Hãy chọn hướng khác.');return}if(moves<=0){say('Bé đã hết lượt. Hãy nhấn xuống để ra thang bộ.');return}if(!passEdge(pos,n,d))return;if(l.walls.includes(n)){say('Có tường chắn. Hãy tìm đường vòng.');return}if(l.fire.includes(n)){blocked('Có lửa, không đi qua được! Hãy tìm đường vòng nhé.');return}if(l.smoke?.includes(n)&&!towel){blocked('Khói độc! Hãy nhặt khăn rồi mới đi qua nhé.');return}if(n===l.hot){hotSeen++;render();if(hotSeen>1){lose('Bạn tiếp tục chọn cửa nóng. Hãy kiểm tra cửa và tìm lối ra khác.');return}modal('Cánh cửa đang nóng!','<p>Không mở cửa này. Có khói phía sau cửa; hãy lùi lại và chọn cửa còn lại.</p>',[['Tìm lối khác']], 'smoke.GIF');return}pos=n;visited.add(n);moves--;hinted=-1;if(inFog(n))fogged=false;const foundTowel=n===l.towel&&!towel;if(foundTowel){towel=true;Sfx.play('pickup');say('Đã nhặt khăn! Tiếp tục quan sát lối thoát.')}else say(towel?'Đã có khăn · '+(called?'Đã gọi 114':'Tiếp tục tìm lối thoát.'):'Quan sát các ô và tránh khu vực có lửa.');render();if(foundTowel&&stage!==1&&!seenPop.has('towel')){onceArt('towel','KHĂN TAY. Hãy sử dụng khăn tay ẩm để tránh hít phải khói độc khi thoát hiểm nhé!',[['Xác nhận',checkEnd]]);return}if(n===l.phone&&!called){phone();return}if(n===l.exit)say('Thang bộ ở ngay bên dưới. Nhấn xuống để ra khỏi board.');checkEnd()}
function hint(){if(opening)return;if(tut){tutShow();return}if(fogged){fogged=false;render();say('Đã mở phần bản đồ bị che. Quan sát kỹ trước khi chọn cửa!');return}let l=L(),target=l.towel!=null&&!towel?l.towel:l.phone!=null&&!called?l.phone:l.exit;if(pos===target&&target===l.exit){$('#stairExit').classList.add('hinted');say('Nhấn xuống để đến thang bộ bên dưới board.');return}let q=[[pos,[]]],seen=new Set([pos]);while(q.length){let [p,path]=q.shift();if(p===target&&path.length){hinted=path[0];render();say('Ô viền xanh là bước tiếp theo. '+(target===l.towel?'Hãy lấy khăn trước.':target===l.phone?'Đến điện thoại để gọi 114.':'Tiến đến lối thoát an toàn.'));return}for(let [dx,dy] of Object.values(dirs)){let x=p%l.cols+dx,y=Math.floor(p/l.cols)+dy,n=y*l.cols+x;if(x<0||x>=l.cols||y<0||y>=l.rows||seen.has(n)||l.walls.includes(n)||l.fire.includes(n)||(!towel&&l.smoke.includes(n))||n===l.hot||['wall','hot'].includes(edgeAt(p,n)))continue;seen.add(n);q.push([n,[...path,n]])}}say('Bạn đã đến mục tiêu. Hãy hoàn thành tương tác tại đây.')}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(b.dataset.dir));$('#hint').onclick=hint;document.addEventListener('keydown',e=>{if(!$('#overlay').hidden){if(e.key==='Tab'){let f=[...$('#overlay').querySelectorAll('button,input')],a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}return}let d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(d){e.preventDefault();move(d)}});start(0);

function leave(col){
 if(finished||!$('#overlay').hidden)return;
 const l=L();
 if(Math.floor(pos/l.cols)!==l.rows-1||pos%l.cols!==col){say('Di chuyển đến ô hàng cuối phía trên lối ra rồi nhấn xuống.');return}
 if(l.elevator!=null&&col===l.elevator%l.cols){Sfx.play('wrong');modal('Không đi thang máy!','<p>Khi có cháy, thang máy có thể mất điện và bị kẹt giữa các tầng. Bé hãy quay lại tìm thang bộ nhé!</p>',[['Tìm thang bộ',()=>{say('Hãy tìm đường đến thang bộ.');checkEnd()}]],'elevator.PNG');return}
 if(col!==l.exit%l.cols){say('Không có lối ra ở đây. Hãy đến ô phía trên thang bộ.');return}
 // At the exit without the 114 call, ask the call here; a right answer then leaves at once.
 if(l.phone!=null&&!called){phone(()=>leave(col));return}
 // The step down is free, but the next map cannot start without moves.
 Sfx.play('step','down');if(stage<levels.length-1&&moves<=0){lose('Bạn đã dùng hết '+MOVES+' lượt chung cho cả 3 màn. Hãy thử lại từ màn 1.');return}win();
}
$('#elevatorExit').onclick=()=>{const l=L();if(l.elevator!=null)leave(l.elevator%l.cols)};
$('#stairExit').onclick=()=>leave(L().exit%L().cols);

function edgeAt(a,b){return L().edges.find(e=>(e[0]===a&&e[1]===b)||(e[1]===a&&e[0]===b))?.[2]}
function passEdge(a,b,d){
 const edge=edgeAt(a,b);
 if(edge==='wall'){say('Có tường chắn. Hãy đi qua cửa.');return false}
 if((edge==='hot')||(edge==='door'&&!checked)){
  const proceed=()=>{if(edge==='hot'){
   hotSeen++;render();artPopup('hotdoor','Cửa rất nóng, bạn đừng đi tiếp nhé!',[['Xác nhận',()=>say('Hãy tìm cửa khác để thoát hiểm.')]]);
  }else{checked=true;Sfx.play('door');step(d)}};
  proceed();return false;
 }

 return true;
}
// The "?" cover over the rows of `fog`, until it is lifted.
function inFog(i){const l=L();return !!l.fog?.includes(Math.floor(i/l.cols))}
function renderFog(){
 const l=L();if(!fogged||!l.fog)return;
 const fog=document.createElement('div'),first=Math.min(...l.fog);
 fog.className='fog';fog.setAttribute('aria-label','Khu vực bị che, dùng gợi ý để xem');
 fog.style.gridRow=`${first+1} / span ${l.fog.length}`;fog.style.gridColumn='1 / -1';
 fog.style.setProperty('--cols',l.cols);fog.style.setProperty('--rows',l.fog.length);
 fog.innerHTML='<img class="fog-art" src="assets/v2/fog.svg" alt="">';
 $('#board').append(fog);
}
function renderEdges(){
 const l=L();
 for(const [a,b,type] of l.edges){
  const edge=document.createElement('div'),col=a%l.cols,row=Math.floor(a/l.cols)+1;
  edge.className='barrier '+type+(type==='door'&&checked?' opened':'');edge.setAttribute('aria-label',type==='wall'?'Tường ngăn':type==='hot'?'Cửa nóng':'Cửa đi');
  // #board's padding equals its gaps (--gx, --gy in board-v2.css): each piece spans its column
  // and half of each gap beside it, on the line between the two rows.
  edge.style.left=`calc(var(--gx,7px)/2 + (100% - var(--gx,7px)) * ${col/l.cols})`;edge.style.width=`calc((100% - var(--gx,7px)) / ${l.cols})`;edge.style.top=`calc(var(--gy,7px)/2 + (100% - var(--gy,7px)) * ${row/l.rows})`;
  edge.innerHTML='<img class="wall-bar" src="assets/v2/wall.svg?v=2" alt="">'+(type==='wall'?'':'<img class="gate-plank" src="assets/v2/door.png" alt="">');
  if(type==='hot'&&hotSeen)edge.innerHTML+='<img class="gate-smoke" src="assets/smoke.GIF" alt="">';
  $('#board').append(edge);
 }
}





function introduceStage(n){
 const explain=checkEnd;
 // The opening card shows once; after a loss the replay starts straight away.
 if(n===0&&seenPop.has('intro')){explain();return}
 if(n===0){seenPop.add('intro');artPopup('intro','TÌM ĐƯỜNG THOÁT HIỂM. Hãy quan sát và tìm đường ngắn nhất để thoát hiểm an toàn nhé!',[['Bắt đầu',()=>{explain();if(!tutDone)openingScene(tutBegin)}]])}
 // A new mechanic gets its own intro card first (popping in), then the spotlight shows where
 // it is on the board. Replaying a map skips both.
 // After the map's card (see win), the first visit spotlights where the new thing is.
 else if(n===1){if(seenPop.has('tour1')){explain();return}seenPop.add('tour1');const l=levels[1],cell=i=>()=>$('#board').children[i];say('Hãy nhặt khăn trước nhé.');focusTour([cell(l.towel),cell(l.smoke[0])],'Có <b>khăn ướt</b> che mũi, bé mới đi qua được ô có khói. Hãy nhặt khăn trước nhé!',explain)}
 else if(n===2){if(seenPop.has('tour2')){explain();return}seenPop.add('tour2');say('Cẩn thận cửa nóng!');focusTour([()=>[$('.barrier.hot'),$('.barrier.door')]],'Nếu gặp <b>cửa nóng</b>, bé hãy <b>đi đường khác</b> nha!',explain)}
 else explain();
}


// The settings button has the sound levels only; the back button (lifelab-bridge.js) opens the
// shared pause popup, Figma "Game 2 · Tạm dừng" (2181:8477).
$('#instructions').setAttribute('aria-label','Cài đặt');$('#instructions').onclick=()=>{window.LifeLabPause?.settings({mix:Sfx.mix,rows:[['music','Nhạc nền'],['effects','Hiệu ứng']]})};
function pauseMenu(){window.LifeLabPause?.open({resume:()=>Sfx.music(true),restart:()=>start(0),exit:()=>window.parent.postMessage({type:'lifelab:game:back',game:2},'*')})}

// Spotlight tour: the screen dims, a ring glides from one place to the next (`els` give the
// elements), then a notice popup explains; "Xác nhận" closes it and runs `done`. A place may also
// be a list of elements: each gets its own ring, and one mask dims everything around them.
function focusTour(els,text,done){const f=document.createElement('div');f.className='tut-focus';f.innerHTML='<div class="tut-ring"></div><div class="goal-pop" role="dialog" hidden><div class="goal-row"><img src="'+assets+'v2/fire-mascot.webp" alt=""><p></p></div></div><span class="tap-go" hidden>Ấn để tiếp tục</span>';f.querySelector('p').innerHTML=text;document.body.append(f);
 const ring=f.firstChild,p=f.querySelector('.goal-pop'),timers=[];let k=0;
 const box=(ring,r,pad)=>Object.assign(ring.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});
 const together=rects=>{const pad=8;f.classList.add('many');f.querySelectorAll('.tut-ring.more,.tut-mask').forEach(e=>e.remove());
  rects.slice(1).forEach(r=>{const more=document.createElement('div');more.className='tut-ring more';box(more,r,pad);ring.after(more)});
  ring.insertAdjacentHTML('beforebegin','<svg class="tut-mask" aria-hidden="true"><mask id="tutHoles"><rect width="100%" height="100%" fill="#fff"/>'+rects.map(r=>`<rect x="${r.left-pad}" y="${r.top-pad}" width="${r.width+pad*2}" height="${r.height+pad*2}" rx="18"/>`).join('')+'</mask><rect width="100%" height="100%" mask="url(#tutHoles)"/></svg>')};
 const place=()=>{const found=[els[k]()].flat().filter(Boolean);if(!found.length)return;const rects=found.map(e=>e.getBoundingClientRect()),r=rects[0],pad=8;box(ring,r,pad);if(rects.length>1)together(rects);if(!p.hidden){const up=r.top-pad-p.offsetHeight-20;p.style.top=(up>=12&&r.top>innerHeight*.45?up:r.bottom+pad+20)+'px';}};
 ring.style.transition='none';place();void ring.offsetWidth;ring.style.transition='';addEventListener('resize',place);
 let t=els.length>1?1300:700;for(let i=1;i<els.length;i++){timers.push(setTimeout(()=>{k=i;place()},t));t+=1100}
 timers.push(setTimeout(()=>{p.hidden=false;f.querySelector('.tap-go').hidden=false;Sfx.play('pop');place();p.classList.add('in');f.classList.add('ready')},t));
 f.onclick=()=>{if(!f.classList.contains('ready'))return;Sfx.play('tap');timers.forEach(clearTimeout);removeEventListener('resize',place);f.remove();done?.()}}
// The first thing a child sees: the board with nothing on it, then the fire flaring up, then the
// phone, with a notice to call as soon as there is a fire. `done` goes on with the tutorial.
// Waits while a popup is open, so nothing happens behind it.
function later(fn,ms){openTimer=setTimeout(()=>{if(window.LifeLabPause?.isOpen||!$('#overlay').hidden)later(fn,300);else fn()},ms)}
function openingScene(done){
 opening=true;say('Bé hãy quan sát ngôi nhà nhé.');
 later(()=>{fireHidden=false;flaring=true;Sfx.play('fire');render();say('Ôi! Có cháy rồi!');
  later(()=>{flaring=false;phoneHidden=false;phonePop=true;Sfx.play('phone');render();say('Có điện thoại kìa!');
   later(()=>{opening=phonePop=false;render();focusTour([()=>$('#board').children[L().phone]],'Khi có cháy, bé <b>phải gọi điện thoại</b> cho <b>114</b> ngay nhé!',done)},1000)},1500)},1200);
}
// Tutorial: the player first, then the stairs, then the goal popup.
function tutBegin(){tut=true;tutStep=0;say('Lối ra ở thang bộ.');focusTour([()=>$('#board').children[pos],()=>$('#stairExit')],'Bé hãy tìm <b>đường ngắn nhất</b> đến lối ra nhé!',()=>{document.body.classList.add('tut');tutShow()})}
function tutShow(){const [d,text]=TUT_STEPS[tutStep],[dx,dy]=dirs[d];say(text);$('#status').innerHTML='<span>'+text+'</span>';hinted=pos+dx+dy*L().cols;render();let hand=$('.tut-hand');if(!hand){hand=document.createElement('div');hand.className='tut-hand';hand.setAttribute('aria-hidden','true');hand.innerHTML='<i class="tap-ripple"></i><img src="'+assets+'v2/tap-hand.png?v=1" alt="">';document.body.append(hand)}let spot=$('.tut-spot');if(!spot){spot=document.createElement('div');spot.className='tut-spot';spot.setAttribute('aria-hidden','true');document.body.append(spot)}spot.hidden=false;hand.hidden=false;tutPlace()}
// The hand sits on the button to press; the coach bubble covers the pills above the board.
function tutPlace(){const hand=$('.tut-hand');if(!document.body.classList.contains('tut')||!hand)return;const d=TUT_STEPS[tutStep][0],b=$('[data-dir="'+d+'"]').getBoundingClientRect(),c=$('.controls').getBoundingClientRect(),st=$('#status');hand.style.left=(b.left+b.width/2)+'px';hand.style.top=(b.top+b.height/2)+'px';const spot=$('.tut-spot'),pad=8;if(spot)Object.assign(spot.style,{left:(b.left-pad)+'px',top:(b.top-pad)+'px',width:(b.width+pad*2)+'px',height:(b.height+pad*2)+'px'});const bw=$('.board-wrap').getBoundingClientRect(),w=Math.min(350,bw.width);Object.assign(st.style,{left:(bw.left+(bw.width-w)/2)+'px',width:w+'px'});st.style.top=($('[data-dir="up"]').getBoundingClientRect().top-st.offsetHeight-16)+'px'}
addEventListener('resize',tutPlace);
// The hand, its spotlight and the coach popup step aside while another spotlight explains.
function tutPause(){document.body.classList.remove('tut');$('#status').removeAttribute('style');const h=$('.tut-hand');if(h)h.hidden=true;const sp=$('.tut-spot');if(sp)sp.hidden=true}
function tutEnd(){tut=false;tutDone=true;document.body.classList.remove('tut');$('#status').removeAttribute('style');const h=$('.tut-hand');if(h)h.hidden=true;const sp=$('.tut-spot');if(sp)sp.hidden=true}
function tutMove(d){const [want]=TUT_STEPS[tutStep];if(d!==want){Sfx.play('bump');say('Chưa đúng rồi! Hãy ấn vào nút có bàn tay chỉ nhé.');$('#status').innerHTML='<span>'+(d!=='down'&&tutStep===1&&L().fire.includes(pos+dirs[d][0]+dirs[d][1]*L().cols)?'Không được <b>đi vào lửa</b>! ':'Chưa đúng rồi! ')+'Hãy ấn vào nút có bàn tay chỉ nhé.</span>';tutPlace();const h=$('.tut-hand');if(h){h.classList.remove('nudge');void h.offsetWidth;h.classList.add('nudge')}return}
 tut=false;move(d);if(finished){tutEnd();return}
 // The first step lands on the phone: the tutorial goes on after the 114 call.
 if(L().phone===pos&&!called){tutPause();afterCall=tutNext;return}
 tutNext()}
function tutNext(){
 if(++tutStep<TUT_STEPS.length){tut=true;if(tutStep===1){tutPause();const box=$('.moves');say('Mỗi bước tốn 1 lượt.');focusTour([()=>box],'Mỗi ô bé đi sẽ bị <b>trừ 1 lượt đi</b>. Hãy tìm đường ngắn nhất để không hết lượt nhé!',fireNotice);return}tutShow();return}
 tutEnd();say('Ô bên cạnh có lửa, bé không được đi vào! Tự tìm đường đến thang bộ nhé.')}
// Once the HUD is explained a spotlight says never to walk into the fire, and the hand goes back
// to the "down" button.
function fireNotice(){
 const l=L(),near=l.fire.filter(i=>!inFog(i)).sort((a,b)=>Math.abs(a-pos)-Math.abs(b-pos)).map(i=>()=>$('#board').children[i]);
  focusTour(near,'Ô có lửa rất nguy hiểm, bé <b>không được đi vào lửa</b> nhé!',()=>{render();document.body.classList.add('tut');tutShow()})}
// Swipe on the board moves too (one step per swipe).
(()=>{let p=null;const w=$('.board-wrap');w.style.touchAction='none';w.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY]});w.addEventListener('pointerup',e=>{if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))});w.addEventListener('pointercancel',()=>{p=null})})();
