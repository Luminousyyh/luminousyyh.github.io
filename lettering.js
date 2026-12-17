// A single line of pen lettering. Curves are in writing order, before the
// slant of the hand is applied. Each array entry begins with a pen lift.
(() => {
  const button = document.querySelector('#inscription');
  const svg = button.querySelector('svg');
  const ns = svg.namespaceURI;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const strokes = [
    // Batter
    [0, 0, 'M-10 -18 C-18 -20 -13 -31 -2 -37 C9 -43 20 -45 22 -50 C19 -40 15 -17 14 -8 C12 4 4 5 2 1 C-2 -5 11 -10 17 -7', 45],
    [0, 0, 'M6 -40 C20 -53 48 -61 48 -45 C48 -34 36 -27 24 -26 C32 -27 51 -29 47 -14 C42 3 18 4 19 -4 Q20 -8 27 -7', 24],
    [51, 0, 'M19 -19 C17 -27 4 -21 1 -8 C-2 6 11 1 20 -21 C17 -14 14 0 18 0 Q25 0 36 -20 L44 -43 C40 -34 30 -10 31 -3 C32 5 43 1 55 -22 L62 -41 C59 -34 48 -8 51 -3 C54 4 80 -18 76 -22 C72 -27 62 -12 67 -3 C70 2 79 -1 85 -9 C91 -16 92 -21 90 -22 C87 -23 86 -16 94 -16 Q98 -16 101 -19 C96 -14 93 -6 93 -1 Q95 -8 99 -13 Q103 -20 109 -18 Q112 -17 114 -20', 40],
    [51, 0, 'M26 -27 Q41 -30 70 -31', 100],
    // my
    [187, 0, 'M-3 -13 Q4 -21 8 -20 L3 -1 C7 -7 19 -26 20 -19 Q20 -15 16 -2 C26 -19 33 -25 32 -18 Q25 3 33 0 Q40 -2 48 -19 C41 -2 43 11 64 -21 C61 -10 60 10 54 22 C48 36 34 37 37 26 C40 15 60 7 73 -7', 103],
    // heart
    [282, 0, 'M-8 -12 C9 -22 23 -44 21 -51 C18 -58 8 -41 5 -23 L1 -1 C8 -11 21 -28 19 -18 C17 -11 11 0 19 0 C25 0 43 -17 39 -21 C34 -26 24 -7 31 -1 C35 2 42 -4 48 -10', 21],
    [328, 0, 'M19 -18 C14 -27 0 -18 1 -4 C2 5 13 -3 20 -22 C16 -11 15 -4 17 -2 Q21 2 29 -13 Q35 -24 31 -22 C27 -20 30 -14 36 -16 L40 -18 L35 -1 C38 -10 45 -20 49 -20 Q55 -15 62 -26 L68 -42 C62 -27 55 -6 58 -2 Q62 3 75 -6', 38],
    [328, 0, 'M48 -27 Q57 -28 79 -29', 45],
    [407, 0, 'M0 -4 Q4 -4 1 3 Q0 7 -5 11', 166],
    // three
    [423, 0, 'M-5 -13 Q3 -21 12 -43 C7 -27 0 -8 3 -3 C6 3 15 -3 25 -19 C38 -37 43 -52 38 -50 C32 -48 27 -36 24 -20 L20 -1 C31 -17 45 -30 38 -14 C34 -4 34 4 44 -3 Q53 -12 54 -21 C49 -22 48 -15 57 -15 Q61 -15 64 -19 L58 -1 Q66 -20 74 -19 C77 -18 72 -14 71 -10 C78 -13 87 -22 81 -23 C75 -24 66 -4 75 0 C83 3 107 -21 101 -22 C94 -26 85 -4 94 -1 Q100 2 111 -5', 55],
    [423, 0, 'M-5 -28 L24 -30', 43],
    [543, 0, 'M-3 -11 Q4 -12 10 -12', 46],
    // person
    [564, 0, 'M-3 -12 Q4 -17 9 -23 C5 -8 3 13 0 27 C4 10 9 -21 20 -21 C31 -21 21 2 12 -1 Q9 -2 9 -5 C14 4 27 -1 39 -14 C51 -29 34 -25 32 -10 C31 3 44 1 51 -7 Q60 -18 57 -22 C53 -23 52 -14 61 -16 L67 -19 L61 -1 Q71 -22 76 -20 Q80 -18 83 -20', 28],
    [646, 0, 'M12 -19 C12 -25 6 -20 5 -15 C4 -9 14 -3 6 0 C3 1 -3 0 -2 -4 C1 -8 7 4 18 -10 Q21 -17 28 -21 C19 -20 14 1 25 0 C37 -1 40 -23 30 -21 C26 -21 29 -13 39 -14 Q44 -15 49 -22 L43 -1 C51 -11 64 -30 61 -17 C58 -8 54 2 63 -2 L69 -6', 53],
    [713, 0, 'M5 -38 Q6 -34 1 -27', 39],
    [719, 0, 'M18 -17 C14 -27 0 -19 1 -5 C2 7 20 -6 31 -50 C27 -41 14 -9 18 -3 Q20 1 32 -6', 102],
    // god
    [773, 0, 'M19 -18 C16 -26 3 -19 2 -6 C1 9 18 -8 21 -21 Q19 -9 15 10 C8 40 -10 39 -7 26 C-5 17 22 4 31 -11 C37 -23 43 -24 37 -21 C29 -17 25 3 38 0 C50 -3 51 -24 40 -21 Q36 -11 56 -16', 21],
    [827, 0, 'M19 -17 C12 -28 -2 -13 2 -3 C6 6 21 -11 32 -51 C28 -40 15 -9 20 -3 C23 1 29 -3 36 -6 Q47 -12 55 -9', 0]
  ];

  // Sample each real pen movement once. The downstroke takes more ink
  // than the returning hairline. Store the two edges for progressive drawing.
  function trace([origin, base, curve, pause]) {
    const guide = document.createElementNS(ns, 'path');
    guide.setAttribute('d', curve);
    const length = guide.getTotalLength();
    const count = Math.ceil(length / .96);
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const p = guide.getPointAtLength(length * i / count);
      const x = origin + p.x - .54 * p.y;
      const y = base + p.y * 1.075 - .008 * x + 1.35 * Math.sin(x / 47) + .56 * Math.sin(x / 16);
      pts.push({ x: x + 13, y: y + 70 });
    }
    const edge = (x, y) => x.toFixed(2) + ',' + y.toFixed(2);
    const front = [], back = [];
    for (let i = 0; i <= count; i++) {
      const prev = pts[Math.max(0,i-1)], next = pts[Math.min(count,i+1)];
      const dx = next.x - prev.x, dy = next.y - prev.y;
      const n = Math.hypot(dx,dy) || 1;
      const pressure = Math.max(0, dy/n);
      const taper = Math.min(1, (i + .4)/4, (count - i + .35)/5);
      const r = (.9 + 1.64 * pressure + .13 * Math.sin(.21 * i)) * Math.sqrt(taper);
      const { x, y } = pts[i];
      front.push(edge(x - r*dy/n, y + r*dx/n));
      back.unshift(edge(x + r*dy/n, y - r*dx/n));
    }
    const line = document.createElementNS(ns, 'path');
    (origin > 407 ? ending : svg).append(line);
    function paint(progress) {
      const end = Math.max(1, Math.round(progress * count) + 1);
      line.setAttribute('d','M' + front.slice(0,end).join(' ') + ' ' + back.slice(-end).join(' ') + 'Z');
    }
    const left = Math.min(...pts.map(p => p.x)), right = Math.max(...pts.map(p => p.x));
    return { line, paint, left, right, duration: Math.max(62, length * 1.22), pause };
  }
  const ending = document.createElementNS(ns, 'g');
  const pen = strokes.map(trace);
  svg.append(ending);
  // Keep the letters legible in the narrow left column on tablets.
  const narrow = matchMedia('(min-width: 741px) and (max-width: 1030px)');
  function fit() {
    svg.setAttribute('viewBox', narrow.matches ? '0 0 530 196' : '0 0 906 114');
    ending.setAttribute('transform', narrow.matches ? 'translate(-380 81)' : 'translate(0 0)');
  }
  fit();
  narrow.addEventListener('change', fit);
  const text = button.querySelector('span');
  text.classList.add('visually-hidden');
  svg.removeAttribute('hidden');
  function localize() {
    button.title = document.documentElement.lang === 'zh-CN'
      ? '点击重写，左右拖动控制笔迹' : 'Click to replay or drag to control the pen';
  }
  localize();
  document.querySelector('#lang').addEventListener('click',localize);

  const readTime = 4700, fadeTime = 550;
  let duration = 0;
  for (const s of pen) {
    s.start = duration;
    duration += s.duration + s.pause;
  }
  let frame, timer, pointer, inView = true, dragged = false;
  function renderAt(ms) {
    for (const stroke of pen) {
      const t = ms >= duration ? 1 : Math.max(0, Math.min(1, (ms - stroke.start)/stroke.duration));
      if (t === stroke.progress) continue;
      stroke.progress = t;
      if (t === 0) stroke.line.removeAttribute('d');
      else stroke.paint(t - .033 * Math.sin(2 * Math.PI * t));
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    button.classList.remove('fading');
  }
  function autoplay() {
    return inView && !document.hidden && !reduced.matches &&
      !document.documentElement.classList.contains('paused');
  }
  function write(from = 0, manual = false) {
    stop();
    if (reduced.matches || (!manual && !autoplay())) {
      renderAt(duration);
      return;
    }
    const start = performance.now() - from;
    function draw(now) {
      const elapsed = now - start;
      renderAt(elapsed);
      if (elapsed < duration) frame = requestAnimationFrame(draw);
      else if (autoplay()) {
        timer = setTimeout(() => {
          button.classList.add('fading');
          timer = setTimeout(() => write(), fadeTime);
        }, readTime);
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    if (!pointer) write();
  }
  document.addEventListener('motionchange', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === inView) return;
      inView = entry.isIntersecting;
      sync();
    }).observe(button);
  }

  // A tap replays the phrase. A horizontal drag moves the pen both ways.
  // Match the pointer to each stroke’s span, including the tablet line break.
  function seek(event) {
    const box = svg.getBoundingClientRect();
    const second = narrow.matches && event.clientY > box.top + box.height * .53;
    const x = (event.clientX - box.left) / box.width * svg.viewBox.baseVal.width + (second ? 380 : 0);
    const range = narrow.matches ? (second ? [9,pen.length] : [0,9]) : [0,pen.length];
    let value = pen[range[0]].start;
    for (let i = range[0]; i < range[1]; i++) {
      const stroke = pen[i];
      if (x < stroke.left) break;
      if (x >= stroke.right) value = stroke.start + stroke.duration;
      else {
        const progress = (x - stroke.left)/(stroke.right - stroke.left);
        value = stroke.start + stroke.duration * progress;
        break;
      }
    }
    pointer.ms = value;
    renderAt(value);
  }
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || reduced.matches) return;
    pointer = { x: event.clientX, id: event.pointerId };
    dragged = false;
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (!dragged && Math.abs(event.clientX - pointer.x) < 6) return;
    if (!dragged) {
      dragged = true;
      stop();
      button.classList.add('scrubbing');
    }
    seek(event);
  });
  button.addEventListener('lostpointercapture', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const ms = pointer.ms;
    pointer = null;
    button.classList.remove('scrubbing');
    if (dragged) write(ms, true);
  });
  button.addEventListener('click', event => {
    if (!dragged || !event.detail) write(0, true);
    dragged = false;
  });
  write();
})();
