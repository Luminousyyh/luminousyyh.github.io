# Yuhao Yao · Personal site

[**luminousyyh.github.io ↗**](https://luminousyyh.github.io/) · [Research](https://luminousyyh.github.io/#research) · [Projects](https://luminousyyh.github.io/#projects) · [Notes](https://luminousyyh.github.io/#notes)

My bilingual homepage brings together my open-source work and my [Hexagon preprint](https://hexagonmath.org/2612.02892). Tap Clawd for a greeting, or switch to winter.

### How the homepage works

- Four parallel text streams sample short introductions from a small set of hand-written alternatives. Click any decoded token to inspect its simulated probability. Reward is the fraction of two target terms that occur in each text.
- The winter tree is drawn on a character grid in `winter.js`. The page respects the browser’s reduced-motion setting.
- The triangle on the research page illustrates the shifts in the paper. It does not test prime counts.
- Notes can be moved with a pointer or the keyboard. The selected language, theme and note positions stay in local storage. There is no analytics service or model API.

### Editing

Open `index.html` directly, or run `python -m http.server 8000` and open <http://localhost:8000>. No build step is needed. Edit research and navigation in `index.html`, and project links, notes and rollout prompts in `site.js`. GitHub Pages serves the repository root on `main`.

### Credits

The parallel introductions, reward display, two seasons and draggable notes take inspiration from [KMnO4-zx’s homepage](https://kmno4.me/). This site has its own implementation. The orange icon represents Clawd, the Claude Code mascot by Anthropic. This personal site is independent and unaffiliated with Anthropic. The [Zhejiang University emblem](https://www.zju.edu.cn/514/listm.htm) is served from an unmodified university PNG to identify the author’s affiliation. Newsreader, Inter and JetBrains Mono are served locally with the licenses in [fonts](./fonts).

