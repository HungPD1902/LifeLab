'use strict';
// Game 2's sounds. Effects are made with WebAudio, so a press is heard at once; the music is
// game 1's track. Browsers allow sound only after a touch, so the first press unlocks both.
// Sfx.play(name), Sfx.music(on), Sfx.mix (the levels of the pause popup, ../shared/volume.js).
const Sfx=(()=>{
 const mix=LifeLabVolume.create('rescue-volume-v1',{music:.3,effects:.75});
 let ctx=null,out=null,wanted=false,unlocked=false;
 const music=new Audio('../gamedoan/assets/audio/boba-date.mp3');music.loop=true;music.preload='none';
 const level=()=>mix.muted?0:mix.get('effects')*.73;
 function sync(){LifeLabVolume.apply(music,mix.get('music'));if(out)out.gain.value=level();if(!mix.muted&&mix.get('music')>0&&wanted&&unlocked&&!document.hidden){if(music.paused)music.play().catch(()=>{})}else music.pause()}
 function wake(){
  unlocked=true;
  try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.gain.value=level();out.connect(ctx.destination)}if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch{}
  sync();
 }
 for(const t of ['pointerdown','touchend','keydown'])addEventListener(t,wake,{capture:true,passive:true});
 document.addEventListener('visibilitychange',sync);
 // One note: from `f` to `to` Hz over `len` seconds, `at` seconds from now.
 function tone(f,at,len,type='sine',vol=.3,to=f){
  const t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02);
 }
 // Filtered noise: fire, steam, a door sliding.
 function noise(at,len,vol,from,to,q=.8){
  const t=ctx.currentTime+at,b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=b;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+len*.2);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  s.connect(f);f.connect(g);g.connect(out);s.start(t);
 }
 const steps={up:660,right:590,left:590,down:520};
 const sounds={
  // Each direction has its own pitch: up is the highest, down the lowest.
  step(d){const f=steps[d]||560;tone(f*.8,0,.12,'triangle',.5,f*1.3);tone(140,.05,.08,'sine',.45,80)},
  bump(){tone(190,0,.13,'square',.13,110);tone(120,.02,.16,'sine',.5,65)},
  tap(){tone(480,0,.09,'sine',.35,880)},
  pop(){tone(300,0,.14,'sine',.35,760);tone(900,.09,.1,'triangle',.14,1200)},
  pickup(){[659,880,1319].forEach((f,i)=>tone(f,i*.08,.24,'triangle',.36))},
  phone(){for(const at of [0,.32])for(let i=0;i<4;i++)tone(i%2?1175:932,at+i*.055,.07,'triangle',.26)},
  door(){noise(0,.24,.4,500,1500);tone(180,.18,.14,'triangle',.45,90)},
  hot(){noise(0,.55,.45,4200,1400);[392,311].forEach((f,i)=>tone(f,.05+i*.17,.2,'triangle',.32,f*.94))},
  fire(){noise(0,.95,.75,260,1500,.6);tone(90,0,.7,'sawtooth',.13,190)},
  wrong(){[330,247].forEach((f,i)=>tone(f,i*.15,.22,'triangle',.36,f*.93))},
  clear(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.32,'triangle',.4));tone(2093,.42,.5,'sine',.1)}
 };
 mix.onchange=sync;mix.preview=k=>{if(k==='effects')api.play('pop')};
 const api={
  play(name,arg){if(!level()||!ctx||document.hidden)return;try{sounds[name]?.(arg)}catch{}},
  music(v){wanted=v;sync()},
  mix
 };
 return api;
})();
// Every button but the arrows (they have their own step and bump sounds) clicks.
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.dataset.dir)Sfx.play('tap')},true);
