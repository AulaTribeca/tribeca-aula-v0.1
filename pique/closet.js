/* Pique · Vestuario y compras de cada participante. El servidor autoriza el guardado. */
(()=>{
'use strict';
const {rgb}=PiqueLooks;
const range=(start,n)=>Array.from({length:n},(_,i)=>start+i);
const brand=range(32,12);
const rack={
 'Toda la ropa':[24,12,18,30,0,1,2,3,25,14,19,29,4,5,6,7,26,16,22,31,8,9,10,11,13,15,17,20,21,23,27,28,...brand,...range(44,12)],
 'Urbana y hip hop':range(12,6),'Preppy':range(18,6),'Uniformes':range(24,5),'Estampados':range(29,3),'Disfraces':range(52,4),
 'Marcas':brand,'Especiales':range(44,8),'Clásicos':range(0,12)
};

const paired={12:13,13:15,14:16,15:15,16:13,17:16,18:14,19:14,20:14,21:14,22:14,23:14,24:12,25:12,26:12,27:17,28:18,29:19,30:19,31:19};
const mateName={12:'gorra',13:'bandana',14:'bandana',15:'gorra',16:'gorro',17:'gorro',18:'gorra',19:'bandana'};
function change(look,key,i){
 if(look[key]===i)return;
 if(key===3)look[30]=0;
 if(key===13&&i>=12){
  const [base,accent]=i<24?piqueStreet.palette[i-12]:i<32?piqueUniforms.palette[i-24]:i<44?piqueCollections.palette[i-32]:i<52?piqueSpecialCloth.palette[i-44]:piqueCostume.palette[i-52];
  look[14]=rgb(base);look[15]=rgb(accent);
 }
 if(key===11&&i>=12)look[20]=rgb(i<20?piqueCaps.palette[i-12]:piqueSpecialCap.palette[i-20]);
 if(key===10&&i>=10)look[26]=rgb(piqueFunnyGlasses.palette[i-10]);
 look[key]=i;
}
const crop='43 135 114 66';
window.piqueCloset={bands:[13,14,19,28,29,30,31],brand,rack,crop,paired,mateName,change};
})();
