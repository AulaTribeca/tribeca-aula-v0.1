const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../actividad-docente-v310.js'), 'utf8');
const extract = (start, end) => source.slice(source.indexOf(start), source.indexOf(end));
const evaluator = vm.createContext({});
vm.runInContext(`
const grouped=(rows,get)=>{const map=new Map();for(const item of rows){const key=get(item);if(!map.has(key))map.set(key,[]);map.get(key).push(item)}return [...map.values()]};
const name=p=>p.full_name;const code=k=>k;const exercise=()=>'';const skillName=()=>'';
const marksOf=a=>{const out={};for(const [i,t] of Object.entries(a.sheetV1?.practice||{}))for(const [j,status] of Object.entries(t.marks||{}))out[i+'-'+j]={status,help:false,title:''};return out};
${extract('function summarySaved(', 'async function enrich(')}
${extract('// v320 evidence:', 'function rail(')}
`, evaluator);

test('six failed checks of one question remain one unresolved question', () => {
  const person={id:'student-1',full_name:'Filip'};
  const events=[{id:person.id,p:person,mid:'fractions',title:'Fracciones',checks:
    Array.from({length:6},(_,i)=>({k:'14-0',status:'wrong',at:i+1,answer:'4'}))}];
  evaluator.events=events;
  const result=JSON.parse(vm.runInContext('JSON.stringify(evidenceOf(events))',evaluator));
  assert.equal(result.total,1);
  assert.equal(result.initial,0);
  assert.equal(result.final,0);
  assert.equal(result.unresolved,1);
  assert.equal(result.repeated.length,1);
});

test('first and final results are distinct across materials and pupils', () => {
  const a={id:'a',full_name:'A'},b={id:'b',full_name:'B'};
  evaluator.events=[
    {id:'a',p:a,mid:'math',title:'Ecuaciones',checks:[{k:'0-0',status:'wrong',at:10,answer:'-43/7'},{k:'0-0',status:'ok',at:20,answer:'-7'}]},
    {id:'a',p:a,mid:'english',title:'English',checks:[{k:'0-0',status:'ok',at:5,answer:'deaf'}]},
    {id:'b',p:b,mid:'math',title:'Ecuaciones',checks:[{k:'0-0',status:'wrong',at:6,answer:'8'}]},
  ];
  const r=JSON.parse(vm.runInContext('JSON.stringify(evidenceOf(events))',evaluator));
  assert.deepEqual([r.total,r.initial,r.final,r.unresolved],[3,1,2,1]);
  assert.equal(r.items[0].first.answer,'-43/7');
  assert.equal(r.items[0].last.answer,'-7');
});

test('a saved primary resource retains first answer and corrected answer', () => {
  evaluator.activity={pq5:{known:[0,1],tries:{'7-0':[
    {v:'woried',ok:false,help:false},{v:'worried',ok:true,help:false}
  ]}}};
  const r=JSON.parse(vm.runInContext('JSON.stringify(summarySaved(activity,{}))',evaluator));
  assert.deepEqual([r.pq5.attempted,r.pq5.firstOk,r.pq5.finalOk],[1,0,1]);
  assert.equal(r.items[0].firstAnswer,'woried');
  assert.equal(r.items[0].answer,'worried');
});

test('a 100 percent navigation bar does not hide unfinished tasks', () => {
  evaluator.activity={sheetV1:{common:{0:{finished:true},1:{finished:false},2:{finished:true}},practice:{0:{finished:true}}}};
  const r=JSON.parse(vm.runInContext('JSON.stringify(summarySaved(activity,{}))',evaluator));
  assert.deepEqual([r.sequence.done,r.sequence.total,r.sequence.pending],[2,3,[2]]);
});
