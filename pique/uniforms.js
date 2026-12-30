/* Pique · Uniformes de oficio, bandanas y estampados urbanos. */
;(()=>{
'use strict';
let seq=0;
const milk='#fffbec',white='#ffffff',ink='#17172c',gold='#deac51',sun='#ffdf86',wood='#785333';
const valid=(s,f)=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)?s:f;
const mix=(s,t,v)=>'#'+[1,3,5].map(k=>Math.round(parseInt(s.slice(k,k+2),16)*(1-v)+parseInt(t.slice(k,k+2),16)*v).toString(16).padStart(2,'0')).join('');
const dark=(c,v=.32)=>mix(c,ink,v),light=(c,v=.24)=>mix(c,milk,v);
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
const G=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const at=(x,y,s,art,a=0)=>G('translate('+x+' '+y+') rotate('+a+') scale('+s+')',art);
const pair=(art,x=100)=>art+G('translate('+2*x+' 0) scale(-1 1)',art);
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const seam=(d,col=milk)=>L(d,col,.95,.8,'2 2');
function kit(){
 const id='pq-uniform-'+(++seq)+'-';let defs='';
 const gradient=(key,arr,dir='x1="0%" x2="95%" y1="0%" y2="10%"')=>{
  defs+='<linearGradient id="'+id+key+'" '+dir+'>'+arr.map(([k,c])=>'<stop offset="'+k+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return 'url(#'+id+key+')'
 };
 const fabric=(key,c)=>gradient(key,[[0,dark(c,.4)],[18,c],[36,light(c,.14)],[54,c],[77,light(c,.08)],[100,dark(c,.34)]]);
 const foil=gradient('gold',[[0,'#a16a38'],[18,gold],[36,'#ffecab'],[58,gold],[76,'#ffe9a1'],[100,'#b5762b']]);
 return {fabric,foil,wrap:s=>'<g stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+s+'</g>'};
}
const stud=(x,y,c=gold,r=2.2)=>C(x,y+.6,r+.6,ink,.24)+C(x,y,r,dark(c))+C(x-.2,y-.25,r*.87,c)+C(x-.65,y-.82,r*.39,milk,.87);
function wings(x,y,s,foil){
 const feather='M-2-2L-15-5Q-14-2-11-2L-14-2Q-13 0-10 0H-12Q-10 2-3 3Z';
 return at(x,y,s,pair(P(feather,foil)+L('M-3-.5L-11-2M-3 1L-10 0',wood,.6,.7),0)+C(0,0,4.7,wood)+C(0,0,4.1,foil)+C(0,0,3,ink)+P('M0-2.6L.8-.8 2.7-.7 1.1.6 1.6 2.4 0 1.3-1.6 2.4-1.1.6-2.7-.7-.8-.8Z',sun));
}
// Estampados en dos tintas, con contraste incluso si el tejido es muy claro.
const printOn=c=>[1,3,5].reduce((t,k,i)=>t+parseInt(c.slice(k,k+2),16)*[.3,.59,.11][i],0)>156?ink:milk;
const diamond=(x,y,k,r,fill,thread)=>at(x,y,k,
 P('M0-9L7 0L0 9L-7 0Z',fill)+P('M0-5.8L4.4 0L0 5.8L-4.4 0Z',thread)+
 P('M0-2.7L2 0L0 2.7L-2 0Z',fill)+C(-8.1,0,.94,fill)+C(8.1,0,.94,fill),r);
const paisley=(x,y,k,r,fill,thread)=>at(x,y,k,
 P('M7-11C-1-12-10-5-8 4C-6 14 9 11 7 3C6-2-2-3 7-11Z',fill)+
 P('M2-8C-5-5-9 5-2 7C5 9 8 2 3 0Q-1-2 2-8Z',thread)+
 L('M-3 4Q-4 0 0-1Q3 0 2 3Q1 5-.8 4',fill,1.4)+
 L('M-6 4Q-10-3 3-10',thread,.84,.96,'1 2')+C(6,-6,1.25,fill)+C(9,-1,1,fill),r);
const round='C88 158 112 158 120 146';
const bodice=(c,d=round)=>P('M80 146'+d+'C143 152 160 163 163 175L171 212H29L37 175C40 163 57 152 80 146Z',c)+
 pair(P('M56 158Q67 174 60 196L68 178Q69 170 56 158',ink,.12)+L('M41 169Q58 156 78 149',white,1.4,.29)+P('M75 186L82 200 76 202Z',ink,.08));
const collar=(c,edge=milk)=>pair(P('M76 146Q83 154 100 161L84 176 71 151Z',ink,.21)+P('M79 141Q87 151 100 156L84 173 71 149Z',c)+L('M73 149L84 172 98 157',edge,1,.85));
const tie=c=>P('M95 164L89 204H111L105 164Z',c)+P('M95 164L90 196 98 168Z',milk,.14)+P('M90 154L100 151 110 154 104 166 96 166Z',c)+L('M92 155Q100 163 108 155',milk,1.1,.28)+L('M96 165H104',ink,2,.48);
const boards=(c,foil)=>pair(at(65,157,1,P('M-16-3L12-5 16 0 12 5H-16Z',ink,.22)+P('M-16-5H11L16 0 11 4H-16Z',c)+times(4,i=>P('M'+(-14+i*4)+' -5h2.35v9h-2.35Z',foil))+stud(10,-.5,gold,1.65),-24));
const jacket=(c,h)=>pair(P('M81 142L62 156 74 164 66 166 99 203 103 199Z',ink,.39)+P('M80 142L62 154 77 161 66 164 100 198Z',c)+L('M64 154L77 161 67 164 99 197',h,1.4,.82)+P('M79 146L99 194 82 164Z',white,.095));
const checks=(x,y,n,s,rot=0)=>at(x,y,s,P('M0 0h'+n+'v2H0Z',milk)+times(n,i=>P('M'+i+' '+(i%2)+'h1v1h-1Z',ink)),rot);
function uniform(index,base,accent){
 const pal=uniform.palette[index-24];if(!pal)return '';
 const b=valid(base,pal[0]),a=valid(accent,pal[1]),{fabric,foil,wrap}=kit(),B=fabric('b',b),A=fabric('a',a),D=dark(b),H=light(b),F=fabric('shirt','#f4f3ef');
 let s='';
 switch(index){
 case 24:
  s=bodice(B)+pair(P('M59 179L89 182 88 189 74 193 59 187Z',D,.42)+L('M60 179L88 182',milk,1.6)+stud(77,186,D,1.4))+
    boards(A,foil)+tie(A)+collar(B)+wings(121,175,.83,foil)+L('M93 184H104',foil,2.4);
  break;
 case 25:
  s=bodice(B)+P('M77 145L100 195 123 145Q100 163 77 145Z',F)+tie(A)+collar(F)+jacket(B,H)+boards(D,foil)+
    pair(stud(88,186,gold,2.9)+stud(88,198,gold,2.9))+wings(122,171,.94,foil)+L('M111 178L139 175',foil,1.65);
  break;
 case 26:
  s=bodice(B,'L100 186 120 146')+P('M76 147L100 185 124 147Q103 165 76 147Z',F)+jacket(B,H)+
   L('M81 151L100 193 119 151',foil,1.3)+wings(123,175,.7,foil)+
   P('M79 140Q84 152 120 142L125 152Q91 171 75 153Z',A)+L('M80 145Q94 161 123 147',milk,2)+
   P('M96 156Q107 163 113 190L99 185 90 164Q92 180 81 190L79 178Q82 160 88 154Z',A)+
   P('M92 160L106 184 90 165 85 180Z',dark(a))+
   L('M93 160Q105 173 107 185M88 162L82 181',milk,1.9)+P('M77 153L85 145 100 150 98 162 85 165Z',A)+L('M81 154L94 160',sun,2)+stud(89,154,gold,2.5);
  break;
 case 27:
  s=bodice(B)+P('M78 144L79 158 111 171V207H128L126 158 122 143Q100 157 78 144',D,.19)+
   P('M76 142Q100 155 124 142V157L117 159V204H80L79 157 76 154Z',B)+
   L('M77 142Q100 155 123 142M79 156L116 165V204',a,2.1)+
   pair(times(3,i=>stud(88,169+12*i,a,2.25)))+
   P('M78 145Q89 152 100 153Q113 151 122 145L124 151 104 160 105 177 98 172 94 181 94 160 76 150Z',A)+
   L('M78 147Q99 164 122 147',milk,1,.72)+stud(100,158,dark(a),3.7);
  break;
 case 28:
  s=bodice(B)+pair(P('M74 148L48 158 33 189 57 184 92 161Z',A)+L('M63 193L88 174H96M43 165L68 155',milk,2.5)+
   P('M69 175L94 163V173L68 188Z',A)+checks(69,177,7,3.8,-25))+
   P('M76 142Q100 153 124 142L126 156Q100 169 74 156Z',A)+L('M77 145Q100 157 123 145',milk,2.5)+
   L('M100 149V204',ink,6)+L('M100 150V203',milk,2.8,.93,'1 2')+
   P('M96 152H104L102 164H98Z',foil)+C(100,161,1.2,ink)+P('M81 187H94L87 193 91 193 82 201 85 194 80 194Z',sun);
  break;
 case 29:{
  const stamp=printOn(a);
  s=bodice(B)+L('M79 146Q100 170 121 146',A,6)+L('M79 146Q100 170 121 146',milk,1.1,.58)+
   pair(P('M64 152L47 162 39 171 62 185 72 149Z',A)+seam('M70 151L61 182',stamp)+
    L('M47 164L61 172M43 168L60 178',stamp,2.1))+
   C(100,179,18.3,A)+C(100,179,16.3,stamp,.86)+C(100,179,14.8,A)+
   P('M100 165L104 175 114 175 106 182 109 192 100 186 91 192 94 182 86 175 96 175Z',stamp)+
   P('M100 171L102 177 108 177 103 181 105 186 100 183 95 186 97 181 92 177 98 177Z',a)+
   L('M75 186Q88 173 120 170Q125 170 122 173L114 178',stamp,1.4,.78)+
   pair(L('M76 165V173M72 169H80',a,1.8)+C(79,180,1.5,a));
  break;
 }
 case 30:{
  const stamp=printOn(b);
  s=bodice(B,'L100 169 120 146')+
    [[60,169,-35],[79,179,-25],[86,197,17],[118,178,32],[136,165,5],[132,194,-43],[61,188,23],[110,197,-9]].map(([x,y,r])=>
       paisley(x,y,.96,r,stamp,b)).join('')+
    pair(diamond(73,192,.64,-15,a,b)+diamond(89,172,.52,8,a,b)+C(85,188,1.5,stamp)+C(67,175,1.5,stamp))+
    L('M100 168V204',A,6)+pair(P('M80 142L65 154 76 158 71 165 100 172Z',ink,.24)+P('M79 142L64 153 79 156 72 163 100 170Z',A)+L('M68 153L79 156 73 163 98 169',milk,1.3))+
    times(3,i=>stud(100,171+i*12,milk,1.85));
  break;
 }
 case 31:{
  const stamp=printOn(b);
  s=bodice(B)+window.piqueOutfit.hoodFront(index,b,a)+pair(
    P('M51 165L67 170L61 191L37 177Z',A)+diamond(55,176,.83,26,printOn(a),a))+
    diamond(100,180,1.34,0,a,b)+pair(diamond(86,180,.72,0,stamp,b)+
     L('M81 173H91M81 187H91',a,1.4)+seam('M85 170H92M85 190H92',stamp))+
    pair(L('M77 201L88 195H100',D,2)+seam('M80 201L89 197H100'));
  break;
 }
 }
 return wrap(s);
}
uniform.palette=[['#f7f8ff','#173253'],['#182d4e','#315582'],['#244967','#dc4456'],['#faf6e9','#af3437'],['#dd4836','#202d42'],['#f7ecd5','#25857a'],['#399982','#f0ead4'],['#5b5598','#ffcb52']];
const band='M38 52Q100 30 162 52L160 73Q100 50 40 73Z';
const dome='M39 64C39 0 161 0 161 64Z';
const visor=(c,h)=>P('M43 58Q100 39 157 58C149 78 51 78 43 58Z',ink)+P('M44 56Q100 36 156 56C151 73 49 73 44 56Z',c)+L('M52 59Q99 73 148 59',h,1.55);
function cap(index,color){
 const fallback=cap.palette[index-12];if(!fallback)return '';
 const b=valid(color,fallback),{fabric,wrap,foil}=kit(),B=fabric('b',b),D=dark(b,.44),H=light(b,.32);
 let s='';
 switch(index){
 case 12:
  s=P('M46 59L29 37Q22 26 40 21Q100 1 160 21Q178 26 171 37L154 59Z',B)+
   P('M31 38Q96 17 169 38L151 54H48Z',ink,.19)+L('M36 28Q100 4 164 28',H,2,.56)+
   P('M41 43Q100 25 159 43L155 58Q100 46 45 58Z',ink)+visor('#25263a',gold)+
   L('M45 46Q100 59 155 46',foil,5)+L('M45 45Q100 58 155 45',sun,1.4)+
   pair(stud(47,46,gold,3.8)+L('M58 60Q76 64 87 64',gold,2,.95,'2 2'))+
   wings(100,33,1.88,foil)+C(100,33,9,foil)+C(100,33,7,D)+P('M100 26L102 31 107 31 103 34 104 39 100 36 96 39 97 34 93 31 98 31Z',sun);
  break;
 case 13:
  s=P('M156 55Q177 57 184 80L170 73 172 91Q152 83 152 67Z',B)+L('M160 65L178 74M158 66L166 84',milk,1.5)+
   P(dome,B)+L('M50 46Q100 24 150 46',H,2)+P(band,B)+L('M41 54Q100 34 159 54M42 70Q100 48 158 70',milk,1.75)+
   times(7,i=>at(100+(i-3)*16,51+Math.pow(i-3,2)*.92,.94,P('M-3 4Q-9-3 5-6Q1-3 4-1Q7 6-3 4',milk)+C(.2,1.2,2.4,b)+C(-.3,1,.8,milk)+C(6,-3,1.1,milk),(i-3)*6))+
   P('M147 57L160 52 166 62 159 72 147 69Z',B)+L('M152 57L158 68',H,2);
  break;
 case 14:
  s=L('M39 70Q91-3 161 70',D,20)+L('M39 68Q91-4 161 68',B,18)+
   L('M39 64Q91-8 161 64M39 72Q91 0 161 72',milk,2)+
   times(11,i=>C(40+i*12,32+Math.pow(i-5,2)*1.41,1.65,milk))+
   at(136,47,1,pair(P('M0 0C-20-20-35-16-26-1Q-19 10 0 3Z',B)+P('M-2 1L-23-6-9 2Z',D)+L('M-5-3Q-16-14-26-12',milk,1.4),0)+C(0,0,8,D)+C(1,-1,7,B)+stud(1,-1,milk,3),23);
  break;
 case 15:
  s=visor(D,H)+P('M39 62C5 45 41 22 74 17C112 10 151 23 166 45Q173 56 154 62Q97 44 39 62Z',B)+
   P('M35 55Q99 35 159 52L151 59Q94 45 39 62Z',D,.42)+
   L('M84 17Q48 28 45 59M84 17Q115 26 129 55M84 17Q149 31 155 56',D,2,.86)+
   L('M35 39Q84 16 153 38M31 46Q87 25 161 45M41 55Q95 37 151 52',milk,1.25,.55)+
   times(7,i=>L('M'+(49+14*i)+' '+(i===0?28:22)+'l16 30',H,1.4,.74))+
   seam('M85 17Q116 26 130 54')+stud(85,17,b,3.1)+stud(95,55,gold,2.9);
  break;
 case 16:
  s=P('M40 61Q33 40 57 15Q64 9 86 13Q114 1 143 24Q160 36 160 62Z',B)+
   times(13,i=>L('M'+(51+i*8)+' '+(16+(i-6)**2*.56)+'q-4 15-1 27',D,2,.46))+
   P('M36 48Q94 29 164 48L162 71Q102 51 38 71Z',B)+
   times(25,i=>L('M'+(40+5*i)+' '+(40+(i-12)**2*.063)+'v19',D,1.4,.55))+
   L('M38 48Q100 30 162 48M39 70Q100 50 161 70',H,2,.81)+
   P('M85 42H115V58H85Z',milk)+P('M88 55L96 45 100 51 104 47 112 55Z',D)+C(109,46,2,gold);
  break;
 case 17:
  s=P('M49 65L46 50C6 36 32 5 59 19C63-1 90 2 100 11C113-5 142 6 144 19C174 9 193 42 155 51L151 65Z',B)+
   pair(P('M47 48Q28 22 57 19Q20 11 31 41Z',milk,.51)+L('M58 21Q54 31 66 44M75 26L81 44M94 23V43',dark(b,.24),2,.68))+
   P('M44 45Q100 33 156 45L153 66Q100 54 47 66Z',B)+L('M46 46Q100 35 154 46',D,1.5,.7)+
   seam('M48 62Q100 51 152 62',dark(b,.28))+L('M87 49H113',H,1.7);
  break;
 case 18:
  s=P(dome,B)+pair(P('M39 61Q40 29 77 19Q65 33 67 56Z',ink,.84)+L('M80 19Q67 32 68 55',milk,2.7))+
   stud(100,16,b,4)+checks(79,30,8,5.25)+L('M81 44H117',milk,1.6)+visor(B,milk)+
   L('M50 55Q100 41 150 55',ink,3.7)+seam('M50 56Q100 42 150 56');
  break;
 case 19:{
  const stamp=printOn(b),cloth='M34 49Q100 19 166 49L161 74Q100 42 39 74Z';
  // Banda de tela con las costuras siguiendo la frente y el nudo en la sien.
  s=P('M34 52Q100 22 166 52L161 77Q100 45 39 77Z',ink,.25)+
   P(cloth,B)+P('M38 60Q99 32 162 60L161 74Q100 41 39 74Z',D,.18)+
   L('M35 49Q100 20 165 49',H,2.1,.81)+L('M39 73Q100 41 161 73',D,1.6)+
   seam('M38 51Q100 23 162 51M40 70Q100 39 160 70',stamp)+
   times(7,i=>{const x=i-3;return diamond(100+x*16,46+x*x*.97,.91,x*7,stamp,b)})+
   C(157,58,1.25,stamp)+
   P('M44 56Q24 62 22 93L34 82L42 87Q50 71 44 56Z',B)+
   P('M43 58Q31 75 34 82L42 87Q49 73 43 58Z',D,.59)+
   L('M42 61Q33 68 27 85',H,2.1)+seam('M42 66L39 81',stamp)+
   P('M45 55Q26 34 11 46L19 54L11 62Q27 69 45 55Z',B)+
   P('M45 55Q32 47 19 54L11 62Q24 57 45 55Z',D,.64)+
   seam('M16 47Q26 44 39 53',stamp)+diamond(26,55,.56,-9,stamp,b)+
   P('M33 50L46 44Q51 46 53 60L41 68Q30 65 33 50',ink,.28)+
   P('M32 49Q37 43 45 44Q51 46 52 60L40 66Q32 64 32 49',B)+
   L('M35 49Q41 52 42 63M44 47Q46 51 49 58',H,1.7)+
   L('M36 58L43 52',stamp,1.6)+C(45,58,1.45,stamp);
  break;
 }
 }
 return wrap(s);
}
cap.palette=['#1b3453','#aa3345','#709ac0','#8c6955','#29314a','#fcf8f2','#d94335','#50835b'];
window.piqueUniforms=uniform;
window.piqueCaps=cap;
})();
