/* Pique · Cabello. Capas de nuca y flequillo sobre el retrato de 200 × 200. */
;(() => {
  'use strict';
  let serial=0;
  const color=(x,f=null)=>{
    const m=/^#?([a-f0-9]{6}|[a-f0-9]{3})$/i.exec(x);
    return m?'#'+(m[1].length===3?m[1].replace(/./g,t=>t+t):m[1]):f;
  };
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const P=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
  const L=(d,c,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const pair=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
  const at=(s,x,y,deg=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+deg+') scale('+k+')">'+s+'</g>';
  window.piqueRealHair=(index,hex,streak)=>{
    const i=Number(index);
    if(!Number.isInteger(i)||i<0||i>9)return {back:'',front:''};
    const id='pq-realhair-'+(++serial)+'-';
    const raw=color(hex,'#4e3429'), stripe=color(streak);
    const v=(parseInt(raw.slice(1,3),16)*.3+parseInt(raw.slice(3,5),16)*.6+parseInt(raw.slice(5,7),16)*.1)/255;
    const base=mix(raw,'#474059',Math.max(0,.29-v*1.6));
    const deep=mix(base,'#100913',.58),dark=mix(base,'#1c1122',.28);
    const high=mix(base,'#fff5dc',.13+.2*v),gloss=mix(base,'#fffaed',.31+.27*v);
    const strand=stripe||high, sparkle=stripe?mix(stripe,'#fff9e7',.36):gloss;
    const second=mix(base,strand,.53);
    let defs='',back='',front='';
    const grad=(k,rows,axis='x1="36%" y1="0%" x2="46%" y2="100%"')=>{
      defs+='<linearGradient id="'+id+k+'" '+axis+'>'+rows.map(([t,c,o=1])=>'<stop offset="'+t+'%" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
      return 'url(#'+id+k+')';
    };
    const hair=grad('h',[[0,base],[19,high],[41,base],[59,dark],[79,base],[100,deep]]);
    const nape=grad('b',[[0,dark],[33,base],[58,dark],[98,deep]]);
    const band=(d,o=1)=>P(d,strand,o);
    const shine=d=>L(d,sparkle,1.35,.85);
    const thread=d=>L(d,deep,1.04,.79);
    const central=(length)=>L('M100 22V'+length,deep,2.2,.73)+L('M100 23V'+length,'#f1bf9c',.85,.54);
    const rolled=(x,y,r,turn,tint=false)=>at(
      P('M-3-10C-15-8-11 7-4 9Q7 14 10 3C14-4 6-14-3-10',hair)
      +P('M7-1C1-9-11-3-6 4Q-4 8 3 6Q-8 7-4-1Q1-5 7-1',deep,.75)
      +L('M-8-4Q-5-9 0-8',tint?strand:high,2.5)
      +L('M-6-5L-4-7',tint?sparkle:gloss,1.15),x,y,turn,r/10);
    const ringlets=(arr)=>arr.map(([x,y,r],j)=>rolled(x,y,r,(j*71)%227-106,j%4===1)).join('');
    if(i===0||i===8){
      // La melena al pecho tiene el bajo entero, sin escalones. La más larga sigue bajo el recorte.
      const long=i===8;
      back=P(long?'M38 182C41 126 2 17 100 19C198 17 159 126 162 182Z':'M58 163C33 126 12 17 100 19C188 17 167 126 142 163Z',nape);
      front=pair(P(long?
        'M100 21C70 12 28 30 30 85Q30 153 38 205L85 213Q56 150 56 91Q52 72 69 66Q92 56 100 43Z':
        'M100 21C68 12 25 36 32 91Q34 131 47 178Q64 187 81 186C66 154 52 114 55 86Q55 71 67 66Q90 57 100 43Z',hair)
        +P('M98 34Q82 53 60 62Q41 76 57 146Q48 74 66 66Q86 59 98 34',dark)
        +band(long?'M90 26C30 43 26 74 52 192Q37 104 48 69Q55 39 90 26':'M91 26C40 36 38 55 40 95Q43 141 54 180L59 181Q40 93 47 63Q55 36 91 26')
        +band('M95 30Q86 49 57 59Q82 43 95 30',.86)
        +P(long?'M54 95Q54 149 78 205L72 205Q56 157 54 95':'M51 89Q54 137 77 185L72 184Q51 133 51 89',second,.78)
        +thread('M84 26Q36 38 36 83M97 29Q72 44 61 47M97 37Q83 55 61 62')
        +thread(long?'M47 77Q35 127 61 197M51 88Q51 132 72 198':'M49 73Q44 111 65 183M36 72Q33 115 50 177')
        +shine('M49 49Q53 43 59 40M63 37L67 35M42 67L41 75M76 46L81 42')
        +L(long?'M45 115Q46 134 50 150':'M44 115Q46 131 50 146',sparkle,1,.62))
        +central(42);
    }
    if(i===1){
      // Rizo abundante en dos alturas. La coleta de arriba nace detrás de la coronilla.
      back=P('M99 19C50 12 16 48 21 93Q4 117 19 135Q16 159 60 177L137 178Q176 162 178 140Q198 117 179 93C188 50 153 13 99 19Z',nape)
        +pair(ringlets([[44,58,18],[36,73,17],[24,95,14],[23,113,13],[25,132,15],[37,149,14],[54,158,17],[70,159,12]]))
        +ringlets([[67,32,14],[79,24,16],[101,19,15],[118,22,14],[132,31,15],[96,28,12]]);
      const tendril=P('M54 61C25 89 58 93 45 115Q34 131 48 141Q36 132 48 116C64 92 36 88 60 66Z',hair)
        +L('M54 65Q39 78 47 91C61 113 32 122 44 137',high,1.2);
      front=P('M42 87Q24 38 78 27Q100 19 125 27Q176 39 158 89Q145 67 123 61Q101 54 74 61Q54 64 42 87Z',hair)
        +pair(P('M94 26Q63 43 43 77Q43 48 94 26',dark)
          +band('M84 31Q73 52 49 64Q66 45 84 31')
          +shine('M54 56L62 49M67 45L70 43')
          +ringlets([[57,38,10],[45,48,13],[40,64,10],[38,77,9],[33,88,9],[33,103,10],[31,119,10],[33,132,11],[43,140,11],[46,154,10],[54,163,9],[48,120,7],[57,54,10],[73,50,12]])
          +tendril)
        +ringlets([[77,30,10],[92,28,11],[107,27,12],[124,31,11],[93,43,14],[113,43,12],[100,56,8],[82,56,8],[122,56,7]])
        +pair(P('M98 27Q77 29 62 45Q76 40 95 36Z',hair)
          +L('M72 40Q83 31 94 32',high,1.3))
        +ringlets([[81,22,10],[90,14,9],[102,13,11],[118,20,11],[98,22,9],[110,20,7]])
        +L('M82 32Q100 24 118 32',deep,6)+L('M82 31Q100 23 118 31','#ad8164',4.2)+L('M88 28Q96 26 101 26','#f6d1a2',1.5);
    }
    if(i===2||i===3){
      // Cada tramo son dos curvas que se cruzan: una pasa por detrás y la otra se redondea por delante.
      const twist=(x,y,angle,size,count,accent)=>{
        const rear=[],top=[],reflections=[];
        for(let n=0;n<count;n++){
          const j=n*10;
          rear.push('M5 '+j+'c1 4-11 6-10 10');
          top.push('M-5 '+j+'c-1 4 11 6 10 10');
          reflections.push('M-5 '+j+'q1 3 6 5');
        }
        const t=count*10;
        return at(L('M0 0V'+t,deep,15)
          +L(rear.join(''),dark,8.5)+L(rear.join(''),base,5)
          +L(top.join(''),deep,8.8)+L(top.join(''),base,7.2)
          +L(top.join(''),accent?second:high,4.2,.78)
          +L(reflections.join(''),accent?strand:gloss,1.65,.83)
          +P('M-6 '+t+'q-2 9 5 15q8-2 7-15Z',nape)
          +L('M-4 '+(t+4)+'q1 6 4 8',accent?strand:high,1.5)
          +L('M-5 '+(t-1)+'l10-1','#bf8e67',3.3)
          +L('M-4 '+(t-2)+'h4','#ffe3aa',1.3),x,y,angle,size);
      };
      back=pair(P('M99 21Q54 5 26 46Q14 71 32 87L53 79L62 64L98 44Z',nape)
        +ringlets([[34,64,15],[39,46,16],[51,36,16],[66,28,15],[80,25,14]]));
      const crown=pair(P('M99 22C70 4 11 43 30 79Q41 96 53 80Q64 60 83 63Q95 60 99 49Z',hair)
        +ringlets([[91,27,8],[78,27,10],[60,31,10],[48,42,12],[38,51,10],[31,64,10],[40,72,10],[54,65,10],[69,55,10],[83,52,10]])
        +P('M96 23Q94 39 48 54Q85 51 96 23M98 42Q83 59 53 67Q88 60 98 42',deep,.57)
        +band('M97 31Q82 43 60 46Q73 46 83 43Q71 51 55 54Q89 52 97 31',.81)
        +L('M94 26Q74 42 59 41M97 39Q84 54 62 57',high,1.6)
        +shine('M67 46L74 44M80 42L85 39'));
      front=crown+pair(i===2?
        twist(26,62,5,.68,10,false)+twist(38,60,2.5,.75,12,true)+twist(51,62,1,.8,13,false):
        twist(45,64,2,1.34,7,true));
    }
    if(i===4){
      // Rizos abiertos hasta la mandíbula. La raya queda a la izquierda de quien lleva el corte.
      back=P('M122 22Q91 7 59 26C32 29 24 48 30 67C8 80 37 98 21 117Q15 138 55 146L143 147Q186 132 175 108Q168 93 178 80Q180 61 168 52Q157 18 122 22Z',nape);
      const wave=(x,y,r,k)=>at(
        P('M14-24C-6-21-19-9-6 7Q5 23-10 27Q17 28 7 7C-6-9 12-10 14-24Z',hair)
        +P('M10-20Q-11-9 0 6Q10 19-4 24Q7 19-4 5Q-14-11 10-20Z',strand,.74)
        +thread('M8-14Q-2-3 5 5Q16 22-4 26')
        +shine('M-5-7Q-4-10-1-12M3 11L4 15'),x,y,r,k);
      front=P('M122 20C94 5 76 24 61 24Q28 26 34 57Q31 75 44 87L53 72Q103 72 122 44Q128 61 146 67L153 85Q169 67 161 46Q148 11 122 20',hair)
        +P('M122 31Q102 51 84 54C50 59 25 43 26 78Q30 63 48 68Q97 80 122 40Z',nape)
        +band('M118 24C97 8 80 40 56 34Q47 31 39 44Q52 36 66 40C88 44 95 18 118 24M118 33Q94 59 54 50C37 47 28 57 29 71Q36 49 69 60Q107 64 118 33')
        +thread('M109 27Q87 47 57 45Q45 44 38 51M124 31Q133 50 150 56')
        +shine('M48 38L55 36M80 34L88 30M80 55Q89 55 98 49M129 29L135 34')
        +wave(31,83,4,.83)+wave(42,109,-20,.93)+wave(33,119,20,.75)
        +wave(158,75,-19,1)+wave(166,109,-6,1.08)+wave(153,115,8,.95)
        +P('M122 20Q148 7 166 48Q182 61 171 78Q171 65 153 60Q127 56 122 32Z',hair)
        +band('M127 23Q145 21 153 45Q140 30 127 23M133 38Q141 56 166 55Q144 52 133 38')
        +L('M122 21Q119 28 122 41',deep,1.8)
        +P('M45 107Q30 122 42 134Q55 142 68 135Q50 138 49 126Q45 115 52 106Z',nape)
        +L('M44 118Q40 129 51 134',high,2);
    }
    if(i===5){
      back=pair(P('M98 22Q22 19 34 78C22 96 49 120 23 125Q30 132 39 127Q37 143 25 146Q41 155 56 144Q55 156 41 162Q55 165 66 154Q83 154 90 129Z',nape)
        +P('M39 87Q46 105 35 118Q54 111 39 87M54 120Q56 146 32 148Q60 151 54 120M66 138Q66 155 50 159Q65 158 66 138',strand,.85)
        +shine('M43 102L41 109M44 144L50 138M56 155L60 151'));
      front=P('M44 89Q24 77 36 58Q27 46 41 38Q52 12 70 21Q88 5 103 17Q119 8 130 23Q152 18 154 36Q172 41 164 61Q173 77 154 89L145 61Q140 68 128 65Q139 62 133 55Q120 70 96 65Q107 62 109 55Q83 72 65 62Q51 57 52 74Z',hair)
        +P('M58 50Q81 58 99 37Q83 64 58 50M105 23Q118 40 98 49Q114 35 105 23M130 28Q137 50 157 45Q136 55 130 28M116 36Q127 54 106 62Q134 55 116 36',dark)
        +band('M44 40C51 19 70 39 86 23Q75 43 60 35Q51 32 44 40M52 48Q67 54 77 47Q60 60 52 48M84 38Q95 18 109 27Q99 26 84 38M95 53Q115 50 115 28Q122 51 95 53M128 25Q130 44 149 42Q137 49 128 25')
        +thread('M40 43Q48 37 56 42Q68 46 78 40M103 32Q97 46 78 51M127 41Q129 50 121 56M141 52Q150 57 159 50')
        +shine('M52 31Q55 30 61 32M68 33L73 32M95 28L100 26M108 45L111 41M138 40L143 42')
        +pair(P('M45 52Q20 61 27 83L34 77Q35 93 49 99Q38 90 48 73L56 61Z',hair)
          +band('M45 58Q27 66 32 76Q34 66 45 58M45 70Q33 78 42 90Q38 77 45 70')
          +shine('M33 68L36 64'));
    }
    if(i===6){
      const fade=grad('fade',[[0,deep],[29,base],[70,base,.54],[100,dark,.15]],'x1="0%" y1="0%" x2="0%" y2="100%"');
      front=pair(P('M45 91Q36 56 53 39L73 54Q50 73 49 93Z',fade)
        +L('M47 70L50 66M47 77L48 75M52 69L54 66M45 71L45 74M48 83L48 81',dark,1,.36))
        +P('M42 61Q37 38 57 30L50 31Q71 13 93 18L90 13Q106 13 120 21Q145 19 154 42L160 40L157 60L149 57L144 67L136 60L137 67L122 70L117 61L116 70Q99 73 84 70L81 62L79 70L61 68L60 60L54 64L51 58Z',hair)
        +P('M58 58Q60 38 82 25Q64 39 65 66M82 34L80 60L87 69M98 35L93 69L98 68M112 30L122 67L127 61M125 34L145 58L138 57',dark)
        +band('M51 53Q55 31 85 25Q65 32 51 53M74 56Q75 34 91 23Q80 41 74 56M100 26Q102 42 105 62Q107 40 100 26M114 28Q130 36 137 52Q119 36 114 28')
        +thread('M90 30L85 59M97 29L96 55M108 28L114 61M126 30L144 50M49 48L59 38')
        +shine('M56 44L61 39M77 46L80 39M102 42L103 47M124 38L128 42');
    }
    if(i===7){
      back=P('M91 36Q117-9 149 19C187 37 178 111 188 161L136 207Q131 83 105 46Z',nape)
        +P('M121 12Q161 9 173 58Q148 20 121 12',high)
        +L('M107 25Q124 30 126 43',deep,8)
        +L('M111 14Q135 16 141 42',deep,7)
        +L('M111 13Q135 15 141 41','#965251',5)
        +L('M117 14Q125 15 130 20','#f9b9ae',1.6);
      front=P('M145 27C178 45 169 107 164 126Q160 156 182 193L139 209C127 164 150 106 146 83Z',hair)
        +band('M155 47C176 79 142 145 161 192C129 145 172 88 155 47M162 58Q183 118 169 154Q178 88 162 58')
        +thread('M160 75C168 120 137 141 153 190M166 64Q175 107 168 131')
        +shine('M160 67L161 81M152 137L152 148')
        +P('M44 95Q30 49 63 29Q79 19 100 21Q143 16 156 54Q164 76 154 95L146 69Q126 53 100 49Q72 51 54 69Z',hair)
        +pair(P('M95 23Q62 32 48 74Q71 41 95 23M98 32L78 51Q89 46 98 32',dark)
          +band('M88 25Q55 31 45 67Q64 37 88 25M97 27Q85 38 73 56Q88 44 97 27')
          +thread('M98 22Q71 31 53 64M98 39L91 48M76 28Q55 39 51 51')
          +shine('M55 49L62 42M67 39L71 36M85 42L88 38')
          +P('M60 59C42 69 60 98 48 124Q55 99 48 83Q44 65 60 59Z',hair));
    }
    if(i===9){
      back=P('M100 19Q28 12 29 73C9 102 37 124 22 143Q17 157 56 189H144Q183 157 178 143C163 124 191 102 171 73Q172 12 100 19Z',nape);
      front=pair(P('M100 22Q72 7 46 36C31 51 24 67 35 91C52 119 11 126 32 153Q48 170 36 178Q45 178 49 170Q67 186 57 194Q78 186 72 166C64 144 47 152 58 118Q62 105 54 90C40 61 87 70 100 42Z',hair)
        +P('M98 38Q89 63 64 66Q45 72 53 93Q39 70 66 61Q88 55 98 38M47 111Q56 127 42 140Q48 123 47 111M51 144Q70 156 66 177Q63 161 51 144',dark)
        +band('M96 26Q41 31 37 71Q54 35 96 26M92 34C74 60 43 47 41 79Q38 56 62 49Q77 46 92 34M39 92Q55 115 30 137Q43 120 39 92M46 125Q29 143 46 156Q35 144 46 125M51 140Q52 151 67 161Q54 156 51 140M51 151Q55 165 63 169Q57 162 51 151')
        +thread('M92 25Q55 26 43 51M95 29Q78 43 58 46Q30 54 39 87M52 95Q63 110 48 134Q42 145 53 152M37 139Q31 148 43 158Q48 162 44 169')
        +shine('M47 50L54 43M59 40L64 37M69 50L76 47M42 100L43 106M40 137L40 144M56 151L61 156'))
        +central(41);
    }
    return {back,front:'<defs>'+defs+'</defs>'+front};
  };
})();
