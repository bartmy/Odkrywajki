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

/* every page of the world has exactly the same size on paper, so pages can be joined edge to edge */
const sheet=(body,cls,tip)=>page(svg(VB,body,'sheet '+cls)+`<p class="side">${tip}</p>`);
const JOIN='Mapa rośnie: odetnij biały brzeg i doklej następną kartkę z dowolnej strony. Drukuj w rozmiarze 100%.';
/* an empty page that fits on any side of any other page: only the coast, the ends of the roads and room to draw */
const emptyLand=()=>{
  const {side:[a,b,m],top:[l,r,t]}=M.GATE, x0=W.x,x1=W.x+W.w,y0=W.y,y1=W.y+W.h,o=80;
  const d=`M${x0-o} ${a} H${x0} C${x0+150} ${a} ${x0+110} ${y0+210} ${x0+260} ${y0+170} C${x0+400} ${y0+130} ${l} ${y0+130} ${l} ${y0} V${y0-o} H${r} V${y0} C${r} ${y0+130} ${r+60} ${y0+90} ${r+210} ${y0+150} C${r+360} ${y0+190} ${x1-140} ${a} ${x1} ${a} H${x1+o} V${b} H${x1} C${x1-150} ${b} ${x1-110} ${y1-190} ${x1-270} ${y1-150} C${x1-400} ${y1-120} ${r} ${y1-150} ${r} ${y1} V${y1+o} H${l} V${y1} C${l} ${y1-140} ${l-90} ${y1-90} ${l-230} ${y1-140} C${l-380} ${y1-180} ${x0+150} ${b} ${x0} ${b} H${x0-o}Z`;
  const halo=(w,f)=>`<path d="${d}" fill="${f}" stroke="${f}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const roads=[`M${x0-20} ${m} h150`,`M${x1+20} ${m} h-150`,`M${t} ${y0-20} v130`,`M${t} ${y1+20} v-130`];
  return `<rect x="${x0}" y="${y0}" width="${W.w}" height="${W.h}" fill="#93cce8"/>`+halo(62,'#a3d5ec')+halo(34,'#b8e0f1')+halo(14,'#d6eff8')+`<path d="${d}" fill="#fffdf6" stroke="${INK}" stroke-width="4"/>`+
    `<g fill="none" stroke="#a9794a" stroke-width="4" stroke-dasharray="9 10" stroke-linecap="round">${roads.map(q=>`<path d="${q}"/>`).join('')}</g>`+
    [[x0+80,y0+70],[x0+210,y0+50],[x1-90,y0+80],[x1-230,y0+50],[x0+90,y1-70],[x0+230,y1-50],[x1-80,y1-90],[x1-220,y1-50]].map(([x,y])=>M.deco('wave',x,y,.8)).join('');
};
const worldPages=()=>sheet(worldArt(),'',JOIN)+sheet(worldArt(),'bw',JOIN)+
  sheet(emptyLand(),'','Nowa kraina: narysuj, co tu jest. Odetnij białe brzegi i doklej kartkę do mapy z dowolnej strony. Drukuj w rozmiarze 100%.');

/* poster: 2 × 2 sheets; sheets on the left and on top carry an extra strip for glue */
const OV=8, PW=277, PH=190, S=(2*PH-OV)/W.h, FULLW=W.w*S;                 // mm per map unit so that two sheets fill the height
const posterPages=()=>{
  let out=''; const half=FULLW/2, x0=[0,half-OV/2], w=half+OV/2, y0=[0,PH-OV];
  for(let j=0;j<2;j++) for(let i=0;i<2;i++){
    const vb=[W.x+x0[i]/S,W.y+y0[j]/S,w/S,PH/S].join(' ');
    const right=i===0, down=j===0;
    out+=page(`<div class="tile" style="width:${w}mm;height:${PH}mm">${svg(vb,worldArt())}
      ${right?`<i style="right:0;top:0;bottom:0;width:${OV}mm"></i>`:''}${down?`<i style="left:0;right:0;bottom:0;height:${OV}mm"></i>`:''}</div>
      <p class="side">Kartka ${j*2+i+1} z 4 (${['góra','dół'][j]}, ${['lewa','prawa'][i]}). Drukuj w rozmiarze 100%. ${['Jasne paski posmaruj klejem i naklej na nie sąsiednie kartki.','Odetnij biały brzeg z lewej i naklej na kartkę 1. Dolny pasek posmaruj klejem.','Odetnij biały brzeg u góry i naklej na kartkę 1. Prawy pasek posmaruj klejem.','Odetnij białe brzegi z lewej i u góry i naklej na końcu.'][j*2+i]}</p>`,'poster');
  }
  const cloud=`<div>${svg('-82 -76 164 138',M.cloudShape(0,0)+'<text x="0" y="26" text-anchor="middle" font-size="58" font-weight="800" fill="#c8bfae">?</text>')}</div>`;
  for(let n=0;n<2;n++) out+=page(title('Chmury odkrywców','Wytnij i połóż na nieodkrytych miejscach plakatu. Gdy drużyna dotrze do miejsca, zdejmij chmurę.')+`<div class="clouds">${cloud.repeat(12)}</div>`);
  return out;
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
    at:[['zamek',200,650],['gniazdo',420,220],['chmurna',930,210],['teczowy',1180,480],['burza',760,650]]},
  turniej:{bg:'#dbe79b',spot:'#cbdc86',road:'#f6e7bd',deco:['tree','flower','hill','tree','rock','pine'],
    at:[['zamek',200,300],['laka',640,200],['labirynt',1160,260],['port',1080,660],['las',560,650]]}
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
.sheet.bw{outline:.25mm dashed #b9b2aa}
.adv .map{width:277mm;flex:none}
footer{width:100%;flex:1;display:flex;gap:4mm;align-items:center;font-size:4mm;font-weight:600}footer span{flex:1;border-bottom:.4mm dashed ${INK};white-space:nowrap}footer b{display:inline-grid;place-items:center;width:5.5mm;height:5.5mm;border-radius:50%;background:#d9574a;color:#fff;font-weight:800}
.poster{padding:8mm 10mm 0;gap:1mm}.tile{position:relative;flex:none}.tile svg{display:block;width:100%;height:100%}.tile i{position:absolute;background:#ffffffb8;border:0 dashed ${INK}}.side{margin:0;font-size:3.2mm;font-weight:600}
.clouds{width:100%;flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);place-items:center}.clouds svg{width:${164*S}mm;display:block}
.bw [fill]:not([fill="none"]):not([fill="${INK}"]):not(text){fill:#fff}.bw [stroke]:not([stroke="none"]):not(text):not([stroke="${INK}"]){stroke:#b9b2aa}.bw [stroke-width="62"],.bw [stroke-width="34"],.bw [stroke-width="14"],.bw [stroke-width="12"]:not(text),.bw [stroke-width="10"],.bw [stroke-width="7.5"],.bw [stroke-width="6"]:not([stroke="${INK}"]),.bw [stroke-width="5.5"],.bw [stroke="#c5bbae"]{stroke:#fff!important}.bw text[font-size="76"]{fill:#fff}.bw [opacity]{opacity:0}`;
const doc=b=>`<!doctype html><html lang="pl"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=block"><style>${CSS}</style><body>${b}</body></html>`;

module.exports={emptyLand,worldArt};
if(require.main===module) (async()=>{
  const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}), pg=await b.newPage();
  for(const [f,body] of [['mapa-krainy',worldPages()],['mapa-krainy-plakat',posterPages()],['mapy-przygod',long.filter(a=>LAY[a.id]).map(adventureMap).join('')]]){
    await pg.setContent(doc(body),{waitUntil:'load'}); await pg.evaluate(()=>document.fonts.ready);
    if(!await pg.evaluate(()=>[...document.fonts].some(x=>x.family.includes('Baloo')&&x.status==='loaded'))) throw new Error('The Baloo 2 font did not load');
    const file=path.join(__dirname,f+'.pdf'); await pg.pdf({path:file,preferCSSPageSize:true,printBackground:true}); console.log(f,Math.round(fs.statSync(file).size/1024)+' KB');
  }
  await b.close();
})();
