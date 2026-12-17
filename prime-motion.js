// Two views of the same 3–4–5 construction, one clock for visible figures only.
(() => {
  'use strict';
  const tr = (en, cn) => document.documentElement.lang.startsWith('zh') ? cn : en;
  const num = n => n.toLocaleString('en-US');
  const pathIcon = name => '<svg class="icon" aria-hidden="true"><use href="#'+ name +'"/></svg>';
  const map = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t);
  const svg = (body, box='0 0 320 161') => '<svg class="pm-art" aria-hidden="true" viewBox="'+box+'">'+body+'</svg>';
  const set = (el, key, value) => el.setAttribute(key, value);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const masterPaused = () => document.documentElement.classList.contains('paused') || reduced.matches;
  const clocks = new Map();
  const preferences = Array.from({length:5}, () => ({paused:false, manual:false, t:0}));
  let raf = 0, previous;
  const inView = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const c = clocks.get(target);
      if (c) c.visible = isIntersecting;
    }
    schedule();
  });
  function animate(now) {
    raf = 0;
    if (now-previous >= 32 || previous === undefined) {
      const dt = previous === undefined ? 0 : Math.min(80, now-previous);
      previous = now;
      for (const c of clocks.values()) {
        if (c.visible && c.playing) c.draw(c.pref.t += dt, dt);
      }
    }
    schedule();
  }
  function schedule() {
    if (!document.hidden && [...clocks.values()].some(c => c.visible && c.playing)) {
      if (!raf) raf = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(raf);
      previous = undefined;
      raf = 0;
    }
  }
  function register(container, index, button, label, draw) {
    const pref = preferences[index];
    const c = {pref, draw, visible:false, playing:false};
    c.sync = () => {
      c.playing = !pref.paused && (!masterPaused() || pref.manual);
      const action = c.playing ? tr('Pause','暂停') : tr('Play','播放');
      set(button, 'aria-label', action + ' · ' + label);
      button.title = action + ' · ' + label;
      button.dataset.playing = String(c.playing);
      const icon = index === 4 ? button : button.querySelector('.work-toggle');
      icon.innerHTML = pathIcon(c.playing ? 'pause' : 'play');
      schedule();
    };
    c.pause = () => { pref.paused = true; pref.manual = false; c.sync(); };
    button.onclick = () => {
      if (c.playing) c.pause();
      else { pref.paused = false; pref.manual = masterPaused(); c.sync(); }
    };
    clocks.set(container, c);
    inView.observe(container);
    c.sync();
    draw(pref.t, 0);
    return c;
  }
  function masterChanged() {
    for (const c of clocks.values()) {
      c.pref.manual = false;
      c.sync();
    }
  }
  document.addEventListener('motionchange', masterChanged);
  reduced.addEventListener('change', masterChanged);
  document.addEventListener('visibilitychange', schedule);

  // A tile has area 2k². Start with two grids of side 3 and 4.
  // Rotate a unit basis by atan(3/4) to tile the square along the hypotenuse.
  const tiles = Array.from({length:25}, (_, i) => {
    const small = i < 9, j = small ? i : i-9;
    const x = small ? j%3-2.5 : j%4+.5;
    const y = small ? Math.floor(j/3)-2.5 : Math.floor(j/4)+.5;
    const u = small ? j%3+.5 : j%4+.5;
    const v = 2.5+Math.floor(j/3);
    // Fill the two near rows, then the six remaining cells beside the 3×3 block.
    const [a,b] = small ? [u,v] : [
      j<10 ? j%5+.5 : 3.5+j%2,
      j<10 ? Math.floor(j/5)+.5 : Math.floor((j-10)/2)+2.5
    ];
    return {x:x*24, y:y*24, tx:(.8*a+.6*b)*24, ty:(-3+.6*a-.8*b)*24,
      delay:(small ? 2-j%3+Math.floor(j/3) : j%4+Math.floor(j/4)+1)*127,
      color: small ? 'var(--b)' : 'var(--a)'};
  });
  const transform = (x,y,angle) => 'translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+angle.toFixed(2)+')';
  function mosaic() {
    const cell = '<rect x="-11.24" y="-11.24" width="22.48" height="22.48" rx="1.7"/>';
    return '<g stroke="var(--ink)" stroke-opacity=".24" stroke-width=".9" fill="var(--paper)" fill-opacity=".72">'+
      tiles.map(t => '<g transform="'+transform(t.x,t.y,0)+'">'+cell+'</g><g transform="'+transform(t.tx,t.ty,36.87)+'">'+cell+'</g>').join('')+
      '</g><g fill="var(--ink)" stroke="var(--ink)" stroke-linejoin="round">'+
      '<path d="M0 0V-72L96 0Z" stroke-width="1.75" fill="var(--paper)"/><path d="M0 -10H10V0" fill="none" stroke-width="1.5"/></g>'+
      '<g text-anchor="middle" font-family="var(--serif)" font-size="16" font-style="italic" fill="var(--ink)">'+
      '<text x="11" y="-34">3</text><text x="56" y="-8">4</text><text x="36" y="-27">5</text></g>'+
      tiles.map((t,i) => '<g class="pm-tile" fill="'+t.color+'" opacity="'+(.77+((i*17)%5)*.05)+'">'+cell+'</g>').join('');
  }
  function moveTiles(el) {
    const cells = [...el.querySelectorAll('.pm-tile')];
    const progress = [];
    return time => {
      const phase = time % 7400;
      const elapsed = (phase < 3700 ? phase : 7400-phase)-780;
      tiles.forEach((t,i) => {
        const f = ease((elapsed-t.delay)/1480);
        if (progress[i] === f) return;
        progress[i] = f;
        const lift = 4*f*(1-f);
        set(cells[i], 'transform', transform(t.x+(t.tx-t.x)*f+(i<9?-19:26)*lift,
          t.y+(t.ty-t.y)*f-(i<9?22:8)*lift, f*36.869898));
      });
    };
  }

  // Four compact studies above the repository links.
  function solver(el) {
    const {steps, target} = coreUpdates;
    const X = i => 19 + i*143/(steps.length-1);
    const Y = loss => 114 - 60*loss/2.6;
    const curve = steps.map(([loss],i) => X(i).toFixed(1)+','+Y(loss).toFixed(1)).join(' ');
    el.innerHTML = svg(
      '<text x="19" y="32" class="wp-title">'+tr('Task loss','任务损失')+'</text>'+
      '<path d="M19 54H162M19 84H162M19 114H162" fill="none" stroke="var(--rule)" stroke-dasharray="2 3"/>'+
      '<polyline points="'+curve+'" fill="none" stroke="var(--a)" stroke-width="1.45" stroke-linejoin="round"/>'+
      '<path class="wp-line" stroke="var(--mid)" stroke-width=".9" stroke-dasharray="3 3"/>'+
      '<circle class="wp-cursor" r="4" stroke="var(--paper)" stroke-width="1.5" fill="var(--a)"/>'+
      '<text x="19" y="137" class="wp-label"></text><text x="279" y="139" text-anchor="end" class="wp-score" fill="var(--b)"></text>'+
      '<g transform="translate(182 14)">'+map(81,i => {
        const col=i%9, row=Math.floor(i/9);
        return '<g class="wp-cell" transform="translate('+(col*11.75+Math.floor(col/3)*2)+' '+(row*11.75+Math.floor(row/3)*2)+')">'+
          '<rect width="11.1" height="11.1" rx="1" fill="currentColor" opacity=".16"/>'+
          '<text text-anchor="middle" x="5.55" y="8.55" font-size="8.9" font-weight="600" fill="currentColor"></text></g>';
      })+'</g>');
    const cursor = el.querySelector('.wp-cursor'), line = el.querySelector('.wp-line');
    const cells = [...el.querySelectorAll('.wp-cell')];
    const label = el.querySelector('.wp-label'), score = el.querySelector('.wp-score');
    let last = -1;
    return t => {
      // Sample the replay, holding on update 368 (the first solved board).
      const phase = (t+2230)%11800;
      const i = phase<7200 ? Math.floor(phase/7200*367) : phase<9250 ? 367
        : Math.min(511,368+Math.floor((phase-9250)*144/2350));
      if (last===i) return;
      last=i;
      const [loss,,,board]=steps[i];
      set(cursor,'cx',X(i)); set(cursor,'cy',Y(loss));
      set(line,'d','M'+X(i)+' 45v74');
      let correct=0;
      cells.forEach((cell,j) => {
        const hit = board[j] === target[j];
        if (hit) correct++;
        const digit = board[j] === '0' ? '·' : board[j];
        if (cell.lastElementChild.textContent !== digit) cell.lastElementChild.textContent = digit;
        cell.style.color = hit ? 'var(--b)' : 'var(--a)';
      });
      label.textContent = tr('Step ','更新 ')+(i+1)+'  ·  '+loss.toFixed(3);
      score.textContent=correct+' / 81';
    };
  }

  function network(el) {
    // Recorded handoffs at simulation ticks 22, 23, 24. Satellite positions
    // and edges are an illustration, not a reconstruction of the full graph.
    const agents = [[41,101,18],[116,57,17],[191,102,20],[267,55,22]];
    const route = agents.slice(1).map(([x,y],i) =>
      'M'+agents[i][0]+' '+agents[i][1]+'C'+(agents[i][0]+33)+' '+agents[i][1]+' '+(x-33)+' '+y+' '+x+' '+y);
    const clusters = agents.map(([x,y,id],j) => {
      const points = Array.from({length:9},(_,i) => {
        const angle = (i+.15*j)*Math.PI*2/9, r= i%2 ? 35 : 26;
        return [x+Math.cos(angle)*r,y+Math.sin(angle)*r];
      });
      return '<g stroke="var(--b)" stroke-opacity=".32" stroke-width=".9">'+
        points.map(([a,b],i)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'L'+points[(i+1)%9].join(' ')+'" fill="none"/>'+
          '<circle cx="'+a+'" cy="'+b+'" r="'+(i%3===0?3.7:2.4)+'" fill="var(--b)" fill-opacity=".45"/>').join('')+'</g>';
    }).join('');
    el.innerHTML = svg(clusters+
      route.map(d => '<path d="'+d+'" fill="none" stroke="var(--b)" stroke-opacity=".48" stroke-width="1.6" stroke-dasharray="3 3"/>').join('')+
      route.map(d => '<path class="wp-route" d="'+d+'" pathLength="1" fill="none" stroke="var(--b)" stroke-width="2.6" stroke-dasharray="1 1"/>').join('')+
      agents.map(([x,y,id])=>'<g class="wp-agent" transform="translate('+x+' '+y+')"><circle r="13" stroke="var(--b)" stroke-width="1.4"/>'+
        '<text font-size="12" font-weight="600" text-anchor="middle" y="4">'+id+'</text></g>').join('')+
      '<g class="wp-parcel"><circle r="10" fill="var(--a)" fill-opacity=".17"/><circle r="5" stroke="var(--paper)" stroke-width="1.7" fill="var(--a)"/></g>'+
      '<text x="16" y="25" class="wp-label">'+tr('Task','任务')+' #14883</text>'+
      '<text x="153" y="144" class="wp-hop" text-anchor="middle" fill="var(--b)"></text>');
    const paths = [...el.querySelectorAll('.wp-route')], lengths = paths.map(p => p.getTotalLength());
    const nodes = [...el.querySelectorAll('.wp-agent')], packet=el.querySelector('.wp-parcel');
    const caption = el.querySelector('.wp-hop');
    let last = '';
    return t => {
      const pos = ((t+950)%6800)/2000, i=Math.min(2,Math.floor(pos)), f=ease((pos-i-.12)/.76);
      const point=paths[i].getPointAtLength(lengths[i]*f);
      set(packet, 'transform','translate('+point.x+' '+point.y+')');
      set(packet, 'opacity',Math.min(1, f*8, (1-f)*8));
      paths.forEach((p,j) => set(p,'stroke-dashoffset',j<i?0:j===i?1-f:1));
      const key = i+'/'+(f===1);
      if (key===last) return;
      last=key;
      nodes.forEach((n,j) => n.classList.toggle('arrived',j<=i+Number(f===1)));
      caption.textContent = tr('Handoff','交接')+'   '+agents[i][2]+' → '+agents[i+1][2];
    };
  }

  function patch(el) {
    function terminal(x,y,title,content) {
      return '<g transform="translate('+x+' '+y+')"><rect width="119" height="82" rx="6" fill="var(--paper)" stroke="var(--mid)" stroke-width="1.1"/>'+
        '<path d="M0 22H119" stroke="var(--rule)"/><circle cx="11" cy="11" r="2.6" fill="var(--c)"/>'+
        '<text x="21" y="15" font-size="10.8" font-weight="550">'+title+'</text>'+content+'</g>';
    }
    el.innerHTML = svg(
      '<path d="M132 50C172 50 142 79 183 79M185 107C145 107 174 81 133 81" fill="none" stroke="var(--c)" stroke-width="1.5" stroke-dasharray="3 3"/>'+
      '<g class="wp-envelope"><rect x="-9" y="-6" width="18" height="12" rx="2" fill="var(--c)"/><path d="M-8 -5 0 1 8 -5" stroke="var(--paper)" fill="none"/></g>'+
      terminal(14,16,tr('Reviewer','审查者'),'<text x="10" y="42" font-size="11.3">&gt; fix sum()</text>'+
        '<g class="wp-approve"><circle cx="18" cy="63" r="8" fill="var(--b)"/><path d="m14 63 3 3 5-6" fill="none" stroke="var(--paper)" stroke-width="1.5"/>'+
        '<text x="32" y="67" fill="var(--b)" font-size="11.6">'+tr('reviewed','已审查')+'</text></g>')+
      terminal(184,39,tr('Worker','执行者'),map(2,i => '<g class="wp-diff" transform="translate(6 '+(28+i*24)+')" fill="var(--'+(i?'b':'a')+')">'+
        '<rect width="107" height="21" rx="2" opacity=".12"/><text x="6" y="15" font-size="12">'+(i?'+ a + b':'− a − b')+'</text></g>'))+
      '<text x="17" y="138" class="wp-example"></text>');
    const parcel=el.querySelector('.wp-envelope'), tick=el.querySelector('.wp-approve'),
      caption=el.querySelector('.wp-example'), rows=[...el.querySelectorAll('.wp-diff')];
    const actions=[tr('Delegate','委派'),tr('Patch','修改'),tr('Check diff','检查差异'),tr('Reviewed','审查完成')];
    let last = -1;
    return t => {
      const u=((t+3400)%7800)/1000;
      const phase=u<2?0:u<4?1:u<6?2:3;
      const f=ease((u%2-.12)/1.7);
      const x=phase===0?132+52*f:184-51*f, y=phase===0?50+29*ease(f):107-26*ease(f);
      set(parcel,'transform','translate('+x+' '+y+')');
      set(parcel,'opacity',phase%2?0:Math.min(1,f*9,9-9*f));
      set(tick,'opacity',ease((u-6)*4));
      rows.forEach((r,i)=>set(r,'opacity',.1+.9*ease((u-2.1-i*.57)*2.1)));
      if (last!==phase) {
        last=phase;
        caption.textContent=tr('Example','示意')+'  /  '+actions[phase];
      }
    };
  }

  function squarePreview(el) {
    el.innerHTML = svg('<g transform="translate(57 99) scale(.52)">'+mosaic()+'</g>'+
      '<text x="164" y="52" font-family="var(--serif)" font-style="italic" font-size="22"><tspan fill="var(--b)">3²</tspan> + <tspan fill="var(--a)">4²</tspan> = 5²</text>'+
      '<path d="M164 65H283" stroke="var(--rule)"/><text x="164" y="86" class="wp-k"></text>'+
      '<text x="164" y="110" class="wp-sum" fill="var(--d)"></text>');
    const draw=moveTiles(el), label=el.querySelector('.wp-k'), value=el.querySelector('.wp-sum');
    let last;
    return t => {
      draw(t);
      const k=30*(Math.floor(t/3700)%10+1);
      if (k===last) return;
      last=k;
      label.textContent='k = '+k;
      value.textContent='50k² = '+num(50*k*k);
    };
  }

  const repos = document.querySelector('#repos');
  function mountProjects() {
    for (const [el] of clocks) {
      if (el.isConnected) continue;
      inView.unobserve(el);
      clocks.delete(el);
    }
    const descriptions = [
      tr('CoRe training loss and the predicted Sudoku','CoRe 训练损失与数独预测'),
      tr('Sentifox task 14883 on a schematic network','Sentifox 任务 14883 交接，网络为示意'),
      tr('wb-exec example patch and review','wb-exec 补丁与审查示例'),
      tr('Prime Triples, rearranging square tiles','素数三元组，重排方格')
    ];
    repos.querySelectorAll('[data-preview]').forEach(el => {
      const i=+el.dataset.preview;
      const draw=[solver,network,patch,squarePreview][i](el);
      el.insertAdjacentHTML('beforeend','<span class="work-toggle"></span>');
      el.hidden=false;
      register(el,i,el,descriptions[i],draw);
    });
  }
  new MutationObserver(mountProjects).observe(repos,{childList:true});
  mountProjects();

  // The second paper. Keep the same k when switching between the first two views.
  const fig = document.querySelector('#prime-motion');
  const {N,rows} = primeCounts;
  const get = s => fig.querySelector(s);
  const stage = get('.pm-stage'), slider = get('#pm-range');
  let scene=0, row=3, sample=0, setIndex=0, sumIndex=4, elapsed=0, paint, motion, clock;
  const energySets = [[2,4,6,8,10],[2,4,8,16,32]].map(values => {
    const bins = new Map();
    for (const a of values) for (const b of values) {
      if (!bins.has(a+b)) bins.set(a+b,[]);
      bins.get(a+b).push([a,b]);
    }
    const sums=[...bins.keys()].sort((a,b)=>a-b);
    const collisions=sums.reduce((n,s)=>n+bins.get(s).length**2,0);
    return {values, sums, bins, collisions};
  });
  function pick(i) {
    clock.pause();
    if (scene===2) sumIndex=i;
    else row=i;
    elapsed=0;
    update();
  }
  function shift(by) {
    const n = scene===2 ? energySets[setIndex].sums.length : rows.length;
    pick(((scene===2?sumIndex:row)+by+n)%n);
  }
  function update() {
    const value = scene===2 ? energySets[setIndex].sums[sumIndex] : rows[row].k;
    slider.value = scene===2 ? sumIndex : value;
    const readout=(scene===2?'s':'k')+' = '+value;
    set(slider,'aria-valuetext',readout);
    get('.pm-value').textContent=readout;
    paint();
  }
  function geometry() {
    stage.innerHTML = '<div class="pm-geometry"><div class="pm-tiles">'+svg(mosaic(),'-82 -179 260 286')+'</div>'+
      '<div class="pm-math"><div class="pm-equation"><span>3²</span> + <span>4²</span> = 5²</div>'+
      '<div class="pm-scale"><span>× 2k²</span></div>'+
      '<div class="pm-equation"><span>18k²</span> + <span>32k²</span> = 50k²</div>'+
      '<div class="pm-eval"></div><div class="pm-bar"><i></i><i></i></div>'+
      '<div class="pm-remainder"></div></div></div>';
    motion=moveTiles(stage);
    motion(preferences[4].t);
    paint=() => {
      const sq=rows[row].k**2;
      get('.pm-eval').textContent=num(18*sq)+' + '+num(32*sq)+' = '+num(50*sq);
      get('.pm-remainder').textContent='N − 50k² = '+num(N-50*sq);
      stage.querySelectorAll('.pm-bar i').forEach((el,i) => el.style.width=100*[18,32][i]*sq/N+'%');
    };
    get('figcaption').textContent=tr(
      'Each tile stands for 2k². The 9 green and 16 orange tiles fill the square on the longest side. After both shifts, the two shared prime expressions sum to N − 50k².',
      '每格代表 2k²。9 个绿格和 16 个橙格刚好拼成斜边上的正方形。扣除两项位移后，左右两侧共用的两个素数表达式之和为 N − 50k²。');
  }

  function triples() {
    const sides=[tr('Left','左侧'),tr('Right','右侧')];
    const max = Math.max(...rows.flatMap(r=>[r.left,r.right]));
    stage.innerHTML='<div class="pm-counts"><div class="pm-plot"><div class="pm-key">'+
      sides.map((name,i)=>'<span>'+name+' <b></b></span>').join('')+'</div>'+
      '<div class="pm-columns">'+rows.map(r => '<button type="button" aria-label="k = '+r.k+', '+sides[0]+' '+r.left+', '+sides[1]+' '+r.right+'">'+
        '<span><i style="height:'+100*r.left/max+'%"></i><i style="height:'+100*r.right/max+'%"></i></span>'+r.k+'</button>').join('')+
      '</div></div><div class="pm-witness"><div class="pm-pair">'+
      '<span>'+tr('Prime triples','素数三元组')+'</span><button type="button" class="pm-another">'+tr('Another pair','换一对')+' ↻</button></div>'+
      sides.map((side,i) => '<div class="pm-side"><div><b>'+side+'</b> <span></span></div>'+
        ['a − 32k²','N − a − 18k²',i?'N − a':'a'].map(expr=>'<div><em>'+expr+'</em><strong></strong></div>').join('')+'</div>').join('')+
      '</div></div>';
    const keys=stage.querySelectorAll('.pm-key b'), columns=stage.querySelectorAll('.pm-columns button');
    const examples=stage.querySelectorAll('.pm-side');
    columns.forEach((btn,i) => btn.onclick=()=>pick(i));
    get('.pm-another').onclick=() => {
      sample=(sample+1)%rows[row].samples.length;
      pick(row);
    };
    paint=() => {
      const {k,left,right,samples}=rows[row];
      columns.forEach((b,i)=>set(b,'aria-pressed',i===row));
      keys.forEach((key,i) => key.textContent=num(i?right:left));
      examples.forEach((section,i) => {
        const a=samples[sample][i], values=[a-32*k*k,N-a-18*k*k,i?N-a:a];
        section.querySelector('span').textContent='a = '+num(a);
        section.querySelectorAll('strong').forEach((s,j)=>s.textContent=num(values[j]));
      });
    };
    get('figcaption').textContent=tr(
      'Exact counts for N/3 ≤ a ≤ 2N/3. Both sides use the same k but may use different a. The remaining allowed multiples of 30 (330–930) all give zero because N − 50k² < 0. This is one finite example.',
      '穷举 N/3 ≤ a ≤ 2N/3 得到的精确计数。左右共用 k，允许各取不同的 a。其余合法的 30 倍数（330 至 930）都有 N − 50k² < 0，计数均为零。这里只展示一个有限算例。');
  }

  function energy() {
    const {values,sums,bins,collisions}=energySets[setIndex];
    const total=values.length**4;
    stage.innerHTML='<div class="pm-energy"><div class="pm-grid"><span>+</span>'+
      values.map(a=>'<span>'+a+'</span>').join('')+
      values.map(a=>'<span>'+a+'</span>'+values.map(b => '<button type="button" aria-label="'+a+' + '+b+' = '+(a+b)+'" data-sum="'+(a+b)+'">'+(a+b)+'</button>').join('')).join('')+
      '</div><div class="pm-summary"><div class="pm-sets">'+
      [tr('Arithmetic','等差数列'),tr('Doubling','等比数列')].map((label,i)=>'<button type="button" aria-pressed="'+(i===setIndex)+'">'+label+'</button>').join('')+
      '</div><div class="pm-r"></div><div class="pm-match"></div>'+
      '<div class="pm-bins">'+sums.map(s=>'<button type="button" aria-label="r('+s+') = '+bins.get(s).length+'"><i style="height:'+bins.get(s).length*20+'%"></i></button>').join('')+
      '</div><div class="pm-chance">Pr(a + b = c + d)</div><div class="pm-prob">'+collisions+' / '+total+' = '+(100*collisions/total).toFixed(1)+'%</div></div></div>';
    const grid=stage.querySelectorAll('.pm-grid button'), bars=stage.querySelectorAll('.pm-bins button');
    grid.forEach(b=>b.onclick=()=>pick(sums.indexOf(+b.dataset.sum)));
    bars.forEach((b,i)=>b.onclick=()=>pick(i));
    stage.querySelectorAll('.pm-sets button').forEach((btn,i)=>btn.onclick=()=>{
      if (i===setIndex) return;
      clock.pause();
      setIndex=i;
      sumIndex=energySets[i].sums.indexOf(12);
      mountScene();
      stage.querySelectorAll('.pm-sets button')[i].focus({preventScroll:true});
    });
    paint=()=>{
      const s=sums[sumIndex], pairs=bins.get(s);
      grid.forEach(b=>set(b,'aria-pressed',+b.dataset.sum===s));
      bars.forEach((b,i)=>set(b,'aria-pressed',i===sumIndex));
      get('.pm-r').textContent='r('+s+') = '+pairs.length+tr(pairs.length===1?' ordered pair':' ordered pairs',' 个有序对');
      get('.pm-match').textContent=pairs[0].join(' + ')+' = '+(pairs.length>1?pairs[Math.floor(pairs.length/2)].join(' + ')+' = ':'')+s;
    };
    get('figcaption').textContent=tr(
      'Two toy sets of five even numbers illustrate additive energy. Draw a, b, c, d independently and uniformly with replacement. The probability of equal sums is Σ r(s)² / 5⁴. Neither set represents measured exceptions.',
      '两组各含五个偶数的示例用于说明加法能量。独立、均匀、有放回地抽取 a、b、c、d，两对和相等的概率是 Σ r(s)² / 5⁴。两组数均为示例，未使用实测例外集。');
  }
  function mountScene() {
    elapsed=0;
    motion=null;
    get('.pm-tabs').querySelectorAll('button').forEach((b,i)=>set(b,'aria-pressed',i===scene));
    get('.pm-meta').textContent=scene===2?'|A| = 5':'N = '+num(N);
    slider.min=scene===2?0:rows[0].k;
    slider.max=scene===2?energySets[setIndex].sums.length-1:rows.at(-1).k;
    slider.step=scene===2?1:30;
    set(slider,'aria-label',scene===2?tr('Pair sum','两数之和'):tr('Square shift parameter k','平方位移参数 k'));
    [geometry,triples,energy][scene]();
    update();
  }
  function mountPaper() {
    const labels=[tr('Square shifts','平方位移'),tr('Prime triples','素数三元组'),tr('Additive energy','加法能量')];
    set(fig,'aria-label',tr('Shared square shifts and additive energy','共同平方位移与加法能量'));
    get('.pm-tabs').innerHTML=labels.map(label=>'<button type="button">'+label+'</button>').join('')+'<span class="pm-meta"></span>';
    get('.pm-tabs').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
      if (scene!==i) {scene=i;mountScene();}
    });
    set(get('.pm-prev'),'aria-label',tr('Previous value','上一个值'));
    set(get('.pm-next'),'aria-label',tr('Next value','下一个值'));
    get('.pm-prev').onclick=()=>shift(-1);
    get('.pm-next').onclick=()=>shift(1);
    slider.oninput=()=>pick(scene===2?+slider.value:rows.findIndex(r=>r.k===+slider.value));
    mountScene();
    fig.hidden=false;
    clock=register(fig,4,get('.pm-toggle'),tr('Paper animation','论文动画'),(t,dt)=>{
      if (motion) motion(t);
      elapsed+=dt;
      const interval=[3700,3900,1850][scene];
      if (elapsed<interval) return;
      elapsed-=interval;
      if (scene===2) sumIndex=(sumIndex+1)%energySets[setIndex].sums.length;
      else row=(row+1)%rows.length;
      update();
    });
  }
  mountPaper();
  new MutationObserver(mountPaper).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

