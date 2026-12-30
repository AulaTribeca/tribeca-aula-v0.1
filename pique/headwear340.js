/* Complementos coordinados de Pique. El ajuste a la copa se aplica en el retrato. */
;(()=>{
'use strict';
let seq=0;
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" stroke-dasharray="'+(dash||'none')+'"/>',
 E=(x,y,r,s,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'"/>',
 G=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
 pair=a=>a+G('translate(200 0) scale(-1 1)',a),
 row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),
 mix=(x,y,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-q)+parseInt(y.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join(''),
 night='#181929',cream='#fff0cc',white='#fffcf6',red='#b2384d',copper='#ab672f',sun='#efbd69';
const jewel=(x,y,r,c=sun)=>E(x,y+.9,r+.45,r+.45,night)+E(x,y,r,r,c)+E(x-.27*r,y-.32*r,.42*r,.36*r,cream);
function hats(i,col){
 let id='cap340_'+(++seq),defs='',s='';
 const grad=(k,colors)=>{
  defs+='<linearGradient id="'+id+k+'" x2="95%" y2="30%">'+colors.map((c,j)=>'<stop offset="'+100*j/(colors.length-1)+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return 'url(#'+id+k+')'
 };
 const D=mix(col,night,.44),dark=mix(col,night,.72),H=mix(col,white,.27),pale=mix(col,cream,.66),
 B=grad('cloth',[D,H,col,col,D]),gold=grad('g',[copper,sun,cream,sun,copper]),
 crown='M43 62C41 30 65 15 100 15S159 30 157 62Q105 41 43 62Z',
 brim='M41 62Q98 35 159 62',cord=(c=cream)=>L(brim,c,1.3,1,'2 2');
 const mark=(x,y,z)=>G('translate('+x+' '+y+') scale('+z+')',P('M0-12L2-3L11 0L2 2L0 12L-2 2L-11 0L-2-3Z',cream)+E(0,0,2,2,sun));
 const skull=(x,y,z)=>G('translate('+x+' '+y+') scale('+z+')',P('M-6 10V5Q-13 3-11-5Q-10-13 0-13Q10-13 11-5Q13 3 6 5V10Z',white)+E(-5,-2,3.8,3.2,night)+E(5,-2,3.8,3.2,night)+P('M0 0L-2 4H2Z',night)+L('M-2 7V11M2 7V11',night,1.3));
 switch(i){
 case 34: // Tricornio bordado y pluma.
  s=P('M44 60Q40 12 99 15T156 60Z',B)+L('M40 60Q100 43 160 60',red,12)+
   P('M119 46Q130 8 170 9L162 17L170 16Q166 27 147 31L151 33L135 37Z',cream)+L('M126 42Q139 24 164 13',copper,1.5)+
   P('M19 30Q46 45 74 31L100 16L126 31Q157 42 181 30L153 66Q101 51 46 66Z',dark)+
   P('M20 26Q47 42 74 27L100 12L126 27Q155 42 180 26L153 61Q101 47 47 61Z',B)+
   L('M25 31Q48 45 77 30L100 17L123 30Q152 45 175 31',gold,3.8)+L('M44 57Q100 43 156 57',sun,1.35,1,'3 2')+
   L('M82 34L116 48M84 48L118 34',white,3)+skull(100,38,.96)+pair(jewel(48,46,3.2));break;
 case 35: // Kabuto.
  s=pair(P('M47 48L21 82L58 70L66 48Z',B)+L('M34 68L58 60M28 75L55 67',gold,2.4))+
    P(crown,B)+pair(L('M94 15Q68 25 69 55',dark,4)+L('M85 17Q58 22 55 56',H,2))+
    L(brim,night,11)+L(brim,gold,2.8)+pair(P('M101 52Q64 56 41 9Q74 37 100 36Z',gold)+L('M96 48Q70 44 53 24',copper,1.7)+jewel(49,60,2.7))+
    P('M100 20L116 41L100 60L84 41Z',gold)+P('M100 26L110 41L100 54L90 41Z',red)+mark(100,40,.77);break;
 case 36:
  s=P(crown,B)+L(brim,dark,15)+L(brim,H,10)+L(brim,D,7)+
    pair(L('M53 51L78 37M54 38L76 48',cream,4)+E(55,51,3,3,cream)+E(55,38,3,3,cream))+
    skull(100,39,1.45)+pair(L('M47 60l3 5m5-8 3 5m5-8 3 5m5-8 3 5',cream,1.6));break;
 case 37:
  s=P('M38 61L72 30L98 7Q117 1 152 27L126 23L160 60Z',B)+P('M58 52L98 7L87 29Z',H,.7)+
    P('M53 43Q98 32 148 44L153 57H48Z',dark)+L('M53 45Q98 34 148 46',gold,2)+
    P('M17 67Q67 32 132 48Q161 57 183 49Q163 73 123 61Q67 48 17 67',B)+L('M17 67Q67 32 132 48Q161 57 183 49',gold,2)+
    P('M104 21C89 26 94 44 111 42Q93 53 86 37Q83 24 104 21',gold)+mark(111,31,.61)+mark(72,40,.38)+L('M150 27V39',sun,1.4)+mark(150,41,.52);break;
 case 38:case 39:{
  const body='M47 60Q21 61 24 44Q31 20 68 18Q118 7 158 36Q179 51 151 66Q100 48 47 60Z';
  s=L('M79 22Q82 16 75 12',D,6)+P(body,B)+L('M36 40Q56 19 95 21',H,3)+
    P('M30 50Q105 33 158 60L153 65Q102 51 49 62Z',D,.66)+L('M47 59Q99 47 151 65',dark,8);
  if(i===39){
   defs+='<clipPath id="'+id+'check">'+P(body,white)+'</clipPath>';
   s+='<g clip-path="url(#'+id+'check)">'+G('rotate(12 100 43)',row(8,n=>L('M'+(26+n*20)+' -5v100M5 '+(-5+n*17)+'H185',dark,8,.6)+L('M'+(29+n*20)+' -5v100M5 '+(-2+n*17)+'H185',cream,1.35,.86)))+'</g>'+jewel(132,49,6)+jewel(132,49,3,col);
  }else s+=L('M44 55Q94 41 153 60',H,1.35,.76)+P('M125 36Q138 40 136 52L144 42Q145 55 135 56Q121 51 125 36Z',gold)+jewel(134,53,2.4);
  break
 }
 case 40:case 41:case 42:{
  s=P(crown,B)+E(100,16,6.8,3.3,D)+pair(L('M99 17Q66 25 71 52',D,1.6)+L('M98 17Q64 25 69 52',H,1.1,.9,'2 2')+jewel(61,36,1.8,D));
  if(i===41){
   s=P('M49 55Q8 62 25 70L60 66Z',dark)+s+L(brim,col,9)+cord()+
    P('M75 56Q77 32 100 32Q123 32 125 56Z',dark)+L('M78 53Q79 34 100 34Q121 34 122 53',H,2.2)+P('M74 47H126V56H74Z',col)+
    row(5,n=>E(81+n*6,51,1.65,1.65,night))+P('M110 46H121V57H110Z',gold)+E(115,51,2,2,D);
  }else{
   if(i===42)s+=P('M71 54Q64 24 100 17Q136 24 129 54Z',cream)+P('M77 46L92 28L101 38L108 29L124 46Z',col)+E(111,26,3.2,3.2,'#d9855c')+L('M87 35L92 28L96 33',pale,2.6);
   else s+=L('M87 44L93 27H103Q115 28 106 36Q101 39 91 37',white,4)+L('M114 36l-2 6',cream,3)+E(115,31,2,2,cream);
   s+=P('M40 65Q97 32 160 64Q192 76 147 73Q99 59 40 65Z',dark)+P('M40 63Q99 35 160 61Q184 70 153 69Q110 56 40 63Z',B)+L('M53 61Q100 51 156 65',pale,1.15,.82,'2 2');
  }
  break
 }
 case 43:
  s=pair(P('M61 60Q27 46 26 16L42 26L44 14Q76 38 61 60',gold)+P('M51 47L33 27L49 36Z',D))+P(crown,B)+
    pair(P('M47 39L72 51L66 63L44 70Z',dark)+L('M47 42L65 52L49 61',gold,2)+L('M53 52L61 53',cream,2.5))+
    P('M65 42L78 16L93 34L100 5L108 34L122 16L135 42L100 66Z',gold)+P('M87 43L100 27L113 43L100 60Z',B)+mark(100,44,.86);break;
 case 44:
  s=P('M39 59L35 28L63 41L73 15L88 34L100 8L112 34L127 15L137 41L165 28L161 59Q100 46 39 59',gold)+
   P('M43 58L43 48Q100 34 157 48L157 58Q100 46 43 58',B)+
   L('M42 60Q100 46 158 60',gold,4)+pair(jewel(37,27,3.5)+jewel(74,16,3.1)+jewel(65,49,3.3)+mark(82,40,.58))+
   jewel(100,9,3)+P('M100 24L114 42L100 58L86 42Z',copper)+P('M100 28L110 42L100 54L90 42Z',B)+mark(100,40,.6);break;
 case 45:
  s=P('M42 57L48 25Q73 8 142 30L156 61Q92 43 42 57Z',B)+P('M43 56L48 26L89 46L153 56L156 65Q92 46 43 60',D)+
    L('M49 26Q73 9 141 31M45 55Q99 41 155 61',gold,2.6)+P('M62 36L88 39L99 34Q90 47 71 43Z',gold)+jewel(80,40,4.1);break;
 }
 return '<defs>'+defs+'</defs>'+s
}
hats.palette=['#302835','#284550','#30283f','#443573','#ac3c4d','#815947','#18364b','#79855c','#415969','#346465','#862d50','#2c405b'];
window.piqueHeadwear340=hats;
})();
