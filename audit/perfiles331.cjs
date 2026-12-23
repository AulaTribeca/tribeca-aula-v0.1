#!/usr/bin/env node
'use strict';
// Desde la raíz de la aplicación: node audit/perfiles331.cjs [--auth ruta/a/supabase-auth.js]
// Solo Node, datos de prueba en memoria y funciones del cliente local.
// No emplea red ni credenciales. Estos ensayos no sustituyen al control de acceso del servidor.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const args=process.argv.slice(2);
if(args.length&&(args[0]!=='--auth'||args.length!==2))throw Error('Uso: node audit/perfiles331.cjs [--auth archivo]');
const source=fs.readFileSync(args[1]||path.resolve(__dirname,'..','supabase-auth.js'),'utf8');
function section(first,end) {
  const i=source.indexOf(first),j=source.indexOf(end,i+1);
  assert(i>=0&&j>i,'No se ha localizado '+first+' en el módulo indicado.');
  return source.slice(i,j);
}
const a={id:'a',full_name:'Perfil A',role:'student',active:true};
const b={...a,id:'b',full_name:'Perfil B'};
const t={...a,id:'t',full_name:'Docente',role:'teacher'};
const group={id:'g',active:true},subject={id:'s',class_id:'g',current_unit_id:'u1',active:true};
const unit1={id:'u1',class_subject_id:'s',sort_order:1},unit2={...unit1,id:'u2',sort_order:2};
const basic={id:'m',subject:'Prueba',class_id:'g',class_subject_id:'s',class_unit_id:'u1',active:true,target_scope:'class',body:'Texto'};
const personal={...basic,id:'n',target_scope:'selected',target_user_ids:['b']};
const upper={...basic,id:'m2',class_unit_id:'u2'};
const d={students:[a,b],classrooms:[group],classStudents:[a,b].map(p=>({user_id:p.id,class_id:'g',active:true})),classSubjects:[subject],classUnits:[unit1,unit2],
 studentUnitPositions:[{user_id:'b',class_subject_id:'s',current_unit_id:'u2'}],distribution312:[],materials:[basic,personal,upper]};
const State={profile:a,data:d,activeInlineSection:'classroomDetail',activeInlineOptions:{classId:'g'},currentClassId:'g'};
let writes=0,paused='',notices=0;
const ctx={State,window:{},toast:()=>{notices++},tribecaWorkbookUnit2Ids:new Set(),tribecaUseDirectTouchMaterialViewerV242:()=>false,table(){writes++;throw Error('No debe haber escrituras');},workspaceLabelV267:s=>s,displayName:p=>p.full_name,
safe:s=>String(s??'').replaceAll('<','&lt;'),isMaterialCompleted(){throw Error('La previsualización no debe consultar el progreso');},
activePauseFor:id=>id===paused,roleTeacher:()=>State.profile.role==='teacher'};
const code=[
 section('async function openMaterialInAppleViewerV240(', 'const titleMap = {workshops:'),
 section('async function loadFullMaterialByIdV237(', 'function tribecaUseDirectTouchMaterialViewerV242('),
 section('function parseArrayField(','function focusModeEnabledForProfile('),
 section('function activeClassAssignments()', 'function classroomStudentsCount('),
 section('function studioUnitModelV268(','function ta295PedagogicalType('),
 section('function studentMaterialHasContent(', 'function materialsForClassSubject('),
 section('async function saveExamAttempt(', 'const TRIBECA_EXTERNAL_ATTEMPT_QUEUE_V245='),
].join('\n');
vm.runInNewContext(code,ctx,{filename:'catalogo-sintetico',timeout:1000});
let checks=0;
function expect(value,expected,msg){assert.strictEqual(value,expected,msg);checks++}
function usable(p,item){State.profile=p;return ctx.visibleForProfile(item)}
function preview(p){State.profile=t;State.ta331View=p?{owner:t.id,cid:group.id,uid:p.id}:null}
(async()=>{
  expect(usable(a,basic),true,'Clase ordinaria');
  expect(usable(a,personal),false,'La selección restringe la clase');
  expect(usable(b,personal),true,'Destinatario de la selección');
  expect(usable(a,{...personal,target_scope:'user',target_user_ids:'["b"]'}),false,'Selección JSON');
  expect(usable(b,{...personal,target_user_ids:[]}),false,'Lista vacía');
  expect(usable(b,{...personal,class_id:null}),true,'Asignación individual mediante materia y unidad');
  expect(usable(a,{...personal,class_id:null}),false,'Asignación individual de otro perfil');
  expect(usable(a,upper),false,'Bloqueo de unidad');
  expect(usable(b,upper),true,'Excepción individual de unidad');
  expect(usable(a,{...upper,target_scope:'selected',target_user_ids:['a']}),false,'Una asignación personal no desbloquea la unidad');
  expect(usable(b,{...personal,hidden:true}),false,'Ficha oculta');
  expect(usable(b,{...personal,active:false}),false,'Ficha inactiva');
  expect(usable(b,{...personal,scheduled_at:'2099-12-30T12:00Z'}),false,'Ficha futura');
  expect(usable(b,{...personal,class_unit_id:'sin-unidad'}),false,'Referencia de unidad no disponible');
  group.hidden=true;
  expect(usable(b,{...personal,class_id:null}),false,'Aula oculta aunque no haya class_id');
  group.hidden=false;
  d.classStudents[1].active=false;
  expect(usable(b,personal),false,'Matrícula pausada');
  expect(usable(b,{...personal,class_id:null}),false,'Versión individual sin matrícula');
  d.classStudents[1].active=true;
  preview(a);
  expect(ctx.ta303Visible(personal),false,'Vista de A');
  expect(ctx.ta303Visible(basic),true,'Vista del material de grupo');
  expect(ctx.ta303Visible(upper),false,'Vista bloqueada de A');
  const groups=[{id:'u2',items:[upper]}];
  expect(ctx.studioUnitModelV268(groups,'demo').groups[0].locked,true,'Candado visible');
  expect(ctx.ta331Select(group).includes('data-preview331'),true,'Selector docente');
  expect(ctx.visibleForProfile(personal),true,'Gestión separada de la previsualización');
  preview(b);
  expect(ctx.studioUnitModelV268(groups,'demo').groups[0].locked,false,'Excepción del perfil B en vista docente');
  expect(ctx.ta303Visible(personal),true,'Vista de B');
  d.distribution312=[{student_id:b.id,base_id:basic.id,personal_id:personal.id,live:true}];
  expect(ctx.ta303Visible(basic),false,'Sustitución en vigor');
  expect(ctx.ta303Visible(personal),true,'Versión individual en vigor');
  expect(ctx.window.TribecaAudience330(basic,b),false,'Gráfico de participación y previsualización de B');
  expect(ctx.window.TribecaAudience330(basic,a),true,'La excepción no afecta a A');
  d.distribution312[0].live=false;
  expect(ctx.ta303Visible(basic),true,'Material ordinario tras pausar la sustitución');
  expect(ctx.ta303Visible(personal),false,'La versión personal en pausa se oculta');
  paused=b.id;
  expect(ctx.ta303Visible(basic),false,'Vista de perfil pausado');
  paused='';
  b.archived=true;
  expect(ctx.ta303Visible(basic),false,'Un perfil que deja de estar disponible no abre el catálogo general');
  b.archived=false;
  expect(ctx.ta303Done('m'),false,'Sin progreso atribuido');
  expect(await ctx.saveExamAttempt('m',{}, {score:8}),null,'Práctica docente sin nota');
  expect(writes,0,'Sin escrituras');
  expect(State.profile,t,'El perfil docente se mantiene');
  preview(null);
  expect(ctx.ta303Visible(basic),true,'Volver al grupo');
  State.profile=a;
  expect(ctx.ta331Select(group),'','El selector no se muestra en el alumnado');
  expect(ctx.ta303Visible(personal),false,'Cambio al perfil A');
  for(const entry of ['openMaterialInAppleViewerV240','openWorkspaceMaterialV267','openMaterialInNewWindow']){
    const count=notices;
    await ctx[entry](personal.id);
    expect(notices,count+1,'Material no presentado en '+entry);
  }
  expect(writes,0,'Los visores no solicitan contenido de otras asignaciones');
  ctx.tribecaWithTimeout=async()=>({data:personal});
  ctx.table=()=>({select(){return this},eq(){return this},single(){return this}});
  d.materials=[{...basic,id:personal.id,_metadata_only_v237:true}];
  const changed=await ctx.loadFullMaterialByIdV237(personal.id);
  expect(changed.hidden,true,'Una ficha reasignada no abre el contenido inicial');
  expect(changed.body,undefined,'Una ficha reasignada no devuelve contenido');
  expect(d.materials.length,0,'La ficha reasignada sale del catálogo local');
  d.materials=[{...basic,id:personal.id,_metadata_only_v237:true}];
  ctx.tribecaWithTimeout=async()=>{State.profile=b;return {data:personal}};
  expect(await ctx.loadFullMaterialByIdV237(personal.id),null,'No se devuelve contenido tras cambiar el perfil');
  expect(d.materials[0]._metadata_only_v237,true,'No se modifica el estado del perfil siguiente');
  console.log(checks+' comprobaciones de asignación, bloqueos y previsualización docente superadas. Cero escrituras.');
})().catch(err=>{console.error(err);process.exitCode=1});
