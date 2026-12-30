;(() => {
  "use strict";
  window.avatarLabels = [
    ["Gato", "Perro", "Conejo", "Zorro", "Panda", "Búho", "Rana", "Ajolote",
     "León", "Koala", "Tigre", "Ratón", "Pingüino", "Ciervo", "Pulpo", "Abeja",
     "Unicornio", "Dragón", "Robot", "Marciano", "Cerdito", "Vaca", "Tiburón", "Mapache"],
    ["Sin pelo", "Tupé azul", "Flequillo rosa", "Rizos violeta", "Cresta lima", "Media melena", "Dos moños", "Puntas de fuego"],
    ["Sin gafas", "Redondas", "De sol", "Corazones", "Estrellas", "De aviador", "Píxel", "Visor"],
    ["Sin accesorio", "Pajarita", "Pañuelo", "Auriculares", "Pendientes", "Collar de estrella", "Burbuja de chicle", "Corbata"],
    ["Sin sombrero", "Gorra", "Gorro de lana", "Chistera", "Flor", "Pirata", "Mago", "Corona"],
    ["Sin disfraz", "Astronauta", "Vampiro", "Vaquero", "Ninja", "Sirena", "Explorador", "Capa real"],
    ["Natural", "Guiño", "Risa", "Asombro", "Decisión", "Enamorado", "Dormido", "Brillo"],
    ["Original", "Amanecer", "Nubes", "Burbujas", "Fuego", "Rayos", "Arcoíris", "Supernova"]
  ];
  const ink='#241a40',milk='#fff8e9',white='#fff',gold='#ffd94a',pink='#ff618c',sky='#67eaff';
  const attr=(c,s=ink,w=3)=>' fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"';
  const p=(d,...a)=>'<path d="'+d+'"'+attr(...a)+'/>';
  const e=(x,y,w,h,...a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"'+attr(...a)+'/>';
  const dot=(x,y,r,...a)=>e(x,y,r,r,...a);
  const stroke=(d,c=ink,w=3)=>p(d,'none',c,w);
  const flat=(d,c)=>p(d,c,'none');
  const twin=x=>x+'<g transform="translate(100 0) scale(-1 1)">'+x+'</g>';
  const glint=(x,y)=>dot(x,y,2,white,'none');
  const star=(x,y,r,c,s=ink,w=2)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+p('M0-10 3-3.5 10-3 5 2 6.5 9 0 5.5-6.5 9-5 2-10-3-3-3.5Z',c,s,w)+'</g>';
  const palettes=[
    ['#9de9ed','#ffe0ab','#f39958'],['#ffb0ca','#ffc462','#bd6443'],['#caafff','#fff8fc','#ecd6ff'],['#ffdc77','#ff8539','#dd512f'],
    ['#a1f5c2','#fffdf0','#dbd9f3'],['#ffcea8','#7097f7','#5c62ca'],['#a8cfff','#a2ec5a','#5ec65b'],['#8cf1e8','#ffb8d5','#f784bd'],
    ['#98eee0','#ffcc57','#fa9338'],['#ffb8a5','#afc6db','#7b8aa9'],['#a6ee9a','#ff973d','#f55d34'],['#ffe68f','#ceb9f1','#9777cc'],
    ['#72e1fa','#3a416e','#242543'],['#fee2a1','#d58961','#a95039'],['#a1f7f3','#b583fc','#865de4'],['#c2afee','#ffe15b','#ef9f28'],
    ['#8ddaf9','#fff0ff','#edb1ed'],['#ffcc6d','#4dd9af','#1da18c'],['#ffc3dd','#beebff','#77a9db'],['#675cbe','#baff70','#5cce6a'],
    ['#a371dc','#ffa7c5','#f1729f'],['#8debce','#fffaf0','#ccc3e3'],['#abf7dd','#76bdf6','#4c8ad3'],['#ffa370','#a3acbb','#67739b']
  ];
  const eyes=twin(e(34,53,5,6.6,ink,'none')+glint(32.5,50.7));
  const cheeks=twin(e(24,64,5.5,3.5,'#ff7789','none'));
  const nose=p('M45 62Q50 60 55 62Q56 64 50 68Q44 64 45 62',ink,ink,1.2);
  const snout=twin(e(44,68,10,7,milk,'none'))+nose+stroke('M50 67Q46 74 42 69M50 67Q54 74 58 69',ink,2.4);
  const animals=[
    [twin(p('M16 49 12 15Q12 10 17 12L43 28Z','#ffc580')+flat('M20 35 18 20 34 31Z','#ff8186')),
      twin(flat('M19 48 30 47 17 55M18 57 29 59 19 63','#ee9352'))+flat('M35 25 41 36 45 22 50 38 55 22 59 36 65 25','#ee9352'),
      twin(stroke('M26 65 10 62M27 70 13 74',ink,2.6))+snout],
    [twin(p('M38 31Q25 12 14 29Q0 49 7 63Q12 71 24 61L39 35Z','#9a4a39')+stroke('M17 33Q10 42 11 51','#e98f57',3.3)),
      e(33,48,15,17,'#e68c41','none')+flat('M45 24Q52 39 40 63L60 63Q48 38 55 24',milk),
      p('M44 69Q43 82 50 81Q58 81 56 69',pink,ink,2.5)+snout],
    [twin(p('M26 36Q10 4 25 3Q36 2 43 34Z',milk)+flat('M31 33Q21 8 26 10Q31 10 37 31Z','#ff91b4')),
      '',p('M45 69H55V76Q50 78 45 76Z',white,ink,2)+snout.replace('fill="'+ink+'"','fill="'+pink+'"')],
    [twin(p('M18 52Q10 32 12 10Q28 13 42 28Z','#ff8539')+flat('M17 29 16 16 31 26Z',ink)),
      twin(flat('M17 52Q34 51 50 67L50 83Q19 81 17 52',milk))+flat('M43 23 50 44 57 23','#f96130'),
      snout],
    [twin(dot(25,27,15,ink)+dot(25,26,8,'#57476f','none')),
      twin(p('M22 56Q23 38 37 40C51 42 41 68 29 66Q21 65 22 56Z','#493b60','none')+e(34,53,7.6,9,white,'none')),
      snout],
    [twin(p('M18 43Q18 22 12 14Q30 19 41 30Z','#5d71e2')),
      twin(e(34,52,16.3,18,milk,ink,2.6)+e(34,52,10,11,'#ffdf76','none')+stroke('M22 34 40 39',ink,4)),
      p('M42 63 50 59 58 63 50 74Z',gold,ink,2.5)],
    ['',twin(dot(33,49,14,white,'#74cb4e',2.4)+dot(34,52,10,'#e0ff88','none'))+twin(dot(46,63,1.6,ink,'none')),
      p('M34 67Q50 71 66 67Q50 88 34 67Z',ink,ink,2)+flat('M42 73Q50 70 58 73Q50 79 42 73','#ff7685')],
    [twin(p('M21 66Q4 74 3 62L13 57Q-3 52 4 43L15 46Q3 30 11 28Q21 28 27 47Z','#fc568a')+stroke('M10 50 20 54M13 35 19 44M10 63 18 60','#ffa7c5',2.5)),
      twin(dot(39,37,2.6,'#fa78ad','none')+dot(30,40,1.7,'#fa78ad','none')),
      stroke('M38 66Q49 77 62 66',ink,3.2)]
  ];
  const hair=[
    '',
    p('M21 42Q21 24 36 21Q32 17 27 16Q40 8 54 15Q67 5 79 15Q87 26 69 36Q55 43 38 35Z','#388aff')+stroke('M37 27Q52 34 70 20','#86fbff',5),
    p('M17 46C18 8 82 8 83 46L69 39 65 33 60 40H38L34 32 30 40Z','#ff649c')+stroke('M30 30Q44 20 54 24','#ffb8e3',4),
    p('M16 47Q7 39 18 30Q13 17 29 19Q35 6 46 14Q55 4 66 16Q83 10 83 29Q98 41 83 47L74 39Q65 46 58 37Q50 47 41 37Q28 46 24 38Z','#9860e8')+stroke('M25 29Q27 23 33 26M40 23Q44 19 47 24M57 23Q62 17 68 23','#e4bcff',3.8),
    p('M38 36 31 15 43 22 49 3 56 19 70 9 62 35Q51 41 38 36Z','#baff32')+flat('M43 35 48 23 54 33 59 23 57 36Z','#21cb83'),
    p('M18 61Q7 45 21 27Q32 12 51 18Q82 12 87 49L90 64 78 59Q76 40 63 29Q47 42 26 42Z','#643139')+stroke('M28 34Q47 30 55 24','#c77350',4),
    twin(dot(23,19,13,'#22cabb')+stroke('M16 19Q17 12 23 12','#91fff8',4))+p('M17 41Q21 15 50 18Q79 15 83 41Q61 42 50 28Q39 42 17 41Z','#27dec4')+stroke('M30 30 40 25','#abfff8',4),
    p('M20 41 12 25 31 28 25 11 44 21 52 5 61 24 80 13 76 31 88 28 79 43 64 36 56 43 41 35 34 42Z','#ff6534')+flat('M27 32 40 33 36 23 50 31 53 18 59 33 72 26 68 34 60 39 49 34 36 38Z',gold)
  ];
  const bridge=stroke('M46 51Q50 48 54 51',ink,3.5);
  const lens=twin(stroke('M25 51 30 46','#fff',3.2));
  // Opaque shades display each expression as a reflection in both lenses.
  const lenses = [
    '',
    bridge + twin(dot(33,53,13,'#72faff33',ink,3.6)),
    bridge + twin(p('M17 43H47Q47 65 34 65Q21 65 17 43Z',ink)),
    bridge + twin(p('M33 65C1 44 25 34 33 45C42 34 62 45 33 65Z','#ff3879')),
    bridge + twin(star(33,52,16,gold,ink,1.8)),
    bridge + twin(p('M18 49Q19 40 39 41Q53 42 42 60Q36 69 23 62Q17 59 18 49Z','#282257','#ffd951',3)),
    flat('M12 43H88V52H82V59H76V64H57V59H52V51H48V59H43V64H24V59H18V52H12Z',ink),
    p('M14 43Q50 38 86 43L81 62Q67 67 55 60L50 56 45 60Q33 67 19 62Z','#5021a8')
  ];
  const glasses=[
    '',lens,
    twin(stroke('M24 55 33 47M32 57 39 50',sky,3)),
    twin(stroke('M24 50Q23 45 28 46','#ffbac7',3.5)),
    twin(dot(33,52,4.4,ink,'none')),
    twin(stroke('M23 51 31 45M27 58 40 46','#ab9fff',3.2)),
    twin(flat('M22 48H28V53H33V58H28V53H22ZM31 48H36V53H31Z',white)),
    stroke('M22 49H77',sky,4)+stroke('M28 58H38M61 58H71','#ff71ec',3)
  ].map((glare,i)=>lenses[i]+glare);
  const reflections=lenses.map((lens,i)=>{
    const color=i===4?ink:i===3||i===5?white:sky;
    const arc=stroke('M29 54Q33 47 37 54',color,3.2);
    return ['',arc+dot(67,52,3,color,'none'),twin(arc),
      twin(dot(33,52,4.4,'none',color,2.1)),
      twin(stroke('M29 49 37 52',color,2.8)+dot(33,54,2.3,color,'none')),
      twin(flat('M33 58C20 48 30 44 33 50C36 44 46 48 33 58Z',i===4?'#ef3977':color)),
      twin(stroke('M29 51Q33 58 37 51',color,3.2)),twin(star(33,52,7,color,'none'))];
  });
  const extras=[
    '',
    twin(p('M50 84 32 75Q26 78 29 94L50 89Z','#ff3367')+stroke('M35 85 43 86','#ac214a',2.4))+dot(50,86,6,gold),
    p('M29 77Q49 84 71 77L73 84 51 99 28 85Z','#146de5')+stroke('M37 85 50 92 64 85','#8befff',3),
    stroke('M10 54C6 0 94 0 90 54',ink,7)+stroke('M10 54C6 0 94 0 90 54',sky,3.5)+twin(p('M15 42Q5 41 4 52Q2 68 17 67Q23 64 19 45Z','#5144d8')+stroke('M12 49 13 60',sky,4)),
    twin(dot(19,69,4.6,gold,ink,2.2)+star(19,80,10,gold,ink,2.4)),
    stroke('M25 74Q50 94 75 74',ink,6)+stroke('M25 74Q50 94 75 74','#ffb230',3.3)+star(50,86,13,gold,ink,2.3)+glint(47,84),
    dot(59,73,17,'#ff69c5')+stroke('M49 70Q50 64 58 63','#fff0ff',4.5)+dot(66,81,3,'#ec3898','none'),
    p('M40 79H60L55 86 61 96 50 100 39 96 45 86Z','#9160fa')+stroke('M46 86H54',ink,2.5)+stroke('M45 95 55 90','#e8caff',3)
  ];
  const lilac='#cc93ff',mint='#55f1be',berry='#ef3977',blue='#266ee8';
  const whiskers=twin(stroke('M27 67 11 67M29 71 16 77',ink,2.2));
  const ivoryMuzzle=twin(e(43,68,12,8,milk,'none'));
  const smile=stroke('M41 68Q50 77 59 68',ink,3);
  const horn=twin(p('M29 31Q15 25 21 9Q29 19 40 20Z',gold)+stroke('M25 21 30 17',ink,2));
  const snoutPink=e(50,67,15,10,'#ff77a5',ink,2.6)+twin(e(44,67,2.4,4,ink,'none'));
  const bolts=twin(dot(22,54,2.4,sky,'none'));
  animals.push(
    // León
    [p('M50 5Q63 1 69 14Q86 10 87 30Q100 36 94 52Q103 66 86 73Q83 90 66 85Q50 102 34 85Q16 90 14 73Q-1 67 6 52Q-1 36 13 30Q14 10 31 14Q36 1 50 5Z','#f37e28')+
      twin(dot(26,28,10,gold)+dot(26,29,6,'#b84c29','none')),
      flat('M36 26 44 38 49 30 55 37 63 26Q47 21 36 26','#f09d24')+twin(dot(39,64,1.3,ink,'none')),
      ivoryMuzzle+snout],
    // Koala
    [twin(p('M37 33Q38 11 16 15L18 19Q3 18 2 36L6 35Q2 46 15 51L25 55Z','#afc6db')+
      dot(18,34,11,'#ffd3db','#8197b5',2.6)),twin(stroke('M29 41 36 40',white,3)),
      flat('M32 79Q27 64 50 60Q73 64 68 79Q52 87 32 79',milk)+smile+
      p('M42 63Q42 51 50 51Q58 51 58 63C58 71 42 71 42 63Z',ink)+glint(47,56)],
    // Tigre
    [twin(dot(24,28,14,'#ff8b38')+dot(24,28,9,ink,'none')+dot(24,28,5,milk,'none')),
      twin(flat('M17 49 28 51 19 43M17 56 31 60 18 62M33 26 42 36 40 25',ink))+
      flat('M44 24H56L50 42Z',ink)+twin(stroke('M26 42Q32 37 41 42',milk,4.2)),
      ivoryMuzzle+snout+whiskers],
    // Ratón
    [twin(dot(22,26,19,'#c7adee')+dot(22,26,13,'#ff91ad','none')+stroke('M13 24Q14 18 19 17','#ffd3e6',3)),
      '',p('M45 67H55L56 77H44Z',white,ink,2)+stroke('M50 71V77',ink,1.6)+snout+dot(50,63,5,pink,ink,2)+whiskers],
    // Pingüino
    [flat('M43 32Q46 20 36 14Q48 14 52 21Q61 15 68 20L58 29Z',ink),
      flat('M50 43Q29 23 21 55C12 88 88 88 79 55Q71 23 50 43Z',milk),
      p('M38 66Q50 54 62 66Q50 80 38 66Z','#ffb22e',ink,2.4)+stroke('M40 66Q50 69 60 66',ink,1.6)],
    // Ciervo
    [twin(stroke('M37 31Q25 23 29 6M28 18 19 12M31 24 39 15',ink,8)+
      stroke('M37 31Q25 23 29 6M28 18 19 12M31 24 39 15','#966145',3.4)+
      p('M26 43Q8 44 5 24Q18 19 32 34Z','#bc683c')+flat('M26 40 11 28Q21 27 26 40','#ffb3af')),
      twin(dot(36,36,3,milk,'none')+dot(28,39,2.2,milk,'none')+dot(42,30,1.8,milk,'none')),
      ivoryMuzzle+snout+dot(50,63,5.5,'#e93156',ink,2)+glint(48,61)],
    // Pulpo
    [twin(p('M28 62Q19 79 10 67Q2 63 5 75Q9 84 21 81Q20 95 35 89Q47 99 50 79Z','#9b6ae8')+
       dot(12,75,3,lilac,'none')+stroke('M27 84 32 81',lilac,3)),
      twin(dot(38,34,4,'#dcc4ff','none')+dot(28,39,2,'#dcc4ff','none')),
      e(50,68,11,9,'#ff8ec0',ink,2.6)+e(50,68,5,4,ink,'none')],
    // Abeja
    [twin(e(19,63,16,12,milk)+stroke('M40 32Q43 10 29 10',ink,3.8)+dot(29,10,5,gold)),
      twin(flat('M31 29 41 25 46 38 37 35Z',ink)+flat('M18 45 26 48 20 37Z',ink)),
      stroke('M38 65Q50 81 62 65',ink,3.3)+twin(flat('M19 69 32 76 31 79 23 74Z',ink))],
    // Unicornio
    [twin(p('M20 40 16 12Q33 14 40 29Z','#fff2ff')+flat('M23 32 21 18 33 28Z','#ff77ae')),
      p('M26 40Q30 19 50 20Q72 20 74 40L54 33Q41 46 26 40Z','#ff81ce',ink,2.5)+
      stroke('M31 36Q43 33 49 26',sky,3.7)+p('M42 29 49 4Q50 1 51 4L58 29Q53 35 42 29Z',gold,ink,2.4)+stroke('M45 19 53 15M44 26 55 21','#ed8c46',2.4),
      e(50,69,16,10,'#ffbbe0','none')+twin(dot(44,65,1.6,ink,'none'))+smile],
    // Dragón
    [horn+twin(p('M28 37 7 29 12 41 4 44 16 57Z','#15b19a')+flat('M24 42 13 35 18 48Z','#acf04f')),
      p('M42 25 50 12 58 25 50 39Z','#bcfc50',ink,2.5)+twin(dot(28,38,3,mint,'none')),
      p('M36 67 42 77 46 69M64 67 58 77 54 69',white,ink,2)+
      e(50,65,15,8,'#9bffb5',ink,2.2)+twin(dot(44,64,2,ink,'none'))],
    // Robot
    [stroke('M50 29V11',ink,4)+dot(50,10,6,pink)+glint(49,8)+twin(p('M8 45H19V64H8Q4 54 8 45Z',blue)),
      p('M22 44Q50 38 78 44V61Q50 68 22 61Z','#0870ab',ink,2.2)+
      twin(dot(34,53,9,sky,'none')+dot(31,35,2.4,'#84addb','none'))+bolts,
      stroke('M42 71H58',ink,4.3)+stroke('M44 71H49',sky,1.8)],
    // Marciano
    [twin(stroke('M33 28 23 11',ink,4)+dot(23,11,6,mint)+glint(21,9)+p('M24 44 3 35Q3 56 22 60Z','#83e158')),
      twin(p('M22 41Q43 43 43 61Q25 68 22 41Z',ink,ink,1.6)+glint(28,48))+
      e(50,34,6,6,'#d4ff9a',ink,2)+dot(50,35,3,ink,'none'),
      smile],
    // Cerdito
    [twin(p('M31 36Q21 21 7 39Q1 23 21 15Q37 10 41 26Z','#f572a6')+flat('M17 28 24 19 32 24Z','#ffd1d8')),
      twin(stroke('M27 42Q32 39 38 41','#dd507c',2)),snoutPink],
    // Vaca
    [horn+twin(p('M33 36Q20 20 4 32Q9 51 24 46Z','#fff8ee')+flat('M11 35Q21 32 28 41Q16 44 11 35','#ffa2a9')),
      p('M19 48Q24 28 41 25Q55 34 41 42Q35 55 19 48Z','#453a54','none')+
      p('M80 44Q75 34 60 41Q48 52 59 63Q74 73 81 60Z','#40344f','none')+e(66,53,9,10,white,'none'),
      snoutPink],
    // Tiburón
    [p('M34 28Q47 4 72 4L59 29Z','#66a8ee')+twin(p('M26 56 4 73Q16 79 29 74Z','#66a8ee')),
      flat('M19 66Q50 54 81 66Q75 83 50 82Q25 83 19 66',milk)+twin(stroke('M26 40 40 44',ink,3)),
      p('M32 66Q50 62 68 66Q50 89 32 66Z',ink,ink,2)+flat('M36 67 41 72 44 66 50 73 56 66 59 72 64 67Q50 65 36 67',white)],
    // Mapache
    [twin(p('M18 43Q9 29 20 13Q36 19 39 34Z','#91a3bd')+flat('M20 33 22 19 33 30Z',ink)),
      twin(flat('M17 48Q32 30 48 48L42 61Q26 69 17 54Z',ink)+e(34,53,8,9,milk,'none')+stroke('M25 38 37 36',milk,3.4)),
      ivoryMuzzle+snout]
  );
  const hats=[
    '',
    p('M17 33Q17 9 47 8Q74 7 78 30L68 35 33 31Z','#3765e0')+
      p('M17 31Q39 23 72 30L95 34Q88 42 60 36Q32 37 17 31Z','#49afff')+
      stroke('M48 9Q40 15 42 27','#9edefd',2.4)+star(58,19,7,gold,ink,2.4),
    dot(49,10,8,milk)+p('M21 32Q28 9 50 12Q72 9 79 32Z','#db356c')+
      twin(stroke('M36 17 32 29M44 16 42 27','#ff91af',2.5))+
      p('M18 29Q50 22 82 29L81 38Q50 32 19 38Z','#ff729a')+star(62,31,5,milk),
    p('M30 33 23 7Q50 4 77 7L70 33Z','#413458')+stroke('M34 10 36 27','#8471a4',4)+
      p('M28 22Q50 26 72 22V31H28Z','#ff4c74',ink,2)+e(50,32,39,5,'#443159',ink,2.5),
    p('M74 28Q73 8 91 8Q94 26 74 28Z',mint)+
      Array.from({length:5},(_,i)=>'<g transform="rotate('+(72*i)+' 69 25)">'+e(69,15,7,9,'#ff7aa1',ink,2.2)+'</g>').join('')+
      dot(69,25,7,gold,ink,2)+glint(67,23),
    p('M20 33Q8 31 8 16Q24 23 34 12Q50 1 66 12Q76 23 92 16Q92 31 80 33Q50 28 20 33Z','#332944')+
      stroke('M19 29Q50 23 81 29',gold,3)+p('M45 22Q39 12 50 12Q61 12 55 22L54 25H46Z',milk,'none')+
      twin(dot(47,18,1.8,ink,'none')),
    p('M24 33 47 6Q52 0 64 6L58 10 74 30Z','#6143d6')+e(49,32,38,5,'#9672fd')+
      star(46,19,8,gold)+star(58,23,4,milk,'none')+star(65,7,6,gold),
    p('M22 32 16 10 37 21 50 4 63 21 84 10 78 32Q50 38 22 32Z','#ffbe22')+
      stroke('M24 30Q50 33 76 30','#fff19d',3)+p('M44 22 50 14 56 22 50 29Z',pink,ink,2)+
      twin(dot(17,11,4,gold,ink,2))+dot(50,6,4,gold,ink,2.4)
  ];
  // Each outfit has a silhouette behind the head and a collar in front.
  const outfits=[
    ['',''],
    [e(50,48,44,43,'#c7ebff',ink,3.8)+e(50,48,39,38,'#76bef5',ink,2.2)+
       twin(p('M12 37H7Q0 50 7 64H14Z',milk)+stroke('M8 46V56',blue,3.4)),
      p('M20 75Q50 90 80 75L83 85Q50 107 17 85Z',milk)+stroke('M28 84Q49 93 72 84',blue,3)+dot(68,86,3,pink,ink,1.8)],
    [twin(p('M50 80 2 50 12 72 4 85 34 96 50 87Z','#4a2a65')+flat('M13 63 46 78 30 88 17 73Z',berry)),
      twin(p('M50 84 14 65 26 90 47 94Z','#bd1e52'))+p('M43 85 50 80 57 85 50 96Z','#ff4e7a',gold,2.5)],
    [p('M11 80Q50 47 89 80L75 94Q50 102 25 94Z','#a9552f'),
      twin(p('M40 82 21 72 12 84 26 85 24 92 45 97Z','#be7737')+stroke('M19 82 26 77 38 84','#ffe7ad',2.5))+
      star(63,87,9,gold)],
    [twin(stroke('M20 87 83 21',ink,6)+stroke('M76 28 84 20','#d2d7f0',2)+stroke('M71 23 81 33',gold,3.4))+
      p('M18 84Q27 67 50 66Q73 67 82 84Q50 105 18 84Z',ink),
      p('M21 76Q50 84 79 76L74 90Q50 99 26 90Z','#46308d')+stroke('M27 81Q49 88 72 81',berry,4)],
    [twin(p('M40 83Q11 86 5 57Q23 58 26 70L27 57Q39 65 40 83Z','#5ee5dc')+
       stroke('M17 68 29 81','#2382b6',2.4)),
      twin(p('M49 85Q32 72 25 78Q11 91 47 94Z','#39c3c4')+stroke('M28 85 38 89M35 83 42 89','#aafffd',2.6))+
      star(50,88,10,'#fb8ac9')],
    [twin(p('M27 58Q6 58 9 80Q17 89 28 88Z','#6e8138')+stroke('M14 72H23',gold,4)),
      twin(p('M28 75 13 83 24 90 46 96 48 84Z','#de9c49')+p('M26 73 39 82 35 92 20 78Z','#7f9652',ink,2))+
      dot(50,88,8,gold,ink,2)+p('M47 87 54 83 52 90 46 93Z',berry,ink,1.5)],
    [p('M25 51Q16 68 6 81Q50 112 94 81Q84 68 75 51Z','#ac1151')+
      twin(stroke('M13 82 24 68M21 88 33 72','#ff5979',4)),
      stroke('M18 73Q50 94 82 73',ink,11)+stroke('M18 73Q50 94 82 73',milk,7)+
      twin(dot(29,79,1.5,ink,'none')+dot(37,82,1.5,ink,'none'))+
      p('M41 84 50 78 59 84 50 96Z','#b244ea',gold,3)]
  ];
  const eye=e(34,53,5,6.6,ink,'none')+glint(32.5,50.7);
  const happy=stroke('M28 55Q34 43 40 55',ink,3.8);
  const looks=[
    eyes,
    happy+'<g transform="translate(100 0) scale(-1 1)">'+eye+'</g>',
    twin(happy),
    twin(dot(34,52,9,white,ink,2)+dot(34,52,4,ink,'none')+glint(33,50)),
    twin(eye+stroke('M26 43 41 47',ink,3.4)),
    twin(p('M34 62C11 46 30 39 34 48C38 39 57 46 34 62Z','#ff3471',ink,2.4)+glint(29,49)),
    twin(stroke('M26 51Q34 60 42 51M29 54 27 57M35 55 34 59',ink,3.2)),
    twin(dot(34,53,9,ink,'none')+star(34,53,8,gold,'none')+glint(32,50))
  ];
  const bgColors=[null,'#fe8c83','#66c2ff','#3edac4','#ff7433','#5a43cb','#f376ae','#291a5e'];
  const rays=(n,c,r=49)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+(360*i/n)+' 50 50)">'+flat('M50 50 '+(50-r/9)+' '+(51-r)+' '+(50+r/9)+' '+(51-r)+'Z',c)+'</g>').join('');
  const bgs=[
    twin(dot(14,32,3,'#ffffffaa','none')+dot(27,86,4,'#ffffff99','none')),
    rays(15,'#ffb35a')+dot(50,50,43,'#ffde68','none')+flat('M15 83H85Q50 113 15 83','#ee4584'),
    twin(dot(18,37,13,white,'none')+dot(28,26,10,white,'none')+dot(12,40,9,white,'none')+
      dot(30,81,12,white,'none')+dot(21,80,9,white,'none'))+star(54,13,6,milk,'none'),
    twin(dot(10,48,7,'#98ffee',white,1.6)+dot(26,22,10,'#67fbda',white,1.8)+glint(22,18)+
      dot(18,71,7,'#9bfff2',white,1.8)+dot(43,11,3,white,'none')+dot(37,90,6,mint,white,1.5)),
    twin(flat('M50 98Q20 95 8 72Q23 80 6 39L22 51 24 17 42 41 50 8Z','#ffcf33')+
      flat('M50 97Q17 92 19 68L29 78 22 38 40 62 50 39Z','#fff388')),
    rays(12,'#b783ff')+twin(p('M12 32 24 43 11 47 21 65 2 43 13 41Z',gold,ink,1.5)),
    [berry,'#ff9b37',gold,mint,sky,'#9659ff'].map((c,i)=>dot(50,50,50-5*i,c,'none')).join(''),
    rays(15,'#775ce0')+star(50,49,44,'#e28aff','none')+
      twin(star(14,33,8,gold,'none')+star(24,77,9,white,'none')+star(39,12,6,white,'none')+
      dot(10,58,2,gold,'none')+dot(40,91,3,gold,'none'))
  ];
  const css = `
  .pqav-figure,.pqav-effects { transform-box:view-box;transform-origin:50% 65%; }
  .pqav-eyes { transform-box:view-box;transform-origin:50% 53%; }
  @keyframes pqav-float{0%,100%{transform:translateY(.25px)}50%{transform:translateY(-1.5px) rotate(1.7deg)}}
  @keyframes pqav-blink{0%,41%,46%,100%{transform:scaleY(1)}44%{transform:scaleY(.08)}}
  @keyframes pqav-hop{0%{transform:translateY(12px) scale(.5);opacity:.2}56%{transform:translateY(-2px) rotate(-6deg) scale(1.04)}76%{transform:translateY(1px) scale(.99)}100%{transform:translateY(0)}}
  @keyframes pqav-bounce{0%,100%{transform:none}20%{transform:translateY(2px) scale(1.025,.94)}54%{transform:translateY(-4px) rotate(-6deg)}78%{transform:rotate(3deg)}}
  @keyframes pqav-shake{0%,100%{transform:none}22%,65%{transform:rotate(5deg)}42%,86%{transform:rotate(-5deg)}}
  @keyframes pqav-glow{0%,100%{opacity:.55;transform:scale(.88)}60%{opacity:1;transform:scale(1.03)}}
  @media (prefers-reduced-motion:no-preference) {
    .pqav-idle .pqav-figure{animation:pqav-float 3.8s ease-in-out infinite}
    .pqav-idle .pqav-eyes{animation:pqav-blink 5s ease-in-out infinite}
    .pqav-enter .pqav-figure{animation:pqav-hop .5s ease-out both}
    .pqav-hit .pqav-figure{animation:pqav-bounce .65s ease-in-out}
    .pqav-miss .pqav-figure{animation:pqav-shake .58s ease-in-out}
    .pqav-win .pqav-figure{animation:pqav-bounce 1.8s ease-in-out infinite}
    .pqav-hit .pqav-effects,.pqav-win .pqav-effects{animation:pqav-glow 1.2s ease-in-out infinite}
  }`;
  if(typeof document!=='undefined'&&document.head&&!document.getElementById('pique-avatar-styles')){
    const sheet=document.createElement('style');sheet.id='pique-avatar-styles';sheet.textContent=css;document.head.appendChild(sheet);
  }
  const cheers=twin(star(10,32,8,gold,ink,2.2)+star(23,82,6,white,ink,2.2));
  const sweat=p('M81 22Q95 37 81 39Q68 37 81 22Z',sky,ink,2.4)+glint(78,34);
  const modes=['still','idle','enter','hit','miss','win'];
  window.avatarHTML=(look,mood='idle')=>{
    if(!Array.isArray(look)){
      const n=typeof look==='number'||typeof look==='string'?Number(look)&4095:0;look=[n&7,(n>>3)&7,(n>>6)&7,(n>>9)&7];
    }
    const [b,h,g,a,t,d,f,k]=window.avatarLabels.map((list,i)=>Number.isInteger(look[i])&&look[i]>=0&&look[i]<list.length?look[i]:0);
    if(!modes.includes(mood))mood='idle';
    const [bg,fur,shade]=palettes[b],[ears,marks,mouth]=animals[b], [suit,collar]=outfits[d];
    const expression=mood==='hit'?2:mood==='miss'?3:mood==='win'?7:f;
    // Leave room for tall hats, long ears and the skirt of capes.
    const extraRoom=t||d||a||[2,8,11,13,16,19,21,22].includes(b);
    const scale=extraRoom?'.94':'.98';
    const offset=extraRoom?'3':'1';
    const face=p('M16 56Q16 22 50 22Q84 22 84 56Q85 83 50 84Q15 83 16 56Z',shade,ink,3.4)+
      flat('M18 53Q20 24 50 24Q80 24 82 53Q81 78 50 79Q19 78 18 53Z',fur);
    const shades=g>1&&expression?lenses[g]+reflections[g][expression]:glasses[g];
    const headwear=h&&t&&t!==4?'<g transform="translate(6 -1) scale(.88)">'+hats[t]+'</g>':hats[t];
    const reaction=mood==='hit'||mood==='win'?cheers:mood==='miss'?sweat:'';
    return '<svg class="pqav-icon pqav-'+mood+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">'+
      dot(50,50,50,bgColors[k]||bg,'none')+bgs[k]+
      '<g transform="translate('+offset+' '+offset+') scale('+scale+')"><g class="pqav-figure">'+suit+ears+face+marks+cheeks+
      '<g class="pqav-eyes">'+looks[expression]+'</g>'+mouth+collar+hair[h]+headwear+shades+extras[a]+
      '</g></g>'+(reaction?'<g class="pqav-effects">'+reaction+'</g>':'')+'</svg>';
  };
})();
