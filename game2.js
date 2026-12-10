/* ===== Truncated icosahedron + the sphere engine ===== */
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2]);return l?a.map(x=>x/l):[0,0,1]};
const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c]);return o};

function buildSolid(){
  const ph=(1+Math.sqrt(5))/2,seen=new Set(),V=[];
  [[0,1,3*ph],[1,2+ph,2*ph],[ph,2,2*ph+1]].forEach(base=>{
    for(let s=0;s<8;s++){
      const v=[base[0]*(s&1?1:-1),base[1]*(s&2?1:-1),base[2]*(s&4?1:-1)];
      [[v[0],v[1],v[2]],[v[1],v[2],v[0]],[v[2],v[0],v[1]]].forEach(q=>{
        const k=q.map(x=>x.toFixed(4)).join(',');
        if(!seen.has(k)){seen.add(k);V.push(q)}
      });
    }
  });
  const planes=new Map();
  for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)for(let k=j+1;k<V.length;k++){
    let n=cross(sub(V[j],V[i]),sub(V[k],V[i]));
    if(Math.hypot(n[0],n[1],n[2])<1e-9)continue;
    n=norm(n);
    let d=dot(n,V[i]);
    if(d<0){n=n.map(x=>-x);d=-d}
    const key=n.map(x=>(Math.round(x*1000)/1000+0).toFixed(3)).join(',');
    if(planes.has(key))continue;
    let ok=true;
    for(let m=0;m<V.length;m++)if(dot(n,V[m])>d+1e-6){ok=false;break}
    if(ok)planes.set(key,{n,d});
  }
  const tiles=[...planes.values()].map(f=>{
    const vi=[];
    V.forEach((v,i)=>{if(Math.abs(dot(f.n,v)-f.d)<1e-5)vi.push(i)});
    const c=f.n,u=norm(cross(c,Math.abs(c[0])<.9?[1,0,0]:[0,1,0])),w=cross(c,u);
    const mid=vi.reduce((s,i)=>s.map((x,k)=>x+V[i][k]/vi.length),[0,0,0]);
    vi.sort((a,b)=>{
      const pa=sub(V[a],mid),pb=sub(V[b],mid);
      return Math.atan2(dot(pa,w),dot(pa,u))-Math.atan2(dot(pb,w),dot(pb,u));
    });
    const corners=vi.map(i=>norm(V[i])),outline=[];
    for(let e=0;e<corners.length;e++){
      const a=corners[e],b=corners[(e+1)%corners.length];
      for(let s=0;s<5;s++){const t=s/5;outline.push(norm(a.map((x,i)=>x*(1-t)+b[i]*t)))}
    }
    return {vi,center:c,outline,nb:[],pent:vi.length===5,sides:vi.length};
  });
  tiles.forEach((a,i)=>tiles.forEach((b,j)=>{
    if(i<j&&a.vi.filter(x=>b.vi.includes(x)).length>=2){a.nb.push(j);b.nb.push(i)}
  }));
  return tiles;
}
const GEO=buildSolid();

/* ---------- Spheres ---------- */
const spheres=[];
let activeSphere=0;

/* Same slot values and tiers on both spheres; the letters themselves differ */
function fillSphere(s){
  if(!Array.isArray(s.layout)||s.layout.length!==GEO.length)s.layout=sphereLayout();
  const seed=M&&M.seed?M.seed:null;
  s.tiles=GEO.map((g,i)=>{
    const t=mkTile(s.layout[i]);
    if(seed&&seed[i]!=null)t.tier=TIERS[seed[i]%TIERS.length];
    return t;
  });
}
/* A spent tile comes back as a fresh letter from the shared lexicon, so word building
   carries on from any tile without the refill ever repeating a readable pattern. */
function newTile(s,idx){
  const space=GEO[idx].pent&&Math.random()<.5?VOWELS:LETTERS;
  return mkTile(weighted(space));
}

function makeSphere(i){
  const holder=$('cv'+i);
  if(!holder)return null;
  holder.replaceChildren();
  const cv=document.createElement('canvas');
  holder.append(cv);
  const s={i,cv,ctx:cv.getContext('2d'),size:320,H:340,dpr:1,zoomUser:1,zoom:1,camD:3,
    R:[1,0,0,0,1,0,0,0,1],vel:[0,0],down:false,moved:0,last:null,startPt:null,
    tiles:[],chain:[],proj:[],follow:true,followIdx:-1,fx:true,trail:true,
    TR:[],ghost:document.createElement('canvas'),gctx:null,prevR:null,
    hintTile:-1,hintUntil:0};
  s.gctx=s.ghost.getContext('2d');
  spin(s,.5,-.3);
  fillSphere(s);
  s.prevR=s.R.slice();
  bindInput(s);
  resizeSphere(s);
  return s;
}

function resizeSphere(s){
  const holder=$('cv'+s.i);
  const avail=(holder&&holder.clientWidth)||320;
  const two=spheres.length>1;
  const vh=(window.visualViewport&&window.visualViewport.height)||window.innerHeight;
  const cap=window.innerWidth<700?330:520;
  /* Phones: two spheres share the width, so the floor is lower and height is pinned
     to what is left under the clock, not a fixed 420px guess. */
  const minSize=two?122:150;
  /* Narrow phones stack the clock, word row and buttons under the sphere, so the
     sphere takes slightly less of the viewport than on a desktop window. */
  const tight=window.innerWidth<700;
  const flat=window.innerWidth>window.innerHeight&&vh<540;
  const fitH=Math.max(minSize,flat?vh-170:two?vh-(tight?350:320):vh-(tight?430:380));
  const size=Math.max(minSize,Math.min(avail-2,cap,fitH));
  const H=Math.round(size*1.04);
  s.size=size;s.H=H;s.dpr=window.devicePixelRatio||1;
  s.cv.width=Math.round(size*s.dpr);
  s.cv.height=Math.round(H*s.dpr);
  s.cv.style.width=size+'px';
  s.cv.style.height=H+'px';
  /* Phones split the width between two spheres, so drop the old 0.9 penalty
     and let each ball fill its canvas: rimR still lands inside H/2 and W/2. */
  s.zoom=s.zoomUser;
}
function resizeAll(){spheres.forEach(resizeSphere)}
addEventListener('resize',()=>resizeAll());
addEventListener('orientationchange',()=>setTimeout(resizeAll,220));
if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>resizeAll());

const rotP=(s,p)=>[s.R[0]*p[0]+s.R[1]*p[1]+s.R[2]*p[2],s.R[3]*p[0]+s.R[4]*p[1]+s.R[5]*p[2],s.R[6]*p[0]+s.R[7]*p[1]+s.R[8]*p[2]];
function spin(s,dx,dy){
  const cy=Math.cos(dx),sy=Math.sin(dx),cx=Math.cos(dy),sx=Math.sin(dy);
  s.R=mul([cy,0,sy,0,1,0,-sy,0,cy],s.R);
  s.R=mul([1,0,0,0,cx,-sx,0,sx,cx],s.R);
}
function rotAxis(ax,ay,az,ang){
  const c=Math.cos(ang),s=Math.sin(ang),t=1-c;
  return [t*ax*ax+c,t*ax*ay-s*az,t*ax*az+s*ay,
          t*ax*ay+s*az,t*ay*ay+c,t*ay*az-s*ax,
          t*ax*az-s*ay,t*ay*az+s*ax,t*az*az+c];
}
function followStep(s){
  if(s.followIdx<0||!s.follow||s.down)return;
  const c=rotP(s,GEO[s.followIdx].center);
  const ang=Math.acos(Math.max(-1,Math.min(1,c[2])));
  const l=Math.hypot(c[0],c[1]);
  if(ang<0.02||l<1e-6){s.followIdx=-1;return}
  s.R=mul(rotAxis(c[1]/l,-c[0]/l,0,ang*0.12),s.R);
}
function spinAmount(s){
  const P0=s.prevR,Mx=mul(s.R,[P0[0],P0[3],P0[6],P0[1],P0[4],P0[7],P0[2],P0[5],P0[8]]);
  s.prevR=s.R.slice();
  return Math.acos(Math.max(-1,Math.min(1,(Mx[0]+Mx[4]+Mx[8]-1)/2)));
}

/* ---------- Shared lighting, stars, fireworks ---------- */
const LIGHT0=norm([-0.5,0.6,0.7]);
let LIGHT=LIGHT0.slice(),HALF=norm([LIGHT[0],LIGHT[1],LIGHT[2]+1]),lightTarget=LIGHT0.slice(),lightHold=0;
function aimLight(s,px,py){
  const W=s.size*s.dpr,Hh=s.H*s.dpr;
  const rimR=W*0.42*s.zoom*s.camD/Math.sqrt(s.camD*s.camD-1);
  let nx=(px-W/2)/rimR,ny=-(py-Hh/2)/rimR;
  const l=Math.hypot(nx,ny);
  if(l>1){nx/=l;ny/=l}
  lightTarget=norm([nx,ny,0.55]);
  lightHold=Date.now()+1500;
}
function stepLight(){
  if(!anyDown()&&Date.now()>lightHold)lightTarget=LIGHT0.slice();
  LIGHT=norm(LIGHT.map((v,i)=>v+(lightTarget[i]-v)*.18));
  HALF=norm([LIGHT[0],LIGHT[1],LIGHT[2]+1]);
}
const anyDown=()=>spheres.some(s=>s.down);

const STARS=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.4,ph:Math.random()*6.28,sp:.8+Math.random()*2.2}));
let FW=[],nextFW=0;
const hsl=(h,s,l,a)=>'hsla('+(((h%360)+360)%360)+','+s+'%,'+l+'%,'+a+')';
function drawBackground(ctx,W,Hh,t,dt,dpr){
  const g=ctx.createLinearGradient(0,0,0,Hh);
  g.addColorStop(0,'#050816');g.addColorStop(.55,'#12093a');g.addColorStop(1,'#1d0f3d');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,Hh);
  for(let k=0;k<3;k++){
    const base=Hh*(.22+.14*k),amp=Hh*.05,bh=Hh*.16,hue=(t*18+k*70+120)%360;
    const grad=ctx.createLinearGradient(0,base-amp,0,base+bh+amp);
    grad.addColorStop(0,hsl(hue,90,60,0));
    grad.addColorStop(.5,hsl(hue,90,60,.2));
    grad.addColorStop(1,hsl(hue,90,60,0));
    ctx.fillStyle=grad;ctx.beginPath();
    for(let x=0;x<=W;x+=W/24){const y=base+Math.sin(x/W*5+t*.6+k*1.7)*amp;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    for(let x=W;x>=0;x-=W/24){const y=base+bh+Math.sin(x/W*4+t*.5+k*2.1)*amp;ctx.lineTo(x,y)}
    ctx.closePath();ctx.fill();
  }
  STARS.forEach(st=>{
    const a=.35+.65*Math.abs(Math.sin(t*st.sp+st.ph));
    const x=((st.x+t*.003*st.sp)%1)*W,y=st.y*Hh;
    ctx.fillStyle='rgba(255,255,255,'+a.toFixed(2)+')';
    ctx.beginPath();ctx.arc(x,y,st.r*dpr,0,6.283);ctx.fill();
  });
  if(t>nextFW){
    const bx=W*(.15+Math.random()*.7),by=Hh*(.1+Math.random()*.4),hue=Math.random()*360;
    for(let i=0;i<28;i++){
      const a=i/28*6.283,v=(60+Math.random()*90)*dpr;
      FW.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.4,hue:hue+Math.random()*40});
    }
    nextFW=t+1.8+Math.random()*2.2;
  }
  FW=FW.filter(p=>p.life>0);
  FW.forEach(p=>{
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dpr*dt;p.vx*=.99;p.life-=dt;
    ctx.fillStyle=hsl(p.hue,95,65,Math.max(0,p.life/1.4).toFixed(2));
    ctx.beginPath();ctx.arc(p.x,p.y,2.2*dpr,0,6.283);ctx.fill();
  });
}

/* ---------- Trail ---------- */
function emitTrail(s,ang,rad,cx,cy,t){
  const n=Math.min(12,Math.ceil(ang*220));
  for(let i=0;i<n;i++){
    const g=GEO[Math.random()*GEO.length|0],o=g.outline[Math.random()*g.outline.length|0],q=rotP(s,o);
    if(q[2]>0.5||q[2]<-0.6)continue;
    const sc=s.camD/(s.camD-q[2]);
    const kick=(90+Math.random()*90)*s.dpr;
    s.TR.push({x:cx+q[0]*rad*sc,y:cy-q[1]*rad*sc,
      vx:q[0]*kick+(Math.random()-.5)*30*s.dpr,vy:-q[1]*kick+(Math.random()-.5)*30*s.dpr,
      life:1,hue:(t*70+Math.random()*60)%360,hv:1300+Math.random()*900,r:(1.5+Math.random()*2.6)*s.dpr});
  }
  if(s.TR.length>500)s.TR.splice(0,s.TR.length-500);
}
function drawTrail(s,dt){
  const ctx=s.ctx;
  ctx.globalCompositeOperation='lighter';
  s.TR=s.TR.filter(p=>p.life>0);
  s.TR.forEach(p=>{
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.life-=dt;p.hue+=p.hv*dt;
    ctx.fillStyle=hsl(p.hue,95,62,(Math.min(1,p.life*2)*.85).toFixed(2));
    ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.1,p.r*1.4*Math.pow(p.life,3)),0,6.283);ctx.fill();
  });
  ctx.globalCompositeOperation='source-over';
}

/* ---------- Draw one sphere ---------- */
function drawSphere(s,t,dt){
  const ctx=s.ctx,dpr=s.dpr,W=s.size*dpr,Hh=s.H*dpr;
  const rad=W*0.42*s.zoom,cx=W/2,cy=Hh/2,thr=1/s.camD+0.01;
  const rimR=rad*s.camD/Math.sqrt(s.camD*s.camD-1),hue=(t*25)%360;
  if(s.fx&&s.trail&&s.cv.width>0){
    if(s.ghost.width!==s.cv.width||s.ghost.height!==s.cv.height){s.ghost.width=s.cv.width;s.ghost.height=s.cv.height}
    else{s.gctx.clearRect(0,0,s.ghost.width,s.ghost.height);s.gctx.drawImage(s.cv,0,0)}
  }
  ctx.clearRect(0,0,W,Hh);
  if(s.fx)drawBackground(ctx,W,Hh,t,dt,dpr);
  const spinAng=spinAmount(s);
  if(s.fx&&s.trail){
    if(spinAng>0.003&&s.ghost.width===s.cv.width){
      ctx.globalAlpha=Math.min(.4,spinAng*9);
      ctx.drawImage(s.ghost,0,0);
      ctx.globalAlpha=1;
      emitTrail(s,spinAng,rad,cx,cy,t);
    }
    drawTrail(s,dt);
  }
  if(s.fx){
    ctx.save();ctx.translate(cx,cy+rimR*1.02);ctx.scale(1,.18);
    const sg=ctx.createRadialGradient(0,0,0,0,0,rimR*.9);
    sg.addColorStop(0,'rgba(0,0,0,.55)');sg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,rimR*.9,0,6.283);ctx.fill();
    ctx.restore();
    const hg=ctx.createRadialGradient(cx,cy,rimR*.8,cx,cy,rimR*1.45);
    hg.addColorStop(0,hsl(hue,95,60,.45));hg.addColorStop(1,hsl(hue,95,60,0));
    ctx.fillStyle=hg;ctx.beginPath();ctx.arc(cx,cy,rimR*1.45,0,6.283);ctx.fill();
  }
  const core=ctx.createRadialGradient(cx-rimR*.3,cy-rimR*.35,rimR*.1,cx,cy,rimR);
  core.addColorStop(0,'#1b2750');core.addColorStop(1,'#050816');
  ctx.fillStyle=core;ctx.beginPath();ctx.arc(cx,cy,rimR*.985,0,6.283);ctx.fill();

  s.proj=GEO.map((tl,i)=>{
    const c=rotP(s,tl.center);
    return {i,n:c,z:c[2],front:c[2]>thr,sc:s.camD/(s.camD-c[2]),
      pts:tl.outline.map(p=>{const q=rotP(s,p),k=s.camD/(s.camD-q[2]);return [cx+q[0]*rad*k,cy-q[1]*rad*k]})};
  }).sort((a,b)=>a.z-b.z);

  const inChain=new Set(s.chain),tail=s.chain[s.chain.length-1];
  const hintOn=Date.now()<s.hintUntil;
  s.proj.forEach(p=>{
    const tl=s.tiles[p.i],g=GEO[p.i],front=p.front;
    ctx.globalAlpha=front?1:.14;
    ctx.beginPath();
    p.pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));
    ctx.closePath();
    const sel=inChain.has(p.i);
    const next=front&&s.chain.length&&s.chain.length<MAX_CHAIN&&!sel&&GEO[tail].nb.includes(p.i);
    ctx.fillStyle=sel?'#f8fafc':tl.tier[1];
    ctx.fill();
    if(front){
      const diff=Math.max(0,dot(p.n,LIGHT));
      ctx.fillStyle='rgba(0,0,0,'+(0.5*(1-diff)).toFixed(3)+')';
      ctx.fill();
      if(s.fx){
        const sp=Math.pow(Math.max(0,dot(p.n,HALF)),26);
        if(sp>.02){ctx.fillStyle='rgba(255,255,255,'+(sp*.55).toFixed(3)+')';ctx.fill()}
      }
    }
    ctx.lineJoin='round';
    ctx.lineWidth=(sel||next?3.5:g.pent?3:1.8)*dpr;
    ctx.strokeStyle=sel?'#ffd000':next?'#ffffff':g.pent?'#ffd000':'#060913';
    if(front&&s.fx&&(g.pent||sel)){ctx.shadowColor='#ffd000';ctx.shadowBlur=(sel?14:6+3*Math.sin(t*2+p.i))*dpr}
    ctx.stroke();
    ctx.shadowBlur=0;
    if(hintOn&&p.i===s.hintTile){
      ctx.globalAlpha=1;
      ctx.lineWidth=(5+2*Math.sin(Date.now()/120))*dpr;
      ctx.strokeStyle='#00ffa8';
      ctx.shadowColor='#00ffa8';
      ctx.shadowBlur=18*dpr;
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.globalAlpha=front?1:.14;
    }
    if(front){
      const px=p.pts.reduce((a,q)=>a+q[0],0)/p.pts.length;
      const py=p.pts.reduce((a,q)=>a+q[1],0)/p.pts.length;
      const fs=rad*.15*p.sc*(.5+.5*Math.max(0,p.z))*(SIZEK[g.sides]||.8);
      ctx.fillStyle=sel?'#060913':'#fff';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='900 '+fs+'px system-ui';
      ctx.fillText(tl.letter,px,py-fs*.1);
      ctx.font='700 '+(fs*.4)+'px system-ui';
      ctx.fillText(String(tl.pts*tl.tier[2]),px,py+fs*.62);
      if(sel){
        const n=s.chain.indexOf(p.i)+1;
        ctx.fillStyle='#060913';
        ctx.font='900 '+(fs*.38)+'px system-ui';
        ctx.fillText(String(n),px-fs*.55,py-fs*.55);
      }
    }
  });
  ctx.globalAlpha=1;
  if(s.fx){
    const rg=ctx.createRadialGradient(cx,cy,rimR*.8,cx,cy,rimR*1.02);
    rg.addColorStop(0,'rgba(255,255,255,0)');
    rg.addColorStop(1,hsl(hue,95,70,.35));
    ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,rimR*1.02,0,6.283);ctx.fill();
    const lx=cx+LIGHT[0]*rimR*.8,ly=cy-LIGHT[1]*rimR*.8;
    const sh=ctx.createRadialGradient(lx,ly,0,lx,ly,rimR*.7);
    sh.addColorStop(0,'rgba(255,255,255,.2)');sh.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=sh;ctx.beginPath();ctx.arc(cx,cy,rimR,0,6.283);ctx.fill();
    if(s.down||Date.now()<lightHold){
      const gl=ctx.createRadialGradient(lx,ly,0,lx,ly,rimR*.12);
      gl.addColorStop(0,'rgba(255,255,255,.9)');gl.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=gl;ctx.beginPath();ctx.arc(lx,ly,rimR*.12,0,6.283);ctx.fill();
    }
  }
}

function hitTest(s,x,y){
  for(let k=s.proj.length-1;k>=0;k--){
    const p=s.proj[k];
    if(!p.front)break;
    const q=p.pts;
    let inside=false;
    for(let a=0,b=q.length-1;a<q.length;b=a++){
      if((q[a][1]>y)!==(q[b][1]>y)&&x<(q[b][0]-q[a][0])*(y-q[a][1])/(q[b][1]-q[a][1])+q[a][0])inside=!inside;
    }
    if(inside)return p.i;
  }
  return -1;
}

/* ---------- Pointer input, per sphere ---------- */
function bindInput(s){
  const cv=s.cv;
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*s.dpr,(e.clientY-r.top)*s.dpr]};
  cv.onpointerdown=e=>{
    activeSphere=s.i;
    try{if(cv.setPointerCapture)cv.setPointerCapture(e.pointerId)}catch(_){}
    s.down=true;s.moved=0;s.vel=[0,0];s.followIdx=-1;
    s.last=[e.clientX,e.clientY];
    s.startPt=pos(e);
    aimLight(s,s.startPt[0],s.startPt[1]);
  };
  cv.onpointermove=e=>{
    if(!s.down)return;
    const pp=pos(e);
    aimLight(s,pp[0],pp[1]);
    const dxp=e.clientX-s.last[0],dyp=e.clientY-s.last[1];
    s.moved+=Math.abs(dxp)+Math.abs(dyp);
    if(s.moved>10){
      const k=1/(s.size*0.42*s.zoom),dx=dxp*k,dy=dyp*k;
      spin(s,dx,dy);s.vel=[dx,dy];
    }
    s.last=[e.clientX,e.clientY];
  };
  cv.onpointerup=()=>{
    if(!s.down)return;
    s.down=false;
    if(s.moved<=10&&s.startPt){
      try{
        const h=hitTest(s,s.startPt[0],s.startPt[1]);
        if(h>=0)tapTile(s,h);
      }catch(err){say('Tap failed: '+err.message)}
    }
  };
  cv.onpointercancel=()=>{s.down=false};
}

/* ---------- Animation loop ---------- */
let lastT=performance.now()/1000;
function loop(){
  const t=performance.now()/1000,dt=Math.min(.05,t-lastT);
  lastT=t;
  stepLight();
  const onGame=!$('screen2').classList.contains('hidden');
  spheres.forEach(s=>{
    if(!s.down&&(Math.abs(s.vel[0])>1e-4||Math.abs(s.vel[1])>1e-4)){
      spin(s,s.vel[0],s.vel[1]);
      s.vel=s.vel.map(v=>v*.95);
    }else if(!s.down&&(!M||!M.live)){
      spin(s,.003,0);
    }
    followStep(s);
    if(onGame)drawSphere(s,t,dt);
  });
  requestAnimationFrame(loop);
}
