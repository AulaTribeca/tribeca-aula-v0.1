/* Pique · Complementos de retrato 47–52. El ajuste a la copa y el recorte
   del pelo son comunes al resto de accesorios de cabeza. */
;(()=>{
'use strict';
let serial=0;
const ink='#1c1b32',snow='#fffdf9',oat='#fff4db';
const P=(d,c,o=1)=>'<path fill="'+c+'" opacity="'+o+'" d="'+d+'"/>',
 L=(d,c,w=1,o=1,dash='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' d="'+d+'"/>',
 E=(x,y,w,h,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+o+'"/>',
 G=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
 pair=a=>a+G('translate(200 0) scale(-1 1)',a),
 repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),
 mix=(x,y,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-q)+parseInt(y.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join('');
function hatStyles(id,color){
 if(!Number.isInteger(id)||id<47||id>52)return '';
 const b=/^#[\da-f]{6}$/i.test(color)?color:hatStyles.palette[id-47];
 const shadow=mix(b,ink,.42),deep=mix(b,ink,.73),light=mix(b,snow,.36),soft=mix(b,snow,.74);
 const prefix='pqhead'+(++serial)+'-';
 let defs='',art='';
 const grad=(name,colors,x=1,y=0)=>{
  defs+='<linearGradient id="'+prefix+name+'" x2="'+x+'" y2="'+y+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return 'url(#'+prefix+name+')'
 };
 const clip=(name,path,body)=>{
  defs+='<clipPath id="'+prefix+name+'">'+P(path,snow)+'</clipPath>';
  return '<g clip-path="url(#'+prefix+name+')">'+body+'</g>'
 };
 const cloth=grad('cloth',[deep,shadow,mix(b,snow,.19),b,b,shadow,deep]);
 const alloy=()=>grad('al',[deep,light,snow,soft,light,shadow,soft,deep],.8,.42);
 const stitch=(d,c=soft)=>L(d,c,1,.85,'1.7 2.2');
 const button=E(100,15,7,3.8,deep)+E(100,13.8,6.8,3.1,b)+L('M96 13Q98 11.6 101 12',light,1.4);
 const crown='M42 61Q41 44 49 34Q64 15 100 15Q137 16 151 34Q159 45 158 61Q100 43 42 61Z';
 const grommet=(x,y)=>E(x,y+.4,3.2,2.4,light)+E(x,y,2.4,2,deep)+E(x,y,1.35,1,ink);
 if(id===47){
  // Cinco paneles, frontal de sarga clara, estrella bordada y visera curva.
  const panel='M67 52Q66 27 94 16Q100 14 106 16Q134 28 133 52Q100 45 67 52Z';
  const star='M100 20L104 29L114 30L106.6 36.2L108.5 46L100 40.8L91.5 46L93.4 36.2L86 30L96 29Z';
  const peak='M41 60Q48 52 63 50C82 46 118 46 137 50Q152 52 159 60L164 65Q162 70 153 68C122 60 78 60 47 68Q38 70 36 65Z';
  art=P(crown,cloth)+L(crown,deep,1.4)+
   P(panel,grad('twill',['#d5c9b8',snow,oat,'#dfd0bb']))+
   pair(L('M94 16Q64 25 66 53',deep,1.6)+stitch('M88 18Q61 30 63 53')+grommet(57,38))+
   button+L(star,deep,4.2)+P(star,grad('thread',['#ffdf67','#f7a932'],.35,1))+
   L('M89 31L97 30L100 23L103 30L111 31',snow,1.2,.88)+
   L('M44 60Q100 38 156 60',deep,6)+P('M37 67Q41 72 49 71Q100 61 151 71Q159 72 163 67Q100 45 37 67Z',deep)+
   P(peak,cloth)+L(peak,deep,1.3)+L('M43 66Q100 52 157 66',oat,2.3)+stitch('M46 62Q100 49 154 62')+
   L('M62 52Q99 44 138 52',light,1.4,.82);
 }else if(id===48){
  // Gorro acanalado y cascos acolchados. El puente se curva sobre el tejido.
  const knit='M40 61C34 24 61 9 100 9S166 24 160 61Q100 43 40 61Z';
  const rim='M37 48Q40 44 47 43Q100 35 153 43Q160 44 163 48L164 64Q163 68 156 68Q100 56 44 68Q37 68 36 64Z';
  const chrome=alloy(),shell=grad('shell',[deep,shadow,light,b,shadow],1,.23);
  const band='M39 79C32 27 58 8 100 8C142 8 168 27 161 79';
  const cushion=G('translate(5 0) rotate(-7 38 93)',
   E(39,94,15,26,ink)+E(39,93,13,23,deep)+
   P('M31 68Q40 67 44 75Q48 91 44 112Q42 119 35 119Q24 118 21 107Q16 88 22 76Q25 70 31 68Z',ink)+
   P('M31 70Q39 70 40 78L41 104Q41 115 33 115Q18 115 20 89Q20 72 31 70Z',shell)+
   L('M35 73Q25 72 24 83L25 103Q25 110 32 111',soft,1.8,.74)+
   E(31,92,7.4,14,deep)+E(31,92,6,12,b)+
   L('M28 92V96M31 87V98M34 89V94',snow,1.6)+
   P('M26 61H38V75Q32 82 26 75Z',chrome)+E(32,72,2.5,2.5,ink));
  art=P(knit,cloth)+clip('knit',knit,repeat(19,i=>{
    const d='M'+(49+i*5.7)+' 4Q'+(43+i*6.4)+' 27 '+(38+i*6.9)+' 51';
    return L(d,deep,3.6,.33)+L(d,soft,1,.56,'1.3 2.6')
   }))+P(rim,cloth)+clip('rib',rim,repeat(23,i=>L('M'+(43+i*5.2)+' 35l'+((i-11)*.4)+' 33',deep,2.5,.4)+
    L('M'+(45+i*5.2)+' 35l'+((i-11)*.4)+' 33',soft,1,.46)))+L(rim,deep,1.4)+
   P('M89 44H111V61H89Z',oat)+L('M93 56L98 49L102 54L105 50L108 56',deep,2.4)+
   L(band,ink,9.3)+L(band,chrome,4.6)+L('M56 19Q72 7 100 8T144 19',deep,9)+
   L('M62 15Q78 7 101 7T138 15',light,2.2)+pair(cushion)
 }else if(id===49){
  // Visera hacia atrás, cinta perforada y hebilla de metal cepillado.
  const metal=alloy();
  const arch='M74 54C73 23 125 23 126 54Z';
  const lip='M140 47Q170 48 180 56Q185 60 178 63Q164 69 143 67Z';
  art=P(lip,shadow)+L(lip,deep,1.9)+L('M157 61Q173 59 178 60',light,2.3)+
   P(crown,cloth)+L(crown,deep,1.5)+button+
   pair(L('M88 16Q67 27 61 56',shadow,2.1)+stitch('M84 17Q62 34 58 55')+grommet(70,31))+
   L('M100 17V33',shadow,2.2)+stitch('M103 18V32')+
   L('M43 57Q100 43 157 57',deep,9)+L('M43 56Q100 41 157 56',b,7)+
   L('M43 58Q100 43 157 58',light,1.5)+L(arch,deep,6)+P(arch,ink)+
   L('M73 49C76 25 124 25 127 49',soft,1.6,.88)+
   P('M66 47Q99 42 133 47L132 60Q98 57 67 60Z',shadow)+P('M68 47H128V57H68Z',b)+
   repeat(5,n=>E(77+n*6.2,52.4,2,2,light)+E(77+n*6.2,52,1.75,1.75,ink))+
   L('M106 45H122V59H106Z',deep,5)+L('M106 45H122V59H106Z',metal,3.4)+
   L('M112 52H122',snow,2.3)+P('M128 45L134 46V60L128 59Z',deep)+stitch('M130 48V57')+
   L('M51 46L55 43M52 50L56 47',oat,2.2)
 }else if(id===50){
  // Pana con hileras en relieve, ala pespunteada y etiqueta de montaña.
  const top='M44 51L52 24Q54 18 67 17Q101 11 133 17Q146 18 148 24L156 51Z';
  const brim='M44 45Q100 36 156 45L172 69Q176 78 163 75C118 64 82 64 37 75Q24 78 28 69Z';
  art=P(top,cloth)+clip('cord',top,repeat(24,i=>{
   const d='M'+(54+4*i)+' 12l'+(i-11.5)*.8+' 41';
   return L(d,deep,2.7,.52)+L(d,light,1,.68)
  }))+L(top,deep,1.3)+L('M54 23Q100 30 146 23',deep,1.4,.6)+
   P(brim,cloth)+clip('rim',brim,repeat(28,i=>{
     const d='M'+(46+4*i)+' 35l'+(i-13.5)*1.58+' 46';
     return L(d,shadow,2.7,.64)+L(d,soft,.9,.28)
   }))+L(brim,deep,2)+L('M45 47Q100 38 155 47',deep,3)+
   repeat(3,i=>stitch('M'+(37-3*i)+' '+(58+i*6)+'Q100 '+(45+i*5)+' '+(163+3*i)+' '+(58+i*6)))+
   pair(grommet(65,35))+
   P('M84 25H116V45H84Z',deep)+P('M85 26H115V44H85Z','#ffebc5')+
   E(106,33,4,4,'#e57c45')+P('M87 41L96 30L103 37L107 34L113 41Z',deep)+
   L('M93 36L96 32L99 35',snow,1.6)
 }else if(id===51){
  // Lazo de satén con dos bucles, pliegues, cabos en V y un nudo realzado.
  const satin=grad('satin',[shadow,b,light,soft,b,deep],.24,1);
  const knot=grad('knot',[deep,b,soft,light,b,shadow],1,.15);
  const bow=P('M99 35C81 39 63 44 53 67L65 62L68 70Q73 55 103 43Z',satin)+
   L('M57 63Q66 47 95 39',soft,1.6,.68)+
   P('M101 36C88 23 65 9 57 17C49 25 50 49 59 54Q68 59 100 44Z',satin)+
   P('M99 39Q65 26 55 42Q56 54 68 52Q79 51 99 39Z',deep,.76)+
   P('M99 39Q71 29 57 42Q63 38 74 42L88 43Z',light)+
   L('M94 35Q62 14 58 22',snow,2.5,.58)+L('M93 42Q72 56 61 53',soft,1.5,.84);
  art=G('rotate(5 100 40)',pair(bow)+P('M89 33Q99 29 111 33L110 48Q101 52 90 48Z',deep)+
   P('M91 32Q100 28 109 32L108 46Q100 49 92 46Z',knot)+L('M94 32Q100 30 106 32',snow,1.5,.7))
 }else{
  // Diadema de aluminio, almohadilla interior y botón lateral.
  const chrome=alloy(),cup=grad('cup',[deep,b,soft,light,b,shadow],1,.2);
  const bridge='M39 87C33 38 56 18 100 18S167 38 161 87';
  const housing='M25 71Q35 68 40 75Q46 84 44 106Q42 119 30 118Q18 117 18 103L18 84Q18 74 25 71Z';
  const ear=G('translate(6 0) rotate(-9 35 95)',
   P('M29 70Q47 64 50 81Q55 95 51 108Q48 121 32 118Z',ink)+
   L('M45 78Q52 99 46 111',shadow,3.5)+
   P(housing,chrome)+L(housing,deep,1.4)+
   P('M24 77Q35 70 37 85L38 102Q38 113 29 113Q21 113 21 102V86Q21 80 24 77Z',cup)+
   L('M25 102V86Q25 77 32 78',snow,1.6,.75)+L('M24 109Q29 114 35 108',deep,1.7,.6)+
   L('M38 61V75',chrome,6)+L('M28 68H33',ink,4)+L('M28 67H33',soft,1.6)+
   E(30,106,1.3,1.3,ink));
  art=L(bridge,deep,11)+L(bridge,chrome,7.5)+L('M46 46C65 16 135 16 154 46',deep,5)+
   L('M57 29Q71 17 100 17T143 29',snow,1.8,.8)+pair(ear)
 }
 return '<defs>'+defs+'</defs>'+art
}
hatStyles.palette=['#2654a3','#9274c2','#c33757','#356959','#ef84a5','#9cacbf'];
window.piqueHatStyles=hatStyles
})();
