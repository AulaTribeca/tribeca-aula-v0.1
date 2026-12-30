/* Pique · Figuras de hombro adaptadas de las referencias aportadas.
   Origen en la costura, para que las patas se mantengan sobre el hombro. */
;(()=>{
'use strict';
const outline='#402437',white='#fffcf3';
const path=(d,c,s='',w=2.2)=>'<path d="'+d+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const shape=(d,c,w)=>path(d,c,outline,w);
const line=(d,w=2,c=outline)=>path(d,'none',c,w);
const oval=(x,y,w,h,c,s='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="1.7"':'')+'/>';
const dot=(x,y,r,c)=>oval(x,y,r,r,c);
const wrap=(xy,p)=>'<g transform="'+xy+'">'+p+'</g>';
const iris=(x,y,eevee=false,closed=false)=>{
 if(closed)return wrap('translate('+x+' '+y+')',line('M-6 2Q0-8 6 2',3.3));
 return wrap('translate('+x+' '+y+') scale(1 '+(eevee?1.44:1)+')',
   oval(0,0,6.6,7.2,'#271a29')+path('M-5 1Q0 6 5 1Q4 6 0 6T-5 1',eevee?'#bc7355':'#895046')+
   oval(-1.9,-3.3,2.4,2.65,white)+dot(2.6,2.9,1,white))
};
function pikachu(smile){
 const sun='#ffdd42',warm='#f6aa27',light='#fff385',dark='#2d2031';
 // Cola en zigzag, orejas de punta negra, patas abiertas.
 let art=shape('M14-18L34-33 23-45 54-86Q61-72 60-50L39-42 47-31 19-9Z',sun,2.7)+
   path('M17-18L34-32 31-37 37-35 39-39 42-35 44-37 47-31 19-10Z','#9a4f2f')+
   path('M26-45L54-82 53-75 31-44Z',light)+
   shape('M-21-83Q-48-89-55-111Q-30-112-9-92Z',sun,2.7)+
   path('M-54-110Q-49-100-40-94L-39-109Q-48-111-54-110Z',dark)+
   path('M-39-95L-22-86-18-90Q-31-90-39-100Z',warm)+
   shape('M6-89Q12-111 39-120Q38-101 18-81Z',sun,2.7)+
   path('M37-118Q28-115 23-110L32-101Q38-112 37-118Z',dark)+
   path('M16-85L30-101Q24-98 17-92L12-89Z',warm);
 art+=shape('M-22-43Q-28-32-26-20Q-35-5-17-4Q-4-1 16-4Q34-5 24-24Q24-37 14-45Z',sun,2.8)+
  path('M-24-14Q-2-4 23-18L25-10Q9-1-21-6Z',warm)+
  path('M-25-38Q-13-25 16-31L17-47Z',warm)+
  shape('M-21-41Q-29-34-16-26Q-11-23-9-28L-7-28Q-7-35-16-40',sun,1.9)+
  shape('M16-41Q26-31 9-25Q5-24 5-28L2-28Q1-36 11-40',sun,1.9)+
  shape('M-21-4Q-27-23-33-19Q-37-15-30-6Q-25 0-21-4Z',sun)+
  shape('M17-4Q25-22 31-17Q33-12 25-5Q19 1 17-4Z',sun)+
  line('M-32-18L-29-14M-30-19L-27-15M30-15L27-12M28-17L25-14',1.25,'#af5a31');
 art+=shape('M-35-65C-35-85-22-96-6-96Q24-96 25-66C31-46 17-39-5-39C-27-39-41-47-35-65Z',sun,2.8)+
  path('M-33-58Q-25-40-3-43Q20-44 25-60Q26-38-5-40Q-35-40-33-58Z',warm)+
  path('M-29-77Q-22-97 2-93Q-19-91-29-77Z',light)+
  oval(-30,-55,6.3,7.1,'#f14336','#b03529')+oval(19,-55,6.8,7.1,'#f14336','#b03529')+
  iris(-20,-69,false,smile)+iris(8,-69,false,smile)+
  path('M-8.6-62Q-6-63-3.6-62Q-6-58-8.6-62',dark)+
  shape('M-13-56Q-6-56-6-59Q-4-56 2-56Q0-46-6-46Q-12-46-13-56Z','#7e3043',1.5)+
  path('M-11-51Q-7-55 0-52Q-5-42-11-51Z','#ff9795')+
  line('M-15-57Q-11-54-6-58Q-1-54 4-57',1.65);
 return art;
}
function eevee(smile){
 const fur='#cb8c49',lit='#edb864',amber='#a45f35',cream='#ffefc0',shadow='#e8bd80';
 let art=shape('M15-38C28-73 47-56 56-83C69-34 47-19 20-23Z',fur,2.7)+
  path('M27-44Q47-64 56-79Q63-52 53-44L55-51L49-44L50-50L41-44L44-50L34-47Z',cream)+
  path('M26-37Q42-27 56-45Q46-21 25-25Z',amber)+
  shape('M-22-37Q-24-14-15-9L14-7L27-9C33-15 29-34 11-44Z',fur,2.6)+
  path('M10-20Q19-12 27-25L29-14L24-9L12-9Z',amber)+
  shape('M-20-26L-21-8Q-23-2-17-2Q-8-1-8-8L-5-20M-2-21L-4-7Q-5-1 2-1Q9-1 10-7L14-27',fur,2.1)+
  line('M-18-3L-18-6M-14-3L-14-6M0-2L0-5M4-2L4-5',1.25,'#744230')+
  shape('M-20-53Q-36-48-36-30L-32-33Q-29-23-17-23L-19-27Q-14-19-6-15L-7-20Q2-14 15-24L12-19Q24-23 27-35L30-29Q32-50 13-54Z',cream,2.5)+
  path('M-33-41Q-19-33-5-40Q7-36 25-46L30-34L26-38Q23-27 16-25L19-34Q13-24 4-22L8-30Q-3-17-17-32L-15-26Q-24-26-28-37L-30-32Z',shadow)+
  path('M-25-39Q-18-34-7-38L2-36Q17-37 19-43Q13-29 1-27L3-34Q-3-28-9-24L-10-30L-15-27L-16-32Z',cream);
 // Orejas anchas con interior oscuro y mechones dentados.
 art+=shape('M-31-73Q-53-88-46-121Q-25-106-21-82L-15-77Z',fur,2.6)+
  path('M-33-82Q-46-93-44-114Q-31-99-29-89L-28-84L-32-87Z','#492732')+
  path('M-40-109L-34-89L-38-94L-36-88Q-43-98-40-109','#79443a')+
  shape('M8-80Q24-105 55-102Q33-71 14-69Z',fur,2.6)+
  path('M14-79Q31-98 48-98Q36-81 19-77L24-82L17-78L19-82Z','#452636')+
  path('M26-86Q40-95 46-96Q37-87 30-85L33-89Z','#824735');
 art+=shape('M-34-68Q-33-84-19-88L-23-94L-11-89L-13-96L-1-89L4-94L6-88Q23-81 22-62Q20-42-6-42Q-36-42-34-68Z',fur,2.7)+
  path('M-31-71Q-27-85-14-85L-18-90L-6-85L-9-91L1-85L3-90L6-85L13-80Q-15-90-31-71Z',lit)+
  path('M-32-61Q-25-48-8-48Q12-47 20-63Q20-43-6-43Q-29-43-32-61Z',amber)+
  iris(-21,-65,true,smile)+iris(6,-65,true,smile)+
  oval(-8,-57.7,2.6,1.5,'#35202a')+
  (smile?shape('M-15-53Q-8-51-2-54Q-7-42-15-53','#a04650',1.5)+path('M-12-51Q-7-53-5-51Q-8-47-12-51','#ffac9e'):line('M-15-53Q-12-51-9-53Q-6-54-3-52Q-1-52 0-54',1.8));
 return art;
}
const portraits={16:[pikachu(false),pikachu(true)],17:[eevee(false),eevee(true)]};
function companion(i,cheer=false,ear=0){
 if(!portraits[i])return '';
 const fit=ear===18||ear>=10?'translate(154 166) scale(.415)':ear?'translate(154 165) scale(.46)':'translate(154 163) scale(.5)';
 return '<g transform="'+fit+'">' +oval(-1,-1,26,5,'#25132152')+
  '<g class="pva-perched">'+portraits[i][+cheer]+'</g></g>';
}
companion.tile=i=>'<svg class="pva pva-still" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="-76 -134 152 146" stroke-linecap="round" stroke-linejoin="round">'+
 (portraits[i]?oval(0,-1,29,4,'#4024371f')+portraits[i][0]:oval(0,-61,32,32,'none','#668076')+line('M-23-38L23-84',3,'#668076'))+'</svg>';
window.piquePartner=companion;
})();
