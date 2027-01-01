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
const [coreProject,foxProject,wbProject,primeProject]=[
 {
  name:['CoRe','CoRe'], topic:['Recursive reasoning','递归推理'],
  path:'CoRE', mark:'topic0', href:'#core-motion', action:['Explore the solver','交互演示'],
  detail:['Follow 512 training updates on a single Sudoku, then compare two ways of choosing an answer on a separate validation puzzle.','在一道数独上回看 512 次训练更新，再用另一道验证题比较两种选择答案的方法。'],
  terms:[['Sudoku','answer'],['数独','答案']],
  samples:[
    ['A model can solve a Sudoku and then lose the answer. When should it stop?','模型解出数独后，继续推理反而可能改错答案。该在哪一步停下来？'],
    ['Watch a small model learn one Sudoku, one update at a time.','拖动训练曲线，逐步看一个小模型如何学会填完一道数独。'],
    ['Which path should get the gradient, and which answer should the solver keep?','哪条轨迹应该接收梯度？解题时，又应该保留哪一步的答案？']
  ]
 },
 {
  name:['SentiFox','SentiFox'], topic:['Agent collaboration','智能体协作'],
  path:'Sentifox', mark:'topic1', href:'https://luminousyyh.github.io/Sentifox/', action:['Inspect the run','查看实测记录'],
  detail:['See how agents choose reviewers for 100,000 distinct tasks. The animation shows the 48 accepted reviews in the separate 60-agent pilot.','查看十万份不同任务如何匹配复核同伴。小图展示独立的 60 人先导实验中获接单的 48 份邀请。'],
  terms:[['agents','review'],['智能体','复核']],
  samples:[
    ['How do 60 DeepSeek agents choose a teammate to review their work?','60 个 DeepSeek 智能体如何选择复核同伴？'],
    ['60 agents sent review requests. Their peers accepted 48 of them.','60 个智能体各发出一份复核邀请，其中 48 份获接单。'],
    ['The agents chose who to ask for a review. Some peers got several requests.','智能体各自选择复核人。有的同伴收到了多份邀请。']
  ]
 },
 {
  name:['wb-exec','wb-exec'], topic:['Coding tools','编程工具'],
  path:'skill-wb-exec', mark:'topic2', href:'#wb-exec', action:['Explore the paper','查看论文原理'],
  detail:['Delegate a coding task to a second command-line agent, then review its report alongside the actual diff.','把编程任务交给另一个命令行智能体，再对照实际代码差异审查任务报告。'],
  terms:[['agent','diff'],['智能体','差异']],
  samples:[
    ['One agent writes the patch. Another checks the diff before accepting it.','一个智能体写补丁，另一个检查代码差异，再决定是否接受。'],
    ['I built a plugin that lets a coding agent hand a test or refactor to another CLI.','我写了一个插件，让编程智能体把测试或重构任务交给另一个命令行工具。'],
    ['What actually changed? The reviewer gets the diff alongside the task report.','代码究竟改了哪里？审查者可以对照任务报告和实际差异。']
  ]
 },
 {
  name:['Prime Triples','素数三元组'], topic:['Additive number theory','加法数论'],
  path:'pythagorean-prime-triples', mark:'topic3', href:'#prime-triples', action:['Read the study','查看预印本'],
  detail:['Explore the 3–4–5 geometry behind the shifts. The public repository contains the manuscript and a script for checking its finite calculations.','调节同一个参数，观察勾股数 3、4、5 如何生成三个位移。仓库提供手稿和有限计算核验脚本。'],
  terms:[['primes','shift'],['素数','位移']],
  samples:[
    ['Can two triples of primes share one square shift? I study which even numbers might be exceptions.','两组素数三元组能否共用一个平方位移？我研究哪些偶数可能成为例外。'],
    ['The sides of a 3–4–5 triangle give the three shift sizes in my preprint.','把勾股数 3、4、5 分别平方再翻倍，就得到预印本里的三个位移系数。'],
    ['Counting exceptional cases is one way to study a pattern in the primes.','要理解素数的规律，也可以先估计有多少个例外。']
  ]
 }
];
function project(path,name,mark,topic,terms,...samples){
 return {path,name:[name,name],mark:'mark-'+mark,topic,terms,samples,href:repoURL+path}
}
const frameProject={
 path:'one-bad-frame',name:['One Bad Frame','One Bad Frame'],mark:'mark-frames',topic:['3D vision','三维视觉'],
 href:'#one-bad-frame',action:['Compare tokens','对比两种标记'],
 detail:['One unrelated image can throw off seven camera poses. Move the reference tokens in VGGT and see which ones matter.','一张无关照片就能让另外七个视角的位姿估计失准。试着移动 VGGT 的参考标记，看看哪一组影响更大。'],
 terms:[['frame','poses'],['图像','位姿']],
 samples:[
  ['Why does one bad reference frame change the camera poses of seven other views?','为什么一张无关的参考图像会影响另外七个视角的相机位姿？'],
  ['I kept all eight views fixed and moved the reference tokens in VGGT.','我固定八张图像，只交换 VGGT 的参考标记。'],
  ['Can a vote across views tell us when to switch the reference frame?','让八个视角投票，能否判断何时该换一张参考图像？']
 ]
};
const lowgearProject={
 path:'lowgear',name:['Lowgear','Lowgear'],mark:'mark-mouse',topic:['Desktop agents','桌面智能体'],
 href:'https://luminousyyh.github.io/lowgear/',action:['Project site','项目主页'],
 detail:['Choose which windows to share, give a voice command and review the proposed edit. Lowgear has its own cursor. Move yours to take over.','选好共享窗口，说出任务，再核对即将写入的内容。Lowgear 有自己的光标，移动你的鼠标就能接管。'],
 terms:[['voice','windows'],['语音','窗口']],
 samples:[
  ['I use voice commands to move a value between two windows. My mouse stays free.','我用语音指挥智能体在两个窗口间复制数据，鼠标仍由我控制。'],
  ['Lowgear shows me what it plans to write. I can take over before it acts.','Lowgear 会先展示准备写入的内容，我可以随时接管。'],
  ['Which windows can a desktop agent see when I give it a voice command?','发出语音指令时，桌面智能体能看到哪些窗口？']
 ]
};
const harnessProject=project('ernie-harness','ERNIE Harness','terminal',['Coding tools','编程工具'],[['terminal','browser'],['终端','浏览器']],
 ['Start a coding task in the terminal and resume it in the browser.','在终端创建编程任务，再到浏览器里接着做。'],
 ['The terminal and the web workbench share the same goal.','终端和网页工作台共用同一个任务目标。']);
const gateProject=project('laya-decide','laya-decide','gate',['Action checks','操作确认'],[['model','ask'],['模型','询问']],
 ['A local model decides when an agent should ask before acting.','本地模型判断智能体何时应该先询问再操作。'],
 ['Should the agent ask before it runs this command?','执行这条命令之前，智能体该不该先询问？']);
const siteProject=project('luminousyyh.github.io','Personal site','site',['Interactive web','交互网页'],[['notes','papers'],['便签','论文']],
 ['The source for this site includes draggable notes and interactive figures for my papers.','这个主页的源码包含可拖动便签和论文交互图。'],
 ['I built this page so you can step through the figures in my papers.','在这个主页上，你可以逐步查看论文里的图。']);
const itProject=project('IT-Diffusion','IT-Diffusion','image',['Image inpainting','图像修复'],[['diffusion','pixels'],['扩散','像素']],
 ['Can diffusion fill the gap while keeping the visible pixels intact?','扩散模型如何补全缺口，同时保留已知像素？'],
 ['Watch a diffusion sampler restore the missing patch step by step.','观察扩散采样器如何一步步复原缺失的图块。']);
const multimodalProject=project('a2a_robustness_project','Multimodal Robustness','layers',['Vision and text','图文模型'],[['image','text'],['图像','文本']],
 ['What happens when both the image and the text are corrupted?','同时干扰图像和文本，模型的表现会如何变化？'],
 ['Compare noise in one input with noise in both the image and its caption.','比较只干扰一个输入和同时干扰图像与描述的结果。']);
const lstmProject=project('LSTM','LSTM','series',['Time series','时间序列'],[['memory','series'],['记忆','序列']],
 ['How does an LSTM use memory to model a time series?','LSTM 如何借助记忆来分析时间序列？'],
 ['Which earlier observations still matter later in a time series?','时间序列中，哪些早期观测会影响后续分析？']);
const ddsProject=project('DDS-FPGA-Based-Altera-DE2-','DDS on FPGA','wave',['Digital design','数字电路'],[['frequency','FPGA'],['频率','步长']],
 ['I built a signal generator on an FPGA with coarse and fine frequency control.','我在 FPGA 上实现了信号发生器，可切换步长来粗调或微调频率。'],
 ['Change the tuning step on a DE2 board to adjust the output frequency.','在 DE2 开发板上改变调节步长，控制输出信号。']);
const potProject=project('POT','POT','transport',['Fork · Transport','Fork · 最优传输'],[['transport','Python'],['传输','求解器']],
 ['POT provides Python solvers for optimal transport. This is my fork.','POT 为最优传输问题提供 Python 求解器。这里是我的 Fork。'],
 ['What is the cheapest way to transport mass between two distributions?','在两个分布之间，怎样以最小代价传输质量？']);
const pluginsProject=project('awesome-dsh-plugin','awesome-dsh-plugin','plugin',['Fork · Plugins','Fork · 插件'],[['plugins','Harness'],['插件','目录']],
 ['This fork lists community plugins for DeepSeek Harness.','这份 Fork 保留了 DeepSeek Harness 的社区插件目录。'],
 ['Browse community tools in the DeepSeek Harness catalogue.','在 DeepSeek Harness 目录中浏览社区工具。']);
const profileProject=project('Luminousyyh','GitHub profile','site',['About me','个人资料'],[['GitHub','projects'],['GitHub','项目']],
 ['My GitHub profile links to my projects and research.','我的 GitHub 主页整理了研究和开源项目。'],
 ['Where can you find the code for my recent projects?','到哪里找我近期项目的代码？']);
const featured=[frameProject,lowgearProject,coreProject,foxProject];
const selected=[...featured,wbProject,primeProject];
const moreProjects=[harnessProject,itProject,multimodalProject,gateProject];
const groups=[
 {label:['Featured','精选'],items:featured},
 {label:['Studies','研究专题'],items:[wbProject,primeProject,itProject,multimodalProject]},
 {label:['More code','更多代码'],items:[harnessProject,gateProject,lstmProject,ddsProject]},
 {label:['Web & forks','网页与 Fork'],items:[siteProject,profileProject,potProject,pluginsProject]}
];
const directoryOnly=[
 ['VisibilityOT','Occlusion after compression','压缩后的遮挡'],
 ['OneBitTwoViews','Active vision','主动视觉'],
 ['Slot-JEPA-Geometry','Shifted grids','移位网格'],
 ['villani','Empty repository','空仓库']
];
let groupIndex=0,cycling=true;
const currentProjects=()=>groups[groupIndex].items;
function projectMark(row){
 return '<svg class="topic" aria-hidden="true"><use href="#'+row.mark+'"/></svg>'
}
function renderProjects(){
 $('#repos').innerHTML=selected.map((p,i)=>{
   const target=p.name[+zh],code=repoURL+p.path;
   const links=[[p.href,p.action[+zh]]];
   if(p===frameProject)links.push([code+'/blob/main/innovation_v2/report_v2/assignment1_v2.pdf','PDF']);
   if(p===lowgearProject)links.push([code+'/releases/download/v0.6.0/Lowgear-Windows-x64.zip',lang('Get Windows x64','下载 Windows x64')]);
   if(p.path==='Sentifox')links.push([p.href+'#workplace',lang('Field study','真实案例')]);
   if(p.path==='CoRE')links.push([code+'/blob/main/paper/CoRe.pdf','PDF']);
   if(p.path==='pythagorean-prime-triples')links.push(['https://hexagonmath.org/2612.02892','Hexagon']);
   if(code!==p.href)links.push([code,'GitHub']);
   const metric={'one-bad-frame':'VGGT',lowgear:'v0.6.0',CoRE:lang('512 updates','512 次更新'),Sentifox:lang('100k tasks','十万份任务'),'skill-wb-exec':lang('CLI plugin','命令行插件'),'pythagorean-prime-triples':lang('Preprint','预印本')}[p.path]||'GitHub';
   const info='<a class="work-repo" href="'+code+'" aria-label="'+target+' · GitHub"><svg class="icon" aria-hidden="true"><use href="#github"/></svg><span>'+metric+'</span>'+arrow+'</a>';
   return '<article class="work" id="project-'+p.path+'" data-lane="'+(i%4)+'"><button type="button" class="work-preview" data-preview="'+p.path+'" aria-label="'+target+'" hidden></button><div><div class="work-heading"><h3><a href="'+p.href+'">'+target+'</a></h3>'+info+'</div><p>'+p.detail[+zh]+'</p><div class="work-links">'+
     links.map(([url,label])=>'<a href="'+url+'">'+label+(url.endsWith('.zip')?' ↓':arrow)+'</a>').join('')+'</div></div></article>'
 }).join('');
 $('#more-repos').innerHTML=moreProjects.map(({path,name,href,samples},i)=>
   '<article class="work" data-lane="'+(i%4)+'"><button type="button" class="work-preview" data-preview="'+path+'" aria-label="'+name[+zh]+'" hidden></button><div>'+
   '<div class="work-heading"><h3><a href="'+href+'">'+name[+zh]+'</a></h3><a class="work-repo" href="'+href+'" aria-label="'+name[+zh]+' · GitHub"><svg class="icon" aria-hidden="true"><use href="#github"/></svg>'+arrow+'</a></div>'+
   '<p>'+samples[0][+zh]+'</p>'+(path==='IT-Diffusion'?'<div class="work-links"><a href="#it-diffusion">'+lang('Explore the paper','查看论文原理')+arrow+'</a></div>':'')+'</div></article>').join('');
}
const notes=[
 ['An answer can be right at step 3 and gone by step 16.','第 3 步的正确答案，到了第 16 步可能已经消失。','CoRe'],
 ['Who will accept my review request?','谁会接受我的复核邀请？','SentiFox'],
 ['Before trusting a task report, read the diff.','收到任务报告，先看看实际改了什么。','wb-exec'],
 ['“Almost all” still leaves room for a single exception.','“几乎所有”仍然允许存在一个反例。','primes']
];
let batch=0, runs=[], total=0, t=0, playing=false, timer, inspecting=null;
const choices=new Map();
const icon=(el,id)=>$(el+' use').setAttribute('href','#'+id);
function syncGroup(){
 $$('#project-groups button').forEach((el,i)=>el.setAttribute('aria-pressed',i===groupIndex));
 $('#group-cycle').setAttribute('aria-pressed',cycling);
 $('#group-cycle').title=cycling?lang('Keep this group','停留在本组'):lang('Cycle through project groups','自动切换项目组');
 $('#group-cycle').setAttribute('aria-label',lang('Cycle project groups','自动切换项目组'));
}
function renderDirectory(){
 const count=groups.reduce((n,g)=>n+g.items.length,directoryOnly.length);
 $('#project-groups').setAttribute('aria-label',lang('Project groups','项目分组'));
 $('#project-groups').innerHTML=groups.map((g,i)=>'<button type="button" data-group="'+i+'" aria-controls="stories">'+g.label[+zh]+' <small>'+g.items.length+'</small></button>').join('');
 $('#index-toggle span').textContent=lang('All '+count+' repos','全部 '+count+' 个仓库');
 $('#project-index').innerHTML=groups.map((group,i)=>
   '<div><h3>'+group.label[+zh]+'</h3>'+group.items.map((p,j)=>
     '<div class="index-line"><button type="button" data-group="'+i+'" data-project="'+j+'" aria-controls="stories">'+p.name[+zh]+'</button>'+
     '<a href="'+repoURL+p.path+'" title="'+p.path+'" aria-label="'+p.path+' · GitHub">'+arrow+'</a></div>').join('')+'</div>').join('')+
   '<div class="index-other">'+directoryOnly.map(([path,en,cn])=>'<a href="'+repoURL+path+'">'+path+' · '+lang(en,cn)+arrow+'</a>').join('')+'</div>';
 syncGroup();
}
function toggleIndex(open){
 $('#project-index').hidden=!open;
 $('#index-toggle').setAttribute('aria-expanded',open);
}
$('#index-toggle').onclick=()=>toggleIndex($('#project-index').hidden);
$('#group-cycle').onclick=()=>{cycling=!cycling;syncGroup();if(cycling&&!playing&&!reduce)setPlaying(true)};
$('#project-browser').addEventListener('click',e=>{
 const btn=e.target.closest('button[data-group]');
 if(!btn)return;
 groupIndex=Number(btn.dataset.group);
 cycling=false;
 syncGroup();
 buildRuns(playing&&!reduce);
 if(btn.hasAttribute('data-project')){
   t=total;render();scheduleStep();
   const story=$$('#stories .story')[Number(btn.dataset.project)];
   story.querySelector('a').focus({preventScroll:true});
   story.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
 }
});
document.addEventListener('click',e=>{if(!e.target.closest('#index-toggle'))toggleIndex(false)});
$('#project-browser').addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#project-index').hidden){toggleIndex(false);$('#index-toggle').focus()}
});
$('#project-browser').addEventListener('focusout',e=>{
 if(e.relatedTarget&&!$('#project-browser').contains(e.relatedTarget))toggleIndex(false)
});
const randomFor=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function drawTokens(i,entry,hits){
 // Keep multi-character targets intact so the highlighted token and its score agree.
 const tokens=entry.match(/[\u3400-\u9fff]+|[\s]+|[^\s\u3400-\u9fff，。、？！；：]+|[，。、？！；：]/gu).flatMap(word=>{
   if(!zh||!/[\u3400-\u9fff]/u.test(word))return [word];
   let rest=word, split=[];
   while(rest){
     const next=hits.find(term=>rest.startsWith(term))||rest[0];
     split.push(next);rest=rest.slice(next.length);
   }
   return split
 });
 const matches=(word,term)=>zh?word===term:word.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g,'')===term.toLowerCase();
 const segment=document.createDocumentFragment();
 const parts=[];
 for(const word of tokens){
   if(!word.trim()){segment.append(' ');continue}
   const element=document.createElement('span');
   const key=hits.some(x=>matches(word,x));
   const rnd=randomFor((4*groupIndex+i+1)*97199+parts.length*17891+batch*383841);
   const p=.32+.62*rnd();
   const weights=Array.from({length:16},()=>Math.pow(rnd(),3.4)+.001);
   const sum=weights.reduce((s,x)=>s+x,0);
   const bars=weights.map(x=>x*(1-p)/sum);
   const selected=Math.floor(rnd()*17);
   bars.splice(selected,0,p);
   element.textContent=word;
   element.className='tok';
   element.dataset.idx=parts.length;
   element.title=word+'  ·  p = '+p.toFixed(3)+'  ·  log p = '+Math.log(p).toFixed(3);
   element.style.whiteSpace='nowrap';element.style.display='inline-block';
   segment.append(element);
   parts.push({element,word,key,p,bars,selected});
 }
 const content=$('#words'+i);content.append(segment);
 for(const p of parts)p.width=p.element.getBoundingClientRect().width;
 const end=parts.map(p=>p.key).lastIndexOf(true);
 const lastWord=parts.map(p=>/[\p{Letter}\d]/u.test(p.word)).lastIndexOf(true);
 const found=hits.filter(h=>parts.some(p=>matches(p.word,h)));
 return {parts,hits,found,end:end<0?Math.max(0,lastWord):end,score:found.length/hits.length}
}
function buildRuns(animate){
 clearTimeout(timer);inspecting=null;hovering=null;
 $('#stories').replaceChildren();$('#scores').replaceChildren();$('#plots').replaceChildren();
 const rows=currentProjects();
 $('#sim').classList.toggle('pair',rows.length===2);
 $('#thread-lines').innerHTML=rows.map((_,i)=>'<path data-lane="'+i+'"/>').join('');
 $('.paths').innerHTML=rows.map((_,i)=>{
   const y=(i+.5)*280/rows.length;
   return '<path data-lane="'+i+'" d="M0 '+y+'C48 '+y+' 32 140 80 140"/>';
 }).join('');
 runs=rows.map((row,i)=>{
  const letter='ABCD'[i], name=row.name[+zh], message=row.samples[choices.get(row.path)??0][+zh];
  $('#stories').insertAdjacentHTML('beforeend','<article class="story" data-lane="'+i+'" data-repo="'+row.path+'"><div class="story-meta">'+projectMark(row)+'<span class="story-field">'+letter+' / '+row.topic[+zh]+'</span><span class="counter"></span></div><h3><a href="'+row.href+'">'+name+arrow+'</a></h3><p class="words" id="words'+i+'"></p></article>');
  $('#scores').insertAdjacentHTML('beforeend','<button type="button" class="score" data-lane="'+i+'" aria-label="'+lang('Inspect ','查看 ')+name+'"><span class="score-letter">'+letter+'</span><span class="score-name">'+name+'<span class="points"></span></span><span class="targets"></span></button>');
  $('#plots').insertAdjacentHTML('beforeend','<button type="button" class="distribution" data-lane="'+i+'"><span class="visually-hidden">'+name+'</span><span class="letter">'+letter+'</span><span class="bars" aria-hidden="true">'+('<i class="bar"></i>'.repeat(16))+'<i class="bar"></i></span><span class="prob"><span></span><small></small></span></button>');
  const run=drawTokens(i,message,row.terms[+zh]);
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
   r.current=chosen;
   r.bars.forEach((b,j)=>{
     b.classList.toggle('picked',j===curr.selected);
     b.style.height=(curr.bars[j]*100).toFixed(2)+'%';
   });
   r.scorebox.style.setProperty('--progress',(100*n/full)+'%');
   r.scorebox.dataset.complete=finished?'yes':'no';
   if(finished){done++;sum+=r.score}
   r.scorebox.querySelector('.points').textContent=finished?'+'+r.score.toFixed(1):'···';
   r.scorebox.querySelector('.targets').innerHTML=r.hits.map(term=>'<span><b>'+(!finished?'·':r.found.includes(term)?'✓':'−')+'</b> '+term+'</span>').join('');
 }
 $('#count').textContent=done+'/'+runs.length+lang(' scored',' 已计分');
 $('#mean').textContent=done?'+'+(sum/done).toFixed(2):'—';
 $('#traceLabel').textContent=inspecting?('ABCD'[inspecting.i]+' · log p = '+Math.log(runs[inspecting.i].parts[inspecting.j].p).toFixed(3)):lang('Step ','步数 ')+String(t).padStart(2,'0')+' / '+total;
 const lane=inspecting&&runs[inspecting.i];
 $('#prev').disabled=lane?inspecting.j<=0:t<=1;
 $('#next').disabled=lane?inspecting.j>=lane.parts.length-1:t>=total;
 $('#traceRange').max=lane?lane.parts.length:total;
 $('#traceRange').value=lane?inspecting.j+1:t;
 $('#traceRange').setAttribute('aria-label',lane?currentProjects()[inspecting.i].name[+zh]+lang(' token',' 词元'):lang('All rollout steps','全部生成步数'));
 requestTrace();
}
// Keep completed introductions in place during reading or keyboard interaction.
let simulationVisible=true;
function scheduleStep(){
 clearTimeout(timer);
 if(!playing||document.hidden||!simulationVisible)return;
 timer=setTimeout(()=>{
  if(t===total&&reduce){setPlaying(false);return}
  if(t===total){
    if(!$('#project-index').hidden || document.querySelector('#sim :focus, #scores :focus, #stories a:hover, #scores :hover')){
      scheduleStep();return
    }
    if(cycling){
      groupIndex=(groupIndex+1)%groups.length;
      syncGroup();buildRuns(true);return
    }
  }
  t=t===total?1:t+1;
  render();scheduleStep()
 }, t===total?8700:Math.floor(4100/total))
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
$('#resample').onclick=()=>{
 batch++;
 for(const {path,samples} of currentProjects()){
   const current=choices.get(path)??0;
   choices.set(path,(current+1+Math.floor(Math.random()*(samples.length-1)))%samples.length)
 }
 buildRuns(!reduce)
};
for(const [id,inc] of [['#prev',-1],['#next',1]])$(id).onclick=()=>{
 seekStep((inspecting?inspecting.j+1:t)+inc)
};
$('#stories').onclick=e=>{
 const elem=e.target.closest('.tok');if(!elem)return;
 const i=+elem.closest('.story').dataset.lane,j=+elem.dataset.idx;
 if(j>=t)return;
 inspecting=inspecting?.i===i&&inspecting.j===j?null:{i,j};
 setPlaying(false);render();
};
function seekStep(step){
 if(inspecting){
  inspecting.j=Math.max(0,Math.min(runs[inspecting.i].parts.length-1,step-1));
  t=Math.max(t,inspecting.j+1)
 }else t=Math.max(1,Math.min(total,step));
 setPlaying(false);render()
}
$('#traceRange').oninput=e=>seekStep(+e.target.value);
let hovering=null,traceFrame;
function requestTrace(){
 cancelAnimationFrame(traceFrame);
 traceFrame=requestAnimationFrame(()=>{
  const focus=hovering??inspecting?.i;
  const graph=$('#thread-lines'), frame=$('#sim').getBoundingClientRect();
  const desktop=window.innerWidth>920;
  graph.setAttribute('viewBox','0 0 '+frame.width+' '+frame.height);
  const coords=r=>{
    const a=r.parts[r.current].element.getBoundingClientRect();
    const b=r.plot.querySelector('.picked').getBoundingClientRect();
    return [a.right-frame.left,a.top-frame.top+2,b.left-frame.left+b.width/2,b.bottom-frame.top];
  };
  const points=desktop?runs.map(coords):[];
  runs.forEach((r,i)=>{
   const active=focus===i;
   for(const node of [r.plot,r.scorebox,r.counter.closest('.story')])node.classList.toggle('linked',active);
   for(const node of [r.plot,r.scorebox])node.setAttribute('aria-pressed',inspecting?.i===i);
   const path=graph.children[i], channel=$('.paths').children[i];
   channel.classList.toggle('linked',active);
   const show=desktop&&(active||focus===undefined&&playing&&t<r.parts.length&&!reduce);
   path.style.opacity=show?(active?'.75':'.25'):'0';
   if(!show)return;
   const [x,y,x2,y2]=points[i];
   const channelY=r.counter.closest('.story').getBoundingClientRect().top-frame.top-7;
   const gutter=$('#stories').getBoundingClientRect().right-frame.left+15;
   const arch=i%2?Math.min(y,y2)-18:channelY;
   path.setAttribute('d','M'+x+' '+y+' C'+x+' '+arch+' '+(x+20)+' '+arch+' '+(x+50)+' '+arch+
    ' H'+gutter+' C'+(gutter+32)+' '+arch+' '+(x2-36)+' '+y2+' '+x2+' '+y2);
  });
 })
}
for(const group of ['#stories','#plots','#scores']){
 const el=$(group);
 el.addEventListener('pointerover',e=>{
   const lane=e.target.closest('[data-lane]');
   if(lane&&e.pointerType!=='touch'){hovering=+lane.dataset.lane;requestTrace()}
 });
 el.addEventListener('pointerleave',()=>{hovering=null;requestTrace()});
 if(group!=='#stories')el.addEventListener('click',e=>{
   const lane=e.target.closest('button[data-lane]');if(!lane)return;
   const i=+lane.dataset.lane;
   inspecting=inspecting?.i===i?null:{i,j:runs[i].current};
   setPlaying(false);render()
 })
}
$('#sim').addEventListener('keydown',e=>{
 if(e.key==='Escape'&&inspecting){inspecting=null;render()}
});
new ResizeObserver(requestTrace).observe($('#sim'));
document.fonts.ready.then(requestTrace);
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
 $('#scene').setAttribute('aria-label',winter?lang('Shake the snow','摇落雪花'):lang('Say hello to the silver tabby','和银虎斑美短打招呼'));
 $('#scene .speech').textContent=lang('Mew!', '喵！');
 $('#sceneReply').textContent='';
 hello=0;
 window.drawScene?.(winter);
}
let hello=0;
function greet(){
 if(winter)return;
 const messages=[
  ['Mew!', '喵！'], ['3² + 4² = 5²','3² + 4² = 5²'], ['Hello, ZJU!', '你好，浙大！'],
  ['2, 3, 5, 7…','下个素数呢？'], ['CoRe × 8', '再推理一轮？'], ['> meow_', '> 喵呜_'],
  ['π ≈ 3.14159', 'π ≈ 3.14159'], ['Team up?', '一起组队？']
 ];
 hello=(hello+1+Math.floor(Math.random()*(messages.length-1)))%messages.length;
 $('#scene .speech').textContent=messages[hello][+zh];
 $('#sceneReply').textContent=$('#scene .speech').textContent;
}
$('#scene').addEventListener('click',greet);
$('.brand').addEventListener('click',greet);
$('#theme').onclick=()=>{winter=!winter;store.set('season',winter?'winter':'daily');setSeason()};
let toast;
$('#copyEmail').onclick=async()=>{
 const mail='yaoyuhao03@zju.edu.cn';
 try{await navigator.clipboard.writeText(mail);$('#notice').textContent=lang('Email copied','邮箱已复制')}
 catch{const r=document.createRange();r.selectNodeContents($('.email a'));const s=window.getSelection();s.removeAllRanges();s.addRange(r);$('#notice').textContent=lang('Address selected. Copy it with Ctrl/Cmd+C.','已选中邮箱，按 Ctrl/Cmd+C 复制。')}
 clearTimeout(toast);toast=setTimeout(()=>$('#notice').textContent='',3000)
};
let pendingResize;
window.addEventListener('resize',()=>{clearTimeout(pendingResize);pendingResize=setTimeout(()=>{scrollSection()},100)});
const translations=$$('[data-zh]').map(el=>[el,el.innerHTML]);
function display(animate){
 root.lang=zh?'zh-CN':'en';
 document.title=lang('Yuhao Yao · Research and projects','Yuhao Yao · 研究与项目');
 $('#prev').setAttribute('aria-label',lang('Previous step','上一步'));
 $('#next').setAttribute('aria-label',lang('Next step','下一步'));
 $('#info').setAttribute('aria-label',lang('About this simulation','关于这次模拟'));
 $('#copyEmail').setAttribute('aria-label',lang('Copy email address','复制邮箱'));
 $('#menu').setAttribute('aria-label',lang('Menu','菜单'));
 for(const [el,en] of translations)el.innerHTML=zh?el.dataset.zh:en;
 for(const link of $$('a[data-blog]'))link.href=(zh?'blog/':'blog/en/')+link.dataset.blog;
 $('#lang').setAttribute('aria-label',lang('切换到中文','Switch to English'));
 renderProjects();renderDirectory();
 setSeason();buildRuns(animate);scrollSection()
}
$('#lang').onclick=()=>{zh=!zh;store.set('lang',zh?'zh':'en');display(playing&&!reduce)};
motionPreference.addEventListener('change',event=>{
 reduce=event.matches;
 buildRuns(!reduce);
});
display(false);
if(!reduce)document.fonts.ready.then(()=>{if(!reduce&&!batch&&!playing&&!inspecting)buildRuns(true)});
document.fonts.ready.then(()=>{if(location.hash&&navLinks.some(a=>a.hash===location.hash))$(location.hash).scrollIntoView({behavior:'instant'})});

