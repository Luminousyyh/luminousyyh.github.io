// A trace from the paper and a separate, illustrative training diagram.
(() => {
  const fig = document.querySelector('#core-motion');
  if (!fig || typeof coreExample === 'undefined') return;
  const {q, boards, target, clues} = coreExample;
  const $ = s => fig.querySelector(s);
  const root = document.documentElement, motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tr = (en, zh) => root.lang.startsWith('zh') ? zh : en;
  const range = $('input'), play = $('.cm-toggle'), next = $('.cm-next'), prev = $('.cm-prev');
  const ids = [0,1,2], end = q.length - 1;
  const read = ids.map(i => {
    const at = q.findIndex((v,t) => t>0 && v[i]>0 && q[t-1][i]>0);
    return at<0 ? end : at;
  });
  const best = (list, value) => list.reduce((a,b) => value(b)>value(a) ? b : a);
  const mistakes = s => [...s].reduce((n,v,j) => n + (target[j]!==v), 0);
  let training = false, step = motion.matches ? end : 0, ticking = !motion.matches;
  let visible = false, timer = 0, manual = false;
  const max = () => training ? 5 : end;
  const fmt = k => String(k).padStart(2,'0');
  const svg = (w,h,body) => '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+body+'</svg>';
  function board(s) {
    let out = '';
    for (let j=0; j<81; j++) {
      const x=j%9*12, y=Math.floor(j/9)*12;
      const fixed=clues[j]!=='0', wrong=s[j]!==target[j] && s[j]!=='0';
      const color=wrong?'var(--a)':fixed?'var(--ink)':'var(--b)';
      if (fixed || wrong) out += '<rect x="'+x+'" y="'+y+'" width="12" height="12" fill="'+color+'" opacity="'+(wrong?.18:.07)+'"/>';
      if(s[j]!=='0') out += '<text x="'+(x+6)+'" y="'+(y+9.15)+'" text-anchor="middle" font-size="9" font-weight="'+(fixed||wrong?650:450)+'" color="'+color+'">'+s[j]+'</text>';
    }
    for (let j=0;j<=108;j+=12) out += '<path d="M0 '+j+'h108 M'+j+' 0v108" stroke="'+(j%36?'var(--trail)':'var(--mid)')+'" stroke-width="'+(j%36?.43:.92)+'"/>';
    return svg(108,108,out);
  }
  function show(which,i,t) {
    const el = $(which), s = i===null ? clues : boards[t][i], n = mistakes(s);
    el.innerHTML = board(s);
    const label = el.nextElementSibling;
    label.textContent = i===null ? tr('Waiting…','等待中…') : 'C'+i+' · '+(n ? tr(n+' wrong','错 '+n+' 格') : tr('Solved','全对'));
    label.style.color = i===null ? 'var(--muted)' : n ? 'var(--a)' : 'var(--b)';
  }
  function diagram() {
    const live = best(ids,i=>q[step][i]), saved = ids.filter(i=>read[i]<=step);
    const x = t=>28+14*t, y = i=>31+31*i;
    let g='<rect class="'+(step?'cm-sweep':'')+'" x="'+(x(step)-6.2)+'" y="17" width="12.4" height="91" rx="6" fill="var(--ink)" opacity=".08"/>';
    [0,3,7,11,15].forEach(t=>g+='<text x="'+x(t)+'" y="11" text-anchor="middle" font-size="10" color="var(--muted)">'+(t+1)+'</text>');
    g+='<text x="288" y="11" text-anchor="end" font-size="10">Q</text>';
    for (const i of ids) {
      const Y=y(i), X=x(step);
      g+='<path d="M28 '+Y+'H238" stroke="var(--trail)" stroke-linecap="round" stroke-width="1.1"/>';
      g+='<text y="'+(Y+3.5)+'" font-size="11" color="'+(i===live?'var(--ink)':'var(--muted)')+'">C'+i+'</text>';
      for(let t=0;t<q.length;t++) {
        const ok = boards[t][i]===target;
        if (t>step) g+='<circle cx="'+x(t)+'" cy="'+Y+'" r="1.65" fill="var(--trail)"/>';
        else if (ok) g+='<circle cx="'+x(t)+'" cy="'+Y+'" r="3.85" fill="var(--b)"/>';
        else g+='<rect x="'+(x(t)-3.5)+'" y="'+(Y-3.5)+'" width="7" height="7" rx="1" fill="var(--a)"/>';
      }
      if(step>=read[i]) g+='<circle cx="'+x(read[i])+'" cy="'+Y+'" r="6.25" fill="none" stroke="var(--ink)" stroke-width="1.35"/>';
      g+='<circle class="cm-pulse" cx="'+X+'" cy="'+Y+'" r="4" stroke="'+(boards[step][i]===target?'var(--b)':'var(--a)')+'" fill="none" opacity="0"/>';
      if(i===live) g+='<path d="M'+(X-3.3)+' '+(Y+12)+'l3.3 -4 3.3 4Z" fill="var(--ink)"/>';
      g+='<text x="288" y="'+(Y+4)+'" text-anchor="end" font-size="11" font-weight="'+(i===live?750:400)+'" color="'+(i===live?'var(--ink)':'var(--muted)')+'">'+q[step][i].toFixed(2)+'</text>';
    }
    $('.cm-lanes').innerHTML=svg(290,115,g)+'<div class="cm-key">'+[tr('Solved','全对'),tr('Wrong','有误'),tr('Saved','已保留')].map(z=>'<span><b></b>'+z+'</span>').join('')+'</div>';
    show('.cm-live',live,step);
    const pick=saved.length?best(saved,i=>q[read[i]][i]):null;
    show('.cm-kept',pick,pick===null?0:read[pick]);
    $('.cm-meta').textContent=tr('Validation · seed 3 · puzzle 0','验证集 · 种子 3 · 题目 0');
    const note = step===0 ? tr('Three chains try the same puzzle. Each predicts a score Q. The solution key only colors the dots.', '三条轨迹做同一道数独，各自给出分数 Q。棋盘是否正确只用来标色，不参与选择。') :
      step===1 ? tr('Two positive scores in a row. C2 saves its board with Q = 3.23. The other two chains are still waiting.', '连续两次正分，C2 保留了这一步的答案，Q = 3.23。另外两条轨迹还在等待。') :
      step<=5 ? tr('C0, C1 and C2 saved boards with Q = 3.38, 3.73 and 3.23. C1 wins at step 3. Keep this board as the chains continue.', 'C0、C1、C2 保留答案时的分数为 3.38、3.73、3.23。C1 第 3 步的答案胜出。轨迹继续演化，答案已保留。') :
      step===6 ? tr('C0 just lost the solution. It now has 45 wrong cells. Its score fell, so C1 still wins the live comparison.', '第 7 步，C0 丢掉了解答，错了 45 格。它的分数也随之下降，当前最高分仍然是 C1。') :
      step===end ? tr('The final score picks C0 with 30 wrong cells. The board kept at step 3 is still correct. This is one recorded example.', '末步最高分选中了错 30 格的 C0。第 3 步保留的答案仍然全对。这是一个真实验证样例。') :
      mistakes(boards[step][live]) ? tr('The highest score now belongs to a wrong board. The saved answer is untouched by later updates.', '这一刻，最高分给了一个错误答案。先前保留的棋盘不受后续迭代影响。') :
      tr('The live choice has recovered. Each score is a prediction, so a higher score need not mean a better board.', '当前最高分又选对了。分数是模型的预测，更高的分数不一定意味着更好的答案。');
    $('.cm-say').textContent=note;
  }
  function train() {
    $('.cm-meta').textContent=tr('Illustration · one training row','原理示意 · 单条训练样本');
    const titles=[tr('Same puzzle','同一道题'),tr('Explore','探索'),tr('Task loss','任务损失'),tr('Replay','重放')];
    let g=titles.map((t,i)=>'<text x="'+[57,189,319,442][i]+'" y="18" text-anchor="middle">'+t+'</text>').join('');
    const colors=['var(--c)','var(--b)','var(--d)'];
    const Y=[57,108,159];
    for(const i of ids){
      const y=Y[i], active=step>=2, dim=step>=3&&i!==1;
      const line='M56 108 C110 108 102 '+y+' 157 '+y+' S239 '+y+' 284 '+y;
      g+='<g opacity="'+(dim?.55:1)+'"><path d="'+line+'" fill="none" stroke="var(--trail)" stroke-width="2" stroke-dasharray="4 3"/>';
      if(step>0) g+='<path class="cm-stroke'+step+'" d="'+line+'" fill="none" stroke="'+colors[i]+'" stroke-width="2.7" pathLength="1" stroke-dasharray="'+(active?1:.45)+' 1"/>';
      for(let j=0;j<3;j++)g+='<circle cx="'+(157+j*50)+'" cy="'+y+'" r="6" stroke="'+colors[i]+'" fill="'+(active||step===1&&j===0?colors[i]:'var(--wash)')+'" stroke-width="1.7"/>';
      g+='<rect x="285" y="'+(y-17)+'" rx="8" width="68" height="34" fill="var(--paper)" stroke="'+(step>=3&&i===1?'var(--b)':'var(--rule)')+'" stroke-width="2"/>';
      g+='<text x="319" y="'+(y+5)+'" class="cm-num" text-anchor="middle">'+(active?['0.42','0.08','0.31'][i]:'· · ·')+'</text></g>';
    }
    g+='<circle cx="56" cy="108" r="20" fill="var(--ink)"/><text x="56" y="114" text-anchor="middle" color="var(--paper)" class="cm-num">x</text>';
    if(step>=4) g+='<path d="M353 108H419" stroke="var(--b)" stroke-width="2.5"/><circle cx="442" cy="108" r="23" fill="var(--b)"/><text x="442" y="113" text-anchor="middle" color="var(--paper)" class="cm-num">C1</text>';
    if(step===5)g+='<path class="cm-arrow" d="M441 137 C426 196 238 192 216 123"/><path d="M207 132l8 -14 12 10Z" fill="var(--a)"/><text x="361" y="204" color="var(--a)" text-anchor="middle">'+tr('Task gradient','任务梯度')+'</text>';
    $('.cm-training').innerHTML=svg(490,214,g);
    $('.cm-say').textContent=[
      tr('Start with the same puzzle. The chains share model parameters. The numbers in this training illustration are examples.', '从同一道题出发，轨迹共享模型参数。这里的损失数值仅用于示意。'),
      tr('Each chain explores with different noise. Store the incoming states and noise for replay.', '各条轨迹使用不同的随机扰动进行探索，同时记录初始状态和噪声，以便重放。'),
      tr('Use the training label to measure each task loss. Exploration does not build a gradient graph.', '使用训练标签计算每条轨迹的任务损失。探索阶段不构建梯度图。'),
      tr('C1 has the smallest loss. Keep the other states available for the next step.', 'C1 的损失最小，成为本次的优胜轨迹。其他轨迹的状态仍保留到下一步。'),
      tr('Replay C1 at unchanged parameters with its original noise and incoming state.', '使用 C1 原来的随机扰动与输入状态，在参数不变的情况下重放。'),
      tr('Only the last cycle of C1 receives the task gradient. All chains teach the correctness head on detached states.', '只有 C1 的最后一个循环接收任务梯度。正确性预测头使用各条轨迹的状态训练，梯度不回传到这些状态。')
    ][step];
  }
  function setLabel(el,name) { el.title=name;el.setAttribute('aria-label',name) }
  function active(){return ticking && (manual || (!motion.matches && !root.classList.contains('paused')))}
  function draw(){
    $('.cm-stage').hidden=training;$('.cm-training').hidden=!training;
    if(training) train(); else diagram();
    range.max=max()+1;range.value=step+1;
    $('output').textContent=fmt(step+1)+' / '+fmt(max()+1);
    prev.disabled=!step;next.disabled=step===max();
    setLabel(prev,tr('Previous step','上一步'));setLabel(next,tr('Next step','下一步'));
    setLabel(range,tr('CoRe step','CoRe 步数'));
    setLabel(play,active()?tr('Pause','暂停'):tr('Play','播放'));
    play.innerHTML=svg(16,16,active()?'<path d="M3 2h3v12H3zm7 0h3v12h-3z"/>':'<path d="M4 1l10 7-10 7Z"/>');
    fig.dataset.step=step+1;
    schedule();
  }
  function schedule(){
    clearTimeout(timer);
    const run=active()&&visible&&!document.hidden;
    fig.classList.toggle('cm-moving',run);
    if(run) timer=setTimeout(()=>{step=(step+1)%(max()+1);draw()},step===max()?3600:training?2350:[0,1,2,6,7].includes(step)?2100:880);
  }
  function seek(k){ticking=false;step=Math.min(max(),Math.max(0,k));draw()}
  range.oninput=()=>seek(+range.value-1);
  play.onclick=()=>{ticking=!active();manual=true;if(ticking&&step===max()) step=0;draw()};
  next.onclick=()=>seek(step+1);prev.onclick=()=>seek(step-1);
  for(const b of fig.querySelectorAll('[data-view]')) b.onclick=()=>{
    if(b.getAttribute('aria-pressed')==='true')return;
    training=b.dataset.view==='train';step=0;
    for(const tab of fig.querySelectorAll('[data-view]'))tab.setAttribute('aria-pressed',tab===b);
    draw();
  };
  new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('motionchange',()=>{manual=false;draw()});
  motion.addEventListener('change',()=>{manual=false;ticking=!motion.matches;draw()});
  document.addEventListener('visibilitychange',schedule);
  fig.hidden=false;draw();
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:0.12}).observe(fig);
})();
