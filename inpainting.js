// Posterior update for an illustrated clean estimate, using the public IT-Diffusion equations.
(() => {
  'use strict';
  const fig=document.getElementById('it-motion'), q=s=>fig.querySelector(s);
  const [input,estimate,view]=[...fig.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  const presets=[...fig.querySelectorAll('.it-presets button')],range=q('input'),button=q('.it-play');
  const tr=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const master=()=>reduced.matches||document.documentElement.classList.contains('paused');
  const w=240,h=150,T=60, size=w*h;
  let step=21,mode=0,seed=438,paused=false,manual=false,visible=false,timer;
  const running=()=>!paused&&(!master()||manual);
  // Keep native MathML for screen readers and as a no-font fallback. Browsers
  // otherwise replace the hand-drawn variables with math italic Unicode glyphs.
  function hand(node){
    const tag=node.localName;
    const part=document.createElement('span');
    part.className='ink-'+tag+' '+(node.getAttribute('class')||'');
    if(tag==='mover'){
      part.classList.add(node.lastElementChild.textContent==='^'?'ink-hat':'ink-line');
      part.append(hand(node.firstElementChild));
    }else if(node.childElementCount){
      for(const child of node.children)part.append(hand(child));
    }else part.textContent=node.textContent;
    return part;
  }
  function fit(){
    for(const art of fig.querySelectorAll('.ink-math')){
      if(art.closest('.it-values'))continue;
      const available=art.parentNode.clientWidth;
      if(!available)continue;
      art.style.fontSize='';
      const width=art.getBoundingClientRect().width;
      if(width>available-6)art.style.fontSize=(parseFloat(getComputedStyle(art).fontSize)*(available-6)/width)+'px';
    }
  }
  document.fonts.load('26px YaoPenMath','μ0α').then(fonts=>{
    if(!fonts.length)return;
    for(const math of fig.querySelectorAll('math')){
      const ink=hand(math);ink.setAttribute('aria-hidden','true');
      math.after(ink);
    }
    fig.classList.add('has-ink');
    new ResizeObserver(fit).observe(q('.it-formula'));
    q('.it-defs').addEventListener('toggle',fit);
    fit();
  }).catch(()=>{});
  function random(s){
    return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+0.5)/4294967296;};
  }
  // Original landscape, drawn from simple shapes in canvas coordinates.
  function landscape(c){
    const r=random(131);
    function fill(path,color){c.fillStyle=color;c.fill(new Path2D(path));}
    function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b);}
    const sky=c.createLinearGradient(0,0,0,96);
    sky.addColorStop(0,'#a8cbc9');sky.addColorStop(.67,'#ffe4bc');sky.addColorStop(1,'#f0a781');
    rect(0,0,w,h,sky);
    c.beginPath();c.arc(139,53,26,0,Math.PI*2);c.fillStyle='#e77043';c.fill();
    fill('M0 48Q12 50 24 35Q39 20 55 37Q70 32 84 43L122 48Z M164 32Q172 28 185 29Q200 18 211 27L239 31Z','#fff4d873');
    fill('M0 65L23 62L35 52L47 57L70 42L94 67L100 65L127 79L165 57L171 61L185 41L200 58L210 56L240 33V100H0Z','#8ba6a0');
    fill('M45 59L70 42L87 60L71 51L63 56L65 51Z M174 56L185 41L197 55L186 49L180 54L181 49Z','#f9e8ca');
    fill('M0 48L19 58L36 60L48 71L66 63L78 70L87 69L110 83L147 88L201 68L240 64V99H0Z','#577e79');
    rect(0,91,240,59,'#8bb3ab');
    for(let n=0;n<180;n++){
      const y=93+r()*53,x=r()*240;
      rect(x,y,1+r()*13,.3+r()*.9,Math.abs(x-137)<r()*34?'#ffe5b4':'#daebd57f');
    }
    fill('M0 74Q11 72 20 72Q55 67 76 90L104 93L105 96H0Z M240 61Q221 62 191 81L164 90L162 91H240Z','#2e5951');
    for(let j=0;j<76;j++){
      const x=j<45?r()*69:190+r()*53, y=j<45?76+x*.25:88-(x-190)*.34;
      const height=3+r()*14;
      fill('M'+(x-4)+' '+y+'l4 -'+height+' 4 '+height+'Z','#2e5951');
    }
    // Sails and a small reflection.
    fill('M104 112L141 112L135 117L111 117Z','#452e2a');
    rect(123,74,1.2,39,'#533b2f');
    fill('M121 75L121 109L105 109Q116 93 121 75Z','#fff8e4');
    fill('M125 81L125 109L139 109Z','#cf5532');
    fill('M111 120L137 120L128 122L117 121Z','#4d7970');
    fill('M0 119L17 127L32 127L71 143L100 150H0Z M154 150Q194 143 240 119V150Z','#27504e');
    for(const x of [8,21,26,216,226,238]){
      const base=x<100?139:146;
      const ht=31+42*r();
      rect(x-1,base-ht,2,ht,'#203f39');
      for(let k=0;k<6;k++){
        const top=base-ht+6*k;
        fill('M'+x+' '+top+'l'+(-6-k)+' 17L'+x+' '+(top+14)+'l'+(6+k)+' 3Z','#203f39');
      }
    }
    c.strokeStyle='#724a32';c.lineWidth=.95;
    for(const [x,y] of [[83,27],[97,21],[104,31]])c.stroke(new Path2D('M'+x+' '+y+'q4 -1 6 3q2 -4 6 -5'));
    for(let n=0;n<8000;n++)rect(r()*w,r()*h,1,1,r()<.48?'#753c1b0c':'#fff5ce11');
    return c.getImageData(0,0,w,h);
  }
  const original=landscape(estimate), base=original.data;
  const frames=[], coeff=[];
  const abar=t=>Math.cos(t*Math.PI/(2*(T+1)))**2;
  for(let t=T;t>0;t--){
    const p=abar(t-1),a=abar(t),alpha=a/p,beta=1-alpha;
    coeff.push([Math.sqrt(alpha)*(1-p)/(1-a),Math.sqrt(p)*beta/(1-a),Math.sqrt(beta*(1-p)/(1-a))]);
  }
  function generate(){
    // Draw q(xT|x0), then q(x_{t-1}|x_t,x0) for a fixed ideal estimate.
    // Save clamped display copies only. The internal state remains unbounded.
    const rng=random(seed);
    let spare;
    function normal(){
      if(spare!==undefined){const v=spare;spare=undefined;return v;}
      const mag=Math.sqrt(-2*Math.log(rng())),angle=2*Math.PI*rng();
      spare=mag*Math.sin(angle);return mag*Math.cos(angle);
    }
    const masked=new ImageData(new Uint8ClampedArray(base),w,h),channels=[];
    for(let i=0;i<size;i++){
      const x=i%w,y=Math.floor(i/w);
      const missing=[x>=78&&x<166&&y>=36&&y<124,
        Math.abs(x-119-20*Math.cos(y*.065))<21&&y>14&&y<137||Math.hypot(x-153,y-56)<22,
        (x%46)<14&&x>20&&x<220][mode];
      if(!missing)continue;
      const grey=((x>>3)+(y>>3))%2?214:229;
      for(let j=0;j<3;j++){
        channels.push(i*4+j);masked.data[i*4+j]=grey+(j===2?-7:0);
      }
    }
    input.putImageData(masked,0,0);
    const state=new Float32Array(channels.length);
    const start=abar(T);
    for(let i=0;i<channels.length;i++){
      state[i]=Math.sqrt(start)*(base[channels[i]]/127.5-1)+Math.sqrt(1-start)*normal();
    }
    for(let k=0;k<=T;k++){
      const pixels=new Uint8ClampedArray(base);
      const [a,b,s]=coeff[k-1]||[1,0,0];
      for(let j=0;j<channels.length;j++){
        const i=channels[j];
        if(k)state[j]=a*state[j]+b*(base[i]/127.5-1)+s*normal();
        pixels[i]=(state[j]+1)*127.5;
      }
      frames[k]=new ImageData(pixels,w,h);
    }
  }
  function sync(){
    clearTimeout(timer);
    const on=running();
    const name=on?tr('Pause','暂停'):tr('Play','播放');
    button.setAttribute('aria-label',name);button.title=name;
    button.innerHTML='<svg class="icon" aria-hidden="true"><use href="#'+(on?'pause':'play')+'"/></svg>';
    if(on&&visible&&!document.hidden)timer=setTimeout(()=>{step=(step+1)%(T+1);paint();},step===T?2600:step===0?950:112);
  }
  function paint(){
    range.value=step;
    range.style.setProperty('--it-fill',100*step/T+'%');
    range.setAttribute('aria-label',tr('Reverse updates','逆扩散步数'));
    view.putImageData(frames[step],0,0);
    q('output').textContent='t = '+(T-step);
    const t=Math.max(T-step,1);
    q('.it-transition').textContent='t = '+t+' → '+(t-1);
    const values=coeff[T-t];
    fig.querySelectorAll('.it-values>div').forEach((cell,k)=>{
      cell.querySelector('output').textContent=values[k].toFixed(3);
      cell.querySelector('i').style.transform='scaleX('+values[k]+')';
    });
    q('.it-prev').setAttribute('aria-label',tr('Previous step','上一步'));
    q('.it-next').setAttribute('aria-label',tr('Next step','下一步'));
    q('.it-prev').disabled=step===0;q('.it-next').disabled=step===T;
    sync();
  }
  function go(next){paused=true;step=Math.max(0,Math.min(T,next));paint();}
  function restart(){step=0;generate();paint();}
  presets.forEach((b,i)=>b.onclick=()=>{
    mode=i;presets.forEach((v,k)=>v.setAttribute('aria-pressed',mode===k));restart();
  });
  q('.it-seed').onclick=()=>{seed=(seed+1)>>>0;restart();};
  button.onclick=()=>{if(running()){paused=true;manual=false;}else{paused=false;manual=true;if(step===T)step=0;}paint();};
  q('.it-prev').onclick=()=>go(step-1);
  q('.it-next').onclick=()=>go(step+1);
  q('.it-finish').onclick=()=>go(T);
  range.oninput=()=>go(Number(range.value));
  fig.hidden=false;
  generate();paint();
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.1}).observe(fig);
  document.addEventListener('visibilitychange',sync);
  const change=()=>{manual=false;sync();};
  reduced.addEventListener('change',change);
  document.addEventListener('motionchange',change);
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
