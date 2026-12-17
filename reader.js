// Original pixel reader. The eyes share a gaze target but each lid can move independently.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const scene = document.querySelector('#scene');
  const brand = document.querySelector('.brand');
  const art = '<svg viewBox="0 0 40 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
    '<g class="reader-body">'+
    '<g class="reader-sprout"><path fill="#496247" d="M19 10V5h2v5zM14 3h4v1h2v3h-5V6h-2V4h-1V3zM21 5V3h2V2h2V1h5v3h-2v2h-3v1h-4z"/>'+
    '<path fill="#8eac67" d="M13 3h4v1h2v2h-4V5h-2zM22 4h2V3h2V2h3v1h-2v2h-5z"/></g>'+
    '<path fill="#a8482a" d="M8 11h3V9h18v2h3v3h2v11h-2v3h-3v3H11v-3H8v-3H6V14h2z"/>'+
    '<path fill="#df7447" d="M8 11h3V9h18v2h3v3h2v8h-2v4h-3v2H11v-2H8v-4H6v-8h2z"/>'+
    '<path fill="#f49c64" d="M11 9h16v1H11zm-3 2h3v1H8zm-2 3h2v4H6z"/>'+
    '<path fill="#fff1d2" d="M10 16h2v-2h16v2h2v8h-2v2H12v-2h-2z"/>'+
    '<g class="reader-gaze" fill="#2e251e"><g class="reader-eye eye-a"><path d="M13 17h3v5h-3z"/><path fill="white" d="M13 17h1v1h-1z"/></g>'+
    '<g class="reader-eye eye-b"><path d="M24 17h3v5h-3z"/><path fill="white" d="M24 17h1v1h-1z"/></g>'+
    '<path class="reader-mouth" d="M18 21h1v1h2v-1h1v2h-4z"/></g>'+
    '<path fill="#e99472" d="M11 22h3v1h-3zM26 22h3v1h-3z"/>'+
    '<path fill="#fff1d2" d="M16 28h8v3h-8z"/><path fill="#6b8e67" d="M18 27h4v3h-4z"/>'+
    '<g class="reader-hand left-paw"><path fill="#b65832" d="M5 24h5v2h2v5H4v-5h1z"/><path fill="#ed8652" d="M5 24h5v2h1v3H4v-3h1z"/></g>'+
    '<g class="reader-hand right-paw"><path fill="#b65832" d="M30 24h5v2h1v5h-8v-5h2z"/><path fill="#ed8652" d="M30 24h5v2h1v3h-7v-3h1z"/></g>'+
    '</g><path class="reader-heart" fill="#be5036" d="M32 8h3v1h1V8h3v4h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z"/></svg>';
  const readers=[document.querySelector('.reader-main'),document.querySelector('.reader-mini')];
  for(const r of readers) r.innerHTML=art;
  const paused=()=>reduce.matches||root.classList.contains('paused')||document.hidden;
  let frame=0, point, blink, release, reset, turn=0;
  function look() {
    frame=0;
    for(const r of readers) {
      const rect=r.getBoundingClientRect();
      if(!rect.width||rect.top>=innerHeight||rect.bottom<=0)continue;
      const dx=point?point.x-rect.left-rect.width/2:0;
      const dy=point?point.y-rect.top-rect.height*.59:0;
      const d=Math.hypot(dx,dy,65);
      r.style.setProperty('--look-x',(dx/d*1.72).toFixed(2)+'px');
      r.style.setProperty('--look-y',(dy/d*1.23).toFixed(2)+'px');
      r.style.setProperty('--tilt',(dx/d*3.6).toFixed(2)+'deg');
    }
  }
  function aim(e) {
    if(paused())return;
    point=e?{x:e.clientX,y:e.clientY}:null;
    if(!frame)frame=requestAnimationFrame(look);
  }
  function blinkNow() {
    if(paused())return;
    const twice=Math.random()<.22;
    for(const r of readers)r.classList.add('closing');
    release=setTimeout(()=>readers.forEach(r=>r.classList.remove('closing')),138);
    blink=setTimeout(blinkNow,twice?345:2400+Math.random()*3200);
  }
  function sync() {
    clearTimeout(blink);
    clearTimeout(release);
    readers.forEach(r=>r.classList.remove('closing'));
    if(paused()) {point=null;look()}
    else blink=setTimeout(blinkNow,1150);
  }
  function react() {
    clearTimeout(reset);
    const mood=['wave','wink','jump','love'][turn++%4];
    for(const r of readers)r.dataset.mood=mood;
    reset=setTimeout(()=>readers.forEach(r=>delete r.dataset.mood),1000);
  }
  window.addEventListener('pointermove',aim,{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>aim(null));
  document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')aim(null)},{passive:true});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('motionchange',sync);
  reduce.addEventListener('change',sync);
  scene.addEventListener('click',react);
  brand.addEventListener('click',react);
  sync();
})();
