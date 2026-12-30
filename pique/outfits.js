/* Pique · Vestuario de retrato. Las prendas se superponen al cuello. */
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
  const sprig=(x,y,c)=>g('translate('+x+' '+y+')',line('M0 5Q-4 -1 1 -6',c,1)+path('M-1 0Q-7 -1 -6 -5Q-2 -5 -1 0M-1 2Q2 -4 5 -3Q4 1 -1 2M0 4Q2 1 5 2Q3 5 0 4',c));
  const fold=pair(path('M57 160Q68 174 60 207L64 197Q72 173 57 160Z',ink,.095)+path('M50 169Q58 178 55 193Q62 174 50 169',ivory,.18)+path('M75 186Q82 193 80 206L77 206Z',ink,.05));
  const shoulder=pair(line('M42 171Q50 159 80 147',ivory,1.25,.36));
  const body=(neck,color,crease=true)=>path('M80 146'+neck+'C137 151 159 162 163 174Q169 187 171 211H29Q32 184 37 174C41 162 63 151 80 146Z',color)+shoulder+(crease?fold:'');
  const crew='C87 159 113 159 120 146';
  const edge='M80 146C87 159 113 159 120 146';
  const rib=(c,v=1)=>line('M78 148Q99 175 122 148',ink,5,.13)+line(edge,c,5.5*v)+line('M79 146Q99 171 121 146',ivory,.85,.67)+line('M82 144Q100 164 118 144',ink,1.25,.23);
  const collarD='M82 143Q82 151 100 160L83 175L73 149Z';
  const collar=(c,edgeColor=ivory)=>pair(g('translate(0 2)',path(collarD,ink,.22))+path(collarD,c)+line('M74 149L83 174L99 160',edgeColor,.93,.8)+line('M82 144Q83 151 100 160',ink,.9,.20));
  const denimSeam=(d,c='#efdbac')=>line(d,ink,2,.17)+stitch(d,c,.92);
  const pockets=(c,shadeColor,topstitch)=>pair(
    path('M60 178L87 182V205H61Z',c,.8)+denimSeam('M63 181V202M85 183V203',topstitch)+
    path('M59 177L88 181 87 189 74 193 60 186Z',ink,.23)+path('M59 176L88 180 87 187 74 191 60 184Z',shadeColor)+
    stitch('M61 182L74 189 86 185',topstitch)+line('M60 176L87 180',ivory,1,.46)+stud(74,185,2));
  // La capucha descansa en la espalda. El cuello del retrato oculta el centro del forro.
  const hooded=new Set([1,15,31,33,34,37,41,43]);
  function hoodBack(index,b,a){
    if(!hooded.has(index))return '';
    const shadow=mix(b,'#101020',.54),lining=index===34?shade(b,.47):a;
    const large=index===1||index===15;
    const rise=large?'M48 157C38 152 45 144 54 142C63 139 69 133 82 133':
      'M49 156C39 151 49 146 56 144C64 142 70 135 82 135';
    const inner=large?'M47 151Q49 146 60 143Q72 136 84 136':'M49 151Q56 145 64 144Q73 138 84 138';
    return pair(path(rise+'L91 161L63 165Z',b)
      +line(rise,lit(b,.23),1.1,.84)
      +path(inner+'L91 158L57 157Z',shadow)
      +path('M55 150C67 143 73 141 82 141L84 153Z',lining)
      +path('M69 145Q75 141 81 140L84 152L73 150Z',shadow,.58)
      +line('M52 147Q59 143 63 143',lit(b,.56),1.1,.66));
  }
  function hoodFront(index,b,a){
    const large=index===1||index===15,printed=index>=32;
    const dark=mix(b,'#0b0c1a',.51),light=lit(b,.48),edge=index===31?a:light;
    const id='pq-hood-'+(++serial);
    const fabric='url(#'+id+')';
    const ridge=large?'M44 150C53 144 72 146 80 150C85 155 89 158 95 161Q65 163 50 159Q41 156 44 150Z':
      'M45 151C52 148 72 146 80 150C83 154 89 158 94 160Q71 161 55 158Q45 157 45 151Z';
    const neckline='M75 149C76 149 77 148 79 147C87 160 113 160 121 147Q124 149 125 149';
    const x=index===1?80:index===31?76:index===15?71:73;
    const y=large?156:155.6;
    const cord=printed?a:cream,tip=index===15?a:brass;
    const outline=mix(cord,'#10111e',.67);
    function lace(right){
      const length=(large?29:26)+(right?1.6:0);
      const end=printed?-5:index===15?-2:-3;
      const d='M0 0C-1 6 '+(end-2)+' 10 '+end+' '+length;
      return g('translate('+x+' '+y+')',stud(0,0,2.45,index===31?ink:'#ba9764')
        +dot(0,0,1.56,'#1b1524')
        +line(d,'#080612',4.2,.17)+line(d,outline,3.3,.83)+line(d,cord,2.32)
        +line(d,ivory,.74,.52)
        +g('translate('+end+' '+(length-.7)+')',line('M0 0V4',outline,3.25)
          +line('M0 0V4',tip,2.64)+line('M-.52 0V3',ivory,.95,.93)));
    }
    return '<defs>'+grad(id,[[0,lit(b,.26)],[34,lit(b,.09)],[74,b],[100,shade(b,.25)]],'y')+'</defs>'
      +line(neckline,dark,5.5,.75)+line(neckline,b,3.5)+line(neckline,light,.8,.55)
      +pair(g('translate(0 1.7)',path(ridge,dark,.31))+path(ridge,fabric)
        +path('M48 154Q62 150 72 152Q56 152 51 156Z',dark,.45)
        +line('M49 151Q66 145 80 152',edge,index===31?2.8:1.55,.91)
        +stitch('M53 157Q63 159 68 158',light,.74)
        +path('M77 152Q82 157 93 160Q83 159 77 156Z',dark,.5))
      +lace(false)+g('translate(200 0) scale(-1 1)',lace(true));
  }
  function outfit(index,base,accent){
    const b=hex(base,'#a2b8c5'),a=hex(accent,'#d99d8b');
    const id='pq-fabric-'+(++serial)+'-';
    const url=k=>'url(#'+id+k+')';
    const B=url('b'),A=url('a'),D=shade(b,.32),H=lit(b,.49),darkA=shade(a,.35);
    const defs=cloth(id+'b',b)+cloth(id+'a',a);
    let s='',extra='';
    switch(index){
      default:case 0:{
        // Camiseta de algodón con canesú, bolsillo y bordado botánico.
        s=body(crew,B)+rib(a)+pair(stitch('M59 156Q77 170 67 196',H,.75))+
          line('M80 151Q100 176 120 151',D,1,.4)+
          path('M113 172Q125 172 137 168V186L125 193 113 188Z',D,.18)+
          path('M113 170Q125 170 137 166V184L125 191 113 186Z',H,.32)+
          line('M113 170Q125 170 137 166',a,2.4)+stitch('M115 173V185L125 189 135 183V170')+
          sprig(125,178,darkA);
        break;
      }
      case 1:{
        s=body(crew,B)+hoodFront(index,b,a)+
          pair(path('M68 208L77 192H100V209Z',D,.28)+line('M68 208L77 192H100',H,1.2));
        break;
      }
      case 2:{
        // Chaqueta varsity con manga raglán y parche bordado.
        const hem='M80 145Q80 156 100 166Q120 156 120 145';
        s=body('Q100 178 120 146',B,false)+
          pair(path('M60 154Q36 160 29 209L61 209Q58 171 74 149Z',A)+
            line('M74 149Q55 175 62 205',ink,2,.2)+stitch('M70 152Q53 176 59 205')+
            path('M43 166Q36 180 33 188L53 193Q49 174 61 158Q48 161 43 166Z',ivory,.18))+
          path('M96 165H104V210H96Z',D,.32)+line('M103 166V204',H,1.3)+line(hem,D,9)+
          line(hem,cream,5.3)+line(hem,a,2.6)+line('M83 144Q100 174 117 144',ink,1,.25)+
          stud(100,174,2.5,cream)+stud(100,190,2.5,cream)+
          g('translate(116 168) rotate(-8)',path('M0 0H14L18 4V12L14 16H8V21H0V17H2V4H0Z',shade(a,.55))+
            path('M0 -1H14L18 3V11L14 15H8V20H0V16H2V3H0Z',ivory)+
            path('M2 1H13L16 4V10L13 13H6V18H3L4 2Z',a)+
            path('M7 4H12L13 5V9L12 10H7Z',cream)+path('M8 5H12V9H8Z',D));
        break;
      }
      case 3:{
        // Trenzas de lana en relieve. Cada hebra tiene un lado a la luz.
        let cable='';
        for(let i=0;i<4;i++){
          const d='M-1 0Q-7 4 0 8Q6 12 1 16';
          cable+=g('translate(0 '+(16*i)+')',line(d,D,4.7,.51)+line(d,b,3.9)+line(d,H,1.32,.9)+
            line('M2 0Q6 3 2 6M-2 10Q-6 13 -2 16',D,4.8,.55)+
            line('M2 0Q6 3 2 6M-2 10Q-6 13 -2 16',b,3.85)+
            line('M1 0Q4 3 1 5M-3 10Q-7 13 -3 16',H,1.25,.8));
        }
        extra+='<g id="'+id+'cable">'+cable+line('M6 3V47',D,1.6,.5,'1 2')+line('M7 3V47',H,1.1,.72,'1 2')+'</g>';
        s=body(crew,B,false)+[58,72,86,100,114,128,142].map((x,i)=>g('translate('+x+' '+[162,156,156,159,156,156,162][i]+') rotate('+[5,3,1,0,-1,-3,-5][i]+')',
          '<use href="#'+id+'cable"/>')).join('')+
          path('M70 150Q100 182 130 150L121 145Q100 159 79 145Z',D,.36)+
          path('M74 143Q100 153 126 143L128 153Q100 173 72 153Z',A)+
          line('M74 144Q100 154 126 144',lit(a,.66),1.75)+
          line('M73 151Q100 170 127 151',darkA,1,.5)+
          Array.from({length:15},(_,i)=>{const x=i-7,y=x*x;return line('M'+(100+x*3.48)+' '+(150-y*.108)+'l'+(x*.19)+' '+(10-y*.062),darkA,1.4,.51)}).join('');
        break;
      }
      case 4:{
        s=body(crew,B)+path('M95 155H104V188H95Z',D,.25)+
          line('M95 164V188H104',H,1)+stud(100,168,2,cream,true)+stud(100,181,2,cream,true)+
          collar(A,lit(a,.7))+pair(stitch('M75 149L84 171L97 160',ivory,.84))+
          pair(line('M57 158Q69 172 65 193',D,1.2,.5))+
          g('translate(126 181)',pair(path('M0 6Q-8 3 -6 -6Q-7 2 0 6',ivory)+
            path('M-5 0Q-9 -1 -9 -5Q-6 -4 -5 0M-4 3Q-9 3 -10 0Q-6 0 -4 3M-4 0Q-5 -3 -2 -5Q-1 -2 -4 0',ivory)));
        break;
      }
      case 5:{
        // Peto de sarga sobre camiseta de canalé.
        s=body(crew,A)+rib(lit(a,.45))+
          pair(line('M52 166L60 188M64 158L72 188M76 152L83 188M88 159L93 188',ivory,1.5,.4))+
          pair(path('M59 156L72 149 85 185 70 189Z',D,.36)+
            path('M60 155L71 149 84 182 71 185Z',B)+line('M61 155L71 150',H,1.35)+
            stitch('M63 155L73 181M69 152L80 180','#f3d09f'))+
          path('M50 205Q65 193 68 171H132Q135 193 150 205Z',B)+
          line('M69 171H131',D,1.6)+stitch('M69 175H131','#fae0b0')+
          pair(path('M68 167L78 163 84 177 72 181Z',ink,.19)+line('M67 165L79 161 82 170 70 174Z',brass,2.5)+
            line('M67 165L79 161',ivory,1.2,.7)+stud(76,174,3.65)+dot(76,174,1.2,D,.36))+
          path('M84 183H116V206H84Z',D,.24)+line('M84 183H116',H,1.2)+stitch('M86 200V185H114V200','#fee2b4')+
          path('M100 197C87 190 96 186 100 190C104 186 113 190 100 197',a);
        break;
      }
      case 6:{
        // Gabardina cruzada y charreteras abotonadas.
        s=body('Q100 154 120 146',B)+path('M82 149Q100 159 118 149L100 180Z',A)+
          pair(path('M53 158L72 149 76 157 55 165Z',D,.66)+path('M52 157L72 148 76 155 54 164Z',H)+stud(61,157,2.1,darkA)+
            path('M82 143L65 153 77 161 61 167 100 195 104 179Z',D,.55)+
            path('M81 142L65 151 78 159 62 165 100 192 103 178Z',B)+
            path('M68 151L81 142 96 173Z',ivory,.18)+line('M81 143L99 174M66 151L78 159 63 165 100 191',H,1.2)+
            stitch('M68 165L98 187',H)+stud(78,182,3.8,darkA,true)+stud(78,195,3.8,darkA,true))+
          line('M118 144L94 185V204',ink,2,.19)+line('M119 144L95 185V204',H,1.1);
        break;
      }
      case 7:{
        // Marinera. El pañuelo se anuda por encima de las rayas.
        s=body(crew,ivory,false)+
          path('M57 155H143L151 160H49ZM43 165H157L161 170H39ZM37 175H163L165 180H35ZM34 185H166L167 190H33ZM32 195H168V200H32Z',B)+fold+
          path('M80 146Q100 164 120 146L100 170Z',ivory)+
          pair(path('M80 145L56 156 99 180 103 168Z',ink,.19)+
            path('M80 145L57 154 100 177 100 166Z',B)+line('M79 146L63 154 100 174',ivory,1.8)+
            path('M83 146Q84 157 100 166V174Q81 163 73 148Z',A)+
            path('M98 171L85 190 96 188 101 174Z',A)+line('M91 185L99 174',darkA,1,.6))+
          stud(100,171,5,a);
        break;
      }
      case 8:{
        s=body(crew,B)+path('M78 148Q100 164 122 148L100 197Z',ivory)+
          path('M96 165L104 165 108 191 100 200 92 191Z',A)+
          path('M95 172L104 168 105 171 95 176ZM94 182L106 177 106 180 93 186Z',ivory,.72)+
          path('M91 156Q100 153 109 156L104 167H96Z',darkA)+path('M93 156H107L104 165H97Z',A)+
          pair(path('M81 143L100 154 90 166 75 151Z',cream)+line('M81 143L100 154 90 166',ivory,1.8)+
            path('M79 144L61 157 72 160 66 167 100 200 97 185Z',D)+
            path('M79 144L63 156 75 159 69 166 100 196 98 188Z',B)+
            line('M79 145L100 189',H,1.4)+stitch('M71 166L98 192',lit(a,.42))+
            path('M71 166L98 192 78 166Z',ivory,.1))+
          path('M118 172L135 169Q138 183 128 187Q118 184 118 172',brass)+
          path('M120 173L133 171Q135 182 128 185Q121 183 120 173',A)+
          g('translate(127 178) rotate(-8)',path('M-4 -3L-2 -1 0 -4 2 -1 4 -3 3 2H-3Z',ivory)+line('M-3 3H3',ivory,.75));
        break;
      }
      case 9:{
        s=body(crew,B)+
          pair(path('M75 162L62 206H69L80 164ZM89 168L83 200H87Z',D,.32)+
            line('M59 159Q66 165 71 185M81 168L75 198',H,1.4)+
            flower(57,171,3.4,cream,a)+flower(76,179,3,lit(a,.32))+flower(87,190,3,ivory,a)+flower(64,189,3.6,a,ivory)+
            flower(89,172,3.3,cream,a)+flower(49,182,2.5,a)+
            path('M81 143C45 154 82 189 100 159Z',ink,.16)+
            path('M82 142C45 152 81 184 100 157Q85 153 82 142',cream)+
            path('M82 142Q59 149 76 163Q86 170 99 157Q86 154 82 142',ivory)+
            stitch('M78 146C61 151 82 174 97 157',a,.8))+
          pair(path('M100 158C81 142 85 170 100 161L95 174 90 171Z',A)+line('M92 159L99 160',darkA,1,.69))+
          stud(100,160,2.7,a)+stud(100,179,2.2,pearl)+stud(100,193,2.2,pearl);
        break;
      }
      case 10:{
        // Chaqueta tejana de costuras dobles.
        s=body(crew,B)+pair(path('M51 159Q68 153 77 148L98 165 96 174 45 166Z',H,.29)+
          denimSeam('M45 166L97 175M45 168L97 177')+denimSeam('M57 157Q68 171 58 200'))+
          pockets(H,B,'#f1ce96')+path('M94 159H106V207H94Z',D,.29)+
          pair(denimSeam('M96 160V206'))+collar(A,cream)+
          pair(stitch('M77 149L84 171L97 160','#f9d59b'))+
          stud(100,165,2.65)+stud(100,180,2.65)+stud(100,195,2.65);
        break;
      }
      case 11:{
        // Capa de terciopelo y esclavina de armiño.
        extra+=grad(id+'velvet',[[0,shade(b,.4)],[16,b],[35,shade(b,.26)],[52,lit(b,.18)],[70,b],[100,shade(b,.42)]]);
        s=body(crew,A,false)+
          pair(path('M80 144Q29 149 24 198L38 211H73Q86 179 100 166Z',url('velvet'))+
            path('M57 157Q45 173 45 202L55 206Q53 172 70 155Z',ivory,.12)+
            path('M77 155Q61 176 59 203L66 204Q71 171 87 160Z',D,.62)+
            line('M100 163Q81 183 74 203',brass,4)+line('M99 164Q81 185 74 204','#ffdd8f',1.7)+
            path('M80 142C49 154 80 181 100 171L100 155Z',ink,.26)+
            path('M80 141Q72 139 66 145Q57 146 55 153Q48 159 58 162Q60 170 70 169Q74 175 82 172Q91 177 100 168V155Q86 153 80 141',cream)+
            path('M80 141Q73 140 65 147Q53 150 56 160Q59 159 63 164Q69 162 74 167Q81 165 86 169Q92 166 98 167L100 155Q86 153 80 141',ivory)+
            path('M65 151Q61 157 65 158Q69 157 65 151M75 158Q71 164 75 165Q79 164 75 158M86 157Q82 163 86 164Q90 163 86 157',ink,.78)+
            line('M100 172Q83 196 56 176',brass,1.9)+line('M100 171Q83 195 56 175','#ffe29e',1.3,1,'1 3'))+
          path('M100 151L112 164 100 178 88 164Z',brass)+path('M100 153L110 164 100 175 90 164Z','#ffde94')+
          path('M100 156L107 164 100 172 93 164Z',darkA)+path('M100 156L107 164 100 168 93 164Z',a)+
          path('M100 156L100 164H93Z',ivory,.65)+dot(99,161,1.5,ivory);
        break;
      }
    }
    return '<g class="pq-threads" stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+extra+'</defs>'+s+'</g>';
  }
  window.piqueOutfit=Object.assign(outfit,{hoodBack,hoodFront});
})();
