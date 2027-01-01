# 技术随笔 · Essays

[中文首页](https://luminousyyh.github.io/blog/) · [English index](https://luminousyyh.github.io/blog/en/)

## 本地阅读

从仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 <http://127.0.0.1:8000/blog/>。网页使用根路径。GitHub Pages 直接提供仓库里的静态页面，正文、图、公式和字体均可在本地读取。禁用 JavaScript 也可阅读、跳转和切换语言。

## 编辑与构建

在本目录使用 Node.js 24 和 npm。仅在首次安装或依赖变更后运行第一行。

```sh
npm ci --ignore-scripts
npm run build
```

1. 在 [posts.mjs](posts.mjs) 登记编号、日期、系列、标签、标题、摘要、图数和两种语言共用的章节锚点。数组按系列阅读顺序追加，首页按日期倒序显示。
2. 在 [articles](articles/) 写 `编号.zh.md`，完成推导和文献核对后再写 `编号.en.md`。主标题来自元数据。正文使用二级标题，行内数学用单个美元符号，独立公式用各占一行的双美元符号包围。用 `\tag{1}` 编号，正文中的「式（1）」和 “equation (1)” 自动链接至公式。
3. 用 `![图片说明](fig1)` 引入图，空一行后用 `*图注*`。在 [blog/fig](../../blog/fig/) 放置 `编号-1.svg` 或 `编号-1.png`，两种语言共用不含叙述性文字的图，各有自己的替代文本和图注。列表小图用 `cover-编号.svg`。`python covers.py` 可重新画出前三篇的列表小图。
4. **每一篇都要有参考文献**。在原文相应结论附近标出 `[1]`，最后以 `## 参考文献` 和 `## References` 列出对应条目，逐条写明作者、带原文链接的标题、年份及有关章节或定理。两版保持文献顺序、公式编号、图号和数值一致。
5. 运行构建，检查 [blog](../../blog/) 的生成结果。预览手机和桌面布局、公式和引文跳转以及同一章节的双语切换。连同生成文件一起提交。学术主页的近期文章在 [index.html](../../index.html) 的 `#blog` 区域，GitHub 资料页维护在[另一个仓库](https://github.com/Luminousyyh/Luminousyyh)。

例如，`/blog/ot-2/?lang=en#hemisphere-belt` 跳至英文版同一节。直接访问链接不改个人站语言偏好。主动点击语言按钮才保存偏好。

## 第二篇的数值复核

在本目录运行 `python check_balance.py`（Python 3.10 或更新版本，仅需标准库）。也可把 [脚本](check_balance.py) 和 [数据表](../../blog/data/sphere-128.csv) 单独下载至同一文件夹运行。

表中每行对应一个合成站点。列名 `a` 表示供给比例，`w` 是平方代价不带二分之一时的冻结势，`x1` 至 `x128` 是源点坐标。`count` 记录独立检验命中数，`lower` 和 `upper` 是面积比例区间的两端。行号从 1 开始。

脚本从计数检查二项尾概率，复算最大质量偏差、同时上界、总变差及式（30）的费用上界。该表是独立检验的汇总数据，不含训练过程或逐个样本。费用上界只适用于正文构造的修正计划。

## 第三篇的数值复核

[第三篇](https://luminousyyh.github.io/blog/ot-3/)的[复算包](../../blog/data/ot3-checks.zip)内有双语说明、Python 标准库程序和五份数值记录。解压后在包内运行 `python verify.py`（Python 3.10 或更新版本）。程序按同一组高斯边缘复算条件回归、积分轨迹、作用量和第二轮 Reflow。运行会重新生成 `results/` 中的文件。另可直接查看[欧拉法与 RK4 的轨迹误差表](../../blog/data/ot3-trajectory.csv)。

## English

Run `npm ci --ignore-scripts` and `npm run build` in this folder with Node.js 24. Serve the repository root over HTTP to preview both editions. GitHub Pages serves the checked-in output directly. The build renders KaTeX with MathML and copies the local fonts and their [license](../../blog/math/LICENSE.txt). Each post needs matching Chinese and English sources, section anchors, figure numbers, equation labels, inline citations and a linked bibliography.

Run `python check_balance.py` to verify the independent count table and the bound for the repaired plan in Part II. The script uses only the Python standard library. It checks the fixed partition and does not rerun the stochastic optimization.

For [Part III](https://luminousyyh.github.io/blog/en/ot-3/), extract the [numerical checks](../../blog/data/ot3-checks.zip) and run `python verify.py` with Python 3.10 or later. The standard-library script regenerates the results for the Gaussian regression, trajectory, action and Reflow checks. The archive includes a bilingual guide. The [trajectory table](../../blog/data/ot3-trajectory.csv) is also available separately.
