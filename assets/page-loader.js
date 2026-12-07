/* Futaa: first-paint loading screen. No network assets required by the animation. */
(function futaaPageLoader(){
  'use strict';
  const root=document.documentElement;
  if(document.getElementById('futaa-page-loader'))return;
  const start=performance.now();
  const style=document.createElement('style');
  style.textContent=`
#futaa-page-loader{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:#000;color:#fff;opacity:1;transition:opacity .28s ease;isolation:isolate;font:500 14px/1.4 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;overflow:hidden}
#futaa-page-loader.fpl-out{opacity:0;pointer-events:none}
#futaa-page-loader *{box-sizing:border-box}
#futaa-page-loader .fpl-inner{width:min(88vw,340px);display:grid;justify-items:center;gap:12px}
#futaa-page-loader .fpl-stage{position:relative;width:190px;height:166px}
#futaa-page-loader .fpl-stage:before{content:"";position:absolute;left:50%;bottom:14px;width:176px;height:1px;transform:translateX(-50%);background:linear-gradient(90deg,transparent,#d9f66a45,transparent)}
#futaa-page-loader .fpl-shadow{position:absolute;left:50%;bottom:14px;width:74px;height:13px;margin-left:-37px;background:radial-gradient(ellipse,#d9f66a45 0%,transparent 72%);animation:fpl-shadow .88s infinite}
#futaa-page-loader .fpl-ring{position:absolute;left:50%;bottom:11px;width:80px;height:18px;margin-left:-40px;border:1px solid #d9f66a;border-radius:50%;animation:fpl-ring .88s infinite}
#futaa-page-loader .fpl-ball{position:absolute;left:50%;bottom:23px;width:62px;height:62px;margin-left:-31px;transform-origin:50% 100%;animation:fpl-bounce .88s infinite;will-change:transform}
#futaa-page-loader .fpl-ball svg{display:block;width:100%;height:100%;max-width:none;filter:drop-shadow(0 0 12px #d9f66a26);animation:fpl-spin 1.76s linear infinite}
#futaa-page-loader .fpl-brand{font-size:clamp(38px,8vw,54px);font-weight:950;font-style:italic;letter-spacing:-.09em;line-height:.95;color:#fff;margin:0}
#futaa-page-loader .fpl-brand span{color:#d9f66a}
#futaa-page-loader .fpl-caption{font-size:11px;font-weight:750;letter-spacing:.2em;text-transform:uppercase;color:#b4b8ad;margin:2px 0 0}
#futaa-page-loader .fpl-track{width:94px;height:3px;border-radius:99px;background:#262b22;overflow:hidden;margin-top:8px}
#futaa-page-loader .fpl-track:after{content:"";display:block;width:38px;height:100%;background:#d9f66a;border-radius:99px;animation:fpl-slide 1.1s ease-in-out infinite}
@keyframes fpl-bounce{0%,100%{transform:translateY(0) scale(1.21,.77);animation-timing-function:cubic-bezier(.12,.65,.36,1)}12%{transform:translateY(-15px) scale(.92,1.1);animation-timing-function:cubic-bezier(.16,.52,.43,1)}50%{transform:translateY(-80px) scale(1,1);animation-timing-function:cubic-bezier(.55,0,.88,.48)}88%{transform:translateY(-10px) scale(.94,1.08);animation-timing-function:ease-in}95%{transform:translateY(0) scale(1.12,.88)}}
@keyframes fpl-shadow{0%,100%{transform:scaleX(.8);opacity:1}50%{transform:scaleX(1.5);opacity:.28}}
@keyframes fpl-ring{0%{transform:scale(.55);opacity:.75}34%,100%{transform:scale(1.65);opacity:0}}
@keyframes fpl-spin{to{transform:rotate(360deg)}}
@keyframes fpl-slide{0%,100%{transform:translateX(-40px)}50%{transform:translateX(96px)}}
@media(prefers-reduced-motion:reduce){#futaa-page-loader,#futaa-page-loader * ,#futaa-page-loader *:after{animation:none!important;transition:none!important}#futaa-page-loader .fpl-ring{display:none}#futaa-page-loader .fpl-ball{transform:translateY(-22px)}#futaa-page-loader .fpl-track:after{transform:translateX(28px)}}
`;
  const overlay=document.createElement('div');
  overlay.id='futaa-page-loader';
  overlay.setAttribute('role','status');
  overlay.setAttribute('aria-label','Loading Futaa');
  overlay.innerHTML=`<div class="fpl-inner" aria-hidden="true"><div class="fpl-stage"><div class="fpl-shadow"></div><div class="fpl-ring"></div><div class="fpl-ball"><svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="fpl-white" cx="30%" cy="22%" r="80%"><stop stop-color="#fff"/><stop offset=".67" stop-color="#f1f3e9"/><stop offset="1" stop-color="#9ca69b"/></radialGradient><clipPath id="fpl-clip"><circle cx="32" cy="32" r="29"/></clipPath></defs><circle cx="32" cy="32" r="29" fill="url(#fpl-white)" stroke="#dce4d8" stroke-width="1.4"/><g clip-path="url(#fpl-clip)" stroke="#24332c" stroke-linejoin="round" stroke-width="1.4"><path fill="none" d="M32 20 32 3M43 28 59 23M39 41 48 58M25 41 15 58M21 28 5 23M32 3 50 9 59 23M59 23 61 43 48 58M48 58 32 63 15 58M15 58 3 43 5 23M5 23 14 9 32 3"/><path fill="#18251f" d="m32 20 11 8-4 13H25l-4-13zM23 1l9 2 9-2-1 9-8 5-8-5zM54 13l9 8 1 11-10-2-5-9zM57 44l7-3-4 15-12 7-4-9zM7 44l-7-3 4 15 12 7 4-9zM10 13l-9 8-1 11 10-2 5-9z"/></g><ellipse cx="23" cy="14" rx="10" ry="4" fill="#fff" opacity=".48" transform="rotate(-28 23 14)"/></svg></div></div><p class="fpl-brand">FUTAA<span>.</span></p><p class="fpl-caption">Getting the pitch ready</p><div class="fpl-track"></div></div>`;
  let finished=false,deadline,releaseTimer;
  const pending=[];
  function finish(){
    if(finished)return;
    finished=true;
    clearTimeout(deadline);clearTimeout(releaseTimer);
    pending.splice(0).forEach(cancel=>cancel());
    overlay.classList.add('fpl-out');
    setTimeout(()=>{overlay.remove();style.remove();},320);
  }
  // Independent watchdog: never wait for ads, slow galleries or broken assets.
  deadline=setTimeout(finish,4500);
  document.head.appendChild(style);
  root.appendChild(overlay);
  function waitForImage(img){
    return new Promise(resolve=>{
      if(img.complete){resolve();return;}
      function done(){img.removeEventListener('load',done);img.removeEventListener('error',done);resolve();}
      pending.push(done);
      img.addEventListener('load',done,{once:true});
      img.addEventListener('error',done,{once:true});
      if(img.complete)done();
    });
  }
  function ready(){
    if(finished)return;
    const important=Array.from(document.images).filter(img=>{
      if(img.loading==='lazy')return false;
      try{if(new URL(img.currentSrc||img.src,location.href).origin!==location.origin)return false;}catch(_){return false;}
      if(img.getAttribute('fetchpriority')==='high')return true;
      const rect=(img.hidden&&img.parentElement?img.parentElement:img).getBoundingClientRect();
      return rect.width>0&&rect.height>0&&rect.bottom>0&&rect.top<innerHeight;
    });
    Promise.all(important.map(waitForImage)).then(()=>{
      if(!finished)releaseTimer=setTimeout(finish,Math.max(0,240-(performance.now()-start)));
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
  window.addEventListener('pagehide',finish,{once:true});
  window.addEventListener('pageshow',e=>{if(e.persisted)finish();});
})();
