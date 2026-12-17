// The site lettering stores each pen stroke as two outlines in opposite order.
// Advance both edges together so that thin upstrokes and broad downstrokes survive.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stopped = () => document.hidden || reduced.matches || document.documentElement.classList.contains('paused');
  const ns = 'http://www.w3.org/2000/svg';

  async function bind(img) {
    const link = img.parentElement;
    const response = await fetch(img.src, {cache: 'force-cache'});
    if (!response.ok) return;
    const art = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const source = art.querySelector('path');
    if (!source) return;
    const strokes = [];
    let distance = 0;
    for (const [, outline] of source.getAttribute('d').matchAll(/M([^Z]+)Z/g)) {
      const points = outline.trim().split(/\s+/);
      if (points.length % 2) return;
      const lengths = [0];
      let length = 0;
      for (let i = 1; i < points.length / 2; i++) {
        const [x, y] = points[i].split(',');
        const [u, v] = points[i - 1].split(',');
        length += Math.hypot(x - u, y - v);
        lengths.push(length);
      }
      strokes.push({points, lengths, end: distance + length, start: distance, d:'M' + outline + 'Z'});
      distance += length + 10; // brief pen lift
    }
    if (!strokes.length || !Number.isFinite(distance)) return;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', art.documentElement.getAttribute('viewBox'));
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('fill','#402e24');
    const dry = document.createElementNS(ns, 'path'), wet = dry.cloneNode();
    svg.append(dry, wet);
    link.append(svg);
    let frame = 0, visible = false, central = false, start, index, ink;
    const canWrite = () => visible && !central && !stopped() && !link.matches(':hover,:focus-within');
    function settle() {
      cancelAnimationFrame(frame);
      frame = 0;
      link.classList.remove('inking');
    }
    function draw(now) {
      if (!canWrite()) return settle();
      start ??= now;
      const at = distance * (now - start) / 3850;
      const last = index;
      while (index < strokes.length && at >= strokes[index].end) ink += strokes[index++].d;
      if (index === strokes.length) return settle();
      if (index !== last) dry.setAttribute('d', ink);
      const {points, lengths, start:from} = strokes[index];
      let n = 1;
      while (n < lengths.length && lengths[n] < at - from) n++;
      wet.setAttribute('d', n < 2 ? '' : 'M' + points.slice(0,n).join(' ') + ' ' + points.slice(-n).join(' ') + 'Z');
      link.classList.add('inking');
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (!canWrite()) return settle();
      if (frame) return;
      start = undefined;
      index = 0;
      ink = '';
      dry.removeAttribute('d');
      frame = requestAnimationFrame(draw);
    }
    // Use viewport height for the reading band. Percentage rootMargins would
    // depend on width, so watch a horizontal band with explicit pixel margins.
    let observer;
    function track() {
      observer?.disconnect();
      const inset = Math.floor(innerHeight * .36);
      observer = new IntersectionObserver(([entry]) => {
        central = entry.isIntersecting;
        sync();
      }, {rootMargin: '-' + inset + 'px 0px'});
      observer.observe(link);
    }
    track();
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(link);
    window.addEventListener('resize', track);
    link.addEventListener('focusin', settle);
    link.addEventListener('focusout', () => requestAnimationFrame(sync));
    link.addEventListener('pointerenter', settle);
    link.addEventListener('pointerleave', sync);
    document.addEventListener('motionchange', sync);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
  }

  // The original image stays readable while loading, offline, and on any error.
  if (location.protocol !== 'file:' && 'IntersectionObserver' in window) {
    document.querySelectorAll('.pen-title img').forEach(img => bind(img).catch(() => {}));
  }
})();

