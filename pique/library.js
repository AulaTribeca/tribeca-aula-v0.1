/* Pique · Private host catalogue. Questions are fetched only on explicit preview. */
(() => {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.ºª!]/g,'');
  const matches = (s,q) => norm(q).trim().split(/\s+/).every(w => norm(s).includes(w));
  const when = new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Madrid'});
  const icon = path => '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const list = icon('M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1');
  const cup = icon('M6 4h12v5a6 6 0 0 1-12 0zM6 5H2a6 6 0 0 0 4 6m12-6h4a6 6 0 0 1-4 6m-6 4v5m-4 0h8');
  const chain = icon('M9 15l6-6m-4-2 2-2a4.25 4.25 0 0 1 6 6l-3 3a4.25 4.25 0 0 1-6 0m3 3-2 2a4.25 4.25 0 0 1-6-6l3-3a4.25 4.25 0 0 1 6 0');
  const search = icon('M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0');
  const run = async (control, action, error) => {
    if (control.disabled) return;
    control.disabled = true;
    control.setAttribute('aria-busy','true');
    try { await action(); }
    catch (e) { error(e?.message || 'No se pudo completar la operación. Inténtalo de nuevo.'); }
    finally {control.disabled=false;control.removeAttribute('aria-busy');}
  };
  const edition=['quien-se-la-sabe','modo-fandom','ojo-al-dato'];
  function badge(i){
    const motif=[
      '<circle cx="60" cy="61" r="44" fill="#70e5fc"/><g fill="#ceff72"><path d="M37 24l16 1 4 9-12 5 5 9-8 9-12-5-7 5-4-10 5-11Z"/><path d="M38 61l16-4 14 12-10 8-3 15-8 5-3-18-9-8Z"/><path d="M82 24l16 13 3 19-16 5-6 15-8-4-7-15 9-10-8-10Z"/></g><path d="M14 65C-10 103 104 72 114 37Q116 26 98 32" fill="none" stroke="#ffe36c" stroke-width="6"/><path d="M87 7l4 10 11 4-11 4-4 10-4-10-10-4 10-4Z" fill="#fff"/><path d="M19 11l2 5 6 2-6 2-2 6-2-6-5-2 5-2Z" fill="#fff"/>',
      '<circle cx="62" cy="57" r="44" fill="#fc81bd"/><path d="M22 30h80v56H22z" rx="8" fill="#18163d" stroke="#fff1d3" stroke-width="5"/><path d="M22 43h80M22 73h80" stroke="#fff1d3" stroke-width="4"/><path d="M29 36h65M29 80h65" stroke="#fff1d3" stroke-width="6" stroke-dasharray="7 7"/><path d="M53 46l24 12-24 12Z" fill="#d6ff62"/><path d="M12 63l5 8 10 3-10 4-5 10-3-10-9-4 9-3Z" fill="#fff"/><path d="M76 22l6-11 4 9 10 2-8 7 1 10-9-6-9 5 3-10-7-7Z" fill="#ffcd50"/><path d="M36 102h6m4 0h8m5 0h19" stroke="#ffce6b" stroke-width="5"/>',
      '<path d="M82 81l25 23" stroke="#173050" stroke-width="20"/><path d="M82 80l25 23" stroke="#ffe16f" stroke-width="13"/><circle cx="54" cy="54" r="42" fill="#172346" stroke="#8af5df" stroke-width="8"/><path d="M19 54q35-44 70 0-35 45-70 0Z" fill="#fff4e3"/><circle cx="54" cy="54" r="17" fill="#ff8573"/><circle cx="54" cy="54" r="10" fill="#142146"/><circle cx="58" cy="50" r="4" fill="white"/><path d="M100 8l5 11 11 4-11 4-5 12-3-12-12-4 12-4Z" fill="#fff"/><path d="M14 82l4 9 9 3-9 3-4 10-3-10-10-3 10-3Z" fill="#ffce68"/>'
    ];
    return '<svg viewBox="0 0 120 120" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+motif[i]+'</svg>';
  }
  function popup(title,deck) {
    const dlg=document.createElement('dialog');
    dlg.className='lib-modal';
    dlg.setAttribute('aria-label',title+' · '+deck.title);
    dlg.innerHTML='<div class="lib-top"><div><div class="lib-meta">'+esc(deck.title)+'</div><h2>'+esc(title)+'</h2></div><button type="button" class="lib-close" aria-label="Cerrar">×</button></div><div class="lib-content"></div>';
    dlg.querySelector('.lib-close').onclick=()=>dlg.close();
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});
    (document.fullscreenElement || document.body).append(dlg);
    return dlg;
  }
  function preview(d,bank) {
    const dlg=popup('Preguntas y soluciones',d), duration=d.times.reduce((a,b)=>a+b,0);
    const content=dlg.querySelector('.lib-content');
    content.innerHTML='<div class="lib-summary">'+bank.length+' preguntas · '+Math.floor(duration/60)+' min '+duration%60+' s de respuesta en total</div>'+
      bank.map((q,i)=>`<details class="lib-q"${i===0?' open':''}>
        <summary><span>${i+1}.</span><strong>${esc(q.q)}</strong><small>${esc(d.times[i])} s</small></summary>
        <div class="lib-q-body"><div class="lib-meta">${esc(q.cat)} · ${esc(q.stake??100)} puntos${q.rapid?' · ⚡ +50 al primer acierto':''}</div>
        ${q.visual?'<div class="pq-figure">'+(window.piqueVisual?.(q.visual)||'')+'</div>':''}
        <ol type="A">${q.a.map((opt,j)=>'<li'+(j===Number(q.correct)?' class="lib-good"':'')+'>'+esc(opt)+(j===Number(q.correct)?' <b>✓ Correcta</b>':'')+'</li>').join('')}</ol>
        <p>${esc(q.why)}</p></div></details>`).join('');
    dlg.showModal();
  }
  function linkUnits(d,items,api) {
    const dlg=popup('Vincular a unidades',d);
    const selected=new Set(d.unit_ids||[]);
    const rows=[...new Map(items.map(u=>[u.id,u])).values()];
    const missing=[...selected].filter(id=>!rows.some(r=>r.id===id)).length;
    dlg.querySelector('.lib-content').innerHTML=`<p>El alumnado verá el acceso a Pique en cada unidad seleccionada. Necesitará el PIN para entrar.</p>
      <label class="lib-find">${search}<input type="search" aria-label="Buscar una unidad" placeholder="Buscar unidad…" autocomplete="off"></label>
      <label class="lib-check"><input type="checkbox" class="lib-selected"> Solo vinculadas</label>
      <div class="lib-units"></div>
      ${missing?'<p>Hay vínculos con unidades inactivas. Se conservarán.</p>':''}
      <div class="lib-bottom"><span role="status"></span><button type="button" class="lib-cta">Guardar vínculos</button></div><p role="alert" hidden></p>`;
    const q=dlg.querySelector('input[type=search]'), only=dlg.querySelector('.lib-selected'), results=dlg.querySelector('.lib-units');
    const count=()=>dlg.querySelector('[role=status]').textContent=selected.size+(selected.size===1?' unidad':' unidades');
    function update(){
      const html=rows.map((r,i)=>((only.checked&&!selected.has(r.id))||!matches(r.label,q.value))?'':`<label class="lib-check"><input type="checkbox" data-row="${i}"${selected.has(r.id)?' checked':''}><span>${esc(r.label)}</span></label>`).join('');
      results.innerHTML=html||'<p class="lib-summary">No hay unidades que coincidan.</p>';
      count();
    }
    q.oninput=only.onchange=update;
    results.onchange=e=>{
      const id=rows[Number(e.target.dataset.row)]?.id;
      if(!id)return;
      if(e.target.checked)selected.add(id);else selected.delete(id);
      if(only.checked)update();else count();
    };
    const close=dlg.querySelector('.lib-close'),save=dlg.querySelector('.lib-cta'),error=dlg.querySelector('[role=alert]');
    dlg.oncancel=e=>{if(save.disabled)e.preventDefault()};
    save.onclick=()=>run(save,async()=>{
      error.hidden=true;
      close.disabled=true;
      dlg.querySelectorAll('input').forEach(el=>el.disabled=true);
      const units=[...selected];
      await api.call('links',{quiz:d.id,units});
      dlg.close();
      api.toast('Vínculos guardados.');
      try{await api.refresh()}catch{api.toast('Vínculos guardados. Vuelve a abrir la biblioteca para actualizarla.')}
    },message=>{
      close.disabled=false;dlg.querySelectorAll('input').forEach(el=>el.disabled=false);
      error.hidden=false;error.textContent=message;
    });
    update();dlg.showModal();
  }
  window.drawLibrary=(root,home,focus,api)=>{
    if(!home?.host){root.replaceChildren();return;}
    const trash=home.trash||[], rooms=home.rooms||[];
    const removed=new Set(trash.map(d=>d.id));
    const decks=[...(home.decks||[]).filter(d=>!removed.has(d.id)),...trash];
    const bin=icon('M3 6h18M10 10v7m4-7v7M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M9 6V3h6v3');
    const restore=icon('M4 4v6h6M4 10a8.6 8.6 0 1 1 1.5 8');
    const active=d=>rooms.some(r=>r.quiz===d.id&&r.phase!=='end');
    let inTrash=false,pending=false,cards=[],lastMove=0;
    const saved=[null,null];
    const priority=d=>d.id===focus?-2:d.id==='seguro-segurisimo'?-1:edition.indexOf(d.id)<0?edition.length:edition.indexOf(d.id);
    decks.sort((a,b)=>priority(a)-priority(b));
    const filters=[['course','Nivel'],['subject','Materia'],['unit','Unidad'],['book','Libro']];
    const box=document.createElement('div');
    box.className='lib-host';
    box.innerHTML=`<div class="lib-top"><h1>Mis piques</h1><button type="button" class="lib-bin"></button><button type="button" class="lib-wardrobe" aria-label="Vestuario" title="Vestuario"><span class="ava">${window.avatarHTML(home.demo_look||PiqueLooks.presets[1],"still")}</span>Vestuario</button><button type="button" class="lib-refresh" aria-label="Actualizar biblioteca">${icon('M20 5v5h-5m-11 9v-5h5m-5-5a8.3 8.3 0 0 1 15-2l1 3M4 14l1 3a8.3 8.3 0 0 0 15-2')} <span>Actualizar</span></button></div>
      <div class="lib-filters"><label class="lib-find">${search}<input type="search" placeholder="Buscar…" aria-label="Buscar por título, libro, materia, nivel o unidad"></label>
      <button type="button" class="lib-toggle" aria-expanded="false">${icon('M3 5h18M6 12h12M9 19h6')}<span>Filtros</span></button>
      <div class="lib-selects">${filters.map(([prop,label])=>`<select aria-label="${label}"><option value="">${label}</option>${[...new Set(decks.map(d=>d[prop]).filter(Boolean))].sort().map(v=>'<option>'+esc(v)+'</option>').join('')}</select>`).join('')}</div>
      <button type="button" class="lib-reset" aria-label="Limpiar búsqueda y filtros" title="Limpiar búsqueda y filtros">×</button></div>
      <div class="lib-grid"></div><p class="lib-empty" role="status" hidden></p>
      <div class="lib-notice" hidden><span role="status"></span><button type="button" class="lib-undo">Deshacer</button><button type="button" class="lib-dismiss" aria-label="Cerrar aviso">×</button></div>`;
    root.replaceChildren(box);
    const grid=box.querySelector('.lib-grid');
    const error=m=>api.toast(m);
    const folder=box.querySelector('.lib-bin'),notice=box.querySelector('.lib-notice'),undo=notice.querySelector('.lib-undo');
    const refresh=box.querySelector('.lib-refresh'),wardrobe=box.querySelector('.lib-wardrobe');
    wardrobe.onclick=api.wardrobe;
    refresh.onclick=e=>run(e.currentTarget,()=>api.refresh(),error);
    const dismiss=notice.querySelector('.lib-dismiss');
    const hideNotice=()=>{notice.hidden=true;undo.onclick=null};
    dismiss.onclick=hideNotice;
    function announce(d,restored){
      notice.querySelector('span').textContent='«'+d.title+'» '+(restored?'restaurado.':'en la papelera.');
      undo.hidden=restored;
      undo.onclick=restored?null:e=>move(d,true,e.currentTarget);
      notice.hidden=false;
      (restored?dismiss:undo).focus({preventScroll:true});
    }
    function lock(on){
      pending=on;
      grid.inert=on;
      folder.disabled=refresh.disabled=wardrobe.disabled=undo.disabled=on;
      box.setAttribute('aria-busy',String(on));
    }
    async function move(d,restoring,button){
      if(pending||!box.isConnected||removed.has(d.id)!==restoring||box.querySelector('[aria-busy="true"]'))return;
      if(!restoring&&active(d))return;
      // Tras quitar una tarjeta, la siguiente puede quedar justo bajo el puntero.
      if(!restoring&&lastMove&&performance.now()-lastMove<450)return;
      lock(true);button.setAttribute('aria-busy','true');
      let moved=false;
      try{
        const result=await api.call(restoring?'restore':'trash',{quiz:d.id});
        if(!result?.ok)throw Error('No se pudo confirmar el cambio. Actualiza la biblioteca.');
        try{localStorage.setItem('pique.catalog.updated',String(Date.now()))}catch{}
        if(!box.isConnected)return;
        if(restoring){removed.delete(d.id);delete d.removed_at}
        else{removed.add(d.id);d.removed_at=new Date().toISOString()}
        lastMove=restoring?0:performance.now();
        home.decks=decks.filter(d=>!removed.has(d.id));
        home.trash=decks.filter(d=>removed.has(d.id));
        render();
        moved=true;
      }catch(e){
        if(box.isConnected)error(e?.message||'No se pudo confirmar el cambio. Actualiza la biblioteca.');
      }finally{
        button.removeAttribute('aria-busy');lock(false);
        if(moved)announce(d,restoring);
      }
    }
    function card(d,i){
      const sessions=rooms.filter(r=>r.quiz===d.id);
      const live=sessions.find(r=>r.phase!=='end'), past=sessions.filter(r=>r.phase==='end'&&r.complete===true);
      const el=document.createElement('article');
      const alt=d.id==='english-u4-mix'||i%2===1&&d.id!=='english-u4';
      el.className='lib-card'+(alt?' lib-alt':'')+(focus===d.id?' lib-featured':'');
      const min=Math.min(...d.times),max=Math.max(...d.times);
      const round=edition.indexOf(d.id);
      if(round>=0)el.classList.add('lib-round','lib-round-'+round);
      const face=round>=0?badge(round):window.avatarHTML?.(PiqueLooks.presets[alt?5:3],'still')||'';
      const cover=`<div class="lib-cover">
        <div><div class="lib-kicker">${esc([d.course,d.subject,d.unit].filter(Boolean).join(' · '))}</div>
          <h2>${esc(d.title)}</h2><p>${esc(d.book)}</p></div>
        <div class="lib-face" aria-hidden="true">${face}</div></div>`;
      if(inTrash){
        const date=new Date(d.removed_at);
        el.innerHTML=cover+`<div class="lib-body"><div class="lib-data">En la papelera${d.removed_at&&Number.isFinite(date.getTime())?' · '+esc(when.format(date)):''}</div>
          <button type="button" class="lib-restore" aria-label="Restaurar ${esc(d.title)}">${restore}Restaurar</button></div>`;
        el.querySelector('.lib-restore').onclick=e=>move(d,true,e.currentTarget);
        return el;
      }
      el.innerHTML=cover+`<div class="lib-body">
        <div class="lib-data"><span>${d.times.length} ${d.times.length===1?'pregunta':'preguntas'} · ${min===max?min:min+'–'+max} s</span>${live?'<strong>'+(live.phase==='lobby'?'En espera':live.phase==='pause'?'En pausa':'En juego')+'</strong>':''}</div>
        <button type="button" class="lib-cta">${live?'Volver a la sala':'Crear sala'} <span aria-hidden="true">→</span></button>
        <div class="lib-tools"><button type="button" class="lib-inspect">${list}Preguntas</button><button type="button" class="lib-links">${chain}Vínculos (${d.unit_ids?.length||0})</button>
        <button type="button" class="lib-history">${cup}Histórico</button></div>
        <div class="lib-foot"><details class="lib-sessions"><summary>Partidas anteriores (${past.length})</summary>
          ${past.map((r,j)=>`<div class="lib-session"><div>${esc(when.format(new Date(r.created)))}<small>Completada</small></div>
          <button type="button" data-report="${j}">Ver informe</button></div>`).join('')||'<p class="lib-summary">Todavía no hay partidas completas.</p>'}
        </details>
        <button type="button" class="lib-trash" aria-label="Eliminar ${esc(d.title)}" title="${live?'Cierra la sala para eliminar este pique':'Enviar a la papelera'}" ${live?'disabled aria-describedby="lib-reason-'+i+'"':''}>${bin}</button></div>
        ${live?'<p class="lib-reason" id="lib-reason-'+i+'">Cierra la sala para eliminar este pique.</p>':''}</div>`;
      el.querySelector('.lib-trash').onclick=e=>move(d,false,e.currentTarget);
      const bind=(sel,fn)=>el.querySelector(sel).onclick=e=>{if(!pending&&el.isConnected)return run(e.currentTarget,fn,error)};
      bind('.lib-cta',async()=>{
        const state=live?await api.call('state',{room:live.id}):await api.call('create',{quiz:d.id});
        if(el.isConnected)await api.open(state);
      });
      bind('.lib-inspect',async()=>{const bank=await api.call('inspect',{quiz:d.id});if(el.isConnected)preview(d,bank)});
      bind('.lib-links',async()=>{const units=await api.call('unitlist',{});if(el.isConnected)linkUnits(d,units,api)});
      bind('.lib-history',()=>api.history(d.id));
      for(const b of el.querySelectorAll('[data-report]')) b.onclick=()=>run(b,()=>api.report(past[Number(b.dataset.report)].id),error);
      return el;
    }
    function render(){
      box.querySelector('h1').textContent=inTrash?'Papelera':'Mis piques';
      folder.innerHTML=inTrash?icon('M20 12H4m7-7-7 7 7 7')+'Mis piques':bin+'Papelera'+(removed.size?' <b>'+removed.size+'</b>':'');
      cards=decks.filter(d=>removed.has(d.id)===inTrash);
      if(inTrash)cards.sort((a,b)=>Date.parse(b.removed_at)-Date.parse(a.removed_at));
      grid.replaceChildren(...cards.map((d,i)=>card(d,i)));
      filter();
    }
    const searchBox=box.querySelector('input'),selects=[...box.querySelectorAll('select')],empty=box.querySelector('.lib-empty');
    const toggle=box.querySelector('.lib-toggle');
    toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
    function filter(){
      let total=0;
      cards.forEach((d,i)=>{
        const card=grid.children[i],visible=selects.every((sel,j)=>!sel.value||d[filters[j][0]]===sel.value)&&matches([d.title,d.subject,d.course,d.book,d.unit].join(' '),searchBox.value);
        card.hidden=!visible;
        if(visible)total++;
      });
      const n=selects.filter(s=>s.value).length;
      toggle.querySelector('span').textContent=n?'Filtros ('+n+')':'Filtros';
      empty.hidden=total>0;
      empty.textContent=cards.length?'No hay coincidencias. Cambia la búsqueda o limpia los filtros.':inTrash?'La papelera está vacía.':removed.size?'No quedan piques en la biblioteca. Puedes recuperarlos en la papelera.':'Todavía no hay cuestionarios.';
    }
    box.querySelector('.lib-reset').onclick=()=>{searchBox.value='';selects.forEach(s=>s.value='');filter();searchBox.focus()};
    if(new URLSearchParams(location.hash.slice(1)).get('coleccion')==='nochevieja')searchBox.value='Nochevieja';
    folder.onclick=()=>{
      if(pending||box.querySelector('[aria-busy="true"]'))return;
      saved[+inTrash]={q:searchBox.value,values:selects.map(s=>s.value),open:toggle.getAttribute('aria-expanded')};
      inTrash=!inTrash;
      const previous=saved[+inTrash];
      searchBox.value=previous?.q||'';
      selects.forEach((s,i)=>s.value=previous?.values[i]||'');
      toggle.setAttribute('aria-expanded',previous?.open||'false');
      hideNotice();render();root.scrollTop=0;
    };
    searchBox.oninput=filter;selects.forEach(s=>s.onchange=filter);render();
  };
})();
