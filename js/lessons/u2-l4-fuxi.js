// 第二单元《认识三角形和四边形》（雅典娜几何圣殿）· 第 4 课《整理与复习》
// 三步复习架构：① 梳理图谱（单元知识总图 · 导航/外卖三层叠圈 · 快递防滚分拣）→ ② 综合应用（基站三角定位 · 外卖商圈网格 · 菜园篱笆与手机支架 · 扫地机器人画等腰）→ ③ 雅典娜压轴推理（红绿灯地磁线圈三连猜 · 3D 游戏建模拆解与数图）
// 100% 覆盖 2027 春北师大版四下教材 p.24–25 全部整理与复习题目，融入日常生活背后的隐藏数学逻辑

import { audio } from '../audio.js?v=105';
import { createLessonSession } from '../lesson-session.js?v=105';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=105';

const TOTAL_STEPS = 9;

const HL_MAP = '<span class="kp-text-gold">不重不漏</span>';
const HL_RING = '<span class="kp-text-gold">属性交集</span>';
const HL_SOLID = '<span class="kp-text-gold">曲面与平面</span>';
const HL_DUAL = '<span class="kp-text-gold">按角与按边</span>';
const HL_QUAD = '<span class="kp-text-gold">平行四边形与梯形</span>';
const HL_LIFE = '<span class="kp-text-gold">稳固与灵活</span>';
const HL_ISO = '<span class="kp-text-gold">等腰三角形</span>';
const HL_LOGIC = '<span class="kp-text-gold">几何推理</span>';
const HL_3D = '<span class="kp-text-gold">雅典娜终极试炼</span>';

const STEP_KP_BANNERS = [
  `★ 梳理图谱：雅典娜全单元拼图 · 分类要标准统一、${HL_MAP}`,
  `★ 巩固应用 1：三色彩笔叠圈 · 直观发现图形的${HL_RING}`,
  `★ 巩固应用 2：快递智能分拣机 · 立体图形按${HL_SOLID}分类`,
  `★ 综合应用 3：三角形双名字 · 看清角与边长，按角与按边各选 1 个`,
  `★ 综合应用 4：外卖骑手商圈网格 · 快速分拣${HL_QUAD}`,
  `★ 综合应用 5：屋顶菜园与折叠手机支架 · 巧用${HL_LIFE}`,
  `★ 综合应用 6：扫地机器人回充路径 · 点子图画${HL_ISO}`,
  `★ 雅典娜推理：智能红绿灯路口感应线圈 · 经典${HL_LOGIC}三连猜`,
  `★ ${HL_3D}：3D 游戏引擎多边形拆解与智慧棱镜数图`
];

// Step 0: Unit 2 Grand Map summary chips
const MAP_CHIPS = [
  { id: 'sq', text: '正方形' },
  { id: 'nodup', text: '不重不漏' },
  { id: 'trap', text: '梯形' },
  { id: 'right', text: '直角三角形' }
];
const MAP_ANS = ['nodup', 'right', 'trap', 'sq'];

// Step 1: Textbook p.24 Q1 (6 shapes for 3-layer ring overlay)
const STEP1_SHAPES = [
  { id: 1, num: '①', name: '一般四边形', hasRight: false, twoPar: false, isQuad: true, pts: '18,52 80,52 72,18 28,24' },
  { id: 2, num: '②', name: '等腰梯形', hasRight: false, twoPar: false, isQuad: true, pts: '16,52 84,52 68,18 32,18' },
  { id: 3, num: '③', name: '长方形', hasRight: true, twoPar: true, isQuad: true, pts: '18,18 82,18 82,52 18,52', rightMark: '18,44 26,44 26,52' },
  { id: 4, num: '④', name: '平行四边形', hasRight: false, twoPar: true, isQuad: true, pts: '26,52 76,52 88,18 38,18' },
  { id: 5, num: '⑤', name: '正方形', hasRight: true, twoPar: true, isQuad: true, pts: '30,15 70,15 70,55 30,55', rightMark: '30,47 38,47 38,55' },
  { id: 6, num: '⑥', name: '钝角三角形', hasRight: false, twoPar: false, isQuad: false, pts: '20,52 62,52 80,16' }
];

// Step 2: 4 Express packages (Cube, Cylinder, Cuboid, Sphere)
const STEP2_PARCELS = [
  { id: 1, num: '①', name: '正方体礼盒', curved: false, kind: 'cube' },
  { id: 2, num: '②', name: '圆柱保温筒', curved: true, kind: 'cyl' },
  { id: 3, num: '③', name: '长方体鞋盒', curved: false, kind: 'box' },
  { id: 4, num: '④', name: '篮球包裹', curved: true, kind: 'sphere' }
];

// Step 3: 3 mathematically exact integer-side triangles covering all 6 Angle+Side classes!
const STEP3_TRIS = [
  {
    id: 't1',
    num: '①',
    pts: '22,22 22,58 70,58',
    rightMark: '22,50 30,50 30,58',
    sideLabels: [
      { x: 12, y: 44, v: '3' },
      { x: 46, y: 71, v: '4' },
      { x: 52, y: 36, v: '5' }
    ],
    ansAngle: 'right',
    ansSide: 'scalene'
  },
  {
    id: 't2',
    num: '②',
    pts: '50,14 24,59 76,59',
    sideLabels: [
      { x: 28, y: 36, v: '6' },
      { x: 72, y: 36, v: '6' },
      { x: 50, y: 72, v: '6' }
    ],
    ansAngle: 'acute',
    ansSide: 'equil'
  },
  {
    id: 't3',
    num: '③',
    pts: '50,26 12,56 88,56',
    obtuseArc: 'M40,34 A13,13 0 0 0 60,34',
    sideLabels: [
      { x: 24, y: 37, v: '5' },
      { x: 76, y: 37, v: '5' },
      { x: 50, y: 70, v: '8' }
    ],
    ansAngle: 'obtuse',
    ansSide: 'iso'
  }
];

// Step 4: Textbook p.25 Q2(2) — 6 delivery zone quadrilaterals
const STEP4_ZONES = [
  { id: 1, num: '①', kind: 'trap', name: '直角梯形', pts: '24,14 68,26 68,56 24,56', rightMark: '24,48 32,48 32,56' },
  { id: 2, num: '②', kind: 'para', name: '平行四边形', pts: '20,18 68,18 82,52 34,52' },
  { id: 3, num: '③', kind: 'other', name: '一般四边形', pts: '20,24 68,16 82,52 20,52' },
  { id: 4, num: '④', kind: 'para', name: '平行四边形', pts: '36,16 70,16 60,54 26,54' },
  { id: 5, num: '⑤', kind: 'trap', name: '等腰梯形', pts: '32,18 68,18 84,52 16,52' },
  { id: 6, num: '⑥', kind: 'para', name: '正方形(特殊)', pts: '28,15 68,15 68,55 28,55', rightMark: '28,47 36,47 36,55' }
];

function renderSolidSVG(kind) {
  if (kind === 'cube') {
    return `
      <svg viewBox="0 0 90 66" width="76" height="56" aria-hidden="true">
        <rect x="20" y="22" width="32" height="32" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2"/>
        <polygon points="20,22 34,12 66,12 52,22" fill="#DCEAF9" stroke="#1E3F6B" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="52,22 66,12 66,44 52,54" fill="#C7DDF5" stroke="#1E3F6B" stroke-width="2" stroke-linejoin="round"/>
        <line x1="34" y1="12" x2="34" y2="44" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
        <line x1="20" y1="54" x2="34" y2="44" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
        <line x1="34" y1="44" x2="66" y2="44" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
      </svg>`;
  }
  if (kind === 'box') {
    return `
      <svg viewBox="0 0 90 66" width="76" height="56" aria-hidden="true">
        <rect x="14" y="24" width="44" height="28" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2"/>
        <polygon points="14,24 28,14 72,14 58,24" fill="#DCEAF9" stroke="#1E3F6B" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="58,24 72,14 72,42 58,52" fill="#C7DDF5" stroke="#1E3F6B" stroke-width="2" stroke-linejoin="round"/>
        <line x1="28" y1="14" x2="28" y2="42" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
        <line x1="14" y1="52" x2="28" y2="42" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
        <line x1="28" y1="42" x2="72" y2="42" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
      </svg>`;
  }
  if (kind === 'cyl') {
    return `
      <svg viewBox="0 0 90 66" width="76" height="56" aria-hidden="true">
        <path d="M26,18 V48 A19,7 0 0 0 64,48 V18 Z" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2"/>
        <ellipse cx="45" cy="18" rx="19" ry="7" fill="#DCEAF9" stroke="#1E3F6B" stroke-width="2"/>
        <path d="M26,48 A19,7 0 0 1 64,48" fill="none" stroke="#6E89AA" stroke-width="1.4" stroke-dasharray="3 3"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 90 66" width="76" height="56" aria-hidden="true">
      <circle cx="45" cy="34" r="22" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2"/>
      <ellipse cx="45" cy="34" rx="22" ry="7.5" fill="none" stroke="#1E3F6B" stroke-width="1.5" stroke-dasharray="3 2.5"/>
      <ellipse cx="45" cy="34" rx="9" ry="22" fill="none" stroke="#6E89AA" stroke-width="1.5"/>
    </svg>`;
}

// Helper: Analyze 3 grid points for Isosceles Triangle (Step 6)
function analyzeIsoTriOnGrid(pts) {
  if (!pts || pts.length !== 3) return null;
  const [A, B, C] = pts;
  const area2 = Math.abs((B.c - A.c) * (C.r - A.r) - (B.r - A.r) * (C.c - A.c));
  if (area2 === 0) return { valid: false, reason: 'collinear' };

  const d2 = (p, q) => (p.c - q.c) ** 2 + (p.r - q.r) ** 2;
  const ab = d2(A, B);
  const bc = d2(B, C);
  const ca = d2(C, A);

  const equalPairs = [];
  if (ab === bc) equalPairs.push([[A, B], [B, C]]);
  if (bc === ca) equalPairs.push([[B, C], [C, A]]);
  if (ca === ab) equalPairs.push([[C, A], [A, B]]);

  return {
    valid: true,
    isIso: equalPairs.length > 0,
    legs: equalPairs[0] || null
  };
}

export function mountUnit2Lesson4Fuxi(container, ctx) {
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

    // Step 0: Unit 2 Grand Map 4-slot fill
    s0Slots: [null, null, null, null],
    s0Focus: 0,

    // Step 1: 3-Layer Map Filter Overlay (Textbook p.24 Q1)
    s1Layer: 0, // 0: right angles, 1: two parallel pairs, 2: quads, 3: pick max-ring shapes (accordion!)
    s1UnfoldFinal: false,
    s1Pick: [],
    s1Blue: [],
    s1Gold: [],
    s1Green: [],
    s1MaxPick: [],

    // Step 2: Express Parcel Solid Sorting
    s2Sel: [],
    s2Part1Done: false,
    s2Unfold2: false,
    s2Std: null, // 'curved' | 'color'

    // Step 3: GPS Triangle Dual Classification (3 cards x 2 tags)
    s3Picks: {
      t1a: null, t1s: null,
      t2a: null, t2s: null,
      t3a: null, t3s: null
    },

    // Step 4: Delivery Zone 6-card single-board 2-phase sorting + live scooter rider (dispatches on correct!)
    s4Phase: 0, // 0: pick parallelograms, 1: pick trapezoids on SAME city grid map!
    s4SelPara: [],
    s4SelTrap: [],
    s4ParaDone: false,
    s4TrapDone: false,
    s4RiderX: 38,
    s4RiderDir: 1, // 1 = facing right, -1 = facing left

    // Step 5: Garden Bamboo Fence & Folding Phone Stand (accordion)
    s5Fence: null, // 'tri' | 'grid'
    s5Unfold2: false,
    s5Stand: null, // 'flex' | 'rigid'

    // Step 6: Robot Vacuum Geoboard Draw Isosceles Triangle
    s6Pts: [],

    // Step 7: Athena Traffic-Light Inductive Loop 3 Riddles (Textbook p.25 Q5)
    s7Picks: { r1: null, r2: null, r3: null },

    // Step 8: Athena 3D Game Engine Polygon Split + Prism Triangle Counting
    s8CutDone: false,
    s8TriCountAns: null, // '2' | '3' | '4'
    s8Unfold2: false,
    s8PrismHighlight: false,
    s8PrismAns: null // '4' | '5' | '6'
  };

  let animRafId = null;
  let animTimers = [];

  function stopCelebrationAnim() {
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

    const spawnVolley = (ox, oy, count = 52) => {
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

    animTimers.push(setTimeout(() => spawnVolley(W() * 0.16, H() * 0.52, 52), 80));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.84, H() * 0.52, 52), 340));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.50, H() * 0.20, 64), 620));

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
          <h3>📖 第二单元总笔记 · 认识三角形和四边形</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 图形分类黄金法则</div>
            <div>• 先定统一标准，做到<strong>不重不漏</strong>：立体 vs 平面、有曲面 vs 无曲面、按边数分。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 三角形双标准与稳定性</div>
            <div>• <strong>按角分（看最大角）</strong>：锐角、直角、钝角三角形（没有钝角 = 锐角或直角）。</div>
            <div>• <strong>按边分</strong>：等腰三角形（含<strong>等边三角形</strong>）、三边都不相等的三角形。</div>
            <div>• <strong>稳定性</strong>：三边定形不易变形（菜园竹篱笆、3D 游戏底层三角网格）。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 3. 四边形家族与不稳定性</div>
            <div>• <strong>两组对边平行</strong>：平行四边形 ⊃ 长方形 ⊃ 正方形。</div>
            <div>• <strong>只有一组对边平行</strong>：梯形（与平行四边形互不包含）。</div>
            <div>• <strong>不稳定性</strong>：折叠手机支架、电动伸缩门都巧用了容易变形的特点！</div>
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
        lessonId: 't02-l4',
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
    const p1State = s >= 3 ? 'is-done' : 'is-active';
    const p2State = s >= 7 ? 'is-done' : (s >= 3 ? 'is-active' : '');
    const p3State = s >= 7 ? 'is-active' : '';
    const p1Cnt = s < 3 ? `<span class="duo-phase-cnt">${s + 1}/3</span>` : '';
    const p2Cnt = s >= 3 && s < 7 ? `<span class="duo-phase-cnt">${s - 2}/4</span>` : '';
    const p3Cnt = s >= 7 && s < TOTAL_STEPS ? `<span class="duo-phase-cnt">${s - 6}/2</span>` : '';
    return `
      <nav class="duo-phase-strip" aria-label="整理与复习阶段">
        <div class="duo-phase-tabs">
          <div class="duo-phase-tab ${p1State}">① 梳理图谱${p1Cnt}</div>
          <div class="duo-phase-tab ${p2State}">② 综合应用${p2Cnt}</div>
          <div class="duo-phase-tab ${p3State}">③ 雅典娜试炼${p3Cnt}</div>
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
            ${fb.ok ? (local.step === TOTAL_STEPS - 1 ? '点亮雅典娜圣殿 ✦' : '继续') : (fb.canRetry ? '再试一次' : '继续')}
          </button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-continue').addEventListener('click', () => {
        if (!fb.ok && fb.canRetry) {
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
     STEP 1 (index 0): 梳理图谱 · 雅典娜全单元知识拼图（课本 p.24 我的收获）
     ======================================================================== */
  function renderStep0GrandMap(mainEl, footerEl) {
    const slots = local.s0Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => MAP_CHIPS.find((c) => c.id === id)?.text || '';

    if (!locked && !checked && (local.s0Focus < 0 || slots[local.s0Focus])) {
      const nextEmpty = slots.findIndex((s) => !s);
      local.s0Focus = nextEmpty >= 0 ? nextEmpty : -1;
    }

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFoc = !checked && !locked && local.s0Focus === idx;
      let cls = '';
      if (checked) cls = val === MAP_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFoc ? 'is-filled is-focus' : 'is-filled';
      else if (isFoc) cls = 'is-focus';
      const label = val ? chipText(val) : (isFoc ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-m0s="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">雅典娜揭秘：3D 游戏画面和外卖地图分区，底层全靠三角形和四边形拼成！把本单元知识总图补完整：</h1>

      <div class="duo-stage" style="gap:14px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>分类总原则：先制订统一标准，做到${renderSlot(0)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>三角形按角分：锐角三角形、钝角三角形和${renderSlot(1)}；按边分：等腰（含等边）与三边不等。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>四边形按对边平行分：只有一组平行是${renderSlot(2)}；两组平行是平行四边形（含长方形与${renderSlot(3)}）。
          </div>
        </div>

        <div class="duo-word-bank">
          ${MAP_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-m0c="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-m0s]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(btn.dataset.m0s);
        audio.tap();
        local.feedback = null;
        if (slots[idx]) slots[idx] = null;
        local.s0Focus = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-m0c]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.feedback = null;
        const cid = btn.dataset.m0c;
        let targetIdx = local.s0Focus;
        if (targetIdx < 0 || slots[targetIdx]) targetIdx = slots.findIndex((s) => !s);
        if (targetIdx >= 0) {
          slots[targetIdx] = cid;
          const nextEmpty = slots.findIndex((s) => !s);
          local.s0Focus = nextEmpty >= 0 ? nextEmpty : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    const doCheck = () => {
      if (!allFilled) return;
      const ok = slots.every((cid, idx) => cid === MAP_ANS[idx]);
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '🦉 雅典娜赞叹：全单元知识版图清晰无比！',
          msg: '带着这张总图谱，一起去解锁地图导航、快递分拣、红绿灯和 3D 游戏背后的真实几何吧！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错啦，点红框可以撤回重放',
          msg: '顺序是：不重不漏 → 直角三角形 → 梯形 → 正方形。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 巩固应用 1 · 雅典娜三色彩铅叠圈（100% 还原课本 p.24 第 1 题）
     ======================================================================== */
  function renderMiniPencilSVG(bodyColor, darkColor) {
    return `
      <svg viewBox="0 0 18 18" width="14" height="14" aria-hidden="true" style="display:block;">
        <g transform="rotate(42 9 9)">
          <!-- Eraser cap -->
          <rect x="6.5" y="1.4" width="5" height="2.4" rx="1" fill="#F2D7A8" stroke="${darkColor}" stroke-width="0.7"/>
          <!-- Colored pencil barrel -->
          <rect x="6.5" y="3.8" width="5" height="8.6" fill="${bodyColor}" stroke="${darkColor}" stroke-width="0.7"/>
          <line x1="8.3" y1="4.2" x2="8.3" y2="12" stroke="rgba(255,255,255,0.45)" stroke-width="0.9"/>
          <!-- Wood cone tip -->
          <polygon points="6.5,12.4 11.5,12.4 9,16.8" fill="#F6DFB7" stroke="${darkColor}" stroke-width="0.7" stroke-linejoin="round"/>
          <!-- Colored lead point -->
          <polygon points="8.1,15.1 9.9,15.1 9,16.8" fill="${bodyColor}"/>
        </g>
      </svg>
    `;
  }

  function renderStep1ThreeRings(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const layer = local.s1Layer; // 0=right(blue), 1=twoPar(gold), 2=quad(green), 3=pick max

    const layerGuides = [
      '第 1 步：点击所有有直角的图形。',
      '第 2 步：点击所有两组对边分别平行的图形。',
      '第 3 步：点击所有四边形。',
      '3 支彩笔都圈完啦！数一数每个图形被圈了几次：'
    ];
    const unfoldCls = local.s1UnfoldFinal ? 'is-unfolding' : '';

    const s1Cls = local.s1Blue.length ? 'is-done-blue' : (layer === 0 ? 'is-cur-blue' : '');
    const s2Cls = local.s1Gold.length ? 'is-done-gold' : (layer === 1 ? 'is-cur-gold' : '');
    const s3Cls = local.s1Green.length ? 'is-done-green' : (layer === 2 ? 'is-cur-green' : '');

    // Shared hidden SVG filter for grainy, organic colored-pencil hand-drawn strokes!
    const pencilFilterSvg = `
      <svg width="0" height="0" style="position:absolute;pointer-events:none;" aria-hidden="true">
        <defs>
          <filter id="u2CrayonGrain" x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.9" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
      </svg>
    `;

    mainEl.innerHTML = `
      ${pencilFilterSvg}
      <h1 class="duo-prompt-stem">雅典娜邀请你探索图形的秘密！按照不同的条件选择图形，每选中一次，图形上就会增加一个对应颜色的圆圈。看看哪些图形获得的圆圈最多吧！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${layer < 3 ? 'is-next-row' : ''}" style="gap:9px;">
          <!-- Flat Non-Button 3-Step Pen Stepper -->
          <div class="duo-pen-stepper" aria-label="三步画圈进度">
            <div class="duo-pen-step ${s1Cls}">${local.s1Blue.length ? '✓ ' : '① '}选有直角</div>
            <div class="duo-pen-step ${s2Cls}">${local.s1Gold.length ? '✓ ' : '② '}选两组平行</div>
            <div class="duo-pen-step ${s3Cls}">${local.s1Green.length ? '✓ ' : '③ '}选四边形</div>
          </div>

          <div style="width:100%;font-size:13.5px;font-weight:700;color:#1D2E46;line-height:1.45;">
            ${layerGuides[layer]}
          </div>

          <!-- Clean 3x2 Shape Cards: NO pre-drawn right-angle spoilers, grainy solid hand-drawn pencil loops, and mini colored-pencil icons! -->
          <div class="duo-geo-grid">
            ${STEP1_SHAPES.map((s) => {
              const sel = layer < 3 ? local.s1Pick.includes(s.id) : local.s1MaxPick.includes(s.id);
              const hasB = local.s1Blue.includes(s.id);
              const hasY = local.s1Gold.includes(s.id);
              const hasG = local.s1Green.includes(s.id);
              const ringCount = (hasB ? 1 : 0) + (hasY ? 1 : 0) + (hasG ? 1 : 0);

              let cls = '';
              if (locked && (s.id === 3 || s.id === 5)) cls = 'correct';
              else if (sel) cls = 'selected';

              return `
                <button class="duo-geo-card ${cls}" data-s1id="${s.id}" type="button" style="padding:10px 4px 7px;gap:3px;" ${locked ? 'disabled' : ''}>
                  <span class="duo-geo-num">${s.num}</span>
                  ${ringCount > 0 ? `
                    <span class="duo-pen-badges" aria-label="已用${ringCount}支彩笔圈出">
                      ${hasB ? renderMiniPencilSVG('#2466AD', '#143D6B') : ''}
                      ${hasY ? renderMiniPencilSVG('#D69324', '#86580E') : ''}
                      ${hasG ? renderMiniPencilSVG('#2B875A', '#175235') : ''}
                    </span>
                  ` : ''}
                  <svg viewBox="0 0 120 82" width="94" height="64" aria-hidden="true">
                    <!-- Textured grainy hand-drawn colored-pencil loops (ALL solid organic loops, slight overlap at end!) -->
                    <g filter="url(#u2CrayonGrain)" fill="none" stroke-linecap="round" stroke-linejoin="round">
                      ${hasG ? `<path d="M 62,6 C 95,4 116,18 115,41 C 114,65 92,77 59,76 C 24,75 5,62 6,39 C 7,17 29,6 68,8" stroke="#2B875A" stroke-width="2.6" stroke-opacity="0.92"/>` : ''}
                      ${hasY ? `<path d="M 55,11 C 87,10 109,22 108,42 C 107,61 87,72 58,71 C 28,70 12,59 13,40 C 14,21 33,10 62,13" stroke="#D49122" stroke-width="2.6" stroke-opacity="0.94"/>` : ''}
                      ${hasB ? `<path d="M 60,16 C 85,15 102,25 101,41 C 100,57 83,66 57,65 C 33,64 19,54 20,40 C 21,25 38,15 66,18" stroke="#2466AD" stroke-width="2.6" stroke-opacity="0.95"/>` : ''}
                    </g>
                    <!-- Clean polygon with NO pre-marked right angles so the child truly finds them! -->
                    <g transform="translate(26, 17) scale(0.68)">
                      <polygon points="${s.pts}" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2.8" stroke-linejoin="round"/>
                    </g>
                  </svg>
                  <span class="duo-geo-label" style="color:${ringCount === 3 && layer === 3 ? '#1C6442' : '#4E5E74'};">
                    ${layer === 3 ? `被圈 ${ringCount} 次` : (ringCount > 0 ? `已圈 ${ringCount} 次` : s.name)}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${layer === 3 ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-seg-row ${!locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:6px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">最后一步：哪 2 个图形被彩笔圈的次数最多？在上面点选它们！</span>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s1UnfoldFinal = false;

    mainEl.querySelectorAll('[data-s1id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = Number(btn.dataset.s1id);
        const arr = layer < 3 ? local.s1Pick : local.s1MaxPick;
        const i = arr.indexOf(id);
        if (i >= 0) arr.splice(i, 1);
        else arr.push(id);
        local.feedback = null;
        render();
      });
    });

    const curArr = layer < 3 ? local.s1Pick : local.s1MaxPick;
    const ready = curArr.length > 0;
    const doCheck = () => {
      if (!ready) return;
      if (layer === 0) {
        const exp = [3, 5];
        const ok = local.s1Pick.length === exp.length && exp.every((x) => local.s1Pick.includes(x));
        if (ok) {
          audio.correct();
          local.s1Blue = [...exp];
          local.s1Pick = [];
          local.s1Layer = 1;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(1, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再找找带 90° 直角符号的图形哦',
            msg: '只有③长方形和⑤正方形有直角，用蓝笔把它们圈起来吧！'
          };
        }
        render();
      } else if (layer === 1) {
        const exp = [3, 4, 5];
        const ok = local.s1Pick.length === exp.length && exp.every((x) => local.s1Pick.includes(x));
        if (ok) {
          audio.correct();
          local.s1Gold = [...exp];
          local.s1Pick = [];
          local.s1Layer = 2;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(1, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '别漏掉特殊的平行四边形哦',
            msg: '③长方形、④平行四边形和⑤正方形，都有两组对边分别平行！'
          };
        }
        render();
      } else if (layer === 2) {
        const exp = [1, 2, 3, 4, 5];
        const ok = local.s1Pick.length === exp.length && exp.every((x) => local.s1Pick.includes(x));
        if (ok) {
          audio.correct();
          local.s1Green = [...exp];
          local.s1Pick = [];
          local.s1Layer = 3;
          local.s1UnfoldFinal = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(1, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '数清边数：4 条边才是四边形',
            msg: '①～⑤都有 4 条边是四边形，⑥只有 3 条边是三角形，不要圈它哦！'
          };
        }
        render();
      } else {
        const exp = [3, 5];
        const ok = local.s1MaxPick.length === exp.length && exp.every((x) => local.s1MaxPick.includes(x));
        recordStepResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 一眼看透！长方形和正方形被圈了 3 次最多！',
            msg: '因为③长方形和⑤正方形同时满足「四边形 + 两组对边分别平行 + 有直角」三个特征，所以 3 支彩笔每次都能圈中它们！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '看看哪 2 个图形周围套满了蓝·金·绿 3 层彩笔圈',
            msg: '③长方形和⑤正方形都被圈了 3 次，点选它们两个吧！'
          };
        }
        render();
      }
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 快递智能分拣机 · 立体图形分类标准（课本 p.24 我的问题）
     ======================================================================== */
  function renderStep2ExpressSolids(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const unfoldCls = local.s2Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">快递中转站的智能传送带要给下面 4 件立体包裹分道：把容易滚动的包裹挑出来送进防滚槽！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card ${!local.s2Part1Done ? 'is-next-row' : ''}">
          <div class="duo-method-head">
            <span class="duo-method-title">第 1 步：点选所有容易滚动的立体包裹</span>
          </div>
          <div class="duo-geo-grid cols-2">
            ${STEP2_PARCELS.map((p) => {
              const sel = local.s2Sel.includes(p.id);
              const doneRight = local.s2Part1Done && p.curved;
              const cls = doneRight ? 'correct' : (sel ? 'selected' : '');
              return `
                <button class="duo-geo-card ${cls}" data-s2p="${p.id}" type="button" ${local.s2Part1Done ? 'disabled' : ''}>
                  <span class="duo-geo-num">${p.num}</span>
                  ${renderSolidSVG(p.kind)}
                  <span class="duo-geo-label">${p.name}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${local.s2Part1Done ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-seg-row ${!locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 2 步：分拣机其实是按照立体图形的什么几何标准分类的？</span>
                <div class="duo-trial-btns cols-2">
                  <button class="duo-seg-btn ${local.s2Std === 'curved' ? 'correct' : ''}" data-s2std="curved" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>表面有没有曲面</button>
                  <button class="duo-seg-btn ${local.s2Std === 'color' ? 'wrong' : ''}" data-s2std="color" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>包裹的颜色深浅</button>
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s2Unfold2 = false;

    mainEl.querySelectorAll('[data-s2p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.s2Part1Done) return;
        audio.tap();
        const id = Number(btn.dataset.s2p);
        const i = local.s2Sel.indexOf(id);
        if (i >= 0) local.s2Sel.splice(i, 1);
        else local.s2Sel.push(id);
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s2std]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s2std;
        local.s2Std = val;
        const ok = val === 'curved';
        recordStepResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 快递分拣机的几何秘密解开了！',
            msg: '圆柱和球表面有弯曲的「曲面」，在斜坡上容易滚落；正方体和长方体每个面都是平平的「平面」，放在传送带上稳稳当当！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '想想为什么球和圆筒会滚，方盒子不会滚',
            msg: '决定物体会不会滚动的，是它们的表面有没有弯曲的「曲面」哦！'
          };
        }
        render();
      });
    });

    const ready = !local.s2Part1Done && local.s2Sel.length > 0;
    const doCheck = () => {
      if (!ready) return;
      const exp = [2, 4];
      const ok = local.s2Sel.length === exp.length && exp.every((x) => local.s2Sel.includes(x));
      if (ok) {
        audio.correct();
        local.s2Part1Done = true;
        local.s2Unfold2 = true;
        local.feedback = null;
      } else {
        audio.gentleWrong();
        recordStepResult(2, false);
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想想哪两件放斜坡上会咕噜噜滚走',
          msg: '②圆柱保温筒和④篮球都有圆圆的曲面，容易滚动；方方正正的纸盒不会滚！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 4 (index 3): 三角形双名字 · 按角分与按边分各选 1 个（课本 p.25 题 2(1)）
     ======================================================================== */
  function renderStep3NavTriangles(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s3Picks;

    // First incomplete card gets the rounded breathing pulse guide
    const nextCardId = (!checked && !locked)
      ? STEP3_TRIS.find((t) => !p[`${t.id}a`] || !p[`${t.id}s`])?.id
      : null;

    const angleOpts = [
      { v: 'acute', t: '锐角' },
      { v: 'right', t: '直角' },
      { v: 'obtuse', t: '钝角' }
    ];
    const sideOpts = [
      { v: 'iso', t: '等腰' },
      { v: 'equil', t: '等边' },
      { v: 'scalene', t: '三边不等' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">同一个三角形可以有「按角」和「按边」两个名字！看图上的角和边长（单位：cm），给每个三角形在两排里各选 1 个名字：</h1>

      <div class="duo-stage" style="gap:10px;">
        ${STEP3_TRIS.map((t) => {
          const ka = `${t.id}a`;
          const ks = `${t.id}s`;
          const hasA = Boolean(p[ka]);
          const hasS = Boolean(p[ks]);
          const isCur = nextCardId === t.id;
          let statusTag = '两排各选 1 个';
          let tagCls = 'is-idle';
          if (hasA && hasS) {
            statusTag = '✓ 已选 2 个名字';
            tagCls = 'is-good';
          } else if (hasA && !hasS) {
            statusTag = '还差「按边」没选 ↓';
            tagCls = 'is-idle';
          } else if (!hasA && hasS) {
            statusTag = '还差「按角」没选 ↑';
            tagCls = 'is-idle';
          }

          return `
            <div class="duo-seg-row ${isCur ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <span style="font-size:13px;font-weight:800;color:#1D2E46;">${t.num} 号三角形</span>
                <span class="duo-stab-tag ${tagCls}" style="font-size:11px;">${statusTag}</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <svg viewBox="0 0 100 76" width="74" height="56" style="flex-shrink:0;background:#FAF6EC;border:1px solid #E2D6BE;border-radius:10px;" aria-hidden="true">
                  <polygon points="${t.pts}" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2.2" stroke-linejoin="round"/>
                  ${t.rightMark ? `<polyline points="${t.rightMark}" fill="none" stroke="#C48B28" stroke-width="1.9"/>` : ''}
                  ${t.obtuseArc ? `<path d="${t.obtuseArc}" fill="none" stroke="#C75645" stroke-width="2.1"/>` : ''}
                  ${t.sideLabels.map((lb) => `<text x="${lb.x}" y="${lb.y}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E3F6B">${lb.v}</text>`).join('')}
                </svg>
                <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;">
                  <div style="display:flex;align-items:center;gap:5px;">
                    <span style="flex-shrink:0;font-size:11px;font-weight:800;padding:3px 5px;border-radius:6px;background:${isCur && !hasA ? '#1E5D9B' : '#EFE7D6'};color:${isCur && !hasA ? '#FFFFFF' : '#6A5B42'};">按角</span>
                    <div class="duo-trial-btns cols-3" style="gap:4px;">
                      ${angleOpts.map((o) => {
                        let cls = '';
                        if (checked) {
                          if (p[ka] === o.v) cls = o.v === t.ansAngle ? 'correct' : 'wrong';
                        } else if (p[ka] === o.v) cls = 'selected';
                        return `<button class="duo-seg-btn ${cls}" data-s3k="${ka}" data-s3v="${o.v}" type="button" style="min-height:31px;padding:4px 3px;font-size:clamp(10.5px,3.1vw,12px);white-space:nowrap;" ${locked ? 'disabled' : ''}>${o.t}</button>`;
                      }).join('')}
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;">
                    <span style="flex-shrink:0;font-size:11px;font-weight:800;padding:3px 5px;border-radius:6px;background:${isCur && hasA && !hasS ? '#1E5D9B' : '#EFE7D6'};color:${isCur && hasA && !hasS ? '#FFFFFF' : '#6A5B42'};">按边</span>
                    <div class="duo-trial-btns cols-3" style="gap:4px;">
                      ${sideOpts.map((o) => {
                        let cls = '';
                        if (checked) {
                          if (p[ks] === o.v) cls = o.v === t.ansSide ? 'correct' : 'wrong';
                        } else if (p[ks] === o.v) cls = 'selected';
                        return `<button class="duo-seg-btn ${cls}" data-s3k="${ks}" data-s3v="${o.v}" type="button" style="min-height:31px;padding:4px 3px;font-size:clamp(10.5px,3.1vw,12px);white-space:nowrap;" ${locked ? 'disabled' : ''}>${o.t}</button>`;
                      }).join('')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s3k]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        p[b.dataset.s3k] = b.dataset.s3v;
        local.feedback = null;
        render();
      });
    });

    const allPicked = STEP3_TRIS.every((t) => Boolean(p[`${t.id}a`] && p[`${t.id}s`]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = STEP3_TRIS.every((t) => p[`${t.id}a`] === t.ansAngle && p[`${t.id}s`] === t.ansSide);
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 3 个三角形的双重名字全对啦！',
          msg: '①(3,4,5) 是直角+三边不等；②(6,6,6) 是锐角+等边（也是特殊等腰）；③(5,5,8) 是钝角+等腰！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '标红的标签再对照数字检查一下哦',
          msg: '按角看最大角（┐ 是直角，红弧是钝角）；按边看数字（3、4、5 全不等；6、6、6 三边等；5、5、8 两边等）！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 外卖骑手商圈网格 · 实景派单地图 + 互动小骑手（课本 p.25 题 2(2)）
     ======================================================================== */
  function renderStep4DeliveryZones(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const phase = local.s4Phase; // 0: pick parallelograms, 1: pick trapezoids on SAME city grid map

    const zoneLayout = [
      { id: 1, x: 10, y: 10, cx: 58 },
      { id: 2, x: 117, y: 10, cx: 165 },
      { id: 3, x: 224, y: 10, cx: 272 },
      { id: 4, x: 10, y: 140, cx: 58 },
      { id: 5, x: 117, y: 140, cx: 165 },
      { id: 6, x: 224, y: 140, cx: 272 }
    ];

    // Tiny subtle dot-grid background inside each delivery block (like textbook p.25 dot grid!)
    const miniDots = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        miniDots.push(`<circle cx="${20 + c * 18}" cy="${22 + r * 16}" r="1.1" fill="#C9BCA3"/>`);
      }
    }
    const miniDotStr = miniDots.join('');

    const curRiderX = local.s4RiderX;
    const prevRiderX = local.s4PrevRiderX != null ? local.s4PrevRiderX : curRiderX;
    const riderDir = local.s4RiderDir || 1;
    local.s4PrevRiderX = curRiderX;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">外卖平台把城市划成 6 块配送网格，点选对应形状的商圈，派小骑手出发接单吧！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${!locked ? 'is-next-row' : ''}" style="gap:8px;">
          <div style="width:100%;font-size:13.5px;font-weight:800;color:#1D2E46;line-height:1.45;">
            ${phase === 0
              ? '第 1 步：点选所有「平行四边形」网格派单（别漏掉特殊成员！）'
              : '第 2 步：②④⑥已派单！在剩下的 ①③⑤ 中点选所有「梯形」网格'}
          </div>

          <!-- Stylized City Delivery Grid Map + Cute Moving Scooter Rider -->
          <svg class="duo-svg-board" viewBox="0 0 330 232" aria-label="外卖商圈网格地图与小骑手">
            <!-- City map backdrop -->
            <rect x="2" y="2" width="326" height="228" rx="14" fill="#EFE9DA" stroke="#D8CBB0" stroke-width="1.4"/>
            <!-- Vertical connector streets -->
            <rect x="108" y="4" width="7" height="224" fill="#FFFFFF"/>
            <rect x="215" y="4" width="7" height="224" fill="#FFFFFF"/>
            <!-- Main horizontal Delivery Avenue (generous 40px lane for the scooter rider!) -->
            <rect x="4" y="96" width="322" height="40" fill="#FFFFFF"/>
            <line x1="6" y1="96" x2="324" y2="96" stroke="#DDD1B8" stroke-width="1.2"/>
            <line x1="6" y1="136" x2="324" y2="136" stroke="#DDD1B8" stroke-width="1.2"/>
            <line x1="12" y1="116" x2="318" y2="116" stroke="#D5C6A7" stroke-width="1.4" stroke-dasharray="7 6"/>
            <!-- Subtle street label on far left & right -->
            <text x="26" y="108" font-size="7.5" font-weight="800" fill="#B2A388">外卖干道</text>
            <text x="274" y="108" font-size="7.5" font-weight="800" fill="#B2A388">智慧派单</text>

            <!-- 6 Clickable Delivery Grid Blocks -->
            ${zoneLayout.map((zl) => {
              const z = STEP4_ZONES.find((it) => it.id === zl.id);
              const isParaLocked = local.s4ParaDone && z.kind === 'para';
              const isTrapDone = local.s4TrapDone && z.kind === 'trap';
              const sel = phase === 0 ? local.s4SelPara.includes(z.id) : local.s4SelTrap.includes(z.id);
              const done = isParaLocked || isTrapDone;

              const fillBg = done ? '#E5F5EC' : (sel ? '#DCECFB' : '#FFFDF8');
              const strokeCol = done ? '#2A7D56' : (sel ? '#1E5D9B' : '#D9CCB3');
              const strokeW = done || sel ? 2.2 : 1.2;

              return `
                <g class="duo-svg-hit" data-s4z="${z.id}" transform="translate(${zl.x}, ${zl.y})">
                  <rect x="0" y="0" width="96" height="82" rx="11" fill="${fillBg}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
                  ${miniDotStr}
                  <text x="9" y="16" font-size="10.5" font-weight="800" fill="#7D6C52">${z.num}</text>
                  ${done ? `<text x="86" y="16" text-anchor="end" font-size="9.5" font-weight="800" fill="#2A7D56">✓ 已派单</text>` : ''}
                  <g transform="translate(15, 11) scale(0.66)">
                    <polygon points="${z.pts}" fill="${done ? 'rgba(42,125,86,0.18)' : '#EAF2FB'}" stroke="#1E3F6B" stroke-width="2.9" stroke-linejoin="round"/>
                    ${z.rightMark ? `<polyline points="${z.rightMark}" fill="none" stroke="#C48B28" stroke-width="2.5"/>` : ''}
                  </g>
                  ${(done || (locked && z.kind === 'other')) ? `
                    <text x="48" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="${done ? '#1C6442' : '#7D6C52'}">${z.name}</text>
                  ` : ''}
                </g>
              `;
            }).join('')}

            <!-- Cute Animated Delivery Scooter Rider cruising on the central avenue! -->
            <g id="s4-rider" class="duo-rider-group" style="transform:translate(${prevRiderX}px, 118px);">
              <g class="duo-rider-bob">
                <g transform="scale(${riderDir}, 1)">
                  <!-- Soft ground shadow -->
                  <ellipse cx="0" cy="11" rx="17" ry="3.2" fill="rgba(26,43,69,0.16)"/>
                  <!-- Speed wind trails behind scooter -->
                  <line x1="-25" y1="-2" x2="-19" y2="-2" stroke="#89B4DE" stroke-width="1.5" stroke-linecap="round"/>
                  <line x1="-28" y1="3" x2="-20" y2="3" stroke="#C8A25A" stroke-width="1.4" stroke-linecap="round"/>
                  <!-- Rear & Front Wheels -->
                  <circle cx="-10" cy="7.5" r="4.5" fill="#1D2E46"/>
                  <circle cx="-10" cy="7.5" r="1.8" fill="#E8DFCE"/>
                  <circle cx="11" cy="7.5" r="4.5" fill="#1D2E46"/>
                  <circle cx="11" cy="7.5" r="1.8" fill="#E8DFCE"/>
                  <!-- Scooter Body Frame (Aegean Blue) -->
                  <path d="M-12,6 L-4,6 L4,6 L9,-4 L13,-4 L11,7" fill="none" stroke="#1E5D9B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M-13,4 Q-6,1 2,5 L10,5" fill="#2A6FB0"/>
                  <!-- Front Headlight glow -->
                  <circle cx="13.5" cy="-3" r="2.2" fill="#FFE082"/>
                  <!-- Golden Insulated Delivery Box on rear rack! -->
                  <rect x="-17" y="-9.5" width="12" height="11" rx="2.4" fill="#DFA236" stroke="#8C5E14" stroke-width="1.1"/>
                  <line x1="-17" y1="-5" x2="-5" y2="-5" stroke="#FFF4CE" stroke-width="1.2"/>
                  <!-- Rider Torso (Aegean Blue Jacket) & Arms holding handlebars -->
                  <path d="M-2,2 L1,-7 L6,-6 L4,3 Z" fill="#1A4575"/>
                  <line x1="3" y1="-5" x2="10" y2="-5" stroke="#1A4575" stroke-width="2.2" stroke-linecap="round"/>
                  <!-- Rider Head + Warm Golden Helmet + Visor -->
                  <circle cx="3" cy="-12.5" r="4.6" fill="#FFE0C2"/>
                  <path d="M-1.8,-13 A5,5 0 0 1 8,-13 Z" fill="#E0A132" stroke="#8C5E14" stroke-width="0.9"/>
                  <line x1="5.5" y1="-13" x2="9.2" y2="-13" stroke="#1D2E46" stroke-width="1.4" stroke-linecap="round"/>
                </g>
              </g>
            </g>
          </svg>
        </div>
      </div>
    `;

    // Trigger silky scooter dispatch glide across the avenue right after DOM paints!
    if (prevRiderX !== curRiderX) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const rEl = mainEl.querySelector('#s4-rider');
          if (rEl) rEl.style.transform = `translate(${curRiderX}px, 118px)`;
        });
      });
    }

    mainEl.querySelectorAll('[data-s4z]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const id = Number(btn.dataset.s4z);
        if (local.s4ParaDone && STEP4_ZONES.find((z) => z.id === id)?.kind === 'para') return;
        audio.tap();
        const arr = phase === 0 ? local.s4SelPara : local.s4SelTrap;
        const i = arr.indexOf(id);
        if (i >= 0) arr.splice(i, 1);
        else arr.push(id);
        local.feedback = null;
        render();
      });
    });

    const curArr = phase === 0 ? local.s4SelPara : local.s4SelTrap;
    const ready = curArr.length > 0;
    const doCheck = () => {
      if (!ready) return;
      if (phase === 0) {
        const exp = [2, 4, 6];
        const ok = local.s4SelPara.length === exp.length && exp.every((x) => local.s4SelPara.includes(x));
        if (ok) {
          audio.correct();
          local.s4ParaDone = true;
          local.s4Phase = 1;
          // Dispatch rider smoothly from left to right across ④→②→⑥!
          local.s4PrevRiderX = local.s4RiderX;
          local.s4RiderDir = 1;
          local.s4RiderX = 282;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(4, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再核对一下哪 3 块有两组对边平行',
            msg: '②和④是斜的平行四边形，⑥正方形也是特殊的平行四边形哦！'
          };
        }
        render();
      } else {
        const exp = [1, 5];
        const ok = local.s4SelTrap.length === exp.length && exp.every((x) => local.s4SelTrap.includes(x));
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.s4TrapDone = true;
          // Turn around and dispatch rider smoothly across ⑤→①!
          local.s4PrevRiderX = local.s4RiderX;
          local.s4RiderDir = -1;
          local.s4RiderX = 58;
          local.feedback = {
            ok: true,
            head: '✦ 派单成功，小骑手全速送达！',
            msg: '①是竖放的直角梯形（左右边平行），⑤是等腰梯形（上下边平行）；③四条边互不平行，是一般四边形！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '注意①是竖着放的梯形哦！',
            msg: '①左右两条竖边平行，⑤上下两条横边平行，它们都只有一组对边平行！'
          };
        }
        render();
      }
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 屋顶菜园竹篱笆 & 折叠手机支架（课本 p.25 题 3 + 生活实用对比）
     ======================================================================== */
  function renderStep5FenceAndStand(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const unfoldCls = local.s5Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">生活中的一「稳」一「活」：爷爷搭菜园防风竹篱笆，妈妈挑折叠手机支架，帮他们各选出背后的几何智慧：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card ${local.s5Fence !== 'tri' ? 'is-next-row' : ''}">
          <div class="duo-method-head">
            <span class="duo-method-title">第 1 步：哪种菜园竹篱笆不容易被大风吹歪变形？</span>
          </div>
          <div class="duo-geo-grid cols-2">
            <button class="duo-geo-card ${local.s5Fence === 'tri' ? 'correct' : ''}" data-s5f="tri" type="button" ${local.s5Fence === 'tri' ? 'disabled' : ''}>
              <svg viewBox="0 0 116 74" width="106" height="66" aria-hidden="true">
                <rect x="10" y="60" width="96" height="8" rx="4" fill="#A6824C"/>
                <g stroke="#5D8C3E" stroke-width="3.6" stroke-linecap="round">
                  <line x1="12" y1="22" x2="104" y2="22"/>
                  <line x1="12" y1="46" x2="104" y2="46"/>
                  <line x1="18" y1="60" x2="42" y2="12"/>
                  <line x1="50" y1="60" x2="26" y2="12"/>
                  <line x1="66" y1="60" x2="90" y2="12"/>
                  <line x1="98" y1="60" x2="74" y2="12"/>
                </g>
              </svg>
              <span class="duo-geo-label">A. 斜杆交叉竹篱笆</span>
            </button>

            <button class="duo-geo-card ${local.s5Fence === 'grid' ? 'wrong' : ''}" data-s5f="grid" type="button" ${local.s5Fence === 'tri' ? 'disabled' : ''}>
              <svg viewBox="0 0 116 74" width="106" height="66" aria-hidden="true">
                <rect x="10" y="60" width="96" height="8" rx="4" fill="#A6824C"/>
                <g stroke="#5D8C3E" stroke-width="3.6" stroke-linecap="round">
                  <line x1="14" y1="22" x2="102" y2="22"/>
                  <line x1="14" y1="44" x2="102" y2="44"/>
                  <line x1="26" y1="12" x2="26" y2="60"/>
                  <line x1="48" y1="12" x2="48" y2="60"/>
                  <line x1="70" y1="12" x2="70" y2="60"/>
                  <line x1="92" y1="12" x2="92" y2="60"/>
                </g>
              </svg>
              <span class="duo-geo-label">B. 横竖方格竹篱笆</span>
            </button>
          </div>
        </div>

        ${local.s5Fence === 'tri' ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-seg-row ${!locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 2 步：反过来，能一秒压扁放进包里的「桌面折叠手机支架」用平行四边形结构，利用的是它的：</span>
                <div class="duo-trial-btns cols-2">
                  <button class="duo-seg-btn ${local.s5Stand === 'flex' ? 'correct' : ''}" data-s5s="flex" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>容易变形(不稳定性)</button>
                  <button class="duo-seg-btn ${local.s5Stand === 'rigid' ? 'wrong' : ''}" data-s5s="rigid" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>怎么压都不变形</button>
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s5Unfold2 = false;

    mainEl.querySelectorAll('[data-s5f]').forEach((b) => {
      b.addEventListener('click', () => {
        if (local.s5Fence === 'tri') return;
        const val = b.dataset.s5f;
        local.s5Fence = val;
        if (val === 'tri') {
          audio.correct();
          local.s5Unfold2 = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(5, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '横竖方格是四边形，一刮风容易歪斜哦',
            msg: 'A 方案的斜竹竿围出了许多稳固的三角形，利用三角形的稳定性才不容易变形！'
          };
        }
        render();
      });
    });

    mainEl.querySelectorAll('[data-s5s]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        const val = b.dataset.s5s;
        local.s5Stand = val;
        const ok = val === 'flex';
        recordStepResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 一稳一活，全看透了！',
            msg: '需要结实抗风就用三角形（稳定性），需要折叠收纳就用平行四边形（不稳定性），数学藏在生活每个角落！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '想一想：支架怎么才能折叠压扁呢？',
            msg: '正因为平行四边形容易变形（不稳定性），支架才能一按就折叠变扁！'
          };
        }
        render();
      });
    });

    renderFooter(footerEl, { ready: false });
  }

  /* ========================================================================
     STEP 7 (index 6): 扫地机器人回充路径 · 点子图画等腰三角形（课本 p.25 题 4）
     ======================================================================== */
  function renderStep6DrawIso(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const pts = local.s6Pts;
    const cols = 7;
    const rows = 5;
    const ox = 28;
    const oy = 24;
    const dx = 44;
    const dy = 34;

    const info = pts.length === 3 ? analyzeIsoTriOnGrid(pts) : null;
    let polyMarkup = '';
    if (pts.length === 3 && info && info.valid) {
      const pStr = pts.map((p) => `${ox + p.c * dx},${oy + p.r * dy}`).join(' ');
      polyMarkup += `<polygon points="${pStr}" fill="${info.isIso ? 'rgba(42,125,86,0.15)' : 'rgba(30,93,155,0.12)'}" stroke="${info.isIso ? '#2A7D56' : '#1E5D9B'}" stroke-width="2.5" stroke-linejoin="round"/>`;
      if (info.isIso && info.legs) {
        // Highlight the two equal legs in warm bronze-gold!
        info.legs.forEach(([p1, p2]) => {
          polyMarkup += `<line x1="${ox + p1.c * dx}" y1="${oy + p1.r * dy}" x2="${ox + p2.c * dx}" y2="${oy + p2.r * dy}" stroke="#C48B28" stroke-width="3.6" stroke-linecap="round"/>`;
        });
      }
    } else if (pts.length === 2) {
      polyMarkup += `<line x1="${ox + pts[0].c * dx}" y1="${oy + pts[0].r * dy}" x2="${ox + pts[1].c * dx}" y2="${oy + pts[1].r * dy}" stroke="#1E5D9B" stroke-width="2.4" stroke-dasharray="4 3"/>`;
    }

    let dots = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ox + c * dx;
        const cy = oy + r * dy;
        const picked = pts.some((p) => p.r === r && p.c === c);
        dots += `
          <g class="duo-svg-hit" data-iso="${c},${r}">
            <circle cx="${cx}" cy="${cy}" r="14" fill="transparent"/>
            <circle cx="${cx}" cy="${cy}" r="${picked ? 6.5 : 3.2}" fill="${picked ? (locked ? '#2A7D56' : '#1E5D9B') : '#8A7B62'}" stroke="${picked ? '#FFFDF7' : 'none'}" stroke-width="2"/>
          </g>
        `;
      }
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">扫地机器人要从左右对称的两点折返回充电座！请在点子图上点选 3 个格点，画出一个「等腰三角形」：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${!locked ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span class="duo-geo-label">已选顶点：<strong>${pts.length}/3</strong>${info && info.valid && info.isIso ? ' · 金边等长 ✓' : ''}</span>
            <button class="duo-board-reset" id="btn-s6-clear" type="button" ${locked ? 'disabled' : ''}>清除重画</button>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 320 184" aria-label="等腰三角形点子图">
            <rect x="6" y="6" width="308" height="172" rx="12" fill="#FAF6EC" stroke="#E2D6BE" stroke-width="1.2"/>
            ${polyMarkup}
            ${dots}
          </svg>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-iso]').forEach((g) => {
      g.addEventListener('click', () => {
        if (locked) return;
        const [c, r] = g.dataset.iso.split(',').map(Number);
        const idx = pts.findIndex((p) => p.c === c && p.r === r);
        if (idx >= 0) {
          audio.tap();
          pts.splice(idx, 1);
        } else if (pts.length < 3) {
          audio.tap();
          pts.push({ c, r });
        }
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-s6-clear')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s6Pts = [];
      local.feedback = null;
      render();
    });

    const ready = pts.length === 3;
    const doCheck = () => {
      if (!ready) return;
      const ok = Boolean(info && info.valid && info.isIso);
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 完美等腰三角形！充电路径左右对称！',
          msg: '画等腰三角形最稳的巧招：先定一个顶点，再往左右对称数相同格数点另外两个点（或者直角两边格数相同），两条腰一定一样长！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: info && !info.valid ? '这 3 个点在一条直线上，围不成三角形哦' : '三条边还不一样长哦',
          msg: '试试这样画：先点一个顶端的点，再往下 2 格分别向左 2 格、向右 2 格点另外两个点，左右两条腰立刻相等！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 雅典娜推理 · 智能红绿灯路口感应线圈三连猜（课本 p.25 题 5）
     ======================================================================== */
  function renderStep7TrafficRiddles(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s7Picks;

    const riddles = [
      {
        key: 'r1',
        q: '① 线圈 A：没有钝角的三角形，可能是什么三角形？',
        ans: 'ar',
        opts: [
          { v: 'a', t: '只能是锐角三角形' },
          { v: 'ar', t: '锐角或直角三角形' }
        ]
      },
      {
        key: 'r2',
        q: '② 线圈 B：有直角、且两组对边分别平行的四边形是？',
        ans: 'rs',
        opts: [
          { v: 'rs', t: '长方形或正方形' },
          { v: 'tr', t: '直角梯形' }
        ]
      },
      {
        key: 'r3',
        q: '③ 线圈 C：有直角、且只有一组对边平行的四边形是？',
        ans: 'rt',
        opts: [
          { v: 'pa', t: '长方形' },
          { v: 'rt', t: '直角梯形' }
        ]
      }
    ];
    const nextKey = (!checked && !locked) ? riddles.find((r) => !p[r.key])?.key : null;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">智能红绿灯马路底下埋着 3 种感应线圈，系统只传回了 3 条几何线索，帮雅典娜推理它们的真实身份：</h1>

      <div class="duo-stage" style="gap:10px;">
        ${riddles.map((r) => `
          <div class="duo-seg-row ${nextKey === r.key ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
            <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">${r.q}</span>
            <div class="duo-trial-btns cols-2">
              ${r.opts.map((o) => {
                let cls = '';
                if (checked) {
                  if (p[r.key] === o.v) cls = o.v === r.ans ? 'correct' : 'wrong';
                } else if (p[r.key] === o.v) cls = 'selected';
                return `<button class="duo-seg-btn ${cls}" data-s7k="${r.key}" data-s7v="${o.v}" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>${o.t}</button>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s7k]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        p[b.dataset.s7k] = b.dataset.s7v;
        local.feedback = null;
        render();
      });
    });

    const allPicked = riddles.every((r) => Boolean(p[r.key]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = riddles.every((r) => p[r.key] === r.ans);
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '🦉 雅典娜击掌！推理三连猜一字不差！',
          msg: '最容易漏掉的是第①题：三角形按角分有 3 种，排除钝角后，还剩「锐角」和「直角」两种可能哦！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下标红的那条线索哦',
          msg: '记住：①没有钝角可能是锐角或直角；②有直角+两组平行=长方形或正方形；③有直角+只有一组平行=直角梯形！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 9 (index 8): ★★★ 雅典娜终极试炼 · 3D 游戏引擎拆解术 & 智慧棱镜数图
     ======================================================================== */
  function renderStep8AthenaTrial(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const unfoldCls = local.s8Unfold2 ? 'is-unfolding' : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">雅典娜终极试炼：所有 3D 游戏的画面，显卡都要先拆成最基础的三角形来渲染！完成两道空间挑战即可点亮整座圣殿：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card ${local.s8TriCountAns !== '3' ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span class="duo-geo-label">挑战 1：把游戏里的<strong>五边形盾牌</strong>，从同一个顶点画线拆成三角形</span>
            <button class="duo-board-reset" id="btn-s8-split" type="button">${local.s8CutDone ? '↺ 收起辅助线' : '✦ 一键连线拆解'}</button>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 280 124" aria-label="五边形拆解为三个三角形">
            ${local.s8CutDone ? `
              <polygon points="140,14 68,54 96,112" fill="rgba(30,93,155,0.16)"/>
              <polygon points="140,14 96,112 184,112" fill="rgba(196,139,40,0.20)"/>
              <polygon points="140,14 184,112 212,54" fill="rgba(42,125,86,0.16)"/>
              <line x1="140" y1="14" x2="96" y2="112" stroke="#C48B28" stroke-width="2.4" stroke-dasharray="5 3"/>
              <line x1="140" y1="14" x2="184" y2="112" stroke="#C48B28" stroke-width="2.4" stroke-dasharray="5 3"/>
              <text x="104" y="68" text-anchor="middle" font-size="13" font-weight="800" fill="#1B4E84">①</text>
              <text x="140" y="84" text-anchor="middle" font-size="13" font-weight="800" fill="#8D5B14">②</text>
              <text x="176" y="68" text-anchor="middle" font-size="13" font-weight="800" fill="#1C6442">③</text>
            ` : ''}
            <polygon points="140,14 212,54 184,112 96,112 68,54" fill="${local.s8CutDone ? 'none' : '#EEF5FC'}" stroke="#1E3F6B" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="140" cy="14" r="5" fill="#C48B28" stroke="#FFFDF7" stroke-width="2"/>
          </svg>
          <div class="duo-trial-btns cols-3" style="margin-top:2px;gap:6px;">
            ${['2', '3', '4'].map((n) => {
              const cls = local.s8TriCountAns === n ? (n === '3' ? 'correct' : 'wrong') : '';
              return `<button class="duo-seg-btn ${cls}" data-s8t="${n}" type="button" style="padding:6px 4px;font-size:clamp(11px,3.1vw,13px);" ${local.s8TriCountAns === '3' ? 'disabled' : ''}>最少 ${n} 个三角形</button>`;
            }).join('')}
          </div>
        </div>

        ${local.s8TriCountAns === '3' ? `
          <div class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-board-card ${!locked ? 'is-next-row' : ''}">
                <div class="duo-board-head">
                  <span class="duo-geo-label">挑战 2：数一数，雅典娜的「智慧棱镜」里一共藏着几个三角形？</span>
                  <button class="duo-board-reset" id="btn-s8-prism" type="button">${local.s8PrismHighlight ? '隐藏标号' : '标出小块'}</button>
                </div>
                <svg class="duo-svg-board" viewBox="0 0 280 128" aria-label="雅典娜智慧棱镜数三角形">
                  <!-- Big outer triangle (140,14) - (62,116) - (218,116) -->
                  <!-- Midpoints: L=(101,65), R=(179,65), B=(140,116) -->
                  <polygon points="140,14 62,116 218,116" fill="#EEF5FC" stroke="#1E3F6B" stroke-width="2.6" stroke-linejoin="round"/>
                  <polygon points="101,65 179,65 140,116" fill="rgba(196,139,40,0.16)" stroke="#1E3F6B" stroke-width="2.2" stroke-linejoin="round"/>
                  ${local.s8PrismHighlight || locked ? `
                    <text x="140" y="48" text-anchor="middle" font-size="13" font-weight="800" fill="#1B4E84">1</text>
                    <text x="102" y="101" text-anchor="middle" font-size="13" font-weight="800" fill="#1B4E84">2</text>
                    <text x="140" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="#8D5B14">3</text>
                    <text x="178" y="101" text-anchor="middle" font-size="13" font-weight="800" fill="#1B4E84">4</text>
                    <text x="234" y="68" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2A7D56">+ 最外大△</text>
                  ` : ''}
                </svg>
                <div class="duo-trial-btns cols-3" style="margin-top:2px;gap:6px;">
                  ${['4', '5', '6'].map((n) => {
                    const cls = local.s8PrismAns === n ? (n === '5' ? 'correct' : 'wrong') : '';
                    return `<button class="duo-seg-btn ${cls}" data-s8p="${n}" type="button" style="padding:6px 4px;font-size:clamp(11px,3.1vw,13px);" ${locked ? 'disabled' : ''}>共 ${n} 个三角形</button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    local.s8Unfold2 = false;

    mainEl.querySelector('#btn-s8-split')?.addEventListener('click', () => {
      audio.tap();
      local.s8CutDone = !local.s8CutDone;
      render();
    });

    mainEl.querySelector('#btn-s8-prism')?.addEventListener('click', () => {
      audio.tap();
      local.s8PrismHighlight = !local.s8PrismHighlight;
      render();
    });

    mainEl.querySelectorAll('[data-s8t]').forEach((b) => {
      b.addEventListener('click', () => {
        if (local.s8TriCountAns === '3') return;
        const val = b.dataset.s8t;
        local.s8TriCountAns = val;
        if (val === '3') {
          audio.correct();
          local.s8CutDone = true;
          local.s8Unfold2 = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(8, false);
          local.s8CutDone = true;
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '看图上①②③三块彩色区域哦！',
            msg: '从五边形的一个顶点画 2 条线，刚好拆成 3 个三角形（显卡就是这样把复杂多边形全拆成三角形计算的）！'
          };
        }
        render();
      });
    });

    mainEl.querySelectorAll('[data-s8p]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        const val = b.dataset.s8p;
        local.s8PrismAns = val;
        const ok = val === '5';
        recordStepResult(8, ok);
        local.challengeSolved = ok;
        if (ok) {
          audio.correct();
          local.s8PrismHighlight = true;
          local.feedback = {
            ok: true,
            head: '🦉 恭喜征服雅典娜几何圣殿！',
            msg: '4 个小三角形 + 最外圈拼成的 1 个大三角形 = 一共 5 个三角形！第二单元圆满收官！'
          };
        } else {
          audio.gentleWrong();
          local.s8PrismHighlight = true;
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '别忘了把最外圈那个大三角形也数进去哦！',
            msg: '里面有 4 个小三角形（1、2、3、4），合起来最外圈还是 1 个大三角形，4 + 1 = 5 个！'
          };
        }
        render();
      });
    });

    renderFooter(footerEl, {
      ready: false,
      skipLabel: '跳过终极试炼，直接点亮圣殿',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Athena Geometric Shield + Temple 02 Lit Celebration
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 40 : 30;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('athena_shield', 'u2l4')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">02 雅典娜几何圣殿 · 全单元通关点亮！</div>
          <h2 class="victory-title">太厉害了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《认识三角形和四边形》4 课全通，雅典娜为你点亮智慧圣殿并开启第三圣殿！</p>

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
            <button class="btn-gold btn-full-width" id="btn-v-home" type="button">返回奥林匹斯圣山 · 查看点亮神殿</button>
            <button class="icon-pill" id="btn-v-notes" type="button" style="height:40px;justify-content:center;width:100%;">📖 回看第二单元总笔记</button>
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
              <div class="duo-topbar-lesson">第4课 · 整理与复习</div>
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
      case 0: renderStep0GrandMap(mainEl, footerEl); break;
      case 1: renderStep1ThreeRings(mainEl, footerEl); break;
      case 2: renderStep2ExpressSolids(mainEl, footerEl); break;
      case 3: renderStep3NavTriangles(mainEl, footerEl); break;
      case 4: renderStep4DeliveryZones(mainEl, footerEl); break;
      case 5: renderStep5FenceAndStand(mainEl, footerEl); break;
      case 6: renderStep6DrawIso(mainEl, footerEl); break;
      case 7: renderStep7TrafficRiddles(mainEl, footerEl); break;
      case 8: renderStep8AthenaTrial(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  const session = createLessonSession({
    lessonId: 't02-l4',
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
