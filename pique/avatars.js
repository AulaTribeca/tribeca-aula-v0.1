/* Pique · Retratos de busto. Se conserva la lectura del vestuario guardado en cada versión. */
(()=>{
'use strict';
const pigments = arr=>arr.split(' ').map(row=>'#'+row);
const skin=pigments('ffe4d1 f8d6bf f9c8ac ebb894 e9b298 d99b75 c88d69 b87853 a4664c 8c553d 714233 543327'),
 hair=pigments('27222b 3f2a26 624135 85604a aa7b55 c49a69 e3bc82 ebd7b5 a45034 793941 60495c 888094 b3aaa3 d79898 8699ae 5e8682'),
 iris=pigments('332529 583d31 875334 a67a42 837645 5a785f 497778 506b87 8a9baa 775c7f'),
 fabric=pigments('f7efdb d5bf9e b27a55 bb6253 944757 d58d91 eabf70 94aa88 36675e 284a42 87acbc 4f7196 324264 9383a9 604c68 41393b'),
 paper=pigments('f4e8d5 ebd3bd e8bda2 e6c3bd f2d5d9 dac4d1 eedbaf d9d7af bed1bd a5c4ba 92acb2 bfd9e6 a5bad6 c8c7e0 c7b7da d6cec2');
const clothNames='Marfil|Arena|Avellana|Teja|Vino|Rosa té|Miel|Salvia|Eucalipto|Abeto|Bruma|Denim|Marino|Malva|Ciruela|Carbón'.split('|');
const labels=[[],['Ovalada','Redonda','Corazón','Angular','Alargada','Mejillas','Diamante','Cuadrada',...Array(8).fill('')],
 Array.from({length:12},(_,i)=>'Tono '+(i+1)),
 ['Largo liso','Semirrecogido','Seis twists','Dos twists','Bob rizado','Mullet ondulado','Degradado','Coleta larga','Extralargo','Ondas al centro',...piqueHairLabels,...piqueWildNames,...piqueRingletNames,...piqueShortNames,...piqueCoilNames,...Array(36).fill('')],
 'Tinta|Café|Castaño|Nogal|Caramelo|Rubio oscuro|Miel|Trigo|Cobre|Caoba|Berenjena|Ceniza|Plata|Rosa viejo|Azul humo|Verde mar'.split('|'),
 ['Natural','Almendrados','Grandes','Con pestañas','Relajados','Sonrientes','Guiño','Mirada lateral',...Array(12).fill('')],
 ['Negro','Café','Castaño','Miel','Avellana','Verde','Petróleo','Azul','Gris','Violeta'],
 ['Suaves','Rectas','Arqueadas','Pobladas','Finísimas','Alzadas','Decididas','Asimétricas',...Array(8).fill('')],
 ['Sonrisa','Serena','Risa','Curiosa','Media sonrisa','Dientes','Labios','Asombro','Pícara','Silbido',...Array(10).fill('')],
 ['Natural','Pecas','Lunar','Rubor','Tiritas','Estrellitas','Corazones','Pecas y rubor','Rayas','Luz'],
 ['Sin gafas','Redondas','Cuadradas','Ovaladas','De gato','Aviador','Montura fina','De sol','Rectangulares','Retro',...Array(17).fill('')],
 ['Sin gorro','Gorro de lana','Gorra','Boina','Sombrero de pescador','Diadema','Sombrero de mago','Lazo','Sombrero de paja','Pañuelo','Auriculares','Corona',...Array(41).fill('')],
 ['Sin pendientes','Perlas','Aros','Lunas','Estrellas','Cristal','Cerezas','Corazón','Asimétricos','Flor',...Array(13).fill('')],
 ['Camiseta','Sudadera','Varsity','Jersey','Polo','Peto','Gabardina','Marinera','Blazer','Cuello bobo','Vaquera','Capa real',...Array(84).fill('')],
 clothNames,clothNames,['Vainilla','Avena','Melocotón','Arcilla','Rosa','Brezo','Limón','Pistacho','Té verde','Menta','Lago','Cielo','Aciano','Lavanda','Lila','Piedra'],
 ['Liso','Rayas','Puntos','Cuadros','Chispas','Flores','Nubes','Supernova'],
 ['Sutil','Botón','Recta','Redonda','Ancha','Pecas','Aguileña','Respingona',...Array(6).fill('')],
 ['Sin detalle','Pinza','Horquillas','Flor','Estrella','Corazón','Dos pinzas','Margaritas','Hojas','Lacito'],
 clothNames,['Sin barba','Sombra','Bigote','Perilla','Barba','Bigote fino',...Array(6).fill('')],
 ['Clásicas','Pequeñas','Redondas','Grandes','Alargadas','Separadas','De elfo','De hada'],
 ['Según el gesto','Rectos','Separados','Paletas','Colmillos','Ortodoncia','Mellados','Redondos'],
 [],[],[],[],[],[],
 ['Del peinado','Liso','Ondulado','Rizado','Afro','Trenzado'],[],
 ['Naturales','Finos','Arco de Cupido','Carnosos','Redondeados','Anchos','Pequeños','Labio inferior',...Array(4).fill('')],
 Array(18).fill(''),
 ['Pequeños','Medianos','Normales','Grandes','Muy grandes'],['Original','En espejo'],[],[],['Juntos','Próximos','Normal','Separados','Muy separados'],
 ...[5,5,5,5,5,0,5,5,6,0,11,0,11,0,2,8,0,12,5,24,0,0,15,0,0,18,0,0,8,0,5].map(n=>Array(n).fill(''))];

const colors={59:fabric,60:fabric,62:fabric,63:fabric,65:fabric,66:fabric,68:fabric,2:skin,4:hair,6:iris,14:fabric,15:fabric,16:paper,20:fabric,24:pigments('bb645a e49882 9d494b b77867 bc8382 824648 c49082 a66053 ce7378 8f4e62 734741 764041'),25:hair,26:fabric,27:fabric,28:fabric,29:hair,31:hair,36:pigments('fffaf1 fff3ce ece2d2 ffffff fdeee1 e9d2ac d9b978 c9cae2'),37:fabric,44:hair,
 48:fabric,50:pigments('ffe193 e0e7f2 acb9c9 eab28d d1966b 363344 1f7568 437fb4 e68396 c894ea eb3869 ffffff'),
 52:pigments('ff5475 ffc92a ab83ef 67c8d6 9fdf8c eb82b8 ff8448 ffeeda f8c1a8 993964 373040 ffffff'),
 55:pigments('ebb588 f1dfc7 c76d39 905542 322735 d34353 ed8ac4 b797ff 577bfa 3caacc 57c997 c9de59')};
const AUTO=16777216,hex=n=>'#'+n.toString(16).padStart(6,'0'),rgb=s=>parseInt(s.slice(1),16);
const max=[105,15,16777215,135,16777215,19,16777215,15,19,9,26,52,22,95,16777215,16777215,16777215,7,13,9,16777215,11,7,7,16777215,16777216,16777215,16777215,16777215,16777216,5,16777216,11,17,4,1,16777215,16777215,4,4,4,4,4,4,16777216,4,4,5,16777215,10,16777215,10,16777215,1,7,16777215,11,4,23,16777215,16777215,14,16777215,16777215,17,16777215,16777215,7,16777215,4];
const legacyFields=[0,2,0,0x405e8d,0xc0cfe6,0,0x97466b,0xfff9eb,0,0xf9f8ef,0x6452b0,0,0x2d233a];
const details=[0,0x82c7d7,0,0xffdb84,0,0xff5475,0,0,0xf180bd];
const defaults=[2,2,2,2,2,AUTO,2,2];
const cuts=[0,1,2,4,5,6,7,8,3,9,16,19,12,22,15,20,34,41,38,47,45,43,40,49];
const tones=[1,0,0,3,0,2,6,6,0,3,0,1,2,1,8,0,14,13,7,4,9,11,15,10];
const skins=[2,4,9,3,5,2,1,1,10,3,8,5,10,1,5,2,4,9,3,5,2,8,4,6];
const palettes=[
[1,2,4,2,3,5,0,0,7,0,0,1,3,8,0,1,0,0,3,0,0],
[3,6,2,1,1,1,3,4,1,0,0,0,2,12,0,6,1,2,0,1,0],
[5,3,3,8,0,2,1,0,3,1,0,2,7,0,12,9,0,1,0,15,0],
[0,10,6,0,2,0,5,5,0,0,5,4,5,11,0,2,4,4,0,6,0],
[2,0,5,3,6,2,2,2,1,0,0,6,1,5,4,11,1,1,6,4,0],
[4,5,7,1,4,1,1,1,2,2,0,0,8,12,3,0,3,3,0,2,0],
[0,4,1,2,0,6,6,8,0,0,2,0,4,9,0,1,0,2,0,9,0],
[3,7,0,0,0,1,3,2,4,0,1,2,1,2,0,8,2,4,0,3,0],
[2,1,4,6,7,7,1,6,1,0,0,7,9,4,0,7,5,0,9,4,0],
[1,8,2,0,0,1,2,2,3,0,10,0,2,8,6,6,1,3,0,12,0],
[4,3,3,0,1,0,0,0,2,4,3,5,6,1,4,4,0,2,0,4,0],
[3,11,1,0,1,1,6,4,0,6,0,2,0,10,12,15,0,4,0,6,1],
[1,4,8,1,5,1,5,2,3,0,0,1,7,3,0,11,6,3,0,1,0],
[0,6,9,3,0,3,1,5,0,0,0,0,1,12,0,14,2,2,0,15,0],
[5,2,10,1,2,0,1,0,1,8,0,3,8,12,3,6,0,0,0,15,0],
[2,8,11,0,3,1,6,6,2,0,0,2,4,7,0,4,0,2,1,9,0],
[0,1,12,10,0,7,2,2,1,0,0,4,3,13,0,11,2,1,0,13,0],
[1,6,13,2,6,5,1,0,0,0,0,0,10,11,0,6,2,2,0,3,0],
[3,0,14,5,7,8,3,4,0,0,0,0,6,9,0,15,4,2,0,4,0],
[4,4,15,9,0,4,2,0,7,0,0,2,2,4,1,7,0,0,0,9,0],
[1,9,16,1,1,1,3,2,0,0,0,8,9,6,0,8,3,1,7,1,0],
[5,2,17,6,0,7,0,0,1,2,0,0,0,8,0,2,0,0,0,2,0],
[2,5,18,3,3,5,7,4,0,0,0,1,3,0,0,13,4,3,2,13,0],
[3,7,19,0,4,0,1,5,0,0,0,0,5,11,6,1,1,2,0,15,0]
].map((a,i)=>{
 const b=[105,...a,i%5,0,rgb(colors[24][i%6]),AUTO,rgb('#44343d'),rgb('#dba855'),rgb(fabric[a[19]]),AUTO,0,AUTO,0,0,2,0,rgb('#fffaf1'),rgb('#be705b'),2];
 b[3]=cuts[i];b[4]=rgb(i===0?'#281b1a':i===1||i===4?'#19171c':hair[tones[i]]);
 b[2]=rgb(skin[skins[i]]);b[6]=rgb(iris[b[6]]);
 for(let j of [14,15,16,20])b[j]=rgb(colors[j][b[j]]);
 if(i<10){b[11]=b[19]=b[10]=0;b[17]=[0,4,0,2,1,0,0,6,0,1][i];b[5]=[3,0,2,3,1,0,0,3,0,2][i];b[8]=[0,2,0,4,1,0,2,0,2,0][i];b[18]=[1,0,4,5,2,0,1,3,0,4][i];b[9]=i===3?1:0}
 b[1]=[0,2,6,1,3,7,4,0,2,5,3,0,7,4,2,6,3,1,0,2,4,7,6,3][i];
 b[5]=[3,1,0,7,4,0,1,3,3,0,4,0,1,7,3,0,4,1,7,0,3,4,1,3][i];
 b[7]=[2,0,1,7,6,3,0,2,5,0,3,2,1,7,2,0,3,6,1,2,5,6,1,3][i];
 b[8]=[4,1,0,4,1,4,0,1,4,2,1,0,4,5,1,3,1,4,5,0,1,3,4,0][i];
 b[18]=[2,1,4,5,6,0,1,2,3,4,7,0][i%12];
 b[32]=[2,0,3,0,1,1,7,0,2,0,7,0][i%12];
 b[34]=[2,3,2,2,2,1,2,2][i%8];
 b[38]=[2,1,2,2,1,1,3,2][i%8];
 if(i===17)b[2]=rgb('#b9dcce');
 if(i===21)b[2]=rgb('#c1bce9');
 return [...b,...defaults,...details,...legacyFields,0]
});
// Cada plantilla es un punto de partida anónimo. Se conservan los índices anteriores.
for(const [i,cut,shadeHair,top,bg,gesture,irisIndex,faceIndex] of [
 [0,50,'#70402b',8,8,4,1,0],[5,68,'#2b1f1d',1,12,1,0,3],
 [2,91,'#33201c',10,1,0,0,6],[1,52,'#261e20',3,6,1,5,2],
 [3,79,'#883f2c',2,14,4,7,4],[12,95,'#231d24',4,8,1,2,7],
 [7,53,'#bf8658',6,11,0,2,1],[4,77,'#352623',0,3,4,1,3]
]){
 const b=palettes[i].slice();
 b[1]=faceIndex;b[3]=cut;b[4]=rgb(shadeHair);b[6]=rgb(iris[irisIndex]);b[8]=gesture;b[13]=top;b[16]=rgb(paper[bg]);b[17]=0;
 b[12]=[50,52,79].includes(cut)?2:0;b[10]=0;b[9]=cut===79?1:0;
 if(cut===50){b[5]=3;b[7]=0;b[32]=0;b[14]=rgb('#304c45');b[15]=rgb('#f6eddb');b[39]=2}
 if(cut===91){b[5]=0;b[7]=3;b[32]=0}
 palettes.push(b)
}
// Gestos de un toque. Las facciones siguen siendo editables por separado.
const gestures=[[0,0,10,2,2],[8,2,11,2,2],[6,7,12,2,2],[9,0,13,3,2],[10,7,4,2,2],[2,5,7,3,1],[11,2,14,2,2],[4,3,15,2,2]];
const featuresOfGesture=[5,7,8,41,46];
// En los nuevos párpados, el gesto se reconoce por la boca, la altura
// de la ceja y la inclinación. Un guiño no sustituye el tipo de ojo.
function gestureFor(look,row){
 const [eyes,brows,mouth,lift,angle]=row;
 if(look[5]>=12){
  const turn=eyes===10?1:[6,9,11].includes(eyes)?3:angle;
  return [look[5],look[7],mouth,lift,turn]
 }
 return [eyes,look[7]>=8?look[7]:brows,mouth,lift,angle]
}
function express(look,i){
 gestureFor(look,gestures[i]).forEach((value,j)=>look[featuresOfGesture[j]]=value)
}
function gestureIndex(look){
 return gestures.findIndex(row=>gestureFor(look,row).every((value,j)=>look[featuresOfGesture[j]]===value))
}
// Mezcla de estilos de inicio.
for(let i=0;i<32;i++){
 const a=palettes[i];
 a[33]=0;
 if(i>=24||![5,7,15].includes(i))express(a,i<24?[1,0,4,6,2,3,7,0][i%8]:[1,7,2,0,4,1,3,6][i-24]);
}
for(const [n,hair,cloth,mood,custom] of [
 [1,108,59,1,{12:10,14:0x537065}],[0,114,68,2,{51:2,52:0xffca4e,12:11}],
 [2,123,62,7,{49:2,50:0xd9deeb}],[21,119,69,4,{54:3,55:0xc2a5ff,51:3,52:0xf66583}],
 [12,133,57,0,{10:14,12:10}],[3,127,74,6,{54:1,55:0xdb814a,12:16}],
 [5,131,72,1,{10:13,26:0x904339}],[7,111,76,3,{51:1,12:14}]]){
 const a=palettes[n].slice();a[3]=hair;a[13]=cloth;a[10]=a[11]=a[19]=a[9]=a[12]=0;
 a[14]=rgb(piqueFashion340.palette[cloth-56][0]);a[15]=rgb(piqueFashion340.palette[cloth-56][1]);
 express(a,mood);Object.assign(a,custom);palettes.push(a)
}
// El vestuario puede aplicar un conjunto de facciones sin cambiar los colores,
// el vello facial, el peinado, la figura o el vestuario.
const featureKeys=[1,5,7,8,18,32,34,38,41,42,43,45,46];
const featureSets=[
 [ 8,12, 8,16, 8, 8,2,2,2,2,2,2,2],
 [ 0, 3, 0,11, 0, 2,2,2,2,2,1,2,2],
 [11,14,10,19,10,10,2,3,2,2,2,2,1],
 [ 2,17,14,10, 7, 0,2,1,2,3,2,2,2],
 [10,13, 9,17, 9, 9,3,1,1,3,2,2,2],
 [ 5, 2, 2, 4, 3, 3,2,3,2,1,2,2,1],
 [15,16,12,18, 6, 8,2,2,2,2,2,2,3],
 [13,19, 5, 2,13, 4,1,3,3,3,2,1,2],
 [ 7,18,11,17,12, 9,2,1,2,2,3,2,2],
 [ 6,15, 4, 6, 2, 3,2,2,2,2,1,2,2],
 [ 9,12,13,16,11, 1,3,2,1,2,2,2,2],
 [14, 1, 2,12, 1, 6,3,3,3,2,2,2,2],
 [ 3,13,15, 5, 8, 9,2,2,3,2,3,3,1],
 [12,16,14,17, 5, 7,3,1,2,3,2,1,3],
 [ 4,19, 8, 4,10,10,2,2,2,2,2,3,2],
 [ 1,17, 1,16,12,11,2,1,2,1,1,2,2]
].map(row=>Object.fromEntries(featureKeys.map((key,i)=>[key,row[i]])));
function normal(a){
 if(!Array.isArray(a))a=[0];
 if(a[0]===101&&a.length===39)a=[102,...a.slice(1),...defaults];
 if(a[0]===102&&a.length===47)a=[103,...a.slice(1),...details];
 if(a[0]===103&&a.length===56)a=[104,...a.slice(1),...legacyFields];
 if(a[0]===104&&a.length===69)a=[105,...a.slice(1),0];
 if(a[0]===105&&a.length===max.length){
  const v=max.map((m,i)=>!i?105:Number.isInteger(a[i])&&a[i]>=0&&a[i]<=m?a[i]:0);
  // Los identificadores de figuras retiradas nunca se reasignan.
  if(v[33]!==16&&v[33]!==17)v[33]=0;
  v[69]=0;
  return v
 }
 if(a[0]===100&&a.length===22){
  const b=palettes[a[1]%24].slice();
  for(let i of [5,7,8,9,10,11,12,13,17,18,19,21])b[i]=a[i];
  for(let i of [6,14,15,16,20])b[i]=rgb(colors[i][a[i]]);
  b[33]=0;b[28]=b[26]=b[20];return normal(b)
 }
 const v=(palettes[(+a[0]||0)%24]||palettes[0]).slice();
 if(a[1]){v[3]=[0,18,11,12,27,13,15,35][a[1]];v[4]=rgb(hair[[0,14,13,10,15,1,2,8][a[1]]])}
 if(a[2])v[10]=[0,1,7,4,9,5,8,2][a[2]];
 if(a[3]===3)v[11]=10;else if(a[3]===4)v[12]=2;else if(a[3]===7)v[13]=8;
 if(a[4])v[11]=[0,2,1,3,5,9,6,11][a[4]];
 if(a[5])v[13]=[0,1,6,2,0,9,10,11][a[5]];
 if(a[6]){v[5]=[0,6,5,2,1,3,5,2][a[6]];v[8]=[0,4,2,7,1,6,1,5][a[6]]}
 if(a[7])v[17]=[0,1,6,2,4,1,5,7][a[7]];
 return v
}
const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const shade=(c,t)=>blend(c,'#301c2c',t),lite=(c,t)=>blend(c,'#fff6df',t);
const E=(x,y,w,h,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+extra+'/>';
const C=(x,y,r,c,extra)=>E(x,y,r,r,c,extra);
const P=(d,c,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>';
const L=(d,c,w=1.5,extra='')=>P(d,'none','stroke="'+c+'" stroke-width="'+w+'" '+extra);
const G=(x,y,s,body,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+body+'</g>';
const pair=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
const star=(x,y,s,c)=>G(x,y,s,P('M0-8Q1-2 7 0Q1 2 0 8Q-1 2-7 0Q-1-2 0-8',c));
const heart=(x,y,s,c)=>G(x,y,s,P('M0 6C-16-3-4-10 0-4C4-10 16-3 0 6',c));
const petal=(x,y,s,c)=>G(x,y,s,Array.from({length:5},(_,i)=>E(0,-4,3,4.2,c,'transform="rotate('+i*72+')"')).join('')+C(0,0,2.7,'#dea04d'));
const pearl=(x,y,r,c='#ffdf98')=>C(x,y,r,shade(c,.18))+C(x-.2*r,y-.28*r,.75*r,c)+C(x-.35*r,y-.43*r,.26*r,'#fff6df');
const bow=(x,y,s,c,rot=0)=>G(x,y,s,pairBow(c)+pearl(0,0,4,c),rot);
const pairBow=c=>P('M0 0Q-18-19-17-4Q-20 11 0 3Q19 11 17-3Q19-18 0 0',c)+L('M-10-3L-2 1M9-3L2 1',shade(c,.33),1.4);
function bgMarks(pattern){
 const wc='#fff9e2',line='#fffaf047';
 switch(pattern){
 case 1:return Array.from({length:14},(_,i)=>L('M'+(-110+i*22)+' 200l110-200',line,9)).join('');
 case 2:return Array.from({length:64},(_,i)=>C(7+(i%8)*26+(Math.floor(i/8)%2)*11,11+Math.floor(i/8)*25,3.8,'#fff9ec99')).join('');
 case 3:return Array.from({length:9},(_,i)=>L('M0 '+i*25+'h200M'+i*25+' 0v200',line,10)).join('');
 case 4:return [[25,92],[34,56],[81,17],[167,70],[173,115],[33,143],[139,24],[165,48],[20,120]].map(([x,y],i)=>star(x,y,.6+i%3*.45,wc)).join('');
 case 5:return [[20,89],[39,52],[60,23],[165,65],[183,119],[23,132],[132,20],[159,37],[17,110],[166,151]].map(([x,y],i)=>petal(x,y,1+i%3*.35,'#fff9ecd9')).join('');
 case 6:return [G(20,88,1.3,'')].join('')+[[24,81],[163,50],[184,123],[34,138]].map(([x,y])=>G(x,y,1.3,P('M-35 7Q-34-4-22-5C-21-19-4-21 2-13C12-17 19-6 17-4Q32-4 34 7Z','#fffcf0ae'))).join('');
 case 7:return Array.from({length:20},(_,i)=>P('M100 100L94 -10H113Z','#fff2c6a9','transform="rotate('+i*18+' 100 100)"')).join('')+pair(star(23,105,1.7,'#fff')+star(37,54,1.1,'#fff'));
 default:return ''
 }
}
let serial=0;
function portrait(args,mood='idle'){
 const data=normal(args);
 const [,face,sc,hc,hue,eye,ir,br,lip,detail,g,hat,ear,outfit,primary,second,bg,pat,nose,clip,ac,beard,earType,teeth,lipColor,browColor,frameColor,jewelColor,pinColor,facialColor,texture,streak,outline,partner,eyeScale,flip,toothColor,markColor,spacing,volume,length,browHeight,mouthWidth,noseWidth,ends,jawWidth,tilt,mask,maskColor,piercing,pierceColor,sticker,stickerColor,sideMark,lockStyle,lockColor]=data;
 
 const k=hex(sc),h=hex(hue),ink=shade(h,.72),feature=blend(k,'#6f302d',.52),base=hex(primary),accent=hex(second),metal=hex(ac),gold=hex(jewelColor),pin=hex(pinColor),mark=hex(markColor),fh=facialColor===AUTO?h:hex(facialColor);
 let prefix='pv'+(++serial)+'_',defs='';
 const grad=(id,arr,kind='linearGradient',attr='x1="0%" x2="20%" y1="0%" y2="100%"')=>{
  defs+='<'+kind+' id="'+prefix+id+'" '+attr+'>'+arr.map(([t,c,alpha=1])=>'<stop offset="'+t+'%" stop-color="'+c+'" stop-opacity="'+alpha+'"/>').join('')+'</'+kind+'>';
  return 'url(#'+prefix+id+')'
 };
 const rad=(id,arr,pos='cx="46%" cy="35%" r="66%"')=>grad(id,arr,'radialGradient',pos);
 // Pómulos, mandíbula y sienes se ajustan por separado en cada silueta.
 const complexion=grad('skin',[[0,lite(k,.09)],[35,lite(k,.025)],[66,k],[100,shade(k,.13)]],'linearGradient','x1="10%" y1="15%" x2="95%" y2="65%"');
 const blush=rad('cheek',[[0,mark,.47],[100,mark,0]],'cx="50%" cy="50%" r="50%"');
 const ivory='#fffbf1',dim=shade(k,.23),sunk=blend(k,'#582b2e',.28),edgeInk=shade(k,.53);
 const opt=grad('cloth',[[0,lite(metal,.17)],[58,metal],[100,shade(metal,.2)]]);
 const headBase=[
 'M48 82C44 42 70 27 100 27C130 27 156 42 152 82L150 99Q147 121 131 135L113 148Q100 154 87 148L69 135Q53 121 50 99Z',
 'M46 80C46 45 63 27 100 27C137 27 154 45 154 80L153 103C152 127 125 146 108 147L92 147C75 146 48 127 47 103Z',
 'M45 77Q43 27 100 27Q157 27 155 77L151 102Q148 119 133 129L111 147Q100 154 89 147L67 129Q52 119 49 102Z',
 'M47 78Q41 28 100 28Q159 28 153 78L149 101L144 123L114 147L104 150L96 150L86 147L56 123L51 101Z',
 'M51 79C47 45 66 26 100 26C134 26 153 45 149 79L146 109Q144 132 121 146Q100 162 79 146Q56 132 54 109Z',
 'M45 81Q44 27 100 27Q156 27 155 81L156 100Q155 121 133 134L116 145Q100 152 84 145L67 134Q45 121 44 100Z',
 'M50 72C51 40 72 26 100 26C128 26 149 40 150 72L154 96L144 119L114 145Q100 156 86 145L56 119L46 96Z',
 'M45 76Q42 27 100 27Q158 27 155 76L152 112L150 124Q147 131 127 141L115 146L85 146L73 141Q53 131 50 124L48 112Z',
 // En los cuatro siguientes el ángulo mandibular se separa de la mejilla.
 'M46 74Q44 27 100 27Q156 27 154 74L155 96L152 112L150 129Q149 133 145 135L118 149L111 151L89 151L82 149L55 135Q51 133 50 129L48 112L45 96Z',
 'M48 75C46 39 69 26 100 26C131 26 154 39 152 75L153 91L149 106Q148 111 149 119Q149 123 143 127L127 139L115 145L107 147L93 147L85 145L73 139L57 127Q51 123 51 119Q52 111 51 106L47 91Z',
 'M50 72C45 42 73 27 100 27C127 27 155 42 150 72L151 96L145 110L142 130L117 151Q111 155 106 155L94 155Q89 155 83 151L58 130L55 110L49 96Z',
 'M45 77Q43 27 100 27Q157 27 155 77Q154 90 155 98Q155 104 150 115L143 127L118 144L110 149L90 149L82 144L57 127L50 115Q45 104 45 98Q46 90 45 77Z',
 'M48 79Q42 26 100 26Q158 26 152 79L155 95Q154 102 145 112Q139 118 136 124Q123 140 107 146Q100 149 93 146Q77 140 64 124Q61 118 55 112Q46 102 45 95Z',
 'M46 75C46 40 66 27 100 27C134 27 154 40 154 75Q159 92 159 103C159 128 134 139 116 143Q100 146 84 143C66 139 41 128 41 103Q41 92 46 75Z',
 'M43 77C41 45 63 26 100 26C137 26 159 45 157 77L149 102L138 122L111 147Q100 157 89 147L62 122L51 102Z',
 'M51 79C47 45 66 27 100 27C134 27 153 45 149 79Q149 91 151 105Q151 114 150 121Q147 137 130 144L119 150Q112 153 100 153Q88 153 81 150L70 144Q53 137 50 121Q49 114 49 105Q51 91 51 79Z'
 ][face];
 // El regulador ajusta solo la parte inferior del rostro. Las sienes,
 // el nacimiento del pelo y el anclaje de las orejas permanecen fijos.
 const head=jawWidth===2?headBase:headBase.replace(/(\d+) (\d+)/g,(match,x,y)=>{
   if(y<=94)return match;
   const amount=(jawWidth-2)*(y<126?(y-94)/32:1)*.059;
   return (Number(x)+(x-100)*amount).toFixed(2)+' '+y
 });
 const portraitLayer=piece=>'<g transform="translate(12 4) scale(.88 .90)">'+piece+'</g>';
 const shadowPlanes=P('M99 19H170V159H74L117 140L134 123L136 111L151 97L141 85L145 68L129 55Z',shade(k,.31),'opacity=".39"')
  +P('M39 59L52 76L54 96L65 107L59 115L74 136L41 124Z',shade(k,.31),'opacity=".36"')
  +P('M59 96L75 98L62 105L56 103ZM101 139L114 137L105 143H93Z',lite(k,.46),'opacity=".31"')
  +P('M123 101L143 97L139 105L130 108Z',lite(k,.35),'opacity=".18"');

 defs+='<clipPath id="'+prefix+'crop"><circle cx="100" cy="100" r="99"/></clipPath><clipPath id="'+prefix+'skinMask">'+P(head,'white')+'</clipPath>';
 const col=hex(bg);
 const bgfill=grad('paper',[[0,lite(col,.34)],[60,col],[100,shade(col,.09)]]);
 
 const stripes=streak===AUTO?undefined:hex(streak);
 // El cambio de textura modifica el volumen y el contorno además de los mechones.
 const hairstyle=i=>i<10?piqueRealHair(i,h,stripes):i<34?piqueHair(i-10,h,stripes):i<50?piqueWildHair(i-34,h,stripes):i<66?piqueRinglets(i-50,h,stripes):i<86?piqueShortcuts(i-66,h,stripes,k):i<100?piqueCoils(i-86,h,stripes,k):i<108?piqueSpecialHair(i-100,h,stripes,k):piqueCuts340(i-108,h,stripes,k);
 const isShort=i=>i>=66&&i<104||[6,10,11,12,17,18,22,27,29,30,32,34,35,38,40,43,108,116,118,122,128,132].includes(i);
 // La textura se pinta en la silueta del corte elegido y no equipa otro peinado.
 const chosen=hc;
 const locks=hairstyle(chosen),cropped=isShort(chosen);
 const widthScale=(cropped?[.975,.99,1,1.05,1.1]:[.937,.97,1,1.07,1.14])[volume];
 const rise=[.925,.97,1,1.059,1.11][volume];
 const stretch=(cropped?[.86,.94,1,1.065,1.12]:[.62,.82,1,1.15,1.31])[length];
 const dip=ends===AUTO?'':grad('dip',[[0,hex(ends),0],[cropped?42:49,hex(ends),.1],[100,hex(ends),.89]],'linearGradient','gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+(cropped?14:45)+'" y2="'+(cropped?68:155)+'"');
 function hairLayer(side){
  const piece=locks[side];if(!piece)return '';
  const id=prefix+side;
  let layer='<g id="'+id+'">'+piece+'</g>';
  if(texture||dip||lockStyle){
   let material='';
   if(texture){
    const lines=['','M3-2Q1 8 3 19M7-2Q5 8 7 19','M5 0C-3 6 13 10 5 16M14 0C6 6 22 10 14 16','M8 0C-6 10 14 15 13 7C12 3 3 5 8 16','M6 0C-3 0-1 10 5 9C10 8 11 2 6 3Q2 4 5 6M6 10V12','M0 0L6 6L12 0M0 7L6 13L12 7'][texture];
    const w=[0,10,18,15,10,12][texture],dy=[0,16,16,16,10,14][texture];
    defs+='<pattern id="'+id+'tx" patternUnits="userSpaceOnUse" width="'+w+'" height="'+dy+'">'+L(lines,shade(h,.8),1.6)+G(1.3,1.3,1,L(lines,lite(h,.83),1.1))+'</pattern>';
    material='<rect width="200" height="226" fill="url(#'+id+'tx)" opacity=".15"/>';
   }
   if(dip)material+='<rect width="200" height="226" fill="'+dip+'"/>';
   // Dos mechones de contraste, raíces, barridos o media melena. El recorte
   // utiliza la silueta de cada corte tanto delante como detrás de la cara.
   if(lockStyle){
    const c=hex(lockColor),v=lite(c,.48),b=shade(c,.52);
    const streak=(d,w)=>L(d,b,w+1,'opacity=".58"')+L(d,c,w,'opacity=".98"')+G(-1.6,0,1,L(d,v,1.3,'opacity=".62"'));
    const curl=texture===3||texture===4||[1,4,12,16,23,37,43,48,103,106,107,108,109,110,111,112,113,121,124].includes(chosen)||chosen>=50&&chosen<=65||chosen>=86&&chosen<=99;
    const wave='M97 17C86 33 73 19 70 35S45 47 54 62S39 81 49 95S36 114 47 129S37 146 51 166';
    const one=curl?streak(wave,6.8)+G(-7,-3,1,streak(wave,1.8)):streak('M99 18Q71 28 62 61C52 102 73 127 51 174',9);
    const ribbon=curl?G(-8,0,1,streak(wave,11)):streak('M81 13C86 42 39 55 54 92S42 137 52 159',13);
    const lines=['',one,'<g transform="translate(200 0) scale(-1 1)">'+one+'</g>',pair(one),
     curl?pair(one+G(-22,0,1,streak(wave,3))):pair(streak('M91 22C84 52 60 48 69 84S45 125 64 160',6)+streak('M76 17C35 44 31 68 45 93S39 138 33 164',4)),
     ribbon+(curl?G(-26,0,1,streak(wave,4)):streak('M61 3Q44 35 33 55T30 166',5)),
     P('M100-8Q114 25 100 48T97 122V222H240V-8Z',c,'opacity=".84"')+L('M100-8Q114 25 100 48T97 122V222',v,2.4),
     pair(streak('M97 5Q126 35 96 62Q72 88 93 131',6)+streak('M71 4Q93 35 62 66T57 134',7)+streak('M50 0Q73 35 38 63T30 150',4))][lockStyle];
    material+='<g opacity=".84" style="mix-blend-mode:screen">'+lines+'</g><g opacity=".58">'+lines+'</g>';
   }
   layer+='<mask id="'+id+'m" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="226"><use href="#'+id+'"/></mask><g mask="url(#'+id+'m)">'+material+'</g>';
  }
  if(lockStyle)layer='<g style="isolation:isolate">'+layer+'</g>';
  // Al alargar la melena, la raya y el flequillo siguen anclados al rostro.
  if(!cropped&&length!==2){
   defs+='<clipPath id="'+id+'up"><rect x="-32" y="-35" width="265" height="124.4"/></clipPath><clipPath id="'+id+'down"><rect x="-32" y="89" width="265" height="156"/></clipPath>';
   layer='<g id="'+id+'art">'+layer+'</g>';
   defs+='<g>'+layer+'</g>';
   layer='<use href="#'+id+'art" clip-path="url(#'+id+'up)"/><use href="#'+id+'art" clip-path="url(#'+id+'down)" transform="translate(0 '+(89*(1-stretch))+') scale(1 '+stretch+')"/>';
  }
  const stretchY=cropped?stretch:1;
  return '<g transform="translate(100 69) scale('+(flip?-widthScale:widthScale)+' '+rise+') translate(-100 -69) translate(0 '+(28*(1-stretchY))+') scale(1 '+stretchY+')">'+layer+'</g>';
 }

 // La boca de cada pieza indica dónde vuelve a salir el pelo, en las
 // coordenadas del cráneo. Diademas, auriculares y bandas abiertas dejan la coronilla libre.
 const brim={
  1:[57,60,44],2:[53,56,41],3:[51,51,38],4:[56,57,38],
  6:[57,55,48],8:[61,54,49],9:[57,63,38],12:[55,52,36],
  13:[58,60,39],15:[56,53,39],16:[59,58,43],17:[52,55,36],
  18:[56,53,39],22:[59,48,36],23:[62,54,41],25:[54,57,36],
  27:[65,70,6],29:[60,51,41],32:[60,58,40],33:[58,58,42],
  34:[56,55,39],35:[56,55,37],36:[57,56,39],37:[56,55,32],38:[53,56,44],39:[53,58,44],
  40:[56,58,39],41:[56,60,40],42:[56,58,39],43:[56,57,37],45:[53,53,41],46:[56,58,43],47:[53,56,41],48:[55,56,38],49:[55,55,41],50:[55,55,37]
 }[hat];
 const fluffy=[1,4,12,16,23,37,38,43,45,48,50,51,52,53,54,55,56,57,58,59,61,62,63,65,103,106,107,109,110,111,112,113,114,115,118,120,121,123,124,126,132,133,134,135].includes(chosen)||chosen>=86&&chosen<=99;
 const fullness=Math.max(0,Math.min(1,(fluffy ? .63 : cropped ? .06 : .32)+(volume-2)*.185));
 const broad=[6,8,12,23,25].includes(hat),helmet=hat===27;
 const sizeX=helmet?1:1+fullness*(brim ? (broad ? .12 : .205) : .105)+(jawWidth-2)*.012;
 const sizeY=helmet?1:1+fullness*(brim ? .058 : .052);
 const fit='translate(100 63) scale('+sizeX+' '+sizeY+') translate(-100 -63)';
 if(brim){
  const [radius,y,top]=brim,x=100-radius;
  const edge=helmet?'M-60 151Q20 137 22 107C16 39 48 10 100 10S184 39 178 107Q180 137 260 151':
   'M-60 130C-2 108 '+(x-12)+' '+(y+4)+' '+x+' '+y+'Q100 '+top+' '+(200-x)+' '+y+
   'C'+(212-x)+' '+(y+4)+' 202 108 260 130';
  defs+='<clipPath id="'+prefix+'hatFit"><path transform="'+fit+'" d="'+edge+'V320H-60Z"/></clipPath>';
 }
 const tuck=layer=>!layer||!brim?layer:'<g clip-path="url(#'+prefix+'hatFit)">'+layer+'</g>';
 const back=tuck(hairLayer('back'));
 let front=hairLayer('front');
 // Los mechones largos caen a los lados del bordado al apoyarse en los hombros.
 if(outfit>=12&&!cropped&&front){
  const lock=prefix+'shoulders';
  defs+='<g id="'+lock+'">'+front+'</g>';
  const drape=(suffix,x,y,width,height,skew)=>{
   const mask=lock+suffix;
   defs+='<clipPath id="'+mask+'"><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"/></clipPath>';
   return '<use href="#'+lock+'" clip-path="url(#'+mask+')" transform="matrix(1 0 '+skew+' 1 '+(-132*skew)+' 0)"/>';
  };
  front=drape('upper',-64,-52,328,185.6,0)+drape('left',-64,132,164,146,-.17)+drape('right',100,132,164,146,.17);
 }
 front=tuck(front);
 const neck=P('M80 107L79 140Q79 146 67 150L100 176L133 150Q121 146 121 140L120 107Z',grad('neck',[[0,shade(k,.51)],[60,shade(k,.14)],[100,k]]))
  +P('M80 119L120 117V139L96 153L79 141Z',shade(k,.43),'opacity=".6"');
 const tailor=outfit>=80?((i,b,a)=>piqueTrends(i-80,b,a)):outfit>=56?((i,b,a)=>piqueFashion340(i-56,b,a)):outfit>=52?((i,b,a)=>piqueCostume(i-52,b,a)):outfit>=44?((i,b,a)=>piqueSpecialCloth(i-44,b,a)):outfit<12?piqueOutfit:outfit<24?piqueStreet:outfit<32?piqueUniforms:piqueCollections;
 const upper=data[61]?'':tailor(outfit,base,accent),hood=data[61]?'':piqueOutfit.hoodBack(outfit,base,accent);
 const [ex,ey,ew,eh]=[[47,93,9,15],[47,93,7,11],[46,94,12,13],[45,93,13,17],[47,94,9,18],[42,92,13,15],[45,92,11,16],[45,92,11,15]][earType];
 let ears=pair((earType>=6?P(earType===6?'M54 91Q36 89 21 70Q23 105 48 110Z':'M52 90Q22 65 14 84Q31 87 28 96L47 109Z',k,'stroke="'+dim+'" stroke-width="1.5"')+L('M45 99L30 86',shade(k,.32),2):'')+
  '<g transform="translate('+ex+' '+ey+') scale('+(ew/10)+' '+(eh/15)+')">'+
  P('M7-10Q-3-20-10-12C-14-6-8 5-6 10Q-4 17 2 15L8 10Z',blend(k,'#ad534a',.14),'stroke="'+dim+'" stroke-width="1.2"')+
  P('M3-6Q-8-16-8-5L-5 5Q-2 2-1 8L4 6Z',shade(k,.28))+L('M-7-6Q-5-10-2-7L1-2L-3 1',k,2.2)+'</g>');
 const irisColor=grad('iris',[[0,shade(hex(ir),.69)],[65,hex(ir)],[100,lite(hex(ir),.15)]]);
 const happy=mood==='hit'||mood==='win',reflect=mood==='miss';
 const eyeInk='#28202a',browInk=browColor===AUTO?blend(h,'#2c1f26',.22):hex(browColor);
 // Las coordenadas de cada párpado van de la sien al lagrimal. El iris queda bajo el párpado.
 const lids=[
  ['M-12-1Q-2-10 11 1','Q-2 8-12-1','M-12-1Q-3-13 11 1Q-1-6-12-1Z'],
  ['M-13-3Q0-8 12 2','Q-3 7-13-3','M-14-4Q1-10 12 2Q2-5-14-4'],
  ['M-12-1C-5-10 6-9 12 1','C5 8-6 8-12-1','M-13-1C-7-12 6-11 12 1C3-7-5-6-13-1'],
  ['M-12-2Q1-10 11 1','Q-2 9-12-2','M-17-7Q-12-3-9-5Q3-11 11 1Q0-6-11 0Z'],
  ['M-12-2Q3-5 11 0','Q1 8-12-2','M-13-3Q2-7 11 0Q1-2-13-1Z'],
  ['M-13-2C-7-5 5-5 12 1','L7 3Q-6 6-13-2','M-14-2Q-8-7 4-5L12 1Q0-5-13-1Z'],
  ['M-13-1Q-1-4 12 0','Q1 8-13-1','M-14-2Q-4-6 12 0Q0-3-13 0Z'],
  ['M-12 0Q1-10 12-2','Q2 6-7 4Z','M-13 1Q-1-12 12-2Q0-8-13 1Z'],
  ['M-13-4Q-4-3 1-4Q8-4 12 1','Q-8 9-13-4','M-16-6Q-10-4 1-6Q9-6 12 1Q8-4 2-3Q-10-1-16-6Z'],
  ['M-13 0L-8-4Q1-5 6-3L11 1','Q-6 6-13 0','M-14 1L-9-5Q3-7 7-3L11 1Q1-5-8-3Z'],
  ['M-12-2C-5-11 9-8 11 0','C7 8-9 5-12-2','M-16-6Q-12-3-7-7C1-11 10-7 11 0C11-5-3-9-12 0Z'],
  ['M-14-2Q3-6 11 2','Q-1 5-14-2','M-15-3Q2-8 11 2Q3-4-13-1Z'],
  ['M-11 1Q-2-11 11 0','Q-2 11-11 1','M-12 1Q-3-15 11 0Q0-9-12 1Z']
 ];
 const brows=[
 'M-16 0Q-10-6 0-5L11-3L11 .5Q2-2-6-2Z',
 'M-15-1L-7-4L12-3L11 1L-7-1Z',
 'M-16 2L-9-5Q-2-7 11-2L11 1Q1-2-8-2Z',
 'M-16 0L-10-5L11-5L12 0L8 1L-7-1Z',
 'M-15 0Q-8-6 11-3L11-1Q-7-4-15 0Z',
 'M-16-1Q-11-8-2-7L11-5L10-2Q-8-6-16-1Z',
 'M-16-3L-9-6L12-1L12 3L-9-3Z',
 'M-15-1L-8-5L9-4L11 0L-7-2Z',
 'M-17 1L-10-5L5-6L11-5L13-6L12 0L9 1L-8-1Z',
 'M-17-1Q-14-7-6-6L11-3L13 2L8 2L-9-2Z',
 'M-17 2Q-14-4-7-6L7-6L13-4L13 1L-7-1L-12 0Z',
 'M-17 0L-11-6L-7-6L-5-1L-10-2ZM-4-6L12-3L13 2L-2-1Z',
 'M-17 1L-13-4L-6-7L5-5L11-6L13-4V1L-5-2L-12-1Z',
 'M-16 0L-10-4L10-6L13-5L12-1L-8-1Z',
 'M-17 1Q-11-8-5-7L8-4L12-2V1Q0-3-6-4L-11-3Z',
 'M-15 2L-12-4Q-7-8-3-7L9-4L12-1L13 2Q4-1-8-3Z'
 ];
 const expression=eye>=12?gestures[gestureIndex(data)]:null;
 const gaze=expression?expression[0]:eye;
 function drawEye(side){
  const closed=gaze===5||gaze===6&&side===-1||gaze===9||gaze===11&&side===1;
  const type=eye>=12?eye-7:eye===8?2:eye===10?1:eye===11?3:eye>4?0:eye;
  const [upper,lower,line]=lids[type];
  const size=[.8,.91,1,1.08,1.16][eyeScale],browLift=(browHeight-2)*-1.6+((br===7||expression?.[1]===7)&&side<0?-4:0)+(reflect?(side<0?-2.8:1):happy?-1.5:gaze===8?-1.3:gaze===10&&side===1?-2:.12);
  const hairs=br>=8&&br!==14?L('M7-1l-1-2M9 0l-1-3M11-1l-1-2',lite(browInk,.32),.62,'opacity=".65"'):'';
  const brow='<g transform="translate(0 '+(-12+browLift)+')">'+P(brows[br],browInk,'stroke="'+shade(browInk,.33)+'" stroke-width=".48"')+hairs+'</g>';
  let drawing;
  if(closed)drawing=gaze===9?L('M-12 1Q-1-9 10 1',eyeInk,3.3)+(eye<12||eye===17?L('M-13 0L-16-3M-9-2L-10-5',eyeInk,1.7):'')+L('M-9 5Q-4 8 0 6',sunk,1.1):P(gaze===6||gaze===11?'M-13-3Q-2 4 11 0Q-1 7-13-3':'M-12 1Q-1-7 11 1Q-2-2-12 3',eyeInk)+L('M-8 5Q-4 7 0 6',sunk,.85);
  else{
   const mask=prefix+(side<0?'eyeL':'eyeR');
   const d=upper+lower+'Z',u=gaze===7?-side*3.1:gaze===10?side*3.7:.45,v=reflect?1:gaze===8?-.2:0;
   defs+='<clipPath id="'+mask+'">'+P(d,'#fff')+'</clipPath>';
   const crease=eye<12?'M-10-6Q-2-10 6-6':[
    'M-11-6Q-1-10 9-4','M-11-4Q-2-7 8-4','M-11-4Q-1-11 9-6','',
    'M-10-6L-4-8L6-6','M-11-6Q-1-11 7-7','','M-9-6Q-3-11 7-7'][eye-12];
   const r=eye<12?5.25:[4.55,4.48,4.9,5.25,4.5,5.54,4.62,5.45][eye-12];
   drawing=P('M-14-1Q-4-13 12-6L14 3Q9-1 0-1Z',sunk,'opacity=".57"')
    +(crease?L(crease,edgeInk,eye<12?.72:1,'opacity=".55"'):'')
    +P(d,'#fffcf4')
    +'<g clip-path="url(#'+mask+')">'+C(u,v,r,irisColor,'stroke="'+eyeInk+'" stroke-width=".92"')+C(u,v,r*.54,'#211b25')
    +P(upper+'L10 3Q0-4-12 1Z','#30212e36')+C(u+side*2,v-(eye<12?1.65:1.04),eye<12?1.34:1,'#fffdf4')+C(u-side*1.7,v+1.6,.59,'#ffffffcd')+'</g>'
    +P(line,eyeInk)+L(upper,eyeInk,.93)
    +L(eye===14?'M-11 1L-7 4L-3 4':eye===18?'M-10 1Q-6 3-2 3':'M-11 0Q-6 5-1 5',edgeInk,eye<12?.7:.95,'opacity=".78"')
    +([12,14,16].includes(eye)?L('M-9 6Q-3 9 2 7',sunk,1.15,'opacity=".66"'):'')
    +(eye===3||eye===17?P('M-9-4L-13-8L-11-3M-6-5L-8-9L-8-4',eyeInk):'');
  }
  const blink='<g class="pva-blink">'+drawing+'</g>';
  return '<g transform="translate('+(100+side*(20.3+1.55*spacing))+' 88) scale('+(-side)+' 1)">'+brow+
   '<g transform="rotate('+((tilt-2)*4)+') scale('+size+' '+(size*(happy?.91:gaze===8?1.18:gaze===10?.93:1.075))+')">'+blink+'</g></g>';
 }
 // Volumen de la nariz mediante el puente, el plano inferior y las aletas.
 const [bridge,nw,tip,slant]=[[13,7.3,111,0],[11,8.2,110,1],[22,7.8,113,0],[14,9.3,112,1],[13,11.3,111,0],[17,8,111,0],[23,7.5,114,-1],[14,7.4,109,2],
  [24,8.6,112,-1],[26,7.8,113,1],[17,11.8,111,0],[12,7.2,110,1],[18,10,110,-1],[13,9,109,2]][nose];
 const noseSide=shade(k,.29),nostril=shade(k,.64);
 const nosePath=[
 'M1 0L7 1L2 4H-1L-7 1L-4 .2Z','M-8 1Q-1-2 8 1Q3 6-2 5Z',
 'M-8 0L2-1L8 1L2 4H-2Z','M-8 0Q0-2 8 0Q3 6 0 5Q-6 5-8 0',
 'M-9 1Q0-1 9 1L4 4Q0 5-4 4Z','M-8 0L3 0L8 1L1 4Z','M-8 0L3-1L8 0L3 5H-1Z','M-8 1L0-2L8 1L1 5Z',
 'M-8 0L-3-1L5-2L8 2L5 3L2 5H-2L-5 2Z','M-8 0L-3 0L1-2L7 0L5 2L-1 5Z',
 'M-9 0Q-7-3-4 0Q0-3 4 0Q7-3 9 0Q6 4 3 3Q0 6-3 3Q-7 4-9 0Z',
 'M-7 0Q0-2 7 0L2 4H-2Z','M-9-1Q1-1 9-1L6 3H-4Z',
 'M-8 0Q0-5 8 0Q5 3 2 4H-2Z'
 ][nose];
 const ridge=nose<8?'':[
  'M1-23L3-11L7-2L8 0M-6-4L-8-1',
  'M2-24L3-12L6-9L5-5L8-1',
  'M-5-4Q-9-4-9-.5M6-4Q10-4 9 0',
  'M2-10L4-6L3-4M-5-2L-6 0',
  'M2-14L2-9L6-3L9-1M-7-3Q-9-1-8 1',
  'M-6-1Q-9 0-7 2M6-1Q9 0 7 2'
 ][nose-8];
 const noseArt='<g transform="translate(100 '+tip+') scale('+(nw/8*(.8+.1*noseWidth))+' 1)">'+
  P('M2 -'+bridge+'Q'+(3+slant)+' -8 6 -3L8 1L0 3L2 0Z',sunk,'opacity=".72"')+
  P(nosePath,noseSide,'opacity=".8"')+P('M-3-3L-1-8L1-2L-3 0Z',lite(k,.36),'opacity=".75"')+
  L('M-7-.4Q-7 2-4 2M4 2Q7 2 7 0',nostril,1.35)+L('M-1 4L1 4',edgeInk,.88)+
  (nose===6?L('M3-16L3-10L7-2',edgeInk,1.15):nose===2?L('M3-16L5-4',edgeInk,.85):'')+
  (ridge?L(ridge,edgeInk,1.3,'opacity=".71"')+L('M-3 -4L0 -5',lite(k,.5),1.85):'')+
  (nose===5?C(-6,-5,1.2,edgeInk)+C(-1,-6,.8,edgeInk)+C(5,-4,1,edgeInk):'')+'</g>';

 const rouge=hex(lipColor),lipInk=shade(rouge,.61),enamel=hex(toothColor);
 const smile=mood==='win'?13:mood==='hit'?11:reflect?3:lip;
 function mouth(){
  const [width,up,down,peak,bow]=[
    [1,2.7,3.8,1.3,1],[1,.95,2.2,.6,.8],[1,4,4.2,2.4,1.7],[1.04,4.6,6.1,1.4,1],
    [.86,4.4,5.6,.6,.2],[1.18,2,3.8,.7,1],[.78,2.9,3.8,1,1.6],[1,1.65,5.6,.5,.5],
    [1.05,1,1.6,.3,.2],[1.16,1.28,2.4,.4,.5],[1.02,3,4.35,.2,.3],[.95,1.4,4.2,1.6,.85]
  ][outline];
  const [l,r,arch,open,sw]=[[-2,-2,.6,0,1],[0,0,.1,0,.93],[-3,-3,1,7,1.09],[1.45,.75,-.4,0,.89],[.2,-4,.8,0,1.02],[-2,-2,1,5,1.09],[0,0,.1,1,.98],[1,1,-2,8,.49],[-1,-3,1,5,1],[-.4,-.4,-.7,3,.53],
  [-3.6,-4.3,1.4,0,1.07],[-4.5,-4.5,1.14,5.7,1.11],[-1,-5.7,1.1,4,1.06],[-4.9,-4.9,1.6,8.6,1.17],
  [-3,-4.6,1.2,6.2,1.09],[-2.2,-4.8,1,0,1.12],
  [-2.4,-1.7,-.15,0,1.09],[-3.9,.05,.68,0,1.03],[-2.5,-2.5,.4,3.8,1.12],[-.65,-.65,-.4,0,1.07]][smile];
  const gap=teeth?Math.max(open,5):open,a=gap?-.95:0;
  let upper='M-16 '+l+' Q-10 '+(a-1)+' -5 '+(a-up-peak)+' Q-3 '+(a-up-peak-.7)+' 0 '+(a-up+bow-.4)+' Q3 '+(a-up-peak-.7)+' 5 '+(a-up-peak)+' Q11 '+(a-1)+' 16 '+r;
  const seam='M-16 '+l+' Q-8 '+arch+' -3 '+a+' Q0 '+(a+.8)+' 3 '+a+' Q9 '+arch+' 16 '+r;
  const low=' Q8 '+(gap+down+1.6)+' 0 '+(gap+down)+' Q-9 '+(gap+down+1.6)+' -16 '+l+'Z';
  let art=P(upper+low,blend(rouge,k,outline?.2:.42))+P(upper+' Q9 '+arch+' 3 '+a+' Q0 '+(a+.8)+' -3 '+a+' Q-8 '+arch+' -16 '+l,blend(rouge,lipInk,.24),'opacity=".82"');
  if(smile>=10){
   const bend='M-16 '+l+' Q-6 '+(arch+2.7)+' 4 '+(arch+.6)+' Q10 '+(arch+.4)+' 16 '+r;
   const lower='Q8 '+(gap+down+1)+' 0 '+(gap+down)+' Q-10 '+(gap+down+.6)+' -16 '+l+'Z';
   art=P(upper+' '+lower,blend(rouge,k,.31))+P(upper+' Q10 '+(arch+.4)+' 4 '+(arch+.6)+' Q-6 '+(arch+2.7)+' -16 '+l,blend(rouge,lipInk,.24),'opacity=".78"');
  }
  if(outline>=8){
   // La tinta para labios finos se funde con la piel sin imponer brillo.
   const pigment=blend(rouge,k,[.64,.52,.36,.38][outline-8]);
   art=P(upper+low,pigment)+P(upper+' Q9 '+arch+' 3 '+a+' Q0 '+(a+.8)+' -3 '+a+' Q-8 '+arch+' -16 '+l,shade(pigment,.25));
  }
  if(gap){
   const outlinePath=seam+' Q9 '+(gap+1.2)+' 0 '+gap+' Q-9 '+(gap+1.2)+' -16 '+l+'Z';
   defs+='<clipPath id="'+prefix+'teeth">'+P(outlinePath,'white')+'</clipPath>';
   const row=P('M-16-5H16V2Q0 5-16 2Z',enamel);
   const sets=['',row,row+P('M-.99-3H.99V5H-.99Z','#502736'),
    row+P('M-5-3H5V4.4H-5Z',enamel)+L('M0 0V4','#963e4440',.7),
    P('M-16-4H16V1H11L9 6L6 1H-6L-9 6L-11 1H-16Z',enamel),
    row+L('M-13 .7Q0 2.6 13 .7','#738294',.82)+[-10,-6,-2,2,6,10].map(x=>C(x,1.9-.009*x*x,1.12,'#8a9bac')).join(''),
    row+P('M2-3L6-2V4H2Z','#502736'),
    [-12,-8,-4,0,4,8,12].map(x=>E(x,.1,2.1,4.4-.012*x*x,enamel)).join('')];
   art+=P(outlinePath,'#552836')+'<g clip-path="url(#'+prefix+'teeth)">'+(smile===7&&!teeth?'':sets[teeth||1])+(smile===2||smile===7||smile===13?E(0,8,8,3,rouge):'')+'</g>';
   if(smile===8||smile===14)art+=P('M1 4L9 3Q10 10 5 10Q1 10 1 4',rouge)+L('M5 4v2',lipInk,.75)
  }
  art+=L(seam,outline>=8?shade(blend(k,rouge,.4),.67):lipInk,1.23)+L('M-6 '+(gap+down+2.6)+'q6 1 12 0',sunk,.86,'opacity=".68"');
  if(smile>=10){
   art+=L('M-16.6 '+(l+1)+'l.8-1.6M16 '+(r-.4)+'l.8 1.6',shade(k,.46),1.3);
   if(outline<8)art+=L('M-4 '+(gap+down-1.3)+'q4 1.1 8 0',lite(rouge,.76),1.1,'opacity=".65"');
  }
  return '<g transform="translate(100 126) scale('+(sw*width*(.84+.08*mouthWidth))+' 1)">'+art+'</g>';
 }

 const freckles=pair([[64,109],[71,112],[78,108],[86,109],[92,105],[82,113],[69,107]].map(([x,y],i)=>C(x,y,.8+.32*(i%3),mark,'opacity=".72"')).join(''));
 const detailMarks=['',freckles,C(132,110,1.95,mark),'',G(100,106,1,'<rect x="-9" y="-3.6" width="18" height="7.2" fill="'+lite(mark,.5)+'" rx="2"/><path stroke="#b48b72" d="M-5-3v6M5-3v6"/>',-6),star(131,109,.9,lite(mark,.45))+star(139,106,.55,lite(mark,.45)),pair(heart(68,110,.78,mark)),freckles,pair(L('M60 108l-3 5m8-5-3 5m8-5-3 5',mark,1.3)),pair(E(64,108,4,1.7,lite(mark,.7)))][detail];

 const contour='M39 85L53 96L55 108L70 126Q82 137 100 139Q118 137 130 126L145 108L147 96L161 85V158H39Z';
 const bristles=beard===6?pair([[49,105],[51,109],[54,113],[51,116],[55,119],[58,117],[58,124],[61,120],[62,125],[65,129],[67,125],[69,131],[72,135],[76,133],[78,137],[82,139],[85,137],[85,142],[90,141],[96,141],[93,144],[88,146],[97,146],[94,149],[99,149]].map(([x,y])=>L('M'+x+' '+y+'l1 1.5',fh,.9,'opacity=".65"')).join('')):'';
 const facial=['',
  P('M44 97L56 109L78 132L88 137L100 138L112 137L122 132L144 109L156 97V157H44Z',fh,'opacity=".32"'),
  P('M100 119C92 114 87 121 79 125Q91 125 100 121Q109 125 121 125C113 121 108 114 100 119',fh),
  P('M89 137Q100 140 111 137L109 157H91Z',fh),
  P('M45 87L53 100L63 116L78 128L84 119Q88 114 100 116Q113 114 117 120L122 128L137 116L147 100L155 87V157H45ZM81 126Q99 115 119 126Q113 143 100 139Q87 143 81 126',fh,'fill-rule="evenodd"'),
  L('M85 123Q94 118 99 120M101 120Q108 118 115 123',fh,2.4),
  P(contour,fh,'opacity=".14"')+bristles,
  pair(P('M40 77L54 82L53 100L51 106L50 104L48 109L47 106L39 108Z',fh)+L('M53 93L52 104',lite(fh,.31),1)),
  pair(P('M82 122Q89 116 99 118L99 120Q94 119 82 122',fh,'opacity=".61"')+L('M86 120L84 122M88 119L87 121M92 118L91 120M95 118L94 119',fh,.86,'opacity=".55"')),
  pair(P('M100 119Q94 116 88 118L79 124Q77 126 80 125L91 122L99 121Z',fh))+P('M93 138Q100 140 107 138L105 143L100 145L95 143Z',fh),
  P(contour,fh)+pair(P('M80 124Q86 116 98 118L99 121L94 121L88 122Z',fh)+L('M61 123L68 131M72 133L78 138M84 139L87 141',lite(fh,.24),1.3)),
  P('M41 88L55 95L56 107Q58 115 78 132L84 123L91 119L100 120L109 119L116 123L122 132Q142 115 144 107L145 95L159 88V159H41ZM84 127Q100 117 116 127L114 133Q100 142 86 133Z',fh,'fill-rule="evenodd"')+
   pair(P('M99 118Q91 115 81 121L78 126L89 122L99 121Z',fh)+L('M55 114L60 121M65 124L68 129M78 135L82 140M94 141L95 146',lite(fh,.23),1.15))
 ][beard];
 const tint=(detail===3||detail===7?pair(E(65,105,19,10,blush)):'')+
   (smile>=10&&smile<=15||happy?pair(E(69,105,15,7,rad('warm',[[0,blend(k,'#e76564',.57),.48],[100,k,0]],'cx="50%" cy="50%" r="50%"'))):'');
 // Puntos de luz y planos de la barbilla independientes del color de piel.
 const plane=face<8?'':[
  'M43 98L62 116L64 130L85 147L43 137ZM89 142L99 140L111 142L100 146Z',
  'M42 96L64 108L56 119L79 140L47 126ZM95 139Q100 142 105 139L100 144Z',
  'M44 97L70 109L62 115L66 130L88 150L49 141ZM86 141L112 139L104 144L93 144Z',
  'M43 96L56 105L70 106L58 113L76 136L47 123ZM89 139L111 139L106 141H94Z',
  'M53 102L76 105L61 110L77 128L45 117Z',
  'M42 104Q56 129 82 140L52 135Z',
  'M45 93L65 108L58 111L81 138L41 118Z',
  'M44 92L63 109L60 118L72 137L91 151L48 137ZM96 141L100 139L104 141L100 144Z'
 ][face-8];
 const [cheek,chin]=plane.split('ZM');
 const sculpt=plane?pair(P(cheek+(chin?'Z':''),shade(k,.46),'opacity=".21"'))+
   (chin?P('M'+chin,shade(k,.36),'opacity=".32"'):'')+
   L('M92 137Q100 135 108 137',lite(k,.46),1.6,'opacity=".32"'):'';
 const faceCore=P(head,complexion,'stroke="'+shade(k,.46)+'" stroke-width="1.25"')+'<g clip-path="url(#'+prefix+'skinMask)">'+shadowPlanes+sculpt+tint+facial+'</g>';
 const features=faceCore+
  drawEye(-1)+drawEye(1)+noseArt+mouth()+detailMarks+
  piqueDetails340.sticker(sticker,hex(stickerColor),sideMark)+
  piqueDetails340.piercing(piercing,hex(pierceColor),{tip,nw,noseWidth,browHeight,spacing,mouthWidth,lip:smile})+
  piqueDetails340.mask(mask,hex(maskColor));
 const earrings=['',pearl(45,106,4,lite(gold,.45)),L('M44 104a7 9 0 1 0 6 2',gold,2.7),pearl(45,106,2,gold)+P('M47 109C40 117 45 121 49 120C39 125 34 111 47 109',gold),pearl(45,105,2,gold)+star(45,114,.96,gold),pearl(45,105,2.3,gold)+P('M45 108L50 115L45 121L40 115Z',gold),L('M45 105L41 115M45 105L49 116','#707644',1.5)+pearl(41,115,3.6,gold)+pearl(49,116,3.6,lite(gold,.13)),heart(45,109,.95,gold),star(45,110,.85,gold),petal(45,108,.8,lite(gold,.45))][ear]||'';
 const pinAt=G(ex-45,ey+eh-109,1,earrings);
 let jewellery=ear>=19?piqueExtras.earrings(ear,gold,ex,ey+eh-3):ear===18?piquePokeWear.earrings(gold,ex,ey+eh-3):ear>=10?piqueDetails340.earrings(ear,gold,ex,ey+eh-3):ear===8?pinAt+pearl(200-ex,ey+eh-3,3.6,gold):pair(pinAt);
 let frames='';
 if(g>=23)frames=piqueExtras.glasses(g,hex(frameColor));
 else if(g>=13)frames=piqueDetails340.glasses(g,hex(frameColor));
 else if(g>=10)frames=piqueFunnyGlasses(g-10,hex(frameColor));
 else if(g){
  const frame=hex(frameColor),shadeFrame=shade(frame,.18),lw=g===6?1.3:g===7?3.2:2.35;
  const lens=[null,'M57 94A18.2 17.8 0 1 0 93.4 94A18.2 17.8 0 1 0 57 94','M58 84Q58 79 65 79H87Q94 79 94 85L92 102Q92 109 85 109H66Q59 109 58 102Z','M55 94A20 13.5 0 1 0 95 94A20 13.5 0 1 0 55 94','M53 80Q72 78 90 85Q98 90 90 103C83 113 63 110 60 100Z','M55 92Q56 74 87 81C102 86 89 106 75 110Q53 112 55 92','M56 94A19.2 17 0 1 0 94.4 94A19.2 17 0 1 0 56 94','M54 83Q75 79 94 85L91 100C84 112 60 111 57 100Z','M55 85Q73 83 94 85L91 102Q74 107 58 102Z','M56 87L65 79H84L94 87V101L86 109H64L56 101Z'][g];
  frames=pair(L('M47 87L59 88',shadeFrame,lw)+P(lens,g===7?'#303043f5':'#e5f6ff18','stroke="'+frame+'" stroke-width="'+lw+'"')+L('M64 91l4-5m1 4 2-2','#ffffff86',1.5))+L('M94 91Q100 87 106 91',frame,lw)+(g===5?L('M86 82Q100 80 114 82',frame,lw-1):'')
 }

 if(frames)frames='<g transform="translate(0 -5)">'+frames+'</g>';
 const hem=shade(metal,.24),shine=lite(metal,.28),brass='#d5a74e';
 let cap=hat>=47?piqueHatStyles(hat,metal):hat===46?piquePokeWear.cap(metal,sizeX,sizeY):hat>=34?piqueHeadwear340(hat,metal):hat>=20?piqueSpecialCap(hat-20,metal):hat>=12?piqueCaps(hat,metal):'';
 switch(hat){
 case 1:cap=pearl(100,16,12,metal)+P('M43 62C44 1 156 1 157 62Z',opt)+P('M39 54Q100 36 161 54L161 71Q100 55 39 71Z',metal,'stroke="'+hem+'" stroke-width="1"')+Array.from({length:20},(_,i)=>G(43+i*6,49+.0023*(i*6-57)**2,1,L('M0 0v12',shine,2))).join('')+P('M124 50l17 3-2 12-17-3Z',ivory)+heart(132,57,.58,metal);break;
 case 2:cap=P('M44 65C43 5 149 1 156 57Q103 46 44 65',opt)+L('M94 21Q70 30 73 58M95 21Q120 28 122 53',hem,1.3)+E(94,21,6,3,metal)+P('M44 64Q99 42 155 56Q184 69 151 68Q97 59 44 67',hem)+L('M48 64Q104 47 157 60',shine,2)+star(96,38,1.33,ivory);break;
 case 3:cap=L('M95 32Q97 21 91 19',hem,5)+P('M47 58C15 51 59 19 95 26C138 21 188 42 151 60Q95 48 47 58',opt)+L('M49 58Q101 49 150 60',hem,7)+L('M54 43Q66 33 83 33',shine,2.4)+pearl(134,49,5);break;
 case 4:cap=P('M53 53L64 25Q96 17 135 25L147 54Z',opt)+P('M54 45Q100 38 146 45L165 68Q100 58 35 68Z',opt)+L('M43 62Q100 54 157 62M49 55Q100 47 151 55',shine,1.8)+petal(100,35,1,ivory);break;
 case 5:cap=L('M38 81C41 12 157 12 162 81',hem,11)+L('M37 78C41 9 157 9 163 78',metal,8)+petal(144,48,1.7,ivory)+petal(130,39,1,shine);break;
 case 6:cap=P('M52 55L89 9Q94 4 120 22L113 26L149 56Z',opt)+P('M60 46Q100 36 138 46L148 57H52Z',brass)+E(100,57,67,10,hem)+E(100,54,67,9,metal)+star(94,29,1.3,ivory)+star(108,35,.6,ivory);break;
 case 7:cap=bow(101,39,2.2,metal,-6);break;
 case 8:cap=E(100,55,77,13,'#c9975b')+E(100,52,77,13,'#eec78a')+P('M52 51L63 27Q100 19 136 27L148 51Q110 58 52 51','#eac080')+L('M61 35Q95 29 138 35M58 42Q99 35 142 42','#c9925766',1.8)+L('M57 47Q99 52 144 47',metal,9)+bow(131,48,.85,metal,12);break;
 case 9:cap=P('M36 73Q101 49 164 73C151 4 53 4 36 73',opt)+pair(petal(72,46,.8,ivory)+C(54,58,2,shine))+bow(148,52,1.15,metal,40)+petal(100,38,.85,ivory);break;
 case 10:cap=L('M27 92C27-2 173-2 173 92',hem,10)+L('M24 89C24-5 176-5 176 89',metal,5)+pair(E(35,97,15,24,hem)+E(31,96,12,21,opt)+E(30,94,8,16,shine)+star(30,93,.83,ivory));break;
 case 11:cap=P('M59 60L48 25L76 40L100 13L123 40L152 25L141 60Q105 52 59 60','#eabc66','stroke="#c28937" stroke-width="2"')+pair(pearl(49,25,5.4)+pearl(70,49,3.8,ivory))+pearl(100,14,5.6)+L('M61 59Q100 53 139 59',brass,7)+L('M61 57Q100 51 139 57','#ffeca2',2)+P('M100 28L111 39L100 51L89 39Z',opt,'stroke="#fff2b0" stroke-width="2"');break;
 }

 if(cap)cap='<g transform="'+fit+'">'+cap+'</g>';
 const clipArt=['',L('M46 69L64 57',shade(pin,.28),7)+L('M46 68L64 56',lite(pin,.14),4),L('M43 69L60 57M48 74L65 62',pin,3.9),petal(53,61,1.6,pin),star(54,58,1.75,pin)+star(69,53,.76,pin),heart(53,60,1.46,pin),pair(L('M44 68L62 57',pin,6)+star(55,61,.64,lite(pin,.3))),pair(petal(48,66,1.13,lite(pin,.3))+petal(61,56,.82,lite(pin,.3))),G(55,59,1,P('M0 5Q-20-6-4-16Q5-5 0 5M0 5Q3-15 18-10Q15 6 0 5',pin)+pearl(0,5,4,pin)),bow(55,58,1.1,pin,-31)][clip];


 // Un único retrato para el selector, la sala, el historial y el podio.
 const dress=data[61];
 const under=[1,2,3,4,11].includes(dress)?hex(data[63]):k;
 const shirt=dress?P('M80 140L120 140Q164 151 177 166L155 214H45L23 166Q36 151 80 140Z',under)+
  piqueDresses(dress,hex(data[62]),hex(data[63])):upper;
 const figure=portraitLayer(back)+hood+neck+shirt+
  portraitLayer(ears+tuck(features)+front+jewellery+frames+clipArt+cap)+
  (partner?piquePartner(partner,happy,ear):'');
 const style=['idle','enter','still','miss','hit','win'].includes(mood)?mood:'still';
 return '<svg class="pva pva-'+style+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 200 200" stroke-linecap="round" stroke-linejoin="round" style="--pva-delay:-'+((face*31)%89)/19+'s"><defs>'+defs+'</defs><g clip-path="url(#'+prefix+'crop)">'+C(100,100,99,bgfill)+bgMarks(pat)+'<g class="pva-figure">'+figure+'</g>'+'</g>'+C(100,100,98.5,'none','stroke="#352b3917" stroke-width="1"')+'</svg>'
}

window.avatarHTML=portrait;
window.avatarLabels=labels;
window.PiqueLooks={presets:palettes,features:featureSets,normal,colors,labels,hex,rgb,max,AUTO,express,gestureIndex};
})();
