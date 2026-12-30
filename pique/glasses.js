/* Pique · Gafas de fiesta. Las coordenadas comparten el eje de las monturas clásicas. */
;(()=>{
'use strict';
let serial=0;
const ink='#1c1626',white='#fffcf2';
const mix=(s,t,v)=>'#'+[1,3,5].map(k=>Math.round(parseInt(s.slice(k,k+2),16)*(1-v)+parseInt(t.slice(k,k+2),16)*v).toString(16).padStart(2,'0')).join('');
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const L=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const E=(x,y,r,s,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'" opacity="'+o+'"/>';
const C=(x,y,r,c,o=1)=>E(x,y,r,r,c,o);
const G=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const pair=s=>s+G('translate(200 0) scale(-1 1)',s);
const spark=(x,y,k)=>G('translate('+x+' '+y+') scale('+k+')',P('M0-6Q.6-.6 5 0Q.6.6 0 6Q-.6.6-5 0Q-.6-.6 0-6Z',white));
// Espiral de Arquímedes con puntos de control tangentes cada cuarto de vuelta.
const spiral=(()=>{
 const step=Math.PI/2,slope=16.95/(10*step);
 const point=(j,t=0)=>{
  const u=j*step,r=.3+slope*u,c=Math.cos(u),s=Math.sin(u);
  return [(r*c+t*(slope*c-r*s)).toFixed(2),(r*s+t*(slope*s+r*c)).toFixed(2)].join(' ');
 };
 return 'M'+point(0)+Array.from({length:10},(_,j)=>'C'+point(j,step/3)+' '+point(j+1,-step/3)+' '+point(j+1)).join('');
})();
function glasses(i,frame){
 if(!Number.isInteger(i)||i<0||i>2)return '';
 const b=typeof frame==='string'&&/^#[a-f0-9]{6}$/i.test(frame)?frame:glasses.palette[i];
 const D=mix(b,ink,.45),K=mix(b,ink,.74),H=mix(b,white,.43);
 const key='pq-party-'+(++serial)+'-';
 let defs='',s='';
 const grad=(k,stops,attr='x2="20%" y2="100%"',type='linearGradient')=>{
  defs+='<'+type+' id="'+key+k+'" '+attr+'>'+stops.map(([p,c])=>'<stop offset="'+p+'%" stop-color="'+c+'"/>').join('')+'</'+type+'>';
  return 'url(#'+key+k+')';
 };
 const B=grad('frame',[[0,H],[16,b],[49,b],[72,D],[91,b],[100,D]]);
 const bridge=(d,w)=>L(d,K,w+1.5)+L(d,b,w)+L(d,H,.85,.58);
 const arms=(d)=>pair(bridge(d,3.8));
 const glint=(x,y)=>C(x,y,1.35,K)+C(x-.2,y-.25,.93,white,.94);
 function rim(d,fill,opacity,width){
  return P(d,fill,opacity)+L(d,K,width+1.9)+L(d,B,width);
 }
 if(i===0){
  const nose=grad('nose',[[0,'#ffd3ab'],[45,'#f69d7f'],[76,'#dd6855'],[100,'#9b423b']],'cx="35%" cy="35%" r="66%"','radialGradient');
  const bridgeNose=grad('bridge',[[0,'#a74e3f'],[20,'#eb8673'],[41,'#ffc397'],[65,'#ef8f6c'],[100,'#b55447']],'x2="100%" y2="0%"');
  const hair=grad('hair',[[0,'#2d2026'],[30,'#503331'],[61,'#241925'],[100,'#130e1b']]);
  const ring='M54 94A19.9 18.5 0 1 0 93.8 94A19.9 18.5 0 1 0 54 94Z';
  s=arms('M46 86L55 89')+bridge('M91 93Q100 86 109 93',5.7)+
   pair(rim(ring,'#e1faff',.12,4.2)+L('M60 86Q69 74 84 81',white,1.1,.68)+glint(55,89)+
     P('M50 72L55 73 50 68 59 69 57 64 66 66 66 61 74 65 76 60 81 66 84 62 89 69 91 65 96 76 92 84 83 79 82 82 74 78 71 81 65 78 60 81 61 78 52 82 55 77Z',hair)+
     P('M55 71L67 75 61 69 75 76 68 66 82 76 78 67 92 80 82 77 70 76Z','#806059',.64)+
     L('M57 74L64 75M68 69L72 72M78 68L83 74M86 71L91 77','#bc9881',1.2,.53))+
   pair(P('M100 121C89 112 81 125 73 122C63 118 73 112 76 117C75 109 60 112 65 124C69 135 89 132 100 126Z',ink,.26)+
     P('M101 121C87 112 83 125 73 121C66 118 71 111 76 116C76 109 63 109 64 120C65 131 82 134 100 125Z',hair)+
     P('M99 122Q89 117 81 125Q92 122 95 125Q78 133 68 124Q73 130 82 130L79 132 90 129 88 131 101 125Z',ink)+
     L('M68 116Q65 124 79 125M83 125L90 122','#947269',1.3,.74))+
   P('M95 92Q100 89 105 92L109 106C124 117 107 124 100 124C94 124 77 117 91 106Z','#733332',.76)+
   P('M95 92Q100 89 105 92L110 113H90Z',bridgeNose)+
   E(100,112.6,14.4,10.9,nose)+
   pair(E(91.4,117.7,3.5,1.6,'#7b3737',.91)+L('M88 115Q88 117 92 115','#e67f68',1.3))+
   E(96,107.8,4.8,2.4,'#ffe5bf',.84)+C(102.6,107.4,1.03,white,.91)+L('M98 95L97 101',white,1.65,.49);
 }else if(i===1){
  const prism=grad('prism',[[0,'#572a70'],[26,'#d34783'],[51,'#f39c77'],[54,'#ffd77c'],[64,'#ac5b85'],[100,'#432356']],'x2="10%" y2="100%"');
  const star='M74 68L81 84 98 86 85 98 89 115 74 106 59 115 63 98 50 86 67 84Z';
  s=arms('M44 86L55 88')+bridge('M91 92Q100 86 109 92',4.4)+
    pair(rim(star,prism,.85,4.4)+L('M54 86L68 84 74 71 80 84 92 86',white,1.3,.78)+
     L('M60 111L74 103 85 110',H,1.25,.84)+L('M65 98L64 105',white,1.1,.8)+
     glint(54,88)+C(74,70.5,1.1,white))+
    P('M63 93L67 87 69 87 74 78 76 83 66 98ZM117 93L122 86 125 85 120 96Z',white,.66)+
    P('M69 100L78 86 80 87 70 102ZM121 101L131 86 134 88 124 103Z',white,.31)+
    spark(58,85,1.25)+spark(87,109,.93)+spark(137,85,1.19)+spark(117,104,.82);
 }else{
  const glass=grad('glass',[[0,'#ffffff'],[62,'#f9f8f2'],[100,mix(b,white,.68)]],'cx="38%" cy="38%" r="65%"','radialGradient');
  const ring='M53 94A21 21 0 1 0 95 94A21 21 0 1 0 53 94Z';
  s=arms('M45 87L54 89')+bridge('M94 93Q100 88 106 93',4.4)+
    pair(rim(ring,glass,1,3.55)+
     G('translate(74 94) rotate(25)',L(spiral,K,3.7)+L(spiral,D,2.9)+C(.2,0,2.08,D))+
     L('M59 85Q65 76 74 77',white,2.1,.71)+
     L('M63 81L66 79M68 78L70 78',white,1.1,.71)+glint(54,88));
 }
 return '<g stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+s+'</g>';
}
glasses.palette=['#302534','#f4be40','#6b40ca'];
window.piqueFunnyGlasses=glasses;
})();
