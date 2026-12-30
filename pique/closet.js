/* Cambiar la prenda no retira el tocado elegido. Cada conjunto se completa en un toque. */
;(()=>{
'use strict';
const {rgb,express}=PiqueLooks;
const range=(start,n)=>Array.from({length:n},(_,i)=>start+i);
const brand=range(32,12);
const rack={
 'Toda la ropa':[...range(80,16),56,59,62,66,69,74,77,78,57,58,60,61,63,64,65,67,68,70,71,72,73,75,76,79,24,12,18,30,0,1,2,3,25,14,19,29,4,5,6,7,26,16,22,31,8,9,10,11,13,15,17,20,21,23,27,28,...brand,...range(44,12)],
 'Novedades':range(80,16),'Camisetas y tops':[90,81,95,56,57,58,69,70,71,0,7],
 'Sudaderas':[86,...range(59,6),1,12],'Camisas y blusas':[91,93,94,87,65,66,67,68,4,9,18,19],
 'Chaquetas':[80,82,84,85,88,89,92,72,73,74,75,76,77,78,79,2,6,8,10],
 'Deporte':[81,95,87,82,86,80],'Urbana y hip hop':[80,81,82,85,86,88,90,92,94,95,...range(12,6)],'Preppy':[83,84,87,89,91,93,...range(18,6)],'Uniformes':range(24,5),'Estampados':range(29,3),
 'Disfraces':[52,53,54,55,11,45,47,51],'Marcas':brand,'Especiales':range(44,8),'Clásicos':range(0,12)
};
const paired={11:44,12:13,13:15,14:16,15:15,16:13,17:16,18:14,19:14,20:14,21:14,22:14,23:14,
 24:12,25:12,26:45,27:17,28:18,29:19,30:19,31:19,44:18,45:27,46:10,47:37,48:14,49:12,50:7,51:43,52:37,53:36,54:34,55:35};
const extras={10:['glasses',26],12:['earrings',27],47:['mask',48],49:['piercing',50],51:['sticker',52]};
function change(look,key,i){
 if(key===33||(key===12&&i===18)){look[key]=0;return}
 if(key===70){express(look,i);return}
 if(key===13)look[61]=0;
 if(look[key]===i)return;
 if(key===3)look[30]=0;
 if(key===61&&i){
  const pair=piqueDresses.palette[i];
  look[62]=rgb(pair[0]);look[63]=rgb(pair[1])
 }
 if(key===13&&i>=12){
  const [base,accent]=i<24?piqueStreet.palette[i-12]:i<32?piqueUniforms.palette[i-24]:i<44?piqueCollections.palette[i-32]:i<52?piqueSpecialCloth.palette[i-44]:i<56?piqueCostume.palette[i-52]:i<80?piqueFashion340.palette[i-56]:piqueTrends.palette[i-80];
  look[14]=rgb(base);look[15]=rgb(accent);
 }
 if(key===11&&i>=47)look[20]=rgb(piqueHatStyles.palette[i-47]);
 else if(key===11&&i===46)look[20]=0xffda44;
 else if(key===11&&i>=12)look[20]=rgb(i<20?piqueCaps.palette[i-12]:i<34?piqueSpecialCap.palette[i-20]:piqueHeadwear340.palette[i-34]);
 if(key===10&&i>=10&&i<=12)look[26]=rgb(piqueFunnyGlasses.palette[i-10]);
 if(extras[key]&&i){
  const [family,slot]=extras[key];
  const value=key===10&&i>=23?piqueExtras.glasses.palette[i-23]:key===12&&i>=19?piqueExtras.earrings.palette[i-19]:piqueDetails340[family].palette[i];
  if(value)look[slot]=rgb(value)
 }
 look[key]=i;
}
const crop='43 135 114 66';
window.piqueCloset={brand,rack,crop,paired,change};
})();
