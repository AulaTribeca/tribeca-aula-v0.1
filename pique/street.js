/* Pique · Colección urbana y preppy. Capas SVG para el busto de 200 × 200. */
;(() => {
  'use strict';
  let serial=0;
  const ivory='#fff9ed', cream='#f1eadc', ink='#392c39', brass='#c18b50', pearl='#fffaf1';
  const hex=(v,f)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:f;
  function mix(a,b,t){
    const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
    return '#'+[16,8,0].map(n=>Math.round(((x>>n)&255)*(1-t)+((y>>n)&255)*t).toString(16).padStart(2,'0')).join('');
  }
  const shade=(a,v=.25)=>mix(a,ink,v),lit=(a,v=.32)=>mix(a,ivory,v);
  const path=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'"'+(o===1?'':' opacity="'+o+'"')+'/>';
  const line=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"'+(o===1?'':' opacity="'+o+'"')+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const oval=(x,y,r,s,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'"'+(o===1?'':' opacity="'+o+'"')+'/>';
  const dot=(x,y,r,c,o=1)=>oval(x,y,r,r,c,o);
  const g=(v,t)=>'<g transform="'+v+'">'+t+'</g>';
  const pair=v=>v+g('translate(200 0) scale(-1 1)',v);
  const grad=(id,colors,orientation='x')=>'<linearGradient id="'+id+'" '+(orientation==='y'?'x2="0%" y2="100%"':orientation==='d'?'x2="80%" y2="100%"':'x2="100%" y2="0%"')+'>'+colors.map(([offset,c])=>'<stop offset="'+offset+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const cloth=(id,c)=>grad(id,[[0,shade(c,.24)],[14,lit(c,.03)],[32,lit(c,.17)],[48,c],[68,lit(c,.07)],[89,shade(c,.07)],[100,shade(c,.3)]]);
  const stud=(x,y,r=2.2,c=brass,holes=false)=>g('translate('+x+' '+y+')',dot(0,.65,r+.4,ink,.23)+dot(0,0,r,shade(c,.23))+dot(-.2,-.25,r*.87,lit(c,.28))+dot(.22,.2,r*.57,c)+oval(-r*.36,-r*.54,r*.3,r*.14,ivory,.87)+(holes?dot(-r*.27,0,r*.16,shade(c,.6))+dot(r*.27,0,r*.16,shade(c,.6)):''));
  const stitch=(d,c=ivory,o=.7)=>line(d,c,.83,o,'1.7 2');
  const flower=(x,y,r,c,center=brass)=>g('translate('+x+' '+y+') scale('+r/3+')',[0,72,144,216,288].map(a=>g('rotate('+a+')',oval(0,-1.62,1.08,1.62,c))).join('')+dot(0,0,1.1,center));
  const fold=pair(path('M57 160Q68 174 60 207L64 197Q72 173 57 160Z',ink,.095)+path('M50 169Q58 178 55 193Q62 174 50 169',ivory,.18)+path('M75 186Q82 193 80 206L77 206Z',ink,.05));
  const shoulder=pair(line('M42 171Q50 159 80 147',ivory,1.25,.36));
  const body=(neck,color,crease=true)=>path('M80 146'+neck+'C137 151 159 162 163 174Q169 187 171 211H29Q32 184 37 174C41 162 63 151 80 146Z',color)+shoulder+(crease?fold:'');
  const crew='C87 159 113 159 120 146';
  const edge='M80 146C87 159 113 159 120 146';
  const rib=(c,v=1)=>line('M78 148Q99 175 122 148',ink,5,.13)+line(edge,c,5.5*v)+line('M79 146Q99 171 121 146',ivory,.85,.67)+line('M82 144Q100 164 118 144',ink,1.25,.23);
  const collarD='M82 143Q82 151 100 160L83 175L73 149Z';
  const collar=(c,edgeColor=ivory)=>pair(g('translate(0 2)',path(collarD,ink,.22))+path(collarD,c)+line('M74 149L83 174L99 160',edgeColor,.93,.8)+line('M82 144Q83 151 100 160',ink,.9,.20));
  const palette=[
    ['#222336','#d7a643'],['#be253b','#f2ca63'],['#426053','#ff8848'],
    ['#5b43ae','#bef868'],['#fbefd8','#37335f'],['#166b84','#ee6758'],
    ['#335246','#e4cfa4'],['#f5f0e2','#da8e9b'],['#789dcb','#fdf8f0'],
    ['#692d44','#f6e2cb'],['#1f375a','#efddba'],['#e3acb0','#462e42']
  ];
  const sparkle=(x,y,r,c=ivory)=>g(`translate(${x} ${y}) scale(${r})`,path('M0-1Q.1-.1 1 0Q.1.1 0 1Q-.1.1-1 0Q-.1-.1 0-1',c));
  const shine=(d,c=ivory)=>line(d,c,1.35,.76);
  const zip=(d,c)=>line(d,ink,4,.72)+line(d,c,2.4)+line(d,ink,1.3,.7,'1 1');
  const pull=(x,y,c)=>g(`translate(${x} ${y})`,path('M-3 0H3L2 10H-2Z',ink,.56)+path('M-2.5 0H2.5L1.7 8H-1.7Z',c)+line('M0 4V6',ink,1.6)+shine('M-1 1H1'));
  const button=(y,c)=>stud(100,y,2.3,c,true);
  function outfit(index,base,accent){
    const sw=palette[index-12];
    if(!sw)return '';
    const b=hex(base,sw[0]),a=hex(accent,sw[1]);
    const id='pq-street-'+(++serial)+'-';
    const url=k=>'url(#'+id+k+')';
    const B=url('b'),A=url('a'),D=mix(b,'#0e0716',.4),H=lit(b,.49),darkA=mix(a,'#170b17',.45),lightA=lit(a,.57);
    const silhouette='M80 146'+crew+'C137 151 159 162 163 174Q169 187 171 211H29Q32 184 37 174C41 162 63 151 80 146Z';
    let defs=cloth(id+'b',b)+cloth(id+'a',a);
    const pattern=(size,content)=>{
      defs+=`<pattern id="${id}print" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${content}</pattern>`;
      return url('print');
    };
    const within=s=>{
      defs+=`<clipPath id="${id}cut">${path(silhouette,'white')}</clipPath>`;
      return `<g clip-path="${url('cut')}">${s}</g>`;
    };
    const metal=(c='#dfae55')=>{
      defs+=grad(id+'metal',[[0,lit(c,.85)],[22,c],[43,lit(c,.78)],[61,mix(c,ink,.5)],[82,c],[100,lit(c,.67)]],'d');
      return url('metal');
    };
    let s='';
    switch(index){
      case 12:{
        // Cadena ancha de eslabones alternados y medallón facetado.
        const gold=metal(a),chain='M78 146Q83 169 100 177Q117 169 122 146';
        let links='';
        for(let j=0;j<7;j++){
          const t=j/6,x=78+10*t+12*t*t,y=147+44*t-14*t*t;
          const link='M-2-3C-2-6 2-6 2-3V3C2 6-2 6-2 3Z';
          links+=g(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${-19-j*7})`,line(link,darkA,3.8)+line(link,gold,2.85)+line('M-2-3V0M2 3V1',ivory,1.12,.93)+line('M1-4L-1-2',a,1.85));
        }
        s=body(crew,B)+rib(D)+pair(line('M56 157Q69 174 62 191',H,1,.28)+stitch('M58 157Q71 174 64 191',H,.45))
          +line('M75 149Q100 198 125 149',gold,1.6)+g('translate(0 2)',line(chain,'#050512',9,.46))+pair(links)
          +stud(100,176,3,a)+dot(100,187,9.3,darkA)+dot(100,186,8.9,gold)+dot(100,186,6.6,darkA)
          +path('M101 179L94 187H99L98 193L106 184H101Z',gold)+sparkle(87,165,4.6)+sparkle(106,181,4);
        break;
      }
      case 13:{
        // Dorsal recortado y ribetes dobles sobre malla deportiva.
        const mesh=pattern(4,dot(1,1,.6,D,.5)+dot(3,3,.6,D,.5));
        const number='M85 179L88 176H96L99 179V184L90 190H99V194H85V188L94 182V180H90V182H85ZM102 176H107V184H111V176H116V194H111V188H102Z';
        s=body(crew,ivory)+path('M65 152L80 146Q100 180 120 146L135 152Q130 185 155 195V211H45V195Q70 185 65 152',B)
          +path('M65 152L80 146Q100 180 120 146L135 152Q130 185 155 195V211H45V195Q70 185 65 152',mesh)
          +line('M80 146Q86 160 100 166Q114 160 120 146',ivory,6)
          +line('M80 146Q86 160 100 166Q114 160 120 146',a,3.1)
          +pair(line('M65 152Q70 184 47 195',ivory,6)+line('M65 152Q70 184 47 195',a,3.1)
          +line('M72 151Q77 188 52 199',D,1.1,.5)+sparkle(77,177,4,a))
          +line(number,D,3.4)+line(number,a,2.1)+path(number,ivory)+path('M96 170L100 167L104 170L100 173Z',a);
        break;
      }
      case 14:{
        // Bomber satinada con forro a contraste, cremallera y parche alado.
        const zipline='M77 145L97 179V204';
        s=body(crew,ink)+path('M74 144Q100 157 126 144L114 178L100 185L86 178Z',D)
          +pair(path('M79 140C65 150 45 150 34 174L28 209H99V179L81 144Z',B)
          +path('M77 140L83 145L100 180L77 164L71 146Z',A)
          +path('M73 144C68 156 82 166 99 180L81 143L79 137Z',D)
          +line('M75 145Q77 156 92 171',H,2,.75,'1 2')
          +path('M56 157Q68 153 72 182Q66 163 60 163L55 169Z',H,.56)
          +line('M57 159Q71 165 67 193',D,1.4)+stitch('M56 160Q69 167 65 192',cream,.46)
          +zip(zipline,'#c7c2ac'))
          +pull(100,179,'#d7cdb5')
          +g('translate(120 174) rotate(-8)',path('M-14-4L0-1L14-4L10 3L0 6L-10 3Z',D)
          +line('M-11-2L0 1L11-2M-9 1L0 4L9 1',a,1.9)+dot(0,0,6,cream)+dot(0,0,5,D)+sparkle(0,0,5.4,a))
          +path('M74 176L84 174V181L74 183Z',A)+line('M77 178L81 177',ivory,1.5);
        break;
      }
      case 15:{
        // Capucha extragrande y relámpago de pintura en varias pasadas.
        const bolt='M89 164L110 161L102 173L119 169L93 195L97 181L82 185Z';
        s=body(crew,B)+pair(path('M81 140Q60 126 47 145Q39 162 75 172L100 164Z',B)
          +path('M83 146Q62 129 54 145Q66 160 100 164Z',D)
          +path('M79 144Q67 137 59 144Q67 152 81 153Z',A)
          +line('M48 147Q52 163 87 166',H,2,.73)+stitch('M48 154Q55 166 80 169',H)
          +stud(70,163,2.3,cream)+line('M70 163Q69 175 74 185',D,3.8)+line('M70 163Q69 175 74 185',cream,2.1)
          +line('M73 182L75 186',a,3.1))
          +path('M72 181L90 168L86 166L125 160L115 170L128 175L105 189L113 182L81 191L89 179Z',D)
          +line('M86 182V190M114 172V185M118 177V181',a,2.1)
          +line(bolt,D,4.1)+g('translate(2 2)',path(bolt,ivory))+path(bolt,A)
          +path('M90 166L103 163L91 169Z',lightA)+sparkle(114,164,5,ivory)+dot(80,175,2,a)+dot(110,187,1.2,a);
        break;
      }
      case 16:{
        // Camiseta de concierto con una pequeña galaxia estampada.
        const orbit='M-16 0C-43 4-24 11 0 7Q34 3 31-2Q29-6 14-5';
        s=body(crew,B)+rib(a,.78)+stitch('M76 151C86 168 114 168 124 151',D,.66)
          +pair(path('M52 161L60 156Q77 175 66 198Q69 177 52 161Z',a,.16))
          +g('translate(100 179) rotate(-20)',dot(0,0,15.5,A)+dot(0,0,12.4,b)+dot(2,1,11.3,a)
          +line('M-9-3Q0-8 12-4M-10 1Q0-4 13 0M-8 5Q0 1 10 4',b,1,.92)
          +line(orbit,b,4.3)+line(orbit,a,2.25)+sparkle(-21,-6,5.5,a)+sparkle(18,-9,4.6,a)
          +dot(-25,0,1.6,a)+dot(15,9,1.8,a)+sparkle(6,-6,3,ivory));
        break;
      }
      case 17:{
        // Chándal de cuello alto con canesú en ángulo y vivos oblicuos.
        const zig='M37 158L65 166L100 188L135 166L163 158';
        s=body(crew,B)+within(line(zig,ink,21,.2)+line(zig,ivory,18)+line(zig,a,10)+line('M38 166L65 174L100 196L135 174L162 166',D,1.7))
          +pair(path('M74 137Q84 143 100 147V172L71 156Z',B)+path('M74 139L100 148V155L73 146Z',A)
          +line('M73 148L100 158',ivory,2.6)+line('M71 156L100 172',D,2,.68)+line('M66 152L50 185',ivory,2))
          +zip('M100 147V205',cream)+pull(100,151,a);
        break;
      }
      case 18:{
        // Chaleco de punto con rombos cruzados por costuras finas.
        const plaid=pattern(28,path('M0 14L14 0L28 14L14 28Z',a)+line('M0 0L28 28M28 0L0 28',ivory,1.15,.84,'1.6 1.1'));
        const vest='M63 152L75 146L100 179L125 146L137 152Q133 181 151 194V210H49V194Q67 181 63 152Z';
        s=body(crew,ivory)+line('M100 153V180',cream,6)+button(164,ivory)+path(vest,B)+path(vest,plaid)
          +pair(line('M63 153Q67 181 49 194M75 147L100 179',D,6.6)+line('M63 153Q67 181 49 194M75 147L100 179',b,5)+line('M75 147L100 179',a,1.25))
          +pair(path('M81 142L76 147L86 163L99 154Z',cream)+path('M81 141L76 146L86 161L99 153Z',ivory));
        break;
      }
      case 19:{
        // Jersey de ochos sobre los hombros, mangas anudadas.
        s=body(crew,B)+rib(H,.8)+pair(path('M80 139Q50 141 36 173L50 184Q66 156 81 151Z',A)
          +path('M70 143Q58 146 62 160Q72 179 100 184L100 169Q81 160 70 143Z',darkA,.42)
          +path('M74 141Q60 142 61 153Q76 175 100 181L100 166Q79 155 74 141Z',A)
          +line('M70 146Q78 163 96 170M65 148Q74 166 94 174',lightA,1.8,.82)
          +line('M67 146Q76 164 93 171',darkA,1,.52,'2 2')
          +path('M92 174Q87 182 76 189L92 197L102 179Z',A)
          +line('M82 187L93 192M85 184L96 189',darkA,1,.52,'1 1.7'))
          +oval(101,176,13,9,ink,.3)+path('M87 171Q91 159 108 166Q118 177 104 182Q94 182 87 171',A)
          +line('M91 169Q99 168 104 179',lightA,2.4)+line('M96 165Q103 167 108 177',darkA,1.2,.43);
        break;
      }
      case 20:{
        // Popelín de rayas, cuello abierto y pequeño velero bordado.
        const stripes=pattern(8,path('M1 0H5V8H1Z',a)+line('M6.5 0V8',a,.75,.9));
        s=body(crew,B)+within(path('M24 144H176V210H24Z',stripes))
          +path('M80 145Q100 164 120 145L100 174Z',ivory)+path('M96 171H104V210H96Z',A)
          +line('M96 174V201M104 174V201',D,.95,.55)+button(180,ivory)+button(192,ivory)
          +pair(path('M76 144L81 142L100 173L79 164L68 170Z',D,.4)+path('M76 143L81 141L100 172L80 161L69 166Z',A)
          +line('M78 144L95 167L79 159L71 163',b,1.55))
          +g('translate(121 176)',path('M-7 3H7L3 6H-4Z',D)+path('M0-8V1H-6Z','#b95543')+path('M2-4V1H6Z',D));
        break;
      }
      case 21:{
        // Satén, cuello festoneado, collar de perlas y lazada de terciopelo.
        const lace='M79 146Q100 191 121 146';
        s=body('Q100 191 120 146',B)+line(lace,A,7)+line(lace,ivory,1.2,.92,'1 2')
          +pair(path('M61 154Q48 150 38 171L50 187Q66 179 69 151Z',B)
          +line('M66 155Q62 174 54 186M61 155Q54 164 53 174',H,2,.48)
          +path('M100 173Q74 149 80 177Q85 183 100 175L88 193L96 190Z',A)
          +path('M97 173Q82 164 84 173Q85 176 97 173',darkA,.64))
          +stud(100,174,4.1,pearl)+button(185,cream)+button(195,cream);
        for(let j=-7;j<=7;j++){
          const x=100+j*2.7,y=161-j*j*.295;
          s+=stud(x,y,1.95-Math.abs(j)*.064,'#fff6df');
        }
        s+=sparkle(96,159,3);
        break;
      }
      case 22:{
        // Polo de rugby con franja tejida, tapeta y escudo bordado.
        s=body(crew,B)+within(path('M30 166H170V182H30ZM30 197H170V214H30Z',A)+stitch('M30 164H170M30 184H170',H))
          +path('M95 156L100 159L105 156V185H95Z',ivory)+line('M95 164V185H105',ink,1,.36)
          +button(166,cream)+button(178,cream)+collar(ivory,cream)
          +g('translate(121 175)',path('M-8-8Q0-5 8-8V2Q6 9 0 11Q-6 9-8 2Z',D)
          +path('M-6-6Q0-4 6-6V1Q5 7 0 9Q-5 7-6 1Z',A)
          +path('M-6-6Q-3-5 0-5V1H-6ZM0 1H6Q5 7 0 9Z',B)+sparkle(0,1,4,ivory));
        break;
      }
      case 23:{
        // Tweed entretejido, galón trenzado y camelia.
        const weave=pattern(7,path('M0 1H7V3H0ZM2 0H4V7H2Z',ivory,.27)
          +line('M0 5H7M6 0V7',a,1,.55,'2.1 1.4')+path('M1 4H3V6H1Z',H));
        const trim='M79 145Q85 161 100 162V203';
        s=body(crew,B)+path(silhouette,weave)+pair(line(trim,D,8.1)+line(trim,a,6.6)+line(trim,cream,3.7,.74,'1.3 2')
          +line(trim,a,1.35)+line('M58 180L82 184M61 176L85 180',a,2.7)+stud(77,181,2.4))
          +stud(100,163,3.8)+stud(100,179,3.4)+stud(100,195,3.4)
          +flower(119,168,10,darkA)+flower(119,167,9,ivory)+g('rotate(36 119 167)',flower(119,167,6,cream))+stud(119,167,2);
        break;
      }
    }
    return `<defs>${defs}</defs>`+s;
  }
  window.piqueStreet=Object.assign(outfit,{palette});
})();

