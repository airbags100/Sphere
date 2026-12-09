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
let size=520,H=520,dpr=1,zoom=window.innerWidth<600?0.95:1.1;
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
$('zoomOut').onclick=()=>{zoom=Math.max(.6,+(zoom-.15).toFixed(2))};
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
    for(let i=0;i<30;i++){const a=i/30*6.283,v=(60+Math.random()*90)*dpr;FW.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.4,hue:hue+Math.random()*40})}
    nextFW=t+1.8+Math.random()*2.2;
  }
  FW=FW.filter(p=>p.life>0);
  FW.forEach(p=>{
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dpr*dt;p.vx*=.99;p.life-=dt;
    ctx.fillStyle=hsl(p.hue,95,65,Math.max(0,p.life/1.4).toFixed(2));
    ctx.beginPath();ctx.arc(p.x,p.y,2.2*dpr,0,6.283);ctx.fill();
  });
}

/* ---------- Trail behind the sphere ---------- */
let trail=true,TR=[],prevR=R.slice();
const ghost=document.createElement('canvas'),gctx=ghost.getContext('2d');
$('trailBtn').onclick=()=>{trail=!trail;TR=[];$('trailBtn').textContent='🌠 Trail: '+(trail?'On':'Off')};
function spinAmount(){
  const P=prevR,M=mul(R,[P[0],P[3],P[6],P[1],P[4],P[7],P[2],P[5],P[8]]);
  prevR=R.slice();
  return Math.acos(Math.max(-1,Math.min(1,(M[0]+M[4]+M[8]-1)/2)));
}
function emitTrail(ang,rad,cx,cy,t){
  const n=Math.min(12,Math.ceil(ang*220));
  for(let i=0;i<n;i++){
    const g=GEO[Math.random()*GEO.length|0],o=g.outline[Math.random()*g.outline.length|0],q=rotP(o);
    if(q[2]>0.5||q[2]<-0.6)continue;
    const s=camD/(camD-q[2]);
    const kick=(90+Math.random()*90)*dpr;
    TR.push({x:cx+q[0]*rad*s,y:cy-q[1]*rad*s,vx:q[0]*kick+(Math.random()-.5)*30*dpr,vy:-q[1]*kick+(Math.random()-.5)*30*dpr,life:1,hue:(t*70+Math.random()*60)%360,hv:1300+Math.random()*900,r:(1.5+Math.random()*2.6)*dpr});
  }
  if(TR.length>700)TR.splice(0,TR.length-700);
}
function drawTrail(dt){
  ctx.globalCompositeOperation='lighter';
  TR=TR.filter(p=>p.life>0);
  TR.forEach(p=>{
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.life-=dt*1;p.hue+=p.hv*dt;
    ctx.fillStyle=hsl(p.hue,95,62,(Math.min(1,p.life*2)*.85).toFixed(2));
    ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.1,p.r*1.4*Math.pow(p.life,3)),0,6.283);ctx.fill();
  });
  ctx.globalCompositeOperation='source-over';
    }
