/* Futaa football: playful mouse interaction and lightweight cartoon physics. */
(function futaaBounce(){
  'use strict';
  if(document.getElementById('futaa-bouncing-ball'))return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse=window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const layer=document.createElement('div');
  layer.id='futaa-bouncing-ball';
  Object.assign(layer.style,{position:'fixed',inset:'0 0 env(safe-area-inset-bottom, 0px) 0',pointerEvents:'none',zIndex:'6',overflow:'hidden',display:'none'});
  const ball=document.createElement('button');
  ball.type='button';ball.draggable=false;
  ball.setAttribute('aria-label','Football. Drag and throw with the mouse, or press Enter or Space to kick.');
  Object.assign(ball.style,{position:'absolute',left:'0',top:'0',padding:'0',margin:'0',border:'0',borderRadius:'50%',background:'transparent',boxShadow:'none',cursor:'grab',userSelect:'none',touchAction:'auto',pointerEvents:'none',willChange:'transform',outlineOffset:'3px',opacity:'.9'});
  const sprite=document.createElement('canvas');
  sprite.setAttribute('aria-hidden','true');
  Object.assign(sprite.style,{display:'block',width:'100%',height:'100%',pointerEvents:'none',borderRadius:'50%',willChange:'transform'});
  const ctx=sprite.getContext('2d');if(!ctx)return;
  const shadow=document.createElement('div');
  Object.assign(shadow.style,{position:'absolute',top:'0',left:'0',height:'4px',background:'#172d24',borderRadius:'50%',pointerEvents:'none',willChange:'transform,opacity'});
  const particles=Array.from({length:24},()=>{
    const el=document.createElement('i');
    Object.assign(el.style,{position:'absolute',top:'0',left:'0',width:'4px',height:'4px',borderRadius:'50%',pointerEvents:'none',opacity:'0',willChange:'transform,opacity'});
    layer.append(el);return {el,life:0};
  });
  layer.prepend(shadow);ball.append(sprite);layer.append(ball);document.body.append(layer);
  const footer=document.querySelector('footer .wrap')||document.querySelector('footer');
  let toggle;
  if(footer){
    toggle=document.createElement('button');toggle.type='button';
    Object.assign(toggle.style,{display:'block',marginTop:'8px',padding:'4px 0',border:'0',background:'transparent',color:'inherit',font:'inherit',fontSize:'0.75rem',textDecoration:'underline',cursor:'pointer'});
    footer.append(toggle);
  }
  let paused=false;try{paused=sessionStorage.getItem('futaa-ball-paused')==='1';}catch{}
  let w=0,h=0,r=13,mobile=false,interactive=false,x=0,y=0,vx=85,vy=185,angle=0,impact=0,wall=0,frame=0,last=0,initialized=false,mode='cruise',flight=0,trail=0,drag=null,grabScale=0;
  const floor=5,clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const speed=()=>mobile?60:85;
  const bounce=()=> (mobile?135:176)+Math.random()*(mobile?20:25);
  const ceiling=()=>Math.max(0,h-floor-2*r-3);
  const ground=()=>h-floor;
  const edge=()=>Math.min(r+3,w/2);
  const centerY=()=>ground()-r-y;
  function polygon(cx,cy,rad,n,rotation){
    ctx.beginPath();
    for(let i=0;i<n;i++){const a=rotation+i*Math.PI*2/n;const px=cx+Math.cos(a)*rad,py=cy+Math.sin(a)*rad;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
    ctx.closePath();
  }
  function drawSprite(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    sprite.width=sprite.height=Math.round(2*r*dpr);
    ctx.setTransform(sprite.width/(2*r),0,0,sprite.height/(2*r),r*sprite.width/(2*r),r*sprite.height/(2*r));
    ctx.clearRect(-r,-r,2*r,2*r);
    const gradient=ctx.createRadialGradient(-r*.35,-r*.5,r*.05,0,0,r);
    gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.72,'#f6f4eb');gradient.addColorStop(1,'#a9b8ad');
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=gradient;ctx.fill();
    ctx.save();ctx.clip();ctx.fillStyle='#203b30';ctx.strokeStyle='#6a7d71';ctx.lineWidth=.65;
    polygon(0,0,r*.36,5,-Math.PI/2);ctx.fill();
    for(let i=0;i<5;i++){
      const a=-Math.PI/2+i*Math.PI*2/5;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.36,Math.sin(a)*r*.36);ctx.lineTo(Math.cos(a)*r*.88,Math.sin(a)*r*.88);ctx.stroke();
      polygon(Math.cos(a)*r*.94,Math.sin(a)*r*.94,r*.29,5,a);ctx.fill();
    }
    ctx.restore();ctx.beginPath();ctx.arc(0,0,r-.45,0,Math.PI*2);ctx.strokeStyle='rgba(21,45,37,.65)';ctx.lineWidth=.9;ctx.stroke();
  }
  function fit(){
    w=document.documentElement.clientWidth;
    h=layer.clientHeight||window.innerHeight;
    mobile=w<600;r=mobile?10:13;
    interactive=mouse.matches;
    ball.style.width=ball.style.height=2*r+'px';
    shadow.style.width=2*r+'px';
    ball.tabIndex=interactive?0:-1;
    ball.setAttribute('aria-hidden',String(!interactive));
    ball.style.pointerEvents=interactive?'auto':'none';
    if(!interactive&&drag)finish(null,true);
    if(!initialized){x=r+12;vy=mobile?145:185;initialized=true;}
    x=clamp(x,edge(),w-edge());y=clamp(y,0,ceiling());
    if(mode==='cruise')vx=Math.sign(vx||1)*speed();
    drawSprite();paint();
  }
  function emit(px,py,n=4,side=0,kind='impact',power=1){
    for(let i=0;i<n;i++){
      const p=particles.find(p=>p.life<=0);if(!p)break;
      p.max=p.life=kind==='trail'?.19:.20+Math.random()*.18;
      p.x=px;p.y=py;
      p.vx=kind==='trail'?-vx*.08:(side?side*(18+Math.random()*45):(Math.random()-.5)*110)*power;
      p.vy=kind==='trail'?-vy*.08:(20+Math.random()*45)*power;
      p.size=kind==='trail'?2:1.5+Math.random()*2;
      p.alpha=kind==='trail'?.25:.58;
      p.el.style.background=i%3===0?'#f6f4eb':'#b2d54a';
    }
  }
  function cruise(){
    mode='cruise';flight=0;vx=Math.sign(vx||1)*speed();vy=bounce();
  }
  function step(dt){
    impact=Math.max(0,impact-dt);wall=Math.max(0,wall-dt);
    grabScale+=( (drag?1:0)-grabScale)*Math.min(1,dt*19);
    if(mode!=='held'){
      const free=mode==='free',g=free?980:(mobile?540:570);
      if(free){flight+=dt;vx*=Math.exp(-.48*dt);}
      vy-=g*dt;x+=vx*dt;y+=vy*dt;
      const e=edge();
      if(x<=e&&vx<0){x=e;vx=Math.abs(vx)*(free?.78:1);wall=.16;emit(x-r,y+r,free?6:4,1,'impact',free?1.3:1);}
      if(x>=w-e&&vx>0){x=w-e;vx=-Math.abs(vx)*(free?.78:1);wall=.16;emit(x+r,y+r,free?6:4,-1,'impact',free?1.3:1);}
      if(y>=ceiling()&&vy>0){y=ceiling();vy=-Math.abs(vy)*.62;impact=.15;emit(x,y+r,5);}
      if(y<=0&&vy<0){
        const hit=-vy;y=0;impact=.19;
        emit(x,1,free?Math.min(9,3+Math.round(hit/140)):4,0,'impact',free?clamp(hit/220,.8,2):1);
        if(free){
          vy=hit*.67;vx*=.82;
          if((vy<155&&Math.abs(vx)<155)||flight>6)cruise();
        }else vy=bounce();
      }
      angle+=vx*dt/r*.76;
      if(free&&Math.hypot(vx,vy)>430){
        trail-=dt;if(trail<=0){emit(x,y+r,1,0,'trail');trail=.055;}
      }
    }
    for(const p of particles){
      if(p.life<=0)continue;
      p.life-=dt;if(p.life<=0){p.el.style.opacity='0';continue;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=80*dt;
    }
  }
  function paint(){
    for(const p of particles){
      if(p.life<=0)continue;
      p.el.style.opacity=String(p.alpha*p.life/p.max);
      p.el.style.transform='translate3d('+(p.x-2)+'px,'+(ground()-p.y-2)+'px,0) scale('+p.size/4+')';
    }
    const lift=clamp(y/160,0,1);
    shadow.style.opacity=String(.23-.18*lift);
    shadow.style.transform='translate3d('+(x-r)+'px,'+(ground()-1)+'px,0) scaleX('+(.85+.35*lift)+')';
    const compression=Math.sin(Math.PI*clamp(impact/.19,0,1))*.32;
    const stretch=drag?0:Math.min(mode==='free'?.22:.12,Math.abs(vy)/1200*.25+.06)*(1-compression);
    const side=Math.sin(Math.PI*clamp(wall/.16,0,1))*.22;
    const sy=1-compression+stretch+side*.5+grabScale*.08;
    const sx=1+compression*.62-stretch*.5-side+grabScale*.08;
    const cy=centerY()+r*(1-sy)*(1-clamp(y/20,0,1));
    ball.style.transform='translate3d('+(x-r)+'px,'+(cy-r)+'px,0) scale('+sx+','+sy+')';
    sprite.style.transform='rotate('+angle+'rad)';
    ball.style.opacity=drag?'1':'.9';
    sprite.style.filter=drag?'drop-shadow(0 0 3px rgba(183,220,74,.75))':'none';
  }
  function remember(e){
    const t=e.timeStamp;
    const s=drag.samples;
    s.push({x,y,t});
    while(s.length>1&&s[0].t<t-115)s.shift();
    if(s.length>18)s.shift();
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id)return;
    const old=x;
    x=clamp(e.clientX-drag.ox,edge(),w-edge());
    y=clamp(ground()-r-(e.clientY-drag.oy),0,ceiling());
    angle+=(x-old)/r*.6;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4)drag.moved=true;
    remember(e);paint();
  }
  function finish(e,cancel=false){
    if(!drag||e&&e.pointerId!==drag.id)return;
    if(e&&!cancel)move(e);
    const d=drag;drag=null;
    if(ball.hasPointerCapture(d.id))ball.releasePointerCapture(d.id);
    ball.style.cursor='grab';
    mode='free';flight=0;trail=0;
    const s=d.samples,first=s[0],end=s[s.length-1];
    const dt=first&&end?(end.t-first.t)/1000:0;
    if(!cancel&&!d.moved&&e&&e.timeStamp-d.startTime<280){
      vx=Math.sign(d.previousVx||1)*170;vy=310;emit(x,y+r,4);
    }else if(!cancel&&dt>.012){
      vx=(end.x-first.x)/dt*.95;vy=(end.y-first.y)/dt*.95;
      const v=Math.hypot(vx,vy),cap=1250;
      if(v>cap){vx*=cap/v;vy*=cap/v;}
      if(Math.hypot(vx,vy)>260)emit(x,y+r,5);
    }else{vx=0;vy=0;}
    if(y<=0&&vy<=0)vy=-20;
    paint();
  }
  ball.addEventListener('pointerdown',e=>{
    if(!interactive||e.pointerType!=='mouse'||e.button!==0||drag||paused||reduced.matches)return;
    e.preventDefault();e.stopPropagation();
    drag={id:e.pointerId,ox:e.clientX-x,oy:e.clientY-centerY(),startX:e.clientX,startY:e.clientY,startTime:e.timeStamp,moved:false,samples:[],previousVx:vx};
    mode='held';vx=vy=impact=wall=0;remember(e);ball.style.cursor='grabbing';
    ball.setPointerCapture(e.pointerId);paint();
  });
  ball.addEventListener('pointermove',move);
  ball.addEventListener('pointerup',e=>{if(drag){e.preventDefault();e.stopPropagation();finish(e);}});
  ball.addEventListener('pointercancel',e=>finish(e,true));
  ball.addEventListener('lostpointercapture',e=>finish(e,true));
  ball.addEventListener('dragstart',e=>e.preventDefault());
  ball.addEventListener('click',e=>{
    e.preventDefault();e.stopPropagation();
    if(e.detail===0&&interactive&&!drag&&!paused&&!reduced.matches){
      mode='free';flight=0;vx=Math.sign(vx||1)*200;vy=420;emit(x,y+r,5);
    }
  });
  window.addEventListener('blur',()=>{if(drag)finish(null,true);});
  function tick(now){
    frame=0;if(paused||reduced.matches||document.hidden)return;
    const dt=last?Math.min(.04,(now-last)/1000):0;last=now;
    const substeps=Math.max(1,Math.ceil(dt/.01));
    for(let i=0;i<substeps;i++)step(dt/substeps);
    paint();frame=requestAnimationFrame(tick);
  }
  function sync(){
    const enabled=!paused&&!reduced.matches&&!document.hidden;
    if(toggle){toggle.hidden=reduced.matches;toggle.textContent=paused?'Play football animation':'Pause football animation';}
    layer.style.display=enabled?'block':'none';
    if(enabled&&!frame){fit();last=0;frame=requestAnimationFrame(tick);}
    if(!enabled){if(drag)finish(null,true);if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  }
  if(toggle)toggle.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('futaa-ball-paused',paused?'1':'0');}catch{}sync();});
  window.addEventListener('resize',fit,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else if(reduced.addListener)reduced.addListener(sync);
  if(mouse.addEventListener)mouse.addEventListener('change',fit);else if(mouse.addListener)mouse.addListener(fit);
  sync();
})();
