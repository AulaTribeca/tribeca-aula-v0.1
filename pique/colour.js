/* Pique · Disco HSV, brillo, muestras y edición directa. */
(function PiqueWheel(){
'use strict';
const instances=new WeakMap();
let count=0;
const fallback=['#ffffff','#81848a','#151a23','#9e6042','#f6c478','#ef706d','#bd76ae','#827be6','#499cd0','#369c7f'];
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
function parseHex(value,short=true) {
 let str=String(value??'').trim().replace(/^#/,'').toLowerCase();
 if(short&&/^[a-f\d]{3}$/.test(str))str=Array.from(str,x=>x+x).join('');
 return /^[a-f\d]{6}$/.test(str)?'#'+str:null;
}
function hsv(value,keepHue=0){
 const [r,g,b]=value.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 const v=Math.max(r,g,b),delta=v-Math.min(r,g,b);
 const h=!delta?keepHue:((v===r?(g-b)/delta:v===g?(b-r)/delta+2:(r-g)/delta+4)*60+360)%360;
 return [h,v?delta/v:0,v];
}
function rgb(h,s,v){
 const part=n=>{const k=(n+h/60)%6;return Math.round(255*clamp(v-v*s*clamp(Math.min(k,4-k)))).toString(16).padStart(2,'0')};
 return '#'+part(5)+part(3)+part(1);
}
const css=`
.pqw-wheel{display:block;position:relative;width:100%;height:100%;min-height:0;min-width:0;isolation:isolate;text-align:left;background:#fffcf4;color:#254940;box-sizing:border-box;font:500 14px/1.2 system-ui,sans-serif;letter-spacing:normal;color-scheme:light;--green:#254940;--sage:#587168;--pad:6px;--gap:12px;--diam:130px;--pointer:18px;--font:13px;--hex:16px;--sample:24px;--row:36px;--rail:13px;border-radius:12px}
.pqw-wheel *{box-sizing:border-box;min-width:0;margin:0}
.pqw-wheel .pqw-ui{position:absolute;inset:var(--pad);display:grid;grid-template-columns:var(--diam) minmax(0,1fr);align-items:center;gap:var(--gap);font-size:var(--font)}
.pqw-wheel .pqw-wheel-disc,.pqw-wheel .pqw-bright{position:relative;display:block;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
.pqw-wheel .pqw-wheel-disc{width:var(--diam);height:var(--diam);border-radius:50%;cursor:crosshair;background:radial-gradient(circle closest-side,#fff 0%,rgba(255,255,255,0) 100%),conic-gradient(from 90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);box-shadow:0 0 0 1px #132b2818,0 1px 2px #12292320}
.pqw-wheel .pqw-dot{display:block;position:absolute;top:50%;left:50%;width:var(--pointer);height:var(--pointer);border:calc(var(--pointer) * .14) solid white;border-radius:50%;background:var(--now);box-shadow:0 0 0 1.4px #163029cc,0 1px 4px #1224237a,inset 0 0 0 .7px #193c3433;transform:translate(-50%,-50%);pointer-events:none}
.pqw-wheel .pqw-tools{height:100%;display:flex;flex-direction:column;justify-content:space-evenly;gap:2px;max-height:calc(var(--row) * 5)}
.pqw-wheel .pqw-readout{display:flex;flex-shrink:0;gap:clamp(5px,.55em,14px);align-items:center}
.pqw-wheel .pqw-preview{display:block;flex-shrink:0;width:var(--row);height:var(--row);background-color:var(--now);box-shadow:inset 0 0 0 1px #16312933;border-radius:25%}
.pqw-wheel .pqw-entry{flex:auto;display:flex;align-items:center;gap:.45em;padding:0 .55em;background:white;box-shadow:inset 0 0 0 1px #b0bbb1;border-radius:10px;height:var(--row);cursor:text}
.pqw-wheel .pqw-entry>span{font-size:.84em;font-weight:750;color:var(--sage);letter-spacing:.03em}
.pqw-wheel .pqw-entry input{min-width:0;width:0;flex:1;display:block;appearance:none;box-shadow:none;padding:0;margin:0;background:transparent;color:var(--green);font:700 var(--hex)/1.2 ui-monospace,SFMono-Regular,Consolas,monospace;text-transform:uppercase;letter-spacing:0;border:none;text-align:right;border-radius:0;height:100%;outline:none}
.pqw-wheel .pqw-entry:focus-within{box-shadow:inset 0 0 0 2px var(--green)}
.pqw-wheel .pqw-entry.pqw-invalid{box-shadow:inset 0 0 0 2px #b84d38}
.pqw-wheel .pqw-entry.pqw-invalid input{color:#982610}
.pqw-wheel .pqw-line{display:flex;align-items:center;justify-content:space-between;font-size:1em;font-weight:670;line-height:1.2}
.pqw-wheel .pqw-percent{color:var(--sage);font-variant-numeric:tabular-nums}
.pqw-wheel .pqw-bright{height:calc(var(--pointer) + 10px);cursor:ew-resize;flex:1}
.pqw-wheel .pqw-shine{display:none;flex:none;color:var(--green);width:1.3em;height:1.3em;fill:none;stroke:currentColor;stroke-width:1.8}
.pqw-wheel .pqw-track{display:block;position:absolute;left:calc(var(--pointer) * .48);right:calc(var(--pointer) * .48);top:50%;height:var(--rail);background:linear-gradient(to right,#000,var(--pure));border-radius:40px;box-shadow:inset 0 0 0 1px #15342f33;transform:translateY(-50%)}
.pqw-wheel .pqw-swatches{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));align-content:center;justify-content:space-between;align-items:center;gap:0;user-select:none}
.pqw-wheel .pqw-samples .pqw-line{margin-bottom:4px}
.pqw-wheel .pqw-swatches button{display:grid;position:relative;place-items:center;touch-action:manipulation;cursor:pointer;margin:0;min-width:0;width:100%;height:var(--sample);min-height:0;max-height:none;box-shadow:none;outline-offset:-1px;opacity:1;border:0;border-radius:7px;background:transparent;appearance:none;padding:0;transform:none}
.pqw-wheel .pqw-swatches button::before{content:"";position:static;display:block;transform:none;background:var(--sw);width:var(--chip);height:var(--chip);border-radius:50%;box-shadow:inset 0 0 0 1px #1f382f30;opacity:1}
.pqw-wheel .pqw-swatches button::after{content:none}
.pqw-wheel .pqw-swatches button[aria-pressed=true]::before{box-shadow:0 0 0 1.5px #fffcf4,0 0 0 3px var(--green),inset 0 0 0 1px #16312b33}
.pqw-wheel .pqw-swatches button:hover{background:#395c4a0d}
.pqw-wheel .pqw-wheel-disc:focus-visible,.pqw-wheel .pqw-bright:focus-visible,.pqw-wheel .pqw-swatches button:focus-visible{outline:2px solid var(--green);outline-offset:2px}
.pqw-wheel .pqw-swatches button:focus-visible{outline-offset:-1px}
.pqw-wheel .pqw-bright:focus-visible{border-radius:40px}
.pqw-wheel.pqw-tight .pqw-level{display:flex;align-items:center;gap:.42em}
.pqw-wheel.pqw-tight .pqw-line{font-size:.95em}
.pqw-wheel.pqw-tight .pqw-level>.pqw-line{order:1}
.pqw-wheel.pqw-tight .pqw-level .pqw-line>span:first-child,.pqw-wheel.pqw-tight .pqw-samples>.pqw-line{display:none}
.pqw-wheel.pqw-tight .pqw-shine{display:block}
.pqw-wheel.pqw-tight .pqw-percent{min-width:3.3em;text-align:right}
.pqw-wheel.pqw-tight .pqw-bright{height:calc(var(--pointer) + 6px)}
.pqw-wheel.pqw-tight .pqw-tools{justify-content:space-between;gap:0}
.pqw-wheel.pqw-narrow .pqw-entry>span{display:none}
.pqw-wheel.pqw-narrow .pqw-entry{padding:0 5px}
.pqw-wheel.pqw-narrow .pqw-entry input{text-align:center}
.pqw-wheel.pqw-tall .pqw-ui{grid-template-rows:minmax(0,1fr) minmax(0,1fr) auto;row-gap:12px}
.pqw-wheel.pqw-tall .pqw-tools{display:contents}
.pqw-wheel.pqw-tall .pqw-wheel-disc{grid-area:1/1/3/2}
.pqw-wheel.pqw-tall .pqw-readout{grid-area:1/2;align-self:end}
.pqw-wheel.pqw-tall .pqw-level{grid-area:2/2;align-self:start}
.pqw-wheel.pqw-tall .pqw-samples{grid-area:3/1/4/3}
.pqw-wheel.pqw-tall .pqw-samples .pqw-line{padding-left:5px}
.pqw-wheel .pqw-desc{position:absolute;overflow:hidden;white-space:nowrap;clip-path:inset(50%);height:1px;width:1px}
@media (forced-colors:active){.pqw-wheel :is(.pqw-wheel-disc,.pqw-dot,.pqw-track,.pqw-preview,.pqw-swatches button::before){forced-color-adjust:none}}
`;
window.piqueWheel=function(el,hex,callback,swatches){
 instances.get(el)?.destroy();
 const presets=Array.isArray(swatches)?[...new Set(swatches.map(x=>parseHex(x)).filter(Boolean))].slice(0,12):[];
 const colours=presets.length?presets:fallback;
 const id='pqw-tip-'+(++count);
 const root=document.createElement('div');
 root.className='pqw-wheel';
 root.setAttribute('role','group');root.setAttribute('aria-label','Selector de color');
 root.innerHTML=`<style>${css}</style><div class="pqw-ui">
 <div class="pqw-wheel-disc" role="slider" tabindex="0" aria-label="Matiz y saturación" aria-valuemin="0" aria-valuemax="359" aria-describedby="${id}">
 <span class="pqw-dot" aria-hidden="true"></span></div>
 <span class="pqw-desc" id="${id}">Izquierda y derecha cambian el matiz. Arriba y abajo ajustan la saturación. Pulsa Mayús para pasos grandes, Inicio para gris y Fin para saturación completa.</span>
 <div class="pqw-tools">
  <div class="pqw-readout"><span class="pqw-preview" aria-hidden="true"></span><label class="pqw-entry"><span>HEX</span><input aria-label="Color hexadecimal" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="7" placeholder="#FFFFFF"></label></div>
  <div class="pqw-level">
    <div class="pqw-line"><span>Brillo</span><span class="pqw-percent"></span></div>
    <svg aria-hidden="true" class="pqw-shine" viewBox="0 0 24 24" stroke-linecap="round"><circle cx="12" cy="12" r="4.7"/><path d="M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4"/></svg>
    <div class="pqw-bright" tabindex="0" role="slider" aria-label="Brillo" aria-valuemin="0" aria-valuemax="100">
     <span class="pqw-track"><span class="pqw-dot"></span></span>
    </div>
  </div>
  <div class="pqw-samples"><div class="pqw-line">Muestras</div>
    <div role="group" aria-label="Muestras de color" class="pqw-swatches">${colours.map(v=>`<button type="button" aria-label="Color ${v}" style="--sw:${v}"></button>`).join('')}</div>
  </div>
 </div></div>`;
 el.replaceChildren(root);
 const find=key=>root.querySelector('.pqw-'+key),disc=find('wheel-disc'),tip=disc.firstElementChild,level=find('bright'),track=find('track'),entry=find('entry'),input=entry.querySelector('input'),pct=find('percent'),buttons=[...find('swatches').children];
 const abort=new AbortController(),on=(node,event,handler)=>node.addEventListener(event,handler,{signal:abort.signal});
 let current=parseHex(hex)||fallback[0],committed=current;
 let [h,s,v]=hsv(current),active=null,owner=null,destroyed=false,editing=false;
 function layout(){
  const w=root.clientWidth,b=root.clientHeight;
  if(!w||!b)return;
  const tight=b<190,tall=w<540&&b>=250&&b>=w*.74,pad=clamp(Math.floor(b*.045),5,tall?10:18);
  const height=b-2*pad,gap=clamp(Math.round(.043*w),9,29);
  const sampleTall=clamp(Math.floor(height*.132),30,48);
  const d=Math.floor(Math.max(28,Math.min(tall?height-2*sampleTall-42:height-4,w*(tall?.55:.48),w-2*pad-gap-134)));
  const rhs=w-d-2*pad-gap;
  const cols=Math.ceil(colours.length/2);
  const pointer=clamp(Math.round(d*.095),14,25);
  const hexSize=clamp(Math.floor(w*.044),16,21);
  const row=clamp(Math.floor(height*(tight?.286:.222)),27,Math.max(27,Math.min(61,rhs-23-Math.ceil(hexSize*4.5))));
  const sample=tall?sampleTall:Math.floor(Math.min(tight?(height-row-pointer-6)/2:height*.194,56));
  const sampleWidth=tall?w-2*pad:rhs;
  const chip=Math.max(10,Math.floor(Math.min(sample,sampleWidth/cols)-clamp(sampleWidth/29,5.5,10)));
  root.classList.toggle('pqw-tight',tight);
  root.classList.toggle('pqw-tall',tall);
  root.classList.toggle('pqw-narrow',rhs-row<Math.ceil(hexSize*4.5)+72);
  const styles={diam:d,pad,gap,pointer,row,sample,chip,font:clamp(Math.floor(w*.039),12,16),hex:hexSize,rail:clamp(Math.round(pointer*.65),9,16)};
  for(const [key,value] of Object.entries(styles))root.style.setProperty('--'+key,value+'px');
  root.style.setProperty('--cols',cols);
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(layout):null;
 if(observer)observer.observe(root);else on(window,'resize',layout);
 function update(){
  current=rgb(h,s,v);
  const angle=h*Math.PI/180;
  const pure=rgb(h,s,1);
  root.style.setProperty('--now',current);root.style.setProperty('--pure',pure);
  tip.style.left=(50+50*s*Math.cos(angle))+'%';tip.style.top=(50+50*s*Math.sin(angle))+'%';
  tip.style.background=pure;
  track.firstElementChild.style.left=(100*v)+'%';
  const pc=Math.round(v*100)+'%';
  pct.textContent=pc;
  const hue=Math.round(h)%360;
  disc.setAttribute('aria-valuenow',hue);
  disc.setAttribute('aria-valuetext',`Matiz ${hue} grados, saturación ${Math.round(s*100)} por ciento`);
  level.setAttribute('aria-valuenow',Math.round(v*100));level.setAttribute('aria-valuetext',pc);
  if(!editing){input.value=current;entry.classList.remove('pqw-invalid');input.removeAttribute('aria-invalid')}
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(colours[i]===current)));
 }
 function notify(done){
  if(destroyed)return;
  if(done)committed=current;
  if(typeof callback==='function')callback(current,done);
 }
 function move(target,e){
  if(target===disc){
   const b=disc.getBoundingClientRect();if(!b.width)return;
   const x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;
   const r=Math.hypot(x,y);
   s=r<.018?0:Math.min(1,r);
   if(s)h=(Math.atan2(y,x)*180/Math.PI+360)%360;
   if(!v)v=1;
  }else{
   const b=track.getBoundingClientRect();if(!b.width)return;
   v=clamp((e.clientX-b.left)/b.width);
  }
  update();
 }
 function finish(){
  const item=active;
  active=null;
  if(item?.node.hasPointerCapture?.(item.id))item.node.releasePointerCapture(item.id);
  if(!item&&!owner)return;
  owner=null;notify(true);
 }
 for(const node of [disc,level]){
  on(node,'pointerdown',e=>{
   if(active||!e.isPrimary||e.button!==0)return;
   e.preventDefault();
   node.focus({preventScroll:true});
   if(destroyed)return;
   active={id:e.pointerId,node};
   node.setPointerCapture(e.pointerId);
   move(node,e);notify(false);
  });
  on(node,'pointermove',e=>{if(active?.node===node&&active.id===e.pointerId){move(node,e);notify(false)}});
  on(node,'pointerup',e=>{if(active?.node===node&&active.id===e.pointerId){move(node,e);finish()}});
  for(const type of ['pointercancel','lostpointercapture'])on(node,type,e=>{if(active?.id===e.pointerId)finish()});
  on(node,'keydown',e=>{
   if(active||e.ctrlKey||e.altKey||e.metaKey)return;
   const k=e.key,step=e.shiftKey?10:1;
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(k))return;
   e.preventDefault();e.stopPropagation();
   const plus=['ArrowRight','ArrowUp','PageUp'].includes(k);
   if(node===disc){
    if(k==='Home'||k==='End')s=k==='Home'?0:1;
    else if(k==='ArrowUp'||k==='ArrowDown')s=clamp(s+(plus?step:-step)/100);
    else {h=(h+(plus?1:-1)*(k.startsWith('Page')?30:step)+360)%360;if(s===0)s=.65}
    if(!v)v=1;
   }else{
    if(k==='Home'||k==='End')v=k==='Home'?0:1;
    else v=clamp(v+(plus?1:-1)*(k.startsWith('Page')?10:step)/100);
   }
   owner=node;update();notify(false);
  });
  on(node,'keyup',e=>{if(owner===node&&/^(Arrow|Home|End|Page)/.test(e.key))finish()});
  on(node,'blur',()=>{if(owner===node)finish()});
 }
 function paint(value,done){
  [h,s,v]=hsv(value,h);update();notify(done);
 }
 function confirmHex(cancel=false){
  if(!editing)return;
  editing=false;
  const next=cancel?null:parseHex(input.value);
  if(next)paint(next,true);
  else {
   const undo=current!==committed;
   [h,s,v]=hsv(committed,h);update();if(undo)notify(false);
  }
 }
 on(input,'focus',()=>input.select());
 on(input,'input',()=>{
  editing=true;
  const clean=parseHex(input.value,false);
  const bad=!/^#?[0-9a-f]{0,6}$/i.test(input.value);
  entry.classList.toggle('pqw-invalid',bad);input.setAttribute('aria-invalid',String(bad));
  if(clean)paint(clean,false);
 });
 on(input,'keydown',e=>{
  if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();confirmHex(e.key==='Escape');input.blur()}
 });
 on(input,'blur',()=>confirmHex());
 buttons.forEach((b,i)=>on(b,'click',()=>{if(!active){editing=false;paint(colours[i],true)}}));
 on(window,'blur',finish);
 const instance={
  destroy(){
   if(destroyed)return;
   destroyed=true;observer?.disconnect();abort.abort();
   if(active?.node.hasPointerCapture?.(active.id))active.node.releasePointerCapture(active.id);
   active=null;owner=null;root.remove();instances.delete(el);
  },
  set(hex){
   const next=parseHex(hex);
   if(!next||destroyed||active||owner)return;
   editing=false;committed=next;[h,s,v]=hsv(next,h);update();
  }
 };
 instances.set(el,instance);
 layout();update();
 return instance;
};
})();
