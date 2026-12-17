// A private board for each visitor. Text and tags are always rendered as text.
(() => {
  'use strict';
  const board=$('#board'), editor=$('#note-editor'), body=$('#note-body'), tag=$('#note-tag');
  const key='yyh.board.v1', colors=['#e9a484','#a8b494','#e5c37f','#c1b5d3'];
  const id=()=>crypto.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
  const clamp=(a,b,v)=>Math.max(a,Math.min(b,v));
  const validPosition=p=>Array.isArray(p) && p.length===2 && p.every(x=>Number.isFinite(x) && x>=0 && x<=1);
  const defaults=()=>{
    let old=[];
    try { old=JSON.parse(store.get('notes')||'[]'); } catch {}
    return notes.map((n,i)=>({id:'base-'+i,base:i,tag:n[2],color:i,
      wide:validPosition(old?.[i])?old[i]:undefined}));
  };
  const noteText=n=>n.base===undefined?n.text:notes[n.base][+zh];
  function decode(str) {
    const data=JSON.parse(str);
    if (data.version!==1 || !Array.isArray(data.items) || data.items.length>1000) throw Error('format');
    const seen=new Set();
    return data.items.map(n=>{
      if (typeof n.id!=='string' || !/^[\w-]{1,80}$/.test(n.id) || seen.has(n.id) ||
        typeof n.tag!=='string' || n.tag.length>32 || !Number.isInteger(n.color) || !colors[n.color] ||
        (n.base===undefined ? typeof n.text!=='string' || !n.text.trim() || n.text.length>2000 :
          !Number.isInteger(n.base) || !notes[n.base])) throw Error('invalid note');
      seen.add(n.id);
      return {id:n.id,base:n.base,text:n.base===undefined?n.text:undefined,tag:n.tag,color:n.color,
        wide:validPosition(n.wide)?n.wide:undefined,narrow:validPosition(n.narrow)?n.narrow:undefined};
    });
  }
  let items=defaults(), editing, deleted, color=0, depth=1, layout, dirty=false, blocked=false;
  try {
    const saved=localStorage.getItem(key);
    if (saved!==null) items=decode(saved);
  } catch {blocked=true}
  const encode=()=>JSON.stringify({version:1,items});
  function status(message) {
    const el=$('#note-status');
    el.classList.toggle('note-warning',dirty||blocked);
    el.textContent=dirty||blocked?lang('Browser storage unavailable. Export to keep changes.','浏览器存储不可用，请导出备份。'):
      message||lang('Only on this device','仅在本机')+' · '+items.length+lang(' notes',' 张');
    $('#undo-note').hidden=!deleted;
  }
  function save(message) {
    try {
      if (blocked) throw Error('Cannot safely overwrite');
      localStorage.setItem(key,encode());
      dirty=false;
    } catch { dirty=true }
    status(message||lang('Saved in this browser','已保存到本浏览器')+' · '+items.length+lang(' notes',' 张'));
  }
  function arrange() {
    const width=board.clientWidth;
    const narrow=width<490;
    layout=narrow?'narrow':'wide';
    const columns=narrow?1:2, height=narrow?144:160;
    const rows=Math.ceil(items.length/columns);
    board.style.height=(rows?rows*(height+43)+24:144)+'px';
    board.style.setProperty('--card-h',height+'px');
    board.style.setProperty('--card-w',narrow?'85%':'41%');
    const cards=[...board.querySelectorAll('.note')];
    if(!cards.length)return;
    const maxX=width-cards[0].offsetWidth, maxY=board.clientHeight-height;
    cards.forEach((card,i)=>{
      const n=items[i], x=narrow?.5:i%2?.90:.10, y=(Math.floor(i/columns)*(height+43)+32)/maxY;
      const [a,b]=n[layout]||[x,y];
      card.style.left=Math.round(clamp(8,maxX-8,a*maxX))+'px';
      card.style.top=Math.round(clamp(17,maxY-10,b*maxY))+'px';
    });
  }
  function render(focusId) {
    board.replaceChildren();
    if(!items.length) {
      const empty=document.createElement('button');
      empty.type='button';
      empty.textContent=lang('＋ Write your first note','＋ 写下第一张便签');
      empty.onclick=()=>open();
      board.append(empty);
    }
    let focus;
    for(const n of items) {
      const card=document.createElement('button');
      card.type='button';
      card.className='note';
      card.style.setProperty('--angle',[-2.2,1.8,1.4,-1.7][n.color]+'deg');
      card.style.setProperty('--tape',colors[n.color]);
      card.innerHTML='<span class="note-grip" aria-hidden="true"></span><span class="note-text"></span><small></small>'+
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16-1 5 5-1L21 7l-4-4Z M14 6l4 4"/></svg>';
      card.querySelector('.note-text').textContent=noteText(n);
      card.querySelector('small').textContent=n.tag?'#'+n.tag:'';
      card.title=lang('Edit note','编辑便签');
      let pointer=null, moved=false;
      const lift=()=>card.style.zIndex=++depth;
      const move=(x,y)=>{
        const w=board.clientWidth-card.offsetWidth, h=board.clientHeight-card.offsetHeight;
        const a=clamp(8,w-8,x),b=clamp(17,h-10,y);
        card.style.left=a+'px';
        card.style.top=b+'px';
        n[layout]=[a/w,b/h];
      };
      card.onpointerdown=e=>{
        moved=false;
        if(e.button!==0||!e.isPrimary||e.pointerType==='touch'&&!e.target.closest('.note-grip'))return;
        pointer={x:e.clientX,y:e.clientY,left:card.offsetLeft,top:card.offsetTop,id:e.pointerId};
        card.setPointerCapture(e.pointerId);
        lift();
      };
      card.onpointermove=e=>{
        if(pointer?.id!==e.pointerId)return;
        const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
        if(!moved && Math.hypot(dx,dy)<5)return;
        moved=true;
        move(pointer.left+dx,pointer.top+dy);
      };
      card.onlostpointercapture=()=>{
        pointer=null;
        if(moved)save();
      };
      card.onclick=e=>{if(!moved||e.detail===0)open(n)};
      card.onkeydown=e=>{
        const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if(!d)return;
        e.preventDefault();
        lift();
        const px=e.shiftKey?32:8;
        move(card.offsetLeft+d[0]*px,card.offsetTop+d[1]*px);
        save();
      };
      board.append(card);
      if(n.id===focusId)focus=card;
    }
    arrange();
    if(focus){focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest',behavior:'instant'})}
  }
  function open(note) {
    editing=note;
    body.value=note?noteText(note):'';
    body.setCustomValidity('');
    tag.value=note?.tag||'';
    color=note?.color??items.length%4;
    $('#note-heading').textContent=note?lang('Edit note','编辑便签'):lang('New note','新建便签');
    $('#close-note').setAttribute('aria-label',lang('Close','关闭'));
    $('#remove-note').hidden=!note;
    const names=zh?['珊瑚','苔绿','蜂蜜','紫藤']:['Coral','Moss','Honey','Lilac'];
    $('#note-colors').innerHTML=colors.map((c,i)=>'<input type="radio" name="tape" value="'+i+
      '" aria-label="'+names[i]+'" style="--tape:'+c+'" '+(i===color?'checked':'')+'>').join('');
    editor.showModal();
    body.focus();
  }
  $('#new-note').onclick=()=>open();
  $('#close-note').onclick=$('#cancel-note').onclick=()=>editor.close();
  body.oninput=()=>body.setCustomValidity('');
  body.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('#note-form').requestSubmit()}
  };
  $('#note-form').onsubmit=e=>{
    e.preventDefault();
    if(!body.value.trim()||(!editing&&items.length>=1000)){
      body.setCustomValidity(body.value.trim()?lang('Board full','便签板已满'):lang('Write a note first','请输入内容'));
      body.reportValidity();return;
    }
    const n=editing||{id:id()};
    if(!editing||body.value.trim()!==noteText(n)) {
      delete n.base;
      n.text=body.value.trim();
    }
    n.tag=tag.value.trim().replace(/^#+/,'');
    n.color=+$('#note-colors :checked').value;
    if(!editing)items.push(n);
    editor.close();
    render(n.id);
    save();
  };
  $('#remove-note').onclick=()=>{
    if(!editing)return;
    const index=items.indexOf(editing);
    deleted={index,item:editing};
    items.splice(index,1);
    editor.close();
    render();
    save(lang('Note deleted','便签已删除'));
    $('#undo-note').focus({preventScroll:true});
  };
  $('#undo-note').onclick=()=>{
    if(!deleted||items.length>=1000)return;
    items.splice(deleted.index,0,deleted.item);
    const focus=deleted.item.id;
    deleted=null;
    render(focus);
    save();
  };
  $('#reset').onclick=()=>{
    for(const n of items){delete n.wide;delete n.narrow}
    arrange();
    save(lang('Arranged. Text preserved.','已整理，正文保留。'));
  };
  $('#export-notes').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([encode()],{type:'application/json'}));
    a.download='yuhao-notes-'+new Date().toISOString().slice(0,10)+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('#import-notes').onclick=()=>$('#note-file').click();
  $('#note-file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file)return;
    try {
      if(file.size>16000000)throw Error('large backup');
      const other=decode(await file.text());
      const seen=new Set(items.map(n=>JSON.stringify([noteText(n),n.tag,n.color])));
      const add=other.filter(n=>!seen.has(JSON.stringify([noteText(n),n.tag,n.color])));
      if(items.length+add.length>1000)throw Error('full');
      for(const n of add)items.push({...n,id:id(),wide:undefined,narrow:undefined});
      deleted=null;
      render();
      save(lang('Imported ','已导入 ')+add.length+lang(' new notes',' 张新便签'));
    } catch {status(lang('Invalid or oversized backup. Nothing changed.','备份无效或过大，原有内容未更改。'))}
  };
  window.addEventListener('storage',e=>{
    if(e.key!==key||dirty||blocked)return;
    if(editor.open){
      blocked=true;
      status();
      return;
    }
    try {items=e.newValue?decode(e.newValue):defaults();deleted=null;render();status()}catch{blocked=true;status()}
  });
  new ResizeObserver(arrange).observe(board);
  new MutationObserver(()=>{render();status()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
  status();
})();

