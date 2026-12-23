// Uso: node audit/sequence332.cjs [supabase-auth.js]
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'..','supabase-auth.js'),'utf8');
const groups=[1,2,3].map(n=>({id:'u'+n,title:'U'+n,items:[{id:'m'+n,title:'M'+n,unit_title:'U'+n,created_at:'2026-01-0'+n+'T12:00Z'}]}));
const units=groups.map((g,i)=>({id:g.id,title:g.title,n:i+1,sort_order:i+1}));
const State={profile:{id:'qa',role:'student',focus_mode_enabled:true},data:{resourceProgress:[{user_id:'qa',material_id:'m2',updated_at:'2026-01-03T12:00Z',state:{bridge:{activity:{studyBook329:true,examDraft:{answered:2,total:4},run:{submitted:false}},activityPercent:0}} }],examAttempts:[]},ta268Units:new Map()};
let limit=3;
const ctx=vm.createContext({State,ta331Choice:()=>null,roleTeacher:()=>State.profile.role==='teacher',unitAccessible:u=>!u||u.n<=limit,classUnitById:id=>units.find(x=>x.id===id),ta303Visible:()=>true,studentMaterialHasContent:()=>true,ta303Done:()=>false,workspaceLabelV267:v=>v,uiLabel:v=>v,safe:String,materialProgressBar:()=>'',classSubjectById:()=>({id:'s',class_id:'c',subject:'Math'}),classById:()=>({id:'c'}),ta303Shared:()=>false,visibleClassUnitsForSubject:()=>units.slice(),unitTitleOrder:(a,b)=>a.localeCompare(b),sortMaterialsAsc:v=>v,materialsForClassSubject:()=>[],studentAssignedClasses:()=>[{id:'c'}],studentFocusModeEnabled:()=>true,subjectVisual:()=>'',classSubjectProgress:()=>({total:3,percent:0}),materialsForClassUnit:id=>groups.find(g=>g.id===id).items,materialCard:m=>m.id,subjectTheme:()=>'',subjectIcon:()=>'',classroomLabel:()=>'',workspaceSubjectToolbarV267:()=>'',visibleMaterials:()=>groups.flatMap(g=>g.items),subjectList:()=>['Math'],subjectProgress:()=>({percent:0})});
for(const [a,b] of [['ta331Pick','ta331Exam'],['materialEvidence','isMaterialCompleted'],['studioUnitModelV268','ta295PedagogicalType'],['classSubjectDetailContent','materialCard']]){
  const i=src.indexOf('function '+a+'('),j=src.indexOf('function '+b+'(',i);
  assert(i>0&&j>i,a);vm.runInContext(src.slice(i,j),ctx);
}
function active(html){return html.match(/<details class="subject-unit-card[^>]*\bopen[^>]*>\s*<summary><span>([^<]*)/)?.[1]}
const key='qa:class:s', model=()=>ctx.studioUnitModelV268(groups,key);
const entries=groups.flatMap(g=>g.items.map(m=>({m})));
State.data.resourceProgress.push(
  {user_id:'qa',material_id:'m3',updated_at:'2026-01-04T12:00Z',state:{}},
  {user_id:'other',material_id:'m1',updated_at:'2026-01-05T12:00Z',state:State.data.resourceProgress[0].state},
  {user_id:'qa',material_id:'m1',updated_at:'2026-01-06T12:00Z',state:{bridge:{activity:{submitted:true},activityPercent:100}}}
);
assert.equal(ctx.ta331Pick(entries).started,true);
assert.equal(ctx.ta331Pick(entries).entry.m.id,'m2');
assert.equal(model().selected,1,'Retomar U2 aunque U3 sea más reciente');
assert.equal(active(ctx.classSubjectDetailContent('s')),'U2');
assert.equal(active(ctx.subjectDetailContent('Math')),'U2');
State.ta268Units.set(key,'u1');
assert.equal(model().selected,0);
assert.equal(active(ctx.classSubjectDetailContent('s')),'U1');
State.ta268Units.set(key,'u3');limit=2;
assert.equal(model().selected,1);
assert.equal(active(ctx.classSubjectDetailContent('s')),'U2');
limit=0;
assert(model().groups.every(g=>g.locked&&g.items.length===0));
assert.doesNotMatch(ctx.classSubjectDetailContent('s'),/>m[123]</);
State.ta268Units.clear();limit=3;State.profile.role='teacher';
assert.equal(model().selected,2);
assert.equal(ctx.ta331Pick(entries),null);
State.profile.role='student';State.data.resourceProgress=[];
assert.equal(model().selected,0);
console.log('OK · última actividad, concentración, materia antigua, elección explícita, bloqueo, nueva matrícula y previsualización');
