/* Pique · La posición de cada joya se calcula sobre la aleta y la punta del dibujo. */
;(()=>{
'use strict';
// Nombre, altura de la punta, semiancho, sombra del puente, plano inferior,
// trazo lateral, fosas y luz. Los índices corresponden al vestuario guardado.
const designs=[
 ['Sutil',110,5.3,
 'M2-11Q2-4 5 0L1 2L2-1Z',
 'M-5 0Q-1 1 4 0L1 2.8H-1Z',
 '', 'M-4.9 .1l1.6 .8M2.4 1l2-.7','M-1.6-2l1.1-.6'],
 ['De botón',108,6.6,
 'M2-9Q2-5 5-3Q9 1 3 3L1 2Q5-1 2-4Z',
 'M-6.7 0Q-3 1.4 0 .4Q3 1.4 6.7 0Q4 4.5 0 4Q-4 4.5-6.7 0',
 'M-6.7 .3Q-7-2-5.3-2.7M4.6-3Q7-2 6.6 .4','M-5.5 .6Q-4 0-3.1 1.3M3.1 1.3Q4 0 5.5 .6','M-2.3-2.6Q-.5-4 1-3.1'],
 ['Recta',112,7,
 'M2-23L3-21L5-6L7.5 0L1 3L3-1Z',
 'M-7 0L.2-.7L7 0L1 3.5H-1Z',
 'M2.4-20L4.1-6.5L6-2.5','M-6.6 .1L-4.1 1.2M3.7 1.1L6.6 .1','M-1.4-12L-1.6-3'],
 ['Redonda',111,9.3,
 'M1-15Q3-10 5-7C10-6 10 .8 5 2L0 3C6 0 5-6 1-8Z',
 'M-9 .1Q-6 1-4 .4C-2 3 2 3 4 .4Q6 1 9 .1Q6 4 3 3Q0 5-3 3Q-6 4-9 .1',
 'M-9.2 0Q-10-4-6-5M6-5Q10-4 9.2 0M-3.2 2.4Q0 5 3.2 2.4',
 'M-8 .4Q-6-.1-5 1.6M5 1.6Q6-.1 8 .4','M-3.6-3.8Q-2-6 1.2-5'],
 ['Ancha',110,11.8,
 'M2-15Q3-8 9-5Q13-4 12-.6L9 1L4 .2Q5-6 2-15',
 'M-12-.2Q-8-1-4 .6H4Q8-1 12-.2Q10 3.8 5 3L2 4H-2L-5 3Q-10 3.8-12-.2',
 'M-11.8 .2Q-13-3-9-4.7M9-4.7Q13-3 11.8 .2',
 'M-10.4 .8Q-8-.3-5.6 1.7M5.6 1.7Q8-.3 10.4 .8','M-3.5-2.4Q-.8-3 1.3-2.6'],
 ['Con pecas',110,7.8,
 'M1-15Q2-6 6-4L7 0L1 3L2 0Z',
 'M-7.5 .3L-2 0L1-.8L7 .4Q-.3 6-7.5 .3',
 'M3-10L4-6','M-7 0Q-6 1-4.5 1.2M4.3 1.3L6.7 .1','M-1.6-3L-.5-4.6'],
 ['Aguileña',113,7.4,
 'M1-25Q1-19 4-16C8-11 3-9 5-6L8-1L3 1Q1 4-1 4L1-2Q4-11 2-16Z',
 'M-7-1Q-2-3 0 1L7-1L2 3Q0 5-2 3Z',
 'M2.2-22C2.5-17 6.6-15 5-10Q4-7 5-4M2 1Q.6 4-1.7 3.5',
 'M-7-.4Q-5-.8-3.6 .4M3.8 .3L6.7-.7','M-1.8-14Q-.4-10-2-6'],
 ['Respingona',107,7.9,
 'M2-13Q1-6 5-5Q10-3 7 1L2 3L4-1Z',
 'M-8 1Q-3-1 0-2.6Q3-1 8 1Q5 3 2 3L0 4L-2 3Q-5 3-8 1',
 'M-7.8 .4Q-8-1-6.8-2.2M6.5-2.4Q8-1 7.8 .4',
 'M-6.2 .9Q-4.6-1.2-2.8 .5M2.8 .5Q4.6-1.2 6.2 .9','M-2.3-4.1Q-.4-5.3 1.4-4.4'],
 ['Angular',111,8.7,
 'M2-22L4-12L6-6L9 0L4 2L-1 1L3-3Z',
 'M-9 0L-3-1L1-2L9 0L4 2.4L1.5 4H-1.5L-4 2.4Z',
 'M2-19L4-8L8.7-.7M-8.5-.3L-6.5-3.5M-1 3.7H1.5',
 'M-7.4 .3L-4 1.4M4 1.4L7.4 .3','M-2-10L-3.5-3L-1.6-3.6'],
 ['Fina y larga',113.5,5.5,
 'M.8-27L3-22L3.3-8Q3.4-4 5.6-.4L.2 3L1.5-2Z',
 'M-5.4 0L.6-.6L5 0L.4 3.2Z',
 'M1.6-24Q2.4-21 2.5-9L4.7-2M-3.6-3L-5-.6',
 'M-4.9 .2l2 .8M2.5 1l2.2-.8','M-1.6-17L-1.8-4'],
 ['Aletas marcadas',111.5,11,
 'M2-18Q3-8 7-6Q13-6 11 .4L4 1L2 3Q6-3 2-18',
 'M-11-.4Q-9-3-4 .3Q0 1.8 4 .3Q9-3 11-.4Q9 3 5 2.7Q0 6-5 2.7Q-9 3-11-.4',
 'M-10.7 1C-13-2-10-6-6.5-5.6M6.5-5.6C10-6 13-2 10.7 1M-2 3.2Q0 4.3 2 3.2',
 'M-9 .3Q-7.8-1.3-4.7 1.2M4.7 1.2Q7.8-1.3 9 .3','M-2-3.9L-.8-5.6'],
 ['Corta y fina',107,5.5,
 'M2-8L2-5L5-1L.8 2L1-1Z',
 'M-5 .3L2-1L5 .1L.5 2.6Z',
 'M1.8-8Q2-5 4.7-2L.5 .8',
 'M-4.4 .3L-2.6 .8M2.2 1l2-.9','M-1.6-3.6L-1-4.8'],
 ['Puente ancho',112,10,
 'M3-23L6-16Q5-10 8-6L10 0L4 .3L1 3Q6-6 3-23',
 'M-10-.6L-6 0H6L10-.6L5.5 3H-5.5Z',
 'M4-19L5.3-10L8-4M-5.3-10L-7-5M-3 3H3',
 'M-9.3 0Q-8 1.8-5.2 1.4M5.2 1.4Q8 1.8 9.3 0','M-3-10L-3.3-4L.3-4'],
 ['Puente cóncavo',110,8.5,
 'M4-21C2-12 1-10 6-8C10-6 9-2 7 0L2 2Q5-3 3-6C.5-9-.5-13 4-21Z',
 'M-8 0Q-5-3-1-2Q4-2 8 0L3 1.5Q0 5-3 1.5Z',
 'M3.3-19Q-.6-10 4-8Q8-7 7-4M-8 0Q-9-3-6-4',
 'M-6.9-.2Q-5-1.6-3.5-.5M3.5-.5Q5-1.6 6.9-.2M-1 2.6Q0 3 1 2.6','M-3.7-5Q-2-7 .4-6.5']
];
function nose(id,width,skin){
 const [,tip,half,bridge,base,edge,holes,highlight]=designs[id];
 const scale=[.7,.85,1,1.15,1.3][width];
 const tone=(target,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(skin.slice(i,i+2),16)*(1-t)+parseInt(target.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const ink=tone('#210d19',.77),shadow=tone('#471e28',.65),light=tone('#fff5df',.64);
 const shape=(d,c,o)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
 const line=(d,c,w,o)=>d?'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>':'';
 const spots=id===5?[[-8,-5,1.2],[-3,-7,.9],[.6,-6,1.05],[5,-5,.87],[9,-7,.96],[-6,-9,.74]].map(([x,y,r])=>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink+'" opacity=".65"/>').join(''):'';
 const art='<g transform="translate(100 '+tip+') scale('+scale+' 1)">'+
  shape(bridge,shadow,.31)+shape(base,shadow,.48)+line(edge,ink,1.15,.66)+
  line(holes,ink,id===0?1.15:1.55,.9)+line(highlight,light,1.7,.68)+spots+'</g>';
 return {tip,nw:half*scale,art}
}
nose.names=designs.map(d=>d[0]);
window.piqueNoses=nose;
})();
