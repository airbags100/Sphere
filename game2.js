/* ===== Foundation: constants, helpers, storage, tiles. Shared by every sphere. ===== */
const MAX_CHAIN=10;
const PASS='Codex5.0';
const NICK_KEY='ny_sphere_nick',LAD_KEY='ny_sphere_ladder1';
const LB_SHOW=25,LB_KEEP=100;

const MODES={unl:{label:'Unlimited',short:'∞',ms:0},m10:{label:'10 Minute',short:'10:00',ms:600000},m5:{label:'5 Minute',short:'5:00',ms:300000}};
const MODE_KEYS=['unl','m10','m5'];

const $=id=>document.getElementById(id);
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function say(m){const s=$('status');if(s)s.textContent=m}
const pad2=n=>String(n).padStart(2,'0');
const fmtSW=ms=>{const t=Math.max(0,ms),m=Math.floor(t/60000),s=Math.floor(t/1000)%60,c=Math.floor(t%1000/10);return m+':'+pad2(s)+'.'+pad2(c)};
const cleanNick=s=>String(s||'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16);

const mem={};
const rd=k=>{try{return localStorage.getItem(k)}catch(_){return mem[k]||null}};
const wr=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){mem[k]=v}};

/* Letter values and tile tiers */
const PTS={E:1,A:1,I:1,O:1,N:1,R:1,T:1,L:1,S:1,D:2,G:2,H:2,C:2,M:2,P:2,U:2,B:3,F:3,W:3,Y:3,K:4,V:4,J:5,X:5,Q:6,Z:6};
const TIERS=[['Cyan','#0891b2',1],['Cyan','#0891b2',1],['Lime','#059669',2],['Gold','#d97706',3],['Neon','#a21caf',4]];
const SIZEK={5:1.15,6:1.3};

/* Letter odds come from the one shared lexicon, so every sphere draws from the same pool */
const CNT={};
[...VALID].forEach(w=>[...w].forEach(l=>{CNT[l]=(CNT[l]||0)+1}));
const LETTERS=Object.keys(CNT).filter(l=>CNT[l]>0);
const VOWELS=LETTERS.filter(l=>'AEIOU'.includes(l));
function weighted(keys){
  const tot=keys.reduce((s,k)=>s+CNT[k],0);
  let r=Math.random()*tot;
  for(const k of keys){r-=CNT[k];if(r<=0)return k}
  return keys[0];
}
function mkTile(l){return{letter:l,pts:PTS[l]||2,tier:TIERS[Math.random()*TIERS.length|0]}}

/* ---------- Per-sphere lettering ----------
   Letters are dealt fresh on each sphere instead of read off one fixed strip: the pool
   is shuffled, turned and jittered, so two spheres on one screen show two alphabets and
   the letters you can see could never all sit on a single sphere. Values and tiers stay
   slot-for-slot equal, so a duel is still won on words, not on a luckier deal. */
function sphereLayout(){
  const a=LAYOUT.split('');
  for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}
  const cut=Math.random()*a.length|0;
  const out=a.slice(cut).concat(a.slice(0,cut));
  for(let k=0;k<3;k++)out[Math.random()*out.length|0]=weighted(LETTERS);
  let v=out.filter(l=>'AEIOU'.includes(l)).length;
  for(let i=0;i<out.length&&v<9;i++){
    if('AEIOU'.includes(out[i]))continue;
    if(Math.random()<.55){out[i]=weighted(VOWELS);v++}
  }
  return out;
}

/* Active match: {mode,start,endAt,live,claimed:Map(word->playerIndex),players:[{nick,score,words,used,ny,items}]} */
let M=null;
const P=i=>M?M.players[i]:null;

/* Ladder view state, shared with board.js */
let lastMsg='',lastType='solo',lastMode='unl',lbType='solo',lbMode='unl';
