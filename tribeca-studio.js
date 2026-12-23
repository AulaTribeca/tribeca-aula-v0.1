/* Tribeca Aula · Gabinete de talleres. Only the authenticated host fetches workshop content. */
(() => {
  'use strict';
  const $=(root,sel)=>root.querySelector(sel);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
  const info={
    syntagma:['Lengua castellana','Sintaxis','Separa grupos, prueba dos lecturas y revela las funciones de una en una.','#853c32','#f3e5da','#c96951'],
    vistas:['Dibujo técnico','Vistas y perspectiva','Gira una pieza y reconstruye su alzado, planta y perfil en la cuadrícula.','#23477e','#e1eaf2','#5189bc'],
    quimica:['Química','Materia y reacciones','Monta un ion, consulta la tabla periódica o ajusta una reacción.','#5b3b86','#eee6f4','#956bc3'],
    fisica:['Física','Movimiento y fuerzas','Haz una predicción, cambia una variable y contrasta las gráficas.','#086259','#deede7','#3d9b8b'],
    english:['Inglés · A1 a B2','Listening & Reading','Escucha 16 audios o explora 8 lecturas. Revisa las pistas de cada respuesta.','#24459e','#e4e9fb','#627edc'],
    atlas:['Geografía','Atlas interactivo','Localiza lugares en el mapa y vuelve a practicar los que confundas.','#794015','#f5e8ce','#b5742e']
  };
  const path=(d,c='currentColor',w=1.5)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  function plate(slug){
    const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const dot=(x,y,r,f='currentColor')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
    const word=(x,y,w,t,hi=false)=>'<g transform="translate('+x+' '+y+')"><rect x="-'+w/2+'" y="-12" width="'+w+'" height="24" rx="3" fill="'+(hi?'currentColor':'#fffcf5')+'" stroke="currentColor"/><text y="5" fill="'+(hi?'white':'currentColor')+'" text-anchor="middle" style="font:italic 600 15px Georgia,serif">'+t+'</text></g>';
    const cube=(x,y)=>'<g transform="translate('+x+' '+y+')" stroke="currentColor" stroke-linejoin="round" stroke-width="1.45"><path fill="var(--ts-accent)" d="M0 0l28 15v31L0 31Z"/><path fill="#fffdf5" d="M0 0l28 -15 28 15 -28 15Z"/><path fill="currentColor" d="M28 15l28 -15v31L28 46Z"/></g>';
    let drawing='';
    if(slug==='syntagma'){
      drawing=path('M151 28v12M80 68V40H220V68M80 73v12M42 101V85H116V101M220 73v12M186 101V85H258V101','currentColor',1.7)
        +word(151,21,80,'Oración',true)+word(80,61,72,'Sujeto')+word(220,61,92,'Predicado')
        +word(42,112,42,'El')+word(116,112,72,'mar')+word(186,112,56,'brilla',true)+word(258,112,53,'hoy')
        +'<g class="ts-trace">'+path('M164 131Q186 126 210 130M172 134l32 -2','var(--ts-accent)',2.4)+'</g>';
    }else if(slug==='vistas'){
      drawing='<g opacity=".26">'+repeat(8,i=>path('M'+(26+i*26)+' 118l110 -60M'+(i*26-14)+' 60l110 60','currentColor',.8))+'</g>'
        +'<g stroke="currentColor" stroke-dasharray="3 4" fill="none"><path d="M86 76V17l56 -15 56 31v62M174 51l51 -27M196 98l44 -23"/></g>'
        +cube(112,60)+cube(84,75)+cube(140,75)+cube(112,90)+'<g class="ts-block">'+cube(112,29)+'</g>'
        +path('M229 35h18v18h18v18h-36zM229 53h18v18M52 62v41l27 14M52 103l18-10')+dot(52,103,3);
    }else if(slug==='quimica'){
      drawing='<g opacity=".53">'+path('M45 87V62L67 49l22 13v25L67 100zM51 83V66M71 56l12 7M71 93l12 -7M67 49V32M89 87l14 9M209 58l21 -12 23 14v27l-23 13 -21 -13zM230 46V30M253 60l15 -10M253 87l15 10')+dot(67,31,4)+dot(230,28,5)+'</g>'
        +'<path fill="#fffdf5" stroke="currentColor" stroke-width="2.3" d="M130 17h42v6h-6v35l35 58q6 12-10 12h-80q-16 0-10-12l35-58V23h-6Z"/>'
        +'<path fill="var(--ts-accent)" d="M128 81q13-9 26-2t21 1l21 37q3 6-7 6h-76q-10 0-6-6Z"/>'
        +path('M134 72h10m-16 11h10m-17 11h10m-17 11h11m12-82h28m-21 7v25','currentColor',1.7)
        +repeat(6,i=>'<g class="ts-bubble" style="animation-delay:-'+i*.52+'s">'+dot(145+(i*13)%26,109-i*4,2+i%4,'#fffdf5')+'</g>')+dot(153,45,4,'var(--ts-accent)')+dot(177,14,2);
    }else if(slug==='fisica'){
      drawing=path('M76 17H224M100 9v8m100-8v8M42 120h216','currentColor',2)
        +'<g stroke-dasharray="3 5">'+path('M150 17v103M72 70a94 94 0 0 0 156 0M78 77l72 -60 72 60')+'</g>'
        +repeat(5,i=>'<g transform="rotate('+(i-2)*22+' 150 17)" opacity="'+(.15+i*.06)+'">'+path('M150 17v94')+dot(150,111,10)+'</g>')
        +'<g class="ts-swing">'+path('M150 17v94','currentColor',2)+dot(150,111,13)+dot(146,106,4,'#fff9e5')+'</g>'+dot(150,17,5)
        +path('M125 49q11 9 25 8M75 26l-18 25h11l-9 13','var(--ts-accent)',2);
    }else if(slug==='english'){
      drawing='<g>'+path('M83 91V77a67 67 0 1 1 134 0v14M90 74a60 60 0 1 1 120 0','currentColor',3)
        +'<g fill="currentColor"><rect x="76" y="71" width="23" height="48" rx="10"/><rect x="201" y="71" width="23" height="48" rx="10"/></g>'
        +path('M102 78v32M198 78v32','var(--ts-accent)',6)
        +[8,19,30,16,40,58,25,11,28,40,16,9,20].map((h,i)=>'<rect class="ts-wave" style="animation-delay:-'+(i*.17)+'s" fill="'+(i%3?'currentColor':'var(--ts-accent)')+'" x="'+(112+i*6)+'" y="'+(84-h/2)+'" height="'+h+'" width="3.5" rx="1.75"/>').join('')
        +path('M51 82h15M45 95h21M53 109h13M234 82h15M234 95h21M234 109h13')+'</g>';
    }else{
      drawing='<g transform="rotate(-16 150 71)"><circle cx="150" cy="71" r="59" stroke="currentColor" stroke-width="2" fill="#fffae9"/>'
        +'<g opacity=".55" fill="none" stroke="currentColor"><ellipse cx="150" cy="71" rx="29" ry="59"/><ellipse cx="150" cy="71" rx="49" ry="59"/><ellipse cx="150" cy="71" rx="59" ry="19"/><path d="M150 2v138M90 71h120M104 35q46 20 92 0M104 107q46-20 92 0"/></g>'
        +'<path fill="var(--ts-accent)" d="M139 53l10-17 10-5 5 6-10 8 7 9 21 3 6 13-21-5-7 6-20-4-10-1v-8l12 1zM128 68l24 2 17 20-10 7-5 16-9-3-7-21-15-3-3-9Z"/></g>'
        +'<g class="ts-trace">'+path('M43 99Q116-8 244 73','currentColor',2)+'</g>'+dot(43,99,4)+dot(244,73,4)
        +path('M239 25v30M224 40h30M233 46l6-21 6 21-6-5Z');
    }
    return '<svg class="ts-art" aria-hidden="true" viewBox="0 0 300 142" fill="none">'+drawing+'</svg>';
  }
  function catalog(root,rows,uid,go){
    const last=rows.find(r=>r.slug===read('ta325-last:'+uid)&&r.version);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paused=reduce||read('studio-motion')==='off';
    root.className='ta309-workshops ts-catalog';
    root.innerHTML='<header class="ts-heading"><div><h1>Talleres</h1><p>'+(rows.every(x=>x.hidden)?'Solo para docentes. ':'')+'El trabajo se guarda en este navegador.</p></div><div class="ts-options">'+(last?'<button type="button" class="ts-continue" data-ta309-open="'+esc(last.slug)+'">Continuar con '+esc(info[last.slug]?.[1]||last.title)+' <span aria-hidden="true">→</span></button>':'')+(reduce?'':'<button type="button" data-motion></button>')+'</div></header>'
      +'<nav class="ts-grid" aria-label="Elegir taller">'+rows.map(r=>{
        const [topic,title,body,ink,paper,accent]=info[r.slug]||['Taller',r.title,r.description,'#123b30','#ebefe8','#ac8b45'];
        return '<button class="ts-plate" type="button" data-ta309-open="'+esc(r.slug)+'" style="--ts-ink:'+ink+';--ts-paper:'+paper+';--ts-accent:'+accent+'" '+(r.version?'':'disabled')+'><span class="ts-print">'+plate(r.slug)+'</span><span class="ts-copy"><span class="ts-topic">'+esc(topic)+'</span><strong>'+esc(title)+'</strong><span class="ts-desc">'+esc(body)+'</span></span><span class="ts-arrow" aria-hidden="true">↗</span></button>';
      }).join('')+'</nav>';
    root.querySelectorAll('[data-ta309-open]').forEach(b=>b.onclick=()=>go(b.dataset.ta309Open));
    const motion=$(root,'[data-motion]');
    function setMotion(off){
      root.classList.toggle('ts-paused',off);
      if(motion){motion.textContent=off?'Activar animación':'Pausar animación';motion.setAttribute('aria-pressed',String(off))}
    }
    setMotion(paused);
    if(motion)motion.onclick=()=>{const off=!root.classList.contains('ts-paused');setMotion(off);write('studio-motion',off?'off':'on')};
  }

  function mount(root,active,rows,go){
    root.className='ta309-workshops ts-work';
    root.innerHTML='<div class="ts-bar"><button type="button" data-ta309-back>← Talleres</button><select aria-label="Cambiar de taller">'+rows.filter(r=>r.version).map(r=>'<option value="'+esc(r.slug)+'" '+(active.slug===r.slug?'selected':'')+'>'+esc(info[r.slug]?.[1]||r.title)+'</option>').join('')+'</select><span class="ts-saved" role="status" data-ta325-saved>'+esc(active.hidden?'Privado':'Visible')+'</span><button type="button" aria-pressed="false" data-pen disabled>✎ Pizarra</button><button type="button" aria-pressed="false" data-ta325-focus>Ampliar</button></div>'
      +'<div class="ts-pens" hidden><span>Trazo temporal</span>'+['#b51d42','#164ba2','#156850'].map((c,i)=>'<button type="button" style="--pen:'+c+'" aria-label="Tinta '+['roja','azul','verde'][i]+'" data-color="'+c+'" aria-pressed="'+(i===0)+'"></button>').join('')+'<button type="button" data-undo>Deshacer</button><button type="button" data-clear>Limpiar</button></div>'
      +'<div class="ts-page"><p data-studio-loading role="status">Abriendo '+esc(active.title)+'…</p></div>';
    const focus=$(root,'[data-ta325-focus]'), back=$(root,'[data-ta309-back]');
    const full=()=>root===document.fullscreenElement||root.classList.contains('ts-full');
    function render(){focus.setAttribute('aria-pressed',String(full()));focus.textContent=full()?'Reducir':'Ampliar'}
    function exit(){
      root.classList.remove('ts-full');
      if(root===document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      render()
    }
    back.onclick=()=>{exit();go()};
    $(root,'select').onchange=e=>{exit();go(e.target.value)};
    root.onfullscreenchange=render;
    root.onkeydown=e=>{
      if(e.key!=='Escape')return;
      if(root.classList.contains('ts-draw'))$(root,'[data-pen]').click();
      else if(root.classList.contains('ts-full')){exit();focus.focus()}
    };
    focus.onclick=async()=>{
      if(full()){exit();return}
      if(document.fullscreenEnabled&&root.requestFullscreen){try{await root.requestFullscreen();render();return}catch(_){}}
      root.classList.add('ts-full');render()
    };
  }
  function ink(root,frame){
    const pen=$(root,'[data-pen]'),pens=$(root,'.ts-pens'),pad=$(root,'.ts-page');
    const ns='http://www.w3.org/2000/svg',sheet=document.createElementNS(ns,'svg');
    let color='#b51d42',line=null,pointer=null;
    sheet.classList.add('ts-overlay');sheet.setAttribute('aria-hidden','true');
    pad.append(sheet);
    pen.disabled=false;
    const reset=()=>{line=null;pointer=null;sheet.replaceChildren()};
    const toggle=on=>{
      root.classList.toggle('ts-draw',on);pens.hidden=!on;
      pen.setAttribute('aria-pressed',String(on));pen.textContent=on?'Cerrar pizarra':'✎ Pizarra';
      if(!on)reset();
    };
    pen.onclick=()=>toggle(pens.hidden);
    pens.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{
      color=b.dataset.color;
      pens.querySelectorAll('[data-color]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    });
    $(pens,'[data-undo]').onclick=()=>sheet.lastElementChild?.remove();
    $(pens,'[data-clear]').onclick=reset;
    function point(e){
      const r=sheet.getBoundingClientRect();
      return Math.round(e.clientX-r.left)+' '+Math.round(e.clientY-r.top);
    }
    sheet.onpointerdown=e=>{
      if(pointer!==null||e.button!==0)return;
      pointer=e.pointerId;sheet.setPointerCapture(pointer);
      line=document.createElementNS(ns,'path');
      line.setAttribute('stroke',color);line.setAttribute('d','M'+point(e)+'l.1 .1');sheet.append(line);
    };
    sheet.onpointermove=e=>{if(line&&e.pointerId===pointer)line.setAttribute('d',line.getAttribute('d')+'L'+point(e))};
    sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=e=>{
      if(e.pointerId===pointer){line=null;pointer=null}
    };
    // Ink is temporary and never enters the workshop state or a student's record.
    let width=frame.clientWidth;
    const bar=$(root,'.ts-bar'),header=document.getElementById('appHeader');
    const ro=new ResizeObserver(()=>{if(!root.isConnected){ro.disconnect();return}
      root.style.setProperty('--bar-h',bar.offsetHeight+'px');
      const top=header&&['sticky','fixed'].includes(getComputedStyle(header).position)?header.offsetHeight:0;
      root.style.setProperty('--ts-top',top+'px');
      if(frame.clientWidth!==width){width=frame.clientWidth;reset()}
    });
    ro.observe(frame);ro.observe(bar);
  }
  window.TribecaStudio=Object.freeze({catalog,mount,ink});
})();
