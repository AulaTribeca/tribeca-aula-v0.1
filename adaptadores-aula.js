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

window.TribecaReviewAdapters=Object.freeze({mates:adaptCalculo,arte:adaptArte,desk:adaptDesk,hist:adaptHumanidades,latin:adaptLatin});
})();
