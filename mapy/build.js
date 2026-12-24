/* Builds the printable maps (PDF, A4 landscape) from mapa.js and PLACES / ADVENTURES in index.html.
   Run: node mapy/build.js   (needs Playwright with Chromium, and internet for the Baloo 2 font) */
const fs=require('fs'), path=require('path'), {chromium}=require('playwright');
const M=require('../mapa.js'), {INK,WORLD:W}=M;
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const from=html.indexOf('const PLACES='), to=html.indexOf('\n/* ',html.indexOf('const ADVENTURES='));
const {PLACES,ADVENTURES}=new Function(html.slice(from,to)+'\nreturn {PLACES,ADVENTURES};')();

/* ---------- the world ---------- */
const places=()=>Object.entries(PLACES).sort((a,b)=>a[1].y-b[1].y).map(([k,p])=>M.art(k,p.x,p.y)+M.label(p.name,p.x,p.y+61,25)).join('');
const worldArt=()=>M.world()+places();
const svg=(vb,body,cls='',st='')=>`<svg class="${cls}" style="${st}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const VB=`${W.x} ${W.y} ${W.w} ${W.h}`;
const title=(t,sub)=>`<header><b>${t}</b><span>${sub}</span></header>`;
const page=(inner,cls='')=>`<section class="${cls}">${inner}</section>`;

const worldPages=()=>page(svg(VB,worldArt(),'sheet'))+page(svg(VB,worldArt(),'sheet bw'));

/* ---------- the big map: an overview, one A4 page per part (see kartki.js) and the clouds ---------- */
const {KARTKI,kartka,view,pagesOf,PW,PH,BW}=require('./kartki.js');
const sheet=(body,box,tip)=>page(svg(box.join(' '),body,'sheet old')+`<p class="side">${tip}</p>`);
const bigMapPages=()=>{
  const missing=Object.keys(PLACES).filter(k=>!KARTKI.some(K=>K.at.some(q=>q[0]===k))); if(missing.length) throw new Error('Places without a page: '+missing);
  const cloud=`<div>${svg('-82 -76 164 138',M.cloudShape(0,0)+'<text x="0" y="26" text-anchor="middle" font-size="58" font-weight="800" fill="#c8bfae">?</text>')}</div>`;
  const cols=Math.max(...KARTKI.map(K=>K.col))+1, rows=Math.max(...KARTKI.map(K=>K.row))+1;
  const plan=`<div class="plan" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({length:cols*rows},(_,n)=>{ const i=KARTKI.findIndex(K=>K.row*cols+K.col===n); return `<span>${i<0?'':`<b>${i+1}</b> ${KARTKI[i].name}`}</span>`; }).join('')}</div>`;
  return page(title('Kraina','Tak układa się kartki. Zacznijcie od kartki 1 i doklejajcie następne, kiedy chcecie.')+svg([BW.x,BW.y,BW.w,BW.h].join(' '),view(BW.x,BW.y,BW.w,BW.h,PLACES,1.4).replace(/class="place"/g,''),'old over')+plan)+
  KARTKI.map((K,i)=>{ const {box,body}=kartka(K,PLACES);
    const adv=long.filter(a=>{ const n=pagesOf(a); return i?n.includes(i):n.length===1; }).map(a=>{ const more=pagesOf(a).filter(n=>n&&n!==i); return `„${a.title}”`+(more.length?` (potrzebna też kartka ${more.map(n=>n+1).join(' i ')})`:''); });
    return sheet(body,box,`<b>Kartka ${i+1}: ${K.name}.</b> Przygody: ${adv.join(', ')}. Odetnij białe brzegi. Drukuj w rozmiarze 100%.`);
  }).join('')+
  [0,1].map(()=>page(title('Chmury odkrywców','Wytnij i połóż na nieodkrytych miejscach dużej mapy. Gdy drużyna dotrze do miejsca, zdejmij chmurę.')+`<div class="clouds">${cloud.repeat(12)}</div>`)).join('');
};

/* ---------- one map per long adventure ----------
   at = the stops in order: [place or second view, x, y, name when it is not the name of the place] on a 1400 × 880 sheet; the road returns to the castle at the end */
const LAY={
  kamien:{bg:'#d3e19a',spot:'#c3d683',road:'#f6e7bd',deco:['tree','pine','tree','hill','flower','rock','pine'],river:'M870 -10 C910 120 850 200 890 300 C930 420 810 480 800 600 C790 720 850 800 830 890',keep:(x,y)=>Math.abs(x-855)>110,
    at:[['zamek',190,250],['las',640,190],['wioska',1130,270],['gora',1040,650],['jaskinia',560,660]]},
  jajo:{bg:'#dbe79b',spot:'#cbdc86',road:'#f6e7bd',deco:['flower','tree','hill','flower','rock','tree'],
    at:[['zamek',200,640],['laka',300,220],['bagno',750,300],['labirynt',1180,230],['smocza',1080,650]]},
  skarb:{bg:'#9fd4ec',spot:'#8fc9e5',road:'#f3fbff',land:'M-10 -10 H760 C800 90 780 190 820 290 C850 400 740 440 610 420 C500 410 440 470 350 460 C240 450 120 500 -10 470Z',keep:(x,y)=>x>890||y>540,deco:['wave','wave','fish','wave','boat','wave','whale','fish','serpent'],
    at:[['zamek',190,220],['port',640,250],['morze',1130,210],['malpy',1160,640],['mgly',700,650],['skarb',240,660]]},
  lod:{bg:'#eef5fb',spot:'#dfebf5',road:'#cfe2f0',deco:['snowpine','snowmount','snowpine','rock','snowpine'],
    at:[['zamek',190,300],['zatoka',620,200],['lodowe',1120,240],['grota',1130,660],['olbrzym',600,640]]},
  czas:{bg:'#f7dc96',spot:'#f1cd7c',road:'#fff3cf',deco:['cactus','dune','dune','rock','cactus','palm'],
    at:[['zamek',210,630],['pustynia',260,210],['oaza',760,250],['brama',1180,300],['wieza',900,660]]},
  litery:{bg:'#c4e3f4',spot:'#b3d9ef',road:'#ffffff',deco:['cloud','cloud','star','cloud','sheep'],
    at:[['zamek',200,650],['gniazdo',420,220],['chmurna',930,210],['teczowy',1180,480],['burza',760,650]]}
};
const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
/* smooth closed road through the stops, as a dense list of points */
function road(st){
  const n=st.length, out=[];
  for(let i=0;i<n;i++){ const [a,b,c2,d]=[-1,0,1,2].map(k=>st[(i+k+n)%n]);
    for(let t=0;t<1;t+=.01){ const q=k=>.5*(2*b[k]+(c2[k]-a[k])*t+(2*a[k]-5*b[k]+4*c2[k]-d[k])*t*t+(3*b[k]-a[k]-3*c2[k]+d[k])*t*t*t); out.push([q(0),q(1),i]); } }
  return out;
}
function adventureMap(a,idx){
  const L=LAY[a.id], X=L.at.map(s=>[s[1],s[2]+92]), H=880, R=rnd(77+idx*991), path_=road(X);
  const near=(x,y,d)=>X.some(([a1,b1])=>Math.abs(a1-x)<165+d&&y>b1-290-d&&y<b1+125+d);
  const d='M'+path_.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z';
  /* stepping stones: evenly spaced on each stretch, outside the drawings */
  let stones='';
  X.forEach((_,i)=>{ const pts=path_.filter(q=>q[2]===i&&!X.some(([a1,b1],j)=>Math.abs(a1-q[0])<160&&q[1]>b1-(L.at[j][0]==='zamek'?285:235)&&q[1]<b1+122)); if(pts.length<2) return;
    const D=[0]; for(let k=1;k<pts.length;k++) D.push(D[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
    const len=D[D.length-1], n=Math.max(1,Math.floor(len/78)+1), home=i===X.length-1;
    for(let k=0;k<n;k++){ const g=n===1?len/2:len*k/(n-1), q=pts[D.findIndex(v=>v>=g-.001)];
      stones+=`<ellipse cx="${q[0]}" cy="${q[1]}" rx="33" ry="27" fill="${home?'#fff':'#fff6da'}" stroke="${INK}" stroke-width="3" ${home?'stroke-dasharray="7 7"':''}/>`; } });
  let spots='', deco='';
  for(let i=0;i<16;i++) spots+=`<ellipse cx="${R()*1400}" cy="${R()*H}" rx="${70+R()*110}" ry="${30+R()*50}" fill="${L.spot}" opacity=".7"/>`;
  const used=[];
  for(let i=0;i<900&&used.length<30;i++){ const k=L.deco[used.length%L.deco.length],x=80+R()*1240,y=70+R()*(H-110), w=['whale','serpent','boat','snowmount','cloud','dune','hill'].includes(k)?26:0;
    if((L.keep&&!L.keep(x,y))||near(x,y,w)||path_.some(q=>Math.hypot(q[0]-x,q[1]-y)<66+w)||used.some(u=>Math.hypot(u[0]-x,u[1]-y)<92+w)) continue; used.push([x,y,k]); }
  used.sort((p,q)=>p[1]-q[1]).forEach(([x,y,k])=>deco+=M.deco(k,x,y,k==='flower'?1.1:1.3,k!=='serpent'&&R()>.5));
  const land=L.land?`<path d="${L.land}" fill="#d3e19a" stroke="#c9ebf7" stroke-width="40"/><path d="${L.land}" fill="#d3e19a" stroke="${INK}" stroke-width="5"/>`+[['tree',400,130],['pine',440,170],['tree',760,150],['hill',420,60],['flower',395,390],['tree',60,440],['flower',780,330]].map(([k,x,y])=>M.deco(k,x,y,1.2)).join(''):'';
  const river=L.river?`<path d="${L.river}" fill="none" stroke="${INK}" stroke-width="44"/><path d="${L.river}" fill="none" stroke="#8fcfec" stroke-width="37"/>`:'';
  const stops=L.at.map(([k,x,y],i)=>{ const pl=k==='olbrzym'?'lodowe':k==='brama'?'pustynia':k, name=k==='teczowy'?'Tęczowy most':PLACES[pl].name, by=y+92;
    return `<ellipse cx="${x}" cy="${by}" rx="118" ry="40" fill="#fff6da" stroke="${INK}" stroke-width="4"/><ellipse cx="${x}" cy="${by}" rx="106" ry="32" fill="none" stroke="#d9574a" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
      ${M.art(k,x,y-12,1.95)}
      <g><circle cx="${x-112}" cy="${by-24}" r="25" fill="#d9574a" stroke="${INK}" stroke-width="4"/><text x="${x-112}" y="${by-13}" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">${i+1}</text></g>
      ${M.label(name,x,by+74,34)}`; }).join('');
  return page(title(a.title,'Stawiajcie figurki na polach. Przerywane pola wracają do zamku.')+
    svg(`0 0 1400 ${H}`,`<rect width="1400" height="${H}" fill="${L.bg}"/>${spots}${land}${river}<path d="${d}" fill="none" stroke="${L.road}" stroke-width="64" stroke-linejoin="round" opacity=".85"/>${deco}${stones}${stops}`,'map')+
    `<footer>${L.at.map((_,i)=>`<span><b>${i+1}</b> w domu:</span>`).join('')}</footer>`,'adv');
}
const long=ADVENTURES.filter(a=>!a.quick);
long.filter(a=>!LAY[a.id]).forEach(a=>console.warn('No layout for adventure',a.id));

const CSS=`@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'Baloo 2',sans-serif;color:${INK};-webkit-print-color-adjust:exact;print-color-adjust:exact}
section{width:297mm;height:209.8mm;padding:8mm 10mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;align-items:center;gap:2mm}section:last-child{break-after:auto}
header{width:100%;display:flex;align-items:baseline;justify-content:space-between;gap:8mm;line-height:1}header b{font-size:9mm;font-weight:800;white-space:nowrap}header span{font-size:4.2mm;font-weight:600}
.map{flex:1;min-height:0;max-width:100%;border:1mm solid ${INK};border-radius:4mm}
.sheet{flex:none;width:268.7mm;height:190mm;display:block}
.old{font-family:Almendra,'Baloo 2',serif}.over{width:277mm;flex:none;border:.7mm solid ${INK}}.plan{width:277mm;flex:1;display:grid;gap:1.5mm;align-items:stretch;font-size:4.2mm;font-weight:600}.plan span{border:.4mm solid ${INK};border-radius:2mm;display:flex;gap:2mm;align-items:center;justify-content:center}.plan b{color:#d9574a;font-size:6mm}
.sheet.bw{outline:.25mm dashed #b9b2aa}
.adv .map{width:277mm;flex:none}
footer{width:100%;flex:1;display:flex;gap:4mm;align-items:center;font-size:4mm;font-weight:600}footer span{flex:1;border-bottom:.4mm dashed ${INK};white-space:nowrap}footer b{display:inline-grid;place-items:center;width:5.5mm;height:5.5mm;border-radius:50%;background:#d9574a;color:#fff;font-weight:800}
.side{margin:0;font-size:3.2mm;font-weight:600}
.clouds{width:100%;flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);place-items:center}.clouds svg{width:46mm;display:block}
.bw [fill]:not([fill="none"]):not([fill="${INK}"]):not(text){fill:#fff}.bw [stroke]:not([stroke="none"]):not(text):not([stroke="${INK}"]){stroke:#b9b2aa}.bw [stroke-width="62"],.bw [stroke-width="34"],.bw [stroke-width="14"],.bw [stroke-width="12"]:not(text),.bw [stroke-width="10"],.bw [stroke-width="7.5"],.bw [stroke-width="6"]:not([stroke="${INK}"]),.bw [stroke-width="5.5"],.bw [stroke="#c5bbae"]{stroke:#fff!important}.bw text[font-size="76"]{fill:#fff}.bw [opacity]{opacity:0}`;
const doc=b=>`<!doctype html><html lang="pl"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Almendra:wght@700&display=block"><style>${CSS}</style><body>${b}</body></html>`;

(async()=>{
  const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}), pg=await b.newPage();
  for(const [f,body] of [['mapa-krainy',worldPages()],['mapa-z-kartek',bigMapPages()],['mapy-przygod',long.filter(a=>LAY[a.id]).map(adventureMap).join('')]]){
    await pg.setContent(doc(body),{waitUntil:'load'}); await pg.evaluate(()=>document.fonts.ready);
    if(!await pg.evaluate(()=>[...document.fonts].some(x=>x.family.includes('Baloo')&&x.status==='loaded'))) throw new Error('The Baloo 2 font did not load');
    const cut=await pg.evaluate(()=>[...document.querySelectorAll('.place')].filter(g=>{ const a=g.getBoundingClientRect(), b=g.closest('svg').getBoundingClientRect(), m=b.width*.02; if(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom) return false; return a.left<b.left+m||a.right>b.right-m||a.top<b.top+m||a.bottom>b.bottom-m; }).map(g=>g.dataset.name));
    if(cut.length) throw new Error('Too close to a page edge: '+cut);
    const file=path.join(__dirname,f+'.pdf'); await pg.pdf({path:file,preferCSSPageSize:true,printBackground:true}); console.log(f,Math.round(fs.statSync(file).size/1024)+' KB');
  }
  await b.close();
})();
