import MarkdownIt from 'markdown-it';
import katex from 'katex';
import {readFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const md = MarkdownIt({html:false, typographer:false, linkify:false});
export const escape = md.utils.escapeHtml;

function math(tex, displayMode=false) {
  return katex.renderToString(tex.trim(), {
    displayMode, output: 'htmlAndMathml', strict:'ignore',
    trust:false, throwOnError:true
  });
}

// One tokenizer for inline math, numerical citations and references to tagged equations.
// Markdown must not treat [0,1], subscripts, or < inside TeX as markup.
md.inline.ruler.before('escape','math-and-links',(state,silent)=>{
  const {src,pos,env}=state;
  let html, end;
  if(src[pos]==='$'){
    let next=pos+1;
    while((next=src.indexOf('$',next))>=0 && src[next-1]==='\\') next++;
    if(next<0||next>=state.posMax) return false;
    html=math(src.slice(pos+1,next));
    end=next+1;
  }else if(src[pos]==='[' && env?.cite){
    const c=/^\[(\d+)\](?!\()/.exec(src.slice(pos));
    if(!c) return false;
    const n=c[1];
    const ident=`cite-${n}-${env.citations.length+1}`;
    if(!silent)env.citations.push({n,ident});
    html=`<a class="citation" id="${ident}" href="#ref-${n}">[${n}]</a>`;
    end=pos+c[0].length;
  }else return false;
  if(!silent)state.push('inline_html','',0).content=html;
  state.pos=end;
  return true;
});
md.renderer.rules.inline_html=(tokens,i)=>tokens[i].content;
const rawText=md.renderer.rules.text;
md.renderer.rules.text=(tokens,i,opts,env,slf)=>{
  const original=rawText(tokens,i,opts,env,slf);
  if(!env?.cite)return original;
  return original.replace(/(式\s*|(?:[Ee]q\.|[Ee]quation)\s+)([（(])(\d+)([）)])/g,
    (label,prefix,a,n,b)=>env.labels.has(n)?`${prefix}<a class="xref" href="#eq-${n}">${a}${n}${b}</a>`:label);
};
function figureFile(dir,base){
  const file=['svg','png','webp'].map(ext=>base+'.'+ext).find(f=>existsSync(join(dir,f)));
  assert(file,'Missing image '+base);
  const bytes=readFileSync(join(dir,file));
  if(file.endsWith('.png'))return [file,bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
  const size=/viewBox=["']0 0 ([\d.]+) ([\d.]+)["']/.exec(bytes.toString('utf8',0,1500));
  assert(size,'Missing viewBox '+file);
  return [file,Math.round(+size[1]*10),Math.round(+size[2]*10)];
}
function sectionId(post,i,label,zh){
  if(label==='参考文献'||label==='References')return 'references';
  assert(post.anchors?.[i-1], 'Missing section id for '+label);
  return post.anchors[i-1];
}
export function typeset(post,lang,dir){
  const zh=lang==='zh';
  const raw=readFileSync(join(dir,'tools/blog/articles',post.id+'.'+lang+'.md'),'utf8')
    .replace(/^\uFEFF/,'').replaceAll('\r','').trim();
  const displays=[];
  const blocks=raw.replace(/^\$\$[ \t]*\n([\s\S]*?)\n\$\$[ \t]*$/gm,
      (_,tex)=>'\n\n@@formula'+(displays.push(tex)-1)+'\n\n')
    .split(/\n[ \t]*\n+/).map(t=>t.trim()).filter(Boolean);
  const env={cite:true,citations:[],labels:new Set([...raw.matchAll(/\\tag\{(\d+)\}/g)].map(m=>m[1]))};
  const inline=t=>md.renderInline(t,env);
  const refs=new Map();
  const items=[];
  let out='', fig=0, inBib=false, tocHTML='', tags=[], cap='', idIndex=0;
  for(let i=0;i<blocks.length;i++){
    const block=blocks[i];
    const head=/^## ([^\n]+)$/.exec(block);
    if(head){
      const title=head[1], id=sectionId(post,items.length+1,title,zh);
      if(!items.length)out+='\n@@contents\n';
      items.push({title,id});
      inBib=id==='references';
      out+=`\n<h2 id="${id}"><a href="#${id}">${inline(title)}</a></h2>\n`;
      if(inBib)out+='<ol class="bibliography">\n';
      continue;
    }
    if(inBib){
      for(const line of block.split(/\n(?=\[\d+\] )/)){
        const entry=/^\[(\d+)\]\s+([\s\S]+)$/.exec(line);
        assert(entry,'Invalid reference '+line);
        const [,n,body]=entry;
        assert(+n===refs.size+1,'Expected consecutive references, got '+n);
        const url=/\]\((https?:\/\/[^)]+)\)/.exec(body);
        assert(url,'Missing reference URL '+n);
        refs.set(n,url[1]);
        const cite=env.citations.find(c=>c.n===n);
        const back=cite?`<a class="back" href="#${cite.ident}" aria-label="${zh?'回到首次引用':'Back to first citation'}">↩</a>`:'';
        out+=`<li id="ref-${n}"><span>[${n}]</span><div>${md.renderInline(body)} ${back}</div></li>\n`;
      }
      continue;
    }
    if(block.startsWith('### ')){out+=`<h3>${inline(block.slice(4))}</h3>\n`;continue}
    if(block.startsWith('@@formula')){
      const t=displays[+block.slice(9)];
      const tex=t.replace(/\\tag\{(\d+)\}/,(_,n)=>{tags.push(n);return ''});
      const n=tex===t?null:tags.at(-1);
      const ident=n?'eq-'+n:'display-'+(++idIndex);
      const num=n?`<a class="eqno" href="#eq-${n}">(${n})</a>`:'';
      out+=`<div id="${ident}" class="equation"><div class="tex">${math(tex,true)}</div>${num}</div>\n`;
      continue;
    }
    const img=/^!\[([\s\S]*?)\]\(fig(\d+)\)$/.exec(block);
    if(img){
      assert(+img[2]===++fig,'Nonsequential figure '+block);
      const [file,w,h]=figureFile(join(dir,'blog/fig'),post.id+'-'+fig);
      cap=blocks[++i];assert(cap.startsWith('*')&&cap.endsWith('*'),'Missing figure caption '+block);
      const src='/blog/fig/'+file;
      const parts=post.panels?.[fig]??1;
      const link=parts>1?` class="panels parts-${parts}"`:'';
      const images=Array.from({length:parts},(_,i)=>{
        const label=i===0?`alt="${escape(img[1])}"`:'alt="" aria-hidden="true"';
        return `<span class="panel"><img src="${src}" width="${w}" height="${h}" ${label} decoding="async"></span>`;
      }).join('');
      out+=`<figure id="fig-${fig}"><a href="${src}"${link}>${images}</a>
<figcaption><a href="#fig-${fig}">${zh?'图':'Fig.'} ${fig}</a> ${inline(cap.slice(1,-1))}</figcaption></figure>\n`;
      continue;
    }
    assert(!block.includes('$$')&&!block.includes('](fig')&&!block.includes('\n## '),'Check Markdown '+block);
    if(block.startsWith('| ')){
      const label=zh?'数值复核结果':'Numerical checks';
      out+=`<div class="measurements" tabindex="0" role="region" aria-label="${label}">${md.render(block,env).replaceAll('<th ', '<th scope="col" ')}</div>`;
    }else out+=md.render(block,env);
  }
  assert(inBib&&refs.size,'Missing bibliography');
  assert.equal(post.anchors.length,items.length-1);
  for(const id of refs.keys())assert(env.citations.some(c=>c.n===id),'Uncited reference '+id);
  assert.equal(fig,post.figures);
  assert.equal(tags.length,env.labels.size);
  for(const {n} of env.citations)assert(refs.has(n),'Missing citation '+n);
  const links=items.map(({title,id})=>`<li><a href="#${id}">${md.renderInline(title)}</a></li>`).join('\n');
  tocHTML=`<details class="toc"><summary>${zh?'本文目录':'Contents'}</summary><ol>${links}</ol></details>`;
  out=out.replace('@@contents',()=>tocHTML)+'</ol>';
  assert(!out.includes('@@')&&!out.includes('class="katex-error"'));
  const length=zh?(raw.match(/[\u3400-\u9fff]/g)||[]).length:
    (raw.replace(/\$\$[\s\S]+?\$\$|\$[^$]*\$/g,' ').match(/[a-zA-Z]+(?:[-'][a-z]+)*/g)||[]).length;
  console.log(`${post.slug}/${lang} · ${length} ${zh?'Han chars':'words'} · ${items.length-1} sections · ${displays.length} displays · ${tags.length} tagged · ${fig} figures · ${refs.size} references`);
  return {out,items,refs,fig,tags,length,displays};
}
