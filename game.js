const MAX_POOL=1000,PER_NICK=10,MAX_Q=40,MAX_CHAIN=10,MAX_PLAYERS=100,KEY='ny_sphere_p2g',PASS='Codex5.0';

/* Each resolution idea -> the items you'd use for it */
const RES={
 'Sports':[['Play football every week','FOOTBALL HELMET JERSEY CLEATS PADS FIELD CONES WHISTLE GLOVES SHORTS'],['Play soccer with friends','SOCCER CLEATS BALL NET GOAL JERSEY SHORTS SOCKS WHISTLE CONES GUARDS'],['Play basketball','BASKETBALL HOOP NET BALL COURT SNEAKERS JERSEY SHORTS BACKBOARD'],['Play tennis','TENNIS RACKET BALLS NET COURT HEADBAND VISOR SKIRT TOWEL'],['Start jogging with a partner','PARTNER SNEAKERS SHOES SOCKS WATCH TRAIL TRACK BOTTLE HEADBAND SHORTS PACE LEASH'],['Walk every morning','ALARM SHOES SNEAKERS SOCKS TRAIL PARK LEASH STEPS HAT JACKET WATCH PEDOMETER'],['Hike more trails','BOOTS BACKPACK TRAIL MAP COMPASS TENT CANTEEN POLES SNACKS BINOCULARS'],['Hit the gym','DUMBBELL BARBELL BENCH TOWEL MAT TREADMILL WEIGHTS ROPE BAND LOCKER SHAKER'],['Swim more laps','POOL GOGGLES TRUNKS TOWEL CAP LANES FLOAT SWIMSUIT SANDALS'],['Bike to work','BIKE HELMET PEDAL CHAIN LOCK BELL TIRE PUMP LIGHTS'],['Do yoga','YOGA MAT BLOCK STRAP TOWEL BOLSTER CUSHION BLANKET']],
 'Kitchen':[['Cook at home more','CUTLERY TUPPERWARE TIMER TOASTER STEAMER KNIFE SPOON FORK PAN POT OVEN STOVE APRON WHISK LADLE BLENDER PLATE BOWL'],['Bake more often','OVEN FLOUR SUGAR EGGS BUTTER WHISK MIXER TRAY APRON MITTS SPATULA TIMER'],['Try new recipes','COOKBOOK RECIPE APRON KNIFE SPICES SKILLET TIMER SCALE BOARD'],['Meal prep every Sunday','TUPPERWARE CONTAINER LABELS FRIDGE FREEZER BAGS TRAY SCALE TIMER KNIFE BOARD'],['Eat more vegetables','SALAD CARROT KALE SPINACH BROCCOLI BEANS PEAS CORN ONION PEPPER TOMATO CELERY'],['Drink more water','BOTTLE FILTER CUP GLASS STRAW TUMBLER PITCHER ICE LEMON']],
 'Music & Art':[['Learn an instrument','VIOLIN PIANO GUITAR DRUMS FLUTE BANJO CELLO HARP TUBA BASS STRINGS TUNER STAND SHEET METRONOME'],['Start a band','GUITAR DRUMS BASS MIC AMP CABLE PEDAL STAGE SETLIST KEYBOARD'],['Sing in a choir','CHOIR MIC MICROPHONE LYRICS SCORE STAGE ROBE SPEAKER'],['Paint or draw weekly','BRUSH EASEL PAINT CANVAS PENCIL PALETTE INK MARKER SKETCHPAD']],
 'Work & Money':[['Get organized at work','COMPUTER STAMPS ENVELOPES BILLS DESK LAPTOP PRINTER INVOICE FILE FOLDER STAPLER PEN PAPER BINDER CALENDAR'],['Start a side business','LAPTOP WEBSITE LOGO INVOICE CARDS LABELS BOXES TAPE SCALE PRINTER'],['Save money every week','WALLET COINS CASH JAR BUDGET BANK CARD RECEIPT SAFE PIGGY LEDGER'],['Start investing','STOCKS BONDS FUND CHART LEDGER BROKER PORTFOLIO'],['Pay off my debt','BILLS LOAN CARD STATEMENT CHECK LEDGER ENVELOPE STAMPS CALCULATOR']],
 'Learning':[['Read more books','BOOK NOVEL LIBRARY SHELF LAMP BOOKMARK GLASSES KINDLE TABLET PAGE'],['Learn a new language','DICTIONARY FLASHCARDS HEADPHONES NOTEBOOK PEN CLASS APP'],['Write every day','JOURNAL PEN PAPER NOTEBOOK PENCIL DIARY LAPTOP KEYBOARD']],
 'Home & Calm':[['Declutter the house','BROOM MOP BUCKET SPONGE VACUUM DUSTER BASKET BINS BOXES LABELS HANGERS TRASH BAGS'],['Organize my closet','HANGERS SHELVES BINS LABELS BASKET HOOKS RACK BOXES'],['Sleep a full 8 hours','PILLOW BLANKET MATTRESS ALARM MASK LAMP SHEETS PAJAMAS'],['Meditate every day','CUSHION CANDLE MAT TIMER INCENSE BELL BLANKET'],['Spend less time on screens','PHONE TABLET TIMER LAPTOP REMOTE BOOK PUZZLE'],['Garden and get outside','SHOVEL RAKE SEEDS HOSE GLOVES POTS SOIL TROWEL HAT BOOTS TENT']],
 'Kind & Travel':[['Volunteer more','APRON GLOVES VEST BADGE VAN CRATE BOXES'],['Walk a dog daily','LEASH BOWL TREATS BALL COLLAR HARNESS BAGS BRUSH'],['Host dinners for friends','PLATES CANDLES NAPKINS TABLE CHAIRS CUTLERY GLASSES PITCHER'],['Write to friends','CARD STAMPS ENVELOPE LETTER GIFT BOW PEN POSTCARD'],['Take a trip','SUITCASE PASSPORT TICKET MAP CAMERA BACKPACK TENT COMPASS HOTEL']]
};
const ITEMS={},VALID=new Set(),ALLRES=[],PREFIX=new Set();
for(const c in RES)RES[c].forEach(([t,w])=>{
  ITEMS[t]=new Set(w.split(' '));ALLRES.push(t);
  w.split(' ').forEach(x=>VALID.add(x));
});
VALID.forEach(w=>{for(let i=1;i<=w.length;i++)PREFIX.add(w.slice(0,i))});

/* Letter odds come from the word list itself */
const CNT={};[...VALID].forEach(w=>[...w].forEach(l=>{CNT[l]=(CNT[l]||0)+1}));
const LETTERS=Object.keys(CNT),VOWELS=LETTERS.filter(l=>'AEIOU'.includes(l));
function weighted(keys){
  const tot=keys.reduce((s,k)=>s+CNT[k],0);let r=Math.random()*tot;
  for(const k of keys){r-=CNT[k];if(r<=0)return k}
  return keys[0];
}
const PTS={E:1,A:1,I:1,O:1,N:1,R:1,T:1,L:1,S:1,D:2,G:2,H:2,C:2,M:2,P:2,U:2,B:3,F:3,W:3,Y:3,K:4,V:4,J:5,X:5,Q:6,Z:6};
const TIERS=[['Cyan','#0891b2',1],['Cyan','#0891b2',1],['Lime','#059669',2],['Gold','#d97706',3],['Neon','#a21caf',4]];
const SIZEK={3:.62,4:.8,5:1};

const $=id=>document.getElementById(id);
const say=m=>{$('status').textContent=m};
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function myItems(){const p=S.players[S.active];return p&&ITEMS[p.resolution]?ITEMS[p.resolution]:null}

function show(n){
  ['screen1','screen2'].forEach((id,i)=>$(id).classList.toggle('hidden',i!==n-1));
  window.scrollTo(0,0);
  if(n===2)resize();
}

/* ---------- Rhombicosidodecahedron: 12 pentagons + 30 squares + 20 triangles ---------- */
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
function buildSolid(){
  const ph=(1+Math.sqrt(5))/2,seen=new Set(),V=[];
  [[1,1,ph**3],[ph**2,ph,2*ph],[2+ph,0,ph**2]].forEach(b=>{
    for(let s=0;s<8;s++){
      const v=[b[0]*(s&1?1:-1),b[1]*(s&2?1:-1),b[2]*(s&4?1:-1)];
      [[v[0],v[1],v[2]],[v[1],v[2],v[0]],[v[2],v[0],v[1]]].forEach(q=>{
        const k=q.map(x=>x.toFixed(4)).join(',');
        if(!seen.has(k)){seen.add(k);V.push(q)}});
    }});
  const planes=new Map();
  for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)for(let k=j+1;k<V.length;k++){
    let n=cross(sub(V[j],V[i]),sub(V[k],V[i]));if(Math.hypot(...n)<1e-9)continue;
    n=norm(n);let d=dot(n,V[i]);if(d<0){n=n.map(x=>-x);d=-d}
    const key=n.map(x=>x.toFixed(3)).join(',');if(planes.has(key))continue;
    let ok=true;for(let m=0;m<V.length;m++){if(dot(n,V[m])>d+1e-6){ok=false;break}}
    if(ok)planes.set(key,{n,d});
  }
  const tiles=[...planes.values()].map(f=>{
    const vi=[];V.forEach((v,i)=>{if(Math.abs(dot(f.n,v)-f.d)<1e-5)vi.push(i)});
    const c=f.n,u=norm(cross(c,Math.abs(c[0])<.9?[1,0,0]:[0,1,0])),w=cross(c,u);
    const mid=vi.reduce((s,i)=>s.map((x,k)=>x+V[i][k]/vi.length),[0,0,0]);
    vi.sort((a,b)=>{const pa=sub(V[a],mid),pb=sub(V[b],mid);
      return Math.atan2(dot(pa,w),dot(pa,u))-Math.atan2(dot(pb,w),dot(pb,u))});
    const corners=vi.map(i=>norm(V[i])),outline=[];
    for(let e=0;e<corners.length;e++){
      const a=corners[e],b=corners[(e+1)%corners.length];
      for(let s=0;s<5;s++){const t=s/5;outline.push(norm(a.map((x,i)=>x*(1-t)+b[i]*t)))}}
    return{vi,center:c,outline,nb:[],pent:vi.length===5,sides:vi.length};
  });
  tiles.forEach((a,i)=>tiles.forEach((b,j)=>{
    if(i<j&&a.vi.filter(x=>b.vi.includes(x)).length>=2){a.nb.push(j);b.nb.push(i)}}));
  return tiles;
}
const GEO=buildSolid();

/* ---------- Saved state ---------- */
const mem={};const rd=k=>{try{return localStorage.getItem(k)}catch(_){return mem[k]||null}};
const wr=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){mem[k]=v}};
let S;try{S=JSON.parse(rd(KEY)||'null')}catch(_){}
if(!S||!S.players)S={pool:0,players:{},queue:[],active:null,nextId:1,mine:null};
const save=()=>wr(KEY,JSON.stringify(S));
let tiles=[],run={score:0,words:[]},chain=[];
function newTile(g){
  const l=g.pent?weighted(VOWELS):weighted(LETTERS);
  return{letter:l,pts:PTS[l]||2,tier:TIERS[Math.random()*TIERS.length|0]};
}
function fillBoard(){tiles=GEO.map(newTile)}

/* ---------- Findable words: plant them, and find them for hints ---------- */
function randomPath(len){
  const path=[Math.random()*GEO.length|0],used=new Set(path);
  function dfs(){
    if(path.length===len)return true;
    const nb=GEO[path[path.length-1]].nb.slice().sort(()=>Math.random()-.5);
    for(const n of nb){
      if(used.has(n))continue;
      path.push(n);used.add(n);
      if(dfs())return true;
      path.pop();used.delete(n);
    }
    return false;
  }
  return dfs()?path:null;
}
function plantWords(n){
  const pool=[...(myItems()||VALID)];
  for(let k=0;k<n;k++){
    const w=pool[Math.random()*pool.length|0];
    for(let attempt=0;attempt<30;attempt++){
      const path=randomPath(w.length);
      if(path){path.forEach((ti,i)=>{tiles[ti]=Object.assign({},tiles[ti],{letter:w[i],pts:PTS[w[i]]||2})});break}
    }
  }
}
function seedBoard(n){fillBoard();plantWords(n)}
function findWords(setObj){
  const res=[];
  function dfs(path,str){
    if(res.length>25)return;
    if(str.length>=3&&setObj.has(str)){res.push(path.slice());return}
    if(path.length>=MAX_CHAIN)return;
    for(const n of GEO[path[path.length-1]].nb){
      if(path.includes(n))continue;
      const s=str+tiles[n].letter;
      if(!PREFIX.has(s))continue;
      path.push(n);dfs(path,s);path.pop();
    }
  }
  GEO.forEach((g,i)=>{const s=tiles[i].letter;if(PREFIX.has(s))dfs([i],s)});
  return res;
}
let hintTile=-1,hintUntil=0;
$('hintBtn').onclick=()=>{
  if(!S.active)return say('Get in line to play.');
  const mine=myItems();
  let res=mine?findWords(mine):[];
  if(!res.length)res=findWords(VALID);
  if(!res.length)return say('No word is visible right now. Score a word to refresh the board.');
  const path=res[Math.random()*res.length|0];
  hintTile=path[0];hintUntil=Date.now()+4000;
  say(`Hint: a ${path.length}-letter word starts on the glowing tile (it may be on the back, so spin the ball).`);
};
