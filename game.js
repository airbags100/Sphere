const MAX_POOL=Infinity,PER_NICK=Infinity,MAX_Q=40,MAX_CHAIN=10,MAX_PLAYERS=100,KEY='ny_sphere_p3a',PASS='Codex5.0';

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
const SIZEK={5:1.15,6:1.3};

const $=id=>document.getElementById(id);
const say=m=>{$('status').textContent=m};
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function myItems(){const p=S.players[S.active];return p&&ITEMS[p.resolution]?ITEMS[p.resolution]:null}

function show(n){
  ['screen1','screen2'].forEach((id,i)=>$(id).classList.toggle('hidden',i!==n-1));
  window.scrollTo(0,0);
  if(n===2)resize();
}

/* ---------- Truncated icosahedron: 12 pentagons + 20 hexagons ---------- */
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
function buildSolid(){
  const ph=(1+Math.sqrt(5))/2,seen=new Set(),V=[];
  [[0,1,3*ph],[1,2+ph,2*ph],[ph,2,2*ph+1]].forEach(b=>{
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
    const key=n.map(x=>(Math.round(x*1000)/1000+0).toFixed(3)).join(',');if(planes.has(key))continue;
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

/* The starting board uses LAYOUT: letters arranged (by computer search) so the most words can be spelled */
function mk(l){return{letter:l,pts:PTS[l]||2,tier:TIERS[Math.random()*TIERS.length|0]}}
function newTile(g){
  const i=GEO.indexOf(g);
  if(Math.random()<.7)return mk(LAYOUT[i]);
  return mk(g.pent?weighted(VOWELS):weighted(LETTERS));
}
function fillBoard(){tiles=GEO.map((g,i)=>mk(LAYOUT[i]))}
function plantWords(){}
function seedBoard(){fillBoard()}

/* ---------- Hints: find a word you have not used yet ---------- */
function findWords(setObj){
  const res=[],found=new Set(run.words.map(w=>w.word));
  function dfs(path,str){
    if(res.length>25)return;
    if(str.length>=3&&setObj.has(str)&&!found.has(str)){res.push(path.slice());return}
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
  if(!S.active)return say('Start a run to play.');
  const mine=myItems();
  let res=mine?findWords(mine):[];
  if(!res.length)res=findWords(VALID);
  if(!res.length)return say('No new word is visible right now. Spin the ball or score a word to refresh tiles.');
  const path=res[Math.random()*res.length|0];
  hintTile=path[0];hintUntil=Date.now()+4000;
  say(`Hint: a ${path.length}-letter word starts on the glowing tile (it may be on the back, so spin the ball).`);
};
