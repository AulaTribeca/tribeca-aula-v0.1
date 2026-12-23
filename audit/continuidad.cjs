#!/usr/bin/env node
'use strict';
// Node 20+. Desde la raíz de la copia revisada, node audit/continuidad.cjs [--json] [--strict].
// --alumno comprueba C1 y C2 sobre las copias alumno.js y cuaderno.js de esta carpeta.
// --integrado comprueba C1 y C2 sobre archivos ya integrados en --root.
// Puede indicarse otra copia local mediante --root=/ruta. No se arranca la aplicación.
// Solo se leen tres fuentes locales. Sin red, navegador, credenciales ni datos de usuarios.
// 0 = ejecución válida, 1 = incidencia reproducida en modo --strict, 2 = prueba no concluyente.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(process.argv.find(a => a.startsWith('--root='))?.slice(7) || path.join(__dirname, '..'));
const auth = 'supabase-auth.js', book = 'tribeca-estudio.js', progress = 'resource-progress.js';
const copyTest=process.argv.includes('--alumno');
const acceptance=copyTest||process.argv.includes('--integrado');
const source = {}, blobs = {};
const clone = structuredClone, noop = () => {}, yes = () => true, no = () => false;
const user = 'qa-ficticio', material = 'qa-material', group = 'qa-grupo';
const state = () => ({profile:{id:user,role:'student'},data:{events:[],classSubjects:[],resourceProgress:[]}});
const results = [];
function record(id, title, references, observed, expected, limit, reproduced, type = 'Comportamiento local con dobles') {
  results.push({id,titulo:title,tipo:type,referencias:references,observado:observed,
    esperado:expected,limite:limit,resultado:reproduced?'REPRODUCIDO':'NO REPRODUCIDO'});
}
function read() {
  for (const f of [auth,book,progress]) {
    const copy=copyTest&&({[auth]:'alumno.js',[book]:'cuaderno.js'})[f];
    const bytes=fs.readFileSync(copy?path.join(__dirname,copy):path.join(root,f));
    source[f]=bytes.toString('utf8');
    blobs[f]=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  }
}
// Extrae declaraciones completas a la indentación exterior, sin reescribir sus cuerpos.
// Si cambia la forma del código, se detiene en vez de calcular un resultado sustitutivo.
function load(f, names, overrides) {
  const lines=source[f].split(/\r?\n/);
  const ctx=vm.createContext({...overrides},{codeGeneration:{strings:false,wasm:false}});
  const extra=[];
  if(f===auth){
    if(names.includes('ta282Save')&&source[f].includes('function ta282NeedsUnits('))extra.push('ta282NeedsUnits');
    if(names.includes('studioRefreshV268')&&source[f].includes('function materialProgressView('))extra.push('materialProgressView','updateMaterialProgressBar');
  }
  for(const name of [...names.split(' '),...extra]) {
    const first=lines.findIndex(s=>new RegExp('^  (?:async )?function '+name+'\\s*\\(').test(s));
    assert.ok(first>=0,'Falta la función '+name+' en '+f);
    let last=first;
    if(!lines[first].trimEnd().endsWith('}')) {
      last=lines.findIndex((s,i)=>i>first && /^  }\s*$/.test(s));
      assert.ok(last>first,'Cierre no encontrado en '+name);
    }
    vm.runInContext(lines.slice(first,last+1).join('\n'),ctx,{filename:f,lineOffset:first,timeout:1000});
  }
  return ctx;
}
async function calendar() {
  const State=state(), sent=[], edits=[], controls={};
  const ctx=load(auth,'ta282State ta282Classes ta282Subjects ta282Units ta282ExamForm ta282Draft ta296SubjectKey ta296SubjectMatch ta282Save',{
    State,roleTeacher:no,studentAssignedClasses:()=>[{id:group}],classroomLabel:()=>group,safe:String,
    targetClassIds:()=>[],ta277Today:()=> '2030-01-15',ta274Icon:()=>'',toast:noop,log:noop,
    parseIso:String,startMonth:String,canEditEvent:yes,table(name){
      assert.equal(name,'calendar_events');
      return {insert(row){
        sent.push(clone(row));
        return {select:()=>({single:async()=>({data:{...row,id:'qa-'+sent.length}})})};
      },update(row){
        const e=State.data.events.find(x=>x.id===State.ta282.editing);
        const conditions={};
        const q={eq(k,v){conditions[k]=v;return q;},select(){return q;},async single(){
          edits.push({patch:clone(row),conditions});
          return {data:{...e,...row}};
        }};
        return q;
      }};
    }
  });
  const html=ctx.ta282ExamForm(ctx.ta282State());
  const unitInput=html.match(/<input\b[^>]*name="units"[^>]*>/)?.[0];
  assert.ok(unitInput,'No se encontró el campo de unidades');
  const required=/\brequired\b/.test(unitInput);
  async function submit(units,mandatory=required) {
    const fields={classId:group,subjectName:'Materia sintética QA',date:'2030-01-15',units,body:''};
    const status={},button={},before=sent.length;
    const form={
      reportValidity:()=>!mandatory||units.length>0,
      querySelector:s=>s==='[type=submit]'?button:s==='[data-ta282-status]'?status:
        {focus:noop,value:fields[s.match(/name="(\w+)"/)[1]]}
    };
    await ctx.ta282Save(form);
    return {envios:sent.length-before,unidades:sent.length>before?sent.at(-1).exam_units:null,
      aviso:status.textContent||''};
  }
  controls.vacio=await submit('');
  controls.valido=await submit('2, 3, 2');
  controls.invalido=await submit('2, x');
  assert.deepEqual(controls.valido.unidades,[2,3]);
  assert.equal(controls.invalido.envios,0);
  assert.match(controls.invalido.aviso,/números/);
  if(acceptance){
    assert.equal(required,true);
    assert.equal(controls.vacio.envios,0);
    controls.soloEspacios=await submit('   ');
    assert.equal(controls.soloEspacios.envios,0);assert.match(controls.soloEspacios.aviso,/unidad/);
    const old={id:'qa-anterior',exam_class_id:group,exam_subject_name:'Materia sintética QA',exam_units:null,updated_at:'2029-01-01T10:00:00Z'};
    State.data.events.push(old);State.ta282.editing=old.id;
    const field=ctx.ta282ExamForm(State.ta282,old).match(/<input\b[^>]*name="units"[^>]*>/)?.[0];
    assert.ok(field&&!/\brequired\b/.test(field));
    await submit('',false);assert.equal(edits.length,1);
    assert.equal(Object.hasOwn(edits[0].patch,'exam_units'),false);
    assert.deepEqual(edits[0].conditions,{id:old.id,updated_at:old.updated_at});
    State.ta282.editing=old.id;await submit('1, 4',false);assert.deepEqual(edits[1].patch.exam_units,[1,4]);
    State.ta282.editing=old.id;await submit(' ',false);assert.equal(edits.length,2);
    State.ta282.editing='qa-desaparecido';assert.equal((await submit('2')).envios,0);
    controls.edicion='Se preserva el examen antiguo sin unidades. Admite añadirlas y no se duplica un registro desaparecido.';
  }
  record('C1','Registro de examen sin unidades','Manual §14.5 · supabase-auth.js 7195, 7224–7227',
    {campoObligatorio:required,...controls},'El alta sin unidades se detiene antes del envío. Una materia nueva y una aclaración vacía son válidas.',
    'Se ejecutan el generador del formulario, el análisis y el guardado del cliente. El doble simula la obligatoriedad del campo y captura insert. No valida las restricciones del servidor.',
    controls.vacio.envios===1 && controls.vacio.unidades.length===0);
}
function exercise(saved) {
  const handlers={},dom={};
  let latest;
  const get=selector=>dom[selector]??={value:'',focus:noop,setAttribute:noop,scrollIntoView:noop};
  const document={body:{classList:{toggle:noop}},querySelector:get,addEventListener:(k,fn)=>{handlers[k]=fn;}};
  const window={scrollTo:noop,TribecaResourceState:{load:()=>clone(saved),save:(d,p)=>{latest={activity:clone(d),activityPercent:p};}}};
  const ctx=load(book,'philosophyBook',{document,window});
  const pages=Array.from({length:4},(_,i)=>({heading:'Tarefa '+(i+1),ask:'Pregunta ficticia '+(i+1),model:'Modelo QA',check:['Criterio QA']}));
  ctx.philosophyBook({pages,exam:true,title:'Simulacro QA'});
  return {
    dom, snapshot:()=>clone(latest), write:value=>handlers.input({target:{id:'writing',value}}),
    click:id=>handlers.click({target:{closest:()=>({id,dataset:{}})}}),
    paper:()=>handlers.change({target:{id:'paper',checked:true,dataset:{}}})
  };
}
function inspectRow(bridge) {
  const State=state();
  State.data.resourceProgress=[{user_id:user,material_id:material,state:{bridge}}];
  const attrs={},caption={},track={style:{}},meter={setAttribute:(k,v)=>{attrs[k]=v;}};
  const element=(fields,props={})=>({...props,querySelector:s=>fields[s]||null});
  const bar=element({'[role=progressbar]':meter,'.ta320-progress-track > span':track,small:caption},{dataset:{}});
  const row=element({'.ta268-status':{},'[data-ta320-progress]':bar},{dataset:{ta268Id:material},classList:{toggle:noop}});
  const unit=element({'.ta268-unit-summary':{}},{dataset:{ta268UnitSection:'0'},querySelectorAll:()=>[row],classList:{contains:no}});
  const root=element({'[data-ta268-query]':{value:''},'[data-ta268-kind-filter]':{value:'all'},'[data-ta268-pending]':{checked:false},
    '[data-ta268-results]':{},'[data-ta268-no-results]':{}},{dataset:{},querySelectorAll:s=>s==='[data-ta268-unit-section]'?[unit]:[]});
  const ctx=load(auth,'materialEvidence isMaterialCompleted ta303Done studioRefreshV268 materialProgressBar',{
    State,roleTeacher:no,safe:String,normalizeLooseText:String,workspaceLabelV267:s=>s,ta303Shared:no,matchTag315:yes,
    subjectDoneCount:String,window:{matchMedia:()=>({matches:false})}});
  ctx.studioRefreshV268(root);
  if(acceptance) {
    const initial=ctx.materialProgressBar(material);
    assert.equal(attrs['aria-valuetext'],caption.textContent);
    assert.equal(attrs['aria-label'],caption.textContent);
    assert.ok(initial.includes('aria-label="'+caption.textContent+'"'));
  }
  return {visible:caption.textContent,nombreAccesible:attrs['aria-label'],completado:ctx.isMaterialCompleted(material)};
}
function bookTests() {
  const a=exercise();
  a.write('Borrador QA 1');a.click('next');a.write('Borrador QA 2');
  const half=a.snapshot(),b=exercise(half.activity);
  assert.equal(half.activity.run.at,1);
  assert.equal(b.snapshot().activity.run.answers['1_0'],'Borrador QA 2');
  assert.match(b.dom['#main'].innerHTML,/Borrador QA 2/);
  const row=inspectRow(half);
  assert.equal(row.completado,false);
  const inside=b.dom['#progress'].textContent;
  assert.equal(inside,'2 de 4 respondidas');
  b.click('next');b.write('Borrador QA 3');b.click('next');b.paper();
  const before=b.snapshot();
  b.click('next');assert.match(b.dom['#main'].innerHTML,/id="submit"/);
  b.click('submit');
  const after=b.snapshot();
  assert.equal(after.activityPercent,100);
  assert.equal(inspectRow(after).completado,true);
  const notSubmitted=inspectRow(before);
  if(acceptance) {
    assert.equal(row.visible,'En curso · 2/4 respondidas · Sin entregar');
    assert.equal(notSubmitted.visible,'En curso · 4/4 respondidas · Sin entregar');
    assert.equal(notSubmitted.completado,false);
    assert.equal(half.activityPercent,0);
    assert.equal(before.activityPercent,0);
    const legacy=clone(half);
    delete legacy.activity.examDraft;
    assert.equal(inspectRow(legacy).visible,'En curso · Borrador');
    const blank=exercise().snapshot();
    assert.doesNotMatch(inspectRow(blank).visible,/En curso/);
    const other=inspectRow({activity:{unrelated:true},activityPercent:32});
    assert.equal(other.visible,'32 % · En curso');
    assert.equal(other.completado,false);
    assert.match(inspectRow(after).visible,/Completado/);
  }
  record('C2','Borrador de Filosofía y estado de la ficha','Manual §§2.3 y 13.3 · tribeca-estudio.js 363–375, 446–455 · supabase-auth.js 3457–3483, 8947–8959',
    {alReabrir:inside,porcentajeEnviado:half.activityPercent,...row,conCuatroSinEntregar:notSubmitted.visible,trasEntrega:after.activityPercent},
    'La ficha y su nombre accesible comunican que el intento está en curso y cuántas respuestas hay. Entregar es distinto de responder o dominar el contenido.',
    'Se simulan campos y eventos, se vuelve a crear el cuaderno con la instantánea capturada y se ejecuta studioRefreshV268. No se comprueba la lectura por un lector de pantalla ni el transporte real.',
    half.activityPercent===0 && row.nombreAccesible==='Sin empezar' && row.visible.includes('Sin avance verificable'));
  b.click('next');b.click('next');b.click('next');b.click('next');
  assert.match(b.dom['#main'].innerHTML,/id="reset"/);b.click('reset');
  const reset=b.snapshot().activity;
  assert.equal(reset.run.at,0);assert.equal(Object.keys(reset.run.answers).length,0);
  if(acceptance){
    assert.equal(inspectRow(b.snapshot()).completado,false);
    assert.doesNotMatch(inspectRow(b.snapshot()).visible,/En curso|Completado/);
    return;
  }
  assert.equal(reset.prior.length,4);assert.equal(reset.prior[3][1],'Resposta en papel');
  const plain=reset.prior.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(v=>typeof v==='string'));
  const previous=reset.attempts331?.at(-1);
  const detailed=!!(previous?.id&&previous?.submittedAt&&previous?.recordedAt&&previous?.format&&previous?.criteria?.length===4&&previous.run?.answers?.['0_0']==='Borrador QA 1');
  record('C3','Historial tras iniciar otro simulacro','Manual §§9.6 y 13.3 · tribeca-estudio.js 351–356, 489–492',
    {entradas:reset.prior.length,primera:reset.prior[0],papel:reset.prior[3],soloParesDeTexto:plain&&!detailed,clavesDeEstado:Object.keys(reset)},
    'El intento previo conserva su identificador, fecha, versión del material, variante y revisiones junto con sus respuestas.',
    'Se inspecciona el estado emitido por el cuaderno de Filosofía. El campo v indica el formato del estado. No se inspeccionan otras tablas ni los exámenes nativos.',plain&&!detailed);
}
function focusTest() {
  const State=state(),attrs={};
  let widget;
  const reading={textContent:'Lectura',classList:{contains:no},setAttribute:(k,v)=>{attrs[k]=v;}};
  const document={body:{dataset:{tribecaA11yBound:'1'},appendChild:node=>{widget=node;}},
    createElement:()=>({innerHTML:'',remove(){widget=null;}}),getElementById:id=>id==='tribecaAccessibilityWidget'?widget:null,
    querySelectorAll:s=>s==='.utility-bar .control-field'?[reading]:[]};
  const ctx=load(auth,'focusModeEnabledForProfile studentFocusModeEnabled focusModeShouldHideControl pruneFocusModeInterface ensureAccessibilityWidget accessibilityWidgetMarkup',{
    State,document,A11Y_DEFAULTS:{background:'#ffffff',text:'#222222'},roleTeacher:no,applyAccessibilitySettings:noop,loadAccessibilitySettings:()=>({}),a11yText:String,safe:String,normalizeLooseText:v=>String(v||'').toLowerCase()});
  function render(enabled) {
    State.profile.focus_mode_enabled=enabled;ctx.ensureAccessibilityWidget();ctx.pruneFocusModeInterface();
    return {panelConZoom:!!widget?.innerHTML.includes('data-a11y-range="fontSize"'),lecturaOculta:reading.hidden,ariaHidden:attrs['aria-hidden']};
  }
  const ordinary=render(false),focused=render(true),restored=render(false);
  assert.equal(ordinary.panelConZoom,true);assert.deepEqual(restored,ordinary);
  record('C4','Ajustes de lectura en modo de concentración','Manual §§5, 11.4 y 13.6 · supabase-auth.js 800–833, 1736–1765',
    {ordinario:ordinary,concentracion:focused,alDesactivar:restored},
    'Al reducir distracciones se conserva una vía operativa para ajustar el tamaño y el espaciado de lectura.',
    'Se ejecutan las funciones de interfaz con un panel y un control sintético de lectura. Solo se comprueba la eliminación de ese panel y la ocultación de ese control. No se prueban CSS, teclado ni otras vías.',
    !focused.panelConZoom && focused.lecturaOculta);
}
async function twoWindows() {
  let row,keys=[];
  function client() {
    const State=state();
    if(row)State.data.resourceProgress=[clone(row)];
    State.client={from(name){
      assert.equal(name,'student_resource_progress');
      const eq={};
      let op='read',value;
      const run=async()=>{
        const matches=row&&Object.entries(eq).every(([k,v])=>row[k]===v);
        if(op==='read')return {data:matches?clone(row):null};
        if(op==='insert'&&row)return {error:{code:'23505'}};
        if(op==='update'){
          assert(Object.hasOwn(eq,'updated_at'));
          if(!matches)return {data:null};
        }
        row=clone(value);return {data:clone(row)};
      };
      return {upsert(input,options){keys.push(options.onConflict);op='upsert';value=input;return this;},
        insert(input){keys.push('user_id,material_id');op='insert';value=input;return this;},
        update(input){op='update';value=input;return this;},
        select(){return this;},eq(k,v){eq[k]=v;return this;},single:run,maybeSingle:run};
    }};
    const window={TribecaAuth:State,addEventListener:noop,dispatchEvent:noop};
    vm.runInNewContext(source[progress],{window,document:{addEventListener:noop},localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},setTimeout:noop,clearTimeout:noop,CustomEvent:class{}},{filename:progress,timeout:1000});
    return window.TribecaProgress;
  }
  async function write(client,name,value) {
    const payload=clone(client.getState(material));
    payload.answers??={};payload.answers[name]=value;
    await client.save(material,payload);
  }
  const a=client(),b=client();
  await write(a,'primera','A');
  await write(b,'segunda','B');
  const stale=clone(row.state.answers);
  assert.equal(stale.segunda,'B');
  row=null;
  await write(client(),'primera','A');await write(client(),'segunda','B');
  const control=row.state.answers;
  assert.equal(control.primera,'A');assert.equal(control.segunda,'B');
  record('C5','Escrituras con instantáneas de dos sesiones','Manual §13.2 · resource-progress.js · getState y save',
    {clave:keys[0],dosSesionesConBaseComun:stale,segundaSesionActualizada:control},
    'Si ambas sesiones editan respuestas distintas, conservar las dos o detectar que se partió de una revisión anterior.',
    'Se ejecuta el cliente completo en dos contextos aislados con almacenamiento en memoria que admite la sustitución antigua, inserción única y actualización si coincide la revisión. No se envían cambios al servicio real.',
    !Object.hasOwn(stale,'primera')&&stale.segunda==='B','Simulación condicional con servidor ficticio');
}
async function main() {
  read();
  await calendar();bookTests();if(!acceptance){focusTest();await twoWindows();}
  const reproduced=results.filter(item=>item.resultado==='REPRODUCIDO').length;
  const summary={modo:copyTest?"copias":acceptance?"integrado":"base",node:process.version,blobs,casos:results.length,reproducidos:reproduced,pruebas:results};
  if(process.argv.includes('--json'))console.log(JSON.stringify(summary,null,2));
  else {
    console.log('Node '+summary.node+' · SHA de los archivos Git',blobs);
    for(const test of results)console.log('\n'+test.id+' · '+test.resultado+' · '+test.titulo+'\n'+test.tipo+' · '+test.referencias+
      '\nObservado · '+JSON.stringify(test.observado)+'\nEsperado · '+test.esperado+'\nLímite · '+test.limite);
    console.log('\n'+reproduced+' de '+results.length+' supuestos reproducidos. Sin acceso a servicios externos.');
  }
  if(reproduced&&process.argv.includes('--strict'))process.exitCode=1;
}
main().catch(error=>{console.error('Resultado no concluyente.',error);process.exitCode=2;});
