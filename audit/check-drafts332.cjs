const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('supabase-auth.js','utf8');
const read=name=>source.match(new RegExp('  function '+name+'\\([^\\n]*?\\) *\\{[\\s\\S]*?\\n  \\}'))[0];
function evidence(state,attempts=[],user='example'){
 const sandbox={State:{profile:{id:'example'},data:{examAttempts:attempts,resourceProgress:[{user_id:user,material_id:'a',state}] }},workspaceLabelV267:a=>a};
 vm.runInNewContext(['materialEvidence','materialProgressView'].map(read).join('\n'),sandbox);
 const status=sandbox.materialEvidence('a');return {status,view:sandbox.materialProgressView(status)};
}
function form(controls,kind='native-exam'){return {kind,dom:{controls}}}
test('Un formulario abierto, opciones sin marcar, datos del sistema o espacios carecen de respuestas',()=>{
 const data=form([{type:'radio',key:'name:q0',value:'3',checked:false},{type:'hidden',key:'name:q1',value:'1'},{type:'text',key:'name:q2',value:'  '},{type:'select-one',key:'name:q3_0',selectedIndex:0,value:'Elegir'},{type:'text',key:'name:not-q',value:'otra'}]);
 assert.equal(evidence(data).status.draft,null);
});
test('Reconocer escritura, marcar opciones y emparejar sin atribuir porcentaje ni completar',()=>{
 for(const control of [{type:'radio',key:'name:q0',value:'0',checked:true},{type:'checkbox',key:'name:q2[]',checked:true},{type:'text',key:'name:q1',value:'3/4'},{type:'textarea',key:'name:q1',value:'Os argumentos'},{type:'select-one',key:'name:q1_1',selectedIndex:1,value:'opción'}]){
 const {status,view}=evidence(form([control]));assert.equal(status.completed,false);assert.equal(view.percent,0);assert.equal(view.label,'En curso · Borrador');
 }
});
test('Diferenciar una respuesta de test, otro perfil y un intento entregado',()=>{
 const data=form([{type:'radio',key:'name:quiz0',checked:true}],'native-quiz');
 assert.equal(evidence(data).view.label,'En curso · Borrador');
 assert.equal(evidence(data,[],'other').view.label,'0 % · Sin empezar');
 assert.equal(evidence(data,[{user_id:'example',material_id:'a'}]).view.label,'100 % · Completado');
});
test('La lectura se reconoce al avanzar, no al abrir, y por sí sola no acredita dominio',()=>{
 const book=location331=>evidence({bridge:{activity:{studyBook329:true,exam:false,run:{location331}}}});
 assert(!book({section:0,fraction:-1}).status.reading);
 for(const position of [{section:0,fraction:.3},{section:1,fraction:0}]){
 const r=book(position);assert.equal(r.view.label,'Lectura en curso');assert.equal(r.view.percent,0);assert.equal(r.status.completed,false);
 }
});
test('Una redacción lista no genera un resultado automático',()=>{
 const v=evidence({bridge:{activity:{studyBook329:true,exam:true,examDraft:{answered:2,total:2},run:{}}}});
 assert(v.view.percent<100);assert.equal(v.status.percent,0);assert.match(v.view.label,/Sin entregar/);
});
test('Se reconoce el PDF adjunto sin convertir en PDF otros tipos de archivo',()=>{
 const s={};vm.runInNewContext(['pdfSource332','normalizeAttachments'].map(read).join('\n'),s);
 assert.equal(s.pdfSource332({url:'data:application/pdf;base64,JVBERi0xLjQ='}),'inline');
 assert.equal(s.pdfSource332({url:'data:text/html;base64,JVBERi0xLjQ='}),'');
 assert.equal(s.pdfSource332({url:'data:application/pdf;base64,Zm9v'}),'');
 assert.equal(s.pdfSource332({url:'https://example.invalid/a.pdf?x=3'}),'link');
 assert.equal(s.normalizeAttachments({file_url:'curso.pdf',attachments:[]}).length,1);
 assert.equal(s.normalizeAttachments({file_url:'archivo.html',attachments:[]}).length,0);
});
