/* Pique · Monturas y joyería. Las dos orejas comparten el anclaje del retrato. */
;(()=>{
'use strict';
let n=0;
const ink='#20192f',light='#fff9f0',
 P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 L=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>',
 G=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
 C=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',
 pair=s=>s+G('translate(200 0) scale(-1 1)',s),
 mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join(''),
 gleam=(x,y,r=1)=>G('translate('+x+' '+y+') scale('+r+')',P('M0-6Q.6-.7 5 0Q.6.7 0 6Q-.6.7-5 0Q-.6-.7 0-6',light));
function gradient(cols,draw){
 const id='pqat'+(++n);
 return '<defs><linearGradient id="'+id+'" x1="0%" y1="0%" x2="46%" y2="100%">'+
 cols.map((col,i)=>'<stop offset="'+100*i/(cols.length-1)+'%" stop-color="'+col+'"/>').join('')+
 '</linearGradient></defs>'+draw('url(#'+id+')')
}
function glasses(i,b){
 const lo=mix(b,ink,.68),hi=mix(b,light,.59),metal=mix(b,'#fff6bc',.51);
 const bar=(d,w)=>L(d,lo,w+1)+L(d,b,w)+L(d,hi,w*.28);
 const stud=(x,y)=>C(x,y,1.52,lo)+C(x-.2,y-.4,1.1,metal)+C(x-.5,y-.7,.5,light);
 const arms=pair(bar('M45 87L57 86',2.4));
 if(i===23){
  // Montura de lectura estrecha en acetato de carey.
  const rim='M54 84Q66 80 94 85L93 94Q92 101 81 101H69Q57 101 56 93Z';
  return arms+bar('M93 89Q100 86 107 89',2.5)+pair(
   P(rim,'#fae2cf',.19)+L(rim,lo,3.8)+L(rim,b,2.4)+
   P('M50 83Q67 79 95 83L94 87Q68 83 52 89Z',b)+
   L('M56 84l4-.7M67 83l2-.3M73 82.4l6 1M87 84l3 .2M64 99l5 1',metal,1.9,.7)+
   L('M55 86L59 85M71 83L74 83M84 84H86M89 99L90 97',lo,2.4)+
   L('M65 94L71 87M71 92L74 89',light,1.4,.78)+stud(54,85));
 }
 if(i===24){
  // Lentes deportivas envolventes con reflejos tornasolados.
  const lens='M48 84Q65 78 100 83Q135 78 152 84L144 99Q142 104 129 105Q112 106 105 95Q100 88 95 95Q88 106 71 105Q58 104 56 99Z';
  return arms+gradient([ink,b,'#c7fcff',b,mix(b,'#cb3aff',.6),lo],g=>
   P(lens,g)+L(lens,lo,1.6)+pair(P('M45 82Q73 76 101 81L100 87Q72 81 50 89Z',lo)+
   L('M48 83Q72 77 100 83',hi,2)+P('M63 84L85 84L66 102L58 96Z',light,.21)+
   L('M63 98L78 86M80 89L71 99',light,1.5,.57)+stud(52,85))+
   L('M95 95Q100 88 105 95',lo,2.6))
 }
 if(i===25){
  const rim='M54 87C54 78 87 78 93 88C103 105 60 112 54 87Z';
  return arms+bar('M94 91Q100 87 106 91',3)+gradient([ink,lo,'#685169'],g=>
   pair(P(rim,g)+L(rim,lo,6.6)+L(rim,b,5.1)+L('M55 85Q70 76 89 84',hi,1.6,.88)+
   P('M60 88Q67 82 75 84L62 96Z',light,.24)+stud(54,86)+stud(57,86)))
 }
 const rim='M55 88Q56 80 74 80Q94 80 94 90C94 108 56 110 55 88Z';
 return arms+bar('M94 90Q100 86 106 90',1.8)+pair(
  P(rim,'#ffeeeb',.15)+L(rim,b,1.3)+L('M56 86Q65 78 85 81',hi,1.8)+
  L('M63 96L72 84M71 91L75 86',light,1.6,.75)+stud(56,87)+stud(92,88)+gleam(58,84,.82))
}
glasses.palette=['#86452c','#377ec4','#ae163c','#c09a53'];
function earrings(i,b,ex,y){
 const lo=mix(b,ink,.52),hi=mix(b,light,.68),gem=mix(b,'#fff2bd',.72);
 const bead=(x,y,r,col=b)=>C(x,y,r+.52,lo)+C(x,y,r,col)+C(x-.31*r,y-.38*r,.33*r,light);
 return gradient([lo,hi,b,gem,b,lo],g=>{
  const loop=(d,w)=>L(d,lo,w+1.25)+L(d,g,w);
  const bow=P('M0 5C-16 -5-16 17 0 8C16 17 16-5 0 5Z',g)+
   L('M-3 6L-7 5M3 6L7 5',lo,1.25)+P('M0 7Q-1 16-8 20L-7 16L-10 15L-2 7ZM1 7Q2 14 8 17L5 18L4 22L-1 7Z',b)+bead(0,6,2.3);
  const a=i===19?loop('M0 0C11 9 2 22-6 15Q-14 3-2 0',5.5)+L('M-8 6Q-10 12-5 15',light,1.7)+bead(0,0,2.7)+bead(-7,-5,2.1):
   i===20?bead(0,0,2.3)+bow:
   i===21?loop('M0 0V10',1.3)+bead(0,0,2.6)+P('M0 3L3 10L11 11L5 16L6 24L0 19L-6 24L-5 16L-11 11L-3 10Z',lo)+
    P('M0 4L2 11L10 11L4 16L5 22L0 18L-5 22L-4 16L-10 11L-2 11Z',g)+gleam(-1,13,.83):
   loop('M-10-13Q-18 2 0 1M-10-11Q-20 10 0 3',1.1)+loop('M-12-15L-6-12M-12-12L-7-10',2.3)+
    bead(0,1,3.2)+bead(-7,-5,1.7)+loop('M0 1V16',1.4)+bead(0,16,5.4,'#fff0e4')+gleam(-2,13,.75);
  return pair(G('translate('+ex+' '+y+')',a))
 })
}
earrings.palette=['#eeb74d','#ef75a6','#becff2','#d7ad52'];
window.piqueExtras={glasses,earrings};
})();
