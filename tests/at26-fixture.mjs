import {readFileSync} from 'node:fs';

export const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
// Expose the native renderer only in memory. Keep grading and saving intact.
const auth = read('supabase-auth.js');
const boot = "document.addEventListener('DOMContentLoaded', boot);";
if (!auth.includes(boot)) throw Error('Revisar el inicio de supabase-auth.js');
export const source = auth.replace(boot, `
  loadData=async()=>{};
  tribecaDispatchPushNotification=async()=>{};
  window.mountTest=(exam,mid)=>{
    document.querySelector('article').innerHTML=nativeExamMarkup(exam,{id:mid});
    renderNativeExam(document.querySelector('[data-t103-exam]'));
  };`);

export function exam(notes=false) {
  const short=(prompt,acceptedAnswers,caseSensitive=false)=>({type:'short_text',prompt,acceptedAnswers,caseSensitive});
  return {title:'Átomos e iones',subject:'Física y Química',paperLayout:notes?'notes-v1':'',
    questions:[
      short('Carga del ion óxido',['−2','-2','2−','2-','²⁻']),
      {type:'single_choice',prompt:'¿Qué partícula tiene carga positiva?',options:[{text:'Protón',correct:true},{text:'Electrón'}]},
      short('Símbolo del cobalto',['Co'],true),
      short('Fórmula del óxido de aluminio',['Al₂O₃','Al2O3'],true),
      short('Configuración electrónica del helio',['1s²','1s2','1s^2'],true),
      short('Distribución por capas',['2-8-7','2 8 7','2,8,7']),
      short('Tipo de enlace',['iónico','enlace iónico']),
      short('Masa media',['63,6 u','63.6 u']),
      short('Carga del catión',['+3','3+','³⁺']),
      short('Configuración abreviada',['[Ne] 3s² 3p⁵','[Ne] 3s^2 3p^5'],true)
    ].map((q,i)=>({...q,id:'at26-test-'+i,section:i<2?'Partículas y carga':'Símbolos y configuraciones',feedback:'Explicación '+i}))
  };
}
