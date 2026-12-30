(function PiqueStage(){
  'use strict';
  function lamp(i,x,phone,a,b,t,offset,rgb) {
    const id='pq_fixture_'+i;
    const lens=`<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${id}_case">
          <stop stop-color="#111327"/><stop offset=".09" stop-color="#484b63"/>
          <stop offset=".26" stop-color="#191c37"/><stop offset=".73" stop-color="#07091a"/>
          <stop offset=".94" stop-color="#42445b"/><stop offset="1" stop-color="#0b0d1b"/>
        </linearGradient>
        <radialGradient id="${id}_lamp">
          <stop stop-color="white"/><stop offset=".65" stop-color="#effaff"/>
          <stop offset=".93" stop-color="rgb(${rgb})"/><stop offset="1" stop-color="#06173b"/>
        </radialGradient>
      </defs>
      <path d="M17 0V46Q17 57 30 57H70Q83 57 83 46V0" fill="none" stroke="#010417" stroke-width="10"/>
      <path d="M14 0V46Q14 59 30 59H70Q86 59 86 46V0" fill="none" stroke="#494966" stroke-width="2"/>
      <rect x="22" y="13" width="56" height="51" rx="13" fill="url(#${id}_case)" stroke="#121329" stroke-width="2"/>
      <path d="M29 24h42M29 30h42M29 36h42" stroke="#08091c" stroke-width="3"/>
      <path d="M31 43h38l10 37H21z" fill="url(#${id}_case)" stroke="#13172b" stroke-width="2"/>
      <path d="M26 57H74M24 64H76M22 71H78" stroke="#4a4b67" opacity=".8" stroke-width="2"/>
      <ellipse cx="50" cy="82" rx="31" ry="12" fill="#06071d" stroke="#7e8ba6" stroke-width="2"/>
      <ellipse cx="50" cy="83" rx="26" ry="9.5" fill="url(#${id}_lamp)"/>
    </svg>`;
    return `<div class="pq-light pq-outer" style="--p:${x}%;--phone:${phone}%;--a:${a}deg;--b:${b}deg;--t:${t}s;--delay:-${offset}s;--c:${rgb}">${lens}<div class="pq-beam"></div><div class="pq-flare"></div></div>`;
  }
  function paint() {
    const stage=document.getElementById('showstage');
    if(!stage) return;
    stage.innerHTML='<div class="pq-backdrop"></div><div class="pq-scenery"><div class="pq-edge"><i></i><i></i><i></i></div><div class="pq-edge pq-east"><i></i><i></i><i></i></div></div><div class="pq-rig"></div>'+
      lamp(0,4.4,6,-5,-37,11,2,'71,172,255')+
      lamp(1,21,24,14,-24,14,9,'133,103,255')+
      lamp(2,79,76,-14,24,12,8,'189,119,255')+
      lamp(3,95.6,94,5,37,10,2,'255,69,195')+
      '<div class="pq-floor"><div class="pq-rail"></div></div><div class="pq-shade"></div>';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint,{once:true});else paint();

  let active=null;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>document.hidden||reduced.matches||document.body.classList.contains('quiet')||document.body.classList.contains('reading');
  window.piqueBurst=function(){
    if(active||still())return;
    const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
    if(!ctx)return;
    const w=innerWidth,h=innerHeight,dpr=Math.min(1.5,devicePixelRatio||1);
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;inset:0;pointer-events:none;width:100%;height:100%;z-index:2147483645';
    layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);ctx.scale(dpr,dpr);
    (document.fullscreenElement||document.body).append(layer);
    active=layer;
    const rnd=(a,b)=>a+(b-a)*Math.random();
    const colors=['#dcff69','#ffbd5b','#68e6ff','#b999ff','#ff75ba','#f8f5ff'];
    const bits=Array.from({length:Math.min(140,Math.ceil(w/8)+36)},(_,i)=>{
      const sign=i%2?1:-1;
      return {x:sign===1?-5:w+5,y:h*rnd(.67,.92),vx:sign*rnd(.1,.56)*w,vy:-rnd(.91,1.58)*h,
        tilt:rnd(-1,1),spin:rnd(-8,8),z:rnd(.44,1),size:rnd(4,8),color:colors[i%colors.length],delay:rnd(0,.35)};
    });
    let t0,previous;
    function frame(t){
      if(t0==null)t0=previous=t;
      const elapsed=(t-t0)/1000,dt=Math.min(.05,(t-previous)/1000);
      previous=t;
      if(still()||elapsed>3.1||!layer.isConnected){
        layer.remove();active=null;return;
      }
      ctx.clearRect(0,0,w,h);
      ctx.globalAlpha=Math.min(.94,Math.max(0,(3.08-elapsed)*1.6));
      for(const p of bits){
        if(elapsed<p.delay)continue;
        p.tilt+=dt*p.spin;
        p.vx*=Math.exp(-dt*.58);p.vy+=1.36*h*dt;
        p.x+=(p.vx+Math.sin(elapsed*8+p.tilt)*26)*dt;
        p.y+=p.vy*dt;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.tilt);
        ctx.scale(p.z,p.z*(.15+.85*Math.abs(Math.sin(elapsed*11+p.spin))));
        ctx.fillStyle=p.color;ctx.fillRect(-p.size*.8,-p.size*.42,p.size*1.6,p.size*.84);ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
})();
