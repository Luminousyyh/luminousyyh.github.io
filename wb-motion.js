// A guarded, two-file patch interpreter. Each frame is computed from the preimages.
(() => {
  'use strict';
  const fig=document.getElementById('wb-motion');
  const one=s=>fig.querySelector(s), many=s=>Array.from(fig.querySelectorAll(s));
  const tabs=many('.wb-modes button'), files=many('.wb-files'), play=one('.wb-play');
  const tr=(a,b)=>document.documentElement.lang.startsWith('zh')?b:a;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const master=()=>reduced.matches||document.documentElement.classList.contains('paused');
  let mode=0,step=1,manual=false,paused=false,visible=false,timer;
  const running=()=>!paused&&(!master()||manual);
  const P=[0,0,1], inverseP=[0,1,0];
  function transform(repo,[file,before,after]){
    if(repo===null||repo[file]!==before)return null;
    const result=repo.slice();result[file]=after;return result;
  }
  function frames(){
    const initial=[0,0],p=transform(initial,P),q=mode===1?[0,1,2]:[1,0,1];
    const observed=mode===2?null:transform(p,q);
    return [initial,p,observed,transform(observed,inverseP)];
  }
  function sync(){
    clearTimeout(timer);
    const on=running(),label=on?tr('Pause','暂停'):tr('Play','播放');
    fig.dataset.running=String(on);
    play.title=label;play.setAttribute('aria-label',label);
    play.innerHTML='<svg class="icon" aria-hidden="true"><use href="#'+(on?'pause':'play')+'"/></svg>';
    if(on&&visible&&!document.hidden)timer=setTimeout(()=>{step=(step+1)%4;paint();},step===3?4100:2750);
  }
  function paint(){
    const chain=frames(),blocked=step===3&&mode===1,unknown=mode===2&&step>=2;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
    const r=blocked?chain[2]:chain[step];
    const l=step===0?chain[0]:chain[step-1];
    const fileNames=['add.py','test.py'];
    const op=['R₀','P','Q','P⁻¹'][step];
    const head=unknown?tr('Unknown','未知'):blocked?tr('Guard failed','前置条件失败'):step===3?tr('Q preserved','保留 Q'):tr('Observed','已观察');
    one('.wb-badge').textContent=head;
    fig.dataset.state=(blocked||unknown)?'warn':'ok';
    const board=(repo,heading,right)=>'<div class="wb-label">'+heading+'</div>'+fileNames.map((name,j)=>{
      const changed=right&&repo&&l&&repo[j]!==l[j];
      const klass=blocked&&j===0?'conflict':changed?(j?'green':'rust'):!repo?'unknown':'';
      return '<div class="wb-file '+klass+'"><span>'+name+'</span><strong>'+(repo?'v'+repo[j]:'?')+'</strong></div>';
    }).join('');
    files[0].innerHTML=board(l,tr('Before','变更前'),false);
    files[1].innerHTML=board(r,tr('After','变更后'),true);
    one('.wb-op').innerHTML='<em>'+op+'</em><svg viewBox="0 0 84 20" aria-hidden="true"><path d="M1 10H79M71 3L79 10L71 17"/>'+
      (blocked||unknown?'<path d="M37 2L47 18 M37 18L47 2" stroke-width="3"/>':'<circle cx="6" cy="10" r="3"/>')+'</svg>';
    const stages=[tr('Start','初始'),tr('Apply P','应用 P'),tr('Apply Q','应用 Q'),tr('Undo P','撤销 P')];
    many('.wb-steps button').forEach((b,i)=>{b.setAttribute('aria-pressed',step===i);b.textContent=stages[i];});
    one('output').textContent=(step+1)+' / 4';
    one('figcaption').textContent=[
      tr('Two files start at v0. Each patch records the value it expects before writing.','两个文件的初值均为 v0。每个补丁都记录它要求的原值。'),
      tr('P changes add.py from v0 to v1. Its inverse can restore v0 only when it finds v1.','P 把 add.py 从 v0 改为 v1。逆补丁只有读到 v1 时才能恢复原值。'),
      [tr('Q changes test.py. The two patches write to different files.','Q 修改 test.py。两个补丁写入不同的文件。'),
       tr('Q now writes to add.py as well. It replaces v1 with v2.','这次 Q 也写入 add.py，把 v1 改为 v2。'),
       tr('Q reports success, but the Git observation failed. We cannot tell which files changed.','Q 报告完成，但 Git 观测失败。此时无法判断哪些文件发生了变化。')][mode],
      [tr('Undoing P restores add.py. The edit to test.py survives. This argument concerns fixed patches.','撤销 P 恢复了 add.py，Q 对 test.py 的修改得以保留。这个推论针对固定补丁。'),
       tr('Undoing P would require v1. The guard sees v2 and blocks the write, preserving Q.','撤销 P 需要 v1。实际读到 v2，前置条件阻止了写入，Q 的修改得以保留。'),
       tr('Missing evidence leaves the guard undecided. This example withholds rollback until the files can be checked.','证据缺失，无法确认逆补丁的前置条件。示例暂停回滚，等待重新检查文件。')][mode]
    ][step];
    sync();
  }
  one('.wb-steps').innerHTML='<button type="button"></button>'.repeat(4);
  many('.wb-steps button').forEach((b,i)=>b.onclick=()=>{step=i;paused=true;paint();});
  tabs.forEach((b,i)=>b.onclick=()=>{mode=i;step=2;paint();});
  play.onclick=()=>{if(running()){paused=true;manual=false;}else{paused=false;manual=true;}sync();};
  fig.hidden=false;paint();
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.12}).observe(fig);
  document.addEventListener('visibilitychange',sync);
  const change=()=>{manual=false;sync();};
  reduced.addEventListener('change',change);
  document.addEventListener('motionchange',change);
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
