// Each entry has two source files, <id>.zh.md and <id>.en.md.
// Keep shared numerical results, figure numbers and equation labels aligned.
export const series = {
  ot: { zh: '最优传输', en: 'Optimal Transport' }
};
export const tags = {
  probability: { zh: '概率论', en: 'Probability' },
  generative: { zh: '生成模型', en: 'Generative models' },
  optimization: { zh: '最优化', en: 'Optimization' },
  geometry: { zh: '几何', en: 'Geometry' },
  computation: { zh: '数值计算', en: 'Numerical methods' }
};
export const posts = [
  {
    id: 1, slug: 'ot-1', series: 'ot', part: { zh: '一', en: 'I' },
    anchors: ['hilltop','coupling','critical-exponent','on-the-line','invariance','potentials','duality','wasserstein','total-variation','common-mass','sphere'],
    date: '2027-01-01', tags: ['probability','optimization'], figures: 7,
    panels: {1:2,3:2},
    title: {
      zh: '距离平方之后，最近的点没变，最优匹配怎么就变了？',
      en: 'Why Does Squaring the Distance Change the Optimal Matching?'
    },
    abstract: {
      zh: '山顶有一堆沙子，恰好也要在原地留这么多。把这堆沙子搬走，再从山脚运一堆上来，居然可能更省。我们从这个例子算起，看看最近邻、最优配对和允许拆分的运输计划差在哪里。',
      en: 'A pile of sand sits on a hilltop, exactly where we need it. Why might it cost less to move it away and carry another pile uphill? A triangle is enough to see where nearest neighbors, optimal matchings and transport plans part ways.'
    }
  },
  {
    id: 2, slug: 'ot-2', series: 'ot', part: { zh: '二', en: 'II' },
    anchors: ['split','interval','semi-dual','attainment','laguerre','gradient','sphere','uniqueness','hemisphere-belt','cap','optimization','high-dimension','validation','total-variation','repair'],
    date: '2027-01-01', tags: ['geometry','optimization','computation'], figures: 10,
    panels: {1:2,3:2,4:3,5:2,6:2,7:2},
    title: {
      zh: '有限个点，如何均匀地铺满一个超球面？',
      en: 'How Can a Finite Set of Points Cover a Hypersphere Uniformly?'
    },
    abstract: {
      zh: '球面上每一处都离甲更近，乙却要负责一半的面积。该把哪一半分给乙？从一条球带和一个半球的差别，推到半离散最优传输，再到 128 维空间里检验分区的质量。',
      en: 'Two points must each supply half of a sphere. Every spot is closer to the first. Which half should the other one get? A belt and a hemisphere lead us to semi-discrete transport and a test of mass balance in 128 dimensions.'
    }
  },
  {
    id: 3, slug: 'ot-3', series: 'ot', part: { zh: '三', en: 'III' },
    anchors: ['one-step','energy','continuity','no-crossing','flow-matching','conditional-mean','marginals','gaussian','acceleration','costs','rotation','reflow'],
    date: '2027-01-01', tags: ['probability','generative','optimization'], figures: 9,
    panels: {1:2,2:3,3:2,4:2,5:3,6:2,8:3,9:3},
    title: {
      zh: '每对样本都走直线，Flow Matching 为什么会拐弯？',
      en: 'If Every Pair Moves in a Straight Line, Why Can the Learned Flow Bend?'
    },
    abstract: {
      zh: '把一团高斯噪声拉宽一倍、压矮一半。训练时每一粒沙子都匀速直走，照学到的第一支箭头走满一秒，怎么全到了原点？从一粒沙子的半程位置算起，看看动态最优传输和流匹配究竟差在哪里。',
      en: 'Take a Gaussian cloud, double its width and halve its height. Every training pair moves at constant velocity. Why does one full step along the learned arrow send the entire cloud to the origin? A single grain at half time tells us how flow matching and dynamic optimal transport can part ways.'
    }
  }
];
