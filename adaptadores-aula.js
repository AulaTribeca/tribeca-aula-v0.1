/* Adaptadores por tipo de actividad. Solo el visor del alumno inyecta la familia correspondiente. */
(()=>{
"use strict";
/* Cuadernos de cálculo con corrección por apartado, teclado propio y modo papel. */
function adaptCalculo(root,emit,opts={}){
 const area='section.q[id^=q],section.item[id^=item]';
 const button='[data-solution],[data-reveal]';
 if(!root.querySelector('#app')||!root.querySelector('section.q [data-reveal],section.item [data-reveal],section.item [data-solution]'))return null;
 const handlers=[], dirty=new Map(), history=new Map(), groupHelp=new Set();
 const read=()=>{const x=window.TribecaResourceState?.currentActivity?.()||opts.initial||{};return x.mathExpansionV13||x};
 const layout=q=>q.querySelector(button)?.dataset;
 const content=node=>{
  if(!node)return '';
  const c=node.cloneNode(true);
  for(const x of c.querySelectorAll('button,style,script,input,select,.sr,[hidden]'))x.remove();
  for(const f of [...c.querySelectorAll('math mfrac,math msup,math msub,math msqrt,math mroot')].reverse()){
   const [a,b]=Array.from(f.children,z=>z.textContent);
   const term=v=>/^[−+-]?[0-9a-z]+$/i.test(v)?v:'('+v+')';
   f.replaceWith(({mfrac:term(a)+'/'+term(b),msup:term(a)+'^'+term(b),msub:a+'_'+term(b),msqrt:'√('+f.textContent+')',mroot:'raíz '+b+' de ('+a+')'})[f.localName]||f.textContent)
  }
  for(const f of c.querySelectorAll('.frac,.fraction,.fr,.mfrac,.vfrac,.tribeca-inline-frac,.inline-frac,.math-frac,.mini-frac,.stacked-frac,math mfrac'))if(f.children.length===2)f.replaceWith(f.children[0].textContent+'/'+f.children[1].textContent);
  for(const e of c.querySelectorAll('sup'))e.replaceWith('^('+e.textContent+')');
  for(const e of c.querySelectorAll('img,svg'))e.replaceWith(e.getAttribute('aria-label')||e.getAttribute('alt')||e.textContent);
  for(const e of c.querySelectorAll('br,li,p,div,h3,h4'))e.after('\n');
  return c.textContent.trim().replace(/\n{3,}/g,'\n\n')
 };
 function get(q){
  if(!q)return;
  const d=layout(q), key=d?.solution||d?.reveal;if(!key)return;
  const st=read(), editor=q.querySelector('input[id^=a]'),group=key.split(/[:-]/)[0];
  const parent=q.parentElement?.closest('section,article,.group');
  const label=content(parent?.querySelector('h2,h3,.enun,.instruction'));
  const question=[label,...Array.from(q.children).slice(0,3).filter(e=>e.matches('b,.question,.formula:not([id]),.expression,.math-result')).map(content)].filter(Boolean).join('\n')||key;
  const paper=!editor;
  const answer=paper?null:editor.value;
  let h=history.get(key);
  if(!h){
   h={checked:st.first?.[key]?.answer,assisted:!!(st.assisted?.[key]||st.open?.[key]||st.opened?.[key]||st.marks?.[key]),n:(st.tries||[]).filter?.(r=>r?.[0]===key)?.length||0};
   history.set(key,h)
  }
  return {key,question,answer,group,paper,h,id:q.id}
 }
 function report(x,kind,fields={}){
  if(!x)return;
  const {h,key,question,answer,paper,group}=x;
  const aided=h.assisted||groupHelp.has(group);
  const check=kind==='check'||kind==='review';
  if(kind==='draft'&&h.last===answer)return;
  const previous=check?h.before??h.checked??(h.last!==answer?h.last:undefined):h.last;
  emit({key,kind,question,answer,previous,assisted:aided||kind==='hint'||kind==='solution',
    version:opts.version,source:'cuaderno-calculo',mode:paper?'Papel · solo autoevaluación':'Digital',...fields});
  h.last=answer;
  if(kind==='hint'||kind==='solution'){h.before=answer;h.assisted=true}
  if(check){h.before=undefined;h.checked=answer;h.assisted=true;h.n++}
 }
 function cancel(x){const p=dirty.get(x.key);if(p)clearTimeout(p.timer);dirty.delete(x.key)}
 function draft(x){cancel(x);report(x,'draft')}
 function flush(){for(const p of [...dirty.values()])draft(p.x)}
 function on(type,fn){const run=e=>{if(e.isTrusted)try{fn(e)}catch{}};root.addEventListener(type,run,true);handlers.push(()=>root.removeEventListener(type,run,true))}
 function idle(e){
  const q=e.target.closest(area);if(!q||!e.target.matches('input[id^=a]'))return;
  const x=get(q);if(!x||x.paper)return;
  if(e.type==='focusout'&&!dirty.has(x.key))return;
  cancel(x);dirty.set(x.key,{x,timer:setTimeout(()=>draft(x),e.type==='input'?1900:130)})
 }
 on('input',idle);on('focusout',idle);
 function run(e){
  const b=e.target.closest?.('button,summary,input[id^=a]');if(!b)return;
  const q=b.closest(area);
  if(b.matches('summary')){
   const el=b.parentElement;
   if(el.open||!/(pista|procedimiento|procedemento|guía para resolver|pista de cálculo|repasa|ayuda|axuda)/i.test(b.innerText))return;
   const owner=el.closest('article,section,.group')||el.parentElement;
   const items=[...owner.querySelectorAll(area)].map(get).filter(Boolean);
   if(!items.length)return;
   setTimeout(()=>{
    if(!el.open)return;
    const help=el.innerText;
    for(const x of items){cancel(x);groupHelp.add(x.group);report(x,'hint',{help})}
   },0);
   return
  }
  if(b.id==='reset'||b.id==='restart'){
   flush();const old=[...root.querySelectorAll(area)].map(get).filter(x=>x&&(x.answer||x.h.assisted||x.h.n));const prior=read();
   setTimeout(()=>{if(prior===read()||!old.length)return;for(const x of old)report(x,'reset',{previous:x.answer,answer:''});history.clear();groupHelp.clear()},0);return
  }
  if(!q){flush();return}
  const x=get(q);if(!x)return;
  const d=b.dataset;
  if(d.k!==undefined||d.key!==undefined){
    setTimeout(()=>{const n=get(root.getElementById(x.id));if(n&&n.answer!==x.answer)idle({target:q.querySelector('input[id^=a]'),type:'input'})},0);return
  }
  const action=b.matches(button)?'solution':d.hint!==undefined?'hint':b.matches('[data-mark],[data-paper],[data-paper-ok],[data-paper-no]')?'review':b.matches('[data-check]')||e.type==='keydown'?'check':null;
  if(!action)return;
  cancel(x);
  const old=!!q.querySelector('.solution');
  const selection=action==='review'?b.innerText:'';
  setTimeout(()=>{
    const next=root.getElementById(x.id)||q;
    if(action==='solution'){
     const help=content(next.querySelector('.solution'));if(!old&&help)report(x,'solution',{help});
     else if(x.answer!==x.h.last&&!x.paper)report(x,'draft');
     return
    }
    const feedback=next.querySelector('.feedback,[role=status]')?.innerText||'';
    if(action==='hint'){if(feedback)report(x,'hint',{help:feedback});return}
    const status=read().marks?.[x.key]||((next.querySelector('.feedback')?.matches('.ok,.good'))?'ok':next.querySelector('.feedback.bad')?'wrong':'');
    if(action==='check'&&!String(x.answer||'').trim()){if(feedback)report(x,'feedback',{feedback});return}
    report(x,action,{feedback,status:status||'Revisión',attempt:x.h.n+1,...(selection?{selection}:{})})
  },0)
 }
 on('click',run);
 on('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input[data-input],input[data-answer]'))run(e)});
 return {managed:true,flush,destroy(){flush();handlers.forEach(fn=>fn())},attempt(){}}
}

/* Cadernos de Arte, laboratorio visual e Fíos da arte. Só se escoitan os controis propios destas edicións. */
function adaptArte(root,emit,opts={}){
 const one=(s,r=root)=>r?.querySelector(s),all=(s,r=root)=>r?[...r.querySelectorAll(s)]:[];
 const doc=root.ownerDocument||root,id=k=>doc.getElementById(k);
 const book=!!(one('main#root #sec0')&&one('dialog#sheet')&&one('dialog#pop #info')&&one('.bar [data-cmd=pad]'));
 const lab=!!(one('article[data-route] section.study .check[data-key]')&&one('article[data-route] details.guide')&&one('article .review input'));
 const threads=one('h1')?.textContent.trim()==='Fíos da arte'&&one('article .continue')&&one('article #draft0');
 if(!book&&!lab&&!threads)return null;
 const ctrl=new AbortController(),initial=opts.initial||{},seen=new Map(),pending=new Map(),armed=new WeakMap(),feedback=new Map(),original=new WeakMap();
 const text=x=>x?.innerText?.trim()||'',visible=x=>x&&x.getClientRects().length&&!x.closest('[hidden]'),shown=x=>visible(x)?text(x):'';
 const join=(...s)=>s.filter(Boolean).join('\n'),scope=x=>x?.closest('section[id^=sec],article[data-route],#sheet')||x?.closest('article');
 const version=String(opts.version||initial.version||'arte-336');
 const listen=(t,f,cap=false)=>root.addEventListener(t,f,{capture:cap,signal:ctrl.signal});
 const keyOf=x=>x?.dataset.txt||x?.id||'';
 const qtitle=x=>text(x?.closest('label')?.querySelector('strong'))||text(x?.previousElementSibling);
 const edit=x=>!!x?.matches?.(book?'#root textarea[data-txt]':'article textarea[id^=draft]');
 const piece=k=>{try{return G?.names?.[k]?.filter(Boolean).join(' · ')||''}catch{return ''}};
 function name(s,k){
  if(!s)return doc.title;
  if(!book)return text(one('h2',s));
  const pairs=all('[data-pair]',s);
  if(pairs.length&&k!=='parella')return join(text(one('h2',s)),pairs.map(x=>x.selectedOptions[0]?.label).join(' / '));
  let tag=one('.fullhead h2',s);
  if(tag)return text(tag);
  const study=id('t'+k)?.closest('[id^=panel]');
  const op=study&&one('[data-cmd=option][data-id="'+study.id.slice(5)+'"]',s)?.parentElement;
  const pic=one('img[data-img]',op||s);
  let title=piece(pic?.dataset.img);
  if(op&&one('h3',op))title=text(one('h3',op));
  return [text(one('h2',s))||text(one('h1',s)),title||pic?.alt].filter(Boolean).join(' · ')||doc.title;
 }
 function init(k,prev,el){
  if(seen.has(k))return seen.get(k);
  const route=initial.work?.[scope(el)?.dataset.route];
  const saved=book?(initial.txt?.[k]??initial.orig?.[k]):lab?(k.startsWith('lab-')?route?.choice:route?.text):initial.answers?.[k.slice(5)];
  const misses=initial.test?.[k];
  const count=misses?(misses.miss||[]).length+(misses.pass?1:0):initial.show?.[k]?1:lab&&k.startsWith('lab-')?(route?.answers||[]).length:0;
  let it={last:prev??saved??'',checks:count,help:!!(route?.help||initial.open?.[k]),prior:!!count,previousReview:initial.show?.[k]?initial.orig?.[k]:undefined};
  seen.set(k,it);return it;
 }
 function add(kind,k,question,answer,el,extra={}){
  if(!k)return;
  const pair=all('[data-pair]',scope(el));
  if(pair.length&&k!=='parella')k+='@'+pair.map(x=>x.value).join('-');
  const it=init(k,undefined,el),aid=kind==='hint'||kind==='solution',checked=kind==='review'||kind==='check';
  if(kind==='draft'&&it.last===answer)return;
  if(checked)it.checks++;
  const variant=name(scope(el),k),nb=Math.max(1,it.checks+(checked||kind==='selection'&&extra.criteria?0:1));
  const evidence={kind,key:'arte:'+k,version,source:'arte',question:join(variant,question),answer,
   previous:checked?(it.before??it.previousReview??it.last):it.last,variant,attempt:nb,assisted:aid||it.prior||it.help,...extra};
  if(aid){it.help=true;it.before=answer}
  if(checked){it.previousReview=answer;delete it.before;it.prior=true}
  if(kind==='selection'&&extra.status==='Autoevaluación')it.prior=true;
  if(kind==='feedback')it.prior=true;
  it.last=answer;emit(evidence);
 }
 function question(x){
  const k=keyOf(x),s=scope(x);
  if(threads)return join(text(one('aside',s)),text(one('section',s)),text(one('p',s)),qtitle(x));
  if(lab)return join(text(one('.lead',s)),qtitle(x));
  const first=one('[data-pair]',s);
  const extra=first?pairNames(s).map(i=>i.opción).join(' / '):'';
  const trigger=x?.closest('[id^=panel]')?text(one('h2+p',s)):'';
  const parent=x?.closest('details')?.closest('.study');
  const lead=parent?id('t'+one('[data-cmd=review]',parent)?.dataset.id):null;
  return join(trigger,extra,lead&&keyOf(lead)!==k?qtitle(lead):'',qtitle(x));
 }
 const option=x=>({valor:x.value,opción:x.selectedOptions[0]?.label||''});
 const pairNames=s=>all('[data-pair]',s).map(option);
 const checks=r=>all('label.check, label.review',r).map(l=>(one('input',l).checked?'☑ ':'☐ ')+text(l));
 function coach(k){return shown(id('state'+k))}
 function auto(k,x){
  const f=coach(k);
  if(!f||feedback.get(k)===f)return;
  feedback.set(k,f);clear(x);
  add('feedback',k,question(x),x.value,x,{feedback:f,status:'Orientación durante la escritura'});
 }
 function clear(x){clearTimeout(pending.get(x));pending.delete(x)}
 function draft(x){
  if(!pending.has(x))return;
  clear(x);const k=keyOf(x),s=scope(x);
  const note=book?shown(id('cnt'+k)):'';
  add('draft',k,question(x),x.value,x,note?.includes('Reduce')?{feedback:note}:{});
 }
 const flush=()=>{for(const x of [...pending.keys()])draft(x)};
 const region=x=>x?.closest('.study')?.querySelector('[data-cmd=review]')?.dataset.id;
 const chooseText=x=>{
  const k=region(x);
  if(k)return id('t'+k);
  const s=scope(x);
  if(!s)return null;
  if(!book)return one('textarea',s);
  const ch=one('[data-cmd=answer]',x);
  if(ch)return id('tid'+ch.dataset.id.split('_')[0].slice(1))||one('textarea[data-txt]',s);
  return all('textarea[data-txt]',s).find(t=>visible(t))||one('textarea[data-txt]',s);
 };
 function radio(a){return one('input[type=radio]:checked',a)?.value||''}
 function radioEvent(a,kind,extra={}){
  const el=one('input:checked[type=radio]',a),v=el?.value||'';
  add(kind,'lab-'+a.dataset.route,text(one('legend',a)),v,a,{selection:el?{valor:v,opción:text(el.closest('label'))}:[],...extra});
 }
 const pointState=f=>all('b',f).map(e=>({marca:e.textContent,x:e.style.left,y:e.style.top}));
 let active=null,lex=null,trace=null;
 for(const x of all(book?'#root textarea[data-txt]':'article textarea[id^=draft]'))init(keyOf(x),x.value,x);
 for(const a of all('article[data-route]'))init('lab-'+a.dataset.route,radio(a),a);
 for(const f of all('[data-point]'))init('marca-'+f.dataset.point,pointState(f),f);
 if(one('[data-pair]'))init('parella',pairNames(scope(one('[data-pair]'))),one('[data-pair]'));
 for(const b of all('[data-cmd=option][aria-pressed=true]')){
  const w=b.dataset.id;
  init('opcion-'+w.slice(0,2),join(text(b),text(one('h3',b.parentNode)),one('img',b.parentNode)?.alt),b);
 }
 for(const x of all('[data-check],.review input[type=checkbox]'))original.set(x,x.checked);
 const reviewing=new Set();
 const mo=new MutationObserver(changes=>{
  for(const key of new Set(changes.map(r=>r.target.id?.replace(/^state/,'')))){
   const x=id('t'+key);if(x&&seen.has(key)&&!reviewing.has(key))auto(key,x)
  }
 });
 for(const x of all('.coach [id^=state]')){
  feedback.set(x.id.slice(5),shown(x));mo.observe(x,{childList:true});
 }
 listen('focusin',e=>{const x=e.target;
  if(edit(x)){active=x;init(keyOf(x),x.value,x)}
  if(x.matches?.('[data-sentence],[data-pair],[data-mount327] select'))original.set(x,option(x));
 },true);
 listen('input',e=>{
  const x=e.target;if(!edit(x))return;
  active=x;clear(x);pending.set(x,setTimeout(()=>draft(x),1500));
 });
 listen('focusout',e=>{if(edit(e.target))draft(e.target)},true);
 listen('change',e=>{
  const x=e.target,a=scope(x);
  if(lab&&x.matches('article input[type=radio]'))radioEvent(a,'selection');
  if(lab&&x.matches('article label.review input')){
   const el=one('textarea',a);
   add('selection',keyOf(el),question(el),el.value,el,{criteria:checks(a),selection:checks(a)[0],status:'Autoevaluación'});
  }
  if(!book)return;
  if(x.matches('[data-check]')){
   const k=x.dataset.check.split('.')[0],el=id('t'+k),r=id('r'+k),label=text(x.closest('label'));
   if(!el)return;
   add('selection',k,question(el),el.value,el,{selection:{criterio:label,antes:!!original.get(x),ahora:x.checked},criteria:checks(r),status:'Autoevaluación'});
   original.set(x,x.checked);
  }
  if(x.matches('[data-sentence]')&&trace){
   const el=id('t'+trace),before=original.get(x),value=option(x);
   add('selection',trace,question(el),el.value,el,{selection:{frase:text(one('p',x.closest('.sentence'))),antes:before,ahora:value},feedback:text(id('sug')),status:'Revisión de la función de la frase'});
   original.set(x,value);
  }
  if(x.matches('[data-pair]')){
   add('selection','parella','Escolle dúas obras para comparalas',pairNames(a),x,{selection:option(x),feedback:text(id('compare'))});
   original.set(x,option(x));
  }
  if(x.matches('[data-mount327] select')){
   const k=x.closest('[data-pair327]').dataset.pair327,box=x.closest('[data-mount327]');
   add('selection','parella-'+k,text(one('p',box)),option(x),x,{selection:all('figcaption',box).map(text),previous:original.get(x)});
   original.set(x,option(x));
  }
 });
 function showHelp(x,kind,content,label){
  if(!content)return;
  if(x&&edit(x)&&x.isConnected&&scope(x)&&!scope(x).hidden){
   const k=keyOf(x);
   add(kind,k,question(x),x.value,x,{help:content,status:label});
   return;
  }
  const s=scope(x),k=one('[data-cmd=star]',s)?.dataset.id||s?.id||'sala';
  add(kind,'guia-'+k,label,'',x,{help:content,status:label});
 }
 listen('click',e=>{
  const x=e.target;if(!x.closest)return;
  const d=x.closest('summary')?.parentElement;
  if(d?.tagName==='DETAILS'&&!d.open){
   const ctx=chooseText(d)||(!scope(d)&&active);
   armed.set(d,ctx||d);
  }
  if(!book)return;
  const f=x.closest('[data-point]');
  if(f?.classList.contains('mark'))original.set(f,pointState(f));
  const b=x.closest('button');
  if(b?.matches('[data-cmd=review],[data-cmd=paper]'))reviewing.add(b.dataset.id);
  if(b?.dataset.cmd==='word'||b?.dataset.cmd==='dict')lex=chooseText(b)||(b.closest('#pop')&&lex)||active||b;
 },true);
 listen('toggle',e=>{
  const d=e.target;
  if(!d.open||d.tagName!=='DETAILS'||!armed.has(d)||!d.isConnected)return;
  const target=armed.get(d);armed.delete(d);
  const label=text(one('summary',d));
  const content=d.hasAttribute('data-pair327')?join(label,one('select',d)?.selectedOptions[0]?.label,...all('figcaption',d).map(text),text(one('[data-mount327] > p',d))):text(d);
  const model=d.matches('.model')||/^(Contrastar|Ver unha posible resposta|Un exemplo de relación)/i.test(label);
  if(lab&&d.matches('.guide'))radioEvent(scope(d),'hint',{help:content,status:label});
  if(d.id.startsWith('diag')&&edit(target))feedback.set(keyOf(target),coach(keyOf(target)));
  if(d.hasAttribute('data-pair327')){
   const v=one('select',d);
   if(v)original.set(v,option(v));
  }
  showHelp(target,model?'solution':'hint',content,label);
 },true);
 listen('click',e=>{
  const b=e.target.closest?.('button'),f=e.target.closest?.('[data-point]'),a=scope(b||f);
  if(lab&&b?.matches('.check')){
   const ch=radio(a),ok=ch===b.dataset.key;
   radioEvent(a,ch?'check':'feedback',{feedback:text(one('.feedback',a)),status:!ch?'Falta la elección':ok?'ok':'wrong'});return;
  }
  if(!book)return;
  if(f&&original.has(f)){
   const k=f.dataset.point;
   add('selection','marca-'+k,'Marcar un detalle na lámina',pointState(f),f,{previous:original.get(f),feedback:text(id('msg'+k)),selection:'Marcar detalle'});
   original.delete(f);
  }
  if(!b)return;
  const cmd=b.dataset.cmd,k=b.dataset.id;
  if(cmd==='review'||cmd==='paper'){
   reviewing.delete(k);
   const el=id('t'+k),r=id('r'+k),msg=shown(id('err'+k));
   if(!el)return;
   clear(el);
   const live=coach(k);
   feedback.set(k,live);
   const content=join(msg,live,msg?'':shown(r));
   add(msg?'feedback':'review',k,question(el),el.value,el,{
    status:msg?'Completa la respuesta':cmd==='paper'?'Revisión en papel':'Revisión de la respuesta',
    mode:cmd==='paper'?'Papel':'Escritura',feedback:content,criteria:msg?undefined:checks(r)});
  }
  if(cmd==='trace'){
   trace=k;const el=id('t'+k);
   for(const v of all('[data-sentence]'))original.set(v,option(v));
   if(el)add('hint',k,question(el),el.value,el,{help:join(text(one('#info h2')),text(one('#info h2+p')),text(id('sug'))),status:text(b)});
  }
  if(cmd==='answer'){
   const name=k.split('_')[0],panel=id('q'+name);
   if(!panel||!(b.matches('.good,.bad')))return;
   const opts=all('button.choice',panel),result=join(text(id('ans'+name)),shown(id('facts'+name.slice(1))));
   add('check',name,text(one('strong',panel)),text(b),b,{status:b.matches('.good')?'ok':'wrong',feedback:result,selection:{valor:k,posición:opts.indexOf(b)+1,opción:text(b)},task:opts.map(text)});
  }
  if(cmd==='option'){
   const chosen=join(text(b),text(one('h3',b.parentNode)),one('img',b.parentNode)?.alt);
   add('selection','opcion-'+k.slice(0,2),text(one('h2+p',a)),chosen,b,{selection:{valor:k,opción:chosen},task:all('[data-cmd=option]',a).map(x=>text(x.parentElement))});
  }
  if(cmd==='word')showHelp(lex||b,'hint',text(id('info')),text(one('#info h2')));
  if(cmd==='undo'){
   const pic=id('f'+k);add('selection','marca-'+k,'Marcar un detalle na lámina',pointState(pic),pic,{feedback:text(id('msg'+k)),selection:'Desfacer marca'});
  }
  if(cmd==='filter'||cmd==='soft'){
   const title=text(b),el=chooseText(b),data={selection:{opción:title,activada:b.getAttribute('aria-pressed')==='true'},feedback:text(id('msg'+k)),status:'Análisis visual'};
   if(el)add('selection',keyOf(el),question(el),el.value,el,data);
  }
  if(cmd==='showart'){
   const s=id('sheet');
   add('selection','museo-'+k,'Lámina consultada',text(one('.fullhead h2',s)),s,{selection:{valor:k,obra:text(one('.fullhead h2',s))},status:'Consulta de obra'});
  }
 });
 return {managed:true,flush,destroy(){flush();ctrl.abort();mo.disconnect()},attempt(){}};
}

/* Cadernos complementarios de lectura e comentario. Cada panel ten o seu ShadowRoot. */
function adaptDesk(root,emit,opts={}){
 const hosts=[...root.querySelectorAll('#caderno328,#ampliacion328')].filter(h=>h.shadowRoot?.querySelector('#desk main'));
 if(!hosts.length)return null;
 const ctrl=new AbortController(),batch=[];
 const text=e=>e?.innerText?.trim()||'';
 for(const host of hosts){
  const area=host.shadowRoot, box=area.querySelector('#desk'),main=box.querySelector('main');
  const q=s=>main.querySelector(s),all=s=>[...main.querySelectorAll(s)];
  const listen=(t,f,cap=false)=>area.addEventListener(t,f,{capture:cap,signal:ctrl.signal});
  const notes=opts.initial?.[host.id==='caderno328'?'practice328':'ext328'];
  const records=new Map();
  let dirty=false,timer;
  function info(){
   const mark=main.dataset.task328||((q('select')?.value||0)+'-'+text(q('#question')).slice(0,120));
   const key=host.id+':'+mark;
   if(!records.has(key)){
    const old=notes?.[mark];
    records.set(key,{key,last:old?.draft??'',n:old?.seen?1:0,help:!!(old?.read||old?.help),prior:!!old?.seen});
   }
   return records.get(key)
  }
  function report(kind,extra={}){
   const el=q('#response');if(!el)return;
   const it=info(),answer=el.value,old=it.last;
   clearTimeout(timer);dirty=false;
   if(kind==='draft'&&old===answer)return;
   const aid=kind==='hint'||kind==='solution', review=kind==='review';
   const isReview=!q('.review').hidden;
   const fields=[text(q('.sub')),isReview?text(q('.feedback')):'',isReview?text(q('.review .source')):''].filter(Boolean);
   const fieldsQuestion=['#question','.task','.text > .ref','main > .source','.text > .source','.pair figcaption'].flatMap(s=>all(s).map(text)).filter(Boolean);
   if(review)it.n++;
   const ev={kind,key:it.key,version:opts.version||'caderno-328',source:'caderno328',
    question:fieldsQuestion.join('\n\n'),variant:text(q('#question')),answer,
    previous:review?(it.before??it.checked??old):old,
    attempt:Math.max(1,it.n+(review||kind==='selection'?0:1)),
    assisted:aid||it.help||it.prior,...extra};
   if(fields.length)ev.feedback=fields.join('\n\n');
   if(isReview)ev.criteria=all('[data-criterion]').map(x=>(x.checked?'☑ ':'☐ ')+text(x.closest('label')));
   if(review){it.prior=true;it.checked=answer;delete it.before}
   if(aid){it.help=true;it.before=answer}
   it.last=answer;emit(ev)
  }
  function flush(){if(dirty)report('draft')}
  batch.push(flush);
  listen('input',e=>{if(e.target.id!=='response')return;dirty=true;clearTimeout(timer);timer=setTimeout(flush,1500)});
  listen('focusout',e=>{if(e.target.id==='response')flush()},true);
  listen('change',e=>{if(e.target.matches('select'))flush()},true);
  listen('change',e=>{
   const x=e.target;
   if(x.matches('[data-criterion]'))report('selection',{selection:(x.checked?'☑ ':'☐ ')+text(x.closest('label')),status:'Autoevaluación'});
   if(x.matches('select')&&main.contains(q('#response')))report('selection',{selection:text(q('select')?.selectedOptions?.[0]),status:'Cambio de práctica'});
  });
  listen('click',e=>{if(e.target.closest('#close,#prev,#next'))flush()},true);
  listen('click',e=>{
   const b=e.target.closest('button');
   if(!b||!box.contains(b))return;
   if(b.matches('#review,#paper')){
    const paper=b.id==='paper',error=!paper&&!q('textarea').value.trim();
    report(error?'feedback':'review',{mode:paper?'Respuesta en papel':'Escritura',status:error?'Falta la respuesta':paper?'Revisión en papel':'Revisión personal'});
   }
   if(b.matches('[data-zoom]'))report('hint',{help:b.getAttribute('aria-label')||text(b),status:'Lámina ampliada'});
  });
  listen('toggle',e=>{
   const d=e.target;
   if(!d.open||d.tagName!=='DETAILS'||!main.contains(d))return;
   report(d.matches('.reading')||d.closest('.review')?'solution':'hint',{help:text(d),status:text(d.querySelector('summary'))});
  },true);
  box.addEventListener('close',flush,{signal:ctrl.signal});
 }
 const flush=()=>batch.forEach(f=>f());
 return {managed:true,flush,destroy(){flush();ctrl.abort()},attempt(){}};
}

/* Adaptador de los cuadernos existentes de Historia de España y de Historia da Filosofía.
   Se ejecuta dentro del documento de la actividad. No cambia su estado ni sus notas. */
function adaptHumanidades(root,emit,opts={}){
  if(!root?.documentElement||root.documentElement.dataset.tribecaAudit==='explicit')return null;
  const one=(sel,node=root)=>node?.querySelector(sel);
  const all=(sel,node=root)=>Array.from(node?.querySelectorAll(sel)||[]);
  const at=id=>root.getElementById(id);
  const plain=x=>x?.textContent?.trim()||'';
  const view=x=>x&&x.isConnected&&!x.closest('[hidden],dialog:not([open])')?(x.innerText||'').trim():'';
  const join=(...xs)=>xs.filter(x=>x!=null&&x!=='').join('\n');
  const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0).toString(36)};
  const title=root.title;
  const study=!!(at('chapters')&&at('quick')&&window.Hist&&one('textarea[data-note],textarea[data-hdraft],.e19-row'));
  const lab=study&&at('estudo327')?.shadowRoot;
  const tests=study&&!!one('.e19-row');
  const filo=title==='Historia da Filosofía'&&at('meter')&&at('progress')&&at('main');
  const atlas=title.includes('Historia de España · Atlas de estudo')&&one('[data-mode]');
  const detective=title==='Detectives de fontes'&&one('article #draft0');
  const finalTest=title.includes('Historia de España · Simulacro 01')&&at('paper')&&at('confirm');
  if(!study&&!filo&&!atlas&&!detective&&!finalTest)return null;
  const api=window.TribecaResourceState;
  const state=()=>api?.currentActivity?.()||opts.initial||{};
  const data=filo?(()=>{
    // El libro se monta a partir de un literal JSON. Leer solo los datos de las preguntas.
    const s=all('script').map(e=>e.textContent).find(t=>t.startsWith('(function philosophyBook('));
    if(!s)return null;
    try{return JSON.parse(s.slice(s.indexOf('})({')+3,s.lastIndexOf(');')))}catch{return null}
  })():null;
  const source=filo?'filosofia-329':tests?'historia-fichas':study?'historia-estudo':detective?'detectives':atlas?'atlas-historia':'simulacro-historia';
  const hooks=[],seen=new Map(),dirty=new Map(),aids=new Set(),attempts=new Map(),priorHelp=new Map();
  let stopped=false,timer;
  const info=(key,question,answer,more={})=>({key,question,answer,...more});
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const readChoice=e=>({valor:e.value,opción:e.selectedOptions?.[0]?.label||''});
  const criteria=(node,sel)=>all(sel,node).map(e=>(e.checked?'☑ ':'☐ ')+plain(e.closest('label')));
  const delta=e=>(e.checked?'☑ ':'☐ ')+plain(e.closest('label'));
  function publish(x,kind,more={}){
    if(stopped||!x?.key)return;
    const k=x.key,changed=!seen.has(k)||!equal(x.answer,seen.get(k));
    dirty.delete(k);
    if(kind==='draft'&&!changed)return;
    const assessed=['review','check','submit'].includes(kind);
    const previous=assessed&&priorHelp.has(k)?priorHelp.get(k):seen.get(k);
    const attempt=(attempts.get(k)||0)+1;
    const assisted=aids.has(k);
    const ev={...x,source,version:opts.version||source,kind,assisted,...more};
    if(previous!==undefined&&ev.previous===undefined)ev.previous=previous;
    if(assessed){attempts.set(k,attempt);ev.attempt=attempt;priorHelp.delete(k)}
    if(kind==='hint'||kind==='solution'){
      aids.add(k);priorHelp.set(k,x.answer);ev.assisted=true;
    }
    if(x.answer!==undefined)seen.set(k,x.answer);
    if(!ev.feedback)delete ev.feedback;
    if(!ev.help)delete ev.help;
    try{emit(ev)}catch{}
  }
  function flush(){
    clearTimeout(timer);
    for(const x of [...dirty.values()])publish(x,'draft');
  }
  function listen(base,type,fn,cap=false){
    const cb=e=>{if(!stopped&&e.isTrusted)try{fn(e)}catch{}};
    base.addEventListener(type,cb,cap);
    hooks.push(()=>base.removeEventListener(type,cb,cap));
  }
  function remember(x){
    if(x&&x.answer!==undefined&&!seen.has(x.key))seen.set(x.key,x.answer);
  }
  const labInfo=()=>info('obradoiro',join(plain(one('#question',lab)),plain(one('label[for=draft]',lab))),one('#draft',lab)?.value);
  function exercise(k){
    if(!k)return;
    const el=at('e19-item-'+k);
    if(!el)return;
    const value=k==='2-3'?all('[data-e19key]',el).map(v=>v.value):one('textarea',el)?.value;
    const context=k[0]==='3'?plain(one('.e19-source blockquote',el.closest('.e19'))):
      k[0]==='2'?plain(one('#e19-source p')):'';
    const oral=!!one('.e19-tag',el);
    const prompt=at('e19-q-'+k)?.cloneNode(true);one('.e19-idx',prompt)?.remove();
    const x=info('ficha-'+k,join(plain(prompt),context),value);
    if(oral)x.mode='Resposta oral · só se conserva o que se escribiu';
    if(!at('e19-review-'+k)?.hidden)x.criteria=criteria(el,'[data-e19check]');
    return x;
  }
  function testChoice(el){
    const k=el.dataset.e19select,chron=k[0]==='d',label=el.labels?.[0];
    const question=label?.cloneNode(true);question?.querySelector('.e19-fb')?.remove();
    return info('repaso-'+k,join(chron?'Ordena os feitos do máis antigo ao máis recente.':'Interpreta os feitos.',plain(question)),readChoice(el));
  }
  function votes(){
    return info('reconto','Votos trasladados ao candidato oficial',at('hl-ballots').value,
      {feedback:join(view(at('hl-official')),view(at('hl-rival')),view(at('hl-status')))});
  }
  function note(el){
    const unit=el.closest('.unit');
    const extra=el.id==='draftLab'?join(plain(el.labels[0]?.previousElementSibling),
      all('tr',el.parentElement).map(r=>all('th,td',r).map(plain).join(' · ')).join('\n')):'';
    const prompt=join(plain(one('h2',unit)),plain(one('.folio .doc',unit)),extra,plain(el.labels?.[0]));
    return info('lectura-'+(el.dataset.note||el.dataset.hdraft),prompt,el.value);
  }
  function autonomous(){
    const x=one('.caseGL #glReply')?.closest('.caseGL');
    if(!x)return;
    const a=Object.fromEntries(all('textarea,select,input',x).map(el=>[plain(el.labels[0]),el.tagName==='SELECT'?readChoice(el):el.value]));
    return info('autonomia',all(':scope > h3,:scope > p:not(.meta)',x).filter(e=>!one('button',e)).map(plain).join('\n'),a);
  }
  function detectiveTask(article){
    const field=one('textarea',article);
    if(!field)return;
    return info('fontes-'+field.id,all(':scope > h2,:scope > aside,:scope > p:first-of-type',article).map(plain).join('\n'),field.value);
  }
  function phi(node){
    const chapter=node?.closest('[data-chapter]');
    const block=chapter||at('main');
    const i=chapter?+chapter.dataset.chapter:parseInt(plain(at('where')),10)-1;
    const sel=one('[data-option][aria-pressed=true]',block);
    const branch=+(sel?.dataset.option||0),key=i+'_'+branch;
    const bank=node?.closest('.bank section');
    if(bank){
      const choice=one('[data-bank]',bank);
      return info('filo-'+choice.dataset.bank,join(plain(one('h1,h2',block)),plain(choice.labels[0])),readChoice(choice));
    }
    const field=one('textarea',block),paper=one('.paper input',block);
    if(!field||!Number.isFinite(i))return;
    const p=data?.pages?.[i],part=p?.options?.[branch]||p;
    const x=info('filo-'+key,join(plain(one('h1,h2',block)),plain(sel),part?.body,plain(field.labels[0])),field.value,{variant:plain(sel)||plain(one('h1,h2',block))});
    if(paper?.checked||state().run?.hand?.[key])x.mode='Resposta en papel · declarada';
    if(one('.review:not([hidden])',block))x.criteria=criteria(block,'[data-mark]');
    return x;
  }
  function phiSubmitted(r,kind){
    if(!r)return;
    for(const [i,p] of (data?.pages||[]).entries()){
      const ix=r.choices?.[i]||0,k=i+'_'+ix,part=p.options?.[ix]||p;
      const send=(id,q,variant)=>{
        const answer=r.answers?.[id]||'';
        const prev=info('filo-'+id,q,kind==='reset'?'':answer,{variant});
        publish(prev,kind,{mode:r.hand?.[id]?'Resposta en papel · declarada':'Escrita',...(kind==='reset'?{previous:answer}:{})});
      };
      if(part.ask)send(k,join(p.heading,part.name,part.body,part.ask),part.name||p.heading);
      if(part.bank)part.bank.forEach(([q],j)=>send(k+'b'+j,join(p.heading,q),p.heading));
    }
  }
  // Este simulacro define sus preguntas, variantes y estado en el ámbito clásico del documento.
  function exam(i=st.page,j=st.sel[i],afterReset=false){
    const entry=Q[i][j],body=root.createElement('template');
    body.innerHTML=entry.doc;
    const question=join(titres[i],intro[i],all('h3,p,blockquote,caption,tr',body.content).map(e=>e.tagName==='TR'?all('th,td',e).map(plain).join(' · '):plain(e)).join('\n'));
    const answer=Object.fromEntries(parts[i].map(([label],n)=>{
      const id=[i,j,n].join('_');
      return [label,afterReset?'':(at(id)?.value??st.ans[id]??'')];
    }));
    return info('sim-'+i+'-'+j,question,answer,{variant:entry.name});
  }
  function locate(el){
    if(!el?.matches)return;
    if(lab&&el.getRootNode()===lab)return el.id==='draft'?labInfo():undefined;
    if(study){
      if(el.matches('[data-note],[data-hdraft]'))return note(el);
      if(el.matches('[data-e19write],[data-e19check],[data-e19key]'))return exercise(el.closest('.e19-row').id.slice(9));
      if(el.matches('[data-e19select]'))return testChoice(el);
      if(el.matches('#glReply,#glHelp,#glNext,#glKeys,#glRet'))return autonomous();
    }
    if(filo&&el.matches('textarea,[data-bank],.paper input,[data-mark]'))return phi(el);
    if(detective&&el.matches('article textarea'))return detectiveTask(el.closest('article'));
    if(finalTest&&el.matches('#paper textarea,#paper select'))return exam();
  }
  function input(e){
    const el=e.target;
    if(!el.matches?.('textarea,input[type=text]'))return;
    const x=locate(el);if(!x)return;
    if(el.matches('[data-e19write]'))x.feedback=view(at('e19-count-'+el.dataset.e19write));
    dirty.set(x.key,x);
    clearTimeout(timer);timer=setTimeout(flush,2000);
  }
  function change(e){
    const el=e.target;
    if(study&&el.id==='hl-ballots')return publish(votes(),'selection',{selection:el.value});
    if(el.matches?.('#quality input')){
      if(finalTest)publish(info('expresion',plain(one('#quality summary')),criteria(at('quality'),'input')),'selection',{selection:delta(el),mode:'Autoavaliación'});
      return;
    }
    if(!el.matches?.('select,input[type=checkbox]'))return;
    if(atlas&&el.matches('#left,#right'))return pair();
    const x=locate(el);if(!x)return;
    if(finalTest&&el.matches('[data-score]')){
      const scoring=Object.fromEntries(all('[data-score]').map(s=>[plain(one('span',s.closest('label'))),readChoice(s)]));
      publish(x,'selection',{mode:'Autoavaliación',scoring,selection:readChoice(el),feedback:join(view(at('feedback')),view(one('#result strong')))});
      return;
    }
    const marker=el.matches('[data-mark],[data-e19check],.paper input');
    const feedback=el.dataset.e19check?view(at('e19-end-'+el.dataset.e19check)):null;
    publish(x,'selection',{selection:marker?delta(el):readChoice(el),feedback});
  }
  function pair(){
    if(!at('left')||!at('right'))return;
    const values=[readChoice(at('left')),readChoice(at('right'))];
    publish(info('atlas-parella','Compara dous textos constitucionais',values),'selection',{feedback:join(view(at('announcement')),view(one('#pair .pair')))});
  }
  function atlasTheme(topic){
    const tag=one('[data-done]',topic);
    if(!tag)return;
    const value=tag.getAttribute('aria-pressed')==='true';
    return info('atlas-'+tag.dataset.done,plain(one('h3',topic)),{Repaso:value},{mode:'Revisión persoal'});
  }
  function timeline(host){
    const node=one('[data-r=challenge]',host);
    if(!node||node.hidden)return;
    const buttons=all('[data-r=choices] button',node);
    const option=el=>plain(el).replace(/^(?:[1-4] · |✓ )/,'');
    const choices=buttons.map(option);
    const question=join(plain(one(':scope > p',node)),plain(one('[data-r=question]',node)),...choices);
    const guess=buttons.filter(b=>/^(?:[1-4] · |✓ )/.test(plain(b))).sort((a,b)=>parseInt(plain(a))-parseInt(plain(b))).map(option);
    return info('cronoloxia-'+hash(question),question,guess,{variant:plain(one('.kicker',node))});
  }
  const labButton=b=>{
    if(b.id==='practice'&&!one('#step0 ol b',lab).hidden)publish(labInfo(),'solution',{help:view(one('#step0 ol',lab))});
  };
  function exerciseButton(b,prior){
    const k=b.dataset.e19id,act=b.dataset.e19act;
    if(act==='time'||act==='cases'){
      const chron=act==='time';
      all('[data-e19select]').filter(el=>(el.dataset.e19select[0]==='d')===chron).forEach(el=>{
        const feedback=at('e19-res-'+el.dataset.e19select)?.innerText;
        if(!feedback)return;
        publish(testChoice(el),'check',{status:el.getAttribute('aria-invalid')==='true'?'wrong':'ok',feedback:join(feedback,view(at('e19-'+act)))});
      });return;
    }
    if(act==='shade'){
      const content=at('e19-'+k);
      if(!content.hidden)publish(exercise(k==='source'?'2-2':'2-4'),'hint',{help:k==='source'?view(content):at('e19-text-2-2')?.value,status:plain(one('h3',content))||'Texto de traballo'});
      return;
    }
    if(act==='contrast'){
      if(!at('e19-compare').hidden)publish(exercise('2-4'),'solution',{help:view(at('e19-compare'))});
      return;
    }
    if(act==='recover'){
      const fault=view(at('e19-missing'));
      if(fault)publish(exercise('2-3'),'feedback',{feedback:fault});
      else if(!at('e19-source').hidden)publish(exercise('2-4'),'hint',{help:join(view(at('e19-source')),at('e19-text-2-2')?.value)});
      else publish(exercise('2-4'),'selection',{selection:'Tapar todo agás as palabras',feedback:view(at('e19-mykeys'))});
      return;
    }
    const x=exercise(k);
    if(!x)return;
    const warn=view(at('e19-alert-'+k));
    if(warn)return publish(x,'feedback',{feedback:warn});
    if(act==='hint'&&!at('e19-tip-'+k)?.hidden)publish(x,'hint',{help:view(at('e19-tip-'+k))});
    if(act==='peek'&&!at('e19-review-'+k)?.hidden){
      const box=at('e19-review-'+k);
      publish(x,'review',{status:'Contraste co modelo',feedback:view(one('.e19-small',box))});
      publish(x,'solution',{help:view(box)});
    }
    if(act==='edit')publish(x,'retry',{status:'Volver ao intento'});
    if((act==='thesis'||act==='quote')&&prior.marked)publish(x,'selection',{selection:prior.marked,label:plain(b),feedback:view(at('e19-focus'))});
  }
  function historyButton(b,prior){
    const a=b.dataset;
    if(a.e19act)return exerciseButton(b,prior);
    if(b.id==='glRecall'){
      if(at('glTrial')?.hidden)publish(autonomous(),'selection',{selection:'Tapar e reconstruír'});
      else publish(autonomous(),'hint',{help:at('glReply')?.value,status:'Ver a imaxe e comparar'});
    }
    if(a.hvotes!=null)publish(votes(),a.hvotes==='0'?'reset':'hint',{help:a.hvotes==='0'?undefined:view(one('.hl-sim')),label:prior.label,previous:prior.votes});
    if(a.press!=null&&at('zoom')?.open){
      const x=one('textarea[data-note],textarea[data-hdraft]',b.closest('.unit'));
      const pic=join(view(at('photo-title')),at('big')?.alt,view(at('caption')));
      publish(x?note(x):info('imaxe-'+a.press,plain(b)||b.getAttribute('aria-label'),undefined),'hint',{help:pic});
    }
    if(b.matches('[data-fold],[data-htoggle]')&&b.getAttribute('aria-expanded')==='true'){
      const el=one('textarea[data-note],textarea[data-hdraft]',b.closest('.unit'));
      if(el)publish(note(el),'hint',{help:view(at(b.getAttribute('aria-controls')))});
    }
    if(b.id==='terms'&&b.getAttribute('aria-pressed')==='false'){
      const shown=all('.glItem:not([hidden])').map(view).filter(Boolean);
      if(shown.length)publish(info('glosario','Practica as definicións',undefined),'solution',{help:shown.join('\n')});
    }
    if(a.r==='again'&&prior.quiz)publish(prior.quiz,'retry',{previous:prior.quiz.answer,answer:[]});
    if(a.r==='pin'||a.r==='return'){
      const pane=view(one('[data-r=pinned]',prior.ruler))||view(one('[data-r=stage]',prior.ruler));
      if(a.r==='return'&&prior.quiz)publish(prior.quiz,'hint',{help:pane});
      else publish(info('eixe','Fixar e comparar',pane),'selection',{selection:prior.label});
    }
    if(/^ans\d+$/.test(a.r||'')&&prior.quiz){
      const x=prior.quiz,now=timeline(prior.ruler),why=view(one('[data-r=ans]',prior.ruler));
      const right=now.answer.length>x.answer.length;
      const chosen=prior.label;
      publish(x,'check',{answer:x.answer.concat(chosen),previous:x.answer,selection:chosen,feedback:why,status:right?'ok':'wrong'});
    }
    if(a.tbWord!==undefined&&one('dialog[open] .tb-body')){
      const row=b.closest('.e19-row'),field=one('textarea[data-note],textarea[data-hdraft]',b.closest('.review,.unit,.hl-ask'));
      const x=row?exercise(row.id.slice(9)):field?note(field):info('termo-'+a.tbWord,plain(b),undefined);
      publish(x,'hint',{help:view(one('dialog[open] .tb-body')),label:plain(b)});
    }
  }
  function examReview(){
    if(!st.done||!one('#paper .key'))return;
    const x=exam(),block=one('#paper .key');
    const help=all(':scope > h3:first-of-type,:scope > p:not(.note,.fine)',block).map(view).join('\n');
    const rubrics=all('.criterion span',block).map(view);
    publish(x,'solution',{help,criteria:rubrics,feedback:join(view(one('.fine',block)),view(at('feedback')),view(one('#result strong'))),mode:'Autoavaliación'});
  }
  function examButton(b,prior){
    if(b.id==='yes'&&prior.steps){
      if(prior.label==='Entregar'&&st.done){
        prior.steps.forEach(x=>publish(x,'submit',{status:'Entregada'}));
        examReview();
      }else if(prior.label==='Borrar e comezar'&&!st.done){
        prior.steps.forEach(x=>publish(x,'reset',{previous:x.answer,answer:Object.fromEntries(Object.keys(x.answer).map(k=>[k,'']))}));
      }
    }
    if(b.dataset.choose!=null&&prior.x?.key!==exam().key){
      const x=exam();
      publish(x,'selection',{selection:x.variant,label:'Opción escollida',previous:seen.get(x.key)??x.answer,task:'Opción anterior · '+prior.x.variant});
    }
    if(b.matches('[data-go],[data-review],#prev,#next')&&prior.x?.key!==exam().key)examReview();
  }
  function philoButton(b,prior){
    const a=b.dataset,act=a.part||b.id;
    const block=prior.chapter||at('main');
    const current=()=>phi(block);
    const x=prior.x;
    if(a.option!=null){
      const y=current();
      if(y&&y.key!==x?.key)publish(y,'selection',{selection:prior.label,task:'Opción anterior · '+(x?.variant||'')});
    }
    if(a.judge!=null&&x?.answer?.valor){
      const status=one('#q'+a.judge)?.closest('section')?.querySelector('[role=status]');
      if(status)publish(x,'check',{status:status.classList.contains('right')?'ok':'wrong',feedback:view(status),expected:plain(one('b',status)).split(' · ').slice(1).join(' · ')});
    }
    if(act==='submit'&&state().run?.submitted)phiSubmitted(prior.phiRun,'submit');
    if(act==='reset'&&prior.phiRun)phiSubmitted(prior.phiRun,'reset');
    if(act==='again'&&x)publish(current(),'retry',{previous:x.answer});
    const isView=act==='compare'||act==='sample'||(state().run?.submitted&&b.matches('#prev,#next,#start,#submit,[data-go]')&&(prior.index!==state().run.at||act==='submit'));
    if(!isView)return;
    const warning=view(one('#warn,[data-part=warn]',block));
    if(act==='compare'&&warning)return publish(x,'feedback',{feedback:warning});
    const review=one('.review:not([hidden])',block);
    if(review){
      const after=current();
      if(!after)return;
      if(act==='compare')publish(after,'review',{status:'Contraste co modelo',feedback:view(one('small',review))});
      if(!prior.visible||act!=='compare')publish(after,'solution',{help:view(review)});
    }
    if(state().run?.submitted)all('[data-bank]',block).forEach(el=>{
      const feedback=one('[role=status]',el.closest('section'));
      if(feedback)publish(phi(el),'feedback',{status:feedback.classList.contains('right')?'ok':'wrong',feedback:view(feedback)});
    });
  }
  const transactions=new WeakMap(),openings=new WeakSet();
  function before(e){
    const el=e.target.closest?.('button,summary,[data-tb-word][role]');
    if(!el||el.disabled)return;
    if(e.type==='keydown'&&(!el.hasAttribute('data-tb-word')||!['Enter',' '].includes(e.key)||e.repeat))return;
    flush();
    if(el.matches('summary')){
      if(!el.parentElement.open)openings.add(el.parentElement);
      return;
    }
    const prior={label:plain(el),el};
    if(filo){
      prior.chapter=el.closest('[data-chapter]');
      prior.index=state().run?.at;
      prior.x=phi(el);
      prior.visible=!!one('.review:not([hidden])',el.closest('[data-chapter]')||at('main'));
      if(['submit','reset'].includes(el.id))prior.phiRun=state().run;
    }
    if(finalTest){
      prior.x=exam();
      if(el.id==='yes')prior.steps=parts.map((_,i)=>exam(i));
    }
    if(el.dataset.hvotes!=null)prior.votes=at('hl-ballots').value;
    if(el.dataset.r){prior.ruler=el.closest('.ruler');prior.quiz=timeline(prior.ruler)}
    if(['quote','thesis'].includes(el.dataset.e19act)){
      const area=at('e19-text-'+el.dataset.e19id);
      prior.marked=area.value.slice(area.selectionStart,area.selectionEnd);
    }
    transactions.set(e,prior);
  }
  function after(e){
    const prior=transactions.get(e);
    if(!prior)return;
    const b=prior.el;
    if(lab&&b.getRootNode()===lab)return labButton(b);
    if(filo)return philoButton(b,prior);
    if(finalTest)return examButton(b,prior);
    if(study)return historyButton(b,prior);
    if(atlas){
      if(b.matches('[data-done]'))publish(atlasTheme(b.closest('.topic')),'selection',{selection:plain(b)});
      if(b.matches('[data-example]'))pair();
    }
  }
  function opened(e){
    const d=e.target;
    if(!openings.delete(d)||!d.open||!d.isConnected)return;
    const help=view(d);
    if(!help||d.id==='menu')return;
    if(lab&&d.getRootNode()===lab)return publish(labInfo(),d.closest('#step2')?'solution':'hint',{help});
    if(filo){
      const field=one('textarea',d.closest('[data-chapter]')||at('main'));
      if(field)publish(phi(field),'hint',{help});
      return;
    }
    if(detective)return publish(detectiveTask(d.closest('article')),'solution',{help});
    if(finalTest){
      if(d.closest('#paper'))publish(exam(st.page,1-st.sel[st.page]),'solution',{help});
      else if(d.id==='quality')publish(info('expresion',plain(one('summary',d)),criteria(d,'input')),'hint',{help});
      return;
    }
    if(atlas){
      if(d.matches('.topic'))return;
      const topic=d.closest('.topic'),item=d.closest('.reveal');
      const q=topic?atlasTheme(topic):info('atlas-'+hash(plain(one('summary',d))),join(plain(one('h3',item)),plain(one('summary',d))),undefined);
      return publish(q,/Contrastar|resposta posible|Comprobar|^Comparar/i.test(plain(one('summary',d)))?'solution':'hint',{help});
    }
    if(study){
      if(d.closest('.hl-sim'))return publish(votes(),'solution',{help});
      if(d.dataset.hterm!=null)return publish(info('termo-'+d.dataset.hterm,plain(one('summary',d)),undefined),'hint',{help});
      const field=one('textarea[data-note],textarea[data-hdraft]',d.closest('.review,.hl-ask'))||d.previousElementSibling;
      if(field?.matches('textarea[data-note],textarea[data-hdraft]'))return publish(note(field),'solution',{help});
      const unit=d.closest('.unit');
      if(!unit)return;
      const tasks=all('.e19-row',unit);
      if(tasks.length)for(const row of tasks)publish(exercise(row.id.slice(9)),'hint',{help});
      else publish(info('guia-'+unit.id,plain(one('h2',unit)),undefined),'hint',{help});
    }
  }
  // Recuperar el uso de ayudas que ya conoce el cuaderno sin fabricar eventos al abrir.
  if(filo){
    const run=state().run||{};
    for(const k of Object.keys(run.seen||{}))if(run.seen[k])aids.add('filo-'+k);
    for(const k of Object.keys(run.review||{}))if(run.review[k])aids.add('filo-'+k);
    for(const [k,v] of Object.entries(run.hist||{}))if(v?.length){aids.add('filo-'+k);attempts.set('filo-'+k,v.length)}
  }
  if(tests)for(const [k,v] of Object.entries(window.Hist?.state?.work||{}))if(v?.seen)aids.add('ficha-'+k);
  for(const scope of [root,lab].filter(Boolean)){
    listen(scope,'focusin',e=>remember(locate(e.target)),true);
    listen(scope,'focusout',flush,true);
    listen(scope,'input',input);
    listen(scope,'change',change);
    listen(scope,'click',before,true);
    listen(scope,'click',after);
    listen(scope,'toggle',opened,true);
  }
  if(study){listen(root,'keydown',before,true);listen(root,'keydown',after)}
  return {managed:true,flush,destroy(){flush();stopped=true;hooks.forEach(fn=>fn())},attempt(){}};
}

/* Latín II. Las cuatro actividades conservan su propio progreso. */
function adaptLatin(root,emit,opts={}){
 const doc=root?.ownerDocument||root, ident=doc?.documentElement?.dataset?.tribecaKey||'';
 const match=/^latin-pau27-p([1-4])-v1$/.exec(ident);
 if(!match||typeof emit!=='function'||!doc.getElementById('app'))return null;
 const n=+match[1],win=doc.defaultView;
 const q=(s,r=doc)=>r?.querySelector(s),all=(s,r=doc)=>Array.from(r?.querySelectorAll(s)||[]);
 const txt=e=>e?.innerText||'',t=(s,r)=>txt(q(s,r)),join=(...a)=>a.filter(Boolean).join('\n');
 const words=(s,r)=>all(s,r).map(txt).join('\n'),label=e=>e?.parentElement?.firstChild?.textContent?.trim()||e?.getAttribute('aria-label')||'';
 const option=e=>e?.value?e.selectedOptions[0]?.label||e.value:'';
 const work=()=> (win?.TribecaResourceState?.currentActivity?.()||opts.initial)?.work||{};
 const prefix='lat'+n+'-',prior=new Map(),dirty=new Map(),support=new Map(),rounds=new Map(),hooks=[],actions=new Set();
 // The viewer scopes localStorage to each account and resource and syncs it on resume.
 const version=(!opts.version||/^(aula-|latinum[.])/.test(opts.version))?ident:opts.version;
 const namespace='latin-history-336:'+version;
 const storage=()=>win?.TribecaResourceState&&win.parent!==win?win.localStorage:null;
 try{
  const memo=JSON.parse(storage()?.getItem(namespace)||'null');
  for(const [k,v] of memo?.rounds||[])if(Number.isSafeInteger(v)&&v>0)rounds.set(k,v);
  for(const [k,v] of memo?.support||[])if(['Ayuda','Modelo','Revisión'].includes(v))support.set(k,v)
 }catch{}
 function persist(){
  try{storage()?.setItem(namespace,JSON.stringify({support:[...support],rounds:[...rounds]}))}catch{}
 }
 const copy=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const same=(l,r)=>JSON.stringify(l)===JSON.stringify(r);
 let timer,closed=false;
 const hash=s=>{let v=13;for(const c of String(s))v=(Math.imul(v,31)+c.codePointAt(0))>>>0;return v.toString(36)};
 const item=(k,question,answer,more={})=>({key:prefix+k,question,answer,...more});
 const mark=(from,what)=>{if(from&&support.get(from)!==what){support.set(from,what);persist()}};
 function send(d,kind,extra={}){
  if(closed||!d)return;
  const {scope,assisted,...data}=d,key=d.key;
  const last=prior.get(key),aid=support.get(key)||support.get(scope);
  if(kind==='draft'&&same(last,d.answer))return;
  const hit=['check','submit','review'].includes(kind),consult=['hint','solution'].includes(kind);
  let count=rounds.get(key)||0;
  if(hit){rounds.set(key,++count);persist()}
  const event={...data,version,source:'latin-pau27',kind,assisted:!!(assisted||aid||consult),...extra};
  if(count&&hit)event.attempt=count;
  if(last!==undefined&&event.previous===undefined&&!same(last,event.answer))event.previous=last;
  if(event.answer!==undefined)prior.set(key,copy(event.answer));
  if(consult||event.help)mark(key,kind==='solution'?'Modelo':'Ayuda');
  else if(hit&&event.feedback)mark(key,'Revisión');
  if(!event.mode&&aid)event.mode='Tras '+({Modelo:'consultar el modelo',Ayuda:'abrir una ayuda',Revisión:'recibir feedback'})[aid];
  emit(event)
 }
 function drafts(){
  clearTimeout(timer);
  for(const d of dirty.values())send(d,'draft');dirty.clear()
 }
 function defer(event,fn,late=false){
  const a={event,fn,late};actions.add(a);
  a.timer=setTimeout(()=>run(a),0)
 }
 function run(a){
  if(!actions.delete(a))return;clearTimeout(a.timer);
  try{a.fn()}catch{}
 }
 function flush(){
  drafts();for(const a of [...actions])run(a)
 }
 function bind(type,fn,capture=true){
  const listener=e=>{if(closed||!e.isTrusted)return;try{fn(e)}catch{}};
  doc.addEventListener(type,listener,capture);hooks.push(()=>doc.removeEventListener(type,listener,capture))
 }
 const checks=(sel,at)=>all(sel,at).map(c=>(c.checked?'☑ ':'☐ ')+txt(c.closest('label')).trim());
 const selected=(b,value)=>({valor:String(value??''),opción:txt(b)});
 const grade=el=>q('.bad',el)?'wrong':q('.good',el)?'ok':'Revisión';
 const passage=()=>t('#p1source .p1passage');
 const pid=()=>{const s=work();return s.view===2?'m'+s.mock:'p'+(s.id??0)};
 const task1=x=>{
  const art=x.closest('[data-task],.mockUnit');if(!art)return null;
  const box=q('textarea',art),id=art.dataset.task||box.dataset.write;
  return item(pid()+'-'+id,join(t('label',art),passage()),box.value,{scope:pid(),mode:q('input[type=checkbox]',art)?.checked?'Papel · se conserva el borrador digital':'Digital',assisted:!!q('.p1review,details[open]',art)})
 };
 function order1(){
  return item(pid()+'-orde',join(t('.p1align h3'),words('.p1order li span:first-child'),passage()),all('.p1order li .latin').map(txt),{scope:pid()})
 }
 function part1(e,b,act){
  const sel=selected(b,b.dataset.v??b.dataset.pick),p=pid(),source=passage(),before=task1(b),next=f=>defer(e,f);
  if(before){
   const area=b.closest('[data-task],.mockUnit');
   if(act==='showModel')next(()=>{
    const feedback=t('.p1result',area);
    if(!q('.p1review',area))send(before,'feedback',{feedback});
    else send(before,'solution',{help:feedback,feedback:words('.p1review > b,.p1review > p',area)})
   });
   if(act==='rate')next(()=>send(before,'review',{selection:sel,status:sel.opción,feedback:join(t('.p1review > p:last-child',area),t('#p1summary'))}));
   return
  }
  if(act==='trap'){
   const d=item(p+'-comprension',join(t('.p1trap h3'),source),sel.opción,{scope:p});
   next(()=>send(d,'check',{selection:sel,feedback:t('.p1trap [role=status]'),status:grade(q('.p1trap [role=status]'))}))
  }
  if(['chunk','seeOrder','resetOrder'].includes(act)){
   const old=order1(),step=t('.p1order [aria-current] span');
   next(()=>{
    const d=order1(),fb=t('.p1align [role=status]'),why=t('.p1align details[open]');
    if(act==='seeOrder')send(old,'solution',{help:join(t('.p1order'),fb,why)});
    if(act==='resetOrder')send(d,'retry',{previous:old.answer});
    if(act==='chunk'){
     const wrong=!!q('.p1align .bad');
     send({...d,answer:old.answer.concat(sel.opción)},'check',{previous:old.answer,selection:sel,task:step,feedback:join(fb,why)||t('.p1order'),status:wrong?'wrong':'ok'})
    }
   })
  }
  if(act==='revealWord'||act==='vr'){
   const d=item(p+'-voc-'+(work().logs?.[p]?.vi||0),join(t('.p1recall .p1quote'),source),act==='vr'?sel.opción:'');
   if(act==='revealWord')next(()=>send(d,'solution',{help:t('.p1recall [aria-live]')}));
   else send(d,'review',{selection:sel,status:'Autoevaluación'})
  }
  if(act==='route'||b.hasAttribute('data-global'))send(item(p+'-via-'+(b.dataset.global||1),join(t('#p1content h3'),source),sel.opción),'selection',{selection:sel});
  if(act==='again'){
   const rows=all('.p1res,.mockUnit').map(task1),wrap=item(p+'-intento',source,Object.fromEntries(rows.map(d=>[d.question.split('\n')[0],d.answer])));
   next(()=>{
    const warn=t('#p1warn');if(warn)return send(wrap,'feedback',{feedback:warn});
    for(const d of rows)send(d,'retry',{answer:'',previous:d.answer,status:'Intento guardado'})
   })
  }
  if(['word','full','context','peek'].includes(act)){
   const tasks=all('.p1res').map(task1),d=item(p+'-lectura',join(t('#p1title'),source),Object.fromEntries(tasks.map(a=>[a.question.split('\n')[0],a.answer])));
   next(()=>{
    if(act==='word'&&b.getAttribute('aria-pressed')!=='true')return;
    const help=act==='word'?t('#p1definition'):t('#p1Dialog');
    if(!help)return;
    if(act!=='peek')mark(p,'Ayuda');
    const each=tasks.length&&act!=='peek'?tasks:[d];
    for(const row of each)send(row,'hint',{help,selection:sel})
   })
  }
 }
 const analysisWords=()=>all('.ss-word b').map(txt);
 function syntax(){
  const s=work(),id=String(s.mode===3?'l'+s.gid:s.mode===2?s.exam:s.mode===5?s.segment:s.ix);
  const w=s.work?.[id]||{},tokens=analysisWords(),sentence=s.mode===3?s.custom?.[s.gid]?.sentence:tokens.join(' ');
  const key=s.mode===3?id+'-'+hash(sentence):id;
  const step=s.step,i=s.at,scope='s-'+key,more={scope,assisted:!!w.help};
  const form=Object.fromEntries(all('.sfields [data-field]').map(x=>[label(x),option(x)]));
  const groups=all('.ss-entry').filter(x=>!x.closest('details,.scard')).map(x=>join(t('b',x),t('span:not(.slegend)',x)));
  const d=step<2?item(key+'-'+(step?'f':'m')+i,join(step?'Función no contexto':'Morfoloxía',sentence,(i+1)+' · '+tokens[i]),form,more):
   step===2?item(key+'-grupos',join('Delimita as estruturas',sentence),{'Palabras':(s.gsel||[]).map(j=>(j+1)+' · '+tokens[j]),'Función':option(q('#srole')),'Grupos':groups},more):
   item(key+'-analise',join('Revisión da análise',sentence),{Análise:all('.panel > .ss-analysis > div').map(row=>all(':scope > span',row).map(col=>Array.from(col.childNodes).filter(node=>node.nodeType===3).map(node=>node.textContent).join('')).join(' · ')).join('\n'),Grupos:groups,Explicación:q('#ssText')?.value||'',Tradución:q('#ssTr')?.value||''},more);
  return {s,id,w,step,scope,d,sentence,key}
 }
 function part2(e,b,act,arg){
  const {d,step,sentence,scope,s,key,w}=syntax(),sel=selected(b,arg),next=f=>defer(e,f),wasOpen=w.open;
  if(act==='word'&&step!==2)return;
  if(['unselect','edit','drop','add','word','erase','undo'].includes(act)){
   const undoBefore=act==='undo'?copy({Morfoloxía:w.m,Funcións:w.f,Grupos:w.g}):null;
   next(()=>{
    const then=syntax(),fb=t('.panel [role=status]');
    if(act==='undo')return send(item(key+'-desfacer',join('Desfacer',sentence),{Morfoloxía:then.w.m,Funcións:then.w.f,Grupos:then.w.g}),'retry',{previous:undoBefore,selection:sel});
    send(then.d,act==='erase'?'reset':'selection',{previous:d.answer,selection:sel,feedback:fb||undefined})
   })
  }
  if(act==='validate'||act==='checksets')next(()=>{
   const fb=q('.panel [role=status]');
   send(d,'check',{feedback:join(all('.sfields label:has(small)').map(el=>label(q('select',el))+' · '+t('small',el)).join('\n'),txt(fb)),status:grade(fb)})
  });
  if(act==='hint'&&!/pechar/i.test(sel.opción))next(()=>send(d,'hint',{help:words('.ss-panel aside [data-do=hint] ~ p,.ss-panel aside [data-do=hint] ~ details')}));
  if(act==='example'&&!w.open)next(()=>{const model=q('[data-do=example]')?.closest('.scard');if(model){send(d,'solution',{help:txt(model)});mark(scope,'Modelo')}});
  if(act==='compare')next(()=>send(d,'review',{status:'Revisión en papel',feedback:words('.panel [role=status]')}));
  if(act==='report')next(()=>{
   const table=t('.ss-analysis'),feedback=join(words('.panel [role=status]'),table);
   send(d,'check',{feedback,status:'Contraste co modelo'});
   if(!wasOpen&&q('.scard .ss-analysis'))send(d,'solution',{help:txt(q('[data-do=example]')?.closest('.scard'))})
  });
  if(act==='fresh')next(()=>send(d,'retry',{previous:d.answer,answer:'',status:'Novo intento'}));
  if(act==='guide'||act==='mode'&&arg==='1')next(()=>{
   const guide=t('.ss-ref');
   if(guide)send(sentence?d:item('guia-'+hash(guide),'Gramática de consulta',''),'hint',{help:guide})
  });
  if(act==='answer'||act==='solution'){
   const question=join(t('#drillS h3'),t('#drillS .ss-ls'),t('#drillS .ss-ls + p'));
   const task=item('forma-'+(s.drill||0),question,act==='answer'?sel.opción:'');
   next(()=>{
    const feedback=t('#drillS [role=status]');
    send(task,act==='answer'?'check':'solution',act==='answer'?{feedback,selection:sel,status:q('#drillS .bad')?'wrong':'ok'}:{help:feedback})
   })
  }
  if(['create','tryfix','attempt','realTry','realSolve','swap','readAll','chooseFree'].includes(act)){
   const before=q('#freeSentence')?.value||'',creating=['create','attempt'].includes(act);
   next(()=>{
    const warn=t('#customError');
    const now=syntax(),raw=creating?before:now.sentence||t('.lac-line');
    const custom=item('libre-'+hash(now.sentence||raw),'Oración en latín',raw);
    if(warn&&creating)return send(custom,'feedback',{feedback:warn});
    const solution=join(words('.lac-sol,.lac-warn,.lac-unit'));
    const opening=!!q('.lac-unit');
    if(creating||act==='realSolve'||act==='realTry'||act==='tryfix')send(custom,'submit',{selection:sel});
    if(opening){
     const x=act==='swap'||act==='readAll'?d:custom;
     send(x,'solution',{help:solution,selection:sel});
     mark(now.scope,'Modelo')
    }
   })
  }
 }
 function lex(x){
  const l=work().lex||{},row=x?.closest('.lx-row'),box=row||q('#lx-sheet'),id=row?row.id.split('-').at(-1):l.round?.ids?.[l.round.idx];
  if(!box||id==null)return null;
  const type=row?'exam-'+l.exam.sets[l.exam.choice].join('-'):l.mode;
  const response=row?l.exam.ans[id]:l.attempts?.[l.mode+id];
  const field=all('[data-f]',box);
  const a=field.length>1?Object.fromEntries(field.map(el=>[label(el),el.value])):(field[0]?.value??response?.a??'');
  return item(type+'-'+id,join(words('.lx-word,.lx-flash > .muted,.lx-large,.lx-sample,.lx-sample + p',box),field.length>1?field.map(label).join(' · '):''),a,
   {scope:'lex-'+id,assisted:!!(response?.hint||response?.shown),criteria:checks('[data-v]',box),mode:response?.paper?'Papel':undefined})
 }
 function part3(e,b,act,arg){
  const next=f=>defer(e,f),d=lex(b),l=work().lex||{},sel=selected(b,arg);
  const row=b.closest('.lx-row'),id=row?.id||'lx-sheet',box=()=>doc.getElementById(id);
  if(act==='one'&&b.closest('.lx-entry')){
   const ref=txt(b.closest('.lx-entry'));
   next(()=>{const box=q('#lx-sheet');if(box)send(lex(box),'hint',{help:ref,status:'Desde el repertorio'})})
  }
  if(act==='compare'){
   const job=item('par-'+l.contrast,t('#lx-contrast h3'),sel.opción);
   next(()=>send(job,'check',{selection:sel,feedback:t('#lx-contrast [role=status]'),status:grade(q('#lx-contrast [role=status]'))}))
  }
  if(act==='choice'||act==='finish'||act==='renew'||act==='official'){
   const ex=l.exam,choice=ex?.choice,sets=ex?.sets;if(!sets)return;
   const picks=all('.lx-row').map(lex),question=words('.lx-choice h3,.lx-choice p');
   const d0=item('sim-'+sets.p.join('-')+'-'+sets.l.join('-'),question,act==='choice'?t('.latin',b.closest('.lx-choice')):Object.fromEntries(picks.map(r=>[r.question,r.answer])));
   send(d0,act==='choice'?'selection':act==='finish'?'submit':'reset',{selection:sel,scoring:t('.lx-result')||undefined});
   return
  }
  if(!d)return;
  if(act==='hint'&&!q('.lx-tip',box()))next(()=>send(d,'hint',{help:t('.lx-tip',box())}));
  if(act==='test'||act==='reveal'||act==='compareAnswer'||act==='paper')next(()=>{
   const root=box(),warn=t('[role=alert]',root);
   if(warn)return send(d,'feedback',{feedback:warn});
   const help=t('.lx-rubric,.lx-flash [role=status]',root);
   if(!help)return;
   if(act==='test')send(d,'check',{status:grade(root),feedback:help});
   else send(d,'solution',{help,mode:act==='paper'?'Papel':'Modelo de referencia',criteria:checks('[data-v]',root)});
   mark(d.scope,'Modelo')
  });
  if(act==='again')next(()=>send(d,'retry',{answer:lex(box())?.answer??'',previous:d.answer}));
  if(act==='assess')next(()=>send(d,'review',{status:'Autoevaluación',feedback:t('.lx-rubric .row',box()),scoring:t('.lx-result')||undefined}));
  if(act==='rate')send(d,'review',{answer:sel.opción,selection:sel,status:'Autoevaluación'})
 }
 function literature(){
  const s=work(),id=s.view===2?'s'+s.series+'-'+s.choice[s.series]:'p'+s.prompt,st=s.drafts?.[id];
  if(!q('#lgPrompt'))return null;
  return item(id,t('#lgPrompt'),q('#lgWrite')?.value??st?.draft??'',{criteria:checks('[data-crit]'),assisted:!!(st?.help||st?.open),mode:q('#lgPaper')?.checked?'Papel · se conserva el borrador digital':undefined})
 }
 function part4(e,b,act,arg){
  const next=f=>defer(e,f),sel=selected(b,arg),d=literature(),s=work();
  if(act==='choose')send(item('sim-'+s.series,join(t('.lgExamHead > p'),words('.lgOption > span:last-child')),t('span:last-child',b)),'selection',{selection:sel});
  if(act==='rate'||act==='card'&&arg==='back'){
   const question=t('.lgRecall'),d0=item('ficha-'+hash(question),question,act==='rate'?sel.opción:'');
   if(act==='rate')send(d0,'review',{selection:sel,status:'Autoevaluación'});
   else next(()=>send(d0,'solution',{help:words('.lgFlash p')}))
  }
  if(act==='retry'||act==='resume')next(()=>send(literature(),'retry',{selection:sel}));
  if(act==='practice'){
   const note=txt(doc.getElementById('topic'+arg));
   next(()=>{if(note)send(literature(),'hint',{help:note,status:'Desde los apuntes'})})
  }
  if(!d)return;
  if(act==='reveal')next(()=>{
   const warn=t('#lgWarn');if(warn)return send(d,'feedback',{feedback:warn});
   send(d,'solution',{help:t('#lgModel'),feedback:join(t('#lgModel .lgNote'),t('#lgAdvice')),criteria:checks('[data-crit]')})
  });
  if(act==='odd')next(()=>send(d,'selection',{selection:sel,feedback:t('.lgPlan [role=status]'),status:grade(q('.lgPlan [role=status]'))}));
  if(act==='backedit')next(()=>send(d,'retry',{previous:d.answer,answer:literature()?.answer??''}));
  if(act==='study')next(()=>send(d,'hint',{help:txt(doc.getElementById('topic'+arg))}));
  if(act==='record')next(()=>send(d,'review',{feedback:t('#lgSaved'),status:'Autoevaluación guardada'}))
 }
 function openSummary(e,b){
  const panel=b.parentElement;if(!panel||panel.open||panel.matches('#fullmock,#lgTerms,.au-exams,.lac-entry'))return;
  const tag=txt(b),d=n===1?task1(b)|| (panel.matches('.p1align details')?order1():item(pid()+'-guia-'+hash(tag),join(tag,passage()),'')):n===2&&q('.ss-board')?syntax().d:n===4?literature():null;
  const unit=b.closest('.lac-unit'),word=t('.lac-word',b.closest('.lac-row')),text=join(tag,word,t('.lac-line',unit));
  const owner=d||item('guia-'+hash(text),text,'');
  defer(e,()=>{
   if(!panel.isConnected||!panel.open)return;
   const help=txt(panel);
   if(help)send(owner,panel.hasAttribute('data-sol')?'solution':'hint',{help})
  },true)
 }
 function click(e){
  const b=e.target.closest('button,summary,[data-lg],[data-lw]');
  if(!b||b.disabled||!b.closest('#app'))return;
  drafts();
  if(b.matches('summary'))return openSummary(e,b);
  if(b.matches('[data-lw],[data-lg]')){
   const box=b.closest('.lac-unit'),prompt=t('.lac-line',box);
   const v=selected(b,b.dataset.lw??b.dataset.lg);
   defer(e,()=>{
    const help=t('.lac-report',box);
    send(item('treito-'+hash(prompt),prompt,help?v.opción:''),help?'hint':'selection',{help:help||undefined,selection:v})
   });return
  }
  const action=b.dataset.do??b.dataset.go??b.dataset.lit??'';
  const [act,arg]=action.split(':');
  if(n===1)part1(e,b,act);else if(n===2)part2(e,b,act,arg);else if(n===3)part3(e,b,act,arg);else part4(e,b,act,arg)
 }
 function field(x){
  if(n===1)return task1(x);
  if(n===2){
   if(x.id==='freeSentence')return item('entrada','Oración en latín',x.value);
   if(x.matches('#ssText,#ssTr'))return syntax().d
  }
  if(n===3&&x.matches('[data-r][data-f]'))return lex(x);
  if(n===4&&x.id==='lgWrite')return literature()
 }
 function baseline(e){
  const x=e.target;
  if(!x.matches('textarea,input[data-f],select[data-field],#srole')||!x.closest('#app'))return;
  const d=n===2&&x.matches('select')?syntax().d:field(x);
  if(d&&!prior.has(d.key))prior.set(d.key,copy(d.answer))
 }
 function changed(e){
  const x=e.target;
  if(!x.closest('#app'))return;
  const v=x.type==='checkbox'?{opción:txt(x.closest('label')).trim(),marcada:x.checked}:selected(x,x.value);
  if(x.tagName==='SELECT')v.opción=option(x);
  if(n===2&&x.matches('[data-field],#srole')){
   const title=label(x);
   defer(e,()=>send(syntax().d,'selection',{selection:v,label:title}))
  }
  if(n===2&&x.id==='ssLoad')defer(e,()=>send(field(q('#freeSentence')),'selection',{selection:v}));
  if(n===2&&x.id==='chooseFree')part2(e,x,'chooseFree');
  if(n===2&&x.id==='ssTopic')defer(e,()=>send(item('guia-'+x.value,option(x),''),'hint',{help:t('.ss-ref'),selection:v}));
  if(n===4&&x.matches('[data-crit],#lgPaper')){
   const d=literature();
   defer(e,()=>send(literature()||d,'selection',{selection:v,feedback:t('#lgAdvice')||undefined}))
  }
 }
 bind('focusin',baseline);
 bind('input',e=>{
  const x=e.target;if(!x.closest('#app'))return;
  if(x.matches('textarea,input[data-r][data-f]')){
   const d=field(x);if(!d)return;
   dirty.set(d.key,d);clearTimeout(timer);timer=setTimeout(drafts,2100)
  }else if(x.matches('.paper,[data-sheet],[data-v][type=checkbox]')){
   drafts();send(n===1?task1(x):lex(x),'selection',{selection:{opción:txt(x.closest('label')).trim(),marcada:x.checked}})
  }
 });
 bind('focusout',drafts);
 bind('change',changed);
 bind('click',click);
 bind('keydown',e=>{if(e.key==='Enter'&&e.target.id==='lx-recall'&&!e.isComposing){drafts();part3(e,e.target,'test')}});
 for(const type of ['click','change','keydown'])bind(type,e=>{for(const a of [...actions])if(a.event===e&&!a.late)run(a)},false);
 return {managed:true,flush,attempt(){},destroy(){flush();closed=true;hooks.forEach(f=>f())}}
}

/* Actividades de inglés anteriores al registro explícito del visor. */
function adaptEnglish(root,emit,opts={}){
 const doc=root?.ownerDocument||root,win=doc?.defaultView;
 if(!doc?.documentElement||typeof emit!=='function'||doc.documentElement.dataset.tribecaAudit==='explicit')return null;
 const q=(s,r=doc)=>r?.querySelector(s),all=(s,r=doc)=>Array.from(r?.querySelectorAll(s)||[]);
 if(!q('#main,#app,#root'))return null;
 // Distinguir las plantillas por el programa de la propia actividad. El código
 // del visor inyectado también contiene estos nombres y debe quedar fuera.
 let family='';
 for(const node of doc.scripts){
  if(node.src||node.type&&!/javascript|^module$/.test(node.type))continue;
  const js=node.textContent;
  if(js.includes('function adaptEnglish(')||js.includes('TRIBECA_EVIDENCE_335'))continue;
  if(q('#root #q-0-0,#root #jump')&&js.includes('S.drafts[d]=e.target.value')&&js.includes('function boot(D)')&&js.includes('S.notes[k]'))family='options';
  else if(q('#root .chapter')&&js.includes('function mark(k){let ev=evaluate')&&js.includes('function emitCheck(k,status)'))family='conditional';
  else if(q('#root')&&js.includes('function record(id){return state.records')&&js.includes('yw3:common:'))family='world';
  else if(q('#root')&&js.includes('pq5.en.v1.')&&js.includes('function task(q,i){const [label,a,hint]'))family='primary';
  else if(q('#nav')&&q('#main')&&js.includes('function isRight(g,a)')&&js.includes('function setMode(m)')&&js.includes('Quick recall'))family='lab';
  else if(q('#app')&&js.includes('function checkedCount(si)')&&js.includes('function writingHTML()')&&js.includes('rubricScore()'))family='exam';
  if(family)break
 }
 if(!family)return null;
 const prefix='en-'+family+'-',version=opts.version||prefix+'v1';
 const txt=e=>e?.innerText||'',t=(s,r)=>txt(q(s,r)),labels=(s,r)=>all(s,r).map(txt).join('\n');
 const join=(...a)=>a.filter(Boolean).join('\n'),label=e=>e?.closest('label')?.firstChild?.textContent?.trim()||'';
 const hash=s=>{let v=13;for(const c of String(s))v=(Math.imul(v,31)+c.codePointAt(0))>>>0;return v.toString(36)};
 const state=()=>win?.TribecaResourceState?.currentActivity?.()||opts.initial||{};
 const item=(k,question,answer,more={})=>({key:prefix+k,question,answer,...more});
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const status=el=>el?.matches('.bad,.wrong')||q('.bad,.wrong',el)?'wrong':el?.matches('.ok,.right,.good')||q('.ok,.right,.good',el)?'ok':'';
 const actions=new Set(),ends=[],pending=new Map(),dirty=new Map(),previous=new Map(),rated=new Map(),aided=new Map(),counts=new Map();
 let closed=false,timer,card;
 const storage=()=>win.TribecaResourceState&&win.parent!==win?win.localStorage:null;
 const ns='en-history-336:'+prefix+version;
 try{
  const memo=JSON.parse(storage()?.getItem(ns)||'null');
  for(const [k,v] of memo?.counts||[])if(Number.isSafeInteger(v)&&v>0)counts.set(k,v);
  for(const [k,v] of memo?.aided||[])if(['hint','solution','feedback'].includes(v))aided.set(k,v)
 }catch{}
 function persist(){try{storage()?.setItem(ns,JSON.stringify({counts:[...counts],aided:[...aided]}))}catch{}}
 function send(d,kind,extra={}){
  if(closed||!d||!d.question)return;
  const key=d.key,old=previous.get(key),aid=aided.get(key);
  if(kind==='draft'&&same(old,d.answer))return;
  const hit=kind==='check'||kind==='review'||kind==='submit',help=kind==='solution'||kind==='hint';
  const event={...d,kind,source:'english-'+family,version,assisted:!!(aid||d.assisted||help),...extra};
  if(event.previous===undefined&&old!==undefined&&!same(event.answer,old))event.previous=old;
  if(aid&&!event.mode)event.mode=aid==='hint'?'Tras consultar una ayuda':aid==='solution'?'Tras consultar una solución':'Tras recibir feedback';
  if(hit){
   event.attempt=(counts.get(key)||0)+1;counts.set(key,event.attempt);
   if(!aid&&event.feedback)aided.set(key,'feedback')
  }
  if(help&&(kind==='solution'||aid!=='solution'))aided.set(key,kind);
  if(hit||help)persist();
  if(event.answer!==undefined)previous.set(key,event.answer);
  emit(event)
 }
 function bind(where,type,callback,capture=true){
  const handler=e=>{if(closed||!e.isTrusted)return;try{callback(e)}catch{}};
  where.addEventListener(type,handler,capture);ends.push(()=>where.removeEventListener(type,handler,capture))
 }
 function later(e,fn,late=false){
  const a={e,fn,late};actions.add(a);
  a.tm=setTimeout(()=>run(a),0)
 }
 function run(a){
  if(!actions.delete(a))return;clearTimeout(a.tm);
  try{a.fn()}catch{}
 }
 const isTest=family==='conditional'||family==='options';
 const checks=s=>all(s).map(e=>(e.checked?'☑ ':'☐ ')+txt(e.closest('label')).trim());
 const chosen=x=>x?.selectedOptions?.[0]?.label||'';
 const selected=e=>e?.type==='checkbox'?{opción:txt(e.closest('label')).trim(),marcada:e.checked}:{opción:chosen(e),valor:e.value};
 const mode=()=>t('#nav [aria-pressed=true]');
 const task=x=>x?.closest('.task,.question,.q,.item');
 function writing(x){
  if(family==='lab'){
   if(x?.hasAttribute('data-r'))return item('reading-'+x.dataset.r,join(label(x),t('#main .reading')),x.value);
   return item('writing',join(t('#main h2'),t('#main > article > p b')),q('#write')?.value||'')
  }
  if(family==='options'){
   const at=x.closest('.writing'),box=q('textarea',at);
   return box?item('writing-'+box.dataset.draft,t('p',at),box.value):null
  }
  if(family==='exam'){
   const prompt=chosen(q('#choice'))||t('#app > p > strong')||t('#app h1 + p');
   const criteria=all('[data-rubric]').map(e=>label(e)+' · '+chosen(e));
   if(q('#offtopic'))criteria.unshift(...checks('#offtopic'));
   return item('writing-'+hash(prompt),join(t('#app h1 + p'),prompt),q('#composition')?.value||'',{criteria})
  }
  const speaking=!q('#draft');
  return item(speaking?'speaking':'writing',family==='world'?t('#root > .ex'):t('#root > h2 + p')||t('h1'),q('#draft')?.value||'',{criteria:checks('[data-flag],input[data-check]'),mode:speaking?'Autoevaluación oral':undefined})
 }
 function labTask(question=t('#main h2'),answer=q('#answer')?.value||''){
  return item('prompt-'+hash(question.replace(/^Translate into English: /,'')),question,answer,{mode:mode()})
 }
 function readTask(row){
  if(!row)return null;
  if(family==='world'||family==='primary'){
   const field=q('input',row),key=field.dataset.key||q('#index').value+'-'+field.dataset.i;
   const source=t('#root > .passage')||t('#root > .reading');
   return item(key,join(t('.prompt',row)||t('label',row),source),field.value,{assisted:!!(state().pq5?.help?.[key])})
  }
  if(family==='exam'){
   const field=q('[data-v]',row),e=q('[data-e]',row);
   return item(field.dataset.v,join(t('#app h1 + p'),t('h2',row),t('#app .reading'),labels('.bank span')),e?{Respuesta:field.value,Justificación:e.value}:field.value)
  }
  const k=row.id.slice(2),s=state(),area=row.closest('[id^=section-]');
  const fields=all('[data-input]',row),pick=q('[aria-pressed=true]:is([data-type],[data-choice],[data-option])',row);
  const paper=!!s.paper||!!q('.answer[hidden]',row);
  let answer;
  if(family==='conditional'&&fields.length>1){
   answer=Object.fromEntries(fields.map((el,i)=>[label(el)||'Hueco '+(i+1),el.value]));
   if(q('[data-type]',row))answer.Tipo=txt(pick)
  }else if(fields.length)answer=fields[0].value;
  else if(paper)answer=s.answers?.[k]||'';
  else answer=txt(pick);
  const question=join(t('.context',row),t('.prompt,.sentence',row),t('.passage',area));
  return item(k,question,answer,{assisted:!!(s.aidSeen?.[k]||s.aids?.[k]||s.aids?.['audio-'+k.split('-')[0]]),mode:paper?'Papel · se conserva el borrador digital':undefined})
 }
 function field(x){
  if(!x)return null;
  if(x.matches('#draft,#composition,#write,[data-draft],textarea[data-r]'))return writing(x);
  if(family==='lab'&&x.id==='answer')return labTask();
  return readTask(task(x))
 }
 function rate(row,d,pick){
  if(!row||!d)return;
  const fb=q('.feedback',row),feedback=txt(fb),key=d.key;
  let st=status(fb);
  if(family==='options')st=t('.state',row)==='Correcto'?'ok':t('.state',row)==='Revisa'?'wrong':st;
  if(!st||!feedback){
   if(pick)send(d,'selection',{selection:pick});
   return
  }
  const sig=JSON.stringify([d.answer,feedback]);
  if(rated.get(key)===sig){if(pick)send(d,'selection',{selection:pick});return}
  rated.set(key,sig);dirty.delete(key);
  send(d,'check',{feedback,status:st,selection:pick})
 }
 function checkLater(d,row,wait){
  if(pending.has(d.key))clearTimeout(pending.get(d.key));
  pending.set(d.key,setTimeout(()=>{
   pending.delete(d.key);
   if(!closed&&row.isConnected)rate(row,d)
  },wait))
 }
 function drafts(){
  clearTimeout(timer);
  for(const d of dirty.values())send(d,'draft');dirty.clear()
 }
 function flush(){
  for(const a of [...actions])run(a);
  if(isTest)for(const d of dirty.values()){
   const row=doc.getElementById('q-'+d.key.slice(prefix.length));
   if(row)rate(row,d)
  }
  drafts()
 }
 function aid(e,b){
  const panel=b.parentElement;
  if(!panel||panel.open||panel.matches('.task details'))return;
  const tag=txt(b),containers=panel.closest('[id^=section-]')||q('#root');
  const model=panel.hasAttribute('data-model')||panel.dataset.help==='model'||/suggested answer|ver un ejemplo/i.test(tag);
  let d=[];
  if(q('#composition,#write,#draft')||panel.hasAttribute('data-model'))d=[writing(b)];
  else if(family==='lab'&&panel.previousElementSibling?.matches('label:has([data-r])'))d=[writing(q('textarea',panel.previousElementSibling))];
  else if(family==='lab'&&panel.matches('details.panel')){
   const key=labTask(tag).key;d=[labTask(tag,previous.get(key)??'')]
  }
  else if(panel.matches('[data-help],[data-trans],#support')||family==='conditional'&&containers||family==='primary'&&/transcrip|escuch|pista/i.test(tag)){
   d=all('.task,.question,.q',containers).map(readTask);
   if(!d.length&&panel.hasAttribute('data-trans'))d=all('.question',containers?.nextElementSibling).map(readTask)
  }
  if(!d.length)d=[item('guia-'+hash(tag+'|'+t('h1')),join(t('h1'),tag),'')];
  later(e,()=>{
   if(!panel.open||!panel.isConnected)return;
   const help=txt(panel);
   if(help)for(const row of d)send(row,model?'solution':'hint',{help})
  },true)
 }
 function standard(e,b,action,k){
  const row=task(b),d=readTask(row);
  const sel={valor:k,opción:txt(b)};
  if(d){
   if(action==='try'||action==='check')later(e,()=>{
    const fb=q('[role=status]',row),result=status(fb);
    send(d,result?'check':'feedback',{feedback:txt(fb),status:result||'Revisa la respuesta'})
   });
   if(['hint','paper','show','solution'].includes(action))later(e,()=>{
    const help=t('[id^=more],[id^=sol]',row);
    if(help)send(d,action==='hint'?'hint':'solution',{help,mode:action==='paper'?'Papel':undefined})
   });
   if(action==='yes'||action==='no')later(e,()=>send(d,'review',{mode:'Papel',selection:sel,status:action==='yes'?'paper-ok':'paper-no',feedback:t('[id^=paper]',row)}));
   return
  }
  if(action==='version'){
   const w=writing(b),before=all('#versions details').length;
   later(e,()=>{if(all('#versions details').length>before)send(w,'submit',{status:'Versión guardada'})})
  }
  if(action==='micro'||action==='rpick'){
   const rapid=action==='rpick',row=b.closest('.micro-check,.recognition'),title=t(rapid?'h2':'p',row);
   const id=rapid?'ronda-'+hash(title):'micro-'+k.split('-')[0];
   const pick=item(id,title,txt(b));
   later(e,()=>{
    const el=rapid?q('.recognition'):all('.micro-check').find(el=>t('p',el)===title),fb=q('[role=status]',el);
    send(pick,'check',{selection:sel,status:status(fb),feedback:txt(fb)})
   })
  }
  if(action==='flip'){
   const visible=q('.front strong',b)?.textContent||Array.from(b.childNodes).filter(z=>z.nodeType===3).map(z=>z.textContent).join('').trim();
   const open=b.getAttribute('aria-pressed')==='true'||q('[data-action=known]')||state().pq5?.back;
   if(open)return;
   card=item('card-'+hash(visible),visible,'');
   later(e,()=>send(card,'solution',{help:t('.back strong')||join(t('.flash'),t('.flash + .ex'))}))
  }
  if(action==='known'||action==='again'){
   const current=card||item('card-'+hash(t('.flash')),t('.flash'),'');
   send(current,'review',{answer:sel.opción,selection:sel,status:'Autoevaluación'})
  }
  if(['cardnext','cardprev','nextcard','backcard','choose','reverse'].includes(action))card=null
 }
 function questions(e,b){
  const data=b.dataset,old=task(b),d=readTask(old);
  if(data.flip!==undefined&&b.getAttribute('aria-pressed')!=='true')later(e,()=>{
   send(item('card-'+data.flip,t('.flip-front strong',b),''),'solution',{help:t('.flip-back strong',b)})
  });
  if(!d)return;
  const row=()=>doc.getElementById(old.id);
  if(b.matches('[data-type],[data-choice],[data-option],[data-check]')){
   const pick=b.hasAttribute('data-check')?undefined:{opción:txt(b),valor:data.value??data.option};
   later(e,()=>rate(row(),readTask(row()),pick))
  }
  if(b.matches('[data-paper],[data-self]')){
   const option=txt(b);
   later(e,()=>send(d,'review',{selection:option,status:data.mark||'paper-'+data.value,mode:'Papel o autoevaluación',feedback:join(t('.state,.status',row()),t('.feedback',row()))}))
  }
  if(b.matches('[data-hint],[data-sol],[data-reveal]')&&b.getAttribute('aria-expanded')!=='true'){
   const hint=b.hasAttribute('data-hint');
   later(e,()=>{
    const help=t(family==='options'?'.aid':hint?'.hint':'.solution',row());
    if(/^Responde primero/.test(help))send(d,'feedback',{feedback:help});
    else if(help)send(d,hint?'hint':'solution',{help})
   })
  }
 }
 function exam(e,b){
  const k=b.dataset.check;
  if(k!=null){
   const d=readTask(task(b));
   later(e,()=>{
    const row=task(doc.getElementById('v'+k)),fb=q('.feedback',row);
    if(fb)send(d,'check',{feedback:labels(':scope > strong,:scope > p',fb),status:status(fb),scoring:t('strong',fb)})
   })
  }
  if(b.id==='checkWriting'){
   const d=writing(b);
   later(e,()=>{if(q('#composition[readonly]'))send(d,'review',{feedback:t('.feedback'),criteria:writing(b).criteria,status:'Revisión formal'})})
  }
  if(b.id==='results'||b.id==='next'&&q('#composition')){
   const d=q('#composition')?writing(b):item('result','Exam results','');
   later(e,()=>{if(q('.score'))send(d,b.id==='next'?'submit':'feedback',{feedback:txt(q('#app')),scoring:join(t('.score'),labels('.scoreline'))})})
  }
  if(b.id==='restart')later(e,()=>{if(q('#start'))send(item('result','Exam results',''),'reset',{status:'Nuevo intento'})})
 }
 function lab(e,b){
  if(b.id==='flip'&&/^English/.test(t('.card .muted'))){
   const d=item('card-'+hash(t('.word')),t('.word'),'');
   later(e,()=>send(d,'solution',{help:t('.word')}))
  }
  if(b.id==='check'){
   const d=labTask();later(e,()=>send(d,'check',{feedback:t('#feedback'),status:status(q('#feedback'))}))
  }
  if(b.id==='next'&&q('#answer')&&/finish/i.test(txt(b))){
   const theme=mode();
   later(e,()=>{
    if(!q('#again'))return;
    const feedback=join(t('#main h2'),t('#main article > p'));
    for(const panel of all('#main details.panel')){
     const question=t('summary',panel),raw=q('p',panel)?.textContent?.replace(/^Your answer: /,'')||'';
     const item=labTask(question,raw==='—'?'':raw);
     send(item,'submit',{mode:theme,feedback,scoring:t('#main h2'),status:'Resultado global'})
    }
   })
  }
  if(b.id==='again')send(item('retry',t('#main h2'),''),'retry',{status:'Nuevo intento'});
  if(b.closest('#nav')&&/Study guide|Word list/.test(txt(b))){
   const title=txt(b);later(e,()=>send(item('reference-'+hash(title),title,''),'hint',{help:t('#main')}))
  }
 }
 function click(e){
  const b=e.target.closest('button,summary');
  if(!b||b.disabled)return;
  drafts();
  if(b.matches('summary'))return aid(e,b);
  if(family==='lab')return lab(e,b);
  if(family==='exam')return exam(e,b);
  if(isTest)return questions(e,b);
  const [action,k]=(b.dataset.action??b.dataset.a??'').split(':');
  if(action)standard(e,b,action,k)
 }
 function input(e){
  const x=e.target;
  if(!x.matches('textarea,input:not([type]),input[type=text]'))return;
  const d=field(x);if(!d)return;
  dirty.set(d.key,d);rated.delete(d.key);
  if(family==='conditional'&&task(x))checkLater(d,task(x),830);
  clearTimeout(timer);timer=setTimeout(drafts,2100)
 }
 function change(e){
  const x=e.target;
  if(!x.matches('select,input[type=checkbox]'))return;
  const selection=selected(x);
  if(x.matches('input[data-flag],input[data-check],#choice,#offtopic,[data-rubric]')){
   drafts();later(e,()=>send(writing(x),'selection',{selection}))
  }
  if(x.matches('[data-review],select[data-v]')){
   drafts();
   const d=readTask(task(x));
   send(d,'selection',{selection,status:x.hasAttribute('data-review')?'Autoevaluación':'Respuesta elegida'})
  }
 }
 function evaluate(e){
  const x=e.target,row=task(x),d=field(x);
  if(!d)return;
  if(isTest&&row&&x.hasAttribute('data-input')){
   later(e,()=>{
    if(row.isConnected)rate(row,d);
    if(e.type==='focusout')drafts()
   })
  }else{
   if(e.type==='focusout')drafts();
   if(e.type==='keydown'&&row&&['world','primary'].includes(family))standard(e,x,'check',null)
  }
 }
 bind(doc,'focusin',e=>{if(!e.target.matches('input,textarea,select[data-v]'))return;const d=field(e.target);if(d&&!previous.has(d.key))previous.set(d.key,d.answer)});
 bind(doc,'input',input);
 bind(doc,'change',change);
 bind(doc,'click',click);
 bind(doc,'focusout',evaluate);
 bind(doc,'keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input,textarea[data-input]'))evaluate(e)});
 for(const type of ['change','click','focusout','keydown'])bind(win,type,e=>{for(const a of [...actions])if(a.e===e&&!a.late)run(a)},false);
 return {managed:true,flush,attempt(){},destroy(){flush();closed=true;for(const tm of pending.values())clearTimeout(tm);ends.forEach(f=>f())}}
}

/* Talleres de sintaxis en Lengua. Se registra cada operación completa en la frase,
   sin guardar el movimiento del puntero ni las pulsaciones de escritura. */
function adaptSintaxis(root,emit,opts={}){
 const q=(s,r=root)=>r?.querySelector(s),all=(s,r=root)=>[...r.querySelectorAll(s)];
 const board=!!(q('.syntax-app #canvas .word')&&q('#railBody')&&q('#solutionCanvas'));
 const book=!!(q('#root [data-action=tab-phrase]')&&q('#root .booknote')&&q('#root .exercise'));
 if(!board&&!book)return null;
 const ctrl=new AbortController(),listen=(name,cb,cap=false)=>root.addEventListener(name,cb,{capture:cap,signal:ctrl.signal});
 const v=String(opts.version||'sintaxis-336'),shots=new Map(),armed=new WeakSet();
 const text=x=>x?.innerText?.trim()||'',visible=x=>x&&!x.hidden&&x.getClientRects().length?text(x):'';
 const join=(...xs)=>xs.filter(Boolean).join('\n');
 const state=()=>window.TribecaResourceState?.currentActivity?.()||opts.initial||{};
 const json=x=>JSON.stringify(x),same=(a,b)=>json(a)===json(b);
 const opt=el=>({valor:el.value,opción:el.selectedOptions[0]?.label||''});
 const hash=s=>{let h=17;for(const c of s)h=(Math.imul(31,h)+c.codePointAt(0))>>>0;return h.toString(36)};
 const mark=(words,i)=>String(i+1)+' · '+(words[i]||'');
 const span=(words,a,b)=>String(a+1)+(a===b?'':'–'+(b+1))+' · '+words.slice(a,b+1).join(' ');
 const label=(w,b)=>span(w,b.a,b.b)+' → '+b.label;
 function log(kind,ctx,extra={}){
  if(!ctx?.key)return;
  const k=ctx.key;
  const r=shots.get(k)||{n:0,aid:ctx.restored||false};
  const help=kind==='hint'||kind==='solution',check=kind==='check'||kind==='submit';
  if(check)r.n++;
  const item={kind,version:v,source:'taller-sintaxis',key:k,question:ctx.question,variant:ctx.variant,answer:ctx.answer,mode:ctx.mode,
   assisted:help||r.aid,attempt:Math.max(1,r.n+(check?0:1)),...extra};
  if(item.previous===undefined)item.previous=check?(r.before??r.checked??r.last):r.last;
  if(help)r.before=item.answer;
  if(check){r.checked=item.answer;delete r.before}
  if(help||check||kind==='feedback')r.aid=true;
  r.last=item.answer;shots.set(k,r);emit(item)
 }
 const controller={managed:true,flush(){},attempt(){},destroy(){controller.flush();ctrl.abort()}};
 if(board){
  const words=()=>all('#canvas .word').map(text);
  function example(n){try{return D.examples[n]}catch{return null}}
  function type(t){try{return D.typeFields.find(f=>f.id===t)?.label||t}catch{return t}}
  function boardState(i,st=state()){
   const n=i??st.order?.[st.idx],data=example(n),sentence=data?.sentence||text(q('#sentence')),w=data?.words||words(),m=st.mode||'practice';
   const raw=st.states?.[n];
   const boxes=raw?.boxes?.map(b=>label(w,b))||all('#canvas .annotation').map(z=>z.title);
   const tags=raw?.types?Object.fromEntries(Object.entries(raw.types).map(([field,t])=>[type(field),t])):Object.fromEntries(all('#railBody select').map(x=>[x.getAttribute('aria-label'),x.value]));
   const answer={Clasificación:tags,Análisis:boxes};
   if(i==null){
    const sel=all('#canvas .word.selected').map(e=>mark(w,+e.dataset.i));
    if(sel.length)answer.Selección=sel;
   }
   return {key:'sintaxis:panel:'+m+':'+(n??hash(sentence)),question:'Analiza y clasifica la oración.\n'+sentence,variant:sentence,mode:m==='exam'?'Prueba':'Práctica',answer};
  }
  function verdict(){
   const out=all('#canvas .annotation').filter(e=>q('.verdict',e)).map(e=>text(q('.verdict',e))+' '+e.title);
   return join(visible(q('#feedback')),...out);
  }
  function model(){
   return join(visible(q('#model h2')),text(q('#sentence')),...all('#solutionCanvas .annotation').map(e=>e.title),visible(q('#explanation')));
  }
  let now=boardState(),before,clicked='';
  function selection(action,detail){
   const ctx=boardState();
   if(same(ctx.answer,now.answer))return;
   log('selection',ctx,{previous:now.answer,status:action,selection:detail||ctx.answer.Selección||[],feedback:visible(q('#selection'))});
   now=ctx;
  }
  listen('pointerup',e=>{if(e.target.closest?.('#canvas'))selection('Selección de palabras')});
  listen('keydown',e=>{if(e.target.closest?.('#canvas .word')&&['ArrowRight','ArrowLeft','Enter',' '].includes(e.key))selection('Selección de palabras')});
  function feedbackChanged(){
   const ctx=boardState();
   if(state().doneExam&&ctx.key!==now.key&&verdict())log('feedback',ctx,{feedback:verdict(),status:'Corrección de la prueba'});
   now=ctx;
  }
  listen('change',e=>{
   const x=e.target;
   if(x.matches('#railBody select'))selection('Clasificación de la oración',{campo:x.getAttribute('aria-label'),...opt(x)});
   if(x.id==='jump')feedbackChanged();
   if(x.matches('.syntax-level-picker,#guided')&&visible(q('#levelGuide')))log('hint',boardState(),{help:visible(q('#levelGuide')),status:'Orientación del nivel'});
  });
  listen('click',e=>{
   const b=e.target.closest?.('button,summary');
   if(!b||b.disabled)return;
   clicked=text(b);before=state();
   if(b.matches('details.guide summary')&&!b.parentElement.open)armed.add(b.parentElement);
  },true);
  listen('click',e=>{
   const b=e.target.closest?.('button,summary');
   if(!b||!before)return;
   const a=b.id,ctx=boardState(),st=state();
   if(b.matches('#railBody .chip,.annotation.edit,#cancel,#undo,#redo')){
    if(b.matches('.chip')&&same(ctx.answer,now.answer)&&visible(q('#selection'))==='Esa caja ya existe.')
     log('feedback',ctx,{feedback:text(q('#selection')),selection:b.title});
    else selection(b.matches('.annotation')?'Retirar etiqueta':b.matches('.chip')?'Asignar etiqueta':a==='undo'?'Deshacer':a==='redo'?'Rehacer':'Cancelar selección',b.title||b.getAttribute('aria-label')||clicked);
   }else if(a==='clear'&&!same(now.answer,ctx.answer))log('reset',ctx,{previous:now.answer,status:'Borrar análisis'});
   else if(a==='check')log('check',ctx,{feedback:verdict(),status:'Análisis comprobado'});
   else if(a==='hint')log('hint',ctx,{help:text(q('#feedback')),status:clicked});
   else if(a==='solution'&&!q('#model').hidden)log('solution',ctx,{help:model(),status:'Solución en cajas'});
   else if(a==='next'&&!before.doneExam&&st.doneExam){
    for(const n of st.order){
     const isHere=n===st.order[st.idx];
     const row=boardState(n,st);
     if(!st.states?.[n])row.answer={Clasificación:{},Análisis:[]};
     log('submit',row,{status:'Prueba entregada',scoring:{'Resultado global de la prueba':st.examResult},feedback:isHere?verdict():undefined});
    }
    if(!q('#model').hidden)log('solution',ctx,{help:model(),status:'Solución mostrada al entregar'});
   }else if(st.mode!==before.mode||before.doneExam&&!st.doneExam){
    for(const n of before.order||[]){
     const w=before.states?.[n];if(!w?.boxes?.length&&!Object.values(w?.types||{}).some(Boolean))continue;
     const row=boardState(n,before);
     log('reset',row,{previous:row.answer,answer:{Clasificación:{},Análisis:[]},status:'Cambio de ronda'});
    }
   }else if(a==='prev'||a==='next')feedbackChanged();
   else if((a==='nextLevel'||b.matches('.rail-group summary'))&&visible(q('#levelGuide')))log('hint',ctx,{help:visible(q('#levelGuide')),status:'Orientación del nivel'});
   now=ctx;
  });
  listen('toggle',e=>{const x=e.target;if(x.open&&armed.delete(x))log('hint',boardState(),{help:text(x),status:text(q('summary',x))})},true);
  return controller;
 }
 // Versión por pasos, práctica sin pistas y editor libre.
 const initial=opts.initial||{}, picks=new Map();
 let dirty=false,timer,old,typed=initial.freeInput??'';
 const free=()=>q('textarea#freeText');
 const diag=()=>join(...all('.diagram .dword').map((x,i)=>String(i+1)+' · '+text(x)),...all('.diagram .dline').map(e=>{
  const c=e.style.gridColumn.split('/').map(Number);
  return c[0]+'–'+(c[1]-1)+' · '+e.title;
 }));
 function snap(){
  const s=state(),title=text(q('.exercise h1')),mode=s.mode||'guided',stage=s.pos??0;
  const raw=free(),w=all(s.finished?'.diagram .dword b':'.tokens .token').map(text),selected=all('.tokens .picked').map(e=>mark(w,all('.tokens .token').indexOf(e)));
  const item=s.currId||hash(title),guided=mode==='guided'&&!s.finished;
  const key='sintaxis:pasos:'+mode+':'+(raw?'texto':item+'-'+(s.level||1)+(guided?'-'+stage:''));
  const question=join(title,text(q('.task h2')),text(q('.task > p')),q('[data-choice]')&&selected.length?'Elemento destacado · '+selected.join(' / '):'',raw?text(q('.exercise p')):'');
  const analysis={Palabras:selected,Grupos:(s.doneLines||[]).map(b=>label(w,b)),Morfología:s.finished?(s.morph||[]).map((value,i)=>mark(w,i)+' → '+(value||'Sin indicar')):all('[data-morph]').map(e=>mark(w,+e.dataset.morph)+' → '+(e.value||'Sin indicar')),Función:q('#freeLabel')?opt(q('#freeLabel')):undefined};
  const answer=raw?raw.value:guided?(q('[data-choice]')?picks.get(key)||'':selected):analysis;
  const restored=initial.currId===s.currId&&initial.pos===stage&&initial.attempted;
  return {key,question,variant:title,answer,restored,mode:raw||mode==='free'?'Análisis libre':mode==='guided'?'Paso a paso':'Sin pistas'};
 }
 function flush(){
  clearTimeout(timer);
  if(!dirty||!free())return;
  dirty=false;const ctx=snap();
  if(ctx.answer!==typed)log('draft',ctx,{previous:typed});
  typed=ctx.answer;
 }
 controller.flush=flush;
 listen('input',e=>{if(e.target===free()){dirty=true;clearTimeout(timer);timer=setTimeout(flush,1500)}});
 listen('focusout',e=>{if(e.target===free())flush()},true);
 let current=snap();
 listen('change',e=>{
  const x=e.target;
  if(!x.matches('#freeLabel,[data-morph]'))return;
  const ctx=snap();
  log('selection',ctx,{previous:current.answer,selection:{campo:x.dataset.morph!=null?'Palabra '+(+x.dataset.morph+1):'Función',...opt(x)},status:'Elección de etiqueta'});
  current=ctx;
 });
 listen('click',e=>{
  flush();
  const b=e.target.closest?.('button,summary');
  old=null;if(!b||b.disabled)return;
  if(b.matches('details.booknote summary')&&!b.parentElement.open)armed.add(b.parentElement);
  old={ctx:snap(),title:text(b),choices:all('[data-choice]').map(x=>text(x)),feedback:visible(q('#feedback'))};
 },true);
 listen('toggle',e=>{const d=e.target;if(d.open&&armed.delete(d))log('hint',snap(),{help:text(d),status:text(q('summary',d))})},true);
 listen('click',e=>{
  const b=e.target.closest?.('button');
  if(!b||!old)return;
  const {ctx,title,choices}=old,after=snap(),a=b.dataset.action,fb=visible(q('#feedback')),sol=!!q('.exercise .success');
  if(b.dataset.token!=null){
   log('selection',after,{previous:ctx.answer,selection:{posición:+b.dataset.token+1,palabra:title},status:'Selección de palabras'});
  }else if(b.dataset.choice!=null||a==='range'||a==='check'){
   let chosen;
   if(b.dataset.choice!=null){chosen={valor:b.dataset.choice,opción:title};picks.set(ctx.key,chosen)}
   log('check',ctx,{answer:chosen||ctx.answer,selection:chosen,task:choices.length?choices:undefined,feedback:sol?text(q('.success')):fb,status:sol||q('#feedback.good')?'ok':'wrong'});
  }else if(a==='hint')log('hint',ctx,{help:fb,status:title});
  else if(a==='add'||a==='undo')log(same(ctx.answer,after.answer)?'feedback':'selection',after,{previous:ctx.answer,selection:title,status:title,feedback:a==='add'?fb:undefined});
  else if(a==='create')log(free()?'feedback':'submit',ctx,{status:free()?'Revisar la entrada':'Oración para analizar',feedback:fb||undefined});
  else if(a==='repeat'||a==='new'||a==='apply'||a?.startsWith('tab-')){
   if(a==='repeat'||a!=='new'&&shots.has(ctx.key))log(a==='repeat'?'retry':'reset',ctx,{previous:ctx.answer,answer:'',status:title});
   if(!sol)picks.clear();
  }
  if(sol&&(a==='next'||a==='check'))log('solution',after,{answer:a==='check'?ctx.answer:after.answer,help:join(text(q('.work')),diag()),feedback:text(q('.success')),status:'Análisis completo'});
  current=after;
 });
 return controller;
}

/* Átomos e iones · Cuadernos, cinco laboratorios, figuras y taller electrónico.
   Escucha solo los controles didácticos y conserva el estado anterior al redibujado. */
function adaptAtomos(root,emit,opts={}){
  if(!root?.documentElement||root.documentElement.dataset.tribecaAudit==='explicit'||!root.title?.startsWith('Átomos e iones ·'))return null;
  const one=(sel,node=root)=>node?.querySelector(sel);
  const all=(sel,node=root)=>Array.from(node?.querySelectorAll(sel)||[]);
  const raw=node=>node?.textContent?.trim()||'';
  const visible=node=>node?.isConnected&&!node.closest('[hidden],dialog:not([open])')?(node.innerText||'').trim():'';
  const join=(...items)=>items.filter(Boolean).join('\n');
  const label=b=>b?.getAttribute('aria-label')||visible(b);
  let book;
  try{book=JSON.parse(raw(one('#book')))}catch{return null}
  if(!Array.isArray(book?.groups)||!one('#units .task[data-k]'))return null;
  const {groups,mode,edition}=book;
  const api=window.TribecaResourceState;
  const state=()=>api?.currentActivity?.()||opts.initial||{};
  const source='atomos-a26';
  const version=opts.version||[source,mode,edition,book.model].filter(Boolean).join('-');
  const reviewed=new Map(),hooks=[],tx=new WeakMap(),opening=new WeakSet(),seen=new Map(),history=new Map(),dirty=new Map(),tries=new Map(),aids=new Set(),beforeHelp=new Map();
  let stopped=false,timer;
  const statuses={wrong:'wrong',ok:'ok','paper-ok':'paper-ok','paper-no':'paper-no'};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const question=(key,prompt,answer,more={})=>({key,question:prompt,answer,...more});
  const subscribe=(kind,fn,capture=false)=>{
    const handler=e=>{if(!stopped&&e.isTrusted)try{fn(e)}catch{}};
    root.addEventListener(kind,handler,capture);
    hooks.push(()=>root.removeEventListener(kind,handler,capture));
  };
  function publish(x,kind,fields={}){
    if(stopped||!x?.key)return;
    const k=x.key;
    dirty.delete(k);
    if(kind==='draft'&&seen.has(k)&&same(seen.get(k),x.answer))return;
    const isAttempt=kind==='check'||kind==='review';
    const previous=isAttempt?(beforeHelp.get(k)??reviewed.get(k)??seen.get(k)):seen.get(k);
    const msg={...x,source,version,kind,assisted:aids.has(k),...fields};
    if(msg.previous===undefined&&previous!==undefined)msg.previous=previous;
    if(isAttempt){
      msg.attempt=(tries.get(k)||0)+1;
      tries.set(k,msg.attempt);beforeHelp.delete(k);reviewed.set(k,x.answer);
    }
    if(kind==='hint'||kind==='solution'){
      aids.add(k);beforeHelp.set(k,x.answer);msg.assisted=true;
    }
    if(msg.answer!==undefined)seen.set(k,msg.answer);
    if(kind==='reset'){history.delete(k);reviewed.delete(k);beforeHelp.delete(k);tries.delete(k)}
    else history.set(k,{...x,answer:msg.answer});
    if(!msg.help)delete msg.help;
    if(!msg.feedback)delete msg.feedback;
    try{emit(msg)}catch{}
  }
  function flush(){
    clearTimeout(timer);
    for(const item of [...dirty.values()])publish(item,'draft');
  }
  function taskInfo(task){
    const k=task.dataset.k,[i,j]=k.split('-').map(Number),unit=task.closest('.unit');
    const g=groups[i],item=g?.items?.[j];if(!item)return;
    const entry=one('.entry input',task),choice=one('.choices input:checked',task);
    const prompt=join(visible(one('h2',unit)),visible(one('.intro',unit)),visible(one('.query',task)));
    const x=question(k,prompt,entry?.value??choice?.value??'',{variant:raw(one('h2',unit))});
    if(choice)x.selection={valor:choice.value,opción:raw(choice.closest('label'))};
    if(item.options)x.task=item.options;
    return x;
  }
  function taskAction(t){
    const {x,b,act,task,oldMark}=t;
    if(!x)return;
    const k=x.key;
    const box=one('.feedback',task),feedback=visible(box);
    if(act==='hint'){
      const help=visible(one('.tip',task));
      if(help)publish(x,'hint',{help});
      return;
    }
    if(!feedback)return;
    const [i,j]=k.split('-').map(Number),answer=groups[i].items[j].a;
    const mark=state().marks?.[k];
    if(act==='check'){
      if(oldMark==='ok'||oldMark==='wrong')return;
      if(!x.answer.trim())return publish(x,'feedback',{feedback});
      const status=statuses[mark]||(box.classList.contains('yes')?'ok':'wrong');
      publish(x,'check',{feedback,expected:answer,status});
    }else if(act==='solve'){
      if(oldMark==='ok')publish(x,'feedback',{feedback});
      else publish(x,'solution',{help:feedback,expected:answer,label:t.label});
    }else if(act==='paper-ok'||act==='paper-no'){
      publish(x,'review',{status:act,mode:'Autoevaluación en papel',feedback,selection:t.label});
    }
  }
  // Las etiquetas de las opciones conservan el sentido de cada cifra y de cada paso del modelo.
  const defaults={atom:[6,6,6,0],shell:[11,0,0],period:[17,0],transfer:[0,0,0,0],bond:[0,-1]};
  const atomNames=['C-14','Na⁺','Cl⁻','Mg²⁺','O²⁻'];
  const salts=['NaCl','MgCl₂','MgO','CaF₂'];
  const materials=['Sal sólida','Sal fundida','Hidrógeno','Sodio sólido'];
  const carriers=['Ninguna','Iones','Electrones'];
  function laboratory(panel){
    const id=panel.dataset.lab;
    const values=state().labs?.[id]||defaults[id];
    if(!values)return;
    const [a,b,c,d]=values;
    let variant='',answer;
    let prompt=join(panel.getAttribute('aria-label'),visible(one('.alead',panel)));
    if(id==='atom'){
      variant=atomNames[d];
      const intro=one('.abody',panel)?.cloneNode(true);
      one('.alead',intro)?.remove();one('.aflex',intro)?.remove();
      const challenge=Array.from(intro?.childNodes||[]).filter(n=>n.nodeType===3||n.nodeName==='B').map(n=>n.textContent).join('').trim();
      prompt=join(prompt,challenge);
      answer={Protones:a,Neutrones:b,Electrones:c};
    }else if(id==='shell'){
      variant='Z = '+a;
      answer={Z:a,'Electrones colocados':b,'Reparto por capas':all('[data-al^="l"] b',panel).map(raw)};
    }else if(id==='period'){
      variant=raw(one('.abody > .ax b',panel))||'Reto '+(b+1);
      answer=label(one('.atable button[aria-pressed=true]',panel));
    }else if(id==='transfer'){
      variant=salts[a];
      answer={'Electrones recibidos por el primer no metal':b};
      if(a===1||a===3)answer['Electrones recibidos por el segundo no metal']=c;
    }else if(id==='bond'){
      variant=materials[a];answer=carriers[b]||'';
    }
    return question('lab-'+id+'-'+variant,join(prompt,variant),answer,{variant});
  }
  function labAction(t){
    const {panel,act,x}=t,after=laboratory(panel);if(!after)return;
    const feed=one('.af',panel);
    const detail={selection:t.label,feedback:visible(feed),previous:x.answer};
    const switching=act==='next'||/^[mz]\d+$/.test(act);
    if(act==='reset'||act==='again'){
      publish(x,'reset',{...detail,answer:after.answer,task:'Vuelta a '+after.variant});return;
    }
    if(switching){
      publish(after,'selection',{...detail,task:'Reto anterior · '+x.variant});return;
    }
    const ok=+feed.dataset.ok;
    const status=ok===1?'ok':ok===-1||panel.dataset.lab==='period'?'wrong':'partial';
    publish(after,status==='partial'?'selection':'check',{...detail,status});
  }
  function figure(el){
    const id=el.dataset.fig;
    const n=state().labs?.[id]??(id==='mass'?10:0);
    const prompt=join(el.getAttribute('aria-label'),visible(one('.fdesc',el)));
    const text=join(...all('.funit b,.fvalue,[aria-pressed=true]',el).map(visible));
    return question('fig-'+id,prompt,{Posición:n,Resultado:text});
  }
  function figAction(t){
    const x=figure(t.panel);
    const feedback=join(...all('.ftitle,.fvalue,.fdesc,.fnote,.fcaption',t.panel).map(visible));
    publish(x,'selection',{previous:t.x.answer,selection:t.label,feedback});
  }
  function trainer(){
    const node=one('#trainer');
    if(!node)return;
    const chosen=one('[data-etcase]',node);
    if(!chosen)return;
    const id=chosen.value,symbol=chosen.selectedOptions?.[0]?.label?.replace(/ ✓$/,'');
    const t=state().labs?.trainer,caseState=t?.by?.[id];
    const recall=!!one('.et-recall',node);
    const pick=one('[data-etc^="pick-"][aria-pressed=true]',node);
    const val=one('#etr-number',node)?.value||'';
    const guide=one('[data-etc=guide]',node)?.getAttribute('aria-pressed')==='true';
    const title=visible(one('.et-title',node));
    const partial=all('.et-conf > span:not(.et-key)',node).map(raw).join(' ');
    const label=visible(one('.et-now',node));
    const step=recall?'memoria':one('.et-result',node)?'resultado':String(caseState?.step??0);
    const prompt=join(symbol,label,title,visible(one('.et-field .et-caption',node)),partial?'Configuración obtenida · '+partial:'');
    const answer=one('.et-choice',node)?{Subnivel:pick?.dataset.etc?.slice(5)||'',Cantidad:val}:val;
    const x=question('config-'+id+'-'+step,prompt,answer,{variant:symbol,mode:recall?'De memoria':guide?'Guía activada':'Guía desactivada'});
    if(guide&&!recall)x.task=join(...all('.et-field .et-small,.et-board .et-small',node).map(visible));
    return x;
  }
  const wholeModel=()=>join(visible(one('#trainer .et-board')),visible(one('#trainer .et-field')));
  function trainerAction(t){
    const {x,act}=t,now=trainer();
    if(!x||!now)return;
    const fields={selection:t.label};
    if(act==='check'){
      const bad=visible(one('#trainer .et-answer:not(.et-hint)'));
      const feedback=bad||visible(one('#trainer .et-success'))||wholeModel();
      publish(x,'check',{feedback,status:bad?'wrong':'ok'});
      return;
    }
    if(act==='hint'){
      const help=visible(one('#trainer .et-hint'));
      if(help)publish(x,t.label.includes('resuelto')?'solution':'hint',{help});
      return;
    }
    if(act==='guide'){
      if(now.mode==='Guía activada')publish(now,'hint',{help:wholeModel(),label:t.label});
      else publish(now,'selection',fields);
      return;
    }
    if(act==='close')return;
    if(act==='show'){
      publish(x,'solution',{help:wholeModel()});return;
    }
    if(act==='reset'){
      publish(x,'reset',{previous:x.answer,answer:'',label:t.label,task:'Repetir el caso completo'});return;
    }
    if(act==='memory'){
      publish(now,'retry',fields);return;
    }
    if(act.startsWith('pick-')){
      publish(now,'selection',{previous:x.answer,selection:t.label});return;
    }
    if(act==='next'||act==='alone'||act==='change'){
      publish(now,'selection',{selection:now.variant,label:t.label,task:'Caso anterior · '+x.variant});
    }
  }
  function field(el){
    if(el?.id==='etr-number')return trainer();
    const task=el?.closest?.('#units .task[data-k]');
    if(task&&el.matches('input'))return taskInfo(task);
  }
  function input(e){
    const x=field(e.target);if(!x)return;
    if(e.target.type==='radio')return publish(x,'selection');
    dirty.set(x.key,x);clearTimeout(timer);timer=setTimeout(flush,2000);
  }
  function before(e){
    const enter=e.type==='keydown';
    let b=e.target.closest?.('button,summary');
    if(enter){
      if(e.key!=='Enter'||e.isComposing||e.repeat||!e.target.matches('#etr-number,.entry input'))return;
      b=e.target;
    }
    if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
    flush();
    if(b.matches('summary')){
      if(!b.parentElement.open)opening.add(b.parentElement);
      return;
    }
    const d=b.dataset;
    const task=b.closest('.task[data-k]'),lab=b.closest('[data-lab]'),fig=b.closest('[data-fig]');
    const t={b,task,label:enter?'Enter':label(b)};
    if(task){
      t.x=taskInfo(task);t.act=enter?'check':d.act;t.oldMark=state().marks?.[task.dataset.k];
    }else if(lab&&d.al){t.panel=lab;t.x=laboratory(lab);t.act=d.al}
    else if(fig&&d.fdo){t.panel=fig;t.x=figure(fig);t.act=d.fdo}
    else if(b.closest('#trainer')){t.x=trainer();t.act=enter?'check':d.etc}
    else if(d.do==='reset')t.reset=true;
    else return;
    tx.set(e,t);
  }
  function after(e){
    const t=tx.get(e);if(!t)return;
    if(t.reset){
      for(const x of [...history.values()])publish(x,'reset',{previous:x.answer,answer:'',label:t.label});
    }else if(t.task)taskAction(t);
    else if(t.panel?.dataset.lab)labAction(t);
    else if(t.panel?.dataset.fig)figAction(t);
    else if(t.x&&t.act)trainerAction(t);
  }
  function changed(e){
    if(!e.target.matches?.('[data-etcase]'))return;
    const now=trainer();if(now)publish(now,'selection',{selection:now.variant,label:'Átomo o ion'});
  }
  function opened(e){
    const panel=e.target;
    if(!opening.delete(panel)||!panel.open||!panel.isConnected)return;
    const unit=panel.closest('#units .unit');
    if(!unit)return;
    const help=visible(panel);if(!help)return;
    all('.task[data-k]',unit).forEach(task=>publish(taskInfo(task),'hint',{help,label:raw(one('summary',panel))}));
  }
  for(const [k,v] of Object.entries(state().tries||{}))if(Number.isInteger(v))tries.set(k,v);
  for(const [k,v] of Object.entries(state().aid||{}))if(v)aids.add(k);
  for(const task of all('#units .task[data-k]')){
    const k=task.dataset.k;
    if(state().answers?.[k]!=null||state().marks?.[k]){
      const x=taskInfo(task);if(x){history.set(k,x);seen.set(k,x.answer)}
    }
  }
  subscribe('input',input);
  subscribe('focusin',e=>{const x=field(e.target);if(x&&!seen.has(x.key))seen.set(x.key,x.answer)},true);
  subscribe('focusout',flush,true);
  subscribe('change',changed);
  subscribe('toggle',opened,true);
  for(const type of ['click','keydown']){subscribe(type,before,true);subscribe(type,after)}
  return {managed:true,flush,destroy(){flush();stopped=true;hooks.forEach(fn=>fn())},attempt(){}};
}

/* Familias publicadas de Xeografía e Historia, Ciencias Sociais e Filosofía. */
function adaptSocial(root,emit,opts={}){
 if(!root?.documentElement||root.documentElement.dataset.tribecaAudit==='explicit')return null;
 const q=(s,x=root)=>x?.querySelector(s),all=(s,x=root)=>[...x.querySelectorAll(s)];
 const txt=x=>x?.innerText?.trim()||'',visible=x=>x&&!x.closest('[hidden]')&&x.getClientRects().length?txt(x):'';
 const join=(...xs)=>xs.filter(Boolean).join('\n');
 const scripts=all('script:not([src])').filter(s=>!s.textContent.includes('function adaptSocial('));
 const find=(a,b)=>scripts.find(s=>s.textContent.includes(a)&&s.textContent.includes(b));
 const written=find('function writing(D)','S.revealed'),phil=find('Preguntas cortas','match[i]'),exam=find('gridscore','S.grades');
 const seq=find('R.deck[R.pos]','S.models'),econ=find('function diagnosis()','attemptSaved'),clima=find('chartReset()','function cards()'),europe=find('function chron(','function maps(');
 const src=written||phil||exam||seq||econ||clima||europe;
 if(!src)return null;
 const state=()=>window.TribecaResourceState?.currentActivity?.()||opts.initial||{};
 const ctrl=new AbortController(),on=(n,f,c=false)=>root.addEventListener(n,f,{capture:c,signal:ctrl.signal});
 const version=String(opts.version||'sociais-336'),prev=new Map(),armed=new WeakMap(),answers=new Map(),pending=new Map();
 const hash=s=>{let h=17;for(const c of String(s))h=(Math.imul(31,h)+c.codePointAt(0))>>>0;return h.toString(36)};
 const val=x=>({valor:x.value,opción:x.selectedOptions[0]?.label||''});
 const title=()=>txt(q('#app h1,#workspace h2,#main h2,article h1'));
 let data={};
 if(written||exam||seq||europe){
  const code=src.textContent.trim();
  try{data=JSON.parse(code.slice(code.lastIndexOf('})(')+3,code.lastIndexOf(')')))}catch{}
 }
 const questions=[];
 if(written&&data.mode!=='exam'&&Array.isArray(data.commentary))questions.push(...data.commentary.map(x=>x[0]));
 if(exam&&data.blocks)questions.push(...data.blocks.map(b=>b.write),...data.extra.map(x=>x[0]));
 if(written&&data.mode==='exam'&&data.dates?.length){
  const n=data.level,D=data.dates[(n*2)%data.dates.length][0],list=data.custom?.length===4?data.custom:Array.from({length:4},(_,j)=>data.essays[(n*2+j*2)%data.essays.length]);
  questions.push('A que século pertence '+D.split('–')[0]+'?','Que acontecemento corresponde a '+D+'?',...list.map(x=>x[0]),...[n,n+2].map(j=>data.commentary[j%data.commentary.length][0]));
 }
 const context=(k,prompt,answer='',variant='')=>({key:'social:'+k,question:prompt,answer,variant:variant||prompt.slice(0,125)});
 function report(kind,c,extra={}){
  if(!c||!c.question)return;
  if(econ&&c.key.startsWith('social:economia-'))contexts.set(c.key,c);
  const r=prev.get(c.key)||{n:0,last:'',help:false},help=kind==='solution'||kind==='hint',check=kind==='check'||kind==='submit';
  if(kind==='draft'&&r.last===c.answer)return;
  if(check)r.n++;
  const item={kind,version,source:'ciencias-sociais',...c,assisted:r.help||help,attempt:Math.max(1,r.n+(check||kind==='selection'&&extra.scoring?0:1)),previous:check?(r.before??r.checked??r.last):r.last,...extra};
  if(help)r.before=item.answer;
  if(check){r.checked=item.answer;delete r.before}
  if(help||check||kind==='feedback')r.help=true;
  r.last=item.answer;prev.set(c.key,r);emit(item);
 }
 const passage=()=>txt(q('.source,.passage'));
 const numbered=(i,v,prompt)=>context('escrito-'+i,join(questions[i]||prompt||('Pregunta '+(i+1)),written&&(data.mode!=='exam'||i>=6)?data.source:''),v??'','Pregunta '+(i+1));
 const selected=()=>Number(q('#jump')?.value??state().pos??state().index??0);
 function economic(){
  const k=txt(q('#workspace .num')).split('/')[0].trim(),prompt=txt(q('#question'));
  if(!prompt)return null;
  let ans='';
  if(q('.opts input[type=text]'))ans=q('.opts input[type=text]').value;
  else if(q('.opts .opt'))ans=all('.opts input:checked').map(i=>({valor:i.value,opción:txt(i.closest('label'))}));
  else if(q('.opts select'))ans=all('.opts select').map(x=>({concepto:txt(q('label',x.closest('.matchrow'))),...val(x)}));
  else if(q('.opts .chosen'))ans=all('.opts .chosen button').map(b=>txt(b).replace(/^\d+\.\s*/,''));
  const task=all('.opts .opt,.opts .ord button').map(txt);
  if(q('.opts select'))task.push(...all('option',q('.opts select')).filter(x=>x.value).map(x=>x.label));
  if(q('.visual'))task.push(txt(q('.visual'))||q('.visual svg')?.getAttribute('aria-label')||'');
  return {...context('economia-'+k,prompt,ans,txt(q('#workspace .section-title'))),task:task.length?task:undefined};
 }
 function writing(el){
  if(!el)return null;
  if(econ)return economic();
  if(el.closest('.exercise,.printItem')){
   const xs=all('.exercise textarea,.printItem textarea'),n=xs.indexOf(el);
   return numbered(n,el.value,txt(q('h2',el.closest('.exercise,.printItem'))));
  }
  if(phil){
   const qq=all('#main h2').map(txt).at(-1)||'';
   return context('fil-'+hash(qq),join(qq,passage()),el.value,txt(q('#nav [aria-pressed=true]')));
  }
  if(written||exam)return numbered(selected(),el.value,title());
  if(seq){
   const qq=txt(q('h1 + p'))||txt(q('label[for=draft]'));
   return context('texto-'+hash(qq),join(title(),qq),el.value);
  }
  const prompt=txt(q('.panel h2'))||title();
  return context('taller-'+hash(prompt),join(prompt,passage()),el.value);
 }
 const findField=()=>q('#answer,#draft,#written,#response,.opts input[type=text]');
 const isField=x=>x?.matches?.('#app textarea,#app input#answer,#main textarea#response,#workspace .opts input[type=text]');
 function draft(x){
  const p=pending.get(x);if(!p)return;
  clearTimeout(p.timer);pending.delete(x);
  report('draft',x.isConnected?writing(x):p.ctx)
 }
 const flush=()=>{for(const x of [...pending.keys()])draft(x)};
 on('focusin',e=>{if(isField(e.target)){
  const c=writing(e.target);if(c&&!prev.has(c.key))prev.set(c.key,{n:0,last:c.answer,help:!!visible(q('.feedback,#feedback,#model:not(button)'))})
 }},true);
 on('input',e=>{const x=e.target;if(!isField(x))return;
  clearTimeout(pending.get(x)?.timer);pending.set(x,{ctx:writing(x),timer:setTimeout(()=>draft(x),1500)});
 });
 on('focusout',e=>{if(isField(e.target))draft(e.target)},true);
 const match=x=>context('definicion-'+x.dataset.i,txt(q('b',x.closest('label'))),x.value,'Relacionar conceptos');
 function autoReview(index,points){
  const c=numbered(index,state().answers?.[index]??q('#answer')?.value??'',title());
  const score=points?.dataset.grade??points?.value;
  report('selection',c,{status:'Autoevaluación',selection:points?.matches('select')?val(points):txt(points),scoring:score,feedback:visible(q('.chain,#score'))});
 }
 function showModel(){
  const f=q('.feedback');if(!f||!visible(f))return;
  const i=selected(),x=numbered(i,state().answers?.[i]??q('#answer')?.value,title());
  report('solution',x,{help:join(txt(q('.feedback>strong')),txt(q('.feedback>p'))||txt(f),txt(q('.rubric'))),status:'Modelo consultado'});
 }
 on('change',e=>{
  const x=e.target;
  if(phil&&x.matches('select[data-i]'))report('selection',match(x),{selection:val(x)});
  if(econ&&x.matches('.opts input[type=radio],.opts input[type=checkbox],.opts select')){
   report('selection',economic(),{selection:x.tagName==='SELECT'?val(x):{valor:x.value,opción:txt(x.closest('label')),marcada:x.checked}});
  }
  if(written&&x.id==='mark')autoReview(selected(),x);
  if(europe&&x.matches('select[data-mark]')){
   const i=+x.dataset.mark;
   report('selection',writing(all('.exercise textarea')[i]),{status:'Autoevaluación',scoring:x.value,selection:val(x),feedback:txt(q('#score'))});
  }
  if(written&&x.id==='jump'&&q('.feedback'))showModel();
 });
 function judge(c){
  if(!c)return;
  const f=q('#feedback'),answer=visible(f);
  if(answer){
   const s=txt(q('strong',f));
   report('check',c,{status:s.startsWith('Correcto')?'ok':s.startsWith('Parcial')?'partial':'wrong',feedback:answer,scoring:s,expected:txt(q('p',f))});
  }else if(visible(q('#workspace [role=status]')))report('feedback',c,{feedback:txt(q('#workspace [role=status]'))});
 }
 let enter;
 if(econ){
  on('keydown',e=>{if(e.key==='Enter'&&isField(e.target)){flush();enter=economic()}},true);
  on('keydown',e=>{if(e.key==='Enter'&&enter){judge(enter);enter=null}});
 }
 function recall(){
  const g=state().g??0,t=title();
  return context('secuencia-'+g,join(t,txt(q('h1 + p')),(data.blocks||[])[g]?.title),all('.timeline button').map(x=>txt(x).replace(/^\d+\.\s*/,'')));
 }
 function detail(d,c){
  const label=txt(q('summary',d)),content=txt(d);
  if(!content||!label)return;
  if(seq&&q('#retry')&&q('p',d)){
   const found=answers.get(label);
   const answer=txt(q('p',d)).replace(/^A túa resposta: /,'');
   report('solution',found||context('pregunta-'+hash(label),label,answer),{help:content,feedback:content,status:'Revisión de error'});return;
  }
  if(phil&&d.closest('.node')){
   const label=txt(q('b',d.closest('.node')));
   report('hint',context('termino-'+hash(label),label),{help:content,status:'Definición'});return;
  }
  report('hint',c||context('axuda-'+hash(label),join(title(),label)),{help:content,status:label})
 }
 const choice=(t,extra='')=>context('pregunta-'+hash(join(t,extra)),join(t,extra),'',extra||t);
 let before;
 const contexts=new Map();
 on('click',e=>{
  const b=e.target.closest?.('button,summary');before=null;
  if(!b||b.disabled)return;
  flush();
  const x=findField(),source=x?writing(x):null;
  if(b.tagName==='SUMMARY'){
   if(econ&&b.parentElement.querySelector('#nums'))return;
   if(!b.parentElement.open)armed.set(b.parentElement,source||answers.get(title())||null);
   return;
  }
  const a=b.dataset.a||'',c=econ?economic():source;
  const options=all('[data-answer],[data-o],.answers button').map(txt);
  const titleNow=title();
  let label=titleNow,extra='';
  if(clima){
   label=txt(q('article h2'))||titleNow;
   if(a.startsWith('chart:')){
    const name=q('article svg')?.getAttribute('aria-label')||txt(q('article .meta span'));
    extra=name;
    try{
     const index=Number(txt(q('article .meta span')).match(/\d+/)?.[0])-1,row=JSON.parse(q('#data').textContent).charts[index];
     extra=join(name,'Temperaturas (°C) · '+row[2].join(', '),'Precipitacións (mm) · '+row[3].join(', '));
    }catch{}
   }
   if(a==='reveal')extra=txt(q('.flash p')).split(':')[0];
  }
  const old=state(),ctx=choice(label,extra);
  const i=selected();
  before={a,c,btn:txt(b),id:b.id,title:titleNow,options,ctx,selection:txt(b),order:!!b.closest('.ord,.chosen'),old:old.answers?{...old.answers}:{},
   i,preModel:!!visible(q('.feedback')),recall:seq&&q('#resetRecall')?recall():null,round:old.round?.type,deck:old.round?.deck?.length,
   matches:phil&&b.id==='reset'?all('select[data-i]').map(match):[],econAction:econ&&b.closest('.actions')&&txt(b)==='Corrixir'};
 },true);
 on('toggle',e=>{const d=e.target;if(armed.has(d)){if(d.open)detail(d,armed.get(d));armed.delete(d)}},true);
 on('click',e=>{
  const b=e.target.closest?.('button'),old=before;before=null;
  if(!b||!old)return;
  const {a,c,btn,id,ctx}=old;
  if(econ){
   if(old.order)report('selection',economic(),{selection:btn,previous:c.answer});
   if(old.econAction)judge(c);
   if(id==='doReset'){
    for(const entry of [...contexts.values()])report('reset',{...entry,answer:''},{previous:entry.answer,status:'Reinicio confirmado'});
    contexts.clear();
    report('reset',context('repaso','Reinicio del repaso'),{status:'Reinicio confirmado'});
   }
   if((id==='resultsBtn'||btn==='Diagnóstico')&&!q('#workspace .opts'))report('feedback',context('repaso','Diagnóstico del repaso'),{feedback:txt(q('#workspace'))});
   return;
  }
  if(phil){
   if(id==='model')report('solution',c,{help:txt(q('#feedback')),status:btn});
   if(id==='mark')all('select[data-i]').forEach((el,i)=>{
    const row=all('#result p')[i];if(row)report('check',match(el),{status:row.matches('.ok')?'ok':'wrong',feedback:join(txt(q('#result h3')),txt(row)),selection:val(el)});
   });
   if(id==='reset')for(const v of old.matches)if(v.answer)report('retry',v,{previous:v.answer,answer:'',status:btn});
   return;
  }
  if(written||exam){
   if((id==='deliver'||id==='submit')&&q('.feedback')&&!old.preModel){
    const len=questions.length||all('#jump option').length||Math.max(1,...Object.keys(old.old).map(k=>Number(k)+1));
    for(let i=0;i<len;i++)report('submit',numbered(i,old.old[i]??(old.i===i?c?.answer:'')??'',old.i===i?c?.question:null),{status:'Entrega escrita'});
    showModel();
   }else if(id==='model'&&!old.preModel&&visible(q('.feedback')))report('solution',c,{status:btn,help:txt(q('.feedback'))});
   else if((id==='prev'||id==='next'||b.hasAttribute('data-review'))&&q('.feedback'))showModel();
   else if(b.hasAttribute('data-grade'))autoReview(old.i,b);
   if(id==='next'&&q('.score'))report('feedback',context('resultado','Autoevaluación final'),{feedback:txt(q('#app'))});
   if((id==='restart'||id==='new')&&(!q('#restart')&&!q('#new')))for(const [i,t] of Object.entries(old.old))report('retry',numbered(+i,'',null),{previous:t,status:btn});
   return;
  }
  if(seq){
   if(id==='model'&&!old.preModel&&visible(q('.feedback')))report('solution',c,{help:txt(q('.feedback')),status:btn});
   if(b.hasAttribute('data-token')){
    const now=recall(),fb=visible(q('.feedback'));
    report('selection',now,{selection:b.dataset.token,previous:old.recall.answer});
    if(fb)report('check',now,{feedback:fb,status:fb.startsWith('Correcto')?'ok':'wrong'});
   }
   if(id==='resetRecall'&&old.recall)report('retry',recall(),{previous:old.recall.answer,status:btn});
   if(id==='retry')report('retry',context('balance-'+old.round,'Resultado de la ronda'),{status:btn});
   if(id==='next'&&q('#retry')){
    const f=q('.result,.score');
    report('feedback',context('balance-'+old.round,title()),{feedback:join(txt(f),txt(f?.nextElementSibling),txt(q('.blocks')))});
   }
  }
  if(b.hasAttribute('data-answer')||b.hasAttribute('data-o')||/^(answer|chart):/.test(a)){
   const f=q('.feedback,#feedback'),feedback=visible(f),status=f?.matches('.good')||/^Correcto/.test(feedback)?'ok':'wrong';
   ctx.answer=btn;answers.set(old.title,ctx);
   const digit=Number(b.dataset.answer??b.dataset.o??a.split(':')[1]);
   const selection={valor:digit,opción:btn};
   report(feedback?'check':'submit',ctx,{selection,task:old.options,feedback:feedback||undefined,status:feedback?status:'Respuesta registrada',mode:old.round||undefined});
  }
  if(clima){
   if(a==='reveal'&&btn.startsWith('Ver'))report('solution',ctx,{help:txt(q('.flash p')),status:btn});
   if(a==='again')report('retry',context('resultados','Ronda de práctica'),{status:btn});
  }
  if(europe){
   const f=visible(q('#feedback'))||visible(q('#model:not(button)'));
   if(id==='again'&&c)report('retry',{...c,answer:''},{previous:c.answer,status:btn});
   if(id==='check'&&c)report('check',c,{feedback:f,status:f.startsWith('Correcto')?'ok':'wrong'});
   if(id==='show'&&c&&f)report('solution',c,{help:f,status:btn});
   if(id==='correct'&&q('#models:not([hidden])'))all('.exercise textarea').forEach((x,i)=>{
    const answer=writing(x),node=all('#models .note')[i];
    report('submit',answer,{status:'Entrega escrita'});report('solution',answer,{help:join(txt(q('b',node)),txt(q('p',node)))});
   });
   if(b.matches('[data-pin],[data-shape],#rotate')){
    const prompt=txt(q('.panel h2'));
    report('selection',context('detalle-'+hash(prompt),prompt,btn),{selection:btn,feedback:txt(q('#detail'))});
   }
  }
 });
 let mo;
 if(clima){
  mo=new MutationObserver(()=>{
   if(!q('[data-a=again]'))return;
   report('feedback',context('resultados','Resultados de la ronda'),{feedback:txt(q('article.hero'))});
   for(const node of all('article:not(.hero)')){
    const t=txt(q('h2',node));
    if(t)report('feedback',context('pregunta-'+hash(t),t,txt(q('p',node)).replace(/^A túa resposta: /,'')),{feedback:txt(node),status:'Revisión de error'});
   }
  });
  mo.observe(q('#root'),{childList:true});
 }
 return {managed:true,flush,destroy(){flush();mo?.disconnect();ctrl.abort()},attempt(){}};
}

/* Actividades de inglés con corrección por etapas, ronda y trayectos. */
function adaptExtra(root,emit,opts={}){
 const doc=root?.ownerDocument||root,win=doc?.defaultView;
 if(!doc?.documentElement||typeof emit!=='function'||doc.documentElement.dataset.tribecaAudit==='explicit')return null;
 const q=(s,r=doc)=>r?.querySelector(s),all=(s,r=doc)=>Array.from(r?.querySelectorAll(s)||[]);
 if(!q('#screen,#app,#root'))return null;
 let family='';
 for(const node of doc.scripts){
  if(node.src||node.type&&!/javascript|^module$/.test(node.type))continue;
  const js=node.textContent;
  if(js.includes('function adaptExtra(')||js.includes('TRIBECA_EVIDENCE_335'))continue;
  if(q('#root')&&js.includes('function skillQs(')&&js.includes('pq5-town-known'))family='town';
  else if(q('#screen')&&js.includes('function recognitionQs(')&&js.includes('function beginPassage('))family='study';
  else if(q('#app')&&js.includes('function examCover(')&&js.includes('function bindSprites('))family='mock';
  else if(q('#screen')&&js.includes('function renderWriting(')&&js.includes('function grade()')&&js.includes('submitted=false;scores=[]'))family='exam50';
  if(family)break
 }
 if(!family)return null;
 const txt=e=>e?.innerText||'',t=(s,r)=>txt(q(s,r)),many=(s,r)=>all(s,r).map(txt).join('\n');
 const join=(...a)=>a.filter(Boolean).join('\n'),hash=s=>{let v=13;for(const c of String(s))v=(Math.imul(v,31)+c.codePointAt(0))>>>0;return v.toString(36)};
 const key='en-'+family+'-',item=(k,question,answer,more={})=>({key:key+k,question,answer,...more});
 const history=new Map(),dirty=new Map(),jobs=new Set(),ends=[],sheets=new Map();
 let closed=false,timer,writing,stepObserver,round;
 const score=e=>e?.matches('.bad,.wrong,.t4-bad')?'wrong':e?.matches('.good,.right,.t4-good')?'ok':'';
 function send(d,kind,info={}){
  if(!d||!d.question||closed)return;
  const prev=history.get(d.key);
  if(kind==='draft'&&prev===d.answer)return;
  const event={...d,version:opts.version||family,kind,source:'english-'+family,...info};
  if(prev!==undefined&&prev!==d.answer&&event.previous===undefined)event.previous=prev;
  if(event.answer!==undefined)history.set(d.key,event.answer);
  emit(event)
 }
 function bind(where,type,callback,capture=true){
  const handler=e=>{if(!closed&&e.isTrusted)try{callback(e)}catch{}};
  where.addEventListener(type,handler,capture);ends.push(()=>where.removeEventListener(type,handler,capture))
 }
 function later(e,fn,late=false){
  const j={e,fn,late};jobs.add(j);j.tm=setTimeout(()=>run(j),0)
 }
 function run(j){
  if(!jobs.delete(j))return;clearTimeout(j.tm);
  try{j.fn()}catch{}
 }
 function drafts(){clearTimeout(timer);for(const d of dirty.values())send(d,'draft');dirty.clear()}
 function flush(){for(const j of [...jobs])run(j);drafts()}
 function criteria(){return all('.checklist input,[data-mark]').map(x=>(x.checked?'☑ ':'☐ ')+txt(x.closest('label')).trim())}
 function write(){
  const x=q('#draft,#writing');
  if(!x)return writing&&{...writing,criteria:criteria()};
  const box=x.closest('.panel,article');
  const prompt=join(t('h2',box),t('p:not(.muted)',box));
  return writing=item('text-'+hash(prompt),prompt,x.value,{criteria:criteria()})
 }
 function task(row){
  if(!row)return;
  const box=row.closest('article,.panel'),x=q('input',row);
  if(row.matches('.micro,.review')){
   if(!x)return;
   return item(x.id,join(t('label',row),x.id.startsWith('r')?t('p.example',box):''),x.value)
  }
  const header=t('h2',box),prompt=t('label,p[id^=label-]',row),selected=q('button[aria-pressed=true]',row);
  const a=x?.type==='radio'?q('input:checked',row)?.value||'':x?.value??txt(selected);
  const audio=t('.audio h3',box);
  const id=x?.name||x?.id||hash(header+'|'+prompt);
  return item(id+(/^li\d+$/.test(id)?'/'+hash(join(audio,prompt)):''),join(header,audio,prompt,t('.passage',box),t('p.note',box),t('.bank',box)),a)
 }
 function prompt(){
  const at=q('#reply')?.closest('article'),label=at?t('h2',at):t('#q,h2.q,#root article h2');
  const context=t('p.passage')||t('.enter > .note');
  const value=q('#reply,#answer')?.value??q('.opt.selected')?.dataset.value??'';
  if(!label)return;
  return item('q-'+hash(join(label,context)),join(label,context),value)
 }
 function field(x){
  if(!x)return;
  if(x.matches('#draft,#writing'))return write();
  if(x.matches('#reply,#answer'))return prompt();
  return task(x.closest('.review,.micro,.item,.examitem'))
 }
 function recordSheet(){
  for(const row of all('.item,.examitem')){
   if(!q('input,button',row))continue;
   const d=task(row);if(d)sheets.set(d.key,d)
  }
 }
 function submit(){
  for(const d of sheets.values())send(d,'submit',{status:'Entregado'});
  const model=t('#app .panel > .note:not(details)');
  const feedback=join(t('.score'),many('.scoregrid,.score + p,.score + p + p'),model);
  send(write()||item('result','Exam results',''),'submit',{feedback,scoring:t('.score'),status:'Entrega · revisión de la redacción pendiente'});
  if(model&&writing)send(write(),'solution',{help:model})
 }
 function review(){
  for(const row of all('.item:has(.review)')){
   const fb=t('.review',row);
   if(fb)send(task(row),'feedback',{feedback:fb,status:fb.includes('✓')?'ok':'wrong'})
  }
  if(q('#writing[readonly]'))send(write(),'feedback',{feedback:many('.panel .muted')})
 }
 function mapData(){
  const mode=t('.t4-tabs .t4-selected'),level=q('[data-t4-level],[data-t4-goal]')?.value||'';
  const num=t('.t4-settings span:first-of-type'),step=t('.t4-instruction-meta small');
  const task=t('[data-t4-instruction]'),position=q('[data-t4-trail]')?.getAttribute('points')?.split(' ').at(-1)||'';
  const k=hash(join(mode,num,level,step,task,position));
  return item('map-'+k,join(mode,num,step,task,t('[data-t4-facing]')),'',{variant:join(mode,level,num),task:position?'Punto de partida · '+position:undefined})
 }
 function mapAction(e,code,b){
  const [action,value]=code.split(':'),d=mapData();
  const choice=b?.getAttribute('aria-label')||txt(b)||e.key;
  const selection={opción:choice,valor:value};
  if(action==='hint')later(e,()=>send(d,'hint',{help:t('[data-t4-message]')}));
  if(action==='restart'||action==='skip')send(d,'retry',{selection});
  if(action==='answer'||action==='quiz')later(e,()=>{
   const fb=q('[data-t4-message]');
   send(d,'check',{answer:choice,selection,feedback:txt(fb)||t('.t4-arrive.t4-correct'),status:score(fb)||'ok'})
  });
  if(action!=='move'||!q('.t4-controls')||q('.t4-controls button:disabled'))return;
  const moved={...d,answer:choice,selection};
  later(e,()=>{
   const fb=q('[data-t4-message]'),motion=q('.t4-controls button:disabled');
   const position=q('[data-t4-trail]')?.getAttribute('points')?.split(' ').at(-1)||'';
   const task=join(d.task,'Destino · '+position);
   if(!motion)return send(moved,'check',{feedback:txt(fb),status:score(fb),task});
   send(moved,'selection',{task});
   const explorer=q('#townExplorer');
   if(!explorer)return;
   stepObserver?.disconnect();
   stepObserver=new win.MutationObserver(()=>{
    if(!explorer.isConnected||q('[data-t4-message]')===fb)return;
    stepObserver.disconnect();
    const status=q('[data-t4-message]');
    const message=txt(status)||t('.t4-arrive.t4-correct');
    if(message)send(moved,'feedback',{feedback:message,status:score(status)||'Revisión del trayecto',task})
   });
   stepObserver.observe(explorer,{subtree:true,childList:true})
  })
 }
 function details(e,b){
  const panel=b.parentElement;if(panel.open)return;
  const tag=txt(b);let rows=[];
  if(q('#writing',panel.parentElement)||q('#draft',panel.parentElement))rows=[write()];
  else if(panel.matches('.t4-route,.t4-help'))rows=[mapData()];
  else if(/transcript/i.test(tag)){
   rows=all('.item,.examitem').filter(r=>q('input,button',r)).map(task);
   if(!rows.length&&q('#q'))rows=[prompt()]
  }
  later(e,()=>{
   if(!panel.isConnected||!panel.open)return;
   if(panel.matches('details.note:has(.examitem)')){
    const section=Number(tag.match(/\d+/)?.[0])-1;
    all('.examitem',panel).forEach((row,i)=>{
     const k='e'+section+'-'+i,answer=sheets.get(key+k)||item(k,t('b',row),'');
     const fb=q('p',row);
     send(answer,'feedback',{status:score(fb),feedback:many('p',row),scoring:tag})
    });
    return
   }
   if(!rows.length)rows=[item('guide-'+hash(tag+'|'+t('h2')),tag,'')];
   for(const d of rows)send(d,/model|answer|example/i.test(tag)?'solution':'hint',{help:txt(panel)})
  },true)
 }
 function verify(e,b,action){
  const d=prompt();
  if(!d)return;
  const pick=b?.matches('[data-value],[data-a=choice],[data-i]');
  const selection=pick?{opción:txt(b),valor:b.dataset.value??b.dataset.v??b.dataset.i}:undefined;
  const answer=action==='skip'?'':pick?b.dataset.value??b.dataset.v??txt(b):d.answer;
  later(e,()=>{
   const fb=q('#feedback,.feedback');
   const feedback=join(txt(fb),t('#explain:not([hidden])'));
   if(!feedback&&pick)return send(d,'selection',{answer,selection});
   if(!feedback)return;
   send(d,score(fb)?'check':'feedback',{answer,feedback,selection,status:action==='skip'?'Omitida':score(fb)})
   if(family==='mock'&&q('#auto:not([hidden])')){
    round?.disconnect();
    round=new win.MutationObserver(()=>{
     if(fb?.isConnected)return;
     round.disconnect();
     const points=t('.score');
     if(points)send(item('round',t('h2')||'Resultado',''),'feedback',{feedback:join(points,t('.score + p')),scoring:points})
    });
    round.observe(q('#app'),{childList:true})
   }
  })
 }
 function builder(e,b){
  const clue=t('#app h2'),words=()=>all('[data-remove]').map(txt);
  const d=item('sentence-'+hash(clue),join(clue,t('#app .muted')),words().join(' '));
  const selection={opción:txt(b),operación:b.matches('[data-remove]')?'quitar':'añadir',posición:b.dataset.remove??b.dataset.add};
  if(b.id==='check')return later(e,()=>{
   const fb=q('#feedback');
   send(d,score(fb)?'check':'feedback',{feedback:txt(fb),status:score(fb)})
  });
  if(b.id==='reset')return send(d,'retry',{answer:'',previous:d.answer});
  later(e,()=>send(d,'selection',{previous:d.answer,answer:words().join(' '),selection}))
 }
 function click(e){
  const b=e.target.closest('button,summary');
  if(!b||b.disabled)return;
  drafts();
  const a=b.dataset.a||b.id;
  if(b.matches('summary'))return details(e,b);
  if(family==='mock'){
   if(b.matches('[data-card]')&&b.getAttribute('aria-expanded')!=='true'){
    const word=t('.word',b);
    return later(e,()=>send(item('word-'+hash(word),word,''),'solution',{help:t('small',b)}))
   }
   if(a==='reveal'){
    const label=join(t('#app h2'),t('.sentence'));
    return later(e,()=>send(item('grammar-'+hash(label),label,''),'hint',{help:join(t('.note'),t('.table'))}))
   }
   if(q('.wordtray')&&b.matches('[data-add],[data-remove],#reset,#check'))return builder(e,b)
  }
  if(b.dataset.t4)return mapAction(e,b.dataset.t4,b);
  if(b.matches('[data-index]')){
   const d=task(b.closest('.item')),v=txt(b);
   send(d,'selection',{answer:v,selection:{opción:v,valor:b.dataset.option},previous:d.answer});return
  }
  if(['check','choice','skip'].includes(a)||b.matches('[data-i],[data-value]'))return verify(e,b,a);
  if(a==='flipCard'||a==='flip'){
   const word=t('.front strong,.face h1');
   if(!word||b.getAttribute('aria-pressed')==='true'||txt(b)==='Hide')return;
   later(e,()=>send(item('card-'+hash(word),word,''),'solution',{help:many('.back strong,.face p')}))
  }
  if(a==='know'||a==='unknown'){
   const word=t('.face h1');
   send(item('card-'+hash(word),word,txt(b)),'review',{status:'Autoevaluación'})
  }
  if(a==='model'){
   const d=write();later(e,()=>{
    const help=t('#review:not([hidden])');
    send(d,help?'solution':'feedback',help?{help,criteria:criteria()}:{feedback:t('#count')})
   })
  }
  if(a==='transcript'&&/^Show/i.test(txt(b))){
   const rows=all('.review',b.closest('article')).map(task);
   later(e,()=>{for(const r of rows)send(r,'hint',{help:t('article:has([data-a=transcript]) p.example')})})
  }
  if(a==='resetreading'||a==='resetlistening'){
   for(const row of all('.review',b.closest('article'))){const d=task(row);if(d)send(d,'retry',{previous:d.answer,answer:''})}
  }
  if(b.matches('[data-micro]')||/^[rl]:\d+$/.test(a)||a==='mark'){
   const rows=a==='mark'?all('.examitem').map(task):[task(b.closest('.review,.micro'))];
   later(e,()=>{for(const d of rows){
    if(!d)continue;
    const id=d.key.slice(key.length).split('/')[0],x=doc.getElementById(id);
    const fb=q('p.good,p.bad,p[role=status]',x?.closest('.micro,.review,.examitem'));
    if(txt(fb))send(d,score(fb)?'check':'feedback',{feedback:txt(fb),status:score(fb)})
   }})
  }
  if(a==='back'&&q('#q')){
   const d=prompt();later(e,()=>{if(q('#resume'))send(d,'hint',{help:many('.rule')})})
  }
  if(a==='retry'){send(item('retry',t('h2')||'Reintento',''),'retry',{status:'Nuevo intento'});sheets.clear();writing=null}
  if(family==='mock'||family==='exam50'){
   if(['next','prev','review'].includes(a)){
    if(!q('.item .review'))recordSheet();
    later(e,()=>{if(q('.item .review,#writing[readonly]'))review()})
   }
   if(a==='submit'||a==='finish'){
    writing=write();
    later(e,()=>{
     if(q('.score'))submit();
     else if(t('#notice'))send(writing,'feedback',{feedback:t('#notice')})
    })
   }
  }
  if(a==='next'||a==='choice')later(e,()=>{
   const score=t('.result,.score');
   if(score)send(item('round',t('h2')||'Resultado',''),'feedback',{feedback:join(score,t('.result + p')),scoring:score})
  })
 }
 bind(doc,'input',e=>{
  const x=e.target;
  if(!x.matches('textarea:not([readonly]),input:not([type]),input[type=text]'))return;
  const d=field(x);if(!d)return;
  dirty.set(d.key,d);clearTimeout(timer);timer=setTimeout(drafts,2100)
 });
 bind(doc,'focusout',drafts);
 bind(doc,'change',e=>{
  const x=e.target;
  if(x.matches('.checklist input,[data-mark]')){
   const pick={opción:txt(x.closest('label')),marcada:x.checked};
   later(e,()=>send(write(),'selection',{selection:pick,criteria:criteria(),scoring:t('#final')||undefined}))
  }
  if(x.matches('.examitem input[type=radio]'))send(field(x),'selection',{selection:{opción:txt(x.closest('label')),valor:x.value}});
 });
 bind(doc,'click',click);
 bind(doc,'keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('#reply,#answer')&&!e.target.readOnly){drafts();verify(e,e.target,'check')}
  if(e.target.closest('#townExplorer')&&!e.target.matches('input,select,textarea')){
   const a={ArrowUp:'F',ArrowLeft:'L',ArrowRight:'R',ArrowDown:'U'}[e.key];
   if(a&&q('[data-t4="move:'+a+'"]'))mapAction(e,'move:'+a)
  }
 });
 for(const type of ['click','change','keydown'])bind(win,type,e=>{for(const j of [...jobs])if(j.e===e&&!j.late)run(j)},false);
 return {managed:true,flush,attempt(){},destroy(){flush();closed=true;stepObserver?.disconnect();round?.disconnect();ends.forEach(f=>f())}}
}

/* Respuestas en los formularios del aula. Cada campo se vincula a su pregunta,
   incluida la entrega desde teclado, los emparejamientos y el esquema móvil. */
function adaptNativo(root,emit,opts={}){
 const group='[data-exam-q],[data-quiz-q],[data-t133-zone]';
 if(!root.querySelector(group))return null;
 const ctrl=new AbortController(),on=(kind,f)=>root.addEventListener(kind,f,{capture:true,signal:ctrl.signal});
 const items=()=>[...root.querySelectorAll(group)], rows=new Map(), queue=new Map();
 const text=e=>(e?.innerText||e?.textContent||'').trim();
 const key=e=>e.hasAttribute('data-exam-q')?'exam:'+e.dataset.examQ:e.hasAttribute('data-quiz-q')?'quiz:'+e.dataset.quizQ:'schema:'+e.dataset.t133Zone;
 const label=e=>text(e.labels?.[0]?.querySelector('span'))||text(e.labels?.[0])||e.getAttribute('aria-label')||e.name||e.id;
 const question=q=>{
   let x=[...q.querySelectorAll('.exam-exercise-title,legend,.wb-sentence,.wb-task p,.wb-prompt,.native-quiz-question-title,.exam-question-image img')].map(e=>e.alt||text(e)).filter(Boolean);
   if(!x.length&&q.hasAttribute('data-t133-zone'))x=[q.getAttribute('aria-label')||q.querySelector('input')?.getAttribute('aria-label')];
   if(!x.length){const c=q.cloneNode(true);for(const i of c.querySelectorAll('input,textarea,select,button,[data-exam-feedback],[data-quiz-feedback],.exam-options,.native-quiz-options'))i.remove();x=[text(c)]}
   return x.filter(Boolean).join('\n')||key(q)
 };
 function value(q){
   const fields=[...q.querySelectorAll('input[type=text],input:not([type]),input[type=number],input[type=radio],input[type=checkbox],textarea,select')];
   if(!fields.length)return q.dataset.itemText||'';
   if(fields.every(e=>['radio','checkbox'].includes(e.type)))return fields.filter(e=>e.checked).map(e=>({valor:e.value,opción:label(e)}));
   const a=fields.map((e,i)=>e.tagName==='SELECT'?{campo:text(e.closest('label')?.querySelector('span,strong'))||e.getAttribute('aria-label')||String(i+1),valor:e.value,opción:e.selectedOptions[0]?.label||''}:e.value);
   return a.length===1?a[0]:a
 }
 function info(q){
  const k=key(q);
  if(!rows.has(k))rows.set(k,{key:k,question:question(q),n:0,help:false});
  return rows.get(k)
 }
 function result(q){
   if(q.matches('.is-partial'))return 'partial';
   if(q.matches('.is-correct'))return 'ok';
   if(q.matches('.is-wrong,.is-incorrect'))return 'wrong';
   return 'pending'
 }
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function send(q,kind,answer,more={}){
   const h=info(q),test=kind==='submit',k=h.key;
   clearTimeout(queue.get(k)?.timer);queue.delete(k);
   if((kind==='draft'||kind==='selection')&&same(h.prev,answer))return;
   const previous=test?h.checked??(same(h.prev,answer)?undefined:h.prev):h.prev;
   emit({key:k,question:h.question,version:opts.version,kind,source:'formulario',assisted:h.help,answer,previous,attempt:h.n+1,...more});
   h.prev=answer;
   if(test){h.n++;h.help=true;h.checked=answer}
 }
 const show=q=>{const r=q.querySelector('[data-exam-feedback],[data-quiz-feedback]');return r&&!r.hidden?text(r):''};
 function draft(q){
  const r=queue.get(key(q));if(!r)return;
  send(q,'draft',r.answer,q.hasAttribute('data-t133-zone')?{status:result(q),feedback:text(root.querySelector('.schema-live-feedback'))}:{})
 }
 function flush(){for(const r of [...queue.values()])draft(r.q);drain()}
 for(const q of items())info(q).prev=value(q);
 on('input',e=>{
   const q=e.target.closest(group);if(!q||!e.isTrusted||!e.target.matches('input:not([type]),input[type=text],input[type=number],textarea'))return;
   const k=key(q);clearTimeout(queue.get(k)?.timer);
   queue.set(k,{q,answer:value(q),timer:setTimeout(()=>draft(q),1900)})
 });
 on('focusout',e=>{const q=e.target.closest(group);if(q)draft(q)});
 on('change',e=>{
   const q=e.target.closest(group);if(!q||!e.isTrusted||!e.target.matches('select,[type=checkbox],[type=radio]'))return;
   send(q,'selection',value(q),{selection:{opción:e.target.tagName==='SELECT'?e.target.selectedOptions[0]?.label:label(e.target),valor:e.target.value,marcada:e.target.tagName==='SELECT'?!!e.target.value:e.target.checked}})
 });
 const waiting=new Set();
 function drain(){
   for(const q of waiting){
    waiting.delete(q);if(!q.isConnected)continue;
    if(q.hasAttribute('data-t133-zone')){
     const x=value(q);if(!same(info(q).prev,x))send(q,'selection',x,{status:result(q),feedback:text(root.querySelector('.schema-live-feedback'))});
    }
    const feedback=show(q);
    if(feedback)send(q,'submit',value(q),{feedback,status:/pendiente de valoraci/i.test(feedback)?'pending':result(q)})
   }
 }
 const observer=new MutationObserver(records=>{
  let schema=false;
  for(const rec of records){
   const x=rec.target.nodeType===1?rec.target:rec.target.parentElement;
   if(!x)continue;
   if(x.closest('.schema-complete-feedback')&&rec.type==='childList'&&Array.from(rec.addedNodes).some(e=>e.matches?.('.schema-answer-review')||e.querySelector?.('.schema-answer-review')))schema=true;
   const q=x.closest(group);if(!q)continue;
   if(q.hasAttribute('data-t133-zone')&&rec.attributeName==='data-item-text')waiting.add(q);
   if(x.matches('[data-exam-feedback],[data-quiz-feedback]')&&(rec.type==='childList'||rec.attributeName==='hidden'))waiting.add(q)
  }
  drain();
  if(schema){
   const feedbacks=root.querySelectorAll('.schema-answer-review li');
   items().filter(q=>q.hasAttribute('data-t133-zone')).forEach((q,i)=>send(q,'submit',value(q),{feedback:text(feedbacks[i]),status:result(q)}))
  }
 });
 observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-item-text']});
 on('click',e=>{
   if(!e.isTrusted)return;
   const b=e.target.closest('button,summary');if(!b)return;
   const opt=b.closest('[data-t133-item]');
   if(opt){emit({kind:'selection',source:'formulario',version:opts.version,key:'schema:banco',question:'Selección de etiquetas del esquema',answer:text(opt),selection:text(opt)});return}
   if(b.matches('[data-t133-reset],[data-t130-retake-quiz],[data-t129-retake-exam]')){
    const prior=items().map(q=>[q,value(q)]);
    setTimeout(()=>{const list=items();prior.forEach(([old,a],i)=>{const q=list[i];if(q&&(!same(a,value(q))||q!==old))send(q,'retry',value(q),{previous:a})})},0)
   }
   const q=b.closest(group);
   if(q&&b.matches('summary')&&!b.parentElement.open){
    const x=value(q),el=b.parentElement;
    setTimeout(()=>{if(el.open){info(q).help=true;send(q,'hint',x,{help:text(el)})}},0)
   }
 });
 return {managed:true,flush,destroy(){flush();observer.disconnect();ctrl.abort()},attempt(){}}
}

/* Los marcos opacos no pueden abrir confirmaciones nativas. La aceptación
   solo vale para el mismo botón, el mismo mensaje y una única repetición. */
function confirmacionAula(){
 if(window.parent===window||typeof HTMLDialogElement==='undefined')return;
 let gesture=null,accepted=null,box=null;
 window.addEventListener('click',e=>{
   if(!e.isTrusted)return;
   const control=e.target.closest?.('button,input[type=button],input[type=submit],[role=button]');
   gesture=control;
   setTimeout(()=>{if(gesture===control)gesture=null},0)
 },true);
 const original=window.confirm;
 window.confirm=function(message){
  const msg=String(message);
  if(accepted!==null){
   if(msg!==accepted)return false;
   accepted=null;return true
  }
  const b=gesture;
  if(!b||!b.isConnected||!document.body||b.disabled)return false;
  if(box?.open)return false;
  const gl=document.documentElement.lang==='gl',en=document.documentElement.lang.startsWith('en');
  const dialog=document.createElement('dialog');box=dialog;
  dialog.dataset.tribecaAudit='off';dialog.setAttribute('aria-label',gl?'Confirmación':en?'Confirmation':'Confirmación');
  dialog.style.cssText='max-width:min(28rem,90vw);border:1px solid #d5ccba;border-radius:16px;background:#fffdf6;color:#152842;box-shadow:0 12px 66px #15284240;padding:1.2rem;font:16px/1.5 system-ui;box-sizing:border-box;overflow-wrap:anywhere';
  const p=document.createElement('p');p.textContent=msg;p.style.cssText='font:inherit;margin:0 0 1rem;color:inherit';
  const buttons=document.createElement('div');buttons.style.cssText='display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px';
  const add=(label,primary)=>{
   const el=document.createElement('button');el.type='button';el.textContent=label;
   el.style.cssText='background:'+(primary?'#143d41':'#edece5')+';color:'+(primary?'white':'#152842')+';border:0;border-radius:10px;padding:10px 16px;font:inherit;width:auto;min-height:44px';
   el.addEventListener('click',event=>{
    event.preventDefault();event.stopPropagation();if(!event.isTrusted)return;
    dialog.close();dialog.remove();gesture=null;
    if(!primary||!b.isConnected||b.disabled)return;
    accepted=msg;
    try{b.click()}finally{accepted=null}
   });
   buttons.append(el);return el
  };
  const cancel=add(en?'Cancel':'Cancelar',false);add(en?'Confirm':'Confirmar',true);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.append(p,buttons);document.body.append(dialog);
  try{dialog.showModal();cancel.focus()}catch{dialog.remove();return original.call(window,msg)}
  return false
 }
}

/* Laboratorios científicos, mecanismos y cuadernos numéricos de las ediciones previas.
   Se guardan configuraciones elegidas y resultados, sin trazar el movimiento continuo. */
function adaptLab(root,emit,opts={}){
  if(!root?.documentElement||root.documentElement.dataset.tribecaAudit==='explicit')return null;
  const one=(s,node=root)=>node?.querySelector(s);
  const all=(s,node=root)=>Array.from(node?.querySelectorAll(s)||[]);
  const id=k=>root.getElementById(k);
  const plain=x=>x?.textContent?.trim()||'';
  const text=x=>x&&!x.closest('[hidden],dialog:not([open])')?(x.innerText||'').trim():'';
  const tx=k=>text(id(k));
  const join=(...xs)=>xs.filter(Boolean).join('\n');
  const selected=k=>id(k)?.selectedOptions?.[0]?.label||'';
  const value=k=>{const el=id(k);return el?.type==='checkbox'?el.checked:el?.tagName==='SELECT'?{opción:selected(k),valor:el.value}:el?.value??''};
  const titles={
    'Preparación guiada y diagnóstico':['diagnostico','#resp'],
    'Preparación y diagnóstico':['preparacion','#diagnostic'],
    '02 · Taller de densidad':['densidad','#app .q'],
    'La tabla periódica, a tu alcance':['tabla','#answerForm'],
    '04 · Taller de gráficas de cambios de estado':['grafica','#segment'],
    'Taller de ecuaciones y ajustes':['ajuste','#equation [data-index]'],
    'Laboratorio de reacciones químicas':['reaccion','#collisionSvg'],
    'Laboratorio de moléculas 3D':['molecula','#builder output'],
    'Laboratorio de cristales 3D':['cristal','#crForm'],
    'Laboratorio de mecanismos':['mecanismos','#newQuiz'],
    '03 · Laboratorio cinético-molecular':['particulas','#app [data-s]'],
    'Taller de cálculos químicos':['calculo','#massref']
  };
  const [family,marker]=Object.prototype.hasOwnProperty.call(titles,root.title)?titles[root.title]:[];
  if(!family||!one(marker))return null;
  const source='laboratorio-'+family;
  const version=opts.version||source;
  const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(36)};
  const snap=(name,prompt,answer,variant='',extra={})=>{
    if(!prompt)return null;
    return {key:family+'-'+name+'-'+hash(variant||prompt),question:prompt,answer,variant,...extra};
  };
  const hooks=[],seen=new Map(),examined=new Map(),dirty=new Map(),asks=new Map(),attempts=new Map(),assisted=new Set(),pending=new WeakMap(),opening=new WeakSet();
  let stopped=false,clock,parameterClock,parameter,drag=null;
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const send=(x,kind,extra={})=>{
    if(!x||stopped)return;
    const k=x.key;
    dirty.delete(k);
    if(kind==='draft'&&seen.has(k)&&same(seen.get(k),x.answer))return;
    const check=kind==='check'||kind==='review';
    const before=check?(asks.get(k)??examined.get(k)??seen.get(k)):seen.get(k);
    const event={...x,kind,source,version,assisted:assisted.has(k),...extra};
    if(before!==undefined&&event.previous===undefined)event.previous=before;
    if(check){event.attempt=(attempts.get(k)||0)+1;attempts.set(k,event.attempt);examined.set(k,event.answer);asks.delete(k)}
    if(kind==='hint'||kind==='solution'){assisted.add(k);asks.set(k,event.answer);event.assisted=true}
    if(event.answer!==undefined)seen.set(k,event.answer);
    for(const f of ['help','feedback','scoring','variant','label','task'])if(!event[f])delete event[f];
    try{emit(event)}catch{}
  };
  function flushParameter(){
    clearTimeout(parameterClock);if(!parameter)return;
    const {x,detail}=parameter;parameter=null;
    if(!same(seen.get(x.key),x.answer))send(x,'selection',detail);
  }
  function flush(){
    clearTimeout(clock);flushParameter();
    for(const x of [...dirty.values()])send(x,'draft');
  }
  const listen=(type,fn,capture=false)=>{
    const cb=e=>{if(!stopped&&e.isTrusted)try{fn(e)}catch{}};
    root.addEventListener(type,cb,capture);hooks.push(()=>root.removeEventListener(type,cb,capture));
  };
  const params=names=>Object.fromEntries(Object.entries(names).filter(([k])=>id(k)).map(([k,l])=>[l,value(k)]));
  const visibleChoice=selector=>text(one(selector));
  const label=b=>b?.getAttribute('aria-label')||visibleLabel(b);
  const visibleLabel=b=>b?.tagName==='BUTTON'?text(b):plain(b?.labels?.[0])||b?.id||'';
  const shape=family==='cristal'||family==='molecula';
  const clockwork=family==='mecanismos';
  function apparatus(group){
    if(shape){
      const what=tx('molTitle')||tx('modelTitle');
      return snap('modelo',what,params({mol:'Molécula',size:'Tamaño',particle:'Partícula',copies:'Copias',zoom:'Zoom',space:'Separación',bonds:'Enlaces',electrons:'Electrones',labels:'Etiquetas',style:'Estilo'}),what,{feedback:join(tx('particleInfo'),tx('countInfo'),tx('molInfo'),tx('explain'))});
    }
    if(clockwork){
      const what=tx('title')||selected('choose');
      const values=params({speed:'Velocidad',labels:'Etiquetas'});
      for(const field of all('[data-param]'))values[field.getAttribute('aria-label')||field.dataset.param]=field.value;
      values.Sentido=tx('reverse');values.Estado=tx('status');
      return snap('montaje',what,values,what,{feedback:join(tx('metrics'),tx('formula'),tx('direction'),tx('rate'))});
    }
    if(family==='reaccion'&&group==='choque')return snap('choque','Condiciones de la colisión',params({temp:'Temperatura',conc:'Concentración',surface:'Superficie',cat:'Catalizador',orientation:'Orientación'}),'',{feedback:tx('collisionResult')});
    if(family==='reaccion')return snap('cambio',tx('eq')||selected('reaction'),params({reaction:'Reacción',timeline:'Avance'}),selected('reaction'),{feedback:join(tx('phase'),tx('count'),tx('why'))});
    if(family==='particulas')return snap('estado','Partículas en movimiento',{Estado:visibleChoice('[data-s].primary'),Agitación:value('temp'),Indicador:tx('tv'),Acción:tx('pause')},'',{feedback:tx('explain')});
    if(family==='grafica')return snap('tramo','Gráfica de cambios de estado',{Sustancia:selected('sub'),Proceso:visibleChoice('#app .primary:is(#cool,#heat)'),Tramo:visibleChoice('label[for=segment]')},selected('sub'),{feedback:visibleChoice('.note')});
  }
  function model(){
    const a=Object.fromEntries(all('#builder output').map(o=>[o.dataset.s,plain(o)]));
    a.Fórmula=tx('built');return snap('componer',tx('target'),a);
  }
  function equation(){
    const fields=all('#equation input[data-index]');
    const a=Object.fromEntries(fields.map((el,i)=>[(i+1)+' · '+label(el),el.value]));
    const work=join(tx('title'),tx('equation'));
    const count=id('guided')?.hidden?'':join(tx('counts'),tx('masses'));
    return snap('coeficientes',work,a,work,{mode:selected('mode'),feedback:count});
  }
  function task(){
    switch(family){
      case 'diagnostico':return snap('respuesta',tx('question'),value('resp'));
      case 'preparacion':return snap('respuesta',tx('q'),value('answer'));
      case 'densidad':return snap('valor',join(visibleChoice('.q'),visibleChoice('.q + .note'),visibleChoice('label[for=answer]')),value('answer'));
      case 'molecula':return snap('respuesta',tx('mq'),value('ma'));
      case 'cristal':return snap('respuesta',tx('crQ'),value('crA'));
      case 'calculo':return snap('paso',join(tx('q'),tx('equ'),tx('note'),tx('step'),tx('ask'),tx('unit')),value('answer'),'',{mode:selected('mode')});
      case 'grafica':return id('a')?snap('prueba',join(selected('sub'),visibleChoice('#app .primary:is(#cool,#heat)'),visibleChoice('#practice h3')),value('a')):null;
      case 'mecanismos':return id('answer')?snap('reto',join(tx('title'),visibleChoice('#quiz p'),visibleChoice('#quiz label')),value('answer'),'',{task:apparatus()?.answer}):null;
      case 'ajuste':return equation();
      case 'reaccion':return snap('evidencia',join(selected('lab'),tx('before'),visibleChoice('label[for=evidence]')),value('evidence'),selected('lab'));
      case 'tabla':{
        if(id('challenge')?.hidden)return null;
        const pos=all('#grid button').findIndex(v=>v.classList.contains('sel'));
        const variant=tx('prompt')+(pos>=0?' · Casilla '+(pos+1):'');
        return snap('reto',join(tx('prompt'),tx('card')),id('answerForm')?.hidden?'':value('answer'),variant);
      }
    }
  }
  const reply=el=>el?.matches?.('#resp,#answer,#ma,#crA,#a,#equation [data-index]');
  const frameAnswer=()=>({molecula:'mfeedback',cristal:'crFeedback',reaccion:'observation',calculo:'result'}[family]||'feedback');
  function score(x,idName=frameAnswer(),extra={}){
    const area=id(idName),feedback=text(area);
    if(!feedback||!x)return;
    const invalid=/^(?:Introduce|Escribe|Responde y)/i.test(feedback);
    const ok=area?.matches('.ok,.good')||/^(?:✓|Correcto\b)/.test(feedback);
    const status=invalid?'form':ok?'ok':'wrong';
    const details=family==='densidad'?tx('solution'):family==='calculo'?tx('history'):family==='ajuste'?x.feedback:family==='tabla'?tx('info'):'';
    const scoring=idName==='buildFeedback'?tx('buildScore'):family==='densidad'?visibleChoice('#solution + .muted'):tx('score')||tx('crScore')||tx('mscore')||(family==='diagnostico'?tx('result'):'');
    send(x,invalid?'feedback':'check',{status,feedback:join(feedback,details),scoring,...extra});
  }
  const isParam=el=>el?.matches?.('[data-param],#sub,#segment,#temp,#speed,#labels,#choose,#size,#mol,#copies,#zoom,#space,#bonds,#electrons,#style,#particle,#reaction,#timeline,#conc,#surface,#cat,#orientation');
  const group=el=>el?.matches('#temp,#conc,#surface,#cat,#orientation')?'choque':'';
  function beforeInput(e){
    const el=e.target;
    if(reply(el)){
      const x=task();if(x&&!seen.has(x.key))seen.set(x.key,x.answer);
    }else if(isParam(el)){
      const x=apparatus(group(el));if(x&&!seen.has(x.key))seen.set(x.key,x.answer);
    }
  }
  function input(e){
    const el=e.target;
    if(reply(el)){
      const x=task();if(!x)return;
      dirty.set(x.key,x);clearTimeout(clock);clock=setTimeout(flush,1800);
    }
    if(el?.type==='range'&&isParam(el)){
      const x=apparatus(group(el));if(!x)return;
      parameter={x,detail:{label:label(el),selection:el.value}};
      clearTimeout(parameterClock);
      // Algunos montajes sustituyen su propio deslizador antes de que llegue "change".
      if(!el.isConnected)parameterClock=setTimeout(flushParameter,220);
    }
  }
  function change(e){
    const el=e.target;
    if(reply(el)){flush();return}
    if(el.matches('#mode,#kind,#block,#scope,#lab,#evidence')||family==='ajuste'&&el.id==='choose'){
      const x=task()||snap('modo',root.title,value(el.id));
      const fields={selection:value(el.id),label:el.getAttribute('aria-label')||plain(el.labels?.[0])};
      if(family==='ajuste'&&el.id==='mode'&&!id('guided').hidden)send(x,'hint',{...fields,help:x.feedback});
      else send(x,'selection',fields);
      return;
    }
    if(!isParam(el))return;
    clearTimeout(parameterClock);parameter=null;
    const x=apparatus(group(el));if(!x)return;
    const detail={label:label(el),selection:el.type==='range'?el.value:value(el.id)};
    if(el.type!=='range'||!same(x.answer,seen.get(x.key)))send(x,'selection',detail);
  }
  function context(b){
    if(b?.closest('#builder')||b?.matches('#clearBuild,#nextBuild,#checkBuild,#inspectBuild'))return model();
    if(b?.matches('[data-key],[data-s],#play,#reset,#pause,#reverse,#step,#left,#right,#up,#down,#ionic,#covalent,#metal,#heat,#cool')||clockwork&&b?.matches('#prev,#next'))return apparatus();
    return task();
  }
  function before(e){
    const b=e.type==='submit'?e.target:e.type==='keydown'?e.target:e.target.closest?.('button,summary');
    if(!b||b.disabled||b.closest('[data-journey]'))return;
    if(e.type==='keydown'&&(family!=='densidad'||b.id!=='answer'||b.readOnly||e.key!=='Enter'))return;
    flush();
    if(b.tagName==='SUMMARY'){if(!b.parentElement.open)opening.add(b.parentElement);return}
    const x=context(b);
    const previous=tx(frameAnswer());
    pending.set(e,{b,x,previous,advance:!!b.closest('#feedback'),title:e.type==='keydown'?'Enter':label(b),cell:b.closest('#grid')?plain(one('strong',b)):null});
  }
  function after(e){
    const z=pending.get(e);if(!z)return;
    const {x,b,title,previous}=z,k=b.id;
    if(e.type==='submit'){
      if(!x||!x.answer.trim()&&family!=='calculo')return;
      if(family!=='calculo'&&previous&&!/^Responde y/.test(previous))return;
      score(x);return;
    }
    if(e.type==='keydown'||k==='check'||k==='checklab'){
      if(clockwork&&!x?.answer.trim())return;
      score(x);return;
    }
    if(k==='checkBuild')return score(x,'buildFeedback');
    if(k==='observe')return send(x,'selection',{selection:title,feedback:join(tx('before'),tx('after'))});
    if(k==='hint'||k==='hintbtn'||k==='solution'){
      const help=tx(k==='hint'?'formula':family==='calculo'?'hinttext':'hint');
      if(help)send(x,k==='solution'?'solution':'hint',{help});
      return;
    }
    if(b.closest('#builder')||k==='clearBuild'){
      const changed=model();
      if(k==='clearBuild'||!same(changed.answer,x.answer))send(changed,k==='clearBuild'?'reset':'selection',{previous:x.answer,selection:title});
      return;
    }
    if(k==='inspectBuild')return send(x,'hint',{help:join(tx('molTitle'),tx('molInfo'),tx('countInfo'))});
    if(b.hasAttribute('aria-controls')&&/^memo-/.test(b.getAttribute('aria-controls'))){
      const help=tx(b.getAttribute('aria-controls'));if(help)send(x||apparatus(),'hint',{help,label:title});
      return;
    }
    if(family==='tabla'&&k==='explore'&&x)return send(x,'hint',{help:join(tx('card'),tx('info')),label:title});
    if(family==='tabla'&&z.cell){
      if(id('challenge').hidden)return send(snap('explorar','Explorar la tabla periódica',z.cell),'selection',{selection:title,feedback:join(tx('card'),tx('info'))});
      if(previous!==tx('feedback')&&tx('feedback'))score(x,'feedback',{answer:z.cell,selection:title});
      return;
    }
    if(b.matches('[data-key],[data-s],#play,#reset,#pause,#reverse,#step,#left,#right,#up,#down,#ionic,#covalent,#metal,#heat,#cool')||clockwork&&b.matches('#prev,#next')){
      const y=apparatus();if(!y)return;
      send(y,k==='reset'?'reset':'selection',{selection:title,previous:x?.answer,label:'Acción sobre el modelo'});
      return;
    }
    if(z.advance||b.matches('#advance,#next,#prev,#mn,#crNext,#new,#test,#newQuiz,#diag,#diagnostic,#start,#practice,#nextBuild,#quiz,#skip,#feedback button')){
      if(k==='next'&&family==='diagnostico'&&previous!==tx('feedback')&&!id('form').hidden&&x?.question===tx('question'))return send(x,'feedback',{feedback:tx('feedback')});
      if((family==='diagnostico'||family==='preparacion')&&id('form').hidden)return send(x,'submit',{feedback:join(tx('question'),tx('q'),tx('feedback'),tx('detail')),scoring:tx('result')});
      const y=k==='nextBuild'?model():task();
      if(y)send(y,'selection',{selection:title,feedback:k==='advance'?tx('result'):undefined});
    }
  }
  function open(e){
    const d=e.target;
    if(!opening.delete(d)||!d.open||!d.isConnected)return;
    const help=text(d);
    const x=task()||apparatus()||snap('referencia',plain(one('summary',d)),undefined);
    if(help)send(x,'hint',{help,label:plain(one('summary',d))});
  }
  listen('focusin',beforeInput,true);
  listen('focusout',e=>{if(reply(e.target))flush()},true);
  listen('input',input);listen('change',change);
  listen('toggle',open,true);
  for(const type of ['click','submit','keydown']){listen(type,before,true);listen(type,after)}
  if(shape){
    listen('pointerdown',e=>{if(e.target.id==='canvas')drag={...apparatus(),x:e.clientX,y:e.clientY}},true);
    listen('pointerup',e=>{
      if(!drag||e.target.id!=='canvas')return;
      const x=apparatus();
      if(!same(drag.answer.Partícula,x.answer.Partícula))send(x,'selection',{selection:x.answer.Partícula,previous:drag.answer});
      else if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>2)send(x,'selection',{selection:'Girar modelo 3D',previous:drag.answer});
      drag=null;
    });
    listen('pointercancel',()=>{drag=null});
  }
  return {managed:true,flush,destroy(){flush();stopped=true;hooks.forEach(fn=>fn())},attempt(){}};
}

/* Actividades históricas sin un canal de evaluación propio. Se observa el resultado
   visible de las acciones didácticas, sin enviar pulsaciones ni el DOM completo. */
function adaptPractica(root,emit,opts={}){
 if(!root.documentElement||root.documentElement.dataset.tribecaAudit)return null;
 const inline=[...root.scripts].filter(x=>!x.src&&!x.textContent.includes('TRIBECA_EVIDENCE_335'));
 if(inline.some(x=>/\brecordAttempt\s*(?:\?\.)?\(/.test(x.textContent))&&root.querySelector('.task[data-k],.bundle .task'))return null;
 const avoid='[data-private],[data-sensitive],[data-tribeca-audit=off],.preferences,.settings,.profile,.search,.auth,[role=search],[role=navigation],nav,form:has(input[type=password])';
 const omit='[hidden],[aria-hidden=true],dialog:not([open])';
 const flds='input:not([type]),input[type=text],input[type=number],input[type=radio],input[type=checkbox],input[type=range],textarea,select,[contenteditable=true]';
 const choice='[role=option],[role=checkbox],[role=radio],button.choice,button.option,button.opt,.answers button,.choices button,.options button,.opts button,.answer-options button,button[data-answer],button[data-ans],button[data-op],button[data-o],button[data-choice],button[data-choice-inline],button[data-option],button[data-pick],button[data-correct],button[data-grade],button[data-select],button[data-mark],button[data-shape],button[data-pin],button[data-word],button[data-match-term],button[data-match-def],button[data-grab],button[data-drop],button[data-value],button[data-point],button[data-dest],button[data-criterion],button[data-order],button[data-country],button[data-undoslot],button[data-remove],button[data-move],button[data-term],button[data-a^="choice"],button[data-a^="answer"],button[data-go="answer"],button[data-do="choose"],button[data-act="answer"],button[data-action="answer"],button[data-r="choice"],button[data-index].option,[data-diagram],[data-good].choice,.pt button,.map-region,[role="button"][data-answer]';
 const shell='[data-tribeca-question],[data-question-id],[data-exercise-id],[data-tribeca-key]:not(html),.exercise-item,.examitem,.quiz-question,.quiz-card,.ius-card[data-answer],.item,.match-item,.question-card,.exercise-card,.exercise,.prompt-card,.task,.quiz-item,.question-box,.activity-card,.qblock,.question-block,.problem,.inline-task,.pair,.answerRow,.answerline,.work-item,.exam-question,.q-card,fieldset,.practice-item,.practice-card,.activity,.challenge,.question:has(input,textarea,button,select),.answer-card,.q:has(input,textarea,button,select)';
 const prompt='#studyBase,#practiceBase,#quickQuestion,[data-prompt],.question-text,.prompt,.query,.ask,legend,.enunciado,.statement,.qtext,.sentence,.qtitle,.stem,.question:not(:has(input,select,button,textarea)),.q:not(:has(input,select,button,textarea)),.exercise-question,.practice-question,.instruction,#question,#prompt,.problem-text,.question-title,.problem-title,.task-title,.exercise-title,.entry-title';
 const feedback='[data-feedback],[data-fb],.feedback,.status,.fb,.feed,.result-feedback,.answer-feedback,.answer-note,.correction,.correccion,.explain,.response,.result,.solution-feedback,.review-result,.evaluation,.flash-result,.explanation,.message,.result-box,.schema-live-feedback,.score,.scoreline,#feedback,#result,#msg,#message,#fb,#out,#correction,#explanation,#liveFeedback,.feedback-message,.answer-result,.validation,.review-text,[aria-live=polite]:not(.timer),[role=status],[role=alert]';
 const hints='#answerBox,#studyReveal,.model,.hint,.pista,.tip,.ayuda,.guide,.solution,.sol,.key,.model-answer,.solucion,.example,.answer-key,.flip-back,.back-face,.back,.hint-box,[data-solution]:not(button),[data-hint]:not(button),[id^=hint]:not(button),.guide-body,.help-text,.help-content,.hint-content,.model-text,.solution-text,.help-box,.correct-answer,details[open]';
 const hidden='script,style,noscript,svg,button,input,textarea,select,option,audio,video,details:not([open]),'+avoid+','+omit;
 const doc=root,ctrl=new AbortController(),pending=new Set(),cache=new Map(),dirty=new Map(),beforeHelp=new Map();
 const list=(el,s)=>el?[...el.querySelectorAll(s)]:[];
 const inside=e=>!!e&&e.isConnected&&doc.contains(e);
 const visible=e=>inside(e)&&!e.closest(omit+','+avoid)&&!!e.getClientRects().length&&(!e.checkVisibility||e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
 const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const digest=s=>{let h1=23,h2=71;for(let i=0;i<s.length;i++){h1=Math.imul(31,h1)+s.charCodeAt(i)|0;h2=Math.imul(157,h2)+s.charCodeAt(i)|0}return (h1>>>0).toString(36)+(h2>>>0).toString(36)};
 const text=e=>visible(e)?String(e.innerText||e.getAttribute('aria-label')||e.title||'').trim():'';
 function label(e){
  const n=e?.labels?.[0]||e?.closest('label');
  return e?.getAttribute('aria-label')||plain(n)||e?.placeholder||e?.name||e?.id||''
 }
 function plain(n){
  if(!n||!visible(n))return '';
  const c=n.cloneNode(true);
  for(const z of c.querySelectorAll(hidden))z.remove();
  for(const br of c.querySelectorAll('p,br,li,h1,h2,h3,div'))br.after('\n');
  return c.textContent.trim().replace(/\n{3,}/g,'\n\n')
 }
 const privateName=/(?:password|passwd|passcode|secret|contrasen|contrasin|contrasinal|credencial|e ?mail|correo|telefono|phone|movil|contacto|domicilio|direccion personal|dni\b|birthday|usuario|username|login|student.?name|nombre y apellidos|nome e apelido|nombre completo|token|search|buscar|busca en|procura|filtro|filter|ajustes|preferencias|font.?size|tamano de letra|tema visual|dark.?mode|modo oscuro|zoom|volume[n]?|velocidad de lectura|saltar a|seleccionar tema|elegir tanda|ir a la|indice de|cambiar idioma|seleccionar idioma)/;
 function field(e){
  if(!e.matches(flds)||!visible(e)||!['','on','off'].includes(e.getAttribute('autocomplete')||'')||/^(email|url|tel|search)$/.test(e.inputMode))return false;
  if([e.name,e.id].some(k=>/^(?:pass|key|clave|otp|pin|id|name|nombre|apellidos|nome|apelidos|tel|address|firstname|lastname|studentname|contact|auth|lang|language|idioma|theme|jump|pager|directIndex|index|nav|goTo|page|unit|topic|mode|level|scope|voice|font|filter|speed|difficulty|limit|volume|timer|settings|buscador|filtro)$/i.test(k||'')))return false;
  return !privateName.test(norm([e.id,e.name,e.placeholder,e.className,e.title,label(e)].join(' ')))
 }
 function surrounding(el){
  const near=el.closest(shell);
  if(near)return near;
  return el.closest('article,section,.block,.quiz,.exercise-panel,.work,.panel,.stage,.practice,.card,.page,.round,.test,.workarea,.level,.exam,.slide,.scene,.lab,.editor,form,[role=dialog],dialog,main')||el.closest('#app,#root')||doc.body
 }
 const targets=(area)=>list(area,flds).filter(field);
 const render=(q,selector)=>{
  const all=list(q,selector).filter(z=>visible(z)&&!z.matches('button,textarea,select,input,summary')&&!z.matches('time,.timer,.clock,.progress,.counter,.scoreboard,.question-count,#saveStatus,#clock,#timer,#time')&&!z.querySelector('input[type=password],[data-private],[data-sensitive]'));
  return [...new Set(all.filter(z=>!all.some(y=>y!==z&&y.contains(z))).map(z=>z.querySelector(flds+',button')?plain(z):text(z)).filter(Boolean))].join('\n')
 };
 function identity(q,trigger){
  if(!q||!visible(q))return null;
  let p=list(q,prompt).map(plain).find(Boolean);
  if(!p)p=list(q,'h1,h2,h3,h4,b,strong,p').filter(e=>!e.closest(feedback+','+hints+',button,.options,.choices,.opts')).map(plain).find(Boolean);
  if(!p&&q.matches('.item,.match-item,.pair,.exercise,.task'))p=plain(q.querySelector('label'))||[...q.childNodes].filter(v=>v.nodeType===3).map(v=>v.textContent).join(' ').trim();
  if(!p&&trigger?.matches(flds))p=label(trigger);
  const title=text(q.closest('section,article,.card,.panel')?.querySelector('h2,h3,h4'))||doc.title;
  if(!p)p=title;
  if(!p||trigger?.matches(flds)&&privateName.test(norm(p)))return null;
  const hard=q.dataset.tribecaKey||q.dataset.questionId||q.dataset.exerciseId||q.dataset.k||q.id||'';
  const siblings=q.matches(shell)&&!hard?list(q.parentNode,shell).indexOf(q):'';
  const key='ej-'+digest([hard,siblings,p].join('~'));
  return {key,question:p,source:'controles-documento',version:opts.version,task:title&&title!==p?title:undefined}
 }
 function snapshot(q){
  const controls=targets(q);
  if(controls.length){
   const only=controls.every(z=>['radio','checkbox'].includes(z.type));
   if(only)return controls.filter(e=>e.checked).map(e=>({opción:label(e),valor:e.value}));
   const a=controls.map((e,i)=>{
    const val=e.tagName==='SELECT'?[...e.selectedOptions].map(x=>({valor:x.value,opción:x.label})):['checkbox','radio'].includes(e.type)?e.checked:e.isContentEditable?e.innerText:e.value;
    return {campo:label(e)||String(i+1),valor:val}
   });
   return a.length===1?a[0].valor:a
  }
  const opts=list(q,choice).filter(e=>visible(e)&&e.matches('.selected,.chosen,.is-selected,.picked,.active,.sel,[aria-pressed=true],[aria-checked=true],[aria-selected=true]'));
  if(opts.length)return opts.map(e=>text(e.querySelector('.copy [lang]'))||text(e));
  const order=list(q,'.order .word,.drop-zone .chip,.placed,.slot:not(.empty) .word,.answer-row .token,.answer-bank .chip,.arranged .piece').map(text).filter(Boolean);
  if(order.length)return order;
  return undefined
 }
 const state=key=>{if(!cache.has(key))cache.set(key,{});return cache.get(key)};
 function cancel(k){const d=dirty.get(k);if(d)clearTimeout(d.timer);dirty.delete(k)}
 function write(desc,kind,answer,more={}){
  if(!desc)return;
  const h=state(desc.key),test=['check','submit','review'].includes(kind),support=['solution','hint'].includes(kind);
  if(kind==='draft'&&(answer===undefined||same(answer,h.prev)))return;
  cancel(desc.key);
  let prev=test?beforeHelp.get(desc.key)??h.checked??(same(h.prev,answer)?undefined:h.prev):h.prev;
  const event={...desc,kind,answer,previous:prev,assisted:!!(h.aid||support),...more};
  if(test){beforeHelp.delete(desc.key);h.checked=answer}
  if(support){h.aid=true;beforeHelp.set(desc.key,answer)}
  if(answer!==undefined)h.prev=answer;
  emit(event)
 }
 function store(k){
  const d=dirty.get(k);if(!d)return;
  cancel(k);const fb=visible(d.q)?render(d.q,feedback):'';
  write(d.desc,'draft',d.answer,fb&&d.fb!==fb?{feedback:fb}:{})
 }
 const drafts=()=>{for(const k of [...dirty.keys()])store(k)};
 function observe(t,f){root.addEventListener(t,e=>{if(e.isTrusted&&!e.target?.closest?.(avoid))try{f(e)}catch{}},{capture:true,signal:ctrl.signal})}
 function input(e){
  const z=e.target;if(!z.matches?.(flds)||!field(z))return;
  const q=surrounding(z),desc=identity(q,z);if(!desc)return;
  const k=desc.key, h=state(k);
  if(e.type==='focusin'){if(h.prev===undefined)h.prev=snapshot(q);return}
  if(e.type==='focusout'){if(dirty.has(k))store(k);return}
  if(z.matches('select,input[type=range],input[type=radio],input[type=checkbox]')){
    if(e.type!=='change')return;
    const selection=z.tagName==='SELECT'?{opción:z.selectedOptions[0]?.label,valor:z.value}:{campo:label(z),valor:z.value,marcada:['checkbox','radio'].includes(z.type)?z.checked:undefined};
    start(q,desc,'selection',snapshot(q),z,selection);return
  }
  if(e.type!=='input')return;
  const fb=dirty.get(k)?.fb??render(q,feedback);cancel(k);
  dirty.set(k,{q,desc,answer:snapshot(q),fb,timer:setTimeout(()=>store(k),1850)})
 }
 function findNow(t){
   if(visible(t.q))return t.q;
   if(t.q.id&&visible(doc.getElementById(t.q.id)))return doc.getElementById(t.q.id);
   if(t.q.matches(shell))return list(doc,shell).find(e=>visible(e)&&identity(e)?.key===t.desc.key);
   return [...list(doc,'article,section,.panel,.card,.stage,.practice,main'),doc.body].find(el=>visible(el)&&identity(el)?.key===t.desc.key)
 }
 function end(t,final=false){
  if(!pending.delete(t))return;clearTimeout(t.timer);
  const q=findNow(t),kind=t.kind,isHelp=kind==='hint'||kind==='solution';
  const f=q?render(q,feedback):'',outer=q?.closest('section,article,.card,.panel,main');
  const g=(!f&&outer&&outer!==q)?render(outer,feedback):'';
  const msg=f||(g&&g!==t.outer?g:'');
  let more=msg&&(msg!==t.fb||kind==='check'||kind==='submit')?{feedback:msg}:{};
  const again=()=>{
   if(final||t.round>=4||!q)return false;
   pending.add(t);t.timer=setTimeout(()=>end(t),[65,180,405,850][t.round++]);return true
  };
  if(isHelp){
   let val=t.b.matches('summary')&&t.b.parentElement?.open?text(t.b.parentElement):q?render(q,hints):'';
   if(!val||val===t.help)val=more.feedback||'';
   if(!val){if(!again()&&q&&t.b.matches('button')&&t.b.getAttribute('aria-expanded')==='true')write(t.desc,kind,t.before);return}
   if(t.help&&val.startsWith(t.help+'\n'))val=val.slice(t.help.length+1);
   write(t.desc,kind,t.before,{help:val});return
  }
  if(kind==='feedback'){if(more.feedback)write(t.desc,'feedback',t.before,more);else again();return}
  if(kind==='selection'){
   const correct=q?.querySelector('button.right,button.option.correct,button.is-correct');
   if(correct&&more.feedback)more.expected=text(correct.querySelector('.letter + span'))||text(correct);
   if(more.feedback&&t.b.matches('.right,.correct,.is-correct'))more.status='ok';
   if(more.feedback&&t.b.matches('.wrong,.is-wrong,.is-incorrect'))more.status='wrong';
   let current=t.b.matches(flds)?t.before:q?snapshot(q):undefined;
   const ans=current!==undefined&&(!same(current,t.before)||t.b.matches(flds))?current:t.chosen;
   write(t.desc,kind,ans,{...more,selection:t.chosen});
   if(!more.feedback&&q){t.kind='feedback';t.before=ans;again()}return
  }
  if(kind==='retry'||kind==='reset'){
   const v=q?snapshot(q):undefined;
   if(!same(v,t.before)||f!==t.fb||!q)write(t.desc,kind,v,{previous:t.before});return
  }
  if(!msg&&again())return;
  const marked=q?.querySelector('.feedback,.status,.fb,[role=status]')||q;
  if(marked?.matches('.correct,.good,.is-correct,.ok,.success'))more.status='ok';
  else if(marked?.matches('.incorrect,.wrong,.bad,.is-wrong,.is-incorrect,.error'))more.status='wrong';
  write(t.desc,kind,t.before,more)
 }
 function start(q,desc,kind,before,b,chosen){
  if(!desc)return;
  for(const old of [...pending])if(old.desc.key===desc.key)end(old,true);
  const t={q,desc,kind,before:before??state(desc.key).prev,b,chosen,fb:render(q,feedback),round:0};
  const outer=q.closest('section,article,.card,.panel,main');if(outer&&outer!==q)t.outer=render(outer,feedback);
  if(kind==='hint'||kind==='solution')t.help=render(q,hints);
  pending.add(t);t.timer=setTimeout(()=>end(t),0)
 }
 function click(e){
  const b=e.target.closest?.('button,summary,[role=button],[role=option],[role=checkbox],[role=radio],input[type=submit],input[type=reset],.choice,.map-region,[data-drop],[data-criterion],[data-answer]');if(!b||b.disabled||!visible(b)||b.matches(flds))return;
  if(b.matches('summary')&&b.parentElement.open)return;
  const d=b.dataset,act=norm([b.id,d.do,d.action,d.a,d.act,d.go,d.cmd].filter(Boolean).join(' ')),name=norm(text(b));
  if(/^(ocultar|agochar|pechar|cerrar|hide|siguiente|seguinte|anterior|next|back|close|cancel|imprimir|descargar)\b/.test(name))return;
  let kind;
  if(b.matches('summary')&&!/pista|axuda|ayuda|soluc|respost|respuest|corre|forma de|proced|exemplo|ejemplo|guia|explica|modelo|hint|answer|example|solution|recuerdas|recordas/.test(name))return;
  if(b.id==='deferBtn'&&doc.querySelector('#showAnswerBtn')&&doc.querySelector('#answerText')){const area=surrounding(b);write(identity(area,b),'selection',snapshot(area),{selection:text(b)});return}
  if(b.matches(choice)&&!b.matches('[data-solution],[data-hint],[data-reveal]'))kind='selection';else if(b.matches('[data-solution],[data-reveal],[data-show-inline],[data-reveal-conv],[data-reveal-concept],[data-sol],.flip-card')||/\b(solution|reveal|model|sol|solucion|solucions|soluciones|solucionario|modelo|ver os pasos|ver pasos|show answer|mostrar resposta|mostrar formas|ver resposta|ver respuesta|answer key|explicacion completa)\b/.test(act+' '+name))kind='solution';
  else if(b.matches('summary,[data-hint],[data-help]')||/\b(hint|pista|ayuda|axuda|ayudame|formula|clue|pauta|ver ejemplo|ver exemplo|help|guia|tip)\b/.test(act+' '+name))kind='hint';
  else if(b.matches('[data-reset],[data-clear],input[type=reset]')||/^(reset|reiniciar|borrar todo|limpar|limpiar)\b/.test(name+' '+act))kind='reset';
  else if(/\b(again|retry|reintentar|intentar de nuevo|tentar de novo|repetir ejercicio|rehacer|refacer|nuevo intento)\b/.test(act+' '+name))kind='retry';
  else if(b.matches('[data-exam-submit],input[type=submit]')||/\b(submit|deliver|entregar|finalizar y corregir|finalizar e corrixir|finalizar examen|finish exam|gardar revision|guardar respuesta)\b/.test(act+' '+name))kind='submit';
  else if(b.matches('[data-check],[data-check-inline],[data-check-concept],[data-check-conv],[data-check-matches]')||/\b(comprobar|corrixir|corregir|revisar|avaliar|evaluar|validar|check|validate|grade|corrixe|corregir todo|verificar|check answers|comparar)\b/.test(act+' '+name))kind='check';
  else if(b.matches(choice)||/^(answer|pick|choose|option|choice|select|mark|response|pair|add|remove|place|match|toggle|opcion|resp)\b/.test(act))kind='selection';
  if(!kind)return;
  drafts();
  const q=surrounding(b);
  if(kind==='check'||kind==='submit'||kind==='reset'||kind==='retry'){
   const tasks=list(q,shell).filter(el=>visible(el)&&!el.querySelector(shell)&&targets(el).length);
   if(tasks.length){for(const x of tasks)start(x,identity(x),kind,snapshot(x),b);return}
  }
  const chosen=kind==='selection'?(text(b.querySelector('.copy [lang]'))||text(b.querySelector('.letter + span'))||text(b)||b.getAttribute('aria-label')||b.getAttribute('title')||d.value||d.option||d.answer):undefined;
  const x=identity(q,b);if(!x)return;
  start(q,x,kind,snapshot(q),b,chosen)
 }
 for(const type of ['focusin','input','change','focusout'])observe(type,input);
 observe('click',click);observe('drop',click);
 observe('keydown',e=>{
  if(e.target.closest?.('input,textarea,select,button,[contenteditable=true]')||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const idx=['1a','2b','3c','4d'].findIndex(v=>v.includes(String(e.key).toLowerCase()));
  if(idx<0)return;
  const b=list(doc,'#answers button.option[data-answer]').filter(visible)[idx];
  if(!b||b.disabled)return;
  const q=surrounding(b),x=identity(q,b),value=text(b.querySelector('.letter + span'))||text(b);
  setTimeout(()=>{if(x&&b.disabled&&visible(b))write(x,'selection',value,{selection:value,feedback:render(q,feedback)})},0)
 });
 observe('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')&&field(e.target)){const q=surrounding(e.target),x=identity(q,e.target);if(x)start(q,x,'feedback',snapshot(q),e.target)}});
 const flush=()=>{drafts();for(const t of [...pending])end(t,true)};
 return {managed:false,flush,destroy(){flush();ctrl.abort()},attempt(a){for(const t of [...pending])if(t.kind==='check'||t.kind==='submit'){t.kind='feedback';if(a?.key)t.desc.key=a.key}}}
}

/* Respuesta propia en la ronda compartida. No se copian nombres ni marcadores. */
function adaptDirecto(root,emit,opts={}){
 if(!/ENCORE/i.test(root.title)||!root.getElementById('stage')||!root.getElementById('board'))return null;
 const stage=root.getElementById('stage'),ctrl=new AbortController();
 const t=e=>e?.innerText?.trim()||'',q=s=>stage.querySelector(s);
 const option=e=>t(e?.querySelector('.copy [lang]'))||t(e?.querySelector('.copy')).split('\n')[0];
 let chosen,question,receipt='';
 function context(){
  const p=t(q('h1.question'));if(!p)return;
  const n=t(q('.label>span')).match(/\d+/)?.[0]||'';
  if(question!==p){question=p;chosen=undefined;receipt=''}
  return {key:'ronda-'+n+'-'+p.slice(0,200),source:'ronda-directa',question:p,task:t(q('.tag')),version:opts.version}
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-go="answer"]');if(!e.isTrusted||!b||b.disabled)return;
  const x=context();if(!x)return;
  const previous=chosen;chosen=option(b);
  emit({...x,kind:'selection',answer:chosen,previous,selection:{opción:chosen,posición:+b.dataset.index+1}})
 },{capture:true,signal:ctrl.signal});
 function update(){
  const x=context();if(!x)return;
  if(q('.option.picked'))chosen=option(q('.option.picked'));
  const fb=t(q('.feedback'));
  if(!fb||receipt===fb||fb.startsWith('Explicación'))return;
  receipt=fb;
  const correct=option(q('.option.right'));
  const answer=fb.startsWith('Sin respuesta')?'':option(q('.option.wrong'))||chosen||(fb.includes('Acierto')?correct:undefined);
  emit({...x,kind:'check',feedback:fb,expected:correct,answer,status:fb.includes('Acierto')?'ok':answer?'wrong':'Sin respuesta'})
 }
 const observer=new MutationObserver(records=>{if(records.some(r=>r.target===stage||r.target.closest?.('.options,.feedback')))update()});
 observer.observe(stage,{subtree:true,childList:true});
 return {managed:true,flush(){},attempt(){},destroy(){ctrl.abort();observer.disconnect()}}
}

/* Respuestas anotadas por el alumno en documentos y enlaces independientes.
   El aula nunca inspecciona el contenido de una página de terceros. */
function hojaDeRespuestas(host,material,saveEvent,owns,queued){
 if(!host||host.querySelector('[data-sheet336]')||!material||!owns())return;
 const mid=material.id,url=material.embed_url||material.link_url||material.file_url||'';
 const raw=String(material.embed_code||'').trim();
 if(raw&&!/^<iframe\b/i.test(raw)||material._sharedHtml326||material._metadata_only_v237)return;
 if(url&&(/\.html?(?:[?#]|$)/i.test(url)&&window.TribecaPublisherV262?.hostedHtml(url)||/\.html?(?:[?#]|$)/i.test(url)&&new URL(url,location.href).origin===location.origin))return;
 const bar=host.querySelector('.ta267-viewer-head>div');if(!bar)return;
 const add=(parent,tag,copy,css='')=>{const el=document.createElement(tag);el.textContent=copy||'';el.style.cssText=css;parent.append(el);return el};
 const btn='font:inherit;font-weight:650;border:1px solid #c8c8bb;background:#fffdf7;color:#233b3d;cursor:pointer;border-radius:9px;padding:10px 13px;line-height:1.2;white-space:normal;min-height:42px';
 const open=add(bar,'button','Responder en el aula',btn+';padding:6px 10px;min-height:34px;font-size:13px;margin-top:3px');
 open.type='button';open.dataset.sheet336='';
 const dock=add(host,'dialog','','position:fixed;inset:auto 10px 10px auto;margin:0;padding:16px;border:1px solid #c8c8bb;border-radius:15px;box-shadow:0 6px 38px #12333833;background:#fffdf6;color:#1f303c;line-height:1.45;font:16px/1.45 Arial,sans-serif;max-width:calc(100vw - 20px);width:29rem;max-height:88dvh;overflow:auto;box-sizing:border-box;z-index:10');
 dock.setAttribute('aria-label','Respuestas en el aula');
 const line='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
 const row=add(dock,'div','',line);
 add(row,'strong','Mi respuesta','font-size:18px');
 const close=add(row,'button','Cerrar',btn);close.type='button';close.onclick=()=>dock.close();
 add(dock,'p','Tu profesora verá lo que anotes aquí. Si trabajas en otra página o en papel, escribe tu primera respuesta antes de consultar ayudas.','font:14px/1.45 Arial,sans-serif;color:#465868;margin:8px 0 14px');
 const input=(text,tag,max,lines=1)=>{
  const l=add(dock,'label',text,'display:block;margin:10px 0 4px;font-weight:600;font-size:14px;color:#213b40');
  const field=add(l,tag,'','display:block;width:100%;margin-top:5px;max-width:100%;resize:vertical;box-sizing:border-box;border:1px solid #aeb8b7;border-radius:9px;background:white;color:#192f34;padding:10px;font:16px/1.5 Arial,sans-serif');
  field.autocomplete='off';field.maxLength=max;field.rows=lines;return field
 };
 const ref=input('Pregunta o apartado','input',160);
 const answer=input('Escribe tu respuesta','textarea',9000,5);
 const actions=add(dock,'div','',line);
 const button=(area,label,primary=false)=>{const b=add(area,'button',label,btn+(primary?';background:#174443;color:white;border:1px solid #174443':''));b.type='button';return b};
 const submit=button(actions,'Guardar respuesta',true),next=button(actions,'Otra pregunta');
 const box=add(dock,'details','','margin-top:12px;padding:8px 0');
 add(box,'summary','Anotar una ayuda o corrección','cursor:pointer;font-weight:600;font-size:15px');
 const area=add(box,'div');const hint=add(area,'textarea','','resize:vertical;width:100%;max-width:100%;margin:6px 0;background:white;color:#163834;padding:9px;font:16px/1.35 Arial,sans-serif;border:1px solid #aeb8b7;border-radius:9px;box-sizing:border-box');
 hint.rows=3;hint.maxLength=5000;hint.placeholder='Escribe qué pista o corrección recibiste';hint.setAttribute('aria-label',hint.placeholder);
 const helpButtons=add(area,'div','',line),addHelp=button(helpButtons,'Anotar pista'),addFeedback=button(helpButtons,'Anotar corrección');
 const status=add(dock,'div','','margin-top:7px;font:14px/1.4 Arial,sans-serif;color:#254d47');status.setAttribute('role','status');
 const prior=window.TribecaProgress?.getState(mid)?.sheet336;
 let list=Array.isArray(prior?.items)&&prior.items.length?prior.items:[{id:crypto.randomUUID()}],index=Math.min(list.length-1,Math.max(0,Number(prior?.index)||0));
 const choose=add(dock,'select','','margin-top:8px;border:1px solid #aeb8b7;background:white;color:#173c41;border-radius:9px;font-size:16px;padding:8px;width:100%');
 choose.setAttribute('aria-label','Volver a una respuesta');
 let timer;
 const item=()=>list[index];
 const restore=()=>{
  ref.value=item().ref||'';answer.value=item().v||'';hint.value='';box.open=false;status.textContent='';
  submit.textContent=item().n?'Guardar revisión':'Guardar respuesta';
  choose.replaceChildren();list.forEach((v,j)=>choose.add(new Option(v.ref||'Pregunta '+(j+1),String(j))));
  choose.value=String(index);choose.hidden=list.length===1
 };
 function keep(){
  if(!owns())return;
  const api=window.TribecaProgress;if(!api)return;
  api.queueSave(mid,{...api.getState(mid),sheet336:{items:list,index}})
 }
 function write(kind){
  clearTimeout(timer);
  if(!owns())return;
  const r=item(),v=answer.value,question=ref.value.trim()||'Pregunta '+(index+1);
  if(kind==='draft'&&(r.last===v||(!v&&r.last===undefined)))return;
  if(kind==='submit'&&!v.trim()){status.textContent='Escribe primero tu respuesta.';answer.focus();return}
  const assisted=!!r.assisted, note=hint.value;
  const ev={kind,key:'hoja-'+r.id,question,answer:v,source:'anotacion-del-alumno',mode:'Anotación manual',version:String(material.updated_at||'hoja-336'),assisted,attempt:(r.n||0)+1,previous:r.last};
  if(kind==='hint'||kind==='feedback'){
   if(!note.trim()){status.textContent='Anota la ayuda que has recibido.';hint.focus();return}
   ev[kind==='hint'?'help':'feedback']=note;r.before=v;r.assisted=true;hint.value='';
  }
  if(kind==='submit'){
   ev.previous=r.before??r.first;r.n=ev.attempt;r.first=v;delete r.before;
   ev.status='Pendiente de revisión docente';submit.textContent='Guardar revisión'
  }
  r.last=v;r.v=v;r.ref=ref.value;
  saveEvent(ev);keep();
  status.textContent='Guardando en el aula…';
  window.TribecaLearningAudit.flush().then(()=>{if(owns())status.textContent=queued()?'Pendiente de sincronización.':'Registro guardado en el aula.'})
 }
 answer.oninput=()=>{clearTimeout(timer);item().v=answer.value;timer=setTimeout(()=>write('draft'),1900)};
 answer.onblur=()=>write('draft');
 ref.onchange=()=>{item().ref=ref.value;keep()};
 open.onclick=()=>{if(!owns())return;if(dock.open){dock.close();return}dock.showModal();(ref.value?answer:ref).focus()};
 dock.onclose=()=>write('draft');
 submit.onclick=()=>write('submit');
 addHelp.onclick=()=>write('hint');addFeedback.onclick=()=>write('feedback');
 next.onclick=()=>{write('draft');if(!answer.value.trim()&&!ref.value.trim())return;list.push({id:crypto.randomUUID()});index=list.length-1;restore();keep();ref.focus()};
 choose.onchange=()=>{write('draft');index=Number(choose.value);restore();keep()};
 const leave=()=>write('draft');
 host.addEventListener('close',()=>{leave();window.removeEventListener('pagehide',leave)},{once:true});
 window.addEventListener('pagehide',leave);
 restore()
}

/* Guías con una pregunta por pantalla. Capturar antes de reemplazar #root
   y leer la corrección que acaba de mostrar la aplicación. */
function adaptGuia(root,emit,opts={}){
 if(!root?.documentElement||root.documentElement.dataset.tribecaAudit)return null;
 const app=root.getElementById('root');if(!app)return null;
 const one=(s,r=app)=>r?.querySelector(s),all=(s,r=app)=>Array.from(r?.querySelectorAll(s)||[]);
 const text=x=>x&&!x.closest('[hidden],details:not([open])')?(x.innerText||'').trim():'';
 const tx=(s,r)=>text(one(s,r));
 const join=(...x)=>x.filter(Boolean).join('\n');
 const family=new Map([
  ['Tasty treats · Secuencia didáctica','secuencia'],['Tasty treats · Consolidación','ronda'],
  ['Mecanismos · Repaso completo','mecanismos'],['Lengua · Repaso completo','lengua']
 ]).get(root.title)||(one('article textarea#answer')&&one('[data-a="show"]')&&tx('article h1')==='Escribe e explica'?'explica':'');
 if(!family)return null;
 const english=family==='secuencia'||family==='ronda',written=family==='explica';
 if(!written&&!one(english?'button[data-act]':'button[data-action]'))return null;
 const source='guia-'+family;
 const digest=s=>{let h=17;for(const c of s)h=Math.imul(h,31)+c.codePointAt(0)|0;return(h>>>0).toString(36)};
 const snap=(question,answer,more={})=>question?{key:source+'-'+digest(question),version:opts.version||source,source,question,answer,...more}:null;
 const criteria=()=>Object.fromEntries(all('input[data-criterion],input[data-check]').map(x=>[text(x.closest('label')),x.checked]));
 const rawChoices=()=>all('.options [data-act^="choice:"]').map(x=>({valor:x.dataset.act.split(':')[1],opción:text(x).replace(/ [✓×]$/,'')}));
 const field='#reply,#answer,#draft';
 function read(){
  const el=one(field);
  if(written)return snap(tx('.intro'),el?.value,{scoring:criteria()});
  if(el?.id==='draft')return snap(text(el.previousElementSibling),el.value,{scoring:criteria()});
  if(el?.id==='reply'){
   const article=el.closest('article');
   return snap(join(tx('h2',article),tx('.note',article)),el.value,{task:tx('.meta span',article).replace(/ · \d+\/\d+$/,'')});
  }
  if(one('.stage-practice')){
   const choices=rawChoices(),q=join(tx('.passage'),tx('.audio-block'),tx('.stage-practice .question'));
   const task=family==='secuencia'?tx('.micro-hero h1'):tx('.hero-meta').split(' · PREGUNTA')[0];
   const p=snap(q,el?.value??'',{task});
   if(!p)return null;
   if(choices.length){
    p.variant=choices.map(o=>o.opción).join(' · ');
    p.key=source+'-'+digest(q+JSON.stringify(choices.slice().sort((a,b)=>a.valor.localeCompare(b.valor))));
   }
   return p;
  }
  if(one('.vocab-word'))return snap(tx('.vocab-word'),'',{task:'Vocabulario'});
  return null;
 }
 let dirty=null,timer,linked=null,enabled=true;
 const state=new Map(),pending=new WeakMap(),round=new Map(),hooks=[];
 function send(x,kind,extra={}){
  if(!x||!enabled)return;
  const h=state.get(x.key)||{};
  const aid=kind==='hint'||kind==='solution',graded=kind==='check'||kind==='review';
  const event={...x,kind,assisted:!!(aid||h.aid),...extra};
  if(kind==='draft'&&h.last===event.answer)return;
  if(event.previous===undefined)event.previous=graded?h.preHelp??h.checked??h.last:h.last;
  if(aid){h.aid=true;h.preHelp=x.answer}
  if(graded){event.attempt=h.n=(h.n||0)+1;h.checked=event.answer;delete h.preHelp}
  if(event.answer!==undefined)h.last=event.answer;
  state.set(x.key,h);
  try{emit(event)}catch{}
 }
 function flush(){
  clearTimeout(timer);
  if(dirty){const d=dirty;dirty=null;send(d,'draft')}
 }
 function listen(type,cb,capture=false){
  const fn=e=>{if(enabled&&e.isTrusted&&app.contains(e.target))try{cb(e)}catch{}};
  const wrapped=capture||!['keydown','click'].includes(type)?fn:e=>{if(enabled&&pending.has(e))try{cb(e)}catch{}};
  root.addEventListener(type,wrapped,capture);hooks.push(()=>root.removeEventListener(type,wrapped,capture));
 }
 listen('focusin',e=>{
  if(!e.target.matches(field))return;
  const x=read();if(x&&!state.has(x.key))state.set(x.key,{last:x.answer});
 },true);
 listen('input',e=>{
  if(!e.target.matches(field))return;
  const x=read();if(!x)return;
  if(dirty&&dirty.key!==x.key)flush();
  dirty=x;clearTimeout(timer);timer=setTimeout(flush,1500);
 });
 listen('focusout',e=>{if(e.target.matches(field))flush()},true);
 listen('change',e=>{
  if(e.target.matches('[data-select=lesson]'))linked=null;
  if(!e.target.matches('input[data-check],input[data-criterion]'))return;
  flush();const x=read();
  send(x,'selection',{mode:'Autoevaluación',selection:{criterio:text(e.target.closest('label')),marcado:e.target.checked},feedback:tx('.checklist + .muted,.solution p:last-child')});
 });
 function before(e){
  const key=e.type==='keydown';
  if(key&&(e.key!=='Enter'||e.isComposing||!e.target.matches('input#reply,input#answer')))return;
  const b=key?e.target:e.target.closest('button');
  if(!b||b.disabled)return;
  const a=key?'check':b.dataset.act||b.dataset.action||b.dataset.a;
  if(!a)return;
  flush();
  const x=read(),h=x&&state.get(x.key);
  if(x?.variant&&one('.feedback'))x.answer=h?.last??text(one('.options .bad')||one('.options .good')).replace(/ [✓×]$/,'');
  if(family==='ronda'&&x&&one('.stage-practice'))round.set(tx('.stage-practice .question'),x);
  pending.set(e,{x,a,label:text(b),shown:!!one('.solution,.example'),fb:tx('.feedback')});
 }
 function after(e){
  const {x,a,label,shown,fb}=pending.get(e);
  const choice=a.startsWith('choice:');
  if(a==='recommended'||a==='start'||a==='retryerrors')round.clear();
  if(a==='check'||choice||a==='skip'){
   const area=one('.feedback');if(!x||!area||fb)return;
   const answer=choice?label:a==='skip'?'':x.answer;
   const extra=choice?{selection:{valor:a.split(':')[1],opción:label}}:a==='skip'?{selection:label,previous:x.answer,mode:'Omitida'}:{};
   if(family==='ronda')round.set(tx('.stage-practice .question'),{...x,answer});
   send(x,'check',{answer,...extra,feedback:join(text(area),...all('.options .good,.options .bad').map(text)),status:area.classList.contains('good')?'ok':'wrong'});
   return;
  }
  if(a==='hint'&&!shown&&one('.example'))return send(x,'hint',{help:tx('.example')});
  if(a==='show'&&!shown&&one('.solution'))return send(x,'solution',{help:tx('.solution')});
  if(a==='retry'||a==='retryerrors'||a==='restart'||a==='repeat')return send(x||read(),'retry',{selection:label});
  if(a==='flip')return send(x,'solution',{help:tx('.meaning')});
  if(['knownnext','known','cardnext'].includes(a))return send(x,'review',{answer:label,selection:label,mode:'Autoevaluación'});
  if(a==='next'&&!fb&&english&&x)return send(x,'selection',{selection:label,mode:'Omitida'});
  if(a==='phase:learn'&&x)linked=x;
  if(a==='phase:practice'||a.startsWith('lesson:')||a==='advance')linked=null;
  if(english&&['phase:learn','phase:examples','phase:study','micronext','microprev','revealwork'].includes(a)){
   const stage=one('.stage-learn,.stage-examples,.stage-study');
   if(!stage||one('textarea,.vocab-card',stage))return;
   const help=Array.from(stage.children).filter(el=>!el.matches('.stage-foot,.micro-links,details')).map(text).join('\n').trim();
   if(help)send(linked||snap(tx('.micro-hero h1'),undefined),'hint',{help,label});
  }
  if((a==='learn'||a.startsWith('learn:'))&&x){
   const help=all('article h2,article p,article .example,article .formula,article li').map(text).filter(Boolean).join('\n');
   if(help)send(x,'hint',{help,label});
  }
 }
 for(const type of ['click','keydown']){listen(type,before,true);listen(type,after)}
 if(english)listen('toggle',e=>{
  const d=e.target;
  if(!d.open||!d.matches('details.review-collapse'))return;
  for(const item of all('.review-detail',d)){
   const title=tx('b',item);
   const answer=tx('p',item).split(' → ')[0];
   const x=round.get(title)||snap(title,answer==='Sin responder'||!answer?undefined:answer);
   if(one('p',item))send(x,'solution',{help:text(item)});
  }
 },true);
 // Los cierres automáticos de ronda pueden ocurrir sin una pulsación.
 const observer=new MutationObserver(()=>{
  const result=one('article .stats,.result-big');
  if(!result||!one('.stage-review,article .eyebrow')&&!tx('.hero-meta').includes('RESULTADOS'))return;
  flush();
  const area=result.closest('article,.stage-review')||app;
  const words=Array.from(area.children).filter(z=>!z.matches('button,footer,.stage-foot,.review')).map(text).filter(Boolean);
  send(snap('Resultado de la ronda',text(result)),'feedback',{feedback:words.join('\n'),scoring:text(result)});
 });
 observer.observe(app,{childList:true});
 return {managed:true,flush,destroy(){flush();enabled=false;observer.disconnect();hooks.forEach(fn=>fn())},attempt(){}};
}

/* Mapa político y laboratorios de intervalos. Solo se conserva cada decisión final. */
function adaptGrafica(root,emit,opts={}){
 const q=(s,x=root)=>x?.querySelector(s),all=(s,x=root)=>[...x.querySelectorAll(s)];
 const mapa=q('#v7-capitales-sonido-script')&&q('#capitalCommunitySeatInput');
 const labs=q('#root [data-drag="interval"]')&&q('#q-0-0 [data-hint]')&&q('#roundMode');
 if(!mapa&&!labs)return null;
 const ctrl=new AbortController(),on=(n,f,c=false)=>root.addEventListener(n,f,{capture:c,signal:ctrl.signal});
 const txt=x=>{
  if(x?.querySelector('.frac')){
   const copy=x.cloneNode(true);
   for(const f of all('.frac',copy))f.replaceWith([...f.children].map(y=>y.textContent).join('/'));
   return copy.textContent.trim();
  }
  return (x?.innerText||x?.textContent||'').trim();
 };
 const join=(...xs)=>xs.filter(Boolean).join('\n');
 const checked=new Map(),old=new Map(),helped=new Set(),pending=new Map();
 function report(kind,c,more={}){
  if(!c||!c.question)return;
  const {key,answer}=c;
  const help=kind==='hint'||kind==='solution';
  const previous=(kind==='check'?checked:old).get(key)??'';
  if(kind==='draft'&&JSON.stringify(answer)===JSON.stringify(previous))return;
  emit({kind,version:opts.version||'grafica-336',source:mapa?'mapa':'intervalos',previous,assisted:help||helped.has(key),...c,...more});
  old.set(key,answer);
  if(help||kind==='check'||kind==='review')checked.set(key,answer);
  if(help||kind==='check'&&more.feedback)helped.add(key);
 }
 function flush(){
  for(const [key,{timer,c}] of pending){clearTimeout(timer);pending.delete(key);report('draft',c)}
 }
 function draft(c){
  if(!c)return;
  clearTimeout(pending.get(c.key)?.timer);
  pending.set(c.key,{c,timer:setTimeout(flush,650)});
 }
 const handle={managed:true,flush,destroy(){flush();ctrl.abort()},attempt(){}};
 if(mapa){
  // Este mapa publica el ejercicio activo y las etiquetas en enlaces léxicos globales.
  if(typeof state==='undefined'||typeof byArea==='undefined'||typeof byCommunity==='undefined')return null;
  const names=(id,cc=false)=>(cc?byCommunity:byArea)[id]?.name||id;
  const capital=()=>({comunidad:q('#capitalCenterInput').value,capital:q('#capitalCommunitySeatInput').value});
  const base=(t,answer)=>({key:'mapa:'+t.type+':'+t.id,question:join(txt(q('#mapTitle')),txt(q('#mapInstruction'))),variant:names(t.id,t.type!=='province'),answer});
  const cap=()=>state.question?.type==='capital'?base(state.question,capital()):null;
  const isCap=e=>e.target.matches?.('#capitalCenterInput,#capitalCommunitySeatInput');
  on('input',e=>{if(isCap(e))draft(cap())});
  on('focusout',e=>{if(isCap(e))flush()});
  const status=()=>join(txt(q('#mapStatusTitle')),txt(q('#mapStatusText')));
  function before(e){
   if(e.type==='keydown'&&(e.key!=='Enter'||e.target.id!=='capitalCommunitySeatInput'))return;
   const t=state.question,shape=e.target.closest?.('.province-shape,[data-community]');
   if(state.locked)return;
   if(!t){
    const id=shape?.dataset.area;
    if(id&&byArea[id])queueMicrotask(()=>{
     if(q('#infoPop.show')&&txt(q('#infoTitle'))===names(id))report('solution',{key:'mapa:estudio:'+id,question:'Identifica el territorio seleccionado',answer:names(id)},{help:join(txt(q('#infoTitle')),txt(q('#infoMeta')))});
    });
    return;
   }
   const cc=t.type==='ccaa',compose=t.type==='compose',written=t.type==='capital';
   const id=cc?shape?.dataset.community:shape?.dataset.area;
   if(written?!(e.type==='keydown'||e.target.closest?.('#capitalCenterCheck')):!(id&&(cc?byCommunity[id]:byArea[id])))return;
   flush();
   const selected=compose?[...state.selection]:[],prior=selected.map(x=>names(x));
   const c=base(t,written?capital():names(id,cc));
   const count=state.session.correct,errors=state.session.errors;
   const after=()=>{
    if(state.question!==t)return;
    const ok=state.session.correct>count,bad=state.session.errors>errors;
    if(compose){
     if(state.selection.has(id)===selected.includes(id))return;
     c.answer=[...state.selection].map(x=>names(x));
     const yes=byCommunity[t.id].provinces.includes(id);
     const label=selected.includes(id)?'Retirada':yes?'Verde = correcta':'Rojo = incorrecta';
     report('selection',c,{previous:prior,selection:{id,provincia:names(id),seleccionada:state.selection.has(id)},feedback:label});
    }
    if(!ok&&!bad&&!written)return;
    const details=written?{campos:all('.floating-capital-answer input').map(x=>({campo:x.placeholder,marca:x.classList.contains('v7-good')?'verde':x.classList.contains('v7-bad')?'rojo':''}))}:{id,nombre:names(id,cc)};
    report(ok||bad?'check':'feedback',c,{selection:details,status:ok?'ok':bad?'wrong':'form',feedback:status(),...(compose?{previous:prior}:{})});
   };
   const end=()=>{root.removeEventListener(e.type,end);after()};
   root.addEventListener(e.type,end,{once:true,signal:ctrl.signal});
  }
  on('click',before,true);on('keydown',before,true);
  return handle;
 }
 const current=()=>window.TribecaResourceState?.currentActivity?.()||opts.initial||{};
 function item(a){
  const k=a.id.slice(2),choice=q('[data-choice][aria-pressed=true]',a);
  const c={key:'intervalos:'+k,question:txt(q('.prompt',a)),variant:txt(q('h2',a.closest('section'))),answer:q('[data-answer]',a)?.value??txt(choice)};
  if(choice){c.selection={valor:choice.dataset.value,opción:txt(choice)};c.task=all('[data-choice]',a).map(txt)}
  if(current().aid?.[k]||q('.hint,.solution',a))helped.add(c.key);
  return c;
 }
 const dirty=new WeakSet();
 function check(a){
  if(!dirty.has(a)||!a.dataset.status)return;
  dirty.delete(a);
  const c=item(a),k=a.id.slice(2),rec=pending.get(c.key);
  if(rec){clearTimeout(rec.timer);pending.delete(c.key)}
  report('check',c,{status:a.dataset.status,feedback:txt(q('.feedback',a)),attempt:current().attemptCounts?.[k]});
 }
 const mo=new MutationObserver(records=>{for(const r of records)if(r.target.matches('article.q'))check(r.target)});
 mo.observe(q('#root'),{attributes:true,attributeFilter:['data-status'],subtree:true});
 ctrl.signal.addEventListener('abort',()=>mo.disconnect());
 on('input',e=>{if(e.target.matches('[data-answer]')){const a=e.target.closest('article.q');dirty.add(a);draft(item(a))}});
 on('focusout',e=>{if(e.target.matches('[data-answer]')){check(e.target.closest('article.q'));flush()}});
 const unchanged=new WeakSet();
 on('click',e=>{
  const b=e.target.closest('button[data-choice]');
  if(b?.getAttribute('aria-pressed')==='true'&&b.closest('article.q')?.dataset.status)unchanged.add(e);
 },true);
 on('click',e=>{
  const b=e.target.closest('button'),a=b?.closest('article.q');if(!a)return;
  const d=b.dataset,c=item(a);
  if(d.choice){
   report('selection',c);
   if(a.dataset.status&&!unchanged.has(e)){dirty.add(a);check(a)}
  }else if(d.hint||d.reveal){
   const h=q(d.hint?'.hint':'.solution',a);
   if(h)report(d.hint?'hint':'solution',c,{help:all(':scope > b,:scope > p',h).map(txt).join('\n'),status:'shown'})
  }else if(d.paper)report('review',{...c,answer:txt(b)},{selection:d.value,status:d.value,feedback:txt(q('.status',a))});
 });
 function lab(node){
  const l=node.closest('.lab,.base'),id=node.dataset.lab||node.dataset.drag||node.id;
  const controls=all('[data-lab],[data-drag],#confidence',l),answer={};
  for(const x of controls){
   if(x.dataset.drag)answer[x.getAttribute('aria-label')]=x.getAttribute('aria-valuenow');
   else if(x.type==='checkbox')answer[txt(x.parentNode)]=x.checked;
   else answer[x.id]=x.selectedOptions[0]?.label||'';
  }
  const result=q('#'+(id==='confidence'?'confidenceResult':id));
  const question=join(txt(q('h2',l.closest('section'))),txt(q('h3',l)),txt(q(':scope > p',l)),id==='confidence'?node.parentNode.firstChild.textContent:'');
  const feedback=all('p,.result',result).map(txt).join('\n')||txt(result);
  return {key:'laboratorio:'+id,question,answer,feedback};
 }
 function changed(c,after){
  if(JSON.stringify(c.answer)!==JSON.stringify(after.answer))report('selection',after,{previous:c.answer,selection:after.answer});
 }
 on('change',e=>{if(e.target.matches('[data-lab],#confidence')){const c=lab(e.target);report('selection',c,{selection:c.answer})}});
 on('keydown',e=>{if(e.target.matches('[data-drag]')&&/^(Arrow|Home|End)/.test(e.key)){const c=lab(e.target);if(JSON.stringify(old.get(c.key))!==JSON.stringify(c.answer))report('selection',c,{selection:c.answer})}});
 let active=null;
 on('pointerdown',e=>{const x=e.target.closest?.('[data-grab]')?.closest('[data-drag]');if(x&&!active&&e.isPrimary!==false&&e.button===0)active={x,c:lab(x),id:e.pointerId}});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])on(name,e=>{if(active&&active.id===e.pointerId){const a=active;active=null;changed(a.c,lab(a.x))}},true);
 function seed(){
  for(const el of all('[data-drag],[data-lab],#confidence')){const c=lab(el);old.set(c.key,c.answer)}
  for(const a of all('article.q')){const c=item(a);if(c.answer!==''){old.set(c.key,c.answer);if(a.dataset.status)checked.set(c.key,c.answer)}}
 }
 seed();on('click',e=>{if(e.target.id==='mode')seed()});
 return handle;
}

/* Respuestas académicas de Marea y Starter Circus. No se observa el movimiento ni se lee el lienzo. */
function adaptJuegos(root,emit,opts={}){
 const doc=root?.ownerDocument||root,w=doc?.defaultView;
 if(!w||typeof emit!=='function'||doc.documentElement.dataset.tribecaAudit==='explicit')return null;
 const q=(s,r=doc)=>r?.querySelector(s),all=(s,r=doc)=>[...r?.querySelectorAll(s)||[]];
 const sea=!!q('#shell #main')&&q('#shade #modal')&&/Marea · Guardianes del faro/.test(doc.title);
 if(!sea&&!(q('#stage')&&q('#booths')&&/Starter Circus · All About Us Now 5/.test(doc.title)))return null;
 const family=sea?'marea':'starter',ctrl=new w.AbortController(),prior=new Map();
 const txt=b=>b?.innerText||'',t=(s,r)=>txt(q(s,r)),join=(...a)=>a.filter(Boolean).join('\n');
 const hash=s=>{let n=19;for(const c of s)n=(Math.imul(n,31)+c.codePointAt(0))>>>0;return n.toString(36)};
 let dirty,timer,job;
 const box=()=>q('#stage');
 function send(d,kind,more={}){
  if(!d?.question||ctrl.signal.aborted)return;
  const e={source:family,version:opts.version||family,kind,...d,...more},prev=prior.get(e.key);
  if(prev===e.answer&&kind==='draft')return;
  if(prev!==undefined&&prev!==e.answer&&e.previous===undefined)e.previous=prev;
  prior.set(e.key,e.answer);emit(e)
 }
 const item=(question,answer='',k=question)=>({key:family+'-'+hash(k),question,answer});
 const pieces=r=>sea?all('.draft .word',r).map(txt).join(' '):q('#zone',r)?.textContent||'';
 function data(r){
  const label=t(sea?'.spread .hint':'.prompt .label',r),stem=t(sea?'.prompt':'.prompt-text',r);
  if(!stem)return;
  const help=t(sea?'.prompt + .hint':'.prompt .hint',r),question=join(label,stem);
  const a=q('#typed,#typedDate',r)?.value??pieces(r);
  const d=item(question,a,label.toLowerCase()==='spell the word'&&help?join(label,help):question);
  if(help&&/(pista)/i.test(help))Object.assign(d,{help,assisted:true});
  else if(help)d.question=join(question,help);
  if(sea)d.mode=r.closest('#modal')?'Entrenamiento':'Combate';
  return d
 }
 function drafts(){clearTimeout(timer);const d=dirty;dirty=null;if(d)send(d,'draft')}
 function flush(){drafts();const f=job;job=null;if(f)try{f()}catch{}}
 function after(fn){job=fn;setTimeout(()=>{if(job===fn)flush()},0)}
 function handle(b){
  if(!b||b.disabled)return;
  flush();
  const r=sea?b.closest('#modal .content,#panel'):box(),a=b.dataset.act||b.id;
  if(sea&&/^book:(lex|grammar)$/.test(a)){
   after(()=>{const help=all('#modal .info,#modal .entry').map(txt).join('\n');
    if(help)send(item(a==='book:lex'?'Vocabulario':'Gramática'),'hint',{help})});return
  }
  if(!r)return;
  if(!sea){
   if(b.matches('.card:not(.flipped)')){
    const d=item(t('.front',b));
    return after(()=>{if(b.matches('.flipped'))send(d,'solution',{help:t('.back',b)})})
   }
   if(a==='donePaint'){
    const d=item(t('aside',r),'Entrega declarada · dibujo no registrado');
    return after(()=>send(d,'submit',{status:'Sin evaluar',feedback:t('#feedback',r)}))
   }
   if(b.matches('[data-id=learnDates]'))return after(()=>send(item(t('h2',r)),'hint',{help:join(...all('.learn-card,.warning',r).map(txt))}));
   if(b.matches('.memory:not(.open):not(.done)')){
    const active=q('.memory.open:not(.done)',r),d=data(r);
    return after(()=>{
     if(!b.matches('.open'))return;
     const selection={posición:1+Number(b.dataset.i),opción:txt(b)};
     if(!active)return send(d,'selection',{answer:txt(b),selection});
     send(d,'check',{answer:join(txt(active),txt(b)),selection,previous:txt(active),feedback:t('#feedback',r),status:b.matches('.done')?'ok':'wrong'})
    })
   }
  }
  const d=data(r);if(!d)return;
  if(/^piece:|^undo:/.test(a)||b.matches('.chip[data-c],#clear')){
   const selection={opción:txt(b),operación:a==='clear'?'vaciar':a.startsWith('undo:')?'quitar':'añadir',posición:a.split(':')[1]??all('.chip',r).indexOf(b)};
   return after(()=>{const next=pieces(sea&&!r.isConnected?q('#modal .content'):r);
    if(next!==d.answer)send(d,a==='clear'?'retry':'selection',{previous:d.answer,answer:next,selection})})
  }
  const choice=b.matches('[data-act^="answer:"],.answer[data-a]');
  if((!choice&&a!=='check')||(!sea&&q('#feedback.show',r)))return;
  if(choice){
   const answer=b.dataset.a??b.lastChild?.textContent;
   d.answer=answer;d.selection={opción:answer,posición:all('.answers button',r).indexOf(b)+1}
  }
  after(()=>{
   let feedback,status;
   if(!sea){
    const f=q('#feedback.show',r);if(!f)return;
    feedback=txt(f);status=f.matches('.good')?'ok':'wrong'
   }else if(d.mode==='Entrenamiento'&&q('#modal .info')){
    const h=t('#modalHeading');feedback=join(h,t('#modal .info'));status=h==='¡Muy bien!'?'ok':'wrong'
   }else if(q('#panel .answer')){
    const h=q('#panel h2.correct,#panel h2.wrong');
    feedback=join(txt(h),t('#panel .answer'),t('#panel .explain'));status=h?.matches('.correct')?'ok':'wrong'
   }else if(!d.answer.trim()&&t('#toast')==='Escribe tu respuesta primero.')feedback=t('#toast');
   if(feedback)send(d,status?'check':'feedback',{feedback,status})
  })
 }
 function bind(el,type,f,capture=true){el.addEventListener(type,e=>{if(e.isTrusted)try{f(e)}catch{}},{capture,signal:ctrl.signal})}
 bind(doc,'input',e=>{
  if(!e.target.matches('#typed,#typedDate'))return;
  dirty=data(e.target.closest('#stage,#modal .content,#panel'));clearTimeout(timer);timer=setTimeout(drafts,1600)
 });
 bind(doc,'focusout',drafts);
 bind(doc,'click',e=>handle(e.target.closest('button')));
 bind(doc,'keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const r=sea?(q('#shade:not([hidden])')||q('#main')):box();
  if(e.target.matches('input')){
   if(e.key==='Enter'&&e.target.matches('#typed,#typedDate'))handle(q('#check,[data-act=check]',r));
   return
  }
  if(!sea||e.repeat)return;
  if(/^[1-9]$/.test(e.key))handle(all('.pick,.chip,.move,.words .word,.tile[data-act]',r)[Number(e.key)-1]);
  if((e.key==='Enter'||e.key===' ')&&!e.target.matches('button'))handle(q('[data-act=check]',r))
 });
 for(const type of ['click','keydown'])bind(w,type,()=>{if(job)flush()},false);
 return {managed:true,flush,attempt(){},destroy(){flush();ctrl.abort()}}
}

/* Hojas con referencias estables, corrección diferida y autocorrección guiada. */
function adaptRepaso(root,emit,opts={}){
 const q=(s,x=root)=>x?.querySelector(s),all=(s,x=root)=>[...x.querySelectorAll(s)];
 const voc=q('#fb3bank'),u4=q('.task[data-id][data-answers][data-why] input[id^="q-"]');
 const tech=q('#root section.q[id^="question-"] [data-hint]')&&q('#root section.q [data-reveal]')&&[...root.scripts].some(s=>s.textContent.includes('function qHTML(q,j,i=state.index)')&&!s.textContent.includes('TRIBECA_EVIDENCE_335'));
 if(!voc&&!u4&&!tech)return null;
 const ctrl=new AbortController(),dirty=new Map(),history=new Map(),help=new Set();
 const on=(t,f)=>root.addEventListener(t,e=>{if(e.isTrusted)try{f(e)}catch{}},{capture:true,signal:ctrl.signal});
 const text=e=>e?.innerText?.trim()||'';
 const unit=u4?(q('#q-c1-0')?'consolidacion':'secuencia'):'';
 const at=(d,k)=>q('#question-'+k,d);
 function describe(el){
  if(voc){
   if(!el.matches('.row input[data-i]'))return;
   const mode=q('[data-mode][aria-pressed=true]')?.dataset.mode;
   if(!mode)return;
   return {key:mode+'-'+el.dataset.i,question:el.getAttribute('aria-label'),answer:el.value}
  }
  if(u4){
   const item=el.closest('.task[data-id][data-answers]');if(!item)return;
   return {key:'english.unit4.'+unit+'.'+item.dataset.id,question:text(q('label',item)),answer:q('input',item).value}
  }
  const item=el.closest('section.q[id^="question-"]');if(!item)return;
  const k=item.id.slice(9),v=q('[data-answer]',item),chosen=q('[data-choice][aria-pressed=true]',item);
  const a=v?v.value:chosen?text(chosen):undefined;
  return {key:k,question:text(q('.prompt',item)),answer:a,mode:v||chosen||q('[data-choice]',item)?'Pantalla':'Papel'}
 }
 function send(d,kind,more={}){
  if(!d)return;
  const h=history.get(d.key)||{};
  if(kind==='draft'&&h.value===d.answer)return;
  if(kind==='hint'||kind==='solution')help.add(d.key);
  const previous=kind==='check'?h.before??h.last:h.value;
  emit({...d,kind,previous,assisted:help.has(d.key),source:tech?'mecanismos':voc?'vocabulario-tandas':'ingles-unidad4',version:opts.version,...more});
  if(kind==='check'){h.last=d.answer;delete h.before}
  if(kind==='hint'||kind==='solution')h.before=d.answer;
  h.value=d.answer;history.set(d.key,h)
 }
 function flush(key){
  for(const [k,d] of dirty)if(key==null||k===key){clearTimeout(d.timer);dirty.delete(k);send(d.entry,'draft')}
 }
 on('input',e=>{
  if(!e.target.matches('input:not([type]),input[type=text],input[type=number],textarea'))return;
  const d=describe(e.target);if(!d)return;
  clearTimeout(dirty.get(d.key)?.timer);
  dirty.set(d.key,{entry:d,timer:setTimeout(()=>flush(d.key),1550)})
 });
 on('focusout',e=>{const d=describe(e.target);if(d)flush(d.key)});
 const checkU4=b=>{
  const d=describe(b);if(!d)return;flush(d.key);
  const box=b.closest('.task');
  setTimeout(()=>{
   const fb=q('.feedback',box);if(!text(fb))return;
   send(d,'check',{feedback:text(fb),status:!d.answer.trim()?'form':fb.classList.contains('good')?'ok':'wrong'})
  },0)
 };
 if(u4)on('keydown',e=>{if(e.key==='Enter'&&unit==='secuencia'&&e.target.matches('.task input'))checkU4(e.target)});
 on('click',e=>{
  const b=e.target.closest('button,summary');if(!b)return;
  flush();
  if(voc)return;
  const d=describe(b);
  if(u4&&d&&b.matches('button')){checkU4(b);return}
  if(b.matches('summary')&&!b.parentElement.open){
   const t=b.parentElement;
   const item=d||{key:'guia-'+(b.closest('article')?.id||'')+text(b),question:text(b)};
   setTimeout(()=>{if(t.open&&text(t))send(item,'hint',{help:text(t)})},0);return
  }
  if(!tech)return;
  if(!d){
   if(b.matches('[data-rad],#stepmotion,#reversemotion,#resetlab')){
    const num=q('#index')?.value;
    setTimeout(()=>send({key:'laboratorio-'+num,question:text(q('.section-title h2'))||'Experimenta',answer:b.innerText},'selection',{feedback:text(q('#diagram'))}),0)
   }return
  }
  if(b.hasAttribute('data-choice')){send({...d,answer:text(b)},'selection',{selection:text(b)});return}
  if(b.matches('[data-mark]')){send({...d,mode:'Papel'},'review',{selection:text(b),status:b.dataset.value,feedback:text(b)});return}
  if(!b.matches('[data-hint],[data-reveal]')||b.getAttribute('aria-expanded')==='true')return;
  const hint=b.hasAttribute('data-hint');
  setTimeout(()=>{const shown=text(q(hint?'.hint-box':'.solution',at(root,d.key)));if(shown)send(d,hint?'hint':'solution',{help:shown})},0)
 });
 if(tech)on('change',e=>{
  if(!e.target.matches('[data-lab],#radAngle'))return;
  const number=q('#index')?.value||'0',title=text(q('.section-title h2')),z=e.target;
  const value={parámetro:z.dataset.lab||z.id,valor:z.value,opción:z.selectedOptions?.[0]?.textContent};
  setTimeout(()=>send({key:'laboratorio-'+number,question:title||'Experimenta',answer:value},'selection',{feedback:text(q('#diagram'))}),0)
 });
 function checked(key,status,assisted){
  if(!tech||['shown','paper-ok','paper-no'].includes(status))return;
  const area=at(root,key);if(!area)return;
  const d=describe(area);if(!d)return;
  flush(key);
  if(assisted)help.add(key);
  queueMicrotask(()=>{
   const box=at(root,key)||area,chosen=q('[data-choice][aria-pressed=true]',box),fb=q('.feedback',box);
   if(chosen)d.answer=text(chosen);send(d,'check',{feedback:text(fb)||fb?.textContent,status})
  })
 }
 function attempt(a){
  if(!voc||a?.source!=='fb2-vocabulary')return;
  const el=q('#v'+a.key.split('-')[1]),d=el&&describe(el);if(!d||d.key!==a.key)return;
  flush(d.key);send(d,'check',{status:a.status,expected:a.expected,question:a.question})
 }
 let obs;
 if(voc){
  let shown='';
  obs=new MutationObserver(()=>{
   const result=q('h2.result');if(!result)return;
   const active=q('[data-mode][aria-pressed=true]')?.dataset.mode||'todas',key='resultado-'+active;
   if(shown===key)return;shown=key;
   send({key,question:'Revisión de la prueba de vocabulario'},'feedback',{feedback:[text(result),text(q('h2.result + .desc')),...all('.review').map(text)].filter(Boolean).join('\n')})
  });obs.observe(root.body,{subtree:true,childList:true})
 }
 return {managed:true,checked,attempt,flush:()=>flush(),destroy(){flush();ctrl.abort();obs?.disconnect()}}
}

window.TribecaReviewAdapters=Object.freeze({mates:adaptCalculo,arte:adaptArte,desk:adaptDesk,hist:adaptHumanidades,latin:adaptLatin,english:adaptEnglish,sintaxis:adaptSintaxis,atomos:adaptAtomos,social:adaptSocial,extra:adaptExtra,nativo:adaptNativo,confirm:confirmacionAula,lab:adaptLab,practica:adaptPractica,directo:adaptDirecto,hoja:hojaDeRespuestas,guia:adaptGuia,grafica:adaptGrafica,juegos:adaptJuegos,repaso:adaptRepaso});
})();
