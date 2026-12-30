/* PIQUE · Figuras del concurso. Solo dibujos locales, sin red ni identificadores compartidos. */
;(()=>{
'use strict';
const navy='#181535',black='#0c0b27',snow='#fff8e6',mint='#63f4cd',lime='#d6ff62',sun='#ffce62',pink='#ff8ba6',blue='#89d6ff',mauve='#c7adff',clear='none';
const colors=[mint,pink,sun,blue];
const attr=(fill,stroke,w)=>' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"';
const box=(x,y,w,h,r,c,s=clear,k=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+attr(c,s,k)+'/>';
const circ=(x,y,r,c,s=clear,k=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+attr(c,s,k)+'/>';
const path=(d,c,s=clear,k=0)=>'<path d="'+d+'"'+attr(c,s,k)+'/>';
const line=(d,s=snow,k=4)=>path(d,clear,s,k);
const text=(x,y,t,size=28,c=snow,font='system-ui, sans-serif')=>'<text x="'+x+'" y="'+(y+.345*size)+'" font-size="'+size+'" fill="'+c+'" font-family="'+font+'" font-weight="850" text-anchor="middle" stroke="none">'+t+'</text>';
const at=(x,y,content,a=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+content+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tile=(x,y,w,h,c=snow,r=12)=>box(x,y+4,w,h,r,black)+box(x,y,w,h,r,c,black,2)+line('M'+(x+r)+' '+(y+4)+'h'+(w-r*2),'#ffffff70',2);
const num=(x,y,i)=>circ(x,y,16,navy,snow,2)+text(x,y,i,22);
const arrow=(x,y,a=0,c=snow,s=1)=>at(x,y,line('M-16 0H15M3-12L15 0 3 12',c,6),a,s);
const icons={
 star:path('M0-21L6-7 21-6 10 5 13 20 0 12-13 20-10 5-21-6-6-7Z',sun,navy,2.4),
 heart:path('M0 19L-16 4C-32-14-10-25 0-13C10-25 32-14 16 4Z',pink,navy,2.4),
 bolt:path('M-2-21H13L4-5H17L-8 22-4 5H-17Z',lime,navy,2.4),
 note:line('M-9 9V-13L13-17V6M-9-6L13-10',navy,5)+circ(-14,10,7,navy)+circ(8,6,7,navy),
 moon:path('M9-20C-23-21-29 17-2 20Q11 22 20 10C-2 14-9-10 9-20Z',mauve,navy,2.4),
 gem:path('M-21-5L-11-16H11L21-5 0 18Z',blue,navy,2.2)+line('M-20-5H20M0-15L-7-5 0 16 7-5Z',navy,1.9),
 dot:circ(0,0,14,mint,navy,3),sq:box(-14,-14,28,28,2,mauve,navy,3)
};
const icon=(x,y,name,s=1)=>at(x,y,icons[name],0,s);
const pulse=s=>'<g class="pqv-shine">'+s+'</g>';
const marks=(x,y,c)=>pulse(at(x,y,line('M0-9V9M-9 0H9',c,3)+circ(11,-12,2.7,c)));
const mono='ui-monospace, monospace';
const data=Object.create(null);
const scene=(key,alt,fn)=>{data[key]={alt,fn}};
scene('v01','Cuatro patines. Uno, estrella y ruedas lisas. Dos, rayo y ruedas a rayas. Tres, estrella y ruedas a rayas. Cuatro, rayo y ruedas lisas.',()=>repeat(4,i=>{
 const wheel=x=>circ(x,31,12,snow,black,3)+(i===1||i===2?line('M'+(x-8)+' 35l12-12M'+(x-4)+' 39l12-12',navy,3.8):circ(x,31,4,navy));
 return at(69+121*i,58,wheel(-28)+wheel(24)+line('M-38 19H31L41 28',snow,5)+
 path('M-42-42H4L8-15Q12-7 34-4Q50-2 49 14H-42Z',colors[i],black,3)+box(-46,-46,53,13,5,snow,black,2.5)+
 line('M-41 11H47M1-23H9M4-15H12M9-8H17M17-3H25',navy,3)+icon(-21,-12,i%2?'bolt':'star',.72)+num(0,67,i+1));
}));
const ticket=(x,y,w,h,c,letter,price,tilt)=>at(x,y,tile(-w/2,-h/2,w,h,c,9)+repeat(7,j=>circ((j-3)*w/9,7,1.9,navy))+circ(-w/2,7,7,navy)+circ(w/2,7,7,navy)+text(0,-23,letter,42,navy)+text(0,29,price,26,navy),tilt);
scene('v02','Entradas. G por 5 euros. L por 2 euros. O por 8 euros. A por 4 euros.',()=>['G','L','O','A'].map((v,i)=>ticket(73+118*i,73,88,111,colors[i],v,[5,2,8,4][i]+' €',[-7,6,-5,7][i])).join(''));
scene('v03','Tres grupos. Estrella, nota, corazón. Estrella, interrogación, corazón. Estrella, nota, corazón.',()=>repeat(3,i=>at(88+i*162,74,tile(-76,-39,152,78,i===1?blue:snow)+icon(-49,0,'star')+(i===1?text(0,0,'?',44,navy):icon(0,0,'note'))+icon(49,0,'heart'))));
scene('v04','Una hoja cuadrada se dobla por la mitad de izquierda a derecha y luego de arriba abajo. Se hace una sola perforación en el centro del último cuadrado doblado.',()=>{
 const fold=(x,y,w,h)=>box(x,y+4,w,h,4,'#598785',snow,2)+box(x-2,y,w,h,4,mint,snow,2);
 const swoop=line('M-32 0Q0-34 32 0M18 0H32V-14',navy,4);
 return fold(25,18,111,111)+at(79,20,repeat(9,i=>line('M0 '+i*12+'v6',navy,3)))+at(80,77,swoop)+arrow(177,75)+
 fold(223,18,56,111)+at(223,74,repeat(5,i=>line('M'+(i*11)+' 0h5',navy,3)))+at(262,74,swoop,90)+arrow(328,75)+
 repeat(4,i=>box(394-i*2,53-i*3,56,56,4,mint,navy,2))+circ(415,72,8,navy,snow,2)+marks(459,38,sun);
});
scene('v05','Tablero de cinco columnas y tres filas. Estrella en fila 1, columna 4. Punto blanco en fila 2, columna 2. Rayo en fila 2, columna 4. Corazón en fila 3, columna 3. Gema en fila 3, columna 4. Flechas arriba, derecha, derecha, abajo y abajo.',()=>{
 const cells={3:'star',8:'bolt',12:'heart',13:'gem'};
 return repeat(15,i=>at(43+i%5*44,30+45*Math.floor(i/5),box(-20,-20,40,40,7,'#363464','#7475aa',1.8)+(i===6?circ(0,0,12,snow):cells[i]?icon(0,0,cells[i],.8):'')))+
 repeat(5,i=>arrow(274+46*i,75,[-90,0,0,90,90][i],lime));
});
scene('v06','Rayo 2, Osos 1. Mar 0, Rayo 3. Rayo 1, León 1.',()=>[['Rayo','2 – 1','Osos'],['Mar','0 – 3','Rayo'],['Rayo','1 – 1','León']].map(([a,b,c],i)=>at(250,28+i*46,box(-197,-20,394,40,8,'#323258')+text(-126,0,a,26,a==='Rayo'?lime:snow)+text(126,0,c,26,c==='Rayo'?lime:snow)+box(-56,-20,112,40,7,snow)+text(0,0,b,26,navy,mono))).join(''));
scene('v07','Fichas cuadradas. Orden en cada ficha, arriba izquierda, arriba derecha, abajo izquierda y abajo derecha. Modelo, estrella, cuadrado, círculo y hueco. Ficha 1, círculo, estrella, hueco y cuadrado. Ficha 2, hueco, círculo, cuadrado y estrella. Ficha 3, cuadrado, estrella, hueco y círculo. Ficha 4, hueco, cuadrado, círculo y estrella.',()=>{
 const piece=(x,y,seq,c)=>at(x,y,tile(-39,-39,78,78,c,9)+repeat(4,i=>seq[i]?at(i%2?18:-18,i<2?-18:18,icons[seq[i]],x===52?0:180,.74):''));
 return piece(52,70,['star','sq','dot',null],blue)+line('M106 13V137','#696690',3)+
 [['dot','star',null,'sq'],[null,'dot','sq','star'],['sq','star',null,'dot'],[null,'sq','dot','star']].map((s,i)=>piece(162+i*93,55,s,snow)+num(162+i*93,124,i+1)).join('');
});
const pass=at(0,0,tile(-32,-20,64,40,sun,6)+icon(-7,0,'star',.68)+repeat(4,i=>line('M17 '+(i*9-16)+'v4',navy,2.5)),-10);
const corn=repeat(7,i=>circ((i%4-1.6)*11+(i<4?0:6),i<4?-13:-23,9,i%2?snow:sun))+
 path('M-24-11H24L19 27H-19Z',pink,black,2)+line('M-14-8L-11 24M0-8V24M14-8L11 24',snow,6);
scene('v08','Dos entradas iguales suman 10 euros. Una entrada y una caja de palomitas suman 12 euros.',()=>repeat(2,i=>at(250,39+72*i,at(-132,0,pass)+text(-63,0,'+',35)+at(4,0,i?corn:pass)+text(69,0,'=',35)+text(145,0,(10+i*2)+' €',31,lime))));
scene('v09','Códigos separados. 7 K 2 R. 7 K 2 P. 7 R 2 K. 7 K 2 R. 2 K 7 R.',()=>['7K2R','7K2P','7R2K','7K2R','2K7R'].map((s,i)=>at(58+i*96,75,tile(-45,-31,90,62,snow,9)+text(0,0,s,30,navy,mono)+line('M-25 19H25',navy,2))).join(''));
scene('v10','Cuatro estuches con ocho huecos cada uno. El primero tiene cuatro discos. El segundo, seis. El tercero, siete. El cuarto, cinco.',()=>repeat(4,i=>at(69+121*i,56,tile(-55,-35,110,70,i%2?mauve:blue,10)+repeat(8,j=>{
 const x=(j%4-1.5)*25,y=j<4?-15:15;
 return j<[4,6,7,5][i]?circ(x,y,11,black)+circ(x,y,5,sun)+circ(x,y,2,black):circ(x,y,10,'#ffffff95',navy,1.5);
})+num(0,66,i+1))));
scene('v11','Reloj con manecilla larga en el nueve y manecilla corta casi en el doce. Cartel con un descanso de 35 minutos.',()=>at(122,75,circ(0,0,67,blue,black,3)+circ(0,0,59,snow,navy,2)+repeat(12,i=>at(0,0,line('M0-51V-45',navy,3),i*30))+line('M-42 0H0',navy,5)+at(0,0,line('M0 0V-29','#b42e4c',8),-7.5)+circ(0,0,5,navy))+arrow(235,75)+tile(289,41,173,68,lime)+text(375,74,'+35 min',32,navy));
const bike=(x,y,no,c)=>at(x,y,[-29,29].map(d=>circ(d,20,19,black,snow,3)+circ(d,20,4,snow)).join('')+line('M-29 20L-12-10 3 20H-29M3 20L21-11-12-10M29 20L17-21H28M-12-10L-17-20M-26-20H-10',c,5)+circ(0,-25,19,c,black,2)+text(0,-25,no,26,navy));
scene('v12','Tres bicis avanzan hacia la meta situada a la derecha. De izquierda a derecha, dorsal 7, dorsal 5 y dorsal 2.',()=>bike(68,86,7,mint)+bike(207,86,5,pink)+bike(344,86,2,sun)+
 repeat(16,i=>box(441+i%2*14,19+14*Math.floor(i/2),14,14,0,(i+Math.floor(i/2))%2?snow:black))+arrow(117,23,0,lime,.78)+arrow(256,23,0,lime,.78)+arrow(394,23,0,lime,.78));
scene('v13','Fichas de dominó. Uno y seis. Tres y cuatro. Cinco y dos. Cuatro e interrogación.',()=>{
 const spots=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 const face=(v,y)=>v?spots[v].map(i=>circ((i%3-1)*16,y+(Math.floor(i/3)-1)*16,5.7,navy)).join(''):text(0,y,'?',38,navy);
 return [[1,6],[3,4],[5,2],[4,0]].map(([u,v],i)=>at(71+i*119,72,tile(-32,-63,64,126,i===3?lime:snow,9)+line('M-25 0H25',navy,2)+face(u,-31)+face(v,31))).join('');
});
scene('v14','Cuatro pegatinas sobre papel. La del rayo corta el borde de la luna. El borde del corazón oculta parte de la pegatina de la estrella. La luna se ve entera en la zona donde se cruza con el corazón.',()=>['star','heart','moon','bolt'].map((name,i)=>at(105+i*95,i%2?84:66,circ(0,4,62,black)+circ(0,0,60,[blue,mint,sun,mauve][i],snow,5)+at(0,0,icons[name],[-18,9,-14,12][i],1.42))).join(''));
scene('v15','Tres flechas diagonales. La primera apunta arriba a la derecha, la segunda abajo a la derecha y la tercera abajo a la izquierda. Falta la cuarta.',()=>repeat(4,i=>at(70+120*i,75,circ(0,4,44,black)+circ(0,0,44,i===3?lime:snow,navy,3)+(i===3?text(0,0,'?',45,navy):arrow(0,0,-45+i*90,navy,1.74)))));
scene('v16','Lee cada fila por separado, de izquierda a derecha. Fila superior. 8, 2, 8, 8, 2, 2, 8, 2, 8, 8. Fila inferior. 2, 8, 2, 2, 8, 8, 8, 2, 2, 8.',()=>['8288228288','2822888228'].map((row,j)=>repeat(10,i=>at(47+i*45,46+j*55,box(-19,-22,38,44,5,'#3b3965')+text(0,0,row[i],33,snow,mono)))).join(''));
scene('v17','Fila A, libres los asientos 1, 2, 4 y 7. Fila B, libres 2, 4, 5 y 8. Fila C, libres 3, 5, 6 y 7. Fila D, libres 1, 3, 6 y 7.',()=>[[1,2,4,7],[2,4,5,8],[3,5,6,7],[1,3,6,7]].map((free,j)=>at(0,24+j*34,text(55,0,'ABCD'[j],23)+repeat(8,i=>{
 const open=free.includes(i+1);
 return at(110+48*i,0,box(-15,-13,30,22,6,open?lime:'#5b537c',open?clear:'#9082ac',1.5)+line('M-18 2V12H18V2',open?mint:'#9082ac',4)+(open?circ(0,-2,5,navy):''));
}))).join(''));
scene('v18','Del inicio a la meta hay dos recorridos. Por arriba, un tramo de siete minutos y otro de cuatro. Por abajo, un tramo de tres minutos y otro de seis.',()=>{
 const tag=(x,y,n)=>box(x-51,y-17,102,34,10,snow,black,2)+text(x,y,n+' min',23,navy);
 return line('M46 75L92 31H413L454 75',mint,9)+line('M46 75L92 117H413L454 75',pink,9)+
 circ(46,75,25,navy,snow,3)+arrow(46,75,0,snow,.8)+circ(454,75,25,navy,snow,3)+icon(454,75,'star',.81)+
 [31,117].map(y=>circ(250,y,10,navy,snow,3)).join('')+tag(162,31,7)+tag(338,31,4)+tag(162,117,3)+tag(338,117,6);
});
scene('v19','Cinco huevos numerados, de izquierda a derecha. Dos, cinco, once, veintitrés e interrogación.',()=>repeat(5,i=>at(58+i*96,78,path('M0-57C-30-57-67 49 0 49C67 49 30-57 0-57Z',i===4?lime:snow,black,3)+line('M-17-30L-10-25 0-35 10-25 17-30M-24 26L-11 34 0 25 11 34 24 26',i===4?navy:'#7763b1',5)+text(0,1,[2,5,11,23,'?'][i],31,navy))));
scene('v20','El círculo de baile y el de cine se solapan. Hay cuatro puntos en la zona exclusiva de baile, tres en la intersección y tres en la zona exclusiva de cine.',()=>{
 const ring=(x,c)=>'<ellipse cx="'+x+'" cy="75" rx="115" ry="65" fill="'+c+'" fill-opacity=".12" stroke="'+c+'" stroke-width="4"/>';
 return ring(177,mint)+ring(323,pink)+text(153,45,'Baile',25,mint)+text(345,45,'Cine',25,pink)+
 [[117,79],[162,79],[128,108],[172,108],[250,49],[250,76],[250,103],[321,80],[369,80],[345,108]].map(([x,y])=>circ(x,y,9,snow,black,1.9)).join('');
});
scene('v21','Una balanza nivelada. A la izquierda, un cofre y una gema. A la derecha, cuatro gemas iguales a la primera.',()=>{
 const chest=box(-32,-22,64,43,9,'#b7673c',black,2)+box(-33,-23,66,21,8,sun,black,2)+line('M-24-20V19M24-20V19',sun,6)+line('M-30-2H30',navy,3)+box(-6,-6,12,15,2,snow,navy,2.4)+circ(0,0,2.4,navy);
 return path('M201 137L250 81 299 137Z',mauve,black,3)+box(122,89,256,12,6,snow,navy,1)+circ(250,95,12,sun,navy,3)+circ(250,95,4,navy)+
 repeat(2,i=>at(123+i*254,78,line('M-97-9L-91 4H91L97-9',blue,7)+box(-9,3,18,18,4,blue)))+
 at(106,54,chest)+icon(174,57,'gem',1)+repeat(4,i=>icon(311+44*i,57,'gem',1));
});
scene('v22','Tres cuadrados de palitos seguidos en una fila. Los cuadrados vecinos comparten el lado que los une. La fila continúa hacia la derecha.',()=>{
 const stick=(x,y,a=0)=>at(x,y,line('M0 0H82','#e3a560',10)+line('M0-2H82',snow,4)+circ(80,0,6,pink,navy,2),a);
 return repeat(3,i=>stick(65+i*84,32)+stick(65+i*84,116))+repeat(4,i=>stick(65+i*84,32,90))+arrow(405,74,0,lime,1.56);
});
scene('v23','Claves. Corazón, cuatro. Rayo, uno. Estrella, ocho. Luna, seis. Secuencia inferior, luna, estrella, corazón, rayo.',()=>{
 const keys=['heart','bolt','star','moon'];
 return keys.map((k,i)=>at(71+i*119,37,tile(-53,-27,106,54,snow,11)+icon(-23,0,k,.88)+text(20,0,[4,1,8,6][i],31,navy))).join('')+
 at(250,111,box(-151,-26,302,52,10,'#33355c',mauve,2)+['moon','star','heart','bolt'].map((k,i)=>icon(-111+i*74,0,k,.94)).join(''));
});
scene('v24','Reloj digital en formato de 24 horas. Marca las 23 horas, 58 minutos y 43 segundos.',()=>{
 const spark=(x,y,c)=>pulse(at(x,y,repeat(8,i=>at(0,0,line('M0-12V-27',c,4)+circ(0,-33,2.2,snow),45*i))));
 return spark(51,58,sun)+spark(449,92,mint)+marks(68,116,mauve)+marks(421,32,pink)+
 box(96,31,308,88,17,black,mauve,3)+text(250,75,'23:58:43',53,lime,mono);
});
window.piqueVisualAlt=id=>data[id]?.alt||'';
window.piqueVisual=id=>{
 const item=data[id];
 if(!item)return '';
 const alt=item.alt.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 const style=id==='v04'||id==='v24'?'<style>@media(prefers-reduced-motion:no-preference){body:not(.quiet) .pqv-art .pqv-shine{animation:pqvSpark 1.8s ease-in-out infinite alternate}}@keyframes pqvSpark{from{opacity:.42}to{opacity:1}}</style>':'';
 return '<svg class="pqv-art" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 500 150" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+alt+'" stroke-linecap="round" stroke-linejoin="round"><title>'+alt+'</title>'+style+'<g aria-hidden="true">'+box(0,0,500,150,22,navy)+item.fn()+'</g></svg>';
};
})();
