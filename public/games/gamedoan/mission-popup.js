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
  // Figma "Explanation popup": the card is the designer's export; only the button is live.
  container.classList.add('mission-overlay');
  container.innerHTML=`<section id="mission-dialog" class="modal mission-dialog" role="dialog" aria-modal="true" aria-labelledby="mission-title" aria-describedby="mission-description" tabindex="-1">
   <img class="mission-art" src="assets/design-system/mission-popup.svg?v=2" alt="" draggable="false">
   <h2 id="mission-title" class="sr-only">Truy tìm nguy cơ cháy!</h2>
   <p id="mission-description" class="sr-only">Hãy quan sát thật kỹ và chạm vào những vị trí nguy hiểm để tìm đủ ${total} nguy cơ trước khi hết giờ nhé!</p>
   <button id="start" class="mission-go" type="button"><span class="sr-only">Bắt đầu nào!</span></button>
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
