/* Pique · colección de peluquería */
;(() => {
  'use strict';
  window.piqueWildNames=[
    'Púas punk','Pinchos eléctricos','Coletas XXL','Tirabuzones',
    'Ola surfera','Corte diagonal','Rapado con rayos','Moños galácticos',
    'Flequillo zigzag','Mohicano rizado','Coletas de burbujas','Rulos vintage',
    'Melena medusa','Corona de trenzas','Nube de algodón','Lazo de pelo'
  ];
  let serial=0;
  const col=v=>{
    if(typeof v!=='string')return null;
    const match=/^#?([a-f0-9]{6}|[a-f0-9]{3})$/i.exec(v);
    if(!match)return null;
    return '#'+(match[1].length===3?match[1].replace(/./g,x=>x+x):match[1]);
  };
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const ivory='#fffcf1',wine='#1b102a';
  const p=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
  const l=(d,c,w=1.3,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
  const e=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>';
  const mirror=s=>'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
  const pair=s=>s+mirror(s);
  const at=(s,x,y,k=1,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+s+'</g>';
  const group=s=>s?'<g stroke="none" stroke-linecap="round" stroke-linejoin="round">'+s+'</g>':'';
  window.piqueWildHair=(i,hex,streak)=>{
    i=Number(i);
    if(!Number.isInteger(i)||i<0||i>=16)return {front:'',back:''};
    let back='',front='';
    const b=col(hex)||'#583a33',a=col(streak);
    const lum=(parseInt(b.slice(1,3),16)*.3+parseInt(b.slice(3,5),16)*.6+parseInt(b.slice(5,7),16)*.1)/255;
    const h=mix(b,ivory,.13+.25*lum),d=mix(b,wine,.33),q=mix(b,wine,.59);
    const f=a||mix(b,ivory,.17+.23*lum),bright=mix(f,ivory,.38),deep=mix(f,wine,.35);
    const key='pq-wig-'+(++serial)+'-';
    const grad=(name,colors,radial=false)=>{
      const tag=radial?'radialGradient':'linearGradient';
      return '<'+tag+' id="'+key+name+'" '+(radial?'cx="37%" cy="28%" r="74%"':'x1="33%" x2="53%" y1="0%" y2="100%"')+'>'+
        colors.map(([x,c])=>'<stop offset="'+x+'%" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
    };
    const defs='<defs>'+grad('base',[[0,b],[27,h],[49,b],[84,d],[100,q]])+grad('low',[[0,d],[46,b],[100,q]])+
      grad('dye',[[0,f],[28,bright],[53,f],[100,deep]])+grad('orb',[[0,h],[49,b],[100,q]],true)+'</defs>';
    const ref=n=>'url(#'+key+n+')';
    const hair=ref('base'),low=ref('low'),dye=ref('dye'),orb=ref('orb');
    const lock=(shape,under,streak,shine)=>p(shape,hair)+(under?p(under,d):'')+(streak?p(streak,dye):'')+(shine?l(shine,bright,1.65):'');
    const arch='M43 89C37 42 60 19 100 19C140 19 163 42 157 89';
    const buzz=()=>p(arch+'Q147 83 145 65Q100 43 55 65Q53 81 43 89Z',low)+pair(l('M50 72L53 64M51 58L55 52M58 54L62 47M64 49L69 43M70 45L75 40',h,1.4,.84));
    const part=()=>pair(lock('M100 41Q88 62 57 70Q50 76 48 94C30 46 64 12 100 21Z',
      'M100 38Q82 59 59 65L52 76Q93 63 100 38',
      'M93 25Q57 28 47 67Q64 37 93 25M97 30Q86 48 61 58Q90 50 97 30',
      'M59 46Q64 39 73 35M77 34L82 31M84 46L90 41')+l('M98 27Q72 31 54 62M96 35Q82 53 73 57',d,1.05));
    const bang=()=>lock(arch+'L146 69 132 66 128 53 123 67 103 69 104 56 96 70 76 69 71 59 68 69 54 68Z',
      'M63 40Q58 58 59 68L64 68Q60 51 63 40M110 32L112 67H119Z',
      'M73 33Q66 48 67 61Q72 45 87 30ZM97 28L98 56 105 27ZM117 32Q134 41 140 65Q136 40 117 32',
      'M62 44L66 39M74 47L80 39M84 49L87 41M101 43L102 39M136 45L140 51');
    const wisps=()=>pair(lock('M60 62Q45 73 48 106Q54 96 54 85L59 92Q54 79 65 64Z','','M56 69Q48 81 50 99Q52 81 56 69'));
    const coil=(x,y,r,tilt=0,paint=false)=>at(
      e(0,0,12,11,paint?dye:orb)+p('M-11 0Q-7-10 3-9C15-7 11 12-1 8Q-12 5-5-3Q0-8 5-1C-5-6-6 7 3 4C14-4-4-12-11 0Z',paint?deep:d,.86)+
      l('M-10-3Q-7-10 1-9M5-7 7-5',paint?bright:h,1.8),x,y,r/12,tilt);
    const cloud=points=>points.map(([x,y,r,paint],j)=>coil(x,y,r,((j*61)%155)-75,paint)).join('');
    const band=(x,y,k,r)=>at(l('M-10-3Q0 3 10-3',deep,7)+l('M-10-4Q0 2 10-4',f,5)+l('M-6-4L1-2',bright,1.7),x,y,k,r);
    switch(i){
      case 0:{
        // Cresta en abanico con puntas decoloradas.
        front=buzz()+p('M68 45L58 17 81 29 81 8 95 26 104 2 111 27 134 10 126 36 151 26 136 52 151 51 125 66 95 57 73 59Z',hair)+
          p('M68 44L79 48 65 25 86 41 84 15 98 39 104 6 108 39 129 16 117 45 145 31 121 56 146 53 121 64 112 56 96 55Z',dye)+
          p('M85 54L76 35 96 52 89 29 104 50 104 27 111 47 121 38 116 52 134 42 122 59 112 67Z',hair)+
          l('M88 43L94 48M104 18L103 27M119 37L126 26M125 49L131 44',bright,1.8)+
          pair(l('M48 69Q51 56 64 50M49 74L55 67',h,2.4));
        break;
      }
      case 1:{
        // Puntas radiales con mechones dobles.
        const spike=(x,y,angle,k,alt)=>at(p('M-19 4Q-4-16-2-36Q17-17 18 2Q3 14-19 4Z',alt?dye:hair)+
          p('M-2-35Q4-11-12 3L6-2Z',alt?bright:f,.81)+
          p('M-2-35Q15-9 10 5L18 2Q15-19-2-35',alt?deep:d)+
          l('M-3-15L-6-9',bright,1.5),x,y,k,angle);
        front=buzz()+[[-72,.79],[-50,.93],[-24,1.08],[0,1.02],[23,1.14],[50,.98],[72,.85]].map(([r,k],j)=>{
          const rad=r*Math.PI/180;return spike(100+47*Math.sin(rad),91-52*Math.cos(rad),r,k,j===1||j===5);
        }).join('')+spike(68,55,-25,.82,false)+spike(130,53,28,.76,false)+spike(100,50,5,1.13,false)+
          p('M50 59L74 47 68 59 91 47 99 59 119 45 119 56 147 48 133 65 125 61 127 69 102 59 85 71 83 63 63 69 69 60Z',hair);
        break;
      }
      case 2:{
        // Coletas altas con las puntas por delante de los hombros.
        back=pair(lock('M70 46C52 6 6 34 8 84Q10 116 2 123Q11 125 18 117Q15 148 53 173Q38 149 53 123Q59 99 43 72Q43 51 70 46Z',
          'M34 38Q4 57 21 112Q14 61 34 38M38 61C24 95 53 96 39 139C66 105 38 95 38 61',
          'M42 35Q9 44 14 92Q20 54 42 35M30 48Q9 85 27 128Q15 89 30 48M34 77Q35 101 47 113Q34 101 34 77',
          'M21 57L26 49M18 65L17 71M27 81L27 94')+band(48,48,1.14,-48));
        front=bang()+pair(lock('M27 85C25 123 49 116 51 147Q60 167 78 175Q47 179 31 148Q12 128 27 85Z',
          'M32 117Q24 155 56 166Q24 143 32 117','M27 107Q27 139 51 160Q40 144 39 132Q34 121 27 107',
          'M37 140Q40 150 45 153'))+wisps();
        break;
      }
      case 3:{
        // Los tirabuzones alternan la cara clara y la oscura de la espiral.
        const spiral=(x,y,k,rot)=>at(Array.from({length:5},(_,j)=>at(
          p('M-15-8C-23 4 15 4 14 16Q12 23 1 22Q10 12-10 8Q-20 1-15-8',low)+
          p('M14-10Q-9-5-15 5Q-19 14-7 21Q-13 12 12 6Q21 5 14-10Z',j%3===1?dye:hair)+
          l('M-10 5Q-5 0 7-3M-11 10L-12 13',j%3===1?bright:h,2.4),0,j*17,1-j*.07)).join('')+
          p('M-7 75Q-11 90 2 94Q12 99 7 104Q21 101 11 89Z',hair),x,y,k,rot);
        back=pair(spiral(29,63,1.08,-7));
        front=pair(spiral(34,68,1.08,-11))+part();
        break;
      }
      case 4:{
        // Tupé con silueta de ola.
        front=buzz()+
          lock('M45 79C25 44 63 13 109 10Q157 5 167 51Q144 27 131 41C117 59 151 67 159 50Q145 86 111 60Q91 47 78 55Q51 65 45 79Z',
            'M42 58Q65 15 119 25Q78 6 42 58M95 47Q108 35 127 47Q110 23 95 47M127 58Q142 74 156 56Q140 67 127 58',
            'M42 63Q99 1 152 33Q102-9 42 63M49 69Q86 34 117 56Q88 24 49 69M140 31Q110 45 140 61Q108 57 118 36Z',
            'M63 37Q83 24 98 23M105 23H113M77 50L83 47M132 28L143 32')+
          l('M49 65Q82 26 113 37M66 31Q91 12 120 18M130 32Q109 38 120 53',d,1.4);
        break;
      }
      case 5:{
        // Corte recto escultórico, con la punta en el hombro.
        back=p('M114 20Q19 11 28 95L26 175 66 143 105 121Z',low);
        front=buzz()+lock('M133 31C111 3 42 13 29 64L20 176 49 155 58 75Q86 74 129 50L141 58Z',
          'M122 44Q96 63 55 68L35 155 53 78Q92 69 122 44',
          'M56 36L29 168 41 161 56 73 113 40 59 62 74 29ZM89 22L67 56 110 38 101 20Z',
          'M53 51L58 43M76 46L83 37M43 94L39 113')+
          l('M75 26L56 55 109 36M48 63L30 153M112 30L113 42 68 64',d,1.1);
        break;
      }
      case 6:{
        // Rapado lateral dibujado.
        front=p(arch+'L145 64Q100 58 78 50L57 62Z',low)+
          p('M87 31Q50 26 43 85L57 66 94 49Z',h,.37)+
          p('M46 69L64 41 62 54 84 41 59 66 60 57Z',dye)+
          l('M50 71L57 64M72 56L75 54',bright,1.9)+
          lock('M59 40Q92 10 124 16L121 10Q165 21 162 71L157 88 150 67 149 78 128 55 133 67 111 56 114 66 91 49 93 55Z',
            'M78 32L134 53 113 40 136 47 103 26Z',
            'M71 37Q109 17 153 53Q124 12 71 37M90 41L139 64 120 46Z',
            'M88 31Q97 29 107 31M115 33L121 35M128 38L136 42')+
          l('M136 31L155 51M85 38L112 47',d,1.25);
        break;
      }
      case 7:{
        // Moños con órbitas de color.
        const galaxy=at(e(0,0,26,25,orb)+
          p('M-22 8Q5-5 12-22Q21-17 22-13Q8 5-16 15Z',dye)+
          l('M-20 4Q8-4 9-21M-17 16Q11 8 22-10',q)+
          l('M-16-11Q-8-20 1-19M-8 4L-1 0',bright,2)+
          l('M-24-9C-50 13 34 28 35 12Q37 7 26 3',deep,4)+
          l('M-24-10C-50 12 34 27 35 11Q37 6 26 2',f,2.6)+
          p('M-23 1L-20 6-15 8-20 10-23 15-25 10-30 8-25 6Z','#ffe0a2'),56,38,.96,-5);
        back=pair(p('M54 46Q37 43 43 67L77 46Z',low)+galaxy);
        front=part()+pair(lock('M59 60C34 77 63 104 45 123Q63 115 56 87Q55 74 63 63Z','','M51 70Q48 80 54 100Q54 82 51 70'));
        break;
      }
      case 8:{
        back=p('M28 140L37 60Q48 12 100 19Q158 14 164 73L172 140 132 120H68Z',low);
        front=lock('M28 141L36 66Q43 17 100 17Q157 17 164 66L172 141 148 124 146 66 133 58 116 71 100 58 84 71 67 58 54 66 52 124Z',
          'M34 134L49 122 42 110M166 134L151 122 158 110M54 66L67 51 84 65 100 52 116 65 133 51 146 66 133 58 116 71 100 58 84 71 67 58Z',
          'M38 131L43 70 50 62 44 122ZM162 131L157 70 150 62 156 122ZM66 45L84 59 100 43 116 59 134 45 131 35 116 49 100 32 84 49 69 35Z',
          'M43 83L42 99M157 83L158 99M76 45L84 53 89 48M111 48L116 53 123 46')+
          pair(l('M35 128L41 69Q46 40 77 28M95 23L84 41',q,1.1));
        break;
      }
      case 9:{
        front=buzz()+pair(l('M50 70Q61 46 83 42M51 78Q60 57 77 55',f,2.4))+
          cloud([[74,46,16],[85,27,19],[109,23,20,1],[123,39,20],[99,48,20],[78,57,12,1],
            [125,56,12,1],[91,35,13],[104,59,12],[103,37,12,1],[116,46,10],[87,14,9]]);
        break;
      }
      case 10:{
        const bubble=(x,y,k,tilt)=>at(e(0,0,20,21,orb)+
          p('M-3-20Q-21-3-7 19L-2 20Q-9 1 4-20Z',dye)+
          l('M-4-19Q-20-10-13 13M2 19Q17 5 10-17',d)+
          l('M-11-3L-9-9M4-10L4-6',bright,2.6)+band(0,21,.78,0),x,y,k,tilt);
        back=pair(bubble(41,58,1.18,20)+bubble(28,92,1,-1));
        front=part()+pair(lock('M48 154Q41 163 66 184Q69 158 55 151Z','','M49 159L63 178 56 160Z')+
          bubble(46,145,.76,-27)+bubble(31,119,.85,-17));
        break;
      }
      case 11:{
        // Ondas enrolladas y pequeños tirabuzones en las sienes.
        const roll=(x,y,k,r)=>at(e(0,0,29,25,orb)+
          p('M-25 12C-43-24 25-42 26-4C27 26-16 20-9 0Q-5-13 9-5C-3-4-3 10 7 6C30-7 0-27-15-5Q-21 6-12 17Z',dye)+
          p('M-23 13C-42-20 18-36 24-9C19-35-44-31-23 13M5-5Q-6-4-2 9Q-14-6 5-5',d)+
          l('M-25-3Q-22-12-9-17M-3-18L4-18M16 5Q12 11 5 11',bright,2.4),x,y,k,r);
        back=pair(roll(43,119,.79,-38));
        front=buzz()+roll(67,43,.96,24)+roll(121,38,1.24,-18)+
          pair(lock('M55 46Q25 70 48 110L47 91 56 103Q45 89 60 58Z','M39 71Q37 90 44 97Z','M45 62Q40 77 46 87L53 63Z'));
        break;
      }
      case 12:{
        // Dos largos bien diferenciados, con mechones en cinta.
        back=pair(lock('M56 46C26 80 46 140 21 161Q45 160 50 123Q39 168 65 189Q53 146 76 86Z',
          'M48 85Q36 136 37 147Q45 133 48 85',
          'M46 81Q49 133 29 156Q47 141 51 85M63 84Q39 140 62 181Q50 144 66 89',
          'M54 118Q51 132 52 144'));
        front=pair(lock('M56 66Q57 111 53 128Q45 166 75 188Q53 151 62 119Q59 89 62 74Z',
          'M56 90Q62 128 53 142L57 163Q54 148 59 128Z',
          'M58 123Q46 149 64 174Q51 144 58 123','M54 139L54 150'))+
          lock('M27 105Q15 34 69 21Q100 12 131 21Q185 34 173 105L148 105 145 70 129 68 123 59 122 68H78L77 59 71 68 55 70 52 105Z',
            'M34 103L41 76 42 104ZM158 104L159 76 166 103ZM98 66L98 31 94 66Z',
            'M44 105Q40 45 83 28Q46 59 49 105M151 105Q154 59 117 28Q160 45 156 105M66 54Q100 48 134 54Q99 59 66 54',
            'M49 55L57 45M65 41L71 36M81 54H90M96 54H101M151 55L143 45');
        break;
      }
      case 13:{
        const plait=(x,y,r,s,alternate)=>at(
          p('M-13 1Q-9-9 3-10L14-2 3 10Q-9 8-13 1Z',alternate?dye:hair)+
          p('M-11 0Q-7-8 4-9L-4 0 4 9Q-9 7-11 0',alternate?deep:d)+
          l('M-6-4L-2-7M1 1L7-5M-6 3L-2 6',alternate?bright:h,2),x,y,s,r);
        back=p('M33 59C17 157 45 188 101 181C157 189 185 144 167 60Z',low)+
          pair(lock('M54 59C30 84 41 143 21 154Q33 154 42 135L45 162 56 152Z',
            'M34 147Q47 125 46 96L44 127Z','M51 76Q51 121 32 147Q42 117 43 92Z'));
        const crest=Array.from({length:7},(_,j)=>{
          const deg=-78+j*12,r=deg*Math.PI/180;
          return plait(100+59*Math.sin(r),84-57*Math.cos(r),deg,.98,j%3===1);
        }).join('');
        front=part()+pair(crest)+plait(100,26,0,1.07,true)+
          pair(lock('M48 76C37 101 51 127 39 138C49 156 53 177 84 185C66 169 79 150 55 138Q46 106 54 77Z',
            'M49 146Q68 156 66 172Q72 157 49 146',
            'M49 142Q62 159 69 173Q62 148 49 142','M60 155L64 162'));
        break;
      }
      case 14:{
        // Rizos de algodón en torno a un volumen ovalado.
        const puff=(x,y,r,j)=>at(
          e(0,0,19,18,j?dye:orb)+p('M-15 2Q-10-14 3-9Q-11-8-7 6Q-8-11 9-5Q-13-15-15 2',j?deep:d,.73)+
          l('M-12-8Q-8-14-2-14M3-14L7-13',j?bright:h,2.2),x,y,r/19);
        back=e(100,80,85,62,low)+pair([[20,98,19],[23,68,19],[37,48,21,1],[53,35,20],
          [77,24,20],[36,116,25,1],[60,141,25]].map(a=>puff(...a)).join(''))+puff(100,27,24,1);
        front=buzz()+pair([[44,70,19],[53,46,22],[69,43,21,1],[83,29,20],[80,56,13],[36,104,17,1],
          [43,124,16],[54,144,14],[46,157,8,1]].map(a=>puff(...a)).join(''))+
          puff(101,37,27)+puff(112,29,16,1)+puff(104,54,14)+pair(puff(30,83,17));
        break;
      }
      case 15:{
        // El propio pelo dibuja el lazo y los dos cabos.
        back=pair(lock('M72 40C17 44 35 108 16 132L31 127 32 156Q52 127 49 96L86 39Z',
          'M31 114Q37 83 61 54L50 90Z','M39 130L42 79 35 96Z'));
        front=bang()+wisps()+pair(
          lock('M101 44C91 22 63 8 51 23Q36 45 57 60C72 69 91 49 101 44Z',
            'M99 43Q63 24 54 54Q66 39 99 43M57 24Q49 38 56 43Q55 36 57 24',
            'M96 42Q74 16 56 22Q63 25 86 41M64 50Q80 49 95 43Q75 59 64 50',
            'M59 29L66 27M71 28L82 34M73 53L80 50'))+
          e(100,41,12,14,orb)+p('M97 27Q94 39 99 55L104 54Q99 44 103 27Z',dye)+l('M94 36L95 33M100 33L99 41',bright,1.7);
        break;
      }
    }
    return {back:group(back),front:defs+group(front)};
  };
})();
