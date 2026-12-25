'use strict';
// Tutorial, shown each time the game is opened (as in game 2), in the style of game 2's: the screen dims round one thing at a time,
// a notice explains it, and a tap anywhere goes on. The clock stands still throughout (it
// only runs in the 'search' state). Steps: the timer, then zooming the room with two fingers
// (which the child tries on the room itself), then the cigarette,
// shown first as a fire hazard (the living room zooms in on it and a card says why it is
// dangerous), then tapped by the child (a white glove shows where) to open its lesson. When the
// lesson closes, the glove points at the notebook, where the child can read what they found.
const Tutorial=(()=>{
 const TARGET='cigarette';
 // Only once per opened page: "Chơi lại" does not bring it back.
 let seen=false;
 let cleanup=[],bookNext=false;
 // The dim layer has a hole round the lit box (a huge box-shadow is not painted in full on
 // some phones, so the hole is cut with an even-odd clip-path instead).
 function hole(f,l,t,w,h){f.querySelector('.tut-dim').style.clipPath=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${l}px ${t}px,${l}px ${t+h}px,${l+w}px ${t+h}px,${l+w}px ${t}px,${l}px ${t}px)`;}
 function clear(){bookNext=false;cleanup.forEach(f=>f());cleanup=[];document.querySelectorAll('.tut-focus,.tut-hand').forEach(n=>n.remove());}
 // Fades a finished step out while the next one fades in: removing it at once made the screen flash.
 function leave(f){f.classList.remove('ready');f.classList.add('tut-leave');setTimeout(()=>f.remove(),300);}
 // A dimmed screen with a ring round el(); the notice shows under or over it. A tap
 // anywhere (once the notice is up) closes it and calls next().
 function focus(el,text,next){
  const f=document.createElement('div');f.className='tut-focus';
  f.innerHTML='<div class="tut-dim"></div><div class="tut-ring"></div><div class="goal-pop" role="dialog" aria-live="polite" hidden><div class="goal-row"><img src="assets/design-system/fire-mascot.webp" alt=""><p></p></div></div><span class="tap-go">Ấn để tiếp tục</span>';
  f.querySelector('p').textContent=text;document.body.append(f);
  const ring=f.querySelector('.tut-ring'),pop=f.querySelector('.goal-pop');
  const place=()=>{const r=el().getBoundingClientRect(),pad=8;Object.assign(ring.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});hole(f,r.left-pad,r.top-pad,r.width+pad*2,r.height+pad*2);
   if(pop.hidden)return;const below=r.bottom+pad+20,above=r.top-pad-pop.offsetHeight-20;
   const top=below+pop.offsetHeight<innerHeight-60?below:Math.max(12,above);pop.style.top=top+'px';};
  place();addEventListener('resize',place);
  const timer=setTimeout(()=>{pop.hidden=false;place();pop.classList.add('in');f.classList.add('ready');},650);
  f.onclick=()=>{if(!f.classList.contains('ready'))return;clearTimeout(timer);removeEventListener('resize',place);leave(f);next();};
 }
 // Zooming: two gloves spread on the room and the child tries it there (lifelab-bridge.js moves the
 // room and reports each zoom). Once it has zoomed, a word of praise and on we go; a tap goes on
 // too, so a child who cannot do it is never stuck. A computer has the mouse wheel instead.
 // The standalone page has no llZoomStep and skips this.
 function tryZoom(){
  if(!window.llZoomStep){tapCigarette();return;}
  const touch=navigator.maxTouchPoints>0;
  const f=document.createElement('div');f.className='tut-focus tut-pass tut-zoom';
  f.innerHTML='<div class="tut-pinch" aria-hidden="true"><span class="left"><i></i><img src="assets/tutorial/tap-hand.png" alt=""></span><span class="right"><i></i><img src="assets/tutorial/tap-hand.png" alt=""></span></div><div class="goal-pop in" role="dialog" aria-live="polite"><div class="goal-row"><img src="assets/design-system/fire-mascot.webp" alt=""><p></p></div></div><span class="tap-go">Ấn để tiếp tục</span>';
  const text=f.querySelector('p'),hands=f.querySelector('.tut-pinch');
  text.innerHTML=touch?'Đặt hai ngón tay lên phòng rồi <b>tách ra để phóng to</b>, <b>chụm lại để thu nhỏ</b>. Bé thử nhé!':'<b>Lăn chuột</b> trên căn phòng để phóng to hoặc thu nhỏ. Bé thử nhé!';
  hands.hidden=!touch;document.body.append(f);
  let done=false,praise=0;
  const next=()=>{if(done)return;done=true;stop();leave(f);tapCigarette();};
  const ready=setTimeout(()=>f.classList.add('ready'),1500);
  window.llZoomStep(ratio=>{
   if(!praise&&ratio<1.25&&ratio>.8)return;
   if(!praise){hands.hidden=true;text.innerHTML='<b>Giỏi lắm!</b> Phóng to giúp bé nhìn rõ những nguy cơ nhỏ đấy!';}
   // Goes on a moment after the child stops zooming.
   clearTimeout(praise);praise=setTimeout(next,1800);
  });
  // Lifting the mouse after a drag also clicks; that is not a tap to go on.
  const tap=e=>{e.preventDefault();e.stopPropagation();if(f.classList.contains('ready')&&!ignoreCameraClick&&!ignoreTouchClick)next();};
  document.addEventListener('click',tap,true);
  const stop=()=>{clearTimeout(ready);clearTimeout(praise);window.llZoomStep(null);document.removeEventListener('click',tap,true);};
  cleanup.push(()=>{done=true;stop();});
 }
 // The cigarette: zoom in on it, light only it, and let only it be tapped.
 function tapCigarette(){
  const item=CONFIG.hazards.find(h=>h.id===TARGET);
  if(currentRoom.id!==item.roomId)renderRoom(item.roomId);
  zoomRoom(true);
  const target=()=>$('objects').querySelector(`[data-id="${TARGET}"]`);
  const camera=$('camera'),b=target().getBoundingClientRect(),v=camera.getBoundingClientRect();
  camera.scrollTo({left:camera.scrollLeft+b.left+b.width/2-v.left-camera.clientWidth/2,top:camera.scrollTop+b.top+b.height/2-v.top-camera.clientHeight/2,behavior:'instant'});
  const f=document.createElement('div');f.className='tut-focus tut-pass';
  f.innerHTML='<div class="tut-dim"></div><div class="tut-ring"></div><div class="goal-pop in" role="dialog" aria-live="polite"><div class="goal-row"><img src="assets/design-system/fire-mascot.webp" alt=""><p>Đây là <b>tàn thuốc còn cháy</b> rơi trên thảm. Lửa có thể bén vào thảm rồi lan ra cả nhà!</p></div></div><span class="tap-go">Ấn để tiếp tục</span>';
  const hand=document.createElement('div');hand.className='tut-hand';hand.setAttribute('aria-hidden','true');
  hand.innerHTML='<i class="tap-ripple"></i><img src="assets/tutorial/tap-hand.png" alt="">';
  hand.hidden=true;document.body.append(f,hand);
  const ring=f.querySelector('.tut-ring'),pop=f.querySelector('.goal-pop');
  const place=()=>{const r=target().getBoundingClientRect(),pad=10;
   Object.assign(ring.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});hole(f,r.left-pad,r.top-pad,r.width+pad*2,r.height+pad*2);
   hand.style.left=(r.left+r.width/2)+'px';hand.style.top=(r.top+r.height/2)+'px';
   const below=r.bottom+pad+62;pop.style.top=(below+pop.offsetHeight<innerHeight-20?below:Math.max(12,r.top-pad-pop.offsetHeight-20))+'px';};
  // The room glides to its zoom (lifelab-bridge.js), so the box follows the cigarette every frame.
  let frame=requestAnimationFrame(function follow(){place();frame=requestAnimationFrame(follow);});
  // A tap anywhere in the lit box counts as the cigarette (its own hit shape is two thin
  // pieces, and the glove points between them); any other tap is swallowed, with no
  // penalty, and the glove nudges.
  const inside=e=>{const r=target().getBoundingClientRect(),pad=10;return e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad;};
  // First the card names the hazard and any tap goes on; then the glove shows up and only
  // the cigarette can be tapped.
  let teach=true;
  const guard=e=>{if(teach){e.preventDefault();e.stopPropagation();if(e.type==='click'&&f.classList.contains('ready'))tapStep();return;}const hit=inside(e)||e.target.closest?.(`[data-id="${TARGET}"]`);e.preventDefault();e.stopPropagation();
   if(hit){if(e.type==='click')finish();return;}
   hand.classList.remove('nudge');void hand.offsetWidth;hand.classList.add('nudge');};
  setTimeout(()=>f.classList.add('ready'),900);
  const tapStep=()=>{teach=false;f.classList.remove('ready');hand.hidden=false;f.querySelector('.tap-go').remove();pop.querySelector('p').innerHTML='Khi thấy nguy cơ, bé hãy <b>chạm vào nó</b> để xử lý nhé!';pop.classList.remove('in');void pop.offsetWidth;pop.classList.add('in');};
  document.addEventListener('click',guard,true);document.addEventListener('pointerdown',guard,true);
  cleanup.push(()=>{cancelAnimationFrame(frame);document.removeEventListener('click',guard,true);document.removeEventListener('pointerdown',guard,true);});
  // The run starts on this tap and opens the cigarette's lesson, as a normal find would.
  const finish=()=>{const el=target();clear();zoomRoom(false);bookNext=true;setState('search');el.click();};
 }
 // After the cigarette's lesson: light the notebook and let only it be tapped; it opens with the
 // cigarette in it. Returns false when it is not the time for this step.
 function book(){
  if(!bookNext)return false;
  bookNext=false;setState('tutorial');
  const target=$('notebook-button'),f=document.createElement('div');f.className='tut-focus';
  f.innerHTML='<div class="tut-dim"></div><div class="tut-ring"></div><div class="goal-pop in" role="dialog" aria-live="polite"><div class="goal-row"><img src="assets/design-system/fire-mascot.webp" alt=""><p>Nguy cơ bé tìm được sẽ nằm trong <b>cuốn sách</b> này. Bé hãy <b>ấn vào sách</b> để xem kiến thức nhé!</p></div></div>';
  const hand=document.createElement('div');hand.className='tut-hand';hand.setAttribute('aria-hidden','true');
  hand.innerHTML='<i class="tap-ripple"></i><img src="assets/tutorial/tap-hand.png" alt="">';
  document.body.append(f,hand);
  const pad=8,box=()=>target.getBoundingClientRect();
  const place=()=>{const r=box();Object.assign(f.querySelector('.tut-ring').style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});hole(f,r.left-pad,r.top-pad,r.width+pad*2,r.height+pad*2);
   hand.style.left=(r.left+r.width/2)+'px';hand.style.top=(r.top+r.height/2)+'px';f.querySelector('.goal-pop').style.top=(r.bottom+pad+70)+'px';};
  place();addEventListener('resize',place);cleanup.push(()=>removeEventListener('resize',place));
  const open=()=>{clear();seen=true;setState('search');showNotebook();};
  f.onclick=e=>{const r=box();
   if(e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad){open();return;}
   hand.classList.remove('nudge');void hand.offsetWidth;hand.classList.add('nudge');};
  return true;
 }
 function start(begin){
  if(seen){begin();return;}
  setState('tutorial');
  focus(()=>$('timer').closest('.timer-block'),'Bé có 3 phút để tìm 8 nguy cơ gây cháy trong nhà. Chạm nhầm đồ vật sẽ bị trừ 5 giây!', tryZoom);
 }
 return {start,clear,book,get done(){return seen}};
})();
