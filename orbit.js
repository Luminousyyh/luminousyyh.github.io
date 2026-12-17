(() => {
  const scene = document.querySelector('#scene');
  const planet = scene.querySelector('.orbit');
  const gaze = planet.querySelector('.gaze');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let frame = 0, timer = 0, curiosity = 0, lastTap = -Infinity, taps = 0;
  let x, y;

  function look() {
    frame = 0;
    const box = planet.getBoundingClientRect();
    if (!box.width) return;
    const dx = x - (box.left + box.width * .5);
    const dy = y - (box.top + box.height * .46);
    const distance = Math.max(box.width * .48, Math.hypot(dx, dy));
    gaze.style.transform = 'translate(' + (4 * dx / distance) + 'px, ' + (2.8 * dy / distance) + 'px)';
    const near = Math.max(0, 1 - distance / (box.width * 2));
    planet.style.transform = 'translate(' + (9 * near * dx / distance) + '%, ' +
      (6 * near * dy / distance) + '%) rotate(' + (10 * near * dx / distance) + 'deg)';
  }
  function center() {
    cancelAnimationFrame(frame);
    frame = 0;
    gaze.style.removeProperty('transform');
    planet.style.removeProperty('transform');
    clearTimeout(curiosity);
  }
  function updateActivity() {
    const resting = !inView || document.hidden || reduced.matches ||
      document.documentElement.matches('.winter,.paused');
    planet.classList.toggle('resting', resting);
    if (resting) center();
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || planet.classList.contains('resting')) return;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(look);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', center);
  window.addEventListener('blur', center);
  document.addEventListener('visibilitychange', updateActivity);
  document.addEventListener('motionchange', updateActivity);
  reduced.addEventListener('change', updateActivity);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateActivity();
    }).observe(scene);
  }
  function resetMood() {
    clearTimeout(timer);
    delete planet.dataset.mood;
  }
  scene.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || planet.classList.contains('resting')) return;
    curiosity = setTimeout(() => {
      if (planet.dataset.mood) return;
      planet.dataset.mood = 'wink';
      timer = setTimeout(resetMood, 850);
    }, 520);
  });
  scene.addEventListener('pointerleave', () => clearTimeout(curiosity));
  // Each shooting star starts on the ring and follows a short arc.
  function scatter() {
    if (planet.classList.contains('resting') || !planet.animate) return;
    const colors = ['#b55436','#bc8424','#687b53'];
    for (let i = 0; i < 9; i++) {
      const star = document.createElementNS(planet.namespaceURI, 'use');
      star.setAttribute('href','#glint');
      star.setAttribute('fill',colors[i%3]);
      star.setAttribute('stroke','none');
      const angle = (i + .28) * Math.PI * 2 / 9;
      const vx = Math.cos(angle) * (56 + i%3 * 8);
      const vy = Math.sin(angle) * 63 - 16;
      planet.append(star);
      const arc = [0,.2,.4,.6,.8,1].map(t => {
        const x = 50 + vx*(.44 + t), y = 50 + vy*(.43 + t) + 42*t*t;
        return {
          transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (135*t) + 'deg) scale(' + (.45 + .32*Math.sin(t*Math.PI)) + ')',
          opacity: Math.sin(Math.PI * t)
        };
      });
      const burst = star.animate(arc, {duration: 760 + i%3*90, easing: 'ease-out'});
      burst.onfinish = burst.oncancel = () => star.remove();
    }
  }
  scene.addEventListener('scene-reset', () => {
    taps = 0;
    resetMood();
    center();
    updateActivity();
  });
  scene.addEventListener('greeting', event => {
    resetMood();
    clearTimeout(curiosity);
    const now = performance.now();
    taps = now-lastTap < 520 ? taps+1 : 1;
    lastTap = now;
    if (taps === 3) {
      scatter();
      taps = 0;
    }
    planet.dataset.mood = event.detail;
    timer = setTimeout(resetMood, 1500);
  });
  updateActivity();
})();
