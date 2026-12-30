/* Pique · Colección 80–95. Prendas de dos tintas, con bordados y detalles de cuello. */
;(()=>{
'use strict';
const palette=[
 ['#9d283e','#fff2db'],['#126950','#ffd65c'],['#24233b','#49e9e9'],['#66455a','#f7e6c6'],
 ['#ecc4d9','#9b2b56'],['#5d83b6','#fff0d3'],['#383543','#b6efaf'],['#682441','#f3e7d4'],
 ['#252634','#cea4c9'],['#6b6553','#fff7db'],['#452d37','#ffd6ab'],['#cedfe9','#243651'],
 ['#f28762','#313351'],['#fff5de','#a52e45'],['#ab523f','#272a36'],['#604598','#f7d96c']
];
const snow='#fffaf1',ink='#1c1028',gold='#ecb356',steel='#ced9df';
const mirror=s=>s+'<g transform="scale(-1 1)">'+s+'</g>',path=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 line=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>',
 dot=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>',
 twice=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>',
 at=(x,y,s,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>',
 repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
 tint=(c,target,t)=>'#'+[1,3,5].map(j=>Math.round(parseInt(c.slice(j,j+2),16)*(1-t)+parseInt(target.slice(j,j+2),16)*t).toString(16).padStart(2,'0')).join(''),
 valid=(c,fallback)=>/^#[0-9a-f]{6}$/i.test(c)?c:fallback,
 seam=(d,c=snow)=>line(d,c,1,.8,'2 2'),
 stud=(x,y,c=gold,r=3)=>dot(x,y+1,r+.7,ink,.45)+dot(x,y,r,c)+dot(x-.7,y-.9,r*.38,snow,.85),
 zip=(d,c=steel)=>line(d,ink,5,.65)+line(d,c,3)+line(d,ink,1.8,.89,'1 1.4'),
 pull=(x,y)=>at(x,y,path('M-3-1H3L5 12H0Z',ink,.66)+path('M-2-2H3L4 10H0Z',steel)+line('M1 3L2 7',ink,1.1)),
 sparkle=(x,y,c,r=1)=>at(x,y,path('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9',c),r);
let serial=0;
function trends(i,base,accent){
 if(!palette[i])return '';
 const b=valid(base,palette[i][0]),a=valid(accent,palette[i][1]),d=tint(b,ink,.35),h=tint(b,snow,.35);
 const id='pq-tr-'+(++serial)+'-',url=n=>'url(#'+id+n+')';
 let defs='';
 function grad(n,colors,v=false){
  defs+='<linearGradient id="'+id+n+'" x2="'+(v?0:1)+'" y2="'+(v?1:0)+'">'+colors.map((c,j)=>'<stop offset="'+j/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return url(n);
 }
 const fabric=(key,c)=>grad(key,[tint(c,ink,.41),c,tint(c,snow,.15),c,tint(c,snow,.07),c,tint(c,ink,.42)]);
 const B=fabric('b',b),A=fabric('a',a);
 const edge=[1,3,15].includes(i)?'L100 166L120 145':i===13?'L84 161H116L120 145':'Q100 171 120 145';
 const neck='M80 145'+edge;
 const outer=neck+([5,8,9,14].includes(i)?'L153 155Q166 158 173 208H27Q34 158 47 155Z':
  'Q153 153 162 169L172 208H28L38 169Q47 153 80 145Z');
 defs+='<clipPath id="'+id+'cut"><path d="'+outer+'"/></clipPath>';
 const cover=s=>'<g clip-path="'+url('cut')+'">'+s+'</g>';
 const pattern=(w,y,p,opacity=1)=>{
  defs+='<pattern id="'+id+'pattern" patternUnits="userSpaceOnUse" width="'+w+'" height="'+y+'">'+p+'</pattern>';
  return path(outer,url('pattern'),opacity);
 };
 const collar=c=>twice(path('M73 144L82 141Q88 153 100 159L83 176L68 151Z',ink,.33)+
  path('M73 142L81 140Q84 152 100 158L83 172L68 149Z',c)+line('M69 150L83 172L100 158',ink,1.3,.32)+seam('M73 151L83 169L97 158'));
 const crest=(x,y,c,f)=>at(x,y,path('M-11-9Q0-6 11-9L9 4Q6 10 0 13Q-6 10-9 4Z',c)+
   path('M-8-6L-2-5V8Q-9 5-8-6M8-6L2-5V8Q9 5 8-6',f)+sparkle(0,-2,snow,.8)+sparkle(0,-14,c,.46));
 const knit=c=>line(neck,ink,10,.4)+line(neck,c,8)+line(neck,snow,6,.42,'1 2.3');
 const insert=(c,w=19)=>path('M77 144Q100 167 123 144L'+(100+w)+' 210H'+(100-w)+'Z',c)+line('M78 145Q100 174 122 145',ink,2.5,.28);
 const zipline=(y=158)=>zip('M100 '+y+'V210')+pull(100,y);
 const snaps=(y,dy,n,c=gold)=>repeat(n,j=>stud(100,y+j*dy,c));
 let deco='',top='';
 switch(i){
  case 0: // Universitaria de paño, broches nacarados y parche de rizo.
   deco=twice(path('M73 142Q51 158 49 205L22 217V139Z',A)+line('M73 145Q51 162 48 198',d,2.5))+
    line('M100 152V210',d,14)+line('M100 152V210',b,10)+snaps(165,16,3,steel);
   top=knit(a)+line(neck,b,2.1)+at(124,182,
    path('M-12-13H6L13-6V3L7 9H-2V15H-12Z M-2-6V2H4V-6Z',d)+
    path('M-12-16H6L13-9V0L7 6H-2V12H-12Z',a)+path('M-3-9H4V-1H-3Z',b)+
    seam('M-10 10V-14H5L11-8V-1L6 4H-4V10Z',b))+sparkle(71,176,a);
   break;
  case 1: // Equipación retro con doble vivo y dorsal trazado.
   deco=pattern(17,7,path('M0 0H8V7H0Z',snow,.12)+line('M8 0V7',ink,1,.18))+
    twice(path('M27 145H76Q45 173 51 203L33 224Z',A)+line('M74 144Q47 165 51 205',snow,4))+
    crest(127,176,a,b)+sparkle(71,177,snow,1.25)+at(100,181,
     path('M-33-24H-7L-3-19V19L-8 24H-32V14H-14V6H-33L-37 1V-19ZM3-24H31L36-18V-6L32 0L36 6V19L31 24H3V14H24V5H9V-5H24V-14H3Z',a)+path('M-26-14H-14V-4H-26Z',b),.52);
   top=knit(a)+collar(snow);
   break;
  case 2: // Chaqueta motera de competición.
   deco=twice(path('M22 150L93 185L56 179L95 219L23 186Z',A)+path('M38 177L87 191L52 189L88 205L40 197Z','#f76341')+
    line('M32 173L90 192',snow,2.4))+zipline(166);
   top=path('M74 135Q100 146 126 135L130 152Q100 166 70 152Z',B)+line('M75 137Q100 148 125 137',a,4)+zip('M100 142V166');
   break;
  case 3: // Chaleco de punto con rombos, camisa y corbata.
   deco=pattern(21,27,path('M10.5 0L21 13.5L10.5 27L0 13.5Z',a)+line('M0 0L21 27M0 27L21 0',snow,1.3),.86)+
    twice(path('M25 146H65Q45 160 47 213L23 222Z',a)+line('M64 148Q43 165 47 214',b,8))+
    path('M68 145H132L100 191Z',a)+line('M67 146L100 192L133 146',b,8);
   top=collar(A)+path('M91 158H109L104 169L107 180L100 187L93 180L96 169Z',d)+line('M93 185L106 177',gold,3);
   break;
  case 4: // Cárdigan de lazos tejido en canalé.
   deco=pattern(5,5,line('M2 0V5',d,1,.3))+insert(snow,8)+twice(line('M77 143Q95 166 92 210',h,8)+line('M77 143Q95 166 92 210',d,1.5));
   deco+=repeat(2,n=>at(100,164+n*26,mirror(path('M0 0Q-21-19-24-9Q-27 4-6 2L-17 22L-7 18L1 3Z',a)+line('M-4-1Q-21-12-20-4L-7 0',snow,1.8,.54))+stud(0,0,a,5),.85));
   top=twice(line('M77 144L90 163',b,8)+seam('M74 143L88 163'));
   break;
  case 5: // Denim lavado con canesú y borrego.
   deco=insert(A,11)+twice(line('M87 155L90 210',d,7)+seam('M87 160V210',a)+seam('M27 183H87',a)+
    path('M47 172H81V200L65 206L47 199Z',d,.45)+path('M46 172H81V181L64 188L46 181Z',B)+
    seam('M46 179L64 186L81 179M48 184V198L64 204L79 198V184',a)+stud(64,179)+line('M38 168H87',d,3))+
    repeat(3,n=>stud(84,172+14*n));
   top=collar(A)+twice(repeat(6,n=>dot(70+n*2.7,149+4*n,3.8,a)));
   break;
  case 6: // Cremallera con capucha recogida.
   deco=insert(A,4)+twice(
    zip('M75 140Q94 168 98 200')+line('M56 163L55 187',h,2));
   top=twice(path('M63 139Q79 130 81 140L93 184Q55 156 63 139Z',B)+line('M65 142Q70 160 92 182',h,2.4)+line('M76 160L69 182',a,3.8)+line('M69 182L68 187',steel,4)+stud(76,160,steel))+pull(94,177);
   break;
  case 7: // Rugby de rayas, tapeta y cuello blanco.
   deco=repeat(2,n=>line('M26 '+(166+n*26)+'q74 6 148 0',a,12)+line('M26 '+(172+n*26)+'q74 6 148 0',d,1.3))+
    line('M100 154V210',snow,14)+snaps(167,16,3,b)+crest(128,177,b,a);
   top=collar(snow);
   break;
  case 8:{ // Biker asimétrica de cuero pulido.
   const leather=grad('leather',[d,h,b,d,h,b,d]);
   deco=path(outer,leather)+insert(A,5)+path('M121 146L82 200H133Z',leather)+zip('M119 148L82 201')+zip('M121 188L143 174')+pull(122,184);
   top=twice(path('M77 139L51 154L69 160L56 163L87 194Z',ink,.65)+
    path('M76 137L51 152L72 158L59 162L87 188Z',leather)+line('M51 152L72 158L59 162L86 187',steel,1.3)+
    stud(65,151,steel,2.4)+stud(68,164,steel,2.5))+pull(100,174);
   break;
  }
  case 9: // Americana espigada sobre un top liso.
   deco=pattern(6,7,line('M0 0L3 5L6 0',h,1.2,.7)+line('M0 2L3 7L6 2',d,1))+
    insert(A,8)+path('M120 179L126 168L130 171L136 163L141 176Z',a)+line('M117 179L143 175',d,5)+line('M117 178L143 174',h,1.3);
   top=twice(path('M78 142L57 153L71 158L59 161L100 205Z',d)+path('M77 140L56 151L72 157L62 161L100 202Z',B)+
    line('M56 151L72 157L85 157M77 141L99 201',d,1.6)+seam('M65 162L93 192',h))+
    stud(78,174,gold,3.8)+sparkle(78,174,snow,.73)+line('M80 143Q100 175 120 143',gold,1.4)+stud(100,161,gold,2.5);
   break;
  case 10: // Camiseta efecto lavado con una estrella fugaz.
   deco=pattern(11,8,dot(2,2,.75,h,.6)+dot(7,5,.7,d,.9))+
    twice(path('M98 183L71 157L80 175L51 164L75 183L60 180L91 191Z',a)+path('M98 185L55 162L74 177L61 174L89 187',b))+
    path('M100 161L105 174L122 171L110 182L116 197L100 188L84 197L90 182L78 171L95 174Z',a)+
    path('M100 169L103 178L113 176L106 182L108 190L100 184L92 190L94 182L87 176L97 178Z',b)+sparkle(100,181,a,.8)+
    line('M63 190C42 165 174 170 140 187Q124 196 89 193',snow,1.6,.88)+sparkle(134,164,snow,.8)+sparkle(65,181,snow,.8);
   top=knit(d);
   break;
  case 11: // Blusa marinera con lazada anudada.
   deco=twice(path('M32 167L49 146L100 183L100 193Z',A)+line('M34 157L97 189M46 155L98 185',snow,1.5));
   top=twice(path('M66 144L79 140L101 182L93 185L54 151Z',A)+line('M60 152L96 183M66 152L95 178',snow,1.6)+
    path('M102 179L88 205L78 200Z',A)+line('M98 185L85 200',snow,1.7,.7))+
    path('M93 177Q102 174 107 177L105 187L95 187Z',A)+line('M94 181L106 180',gold,2.4);
   break;
  case 12:{ // Acolchada, con cámaras de aire y doble cuello.
   const down=grad('down',[h,b,b,d],true);
   deco=insert(A,19)+twice(repeat(3,n=>at(0,n*21,
    path('M27 150L80 145Q92 151 87 166L27 173Z',down)+line('M27 173L87 166',d,2)))+
    zip('M74 144Q86 152 85 210'))+pull(84,173)+line('M70 161Q99 175 130 161',snow,1.8,.4);
   top=path('M80 136Q100 144 120 136V154Q100 164 80 154Z',A)+line('M80 141Q100 150 120 141',snow,2,.3)+
    twice(path('M55 139Q62 129 76 133L86 165L48 152Z',down)+line('M58 139L78 145',snow,2,.47)+zip('M75 132L85 165'));
   break;
  }
  case 13: // Bordado sobre algodón con ondas y cintas cruzadas.
   deco=pattern(14,14,sparkle(7,7,a,.28),.75)+twice(path('M41 154Q66 139 74 152L64 197L35 188Z',B)+
    line('M69 149L63 191',a,1.7)+line('M65 150L59 191',a,1.1)+line('M89 164L87 200',d,1.3)+
    repeat(3,n=>stud(89,169+n*13,gold,1.9)))+
    line('M89 169L111 182L89 195M111 169L89 182L111 195',a,2.8);
   top=line(neck,a,3)+repeat(7,n=>at(79+6*n,161,path('M0 0Q3 8 6 0',b)+line('M0 0Q3 8 6 0',a,1.2)))+
    twice(repeat(3,n=>at(60+n*8,154+n*2,sparkle(0,0,a,.75)+dot(0,0,1.3,gold))));
   break;
  case 14: // Sobrecamisa de franela con camiseta de contraste.
   deco=pattern(27,27,line('M8 0V27M0 8H27',a,10,.63)+line('M19 0V27M0 19H27',snow,1.4,.7)+line('M24 0V27M0 24H27',ink,2,.7))+
    insert(A,15)+twice(line('M84 160L86 204',ink,6,.45)+seam('M82 160V203',h)+
    path('M54 174L76 171L78 180L66 186L55 183Z',d)+stud(66,179,steel,2.1))+
    repeat(3,k=>stud(85,170+13*k,steel,2.1))+sparkle(100,179,snow,1.24);
   top=collar(B)+twice(line('M72 146L83 170L91 165',a,2));
   break;
  case 15: // Baloncesto sobre camiseta de algodón.
   deco=twice(path('M25 146H58L60 199H17Z',snow)+line('M59 145L62 194',a,8)+line('M59 145L62 194',b,2.8))+
    path('M78 194V182L92 176V172H84V175H78V169L81 166H95L98 169V180L84 187H98V194ZM114 166H122V194H115V187H102V180ZM109 180H115V173Z',a,.99)+
    sparkle(129,175,snow,.86)+sparkle(69,175,snow,.86);
   top=line(neck,a,9)+line(neck,b,3)+line(neck,snow,1);
   break;
 }
 const folds=twice(path('M37 200Q53 170 51 157L58 187L65 170L61 206Z',ink,.15)+
  path('M66 155Q81 175 68 202Q73 174 66 155Z',ink,.12)+line('M45 160Q55 153 72 149',snow,2,.31)+
  path('M54 195Q62 179 56 162Q68 177 54 195',snow,.14));
 return '<g stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+path(outer,B)+cover(deco+folds)+top+'</g>';
}
window.piqueTrends=Object.assign(trends,{palette});
})();
