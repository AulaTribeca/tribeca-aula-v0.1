/* Pique · 108–135. Cada corte tiene una capa detrás de la nuca y otra delante.
   El retrato aplica el largo, la textura, las puntas, el reflejo y el ajuste al gorro. */
;(()=>{
'use strict';
let seq=0;
const safe=(s,d)=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)?s:d;
const mix=(s,t,v)=>'#'+[1,3,5].map(i=>Math.round(parseInt(s.slice(i,i+2),16)*(1-v)+parseInt(t.slice(i,i+2),16)*v).toString(16).padStart(2,'0')).join('');
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const L=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
const pair=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
const pos=(s,x,y,deg=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+k+')">'+s+'</g>';
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
window.piqueCuts340=(n,h,streak,skin)=>{
 if(!Number.isInteger(n)||n<0||n>27)return {front:'',back:''};
 const id='pq340h'+(++seq)+'-';
 let front='',back='',defs='';
 const raw=safe(h,'#452e2c'),stripe=safe(streak,null);
 const light=[1,3,5].reduce((s,i,k)=>s+[.25,.65,.1][k]*parseInt(raw.slice(i,i+2),16),0)/255;
 const c=mix(raw,'#352844',Math.max(0,.29-1.6*light));
 const deep=mix(c,'#100714',.67),lo=mix(c,'#1b0e22',.37),hi=mix(c,'#fff0dd',.12+.17*light);
 const sheen=mix(c,'#fff4dc',.32+.22*light),dye=stripe||mix(c,'#f8ceaf',.19+light*.23);
 const gleam=stripe?mix(dye,'#fffad9',.33):sheen;
 const grad=(key,steps)=>{
  defs+='<linearGradient id="'+id+key+'" x1=".42" y1="0" x2=".49" y2="1">'+steps.map(([p,color,o=1])=>'<stop offset="'+p+'%" stop-color="'+color+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
  return 'url(#'+id+key+')';
 };
 const hair=grad('h',[[0,lo],[27,hi],[46,c],[80,lo],[100,deep]]);
 const silk=grad('s',[[0,c],[15,hi],[35,c],[65,lo],[82,c],[100,deep]]);
 const tint=grad('t',[[0,mix(c,dye,.47)],[27,gleam],[56,dye],[84,mix(c,dye,.71)],[100,mix(lo,dye,.35)]]);
 const fine=d=>L(d,deep,1,.74), flash=d=>L(d,sheen,1.36,.77),spark=d=>L(d,gleam,1.62,.92);
 const base=P('M42 84Q31 54 54 35C72 12 128 12 146 35Q169 54 158 84L146 67Q138 48 100 48Q62 48 54 67Z',hair);
 function fade(){
  return P('M43 85Q36 49 56 34Q90 10 130 25Q163 40 157 85L149 74L145 58Q125 45 100 47Q75 45 55 58L51 74Z',grad('f',[[0,lo],[55,lo],[80,mix(safe(skin,'#dda17c'),lo,.55)],[100,lo,.18]]))+
   pair(L('M45 62L47 58M49 61L51 57M46 69L48 65M50 68L51 64M46 74L47 72',lo,1.1,.71));
 }
 const center=()=>base+pair(P('M100 17Q61 10 42 46Q35 65 45 84Q53 73 54 57Q83 56 100 40Z',hair)+
    P('M96 23Q61 28 48 56Q61 34 94 27Q77 38 59 51Q84 47 96 23Z',tint)+fine('M86 20Q49 29 44 59M97 34Q80 52 62 54')+flash('M56 39L62 33M67 31L71 29M73 40L80 35'))+
    L('M100 18V40',deep,1.8)+L('M100 20V40',safe(skin,'#e1aa86'),.78);
 // Lazy SVG definitions keep the many coiled strands light in the chooser.
 const motifs=new Set();
 function use(key,draw,x,y,a=0,k=1){
  if(!motifs.has(key)){defs+='<g id="'+id+key+'">'+draw()+'</g>';motifs.add(key)}
  return '<use href="#'+id+key+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')"/>';
 }
 const coil=(x,y,k,a,bright=false)=>use(bright?'a':'o',()=>
  P('M-16 0Q-19-9-10-12Q-6-19 1-15Q11-18 12-10Q21-4 15 3Q17 11 8 12Q3 19-4 14Q-14 17-14 7Q-20 5-16 0Z',hair)+
  P('M-16 0Q-14-10-6-9Q-6-14 2-14Q12-14 12-5Q9-11 5-8Q8-2 2 0Q6-7 0-7Q-8-7-5 2Q-13 0-10-6Q-15-5-16 0M-13 3Q-7-1-3 6Q-10 3-10 8ZM1 9C-2 0 12-6 10 4Q5 0 1 9',bright?tint:hi,.97)+
  L('M-12 0C-17-7-5-9-8-3M-4-7Q4-15 9-7M-2 4Q-4 0 0-3M6 9Q14 8 12 0',deep,1.14,.73)+
  L('M-13-5L-11-7M-5-11Q-2-14 1-12M6 1Q9 0 10 3',bright?gleam:sheen,1.1,.88),x,y,a,k);
 const cluster=(arr,offset=0)=>arr.map(([x,y,k,s],i)=>coil(x,y,k,(i*73+offset)%207-101,!!s)).join('');
 const ring=(x,y,rx,ry,r,count)=>rep(count,i=>{
   const a=6.283185*i/count;
   return coil(x+Math.round(rx*Math.sin(a)),y+Math.round(ry*Math.cos(a)),.01*Math.round(r*(100+Math.cos(i*23)*12)),(i*89)%330-165,i%7===1);
 });
 const waves=L('M52 56C60 65 68 51 60 54M48 66Q55 72 56 63M47 73Q47 82 52 79',lo,1.37);
 if(n===0){
  front=fade()+P('M39 54Q31 19 75 13Q144 3 160 42L151 56Q119 40 74 48L53 54Z',hair)+
   cluster([[49,44,.54],[59,32,.65],[70,26,.76],[87,22,.77],[102,23,.81],[118,22,.74],[131,26,.72],[144,34,.69],[153,46,.52],[81,33,.66],[98,34,.64],[119,33,.64],[53,48,.43],[63,42,.49,1],[72,41,.52,1],[88,42,.46],[100,43,.48],[111,42,.55],[124,41,.52],[137,44,.54],[146,48,.46]])+
   L('M40 67L55 57M41 72L50 66',safe(skin,'#e1aa86'),2.1);
 }
 if(n===1||n===4||n===5){
  const high=n===1, asym=n===4;
  const left=high?13:asym?13:19,right=asym?165:200-left;
  const y=high?99:asym?122:174;
  back=P('M'+left+' 70Q22 10 100 11Q167 13 '+right+' 68Q190 '+y+' 100 '+(y+12)+'Q14 '+y+' '+left+' 70Z',silk);
  const brim=[[36,57,1.07],[45,40,1.11],[59,32,1.16],[78,24,1.1],[98,24,1.26],[119,25,1.18],[137,33,1.13],[151,44,1],[159,58,1]];
  const temple=[[27,72,1.15],[23,92,1.16],[30,110,1.17],[39,127,1],[45,95,1],[47,73,.97],[46,112,.84],[54,132,.72]];
  const tail=[[30,132,1.14],[38,151,.98],[52,159,1.03],[64,170,.85],[46,141,.87,1],[57,143,.78],[62,156,.65]];
  const fringe=[[52,52,.96],[68,40,.98],[89,39,1],[109,38,1.06],[130,43,1.04],[146,55,.89],[65,52,.68],[83,48,.72,1],[103,49,.73],[120,49,.72],[135,55,.58]];
  if(high){
   front=base+cluster(brim)+pair(cluster([[25,65,.92],[27,82,.94],[35,96,.86],[43,76,.77],[44,58,.92,1]]))+cluster(fringe,144)+pair(waves);
  }else if(asym){
   front=center()+cluster(brim.slice(0,7))+cluster(temple.slice(0,5))+cluster([[50,55,1],[61,42,1.17],[80,38,1.14,1],[104,34,1,1],[121,33,.8],[100,47,.79],[77,52,.86],[61,63,.7,1],[43,80,.79],[33,94,.85,1],[48,112,.75],[52,127,.56]])+
    P('M135 35Q161 41 156 78Q154 56 130 48Z',hair)+fine('M135 39Q147 48 153 65M128 43Q140 49 148 63')+
    L('M131 39Q151 50 154 66M127 44Q139 49 144 59',hi,2.1);
  }else{
   front=base+pair(cluster(temple)+cluster(tail,129))+cluster(brim)+cluster(fringe,46)
    +pair(cluster([[31,70,.79],[42,57,.76,1],[39,84,.72],[50,99,.63,1],[29,114,.93],[46,123,.73],[41,140,.67],[65,164,.61,1]],51));
  }
 }
 if(n===2||n===3){
  const puff=(x,y)=>ring(x,y,15,13,.83,9)+coil(x,y,1,16)+coil(x-9,y+3,.73,140,true)+coil(x+5,y+6,.76,50);
  if(n===2){
   back=pair(puff(46,45));
   front=center()+pair(waves+P('M52 39Q45 57 58 76Q44 68 43 50Z',hair)+L('M52 62Q64 68 55 77Q51 83 58 86',lo,1.7));
  }else{
   back=P('M41 70Q61 6 79 15H122Q156 38 157 65Z',silk);
   front=center()+pair(waves+L('M51 46Q55 35 73 24M61 45L83 25',hi,2))+
    cluster([[65,31,1.1],[80,19,1],[96,15,1.05],[112,17,1.16],[130,23,1.21],[142,40,1.03],[78,34,1.09,1],[94,31,1.14],[115,31,1.2],[132,38,.96],[103,46,.83,1],[117,50,.84],[96,57,.5],[122,60,.53,1]])+
    L('M104 51Q113 57 105 63T107 76M95 50Q89 61 95 64',lo,2);
  }
 }
 // Secciones lisas. Las puntas de los flequillos no dependen de la melena.
 const straight=(end=160)=>pair(P('M100 18Q44 13 34 61Q25 108 31 '+(end-5)+'Q40 '+(end+2)+' 56 '+(end-2)+'L53 '+(end-10)+'L61 '+(end-3)+'Q49 102 53 73Q50 34 100 30Z',silk)
   +P('M86 24Q35 36 42 94Q44 '+(end-8)+' 40 '+(end-4)+'L49 '+(end-2)+'Q45 125 47 94Q41 44 86 24Z',tint)
   +fine('M61 34Q31 54 37 102L36 '+(end-9)+'M52 79L54 '+(end-6))+spark('M44 70V83M45 87V91'));
 const waterfall=(end=161)=>P('M41 '+(end-2)+'L30 83Q29 18 100 16Q171 18 170 83L159 '+(end-2)+'Q100 '+(end+2)+' 41 '+(end-2)+'Z',silk);
 function bangs(y,mode=0){
  const fringe=mode===1?'L133 0L129-8L128 0H107L104-5V0H80L79-12L76 0H45':'L127 0L125-6V0H93L89-9L88 0H72L67-6L68 0H45';
  return base+P('M43 '+y+'Q39 14 100 14Q161 14 157 '+y+'L154 '+(y-3)+'L149 '+y+'L131 '+y+'L128 '+(y-7)+'L126 '+y+'H94L91 '+(y-6)+'L90 '+y+'H73L70 '+(y-8)+'L69 '+y+'H54L49 '+(y-4)+'L47 '+y+'Z',hair)
    +pos(P('M45-2L47-8Q90-14 153-9L155-3'+fringe+'Z',lo,.3),0,y-1)
    +P('M82 21Q59 32 59 '+(y-.4)+'L69 '+(y-.4)+'Q67 37 82 21M88 21Q80 34 80 '+(y-1)+'H84Q82 33 88 21M117 22Q133 31 136 '+(y-3)+'H132Q131 35 117 22',tint)
    +pair(fine('M72 23Q53 33 53 '+(y-2)+'M88 22Q75 33 73 '+(y-3)+'M96 20Q90 26 92 '+(y-11))+
      flash('M54 43L57 37M75 41L77 36M87 36L88 32M96 39V35'))
    +spark('M63 43L65 38M67 39L68 36M81 36L82 33');
 }
 const wisps=()=>base+pair(P('M100 18Q68 12 48 45Q40 60 41 98Q50 92 56 60Q78 64 100 28Z',hair)
   +P('M92 20Q66 29 60 66Q85 57 92 20M96 22Q77 39 80 70Q93 58 96 22M99 24L94 71Q102 56 99 24Z',hair)
   +P('M89 25Q69 33 63 63Q78 49 89 25M53 54Q46 60 44 87L53 64Z',tint)
   +fine('M66 31Q43 48 44 75M95 27Q84 47 83 62')
   +flash('M53 48L57 42M80 47L83 38M94 41V36')+spark('M67 49L72 41'));
 const tendril=P('M52 47C28 70 60 91 44 116Q65 100 51 77Q46 62 61 48Z',silk)
    +P('M48 53Q37 65 50 86Q55 95 50 107Q59 95 52 83Q42 68 48 53',tint)
    +L('M46 69Q51 76 43 90Q38 105 48 110',lo,1.3);
 const bun=(x,y,k=1,deg=0)=>pos(P('M-25 4C-32-14-10-28 4-23C18-27 30-7 24 6Q22 25 0 23Q-22 25-25 4Z',silk)
   +P('M-20 13Q-26-14 3-17Q23-18 25-3Q17-17-1-11Q-14-6-20 13M-4 22Q-18 5 0-5Q-10 6-4 22',tint)
   +P('M-24-4Q-9-24 13-13Q0-17-7 0Q-10 12 0 21Q-19 20-24-4Z',hair)
   +P('M-23-4Q-8-20 9-14Q-9-13-19 4Z',tint)
   +fine('M-26-2Q-13-18 6-15M-14 13Q-16 0-3-10M-1 18Q-1 5 12 0M3-6Q16-10 21 5')+
   flash('M-18 2L-15-3M-12-5L-9-7M13-6L16-3M5 8L10 4')+spark('M-18-8L-11-12'),x,y,deg,k);
 const twinTail=P('M39 37C8 67 22 107 14 139Q14 183 49 205Q36 189 33 161Q39 180 56 189Q30 155 43 102Q50 61 52 49Z',silk)
   +P('M39 44Q22 65 25 109Q14 157 39 186Q28 162 33 111Q27 75 39 44Z',tint)
   +L('M28 66Q14 98 21 118Q8 143 24 172',hi,2)+fine('M43 56Q30 81 39 113Q29 153 38 172')
   +spark('M27 81L27 98M26 104L24 114M22 133V144');
 if(n===6||n===7){
  back=pair((n===7?twinTail:'')+bun(48,38,.96,-28));
  front=(n===6?wisps():bangs(64,1))+pair(tendril);
 }else if(n===8){
  back=bun(100,23,1.31,17)+L('M66 25L134 32',lo,4.2)+L('M67 24L82 26',tint,1.6);
  front=center()+P('M67 24Q105 6 133 24Q101 14 67 24',tint)+pair(L('M56 59Q48 76 55 84M50 68Q55 72 56 69',lo,1.5))+
   P('M91 25Q70 29 64 59Q78 37 91 25',tint);
 }else if(n===9){
  back=pair(bun(42,112,.98,24));
  front=center()+pair(tendril)+P('M122 21Q98 52 57 61Q105 64 121 32Q135 57 147 61Q141 38 122 21Z',hair)
   +P('M118 23Q100 43 67 55Q94 54 118 23',tint)+fine('M119 28Q110 46 90 55')+spark('M96 44L101 40M104 38L108 35');
 }
 const point=(x,y,k,deg,accent=false,stretch=1)=>use('p'+Number(accent),()=>P('M-11-3Q-14 5-10 15L-6 10Q-4 23-10 40Q9 26 12 8Q13-6 3-12Q4-8-11-3Z',hair)+
   P('M1-7Q12 2-7 36Q10 18 9 2Z',accent?tint:hi)+fine('M-6 6Q-2 17-8 35')+
   L('M3 5L1 10M5 8L4 11',accent?gleam:sheen,1.55,.84),x,y,deg,k+' '+(k*stretch).toFixed(2));
 const blades=()=>base+P('M35 64Q23 50 48 21L39 26Q57 5 87 13Q124 4 139 20L147 13L145 26Q170 34 162 69Q155 54 126 60L89 50L61 62Z',hair)
   +pair(point(50,52,.78,11)+point(66,39,.84,30,true)+point(82,31,.94,9))+
   point(106,29,1.09,-9,true)+point(93,39,1.03,-30)+L('M121 26L114 39M111 45L108 53',hi,1.9);
 const shagBack=()=>pair(P('M43 50Q28 94 44 114L29 102Q29 132 56 148L48 132Q54 149 79 161L91 56Z',silk)
   +point(49,87,1.19,16,true)+point(50,105,1.36,-23)+point(68,109,1.18,-21,true));
 if(n===10){
  front=fade()+P('M30 50L50 20L47 32L86 10L78 23L119 4L114 19L145 9L141 27L162 20L149 38L178 34L149 59L67 45Z',hair)
    +P('M109 26L142 13L135 21ZM65 35L114 9L103 26Z',tint)
    +point(133,40,1.03,-126)+point(103,46,1.09,-149,true)+blades()
    +point(69,42,.96,64,true)+point(111,38,1.11,51)+point(120,37,.79,11,true);
 }else if(n===11){
  back=waterfall(207);
  front=straight(210)+P('M45 64Q37 25 90 14Q161 3 163 75L148 93L144 56L109 64L117 52L77 66L83 58Z',hair)
    +pair(P('M44 55Q40 109 40 122L67 131L65 121L73 124L56 52Z',silk)+P('M49 57L48 122L59 125L54 57Z',tint)+spark('M50 68V79M52 75V84'))
    +P('M144 40Q122 13 100 29Q52 72 28 59Q61 82 117 43L97 76Q145 61 144 40',hair)
    +P('M136 34Q106 15 85 43Q71 57 54 62Q78 68 103 43Q122 27 136 34M128 47L105 70Q126 61 128 47',tint)
    +L('M131 22Q99 18 78 43Q64 56 49 57M90 14Q68 16 49 37',lo,1.4)+spark('M80 52L89 44M92 41L96 38M119 57L124 52');
 }else if(n===12){
  back=pair(twinTail+point(42,57,1.1,14,true)+point(34,90,1.27,8)+point(35,119,1.31,-8,true)
    +P('M39 35Q20 21 13 37L24 42L15 51L44 46Z',hair)+L('M31 49L46 32',tint,7));
  front=blades()+pair(point(50,55,1.08,-20,true,.96));
 }else if(n===13){
  back=shagBack();
  front=blades()+pair(point(44,61,1.07,4)+point(46,45,1.21,-25,true)+point(55,61,.96,-14))+
    P('M87 20C66-4 122-10 126 10C115-1 78 4 98 21Z',hair)+L('M86 14Q82 7 96 5',hi,1.5);
 }
 // Las nucas de los mullets quedan detrás de las orejas y respetan las patillas.
 const tuft=()=>P('M39 59C26 39 55 15 85 17Q119 9 142 30Q158 35 159 56L145 50L143 62L125 57L116 63L108 54L92 62L89 56Q69 66 54 57Q41 64 34 66Z',hair)
  +P('M56 40Q62 25 99 19Q76 26 65 51L66 46L55 60Q59 49 56 40M125 27Q138 36 139 57Q131 51 129 40Z',tint)
  +fine('M85 22Q64 28 62 45M94 26L81 55M99 28Q93 41 96 53M106 23Q122 38 116 58M132 28Q142 37 143 45')+
   flash('M80 40L84 34M103 35L104 41M112 37L114 42M121 35L123 40')+spark('M64 37L69 32M132 42L133 45');
 const nape=(y,slim=false)=>pair(P('M48 53Q38 93 '+(slim?42:31)+' '+(y-19)+'Q47 '+(y-9)+' 53 '+y+'L54 '+(y-12)+'Q64 '+(y+3)+' 88 '+(y+6)+'L80 41Z',silk)
   +P('M52 93L43 '+(y-17)+'L50 '+(y-9)+'L56 97Z',tint)+fine('M60 102Q50 122 59 '+(y-14)));
 const curlTop=()=>P('M38 52Q26 26 62 21Q121-12 156 36Q166 56 149 64Q134 48 118 63Q97 54 70 67Z',hair)
   +cluster([[49,44,.96],[68,33,1.08],[87,25,1.1],[107,27,1.14],[127,31,1.11],[144,45,1.08],[60,52,.85,1],[84,46,.99],[111,43,1,1],[131,52,.78],[101,57,.67],[74,59,.65]],76);
 const swept=()=>P('M39 63Q17 32 59 23Q80 2 110 16Q144 9 159 36Q165 50 152 65L147 54Q121 44 112 56Q80 51 75 58Q52 53 39 63Z',hair)
   +P('M51 27C18 40 56 67 83 36Q115 3 145 38Q123 26 108 45C74 85 18 58 51 27Z',silk)
   +P('M44 39C53 61 74 34 87 27Q104 15 128 25Q108 23 98 32C74 61 44 61 44 39Z',tint)
   +P('M146 34Q163 42 152 63Q149 46 132 49Q114 72 92 62Q97 57 115 43Q130 30 146 34Z',hair)
   +P('M111 55Q143 24 153 53Q140 37 127 49Q115 60 102 59Z',tint)
   +fine('M49 42Q55 28 88 17M54 57Q72 64 99 36M106 50Q130 25 145 34M126 57Q138 48 147 55')
   +spark('M64 45L70 41M73 40L78 35M121 47L128 43')+flash('M56 34L64 28M69 25L74 23M140 27L146 31');
 if(n>=14&&n<=18){
  const sideburn=pair(P('M43 47Q42 74 51 86L55 62L63 52Z',silk)+L('M47 61L51 75',hi,1.6));
  if(n===14){back=nape(143,true)+pair(point(46,107,.89,-8));front=fade()+tuft()+pair(L('M42 67L53 64',safe(skin,'#e1aa86'),1.8))}
  if(n===15){
   back=pair(P('M45 51C19 98 53 97 30 124Q24 133 38 146Q36 139 43 139Q56 162 78 149L80 46Z',silk)
    +P('M42 80Q57 99 40 121C27 140 57 136 55 156Q77 145 53 129Q45 125 55 109Q56 91 42 80Z',hair)
    +P('M49 102Q50 108 40 125Q39 131 48 136L57 144Q54 134 46 128Q45 125 53 108Z',tint)+flash('M45 118L42 125M51 136L54 140'));
   front=fade()+sideburn+swept();
  }
  if(n===16){
   back=nape(151)+pair(cluster([[44,62,.91],[40,85,.85],[39,103,.89],[33,121,.96],[44,136,.95],[57,147,.88],[73,143,1],[48,119,.79,1],[59,133,.78]],52));
   front=fade()+curlTop()+pair(coil(48,57,.51,49));
  }
  if(n===17){
   back=nape(187,true)+pair(P('M48 54Q40 77 30 109L41 136L61 104L61 63Z',silk)+point(39,87,1.02,9,false,1.6)+point(39,111,1.05,9,true,1.58)+P('M49 55Q41 122 33 183L40 171L47 199L53 171L64 194L78 86Z',silk)+
    P('M50 95Q37 154 47 188Q51 167 57 103Z',tint)+spark('M46 133L45 151M45 159L46 167'));
   front=fade()+sideburn+bangs(59,1)+pair(L('M50 61L52 76',hi,1.6));
  }
  if(n===18){
   back=nape(164)+shagBack()+pair(point(42,121,1.21,-33,true,1.28)+point(58,132,1.05,-20,false,1.48));
   front=base+pair(point(43,54,1.03,1)+point(51,48,1.04,-18,true))+swept()+point(91,44,.8,-31);
  }
 }
 if(n===19){back=waterfall(131);front=straight(131)+bangs(65)}
 if(n===20){front=fade()+bangs(49,1)+pair(P('M42 48L52 49L47 77Z',silk)+L('M44 48L50 57',hi,1.15))}
 if(n===21){back=waterfall(205);front=straight(208)+bangs(51)+pair(P('M55 48L50 95L61 110L63 54Z',hair)+L('M56 62L56 95',hi,1.2))}
 if(n===22){
  back=P('M127 34Q170 25 181 83Q193 124 146 159Q173 118 147 100Z',silk)+P('M152 43Q191 65 170 120Q180 80 152 43Z',tint);
  front=wisps()+pair(tendril)+P('M92 32Q84 54 96 67Q91 48 100 31',hair);
 }
 if(n===23){
  back=waterfall(203);
  front=straight(205)+wisps()+pair(P('M55 48C34 89 73 113 47 152Q79 128 60 93Q48 82 66 54Z',silk)
   +P('M62 50Q42 73 60 100Q75 124 50 147Q66 129 54 104Q40 67 62 50Z',tint)+spark('M50 72V82M52 89L56 97'));
 }
 // Rastas de anchura irregular, con reflejos fragmentados a lo largo de cada mechón.
 if(n>=24){
  function loc(x,y,height,angle,k,accent=false,band=false){
   const strand=use(accent?'twin':'single',()=>
    P('M-5 4Q-4-4 4 2Q8 4 6 10Q3 24 5 35L5 46Q6 51 4 64L5 75Q7 82 5 95Q5 103-2 100Q-7 99-5 91Q-6 84-5 80L-5 67L-6 54L-5 39L-6 34L-4 22Z',accent?tint:silk)+
    L('M-3 8L-2 18L-3 29L-2 35M-3 40L-3 55M-4 58L-2 70L-3 83M-3 86L-2 94',accent?gleam:hi,1.47,.85)+
    L('M2 5L3 15M2 28L3 34L2 40M3 43L3 59M2 67L3 78M3 87L2 96',deep,1.15,.62)+
    L('M-4 15L-1 16M-3 35L2 36M-4 57L-2 58M-4 74L1 75M-3 90L-1 91',accent?gleam:sheen,1.13,.77),x,y,angle,k+' '+(height*.01).toFixed(2));
   return strand+(band?pos(P('M-6 0Q0 2 6 0V7Q0 9-6 7Z','#c89056')+L('M-5 1L4 2M-5 5L4 6','#ffdb95',1.8)+L('M-3 1L-3 6','#fff0b5',1.5),x-Math.sin(angle*Math.PI/180)*height*.7,y+Math.cos(angle*Math.PI/180)*height*.7,angle,k):'');
  }
  const temple=pair(loc(51,31,46,9,1.3)+loc(63,23,42,19,1.28)+loc(72,21,34,28,1.07,true));
  if(n===24){
   front=fade()+temple+rep(10,i=>loc(64+i*8,22+Math.round(Math.cos(i)*4),33+i*11%18,28-i*6,1.21,i===2||i===6,i===5))
    +rep(7,i=>loc(60+i*13,13+Math.abs(i-3)*3,24+i*7%13,42-i*10,1.13,i===2));
  }
  if(n===25){
   back=waterfall(133)+pair(rep(6,i=>loc(44+5*i,43,92+i*9%26,9-3*i,1.28,i===2)));
   front=base+rep(9,i=>loc(52+8*i,33-i*2,66+i*3,22+i*3,1.38,i===3||i===6,i===1||i===5))
    +rep(5,i=>loc(125+5*i,22+i*3,40+i*6,-37+6*i,1.29,i===2,i===3))+
    rep(5,i=>loc(107+6*i,14+i*4,48+i*8,56+i*1.6,1.11,i===2));
  }
  if(n===26){
   back=waterfall(192)+pair(rep(6,i=>loc(34+9*i,60,114+i*17%27,6-i*2,1.53,i===1)));
   front=center()+pair(rep(4,i=>loc(48+5*i,37+i*3,134+(i*23)%32,10-i*3,1.24,i===2,i===1||i===3))
    +rep(5,i=>loc(69+7*i,22+i*1,50+i*3,36+4*i,1.12,i===2,i===3)));
  }
  if(n===27){
   back=pair(rep(5,i=>loc(54+5*i,26-i*2,122+i*11%33,16-i*3,1.37,i===2,i===1)));
   front=center()+pair(rep(5,i=>loc(78+5*i,17+i*2,44+i*3,47+i*3,1.27,i===3)))+
    rep(8,i=>loc(84+5*i,9+Math.abs(4-i),30+i*3%13,68-i*20,1.34,i===1||i===6,i===3))+
    rep(5,i=>loc(83+8*i,14,24,52-i*26,1.13,i===3,i===2))+
    rep(5,i=>loc(82+i*3,11+i*3,32+i*2,-88-i*4,1.15,i===3,i===1))
    +pair(loc(62,41,82,9,1.03,false,true)+loc(65,32,63,18,.91,true));
  }
 }
 return {back,front:'<defs>'+defs+'</defs>'+front};
};
})();
