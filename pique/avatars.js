/* PIQUE • Retratos por capas. El marcador 101 diferencia el guardarropa nuevo. */
(()=>{
'use strict';
const pigments = arr=>arr.split(' ').map(row=>'#'+row);
const skin=pigments('ffe4d1 f8d6bf f9c8ac ebb894 e9b298 d99b75 c88d69 b87853 a4664c 8c553d 714233 543327'),
 hair=pigments('27222b 3f2a26 624135 85604a aa7b55 c49a69 e3bc82 ebd7b5 a45034 793941 60495c 888094 b3aaa3 d79898 8699ae 5e8682'),
 iris=pigments('332529 583d31 875334 a67a42 837645 5a785f 497778 506b87 8a9baa 775c7f'),
 fabric=pigments('f7efdb d5bf9e b27a55 bb6253 944757 d58d91 eabf70 94aa88 36675e 284a42 87acbc 4f7196 324264 9383a9 604c68 41393b'),
 paper=pigments('f4e8d5 ebd3bd e8bda2 e6c3bd f2d5d9 dac4d1 eedbaf d9d7af bed1bd a5c4ba 92acb2 bfd9e6 a5bad6 c8c7e0 c7b7da d6cec2');
const clothNames='Marfil|Arena|Avellana|Teja|Vino|Rosa té|Miel|Salvia|Eucalipto|Abeto|Bruma|Denim|Marino|Malva|Ciruela|Carbón'.split('|');
const labels=[[],['Ovalada','Redonda','Corazón','Angular','Alargada','Mejillas','Diamante','Cuadrada'],
 Array.from({length:12},(_,i)=>'Tono '+(i+1)),
 ['Largo liso','Semirrecogido','Seis twists','Dos twists','Bob rizado','Mullet ondulado','Degradado','Coleta larga','Extralargo','Ondas al centro',...piqueHairLabels,...piqueWildNames],
 'Tinta|Café|Castaño|Nogal|Caramelo|Rubio oscuro|Miel|Trigo|Cobre|Caoba|Berenjena|Ceniza|Plata|Rosa viejo|Azul humo|Verde mar'.split('|'),
 ['Natural','Almendrados','Grandes','Con pestañas','Relajados','Sonrientes','Guiño','Mirada lateral'],
 ['Negro','Café','Castaño','Miel','Avellana','Verde','Petróleo','Azul','Gris','Violeta'],
 ['Suaves','Rectas','Arqueadas','Pobladas','Finísimas','Alzadas','Decididas','Asimétricas'],
 ['Sonrisa','Serena','Risa','Curiosa','Media sonrisa','Dientes','Labios','Asombro','Pícara','Silbido'],
 ['Natural','Pecas','Lunar','Rubor','Tiritas','Estrellitas','Corazones','Pecas y rubor','Rayas','Luz'],
 ['Sin gafas','Redondas','Cuadradas','Ovaladas','De gato','Aviador','Montura fina','De sol','Rectangulares','Retro'],
 ['Sin gorro','Gorro de lana','Gorra','Boina','Sombrero de pescador','Diadema','Sombrero de mago','Lazo','Sombrero de paja','Pañuelo','Auriculares','Corona'],
 ['Sin pendientes','Perlas','Aros','Lunas','Estrellas','Cristal','Cerezas','Corazón','Asimétricos','Flor'],
 ['Camiseta','Sudadera','Varsity','Jersey','Polo','Peto','Gabardina','Marinera','Blazer','Cuello bobo','Vaquera','Capa real'],
 clothNames,clothNames,['Vainilla','Avena','Melocotón','Arcilla','Rosa','Brezo','Limón','Pistacho','Té verde','Menta','Lago','Cielo','Aciano','Lavanda','Lila','Piedra'],
 ['Liso','Rayas','Puntos','Cuadros','Chispas','Flores','Nubes','Supernova'],
 ['Sutil','Botón','Recta','Redonda','Ancha','Pecas','Aguileña','Respingona'],
 ['Sin detalle','Pinza','Horquillas','Flor','Estrella','Corazón','Dos pinzas','Margaritas','Hojas','Lacito'],
 clothNames,['Sin barba','Sombra','Bigote','Perilla','Barba','Bigote fino'],
 ['Clásicas','Pequeñas','Redondas','Grandes','Alargadas','Separadas','De elfo','De hada'],
 ['Según el gesto','Rectos','Separados','Paletas','Colmillos','Ortodoncia','Mellados','Redondos'],
 [],[],[],[],[],[],
 ['Del peinado','Liso','Ondulado','Rizado','Afro','Trenzado'],[],
 ['Naturales','Finos','Arco de Cupido','Carnosos','Redondeados','Anchos','Pequeños','Labio inferior'],
 ['Sin compañía','Pollito','Lunita','Gotita','Nube','Abejita','Chispa','Plántula','Bola de polvo','Planeta','Burbujita','Miniovni'],
 ['Pequeños','Medianos','Normales','Grandes','Muy grandes'],['Original','En espejo'],[],[],['Juntos','Próximos','Normal','Separados','Muy separados']];

const colors={2:skin,4:hair,6:iris,14:fabric,15:fabric,16:paper,20:fabric,24:pigments('bb645a e49882 9d494b b77867 bc8382 824648 c49082 a66053 ce7378 8f4e62 734741 764041'),25:hair,26:fabric,27:fabric,28:fabric,29:hair,31:hair,36:pigments('fffaf1 fff3ce ece2d2 ffffff fdeee1 e9d2ac d9b978 c9cae2'),37:fabric};
const AUTO=16777216,hex=n=>'#'+n.toString(16).padStart(6,'0'),rgb=s=>parseInt(s.slice(1),16);
const max=[101,7,16777215,49,16777215,7,16777215,7,9,9,9,11,9,11,16777215,16777215,16777215,7,7,9,16777215,5,7,7,16777215,16777216,16777215,16777215,16777215,16777216,5,16777216,7,11,4,1,16777215,16777215,4];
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
 const b=[101,...a,i%5,0,rgb(colors[24][i%6]),AUTO,rgb('#44343d'),rgb('#dba855'),rgb(fabric[a[19]]),AUTO,0,AUTO,0,0,2,0,rgb('#fffaf1'),rgb('#be705b'),2];
 b[3]=cuts[i];b[4]=rgb(i===0?'#281b1a':i===1||i===4?'#19171c':hair[tones[i]]);
 b[2]=rgb(skin[skins[i]]);b[6]=rgb(iris[b[6]]);
 for(let j of [14,15,16,20])b[j]=rgb(colors[j][b[j]]);
 if(i<10){b[11]=b[19]=b[10]=0;b[17]=[0,4,0,2,1,0,0,6,0,1][i];b[5]=[3,0,2,3,1,0,0,3,0,2][i];b[8]=[0,2,0,4,1,0,2,0,2,0][i];b[18]=[1,0,4,5,2,0,1,3,0,4][i];b[9]=i===3?1:0}
 if(i===17)b[2]=rgb('#b9dcce');
 if(i===21)b[2]=rgb('#c1bce9');
 return b
});
function normal(a){
 if(!Array.isArray(a))a=[0];
 if(a[0]===101&&a.length===max.length)return max.map((m,i)=>!i?101:Number.isInteger(a[i])&&a[i]>=0&&a[i]<=m?a[i]:0);
 if(a[0]===100&&a.length===22){
  const b=palettes[a[1]%24].slice();
  for(let i of [5,7,8,9,10,11,12,13,17,18,19,21])b[i]=a[i];
  for(let i of [6,14,15,16,20])b[i]=rgb(colors[i][a[i]]);
  b[33]=a[2];b[28]=b[26]=b[20];return normal(b)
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
 const [,face,sc,hc,hue,eye,ir,br,lip,detail,g,hat,ear,outfit,primary,second,bg,pat,nose,clip,ac,beard,earType,teeth,lipColor,browColor,frameColor,jewelColor,pinColor,facialColor,texture,streak,outline,companion,eyeScale,flip,toothColor,markColor,spacing]=data;
 
 const k=hex(sc),h=hex(hue),ink=shade(h,.72),feature=blend(k,'#6f302d',.52),base=hex(primary),accent=hex(second),metal=hex(ac),gold=hex(jewelColor),pin=hex(pinColor),mark=hex(markColor),fh=facialColor===AUTO?h:hex(facialColor);
 let prefix='pv'+(++serial)+'_',defs='';
 const grad=(id,arr,kind='linearGradient',attr='x1="0%" x2="20%" y1="0%" y2="100%"')=>{
  defs+='<'+kind+' id="'+prefix+id+'" '+attr+'>'+arr.map(([t,c,alpha=1])=>'<stop offset="'+t+'%" stop-color="'+c+'" stop-opacity="'+alpha+'"/>').join('')+'</'+kind+'>';
  return 'url(#'+prefix+id+')'
 };
 const rad=(id,arr,pos='cx="46%" cy="35%" r="66%"')=>grad(id,arr,'radialGradient',pos);
 const complexion=rad('skin',[[0,lite(k,.16)],[66,k],[92,blend(k,'#8e3841',.14)],[100,shade(k,.19)]]);
 const blush=rad('cheek',[[0,mark,detail===3||detail===7?.64:.32],[100,'#d75653',0]],'cx="50%" cy="50%" r="50%"');
 const ivory='#fffbf1';
 const dim=shade(k,.21);
 const opt=grad('cloth',[[0,lite(metal,.17)],[58,metal],[100,shade(metal,.2)]]);
 const head=[
 'M46 83C46 48 65 28 100 28C135 28 154 48 154 83V98C154 124 128 141 100 141C72 141 46 124 46 98Z',
 'M46 85C45 47 64 28 100 28C136 28 155 47 154 85C166 132 127 143 100 143C73 143 34 132 46 85',
 'M45 85C42 49 67 28 100 28C133 28 158 49 155 85C154 110 139 126 116 138Q100 149 84 138C61 126 46 110 45 85',
 'M46 82C46 49 64 28 100 28C136 28 154 49 154 82L153 110Q152 126 125 139Q100 146 75 139Q48 126 47 110Z',
 'M48 80C48 46 66 28 100 28C134 28 152 46 152 80L150 102C148 126 126 148 100 148C74 148 52 126 50 102Z',
 'M46 83C46 48 65 28 100 28C135 28 154 48 154 83C154 99 170 114 143 131C125 144 75 144 57 131C30 114 46 99 46 83'
, 'M46 81C46 39 69 28 100 28Q154 28 154 81L157 99L137 123Q111 145 100 145Q89 145 63 123L43 99Z',
 'M45 77Q45 28 100 28Q155 28 155 77L153 110Q153 140 123 140L77 140Q47 140 47 110Z'
 ][face];
 defs+='<clipPath id="'+prefix+'crop"><circle cx="100" cy="100" r="99"/></clipPath><clipPath id="'+prefix+'skinMask">'+P(head,'white')+'</clipPath>';
 const col=hex(bg);
 const bgfill=grad('paper',[[0,lite(col,.34)],[60,col],[100,shade(col,.09)]]);
 
 const stripes=streak===AUTO?undefined:hex(streak);
 // El cambio de textura modifica el volumen y el contorno además de los mechones.
 const hairstyle=i=>i<10?piqueRealHair(i,h,stripes):i<34?piqueHair(i-10,h,stripes):piqueWildHair(i-34,h,stripes);
 const short=[6,10,11,12,17,18,22,27,29,30,32].includes(hc),mid=[4,5,13,16,31,33].includes(hc);
 const ties=[7,15,21,24,28,36,41,44,49].includes(hc);
 const variants=short?[hc,6,32,12,16,30]:mid?[hc,13,4,1,16,30]:ties?[hc,7,28,1,41,47]:[hc,0,9,23,2,19];
 const chosen=texture===0||hc>=34&&!ties?hc:variants[texture];
 const locks=hairstyle(chosen);
 if(texture===4&&!short&&!ties&&hc<34){
  const curl=hairstyle(16);
  locks.back=curl.back+locks.back;
  locks.front=curl.front+(mid?'':locks.front);
 }
 
 function hairLayer(side){
  const piece=locks[side];if(!piece)return '';
  let layer=piece;
  if(texture){
   const lines=['','M3-2Q1 8 3 19M7-2Q5 8 7 19','M5 0C-3 6 13 10 5 16M14 0C6 6 22 10 14 16','M8 0C-6 10 14 15 13 7C12 3 3 5 8 16','M6 0C-3 0-1 10 5 9C10 8 11 2 6 3Q2 4 5 6M6 10V12','M0 0L6 6L12 0M0 7L6 13L12 7'][texture];
   const id=prefix+side,w=[0,10,18,15,10,12][texture],dy=[0,16,16,16,10,14][texture];
   defs+='<pattern id="'+id+'tx" patternUnits="userSpaceOnUse" width="'+w+'" height="'+dy+'">'+L(lines,shade(h,.8),1.6)+G(1.3,1.3,1,L(lines,lite(h,.83),1.1))+'</pattern>';
   layer='<g id="'+id+'">'+piece+'</g><mask id="'+id+'m" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><use href="#'+id+'"/></mask><rect width="200" height="200" fill="url(#'+id+'tx)" mask="url(#'+id+'m)" opacity=".19"/>';
  }
  return flip?'<g transform="translate(200 0) scale(-1 1)">'+layer+'</g>':layer;
 }
 const back=hairLayer('back'),front=hairLayer('front');
 let body=back+P('M82 124V151L71 165L100 178L129 165L118 151V124',grad('neck',[[0,shade(k,.4)],[45,shade(k,.25)],[90,k]]))+window.piqueOutfit(outfit,base,accent);

 const [ex,ey,ew,eh]=[[45,96,11,13],[46,96,8,9],[43,95,13,13],[42,96,15,17],[44,98,10,18],[39,94,15,13],[41,92,12,16],[42,93,13,15]][earType];
 let ears=pair((earType>=6?P(earType===6?'M54 91Q36 89 21 70Q23 105 48 110Z':'M52 90Q22 65 14 84Q31 87 28 96L47 109Z',k,'stroke="'+dim+'" stroke-width="1.5"')+L('M45 99L30 86',shade(k,.32),2):'')+E(ex,ey+1,ew,eh,dim)+E(ex,ey,ew,eh,k)+E(ex,ey,.62*ew,.65*eh,blend(k,'#b64746',.34))+L('M'+(ex-4)+' '+ey+'q1-6 7-4',shade(k,.23),1.7));
 const irisColor=grad('iris',[[0,shade(hex(ir),.72)],[73,hex(ir)],[100,lite(hex(ir),.31)]]);
 let expression=mood==='hit'||mood==='win'?5:mood==='miss'?4:eye;
 function drawEye(side){
  const closed=expression===5||expression===6&&side===-1;
  let shape='',brow='';
  if(closed)shape=L('M-9 1Q0-8 9 1','#422d32',3.3);
  else{
   const eyePath=expression===1?'M-12 0Q-1-15 11 0Q1 13-12 0':expression===4?'M-10-2Q0-6 10-2Q8 10-2 8Q-9 7-10-2':expression===2?'M-11 0C-11-15 11-16 11 0C11 13-11 13-11 0':'M-10 0C-9-12 9-12 10 0C9 11-9 11-10 0';
   const line=expression===1?'M-12 0Q-1-15 11 0':expression===4?'M-10-2Q0-6 10-2':expression===2?'M-11 0C-11-15 11-16 11 0':'M-10 0C-9-12 9-12 10 0';
   const u=expression===7?3:0,v=expression===4?1:0,r=expression===2?9:expression===4?6:expression===1?6.6:7.6;
   shape=P(eyePath,ivory)+C(u,v,r,irisColor)+C(u,v-.4,r*.66,'#291e28')+C(u-2.6,v-3.1,r*.27,'#fff')+C(u+2.6,v+2,r*.105,'#fff8ed')+L(line,'#402b32',expression===3?3.2:1.9);
   if(expression===3)shape+=G(0,0,1,L(side===1?'M8-5l4-4M10-2l5-3':'M-8-5l-4-4M-10-2l-5-3','#402b32',1.9))
  }
  const b=['M-10 1Q-3-3 8 0','M-9 0L9 0','M-10 1Q-3-6 8 0','M-10 1Q-2-2 8 0','M-9 1Q0-2 8 0','M-11-1Q-1-6 7-2','M-9-3L8 2','M-9 0Q-2-3 8 0'][br];
  brow='<g transform="translate(0 '+(-16+(br===7&&side===-1?-5:0))+') scale('+(-side)+' 1)">'+L(b,browColor===AUTO?h:hex(browColor),[3,3.6,2.8,5.6,1.7,3.1,4.1,3.2][br])+'</g>';
  return G(100+side*(20+2*spacing),94,1,brow+G(0,0,.8+eyeScale*.1,'<g class="pva-blink">'+shape+'</g>'))
 }
 const lineColor=shade(feature,.42);
 const noses=[L('M98 108Q100 110 103 108',feature,1.8),E(100,107,5.1,3.8,blend(k,feature,.57))+E(99,105.5,2,1,lite(k,.38)),L('M100 97L97 107Q98 109 103 108',feature,1.8),P('M94 107Q100 98 106 107Q100 114 94 107',blend(k,feature,.65))+E(99,104,2.5,1.2,lite(k,.41)),L('M94 107Q92 109 96 109M104 109Q108 109 106 107M98 109Q100 110 102 109',feature,1.9),L('M97 107Q100 110 103 107',feature,2)+C(95,102,1,feature)+C(101,100,1,feature)+C(105,103,1,feature),L('M98 97Q99 103 104 107Q101 111 96 109',feature,2.1),P('M93 107Q95 100 100 101Q106 100 107 107Q99 112 93 107',blend(k,feature,.55))+L('M95 108Q100 111 105 108',feature,1.8)+E(99,103,2,1,lite(k,.5))];
 

 const rouge=hex(lipColor),lipInk=shade(rouge,.58),enamel=hex(toothColor);
 const smile=mood==='win'||mood==='hit'?2:mood==='miss'?3:lip;
 const lips=[
 L('M92 119Q100 127 108 119',lipInk,2.65),
 L('M94 121Q100 123 106 121',lipInk,2.3),
 P('M89 118Q100 121 111 118C111 132 89 132 89 118',lipInk)+P('M94 126Q99 121 106 126Q100 131 94 126',rouge),
 L('M96 122Q101 119 105 122',lipInk,2.3),
 L('M93 121Q103 124 110 117',lipInk,2.6),
 P('M88 118Q100 121 112 118Q100 136 88 118',enamel,'stroke="'+lipInk+'" stroke-width="1.8"'),
 P('M89 120Q97 116 100 118Q103 116 111 120Q101 131 89 120',rouge)+L('M90 120Q100 123 110 120',lipInk,1.35),
 E(100,122,4.8,5.8,lipInk)+E(100,125,2.9,1.7,'#ee9487'),
 P('M90 119Q100 122 110 119Q108 128 100 126Q93 126 90 119',lipInk)+P('M100 123Q111 120 111 126C110 134 99 132 100 123',rouge),
 L('M97 118Q105 119 101 121Q106 124 97 125',lipInk,2.4)
 ];

 const lipShapes=['','M89 119Q100 117 111 119Q100 126 89 119','M88 119Q96 113 100 117Q104 113 112 119Q101 131 88 119','M87 119Q93 111 100 116Q109 111 113 119Q102 134 87 119','M90 120Q100 108 110 120Q100 133 90 120','M83 118Q99 115 117 118Q100 132 83 118','M93 120Q98 114 100 117Q104 114 107 120Q100 130 93 120','M89 118Q100 122 111 118C111 130 90 130 89 118'];
 const teethSet=['',P('M87 117H113Q100 135 87 117',enamel),pair(P('M88 118L98.5 118V125Q90 123 88 118',enamel)),pair(P('M93 118H99.6V126Q94 128 93 124',enamel)),pair(P('M89 117H96L92 126Z',enamel))+P('M96 117H104V120H96Z',enamel),P('M88 117H112Q100 136 88 117',enamel)+L('M91 120Q100 124 109 120','#647585',.9)+pair(C(94,121,1.3,'#677987')+C(98,121.8,1.2,'#90afbc')),P('M88 117H112Q107 124 105 123L104 119L100 120L99 125Q92 124 88 117',enamel),[93,98,103,108].map(x=>E(x,119,2.4,x===93||x===108?3.5:5,enamel)).join('')];
 function mouth(){
  let shape=outline?P(lipShapes[outline],rouge):'';
  if(teeth){
   const edge='M87 116Q100 118 113 116C111 131 89 131 87 116Z';
   defs+='<clipPath id="'+prefix+'teeth">'+P(edge,'white')+'</clipPath>';
   shape=P(edge,rouge,'stroke="'+rouge+'" stroke-width="'+[2,1,3,5,4,3,2,4][outline]+'"')+shape+P(edge,'#521e30')+'<g clip-path="url(#'+prefix+'teeth)">'+teethSet[teeth]+'</g>'+L(edge,lipInk,1.1);
   const angle=[0,0,0,6,-8,0,0,0,5,-4][smile],w=[1,.85,1.08,.72,.95,1.1,.9,.68,1,.65][smile];
   return '<g transform="translate(100 121) rotate('+angle+') scale('+w+' 1) translate(-100 -121)">'+shape+'</g>';
  }
  const w=[1,1,1,1,.82,1.38,.67,1][outline];
  return shape+'<g transform="translate(100 0) scale('+w+' 1) translate(-100 0)">'+(outline&&smile===6?L('M90 120Q100 123 110 120',lipInk,1.6):lips[smile])+'</g>';
 }
 const freckles=pair([[64,109],[71,112],[78,108],[86,109],[92,105],[82,113],[69,107]].map(([x,y],i)=>C(x,y,.8+.32*(i%3),mark,'opacity=".72"')).join(''));
 const detailMarks=['',freckles,C(132,110,1.95,mark),'',G(100,106,1,'<rect x="-9" y="-3.6" width="18" height="7.2" fill="'+lite(mark,.5)+'" rx="2"/><path stroke="#b48b72" d="M-5-3v6M5-3v6"/>',-6),star(131,109,.9,lite(mark,.45))+star(139,106,.55,lite(mark,.45)),pair(heart(68,110,.78,mark)),freckles,pair(L('M60 108l-3 5m8-5-3 5m8-5-3 5',mark,1.3)),pair(E(64,108,4,1.7,lite(mark,.7)))][detail];

 const facial=['',P('M48 102Q65 139 86 123Q100 138 114 123Q135 139 152 102V150H48Z',fh,'opacity=".25"'),P('M100 115Q93 109 84 121Q95 124 100 118Q105 124 116 121Q107 109 100 115',fh),P('M89 132Q100 136 111 132L109 148L91 148Z',fh),P('M46 91Q57 116 73 120Q80 125 89 111Q100 108 111 111Q120 125 127 120Q143 116 154 91V150H46ZM87 119Q100 113 113 119Q100 139 87 119',fh,'fill-rule="evenodd"'),L('M88 117Q95 113 99 115M101 115Q105 113 112 117',fh,2.7)][beard];
 let features=P(head,complexion)+'<g clip-path="url(#'+prefix+'skinMask)">'+pair(E(69,109,21,13,blush))+facial+'</g>'+drawEye(-1)+drawEye(1)+noses[nose]+mouth()+detailMarks;

 const earrings=['',pearl(45,106,4,lite(gold,.45)),L('M44 104a7 9 0 1 0 6 2',gold,2.7),pearl(45,106,2,gold)+P('M47 109C40 117 45 121 49 120C39 125 34 111 47 109',gold),pearl(45,105,2,gold)+star(45,114,.96,gold),pearl(45,105,2.3,gold)+P('M45 108L50 115L45 121L40 115Z',gold),L('M45 105L41 115M45 105L49 116','#707644',1.5)+pearl(41,115,3.6,gold)+pearl(49,116,3.6,lite(gold,.13)),heart(45,109,.95,gold),star(45,110,.85,gold),petal(45,108,.8,lite(gold,.45))][ear];
 let jewellery=ear===8?earrings+pearl(155,106,3.6):pair(earrings);
 let frames='';
 if(g){
  const frame=hex(frameColor),shadeFrame=shade(frame,.18),lw=g===6?1.7:g===7?3.8:3.1;
  const lens=[null,'M57 94A18.2 17.8 0 1 0 93.4 94A18.2 17.8 0 1 0 57 94','M58 84Q58 79 65 79H87Q94 79 94 85L92 102Q92 109 85 109H66Q59 109 58 102Z','M55 94A20 13.5 0 1 0 95 94A20 13.5 0 1 0 55 94','M53 80Q72 78 90 85Q98 90 90 103C83 113 63 110 60 100Z','M55 92Q56 74 87 81C102 86 89 106 75 110Q53 112 55 92','M56 94A19.2 17 0 1 0 94.4 94A19.2 17 0 1 0 56 94','M54 83Q75 79 94 85L91 100C84 112 60 111 57 100Z','M55 85Q73 83 94 85L91 102Q74 107 58 102Z','M56 87L65 79H84L94 87V101L86 109H64L56 101Z'][g];
  frames=pair(L('M47 87L59 88',shadeFrame,lw)+P(lens,g===7?'#303043f5':'#e5f6ff18','stroke="'+frame+'" stroke-width="'+lw+'"')+L('M64 91l4-5m1 4 2-2','#ffffff86',1.5))+L('M94 91Q100 87 106 91',frame,lw)+(g===5?L('M86 82Q100 80 114 82',frame,lw-1):'')
 }

 const hem=shade(metal,.24),shine=lite(metal,.28),brass='#d5a74e';
 let cap='';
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

 const clipArt=['',L('M46 69L64 57',shade(pin,.28),7)+L('M46 68L64 56',lite(pin,.14),4),L('M43 69L60 57M48 74L65 62',pin,3.9),petal(53,61,1.6,pin),star(54,58,1.75,pin)+star(69,53,.76,pin),heart(53,60,1.46,pin),pair(L('M44 68L62 57',pin,6)+star(55,61,.64,lite(pin,.3))),pair(petal(48,66,1.13,lite(pin,.3))+petal(61,56,.82,lite(pin,.3))),G(55,59,1,P('M0 5Q-20-6-4-16Q5-5 0 5M0 5Q3-15 18-10Q15 6 0 5',pin)+pearl(0,5,4,pin)),bow(55,58,1.1,pin,-31)][clip];

 let pal='';
 if(companion){
 const c=['','#ffda86','#ffdf9a','#74bdcc','#fffaf2','#f6c164','#ffcb73','#b5d58c','#524357','#c6a9dc','#cae6f4','#9dd2c6'][companion];
 const edge=shade(c,.18);
 const orb=C(0,0,17,edge)+C(0,-1,16,c)+E(-6,-9,4,2,'#ffffff8a');
 const form=['',L('M-3-15L-6-20M1-15L2-22',edge,3.5)+orb+P('M-3 3H3L0 7Z','#c27b3f'),
 P('M7-18C-26-17-19 20 1 17Q14 17 18 2Q7 7 3-2Q-1-12 7-18Z',c,'stroke="'+edge+'" stroke-width="1"'),
 P('M0-21C-52 29 52 29 0-21',c,'stroke="'+edge+'" stroke-width="1.5"')+E(-6,-5,2,3,'#ffffff99'),
 P('M-15 12C-30 9-25-8-14-6C-11-23 13-21 13-8C26-10 29 12 15 12Z',c,'stroke="'+edge+'" stroke-width="1"'),
 G(-10,-13,1,E(0,0,6,11,ivory),-35)+G(10,-13,1,E(0,0,6,11,ivory),35)+E(0,0,20,14,'#5d4140')+E(-2,-1,15,14,c)+L('M10-10Q18 0 10 10','#5d4140',3),
 P('M0-21L6-8L21-6L11 5L13 19L0 12L-14 19L-11 5L-21-6L-6-8Z',c,'stroke="'+edge+'" stroke-width="1.5"'),
 P('M0-11Q-20-16-13-24Q0-26 0-11M0-11Q0-29 17-22Q14-11 0-11','#629768')+orb,
 Array.from({length:12},(_,i)=>G(0,0,1,P('M-7-10Q3-34 7-10Z',c),30*i)).join('')+C(0,0,16,c),orb+L('M-16 0C-37 18 13 13 22-4Q23-8 16-8',ivory,3),
 orb+L('M-12 0Q-12-10-4-12',ivory,2.4)+star(13,-11,1,ivory),
 E(0,6,23,9,'#516079')+C(0,-2,14,c)+E(0,7,23,6,'#838eb1')+C(-13,7,2,ivory)+C(0,8,2,ivory)+C(13,7,2,ivory)][companion];
 const t=companion===8?ivory:ink;
 pal='<g class="pva-pal">'+G(158,145,.99,form+G(companion===2?-6:companion===5?-4:0,companion===11?-4:companion===2?3:0,companion===2?.76:1,C(-5,-1,2.1,t)+C(5,-1,2.1,t)+(companion===1?'':L('M-2 3Q0 5 2 3',t,1.4))))+'</g>'
 }
 const style=['idle','enter','still','miss','hit','win'].includes(mood)?mood:'still';
 return '<svg class="pva pva-'+style+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 200 200" stroke-linecap="round" stroke-linejoin="round" style="--pva-delay:-'+((face*31)%89)/19+'s"><defs>'+defs+'</defs><g clip-path="url(#'+prefix+'crop)">'+C(100,100,99,bgfill)+bgMarks(pat)+'<g class="pva-figure">'+body+ears+features+front+jewellery+frames+cap+clipArt+'</g>'+pal+'</g>'+C(100,100,98.5,'none','stroke="#352b3917" stroke-width="1"')+'</svg>'
}

window.avatarHTML=portrait;
window.avatarLabels=labels;
window.PiqueLooks={presets:palettes,normal,colors,labels,hex,rgb,max,AUTO};
})();
