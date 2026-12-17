// Two independent clocks. Training points are actual replay predictions from
// a small single-board CPU run. The readout pane uses a paper validation trace.
(() => {
  'use strict';
  const fig=document.getElementById('core-motion');
  if (!fig || typeof coreUpdates==='undefined' || typeof coreExample==='undefined') return;
  const $=selector=>fig.querySelector(selector), all=selector=>Array.from(fig.querySelectorAll(selector));
  const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const tr=(en,zh)=>root.lang.startsWith('zh') ? zh : en;
  const ink='var(--ink)', mid='var(--mid)', dim='var(--muted)', green='var(--cm-good)', red='var(--cm-ink)';
  const grid='var(--cm-mark)', paper='var(--cm-page)', mono='var(--mono)', serif='var(--serif)';
  const {q,boards,target}=coreExample, rows=coreUpdates.steps, channels=[0,1,2];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const maxBy=(list,score)=>list.reduce((i,j)=>score(i)>=score(j)?i:j);
  const count=(s,truth)=>[...s].reduce((a,d,i)=>a+(d===truth[i]),0);
  const correct=rows.map(row=>count(row[3],coreUpdates.target));
  const firstSolved=correct.indexOf(81);
  const urlPoint=Number(new URL(location.href).searchParams.get('update'));
  const pinned=Number.isInteger(urlPoint)&&urlPoint>0&&urlPoint<=rows.length&&location.hash==='#core-motion';
  const at=channels.map(i=>{
    const t=q.findIndex((r,t)=>t>0 && q[t-1][i]>0 && r[i]>0);
    return t<0?q.length-1:t;
  });
  const rng=$('input'), play=$('.cm-toggle'), prev=$('.cm-prev'), next=$('.cm-next');
  const frames={loss:pinned?urlPoint-1:reduced.matches?firstSolved:0,train:0,read:reduced.matches?q.length-1:0};
  const lengths={loss:rows.length,train:6,read:q.length};
  let mode='loss', column=0, zoom=false, speed=1, chart=null, lastDraw='', lastCaption='';
  let visible=false, running=!pinned&&!reduced.matches, manual=false, resumeOnLeave=false;
  let elapsed=0, previous=0, raf=0, pointer=null, hover=false, clickLock=false;
  const enabled=()=>running && (manual || (!reduced.matches&&!root.classList.contains('paused')));
  const n=()=>frames[mode], last=()=>lengths[mode]-1;
  const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
  const path=(d,color=ink,width=1,extra='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const dot=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
  const label=(x,y,words,size=11,c=mid,anchor='middle',font=mono,weight=450)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" fill="${c}" font-size="${size}" font-weight="${weight}">${words}</text>`;
  const title=(el,text)=>{el.title=text;el.setAttribute('aria-label',text)};
  function say(head,body){
    if(lastCaption===head+body)return;
    lastCaption=head+body;
    $('.cm-say strong').textContent=head;
    $('.cm-say span').textContent=body;
  }

  // Cells update in place, including the raw predictions at the clue positions.
  function makeBoard(node,source,training=false){
    let body='';
    for(let j=0;j<81;j++){
      const x=j%9*12,y=Math.floor(j/9)*12, fixed=source.clues[j]!=='0';
      body+=`<g transform="translate(${x} ${y})"><rect width="12" height="12"/><text x="6" y="9.3"></text>${training&&fixed?'<path d="M.5 .5H3.4L.5 3.4Z"/>':''}</g>`;
    }
    for(let j=0;j<=108;j+=12)body+=path('M0 '+j+'h108 M'+j+' 0v108',j%36?grid:mid,j%36?.37:.91);
    node.innerHTML=svg(108,108,body);
    const cells=Array.from(node.querySelectorAll('g'));
    let old='';
    return s=>{
      if (s===old)return;
      cells.forEach((el,j)=>{
        const fixed=source.clues[j]!=='0',v=s[j],valid=v===source.target[j],change=old[j]!==v;
        const cls=training?(valid?'cm-ok':'cm-error')+(fixed?' cm-given':''):
          (v==='0'||valid?(fixed?'cm-fixed':'cm-digit'):'cm-error');
        el.setAttribute('class',cls+(!training&&change?' cm-changed':''));
        if(change)el.querySelector('text').textContent=v==='0'?(training?'·':''):v;
      });
      node.dataset.solved=String(s===source.target);
      old=s;
    };
  }
  const trainBoard=makeBoard($('.cm-prediction'),coreUpdates,true);
  const liveBoard=makeBoard($('.cm-live'),coreExample);
  const keptBoard=makeBoard($('.cm-kept'),coreExample);

  function plot(){
    const host=$('.cm-plot'),w=Math.round(host.clientWidth),h=w<310?145:Math.min(220,Math.round(w*.47));
    const k=frames.loss,span=zoom?32:rows.length-1,lo=clamp(k-Math.floor(span/2),0,rows.length-span-1),hi=lo+span;
    const values=rows.slice(lo,hi+1).map(r=>r[column]);
    const top=13,bottom=h-25,left=29,right=w-12;
    const peak=Math.max(...values);
    const unit=[.05,.1,.2,.25,.5,1,1.5,2].find(v=>peak<=5*v)||Math.ceil(peak/5);
    const ymax=Math.ceil(peak/unit)*unit;
    const x=i=>left+(right-left)*(i-lo)/span, y=v=>bottom-(bottom-top)*v/ymax;
    const points=values.map((v,j)=>[x(j+lo),y(v)]);
    const line='M'+points.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L');
    let g=`<defs><linearGradient id="cm-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${red}" stop-opacity=".18"/><stop offset="1" stop-color="${red}" stop-opacity=".015"/></linearGradient><clipPath id="cm-elapsed"><rect id="cm-cover" x="0" y="0" width="${x(k)}" height="${h}"/></clipPath></defs>`;
    const decimals=unit>=1?0:(unit*10%1?unit*100%1?3:2:1);
    for(let i=0;i<=Math.round(ymax/unit);i++){
      const v=i*unit;
      g+=path('M'+left+' '+y(v)+'H'+right,grid,i?.65:1,i?'stroke-dasharray="2 4"':'');
      g+=label(left-6,y(v)+3.3,v===0?'0':v.toFixed(decimals),10,dim,'end');
    }
    const ticks=zoom?[lo,lo+8,lo+16,lo+24,hi]:[0,127,255,383,hi];
    for(const t of ticks){
      g+=label(x(t),h-6,t+1,10,dim);
      g+=path('M'+x(t)+' '+bottom+'v4',grid);
    }
    // No smoothing or downsampling. All recorded updates are plotted.
    g+=path(line,red,1.1,'opacity=".4"');
    g+=`<g clip-path="url(#cm-elapsed)"><path d="${line} V${bottom} H${left}Z" fill="url(#cm-fill)"/>${path(line,red,1.42)}</g>`;
    for(let j=lo;j<=hi;j++){
      if(correct[j]===81)g+=dot(x(j),y(rows[j][column]),3.8,green,'stroke="'+paper+'" stroke-width="1.1"');
    }
    if(zoom)points.forEach(([a,b],j)=>{if(correct[j+lo]!==81)g+=dot(a,b,2.25,paper,'stroke="'+red+'" stroke-width="1.15"')});
    g+=`<g id="cm-marker">${path('M0 '+top+'V'+bottom,ink,1,'stroke-dasharray="2 3" opacity=".65"')}<g id="cm-nib">${dot(0,0,9,red,'opacity=".13"')}${dot(0,0,4.5,red,'stroke="'+paper+'" stroke-width="2"')}</g></g>`;
    g+='<g id="cm-coordinate" visibility="hidden"><rect width="92" height="22" rx="5" fill="'+ink+'"/>'+label(46,15,'',10,paper)+'</g>';
    host.innerHTML=svg(w,h,g);
    chart={host,lo,hi,left,right,x,y,w,cover:$('#cm-cover'),marker:$('#cm-marker'),nib:$('#cm-nib')};
  }
  function loss(){
    const k=n(),r=rows[k],v=r[column],hits=correct[k];
    if(!chart||k<chart.lo||k>chart.hi)plot();
    const X=chart.x(k);
    const tip=$('#cm-coordinate');
    tip.setAttribute('visibility',hover?'visible':'hidden');
    if(hover){
      tip.setAttribute('transform','translate('+clamp(X-46,1,chart.w-93)+' '+(chart.y(v)<47?chart.y(v)+14:chart.y(v)-34)+')');
      tip.querySelector('text').textContent='#'+(k+1)+' · '+v.toFixed(4);
    }
    chart.cover.setAttribute('width',X);
    chart.marker.setAttribute('transform','translate('+X+' 0)');
    chart.nib.setAttribute('transform','translate(0 '+chart.y(v)+')');
    $('.cm-metric strong').textContent=v.toFixed(4);
    $('.cm-series').textContent=column?tr('Task + Q loss','任务损失 + Q 损失'):tr('Task loss','任务损失');
    $('.cm-tick b').textContent=(k+1)+' / '+rows.length;
    $('.cm-zoom').textContent=zoom?tr('Full curve','完整曲线'):tr('Zoom in','局部放大');
    $('.cm-zoom').setAttribute('aria-pressed',zoom);
    $('.cm-status b').textContent=hits+' / 81';
    $('.cm-accuracy').style.setProperty('--cm-score',100*hits/81+'%');
    $('.cm-counts').classList.toggle('complete',hits===81);
    $('.cm-counts').innerHTML='<span><i class="cm-point"></i>'+(hits===81?tr('Solved','全对'):tr((81-hits)+' wrong','错 '+(81-hits)+' 格'))+'</span><span>'+tr('Winner ','优胜 ')+'C'+r[2]+'</span>';
    trainBoard(r[3]);
    if(hits===81){
      say(k===firstSolved?tr('The first complete solution','第一次全对'):tr('All 81 cells are correct','81 格全部正确'),
        column ? tr('Task loss is '+r[0].toFixed(4)+'. The correctness head adds '+(r[1]-r[0]).toFixed(4)+', causing this spike even with a solved board.',
                     '棋盘全部正确。任务损失为 '+r[0].toFixed(4)+'，正确性预测头又贡献了 '+(r[1]-r[0]).toFixed(4)+'，使总损失出现尖峰。')
               : tr('Every cell matches the solution. Select Total to see how the correctness head changes the loss, then step forward once.',
                    '每一格都和解答一致。切换到「总计」可看见正确性预测项造成的损失尖峰，再向前走一步看看棋盘的变化。'));
    } else if(k===firstSolved+1){
      say(tr('Three cells change again','下一次更新又错了三格'),
          tr('This is the next training update on the same puzzle with fresh noise. One exact answer does not guarantee the next one.',
             '模型用新的随机扰动再次训练同一道题。上次全对，这次仍有三格预测错误。'));
    } else say(tr('Learning one Sudoku','从一道数独开始'),
      tr('Scrub the curve to inspect the winning board before each update. This small model trains on one puzzle. Red cells are errors. Corners mark clues.',
         '在曲线上移动或拖动，查看每次更新前的优胜棋盘。这是小模型在同一道题上的训练演示。红色表示预测错误，角标表示已知格。'));
  }

  function showChoice(node,draw,i,t){
    const card=node.parentElement, s=i===null?coreExample.clues:boards[t][i];
    const wrong=81-count(s,target);
    draw(s);
    card.querySelector('b').textContent=i===null?'—':tr('t = ','步 ')+(t+1);
    const text=card.querySelector('small');
    text.textContent=i===null?tr('Waiting…','等待中…'):'C'+i+' · '+(wrong?tr(wrong+' wrong','错 '+wrong+' 格'):tr('Solved','全对'));
    text.style.color=i===null?dim:wrong?red:green;
  }
  function readout(){
    const t=n(), winner=maxBy(channels,i=>q[t][i]);
    const ready=channels.filter(i=>at[i]<=t);
    const chosen=ready.length?maxBy(ready,i=>q[at[i]][i]):null;
    const col=chart.x(t);
    chart.marker.setAttribute('transform','translate('+col+' 0)');
    chart.cover.setAttribute('width',col+.5);
    for(const i of channels){
      const ball=$('#cm-tip'+i);
      ball.setAttribute('transform','translate('+col+' '+chart.y(i,t)+')');
      ball.setAttribute('fill',boards[t][i]===target?green:red);
      const value=$('#cm-q'+i);
      value.textContent=q[t][i].toFixed(2).replace('-','−');
      value.setAttribute('fill',i===winner?ink:dim);
      value.setAttribute('font-weight',i===winner?750:400);
      $('#cm-crown'+i).style.opacity=i===winner?1:0;
      $('#cm-save'+i).style.opacity=at[i]<=t?1:0;
    }
    showChoice($('.cm-live'),liveBoard,winner,t);
    showChoice($('.cm-kept'),keptBoard,chosen,chosen===null?0:at[chosen]);
    const msg=t===0?
      ['Three paths, one puzzle','三条轨迹，同一道题','Each curve follows the model’s score Q for one chain on validation puzzle 0, seed 3. Only the marker colors use the answer key.','曲线是三条轨迹的模型评分 Q。标记颜色由答案核对，模型选择时看不到真值。数据来自种子 3 的第 0 道验证题。']:
      t===1?['The first saved board','第一次保留答案','C2 is the first chain with two positive scores in a row. It keeps its board at step 2 with Q = 3.23.','C2 首先连续两次得到正分，保留了第 2 步的棋盘，Q = 3.23。']:
      t<6?['Keep a copy at step 3','保留第 3 步的答案','Each chain saves its board after two positive scores. C1 wins on saved scores with 3.73. The three chains keep running.','各条轨迹在连续两次正分后保留答案。C1 以 3.73 的保留分胜出，三条轨迹继续推理。']:
      t===6?['A solution slips away','第 7 步，解答消失','C0 changes 45 cells to wrong answers. Its score falls, so C1 still wins the live comparison.','C0 改错了 45 格，它的分数也随之下降。此刻最高分仍然属于 C1。']:
      t===last()?['Thirty errors at the last step','最后一步，错了 30 格','The highest final score picks C0. C1’s answer saved at step 3 is still correct. This is one recorded validation example.','末步最高分选中了 C0。第 3 步保留的 C1 仍然全对。这是论文中的一个验证样例。']:
      boards[t][winner]!==target?['A confident mistake','高分也会选错','The top score now points to a wrong board. The saved solution stays intact.','当前分数最高的答案有误。提前保留的解答仍然正确。']:
      ['The live answer recovers','当前答案重新答对','The top-scoring board is correct again. The saved board has stayed the same since step 3.','当前评分最高的棋盘又答对了。提前保留的棋盘从第 3 步起一直没变。'];
    say(tr(msg[0],msg[1]),tr(msg[2],msg[3]));
  }
  function traceChart(){
    const host=$('.cm-lanes'),w=Math.round(host.clientWidth),compact=w<390,mini=w<315;
    const h=mini?210:compact?230:Math.min(354,Math.round(.66*w));
    const a=mini?26:compact?37:94,b=w-(mini?38:50),dy=(h-46)/3;
    const x=t=>a+(b-a)*t/(q.length-1),base=i=>24+dy*(i+.44),y=(i,t)=>base(i)-q[t][i]*dy/17;
    let g=`<defs><clipPath id="cm-elapsed"><rect id="cm-cover" width="${w}" height="${h}"/></clipPath></defs>`;
    if(!compact){
      // A small stack of input grids splits into three measured traces.
      for(let i=0;i<3;i++)g+=path(`M47 ${h/2} C${a-22} ${h/2} 54 ${base(i)} ${a} ${base(i)}`,dim,1,'stroke-dasharray="2 3"');
      g+=`<g transform="translate(3,${h/2-22})"><rect x="-2" y="-2" width="46" height="46" fill="${paper}" stroke="${grid}" transform="rotate(-9 21 21)"/><rect width="45" height="45" rx="2" fill="${paper}" stroke="${dim}"/>`;
      for(let k=1;k<9;k++)g+=path('M0 '+(5*k)+'h45 M'+(5*k)+' 0v45',k%3?grid:dim,k%3?.4:.75);
      [...coreExample.clues].forEach((c,i)=>{if(c!=='0')g+=dot(i%9*5+2.5,Math.floor(i/9)*5+2.5,1.36,ink)});
      g+='</g>'+label(26,h/2+42,tr('Input','输入'),11,mid,'middle',serif);
    }
    g+=label(a,12,tr('Recursion step','推理步数'),10.5,mid,'start')+label(w-2,12,'Q',12,mid,'end',serif,580);
    for(const t of [0,3,7,11,15]){
      g+=label(x(t),h-4,t+1,10.5,dim)+path('M'+x(t)+' 23V'+(h-21),grid,.55,'stroke-dasharray="1 4"');
    }
    for(const i of channels){
      const d='M'+q.map((_,t)=>x(t)+' '+y(i,t)).join('L');
      const Y=base(i);
      g+=path('M'+a+' '+Y+'H'+b,grid,.8,'stroke-dasharray="4 3"');
      g+=label(a-9,Y-(compact?0:14)+3,'C'+i,11.5,ink,'end',mono,600);
      g+=path(d,grid,1.35)+`<g clip-path="url(#cm-elapsed)">`+path(d,mid,1.5);
      for(let t=0;t<q.length;t++){
        const X=x(t),Yt=y(i,t),r=mini?2.45:3.15;
        g+=boards[t][i]===target?dot(X,Yt,r,green):`<rect x="${X-r}" y="${Yt-r}" width="${2*r}" height="${2*r}" rx=".7" fill="${red}"/>`;
      }
      g+='</g>';
      g+=dot(x(at[i]),y(i,at[i]),mini?5.3:6.7,'none',`id="cm-save${i}" stroke="${ink}" stroke-width="1.35"`);
      g+=`<text id="cm-q${i}" x="${w-1}" y="${Y+4}" font-size="${mini?10:12}" text-anchor="end"></text>`;
      g+=path('M'+(w-30)+' '+(Y+9)+'q13 -2 28 0',red,1.8,'id="cm-crown'+i+'"');
    }
    g+=`<g id="cm-marker"><rect x="-5" y="21" width="10" height="${h-41}" rx="4" fill="${ink}" opacity=".055"/>`+path('M0 21V'+(h-20),dim,.9,'stroke-dasharray="2 3"')+'</g>';
    for(const i of channels)g+=`<g id="cm-tip${i}">${dot(0,0,8,'inherit','opacity=".17"')}${dot(0,0,4.4,'inherit','stroke="'+paper+'" stroke-width="1.5"')}</g>`;
    host.innerHTML=svg(w,h,g);
    chart={host,lo:0,hi:q.length-1,left:a,right:b,x,y,w,marker:$('#cm-marker'),cover:$('#cm-cover')};
  }

  // The loss and winning chain are recorded. The geometry explains the update.
  function replayChart(){
    const host=$('.cm-training'), w=Number.parseFloat(getComputedStyle(host).width)-parseFloat(getComputedStyle(host).paddingLeft)*2;
    const tight=w<415,h=tight?344:Math.min(418,Math.max(330,w*.54));
    const row=rows[frames.loss], win=row[2],losses=row.slice(4);
    const a=tight?23:47,b=w-(tight?72:114),base=h*.46,dy=h*.257;
    const y=i=>base+(i-1)*dy;
    const phase=n(),labels=[tr('Explore','探索'),tr('Task loss','任务损失')];
    let g=label(0,13,labels[0],11,mid,'start')+label(w-1,13,labels[1],11,mid,'end');
    g+=`<defs><marker id="cm-return" viewBox="0 0 9 9" refX="8" refY="4.5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L9 4.5 0 9 2 4.5Z" fill="${red}"/></marker></defs>`;
    const width=b-a;
    for(const i of channels){
      const chosen=i===win,selected=phase>=3&&chosen;
      const tone=selected?green:phase>2?dim:[red,green,'var(--c)'][i];
      const u=y(i),xx=f=>a+width*f;
      const d=`M${a} ${base} C${xx(.16)} ${base} ${xx(.14)} ${u} ${xx(.32)} ${u} S${xx(.58)} ${u-34} ${xx(.71)} ${u} Q${xx(.83)} ${u+23} ${b} ${u}`;
      g+=`<g opacity="${phase>=3&&!chosen ? .48 : 1}">`+path(d,grid,1.5,'stroke-dasharray="3 4"');
      const reveal=phase===1 || (phase===4&&chosen);
      if(phase)g+=path(d,tone,selected?2.5:1.65,reveal?'data-draw pathLength="1" stroke-dasharray="1 1"':'');
      g+=label(xx(.39),u-20,'C'+i,12,tone,'middle',mono,620);
      if(phase>0){
        g+=`<path d="${d}" id="cm-path${i}" fill="none" stroke="none"/>`;
        if(reveal)g+=dot(0,0,4.5,tone,`data-flow="${i}" stroke="${paper}" stroke-width="1.4"`);
      }
      g+=`<rect x="${b+3}" y="${u-17}" width="${w-b-4}" height="34" fill="${selected?green:paper}" stroke="${selected?green:grid}" rx="6"/>`;
      g+=label((b+w)/2+1,u+4,phase>=2?losses[i].toFixed(4):'···',tight?11.5:14,selected?paper:ink,'middle',mono,550);
      g+='</g>';
    }
    g+=dot(a,base,tight?16:21,ink)+label(a,base+5,'x',19,paper,'middle',serif,600);
    if(phase===5){
      const origin=y(win)+22;
      g+=path(`M${w-12} ${origin} C${w-10} ${h-15} ${w-22} ${h-16} ${w*.55} ${h-16} S${a} ${h-29} ${a} ${base+28}`,red,2,'data-draw pathLength="1" stroke-dasharray="1 1" marker-end="url(#cm-return)"');
      g+=label(w*.52,h-26,tr('Task gradient','任务梯度'),14,red,'middle',serif,620);
    }
    host.innerHTML=svg(w,h,g);
    const points=all('[data-flow]').map(el=>[el,$('#cm-path'+el.dataset.flow)]);
    const paths=all('[data-draw]');
    for (const i of channels){
      const line=$('#cm-path'+i);
      if(!line)continue;
      for(const f of [.39,.64,.86]){
        const p=line.getPointAtLength(line.getTotalLength()*f);
        line.insertAdjacentHTML('afterend',dot(p.x,p.y,3.8,paper,`stroke="${mid}" stroke-width="1.4" data-node="${f}"`));
      }
    }
    const nodes=all('[data-node]');
    chart={animate:frac=>{
      const f=1-Math.pow(1-clamp(frac*1.25,0,1),3);
      paths.forEach(el=>el.setAttribute('stroke-dashoffset',1-f));
      if(phase===1)nodes.forEach(el=>el.style.opacity=f>=+el.dataset.node?1:0);
      for(const [el,line] of points){
        const p=line.getPointAtLength(line.getTotalLength()*f);
        el.setAttribute('transform','translate('+p.x+' '+p.y+')');
      }
    }};
    const id='C'+win;
    const copy=[
      ['One puzzle, three candidates','同一题，三条轨迹','The candidates start with the same clues and share the model weights. This diagram follows the selected training update.','三条候选轨迹使用相同题面和模型权重。这里演示的是损失曲线上选中的一次更新。'],
      ['Explore with different noise','加入不同的随机扰动','The solver saves each incoming state and noise sample so it can reproduce the winning path.','模型分别保存每条轨迹的输入状态和随机扰动，以便重放优胜轨迹。'],
      ['Score each candidate','计算三条轨迹的损失','The training labels give a task loss for each candidate. The values shown here come from the same training update.','根据训练标签计算任务损失。这三个数值来自同一次训练更新。'],
      [id+' wins the comparison',id+' 的损失最低','The smallest task loss is '+losses[win].toFixed(4)+'. This selects the path that receives the task gradient.','最小任务损失为 '+losses[win].toFixed(4)+'。只有优胜轨迹接收任务梯度。'],
      ['Replay '+id,'重放 '+id,'Recompute the winner using its original state and noise before changing any weights.','保持权重不变，使用这条轨迹原来的状态和噪声重新计算。'],
      ['Send the gradient back','梯度回传','The task gradient flows through the winner’s last cycle. A separate correctness head learns from all three detached states.','任务梯度通过优胜轨迹的最后一个循环回传。正确性预测头从三条轨迹分离出的状态学习。']
    ][phase];
    say(tr(copy[0],copy[1]),tr(copy[2],copy[3]));
  }
  function render(rebuild=false){
    const entering=lastDraw!==mode;
    if(entering){
      lastDraw=mode;fig.dataset.mode=mode;
      // The two plots share a single time cursor. Retire its old SVG before switching.
      for(const selector of ['.cm-plot','.cm-lanes','.cm-training'])$(selector).replaceChildren();
      $('.cm-stage').hidden=mode!=='read';
      $('.cm-training').hidden=mode!=='train';
      $('.cm-fit').hidden=mode!=='loss';
      all('[data-view]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.view===mode));
      chart=null;
    }
    $('.cm-meta').textContent=mode==='loss'?tr('CPU · one training puzzle','CPU · 单题训练'):mode==='train'?tr('Update ','训练迭代 ')+(frames.loss+1):tr('Validation · seed 3 · puzzle 0','验证集 · 种子 3 · 题目 0');
    if(mode==='loss'){
      if(rebuild||!chart)plot();
      loss();
    } else if(mode==='read'){
      if(rebuild||!chart)traceChart();
      readout();
    } else replayChart();
    rng.max=last()+1;rng.value=n()+1;
    rng.setAttribute('aria-valuetext',mode==='loss'?tr('Update ','第 ')+(n()+1)+tr(', loss ',' 次更新，损失 ')+rows[n()][column].toFixed(4)+tr(', correct ','，正确 ')+correct[n()]+'/81':(n()+1)+' / '+(last()+1));
    fig.dataset.step=n()+1;
    fig.style.setProperty('--cm-pct',(100*n()/last())+'%');
    fig.style.setProperty('--cm-steps',mode==='loss'?16:last());
    prev.disabled=n()===0;next.disabled=n()===last();
    $('output').textContent=String(n()+1).padStart(mode==='loss'?3:2,'0')+' / '+String(last()+1).padStart(2,'0');
    if(entering||rebuild){
      title(prev,tr('Previous step','上一步'));title(next,tr('Next step','下一步'));
      title(rng,mode==='loss'?tr('Training update','训练迭代'):tr('Step','步骤'));
      title($('.cm-speed'),tr('Change playback speed','切换播放速度'));
      title($('.cm-expand'),dialog.open?tr('Close enlarged figure','关闭放大图'):tr('Enlarge figure','放大展示图'));
      $('.cm-expand').innerHTML=svg(20,20,path(dialog.open?'M2 7H7V2M13 2V7H18M2 13H7V18M13 18V13H18':'M2 7V2H7M13 2H18V7M2 13V18H7M13 18H18V13','currentColor',1.5));
      $('.cm-first').textContent=tr('First solve ↗','首次全对 ↗');
    }
    animate();
  }
  function duration(){
    if(mode==='train')return 2250;
    if(mode==='read')return n()===last()?3500:[0,1,2,6,7].includes(n())?2150:1000;
    if(n()===0||n()===last())return 1550;
    if(correct[n()]===81)return 2750;
    return 100;
  }
  function animate(){
    if(mode==='train')chart.animate(reduced.matches||!enabled()?1:elapsed/duration());
    if(mode==='read'&&n()>0&&!reduced.matches&&enabled()){
      const t=1-Math.pow(1-clamp(elapsed/340,0,1),3),x=chart.x(n()-1+t);
      chart.marker.setAttribute('transform','translate('+x+' 0)');
      chart.cover.setAttribute('width',x+.5);
      for(const i of channels){
        const y=chart.y(i,n()-1)*(1-t)+chart.y(i,n())*t;
        $('#cm-tip'+i).setAttribute('transform','translate('+x+' '+y+')');
      }
    }
  }
  function tick(now){
    const delta=previous?Math.min(200,now-previous):0;
    previous=now;
    elapsed+=delta*speed;
    if(elapsed>=duration()){
      elapsed=0;
      frames[mode]=(n()+1)%lengths[mode];
      render();
    }else if(mode!=='loss')animate();
    raf=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(raf);previous=0;
    const on=enabled(),active=on&&visible&&!document.hidden;
    fig.dataset.running=active;
    play.innerHTML=svg(16,16,on?'<path d="M3 2h3v12H3zm7 0h3v12h-3z"/>':'<path d="M4 1l10 7-10 7Z"/>');
    title(play,on?tr('Pause','暂停'):tr('Play','播放'));
    if(active)raf=requestAnimationFrame(tick);
  }
  function seek(k){
    running=false;elapsed=0;
    frames[mode]=clamp(Math.round(k),0,last());render();schedule();
  }
  function leave(){
    if(!hover)return;
    hover=false;
    if(mode==='loss')$('#cm-coordinate').setAttribute('visibility','hidden');
    if(resumeOnLeave)running=true;
    resumeOnLeave=false;schedule();
  }
  for(const el of [$('.cm-plot'),$('.cm-lanes')]){
    const scrub=e=>{
      if(el!==chart?.host)return;
      const bounds=el.getBoundingClientRect();
      const x=(e.clientX-bounds.left)*chart.w/bounds.width;
      const i=chart.lo+clamp((x-chart.left)/(chart.right-chart.left),0,1)*(chart.hi-chart.lo);
      if(!hover){resumeOnLeave=running;hover=true}
      if(running || Math.round(i)!==n())seek(i);
      else if(mode==='loss')loss();
    };
    el.addEventListener('pointermove',e=>{
      if(pointer===e.pointerId || (!clickLock&&pointer===null&&e.pointerType==='mouse'&&!e.buttons))scrub(e);
    });
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      pointer=e.pointerId;clickLock=e.pointerType==='mouse';
      el.setPointerCapture(pointer);scrub(e);resumeOnLeave=false;
    });
    el.addEventListener('lostpointercapture',()=>{pointer=null;leave()});
    el.addEventListener('pointerleave',()=>{clickLock=false;if(pointer===null)leave()});
  }
  rng.oninput=()=>seek(+rng.value-1);
  prev.onclick=()=>seek(n()-1);next.onclick=()=>seek(n()+1);
  play.onclick=()=>{
    running=!enabled();manual=true;
    if(running&&n()===last()){frames[mode]=0;elapsed=0}
    render();schedule();
  };
  $('.cm-speed').onclick=()=>{
    speed=speed===1?2:speed===2 ? .5 : 1;
    $('.cm-speed').textContent=speed+'×';
  };
  $('.cm-zoom').onclick=()=>{zoom=!zoom;running=false;render(true);schedule()};
  $('.cm-first').onclick=()=>{seek(firstSolved)};
  all('[data-view]').forEach(b=>b.onclick=()=>{
    if(mode===b.dataset.view)return;
    leave();clickLock=false;mode=b.dataset.view;elapsed=0;
    if(mode==='train'){frames.train=reduced.matches?5:0}
    running=mode!=='loss' && !reduced.matches;
    render(true);schedule();
  });
  all('[data-col]').forEach(b=>b.onclick=()=>{
    column=Number(b.dataset.col);
    all('[data-col]').forEach(c=>c.setAttribute('aria-pressed',c===b));
    render(true);
  });
  // The native dialog keeps keyboard focus inside and supports Escape.
  const dialog=document.createElement('dialog'), spot=document.createComment('CoRe figure');
  dialog.className='cm-modal';document.body.append(dialog);fig.before(spot);
  $('.cm-expand').onclick=()=>{
    if(dialog.open)return dialog.close();
    dialog.append(fig);dialog.showModal();dialog.setAttribute('aria-label','CoRe');
    $('.cm-expand').focus({preventScroll:true});render(true);
  };
  dialog.onclose=()=>{spot.after(fig);render(true);$('.cm-expand').focus({preventScroll:true})};
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  new MutationObserver(()=>{render(true);schedule()}).observe(root,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('motionchange',()=>{manual=false;render();schedule()});
  reduced.addEventListener('change',()=>{manual=false;running=!reduced.matches;render();schedule()});
  document.addEventListener('visibilitychange',schedule);
  fig.hidden=false;render(true);schedule();
  let width=fig.clientWidth;
  new ResizeObserver(()=>{
    if(width!==fig.clientWidth){width=fig.clientWidth;render(true)}
  }).observe(fig);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:0}).observe(fig);
})();
