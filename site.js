'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={
 get(k){try{return localStorage.getItem('yyh.'+k)}catch{return null}},
 set(k,v){try{localStorage.setItem('yyh.'+k,v)}catch{}}
};
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let reduce=motionPreference.matches;
const root=document.documentElement;
let zh=store.get('lang')==='zh', winter=store.get('season')==='winter';
const lang=(en,cn)=>zh?cn:en;
const arrow='<svg class="icon" aria-hidden="true"><use href="#arrow"/></svg>';
const repoURL='https://github.com/Luminousyyh/';
const projects=[
 ['skill-wb-exec','wb-exec','A coding agent can hand off a task to another CLI, then inspect the actual changes before accepting them.','让编程智能体把任务交给另一个命令行工具，执行后拿回真实的代码差异，逐项检查。'],
 ['ernie-harness','ERNIE Harness','A terminal and a web workbench for the same coding agent, with persistent goals and evaluation tools.','在终端和网页中使用同一个编程智能体，支持持久化目标与评测工具。'],
 ['IT-Diffusion','IT-Diffusion','Image inpainting with diffusion models. I study how the information left in a damaged image can guide reconstruction.','用扩散模型修复图像，研究如何利用受损图像中留存的信息来指导重建。'],
 ['Sentifox','Sentifox','A social simulation where agents with beliefs, goals and memory interact on a network that changes over time.','让具有信念、目标和记忆的智能体在动态网络中互动，模拟社会情绪的传播。'],
 ['laya-decide','laya-decide','A local model for deciding when a coding agent should proceed with file and command actions.','用本地模型判断编程智能体的文件操作和命令是否可以执行。']
];
// Each text is written beforehand. The two highlighted terms form a simple, reproducible reward rule.
const lanes=[
 [['Coding agents','编程智能体'],['wb-exec','diff'],[
 ['I built wb-exec to let one coding agent delegate a task to another and review the actual diff.','我写了 wb-exec，让一个编程智能体把任务交给另一个，再检查实际产生的 diff。'],
 ['In ERNIE Harness, the same coding agent works in a terminal and a web workbench.','在 ERNIE Harness 里，终端和网页工作台共用同一个编程智能体。'],
 ['With wb-exec, I can hand off a small coding task and keep the review in one place.','用 wb-exec 分派小型编程任务，返回后可以在原来的对话里审查代码。']]],
 [['Diffusion models','扩散模型'],['inpainting','diffusion','图像修复','扩散'],[
 ['I use diffusion models for image inpainting. How much can a small patch tell us about a missing one?','我用扩散模型做图像修复。一小块残留的画面，能告诉我们多少关于缺失区域的信息？'],
 ['My work on inpainting starts with a question. Which parts of the original image are still visible?','做图像修复时，我最先问的是，原始图像中还有哪些信息是可见的？'],
 ['In IT-Diffusion, I explore how the pattern of missing pixels changes the task of image inpainting.','在 IT-Diffusion 里，我研究像素缺失的方式如何影响扩散模型的图像修复。']]],
 [['Social simulation','社会仿真'],['Sentifox','memory','Sentifox','记忆'],[
 ['In Sentifox, agents form opinions and pass them along a changing social network.','在 Sentifox 里，智能体形成自己的观点，再通过不断变化的社交网络传播。'],
 ['I gave each agent in Sentifox a memory so its past interactions can shape the next conversation.','我给 Sentifox 里的智能体加入记忆，让过去的互动影响下一次对话。'],
 ['How do echo chambers form? I simulate conversations between agents with beliefs, goals and memory.','回音室是如何形成的？我模拟具有信念、目标和记忆的智能体之间的对话。']]],
 [['Number theory','数论'],['primes','square','素数','平方'],[
 ['I study how triples of primes line up under a shared square shift, and which even numbers might be exceptions.','我研究两组三素数如何在同一平方位移下同时出现，以及哪些偶数可能成为例外。'],
 ['A 3–4–5 triangle gives three square shifts. I’m interested in what happens when they share a parameter.','一个 3–4–5 三角形给出了三种平方位移。我想知道当它们共用一个参数时会发生什么。'],
 ['Can one small square shift work for two different counts of triples of primes? That’s the question in my preprint.','能否用同一个很小的平方位移，让两组三素数计数都足够大？这是我在预印本里研究的问题。']]]
];
const notes=[
 ['If a coding agent says “done”, read the diff.','当智能体说“搞定了”，记得读一遍 diff。','agents'],
 ['18 + 32 = 50. Double the squares of a 3–4–5 triangle.','18 + 32 = 50。把勾股数 3、4、5 分别平方，再乘以 2。','math'],
 ['A missing patch can have many plausible endings.','缺失的那一块图像，往往有很多种合理的填法。','images'],
 ['“Almost all” still leaves room for a single exception.','“几乎所有”仍然给一个孤立的反例留下了空间。','numbers']
];
let batch=0, choices=[0,0,0,0], runs=[], total=0, t=0, playing=false, timer, inspecting=null;
const icon=(el,id)=>$(el+' use').setAttribute('href','#'+id);
const randomFor=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function drawTokens(i,entry){
 const tokens=entry.split(/(\s+|图像修复|素数|平方|记忆|扩散|[\u3400-\u9fff]|[？，。、？！])/u).filter(Boolean);
 const hits=lanes[i][1].slice(zh&&lanes[i][1].length===4?2:0,zh&&lanes[i][1].length===4?4:2);
 const segment=document.createDocumentFragment();
 const parts=[];
 for(const word of tokens){
   if(!word.trim()){segment.append(' ');continue}
   const element=document.createElement('span');
   const key=hits.some(x=>word.toLowerCase().includes(x.toLowerCase()));
   const rnd=randomFor((i+1)*97199+parts.length*17891+batch*383841);
   const p=.32+.62*rnd();
   const weights=Array.from({length:16},()=>Math.pow(rnd(),3.4)+.001);
   const sum=weights.reduce((s,x)=>s+x,0);
   const bars=weights.map(x=>x*(1-p)/sum).sort((a,b)=>a-b);
   bars.splice(16,0,p);
   element.textContent=word;
   element.className='tok';
   element.dataset.idx=parts.length;
   element.title=word+'  ·  p = '+p.toFixed(3)+'  ·  log p = '+Math.log(p).toFixed(3);
   element.style.whiteSpace='nowrap';element.style.display='inline-block';
   segment.append(element);
   parts.push({element,word,key,p,bars});
 }
 const content=$('#words'+i);content.append(segment);
 for(const p of parts)p.width=p.element.getBoundingClientRect().width;
 const end=parts.map(p=>p.key).lastIndexOf(true);
 const lastWord=parts.map(p=>/[\p{Letter}\d]/u.test(p.word)).lastIndexOf(true);
 return {parts,hits,entry,end:end<0?Math.max(0,lastWord):end,score:hits.filter(h=>entry.toLowerCase().includes(h.toLowerCase())).length/2}
}
function buildRuns(animate){
 clearTimeout(timer);inspecting=null;
 $('#stories').replaceChildren();$('#scores').replaceChildren();$('#plots').replaceChildren();
 runs=lanes.map((row,i)=>{
  const letter='ABCD'[i], name=row[0][+zh], message=row[2][choices[i]][+zh];
  $('#stories').insertAdjacentHTML('beforeend','<article class="story" data-lane="'+i+'"><div class="story-meta"><svg class="topic" aria-hidden="true"><use href="#topic'+i+'"/></svg>Rollout '+letter+'<span class="counter"></span></div><h3>'+name+'</h3><p class="words" id="words'+i+'"></p></article>');
  $('#scores').insertAdjacentHTML('beforeend','<div class="score" data-lane="'+i+'"><span class="score-letter">'+letter+'</span><div class="score-name">'+name+'<span class="points"></span></div><div class="targets"></div></div>');
  $('#plots').insertAdjacentHTML('beforeend','<div class="distribution" data-lane="'+i+'"><span class="letter">'+letter+'</span><div class="bars" aria-hidden="true">'+('<i class="bar"></i>'.repeat(16))+'<i class="bar picked"></i></div><div class="prob"><span></span><small></small></div></div>');
  const run=drawTokens(i,message);
  run.plot=$$('#plots .distribution')[i];run.bars=[...run.plot.querySelectorAll('.bar')];
  run.scorebox=$$('.score')[i];run.counter=$$('.counter')[i];
  return run
 });
 total=Math.max(...runs.map(r=>r.parts.length));t=animate?1:total;render();setPlaying(animate);
}
function render(){
 let done=0, sum=0;
 for (const [i,r] of runs.entries()){
   const full=r.parts.length, n=Math.min(t,full), finished=n===full;
   const chosen=inspecting?.i===i&&inspecting.j<n?inspecting.j:finished?r.end:Math.max(n-1,0);
   const curr=r.parts[chosen];
   r.counter.textContent=n+' / '+full;
   for(const [j,p] of r.parts.entries()){
     const e=p.element;
     e.className='tok'+(j>=n?' draft':j===chosen?(finished?' light':' light live'):'');
     if(j>=n&&!reduce){
        if(!e.style.width){
           e.textContent=p.word;
           e.style.display='inline-block';
           e.style.width=p.width+'px';
           e.style.overflow='hidden';e.style.verticalAlign='bottom';
        }
        const alphabet='oeiajz≡ₓ+wr/·yλt';
        e.textContent=Array.from(p.word,c=>/[\p{Letter}\d]/u.test(c)?alphabet[Math.floor(Math.random()*alphabet.length)]:c).join('');
     }else{
        if(e.style.width){e.style.cssText='white-space:nowrap;display:inline-block'}
        e.textContent=p.word;
     }
   }
   r.plot.querySelector('.prob span').textContent='“'+curr.word.replace(/(.+)[.?,。？]$/,'$1')+'”';
   r.plot.querySelector('.prob small').textContent='p='+curr.p.toFixed(2);
   r.plot.title=curr.element.title;
   r.bars.forEach((b,j)=>b.style.height=(Math.pow(curr.bars[j],.64)*100).toFixed(2)+'%');
   if(finished){done++;sum+=r.score}
   r.scorebox.querySelector('.points').textContent=finished?'+'+r.score.toFixed(1):'···';
   r.scorebox.querySelector('.targets').innerHTML=r.hits.map(term=>'<span><b>'+(!finished?'·':r.entry.toLowerCase().includes(term.toLowerCase())?'✓':'−')+'</b> '+term+'</span>').join('');
 }
 $('#count').textContent=done+lang('/4 scored','/4 已计分');
 $('#mean').textContent=done?'+'+(sum/done).toFixed(2):'—';
 $('#traceLabel').textContent=inspecting?('ABCD'[inspecting.i]+' · log p = '+Math.log(runs[inspecting.i].parts[inspecting.j].p).toFixed(3)):lang('Step ','步数 ')+String(t).padStart(2,'0')+' / '+total;
 $('#prev').disabled=t<=1;$('#next').disabled=t>=total;
}
// Leave completed introductions in place for reading before the next pass.
// Replaying the same sample preserves token widths and keeps the page still.
let simulationVisible=true;
function scheduleStep(){
 clearTimeout(timer);
 if(!playing||document.hidden||!simulationVisible)return;
 timer=setTimeout(()=>{
  if(t===total&&reduce){setPlaying(false);return}
  t=t===total?1:t+1;
  render();scheduleStep()
 }, t===total?7300:Math.floor(4100/total))
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 simulationVisible=entry.isIntersecting;scheduleStep()
}).observe($('#sim'));
document.addEventListener('visibilitychange',scheduleStep);
function setPlaying(v){
 playing=v;
 icon('#playback',playing?'pause':t===total?'refresh':'play');
 $('#playback span').textContent=playing?lang('Pause','暂停'):t===total?lang('Replay','重播'):lang('Play','继续');
 $('#playback').title=playing?lang('Pause animations','暂停页面动效'):lang('Play animations','播放页面动效');
 const paused=!playing||reduce;
 if(root.classList.contains('paused')!==paused){
  root.classList.toggle('paused',paused);
  document.dispatchEvent(new Event('motionchange'));
 }
 scheduleStep();
}
$('#playback').onclick=()=>{inspecting=null;if(!playing&&t===total)t=1;render();setPlaying(!playing)};
$('#resample').onclick=()=>{batch++;choices=choices.map(v=>(v+1+Math.floor(Math.random()*2))%3);buildRuns(!reduce)};
for(const [id,inc] of [['#prev',-1],['#next',1]])$(id).onclick=()=>{
 inspecting=null;t=Math.max(1,Math.min(total,t+inc));render();setPlaying(false)
};
$('#stories').onclick=e=>{
 const elem=e.target.closest('.tok');if(!elem)return;
 const i=+elem.closest('.story').dataset.lane,j=+elem.dataset.idx;
 if(j>=t)return;
 inspecting=inspecting?.i===i&&inspecting.j===j?null:{i,j};
 setPlaying(false);render();
};
function showInfo(show){$('#info').setAttribute('aria-expanded',show);$('#explainer').hidden=!show}
$('#info').onclick=()=>showInfo($('#explainer').hidden);
function showMenu(open){$('#menu').setAttribute('aria-expanded',open);$('#nav').classList.toggle('open',open)}
$('#menu').onclick=()=>showMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.cap'))showInfo(false);if(!e.target.closest('#menu'))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){showInfo(false);showMenu(false)}});
const navLinks=$$('nav a');
function scrollSection(){
 let active=navLinks[0];
 for(const a of navLinks)if($(a.hash).getBoundingClientRect().top<innerHeight*.36)active=a;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-10)active=navLinks.at(-1);
 for(const a of navLinks){
   a.classList.toggle('current',a===active);
   if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
}
window.addEventListener('scroll',scrollSection,{passive:true});
function setSeason(){
 root.classList.toggle('winter',winter);
 $('meta[name="theme-color"]').content=winter?'#0d203d':'#faf9f5';
 icon('#theme',winter?'sun':'snow');
 $('#theme span').textContent=winter?lang('Daily','日常'):lang('Winter','冬日');
 $('#theme').setAttribute('aria-label',winter?lang('Switch to daily theme','切换日常主题'):lang('Switch to winter theme','切换冬日主题'));
 $('#scene').setAttribute('aria-label',winter?lang('Shake the snow','摇落雪花'):lang('Say hello to Clawd and the little planet','向 Clawd 和小星球打招呼'));
 $('#scene .speech').textContent=lang('Hi!', '你好！');
 $('#sceneReply').textContent='';
 hello=0;
 $('#scene').dispatchEvent(new Event('scene-reset'));
 window.drawScene?.(winter);
}
let hello=0;
function greet(){
 if(winter)return;
 const messages=[
  ['Hi!', '你好！', 'joy'],
  ['3² + 4² = 5²','3² + 4² = 5²', 'shine'],
  ['> hello_','> 你好_', 'wink'],
  ['p = 1.00','p = 1.00', 'wow'],
  ['Hello, ZJU!','你好，浙大！', 'love']
 ];
 hello=(hello+1)%messages.length;
 $('#scene .speech').textContent=messages[hello][+zh];
 $('#sceneReply').textContent=$('#scene .speech').textContent;
 $('#scene').dispatchEvent(new CustomEvent('greeting',{detail:messages[hello][2]}));
}
$('#scene').addEventListener('click',greet);
$('.brand').addEventListener('click',greet);
$('#theme').onclick=()=>{winter=!winter;store.set('season',winter?'winter':'daily');setSeason()};
function updateK(){
 const k=Number($('#k').value); $('#kVal').textContent='k = '+k;
 const val=c=>(k*k*c).toLocaleString('en-US');
 $('#numbers').textContent=val(18)+' + '+val(32)+' = '+val(50);
}
$('#k').oninput=updateK;
let toast;
$('#copyEmail').onclick=async()=>{
 const mail='yaoyuhao03@zju.edu.cn';
 try{await navigator.clipboard.writeText(mail);$('#notice').textContent=lang('Email copied','邮箱已复制')}
 catch{const r=document.createRange();r.selectNodeContents($('.email a'));const s=window.getSelection();s.removeAllRanges();s.addRange(r);$('#notice').textContent=lang('Address selected. Copy it with Ctrl/Cmd+C.','已选中邮箱，按 Ctrl/Cmd+C 复制。')}
 clearTimeout(toast);toast=setTimeout(()=>$('#notice').textContent='',3000)
};
let saved=[];
try{saved=JSON.parse(store.get('notes')||'[]')}catch{}
const board=$('#board');
let depth=1;
function fillBoard(){
 board.replaceChildren();
 notes.forEach((n,i)=>{
  const card=document.createElement('div');card.tabIndex=0;card.className='note';
  card.style.setProperty('--angle',[-3,2,2,-3][i]+'deg');
  card.style.setProperty('--tape',['#e9a484','#a8b494','#e5c37f','#c1b5d3'][i]);
  card.innerHTML='<span>'+n[+zh]+'</span><small>#'+n[2]+'</small>';board.append(card);
  const position=(x,y)=>{
    const clamp=x=>Math.max(0,Math.min(1,x));
    const a=clamp(x),b=clamp(y);
    card.style.left='calc('+a*100+'% - '+a*card.offsetWidth+'px)';
    card.style.top='calc('+b*100+'% - '+b*card.offsetHeight+'px)';
    saved[i]=[a,b]
  };
  position(...(saved[i]||[i%2?.89:.10,i>1?.875:.12]));
  const move=(x,y)=>position(x/(board.clientWidth-card.offsetWidth),y/(board.clientHeight-card.offsetHeight));
  let dx,dy;
  card.onpointerdown=e=>{if(e.button!==0)return;dx=e.clientX-card.offsetLeft;dy=e.clientY-card.offsetTop;card.setPointerCapture(e.pointerId);card.style.zIndex=++depth};
  card.onpointermove=e=>{if(card.hasPointerCapture(e.pointerId))move(e.clientX-dx,e.clientY-dy)};
  card.onlostpointercapture=()=>store.set('notes',JSON.stringify(saved));
  card.onkeydown=e=>{const d={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(!d)return;e.preventDefault();card.style.zIndex=++depth;move(card.offsetLeft+d[0],card.offsetTop+d[1]);store.set('notes',JSON.stringify(saved))}
 })
}
$('#reset').onclick=()=>{saved=[];fillBoard();store.set('notes','[]')};
let pendingResize;
window.addEventListener('resize',()=>{clearTimeout(pendingResize);pendingResize=setTimeout(()=>{fillBoard();scrollSection()},100)});
const translations=$$('[data-zh]').map(el=>[el,el.innerHTML]);
function display(animate){
 root.lang=zh?'zh-CN':'en';
 for(const [el,en] of translations)el.innerHTML=zh?el.dataset.zh:en;
 $('#lang').setAttribute('aria-label',lang('切换到中文','Switch to English'));
 $('#repos').innerHTML=projects.map(([path,name,en,cn])=>'<a class="project" href="'+repoURL+path+'"><strong>'+name+'</strong>'+arrow+'<p>'+lang(en,cn)+'</p></a>').join('');
 setSeason();buildRuns(animate);fillBoard();scrollSection()
}
$('#lang').onclick=()=>{zh=!zh;store.set('lang',zh?'zh':'en');display(playing&&!reduce)};
motionPreference.addEventListener('change',event=>{
 reduce=event.matches;
 buildRuns(!reduce);
});
display(false);
if(!reduce)document.fonts.ready.then(()=>{if(!reduce&&!batch&&!playing&&!inspecting)buildRuns(true)});
document.fonts.ready.then(()=>{if(location.hash&&navLinks.some(a=>a.hash===location.hash))$(location.hash).scrollIntoView({behavior:'instant'})});

