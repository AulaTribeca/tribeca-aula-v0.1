/* Pique · Peinados de canje. 0–3 cortos, 4–7 largos.
   Rizos 2, 3, 6, 7. Recogidos 5, 6. Trenzas 5. */
;(() => {
  'use strict';
  window.piqueSpecialNames = [
    'Cresta de cristal','Cometa','Marea rizada','Afro estelar',
    'Hime imperial','Trenzas aladas','Rizos de glicina','Bucles lunares'
  ];
  let serial=0;
  const hex=(v,f)=>{
    const m=typeof v==='string' && /^#?([a-f0-9]{6}|[a-f0-9]{3})$/i.exec(v);
    return m?'#'+(m[1].length===3?m[1].replace(/./g,x=>x+x):m[1]):f;
  };
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
  const L=(d,c,w=1,o=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="'+o+'"/>';
  const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
  const G=(s,x,y,deg=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+k+')">'+s+'</g>';
  const flip=s=>'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
  const pair=s=>s+flip(s);
  const gold='#efc181',pearl='#fff6d8';
  const star=(x,y,k=1,col=pearl)=>G(P('M0-8Q.9-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z',col),x,y,0,k);
  const jewel=(x,y,r=3,col=gold)=>C(x,y+.5,r+.5,'#2b1539',.48)+C(x,y,r,mix(col,'#6d3543',.25))
    +C(x,y-.25*r,.85*r,col)+C(x-.31*r,y-.5*r,.28*r,'#fffdec');
  window.piqueSpecialHair=(i,h,stripes,skin)=>{
    i=Number(i);
    if(!Number.isInteger(i)||i<0||i>7)return {front:'',back:''};
    let defs='',front='',back='';
    const id='pq-xhair-'+(++serial)+'-';
    const raw=hex(h,'#684033'),dyed=hex(stripes,null),skinTone=hex(skin,'#e1aa86');
    const v=(.3*parseInt(raw.slice(1,3),16)+.6*parseInt(raw.slice(3,5),16)+.1*parseInt(raw.slice(5,7),16))/255;
    const c=mix(raw,'#463353',Math.max(0,.27-v*1.52));
    const deep=mix(c,'#100821',.55),low=mix(c,'#180d28',.27);
    const lit=mix(c,'#fff1d2',.15+.18*v),sheen=mix(c,'#fff8e6',.33+.21*v);
    const tint=dyed||mix(c,'#fcd3cd',.24+v*.19),glint=dyed?mix(tint,'#fff5cd',.42):sheen;
    const grad=(k,stops,xy='x1=".28" y1="0" x2=".44" y2="1"')=>{
      defs+='<linearGradient id="'+id+k+'" '+xy+'>'+stops.map(([p,color,o=1])=>'<stop offset="'+p+'%" stop-color="'+color+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
      return 'url(#'+id+k+')';
    };
    const hair=grad('h',[[0,low],[22,lit],[44,c],[76,low],[100,deep]]);
    const roll=grad('r',[[0,low],[21,lit],[46,c],[63,low],[78,c],[100,deep]]);
    const backHair=grad('b',[[0,c],[27,low],[59,deep],[79,low],[100,deep]]);
    const lock=grad('m',[[0,mix(c,tint,.64)],[24,glint],[46,tint],[71,mix(low,tint,.6)],[100,low]]);
    const cut=grad('f',[[0,c],[30,low],[76,mix(c,skinTone,.39)],[100,c,.2]],'x1="0" y1="0" x2="0" y2="1"');
    const line=d=>L(d,deep,1.12,.8),flash=d=>L(d,glint,1.4,.84),fine=d=>L(d,sheen,1,.71);
    const cropped=()=>P('M44 86Q35 48 59 32C85 14 116 14 141 32Q165 50 156 86L146 64Q122 43 100 48Q78 43 54 64Z',cut)
      +pair(L('M47 64L51 58M46 69L48 66M51 64L54 60M48 75L47 77',low,1.28,.53));
    const shell=()=>P('M42 84Q32 37 74 24Q141 3 158 57L157 85L145 68Q134 64 126 58L100 44L74 58Q66 64 55 68Z',hair);
    const spiral=(x,y,k,turn,accent=false)=>G(
      P('M-16 5C-21-19 10-25 16-8C20 4 5 10 0 1C-5-8 9-11 6-4C6-6 2-4 3-2C9 3 13-9 4-10C-8-13-14 3-3 9Q5 13 14 6C8 21-12 21-16 5Z',roll)
      +P('M-15 2Q-13-14 3-13Q-7-10-10 1Q-11 9 2 14Q-14 13-15 2M0-2Q1 5 8 4Q1 8 0-2',accent?tint:lit,.92)
      +line('M-7 6Q-13-3-4-10M7 3Q13 1 13-5')
      +L('M-13-3L-10-8M-8-10L-5-11M10-10L12-7',accent?glint:sheen,1.25),x,y,turn,k);
    if(i===0){
      const prism=(x,y,deg,k,mirror=false)=>G(
        P('M0 4L-12-10L-9-33L2-49L11-26L12-13Z',hair)
        +P('M0 4L-12-10L-9-33L-3-19Z',mirror?lock:lit)
        +P('M-3-19L-9-33L2-49Z',mirror?glint:sheen,.92)
        +P('M-3-19L11-26L2-49Z',mirror?c:low)
        +P('M0 4L-3-19L12-13Z',low,.62)
        +P('M-3-19L12-13L11-26Z',mirror?low:tint,.71)
        +L('M2-48L-3-19L0 3M-10-32L-3-19L11-25',sheen,1.02,.82),x,y,deg,k);
      front=cropped()+P('M43 54Q40 26 78 22Q124 4 155 43L150 66L122 51L100 60L77 50L55 61Z',backHair)
        +pair(prism(60,57,-56,.79)+prism(67,49,-31,.83,true)+prism(76,46,-7,.76))
        +prism(115,48,32,1,true)+prism(96,55,7,1.12)
        +pair(prism(64,62,-73,.6)+prism(80,60,-44,.79,true))
        +prism(102,61,24,.82)+prism(93,56,-17,.61,true)
        +star(70,32,.91)+star(132,49,.68)+star(107,16,.47)
        +pair(L('M45 67L51 62L46 74',skinTone,2.1));
    }
    if(i===1){
      front=cropped()+P('M37 67Q24 47 39 27Q37 34 48 33Q70 6 108 17Q141 14 161 51Q137 39 121 46L86 62Q52 72 26 55Q33 57 37 56Z',hair)
        +P('M138 35Q123 30 88 47Q55 63 36 52Q57 69 83 63Q116 43 134 45L149 48Z',low)
        +P('M37 52Q51 56 73 38Q107 9 140 32Q120 28 102 37Q83 56 54 57Z',lock)
        +P('M96 35Q54 66 29 57Q41 71 57 69Q46 70 35 68Q60 78 89 56Q105 41 125 36Z',hair)
        +P('M43 37Q68 13 98 18Q75 20 57 45Q45 57 33 47Q46 50 48 40Z',tint)
        +P('M127 43Q153 37 158 55Q140 43 124 55Q100 71 80 66Q103 61 108 53Z',hair)
        +line('M45 43Q73 8 112 22M61 59Q78 55 93 41M79 67Q98 46 118 39')
        +flash('M53 37L61 29M66 26L70 24M72 42L80 36M87 31L93 28M116 26L125 28')
        +fine('M44 64L54 65M112 51L123 45')
        +P('M145 50L149 57L159 57L152 62L156 71L146 65L141 70L142 62L133 58L142 57Z',skinTone)
        +L('M119 68Q130 61 138 61M128 70L137 65',skinTone,1.8)
        +star(48,54,.68)+star(75,26,.42);
    }
    if(i===2){
      front=cropped()+P('M41 74C5 51 39 3 84 23C114 0 164 30 152 58Q156 38 138 41Q124 61 97 55Q54 53 41 74Z',backHair)
        +P('M34 66C1 23 64-9 97 18Q128 34 144 32Q130 48 116 46Q81 42 74 56Q57 70 42 63Q27 56 37 36Q48 18 60 34Q48 25 43 40Q44 54 55 46Q64 39 55 34Q80 41 61 55Q92 37 65 21C44 11 17 42 34 66Z',roll)
        +P('M45 32C71-16 115 56 146 29Q121 60 92 32Q70 7 45 32Z',lock)
        +P('M42 32Q59 7 85 23Q59 3 42 32M37 63Q17 40 48 21Q20 32 28 56Z',lit)
        +spiral(67,47,1.15,-61,true)+spiral(92,43,1.05,31)
        +spiral(118,44,.83,107,true)+spiral(139,48,.65,163)
        +spiral(48,56,.82,13)+spiral(78,57,.58,-42,true)
        +P('M130 35Q142 24 154 33Q150 35 142 34Q152 40 152 53Z',hair)
        +flash('M41 25Q49 16 63 15M69 15L75 17M91 23L100 29')+star(46,27,.56)+star(108,43,.4)
        +pair(L('M46 67Q48 62 52 60M47 72L50 68',skinTone,1.38));
    }
    if(i===3){
      const coiled=[
        [43,52,.84],[54,37,1],[72,27,1.13],[90,25,1.09],[110,26,1.1],[128,33,.98],[144,42,.94],[153,55,.8],
        [64,46,1.09],[83,41,1.14],[99,36,1.08],[115,42,.95],[132,50,1.07],
        [48,64,.55],[71,57,.71],[92,53,.81],[112,54,.71],[145,62,.62]
      ];
      front=cropped()+P('M44 69C19 59 41 13 78 14C121 1 171 30 154 69Q149 73 135 59Q122 63 108 57Q97 66 86 59Q69 68 54 62L44 69Z',backHair)
        +coiled.map(([x,y,r],j)=>spiral(x,y,r,j*67%230-102,j%3===0)).join('')
        +L('M44 51L57 34L75 40L93 21L115 38L135 23L147 43',gold,.97,.94)
        +[[44,51,2],[57,34,2.6],[75,40,2],[93,21,3],[115,38,2.6],[135,23,2.6],[147,43,2]].map(a=>jewel(...a)).join('')
        +star(58,34,.88)+star(93,21,.96)+star(135,23,.71)
        +pair(L('M47 73L50 70',skinTone,1.7));
    }
    const tassel=(x,y,n,col=gold)=>G(
      L('M0 0V'+n,col,1.3)+jewel(0,0,3,col)+jewel(0,n,2.4,col)
      +P('M0 '+(n+2)+'l-4 9 4 7 4-7Z',col)+L('M-1 '+(n+7)+'l-1 4 2 4',pearl,1),x,y);
    if(i===4){
      back=P('M21 199Q30 127 26 74Q23 14 100 14Q177 14 174 74Q170 127 179 199Z',backHair);
      front=pair(P('M100 16Q38 7 27 67Q32 125 23 201L55 206L61 144L53 64L95 62L100 53Z',hair)
        +P('M79 22Q35 33 37 74Q47 152 33 195L45 198Q52 127 44 79Q42 36 79 22',lock)
        +P('M65 47Q47 78 52 128L67 125L65 120L70 120L63 57Z',roll)
        +P('M56 70Q53 95 59 124L64 123Q58 87 61 67Z',tint)
        +line('M88 21Q30 33 33 89Q40 144 28 193M73 33Q43 58 51 142L44 188')
        +flash('M49 43L57 34M40 77L41 95M58 84L59 97'))
        +P('M44 69C43 5 157 5 156 69L128 66L122 58L123 66L104 64L100 58L96 64L77 66L78 58L72 66Z',hair)
        +pair(P('M92 20Q67 27 61 64L68 63Q70 32 92 20M96 22L86 62L91 61Z',lock)
          +line('M83 23Q63 34 57 59M94 26L81 61M98 25L96 53')
          +flash('M62 50L65 42M74 47L77 40M89 46L90 39')
          +L('M32 73Q47 58 52 42',gold,2.1)+L('M33 62L44 59L40 48',pearl,1.1)
          +tassel(33,68,31)+tassel(41,63,21,'#c5726e')
          +G(P('M0-12L7 0L0 12L-7 0Z',gold)+P('M0-8L4 0L0 8L-4 0Z','#ae4652')+star(0,0,.54),45,53,24))
        +P('M100 15L99 51L101 51Z',low);
    }
    const crown=()=>pair(P('M100 19Q76 8 51 29Q27 48 43 90Q51 76 54 62Q81 64 100 42Z',hair)
      +P('M98 25Q65 26 48 65Q65 36 98 25M97 29Q82 51 61 56Q88 41 97 29',lock)
      +line('M82 21Q54 30 47 53M95 35Q85 54 60 59')+flash('M57 46L63 39M67 36L72 34M79 46L84 42'))
      +L('M100 21V42',deep,1.65)+L('M100 22V42',skinTone,.7);
    if(i===5){
      const wings=P('M61 60Q35 56 24 31Q19 11 50 21Q70 23 66 44Q67 55 61 60Z',hair)
        +P('M57 55Q29 48 29 27Q54 20 61 44C54 33 36 31 39 36Q43 44 57 55Z',lock)
        +P('M57 56Q34 49 23 56Q17 64 29 76Q44 86 57 56',hair)
        +P('M55 57Q41 58 25 62Q40 74 55 57Z',lit)
        +line('M58 53Q25 37 36 29Q52 29 56 36M52 62Q39 76 29 69')
        +flash('M28 27L31 24L39 23M37 68L41 66');
      const plait=Array.from({length:8},(_,j)=>{
        const link=P('M-12-5Q-11 6 1 11Q12 6 12-6Q4-8 0-3Q-6-9-12-5Z',roll)
          +P('M-10-4Q-4-1 2 8Q5 1 10-4Q2-2 0 1Q-6-5-10-4Z',j%3===0?lock:lit)
          +L('M-10-5Q0 0 2 7M10-4L1 3',deep,1.15,.85)
          +flash('M-8 1L-5 3M5 0L8-2');
        return G(link,40-Math.round(Math.sin(j*.6)*4),158-j*12,4-j*1.6,.72+j*.054);
      }).join('');
      back=pair(P('M36 63Q27 111 42 160L57 121L46 58Z',backHair));
      front=crown()+pair(P('M36 162Q24 179 41 191Q36 184 40 177L51 193Q52 179 46 163Z',hair)
        +P('M39 166Q40 179 48 186Q43 181 43 165Z',tint)
        +plait+L('M34 166L47 165',gold,4.7)+L('M34 165L40 165',pearl,1)
        +wings+jewel(58,55,5)+star(58,54,.7));
    }
    // Una vuelta de tirabuzón. El arco oscuro retrocede detrás de la cinta iluminada.
    const cork=(x,y,k,turn,accent=false)=>G(
      P('M-12-10Q-3-23 13-12Q20-2 2 2Q-8 5-6 10L-12 9Q-19 0 9-9Q6-15-12-10',backHair)
      +P('M-7-13Q-18-8 0-1Q24 5 10 16Q6 21-7 18Q14 15 0 11Q-27 4-12-9Z',roll)
      +P('M-11-8Q-15-1 2 3Q13 7 9 13Q11 10-4 6Q-18 2-11-8',accent?lock:lit)
      +line('M-8-12Q-21-2-2 4Q13 9 10 14')
      +L('M-9-3L-6 0M-3 2L1 3',accent?glint:sheen,1.27),x,y,turn,k);
    const vine=(x,y,col)=>G(Array.from({length:5},(_,j)=>G(
      P('M0 0C-9-2-4-12 0-8C4-12 9-2 0 0Z',j%2?litFlower(col):col)
      +L('M0-2L1-5',pearl,.9,.76),0,0,72*j)).join('')+jewel(0,0,3),x,y);
    const litFlower=q=>mix(q,pearl,.34);
    if(i===6){
      const tail=P('M52 42Q22 38 14 68Q5 86 27 107Q3 144 35 163Q44 183 53 187Q43 172 54 157Q60 142 44 126Q54 100 44 81Z',backHair)
        +cork(31,71,1.05,16)+cork(22,99,1,-17,true)+cork(28,124,.93,21)+cork(35,146,.92,-16)
        +cork(37,161,.84,-13,true)+cork(45,136,.95,13)+cork(37,109,1.09,-16,true)+cork(43,83,1.1,5)+cork(35,58,1.19,-32,true)
        +P('M31 159Q49 164 43 183Q40 195 56 193Q46 189 51 176Q49 163 31 159',roll)
        +L('M44 173Q40 185 50 190',tint,1.62)
        +L('M38 85Q50 93 47 103Q45 111 34 119M39 133Q51 144 36 154',glint,1.3,.66);
      back=pair(P('M46 42Q15 45 14 77Q2 114 23 158L46 170L56 65Z',backHair));
      front=pair(tail)+crown()
        +spiral(74,39,1.03,-76,true)+spiral(111,38,1.15,32)
        +spiral(128,52,.78,91,true)+spiral(90,52,.71,-28)
        +pair(P('M59 55Q43 75 55 86Q48 76 64 61Z',hair)+L('M56 59Q42 71 53 88Q60 98 47 111',low,1.3)
          +L('M42 60Q18 61 24 87',gold,1.17)+vine(40,42,'#9b69b4')+vine(53,50,'#c389cf')+vine(33,56,'#9967bc')
          +G(vine(0,0,'#cc9ddf'),26,68,22,.75)+G(vine(0,0,'#9774bc'),24,80,40,.56)
          +C(23,89,2.1,pearl));
    }
    if(i===7){
      const cascade=P('M91 22Q54 9 34 37C10 55 37 73 19 93Q5 113 31 130Q9 159 43 178Q45 194 71 210Q53 182 66 153Q72 141 56 127Q42 116 53 101Q59 88 47 74Q51 51 91 45Z',roll)
        +P('M42 45Q23 56 37 80Q49 94 32 109Q19 124 43 133Q21 124 33 111Q54 96 44 78Q32 63 42 45M41 154Q30 176 57 190Q29 165 49 153Z',lock)
        +P('M65 48Q26 57 43 84Q53 96 42 107Q29 122 48 135Q64 149 42 161Q75 148 54 129Q39 121 51 107Q61 95 51 79Q42 62 65 48Z',hair)
        +P('M49 61Q33 74 47 86Q56 99 42 109Q60 102 53 82Q40 74 49 61M40 114Q37 126 53 136Q61 142 53 155Q68 142 54 132Q45 127 40 114',tint)
        +P('M25 121C4 148 57 151 42 169C64 154 33 144 29 135Q31 140 42 141Q18 131 25 121',hair)
        +P('M55 132Q77 149 55 163Q40 173 62 183Q75 189 62 206Q87 187 68 176Q55 168 67 159Q80 147 55 132Z',roll)
        +P('M64 152C33 183 78 174 67 201Q84 185 63 175Q52 167 64 152Z',lock)
        +line('M38 52Q25 67 39 81Q49 89 35 104Q20 118 36 130M33 144Q54 149 47 160')
        +flash('M42 72L43 78M47 86L50 90M46 126L54 132M55 168L58 172M67 179L71 183');
      back=pair(P('M100 20Q37 2 20 56Q2 88 15 110Q-1 139 30 168Q62 207 99 195Z',backHair));
      front=pair(cascade
        +P('M43 36C19 55 42 70 20 94Q36 88 34 68Q31 49 43 36M22 105Q11 127 36 133L26 123Q21 116 22 105M28 148Q9 167 43 180Q26 169 28 148',lit,.68)
        +L('M29 79Q28 87 19 96M26 158Q28 168 35 171',sheen,1.3,.74)
        +L('M37 43Q19 50 26 73M22 134Q13 153 25 165',low,1.25)
        +P('M56 185Q74 189 59 207Q68 202 70 197Q72 189 56 185Z',low))
        +P('M41 69Q27 30 72 16Q108 4 144 23Q168 37 156 71Q138 67 125 46Q95 66 72 58Q56 52 41 69Z',hair)
        +P('M109 19Q75 14 49 46Q79 28 109 19M125 27Q104 55 66 45Q98 48 125 27M128 25Q145 43 149 62Q146 33 128 25',lock)
        +line('M119 22Q91 37 70 35Q57 35 48 47M123 39Q95 59 73 52')
        +P('M133 27Q119 40 138 50C128 56 114 49 114 37Q116 23 133 27Z',gold)
        +L('M126 29Q118 30 117 38',pearl,1.7)
        +star(135,38,.78)+star(49,54,.63)+star(29,93,.7)+star(41,141,.87)+star(156,119,.72)+star(138,170,.59)
        +C(33,79,1.8,pearl)+C(143,47,1.3,pearl)+C(36,133,1.3,pearl)+C(166,125,1.6,pearl);
    }
    return {back,front:'<defs>'+defs+'</defs>'+front};
  };
})();
