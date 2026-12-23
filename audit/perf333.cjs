'use strict';
// Ensayo determinista del arranque. No hay navegador, credenciales ni peticiones de red.
// Ejecución: node audit/perf333.cjs [supabase-auth.js] [versión anterior opcional]
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {test}=require('node:test');
const source=fs.readFileSync(process.argv[2]||'supabase-auth.js','utf8');
const before=process.argv[3]&&fs.readFileSync(process.argv[3],'utf8');
function section(src,start,end){
  const i=src.indexOf('  async function '+start+'('),j=src.indexOf('  async function '+end+'(',i);
  assert(i>0&&j>i,start);return src.slice(i,j);
}
async function run(src,role,changeAt=0){
  let pending=[],ended=false,steps=0,max=0,calls=[],filter;
  const State={profile:{id:role+'-demo',role},loadedAt:0,data:{}};
  const roleTeacher=()=>State.profile.role==='teacher';
  const ask=(resource,data)=>new Promise(resolve=>{
    calls.push(resource);
    pending.push(()=>resolve({data,error:null}));
    max=Math.max(max,pending.length);
  });
  const result={
    tribeca_classes:[{id:'one',active:true},{id:'other',active:true}],
    tribeca_class_students:[{user_id:'student-demo',class_id:'one',active:true}],
    tribeca_class_subjects:[{id:'math',class_id:'one'}],
    tribeca_class_units:[{id:'u',class_subject_id:'math'}],
    tribeca_student_unit_positions:[{user_id:'student-demo',class_subject_id:'math',unit_id:'u'}],
    tribeca_video_classes:[{id:'demo'}],
    material_completions:[{id:'example'}]
  };
  const table=name=>{
    const params={offset:0};
    const q={order(){return q},select(){return q},or(v){filter=v;return q},range(a){params.offset=a;return q},
      then(ok,bad){
        if(name==='subject_materials'){
          if(!changeAt){
            assert.equal(State.data.classSubjects[0]?.id,'math');
            assert.equal(State.data.classUnits[0]?.id,'u');
            assert.equal(State.data.studentUnitPositions[0]?.unit_id,'u');
            if(role==='student')assert.match(filter,/^class_id\.in\.\(one\)/);
          }
          const count=role==='teacher'?Math.min(500,1241-params.offset):1;
          return ask(name,Array.from({length:count},(_,i)=>({id:'m'+(i+params.offset),class_id:'one'}))).then(ok,bad);
        }
        assert(Object.hasOwn(result,name),name);
        return ask(name,result[name]).then(ok,bad);
      }};
    return q;
  };
  State.client={rpc:name=>{
    assert.equal(role,'teacher');
    assert(['tribeca_teacher_list_students_summary_v239','teacher_distribution_v312'].includes(name));
    return ask(name,[{id:'student-demo',active:true}]);
  }};
  const scope={State,roleTeacher,table,console,TRIBECA_MATERIAL_META_SELECT_V237:'id',ta280Active:x=>x.active,tribecaWithTimeout:p=>p,
    classById:id=>State.data.classrooms.find(c=>c.id===id),maybe:async r=>(await r).data,
    deferTribecaBackgroundTask:()=>{}};
  vm.runInNewContext(section(src,'loadTeacherStudentsV235','loadFullStudentByIdV237')+section(src,'runDataTasksV236','updatePresence'),scope);
  const completion=scope.loadData().finally(()=>{ended=true});
  while(!ended){
    await new Promise(resolve=>setImmediate(resolve));
    if(ended)break;
    assert(pending.length&&steps<20,'Sin peticiones resolubles');
    steps++;
    if(steps===changeAt){State.profile={id:'someone-else',role:'student'};State.data={}}
    const group=pending;pending=[];group.forEach(f=>f());
  }
  await completion;
  return {steps,max,calls:calls.sort(),data:JSON.parse(JSON.stringify(State.data))};
}
for(const role of ['student','teacher']){
  test('Inicio de '+role+' con clases y catálogo completos, como máximo cinco consultas concurrentes',async()=>{
    const r=await run(source,role);
    assert(r.max<=5);
    assert.equal(r.steps,role==='teacher'?6:2);
    assert.equal(r.data.materials.length,role==='teacher'?1241:1);
    assert.equal(r.data.videoClasses[0].id,'demo');
    assert.equal(r.data.materialCompletions[0].id,'example');
    if(before){
      const b=await run(before,role);
      assert.deepEqual(r.calls,b.calls);assert.deepEqual(r.data,b.data);
      assert(b.steps>r.steps);
      console.log(role+': '+b.steps+' → '+r.steps+' rondas simuladas. '+r.calls.length+' consultas idénticas.');
    }
  });
  test('Cambio de sesión durante el arranque de '+role,async()=>{
    const r=await run(source,role,1);
    assert.deepEqual(r.data,{});
    assert(!r.calls.includes('subject_materials'));
  });
}
