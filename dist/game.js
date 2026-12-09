(() => {
  "use strict";
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  const art = window.GelatoArt;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const choice = n => Math.floor(Math.random() * n);
  const R = 46, rim = -110;
  let w, h, scale, baseY, cam = 0, cx, dpr;
  let stack = [], history = [], debris = [], droplets = [], puddles = [], confetti = [];
  let mode = "attract", pausedFrom = null, lives = 3, best = 0, sound = false, audio;
  let flavor = 0, falling = null, phase = 0, time = 0, wind = 0, windBucket = 0;
  let nextDrop = 0, demoReset = 0, endAt = 0, streak = 0, stableUntil = 0;
  let messageUntil = 0, message = "", splatAt = -10, lastPublished = 0, nextDrip = 0;
  let viewShift = 0, previous = 0;
  const key = "belmonte.best." + new Date().toLocaleDateString("en-CA");
  try { best = Number(sessionStorage.getItem(key)) || 0; } catch {}
  function snapshot() {
    const demo = mode === "attract" || mode === "paused" && pausedFrom === "attract";
    return {mode, pausedFrom, lives, score:demo ? stack.length : history.length, best,
      height:Math.round(Math.max(0, rim - surface().y) / 49 * 6) / 100,
      flavor:art.flavors[flavor].name, flavorColor:art.flavors[flavor].color,
      flavorIndex:flavor, history:history.slice(), sound, wind, cam:cam*scale,
      demoCount:stack.length};
  }
  function publish() { window.gameState?.(snapshot()); lastPublished = time; }
  window.gameSnapshot = snapshot;
  function size() {
    const box = canvas.getBoundingClientRect();
    w = Math.max(1,box.width); h = Math.max(1,box.height); cx = w / 2;
    scale = Math.min(h/565, w/345, 1.4); baseY = h * .82;
    dpr = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
  }
  function note(freq, endFreq, seconds, volume, wave, delay = 0) {
    if (!sound || !audio) return;
    const t = audio.currentTime + delay;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = wave; osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(endFreq,t+seconds);
    gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(volume,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    osc.connect(gain).connect(audio.destination); osc.start(t); osc.stop(t+seconds+.02);
  }
  window.gameSound = () => {
    try {
      if (!sound) { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume().catch(()=>{}); }
      sound = !sound; note(470,700,.13,.04,"sine");
    } catch { sound = false; }
    publish();
  };
  function body(id) {
    return {id,r:R*(id===10?1.28:id===12?1.07:1), flat:id===12,
      x:0,y:rim,lean:0,omega:0,offset:0,squash:1,ds:0,age:0,melt:0,seed:Math.random()*999};
  }
  function separation(a,b) { return (a.flat?10:a.r*.53)+(b.flat?10:b.r*.53); }
  function surface() { return stack.length ? stack[stack.length-1] : {x:0,y:rim,r:R,flat:true}; }
  function layout() {
    let px = 0, py = rim;
    for(let i=0;i<stack.length;i++) {
      const b = stack[i], gap=i?separation(stack[i-1],b):b.flat?8:b.r*.43;
      b.x = px+b.offset+Math.sin(b.lean)*gap;
      b.y = py-Math.cos(b.lean)*gap*(.87+.13*b.squash);
      px=b.x; py=b.y;
    }
  }
  function nextFlavor() {
    const old=flavor;
    if (mode==="attract") flavor=[0,2,1,7,8,4][stack.length%6];
    else if (Math.random()<.085) flavor=10+choice(3);
    else flavor=(old+1+choice(9))%10;
  }
  function reset(demo) {
    mode=demo?"attract":"playing"; lives=3; stack=[]; history=[]; debris=[]; droplets=[]; puddles=[]; confetti=[];
    cam=0; viewShift=0; falling=null; streak=0; stableUntil=0; messageUntil=0; demoReset=0;
    splatAt=-10; phase=.3; nextDrop=time+(demo?2.2:.15); nextDrip=time+1;
    if(demo) {
      for(const [i,id] of [0,1,2].entries()) {
        const b=body(id); b.offset=[-3,6,-4][i]; b.age=5-i; b.omega=.1*(i+1); stack.push(b);
      }
    }
    layout(); nextFlavor(); publish();
  }
  function hand() {
    const top=surface(), span=Math.min(w/scale*.32,119+stack.length*2.5);
    return {x:Math.sin(phase)*span+top.x*.34,
      y:top.y-(stack.length?110:136)-6*(1-Math.cos(phase*2))};
  }
  function release() {
    if(falling || time<nextDrop) return;
    const p=hand(), b=body(flavor);
    Object.assign(b,p,{vx:Math.cos(phase)*25,vy:10,miss:false});
    falling=b;
  }
  window.gameInput = () => {
    if(mode==="over" || mode==="attract") reset(false);
    else if(mode==="playing") release();
    else if(mode==="paused") window.gamePause();
  };
  window.gamePause = () => {
    if(mode==="paused") { mode=pausedFrom; pausedFrom=null; }
    else if(mode==="playing"||mode==="attract") { pausedFrom=mode; mode="paused"; }
    publish();
  };
  function lose(count) {
    if(mode!=="playing") return;
    lives=Math.max(0,lives-count); streak=0;
    if(!lives) {
      mode="ending"; endAt=time+2.5; messageUntil=0;
      if(falling) { debris.push({...falling,spin:1,delay:0}); falling=null; }
      stack.forEach((b,i)=>{
        const side=b.x===0?(i%2?1:-1):Math.sign(b.x);
        debris.push({...b,vx:side*(45+choice(75)),vy:-20-choice(45),spin:side*(1+Math.random()),
          delay:(stack.length-i-1)*Math.min(.08,1/Math.max(1,stack.length)),angle:b.lean});
      });
      stack=[];
    }
    publish();
  }
  function burst(x,y) {
    if(motion.matches) return;
    for(let i=0;i<22;i++) confetti.push({x,y,vx:(Math.random()-.5)*185,vy:-50-Math.random()*135,
      life:.65+Math.random()*.35,color:["#ef8498","#f5c455","#6bbd9c","#79aac9"][i%4],angle:Math.random()*6});
  }
  function land(b,dx) {
    const demo=mode==="attract", perfect=Math.abs(dx)<9;
    b.offset=dx*(demo?.2:.53); b.squash=motion.matches?1:.8; b.ds=0; b.omega=motion.matches?0:dx*.032;
    if(b.flat) { stableUntil=time+3; stack.forEach(p=>p.offset*=.7); }
    stack.push(b); layout();
    for(let i=stack.length-2;i>=Math.max(0,stack.length-7);i--) {
      stack[i].wave=time+(stack.length-i-1)*.048;
      stack[i].impulse=-1.25/(1+(stack.length-i-2)*.3);
    }
    if(!demo) {
      history.push(art.flavors[b.id].name);
      if(history.length>best) { best=history.length; try {sessionStorage.setItem(key,String(best));} catch {} }
      streak=perfect?streak+1:0;
      if(perfect) {
        stableUntil=time+1.7; stack.forEach(p=>{ p.offset*=.84; p.omega*=.65; }); message="Perfetto!"; messageUntil=time+1.25; burst(b.x,b.y-20);
        note(1046,1052,.24,.06,"sine"); note(1568,1572,.32,.035,"sine",.075);
        if(streak%3===0) b.cherry=true;
      }
      note(220,80,.15,.07,"sine");
    }
    falling=null; nextDrop=time+(demo?1.1:.23);
    if(demo && stack.length>=6) demoReset=time+1.65;
    nextFlavor(); publish();
  }
  function splat(b) {
    puddles.push({x:b.x,y:1+choice(8),r:b.r*.7,color:art.flavors[b.id].color,t:time});
    if(puddles.length>28) puddles.shift();
    burst(b.x,-4); splatAt=time;
    if(mode!=="attract") note(118,36,.19,.06,"triangle");
  }
  function dynamics(dt) {
    let sx=0, mass=0, slip=-1;
    for(let i=stack.length-1;i>=0;i--) {
      const b=stack[i], m=b.id===10?2:1, parent=i?stack[i-1]:null;
      mass+=m; sx+=b.x*m;
      const lever=sx/mass-(parent?.x||0);
      const target=clamp(lever*.0026,-.28,.28)+(parent?.lean||0)*.42
        +wind*Math.min(.14,.018*mass)+Math.sin(time*1.9-i*.42)*.022;
      const stabilizing=time<stableUntil?2.5:1;
      b.omega+=((target-b.lean*stabilizing)*21-b.omega*3.3)*dt;
      b.lean+=b.omega*dt; b.age+=dt;
      if(b.age>4) b.melt=Math.min(1,b.melt+dt*(.55+.7*(window.scenerySun?.(motion.matches?0:time) ?? .7))/60);
      if(b.wave && time>=b.wave) { b.ds+=b.impulse; b.wave=0; }
      b.ds+=((1-b.squash)*142-b.ds*7.7)*dt; b.squash+=b.ds*dt;
      const threshold=(b.flat?58:b.r*(b.id===11?.43:.57))*(1-b.melt*.23);
      if(mode==="playing" && time>stableUntil && b.age>.55 &&
        Math.abs(b.offset+Math.sin(b.lean)*23+clamp(lever*.08,-7,7))>threshold) slip=i;
      if(motion.matches) { b.squash=1; b.ds=0; b.lean=0; b.omega=0; }
    }
    layout();
    if(slip>=0) {
      const removed=stack.splice(slip);
      removed.forEach((b,i)=>debris.push({...b,vx:(Math.sign(b.offset+b.lean)||1)*(58+12*i),vy:-15,spin:1,delay:i*.06}));
      lose(removed.length); nextDrop=time+.45;
    }
  }
  function step(dt) {
    if(mode==="paused"||mode==="over") return;
    time+=dt;
    wind=.65*Math.sin(time*.51)*Math.sin(time*.21+.4)+.28*Math.sin(time*1.31);
    phase+=dt*(1.36+Math.min(stack.length*.038,1.25));
    if(mode==="attract" && demoReset && time>demoReset) reset(true);
    if(mode==="attract" && !demoReset && time>nextDrop && !falling && Math.abs(hand().x-surface().x)<8) release();
    dynamics(dt);
    if(falling) {
      const b=falling, top=surface(), target=top.y-(stack.length?separation(b,top):b.flat?8:b.r*.43);
      const prevY=b.y;
      b.vx+=wind*38*dt; b.x+=b.vx*dt; b.vy+=780*dt; b.y+=b.vy*dt;
      if(!b.miss && b.y>=target && prevY<=target+3) {
        const dx=b.x-top.x;
        if(Math.abs(dx)<(stack.length?(b.r+top.r)*.50:41)) land(b,dx);
        else { b.miss=true; b.vx+=Math.sign(dx)*55; }
      }
      if(falling && b.y>=-4) {
        splat(b); falling=null; nextDrop=time+.34; nextFlavor(); lose(1); publish();
      }
    }
    for(const b of debris) {
      if(b.delay>0){ b.delay-=dt; continue; }
      b.vy+=710*dt; b.y+=b.vy*dt; b.x+=b.vx*dt; b.angle=(b.angle||0)+b.spin*dt;
      if(b.y>=-2) { splat(b); b.dead=true; }
    }
    debris=debris.filter(b=>!b.dead);
    if(mode==="ending" && time>endAt && !debris.length) { mode="over"; publish(); }
    if(!motion.matches && time>nextDrip && stack.length) {
      nextDrip=time+.65+Math.random(); const i=choice(Math.min(stack.length,6)), b=stack[i];
      if(b.age>6) droplets.push({x:b.x+(i%2?1:-1)*b.r*.79,y:b.y+b.r*.4,
        vy:22,side:i%2?1:-1,color:art.flavors[b.id].color});
    }
    for(const d of droplets) {
      d.vy+=dt*56; d.y+=d.vy*dt;
      const near=stack.find(b=>Math.abs(d.y-b.y)<24);
      if(near) d.x+=(near.x+d.side*near.r*.82-d.x)*dt*6;
      else if(d.y>rim) d.x+=(d.side*clamp(-d.y*.4,12,42)-d.x)*dt*4;
      if(d.y>0) { puddles.push({x:d.x,y:3,r:7,color:d.color,t:time}); if(puddles.length>28)puddles.shift(); }
    }
    droplets=droplets.filter(d=>d.y<=0);
    for(const c of confetti) { c.x+=c.vx*dt; c.vy+=290*dt; c.y+=c.vy*dt; c.life-=dt;c.angle+=dt*5; }
    confetti=confetti.filter(c=>c.life>0);
    let focus=surface().y;
    if(mode==="ending" && debris.length) focus=Math.min(...debris.map(b=>b.y));
    const targetCam=Math.max(0,-focus+155-(baseY-h*.13)/scale);
    cam+=(targetCam-cam)*(1-Math.exp(-dt*4.6));
    viewShift=motion.matches?0:clamp(-surface().x*.025,-3,3);
    if(time-lastPublished>.15 && (mode==="ending" || stack.length || windBucket!==Math.round(wind*8))) {
      windBucket=Math.round(wind*8);publish();
    }
  }
  function renderBody(b) {
    ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(motion.matches?0:(b.angle||b.lean||0)*.55);
    art.scoop(ctx,0,0,b.r,b.id,b.squash,motion.matches?0:time,b.melt,b.seed);
    if(b.cherry) {
      ctx.fillStyle="#c94150"; ctx.beginPath();ctx.arc(-5,-b.r*.76,7,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="#72634a";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,-b.r*.8);ctx.quadraticCurveTo(-6,-b.r*1.05,3,-b.r*1.12);ctx.stroke();
    }
    ctx.restore();
  }
  function render() {
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const shake=!motion.matches && time-splatAt<.27?Math.sin((time-splatAt)*72)*(1-(time-splatAt)/.27)*2:0;
    ctx.save();ctx.translate(viewShift,shake);
    window.drawScenery(ctx,w,h,cam*scale,motion.matches?0:time,baseY,scale);
    ctx.translate(cx,baseY+cam*scale);ctx.scale(scale,scale);
    for(const p of puddles) {
      const spread=motion.matches?1:clamp(.3+(time-p.t)*2,.3,1);
      ctx.fillStyle=p.color; ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*spread,p.r*.19,0,0,2*Math.PI);ctx.fill();
    }
    art.cone(ctx,0,0,1);
    stack.forEach(renderBody); debris.forEach(renderBody);
    for(const d of droplets) {
      ctx.fillStyle=d.color;ctx.beginPath();ctx.moveTo(d.x,d.y-6);ctx.bezierCurveTo(d.x+6,d.y+4,d.x-6,d.y+4,d.x,d.y-6);ctx.fill();
    }
    if(falling) renderBody(falling);
    else if(mode!=="ending" && mode!=="over") {
      const p=hand(),b={...p,r:flavor===10?R*1.28:R,id:flavor,squash:1,melt:0,seed:381+flavor};
      art.spade(ctx,p.x,p.y,b.r,motion.matches?0:time);renderBody(b);
    }
    for(const c of confetti) {
      ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.globalAlpha=Math.min(1,c.life*3);
      ctx.fillStyle=c.color;ctx.fillRect(-2,-1,5,2);ctx.restore();
    }
    if(time<messageUntil) {
      const p=surface();ctx.save();ctx.textAlign="center";ctx.font='italic bold 30px "Brush Script MT", Georgia,serif';
      ctx.fillStyle="#925038";ctx.globalAlpha=Math.min(1,(messageUntil-time)*3);
      ctx.fillText(message,p.x,p.y-p.r-10-(1.25-messageUntil+time)*10);ctx.restore();
    }
    ctx.restore();
  }
  function tick(now) {
    const elapsed=Math.min(.06,(now-(previous||now))/1000);previous=now;
    for(let remaining=elapsed;remaining>.00001;remaining-=1/100)step(Math.min(.01,remaining));
    render();requestAnimationFrame(tick);
  }
  size();new ResizeObserver(size).observe(canvas);reset(true);requestAnimationFrame(tick);
})();
