;(()=>{
'use strict';
let ctx=null,output=null,noise=null,on=true,primed=false,canvas=null,g=null,raf=0,w=0,h=0,last=0;
const particles=[],rand=(a,b)=>a+Math.random()*(b-a);
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function unlock(){
 if(!on)return;
 try{
  if(!ctx||ctx.state==='closed'){
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   ctx=new Context();primed=false;
   output=ctx.createGain();output.gain.value=.45;output.connect(ctx.destination);
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.8),ctx.sampleRate);
   const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  if(ctx.state!=='running')ctx.resume()?.catch(()=>{});
  if(!primed||ctx.state!=='running'){
   const b=ctx.createBufferSource();b.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
   b.connect(ctx.destination);b.onended=()=>{b.disconnect();primed=ctx.state==='running'};b.start(0)
  }
 }catch{}
}
function toggle(){
 on=!on;if(on)unlock();
 if(ctx&&output)try{const p=output.gain;p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(on?.45:0,ctx.currentTime,.005)}catch{}
 return on
}
function play(name){
 if(!on||!ctx||ctx.state!=='running'||document.hidden)return;
 try{
  const time=ctx.currentTime;
  const sound=(type,start,end,duration,volume,delay=0,attack=.004)=>{
   const t=time+delay,amp=ctx.createGain(),air=type==='noise';
   const src=air?ctx.createBufferSource():ctx.createOscillator();
   let filter;
   if(air){src.buffer=noise;filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;src.connect(filter);filter.connect(amp)}
   else{src.type=type;src.connect(amp)}
   const hz=(air?filter:src).frequency;
   hz.setValueAtTime(start,t);hz.exponentialRampToValueAtTime(end,t+duration);
   amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume,t+attack);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
   amp.connect(output);src.onended=()=>{src.disconnect();filter?.disconnect();amp.disconnect()};
   src.start(t);src.stop(t+duration+.01)
  };
  switch(name){
   case 'tick':sound('triangle',920,540,.048,.12);sound('noise',3700,1800,.035,.15);break;
   case 'go':sound('noise',300,4500,.31,.38,0,.07);sound('sine',125,650,.24,.31);break;
   case 'hurry':sound('triangle',1060,730,.12,.19);sound('noise',2800,600,.08,.20);break;
   case 'choose':sound('sine',410,155,.10,.32);sound('noise',3200,900,.045,.18);break;
   case 'hit':sound('sine',450,1510,.24,.32,0,.014);sound('noise',1300,6200,.29,.24,.03,.046);break;
   case 'miss':sound('triangle',262,95,.29,.25);sound('noise',480,200,.22,.21);break;
   case 'timeout':sound('noise',2300,160,.52,.32,0,.035);sound('triangle',162,52,.48,.22,0,.03);break;
   case 'win':sound('sine',180,55,.35,.34);sound('noise',850,5800,.73,.43,0,.13);for(let i=0;i<12;i++)sound('noise',rand(2000,6000),rand(900,1700),rand(.05,.17),rand(.12,.22),rand(.07,.61));break;
   case 'pause':sound('noise',2200,350,.17,.23);sound('sine',320,160,.13,.14);break;
   case 'ready':sound('sine',240,540,.135,.21);sound('noise',1350,3000,.085,.12);break;
  }
 }catch{}
}
window.FX={play,toggle,unlock,isOn:()=>on};
window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
window.addEventListener('keydown',unlock,true);
})();
