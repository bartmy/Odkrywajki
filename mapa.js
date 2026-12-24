/* Map drawings for Przygody: the world map (Kraina) and the pieces shared with the printable maps (mapy/build.js).
   Everything is plain SVG text. A place drawing is centred on 0,0 and fits about -55..55 × -66..36, so it can be placed at any size.
   Add a place = add its position in PLACES (index.html) and its drawing in ART under the same key. */
(function(root){
const INK='#4a2c0d';
const p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const c=(x,y,r,f,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const e=(x,y,rx,ry,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
const r=(x,y,w,h,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
const at=(x,y,s,k,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">${k}</g>`;
const NO='stroke="none"', THIN='stroke-width="1.6"';
const eye=(x,y,s=2.4)=>c(x,y,s,INK,NO);
const shade=(d)=>p(d,'#4a2c0d',NO+' opacity=".13"');

/* ---------- small things ---------- */
const D={
  tree:()=>r(-3,2,6,13,'#9a6536')+c(0,-9,15,'#6fae4e')+p('M-8 -8 q4 6 10 4','none',THIN),
  pine:()=>r(-3,6,6,9,'#9a6536')+p('M0 -30 L13 -8 H7 L16 8 H-16 L-7 -8 H-13Z','#4f9150'),
  snowpine:()=>r(-3,6,6,9,'#9a6536')+p('M0 -30 L13 -8 H7 L16 8 H-16 L-7 -8 H-13Z','#7fb3a6')+p('M0 -30 L8 -16 q-4 5 -8 1 q-4 4 -8 -1Z','#fff'),
  palm:()=>p('M-3 16 Q0 0 -4 -14 L2 -15 Q6 0 5 16Z','#b57a42')+p('M-1 -15 Q-20 -24 -24 -6 Q-12 -14 -1 -13Z','#5aa35a')+p('M0 -15 Q18 -26 25 -8 Q12 -14 0 -13Z','#5aa35a')+p('M-1 -15 Q-10 -34 -22 -26 Q-10 -24 -1 -14Z','#76bd5f')+p('M0 -15 Q10 -34 21 -28 Q10 -24 1 -14Z','#76bd5f'),
  cactus:()=>p('M-5 15 V-18 a5 5 0 0 1 10 0 V-2 h5 V-10 a4 4 0 0 1 8 0 V6 H5 V15Z','#6aa84f')+p('M-5 8 h-9 V-6 a3.5 3.5 0 0 1 7 0 V0 h2','#6aa84f'),
  mount:()=>p('M-36 18 L-6 -30 L6 -14 L14 -24 L38 18Z','#c2a987')+shade('M-6 -30 L6 -14 L14 -24 L38 18 H4Z')+p('M-15 -16 L-6 -30 L3 -18 L-3 -12 L-8 -17Z','#fff'),
  snowmount:()=>p('M-36 18 L-6 -30 L6 -14 L14 -24 L38 18Z','#c9dcec')+shade('M-6 -30 L6 -14 L14 -24 L38 18 H4Z')+p('M-19 -9 L-6 -30 L4 -16 L-2 -8 L-9 -14Z','#fff'),
  hill:()=>p('M-34 14 Q0 -26 34 14Z','#b9d27f')+p('M-12 2 q5 -6 10 -6','none',THIN),
  dune:()=>p('M-38 12 Q-6 -22 8 -10 Q24 2 38 12Z','#eab95c')+p('M8 -10 Q-4 0 4 11','none',THIN),
  flower:()=>p('M0 14 V0','none')+[0,72,144,216,288].map(a=>`<circle cx="0" cy="-6" r="4.5" fill="#ff9db5" stroke-width="1.6" transform="rotate(${a})"/>`).join('')+c(0,0,3.6,'#ffd447',THIN),
  rock:()=>p('M-16 10 Q-18 -6 -4 -9 Q12 -12 16 10Z','#b8b0a4')+p('M-4 -9 q3 6 9 6','none',THIN),
  cloud:()=>p('M-30 12 a13 13 0 0 1 2 -25 a18 18 0 0 1 33 -5 a14 14 0 0 1 24 10 a11 11 0 0 1 0 20Z','#fff'),
  wave:()=>p('M-20 0 q5 -8 10 0 t10 0 t10 0 t10 0','none','stroke="#5fa9cd"'),
  star:()=>p('M0 -12 L3.5 -4 L12 -3.5 L5.5 2 L7.5 10.5 L0 6 L-7.5 10.5 L-5.5 2 L-12 -3.5 L-3.5 -4Z','#ffd447'),
  fish:()=>p('M-14 0 Q0 -13 13 0 Q0 13 -14 0Z','#ff9a5c')+p('M-12 0 L-23 -8 V8Z','#ff9a5c')+eye(6,-2,1.8),
  whale:()=>p('M-34 8 Q-38 -20 -6 -20 Q22 -20 28 2 Q36 2 38 -12 Q46 -10 44 -2 Q42 14 24 16 H-22 Q-33 16 -34 8Z','#6f9fd0')+p('M-33 6 Q-14 18 12 14','none',THIN)+eye(-20,-4)+p('M-12 -24 q-2 -12 -11 -10 M-12 -24 q2 -12 11 -10','none','stroke="#fff" stroke-width="3.5"'),
  serpent:()=>p('M-54 12 V-14 q0 -16 14 -16 q15 0 17 11 l-14 3 v28Z','#7cc08b')+p('M-14 12 q0 -26 17 -26 t17 26 h-10 q0 -13 -7 -13 t-7 13Z','#7cc08b')+p('M30 12 q0 -18 12 -18 q8 0 14 -10 q5 14 -5 19 q-8 1 -9 9Z','#7cc08b')+eye(-39,-19)+p('M-47 -29 l-3 -8 l9 6Z','#ffd447',THIN)+p('M-62 14 q5 -6 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0','none','stroke="#5fa9cd"'),
  boat:()=>p('M-22 4 H24 L16 18 H-15Z','#b0703a')+p('M0 4 V-32','none')+p('M3 -30 Q20 -16 18 0 H3Z','#fff')+p('M-3 -24 L-16 0 H-3Z','#ff8d6b'),
  sheep:()=>r(-8,8,3,8,INK,NO)+r(6,8,3,8,INK,NO)+p('M-14 8 a8 8 0 0 1 0 -15 a9 9 0 0 1 14 -5 a9 9 0 0 1 14 6 a7 7 0 0 1 0 14Z','#fff')+e(-15,-3,6,7,'#7a6a63')+c(-17,-4,1.3,'#fff',NO),
  footprint:()=>e(0,0,5,7,INK,NO)
};

/* ---------- the places ---------- */
const flag=(x,y,f)=>p(`M${x} ${y} V${y-16}`)+p(`M${x} ${y-16} L${x+13} ${y-11.5} L${x} ${y-7}Z`,f);
const house=(x,y,w,h,f,roof)=>r(x,y-h,w,h,f)+p(`M${x-4} ${y-h} L${x+w/2} ${y-h-w*.6} L${x+w+4} ${y-h}Z`,roof)+r(x+w/2-3.5,y-11,7,11,'#8a5a33',THIN);
const crenel=(x,y,w,f,n=3)=>{const u=w/(n*2-1); let d=`M${x} ${y} V${y-8}`; for(let i=0;i<n;i++){ d+=` h${u} ${i<n-1?`v5 h${u} v-5`:''}`; } return p(d+` V${y}Z`,f);};
const isle=(f='#f0dba0')=>p('M-47 25 Q-40 9 -8 10 Q30 6 46 23 Q30 34 0 34 Q-34 35 -47 25Z',f);
const crystal=(x,y,w,h,f)=>p(`M${x} ${y} L${x-w} ${y-h*.25} L${x-w*.7} ${y-h*.8} L${x} ${y-h} L${x+w*.7} ${y-h*.8} L${x+w} ${y-h*.25}Z`,f)+p(`M${x} ${y-h} L${x-w*.1} ${y-h*.3} L${x} ${y}`,'none',THIN);
const ART={
  zamek:()=>p('M-52 30 Q0 10 52 30 Q0 40 -52 30Z','#a9ca6f')+
    r(-34,-6,68,34,'#ddd2c0')+crenel(-34,-4,68,'#ddd2c0',5)+
    r(-14,-36,28,40,'#ebe2d2')+p('M-18 -36 L0 -60 L18 -36Z','#d9574a')+c(0,-24,6.5,'#ffd447')+p('M-11 -24 h-3 M11 -24 h3','none',THIN)+
    r(-48,-20,20,49,'#ebe2d2')+p('M-51 -20 L-38 -41 L-25 -20Z','#5a8fd0')+r(28,-20,20,49,'#ebe2d2')+p('M25 -20 L38 -41 L51 -20Z','#5a8fd0')+
    r(-41,-10,6,9,INK,NO)+r(35,-10,6,9,INK,NO)+p('M-10 29 V14 a10 10 0 0 1 20 0 V29Z','#8a5a33')+p('M-4 28 V6 M4 28 V6 M-10 18 H10','none',THIN)+flag(0,-59,'#ffd447'),
  las:()=>e(0,24,52,11,'#8fbd62',NO)+at(-30,-6,1.1,D.pine())+at(30,-8,1.1,D.pine())+at(0,-22,1.35,D.pine())+at(-42,14,1,D.tree())+at(41,14,1,D.tree())+
    p('M-8 34 Q8 26 -3 20 Q-12 14 2 8 L7 9 Q-2 15 8 20 Q18 28 7 34Z','#ecd59a',THIN)+at(-20,12,1.05,D.tree())+at(22,14,1.05,D.pine())+
    c(-23,0,3.6,'#fff',THIN)+c(-15,0,3.6,'#fff',THIN)+eye(-23,0,1.5)+eye(-15,0,1.5)+p('M-20 3 l1 3 l1 -3','#ffb03a',THIN),
  wioska:()=>e(0,20,52,14,'#a9ca6f',NO)+house(-47,16,25,20,'#fbe9c6','#d9574a')+house(-14,8,28,23,'#fdf3dc','#e08a3c')+house(22,16,25,20,'#fbe9c6','#5a8fd0')+
    p('M8 -28 v-8 h6 v13','#c98f6b',THIN)+p('M-52 32 Q0 16 52 32 L46 40 Q0 27 -46 40Z','#7fc4e6')+
    p('M-16 30 Q0 14 16 30 L16 38 Q0 23 -16 38Z','#b0703a')+p('M-9 25 v7 M0 22 v7 M9 25 v7','none',THIN),
  gora:()=>p('M-54 30 L-24 -20 L-12 -8 L6 -46 L24 -10 L32 -18 L54 30Z','#c2a987')+shade('M6 -46 L24 -10 L32 -18 L54 30 H12 L2 2Z')+p('M-5 -24 L6 -46 L17 -24 L10 -17 L5 -25 L0 -16Z','#fff')+
    p('M-31 -9 L-24 -20 L-15 -11 L-21 -5Z','#fff')+p('M6 -46 V-64','none')+p('M6 -64 H26 L20 -57 L26 -50 H6Z','#d9574a')+at(14,-57,.42,D.star())+
    p('M-22 30 Q-6 22 -14 14 Q-20 6 -6 0','none','stroke="#fff3cf" stroke-width="4" stroke-dasharray="5 6"'),
  jaskinia:()=>p('M-52 30 Q-56 -8 -30 -18 Q-20 -46 6 -42 Q34 -40 38 -14 Q56 -4 52 30Z','#a9a197')+shade('M6 -42 Q34 -40 38 -14 Q56 -4 52 30 H30 Q34 -20 6 -42Z')+
    p('M-26 30 Q-30 -14 0 -16 Q30 -14 26 30Z','#3b2b22')+c(-8,6,6,'#ffe88a',THIN)+c(9,6,6,'#ffe88a',THIN)+eye(-7,7,2.6)+eye(8,7,2.6)+p('M-7 19 q8 6 15 0','none','stroke="#ffe88a"')+
    p('M-38 2 q6 -8 13 -8 M30 -18 q-6 -6 -12 -6','none',THIN)+at(-42,26,.7,D.rock())+at(42,27,.6,D.rock()),
  laka:()=>p('M-54 30 Q-30 -8 4 4 Q34 -8 54 30Z','#b9d86f')+c(28,-34,13,'#ffd447')+p('M28 -54 v-6 M46 -34 h7 M41 -48 l4 -4 M15 -48 l-4 -4 M10 -34 h-5','none')+
    at(-32,8,1.2,D.flower())+at(-8,0,1.5,D.flower().replace(/#ff9db5/g,'#fff'))+at(18,8,1.25,D.flower().replace(/#ff9db5/g,'#b79bf0'))+at(38,18,.95,D.flower())+at(4,22,.9,D.flower().replace(/#ff9db5/g,'#ff8d6b'))+
    p('M-30 -28 q-14 -14 -14 1 q1 9 14 3 q13 6 14 -3 q0 -15 -14 -1Z','#ffb03a')+p('M-30 -31 v10','none'),
  bagno:()=>e(0,18,53,18,'#7dbf9d')+e(0,18,40,11,'#9bd3b4',NO)+e(-32,20,11,5,'#5aa35a',THIN)+e(34,25,10,4.5,'#5aa35a',THIN)+
    p('M-44 14 V-26 M-36 12 V-16 M42 10 V-24','none')+r(-47,-32,6,15,'#8a5a33','rx="3"')+r(-39,-22,6,13,'#8a5a33','rx="3"')+r(39,-32,6,15,'#8a5a33','rx="3"')+
    e(0,20,26,7,'#5aa35a')+p('M-20 17 Q-24 -12 0 -13 Q24 -12 20 17 Q0 23 -20 17Z','#7cc653')+c(-11,-14,8,'#7cc653')+c(11,-14,8,'#7cc653')+c(-11,-15,4.5,'#fff',THIN)+c(11,-15,4.5,'#fff',THIN)+eye(-10,-15)+eye(10,-15)+p('M-12 2 Q0 11 12 2','none')+
    p('M-9 -23 L-11 -37 L-4 -30 L0 -39 L4 -30 L11 -37 L9 -23Z','#ffd447'),
  labirynt:()=>p('M-50 -2 L0 -30 L50 -2 L0 30Z','#e9d3a1')+p('M-50 -2 V8 L0 40 L50 8 V-2 L0 30Z','#a1968a')+
    ['M-38 -2 L0 -23 L38 -2 L6 18 M-6 18 L-38 -2','M-25 -2 L0 -15.5 L25 -2 M16 3 L0 13 L-18 2','M-11 -2 L0 -8 L11 -2 L0 5'].map(d=>p(d,'none','stroke-width="9"')+p(d,'none','stroke="#c5bbae" stroke-width="5"')).join('')+
    p('M0 -4 V-34','none')+p('M0 -34 L16 -28 L0 -22Z','#d9574a'),
  smocza:()=>p('M-54 30 L-22 -14 H22 L54 30Z','#b98f78')+shade('M6 -14 H22 L54 30 H18Z')+p('M-24 -12 Q0 -2 24 -12 Q0 -22 -24 -12Z','#7d5a4b')+
    p('M-12 -14 Q-40 -44 -46 -20 Q-36 -26 -34 -16 Q-26 -24 -20 -11Z','#8fd07a')+p('M16 -14 Q42 -46 48 -22 Q38 -27 36 -17 Q28 -24 22 -11Z','#8fd07a')+
    p('M-13 -9 Q-16 -32 -6 -40 Q-18 -44 -14 -53 Q-4 -64 10 -56 Q20 -54 20 -46 Q18 -40 8 -40 Q18 -26 15 -9Z','#5fb356')+p('M-3 -10 Q-4 -26 4 -34 Q11 -24 9 -10Z','#f5e6a8',THIN)+
    c(2,-51,3.4,'#fff',THIN)+eye(3,-51,1.6)+eye(17,-49,1.2)+p('M-10 -57 l-6 -8 l10 3 M-1 -61 l1 -7 l6 6','#ffd447',THIN)+
    e(-30,18,7,9,'#fff4d6')+c(-32,15,1.7,'#5fb356',NO)+c(-28,20,1.7,'#5fb356',NO)+p('M2 30 L10 10 L16 20 L22 12','none',THIN),
  port:()=>p('M-54 32 Q-50 12 -20 14 L-6 32Z','#e9d3a1')+p('M-8 32 Q0 24 8 30 T26 30 T46 28 L52 36 H-10Z','#7fc4e6',THIN)+
    p('M-42 18 L-37 -32 H-21 L-16 18Z','#fff')+p('M-40.5 4 L-39 -9 H-19 L-17.5 4Z','#d9574a')+p('M-38 -20 L-37 -32 H-21 L-20 -20Z','#d9574a')+r(-37,-46,16,14,'#ffe88a')+p('M-40 -46 L-29 -59 L-18 -46Z','#5a8fd0')+p('M-46 -40 l-8 -3 M-46 -34 l-8 3 M-12 -40 l8 -3 M-12 -34 l8 3','none','stroke="#ffb03a"')+
    p('M-16 20 H16 V25 H-16Z','#b0703a')+p('M-8 25 v8 M8 25 v8','none')+at(31,8,.95,D.boat()),
  morze:()=>p('M-54 26 q6 -9 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 L50 38 H-50Z','#6db7dd','stroke="#3f8fb8"')+
    p('M-38 4 H-22 V10 H24 V2 H42 Q38 26 26 28 H-24 Q-36 24 -38 4Z','#b0703a')+p('M-34 16 H36','none',THIN)+c(-14,20,3,'#ffe88a',THIN)+c(2,20,3,'#ffe88a',THIN)+c(18,20,3,'#ffe88a',THIN)+
    p('M0 10 V-58 M-24 8 V-34','none')+p('M-18 -50 H22 Q30 -26 22 -6 H-18 Q-10 -26 -18 -50Z','#fff8e8')+
    p('M-1 -41 H9 V-25 Q18 -23 17 -17 Q16 -13 4 -14 Q-2 -14 -1 -22Z','#d9574a')+p('M-1 -36 H9','none','stroke="#fff" stroke-width="3"')+p('M0 -58 L16 -54 L0 -50Z','#3b2b22')+
    p('M-26 -30 Q-46 -14 -42 2 H-26Z','#ffe1b0'),
  malpy:()=>isle()+at(-25,-6,1.5,D.palm())+at(34,2,1,D.palm())+c(-7,2,6.5,'#a8703f')+c(23,2,6.5,'#a8703f')+c(-7,2,3,'#f4cfa0',NO)+c(23,2,3,'#f4cfa0',NO)+c(8,0,15,'#a8703f')+p('M8 -7 Q0 -13 -2 -3 Q-4 10 8 11 Q20 10 18 -3 Q16 -13 8 -7Z','#f4cfa0',THIN)+eye(3,-2)+eye(13,-2)+p('M2 5 q6 5 12 0','none',THIN)+
    p('M-6 24 Q8 34 24 20 Q12 24 -4 18Z','#ffd447'),
  mgly:()=>isle('#cfcabb')+p('M-30 14 L-22 -22 L-6 -4 L6 -38 L22 -8 L30 14Z','#9b978f')+shade('M6 -38 L22 -8 L30 14 H10Z')+eye(-3,-3,2)+eye(7,-3,2)+p('M-3 5 q5 -4 10 0','none',THIN)+
    ['M-50 8 Q-30 -4 -12 6 T26 6 T50 2','M-44 -14 Q-28 -24 -10 -14 T24 -16 T46 -20','M-34 -36 Q-18 -44 -4 -36 T30 -38'].map(d=>p(d,'none','stroke-width="11"')+p(d,'none','stroke="#f2f1ee" stroke-width="7.5"')).join(''),
  skarb:()=>isle()+at(-32,-3,1.3,D.palm())+p('M-14 8 H28 V26 H-14Z','#b0703a')+p('M-14 8 Q-20 -14 -8 -18 H22 Q34 -14 28 8Z','#8a5a33')+p('M-11 6 Q-14 -6 -6 -8 H20 Q28 -6 25 6Z','#3b2b22',THIN)+
    [[-5,4],[2,0],[9,3],[16,0],[21,4],[5,6],[13,7]].map(([x,y])=>c(x,y,4.3,'#ffd447',THIN)).join('')+r(-14,9,42,6,'#c98444',THIN)+r(3,10,8,10,'#ffd447',THIN)+p('M34 14 l11 11 m0 -11 l-11 11','none','stroke="#d9413a" stroke-width="5"')+at(-6,-32,.6,D.star())+at(26,-36,.8,D.star()),
  zatoka:()=>e(0,22,53,14,'#a9d8ee',NO)+p('M-48 22 L-34 10 H34 L48 20 L32 32 H-30Z','#fff')+p('M-48 22 L-30 32 H32 L48 20 V27 L32 39 H-30 L-48 29Z','#bcdcee')+
    p('M-16 18 Q-22 -32 0 -34 Q22 -32 16 18 Q0 25 -16 18Z','#3d4a63')+p('M-10 17 Q-15 -8 0 -12 Q15 -8 10 17 Q0 21 -10 17Z','#fff',THIN)+p('M-9 -17 a6 6 0 0 1 9 -5 a6 6 0 0 1 9 5 q0 7 -9 7 t-9 -7Z','#fff',NO)+eye(-5,-19)+eye(5,-19)+p('M-4 -15 H4 L0 -9Z','#ffb03a',THIN)+
    p('M-17 -4 Q-30 4 -26 12 M17 -4 Q30 -12 28 -18','none','stroke-width="6" stroke="#3d4a63"')+e(-7,21,6,3,'#ffb03a',THIN)+e(7,21,6,3,'#ffb03a',THIN)+
    p('M-14 -10 Q0 -3 14 -10 L14 -4 Q0 3 -14 -4Z','#d9574a',THIN)+at(37,8,.7,D.fish()),
  lodowe:()=>p('M-55 30 L-34 -16 L-22 0 L2 -58 L22 -14 L34 -28 L55 30Z','#c3dbee')+shade('M2 -58 L22 -14 L34 -28 L55 30 H14 L4 0Z')+p('M-10 -28 L2 -58 L15 -29 L8 -20 L2 -30 L-4 -18Z','#fff')+p('M-41 -1 L-34 -16 L-26 -5 L-32 3Z','#fff')+p('M27 -18 L34 -28 L40 -13 L34 -8Z','#fff')+
    [[-38,-42],[-22,-54],[28,-52],[44,-40]].map(([x,y])=>p(`M${x-5} ${y} h10 M${x} ${y-5} v10 M${x-3.5} ${y-3.5} l7 7 M${x+3.5} ${y-3.5} l-7 7`,'none','stroke="#6ea6cc" stroke-width="2"')).join('')+at(-40,18,.65,D.snowpine())+at(38,19,.65,D.snowpine()),
  grota:()=>p('M-54 30 Q-58 -20 -26 -30 Q-4 -52 24 -32 Q56 -22 54 30Z','#dbeaf5')+shade('M24 -32 Q56 -22 54 30 H34 Q38 -16 24 -32Z')+p('M-32 30 Q-36 -16 0 -20 Q36 -16 32 30Z','#33507c')+
    crystal(-16,29,8,34,'#8fe0f0')+crystal(14,29,9,38,'#b9a6f5')+crystal(0,31,7,24,'#f5a9d3')+p('M-22 -12 l4 12 l4 -15 M8 -19 l4 11 l4 -8','#fff',THIN)+at(-40,-38,.5,D.star())+at(38,-42,.6,D.star()),
  pustynia:()=>p('M-54 28 Q-24 -6 4 10 Q30 -4 54 28 Q0 38 -54 28Z','#f0c065')+p('M4 10 Q-8 20 2 32','none',THIN)+at(-38,2,1.05,D.cactus())+
    r(-15,-54,34,7,'#b0703a','rx="2"')+r(-15,15,34,7,'#b0703a','rx="2"')+p('M-11 -47 H15 Q15 -26 5 -16 Q15 -6 15 15 H-11 Q-11 -6 -1 -16 Q-11 -26 -11 -47Z','#e6f5fa')+p('M-9 -34 H13 Q11 -24 2 -17 Q-7 -24 -9 -34Z','#e79a35',NO)+p('M-10 13 Q2 -8 14 13Z','#e79a35',NO)+p('M2 -16 V4','none','stroke="#e79a35" stroke-width="2"')+at(41,18,.7,D.rock()),
  oaza:()=>e(0,24,53,13,'#b9d27f',NO)+e(-18,26,27,9,'#7fc4e6')+at(-36,-8,1.5,D.palm())+
    p('M4 26 V6 M12 26 V8 M30 26 V8 M37 26 V6','none','stroke-width="6"')+p('M4 26 V6 M12 26 V8 M30 26 V8 M37 26 V6','none','stroke="#d9a563" stroke-width="2.5"')+
    p('M0 8 Q-2 -8 8 -8 Q14 -26 22 -10 Q30 -26 36 -8 Q44 -4 40 9 Q20 14 0 8Z','#d9a563')+p('M4 0 Q-14 4 -12 -20 Q-26 -18 -25 -26 Q-20 -36 -6 -32 Q-2 -12 8 -9Z','#d9a563')+eye(-13,-26,1.9)+p('M-24 -22 q4 2 7 1','none',THIN)+p('M-6 -32 l3 -5 l2 7','#d9a563',THIN),
  wieza:()=>p('M-40 32 Q0 16 40 32Z','#f0c065')+p('M-19 28 L-15 -20 H15 L19 28Z','#e0b17a')+shade('M4 -20 H15 L19 28 H6Z')+r(-20,-46,40,30,'#f3d9a8')+p('M-25 -46 L0 -66 L25 -46Z','#8a63c0')+c(0,-31,12,'#fff')+p('M0 -31 V-39 M0 -31 L6 -28','none')+[0,90,180,270].map(a=>`<circle cx="0" cy="-41" r="1.2" fill="${INK}" stroke="none" transform="rotate(${a} 0 -31)"/>`).join('')+
    p('M-6 28 V16 a6 6 0 0 1 12 0 V28Z','#8a5a33')+r(-4,-9,8,12,'#fff3cf',THIN)+c(-36,18,8,'#c9a24e',THIN)+c(-36,18,2.5,'#fff',THIN)+c(37,20,6,'#c9a24e',THIN)+c(37,20,2,'#fff',THIN),
  gniazdo:()=>p('M-30 32 L-20 -4 H18 L32 32Z','#b5a28c')+shade('M4 -4 H18 L32 32 H12Z')+p('M-34 -12 Q-30 6 0 6 Q30 6 34 -12Z','#9a6536')+p('M-30 -8 L-10 4 M-16 -10 L10 5 M4 -10 L24 0 M30 -8 L12 4','none',THIN)+
    p('M-16 -12 Q-42 -20 -50 -44 Q-30 -40 -12 -28Z','#7a5636')+p('M16 -12 Q42 -20 50 -44 Q30 -40 12 -28Z','#7a5636')+p('M-15 -10 Q-18 -34 0 -36 Q18 -34 15 -10Z','#8d6540')+c(0,-41,13,'#fff')+eye(-5,-43)+eye(5,-43)+p('M-4 -38 H4 L0 -29Z','#ffb03a')+p('M-11 -48 l8 2 M11 -48 l-8 2','none')+e(-20,-12,6,7,'#fff4d6',THIN)+e(21,-12,6,7,'#fff4d6',THIN),
  chmurna:()=>['#e8574f','#ffb03a','#ffe066','#7cc653','#5a9fe0'].map((f,i)=>p(`M${-40+i*5.5} 4 A${40-i*5.5} ${44-i*5.5} 0 0 1 ${40-i*5.5} 4`,'none',`stroke="${f}" stroke-width="6"`)).join('')+p('M-43 4 A43 47 0 0 1 43 4 M-15.5 4 A15 19 0 0 1 15.5 4','none',THIN)+
    p('M-40 32 a15 15 0 0 1 -2 -29 a17 17 0 0 1 28 -5 a18 18 0 0 1 30 2 a15 15 0 0 1 26 5 a14 14 0 0 1 -2 27Z','#fff')+at(-14,8,.8,D.sheep())+at(18,14,.8,D.sheep(),1),
  burza:()=>r(-22,-34,44,30,'#8c86b5')+crenel(-22,-32,44,'#8c86b5',4)+r(-34,-42,16,38,'#a39dca')+p('M-37 -42 L-26 -60 L-15 -42Z','#5d5690')+r(18,-42,16,38,'#a39dca')+p('M15 -42 L26 -60 L37 -42Z','#5d5690')+r(-29,-34,6,8,'#ffe88a',THIN)+r(23,-34,6,8,'#ffe88a',THIN)+p('M-7 -4 V-16 a7 7 0 0 1 14 0 V-4Z','#3b2b22')+
    p('M-40 18 a13 13 0 0 1 -2 -25 a16 16 0 0 1 27 -4 a18 18 0 0 1 30 1 a14 14 0 0 1 25 5 a12 12 0 0 1 -1 23Z','#9aa7bd')+p('M-22 16 h13 l-6 9 h9 l-18 16 l5 -13 h-9Z','#ffd447')+p('M20 16 h12 l-6 8 h9 l-17 15 l5 -12 h-9Z','#ffd447'),
  /* second views, used only on the adventure maps */
  olbrzym:()=>p('M-54 32 L-44 -6 L-30 -14 Q-30 -56 2 -58 Q32 -56 32 -14 L46 -6 L54 32Z','#c3dbee')+shade('M2 -58 Q32 -56 32 -14 L46 -6 L54 32 H22 Q30 -30 2 -58Z')+p('M-28 -30 Q-26 -57 2 -58 Q28 -57 30 -30 Q22 -40 14 -32 Q6 -42 -2 -32 Q-12 -42 -18 -31 Q-24 -38 -28 -30Z','#fff')+
    c(-11,-20,6,'#fff',THIN)+c(13,-20,6,'#fff',THIN)+eye(-10,-19,2.7)+eye(12,-19,2.7)+p('M-20 -30 l12 3 M22 -30 l-12 3','none')+e(1,1,14,10,'#33507c')+p('M-10 -5 l3 7 l3 -9 M4 -8 l3 9 l4 -7','#fff',THIN)+p('M-40 32 V14 M40 32 V14','none'),
  brama:()=>p('M-54 30 Q-20 14 10 22 Q36 14 54 30 Q0 40 -54 30Z','#f0c065')+r(-44,-34,17,58,'#e0b17a')+r(27,-34,17,58,'#e0b17a')+r(-50,-50,100,17,'#f3d9a8')+p('M-44 -12 h17 M-44 6 h17 M27 -20 h17 M27 0 h17','none',THIN)+c(0,-41.5,5,'#ffd447',THIN)+
    p('M-14 12 Q-30 8 -24 -4 M14 12 Q30 8 24 -4','none','stroke-width="4"')+c(-23,-6,6,'#d9704a')+c(23,-6,6,'#d9704a')+e(0,14,16,12,'#d9704a')+p('M0 2 Q-14 -10 -2 -20 Q10 -26 12 -14','none','stroke-width="8"')+p('M0 2 Q-14 -10 -2 -20 Q10 -26 12 -14','none','stroke="#d9704a" stroke-width="4"')+eye(-6,11)+eye(6,11)+p('M-5 18 q5 4 10 0','none',THIN)+p('M-14 20 l-8 7 M14 20 l8 7 M-9 24 l-4 7 M9 24 l4 7','none'),
  teczowy:()=>['#e8574f','#ffb03a','#ffe066','#7cc653','#5a9fe0'].map((f,i)=>p(`M${-50+i*5} 14 A${50-i*5} ${58-i*5} 0 0 1 ${50-i*5} 14`,'none',`stroke="${f}" stroke-width="5.5"`)).join('')+p('M-52.5 14 A52.5 60 0 0 1 52.5 14 M-27 14 A27 35 0 0 1 27 14','none',THIN)+at(-37,20,.95,D.cloud())+at(38,20,.95,D.cloud(),1)+
    p('M0 -6 Q-10 -16 -24 -8 Q-19 -7 -18 -1 Q-13 -4 -10 1 Q-5 -2 -3 5 H3 Q5 -2 10 1 Q13 -4 18 -1 Q19 -7 24 -8 Q10 -16 0 -6Z','#7a6a9c')+eye(-2.5,-2,1.3)+eye(2.5,-2,1.3)
};
const inked=(k,w=2.5)=>`<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${k}</g>`;
const art=(k,x,y,s=1)=>ART[k]?at(x,y,s,inked(ART[k]())):'';
const deco=(k,x,y,s=1,flip)=>at(x,y,s,inked(D[k](),2.2),flip);

/* ---------- the world ---------- */
const WORLD={x:-60,y:-275,w:1400,h:990};
/* The map is never closed: land and a road run off every side, so more A4 pages can be joined on.
   Every page is WORLD.w × WORLD.h, so the page to the right starts at x+1400 and the one below at y+990. To fit on any side of any page,
   land must cross the left and right edge between y 130 and 430 (road at 280), and the top and bottom edge between x 520 and 840 (road at 680),
   both square to the edge. The corners are sea. */
const GATE={side:[130,430,280],top:[520,840,680]};
const LAND={
  main:'M112 84 C150 48 208 66 262 48 C330 26 396 44 452 34 C520 26 566 50 628 46 C700 42 742 66 800 62 C872 60 938 96 950 160 C962 206 938 236 948 282 C954 344 912 376 906 430 C900 490 866 540 852 600 C843 640 840 680 840 715 L840 815 L520 815 L520 715 C520 665 522 606 488 606 C452 612 436 578 424 548 C408 510 368 512 336 484 C300 456 250 470 206 458 C150 446 116 434 60 432 C20 430 -20 430 -60 430 L-160 430 L-160 130 L-60 130 C-20 130 10 138 46 122 C76 110 88 96 112 84Z',
  ice:'M278 -92 C262 -130 292 -172 338 -180 C382 -188 404 -214 460 -214 C500 -220 520 -240 520 -275 L520 -375 L840 -375 L840 -275 C840 -226 868 -160 856 -104 C850 -62 812 -34 764 -32 C716 -22 684 -36 640 -30 C592 -24 556 -34 514 -24 C464 -10 424 -32 380 -34 C326 -36 292 -54 278 -92Z',
  sand:'M1018 196 C1046 142 1104 156 1140 142 C1190 128 1260 130 1340 130 L1440 130 L1440 430 L1340 430 C1290 430 1246 436 1238 476 C1232 532 1192 560 1150 582 C1106 604 1050 596 1024 556 C998 516 1024 478 1018 434 C1014 396 1034 372 1022 332 C1012 286 998 240 1018 196Z',
  isles:['M150 612 C152 578 196 570 232 572 C278 572 306 592 300 618 C294 646 246 650 212 646 C178 644 148 638 150 612Z','M-14 530 C-12 498 30 494 62 496 C104 496 132 512 126 536 C120 560 78 566 46 562 C12 560 -14 554 -14 530Z','M-30 664 C-28 636 14 630 48 632 C86 632 112 646 106 670 C100 692 62 698 30 694 C0 692 -30 688 -30 664Z','M950 72 C954 52 986 48 1006 50 C1036 50 1058 62 1054 80 C1048 98 1012 98 992 96 C968 96 946 92 950 72Z']
};
const RIVER='M452 164 C440 206 408 232 396 270 C386 312 352 334 338 366 C326 398 288 414 262 430 C244 442 232 452 224 466';
const ROADS=['M508 350 C470 330 440 290 400 268','M356 280 C330 310 320 340 312 362','M440 160 C380 120 300 130 252 168','M560 350 C590 380 610 400 626 412','M676 440 C700 470 720 490 744 506','M768 490 C780 420 760 340 732 304','M748 262 C780 240 810 210 828 184','M524 372 C536 430 500 480 484 524','M1124 262 C1150 300 1140 330 1154 350','M1160 412 C1150 450 1110 460 1096 480','M424 -112 C460 -140 490 -120 520 -136','M620 -136 C660 -110 700 -130 716 -106',
  /* the four ways off the page */ 'M164 204 C110 236 30 280 -80 280','M1170 246 C1220 252 1270 280 1360 280','M618 -152 C670 -160 680 -210 680 -295','M716 530 C690 570 680 640 680 735'];
const SEAROADS=['M464 592 C450 620 430 634 420 640','M330 650 C310 660 300 640 284 630','M172 600 C150 584 140 562 116 546','M40 572 C24 596 30 612 40 632','M566 38 C572 20 562 0 566 -18','M956 262 C974 270 990 262 1006 250','M920 92 C936 78 950 70 964 66'];
let worldCache='';
/* the land without places; names and places go on top */
function world(){
  if(worldCache) return worldCache;
  const all=[LAND.main,LAND.ice,LAND.sand,...LAND.isles], W=WORLD;
  const halo=(w,f)=>all.map(d=>p(d,f,`stroke="${f}" stroke-width="${w}" stroke-linejoin="round"`)).join('');
  const put=(k,list,s=1)=>list.map(([x,y,z,f])=>deco(k,x,y,(z||1)*s,f)).join('');
  worldCache=r(W.x,W.y,W.w,W.h,'#93cce8')+halo(62,'#a3d5ec')+halo(34,'#b8e0f1')+halo(14,'#d6eff8')+
    put('wave',[[40,-90],[160,-40],[-20,20],[40,64],[900,-245],[930,-20],[1120,70],[1300,70],[1290,560],[960,470],[1080,690],[300,540],[190,520],[240,20],[620,12],[880,30],[1220,30],[230,690],[930,-200]],.8)+
    p(LAND.main,'#d3e19a',`stroke="${INK}" stroke-width="4"`)+p(LAND.ice,'#f4f9fd',`stroke="${INK}" stroke-width="4"`)+p(LAND.sand,'#f7d98c',`stroke="${INK}" stroke-width="4"`)+
    LAND.isles.map((d,i)=>p(d,['#f0dba0','#d5d0c2','#f0dba0','#c9bda8'][i],`stroke="${INK}" stroke-width="3.5"`)).join('')+
    /* patches of ground */
    `<g opacity=".55">${e(350,250,120,72,'#a9cc72')+e(768,500,96,58,'#a8d3a0')+e(640,430,100,50,'#eef0a0')+e(850,170,84,72,'#dcc79c')+e(480,130,110,56,'#dcc79c')+e(190,190,100,72,'#cfc7a4')+e(560,-160,150,44,'#dcebf6')+e(1110,320,90,60,'#fbe7b0')}</g>`+
    p(RIVER,'none',`stroke="${INK}" stroke-width="17" stroke-linecap="butt"`)+p(RIVER+' C216 480 214 486 212 492','none','stroke="#8fcfec" stroke-width="12"')+
    `<g fill="none" stroke-linecap="round"><g stroke="#fff6da" stroke-width="10">${ROADS.map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#a9794a" stroke-width="4" stroke-dasharray="9 10">${ROADS.map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#fff" stroke-width="4.5" stroke-dasharray="1 13" opacity=".95">${SEAROADS.map(d=>`<path d="${d}"/>`).join('')}</g></g>`+
    put('mount',[[404,92,.85],[556,96,.8],[770,104,.9],[918,130,.7],[920,226,.75],[128,130,.8]])+
    put('pine',[[300,214,.8],[286,262,.85],[442,236,.75],[320,300,.7],[436,300,.8],[466,268,.7],[104,176,.8],[72,194,.7],[-24,196,.8],[8,212,.7]])+
    put('tree',[[272,310,.8],[250,286,.7],[600,250,.9],[630,226,.8],[626,276,.75],[576,520,.9],[604,548,.8],[640,520,.85],[108,346,.9],[138,366,.8],[122,312,.7],[-10,352,.9],[24,372,.8],[566,660,.9],[592,684,.8],[790,650,.9],[768,678,.8],[850,330,.9],[880,356,.8],[846,376,.75],[680,120,.8],[650,146,.8]])+
    put('hill',[[160,400,.8],[560,180,.7],[620,582,.8],[830,440,.75],[50,330,.7],[740,618,.6],[540,440,.6]])+
    put('flower',[[592,474,.7],[716,404,.8],[700,376,.6],[580,410,.7],[420,430,.7],[450,462,.6],[400,470,.6],[620,640,.7],[640,662,.6]])+
    put('snowmount',[[466,-168,.8],[776,-176,.9],[806,-206,.7]])+put('snowpine',[[322,-134,.8],[470,-66,.8],[498,-54,.7],[640,-62,.8],[668,-52,.7],[826,-86,.7],[430,-186,.6],[566,-240,.8],[594,-228,.7]])+
    put('dune',[[1048,316,.8],[1210,290,.8],[1190,470,.8],[1066,420,.7],[1160,556,.6],[1290,360,.9],[1240,206,.6]])+put('cactus',[[1206,196,.9],[1044,370,.8],[1300,200,.9],[1262,330,.7],[1206,524,.8]])+
    put('cloud',[[910,-130,1.1],[1290,-190,1],[1270,-10,.9]])+
    /* the cloud land */
    p('M980 -92 a46 46 0 0 1 -10 -88 a62 62 0 0 1 92 -52 a70 70 0 0 1 112 14 a58 58 0 0 1 92 38 a56 56 0 0 1 6 104 a52 52 0 0 1 -78 24 a62 62 0 0 1 -96 -8 a66 66 0 0 1 -118 -32Z','#fff',`stroke="${INK}" stroke-width="3.5"`)+p('M1002 -120 q14 20 40 14 M1120 -76 q20 16 44 2 M1218 -160 q22 4 26 24','none','stroke="#c9d9e6" stroke-width="5" stroke-linecap="round"')+
    `<text x="105" y="-200" text-anchor="middle" font-size="76" font-weight="800" fill="#d9574a" stroke="${INK}" stroke-width="12" stroke-linejoin="round" paint-order="stroke">Kraina</text>`+
    deco('serpent',965,676,.95)+deco('whale',0,-110,1.1)+deco('boat',170,-100,.9)+deco('fish',910,590,.8)+deco('fish',1296,500,.8,1)+deco('fish',-10,56,.75)+
    /* compass */
    at(1268,628,1,inked(c(0,0,40,'#fff8e8')+c(0,0,31,'none',THIN)+p('M0 -52 L9 -9 L0 0 L-9 -9Z','#d9574a')+p('M0 52 L9 9 L0 0 L-9 9Z','#fff')+p('M-52 0 L-9 -9 L0 0 L-9 9Z','#fff')+p('M52 0 L9 -9 L0 0 L9 9Z','#fff')));
  return worldCache;
}
const xml=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const label=(t,x,y,s=24)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${INK}" stroke="#fff8e8" stroke-width="${s*.26}" stroke-linejoin="round" paint-order="stroke">${xml(t)}</text>`;
const cloudShape=(x,y,s=1)=>at(x,y,s,`<path d="M-44 50 a24 24 0 0 1 -8 -44 a28 28 0 0 1 14 -46 a40 40 0 0 1 70 -6 a30 30 0 0 1 24 48 a25 25 0 0 1 -12 48Z" fill="#fbfaf6" stroke="#cbbfa8" stroke-width="3"/><path d="M-34 -20 q6 -14 20 -14 M30 30 q14 0 18 -12" fill="none" stroke="#e3dccd" stroke-width="5" stroke-linecap="round"/>`);
root.MapArt={INK,WORLD,GATE,ART,DECO:D,art,deco,world,label,inked,cloudShape,at};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined') module.exports=globalThis.MapArt;
