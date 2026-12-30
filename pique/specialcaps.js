/* Pique · Ediciones especiales de tocados y accesorios. */
;(()=>{
'use strict';
let serial=0;
const ivory='#fff7e2',ice='#f5fbff',ink='#17172b',brass='#a86c3b',gold='#ecb756',lightGold='#ffe6a0';
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const L=(d,c,w=1,o=1,pattern='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(pattern?' stroke-dasharray="'+pattern+'"':'')+'/>';
const E=(x,y,r,s,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'" opacity="'+o+'"/>';
const C=(x,y,r,c,o=1)=>E(x,y,r,r,c,o);
const G=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const at=(x,y,s,art,a=0)=>G('translate('+x+' '+y+') rotate('+a+') scale('+s+')',art);
const pair=(art,x=100)=>art+G('translate('+x*2+' 0) scale(-1 1)',art);
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const mix=(s,t,v)=>'#'+[1,3,5].map(k=>Math.round(parseInt(s.slice(k,k+2),16)*(1-v)+parseInt(t.slice(k,k+2),16)*v).toString(16).padStart(2,'0')).join('');
const spark=(x,y,s,c=ice)=>at(x,y,s,P('M0-6Q.6-.6 5 0Q.6.6 0 6Q-.6.6-5 0Q-.6-.6 0-6Z',c));
const stud=(x,y,r,c=gold)=>C(x,y+.4,r+.45,ink,.44)+C(x,y,r,c)+C(x-r*.24,y-r*.36,r*.39,ivory,.82);
function special(i,metal){
 if(!Number.isInteger(i)||i<0||i>13)return '';
 const b=typeof metal==='string'&&/^#[a-f0-9]{6}$/i.test(metal)?metal:special.palette[i];
 const D=mix(b,ink,.51),K=mix(b,ink,.78),H=mix(b,ice,.38),S=mix(b,ice,.75);
 const key='pq-deluxe-'+(++serial)+'-';
 let defs='',s='';
 const gradient=(id,stops,axis='x2="97%" y2="15%"')=>{
  defs+='<linearGradient id="'+key+id+'" '+axis+'>'+stops.map(([p,c])=>'<stop offset="'+p+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  return 'url(#'+key+id+')'
 };
 const B=gradient('enamel',[[0,D],[16,b],[36,H],[55,b],[79,mix(b,ice,.15)],[100,D]]);
 const foil=()=>gradient('gold',[[0,brass],[17,gold],[27,ivory],[48,gold],[63,lightGold],[80,gold],[100,brass]]);
 const jewel=(x,y,k,c=b)=>at(x,y,k,P('M0-10L7-2 0 10-7-2Z',gold)+P('M0-8L5.5-2 0 8-5.5-2Z',D)+P('M0-8L5.5-2H-5.5Z',H)+P('M0-8L2-2H-5.5Z',S)+P('M-5.5-2H2L0 8Z',c)+L('M-4-2L0-7',ice,1,.87));
 switch(i){
 case 0:{
  // Almohadillas, orejas retroiluminadas y mando lateral.
  const led=gradient('led',[[0,'#83fff3'],[35,H],[69,'#d7adff'],[100,'#ff89c0']],'x2="23%" y2="100%"');
  s=pair(P('M33 53L40 21Q42 15 48 18L79 33 51 61Z',K)+P('M38 52L44 21 73 35 50 54Z',B)+
    P('M42 49L47 26 65 36Z',ink)+L('M44 44L48 29 60 35',led,3))+
    L('M25 92C23-8 177-8 175 92',K,14)+L('M25 85C25-8 175-8 175 85',B,9)+
    L('M26 73C36-1 164-1 174 73',led,3.8)+
    pair(P('M20 70L34 64 42 73 41 92 22 89Z',K)+L('M23 70L31 68 35 73',S,2)+
      E(38,95,13,26,ink)+E(36,95,12,24,D)+E(30,94,15,26,K)+E(28,94,14,24,B)+
      E(26,94,10.8,20,led)+E(26,94,8,17,K)+P('M29 81L19 97 25 96 23 107 33 91 27 91Z',led)+
      L('M42 82V106',H,2,.56)+L('M30 74Q23 70 17 81',ice,1.3,.74))+
    L('M32 113Q37 132 60 130',ink,4)+L('M32 113Q37 130 60 129',H,1.3)+
    P('M55 126L66 123Q73 125 70 131L57 134Z',K)+L('M63 127L68 126',led,2.4);
  break
 }
 case 1:{
  const F=foil();
  s=pair(L('M38 79C42 37 59 20 100 19',brass,5.5)+L('M38 78C42 36 59 19 100 18',F,3.7)+
   L('M45 51Q76 56 98 29M48 44Q75 43 90 29',F,1.5)+
   L('M47 54Q72 64 99 40',lightGold,2.6,.9,'0.5 4')+
   L('M44 59V76M61 49V59M75 41V49',gold,1.5)+jewel(44,81,.78)+jewel(61,62,.68)+
   spark(75,52,.86,lightGold)+C(56,33,6,D)+jewel(56,33,1.19)+jewel(76,22,.86)+
   spark(43,42,1.1,ivory)+spark(65,20,1.16,lightGold))+
   C(100,28,21,brass)+C(100,27,20,F)+C(100,27,18,K)+C(100,27,16,B)+
   P('M103 12C80 23 99 44 114 28C108 49 81 42 85 23Q87 13 103 12Z',F)+
   spark(104,23,1.2)+spark(111,19,.51)+jewel(100,52,1.28)+spark(92,14,.8);
  break
 }
 case 2:{
  const F=foil(),glass=gradient('glass',[[0,K],[38,b],[47,H],[49,'#ffc881'],[56,'#ec9470'],[61,D],[100,ink]],'x2="0%" y2="100%"');
  s=P('M41 59C39 0 161 0 159 59L144 67Q100 43 56 67Z',B)+
   pair(L('M93 17Q76 25 79 41',D,2.3)+L('M91 17Q73 25 77 41',S,1,.8,'2 2'))+
   P('M34 38Q100 25 166 38L164 58Q100 44 36 58Z',K)+
   L('M36 40Q100 27 164 40M36 55Q100 42 164 55',H,1,.9,'2 2')+
   pair(P('M31 38L44 36 48 53 33 57Z',F)+P('M35 41L42 39 44 50 36 53Z',D)+stud(39,46,2,gold))+
   L('M86 46Q100 33 114 46',K,12)+L('M86 46Q100 33 114 46',F,5)+
   pair(E(70,43,27,24,ink,.86)+E(70,42,25,23,F)+E(70,42,21,19,D)+E(70,42,19.5,17.5,glass)+
    times(6,j=>stud(70+23*Math.cos(j*Math.PI/3),42+21*Math.sin(j*Math.PI/3),1.3,lightGold)))+
   [70,130].map(x=>at(x,42,1,P('M-17 1Q-16-13-3-15L-15 7Z',ice,.7)+P('M-10 11L5-15 10-13-6 13Z',ice,.27)+
     L('M-5 14Q6 17 13 8',H,1.4,.74))).join('');
  break
 }
 case 3:{
  const F=foil();
  s=P('M16 57Q31 39 61 47H139Q169 39 184 57Q167 82 100 61Q33 82 16 57Z',K)+
    P('M42 59L51 25Q54 13 69 14Q100 30 131 14Q146 13 149 25L158 59Q99 43 42 59Z',B)+
    P('M60 22Q100 38 140 22Q130 43 100 31Q70 43 60 22Z',D,.69)+
    pair(P('M54 23L48 48 64 46Z',ice,.18)+L('M58 25L53 39',H,2,.86))+
    P('M45 45Q100 30 155 45L158 58Q100 44 42 58Z',K)+
    times(11,j=>j===5?'':stud(100+(j-5)*10,43+(j-5)**2*.22,1.8))+
    P('M14 48Q26 51 37 54Q100 36 163 54Q174 51 186 48Q177 77 134 63Q100 52 66 63Q23 77 14 48Z',B)+
    L('M19 53Q25 56 37 57Q100 39 163 57Q175 56 181 53',lightGold,1.4,.94,'3 2')+
    L('M28 61Q44 69 69 60Q100 52 131 60Q156 69 172 61',D,2,.78)+
    C(100,44,10,F)+C(100,44,8,D)+P('M100 35L103 41 110 42 104 47 106 54 100 50 94 54 96 47 90 42 97 41Z',F)+stud(100,45,2,K);
  break
 }
 case 4:{
  const F=foil();
  const butterfly=pair(P('M-1 3C-18 25-35-6-12-5Q-32-14-26-26Q-11-29-1-3Z',K)+
    P('M-2-2Q-8-22-24-23C-29-13-16-6-2-2M-2 0C-17-12-25 5-12 8Q-7 9-2 0Z',B)+
    P('M-4-4L-21-19Q-20-10-4-4M-5 1L-14 4Q-9 7-5 1Z',S)+
    L('M-4-5L-15-19M-4 0L-15 1',K,1.2)+L('M0-4Q-2-12-6-13',F,1.1)+C(-6,-13,1.5,gold)+
    C(-24,-21,1.45,ivory)+C(-20,-23,1,ivory)+C(-16,6,1.55,ivory),0)+E(0,-1,2.3,8,F)+stud(0,-6,2.3);
  s=L('M36 84Q52-17 164 60',D,5)+L('M36 84Q52-19 164 60',F,2.6)+
    L('M36 80Q42 23 128 24',lightGold,2.3,.92,'1 3')+
    at(138,46,1.15,butterfly,18)+at(101,35,.76,butterfly,-18)+at(61,41,.93,butterfly,-28)+
    at(44,69,.55,butterfly,-44)+spark(67,58,1,ivory)+spark(125,22,1,ivory)+spark(111,47,.92,lightGold);
  break
 }
 case 5:{
  const F=foil();
  s=P('M45 57C49 4 136-9 152 51L100 67Z',K)+
    P('M117 44Q122 15 150 12L147 19 158 18Q164 25 150 30L156 31Q150 36 138 35L141 38Z',brass)+P('M118 43Q123 16 149 13L145 20 157 19Q163 25 149 30L155 31Q150 35 136 34L140 37Z',ivory)+
    L('M122 44L150 20',gold,1.7)+
    P('M22 40Q36 46 53 40Q78 33 100 13Q127 35 150 40Q166 45 178 40L153 74Q100 54 47 74Z',K)+
    P('M24 37Q64 48 100 10Q136 48 176 37L151 70Q100 50 49 70Z',B)+
    L('M26 39Q65 49 100 13Q135 49 174 39',F,4.2)+L('M40 47Q69 51 100 21Q131 51 160 47',K,1.8,.78)+
    L('M49 66Q100 46 151 66',F,2.4)+pair(P('M38 46L49 64 60 53Z',K,.54)+stud(55,56,2.8)+stud(68,53,2.3))+
    C(100,42,15,K)+C(100,42,14,F)+C(100,42,12,D)+
    L('M100 37V51M94 40H106M91 44Q100 57 109 44',lightGold,2.3)+C(100,34,3,lightGold)+C(100,34,1.2,D)+
    P('M90 42L95 45 90 48ZM110 42L105 45 110 48Z',ivory);
  break
 }
 case 6:{
  // Cristales facetados en engastes de metal.
  const F=foil();
  s=L('M41 69Q100 19 159 69',K,9)+L('M42 67Q100 17 158 67',F,5)+
    pair(P('M76 45L61 37 53 24 55 10 34 31 32 48 45 63 63 66Z',K)+
      P('M74 45L59 37 51 24 54 11 35 31 34 47 45 61 63 65Z',B)+
      P('M54 11L43 31 35 31Z',S)+P('M54 11L51 24 43 31Z',H)+P('M43 31L51 24 59 37 44 43Z',D)+
      P('M35 31L44 43 34 47Z',H)+P('M34 47L44 43 45 61Z',D)+P('M45 61L44 43 58 54Z',S)+
      P('M44 43L59 37 58 54Z',b)+P('M59 37L74 45 58 54Z',H)+P('M58 54L74 45 63 65Z',D)+
      L('M36 31L43 31 44 43 57 54',ice,1.3,.74)+
      L('M51 63L64 40M56 65L70 43',F,3.8)+
      P('M64 49L72 18 84 41 79 53Z',D)+P('M64 49L72 18 74 40Z',S)+P('M72 18L83 41 74 40Z',H)+
      jewel(72,52,1.02)+jewel(85,45,.84)+L('M59 59V69',gold,1.9)+jewel(59,72,.72)+
      spark(42,34,1.26)+spark(65,24,.76))+
    P('M85 41L100 12 115 41 100 59Z',F)+jewel(100,37,2.25)+spark(100,24,1.3);
  break
 }
 case 7:{
  const led=gradient('oxygen',[[0,'#83ecf6'],[48,ice],[100,'#6ca8e5']]);
  const shell=gradient('shell',[[0,'#858da9'],[12,'#cad6e5'],[37,ice],[58,'#dae9f4'],[83,ice],[100,'#77819c']]);
  s=P('M60 146C-5 119 8 10 100 10C192 10 205 119 140 146L136 126C184 90 155 32 100 32C45 32 16 90 64 126Z',K)+
   P('M47 132C-7 96 24 2 100 2C176 2 207 96 153 132L149 111C175 86 158 19 100 19C42 19 25 86 51 111Z',shell)+
   L('M27 86C37-20 163-20 173 86',B,7)+
   L('M29 81C38-17 162-17 171 81',led,1.9)+
   P('M42 72C44 26 74 18 100 18C126 18 156 26 158 72Q127 50 42 72Z',ice,.065)+
   P('M42 70Q44 31 90 23Q59 39 42 70Z',ice,.67)+
   L('M56 64Q61 49 76 41',ice,2.3,.7)+L('M130 42Q142 50 145 60',ice,3.8,.74)+
   P('M72 8Q100-1 128 8L119 22Q100 16 81 22Z',B)+
   P('M83 11H117L114 16H86Z',K)+times(5,j=>P('M'+(88+5*j)+' 12h3v3h-3Z',led))+
   pair(P('M15 66Q25 54 35 58L43 70 42 112 32 128 14 114Z',D)+
    P('M13 68L29 59 36 68 35 111 27 121 13 113Z',shell)+
    P('M13 80L26 69 30 77 30 103 25 111 12 106Z',B)+
    L('M15 84V101',led,3.2)+stud(24,92,4.1,K)+E(23,91,2,2.6,led)+
    L('M32 120Q43 133 63 137',shell,9)+L('M32 118Q44 132 61 135',B,4.2))+
   P('M51 130Q100 160 149 130L141 146Q100 162 59 146Z',shell)+
   P('M73 144Q100 151 127 144L121 153Q100 158 79 153Z',B)+L('M89 151H111',led,2.5);
  break
 }
 case 8:{
  // Seda al bies con remates bordados y dos cabos de distinta caída.
  const trim=mix(b,lightGold,.8);
  s=P('M44 56C19 62 34 85 12 104Q24 103 29 99Q40 88 38 73L48 62Z',D)+
   P('M43 58Q19 68 27 91L33 126Q45 111 42 94Q36 73 49 69Z',B)+
   P('M42 63Q28 78 37 96Q41 110 33 126Q46 108 41 92Q37 74 48 67Z',K,.54)+
   L('M36 67Q24 77 19 96M42 66Q29 75 35 97L36 114',trim,1.7)+
   L('M16 99L24 96M32 107L39 105',ivory,2.2)+
   P('M35 54Q84 25 160 42L164 63Q104 53 40 77Z',K,.56)+
   P('M35 52Q84 24 160 40L164 62Q105 52 40 74Z',B)+
   P('M43 55Q79 43 112 44Q79 46 41 65Z',K,.23)+
   L('M40 53Q92 28 159 43M42 71Q108 50 161 59',trim,2.6)+
   L('M45 55Q99 32 158 46M45 67Q107 46 160 56',ivory,.82)+
   times(7,j=>at(56+j*16,50+.0022*(j*16-60)**2-(j>3?1:0),1,
     P('M-6 0L0-4 6 0 0 4Z',ivory)+P('M-3.5 0L0-2 3.5 0 0 2Z',D)+C(7.7,0,1.1,trim),-18+j*4.4))+
   P('M27 58Q35 48 45 52L52 64 42 75Q26 73 27 58Z',D)+
   P('M27 56Q33 49 43 50Q47 58 51 62Q36 59 29 72Z',B)+
   P('M29 70Q37 61 51 62L42 73Q38 77 29 70Z',b)+
   L('M28 61Q33 56 44 55M34 71L45 66',trim,2.2)+L('M29 68Q39 60 49 62',K,1.2,.8);
  break
 }
 case 9:{
  // Pañuelo sobre el pelo, con la punta en la frente y cenefa de flores.
  const petal=(x,y,k,r)=>at(x,y,k,times(5,j=>G('rotate('+j*72+')',E(0,-3.3,1.85,3.2,ivory)))+
    C(0,0,2.3,D)+C(0,0,1.65,gold),r);
  const shape='M34 65C38 38 46 15 98 12Q154 10 163 49L166 65Q151 54 138 54L101 71Q73 51 53 57Z';
  s=P('M154 45Q177 57 175 82L166 76Q172 82 164 101Q149 77 150 56Z',D)+
    P('M154 49Q175 67 164 98Q157 86 158 73Z',B)+L('M160 59Q167 74 164 91',ivory,1.4)+
    P(shape,B)+P('M35 65Q45 31 69 21Q54 35 52 56ZM159 64Q150 20 119 14Q163 18 166 65Z',D,.42)+
    P('M60 26Q103 10 134 31Q110 23 85 26L63 36Z',ice,.14)+
    P('M41 54Q63 43 101 61Q130 44 158 52L139 54 101 71Q78 56 52 57L34 65Z',D,.76)+
    L('M41 51Q65 40 101 59Q132 42 158 50',ivory,2.2)+
    L('M38 57Q64 45 101 65Q130 47 161 56',lightGold,1.7,1,'1 3')+
    pair(L('M56 42Q74 33 92 43',S,1.1)+P('M69 37Q64 32 65 29Q73 31 69 37M85 41Q91 32 94 36Q93 41 85 41Z',S)+
      petal(55,41,.82,8)+petal(76,34,1.17,-12)+petal(90,22,.55,9)+C(66,43,1.45,ivory))+
    petal(100,42,1.54,4)+C(101,64,2.5,gold)+C(101,64,1,D);
  break
 }
 case 10:{
  // Pañuelo de lunares anudado por delante, con puntas levantadas.
  const print=mix(ivory,b,.07);
  s=pair(P('M33 76Q42 29 97 25L103 51Q64 47 39 85Z',K,.61)+
    P('M32 72Q43 27 99 24L102 47Q64 46 39 82Z',B)+
    P('M37 69Q53 32 97 34Q56 38 37 69Z',D,.64)+
    L('M35 72Q54 40 97 43',D,2,.75)+L('M41 57Q59 34 90 29',S,1.1,.89)+
    [[40,67],[49,53],[51,62],[58,44],[61,54],[70,48],[72,38],[81,43],[85,32]].map(([x,y])=>E(x,y,2.45,2.15,print)).join(''))+
    P('M90 39Q65 41 54 13Q85 8 99 32Z',K)+P('M91 35Q62 34 54 13Q86 8 99 32Z',B)+
    P('M96 35Q78 39 62 18Q82 22 96 35Z',D)+P('M104 35Q108 11 147 16Q138 40 106 40Z',K)+
    P('M104 33Q116 9 147 16Q139 36 105 38Z',B)+P('M108 36Q124 20 140 20Q119 37 108 36Z',D)+
    L('M66 20Q83 29 94 30M112 31Q128 26 136 21',H,2)+
    [[66,16],[78,18],[84,27],[119,25],[128,18],[134,28]].map(([x,y])=>E(x,y,2.6,2.2,print)).join('')+
    P('M88 28Q103 21 112 29L115 46Q105 54 88 48L85 39Z',K)+
    P('M89 26Q106 22 112 30L113 43Q101 51 89 46L86 37Z',B)+
    P('M90 28Q104 44 112 32L113 43Q105 49 89 46Z',D,.48)+L('M91 29Q104 44 112 32',S,1.2)+
    C(95,40,2.6,print)+C(103,30,2.42,print)+C(106,43,2.3,print);
  break
 }
 case 11:{
  // Tejido de tartán cortado en diagonal y plegado en varias capas.
  const cloth='M34 47Q83 26 160 43L167 69Q99 64 38 75Z';
  const tartan=key+'plaid';
  defs+='<pattern id="'+tartan+'" width="25" height="25" patternUnits="userSpaceOnUse" patternTransform="rotate(-34)">'+
    P('M0 0H9V25H0ZM0 0H25V9H0Z',K,.57)+P('M0 0H9V9H0Z',ink,.35)+
    L('M4 0V25M0 4H25',S,1.15,.85)+L('M15 0V25M0 15H25',ink,2.5,.52)+
    L('M19 0V25M0 19H25',ivory,1.8,.92)+'</pattern>';
  s=P('M39 54Q53 28 82 29L139 32Q153 30 157 45Z',D)+
   P('M31 49L77 33Q104 25 161 41L156 53L40 61Z',B)+L('M35 48Q94 29 158 43',K,3,.74)+
   P('M37 58Q114 36 161 49L168 73Q113 63 39 78Z',K,.6)+P(cloth,B)+P(cloth,'url(#'+tartan+')')+
   P('M34 47L54 41 41 55 38 75ZM160 43L167 69 145 63Z',K,.3)+
   L('M35 48Q86 29 159 44M39 74Q112 60 165 68',D,3.6)+
   L('M36 49Q85 30 159 45M40 73Q112 59 165 67',S,.95,.89,'1.7 2.2')+
   at(134,54,1,P('M-9-9H9V10H-9Z',ink)+P('M-8-8H8V8H-8Z',ivory)+P('M0-6L6 0 0 6-6 0Z',D)+
    P('M0-3L3 0 0 3-3 0Z',b),4);
  break
 }
 case 12:{
  // Sarga bicolor. Letras de palo seco dibujadas a una sola puntada.
  const cotton=gradient('cotton',[[0,'#d7cdbb'],[28,ivory],[54,'#fcf8ec'],[100,'#d8cdbb']]);
  const round='M0 7.5C0 2.5 6.2 2.5 6.2 7.5S0 12.5 0 7.5Z';
  const letters='M0 11V1H3.5C8 1 8 7 3.5 7H0'+
   ' M9 7.5C9 2.5 15.2 2.5 15.2 7.5S9 12.5 9 7.5Z'+
   ' M18.5 1V11M24.1 4L18.6 8.8M21 7L24.5 11'+
   ' M33 10Q31 12 28.5 10.7C25 8.8 27.1 3.1 30.5 3.8Q33.5 4.1 33.2 7.6H27.2M29.2 1.5L31 0'+
   ' M36.6 11V4M36.6 6C38 2 42 3.7 42 6V11M42 6C43.4 2.2 47.4 3.3 47.4 6V11'+
   ' M60 11V4M60 6C61.2 2.2 65.8 3.4 65.8 6V11';
  const script=(c,w,o)=>L(letters,c,w,o)+G('translate(50.6 0)',L(round,c,w,o));
  s=P('M35 64C35-4 165-4 165 64Q100 43 35 64Z',B)+
    pair(L('M94 14Q55 22 49 58',D,1.4)+L('M94 15Q57 23 51 58',S,1,.75,'2 2')+
      E(52,36,2,2.4,D)+E(52,35,1.1,1.35,K))+
    P('M49 57Q59 14 100 13Q141 14 151 57Q100 44 49 57Z',cotton)+
    pair(L('M52 56Q61 17 98 15',D,1,.55,'2 2'))+
    E(100,14,7,3.8,D)+E(99,13,6.6,3,B)+
    at(62.5,29.8,1.14,script(D,2.18,.72))+at(62.5,29,1.14,script(D,1.94,1))+
    P('M35 62Q100 40 165 62L150 71Q100 62 50 71Z',K)+
    P('M35 60Q100 38 165 60L151 69Q100 58 49 69Z',B)+
    L('M42 61Q101 43 158 61M46 64Q101 50 154 64',S,1,.88,'2.1 2.1')+
    L('M50 68Q100 57 150 68',H,1.8);
  break
 }
 case 13:{
  // Lince de felpa, pinceles oscuros y hocico cosido en dos piezas.
  const cream='#fff0d3',whisker='#643e34',blush='#dc9674';
  s=pair(P('M44 38Q43 30 39 22L46 25 43 14 50 22 51 13 56 26 54 34Z',whisker)+
     P('M44 52Q38 44 45 21Q62 20 78 38Z',D)+
     P('M45 51Q41 35 46 23Q63 23 76 38Z',B)+
     P('M49 45Q45 36 49 27Q58 27 68 39Z',cream)+
     P('M51 40L51 31 61 38Z',blush)+L('M48 24Q59 25 71 38',cream,1.1,.9,'1 2'))+
    P('M38 61C44 0 156 0 162 61L168 60 162 69Q100 58 38 69L32 60Z',B)+
    P('M82 19L89 28 90 17 95 18 100 32 105 18 110 17 111 28 118 19Q101 13 82 19Z',D,.66)+
    pair(P('M37 52L49 55 42 48 52 50Q65 44 77 54Q90 57 100 51L100 66Q71 62 40 67L32 59 42 59Z',cream)+
      P('M49 43L63 47 56 38Z',D,.65)+E(78,41,4.7,5.6,whisker)+C(76.8,39.3,1.65,cream)+
      E(67,50,5.3,2.5,blush,.87)+L('M57 35Q63 29 73 26',cream,1.5,.7,'1 3')+
      L('M81 53L64 58M80 49L63 48',whisker,1.3,.77))+
    E(100,52,18,8.5,cream)+pair(L('M100 48Q97 55 91 51',whisker,1.9)+C(88,47,.95,whisker)+C(85,51,.88,whisker))+
    P('M94 44Q100 41 106 44Q105 47 100 50Q95 47 94 44Z',whisker)+L('M97 44H101',blush,1.4)+
    P('M38 64Q100 52 162 64Q148 74 132 72Q100 69 68 72Q52 74 38 64Z',D)+
    P('M39 62Q100 50 161 62Q148 71 132 69Q100 66 68 69Q52 71 39 62Z',B)+
    L('M48 64Q100 56 152 64',cream,1.5,.92,'2 2')+
    pair(P('M61 60L64 65 67 59M73 59L76 63 79 58Z',D,.82));
  break
 }
 }
 return '<g stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+s+'</g>'
}
special.palette=['#7943bc','#5566ba','#28637d','#b16438','#cd4380','#343854','#237f90','#355fc0','#253e88','#298070','#c63645','#934a89','#a43d52','#d09154'];
window.piqueSpecialCap=special;
})();
