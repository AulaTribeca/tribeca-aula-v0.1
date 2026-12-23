// Node 24. Install the optional DOM adapter with npm install --no-save --package-lock=false linkedom@0.18.15
// node --test scripts/at26.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {parseHTML} from 'linkedom/worker';
import {read,source,exam} from '../tests/at26-fixture.mjs';

const tick = () => new Promise(resolve=>setTimeout(resolve,10));
function classroom({notes=false,role='student',prior=[],user='alumna',mid='modelo',payload=exam(notes)}={}) {
  const {document,Event,CustomEvent,MutationObserver,HTMLInputElement} = parseHTML('<html><head></head><body><article></article></body></html>');
  // LinkeDOM omits the checked property and named form controls.
  if (!('checked' in HTMLInputElement.prototype)) Object.defineProperty(HTMLInputElement.prototype,'checked',{
    get(){return this.hasAttribute('checked')},set(value){this.toggleAttribute('checked',value)}
  });
  const storage=new Map(), attempts=[], progress=[], errors=[];
  const db={fail:false,from(name){
    assert.ok(['student_resource_progress','exam_attempts'].includes(name),name);
    let row;
    return {
      insert(value){row=value;return this},update(value){row=value;return this},
      eq(){return this},select(){return this},maybeSingle(){return this.single()},
      single(){
        if(name==='exam_attempts' && db.fail)return {error:{message:'sin red'}};
        (name==='exam_attempts'?attempts:progress).push(structuredClone(row));
        return {data:row};
      }
    };
  }};
  const win={document,location:new URL('https://test.invalid/'),navigator:{},CustomEvent,MutationObserver,
    setTimeout,clearTimeout,setInterval:()=>0,clearInterval,TextEncoder,TextDecoder,atob,btoa,URL,URLSearchParams,crypto,
    console:{...console,error:(...args)=>errors.push(args.join(' '))},CSS:{escape:String},
    addEventListener(){},dispatchEvent(){},matchMedia:()=>({matches:false}),showToast(){},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}};
  win.window=win;
  runInNewContext(read('resource-progress.js'),win);
  // Exclude the app-wide hydration observer. The progress observer remains active.
  win.__tribecaEmbedHydrationObserver=true;
  runInNewContext(source,win);
  Object.assign(win.TribecaAuth,{profile:{id:user,role},user:{id:user},client:db,
    data:{materials:[],resourceProgress:structuredClone(prior),examAttempts:[]}});
  const $=s=>document.querySelector(s);
  win.mountTest(payload,mid);
  const form=$('form');
  Object.defineProperty(form,'elements',{get(){
    const fields=[...form.querySelectorAll('input,button')];
    for(const el of fields)if(el.name)fields[el.name]=el;
    return fields;
  }});
  function enter(i,value){
    const inputs=[...form.querySelectorAll('[name="q'+i+'"]')];
    const el=inputs.length===1?inputs[0]:inputs.find(x=>x.value===String(value));
    if(el.type==='radio')inputs.forEach(x=>x.checked=x===el);
    else el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  async function flush(){
    await tick();
    await win.TribecaProgress.flushAll();
    assert.deepEqual(errors,[]);
  }
  async function finish(){
    $('[data-t129-grade-exam]').click();
    for(let i=0;i<80&&$('[data-t111-retake-exam]')?.disabled&&!$('.exam-score-card [role=status]');i++)await tick();
    await flush();
    assert.ok($('[data-t111-retake-exam]'));
  }
  return {$,form,enter,flush,finish,db,attempts,progress,storage};
}

test('Editar en modo comprobación conserva la revisión y actualiza cada apartado',async()=>{
  const {$,enter,attempts,flush}=classroom();
  const check=$('.at26row button'),paper=$('.at26row button:nth-child(2)'),report=$('.at26report');
  assert.equal(check.getAttribute('aria-controls'),report.id);
  assert.equal(report.getAttribute('role'),'status');
  assert.equal(report.getAttribute('aria-live'),'polite');
  enter(0,'+2');
  assert.equal(report.textContent,'');
  check.click();
  assert.match(report.textContent,/Revisa tu respuesta.*Pendiente/);
  enter(0,'-');
  assert.equal(check.getAttribute('aria-expanded'),'true');
  enter(0,'-2');enter(1,1);
  assert.match(report.textContent,/a\) Correcto.*b\) Revisa tu respuesta/);
  enter(1,0);enter(0,'');
  assert.match(report.textContent,/a\) Pendiente.*b\) Correcto/);
  assert.equal($('.exam-paper-section:last-child .at26report').textContent,'');
  paper.click();
  assert.equal(check.getAttribute('aria-expanded'),'false');
  assert.equal(paper.getAttribute('aria-expanded'),'true');
  const solution=report.textContent;
  assert.match(solution,/−2.*Protón/);
  enter(0,'2-');assert.equal(report.textContent,solution);
  paper.click();assert.equal(report.textContent,'');
  check.click();check.click();enter(0,'2');assert.equal(report.textContent,'');
  await flush();assert.equal(attempts.length,0);
});

test('Borrador por alumno y material, recuperación y progreso después de entregar',async()=>{
  const a=classroom();
  a.enter(0,'²⁻');a.enter(1,0);a.$('.at26row button').click();await a.flush();
  const draft=a.progress.at(-1);
  assert.equal(draft.completed,false);assert.equal(draft.progress_percent,20);
  assert.equal(a.attempts.length,0);
  const prior=[draft];
  assert.equal(classroom({prior,user:'otro'}).$('[name=q0]').value,'');
  assert.equal(classroom({prior,mid:'otro'}).$('[name=q0]').value,'');
  const b=classroom({prior});
  assert.equal(b.$('[name=q0]').value,'²⁻');assert.equal(b.$('[name=q1]:checked').value,'0');
  b.enter(2,'Co');await b.finish();
  assert.equal(b.attempts[0].score,3);
  assert.equal(b.progress.at(-1).completed,true);
  assert.equal(b.progress.at(-1).progress_percent,30);
  assert.equal(b.progress.at(-1).state.dom.controls[3].value,'Co');
  assert.equal(b.storage.size,0);
});

for(const notes of [false,true])test('Comprobación, nota y equivalencias · '+(notes?'apuntes':'estándar'),async()=>{
  const {$,form,enter,finish,attempts,progress}=classroom({notes});
  assert.equal(form.classList.contains('at26notes'),notes);
  const buttons=form.querySelectorAll('.at26row button:first-child');
  buttons.forEach(b=>b.click());
  const variants=['2-',0,'Co','Al2O3','1s^2','2 8 7',' ENLACE   IONICO ','63.6 u','³⁺','[Ne] 3s^2 3p^5'];
  const wrong=['+2',1,'CO','Al2O2','1s^3','2 7 8','metálico','63.7 u','-3','[Ne] 3s^2 3p^4'];
  wrong.forEach((v,i)=>enter(i,v));
  assert.equal(form.querySelectorAll('.at26err').length,10);
  variants.forEach((v,i)=>enter(i,v));
  assert.equal(form.querySelectorAll('.at26ok').length,10);
  if(notes){enter(2,'CO');enter(8,'-3');}
  const good=notes?8:10;
  assert.equal(form.querySelectorAll('.at26ok').length,good);
  await finish();
  assert.equal(attempts.length,1);
  assert.equal(attempts[0].score,good);
  assert.equal(attempts[0].percent,good*10);
  assert.equal(attempts[0].max_score,10);
  assert.equal(attempts[0].answers[0].value,'2-');
  assert.equal(attempts[0].answers.filter(a=>a.fraction===1).length,good);
  assert.equal($('.exam-score-card strong').textContent,good.toFixed(2)+'/10');
  assert.ok([...form.querySelectorAll('input,.at26row button,[data-t129-grade-exam]')].every(el=>el.disabled));
  assert.equal(progress.at(-1).progress_percent,100);
  assert.equal(progress.at(-1).completed,true);
  $('[data-t111-retake-exam]').click();
  assert.equal($('form').classList.contains('at26notes'),notes);
  assert.equal($('[name=q0]').value,'');
  assert.equal($('.at26row button').getAttribute('aria-expanded'),'false');
});

test('Entrega sin confirmar, reenvío y control de doble corrección',async()=>{
  const a=classroom();
  a.db.fail=true;
  a.enter(0,'-2');await a.finish();
  assert.equal(a.attempts.length,0);
  assert.equal(a.progress.at(-1).completed,false);
  assert.equal(a.$('[data-t111-retake-exam]').disabled,true);
  a.db.fail=false;
  a.$('.exam-score-card [role=status] + button').click();
  await a.flush();
  assert.equal(a.attempts.length,1);
  assert.equal(a.progress.at(-1).completed,true);
  assert.equal(a.progress.at(-1).progress_percent,10);
  a.form.dispatchEvent(new a.form.ownerDocument.defaultView.Event('submit',{bubbles:true}));
  await a.flush();assert.equal(a.attempts.length,1);
});

test('Docente sin escrituras, examen ajeno sin controles at26',async()=>{
  const a=classroom({role:'teacher'});
  await a.finish();
  assert.equal(a.$('.exam-score-card strong').textContent,'0.00/10');
  assert.equal(a.progress.length+a.attempts.length,0);
  const payload=exam();payload.questions.forEach((q,i)=>q.id='otro-'+i);
  const b=classroom({payload});
  assert.equal(b.$('.at26row'),null);
  b.enter(0,'-2');await b.finish();assert.equal(b.attempts[0].score,1);
});

for (const edition of ['01','02','03']) for(const book of ['secuencia','consolidacion']){
  test('Respuestas del recurso '+edition+' · '+book,()=>{
    const html=read('recursos/fq3/'+edition+'/'+book+'.html');
    const data=JSON.parse(html.match(/<script id="book" type="application\/json">([\s\S]*?)<\/script>/)[1]);
    const items=data.groups.flatMap(g=>g.items);
    const matcher=html.match(/const clean=x=>[\s\S]*?function accepts\(q,v\)\{[\s\S]*?\n\}/)[0];
    const accepts=runInNewContext(matcher+'; accepts',{first:a=>Array.isArray(a)?a[0]:a});
    for(const q of items)for(const answer of [].concat(q.a))assert.ok(accepts(q,answer),String(answer));
    for(const [key,yes,no] of [['1s² 2s² 2p⁶','1s^2 2s2 2p6','1s2 2s2 2p5'],
      ['-2','²⁻','+2'],['2-8-8-1','2, 8, 8, 1','2-8-7-2'],
      ...(book==='consolidacion'?[['Al2O3','Al₂O₃','Al₂O₂'],['Co','Co','CO']]:[])]){
      const q=items.find(q=>!q.options&&[].concat(q.a).some(a=>a.replace('−','-')===key));
      assert.ok(q,key);assert.ok(accepts(q,yes),yes);assert.ok(!accepts(q,no),no);
    }
  });
}

test('Versión de los scripts coherente entre el índice y la caché',()=>{
  const index=read('index.html'),sw=read('service-worker.js');
  for(const name of ['supabase-auth.js','resource-progress.js']){
    const tag=index.match(new RegExp(name+'[?]v=[^"]+'))[0];
    assert.ok(sw.includes("'./"+tag+"'"));
  }
});
