/* Pique · Colección especial de canje. Capas SVG para el busto de 200 × 200. */
;(() => {
  'use strict';
  let serial=0;
  const ivory='#fff9ed', ink='#392c39', brass='#c18b50';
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
  const palette=[
    ['#e33635','#ffe052'],['#e9edf4','#40dbf8'],['#222137','#d74679'],['#382065','#64e0c3'],
    ['#193f60','#f293a2'],['#213155','#ae2546'],['#94b6ed','#ff5f98'],['#1b666b','#e6b151']
  ];
  const sparkle=(x,y,r,c=ivory)=>g(`translate(${x} ${y}) scale(${r})`,path('M0-1Q.1-.1 1 0Q.1.1 0 1Q-.1.1-1 0Q-.1-.1 0-1',c));
  const shine=(d,c=ivory)=>line(d,c,1.35,.76);
  const zip=(d,c)=>line(d,ink,4,.72)+line(d,c,2.4)+line(d,ink,1.3,.7,'1 1');
  const pull=(x,y,c)=>g(`translate(${x} ${y})`,path('M-3 0H3L2 10H-2Z',ink,.56)+path('M-2.5 0H2.5L1.7 8H-1.7Z',c)+line('M0 4V6',ink,1.6)+shine('M-1 1H1'));
  function outfit(index,base,accent){
    const sw=palette[index];
    if(!Number.isInteger(index)||!sw)return '';
    const b=hex(base,sw[0]),a=hex(accent,sw[1]);
    const id='pq-specialcloth-'+(++serial)+'-';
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
    const night='#172036',snow='#fffaf1';
    const star=(x,y,r,c)=>g(`translate(${x} ${y}) scale(${r})`,path('M0-1L.28-.32L1-.25L.46.19L.6.87L0 .51L-.6.87L-.46.19L-1-.25L-.28-.32Z',c));
    const crystal=(x,y,r,c,trim)=>g(`translate(${x} ${y}) scale(${r/10})`,
      path('M0-12L10-3L8 5L0 13L-8 5L-10-3Z',trim)+path('M0-9L8-2L6 4L0 10L-6 4L-8-2Z',mix(c,night,.52))
      +path('M0-9L8-2L0 3L-8-2Z',lit(c,.48))+path('M0-9L4-2L0 6L-5-2Z',c)+path('M0-9L-4-2L-8-2Z',ivory)+path('M0 10L6 4L8-2Z',lit(c,.39))+sparkle(-3,-4,3.8));
    let s='';
    switch(index){
      case 0:{
        // Mono de carreras con bandera de cuadros, cuello alto y parches de circuito.
        const check=pattern(10,path('M0 0H10V10H0Z',snow)+path('M0 0H5V5H0ZM5 5H10V10H5Z',night));
        const panel='M34 166L65 170L87 194L84 206H34Z';
        s=body(crew,B,false)+within(pair(path(panel,night)+path('M41 168L62 171L80 195H38Z',A)
          +path('M46 156L65 152L61 169L42 166Z',night)+line('M47 164L61 166L69 151',snow,2.4)
          +line('M44 169L61 172L81 194',D,2.2)+line('M56 155L51 167',a,4.4))
          +path('M73 151H127V205H73Z',night)+path('M77 152H123V205H77Z',check)
          +path('M89 151H111V205H89Z',B)+line('M89 153V205M111 153V205',a,2.5))
          +path('M76 137Q100 154 124 137L127 151Q100 171 73 151Z',D)
          +path('M76 137Q100 155 124 137L125 146Q100 164 75 146Z',B)
          +line('M76 141Q100 158 124 141',a,2)
          +zip('M100 154V206',ivory)+pull(100,155,a)
          +g('rotate(8 81 172)',path('M67 166H95V178H67Z',night)+stitch('M69 167H93V177H69Z',ivory,.62)
          +path('M68 174L73 169H79L74 174ZM76 174L81 169H86L81 174Z',a)+path('M83 174L88 169H93L88 174Z',snow))
          +g('rotate(-10 120 173)',path('M110 164H129L127 176L119 181L111 176Z',night)
          +path('M112 166H127L125 175L119 179L113 175Z',a)+star(119.5,171,5,night));
        break;
      }
      case 1:{
        // Traje orbital presurizado. Tubos acanalados, anillo metálico y panel de oxígeno.
        const titanium=metal('#a6b0bd');
        const ring='M71 140C77 158 123 158 129 140';
        const hose='M72 157Q60 179 82 191';
        s=body(crew,B,false)+pair(path('M66 141L48 152L32 182L54 190L68 172L82 155Z',B)
          +path('M52 151L64 144L59 177L42 182Z',D,.42)
          +line('M48 157L62 161M44 164L60 169',A,4)+line('M49 159L58 162',snow,1))
          +g('translate(0 5)',line(ring,night,13))+line(ring,titanium,13)
          +line(ring,night,6.6)+line(ring,a,3)+line(ring,snow,1,.65)
          +pair(line(hose,night,9.3)+line(hose,titanium,7.5)+line(hose,night,6.5,.65,'1 2.4')
          +line(hose,snow,1,.73)+stud(72,157,5.6,'#a9bacc')+dot(72,157,3.5,night)+dot(72,157,2.4,a))
          +path('M84 165H116L123 173V196H77V173Z',D)
          +path('M85 165H115L121 173V194H79V173Z',B)
          +path('M85 169H115L118 174V189H82V174Z',night)
          +path('M85 172H104V185H85Z',darkA)+line('M86 180H90L93 175L96 183L99 178H103',a,1.8)
          +dot(111,175,3.1,'#ff815a')+dot(111,182.5,3.1,a)
          +line('M90 192H110',D,2,.86,'2 2')
          +sparkle(115,150,4);
        break;
      }
      case 2:{
        // Cazadora de escenario con solapas de cuero, tachuelas y guitarra eléctrica.
        const steel=metal('#c7ced9'),lapel='M71 146L55 161L70 160L64 169L93 195L79 141Z';
        s=body(crew,B)+path('M76 144Q100 165 124 144L114 183L99 207L85 182Z',A)
          +line('M81 149Q100 168 119 149',darkA,5)+line('M81 149Q100 168 119 149',lightA,1,.9,'1 2')
          +pair(path('M48 160L67 147L76 152L57 170Z',D)
          +path(lapel,D)+path('M72 146L60 159L73 157L67 168L90 189L78 143Z',B)
          +line('M77 143L89 187',H,1.5,.65)+zip('M63 171L94 196',steel)
          +stud(72,164,2.8,'#c7ced9')+stud(76,171,2.25,'#d7e2eb')+stud(80,178,1.7,'#c7ced9')
          +stud(59,157,2.1,'#bac2d0')+stud(52,162,2.1,'#bac2d0'))
          +g('translate(100 178) rotate(34)',
            path('M-3-15L0-21L3-21L3-14L1-12V1H-1V-12Z',night)
            +line('M0-14V3',night,3.8)+line('M0-14V3',snow,.88)
            +line('M-1.6-12H1.6M-1.6-8H1.6M-1.6-4H1.6',snow,.85,.82)
            +path('M-9-5L-1 0L6-8L5 0Q15 7 6 13Q-4 18-9 10Q-12 5-5 3Z',night)
            +path('M-5-1L0 3L4-3L3 1Q11 7 5 11Q-2 15-7 10Q-9 6-3 4Z',ivory)
            +path('M-1 0H2V10H-1Z',night)+line('M-3 9H3',D,1.8)+dot(4,7,1.2,a))
          +star(91,167,4.7,ivory)+sparkle(128,164,4)+sparkle(73,162,3.6);
        break;
      }
      case 3:{
        // Capa de terciopelo y luna creciente con cristal tallado.
        const gold=metal(),sweep='M55 138Q66 167 100 172';
        s=body(crew,D)+path('M79 148Q100 168 121 148L113 206H87Z',B)
          +pair(path('M79 144Q57 116 49 134Q55 144 59 150Q36 157 28 187L66 204L100 174Z',B)
          +path('M78 144Q56 123 55 136Q68 161 100 170Q82 150 78 144',A)
          +path('M68 145L82 157L100 170L73 159Z',darkA)
          +line(sweep,brass,4)+line(sweep,gold,2.2)
          +path('M64 205L99 173L79 179Z',H,.34)
          +line('M100 173Q84 188 63 195',gold,2.6)
          +line('M100 174Q88 192 76 199',a,1.25)
          +star(72,172,4.8,gold)+sparkle(57,167,3.8)+sparkle(82,179,2.7,a)
          +line('M60 155Q51 167 48 183',H,2.6,.6)+dot(66,162,1.6,a))
          +line('M78 144Q96 156 122 144',gold,2.2)+dot(100,169,12,D)
          +path('M108 159C90 150 79 175 96 181Q109 186 114 170C108 182 91 175 96 164Q99 157 108 159',gold)
          +star(104,166,6.2,A)+sparkle(111,157,4.2)
          +crystal(100,189,6,a,gold);
        break;
      }
      case 4:{
        // Kimono estampado con cerezo y olas concéntricas sobre el obi.
        const gold=metal(),wave=pattern(14,[0,3,6].map(k=>line(`M${k} 13Q7 ${k*2-1} ${14-k} 13`,ivory,1,.67)).join(''));
        const branch=(x,y,r)=>g(`translate(${x} ${y}) rotate(${r})`,
          line('M-11 13Q-7-3 10-11M-6 4L-11-7M1-4L13-2',gold,1.4)
          +path('M-7 1Q-15 1-15-6Q-10-6-7 1M-1-3Q0-11-6-15Q-7-10-1-3M4 5Q10 1 11 5Q8 9 4 5',lightA,.73)
          +flower(-5,5,6.1,a,'#f8cb66')+flower(5,-6,5.3,lightA,brass)+flower(-10,-5,4.3,ivory,brass)
          +flower(8,3,3.1,ivory)+dot(-6,4,.9,ivory)+dot(12,-7,1.3,a));
        s=body('L100 164L120 146',B)+within(branch(60,169,-16)+branch(127,172,30)+branch(77,186,62)
          +branch(145,164,-6)+sparkle(71,165,3.7)+sparkle(112,179,3.6))
          +path('M119 140L85 180L90 187L129 146Z',ivory)
          +path('M126 143L85 183L93 191L136 149Z',A)
          +line('M129 146L89 186',gold,1.9)+line('M124 145L93 176',darkA,1.1)
          +path('M79 140L122 185L93 197L66 149Z',D)
          +path('M79 139L120 184L111 187L72 144Z',ivory)
          +path('M74 141L117 186L102 190L63 150Z',A)
          +line('M72 145L111 186',gold,2.4)+line('M66 150L100 185',lightA,1.7)
          +flower(88,166,4.1,ivory)+flower(95,174,3.1,darkA)
          +path('M54 181Q100 189 146 181V212H54Z',D)
          +path('M54 183Q100 191 146 183V212H54Z',A)+path('M54 183Q100 191 146 183V212H54Z',wave)
          +line('M60 189Q100 195 140 189',gold,2.9)+flower(100,191,5.6,ivory);
        break;
      }
      case 5:{
        // Casaca de gala con charreteras, cordón trenzado y pañuelo anudado.
        const gold=metal(),braid='M72 161Q79 175 94 175';
        let fringe='';
        for(let x=0;x<8;x++)fringe+=g(`translate(${44+x*3} ${159-x*1.35}) rotate(19)`,line('M0 0V13','#ae7737',3.2)+line('M0 0V12',gold,2.3)+dot(0,12,1.3,ivory));
        s=body(crew,B)+pair(fringe+path('M35 165Q40 144 67 143L75 153L49 163Z',gold)
          +line('M43 157Q56 146 70 150',brass,2.4)+stud(60,151,3.5)
          +path('M73 138L79 137L96 160L74 169Z',D)
          +path('M74 138L79 138L94 157L76 164Z',B)
          +line('M73 139L76 165L94 158',gold,2.3)+star(81.5,155,4.3,gold)
          +line(braid,gold,2.1)+line('M72 164Q81 181 94 179',gold,2)
          +line('M76 179Q80 186 94 186',gold,2.4)
          +stud(82,172,3.3)+stud(82,185,3.3))
          +path('M78 139Q100 160 122 139L111 166L115 186L99 197L87 189L91 166Z',A)
          +path('M90 159L108 155L114 188L101 195L99 175L92 191L88 188Z',darkA,.65)
          +path('M91 166H106L108 187L101 194L95 190Z',A)
          +path('M87 153Q100 159 113 153L107 168H93Z',A)
          +line('M91 156L104 160M96 170L97 186',lightA,2,.68)+stud(100,164,4.3)+sparkle(102,162,3.9);
        break;
      }
      case 6:{
        // Bomber iridiscente, corazón alado bordado y destellos de lentejuelas.
        defs+=grad(id+'opal',[[0,D],[16,b],[29,lightA],[43,H],[55,b],[69,a],[84,H],[100,D]],'d');
        const opal=url('opal'),heart='M100 193C95 188 83 180 89 173Q94 167 100 174Q107 166 112 173C118 180 106 188 100 193Z';
        s=body(crew,opal)+pair(path('M68 144Q46 148 34 174L51 185L81 147Z',opal)
          +path('M54 155Q60 159 70 153L62 168L45 170Z',snow,.4)
          +line('M69 149L53 177',ivory,3)+line('M74 150L59 176',darkA,1.6)
          +path('M77 135L100 150V166L63 153Z',A)
          +line('M76 139L100 152M72 144L100 158',ivory,1.6,.82)
          +stitch('M67 153L100 166',night,.5))
          +zip('M100 153V201',ivory)+pull(100,154,snow)
          +pair(path('M94 174Q80 171 64 160Q65 170 72 173L68 172Q70 180 78 181L74 182Q79 191 97 185Z',darkA)
          +path('M95 176Q80 172 67 164Q68 170 84 176L71 174Q74 179 85 180L77 182Q80 187 97 184Z',ivory))
          +line(heart,darkA,4.6)+line(heart,snow,2.6)+path(heart,A)
          +path('M94 176L100 180L109 175L100 190Z',darkA,.46)
          +sparkle(94,176,3.5)+sparkle(122,161,5)+sparkle(71,185,3.9)+sparkle(58,164,3.1);
        break;
      }
      case 7:{
        // Coraza fantástica de escamas con hombreras y dragón heráldico.
        const gold=metal(a),scales=pattern(12,path('M0 0Q6 1 6 8Q0 6 0 0M12 0Q6 1 6 8Q12 6 12 0',H,.62)
          +line('M0 0Q1 6 6 8Q11 5 12 0M0 8L4 12M12 8L8 12',D,1.5,.87));
        const ridge='M75 143Q100 167 125 143';
        s=body(crew,B)+path(silhouette,scales)
          +line(ridge,night,12)+line(ridge,gold,8.5)+line(ridge,D,4)
          +pair(path('M42 171L31 151L49 155L46 134L73 149L88 168L67 188Z',D)
          +path('M34 154L55 160L49 139L72 151L86 168L72 182L57 173Z',B)
          +path('M37 156L67 166L50 140L68 151L81 168L71 177Z',H,.62)
          +line('M34 153L54 159L48 137L73 150L87 167M49 166L67 176L81 172',gold,2.7)
          +stud(66,160,2.9,a)
          +path('M99 164L89 162L77 148L80 165L72 162L78 173L90 179L92 189L100 196Z',D)
          +path('M100 165L89 164L79 152L85 170L76 165L80 172L92 179L94 188L100 194Z',gold)
          +path('M99 175L84 169L95 181L100 191Z',D)
          +path('M89 173L97 176L97 179Z','#f4f9d1')
          +path('M96 185L98 186V189Z',night))
          +crystal(100,167,6.8,b,gold)+sparkle(87,164,3.4);
        break;
      }
    }
    return `<defs>${defs}</defs>`+s;
  }
  window.piqueSpecialCloth=Object.assign(outfit,{palette});
})();
