'use strict';

// Presentation only: the game owns the countdown, targets and run lifecycle.
function createMissionPopup(container){
 let dialog=null,locked=[],closing=false,onAnimationEnd=null;
 function destroy(){
  if(dialog){dialog.removeEventListener('animationend',onAnimationEnd);dialog.remove();}
  locked.forEach(([node,wasInert])=>{node.inert=wasInert;});
  locked=[];dialog=null;closing=false;container.classList.remove('mission-overlay','mission-leaving');
 }
 function show({total,duration,mascot,onStart}){
  destroy();
  const time=`${String(Math.floor(duration/60)).padStart(2,'0')}:${String(duration%60).padStart(2,'0')}`;
  container.classList.add('mission-overlay');
  container.innerHTML=`<section id="mission-dialog" class="modal mission-dialog" role="dialog" aria-modal="true" aria-labelledby="mission-title" aria-describedby="mission-description" tabindex="-1">
   <div class="mission-paper">
    <div class="mission-hero" aria-hidden="true"><span class="mission-spark mission-spark-left">✦</span>${mascot}<span class="mission-flame"><img src="assets/design-system/flame.svg" width="23" height="28" alt=""></span><span class="mission-spark mission-spark-right">✧</span></div>
    <p class="mission-eyebrow">NHIỆM VỤ CỦA BÉ</p>
    <h2 id="mission-title"><span>TRUY TÌM</span> NGUY CƠ CHÁY!</h2>
    <div id="mission-description" class="mission-description"><p>Căn phòng đang ẩn chứa những nguy cơ gây cháy!</p><p>Hãy quan sát thật kỹ và chạm vào những vị trí nguy hiểm để tìm đủ <strong>${total} nguy cơ</strong> trước khi hết giờ nhé!</p></div>
   </div>
   <div class="mission-footer">
    <div class="mission-facts">
     <div class="mission-fact"><svg class="mission-target" viewBox="0 0 36 36" aria-hidden="true"><circle cx="17" cy="19" r="13"/><circle cx="17" cy="19" r="8"/><circle cx="17" cy="19" r="2"/><path d="m17 19 13-13m-5 0h5v5"/></svg><div><small>Mục tiêu</small><strong>${total} nguy cơ</strong></div></div>
     <div class="mission-fact"><img src="assets/design-system/stopwatch-blue.webp" width="35" height="40" alt=""><div><small>Thời gian</small><strong>${time}</strong></div></div>
    </div>
    <aside class="mission-reminder" aria-label="Nhắc bé">
    <div class="mission-reminder-heading"><img src="assets/design-system/hint.svg" width="18" height="18" alt=""><span>Nhắc bé</span></div>
    <ul id="mission-controls" class="mission-controls" aria-label="Cách quan sát căn phòng">
     <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3m-6 12 3 3 3-3"/></svg><span>Kéo để di chuyển</span></li>
     <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="15" r="2"/><circle cx="15" cy="9" r="2"/><path d="m4 20 3-3M4 16v4h4M20 4l-3 3m-1-3h4v4"/></svg><span>Chụm/tách để zoom</span></li>
    </ul>
    </aside>
   </div>
   <button id="start" class="ds-button ds-primary mission-start">BẮT ĐẦU NÀO!</button>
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
