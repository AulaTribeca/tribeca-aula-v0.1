/* Pique · Colección de camisetas, sudaderas y chaquetas.
   Letras construidas para este tamaño. El SVG no necesita fuentes ni imágenes externas. */
;(() => {
  'use strict';
  const palette=[
    ['#f9eddb','#ee896d'],['#596bb2','#ffda86'],
    ['#294e48','#d7ad71'],['#bd8b5b','#3e3442'],
    ['#e86f53','#2c3047'],['#83b1c6','#fbf3e5'],['#263654','#8ddcc4'],
    ['#fff1d7','#243d62'],['#6d4878','#fee4bd'],['#89b7a3','#193e3a'],
    ['#f2c6cd','#963349'],['#822f46','#ffe6d6']
  ];
  const ivory='#fffaf0',ink='#191c2c',copper='#cc9661';
  const valid=(v,f)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:f;
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const lit=(a,t=.38)=>mix(a,ivory,t), dim=(a,t=.29)=>mix(a,'#191223',t);
  const lum=c=>[1,3,5].reduce((s,k,i)=>{
    const x=parseInt(c.slice(k,k+2),16)/255;
    return s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  },0);
  const contrast=(a,b)=>{
    const x=lum(a)+.05,y=lum(b)+.05;
    return Math.max(x/y,y/x);
  };
  const thread=(fabric,accent)=>contrast(fabric,accent)>=4.5?accent:contrast(fabric,ivory)>contrast(fabric,ink)?ivory:ink;
  const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
  const L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" fill="none"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
  const G=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';
  const pair=s=>s+G('translate(200 0) scale(-1 1)',s);
  const seam=(d,c=ivory,o=.74)=>L(d,c,.84,o,'1.6 1.8');
  const pin=(x,y,r=2,c=copper)=>C(x,y+.6,r+.6,ink,.3)+C(x,y,r,dim(c))+C(x,y-.2,r*.84,c)+C(x-r*.28,y-r*.4,r*.26,ivory);
  const star=(x,y,s,c)=>G('translate('+x+' '+y+') scale('+s+')',P('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6',c));
  const letters={
    A:'M0 12L2.7 0H6L8.7 12H6L5.6 9.5H3L2.5 12ZM3.3 7.3H5.2L4.2 2.4Z',
    C:'M8 4H5.4V3.3Q5.4 2.1 4 2.1T2.6 3.5V8.6Q2.6 10 4 10T5.4 8.6V8H8V9Q8 12 4 12T0 8.5V3.4Q0 0 4 0T8 3Z',
    D:'M0 0H4Q8 0 8 3.7V8.3Q8 12 4 12H0ZM2.6 2.2V9.8H3.9Q5.4 9.8 5.4 8V4Q5.4 2.2 3.9 2.2Z',
    E:'M0 0H7.6V2.3H2.7V4.8H7V7H2.7V9.7H7.6V12H0Z',
    G:'M8 3.8H5.5Q5.4 2.1 4 2.1T2.6 3.6V8.4Q2.6 10 4 10T5.5 8.3V7.5H4V5.3H8V11Q6.3 12 4 12Q0 12 0 8.5V3.6Q0 0 4 0T8 3.8Z',
    I:'M0 0H2.9V12H0Z',
    K:'M0 0H2.7V4.9L5.6 0H8.5L5.1 5.4L8.6 12H5.5L3.5 7.7L2.7 9V12H0Z',
    M:'M0 0H3L5.1 6.4L7.2 0H10V12H7.6V5.4L6 10.1H4.1L2.4 5.4V12H0Z',
    N:'M0 0H2.6L5.6 6.7V0H8V12H5.5L2.4 5.7V12H0Z',
    O:'M0 3.6Q0 0 4.1 0T8.2 3.6V8.4Q8.2 12 4.1 12T0 8.4ZM2.6 3.6V8.4Q2.6 9.9 4.1 9.9T5.6 8.4V3.6Q5.6 2.1 4.1 2.1T2.6 3.6Z',
    P:'M0 0H4.3Q8 0 8 3.6Q8 7.5 4.3 7.5H2.7V12H0ZM2.7 2.2V5.3H4Q5.5 5.3 5.5 3.7T4 2.2Z',
    S:'M7.8 3.6H5.3Q5.3 2 4 2Q2.6 2 2.6 3.2C2.6 5.1 8 4.4 8 8.5Q8 12 4 12T0 8.4H2.6Q2.6 10 4.1 10Q5.4 10 5.4 8.7C5.4 6.7 0 7.4 0 3.3Q0 0 4 0Q7.8 0 7.8 3.6Z',
    U:'M0 0H2.6V8.4Q2.6 9.9 4.1 9.9T5.6 8.4V0H8.2V8.5Q8.2 12 4.1 12T0 8.5Z',
    a:'M6 3.4H8.5V12H6V11Q5 12 3.6 12Q0 12 0 7.7T3.6 3.2Q5 3.2 6 4ZM2.5 7.7Q2.5 9.8 4.3 9.8T6 7.7Q6 5.5 4.3 5.5T2.5 7.7Z',
    i:'M0 0H2.6V2.4H0ZM0 3.5H2.6V12H0Z',
    s:'M7.4 6H5Q5 5 3.7 5Q2.6 5 2.6 5.7C2.6 6.9 7.6 6 7.6 9.3Q7.6 12 3.8 12T0 9H2.5Q2.5 10.2 3.8 10.2T5.1 9.5C5.1 8.3 0 9 0 5.9Q0 3.1 3.7 3.1T7.4 6Z'
  };
  letters['É']=letters.E+'M1.7-1L4.1-3.9H7.7L4.5-1Z';
  letters.d=letters.a+'M6 0H8.5V3.4H6Z';
  function type(word,x,y,width,height,fill,slant=0,space=1.2){
    let pos=0,paths='';
    for(const ch of word){
      paths+='<path transform="translate('+pos+' 0)" d="'+letters[ch]+'"/>';
      pos+=({I:2.9,i:2.6,M:10,K:8.6,A:8.7,a:8.5,d:8.5,s:7.6}[ch]||8)+space;
    }
    const scale=width/(pos-space);
    return '<g fill="'+fill+'" fill-rule="evenodd" transform="translate('+(x-width/2-scale*slant*6)+' '+(y-height/2)+') scale('+scale+' '+height/12+') matrix(1 0 '+slant+' 1 0 0)">'+paths+'</g>';
  }
  let serial=0;
  function garment(index,base,accent){
    if(!Number.isInteger(index)||index<32||index>43)return '';
    const p=palette[index-32],b=valid(base,p[0]),a=valid(accent,p[1]),mark=thread(b,a),dark=dim(b,.36),light=lit(b,.49);
    const id='pq-brand-'+(++serial)+'-';
    let defs='',s='';
    function fabric(k,c,y=false){
      const stops=y?[[0,lit(c,.35)],[40,c],[100,dim(c,.36)]]:[[0,dim(c,.4)],[18,c],[36,lit(c,.09)],[60,c],[77,lit(c,.11)],[100,dim(c,.45)]];
      defs+='<linearGradient id="'+id+k+'" x2="'+(y?'.18':'1')+'" y2="'+(y?'1':'0')+'">'+stops.map(([t,h])=>'<stop offset="'+t+'%" stop-color="'+h+'"/>').join('')+'</linearGradient>';
      return 'url(#'+id+k+')';
    }
    const B=fabric('cotton',b),A=fabric('trim',a),hoodB=fabric('fleece',b,true);
    const crew='C87 159 113 159 120 146';
    const torso=(neck=crew)=>P('M80 146'+neck+'Q148 154 161 170Q169 182 172 208H28Q31 182 39 170Q52 154 80 146Z',B)
      +pair(P('M56 159Q70 176 59 207H64Q72 179 56 159M68 178Q74 187 73 202L70 199Z',ink,.13)
        +P('M47 164Q59 167 60 196Q54 178 47 164Z',ivory,.13)+L('M43 168Q55 156 78 149',light,1.3,.77));
    const rib=(c,w=6)=>L('M80 148C87 161 113 161 120 148',ink,w+1,.21)
      +L('M80 146'+crew,c,w)+L('M81 145C89 157 111 157 119 145',ivory,1,.59)
      +seam('M79 149C88 163 112 163 121 149',mark,.49);
    const sleeves=()=>pair(P('M69 150Q50 156 39 170Q31 182 28 208H60Q57 176 69 150Z',A)
      +P('M46 164Q53 160 60 158Q44 173 37 199L31 198Z',ivory,.13)
      +L('M69 150Q58 176 60 205',ink,2,.19)+seam('M66 153Q55 175 58 205'));
    const hood=()=>window.piqueOutfit.hoodFront(index,b,a);
    const pouch=()=>pair(P('M72 206L77 193L100 192V206Z',ink,.13)+L('M73 204L78 193L100 192',light,1.45,.8)+seam('M77 205L81 195H99'));
    const zip=(y=156)=>L('M100 '+y+'V208',ink,6,.22)+L('M100 '+y+'V208',dark,2.8)
      +L('M100 '+y+'V208',ivory,2.1,.85,'1 1.55')+L('M101.8 '+y+'V208',light,.8)
      +P('M97 '+y+'h6l-.6 10h-4.8Z',copper)+L('M98 '+y+'h3v7',ivory,.86)+C(100,y+7,1.1,ink);
    const funnel=()=>P('M75 143Q100 154 125 143L130 155Q100 169 70 155Z',dark)
      +pair(P('M77 138Q84 145 99 145V159Q81 159 70 153Z',hoodB)
        +L('M77 140Q82 145 98 147',a,2.5)+seam('M74 153Q84 158 98 158',light));
    const stripes=(wide=false)=>pair(Array.from({length:3},(_,n)=>{
      const x=69-n*5,y=151+n*2;
      return L(wide?'M'+x+' '+y+'Q'+(x-12)+' 164 '+(x-12)+' 194':'M'+x+' '+y+'L'+(x-9)+' 183',a,3.1);
    }).join(''));
    const field=(x,y,w,h,r,c)=>'<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
    // Insignia ovalada, herradura y letras de parche en dos tamaños.
    const workLabel=(y,w=59)=>{
      const blue='#00365d',red='#c60029',yellow='#ffdc23',white='#fffefa';
      const oval=(rx,ry,c)=>'<ellipse rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
      const ribbon='M-39-9H47Q51-9 49-6L40 8Q39 9 37 9H-48Q-51 9-49 6L-41-7Q-40-9-39-9Z';
      const holes=[[4,18],[10,17],[16,15],[21,12]].map(([x,y])=>C(x,y,1.35,red)+C(x,-y,1.35,red)).join('');
      const patch=oval(40,28,white)+oval(39,27,blue)+oval(37.8,25.9,white)+oval(36.8,24.8,red)
        +L('M-16-14C32-31 38 29-16 14',yellow,6.1)+holes
        +P('M-23-16L-18-17L-16-11L-21-10ZM-23 16L-18 17L-16 11L-21 10Z',yellow)
        +L('M-12-11V11',yellow,3.8)+L(ribbon,white,3.2)+L(ribbon,blue,1.8)+P(ribbon,white)
        +G('scale(.955 .825)',P(ribbon,blue))
        +G('skewX(-19)', '<text x="0" y="4.65" text-anchor="middle" fill="'+white+'" stroke="'+white+'" stroke-width=".34" font-size="14.6" font-family="Georgia,DejaVu Serif,serif" font-weight="900" textLength="73" lengthAdjust="spacingAndGlyphs">Dickies</text>');
      return G('translate(100 '+y+') scale('+w/100+')',patch);
    };
    const racer=(y,w=41)=>type('NIKE',100,y,w,13.4,mark,-.3,1)
      +P('M77 '+(y+9)+'l39-1-3 2h-31Z',mark,.91);
    const sports=(y,w=49)=>type('adidas',100,y,w,14.2,mark,0,1.06);
    const denim=(d)=>L(d,ink,2,.18)+seam(d,lit(a,.63),.93);
    switch(index){
      case 32:
        s=torso()+sleeves()+rib(a,5.6)
          +pair(L('M47 169L61 174M43 174L59 180',ivory,2.3,.89)
            +star(72,165,1,a)+star(81,185,.75,a)+C(75,183,1.1,mark))
          +G('rotate(-4 100 175)',P('M69 179Q91 170 130 169L127 181Q98 178 70 184Z',a,.22)
            +type('POKÉMON',100,176,56,11.8,dim(a,.32),-.14,1.38)
            +type('POKÉMON',100,174.8,56,11.8,mark,-.14,1.38))
          +star(105,187,.81,a)+star(112,185,.39,mark);
        break;
      case 33:
        s=torso()+pair(P('M63 155L39 171L32 190L57 176Z',A)
          +L('M44 173L61 161',ivory,1.4)+seam('M64 158L57 182'))+hood()+pouch()
          +P('M87 169L94 160L97 164L102 157L106 164L116 159L113 170L109 185L93 191L98 180Z',a,.72)
          +field(100,176.8,56,17.4,4,dim(b,.57))
          +type('POKÉMON',100,178,50,10.6,thread(dim(b,.57),a),0,1.34)
          +star(82,168,.62,ivory)+star(120,186,.81,a);
        break;
      case 34:
        s=torso()+pair(denim('M59 157Q68 163 61 203')+P('M48 171L54 195L45 183Z',dark,.68))
          +hood()+pouch()+workLabel(179,54);
        break;
      case 35:
        s=torso()+sleeves()+zip(154)
          +pair(P('M82 140L63 150L76 171L99 157Q86 151 82 140Z',A)
            +L('M81 140L64 150L76 170',lit(a,.51),1.3)+seam('M67 151L77 167L94 158')
            +denim('M63 166L87 171V207M61 176L84 180L72 187L60 183Z')+pin(72,181,1.9))
          +workLabel(177,50);
        break;
      case 36:
        s=torso('L100 159L120 146')+pair(P('M72 149L39 170L29 207H44L56 176Z',A)
          +P('M76 151L63 165L64 182Z',A)+L('M50 169L67 156',ivory,1.9)
          +L('M80 146L100 160',a,5)+L('M81 145L100 158',ivory,.9)
          +seam('M60 176L54 191',ivory))
          +racer(175,46);
        break;
      case 37:
        s=torso()+pair(P('M47 168L70 158L49 181Q48 172 47 168Z',a,.73)
          +L('M54 181L64 168',ivory,2,.77))+hood()+pouch()
          +G('rotate(-6 100 178)',racer(178,39))
          +pair(L('M76 186L74 190M79 187L77 191',mark,1.55));
        break;
      case 38:
        s=torso()+pair(P('M67 151L42 167L65 165L99 181V169Z',A)
          +P('M39 171L67 169L100 185V190L66 174Z',a,.81)
          +L('M48 180L61 178L78 188',light,1.6))
          +zip(147)+funnel()+pin(100,153,2.5)
          +G('rotate(-8 100 179)',field(100,178,51,19,2,b)+racer(177,41));
        break;
      case 39:
        s=torso()+stripes()+rib(a,6.8)+pair(seam('M73 151L68 178',dark,.53))
          +sports(176,53);
        break;
      case 40:
        s=torso()+stripes(true)+zip(145)+funnel()+pin(100,150,2.2)
          +pair(L('M66 161Q75 169 86 166',a,1.6)+seam('M62 167Q77 176 90 170'))
          +field(100,178,55,18,5,b)+sports(177,49)
          +L('M80 187H120',mark,1.4,.75);
        break;
      case 41:
        s=torso()+stripes(true)+hood()+pouch()+sports(178,45);
        break;
      case 42:
        s=torso()+rib(a,4.4)+pair(P('M70 150Q58 169 62 192L68 204Q64 180 72 169Z',a,.58)
          +seam('M64 156Q53 177 59 189',dark,.7))
          +L('M76 165L100 193L124 165Z',a,1.95)+field(100,175,53,13,1,b)
          +type('GUESS',100,174,49,11.7,mark,0,1.8)+C(100,186,1.65,mark);
        break;
      case 43:
        s=torso()+sleeves()+pair(L('M44 171L62 178',b,4)+L('M41 175L61 183',b,1.7))
          +hood()+pouch()
          +field(100,178,53,16,2,a)+type('GUESS',100,178,47,10.9,thread(a,b),0,2.4)
          +pair(L('M83 188H97',mark,1.4))+star(100,189,.61,mark);
        break;
    }
    return '<g class="pq-threads" stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+s+'</g>';
  }
  garment.palette=palette;
  window.piqueCollections=garment;
})();
