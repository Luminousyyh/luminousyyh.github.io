import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {copyFileSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {posts,series,tags} from './posts.mjs';
import {escape as esc,typeset} from './typeset.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const origin='https://luminousyyh.github.io';
const locales=['zh','en'];
const meta={zh:'zh-CN',en:'en'};
const tr=(lang,a,b)=>lang==='zh'?a:b;
const pathFor=(lang,path='')=>'/blog/'+(lang==='en'?'en/':'')+(path?path+'/':'');
const volume=(p,l)=>series[p.series][l]+tr(l,'（'+p.part.zh+'）',' '+p.part.en);
const titleOf=(p,l)=>volume(p,l)+tr(l,'：',': ')+p.title[l];
const copy=(src,dest)=>{mkdirSync(dirname(dest),{recursive:true});copyFileSync(src,dest)};
const text=(dest,s)=>{mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,s.trimEnd()+'\n')};
const dataDir=join(root,'tools/blog/node_modules/katex');
const dist=join(root,'blog/math');
const webCss=readFileSync(join(dataDir,'dist/katex.min.css'),'utf8')
  .replace(/,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g,'');
assert(!webCss.includes('.ttf')&&!webCss.includes('.woff)'));
text(join(dist,'katex.css'),webCss);
copy(join(dataDir,'LICENSE'),join(dist,'LICENSE.txt'));
for(const f of readdirSync(join(dataDir,'dist/fonts')).filter(x=>x.endsWith('.woff2'))){
  copy(join(dataDir,'dist/fonts',f),join(dist,'fonts',f));
}
const fullDate=(d,l)=>new Intl.DateTimeFormat(l==='zh'?'zh-CN':'en-US',{
  dateStyle:'long',timeZone:'UTC'
}).format(new Date(d));

function page(l,path,title,desc,contents,article=false){
  const zh=l==='zh', alt=zh?'en':'zh';
  const t=(a,b)=>tr(l,a,b), u=s=>pathFor(l,s);
  const pathZh=origin+pathFor('zh',path);
  const pathEn=origin+pathFor('en',path);
  const here=origin+u(path), brand=t('技术随笔','Essays');
  const nav=[['',t('文章','Essays')],['series',t('专栏','Series')],['archive',t('归档','Archive')],['tags',t('标签','Tags')]];
  const menu=nav.map(([s,str])=>`<a href="${u(s)}"${s===path?' aria-current="page"':''}>${str}</a>`).join('');
  const headers=article?`<link rel="stylesheet" href="/blog/math/katex.css">
<meta property="article:published_time" content="${article.date}">
<meta property="article:author" content="Yuhao Yao">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting',headline:title,author:{'@type':'Person',name:'Yuhao Yao',url:origin+'/'},datePublished:article.date,inLanguage:meta[l],url:here,description:desc,mainEntityOfPage:here})}</script>`:'';
  const html=`<!doctype html>
<html lang="${meta[l]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Yuhao Yao</title>
<meta name="author" content="Yuhao Yao">
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${here}">
<link rel="alternate" hreflang="zh-CN" href="${pathZh}">
<link rel="alternate" hreflang="en" href="${pathEn}">
<link rel="alternate" hreflang="x-default" href="${pathZh}">
<meta property="og:type" content="${article?'article':'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="Yuhao Yao · ${brand}">
<meta property="og:locale" content="${t('zh_CN','en_US')}">
<meta property="og:url" content="${here}">
<link rel="icon" type="image/svg+xml" href="/tabby.svg">
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
${headers}
<link rel="stylesheet" href="/blog/reading.css">
<script defer src="/blog/reading.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">${t('跳到正文','Skip to content')}</a>
<header class="bar"><div class="inner">
<a class="brand" href="/" aria-label="${t('返回个人主页','Personal website')}"><img src="/tabby.svg" width="28" height="28" alt="">Yuhao Yao</a>
<nav aria-label="${t('博客导航','Blog navigation')}">${menu}</nav>
<a class="language" lang="${meta[alt]}" hreflang="${meta[alt]}" href="${pathFor(alt,path)}">${t('English','中文')}</a>
</div></header>
<main id="main" class="${article?'reading':'listing'}">
${contents}
</main>
<footer class="end"><span>© <a href="/">Yuhao Yao</a> · <a href="https://github.com/Luminousyyh">GitHub</a></span><a href="#top">${t('返回顶部','Back to top')} ↑</a></footer>
</body>
</html>`;
  text(join(root,u(path),'index.html'),html);
}
function makeLists(l){
  const t=(a,b)=>tr(l,a,b), u=s=>pathFor(l,s);
  const entry=p=>`<li><span class="number">${String(p.id).padStart(2,'0')}</span><a href="${u(p.slug)}">${esc(p.title[l])}</a></li>`;
  const lists=(groups,match)=>Object.entries(groups).map(([key,n])=>{
    const items=posts.filter(p=>match(p,key));
    return `<section class="group" id="${key}"><h2><a href="#${key}">${n[l]}</a><small>${items.length}</small></h2><ol>${items.map(entry).join('')}</ol></section>`;
  }).join('\n');
  const desc=t('从一个具体问题出发，写下数学和机器学习中的推导与思考。','Notes on mathematics and machine learning, one question at a time.');
  const pageHead=(name,intro)=>`<header class="lead"><h1>${name}</h1><p>${intro}</p></header>`;
  const rows=posts.slice().sort((a,b)=>b.date.localeCompare(a.date)||a.id-b.id).map(p=>
    `<article class="essay">
<div class="by"><a href="${u('series')}#${p.series}">${volume(p,l)}</a><time datetime="${p.date}">${p.date.replaceAll('-','.')}</time></div>
<div class="synopsis"><div>
<h2><a href="${u(p.slug)}">${l==='zh'&&p.id===1?esc(p.title[l]).replace('没变，','没变，<br class="phrase">'):esc(p.title[l])}</a></h2>
<p>${esc(p.abstract[l])}</p>
<a class="read" href="${u(p.slug)}">${t('阅读全文','Read essay')} →</a>
</div><img class="sketch" src="/blog/fig/cover-${p.id}.svg" alt="" width="216" height="160"></div>
</article>`).join('\n');
  const label=t('技术随笔','Essays');
  page(l,'',label,desc,pageHead(label,desc)+rows);
  const seriesTitle=t('系列专栏','Series'),seriesIntro=t('按写作顺序，从第一篇读起。','Read each series in sequence.');
  const questions=t([
    '扩散模型中，知道了每一时刻的分布，能不能确定一粒沙子走过的路？',
    '做流匹配时，把每对噪声和样本用直线连起来，学出的流也会走直线吗？',
    '两个大模型的词表不同，做知识蒸馏时，该怎样给一个词元到另一个词元的运输定价？'
  ],[
    'If we know the distribution at every time in a diffusion model, can we recover the path of a single grain?',
    'In flow matching, if we connect each noise sample to a data point by a straight line, will the learned flow also follow straight lines?',
    'When two language models use different vocabularies, how should we price transport between tokens for knowledge distillation?'
  ]);
  const after=`<section class="group questions"><h2>${t('留给后面的问题','Questions for later')}</h2><ul>${questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></section>`;
  page(l,'series',seriesTitle,seriesIntro,pageHead(seriesTitle,seriesIntro)+lists(series,(p,key)=>p.series===key)+after);
  const tagTitle=t('标签','Topics'),tagIntro=t('同一篇文章可以从不同的问题读起。','Find related essays by subject.');
  const tagIndex=Object.entries(tags).map(([k,name])=>`<a href="#${k}">${name[l]}</a>`).join('');
  page(l,'tags',tagTitle,tagIntro,pageHead(tagTitle,`<span class="jump">${tagIndex}</span>`)+lists(tags,(p,k)=>p.tags.includes(k)));
  const archiveTitle=t('文章归档','Archive');
  const archiveIntro=t(`共 ${posts.length} 篇文章，每篇都有中文和英文版。`,`${posts.length} essays, each available in English and Chinese.`);
  const years=[...new Set(posts.map(p=>p.date.slice(0,4)))].sort().reverse();
  const archive=years.map(y=>{
    const rows=posts.filter(p=>p.date.startsWith(y)).sort((a,b)=>b.date.localeCompare(a.date)||a.id-b.id)
      .map(p=>`<li><time datetime="${p.date}">${p.date.slice(5).replace('-','.')}</time><a href="${u(p.slug)}">${esc(titleOf(p,l))}</a></li>`);
    return `<section class="group"><h2>${y}</h2><ol>${rows.join('')}</ol></section>`;
  }).join('\n');
  page(l,'archive',archiveTitle,archiveIntro,pageHead(archiveTitle,archiveIntro)+archive);
}
function article(p,l,data){
  const t=(a,b)=>tr(l,a,b), u=s=>pathFor(l,s);
  const tagLinks=p.tags.map(tag=>`<a href="${u('tags')}#${tag}">${tags[tag][l]}</a>`).join('');
  const others=posts.filter(o=>o.series===p.series),i=others.indexOf(p);
  const footer=`<nav class="further" aria-label="${t('专栏导航','In this series')}">
${[others[i-1],others[i+1]].map((o,i)=>o?`<a rel="${i?'next':'prev'}" href="${u(o.slug)}"><small>${i?t('下一篇 →','Next →'):t('← 上一篇','← Previous')}</small>${esc(o.title[l])}</a>`:'').join('')}
<a class="back-list" href="${u('series')}#${p.series}">${t('专栏目录','Series index')}</a>
</nav>`;
  const head=`<header class="entry-head">
<a class="volume" href="${u('series')}#${p.series}">${volume(p,l)}</a>
<h1>${l==='zh'&&p.id===1?esc(p.title[l]).replace('没变，','没变，<br class="phrase">'):esc(p.title[l])}</h1>
<div class="meta"><a href="/">Yuhao Yao</a><time datetime="${p.date}">${fullDate(p.date,l)}</time><span class="topics">${tagLinks}</span></div>
</header>`;
  page(l,p.slug,titleOf(p,l),p.abstract[l],
    `<article>${head}<div class="body-text">\n${data.out}</div></article>\n${footer}`,p);
}

for(const l of locales)makeLists(l);
for(const p of posts){
  if(process.argv.includes('--preview-zh')){
    if(process.argv.includes(String(p.id))) article(p,'zh',typeset(p,'zh',root));
    continue;
  }
  const [cn,en]=locales.map(l=>typeset(p,l,root));
  assert.deepEqual(cn.tags,en.tags,'Equation labels must agree');
  assert.deepEqual(cn.displays,en.displays,'Displayed formulas must agree');
  assert.deepEqual(cn.items.map(o=>o.id),en.items.map(o=>o.id),'Section anchors must agree');
  assert.deepEqual([...cn.refs],[...en.refs],'Reference links and order must agree');
  article(p,'zh',cn);
  article(p,'en',en);
}
