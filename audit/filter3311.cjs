'use strict';
// Sin conexión. Ejecutar mediante node --test audit/filter3311.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const auth=fs.readFileSync('supabase-auth.js','utf8'),panel=fs.readFileSync('actividad-docente-v310.js','utf8');
const read=(src,a,b)=>{let i=src.indexOf(a), j=src.indexOf(b,i);assert(i!==-1&&j>i);return src.slice(i,j)};
const lib=[read(auth,'function attemptVisibleForTeacher(','function attemptAlertForStudent('),read(auth,'function ta279Date(','function ta279AttemptCard('),read(auth,'function ta279Chart(','function ta279Bind('),read(panel,'const group=p=>','async function rows('),read(panel,'function model()','function grouped('),read(panel,'function validFilters331(','function show(root)')].join('\n');
function fixture(){
 const students=[{id:'Q',center:'Centro de prueba',stage:'ESO',course:'3.º'}],materials=[];
 const rows=[['2026-12-19T12:00Z','Filosofía',8],['2026-12-20T12:00Z','Arte',6],['2026-12-21T12:00Z','Arte',7],['2026-12-22T12:00Z','Arte',9]].map(([completed_at,subject,score],i)=>({id:i+'',completed_at,subject,score,max_score:10,material_id:'m'+i,user_id:'Q',title:'Ensayo QA '+i}));
 const s={loaded:true,errors:[],period:'7',selected:'Q',subject:'',group:'',data:{attempts:rows}};
 const State={profile:{id:'D'},data:{students,materials},ta279:s};
 const madrid=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}),noon=Date.parse('2026-12-23T12:00Z');
 let html='';
 const c=vm.createContext({State,state:()=>State,day:t=>madrid.format(t),generation:0,
   opt:{group:'Centro de prueba · ESO · 3.º',subject:'Arte',person:'Q',from:'2026-12-20',to:'2026-12-21'},
   loaded:{data:[[],[],rows,[],[]],from:'2026-12-20',to:'2026-12-21'},
   displayName:x=>x.id,materialById:()=>({}),roleTeacher:()=>true,safe:String,academicLine:()=>'',setTimeout(){},
   ta279State:()=>s,tribecaPrintableShell:(t,b)=>b,window:{open:()=>({document:{write:txt=>html=txt,close(){}}})},
   Date:class extends Date{constructor(...a){super(...(a.length?a:[noon]))}static now(){return noon}}});
 vm.runInContext(lib,c);return {c,s,html:()=>html};
}
test('Dos entregas filtradas son las mismas en el resumen, detalle, gráfico y salida para imprimir',()=>{
 const {c,s,html}=fixture();assert.equal(c.model().events.length,2);
 c.transfer331('detail',s);assert.equal(s.period,'range');assert.equal(s.subject,'Arte');assert.equal(s.group,vm.runInContext('group(State.data.students[0])',c));
 const detail=c.ta279Model(s)[0];assert.equal(detail.attempts.length,2);assert.equal(detail.avg,6.5);
 const chart=c.ta279Chart(detail,s);assert.match(chart,/20\/12/);assert.match(chart,/21\/12/);assert.doesNotMatch(chart,/22\/12/);
 c.ta279Print();assert.match(html(),/20\/12\/2026 – 21\/12\/2026/);assert.match(html(),/6.50/);assert.doesNotMatch(html(),/Ensayo QA [03]/);
 c.transfer331('sessions',s);assert.equal(c.opt.person,'Q');assert.equal(c.opt.subject,'Arte');assert.equal(c.model().events.length,2);
});
test('Límites de ambos días con hora de Madrid, incluidos cambios de hora',()=>{
 const {c}=fixture();
 for(const [d,ini,end] of [['2026-03-29','2026-03-28T23:00Z','2026-03-29T22:00Z'],['2026-10-25','2026-10-24T22:00Z','2026-10-25T23:00Z']]){
  assert.equal(c.ta331Midnight(d),Date.parse(ini));assert.equal(c.ta331Midnight(d,1),Date.parse(end));
 }
});
test('Periodos rápidos y todo el histórico, sin seleccionar automáticamente al primer estudiante',()=>{
 for(const period of ['1','7','30','90','all']){
  const {c,s}=fixture();s.period=period;c.transfer331('sessions',s);
  assert.equal(c.opt.person,'');assert.equal(c.validFilters331(c.opt),true);
  c.transfer331('detail',s);assert.equal(s.period,period);
 }
});
test('Una ventana con fechas incompletas o invertidas no se aplica al detalle',()=>{
 const {c}=fixture();
 for(const from of ['','2026-12-23','inválida'])assert.equal(c.validFilters331({...c.opt,from}),false);
});
