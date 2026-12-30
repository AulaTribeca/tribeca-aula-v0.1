/* Pique · Complementos adaptados a las proporciones de cada retrato. */
;(()=>{
'use strict';
let seq=0;
const ink='#281f29', white='#fffdf8',
 P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>',
 E=(x,y,r,s,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'" opacity="'+o+'"/>',
 G=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
 pair=a=>a+G('translate(200 0) scale(-1 1)',a),
 mix=(x,y,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-q)+parseInt(y.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join(''),
 valid=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
function cap(color='#ffda44',sizeX=1,sizeY=1){
 const c=valid(color,'#ffda44'), shade=mix(c,'#591e26',.36), dark=mix(c,ink,.64),light=mix(c,white,.42);
 const id='pqc'+(++seq);
 let defs='';
 function grad(k,x,y,colors){
  defs+='<linearGradient id="'+id+k+'" x2="'+x+'%" y2="'+y+'%">'+colors.map((t,i)=>'<stop offset="'+100*i/(colors.length-1)+'%" stop-color="'+t+'"/>').join('')+'</linearGradient>';
  return 'url(#'+id+k+')';
 }
 const cloth=grad('c',97,16,[shade,c,light,c,c,shade]), peak=grad('b',90,35,[shade,c,light,c,shade]), velvet=grad('v',80,35,['#14121e','#40313b','#201a24']);
 const crown='M43 60C42 37 58 16 100 16S158 37 157 60Q100 48 43 60Z';
 const shell=P(crown,cloth)+L(crown,dark,1.1)+E(100,16,6.5,2.1,shade)+E(100,15.1,5.6,1.8,light)+
  pair(L('M94 17Q54 22 58 54',shade,1.15,.85)+L('M91 18Q53 25 56 54',light,.95,.9,'2 2'))+
  L('M69 27Q99 12 132 27',white,1.8,.26);
 // Mantener las puntas dentro del medallón cuando crece el volumen del pelo.
 const tips=G('translate(100 63) scale('+(1/sizeX)+' '+(1/sizeY)+') translate(-100 -63)',pair(G('translate(-9 2.4) skewX(6)',
  E(65,31,9.3,4.7,dark,.24)+
  P('M57 32C54 26 54 16 57 11Q59 7 63 10Q75 18 76 27Q69 34 57 32Z',cloth)+
  L('M57 32C54 26 54 16 57 11Q59 7 63 10Q75 18 76 27',dark,1.12)+
  P('M55.2 22C55 16 56 11 58 9.5Q61 6 69.8 15.6Q61 17 55.2 22Z',velvet)+
  L('M58 25Q60 28 59 30',white,2,.48)+L('M57 32Q65 34 76 27',shade,1.25)
 )));
 const eye=E(80,34.8,5.55,5.9,light)+E(80,34,5.3,5.7,ink)+E(80.8,36.3,3.8,2.3,'#76422a',.6)+E(78.7,32.45,2.04,2.15,white);
 const face=pair(eye+E(68,45.1,6.1,6.4,'#c52d30')+E(68.4,44.3,5.65,5.7,'#ef4238')+L('M65 43l1-1',white,1.2,.6))+
  L('M90 42.6Q94 47.6 100 43Q106 47.6 110 42.6',light,3.8,.72)+
  L('M97.3 37.2Q100 36 102.7 37.2Q100 42 97.3 37.2',light,1.4,.74)+
  P('M97.3 37.2Q100 36 102.7 37.2Q100 42 97.3 37.2',ink)+
  L('M90 42.6Q94 47.6 100 43Q106 47.6 110 42.6',ink,2.1);
 const visor='M43 56Q100 44 157 56C178 67 162 71 145 67Q100 57 55 67C38 71 22 67 43 56Z';
 const bill=G('translate(0 2.4)',P(visor,dark))+P(visor,peak)+L(visor,shade,1.1)+
  L('M43 57.4Q100 46 157 57.4',light,1.15)+L('M39 64Q100 52 161 64',dark,1.1,.42,'2.1 2.3')+
  L('M39 67Q45 68 55 66Q80 60 101 61',white,1.2,.5);
 return '<defs>'+defs+'</defs>'+shell+tips+face+bill;
}
function earrings(color='#ef3949',ex=45,y=106){
 const c=valid(color,'#ef3949'),gold='#eabc62';
 const hook=L('M0 0V7',ink,2.4)+L('M0 0V7',gold,1.5)+E(0,0,2.9,2.9,'#694331')+E(0,0,2.2,2.2,gold)+E(-.6,-.6,1.07,1.07,white);
 const orb=E(0,0,10,10,ink)+E(0,0,8.85,8.85,'#dcd5e0')+P('M-8 0H8.85A8.85 8.85 0 0 1-3.4 8.18Q-7.5 5.3-8 0',white)+
   P('M-8.85 0A8.85 8.85 0 0 1 8.85 0Z',mix(c,ink,.27))+P('M-7.8 0Q-7.9-6.2-3.4-8.18A8.85 8.85 0 0 1 8.85 0Z',c)+
   L('M-8.7 1.2Q0-1.6 8.7 1.2',ink,2.2)+E(.9,-.15,3.85,3.85,ink)+E(.9,-.15,2.35,2.35,white)+E(.7,-.26,1.45,1.45,'#e1e3e7')+
   E(-4.3,-4.8,1.85,1.45,white,.92);
 return pair(G('translate('+ex+' '+y+')',hook+G('translate(-.6 16.3) rotate(-7)',orb)));
}
window.piquePokeWear={cap,earrings};
})();
