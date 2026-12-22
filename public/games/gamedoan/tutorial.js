'use strict';
// First-run tutorial, in the style of game 2's: the screen dims round one thing at a time,
// a notice explains it, and a tap anywhere goes on. The clock stands still throughout (it
// only runs in the 'search' state). Steps: the timer, then the cigarette,
// shown first as a fire hazard (the living room zooms in on it and a card says why it is
// dangerous), then tapped by the child (a white glove shows where) to open its lesson. When the
// lesson closes, the glove points at the notebook, where the child can read what they found.
const Tutorial=(()=>{
 const TARGET='cigarette';
 // v3: the notebook step was added, so children who saw the old tutorial see it once more.
 const done=()=>!!profile.tutorialV3;
 let cleanup=[],bookNext=false;
 // The dim layer has a hole round the lit box (a huge box-shadow is not painted in full on
 // some phones, so the hole is cut with an even-odd clip-path instead).
 function hole(f,l,t,w,h){f.querySelector('.tut-dim').style.clipPath=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${l}px ${t}px,${l}px ${t+h}px,${l+w}px ${t+h}px,${l+w}px ${t}px,${l}px ${t}px)`;}
 function clear(){bookNext=false;cleanup.forEach(f=>f());cleanup=[];document.querySelectorAll('.tut-focus,.tut-hand').forEach(n=>n.remove());}
 // A dimmed screen with a ring round els(); the notice shows under or over it. A tap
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
  f.onclick=()=>{if(!f.classList.contains('ready'))return;clearTimeout(timer);removeEventListener('resize',place);f.remove();next();};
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
  const open=()=>{clear();profile.tutorialV3=true;save();setState('search');showNotebook();};
  f.onclick=e=>{const r=box();
   if(e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad){open();return;}
   hand.classList.remove('nudge');void hand.offsetWidth;hand.classList.add('nudge');};
  return true;
 }
 function start(begin){
  if(done()){begin();return;}
  setState('tutorial');
  focus(()=>$('timer').closest('.timer-block'),'Bé có 3 phút để tìm 8 nguy cơ gây cháy trong nhà. Chạm nhầm đồ vật sẽ bị trừ 5 giây!', tapCigarette);
 }
 return {start,clear,book,get done(){return done()}};
})();
