// Each language is a complete static document. Only an explicit switch updates
// the homepage preference. A shared URL never changes someone else's settings.
(() => {
  const button = document.querySelector('.language');
  const language = document.documentElement.lang.split('-')[0];
  const other = button.lang.split('-')[0];
  const query = new URL(location.href).searchParams.get('lang');
  if (query === other) {
    location.replace(button.href + location.hash);
    return;
  }

  // Section, figure, equation and bibliography identifiers match across editions.
  // Leave the article at the same section even after scrolling past a deep link.
  const landmarks = [...document.querySelectorAll('.body-text h2, figure, .equation[id^="eq-"], .bibliography li')];
  const target = new URL(button.href);
  function sync() {
    if (!landmarks.length) { target.hash = location.hash; }
    else {
      const linked = document.getElementById(location.hash.slice(1));
      const top = linked?.getBoundingClientRect().top;
      const mark = linked && top >= 70 && top < innerHeight - 15
        ? linked
        : landmarks.findLast(el => el.getBoundingClientRect().top <= 120);
      target.hash = mark ? mark.id : '';
    }
    button.href = target.href;
  }
  button.addEventListener('click', () => {
    sync();
    try { localStorage.setItem('yyh.lang', other); } catch {}
  });
  button.addEventListener('focus',sync);
  button.addEventListener('pointerenter',sync);
  window.addEventListener('hashchange',sync);
  window.addEventListener('pageshow',sync);
  sync();

  // Long display equations scroll within their line, including with a keyboard.
  const lines = [...document.querySelectorAll('.tex')];
  function sizes(){
    for (const line of lines) {
      const wide = line.scrollWidth > line.clientWidth+1;
      line.classList.toggle('wide',wide);
      if(wide) {
        line.tabIndex=0;
        line.setAttribute('role','region');
        line.setAttribute('aria-label',language==='zh'?'可横向滚动的公式':'Scrollable equation');
      } else {
        for(const k of ['role','tabindex','aria-label'])line.removeAttribute(k);
      }
    }
  }
  if(lines.length){
    document.fonts.ready.then(sizes);
    window.addEventListener('resize',sizes);
  }
})();
