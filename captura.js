/* Compatibilidad para ejercicios con controles HTML. Los recursos con eventos
   propios declaran data-tribeca-audit="explicit". No observa pulsaciones. */
function captureTribecaActivity(root,emit,opts={}){
  const doc=root?.ownerDocument||root,empty={flush(){},destroy(){},attempt(){}};
  const explicit=()=>opts.explicit||root?.matches?.('[data-tribeca-audit="explicit"]')||doc?.documentElement?.matches('[data-tribeca-audit="explicit"]');
  if(!root?.addEventListener||typeof emit!=='function'||explicit())return empty;
  const Q='[data-tribeca-key],[data-exam-q],[data-quiz-q],[data-t133-zone],[data-question-id],[data-exercise-id],[data-k]:not(button):not(input):not(select):not(textarea),.task,.exercise,.question,.exercise-item,.quiz-question,.exam-question,.e19-question,.rlGame,.sheet .row,.review:has(textarea[data-note]),fieldset';
  const control='input,textarea,select,[contenteditable="true"],[contenteditable="plaintext-only"]';
  const pick='button.option,button.choice,button[data-op],button[data-choice],button[data-answer],button[data-option],[role="option"],[role="radio"],[role="checkbox"],[data-r="choices"] button';
  const skip='[data-tribeca-audit="off"],[data-tribeca-audit="explicit"],[data-private],[data-sensitive],nav,aside,menu,[role="navigation"],[role="menu"],[role="tablist"],[role="search"],.settings,.preferences,.toolbar,.filters,.search,.auth,form:has(input[type=password])';
  const ignore=/(?:password|passwd|passcode|secret|contrasen|contrasin|contrasinal|clave de acceso|credencial|e ?mail|correo|telefono|phone|movil|contacto|domicilio|direccion|dni\b|birthday|usuario|username|login|student.?name|nombre y apellidos|nome e apelido|nombre completo|token|search|buscar|busca en|procura|filtro|filter|ajustes|preferencias|font.?size|tamano de letra|tema visual|dark.?mode|modo oscuro|zoom|volume[n]?|velocidad|velocidade|saltar a|seleccionar tema|elegir tanda|ir a la|indice de|cambiar idioma|seleccionar idioma)/;
  const fb='[data-exam-feedback],[data-quiz-feedback],[data-feedback],.feedback,.e19-fb,.fb,.feed [role="status"],.feed .wrong,.feed .ok,.feed .form,[role="alert"],[role="status"],.correction,.correccion,.feedback-message,.answer-feedback,[id^="feedback"]';
  const tips='[data-tribeca-hint],.aid,.hint,.pista,.tip,.ayuda,.help-text,.help-content,.hint-content,.example,.lesson,.model,.sol,.solution,.solucion,.answer-key,[data-solution]:not(button),[data-hint]:not(button),[id^="hint"]:not(button),[id^="pista"]:not(button)';
  const context='legend,.ask,.prompt,.wb-sentence,.wb-task p,.enunciado,.question-text,.exercise-prompt,[data-prompt],[data-r="question"],.stem,.qtext,.question-title';
  const clean=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const inside=e=>!!e&&root.contains(e);
  const visible=e=>inside(e)&&!e.closest('[hidden],[aria-hidden=true],dialog:not([open])')&&!!e.getClientRects().length&&(!e.checkVisibility||e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
  const text=e=>visible(e)&&!e.querySelector('[data-private],[data-sensitive],[data-tribeca-audit=off],input[type=password],input[type=email],input[type=tel],input[type=file]')?String(e.innerText||'').trim():'';
  const all=(e,s)=>[...e.querySelectorAll(s)];
  const label=e=>String(e.getAttribute('aria-label')||text(e.labels?.[0]?.querySelector('span'))||text(e.labels?.[0])||e.getAttribute('placeholder')||e.name||e.id||'');
  const hash=s=>{let h=0;for(let j=0;j<s.length;j++)h=(Math.imul(h,31)+s.charCodeAt(j))|0;return(h>>>0).toString(36)};
  const safe=e=>!e.closest(skip)&&![e.name,e.id].some(x=>/^(?:pass|pwd|pin|key|name|nombre|apellidos|nome|apelidos|tel|firstname|lastname|studentname|contact|auth|lang|language|idioma|theme|preferences|buscador|filtro)$/i.test(x||''))&&!ignore.test(clean([e.id,e.name,e.getAttribute('aria-label'),e.getAttribute('placeholder'),e.getAttribute('title'),e.className, text(e.labels?.[0]?.querySelector('span'))].join(' ')));
  const usable=e=>e.matches(control)&&visible(e)&&safe(e)&&
     (!e.matches('input')||['text','number','checkbox','radio'].includes(e.type))&&
     ['','off','on'].includes(e.getAttribute('autocomplete')||'')&&
     !/^(?:search|email|tel|url)$/i.test(e.inputMode||'')&&
     !ignore.test(clean(label(e)));
  const owner=e=>{let q=e.closest(Q);return inside(q)?q:null};
  const byId=id=>{let e=id&&doc.getElementById(id);return inside(e)?e:null};
  function prompt(q){
    const ref=byId(q.getAttribute('aria-labelledby'));
    let t=text(ref)||all(q,context).map(text).find(Boolean);
    if(!t&&q.matches('.wb-table-row'))t=all(q,'span:not(.wb-n)').map(text).filter(Boolean).join(' · ');
    if(!t)t=text(q.querySelector(':scope > p,:scope > h3,:scope > h4,:scope > h2,:scope > label[for]'));
    return t||q.getAttribute('aria-label')||'';
  }
  function identify(q){
    if(!visible(q)||q.closest(skip))return null;
    const d=q.dataset,question=prompt(q),field=q.querySelector(control),native=d.examQ??d.quizQ??d.t133Zone;
    const hard=d.tribecaKey||d.k||d.questionId||d.exerciseId||q.querySelector('[data-check]')?.dataset.check||q.querySelector('[data-input]')?.dataset.input||(native!=null?(d.examQ!=null?'exam:':d.quizQ!=null?'quiz:':'schema:')+native:'');
    if(!hard&&!question&&!field?.matches('[data-note],input[data-i]'))return null;
    if(ignore.test(clean(question))&&!(hard&&q.matches('[data-exam-q],[data-quiz-q]')))return null;
    const name=field?.name||field?.id||q.id||'';
    const key=hard||('dom:'+hash([name,question,text(q.closest('section')?.querySelector(':scope > h2'))].join('|')));
    const version=String(opts.version||opts.initial?.version||opts.initial?.v||doc.documentElement.dataset.version||'controls-1');
    return {key,question:question||(field&&usable(field)?label(field):'')||String(hard),version};
  }
  function options(e){
    if(e.matches('select'))return [...e.selectedOptions].filter(o=>o.value!=='').map(o=>({valor:o.value,opción:o.label}));
    return [{valor:e.value,opción:label(e)}];
  }
  function answer(q){
    const fields=all(q,control).filter(e=>owner(e)===q&&usable(e));
    if(fields.length){
      const picks=fields.every(e=>e.type==='checkbox'||e.type==='radio');
      if(picks)return fields.filter(e=>e.checked).flatMap(options);
      const values=fields.map((e,j)=>({campo:label(e)||String(j+1),valor:e.matches('select')?options(e):e.type==='checkbox'||e.type==='radio'?e.checked:e.isContentEditable?e.innerText:e.value}));
      return values.length===1?values[0].valor:values;
    }
    if(q.hasAttribute('data-t133-zone'))return q.dataset.itemText||'';
    const choices=all(q,pick).filter(e=>owner(e)===q&&visible(e)&&safe(e));
    if(choices.length)return choices.filter(e=>e.matches('[aria-pressed=true],[aria-checked=true],[aria-selected=true],.selected,.chosen,.is-selected')).map(e=>text(e));
    return undefined;
  }
  function rendered(q,selector){
    const list=all(q,selector).filter(el=>visible(el)&&!el.closest(skip)&&!el.matches('button,input,textarea,select,summary')&&!el.querySelector(control));
    return list.filter(e=>!list.some(a=>a!==e&&a.contains(e))).map(text).filter(Boolean).join('\n');
  }
  function feedback(q){
    if(!inside(q))return '';
    if(q.hasAttribute('data-t133-zone')){
      const schema=q.closest('.schema-activity');
      if(!inside(schema))return '';
      const row=all(schema,'.schema-answer-review li')[all(schema,'[data-t133-zone]').indexOf(q)];
      return text(row)||text(schema.querySelector('.schema-live-feedback'));
    }
    return rendered(q,fb)||text(q.querySelector('.feed:not(:has(.tip,.sol,.hint,.model))'));
  }
  function help(q,b){
    const details=b?.closest('summary')?.parentElement;
    if(details?.open&&!details.querySelector(control))return all(details,':scope > :not(summary)').filter(el=>!el.matches('button')&&!el.querySelector(control)).map(text).filter(Boolean).join('\n')||text(details).slice(text(b).length).trim();
    const area=byId(b?.getAttribute('aria-controls'));
    if(area&&!area.matches('nav,aside,menu')&&!area.querySelector(control))return text(area);
    const pop=root.querySelector('dialog[open]');
    if(pop&&!pop.contains(b)&&!pop.querySelector(control)){
      const sample=rendered(pop,tips);if(sample)return sample;
    }
    return rendered(q,tips);
  }
  const dirty=new Map(),last=new Map(),assisted=new Set(),pending=new Set(),hooks=[];
  let stopped=false;
  const allowed=()=>!stopped&&!explicit();
  function write(info,kind,a,extra={}){
    if(!allowed()||!info)return;
    const key=info.key,init=opts.initial||{};
    const previous=last.get(key);
    const aided=assisted.has(key)||!!(init.hints?.[key]||init.aid?.[key]||init.aids?.[key]||init.assisted?.[key]||init.revealed?.[key]);
    if(kind==='hint'||kind==='solution')assisted.add(key);
    if(a!==undefined)last.set(key,a);
    try{emit({...info,kind,answer:a,previous,assisted:aided||assisted.has(key),source:'controls',...extra})}catch(_){}
  }
  function remember(q,info){if(!last.has(info.key))last.set(info.key,answer(q))}
  function store(e){
    let item=dirty.get(e);if(!item)return;
    dirty.delete(e);
    const {q,info}=item;
    const a=visible(q)&&usable(e)?answer(q):item.saved;
    if(a===undefined||JSON.stringify(last.get(info.key))===JSON.stringify(a))return;
    const f=q.hasAttribute('data-t133-zone')?feedback(q):'';
    write(info,'draft',a,f?{feedback:f}:{});
    if(!f&&inside(q)&&q.querySelector(fb)){
      const t={q,kind:'feedback',info,original:a,before:feedback(q),attempt:true};
      pending.add(t);t.timer=setTimeout(()=>resolve(t),0)
    }
  }
  const saveDrafts=()=>[...dirty.keys()].forEach(store);
  function listen(type,cb){
    const h=e=>{if(allowed()&&e.isTrusted&&inside(e.target))try{cb(e)}catch(_){}};
    root.addEventListener(type,h,true);hooks.push([type,h]);
  }
  function input(e){
    const el=e.target;
    if(!el.matches?.(control)||!usable(el))return;
    const q=owner(el),info=q&&identify(q);
    if(!info)return;
    const choice=el.matches('select,input[type=radio],input[type=checkbox]');
    if(e.type==='focusin'){remember(q,info);return}
    if(choice){
      if(e.type==='change'){
        const snapshot=answer(q);
        write(info,'selection',snapshot);
        const t={q,kind:'feedback',info,original:snapshot,before:feedback(q),attempt:true};
        pending.add(t);t.timer=setTimeout(()=>resolve(t),0);
      }
    }else if(e.type==='input'){
      dirty.set(el,{q,info,saved:answer(q)});
    }
  }
  function resolve(t,final=false){
    if(!pending.delete(t)||!allowed())return;
    clearTimeout(t.timer);
    const {q,b,kind,before,info,original,attempt}=t;
    let a=original;
    const current=inside(q)?q:byId(q.id);
    const ff=current?feedback(current):'';
    const diff=ff&&ff!==before?ff:'';
    const wait=()=>{
      if(final||!current||!visible(current)||t.tries>=4||t.kind==='reset'||t.kind==='retry')return false;
      t.tries=(t.tries||0)+1;
      pending.add(t);t.timer=setTimeout(()=>resolve(t),[0,45,115,270,500][t.tries]);
      return true;
    };
    if(current&&identify(current)?.key!==info.key&&!attempt)return;
    if(kind==='selection'){
      const chosen=current?answer(current):null;
      if(q.hasAttribute('data-t133-zone')&&chosen===original)return;
      a=(Array.isArray(chosen)&&chosen.length&&JSON.stringify(chosen)!==JSON.stringify(original))||q.hasAttribute('data-t133-zone')?chosen:t.option;
      if(attempt){
        if(diff)write(info,'feedback',a,{feedback:diff});
      }else if(a!=null)write(info,'selection',a,diff?{feedback:diff}:{});
      if(!diff&&current&&!ff){
        t.kind='feedback';t.attempt=true;t.original=a;wait();
      }
      return;
    }
    if(kind==='hint'||kind==='solution'){
      let content=current?help(current,b):'';
      if(!content&&diff)content=diff;
      if(content&&content!==t.oldHelp){
        const shown=t.oldHelp&&content.startsWith(t.oldHelp+'\n')?content.slice(t.oldHelp.length+1):content;
        write(info,kind,a,{help:shown});
      }
      else if(!content)wait();
      return;
    }
    if(kind==='retry'||kind==='reset'){
      if(!current||JSON.stringify(answer(current))!==JSON.stringify(original)||ff!==before){
        write(info,kind,current?answer(current):undefined,{previous:original});
      }
      return;
    }
    if(attempt){
      if(diff)write(info,'feedback',a,{feedback:diff});
      else if(!ff)wait();
      return;
    }
    if(!ff){wait();return}
    const state=current?.matches('.is-correct')?'ok':current?.matches('.is-incorrect,.is-wrong')?'wrong':current?.matches('.is-partial')?'partial':undefined;
    write(info,kind,a,{feedback:ff,status:state});
  }
  function arm(q,b,kind,option){
    const info=identify(q);
    if(!info)return;
    const original=answer(q);
    if(original===undefined&&kind!=='selection'&&!(q.querySelector('[data-paper]')&&(kind==='solution'||kind==='hint')))return;
    if([...pending].some(t=>t.q===q&&t.kind===kind))return;
    const t={q,b,kind,info,original,before:feedback(q),option};
    if(kind==='hint'||kind==='solution')t.oldHelp=help(q,b);
    pending.add(t);
    t.timer=setTimeout(()=>resolve(t),0);
  }
  function action(e){
    let b=e.target.closest?.('button,summary,[role="button"],[role="option"],[role="radio"],[role="checkbox"],input[type=submit],input[type=reset],[data-t133-zone]');
    const form=e.type==='submit'?e.target:null;
    if(!form&&(!inside(b)||b.disabled||!visible(b)||!safe(b)))return;
    const q=b&&owner(b);
    if(q&&(b.matches(pick)||b.hasAttribute('data-t133-zone'))){
      if(!e.target.matches(control))arm(q,b,'selection',text(b));
      return
    }
    const a=clean(b?.dataset.act||b?.dataset.action||'');
    const t=clean(text(b)||b?.getAttribute('aria-label')||b?.value);
    if(/^(?:cerrar|ocultar|pechar|agochar|hide|close|cancel|siguiente|seguinte|anterior|volver|indice|next|back|saltar|reintentar el envio)/.test(t))return;
    let kind;
    if(form||b.matches('[data-t129-grade-exam],[data-t130-grade-quiz],[data-t133-check]')||a==='submit'||/^(finalizar y corregir|entregar examen|submit answers)/.test(t))kind='submit';
    else if(b.matches('[data-sol],[data-solution],[data-show-answer]')||/^(solution|steps|paper|model|reveal)$/.test(a)||/\b(solucion|solucions|soluciones|solucionario|resposta modelo|respuesta modelo|resposta correcta|respuesta correcta|proposta|solution|show answer|ver pasos)\b/.test(t))kind='solution';
    else if(b.matches('[data-hint],[data-help]')||/^(hint|help|clue|tip)$/.test(a)||/\b(pista|ayuda|axuda|ver ejemplo|ver exemplo|hint|clue|help)\b/.test(t))kind='hint';
    else if(b.matches('[data-t130-retake-quiz],[data-t129-retake-exam]')||/^(retry|repeat|again)$/.test(a)||/^(rehacer|repetir el ejercicio|reintentar|tentar de novo|intentar de nuevo|try again)/.test(t))kind='retry';
    else if(b.matches('[data-t133-reset]')||a==='reset'||/^(borrar respuestas|reiniciar ejercicio|reset answers)/.test(t))kind='reset';
    else if(b.matches('[data-check],[data-grade]')||/^(check|grade|validate|correct)$/.test(a)||/^(comprobar|corregir|corrixir|revisar resposta|revisar respuesta|check|verify|validate)/.test(t))kind='check';
    if(!kind)return;
    saveDrafts();
    if(q){arm(q,b,kind);return}
    if(kind==='solution'||kind==='hint')return;
    const host=form||b.closest('form,.schema-activity')||root;
    if(!inside(host))return;
    all(host,Q).filter(el=>!el.querySelector(Q)).forEach(el=>arm(el,b,kind));
  }
  function attempt(ev){
    if(!allowed())return;
    let k=ev?.key;
    let t=[...pending].find(x=>k!=null&&String(x.info.key)===String(k));
    if(!t&&pending.size===1){
      const only=[...pending][0];
      if(k==null||only.kind!=='feedback')t=only;
    }
    if(!t&&k!=null){
      const q=byId('q'+k)||byId('q-'+k)||all(root,'[data-k]:not(button)').find(e=>e.dataset.k===String(k));
      if(q){arm(q,null,'check');t=[...pending].find(x=>x.q===q)}
    }
    if(t){t.attempt=true;if(k!=null)t.info={...t.info,key:String(k)}}
  }
  function drain(){for(const t of [...pending])resolve(t,true)}
  function flush(){saveDrafts();drain()}
  function destroy(){
    if(stopped)return;
    flush();stopped=true;
    hooks.forEach(([type,h])=>root.removeEventListener(type,h,true));
    dirty.clear();last.clear();assisted.clear();
  }
  listen('focusin',input);listen('input',e=>{if(pending.size)drain();input(e)});listen('change',input);
  listen('focusout',e=>store(e.target));
  listen('click',e=>{if(pending.size)drain();action(e)});listen('submit',action);listen('drop',action);
  return {flush,destroy,attempt};
}
