/* Pique · El tinte se aplica dentro del peinado, antes de ajustar largo, raya y volumen.
   Los bucles y las trenzas se tiñen por piezas completas. Las melenas continuas
   usan una segunda pasada con los mismos contornos, luces y sombras del corte. */
;(()=>{
'use strict';
const names=['Sin mechones','Mechón lateral','Mechón del lado opuesto','Dos mechones','Mechas finas','Franja lateral','Mitad y mitad','Mechas anchas'];
const defs=/<defs>[\s\S]*?<\/defs>/g;
const path=d=>'<path d="'+d+'"/>';
// Índices locales de rizos, puntas y trenzas en orden de dibujo. Al sustituir
// la pieza en su posición original, siguen viéndose los bucles que pasan por delante.
function isolate(cut,xml){
 const parts=xml.replace(defs,'').split(/(?=<)/);
 const ranges=[];
 const waves=cut>=50&&cut<=65;
 for(let i=0;i<parts.length;i++){
  const t=parts[i];
  if(t.startsWith('<use ')){
   ranges.push([i,i]);
  }else if((cut!==50&&cut<108)&&t.startsWith('<g transform="translate(')&&t.includes('rotate(')){
   let end=i,depth=1;
   while(depth&&end+1<parts.length){
    const tag=parts[++end];
    if(tag.startsWith('<g '))depth++;
    if(tag==='</g>')depth--;
   }
   ranges.push([i,end]);i=end;
  }else if(waves&&t.includes('-w)"')&&t.includes('C')){
   // Una espiral se compone de contorno, sombra, brillo y un reflejo opcional.
   let end=i;
   while(end<i+2&&parts[end+1]?.startsWith('<path ')&&parts[end+1].includes('fill="#'))end++;
   if(parts[end+1]?.includes('stroke-width="1.4"'))end++;
   ranges.push([i,end]);i=end;
  }
 }
 return {parts,ranges};
}
// Piezas del lado izquierdo, del derecho y otras dos agrupaciones intercaladas.
// Cuando hay varias profundidades, las de la nuca llevan signo negativo.
const pieces={
 1:[[3,4,5,13],[17,18,19,27],[2,6,7,9,12,14],[16,20,21,23,26,28]],
 2:[[22],[25],[23,9,8],[26,19,18]],
 3:[[21],[22],[3,4,8,9],[13,14,18,19]],
 4:[[1],[4],[2,3],[5,6]],
 12:[[12,16],[14,18],[3,4,11],[7,8,15]],
 16:[[2,8],[6,11],[3,9,-3,-2],[5,10,-9,-8]],
 23:[[5,4,3],[12,11,10],[6,18,2,1],[13,21,9,8]],
 35:[[3],[5],[2,8],[6,9]],
 37:[[1],[2],[-1],[-2]],
 43:[[1,6],[4,7],[2,8],[3,11]],
 44:[[2,-2],[4,-4],[1,-1],[3,-3]],
 45:[[1],[2],[-1],[-2]],
 47:[[3,4,5],[10,11,12],[1,2,7],[8,9,14]],
 48:[[2,1,22],[11,10,23],[3,5,6,7],[12,14,15,16]],
 50:[[6],[9],[2,5],[4,8]],
 51:[[5],[6],[1],[3]],
 52:[[3,4],[13,14],[1,5,7],[11,15,17]],
 53:[[2],[4],[1,10],[3,11]],
 54:[[2],[4],[1,5],[3,6]],
 55:[[2],[4],[1,7],[3,8]],
 56:[[3,5],[8,10],[1,4,-3,-4],[6,9,-12,-13]],
 57:[[3,5],[8,10],[1,4,-3,-4],[6,9,-11,-12]],
 58:[[3],[1],[2,-1],[4]],
 59:[[2],[6],[1,9],[5,11]],
 60:[[1,7],[2,4],[3],[6]],
 61:[[7,3],[8,6],[2,9],[5,11]],
 62:[[5],[3],[2,4],[7]],
 63:[[2],[4],[1,6],[3,8]],
 64:[[1],[3],[2],[4]],
 65:[[1],[3],[2],[4]],
 86:[[7,13],[9,15],[1,6,12],[4,10,11]],
 87:[[7,11],[9,14],[2,12],[4,10,15]],
 88:[[7,12],[5,10],[8,13,15],[3,4,9]],
 90:[[10,19,29,30],[14,23,34,35],[1,9,18,28,21,31],[7,15,25,36,22,33]],
 91:[[7,16],[9,18],[2,6,12],[4,10,15]],
 92:[[6,10],[8,13],[1,5,14,-3,-5],[4,9,16,-8,-10]],
 93:[[6],[7],[3,8],[5,9]],
 94:[[1,9],[5,10],[2,4],[6,8]],
 95:[[3,13,25,36],[7,18,29,42],[1,11,23,34,26,38],[9,20,31,44,28,40]],
 96:[[8,13],[10,14],[1,5,12,-2,-3],[3,11,16,-9,-10]],
 97:[[6,9],[8],[1,5],[4,10]],
 98:[[8,15],[11,18],[2,7,14],[5,12,19]],
 99:[[5],[6],[1,4],[2,3]],
 100:[[10],[12],[2,3],[5,6]],
 102:[[1,6],[3],[2],[4]],
 103:[[9,15],[12,17],[2,3,14],[6,7,18]],
 105:[[2,4,6,8],[11,13,15,17],[1,3,5,7],[10,12,14,16]],
 106:[[8,7,6],[17,16,15],[1,3,4,19],[10,12,13,21]],
 108:[[10,15],[12,19],[2,3,14,16],[7,8,18,20]],
 109:[[21,26],[24,30],[2,14,13,11],[8,19,18,16]],
 111:[[7],[9,12],[1,2],[5,10]],
 112:[[13,20,21],[7,17],[3,14,19,22,23],[6,16]],
 113:[[52,53,54,56,57],[60,61,62,64,65],[33,41,46,51,55,10],[37,44,50,59,63,25]],
 118:[[5],[13],[4,11],[7,8]],
 120:[[2],[5],[9,-1,-2,-3],[10,-4,-5,-6]],
 121:[[2],[5],[10,11,-1,-2],[13,14,-4,-5]],
 124:[[2,7],[5,10],[8,12,-3,-4,-5],[9,14,-12,-13,-14]],
 132:[[19],[21],[7,17],[16,23]],
 133:[[7,17],[14],[3,15,-1],[12,13,-7]],
 134:[[3,8],[12,17],[1,6,-1],[10,15,-7]],
 135:[[4,29,-2],[9,31,-7],[2,30,-1],[7,32,-6]]
};
function recolour(cut,base,dye,selected,back){
 const a=isolate(cut,base),b=isolate(cut,dye);
 if(a.ranges.length!==b.ranges.length)return base;
 for(const n of selected){
  if((n<0)!==back)continue;
  const k=Math.abs(n)-1;
  if(!a.ranges[k])continue;
  const [start,end]=a.ranges[k],[first,last]=b.ranges[k];
  a.parts.fill('',start,end+1);
  a.parts[start]=b.parts.slice(first,last+1).join('');
 }
 return (base.match(defs)||[]).join('')+(dye.match(defs)||[]).join('')+a.parts.join('');
}
// Siluetas afiladas en el nacimiento y en las puntas. Cada familia tiene
// un recorrido principal y un recorrido secundario para las mechas anchas.
const middle='M98 23Q63 30 48 67Q71 46 83 40Q93 32 98 23ZM94 32Q84 47 64 58Q90 50 94 32Z';
const fringe='M89 18Q63 26 58 71L70 68Q69 33 89 18ZM89 22Q76 35 75 61Q80 34 89 22Z';
const thin='M88 18Q56 24 43 68Q53 32 88 18ZM82 30Q59 39 53 60Q60 44 82 30Z';
const flat='M95 22C49 25 36 58 41 102Q44 150 56 184L66 190Q50 136 50 92C44 54 62 33 95 22ZM96 25Q81 42 57 57Q86 46 96 25Z';
const silk='M87 19Q35 31 39 95Q41 147 36 216L46 216Q48 159 47 95Q42 36 87 19Z';
const wave='M96 21Q18 32 39 91C52 119 11 130 40 158Q53 170 47 185Q66 172 46 150C28 130 63 121 48 89Q28 44 96 21ZM90 33Q66 52 50 57Q84 50 90 33Z';
const short='M90 19Q60 21 55 54Q61 44 69 44Q67 38 90 19ZM90 24Q77 32 74 47Q79 34 90 24Z';
const shaved='M93 25Q63 28 51 59L62 55Q67 38 93 25ZM91 30Q73 35 69 50Q78 36 91 30Z';
const curtain='M99 23Q61 13 43 61Q57 40 77 39Q65 45 58 59Q82 51 99 23Z';
const sweep='M115 24Q101 54 48 61Q58 67 86 59Q106 53 115 24ZM100 26Q84 42 61 48Q90 45 100 26Z';
const side='M118 24Q149 30 151 66L143 55Q124 46 118 24ZM126 27Q147 34 155 56Q150 35 126 27Z';
const pompadour='M112 17Q58 2 43 54Q58 39 76 32Q59 42 56 50Q86 25 112 17Z';
const crests='M96 52L80 8L78 25L71 19Q78 46 96 52ZM79 53L54 25L66 47Z';
const round='M120 20C88 10 71 58 43 38C53 63 75 54 98 32Q110 22 120 20ZM92 37Q64 62 51 51Q68 66 92 37Z';
const length='M54 68Q31 111 42 168Q47 192 53 211Q52 163 50 156Q47 123 54 68Z';
const smallCurl='M51 48C31 71 59 91 44 116Q65 100 51 77Q46 62 61 48Z';
const twin='M42 35C14 52 35 135 56 170C23 141 11 57 42 35ZM36 47Q17 64 21 105Q22 63 36 47Z';
const bend='M54 76C63 95 49 116 38 125Q50 120 53 110Q45 141 30 142C62 143 65 96 54 76Z';
const bang2='M95 19Q80 28 81 72L88 72Q84 35 95 19ZM73 21Q45 42 48 70Q54 41 73 21Z';
const bow='M91 18Q62 28 59 66Q85 56 91 18ZM97 22Q82 32 80 66Q87 44 97 22Z';
const shortWave='M111 27C91 41 65 15 47 42Q55 34 78 43Q99 47 111 27ZM101 40C78 62 68 39 47 57C65 50 85 71 101 40Z';
const spikes='M52 50Q70 22 99 19Q76 27 68 53L66 46L55 60ZM100 24Q83 41 80 63Q90 48 100 24Z';
const angle='M79 24Q94 47 147 55Q129 38 79 24ZM89 38Q104 56 132 55Q103 49 89 38Z';
const flows={};
function use(cuts,left,right='',secondary=thin){for(const i of cuts)flows[i]=[left,right,secondary]}
use([0],flat,'','M81 22Q19 32 42 146Q27 41 81 22ZM53 104Q55 144 73 189L78 189Q58 143 53 104Z');
use([8],silk+middle,'','M80 21Q13 37 39 204L44 214Q20 42 80 21ZM53 97Q51 167 78 212L71 212Q54 165 53 97Z');
use([5],shortWave+bend,side+'M149 76Q181 118 161 134Q175 130 158 94Q167 140 145 146Q179 144 149 76Z');
use([6,29,71,72,83,115,128],fringe,'',bang2);
use([7],middle,side+'M154 45C177 84 134 147 163 195C120 142 175 84 154 45Z');
use([9,14],wave,'',middle+'M34 59Q22 74 37 104Q30 79 34 59ZM50 116Q30 140 58 164Q42 137 50 116Z');
use([11,28,69,79,80,81,101],sweep,side);
use([13,42,46,104,127,129],silk,'',fringe);
use([15,17,19,24,110,116],middle);
use([18,38,73,76],pompadour,'M98 14Q146 4 158 52Q137 30 119 35Q140 24 98 14ZM115 23Q150 20 154 44Q146 31 115 23Z','M52 56Q64 34 105 27Q83 36 52 56ZM84 42Q75 43 67 52Q92 39 106 36Z');
use([20],silk+middle,'',thin+length);
use([21,36,49],fringe+twin,'',bang2);
use([22,32,74],short+ 'M78 32Q74 55 55 63Q85 60 78 32Z');
use([25],middle+'M41 65Q23 106 54 135Q33 98 41 65ZM49 82Q40 108 52 120Q45 104 49 82Z');
use([26],'M93 20Q30 15 35 111H47Q42 34 93 20Z','',middle+length);
use([27,33,34,84],crests,'','M89 49L52 22L70 47ZM99 48L95 20L87 29Z');
use([30],'M98 18Q64 23 58 73L70 65Q72 31 98 18Z');
use([31,39],'M113 20Q42 12 35 77L25 184L37 171L47 76Q59 36 113 20Z','M125 27Q103 48 62 59Q100 65 127 36L151 64Q143 38 125 27Z','M85 28Q42 47 41 110L37 165L48 152L52 76Q54 59 85 28Z');
use([40,82],short,angle);
use([41],middle+'M60 62Q37 71 50 117Q59 112 54 85Q54 75 60 62Z');
use([66,67],shaved,'','M94 30Q79 34 71 52L80 49Q84 36 94 30ZM97 28Q87 37 86 47Q91 37 97 28Z');
use([68,75,122],spikes,'',short);
use([70,85,89],shortWave,side);
use([77],curtain);
use([78],'M129 31Q102 27 61 48Q86 43 93 42Q76 51 54 56Q102 54 129 31Z',side);
use([107],'M91 22Q28 35 47 82Q54 99 37 122Q19 138 54 180Q39 144 53 119Q70 100 56 78Q42 51 91 22Z');
use([114,130],bow+smallCurl,'',middle);
use([117],sweep+smallCurl,side+'M148 48C169 71 141 91 156 116Q135 100 149 77Q154 62 139 48Z');
use([119],'M139 31C99 8 98 54 40 61Q67 72 102 43Q122 28 139 31ZM50 66L47 125L58 128L54 64Z','M141 32Q127 56 101 72Q134 64 141 32ZM150 60L152 125L141 128L146 61Z',silk);
use([123,126],round,'M100 60Q141 12 152 53Q140 44 127 52Q115 60 100 60Z');
use([125],fringe+length,'',bang2);
use([131],bow+'M58 48C25 88 74 111 47 152Q72 129 58 94Q47 80 66 54Z','',silk);
function section(cut,mode){
 // La separación bicolor se ajusta al lado del flequillo.
 if(mode===6){
  const x=[4,11,28,39,69,78,79,80,81,85,101,117].includes(cut)?120:[40,82].includes(cut)?77:100;
  return path('M'+x+' -40V40Q'+x+' 57 100 78V245H244V-40Z');
 }
 const [a,b,c]=flows[cut]||[middle,'',thin];
 const mirror=d=>'<path transform="translate(200 0) scale(-1 1)" d="'+d+'"/>';
 const left=path(a),right=b?path(b):mirror(a),extra=path(c);
 return mode===1?left:mode===2?right:mode===3?left+right:mode===5?left+extra:left+extra+right+mirror(c);
}
function tint(hairstyle,cut,h,stripes,mode,dye,prefix){
 if(cut===10)return hairstyle(cut,h,stripes);
 // Los reflejos de la colección clásica también sustituían la luz general.
 // Conservar la luz original para limitar el color a las fibras seleccionadas.
 let natural;
 function highlights(colour){
  const locks=hairstyle(cut,h,colour);
  if(colour&&cut>10&&cut<34){
   const mainStop=/<stop offset="29%"[^>]*>/;
   natural=natural||hairstyle(cut,h).front.match(mainStop)?.[0];
   if(natural)locks.front=locks.front.replace(mainStop,natural);
  }
  return locks;
 }
 if(!mode)return highlights(stripes);
 if(mode===4&&!stripes)return highlights(dye);
 // Un poco del color de origen permanece en la fibra decolorada.
 const pigment='#'+[1,3,5].map(i=>Math.round(parseInt(dye.slice(i,i+2),16)*.87+
  parseInt(h.slice(i,i+2),16)*.13).toString(16).padStart(2,'0')).join('');
 // Si se eligen dos tonos de reflejos, se reparte uno a cada lado de la raya.
 const base=highlights(stripes),paint=mode===4?highlights(dye):hairstyle(cut,pigment);
 const sections=pieces[cut];
 if(sections&&mode!==6&&mode!==4){
  const [a,b,c,d]=sections;
  const selected=mode===1?a:mode===2?b:mode===3?[...a,...b]:mode===5?[...a,...c]:[...c,...d];
  return {front:recolour(cut,base.front,paint.front,selected,false),back:recolour(cut,base.back,paint.back,selected,true)};
 }
 const id=prefix+'dye';
 const clip='<defs><clipPath id="'+id+'">'+section(cut,mode===4?6:mode)+'</clipPath></defs>';
 const layer=key=>base[key]?base[key]+'<g clip-path="url(#'+id+')">'+paint[key]+'</g>':'';
 return {front:clip+layer('front'),back:layer('back')};
}
window.piqueMechones=Object.assign(tint,{names});
})();
