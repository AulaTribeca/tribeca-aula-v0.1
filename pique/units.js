/* A Pique belongs to a class unit by UUID, never by title or ordinal. */
(() => {
  'use strict';
  const main = document.getElementById('inicio');
  if (!main || document.getElementById('pique-units-style')) return;
  const panel = '[data-ta268-unit-id],[data-ta296-unit-panel],details.subject-unit-card[data-ta332-id]';
  const legacy = 'e2482940-7384-42e9-9791-e096920a4d4a';
  const oldCard = `[data-ta268-id="${legacy}"],[data-t180-material-card="${legacy}"]`;
  const style = document.createElement('style');
  style.id = 'pique-units-style';
  style.textContent = `
    body #inicio .pique-links{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;min-width:0;margin:6px 0 12px}
    body #inicio .pique-links .pq-unit{display:flex;flex-flow:row wrap;align-items:center;gap:6px 12px;min-width:0;
      padding:7px 10px;border-radius:9px;background:#153e32;color:#fff;box-sizing:border-box}
    body #inicio .pique-links .pq-title{flex:1 1 176px;display:flex;align-items:center;gap:8px;
      min-height:36px;font:700 15px/1.3 system-ui,sans-serif;overflow-wrap:anywhere;min-width:0;color:white!important}
    body #inicio .pique-links .pq-title svg{color:#e2f79c;flex-shrink:0}
    body #inicio .pique-links .pq-join{display:flex;align-items:center;flex-wrap:wrap;gap:6px;max-width:100%;margin-left:auto}
    body #inicio .pique-links .pq-join input{box-sizing:border-box!important;flex:1 1 104px!important;min-width:0!important;
      width:104px!important;max-width:100%!important;height:44px!important;margin:0!important;padding:5px!important;
      border:1px solid #aac2b8!important;background:#fff!important;color:#16382f!important;border-radius:6px!important;
      letter-spacing:.13em!important;text-align:center!important;font:700 16px/1.25 system-ui,sans-serif!important}
    body #inicio .pique-links .pq-join input::placeholder{color:#505e57!important;opacity:1}
    body #inicio .pique-links .pq-join :is(a,button){box-sizing:border-box!important;display:inline-flex!important;align-items:center;
      justify-content:center;min-height:44px!important;padding:7px 12px!important;margin:0!important;border:0!important;
      background:#e2f79c!important;color:#113e2e!important;border-radius:6px!important;box-shadow:none!important;
      font:750 14px/1.2 system-ui,sans-serif!important;cursor:pointer;text-decoration:none!important}
    body #inicio .pique-links .pq-join :is(a,button):hover{background:#f0ffbc!important}
    body #inicio .pique-links .pq-join :focus-visible{outline:2px solid #ffe6a3!important;outline-offset:2px!important}
    body.tribeca-preserve-v253 #inicio :is(${panel}):has(> .pique-links) :is(.ta268-material-list>.ta268-empty,.ta296-material-list>p.meta,.subject-material-list>.empty-state){display:none!important}
    body.tribeca-preserve-v253 #inicio :is(${panel}) :is(${oldCard}){display:none!important}
  `;
  document.head.append(style);

  function card(deck, teacher) {
    const row = document.createElement('div');
    row.className = 'pq-unit';
    row.dataset.piqueId = deck.id;
    row.innerHTML = `<div class="pq-title"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 1 3 14h7.5L9 23 21 9h-8.5z"/></svg><span></span></div><div class="pq-join"></div>`;
    row.querySelector('span').textContent = 'Pique · ' + deck.title;
    const join = row.querySelector('.pq-join');
    if (teacher) {
      const a = document.createElement('a');
      a.href = './pique.html#quiz=' + encodeURIComponent(deck.id);
      a.textContent = 'Abrir en biblioteca →';
      a.setAttribute('aria-label', 'Abrir en la biblioteca de Pique · ' + deck.title);
      join.append(a);
    } else {
      // The classroom's global form handler must never store a PIN as a resource answer.
      join.innerHTML = '<input data-sensitive data-tribeca-audit="off" type="text" inputmode="numeric" enterkeyhint="go" autocomplete="off" placeholder="PIN" pattern="[0-9]{6}" maxlength="16" title="Introduce las seis cifras del PIN" required><button type="button">Entrar →</button>';
      const input = join.querySelector('input');
      input.setAttribute('aria-label','PIN de seis cifras · ' + deck.title);
      const enter = () => {
        input.setCustomValidity(/^[0-9]{6}$/.test(input.value) ? '' : 'Introduce el PIN de seis cifras de la sala.');
        if (!input.reportValidity()) return;
        const pin = input.value;
        input.value = '';
        location.assign('./pique.html#pin=' + pin);
      };
      input.addEventListener('input', () => {
        const pin = input.value.replace(/\s+/g, '');
        if (pin !== input.value) input.value = pin;
        input.setCustomValidity('');
      });
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.isComposing) {event.preventDefault(); enter();}
      });
      join.querySelector('button').addEventListener('click', enter);
    }
    return row;
  }

  let user = '', units = new Map(), pending = false, lastLoad = 0;
  function refresh() {
    pending = false;
    const auth = window.TribecaAuth;
    const key = !document.body.classList.contains('auth-locked') && auth?.client?.rpc && auth.profile?.id
      ? auth.profile.id + '/' + auth.profile.role : '';
    if (key !== user) {
      main.querySelectorAll('.pique-links').forEach(n => n.remove());
      user = key;
      units = new Map();
      if (user && main.querySelector(panel)) load(auth.client, units);
      else user = '';
    }
    if (!user || !units.size) return;
    for (const section of main.querySelectorAll(panel)) {
      const id = section.dataset.ta268UnitId || section.dataset.ta296UnitPanel || section.dataset.ta332Id;
      const decks = units.get(id);
      const previous = section.querySelector(':scope > .pique-links');
      if (!decks || section.matches('.ta320-locked') || section.querySelector('.ta320-unit-locked')) {
        previous?.remove();
        continue;
      }
      if (previous?.dataset.piqueUnit === id) continue;
      previous?.remove();
      const links = document.createElement('div');
      links.className = 'pique-links';
      links.dataset.piqueUnit = id;
      for (const deck of decks.values()) links.append(card(deck, auth.profile.role === 'teacher'));
      const heading = section.querySelector(':scope > header, :scope > summary');
      if (heading) heading.after(links);
      else section.prepend(links);
    }
  }
  async function load(client, cache) {
    lastLoad = Date.now();
    try {
      const {data,error} = await client.rpc('pique_v1',{p_action:'home',p_payload:{}});
      if (cache !== units || error || !Array.isArray(data?.decks)) return;
      for (const deck of data.decks) {
        if (!deck?.id || !deck.title || !Array.isArray(deck.unit_ids)) continue;
        for (const uuid of deck.unit_ids) {
          if (!uuid) continue;
          if (!cache.has(uuid)) cache.set(uuid,new Map());
          cache.get(uuid).set(deck.id,{id:deck.id,title:deck.title});
        }
      }
      schedule();
    } catch { /* Leave existing classroom resources usable on a network failure. */ }
  }
  function schedule() {
    if (pending) return;
    pending = true;
    queueMicrotask(refresh);
  }
  new MutationObserver(changes => {
    for (const change of changes) {
      if (change.target === main || change.target.matches?.(panel)) return schedule();
      if (change.type === 'childList') for (const n of change.addedNodes) {
        if (n.nodeType === 1 && (n.matches(panel) || n.querySelector(panel) || n.matches('.ta320-unit-locked'))) return schedule();
      }
    }
  }).observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-ta268-unit-id','data-ta296-unit-panel','data-ta332-id']});
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
  const reload=()=>{user='';units=new Map();main.querySelectorAll('.pique-links').forEach(n=>n.remove());schedule()};
  window.addEventListener('pageshow',e=>{if(e.persisted)reload()});
  window.addEventListener('storage',e=>{if(e.key==='pique.catalog.updated')reload()});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden && user && Date.now()-lastLoad>60000 && !main.querySelector('.pique-links input:not(:placeholder-shown)'))reload();
  });
  schedule();
})();
