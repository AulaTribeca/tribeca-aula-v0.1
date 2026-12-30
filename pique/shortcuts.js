/* Pique · cortes cortos. La altura del degradado se refiere a la sien. */
;(() => {
  'use strict';
  window.piqueShortNames = [
    'Rapado al uno','Buzz texturizado','Degradado alto','Degradado medio','Degradado bajo',
    'César','French crop','Quiff','Despeinado','Taper',
    'Undercut','Cortinas','Raya marcada','Pixie','Garçon',
    'Bixie','Patillas largas','Microflequillo','Faux hawk','Ondas retro'
  ];
  let serial=0;
  const hex=(v,fallback)=>{
    const m=typeof v==='string'&&/^#?([a-f0-9]{6}|[a-f0-9]{3})$/i.exec(v);
    return m?'#'+(m[1].length===3?m[1].replace(/./g,c=>c+c):m[1]):fallback;
  };
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
  const L=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'" opacity="'+o+'"/>';
  const pair=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
  const group=s=>s?'<g stroke="none" stroke-linecap="round" stroke-linejoin="round">'+s+'</g>':'';
  window.piqueShortcuts=(index,hexColor,streak,skin)=>{
    const i=Number(index);
    if(!Number.isInteger(i)||i<0||i>19)return {back:'',front:''};
    let back='',front='',defs='';
    const id='pq-cut-'+(++serial)+'-';
    const raw=hex(hexColor,'#47322d'),dyed=hex(streak,null),tone=hex(skin,'#e6b497');
    const v=(parseInt(raw.slice(1,3),16)*.3+parseInt(raw.slice(3,5),16)*.6+parseInt(raw.slice(5,7),16)*.1)/255;
    const base=mix(raw,'#46394a',Math.max(0,.29-v*1.6));
    const deep=mix(base,'#100814',.55),dark=mix(base,'#1f1621',.29),lit=mix(base,'#fff2e4',.14+.24*v);
    const gloss=mix(base,'#fffff3',.27+.25*v),stripe=dyed||mix(base,'#fff4d8',.16+.15*v),glint=dyed?mix(dyed,'#fffae8',.4):gloss;
    const skinStroke=mix(tone,base,.12);
    const G=(name,colors,axis='x1="36%" y1="0%" x2="46%" y2="100%"')=>{
      defs+='<linearGradient id="'+id+name+'" '+axis+'>'+colors.map(([p,c,o=1])=>'<stop offset="'+p+'%" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
      return 'url(#'+id+name+')';
    };
    const hair=G('h',[[0,base],[22,lit],[48,base],[73,dark],[83,base],[100,deep]]);
    const low=G('l',[[0,dark],[56,base],[100,deep]]);
    const streaks=G('m',[[0,stripe],[36,mix(stripe,glint,.5)],[60,stripe],[100,mix(stripe,deep,.42)]]);
    const shine=d=>L(d,glint,1.35,.86),line=d=>L(d,deep,.96,.72),trace=d=>L(d,lit,1.5,.87);
    const S=(shape,shadow,detail,light,grain)=>P(shape,hair)+(shadow?P(shadow,dark,.91):'')+
      (detail?P(detail,streaks,dyed?.97:.88):'')+(light?shine(light):'')+(grain?line(grain):'');
    const top='M44 85C40 39 61 19 100 19C139 19 160 39 156 85';
    const crop='M44 84C39 41 61 24 100 24C139 24 161 41 156 84';
    const neck=()=>P('M44 70Q33 78 39 101L44 97Q37 109 52 118L50 110 67 128 134 128 149 109 148 116Q162 106 156 93L161 98 157 70Z',low);
    const stubble=(d,opacity=.39)=>{
      const key=id+'st';
      defs+='<pattern id="'+key+'" patternUnits="userSpaceOnUse" width="5.2" height="4.3" patternTransform="rotate(-15)">'+
        L('M1 1.8L1.55 .8M3.3 3.8 4 2.8',deep,1.12)+L('M4 1V.5',gloss,.76)+'</pattern>';
      return P(d,'url(#'+key+')',opacity);
    };
    // La intensidad baja hasta transparentar el tono de piel real al final de las patillas.
    function fade(level=1){
      const k=[43,55,66,73][level];
      const grad=G('fade',[[0,base],[k-12,base],[k,mix(base,tone,.22)],[Math.min(83,k+17),mix(tone,base,.28),.92],[96,tone,.39],[100,tone,.19]],'gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="4" y2="87"');
      const d=crop+'L151 92Q147 80 144 62L136 60 133 52Q106 46 100 49Q94 46 67 52L64 60 56 62Q53 80 49 92Z';
      return P(d,grad)+pair(L('M47 64L49 61M47 71L49 68M51 63L53 60M50 75L51 73M54 55L56 52M58 57L60 54M61 49L63 47',dark,1.1,.35)+L('M47 66L49 63M49 73L50 71M53 62L54 61',tone,1,.42));
    }
    const razor=d=>L(d,deep,3.8,.34)+L(d,skinStroke,2.25,.98);
    switch(i){
      case 0:{
        // Rapado al uno. Pelusa corta en la línea de nacimiento.
        const fade1=G('shave',[[0,mix(base,tone,.19)],[31,mix(base,tone,.35)],[56,mix(base,tone,.46)],[91,mix(base,tone,.75)],[100,tone,.37]]);
        const head='M47 84C43 43 68 25 100 25C132 25 157 43 153 84L150 85 144 62 136 59 133 52Q111 46 100 48Q89 46 67 52L64 59 56 62 50 85Z';
        front=P(head,fade1)+stubble(head,.44)+pair(L('M50 63Q60 34 88 30',gloss,1.35,.45))+
          P('M119 28Q140 36 148 54L139 52Q134 38 119 28Z',stripe,dyed?.73:.49)+
          L('M54 69L58 60 64 58 67 52Q98 46 133 52L136 58 142 60 146 66',deep,.75,.22);
        break;
      }
      case 1:{
        // Buzz cut compacto y texturizado.
        const head='M46 66Q42 51 51 40L49 39 58 37Q64 25 85 24L83 22 96 23Q106 19 122 24L121 23Q140 26 148 43L150 41 155 66 138 55 132 51 67 51 60 57Z';
        front=fade(1)+P(head,hair)+stubble(head,.53)+
          P('M62 43Q75 24 106 28Q83 29 62 43M118 29Q129 38 128 50L137 53Q134 35 118 29',streaks)+
          shine('M70 36L74 34M78 32L83 31M96 32L99 30M112 34L116 31')+
          pair(line('M56 48L61 43M65 47L70 42M74 46L78 43M83 47L86 44M92 47L95 45'))+
          razor('M48 62Q53 54 62 50');
        break;
      }
      case 2:{
        // Degradado alto con parte superior plana.
        front=fade(0)+S('M48 52Q44 39 49 29L47 28 54 27Q58 20 69 22L74 19 78 21 112 19 130 21 134 19Q152 22 151 36L154 40 151 51Q129 44 100 46Q71 44 48 52Z',
          'M48 50Q64 38 85 42L103 45Q69 44 48 52M134 25L147 43 136 39Z',
          'M57 42Q55 28 67 24L75 24Q63 30 57 42M84 23L80 39 96 23ZM110 41L117 23 122 24Z',
          'M60 34L66 28M74 32L79 26M88 30L91 26M113 31L115 27M128 30L129 27',
          'M65 42L73 31M76 40L83 26M93 41L101 26M109 40L112 28M129 43L130 29');
        break;
      }
      case 3:{
        // Degradado medio con flequillo roto hacia un lado.
        front=fade(1)+S('M45 61Q41 41 56 34L51 33Q61 26 76 25Q91 11 119 21L115 17Q141 22 150 42L155 39 154 61 138 54 139 60 125 55 110 62 113 55Q94 68 75 66L83 59 65 67 69 57Z',
          'M60 53L100 26 81 49 114 29 81 57 91 45ZM124 33L142 52 136 49 137 55Z',
          'M57 50Q62 28 96 26Q74 34 57 50M79 60Q107 48 118 31Q110 50 79 60M119 43L127 30 133 32Z',
          'M70 38L76 34M84 33L91 29M93 47L101 41M116 36L120 31',
          'M56 50Q58 40 67 35M68 55Q82 42 97 36M105 55L123 35M134 36L144 47');
        break;
      }
      case 4:{
        // Degradado bajo con ondas abiertas.
        front=fade(2)+S('M43 69C34 48 50 46 50 37Q52 25 72 28Q91 8 109 19Q136 10 151 36Q168 42 156 70L146 55Q141 66 121 60Q108 63 94 55Q82 49 69 55Q46 69 45 47Z',
          'M60 41Q91 20 102 36Q75 24 60 41M78 47Q99 32 117 44Q136 53 146 43Q135 62 110 47Q99 41 78 47',
          'M53 49Q60 27 89 30Q64 34 53 49M75 41Q96 17 117 29Q140 34 143 28Q141 43 113 34Q94 27 75 41M100 48Q122 61 135 55Q120 67 100 48',
          'M66 36L72 34M93 30L100 28M117 32L125 34M130 44L137 42',
          'M50 51Q52 42 66 40M92 39Q108 37 121 42M120 24Q143 20 147 40')+
          L('M54 53C88 58 85 78 63 68Q78 69 76 63Q74 58 54 53',base,2.5);
        break;
      }
      case 5:{
        // César recto. El frente cae poco y se recorta a escuadra.
        front=fade(2)+S('M44 65Q39 23 97 20Q156 19 156 65L145 59 139 62 131 61 126 62H105L102 57 101 62H80L78 59 76 62H62L55 58Z',
          'M54 55L79 26Q61 48 62 62ZM83 60L89 30 88 62ZM119 31L130 61 124 61Z',
          'M91 24L81 55 86 31M108 25Q117 48 112 57L107 44ZM131 33Q146 44 145 56L139 52Z',
          'M56 45L63 38M72 42L76 35M85 42L88 35M108 41L108 35M121 39L117 34M140 47L136 41',
          'M76 30Q61 43 59 55M84 29L72 57M96 27L91 58M103 32L105 54M115 34L121 56M127 33L135 57');
        break;
      }
      case 6:{
        // French crop. Textura hacia delante y puntas irregulares.
        front=fade(1)+S('M42 54L48 41 44 43Q51 27 67 28L64 23 83 21 81 16 104 20 115 16 118 20Q145 21 151 43L158 39 155 57 147 55 143 67 132 61 134 69 116 65 110 70 106 65 91 71 94 64 74 69 77 62 59 65 62 58Z',
          'M49 53L78 30 62 53 89 28 70 57 76 46ZM95 64L112 27 106 55 115 36 111 57ZM124 31L138 54 129 47 132 57Z',
          'M57 55Q66 35 78 31L70 47ZM85 27L100 25 78 58Q87 34 85 27M113 28L123 60 115 54Z',
          'M62 47L68 40M79 40L83 34M87 40L91 34M111 37L113 30M131 39L127 33',
          'M56 43L64 34M91 46L80 61M98 57L104 41M115 61L120 48M131 55L126 42M141 55L136 41');
        break;
      }
      case 7:{
        // Quiff con volumen frontal y un quiebro sobre la frente.
        front=fade(1)+S('M47 57C30 42 45 19 76 18Q71 12 69 11Q94 5 111 16C135 11 158 30 158 60Q140 49 133 40Q130 59 104 59Q114 54 114 45Q88 37 66 52Q57 59 47 57Z',
          'M51 53Q74 28 117 41Q89 24 51 53M129 27Q145 43 124 53Q139 42 129 27',
          'M49 47Q57 22 90 21Q120 16 132 32Q111 21 86 28Q69 30 49 47M98 32Q133 30 119 54Q138 36 114 31Z',
          'M60 33Q67 27 75 26M83 25L90 24M109 22L116 24M124 37L126 40',
          'M48 40Q56 28 66 25M61 44Q71 33 97 30M135 26Q148 37 150 48')+
          L('M111 47Q89 51 71 53Q54 54 51 42',dark,2.1);
        break;
      }
      case 8:{
        // Textura despeinada, con mechones en direcciones distintas.
        front=fade(2)+S('M42 69Q35 53 47 43L37 46Q43 30 66 31L56 23Q74 14 84 22Q95 9 110 15L104 20Q126 9 142 20L131 21Q136 29 159 32L151 37Q171 52 156 74L148 53 142 63 126 55 130 64Q113 60 101 52Q88 74 66 70Q86 61 81 55Q56 69 49 54Z',
          'M42 43Q72 31 80 46L52 39ZM96 49L119 22Q106 46 96 49M130 31L147 52 138 44 139 52Z',
          'M46 44Q59 26 80 36Q62 34 46 44M63 53Q87 24 111 27Q91 33 87 42ZM86 62Q109 36 109 29Q110 51 86 62M124 27Q143 27 147 43Q138 34 124 27Z',
          'M58 38L66 35M79 39L85 34M89 32L98 30M100 46L104 39M132 31L139 35',
          'M46 48Q57 44 63 48M58 58Q81 47 88 51M69 25L80 29M93 22Q117 17 122 24M118 48L128 53');
        break;
      }
      case 9:{
        // Taper en las sienes con la parte alta peinada hacia atrás.
        front=fade(3)+S('M43 67Q34 34 59 34Q59 24 80 24L75 20Q106 14 118 22Q145 20 152 39Q164 50 156 68L145 59Q128 44 100 49Q75 43 57 57Z',
          'M49 54L67 29 58 50ZM73 46L96 23 81 44ZM105 46L111 21 114 46ZM140 54L136 34 148 56Z',
          'M55 51Q60 33 77 29Q65 39 55 51M84 42L90 23 100 22ZM120 25Q132 38 132 48L115 39Z',
          'M67 36L72 32M89 34L94 28M122 33L128 39M137 35L141 41',
          'M51 49Q50 42 59 38M68 45L83 27M91 41L103 24M106 42L108 27M121 46L116 31M139 50L132 30')+
          pair(razor('M47 68L55 61'));
        break;
      }
      case 10:{
        // Undercut, laterales muy apurados y parte alta peinada hacia atrás.
        front=fade(0)+S('M38 57Q45 21 86 18L79 13Q106 6 127 18L123 13Q158 17 161 46Q150 37 141 38Q123 56 93 47Q69 43 38 57Z',
          'M42 54Q72 31 130 40Q96 32 42 54M105 46L139 32 124 44Z',
          'M50 41Q68 23 119 23Q87 13 50 41M64 40Q95 24 146 30L129 26Q91 22 64 40',
          'M65 32L78 27M85 25L91 24M92 33L109 30M130 28L138 29',
          'M47 48Q82 30 127 34M99 19Q136 13 150 27')+
          razor('M48 54Q59 49 73 48')+L('M43 55Q64 46 90 47',dark,1.7);
        break;
      }
      case 11:{
        // Cortinas cortas abiertas al centro.
        back=neck();
        front=pair(S('M100 28Q78 5 53 24Q27 40 39 68Q30 77 44 92Q46 83 55 74Q71 76 86 61Q80 66 66 64Q88 62 100 44Z',
          'M41 69Q64 78 90 52Q60 69 41 65M44 68Q37 42 65 29Q44 48 44 68',
          'M47 62Q47 27 82 24Q57 35 47 62M54 61Q87 47 92 31Q92 54 54 61',
          'M50 44Q56 35 66 31M70 29L75 28M73 53L81 48',
          'M90 26Q63 27 51 58M94 32Q84 47 65 50M86 56L94 48'))+
          L('M100 27V44',deep,1.9)+L('M100 30V39',tone,.85,.7);
        break;
      }
      case 12:{
        // Raya de navaja. Un triángulo corto queda separado de la masa lateral.
        front=fade(2)+S('M43 67Q34 43 57 29Q78 14 112 22Q131 27 141 31Q161 46 155 66L143 55 130 38Q91 58 56 57Z',
          'M58 54Q91 45 131 31Q89 55 58 54M129 34Q146 44 151 59L131 41Z',
          'M53 51Q68 21 118 26Q77 29 53 51M65 52Q103 30 124 31Q101 41 65 52M139 37L150 55 144 37Z',
          'M66 38L75 33M83 31L93 29M90 42L101 38M139 42L142 47',
          'M45 55Q56 36 67 34M72 40Q86 31 103 31M86 48L123 34M143 41L153 54')+
          razor('M115 23Q125 27 130 35L143 51Q149 59 154 61')+
          L('M112 23Q124 30 126 36',deep,1.25);
        break;
      }
      case 13:{
        // Pixie desfilado. El flequillo cae en diagonal sin atravesar la mirada.
        back=P('M42 67Q34 78 41 87L45 80 46 106 60 105 145 104 154 108 154 81 161 89 154 59Z',low);
        front=S('M42 79Q27 65 44 45L38 44Q43 30 67 25L63 21Q78 15 89 21Q115 12 135 26L139 24 150 36 158 35 155 43Q169 53 155 83L146 67 145 94Q135 71 139 57L129 61 133 52Q116 52 98 43L105 51 73 69 78 62 56 75 58 66 47 96Z',
          'M44 63L82 26 63 55 88 39 65 61 71 50M97 34L129 58 123 49 138 54 107 31ZM145 67L142 81 148 72Z',
          'M46 57Q51 26 92 26Q64 35 46 57M71 59Q109 20 123 29Q106 30 71 59M122 28Q149 32 148 55L139 40Z',
          'M55 42L66 34M71 33L77 31M91 43L98 38M133 34L140 39',
          'M44 67L53 54M59 63Q76 40 97 33M109 26Q132 35 134 44M140 47L151 67M47 72L50 64');
        break;
      }
      case 14:{
        // Garçon de líneas suaves y flequillo barrido alto.
        back=neck();
        front=S('M43 89Q28 54 48 36Q59 13 102 20Q130 12 151 37Q171 57 155 88L147 61Q139 48 108 37Q89 62 55 65Q48 74 43 89Z',
          'M48 63Q81 58 104 34Q89 60 48 68ZM112 34Q143 39 149 64Q131 44 112 34M45 73L48 60 41 70Z',
          'M47 58Q51 24 96 24Q63 33 47 58M50 63Q77 49 105 28Q91 52 50 63M116 24Q146 28 150 49Q139 34 116 24',
          'M56 42L62 36M69 34L75 31M79 47L84 42M128 30L139 37',
          'M41 62Q42 47 56 39M59 52Q78 32 94 32M100 30Q87 49 68 55M115 29Q146 38 152 58')+
          L('M98 22Q107 25 108 35',tone,1.1,.74);
        break;
      }
      case 15:{
        // Bixie ondulado, con patilla corta y puntas a la oreja.
        back=P('M37 68Q24 78 32 88Q18 101 40 114L36 122 58 116 62 129H139L151 115 165 120 160 113Q181 103 167 91Q174 73 159 56Z',low)+
          pair(trace('M31 94Q27 103 43 110M41 107L49 109'));
        front=S('M39 87Q24 69 38 55Q32 37 54 33Q68 14 93 18Q112 10 135 25Q154 26 156 44Q169 46 164 66L164 74 151 95Q144 87 146 74Q122 72 115 50Q105 67 75 70L82 63Q55 72 50 66Q45 80 55 95L51 105Q33 95 39 87Z',
          'M40 55Q70 58 93 34Q89 56 40 61M92 60L113 38Q109 61 77 66ZM118 41Q139 53 153 48Q143 68 118 41M150 76Q161 68 161 60L150 90Z',
          'M40 49Q45 34 68 34Q79 23 100 27Q85 31 74 38Q51 37 40 49M60 63Q99 43 106 32Q101 58 60 63M126 30Q145 33 152 46Q132 36 126 30M140 61L159 53Q156 69 140 61',
          'M52 39L62 36M69 36L74 34M84 54L93 49M139 38L146 42M148 60L154 58',
          'M44 52Q61 44 70 46Q83 40 90 33M94 29Q116 21 131 34M114 32Q125 56 143 52M48 65Q39 83 49 95')+
          pair(S('M41 78Q23 88 40 104Q47 111 33 112Q50 122 53 102Q36 88 48 76Z','','M36 88Q34 99 46 104Q39 98 36 88'));
        break;
      }
      case 16:{
        // Patillas con recorrido hasta el pómulo y línea lateral a tijera.
        front=pair(S('M45 60Q40 77 48 85L48 103 54 108 54 86 62 63Z',
          'M48 63L51 103 55 79Z','M46 74L49 81 50 72 56 67Z','M50 86L51 96'))+
          S('M42 74C31 33 59 16 101 21Q148 11 162 47L155 74 138 59Q98 62 76 44Q71 57 52 66Z',
            'M47 58L70 34 56 56M80 33Q112 51 148 54Q114 58 80 33',
            'M45 57Q48 32 70 28Q54 41 45 57M79 26Q114 40 146 44Q129 26 79 26M83 37Q105 52 132 55L119 55Z',
            'M56 39L61 34M92 32L99 33M108 36L119 39M131 39L138 42',
            'M75 26Q89 50 109 52M116 26Q142 28 153 49M52 54Q65 49 70 37')+
          L('M76 25Q66 40 47 53',skinStroke,1.2,.7);
        break;
      }
      case 17:{
        // Flequillo mini, con volumen redondo a la sien.
        back=neck();
        front=S('M42 89Q22 45 64 25Q96 10 133 25Q178 44 158 89L148 98 143 57 124 55 120 48 119 55 80 55 79 49 76 55 56 57 52 98Z',
          'M41 86L53 56 49 93ZM159 86L147 56 151 93ZM81 49L84 54 89 30ZM112 30L119 55 115 53Z',
          'M44 79Q37 37 78 27Q51 41 44 79M78 32L72 51 83 31ZM97 26V50L104 50 103 26ZM122 30Q144 39 155 75Q156 40 122 30',
          'M52 47L59 40M63 37L68 34M77 46L79 39M100 42V35M131 39L137 44M148 57L151 64',
          'M51 53L47 77M68 52L72 36M92 28L87 50M108 28L112 48M127 33L134 52M147 58L153 87');
        break;
      }
      case 18:{
        // Falso mohicano con textura elevada.
        front=fade(1)+S('M47 53Q59 45 66 29L76 34 82 16 94 22 108 8 108 20 132 15 126 28 143 27 140 42 151 48 131 47 112 55 102 52 91 61 79 51 68 54 69 47Z',
          'M60 50L82 41 90 53 89 32 102 46 126 27 121 43 139 39 111 52 102 49 91 54 79 48Z',
          'M74 43L72 33 89 48 83 22 96 38 104 15 103 40 126 19 111 42 134 32 111 48 102 45 93 51Z',
          'M82 42L87 46M88 31L90 35M101 25L100 30M111 37L119 28M117 42L123 39',
          'M54 49L69 38M71 49L80 50M97 31L92 23M131 26L123 38M137 35L135 42')+
          pair(L('M47 65L58 53M49 70L55 64',lit,1.8));
        break;
      }
      case 19:{
        // Ondas pulidas de inspiración años veinte.
        back=neck();
        front=S('M44 93Q29 88 36 73Q25 57 45 46Q39 27 69 24C86 13 99 21 109 22Q137 10 152 35Q172 41 164 60Q177 77 155 96L144 70Q121 63 119 42Q106 49 100 62Q92 74 63 69Q52 72 44 93Z',
          'M50 51Q80 66 96 42Q68 56 50 51M66 34Q98 42 107 31Q75 34 66 27M121 40Q137 58 153 49Q147 67 121 40',
          'M50 41C64 26 96 52 112 29C88 40 67 15 50 41M43 58Q56 45 69 51Q85 57 104 38Q91 64 66 57Q50 51 43 58M118 27Q145 26 146 42Q141 33 118 27M133 47L159 51Q144 59 133 47',
          'M59 35L66 34M74 36L80 37M65 53L73 55M84 54L90 51M129 29L137 33M149 52L155 51',
          'M48 44Q63 37 85 45Q96 47 104 38M48 66Q60 59 70 64Q93 68 102 49M117 26Q120 44 139 47M139 39Q153 45 161 59')+
          pair(S('M46 58Q22 76 48 89Q57 95 43 104Q63 99 55 84Q39 79 52 69Z',
            'M40 71Q36 80 52 89Q39 77 46 66','M44 65Q32 79 46 84Q40 75 44 65','M39 72L39 76'));
        break;
      }
    }
    return {back:group(back),front:'<defs>'+defs+'</defs>'+group(front)};
  };
})();
