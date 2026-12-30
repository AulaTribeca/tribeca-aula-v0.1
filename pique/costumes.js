/* Pique · Vestuario de fiesta: mago astral, esqueleto, pirata y armadura samurái. */
;(() => {
  'use strict';
  let serial=0;
  const palette=[['#332660','#58cfe3'],['#211f32','#f5efdf'],['#962f41','#633a31'],['#214954','#c64335']];
  const hex=(v,f)=>typeof v==='string'&&/^#[a-f\d]{6}$/i.test(v)?v:f;
  const ivory='#fff7e2',ink='#161328';
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const lit=(a,t=.38)=>mix(a,ivory,t), dim=(a,t=.33)=>mix(a,ink,t);
  const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
  const L=(d,c,w=1,o=1,dash='')=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" opacity="'+o+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const C=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>';
  const G=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>';
  const pair=art=>art+G('translate(200 0) scale(-1 1)',art);
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(x,y,r,c=ivory)=>G('translate('+x+' '+y+') scale('+r+')',P('M0-1Q.1-.1 .82 0Q.1.1 0 1Q-.1.1-.82 0Q-.1-.1 0-1',c));
  const pin=(x,y,r,c)=>C(x,y+.6,r+.47,ink,.44)+C(x,y,r,c)+C(x-.33*r,y-.37*r,r*.29,ivory,.82);
  function costume(index,base,accent){
    if(!Number.isInteger(index)||!palette[index])return '';
    const b=hex(base,palette[index][0]),a=hex(accent,palette[index][1]);
    let defs='',s='';
    const id='pq-costume-'+(++serial)+'-';
    const grad=(key,stops,xy='x2="1" y2=".08"')=>{
      defs+='<linearGradient id="'+id+key+'" '+xy+'>'+stops.map(([p,c])=>'<stop offset="'+p+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
      return 'url(#'+id+key+')';
    };
    const cloth=(key,c)=>grad(key,[[0,dim(c,.5)],[23,c],[43,lit(c,.13)],[61,c],[84,lit(c,.09)],[100,dim(c,.42)]]);
    const B=cloth('body',b),A=cloth('accent',a);
    const gold=grad('foil',[[0,'#a85e26'],[18,'#f9d179'],[39,'#fff0b3'],[59,'#bb7625'],[79,'#ffd989'],[100,'#a8652c']],'x1=".2" y1="0" x2=".8" y2="1"');
    const torso='M80 145Q100 163 120 145C144 151 161 162 166 179L173 208H27L34 179C39 162 56 151 80 145Z';
    const body=P(torso,B)+pair(P('M56 157Q65 167 60 196Q70 172 56 157',ink,.19)+L('M43 165L68 151',ivory,1.3,.32));
    const stitch=(d,c=ivory)=>L(d,c,.84,.83,'1.7 2');
    if(index===0){
      const orbit='M100 149Q114 153 126 176Q126 188 101 183Q79 176 74 164Q75 151 100 149Z';
      const cape='M81 141Q69 136 43 128Q45 141 61 153Q39 153 27 184L75 211L100 169Z';
      const velvet=grad('velvet',[[0,dim(b,.58)],[23,lit(b,.18)],[46,b],[68,dim(b,.36)],[100,lit(b,.23)]]);
      s=body+P('M72 145Q100 156 128 145L116 211H84Z',A)+
        pair(P(cape,velvet)+
          P('M50 133L79 142L99 168Q76 163 50 133Z',dim(b,.48))+
          P('M52 133Q71 145 95 164L75 155Z',a,.64)+
          P('M50 161Q68 174 58 196L66 194Q76 177 76 170L91 168Z',ink,.26)+
          P('M71 160L82 200L93 169Z',lit(b,.21),.7)+
          L('M45 129Q66 145 79 142M44 130Q67 162 100 169L79 201',gold,2.7)+
          L('M78 164L89 172L74 196',a,1.25)+
          stitch('M48 158Q67 156 76 163',gold)+
          L('M62 164Q75 184 96 165',gold,1.45)+
          L('M64 164Q77 188 94 170',gold,1.3,1,'1 2.2')+pin(63,164,2.6,gold)+
          star(55,174,6.6,gold)+star(71,181,4.2)+star(61,188,3.8,a)+C(51,168,1.4,a)+star(67,145,3.8))+
        C(100,169,17,dim(b,.72))+C(100,169,15.2,gold)+C(100,169,13.2,dim(b,.46))+
        L(orbit,gold,1.34)+L('M100 183V192',gold,1.8)+
        seq(8,j=>G('rotate('+(j*45)+' 100 169)',P(j%2?'M100 156L105 169H95Z':'M100 149L105 169H95Z',j%2?A:gold)+
          P(j%2?'M100 156L100 169H95Z':'M100 149L100 169H95Z',ivory,.62)))+
        pin(100,169,6.8,gold)+C(100,169,5.6,A)+star(99,168,4.5)+pin(100,192,2.45,gold)+star(116,155,4.6);
    }
    if(index===1){
      const linework=(d,w)=>L(d,ink,w+1.55,.56)+L(d,A,w)+L(d,lit(a,.54),w*.46,.94);
      const rib=(j)=>{
        const y=162+10*j,r=30+2*Math.min(j,2);
        return G('translate(100 '+y+')',linework('M-3 0C-'+(r-21)+' 2 -'+(r-3)+'-14 -'+r+'-2Q-'+(r+3)+' 4 -'+(r-1)+' 6',5.9-j*.19));
      };
      s=body+P('M76 137Q100 147 124 137L128 154Q100 174 72 154Z',B)+
        L('M77 139Q100 149 123 139',dim(b,.42),2.6)+
        pair(seq(4,rib)+
          linework('M96 155Q78 153 72 147Q68 147 61 153',5.2)+
          linework('M55 158Q53 162 46 176',7)+
          C(54,158,5.4,A)+C(55,157,2.5,lit(a,.45))+
          L('M57 170L53 177',lit(b,.4),1.2,.73))+
        L('M100 144V188',ink,13,.4)+
        seq(3,j=>G('translate(100 '+(144+j*4.5)+')',P('M-4-2Q0-1 4-2L5 2Q0 1-5 2Z',A)))+
        P('M93 156Q100 158 107 156L104 166L105 178L100 189L95 178L96 166Z',A)+
        P('M100 158L105 157L103 166L104 178L100 185Z',dim(a,.32),.58)+
        seq(2,j=>P('M96 '+(189+6*j)+'q4 2 8 0l1 5q-5-1-10 0Z',A));
    }
    if(index===2){
      const coat='M79 141L51 156L65 159L59 168L89 200Z';
      const strap='M51 163Q96 173 132 200';
      s=body+P('M74 144Q100 164 126 144L112 210H88Z',ivory)+
        P('M87 148L100 173L114 148L100 157Z',ink,.49)+
        pair(L('M86 153L94 173M80 155L90 175',dim(ivory,.17),1.7)+
          P(coat,dim(b,.39))+P('M77 142L55 155L70 159L63 167L86 191Z',B)+
          L('M78 142L90 197M56 155L70 159L62 167L86 192',gold,2.2)+
          pin(73,165,3.15,gold)+pin(78,178,2.7,gold)+
          L('M94 158L105 167',ink,1.5)+pin(94,158,1.76,gold))+
        L(strap,ink,18,.57)+L(strap,A,15.4)+L(strap,dim(a,.42),9,.35)+
        stitch('M49 157Q97 168 136 195',gold)+stitch('M54 169Q91 178 121 201',gold)+
        G('translate(99 178) rotate(23)',
          P('M-14-12H14V12H-14Z',gold)+P('M-11-9H11V9H-11Z',dim(a,.7))+
          L('M-8-4L8 6M-8 6L8-4',ivory,1.7)+
          P('M-5 1C-11-8 4-13 6-5Q8-1 4 2L4 5H-3L-3 3Z',ivory)+
          C(-2.6,-2,1.9,ink)+C(2.6,-2,1.9,ink)+P('M0 0L-1 2H1Z',ink)+
          L('M-1.3 4V5M1.3 4V5',ink,.7))+
        pin(76,170,1.85,gold)+pin(120,188,1.9,gold)+star(111,172,3.6);
    }
    if(index===3){
      const lacquer=grad('lacquer',[[0,lit(b,.49)],[25,b],[58,dim(b,.21)],[78,b],[100,dim(b,.68)]],'x1="0" x2="0" y1="0" y2="1"');
      const plate='M64 150Q100 162 136 150L134 161Q100 174 66 161Z';
      const lace=(x,y,r)=>G('translate('+x+' '+y+') rotate('+r+')',L('M-2-2L2 2M2-2L-2 2',a,2.55)+L('M-1-2L2 1',lit(a,.63),.88));
      s=body+P('M75 132Q100 145 125 132L132 150Q100 168 68 150Z',lacquer)+
        L('M76 134Q100 146 124 134',gold,2.21)+L('M77 139Q100 151 123 139',a,3.7)+
        seq(5,j=>G('translate(0 '+(j*10)+')',P(plate,lacquer)+L('M65 152Q100 164 135 152',gold,1.04)+
          pair(lace(75,158,10)+lace(82,159,9)+lace(89,160,6))))+
        pair(seq(4,j=>G('translate('+(-2*j)+' '+(j*8)+')',
          P('M40 143L65 136L71 146L40 155Z',ink)+P('M40 141L65 135L70 144L40 153Z',lacquer)+
          L('M40 143L65 136L69 144',gold,1.97)+lace(56,143,-12)+lace(63,141,-15)+pin(46,145,1.85,gold)))+
          P('M72 143L62 154L65 171L75 162L82 149Z',A)+
          L('M70 145L66 167',gold,1.8)+pin(72,153,3.3,gold)+
          L('M100 176Q80 171 72 153',a,5.1)+L('M100 175Q80 170 72 152',lit(a,.56),1.6,.88,'2 2.7'))+
        C(100,176,15,ink,.59)+C(100,175,14,gold)+C(100,175,12.3,dim(b,.64))+
        seq(5,j=>G('rotate('+j*72+' 100 175)',P('M100 175C92 171 94 164 98 164L100 166L102 164C106 164 108 171 100 175',gold)))+
        pin(100,175,3.1,a);
    }
    return '<g stroke="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+s+'</g>';
  }
  window.piqueCostume=Object.assign(costume,{palette});
})();
