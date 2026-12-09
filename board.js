/* ===== Game modes, nickname, timer and leaderboards (loads last) ===== */
const MODES={unl:{label:'Unlimited',short:'∞',ms:0},m10:{label:'10 Minute',short:'10:00',ms:600000},m5:{label:'5 Minute',short:'5:00',ms:300000}};
const MODE_KEYS=['unl','m10','m5'];

/* Clear any run left over from an older version (it has no mode or nickname) */
if(S.active&&!(S.players[S.active]&&MODES[S.players[S.active].mode])){S.active=null;S.players={};S.queue=[];save()}

const LB_KEY='ny_sphere_lb1',NICK_KEY='ny_sphere_nick',LB_STORE=100,LB_SHOW=25;
let curMode='unl',viewMode='unl',lastEntry=null,lastMsg='';
let LB;try{LB=JSON.parse(rd(LB_KEY)||'null')}catch(_){}
if(!LB)LB={unl:[],m10:[],m5:[]};
MODE_KEYS.forEach(k=>{if(!Array.isArray(LB[k]))LB[k]=[]});
const saveLB=()=>wr(LB_KEY,JSON.stringify(LB));
const cleanNick=s=>String(s||'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
const better=(a,b)=>b.score-a.score||b.words-a.words||a.t-b.t;

function addScore(mode,entry){
  const list=LB[mode];
  list.push(entry);list.sort(better);
  const rank=list.indexOf(entry)+1;
  if(list.length>LB_STORE)list.length=LB_STORE;
  saveLB();
  return rank<=LB_STORE?rank:0;
}

/* ---------- Screens (adds screen 3 = leaderboards) ---------- */
function show(n){
  ['screen1','screen2','screen3'].forEach((id,i)=>$(id).classList.toggle('hidden',i!==n-1));
  window.scrollTo(0,0);
  if(n===2)resize();
  if(n===3)drawLB();
}
function openBoards(){lastMsg='';lastEntry=null;viewMode=S.active&&S.players[S.active]?S.players[S.active].mode:curMode;show(3)}

/* ---------- Screen 1: nickname + mode + play ---------- */
function refreshPlay(){$('playBtn').disabled=!(picked&&cleanNick($('nick').value).length>=2)}
function setPicked(txt){
  picked=txt;
  $('picked').textContent=picked?'🎯 '+picked:'Nothing chosen yet';
  refreshPlay();
  buildPicker();
}
function buildModes(){
  const box=$('modes');box.replaceChildren();
  MODE_KEYS.forEach(k=>{
    const b=el('button','cat'+(k===curMode?' on':''),MODES[k].label);
    b.onclick=()=>{curMode=k;viewMode=k;buildModes();render()};
    box.append(b);
  });
}
$('nick').oninput=refreshPlay;

function startRun(){
  const nick=cleanNick($('nick').value);
  if(nick.length<2)return fail('Enter a nickname (2 to 16 characters).');
  if(!picked)return fail('Choose a resolution first.');
  if(S.active){$('entryMsg').textContent='';show(2);return say('A run is already in progress. Use End Run to finish it.')}
  wr(NICK_KEY,nick);
  const id=S.nextId||1;S.nextId=id+1;
  const key='p'+id,m=MODES[curMode],now=Date.now();
  S.players[key]={nick,turns:0,score:0,words:0,ny:0,resolution:picked,mode:curMode,start:now,endAt:m.ms?now+m.ms:0};
  S.active=key;S.mine=key;
  run={score:0,words:[]};chain=[];followIdx=-1;hintUntil=0;
  seedBoard();save();
  $('entryMsg').textContent='';
  show(2);render();updatePreview();tickRun();
  say(`${nick}: ${m.label} run started. Good luck!`);
}
$('playBtn').onclick=startRun;

/* ---------- Ending a run (End Run button or time up) ---------- */
function finishRun(reason){
  const key=S.active,p=S.players[key];
  if(!p)return;
  const entry={nick:p.nick,score:p.score,words:p.words,res:p.resolution,mode:p.mode,t:Date.now()};
  let rank=0;
  if(entry.score>0)rank=addScore(p.mode,entry);
  lastEntry=rank?entry:null;
  lastMsg=(reason==='time'?"⏱ Time's up! ":'Run ended. ')+`${p.nick} scored ${p.score} (${p.words} words) in ${MODES[p.mode].label}. `+
    (entry.score<=0?'No score to record.':rank&&rank<=LB_SHOW?`You placed #${rank}!`:'Not in the top 25 this time.');
  viewMode=p.mode;
  delete S.players[key];S.active=null;chain=[];followIdx=-1;hintUntil=0;
  save();render();updatePreview();
  show(3);
}
$('endBtn').onclick=()=>{
  if(!S.active)return openBoards();
  if(confirm('End your run and post your score?'))finishRun('end');
};

/* ---------- Timer (stopwatch style) ---------- */
const fmtSW=ms=>{const t=Math.max(0,ms),m=Math.floor(t/60000),s=Math.floor(t/1000)%60,c=Math.floor(t%1000/10);return m+':'+pad2(s)+'.'+pad2(c)};
const warned={};
function tickRun(){
  const p=S.players[S.active],box=$('hTurns'),lbl=$('hTimeLbl'),bar=$('timeBar'),fill=$('timeFill');
  if(!p){box.textContent='0:00.00';box.style.color='';lbl.textContent='Time';bar.style.display='none';return}
  const now=Date.now();
  if(!p.endAt){box.textContent=fmtSW(now-p.start);box.style.color='';lbl.textContent='Elapsed';bar.style.display='none';return}
  const left=p.endAt-now,total=p.endAt-p.start;
  if(left<=0){box.textContent='0:00.00';finishRun('time');return}
  box.textContent=fmtSW(left);
  box.style.color=left<=30000?'#ff5252':'';
  lbl.textContent='Time left';
  bar.style.display='block';
  fill.style.width=(left/total*100).toFixed(1)+'%';
  fill.style.background=left<=30000?'#ff5252':'';
  const sec=Math.ceil(left/1000),wk=p.start+':'+sec;
  if((sec===30||sec===10)&&!warned[wk]){warned[wk]=1;say(`⏳ ${sec} seconds left!`)}
}
setInterval(tickRun,50);

/* ---------- Leaderboard lists + page ---------- */
function fillList(box,mode,n){
  box.replaceChildren();
  const rows=LB[mode].slice(0,n);
  if(!rows.length)box.append(el('div','muted','No scores yet. Be the first!'));
  rows.forEach((e,i)=>{
    const d=el('div','item'+(i===0?' first':'')+(lastEntry&&e.t===lastEntry.t?' me':'')),l=el('div');
    l.append(el('span',null,`#${i+1} ${e.nick}`),el('small',null,`${e.words} words • ${e.res} • ${new Date(e.t).toLocaleDateString()}`));
    d.append(l,el('span','s',e.score));
    box.append(d);
  });
}
function drawLB(){
  const tabs=$('lbTabs');tabs.replaceChildren();
  MODE_KEYS.forEach(k=>{
    const b=el('button','cat'+(k===viewMode?' on':''),`${MODES[k].label} (${Math.min(LB[k].length,LB_SHOW)})`);
    b.onclick=()=>{viewMode=k;drawLB()};
    tabs.append(b);
  });
  $('lbResult').textContent=lastMsg;
  fillList($('lbList'),viewMode,LB_SHOW);
}
$('lbPlay').onclick=()=>show(1);
$('lbBack').onclick=()=>show(2);
$('lbOpen').onclick=openBoards;
$('joinBtn').onclick=openBoards;

/* ---------- Game screen HUD + side panel ---------- */
function render(){
  const a=S.players[S.active],mode=a?a.mode:viewMode;
  const total=MODE_KEYS.reduce((s,k)=>s+LB[k].length,0);
  $('spots').textContent=total?`${total} scores saved on this device`:'Be the first on the leaderboard!';
  $('hScore').textContent=a?a.score:0;$('hNick').textContent=a?a.nick:'Nickname';
  $('hPool').textContent=a?a.words:0;
  $('hQ').textContent=MODES[a?a.mode:curMode].short;
  $('boardTitle').textContent='Top 10 · '+MODES[mode].label;
  $('lb').textContent=LB[mode].length;
  fillList($('board'),mode,10);
  $('wc').textContent=run.words.length+' words';
  const ch=$('chips');ch.replaceChildren();
  run.words.forEach(w=>ch.append(el('span','chip'+(w.isNY?' ny':''),`${w.isNY?'★ ':''}${w.word} (+${w.pts})`)));
}

/* ---------- Passcode box: reset runs, or clear boards ---------- */
function tryPass(e){
  const v=e.target.value;e.target.value='';
  if(!v)return;
  if(v===PASS)resetAll();
  else if(v===PASS+' boards'){LB={unl:[],m10:[],m5:[]};saveLB();lastEntry=null;render();$('entryMsg').textContent='All leaderboards cleared.'}
  else $('entryMsg').textContent="Nice wish! Here's a New Year's resolution idea: "+ALLRES[Math.random()*ALLRES.length|0];
}

/* ---------- Start ---------- */
$('nick').value=rd(NICK_KEY)||'';
buildModes();refreshPlay();render();tickRun();
if(!S.active)say('Enter a nickname, pick a mode and a resolution, then tap Play.');
