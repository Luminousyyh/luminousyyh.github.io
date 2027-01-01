// Four foreground layers, then the shared background at 5 m.
// The inserted object is composited before a layer at the same depth.
(() => {
  const lab = document.getElementById('visibility-lab');
  if (!lab) return;
  const node = name => lab.querySelector('#ray-' + name);
  const slider = node('depth'), plot = node('plot');
  const rays = {p:[18,6,54,2,20], q:[2,54,6,18,20]};
  const x = d => 44 + 74 * d;
  const y = t => 148 - 1.34 * t;
  const remaining = (ray, d) => ray.reduce((sum, mass, i) => sum + (i+1 < d ? 0 : mass), 0);
  function draw() {
    const depth = slider.valueAsNumber;
    const px = x(depth);
    const ys = [];
    for (const [id, masses] of Object.entries(rays)) {
      const t = remaining(masses, depth), py = y(t);
      ys.push(py);
      const dot = node(id+'-dot');
      dot.setAttribute('cx', px);
      dot.setAttribute('cy', py);
      node(id).value = t + '%';
    }
    node('cursor').setAttribute('d','M'+px+' 5V149');
    const gap = node('gap');
    gap.setAttribute('x',x(Math.max(0,Math.ceil(depth)-1)));
    gap.setAttribute('y',Math.min(...ys));
    gap.setAttribute('height',Math.abs(ys[1]-ys[0]));
    node('value').value = depth.toFixed(1) + ' m';
    slider.setAttribute('aria-valuetext', node('value').value+', P '+node('p').value+', Q '+node('q').value);
  }
  function move(event) {
    const matrix = plot.getScreenCTM();
    if (!matrix) return;
    const pos = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    slider.value = Math.round(10*(pos.x - x(0))/74)/10;
    draw();
  }
  plot.addEventListener('pointerdown',event => {
    if (event.button !== 0 || !event.isPrimary) return;
    plot.setPointerCapture(event.pointerId);
    move(event);
  });
  plot.addEventListener('pointermove',event => {
    if (plot.hasPointerCapture(event.pointerId)) move(event);
  });
  slider.addEventListener('input',draw);
  node('reset').addEventListener('click',() => {slider.value = '2.5';draw()});
  draw();
})();
