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

/* ---------- Stars + countdown + calendar ---------- */
function buildSparkles(){
  const box=$('sparkles');box.replaceChildren();
  const N=22;
  for(let i=0;i<N;i++){
    const t=i/N*4,side=Math.floor(t),f=t-side;let x,y;
    if(side===0){x=f;y=0}else if(side===1){x=1;y=f}else if(side===2){x=1-f;y=1}else{x=0;y=1-f}
    const s=el('span','sp','✦');
    s.style.left=(x*100)+'%';s.style.top=(y*100)+'%';
    s.style.animationDelay=`${(Math.random()*2.4).toFixed(2)}s,-${(i/N*14).toFixed(2)}s`;
    s.style.fontSize=(10+Math.random()*10|0)+'px';
    box.append(s);
  }
}
const pad2=n=>String(n).padStart(2,'0');
let calKey='';
function drawCal(now){
  const key=now.toDateString();if(key===calKey)return;calKey=key;
  const y=now.getFullYear(),m=now.getMonth(),today=now.getDate();
  const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  $('calHead').textContent=now.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const g=$('calGrid');g.replaceChildren();
  ['S','M','T','W','T','F','S'].forEach(d=>g.append(el('span','dow',d)));
  for(let i=0;i<first;i++)g.append(el('span',null,''));
  for(let d=1;d<=days;d++)g.append(el('span',d<today?'past':d===today?'today':'',d));
  const target=new Date(y+(m===0&&today===1?0:1),0,1);
  $('calNote').textContent='★ New Year\'s Day: '+target.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
}
function tickClock(){
  const now=new Date(),isNYD=now.getMonth()===0&&now.getDate()===1;
  drawCal(now);
  if(isNYD){
    const t='🎆 Happy New Year '+now.getFullYear()+'! 🎆';
    $('cdTitle').textContent=t;$('cdTiles').style.display='none';
    $('cdDays').textContent='A fresh countdown begins tomorrow.';$('cdMini').textContent=t;return;
  }
  const yr=now.getFullYear()+1,target=new Date(yr,0,1),ms=Math.max(0,target-now);
  const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),mi=Math.floor(s%3600/60),sec=s%60;
  const startToday=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const daysLeft=Math.round((target-startToday)/864e5);
  $('cdTiles').style.display='grid';
  $('cdTitle').textContent='Countdown to '+yr;
  $('cdD').textContent=d;$('cdH').textContent=pad2(h);$('cdM').textContent=pad2(mi);$('cdS').textContent=pad2(sec);
  $('cdDays').textContent=daysLeft===1?'1 day until New Year\'s Day!':daysLeft+' days until New Year\'s Day';
  $('cdMini').textContent=`⏳ ${d}d ${pad2(h)}h ${pad2(mi)}m until ${yr}`;
}
$('calBtn').onclick=()=>{const c=$('cal');c.style.display=c.style.display==='block'?'none':'block'};
setInterval(tickClock,1000);

/* ---------- Players (anonymous: Player 1, Player 2, ...) ---------- */
function activate(key){
  S.active=key;run={score:0,words:[]};chain=[];seedBoard(4);
  say(`${S.players[key].nick}, you're up! ${PER_NICK-S.players[key].turns} turns left.`);
}
function advance(){
  S.active=null;chain=[];
  while(S.queue.length&&!S.active){
    const k=S.queue.shift();
    if(S.players[k]&&S.players[k].turns<PER_NICK)activate(k);
  }
  if(!S.active)say('Run finished. Waitlist empty. Get in line to play.');
  save();render();
}
function fail(m){say(m);$('entryMsg').textContent=m;return false}

/* ---------- Screen 1: resolution picker + Play ---------- */
let picked='',curCat=Object.keys(RES)[0];
function setPicked(txt){
  picked=txt;
  $('picked').textContent=picked?'🎯 '+picked:'Nothing chosen yet';
  $('playBtn').disabled=!picked;
  buildPicker();
}
function buildPicker(){
  const cats=$('cats');cats.replaceChildren();
  Object.keys(RES).forEach(c=>{
    const b=el('button','cat'+(c===curCat?' on':''),c);
    b.onclick=()=>{curCat=c;buildPicker()};cats.append(b);
  });
  const sugs=$('sugs');sugs.replaceChildren();
  RES[curCat].forEach(([t,w])=>{
    const b=el('button','sug'+(t===picked?' on':''));
    b.append(el('span',null,t));
    const preview=w.split(' ').slice(0,4).join(', ').toLowerCase()+'…';
    b.append(el('small',null,'Items: '+preview));
    b.onclick=()=>{$('customRes').value='';setPicked(t)};sugs.append(b);
  });
}
$('surprise').onclick=()=>{
  const t=ALLRES[Math.random()*ALLRES.length|0];
  for(const c in RES)if(RES[c].some(r=>r[0]===t))curCat=c;
  $('customRes').value='';setPicked(t);
};
$('customRes').oninput=e=>{setPicked(e.target.value.trim().replace(/[<>]/g,''))};

function play(){
  if(!picked)return fail('Choose a resolution first.');
  if(S.mine&&S.players[S.mine]&&(S.active===S.mine||S.queue.includes(S.mine))){
    $('entryMsg').textContent='';show(2);
    return say(S.active===S.mine?'You are playing now.':`You are #${S.queue.indexOf(S.mine)+1} in line.`);
  }
  if(S.pool>=MAX_POOL)return fail('All 1,000 pool turns are used.');
  if(Object.keys(S.players).length>=MAX_PLAYERS)return fail('All 100 spots are taken.');
  if(S.active&&S.queue.length>=MAX_Q)return fail('Waitlist is full (40).');
  const id=S.nextId||1;S.nextId=id+1;
  const key='p'+id;
  const p=S.players[key]={nick:'Player '+id,turns:0,score:0,words:0,ny:0,resolution:picked};
  S.mine=key;
  if(!S.active)activate(key);
  else say(`${p.nick}: you are #${S.queue.push(key)} on the waitlist.`);
  save();render();
  $('entryMsg').textContent='';$('customRes').value='';setPicked('');
  show(2);
}
$('playBtn').onclick=play;
$('watchBtn').onclick=()=>{$('entryMsg').textContent='';show(2)};
$('homeBtn').onclick=()=>show(1);
$('joinBtn').onclick=()=>show(1);

/* ---------- Passcode box (screen 1): I wish... ---------- */
function resetAll(){
  S={pool:0,players:{},queue:[],active:null,nextId:1,mine:null};
  chain=[];run={score:0,words:[]};
  fillBoard();save();render();updatePreview();
  const m='All entrants cleared. 100 spots are open again.';
  say(m);$('entryMsg').textContent=m;
}
function tryPass(e){
  const v=e.target.value;e.target.value='';
  if(!v)return;
  if(v===PASS)resetAll();
  else $('entryMsg').textContent="Nice wish! Here's a New Year's resolution idea: "+ALLRES[Math.random()*ALLRES.length|0];
}
$('secret').onkeydown=e=>{if(e.key==='Enter'||e.keyCode===13){e.preventDefault();tryPass(e)}};

/* ---------- Screen 2: ball with perspective camera ---------- */
const cv=$('cv'),ctx=cv.getContext('2d');
let size=520,H=520,dpr=1,zoom=window.innerWidth<600?1.25:1.45;
const CAMS=[['Standard',3],['Close',2.1],['Wide',4.6]];
let camIdx=0,camD=3,follow=true,followIdx=-1,fx=true;
function resize(){
  size=Math.min($('stage').clientWidth-4||520,920);
  H=size<700?Math.round(size*1.12):size;
  dpr=window.devicePixelRatio||1;
  cv.width=size*dpr;cv.height=H*dpr;cv.style.width=size+'px';cv.style.height=H+'px';
}
addEventListener('resize',resize);
$('zoomIn').onclick=()=>{zoom=Math.min(2.4,+(zoom+.15).toFixed(2))};
$('zoomOut').onclick=()=>{zoom=Math.max(.8,+(zoom-.15).toFixed(2))};
$('camBtn').onclick=()=>{
  camIdx=(camIdx+1)%CAMS.length;camD=CAMS[camIdx][1];
  $('camBtn').textContent='🎥 View: '+CAMS[camIdx][0];
};
$('followBtn').onclick=()=>{
  follow=!follow;followIdx=-1;
  $('followBtn').textContent='Follow: '+(follow?'On':'Off');
};
$('fxBtn').onclick=()=>{
  fx=!fx;
  $('fxBtn').textContent='✨ FX: '+(fx?'On':'Off');
};
let R=[1,0,0,0,1,0,0,0,1],vel=[0,0],down=false,moved=0,last=null,startPt=null;
const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c]);return o};
const rotP=p=>[R[0]*p[0]+R[1]*p[1]+R[2]*p[2],R[3]*p[0]+R[4]*p[1]+R[5]*p[2],R[6]*p[0]+R[7]*p[1]+R[8]*p[2]];
function spin(dx,dy){
  const cy=Math.cos(dx),sy=Math.sin(dx),cx=Math.cos(dy),sx=Math.sin(dy);
  R=mul([cy,0,sy,0,1,0,-sy,0,cy],R);R=mul([1,0,0,0,cx,-sx,0,sx,cx],R);
}
spin(.5,-.3);
function rotAxis(ax,ay,az,ang){
  const c=Math.cos(ang),s=Math.sin(ang),t=1-c;
  return [t*ax*ax+c,t*ax*ay-s*az,t*ax*az+s*ay,
          t*ax*ay+s*az,t*ay*ay+c,t*ay*az-s*ax,
          t*ax*az-s*ay,t*ay*az+s*ax,t*az*az+c];
}
function followStep(){
  if(followIdx<0||!follow||down)return;
  const c=rotP(GEO[followIdx].center);
  const ang=Math.acos(Math.max(-1,Math.min(1,c[2])));
  const l=Math.hypot(c[0],c[1]);
  if(ang<0.02||l<1e-6){followIdx=-1;return}
  R=mul(rotAxis(c[1]/l,-c[0]/l,0,ang*0.12),R);
}

/* ---------- Background + lighting effects ---------- */
const LIGHT0=norm([-0.5,0.6,0.7]);
let LIGHT=LIGHT0.slice(),HALF=norm([LIGHT[0],LIGHT[1],LIGHT[2]+1]),lightTarget=LIGHT0.slice(),lightHold=0;
function aimLight(px,py){
  const W=size*dpr,Hh=H*dpr,rimR=W*0.42*zoom*camD/Math.sqrt(camD*camD-1);
  let nx=(px-W/2)/rimR,ny=-(py-Hh/2)/rimR;
  const l=Math.hypot(nx,ny);if(l>1){nx/=l;ny/=l}
  lightTarget=norm([nx,ny,0.55]);lightHold=Date.now()+1500;
}
function stepLight(){
  if(!down&&Date.now()>lightHold)lightTarget=LIGHT0.slice();
  LIGHT=norm(LIGHT.map((v,i)=>v+(lightTarget[i]-v)*.18));
  HALF=norm([LIGHT[0],LIGHT[1],LIGHT[2]+1]);
}
const STARS=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.4,ph:Math.random()*6.28,sp:.8+Math.random()*2.2}));
let FW=[],nextFW=0,lastT=performance.now()/1000;
const hsl=(h,s,l,a)=>`hsla(${((h%360)+360)%360},${s}%,${l}%,${a})`;
function drawBackground(t,dt,W,Hh){
  const g=ctx.createLinearGradient(0,0,0,Hh);
  g.addColorStop(0,'#050816');g.addColorStop(.55,'#12093a');g.addColorStop(1,'#1d0f3d');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
  for(let k=0;k<3;k++){
    const base=Hh*(.22+.14*k),amp=Hh*.05,bh=Hh*.16,hue=(t*18+k*70+120)%360;
    const grad=ctx.createLinearGradient(0,base-amp,0,base+bh+amp);
    grad.addColorStop(0,hsl(hue,90,60,0));grad.addColorStop(.5,hsl(hue,90,60,.2));grad.addColorStop(1,hsl(hue,90,60,0));
    ctx.fillStyle=grad;ctx.beginPath();
    for(let x=0;x<=W;x+=W/24){const y=base+Math.sin(x/W*5+t*.6+k*1.7)*amp;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
    for(let x=W;x>=0;x-=W/24){const y=base+bh+Math.sin(x/W*4+t*.5+k*2.1)*amp;ctx.lineTo(x,y)}
    ctx.closePath();ctx.fill();
  }
  STARS.forEach(s=>{
    const a=.35+.65*Math.abs(Math.sin(t*s.sp+s.ph)),x=((s.x+t*.003*s.sp)%1)*W,y=s.y*Hh;
    ctx.fillStyle=`rgba(255,255,255,${a.toFixed(2)})`;ctx.beginPath();ctx.arc(x,y,s.r*dpr,0,6.283);ctx.fill();
  });
  if(t>nextFW){
    const bx=W*(.15+Math.random()*.7),by=Hh*(.1+Math.random()*.4),hue=Math.random()*360;
    for(let i=0;i
