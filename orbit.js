(() => {
  const scene = document.querySelector('#scene');
  const planet = scene.querySelector('.orbit');
  const gaze = planet.querySelector('.gaze');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let frame = 0, timer = 0;
  let x, y;

  function look() {
    frame = 0;
    const box = planet.getBoundingClientRect();
    if (!box.width) return;
    const dx = x - (box.left + box.width * .5);
    const dy = y - (box.top + box.height * .46);
    const distance = Math.max(box.width * .48, Math.hypot(dx, dy));
    gaze.style.transform = 'translate(' + (4 * dx / distance) + 'px, ' + (2.8 * dy / distance) + 'px)';
  }
  function center() {
    cancelAnimationFrame(frame);
    frame = 0;
    gaze.style.removeProperty('transform');
  }
  function updateActivity() {
    const resting = !inView || document.hidden || reduced.matches ||
      document.documentElement.classList.contains('winter');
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
  scene.addEventListener('scene-reset', () => {
    resetMood();
    center();
    updateActivity();
  });
  scene.addEventListener('greeting', event => {
    resetMood();
    planet.dataset.mood = event.detail;
    timer = setTimeout(resetMood, 1500);
  });
  updateActivity();
})();
