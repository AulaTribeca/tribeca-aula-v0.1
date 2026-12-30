/* Pique · Vestidos, monos y petos. El maniquí aporta las mangas y la camiseta interior. */
;(()=>{
'use strict';
const palette=[
 ['#69488a','#f7e7c2'],['#811e42','#ffecca'],['#456c97','#ffcc7b'],['#df8268','#ffe6ab'],
 ['#699786','#fce0a7'],['#c4b8ef','#5c376e'],['#fff2dc','#2a8b97'],['#96275f','#ffc697'],
 ['#89b9d1','#fbf7ed'],['#332660','#b7f9cb'],['#0a6d6c','#ffda86'],['#6d233e','#e7c08e'],
 ['#fff8ea','#1d7365'],['#686f4e','#f2a55a'],['#bf5143','#ffcfba']
];
const snow='#fffdf8',ink='#17112b',brass='#edb85d';
const valid=(s,fallback)=>/^#[0-9a-f]{6}$/i.test(s)?s:fallback;
const mix=(c,t,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-q)+parseInt(t.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join('');
const lit=(c,q=.32)=>mix(c,snow,q),shade=(c,q=.32)=>mix(c,ink,q);
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const L=(d,c,w=1.5,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
const G=(t,g)=>'<g transform="'+t+'">'+g+'</g>';
const pair=g=>g+G('translate(200 0) scale(-1 1)',g);
const at=(x,y,g)=>G('translate('+x+' '+y+')',g);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const stud=(x,y,c,r=3.5)=>C(x+.4,y+.9,r+1,ink,.38)+C(x,y,r,shade(c))+C(x-.2,y-.4,.82*r,c)+C(x-.32*r,y-.35*r,.32*r,snow,.9);
const star=(x,y,r,c)=>G('translate('+x+' '+y+') scale('+r/6+')',P('M0-8Q.2-.5 6 0Q.2.5 0 8Q-.4.5-6 0Q-.4-.5 0-8',c));
let seq=0;
function dresses(i,base,accent){
 if(!Number.isInteger(i)||!i||!palette[i])return '';
 const b=valid(base,palette[i][0]),a=valid(accent,palette[i][1]);
 const D=shade(b,.4),H=lit(b),A=shade(a,.42),id='pqdress'+(++seq)+'-';
 let defs='',art='';
 const gradient=(key,colors,vert=false)=>{
  defs+='<linearGradient id="'+id+key+'" '+(vert?'x1="0" x2="0" y1="0" y2="1"':'x1="0" x2="1" y1="0" y2="0"')+'>'+colors.map(([pos,c])=>'<stop offset="'+pos+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return 'url(#'+id+key+')'
 };
 const pattern=(key,w,h,body)=>{
  defs+='<pattern id="'+id+key+'" width="'+w+'" height="'+h+'" patternUnits="userSpaceOnUse">'+body+'</pattern>';
  return 'url(#'+id+key+')'
 };
 const B=gradient('fabric',[[0,D],[15,b],[32,lit(b,.12)],[49,b],[72,lit(b,.04)],[90,shade(b,.12)],[100,D]]);
 const cloth=(d,print='',fabric=B)=>P(d,fabric)+(print?P(d,print):'')+L(d,D,1.35,.8);
 const seam=(d,c=H,w=1.25)=>L(d,c,w,.92,'3 3');
 const glints=(d,col=H,w=2)=>L(d,col,w,.78);
 const folds=(y,end,width)=>pair(P('M56 '+y+'Q52 '+(end-75)+' '+(54-width)+' '+end+'l14 1Q55 '+(end-30)+' 56 '+y,D,.31)+
  P('M78 '+y+'L'+(82-width*.38)+' '+(end+2)+'l7 1Z',D,.34)+P('M69 '+(y+12)+'L'+(64-width*.65)+' '+(end+2)+'l13 0Z',snow,.10));
 const top=(neck='',print='')=>cloth('M79 142'+(neck||'Q100 163 121 142')+'Q158 151 178 164Q167 193 164 221Q165 252 157 299H43Q35 245 36 221Q34 185 22 164Q47 151 79 142Z',print)+
  pair(P('M35 186Q37 258 66 284L47 272L43 297Q35 235 36 217Z',D,.38)+P('M47 246L63 293L54 296Z',D,.24));
 const belt=(c,buckle=true)=>P('M41 292Q99 299 159 292L160 307Q100 314 40 307Z',c)+L('M41 306Q99 313 159 306',D,2,.8)+
  (buckle?L('M87 294H113V310H87ZM102 302H113',brass,3.8)+pair(L('M60 293V308',b,7)+L('M61 293V308',H,1.25)):'');
 const pocket=(x,y,w,h,flap=false)=>at(x,y,G('scale('+(w/40)+' '+(h/40)+')',
  P('M0 0H40V33L20 41L0 33Z',D,.8)+P('M1 0H39V31L20 39L1 31Z',b)+seam('M4 3V29L20 36L36 29V3',H,1.2)+
  (flap?P('M-1-2H41V8L20 13L-1 8Z',D)+P('M-1-3H41V6L20 11L-1 6Z',lit(b,.1))+stud(20,6,a,2.4):L('M0 3H40',a,1.7))));
 const daisy=(x,y,r,col,mid)=>G('translate('+x+' '+y+') scale('+r/9+')',P('M0-2C-8-12 8-12 2-1C10-10 14 4 3 2C14 9 2 14 1 4C-3 15-12 7-3 2C-15 4-9-10 0-2Z',col)+C(0,.5,2.5,mid));
 const strap=(x,y,w=16)=>pair(P('M'+x+' 147L'+(x+w)+' 143L'+(x+w+5)+' '+y+'H'+(x+4)+'Z',B)+
  L('M'+(x+2)+' 148L'+(x+6)+' '+(y-3)+'M'+(x+w-2)+' 146L'+(x+w+3)+' '+(y-3),H,1.5,.75));
 const dungaree=i>=2&&i<=4;
 if(dungaree||i===13){
  // La entrepierna, los bajos y el talón son comunes al peto y al mono.
  if(i===2||i===13){
   art+=cloth('M42 295H158Q173 329 171 389Q168 477 178 546L176 618L174 665H119L116 597Q108 551 110 526L100 395L90 526Q92 551 84 597L81 665H26L24 618L22 546Q32 478 29 389Q27 329 42 295Z');
   art+=pair(P('M32 361Q34 491 28 541L34 650H44L41 546Q47 492 44 373Z',D,.45)+P('M94 381Q71 430 74 525L62 652H79L90 522L100 395Z',D,.33)+
    P('M44 399L66 435L48 423M76 526L31 541L61 531M36 617L76 633L42 617',D,.6)+P('M59 415L46 492L65 531L60 556L46 526Z',snow,.11)+
    seam('M36 350C44 392 33 471 30 543L34 655M93 405L79 590L76 652',lit(b,.6))+
    P('M23 655L84 651L81 677L26 678Z',i===13?D:lit(b,.18))+seam('M26 672L80 671',i===13?a:D)+L('M24 654L83 651',D,2.6,.65));
   if(i===13)art+=pair(pocket(22,428,45,56,true)+L('M39 454V475M48 454V475',D,2)+P('M25 450H31V463H25Z',a));
  }else if(i===3){
   art+=cloth('M42 296H158Q179 355 171 435L107 439L100 394L93 439L29 435Q21 355 42 296Z')+
    pair(P('M27 418L94 423L93 444L25 439Z',lit(b,.25))+seam('M29 436L91 441',A)+L('M27 419L93 424',D,2.8)+P('M82 423L98 394L81 409L71 385Z',D,.43));
  }else{
   art+=cloth('M42 296H158Q185 372 190 489Q102 501 10 489Q17 365 42 296Z')+folds(315,488,20)+L('M100 306V492',D,7)+L('M99 307V492',b,5)+
    repeat(5,j=>stud(100,329+j*34,brass,3.6))+seam('M14 480Q98 494 186 480',a);
  }
  art+=pair(L('M32 353Q66 353 74 309',D,3.5)+seam('M32 358Q70 357 79 312',a)+stud(37,352,brass,3));
  if(i!==4)art+=L('M100 311V392M118 313V347Q118 365 100 365',D,2.3)+seam('M104 312V382',a);
  if(dungaree){
   art+=strap(49,202,18)+cloth('M48 185Q99 192 152 185L154 250L158 300H42L46 250Z')+pair(L('M52 192L50 253L46 295',D,2.3)+
    seam('M56 202L53 250L50 293',a)+L('M50 169H71V181H50Z',brass,3.4)+L('M61 183V192',brass,3.7)+stud(62,194,brass,4.7));
   art+=seam('M69 195Q101 199 131 195',a)+pocket(68,214,64,54)+P('M110 226H135V237H110Z',a)+L('M115 231H128',A,1.8);
   art+=belt(b,false)+pair(L('M54 294V308M78 296V308',H,5)+stud(45,305,brass,3.2))+seam('M44 302Q99 308 156 302',a);
  }else{
   art+=top()+L('M100 151V298',D,6)+L('M100 153V297',a,2.4,.78,'2 2')+pair(pocket(47,198,43,47,true)+
    P('M80 138L54 155L80 180L99 154Z',lit(b,.17))+L('M61 159L81 178L98 157',D,2.8))+belt(shade(b,.45))+
    P('M95 166H105L103 183H97Z',a)+P('M54 228H71V234H54Z',a);
  }
 }else if(i===1){
  const petal=pattern('sprig',35,35,daisy(9,8,4.7,a,b)+daisy(25,26,4.8,a,b));
  art+=strap(50,191,19)+cloth('M51 177Q100 188 149 177L162 226L157 299Q186 381 201 469Q100 487-1 469Q13 380 43 299L38 226Z',petal)+
   folds(303,468,40)+pair(stud(62,189,a,4)+L('M75 199Q68 234 75 295',D,2,.5))+
   L('M50 181Q100 191 150 181M3 461Q100 480 197 461',a,4)+belt(shade(b,.12),false)+
   P('M100 304L78 291Q62 306 78 318L100 307L123 320Q138 303 125 294Z',a)+stud(100,305,brass,5);
 }else if(i===5){
  const floral=pattern('flowers',51,58,
   P('M12 17Q8 31 1 26Q3 16 12 17M28 34Q25 23 37 22Q40 30 28 34M30 43Q38 41 44 50Q32 53 30 43',shade(b,.5),.66)+
   daisy(14,11,8,a,brass)+daisy(26,39,9,snow,brass)+daisy(44,13,4.1,snow,D)+C(8,45,2.3,a));
  art+=cloth('M44 154L65 146L68 177Q99 188 132 177L135 146L156 154Q156 201 166 221Q161 272 157 299Q181 367 184 456L199 573Q150 584 103 578T1 578L15 461Q20 355 43 299L35 221Q47 190 44 154Z',floral)+
   folds(302,565,40)+L('M64 149L67 179Q100 190 133 179L136 149',a,3)+belt(a,false)+
   pair(P('M54 213Q64 253 70 284Q51 266 54 213',D,.28))+L('M4 568Q57 562 104 570T197 562',a,3,.78);
 }else if(i===6){
  const trim=pattern('band',24,26,P('M0 2H24V24H0Z',a)+P('M0 12L12 3L24 12L12 23Z',lit(b,.12))+P('M4 12L12 7L20 12L12 19Z',A)+C(12,13,2.7,b));
  art+=cloth('M48 151L64 146L100 193L136 146L152 151Q157 188 165 220L158 292Q184 366 178 427Q199 484 194 548Q215 621 219 675Q130 690 78 681Q15 686-19 674Q-16 609 6 548Q2 479 22 427Q17 368 42 292L35 220Q46 179 48 151Z')+
   folds(296,666,46)+pair(L('M54 152L99 209L99 268',a,5)+L('M47 158L93 214L93 261',A,2)+seam('M61 153L98 199',a,2))+
   P('M40 265H160V294H40Z',trim)+stud(100,235,brass)+stud(100,252,brass);
  for(const [x,y] of [[29,416],[13,540],[-10,649]]){
   art+=L('M'+x+' '+y+'Q100 '+(y+11)+' '+(200-x)+' '+y,D,15,.27)+
    L('M'+x+' '+(y-2)+'Q100 '+(y+9)+' '+(200-x)+' '+(y-2),a,6)+
    L('M'+x+' '+(y+13)+'Q100 '+(y+24)+' '+(200-x)+' '+(y+13),a,5,.9,'1 10');
  }
  art+=P('M-10 626H210L215 650H-15Z',trim)+L('M-16 672Q100 690 216 672',A,2);
 }else if(i===7){
  const sequin=pattern('gleam',43,56,star(8,13,5,a)+star(31,35,3.1,lit(a))+C(11,42,1.7,a,.8)+C(36,5,1.7,snow,.7));
  const satin=gradient('satin',[[0,D],[19,b],[33,lit(b,.34)],[49,b],[69,shade(b,.28)],[81,lit(b,.19)],[100,D]]);
  art+=cloth('M40 156L68 146Q83 190 154 199L165 220L158 297Q179 350 175 449Q97 464 25 449Q20 353 42 297L35 220Q44 184 40 156Z',sequin,satin)+
   pair(P('M39 223L63 290L44 270Z',D,.34))+
   L('M67 146Q81 194 155 201',a,5)+L('M65 149Q81 200 157 207',lit(a),1.7)+
   repeat(4,j=>P('M40 '+(269+j*22)+'Q94 '+(307+j*27)+' 162 '+(282+j*22)+'Q88 '+(320+j*27)+' 40 '+(269+j*22),D,.55))+
   star(139,215,8,snow)+star(67,238,5,snow)+star(128,396,7.5,snow)+star(68,357,5,snow);
 }else if(i===8){
  const stripe=pattern('stripe',9,9,L('M4 0V10',a,1.35,.58));
  art+=cloth('M43 280H157Q177 359 187 489Q179 528 101 521Q22 528 13 489Q25 350 43 280Z',stripe)+folds(296,492,22)+top('',stripe)+
   L('M100 164V521',D,14,.32)+L('M99 161V520',b,11)+repeat(10,n=>stud(100,188+n*33,a,3.2))+
   pair(P('M79 136Q80 150 100 159L76 190L57 153Z',a)+L('M56 155L75 191L98 162',D,2.1)+seam('M63 155L76 183',b))+
   pocket(116,204,36,39)+belt(shade(b,.21))+L('M13 485Q20 517 99 514Q182 518 186 485',a,2.4);
 }else if(i===9){
  art+=cloth('M79 142Q100 156 121 142Q152 149 180 164L168 227Q175 269 169 309Q175 341 179 371L184 453Q103 466 16 453L21 370Q26 334 30 310Q25 279 32 228L20 164Q48 149 79 142Z')+
   P('M20 439Q100 450 180 439L181 465Q101 477 19 465Z',D)+L('M23 456Q100 466 177 456',a,4)+
   pair(P('M34 224Q51 291 38 335L31 317L26 362L35 411L21 438Q19 369 32 310L26 288Z',D,.55))+
   P('M54 309H146Q144 338 163 347L161 384Q100 395 39 384L37 347Q56 337 54 309',D)+
   P('M54 308H146Q145 335 159 345V382Q100 391 41 382V345Q56 335 54 308',lit(b,.09))+
   seam('M60 313H140M45 376Q100 386 155 376',H)+pair(L('M55 309Q56 334 40 345',a,3))+
   pair(P('M78 139Q48 134 32 166L54 178L100 193L99 169L82 155Z',D)+P('M75 142Q48 141 38 165L93 187L71 154Z',lit(b,.18))+
    stud(72,174,a,4)+L('M72 174Q64 204 71 223',a,3.7)+L('M71 222L72 229',brass,4.5))+
   P('M85 210H116L102 234H117L82 272L91 244H77Z',a)+L('M64 258L71 247M121 233L129 219',a,4);
 }else if(i===10){
  const velvet=gradient('velvet',[[0,shade(b,.72)],[11,b],[28,lit(b,.18)],[45,b],[62,shade(b,.34)],[77,b],[100,shade(b,.71)]]);
  art+=cloth('M49 151L66 146L100 197L134 146L151 151L165 222L156 291Q182 364 172 446Q174 555 219 684Q101 705-19 684Q26 555 28 446Q18 365 44 291L35 222Z','',velvet)+
   folds(289,679,57)+pair(P('M45 286L77 247L110 202L66 286Z',snow,.12)+L('M63 148L100 202',a,4)+
    L('M58 148L97 205',lit(a,.35),2,.9,'1 5')+P('M64 296Q45 393 54 458Q31 524 20 684L33 684Z',D,.43))+
   L('M41 289L100 309L159 289',shade(b,.42),19)+L('M41 289L100 309L159 289',a,4)+star(100,307,12,a)+
   star(97,304,6,snow)+L('M-14 679Q112 699 214 679',a,3);
  art+=repeat(28,j=>star(18+(63*j%166),565+(j*23%101),j%3===0?4.6:2.5,j%2?a:H));
 }else if(i===11){
  const check=pattern('plaid',33,33,P('M3 0H17V33H3ZM0 3H33V17H0Z',ink,.48)+P('M3 3H17V17H3Z',ink,.35)+L('M22 0V33M0 22H33',a,2.1,.88)+L('M28 0V33M0 28H33',snow,.94,.64));
  art+=cloth('M44 152L67 146L100 222L133 146L156 152Q149 205 164 226L157 298Q184 369 197 458H3Q15 369 43 298L36 226Q51 205 44 152Z',check)+
   pair(L('M65 146L100 225',D,7)+L('M64 146L100 225',a,2.1)+L('M44 156Q50 207 36 226',D,4))+
   repeat(7,j=>P('M'+(51+j*16)+' 304L'+(21+j*25)+' 458h12L'+(55+j*16)+' 304',ink,.42))+
   L('M5 450H195',a,3.5)+belt(D)+pair(stud(84,248,brass,4.2)+stud(84,272,brass,4.2));
 }else if(i===12){
  art+=cloth('M47 152L69 144Q100 202 131 144L153 152Q150 193 165 221L157 296L197 440Q100 456 3 440L43 296L35 221Q50 193 47 152Z')+
   pair(P('M35 219L44 292H55L47 216Z',a)+L('M46 154Q49 199 35 218M66 146Q100 207 134 146',a,5)+
    P('M35 216L46 218L56 261L54 221L38 212Z',A,.39))+
   repeat(7,j=>P('M'+(53+16*j)+' 304L'+(20+25*j)+' 438h9Z',D,.37))+
   L('M40 295H160',a,10)+L('M42 295H158',snow,2.2)+L('M7 432Q100 445 193 432',a,6)+L('M9 422Q100 435 191 422',a,2)+
   P('M120 210L127 204L138 206Q143 225 128 229Q119 223 120 210Z',a)+star(129,215,6,b);
 }else if(i===14){
  const leaves=pattern('dotted',28,33,C(8,7,2.2,a,.77)+C(20,23,1.8,a,.88));
  art+=cloth('M43 281H157Q187 389 193 529Q148 579 12 562Q17 386 43 281Z',leaves)+
   P('M158 307Q191 461 91 567Q140 569 164 550Q183 426 158 307',D,.52)+
   cloth('M44 290H156Q178 389 160 500Q147 551 14 575Q6 419 44 290Z',leaves)+
   folds(319,536,7)+L('M16 570Q144 545 156 499Q173 384 152 295',a,4)+
   top('L100 192L121 142',leaves)+P('M159 274L78 142L62 146L142 297Z',lit(b,.18))+
   L('M121 142L98 188M79 143L153 289',a,5)+belt(shade(b,.12),false)+
   P('M150 304Q167 337 148 401L161 388L170 399Q179 351 150 302Z',D)+
   P('M150 299Q145 343 113 368L130 369L131 381Q149 370 155 305Z',b)+L('M152 306Q144 346 122 364',a,2.4)+
   P('M147 299Q110 271 112 309Q121 326 147 305Q181 332 181 298Q179 282 147 299Z',a)+stud(148,303,brass,6);
 }
 return '<g stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+art+'</g>';
}
dresses.palette=palette;
window.piqueDresses=dresses;
})();
