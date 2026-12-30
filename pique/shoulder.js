/* Pique · Figuras de hombro. Las patas se apoyan en la costura, incluso al celebrar. */
;(()=>{
'use strict';
const ink='#241a35',cream='#fff0ce',white='#fffcf2',gold='#ffc453';
const E=(x,y,r,h,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'" opacity="'+o+'"/>';
const C=(x,y,r,c,o)=>E(x,y,r,r,c,o);
const P=(d,c,s='',w=1.1)=>'<path d="'+d+'" fill="'+c+'" '+(s?'stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const L=(d,c,w)=>P(d,'none',c,w);
const pair=a=>a+'<g transform="scale(-1 1)">'+a+'</g>';
const eye=(x,y,r=2.9)=>C(x,y,r+.65,white)+C(x-.2,y+.1,r,ink)+C(x-1,y-.9,r*.38,white)+C(x+.8,y+1,.48,white);
const foot=(x,c)=>E(x,0,4.35,2.7,ink)+E(x,-.75,3.8,2.42,c)+L('M'+(x-1)+' 1v-1.6m2 1.8v-1.4',ink,.65);
const glint=(x,y,c)=>'<g transform="translate('+x+' '+y+')">'+P('M0-3L1-1 3 0 1 1 0 3-1 1-3 0-1-1Z',c)+'</g>';
const macaw=()=>{
 const c='#24bfbb',d='#07455f',f='#dd5052';
 return P('M5-15Q22-6 15 13L10 6 8 11 3-4Z',d,ink)+L('M10-6L13 5',c,2)+
  E(1,-12,12,13,ink)+E(1,-12,10.8,12,c)+E(-2,-10,8,10,cream)+
  P('M8-22Q21-17 16-2L12-5 12-1Q1-5 8-22',d,ink)+P('M7-20Q17-17 15-9L11-11 12-8Q3-10 7-20',c)+
  P('M-13-19Q-2-12 9-20L13-16Q7-10-10-13Z',f,ink)+C(5,-15,2.6,gold)+
  C(-2,-28,14.4,ink)+C(-2,-28,13.3,c)+E(-5,-27,11,8.6,cream)+eye(-10,-27,2.45)+
  P('M-2-31Q7-34 7-25Q5-20-2-24Z',ink)+L('M4-28l-2 2',white,1.05)+
  P('M-17-23Q-10-26-8-20Q-11-16-15-16Z','#d26729',ink)+P('M-14-26Q-22-25-18-18Q-15-22-9-21Q-9-26-14-26Z',gold,ink)+
  P('M7-38Q9-49 19-49L17-44 20-45Q19-38 8-35Z',f,ink)+L('M8-36L16-45',cream,.9)+
  P('M-20-39Q-12-36-5-45Q-2-48 1-45Q7-39 14-41L11-32Q-3-37-15-31Z','#293854',ink)+
  L('M-18-38Q-11-35-5-43Q-2-46 1-43Q6-37 12-40',gold,1.5)+glint(-3,-39,white)+foot(-6,gold)+foot(5,gold)
};
const raccoon=()=>{
 const c='#bd6543',d='#643642',w='#fee3b2';
 return P('M6-7C29-11 14-29 19-24C36-10 16 6 6-2Z',c,ink)+L('M19-8L23-6M21-15L25-15',d,3)+
  E(0,-10,11,11,d)+E(0,-9,9,10,c)+E(0,-9,6.6,8,w)+
  P('M6-18Q18-14 16-5L10-8 9-5 4-14Z','#34708f',ink)+P('M-12-18Q0-13 12-18V-13Q0-6-12-13Z','#449abc',ink)+L('M-8-13L-3-12',white,1.3)+
  pair(C(11.9,-34.5,6.6,ink)+C(11.9,-34.5,5.5,c)+C(12.7,-34.8,3.75,w))+
  P('M-15-29Q-12-39-4-38L-6-41 0-39 3-42 5-38Q14-38 15-28L18-24 15-24 16-20Q0-9-16-20L-15-24-18-24Z',c,ink)+
  pair(P('M2-22Q6-34 14-29L16-23 13-22 14-20Q7-17 2-22Z',d)+P('M2-29Q9-37 13-31L10-31 6-28Z',w)+eye(8,-25,2.65))+
  E(0,-21,6.8,5.25,w)+P('M-3-23Q0-25 3-23Q0-17-3-23Z',ink)+L('M-2-19Q0-18 2-19',ink,.78)+
  pair(foot(5,d)+E(8,-8,2.8,4.4,d)+L('M7-7v1m2-1v1',w,.7))
};
const dragon=()=>{
 const c='#a287e4',d='#4b3286',a='#55d8be';
 return P('M6-9Q20-7 23-19Q26 4 4-3Z',c,ink)+P('M18-14L22-22 26-15Z',a,ink)+
  pair(P('M8-13Q13-30 21-26L19-21 23-14Q17-17 16-12L12-14 9-9Z',d,ink)+P('M12-16L18-23 17-17Z',a))+
  E(0,-11,11.4,12,ink)+E(0,-11,10.3,11,c)+E(0,-10,6.6,8,cream)+L('M-5-8H5M-4-5H4','#db8d69',1)+
  pair(P('M7-32Q15-36 12-44Q20-37 12-29Z',gold,ink)+P('M10-30L20-34 16-25 19-26Q18-20 9-20Z',a,ink))+
  P('M-14-28Q-13-38-2-37L2-41 4-36Q16-34 14-21Q13-15 0-15Q-16-13-14-28Z',c,ink)+
  pair(eye(7.5,-26,3.2)+C(11,-22,1.35,'#fdaac1'))+
  E(-1,-20,8.5,5.6,cream)+L('M-4-19Q-1-17 3-19',d,1.2)+P('M1-18L3-19 2-16Z',white)+C(-4,-21.5,.87,d)+C(2,-21.5,.87,d)+
  glint(0,-31,a)+pair(foot(5,c)+L('M8-12L7-9',d,3))
};
const owl=()=>{
 const c='#56a891',d='#145258',lime='#bada6f',w='#fff2c4';
 return E(0,-13,15,14,ink)+E(0,-13,14,13,c)+E(0,-11,10,11,w)+
  pair(P('M11-19Q23-15 15-3L11-7 10-5Q6-11 11-19Z',d,ink)+L('M14-15l1 5',lime,1.6)+L('M2-9l2 2 2-2',c,1.5))+
  P('M-16-35L-6-32Q0-34 6-32L16-35 15-28Q21-11 0-12Q-21-11-15-28Z',d,ink)+
  pair(C(7,-23,7.6,w)+C(7,-23,5.4,'#e1a34b')+eye(7,-23,3.9)+P('M2-31Q9-38 16-35L11-30Z',lime,ink))+
  P('M-3-20L0-22 3-20 0-16Z',gold,ink)+
  P('M0-31Q-15-35-11-43Q-1-42 0-31Q0-47 13-44Q12-33 0-31Z',lime,ink)+
  L('M-8-40L0-31 9-41',d,1.2)+C(0,-32,3.4,'#ec7568')+C(-1,-33,1,w)+pair(foot(5,gold))
};
const figures=[macaw,raccoon,dragon,owl].map(draw=>draw());
window.piqueShoulder=i=>'<g transform="translate(155 164) rotate(9)">'+E(0,0,15,3.3,ink,.35)+'<g class="pva-perched">'+figures[i]+'</g></g>';
})();
