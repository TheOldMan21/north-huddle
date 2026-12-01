/* ===================== North Huddle: home page flow (Nov 2026 redesign, single column) =====================
   Runs after every other home-page module and rearranges what they drew:
   1. record + next game read as one block at the top, with "Make your pick" and "Where to watch"
   2. guests get one "Join the huddle" card instead of separate sign-in buttons (picks card hidden for guests)
   3. the AI recap folds into the last-game card: two sentences + Full recap / Box score / Flags
   4. the site alert is a calm card with a label
   5. the top story gets a big photo; on wide screens stories sit three across
   6. Field Goal Challenge and Kirko Chainz become two tiles under a "Play" heading */
const HF={busy:false, recap:null};
const hfSent=t=>{ const m=String(t||"").match(/[^.!?]+[.!?]+(\s|$)/g)||[String(t||"")]; let out=""; for(const x of m){ if(out&&(out+x).length>170) break; out+=x; } return out.trim(); };
function hfApply(){
  const home=$("v-home"), grid=home?.querySelector(".home-grid"); if(!grid||HF.busy) return; HF.busy=true;
  try{
    const hero=grid.querySelector(".hero"); if(hero) hero.classList.add("hf-hero");
    const cards=[...grid.querySelectorAll(".sb-row .game-card")];
    const next=cards.find(c=>/next game/i.test(c.querySelector(".gc-head .label")?.textContent||""));
    const last=cards.find(c=>/last game/i.test(c.querySelector(".gc-head .label")?.textContent||""));
    const row=grid.querySelector(".sb-row");
    // 1. next game joins the record block
    if(next&&hero){
      next.classList.add("hf-next"); hero.classList.add("hf-joined");
      // one card: the record and the next game live inside the same box
      let combo=hero.closest(".hf-combo");
      if(!combo){ combo=document.createElement("section"); combo.className="hf-combo"; hero.insertAdjacentElement("beforebegin",combo); combo.appendChild(hero); }
      if(next.parentElement!==combo) combo.appendChild(next);
      if(!next.querySelector(".hf-acts")){
        const w=next.querySelector("[data-watch]");
        next.insertAdjacentHTML("beforeend",`<div class="hf-acts"><button class="hf-btn hf-gold" data-hfpick="1">Make your pick</button>${w?`<button class="hf-btn hf-ghost" data-watch="${esc(w.dataset.watch||"")}" data-wlabel="${esc(w.dataset.wlabel||"")}">Where to watch</button>`:""}<button class="hf-calbtn" data-cal="1">Add to calendar</button></div>`);
      }
    } else if(hero) hero.classList.remove("hf-joined");
    // 3. last game + recap
    if(last){
      last.classList.add("hf-last");
      if(row&&last.parentElement===row) row.insertAdjacentElement("beforebegin",last);
      const rc=grid.querySelector("#rcpCard");
      if(rc){
        const ps=[...rc.querySelectorAll(".rcp-p")].map(p=>p.textContent.trim()), id=rc.querySelector("[data-sbgame]")?.dataset.sbgame||"";
        HF.recap={title:rc.querySelector(".t1")?.textContent||"Game recap", label:rc.querySelector(".label")?.textContent.trim()||"", ps, id};
        rc.classList.add("hf-gone");
      }
      // only use a recap that belongs to the team being shown (switching teams must not keep the old game)
      const lastG=[...(S.games||[])].filter(g=>g.status==="final"&&g.espnId).sort((a,b)=>b.week-a.week)[0];
      const want=String(lastG?.espnId||(typeof lastFinalId==="function"?lastFinalId()?.id:"")||"");
      if(HF.recap&&want&&String(HF.recap.id)!==want) HF.recap=null;
      if(HF.cur!==CUR){ HF.cur=CUR; if(!rc) HF.recap=null; }
      const id=HF.recap?.id||want||"";
      const sumNow=HF.recap?.ps?.length?hfSent(HF.recap.ps[0]):"", sumEl=last.querySelector(".hf-sum"); if(sumEl&&sumEl.textContent!==sumNow) sumEl.remove();
      if(!last.querySelector(".hf-sum")&&HF.recap?.ps?.length) last.querySelector(".statline")?.insertAdjacentHTML("beforebegin",`<p class="hf-sum">${esc(hfSent(HF.recap.ps[0]))}</p>`);
      const sig=(HF.recap?.ps?.length?"r":"")+id, acts=last.querySelector(".hf-acts");
      if(acts&&acts.dataset.sig!==sig) acts.remove();
      if(sig&&!last.querySelector(".hf-acts")) last.insertAdjacentHTML("beforeend",`<div class="hf-acts hf-small" data-sig="${esc(sig)}">${HF.recap?.ps?.length?`<button class="tbtn" data-hfrecap="1">Full recap</button>`:""}${id?`<button class="tbtn" data-sbgame="${esc(id)}">Box score</button><button class="tbtn" data-sbgame="${esc(id)}" data-flagsgo="1">Flags</button>`:""}</div>`);
    }
    if(row&&!row.querySelector(".game-card")) row.classList.add("hf-gone"); else row?.classList.remove("hf-gone");
    // 2. one join card for guests
    const guest=!(ACC.id&&ACC.db);
    grid.querySelector("#predCard")?.classList.remove("hf-gone");   // guests pick on their phone (src/qol.js)
    let join=grid.querySelector(".hf-join");
    if(guest&&ACC.ready!==false){
      if(!join){ grid.querySelector(".col-main")?.insertAdjacentHTML("afterbegin",`<section class="card hf-join"><div class="hf-jt">Join the huddle — it's free</div><p class="t2">One free account puts your picks on the season leaderboard and unlocks pick'em and fantasy leagues with friends.</p><div class="hf-jr"><button class="hf-btn hf-grad" data-acct="1">Create free account</button><button class="hf-link" data-acct="1">Sign in</button></div></section>`); }
    } else join?.remove();
    // 4. alert label
    const al=grid.querySelector(".alert");
    if(al&&!al.querySelector(".hf-tag")){ const inj=/injur|hamstring|ankle|knee|concussion|questionable|doubtful|\bout\b|\bIR\b/i.test(al.textContent); al.insertAdjacentHTML("afterbegin",`<span class="hf-tag">${inj?"INJURY":"HEADS UP"}</span>`); }
    // 5. lead story
    const list=grid.querySelector(".sec-head + .list")||[...grid.querySelectorAll(".list")].find(l=>l.querySelector(".news-item"));
    if(list){ list.classList.add("hf-news"); const first=list.querySelector(".news-item"); list.querySelectorAll(".hf-lead").forEach(x=>{ if(x!==first) x.classList.remove("hf-lead"); }); first?.classList.add("hf-lead"); }
    // 6. play tiles
    const fg=grid.querySelector(".fg-card:not(.cg-card)"), cg=grid.querySelector(".cg-card");
    if(fg||cg){
      let play=grid.querySelector(".hf-play");
      if(!play){ grid.querySelector(".col-side")?.insertAdjacentHTML("beforeend",`<section class="hf-play"><h2>Play</h2><div class="hf-tiles"></div></section>`); play=grid.querySelector(".hf-play"); }
      const tiles=play?.querySelector(".hf-tiles");
      if(tiles){ [fg,cg].forEach(c=>{ if(c&&c.parentElement!==tiles){ c.classList.add("hf-tile"); tiles.appendChild(c); } }); }
    }
    hfStage(next); hfLm(); hfZap(); hfRec();
  }catch(e){ console.warn("homeflow",e); }
  HF.busy=false;
}

// linemen: one gray model (img/field/lineman-u.webp, shading only) tinted to the team color, then the fixed parts
// (skin, wristbands, cleats, face mask: lineman-f.webp) laid on top; cached per team
var LM=window.LM||{src:null, out:{}, url:{}, ver:"v4"};
// the finished picture per team is kept in memory and on the device, so redraws and later visits show it instantly (no fade-in flash)
function lmKey(ab){ const T=TEAM[ab]||[]; return "nh_lm_v4_"+ab+"_"+T.slice(0,3).join("").replace(/#/g,""); }
function lmCached(ab){ if(!LM){ try{ return localStorage.getItem(lmKey(ab)); }catch(e){ return null; } } if(LM.url[ab]) return LM.url[ab]; try{ const u=localStorage.getItem(lmKey(ab)); if(u){ LM.url[ab]=u; return u; } }catch(e){} return null; }
function lmBase(){ return LM.src||(LM.src=Promise.all(["/img/field/lineman-u.webp?v=2","/img/field/lineman-a.webp?v=3","/img/field/lineman-f.webp?v=4"].map(u=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=u; })))); }
// paint a gray shading layer in one color, keeping its light and shadow
function lmTint(img,c,W,H){
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d",{willReadFrequently:true});
  g.drawImage(img,0,0,W,H); const d=g.getImageData(0,0,W,H), p=d.data;
  for(let i=0;i<p.length;i+=4){ if(!p[i+3]) continue; const t=p[i]/255, s=.22+.78*Math.pow(Math.min(1,t*1.25),1.3), hl=Math.pow(Math.max(0,(t-.78)/.22),2)*.45;
    for(let k=0;k<3;k++){ const b=c[k]*s; p[i+k]=b+(255-b)*hl; } }
  g.putImageData(d,0,0); return cv;
}
function lmTeam(ab){
  return LM.out[ab]||(LM.out[ab]=lmBase().then(([u,acc,f])=>{
    const W=u.naturalWidth,H=u.naturalHeight, T=TEAM[ab]||["#666","#ccc","#fff"], c1=hex2rgb(T[0]);
    // stripes in the secondary color; if it is too close to the main color, use the third one (or white)
    const dist=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]);
    let c2=hex2rgb(T[1]||"#fff"); if(dist(c1,c2)<70){ const c3=hex2rgb(T[2]||"#fff"); c2=dist(c1,c3)>=70?c3:[245,245,245]; }
    const cv=lmTint(u,c1,W,H), g=cv.getContext("2d");
    g.drawImage(lmTint(acc,c2,W,H),0,0); g.drawImage(f,0,0,W,H);
    const url=cv.toDataURL("image/webp",.85); LM.url[ab]=url;
    try{ Object.keys(localStorage).filter(k=>k.startsWith("nh_lm_")&&k.split("_")[3]===ab&&k!==lmKey(ab)).forEach(k=>localStorage.removeItem(k)); localStorage.setItem(lmKey(ab),url); }catch(e){}
    return url;
  }).catch(()=>null));
}
function hfLm(){ document.querySelectorAll("img.fo-lm[data-lmab]").forEach(el=>{ const ab=el.dataset.lmab; if(el.dataset.done===ab) return; el.dataset.done=ab; const c=lmCached(ab); if(c){ el.src=c; el.classList.add("in"); return; } lmTeam(ab).then(u=>{ if(u&&el.dataset.lmab===ab){ el.src=u; el.classList.add("in"); } }); }); }
// electricity between the two badges: a few crackling arcs with little branches, each side glowing in its team's
// color and white-hot in the middle, redrawn ~16 times a second while on screen (one still frame with reduced motion)
const ZAP={el:null, t:0, raf:0, vis:true, io:null, sp:{}, last:0};
function zapCol(h){ let c=hex2rgb(h||"#888"); const mx=Math.max(...c)||1, l=(c[0]*.3+c[1]*.59+c[2]*.11)/255;
  if(mx<200&&mx>40){ const f=Math.min(2.2,220/mx); c=c.map(v=>v*f); }   // push dark team colors up to full brightness, keeping the hue
  const k=mx<=40?.45:l<.25?.12:0; return c.map(v=>Math.round(Math.min(255,v+(255-v)*k))); }
// how likely each side is to win: ESPN's Matchup Predictor for this game when it's out, otherwise worked out from the two records
function foChance(la,ra){
  const g=Object.values((typeof PRD!=="undefined"&&PRD.data?.games)||{}).find(x=>[x.home,x.away].includes(la)&&[x.home,x.away].includes(ra));
  if(g){ const l=g.home===la?g.homePct:g.awayPct; return {l:l/100, r:1-l/100, src:"ESPN"}; }
  const pct=ab=>{ const t=document.querySelector(`.hf-next .fo-rec[data-forec="${ab}"]`)?.textContent||"", m=t.match(/(\d+)-(\d+)(?:-(\d+))?/); if(!m) return null; const w=+m[1],l=+m[2],ti=+(m[3]||0), n=w+l+ti; return n?(w+ti/2)/n:null; };
  let a=pct(la), b=pct(ra); if(a==null||b==null) return {l:.5,r:.5,src:""};
  a=Math.min(.95,Math.max(.05,a)); b=Math.min(.95,Math.max(.05,b));
  const l=a*(1-b)/(a*(1-b)+b*(1-a)); return {l, r:1-l, src:"records"};
}
// little lightning bolts crackling off each badge — more, longer and brighter for the team more likely to win
// soft round glows are drawn once into a small picture and reused (building gradients every frame is slow)
function glowSprite(c,r,stops){
  const key=c.join(",")+"|"+r+"|"+stops; ZAP.gl=ZAP.gl||{}; if(ZAP.gl[key]) return ZAP.gl[key];
  const cv=document.createElement("canvas"); cv.width=cv.height=Math.ceil(r*2); const g=cv.getContext("2d"), rg=g.createRadialGradient(r,r,0,r,r,r);
  stops.split(";").forEach(s=>{ const [o,k,a]=s.split(",").map(Number); rg.addColorStop(o,`rgba(${c.map(v=>Math.round(v+(255-v)*k)).join(",")},${a})`); });
  g.fillStyle=rg; g.fillRect(0,0,r*2,r*2); return ZAP.gl[key]=cv;
}
function foBoltPts(x,y,ang,len){
  const pts=[[x,y]], n=5+Math.floor(Math.random()*3); let px=x, py=y;
  for(let i=1;i<=n;i++){ const d=len/n, a=ang+(Math.random()-.5)*1.1; px+=Math.cos(a)*d; py+=Math.sin(a)*d; pts.push([px,py]); }
  return pts;
}
function foSparks(g,cx,cy,rad,c,ch,dt,key){
  const P=ZAP.sp[key]||(ZAP.sp[key]=[]), k=Math.max(0,Math.min(1,(ch-.1)/.75));
  let n=(0.8+4.5*k*k)*dt*16; while(n>0){ if(Math.random()<n){ const ang=Math.random()*Math.PI*2, len=10+28*k+Math.random()*(6+12*k), sx=cx+Math.cos(ang)*rad, sy=cy+Math.sin(ang)*rad;
      const pts=foBoltPts(sx,sy,ang,len), forks=[]; const nf=Math.random()<.35+.5*k?1+(Math.random()<k?1:0):0;
      for(let f=0;f<nf;f++){ const at=pts[2+Math.floor(Math.random()*(pts.length-3))]; forks.push(foBoltPts(at[0],at[1],ang+(Math.random()<.5?-1:1)*(.5+Math.random()*.6),len*(.3+Math.random()*.3))); }
      P.push({pts, forks, life:0, max:.08+.14*k+Math.random()*.1}); } n-=1; }
  const lite=x=>`rgba(${c.map(v=>Math.round(v+(255-v)*x)).join(",")},`;
  const hr=Math.round(rad+6+14*k), hs=glowSprite(c,hr,`0,.2,0;${(rad*.8/hr).toFixed(2)},.2,${(.25+.45*k).toFixed(2)};1,0,0`); g.drawImage(hs,cx-hr,cy-hr);
  const path=pts=>{ g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) g.lineTo(pts[i][0],pts[i][1]); };
  g.lineJoin="miter"; g.lineCap="round";
  for(let i=P.length-1;i>=0;i--){ const s=P[i]; s.life+=dt; if(s.life>=s.max){ P.splice(i,1); continue; }
    const f=(1-s.life/s.max)*(Math.random()<.2?.45:1);   // flicker
    [s.pts,...s.forks].forEach((pts,j)=>{ const w=j?.6:1;
      path(pts); g.strokeStyle=lite(0)+(.16*f)+")"; g.lineWidth=(6+4*k)*w; g.stroke();
      g.lineWidth=(2.6+2.2*k)*w; g.strokeStyle=lite(.1)+(.6*f)+")"; g.stroke();
      g.lineWidth=(1+.5*k)*w; g.strokeStyle=`rgba(255,255,255,${.95*f})`; g.stroke(); }); }
}
function zapPath(ax,bx,y,amp){
  // midpoint displacement: big gentle swings with fine jagged detail, pinned at both badges
  let pts=[[ax,y],[bx,y]], d=amp;
  for(let lv=0;lv<6;lv++){ const nx=[pts[0]]; for(let i=1;i<pts.length;i++){ const p=pts[i-1], q=pts[i]; nx.push([(p[0]+q[0])/2+(Math.random()-.5)*d*.35,(p[1]+q[1])/2+(Math.random()-.5)*d]); nx.push(q); } pts=nx; d*=lv<1?.62:.5; }
  return pts;
}
function zapDraw(){
  const cv=ZAP.el, fo=cv?.parentElement; if(!cv||!fo?.isConnected) return false;
  const now0=performance.now();
  if(!ZAP.geo||ZAP.geo.cv!==cv||now0-ZAP.geo.at>2000){   // measure the layout once in a while, never every frame
    const bs=fo.querySelectorAll(".fo-side .tb"); if(bs.length<2) return true;
    const W=cv.clientWidth, H=cv.clientHeight; if(!W) return true;
    const r0=cv.getBoundingClientRect(), a0=bs[0].getBoundingClientRect(), b0=bs[1].getBoundingClientRect(), vr=fo.querySelector(".fo-vs")?.getBoundingClientRect(), st=getComputedStyle(fo);
    const rel=r=>({left:r.left-r0.left, right:r.right-r0.left, top:r.top-r0.top, width:r.width, height:r.height});
    ZAP.geo={cv, at:now0, W, H, a:rel(a0), b:rel(b0), vx:vr?vr.left+vr.width/2-r0.left:0, L:zapCol(st.getPropertyValue("--fl").trim()), R:zapCol(st.getPropertyValue("--fr").trim())};
  }
  const G=ZAP.geo, W=G.W, H=G.H, dpr=Math.min(1.25,devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
  const g=cv.getContext("2d"); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
  const a=G.a, b=G.b, r0={left:0,top:0};
  const y=a.top+a.height/2, ax=a.right-6, bx=b.left+6; if(bx-ax<20) return true;
  const L=G.L, R=G.R;
  const rgb=(c,al)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${al})`, lite=(c,k)=>c.map(v=>v+(255-v)*k);
  const grad=(al,core)=>{ const gr=g.createLinearGradient(ax,0,bx,0); gr.addColorStop(0,rgb(lite(L,core),al)); gr.addColorStop(.45,rgb(lite(L,core),al)); gr.addColorStop(.5,rgb(lite(L.map((v,i)=>(v+R[i])/2),core+.35),al)); gr.addColorStop(.55,rgb(lite(R,core),al)); gr.addColorStop(1,rgb(lite(R,core),al)); return gr; };
  g.globalCompositeOperation="lighter"; g.lineJoin="round"; g.lineCap="round";
  const line=(pts,w,s,blur,sc)=>{ g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) g.lineTo(pts[i][0],pts[i][1]);
    if(blur){ g.strokeStyle=sc; g.globalAlpha=.10; g.lineWidth=w+blur*1.1; g.stroke(); g.globalAlpha=.18; g.lineWidth=w+blur*.5; g.stroke(); g.globalAlpha=1; }   // cheap glow (no shadowBlur)
    g.lineWidth=w; g.strokeStyle=s; g.stroke(); };
  const span=bx-ax, vx=G.vx, amp=Math.min(H*.42,span*(vx?.28:.22));
  // soft beam behind everything
  line([[ax,y],[bx,y]],16,grad(.16,0),20,rgb(L,.8));
  for(let k=0;k<4;k++){
    const main=k===0, aa=amp*(main?.55:.75+Math.random()*.35), pts=vx?zapPath(ax,vx,y,aa).concat(zapPath(vx,bx,y,aa).slice(1)):zapPath(ax,bx,y,aa);
    line(pts,main?7:4,grad(main?.5:.3,0),main?18:12,rgb(k%2?R:L,1));
    line(pts,main?2.6:1.4,grad(main?.95:.7,.12));
    if(main) line(pts,.8,"rgba(255,255,255,.7)");
    for(let j=0;j<(main?4:2);j++){
      const i0=8+Math.floor(Math.random()*(pts.length-16)), p=pts[i0], dir=Math.random()<.5?-1:1, side=p[0]<(ax+bx)/2?-1:1;
      let br=[p], x=p[0], yy=p[1]; const n=4+Math.floor(Math.random()*4);
      for(let s=0;s<n;s++){ x+=side*(3+Math.random()*7)*(Math.random()<.25?-1:1); yy+=dir*(1.5+Math.random()*4); br.push([x,yy]); }
      line(br,1.8,grad(.6,.1),8,rgb(side<0?L:R,1)); line(br,.5,"rgba(255,255,255,.35)");
    }
  }
  if(vx){ g.globalAlpha=.75+Math.random()*.25; const s=glowSprite(L.map((v,i)=>(v+R[i])/2),30,"0,1,.45;.35,.3,.45;1,0,0"); g.drawImage(s,vx-30,y-30); g.globalAlpha=1; }
  [[ax,L],[bx,R]].forEach(([x,c])=>{ const s=glowSprite(c,26,"0,.7,.95;.25,0,.85;.6,0,.3;1,0,0"); g.drawImage(s,x-26,y-15,52,30); });
  const recs=fo.querySelectorAll(".fo-rec[data-forec]"), la=recs[0]?.dataset.forec, ra=recs[1]?.dataset.forec;
  if(la&&ra){ const now=performance.now(), dt=Math.min(.12,ZAP.last?(now-ZAP.last)/1000:.06); ZAP.last=now; const ch=foChance(la,ra);
    if(ZAP.chKey!==la+ra+ch.l.toFixed(2)||fo.dataset.chance==null||(ch.src&&fo.querySelector(".fo-pct:empty"))){ ZAP.chKey=la+ra+ch.l.toFixed(2); fo.dataset.chance=`${Math.round(ch.l*100)}-${Math.round(ch.r*100)}`; fo.querySelectorAll(".fo-pct").forEach(el=>{ const v=el.dataset.fopct===la?ch.l:ch.r; el.innerHTML=ch.src?`<b>${Math.round(v*100)}%</b><small>to win</small>`:""; el.classList.toggle("fav",v>.5); }); fo.title=ch.src?`Win chance (${ch.src==="ESPN"?"ESPN projection":"from the records"}): ${TEAMS[la]?.[1]||la} ${Math.round(ch.l*100)}%, ${TEAMS[ra]?.[1]||ra} ${Math.round(ch.r*100)}%`:""; }
    const ar=a.width/2, br=b.width/2;
    foSparks(g,a.left+ar-r0.left,y,ar,L,ch.l,dt,"l"); foSparks(g,b.left+br-r0.left,y,br,R,ch.r,dt,"r"); }
  g.shadowBlur=0; g.globalCompositeOperation="source-over"; return true;
}
function hfZap(){
  const cv=document.querySelector(".hf-next .fo-zap"); if(!cv||cv===ZAP.el) return;
  ZAP.el=cv; ZAP.io?.disconnect(); try{ zapDraw(); }catch(e){}
  if(typeof IntersectionObserver!=="undefined"){ ZAP.io=new IntersectionObserver(es=>{ ZAP.vis=es[0].isIntersecting; }); ZAP.io.observe(cv); }
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ requestAnimationFrame(zapDraw); return; }
  if(ZAP.raf) return;
  if(!ZAP.sc){ ZAP.sc=1; addEventListener("scroll",()=>{ ZAP.scrollAt=performance.now(); },{passive:true}); addEventListener("resize",()=>{ ZAP.geo=null; }); }
  const tick=ts=>{ if(ts-ZAP.t>(ts-(ZAP.scrollAt||0)<200?120:60)&&ZAP.vis&&!document.hidden){ ZAP.t=ts; if(!zapDraw()){ ZAP.raf=0; ZAP.el=null; return; } } ZAP.raf=requestAnimationFrame(tick); };
  ZAP.raf=requestAnimationFrame(tick);
}
// both teams' records under their names, from the live standings feed (/api/standings, 10-minute edge cache)
const REC={at:0, map:null, wait:null};
function recLoad(){
  if(REC.map&&Date.now()-REC.at<10*60e3) return Promise.resolve(REC.map);
  return REC.wait||(REC.wait=fetch("/api/standings").then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{ REC.wait=null; if(!d?.divisions) return REC.map;
    const m={}; Object.values(d.divisions).flat().forEach(t=>{ m[t.abbr]=`${t.w}-${t.l}${t.t?"-"+t.t:""}`; }); m.WAS=m.WAS||m.WSH; m.WSH=m.WSH||m.WAS; m.LA=m.LA||m.LAR;
    REC.map=m; REC.at=Date.now(); return m; }));
}
function hfRec(){
  const els=[...document.querySelectorAll(".fo-rec[data-forec]")]; if(!els.length) return;
  const put=m=>els.forEach(el=>{ const ab=el.dataset.forec, r=(ab===CUR&&S.meta?.record)||m?.[ab]; if(r&&el.textContent!==r) el.textContent=r; });
  put(REC.map); recLoad().then(put);
}
// wide screens: the date sits between the two linemen
function hfStage(next){
  const st=next?.querySelector(".fo-stage"), w=next?.querySelector(".gc-when"); if(!st||!w) return;
  const wide=st.clientWidth>=560;
  if(wide&&w.parentElement!==st) st.insertBefore(w,st.children[1]||null);
  else if(!wide&&w.parentElement===st) st.insertAdjacentElement("afterend",w);
}
addEventListener("resize",()=>{ const n=document.querySelector(".hf-next"); if(n) hfStage(n); });
// the full recap opens in the sheet
document.addEventListener("click",e=>{
  if(e.target.closest("[data-hfrecap]")&&HF.recap){
    const r=HF.recap;
    $("sheet").innerHTML=`<div class="sheet-head"><div><div class="label">${esc(r.label)}</div><div class="nm">${esc(r.title)}</div></div><button class="x" id="closeSheet" aria-label="Close">×</button></div>${r.ps.map(p=>`<p class="rcp-p">${esc(p)}</p>`).join("")}<p class="t2">Written by Huddle AI from the official play-by-play.</p>${r.id?`<div class="hf-acts hf-small"><button class="tbtn" data-sbgame="${esc(r.id)}">Box score</button><button class="tbtn" data-sbgame="${esc(r.id)}" data-flagsgo="1">Flags</button></div>`:""}`;
    $("sheetBg").hidden=false; $("closeSheet").focus(); return;
  }
  if(e.target.closest("[data-hfpick]")){
    const c=$("predCard"); if(c){ c.scrollIntoView({behavior:"smooth",block:"center"}); c.classList.remove("hf-flash"); void c.offsetWidth; c.classList.add("hf-flash"); }
  }
});
const _renderHomeHF=renderHome;
renderHome=function(){ _renderHomeHF(); hfApply(); };
// cards that arrive later (recap, picks, pick'em, the game tiles) get the same treatment
(()=>{ const home=$("v-home"); if(!home||typeof MutationObserver==="undefined") return; let q=0;
  new MutationObserver(()=>{ if(HF.busy||q) return; q=setTimeout(()=>{ q=0; hfApply(); },30); }).observe(home,{childList:true,subtree:true}); })();
accReady.then(()=>hfApply());
setInterval(()=>{ if(!document.hidden&&S.tab==="home") hfApply(); },2000);   // safety net for cards that redraw themselves
