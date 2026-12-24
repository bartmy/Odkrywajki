/* The big map: one continuous fantasy map, cut into A4 pages ("kartki").
   Everything is placed in world units, and trees, mountains and colours depend only on their position. So terrain runs across the
   page edges and two neighbouring pages always match, also when a page is added later.
   A page is 1400 × 990 units; KARTKI gives its column and row. No place or name may touch a page edge (build.js stops if one does).
   To add a page: add it to KARTKI with its places, and add ranges, forests, rivers and roads for that part of the world below. */
const zlib=require('zlib'), M=require('../mapa.js');
const PW=1400, PH=990, INK='#3d2a17';

/* at = [place, x, y] on its own page. The first page is the one the game starts from. */
const KARTKI=[
  {name:'Zamek',            col:1,row:1, at:[['zamek',700,490],['las',340,300],['wioska',340,730],['gora',1070,270],['jaskinia',1060,760]]},
  {name:'Smocza Góra',      col:1,row:0, at:[['labirynt',330,330],['smocza',1020,300],['laka',420,710],['bagno',1000,720]]},
  {name:'Wielkie Morze',    col:0,row:1, at:[['port',1180,490],['morze',760,430],['malpy',400,420],['mgly',330,730],['skarb',820,770]]},
  {name:'Lodowe Szczyty',   col:0,row:0, at:[['lodowe',760,310],['zatoka',340,580],['grota',1080,640]]},
  {name:'Pustynia Klepsydr',col:2,row:1, at:[['pustynia',380,340],['oaza',900,430],['wieza',560,760]]},
  {name:'Chmurna Wyspa',    col:2,row:0, at:[['chmurna',470,370],['burza',980,330],['gniazdo',700,740]]}
];
const S=1.4, LABEL=36;                                              // size of the place drawings and of their names
const PLACED=KARTKI.flatMap(K=>K.at.map(([k,x,y])=>({k,x:x+K.col*PW,y:y+K.row*PH})));

/* ---------- the land: ranges = [half width, snow, points], forests = [x, y, rx, ry], P = pine, L = leafy ---------- */
const RANGES=[
  [95,1,[[-200,330],[120,200],[430,120],[760,110],[1080,170],[1330,120],[1600,60],[1900,90],[2150,-60]]],
  [80,1,[[1330,120],[1370,330],[1440,520],[1400,680]]],
  [70,1,[[560,820],[760,760],[880,820]]],
  [90,0,[[2230,130],[2480,170],[2700,300],[2880,420],[3010,560]]],
  [110,1,[[2700,300],[2880,130],[3150,90],[3480,130],[3800,100],[4060,170],[4400,110]]],
  [85,0,[[3080,820],[3280,900],[3150,1000]]],
  [80,0,[[3950,560],[4080,720],[4300,760]]],
  [85,0,[[2350,1060],[2560,1090],[2760,1040],[2830,1190]]],
  [85,0,[[2600,1900],[2720,1760],[2830,1640],[2960,1600]]],
  [80,0,[[2330,2010],[2600,1960],[2850,2030]]],
  [75,0,[[4030,1190],[4120,1330],[4130,1560],[4250,1760],[4200,2100]]],
  [70,0,[[3520,2010],[3700,1930],[3900,1990]]],
  [60,0,[[-120,1090],[80,1060],[210,1080]]]
];
const FORESTS=[
  ['P',1700,1240,270,190],['P',1410,1230,190,150],['L',1420,930,210,150],['P',1960,1010,170,110],['L',2020,1850,200,150],['P',1450,1930,190,110],['L',2560,1530,130,90],
  ['L',2120,560,170,130],['P',1960,250,160,110],['L',2620,760,210,170],['L',2760,930,170,110],['L',1610,540,90,70],['P',2210,960,100,60],
  ['P',160,760,200,130],['P',930,930,240,110],['P',620,560,120,80],['P',1240,860,150,90],['P',60,470,130,60],['P',1180,390,90,70],['L',780,1090,210,60],
  ['P',3620,950,210,100],['P',3950,900,200,110],['L',2950,1050,130,80],['P',3260,640,110,80],['P',4180,480,130,120],['L',1330,1740,70,70]
];
const COAST=[[-300,1230],[-60,1205],[140,1195],[330,1160],[520,1185],[700,1205],[880,1200],[1010,1270],[1085,1380],[1095,1500],[1150,1600],[1235,1690],[1215,1800],[1240,1890],[1330,1990],[1360,2200]];
const RIVERS=['M1470 560 C1560 640 1480 760 1540 850 C1610 960 1470 1060 1500 1200 C1520 1390 1600 1480 1690 1590 C1760 1690 1700 1790 1560 1790 C1420 1790 1350 1730 1220 1745',
  'M2540 300 C2600 420 2500 520 2440 640 C2400 730 2300 850 2330 950 C2370 1080 2250 1160 2270 1280 C2290 1420 2330 1500 2290 1620 C2240 1740 2200 1800 2230 1900 C2250 1970 2240 2020 2250 2120',
  'M600 210 C560 330 420 420 350 520 C300 620 230 720 270 840 C310 950 280 1050 330 1170'];
const ROADS=['M2020 1475 C1940 1430 1880 1370 1820 1330','M2030 1540 C1960 1620 1900 1690 1825 1715','M2180 1460 C2260 1420 2330 1330 2390 1300','M2170 1555 C2250 1620 2310 1700 2380 1740',
  'M2100 1385 C2090 1240 2070 1120 1990 1000 C1930 910 1900 860 1860 800','M1800 620 C1770 560 1750 510 1740 445','M1905 725 C2050 780 2180 770 2310 735','M2400 625 C2370 540 2400 470 2410 410',
  'M1650 345 C1540 370 1480 440 1390 500 C1300 560 1240 590 1165 620','M1040 560 C1000 480 920 440 850 370','M680 370 C600 440 520 480 430 540','M1650 1330 C1540 1400 1420 1420 1270 1470',
  'M2560 1310 C2700 1400 2860 1290 3090 1330','M2550 1770 C2700 1850 2950 1700 3280 1750','M3270 1360 C3390 1420 3490 1370 3610 1405','M3650 1530 C3640 1640 3530 1660 3440 1720',
  'M2510 330 C2700 440 2860 640 3080 660 C3220 670 3300 740 3410 740','M3590 790 C3720 900 3620 1100 3690 1310','M1720 1830 C1700 1900 1770 1960 1740 2110','M3790 1430 C3950 1390 4080 1470 4320 1420','M790 200 C720 120 830 40 780 -120','M250 580 C160 530 60 590 -120 550'];
const SKYWAYS=['M3440 640 C3420 580 3380 540 3340 500','M3360 375 C3460 320 3580 320 3690 335','M1090 1500 C1010 1520 930 1480 860 1450','M670 1430 C600 1450 560 1440 500 1430','M340 1510 C270 1560 260 1600 300 1640','M430 1730 C540 1800 640 1800 730 1780'];
const ICE=[[340,600,190,95]], ISLES=[[400,1425,130,62],[330,1735,130,62],[820,1775,135,64]], CLOUDS=[[3270,400,330,150],[3780,360,300,140]];

/* ---------- repeatable randomness and geometry ---------- */
const hash=(i,j,s)=>{ let h=(i*374761393+j*668265263+s*1442695041)|0; h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; h=Math.imul(h,2246822519); return ((h^(h>>>13))>>>0)/4294967296; };
const mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t), clamp=t=>Math.max(0,Math.min(1,t));
const noise=(x,y,s)=>{ const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j); return mix(mix(hash(i,j,s),hash(i+1,j,s),u),mix(hash(i,j+1,s),hash(i+1,j+1,s),u),v); };
const fbm=(x,y,s)=>noise(x,y,s)*.55+noise(x*2.1,y*2.1,s+7)*.3+noise(x*4.3,y*4.3,s+13)*.15;
function sample(d){ const n=d.match(/-?\d+(\.\d+)?/g).map(Number), out=[[n[0],n[1]]]; let x=n[0],y=n[1];
  for(let k=2;k<n.length;k+=6){ for(let s=1;s<=24;s++){ const u=s/24,v=1-u,f=(a,b,c,e)=>v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*e; out.push([f(x,n[k],n[k+2],n[k+4]),f(y,n[k+1],n[k+3],n[k+5])]); } x=n[k+4]; y=n[k+5]; } return out; }
const segDist=(x,y,a,b)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)); return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t); };
const lineDist=(L,x,y)=>{ let m=1e9; for(let i=1;i<L.length;i++) m=Math.min(m,segDist(x,y,L[i-1],L[i])); return m; };
/* smooth line through points, slightly shaky as if drawn by hand */
const smooth=P=>{ let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for(let i=1;i<P.length;i++){ const a=P[Math.max(0,i-2)],b=P[i-1],c=P[i],e=P[Math.min(P.length-1,i+1)]; d+=` C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } return d; };
const coastLine=(()=>{ const out=[]; for(let i=1;i<COAST.length;i++){ const a=COAST[i-1],b=COAST[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/26); for(let k=0;k<n;k++){ const x=mix(a[0],b[0],k/n),y=mix(a[1],b[1],k/n); out.push([x+(noise(x/45,y/45,3)-.5)*46,y+(noise(x/45,y/45,4)-.5)*46]); } } return out; })();
const SEA=[...coastLine,[-300,2200]];
const inPoly=(P,x,y)=>{ let r=false; for(let i=0,j=P.length-1;i<P.length;j=i++) if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0]) r=!r; return r; };
const oval=([x,y,rx,ry],s,k=1)=>Array.from({length:30},(_,i)=>{ const a=i/30*Math.PI*2, w=(1+(noise(Math.cos(a)*1.6+9,Math.sin(a)*1.6+9,s)-.5)*.42)*k; return [x+Math.cos(a)*rx*w,y+Math.sin(a)*ry*w]; });
const ring=P=>smooth([...P,P[0]])+'Z';
const inOval=(list,x,y,k=1)=>list.some(o=>((x-o[0])/(o[2]*k))**2+((y-o[1])/(o[3]*k))**2<1);
const RV=RIVERS.map(sample), RD=ROADS.map(sample);

/* what may stand at a point */
const clear=(x,y,w)=>!PLACED.some(p=>((p.x-x)/(100+w))**2+((p.y-20-y)/(88+w))**2<1||Math.abs(p.x-x)<118+w*.6&&y>p.y+42&&y<p.y+w*1.6+92)&&!RD.some(L=>lineDist(L,x,y)<13+w*.8)&&!RV.some(L=>lineDist(L,x,y)<12+w*.8)
  &&!inPoly(SEA,x,y)&&lineDist(coastLine,x,y)>14+w&&!inOval(ICE,x,y,1.12)&&!inOval(CLOUDS,x,y,1.02);
const cold=(x,y)=>clamp((1330+(fbm(x/260,y/260,21)-.5)*420-x)/260)*clamp((960+(fbm(x/260,y/260,22)-.5)*260-y)/240);
const sand=(x,y)=>clamp((x-2880-(fbm(x/260,y/260,23)-.5)*420)/260)*clamp((y-1120-(fbm(x/260,y/260,24)-.5)*260)/200);

/* ---------- background: parchment with soft colours, one picture for the whole world ---------- */
function png(w,h,rgb){ const crc=b=>{ let c=~0; for(const x of b){ c^=x; for(let k=0;k<8;k++) c=c>>>1^(c&1?0xEDB88320:0); } return ~c>>>0; };
  const ch=(t,d)=>{ const l=Buffer.alloc(4), b=Buffer.concat([Buffer.from(t),d]), e=Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l,b,e]); };
  const raw=Buffer.alloc((w*3+1)*h); for(let y=0;y<h;y++) rgb.copy(raw,y*(w*3+1)+1,y*w*3,(y+1)*w*3);
  const hd=Buffer.alloc(13); hd.writeUInt32BE(w,0); hd.writeUInt32BE(h,4); hd[8]=8; hd[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',hd),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]); }
const BW={x:0,y:0,w:(Math.max(...KARTKI.map(K=>K.col))+1)*PW,h:(Math.max(...KARTKI.map(K=>K.row))+1)*PH};
let back='';
function background(){
  if(back) return back;
  const q=7, w=BW.w/q, h=Math.ceil(BW.h/q), buf=Buffer.alloc(w*h*3), hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
  const C={paper:hex('#ecdcb4'),grass:hex('#cfcf95'),wood:hex('#b3bd82'),rock:hex('#cdb892'),snow:hex('#edf0ee'),sand:hex('#efcf8d'),stain:hex('#c9a66b')};
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const x=BW.x+(i+.5)*q,y=BW.y+(j+.5)*q; let c=C.paper.slice(); const to=(k,t)=>{ for(let n=0;n<3;n++) c[n]=mix(c[n],C[k][n],t); };
    to('grass',.35+.6*fbm(x/300,y/300,31));
    for(const f of FORESTS){ const d=Math.hypot((x-f[1])/f[3],(y-f[2])/f[4]); if(d<1.35) to('wood',.55*ease(clamp((1.35-d)/.6))); }
    to('sand',.95*ease(sand(x,y))); to('snow',.95*ease(cold(x,y)));
    for(const R of RANGES){ const d=lineDist(R[2],x,y)/R[0]; if(d<1.7) to(R[1]&&cold(x,y)>.4?'snow':'rock',.6*ease(clamp((1.7-d)/1.1))); }
    to('stain',.32*ease(clamp((fbm(x/190,y/190,41)-.55)*4)));
    for(let n=0;n<3;n++) buf[(j*w+i)*3+n]=Math.round(c[n]);
  }
  back='data:image/png;base64,'+png(w,h,buf).toString('base64'); return back;
}

/* ---------- hand-drawn terrain ---------- */
const g=(x,y,s,k)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})">${k}</g>`;
function mountain(i,j,snow,dry){
  const h=k=>hash(i,j,60+k), H=62+h(1)*34, W=40+h(2)*16, px=(h(3)-.5)*14, a=-W, b=W;
  const L=`M${a} 0 L${mix(a,px,.32).toFixed(1)} ${(-H*.30-h(4)*6).toFixed(1)} L${mix(a,px,.6).toFixed(1)} ${(-H*.66+h(5)*7).toFixed(1)} L${px.toFixed(1)} ${-H.toFixed(1)}`, R=`L${mix(px,b,.3).toFixed(1)} ${(-H*.72+h(6)*8).toFixed(1)} L${mix(px,b,.62).toFixed(1)} ${(-H*.36-h(7)*6).toFixed(1)} L${b} 0`;
  const ridge=`L${(px+5).toFixed(1)} ${(-H*.7).toFixed(1)} L${(px-4).toFixed(1)} ${(-H*.42).toFixed(1)} L${(px+6).toFixed(1)} ${(-H*.14).toFixed(1)}`;
  const base=snow?'#f3f3ee':dry?'#d9b27c':'#cbb48c', dark=snow?'#a9b9c4':dry?'#b0844f':'#9c8561';
  let hatch=''; for(let k=1;k<6;k++){ const t=k/6.4, x=mix(px,b,t), y=-H*(1-t)*.96; hatch+=`M${x.toFixed(1)} ${(y+3).toFixed(1)} L${(x-8-3*h(k+9)).toFixed(1)} ${Math.min(-1,y+17+h(k+14)*7).toFixed(1)}`; }
  const cap=H>74&&!snow&&!dry?`<path d="M${mix(a,px,.72).toFixed(1)} ${(-H*.76).toFixed(1)} L${px.toFixed(1)} ${-H.toFixed(1)} L${mix(px,b,.25).toFixed(1)} ${(-H*.76).toFixed(1)} L${(px+5).toFixed(1)} ${(-H*.68).toFixed(1)} L${px.toFixed(1)} ${(-H*.8).toFixed(1)} L${(px-6).toFixed(1)} ${(-H*.66).toFixed(1)}Z" fill="#f7f3e6" stroke="none"/>`:'';
  return `<path d="${L} ${R}Z" fill="${base}" stroke="none"/><path d="M${px.toFixed(1)} ${-H.toFixed(1)} ${R} L${(px+10).toFixed(1)} 0 ${ridge.split(' L').reverse().map((q,n)=>n===2?q:`L${q.replace('L','')}`).join(' ')}Z" fill="${dark}" stroke="none" opacity=".75"/>${cap}<path d="${L} ${R}" fill="none" stroke-width="2.6"/><path d="M${px.toFixed(1)} ${-H.toFixed(1)} ${ridge}" fill="none" stroke-width="1.6"/><path d="${hatch}" fill="none" stroke-width="1.2"/>`;
}
const pine=(v,snow)=>`<path d="M0 6 V0" stroke-width="3"/><path d="M0 -30 L6 -19 H3 L9 -9 H5 L11 1 H-11 L-5 -9 H-9 L-3 -19 H-6Z" fill="${snow?['#8fa79c','#9db3a8','#82998f'][v]:['#6f8a54','#7f9a5e','#617c4b'][v]}" stroke-width="1.8"/><path d="M2 -24 L5 -17 M4 -15 L7 -8 M4 -6 L8 0" stroke-width="1" fill="none"/>${snow?'<path d="M0 -30 L4 -22 L0 -20 L-4 -22Z" fill="#fff" stroke="none"/>':''}`;
const leaf=v=>`<path d="M0 6 V-4" stroke-width="3"/><path d="M-10 -4 C-16 -8 -14 -17 -7 -17 C-6 -25 6 -26 7 -18 C14 -18 16 -8 10 -4 C6 0 -6 0 -10 -4Z" fill="${['#8a9f58','#9aae66','#7a914e'][v]}" stroke-width="1.8"/><path d="M4 -5 Q9 -7 9 -12 M-1 -6 Q3 -8 3 -12" stroke-width="1" fill="none"/>`;
const SMALL={
  hill:'<path d="M-30 0 Q-8 -26 14 -9 Q24 -6 32 0" fill="#c9c58c" fill-opacity=".7" stroke-width="2"/><path d="M8 -11 l-3 8 M15 -8 l-3 7 M21 -5 l-2 5" stroke-width="1.1" fill="none"/>',
  dune:'<path d="M-34 0 Q-10 -19 6 -15 Q22 -10 36 0" fill="#e6bd74" fill-opacity=".7" stroke-width="1.9"/><path d="M6 -15 Q-2 -7 5 0" stroke-width="1.3" fill="none"/>',
  grass:'<path d="M-6 0 l-3 -8 M0 0 v-10 M6 0 l3 -8" stroke-width="1.5" fill="none"/>',
  reed:'<path d="M-9 0 v-15 M-2 0 v-21 M6 0 v-14 M-14 2 h26" stroke-width="1.6" fill="none"/><path d="M-9 -15 v-6 M-2 -21 v-6 M6 -14 v-6" stroke-width="4" stroke="#7c5530"/>',
  cactus:'<path d="M0 0 V-24 M0 -8 h-8 v-8 M0 -12 h8 v-8" stroke-width="7.5" fill="none"/><path d="M0 -1 V-24 M0 -8 h-8 v-8 M0 -12 h8 v-8" stroke="#8ba063" stroke-width="4" fill="none"/>',
  rock:'<path d="M-11 0 L-8 -9 L1 -12 L9 -7 L12 0Z" fill="#c4b190" stroke-width="1.8"/><path d="M1 -12 L3 -5 L9 -7" stroke-width="1" fill="none"/>',
  bones:'<path d="M-16 0 Q-14 -15 -8 -17 M-7 0 Q-5 -14 1 -16 M2 0 Q4 -12 10 -13 M-18 0 H14" stroke-width="2" fill="none"/>',
  wave:'<path d="M-16 0 q8 -8 16 0 q8 -8 16 0" stroke="#5f8390" stroke-width="1.8" fill="none"/>'
};
/* all terrain of the world, made once: [x, y, drawing] from back to front */
let terrain=null;
function terrainList(){
  if(terrain) return terrain; const T=[], X0=-120,X1=BW.w+120,Y0=-60,Y1=BW.h+130, taken=[];
  const cells=(sx,sy,seed,fn)=>{ for(let j=Math.floor(Y0/sy);j<=Y1/sy;j++) for(let i=Math.floor(X0/sx);i<=X1/sx;i++) fn((i+(j&1)*.5+(hash(i,j,seed)-.5)*.55)*sx,(j+(hash(i,j,seed+1)-.5)*.5)*sy,i,j); };
  cells(66,40,101,(x,y,i,j)=>{ let best=0,snow=0; for(const R of RANGES){ const d=1-lineDist(R[2],x,y)/R[0]; if(d>best){ best=d; snow=R[1]; } }
    if(best<=.04) return; const s=.62+best*.72+hash(i,j,103)*.16, w=36*s; if(!clear(x,y,w)||!clear(x,y-34*s,w*.55)) return;
    T.push([x,y,g(x,y,s,mountain(i,j,snow&&(cold(x,y)>.25||y<230),sand(x,y)>.4))]); taken.push([x,y-14,34*s]); });
  const free=(x,y,w)=>!taken.some(t=>Math.abs(t[0]-x)<t[2]+w&&y>t[1]-t[2]*1.6-w&&y<t[1]+t[2]*.7+w*.5);
  cells(25,17,111,(x,y,i,j)=>{ const wob=(fbm(x/70,y/70,51)-.5)*.75; const f=FORESTS.find(f=>Math.hypot((x-f[1])/f[3],(y-f[2])/f[4])+wob<1); if(!f||!clear(x,y,9)||!free(x,y,3)) return;
    const v=Math.floor(hash(i,j,113)*3), s=.95+hash(i,j,114)*.4; T.push([x,y,g(x,y,s,f[0]==='P'?pine(v,cold(x,y)>.4):leaf(v))]); });
  const inWood=(x,y)=>FORESTS.some(f=>Math.hypot((x-f[1])/f[3],(y-f[2])/f[4])<1.2);
  cells(92,66,121,(x,y,i,j)=>{ if(!clear(x,y,34)||!free(x,y,22)||inWood(x,y)) return; const u=hash(i,j,123), c=cold(x,y), d=sand(x,y); let k;
    const bog=Math.hypot(x-2400,(y-720)*1.4)<250;
    if(d>.4) k=u<.42?'dune':u<.6?'cactus':u<.7?'rock':u<.74?'bones':''; else if(c>.4) k=u<.3?'spine':u<.45?'rock':u<.6?'hill':''; else if(bog) k=u<.75?'reed':'grass';
    else k=u<.26?'hill':u<.46?'grass':u<.64?'tree':u<.71?'rock':'';
    if(!k) return; const v=Math.floor(u*97)%3; T.push([x,y,g(x,y,1.05+hash(i,j,124)*.25,k==='spine'?pine(v,1):k==='tree'?leaf(v):c>.4&&k==='hill'?SMALL.hill.replace('#c9c58c','#f4f5f1'):SMALL[k])]); });
  cells(120,80,131,(x,y,i,j)=>{ if(!inPoly(SEA,x,y)||lineDist(coastLine,x,y)<70||inOval(ISLES,x,y,1.6)||hash(i,j,133)>.6||PLACED.some(p=>Math.abs(p.x-x)<130&&Math.abs(p.y-y)<115)) return; T.push([x,y,g(x,y,1,SMALL.wave)]); });
  return terrain=T.sort((a,b)=>a[1]-b[1]);
}
/* muted colours, so the drawings of the places sit on parchment */
const old=s=>s.replace(/#[0-9a-f]{6}/gi,c=>{ if(c===M.INK) return INK; const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), l=v[0]*.3+v[1]*.59+v[2]*.11, t=[1.06,.97,.76]; return '#'+v.map((q,i)=>Math.min(255,Math.round(mix(q,l*t[i]+6,.38))).toString(16).padStart(2,'0')).join(''); });
const puff=(o,s)=>{ const [x,y,rx,ry]=o, n=11, P=Array.from({length:n},(_,i)=>{ const a=i/n*Math.PI*2+.2, w=.9+hash(i,s,71)*.2; return [x+Math.cos(a)*rx*w,y+Math.sin(a)*ry*w]; }); let d=`M${P[0].map(v=>v.toFixed(1)).join(' ')}`;
  for(let i=1;i<=n;i++){ const a=P[i-1],b=P[i%n],q=Math.hypot(b[0]-a[0],b[1]-a[1])*.56; d+=` A${q.toFixed(1)} ${q.toFixed(1)} 0 0 1 ${b.map(v=>v.toFixed(1)).join(' ')}`; } return `<path d="${d}Z" fill="#fbf8ee" stroke-width="3"/>`; };
let shared='';
function water(){
  if(shared) return shared; const sea=smooth(coastLine), poly=sea+' L-300 2200Z', st='fill="none" stroke="#5f8390"';
  /* lines along the shore, drawn only on the water side */
  const shore=`<clipPath id="sea"><path d="${poly}"/></clipPath><g clip-path="url(#sea)"><path d="${poly}" fill="#a5c3c0"/><path d="${sea}" fill="none" stroke="#8fb3b3" stroke-width="150" opacity=".25"/><path d="${sea}" fill="none" stroke="#c3d6cc" stroke-width="64"/><path d="${sea}" ${st} stroke-width="38"/><path d="${sea}" fill="none" stroke="#c3d6cc" stroke-width="35"/><path d="${sea}" ${st} stroke-width="20"/><path d="${sea}" fill="none" stroke="#d2e0d4" stroke-width="17"/></g><path d="${sea}" fill="none" stroke-width="4"/>`;
  const isles=ISLES.map((o,i)=>`<path d="${ring(oval(o,80+i,1.22))}" fill="#c3d6cc" ${'stroke="#5f8390" stroke-width="1.5"'}/><path d="${ring(oval(o,80+i))}" fill="${i===1?'#cfc6ad':'#ead29a'}" stroke-width="3.5"/>`).join('');
  const ice=ICE.map((o,i)=>`<path d="${ring(oval(o,90+i))}" fill="#c5dbe0" stroke-width="3"/><path d="${ring(oval(o,90+i,.86))}" fill="none" stroke="#8fb0ba" stroke-width="1.6"/>`).join('');
  const rv=RIVERS.map(d=>`<path d="${d}" fill="none" stroke-width="15"/>`).join('')+RIVERS.map(d=>`<path d="${d}" fill="none" stroke="#a5c3c0" stroke-width="10"/><path d="${d}" fill="none" stroke="#5f8390" stroke-width="1.2" stroke-dasharray="26 34"/>`).join('');
  return shared=rv+shore+isles+ice;
}
const label=(t,x,y,s=LABEL)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${INK}" stroke="#f3e6c4" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
function compass(x,y){ const pt=(a,l,w)=>`<g transform="rotate(${a})"><path d="M0 ${-l} L${w} ${-w} L0 0Z" fill="${INK}"/><path d="M0 ${-l} L${-w} ${-w} L0 0Z" fill="#f3e6c4"/></g>`;
  return `<g transform="translate(${x} ${y})"><circle r="58" fill="none" stroke-width="2"/><circle r="52" fill="none" stroke-width="1"/>${[45,135,225,315].map(a=>pt(a,62,9)).join('')}${[0,90,180,270].map(a=>pt(a,92,13)).join('')}<text y="-100" text-anchor="middle" font-size="34" font-weight="700" fill="${INK}" stroke="none">N</text></g>`; }
/* the world as seen in the frame x, y, w, h; k enlarges the places and names for the small overview */
function view(x,y,w,h,PLACES,k=1){
  const near=(a,b,m)=>a>x-m&&a<x+w+m&&b>y-20&&b<y+h+m+30;
  return `<image href="${background()}" x="${BW.x}" y="${BW.y}" width="${BW.w}" height="${Math.ceil(BW.h/7)*7}" preserveAspectRatio="none"/><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">${water()}
    <g fill="none">${ROADS.map(d=>`<path d="${d}" stroke="#f3e6c4" stroke-width="11" opacity=".75"/><path d="${d}" stroke="#8c3b22" stroke-width="4.5" stroke-dasharray="15 12"/>`).join('')}</g>
    ${terrainList().filter(t=>near(t[0],t[1],80)).map(t=>t[2]).join('')}${CLOUDS.map((o,i)=>puff(o,i)).join('')}${[[3560,560,90,34],[4060,340,80,30],[2990,250,85,32],[3560,190,90,34]].map((o,i)=>puff(o,i+5)).join('')}
    <g fill="none" stroke="#8c3b22" stroke-width="5" stroke-dasharray="1 15">${SKYWAYS.map(d=>`<path d="${d}"/>`).join('')}</g>
    ${near(620,1130,200)||near(600,1600,300)?g(610,1625,1.15,old(M.DECO.serpent()))+g(1010,1880,1.1,old(M.DECO.whale()))+g(130,1560,1.1,old(M.DECO.boat())):''}${compass(130,1330)}</g>
    ${PLACED.map(p=>`<g class="place" data-name="${PLACES[p.k].name}" data-x="${p.x}" data-y="${p.y}">${old(M.art(p.k,p.x,p.y,S*k))}${label(PLACES[p.k].name,p.x,p.y+(S*36+36)*k,LABEL*k)}</g>`).filter((_,i)=>{ const p=PLACED[i]; return p.x>x-250&&p.x<x+w+250&&p.y>y-200&&p.y<y+h+200; }).join('')}`;
}
/* one page; ids must differ between pages of one document */
const kartka=(K,PLACES)=>({box:[K.col*PW,K.row*PH,PW,PH],body:view(K.col*PW,K.row*PH,PW,PH,PLACES).replace(/id="sea"|#sea\)/g,m=>m.replace('sea',`sea${K.col}${K.row}`))});
const pagesOf=a=>[...new Set(a.places.map(p=>KARTKI.findIndex(K=>K.at.some(q=>q[0]===p))))].sort((x,y)=>x-y);
module.exports={KARTKI,kartka,view,pagesOf,PW,PH,BW};
