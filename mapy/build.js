/* Builds the printable maps (PDF, A4 landscape) from mapa.js and PLACES / ADVENTURES in index.html.
   Run: node mapy/build.js   or, for one file, e.g. node mapy/build.js lokacje   (needs Playwright with Chromium, and internet for the Baloo 2 font) */
const fs=require('fs'), path=require('path'), {chromium}=require('playwright');
const M=require('../mapa.js'), {INK}=M, {PLACES,ADVENTURES}=require('./dane.js');
const {KARTKI,kartka,view,pagesOf,PW,PH,BW,wash,terrainKit:T}=require('./kartki.js');
const wnetrza=require('./wnetrza.js'), only=process.argv[2], wanted=f=>!only||only===f;
const svg=(vb,body,cls='',st='')=>`<svg class="${cls}" style="${st}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const title=(t,sub)=>`<header><b>${t}</b><span>${sub}</span></header>`;
const page=(inner,cls='')=>`<section class="${cls}">${inner}</section>`;

/* ---------- the whole land on one page, with a list of places to tick off, and every page as a colouring page ---------- */
const whole=()=>svg([BW.x,BW.y,BW.w,BW.h].join(' '),view(BW.x,BW.y,BW.w,BW.h,1.4).replace(/class="place"/g,''),'old over');
const worldPages=()=>page(title('Kraina','Zaznaczcie miejsca, które drużyna już odkryła.')+whole()+`<div class="found">${KARTKI.map(K=>`<div><b>${K.name}</b>${K.at.map(k=>`<span><i></i>${PLACES[k].name}</span>`).join('')}</div>`).join('')}</div>`)+
  KARTKI.map(K=>{ const {box,body}=kartka(K); return page(svg(box.join(' '),body,'sheet old bw')+`<p class="side"><b>Kolorowanka: ${K.name}.</b> Pokolorowane kartki też można skleić w jedną dużą mapę.</p>`); }).join('');

/* ---------- the big map: an overview, one A4 page per part (see kartki.js) and the clouds ---------- */
const sheet=(body,box,tip)=>page(svg(box.join(' '),body,'sheet old')+`<p class="side">${tip}</p>`);
const bigMapPages=()=>{
  const missing=Object.keys(PLACES).filter(k=>!KARTKI.some(K=>K.at.includes(k))); if(missing.length) throw new Error('Places without a page: '+missing);
  const cloud=`<div>${svg('-82 -76 164 138',M.cloudShape(0,0)+'<text x="0" y="26" text-anchor="middle" font-size="58" font-weight="800" fill="#c8bfae">?</text>')}</div>`;
  const cols=Math.max(...KARTKI.map(K=>K.col))+1, rows=Math.max(...KARTKI.map(K=>K.row))+1;
  const plan=`<div class="plan" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({length:cols*rows},(_,n)=>{ const i=KARTKI.findIndex(K=>K.row*cols+K.col===n); return `<span>${i<0?'':`<b>${i+1}</b> ${KARTKI[i].name}`}</span>`; }).join('')}</div>`;
  return page(title('Kraina','Tak układa się kartki. Zacznijcie od kartki 1 i doklejajcie następne, kiedy chcecie.')+whole()+plan)+
  KARTKI.map((K,i)=>{ const {box,body}=kartka(K);
    const adv=long.filter(a=>{ const n=pagesOf(a); return i?n.includes(i):n.length===1; }).map(a=>{ const more=pagesOf(a).filter(n=>n&&n!==i); return `„${a.title}”`+(more.length?` (potrzebna też kartka ${more.map(n=>n+1).join(' i ')})`:''); });
    return sheet(body,box,`<b>Kartka ${i+1}: ${K.name}.</b> Przygody: ${adv.join(', ')}. Odetnij białe brzegi. Drukuj w rozmiarze 100%.`);
  }).join('')+
  [0,1].map(()=>page(title('Chmury odkrywców','Wytnij i połóż na nieodkrytych miejscach dużej mapy. Gdy drużyna dotrze do miejsca, zdejmij chmurę.')+`<div class="clouds">${cloud.repeat(12)}</div>`)).join('');
};

/* ---------- one map per long adventure ----------
   at = the stops in order: [place or second view, x, y, name when it is not the name of the place] on a 1400 × 880 sheet; the road returns to the castle at the end.
   base = the ground, bay = water cut into the land, peaks = [snow, x, y, rx, ry], woods = [P or L, x, y, rx, ry], both keep off the road and the places */
const GROUND={grass:['#ecdcb4','#c6cb8c'],snow:['#dfe6e6','#f4f4ef'],sand:['#ecdcb4','#ecc679'],sky:['#a9c6cd','#dfe6dc'],sea:['#a5c3c0','#97b9b8']};
const LAY={
  kamien:{base:'grass',river:'M870 -10 C910 120 850 200 890 300 C930 420 810 480 800 600 C790 720 850 800 830 890',
    peaks:[[0,1240,520,230,150],[0,1250,800,260,130],[0,330,800,300,110]],woods:[['L',640,60,230,110],['P',430,440,190,130],['P',760,330,110,150],['L',60,560,120,150],['P',1330,150,110,150]],
    at:[['zamek',190,250],['las',640,190],['wioska',1130,270],['gora',1040,650],['jaskinia',560,660]]},
  jajo:{base:'grass',peaks:[[0,1280,820,260,140],[0,1300,480,160,170],[0,840,850,240,80]],woods:[['L',560,90,170,110],['L',520,480,170,120],['P',960,120,130,130],['L',60,380,120,140],['P',500,820,170,90]],
    at:[['zamek',200,640],['laka',300,220],['bagno',750,300],['labirynt',1180,230],['smocza',1080,650]]},
  skarb:{base:'sea',land:'M-10 -10 H760 C800 90 780 190 820 290 C850 400 740 440 610 420 C500 410 440 470 350 460 C240 450 120 500 -10 470Z',deco:[['serpent',930,480,1.9],['whale',455,560,1.8],['boat',1290,440,1.8]],
    peaks:[],woods:[['L',420,90,130,110],['P',60,420,130,80],['L',420,390,110,60]],
    at:[['zamek',190,220],['port',640,250],['morze',1130,210],['malpy',1160,640],['mgly',700,650],['skarb',240,660]]},
  lod:{base:'snow',bay:'M400 -10 C440 90 370 200 430 310 C490 430 760 440 820 320 C880 210 800 90 850 -10',floes:[[470,70,50,17],[770,90,46,16],[600,45,40,14],[470,250,36,13],[770,330,40,14]],peaks:[[1,1010,40,170,110],[1,1320,460,150,190],[1,340,760,300,150],[1,860,830,220,90],[1,60,40,200,90]],woods:[['P',390,460,160,110],['P',830,440,150,110],['P',1330,830,130,80]],
    at:[['zamek',190,300],['zatoka',620,200],['lodowe',1120,240],['grota',1130,660],['olbrzym',600,640]]},
  czas:{base:'sand',peaks:[[0,1300,760,170,200],[0,520,70,200,80],[0,540,820,160,90]],woods:[],
    at:[['zamek',210,630],['pustynia',260,210],['oaza',760,250],['brama',1180,300],['wieza',900,660]]},
  litery:{base:'sky',peaks:[],woods:[],clouds:[[140,130,130,48],[680,90,120,42],[1250,150,150,52],[560,470,150,58],[930,455,95,36],[1200,790,160,56],[60,420,100,40]],deco:[['sheep',560,465,1.8],['sheep',1210,775,1.6],['star',1110,90,1.5],['star',250,330,1.4],['star',960,560,1.4]],
    at:[['zamek',200,650],['gniazdo',420,220],['chmurna',930,210],['teczowy',1180,480],['burza',760,650]]},
  turniej:{base:'grass',peaks:[[0,900,60,150,80],[0,60,820,170,110]],woods:[['L',400,60,190,90],['P',870,430,170,110],['L',420,470,170,100],['P',330,820,150,80],['L',1340,480,110,110]],   // the dice adventure
    at:[['zamek',200,300],['laka',640,200],['labirynt',1160,260],['port',1080,660],['las',560,650]]},
  iskra:{base:'grass',river:'M-10 560 C160 520 300 600 420 540 C560 470 700 520 790 440 C880 350 1000 400 1120 440 C1240 480 1320 430 1410 450',   // the first adventure: how the hero found the good inside
    peaks:[[0,1290,60,170,90],[0,1320,830,170,110],[0,760,850,170,70]],woods:[['L',400,60,180,90],['P',820,250,130,130],['L',60,830,140,90],['P',60,90,110,90]],
    at:[['zamek',200,290],['las',600,190],['wioska',1120,220],['gora',1050,650],['jaskinia',480,660]]}
};
/* smooth closed road through the stops, as a dense list of points */
function road(st){
  const n=st.length, out=[];
  for(let i=0;i<n;i++){ const [a,b,c2,d]=[-1,0,1,2].map(k=>st[(i+k+n)%n]);
    for(let t=0;t<1;t+=.01){ const q=k=>.5*(2*b[k]+(c2[k]-a[k])*t+(2*a[k]-5*b[k]+4*c2[k]-d[k])*t*t+(3*b[k]-a[k]-3*c2[k]+d[k])*t*t*t); out.push([q(0),q(1),i]); } }
  return out;
}
function adventureMap(a,idx){
  idx=Object.keys(LAY).indexOf(a.id);   // the number only picks the random details, so a map keeps its look when adventures are added
  const L=LAY[a.id], X=L.at.map(s=>[s[1],s[2]+92]), H=880, path_=road(X);
  const d='M'+path_.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z';
  /* stepping stones: evenly spaced on each stretch, outside the drawings */
  let stones='';
  X.forEach((_,i)=>{ const pts=path_.filter(q=>q[2]===i&&!X.some(([a1,b1],j)=>Math.abs(a1-q[0])<160&&q[1]>b1-(L.at[j][0]==='zamek'?285:235)&&q[1]<b1+122)); if(pts.length<2) return;
    const D=[0]; for(let k=1;k<pts.length;k++) D.push(D[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
    const len=D[D.length-1], n=Math.max(1,Math.floor(len/78)+1), home=i===X.length-1;
    for(let k=0;k<n;k++){ const g=n===1?len/2:len*k/(n-1), q=pts[D.findIndex(v=>v>=g-.001)];
      stones+=`<ellipse cx="${q[0]}" cy="${q[1]}" rx="33" ry="27" fill="${home?'#fbf8ee':'#f6ebcc'}" stroke="${INK}" stroke-width="3" ${home?'stroke-dasharray="7 7"':''}/>`; } });
  /* the ground, then mountains, forests and small things from the big map, each on its own grid */
  const rgb=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)), [c1,c2]=GROUND[L.base].map(rgb), sd=700+idx*20;
  const back=wash(1400,H,7,(x,y)=>{ const t=.25+.75*T.fbm(x/230,y/230,sd), z=Math.max(0,T.fbm(x/170,y/170,sd+1)-.58)*(L.base==='sea'||L.base==='sky'?0:1.1); return c1.map((v,i)=>{ const q=v+(c2[i]-v)*t; return q+([201,166,107][i]-q)*z; }); });
  const landP=L.land&&T.sample(L.land.replace(/^M-10 -10 H760/,'M760 -10').replace(/Z$/,'')).concat([[-10,-10]]), rv=L.river&&T.sample(L.river), bay=L.bay&&T.sample(L.bay), sea=(x,y)=>L.base==='sea'&&!T.inPoly(landP,x,y);
  const free=(x,y,w,h=0)=>!X.some(([p,q])=>Math.abs(p-x)<150+w&&y>q-(p===X[0][0]?285:245)&&y<q+108+h)&&!path_.some(q=>Math.abs(q[0]-x)<46+w&&q[1]>y-h-42&&q[1]<y+42)&&!(rv&&T.lineDist(rv,x,y)<26+w)&&!(landP&&T.lineDist(landP,x,y)<18+w)&&!(bay&&(T.inPoly(bay,x,y)||T.lineDist(bay,x,y)<24+w));
  const items=[], taken=[], cells=(sx,sy,n,fn)=>{ for(let j=0;j<=H/sy+1;j++) for(let i=0;i<=1400/sx+1;i++) fn((i+(j&1)*.5+(T.hash(i,j,sd+n)-.5)*.5)*sx,(j+(T.hash(i,j,sd+n+1)-.5)*.5)*sy,i,j); };
  const inside=(list,x,y)=>list.find(q=>Math.hypot((x-q[1])/q[3],(y-q[2])/q[4])+(T.fbm(x/70,y/70,sd+2)-.5)*.7<1);
  const put=(x,y,s,k)=>items.push([y,T.g(x,y,s,k)]);
  cells(84,50,3,(x,y,i,j)=>{ const q=inside(L.peaks,x,y); if(!q) return; const s=1.05+T.hash(i,j,sd+5)*.45; if(!free(x,y,40*s,80*s)) return; put(x,y,s,T.mountain(i+40*idx,j,q[0],L.base==='sand')); taken.push([x,y,46*s]); });
  const open=(x,y,w)=>!taken.some(t=>Math.abs(t[0]-x)<t[2]+w&&y>t[1]-t[2]*1.9-w&&y<t[1]+w);
  cells(34,23,7,(x,y,i,j)=>{ const q=inside(L.woods,x,y); if(!q||sea(x,y)||!free(x,y,12,36)||!open(x,y,8)) return; const v=Math.floor(T.hash(i,j,sd+9)*3); put(x,y,1.3+T.hash(i,j,sd+10)*.4,q[0]==='P'?T.pine(v,L.base==='snow'):T.leaf(v)); });
  if(L.base!=='sky') cells(105,78,11,(x,y,i,j)=>{ const w=sea(x,y); if(!free(x,y,36,26)||!open(x,y,30)||(!w&&inside(L.woods,x,y))) return; const u=T.hash(i,j,sd+13), v=Math.floor(u*97)%3;
    const k=w?(u<.6?'wave':''):L.base==='sand'?(u<.45?'dune':u<.68?'cactus':u<.8?'rock':u<.86?'bones':''):L.base==='snow'?(u<.3?'pine':u<.45?'rock':u<.7?'hill':''):u<.28?'hill':u<.55?'grass':u<.72?'tree':u<.8?'rock':'';
    if(k) put(x,y,1.4,k==='pine'?T.pine(v,1):k==='tree'?T.leaf(v):L.base==='snow'&&k==='hill'?T.SMALL.hill.replace('#c9c58c','#f4f5f1'):T.SMALL[k]); });
  const draw=`<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">`;
  const land=landP?`<path d="${L.land}" fill="none" stroke="#c3d6cc" stroke-width="56"/><path d="${L.land}" fill="none" stroke="#5f8390" stroke-width="30"/><path d="${L.land}" fill="none" stroke="#c3d6cc" stroke-width="27"/><path d="${L.land}" fill="#d3d09a" stroke-width="5"/>`:'';
  const water=bay?`<path d="${L.bay}" fill="#a5c3c0" stroke-width="5"/><clipPath id="bay"><path d="${L.bay}"/></clipPath><g clip-path="url(#bay)" fill="none"><path d="${L.bay}" stroke="#c3d6cc" stroke-width="46"/><path d="${L.bay}" stroke="#5f8390" stroke-width="28"/><path d="${L.bay}" stroke="#c3d6cc" stroke-width="25"/><path d="${L.bay}" stroke-width="5"/></g>${L.floes.map(([x,y,p,q])=>`<ellipse cx="${x}" cy="${y+8}" rx="${p}" ry="${q}" fill="#a9c4cc" stroke-width="2.4"/><ellipse cx="${x}" cy="${y}" rx="${p}" ry="${q}" fill="#f3f6f4" stroke-width="2.4"/>`).join('')}`:'';
  const river=L.river?`<path d="${L.river}" fill="none" stroke-width="36"/><path d="${L.river}" fill="none" stroke="#a5c3c0" stroke-width="29"/><path d="${L.river}" fill="none" stroke="#5f8390" stroke-width="2" stroke-dasharray="34 40"/>`:'';
  const clouds=(L.clouds||[]).map((o,i)=>T.puff(o,i+20)).join(''), extra=(L.deco||[]).map(([k,x,y,s])=>T.g(x,y,s,T.old(M.DECO[k]()))).join('');
  const stops=L.at.map(([k,x,y],i)=>{ const pl=k==='olbrzym'?'lodowe':k==='brama'?'pustynia':k, name=k==='teczowy'?'Tęczowy most':PLACES[pl].name, by=y+92;
    return `<ellipse cx="${x}" cy="${by}" rx="118" ry="40" fill="#f6ebcc" stroke="${INK}" stroke-width="4"/><ellipse cx="${x}" cy="${by}" rx="106" ry="32" fill="none" stroke="#b5462f" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
      ${T.old(M.art(k,x,y-12,1.95))}
      <g><circle cx="${x-112}" cy="${by-24}" r="25" fill="#b5462f" stroke="${INK}" stroke-width="4"/><text x="${x-112}" y="${by-13}" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">${i+1}</text></g>
      ${T.label(name,x,by+74,34)}`; }).join('');
  return page(title(a.title,'Stawiajcie figurki na polach. Przerywane pola wracają do zamku.')+
    svg(`0 0 1400 ${H}`,`<image href="${back}" width="1400" height="${Math.ceil(H/7)*7}" preserveAspectRatio="none"/>${draw}${land}${water}${river}</g><path d="${d}" fill="none" stroke="#e2cf9d" stroke-width="58" stroke-linejoin="round" opacity=".6"/>${draw}${items.sort((p,q)=>p[0]-q[0]).map(q=>q[1]).join('')}${clouds}${extra}</g>${stones}${stops}`,'map old')+
    `<footer>${L.at.map((_,i)=>`<span><b>${i+1}</b> w domu:</span>`).join('')}</footer>`,'adv');
}
const long=ADVENTURES.filter(a=>!a.quick&&!a.deck);
long.filter(a=>!LAY[a.id]).forEach(a=>console.warn('No layout for adventure',a.id));

const CSS=`@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'Baloo 2',sans-serif;color:${INK};-webkit-print-color-adjust:exact;print-color-adjust:exact}
section{width:297mm;height:209.8mm;padding:8mm 10mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;align-items:center;gap:2mm}section:last-child{break-after:auto}
header{width:100%;display:flex;align-items:baseline;justify-content:space-between;gap:8mm;line-height:1}header b{font-size:9mm;font-weight:800;white-space:nowrap}header span{font-size:4.2mm;font-weight:600}
.map{flex:1;min-height:0;max-width:100%;border:1mm solid ${INK};border-radius:4mm}
.sheet{flex:none;width:268.7mm;height:190mm;display:block}
.old{font-family:Almendra,'Baloo 2',serif}.over{width:277mm;flex:none;border:.7mm solid ${INK}}.plan{width:277mm;flex:1;display:grid;gap:1.5mm;align-items:stretch;font-size:4.2mm;font-weight:600}.plan span{border:.4mm solid ${INK};border-radius:2mm;display:flex;gap:2mm;align-items:center;justify-content:center}.plan b{color:#b5462f;font-size:6mm}
.found{width:277mm;flex:1;display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;font-size:3.7mm;font-weight:600;line-height:1.35}.found div{border:.4mm solid ${INK};border-radius:2mm;padding:1.2mm 2mm}.found b,.found span{display:flex;align-items:center;gap:1.5mm;white-space:nowrap}.found b{color:#b5462f}.found i{width:3.2mm;height:3.2mm;border:.4mm solid ${INK};border-radius:50%}
.sheet.bw{outline:.25mm dashed #b9b2aa}.bw image{display:none}
.adv .map{width:277mm;flex:none}
footer{width:100%;flex:1;display:flex;gap:4mm;align-items:center;font-size:4mm;font-weight:600}footer span{flex:1;border-bottom:.4mm dashed ${INK};white-space:nowrap}footer b{display:inline-grid;place-items:center;width:5.5mm;height:5.5mm;border-radius:50%;background:#b5462f;color:#fff;font-weight:800}
.side{margin:0;font-size:3.2mm;font-weight:600}
.clouds{width:100%;flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);place-items:center}.clouds svg{width:46mm;display:block}
.bw [fill]:not([fill="none"]):not([fill="${INK}"]):not(text){fill:#fff}.bw [stroke]:not([stroke="none"]):not(text):not([stroke="${INK}"]){stroke:#b9b2aa}.bw [stroke-width="62"],.bw [stroke-width="34"],.bw [stroke-width="14"],.bw [stroke-width="12"]:not(text),.bw [stroke-width="10"],.bw [stroke-width="7.5"],.bw [stroke-width="6"]:not([stroke="${INK}"]),.bw [stroke-width="5.5"],.bw [stroke="#c5bbae"],.bw [stroke="#f3e6c4"],.bw [stroke="#8fb3b3"],.bw [stroke="#c3d6cc"],.bw [stroke="#a5c3c0"],.bw [stroke="#8ba063"]{stroke:#fff!important}.bw text[font-size="76"]{fill:#fff}.bw [opacity]{opacity:0}`+wnetrza.CSS;
const doc=b=>`<!doctype html><html lang="pl"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Almendra:wght@700&display=block"><style>${CSS}</style><body>${b}</body></html>`;

(async()=>{
  const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}), pg=await b.newPage();
  for(const [f,make] of [['mapa-krainy',worldPages],['mapa-z-kartek',bigMapPages],['mapy-przygod',()=>long.filter(a=>LAY[a.id]).map(adventureMap).join('')],['lokacje',()=>wnetrza.pages(page,title)]]){
    if(!wanted(f)) continue;
    await pg.setContent(doc(make()),{waitUntil:'load'}); await pg.evaluate(()=>document.fonts.ready);
    if(!await pg.evaluate(()=>[...document.fonts].some(x=>x.family.includes('Baloo')&&x.status==='loaded'))) throw new Error('The Baloo 2 font did not load');
    const cut=await pg.evaluate(()=>[...document.querySelectorAll('.place')].filter(g=>{ const a=g.getBoundingClientRect(), b=g.closest('svg').getBoundingClientRect(), m=b.width*.02; if(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom) return false; return a.left<b.left+m||a.right>b.right-m||a.top<b.top+m||a.bottom>b.bottom-m; }).map(g=>g.dataset.name));
    if(cut.length) throw new Error('Too close to a page edge: '+cut);
    const over=await pg.evaluate(()=>[...document.querySelectorAll('section.lok')].map((s,i)=>s.scrollHeight>s.clientHeight+1||s.lastElementChild.getBoundingClientRect().bottom>s.getBoundingClientRect().bottom-20?i+1:0).filter(Boolean)); if(over.length) throw new Error('Does not fit on page '+over);
    const file=path.join(__dirname,f+'.pdf'); await pg.pdf({path:file,preferCSSPageSize:true,printBackground:true}); console.log(f,Math.round(fs.statSync(file).size/1024)+' KB');
  }
  if(wanted('mapa-tlo')){
  /* the picture under the map in the game: the land without places, which the game draws itself */
  await pg.setViewportSize({width:2520,height:1188}); await pg.setContent(`<body style="margin:0"><svg width="2520" height="1188" viewBox="0 0 ${BW.w} ${BW.h}" style="display:block;font-family:Almendra,serif">${view(0,0,BW.w,BW.h,0)}</svg>`);
  await pg.screenshot({path:path.join(__dirname,'mapa-tlo.jpg'),type:'jpeg',quality:78}); console.log('mapa-tlo.jpg'); }
  await b.close();
})();
