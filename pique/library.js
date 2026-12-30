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
    const dlg=popup('Preguntas y soluciones',d);
    const content=dlg.querySelector('.lib-content');
    content.innerHTML='<div class="lib-summary">'+bank.length+' preguntas · '+d.times.reduce((a,b)=>a+b,0)+' segundos de respuesta en total</div>'+
      bank.map((q,i)=>`<details class="lib-q"${i===0?' open':''}>
        <summary><span>${i+1}.</span><strong>${esc(q.q)}</strong><small>${esc(d.times[i])} s</small></summary>
        <div class="lib-q-body"><div class="lib-meta">${esc(q.cat)} · ${esc(q.stake??100)} puntos</div>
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
    const decks=[...(home.decks||[])], rooms=home.rooms||[];
    decks.sort((a,b)=>Number(b.id===focus)-Number(a.id===focus));
    const filters=[['course','Nivel'],['subject','Materia'],['unit','Unidad'],['book','Libro']];
    const box=document.createElement('div');
    box.className='lib-host';
    box.innerHTML=`<div class="lib-top"><h1>Mis piques</h1><button type="button" class="lib-wardrobe"><span class="ava">${window.avatarHTML(PiqueLooks.presets[1],"still")}</span>Vestuario</button><button type="button" class="lib-refresh" aria-label="Actualizar biblioteca">${icon('M20 5v5h-5m-11 9v-5h5m-5-5a8.3 8.3 0 0 1 15-2l1 3M4 14l1 3a8.3 8.3 0 0 0 15-2')} <span>Actualizar</span></button></div>
      <div class="lib-filters"><label class="lib-find">${search}<input type="search" placeholder="Buscar…" aria-label="Buscar por título, libro, materia, nivel o unidad"></label>
      <button type="button" class="lib-toggle" aria-expanded="false">${icon('M3 5h18M6 12h12M9 19h6')}<span>Filtros</span></button>
      <div class="lib-selects">${filters.map(([prop,label])=>`<select aria-label="${label}"><option value="">${label}</option>${[...new Set(decks.map(d=>d[prop]).filter(Boolean))].sort().map(v=>'<option>'+esc(v)+'</option>').join('')}</select>`).join('')}</div>
      <button type="button" class="lib-reset" aria-label="Limpiar búsqueda y filtros" title="Limpiar búsqueda y filtros">×</button></div>
      <div class="lib-grid"></div><p class="lib-empty" role="status" hidden></p>`;
    root.replaceChildren(box);
    const grid=box.querySelector('.lib-grid');
    const error=m=>api.toast(m);
    box.querySelector('.lib-wardrobe').onclick=api.wardrobe;
    box.querySelector('.lib-refresh').onclick=e=>run(e.currentTarget,()=>api.refresh(),error);
    const cards=decks.map((d,i)=>{
      const sessions=rooms.filter(r=>r.quiz===d.id);
      const live=sessions.find(r=>r.phase!=='end'), past=sessions.filter(r=>r.phase==='end');
      const el=document.createElement('article');
      const alt=d.id==='english-u4-mix'||i%2===1&&d.id!=='english-u4';
      el.className='lib-card'+(alt?' lib-alt':'')+(focus===d.id?' lib-featured':'');
      const min=Math.min(...d.times),max=Math.max(...d.times);
      const face=window.avatarHTML?.(PiqueLooks.presets[alt?5:3],'still')||'';
      el.innerHTML=`<div class="lib-cover">
        <div><div class="lib-kicker">${esc([d.course,d.subject,d.unit].filter(Boolean).join(' · '))}</div>
          <h2>${esc(d.title)}</h2><p>${esc(d.book)}</p></div>
        <div class="lib-face" aria-hidden="true">${face}</div></div>
        <div class="lib-body">
        <div class="lib-data"><span>${d.times.length} preguntas · ${min===max?min:min+'–'+max} s</span>${live?'<strong>'+(live.phase==='lobby'?'En espera':live.phase==='pause'?'En pausa':'En juego')+'</strong>':''}</div>
        <button type="button" class="lib-cta">${live?'Volver a la sala':'Crear sala'} <span aria-hidden="true">→</span></button>
        <div class="lib-tools"><button type="button" class="lib-inspect">${list}Preguntas</button><button type="button" class="lib-links">${chain}Vínculos (${d.unit_ids?.length||0})</button>
        <button type="button" class="lib-history">${cup}Histórico</button></div>
        <details class="lib-sessions"><summary>Partidas anteriores (${past.length})</summary>
          ${past.map((r,j)=>`<div class="lib-session"><div>${esc(when.format(new Date(r.created)))}<small>${r.complete?'Completada':'Parcial · '+r.n+' de '+d.times.length+' preguntas'}</small></div>
          <button type="button" data-report="${j}">Ver informe</button></div>`).join('')||'<p class="lib-summary">Todavía no hay partidas cerradas.</p>'}
        </details></div>`;
      const bind=(sel,fn)=>el.querySelector(sel).onclick=e=>run(e.currentTarget,fn,error);
      bind('.lib-cta',async()=>{
        const state=live?await api.call('state',{room:live.id}):await api.call('create',{quiz:d.id});
        if(el.isConnected)await api.open(state);
      });
      bind('.lib-inspect',async()=>{const bank=await api.call('inspect',{quiz:d.id});if(el.isConnected)preview(d,bank)});
      bind('.lib-links',async()=>{const units=await api.call('unitlist',{});if(el.isConnected)linkUnits(d,units,api)});
      bind('.lib-history',()=>api.history(d.id));
      for(const b of el.querySelectorAll('[data-report]')) b.onclick=()=>run(b,()=>api.report(past[Number(b.dataset.report)].id),error);
      grid.append(el);
      return el;
    });
    const searchBox=box.querySelector('input'),selects=[...box.querySelectorAll('select')],empty=box.querySelector('.lib-empty');
    const toggle=box.querySelector('.lib-toggle');
    toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
    function filter(){
      let total=0;
      cards.forEach((card,i)=>{
        const d=decks[i],visible=selects.every((sel,j)=>!sel.value||d[filters[j][0]]===sel.value)&&matches([d.title,d.subject,d.course,d.book,d.unit].join(' '),searchBox.value);
        card.hidden=!visible;
        if(visible)total++;
      });
      const n=selects.filter(s=>s.value).length;
      toggle.querySelector('span').textContent=n?'Filtros ('+n+')':'Filtros';
      empty.hidden=total>0;
      empty.textContent=decks.length?'No hay coincidencias. Cambia la búsqueda o limpia los filtros.':'Todavía no hay cuestionarios.';
    }
    box.querySelector('.lib-reset').onclick=()=>{searchBox.value='';selects.forEach(s=>s.value='');filter();searchBox.focus()};
    searchBox.oninput=filter;selects.forEach(s=>s.onchange=filter);filter();
  };
})();
