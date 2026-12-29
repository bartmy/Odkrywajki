/* Monsters invented by the child ("Stwórz potwora" in Przygody). Used by index.html and by the printable cards in druk/.
   The child draws it, a parent takes a photo, and the child picks from pictures: size, one or two powers, a fear and a favourite thing.
   Those picks make a whole dungeon card with a fight, so nothing has to be written:
   size = bricks in the tower and the Siła move, power = the sound behind the door and the monster's own move (turn), fear = the Spryt move, favourite = the Serce move and the ending.
   A saved monster: {k, name, size, pow:[..], powText, fear, like, src: album photo, draft: not finished yet, met: already met in the dungeon}. Its square picture is in the photo store under k.
   The name can be any word of any gender, also plural, so the texts say "potwór" and use the name only in the nominative. */
const MK_SIZE=[
  {k:'maly',icon:'🐭',name:'Mały jak mysz',as:'mały jak mysz',hp:3,t:'Złap go, zanim ucieknie: obiegnij pokój 2 razy.',easy:'Jeden raz.',hard:'Na czworakach.'},
  {k:'sredni',icon:'🐻',name:'Duży jak niedźwiedź',as:'duży jak niedźwiedź',hp:5,t:'Przepchnij go: oprzyj dłonie o dłonie MG, pchaj i policz do 10.',easy:'Policz do 5.',hard:'Stojąc na jednej nodze.'},
  {k:'wielki',icon:'🏠',name:'Wielki jak dom',as:'wielki jak dom',hp:7,t:'Zatrzęś podłogą, żeby się przewrócił: 8 mocnych skoków.',easy:'4 skoki.',hard:'8 skoków na jednej nodze.'},
  {k:'ogromny',icon:'🏔️',name:'Ogromny jak góra',as:'ogromny jak góra',hp:9,t:'Wejdź na niego jak na górę: 10 kroków w miejscu z wysoko uniesionymi kolanami.',easy:'5 kroków.',hard:'Licz kroki od 10 do 1.'}];
const MK_POWER=[
  {k:'ogien',icon:'🔥',name:'Zieje ogniem',hint:'Fuuu! Spod drzwi bucha ciepło.',turn:'Zieje ogniem! Dziecko kuca, zanim MG doliczy do 3.'},
  {k:'lod',icon:'❄️',name:'Zamraża',hint:'Brrr! Spod drzwi wieje zimno.',turn:'Zamraża! Dziecko zastyga bez ruchu, a MG liczy do 5.'},
  {k:'blysk',icon:'⚡',name:'Strzela błyskawicami',hint:'Trzask! Coś iskrzy.',turn:'Strzela błyskawicą! MG klaszcze, a dziecko od razu odskakuje w bok.'},
  {k:'skok',icon:'🦘',name:'Skacze pod sufit',hint:'Hop! BUM! Hop! BUM!',turn:'Skacze i ląduje z hukiem! Gdy MG tupnie, dziecko podskakuje.'},
  {k:'ryk',icon:'📢',name:'Ryczy najgłośniej na świecie',hint:'ROAAAR! Aż trzęsą się drzwi.',turn:'Ryczy! Dziecko odrykuje jeszcze głośniej.'},
  {k:'znika',icon:'👻',name:'Umie znikać',hint:'Cisza… A jednak ktoś tu oddycha.',turn:'Znika! Dziecko zamyka oczy, MG klaszcze, a dziecko pokazuje palcem, skąd to słychać.'},
  {k:'glut',icon:'🟢',name:'Pluje glutami',hint:'Plask! Mlask! Coś kapie.',turn:'Pluje glutem! MG rzuca zwiniętą skarpetką, a dziecko robi unik.'},
  {k:'pedzi',icon:'💨',name:'Biega szybko jak wiatr',hint:'Ziuuu! Ktoś śmignął.',turn:'Pędzi prosto na bohatera! MG woła „w lewo” albo „w prawo”, a dziecko odskakuje w tę stronę.'},
  {k:'rece',icon:'🐙',name:'Ma mnóstwo rąk',hint:'Pac, pac, pac, pac, pac!',turn:'Łapie wszystkimi rękami! MG na chwilę pokazuje kilka palców, a dziecko mówi, ile ich było.'},
  {k:'czary',icon:'🪄',name:'Czaruje',hint:'Abrakadabra… Ktoś szepcze zaklęcia.',turn:'Zamienia bohatera w żabę! Dziecko skacze jak żaba 3 razy i czar pryska.'},
  {k:'smiech',icon:'🤣',name:'Rozśmiesza wszystkich',hint:'Hi, hi! Ha, ha, ha!',turn:'Robi śmieszne miny! Dziecko próbuje się nie śmiać, aż MG doliczy do 5.'},
  {k:'usypia',icon:'😴',name:'Usypia',hint:'Aaa, aaa… Ktoś nuci kołysankę.',turn:'Usypia! MG nuci kołysankę, a dziecko klaszcze do rytmu, żeby nie zasnąć.'},
  {k:'tajna',icon:'✨',name:'Moja własna moc',hint:'Co to za dźwięk? Czegoś takiego jeszcze nie było!',turn:'Używa tajnej mocy! Dziecko pokazuje, jak się przed nią broni.'}];
const MK_FEAR=[
  {k:'woda',icon:'💧',name:'Wody',as:'wody',t:'Pochlap go wodą na niby i policz krople od 1 do 10.',easy:'Od 1 do 5.',hard:'Policz od 10 do 1.'},
  {k:'swiatlo',icon:'🔦',name:'Światła',as:'światła',t:'MG mruga latarką od 1 do 6 razy. Dziecko mówi, ile było mrugnięć.',easy:'Od 1 do 3 razy.',hard:'MG mruga, robi przerwę i mruga znowu. Dziecko dodaje.'},
  {k:'myszy',icon:'🐁',name:'Myszy',as:'myszy',t:'Zawołaj myszy: powiedz 3 słowa, które zaczynają się na „m”.',easy:'Jedno słowo.',hard:'5 słów.'},
  {k:'muzyka',icon:'🎵',name:'Muzyki',as:'muzyki',t:'MG wyklaskuje krótki rytm, a dziecko go powtarza.',easy:'Trzy równe klaśnięcia.',hard:'Długi rytm z przerwami.'},
  {k:'lustro',icon:'🪞',name:'Swojego odbicia',as:'swojego odbicia',t:'Zostań jego odbiciem: powtórz po kolei 4 ruchy MG.',easy:'2 ruchy.',hard:'4 ruchy od końca.'},
  {k:'mydlo',icon:'🧼',name:'Mydła',as:'mydła',t:'Umyj go na niby: pokaż i nazwij 5 części ciała.',easy:'3 części ciała.',hard:'8 części ciała, każda inna.'},
  {k:'laskotki',icon:'🪶',name:'Łaskotek',as:'łaskotek',t:'Zgadnij, gdzie ma łaskotki: MG myśli o liczbie od 1 do 10 i podpowiada „więcej” albo „mniej”.',easy:'Od 1 do 5.',hard:'Od 1 do 20.'},
  {k:'ciemnosc',icon:'🌙',name:'Ciemności',as:'ciemności',t:'Zamknij oczy i zgadnij dotykiem, co MG kładzie Ci na dłoni.',easy:'MG podpowiada.',hard:'3 rzeczy po kolei.'}];
const MK_LIKE=[
  {k:'ciastka',icon:'🍪',name:'Ciastka',as:'ciastka',line:'„Kto schował moje ciastka?”',t:'Upiecz mu ciastko na niby. Pokaż po kolei, jak mieszasz, wałkujesz i pieczesz.',easy:'Pokaż samo mieszanie.',hard:'Powiedz też, co trzeba dodać do ciasta.',end:'chrupie ciastko do ostatniego okruszka. „Mniam! To ja już wracam do domu!”'},
  {k:'pilka',icon:'⚽',name:'Grę w piłkę',as:'grę w piłkę',line:'„Nikt nie chce ze mną grać w piłkę!”',t:'Zaproś go do gry: podajcie sobie piłkę 5 razy.',easy:'Turlajcie piłkę po podłodze.',hard:'10 podań bez upuszczenia.',end:'kopie piłkę na drugi koniec lochów i biegnie za nią aż do domu. „Jutro rewanż!”'},
  {k:'tulenie',icon:'🤗',name:'Przytulanie',as:'przytulanie',line:'„Nikt mnie nigdy nie przytula!”',t:'Przytul zabawkę, która gra potwora, i powiedz jej coś miłego.',easy:'Wystarczy przytulić.',hard:'Powiedz 3 różne miłe rzeczy.',end:'mruczy z radości i macha Wam na pożegnanie. „Do zobaczenia, przyjaciele!”'},
  {k:'bajki',icon:'📖',name:'Bajki',as:'bajki',line:'„Nudzę się! Kto mi opowie bajkę?”',t:'Opowiedz mu bajkę w 3 zdaniach: kto to był, co się stało i jak się skończyło.',easy:'MG zaczyna, a dziecko kończy.',hard:'W bajce musi być król, żaba i but.',end:'słucha z otwartą buzią. „Jaka piękna bajka! Opowiem ją w domu.”'},
  {k:'taniec',icon:'💃',name:'Taniec',as:'taniec',line:'„Dlaczego nikt tu nie tańczy?”',t:'Zatańcz z nim. Wymyśl 3 ruchy, a MG je powtarza.',easy:'Jeden ruch.',hard:'Powtórzcie wszystkie 3 ruchy bez pomyłki 2 razy.',end:'kłania się i tańczy przez całą drogę do domu.'},
  {k:'kolory',icon:'🎨',name:'Malowanie',as:'malowanie',line:'„Te ściany są takie szare!”',t:'Przynieś mu farby: znajdź w pokoju 3 rzeczy w kolorze, który wybierze MG.',easy:'Jedna rzecz.',hard:'3 rzeczy, każda w innym kolorze.',end:'maluje na ścianie tęczę i idzie po niej prosto do domu.'},
  {k:'spanie',icon:'🛏️',name:'Spanie',as:'spanie',line:'„Chcę spać, a Wy tak tupiecie!”',t:'Zanuć mu cichą kołysankę.',easy:'Wystarczy „aaa, aaa”.',hard:'Cała piosenka, coraz ciszej.',end:'zasypia na stojąco. Cii! Przechodzicie obok na palcach.'},
  {k:'zarty',icon:'😄',name:'Żarty',as:'żarty',line:'„Od rana nikt mnie nie rozśmieszył!”',t:'Rozśmiesz go: zrób 3 śmieszne miny.',easy:'Jedna mina.',hard:'Opowiedz żart albo wymyśl śmieszne słowo.',end:'śmieje się tak, że aż się turla. I turla się prosto do domu.'}];
const mkBy=(list,k)=>list.find(x=>x.k===k)||list[0];
const mkName=m=>(m.name||'').trim()||'Tajemniczy potwór';
const mkPowers=m=>{ const l=(m.pow||[]).map(k=>MK_POWER.find(p=>p.k===k)).filter(Boolean); return l.length?l:[MK_POWER[0]]; };
const mkPowName=(m,p)=>p.k==='tajna'&&(m.powText||'').trim()?m.powText.trim():p.name;
const mkDot=s=>/[.!?…]$/.test(s)?s:s+'.';
/* what the child hears about the monster */
function mkWho(m){ return `To jest ${mkName(m)}. Potwór ${mkBy(MK_SIZE,m.size).as}. ${mkPowers(m).map(p=>p.k==='tajna'?`Tajna moc: ${mkDot(mkPowName(m,p))}`:p.name+'.').join(' ')} Boi się ${mkBy(MK_FEAR,m.fear).as}. Lubi ${mkBy(MK_LIKE,m.like).as}.`; }
/* the finished card, in the same shape as the cards in DDECK (lochy.js); foe = the fight, in the same shape as in ADVENTURES */
function mkCard(m,img){
  const z=mkBy(MK_SIZE,m.size), ps=mkPowers(m), f=mkBy(MK_FEAR,m.fear), l=mkBy(MK_LIKE,m.like), name=mkName(m), end=`${name} ${l.end}`, mv=(s,x)=>({s,t:x.t,easy:x.easy,hard:x.hard});
  return {k:m.k,own:true,kind:'potwor',img:img||'',icon:ps[0].icon,icons:ps.map(p=>p.icon),name,hp:z.hp,hint:ps[0].hint,who:mkWho(m),
    say:`Drzwi się otwierają i… ojej! To ${name}! Potwór ${z.as}. ${l.line}`,end,
    foe:{name,icon:ps[0].icon,hp:z.hp,plain:true,moves:[mv('sila',z),mv('spryt',f),mv('serce',l)],turn:ps.map(p=>p.k==='tajna'&&mkPowName(m,p)!==p.name?`Tajna moc: ${mkDot(mkPowName(m,p))} Dziecko pokazuje, jak się przed nią broni.`:p.turn).join(' Albo: '),win:end}};
}
/* for the pages in druk/: finished monsters with their pictures, ready to be put into HTML */
async function mkForPrint(){
  let l=[]; try{ l=(JSON.parse(localStorage.getItem('mo_rpg')||'{}').mons||[]).filter(m=>!m.draft); }catch(e){}
  if(!l.length) return [];
  const pics=await new Promise(res=>{
    try{ const r=indexedDB.open('odkrywajki-zdjecia',1), out={};
      r.onupgradeneeded=()=>{ r.result.createObjectStore('thumb'); r.result.createObjectStore('full'); };   // the same stores as in index.html
      r.onerror=()=>res(out);
      r.onsuccess=()=>{ const t=r.result.transaction('full'); l.forEach(m=>{ const q=t.objectStore('full').get(m.k); q.onsuccess=()=>{ out[m.k]=q.result; }; }); t.oncomplete=t.onerror=t.onabort=()=>{ r.result.close(); res(out); }; };
    }catch(e){ res({}); } });
  const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  return l.map(m=>{ const c=mkCard(m,/^data:image\//.test(pics[m.k]||'')?pics[m.k]:''); ['name','say','end'].forEach(f=>{ c[f]=safe(c[f]); }); return c; });
}
