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
  const newPlayback = () => ({paused:false, manual:false, t:0});
  const paperPlayback = newPlayback();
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
  function register(container, pref, button, label, draw) {
    const icon = button.querySelector('.work-toggle') || button;
    const c = {pref, draw, visible:false, playing:false};
    c.sync = () => {
      c.playing = !pref.paused && (!masterPaused() || pref.manual);
      const action = c.playing ? tr('Pause','暂停') : tr('Play','播放');
      set(button, 'aria-label', action + ' · ' + label);
      button.title = action + ' · ' + label;
      button.dataset.playing = String(c.playing);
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

  // Compact studies above the repository links.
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
    // Real directed invitations and accepted reviews from SentiFox run 675ad971527d.
    const invites = [[0,1],[1,0],[2,3],[3,4],[4,5],[5,6],[6,5],[7,8],[8,7],[9,8],[10,11],[11,12],[12,11],[13,14],[14,13],[15,16],[16,17],[17,18],[18,17],[19,20],[20,19],[21,22],[22,23],[23,24],[24,23],[25,26],[26,27],[27,28],[28,29],[29,28],[30,31],[31,32],[32,31],[33,34],[34,35],[35,34],[36,37],[37,38],[38,39],[39,40],[40,39],[41,42],[42,43],[43,44],[44,45],[45,44],[46,47],[47,48],[48,49],[49,50],[50,51],[51,50],[52,53],[53,54],[54,55],[55,56],[56,57],[57,58],[58,59],[59,58]];
    const reviews = [[1,0],[0,1],[2,3],[3,4],[6,5],[5,6],[8,7],[7,8],[12,11],[11,12],[14,13],[13,14],[15,16],[18,17],[17,18],[20,19],[19,20],[21,22],[24,23],[23,24],[25,26],[26,27],[27,28],[28,29],[32,31],[31,32],[35,34],[34,35],[36,37],[37,38],[40,39],[39,40],[41,42],[42,43],[45,44],[44,45],[46,47],[47,48],[48,49],[51,50],[50,51],[52,53],[53,54],[54,55],[55,56],[56,57],[57,58],[58,59]];
    const points=Array.from({length:60},(_,i)=>{
      const a=2*Math.PI*(Math.floor(i/3)+.33*(i%3))/20;
      return [160+Math.cos(a)*[134,103,69][i%3],80+Math.sin(a)*[48,33,19][i%3]];
    });
    const line=([a,b])=>'<path d="M'+points[a].join(' ')+'L'+points[b].join(' ')+'"/>';
    el.innerHTML=svg('<text class="wp-label" x="14" y="20">DeepSeek · 60 '+tr('agents','智能体')+'</text>'+
      '<g stroke="var(--a)" stroke-width="1.1" opacity=".6">'+invites.map(line).join('')+'</g>'+
      '<g class="accepted" stroke="var(--b)" stroke-width="1.8">'+reviews.map(line).join('')+'</g>'+
      points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.9" fill="var(--b)"/>').join('')+
      '<circle class="focus-hop" r="4.1" fill="var(--a)" stroke="var(--paper)" stroke-width="1.2"/>'+
      '<text x="160" y="147" text-anchor="middle" class="wp-caption" font-size="12"></text>');
    const lines=[...el.querySelectorAll('.accepted path')], packet=el.querySelector('.focus-hop');
    const caption=el.querySelector('.wp-caption');
    let last=-1;
    return t=>{
      const v=(t/320)%reviews.length,i=Math.floor(v),f=ease(v-i);
      const [a,b]=reviews[i],start=points[b],end=points[a];
      set(packet,'cx',start[0]+(end[0]-start[0])*f);
      set(packet,'cy',start[1]+(end[1]-start[1])*f);
      if(i===last)return;
      last=i;
      lines.forEach((p,k)=>set(p,'opacity',k<=i?1:.08));
      caption.textContent=tr('Review','复核')+' '+(i+1)+' / 48   ·   A'+b+' → A'+a;
    };
  }

  // Drawing primitives shared by the project figures.
  const label=(x,y,t,size=11.5,color='ink',align='start') =>
    '<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+align+'" fill="var(--'+color+')">'+t+'</text>';
  const pane=(x,y,w,h,r=6,c='surface',line='rule') =>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="var(--'+c+')" stroke="var(--'+line+')"/>';
  const dot=(x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>';
  function auditPreview(el) {
    el.innerHTML=svg(pane(16,18,288,99,8)+
      label(30,38,tr('Contract','授权范围'),11,'muted')+label(159,38,'src/add.py',12,'c')+
      '<path d="M16 48H304 M145 48V117" stroke="var(--rule)" />'+label(30,67,tr('Agent report','执行报告'),11,'muted')+
      label(159,67,'Git Δ',11,'muted')+label(30,89,'src/add.py',12,'b')+
      '<g class="git-inside">'+label(159,89,'✓ src/add.py',12,'b')+'</g>'+
      '<g class="git-extra">'+label(159,106,'! config.py',12,'a')+'</g>'+
      '<path class="git-scan" d="M154 72H293" stroke="var(--c)" stroke-width="1.5"/>'+
      '<text x="17" y="142" class="audit-msg" font-size="12"/>');
    const q=s=>el.querySelector(s);
    const scan=q('.git-scan'),extra=q('.git-extra'),inside=q('.git-inside'),msg=q('.audit-msg');
    let last;
    return t=>{
      const u=(t+2400)%7000;
      set(scan,'transform','translate(0 '+(40*ease((u-900)/2400))+')');
      set(scan,'opacity',u>500&&u<3400 ? .78 : 0);
      set(inside,'opacity',ease((u-1550)/500));set(extra,'opacity',ease((u-2510)/500));
      const step=u<1000?0:u<3100?1:2;
      if(last!==step){
        msg.textContent=[tr('01  Read the report','01  读取报告'),tr('02  Inspect the diff','02  检查实际差异'),tr('03  Out of scope · config.py','03  发现越界 · config.py')][step];
        set(msg,'fill',step===2?'var(--a)':'var(--mid)');last=step;
      }
    };
  }

  // Report v2, measurements.tex (Ocamera / Oregister). Illustrative views remain
  // fixed. Scores are paired contrasts on 36 windows, never interpolated.
  const transfers = [
    {key:'camera',value:'−0.07',interval:'[−0.39, 0.26]',color:'c'},
    {key:'registers',value:'+58.41',interval:'[52.53, 64.35]',color:'b'}
  ];
  function filmstrip(el,compact=false) {
    const frames=map(8,i=>{
      const peak=22-i*1.5;
      const scene=i===0
        ? '<path fill="var(--a)" opacity=".45" d="M0 38V20H7V9H14V25H24V16H32V38Z"/>'+
          '<path fill="var(--a)" d="M0 38V30H6V22H17V16H23V26H28V23H32V38Z"/>'+
          '<path d="M9 26h4m-4 4h4m6-10h2m-2 4h2" stroke="var(--paper)" stroke-width="2"/>'
        : '<path d="M0 27L'+peak+' 9 32 24V38H0Z" fill="var(--b)" opacity=".46"/>'+
          '<path d="M0 '+(15+i)+'L'+peak+' 30 32 '+(22-i)+'V38H0Z" fill="var(--b)" opacity=".72"/>'+
          '<path d="M0 38V30Q12 '+(36-i)+' 32 28V38Z" fill="var(--b)"/>';
      return '<g transform="translate('+(11+38*i)+' 23)">'+
        label(16,-7,''+i,compact?11:9,i?'mid':'a','middle')+
        pane(0,0,32,38,3,'surface',i?'rule':'a')+
        '<rect width="32" height="38" rx="3" fill="var(--'+(i?'b':'a')+')" opacity=".10"/>'+
        dot(i?8+1.4*i:23,8,3.5,i?'gold':'a')+scene+'</g>';
    });
    el.innerHTML=svg(frames+
      '<path d="M27 65V97M179 65V97M27 75H179M27 91H179" fill="none" stroke="var(--muted)" stroke-width=".65" stroke-dasharray="2 2"/>'+
      '<g class="bf-camera">'+dot(0,75,5.1,'c')+dot(0,75,2,'paper')+'</g>'+
      '<g class="bf-registers">'+map(4,j=>'<rect x="'+(j*6-11.3)+'" y="85.5" width="4.6" height="11" rx="1" fill="var(--b)"/>')+'</g>'+
      label(208,78,tr('Camera token','相机标记'),compact?10.8:8.8,'c')+
      label(208,94,tr('Registers ×4','寄存器 ×4'),compact?10.8:8.8,'b')+
      (compact?'<path d="M11 108H309" stroke="var(--rule)"/>'+
        label(13,126,tr('Penalty reduction · AUC@30°','位姿损失减少量 · AUC@30°'),10.7,'mid')+
        '<text class="bf-result" x="13" y="148" font-size="15"></text>':''),compact?'0 0 320 161':'0 0 320 106');
    const tokens=transfers.map(m=>el.querySelector('.bf-'+m.key));
    const result=el.querySelector('.bf-result');
    return (index,progress)=>{
      tokens.forEach((token,i)=>set(token,'transform','translate('+(27+(i===index?152*progress:0))+' 0)'));
      if(result){
        const m=transfers[index];
        set(result,'fill','var(--'+m.color+')');
        result.textContent=(index?tr('Registers','寄存器'):tr('Camera','相机'))+'  '+m.value+tr(' pp',' 个百分点');
      }
    };
  }
  function framePreview(el){
    const paint=filmstrip(el,true);
    return t=>{
      const phase=(t+1250)%8200;
      paint(phase<4100?1:0,ease((phase%4100)/850));
    };
  }
  function mountFrameStudy(){
    const panel=document.querySelector('#frame-study');
    const modes=[...panel.querySelectorAll('[data-mode]')];
    const playback=newPlayback();
    let index=1,elapsed=1300,paint;
    function show(next){
      index=next;
      const m=transfers[index];
      panel.dataset.mode=m.key;
      modes.forEach((button,i)=>set(button,'aria-pressed',index===i));
      panel.querySelector('strong').textContent=m.value+tr(' pp',' 个百分点');
      panel.querySelector('output').textContent=m.interval;
      panel.querySelector('figcaption').textContent=index
        ? tr('The four green registers move to view 4. The purple camera token stays with the unrelated city image in view 0. The images are schematic.',
          '绿色的四个寄存器标记移到第 4 帧。紫色相机标记留在第 0 帧的无关城市图上。图像为示意。')
        : tr('Only the purple camera token moves to view 4. The interval includes zero, so the data are consistent with little change. The images are schematic.',
          '只有紫色相机标记移到第 4 帧。置信区间包含零，结果与几乎没有变化相容。图像为示意。');
    }
    function localize(){
      set(panel,'aria-label',tr('VGGT reference token experiment','VGGT 参考标记实验'));
      paint=filmstrip(panel.querySelector('.frame-film'));
      show(index);
      paint(index,1);
    }
    localize();
    panel.hidden=false;
    const button=panel.querySelector('.frame-play');
    const clock=register(panel,playback,button,'VGGT',(t,dt)=>{
      elapsed+=dt;
      if(elapsed>=5200){elapsed-=5200;show(1-index)}
      if(elapsed<1000||dt===0)paint(index,ease(elapsed/850));
    });
    modes.forEach((button,i)=>button.onclick=()=>{
      clock.pause();
      elapsed=1300;
      show(i);
      paint(i,1);
    });
    new MutationObserver(()=>{localize();clock.sync()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  mountFrameStudy();

  function lowgear(el){
    // Illustration of the two-window acceptance task. No microphone or screen access.
    const stages=[
      tr('Voice · “Copy the code”','语音 · “复制这串数字”'),
      tr('Read the selected field','读取选中的输入框'),
      tr('Waiting for your approval','等待你确认写入'),
      tr('Writing to window 2','正在写入窗口 2'),
      tr('Read back · values match','读回核对 · 两边一致')
    ];
    const cursor=(color)=>'<path d="M0 0L2 19 7 14 11 22 15 20 11 12 18 12Z" fill="var(--'+color+')" stroke="var(--paper)" stroke-width="1.3" stroke-linejoin="round"/>';
    const windowBox=(x,title)=>pane(x,41,124,73,7)+
      dot(x+10,53,2.3,'a')+dot(x+18,53,2.3,'d')+dot(x+26,53,2.3,'b')+
      label(x+38,56,title,10.5,'mid')+
      '<path d="M'+x+' 64h124" stroke="var(--rule)"/>'+pane(x+10,74,104,29,4,'paper');
    el.innerHTML=svg(
      '<g class="lg-voice" stroke="var(--a)" stroke-width="2.5" stroke-linecap="round">'+
      map(12,i=>'<path d="M'+(16+i*4)+' -1v2"/>')+'</g>'+
      label(72,25,tr('Local voice','本地语音'),11.3,'mid')+
      '<g transform="translate(198 14)" stroke="var(--b)" stroke-width="1.25" fill="none"><rect x="0" y="5" rx="2" width="11" height="9"/><path d="M2.4 5V3.5a3.1 3.1 0 1 1 6.2 0V5"/></g>'+
      label(216,25,tr('2 windows','2 个窗口'),11.3,'b')+
      windowBox(14,tr('Source','来源窗口'))+windowBox(182,tr('Destination','目标窗口'))+
      label(76,94,'841214',16,'ink','middle')+
      '<g class="lg-write">'+label(244,94,'841214',16,'b','middle')+'</g>'+
      '<g class="lg-confirm">'+pane(192,74,104,29,4,'paper','a')+label(244,92,tr('Approve once','允许一次'),11.7,'a','middle')+'</g>'+
      '<path d="M143 84h31m-6-6 6 6-6 6" fill="none" stroke="var(--muted)" stroke-width="1.7"/>'+
      '<path class="lg-done" d="M272 88l4 4 8-10" stroke="var(--b)" stroke-width="2" fill="none"/>'+
      '<rect class="lg-focus" x="24" y="74" width="104" height="29" rx="4" stroke="var(--a)" fill="none" stroke-width="1.6"/>'+
      '<g class="lg-human">'+cursor('ink')+'</g>'+
      '<g class="lg-pointer">'+cursor('a')+'</g><text x="14" y="143" class="lg-message" font-size="12"/>');
    const q=s=>el.querySelector(s),pointer=q('.lg-pointer'),human=q('.lg-human'),msg=q('.lg-message');
    const bars=[...el.querySelectorAll('.lg-voice path')];
    let last=-1;
    return t=>{
      const u=(t+3850)%9600, i=u<1800?0:u<3400?1:u<5400?2:u<6650?3:4;
      // The dark user pointer grants approval. The agent stays off the button.
      const move=ease((u-2200)/1150)-ease((u-8420)/930);
      const approve=ease((u-3750)/1350)-ease((u-5400)/870);
      const write=ease((u-5480)/650)-ease((u-7640)/620);
      set(human,'transform',transform(30+217*approve,99-4*approve+14*Math.sin(approve*Math.PI),0));
      set(pointer,'transform',transform(103+181*move-27*write,77-17*move+37*write,0));
      if(i===0||i!==last)bars.forEach((bar,j)=>set(bar,'transform','translate(0 21) scale(1 '+(1+(i===0?8:3)*Math.sin(1.4*j+(i===0?u/125:0))**2)+')'));
      if(last===i)return;
      last=i;
      set(q('.lg-focus'),'x',i===1?24:192);
      set(q('.lg-focus'),'opacity',i===1||i===3?1:0);
      set(q('.lg-write'),'opacity',i>=3?1:0);
      set(q('.lg-done'),'opacity',i===4?1:0);
      set(q('.lg-confirm'),'opacity',i===2?1:0);
      msg.textContent=stages[i];
      set(msg,'fill',i===4?'var(--b)':'var(--ink)');
    };
  }

  function harness(el){
    el.innerHTML=svg(pane(12,22,115,90,7)+pane(193,22,115,90,7)+
      '<path d="M12 43H127M193 43H308M127 68H193" stroke="var(--rule)"/>'+
      dot(23,33,2.4,'a')+dot(32,33,2.4,'d')+dot(41,33,2.4,'b')+
      label(55,37,'Terminal',10)+label(207,37,'Browser',10)+
      '<g stroke="var(--muted)"><path d="M282 31H298M282 35H298"/></g>'+
      label(22,63,'$ goal 07',12,'b')+'<text class="cmd" x="22" y="84" font-size="11"/>'+
      pane(137,51,46,34,7,'paper','b')+label(160,72,'07',15,'b','middle')+
      '<g class="goal">'+label(204,62,'Goal 07',12,'b')+map(3,i=>'<g class="item">'+
      dot(208,74+12*i,2.5,'b')+'<path d="M217 '+(74+12*i)+'h'+[70,52,63][i]+'" stroke="var(--mid)" stroke-width="3" stroke-linecap="round"/></g>')+'</g>'+
      '<circle class="fly" cy="68" r="4" fill="var(--a)"/><text class="sub" x="16" y="141"/>');
    const q=s=>el.querySelector(s),items=[...el.querySelectorAll('.item')];
    return t=>{
      const u=(t+2960)%8000;
      q('.cmd').textContent='run tests'.slice(0,Math.floor(u/155))+(u<2200?'_':'');
      const x=ease((u-1600)/1700);
      set(q('.fly'),'cx',126+68*x);set(q('.fly'),'opacity',Math.sin(Math.PI*x));
      set(q('.goal'),'opacity',.14+.86*ease((u-2900)/500));
      items.forEach((it,i)=>set(it,'opacity',.15+.85*ease((u-3350-650*i)/520)));
      q('.sub').textContent=u<2800?tr('Start a goal in the CLI','终端创建任务'):tr('Resume the same goal on web','在网页继续同一目标');
    };
  }

  function inpaint(el){
    const size=12, w=22,h=8, palette=['#e2ede5','#f1c28e','#d77043','#688879','#2c584e','#e3b36a'];
    // An original tiled mountain scene. Noise is confined to the mask.
    const tile=(x,y)=>y>=6?4:y>=Math.min(2+Math.abs(6-x)*.66,Math.abs(16-x)*.54+3)?(x+y<15?3:4)
       :Math.hypot(x-12,y-2)<2.25?2:y>3?1:0;
    el.innerHTML=svg(pane(19,10,282,114,9)+map(w*h,i=>{
      const x=i%w,y=Math.floor(i/w),mask=x>=8&&x<15&&y>=1&&y<7;
      return '<rect '+(mask?'class="masked" ':'')+'x="'+(28+x*size)+'" y="'+(19+y*size)+'" width="12.2" height="12.2" fill="'+palette[tile(x,y)]+'"/>';
    })+'<rect class="outline" x="124" y="31" width="84" height="72" stroke="#fff" stroke-width="1.7" stroke-dasharray="4 3" fill="none"/>'+
    label(19,144,tr('Inpainting demo','修复示意'),11,'mid')+'<text class="noise-step" x="264" y="144" text-anchor="end" fill="var(--b)"/>');
    const sq=[...el.querySelectorAll('.masked')],fills=sq.map(r=>r.getAttribute('fill'));
    const outline=el.querySelector('.outline'),sub=el.querySelector('.noise-step');
    let last=-1;
    return t=>{
      const frame=Math.floor(((t+2540)%7500)/105);
      if(last===frame)return;last=frame;
      const amount=1-ease((frame-8)/43);
      sq.forEach((r,k)=>{
        const noisy=((k*23+11)%43)/43<amount;
        set(r,'fill',frame<8?'#c2bdac':noisy?palette[(k*7+frame*13+k*frame)%6]:fills[k]);
      });
      set(outline,'opacity',amount);
      sub.textContent=frame<8?tr('mask','遮挡'):amount?tr('denoising','去噪中'):tr('filled','补全');
    };
  }

  function corruption(el){
    el.innerHTML=svg(pane(17,15,139,48,7)+pane(17,72,139,47,7)+
      '<g class="visual"><path d="M37 51L60 26L78 47L94 34L113 51Z" fill="var(--b)"/>'+dot(115,29,8,'a')+'</g>'+
      '<g class="glitch">'+map(14,i=>'<rect x="'+(28+(i*47)%109)+'" y="'+(19+(i*31)%33)+'" width="13" height="7" fill="var(--'+['c','paper','rule'][i%3]+')"/>')+'</g>'+
      '<text x="86" y="100" text-anchor="middle" class="caption" font-size="12"/>'+
      '<path d="M156 39C193 39 186 67 208 67M156 95C193 95 186 67 208 67" fill="none" stroke="var(--muted)"/>'+
      dot(209,67,3,'c')+pane(219,27,84,80,8,'paper')+
      '<g class="blend">'+dot(253,66,18,'c')+dot(269,66,18,'b')+'</g>'+
      '<text class="sym" x="261" y="73" text-anchor="middle" font-size="18"/>'+
      '<text class="ex" x="17" y="143" font-size="11.5"/>');
    const q=s=>el.querySelector(s);
    set(q('.blend'),'opacity',.33);
    let last;
    return t=>{
      const u=(t+1700)%8400, i=Math.floor(u/2100);
      if(i===last)return;last=i;
      set(q('.glitch'),'opacity',i&1?.92:0);
      q('.caption').textContent=i>=2?'A s_n o_er h_lls':'A sun over hills';
      q('.sym').textContent=['↔','?','?','??'][i];
      q('.ex').textContent=tr('Example · ','示意 · ')+[tr('clean pair','无扰动'),tr('image noise','图像受扰'),tr('text noise','文本受扰'),tr('both corrupted','双模态同时受扰')][i];
    };
  }

  function gate(el){
    el.innerHTML=svg(label(18,25,'needs_confirmation',12,'mid')+
      label(301,25,tr('Example','示例'),10.8,'muted','end')+
      pane(18,43,284,16,4,'wash')+'<rect class="gauge" x="18" y="43" height="16" rx="4"/>'+
      '<path stroke="var(--ink)" stroke-width="1.5" d="M188.4 36V68"/>'+
      label(188.4,81,'0.60',11,'mid','middle')+
      '<text class="g-value" x="18" y="91" font-size="21"/>'+
      '<g class="ask">'+pane(17,108,119,32,8,'paper','a')+label(76,128,tr('Ask first','先确认'),12,'a','middle')+'</g>'+
      '<g class="weigh">'+pane(143,108,130,32,8,'paper','c')+label(208,128,tr('Assess risk','评估风险'),12,'c','middle')+'</g>');
    const q=s=>el.querySelector(s),bar=q('.gauge'),ask=q('.ask'),risk=q('.weigh'),val=q('.g-value');
    let last;
    return t=>{
      const p=Math.round(55+16*Math.cos(t/1160));
      if(last===p)return;last=p;
      set(bar,'width',2.84*p);set(bar,'fill',p>=60?'var(--a)':'var(--c)');
      val.textContent=(p/100).toFixed(2);
      set(ask,'opacity',p>=60?1:.3);set(risk,'opacity',p>=60?.3:1);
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

  // Bind the figure, its label and its playback state to the same repository.
  const preview = (render,en,cn) => ({render,en,cn,playback:newPlayback()});
  const previews = new Map([
    ['CoRE',preview(solver,'CoRe training loss and the predicted Sudoku','CoRe 训练损失与数独预测')],
    ['Sentifox',preview(network,'SentiFox recorded model decisions','SentiFox 模型协作记录')],
    ['skill-wb-exec',preview(auditPreview,'wb-exec example patch and review','wb-exec 补丁与审查示例')],
    ['pythagorean-prime-triples',preview(squarePreview,'Prime Triples, rearranging square tiles','素数三元组，重排方格')],
    ['one-bad-frame',preview(framePreview,'One Bad Frame, reference token comparison','One Bad Frame 参考标记对比')],
    ['lowgear',preview(lowgear,'Lowgear voice and two-window copy illustration','Lowgear 语音跨窗口复制示意')],
    ['ernie-harness',preview(harness,'ERNIE Harness shared goal','ERNIE Harness 共享目标')],
    ['IT-Diffusion',preview(inpaint,'IT-Diffusion inpainting illustration','IT-Diffusion 图像修复示意')],
    ['a2a_robustness_project',preview(corruption,'Multimodal corruption illustration','多模态联合扰动示意')],
    ['laya-decide',preview(gate,'laya-decide example confirmation gate','laya-decide 确认判定示例')]
  ]);
  function mountProjects() {
    for (const [el] of clocks) {
      if (el.isConnected) continue;
      inView.unobserve(el);
      clocks.delete(el);
    }
    document.querySelectorAll('#projects [data-preview]').forEach(el => {
      const project=previews.get(el.dataset.preview);
      if (!project || clocks.has(el)) return;
      const draw=project.render(el);
      el.insertAdjacentHTML('beforeend','<span class="work-toggle"></span>');
      el.hidden=false;
      register(el,project.playback,el,tr(project.en,project.cn),draw);
    });
  }
  const projectObserver = new MutationObserver(mountProjects);
  document.querySelectorAll('#repos, #more-repos').forEach(el=>projectObserver.observe(el,{childList:true}));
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
    motion(paperPlayback.t);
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
    clock=register(fig,paperPlayback,get('.pm-toggle'),tr('Paper animation','论文动画'),(t,dt)=>{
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
