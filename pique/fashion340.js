/* Pique · Prendas 56–79. Corte, forro y detalles en el sistema del retrato. */
;(()=>{
 'use strict';
 const palette=[
  ['#f9f4e9','#b34249'],['#e1ebf8','#354b72'],['#423043','#c294a5'],
  ['#95a397','#eee2c2'],['#6d4669','#eebcc0'],['#253e58','#eb773f'],
  ['#73798e','#e7dfd8'],['#26645e','#f3e6bf'],['#943943','#f7e5cd'],
  ['#99bbd2','#fffcf4'],['#3c5a75','#aec7c6'],['#f5d9c6','#a63047'],['#f5eee1','#4566ac'],
  ['#80314a','#f6c784'],['#996d79','#efcccb'],['#187e7d','#8ad3bb'],
  ['#525d49','#ee833e'],['#ac7946','#493a31'],['#ecdec5','#763e34'],['#d990aa','#783354'],
  ['#233452','#e8d8ba'],['#674959','#efdcc9'],['#242334','#f1e7da'],['#6d2730','#f3dfbf']
 ];
 const valid=(c,f)=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)?c:f;
 const dark='#151126',milk='#fff9ed',gold='#e6ac58',steel='#c8d4e4';
 const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const light=(c,t=.38)=>mix(c,milk,t),shade=(c,t=.32)=>mix(c,dark,t);
 const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
 const L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
 const G=(tr,art)=>'<g transform="'+tr+'">'+art+'</g>';
 const at=(x,y,art)=>G('translate('+x+' '+y+')',art);
 const sym=art=>art+G('translate(200 0) scale(-1 1)',art);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const stitch=(d,c=milk,o=.74)=>L(d,c,.82,o,'1.6 1.8');
 const button=(x,y,r,c,holes=false)=>C(x+.28,y+.85,r+.46,dark,.31)+C(x,y,r,shade(c,.24))+C(x-.2,y-.25,r*.87,light(c,.3))+C(x,y,r*.65,c)+C(x-.35*r,y-.47*r,.23*r,milk,.96)+(holes?C(x-.28*r,y,.16*r,shade(c,.65))+C(x+.28*r,y,.16*r,shade(c,.65)):'');
 const zip=(d,c=steel)=>L(d,dark,5,.65)+L(d,c,2.7)+L(d,dark,1.35,.86,'1 1.4');
 const pull=(x,y,c=steel,ang=0)=>G('translate('+x+' '+y+') rotate('+ang+')',
  P('M-3.1-1H3L2.6 10H-2.7Z',dark,.7)+P('M-2.7-1H2.5L2 8.5H-2.2Z',c)+L('M-1.6.1H1.5',milk,1)+L('M0 4.1V6',shade(c,.8),1.6));
 const ribs=(d,c,w=5)=>L(d,shade(c,.6),w+1.6,.47)+L(d,c,w)+L(d,light(c,.62),w-.9,.41,'.5 1.8');
 const jewel=(x,y,r,c)=>button(x,y,r,c)+L('M'+(x-r)+' '+y+'h'+(2*r)+'m-'+r+' -'+r+'v'+(2*r),milk,.65,.79);
 const flower=(x,y,r,c)=>G('translate('+x+' '+y+') scale('+r/6+')',repeat(5,i=>G('rotate('+i*72+')',P('M0 0C-7-8 7-8 0 0Z',c)))+button(0,0,1.95,gold));
 let number=0;
 function fashion(i,base,accent){
  if(!Number.isInteger(i)||!palette[i])return '';
  const b=valid(base,palette[i][0]),a=valid(accent,palette[i][1]);
  const id='pqf340-'+(++number)+'-',url=n=>'url(#'+id+n+')';
  let defs='';
  const gradient=(key,values,vertical=false)=>{
   defs+='<linearGradient id="'+id+key+'" '+(vertical?'x2="0" y2="1"':'x2="1" y2=".09"')+'>'+values.map(([p,c])=>'<stop offset="'+p+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
   return url(key);
  };
  const B=gradient('b',[[0,shade(b,.39)],[16,light(b,.07)],[32,light(b,.16)],[45,b],[62,light(b,.05)],[85,b],[100,shade(b,.42)]]);
  const A=gradient('a',[[0,shade(a,.35)],[29,light(a,.19)],[63,a],[100,shade(a,.31)]]);
  const H=light(b),D=shade(b),DA=shade(a);
  const neckline=[
   'C87 164 113 164 120 146','C86 163 114 163 120 146','L100 167L120 146',
   'Q100 168 120 146','Q100 157 120 146','Q100 162 120 146',
   'Q100 170 120 146','Q100 166 120 146','Q100 163 120 146',
   'L100 164L120 146','Q100 158 120 146','Q100 166 120 146','C89 166 111 166 120 146',
   'C82 170 118 170 120 146','L86 161H114L120 146','Q96 160 120 146',
   'Q100 168 120 146','Q100 166 120 146','Q100 168 120 146','C88 164 112 164 120 146',
   'Q100 166 120 146','Q100 166 120 146','Q100 165 120 146','Q100 160 120 146'
  ][i];
  const neck='M80 146'+neckline;
  const squared=i===20||i===21;
  const outline=neck+(squared?
   'L151 155Q164 159 167 181L172 210H28L33 181Q36 159 49 155Z':
   'C139 152 156 158 163 172Q169 184 173 210H27Q31 184 37 172C44 158 61 152 80 146Z');
  defs+='<clipPath id="'+id+'body"><path d="'+outline+'"/></clipPath>';
  const crop=s=>'<g clip-path="'+url('body')+'">'+s+'</g>';
  const pattern=(w,h,art,opacity=1)=>{
   defs+='<pattern id="'+id+'print" width="'+w+'" height="'+h+'" patternUnits="userSpaceOnUse">'+art+'</pattern>';
   return P(outline,url('print'),opacity);
  };
  const cord=d=>L(d,dark,3.8,.24)+L(d,a,2.55)+L(d,milk,.76,.76);
  const shadeFold=sym(P('M56 157Q67 168 57 194Q73 170 56 157Z',dark,.13)+P('M70 181Q73 186 74 203L78 205Q77 189 70 181',dark,.06)+L('M46 164Q59 154 78 148',milk,1.15,.33));
  const shirt=(c,end=89)=>P('M78 144Q100 171 122 144L'+(200-end)+' 208H'+end+'Z',c)+L('M79 146Q100 172 121 146',DA,2,.48)+L('M81 145Q100 169 119 145',milk,1,.75);
  const collar=(c,edge=milk,angle=0)=>sym(G('rotate('+angle+' 80 146)',P('M73 144L81 143L100 160L82 175L72 150Z',dark,.25)+P('M73 142L81 141Q85 151 100 159L83 171L72 148Z',c)+L('M74 149L83 170L99 159',edge,1.25,.78)+L('M81 142Q86 151 99 158',dark,1.2,.26)));
  const placket=(y,c)=>L('M96 '+y+'V208M104 '+y+'V208',D,.94,.59)+repeat(4,j=>button(100,y+3+j*12,2.05,c,true));
  const leather=i>=22;
  const sheen=leather?gradient('leather',[[0,shade(b,.72)],[17,light(b,.09)],[20,b],[38,light(b,.24)],[43,b],[53,shade(b,.34)],[70,b],[80,light(b,.25)],[87,b],[100,shade(b,.5)]]):null;
  let s=P(outline,leather?sheen:B);
  switch(i){
   // Camisetas de algodón.
   case 0:
    s+=shadeFold+L(neck,D,4.2,.58)+L(neck,b,3.1)+stitch('M78 148C87 168 113 168 122 148',D,.7)+
     P('M110 174H130V188L120 195L110 188Z',dark,.08)+P('M110 172H130V187L120 193L110 187Z',B)+
     L('M110 172H130M110 175H130',D,.89,.73)+stitch('M111 176V186L120 191L129 186V176',D,.6)+P('M129 176H133V182H129Z',a);
    break;
   case 1:
    s+=shadeFold+ribs(neck,a,5.7)+sym(P('M79 148C62 164 62 174 59 203L34 188L38 149Z',A,.16)+L('M78 148Q58 168 62 192',a,1.2,.72));
    break;
   case 2:
    s+=shadeFold+L(neck,a,5.35)+L(neck,b,3.35)+L('M80 150L100 171L120 150',H,.75,.66)+L('M96 165l4 4 3-4',a,1.8);
    break;
   // Felpas sin capucha.
   case 3:
    s+=crop(sym(P('M78 145Q57 157 52 193H29V144Z',A)+L('M77 147Q58 158 52 193',DA,2)+stitch('M79 148Q60 160 54 193',light(a))))+
     P('M90 154L100 169L110 154Z',D,.48)+L('M91 156L100 169L109 156',a,1.85)+stitch('M96 157L100 164L104 157')+ribs(neck,b,7);
    break;
   case 4:
    s+=shadeFold+P('M75 137Q100 148 125 137L129 153Q100 171 71 153Z',B)+
     L('M75 139Q100 152 125 139',D,2.4,.8)+ribs('M75 144Q100 159 125 144',a,5)+L('M74 151Q100 165 126 151',a,1.4)+
     L('M72 154Q100 171 128 154',D,2.7,.64)+
     crop(sym(L('M44 163Q56 162 60 196',H,2,.6)))+flower(119,176,6,a);
    break;
   case 5:
    s+=crop(L('M34 151L100 180L166 151',a,14)+L('M34 162L100 191L166 162',milk,3.4,.94)+L('M34 167L100 196L166 167',a,1.5))+
     shadeFold+ribs(neck,b,6);
    break;
   // Cremalleras enteras, media cremallera y chaqueta deportiva.
   case 6:
    s+=shadeFold+shirt(A,98)+sym(
     P('M73 138Q84 136 83 145L100 184L76 163L65 148Z',D)+
     P('M73 136Q80 136 81 143L97 178Q78 162 65 149Z',B)+
     L('M66 149Q85 170 98 180',H,1.5)+button(80,158,2.4,steel)+cord('M80 158Q79 169 82 182')+L('M82 182l.5 4',steel,3)+
     zip('M80 144L100 182'))+zip('M100 182V205')+pull(100,182,steel,-9);
    break;
   case 7:
    s+=shadeFold+sym(P('M70 136Q77 133 81 139L100 164Q87 165 67 153Z',D)+P('M70 135L80 139L99 162Q82 161 66 152Z',B)+
     L('M70 137L80 140L99 163',a,3)+L('M67 152Q78 160 97 164',H,1.6)+zip('M80 140L100 163'))+
     P('M95 163H105V192L100 197L95 192Z',D)+zip('M100 163V191',a)+pull(100,163,a,8)+stitch('M96 191L100 194L104 191');
    break;
   case 8:
    s+=crop(sym(P('M46 145L98 180Q70 172 52 179L28 174V152Z',A)+L('M47 148L95 175',milk,2.4)+L('M64 150Q55 163 51 185',D,1)))+
     shadeFold+P('M75 136Q100 147 125 136L128 151Q100 166 72 151Z',B)+
     L('M75 138Q100 149 125 138',a,2.8)+L('M73 151Q100 166 127 151',D,2)+zip('M100 144V203')+pull(100,145,steel,-6);
    break;
   // Oxford, camisa de trabajo y dos blusas.
   case 9:
    s+=pattern(6,5,L('M1 0V5',a,1.8)+L('M3 0V5',a,.48),.82)+shadeFold+placket(166,a)+collar(A)+sym(button(84,166,1.56,light(a),true));
    break;
   case 10:
    s+=shadeFold+sym(P('M47 168L70 154L94 160L94 175L72 165L48 172Z',a,.52)+stitch('M48 174L72 167L94 177',a)+
     P('M62 173H89V182L75 188L62 181Z',D)+P('M62 172H89V179L75 186L62 179Z',B)+L('M63 178L75 185L88 178',a,1.3)+button(75,179,2.2,milk))+
     placket(157,milk)+collar(B,a);
    break;
   case 11:
    s+=shadeFold+sym(P('M75 146Q94 154 87 193L85 168Z',H,.8)+P('M83 146L94 178L96 160Z',D,.5))+
     L(neck,a,6)+placket(159,milk)+sym(P('M99 157Q96 173 77 191L90 190L93 196L101 161Z',A)+L('M97 170L87 188',DA,1.5)+
     P('M100 159C76 136 67 147 76 163Q74 177 100 164Z',dark,.22)+P('M100 158C74 135 70 148 76 159Q72 175 100 162Z',A)+
     P('M97 159Q74 147 82 161L91 163Z',DA,.77)+L('M96 158Q81 146 77 150',light(a),1.4))+
     P('M96 156Q100 153 104 156L105 164Q101 167 95 164Z',A)+L('M98 156L97 163',light(a),1.4);
    break;
   case 12:
    s+=shadeFold+sym(P('M65 154L73 168L56 190Z',D,.14)+P('M84 160Q94 171 82 204L81 188Z',D,.16)+
     L('M63 155Q71 180 94 179',a,1.46)+L('M68 165L66 169M82 177L79 181M83 177L84 173M89 179L88 183',a,2.56)+
     flower(63,157,5.5,a)+flower(74,172,7.2,a)+flower(93,179,4.1,a))+
     L(neck,a,3.1)+L('M79 150Q100 184 121 150',a,1.5,1,'1 3')+placket(164,a);
    break;
   // Tops de canalé, escote cuadrado y volante cruzado.
   case 13:
    s+=pattern(3.2,4,L('M.8 0V4',D,1.3)+L('M2.1 0V4',H,.73),.61)+shadeFold+L(neck,D,4)+L(neck,H,1.57,.82)+
     L('M80 142C85 178 115 178 120 142',dark,2,.29)+L('M80 141C85 177 115 177 120 141',a,1.64)+
     L('M100 168V172',a,1.5)+jewel(100,175,3.8,a);
    break;
   case 14:
    s+=sym(P('M76 147Q65 174 72 202L29 189Q32 153 48 154Q54 146 76 147Z',B)+
     P('M65 150Q50 154 52 172Q54 158 65 150Z',D,.66)+P('M70 150Q57 157 64 177L65 162Z',H,.56)+
     L('M74 148Q63 179 78 196',D,1.7)+L('M73 151Q68 177 80 192',H,1.4)+L('M76 156L84 167H99',a,1.4))+
     L(neck,a,4)+L('M92 168L108 179L92 190M108 168L92 179L108 190',a,2.1)+
     sym(repeat(3,j=>button(92,168+j*11,1.5,gold)));
    break;
   case 15:
    s+=shadeFold+L(neck,b,4)+crop(P('M53 151C74 153 108 176 149 156L150 173Q119 199 76 173Z',D,.84)+
     P('M48 152C88 142 122 173 156 155Q129 168 136 179Q110 172 110 185Q93 172 82 176Q75 159 48 152Z',A)+
     L('M49 152Q75 159 82 176Q93 172 110 185Q111 172 136 179Q129 168 156 155',milk,1.3,.8)+
     P('M103 160Q116 168 110 183Q111 170 103 160M82 155Q96 160 83 175Z',DA,.51))+
     flower(128,154,8,a)+flower(120,163,6,b);
    break;
   // Bomber y chaqueta de lona.
   case 16:
    s+=shadeFold+shirt(A,88)+sym(
     P('M72 144Q86 151 94 208L77 169Z',dark,.22)+P('M79 146Q95 162 89 208H80Z',B)+
     ribs('M76 143Q80 156 91 166',D,11)+L('M75 143Q79 155 91 167',a,1.72)+
     L('M80 146Q91 159 92 203',a,4.7)+zip('M78 146Q90 164 89 203')+
     L('M54 158Q62 169 56 196',D,1.7))+
     P('M113 167L135 165L136 176L114 178Z',D)+stitch('M114 168L134 166L135 175L115 177Z',milk)+
     L('M119 172L128 171',a,2.5)+pull(89,178,steel,4);
    break;
   case 17:
    s+=shadeFold+sym(P('M62 167L88 171V207H63Z',D,.29)+
     P('M61 166L89 170V178L75 181L61 174Z',B)+L('M61 166L89 170',D,1.6)+
     stitch('M63 173L75 179L87 177M64 178V192M87 181V199',milk)+button(75,173,2.1,gold))+
     P('M94 155H106V205H94Z',B)+stitch('M95 159V205M105 159V205')+
     repeat(3,n=>button(100,161+14*n,2.72,gold))+collar(A,a);
    break;
   // Cárdigans de ochos y rombos.
   case 18:
    s+=shadeFold+shirt(A,96)+sym(
     L('M73 150Q87 168 100 199',D,11,.57)+ribs('M76 146Q91 171 100 194',b,9)+
     repeat(3,j=>at(70,157+j*13,L('M-3-3C-8 3 6 6 3 13M3-3C7 3-7 6-3 13',D,4,.65)+
      L('M-3-4C-8 3 6 6 3 12M3-4C7 3-7 6-3 12',light(b,.54),3.1)))+
     L('M62 157V199M78 161V195',D,1.4,.42))+
     button(100,193,3.2,a,true);
    break;
   case 19:
    s+=pattern(22,31,P('M11 0L22 15.5L11 31L0 15.5Z',a)+L('M0 0L22 31M0 31L22 0',milk,1.6),.91)+
     shadeFold+L('M100 164V205',D,12)+ribs('M100 164V205',b,9)+ribs(neck,b,7)+
     repeat(3,n=>button(100,161+14*n,2.75,milk));
    break;
   // Americana de solapa clásica y cruzada de tweed.
   case 20:
    s+=shadeFold+shirt(A,98)+sym(
     P('M76 142L57 154L69 160L60 165L99 211Z',dark,.39)+
     P('M76 140L56 153L72 159L62 163L99 205Z',B)+
     P('M76 140L56 153L72 159L84 164Z',H,.44)+L('M60 154L84 164M76 141L99 204',D,1.6)+
     stitch('M65 164L95 199',H,.9)+button(85,188,2.65,gold))+
     P('M116 174L121 167L125 170L129 165L135 172Z',A)+L('M115 175L137 171',D,4)+L('M115 174L137 170',H,1);
    break;
   case 21:
    s+=pattern(5,5,L('M0 1H5M1 0V5',a,1.16,.43)+L('M0 3H5M3 0V5',H,.8,.58))+shirt(A,98)+
     sym(P('M73 145L52 154L66 165L55 161L88 205L106 200Z',dark,.27))+
     P('M73 140L54 152L68 158L57 162L98 201L110 197Z',B)+
     P('M127 140L146 152L132 158L143 162L102 201L90 197Z',B)+
     sym(L('M54 152L68 158L57 162L93 196',a,2.2)+L('M54 155L62 158L56 160',gold,1.42)+
     button(81,179,3.21,gold)+button(81,193,3.21,gold))+
     L('M127 141L90 197',a,2.5)+stitch('M127 144L94 196',gold);
    break;
   // Cuero con solapas y chaqueta de carreras.
   case 22:
    s+=shirt(A,90)+sym(P('M79 141L52 154L70 159L58 164L93 209Z',shade(b,.7))+
     P('M79 139L53 154L73 158L61 162L92 203Z',sheen)+P('M79 139L53 154L73 158L85 164Z',light(b,.2),.82)+
     L('M53 154L73 158L61 162L92 203',H,1.3)+L('M73 158L85 164',dark,1.89)+
     button(67,152,2.2,steel)+button(70,164,2.45,steel)+L('M55 158L41 171',light(b,.6),1.3,.72))+
     P('M118 151L89 201H115Z',sheen)+zip('M118 151L89 201')+pull(102,179,steel,-16)+zip('M119 181L137 174')+pull(121,180,steel,19);
    break;
   case 23:
    s+=crop(sym(P('M34 151L86 145L74 166L34 188Z',A)+
     L('M42 166L76 153',D,3.3)+L('M41 171L75 158',D,1.7)+
     L('M80 155Q77 170 47 182',milk,1.15,.84)+
     L('M61 186Q82 181 94 177',a,3)+L('M61 191Q82 186 94 182',a,1.6)))+
     P('M76 134Q100 145 124 134L126 150Q100 162 74 150Z',sheen)+
     L('M77 136Q100 147 123 136',H,1.3)+L('M75 149Q100 161 125 149',dark,2)+
     zip('M100 144V207')+pull(100,155,steel,10)+
     P('M92 143L112 141Q119 145 112 151L92 152Z',A)+button(110,146,2.86,steel)+
     L('M106 165L108 172M112 164L114 171M118 163L120 170',a,3.1);
    break;
  }
  return '<g stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+s+'</g>';
 }
 window.piqueFashion340=Object.assign(fashion,{palette});
})();
