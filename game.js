const MAX_POOL=1000,PER_NICK=10,MAX_Q=40,MAX_CHAIN=10,MAX_PLAYERS=100,KEY='ny_sphere_p2d',PASS='Codex5.0';

/* Each resolution idea -> the items you'd use for it */
const RES={
 'Sports':[['Play football every week','FOOTBALL HELMET JERSEY CLEATS PADS FIELD CONES WHISTLE GLOVES SHORTS'],['Play soccer with friends','SOCCER CLEATS BALL NET GOAL JERSEY SHORTS SOCKS WHISTLE CONES GUARDS'],['Start jogging with a partner','PARTNER SNEAKERS SHOES SOCKS WATCH TRAIL TRACK BOTTLE HEADBAND SHORTS PACE LEASH'],['Walk every morning','ALARM SHOES SNEAKERS SOCKS TRAIL PARK LEASH STEPS HAT JACKET WATCH PEDOMETER'],['Swim more laps','POOL GOGGLES TRUNKS TOWEL CAP LANES FLOAT SWIMSUIT SANDALS'],['Bike to work','BIKE HELMET PEDAL CHAIN LOCK BELL TIRE PUMP LIGHTS'],['Do yoga','YOGA MAT BLOCK STRAP TOWEL BOLSTER CUSHION BLANKET']],
 'Kitchen':[['Cook at home more','CUTLERY TUPPERWARE TIMER TOASTER STEAMER KNIFE SPOON FORK PAN POT OVEN STOVE APRON WHISK LADLE BLENDER PLATE BOWL'],['Meal prep every Sunday','TUPPERWARE CONTAINER LABELS FRIDGE FREEZER BAGS TRAY SCALE TIMER KNIFE BOARD'],['Eat more vegetables','SALAD CARROT KALE SPINACH BROCCOLI BEANS PEAS CORN ONION PEPPER TOMATO CELERY'],['Drink more water','BOTTLE FILTER CUP GLASS STRAW TUMBLER PITCHER ICE LEMON']],
 'Music & Art':[['Learn an instrument','VIOLIN PIANO GUITAR DRUMS FLUTE BANJO CELLO HARP TUBA BASS STRINGS TUNER STAND SHEET METRONOME'],['Sing in a choir','CHOIR MIC MICROPHONE LYRICS SCORE STAGE ROBE SPEAKER'],['Paint or draw weekly','BRUSH EASEL PAINT CANVAS PENCIL PALETTE INK MARKER SKETCHPAD']],
 'Work & Money':[['Get organized at work','COMPUTER STAMPS ENVELOPES BILLS DESK LAPTOP PRINTER INVOICE FILE FOLDER STAPLER PEN PAPER BINDER CALENDAR'],['Save money every week','WALLET COINS CASH JAR BUDGET BANK CARD RECEIPT SAFE PIGGY LEDGER'],['Pay off my debt','BILLS LOAN CARD STATEMENT CHECK LEDGER ENVELOPE STAMPS CALCULATOR']],
 'Learning':[['Read more books','BOOK NOVEL LIBRARY SHELF LAMP BOOKMARK GLASSES KINDLE TABLET PAGE'],['Learn a new language','DICTIONARY FLASHCARDS HEADPHONES NOTEBOOK PEN CLASS APP'],['Write every day','JOURNAL PEN PAPER NOTEBOOK PENCIL DIARY LAPTOP KEYBOARD']],
 'Home & Calm':[['Declutter the house','BROOM MOP BUCKET SPONGE VACUUM DUSTER BASKET BINS BOXES LABELS HANGERS TRASH BAGS'],['Sleep a full 8 hours','PILLOW BLANKET MATTRESS ALARM MASK LAMP SHEETS PAJAMAS'],['Meditate every day','CUSHION CANDLE MAT TIMER INCENSE BELL BLANKET'],['Spend less time on screens','PHONE TABLET TIMER LAPTOP REMOTE BOOK PUZZLE'],['Garden and get outside','SHOVEL RAKE SEEDS HOSE GLOVES POTS SOIL TROWEL HAT BOOTS TENT']],
 'Kind & Travel':[['Volunteer more','APRON GLOVES VEST BADGE VAN CRATE BOXES'],['Write to friends','CARD STAMPS ENVELOPE LETTER GIFT BOW PEN POSTCARD'],['Take a trip','SUITCASE PASSPORT TICKET MAP CAMERA BACKPACK TENT COMPASS HOTEL']]
};
const ITEMS={},VALID=new Set(),ALLRES=[];
for(const c in RES)RES[c].forEach(([t,w])=>{
  ITEMS[t]=new Set(w.split(' '));ALLRES.push(t);
  w.split(' ').forEach(x=>VALID.add(x));
});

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
  S.active=key;run={score:0,words:[]};chain=[];fillBoard();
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

/* ---------- Screen 2: ball ---------- */
const cv=$('cv'),ctx=cv.getContext('2d');let size=520,dpr=1;
function resize(){
  size=Math.min($('stage').clientWidth-4||520,620);dpr=window.devicePixelRatio||1;
  cv.width=cv.height=size*dpr;cv.style.width=cv.style.height=size+'px';
}
addEventListener('resize',resize);
let R=[1,0,0,0,1,0,0,0,1],vel=[0,0],down=false,moved=0,last=null,startPt=null;
const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c]);return o};
const rotP=p=>[R[0]*p[0]+R[1]*p[1]+R[2]*p[2],R[3]*p[0]+R[4]*p[1]+R[5]*p[2],R[6]*p[0]+R[7]*p[1]+R[8]*p[2]];
function spin(dx,dy){
  const cy=Math.cos(dx),sy=Math.sin(dx),cx=Math.cos(dy),sx=Math.sin(dy);
  R=mul([cy,0,sy,0,1,0,-sy,0,cy],R);R=mul([1,0,0,0,cx,-sx,0,sx,cx],R);
}
let proj=[];
function draw(){
  const rad=size*dpr*0.45,cx=size*dpr/2,cy=size*dpr/2;
  ctx.clearRect(0,0,cv.width,cv.height);
  proj=GEO.map((t,i)=>{
    const c=rotP(t.center);
    return{i,z:c[2],pts:t.outline.map(p=>{const q=rotP(p);return[cx+q[0]*rad,cy-q[1]*rad]})};
  }).sort((a,b)=>a.z-b.z);
  const inChain=new Set(chain),tail=chain[chain.length-1];
  proj.forEach(p=>{
    const t=tiles[p.i],g=GEO[p.i],front=p.z>0;
    ctx.globalAlpha=front?1:.14;
    ctx.beginPath();p.pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();
    const sel=inChain.has(p.i),next=front&&chain.length&&chain.length<MAX_CHAIN&&!sel&&GEO[tail].nb.includes(p.i);
    ctx.fillStyle=sel?'#f8fafc':t.tier[1];ctx.fill();
    if(front){ctx.fillStyle=`rgba(0,0,0,${Math.max(0,1-p.z)*.6})`;ctx.fill()}
    ctx.lineJoin='round';
    ctx.lineWidth=(sel||next?3.5:g.pent?3:1.8)*dpr;
    ctx.strokeStyle=sel?'#ffd000':next?'#ffffff':g.pent?'#ffd000':'#060913';ctx.stroke();
    if(front){
      const cxp=p.pts.reduce((s,q)=>s+q[0],0)/p.pts.length,cyp=p.pts.reduce((s,q)=>s+q[1],0)/p.pts.length;
      const fs=rad*.15*(.5+.5*p.z)*(SIZEK[g.sides]||.8);
      ctx.fillStyle=sel?'#060913':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`900 ${fs}px system-ui`;ctx.fillText(t.letter,cxp,cyp-fs*.1);
      ctx.font=`700 ${fs*.4}px system-ui`;ctx.fillText(t.pts*t.tier[2],cxp,cyp+fs*.62);
      if(sel){const n=chain.indexOf(p.i)+1;ctx.fillStyle='#060913';ctx.font=`900 ${fs*.38}px system-ui`;ctx.fillText(n,cxp-fs*.55,cyp-fs*.55)}
    }
  });
  ctx.globalAlpha=1;
}
function hit(x,y){
  for(let k=proj.length-1;k>=0;k--){
    const p=proj[k];if(p.z<=0.02)break;
    let inside=false;const q=p.pts;
    for(let a=0,b=q.length-1;a<q.length;b=a++){
      if((q[a][1]>y)!==(q[b][1]>y)&&x<(q[b][0]-q[a][0])*(y-q[a][1])/(q[b][1]-q[a][1])+q[a][0])inside=!inside;
    }
    if(inside)return p.i;
  }
  return -1;
}
function loop(){
  if(!down&&(Math.abs(vel[0])>1e-4||Math.abs(vel[1])>1e-4)){spin(vel[0],vel[1]);vel=vel.map(v=>v*.95)}
  else if(!down&&!S.active)spin(.003,0);
  if(!$('screen2').classList.contains('hidden'))draw();
  requestAnimationFrame(loop);
}
function updatePreview(){
  const w=chain.map(i=>tiles[i].letter).join(''),mine=myItems();
  $('word').textContent=w||'---';
  $('hint').textContent=!w?'Drag to spin. Tap touching letters in order (up to 10).':
    w.length<3?`Need ${3-w.length} more letter(s)`:
    mine&&mine.has(w)?'★ Item for YOUR resolution! Tap last letter or Submit':
    VALID.has(w)?'✓ Resolution item. Tap last letter or Submit':'Not an item word yet';
}
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr]}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down=true;moved=0;vel=[0,0];last=[e.clientX,e.clientY];startPt=pos(e)};
cv.onpointermove=e=>{
  if(!down)return;
  const dxp=e.clientX-last[0],dyp=e.clientY-last[1];
  moved+=Math.abs(dxp)+Math.abs(dyp);
  if(moved>10){const k=1/(size*0.45),dx=dxp*k,dy=dyp*k;spin(dx,dy);vel=[dx,dy]}
  last=[e.clientX,e.clientY];
};
cv.onpointerup=e=>{
  if(!down)return;down=false;
  if(moved<=10){const h=hit(startPt[0],startPt[1]);if(h>=0)tap(h)}
};
cv.onpointercancel=()=>{down=false};

function tap(i){
  if(!S.active){say('Get in line to play.');return}
  const tail=chain[chain.length-1];
  if(chain.length&&i===tail){chain.length>=3?submit():chain.pop()}
  else if(chain.length>1&&i===chain[chain.length-2])chain.pop();
  else if(chain.includes(i))chain=[i];
  else if(chain.length&&chain.length<MAX_CHAIN&&GEO[tail].nb.includes(i))chain.push(i);
  else chain=[i];
  updatePreview();
}
function submit(){
  if(!S.active)return say('Get in line to play.');
  if(chain.length<3)return say('Pick at least 3 touching letters.');
  const c=chain;chain=[];updatePreview();commit(c);
}
function commit(c){
  const p=S.players[S.active];if(!p||p.turns>=PER_NICK||S.pool>=MAX_POOL)return;
  const word=c.map(i=>tiles[i].letter).join('');
  if(!VALID.has(word)){say(`"${word}" isn't an item on the list. Try again — no turn used.`);return}
  const mine=myItems(),isMine=!!(mine&&mine.has(word));
  let pts=c.reduce((s,i)=>s+tiles[i].pts*tiles[i].tier[2],0);
  pts+=isMine?6:3;
  if(c.length>=9)pts+=10;else if(c.length>=7)pts+=6;else if(c.length>=5)pts+=3;
  if(c.every(i=>tiles[i].tier[0]===tiles[c[0]].tier[0]))pts+=3;
  const pents=c.filter(i=>GEO[i].pent).length;pts+=pents*2;
  c.forEach(i=>tiles[i]=newTile(GEO[i]));
  p.turns++;p.words++;p.score+=pts;if(isMine)p.ny++;S.pool++;
  run.score=p.score;run.words.unshift({word,pts,isNY:isMine});
  say(`${word} +${pts}!${isMine?' (your resolution!)':''}${pents?` (${pents} pentagon bonus)`:''}`);
  if(p.turns>=PER_NICK){save();setTimeout(advance,1200)}else save();
  render();
}
$('endBtn').onclick=()=>{if(S.active)advance()};
$('clearBtn').onclick=()=>{chain=[];updatePreview()};
$('submitBtn').onclick=()=>submit();

/* ---------- Render ---------- */
function render(){
  $('spots').textContent=`${Math.max(0,MAX_PLAYERS-Object.keys(S.players).length)} of ${MAX_PLAYERS} spots left`;
  const a=S.players[S.active];
  $('hScore').textContent=a?a.score:0;$('hNick').textContent=a?a.nick:'No player';
  $('hTurns').textContent=a?`${a.turns}/${PER_NICK}`:'0/10';
  $('hPool').textContent=`${S.pool}/${MAX_POOL}`;$('hQ').textContent=`${S.queue.length}/${MAX_Q}`;
  $('qb').textContent=`${S.queue.length}/${MAX_Q}`;
  const q=$('queue');q.replaceChildren();
  if(a){const d=el('div','item first');d.append(el('span',null,'▶ '+a.nick),el('span','s','Playing'));q.append(d)}
  S.queue.forEach((k,i)=>{
    const pl=S.players[k],d=el('div','item');
    d.append(el('span',null,`#${i+1} ${pl.nick}`),el('span','muted','waiting'));q.append(d);
  });
  if(!a&&!S.queue.length)q.append(el('div','muted','Nobody waiting.'));
  const ranked=Object.values(S.players).filter(p=>p.turns>0).sort((x,y)=>y.score-x.score||y.turns-x.turns);
  $('lb').textContent=ranked.length;
  const b=$('board');b.replaceChildren();
  if(!ranked.length)b.append(el('div','muted','Scores appear after the first word.'));
  ranked.forEach((p,i)=>{
    const d=el('div','item'+(i===0?' first':'')),l=el('div');
    l.append(el('span',null,`#${i+1} ${p.nick}`),el('small',null,`Turns ${p.turns}/${PER_NICK} • ${p.words} words (${p.ny} ★ on target)`));
    d.append(l,el('span','s',p.score));b.append(d);
  });
  $('wc').textContent=run.words.length+' words';
  const ch=$('chips');ch.replaceChildren();
  run.words.forEach(w=>ch.append(el('span','chip'+(w.isNY?' ny':''),`${w.isNY?'★ ':''}${w.word} (+${w.pts})`)));
}

/* ---------- Start ---------- */
fillBoard();
if(S.active&&S.players[S.active]&&S.players[S.active].turns>=PER_NICK)advance();
else if(!S.active&&S.queue.length)advance();
buildSparkles();buildPicker();render();tickClock();loop();
show(1);
