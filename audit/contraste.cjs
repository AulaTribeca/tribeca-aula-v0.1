#!/usr/bin/env node
'use strict';
/*
 * Tribeca Aula 330.0 · Contraste de siete decisiones de seguimiento.
 * Ejecución con Node 18 o posterior, sin instalar dependencias.
 * node audit/contraste.cjs [raíz-local-del-código] [--auth ruta-de-la-copia.js] [--json]
 * 0 = todos conformes, 1 = diferencias, 2 = pruebas incompletas.
 *
 * Solo lee cuatro archivos JS locales. Ejecutar únicamente con código de
 * confianza. Los contextos de node:vm separan las pruebas, pero no constituyen
 * una barrera de seguridad para código arbitrario. No se carga la aplicación.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');

const json = process.argv.includes('--json');
const args = process.argv.slice(2).filter(x=>x!=='--json');
const files = {auth:'supabase-auth.js', book:'tribeca-estudio.js',
  bridge:'resource-progress.js', panel:'actividad-docente-v310.js'};
let override;
if(args.includes('--auth')) {
  const pos=args.indexOf('--auth');
  override=args[pos+1]||'';
  args.splice(pos,2);
}
const root = args[0] ? path.resolve(args[0]) :
  [path.resolve(__dirname,'..'), __dirname, process.cwd()].find(dir=>
    Object.values(files).every(file=>fs.existsSync(path.join(dir,file)))) || path.resolve(__dirname,'..');
const report = {
  referencia:'Tribeca Aula · auditoría 01', node:process.version, archivos:[], casos:[],
  limites:[
    'Pruebas de funciones reales con identidades y datos sintéticos. No estiman la frecuencia en producción.',
    'Se simulan formularios, clics, mensajes, escritura en memoria, avisos e impresión. Sin navegador, red, base de datos, cuentas ni cambios en la aplicación.',
    'Se comprueba el HTML enviado a impresión. El PDF final, los permisos, la sincronización y los posibles controles del servidor quedan fuera de la prueba.',
    'Los resultados esperados son criterios propuestos para la auditoría. Cada caso describe su alcance.',
    'Si cambia la estructura de los módulos, deben revisarse los límites de extracción. Un error de ejecución no equivale a una diferencia funcional.'
  ]
};
const source = {};
let refs;
function block(key, start, end) {
  const lines=source[key];
  const a=lines.findIndex(line=>line.trimStart().startsWith(start));
  const b=lines.findIndex((line,i)=>i>a && line.trimStart().startsWith(end));
  if(a<0 || b<0) throw Error('No se pudo delimitar '+files[key]+' entre «'+start+'» y «'+end+'».');
  refs.push(files[key]+' '+(a+1)+'–'+b);
  return lines.slice(a,b).join('\n');
}
const auth=(a,b)=>block('auth',a,b);
const panel=(a,b)=>block('panel',a,b);
const panelHeader=()=>panel('const state=()=>window.TribecaAuth','let uid=');
const panelLabels=()=>panel('const group=p=>','async function rows(');
const attemptStore=()=>auth('async function saveExamAttempt(','const TRIBECA_EXTERNAL_ATTEMPT_QUEUE');
const visible=()=>auth('function attemptVisibleForTeacher(','function attemptAlertForStudent(');
const simpleModel=()=>auth('function ta279Date(','function ta279AttemptCard(');
const harness=`
  const State={profile:{id:'EST-01'},data:{materials:[],students:[{id:'EST-01'}]}};
  const roleTeacher=()=>false, displayName=x=>x.id, safe=x=>String(x??''), materialById=()=>({});
  const noop=()=>{}, setTimeout=noop, loadData=noop, updateAttemptHistoryBox=noop;
  const toast=noop,tribecaHistoryUrl=noop, inserts=[],flags=[],alerts=[];
  const window={TribecaProgress:{markCompleted(id){flags.push(id)}}};
  const tribecaDispatchPushNotification=(kind,body)=>alerts.push(kind);
  const table=name=>{
    if(name!=='exam_attempts')throw Error('Tabla imprevista en la simulación');
    return {insert(row){
      const data={...row,id:'SIM-'+(inserts.length+1)};
      inserts.push(data);
      return {select:()=>({single:async()=>({data})})};
    }};
  };
`;
const tests=[];
function test(id,titulo,escenario,esperado,build){tests.push({id,titulo,escenario,esperado,build})}

test('C1','Esquema vacío y envío repetido',
  'Se pulsa dos veces «Finalizar y corregir» en un esquema de un hueco. Se repite con una respuesta válida. Se cuentan las solicitudes generadas antes de cualquier control del servidor.',
  {vacio:{notas:[],marcas:0,avisos:0},conRespuesta:{notas:[10],marcas:1,avisos:0}},
  ()=>[harness,attemptStore(),auth('function textNorm(','function normalizeExamQuestion('),
    auth('async function saveSchemaActivityAttempt(','function fitSchemaActivityMaps('),`
    const normalizeSchemaActivityPayload=x=>x,decodeBase64Utf8=x=>x,fitSchemaActivityMaps=noop,schemaActivityTreeHtml=()=>'';
    async function pulsarDosVeces(value){
      inserts.length=flags.length=alerts.length=0;
      const input={value,addEventListener:noop};
      const zone={dataset:{t133Zone:'z'},classList:{add:noop,remove:noop},querySelector:()=>input};
      const check={addEventListener:(type,fn)=>{if(type==='click')check.click=fn}};
      const box={},form={style:{setProperty:noop},addEventListener:noop};
      const container={
        dataset:{materialId:'M',t133Schema:JSON.stringify({title:'Esquema de prueba',mode:'write',
          dropZones:[{id:'z',label:'Concepto',correctText:'forma'}]})},
        querySelector:s=>s==='[data-t133-check]'?check:s==='.schema-complete-feedback'?box:form,
        querySelectorAll:s=>s==='[data-t133-zone]'?[zone]:s==='[data-t133-zone] input'?[input]:[]
      };
      renderSchemaActivity(container);
      if(typeof check.click!=='function')throw Error('No se encontró el botón de entrega');
      const press=()=>{if(!check.disabled)return check.click({preventDefault:noop})};
      await Promise.all([press(),press()]);
      // El manejador no devuelve su promesa de guardado. Se agotan las tareas en memoria.
      for(let i=0;i<20;i++)await Promise.resolve();
      if(box.innerHTML?.includes('is-error'))throw Error('Falló la corrección simulada del esquema');
      return {notas:inserts.map(r=>r.score),marcas:flags.length,avisos:alerts.length};
    }
    return {vacio:await pulsarDosVeces(''),conRespuesta:await pulsarDosVeces('forma')};
  `]);

const provisional={puntos:8,redaccionPendiente:true,intentoPendiente:true,puntosManuales:2,mediaFinal:null};
test('C2','Ponderación de la redacción pendiente',
  'Prueba con 8 puntos de respuesta objetiva correcta y 2 de redacción manual. Solo cambia el identificador de esta última. Debe conservarse la ponderación y excluirse el intento de la media final.',
  {idGenerico:provisional,idPrefijado:provisional},
  ()=>[harness,attemptStore(),visible(),simpleModel(),
    auth('function normalizeExamType(','function parseExamFromInteractiveCode('),
    auth('function scoreTextAnswer(','const tribecaWorkbookUnit2Ids'),`
    async function calificar(id){
      inserts.length=0;
      const previous=null,materialId='M',workbookUnit2=false,exam=normalizeExamPayload({questions:[
        {id:'corta',type:'short_text',prompt:'Suma dos y dos',acceptedAnswers:['4'],points:8},
        {id,type:'writing',prompt:'Justifica tu respuesta',manualWriting:true,points:2}
      ]});
      const box={querySelector:()=>null},container={querySelector:()=>box};
      const form={elements:{q0:{value:'4',classList:{add:noop}},q1:{value:'Dos pares suman cuatro.'}},
        dataset:{},querySelector:()=>null,querySelectorAll:()=>[]};
    `,auth('const total=exam.questions.length','const optionsForPairs='),
    auth('const joinList=arr=>',"form.dataset.tribecaNativeForm='exam'"),`
      await gradeExam();
      if(inserts.length!==1||box.innerHTML.includes('exam-score-error'))throw Error('No se pudo obtener un intento de examen');
      const item=inserts[0];
      const summary=ta279Model({period:'all',data:{attempts:[item]}})[0];
      return {puntos:item.score,redaccionPendiente:item.answers[1].manual_pending===true,
        intentoPendiente:item.correction.manual_pending===true,puntosManuales:item.correction.manual_max??null,
        mediaFinal:summary.avg};
    }
    return {idGenerico:await calificar('redaccion-a'),idPrefijado:await calificar('pq5-core-q')};
  `]);

test('C3','Evidencias del cuaderno de Filosofía',
  'Una respuesta incorrecta seguida de una correcta en la misma pregunta. Después se entrega una prueba de texto. Se simulan el marco y el transporte de mensajes, con el registro del visor y la recepción docente reales.',
  {envios:2,comprobaciones:2,preguntas:1,inicialesCorrectas:0,finalesCorrectas:1,escritos:1,entregaReconocida:true},
  ()=>[`
    const MID='00000000-0000-4000-8000-000000000001',frame={dataset:{tribecaProgressMaterial:MID},contentWindow:{}};
    const noop=()=>{},listeners=[],handlers={},sent=[],lastMarks=new WeakMap(),lastTries=new WeakMap();
    let snapshot;
    const main={},field={focus:noop,setAttribute:noop,classList:{toggle:noop},scrollIntoView:noop,remove:noop};
    const document={hidden:false,body:field,addEventListener:(type,fn)=>handlers[type]=fn,
      querySelector:s=>s==='#meter'?{}:s==='#main'?main:s==='#ta267MaterialViewer[open]'?{dataset:{materialId:MID}}:field,querySelectorAll:()=>[frame]};
    const parent={postMessage(data){
      if(data.type==='TA320_ATTEMPT')sent.push(data);
      for(const listener of listeners)listener({data,source:frame.contentWindow});
    }};
    const window={TribecaAuth:{profile:{role:'student',id:'EST-01'}},scrollTo:noop,
      addEventListener:(type,fn)=>{if(type==='message')listeners.push(fn)},
      TribecaResourceState:{load:()=>null,save(payload,pct){
        snapshot=JSON.parse(JSON.stringify(payload));
        parent.postMessage({type:'TRIBECA_RESOURCE_PROGRESS_SAVE',materialId:MID,state:{activity:snapshot,activityPercent:pct}});
      }}};
    const track=noop,part={m:MID,checks:[]};
  `,panelHeader(),panelLabels(),panel('function marksOf(','for(let ev of '),
    panel('function summarySaved(','async function enrich('),
    panel('function evidenceOf(','function evidencePanel('),
    panel('const parsed=new WeakMap','function session('),
    block('bridge','window.TribecaResourceState.recordAttempt=','function collect()'),
    block('book','function philosophyBook(','window.TribecaEstudo='),`
    const click=(id,dataset={})=>handlers.click({target:{closest:()=>({id,dataset})}});
    const run=exam=>{
      philosophyBook({title:'Ensayo',exam,pages:exam?[{heading:'Texto',ask:'Explica la idea',model:'Ejemplo'}]:
        [{heading:'Conceptos',bank:[['Concepto','A','Ejemplo']],items:['A','B']}]});
    };
    run(false);
    const id=main.innerHTML.match(/data-bank="([^"]+)"/)?.[1];
    if(!id)throw Error('No se pudo identificar la pregunta del banco');
    for(const answer of ['B','A']){
      handlers.change({target:{dataset:{bank:id},value:answer,closest:()=>({querySelector:()=>null})}});
      click('',{judge:'0'});
    }
    const evidence=evidenceOf([{id:'EST-01',mid:MID,checks:part.checks}]);
    if(sent.length!==2)throw Error('El visor no emitió los dos mensajes de prueba');
    trace.mensajes=sent.map(e=>[e.key,e.status]);
    run(true);
    handlers.input({target:{id:'writing',value:'Respuesta de prueba'}});
    click('next');click('submit');
    if(!snapshot.run.submitted)throw Error('No se pudo cerrar el simulacro');
    const written=summarySaved(snapshot,{});
    return {envios:sent.length,comprobaciones:part.checks.length,preguntas:evidence.total,
      inicialesCorrectas:evidence.initial,finalesCorrectas:evidence.final,
      escritos:written?.written??null,entregaReconocida:written?.submitted===true};
  `]);

test('C4','Atribución de orientaciones al perfil seleccionado',
  'Se comparan dos etiquetas ficticias cuando una termina en la otra, y dos etiquetas idénticas. Las notas históricas sin identificador inequívoco no deben asignarse a otro perfil.',
  {sufijoAjeno:false,homonimoAjeno:false,propiaVisible:true},
  ()=>[panelHeader(),panelLabels(),panel('function pedagogicalNotes(','function draw('),`
    const people=[{id:'P1',full_name:'Grupo A'},{id:'P2',full_name:'Otro Grupo A'}];
    const window={TribecaAuth:{data:{students:people}}},opt={person:'P1'},loaded={observations:[]};
    function perfil(idx){
      loaded.observations=[{id:'N1',task_date:'2026-01-01',title:'Seguimiento pedagógico · '+people[idx].full_name,notes:'TEXTO_SIMULADO'}];
      return pedagogicalNotes().includes('TEXTO_SIMULADO');
    }
    const sufijoAjeno=perfil(1),propiaVisible=perfil(0);
    people[1].full_name=people[0].full_name;
    return {sufijoAjeno,homonimoAjeno:perfil(1),propiaVisible};
  `]);

test('C5','Alcance del filtro de materia y del informe',
  'Una actividad de Arte con 9 y otra de Filosofía con 1. Se elige Arte. El criterio propuesto aplica el mismo filtro a tarjetas, indicadores e informe para impresión.',
  {actividades:1,intentos:1,media:9,informeIncluyeArte:true,informeIncluyeFilosofia:false},
  ()=>[visible(),auth('function ta279Date(','function ta279Bind('),`
    const safe=v=>String(v??''),roleTeacher=()=>true,displayName=x=>x.id,materialById=()=>({}),
      academicLine=()=>'',attemptPrintButton=()=>'',studentAvatarMarkup=()=>'',setTimeout=()=>{};
    const State={data:{students:[{id:'P1'}]}};
    const s={loaded:true,errors:[],subject:'Arte',period:'all',selected:'P1',tab:'tasks',data:{
      attempts:[['Arte',9],['Filosofía',1]].map(([subject,score],i)=>({
        user_id:'P1',id:'I'+i,material_id:'M'+i,subject,title:'Prueba de '+subject,
        score,max_score:10,completed_at:'2026-01-01T10:00:00Z'}))}};
    let output='';
    const ta279State=()=>s,tribecaPrintableShell=(t,body)=>body,
      window={open:()=>({document:{write:html=>output=html,close:()=>{}}})};
    const html=activityAnalyticsContent(),personal=html.split('class="ta279-person-kpis"')[1];
    const kpi=label=>{
      const raw=personal.split('<small>'+label+'</small><strong>')[1]?.split('</strong>')[0];
      if(!raw)throw Error('Indicador no localizado '+label);
      return Number(raw.replace(',','.'));
    };
    ta279Print();
    if(!output)throw Error('No se generó el informe de prueba');
    return {actividades:kpi('Actividades distintas'),intentos:kpi('Intentos'),media:kpi('Media /10'),
      informeIncluyeArte:output.includes('Prueba de Arte'),informeIncluyeFilosofia:output.includes('Prueba de Filosofía')};
  `]);

test('C6','Denominador de participación por asignatura',
  'Dos perfiles activos. Solo el segundo recibe el único recurso de Filosofía, y lo abre. Se contrasta el indicador con la visibilidad efectiva en este caso estático. No se reconstruyen asignaciones históricas.',
  {destinatarios:1,aperturas:1,participacion:'1/1'},
  ()=>['const window={};',auth('function parseArrayField(','function focusModeEnabledForProfile('),
    panelHeader(),panelLabels(),panel('function model()','function evidencePanel('),
    panel('function ring(','function pedagogicalNotes('),`
    const roleTeacher=()=>true,students=[{id:'P1',active:true},{id:'P2',active:true}];
    const material={id:'M',subject:'Filosofía',target_scope:'selected',target_user_ids:['P2']};
    const State={profile:{id:'D1',role:'teacher'},data:{students,materials:[material]}};
    window.TribecaAuth=State; const opt={subject:'Filosofía'};
    const loaded={from:'2026-01-01',to:'2026-01-01',data:[[],[
      {actor_id:'P2',action_type:'resource_open',created_at:'2026-01-01T12:00:00Z',details:{material_id:'M'}}
    ],[],[],[]]};
    const {events}=model(),summary=stats(events);
    const html=visualSummary(events,summary),ratio=html.match(/class="ta311center"><b>([^<]+)</);
    if(!ratio)throw Error('Indicador de participación no localizado');
    return {destinatarios:students.filter(p=>visibleForProfile(material,p,true)).length,
      aperturas:summary.opens,participacion:ratio[1]};
  `]);

test('C7','Participación con aula y lista individual',
  'Dos estudiantes ficticios del mismo grupo. La única actividad de la materia señala al segundo como destinatario y él la abre. Se comprueba solo el denominador docente.',
  {destinatarios:1,aperturas:1,participacion:'1/1'},
  ()=>['const window={};',auth('function parseArrayField(','function focusModeEnabledForProfile('),
    panelHeader(),panelLabels(),panel('function model()','function evidencePanel('),
    panel('function ring(','function pedagogicalNotes('),`
    const roleTeacher=()=>true,students=[{id:'P1',active:true},{id:'P2',active:true}];
    const material={id:'M',class_id:'A',subject:'Filosofía',target_scope:'selected',target_user_ids:['P2']};
    const State={profile:{id:'D1',role:'teacher'},data:{students,materials:[material],classrooms:[{id:'A',active:true}],classStudents:students.map(p=>({user_id:p.id,class_id:'A',active:true}))}};
    window.TribecaAuth=State; const opt={subject:'Filosofía'};
    const loaded={from:'2026-01-01',to:'2026-01-01',data:[[],[
      {actor_id:'P2',action_type:'resource_open',created_at:'2026-01-01T12:00:00Z',details:{material_id:'M'}}
    ],[],[],[]]};
    const {events}=model(),summary=stats(events);
    const html=visualSummary(events,summary),ratio=html.match(/class="ta311center"><b>([^<]+)</);
    if(!ratio)throw Error('Indicador de participación no localizado');
    return {destinatarios:students.filter(p=>material.target_user_ids.includes(p.id)).length,
      aperturas:summary.opens,participacion:ratio[1]};
  `]);

async function main(){
  if(args.length>1||override==='')throw Error('Uso de contraste.cjs [raíz] [--auth copia.js] [--json]');
  for(const [key,file] of Object.entries(files)){
    const input=key==='auth'&&override?path.resolve(override):path.join(root,file);
    const raw=fs.readFileSync(input);
    files[key]=path.basename(input);
    source[key]=raw.toString('utf8').split(/\r?\n/);
    report.archivos.push({nombre:files[key],sha256:crypto.createHash('sha256').update(raw).digest('hex')});
  }
  for(const t of tests){
    refs=[];
    const row={id:t.id,titulo:t.titulo,escenario:t.escenario,esperado:t.esperado,fuentes:refs};
    try {
      const code=['(async()=>{','"use strict";','const trace={};','const run=async()=>{',
        ...t.build(),'};','return JSON.stringify({actual:await run(),trace});','})()'].join('\n');
      const result=JSON.parse(await vm.runInNewContext(code,{crypto:crypto.webcrypto,TextEncoder},{
        timeout:3000,filename:t.id+'.prueba.js',contextCodeGeneration:{strings:false,wasm:false}}));
      row.actual=result.actual;
      if(Object.keys(result.trace).length)row.traza=result.trace;
      row.estado=isDeepStrictEqual(row.actual,row.esperado)?'CONFORME':'DIFERENCIA';
    } catch(e) {
      row.estado='INCOMPLETA';
      row.error=String(e.stack||e).split('\n').slice(0,4).join('\n');
    }
    report.casos.push(row);
  }
  report.resumen=Object.fromEntries(['CONFORME','DIFERENCIA','INCOMPLETA'].map(k=>[k,report.casos.filter(t=>t.estado===k).length]));
  process.exitCode=report.resumen.INCOMPLETA?2:report.resumen.DIFERENCIA?1:0;
  if(json){console.log(JSON.stringify(report,null,2));return;}
  console.log(report.referencia+' · '+report.node+' · pruebas locales con datos sintéticos');
  for(const f of report.archivos)console.log(f.nombre+' · SHA-256 '+f.sha256);
  for(const t of report.casos){
    console.log('\n'+t.id+' · '+t.estado+' · '+t.titulo+'\n'+t.escenario);
    console.log('Actual     '+(t.error||JSON.stringify(t.actual)));
    console.log('Esperado   '+JSON.stringify(t.esperado));
    if(t.traza)console.log('Traza      '+JSON.stringify(t.traza));
    console.log('Código     '+t.fuentes.join(' · '));
  }
  console.log('\nResumen    '+JSON.stringify(report.resumen)+'\n\nAlcance');
  for(const note of report.limites)console.log('• '+note);
}
main().catch(e=>{
  process.exitCode=2;
  const error='Prueba incompleta. '+e.message;
  console.error(json?JSON.stringify({error}):error);
});

