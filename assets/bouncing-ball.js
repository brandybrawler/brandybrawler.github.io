/* Futaa decorative football: lightweight, non-interactive canvas animation. */
(function futaaBounce(){
  'use strict';
  if(document.getElementById('futaa-bouncing-ball')) return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  canvas.id='futaa-bouncing-ball';
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'fixed',left:'0',bottom:'env(safe-area-inset-bottom, 0px)',width:'100%',height:'80px',pointerEvents:'none',zIndex:'3',opacity:'0.88',display:'none'});
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  document.body.append(canvas);
  const footer=document.querySelector('footer .wrap')||document.querySelector('footer');
  let toggle;
  if(footer){
    toggle=document.createElement('button');
    toggle.type='button';
    Object.assign(toggle.style,{display:'block',marginTop:'8px',padding:'4px 0',border:'0',background:'transparent',color:'inherit',font:'inherit',fontSize:'0.75rem',textDecoration:'underline',cursor:'pointer'});
    footer.append(toggle);
  }
  let paused=false;
  try{paused=sessionStorage.getItem('futaa-ball-paused')==='1';}catch{}
  let w=0,h=80,r=13,mobile=false,x=0,y=0,vx=82,vy=0,angle=0,impact=0,wall=0,frame=0,last=0,initialized=false;
  const particles=[];
  const floor=5;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function fit(){
    const width=document.documentElement.clientWidth;
    mobile=width<600;
    r=mobile?10:13; h=mobile?58:80;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=width;
    canvas.style.height=h+'px';
    canvas.width=Math.max(1,Math.round(w*dpr));
    canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!initialized){x=r+12;vy=mobile?145:185;initialized=true;}
    x=clamp(x,r+3,Math.max(r+3,w-r-3));
    y=clamp(y,0,mobile?24:40);
    vx=Math.sign(vx||1)*(mobile?60:85);
    particles.length=0;
  }
  function puff(px,py,side=0){
    for(let i=0;i<4;i++){
      if(particles.length>=16)break;
      const life=.22+Math.random()*.17;
      particles.push({x:px,y:py,vx:side?side*(18+Math.random()*30):(Math.random()-.5)*92,vy:18+Math.random()*30,life,max:life,size:1+Math.random()*1.6});
    }
  }
  function step(dt){
    const g=mobile?540:570;
    impact=Math.max(0,impact-dt);
    wall=Math.max(0,wall-dt);
    x+=vx*dt; y+=vy*dt;vy-=g*dt;
    const edge=r+3;
    if(x<=edge&&vx<0){x=edge;vx=Math.abs(vx);wall=.16;puff(x-r,y+r,1);}
    if(x>=w-edge&&vx>0){x=Math.max(edge,w-edge);vx=-Math.abs(vx);wall=.16;puff(x+r,y+r,-1);}
    if(y<=0&&vy<0){
      y=0;vy=(mobile?135:176)+Math.random()*(mobile?20:25);impact=.19;
      puff(x,1);
    }
    angle+=vx*dt/r*.76;
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];p.life-=dt;
      if(p.life<=0){particles.splice(i,1);continue;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=80*dt;
    }
  }
  function polygon(cx,cy,rad,n,rotation){
    ctx.beginPath();
    for(let i=0;i<n;i++){const a=rotation+i*Math.PI*2/n;const px=cx+Math.cos(a)*rad,py=cy+Math.sin(a)*rad;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
    ctx.closePath();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    const ground=h-floor;
    for(const p of particles){
      ctx.globalAlpha=.42*(p.life/p.max);
      ctx.fillStyle='#d9f66a';ctx.beginPath();ctx.arc(p.x,ground-p.y,p.size,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    const lift=clamp(y/40,0,1);
    ctx.fillStyle='rgba(20,36,28,'+(.20-.12*lift)+')';
    ctx.beginPath();ctx.ellipse(x,ground+1,r*(.83+.22*lift),2.2,0,0,Math.PI*2);ctx.fill();
    const compression=Math.sin(Math.PI*clamp(impact/.19,0,1))*.32;
    const stretch=Math.min(.12,Math.abs(vy)/180*.12)*(1-compression);
    const side=Math.sin(Math.PI*clamp(wall/.16,0,1))*.22;
    const sy=1-compression+stretch+side*.5;
    const sx=1+compression*.62-stretch*.5-side;
    ctx.save();ctx.translate(x,ground-y-r*sy);ctx.scale(sx,sy);
    const gradient=ctx.createRadialGradient(-r*.35,-r*.5,r*.05,0,0,r);
    gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.72,'#f6f4eb');gradient.addColorStop(1,'#a9b8ad');
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=gradient;ctx.fill();
    ctx.save();ctx.clip();ctx.rotate(angle);
    ctx.fillStyle='#203b30';ctx.strokeStyle='#6a7d71';ctx.lineWidth=.65;
    polygon(0,0,r*.36,5,-Math.PI/2);ctx.fill();
    for(let i=0;i<5;i++){
      const a=-Math.PI/2+i*Math.PI*2/5;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.36,Math.sin(a)*r*.36);ctx.lineTo(Math.cos(a)*r*.88,Math.sin(a)*r*.88);ctx.stroke();
      polygon(Math.cos(a)*r*.94,Math.sin(a)*r*.94,r*.29,5,a);ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();ctx.arc(0,0,r-.45,0,Math.PI*2);ctx.strokeStyle='rgba(21,45,37,.60)';ctx.lineWidth=.9;ctx.stroke();
    ctx.restore();
  }
  function tick(now){
    frame=0;
    if(paused||reduced.matches||document.hidden)return;
    const dt=last?Math.min(.04,(now-last)/1000):0;last=now;
    const substeps=Math.max(1,Math.ceil(dt/.012));
    for(let i=0;i<substeps;i++)step(dt/substeps);
    paint();frame=requestAnimationFrame(tick);
  }
  function sync(){
    const enabled=!paused&&!reduced.matches&&!document.hidden;
    if(toggle){
      toggle.hidden=reduced.matches;
      toggle.textContent=paused?'Play football animation':'Pause football animation';
    }
    canvas.style.display=enabled?'block':'none';
    if(enabled&&!frame){last=0;frame=requestAnimationFrame(tick);}
    if(!enabled&&frame){cancelAnimationFrame(frame);frame=0;last=0;}
  }
  if(toggle)toggle.addEventListener('click',()=>{
    paused=!paused;try{sessionStorage.setItem('futaa-ball-paused',paused?'1':'0');}catch{}sync();
  });
  window.addEventListener('resize',fit,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(reduced.addEventListener)reduced.addEventListener('change',sync);
  else if(reduced.addListener)reduced.addListener(sync);
  fit();sync();
})();
