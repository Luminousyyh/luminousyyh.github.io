// Original silver tabby. The eyes share a gaze target but each lid can move independently.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const scene = document.querySelector('#scene');
  const brand = document.querySelector('.brand');
  const art = `<svg viewBox="0 0 64 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" shape-rendering="crispEdges">
  <g class="reader-tail">
    <path fill="#46474a" d="M16 47H6v-2H3v-3H1v-8h2v-4h3v-2h5v2h2v5h-2v2H9v3h9Z"/>
    <path fill="#b7babb" d="M15 45H7v-2H5v-2H3v-6h2v-3h3v7H7v3h8Z"/>
    <path fill="#64686c" d="M3 37h5v2H3zm3 5h4v3H6z"/>
  </g>
  <g class="reader-body">
    <path fill="#4a4745" d="M16 32h32v5h3v11H13V37h3Z"/>
    <path fill="#b5b6b3" d="M18 34h28v5h3v7H15v-7h3Z"/>
    <path fill="#faf4e7" d="M24 37h16v4h-2v6H26v-6h-2Z"/>
    <g class="reader-head">
      <g class="cat-ear ear-left">
        <path fill="#423f3e" d="M11 21V6h1V3h2V1h4v2h3v2h3v2h2v3h3v8Z"/>
        <path fill="#a7a9ab" d="M13 20V6h1V4h4v1h2v2h3v2h2v3h2v6Z"/>
        <path fill="#e9a197" d="M15 17V7h2v1h2v2h2v2h2v4Z"/>
        <path fill="#f9d3c1" d="M15 15v-4h1v1h2v2h1v2Z"/>
      </g>
      <g class="cat-ear ear-right">
        <path fill="#423f3e" d="M53 21V6h-1V3h-2V1h-4v2h-3v2h-3v2h-2v3h-3v8Z"/>
        <path fill="#a7a9ab" d="M51 20V6h-1V4h-4v1h-2v2h-3v2h-2v3h-2v6Z"/>
        <path fill="#e9a197" d="M49 17V7h-2v1h-2v2h-2v2h-2v4Z"/>
        <path fill="#f9d3c1" d="M49 15v-4h-1v1h-2v2h-1v2Z"/>
      </g>
      <path fill="#433f3d" d="M10 20h2v-3h3v-3h4v-3h5V9h16v2h5v3h4v3h3v3h2v5h2v6h-2v3h-3v3h-4v2h-5v2H22v-2h-5v-2h-4v-3h-3v-3H8v-6h2Z"/>
      <path fill="#c3c5c4" d="M12 20h2v-2h3v-3h4v-3h5v-1h12v1h5v3h4v3h3v2h2v5h2v6h-2v2h-3v3h-4v2h-5v1H24v-1h-5v-2h-4v-3h-3v-2h-2v-6h2Z"/>
      <path fill="#a0a3a5" d="M12 21h5v-3h3v-3h5v4h-3v2h-4v6h-4v4h-4v-6h2Zm40 0h-5v-3h-3v-3h-5v4h3v2h4v6h4v4h4v-6h-2Z"/>
      <path fill="#56585b" d="M23 12h4v3h2v2h1v-6h4v6h1v-2h2v-3h4v3h-2v3h-2v2h-3v-1h-4v1h-3v-2h-2v-3h-2Z"/>
      <path fill="#65666a" d="M14 18h5v1h2v2h-5v-1h-2zm-3 6h5v2h2v2h-4v-1h-4v-2h1zm2 7h6v2h-3v2h-2v-2h-1zm37-13h-5v1h-2v2h5v-1h2zm3 6h-5v2h-2v2h4v-1h4v-2h-1zm-2 7h-6v2h3v2h2v-2h1Z"/>
      <path fill="#faf5e9" d="M30 25h4v3h3v2h5v2h4v3h-3v2h-4v2H25v-2h-4v-2h-3v-3h4v-2h5v-2h3Z"/>
      <path fill="#ebaa99" d="M16 29h5v2h-5zm27 0h5v2h-5Z"/>
      <g class="reader-eye eye-a">
        <path fill="#292b29" d="M18 23h1v-2h7v1h1v6h-2v1h-5v-1h-2Z"/>
        <path fill="#93ae78" d="M19 23h7v4h-1v1h-5v-1h-1Z"/>
        <g class="reader-gaze"><path fill="#20211e" d="M21 22h3v6h-3Z"/><path fill="#fffef2" d="M20 22h2v2h-2Z"/></g>
      </g>
      <g class="reader-eye eye-b">
        <path fill="#292b29" d="M46 23h-1v-2h-7v1h-1v6h2v1h5v-1h2Z"/>
        <path fill="#93ae78" d="M45 23h-7v4h1v1h5v-1h1Z"/>
        <g class="reader-gaze"><path fill="#20211e" d="M40 22h3v6h-3Z"/><path fill="#fffef2" d="M39 22h2v2h-2Z"/></g>
      </g>
      <path fill="#bc7068" d="M30 29h4v1h-1v1h-2v-1h-1Z"/>
      <path class="reader-mouth" fill="#59413b" d="M31 31h2v2h2v-1h1v2h-3v-1h-2v1h-3v-2h1v1h2Z"/>
      <path fill="none" stroke="#514947" stroke-width=".9" shape-rendering="geometricPrecision" stroke-linecap="round" d="M17 30 4 28m14 4L4 34m15 0-10 4m38-8 13-2m-14 4 14 2m-15 0 10 4"/>
    </g>
    <g class="reader-hand left-paw">
      <path fill="#514947" d="M11 43h2v-3h3v-1h5v1h2v3h1v5h-2v1H13v-1h-2Z"/>
      <path fill="#f9f4e9" d="M13 43h2v-2h6v2h1v4h-9Z"/><path fill="#b8afa4" d="M15 45h1v2h-1zm4 0h1v2h-1Z"/>
    </g>
    <g class="reader-hand right-paw">
      <path fill="#514947" d="M53 43h-2v-3h-3v-1h-5v1h-2v3h-1v5h2v1h9v-1h2Z"/>
      <path fill="#f9f4e9" d="M51 43h-2v-2h-6v2h-1v4h9Z"/><path fill="#b8afa4" d="M49 45h-1v2h1zm-4 0h-1v2h1Z"/>
      <path class="paw-bean" fill="#de948c" d="M44 44h1v-1h3v1h1v2h-5Zm-1-2h1v1h-1zm3-1h1v1h-1zm3 1h1v1h-1Z"/>
    </g>
  </g>
  <path class="reader-heart" fill="#c3543d" d="M1 10h4v2h2v-2h4v5H9v2H7v2H5v-2H3v-2H1Z"/>
</svg>`;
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
      const dy=point?point.y-rect.top-rect.height*.48:0;
      const d=Math.hypot(dx,dy,65);
      r.style.setProperty('--look-x',(dx/d*1.82).toFixed(2)+'px');
      r.style.setProperty('--look-y',(dy/d*1.10).toFixed(2)+'px');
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
