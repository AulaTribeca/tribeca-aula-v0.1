#!/usr/bin/env node
'use strict';
// Comprobaciones de los accesos del inicio · solo perfiles en memoria.
// Ejecutar desde la raíz con node audit/portadas331.cjs
// Para una copia específica, indicar los dos archivos como argumentos.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const auth=readFileSync(process.argv[2]||join(__dirname,'..','supabase-auth.js'),'utf8');
const panel=readFileSync(process.argv[3]||join(__dirname,'..','actividad-docente-v310.js'),'utf8');
function portion(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i+1);
 if(i===-1||j===-1)throw Error('Revisar el límite de prueba de '+a);
 return s.slice(i,j);
}
const p1={id:'a',center:'Centro 1',course:'ESO',full_name:'Demo <A>'};
const p2={id:'b',center:'Centro 1',course:'ESO',full_name:'Demo B'};
const p3={id:'c',center:'Centro 2',course:'ESO',full_name:'Demo C'};
const State={profile:{...p1,role:'student'},data:{students:[p1,p2,p3],resourceProgress:[],examAttempts:[]}};
const roster={students:State.data.students,timetable:[{start:'10:00',end:'11:00',people:[{st:p1}]}]};
const tracking={loaded:true,subject:'previa',showArchived:true,search:'anterior'},requests={tab:'drafts',loaded:true,requests:[{status:'new'},{status:'reviewed'}]};
const routes=[];
const c=vm.createContext({
 State,roleTeacher:()=>State.profile.role==='teacher',currentLangCode:()=>State.language||'es',
 safe:v=>String(v||'').replaceAll('<','&lt;').replaceAll('>','&gt;'),uiLabel:t=>t,ta281Now:()=>'09:30',
 classSubjectById:()=>null,uiLocale:()=>'es-ES',ta282Kind:e=>e.kind,
 ta294State:()=>requests,ta279State:()=>tracking,ta283Model:()=>roster,
 displayName:p=>p.full_name,openTool:id=>routes.push(id)
});
vm.runInContext([
 portion(auth,'function workspaceLabelV267(','function workspaceEntriesV267('),
 portion(auth,'function ta331Scope(','function teacherHome('),
 portion(auth,'function materialEvidence(','function isMaterialCompleted('),
 portion(auth,'function materialProgressView(','function updateMaterialProgressBar('),
 portion(auth,'function materialProgressBar(', "window.addEventListener('tribeca-resource-progress'"),
].join('\n'),c);
const entries=['visit','draft','hidden','done','old'].map(id=>({m:{id,title:'Ficha <'+id+'>',subject:'Prueba',hidden:id==='hidden'}}));
const stamp=(material_id,day,activity,user_id='a')=>({user_id,material_id,last_seen_at:'2026-01-0'+day+'T12:00Z',state:{bridge:{activity,activityPercent:activity?.submitted?100:0}}});
const draft={studyBook329:true,exam:true,examDraft:{answered:2,total:4},run:{submitted:false}};
State.data.resourceProgress=[
 stamp('hidden',9,draft),stamp('done',8,{submitted:true}),stamp('visit',7,null),stamp('unavailable',6,draft),
 stamp('old',5,draft,'b'),stamp('draft',4,draft),stamp('old',2,draft)
];
const first=c.ta331Resume(entries);
assert.match(first,/data-t33-open-mat="draft"/);
assert.match(first,/2\/4 respondidas/);
assert.match(first,/Sin entregar/);
assert(!first.includes('<draft>'));
State.language='gl';assert.match(c.ta331Resume(entries),/Sen entregar/);State.language='es';
State.data.resourceProgress=State.data.resourceProgress.slice(0,5);
const reading=c.ta331Resume(entries);
assert.match(reading,/Última visita/);assert.match(reading,/Volver al material/);assert(!reading.includes('progressbar'));
assert.equal(c.ta331Resume([]),'');
const exam=c.ta331Exam([
 {kind:'exam',date:'2025-12-30',title:'Vencido'},
 {kind:'exam',date:'2026-01-01',title:'Oculto',hidden:true},
 {kind:'exam',date:'2026-01-02',exam_units:[2,3],title:'Matemáticas'},
 {kind:'exam',date:'2026-01-05',title:'Posterior'},
 {kind:'other',date:'2026-01-01',title:'Evento'}
],'2026-01-01');
assert.match(exam,/Matemáticas · units 2, 3/);
assert.match(exam,/data-ta275-mini-date="2026-01-02"/);
assert.match(exam,/data-t16-tool="requestHelp"/);
assert(!/Oculto|Posterior|Vencido|Evento/.test(exam));
assert.match(c.ta331Exam([],'2026-01-01'),/data-t16-tool="newDate"/);
assert.equal(c.ta331Teacher(roster),'');
function click(action){
 const btn={closest:()=>true,dataset:{ta331Analytics:action},hasAttribute:()=>action==='requests'};
 c.ta331Open({preventDefault(){},target:{closest:()=>btn}});
}
click('pending');assert.equal(routes.length,0);
State.profile={id:'d',role:'teacher'};
assert.equal(c.ta331Resume(entries),'');
const html=c.ta331Teacher(roster);
assert.match(html,/10:00–11:00 · Demo &lt;A&gt;/);
assert.match(html,/1 nueva/);
assert.equal(c.ta331Scope(roster,'11:00').person,undefined);
assert.equal(c.ta331Scope({...roster,closure:'festivo'}).person,undefined);
click('sessions');assert.equal(routes.at(-1),'activityAnalytics');assert.equal(State.ta331Entry.person,p1.id);
const mount=portion(panel,'const entry=state().ta331Entry;', 'const groups=');
function consume(){
 const context=vm.createContext({state:()=>State,profile:()=>State.profile,people:State.data.students,dayFrom:n=>String(n),tab:'sessions',opt:{},generation:0,loaded:true,group:p=>[p.center,p.course].join(' · ')});
 vm.runInContext(mount,context);
 assert.equal(State.ta331Entry,undefined);
 return context;
}
let view=consume();
assert.equal(view.tab,'sessions');assert.equal(view.opt.person,p1.id);
roster.timetable[0].people.push({st:p2});click('sessions');view=consume();
assert.equal(view.opt.group,'Centro 1 · ESO');assert.equal(view.opt.person,'');
roster.timetable[0].people.push({st:p3});click('sessions');view=consume();
assert.equal(view.opt.group,'');assert.equal(view.opt.person,'');
click('pending');view=consume();
assert.equal(view.tab,'detail');assert.equal(tracking.period,'all');assert.equal(tracking.status,'pending');
assert.equal(tracking.selected,'');assert.equal(tracking.subject,'');assert.equal(tracking.showArchived,false);
click('requests');assert.equal(routes.at(-1),'resourceRequests');assert.equal(requests.tab,'requests');
console.log('Inicio docente y alumnado · accesos, filtros, selección de recurso y próximos exámenes conformes en memoria.');
