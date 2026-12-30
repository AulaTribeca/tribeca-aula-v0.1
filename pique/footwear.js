/* Pique · Calzado a dos tintas. La suela apoya en y=730 y el tobillo en x=54. */
;(()=>{
'use strict';
let serial=0;
const palette=[
 ['#fffdf3','#84aea0'],['#e1e6f4','#5056bf'],['#89503e','#ead39f'],
 ['#cb8052','#ffddb1'],['#b32548','#efb978'],['#874735','#dfb26c'],
 ['#303146','#b4a1a1'],['#c79051','#8f3738'],['#5d315a','#f7a5bc'],
 ['#ba3840','#fffaf0'],['#302e37','#fdf7e9'],['#2e344b','#fffaf0'],
 ['#faf8ee','#bf292e'],['#222630','#f1f1e7'],['#4d2830','#eab963'],
 ['#edc0b9','#8b354b'],['#323042','#a67d62'],['#272232','#d2d7e3']
];
const ink='#1a1628',milk='#fffcf3',rubber='#343042',silver='#d6d9e3',
 mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join(''),
 light=(c,t=.38)=>mix(c,milk,t),shade=(c,t=.36)=>mix(c,ink,t),
 paint=(c,f)=>/^#[0-9a-f]{6}$/i.test(c)?c:f,
 P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>',
 E=(x,y,r,s,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'" opacity="'+o+'"/>',
 G=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
 at=(x,y,s)=>G('translate('+x+' '+y+')',s),
 repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),
 stitch=(d,c=milk)=>L(d,c,.83,.76,'1.2 1.65'),
 stud=(x,y,r,c)=>E(x,y,r+.38,r+.38,ink,.88)+E(x,y,r,r,c)+E(x-.23*r,y-.38*r,r*.48,r*.36,milk,.9);
function footwear(i,base,accent,skin){
 if(!Number.isInteger(i)||!palette[i])return '';
 const b=paint(base,palette[i][0]),a=paint(accent,palette[i][1]),k=paint(skin,'#e1a27b');
 const d=shade(b),h=light(b),dd=shade(b,.7),aa=shade(a,.45),metal=light(a,.45);
 const cut=(s,c=b)=>P(s,c)+L(s,shade(c,.74),1.08,.94);
 const strap=(d,c,w)=>L(d,shade(c,.7),w+1.35)+L(d,c,w);
 const rim=(s,c=h)=>L(s,c,1.45,.82);
 const buckle=(x,y,z=1)=>G('translate('+x+' '+y+') scale('+z+')',
    L('M-3.8-3.2H3.8V3.2H-3.8Z',ink,2.9,.68)+L('M-3.8-3.2H3.8V3.2H-3.8ZM0 0H4',a,1.85)+L('M-3-3.5H1',metal,1));
 const foot=P('M41.5 18H66.5V40C64 47 53 48 43 50Q26 57 17 51Q13 45 21 41L32 35Q40 30 41.5 22Z',k)+P('M43 32Q53 36 66 23L67 39Q63 44 43 48L19 48Z',shade(k),.5);
 const sole=(tone=milk,under=rubber)=>cut('M12 47Q30 49 69 44L69 56Q58 59 45 57Q31 61 14 58Q9 56 12 47Z',under)+
  cut('M11 45Q30 48 69 43V53Q45 55 33 57Q8 60 11 45Z',tone)+
  L('M13 49Q27 54 68 47',shade(tone,.32),1)+L('M17 55Q26 56 43 53',light(tone,.74),1.15);
 const toe=(tone=milk)=>cut('M12 47C11 37 26 34 31 39Q37 42 37 50Q23 54 12 47Z',tone)+
  L('M16 43Q24 38 29 41',light(tone,.85),1.7)+stitch('M33 42Q36 46 35 50',shade(tone));
 const lace=(x,y,c)=>at(x,y,stud(-.2,.2,1.52,silver)+stud(10.2,-.4,1.5,silver)+
  L('M0 .6Q5-1 10-.4',shade(c,.64),3)+L('M0 0Q5-1.6 10-.8',c,1.85));
 const laces=(c=milk,n=4)=>repeat(n,j=>lace(27.5+j*3.25,37-j*4.05,c));
 const runner=(color=b)=>cut('M12 47Q10 40 22 37Q37 30 39 17Q44 13 48 20Q57 26 65 18Q71 18 69 46Q39 50 34 51Q22 53 12 47Z',color)+
   P('M14 46Q36 51 41 39Q54 42 68 32V45Q24 55 14 46Z',shade(color),.51)+
   P('M56 26Q62 25 67 19L69 45L61 46Z',shade(color),.7)+
   L('M18 40L28 36Q42 20 42 19L49 23Q56 28 66 21',light(color),1.95)+
   stitch('M45 25L31 43M55 29L59 44',shade(color,.56));
 const block=(tone=ink)=>cut('M13 47Q37 51 70 42V59H50V56H44L42 59H13Z',tone)+
    L('M14 51Q40 54 69 47',shade(tone),3.7)+L('M16 56H41M52 56H68',milk,1,.28)+
    L('M16 59H40M53 59H69',ink,2,.95,'3 2');
 const boot=(height,top=39)=>cut('M'+top+' '+height+'Q54 '+(height-4)+' 70 '+height+'L69 22Q67 27 70 31V45Q46 51 32 51Q8 53 13 42Q16 38 26 37Q42 30 39 15Z')+
  P('M61 '+height+'L69 '+height+'L68 22L69 43L56 46L60 27Z',dd,.74)+
  L('M'+(top+4)+' '+(height+4)+'L44 14Q46 32 28 38',h,2.3,.77)+
  P('M14 44Q35 50 51 36L69 33V45Q16 56 14 44Z',d,.72)+
  rim('M17 42Q22 39 29 40')+L('M39 24Q49 21 55 25M40 28Q46 26 50 28',dd,1.25,.84)+
  L('M'+top+' '+height+'Q55 '+(height+4)+' 70 '+height,d,3.8)+
  L('M'+top+' '+(height-1)+'Q55 '+(height+3)+' 70 '+(height-1),h,1.2);
 const dressBase=(color=ink)=>cut('M14 46Q45 48 68 40V59H53L52 55L42 56Q37 60 17 59Q11 56 14 46Z',color)+
  L('M16 55Q24 58 47 53L64 51',light(color,.35),1.25);
 const vamp=(x=42)=>cut('M14 50Q11 42 21 39L'+x+' 27Q53 36 66 24Q69 34 68 46C52 47 23 61 14 50Z')+
  P('M17 50Q29 55 45 38L68 29V46Q51 47 34 54Q19 56 17 50Z',d,.72)+
  L('M18 45Q23 41 32 41',h,2.35)+L('M45 32Q54 35 65 27',h,1.5);
 let art='',defs='';
 switch(i){
 case 0:
  art=runner()+cut('M56 24L67 18L68 28Q62 31 58 30Z',a)+
    P('M14 45Q22 38 36 44L34 50Q20 52 14 45Z',light(b,.7))+
    stitch('M16 45Q27 41 37 46Q43 48 51 42',d)+
    repeat(3,n=>E(40+n*4,40-n*1.1,.8,.8,dd))+laces(light(b,.9))+sole(b,shade(b,.46));break;
 case 1:
  art=runner()+L('M15 43Q26 39 33 46Q39 50 53 32Q55 28 68 28',dd,6.6)+
    L('M15 43Q26 39 33 46Q39 50 53 32Q55 28 68 28',a,4.7)+
    P('M59 37L67 33V46L48 48Z',a)+L('M59 41L67 38',milk,1.7)+
    L('M25 42L40 23L48 25',d,4)+laces(milk)+sole(milk,aa)+
    L('M46 51L66 48',a,3.6)+L('M51 50L60 49',metal,1.2);break;
 case 2:
  art=foot+dressBase(dd)+vamp(36)+cut('M23 39Q29 34 37 39L33 47Q23 48 20 43Z',a)+
    strap('M32 36Q43 42 54 30',b,4.9)+buckle(47,35,.76)+
    stitch('M15 48Q26 56 46 46');break;
 case 3:
  art=dressBase(dd)+foot+
    repeat(4,n=>L('M'+(18+n*3)+' 44l.5 2',shade(k,.46),1.1))+
    strap('M24 39Q32 42 33 52',b,7.3)+strap('M36 34Q45 37 48 47',b,6.4)+
    strap('M35 47Q46 38 59 28',a,5.6)+strap('M45 27L62 43',b,4.1)+
    strap('M41 20Q53 24 66 20',b,6)+buckle(58,21.6,.89)+
    L('M26 39Q34 43 34 48M39 34Q44 37 45 40',h,1.45)+
    L('M16 55Q33 59 47 53',a,1.9);break;
 case 4:case 8:{
  const wedge=i===8;
  art=P('M41.5 21H66.5V31L46 43L30 53H18L34 37Q41 29 41.5 21Z',k)+
   cut(wedge?'M13 44L43 36L67 25V59H54L52 36Q43 43 39 59H12Z':'M15 53L47 36L67 24L64 34L63 59H59L57 34Q49 35 36 57L15 59Z',dd)+
   cut(wedge?'M10 48Q15 41 32 35Q49 42 61 19L67 18L69 32C42 37 48 47 33 51Q15 53 10 48Z':'M9 55Q16 51 32 39Q47 46 60 20L66 19Q70 23 67 32C52 32 45 49 35 56Q18 60 9 55Z')+
   L(wedge?'M14 46Q20 40 29 39M44 38L59 25':'M18 53L30 44M49 40L61 26',h,1.9)+
   L(wedge?'M13 56H38M55 56H66':'M12 57Q22 59 34 56M60 56h3',a,2.4);
  if(wedge)art+=strap('M42 20L56 30M44 30L61 20',a,3)+strap('M41 15Q53 18 67 15',b,5)+buckle(59,16,.72);
  else art+=stud(34,43,2.75,a);
  break
 }
 case 5:
  art=boot(-92,32)+P('M33-92Q52-87 70-92V-77Q53-71 34-77Z',d)+
    P('M37-76L47-74L45 13L41 6Z',h,.64)+
    L('M58-73Q62-18 58 19',dd,2.2)+stitch('M60-72Q64-15 60 16',h)+
    strap('M35-66Q51-60 69-66',dd,5.75)+buckle(57,-63)+
    strap('M40 16Q55 23 68 14',dd,5.2)+buckle(55,18,.89)+
    dressBase(dd)+L('M14 49Q33 56 68 44',a,1.55);break;
 case 6:
  art=boot(-4)+P('M46-2Q52 0 62-2L60 21Q54 28 48 18Z',dd)+
    L('M49 1V16M52 1V17M55 1V18M58 1V17',a,.95,.8)+
    L('M63-4L64-10',d,4.1)+L('M63-4L64-10',a,1.5)+
    block(dd)+stitch('M15 47Q38 52 69 44',a);break;
 case 7:
  art=boot(-2,37)+strap('M38-2Q56 4 69-1',rubber,8.2)+
    P('M55 6L68 5L68 21Q59 21 54 17Z',d)+
    L('M44 6L34 38',dd,7)+
    repeat(6,n=>lace(29.2+n*2.55,36-n*5.25,a))+
    P('M13 45Q15 38 25 38Q32 40 36 49L16 51Z',rubber)+
    L('M17 43L24 40',h,1.5)+block(rubber)+L('M14 48Q22 53 68 46',b,1.8);break;
 case 9:
  art=boot(0)+L('M40 2Q54 7 69 2',a,2.2)+stitch('M51 6L32 39M66 4L66 42',a)+
    repeat(6,j=>lace(29.3+j*2.7,37.5-j*5.6,a))+
    E(57,18,8.6,8.6,shade(a))+E(57,18,8,8,a)+
    P('M57 12L58.6 16L63 16L59.5 19L60.6 23.6L57 21L53.4 23.6L54.5 19L51 16L55.4 16Z',b)+
    stud(46,39,1.65,silver)+stud(52,38,1.65,silver)+toe(a)+sole(a)+
    L('M13 52Q21 58 68 51',b,1.6);break;
 case 10:{
  const face='M12 47Q11 40 22 37Q35 31 39 20Q43 16 48 24Q54 29 66 21Q70 22 69 45C45 47 24 57 12 47Z';
  const cutId='pvaCheck'+(++serial);
  defs='<defs><clipPath id="'+cutId+'">'+P(face,milk)+'</clipPath></defs>';
  art=cut(face,b)+
   '<g clip-path="url(#'+cutId+')">'+
   G('rotate(-10 41 37)',repeat(7,row=>repeat(6,col=>P('M'+(10+(row%2)*5.5+col*11)+' '+(17+row*5.5)+'h5.55v5.55h-5.55Z',a))))+
   P('M14 48Q40 48 71 32V48L15 56Z',dd,.2)+'</g>'+
   L(face,dd,1.3)+L('M45 22L49 32',milk,4.25)+L('M48 25Q56 31 67 23',d,3)+
   sole(milk)+L('M14 53Q25 57 67 51',b,1.3);break
 }
 case 11:
  art=runner()+P('M15 42Q29 36 34 48L26 51L14 47Z',d)+
    L('M37 40C43 29 51 44 58 33Q61 30 67 29',a,4.8)+
    laces(a)+sole(a)+L('M14 53Q24 57 68 51',b,1.45);break;
 case 12:
  art=runner()+P('M12 44Q16 38 25 37L32 40Q24 39 20 43L19 48L12 47Z',a)+
    P('M52 24Q58 23 67 18L67 24L57 28Z',a)+laces(milk)+
    P('M37 35Q34 41 44 38L69 28L44 44Q30 50 37 35Z',a)+
    sole(b,aa)+L('M18 54Q29 55 44 52',a,1.55,.76);break;
 case 13:
  art=runner()+P('M14 43Q28 34 33 47L26 51L14 47Z',h,.67)+
    L('M55 24L66 20',a,4.3)+laces(milk)+
    repeat(3,n=>at(37+7.3*n,46-1.2*n,P('M0 0L8-16L13-16L5 0Z',a)))+
    sole('#ddad73','#6e422b')+L('M16 52Q29 56 66 50','#8d5337',1,.84,'1.3 1.7');break;
 case 14:
  art=foot+dressBase(ink)+vamp(35)+
    L('M16 48Q22 37 34 40Q47 42 49 29',dd,3.5)+
    stitch('M16 48Q22 37 34 40Q47 42 49 29',h)+
    strap('M28 34Q38 35 43 43',d,6.5)+
    L('M31 33L40 40',a,2.4)+stud(31,33,1.65,a)+stud(40,40,1.65,a);break;
 case 15:
  art=foot+cut('M14 49Q21 39 31 37Q43 44 61 31L67 26Q71 34 69 47Q59 48 42 55Q22 64 14 55Z')+
    L('M15 54Q22 61 41 54Q58 48 68 46',dd,2.2)+
    L('M31 37Q43 44 61 31L67 26',a,1.65)+
    rim('M19 48Q25 43 29 44')+
    L('M32 38C15 26 18 47 32 38C40 23 47 41 32 38M32 38L27 43M32 38L38 44',a,2.3)+
    stud(32,38,1.8,a);break;
 case 16:
  art=foot+dressBase(aa)+vamp(37)+cut('M31 34L39 22Q49 20 56 31L42 38Z',b)+
    repeat(3,n=>lace(32+n*2.6,35-n*4.1,d))+
    L('M24 40Q32 42 33 53',dd,1.7)+stitch('M26 40Q34 42 35 52',a)+
    stitch('M57 30L59 47',a)+L('M17 54Q25 57 38 52',a,1.6);break;
 case 17:
  art=boot(-39,35)+L('M40-33L43 14M62-32L62 13',h,1.33)+
    P('M37-32Q51-23 68-34L69-22L37-15Z',dd,.82)+
    strap('M37-27L69-15',b,7)+buckle(56,-20,1.07)+
    strap('M38-7L69-11',dd,6.5)+buckle(49,-8)+
    strap('M40 16L67 31M47 25L65 14',b,6.5)+
    E(51,23,5.1,5.1,ink)+E(51,23,4.3,4.3,a)+E(51,23,2.6,2.6,dd)+
    stud(42,17,1.6,a)+stud(63,15,1.6,a)+block()+stitch('M15 49Q37 54 68 46',a);break;
 }
 return defs+'<g stroke-linecap="round" stroke-linejoin="round">'+at(0,670,art+G('translate(200 0) scale(-1 1)',art))+'</g>'
}
footwear.palette=palette;
window.piqueFootwear=footwear;
})();
