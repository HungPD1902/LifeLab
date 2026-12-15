'use strict';

// Presentation only: the game owns the countdown, targets and run lifecycle.
function createMissionPopup(container){
 let dialog=null,locked=[],closing=false,onAnimationEnd=null;
 function destroy(){
  if(dialog){dialog.removeEventListener('animationend',onAnimationEnd);dialog.remove();}
  locked.forEach(([node,wasInert])=>{node.inert=wasInert;});
  locked=[];dialog=null;closing=false;container.classList.remove('mission-overlay','mission-leaving');
 }
 function show({total,onStart}){
  destroy();
  // Figma "Game/Intro popup" (1890:8973): ../shared/popup.css.
  container.classList.add('mission-overlay');
  container.innerHTML=`<section id="mission-dialog" class="modal mission-dialog" role="dialog" aria-modal="true" aria-labelledby="mission-title" aria-describedby="mission-description" tabindex="-1">
   <div class="llx-card llx-intro">
    <img class="llx-mascot" src="../shared/img/intro-mascot.png" alt="" draggable="false">
    <h2 id="mission-title" class="llx-title">TRUY TÌM<br>NGUY CƠ CHÁY!</h2>
    <p id="mission-description" class="llx-text">Quan sát và chạm vào đủ <b>${total} nguy cơ</b> trước khi hết giờ nhé!</p>
    <button id="start" class="ll-pause-btn primary" type="button">Bắt đầu</button>
   </div>
  </section>`;
  dialog=container.querySelector('.mission-dialog');
  locked=[...container.parentElement.children].filter(node=>node!==container).map(node=>[node,node.inert]);
  locked.forEach(([node])=>{node.inert=true;});
  onAnimationEnd=event=>{
   if(!closing||event.target!==dialog||event.animationName!=='mission-popup-out')return;
   destroy();onStart();
  };
  dialog.addEventListener('animationend',onAnimationEnd);
  container.querySelector('#start').onclick=()=>{
   if(closing)return;
   closing=true;container.querySelector('#start').disabled=true;container.classList.add('mission-leaving');
   setTimeout(()=>{if(dialog){destroy();onStart();}},220);
  };
  dialog.focus({preventScroll:true});
 }
 return {show,destroy};
}
