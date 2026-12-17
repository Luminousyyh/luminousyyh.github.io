# Yuhao Yao · Personal site

[**luminousyyh.github.io ↗**](https://luminousyyh.github.io/) · [Research](https://luminousyyh.github.io/#research) · [Projects](https://luminousyyh.github.io/#projects) · [Notes](https://luminousyyh.github.io/#notes)

I’m Yuhao Yao, a student at Zhejiang University. My projects explore recursive reasoning, multi-agent systems and additive number theory.

| Featured work | Explore |
|:--|:--|
| [CoRe](https://github.com/Luminousyyh/CoRE) | [Inspect a solver’s board at each training update](https://luminousyyh.github.io/#core-motion) |
| [Sentifox](https://github.com/Luminousyyh/Sentifox) | [Follow task handoffs among 100,000 simulated agents](https://luminousyyh.github.io/Sentifox/) |
| [wb-exec](https://github.com/Luminousyyh/skill-wb-exec) | Delegate a coding task and inspect the resulting diff |
| [Prime Triples](https://github.com/Luminousyyh/pythagorean-prime-triples) | [Read the Hexagon preprint](https://hexagonmath.org/2612.02892) · [Explore the shared shifts](https://luminousyyh.github.io/#prime-triples) |

### A Sudoku you can scrub

[Move along the loss curve](https://luminousyyh.github.io/#core-motion) or [jump to the first solved board](https://luminousyyh.github.io/?update=368#core-motion). Each point uses the actual winner replay prediction just before that optimizer step. A corner marks a given cell and a dot means the model predicted a non-digit.

- **Loss curve** shows all 512 updates from a CPU demonstration with a single generated puzzle and three candidates. Task is the winner’s mean StableMax token loss. Total adds the mean binary cross-entropy of the detached correctness head across candidates. This is a small fitting demonstration, not a benchmark or a replication of the paper's training results.
- **Replay** illustrates how the recorded candidate losses select one path at the update you inspected. Positions of the paths are schematic.
- **Readout** follows a separate [validation trajectory](https://github.com/Luminousyyh/CoRE/blob/main/paper/data/mechanism/seed3_traj_20261016.npz) from the paper. It compares the highest current score with boards saved after two consecutive positive scores.

The [generator](tools/record_updates.py) uses the [CoRe code at c9cf39a](https://github.com/Luminousyyh/CoRE/tree/c9cf39ac30784b4241606560d53154ec236d7cad). Run it with that checkout on the Python path and its experiment dependencies installed. It writes a fresh file next to the script for comparison with [the public data](core-updates.js). Recorded with PyTorch 2.10.0 on CPU. The page itself runs entirely in the browser.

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
