const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const source=fs.readFileSync(require('node:path').join(__dirname,'../supabase-auth.js'),'utf8');
function extract(name){
  const match=source.match(new RegExp(`  function ${name}\\([^\\n]*?\\)\\{[\\s\\S]*?\\n  \\}`));
  assert.ok(match,`${name} exists`);return match[0];
}
const units=[
  {id:'one',class_subject_id:'math',sort_order:1},
  {id:'three',class_subject_id:'math',sort_order:3},
  {id:'four',class_subject_id:'math',sort_order:4},
  {id:'five',class_subject_id:'math',sort_order:5}
];
const State={profile:{id:'student'},data:{classSubjects:[{id:'math',current_unit_id:'three'}],classUnits:units,studentUnitPositions:[],resourceProgress:[],examAttempts:[],materialCompletions:[{user_id:'student',material_id:'quiz',completed:true}]}};
const sandbox={State,classSubjectById:id=>State.data.classSubjects.find(s=>s.id===id),classUnitById:id=>units.find(u=>u.id===id),roleTeacher:()=>State.profile.role==='teacher'};
vm.runInNewContext(['unitAccessible','materialUnitAccessible','materialEvidence','isMaterialCompleted'].map(extract).join('\n'),sandbox);

test('teacher position opens the current and previous units, then blocks the next',()=>{
  assert.equal(sandbox.unitAccessible(units[0]),true);
  assert.equal(sandbox.unitAccessible(units[1]),true);
  assert.equal(sandbox.unitAccessible(units[2]),false);
  assert.equal(sandbox.materialUnitAccessible({class_unit_id:'five'}),false);
});
test('individual position overrides class position without changing peers',()=>{
  State.data.studentUnitPositions=[{user_id:'student',class_subject_id:'math',current_unit_id:'four'}];
  assert.equal(sandbox.unitAccessible(units[2]),true);
  assert.equal(sandbox.unitAccessible(units[3]),false);
  assert.equal(sandbox.unitAccessible(units[2],'peer'),false);
  State.data.studentUnitPositions=[];
});
test('teacher can review later units while the pupil position remains locked',()=>{
  State.profile.role='teacher';
  assert.equal(sandbox.unitAccessible(units[3]),true);
  State.profile.role='student';
  assert.equal(sandbox.unitAccessible(units[3]),false);
});
test('historic manual declaration and dropdown navigation do not complete a resource',()=>{
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',progress_percent:100,completed:true,state:{bridge:{activity:null,dom:{controls:[{type:'select-one',value:'4'}]}}}}];
  assert.equal(sandbox.isMaterialCompleted('quiz'),false);
  assert.equal(sandbox.materialEvidence('quiz').percent,0);
});
test('paper self assessment is not a verified completion',()=>{
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',progress_percent:100,state:{bridge:{activityPercent:100,activity:{sequencesV1:{marks:{a:'correct',b:'paper-ok'}}}}}}];
  assert.equal(sandbox.isMaterialCompleted('quiz'),false);
  assert.equal(sandbox.materialEvidence('quiz').percent,50);
});
test('existing checked answers stored as ok preserve their recorded progress',()=>{
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',state:{bridge:{activityPercent:27,activity:{marks:{'1-0':'ok','1-1':'wrong'}}}}}];
  assert.equal(sandbox.materialEvidence('quiz').percent,27);
  assert.equal(sandbox.isMaterialCompleted('quiz'),false);
});
test('a progress value without a submitted or checked finish stays in progress',()=>{
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',state:{bridge:{activityPercent:100,activity:{page:4}}}}];
  assert.equal(sandbox.materialEvidence('quiz').percent,99);
  assert.equal(sandbox.isMaterialCompleted('quiz'),false);
});
test('checked sheets discount unfinished practice even if old navigation says 100',()=>{
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',state:{bridge:{activityPercent:100,activity:{sheetV1:{common:{a:{finished:true},b:{finished:false}},practice:{c:{finished:true}}}}}}}];
  assert.equal(sandbox.materialEvidence('quiz').percent,67);
  assert.equal(sandbox.isMaterialCompleted('quiz'),false);
});
test('all checked tasks or a saved exam are completed regardless of score',()=>{
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',state:{bridge:{activityPercent:100,activity:{sequencesV1:{marks:{a:'wrong',b:'correct'}}}}}}];
  assert.equal(sandbox.isMaterialCompleted('quiz'),true);
  State.data.resourceProgress=[];State.data.examAttempts=[{user_id:'student',material_id:'quiz',score:0}];
  assert.equal(sandbox.materialEvidence('quiz').percent,100);
  assert.equal(sandbox.isMaterialCompleted('quiz'),true);
});
test('a worksheet completes only after every common and practice task is checked',()=>{
  State.data.examAttempts=[];
  State.data.resourceProgress=[{user_id:'student',material_id:'quiz',state:{bridge:{activity:{sheetV1:{common:{a:{finished:true}},practice:{b:{finished:true}}}}}}}];
  assert.equal(sandbox.materialEvidence('quiz').percent,100);
  assert.equal(sandbox.isMaterialCompleted('quiz'),true);
});
