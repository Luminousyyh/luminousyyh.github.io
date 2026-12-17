# Yuhao Yao · Personal site

[**luminousyyh.github.io ↗**](https://luminousyyh.github.io/) · [Research](https://luminousyyh.github.io/#research) · [Projects](https://luminousyyh.github.io/#projects) · [Notes](https://luminousyyh.github.io/#notes)

My bilingual homepage brings together my [CoRe paper](https://github.com/Luminousyyh/CoRE), [Hexagon preprint](https://hexagonmath.org/2612.02892) and [Sentifox lab](https://luminousyyh.github.io/Sentifox/). Tap Clawd for a greeting, or switch to winter.

### How the homepage works

- Four parallel text streams sample short introductions from a small set of hand-written alternatives. Click any decoded token to inspect its simulated probability. Reward is the fraction of two target terms that occur in each text.
- Tap the illustration or the Clawd logo to get a new greeting. The character is a static SVG. The winter tree is drawn on a character grid in `winter.js`.
- Handwriting and token playback loop while visible. Use Pause to stop the automatic motion. The page respects the browser’s reduced-motion setting.
- Click the line from John Donne under the heading to replay the handwriting, or drag across it to control the pen. The curves in `lettering.js` are drawn for this line, with a varying pen width inspired by [Charles Babbage’s handwriting](https://www.historyforsale.com/charles-babbage-autograph-note-signed-5-23/dc350482).
- The triangle on the research page illustrates the shifts in the paper. It does not test prime counts.
- The two paper headings use original hand lettering drawn for this site. Their links include the full titles as accessible text. The paper PDFs use conventional typesetting.
- Notes can be moved with a pointer or the keyboard. The selected language, theme and note positions stay in local storage. There is no analytics service or model API.

### Editing

Open `index.html` directly, or run `python -m http.server 8000` and open <http://localhost:8000>. No build step is needed. Edit research and navigation in `index.html`, and project links, notes and rollout prompts in `site.js`. GitHub Pages serves the repository root on `main`.

The two GitHub profile links share a local copy of [my GitHub avatar](https://github.com/Luminousyyh.png). Replace `avatar.jpg` to refresh the image.

### Credits

The parallel introductions, reward display, two seasons and draggable notes take inspiration from [KMnO4-zx’s homepage](https://kmno4.me/). This site has its own implementation. The orange icon represents Clawd, the Claude Code mascot by Anthropic. This personal site is independent and unaffiliated with Anthropic. The [Zhejiang University emblem](https://www.zju.edu.cn/514/listm.htm) is served from an unmodified university PNG to identify the author’s affiliation. Newsreader, Inter and JetBrains Mono are served locally with the licenses in [fonts](./fonts).

