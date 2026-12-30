/* Pique · Tres tandas de ocho retratos editables. */
;(()=>{
'use strict';
const {features,normal,presets,colors,rgb,AUTO}=PiqueLooks;
const {change}=piqueCloset;
const rows=[
 // Rasgos, piel, iris, pelo, tinte, fondo, prenda y detalles.
 [1,2,1,50,0x71412d,0xc0ebe1,8,{12:2,14:0x155f55,15:0xffe6c6,39:3,40:4}],
 [0,5,5,6,0x2d1f24,0xffd294,33,{8:18,14:0x324579,15:0xffdb40}],
 [9,10,0,2,0x241d2a,0xd1c2ff,84,{8:10,12:10,14:0xeac4ed,15:0x8e3679,51:2,52:0xffd451}],
 [4,2,7,5,0x231e24,0xbce7ff,78,{10:8,14:0x29273b,15:0xecebf7,26:0x292739}],
 [3,0,4,114,0xe68c59,0xffcadc,5,{5:6,8:12,9:1,12:4,37:0xac5534,14:0x4478a3,15:0xffebba}],
 [2,9,1,91,0x241d21,0xc8efbf,81,{8:18,12:1,14:0x126950,15:0xffd65c,27:0xffeaa9}],
 [11,3,6,0,0x302125,0xfcc0a5,75,{8:10,11:3,20:0x902547,14:0xb84d6a,15:0xffe1c8}],
 [8,6,1,133,0x47312c,0xaedbdc,61,{14:0x28365c,15:0xee8d45}],
 // Segunda tanda.
 [12,3,6,73,0x8e573d,0xafaaff,2,{14:0x512d83,15:0xfef5de}],
 [5,7,2,61,0x241b1e,0xffdeb2,93,{8:11,12:2,14:0xfff5de,15:0xb63046}],
 [10,4,1,128,0x171933,0xb0f3f0,64,{8:18,11:46,14:0xb6383f,15:0xffebcf}],
 [13,1,7,7,0xf2cc87,0xbee0ff,68,{10:1,26:0x6a4440,14:0xfff9e8,15:0x2565ae}],
 [6,11,0,108,0x241d25,0xf6c0af,92,{12:1,14:0xee7550,15:0x302744}],
 [7,2,5,4,0xab6947,0xc3ebd5,66,{8:10,9:1,14:0x4a8979,15:0xd9f4d0,37:0xaa5648}],
 [14,6,0,122,0x2b2435,0xffc7cf,34,{8:18,14:0x8d2040,15:0xffe9cf,54:1,55:0xd05973}],
 [15,8,3,110,0x301e22,0xe0ceff,70,{12:10,51:1,52:0xff86bf,14:0x5d3374,15:0xecd7f7}],
 // Tercera tanda.
 [11,2,1,129,0x291e34,0xffc1de,79,{5:6,12:3,54:3,55:0xce77b3,14:0x4a2457,15:0xffcee0}],
 [8,8,1,132,0x221b24,0xffd49f,95,{8:18,14:0x5c3c95,15:0xffd465}],
 [3,4,7,8,0xc98e4c,0xbce8fa,74,{8:11,12:1,14:0xffedd3,15:0x7c4135}],
 [0,1,4,77,0x966147,0xaef1dd,4,{10:14,14:0x287366,15:0xeeeadb,26:0x194243}],
 [5,9,0,57,0x322125,0xfab5b7,67,{8:11,12:2,14:0xb63350,15:0xf9dfac}],
 [4,4,3,84,0x3c2a30,0xffecae,63,{14:0x21596a,15:0xffdda0,54:2,55:0x86d9d3}],
 [9,0,6,119,0x654382,0xbfeae9,88,{8:10,51:2,52:0xff80ad,14:0x2d233e,15:0xf7a6ce}],
 [2,7,1,95,0x201e27,0xdcc9ff,65,{8:18,11:2,14:0x513887,15:0xfff1de,20:0x372565}]
];
// Orden del vestuario de retratos anterior a las figuras de cuerpo entero.
// Los índices originales también se usan para leer las partidas antiguas.
window.PiqueClassic=[...presets.slice(32),...presets.slice(24,32),...presets.slice(0,24)];
window.PiqueQuick=rows.map(([face,skin,eyes,hair,dye,bg,top,detail])=>{
 const v=presets[24].slice();
 Object.assign(v,features[face],{2:rgb(colors[2][skin]),3:hair,4:dye,6:rgb(colors[6][eyes]),12:0,13:top,16:bg,24:skin>=7?0x914446:0xbc625b,25:AUTO});
 for(const key of [11,12,10])if(detail[key]!==undefined)change(v,key,detail[key]);
 return normal(Object.assign(v,detail))
});
})();
