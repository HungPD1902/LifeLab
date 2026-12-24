'use strict';
// Positions are percentages of each room's original aligned artboard.
const hazardText = {
 wire:{title:'Dây điện bị hở',icon:'⌁',why:'Dây điện hở có thể làm bé bị điện giật và gây chập cháy.',prevention:'Bé không chạm vào dây hở. Báo bố mẹ để sửa hoặc thay dây mới.',hint:'Quan sát ổ điện trên tường cạnh ghế sofa.',captions:['Dây điện bị hở. Báo người lớn nhé!','Người lớn ngắt điện trước.','Người lớn thay dây điện bị hỏng.','Kiểm tra an toàn trước khi dùng lại.']},
 socket:{title:'Ổ cắm cắm quá nhiều đồ điện',icon:'ϟ',why:'Cắm nhiều đồ điện vào cùng một ổ cắm làm ổ nóng lên và dễ gây cháy.',prevention:'Nhắc người lớn rút bớt phích cắm không dùng. Bé không tự rút hay chạm vào ổ cắm.',hint:'Nhìn ổ cắm có nhiều dây phía sau tivi và cạnh quạt.',captions:['Ổ điện đang bị quá tải.....','Mình báo người lớn ngắt điện trước.','Người lớn rút bớt phích cắm không cần dùng.','Ổ điện đã được sắp xếp lại.']},
 cigarette:{title:'Tàn thuốc lá còn cháy',icon:'♨',why:'Đầu thuốc lá còn lửa rơi xuống thảm có thể làm thảm bén lửa.',prevention:'Bé không nhặt tàn thuốc. Nhắc người lớn dập tắt hẳn trong gạt tàn.',hint:'Quan sát mặt bàn và tấm thảm bên dưới bàn.',captions:['Có tàn thuốc. Báo người lớn nhé!','Người lớn dập bằng nước, chờ nguội hẳn.','Tàn thuốc đã nguội được bỏ vào thùng rác.','Đặt thùng rác lại dưới gầm bàn.']}
};
const ROOM_CATALOG={living:{...ROOM_ASSETS,id:'living',title:'Phòng khách',image:'assets/visual/final.webp',safeImage:'assets/visual/safe.webp'},bedroom:EXTRA_ROOM_ASSETS.bedroom,kitchen:EXTRA_ROOM_ASSETS.kitchen};
const ROOMS=['kitchen','living','bedroom'].map(id=>ROOM_CATALOG[id]);
let currentRoom=ROOM_CATALOG.living;
const CONFIG = {duration:180,maxHints:1,penalty:5,hintDuration:3000,lessonDuration:17000,recordedNarration:true,
 hazards:Object.values(ROOM_CATALOG).flatMap(room=>room.hazards.map(h=>({...h,...(hazardText[h.id]||EXTRA_ROOM_CONTENT[h.id]),removeAfter:(EXTRA_ROOM_CONTENT[h.id]?.removeAfter)||['bedroom-charging'].includes(h.id),roomId:room.id,sceneImage:room.image,safeImage:h.repairImage||room.safeImage,region:[h.bounds[0]-4,h.bounds[1]-4,h.bounds[2]+8,h.bounds[3]+8],crop:[h.bounds[0]+h.bounds[2]/2,h.bounds[1]+h.bounds[3]/2,600]}))),
 normal:Object.values(ROOM_CATALOG).flatMap(room=>room.normal.map(n=>({...n,roomId:room.id})))
};
function roomHazards(){return CONFIG.hazards.filter(h=>h.roomId===currentRoom.id);}
function syncRoomNavigation(){
 const index=ROOMS.indexOf(currentRoom),searching=state==='search';
 $('room-prev').disabled=!searching||index===0;$('room-next').disabled=!searching||index===ROOMS.length-1;
 $('room-prev').setAttribute('aria-label',index>0?'Sang '+ROOMS[index-1].title:'Đang ở phòng đầu tiên');
 $('room-next').setAttribute('aria-label',index<ROOMS.length-1?'Sang '+ROOMS[index+1].title:'Đang ở phòng cuối cùng');
 $('hint').disabled=!searching||roomHazards().every(h=>found.has(h.id));
 if($('house-back'))$('house-back').disabled=!searching;
 if($('pause'))$('pause').disabled=!searching;
 if($('notebook-button'))$('notebook-button').disabled=!searching;
 document.querySelector('.hud-room-label').textContent=currentRoom.title.toLocaleUpperCase('vi')+(roomHazards().every(h=>found.has(h.id))?' ✓':'');
}
// `zoom`: how far the new room starts zoomed in (1 shows it whole).
function renderRoom(id,zoom=1){
 const room=ROOMS.find(r=>r.id===id);if(!room)return;
 clearObjectFeedback();endCameraDrag();cameraPinch=null;pinchSequence=false;roomZoom=1;
 currentRoom=room;
 const art=document.querySelector('.scene-art');art.style.width='';art.style.aspectRatio=room.width+'/'+room.height;
 $('scene').classList.remove('zoomed');$('scene').dataset.room=room.id;
 $('kitchen').src=room.image;$('kitchen').style.aspectRatio=room.width+'/'+room.height;
 $('kitchen').alt=room.title+', quan sát và chạm vào các nguy cơ gây cháy';
 $('camera').setAttribute('aria-label',room.title+', kéo hoặc vuốt để quan sát');
 $('repairs').replaceChildren();mountObjects();
 for(const h of roomHazards())if(resolved.has(h.id))renderResolutionPatch(h);
 $('hint-region').hidden=true;$('scene-toast').hidden=true;syncRoomNavigation();centerCamera();
 // Given a point, the zoom jumps there instead of gliding from the previous room.
 if(zoom>1){const view=$('camera').getBoundingClientRect();setRoomZoom(zoom,view.left+view.width/2,view.top+view.height/2);}
}
function switchRoom(target){
 if(state!=='search')return;tick();if(state!=='search')return;
 const index=typeof target==='number'?ROOMS.indexOf(currentRoom)+target:ROOMS.findIndex(r=>r.id===target);
 if(index<0||index>=ROOMS.length||ROOMS[index]===currentRoom)return;
 renderRoom(ROOMS[index].id,roomZoom);$('announcer').textContent='Đã sang '+currentRoom.title+'. Tiến độ và thời gian được giữ nguyên.';
}
function styleHighlight(button,item){
  button.style.setProperty('--object-sprite',`url("${item.sprite}")`);
}
let activeObjectFeedback=null;
const warmedObjectSprites=new Set();
function warmObjectSprites(item){
 if(warmedObjectSprites.has(item.id))return;
 warmedObjectSprites.add(item.id);
 for(const src of [item.sprite,item.underlay]){const image=new Image();image.decoding='async';image.src=src;}
}
function clearObjectFeedback(){
 if(!activeObjectFeedback)return;
 clearTimeout(activeObjectFeedback.timer);
 activeObjectFeedback.nodes.forEach(node=>node.remove());
 activeObjectFeedback=null;
}
function showObjectFeedback(item){
 clearObjectFeedback();
 const [x,y,w,h]=item.bounds,art=document.querySelector('.scene-art');
 const underlay=document.createElement('img'),sprite=document.createElement('img'),label=document.createElement('div');
 underlay.src=item.underlay;underlay.className='normal-object-underlay';
 sprite.src=item.sprite;sprite.className='normal-object-lift';
 for(const node of [underlay,sprite]){
  node.alt='';node.setAttribute('aria-hidden','true');
  Object.assign(node.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
 }
 // Existing repairs stay above this temporary patch, even near the fan/cables.
 $('repairs').prepend(underlay);art.append(sprite);
 label.className='normal-object-label';label.textContent=item.title+' · Chưa phải nguy cơ';
 label.setAttribute('role','status');$('scene').append(label);
 const target=$('objects').querySelector(`[data-id="${item.id}"]`).getBoundingClientRect(),scene=$('scene').getBoundingClientRect();
 label.style.left=Math.max(12,Math.min(scene.width-label.offsetWidth-12,target.left+target.width/2-scene.left-label.offsetWidth/2))+'px';
 label.style.top=Math.max(82,Math.min(scene.height-label.offsetHeight-20,target.top-scene.top-label.offsetHeight-18))+'px';
 activeObjectFeedback={nodes:[underlay,sprite,label],timer:setTimeout(clearObjectFeedback,950)};
}
function applyHitShape(button,item){
  const id='hit-'+item.id;
  if(!document.getElementById(id)){
    const ns='http://www.w3.org/2000/svg',clip=document.createElementNS(ns,'clipPath'),path=document.createElementNS(ns,'path');
    clip.id=id;clip.setAttribute('clipPathUnits','objectBoundingBox');path.setAttribute('d',item.hitShape);clip.append(path);document.querySelector('.svg-defs defs').append(clip);
  }
  button.style.clipPath=`url(#${id})`;
}
const $ = id => document.getElementById(id);
const SAVE_KEY = 'safe-kitchen-v1';
let profile;
try { profile = JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { profile = {}; }
profile = { plays:0, bestReward:0, coins:0, learned:[], ...profile };
if (!Array.isArray(profile.learned)) profile.learned=[];
profile.bestReward=Math.max(0,Math.min(20,Number(profile.bestReward)||0));
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile));}catch{/* The game remains playable with session-only progress. */}};
let activeLesson=null, resolved=new Set(), gameElapsed=0, wrongClicks=0;
const gameAudio=createGameAudio();
let state='intro', remaining=CONFIG.duration, found=new Set(), wrong=new Set(), hints=0, lessonTimers=[], runSerial=0, soundEnabled=!gameAudio.settings.muted, lastTick=performance.now(), resultData;
const mascot='<img class="mascot" src="assets/design-system/fire-mascot.webp" width="100" height="100" alt="" aria-hidden="true">';
const missionPopup=createMissionPopup($('overlay'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function audio(){if(soundEnabled)gameAudio.play('pop');}
function setState(next){if(next==='search')window.LearningApp?.revealGame();state=next;if(next!=='intro')missionPopup.destroy();gameAudio.setState(next,remaining);lastTick=performance.now();const searching=next==='search';if(!searching)clearObjectFeedback();if(next!=='hint')$('hint-region').hidden=true;$('pause').disabled=!searching;$('notebook-button').disabled=!searching;syncRoomNavigation();$('state-label').textContent=({intro:'Sẵn sàng khám phá',search:'Đang khám phá căn nhà',lesson:'Đang học cùng Tí · Đồng hồ đã dừng',ad:'Xem quảng cáo để nhận gợi ý · Đồng hồ đã dừng',hint:'Gợi ý của Tí · Đồng hồ đã dừng',pause:'Tạm dừng',result:'Đã kết thúc lượt chơi',review:'Xem lại kiến thức',notebook:'Sổ tay khám phá · Đồng hồ đã dừng'})[next]||'';}
const hudSnapshot={seconds:null,progress:null,hints:null};
function updateHud(){
  gameAudio.setClock(remaining);
  const seconds=Math.max(0,Math.ceil(remaining));
  if(seconds!==hudSnapshot.seconds){
    hudSnapshot.seconds=seconds;
    $('timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
    $('timer').parentElement.parentElement.classList.toggle('danger',seconds<=30);
  }
  const progress=`${found.size}/${CONFIG.hazards.length}`;
  if(progress!==hudSnapshot.progress){
    hudSnapshot.progress=progress;
    $('progress').innerHTML=`${found.size}/<span>${CONFIG.hazards.length}</span>`;
    $('notebook-count').textContent=progress;
    $('notebook-badge').textContent=String(found.size);$('notebook-badge').hidden=false;
    $('notebook-button').setAttribute('aria-label','Sổ tay khám phá, đã tìm '+found.size+' trên '+CONFIG.hazards.length+' nguy cơ');
    $('progress-dots').innerHTML=CONFIG.hazards.map((h,i)=>`<span class="${i<found.size?'found':''}"></span>`).join('');
  }
  if(hints!==hudSnapshot.hints){
    hudSnapshot.hints=hints;
    $('hint-badge').textContent=String(CONFIG.maxHints-hints);
    $('hint').setAttribute('aria-label','Gợi ý, xem quảng cáo để dùng, còn '+(CONFIG.maxHints-hints)+' lần');
    // One hint a run: once its ad has been watched the button leaves the HUD until the next run.
    $('hint').hidden=hints>=CONFIG.maxHints;
  }
}
function mountObjects(){
 const container=$('objects');container.replaceChildren();
 [...CONFIG.normal,...CONFIG.hazards].filter(item=>item.roomId===currentRoom.id).forEach(item=>{
  const button=document.createElement('button');button.className='object';button.dataset.id=item.id;applyHitShape(button,item);
  const [x,y,w,h]=item.hitBounds||item.bounds;Object.assign(button.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  const hazard=CONFIG.hazards.includes(item);if(!hazard)warmObjectSprites(item);
  if(found.has(item.id))button.classList.add('found');if(resolved.has(item.id))button.classList.add('resolved');
  if(resolved.has(item.id)&&(item.id==='cigarette'||item.removeAfter))button.disabled=true;
  button.setAttribute('aria-label',hazard?(found.has(item.id)?'Đã xử lý. Xem lại: '+item.title:'Quan sát vật tại '+Math.round(x)+'% chiều ngang, '+Math.round(y)+'% chiều dọc'):item.title);
  button.addEventListener('click',event=>{event.stopPropagation();if(state!=='search')return;tick();if(state!=='search')return;
   if((item.sound==='meow'||item.id==='obj-2416')&&soundEnabled)gameAudio.play('meow');
   if(hazard){if(found.has(item.id))audio();discover(item);}else{wrong.add(item.id);penalize(event,item);}
  });container.append(button);
 });
}
function updateNotebook(){const container=$('discoveries');container.replaceChildren();CONFIG.hazards.forEach((h,i)=>{const item=document.createElement(found.has(h.id)?'button':'div');item.className='discovery '+(found.has(h.id)?'unlocked':'');item.innerHTML=`<span class="number">${found.has(h.id)?'✓':String(i+1).padStart(2,'0')}</span><span>${found.has(h.id)?esc(h.title):'Chưa khám phá'}</span>`;if(found.has(h.id))item.addEventListener('click',()=>{if(state==='search'){tick();if(state==='search')showLesson(h,true);}});container.append(item);});}
function clearLessonTimers(){lessonTimers.forEach(clearTimeout);lessonTimers=[];activeLesson?.stop();activeLesson=null;}
// The message stays until the child changes rooms (renderRoom), opens a lesson or the run ends;
// taps go through it.
function showToast(message){$('scene-toast').textContent=message;$('scene-toast').hidden=false;$('announcer').textContent=message;}
function penalize(event,item){showObjectFeedback(item);wrongClicks++;remaining=Math.max(0,remaining-CONFIG.penalty);updateHud();audio('wrong');const marker=document.createElement('span');marker.className='penalty';marker.textContent='−5s';marker.style.left=item.bounds[0]+'%';marker.style.top=item.bounds[1]+'%';$('objects').append(marker);setTimeout(()=>marker.remove(),1200);$('timer').classList.remove('shake');void $('timer').offsetWidth;$('timer').classList.add('shake');$('announcer').textContent='Đồ vật này không phải nguy cơ trong màn chơi. Trừ 5 giây.';if(remaining<=0)finish(false);}
function discover(h){if(h.roomId!==currentRoom.id)renderRoom(h.roomId);const review=found.has(h.id);if(!review){found.add(h.id);const button=$('objects').querySelector(`[data-id="${h.id}"]`);button.classList.add('found');applyResolution(h);updateHud();updateNotebook();audio();}showLesson(h,review);}
function cropStyle(h){return `background-image:url("${h.sprite}");background-size:contain;background-position:center;background-repeat:no-repeat`;}
// Explanation popup ("Group 107"): a picture of the hazard in its room, the hazard's name and
// what the child should do, then "Tiếp tục tìm".
const HAZARD_POPUP={
 socket:['Ổ cắm điện quá tải','Hãy nhắc người lớn rút bớt phích cắm không dùng nhé!'],
 cigarette:['Tàn thuốc rơi trên thảm','Hãy nhắc người lớn dập tắt hẳn thuốc vào gạt tàn nha!'],
 wire:['Dây điện bị hở, đứt gãy','Không được chạm vào mà hãy gọi người lớn sửa ngay thôi!'],
 'bedroom-charging':['Sạc thiết bị trên giường','Hãy sạc máy trên bàn thoáng và rút điện khi đầy pin bé ơi!'],
 'bedroom-iron':['Để quên bàn là đang bật','Hãy nhắc người lớn tắt nút và rút phích cắm ngay nào!'],
 'kitchen-matches':['Diêm ở vị trí trong tầm tay trẻ','Không được lấy nghịch mà hãy nhờ người lớn cất lên cao bé nha!'],
 'kitchen-kettle':['Bình đun nước chưa rút điện','Không được chạm vào mà hãy nhắc người lớn rút phích cắm đấy!'],
 'kitchen-pot':['Bếp bật không có người trông','Hãy gọi người lớn tắt bếp hoặc quay lại trông ngay đi nào!'],
};
// The picture fades from the hazard (…-before) to the same spot made safe (…-after) and back.
for(const id of Object.keys(HAZARD_POPUP))for(const s of ['before','after']){const img=new Image();img.decoding='async';img.src=`assets/visual/popup/${id}-${s}.webp?v=1`;}
function showLesson(h,review=false){
  const [popupTitle,popupText]=HAZARD_POPUP[h.id]||[h.title,(h.captions&&h.captions[0])||h.why||''];
  if(h.roomId!==currentRoom.id)renderRoom(h.roomId);
  clearLessonTimers();setState('lesson');$('scene-toast').hidden=true;
  $('overlay').innerHTML=`<section class="modal animation-lesson hz-pop" role="dialog" aria-modal="true" aria-labelledby="lesson-title" aria-describedby="lesson-desc">
    <div class="lesson-head"><span class="lesson-found-pill">${review?'↺':found.size+'/'+CONFIG.hazards.length}</span><h2 id="lesson-title">${esc(popupTitle)}</h2></div>
    <div class="hz-art hz-fade"><img src="assets/visual/popup/${esc(h.id)}-before.webp?v=1" alt="" draggable="false"><img class="hz-after" src="assets/visual/popup/${esc(h.id)}-after.webp?v=1" alt="" draggable="false"></div>
    ${lessonSceneMarkup(h)}
    <div class="lesson-meter" aria-hidden="true" style="display:none"><span id="lesson-fill"></span></div>
    <p class="lesson-desc" id="lesson-desc">${esc(popupText)}</p>
    <button id="skip-lesson" class="lesson-skip ds-button ds-primary" aria-label="Tiếp tục tìm"><span class="lesson-skip-label">Tiếp tục tìm</span></button>
    <div class="lesson-player-controls" role="group" aria-label="Điều khiển mô phỏng" style="display:none">
      <button id="lesson-toggle" class="ds-button ds-secondary ds-icon" aria-label="Tạm dừng" aria-pressed="false"><img class="ds-icon-image" src="assets/design-system/pause.svg" width="24" height="24" alt=""></button>
      <button id="lesson-replay" class="ds-button ds-secondary ds-icon" aria-label="Xem lại"><img class="ds-icon-image" src="assets/design-system/retry.svg" width="24" height="24" alt=""></button>
      <button id="lesson-voice" class="ds-button ds-secondary ds-icon" aria-label="Tắt thuyết minh" aria-pressed="true"><img class="ds-icon-image" src="assets/design-system/volume.svg" width="24" height="24" alt=""></button>
    </div>
    <div id="lesson-status" class="sr-only" role="status">Đồng hồ đã dừng</div>
  </section>`;
  focusDialog();
  const serial=runSerial;
  const complete=(completed=false)=>{
    if(serial!==runSerial||state!=='lesson')return;
    clearLessonTimers();applyResolution(h);
    if(completed&&!profile.learned.includes(h.id)){profile.learned.push(h.id);save();}
    $('overlay').replaceChildren();
    if(found.size===CONFIG.hazards.length)finish(true);
    // First run: after the cigarette the tutorial points at the notebook.
    else if(typeof Tutorial!=='undefined'&&Tutorial.book())return;
    else {setState('search');$('camera').focus({preventScroll:true});if(roomHazards().every(item=>found.has(item.id)))showToast('Phòng này đã hết mối nguy rồi! Bé đổi phòng để tìm mối nguy khác nhé!');}
  };
  $('skip-lesson').onclick=()=>complete();
  activeLesson=playLesson(h,popupText,complete);
}
function hint(){if(state!=='search'||hints>=CONFIG.maxHints)return;tick();if(state!=='search')return;if(roomHazards().every(item=>found.has(item.id)))return;
 // A hint is paid for with an ad (../shared/ad.js), not with time: the clock stands still.
 const serial=runSerial;setState('ad');
 window.LifeLabAd.offer({onReward:()=>{if(serial===runSerial&&state==='ad')showHint();},onClose:()=>{if(serial===runSerial&&state==='ad')setState('search');}});
}
function showHint(){const h=roomHazards().find(item=>!found.has(item.id));if(!h){setState('search');return;}hints++;updateHud();setState('hint');const [x,y,w,height]=h.region;Object.assign($('hint-region').style,{left:x+'%',top:y+'%',width:w+'%',height:height+'%'});$('hint-region').hidden=false;$('announcer').textContent=h.hint;const serial=runSerial;lessonTimers.push(setTimeout(()=>{if(serial===runSerial&&state==='hint'){setState('search');}},CONFIG.hintDuration));}
function intro(){
 setState('intro');
 const serial=runSerial;
 const begin=()=>{setState('search');$('camera').focus({preventScroll:true});};
 // "Chơi lại" on the end popup (shared/end.js) starts straight away: no popup, no tutorial.
 const opening=next=>(window.llOpenZoom||(f=>f()))(next);   // lifelab-bridge.js loads after game.js
 if(window.llReplay){clearLessonTimers();opening(()=>{if(serial===runSerial)begin();});return;}
 missionPopup.show({total:CONFIG.hazards.length,duration:CONFIG.duration,mascot,onStart:()=>{
  if(serial!==runSerial||state!=='intro')return;
  clearLessonTimers();
  // First run: the tutorial (tutorial.js) leads to the cigarette, then the clock starts.
  opening(()=>{if(serial!==runSerial||state!=='intro')return;if(typeof Tutorial!=='undefined')Tutorial.start(begin);else begin();});
 }});
}

function reset(){
 if(typeof Tutorial!=='undefined')Tutorial.clear();clearObjectFeedback();window.LearningApp?.revealGame();gameElapsed=0;wrongClicks=0;runSerial++;clearLessonTimers();
 remaining=CONFIG.duration;found=new Set();wrong=new Set();hints=0;resultData=null;resolved.clear();
 document.querySelectorAll('.confetti,.penalty,.hazard-outline').forEach(n=>n.remove());
 renderRoom('living');updateHud();updateNotebook();intro();
}
// The volume sliders of the settings popup (../shared/volume.js) drive this game's own settings.
const volumeMix={get:k=>gameAudio.settings[k],set:(k,v)=>gameAudio.setVolume(k,v),get muted(){return !soundEnabled},set muted(v){if(v===soundEnabled)toggleSound();},preview:k=>{if(k==='effects')audio();}};
// The back button: Figma "Game 1 · Tạm dừng" (2181:8467), the shared pause popup (../shared/pause.js).
// Before the search starts there is no clock to stop, so the popup leaves the state alone.
function pause(){
 if(state==='hint'){clearLessonTimers();setState('search');}
 const searching=state==='search';
 if(searching){tick();if(state!=='search')return;setState('pause');}
 window.LifeLabPause.open({resume:()=>{if(searching)setState('search');},restart:()=>window.LearningApp?window.LearningApp.startGame():reset(),exit:()=>window.parent.postMessage({type:'lifelab:game:back',game:1},'*')});
}
// The settings button: the sound levels only.
function soundSettings(){
 if(state!=='search')return;tick();if(state!=='search')return;setState('pause');
 window.LifeLabPause.settings({mix:volumeMix,rows:[['music','Nhạc nền'],['effects','Hiệu ứng'],['voice','Giọng đọc']],resume:()=>setState('search')});
}
// In the app the end popup (../shared/end.js) brings its own confetti and sounds, as in games 2-4.
function finish(won){clearLessonTimers();$('scene-toast').hidden=true;setState('result');remaining=Math.max(0,remaining);updateHud();const seconds=Math.ceil(remaining);const stars=won?(remaining>=75?3:remaining>=45?2:1):0;const reward=won?({1:10,2:15,3:20})[stars]:5;const added=Math.max(0,reward-profile.bestReward);const coin=won&&profile.bestReward>=20?1:0;profile.bestReward=Math.max(profile.bestReward,reward);profile.coins+=coin;profile.plays++;save();resultData={won,seconds,stars,added,coin,elapsed:gameElapsed,mistakes:wrongClicks};showResult();if(won&&!window.LearningApp){audio('correct');for(let i=0;i<35;i++){const c=document.createElement('i');c.className='confetti';c.style.left=Math.random()*100+'%';c.style.background=['#ffc969','#e98757','#83b78d','#fff5cc'][i%4];c.style.animationDelay=Math.random()*.8+'s';$('scene').append(c);setTimeout(()=>c.remove(),4000);}}}
function showResult(){if(window.LearningApp){window.LearningApp.showGameResult(resultData);return;}setState('result');const r=resultData;$('overlay').innerHTML=`<section class="modal" role="dialog" aria-modal="true" aria-labelledby="result-title">${mascot}<p class="eyebrow">${r.won?'NGƯỜI HÙNG NHỎ CỦA CĂN NHÀ':'MỖI LẦN CHƠI, MỘT TIẾN BỘ'}</p><h2 id="result-title">${r.won?'Bé làm tốt lắm!':'Mình thử thêm lần nữa nhé!'}</h2>${r.won?`<div class="stars" aria-label="${r.stars} sao">${'★'.repeat(r.stars)}<span>${'☆'.repeat(3-r.stars)}</span></div>`:'<p>Hết giờ rồi! Bé đã tìm được '+found.size+'/'+CONFIG.hazards.length+' nguy cơ. Những bí mật còn lại đang đợi bé khám phá.</p>'}<div class="result-stats"><div><strong>${found.size}/${CONFIG.hazards.length}</strong><small>Nguy cơ phát hiện</small></div><div><strong>${r.seconds}s</strong><small>Thời gian còn lại</small></div></div><div class="reward">${r.coin?'＋1 xu cho Tí':'＋'+r.added+' EXP cho Tí'}<small>EXP của bài: ${profile.bestReward}/20${r.added===0?' · Bé đã nhận phần thưởng thành tích này':''}</small></div><button id="replay" class="primary ds-button ds-primary">Chơi lại · Tinh mắt hơn nữa →</button><div class="modal-actions"><button id="review" class="secondary ds-button ds-secondary">▤ Xem lại kiến thức</button><button id="next" class="secondary ds-button ds-secondary">Bài tiếp theo →</button></div></section>`;focusDialog();$('replay').onclick=reset;$('review').onclick=showReview;$('next').onclick=()=>showToast('Bé đã tìm đủ nguy cơ trong ba phòng. Cùng ôn lại kiến thức nhé!',3500);}
function showReview(){window.LearningApp?.revealGame();setState('review');const discovered=CONFIG.hazards.filter(h=>found.has(h.id));const mistaken=CONFIG.normal.filter(n=>wrong.has(n.id));$('overlay').innerHTML=`<section class="modal review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title"><p class="eyebrow">SỔ TAY CỦA NGƯỜI HÙNG NHỎ</p><h2 id="review-title">Những điều bé đã học</h2>${discovered.length?discovered.map(h=>`<article class="review-item"><div class="review-photo" style="${cropStyle(h)}" role="img" aria-label="${esc(h.title)}"></div><h3>✓ ${esc(h.title)}</h3><p>${esc(h.why)}</p><p><strong>Phòng tránh:</strong> ${esc(h.prevention)}</p></article>`).join(''):'<p>Chưa có nguy cơ nào được phát hiện. Hãy thử lại để mở những bài học mới nhé!</p>'}${mistaken.length?'<p class="eyebrow">NHỮNG ĐỒ VẬT BÉ ĐÃ CHẠM NHẦM</p>'+mistaken.map(n=>`<article class="review-item"><h3>${esc(n.title)}</h3><p>${esc(n.reason)}</p></article>`).join(''):''}<button id="back-result" class="primary ds-button ds-primary">Quay lại kết quả</button></section>`;focusDialog();$('back-result').onclick=showResult;}
// The notebook ("Explanation popup"): one row per hazard found, in the order the child found them,
// each with the same number, name and advice as in its own popup. A row opens that lesson again.
function showNotebook(){
  if(state!=='search')return;tick();if(state!=='search')return;setState('notebook');
  const total=CONFIG.hazards.length,items=[...found].map(id=>CONFIG.hazards.find(h=>h.id===id)).filter(Boolean);
  const rows=items.map((h,i)=>{const [title,text]=HAZARD_POPUP[h.id]||[h.title,h.why||''];
    return `<li><button class="nb-row" data-lesson="${esc(h.id)}"><img src="assets/visual/popup/${esc(h.id)}-before.webp?v=1" alt="" draggable="false" style="object-position:${NOTEBOOK_CROP[h.id]??50}% 50%"><span class="nb-text"><span class="nb-head"><span class="nb-count">${i+1}/${total}</span><strong>${esc(title)}</strong></span><span class="nb-desc">${esc(text)}</span></span></button></li>`;}).join('');
  $('overlay').innerHTML=`<section class="modal notebook-modal nb-pop" role="dialog" aria-modal="true" aria-labelledby="notebook-title"><h2 id="notebook-title">Những nguy cơ đã tìm</h2>${rows?`<ul class="nb-list">${rows}</ul>`:'<p class="nb-empty">Bé chưa tìm thấy nguy cơ nào. Hãy chạm vào những chỗ nguy hiểm trong nhà nhé!</p>'}<button id="close-notebook" class="ds-button ds-primary"><span>Tiếp tục tìm</span></button></section>`;
  focusDialog();
  const list=$('overlay').querySelector('.nb-list');
  if(list){const more=()=>list.classList.toggle('more',list.scrollHeight-list.clientHeight-list.scrollTop>4);list.onscroll=more;more();}
  $('close-notebook').onclick=()=>{$('overlay').replaceChildren();setState('search');};
  $('overlay').querySelectorAll('[data-lesson]').forEach(button=>{button.onclick=()=>showLesson(CONFIG.hazards.find(h=>h.id===button.dataset.lesson),true);});
}
// Where the hazard sits across its picture (%), for the notebook's square crop.
const NOTEBOOK_CROP={socket:42,cigarette:50,wire:45,'bedroom-charging':87,'bedroom-iron':42,'kitchen-matches':65,'kitchen-kettle':50,'kitchen-pot':49};
$('notebook-button').onclick=showNotebook;
function focusDialog(){const modal=$('overlay').querySelector('.modal');if(modal){modal.tabIndex=-1;modal.focus({preventScroll:true});}}
function tick(){const now=performance.now();if(state==='search'&&!window.LifeLabPause?.isOpen){const elapsed=Math.min(remaining,(now-lastTick)/1000);gameElapsed+=elapsed;remaining=Math.max(0,remaining-elapsed);updateHud();if(remaining<=0)finish(false);}lastTick=now;}
function toggleSound(){
 soundEnabled=!soundEnabled;
 gameAudio.setMuted(!soundEnabled);
 $('sound')?.setAttribute('aria-label',soundEnabled?'Tắt âm thanh':'Bật âm thanh');
 $('sound')?.setAttribute('aria-pressed',String(soundEnabled));
 if($('sound-icon'))$('sound-icon').src='assets/design-system/'+(soundEnabled?'volume':'mute')+'.svg';
 activeLesson?.setSound();
}
$('hint').onclick=hint;$('pause').onclick=soundSettings;if($('house-back'))$('house-back').onclick=pause;
$('room-prev').onclick=()=>switchRoom(-1);$('room-next').onclick=()=>switchRoom(1);
document.addEventListener('visibilitychange',()=>{gameAudio.setHidden(document.hidden);activeLesson?.setHidden(document.hidden);if(document.hidden&&state==='search')pause();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(state==='search')pause();else if(state==='pause')$('resume')?.click();}if(e.key==='Tab'&&$('overlay').children.length){const buttons=[...$('overlay').querySelectorAll('button:not(:disabled),[href]')];if(!buttons.length){e.preventDefault();return;}const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===$('overlay').querySelector('.modal'))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||!$('overlay').contains(document.activeElement))){e.preventDefault();first.focus();}}});
$('target-count').textContent=CONFIG.hazards.length+' nguy cơ gây cháy';
let roomZoom=1;
function centerCamera(){const camera=$('camera');camera.scrollLeft=(camera.scrollWidth-camera.clientWidth)/2;camera.scrollTop=(camera.scrollHeight-camera.clientHeight)/2;document.querySelector('.camera-tip').textContent='←  Di chuyển để khám phá ngôi nhà  →';}
function setRoomZoom(value,clientX,clientY){
 const camera=$('camera'),art=document.querySelector('.scene-art'),before=art.getBoundingClientRect(),viewport=camera.getBoundingClientRect();
 const anchorX=clientX??viewport.left+viewport.width/2,anchorY=clientY??viewport.top+viewport.height/2;
 const x=(anchorX-before.left)/before.width,y=(anchorY-before.top)/before.height;
 roomZoom=Math.max(1,Math.min(5,value));
 $('scene').classList.toggle('zoomed',roomZoom>1);
 const overviewWidth=camera.clientWidth*(camera.clientWidth>camera.clientHeight?.62:1);
 art.style.width=roomZoom===1?'':overviewWidth*roomZoom+'px';
 camera.scrollLeft=art.offsetLeft+x*art.offsetWidth-(anchorX-viewport.left);
 camera.scrollTop=art.offsetTop+y*art.offsetHeight-(anchorY-viewport.top);

}
function zoomRoom(value){setRoomZoom(value?2.4:1);centerCamera();}
$('camera').addEventListener('wheel',event=>{
 event.preventDefault();if(window.llOpenZoom)return;   // no zoom by hand in LifeLab
 if(state!=='search')return;
 event.preventDefault();
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?$('camera').clientHeight:1);
 setRoomZoom(roomZoom*Math.exp(-Math.max(-100,Math.min(100,delta))*.002),event.clientX,event.clientY);
},{passive:false});
// One finger keeps native scrolling. Only two-finger gestures are intercepted.
let cameraPinch=null,pinchSequence=false;
function touchPair(touches){const a=touches[0],b=touches[1];return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};}
$('camera').addEventListener('touchstart',event=>{
 if(state!=='search'||event.touches.length!==2)return;
 event.preventDefault();endCameraDrag();
 const pair=touchPair(event.touches),rect=document.querySelector('.scene-art').getBoundingClientRect();
 cameraPinch={zoom:roomZoom,distance:Math.max(1,pair.distance),x:(pair.x-rect.left)/rect.width,y:(pair.y-rect.top)/rect.height};
 pinchSequence=true;ignoreCameraClick=true;ignoreTouchClick=true;
},{passive:false});
$('camera').addEventListener('touchmove',event=>{
 if(!pinchSequence)return;
 event.preventDefault();
 if(!cameraPinch||event.touches.length!==2||state!=='search')return;
 const pair=touchPair(event.touches),camera=$('camera'),art=document.querySelector('.scene-art'),rect=camera.getBoundingClientRect();
 setRoomZoom(cameraPinch.zoom*pair.distance/cameraPinch.distance,pair.x,pair.y);
 camera.scrollLeft=art.offsetLeft+cameraPinch.x*art.offsetWidth-(pair.x-rect.left);
 camera.scrollTop=art.offsetTop+cameraPinch.y*art.offsetHeight-(pair.y-rect.top);
},{passive:false});
function finishPinch(event){if(!pinchSequence)return;cameraPinch=null;ignoreCameraClick=true;ignoreTouchClick=true;if(!event.touches.length)pinchSequence=false;}
$('camera').addEventListener('touchend',finishPinch,{passive:true});
$('camera').addEventListener('touchcancel',finishPinch,{passive:true});
$('camera').addEventListener('dblclick',event=>{if(state==='search'&&!event.target.closest('.object')){event.preventDefault();zoomRoom(!$('scene').classList.contains('zoomed'));}});
document.querySelector('.mission-target').textContent='Tìm '+CONFIG.hazards.length+' nguy cơ';
new ResizeObserver(()=>{if(roomZoom===1)centerCamera();else setRoomZoom(roomZoom);}).observe($('camera'));
// Touch uses native scrolling; only mouse/pen dragging writes scroll positions.
let cameraDrag=null,ignoreCameraClick=false,ignoreTouchClick=false;
document.addEventListener('pointerdown',()=>{ignoreTouchClick=false;},true);
document.addEventListener('click',event=>{if(ignoreTouchClick&&event.detail!==0){ignoreTouchClick=false;event.preventDefault();event.stopPropagation();}},true);
$('camera').addEventListener('pointerdown',event=>{if(!pinchSequence&&event.isPrimary&&event.button===0&&state==='search'){endCameraDrag();ignoreCameraClick=false;cameraDrag={id:event.pointerId,type:event.pointerType,target:event.target,x:event.clientX,y:event.clientY,left:$('camera').scrollLeft,top:$('camera').scrollTop,moved:false};}});
document.addEventListener('pointermove',event=>{
  if(!cameraDrag||event.pointerId!==cameraDrag.id)return;
  if(state!=='search'){endCameraDrag();return;}
  const dx=event.clientX-cameraDrag.x,dy=event.clientY-cameraDrag.y;
  if(cameraDrag.type==='touch'){
    // Observe the tap threshold without blocking the browser's scrolling thread.
    if(Math.hypot(dx,dy)>6)cameraDrag.moved=true;
    return;
  }
  if(!(event.buttons&1)){endCameraDrag();return;}
  if(Math.hypot(dx,dy)>6&&!cameraDrag.moved){cameraDrag.moved=true;$('camera').setPointerCapture(event.pointerId);$('camera').classList.add('dragging');}
  if(cameraDrag.moved){$('camera').scrollLeft=cameraDrag.left-dx;$('camera').scrollTop=cameraDrag.top-dy;}
},{passive:true});
function endCameraDrag(event){
  if(!cameraDrag||(event?.pointerId!==undefined&&event.pointerId!==cameraDrag.id))return;
  const drag=cameraDrag;
  cameraDrag=null;
  const cancelled=event?.type==='pointercancel';
  if(drag.moved||cancelled)ignoreCameraClick=true;
  $('camera').classList.remove('dragging');
  if(drag.moved&&$('camera').hasPointerCapture(drag.id))$('camera').releasePointerCapture(drag.id);
  // Native taps deliver one click; a swipe/cancel must never select an object.
  if(drag.type==='touch'&&(drag.moved||cancelled))ignoreTouchClick=true;
}
document.addEventListener('pointerup',endCameraDrag,true);
document.addEventListener('pointercancel',endCameraDrag,true);
$('camera').addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>endCameraDrag());
document.addEventListener('visibilitychange',()=>{if(document.hidden)endCameraDrag();});
$('camera').addEventListener('click',event=>{if(ignoreCameraClick&&event.detail!==0){ignoreCameraClick=false;event.preventDefault();event.stopPropagation();}},true);
new MutationObserver(()=>{if(state==='intro')centerCamera();}).observe($('overlay'),{childList:true});
new MutationObserver(()=>{if(!$('hint-region').hidden){zoomRoom(true);const region=$('hint-region');const camera=$('camera'),bounds=region.getBoundingClientRect(),viewport=camera.getBoundingClientRect();camera.scrollTo({left:camera.scrollLeft+bounds.left+bounds.width/2-viewport.left-camera.clientWidth/2,top:camera.scrollTop+bounds.top+bounds.height/2-viewport.top-camera.clientHeight/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}}).observe($('hint-region'),{attributes:true,attributeFilter:['hidden']});
setInterval(tick,100);reset();
for(const room of ROOMS){const image=new Image();image.src=room.image;}

window.game = { get state(){ return state; }, switchRoom, discover, renderRoom, found, get currentRoom(){ return currentRoom; } };
