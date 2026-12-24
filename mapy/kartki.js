/* The big map as separate A4 pages ("kartki"), made to work like expansions:
   - every page is one complete land with its own places; no place or name may touch a page edge (build.js stops if one does)
   - every page has the same coast and road ends on all four sides, so any page fits on any side of any other page
   - KARTKI[0] is the start page with the castle; every other page is played with it
   To add a page: add one object to KARTKI. Units: a page is 1400 × 990. */
const M=require('../mapa.js'), {INK}=M;
const PW=1400, PH=990, GX=[580,900,740], GY=[405,705,555];        // where land (from, to) and the road (middle) cross an edge; the same as GATE in mapa.js
const MEADOW='#d3e19a';                                             // colour of the land at every page edge, so that neighbours blend

/* corners = how far the sea reaches into the land in each corner: [x,y] for top left, top right, bottom right, bottom left */
const KARTKI=[
  {id:'zamek', name:'Zamek', land:MEADOW, spot:'#bcd57c', seed:11, corners:[[250,180],[1130,150],[1160,880],[230,875]],
    deco:['tree','pine','tree','flower','hill','tree','pine','flower'],
    river:'M610 640 C590 700 560 760 500 800 C440 850 360 860 300 885 C260 905 230 930 190 960',
    at:[['zamek',740,500],['las',400,340],['gora',1050,310],['jaskinia',1040,750],['wioska',410,740]],
    roads:['M640 470 C590 440 540 410 500 380','M370 480 C350 540 360 580 380 620','M850 470 C890 440 920 420 950 390','M830 590 C870 640 900 680 940 720','M-20 555 C200 555 420 580 630 540','M1420 555 C1200 555 1000 580 850 545','M740 -20 C740 120 740 200 740 330','M740 1010 C740 860 740 760 740 640']},
  {id:'smok', name:'Smocza Góra', land:'#dbe79b', spot:'#c6da7e', seed:23, corners:[[270,170],[1110,170],[1160,870],[230,880]],
    deco:['flower','tree','hill','flower','rock','tree'],
    at:[['laka',400,740],['bagno',1050,740],['labirynt',400,320],['smocza',1040,330]],
    roads:['M-20 555 C250 555 420 560 740 555 C1000 550 1150 555 1420 555','M740 -20 C740 200 740 400 740 555 C740 700 740 850 740 1010','M690 560 C640 600 600 640 520 700','M790 560 C850 590 890 630 940 690','M690 545 C620 500 580 450 520 390','M790 545 C840 510 890 460 930 420']},
  {id:'morze', name:'Wielkie Morze', sea:true, land:MEADOW, spot:'#bcd57c', seed:37, stubs:[150,420,120,120],
    deco:['wave','fish','wave','wave','boat','wave','whale','wave','fish','wave','serpent'],
    isles:[[400,335],[430,770],[1000,800]],
    at:[['port',1150,430],['morze',740,370],['malpy',400,310],['mgly',430,745],['skarb',1000,775]],
    roads:['M1420 555 C1380 555 1340 540 1290 500','M-20 555 H90','M740 -20 V70','M740 1010 V920'],
    dots:['M1030 470 C960 500 900 480 860 440','M620 400 C590 390 560 380 540 370','M330 460 C250 540 260 620 300 690','M560 790 C660 830 760 830 860 800','M740 90 C740 130 740 160 740 215','M110 555 C250 560 550 600 700 520','M740 900 C740 800 740 640 740 520']},
  {id:'lod', name:'Lodowe Szczyty', land:'#f4f9fd', spot:'#dcebf6', seed:41, corners:[[240,200],[1140,160],[1150,870],[250,860]],
    deco:['snowpine','snowmount','snowpine','rock','snowpine','snowmount'],
    at:[['lodowe',1030,340],['zatoka',400,350],['grota',740,750]],
    roads:['M-20 555 C250 545 420 570 740 555 C1000 545 1150 560 1420 555','M740 -20 C740 200 740 400 740 580','M740 1010 V900','M690 545 C620 520 580 490 520 440','M790 545 C840 520 890 490 930 450']},
  {id:'pustynia', name:'Pustynia Klepsydr', land:'#f7d98c', spot:'#f1cb74', seed:59, corners:[[260,160],[1120,180],[1170,880],[230,860]],
    deco:['cactus','dune','dune','rock','cactus','palm'],
    at:[['pustynia',400,330],['oaza',1040,330],['wieza',1040,760]],
    roads:['M-20 555 C250 555 420 560 740 555 C1000 550 1150 555 1420 555','M740 -20 C740 200 740 400 740 555 C740 700 740 850 740 1010','M690 545 C620 510 580 460 520 410','M790 545 C840 510 880 460 920 420','M790 565 C850 590 890 640 930 700']},
  {id:'chmury', name:'Chmurna Wyspa', sea:true, land:MEADOW, spot:'#bcd57c', seed:67, stubs:[130,130,60,360], sky:true,
    deco:['cloud','wave','cloud','star','wave','cloud'],
    at:[['chmurna',560,330],['burza',930,330],['gniazdo',740,765]],
    roads:['M-20 555 H70','M1420 555 H1330','M740 1010 V910','M740 -20 V20'],
    dots:['M740 640 V590','M90 555 C200 560 230 500 300 460','M1310 555 C1210 560 1170 500 1110 460','M740 32 V66']}
];
const PLACE_R=1.9;                                                  // size of the drawings compared with the small world map

/* ---------- geometry: sample a path made of M, H, V, C so decorations can keep away from it ---------- */
function sample(d){
  const out=[], t=d.match(/[MLHVCZ]|-?\d+(\.\d+)?/g); let x=0,y=0,c='',i=0; const n=()=>+t[i++];
  const line=(X,Y)=>{ const k=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/14)); for(let j=1;j<=k;j++) out.push([x+(X-x)*j/k,y+(Y-y)*j/k]); x=X; y=Y; };
  while(i<t.length){ if(/[A-Z]/.test(t[i])) c=t[i++]; if(c==='Z') continue;
    if(c==='M'){ x=n(); y=n(); out.push([x,y]); c='L'; } else if(c==='L') line(n(),n()); else if(c==='H') line(n(),y); else if(c==='V') line(x,n());
    else { const q=[x,y,n(),n(),n(),n(),n(),n()]; for(let s=1;s<=40;s++){ const u=s/40,v=1-u,f=k=>v*v*v*q[k]+3*v*v*u*q[k+2]+3*v*u*u*q[k+4]+u*u*u*q[k+6]; out.push([f(0),f(1)]); } x=q[6]; y=q[7]; } }
  return out;
}
const inside=(P,x,y)=>{ let r=false; for(let i=0,j=P.length-1;i<P.length;j=i++) if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0]) r=!r; return r; };

/* ---------- land ---------- */
const O=80;                                                         // the land runs this far past the page, so no coast line shows on the cut
function fullLand([tl,tr,br,bl]){
  const [l,r]=GX,[a,b]=GY;
  return [`M${-O} ${a} H0 C130 ${a} ${tl[0]-110} ${tl[1]+60} ${tl[0]} ${tl[1]} C${tl[0]+110} ${tl[1]-60} ${l} 130 ${l} 0 V${-O} H${r} V0 C${r} 130 ${tr[0]-110} ${tr[1]-60} ${tr[0]} ${tr[1]} C${tr[0]+110} ${tr[1]+60} ${PW-130} ${a} ${PW} ${a} H${PW+O} V${b} H${PW} C${PW-130} ${b} ${br[0]+110} ${br[1]-60} ${br[0]} ${br[1]} C${br[0]-110} ${br[1]+60} ${r} ${PH-130} ${r} ${PH} V${PH+O} H${l} V${PH} C${l} ${PH-130} ${bl[0]+110} ${bl[1]+60} ${bl[0]} ${bl[1]} C${bl[0]-110} ${bl[1]-60} 130 ${b} 0 ${b} H${-O}Z`];
}
/* four pieces of shore, one per side (left, right, top, bottom), reaching k units into the page */
function shores([L,R,T,B]){
  const [l,r]=GX,[a,b]=GY, h=(x,s,k)=>`M${x-s*O} ${a} H${x} C${x+s*k*.7} ${a} ${x+s*k} ${a+50} ${x+s*k} ${(a+b)/2} C${x+s*k} ${b-50} ${x+s*k*.7} ${b} ${x} ${b} H${x-s*O}Z`,
    v=(y,s,k)=>`M${l} ${y-s*O} V${y} C${l} ${y+s*k*.7} ${l+50} ${y+s*k} ${(l+r)/2} ${y+s*k} C${r-50} ${y+s*k} ${r} ${y+s*k*.7} ${r} ${y} V${y-s*O}Z`;
  return [h(0,1,L),h(PW,-1,R),v(0,1,T),v(PH,-1,B)];
}
const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
const isle=(x,y)=>`M${x-150} ${y+22} C${x-150} ${y-30} ${x-70} ${y-40} ${x} ${y-38} C${x+80} ${y-42} ${x+152} ${y-26} ${x+150} ${y+26} C${x+146} ${y+74} ${x+60} ${y+80} ${x-10} ${y+78} C${x-90} ${y+80} ${x-150} ${y+66} ${x-150} ${y+22}Z`;
const CLOUD='M290 560 C190 560 170 420 270 390 C230 270 370 190 460 240 C480 90 700 60 760 170 C830 60 1040 80 1060 220 C1170 190 1260 310 1190 400 C1270 470 1200 580 1090 560 C1020 610 900 610 850 570 C780 620 620 610 570 570 C500 610 360 610 290 560Z';

function kartka(K,PLACES){
  const empty=!K.at, R=rnd(K.seed||5), S=PLACE_R, lands=K.sea?shores(K.stubs):fullLand(K.corners), isles=(K.isles||[]).map(q=>isle(...q)), all=[...lands,...isles];
  const halo=(w,f)=>all.map(d=>`<path d="${d}" fill="${f}" stroke="${f}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
  const box=(K.at||[]).map(([k,x,y])=>({k,x,y,name:PLACES[k].name}));
  const polys=all.map(sample), roads=[...(K.roads||[]),...(K.dots||[]),...(K.river?[K.river]:[])].flatMap(sample), cloud=K.sky?sample(CLOUD):null;
  const onLand=(x,y)=>polys.some(p=>inside(p,x,y));
  let spots='', deco=''; const id='k'+(K.id||'x');
  if(!empty) for(let i=0;i<14;i++) spots+=`<ellipse cx="${(R()*PW).toFixed()}" cy="${(R()*PH).toFixed()}" rx="${(70+R()*110).toFixed()}" ry="${(30+R()*50).toFixed()}" fill="${K.spot}" opacity=".6"/>`;
  /* the page colour fades to meadow at the edges, so different lands join without a hard line */
  const fade=K.land===MEADOW||empty?'':[['0','0','1','0',0,0,170,PH],['1','0','0','0',PW-170,0,170,PH],['0','0','0','1',0,0,PW,130],['0','1','0','0',0,PH-130,PW,130]].map(([x1,y1,x2,y2,x,y,w,h],i)=>`<linearGradient id="${id}g${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${MEADOW}"/><stop offset="1" stop-color="${MEADOW}" stop-opacity="0"/></linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g${i})"/>`).join('');
  /* decorations: on land or in the sea, away from places, roads, coast and page edges */
  const used=[], SEA=['wave','fish','boat','whale','serpent','cloud','star'], big={whale:60,serpent:75,boat:40,snowmount:45,cloud:45,dune:42,hill:38};
  const list=K.deco||[], want=empty?0:K.sea?30:34;
  for(let i=0;i<4000&&used.length<want;i++){
    const k=list[used.length%list.length], w=big[k]||22, x=45+w+R()*(PW-90-2*w), y=60+w*.6+R()*(PH-110-w);
    if(box.some(b=>Math.abs(b.x-x)<150+w&&y>b.y-160-w*.6&&y<b.y+150+w)||(y<150+w&&x<520)) continue;
    if(roads.some(q=>Math.hypot(q[0]-x,q[1]-y)<32+w)||polys.some(p=>p.some(q=>Math.hypot(q[0]-x,q[1]-y)<30+w))||used.some(u=>Math.hypot(u[0]-x,u[1]-y)<78+w)) continue;
    if(SEA.includes(k)?onLand(x,y):!onLand(x,y)) continue;
    if(cloud&&(inside(cloud,x,y)||cloud.some(q=>Math.hypot(q[0]-x,q[1]-y)<20+w))) continue;
    used.push([x,y,k]);
  }
  for(let i=0;i<900&&!K.sea&&used.filter(u=>u[2]==='wave').length<9;i++){ const x=60+R()*(PW-120), y=50+R()*(PH-90); if(onLand(x,y)||(y<150&&x<520)||polys.some(p=>p.some(q=>Math.hypot(q[0]-x,q[1]-y)<48))||used.some(u=>Math.hypot(u[0]-x,u[1]-y)<85)) continue; used.push([x,y,'wave']); }
  used.sort((p,q)=>p[1]-q[1]).forEach(([x,y,k])=>deco+=M.deco(k,x.toFixed(),y.toFixed(),k==='wave'?1:1.3,k!=='serpent'&&R()>.5));
  const line=(ds,st)=>`<g fill="none" stroke-linecap="round" ${st}>${ds.map(d=>`<path d="${d}"/>`).join('')}</g>`;
  const ends=[`M-20 ${GY[2]} H130`,`M${PW+20} ${GY[2]} H${PW-130}`,`M${GX[2]} -20 V110`,`M${GX[2]} ${PH+20} V${PH-110}`], rds=empty?ends:K.roads;
  return `<rect width="${PW}" height="${PH}" fill="#93cce8"/>`+halo(62,'#a3d5ec')+halo(34,'#b8e0f1')+halo(14,'#d6eff8')+
    `<clipPath id="${id}">${lands.map(d=>`<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${id})"><rect width="${PW}" height="${PH}" fill="${empty?'#fffdf6':K.land}"/>${spots}${fade}</g>`+
    lands.map(d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="5"/>`).join('')+isles.map(d=>`<path d="${d}" fill="#f0dba0" stroke="${INK}" stroke-width="5"/>`).join('')+
    (K.river?`<g clip-path="url(#${id})"><path d="${K.river}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${K.river}" fill="none" stroke="#8fcfec" stroke-width="22" stroke-linecap="round"/></g>`:'')+
    (K.sky?`<path d="${CLOUD}" fill="#fff" stroke="${INK}" stroke-width="5"/>`:'')+
    (K.dots?line(K.dots,'stroke="#fff" stroke-width="8" stroke-dasharray="1 20"'):'')+(empty?'':line(rds,'stroke="#fff6da" stroke-width="17"'))+line(rds,'stroke="#a9794a" stroke-width="6" stroke-dasharray="14 15"')+
    deco+box.map(b=>`<g class="place" data-name="${b.name}">${M.art(b.k,b.x,b.y,S)}${M.label(b.name,b.x,b.y+118,40)}</g>`).join('')+
    (empty?'':`<text x="40" y="82" font-size="${K.name.length>14?50:58}" font-weight="800" fill="#d9574a" stroke="${INK}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${K.name}</text>`);
}
/* which pages an adventure needs, as indexes into KARTKI */
const pagesOf=a=>[...new Set(a.places.map(p=>KARTKI.findIndex(K=>K.at.some(q=>q[0]===p))))].sort((x,y)=>x-y);
module.exports={KARTKI,kartka,pagesOf,PW,PH};
