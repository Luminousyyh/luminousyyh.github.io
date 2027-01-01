# Yuhao Yao · Personal site

[**luminousyyh.github.io ↗**](https://luminousyyh.github.io/) · [Research](https://luminousyyh.github.io/#research) · [Projects](https://luminousyyh.github.io/#projects) · [Blog](https://luminousyyh.github.io/blog/en/) · [Notes](https://luminousyyh.github.io/#notes)

I’m Yuhao Yao, a student at Zhejiang University. I study 3D vision, recursive reasoning, collaborative agents and additive number theory.

| Featured work | Explore |
|:--|:--|
| [VisibilityOT](https://github.com/Luminousyyh/VisibilityOT) | [Move an object along two rays](https://luminousyyh.github.io/#visibility-ot) · [Query depth](https://luminousyyh.github.io/vision/queries.html) · [Total opacity](https://luminousyyh.github.io/vision/terminal.html) |
| [One Bit, Two Views](https://github.com/Luminousyyh/OneBitTwoViews) | [Choose which camera view to keep](https://luminousyyh.github.io/vision/camera.html) |
| [Slot-JEPA Geometry](https://github.com/Luminousyyh/Slot-JEPA-Geometry) | [Shift the grid to compare two actions](https://luminousyyh.github.io/vision/grids.html) |
| [One Bad Frame](https://github.com/Luminousyyh/one-bad-frame/tree/main/innovation_v2) | [Switch the reference tokens in VGGT](https://luminousyyh.github.io/#one-bad-frame) |
| [Lowgear](https://github.com/Luminousyyh/lowgear) | [Explore the desktop agent](https://luminousyyh.github.io/lowgear/) · [Windows x64 release](https://github.com/Luminousyyh/lowgear/releases/tag/v0.6.0) |
| [CoRe](https://github.com/Luminousyyh/CoRE) | [Inspect a solver’s board at each training update](https://luminousyyh.github.io/#core-motion) |
| [Sentifox](https://github.com/Luminousyyh/Sentifox) | [Inspect 60 DeepSeek agents choosing reviewers](https://luminousyyh.github.io/Sentifox/) |
| [wb-exec](https://github.com/Luminousyyh/skill-wb-exec) | Delegate a coding task and inspect the resulting diff |
| [Prime Triples](https://github.com/Luminousyyh/pythagorean-prime-triples) | [Read the Hexagon preprint](https://hexagonmath.org/2612.02892) · [Explore the shared shifts](https://luminousyyh.github.io/#prime-triples) |

### Which reference token matters?

The [interactive figure](https://luminousyyh.github.io/#one-bad-frame) uses the paired estimates and intervals in the [course report’s measurement file](https://github.com/Luminousyyh/one-bad-frame/blob/f18faf493ee6b5e0d980c757f11297abefa4e316/innovation_v2/report_v2/measurements.tex). The illustrated city and mountains stand in for the distractor and seven intact views. Switch between the two transfers to compare the measured changes in the pose AUC penalty across 36 held-out windows.

The [Lowgear preview](https://luminousyyh.github.io/#project-lowgear) illustrates the [two-window voice test](https://github.com/Luminousyyh/lowgear/blob/v0.6.0/tools/voice_acceptance.py). The dark pointer represents the user and the orange one represents the agent. The web page has no access to the microphone or desktop.

### A Sudoku you can scrub

[Move along the loss curve](https://luminousyyh.github.io/#core-motion) or [jump to the first solved board](https://luminousyyh.github.io/?update=368#core-motion). Each point uses the actual winner replay prediction just before that optimizer step. A corner marks a given cell and a dot means the model predicted a non-digit.

- **Loss curve** shows all 512 updates from a CPU demonstration with a single generated puzzle and three candidates. Task is the winner’s mean StableMax token loss. Total adds the mean binary cross-entropy of the detached correctness head across candidates. This is a small fitting demonstration, not a benchmark or a replication of the paper's training results.
- **Replay** illustrates how the recorded candidate losses select one path at the update you inspected. Positions of the paths are schematic.
- **Readout** follows a separate [validation trajectory](https://github.com/Luminousyyh/CoRE/blob/main/paper/data/mechanism/seed3_traj_20261016.npz) from the paper. It compares the highest current score with boards saved after two consecutive positive scores.

The [generator](tools/record_updates.py) uses the [CoRe code at c9cf39a](https://github.com/Luminousyyh/CoRE/tree/c9cf39ac30784b4241606560d53154ec236d7cad). Run it with that checkout on the Python path and its experiment dependencies installed. It writes a fresh file next to the script for comparison with [the public data](core-updates.js). Recorded with PyTorch 2.10.0 on CPU. The page itself runs entirely in the browser.

### A shared square shift

The [square-shift figure](https://luminousyyh.github.io/#prime-motion) moves 9 and 16 tiles into a 5 × 5 square. Each represents 2k². Switch to **Prime triples** and choose a bar to see exact counts and two witnesses using the same k. The witnesses may use different a values.

Run `python tools/prime_counts.py` to regenerate [the finite example](prime-counts.js) for N = 5,000,000. The program sieves up to N and counts both sides in the central third. At k ≥ 330 the common pair would have negative sum. **Additive energy** compares ordered pair sums for two illustrative five-element sets. No conclusion about the exceptional set follows from these examples.

### How the homepage works

- The [project browser](https://luminousyyh.github.io/#project-browser) cycles through Featured, Studies, More code, and Web & forks. Choose a group to hold it or open the repository index to jump to a project. The empty repository has a direct link only.
- Each stream samples a short introduction from hand-written alternatives. Select a score or a histogram to follow one project. Scrub or use the step buttons to inspect individual tokens. Select the same stream again to return to the group. The probabilities are simulated. Each of the two target terms earns half a point.
- The silver tabby in the header and above the open book blinks, twitches its ears, sways its tail and follows the pointer. Click or tap for a wave, a wink, a jump or a heart. The winter tree is drawn on a character grid in `winter.js`.
- Handwriting and token playback loop while visible. Use Pause to stop the automatic motion. The page respects the browser’s reduced-motion setting.
- Click the line from John Donne under the heading to replay the handwriting, or drag across it to control the pen. The curves in `lettering.js` are drawn for this line, with a varying pen width inspired by [Charles Babbage’s handwriting](https://www.historyforsale.com/charles-babbage-autograph-note-signed-5-23/dc350482).
- Each [project preview](https://luminousyyh.github.io/#projects) can be paused independently. CoRe samples the recorded training updates. SentiFox animates the 60 invitations and 48 accepted reviews in [run 675ad971527d](https://github.com/Luminousyyh/Sentifox/blob/2e422abe/latest.json). The wb-exec patch is illustrative. Prime Triples reuses the paper’s geometry.
- The research headings use original hand lettering. When served over HTTP, the headings retrace their strokes at the edge of the viewport and stay complete in the reading area, on hover and on focus. The static images include full alt text. The PDFs retain conventional typography.
- [Notes](https://luminousyyh.github.io/#notes) lets each visitor write, edit, tag and move notes in their own browser. Drag the tape or use arrow keys. Arrange preserves the contents. Undo restores the last deletion before reload. Export a JSON backup to move notes to another device. Import adds new entries without overwriting the board. Clearing site data removes local notes. No server receives note content. There is no analytics service or model API.

### Technical blog

[中文随笔](https://luminousyyh.github.io/blog/) · [Essays in English](https://luminousyyh.github.io/blog/en/)

Both editions are static HTML with local equation fonts. The [article sources and build instructions](tools/blog/README.md) cover the series, archive, topics, references and matching section links between languages.

### Editing

Open `index.html` directly, or run `python -m http.server 8000` and open <http://localhost:8000>. No build step is needed. Edit research and navigation in `index.html`, and project links, notes and rollout prompts in `site.js`. GitHub Pages serves the repository root on `main`.

The two GitHub profile links share a local copy of [my GitHub avatar](https://github.com/Luminousyyh.png). Replace `avatar.jpg` to refresh the image.

### Credits

The parallel introductions, reward display, two seasons and draggable notes take inspiration from [KMnO4-zx’s homepage](https://kmno4.me/). This site has its own implementation. The animated American Shorthair and matching favicon are original drawings for this site. This personal site is independent and unaffiliated with Anthropic. The [Zhejiang University emblem](https://www.zju.edu.cn/514/listm.htm) is served from an unmodified university PNG to identify the author’s affiliation. Newsreader, Inter and JetBrains Mono are served locally with the licenses in [fonts](./fonts).
