;(()=>{
'use strict';
// Each screen opts in independently. Only the current phase can start a loop.
window.piqueMusic=(button,notify)=>{
 const src={lobby:'./assets/encore-calm.mp3',race:'./assets/pique-carrera.mp3',podium:'./assets/pique-podio.mp3'};
 const buffers=new Map(),positions={lobby:0,race:0,podium:0};
 let ctx,player,voice,enabled=false,request=0,track='',level=0,phase='',seconds=0,finalStart=null;
 function load(key){
  if(!buffers.has(key)){
   const pending=fetch(src[key]).then(r=>{
    if(!r.ok)throw Error('audio');
    return r.arrayBuffer()
   }).then(bytes=>ctx.decodeAudioData(bytes));
   buffers.set(key,pending);
   pending.catch(()=>buffers.delete(key))
  }
  return buffers.get(key)
 }
 function ramp(node,value,seconds){
  const t=ctx.currentTime,p=node.gain;
  p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);
  p.linearRampToValueAtTime(value,t+seconds)
 }
 function silence(){
  request++;
  if(voice){
   const {key,source,gain,start}=voice;
   positions[key]=(ctx.currentTime-start)%source.buffer.duration;
   ramp(gain,0,.12);source.stop(ctx.currentTime+.13);voice=null
  }
  if(player&&!player.paused){if(track)positions[track]=player.currentTime;player.pause()}
  track='';level=0
 }
 function stop(){
  enabled=false;silence();button.setAttribute('aria-pressed','false');
  positions.podium=0;
  if(phase==='end'||!phase)positions.race=positions.lobby=0
 }
 function failed(id){
  if(id!==request||!enabled)return;
  stop();notify('No se pudo reproducir la música. Pulsa la nota para volver a intentarlo.')
 }
 async function play(key,id){
  try{
   if(ctx){
    const buffer=await load(key);
    if(id!==request)return;
    if(key==='podium'){
     positions.podium=(performance.now()-finalStart)/1000;
     if(positions.podium>=buffer.duration)return
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=key!=='podium';
    source.connect(gain);gain.connect(ctx.destination);
    source.onended=()=>{source.disconnect();gain.disconnect();if(voice?.source===source)voice=null};
    gain.gain.value=0;
    voice={key,source,gain,start:ctx.currentTime-positions[key]};
    source.start(0,positions[key]);ramp(gain,level,.16);
    if(key==='lobby')load('race').catch(()=>{});
    if(key==='race')load('podium').catch(()=>{})
   }else{
    // One media element keeps the user's playback permission across questions.
    if(!player)player=new Audio();
    player.loop=key!=='podium';
    if(player.error||player.getAttribute('src')!==src[key]){
     player.src=src[key];player.currentTime=positions[key]
    }
    if(key==='podium')player.currentTime=Math.max(0,(performance.now()-finalStart)/1000);
    player.volume=level;
    await player.play()
   }
  }catch{failed(id)}
 }
 function sync(next,left){
  phase=next;seconds=left;
  if(!enabled||phase==='end')return;
  const key=!phase||phase==='lobby'?'lobby':phase==='open'&&seconds>0?'race':'';
  const volume=key==='lobby'?.28:seconds<=5?.08:.14;
  if(key!==track){
   silence();
   if(key){track=key;level=volume;play(key,request)}
  }else if(key&&level!==volume){
   level=volume;
   if(voice)ramp(voice.gain,level,.15);
   if(player)player.volume=level
  }
 }
 function celebrate(start=performance.now()){
  silence();phase='end';finalStart=start;
  if(!enabled)return;
  track='podium';level=.115;positions.podium=0;
  play(track,request)
 }
 function skip(){silence();finalStart=null}
 button.onclick=()=>{
  if(enabled){stop();return}
  if(phase==='closed'){notify('La partida ha terminado. Activa la música en la próxima sala.');return}
  enabled=true;button.setAttribute('aria-pressed','true');
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!ctx&&Context)try{ctx=new Context()}catch{}
  const waking=ctx&&ctx.state!=='running'?ctx.resume():null;
  if(phase==='end'){
   const t=performance.now();
   celebrate(finalStart!==null&&t-finalStart<5200?finalStart:t)
  }else sync(phase,seconds);
  const id=request;
  waking?.catch(()=>failed(id));
  if(!track&&!document.getElementById("try-podium"))notify('Música activada para la siguiente ronda.')
 };
 return {sync,stop,celebrate,skip}
};
})();
