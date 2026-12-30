/* Pique · Patronaje inferior. Coordenadas del cuerpo, cintura en 302. */
;(()=>{
'use strict';
const palette=[
 ['#476d95','#f3c885'],['#9b9ba8','#fbf7f0'],['#86b1ca','#fff1de'],['#793343','#f5d597'],
 ['#c5a77f','#5b382e'],['#65745c','#d7ecac'],['#243a5a','#b79a6f'],['#353249','#b6a2f8'],
 ['#6f91b6','#eae1d2'],['#34314d','#b6d7f0'],['#a68359','#332c31'],['#263849','#faf9f2'],
 ['#37333f','#dfec64'],['#527595','#ead1a0'],['#999f98','#35374d'],['#87384d','#fff3de'],
 ['#d4c6b6','#48352f'],['#674054','#ecc38b'],['#3c655b','#efe5b9'],['#322e3d','#ebbea0'],
 ['#5687a3','#f5d398'],['#f5f2ee','#285646'],['#a45b48','#fce0cb'],['#635686','#dbb8e4']
];
const dark='#160f24',white='#fff9ea',gold='#e4b75f';
const valid=(s,f)=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)?s:f;
const mix=(s,t,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(s.slice(i,i+2),16)*(1-u)+parseInt(t.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 L=(d,c,w=1,o=1,h='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(h?' stroke-dasharray="'+h+'"':'')+'/>',
 E=(x,y,r,s,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'" opacity="'+o+'"/>',
 G=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
 pair=s=>s+G('translate(200 0) scale(-1 1)',s),
 repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
 stud=(x,y,c=gold,r=3.1)=>E(x,y+.9,r+.5,r+.5,dark,.53)+E(x,y,r,r,c)+E(x-.3*r,y-.38*r,r*.46,r*.28,white,.78);
const straight='C29 437 34 478 29 527L24 646L22 657L25 665L24 675Q49 681 85 675L83 659L87 647L92 522L96 431L100 395';
const baggy='Q25 413 25 452L19 524L16 543L17 552L12 639L8 650L13 659L9 676Q41 687 92 677L89 664L93 650L93 559L97 501L99 431L100 411';
const narrow='C31 431 45 483 43 522C37 546 31 556 40 643L40 673Q53 677 68 673C71 625 85 584 85 522Q97 441 100 394';
const track='Q27 421 34 483L37 515L33 539L36 551Q29 593 31 639L29 643L35 653L35 672Q52 678 72 673L73 653L79 644L79 630L87 566L89 512L96 435L100 397';
const cut={
 0:straight,1:track,2:'L27 440Q55 452 97 439L100 394',
 4:'Q30 410 37 501L30 647L28 661L76 664L89 517L95 430L100 394',
 5:'L26 434L27 484L25 509L30 517L28 533L22 639L24 653L22 673Q53 680 82 674L81 656L87 642L92 537L97 428L100 404',
 6:narrow,7:narrow,8:'Q26 422 33 513L26 620L24 640L22 671Q47 679 82 672L81 654L85 636L91 523L96 427L100 397',
 9:baggy,10:'Q29 418 31 494L20 672Q54 677 88 672L93 496L97 436L100 399',
 11:track,12:track,13:'Q32 418 43 509C43 556 21 631 7 669Q43 683 98 676Q80 567 85 514L96 437L100 394',
 14:'Q20 419 22 477L15 483L21 500L15 521L19 539L13 602L19 616L17 634L24 642L20 649L36 661L36 675H73L74 660L85 649L83 639L91 627L88 608L96 525L92 493L98 447L100 412',
 15:'L20 435Q36 463 97 461L100 401',16:'L22 461Q53 471 96 465L100 398',
 23:'C29 429 15 628 4 668Q46 681 94 676L98 486L100 402'
};
const skirt={
 3:'C21 421 23 475 9 555Q57 569 99 560T191 555Q182 473 169 350',
 17:'L11 453Q101 471 189 453L169 350',
 18:'C27 410 23 521 4 651Q31 645 57 655T114 656T154 653T196 650C178 520 172 410 169 350',
 19:'Q27 386 34 447L33 585Q44 589 63 588L60 463L75 588Q128 592 167 584L166 448Q173 393 169 350',
 20:'L17 458Q96 471 183 458L169 350',
 21:'L8 440Q101 459 192 440L169 350',
 22:'Q26 413 24 460Q16 479 16 534Q7 569 3 654Q54 679 95 666T150 662T197 655Q193 570 184 534Q185 490 176 460Q174 413 169 350'
};
let counter=0;
function bottoms(i,base,accent){
 if(!Number.isInteger(i)||!palette[i])return '';
 const b=valid(base,palette[i][0]),a=valid(accent,palette[i][1]);
 const d=mix(b,dark,.47),l=mix(b,white,.4),id='pqb_'+(++counter)+'_',url=k=>'url(#'+id+k+')';
 let defs='';
 function grad(k,stops){
  defs+='<linearGradient id="'+id+k+'">'+stops.map(([p,t])=>'<stop offset="'+p+'%" stop-color="'+mix(b,t<0?dark:white,Math.abs(t))+'"/>').join('')+'</linearGradient>';
  return url(k)
 }
 const fabric=grad('f',[[0,-.39],[12,-.12],[33,.12],[50,.035],[80,-.08],[100,-.4]]);
 const panel=grad('p',[[0,-.35],[13,.02],[39,.14],[58,.065],[87,-.045],[100,-.37]]);
 const slip=(p,c=a,w=1.1)=>L(p,c,w,.81,'2.1 2.4');
 const soft=(p,w=1.5)=>L(p,dark,w,.37)+G('translate(1.2 1.4)',L(p,white,w*.78,.19));
 const denim=[0,2,6,8,9,13,20].includes(i),elastic=[1,11,12,14,15].includes(i);
 const waistband='M43 302Q100 308 157 302L161 320Q100 327 39 320Z';
 const loops=pair([48,77].map(x=>G('translate('+x+' 302)',P('M0 0H6L4.5 22H-2Z',d)+P('M0 0H5L3.5 20H-2Z',b)+L('M.5 2H4M-1 18H3',l,1.3))).join(''));
 function waist(){
  let s=P(waistband,panel)+soft('M40 320Q100 327 160 320');
  if(elastic){
   const knot='M100 318C68 305 88 344 100 318C122 297 122 339 100 318Q94 330 96 349M101 317Q107 326 110 341';
   return s+L('M45 310Q100 317 155 310',d,13,.4,'1.2 3.4')+L('M41 308Q100 316 159 308',l,1.15,.88)+
    stud(94,317,d,2.4)+stud(106,317,d,2.4)+L(knot,dark,4.6,.33)+L(knot,a,2.7)+L('M96 345V350M109 338L110 342',dark,2)
  }
  if(i===7)return P('M42 300H158L166 339Q100 354 34 339Z',panel)+L('M33 337Q100 351 167 337',a,4);
  if([4,10,16,23].includes(i))return s+L('M46 311Q100 318 154 311',a,11.3)+L('M46 308Q100 315 154 308',white,1,.29)+
   P('M90 307H110V322H90Z',gold)+P('M93 310H107V319H93Z',a)+L('M99 314H109',gold,2.1)+loops;
  if(denim)return s+slip('M40 317Q100 324 160 317M42 305Q100 311 158 305')+loops+stud(100,314,gold,3.8);
  if(i===5)return s+loops+P('M93 307H107V320H93Z',a)+P('M96 309H104V318H96Z',d);
  if(i===21)return s+L('M41 314Q100 321 159 314',a,5);
  return s+L('M40 317Q100 324 160 317',a,1.8)+stud(50,312,a,3)
 }
 const pocket='M36 356Q70 352 72 320',slant='M31 371L60 322';
 const fly=soft('M100 323V385M90 324V355Q90 368 100 370',1.8);
 function pockets(){
  if(denim)return pair(soft(pocket,2.2)+slip('M35 360Q73 355 76 320')+stud(38,353)+stud(69,326))+
   P('M42 329L60 326L59 339L42 344Z',b)+L('M42 330L59 328',a,1.6)+fly+slip('M87 322V359Q87 372 100 373');
  if(![1,4,5,10,11,12,14,15,16,23].includes(i))return '';
  return pair(soft(slant,3)+L('M35 371L64 324',white,1,.24))+(elastic?'':fly)
 }
 // Dobleces por encima de la rodilla, presillas y puños.
 const slash=soft('M30 517Q39 512 69 520M48 526Q77 516 94 531')+
  P('M37 510L74 519L44 515ZM85 527L53 539L89 534Z',dark,.16)+P('M33 523L69 523L55 529L32 531Z',white,.11);
 const folds=P('M99 393Q81 365 37 369Q76 371 94 395ZM88 404Q70 383 43 386Q71 392 88 404',dark,.155)+
  P('M99 390Q73 367 54 364Q88 366 99 390M92 404L59 384L81 393Z',white,.13);
 const pleat=P('M58 327L71 327Q60 355 64 438L58 360ZM60 431L61 674L54 671Z',d,.36)+L('M65 329L63 379L61 428L59 677',l,2,.61);
 const rib=P('M34 652Q53 656 75 653V679H32Z',d,.89)+L('M34 663Q53 667 74 663',l,19,.44,'1.2 2.3')+soft('M32 651Q53 658 78 651');
 const nylon=P('M26 529L64 538L38 539ZM92 631L54 643L87 639ZM22 616L60 642L27 628ZM29 649L54 642L31 655',dark,.28)+
  P('M34 546L64 541L40 553ZM29 625L67 643L47 640ZM85 623L51 640L87 630Z',white,.17);
 function plaid(){
  defs+='<pattern id="'+id+'check" width="36" height="36" patternUnits="userSpaceOnUse">'+P('M0 0H14V36H0ZM14 0H36V14H14Z',dark,.31)+
   P('M3 0H9V36H3ZM0 5H36V12H0Z',a,.28)+L('M22 0V36M0 22H36',a,1.45,.79)+L('M26 0V36M0 26H36',white,.8,.69)+'</pattern>';
  return url('check')
 }
 function cutout(shape,art){
  defs+='<clipPath id="'+id+'piece"><path d="'+shape+'"/></clipPath>';
  return '<g clip-path="'+url('piece')+'">'+art+'</g>'
 }
 let body='';
 if(cut[i]){
  const half='M101 302H43Q28 342 30 377'+cut[i]+'L101 302Z';
  let s=P(half,fabric);
  if(denim){
   const fade=i===8?.28:.12;
   defs+='<radialGradient id="'+id+'w"><stop stop-color="'+white+'"/><stop offset="100%" stop-color="'+white+'" stop-opacity="0"/></radialGradient>';
   s+=E(58,445,29,100,url('w'),fade)+P('M44 380Q29 439 43 510Q55 456 44 380M39 541Q32 612 44 668Q46 611 39 541',white,fade)+folds;
   s+=soft('M36 342L32 458L28 549L26 680',1.8)+slip('M40 342L35 458L31 549L29 680');
  }
  if(i===0||i===8)s+=slash+nylon+slip('M19 668Q45 674 88 667')+slip('M96 402L86 653');
  if(i===1||i===11||i===12)s+=folds+nylon+slash+rib;
  switch(i){
   case 1:
    s+=L('M52 328Q33 382 42 495T38 650',a,2.1,.69)+soft('M54 326Q35 382 44 494T40 650');
    break;
   case 2:
    s+=P('M24 425Q54 436 100 424V457H18Z',l)+soft('M24 425Q54 436 100 424')+slip('M23 436Q54 447 100 435',white,1.4);
    break;
   case 4:
    s+=pleat+P('M24 646L82 649L82 670H23Z',d,.39)+soft('M24 646L82 649')+L('M29 658L78 660',white,1,.36);
    break;
   case 5:
    s+=folds+nylon+slash+P('M0 488L96 501L100 543L0 537Z',d,.3)+slip('M25 490L96 501M25 537L97 542',a,.86)+
     L('M25 662Q56 669 83 662',a,3)+soft('M57 539Q45 597 43 643M52 540Q41 598 40 631');
    break;
   case 6:
    s+=slash+slip('M67 671Q67 578 81 533L96 395')+L('M35 666Q51 673 76 666',a,1.25);
    break;
   case 7:
    s+=P('M29 361Q28 439 68 514L29 547L23 460Z',a,.71)+P('M26 556Q46 506 82 489L24 599ZM40 590L56 677H37Z',a,.44)+
     L('M29 417Q45 486 78 512L32 553M29 592L51 677',a,3.3)+L('M100 393Q96 434 84 486L68 646',d,3);
    break;
   case 9:
    s+=nylon+P('M21 374L67 423L49 419L86 489L23 452L54 460L17 389Z',a)+
     P('M23 382L55 416L43 411L74 473L44 460L61 466Z',d)+
     P('M21 496L79 526L43 521L77 566L46 552L78 652L15 589L53 613L23 541L47 551Z',a)+
     P('M21 502L57 523L34 515L63 557L41 546L67 634L33 605L57 618L24 537L45 548Z',d)+
     slip('M7 665Q55 675 95 665',a,2.4);
    break;
   case 10:
    s+=pleat+L('M19 664Q59 671 92 664',a,1.35)+soft('M33 482Q57 474 57 411V367M58 365V413Q60 479 32 488')+slip('M36 485Q62 477 61 413V372',l,1.5);
    break;
   case 11:
    s+=repeat(3,n=>G('translate('+n*5+' 0)',L('M42 320Q29 346 35 420L43 497L39 542Q34 606 39 651',a,3.5)));
    break;
   case 12:
    s+=P('M30 484L87 537L38 520L73 550L27 538Z',a,.88)+L('M30 393L47 478M46 550L38 650',a,2.5);
    break;
   case 13:
    s+=P('M41 508L6 664L45 679Q33 600 41 508',a,.46)+soft('M45 505L49 683')+L('M44 509L18 679',white,1.4,.51)+slip('M5 659Q43 675 99 667',a,1.9);
    break;
   case 14:
    s+=nylon+folds+slash+P('M17 480L95 495L96 513L19 500Z',l,.45)+
     soft('M15 479L96 495M18 500L90 512M8 605L51 617M94 584L45 610M20 623L58 637')+
     L('M16 513L59 523L94 505',a,3)+rib;
    break;
   case 15:
    s+=folds+P('M48 314Q37 353 40 406Q37 447 7 440L9 331Z',a,.7)+
     L('M46 314Q35 351 37 408Q34 442 18 438M27 438Q40 457 99 457',a,5.8);
    break;
   case 16:
    s+=pleat+L('M15 445Q54 457 99 450',d,1.9)+P('M15 445Q57 457 99 450V470H15Z',l,.36);
    break;
   case 23:
    s+=pleat+P('M46 360L41 657L14 685Q38 483 46 360ZM80 336L86 675L72 675Q81 557 80 336',d,.45)+L('M7 660Q42 674 99 667',l,1.7);
    break;
  }
  body=pair(cutout(half,s))+pockets();
  if(i===8){
   const distressed=(x,y,j,w)=>G('translate('+x+' '+y+') rotate('+j+') scale('+w+' 1)',
    P('M-19 0L20-1L16 9L-17 8Z',dark,.61)+repeat(4,n=>L('M-20 '+(n*2.7)+'l'+(36+n*2)+' 0',white,1.52,.88,'6 2 9 .5')));
   body+=distressed(57,498,-6,1)+distressed(53,586,3,.52)+distressed(139,439,4,.65)+distressed(144,482,8,.95)+distressed(141,496,-4,.71);
  }
  if(i===5||i===14){
   body+=pair(G('translate('+(i===5?23:19)+' 405) rotate(4 22 36)',
     P('M0 0H43L46 67L36 72H-2Z',d)+P('M1 0H39V67H0Z',panel)+P('M15 10H25L28 66H12Z',d,.43)+
     soft('M12 67L16 22M28 66L25 22')+P('M-3-3H43V18L19 25L-3 19Z',d)+P('M-3-4H43V13L19 22L-3 16Z',b)+
     slip('M-1 11L19 18L41 10M5 66H35',l)+stud(19,13,a,2.6)));
   if(i===14)body+=pair(L('M22 498Q6 497 14 546Q23 531 26 505',a,3)+P('M13 514H23V525H13Z',d)+L('M14 518H22',white,2));
  }
  if(i===10)body+=G('translate(142 397) rotate(-5)',P('M-22-13H22V13H-22Z',a)+E(0,0,17,12,white)+E(0,0,16,11,'#cc1936')+
    L('M-4-7Q13-10 10 0T-4 7', '#ffdc23',2.7)+P('M-17-4H22L17 4H-22Z','#00365d')+
    '<text transform="skewX(-17)" y="2.3" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="900" font-family="Georgia,serif" textLength="31" lengthAdjust="spacingAndGlyphs">Dickies</text>');
  if(i===7)body+=G('translate(144 370)',P('M-8 9L-2-9L5-3L4 0L-1-3L-4 9ZM-1 9L3 3L7 9Z',a));
  if(i===11)body+=G('translate(135 383)',P('M-13 6L-16 1L-11-2L-6 6ZM-3 6L-10-6L-5-9L4 6ZM7 6L-4-14L1-17L15 6Z',a));
  if(i===12)body+=P('M123 379C116 394 127 399 133 395L161 379L134 388Q121 393 123 379Z',a);
 }else{
  const outline='M43 302Q35 319 31 350'+skirt[i]+'Q165 319 157 302Z';
  let s=P(outline,panel);
  if(i===17||i===21){
   const y=i===17?462:449;
   if(i===17)s+=P(outline,plaid());
   s+=repeat(9,n=>{
    const x=34+n*16,end=11+n*20.5;
    return P('M'+x+' 317L'+end+' '+y+'h8Z',dark,.31)+L('M'+(x+2)+' 318L'+(end+9)+' '+y,white,2.1,.39)
   });
   s+=L('M10 '+(y-14)+'Q100 '+(y+3)+' 190 '+(y-14),a,i===21?5:1.75);
   if(i===21)s+=L('M10 427Q100 444 190 427',a,2);
  }else if(i===19){
   s+=P('M32 587L59 326L127 324L70 589Z',white,.06)+soft('M36 359L61 347L69 587')+
    repeat(5,n=>stud(61,342+n*26,a,3.45))+L('M70 589L60 464L61 326',a,1.2)+L('M83 325L130 343L169 342',a,1.7);
  }else if(i===20){
   s+=pockets()+P('M85 324H105V465H85Z',d,.28)+slip('M86 328V457M105 328V457M20 449Q100 464 180 449')+
    repeat(5,n=>stud(96,341+n*25,gold,2.8))+pair(P('M33 374H73L69 426L50 433L29 427Z',d,.49)+slip('M34 380H69L66 423L50 430L32 424Z'));
  }else{
   const hem=i===3?558:659;
   s+=repeat(8,n=>{
    const x=35+n*18.5,q=8+n*25.5;
    return P('M'+x+' 313Q'+(x+6)+' 445 '+q+' '+hem+'h14Z',dark,.13)+L('M'+(x+3)+' 321Q'+(x+5)+' 407 '+(q+15)+' '+hem,white,2,.19)
   });
   if(i===3)s+=P('M37 325L132 367L68 564L185 553L168 322Z',d,.34)+L('M29 324L132 367L68 564',a,2.7)+
    repeat(3,n=>stud(128-n*8,375+n*25,a,3.4))+L('M7 547Q57 562 99 551T191 546',a,2);
   if(i===18)s+=L('M1 638Q30 632 59 644T114 643T154 641T199 638',a,4)+L('M1 630Q30 624 59 636T114 635T154 633T199 630',a,1.6)+
    repeat(6,n=>G('translate('+(33+n*22)+' '+(421+n%3*42)+') rotate('+(-22+n*9)+')',L('M0 24V-19',a,1.4)+repeat(4,k=>G('translate(0 '+(k*8-16)+') scale('+(k%2?1:-1)+' 1)',P('M0 0Q1-9 9-9Q8-2 0 0',a)))));
   if(i===22){
    s+=repeat(3,n=>{
     const x=19-n*5,y=[445,532,648][n],seam='M'+x+' '+y+'Q100 '+(y+15)+' '+(200-x)+' '+y;
     return L(seam,dark,12,.2)+L(seam,a,7,.93)+L(seam,b,2)+G('translate(0 5)',L(seam,a,4,.93,'2 5'))
    })+repeat(8,n=>P('M'+(16+n*22)+' 546l-8 96 14 1ZM'+(21+n*20)+' 456l-7 74 14 1Z',dark,.15));
   }
  }
  body=cutout(outline,s);
 }
 return '<defs>'+defs+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+body+waist()+'</g>';
}
bottoms.palette=palette;
window.piqueBottoms=bottoms;
})();
