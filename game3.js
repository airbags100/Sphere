/* ===== Setup screen, stage, match flow, scoring, clock ===== */
let picked='',curCat=Object.keys(RES)[0],numPlayers=1,curMode='m10';

function show(n){
  ['screen1','screen2','screen3'].forEach((id,i)=>$(id).classList.toggle('hidden',i!==n-1));
  window.scrollTo(0,0);
  if(n===2)resizeAll();
  if(n===3&&typeof drawLB==='function')drawLB();
  /* Back from the ladder mid-match: keep the countdown folded so the spheres keep their room */
  if(n===2)setCd(staging||!!(M&&M.live));
  else setCd(false);
  if(n!==2&&typeof staging!=='undefined'&&staging){
    staging=false;readySides=[false,false];
    const w=$('stageWrap');if(w)w.classList.remove('staging');
  }
}
/* The countdown folds away during a match so both spheres get the height */
function setCd(compact){
  const b=$('cdBox');
  if(!b)return;
  b.classList.toggle('compact',!!compact);
  if(!compact){const c=$('cal');if(c)c.style.display='none'}
}

/* ---------- Countdown ticker ---------- */
function buildSparkles(){
  const box=$('sparkles');
  if(!box)return;
  box.replaceChildren();
  const N=22;
  for(let i=0;i<N;i++){
    const t=i/N*4,side=Math.floor(t),f=t-side;
    let x,y;
    if(side===0){x=f;y=0}else if(side===1){x=1;y=f}else if(side===2){x=1-f;y=1}else{x=0;y=1-f}
    const sp=el('span','sp','✦');
    sp.style.left=(x*100)+'%';sp.style.top=(y*100)+'%';
    sp.style.animationDelay=(Math.random()*2.4).toFixed(2)+'s,-'+(i/N*14).toFixed(2)+'s';
    sp.style.fontSize=(10+(Math.random()*10|0))+'px';
    box.append(sp);
  }
}
let calKey='';
function drawCal(now){
  const key=now.toDateString();
  if(key===calKey)return;
  calKey=key;
  const y=now.getFullYear(),m=now.getMonth(),today=now.getDate();
  const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  $('calHead').textContent=now.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const g=$('calGrid');g.replaceChildren();
  ['S','M','T','W','T','F','S'].forEach(d=>g.append(el('span','dow',d)));
  for(let i=0;i<first;i++)g.append(el('span',null,''));
  for(let d=1;d<=days;d++)g.append(el('span',d<today?'past':d===today?'today':'',String(d)));
  const target=new Date(y+(m===0&&today===1?0:1),0,1);
  $('calNote').textContent="★ New Year's Day: "+target.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
}
function tickClock(){
  const now=new Date(),isNYD=now.getMonth()===0&&now.getDate()===1;
  drawCal(now);
  if(isNYD){
    const t='🎆 Happy New Year '+now.getFullYear()+'! 🎆';
    $('cdTitle').textContent=t;
    $('cdTiles').style.display='none';
    $('cdDays').textContent='A fresh countdown begins tomorrow.';
    $('cdMini').textContent=t;
    return;
  }
  const yr=now.getFullYear()+1,target=new Date(yr,0,1),ms=Math.max(0,target-now);
  const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),mi=Math.floor(s%3600/60),sec=s%60;
  const startToday=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const daysLeft=Math.round((target-startToday)/864e5);
  $('cdTiles').style.display='grid';
  $('cdTitle').textContent='Countdown to '+yr;
  $('cdD').textContent=String(d);
  $('cdH').textContent=pad2(h);
  $('cdM').textContent=pad2(mi);
  $('cdS').textContent=pad2(sec);
  $('cdDays').textContent=daysLeft===1?"1 day until New Year's Day!":daysLeft+" days until New Year's Day";
  $('cdMini').textContent='⏳ '+d+'d '+pad2(h)+'h '+pad2(mi)+'m until '+yr;
}

/* ---------- Setup screen ---------- */
function buildModes(){
  const box=$('modes');box.replaceChildren();
  MODE_KEYS.forEach(k=>{
    const b=el('button','cat'+(k===curMode?' on':''),MODES[k].label);
    b.onclick=()=>{curMode=k;buildModes();refreshPlay()};
    box.append(b);
  });
}
function buildPicker(){
  const cats=$('cats');cats.replaceChildren();
  Object.keys(RES).forEach(c=>{
    const b=el('button','cat'+(c===curCat?' on':''),c);
    b.onclick=()=>{curCat=c;buildPicker()};
    cats.append(b);
  });
  const sugs=$('sugs');sugs.replaceChildren();
  RES[curCat].forEach(([t,w])=>{
    const b=el('button','sug'+(t===picked?' on':''));
    b.append(el('span',null,t));
    b.append(el('small',null,'Items: '+w.split(' ').slice(0,4).join(', ').toLowerCase()+'…'));
    b.onclick=()=>{$('customRes').value='';setPicked(t)};
    sugs.append(b);
  });
}
function setPicked(txt){
  picked=txt;
  $('picked').textContent=picked?'🎯 '+picked:'Nothing chosen yet';
  refreshPlay();
  buildPicker();
}
function refreshPlay(){
  const ok1=cleanNick($('nick1').value).length>=2;
  $('playBtn').disabled=!(picked&&ok1);
}
function setPlayers(n){
  numPlayers=n;
  $('p1btn').classList.toggle('on',n===1);
  $('p2btn').classList.toggle('on',n===2);
  refreshPlay();
}
function fail(m){say(m);$('entryMsg').textContent=m;return false}

$('nick1').oninput=refreshPlay;
$('p1btn').onclick=()=>setPlayers(1);
$('p2btn').onclick=()=>openTwo();
$('surprise').onclick=()=>{
  const t=ALLRES[Math.random()*ALLRES.length|0];
  for(const c in RES)if(RES[c].some(r=>r[0]===t))curCat=c;
  $('customRes').value='';
  setPicked(t);
};
$('customRes').oninput=e=>setPicked(e.target.value.trim().replace(/[<>]/g,''));

/* ---------- Stage ---------- */
function buildStage(n){
  spheres.length=0;
  const wrap=$('stageWrap'),s0=$('slot0'),s1=$('slot1');
  if(wrap)wrap.className='stages '+(n<2?'one':'two');
  if(s0)s0.hidden=false;
  if(s1)s1.hidden=n<2;
  for(let i=0;i<n;i++){
    const s=makeSphere(i);
    if(s)spheres.push(s);
    const p=P(i);
    const nm=$('p'+i+'name'),sc=$('p'+i+'score'),wd=$('p'+i+'word'),ht=$('p'+i+'hint');
    if(nm)nm.textContent=p?p.nick:(n<2?'Player 1':'P'+(i+1));
    if(sc)sc.textContent=p?String(p.score):'0';
    if(wd)wd.textContent='---';
    if(ht)ht.textContent='Drag to spin. Tap touching letters.';
    if(s){s.zoomUser=1;s.zoom=n<2?1:0.9}
  }
  resizeAll();
}

/* ---------- 2-Sphere: both Start buttons begin the clock ---------- */
let staging=false,readySides=[false,false];

function openTwo(){
  if(M&&M.live){show(2);return say('A match is already running. Tap End Match to finish it.')}
  if(!picked)return fail('Choose a resolution on the main screen first.');
  M=null;staging=true;readySides=[false,false];
  buildStage(2);
  const wrap=$('stageWrap');
  if(wrap)wrap.classList.add('staging');
  [0,1].forEach(i=>{
    const ni=$('p'+i+'nick'),st=$('p'+i+'start'),nm=$('p'+i+'name'),ht=$('p'+i+'hint');
    if(ni){ni.value=i===0?cleanNick($('nick1').value):'';ni.disabled=false}
    if(st)  {st.disabled=false;st.textContent='Start'}
    if(nm)nm.textContent='P'+(i+1);
    const sc=$('p'+i+'score');if(sc)sc.textContent='0';
    const wd=$('p'+i+'word');if(wd)wd.textContent='---';
    if(ht)ht.textContent='Spin freely. Start when you are ready.';
  });
  show(2);setCd(true);resizeAll();
  render();
  $('hTime').textContent=fmtSW(0);
  $('hTimeLbl').textContent=MODES[curMode].ms?'Time left':'Elapsed';
  $('timeBar').style.display='none';
  say('2-Sphere: type both nicknames, then press both Start buttons. Each sphere deals its own letters. The game is '+(MODES[curMode].ms?MODES[curMode].label:'Unlimited')+', set on the main screen.');
}

function startSide(i){
  if(!staging)return;
  const ni=$('p'+i+'nick'),st=$('p'+i+'start');
  const nick=cleanNick(ni?ni.value:'');
  if(nick.length<2){say('Player '+(i+1)+' needs a nickname of at least 2 characters.');return}
  if(!spheres[i])return;
  readySides[i]=true;
  if(ni)ni.disabled=true;
  if(st){st.disabled=true;st.textContent='Ready'}
  const nm=$('p'+i+'name');if(nm)nm.textContent=nick;
  const ht=$('p'+i+'hint');if(ht)ht.textContent='Waiting for the other sphere…';
  if(readySides[0]&&readySides[1])beginDuel(nick);
  else say(nick+' is ready. Waiting for the other Start.');
}

function beginDuel(lastNick){
  const n0=cleanNick($('p0nick').value)||'Player 1';
  const n1=cleanNick($('p1nick').value)||lastNick||'Player 2';
  const now=Date.now(),m=MODES[curMode],items=ITEMS[picked]||new Set();
  M={mode:curMode,start:now,endAt:m.ms?now+m.ms:0,live:true,claimed:new Map(),
     seed:LAYOUT.split('').map(()=>Math.random()*TIERS.length|0),
     players:[{nick:n0,score:0,words:[],used:new Set(),ny:0,items},
              {nick:n1,score:0,words:[],used:new Set(),ny:0,items}]};
  staging=false;readySides=[false,false];
  const wrap=$('stageWrap');if(wrap)wrap.classList.remove('staging');
  spheres.forEach(s=>{if(s){s.layout=sphereLayout();fillSphere(s);s.chain=[];s.followIdx=-1;s.vel=[0,0]}});
  wr(NICK_KEY,n0);
  [0,1].forEach(i=>{const ht=$('p'+i+'hint');if(ht)ht.textContent='Drag to spin. Tap touching letters.'});
  render();tick();
  say('Both spheres started. '+n0+' vs '+n1+' — '+m.label+'. Two alphabets, one lexicon.')
}

/* ---------- Match flow ---------- */
function startMatch(){
  const nicks=[cleanNick($('nick1').value)];
  if(nicks.some(n=>n.length<2))return fail('Enter a nickname for each player (2 to 16 characters).');
  if(!picked)return fail('Choose a resolution first.');
  if(M&&M.live){show(2);return say('A match is already running. Tap End Match to finish it.')}
  staging=false;readySides=[false,false];
  {const w=$('stageWrap');if(w)w.classList.remove('staging')}
  wr(NICK_KEY,nicks[0]);
  const now=Date.now(),m=MODES[curMode],items=ITEMS[picked]||new Set();
  M={mode:curMode,start:now,endAt:m.ms?now+m.ms:0,live:true,claimed:new Map(),
     seed:LAYOUT.split('').map(()=>Math.random()*TIERS.length|0),
     players:nicks.map(n=>({nick:n,score:0,words:[],used:new Set(),ny:0,items}))};
  buildStage(nicks.length);
  $('entryMsg').textContent='';
  show(2);setCd(true);resizeAll();render();tick();
  say(nicks.join(' vs ')+' — '+m.label+' match started.');
}
$('playBtn').onclick=startMatch;
[0,1].forEach(i=>{const b=$('p'+i+'start');if(b)b.onclick=()=>startSide(i)});
$('watchBtn').onclick=()=>{
  $('entryMsg').textContent='';
  if(!(M&&M.live)){M=null;buildStage(2)}
  show(2);
  say('Watching mode — spin both spheres freely, no scoring.');
};
$('homeBtn').onclick=()=>show(1);

function finishMatch(reason){
  if(!M||!M.live)return;
  M.live=false;
  const mode=M.mode,ps=M.players;
  const lead=reason==='time'?"⏱ Time's up. ":'Match ended. ';
  let msg='';
  if(ps.length===1){
    const p=ps[0];
    const res=p.score>0?insertSolo(mode,{nick:p.nick,score:p.score,words:p.words.length,res:picked,t:Date.now()}):null;
    msg=lead+p.nick+' scored '+p.score+' with '+p.words.length+(p.words.length===1?' word. ':' words. ');
    if(!res)msg+='No ladder entry posted.';
    else if(!res.best)msg+='Your rung stays at '+res.entry.score+' points, rank #'+res.rank+'.';
    else if(res.rank<=LB_SHOW){
      const mv=res.move;
      msg+='Ladder rank #'+res.rank+(mv===null?' · new rung':mv>0?' · up '+mv+' rung'+(mv===1?'':'s'):mv<0?' · down '+(-mv)+' rung'+(mv===-1?'':'s'):' · held')+'.';
    }
    else msg+='Outside the top '+LB_SHOW+' this time.';
  }else{
    const a=ps[0],b=ps[1];
    let win;
    if(a.score!==b.score)win=a.score>b.score?0:1;
    else if(a.words.length!==b.words.length)win=a.words.length>b.words.length?0:1;
    else win=-1;
    const res=insertVs(mode,{a:a.nick,b:b.nick,sa:a.score,sb:b.score,winner:win,t:Date.now()});
    msg=lead+a.nick+' '+a.score+' — '+b.score+' '+b.nick+'. ';
    msg+=win<0?'A draw — the duel is logged below.':ps[win].nick+' wins'+(res.rank<=LB_SHOW?' · ladder #'+res.rank:'')+'.';
  }
  lastMsg=msg;
  lastType=ps.length===1?'solo':'vs';
  lastMode=mode;
  render();
  openResults();
}
$('endBtn').onclick=()=>{
  if(staging){staging=false;readySides=[false,false];show(1);return}
  if(!M||!M.live){if(typeof openBoards==='function')openBoards();return}
  if(confirm('End the match and post the result?'))finishMatch('end');
};

/* ---------- Clock ---------- */
const warned={};
function tick(){
  if(!M)return;
  const box=$('hTime'),lbl=$('hTimeLbl'),bar=$('timeBar'),fill=$('timeFill');
  if(!M.live){box.textContent='0:00.00';box.style.color='';bar.style.display='none';return}
  const now=Date.now();
  if(!M.endAt){
    box.textContent=fmtSW(now-M.start);
    box.style.color='';
    lbl.textContent='Elapsed';
    bar.style.display='none';
    return;
  }
  const left=M.endAt-now,total=M.endAt-M.start;
  if(left<=0){box.textContent='0:00.00';finishMatch('time');return}
  box.textContent=fmtSW(left);
  box.style.color=left<=30000?'#ff5252':'';
  lbl.textContent='Time left';
  bar.style.display='block';
  fill.style.width=(left/total*100).toFixed(1)+'%';
  fill.style.background=left<=30000?'#ff5252':'';
  const sec=Math.ceil(left/1000),k=M.start+':'+sec;
  if((sec===30||sec===10)&&!warned[k]){warned[k]=1;say('⏳ '+sec+' seconds left!')}
}
setInterval(tick,50);

/* ---------- Chain + scoring ---------- */
function tapTile(s,i){
  if(!M||!M.live){
    s.chain=[];
    say(staging?'Press both Start buttons to begin.':'Start a match to score words.');
    updatePreview(s.i);
    return;
  }
  const tail=s.chain[s.chain.length-1];
  if(s.chain.length&&i===tail){s.chain.length>=3?submitSphere(s.i):s.chain.pop()}
  else if(s.chain.length>1&&i===s.chain[s.chain.length-2])s.chain.pop();
  else if(s.chain.includes(i))s.chain=[i];
  else if(s.chain.length&&s.chain.length<MAX_CHAIN&&GEO[tail].nb.includes(i))s.chain.push(i);
  else s.chain=[i];
  if(s.follow&&s.chain.length)s.followIdx=s.chain[s.chain.length-1];
  updatePreview(s.i);
}
function clearSphere(i){
  const s=spheres[i];
  if(!s)return;
  s.chain=[];s.followIdx=-1;
  updatePreview(i);
}
function submitSphere(i){
  const s=spheres[i];
  if(!s)return;
  if(!M||!M.live)return say('Start a match to score words.');
  if(s.chain.length<3)return say('Pick at least 3 touching letters.');
  if(s.chain.length>MAX_CHAIN)return say('Chains stop at '+MAX_CHAIN+' letters.');
  const c=s.chain.slice(),p=P(i);
  const word=c.map(k=>s.tiles[k].letter).join('');
  if(!VALID.has(word))return say('"'+word+'" is not in the lexicon. Nothing scored.');
  if(p.used.has(word))return say(word+' is already yours this match.');
  const other=M.claimed.get(word);
  if(other!=null)return say(word+' is claimed by '+M.players[other].nick+' — one lexicon, one claim.');

  let pts=c.reduce((sum,k)=>sum+s.tiles[k].pts*s.tiles[k].tier[2],0);
  const onTarget=!!(p.items&&p.items.has(word));
  pts+=onTarget?6:3;
  if(c.length>=9)pts+=10;
  else if(c.length>=7)pts+=6;
  else if(c.length>=5)pts+=3;
  if(c.every(k=>s.tiles[k].tier[0]===s.tiles[c[0]].tier[0]))pts+=3;
  const pents=c.filter(k=>GEO[k].pent).length;
  pts+=pents*2;

  s.chain=[];s.followIdx=-1;s.hintUntil=0;
  c.forEach(k=>{s.tiles[k]=newTile(s,k)});
  p.words.unshift({word,pts,onTarget});
  p.used.add(word);
  p.score+=pts;
  if(onTarget)p.ny++;
  M.claimed.set(word,i);
  say(p.nick+' spelled '+word+' +'+pts+(onTarget?' (resolution item)':'')+(pents?' (pentagon bonus)':''));
  updatePreview(i);
  render();
}

function updatePreview(i){
  const s=spheres[i];
  if(!s)return;
  const w=s.chain.map(k=>s.tiles[k].letter).join('');
  const p=P(i);
  $('p'+i+'word').textContent=w||'---';
  let h;
  if(!w)h='Drag to spin. Tap touching letters.';
  else if(w.length<3)h='Need '+(3-w.length)+' more';
  else if(p&&p.items&&p.items.has(w))h='★ Resolution item!';
  else if(!VALID.has(w))h='Not in the lexicon';
  else if(p&&p.used.has(w))h='Already yours this match';
  else if(M&&M.claimed.has(w))h='Claimed by '+M.players[M.claimed.get(w)].nick;
  else h='✓ Valid. Submit it.';
  $('p'+i+'hint').textContent=h;
}

/* ---------- HUD + side ladder ---------- */
function render(){
  const mode=M?M.mode:curMode,n=spheres.length||numPlayers;
  if(M){
    M.players.forEach((p,i)=>{
      $('p'+i+'score').textContent=String(p.score);
      $('p'+i+'name').textContent=p.nick;
    });
  }
  $('hMode').textContent=MODES[mode].short;
  $('hSpheres').textContent=String(n);
  $('hClaimed').textContent=M?String(M.claimed.size):'0';
  $('boardTitle').textContent='Ladder · '+MODES[mode].label;
  if(typeof fillList==='function'){
    fillList($('board'),'solo',mode,8);
    $('lb').textContent=String(LAD.solo[mode].length);
    const total=LAD.solo[mode].length+LAD.vs[mode].length;
    $('spots').textContent=total?total+' ladder entries on this device':'Ladder open — be the first climber.';
  }
}

/* ---------- Controls ---------- */
$('zoomIn').onclick=()=>{spheres.forEach(s=>{s.zoomUser=Math.min(2,+(s.zoomUser+.12).toFixed(2));s.zoom=s.zoomUser})};
$('zoomOut').onclick=()=>{spheres.forEach(s=>{s.zoomUser=Math.max(.6,+(s.zoomUser-.12).toFixed(2));s.zoom=s.zoomUser})};
let camIdx=0;
const CAMS=[['Standard',3],['Close',2.1],['Wide',4.6]];
$('camBtn').onclick=()=>{
  camIdx=(camIdx+1)%CAMS.length;
  spheres.forEach(s=>{s.camD=CAMS[camIdx][1]});
  $('camBtn').textContent='🎥 '+CAMS[camIdx][0];
};
$('fxBtn').onclick=()=>{
  const on=!spheres.every(s=>s.fx);
  spheres.forEach(s=>{s.fx=on});
  $('fxBtn').textContent='✨ FX: '+(on?'On':'Off');
};
$('trailBtn').onclick=()=>{
  const on=!spheres.every(s=>s.trail);
  spheres.forEach(s=>{s.trail=on;s.TR=[]});
  $('trailBtn').textContent='🌠 Trail: '+(on?'On':'Off');
};
$('calBtn').onclick=()=>{const c=$('cal');c.style.display=c.style.display==='block'?'none':'block'};

document.querySelectorAll('button[data-act]').forEach(b=>{
  b.onclick=()=>{
    const i=+b.dataset.p,act=b.dataset.act;
    if(act==='hint')hintSphere(i);
    else if(act==='clear')clearSphere(i);
    else if(act==='submit')submitSphere(i);
  };
});

function hintSphere(i){
  const s=spheres[i],p=P(i);
  if(!s)return;
  if(!M||!M.live)return say('Start a match for hints.');
  const targets=[];
  if(p&&p.items)p.items.forEach(w=>targets.push(w));
  const words=[...targets,...VALID].filter(w=>w.length>=3&&w.length<=MAX_CHAIN&&!p.used.has(w)&&!M.claimed.has(w));
  const path=findPath(s,words);
  if(!path)return say('No free word is visible on this sphere. Spin it and try again.');
  s.hintTile=path[0];
  s.hintUntil=Date.now()+4000;
  say('Hint: a '+path.length+'-letter word starts on the glowing tile (it may be on the back).');
}
function findPath(s,words){
  const want=new Set(words);
  const found=[];
  const walk=(path,str)=>{
    if(found.length>6)return true;
    if(str.length>=3&&want.has(str)){found.push(path.slice());return true}
    if(path.length>=MAX_CHAIN)return false;
    for(const n of GEO[path[path.length-1]].nb){
      if(path.includes(n))continue;
      const next=str+s.tiles[n].letter;
      if(!PREFIX.has(next))continue;
      path.push(n);
      const hit=walk(path,next);
      path.pop();
      if(hit)return true;
    }
    return false;
  };
  for(let i=0;i<s.tiles.length;i++){
    if(!PREFIX.has(s.tiles[i].letter))continue;
    if(walk([i],s.tiles[i].letter))return found[0];
  }
  return null;
}

/* ---------- Boot ---------- */
/* Nickname boxes stay empty: no stored name, and nothing the browser fills in for you.
   Browsers restore and autofill text boxes a moment after load, so keep watch while
   the field is untouched and unfocused, and wipe it the first time you tap in. */
const nickFields=['nick1','nick2'].map(id=>$(id)).filter(Boolean);
const wipeNick=e=>{
  if(!e||e.dataset.touched||document.activeElement===e)return;
  if(e.value){e.value='';refreshPlay()}
};
nickFields.forEach(e=>{
  e.setAttribute('autocomplete','one-time-code');
  e.value='';
  e.addEventListener('input',()=>{e.dataset.touched='1'});
  e.addEventListener('focus',()=>{if(!e.dataset.touched&&e.value){e.value='';refreshPlay()}});
});
let nickWatch=setInterval(()=>nickFields.forEach(wipeNick),200);
setTimeout(()=>{clearInterval(nickWatch);nickFields.forEach(wipeNick);refreshPlay()},8000);
buildSparkles();buildModes();buildPicker();setPlayers(1);refreshPlay();
tickClock();setInterval(tickClock,1000);
loop();
show(1);
render();
