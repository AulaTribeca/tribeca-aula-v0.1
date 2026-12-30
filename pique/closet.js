/* Pique · Vestuario y logros de cada participante. El servidor autoriza el guardado. */
(()=>{
'use strict';
const {rgb}=PiqueLooks;
const levels=[5,10,20,30,45,60],goals=[5,30,10,45,5,20,60,10,30,60,20,45];
const range=(start,n)=>Array.from({length:n},(_,i)=>start+i);
const brand=range(32,12).sort((a,b)=>goals[a-32]-goals[b-32]);
const rack={
 'Toda la ropa':[24,12,18,30,0,1,2,3,25,14,19,29,4,5,6,7,26,16,22,31,8,9,10,11,13,15,17,20,21,23,27,28,...brand],
 'Urbana y hip hop':range(12,6),'Preppy':range(18,6),'Uniformes':range(24,5),'Bananas':range(29,3),
 'Marcas':brand,'Clásicos':range(0,12)
};
const goal=i=>goals[i-32];
const paired={12:13,13:15,14:16,15:15,16:13,17:16,18:14,19:14,20:14,21:14,22:14,23:14,24:12,25:12,26:12,27:17,28:18,29:19,30:19,31:19};
const mateName={12:'gorra',13:'bandana',14:'bandana',15:'gorra',16:'gorro',17:'gorro',18:'gorra',19:'diadema'};
function change(look,key,i){
 if(look[key]===i)return;
 if(key===13&&i>=12){
  const [base,accent]=i<24?piqueStreet.palette[i-12]:i<32?piqueUniforms.palette[i-24]:piqueCollections.palette[i-32];
  look[14]=rgb(base);look[15]=rgb(accent);
 }
 if(key===11&&i>=12)look[20]=rgb(piqueCaps.palette[i-12]);
 look[key]=i;
}
const crop='43 135 114 66';
function garment(v,i){
 const trial=v.slice();change(trial,13,i);
 trial[3]=11;trial[30]=trial[11]=trial[19]=trial[33]=0;
 return avatarHTML(trial,'still').replace('viewBox="0 0 200 200"','viewBox="'+crop+'"');
}
function progress(v,hits,preview){
 const count=brand.filter(i=>goal(i)<=hits).length;
 const next=levels.find(n=>n>hits);
 const text=preview?'Cada meta desbloquea dos prendas. Puedes probarlas todas aquí.':next?'<strong>'+count+' de 12 prendas</strong> · '+hits+' aciertos acumulados. '+(next-hits===1?'Te falta 1 acierto':'Te faltan '+(next-hits)+' aciertos')+' para la siguiente meta.':'¡Has desbloqueado las 12 prendas de marca!';
 return '<div class="pqc-progress"><p>'+text+'</p><div>'+levels.map(n=>{
  const got=!preview&&hits>=n;
  return '<section class="'+(got?'pqc-got':next===n&&!preview?'pqc-next':'')+'"><strong>'+(got?'✓ ':'')+n+' aciertos</strong><div>'+brand.filter(i=>goal(i)===n).map(i=>'<span>'+garment(v,i)+'</span>').join('')+'</div>'+
    (preview?'':'<progress max="'+n+'" value="'+Math.min(n,hits)+'" aria-label="Meta de '+n+' aciertos"></progress>')+'</section>'
 }).join('')+'</div><p>Suman los aciertos de todas tus partidas completas de Pique. Encontrarás las prendas en <b>Ropa → Marcas</b>.</p></div>'
}
window.piqueCloset={levels,goal,brand,rack,crop,paired,mateName,change,progress,garment};
})();
