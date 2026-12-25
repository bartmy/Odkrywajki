/* Close-up location maps: the castle grounds, its rooms and the troll's cave, for walking figures around (printed as lokacje.pdf by build.js).
   One page is 1400 × 900 units = 277 × 178 mm. A square is 120 units = 23.7 mm, enough for a Lego figure.
   Nobody is drawn on the pages: the toys play the king, the merchants and the knights.
   Doors carry the number of the page they lead to; the order of LOK gives the numbers. Pages 3-2-4 and 5-6 also match when laid side by side.
   Letters on the maps (spots) are explained in LOK[..].spots, which is printed on the game master pages. */
const M=require('../mapa.js'), {INK}=M, {wash,terrainKit:T}=require('./kartki.js');
const W=1400, H=900, Q=120, X0=40;
const p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const r=(x,y,w,h,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
const c=(x,y,q,f,a='')=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${a}/>`;
const e=(x,y,a1,b,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${a1}" ry="${b}" fill="${f}" ${a}/>`;
const at=(x,y,k,s=1,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">${k}</g>`;
const NO='stroke="none"', THIN='stroke-width="2"', SH=`${NO} opacity=".16"`;
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const shadow=(w,h=12)=>e(0,0,w,h,INK,SH);
const h=T.hash;

/* ---------- things that stand in the rooms: 0,0 is the middle of the base ---------- */
const O={
  throne:(f='#d9574a',s=1)=>at(0,0,shadow(58)+p('M-46 0 V-120 Q-46 -150 -30 -150 L0 -186 L30 -150 Q46 -150 46 -120 V0Z','#ffc94a')+p('M-31 -48 V-112 Q-31 -134 0 -142 Q31 -134 31 -112 V-48Z',f)+c(0,-158,9,'#5a9fe0',THIN)+c(-30,-150,8,'#ffe066',THIN)+c(30,-150,8,'#ffe066',THIN)+
    p('M-36 -48 H36 V-26 H-36Z',f)+r(-54,-72,17,72,'#ffb03a','rx="5"')+r(37,-72,17,72,'#ffb03a','rx="5"')+r(-36,-26,72,26,'#ffc94a')+[[-14,-108],[14,-108],[0,-84]].map(q=>c(q[0],q[1],3.5,'#ffc94a',THIN)).join(''),s),
  pillar:()=>shadow(42)+r(-24,-150,48,146,'#efe6d6')+p('M-8 -140 V-14 M8 -140 V-14','none',THIN)+r(-34,-14,68,16,'#ddd2c0','rx="3"')+r(-34,-164,68,18,'#ddd2c0','rx="3"'),
  armour:()=>shadow(34)+r(-28,-10,56,12,'#8a5a33')+p('M-14 -10 V-46 H14 V-10 H3 V-36 H-3 V-10Z','#b9c4cc')+p('M-22 -46 Q-26 -88 0 -90 Q26 -88 22 -46Z','#d3dce2')+p('M0 -88 V-48','none',THIN)+c(-25,-78,10,'#b9c4cc')+c(25,-78,10,'#b9c4cc')+p('M-15 -92 V-110 Q0 -130 15 -110 V-92Z','#d3dce2')+p('M-12 -106 H12 M-7 -98 v5 M0 -98 v5 M7 -98 v5','none',THIN)+p('M0 -120 Q-4 -140 18 -138 Q8 -132 8 -119Z','#d9574a')+p('M36 -4 V-138','none','stroke-width="4"')+p('M36 -136 l-9 -18 l9 -12 l9 12Z','#d3dce2'),
  fire:()=>r(-78,-128,156,128,'#b8b0a4')+r(-90,-142,180,18,'#8a5a33','rx="3"')+p('M-48 0 V-60 Q0 -108 48 -60 V0Z','#3b2b22')+p('M-32 0 Q-40 -30 -16 -46 Q-14 -28 -4 -34 Q-6 -58 12 -72 Q12 -46 26 -40 Q38 -18 30 0Z','#ff8d3a')+p('M-16 0 Q-18 -20 0 -34 Q18 -18 14 0Z','#ffe066',THIN)+p('M-38 0 L36 -10 M-36 -10 L38 0','none','stroke-width="9"')+p('M-38 0 L36 -10 M-36 -10 L38 0','none','stroke="#9a6536" stroke-width="5"')+p('M-78 -88 h24 M-78 -44 h30 M54 -88 h24 M50 -44 h28','none',THIN)+c(-56,-158,9,'#ffe066',THIN)+r(-61,-150,10,10,'#fff')+c(56,-158,9,'#ffe066',THIN)+r(51,-150,10,10,'#fff'),
  feast:()=>e(0,4,168,14,INK,SH)+r(-150,-34,14,38,'#8a5a33')+r(136,-34,14,38,'#8a5a33')+p('M-160 -84 H160 L170 -34 H-170Z','#b0703a')+p('M-60 -84 H60 L64 -26 L43 -34 L21 -26 L0 -34 L-21 -26 L-43 -34 L-64 -26Z','#fff3dc',THIN)+
    e(0,-64,42,13,'#d3dce2',THIN)+p('M-28 -66 Q-26 -96 4 -94 Q30 -92 28 -66Z','#c98444')+p('M28 -72 l16 -7','none','stroke-width="8"')+p('M28 -72 l16 -7','none','stroke="#fff" stroke-width="4"')+e(-108,-58,27,10,'#fff',THIN)+c(-118,-68,9,'#d9574a',THIN)+c(-101,-68,9,'#7cc653',THIN)+c(-110,-78,9,'#ffb03a',THIN)+
    e(108,-56,28,10,'#fff',THIN)+p('M84 -60 L104 -84 L130 -60Z','#ffe066')+c(104,-68,3,'#ffb03a',THIN)+c(116,-64,2.5,'#ffb03a',THIN)+p('M62 -72 v-20 h17 v20Z M79 -88 q9 1 0 11','#ffc94a',THIN)+p('M-78 -72 v-20 h17 v20Z M-61 -88 q9 1 0 11','#ffc94a',THIN),
  bench:(w=130)=>e(0,3,w,8,INK,SH)+r(-w+14,-14,12,16,'#8a5a33')+r(w-26,-14,12,16,'#8a5a33')+r(-w,-28,w*2,16,'#c98444','rx="4"'),
  dogbed:()=>e(0,-8,52,20,'#5a8fd0')+e(0,-12,40,13,'#dfe9f5',THIN)+p('M-28 -14 Q-28 -40 2 -38 Q32 -36 30 -14 Q0 -2 -28 -14Z','#c98444')+p('M-32 -14 Q-36 -30 -20 -30 Q-6 -30 -8 -16 Q-18 -8 -32 -14Z','#c98444')+p('M-14 -30 Q-2 -28 -6 -14 Q-14 -16 -14 -30Z','#8a5a33',THIN)+p('M-27 -21 q3 3 6 0','none',THIN)+c(-34,-17,3,INK,NO)+p('M30 -20 q14 -2 11 -14','none','stroke-width="5"')+`<text x="6" y="-48" font-size="22" font-weight="700" fill="${INK}" stroke="none">z z</text>`,
  stairsDown:()=>r(-110,-104,220,104,'#4a4038')+each(6,i=>r(-104+i*35,-98,35,92,['#e6dccb','#cfc4b2','#b3a897','#968b7b','#786e61','#5c534a'][i],THIN))+p('M-110 -104 H110 V-124 H-110Z M-110 0 H110 V12 H-110Z','#a1968a')+p('M-74 -52 H58 M38 -68 L60 -52 L38 -36','none','stroke="#b5462f" stroke-width="7"'),
  stairsUp:()=>r(-110,-104,220,104,'#4a4038')+each(6,i=>r(-104+i*35,-98,35,92,['#5c534a','#786e61','#968b7b','#b3a897','#cfc4b2','#e6dccb'][5-i],THIN))+p('M74 -52 H-58 M-38 -68 L-60 -52 L-38 -36','none','stroke="#b5462f" stroke-width="7"'),
  chest:(open)=>shadow(52)+(open?p('M-46 -40 Q-52 -84 -36 -92 H36 Q52 -84 46 -40Z','#8a5a33')+p('M-38 -42 Q-42 -76 -30 -82 H30 Q42 -76 38 -42Z','#3b2b22',THIN)+[[-28,-44],[-12,-50],[5,-46],[21,-50],[32,-43],[-20,-56],[14,-58],[-3,-60]].map(q=>c(q[0],q[1],10,'#ffd447',THIN)).join('')+p('M-10 -66 L-4 -78 L4 -78 L10 -66 L0 -54Z','#7ad0e0',THIN):p('M-46 -38 Q-46 -72 0 -72 Q46 -72 46 -38Z','#8a5a33'))+r(-46,-42,92,42,'#b0703a')+r(-46,-42,92,10,'#c98444',THIN)+r(-9,-46,18,24,'#ffd447')+c(0,-35,3,INK,NO)+p('M-32 -32 V0 M32 -32 V0','none',THIN),
  barrel:()=>shadow(32,8)+p('M-24 0 Q-34 -32 -24 -64 H24 Q34 -32 24 0Z','#b0703a')+e(0,-64,24,8,'#c98444')+p('M-29 -46 H29 M-29 -18 H29','none','stroke-width="6"')+p('M-29 -46 H29 M-29 -18 H29','none','stroke="#b9c4cc" stroke-width="2.4"'),
  crate:(k='')=>shadow(40,8)+r(-34,-52,68,52,'#c98444')+p('M-34 -38 H34 M-34 -14 H34 M-34 -14 L34 -38','none',THIN)+k,
  sack:(f='#e3cfa0')=>shadow(28,7)+p('M-26 0 Q-36 -34 -9 -46 L-14 -58 H14 L9 -46 Q36 -34 26 0Z',f)+p('M-10 -46 H10','none')+p('M-12 -18 q4 -8 10 -8','none',THIN),
  table:(w,k='',f='#b0703a')=>e(0,3,w,9,INK,SH)+r(-w+8,-34,12,36,'#8a5a33')+r(w-20,-34,12,36,'#8a5a33')+p(`M${-w} -62 H${w} L${w+7} -32 H${-w-7}Z`,f)+k,
  shelf:(w,rows,seed,fh=46)=>{ let k=r(-w-8,-rows*fh-14,w*2+16,rows*fh+14,'#8a5a33'), cols=['#d9574a','#5a8fd0','#7cc653','#ffb03a','#b79bf0','#fff3dc','#5aa35a','#c9716b'];
    for(let j=0;j<rows;j++){ const y=-j*fh-6; k+=r(-w,y-fh+7,w*2,fh-7,'#4c3423',THIN); let x=-w+3,i=0; while(x<w-12){ const bw=9+h(i,j,seed)*9, bh=fh*(.56+h(i,j,seed+1)*.24), u=h(i,j,seed+2); i++; if(u<.07){ x+=14; continue; } if(x+bw>w-2) break;
      k+=r(x.toFixed(1),(y-bh).toFixed(1),bw.toFixed(1),bh.toFixed(1),cols[Math.floor(h(i,j,seed+3)*8)],'stroke-width="1.6"')+(u>.55?p(`M${(x+2).toFixed(1)} ${(y-bh*.72).toFixed(1)} h${(bw-4).toFixed(1)}`,'none','stroke-width="1.6"'):''); x+=bw+.6; } } return k; },
  scrolls:()=>shadow(60,8)+r(-56,-126,112,126,'#8a5a33')+each(12,i=>{ const x=-34+(i%3)*34,y=-104+Math.floor(i/3)*30; return p(`M${x-15} ${y} l15 -14 l15 14 l-15 14Z`,'#4c3423',THIN)+c(x-4,y+1,6,'#fff3dc',THIN)+c(x+5,y+1,6,'#f0dba0',THIN)+c(x,y-6,5.5,'#fff3dc',THIN); }),
  ladder:()=>p('M-18 0 L-8 -168 M18 0 L24 -168','none','stroke-width="9"')+p('M-18 0 L-8 -168 M18 0 L24 -168','none','stroke="#d9a563" stroke-width="4.5"')+each(7,i=>p(`M${-15+i*1.4} ${-20-i*22} H${18+i*.8}`,'none','stroke-width="6"')+p(`M${-15+i*1.4} ${-20-i*22} H${18+i*.8}`,'none','stroke="#d9a563" stroke-width="2.6"')),
  globe:()=>shadow(32,8)+p('M-24 0 L0 -26 L24 0Z','#8a5a33')+c(0,-58,34,'#7fc4e6')+p('M-26 -70 Q-10 -90 4 -76 Q8 -60 -8 -56 Q-14 -40 -24 -48Z M12 -56 Q28 -66 30 -50 Q20 -32 12 -40Z','#9fca6a',THIN)+p('M22 -92 Q50 -58 22 -26','none','stroke-width="5"'),
  lectern:()=>shadow(30,7)+p('M-6 0 V-50 H6 V0Z M-24 0 H24','#8a5a33')+p('M-42 -58 L36 -78 L42 -48 L-36 -30Z','#b0703a')+p('M-36 -62 Q-16 -76 -1 -68 Q14 -82 33 -78 L37 -54 Q18 -56 3 -44 Q-14 -50 -32 -39Z','#fff3dc')+p('M-1 -68 L3 -44 M-26 -58 l16 -5 M-24 -50 l16 -5 M10 -66 l16 -5 M12 -58 l16 -4','none',THIN),
  armchair:()=>shadow(48)+p('M-36 -20 V-86 Q-36 -112 0 -112 Q36 -112 36 -86 V-20Z','#7a9f6a')+r(-48,-56,20,56,'#8fb57c','rx="8"')+r(28,-56,20,56,'#8fb57c','rx="8"')+r(-28,-40,56,36,'#a5c98f','rx="6"')+p('M-22 -40 Q-26 -66 0 -64 Q26 -62 22 -40Z','#8a8f9a')+p('M10 -58 l3 -14 l8 8 l8 -8 l2 16 q-10 12 -21 -2Z','#8a8f9a')+p('M15 -56 q2 2 4 0 M23 -56 q2 2 4 0 M-20 -44 q-14 0 -10 -14','none',THIN),
  roundTable:()=>e(0,20,206,112,INK,SH)+e(0,12,200,106,'#8a5a33')+e(0,0,200,106,'#c98444')+e(0,0,182,94,'#d79a58',THIN)+
    at(0,2,p('M-100 -46 Q-50 -56 0 -47 T100 -48 L106 44 Q52 54 0 45 T-104 48Z','#f3e3b5')+p('M-92 22 Q-60 -10 -40 12 T-94 40Z','#a5c3c0',THIN)+p('M-20 -20 l11 -18 l11 18Z M0 -18 l12 -20 l12 20Z','#cbb48c',THIN)+p('M60 -22 l7 -14 l7 14Z M72 -20 l7 -14 l7 14Z M66 -12 l7 -14 l7 14Z','#8a9f58',THIN)+p('M22 24 v-16 h6 v5 h6 v-5 h6 v5 h6 v-5 h6 v16Z','#ebe2d2',THIN)+p('M-30 26 Q-10 6 12 18 M46 2 Q58 -4 64 -8','none','stroke="#b5462f" stroke-width="3.5" stroke-dasharray="7 6"')+p('M74 22 l14 14 m0 -14 l-14 14','none','stroke="#d9413a" stroke-width="5"'))+
    at(-140,2,p('M-6 0 V-28 H6 V0Z','#fff')+p('M0 -30 Q-8 -40 0 -50 Q8 -40 0 -30Z','#ffb03a',THIN)+e(0,1,13,5,'#ffd447',THIN))+at(142,8,p('M-9 0 v-22 h18 v22Z M9 -18 q10 1 0 12','#ffd447',THIN)),
  stool:()=>e(0,8,31,22,INK,SH)+e(0,5,30,21,'#8a5a33')+e(0,0,30,21,'#d9574a')+e(0,0,20,13,'none','stroke="#ffd447" stroke-width="2.5"'),
  cauldron:()=>e(0,-2,60,18,'#5c534a',THIN)+p('M-34 -4 L-14 -26 L-4 -8 L8 -30 L16 -8 L34 -4Z','#ff8d3a')+p('M-14 -4 L-4 -18 L8 -4Z','#ffe066',THIN)+p('M-52 -74 Q-62 -14 0 -12 Q62 -14 52 -74Z','#5d6470')+e(0,-76,58,17,'#48505c')+e(0,-78,46,11,'#8fd07a')+c(-18,-92,9,'#a9e08f',THIN)+c(10,-100,13,'#a9e08f',THIN)+c(28,-88,6,'#a9e08f',THIN)+c(-4,-120,6,'#a9e08f',THIN)+p('M20 -82 L46 -132','none','stroke-width="9"')+p('M20 -82 L46 -132','none','stroke="#c98444" stroke-width="4.5"'),
  telescope:()=>shadow(48)+p('M0 -66 L-34 0 M0 -66 L34 0 M0 -66 V4','none','stroke-width="9"')+p('M0 -66 L-34 0 M0 -66 L34 0 M0 -66 V4','none','stroke="#c98444" stroke-width="4.5"')+`<g transform="rotate(-32 0 -72)">`+r(-52,-84,58,24,'#c9a24e')+r(6,-89,48,34,'#ffc94a')+r(54,-94,12,44,'#c9a24e','rx="3"')+r(-64,-80,12,16,'#8a5a33')+'</g>',
  owl:()=>shadow(26,6)+p('M-22 0 H22 M0 0 V-74 M-28 -74 H28','none','stroke-width="8"')+p('M-22 0 H22 M0 0 V-74 M-28 -74 H28','none','stroke="#c98444" stroke-width="3.6"')+p('M-22 -78 Q-28 -128 -18 -134 L-8 -126 H8 L18 -134 Q28 -128 22 -78Z','#b08a5e')+p('M-12 -80 Q-14 -102 0 -104 Q14 -102 12 -80Z','#f4e3c2',THIN)+c(-9,-114,8.5,'#fff',THIN)+c(9,-114,8.5,'#fff',THIN)+c(-8,-114,3.4,INK,NO)+c(8,-114,3.4,INK,NO)+p('M-4 -108 H4 L0 -99Z','#ffb03a',THIN),
  potions:()=>shadow(74,8)+r(-70,-128,140,128,'#8a5a33')+[0,1,2].map(j=>r(-63,-122+j*40,126,34,'#4c3423',THIN)+each(5,i=>{ const x=-50+i*25,y=-89+j*40,f=['#ff9db5','#7ad0e0','#a9e08f','#ffd447','#b79bf0','#ff8d3a'][(i*2+j*3)%6]; return (i+j)%2?p(`M${x-3} ${y-20} h6 v7 l7 13 h-20 l7 -13Z`,f,THIN):c(x,y-8,8,f,THIN)+r(x-3,y-23,6,8,'#fff3dc',THIN); })).join(''),
  desk:()=>O.table(74,p('M-60 -58 h40 l4 18 h-46Z','#fff3dc',THIN)+p('M-52 -53 h24 M-53 -47 h26','none',THIN)+p('M-24 -52 Q-4 -76 2 -92 Q-14 -84 -24 -52Z','#fff',THIN)+p('M22 -46 h30 l-6 -12 h-18Z','#c9a24e')+c(37,-78,24,'#c9b6f5')+p('M24 -84 q4 -10 13 -11','none','stroke="#fff" stroke-width="4"')+at(40,-74,M.DECO.star(),.75)),
  crystal:(f='#8fe0f0',s=1)=>at(0,0,shadow(40,9)+p('M-14 0 L-34 -14 L-30 -52 L-20 -66 L-8 -50Z',f)+p('M12 0 L34 -12 L32 -40 L24 -52 L10 -38Z',f)+p('M-16 2 L-18 -72 L0 -104 L18 -72 L16 2Z',f)+p('M0 -104 L-4 -66 L0 0 M-20 -66 L-20 -20 M24 -52 L22 -16','none',THIN)+p('M-11 -66 L-3 -84','none','stroke="#fff" stroke-width="4"'),s),
  mushrooms:(f='#d9574a')=>shadow(34,8)+p('M-8 0 V-34 H8 V0Z','#fff3dc')+p('M-34 -32 Q-30 -70 0 -70 Q30 -70 34 -32 Q0 -22 -34 -32Z',f)+c(-14,-48,6,'#fff',THIN)+c(8,-56,7,'#fff',THIN)+c(19,-42,4.5,'#fff',THIN)+at(36,2,p('M-4 0 V-16 H4 V0Z','#fff3dc')+p('M-17 -14 Q-14 -34 0 -34 Q14 -34 17 -14 Q0 -9 -17 -14Z',f)+c(0,-24,4,'#fff',THIN)),
  bones:()=>p('M-24 -4 L22 -18','none','stroke-width="13"')+p('M-24 -4 L22 -18','none','stroke="#fff8e8" stroke-width="7.5"')+c(-28,-8,6,'#fff8e8',THIN)+c(-26,2,6,'#fff8e8',THIN)+c(25,-23,6,'#fff8e8',THIN)+c(27,-13,6,'#fff8e8',THIN),
  web:()=>p('M0 0 H92 M0 0 V92 M0 0 L66 66 M0 0 L84 34 M0 0 L34 84','none',THIN)+[30,54,78].map(q=>p(`M${q} 0 Q${q*.86} ${q*.2} ${q*.86} ${q*.36} Q${q*.68} ${q*.5} ${q*.68} ${q*.68} Q${q*.5} ${q*.68} ${q*.36} ${q*.86} Q${q*.2} ${q*.86} 0 ${q}`,'none','stroke-width="1.6"')).join(''),
  torch:()=>p('M-5 0 L-8 -34 H8 L5 0Z','#8a5a33')+p('M0 -34 Q-20 -46 -4 -74 Q0 -62 6 -66 Q18 -48 0 -34Z','#ff8d3a')+p('M0 -36 Q-9 -44 0 -58 Q9 -44 0 -36Z','#ffe066',THIN),
  banner:(f,k='')=>p('M-26 0 H26 V74 L0 58 L-26 74Z',f)+p('M-32 0 H32','none','stroke-width="6"')+at(0,32,k||M.DECO.star(),1.2),
  window:(a,b)=>p('M-24 96 V26 A24 26 0 0 1 24 26 V96Z',a)+p('M-24 52 L0 26 L24 52 L0 80Z',b,THIN)+p('M0 0 V96 M-24 52 H24','none',THIN)+p('M-30 97 H30','none','stroke-width="6"'),
  anvil:()=>shadow(38,9)+p('M-22 0 V-32 H22 V0Z','#9a6536')+p('M-12 -32 L-8 -46 H-22 Q-44 -46 -50 -64 H32 V-48 H12 L14 -32Z','#7d8894')+p('M0 -68 L34 -90','none','stroke-width="8"')+p('M0 -68 L34 -90','none','stroke="#c98444" stroke-width="3.6"')+r(-14,-80,22,16,'#b9c4cc','transform="rotate(-32 -3 -72)"'),
  forge:()=>r(-68,-92,136,92,'#b8b0a4')+p('M-44 -92 L-28 -190 H28 L44 -92Z','#a1968a')+p('M-44 -18 V-54 Q0 -84 44 -54 V-18Z','#3b2b22')+p('M-34 -18 Q-32 -42 -14 -48 Q-10 -36 0 -58 Q14 -42 20 -46 Q34 -34 34 -18Z','#ff8d3a')+p('M-14 -18 Q-10 -34 2 -40 Q14 -30 14 -18Z','#ffe066',THIN)+p('M-68 -60 h22 M46 -60 h22 M-60 -18 H60 M-30 -120 h20 M4 -144 h20 M-22 -168 h16','none',THIN),
  weapons:()=>r(-58,-96,116,12,'#8a5a33')+r(-58,-28,116,12,'#8a5a33')+r(-62,-104,10,104,'#b0703a')+r(52,-104,10,104,'#b0703a')+[-32,0].map(x=>at(x,-10,p('M-5 -42 V-104 L0 -114 L5 -104 V-42Z','#d3dce2')+p('M-14 -42 H14','none','stroke-width="7"')+p('M0 -38 V-22','none','stroke-width="7"')+c(0,-18,5,'#ffd447',THIN))).join('')+at(32,-10,p('M-18 -100 H18 V-66 Q18 -44 0 -34 Q-18 -44 -18 -66Z','#5a8fd0')+p('M0 -100 V-36 M-18 -74 H18','none','stroke="#ffd447" stroke-width="5"')),
  well:()=>shadow(62,14)+e(0,-14,54,24,'#a1968a')+r(-54,-46,108,32,'#b8b0a4',NO)+p('M-54 -46 V-14 M54 -46 V-14 M-40 -26 h20 M-4 -20 h22 M30 -28 h16 M-24 -10 h20','none')+e(0,-46,54,22,'#d3cabb')+e(0,-46,40,14,'#4f87a8')+r(-52,-132,9,88,'#9a6536')+r(43,-132,9,88,'#9a6536')+p('M-70 -124 L0 -172 L70 -124Z','#d9574a')+p('M-46 -108 H46','none','stroke-width="6"')+p('M8 -108 V-78','none',THIN)+p('M-4 -78 H20 L16 -58 H0Z','#c98444'),
  stall:(a,b,goods)=>e(0,4,112,12,INK,SH)+r(-100,-150,9,152,'#8a5a33')+r(91,-150,9,152,'#8a5a33')+r(-94,-150,188,92,'#5b4331',NO+' opacity=".35"')+goods+p('M-104 -60 H104 V-4 H-104Z','#c98444')+p('M-104 -60 H104 V-48 H-104Z','#d9a563')+p('M-52 -48 V-4 M0 -48 V-4 M52 -48 V-4','none',THIN)+
    each(8,i=>p(`M${-92+i*23} -182 H${-69+i*23} L${-84+i*28} -134 a14 11 0 0 1 -28 0Z`,i%2?a:b)),
  cart:()=>shadow(66)+p('M-60 -58 H56 L46 -22 H-50Z','#c98444')+p('M54 -48 L98 -30','none','stroke-width="8"')+[[-44,'#e3b458'],[-18,'#e8c470'],[10,'#e3b458'],[34,'#e8c470']].map(q=>c(q[0],-64,17,q[1],THIN)).join('')+p('M-54 -78 l-8 -12 M-20 -82 l0 -14 M14 -82 l8 -14 M40 -76 l12 -10','none',THIN)+c(0,-16,24,'#b0703a')+c(0,-16,6,'#ffd447',THIN)+p('M0 -40 V8 M-24 -16 H24 M-17 -33 L17 1 M17 -33 L-17 1','none',THIN),
  stable:()=>e(0,4,174,12,INK,SH)+r(-164,-120,328,122,'#b0703a')+[-110,0,110].map((x,i)=>p(`M${x-42} 0 V-84 Q${x} -112 ${x+42} -84 V0Z`,'#4c3423')+(i===1?'':at(x+(i?4:-4),-28,p('M-20 16 Q-24 -26 -4 -42 L-2 -56 L8 -44 Q30 -34 32 -14 Q28 -4 14 -8 L18 16Z',i?'#efe6d6':'#a8703f')+p('M-4 -42 Q-22 -34 -21 6','none','stroke-width="7"')+c(8,-28,3,INK,NO)+c(25,-15,2,INK,NO)))+r(x-42,-34,84,34,'#c98444')+p(`M${x-42} -34 L${x+42} 0 M${x+42} -34 L${x-42} 0`,'none',THIN)).join('')+p('M-182 -112 L-150 -178 H150 L182 -112Z','#e3b458')+p('M-150 -140 l-6 14 M-110 -160 l-6 16 M-70 -140 l-6 16 M-30 -160 l-6 16 M10 -140 l-6 16 M50 -160 l-6 16 M90 -140 l-6 16 M130 -160 l-6 16','none',THIN),
  target:()=>shadow(36,8)+p('M-26 0 L-8 -84 M26 0 L8 -84','none','stroke-width="8"')+c(0,-62,42,'#fff')+c(0,-62,29,'#d9574a')+c(0,-62,16,'#fff')+c(0,-62,6,'#d9574a')+p('M4 -66 L46 -96 M40 -100 l8 2 l-1 8','none','stroke-width="4"'),
  dummy:()=>shadow(26,7)+p('M0 0 V-94 M-42 -70 H42','none','stroke-width="11"')+p('M0 0 V-94 M-42 -70 H42','none','stroke="#c98444" stroke-width="6"')+p('M-20 -28 Q-24 -80 0 -80 Q24 -80 20 -28Z','#e3b458')+c(0,-98,19,'#e8c470')+p('M-10 -102 l6 6 m0 -6 l-6 6 M5 -102 l6 6 m0 -6 l-6 6 M-7 -88 h14 M-14 -50 h28 M-14 -40 h28','none',THIN)+p('M-22 -108 Q0 -136 22 -108Z','#b9c4cc'),
  trollbed:()=>e(0,4,140,14,INK,SH)+r(-138,-124,24,126,'#8a5a33','rx="6"')+r(-116,-64,232,54,'#b0703a')+r(114,-84,22,86,'#8a5a33','rx="6"')+p('M-114 -66 Q-108 -102 -58 -94 Q-44 -82 -52 -62Z','#fff')+p('M-58 -66 Q-50 -92 -10 -88 H90 Q114 -86 114 -64 V-26 H-58Z','#7aa6d9')+[[-40,-62,'#ffb03a'],[4,-78,'#d9574a'],[44,-54,'#7cc653'],[80,-78,'#ffe066'],[-10,-46,'#b79bf0']].map(q=>r(q[0],q[1],28,24,q[2],'stroke-width="2" stroke-dasharray="4 3"')).join('')+at(-84,-92,c(-9,-20,6,'#c98444',THIN)+c(9,-20,6,'#c98444',THIN)+c(0,-10,14,'#c98444')+c(-5,-12,2,INK,NO)+c(5,-12,2,INK,NO)+p('M-3 -5 q3 3 6 0','none',THIN)),
  campfire:()=>e(0,-2,62,20,'#5c534a',SH)+each(9,i=>{ const a=i/9*6.283; return e((Math.cos(a)*56).toFixed(1),(-2+Math.sin(a)*18).toFixed(1),12,8,'#b8b0a4',THIN); })+p('M-32 2 L30 -14 M-30 -14 L32 2','none','stroke-width="13"')+p('M-32 2 L30 -14 M-30 -14 L32 2','none','stroke="#9a6536" stroke-width="7"')+p('M-28 -8 Q-38 -38 -14 -56 Q-12 -38 -2 -44 Q-4 -68 14 -84 Q14 -56 26 -50 Q36 -26 26 -8Z','#ff8d3a')+p('M-12 -8 Q-14 -28 2 -42 Q16 -26 12 -8Z','#ffe066',THIN),
  lightstone:()=>c(0,-104,86,'#ffe066',NO+' opacity=".28"')+c(0,-104,60,'#ffe066',NO+' opacity=".4"')+shadow(46)+p('M-40 0 L-28 -58 H28 L40 0Z','#a9a197')+r(-36,-68,72,14,'#c5bbae','rx="3"')+p('M0 -140 L24 -112 L14 -70 H-14 L-24 -112Z','#ffd447')+p('M0 -140 L-6 -108 L-14 -70 M-6 -108 L24 -112 M-6 -108 L-24 -112','none',THIN)+each(8,i=>`<path d="M0 -58 V-74" transform="translate(0 -104) rotate(${i*45})" fill="none" stroke="#e79a35" stroke-width="5"/>`),
  trolltable:()=>O.table(96,p('M-74 -52 v-40 h38 v40Z M-36 -84 q17 2 0 22','#7ad0e0')+e(26,-52,46,11,'#fff')+c(8,-62,12,'#e8c470',THIN)+c(32,-63,13,'#e8c470',THIN)+c(20,-74,12,'#e8c470',THIN)+[[6,-64],[13,-59],[30,-66],[36,-60],[19,-77],[24,-71]].map(q=>c(q[0],q[1],2,INK,NO)).join(''),'#a9a197'),
  bat:()=>p('M0 0 Q-14 -18 -40 -10 Q-32 -6 -32 4 Q-24 -2 -18 6 Q-10 2 -6 12 H6 Q10 2 18 6 Q24 -2 32 4 Q32 -6 40 -10 Q14 -18 0 0Z','#7a6a9c')+c(-4,2,1.8,INK,NO)+c(4,2,1.8,INK,NO),
  mousehole:()=>p('M-24 0 V-16 A24 22 0 0 1 24 -16 V0Z','#2d211a')+c(-7,-12,3.4,'#ffe066',NO)+c(7,-12,3.4,'#ffe066',NO),
  bed:()=>shadow(52,8)+r(-50,-46,100,40,'#8a5a33')+p('M-46 -46 h92 l4 26 h-100Z','#e8c470')+p('M-30 -40 l8 8 M-6 -42 l8 8 M18 -40 l8 8 M-16 -28 l8 6 M10 -28 l8 6','none',THIN),
  bucket:()=>shadow(20,5)+p('M-18 -34 H18 L13 0 H-13Z','#b9c4cc')+e(0,-34,18,6,'#7fc4e6')+p('M-18 -34 Q0 -62 18 -34','none',THIN),
  bookpile:()=>shadow(32,6)+r(-30,-14,60,14,'#d9574a')+r(-24,-28,54,14,'#5a8fd0')+r(-28,-41,48,13,'#ffb03a')+r(-18,-53,42,12,'#7cc653'),
  hat:()=>shadow(30,6)+e(0,-4,34,9,'#6a63b8')+p('M-20 -6 Q-10 -46 10 -66 Q6 -40 20 -6Z','#6a63b8')+at(-2,-22,M.DECO.star(),.6),
  broom:()=>p('M-34 -8 L40 -52','none','stroke-width="8"')+p('M-34 -8 L40 -52','none','stroke="#c98444" stroke-width="3.6"')+p('M-28 -16 L-20 -4 Q-46 18 -62 10 Q-54 -10 -28 -16Z','#e3b458')
};

/* ---------- page parts ---------- */
const FONT=`font-family="'Baloo 2',sans-serif" font-weight="800"`;   // plain letters and numbers, easy to read for a child
const badge=(n,x,y)=>`<g>${c(x,y,27,'#b5462f','stroke-width="4"')}<text x="${x}" y="${y+12}" text-anchor="middle" font-size="36" ${FONT} fill="#fff" stroke="none">${n}</text></g>`;
const spot=(l,x,y)=>`<g>${c(x,y,19,'#fff8e8','stroke-width="3"')}<text x="${x}" y="${y+8.5}" text-anchor="middle" font-size="25" ${FONT} fill="${INK}" stroke="none">${l}</text></g>`;
const arrow=(x,y,a)=>`<path d="M-20 0 H14 M2 -12 L16 0 L2 12" transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="#b5462f" stroke-width="8"/>`;
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)), mixc=(a,b,t)=>{ const A=hex(a),B=hex(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
const rug=(x,y,w,q,f,g)=>r(x,y,w,q,f)+r(x+9,y+9,w-18,q-18,'none',`stroke="${g}" stroke-width="4"`);
/* stone tiles, one tile = one square */
const tiles=(x0,y0,cols,rows,a,b,seed,ok=()=>true)=>{ let k=''; for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) if(ok(i,j)){ const x=x0+i*Q,y=y0+j*Q; k+=r(x,y,Q,Q,mixc(a,b,h(i,j,seed)),'stroke-width="2.2" stroke-opacity=".55"');
  if(h(i,j,seed+1)>.72) k+=p(`M${x+18+h(i,j,seed+2)*60} ${y+22+h(i,j,seed+3)*50} l14 9 l-4 13 l12 8`,'none','stroke-width="1.6" stroke-opacity=".5"'); } return k; };
const planks=(x0,y0,cols,rows,a,b,seed)=>{ let k=''; for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const x=x0+i*Q,y=y0+j*Q; for(let n=0;n<4;n++) k+=((i+j)%2?r(x+n*30,y,30,Q,mixc(a,b,h(i*4+n,j,seed)),'stroke-width="1" stroke-opacity=".4"'):r(x,y+n*30,Q,30,mixc(a,b,h(i*4+n,j,seed)),'stroke-width="1" stroke-opacity=".4"')); k+=r(x,y,Q,Q,'none','stroke-width="2.6" stroke-opacity=".6"'); } return k; };
const bricks=(x,y,w,q,f,seed)=>{ let k=r(x,y,w,q,f), d=''; for(let j=0;j*24<q-6;j++){ if(j) d+=`M${x} ${y+j*24} h${w} `; for(let i=0;i*58<w;i++){ const bx=x+i*58+(j&1)*29; if(bx>x+4&&bx<x+w-4&&h(i,j,seed)>.35) d+=`M${bx} ${y+j*24} v${Math.min(24,q-j*24)} `; } } return k+p(d,'none','stroke-width="1.6" stroke-opacity=".45"'); };
/* a room seen from the front: a tall back wall, thin side and front walls. doors: l / r = side doors in row 3, b = front door in the middle */
const Y0=140, SIDE_Y=Y0+3*Q;
function room({floor,wall,cap,doors='',seed}){
  const L=doors.includes('l'), R=doors.includes('r'), B=doors.includes('b'), a=SIDE_Y, z=SIDE_Y+Q, gap=(x)=>r(x,a,X0,Q,'#c9b48c')+p(`M${x} ${a} h${X0} M${x} ${z} h${X0}`,'none','stroke-width="5"');
  const col=(x,o)=>o?r(x,0,X0,a,cap)+r(x,z,X0,H-z,cap)+gap(x):r(x,0,X0,H,cap);
  return floor+bricks(X0,18,W-2*X0,Y0-18,wall,seed)+r(X0,Y0,W-2*X0,16,INK,SH)+r(0,0,W,20,cap)+col(0,L)+col(W-X0,R)+
    (B?r(0,H-X0,640,X0,cap)+r(760,H-X0,640,X0,cap)+r(640,H-X0,Q,X0,'#c9b48c')+p(`M640 ${H-X0} v${X0} M760 ${H-X0} v${X0}`,'none','stroke-width="5"'):r(0,H-X0,W,X0,cap));
}
const sideDoor=(n,side)=>side==='l'?badge(n,X0+36,SIDE_Y+60)+arrow(20,SIDE_Y+60,180):badge(n,W-X0-36,SIDE_Y+60)+arrow(W-20,SIDE_Y+60,0);
const put=(list)=>list.slice().sort((a,b)=>a[1]-b[1]).map(([x,y,k,s,f])=>at(x,y,k,s,f)).join('');
const cx=n=>X0+n*Q+60, ry=n=>Y0+(n+1)*Q-14;                       // middle of column n, base line of row n

/* ---------- 1 the castle grounds ---------- */
function dziedziniec(){
  const path=(x,y)=>Math.abs(x-700)<66&&y>250||Math.abs(y-560)<58&&x>150&&x<1250||Math.hypot((x-700)/210,(y-560)/130)<1;
  const back=wash(W,H,7,(x,y)=>{ const t=T.fbm(x/200,y/200,900), a=hex('#dcd6a4'), b=hex('#b9c284'); let k=a.map((v,i)=>v+(b[i]-v)*t); const s=Math.max(0,T.fbm(x/150,y/150,901)-.6)*1.2; return k.map((v,i)=>v+([201,166,107][i]-v)*s); });
  let cob=''; for(let j=0;j<34;j++) for(let i=0;i<48;i++){ const x=(i+(j&1)*.5)*30+h(i,j,911)*6, y=j*22+230+h(i,j,912)*5; if(path(x,y)&&y<H-20) cob+=e(x.toFixed(1),y.toFixed(1),14,9.5,mixc('#e6dcc6','#c4b79d',h(i,j,913)),'stroke-width="1.5" stroke-opacity=".6"'); }
  let grid=''; for(let i=1;i<11;i++) grid+=`M${X0+i*Q} ${Y0} V${H-X0} `; for(let j=1;j<6;j++) grid+=`M${X0} ${Y0+j*Q} H${W-X0} `;
  let tuft=''; for(let j=0;j<8;j++) for(let i=0;i<14;i++){ const x=i*100+h(i,j,921)*80, y=170+j*92+h(i,j,922)*60; if(x>60&&x<1340&&y<840&&!path(x,y)&&h(i,j,923)<.55) tuft+=at(x.toFixed(0),y.toFixed(0),h(i,j,924)<.72?T.SMALL.grass:T.SMALL.rock,1.3); }
  const cren=(x,y,w,n,f)=>{ const u=w/(2*n-1); return p(`M${x} ${y} v-20 `+each(n,i=>`h${u} `+(i<n-1?`v13 h${u} v-13 `:''))+`V${y}Z`,f); };
  const wall='#cdc2af', cap='#ddd2c0';
  const side=x=>r(x,0,X0,H,cap)+each(12,i=>r(x+(x?0:22),20+i*74,18,40,wall,THIN));
  const tower=(x,y,w,q,roof,win=1)=>bricks(x-w/2,y-q,w,q,cap,x)+cren(x-w/2-8,y-q+2,w+16,4,cap)+(roof?p(`M${x-w/2-12} ${y-q-14} L${x} ${y-q-14-w*.95} L${x+w/2+12} ${y-q-14}Z`,roof):'')+(win?p(`M${x-10} ${y-q+66} v-24 a10 10 0 0 1 20 0 v24Z`,'#4c3423'):'');
  const flag=(x,y,f)=>p(`M${x} ${y} V${y-34}`)+p(`M${x} ${y-34} L${x+30} ${y-25} L${x} ${y-15}Z`,f);
  const keep=bricks(420,96,560,164,'#e6dccb',7)+cren(420,98,560,12,'#e6dccb')+tower(400,264,92,150,'#5a8fd0')+tower(1000,264,92,150,'#5a8fd0')+
    r(596,60,208,200,'#efe6d6')+cren(588,62,224,7,'#efe6d6')+at(700,70,O.window('#7ad0e0','#ffd447'),.62)+
    [[500,150],[904,150]].map(([x,y])=>at(x,y-22,O.window('#ffe88a','#ffb03a'),.7)).join('')+
    at(622,116,O.banner('#d9574a'),.72)+at(778,116,O.banner('#d9574a'),.72)+
    p('M644 260 V196 A56 56 0 0 1 756 196 V260Z','#a1968a')+p('M656 260 V198 A44 44 0 0 1 744 198 V260Z','#8a5a33')+p('M700 154 V260 M672 164 V260 M728 164 V260 M656 214 H744','none',THIN)+c(690,226,4,'#ffd447',THIN)+c(710,226,4,'#ffd447',THIN);
  const gate=r(0,H-X0,W,X0,cap)+cren(X0,H-X0+4,560,14,cap)+cren(800,H-X0+4,560,14,cap)+r(640,H-X0-2,Q,X0+2,'#d7c49c')+bricks(590,H-118,58,118,cap,31)+bricks(752,H-118,58,118,cap,32)+cren(584,H-116,70,3,cap)+cren(746,H-116,70,3,cap)+at(619,H-34,O.torch(),.8)+at(781,H-34,O.torch(),.8);
  const goods1=[[-70,'#d9574a'],[-46,'#d9574a'],[-22,'#7cc653'],[2,'#7cc653'],[26,'#ffb03a'],[50,'#ffb03a'],[74,'#d9574a']].map(q=>c(q[0],-70,12,q[1],THIN)).join('')+[-58,-34,14,38,62].map((x,i)=>c(x,-86,12,['#d9574a','#d9574a','#7cc653','#ffb03a','#ffb03a'][i],THIN)).join('')+c(-10,-86,12,'#7cc653',THIN);
  const goods2=[-72,-36,0,36,72].map((x,i)=>at(x,-60,i%2?p('M-5 -34 h10 v10 l11 24 h-32 l11 -24Z',['','#7ad0e0','','#ff9db5'][i],THIN):c(0,-14,14,['#b79bf0','','#a9e08f','','#ffd447'][i],THIN)+r(-5,-36,10,11,'#fff3dc',THIN))).join('');
  const goods3=e(-62,-72,28,13,'#c98444')+p('M-76 -78 l6 8 M-64 -82 l6 9 M-52 -80 l6 8','none',THIN)+e(0,-70,24,11,'#e8b064')+p('M-10 -76 l5 7 M2 -78 l5 8','none',THIN)+p('M36 -60 q0 -30 18 -30 q18 0 18 30Z','#ffe066',THIN)+c(48,-74,3,'#e79a35',NO)+c(60,-70,4,'#e79a35',NO)+at(88,-62,p('M-8 0 V-22 H8 V0Z','#ffb03a',THIN));
  const smith=e(150,268,140,12,INK,SH)+r(X0+8,60,250,204,'#b0703a')+r(X0+22,100,222,164,'#4c3423',THIN)+at(130,262,O.forge(),.78)+p('M34 108 L62 26 H288 L312 108Z','#a86a52')+p('M54 66 H298 M44 90 H306 M100 26 l-8 40 M150 26 l-4 40 M200 26 l2 40 M250 26 l8 40 M80 66 l-6 40 M130 66 l-3 40 M180 66 v40 M230 66 l4 40','none',THIN)+r(288,96,11,168,'#8a5a33')+at(272,140,p('M-26 0 H26 V34 H-26Z','#fff3dc')+p('M-16 21 v-4 h10 l-2 -5 h20 v5 l-7 3 v5Z','#7d8894',THIN));
  return `<image href="${back}" width="${W}" height="${Math.ceil(H/7)*7}" preserveAspectRatio="none"/>`+cob+tuft+p(grid,'none','stroke-width="2.6" stroke-dasharray="9 11" stroke-opacity=".5"')+side(0)+side(W-X0)+r(0,0,W,20,cap)+keep+smith+gate+
    put([[262,374,O.anvil()],[90,378,O.weapons(),.86],[1180,254,O.stall('#d9574a','#fff3dc',goods1)],[1210,484,O.stall('#5a8fd0','#fff3dc',goods2)],[960,416,O.stall('#7cc653','#fff3dc',goods3)],[220,836,O.stable()],[470,756,O.cart()],[404,846,O.sack('#e8c470')],[452,850,O.sack()],[438,484,O.well()],
      [1290,846,O.target()],[1160,844,O.dummy()],[1040,846,O.dummy()],[1318,268,O.crate(),.8],[880,836,T.leaf(0),3.6],[1306,690,T.leaf(1),3.2],[330,260,O.barrel(),.8]])+
    badge(2,700,296)+arrow(700,344,-90)+arrow(700,H-22,90)+
    spot('A',330,316)+spot('B',1310,150)+spot('C',1080,476)+spot('D',838,392)+spot('E',524,470)+spot('F',398,696)+spot('G',1100,722);
}
/* ---------- 2 the throne room ---------- */
function tronowa(){
  const f=tiles(X0,Y0,11,6,'#f1e8d4','#d9ccb0',41);
  const dais=p('M430 250 H970 L1000 300 H400Z','#c5b79c')+p('M450 214 H950 L970 262 H430Z','#d8ccb3')+r(470,Y0,460,92,'#ebe2cf');
  return room({floor:f,wall:'#d8cbb4',cap:'#a89c88',doors:'lrb',seed:12})+dais+rug(652,230,96,630,'#c94a40','#ffd447')+
    [[190,24],[370,24]].map(([x,y])=>at(x,y,O.window('#7ad0e0','#ffd447'))).join('')+at(1010,24,O.window('#b79bf0','#ffd447'))+at(280,30,O.banner('#5a8fd0'),.95)+at(470,30,O.banner('#d9574a'),.95)+at(930,30,O.banner('#d9574a'),.95)+
    put([[600,236,O.throne('#d9574a')],[800,236,O.throne('#6a63b8')],[1200,178,O.fire(),.94],[340,364,O.pillar()],[1060,364,O.pillar()],[340,612,O.pillar()],[1060,612,O.pillar()],[92,250,O.armour()],[1304,404,O.armour()],[1250,250,O.dogbed()],
      [1204,752,O.feast(),.82],[1204,838,O.bench(),.95],[165,846,O.stairsDown()],[520,216,at(0,0,p('M-20 0 L-12 -40 H12 L20 0Z','#8a5a33')+e(0,-44,26,9,'#d9574a')+p('M-18 -52 L-22 -74 L-10 -64 L0 -80 L10 -64 L22 -74 L18 -52Z','#fff','stroke-dasharray="6 5"'))]])+
    sideDoor(3,'l')+sideDoor(4,'r')+badge(1,700,H-66)+arrow(700,H-20,90)+badge(5,165,700)+
    spot('A',700,206)+spot('B',486,254)+spot('C',150,222)+spot('D',1084,156)+spot('E',1204,662)+spot('F',88,846-124-22);
}
/* ---------- 3 the library and the archive ---------- */
function biblioteka(){
  const f=planks(X0,Y0,11,6,'#d9ae74','#bf8e55',61), T0=[700,486];
  const seats=each(8,i=>{ const a=i/8*6.283+.39; return at((T0[0]+Math.cos(a)*262).toFixed(1),(T0[1]+Math.sin(a)*164).toFixed(1),O.stool()); });
  const books=(x,w,s)=>at(x,Y0+16,O.shelf(w,3,s));
  return room({floor:f,wall:'#cdbb9c',cap:'#94785a',doors:'r',seed:22})+
    `<g>${e(...T0,330,218,'#8d3f39')}${e(...T0,312,204,'none','stroke="#ffd447" stroke-width="5"')}</g>`+
    books(190,136,5)+books(490,136,15)+books(910,136,25)+books(1210,136,35)+at(700,22,O.window('#7ad0e0','#ffe88a'),1.15)+
    seats+at(...T0,O.roundTable())+
    put([[318,232,O.ladder(),1.05],[104,372,O.scrolls()],[104,520,O.scrolls()],[240,392,O.globe()],[100,640,O.chest(false)],[210,846,at(0,0,O.shelf(150,2,45))],[1204,846,at(0,0,O.shelf(140,2,55))],[1258,398,O.armchair()],[1130,352,O.lectern()],[1290,700,O.bookpile()],[430,840,O.bookpile(),.9],[996,842,O.bookpile()]])+
    sideDoor(2,'r')+
    spot('A',700,612)+spot('B',182,318)+spot('C',300,330)+spot('D',1128,254)+spot('E',1332,322)+spot('F',172,616)+spot('G',1210,190);
}
/* ---------- 4 the wizard's tower ---------- */
function wieza(){
  const C=[780,450], R=404;
  const back=wash(W,H,7,(x,y)=>{ const t=Math.min(1,Math.max(0,y/H*.8+T.fbm(x/240,y/160,933)*.35)); const a=hex('#6f86a8'), b=hex('#e9d3b4'); return a.map((v,i)=>v+(b[i]-v)*t); });
  const inside=(i,j)=>{ const x=X0+i*Q,y=20+j*Q; return Math.hypot(Math.max(x-C[0],C[0]-x-Q,0),Math.max(y-C[1],C[1]-y-Q,0))<R; };
  const floor=tiles(X0,20,12,8,'#cdd3dd','#aeb7c8',71,inside);
  const stars=[[96,90],[230,60],[330,170],[150,250],[1290,80],[1220,190],[1330,300],[60,380],[1350,470]].map(([x,y],i)=>at(x,y,M.DECO.star(),i%3?1:1.5)).join('');
  const hall=r(0,SIDE_Y-26,430,Q+52,'#a89c88')+each(4,i=>r(i*105,SIDE_Y,105,Q,['#e6dccb','#dcd1be','#d1c5b0','#c6b9a2'][3-i],THIN))+arrow(228,SIDE_Y+60,0);
  const rays=each(12,i=>`<path d="M0 -92 L15 -56 H-15Z" transform="translate(${C[0]} ${C[1]+30}) rotate(${i*30})" fill="#ffd447" stroke-width="2"/>`);
  const star=e(C[0],C[1]+30,142,142,'#4d5a94')+e(C[0],C[1]+30,128,128,'none','stroke="#ffd447" stroke-width="4"')+rays+c(C[0],C[1]+30,54,'#ffe066')+p(`M${C[0]+14} ${C[1]-6} a38 38 0 1 0 0 72 a30 30 0 1 1 0 -72Z`,'#fff3dc',THIN);
  const town=at(1290,820,M.ART.wioska(),1.5)+at(120,800,p('M-150 100 Q-60 -20 40 30 Q140 -10 190 100Z','#a9c27a')+at(-40,30,T.pine(0),2)+at(10,44,T.pine(1),2)+at(100,34,T.leaf(1),2.2));
  return `<image href="${back}" width="${W}" height="${Math.ceil(H/7)*7}" preserveAspectRatio="none"/>`+stars+town+[[180,660,110,34],[1270,640,120,40],[1240,360,90,30],[180,360,120,36]].map((o,i)=>T.puff(o,i+60)).join('')+
    hall+c(...C,R+40,'#a89c88')+each(36,i=>`<path d="M0 ${-R} V${-R-40}" transform="translate(${C}) rotate(${i*10+4})" fill="none" stroke-width="2.4"/>`)+`<clipPath id="wz"><circle cx="${C[0]}" cy="${C[1]}" r="${R}"/></clipPath><g clip-path="url(#wz)">${r(C[0]-R,C[1]-R,R*2,R*2,'#bcc4d2')}${floor}${bricks(C[0]-R,20,R*2,104,'#c3bccb',81)}</g>`+c(...C,R,'none')+
    r(C[0]-R-46,SIDE_Y+2,72,Q-4,'#c6b9a2',NO)+p(`M${C[0]-R-46} ${SIDE_Y} h70 M${C[0]-R-46} ${SIDE_Y+Q} h66`,'none','stroke-width="5"')+star+
    [[640,56],[920,56]].map(([x,y])=>at(x,y,p('M-24 58 V20 A24 24 0 0 1 24 20 V58Z','#4d5a94')+at(2,26,M.DECO.star(),.9))).join('')+
    put([[780,196,O.potions(),1.1],[602,300,O.cauldron(),1.1],[1010,316,O.telescope(),1.25],[1092,470,O.owl()],[560,706,O.desk()],[1024,690,O.shelf(92,2,85)],[790,808,O.chest(false)],[930,792,O.hat(),1.1],[680,800,O.broom()],[1096,590,O.bookpile()]])+
    badge(2,54,SIDE_Y+60)+arrow(106,SIDE_Y+60,180)+
    spot('A',524,230)+spot('B',888,182)+spot('C',962,352)+spot('D',1136,380)+spot('E',560,612)+spot('F',852,790)+spot('G',C[0],C[1]+116);
}
/* ---------- 5 the dungeon and 6 the cave: seven rows of squares ---------- */
const D0=30;
const LOCH=['..#..#..#..','..#..#..#..','...........','#.##.~.##.#','...#.~.#...','.....=.....','...#.~.#...'];
function lochy(){
  const open=(i,j)=>j>=0&&j<7&&i>=0&&i<11&&LOCH[j][i]!=='#', x=i=>X0+i*Q, y=j=>D0+j*Q; let k=r(0,0,W,H,'#8d8072'), hatch='';
  for(let j=0;j<34;j++) for(let i=0;i<44;i++){ const a=i*33+h(i,j,71)*16, b=j*27+h(i,j,72)*12; hatch+=`M${a.toFixed(0)} ${b.toFixed(0)} l${(9+h(i,j,73)*9).toFixed(0)} ${(h(i,j,74)*8-4).toFixed(0)} `; }
  k+=p(hatch,'none','stroke-width="2" stroke-opacity=".35"')+tiles(X0,D0,11,7,'#d8cfbf','#b9ae9b',91,(i,j)=>open(i,j)&&LOCH[j][i]!=='~');
  for(let j=3;j<7;j++) k+=r(x(5),y(j),Q,Q+(j===6?30:0),'#7fb0bd',NO)+each(3,n=>p(`M${x(5)+22+n*8} ${y(j)+24+n*36} q12 -9 24 0 t24 0 t24 0`,'none','stroke="#e4f1f2" stroke-width="4"'));
  k+=p(`M${x(5)} ${y(3)} V${H} M${x(6)} ${y(3)} V${H}`,'none','stroke-width="4"');
  /* a front wall wherever rock stands above a floor */
  for(let j=-1;j<6;j++) for(let i=0;i<11;i++) if(!open(i,j)&&open(i,j+1)&&j>=0) k+=bricks(x(i),y(j+1)-56,Q,56,'#a89b88',i+j*11)+r(x(i),y(j+1),Q,12,INK,SH);
  let edge=''; for(let j=0;j<7;j++) for(let i=0;i<11;i++) if(open(i,j)){ if(!open(i-1,j)) edge+=`M${x(i)} ${y(j)} v${Q} `; if(!open(i+1,j)&&!(j===5&&i===10)) edge+=`M${x(i+1)} ${y(j)} v${Q} `; if(!open(i,j-1)) edge+=`M${x(i)} ${y(j)} h${Q} `; if(!open(i,j+1)) edge+=`M${x(i)} ${y(j+1)} h${Q} `; }
  k+=p(edge,'none','stroke-width="6"')+r(x(11),y(5),X0,Q,'#4a4038')+p(`M${x(11)} ${y(5)} h40 M${x(11)} ${y(5)+Q} h40`,'none','stroke-width="6"');
  const bars=(i)=>{ const a=x(i), b=y(2); return each(5,n=>p(`M${a+12+n*22} ${b+4} v-86`,'none','stroke-width="8"')+p(`M${a+12+n*22} ${b+4} v-86`,'none','stroke="#aab4bc" stroke-width="3.4"'))+p(`M${a} ${b-82} h120 M${a} ${b-6} h120`,'none','stroke-width="8"')+p(`M${a} ${b-82} h120 M${a} ${b-6} h120`,'none','stroke="#aab4bc" stroke-width="3.4"'); };
  const bridge=r(x(5)-10,y(5)+18,Q+20,Q-36,'#b0703a')+each(6,n=>p(`M${x(5)+10+n*20} ${y(5)+18} v${Q-36}`,'none',THIN))+p(`M${x(5)-12} ${y(5)+16} h${Q+24} M${x(5)-12} ${y(5)+Q-16} h${Q+24}`,'none','stroke-width="8"');
  return k+bridge+p(`M${x(5)} ${y(3)} h120`,'none','stroke-width="9"')+at(x(2),y(4),O.web(),.9)+`<g transform="translate(${x(11)} ${y(4)}) scale(-.85 .85)">${O.web()}</g>`+
    put([[160,146,O.stairsUp()],[474,136,O.bed()],[596,150,O.bucket()],[840,136,O.bed()],[934,240,O.bones(),1.2],[1192,146,O.barrel(),.85],[1262,150,O.crate(),.9],[1322,156,O.sack(),.9],[1318,252,O.sack('#e8c470')],
      [84,630,O.barrel()],[150,622,O.barrel()],[90,846,O.crate(),1.1],[180,850,O.sack()],[350,846,O.weapons(),.8],[1250,632,O.chest(true),1.1],[1060,846,O.chest(false),.8],[1190,850,O.armour(),.85],
      [100,390,O.bones(),1.1],[460,630,O.mousehole()]])+
    bars(3)+bars(6)+bars(9)+[[340,264],[700,264],[1060,264]].map(([a,b])=>at(a,b,O.torch(),.68)).join('')+
    badge(2,160,186)+badge(6,W-X0-36,y(5)+60)+arrow(W-19,y(5)+60,0)+
    spot('A',540,196)+spot('B',900,196)+spot('C',1244,202)+spot('D',508,662)+spot('E',220,568)+spot('F',700,618)+spot('G',1172,560);
}
function jaskinia(){
  const P=[[-40,632],[90,622],[130,520],[92,390],[120,220],[270,110],[450,130],[600,70],[790,60],[930,120],[1100,70],[1270,140],[1330,290],[1300,440],[1340,600],[1290,750],[1130,800],[1126,960],[1002,960],[1000,812],[840,834],[640,800],[460,846],[260,820],[130,770],[90,750],[-40,752]];
  let d=`M${P[0]}`; for(let i=1;i<P.length;i++){ const a=P[Math.max(0,i-2)],b=P[i-1],q=P[i],z=P[Math.min(P.length-1,i+1)]; d+=` C${b[0]+(q[0]-a[0])/6} ${b[1]+(q[1]-a[1])/6} ${q[0]-(z[0]-b[0])/6} ${q[1]-(z[1]-b[1])/6} ${q}`; } d+='Z';
  const back=wash(W,H,7,(x,y)=>{ const t=T.fbm(x/170,y/170,941), a=hex('#e2d6bf'), b=hex('#bfb198'), g=Math.max(0,1-Math.hypot(x-700,y-230)/330)*.75; return a.map((v,i)=>{ const q=v+(b[i]-v)*t; return q+([255,226,120][i]-q)*g; }); });
  let hatch=''; for(let j=0;j<34;j++) for(let i=0;i<44;i++){ const a=i*33+h(i,j,75)*16, b=j*27+h(i,j,76)*12; hatch+=`M${a.toFixed(0)} ${b.toFixed(0)} l${(9+h(i,j,77)*9).toFixed(0)} ${(h(i,j,78)*8-4).toFixed(0)} `; }
  let grid=''; for(let i=0;i<=11;i++) grid+=`M${X0+i*Q} 0 V${H} `; for(let j=0;j<=7;j++) grid+=`M0 ${D0+j*Q} H${W} `;
  const lake='M1010 190 C1040 130 1230 130 1262 210 C1290 290 1240 350 1160 340 C1090 380 980 320 1010 190Z';
  let peb=''; for(let i=0;i<60;i++){ const x=100+h(i,1,95)*1200,y=130+h(i,2,95)*680; peb+=e(x.toFixed(0),y.toFixed(0),(5+h(i,3,95)*7).toFixed(1),(3+h(i,4,95)*4).toFixed(1),'#c5b69b','stroke-width="1.6" stroke-opacity=".6"'); }
  return r(0,0,W,H,'#8d8072')+p(hatch,'none','stroke-width="2" stroke-opacity=".35"')+`<path d="${d}" fill="none" stroke="#6b6054" stroke-width="52" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#a89b88" stroke-width="36"/><clipPath id="js"><path d="${d}"/></clipPath><g clip-path="url(#js)"><image href="${back}" width="${W}" height="${Math.ceil(H/7)*7}" preserveAspectRatio="none"/>${peb}${p(grid,'none','stroke-width="2.6" stroke-dasharray="9 11" stroke-opacity=".5"')}${p(lake,'#7fb0bd','stroke-width="5"')}${p('M1060 220 q14 -10 28 0 t28 0 t28 0 M1110 280 q14 -10 28 0 t28 0 M1160 190 q12 -9 24 0 t24 0','none','stroke="#e4f1f2" stroke-width="4"')}${at(1120,252,M.DECO.fish(),.9)}</g><path d="${d}" fill="none" stroke-width="6"/>`+
    put([[700,250,O.lightstone(),1.15],[300,282,O.trollbed(),1.05],[640,560,O.campfire(),1.15],[350,540,O.trolltable()],[1010,150,O.crystal('#b9a6f5'),.9],[1290,330,O.crystal('#8fe0f0'),.95],[1262,370,O.crystal('#f5a9d3'),.6],[180,452,O.crystal('#8fe0f0'),.7],[930,690,O.mushrooms()],[850,790,O.mushrooms('#7ad0e0'),1.05],[1240,560,O.mushrooms('#b79bf0'),.9],
      [1212,744,O.chest(true),.85],[560,776,O.bones(),1.2],[310,786,O.sack()],[370,792,O.barrel(),.8],[480,250,O.crate(at(0,-52,p('M-22 0 L-12 -30 H12 L22 0Z','#d9574a',THIN)+c(0,-34,6,'#ffd447',THIN))),.9]])+
    [[520,64],[880,54],[64,330]].map(([a,b])=>at(a,b,O.bat(),1)).join('')+
    badge(5,92,D0+5*Q+60)+arrow(38,D0+5*Q+60,180)+arrow(1064,868,90)+
    spot('A',800,196)+spot('B',300,310)+spot('C',470,500)+spot('D',736,556)+spot('E',990,270)+spot('F',984,664)+spot('G',1284,700);
}

/* ---------- names, connections and what the game master can do there ---------- */
const LOK=[
  {k:'dziedziniec',name:'Zamek: dziedziniec',draw:dziedziniec,tip:'Drzwi do zamku prowadzą na kartkę 2. Brama na dole wychodzi na dużą mapę.',
   who:'kowal, troje kupców, stajenny, strażnik przy bramie',
   spots:['Kuźnia. Kowal naprawi albo ulepszy jedną rzecz. Najpierw trzeba dmuchać w miech: 5 głębokich oddechów. Bohater dostaje +1 do następnego rzutu na Siłę.',
     'Stragan z owocami. Kupiec prosi: „Ułóż mi owoce, w każdym rzędzie jeden więcej”. W nagrodę 2 monety.',
     'Stragan z miksturami. Mikstura serduszek kosztuje 5 monet. Targowanie: Serce 4+ i cena spada do 4.',
     'Stragan z chlebem i serem. Kanapka bohatera za 2 monety. Kto zna rymowankę, dostaje ją za darmo.',
     'Studnia. Wrzuć monetę i szepnij życzenie. Ze środka odpowiada echo, albo ktoś, kto tam mieszka.',
     'Stajnia i wóz. Koń nie chce ruszyć. Serce 3+: zgadnij, czego mu brakuje.',
     'Plac ćwiczeń. Rzuć miękką piłką do celu (kosza) trzy razy. Dwa trafienia: rycerze biją brawo.']},
  {k:'tronowa',name:'Sala tronowa',draw:tronowa,tip:'Drzwi: 3 biblioteka, 4 wieża czarodzieja, 1 dziedziniec. Schody w dół: 5 lochy.',
   who:'król i królowa, strażnik, kucharz, pies Burek',
   spots:['Trony. Ukłoń się i przedstaw bohatera: imię, klasa i co lubi. Tu dostajecie misje i nagrody.',
     'Poduszka na koronę. Jest pusta! (patrz: Zaginiona korona)',
     'Zbroja. Ktoś w niej chrapie. Spryt 4+: obudź go tak, żeby się nie przestraszył.',
     'Kominek. Za obluzowaną cegłą leży list. Do kogo? Dziecko decyduje.',
     'Uczta. Rozłóżcie jedzenie dla 4 gości po równo (klocki albo prawdziwe chrupki).',
     'Schody do lochów. Strażnik przepuści tego, kto poda hasło. Hasło to imię psa.']},
  {k:'biblioteka',name:'Biblioteka i archiwum',draw:biblioteka,tip:'Wokół okrągłego stołu jest 8 stołków dla rycerzy. Drzwi: 2 sala tronowa.',
   who:'rycerze przy stole, bibliotekarka, kot Kleks',
   spots:['Okrągły stół. Posadźcie rycerzy. Kłócą się, dokąd jechać. Każdy mówi jedno zdanie, a dziecko decyduje.',
     'Zwoje. Znajdź zwój, który zaczyna się na tę samą literę co imię bohatera.',
     'Globus. Zakręć i pokaż palcem. Kto tam mieszka?',
     'Wielka księga. Brakuje końca bajki. Dziecko go wymyśla, a Mistrz Gry zapisuje.',
     'Fotel. Kot śpi na ważnej mapie. Serce 3+: weź mapę i nie obudź kota.',
     'Zamknięty kufer. Szyfr: ile stołków stoi przy stole? (8) W środku 3 monety.',
     'Tajny regał. Pociągnij czerwoną książkę: przejście prosto do wieży (4).']},
  {k:'wieza',name:'Wieża czarodzieja',draw:wieza,tip:'Wieża jest tak wysoka, że widać z niej chmury. Drzwi: 2 sala tronowa.',
   who:'czarodziej albo czarodziejka, sowa Hu',
   spots:['Kocioł. Wrzucajcie składniki po kolei: czerwony, niebieski, czerwony… Co dalej?',
     'Mikstury. Wybierz jedną i rzuć k6: 1–2 kichasz bąbelkami, 3–4 mówisz szeptem, 5–6 jedno serduszko wraca.',
     'Teleskop. Zrób lunetę z dłoni. Co widać za oknem naprawdę, a co w Krainie?',
     'Sowa Hu. Widziała wszystko, ale odpowiada tylko „tak” albo „nie”. Macie 3 pytania.',
     'Kryształowa kula. Pokazuje następne miejsce, do którego pójdzie drużyna.',
     'Skrzynia. Spryt 5+: otwórz ją zaklęciem, które dziecko samo wymyśli.',
     'Zaczarowany dywan. Kto stanie na słońcu, przenosi się na dowolną kartkę.']},
  {k:'lochy',name:'Lochy pod zamkiem',draw:lochy,tip:'Zgaście światło i weźcie latarkę. Schody: 2 sala tronowa. Tunel: 6 Jaskinia Trolla.',
   who:'Król Myszy, zaspany strażnik, duszek, który boi się ciemności',
   spots:['Cela z duszkiem. Duszek sam się tu zatrzasnął. Serce 3+: pociesz go, a poświeci wam w ciemności.',
     'Cela z kością. Komu ją zanieść? (Burek z sali tronowej się ucieszy.)',
     'Spiżarnia. Zapach sera! Weź kawałek, przyda się u myszy.',
     'Mysia dziura. Mieszka tu Król Myszy. Rozmawia tylko z tymi, którzy piszczą.',
     'Beczki. W jednej coś stuka. Stuknij tyle samo razy i sprawdź, kto odpowie.',
     'Mostek. Skrzypi! Przejdź na palcach, pole po polu. Psikus: chlup, mokre buty.',
     'Skarbiec. Kufer z monetami. Każdy bohater bierze tyle, ile wypadnie na k4, i sam liczy.']},
  {k:'jaskinia',name:'Jaskinia Trolla',draw:jaskinia,tip:'Tunel z lewej prowadzi do lochów (5), a wyjście na dole na dużą mapę.',
   who:'Troll, nietoperze, czasem goście Trolla',
   spots:['Kamienny postument. W przygodzie „Kamień Światła” leży tu kamień. Potem to lampka nocna Trolla.',
     'Łóżko z misiem. Troll nie zaśnie bez kołysanki. Zaśpiewajcie mu.',
     'Stół. Troll częstuje ciasteczkami: są 3, a was jest więcej. Jak podzielić?',
     'Ognisko. Usiądźcie i opowiedzcie, co było najfajniejsze. Jedno serduszko wraca.',
     'Jeziorko. Rybka spełni jedno małe życzenie, jeśli ktoś zrobi rybią minę.',
     'Świecące grzyby. Skacz tylko po polach obok grzybów. Siła 4+.',
     'Skarby Trolla. Guziki, łyżki, kapsle. Wymiana: dziecko daje coś, co błyszczy.']}
];
const QUEST=['Kartka 2: poduszka jest pusta! Król prosi o pomoc. Na dywanie leżą okruszki sera.','Kartka 1: kupiec z serem mówi, że ktoś malutki kupuje u niego codziennie jeden kawałek.','Kartka 3: rycerze kłócą się, kto zawinił. Na zwoju ktoś narysował mysz w koronie.','Kartka 4: sowa Hu odpowiada „tak” albo „nie”. Trzy pytania i wiadomo: lochy!',
  'Kartka 5: Król Myszy ma koronę na głowie. „Też jestem królem, a nikt mi nie zrobił korony!” Zróbcie mu małą, z papieru albo z klocków, a sam odda dużą.','Kartka 2: uczta! Król Myszy siedzi przy stole obok króla. Każdy bohater dostaje gwiazdkę.'];

/* ---------- the pages ---------- */
/* ids differ between copies, because every map is also shown small on the first page */
const drawn=(L,cls,n)=>`<svg class="${cls}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${T.old(L.svg).replace(/(id="|url\(#)(wz|js)/g,`$1$2${n}`)}</g></svg>`;
function pages(page,title){
  LOK.forEach(L=>{ L.svg=L.svg||L.draw(); });
  const num=(i)=>`<i>${i+1}</i>`, SLOT=[[2,2],[2,1],[1,1],[3,1],[1,2],[3,2]];
  const first=page(title('Zamek i jego sekrety','Mapy lokacji: po tych kartkach chodzą figurki.')+
    `<div class="lplan">${LOK.map((L,i)=>`<div style="grid-column:${SLOT[i][0]};grid-row:${SLOT[i][1]}">${drawn(L,'mini','m')}<b>${num(i)}${L.name}</b></div>`).join('')}</div>
     <ul class="lhow"><li>Numer przy drzwiach to numer kartki, na którą się przechodzi. Połóżcie ją dopiero wtedy, gdy drużyna otworzy drzwi.</li><li>Jeden kwadrat to jeden krok. Chodźcie, jak chcecie. Gdy się spieszycie, rzut k6 mówi, ile pól.</li><li>Królem, kupcami i rycerzami są Wasze zabawki. Ustawcie je na mapie.</li><li>Litery to miejsca, gdzie coś się dzieje. Opisy są na dwóch ostatnich stronach.</li></ul>`,'lok');
  const maps=LOK.map((L,i)=>page(`<header><b>${num(i)}${L.name}</b><span>${L.tip}</span></header>`+drawn(L,'lmap','d'),'lok')).join('');
  const card=(L,i)=>`<div class="lcard"><h2>${num(i)}${L.name}</h2><p><b>Kto tu jest:</b> ${L.who}.</p><ol>${L.spots.map((s,n)=>{ const q=s.search(/[.!?]/)+1; return `<li><u>${'ABCDEFG'[n]}</u><span><b>${s.slice(0,q)}</b>${s.slice(q)}</span></li>`; }).join('')}</ol></div>`;
  const gm=page(title('Ściąga Mistrza Gry: zamek','Wybierz 2 lub 3 miejsca na jedną zabawę. Reszta poczeka.')+`<div class="lgm">${LOK.slice(0,3).map(card).join('')}</div>`,'lok')+
    page(title('Ściąga Mistrza Gry: wieża i podziemia','Rzuty: kość cechy bohatera, 3+ łatwe, 4+ zwykłe, 5+ trudne.')+`<div class="lgm">${LOK.slice(3).map((L,i)=>card(L,i+3)).join('')}</div><div class="lquest"><h2>Mała przygoda na start: Zaginiona korona</h2><ol>${QUEST.map(q=>`<li>${q.replace(/^(Kartka \d:)/,'<b>$1</b>')}</li>`).join('')}</ol></div>`,'lok');
  return first+maps+gm;
}
const CSS=`.lok .lmap{width:277mm;height:178.07mm;flex:none;border:.7mm solid ${INK};border-radius:2mm;font-family:Almendra,serif}.lok header i,.lok h2 i,.lplan i{font-style:normal;display:inline-grid;place-items:center;width:1.25em;height:1.25em;border-radius:50%;background:#b5462f;color:#fff;margin-right:.35em;font-size:.82em;line-height:1}
.lplan{width:277mm;display:grid;grid-template-columns:repeat(3,1fr);gap:3mm 4mm}.lplan b{display:flex;align-items:center;font-size:4.6mm;font-weight:800;line-height:1.3;margin-top:1mm}.mini{width:100%;display:block;border:.5mm solid ${INK};border-radius:1.5mm;font-family:Almendra,serif}
.lhow{width:277mm;margin:1mm 0 0;padding:0 0 0 6mm;columns:2;column-gap:10mm;font-size:4.7mm;font-weight:600;line-height:1.3}.lhow li{break-inside:avoid;margin-bottom:1.2mm}
.lgm{width:277mm;display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.lcard,.lquest{border:.4mm solid ${INK};border-radius:2.5mm;padding:2.5mm 3.5mm;font-size:4.15mm;font-weight:600;line-height:1.28}.lgm:last-child .lcard{font-size:4.35mm}.lok h2{margin:0 0 1mm;font-size:5.2mm;font-weight:800;line-height:1.2;display:flex;align-items:center}.lcard p{margin:0 0 1.5mm}.lcard ol{list-style:none;margin:0;padding:0}.lcard li{display:flex;gap:2mm;margin-bottom:1.5mm}.lcard u{flex:none;text-decoration:none;width:5.6mm;height:5.6mm;border:.4mm solid ${INK};border-radius:50%;display:grid;place-items:center;font-weight:800;line-height:1}
.lquest{width:277mm;background:#f6ebcc}.lquest ol{margin:0;padding-left:5mm;columns:2;column-gap:9mm}.lquest li{break-inside:avoid;margin-bottom:.8mm}`;
module.exports={LOK,pages,CSS};
