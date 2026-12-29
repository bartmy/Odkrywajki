/* Monster trucks: a side-view stunt arena and a workshop where every part changes how the truck drives.
   1. TRACK and truckWorld() = the physics, no drawing (also runs in Node, see the export at the end)
   2. TRUCK_TEXT = all words, one column per language, merged into TEXT of the hub
   3. drawTruck() and initTrucks(hub) = pictures, screens and sounds; index.html calls initTrucks once
   Units are metres and seconds, y points up, angle > 0 = nose up. The truck cannot be lost: on its roof it hops back onto its wheels. */

/* ============ 1. TRACK + PHYSICS ============ */
const TRACK={
  len:440, finish:404,
  bumps:[{x:22,n:3,w:6,h:.55}],
  ramps:[{x:52,w:9,h:1.8},{x:160,w:14,h:4,long:true},{x:266,w:11,h:4.6,high:true},{x:346,w:10,h:3}],   // each ends in a drop: a jump
  cars:[{x:98},{x:103.6},{x:109.2},{x:178},{x:183.6},{x:238,stack:true}],
  mud:[{x:124,w:18}],
  balloons:{x:283,n:6,gap:2.5,y:13.4}                          // only strong springs reach them
};
const TRUCK_PARTS={
  wheels:[{r:.72,mud:3.6,crush:2.2},{r:.98,mud:7,crush:5},{r:1.24,mud:12,crush:9}],
  springs:[{boost:0},{boost:2.4},{boost:5}],
  engine:[{v:11.5,a:9},{v:14,a:10.5},{v:17,a:12}]
};
const CAR_W=4.6, CAR_H=1.35, STACK_H=2.6, LONG_GOAL=20, G=9.8;

/* ground without cars, sampled once every 10 cm */
const GROUND=(()=>{ const n=TRACK.len*10+1, g=new Float32Array(n);
  for(let i=0;i<n;i++){ const x=i/10; let h=0;
    for(const b of TRACK.bumps) if(x>b.x&&x<b.x+b.n*b.w) h=b.h/2*(1-Math.cos((x-b.x)/b.w*2*Math.PI));
    for(const r of TRACK.ramps) if(x>r.x&&x<=r.x+r.w) h=r.h*((x-r.x)/r.w)**2;
    for(const m of TRACK.mud) if(x>m.x&&x<m.x+m.w) h=-.35*Math.min(1,(x-m.x)/2,(m.x+m.w-x)/2);
    g[i]=h; }
  return g; })();
function groundAt(x){ const f=Math.max(0,Math.min(TRACK.len,x))*10, i=Math.min(GROUND.length-2,Math.floor(f)); return GROUND[i]+(GROUND[i+1]-GROUND[i])*(f-i); }
function carShape(c,x){                                      // height of a car (or a pile of two) at x; c.sq 0..1 = how flat
  const d=Math.abs(x-c.x); if(d>CAR_W/2) return 0;
  const H=c.stack?STACK_H:CAR_H, top=H*(1-.68*c.sq), edge=Math.min(1,(CAR_W/2-d)/(c.solid?.12:1.1));
  return top*edge;
}

/* own = levels 0..2 of wheels, springs and engine. step(inp,dt) with inp={gas,brake,back,fwd}; events are read and emptied by the caller */
function truckWorld(own){
  const wh=TRUCK_PARTS.wheels[own.wheels], sp=TRUCK_PARTS.springs[own.springs], en=TRUCK_PARTS.engine[own.engine];
  const B=1.65, MY=-.15, TRAVEL=.75, KK=2.1;                   // half wheelbase, spring mount, spring travel, rotational inertia per kg
  const cars=TRACK.cars.map(c=>({...c,sq:0,hit:false,solid:!!c.stack&&own.wheels===0}));
  const balloons=Array.from({length:TRACK.balloons.n},(_,i)=>({x:TRACK.balloons.x+i*TRACK.balloons.gap,y:TRACK.balloons.y+Math.sin(i*1.9)*.35,got:false}));
  const w={x:8,y:wh.r+1.0,a:0,vx:0,vy:0,va:0,t:0,cars,balloons,r:wh.r,vmax:en.v,
    wheels:[{o:-B,comp:0,spin:0,on:false},{o:B,comp:0,spin:0,on:false}],
    air:null,airT:0,roofT:0,rolling:0,wheelie:0,stuck:0,stuckX:8,inMud:false,muddy:0,done:false,events:[]};
  const height=x=>{ let h=groundAt(x); for(const c of cars) if(Math.abs(x-c.x)<CAR_W/2) h+=carShape(c,x); return h; };
  w.height=height;
  const HULL=[[-1.1,1.35],[.9,1.35],[2.2,.55],[-2.2,.55],[2.2,-.05],[-2.2,-.05]];
  const norm=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
  const ev=(k,d)=>w.events.push({k,...d});
  function force(px,py,fx,fy,dt,arm=1){ w.vx+=fx*dt; w.vy+=fy*dt; w.va+=((px-w.x)*fy-(py-w.y)*fx*arm)/KK*dt; }

  function sub(inp,dt){
    const ca=Math.cos(w.a), sa=Math.sin(w.a); let on=0, hull=false;
    w.vy-=G*dt; w.inMud=false;
    for(const q of w.wheels){
      const mx=w.x+q.o*ca-MY*sa, my=w.y+q.o*sa+MY*ca;           // spring mount
      const cx=mx+TRAVEL*sa, cy=my-TRAVEL*ca;                  // wheel centre with the spring fully stretched
      let need=-99, sx=cx;
      for(let i=-6;i<=6;i++){ const ox=i/6*wh.r*.995, h=height(cx+ox)+Math.sqrt(wh.r*wh.r-ox*ox); if(h>need){ need=h; sx=cx+ox; } }
      const pen=need-cy; q.on=false;
      if(pen>0&&ca>-.2){
        const nx=(cx-sx)/wh.r, ny=Math.sqrt(Math.max(0,1-nx*nx)), p=pen*Math.max(.12,ny);
        const vx=w.vx-w.va*(cy-w.y), vy=w.vy+w.va*(cx-w.x), vn=vx*nx+vy*ny;
        let F=46*p-7*vn; if(p>TRAVEL) F+=420*(p-TRAVEL)-9*vn;
        F=Math.max(0,Math.min(260,F));
        force(cx,cy,nx*F,ny*F,dt);
        q.on=true; on++;
        /* along the ground: engine, brake, mud, rolling */
        const tx=ny, ty=-nx, vt=vx*tx+vy*ty;
        const mud=TRACK.mud.some(m=>cx>m.x+.5&&cx<m.x+m.w-.5); if(mud){ w.inMud=true; w.muddy=Math.min(1,w.muddy+dt*.5); }
        const vmax=mud?wh.mud:en.v; let T=0;
        if(w.done) T=-Math.max(-7,Math.min(7,vt*3));
        else if(inp.gas) T=vt<vmax?en.a*Math.min(1,(vmax-vt)/3):0;
        else if(inp.brake) T=vt>.4?-13:vt>-5?-6:0;
        else T=-vt*.35;
        if(mud&&vt>vmax) T-=Math.min(16,(vt-vmax)*4);
        force(cx,cy,tx*T/2,ty*T/2,dt,.3);
        q.spin+=(vt+(inp.gas&&mud?5:0))/wh.r*dt;
        for(const c of cars) if(Math.abs(cx-c.x)<CAR_W/2&&!c.solid&&F>2&&cy-wh.r<carShape(c,cx)+groundAt(cx)+.4){
          c.sq=Math.min(1,c.sq+wh.crush*dt*Math.min(1.5,F/8));
          if(!c.hit&&c.sq>.35){ c.hit=true; ev('crush',{x:c.x,stack:!!c.stack}); } }
      } else q.spin+=(inp.gas&&!w.done?en.v*1.1/wh.r:0)*dt;
      const up=Math.max(.45,ca), tgt=q.on?Math.min(TRAVEL,Math.max(0,pen)/up):0;
      q.comp+=(tgt-q.comp)*Math.min(1,dt*(q.on?60:9));
    }
    for(const [hx,hy] of HULL){ const px=w.x+hx*ca-hy*sa, py=w.y+hx*sa+hy*ca, pen=height(px)-py;
      if(pen>0){ const vx=w.vx-w.va*(py-w.y), vy=w.vy+w.va*(px-w.x), p=Math.min(pen,.5);
        const F=Math.max(0,230*p-13*vy); force(px,py,-Math.max(-3,Math.min(3,vx))*2,F,dt); hull=true; } }
    /* tilting: buttons in the air, a wheelie on the ground; with no button the truck levels itself out */
    const na=norm(w.a), tilt=(inp.back?1:0)-(inp.fwd?1:0);
    if(on===0&&!hull){
      if(tilt&&!w.rolling) w.va+=(tilt*6.4-w.va)*Math.min(1,dt*7);
      else { const K=w.rolling?26:15, rot=w.air&&!w.rolling?w.a-w.air.a:0;       // past a third of a turn it finishes the flip by itself
        const off=Math.abs(rot)>1.9&&na*rot>0&&Math.abs(na)>1.2?na-Math.sign(rot)*2*Math.PI:na;
        w.va+=(-Math.max(-2.4,Math.min(2.4,off))*K-w.va*(w.rolling?7:5.5))*dt; }
    } else if(tilt>0&&on){ w.va+=24*Math.max(-.4,1-Math.max(0,na)/.62)/KK*dt; if(na>.3) w.va-=w.va*3*dt; }
    else if(tilt<0&&on){ w.va-=8*Math.max(0,1+na/.3)/KK*dt; }
    if(on&&w.vy>7.5) w.vy=7.5;                                  // no wild kicks off a car's edge
    w.va=Math.max(-8,Math.min(8,w.va));
    w.x+=w.vx*dt; w.y+=w.vy*dt; w.a+=w.va*dt;
    if(w.x<3){ w.x=3; w.vx=Math.max(0,w.vx); } if(w.x>TRACK.len-5){ w.x=TRACK.len-5; w.vx=Math.min(0,w.vx); }
    const floor=height(w.x)-.2; if(w.y<floor){ w.y=floor; w.vy=Math.max(0,w.vy); }                      // safety net: never under the ground
    return {on,hull};
  }

  w.step=(inp,dt)=>{
    const n=Math.max(1,Math.ceil(dt*300)); let s;
    for(let i=0;i<n;i++) s=sub(inp,dt/n);
    w.t+=dt; const {on,hull}=s, na=norm(w.a);
    /* in the air → a jump */
    if(!on&&!hull){
      if(!w.air){ w.air={x:w.x,y:w.y,a:w.a,top:w.y,hop:w.rolling>0,long:0};
        const lip=TRACK.ramps.find(r=>w.x>r.x+r.w*.6&&w.x<r.x+r.w+3); if(lip){ w.air.lip=lip.x+lip.w;
          if(w.vy>1.5&&!lip.used){ w.vy=Math.min(w.vy,6.5)+sp.boost;                    // speed gives distance, springs give height
            ev('takeoff',{boost:own.springs}); } } }
      w.air.top=Math.max(w.air.top,w.y); w.airT+=dt;
    } else if(w.air){
      if(w.airT>.25&&Math.abs(na)<1.15){
        const j=w.air, dist=Math.max(0,Math.round(w.x-j.x)), rot=w.a-j.a, flips=Math.floor((Math.abs(rot)+1.1)/(2*Math.PI));
        ev('land',{dist,x0:j.x,x1:w.x,up:j.top-j.y,flips:j.hop?0:flips,dir:Math.sign(rot),hop:j.hop,t:w.airT});
      }
      w.air=null; w.airT=0; w.rolling=0;
    }
    for(const b of balloons) if(!b.got&&Math.abs(b.x-w.x)<2.3&&Math.abs(b.y-w.y-.6)<1.9){ b.got=true; ev('balloon',{x:b.x,y:b.y}); }
    /* on its roof or side: hop back onto the wheels */
    w.roofT=hull&&Math.abs(na)>1.05?w.roofT+dt:0;
    if(w.roofT>.7){ w.roofT=0; w.rolling=1; w.vy=8.2; w.vx=Math.max(1.5,Math.min(4,w.vx)); w.y+=.25; w.air=null; ev('roll'); }
    /* wheelie: rear wheel on the ground, front one up */
    if(w.wheels[0].on&&!w.wheels[1].on&&!hull&&na>.16&&w.vx>1){ w.wheelie+=dt; if(w.wheelie>1.1&&!w.wheelieOn){ w.wheelieOn=true; ev('wheelie'); } }
    else if(w.wheels[1].on||hull||w.airT>.4){ w.wheelie=0; w.wheelieOn=false; }
    /* nobody stays stuck: after a while of trying the truck hops over */
    if(inp.gas&&!w.done&&w.x<w.stuckX+.6){ w.stuck+=dt; if(w.stuck>2.6){ w.stuck=0; w.vy=9.5; w.vx=6; w.y+=.2; w.rolling=1; ev('help',{wall:cars.some(c=>c.solid&&Math.abs(c.x-w.x)<7)}); } }
    else { w.stuck=0; w.stuckX=w.x; }
    if(!w.done&&w.x>TRACK.finish){ w.done=true; ev('finish'); }
  };
  return w;
}

/* ============ 2. TEXT ============ */
const TRUCK_TEXT={
  mtTitle:     {pl:'Warsztat',                               en:'Workshop'},
  mtHello:     {pl:'Witaj w warsztacie monster trucków! Wybierz części i jedziemy na arenę!', en:"Welcome to the monster truck workshop! Pick your parts and let's go to the arena!"},
  mtGo:        {pl:'Na arenę!',                              en:'To the arena!'},
  mtMission:   {pl:'Misja',                                  en:'Mission'},
  mtShopBtn:   {pl:'Warsztat',                               en:'Workshop'},
  mtTab_wheels:{pl:'Koła',                                   en:'Wheels'},
  mtTab_springs:{pl:'Sprężyny',                              en:'Springs'},
  mtTab_engine:{pl:'Silnik',                                 en:'Engine'},
  mtTab_paint: {pl:'Kolor',                                  en:'Paint'},
  mtTab_deco:  {pl:'Wzór',                                   en:'Pattern'},
  mtTab_body:  {pl:'Kształt',                                en:'Body'},
  mtTab_horn:  {pl:'Klakson',                                en:'Horn'},
  mtSay_wheels:{pl:'Koła! Duże koła przejadą po autach i po błocie.', en:'Wheels! Big wheels roll over cars and through mud.'},
  mtSay_springs:{pl:'Sprężyny! Mocne sprężyny skaczą wyżej.', en:'Springs! Strong springs jump higher.'},
  mtSay_engine:{pl:'Silnik! Mocny silnik jedzie szybciej i skacze dalej.', en:'The engine! A strong engine goes faster and jumps farther.'},
  mtSay_paint: {pl:'Wybierz kolor! Nowe kolory odkryjesz w garażu, w Wyścigach.', en:'Pick a colour! Discover new colours in the Racing garage.'},
  mtSay_deco:  {pl:'Wybierz wzór!',                          en:'Pick a pattern!'},
  mtSay_body:  {pl:'Jaki ma być twój truck?',                en:'What should your truck look like?'},
  mtSay_horn:  {pl:'Wybierz klakson!',                       en:'Pick a horn!'},
  wheels0:     {pl:'Małe koła',                              en:'Small wheels'},
  wheels1:     {pl:'Duże koła',                              en:'Big wheels'},
  wheels2:     {pl:'Ogromne koła',                           en:'Giant wheels'},
  springs0:    {pl:'Zwykłe sprężyny',                        en:'Plain springs'},
  springs1:    {pl:'Mocne sprężyny',                         en:'Strong springs'},
  springs2:    {pl:'Supersprężyny',                          en:'Super springs'},
  engine0:     {pl:'Zwykły silnik',                          en:'Plain engine'},
  engine1:     {pl:'Mocny silnik',                           en:'Strong engine'},
  engine2:     {pl:'Supersilnik',                            en:'Super engine'},
  body_pickup: {pl:'Pikap',                                  en:'Pickup'},
  body_shark:  {pl:'Rekin',                                  en:'Shark'},
  body_dragon: {pl:'Smok',                                   en:'Dragon'},
  deco_none:   {pl:'Bez wzoru',                              en:'No pattern'},
  deco_flames: {pl:'Płomienie',                              en:'Flames'},
  deco_stripes:{pl:'Paski',                                  en:'Stripes'},
  deco_stars:  {pl:'Gwiazdki',                               en:'Stars'},
  deco_dots:   {pl:'Kropki',                                 en:'Dots'},
  horn_deep:   {pl:'Głośna trąba',                           en:'Big horn'},
  horn_train:  {pl:'Pociąg',                                 en:'Train'},
  horn_laugh:  {pl:'Śmieszny klakson',                       en:'Silly horn'},
  horn_roar:   {pl:'Ryk potwora',                            en:'Monster roar'},
  mtNeed:      {pl:'Potrzebujesz jeszcze {n|nomf} {cw}. Zdobędziesz je na arenie!', en:'You need {n} more {cw}. Earn them in the arena!'},
  mtStart:     {pl:'Trzy, dwa, jeden, start!',               en:'Three, two, one, go!'},
  mtFirst:     {pl:'Trzymaj zielony guzik, żeby jechać. W powietrzu naciśnij strzałkę, żeby zrobić salto!', en:'Hold the green button to drive. In the air, press an arrow to do a flip!'},
  mtMetres:    {pl:'{n|nom} {w}!',                           en:'{n} {w}!'},
  mtRecord:    {pl:'Nowy rekord!',                           en:'New record!'},
  mtBack:      {pl:'Salto w tył!',                           en:'Backflip!'},
  mtFront:     {pl:'Salto w przód!',                         en:'Front flip!'},
  mtDouble:    {pl:'Podwójne salto!',                        en:'Double flip!'},
  mtHigh:      {pl:'Ale wysoko!',                            en:'So high!'},
  mtWheelie:   {pl:'Jazda na dwóch kołach!',                 en:'Wheelie!'},
  mtCrush:     {pl:'Chrup! Auto zgniecione!',                en:'Crunch! Car crushed!'},
  mtStack:     {pl:'Bum! Cała wieża aut zgnieciona!',        en:'Boom! The whole tower of cars is crushed!'},
  mtMud:       {pl:'Błotna kąpiel!',                         en:'Mud bath!'},
  mtRoll:      {pl:'Hop! I znowu na kołach!',                en:'Hop! Back on the wheels!'},
  mtHelp:      {pl:'Hop, pomagam!',                          en:"Hop, let me help!"},
  mtHelpWall:  {pl:'Hop! Większe koła zgniotą tę wieżę!',    en:'Hop! Bigger wheels would crush this tower!'},
  mtFinish:    {pl:'Meta!',                                  en:'Finish!'},
  mtTotal:     {pl:'Razem {n|nomf} {w}!',                    en:'{n} {w} in total!'},
  mtSum:       {pl:'Policz gwiazdki za sztuczki! Ile to jest {q}?', en:'Count the trick stars! How much is {q}?'},
  mtPlus:      {pl:' dodać ',                                en:' plus '},
  mtSumOk:     {pl:'Brawo! {q} to {n|nom}! Dostajesz trzy monety!', en:'Well done! {q} is {n}! You get three coins!'},
  mtSumNo:     {pl:'Policzmy razem: {q}.',                   en:"Let's count together: {q}."},
  mtWhich:     {pl:'Co pomoże: koła, sprężyny czy silnik?',  en:'What will help: wheels, springs or the engine?'},
  mis_cars:    {pl:'Misja! Trzeba zgnieść wielką wieżę aut.', en:'Mission! Crush the big tower of cars.'},
  mis_high:    {pl:'Misja! Trzeba dosięgnąć złotych balonów wysoko na niebie.', en:'Mission! Reach the golden balloons high in the sky.'},
  mis_far:     {pl:'Misja! Trzeba skoczyć bardzo daleko: dwadzieścia metrów.', en:'Mission! Jump very far: twenty metres.'},
  misOk_cars:  {pl:'Tak! Ogromne koła wjadą na wieżę. Pożyczam ci je na tę misję!', en:'Yes! Giant wheels will climb the tower. You can borrow them for this mission!'},
  misOk_high:  {pl:'Tak! Supersprężyny skoczą najwyżej. Pożyczam ci je na tę misję!', en:'Yes! Super springs jump the highest. You can borrow them for this mission!'},
  misOk_far:   {pl:'Tak! Supersilnik rozpędzi nas najbardziej. Pożyczam ci go na tę misję!', en:'Yes! The super engine is the fastest. You can borrow it for this mission!'},
  misNo_wheels:{pl:'Koła pomagają jechać po autach i po błocie. Co jeszcze możemy wybrać?', en:'Wheels help us roll over cars and mud. What else could we pick?'},
  misNo_springs:{pl:'Sprężyny pomagają skakać wysoko. Co jeszcze możemy wybrać?', en:'Springs help us jump high. What else could we pick?'},
  misNo_engine:{pl:'Silnik pomaga jechać szybko i skakać daleko. Co jeszcze możemy wybrać?', en:'The engine helps us go fast and jump far. What else could we pick?'},
  misWon:      {pl:'Misja wykonana! Dostajesz pięć monet!',  en:'Mission complete! You get five coins!'},
  misNext:     {pl:'Misja jeszcze czeka. Spróbujemy znowu!', en:"The mission is still waiting. Let's try again!"},
};
const METREW={pl:['metr','metry','metrów'],en:['metre','metres']}, STARW={pl:['gwiazdka','gwiazdki','gwiazdek'],en:['star','stars']};

/* ============ 3. WORKSHOP DATA — add a body, pattern or horn = add one row (and its drawing or sound) ============ */
const TRUCK_SHOP=[
  ...['wheels','springs','engine'].flatMap(p=>[0,10,25].map((price,i)=>({k:p+i,type:p,lvl:i,price}))),
  {k:'body_pickup',type:'body',price:0},{k:'body_shark',type:'body',price:15},{k:'body_dragon',type:'body',price:25},
  {k:'deco_none',type:'deco',price:0},{k:'deco_flames',type:'deco',price:0},{k:'deco_stripes',type:'deco',price:0},{k:'deco_stars',type:'deco',price:8},{k:'deco_dots',type:'deco',price:8},
  {k:'horn_deep',type:'horn',price:0},{k:'horn_laugh',type:'horn',price:0},{k:'horn_train',type:'horn',price:8},{k:'horn_roar',type:'horn',price:12}];
const TRUCK_MISSIONS=[{k:'cars',part:'wheels'},{k:'high',part:'springs'},{k:'far',part:'engine'}];
const TRUCK_TABS=['wheels','springs','engine','paint','deco','body','horn'];
const TRICK_ICON={jump:'📏',high:'☁️',flip:'🔄',wheelie:'🛞',crush:'💥',mud:'🟤',balloon:'🎈'};

/* ---------- the truck; origin = centre of the truck, metres, y up. v = {wheels,springs,engine,body,deco,color,deco2} ---------- */
const P2=typeof Path2D==='undefined'?null:{
  pickup:new Path2D('M-2.35 .12 L-2.4 .78 L-.85 .78 L-.7 1.42 Q-.68 1.5 -.55 1.5 L.5 1.5 Q.66 1.5 .75 1.38 L1.15 .86 L2.2 .72 Q2.42 .68 2.42 .5 L2.42 .12 Z'),
  shark:new Path2D('M-2.9 1.5 Q-2.55 .95 -2.1 .85 Q-1.3 1.15 -.75 1.22 Q-.75 1.8 -1.05 2.1 Q-.2 1.95 .15 1.25 Q1.6 1.2 2.85 .62 Q2.6 .42 2.2 .38 L2.3 .1 Q.2 -.12 -1.7 .15 Q-2.3 .35 -2.95 .1 Q-2.55 .55 -2.6 .8 Z'),
  dragon:new Path2D('M-3.1 1.55 L-2.95 1.0 Q-2.4 .95 -2.1 .45 L-1.9 .1 L1.75 .1 L1.95 .55 L2.7 .6 Q3 .7 2.95 1.0 Q2.6 1.2 2.3 1.55 Q1.8 1.85 1.4 1.5 Q1.2 1.1 .8 1.05 L-1.3 1.05 Q-2.1 1.2 -2.75 1.45 Z')
};
function truckDeco(c,kind,col){
  c.fillStyle=col; c.strokeStyle=col;
  if(kind==='flames'){ for(const [x,h] of [[2.3,.62],[1.7,.75],[1.05,.6],[.4,.72],[-.25,.5]]){ c.beginPath(); c.moveTo(x+.45,.1); c.quadraticCurveTo(x+.1,h*.6,x-.75,h+.02); c.quadraticCurveTo(x-.35,h*.35,x-.4,.1); c.fill(); } }
  else if(kind==='stripes'){ c.lineWidth=.2; for(let x=-3;x<3.2;x+=.62){ c.beginPath(); c.moveTo(x,-.1); c.lineTo(x+.8,2.2); c.stroke(); } }
  else if(kind==='stars'||kind==='dots'){ for(const [x,y,r] of [[-1.95,.5,.2],[-1.05,.45,.24],[-.1,.5,.2],[.75,.42,.24],[1.6,.42,.2],[0,1.2,.15]]){ c.beginPath();
    if(kind==='dots') c.arc(x,y,r*.8,0,7); else for(let i=0;i<10;i++){ const a=i*Math.PI/5+Math.PI/2, q=i%2?r*.45:r*1.1; c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } c.fill(); } }
}
function drawTruck(c,sx,sy,ppm,a,v,wheels,o={}){              // wheels: [{o,comp,spin}] as in truckWorld; o: {mud,flame,t,happy}
  const r=TRUCK_PARTS.wheels[v.wheels].r, dark='#1b1f2a', t=o.t||0;
  c.save(); c.translate(sx,sy); c.scale(ppm,-ppm); c.rotate(a); c.lineJoin='round'; c.lineCap='round';
  const wy=q=>-.15-.75+q.comp;
  /* springs and axles */
  for(const q of wheels){ const x=q.o, y=wy(q), top=.25, n=5, wdt=[.13,.17,.22][v.springs];
    c.strokeStyle='#5b6475'; c.lineWidth=.14; c.beginPath(); c.moveTo(x*.35,.05); c.lineTo(x,y); c.stroke();
    c.strokeStyle=['#c8ced8','#ffc83d','#ff5a4d'][v.springs]; c.lineWidth=[.07,.09,.12][v.springs]; c.beginPath();
    for(let i=0;i<=n*2;i++){ const px=x*.8+(i%2?wdt:-wdt), py=y+(top-y)*i/(n*2); i?c.lineTo(px,py):c.moveTo(px,py); } c.stroke(); }
  c.fillStyle=dark; c.fillRect(-2.1,-.08,4.2,.24);
  /* engine: pipes grow with the level */
  const e=v.engine, px=v.body==='pickup'?-1.05:-1.55, py=v.body==='pickup'?.75:.9;
  c.strokeStyle='#c8ced8'; c.lineWidth=.13+.03*e;
  for(let i=0;i<=e;i++){ const x=px-i*.32; c.beginPath(); c.moveTo(x,py-.4); c.lineTo(x-.08,py+.55+e*.12); c.lineTo(x-.25,py+.68+e*.12); c.stroke();
    if(o.flame>0){ const f=(.35+.3*e)*o.flame*(.85+.15*Math.sin(t*31+i)); c.fillStyle='#ff9f1c'; c.beginPath(); c.moveTo(x-.2,py+.8+e*.12); c.quadraticCurveTo(x-.5-f*.3,py+.95+e*.12,x-.35-f,py+.95+e*.12+f*.5); c.quadraticCurveTo(x-.5,py+.65+e*.12,x-.25,py+.6+e*.12); c.fill(); } }
  /* behind the body */
  if(v.body==='dragon'){ c.fillStyle='#ffc83d'; for(let i=0;i<6;i++){ const x=-2.2+i*.55, y=i<2?1.0:.98; c.beginPath(); c.moveTo(x-.24,y); c.lineTo(x-.05,y+.5); c.lineTo(x+.26,y); c.fill(); } }
  /* driver */
  const dx=v.body==='pickup'?.15:.45, dy=v.body==='pickup'?1.08:v.body==='shark'?1.5:1.36;
  if(v.body!=='pickup'){ c.fillStyle='#bfe6ff'; c.strokeStyle=dark; c.lineWidth=.07; c.beginPath(); c.arc(dx-.05,dy-.1,.55,0,Math.PI); c.closePath(); c.fill(); c.stroke(); }
  const face=()=>{ c.fillStyle='#ffd9b0'; c.beginPath(); c.arc(dx,dy,.27,0,7); c.fill(); c.fillStyle='#ff7f11'; c.beginPath(); c.arc(dx,dy+.06,.31,0,Math.PI); c.fill(); c.fillStyle=dark; c.beginPath(); c.arc(dx+.14,dy-.02,.045,0,7); c.fill();
    c.strokeStyle=dark; c.lineWidth=.045; c.beginPath(); c.arc(dx+.08,dy-.08,.11,-2.4,-.4); c.stroke(); };
  if(v.body!=='pickup') face();
  /* body */
  const P=P2[v.body]; c.fillStyle=v.color; c.fill(P); c.save(); c.clip(P);
  c.fillStyle='rgba(255,255,255,.16)'; c.fillRect(-3.2,.62,6.4,.16);
  if(v.body==='shark'){ c.fillStyle='#f4f6fa'; c.beginPath(); c.ellipse(.5,-.05,2.6,.42,0,0,7); c.fill(); }
  truckDeco(c,v.deco,v.deco2);
  if(o.mud>0){ c.fillStyle='rgba(107,74,43,.92)'; for(let i=0;i<16*o.mud;i++){ c.beginPath(); c.arc(-2.3+(i*1.37)%4.7,.05+((i*.53)%1)*.62,.1+((i*.31)%1)*.17,0,7); c.fill(); } }
  c.restore(); c.strokeStyle='rgba(20,33,61,.75)'; c.lineWidth=.07; c.stroke(P);
  if(v.body==='pickup'){ c.fillStyle='#bfe6ff'; c.beginPath(); c.moveTo(-.5,.86); c.lineTo(-.42,1.34); c.lineTo(.45,1.34); c.lineTo(.88,.86); c.closePath(); c.fill(); c.save(); c.clip(); face(); c.restore(); c.strokeStyle=dark; c.lineWidth=.06; c.stroke();
    c.fillStyle='#fff3c4'; c.beginPath(); c.arc(2.24,.5,.13,0,7); c.fill(); c.stroke(); c.fillStyle='#c8ced8'; c.fillRect(2.2,.02,.35,.18); c.fillRect(-2.55,.02,.35,.18); }
  else if(v.body==='shark'){ c.fillStyle='#fff'; c.beginPath(); c.arc(1.75,.82,.17,0,7); c.fill(); c.fillStyle=dark; c.beginPath(); c.arc(1.8,.82,.09,0,7); c.fill();
    c.fillStyle='#8e1b2e'; c.beginPath(); c.moveTo(2.5,.44); c.quadraticCurveTo(1.7,.5,1.25,.3); c.quadraticCurveTo(1.7,.12,2.28,.2); c.closePath(); c.fill();
    c.fillStyle='#fff'; for(let i=0;i<5;i++){ const x=1.45+i*.21; c.beginPath(); c.moveTo(x,.43-(i<1?.05:0)); c.lineTo(x+.1,.27); c.lineTo(x+.2,.45); c.fill(); }
    c.strokeStyle='rgba(20,33,61,.6)'; c.lineWidth=.06; for(let i=0;i<3;i++){ c.beginPath(); c.arc(1.0-i*.2,.62,.28,-.7,.7); c.stroke(); } }
  else { c.fillStyle='#fff'; c.beginPath(); c.arc(2.05,1.35,.18,0,7); c.fill(); c.fillStyle=dark; c.beginPath(); c.arc(2.11,1.35,.09,0,7); c.fill(); c.beginPath(); c.arc(2.75,.95,.05,0,7); c.fill();
    c.strokeStyle=dark; c.lineWidth=.06; c.beginPath(); c.moveTo(2.9,.78); c.quadraticCurveTo(2.5,.72,2.15,.88); c.stroke();
    c.fillStyle='#ffc83d'; for(const x of [1.45,1.75]){ c.beginPath(); c.moveTo(x-.1,1.55); c.lineTo(x-.35,2.15); c.lineTo(x+.18,1.66); c.fill(); }
    const f=Math.sin(t*3)*.12; c.fillStyle=v.deco2; c.strokeStyle=dark; c.lineWidth=.05; c.beginPath(); c.moveTo(-.3,.75); c.quadraticCurveTo(-.6,1.7+f,-1.75,1.95+f); c.quadraticCurveTo(-1.5,1.5+f,-1.65,1.2+f); c.quadraticCurveTo(-1.25,1.2,-1.15,.85); c.closePath(); c.fill(); c.stroke(); }
  /* wheels */
  for(const q of wheels){ const y=wy(q); c.save(); c.translate(q.o,y); c.rotate(-q.spin); const n=v.wheels===0?12:v.wheels===1?14:16;
    c.fillStyle=dark; c.beginPath(); for(let i=0;i<n*2;i++){ const g=i*Math.PI/n, g2=(i+1)*Math.PI/n, R=i%2?r*.9:r; c.lineTo(Math.cos(g)*R,Math.sin(g)*R); c.lineTo(Math.cos(g2)*R,Math.sin(g2)*R); } c.fill();
    if(o.mud>0){ c.strokeStyle='#6b4a2b'; c.lineWidth=.14*o.mud; c.beginPath(); c.arc(0,0,r*.8,0,7); c.stroke(); }
    c.fillStyle='#3d424d'; c.beginPath(); c.arc(0,0,r*.72,0,7); c.fill(); c.fillStyle='#e8ecf3'; c.beginPath(); c.arc(0,0,r*.46,0,7); c.fill();
    c.fillStyle=v.deco2; for(let i=0;i<5;i++){ c.beginPath(); c.arc(Math.cos(i*1.2566)*r*.29,Math.sin(i*1.2566)*r*.29,r*.085,0,7); c.fill(); } c.fillStyle=dark; c.beginPath(); c.arc(0,0,r*.11,0,7); c.fill(); c.restore(); }
  c.restore();
}

/* ============ 4. SCREENS ============ */
function initTrucks(H){
  const {t,$,store,say,tone,show,rnd,pick}=H;
  Object.assign(H.TEXT,TRUCK_TEXT);
  document.body.insertAdjacentHTML('beforeend',`<style>
#mtShop{background:linear-gradient(#ffb35c 0 56%,#a5673f 56%);padding:12px;gap:8px;overflow-y:auto}
#mtShop h2{margin:6px 0 0;font-size:clamp(26px,4.5vw,38px);color:#fff;text-shadow:0 3px 0 #0003;line-height:1.1}
.mt-main{width:100%;max-width:1100px;flex:1;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center}
.mt-left,.mt-right{width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}
#mtPrev{width:100%;height:clamp(170px,34vh,340px);flex:none}
#mtShop .tabs{gap:8px}
#mtShop .tabs button{padding:0 12px;font-size:18px}
#mtShop .panel{max-width:640px}
.mt-opts{display:flex;flex-wrap:wrap;gap:16px 12px;justify-content:center;width:100%}
.mt-opts .item{width:112px;min-height:106px}
.mt-opts .item svg{width:86px;height:80px}
.mt-opts .item.on svg{filter:none}
.mt-opts .item.on{background:#fff3c4;box-shadow:0 0 0 5px var(--ink)}
.mt-opts .item .em{font-size:44px;line-height:80px}
@media(orientation:landscape) and (min-width:800px){.mt-main{flex-direction:row}.mt-left{flex:1.1}.mt-right{flex:1}#mtPrev{height:min(46vh,380px)}}
#mtRun{background:#8fd0ff;touch-action:none}
#mtCv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.mt-b{position:absolute;z-index:5;border-radius:26px;background:#ffffffd9;box-shadow:0 6px 0 #0003;display:grid;place-items:center;touch-action:none;transition:opacity .25s}
.mt-b svg{width:64%;height:64%;pointer-events:none}
.mt-b.dn{transform:translateY(4px);box-shadow:0 2px 0 #0003}
#mtGas,#mtBrake{bottom:max(16px,env(safe-area-inset-bottom));width:clamp(92px,15vmin,136px);height:clamp(92px,15vmin,136px)}
#mtGas{right:16px;background:#2bb34a} #mtBrake{left:16px;background:#e63946}
#mtBack,#mtFwd{bottom:calc(clamp(92px,15vmin,136px) + 34px);width:clamp(78px,12vmin,108px);height:clamp(78px,12vmin,108px);opacity:.6}
#mtBack{left:20px} #mtFwd{right:20px}
#mtRun.air #mtBack,#mtRun.air #mtFwd{opacity:1;background:#ffc83d}
#mtHorn{top:12px;right:12px;width:64px;height:64px;border-radius:20px;font-size:32px}
.mt-sum{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;font-size:34px;font-weight:800;line-height:1.1;margin:6px 0}
.mt-sum span{background:#fff3c4;border-radius:14px;padding:6px 8px;font-size:28px}
.mt-rows{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
.mt-rows span{background:#eef1f6;border-radius:999px;padding:4px 14px;font-weight:800;font-size:22px;white-space:nowrap}
#mtMis{position:fixed}
#mtFin .card,#mtMis .card{max-width:580px;max-height:100%;overflow-y:auto;padding:18px 22px}
#mtFin .big,#mtMis .big{font-size:23px;padding:10px 24px;min-height:60px}
#mtMis .pic{width:100%;max-height:36vh;border-radius:20px;display:block}
.mt-ans.ok{background:#2bb34a!important;color:#fff}
</style>
<div id="mtShop" class="screen">
  <button class="back" data-home aria-label="home"></button>
  <div class="coins"><i></i><span id="coinMt">0</span></div>
  <h2 data-t="mtTitle"></h2>
  <div class="mt-main">
    <div class="mt-left"><canvas id="mtPrev"></canvas>
      <div class="row2"><button class="big" id="mtGo" data-t="mtGo"></button><button class="big alt" id="mtMisBtn">🎯 <span data-t="mtMission"></span></button></div></div>
    <div class="mt-right"><div class="tabs" id="mtTabs"></div><div class="panel" id="mtPan"></div></div>
  </div>
  <div class="ov" id="mtMis"><div class="card" id="mtMisCard"></div></div>
</div>
<div id="mtRun" class="screen">
  <canvas id="mtCv"></canvas>
  <button class="back" data-mtshop aria-label="workshop"></button>
  <button class="mt-b" id="mtHorn" aria-label="horn">📯</button>
  <button class="mt-b" id="mtBack" aria-label="tilt back"><svg viewBox="0 0 50 50"><path d="M14 34 A15 15 0 1 0 14 16" fill="none" stroke="#14213d" stroke-width="6" stroke-linecap="round"/><path d="M4 18 L22 20 L13 5Z" fill="#14213d"/></svg></button>
  <button class="mt-b" id="mtFwd" aria-label="tilt forward"><svg viewBox="0 0 50 50"><path d="M36 34 A15 15 0 1 1 36 16" fill="none" stroke="#14213d" stroke-width="6" stroke-linecap="round"/><path d="M46 18 L28 20 L37 5Z" fill="#14213d"/></svg></button>
  <button class="mt-b" id="mtBrake" aria-label="brake"><svg viewBox="0 0 50 50"><path d="M34 8 L14 25 L34 42Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg></button>
  <button class="mt-b" id="mtGas" aria-label="gas"><svg viewBox="0 0 50 50"><path d="M16 8 L36 25 L16 42Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg></button>
  <div class="ov" id="mtFin"><div class="card" id="mtFinCard"></div></div>
</div>`);

  /* ---------- state: mo_trucks ---------- */
  const free=TRUCK_SHOP.filter(x=>!x.price).map(x=>x.k);
  const T0={wheels:0,springs:0,engine:0,body:'pickup',deco:'flames',horn:'deep',paint:'red',own:[],best:0,runs:0,sums:0,mis:0,first:false};
  const T={...T0,...store.get('trucks',{})}; T.own=[...new Set([...free,...T.own])];
  const save=()=>store.set('trucks',T), has=k=>T.own.includes(k);
  const itemOn=x=>x.lvl!=null?T[x.type]===x.lvl:x.k===x.type+'_'+T[x.type];
  const deco2=k=>k==='yellow'||k==='cream'||k==='white'?'#e63946':'#ffd23f';
  const look=(o={})=>({wheels:T.wheels,springs:T.springs,engine:T.engine,body:T.body,deco:T.deco,color:H.colorHex(T.paint),deco2:deco2(T.paint),...o});
  const isOn=id=>$('#'+id).classList.contains('on');
  const fit=(cv,max)=>{ const d=Math.min(window.devicePixelRatio||1,max), w=cv.clientWidth, h=cv.clientHeight, W=Math.round(w*d), Hh=Math.round(h*d); if(cv.width!==W||cv.height!==Hh){ cv.width=W; cv.height=Hh; } const c=cv.getContext('2d'); c.setTransform(d,0,0,d,0,0); return [c,w,h]; };

  /* ---------- sounds ---------- */
  function noise(d,vol,f,delay=0){ const ac=H.audio(); if(!ac||!H.soundOn()) return; try{
    const n=Math.floor(ac.sampleRate*d), b=ac.createBuffer(1,n,ac.sampleRate), x=b.getChannelData(0); for(let i=0;i<n;i++) x[i]=(Math.random()*2-1)*Math.sin(Math.PI*Math.min(1,i/n*1.02))**.7;
    const s=ac.createBufferSource(), q=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=b; q.type='bandpass'; q.frequency.value=f; q.Q.value=.7; g.gain.value=vol; s.connect(q); q.connect(g); g.connect(ac.destination); s.start(ac.currentTime+delay); }catch(e){} }
  const cheerSnd=()=>{ noise(1.5,.16,1100); noise(1.1,.08,2100,.15); };
  function horn(k){
    if(k==='laugh') [392,494,392,494,587].forEach((f,i)=>tone(f,.12,'sawtooth',.09,i*.13));
    else if(k==='train'){ for(const d of [0,.38]) [311,370,466].forEach(f=>tone(f,d?.7:.3,'triangle',.12,d)); }
    else if(k==='roar'){ for(let i=0;i<9;i++) tone(150-i*9+(i%2)*28,.17,'sawtooth',.13,i*.08); noise(.9,.2,320); }
    else [147,185,220].forEach(f=>tone(f,.65,'sawtooth',.08)); }
  let eng=null;
  function engineOn(){ const ac=H.audio(); if(!ac||eng) return; try{ const o=ac.createOscillator(), o2=ac.createOscillator(), q=ac.createBiquadFilter(), g=ac.createGain(); o.type='sawtooth'; o2.type='square'; q.type='lowpass'; q.frequency.value=260; g.gain.value=0; o.connect(q); o2.connect(q); q.connect(g); g.connect(ac.destination); o.start(); o2.start(); eng={o,o2,g,ac}; }catch(e){} }
  function engineSet(rev,vol){ if(!eng) return; const n=eng.ac.currentTime; eng.o.frequency.setTargetAtTime(38+rev*62,n,.08); eng.o2.frequency.setTargetAtTime(19+rev*31,n,.08); eng.g.gain.setTargetAtTime(H.soundOn()?vol:0,n,.08); }
  function engineOff(){ if(!eng) return; try{ eng.o.stop(); eng.o2.stop(); eng.g.disconnect(); }catch(e){} eng=null; }

  /* ---------- workshop ---------- */
  let tab='wheels', hello=false, pRaf=0, pop=0, pT=0;
  const demo=[{o:-1.65,comp:.12,spin:0},{o:1.65,comp:.12,spin:0}];
  function open(quiet){ endRun(); $('#mtMis').classList.remove('on'); show('mtShop'); render(); cancelAnimationFrame(pRaf); pT=performance.now(); pRaf=requestAnimationFrame(prevLoop); if(!quiet||!hello){ hello=true; say(t('mtHello')); } }
  const iconCache={};
  function truckPic(o,w=86,h=80,zoom=13){                    // small picture of the truck for the body and pattern buttons
    const key=JSON.stringify([look(o),w,zoom]); if(iconCache[key]) return iconCache[key];
    const cv=document.createElement('canvas'); cv.width=w*2; cv.height=h*2; const c=cv.getContext('2d'); c.scale(2,2); drawTruck(c,w/2,h*.56,zoom,0,look(o),demo.map(q=>({...q,spin:0})));
    return iconCache[key]=`<img src="${cv.toDataURL()}" width="${w}" height="${h}" alt="">`; }
  const partSvg=(type,l)=>{
    if(type==='wheels'){ const r=[22,30,38][l]; return `<svg viewBox="0 0 86 80"><circle cx="43" cy="40" r="${r-3}" fill="#1b1f2a" stroke="#1b1f2a" stroke-width="6" stroke-dasharray="6 4"/><circle cx="43" cy="40" r="${r*.68}" fill="#3d424d"/><circle cx="43" cy="40" r="${r*.44}" fill="#e8ecf3"/><circle cx="43" cy="40" r="${r*.13}" fill="#1b1f2a"/></svg>`; }
    if(type==='springs'){ const w=[11,15,20][l], h=[40,54,68][l], c=['#9aa3b2','#ffb800','#ff5a4d'][l], y0=40-h/2; let d=''; for(let i=0;i<=10;i++) d+=(i?'L':'M')+(43+(i%2?w:-w))+' '+(y0+h*i/10); return `<svg viewBox="0 0 86 80"><path d="${d}" fill="none" stroke="${c}" stroke-width="${5+l*1.5}" stroke-linejoin="round" stroke-linecap="round"/><path d="M${43-w-4} ${y0-3} H${43+w+4} M${43-w-4} ${y0+h+3} H${43+w+4}" stroke="#1b1f2a" stroke-width="5" stroke-linecap="round"/></svg>`; }
    const n=l+1; return `<svg viewBox="0 0 86 80"><rect x="${28-l*6}" y="38" width="${30+l*12}" height="${24+l*4}" rx="5" fill="${['#9aa3b2','#1e6fff','#e63946'][l]}" stroke="#1b1f2a" stroke-width="3"/>${Array.from({length:n},(_,i)=>{const x=43+(i-(n-1)/2)*17; return `<path d="M${x} 38 V${22-l*4} l-6 -7" fill="none" stroke="#1b1f2a" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${51+l*2}" r="5" fill="#fff"/>`;}).join('')}</svg>`; };
  const hornPic={deep:'📯',laugh:'🤪',train:'🚂',roar:'🦖'};
  const art=x=>x.lvl!=null?partSvg(x.type,x.lvl):x.type==='body'?truckPic({body:x.k.slice(5)},86,80,12.5):x.type==='deco'?truckPic({deco:x.k.slice(5)},86,80,12.5):`<span class="em">${hornPic[x.k.slice(5)]}</span>`;
  function render(){
    $('#coinMt').textContent=H.coins();
    $('#mtTabs').innerHTML=TRUCK_TABS.map(k=>`<button data-mttab="${k}" class="${k===tab?'on':''}">${t('mtTab_'+k)}</button>`).join('');
    $('#mtPan').innerHTML=tab==='paint'?`<div class="opts">${H.colors().map(k=>`<button class="can ${k===T.paint?'on':''}" data-mtcol="${k}" style="background:${H.colorHex(k)}" aria-label="${t(k)}"></button>`).join('')}</div>`
      :`<div class="mt-opts">${TRUCK_SHOP.filter(x=>x.type===tab).map(x=>`<button class="item ${itemOn(x)?'on':''}" data-mtitem="${x.k}" aria-label="${t(x.k)}">${art(x)}${has(x.k)?'':`<span class="price"><span class="ci"></span>${x.price}</span>`}</button>`).join('')}</div>`;
  }
  const wig=b=>{ b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); };
  $('#mtShop').addEventListener('click',e=>{
    const g=a=>e.target.closest('['+a+']'); let b;
    if(b=g('data-mttab')){ tab=b.dataset.mttab; tone(600,.08,'triangle'); render(); say(t('mtSay_'+tab)); }
    else if(b=g('data-mtcol')){ T.paint=b.dataset.mtcol; save(); render(); tone(660,.1,'triangle'); say(t(T.paint)); }
    else if(b=g('data-mtitem')){ const x=TRUCK_SHOP.find(i=>i.k===b.dataset.mtitem); let bought=false;
      if(!has(x.k)){ const n=x.price-H.coins(); if(n>0){ wig(b); tone(300,.2); say(t('mtNeed',{n,cw:H.coinWord(n)})); return; }
        H.addCoins(-x.price); T.own.push(x.k); bought=true; [523,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.18,i*.1)); }
      T[x.type]=x.lvl!=null?x.lvl:x.k.slice(5); save(); render(); pop=1; if(!bought) tone(700,.1,'triangle');
      if(x.type==='horn') horn(T.horn); say(bought?t('bought',{x:t(x.k)}):t(x.k)); }
    else if(e.target.closest('#mtPrev')) horn(T.horn);
    else if(e.target.closest('#mtGo')){ tone(660,.12,'triangle'); start(null); }
    else if(e.target.closest('#mtMisBtn')){ tone(660,.12,'triangle'); openMission(); }
    else if(e.target.id==='mtMis'||g('data-mtmisx')) $('#mtMis').classList.remove('on');
    else if(b=g('data-mtpart')) answerMission(b);
    else if(g('data-mtmissay')) sayMission();
  });
  function prevLoop(now){ if(!isOn('mtShop')) return; const dt=Math.min(.05,(now-pT)/1000); pT=now; pop=Math.max(0,pop-dt*1.6);
    const [c,w,h]=fit($('#mtPrev'),2); c.clearRect(0,0,w,h); const z=Math.min(w/7.2,h/4.6), gy=h*.9;
    c.fillStyle='#7d4b2b'; c.beginPath(); c.ellipse(w/2,gy,Math.min(w*.46,z*3.4),h*.085,0,0,7); c.fill(); c.fillStyle='#ffffff30'; c.beginPath(); c.ellipse(w/2,gy-2,Math.min(w*.42,z*3.1),h*.06,0,0,7); c.fill();
    const sq=.12+Math.sin(pop*Math.PI*3)*pop*.16; demo.forEach(q=>{ q.comp=Math.max(0,sq); q.spin+=dt*.7; });
    const r=TRUCK_PARTS.wheels[T.wheels].r; drawTruck(c,w/2,gy-(r+.9-demo[0].comp)*z,z,0,look(),demo,{t:now/1000,flame:pop});
    pRaf=requestAnimationFrame(prevLoop); }

  /* ---------- missions: which part helps? ---------- */
  let misQ=null;
  const misPic={
    cars:'<rect width="300" height="130" fill="#bfe6ff"/><rect y="104" width="300" height="26" fill="#b07a4a"/>'+[[104,'#1e6fff'],[60,'#2bb34a']].map(([y,c])=>`<path d="M95 ${y} V${y-20} L118 ${y-24} L132 ${y-42} H176 L190 ${y-24} L212 ${y-20} V${y}Z" fill="${c}" stroke="#14213d" stroke-width="3"/><circle cx="120" cy="${y-3}" r="9" fill="#14213d"/><circle cx="187" cy="${y-3}" r="9" fill="#14213d"/>`).join(''),
    high:'<rect width="300" height="130" fill="#bfe6ff"/><rect y="112" width="300" height="18" fill="#b07a4a"/><path d="M20 112 Q90 108 118 70 V112Z" fill="#8a5a33"/>'+[165,205,245].map(x=>`<path d="M${x} 44 q4 14 -2 28" stroke="#14213d" fill="none" stroke-width="2"/><ellipse cx="${x}" cy="27" rx="14" ry="17" fill="#ffc83d" stroke="#e0a400" stroke-width="3"/>`).join('')+'<path d="M140 96 V24 M130 36 L140 22 L150 36" stroke="#e63946" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    far:'<rect width="300" height="130" fill="#bfe6ff"/><rect y="104" width="300" height="26" fill="#b07a4a"/><path d="M8 104 Q48 100 66 74 V104Z" fill="#8a5a33"/><path d="M74 62 Q170 0 256 88" stroke="#e63946" stroke-width="6" stroke-dasharray="12 9" fill="none"/><path d="M262 104 V52 l26 10 -26 10" fill="#ffc83d" stroke="#14213d" stroke-width="3"/><text x="272" y="124" font-size="20" font-weight="800" text-anchor="middle" fill="#fff">20</text>'};
  const sayMission=()=>say(t('mis_'+misQ.k)+' '+t('mtWhich'));
  function openMission(){ misQ=TRUCK_MISSIONS[T.mis%TRUCK_MISSIONS.length];
    $('#mtMisCard').innerHTML=`<svg class="pic" viewBox="0 0 300 130">${misPic[misQ.k]}</svg><div class="mt-opts" style="margin:14px 0">${['wheels','springs','engine'].map(p=>`<button class="item" data-mtpart="${p}" aria-label="${t('mtTab_'+p)}">${partSvg(p,2)}<b>${t('mtTab_'+p)}</b></button>`).join('')}</div><div class="row2"><button class="mid" data-mtmissay aria-label="repeat">🔊</button><button class="mid" data-mtmisx aria-label="close">✕</button></div>`;
    $('#mtMis').classList.add('on'); sayMission(); }
  function answerMission(b){ if(misQ.ok) return; const p=b.dataset.mtpart;
    if(p!==misQ.part){ wig(b); tone(300,.2); say(t('misNo_'+p)); return; }
    b.classList.add('on'); [523,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.18,i*.1)); say(t('misOk_'+misQ.k)); const m=misQ; misQ={...m,ok:true};
    setTimeout(()=>{ if(isOn('mtShop')&&isOn('mtMis')) start(m); },4200); }

  /* ---------- the run ---------- */
  let R=null, raf=0, last=0;
  const inp={gas:false,brake:false,back:false,fwd:false}, BTN={mtGas:'gas',mtBrake:'brake',mtBack:'back',mtFwd:'fwd'};
  function release(){ for(const [id,k] of Object.entries(BTN)){ inp[k]=false; $('#'+id).classList.remove('dn'); } }
  for(const [id,k] of Object.entries(BTN)){ const b=$('#'+id);
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch(x){} inp[k]=true; b.classList.add('dn'); });
    for(const n of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(n,()=>{ inp[k]=false; b.classList.remove('dn'); }); }
  $('#mtRun').addEventListener('contextmenu',e=>e.preventDefault());
  $('#mtHorn').addEventListener('pointerdown',e=>{ e.preventDefault(); if(!R||R.t<R.hornT) return; R.hornT=R.t+.9; horn(T.horn); if(T.body==='dragon') R.fire=1; R.cheer=Math.max(R.cheer,.8); });
  const KEY={ArrowRight:'gas',ArrowLeft:'brake',ArrowUp:'back',ArrowDown:'fwd'};
  for(const n of ['keydown','keyup']) addEventListener(n,e=>{ if(R&&KEY[e.key]){ e.preventDefault(); inp[KEY[e.key]]=n==='keydown'; } });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ release(); engineSet(0,0); } });
  document.addEventListener('click',e=>{ if(e.target.closest('[data-mtshop]')) open(true); });

  function start(mis){
    show('mtRun'); $('#mtMis').classList.remove('on'); $('#mtFin').classList.remove('on'); release(); engineOff();
    const lv={wheels:T.wheels,springs:T.springs,engine:T.engine}; if(mis) lv[mis.part]=2;                     // the right part is on loan for the mission
    R={w:truckWorld(lv),v:look(lv),t:0,wait:1.6,mis,misDone:false,tricks:[],stars:0,parts:[],toast:null,tape:null,cheer:0,cam:null,z:1,mudT:0,hornT:0,fire:0,endT:0,quiet:0};
    if(!T.first){ T.first=true; save(); R.wait=5.5; say(t('mtFirst')); } else say(t('mtStart'));
    [0,.5,1].forEach(d=>tone(392,.18,'square',.07,d+R.wait-1.6)); tone(784,.4,'square',.08,R.wait-.1); engineOn();
    cancelAnimationFrame(raf); last=performance.now(); raf=requestAnimationFrame(loop);
  }
  function endRun(){ cancelAnimationFrame(raf); engineOff(); release(); R=null; }
  function star(kind,n,x,y){ R.tricks.push({kind,n}); R.stars+=n; R.toast={icon:TRICK_ICON[kind],n,t:0}; R.cheer=Math.max(R.cheer,1+n*.5);
    for(let i=0;i<n*5;i++) R.parts.push({k:'star',x,y,vx:(Math.random()-.5)*7,vy:3+Math.random()*5,life:1.2,r:.22}); [659,880,1175].slice(0,Math.min(3,n)).forEach((f,i)=>tone(f,.16,'triangle',.14,i*.09)); if(n>1) cheerSnd(); }
  const metres=n=>t('mtMetres',{n,w:H.plural(n,METREW)});
  const talk=(s,prio)=>{ if(prio||R.t>R.quiet){ say(s); R.quiet=R.t+2.2; } };     // small things do not interrupt big ones
  function onEvent(e){ const w=R.w, m=R.mis&&R.mis.k;
    if(e.k==='land'){ if(e.hop) return; const out=[]; let got=false;
      if(e.flips){ star('flip',Math.min(3,2+e.flips-1),w.x,w.y+2); out.push(t(e.flips>1?'mtDouble':e.dir>0?'mtBack':'mtFront')); got=true; }
      if(e.up>3.6){ star('high',2,w.x,w.y+2); if(!got) out.push(t('mtHigh')); got=true; }
      if(e.dist>=7){ star('jump',e.dist>=25?3:e.dist>=15?2:1,w.x,w.y+2); R.tape={x0:e.x0,x1:e.x0+e.dist,n:e.dist,t:0}; out.push(metres(e.dist)); got=true;
        if(e.dist>T.best){ if(T.best) out.push(t('mtRecord')); T.best=e.dist; save(); } }
      if(e.dist>=LONG_GOAL&&m==='far') R.misDone=true;
      dust(6); if(e.t>.6) tone(70,.25,'sine',.25); if(got) talk(out.join(' '),true); }
    else if(e.k==='crush'){ noise(.35,.3,500); tone(110,.2,'square',.08); for(let i=0;i<10;i++) R.parts.push({k:'bit',x:e.x+(Math.random()-.5)*3,y:1.2,vx:(Math.random()-.5)*8,vy:2+Math.random()*5,life:1,r:.13,c:pick(['#c8ced8','#5ec8ff','#ffc83d'])});
      star('crush',e.stack?3:1,e.x,3); talk(t(e.stack?'mtStack':'mtCrush'),e.stack); if(e.stack&&m==='cars') R.misDone=true; }
    else if(e.k==='wheelie'){ star('wheelie',2,w.x,w.y+2); talk(t('mtWheelie')); }
    else if(e.k==='balloon'){ tone(1200,.08,'square',.1); star('balloon',1,e.x,e.y); if(m==='high') R.misDone=true; }
    else if(e.k==='roll'){ tone(330,.15,'triangle',.15); tone(494,.2,'triangle',.15,.12); talk(t('mtRoll')); }
    else if(e.k==='help'){ tone(330,.15,'triangle',.15); tone(494,.2,'triangle',.15,.12); talk(t(e.wall?'mtHelpWall':'mtHelp'),true); }
    else if(e.k==='takeoff'&&e.boost){ [300,420,560].forEach((f,i)=>tone(f*(1+e.boost*.12),.1,'sine',.14,i*.05)); }
    else if(e.k==='finish'){ release(); R.cheer=4; cheerSnd(); [523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.18,i*.12)); say(t('mtFinish')); R.endT=.01;
      for(let i=0;i<60;i++) R.parts.push({k:'conf',x:w.x+(Math.random()-.3)*16,y:9+Math.random()*7,vx:(Math.random()-.5)*2,vy:-1-Math.random()*2,life:4,r:.16,c:pick(['#e63946','#ffc83d','#1e6fff','#2bb34a','#8a4fff'])}); }
  }
  function dust(n,c='#d9b48a'){ const w=R.w; for(let i=0;i<n;i++) R.parts.push({k:'dust',x:w.x-1.6+Math.random()*3.2,y:groundAt(w.x)+.2,vx:(Math.random()-.5)*3-w.vx*.1,vy:.5+Math.random()*1.5,life:.8,r:.35,c}); }

  function update(dt){ const w=R.w; R.t+=dt; R.wait-=dt; const go=R.wait<=0;
    w.step(go?inp:{},dt); for(const e of w.events.splice(0)) if(R) onEvent(e);
    $('#mtRun').classList.toggle('air',!!w.air&&w.airT>.15&&!w.done);
    if(w.inMud){ R.mudT+=dt; if(Math.abs(w.vx)>.6&&Math.random()<dt*28) for(const q of w.wheels) R.parts.push({k:'bit',x:w.x+q.o-w.r*.5,y:.1,vx:-2-Math.random()*4,vy:2+Math.random()*4.5,life:.9,r:.14,c:'#6b4a2b'}); }
    else if(R.mudT>.8&&!R.mudGot&&w.x>TRACK.mud[0].x+TRACK.mud[0].w){ R.mudGot=true; star('mud',1,w.x,w.y+2); talk(t('mtMud')); }
    for(const p of R.parts){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy-=(p.k==='dust'?.5:p.k==='conf'?.4:p.k==='fire'?-2:9)*dt; if(p.k==='conf') p.vy=Math.max(-2.2,p.vy); p.life-=dt; }
    R.parts=R.parts.filter(p=>p.life>0); if(R.parts.length>160) R.parts.splice(0,R.parts.length-160);
    if(R.fire>0){ R.fire-=dt*1.6; const c=Math.cos(w.a), s=Math.sin(w.a); for(let i=0;i<2;i++) R.parts.push({k:'fire',x:w.x+3*c-.8*s,y:w.y+3*s+.8*c,vx:w.vx+(6+Math.random()*4)*c,vy:w.vy+6*s+(Math.random()-.5)*2,life:.55,r:.3,c:pick(['#ff9f1c','#ffc83d','#ff5a4d'])}); }
    R.cheer=Math.max(0,R.cheer-dt); if(R.toast&&(R.toast.t+=dt)>1.9) R.toast=null; if(R.tape&&(R.tape.t+=dt)>5) R.tape=null;
    const rev=Math.min(1,Math.abs(w.vx)/w.vmax); engineSet(rev*.8+(inp.gas&&go?.35:0),w.done?0:.035+(inp.gas&&go?.03:0));
    if(R.endT&&(R.endT+=dt)>2.6){ R.endT=0; finish(); }
  }

  /* pictures that repeat are drawn once: two rows of the crowd */
  let crowd=null;
  function crowdTiles(){ if(crowd) return crowd; const skin=['#ffd9b0','#e8b48a','#a8714a','#f7c99b'], cl=['#e63946','#1e6fff','#ffc800','#2bb34a','#8a4fff','#ff7eb6','#fff','#ff7f11'];
    crowd=[0,1].map(row=>{ const cv=document.createElement('canvas'); cv.width=480; cv.height=70; const c=cv.getContext('2d'); for(let i=0;i<14;i++){ const x=17+i*34.28, y=30, k=(i*7+row*3)%8; c.fillStyle=cl[k]; c.beginPath(); c.arc(x,y+26,14,Math.PI,0); c.fillRect(x-14,y+26,28,20); c.fill(); c.fillStyle=skin[(i*3+row)%4]; c.beginPath(); c.arc(x,y,11,0,7); c.fill(); c.fillStyle=['#5b3a1e','#1b1f2a','#d9903f','#e63946'][(i*5+row)%4]; c.beginPath(); c.arc(x,y-2,11,Math.PI,0); c.fill(); c.fillStyle='#1b1f2a'; c.fillRect(x-5,y+1,2.5,3); c.fillRect(x+3,y+1,2.5,3); if(i%4===1){ c.fillStyle='#ffc83d'; c.fillRect(x+10,y-22,3,30); c.fillStyle=cl[(k+3)%8]; c.fillRect(x+13,y-22,17,12); } } return cv; });
    return crowd; }
  const CARC=['#5ec8ff','#ff7eb6','#8fe28a','#c9a7ff','#ffc83d','#ff7f11'];
  function drawCarObj(c,X,Y,ppm,car,i){ const base=groundAt(car.x), one=(y0,sq,col)=>{ const h=CAR_H*(1-.6*sq), q=CAR_W/2;
      c.fillStyle=col; c.strokeStyle='#14213d'; c.lineWidth=Math.max(1.5,ppm*.06); c.beginPath(); c.moveTo(X(car.x-q),Y(y0+.15)); c.lineTo(X(car.x-q),Y(y0+h*.5)); c.lineTo(X(car.x-q*.6),Y(y0+h*.58)); c.lineTo(X(car.x-q*.36),Y(y0+h)); c.lineTo(X(car.x+q*.3),Y(y0+h)); c.lineTo(X(car.x+q*.6),Y(y0+h*.58)); c.lineTo(X(car.x+q),Y(y0+h*.48)); c.lineTo(X(car.x+q),Y(y0+.15)); c.closePath(); c.fill(); c.stroke();
      c.fillStyle='#e8f6ff'; c.beginPath(); c.moveTo(X(car.x-q*.5),Y(y0+h*.6)); c.lineTo(X(car.x-q*.32),Y(y0+h*.9)); c.lineTo(X(car.x+q*.26),Y(y0+h*.9)); c.lineTo(X(car.x+q*.48),Y(y0+h*.6)); c.fill();
      c.fillStyle='#1b1f2a'; for(const o of [-.58,.58]){ c.beginPath(); c.ellipse(X(car.x+q*o),Y(y0+.26),ppm*(.32+sq*.1),ppm*(.32-sq*.12),0,0,7); c.fill(); } };
    if(car.stack){ const h=STACK_H*(1-.68*car.sq); one(base,car.sq,CARC[i%6]); one(base+h/2,car.sq,CARC[(i+2)%6]); } else one(base,car.sq,CARC[i%6]); }

  function draw(){ const [c,W,Hh]=fit($('#mtCv'),1.5), w=R.w, port=Hh>W, gyk=port?.62:.72;
    const base=port?W/14.5:Math.min(W/25,Hh/11.5), zt=Math.max(.5,Math.min(1,(Hh*gyk/base-.6)/(w.y+4.6))); R.z+=(zt-R.z)*.11; const ppm=base*R.z;
    const tx=w.x+W/ppm*(.5-.3)+Math.max(-2,Math.min(4,w.vx*.22)); R.cam=R.cam==null?tx:R.cam+(tx-R.cam)*.09; const cx=R.cam, gy=Hh*gyk;
    const X=x=>W/2+(x-cx)*ppm, Y=y=>gy-y*ppm, x0=cx-W/2/ppm-1, x1=cx+W/2/ppm+1;
    const sky=c.createLinearGradient(0,0,0,gy); sky.addColorStop(0,'#5fb4ff'); sky.addColorStop(1,'#d6efff'); c.fillStyle=sky; c.fillRect(0,0,W,gy+4);
    c.fillStyle='#f3faff'; for(let i=0;i<6;i++){ const s=W*.05+30, px=((i*367-cx*base*.08)%(W+300)+W+300)%(W+300)-150, py=Hh*(.07+(i%3)*.075); for(const [a,b,r] of [[-1,.1,.5],[0,-.15,.7],[1,.1,.5]]){ c.beginPath(); c.arc(px+a*s*.5,py+b*s,s*r*.6,0,7); c.fill(); } }
    /* stands with the crowd */
    const sH=Hh*(port?.13:.2), sy=gy-sH, par=cx*base*.35, th=sH*.62, tw=th/70*480, bob=R.cheer>0?Math.min(1,R.cheer)*sH*.07:0;
    c.fillStyle='#41527e'; c.fillRect(0,sy,W,sH+4);
    crowdTiles().forEach((im,row)=>{ const y=sy-sH*.22+row*sH*.34-Math.abs(Math.sin(R.t*5+row*1.6))*bob, off=((par*(1+row*.05)+row*37)%tw+tw)%tw; for(let x=-off;x<W;x+=tw) c.drawImage(im,x,y,tw,th); c.fillStyle=row?'#e63946':'#54679a'; c.fillRect(0,sy+sH*(row?.72:.3),W,sH*(row?.34:.05)); });
    c.fillStyle='#fff'; for(let i=0,s=sH*.5,o=(par%(s*2)+s*2)%(s*2);i<W/s/2+2;i++) c.fillRect(i*s*2-o,sy+sH*.8,s,sH*.1);
    /* balloons */
    for(const b of w.balloons) if(!b.got&&b.x>x0&&b.x<x1){ const by=Y(b.y+Math.sin(R.t*1.4+b.x)*.12); c.strokeStyle='#14213d88'; c.lineWidth=1.5; c.beginPath(); c.moveTo(X(b.x),by+ppm*.7); c.lineTo(X(b.x-.1),by+ppm*1.7); c.stroke(); c.fillStyle='#ffc83d'; c.strokeStyle='#e0a400'; c.lineWidth=2; c.beginPath(); c.ellipse(X(b.x),by,ppm*.62,ppm*.76,0,0,7); c.fill(); c.stroke(); c.fillStyle='#ffffffb0'; c.beginPath(); c.ellipse(X(b.x-.2),by-ppm*.28,ppm*.13,ppm*.2,.5,0,7); c.fill(); }
    /* the ground */
    c.beginPath(); c.moveTo(X(x0),Hh); for(let x=x0;x<x1;x+=.25) c.lineTo(X(x),Y(groundAt(x))); c.lineTo(X(x1),Hh); c.closePath(); c.fillStyle='#b98250'; c.fill(); c.save(); c.clip();
    c.fillStyle='#a06c40'; for(let k=Math.floor(x0/3);k<x1/3;k++){ c.beginPath(); c.ellipse(X(k*3+(k*7%5)*.3),Y(-1.1-((k*13)%7+7)%7*.35),ppm*(.5+((k%3)+3)%3*.2),ppm*.16,0,0,7); c.fill(); }
    for(const m of TRACK.mud) if(m.x<x1&&m.x+m.w>x0){ c.fillStyle='#5e3f24'; c.fillRect(X(m.x),Y(.4),m.w*ppm,ppm*1.0); }
    c.restore();
    c.strokeStyle='#d9a26b'; c.lineWidth=ppm*.16; c.beginPath(); for(let x=x0;x<x1;x+=.25) c.lineTo(X(x),Y(groundAt(x)-.06)); c.stroke();
    for(const m of TRACK.mud) if(m.x<x1&&m.x+m.w>x0){ c.fillStyle='#6b4a2b'; c.fillRect(X(m.x+.6),Y(-.02),(m.w-1.2)*ppm,ppm*.5); c.fillStyle='#8a6237'; for(let i=0;i<8;i++){ c.beginPath(); c.ellipse(X(m.x+1.6+i*2.1),Y(-.1),ppm*(.4+.12*Math.sin(R.t*2+i*2)),ppm*.07,0,0,7); c.fill(); } }
    /* ramps: striped, with an arrow */
    for(const r of TRACK.ramps) if(r.x<x1&&r.x+r.w>x0){ c.save(); c.beginPath(); c.moveTo(X(r.x),Y(0)); for(let i=0;i<=20;i++) c.lineTo(X(r.x+r.w*i/20),Y(r.h*(i/20)**2)); c.lineTo(X(r.x+r.w),Y(0)); c.closePath(); c.fillStyle=r.high?'#1e6fff':r.long?'#e63946':'#ff7f11'; c.fill(); c.clip(); c.fillStyle='#ffffff38'; for(let i=0;i<r.w;i+=2){ c.beginPath(); c.moveTo(X(r.x+i),Y(0)); c.lineTo(X(r.x+i+1),Y(0)); c.lineTo(X(r.x+i+3),Y(r.h)); c.lineTo(X(r.x+i+2),Y(r.h)); c.fill(); } c.restore();
      c.strokeStyle='#14213d'; c.lineWidth=ppm*.14; c.beginPath(); for(let i=0;i<=20;i++) c.lineTo(X(r.x+r.w*i/20),Y(r.h*(i/20)**2)); c.lineTo(X(r.x+r.w),Y(0)); c.stroke(); }
    /* metre posts after the long jump, the finish */
    c.textAlign='center'; c.textBaseline='middle';
    const lr=TRACK.ramps.find(r=>r.long), lip=lr.x+lr.w; for(let m=5;m<=40;m+=5){ const x=lip+m; if(x<x0||x>x1) continue; c.fillStyle='#14213d'; c.fillRect(X(x)-2,Y(0),4,ppm*.5); c.fillStyle=m===LONG_GOAL?'#ffc83d':'#fff'; c.beginPath(); c.arc(X(x),Y(-1),ppm*.55,0,7); c.fill(); c.fillStyle='#14213d'; c.font=`800 ${ppm*.62}px 'Baloo 2',system-ui`; c.fillText(m,X(x),Y(-1.05)); }
    if(TRACK.finish<x1+3){ const fx=TRACK.finish; c.fillStyle='#14213d'; c.fillRect(X(fx)-ppm*.12,Y(6),ppm*.24,ppm*6); c.fillRect(X(fx+7)-ppm*.12,Y(6),ppm*.24,ppm*6); for(let i=0;i<14;i++) for(let j=0;j<2;j++){ c.fillStyle=(i+j)%2?'#14213d':'#fff'; c.fillRect(X(fx+i*.5),Y(6.4-j*.5),ppm*.52,ppm*.52); } }
    w.cars.forEach((k,i)=>{ if(k.x>x0-3&&k.x<x1+3) drawCarObj(c,X,Y,ppm,k,i); });
    /* measuring tape: grows metre by metre */
    if(R.tape){ const q=R.tape, n=Math.min(q.n,Math.floor(q.t/1.1*q.n)), yy=Y(-.55); c.globalAlpha=Math.min(1,(5-q.t)*1.5); c.fillStyle='#ffe04a'; c.fillRect(X(q.x0),yy-ppm*.2,n*ppm,ppm*.4); c.fillStyle='#14213d'; for(let i=0;i<=n;i++) c.fillRect(X(q.x0+i)-1,yy-ppm*.2,2,ppm*(i%5?.18:.4)); c.globalAlpha=1; }
    /* the truck */
    const sh=Math.max(0,1-(w.y-w.r-1-groundAt(w.x))/9); c.fillStyle=`rgba(20,33,61,${.28*sh})`; c.beginPath(); c.ellipse(X(w.x),Y(groundAt(w.x)-.05),ppm*2.4*(.5+.5*sh),ppm*.22,0,0,7); c.fill();
    const fast=inp.gas&&R.wait<0&&!w.done?Math.min(1,Math.abs(w.vx)/w.vmax):0; drawTruck(c,X(w.x),Y(w.y),ppm,w.a,R.v,w.wheels,{mud:w.muddy,t:R.t,flame:fast>.75?1:0});
    for(const p of R.parts){ c.globalAlpha=Math.min(1,p.life*1.6)*(p.k==='dust'?.5:1); c.fillStyle=p.c||'#ffc83d'; const q=ppm*p.r; if(p.k==='star'){ c.save(); c.translate(X(p.x),Y(p.y)); c.beginPath(); for(let i=0;i<10;i++){ const a=i*Math.PI/5-Math.PI/2, k=i%2?q*.6:q*1.4; c.lineTo(Math.cos(a)*k,Math.sin(a)*k); } c.fill(); c.restore(); } else if(p.k==='conf') c.fillRect(X(p.x),Y(p.y),q*1.3,q*2*Math.abs(Math.sin(p.life*4+p.x))); else { c.beginPath(); c.arc(X(p.x),Y(p.y),p.k==='dust'?q*(1.8-p.life):q,0,7); c.fill(); } } c.globalAlpha=1;
    /* top: progress, stars, mission; middle: the last trick and the metres */
    const pw=Math.min(W-190,460), pl=(W-pw)/2; c.fillStyle='#ffffffd9'; H.rr(c,pl,14,pw,16,8); c.fill(); c.fillStyle='#2bb34a'; H.rr(c,pl,14,Math.max(16,pw*Math.min(1,w.x/TRACK.finish)),16,8); c.fill();
    const label=(s,x,y,sz,col,bg)=>{ c.font=`800 ${sz}px 'Baloo 2',system-ui,sans-serif`; const q=c.measureText(s).width+sz*.9; c.fillStyle=bg; H.rr(c,x-q/2,y-sz*.7,q,sz*1.4,sz*.7); c.fill(); c.fillStyle=col; c.fillText(s,x,y+sz*.06); };
    label('⭐ '+R.stars+(R.mis?'   🎯 '+(R.misDone?'✅':{cars:'🚗',high:'🎈',far:LONG_GOAL+' m'}[R.mis.k]):''),W/2,56,26,'#14213d','#ffffffd9');
    if(R.wait>0&&R.wait<1.6){ label(String(Math.max(1,Math.ceil(R.wait/.54))),W/2,Hh*.36,Math.min(W,Hh)*.16,'#fff','#e63946'); }
    if(R.tape&&R.tape.t<3.4) label(Math.min(R.tape.n,Math.floor(R.tape.t/1.1*R.tape.n))+' m',W/2,Hh*.24+(port?0:14),Math.min(W,Hh)*.1,'#14213d','#ffe04a');
    if(R.toast) label(R.toast.icon+' '+'⭐'.repeat(R.toast.n),W/2,Hh*(port?.36:.42),Math.min(W,Hh)*.062*Math.min(1,.4+R.toast.t*4),'#14213d','#ffffffe6');
  }
  function loop(now){ if(!R||!isOn('mtRun')){ endRun(); return; } const dt=Math.min(.05,(now-last)/1000); last=now; update(dt); if(R) draw(); if(R) raf=requestAnimationFrame(loop); }

  /* ---------- after the run: stars of all tricks, one sum, coins ---------- */
  let Q=null;
  const qSay=()=>Q.a.map(n=>H.numWord(n)).join(t('mtPlus'));
  function finish(){
    engineOff(); const by={}; R.tricks.forEach(x=>by[x.kind]=(by[x.kind]||0)+x.n);
    let c=Math.min(15,Math.ceil(R.stars/2)); const won=R.mis&&R.misDone; if(won){ c+=5; T.mis++; } T.runs++; save(); H.addCoins(c); H.addSticker(pick(['🛻','🏁','🏆','💥','🛞','⭐']));
    /* the sum: stars of two tricks; after five good answers, of three */
    const list=R.tricks.slice().sort((a,b)=>b.n-a.n), pool=list.slice(0,4).sort(()=>Math.random()-.5), k=T.sums>=5&&pool.length>2?3:2;
    Q=pool.length<2?null:{x:pool.slice(0,k),done:false}; let h='';
    if(Q){ Q.a=Q.x.map(x=>x.n); Q.n=Q.a.reduce((a,b)=>a+b,0); const opts=new Set([Q.n]); while(opts.size<3) opts.add(Math.max(1,Q.n+rnd(-2,2)));
      h=`<div class="mt-sum" id="mtSumQ">${Q.x.map(x=>`<span>${TRICK_ICON[x.kind]} ${'⭐'.repeat(x.n)}</span>`).join('+')}= ?</div><div class="row">${[...opts].sort((a,b)=>a-b).map(n=>`<button class="opt mt-ans" data-mtans="${n}">${n}</button>`).join('')}</div>`; }
    $('#mtFinCard').innerHTML=`<h2>${t('mtFinish')} ${won?'🎯':'🏁'}</h2><div class="mt-rows">${Object.entries(by).map(([k,n])=>`<span>${TRICK_ICON[k]} ${n} ⭐</span>`).join('')}<span style="background:#fff3c4">🪙 +${c}</span></div>${h}<div class="row"><button class="big" data-mtagain>${t('again')}</button><button class="big alt" data-mtshop>${t('mtShopBtn')}</button></div>`;
    $('#mtFin').classList.add('on');
    say((R.mis?t(won?'misWon':'misNext')+' ':'')+t('mtTotal',{n:R.stars,w:H.plural(R.stars,STARW)})+(Q?' '+t('mtSum',{q:qSay()}):''));
    R.over=true;
  }
  $('#mtFin').addEventListener('click',e=>{ let b;
    if(b=e.target.closest('[data-mtans]')){ if(!Q||Q.done) return; const n=+b.dataset.mtans;
      if(n===Q.n){ Q.done=true; T.sums++; save(); H.addCoins(3); b.classList.add('ok'); $('#mtSumQ').lastChild.textContent='= '+n; [523,659,784].forEach((f,i)=>tone(f,.18,'triangle',.18,i*.1)); say(t('mtSumOk',{q:H.cap(qSay()),n})); }
      else { wig(b); tone(300,.2); say(t('mtSumNo',{q:Array.from({length:Q.n},(_,i)=>H.numWord(i+1)).join(', ')})); } }
    else if(e.target.closest('#mtSumQ')) say(t('mtSum',{q:qSay()}));
    else if(e.target.closest('[data-mtagain]')){ const m=R&&R.mis&&!R.misDone?R.mis:null; tone(660,.12,'triangle'); start(m); } });
  return {open,runs:()=>T.runs};
}
if(typeof module!=='undefined') module.exports={truckWorld,TRACK,groundAt,carShape,LONG_GOAL};
