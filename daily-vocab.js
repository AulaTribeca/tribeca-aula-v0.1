/* Tribeca Aula · diez palabras al día · clases seleccionadas */
(() => {
  'use strict';
  const $ = (root, selector) => root.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const previous = iso => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate()-1); return d.toISOString().slice(0,10); };
  const fmt = iso => new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Madrid'}).format(new Date(`${iso}T12:00:00Z`));
  const when = iso => iso ? new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}).format(new Date(iso)) : '';
  const rpc = async (state, name, args) => {
    const {data,error} = await state.client.rpc(name,args);
    if(error) throw error;
    return data;
  };
  const message = (root, value) => { const target = $(root,'[data-dv-message]'); if(target) target.textContent = value; };
  const draftKey = (state,id,day) => `tribeca-vocab-draft-${state.profile.id}-${id}-${day}`;

  function teacherMarkup(data) {
    const day = data.day;
    return `<section class="dv-panel" aria-labelledby="dv-title">
      <div class="dv-head"><div><small>INGLÉS · REPASO DIARIO</small><h2 id="dv-title">Diez palabras, cada día</h2><p>Consulta el repaso del día anterior antes de empezar cada clase. Una entrega cuenta aunque haya errores.</p></div>
      <label class="dv-date">Fecha que comprobar <input type="date" data-dv-day min="${day<'2026-12-17'?escape(day):'2026-12-17'}" max="${escape(data.today)}" value="${escape(day)}"></label></div>
      <div class="dv-teacher-grid">${(data.sets||[]).map(set=>{
        const due = day>=set.starts_on;
        const students = set.students||[];
        const done = students.filter(s=>s.submitted_at).length;
        return `<article class="dv-class"><div class="dv-class-head"><h3>${escape(set.title)}</h3><span>${due?`${done}/${students.length} entregados`:'Aún no iniciado'}</span></div>
          <div class="dv-roster">${students.map(s=>`<div class="dv-person"><span>${escape(s.name)}</span><strong class="${s.submitted_at?'dv-done':'dv-pending'}">${!due?'Sin obligación':s.submitted_at?`Hecho · ${s.correct_count}/10`:'Pendiente'}</strong>${s.submitted_at?`<small>${escape(when(s.submitted_at))}</small>`:''}</div>`).join('')}</div>
          <details class="dv-analysis"><summary>Resultados y palabras a reforzar</summary><p>${set.summary.sessions||0} repasos · media ${set.summary.average??'—'}/10. Los errores orientan el siguiente repaso; no invalidan la entrega.</p>
          <ul>${(set.difficult_words||[]).map(w=>`<li><b>${escape(w.en)}</b> · ${escape(w.es)} · ${w.errors} error${w.errors===1?'':'es'}</li>`).join('')||'<li>Sin errores registrados todavía.</li>'}</ul></details></article>`;
      }).join('')}</div><p class="dv-message" data-dv-message role="status"></p></section>`;
  }

  function studentMarkup(data) {
    const today = data.today, yesterday = previous(today);
    return `<section class="dv-panel" aria-labelledby="dv-title"><div class="dv-head"><div><small>INGLÉS · HÁBITO DIARIO</small><h2 id="dv-title">Tus diez palabras</h2><p>Lee la palabra en español y escríbela en inglés. Terminar el repaso cuenta aunque te equivoques.</p></div><span class="dv-date-tag">${escape(fmt(today))}</span></div>
      <div class="dv-student-grid">${(data.sets||[]).map(set=>{
        const yesterdayDue = yesterday>=set.starts_on;
        return `<article class="dv-class"><h3>${escape(set.title)}</h3><p>10 palabras · español → inglés · tema 4</p>
          <div class="dv-actions"><button type="button" data-dv-open="${escape(set.id)}" data-dv-date="${escape(today)}">${set.today_done?'Ver repaso de hoy':'Hacer repaso de hoy'}</button>
          ${yesterdayDue?`<button type="button" class="dv-secondary ${set.yesterday_done?'dv-finished':''}" data-dv-open="${escape(set.id)}" data-dv-date="${escape(yesterday)}">${set.yesterday_done?'Ayer: hecho':'Ayer: pendiente'}</button>`:''}</div>
          <span class="dv-state">${set.today_done?'Hoy ya está hecho.':'Hoy aún está pendiente.'}</span></article>`;
      }).join('')}</div><div class="dv-work" data-dv-work hidden></div><p class="dv-message" data-dv-message role="status"></p></section>`;
  }

  function completedMarkup(result) {
    return `<div class="dv-work-head"><div><small>REPASO ENTREGADO · ${escape(fmt(result.day))}</small><h3>${escape(result.title||'Diez palabras')}</h3></div><button type="button" class="dv-secondary" data-dv-close>Cerrar</button></div>
      <p class="dv-complete">Hecho · ${result.correct_count}/10 correctas. La entrega ya consta en el aula.</p>
      <ol class="dv-feedback">${(result.feedback||[]).map(f=>`<li><span>${escape(f.es)} → <b>${escape(f.expected)}</b></span><small class="${f.correct?'dv-done':'dv-pending'}">${f.correct?'Correcta':`Escribiste: ${escape(f.answer)}`}</small></li>`).join('')}</ol>`;
  }

  function questionMarkup(state,result,id) {
    let draft=[];
    try { draft=JSON.parse(localStorage.getItem(draftKey(state,id,result.day))||'[]'); } catch(_error) {}
    return `<div class="dv-work-head"><div><small>REPASO DEL ${escape(fmt(result.day).toUpperCase())}</small><h3>${escape(result.title)}</h3><p>Escribe diez palabras en inglés. Revisa antes de entregar.</p></div><button type="button" class="dv-secondary" data-dv-close>Cerrar</button></div>
      <form data-dv-form><div class="dv-questions">${result.questions.map((q,i)=>`<label class="dv-question"><span><b>${String(i+1).padStart(2,'0')}</b> ${escape(q.es)}</span><input name="word${i}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" required value="${escape(draft[i]||'')}" aria-label="${escape(q.es)} en inglés"></label>`).join('')}</div>
      <div class="dv-submit"><p>La puntuación sirve para detectar qué palabras conviene repasar.</p><button type="submit">Entregar las 10 respuestas</button></div></form>`;
  }

  async function mount(main,state) {
    const root = $(main,'#tribecaDailyVocabHome');
    if(!root || !state?.client || !state?.profile) return;
    root.innerHTML='<div class="dv-panel dv-loading">Cargando el repaso de vocabulario…</div>';
    try {
      const data=await rpc(state,'tribeca_daily_vocab_overview',{});
      if(!root.isConnected) return;
      if(!data.sets?.length) {root.hidden=true;return;}
      root.innerHTML=data.role==='teacher'?teacherMarkup(data):studentMarkup(data);
      if(data.role==='teacher') {
        root.addEventListener('change',async ev=>{
          if(!ev.target.matches('[data-dv-day]')) return;
          try { const next=await rpc(state,'tribeca_daily_vocab_overview',{p_day:ev.target.value}); if(root.isConnected)root.innerHTML=teacherMarkup(next); }
          catch(error){message(root,error.message||'No se pudo consultar la fecha.');}
        });
        return;
      }
      root.addEventListener('click',async ev=>{
        if(ev.target.closest('[data-dv-close]')) { const area=$(root,'[data-dv-work]'); area.hidden=true;area.innerHTML='';return; }
        const button=ev.target.closest('[data-dv-open]');
        if(!button) return;
        button.disabled=true;
        const area=$(root,'[data-dv-work]');
        try {
          const id=button.dataset.dvOpen, day=button.dataset.dvDate;
          const result=await rpc(state,'tribeca_daily_vocab_get',{p_set_id:id,p_day:day});
          if(!root.isConnected) return;
          area.hidden=false; area.innerHTML=result.completed?completedMarkup(result):questionMarkup(state,result,id);
          area.dataset.setId=id;area.dataset.day=day;area.scrollIntoView({block:'start',behavior:'smooth'});
          $(area,'input')?.focus({preventScroll:true});
        } catch(error) { message(root,error.message||'No se pudo cargar el repaso.'); }
        finally {button.disabled=false;}
      });
      root.addEventListener('input',ev=>{
        if(!ev.target.closest('[data-dv-form]')) return;
        const area=$(root,'[data-dv-work]');
        const answers=[...area.querySelectorAll('.dv-question input')].map(input=>input.value);
        try {localStorage.setItem(draftKey(state,area.dataset.setId,area.dataset.day),JSON.stringify(answers));}catch(_error){}
      });
      root.addEventListener('submit',async ev=>{
        if(!ev.target.matches('[data-dv-form]')) return;
        ev.preventDefault();
        const form=ev.target, button=$(form,'button[type="submit"]'), area=$(root,'[data-dv-work]');
        const answers=[...form.querySelectorAll('.dv-question input')].map(input=>input.value.trim());
        if(answers.some(value=>!value)) {message(root,'Escribe una respuesta en cada una de las diez casillas.');return;}
        button.disabled=true;
        try {
          const result=await rpc(state,'tribeca_daily_vocab_submit',{p_set_id:area.dataset.setId,p_day:area.dataset.day,p_answers:answers});
          localStorage.removeItem(draftKey(state,area.dataset.setId,area.dataset.day));
          area.innerHTML=completedMarkup(result);
          const fresh=await rpc(state,'tribeca_daily_vocab_overview',{});
          const panel=$(root,'.dv-student-grid');
          if(panel)panel.innerHTML=$(new DOMParser().parseFromString(studentMarkup(fresh),'text/html'),'.dv-student-grid').innerHTML;
          message(root,'Repaso guardado. Ya puedes continuar con tus clases.');
        } catch(error){message(root,error.message||'No se pudo guardar. Vuelve a intentarlo.');button.disabled=false;}
      });
    } catch(error) {
      if(root.isConnected)root.innerHTML=`<div class="dv-panel" role="status">No se pudo cargar el repaso diario. ${escape(error?.message||'Prueba a recargar el aula.')}</div>`;
    }
  }
  function watchHome() {
    const main=document.getElementById('inicio');
    if(!main) return;
    const ensure=()=>{
      const state=window.TribecaAuth;
      if(!state?.profile || !state.client || $(main,'#tribecaDailyVocabHome')) return;
      const teacher=state.profile.role==='teacher' ? $(main,'.ta283-home') : null;
      const hero=state.profile.role==='student' ? $(main,'.hero-welcome-card, .focus-hero-card') : null;
      const anchor=teacher ? $(teacher,'.ta283-top') : hero;
      if(!anchor) return;
      const slot=document.createElement('div');slot.id='tribecaDailyVocabHome';
      anchor.insertAdjacentElement('afterend',slot);
      mount(main,state);
    };
    new MutationObserver(ensure).observe(main,{childList:true});
    ensure();
  }
  window.TribecaDailyVocab={mount};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',watchHome,{once:true});
  else watchHome();
})();
