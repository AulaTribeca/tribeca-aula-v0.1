/* Pique · Complementos sobre las coordenadas del retrato, antes del recorte circular. */
;(()=>{
'use strict';
const ink='#20182c',light='#fff9ed';
const paint=(c,defaultColor)=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)?c:defaultColor;
const blend=(c,d,v)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-v)+parseInt(d.slice(i,i+2),16)*v).toString(16).padStart(2,'0')).join('');
const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const L=(d,c,w=1,o=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" fill="none"/>';
const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
const G=(x,y,s,body,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+body+'</g>';
const pair=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
let serial=0;
function gradient(colors,draw,vertical=false){
 const id='pqdt'+(++serial);
 return '<defs><linearGradient id="'+id+'" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:.4)+'">'+
  colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+
  '</linearGradient></defs>'+draw('url(#'+id+')');
}
function alloy(b){
 const lo=blend(b,ink,.65),hi=blend(b,light,.55);
 const wire=(d,w=2)=>L(d,lo,w+1.1)+L(d,b,w)+L(d,hi,w*.3);
 const stud=(x,y,r)=>C(x+.12,y+.32,r+.56,lo)+C(x,y,r,b)+C(x-r*.32,y-r*.36,r*.47,hi)+C(x-r*.4,y-r*.45,r*.23,light);
 return {lo,hi,wire,stud};
}
// El centro óptico se desplaza junto con las demás gafas del avatar.
function glasses(id,color){
 if(!Number.isInteger(id)||id<13||id>22)return '';
 const b=paint(color,glasses.palette[id]),{lo,hi,wire}=alloy(b);
 const [d,w,x,y,bridge]=[
 ['M56 87Q57 81 65 80Q80 78 90 83Q95 86 94 93L92 100Q88 109 76 109C62 109 56 100 56 87Z',1.8,56,86,'M94 90Q100 86 106 90'],
 ['M55 90L64 80H84L94 88V98L86 106H64L55 97Z',1.65,55,90,'M94 90Q100 85 106 90'],
 ['M55 83Q76 78 94 85Q95 104 82 107C67 111 57 104 55 83Z',1.6,55,85,'M93 89Q100 83 107 89'],
 ['M57 86Q75 83 93 86L92 99Q90 104 79 104H68Q59 104 58 99Z',.8,59,90,'M93 91Q100 87 107 91'],
 ['M52 79Q78 77 91 86C98 91 91 103 83 105Q66 109 60 99Z',3.3,54,82,'M93 92Q100 89 107 92'],
 ['M53 82Q72 78 94 83L91 100Q89 107 81 107H69Q61 107 58 100Z',4.8,54,85,'M93 87Q100 85 107 87'],
 ['M54 91C54 79 60 78 76 78Q96 77 94 89C93 100 81 112 71 112C60 112 54 103 54 91Z',1.85,54,87,'M94 85Q100 81 106 85'],
 ['M55 88C55 77 94 80 94 94C94 108 55 103 55 88Z',3.4,55,87,'M94 93Q100 91 106 93'],
 ['M49 85Q71 79 97 85L97 94Q89 108 66 105Q54 104 49 85Z',2.4,50,86,'M96 87H104'],
 ['M75 87C57 69 44 87 60 102Q67 109 75 113Q96 99 95 89C94 79 83 77 75 87Z',3.25,54,88,'M94 91Q100 88 106 91']
 ][id-13];
 const rivet=(x,y)=>C(x,y,1.3,lo)+C(x-.2,y-.25,.82,light);
 const arms=pair(wire('M46 86L'+x+' '+y,id===16?1.5:3.1));
 const clear=id<18,metal=id===13||id===14||id===19,thin=id===16;
 const mounts=arms+wire(bridge,Math.max(1.7,w*.96))+
  (id===19?wire('M84 78Q100 76 116 78',1.65):'');
 const oneLens=glass=>{
  let rim=P(d,glass,clear?.12:.98)+L(d,lo,thin?.75:w+1,thin?.48:.98)+(thin?'':L(d,b,w));
  if(id===15)rim+=P('M52 81Q70 75 96 82L95 93Q89 82 76 83Q63 82 55 91L52 88Z',b)+L('M53 82Q69 77 93 83',hi,1.25);
  if(id===16)rim+=L('M56 89L62 91M89 91H94',b,2.4)+rivet(89,91);
  if(id===17)rim+=P('M51 78L68 79Q59 81 59 95Z',b)+L('M53 79L65 79',hi,1.2);
  if(id===21)rim+=P('M48 83Q67 78 101 82V88Q74 83 49 89Z',b)+L('M50 84Q70 79 100 83',hi,1.6)+L('M92 89L84 100H74',hi,2.1,.78);
  const gleam=clear?L('M63 93L69 86M68 92L70 90',light,1.55,.65):
   id===20?L('M61 88Q67 83 81 88',light,2.2,.43):
   id===22?L('M59 91Q58 84 68 86',light,2.5,.57):
   P('M63 97L70 86H76L66 100ZM70 99L79 86H81L72 99Z',light,.27);
  return rim+gleam+rivet(x+(thin?2:2.5),y)+(metal?L('M65 80L75 79',light,.9,.76):'');
 };
 if(clear)return mounts+pair(oneLens('#e6f4ff'));
 const tint=blend(b,id===21?'#0c89ba':'#593b64',.46);
 return mounts+gradient(id===21?['#211842',tint,'#97e0ef',tint,'#393161']:[ink,tint,blend(tint,ink,.75)],glass=>pair(oneLens(glass)),true);
}
glasses.palette=[...Array(13),'#c58470','#ba933d','#493330','#a3a6ae','#813245','#282638','#ebbf62','#702042','#312944','#f95383'];
function earrings(id,color,ex=45,y=106){
 if(!Number.isInteger(id)||id<10||id>17)return '';
 const b=paint(color,earrings.palette[id]),{lo,hi,stud,wire}=alloy(b);
 return gradient([lo,b,hi,b,lo,hi,b],f=>{
 const loop=(d,w)=>L(d,lo,w+1.15)+L(d,f,w);
 const diamond=(x,y,s)=>G(x,y,s,P('M0-8L5 0L0 8L-5 0Z',b)+P('M0-8L0 8L-5 0Z',hi)+P('M5 0L0 8V0Z',lo)+L('M-3-1L0-6',light,1));
 const hoop='M0 0C11 4 9 29-3 29C-18 29-17-1-3 0';
 let jewel='';
 switch(id){
 case 10:jewel=loop(hoop,2.6)+L('M-12 9Q-14 16-10 22',light,1.2,.9)+stud(0,0,1.9);break;
 case 11:jewel=loop('M0 1C9 6 6 20-3 20C-14 20-15 0-3 1',5.7)+L('M-10 7Q-12 11-9 15',light,1.2)+stud(0,0,2.35);break;
 case 12:jewel=stud(0,0,2)+wire('M0 2V16',1.1)+diamond(0,19,.98)+diamond(0,8,.50);break;
 case 13:jewel=wire('M0 0L-1 6L1 15Q1 19-2 19Q-6 19-5 16L-2 1L0 0L-2 6',1.8)+stud(0,0,1.7)+stud(-2,17,1.1);break;
 case 14:jewel=loop('M0 0A6 7 0 1 1-3 0',2)+loop('M-6-4A4 5 0 1 1-8-4',1.9)+stud(-7,-8,2)+stud(-8,-13,1.45);break;
 case 15:jewel=loop('M-9-17Q-5-14-2-17M-9-13Q-5-10-2-13',2.35)+wire('M-9-14Q-23 5 0 1',1.05)+wire('M-9-14Q-17 1 0 0',1)+stud(0,0,3.55);break;
 case 16:jewel=stud(0,0,2.2)+wire('M0 1V9M0 8Q-12-2-9 8Q-7 12 0 8Q12-2 9 8Q7 12 0 8M0 9L-4 22M0 9L3 18',1.9)+stud(0,8,2.4);break;
 case 17:jewel=loop('M0 0C5 4 4 9-1 10Q-9 10-5 1',2.1)+wire('M-1 9V14',1.3)+G(-1,20,.96,patch('star',b,false),-9);break;
 }
 return pair(G(ex,y,1,jewel));
 });
}
earrings.palette=[...Array(10),'#efbc4f','#e6af5b','#9dbde5','#a8aebd','#f2ca78','#dfc370','#e787ae','#eeba5b'];
function mask(id,color){
 if(!Number.isInteger(id)||id<1||id>5)return '';
 const b=paint(color,mask.palette[id]),{lo,hi}=alloy(b);
 const band=pair(L('M64 109L41 87Q35 101 64 126',lo,3)+L('M64 109L41 87Q35 101 64 126',hi,1.6));
 const d=id===1?'M56 103L81 101Q100 96 119 101L144 103L139 130L111 148Q100 152 89 148L61 130Z':
 id===3?'M55 106L97 97H103L145 106L139 129L116 147L100 152L84 147L61 129Z':
 'M53 102Q72 106 90 99Q100 94 110 99Q128 106 147 102L141 125Q127 145 100 152Q73 145 59 125Z';
 return band+gradient([blend(b,light,.18),b,blend(b,ink,.25)],f=>{
 let face=P(d,f)+L(d,lo,1.45)+L('M59 105L86 103Q100 98 114 103L141 105',hi,.95,.8);
 if(id===1){
  for(let i=0;i<3;i++)face+=G(100,109+i*7,1,P('M-39 0Q0 6 39 0Q0 13-39 0',lo,.38)+L('M-36 0Q0 6 36 0',hi,1.2,.85));
  face+=L('M61 106L65 127L90 144Q100 148 110 144L135 127L139 106',hi,.95);
 }else{
  face+=P('M100 98Q107 123 100 150L137 128L141 106Z',ink,.09)+L('M100 99Q107 123 100 149',lo,1.55,.47)+L('M98 99Q104 123 98 149',hi,1,.65);
  if(id===3)face+=pair(L('M59 109L68 126L90 144M67 125L83 105',lo,1.5,.5)+L('M68 125L84 105',hi,1,.6)+[0,1,2].map(n=>L('M'+(70+n*3)+' 109l-4 7',hi,1.4)).join(''));
  if(id===4)face+=pair(L('M72 116L86 119M74 122L86 122M76 128L87 125',hi,1.6)+L('M90 123Q95 128 100 121',light,1.8))+P('M95 117Q100 115 105 117Q100 125 95 117Z',light);
  if(id===5)face+=pair(G(77,119,.86,patch('star',hi,false),14)+G(88,111,.45,patch('star',light,false),-20)+C(88,129,1.65,hi));
 }
 return face;
 },true);
}
mask.palette=['','#82c7d7','#312a3b','#f2efe7','#42364c','#8d65b2'];
function piercing(id,color,{tip=111,nw=8,noseWidth=2,browHeight=2,spacing=2,mouthWidth=2,lip=0}={}){
 if(!Number.isInteger(id)||id<1||id>10)return '';
 const b=paint(color,piercing.palette[id]),{wire,stud}=alloy(b);
 const width=nw*(.8+.1*noseWidth);
 const ring=G(100-width+.75,tip,1,wire('M0-2.5C-7-3-7 6 1 4',1.85)+stud(0,-2.5,1.42));
 const gem=stud(100+width,tip-2.25,2.4);
 const septum=G(100,tip+2,.98,wire('M-3.1 0C-8.8 7 8.8 7 3.1 0',1.8)+stud(0,5.25,1.55));
 const browX=100-(20.3+1.55*spacing)-9,browY=73-(browHeight-2)*1.6;
 const arch=G(browX,browY,1,wire('M0-4L2 4',1.35)+stud(0,-4,2.15)+stud(2,4,2.15),25);
 const bottom=[2,7,13,14].includes(lip)?141:[5,8,11,12].includes(lip)?139:136;
 switch(id){
 case 1:return gem;
 case 2:return ring;
 case 3:return septum;
 case 4:return arch;
 case 5:return stud(100,bottom,2.45);
 case 6:return pair(stud(100-(10+(mouthWidth-2)*.82),bottom-1,2.2));
 case 7:return pair(stud(94,92,2.1));
 case 8:return ring+gem;
 case 9:return G(200-browX,browY,1,wire('M0-3.8Q-4 0 0 3.7M4-3Q0 0 4 4',1.6)+stud(0,-3.8,1.35)+stud(4,-3,1.35),-22);
 case 10:return arch+septum+gem;
 }
}
piercing.palette=['','#d3e2ea','#ebc265','#d8e0ee','#d7dbea','#ebc96d','#dbdff0','#cad8ec','#e8bd70','#deddeb','#cedbef'];
function patch(kind,c,shiny=true){
 const d=kind==='star'?'M-.9-6Q0-8 .9-6L2.3-2.3L6.1-2Q8-1.6 6.4-.2L3.5 2L4.4 5.6Q4.7 7.7 2.8 6.4L0 4.5L-2.8 6.4Q-4.7 7.7-4.4 5.6L-3.5 2L-6.4-.2Q-8-1.6-6.1-2L-2.3-2.3Z':
  kind==='bloom'?'M0-4C2-10 8-7 5-2C12 0 7 6 3 4C3 10-3 10-3 4C-7 6-12 0-5-2C-8-7-2-10 0-4Z':
  'M0 6C-1 6-7 1-7-2.5C-7-6.9-2-8 0-4.7C2-8 7-6.9 7-2.5C7 1 1 6 0 6Z';
 return L(d,blend(c,ink,.5),1.75,.65)+L(d,blend(c,light,.8),.9)+P(d,c)+(kind==='bloom'?C(0,.5,2.5,'#fed267'):'')+
  (shiny?L(kind==='star'?'M-.8-3L-.1-5':'M-5-2.7Q-4.7-4.3-3.3-4.5',light,1.3,.85):'');
}
function sticker(id,color,side=0){
 if(!Number.isInteger(id)||id<1||id>10)return '';
 const b=paint(color,sticker.palette[id]),a=blend(b,light,.5);
 const decal=(x,y,s,shape='star',c=b,angle=-12)=>G(x,y,s,patch(shape,c),angle);
 let marks='';
 switch(id){
 case 1:marks=decal(69,111,.73,'heart');break;
 case 2:marks=decal(69,111,.78);break;
 case 3:marks=decal(71,112,1.12,'heart');break;
 case 4:marks=decal(71,112,1.1);break;
 case 5:marks=decal(69,112,.85,'heart')+decal(80,108,.47,'heart',a,16);break;
 case 6:marks=decal(68,111,.78)+decal(79,108,.52,'star',a,8)+decal(78,116,.36);break;
 case 7:marks=decal(74,114,.85,'heart')+decal(64,109,.5,'star',a)+decal(82,106,.43);break;
 case 8:marks=decal(69,111,.78,'bloom');break;
 case 9:marks=decal(71,111,.93)+decal(132,110,.65,'heart',a,15);break;
 case 10:marks=decal(67,110,.8,'heart')+decal(78,114,.46,'heart',a)+decal(132,111,.83,'heart',b,11)+decal(124,106,.44,'heart',a,23);break;
 }
 return side===1?'<g transform="translate(200 0) scale(-1 1)">'+marks+'</g>':marks;
}
sticker.palette=['','#ff5475','#ffcf33','#f35b93','#ae88ec','#f14f71','#ffbe22','#ff7883','#a28af4','#7d68ee','#de3952'];
window.piqueDetails340={glasses,earrings,mask,piercing,sticker};
})();
