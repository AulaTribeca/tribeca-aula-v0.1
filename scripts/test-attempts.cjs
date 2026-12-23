'use strict';
// Run with node --test scripts/test-attempts.cjs. No network or student data.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const source=fs.readFileSync(require('node:path').resolve(__dirname,'../supabase-auth.js'),'utf8');
const parts=source.slice(source.indexOf('async function saveExamAttempt('),source.indexOf('async function flushExternalAttemptQueueV245'));
function db(){
  const rows=new Map(),alerts=[];
  const store={rows,alerts,table(name){
    assert.equal(name,'exam_attempts');
    return {insert(row){
      return {select:()=>({single:async()=>{
        if(store.denied)return {error:{code:'42501',message:'No autorizado'}};
        if(rows.has(row.id))return {error:{code:'23505',message:'id existente'}};
        const data=structuredClone(row);rows.set(row.id,data);
        if(store.drop){store.drop=false;throw Error('Conexión interrumpida')}
        return {data};
      }})}
    },select(){
      const conditions=[];
      const matching=()=>[...rows.values()].filter(r=>conditions.every(f=>f(r)));
      return {eq(k,v){conditions.push(row=>row[k]===v);return this},
        contains(k,v){conditions.push(row=>row[k].external_attempt_id===v.external_attempt_id);return this},
        async limit(){return {data:matching().slice(0,1)}},
        async single(){return {data:store.hidden?null:matching()[0]}}};
    }};
  }};
  return store;
}
function session(store,id='A'){
  const State={profile:{id},data:{materials:[],examAttempts:[]}};
  const ctx=vm.createContext({State,crypto:crypto.webcrypto,TextEncoder,roleTeacher:()=>State.profile.role==='teacher',
    window:{TribecaProgress:{markCompleted:async()=>{if(store.refreshError)throw Error('Falló la actualización')}}},
    table:store.table,displayName:()=>id,tribecaHistoryUrl:()=>'',toast(){},
    tribecaDispatchPushNotification:async()=>store.alerts.push(id),
    loadData:async()=>{if(store.refreshError)throw Error('Actualización interrumpida')}});
  vm.runInContext(parts,ctx);
  return {State,save:(previous='start',value='Texto de prueba',material='M')=>ctx.saveExamAttempt(material,{},
    {answers:[{type:'writing',value}],score:4,max_score:10,completed_at:new Date().toISOString()},{previous,user:id}),
    external:(attemptId='test')=>ctx.persistExternalExamAttemptV245('M',{attemptId,answers:[{value:'P'}],score:6})};
}
test('Dos pestañas entregan el mismo examen. Una fila y un aviso',async()=>{
  const d=db(),a=session(d),b=session(d);
  const [x,y]=await Promise.all([a.save(),b.save()]);
  assert.equal(d.rows.size,1);assert.equal(x.id,y.id);assert.equal(d.alerts.length,1);
  assert.match(x.id,/^[a-f0-9]{8}-[a-f0-9]{4}-8[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
  const z=await a.save(x.id);assert.notEqual(x.id,z.id);assert.equal(d.rows.size,2);
});
test('Un corte tras insertar permite recuperar la nota revisada sin sobrescribirla',async()=>{
  const d=db(),a=session(d);d.drop=true;
  await assert.rejects(a.save(),/interrumpida/);assert.equal(d.rows.size,1);
  const row=Array.from(d.rows.values())[0];row.score=9;row.teacher_feedback='Revisión de prueba';
  const restored=await a.save();assert.equal(restored.score,9);assert.equal(restored.teacher_feedback,row.teacher_feedback);
  assert.equal(d.rows.size,1);assert.equal(d.alerts.length,0);
});
test('Un error posterior a la entrega no puede producir una segunda nota',async()=>{
  const d=db(),a=session(d);d.refreshError=true;
  const x=await a.save();assert.equal(a.State.data.examAttempts[0].id,x.id);assert.equal(d.rows.size,1);
});
test('Otra respuesta, otro alumno y otro recurso permanecen separados',async()=>{
  const d=db(),a=session(d);
  await Promise.all([a.save(),a.save('start','Otra respuesta'),session(d,'B').save(),a.save('start',undefined,'N')]);
  assert.equal(d.rows.size,4);
});
test('Una denegación o una fila invisible no se presenta como entrega confirmada',async()=>{
  const d=db(),a=session(d);await a.save();d.hidden=true;
  await assert.rejects(a.save());d.hidden=false;d.denied=true;
  await assert.rejects(a.save(),/No autorizado/);assert.equal(d.rows.size,1);
});
test('Cambio de sesión y vista docente no crean notas',async()=>{
  const d=db(),a=session(d);const p=a.save();a.State.profile.id='B';
  await assert.rejects(p);a.State.profile.role='teacher';assert.equal(await a.save(),null);assert.equal(d.rows.size,0);
});
test('Dos reenvíos concurrentes del mismo recurso HTML registran una entrega',async()=>{
  const d=db(),a=session(d),b=session(d);
  const [x,y]=await Promise.all([a.external(),b.external()]);assert.equal(x.id,y.id);assert.equal(d.rows.size,1);
  await a.external();assert.equal(d.rows.size,1);await b.external('otra');assert.equal(d.rows.size,2);
});
