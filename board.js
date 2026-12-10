/* ===== Ladder: solo rungs and versus rungs, one per match length ===== */
let LAD;
try{LAD=JSON.parse(rd(LAD_KEY)||'null')}catch(_){LAD=null}
if(!LAD||!LAD.solo||!LAD.vs)LAD={solo:{unl:[],m10:[],m5:[]},vs:{unl:[],m10:[],m5:[]}};
MODE_KEYS.forEach(k=>{
  if(!Array.isArray(LAD.solo[k]))LAD.solo[k]=[];
  if(!Array.isArray(LAD.vs[k]))LAD.vs[k]=[];
});
const saveLAD=()=>wr(LAD_KEY,JSON.stringify(LAD));
const betterSolo=(a,b)=>b.score-a.score||b.words-a.words||a.t-b.t;
const betterVs=(a,b)=>b.sa+b.sb-(a.sa+a.sb)||a.t-b.t;

/* One rung per player: a run only replaces that player's rung when it is better.
   The arrow is the climb since their previous rung. */
function insertSolo(mode,entry){
  const list=LAD.solo[mode];
  const idx=list.findIndex(e=>e.nick===entry.nick);
  const prevRank=idx>=0?idx+1:0;
  if(idx>=0&&betterSolo(list[idx],entry)<0){
    const rank=list.indexOf(list[idx])+1;
    return {rank,move:prevRank-rank,best:false,entry:list[idx]};
  }
  if(idx>=0)list.splice(idx,1);
  list.push(entry);
  list.sort(betterSolo);
  const rank=list.indexOf(entry)+1;
  entry.rank=rank;
  entry.move=prevRank?prevRank-rank:null;
  if(list.length>LB_KEEP)list.length=LB_KEEP;
  saveLAD();
  return {rank,move:entry.move,best:true,entry};
}
function insertVs(mode,entry){
  const list=LAD.vs[mode];
  list.push(entry);
  list.sort(betterVs);
  const rank=list.indexOf(entry)+1;
  entry.rank=rank;
  if(list.length>LB_KEEP)list.length=LB_KEEP;
  saveLAD();
  return {rank};
}

/* ---------- Rendering ---------- */
function ladderCount(type,mode){return (type==='vs'?LAD.vs:LAD.solo)[mode].length}

function fillList(box,type,mode,n){
  if(!box)return;
  box.replaceChildren();
  const rows=(type==='vs'?LAD.vs:LAD.solo)[mode].slice(0,n);
  if(!rows.length){
    box.append(el('div','muted',type==='vs'?'No duels yet. 2-Sphere, one lexicon.':'No solo runs yet. Be the first climber.'));
    return;
  }
  rows.forEach((e,i)=>{
    const d=el('div','item'+(i===0?' first':''));
    const left=el('div');
    if(type==='vs'){
      const win=e.winner<0?'draw':(e.winner===0?e.a:e.b);
      left.append(el('span',null,'#'+(i+1)+' '+e.a+' vs '+e.b));
      left.append(el('small',null,e.sa+' — '+e.sb+' • '+(e.winner<0?'draw':win+' wins')));
    }else{
      left.append(el('span',null,'#'+(i+1)+' '+e.nick));
      left.append(el('small',null,e.words+' words • '+e.res+(e.move>0?' • ▲'+e.move:e.move<0?' • ▼'+(-e.move):e.move===0?' • held':' • new')));
    }
    d.append(left,el('span','s',String(type==='vs'?Math.max(e.sa,e.sb):e.score)));
    box.append(d);
  });
}

function drawLB(){
  const typeBox=$('lbType'),tabs=$('lbTabs'),res=$('lbResult');
  if(!typeBox||!tabs)return;
  typeBox.replaceChildren();
  [['solo','One sphere'],['vs','2-Sphere']].forEach(([k,label])=>{
    const b=el('button','cat'+(k===lbType?' on':''),label);
    b.onclick=()=>{lbType=k;drawLB()};
    typeBox.append(b);
  });
  tabs.replaceChildren();
  MODE_KEYS.forEach(k=>{
    const b=el('button','cat'+(k===lbMode?' on':''),MODES[k].label+' ('+ladderCount(lbType,k)+')');
    b.onclick=()=>{lbMode=k;drawLB()};
    tabs.append(b);
  });
  if(res)res.textContent=lastMsg;
  fillList($('lbList'),lbType,lbMode,LB_SHOW);
  const note=$('lbNote');
  if(note){
    note.textContent=lbType==='vs'
      ?'2-Sphere, one lexicon: a word claimed on one sphere cannot be scored on the other, and each sphere deals its own letters.'
      :'Solo rungs are kept per match length. ▲ and ▼ mark the climb since your last run.';
  }
}

function openResults(){
  lbType=lastType;lbMode=lastMode;
  show(3);
  render();
}
function openBoards(){
  lastMsg='';
  lbType='solo';
  lbMode=M?M.mode:curMode;
  show(3);
}

const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
on('lbOpen',openBoards);
on('hdrLb',openBoards);
on('joinBtn',openBoards);
on('lbPlay',()=>show(1));
on('lbBack',()=>show(M&&M.live?2:1));
if($('secret'))$('secret').onkeydown=e=>{if(e.key==='Enter'||e.keyCode===13){e.preventDefault();tryPass(e)}};

/* ---------- I wish... ---------- */
function tryPass(e){
  const v=e.target.value;
  e.target.value='';
  if(!v)return;
  if(v===PASS){
    LAD={solo:{unl:[],m10:[],m5:[]},vs:{unl:[],m10:[],m5:[]}};
    saveLAD();
    lastMsg='';
    render();
    $('entryMsg').textContent='Ladder cleared. Every rung is open again.';
  }else if(v===PASS+' nick'){
    wr(NICK_KEY,'');
    if($('nick1'))$('nick1').value='';
    refreshPlay();
    $('entryMsg').textContent='Stored nicknames forgotten.';
  }else{
    $('entryMsg').textContent="Nice wish! Here's a New Year's resolution idea: "+ALLRES[Math.random()*ALLRES.length|0];
  }
}
drawLB();
