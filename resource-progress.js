/* Tribeca Aula v234 · progreso persistente por alumno y recurso */
(() => {
  'use strict';
  if (window.TribecaProgress) return;

  const audit=()=>window.TribecaLearningAudit;
  const timers = new Map();
  const pendingWrites = new Map();
  const writeChains = new Map();
  const pageSnapshots = new Map();
  const boundRoots = new Map();
  const pendingNative = new Map();
  const rootBindings = new WeakMap();

  const state = () => window.TribecaAuth || null;
  const profile = () => state()?.profile || null;
  const client = () => state()?.client || null;
  const rows = () => state()?.data?.resourceProgress || [];

  function rowFor(materialId){
    const uid=profile()?.id;
    if(!uid || !materialId) return null;
    return rows().find(r=>String(r.user_id)===String(uid) && String(r.material_id)===String(materialId)) || null;
  }
  function cacheKey(materialId,uid=profile()?.id){return 'tribeca-progress-v303:'+uid+':'+String(materialId);}
  function cached(materialId){try{return JSON.parse(localStorage.getItem(cacheKey(materialId))||'null');}catch(e){return null;}}
  // La revisión confirmada es la que devolvió el servidor, nunca la hora de la copia local.
  const keyOf=(uid,mid)=>uid+':'+mid;
  const mine=uid=>uid&&profile()?.role==='student'&&profile().id===uid&&(!state().user?.id||state().user.id===uid);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
  const copy=v=>v==null?v:JSON.parse(JSON.stringify(v));
  const sources=new Map(), latest=new Map(), conflicts=new Map(), statuses=new Map();
  const stamp=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const slot=stamp(),prefix='tribeca-outbox-331:';
  const fileKey=j=>j.storageKey||prefix+keyOf(j.uid,j.materialId)+':'+slot;
  const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  function equal(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(k=>own(b,k)&&equal(a[k],b[k]));
  }
  function reconcile(base,local,remote,path=[]){
    if(equal(local,remote)||equal(base,remote))return local;
    if(equal(local,base))return remote;
    const k=path.at(-1),parent=path.at(-2);
    if(k==='savedAt'||k==='scrollY'||k==='location331'||k==='hash'||(k==='at'&&parent==='run')||k==='details')return local;
    if(k==='activityPercent'&&typeof local==='number'&&typeof remote==='number')return Math.min(99,Math.max(local,remote));
    if(plain(local)&&plain(remote)&&(base===undefined||plain(base))){
      if(k==='run'&&(local.submitted||remote.submitted)&&!equal(local.answers,remote.answers))throw Error('submitted');
      const out=Object.create(null);
      for(const field of new Set([...Object.keys(local),...Object.keys(remote)])){
        const value=reconcile(base?.[field],local[field],remote[field],path.concat(field));
        if(value!==undefined)out[field]=value;
      }
      return out;
    }
    if(['controls','schemaZones'].includes(k)&&Array.isArray(local)&&Array.isArray(remote)&&local.length===remote.length){
      return local.map((value,i)=>{
        const id=v=>[v?.key,v?.type,v?.id,v?.name,v?.index].join('/');
        if(id(value)!==id(remote[i])||(base?.[i]&&id(base[i])!==id(value)))throw Error('layout');
        return reconcile(base?.[i],value,remote[i],path.concat(i));
      });
    }
    throw Error('different');
  }
  function getState(materialId){
    const uid=profile()?.id;
    if(!mine(uid))return {};
    const k=keyOf(uid,materialId),j=latest.get(k),row=rowFor(materialId);
    if(j)return copy(j.payload);
    const legacy=cached(materialId);
    const prior=(legacy&&Date.parse(legacy.savedAt)>(Date.parse(row?.updated_at)||0))?legacy.payload:null;
    const value=prior||row?.state||{};
    sources.set(k,{revision:row?.updated_at||null,base:copy(prior?{}:value),uncertain:!!(prior&&row&&!equal(prior,row.state))});
    return copy(value);
  }
  function updateLocal(row){
    if(!row||!mine(row.user_id)||!state().data)return;
    const list=state().data.resourceProgress||[],i=list.findIndex(x=>x.user_id===row.user_id&&x.material_id===row.material_id);
    if(i<0)list.push(row);else list[i]=row;
    state().data.resourceProgress=list;
    window.dispatchEvent(new CustomEvent('tribeca-resource-progress',{detail:{materialId:row.material_id,userId:row.user_id}}));
  }
  function journal(job){
    try{
      const data={...job};delete data.retries;
      localStorage.setItem(fileKey(job),JSON.stringify(data));return true;
    }catch(_){return false}
  }
  function removeDraft(job){
    try{
      const key=fileKey(job);
      if(JSON.parse(localStorage.getItem(key)||'null')?.token===job.token)localStorage.removeItem(key);
    }catch(_){}
  }
  function showState(job,code){
    const {uid,materialId:mid}=job;
    if(!mine(uid))return;
    const k=keyOf(uid,mid);statuses.set(k,code);
    const viewer=document.getElementById?.('ta267MaterialViewer');
    if(!viewer||viewer.dataset.materialId!==String(mid))return;
    const host=viewer.querySelector('[data-sync331]');if(!host)return;
    const labels={saving:'Guardando…',offline:'Guardado aquí · Pendiente de sincronizar',synced:'Sincronizado',memory:'Sin guardar · Mantén esta ventana abierta',conflict:'Hay dos versiones',merged:'Cambios combinados · Vuelve a abrir la actividad'};
    host.hidden=!labels[code];host.dataset.status=code;
    host.replaceChildren();
    const label=document.createElement('span');label.setAttribute('role','status');label.textContent=labels[code]||'';host.append(label);
    if(['offline','memory','conflict'].includes(code)){
      const b=document.createElement('button');b.type='button';
      b.textContent=code==='conflict'?'Comparar':'Reintentar';
      b.onclick=()=>code==='conflict'?compareDialog(k,viewer):flushPending(k);
      host.append(b);
    }
  }
  function status(mid){return statuses.get(keyOf(profile()?.id,mid))||''}
  function attach(mid){audit()?.attach();if(mine(profile()?.id))showState({uid:profile().id,materialId:mid},status(mid))}
  function compareDialog(k,viewer){
    const remote=conflicts.get(k),job=latest.get(k);
    if(!remote||!job||!mine(job.uid))return;
    const d=document.createElement('dialog');d.className='tribeca-compare331';
    d.setAttribute('aria-label','Comparar borradores');
    d.innerHTML='<h2>Dos versiones del mismo trabajo</h2><p>Se ha editado en otra ventana o dispositivo. Revisa las respuestas. Al elegir una versión se sustituirá la otra. Puedes cancelar para decidir más tarde.</p><div></div><button type="button" data-local>Usar este borrador</button> <button type="button" data-server>Usar el del aula</button> <button type="button" data-cancel>Cancelar</button>';
    function show(title,v){
      const section=document.createElement('section'),h=document.createElement('h3'),pre=document.createElement('pre');
      h.textContent=title;
      const a=v?.bridge?.activity;
      const picks=a?.run?.answers||a?.answers||v?.answers;
      const controls=v?.dom?.controls||v?.bridge?.dom?.controls;
      const values=picks?Object.values(picks):controls?.map(r=>r.type==='radio'||r.type==='checkbox'?(r.checked?r.value:''):r.value);
      pre.textContent=values?.filter(Boolean).join('\n\n')||'Sin respuestas de texto identificables.';
      const more=document.createElement('details'),head=document.createElement('summary'),all=document.createElement('pre');
      head.textContent='Ver todos los datos del borrador';all.textContent=JSON.stringify(v,null,2);more.append(head,all);
      section.append(h,pre,more);d.querySelector('div').append(section);
    }
    show('En este dispositivo',job.payload);show('En el aula',remote.state);
    d.addEventListener('close',()=>d.remove(),{once:true});
    d.querySelector('[data-cancel]').onclick=()=>d.close();
    for(const choice of ['local','server'])d.querySelector('[data-'+choice+']').onclick=()=>{
      d.close();
      if(latest.get(k)!==job||!mine(job.uid))return;
      conflicts.delete(k);sources.set(k,{revision:remote.updated_at,base:copy(remote.state)});
      if(choice==='local'){
        job.source=copy(sources.get(k));job.retries=0;job.stored=journal(job);
        pendingWrites.set(k,job);flushPending(k);
      }else{
        const root=boundRoots.get(job.materialId);rootBindings.get(root)?.capture?.destroy();rootBindings.get(root)?.observer?.disconnect();
        boundRoots.delete(job.materialId);pendingNative.delete(k);pageSnapshots.delete(k);
        viewer.querySelectorAll('iframe[data-tribeca-progress-material]').forEach(f=>f.removeAttribute('data-tribeca-progress-material'));
        pendingWrites.delete(k);latest.delete(k);removeDraft(job);
        try{localStorage.removeItem(cacheKey(job.materialId,job.uid))}catch(_){}
        updateLocal(remote);showState(job,'synced');viewer.close();
      }
    };
    viewer.append(d);d.showModal();d.querySelector('[data-cancel]').focus();
  }
  async function fetchRow(db,uid,mid){
    const r=await db.from('student_resource_progress').select('*').eq('user_id',uid).eq('material_id',mid).maybeSingle();
    if(r.error)throw r.error;
    return r.data;
  }
  async function submit(job){
    const {uid,materialId:mid,payload,meta,source}=job,k=keyOf(uid,mid),db=client();
    if(!db||!mine(uid))return null;
    let previous=rowFor(mid);
    if(source.revision&&(!previous||Date.parse(previous.updated_at)<Date.parse(source.revision)))previous=await fetchRow(db,uid,mid);
    for(let i=0;i<4;i++){
      if(!mine(uid)||db!==client())return null;
      if(!previous&&source.revision)throw Error('No current revision');
      let value=payload;
      if(previous&&(source.uncertain||previous.updated_at!==source.revision||!equal(previous.state,source.base))){
        try{
          if(source.uncertain&&!equal(payload,previous.state))throw Error('legacy');
          value=reconcile(source.base,payload,previous.state);
        }catch(_){
          conflicts.set(k,previous);showState(job,'conflict');return null;
        }
      }
      const verified=meta.completed===true&&(meta.verifiedBy==='exam'||value?.bridge?.activity?.submitted===true);
      if(previous&&equal(previous.state,value)&&(!verified||previous.completed))return previous;
      const now=new Date(Math.max(Date.now(),(Date.parse(previous?.updated_at)||0)+1)).toISOString();
      const row={user_id:uid,material_id:mid,state:value,
        progress_percent:Number.isFinite(Number(meta.progressPercent))?Math.max(0,Math.min(100,Math.round(Number(meta.progressPercent)))):Number(previous?.progress_percent||0),
        completed:verified||!!previous?.completed,last_position:meta.lastPosition==null?(previous?.last_position||null):String(meta.lastPosition),
        last_seen_at:now,updated_at:now};
      const table=db.from('student_resource_progress');
      const response=previous?await table.update(row).eq('user_id',uid).eq('material_id',mid).eq('updated_at',previous.updated_at).select('*').maybeSingle()
        :await table.insert(row).select('*').single();
      if(!response.error&&response.data){
        if(response.data.user_id!==uid||response.data.material_id!==mid||!response.data.updated_at)throw Error('Unconfirmed');
        return response.data;
      }
      if(response.error&&response.error.code!=='23505')throw response.error;
      if(!mine(uid))return null;
      previous=await fetchRow(db,uid,mid);
      if(!previous)throw Error('No current revision');
    }
    return null;
  }
  function queueSave(materialId,payload={},meta={}){
    const uid=profile()?.id;
    if(!materialId||!mine(uid))return null;
    const k=keyOf(uid,materialId),old=latest.get(k),row=rowFor(materialId);
    const source=old?.source||sources.get(k)||{revision:row?.updated_at||null,base:copy(row?.state||{})};
    const job={uid,materialId,payload:copy(payload||{}),meta:copy(meta),token:stamp(),source,at:Date.now()};
    if(old?.meta?.verifiedBy==='exam')Object.assign(job.meta,{verifiedBy:'exam',completed:true});
    if(old?.storageKey)job.storageKey=old.storageKey;
    job.stored=journal(job);
    latest.set(k,job);pendingWrites.set(k,job);clearTimeout(timers.get(k));
    if(!conflicts.has(k)){
      showState(job,job.stored?'saving':'memory');
      timers.set(k,setTimeout(()=>flushPending(k),350));
    }else showState(job,'conflict');
    return k;
  }
  function flushPending(k){
    clearTimeout(timers.get(k));timers.delete(k);
    const job=pendingWrites.get(k);
    if(!job||!mine(job.uid)||conflicts.has(k))return writeChains.get(k)||Promise.resolve(null);
    if(writeChains.has(k))return writeChains.get(k).then(()=>flushPending(k));
    pendingWrites.delete(k);
    const chain=Promise.resolve().then(()=>submit(job)).catch(()=>null).then(row=>{
      if(!mine(job.uid))return null;
      if(row){
        const source={revision:row.updated_at,base:job.payload};
        sources.set(k,source);
        const newer=latest.get(k);
        if(newer===job){
          latest.delete(k);removeDraft(job);
          try{localStorage.removeItem(cacheKey(job.materialId,job.uid))}catch(_){}
          showState(job,equal(job.payload,row.state)?'synced':'merged');
        }else if(newer){
          newer.source=source;newer.stored=journal(newer);
        }
        updateLocal(row);
      }else if(!conflicts.has(k)&&latest.get(k)===job){
        pendingWrites.set(k,job);job.retries=(job.retries||0)+1;
        showState(job,job.stored?'offline':'memory');
        if(job.retries<=3&&client())timers.set(k,setTimeout(()=>flushPending(k),[0,1500,4000,10000][job.retries]));
      }
      return row;
    }).finally(()=>{writeChains.delete(k);});
    writeChains.set(k,chain);return chain;
  }
  async function save(materialId,payload={},meta={}){
    const k=queueSave(materialId,payload,meta);return k?flushPending(k):null;
  }
  function resume(){
    audit()?.resume();
    const uid=profile()?.id;
    if(!mine(uid))return;
    const stored=[];
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);if(!key?.startsWith(prefix+uid+':'))continue;
        const j=JSON.parse(localStorage.getItem(key));
        if(j?.uid===uid&&j.materialId&&j.source&&j.payload&&j.token)stored.push({...j,storageKey:key});
      }
    }catch(_){}
    for(const j of stored.sort((a,b)=>b.at-a.at)){
      const k=keyOf(uid,j.materialId);
      if(latest.has(k)||!mine(uid))continue;
      latest.set(k,j);pendingWrites.set(k,j);
    }
    return flushAll();
  }
  function flushAll(){return Promise.all([...new Set([...pendingWrites.keys(),...writeChains.keys()])].map(flushPending))}
  async function refresh(mid){
    const db=client(),uid=profile()?.id,k=keyOf(uid,mid);
    if(!db||!mine(uid)||latest.has(k))return;
    const row=await Promise.race([fetchRow(db,uid,mid).catch(()=>null),new Promise(resolve=>setTimeout(()=>resolve(null),2300))]);
    if(!mine(uid)||latest.has(k))return;
    if(row&&row.user_id===uid&&row.material_id===mid&&Date.parse(row.updated_at)>=(Date.parse(rowFor(mid)?.updated_at)||0))updateLocal(row);
    pageSnapshots.delete(k);pendingNative.delete(k);sources.delete(k);
  }
  // Pedir el último estado al marco antes de quitarlo. El fin de sesión y el botón
  // Atrás usan el mismo canal. No se bloquea la salida si el recurso no responde.
  async function finishFrame(scope){
    const uid=profile()?.id;
    if(!mine(uid)||!scope?.querySelectorAll)return;
    const frames=[...scope.querySelectorAll('iframe[data-tribeca-progress-material]')];
    await Promise.all(frames.map(f=>new Promise(resolve=>{
      const token=stamp(),mid=f.dataset.tribecaProgressMaterial;
      let timer;
      function stop(){clearTimeout(timer);window.removeEventListener('message',received);resolve()}
      function received(e){
        if(e.source===f.contentWindow&&e.data?.type==='TRIBECA_FLUSHED_331'&&e.data.token===token&&e.data.owner===uid)stop();
      }
      window.addEventListener('message',received);
      timer=setTimeout(stop,260);
      try{f.contentWindow.postMessage({type:'TRIBECA_RESOURCE_PROGRESS_FLUSH',materialId:mid,token},'*')}catch(_){stop()}
    })));
    if(mine(uid)){flushAll();audit()?.flush()}
  }
  async function beforeLogout(){
    const uid=profile()?.id;if(!mine(uid))return true;
    await finishFrame(document.getElementById?.('ta267MaterialViewer'));
    for(const root of boundRoots.values())rootBindings.get(root)?.capture?.flush();
    await Promise.race([Promise.all([flushAll(),audit()?.flush()]),new Promise(resolve=>setTimeout(resolve,3000))]);
    if(!mine(uid))return false;
    const pending=[...latest.values()].some(j=>j.uid===uid)||audit()?.pending(uid);
    if(!pending)return true;
    return window.confirm('Quedan respuestas sin sincronizar. Si cierras la sesión se borrarán las copias de este navegador. ¿Cerrar igualmente?');
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushAll()});
  window.addEventListener('pagehide',()=>flushAll());
  window.addEventListener('online',()=>{for(const j of pendingWrites.values())j.retries=0;flushAll()});
  function fieldKey(el,index){
    const id=el.id ? 'id:'+el.id : '';
    const name=el.name ? 'name:'+el.name : '';
    const key=el.getAttribute?.('data-progress-key') ? 'data:'+el.getAttribute('data-progress-key') : '';
    return key || id || name || 'idx:'+index;
  }
  function captureDom(root){
    if(!root?.querySelectorAll) return {};
    const controls=[...root.querySelectorAll('input,textarea,select,[contenteditable="true"]')].map((el,index)=>{
      const type=String(el.type||el.tagName||'').toLowerCase();
      return {
        key:fieldKey(el,index),index,type,
        value:el.isContentEditable ? el.textContent : (type==='checkbox'||type==='radio' ? String(el.value??'') : String(el.value??'')),
        checked:type==='checkbox'||type==='radio' ? !!el.checked : undefined,
        selectedIndex:el.tagName==='SELECT' ? el.selectedIndex : undefined
      };
    });
    const details=[...root.querySelectorAll('details')].map((el,index)=>({index,open:!!el.open}));
    const schemaZones=[...root.querySelectorAll('[data-t133-zone]')].map(z=>({
      id:String(z.dataset.t133Zone||''),
      itemId:String(z.dataset.itemId||''),
      itemText:String(z.dataset.itemText||''),
      value:String(z.querySelector('input,textarea')?.value||''),
      classes:[...z.classList].filter(x=>/correct|wrong|empty|selected|used/i.test(x))
    }));
    const view=root.ownerDocument?.defaultView || window;
    const viewer=root.closest?.('.ta267-viewer-body');
    return {controls,details,schemaZones,scrollY:Number(viewer?viewer.scrollTop:view.scrollY||0),savedAt:new Date().toISOString()};
  }
  function restoreDom(root,saved){
    const dom=saved?.dom || saved?.bridge?.dom || saved;
    if(!root?.querySelectorAll || !dom || typeof dom!=='object') return;
    const controls=[...root.querySelectorAll('input,textarea,select,[contenteditable="true"]')];
    (dom.controls||[]).forEach(rec=>{
      let el=null;
      if(rec.key?.startsWith('id:')) el=root.querySelector('#'+CSS.escape(rec.key.slice(3)));
      if(!el && rec.key?.startsWith('data:')) el=root.querySelector('[data-progress-key="'+String(rec.key.slice(5)).replace(/"/g,'\\\"')+'"]');
      if(!el && rec.key?.startsWith('name:')){
        const same=controls.filter(x=>String(x.name||'')===rec.key.slice(5));
        el=same.find(x=>String(x.value??'')===String(rec.value??'')) || same[0] || null;
      }
      if(!el && Number.isInteger(rec.index)) el=controls[rec.index]||null;
      if(!el) return;
      const type=String(el.type||el.tagName||'').toLowerCase();
      if(type==='checkbox'||type==='radio') el.checked=!!rec.checked;
      else if(el.isContentEditable) el.textContent=rec.value??'';
      else if(el.tagName==='SELECT' && Number.isInteger(rec.selectedIndex)) el.selectedIndex=rec.selectedIndex;
      else el.value=rec.value??'';
    });
    (dom.details||[]).forEach(rec=>{ const el=root.querySelectorAll('details')[rec.index]; if(el) el.open=!!rec.open; });
    (dom.schemaZones||[]).forEach(rec=>{
      const zone=[...root.querySelectorAll('[data-t133-zone]')].find(z=>String(z.dataset.t133Zone||'')===String(rec.id||''));
      if(!zone) return;
      const input=zone.querySelector('input,textarea');
      if(input) input.value=rec.value||'';
      if(rec.itemId){
        zone.dataset.itemId=rec.itemId;
        zone.dataset.itemText=rec.itemText||'';
        if(!input) zone.innerHTML='<span>'+String(rec.itemText||'').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))+'</span>';
      }
      (rec.classes||[]).forEach(cls=>zone.classList.add(cls));
    });
    const used=new Set((dom.schemaZones||[]).map(z=>z.itemId).filter(Boolean));
    root.querySelectorAll('[data-t133-item]').forEach(btn=>btn.classList.toggle('is-used',used.has(String(btn.dataset.t133Item||''))));
    if(Number(dom.scrollY)>0){
      const view=root.closest?.('.ta267-viewer-body') || root.ownerDocument?.defaultView || window;
      setTimeout(()=>{ if(!root.isConnected)return; try{ view.scrollTo({top:Number(dom.scrollY),behavior:'auto'}); }catch(_e){ view.scrollTo(0,Number(dom.scrollY)); } },80);
    }
  }
  function progressPercent(root){
    const controls=[...root.querySelectorAll('input:not([type="hidden"]),textarea,select')].filter(x=>!x.disabled);
    if(!controls.length) return 0;
    let done=0;
    const radios=new Set();
    controls.forEach(el=>{
      const type=String(el.type||'').toLowerCase();
      if(type==='radio'){
        if(radios.has(el.name)) return;
        radios.add(el.name);
        if(root.querySelector('input[type="radio"][name="'+CSS.escape(el.name)+'"]:checked')) done++;
      } else if(type==='checkbox'){ if(el.checked) done++; }
      else if(String(el.value||'').trim()) done++;
    });
    const total=controls.filter(x=>String(x.type||'').toLowerCase()!=='radio').length + radios.size;
    return total ? Math.round((done/total)*100) : 0;
  }
  function bindRoot(root,materialId,kind='activity'){
    const uid=profile()?.id;
    if(!root||!materialId||!uid||profile()?.role==='teacher')return;
    const key=String(materialId),cacheKey=String(uid)+':'+key;
    if(root.dataset.tribecaProgressBound==='1')return;
    root.dataset.tribecaProgressBound='1';
    const old=boundRoots.get(key),oldBinding=old&&rootBindings.get(old);
    if(old?.isConnected&&oldBinding?.uid===uid)oldBinding.persist();
    oldBinding?.capture?.destroy();
    boundRoots.set(key,root);
    restoreDom(root,pendingNative.get(cacheKey)||getState(key));
    const active=()=>root.isConnected&&boundRoots.get(key)===root&&profile()?.id===uid;
    const snapshot=()=>({kind,dom:captureDom(root)});
    const persist=()=>{if(!active())return;const payload=snapshot();pendingNative.set(cacheKey,payload);queueSave(key,payload,{progressPercent:progressPercent(root)});};
    root.addEventListener('input',persist,true);
    root.addEventListener('change',persist,true);
    root.addEventListener('click',()=>setTimeout(persist,0),true);
    const mo=new MutationObserver(persist);
    mo.observe(root,{subtree:true,attributes:true,attributeFilter:['class','hidden','open','aria-pressed','aria-selected','aria-expanded']});
    const capture=audit()?.bind(root,key,getState(key));
    rootBindings.set(root,{uid,kind,persist,active,snapshot,observer:mo,capture});
  }
  // One pagehide handler: detached or superseded forms must never overwrite active progress.
  window.addEventListener('pagehide',()=>{
    for(const [key,root] of boundRoots){const binding=rootBindings.get(root);if(binding?.active()){try{binding.capture?.flush();audit()?.flush();save(key,binding.snapshot(),{progressPercent:progressPercent(root)}).catch(()=>{});}catch(e){}}}
  });
  function flushWithin(scope){
    for(const [key,root] of boundRoots){
      if(!scope?.contains(root))continue;
      const binding=rootBindings.get(root);
      if(binding?.active())binding.persist();
      binding?.capture?.destroy();binding?.observer.disconnect();
      boundRoots.delete(key);
    }
    flushAll();audit()?.flush();
  }
  async function markCompleted(materialId){
    const key=String(materialId||'');
    if(!key) return;
    const root=boundRoots.get(key);
    const current=latest.get(keyOf(profile()?.id,key))?.payload||rowFor(key)?.state||{};
    const payload=root&&rootBindings.get(root)?.active()?{...current,dom:captureDom(root)}:current;
    // Finalizar o entregar no convierte la navegación ni los ejercicios pendientes en 100 %.
    await save(key,payload,{completed:true,verifiedBy:'exam',progressPercent:rowFor(key)?.progress_percent??0});
  }

  function childBridgeSource(materialId,initialState,userId){
    const initial=initialState?.bridge || {};
    const mid=JSON.stringify(String(materialId||''));
    const uid=JSON.stringify(String(userId||''));
    const init=JSON.stringify(initial);
    return `(function(){
'use strict';
var MID=${mid}, UID=${uid}, INITIAL=${init}||{}, timer=null, explicit=null, tracked=new Set(Object.keys((INITIAL.storage)||{}));
var prefix='tribeca-resource:'+UID+':'+MID+':';
try{
  var ls=window.localStorage, proto=Object.getPrototypeOf(ls);
  var nativeGet=proto.getItem, nativeSet=proto.setItem, nativeRemove=proto.removeItem, nativeClear=proto.clear, nativeKey=proto.key;
  Object.entries(INITIAL.storage||{}).forEach(function(pair){nativeSet.call(ls,prefix+pair[0],String(pair[1]));});
  proto.getItem=function(k){if(this===ls){tracked.add(String(k));return nativeGet.call(this,prefix+String(k));}return nativeGet.call(this,k);};
  proto.setItem=function(k,v){if(this===ls){tracked.add(String(k));nativeSet.call(this,prefix+String(k),String(v));schedule();return;}return nativeSet.call(this,k,v);};
  proto.removeItem=function(k){if(this===ls){tracked.add(String(k));nativeRemove.call(this,prefix+String(k));schedule();return;}return nativeRemove.call(this,k);};
  proto.clear=function(){if(this===ls){var keys=[];for(var i=0;i<this.length;i++){var k=nativeKey.call(this,i);if(k&&k.indexOf(prefix)===0)keys.push(k);}keys.forEach(function(k){nativeRemove.call(ls,k);});tracked.clear();schedule();return;}return nativeClear.call(this);};
}catch(e){
  // Opaque iframe: keep activity storage separate from the aula session.
  var memory=Object.assign(Object.create(null),INITIAL.storage||{});
  var isolated={getItem:function(k){tracked.add(String(k));return Object.prototype.hasOwnProperty.call(memory,String(k))?memory[String(k)]:null;},setItem:function(k,v){tracked.add(String(k));memory[String(k)]=String(v);schedule();},removeItem:function(k){delete memory[String(k)];schedule();},clear:function(){memory=Object.create(null);tracked.clear();schedule();},key:function(i){return Object.keys(memory)[i]||null;}};
  Object.defineProperty(isolated,'length',{get:function(){return Object.keys(memory).length;}});
  Object.defineProperty(window,'localStorage',{configurable:true,value:isolated});
}
function controls(){
 return Array.prototype.map.call(document.querySelectorAll('input,textarea,select,[contenteditable="true"]'),function(el,i){
  var type=String(el.type||el.tagName||'').toLowerCase();
  return {index:i,id:el.id||'',name:el.name||'',type:type,value:el.isContentEditable?el.textContent:String(el.value==null?'':el.value),checked:(type==='checkbox'||type==='radio')?!!el.checked:null,selectedIndex:el.tagName==='SELECT'?el.selectedIndex:null};
 });
}
function storage(){var out={};try{tracked.forEach(function(k){var v=localStorage.getItem(k);if(v!==null)out[k]=v;});}catch(e){}return out;}
window.TribecaResourceState={load:function(){return INITIAL.activity||null;},save:function(payload,percent){explicit={payload:payload,percent:Math.max(0,Math.min(100,Number(percent)||0))};send();}};
// Los recursos nuevos pueden comunicar cada comprobación sin sustituir el estado recuperable.
window.TribecaResourceState.recordAttempt=function(event){
 if(!event||typeof event!=='object')return;
 try{parent.postMessage({type:'TA320_ATTEMPT',materialId:MID,
  key:String(event.key||''),status:String(event.status||''),help:event.help===true,
  answer:event.answer==null?null:String(event.answer),expected:event.expected==null?null:String(event.expected),
  question:event.question==null?null:String(event.question),source:String(event.source||'resource'),
  version:event.version==null?null:String(event.version)},'*');}catch(e){}
};
window.TribecaResourceState.currentActivity=function(){return explicit?explicit.payload:INITIAL.activity||null;};
${audit()?.source(materialId)||''}
function collect(){
 return {activity:explicit?explicit.payload:INITIAL.activity||null,activityPercent:explicit?explicit.percent:INITIAL.activityPercent||0,dom:{controls:controls(),details:Array.prototype.map.call(document.querySelectorAll('details'),function(d,i){return {index:i,open:!!d.open};}),scrollY:Number(window.scrollY||0)},storage:storage(),hash:location.hash||'',savedAt:new Date().toISOString()};
}
function restore(){
 if(INITIAL.activity)return;
 var dom=INITIAL.dom||{}, all=document.querySelectorAll('input,textarea,select,[contenteditable="true"]');
 (dom.controls||[]).forEach(function(r){var el=null;if(r.id)el=document.getElementById(r.id);if(!el&&r.name){var same=document.getElementsByName(r.name);for(var i=0;i<same.length;i++){if(String(same[i].value||'')===String(r.value||'')){el=same[i];break;}}el=el||same[0];}el=el||all[r.index];if(!el)return;var t=String(el.type||el.tagName||'').toLowerCase();if(t==='checkbox'||t==='radio')el.checked=!!r.checked;else if(el.isContentEditable)el.textContent=r.value||'';else if(el.tagName==='SELECT'&&Number.isInteger(r.selectedIndex))el.selectedIndex=r.selectedIndex;else el.value=r.value||'';});
 (dom.details||[]).forEach(function(r){var d=document.querySelectorAll('details')[r.index];if(d)d.open=!!r.open;});
 if(INITIAL.hash){try{history.replaceState(null,'',INITIAL.hash);}catch(e){}}
 if(Number(dom.scrollY)>0)setTimeout(function(){window.scrollTo(0,Number(dom.scrollY));},120);
}
function send(){try{parent.postMessage({type:'TRIBECA_RESOURCE_PROGRESS_SAVE',materialId:MID,owner:UID,state:collect()},'*');}catch(e){}}
function schedule(){clearTimeout(timer);timer=setTimeout(send,70);}
window.addEventListener('message',function(e){if(e.source===parent&&e.data?.type==='TRIBECA_RESOURCE_PROGRESS_FLUSH'&&String(e.data.materialId)===MID){clearTimeout(timer);send();if(e.data.token)setTimeout(function(){try{parent.postMessage({type:'TRIBECA_FLUSHED_331',owner:UID,token:e.data.token},'*')}catch(_){}},0);}});
document.addEventListener('visibilitychange',function(){if(document.hidden){clearTimeout(timer);send();}});
document.addEventListener('input',schedule,true);document.addEventListener('change',schedule,true);document.addEventListener('click',function(){setTimeout(schedule,0);},true);
window.addEventListener('pagehide',send);window.addEventListener('beforeunload',send);
document.addEventListener('DOMContentLoaded',function(){restore();});
try{new MutationObserver(schedule).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class','hidden','open','aria-pressed','aria-selected','aria-expanded']});}catch(e){}
})();`;
  }
  // v287: presentation-only responsive guard, independent of login and progress.
  function responsiveResourceHtmlV287(html){
    const raw=String(html||'');
    if(!raw.trim() || raw.includes('id="tribeca-responsive-resource-v287"')) return raw;
    const style="<style id=\"tribeca-responsive-resource-v287\">@media screen {\nhtml{max-width:100%}\nbody{max-width:100%;min-width:0}\nbody > :where(main,section,article,.app,.wrap,.wrapper,.container,.content,#app,#root){box-sizing:border-box;min-width:0;max-width:100%}\n:where(img,video,iframe){max-width:100%;box-sizing:border-box}\n:where(input:not([type=checkbox]):not([type=radio]),select,textarea,fieldset){min-width:0;max-width:100%;box-sizing:border-box}\n:where(h1,h2,h3,h4,h5,p,li,label,figcaption,td,th,button,a){overflow-wrap:anywhere}\n:where(pre){white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%}\n:where(.toolbar,.controls,.actions,.tabnav,.tabs,.button-row,.btn-row,.pagination,.lesson-head,.practice-head){min-width:0;max-width:100%;flex-wrap:wrap}\n@media(max-width:720px){\n  :where(.toolbar,.controls,.actions,.tabnav,.tabs,.button-row,.btn-row,.pagination) > :where(button,a,select){min-width:0;max-width:100%;white-space:normal}\n  :where(.tabnav,.tabs) {width:auto}\n}\n}</style>";
    const viewport=/<meta\b[^>]*\bname\s*=\s*["']?viewport\b/i.test(raw)?'':'<meta name="viewport" content="width=device-width, initial-scale=1">';
    if(/<\/head\s*>/i.test(raw)) return raw.replace(/<\/head\s*>/i,m=>viewport+style+m);
    if(/<head\b[^>]*>/i.test(raw)) return raw.replace(/<head\b[^>]*>/i,m=>m+viewport+style);
    if(/<html\b[^>]*>/i.test(raw)) return raw.replace(/<html\b[^>]*>/i,m=>m+'<head>'+viewport+style+'</head>');
    return '<!doctype html><html><head><meta charset="utf-8">'+viewport+style+'</head><body>'+raw+'</body></html>';
  }
  function injectBridgeIntoHtml(html,materialId,pageKey=''){
    let raw=responsiveResourceHtmlV287(html);
    // Mecanismos. El tercer argumento de map es la lista, no el número de apartado.
    if(raw.includes('function qHTML(q,j,i=state.index)')&&raw.includes('figure(q,D.sections[i])')){
      raw=raw.replace('s.questions.map(qHTML)', 's.questions.map((q,j)=>qHTML(q,j,state.index))');
    }
    // No ocultar las tarjetas de otra ronda si ya se cambió de actividad.
    if(raw.includes('function flipMem(i)')&&raw.includes('Starter Circus')){
      raw=raw.replace('setTimeout(()=>{[a,c].forEach(idx=>','setTimeout(()=>{if(state.memory!==m||state.active!=="memory")return;[a,c].forEach(idx=>');
    }
    const p=profile();
    if(!mine(p?.id)||!materialId)return raw;
    const key=p.id+':'+String(materialId);
    const snapshot=pageSnapshots.get(key);
    const saved=snapshot?.bridge?.activity?.studyBook329&&!pendingWrites.has(key)&&!writeChains.has(key)
      ? getState(materialId) : snapshot || getState(materialId);
    const initial=pageKey ? {bridge:saved.pages?.[pageKey] || {}} : saved;
    const script='<script>'+childBridgeSource(materialId,initial,p.id).replace(/<\/script/gi,'<\\/script')+'</script>';
    if(/<head[^>]*>/i.test(raw)) return raw.replace(/<head[^>]*>/i,m=>m+script);
    if(/<html[^>]*>/i.test(raw)) return raw.replace(/<html[^>]*>/i,m=>m+'<head>'+script+'</head>');
    return '<!doctype html><html><head><meta charset="utf-8">'+script+'</head><body>'+raw+'</body></html>';
  }
  window.addEventListener('message',ev=>{
    const d=ev.data||{};
    if(d.type!=='TRIBECA_RESOURCE_PROGRESS_SAVE'||!d.materialId||!mine(profile()?.id)||(d.owner&&d.owner!==profile().id))return;
    const frames=[...document.querySelectorAll('iframe[data-tribeca-progress-material]')];
    const matched=frames.find(f=>String(f.dataset.tribecaProgressMaterial||'')===String(d.materialId) && f.contentWindow===ev.source);
    if(!matched) return;
    const pct=d.state?.activity&&Number.isFinite(d.state.activityPercent)?d.state.activityPercent:0;
    if(matched.hasAttribute('data-tribeca-progress-page')){
      const key=String(d.materialId), page=matched.dataset.tribecaProgressPage;
      const snapshotKey=profile().id+':'+key;
      const previous=pageSnapshots.get(snapshotKey) || getState(key);
      const payload=page ? {...previous,kind:'embedded',pages:{...previous.pages,[page]:d.state}} : {...previous,kind:'embedded',bridge:d.state};
      pageSnapshots.set(snapshotKey,payload);
      queueSave(key,payload,{progressPercent:pct});
    }else {const payload={kind:'embedded',bridge:d.state};pageSnapshots.set(profile().id+':'+String(d.materialId),payload);queueSave(d.materialId,payload,{progressPercent:pct,completed:pct===100&&d.state.activity?.studyBook329===true&&d.state.activity?.submitted===true});}
  });

  window.TribecaProgress={rowFor,getState,save,queueSave,bindRoot,markCompleted,injectBridgeIntoHtml,flushWithin,flushAll,refresh,attach,resume,status,beforeLogout,finishFrame};
})();
