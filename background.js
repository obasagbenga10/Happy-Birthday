(function(){
  const c=document.getElementById('bg'),x=c.getContext('2d');
  let w,h,petals=[],shots=[],leaves=[],branches=[];
  const R=Math.random;

  function makeCanopy(){
    leaves=[];
    const sunX=w*.51, sunY=h*.52;
    const count=Math.min(420, Math.max(140, Math.floor((w*h)/4200)));

    for(let i=0;i<count;i++){
      const lx=R()*w;
      const ly=R()*h;
      const dist=Math.hypot((lx-sunX)/Math.max(w*.32,1), (ly-sunY)/Math.max(h*.28,1));
      const nearSun=Math.max(0, 1-dist);
      const edgeBias=Math.min(1, Math.hypot((lx-w*.5)/(w*.55), (ly-h*.5)/(h*.55)));
      const hue=125+R()*28+(nearSun*14);
      const sat=38+R()*35;
      const light=Math.min(78, 12+nearSun*46+R()*16-edgeBias*6);
      const alpha=.45+R()*.45;
      leaves.push({
        x:lx, y:ly,
        rx:10+R()*24, ry:6+R()*14,
        rot:(R()-.5)*1.4,
        color:`hsla(${hue.toFixed(1)},${sat.toFixed(0)}%,${light.toFixed(0)}%,${alpha.toFixed(2)})`
      });
    }

    branches=[
      {x1:-w*.08, y1:h*.78, cx:w*.24, cy:h*.58, x2:w*.68, y2:h*.36, lw:Math.max(18,w*.022), col:'#0c2419'},
      {x1:w*.18, y1:h*1.05, cx:w*.42, cy:h*.66, x2:w*.88, y2:h*.22, lw:Math.max(14,w*.016), col:'#091d14'},
      {x1:-w*.05, y1:h*.24, cx:w*.28, cy:h*.32, x2:w*.62, y2:h*.12, lw:Math.max(12,w*.014), col:'#0d291c'},
      {x1:w*.45, y1:-h*.05, cx:w*.66, cy:h*.22, x2:w*1.05, y2:h*.48, lw:Math.max(13,w*.015), col:'#0b2217'}
    ];
  }

  function size(){
    const d=Math.min(devicePixelRatio||1,2);
    w=innerWidth; h=innerHeight;
    c.width=w*d; c.height=h*d;
    x.setTransform(d,0,0,d,0,0);
    petals=Array.from({length:Math.min(26,Math.floor(w/22))},()=>newPetal(true));
    makeCanopy();
  }

  function drawSunburst(t){
    const sunX=w*.51, sunY=h*.52;
    const pulse=.92+.08*Math.sin(t/700);

    const glow=x.createRadialGradient(sunX,sunY,4,sunX,sunY,Math.max(w,h)*.34);
    glow.addColorStop(0,'rgba(255,252,225,.95)');
    glow.addColorStop(.16,'rgba(244,248,195,.55)');
    glow.addColorStop(.45,'rgba(130,195,120,.18)');
    glow.addColorStop(1,'rgba(20,65,40,0)');
    x.fillStyle=glow;
    x.fillRect(0,0,w,h);

    x.save();
    x.translate(sunX,sunY);
    const rays=18;
    for(let i=0;i<rays;i++){
      const ang=(i/rays)*Math.PI*2+Math.sin(t/4000)*.03;
      const len=(i%2===0?1:.62)*Math.min(w,h)*.42*pulse;
      x.save();
      x.rotate(ang);
      const rg=x.createLinearGradient(0,0,len,0);
      rg.addColorStop(0,'rgba(255,253,230,.55)');
      rg.addColorStop(.5,'rgba(235,245,180,.14)');
      rg.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=rg;
      x.beginPath();
      x.moveTo(0,-2.2);
      x.lineTo(len,0);
      x.lineTo(0,2.2);
      x.closePath();
      x.fill();
      x.restore();
    }
    x.restore();
  }

  function drawCanopy(t){
    const base=x.createLinearGradient(0,0,0,h);
    base.addColorStop(0,'#173b29');
    base.addColorStop(.48,'#3a6e47');
    base.addColorStop(1,'#0d2419');
    x.fillStyle=base;
    x.fillRect(0,0,w,h);

    drawSunburst(t);

    for(const lf of leaves){
      x.save();
      x.translate(lf.x,lf.y);
      x.rotate(lf.rot);
      x.fillStyle=lf.color;
      x.beginPath();
      x.ellipse(0,0,lf.rx,lf.ry,0,0,Math.PI*2);
      x.fill();
      x.restore();
    }

    for(const b of branches){
      x.save();
      x.strokeStyle=b.col;
      x.lineWidth=b.lw;
      x.lineCap='round';
      x.beginPath();
      x.moveTo(b.x1,b.y1);
      x.quadraticCurveTo(b.cx,b.cy,b.x2,b.y2);
      x.stroke();
      x.restore();
    }

    const vig=x.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.2,w*.5,h*.5,Math.max(w,h)*.78);
    vig.addColorStop(0,'rgba(10,30,18,0)');
    vig.addColorStop(1,'rgba(6,18,12,.52)');
    x.fillStyle=vig;
    x.fillRect(0,0,w,h);
  }

  function newPetal(any){return{x:R()*w,y:any?R()*h:-20,s:7+R()*9,vy:.5+R()*.9,vx:.3+R()*.8,a:R()*6,va:(R()-.5)*.03,f:R()*6,ff:.02+R()*.03,h:330+R()*20};}
  function petal(p){
    x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(Math.cos(p.f),1);
    const g=x.createLinearGradient(0,-p.s,0,p.s);g.addColorStop(0,`hsl(${p.h},100%,92%)`);g.addColorStop(1,`hsl(${p.h},85%,72%)`);
    x.fillStyle=g;x.shadowColor='rgba(255,150,200,.7)';x.shadowBlur=8;
    x.beginPath();x.moveTo(0,-p.s);x.bezierCurveTo(p.s,-p.s*.6,p.s*.9,p.s*.6,0,p.s);x.bezierCurveTo(-p.s*.9,p.s*.6,-p.s,-p.s*.6,0,-p.s);
    x.fill();x.restore();
  }

  let last=0;
  function draw(t){
    drawCanopy(t);
    if(t-last>3500+R()*3000){last=t;shots.push({x:R()*w*.8+w*.2,y:R()*h*.3,l:0});}
    shots=shots.filter(s=>s.l<1);
    for(const s of shots){
      s.l+=.018;const px=s.x-s.l*260,py=s.y+s.l*140;
      const g=x.createLinearGradient(px,py,px+90,py-49);g.addColorStop(0,'rgba(255,255,255,'+(1-s.l)+')');g.addColorStop(1,'rgba(255,255,255,0)');
      x.strokeStyle=g;x.lineWidth=2.4;x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(px+90,py-49);x.stroke();
    }
    for(const p of petals){
      p.y+=p.vy;p.x+=p.vx+Math.sin(t/900+p.f)*.6;p.a+=p.va;p.f+=p.ff;
      if(p.y>h+20||p.x>w+30)Object.assign(p,newPetal(false),{x:R()*w-w*.2});
      petal(p);
    }
    requestAnimationFrame(draw);
  }

  addEventListener('resize',size);size();requestAnimationFrame(draw);
})();
