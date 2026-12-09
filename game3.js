let proj=[];
function draw(){
  const t=performance.now()/1000,dt=Math.min(.05,t-lastT);lastT=t;
  stepLight();
  const W=size*dpr,Hh=H*dpr,rad=W*0.42*zoom,cx=W/2,cy=Hh/2,thr=1/camD+0.01;
  const rimR=rad*camD/Math.sqrt(camD*camD-1),hue=(t*25)%360;
  if(fx&&trail&&cv.width>0){
    if(ghost.width!==cv.width||ghost.height!==cv.height){ghost.width=cv.width;ghost.height=cv.height}
    else{gctx.clearRect(0,0,ghost.width,ghost.height);gctx.drawImage(cv,0,0)}
  }
  ctx.clearRect(0,0,W,Hh);
  if(fx)drawBackground(t,dt,W,Hh);
  const spinAng=spinAmount();
  if(fx&&trail){
    if(spinAng>0.003&&ghost.width===cv.width){
      ctx.globalAlpha=Math.min(.4,spinAng*9);ctx.drawImage(ghost,0,0);ctx.globalAlpha=1;
      emitTrail(spinAng,rad,cx,cy,t);
    }
    drawTrail(dt);
  }
  if(fx){
    ctx.save();ctx.translate(cx,cy+rimR*1.02);ctx.scale(1,.18);
    const sg=ctx.createRadialGradient(0,0,0,0,0,rimR*.9);
    sg.addColorStop(0,'rgba(0,0,0,.55)');sg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,rimR*.9,0,6.283);ctx.fill();ctx.restore();
    const hg=ctx.createRadialGradient(cx,cy,rimR*.8,cx,cy,rimR*1.45);
    hg.addColorStop(0,hsl(hue,95,60,.45));hg.addColorStop(1,hsl(hue,95,60,0));
    ctx.fillStyle=hg;ctx.beginPath();ctx.arc(cx,cy,rimR*1.45,0,6.283);ctx.fill();
  }
  const core=ctx.createRadialGradient(cx-rimR*.3,cy-rimR*.35,rimR*.1,cx,cy,rimR);
  core.addColorStop(0,'#1b2750');core.addColorStop(1,'#050816');
  ctx.fillStyle=core;ctx.beginPath();ctx.arc(cx,cy,rimR*.985,0,6.283);ctx.fill();

  proj=GEO.map((tl,i)=>{
    const c=rotP(tl.center);
    return{i,n:c,z:c[2],front:c[2]>thr,sc:camD/(camD-c[2]),
      pts:tl.outline.map(p=>{const q=rotP(p),s=camD/(camD-q[2]);return[cx+q[0]*rad*s,cy-q[1]*rad*s]})};
  }).sort((a,b)=>a.z-b.z);
  const inChain=new Set(chain),tail=chain[chain.length-1],hintOn=Date.now()<hintUntil;
  proj.forEach(p=>{
    const tl=tiles[p.i],g=GEO[p.i],front=p.front;
    ctx.globalAlpha=front?1:.14;
    ctx.beginPath();p.pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();
    const sel=inChain.has(p.i),next=front&&chain.length&&chain.length<MAX_CHAIN&&!sel&&GEO[tail].nb.includes(p.i);
    ctx.fillStyle=sel?'#f8fafc':tl.tier[1];ctx.fill();
    if(front){
      const diff=Math.max(0,dot(p.n,LIGHT));
      ctx.fillStyle=`rgba(0,0,0,${(0.5*(1-diff)).toFixed(3)})`;ctx.fill();
      if(fx){
        const sp=Math.pow(Math.max(0,dot(p.n,HALF)),26);
        if(sp>.02){ctx.fillStyle=`rgba(255,255,255,${(sp*.55).toFixed(3)})`;ctx.fill()}
      }
    }
    ctx.lineJoin='round';
    ctx.lineWidth=(sel||next?3.5:g.pent?3:1.8)*dpr;
    ctx.strokeStyle=sel?'#ffd000':next?'#ffffff':g.pent?'#ffd000':'#060913';
    if(front&&fx&&(g.pent||sel)){ctx.shadowColor='#ffd000';ctx.shadowBlur=(sel?14:6+3*Math.sin(t*2+p.i))*dpr}
    ctx.stroke();ctx.shadowBlur=0;
    if(hintOn&&p.i===hintTile){
      ctx.globalAlpha=1;ctx.lineWidth=(5+2*Math.sin(Date.now()/120))*dpr;
      ctx.strokeStyle='#00ffa8';ctx.shadowColor='#00ffa8';ctx.shadowBlur=18*dpr;ctx.stroke();ctx.shadowBlur=0;
      ctx.globalAlpha=front?1:.14;
    }
    if(front){
      const cxp=p.pts.reduce((s,q)=>s+q[0],0)/p.pts.length,cyp=p.pts.reduce((s,q)=>s+q[1],0)/p.pts.length;
      const fs=rad*.15*p.sc*(.5+.5*Math.max(0,p.z))*(SIZEK[g.sides]||.8);
      ctx.fillStyle=sel?'#060913':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=`900 ${fs}px system-ui`;ctx.fillText(tl.letter,cxp,cyp-fs*.1);
      ctx.font=`700 ${fs*.4}px system-ui`;ctx.fillText(tl.pts*tl.tier[2],cxp,cyp+fs*.62);
      if(sel){const n=chain.indexOf(p.i)+1;ctx.fillStyle='#060913';ctx.font=`900 ${fs*.38}px system-ui`;ctx.fillText(n,cxp-fs*.55,cyp-fs*.55)}
    }
  });
  ctx.globalAlpha=1;
  if(fx){
    const rg=ctx.createRadialGradient(cx,cy,rimR*.8,cx,cy,rimR*1.02);
    rg.addColorStop(0,'rgba(255,255,255,0)');rg.addColorStop(1,hsl(hue,95,70,.35));
    ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,rimR*1.02,0,6.283);ctx.fill();
    const lx=cx+LIGHT[0]*rimR*.8,ly=cy-LIGHT[1]*rimR*.8;
    const sh=ctx.createRadialGradient(lx,ly,0,lx,ly,rimR*.7);
    sh.addColorStop(0,'rgba(255,255,255,.2)');sh.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=sh;ctx.beginPath();ctx.arc(cx,cy,rimR,0,6.283);ctx.fill();
    if(down||Date.now()<lightHold){
      const gl=ctx.createRadialGradient(lx,ly,0,lx,ly,rimR*.12);
      gl.addColorStop(0,'rgba(255,255,255,.9)');gl.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=gl;ctx.beginPath();ctx.arc(lx,ly,rimR*.12,0,6.283);ctx.fill();
    }
  }
}
function hit(x,y){
  for(let k=proj.length-1;k>=0;k--){
    const p=proj[k];if(!p.front)break;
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
  followStep();
  if(!$('screen2').classList.contains('hidden'))draw();
  requestAnimationFrame(loop);
}
function updatePreview(){
  const w=chain.map(i=>tiles[i].letter).join(''),mine=myItems();
  $('word').textContent=w||'---';
  $('hint').textContent=!w?'Drag to spin. Tap touching letters in order (up to 10).':
    w.length<3?`Need ${3-w.length} more letter(s)`:
    mine&&mine.has(w)?'★ Item for YOUR resolution! Tap last letter or Submit':
    VALID.has(w)?(run.words.some(x=>x.word===w)?'Already found':'✓ Valid word. Tap last letter or Submit'):'Not on the word list yet';
}
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr]}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down=true;moved=0;vel=[0,0];followIdx=-1;last=[e.clientX,e.clientY];startPt=pos(e);aimLight(startPt[0],startPt[1])};
cv.onpointermove=e=>{
  if(!down)return;
  const pp=pos(e);aimLight(pp[0],pp[1]);
  const dxp=e.clientX-last[0],dyp=e.clientY-last[1];
  moved+=Math.abs(dxp)+Math.abs(dyp);
  if(moved>10){const k=1/(size*0.42*zoom),dx=dxp*k,dy=dyp*k;spin(dx,dy);vel=[dx,dy]}
  last=[e.clientX,e.clientY];
};
cv.onpointerup=e=>{
  if(!down)return;down=false;
  if(moved<=10){const h=hit(startPt[0],startPt[1]);if(h>=0)tap(h)}
};
cv.onpointercancel=()=>{down=false};

function tap(i){
  if(!S.active){say('Start a run to play.');return}
  const tail=chain[chain.length-1];
  if(chain.length&&i===tail){chain.length>=3?submit():chain.pop()}
  else if(chain.length>1&&i===chain[chain.length-2])chain.pop();
  else if(chain.includes(i))chain=[i];
  else if(chain.length&&chain.length<MAX_CHAIN&&GEO[tail].nb.includes(i))chain.push(i);
  else chain=[i];
  if(follow&&chain.length)followIdx=chain[chain.length-1];
  updatePreview();
}
function submit(){
  if(!S.active)return say('Start a run to play.');
  if(chain.length<3)return say('Pick at least 3 touching letters.');
  const c=chain;chain=[];followIdx=-1;updatePreview();commit(c);
}
function commit(c){
  const p=S.players[S.active];if(!p||p.turns>=PER_NICK||S.pool>=MAX_POOL)return;
  const word=c.map(i=>tiles[i].letter).join('');
  if(!VALID.has(word)){say(`"${word}" isn't on the word list. Try again — no turn used.`);return}
  if(run.words.some(w=>w.word===word)){say(`You already found ${word}. Try a different word — no turn used.`);return}
  const mine=myItems(),isMine=!!(mine&&mine.has(word));
  let pts=c.reduce((s,i)=>s+tiles[i].pts*tiles[i].tier[2],0);
  pts+=isMine?6:3;
  if(c.length>=9)pts+=10;else if(c.length>=7)pts+=6;else if(c.length>=5)pts+=3;
  if(c.every(i=>tiles[i].tier[0]===tiles[c[0]].tier[0]))pts+=3;
  const pents=c.filter(i=>GEO[i].pent).length;pts+=pents*2;
  c.forEach(i=>tiles[i]=newTile(GEO[i]));
  plantWords(1);
  hintUntil=0;
  p.turns++;p.words++;p.score+=pts;if(isMine)p.ny++;S.pool++;
  run.score=p.score;run.words.unshift({word,pts,isNY:isMine});
  say(`${word} +${pts}!${isMine?' (your resolution!)':''}${pents?` (${pents} pentagon bonus)`:''}`);
  if(p.turns>=PER_NICK){save();setTimeout(advance,1200)}else save();
  render();
}
$('endBtn').onclick=()=>{if(S.active)advance()};
$('clearBtn').onclick=()=>{chain=[];followIdx=-1;updatePreview()};
$('submitBtn').onclick=()=>submit();

/* ---------- Render (replaced by board.js) ---------- */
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
else if(S.active)plantWords(4);
buildSparkles();buildPicker();render();tickClock();loop();
show(1);
