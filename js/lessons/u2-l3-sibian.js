// 第二单元《认识三角形和四边形》（雅典娜几何圣殿）· 第 3 课《四边形分类》
// 三步预习架构：① 学例题（按对边平行分平行四边形与梯形 · 拉动空间站折叠框架看包含关系 · 点亮四边形家族韦恩图 · 电动伸缩门不稳定性对比）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材 p.21–22 及预习辅材 p.22–23，融入光伏/水坝/空间站/电动伸缩门/智能泊车/激光精密切割等科技与生活实景

import { audio } from '../audio.js?v=105';
import { createLessonSession } from '../lesson-session.js?v=105';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=105';

const TOTAL_STEPS = 9;

const HL_PARA = '<span class="kp-text-gold">平行四边形</span>';
const HL_TRAP = '<span class="kp-text-gold">梯形</span>';
const HL_REL = '<span class="kp-text-gold">包含关系</span>';
const HL_FLEX = '<span class="kp-text-gold">不稳定性</span>';
const HL_ALL = '<span class="kp-text-gold">四边形分类</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：按对边平行组数分类 · ${HL_PARA}与${HL_TRAP}`,
  `★ 知识点 2：底层逻辑 · 拉动折叠支架看长方形与${HL_PARA}的${HL_REL}`,
  `★ 知识点 2：点亮「四边形家族领地」韦恩图 · 厘清${HL_REL}`,
  `★ 知识点 2：生活科技对比 · 为什么电动伸缩门偏爱${HL_FLEX}？`,
  `★ 理知识：整理${HL_ALL}与家族关系心法`,
  `★ 做练习 · ★☆☆ 卫星太阳翼分拣：辨认平行四边形与梯形`,
  `★ 做练习 · ★☆☆ 智能停车区规划：点子图画平行四边形与梯形`,
  `★ 做练习 · ★★☆ AI 质检员查错：判断四边形包含关系`,
  `★ 做练习 · ★★★ 激光切割师挑战：一刀切出指定图形`
];

const SUMMARY_CHIPS = [
  { id: 'disjoint', text: '互不包含' },
  { id: 'para', text: '平行四边形' },
  { id: 'special', text: '特殊' },
  { id: 'onepair', text: '只有一组' }
];
const SUMMARY_ANS = ['para', 'onepair', 'special', 'disjoint'];

const VENN_CHIPS = [
  { id: 'sq', text: '正方形' },
  { id: 'trap', text: '梯形' },
  { id: 'para', text: '平行四边形' },
  { id: 'rect', text: '长方形' }
];
// Order of 4 Venn slots: 0=left-outer(para), 1=left-mid(rect), 2=left-inner(sq), 3=right-solo(trap)
const VENN_ANS = ['para', 'rect', 'sq', 'trap'];

// Step 0: 6 clean engineering quadrilaterals (aligned to textbook p.21)
const STEP0_SHAPES = [
  {
    id: 1,
    num: '①',
    kind: 'para',
    tag: '平行四边形',
    pts: '24,52 76,52 88,18 36,18',
    parPairs: [
      { a: [36, 18, 88, 18], b: [24, 52, 76, 52], color: '#1E5D9B' },
      { a: [36, 18, 24, 52], b: [88, 18, 76, 52], color: '#C48B28' }
    ]
  },
  {
    id: 2,
    num: '②',
    kind: 'trap',
    tag: '等腰梯形',
    pts: '16,52 84,52 70,18 30,18',
    parPairs: [
      { a: [30, 18, 70, 18], b: [16, 52, 84, 52], color: '#C48B28' }
    ]
  },
  {
    id: 3,
    num: '③',
    kind: 'para',
    tag: '菱形(平行)',
    pts: '50,10 74,35 50,60 26,35',
    parPairs: [
      { a: [50, 10, 74, 35], b: [26, 35, 50, 60], color: '#1E5D9B' },
      { a: [50, 10, 26, 35], b: [74, 35, 50, 60], color: '#C48B28' }
    ]
  },
  {
    id: 4,
    num: '④',
    kind: 'trap',
    tag: '直角梯形',
    pts: '20,52 84,52 64,18 20,18',
    rightMark: '20,44 28,44 28,52',
    parPairs: [
      { a: [20, 18, 64, 18], b: [20, 52, 84, 52], color: '#C48B28' }
    ]
  },
  {
    id: 5,
    num: '⑤',
    kind: 'other',
    tag: '一般四边形',
    pts: '18,52 84,48 72,22 28,14',
    parPairs: []
  },
  {
    id: 6,
    num: '⑥',
    kind: 'para',
    tag: '长方形(特殊)',
    pts: '20,18 80,18 80,52 20,52',
    rightMark: '20,44 28,44 28,52',
    parPairs: [
      { a: [20, 18, 80, 18], b: [20, 52, 80, 52], color: '#1E5D9B' },
      { a: [20, 18, 20, 52], b: [80, 18, 80, 52], color: '#C48B28' }
    ]
  }
];

// Step 5: 8 mixed satellite solar-wing panels (aligned to workbook p.23 Q1)
const STEP5_SHAPES = [
  { id: 1, num: '①', kind: 'para', name: '菱形', pts: '50,20 84,35 50,50 16,35' },
  { id: 2, num: '②', kind: 'tri', name: '三角形', pts: '24,14 24,54 78,14', rightMark: '24,22 32,22 32,14' },
  { id: 3, num: '③', kind: 'pent', name: '五边形', pts: '20,16 74,16 56,35 74,54 20,54' },
  { id: 4, num: '④', kind: 'para', name: '长方形', pts: '18,16 82,16 82,54 18,54', rightMark: '18,46 26,46 26,54' },
  { id: 5, num: '⑤', kind: 'para', name: '平行四边形', pts: '28,16 82,16 72,54 18,54' },
  { id: 6, num: '⑥', kind: 'trap', name: '直角梯形', pts: '24,16 58,16 78,54 24,54', rightMark: '24,46 32,46 32,54' },
  { id: 7, num: '⑦', kind: 'trap', name: '倒放梯形', pts: '16,18 84,18 70,52 30,52' },
  { id: 8, num: '⑧', kind: 'other', name: '一般四边形', pts: '22,18 74,14 82,52 18,46' }
];

// Step 8 Laser-Cut Tasks (aligned to workbook p.23 Q4)
const CUT1_ANCHORS = [
  { id: 0, x: 78, y: 34 },
  { id: 1, x: 160, y: 34 },
  { id: 2, x: 242, y: 34 },
  { id: 3, x: 202, y: 134 },
  { id: 4, x: 120, y: 134 },
  { id: 5, x: 38, y: 134 }
];
const CUT1_POLY = [
  [78, 34], [242, 34], [202, 134], [38, 134]
];

const CUT2_ANCHORS = [
  { id: 0, x: 90, y: 34 },
  { id: 1, x: 210, y: 34 },
  { id: 2, x: 270, y: 134 },
  { id: 3, x: 210, y: 134 },
  { id: 4, x: 150, y: 134 },
  { id: 5, x: 90, y: 134 },
  { id: 6, x: 30, y: 134 }
];
const CUT2_POLY = [
  [90, 34], [210, 34], [270, 134], [30, 134]
];

function renderQuadCardSVG(item, showPar = false) {
  let parLines = '';
  if (showPar && item.parPairs) {
    parLines = item.parPairs.map((pair) => {
      const [x1, y1, x2, y2] = pair.a;
      const [x3, y3, x4, y4] = pair.b;
      return `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${pair.color}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${x3}" y1="${y3}" x2="${x4}" y2="${y4}" stroke="${pair.color}" stroke-width="3.2" stroke-linecap="round"/>
      `;
    }).join('');
  }
  return `
    <svg viewBox="0 0 100 68" width="70" height="48" aria-hidden="true">
      <polygon points="${item.pts}" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2.2" stroke-linejoin="round"/>
      ${parLines}
      ${item.rightMark ? `<polyline points="${item.rightMark}" fill="none" stroke="#C48B28" stroke-width="1.8"/>` : ''}
    </svg>
  `;
}

// Exact integer convex & parallel-pair detector for 4 grid points
function analyzeQuadOnGrid(pts) {
  if (!pts || pts.length !== 4) return null;
  const cx = pts.reduce((s, p) => s + p.c, 0) / 4;
  const cy = pts.reduce((s, p) => s + p.r, 0) / 4;
  const sorted = [...pts].sort((a, b) => Math.atan2(a.r - cy, a.c - cx) - Math.atan2(b.r - cy, b.c - cx));

  const crosses = [];
  for (let i = 0; i < 4; i++) {
    const p0 = sorted[i];
    const p1 = sorted[(i + 1) % 4];
    const p2 = sorted[(i + 2) % 4];
    const v1x = p1.c - p0.c;
    const v1y = p1.r - p0.r;
    const v2x = p2.c - p1.c;
    const v2y = p2.r - p1.r;
    crosses.push(v1x * v2y - v1y * v2x);
  }
  const allPos = crosses.every((v) => v > 0);
  const allNeg = crosses.every((v) => v < 0);
  if (!allPos && !allNeg) {
    return { valid: false, reason: 'concave_or_collinear', sorted };
  }

  const e0x = sorted[1].c - sorted[0].c;
  const e0y = sorted[1].r - sorted[0].r;
  const e2x = sorted[3].c - sorted[2].c;
  const e2y = sorted[3].r - sorted[2].r;
  const par02 = (e0x * e2y - e0y * e2x) === 0;

  const e1x = sorted[2].c - sorted[1].c;
  const e1y = sorted[2].r - sorted[1].r;
  const e3x = sorted[0].c - sorted[3].c;
  const e3y = sorted[0].r - sorted[3].r;
  const par13 = (e1x * e3y - e1y * e3x) === 0;

  const parCount = (par02 ? 1 : 0) + (par13 ? 1 : 0);
  return { valid: true, sorted, par02, par13, parCount };
}

function splitCut1(aId, bId) {
  const [i, j] = aId < bId ? [aId, bId] : [bId, aId];
  const key = `${i}-${j}`;
  const sameEdge = new Set(['0-1', '1-2', '0-2', '2-3', '3-4', '4-5', '3-5', '0-5']);
  if (sameEdge.has(key)) {
    return { ok: false, sameEdge: true, msg: '这两个点在同一条边上，激光没有穿过图形内部哦，换一条边上的点试试！' };
  }
  const p = (id) => CUT1_ANCHORS[id];
  const polyStr = (ids) => ids.map((id) => `${p(id).x},${p(id).y}`).join(' ');

  if (key === '0-4') {
    return { ok: true, polyA: polyStr([0, 4, 5]), polyB: polyStr([0, 2, 3, 4]), labelA: '三角形', labelB: '梯形', centerA: [78, 108], centerB: [168, 84] };
  }
  if (key === '2-4') {
    return { ok: true, polyA: polyStr([2, 3, 4]), polyB: polyStr([0, 2, 4, 5]), labelA: '三角形', labelB: '梯形', centerA: [188, 106], centerB: [108, 82] };
  }
  if (key === '1-3') {
    return { ok: true, polyA: polyStr([1, 2, 3]), polyB: polyStr([0, 1, 3, 5]), labelA: '三角形', labelB: '梯形', centerA: [200, 66], centerB: [118, 94] };
  }
  if (key === '1-5') {
    return { ok: true, polyA: polyStr([0, 1, 5]), polyB: polyStr([1, 2, 3, 5]), labelA: '三角形', labelB: '梯形', centerA: [92, 66], centerB: [168, 92] };
  }
  if (key === '0-3') {
    return { ok: false, polyA: polyStr([0, 2, 3]), polyB: polyStr([0, 3, 5]), msg: '沿对角线切成了两个三角形！试着从顶点切到对边中间的蓝点吧。' };
  }
  if (key === '2-5') {
    return { ok: false, polyA: polyStr([0, 2, 5]), polyB: polyStr([2, 3, 5]), msg: '沿对角线切成了两个三角形！试着从顶点切到对边中间的蓝点吧。' };
  }
  if (key === '1-4') {
    return { ok: false, polyA: polyStr([0, 1, 4, 5]), polyB: polyStr([1, 2, 3, 4]), msg: '这样切成了两个小平行四边形哦！我们需要切出一个尖尖的三角形和一个梯形。' };
  }
  return { ok: false, msg: '再调整一下落点，从顶点切向对边中点试试！' };
}

function splitCut2(aId, bId) {
  const [i, j] = aId < bId ? [aId, bId] : [bId, aId];
  const key = `${i}-${j}`;
  const sameEdge = new Set(['0-1', '1-2', '0-6', '2-3', '2-4', '2-5', '2-6', '3-4', '3-5', '3-6', '4-5', '4-6', '5-6']);
  if (sameEdge.has(key)) {
    return { ok: false, sameEdge: true, msg: '两个点在同一条边上，激光没有切开隔热瓦哦！' };
  }
  const p = (id) => CUT2_ANCHORS[id];
  const polyStr = (ids) => ids.map((id) => `${p(id).x},${p(id).y}`).join(' ');

  if (key === '0-4') {
    return { ok: true, polyA: polyStr([0, 4, 6]), polyB: polyStr([0, 1, 2, 4]), labelA: '三角形', labelB: '平行四边形', centerA: [90, 108], centerB: [182, 84] };
  }
  if (key === '1-4') {
    return { ok: true, polyA: polyStr([0, 1, 4, 6]), polyB: polyStr([1, 2, 4]), labelA: '平行四边形', labelB: '三角形', centerA: [118, 84], centerB: [210, 108] };
  }
  if (key === '0-5') {
    return { ok: false, polyA: polyStr([0, 5, 6]), polyB: polyStr([0, 1, 2, 5]), msg: '垂直切出的是「直角三角形 + 直角梯形」！想切出平行四边形，切割线必须平行于另一条斜边哦！' };
  }
  if (key === '1-3') {
    return { ok: false, polyA: polyStr([0, 1, 3, 6]), polyB: polyStr([1, 2, 3]), msg: '垂直切出的是「直角梯形 + 直角三角形」！试着让切割线斜着平行于左边斜边！' };
  }
  if (key === '0-2') {
    return { ok: false, polyA: polyStr([0, 1, 2]), polyB: polyStr([0, 2, 6]), msg: '沿对角线切成了两个三角形，不是「平行四边形 + 三角形」哦！' };
  }
  if (key === '1-6') {
    return { ok: false, polyA: polyStr([0, 1, 6]), polyB: polyStr([1, 2, 6]), msg: '沿对角线切成了两个三角形，试着切向下底正中间的点吧！' };
  }
  if (key === '0-3') {
    return { ok: false, polyA: polyStr([0, 3, 6]), polyB: polyStr([0, 1, 2, 3]), msg: '右边还不够平行，往左移一格切到下底正中点，刚好和右边斜边平行！' };
  }
  if (key === '1-5') {
    return { ok: false, polyA: polyStr([0, 1, 5, 6]), polyB: polyStr([1, 2, 5]), msg: '左边还不够平行，往右移一格切到下底正中点，刚好和左边斜边平行！' };
  }
  return { ok: false, msg: '再试一次：从上底顶点画一条和另一条斜边平行的线！' };
}

export function mountUnit2Lesson3Sibian(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = {
    step: 0, // 0..8 (9 steps), 9 = Victory
    feedback: null,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,

    // Step 0: 2-stage classification (parallelograms -> accordion -> trapezoids)
    s0Phase: 0,
    s0Unfold2: false,
    s0SelPara: [],
    s0SelTrap: [],
    s0ParaDone: false,
    s0TrapDone: false,

    // Step 1: Space-station folding frame (pull parallelogram -> 90 deg)
    s1Angle: 55,
    s1Tried90: false,
    s1Q1: null, // 'always' | 'one'
    s1Unfold2: false,
    s1Q2: null, // 'para' | 'trap'

    // Step 2: Interactive Venn Family Map
    s2Slots: [null, null, null, null],
    s2Focus: 0,

    // Step 3: Electric folding gate vs triangle tower
    s3Toggled: false,
    s3Width: 108,
    s3Ans: null, // 'flex' | 'rigid'

    // Step 4: 理知识 (4 word slots)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ Satellite panel 8-shape sorting (2-stage accordion)
    s5Phase: 0,
    s5Unfold2: false,
    s5SelPara: [],
    s5SelTrap: [],
    s5ParaDone: false,
    s5TrapDone: false,

    // Step 6: ★☆☆ Geoboard draw parallelogram -> accordion -> draw trapezoid
    s6Phase: 0,
    s6Unfold2: false,
    s6PtsA: [],
    s6DoneA: false,
    s6PtsB: [],
    s6DoneB: false,

    // Step 7: ★★☆ AI inspector 4-option choice
    s7Pick: null,

    // Step 8: ★★★ Laser cutter 2-stage challenge
    s8Phase: 0,
    s8Unfold2: false,
    s8Cut1Pts: [],
    s8Cut1Res: null,
    s8Done1: false,
    s8Cut2Pts: [],
    s8Cut2Res: null,
    s8Done2: false
  };

  let animRafId = null;
  let gateRafId = null;
  let animTimers = [];

  function stopGateAnim() {
    if (gateRafId) {
      cancelAnimationFrame(gateRafId);
      gateRafId = null;
    }
  }

  function stopCelebrationAnim() {
    stopGateAnim();
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    animTimers.forEach((id) => clearTimeout(id));
    animTimers = [];
  }

  function startConfetti(canvas) {
    stopCelebrationAnim();
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ['#FFE38A', '#FF7488', '#6CC8FF', '#C992FF', '#6AE6B4', '#FFB067', '#FFA4D4'];
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const ribbons = [];

    const spawnVolley = (ox, oy, count = 48) => {
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * 1.45;
        const baseAngle = ox < W() * 0.4 ? -Math.PI * 0.36 : (ox > W() * 0.6 ? -Math.PI * 0.64 : -Math.PI * 0.5);
        const angle = baseAngle + spread;
        const speed = 5.5 + Math.random() * 7.5;
        ribbons.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 5 + Math.random() * 5.5,
          h: 8 + Math.random() * 9,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.22,
          sway: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.0045 + Math.random() * 0.003
        });
      }
    };

    animTimers.push(setTimeout(() => spawnVolley(W() * 0.16, H() * 0.52, 48), 80));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.84, H() * 0.52, 48), 340));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.50, H() * 0.20, 58), 620));

    const loop = () => {
      ctx2d.clearRect(0, 0, W(), H());
      for (let i = ribbons.length - 1; i >= 0; i--) {
        const r = ribbons[i];
        r.sway += 0.12;
        r.vx *= 0.985;
        r.vy = r.vy * 0.982 + 0.14;
        r.x += r.vx + Math.sin(r.sway) * 0.9;
        r.y += r.vy;
        r.rot += r.vrot;
        r.life -= r.decay;
        if (r.life <= 0 || r.y > H() + 30) {
          ribbons.splice(i, 1);
          continue;
        }
        ctx2d.save();
        ctx2d.globalAlpha = Math.min(1, r.life * 1.4);
        ctx2d.translate(r.x, r.y);
        ctx2d.rotate(r.rot);
        ctx2d.scale(1, Math.cos(r.sway * 1.3));
        ctx2d.fillStyle = r.color;
        ctx2d.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
        ctx2d.restore();
      }
      animRafId = requestAnimationFrame(loop);
    };
    animRafId = requestAnimationFrame(loop);
  }

  function leaveLesson() {
    stopCelebrationAnim();
    audio.stopVictoryAudio();
    closeNotesModal();
    session.leave();
  }

  function closeNotesModal() {
    const mr = document.getElementById('modal-root');
    if (mr) {
      mr.classList.add('hidden');
      mr.innerHTML = '';
    }
  }

  function openNotesModal() {
    audio.tap();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-head">
          <h3>📖 本课笔记 · 四边形分类</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 按「对边平行组数」分<span class="kp-text-gold-light">四边形</span></div>
            <div>• <strong>平行四边形</strong>：两组对边分别平行（包含一般平行四边形、菱形、长方形、正方形）。</div>
            <div>• <strong>梯形</strong>：<strong>只有一组</strong>对边平行（包含等腰梯形、直角梯形、倒放梯形）。</div>
            <div>• <strong>一般四边形</strong>：没有对边平行。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 四边形家族的<span class="kp-text-gold-light">包含关系</span></div>
            <div>• <strong>正方形 ⊂ 长方形 ⊂ 平行四边形 ⊂ 四边形</strong>。</div>
            <div>• 长方形和正方形都是<strong>特殊的平行四边形</strong>；正方形是特殊的长方形。</div>
            <div>• <strong>梯形与平行四边形互不包含</strong>！</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 3. 平行四边形的不稳定性</div>
            <div>• 容易变形并不是缺点：小区电动伸缩门、空间站折叠太阳翼支架、升降台，都巧妙利用了它方便伸缩的特点！</div>
          </div>
        </div>
      </div>
    `;
    mr.querySelector('#btn-close-notes')?.addEventListener('click', () => {
      audio.tap();
      closeNotesModal();
    });
    mr.onclick = (e) => {
      if (e.target === mr) closeNotesModal();
    };
  }

  function recordStepResult(stepIdx, ok) {
    if (local.scoredSteps[stepIdx] === undefined) {
      local.scoredSteps[stepIdx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(stepIdx, ok);
  }

  function finishLessonVictory() {
      local.step = TOTAL_STEPS;
      audio.playConfettiCelebration();
      onComplete({
        templeId: 't02',
        lessonId: 't02-l3',
        coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
        coreTotal: 4,
        challengeSolved: local.challengeSolved
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
  }

  function goNextStep() {
    session.advanceNext();
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1State = s >= 4 ? 'is-done' : 'is-active';
    const p2State = s > 4 ? 'is-done' : (s === 4 ? 'is-active' : '');
    const p3State = s >= 5 ? 'is-active' : '';
    const p1Cnt = s < 4 ? `<span class="duo-phase-cnt">${s + 1}/4</span>` : '';
    const p3Total = TOTAL_STEPS - 5;
    const p3Cnt = s >= 5 && s < TOTAL_STEPS ? `<span class="duo-phase-cnt">${s - 4}/${p3Total}</span>` : '';
    return `
      <nav class="duo-phase-strip" aria-label="三步预习阶段">
        <div class="duo-phase-tabs">
          <div class="duo-phase-tab ${p1State}">① 学例题${p1Cnt}</div>
          <div class="duo-phase-tab ${p2State}">② 理知识</div>
          <div class="duo-phase-tab ${p3State}">③ 做练习${p3Cnt}</div>
        </div>
      </nav>
    `;
  }

  function renderFooter(footerEl, { ready, onCheck, skipLabel, onSkip }) {
    if (local.feedback) {
      const fb = local.feedback;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <div class="duo-fb-head">${fb.head}</div>
          <div class="duo-fb-msg">${fb.msg}</div>
          <button class="duo-cta-btn ${fb.ok ? 'is-ok' : 'is-retry'}" id="btn-duo-continue" type="button">
            ${fb.ok ? (fb.stay ? '继续下一步' : (local.step === TOTAL_STEPS - 1 ? '完成本课 ✦' : '继续')) : (fb.canRetry ? '再试一次' : '继续')}
          </button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-continue').addEventListener('click', () => {
        if (!fb.ok && fb.canRetry) {
          audio.tap();
          local.feedback = null;
          render();
        } else if (fb.ok && fb.stay) {
          audio.tap();
          local.feedback = null;
          render();
        } else {
          goNextStep();
        }
      });
    } else {
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
          ${skipLabel ? `<button id="btn-duo-skip" type="button" style="font-size:13px;color:#7C8492;padding:2px 0;">${skipLabel}</button>` : ''}
        </div>
      `;
      if (ready && onCheck) {
        footerEl.querySelector('#btn-duo-check').addEventListener('click', onCheck);
      }
      if (skipLabel && onSkip) {
        footerEl.querySelector('#btn-duo-skip').addEventListener('click', onSkip);
      }
    }
  }

  /* ========================================================================
     STEP 1 (index 0): 知识点 1 · 按「对边平行组数」分平行四边形和梯形（课本 p.21）
     ======================================================================== */
  function renderStep0ByParallel(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok && !local.feedback?.stay);
    const needParaPulse = !local.s0ParaDone;
    const needTrapPulse = local.s0ParaDone && !local.s0TrapDone;
    const unfoldCls = local.s0Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">给下面 6 块光伏与超级水坝截面四边形，按「有几组对边平行」分一分：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card ${needParaPulse ? 'is-next-row' : ''}">
          <div class="duo-method-head">
            <span class="duo-method-title">第 1 步：点选所有「两组对边分别平行」的平行四边形</span>
          </div>
          <div class="duo-geo-grid">
            ${STEP0_SHAPES.map((item) => {
              const sel = local.s0SelPara.includes(item.id);
              const doneRight = local.s0ParaDone && item.kind === 'para';
              const cls = doneRight ? 'correct' : (sel ? 'selected' : '');
              return `
                <button class="duo-geo-card ${cls}" data-s0p="${item.id}" type="button" ${local.s0ParaDone ? 'disabled' : ''}>
                  <span class="duo-geo-num">${item.num}</span>
                  ${renderQuadCardSVG(item, doneRight)}
                  ${doneRight ? `<span class="duo-geo-label">${item.tag}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${local.s0Phase >= 1 ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-method-card ${needTrapPulse ? 'is-next-row' : ''}">
                <div class="duo-method-head">
                  <span class="duo-method-title">第 2 步：在剩下的 3 个里，点选所有「只有一组对边平行」的梯形</span>
                </div>
                <div class="duo-geo-grid">
                  ${STEP0_SHAPES.filter((it) => it.kind !== 'para').map((item) => {
                    const sel = local.s0SelTrap.includes(item.id);
                    const doneRight = local.s0TrapDone && item.kind === 'trap';
                    const cls = doneRight ? 'correct' : (sel ? 'selected' : '');
                    return `
                      <button class="duo-geo-card ${cls}" data-s0t="${item.id}" type="button" ${local.s0TrapDone ? 'disabled' : ''}>
                        <span class="duo-geo-num">${item.num}</span>
                        ${renderQuadCardSVG(item, doneRight)}
                        ${local.s0TrapDone ? `<span class="duo-geo-label">${item.tag}</span>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s0Unfold2 = false;

    mainEl.querySelectorAll('[data-s0p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.s0ParaDone) return;
        audio.tap();
        const id = Number(btn.dataset.s0p);
        const i = local.s0SelPara.indexOf(id);
        if (i >= 0) local.s0SelPara.splice(i, 1);
        else local.s0SelPara.push(id);
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s0t]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.s0TrapDone || locked) return;
        audio.tap();
        const id = Number(btn.dataset.s0t);
        const i = local.s0SelTrap.indexOf(id);
        if (i >= 0) local.s0SelTrap.splice(i, 1);
        else local.s0SelTrap.push(id);
        local.feedback = null;
        render();
      });
    });

    const ready = local.s0Phase === 0 ? local.s0SelPara.length > 0 : local.s0SelTrap.length > 0;
    const doCheck = () => {
      if (!ready) return;
      if (local.s0Phase === 0) {
        const exp = [1, 3, 6];
        const ok = local.s0SelPara.length === exp.length && exp.every((id) => local.s0SelPara.includes(id));
        if (ok) {
          audio.correct();
          local.s0ParaDone = true;
          local.s0Phase = 1;
          local.s0Unfold2 = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(0, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再核对一下对边是否「两组都平行」哦',
            msg: '提示：①平行四边形、③菱形和⑥长方形都有两组对边分别平行，它们都属于平行四边形家族！'
          };
        }
        render();
      } else {
        const exp = [2, 4];
        const ok = local.s0SelTrap.length === exp.length && exp.every((id) => local.s0SelTrap.includes(id));
        recordStepResult(0, ok);
        if (ok) {
          audio.correct();
          local.s0TrapDone = true;
          local.feedback = {
            ok: true,
            head: '✦ 分类大成功！两组平行 vs 只有一组平行',
            msg: '②等腰梯形和④直角梯形只有上下一组对边平行（梯形）；剩下的⑤没有对边平行，是一般四边形！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '梯形要求「只有一组」对边平行哦',
            msg: '观察上下边：②和④上下边平行，左右边不平行；⑤四条边互相都不平行！'
          };
        }
        render();
      }
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 2 · 拉动「空间站折叠支架」看长方形与平行四边形的关系（课本 p.22）
     ======================================================================== */
  function renderStep1FoldingFrame(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const rad = (local.s1Angle * Math.PI) / 180;
    const bx = 80;
    const by = 114;
    const cx = 216;
    const cy = 114;
    const h = 70;
    const dx = h * Math.cos(rad);
    const dy = h * Math.sin(rad);
    const ax = +(bx + dx).toFixed(1);
    const ay = +(by - dy).toFixed(1);
    const ddx = +(cx + dx).toFixed(1);
    const ddy = +(cy - dy).toFixed(1);
    const is90 = local.s1Angle === 90;

    const topMx = ((ax + ddx) / 2).toFixed(1);
    const botMx = ((bx + cx) / 2).toFixed(1);

    const q1Pulse = local.s1Tried90 && local.s1Q1 !== 'always';
    const q2Pulse = local.s1Q1 === 'always' && local.s1Q2 !== 'para';
    const unfoldCls = local.s1Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">拉动空间站可折叠太阳翼支架，把它拉直成 90°，观察平行四边形与长方形、正方形的关系：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${!local.s1Tried90 ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span class="duo-geo-label">当前底角：<strong>${local.s1Angle}°</strong>${is90 ? ' → 变成长方形！' : ''}</span>
            <span class="duo-stab-tag ${is90 ? 'is-good' : 'is-idle'}">两组对边始终平行 ✓</span>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 320 140" aria-label="可拉动平行四边形支架">
            <line x1="20" y1="118" x2="300" y2="118" stroke="#D5C5A6" stroke-width="2" stroke-dasharray="4 4"/>
            ${!is90 ? `<rect x="${bx}" y="${by - h}" width="${cx - bx}" height="${h}" fill="none" stroke="#B8C8DA" stroke-width="1.4" stroke-dasharray="4 4"/>` : ''}
            <polygon points="${ax},${ay} ${ddx},${ddy} ${cx},${cy} ${bx},${by}" fill="${is90 ? 'rgba(42,125,86,0.12)' : 'rgba(30,93,155,0.10)'}"/>
            <line x1="${ax}" y1="${ay}" x2="${ddx}" y2="${ddy}" stroke="#1E5D9B" stroke-width="4" stroke-linecap="round"/>
            <line x1="${bx}" y1="${by}" x2="${cx}" y2="${cy}" stroke="#1E5D9B" stroke-width="4" stroke-linecap="round"/>
            <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#C48B28" stroke-width="4" stroke-linecap="round"/>
            <line x1="${ddx}" y1="${ddy}" x2="${cx}" y2="${cy}" stroke="#C48B28" stroke-width="4" stroke-linecap="round"/>
            <text x="${topMx}" y="${ay - 7}" text-anchor="middle" font-size="11" font-weight="800" fill="#1E5D9B">▶ 平行</text>
            <text x="${botMx}" y="${by + 16}" text-anchor="middle" font-size="11" font-weight="800" fill="#1E5D9B">▶ 平行</text>
            ${is90 ? `
              <polyline points="${bx},${by - 12} ${bx + 12},${by - 12} ${bx + 12},${by}" fill="none" stroke="#2A7D56" stroke-width="2.2"/>
              <polyline points="${cx - 12},${cy} ${cx - 12},${cy - 12} ${cx},${cy - 12}" fill="none" stroke="#2A7D56" stroke-width="2.2"/>
              <polyline points="${ax},${ay + 12} ${ax + 12},${ay + 12} ${ax + 12},${ay}" fill="none" stroke="#2A7D56" stroke-width="2.2"/>
              <polyline points="${ddx - 12},${ddy} ${ddx - 12},${ddy + 12} ${ddx},${ddy + 12}" fill="none" stroke="#2A7D56" stroke-width="2.2"/>
            ` : `<text x="${bx + 14}" y="${by - 8}" font-size="12" font-weight="800" fill="#1E5D9B">${local.s1Angle}°</text>`}
            <circle cx="${ax}" cy="${ay}" r="5" fill="#FFFDF7" stroke="#1A2B45" stroke-width="2.2"/>
            <circle cx="${ddx}" cy="${ddy}" r="5" fill="#FFFDF7" stroke="#1A2B45" stroke-width="2.2"/>
            <circle cx="${bx}" cy="${by}" r="5" fill="#FFFDF7" stroke="#1A2B45" stroke-width="2.2"/>
            <circle cx="${cx}" cy="${cy}" r="5" fill="#FFFDF7" stroke="#1A2B45" stroke-width="2.2"/>
          </svg>
          <div class="duo-angle-pills">
            <button class="duo-angle-btn ${local.s1Angle === 55 ? 'is-active' : ''}" data-s1ang="55" type="button">左斜 55°</button>
            <button class="duo-angle-btn ${local.s1Angle === 90 ? 'is-active' : (!local.s1Tried90 ? 'is-next-hint' : '')}" data-s1ang="90" type="button">拉直成 90°</button>
            <button class="duo-angle-btn ${local.s1Angle === 125 ? 'is-active' : ''}" data-s1ang="125" type="button">右斜 125°</button>
          </div>
        </div>

        <div class="duo-seg-row ${q1Pulse ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 1 步：拉动支架变成不同角度的过程中，对边有什么不变的规律？</span>
          <div class="duo-trial-btns cols-2">
            <button class="duo-seg-btn ${local.s1Q1 === 'always' ? 'correct' : ''}" data-s1q1="always" type="button" style="white-space:nowrap;" ${local.s1Q1 === 'always' ? 'disabled' : ''}>两组对边始终平行</button>
            <button class="duo-seg-btn ${local.s1Q1 === 'one' ? 'wrong' : ''}" data-s1q1="one" type="button" style="white-space:nowrap;" ${local.s1Q1 === 'always' ? 'disabled' : ''}>只有一组对边平行</button>
          </div>
        </div>

        ${local.s1Q1 === 'always' ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-seg-row ${q2Pulse ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 2 步：拉成 90° 变长方形，若四条边还相等就是正方形。它们都是特殊的：</span>
                <div class="duo-trial-btns cols-2">
                  <button class="duo-seg-btn ${local.s1Q2 === 'para' ? 'correct' : ''}" data-s1q2="para" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>平行四边形</button>
                  <button class="duo-seg-btn ${local.s1Q2 === 'trap' ? 'wrong' : ''}" data-s1q2="trap" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>梯形</button>
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s1Unfold2 = false;

    mainEl.querySelectorAll('[data-s1ang]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s1Angle = Number(b.dataset.s1ang);
        if (local.s1Angle === 90) local.s1Tried90 = true;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s1q1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (local.s1Q1 === 'always') return;
        const val = b.dataset.s1q1;
        local.s1Q1 = val;
        if (val === 'always') {
          audio.correct();
          local.s1Unfold2 = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(1, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再点上面按钮拉一拉看蓝边和金边哦',
            msg: '上下两条蓝边、左右两条金边一直保持严格平行，两组对边始终平行！'
          };
        }
        render();
      });
    });

    mainEl.querySelectorAll('[data-s1q2]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        const val = b.dataset.s1q2;
        local.s1Q2 = val;
        const ok = val === 'para';
        recordStepResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 打通底层逻辑！',
            msg: '长方形和正方形都满足「两组对边分别平行」，只是多了直角（和等边），所以它们都是特殊的平行四边形！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '梯形只有一组对边平行哦',
            msg: '长方形和正方形有「两组」对边平行，所以它们属于平行四边形家族，不是梯形！'
          };
        }
        render();
      });
    });

    renderFooter(footerEl, { ready: false });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 2 · 点亮「四边形家族领地」韦恩图（课本 p.22）
     ======================================================================== */
  function renderStep2VennMap(mainEl, footerEl) {
    const slots = local.s2Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => VENN_CHIPS.find((c) => c.id === id)?.text || '？';

    if (!locked && !checked && (local.s2Focus < 0 || slots[local.s2Focus])) {
      const nextEmpty = slots.findIndex((s) => !s);
      local.s2Focus = nextEmpty >= 0 ? nextEmpty : -1;
    }

    const slotStyle = (idx) => {
      const val = slots[idx];
      const isFoc = !locked && !checked && local.s2Focus === idx;
      if (checked) {
        const right = val === VENN_ANS[idx];
        return {
          stroke: right ? '#2A7D56' : '#C75645',
          fill: right ? '#E5F5EC' : '#FCECE9',
          text: right ? '#1C6442' : '#A93827',
          cls: 'duo-venn-hit',
          w: 2.2
        };
      }
      if (val) return { stroke: '#1E5D9B', fill: '#E8F2FC', text: '#17487C', cls: 'duo-venn-hit', w: 2.0 };
      if (isFoc) return { stroke: '#1E5D9B', fill: '#DCECFB', text: '#184C82', cls: 'duo-venn-hit is-pulse', w: 2.8 };
      return { stroke: '#B8A689', fill: '#FFFDF7', text: '#8C7A5E', cls: 'duo-venn-hit', w: 1.6 };
    };

    const s0 = slotStyle(0);
    const s1 = slotStyle(1);
    const s2 = slotStyle(2);
    const s3 = slotStyle(3);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">点选下方名称卡片，按包含关系把它们送进「四边形家族领地」正确的位置（大圈包含小圈）：</h1>

      <div class="duo-stage" style="gap:12px;">
        <div class="duo-board-card">
          <svg class="duo-svg-board" viewBox="0 0 330 176" aria-label="四边形家族韦恩关系图">
            <ellipse cx="165" cy="92" rx="158" ry="78" fill="rgba(244,238,226,0.52)" stroke="#9C8867" stroke-width="1.5" stroke-dasharray="5 4"/>
            <text x="165" y="29" text-anchor="middle" font-size="13" font-weight="800" fill="#5D4B30">四边形大家族</text>

            <ellipse class="${s0.cls}" data-vslot="0" cx="112" cy="99" rx="95" ry="56" fill="${s0.fill}" fill-opacity="0.78" stroke="${s0.stroke}" stroke-width="${s0.w}"/>
            <text x="112" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="${s0.text}" pointer-events="none">${slots[0] ? chipText(slots[0]) : (local.s2Focus === 0 ? '▼ 填这里' : '？')}</text>

            <ellipse class="${s1.cls}" data-vslot="1" cx="112" cy="108" rx="66" ry="39" fill="${s1.fill}" fill-opacity="0.86" stroke="${s1.stroke}" stroke-width="${s1.w}"/>
            <text x="112" y="86" text-anchor="middle" font-size="12.5" font-weight="800" fill="${s1.text}" pointer-events="none">${slots[1] ? chipText(slots[1]) : (local.s2Focus === 1 ? '▼ 填这里' : '？')}</text>

            <ellipse class="${s2.cls}" data-vslot="2" cx="112" cy="118" rx="38" ry="21" fill="${s2.fill}" fill-opacity="0.94" stroke="${s2.stroke}" stroke-width="${s2.w}"/>
            <text x="112" y="123" text-anchor="middle" font-size="12.5" font-weight="800" fill="${s2.text}" pointer-events="none">${slots[2] ? chipText(slots[2]) : (local.s2Focus === 2 ? '▼ 填这里' : '？')}</text>

            <ellipse class="${s3.cls}" data-vslot="3" cx="264" cy="101" rx="44" ry="34" fill="${s3.fill}" fill-opacity="0.90" stroke="${s3.stroke}" stroke-width="${s3.w}"/>
            <text x="264" y="106" text-anchor="middle" font-size="13" font-weight="800" fill="${s3.text}" pointer-events="none">${slots[3] ? chipText(slots[3]) : (local.s2Focus === 3 ? '▼ 填这里' : '？')}</text>
          </svg>
        </div>

        <div class="duo-word-bank">
          ${VENN_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-vchip="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-vslot]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(el.dataset.vslot);
        audio.tap();
        local.feedback = null;
        if (slots[idx]) slots[idx] = null;
        local.s2Focus = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-vchip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.feedback = null;
        const cid = btn.dataset.vchip;
        let targetIdx = local.s2Focus;
        if (targetIdx == null || targetIdx < 0 || slots[targetIdx]) {
          targetIdx = slots.findIndex((s) => !s);
        }
        if (targetIdx >= 0) {
          slots[targetIdx] = cid;
          const nextEmpty = slots.findIndex((s) => !s);
          local.s2Focus = nextEmpty >= 0 ? nextEmpty : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    const doCheck = () => {
      if (!allFilled) return;
      const ok = slots.every((cid, idx) => cid === VENN_ANS[idx]);
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 四边形家族版图完全点亮！',
          msg: '左圈从外到内是「平行四边形 ⊃ 长方形 ⊃ 正方形」；右圈独立住着「梯形」，两者互不相交！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有图形住错房间啦，点一下红圈可撤回重放',
          msg: '大圈包小圈：平行四边形包着长方形，长方形包着正方形；梯形单独住在右边小圈！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 4 (index 3): 生活科技对比 · 电动伸缩门（平行四边形不稳定性 vs 三角形稳定性）
     ======================================================================== */
  function renderStep3FlexGate(mainEl, footerEl) {
    stopGateAnim();
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const gateW = local.s3Width;
    const gateStep = gateW / 3;
    const gx0 = 24 + (108 - gateW) / 2;
    let gateLines = '';
    for (let i = 0; i < 3; i++) {
      const x1 = gx0 + i * gateStep;
      const x2 = x1 + gateStep;
      gateLines += `
        <line data-gbay-b="${i}" x1="${x1.toFixed(1)}" y1="22" x2="${x2.toFixed(1)}" y2="74" stroke="#1E5D9B" stroke-width="2.8" stroke-linecap="round"/>
        <line data-gbay-g="${i}" x1="${x2.toFixed(1)}" y1="22" x2="${x1.toFixed(1)}" y2="74" stroke="#C48B28" stroke-width="2.8" stroke-linecap="round"/>
      `;
    }

    const qPulse = local.s3Toggled && !local.s3Ans;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">小区和高铁站的电动伸缩门为什么爱用「平行四边形」格架，而高压铁塔爱用「三角形」？按下遥控器试试！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${!local.s3Toggled ? 'is-next-row' : ''}" id="s3-board-card">
          <div class="duo-stab-grid">
            <div class="duo-stab-box">
              <div class="duo-geo-label">电动伸缩门(平行四边形)</div>
              <svg viewBox="0 0 156 90" width="142" height="82" aria-label="电动伸缩门格架">
                <line x1="12" y1="78" x2="144" y2="78" stroke="#D5C5A6" stroke-width="2"/>
                <line id="s3-post-l" x1="${gx0.toFixed(1)}" y1="20" x2="${gx0.toFixed(1)}" y2="78" stroke="#1A2B45" stroke-width="4" stroke-linecap="round"/>
                <line id="s3-post-r" x1="${(gx0 + gateW).toFixed(1)}" y1="20" x2="${(gx0 + gateW).toFixed(1)}" y2="78" stroke="#1A2B45" stroke-width="4" stroke-linecap="round"/>
                ${gateLines}
                <text id="s3-gate-hint" x="78" y="13" text-anchor="middle" font-size="11" font-weight="800" fill="#1E5D9B" opacity="${local.s3Toggled ? 1 : 0}" style="transition:opacity 0.25s ease;">→ 缓慢向中间收拢 ←</text>
              </svg>
              <span id="s3-gate-tag" class="duo-stab-tag ${local.s3Toggled ? 'is-good' : 'is-idle'}">${local.s3Toggled ? '灵活折叠伸缩 ✓' : '待机中'}</span>
            </div>

            <div class="duo-stab-box">
              <div class="duo-geo-label">高压铁塔架(三角形)</div>
              <svg viewBox="0 0 156 90" width="142" height="82" aria-label="三角形稳固支架与大风测试">
                <line x1="12" y1="78" x2="144" y2="78" stroke="#D5C5A6" stroke-width="2"/>
                <!-- Continuous animated wind gusts blowing from left against the tower -->
                <g id="s3-wind-layer" class="duo-wind-layer ${local.s3Toggled ? 'is-blowing' : ''}">
                  <g class="duo-wind-gust g1">
                    <path d="M 6 30 H 32 C 38 30 40 24 35 23 C 31 22 30 26 33 27" fill="none" stroke="#4D9BE6" stroke-width="2.1" stroke-linecap="round"/>
                    <line x1="16" y1="36" x2="40" y2="36" stroke="#75B5F0" stroke-width="1.6" stroke-linecap="round"/>
                  </g>
                  <g class="duo-wind-gust g2">
                    <path d="M 4 50 H 36 C 42 50 44 44 39 43 C 35 42 34 46 37 47" fill="none" stroke="#3684D2" stroke-width="2.2" stroke-linecap="round"/>
                    <line x1="14" y1="56" x2="34" y2="56" stroke="#75B5F0" stroke-width="1.6" stroke-linecap="round"/>
                  </g>
                  <g class="duo-wind-gust g3">
                    <path d="M 8 67 H 34 C 39 67 41 62 36 61" fill="none" stroke="#4D9BE6" stroke-width="2" stroke-linecap="round"/>
                    <line x1="94" y1="30" x2="128" y2="30" stroke="#75B5F0" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
                    <line x1="104" y1="54" x2="136" y2="54" stroke="#75B5F0" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
                  </g>
                </g>
                <!-- Rock-solid Triangle Tower (never moves a single pixel!) -->
                <polygon points="44,76 126,76 85,20" fill="rgba(42,125,86,0.12)" stroke="#2A7D56" stroke-width="3" stroke-linejoin="round"/>
                <line x1="64.5" y1="48" x2="105.5" y2="48" stroke="#2A7D56" stroke-width="2.2"/>
                <line x1="64.5" y1="48" x2="85" y2="76" stroke="#2A7D56" stroke-width="2.2"/>
                <line x1="105.5" y1="48" x2="85" y2="76" stroke="#2A7D56" stroke-width="2.2"/>
                <text id="s3-tower-hint" x="78" y="13" text-anchor="middle" font-size="11" font-weight="800" fill="#2A7D56" opacity="${local.s3Toggled ? 1 : 0}" style="transition:opacity 0.25s ease;">大风吹过 · 纹丝不动</text>
              </svg>
              <span id="s3-tower-tag" class="duo-stab-tag ${local.s3Toggled ? 'is-good' : 'is-idle'}">${local.s3Toggled ? '怎么吹都不动(稳定性)' : '待机中'}</span>
            </div>
          </div>

          <button class="duo-action-pill" id="btn-s3-gate" type="button" style="width:100%;">
            ${local.s3Toggled ? '↺ 缓慢展开复位' : '▶ 按下遥控器：收拢伸缩门 & 刮大风'}
          </button>
        </div>

        <div class="duo-seg-row ${qPulse ? 'is-next-row' : ''}" id="s3-q-row" style="flex-direction:column;align-items:stretch;gap:8px;">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">电动伸缩门、折叠升降台利用了平行四边形的什么特性？</span>
          <div class="duo-trial-btns" style="grid-template-columns:1fr;">
            <button class="duo-seg-btn ${checked ? (local.s3Ans === 'flex' ? 'correct' : '') : (local.s3Ans === 'flex' ? 'selected' : '')}" data-s3a="flex" type="button" ${locked ? 'disabled' : ''}>容易变形（不稳定性），方便灵活伸缩</button>
            <button class="duo-seg-btn ${checked ? (local.s3Ans === 'rigid' ? 'wrong' : '') : (local.s3Ans === 'rigid' ? 'selected' : '')}" data-s3a="rigid" type="button" ${locked ? 'disabled' : ''}>具有稳定性，怎么推拉都不会变形</button>
          </div>
        </div>
      </div>
    `;

    // Smooth in-place SVG geometry updater (zero DOM rebuild, crisp 60fps slow glide!)
    const applyGateWidth = (w) => {
      local.s3Width = w;
      const stepW = w / 3;
      const x0 = 24 + (108 - w) / 2;
      const postL = mainEl.querySelector('#s3-post-l');
      const postR = mainEl.querySelector('#s3-post-r');
      if (postL) {
        postL.setAttribute('x1', x0.toFixed(1));
        postL.setAttribute('x2', x0.toFixed(1));
      }
      if (postR) {
        const xr = (x0 + w).toFixed(1);
        postR.setAttribute('x1', xr);
        postR.setAttribute('x2', xr);
      }
      for (let i = 0; i < 3; i++) {
        const x1 = (x0 + i * stepW).toFixed(1);
        const x2 = (x0 + (i + 1) * stepW).toFixed(1);
        const lb = mainEl.querySelector(`[data-gbay-b="${i}"]`);
        const lg = mainEl.querySelector(`[data-gbay-g="${i}"]`);
        if (lb) {
          lb.setAttribute('x1', x1);
          lb.setAttribute('x2', x2);
        }
        if (lg) {
          lg.setAttribute('x1', x2);
          lg.setAttribute('x2', x1);
        }
      }
    };

    const animateGateTo = (targetW, duration = 1250) => {
      stopGateAnim();
      const startW = local.s3Width;
      const startT = performance.now();
      const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const tick = (now) => {
        const p = Math.min(1, (now - startT) / duration);
        const curW = startW + (targetW - startW) * easeInOutCubic(p);
        applyGateWidth(curW);
        if (p < 1) {
          gateRafId = requestAnimationFrame(tick);
        } else {
          gateRafId = null;
        }
      };
      gateRafId = requestAnimationFrame(tick);
    };

    mainEl.querySelector('#btn-s3-gate').addEventListener('click', () => {
      audio.tap();
      local.s3Toggled = !local.s3Toggled;
      const active = local.s3Toggled;

      // Update labels, wind layer & pulse highlights IN PLACE without re-rendering DOM!
      const btn = mainEl.querySelector('#btn-s3-gate');
      const boardCard = mainEl.querySelector('#s3-board-card');
      const qRow = mainEl.querySelector('#s3-q-row');
      const windLayer = mainEl.querySelector('#s3-wind-layer');
      const gateHint = mainEl.querySelector('#s3-gate-hint');
      const towerHint = mainEl.querySelector('#s3-tower-hint');
      const gateTag = mainEl.querySelector('#s3-gate-tag');
      const towerTag = mainEl.querySelector('#s3-tower-tag');

      if (btn) btn.textContent = active ? '↺ 缓慢展开复位' : '▶ 按下遥控器：收拢伸缩门 & 刮大风';
      if (boardCard) boardCard.classList.toggle('is-next-row', !active);
      if (qRow) qRow.classList.toggle('is-next-row', active && !local.s3Ans);
      if (windLayer) windLayer.classList.toggle('is-blowing', active);
      if (gateHint) gateHint.setAttribute('opacity', active ? '1' : '0');
      if (towerHint) towerHint.setAttribute('opacity', active ? '1' : '0');
      if (gateTag) {
        gateTag.textContent = active ? '灵活折叠伸缩 ✓' : '待机中';
        gateTag.className = `duo-stab-tag ${active ? 'is-good' : 'is-idle'}`;
      }
      if (towerTag) {
        towerTag.textContent = active ? '怎么吹都不动(稳定性)' : '待机中';
        towerTag.className = `duo-stab-tag ${active ? 'is-good' : 'is-idle'}`;
      }

      // Slowly glide electric gate inward (36) or back open (108) over 1.25s!
      animateGateTo(active ? 36 : 108, 1250);
    });

    mainEl.querySelectorAll('[data-s3a]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Ans = b.dataset.s3a;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s3Ans);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s3Ans === 'flex';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 活学活用！不稳定性也能变成超级发明！',
          msg: '三角形稳固适合造桥和铁塔；平行四边形容易变形（不稳定性），正好被工程师做成电动伸缩门、剪刀升降台和太空折叠支架！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再按下上面的遥控器看一看哦',
          msg: '电动伸缩门能自由推拉开合，正说明平行四边形容易变形（不稳定性）！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): ② 理知识 · 整理《四边形分类》核心心法
     ======================================================================== */
  function renderStep4Summary(mainEl, footerEl) {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    if (!locked && !checked && (local.s4FocusSlot === null || local.s4FocusSlot < 0 || slots[local.s4FocusSlot])) {
      const nextEmpty = slots.findIndex((s) => !s);
      local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
    }

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && !locked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">把四边形分类的定义与家族关系心法补充完整</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>两组对边分别平行的四边形，叫作${renderSlot(0)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>${renderSlot(1)}对边平行的四边形，叫作梯形。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>长方形和正方形是${renderSlot(2)}的平行四边形；梯形与平行四边形${renderSlot(3)}。
          </div>
        </div>

        <div class="duo-word-bank">
          ${SUMMARY_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-chip="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(btn.dataset.slot);
        audio.tap();
        local.feedback = null;
        if (slots[idx]) slots[idx] = null;
        local.s4FocusSlot = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.feedback = null;
        const cid = btn.dataset.chip;
        let targetIdx = local.s4FocusSlot;
        if (targetIdx == null || targetIdx < 0 || slots[targetIdx]) {
          targetIdx = slots.findIndex((s) => !s);
        }
        if (targetIdx >= 0) {
          slots[targetIdx] = cid;
          const nextEmpty = slots.findIndex((s) => !s);
          local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    const doCheck = () => {
      if (!allFilled) return;
      const ok = slots.every((cid, idx) => cid === SUMMARY_ANS[idx]);
      recordStepResult(4, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 四边形分类心法整理完毕！',
          msg: '两组平行是平行四边形，只有一组平行是梯形，长方形/正方形都是特殊平行四边形。进入科技实战练兵！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错啦，点一下红框可撤回重填',
          msg: '顺序是：平行四边形 → 只有一组 → 特殊 → 互不包含。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 卫星太阳翼分拣（辅材 p.23 第 1 题）
     ======================================================================== */
  function renderStep5SortPanels(mainEl, footerEl) {
    const needParaPulse = !local.s5ParaDone;
    const needTrapPulse = local.s5ParaDone && !local.s5TrapDone;
    const unfoldCls = local.s5Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">卫星太阳翼仓库混进了 8 块零件板（小心混入非四边形！），请分两步完成分拣：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card ${needParaPulse ? 'is-next-row' : ''}">
          <div class="duo-method-head">
            <span class="duo-method-title">第 1 步：选出全部「平行四边形」（别漏掉特殊家族成员）</span>
          </div>
          <div class="duo-geo-grid cols-4">
            ${STEP5_SHAPES.map((item) => {
              const sel = local.s5SelPara.includes(item.id);
              const doneRight = local.s5ParaDone && item.kind === 'para';
              const cls = doneRight ? 'correct' : (sel ? 'selected' : '');
              return `
                <button class="duo-geo-card ${cls}" data-s5p="${item.id}" type="button" ${local.s5ParaDone ? 'disabled' : ''}>
                  <span class="duo-geo-num">${item.num}</span>
                  ${renderQuadCardSVG(item, false)}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${local.s5Phase >= 1 ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-method-card ${needTrapPulse ? 'is-next-row' : ''}">
                <div class="duo-method-head">
                  <span class="duo-method-title">第 2 步：在剩下的 5 块里，选出全部「梯形」（倒放的也算！）</span>
                </div>
                <div class="duo-geo-grid cols-4">
                  ${STEP5_SHAPES.filter((it) => it.kind !== 'para').map((item) => {
                    const sel = local.s5SelTrap.includes(item.id);
                    const doneRight = local.s5TrapDone && item.kind === 'trap';
                    const cls = doneRight ? 'correct' : (sel ? 'selected' : '');
                    return `
                      <button class="duo-geo-card ${cls}" data-s5t="${item.id}" type="button" ${local.s5TrapDone ? 'disabled' : ''}>
                        <span class="duo-geo-num">${item.num}</span>
                        ${renderQuadCardSVG(item, false)}
                        ${local.s5TrapDone ? `<span class="duo-geo-label">${item.name}</span>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s5Unfold2 = false;

    mainEl.querySelectorAll('[data-s5p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.s5ParaDone) return;
        audio.tap();
        const id = Number(btn.dataset.s5p);
        const i = local.s5SelPara.indexOf(id);
        if (i >= 0) local.s5SelPara.splice(i, 1);
        else local.s5SelPara.push(id);
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s5t]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.s5TrapDone) return;
        audio.tap();
        const id = Number(btn.dataset.s5t);
        const i = local.s5SelTrap.indexOf(id);
        if (i >= 0) local.s5SelTrap.splice(i, 1);
        else local.s5SelTrap.push(id);
        local.feedback = null;
        render();
      });
    });

    const ready = local.s5Phase === 0 ? local.s5SelPara.length > 0 : local.s5SelTrap.length > 0;
    const doCheck = () => {
      if (!ready) return;
      if (local.s5Phase === 0) {
        const exp = [1, 4, 5];
        const ok = local.s5SelPara.length === exp.length && exp.every((id) => local.s5SelPara.includes(id));
        if (ok) {
          audio.correct();
          local.s5ParaDone = true;
          local.s5Phase = 1;
          local.s5Unfold2 = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(5, false);
          const hitTrap = local.s5SelPara.includes(2) || local.s5SelPara.includes(3);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: hitTrap ? '小心混进了非四边形干扰项！' : '再核对一下平行四边形家族成员',
            msg: hitTrap
              ? '②只有 3 条边（三角形），③有 5 条边（五边形），都不是四边形哦！'
              : '①菱形、④长方形、⑤平行四边形都有两组对边分别平行！'
          };
        }
        render();
      } else {
        const exp = [6, 7];
        const ok = local.s5SelTrap.length === exp.length && exp.every((id) => local.s5SelTrap.includes(id));
        recordStepResult(5, ok);
        if (ok) {
          audio.correct();
          local.s5TrapDone = true;
          local.feedback = {
            ok: true,
            head: '✦ 火眼金睛！零件分拣零失误！',
            msg: '⑥直角梯形和⑦倒放梯形都只有一组对边平行！不管梯形怎么旋转倒放，只要只有一组对边平行就是梯形。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再仔细看看哪几个图形「只有一组对边平行」',
            msg: '排除②三角形、③五边形和没有平行边的⑧，剩下的⑥和倒放的⑦都是梯形哦！'
          };
        }
        render();
      }
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★☆☆ 智能停车区规划：点子图画平行四边形 & 梯形（课本 p.22 & 辅材 p.23 第 2 题）
     ======================================================================== */
  function renderGeoboardSVG(pts, done, boardKey) {
    const cols = 7;
    const rows = 5;
    const ox = 28;
    const oy = 24;
    const dx = 44;
    const dy = 34;

    const analysis = pts.length === 4 ? analyzeQuadOnGrid(pts) : null;
    let polyMarkup = '';
    if (pts.length === 4 && analysis && analysis.valid) {
      const s = analysis.sorted;
      const pStr = s.map((p) => `${ox + p.c * dx},${oy + p.r * dy}`).join(' ');
      polyMarkup += `<polygon points="${pStr}" fill="${done ? 'rgba(42,125,86,0.16)' : 'rgba(30,93,155,0.12)'}" stroke="${done ? '#2A7D56' : '#1E5D9B'}" stroke-width="2.5" stroke-linejoin="round"/>`;
      if (analysis.par02) {
        polyMarkup += `
          <line x1="${ox + s[0].c * dx}" y1="${oy + s[0].r * dy}" x2="${ox + s[1].c * dx}" y2="${oy + s[1].r * dy}" stroke="#1E5D9B" stroke-width="3.6" stroke-linecap="round"/>
          <line x1="${ox + s[2].c * dx}" y1="${oy + s[2].r * dy}" x2="${ox + s[3].c * dx}" y2="${oy + s[3].r * dy}" stroke="#1E5D9B" stroke-width="3.6" stroke-linecap="round"/>
        `;
      }
      if (analysis.par13) {
        polyMarkup += `
          <line x1="${ox + s[1].c * dx}" y1="${oy + s[1].r * dy}" x2="${ox + s[2].c * dx}" y2="${oy + s[2].r * dy}" stroke="#C48B28" stroke-width="3.6" stroke-linecap="round"/>
          <line x1="${ox + s[3].c * dx}" y1="${oy + s[3].r * dy}" x2="${ox + s[0].c * dx}" y2="${oy + s[0].r * dy}" stroke="#C48B28" stroke-width="3.6" stroke-linecap="round"/>
        `;
      }
    } else if (pts.length >= 2) {
      const pStr = pts.map((p) => `${ox + p.c * dx},${oy + p.r * dy}`).join(' ');
      polyMarkup += `<polyline points="${pStr}" fill="none" stroke="#1E5D9B" stroke-width="2.4" stroke-dasharray="4 3"/>`;
    }

    let dots = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ox + c * dx;
        const cy = oy + r * dy;
        const picked = pts.some((p) => p.r === r && p.c === c);
        dots += `
          <g class="duo-svg-hit" data-gb="${boardKey}" data-r="${r}" data-c="${c}">
            <circle cx="${cx}" cy="${cy}" r="14" fill="transparent"/>
            <circle cx="${cx}" cy="${cy}" r="${picked ? 6.5 : 3.2}" fill="${picked ? (done ? '#2A7D56' : '#1E5D9B') : '#8A7B62'}" stroke="${picked ? '#FFFDF7' : 'none'}" stroke-width="2"/>
          </g>
        `;
      }
    }

    return `
      <svg class="duo-svg-board" viewBox="0 0 320 184" aria-label="点子图画板">
        <rect x="6" y="6" width="308" height="172" rx="12" fill="#FAF6EC" stroke="#E2D6BE" stroke-width="1.2"/>
        ${polyMarkup}
        ${dots}
      </svg>
    `;
  }

  function renderStep6DrawQuads(mainEl, footerEl) {
    const unfoldCls = local.s6Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">智能停车区规划师：在点子图上依次点选 4 个格点，分别画出一个平行四边形和一个梯形！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${!local.s6DoneA ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span class="duo-geo-label">第 1 图：画<strong>平行四边形</strong>（已选 ${local.s6PtsA.length}/4 点）</span>
            ${local.s6DoneA
              ? '<span class="duo-stab-tag is-good">✓ 两组对边平行</span>'
              : '<button class="duo-board-reset" data-gb-rst="A" type="button">清除重画</button>'}
          </div>
          ${renderGeoboardSVG(local.s6PtsA, local.s6DoneA, 'A')}
        </div>

        ${local.s6Phase >= 1 ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-board-card ${!local.s6DoneB ? 'is-next-row' : ''}">
                <div class="duo-board-head">
                  <span class="duo-geo-label">第 2 图：画<strong>梯形</strong>（已选 ${local.s6PtsB.length}/4 点）</span>
                  ${local.s6DoneB
                    ? '<span class="duo-stab-tag is-good">✓ 只有一组对边平行</span>'
                    : '<button class="duo-board-reset" data-gb-rst="B" type="button">清除重画</button>'}
                </div>
                ${renderGeoboardSVG(local.s6PtsB, local.s6DoneB, 'B')}
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s6Unfold2 = false;

    mainEl.querySelectorAll('[data-gb]').forEach((g) => {
      g.addEventListener('click', () => {
        const board = g.dataset.gb;
        if ((board === 'A' && local.s6DoneA) || (board === 'B' && local.s6DoneB)) return;
        const r = Number(g.dataset.r);
        const c = Number(g.dataset.c);
        const arr = board === 'A' ? local.s6PtsA : local.s6PtsB;
        const idx = arr.findIndex((p) => p.r === r && p.c === c);
        if (idx >= 0) {
          audio.tap();
          arr.splice(idx, 1);
        } else if (arr.length < 4) {
          audio.tap();
          arr.push({ r, c });
        }
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-gb-rst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const board = btn.dataset.gbRst;
        audio.tap();
        if (board === 'A' && !local.s6DoneA) local.s6PtsA = [];
        if (board === 'B' && !local.s6DoneB) local.s6PtsB = [];
        local.feedback = null;
        render();
      });
    });

    const ready = local.s6Phase === 0 ? local.s6PtsA.length === 4 : local.s6PtsB.length === 4;
    const doCheck = () => {
      if (!ready) return;
      if (local.s6Phase === 0) {
        const res = analyzeQuadOnGrid(local.s6PtsA);
        if (res && res.valid && res.parCount === 2) {
          audio.correct();
          local.s6DoneA = true;
          local.s6Phase = 1;
          local.s6Unfold2 = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(6, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: res && res.valid && res.parCount === 1 ? '画成梯形啦！' : '还不是标准的平行四边形哦',
            msg: '小技巧：上面同一行选 2 个点（例如间隔 3 格），下面另一行也选间隔 3 格的 2 个点（向右错开 1 格），必成平行四边形！'
          };
        }
        render();
      } else {
        const res = analyzeQuadOnGrid(local.s6PtsB);
        const ok = Boolean(res && res.valid && res.parCount === 1);
        recordStepResult(6, ok);
        if (ok) {
          audio.correct();
          local.s6DoneB = true;
          local.feedback = {
            ok: true,
            head: '✦ 停车区图纸双图验收通过！',
            msg: '平行四边形要让上下一样长（两组对边平行）；梯形只要让上下平行但长度不同（只有一组对边平行）！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: res && res.valid && res.parCount === 2 ? '画成平行四边形啦！' : '还不是梯形哦',
            msg: '小技巧：上面选 2 个点（比如间隔 2 格），下面同一横行选 2 个点（比如间隔 4 格），上下平行且不等长，秒出梯形！'
          };
        }
        render();
      }
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · ★★☆ AI 质检员查错（辅材 p.23 第 3 题）
     ======================================================================== */
  function renderStep7ConceptQuiz(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = [
      { id: 'A', text: 'A. 长方形是特殊的正方形' },
      { id: 'B', text: 'B. 正方形是特殊的平行四边形' },
      { id: 'C', text: 'C. 梯形是特殊的平行四边形' },
      { id: 'D', text: 'D. 长方形是特殊的梯形' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">AI 几何质检员收到 4 条关于四边形关系的报告，下面说法中唯一正确的是：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-tree-card" style="align-items:center;gap:4px;">
          <div class="duo-geo-label" style="color:#6F5E42;">参考线索：大圈包含小圈（小圈是特殊的大圈）</div>
          <svg class="duo-svg-board" viewBox="0 0 330 116" aria-label="迷你四边形关系图">
            <ellipse cx="165" cy="59" rx="154" ry="51" fill="rgba(255,252,246,0.6)" stroke="#B8A689" stroke-width="1.3" stroke-dasharray="4 3"/>
            <text x="165" y="20" text-anchor="middle" font-size="11" font-weight="800" fill="#7D6A4E">四边形</text>
            <ellipse cx="114" cy="65" rx="88" ry="36" fill="rgba(30,93,155,0.08)" stroke="#7EA5CC" stroke-width="1.4"/>
            <text x="114" y="41" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E5D9B">平行四边形</text>
            <ellipse cx="114" cy="72" rx="60" ry="24" fill="rgba(196,139,40,0.10)" stroke="#C49A4B" stroke-width="1.3"/>
            <text x="114" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#8D5B14">长方形</text>
            <ellipse cx="114" cy="80" rx="34" ry="13" fill="rgba(42,125,86,0.12)" stroke="#4F9A76" stroke-width="1.3"/>
            <text x="114" y="84" text-anchor="middle" font-size="10" font-weight="800" fill="#1C6442">正方形</text>
            <ellipse cx="262" cy="65" rx="40" ry="24" fill="rgba(196,139,40,0.08)" stroke="#C49A4B" stroke-width="1.3"/>
            <text x="262" y="69" text-anchor="middle" font-size="11" font-weight="800" fill="#8D5B14">梯形</text>
          </svg>
        </div>

        <div class="duo-seg-row ${!local.s7Pick ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
          <div class="duo-trial-btns" style="grid-template-columns:1fr;gap:8px;">
            ${opts.map((o) => {
              let cls = '';
              if (checked) {
                if (local.s7Pick === o.id) cls = o.id === 'B' ? 'correct' : 'wrong';
              } else if (local.s7Pick === o.id) cls = 'selected';
              return `<button class="duo-seg-btn ${cls}" data-s7o="${o.id}" type="button" style="text-align:left;padding:0 14px;height:42px;" ${locked ? 'disabled' : ''}>${o.text}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s7o]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s7Pick = b.dataset.s7o;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s7Pick);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s7Pick === 'B';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ AI 质检一击命中！就是 B！',
          msg: '正方形在大圈「平行四边形」的最里层，所以正方形是特殊的平行四边形（也是特殊的长方形）！'
        };
      } else {
        audio.gentleWrong();
        const reason = local.s7Pick === 'A'
          ? 'A 说反啦！正方形在长方形里面，应该是「正方形是特殊的长方形」。'
          : (local.s7Pick === 'C'
            ? '看右圈：梯形只有一组对边平行，与平行四边形互不包含！'
            : '长方形有两组对边平行，而梯形「只有一组」对边平行，所以长方形不是梯形！');
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再对照上面的韦恩图检查一下哦',
          msg: reason
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 9 (index 8): 第三步 · ★★★ 压轴激光切割师（辅材 p.23 第 4 题）
     ======================================================================== */
  function renderCutBoardSVG(polyPts, anchors, pickedIds, res, cutKey) {
    const pStr = polyPts.map((pt) => `${pt[0]},${pt[1]}`).join(' ');
    let splitOverlay = '';
    if (res && res.polyA && res.polyB) {
      splitOverlay = `
        <polygon points="${res.polyA}" fill="rgba(30,93,155,0.16)" stroke="none"/>
        <polygon points="${res.polyB}" fill="rgba(196,139,40,0.20)" stroke="none"/>
        ${res.labelA ? `<text x="${res.centerA[0]}" y="${res.centerA[1]}" text-anchor="middle" font-size="12" font-weight="800" fill="#1B4E84">${res.labelA}</text>` : ''}
        ${res.labelB ? `<text x="${res.centerB[0]}" y="${res.centerB[1]}" text-anchor="middle" font-size="12" font-weight="800" fill="#8D5B14">${res.labelB}</text>` : ''}
      `;
    }
    let laserLine = '';
    if (pickedIds.length === 2) {
      const a = anchors[pickedIds[0]];
      const b = anchors[pickedIds[1]];
      const lineColor = res && res.ok ? '#2A7D56' : '#C75645';
      laserLine = `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${lineColor}" stroke-width="3.2" stroke-dasharray="6 4" stroke-linecap="round"/>`;
    }

    const dots = anchors.map((pt) => {
      const isPicked = pickedIds.includes(pt.id);
      return `
        <g class="duo-svg-hit" data-cb="${cutKey}" data-cp="${pt.id}">
          <circle cx="${pt.x}" cy="${pt.y}" r="16" fill="transparent"/>
          <circle cx="${pt.x}" cy="${pt.y}" r="${isPicked ? 7 : 5}" fill="${isPicked ? '#C48B28' : '#1E5D9B'}" stroke="#FFFDF7" stroke-width="2.2"/>
        </g>
      `;
    }).join('');

    return `
      <svg class="duo-svg-board" viewBox="0 0 300 166" aria-label="激光切割画板">
        <rect x="6" y="6" width="288" height="154" rx="12" fill="#FAF6EC" stroke="#E2D6BE" stroke-width="1.2"/>
        ${splitOverlay}
        <polygon points="${pStr}" fill="${splitOverlay ? 'none' : '#EEF5FC'}" stroke="#1E3F6B" stroke-width="2.5" stroke-linejoin="round"/>
        ${laserLine}
        ${dots}
      </svg>
    `;
  }

  function renderStep8LaserCut(mainEl, footerEl) {
    const unfoldCls = local.s8Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">新能源汽车与航天器激光切割挑战：依次点选边上的 2 个蓝点画一条线段，一刀切出指定图形！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${!local.s8Done1 ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span class="duo-geo-label">第 1 刀（电池护板）：分成<strong>1 个三角形 + 1 个梯形</strong></span>
            ${local.s8Done1
              ? '<span class="duo-stab-tag is-good">✓ 切割成功</span>'
              : '<button class="duo-board-reset" data-cb-rst="1" type="button">重选</button>'}
          </div>
          ${renderCutBoardSVG(CUT1_POLY, CUT1_ANCHORS, local.s8Cut1Pts, local.s8Cut1Res, '1')}
        </div>

        ${local.s8Phase >= 1 ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-board-card ${!local.s8Done2 ? 'is-next-row' : ''}">
                <div class="duo-board-head">
                  <span class="duo-geo-label">第 2 刀（隔热瓦梯形）：分成<strong>1 个平行四边形 + 1 个三角形</strong></span>
                  ${local.s8Done2
                    ? '<span class="duo-stab-tag is-good">✓ 切割成功</span>'
                    : '<button class="duo-board-reset" data-cb-rst="2" type="button">重选</button>'}
                </div>
                ${renderCutBoardSVG(CUT2_POLY, CUT2_ANCHORS, local.s8Cut2Pts, local.s8Cut2Res, '2')}
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s8Unfold2 = false;

    mainEl.querySelectorAll('[data-cb]').forEach((g) => {
      g.addEventListener('click', () => {
        const board = g.dataset.cb;
        const ptId = Number(g.dataset.cp);
        if (board === '1') {
          if (local.s8Done1) return;
          if (local.s8Cut1Pts.length === 2) {
            local.s8Cut1Pts = [ptId];
            local.s8Cut1Res = null;
          } else if (local.s8Cut1Pts.includes(ptId)) {
            local.s8Cut1Pts = [];
            local.s8Cut1Res = null;
          } else {
            local.s8Cut1Pts.push(ptId);
          }
          if (local.s8Cut1Pts.length === 2) {
            local.s8Cut1Res = splitCut1(local.s8Cut1Pts[0], local.s8Cut1Pts[1]);
            if (local.s8Cut1Res.ok) {
              audio.correct();
              local.s8Done1 = true;
              local.s8Phase = 1;
              local.s8Unfold2 = true;
              local.feedback = null;
            } else {
              audio.gentleWrong();
              recordStepResult(8, false);
              local.feedback = {
                ok: false,
                canRetry: true,
                head: '再调一下激光角度哦',
                msg: local.s8Cut1Res.msg
              };
            }
          } else {
            audio.tap();
            local.feedback = null;
          }
          render();
        } else if (board === '2') {
          if (local.s8Done2) return;
          if (local.s8Cut2Pts.length === 2) {
            local.s8Cut2Pts = [ptId];
            local.s8Cut2Res = null;
          } else if (local.s8Cut2Pts.includes(ptId)) {
            local.s8Cut2Pts = [];
            local.s8Cut2Res = null;
          } else {
            local.s8Cut2Pts.push(ptId);
          }
          if (local.s8Cut2Pts.length === 2) {
            local.s8Cut2Res = splitCut2(local.s8Cut2Pts[0], local.s8Cut2Pts[1]);
            if (local.s8Cut2Res.ok) {
              audio.correct();
              local.s8Done2 = true;
              recordStepResult(8, true);
              local.challengeSolved = true;
              local.feedback = {
                ok: true,
                head: '🦉 空间大师级两连切！',
                msg: '第 1 刀从顶点切到对边中点造出三角形+梯形；第 2 刀沿着与另一条斜边平行的方向切下，瞬间造出平行四边形+三角形！'
              };
            } else {
              audio.gentleWrong();
              recordStepResult(8, false);
              local.feedback = {
                ok: false,
                canRetry: true,
                head: '差点就平行啦！',
                msg: local.s8Cut2Res.msg
              };
            }
          } else {
            audio.tap();
            local.feedback = null;
          }
          render();
        }
      });
    });

    mainEl.querySelectorAll('[data-cb-rst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const board = btn.dataset.cbRst;
        audio.tap();
        if (board === '1' && !local.s8Done1) {
          local.s8Cut1Pts = [];
          local.s8Cut1Res = null;
        }
        if (board === '2' && !local.s8Done2) {
          local.s8Cut2Pts = [];
          local.s8Cut2Res = null;
        }
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: false,
      skipLabel: '跳过压轴题，直接结算',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Opulent Rhombus Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('rhombus', 'u2l3')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第二单元第 03 课通关 · 《四边形分类》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《四边形分类》学例题 · 理知识 · 做练习 9 关全通！</p>

          <div class="victory-stats">
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">${local.correctCount}/${TOTAL_STEPS}</div>
              <div class="v-stat-label">首次答对</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">+${earnedStars} ★</div>
              <div class="v-stat-label">智慧星星</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">+${earnedEnergy} ⚡</div>
              <div class="v-stat-label">神殿能量</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;">
            <button class="btn-gold btn-full-width" id="btn-v-home" type="button">返回奥林匹斯圣山</button>
            <button class="icon-pill" id="btn-v-notes" type="button" style="height:40px;justify-content:center;width:100%;">📖 回看本课笔记</button>
          </div>
        </section>
      </div>
    `;

    startConfetti(container.querySelector('#victory-confetti-canvas'));

    container.querySelector('#btn-v-home').addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-v-notes').addEventListener('click', openNotesModal);
  }

  function render() {
    if (local.step >= TOTAL_STEPS) {
      renderVictory();
      return;
    }

    const kpHtml = STEP_KP_BANNERS[local.step] || '';

    container.innerHTML = `
      <div class="duo-shell">
        <header class="duo-topbar has-kp-banner">
          <div class="duo-topbar-row1">
            <div class="duo-topbar-left">
              <button class="duo-close-btn" id="btn-duo-close" type="button" aria-label="返回圣山">✕</button>
            </div>
            <div class="duo-topbar-titles">
              <div class="duo-topbar-unit">第二单元 · 认识三角形和四边形</div>
              <div class="duo-topbar-lesson">第3课 · 四边形分类</div>
            </div>
            <div class="duo-topbar-right">
              <button class="duo-tool-btn is-compact" id="btn-duo-notes" type="button">笔记</button>
            </div>
          </div>
          <div class="duo-kp-banner">${kpHtml}</div>
        </header>

        ${renderPhaseTabs()}

        <main class="duo-main" id="duo-main"></main>
        <footer class="duo-footer ${local.feedback ? (local.feedback.ok ? 'is-correct' : 'is-wrong') : ''}" id="duo-footer"></footer>
      </div>
    `;

    container.querySelector('#btn-duo-close').addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-duo-notes').addEventListener('click', openNotesModal);

    const mainEl = container.querySelector('#duo-main');
    const footerEl = container.querySelector('#duo-footer');

    switch (local.step) {
      case 0: renderStep0ByParallel(mainEl, footerEl); break;
      case 1: renderStep1FoldingFrame(mainEl, footerEl); break;
      case 2: renderStep2VennMap(mainEl, footerEl); break;
      case 3: renderStep3FlexGate(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5SortPanels(mainEl, footerEl); break;
      case 6: renderStep6DrawQuads(mainEl, footerEl); break;
      case 7: renderStep7ConceptQuiz(mainEl, footerEl); break;
      case 8: renderStep8LaserCut(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  const session = createLessonSession({
    lessonId: 't02-l3',
    templeId: 't02',
    totalSteps: TOTAL_STEPS,
    optionalSteps: [TOTAL_STEPS - 1],
    local,
    onRender: render,
    onVictory: finishLessonVictory,
    onLeave: () => {
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  render();
}
