// 第二单元《认识三角形和四边形》（雅典娜几何圣殿）· 第 1 课《图形分类》
// 三步预习架构：① 学例题（维度分类 · 平面二次分类 · 线段围成底层定义 · 多视角分类）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材 p.16–17 及预习辅材 p.17–18

import { audio } from '../audio.js?v=105';
import { createLessonSession } from '../lesson-session.js?v=105';
import { keypad } from '../keypad.js?v=105';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=105';

const TOTAL_STEPS = 9;

const HL_2D = '<span class="kp-text-gold">平面图形</span>';
const HL_3D = '<span class="kp-text-gold">立体图形</span>';
const HL_LINE = '<span class="kp-text-gold">线段首尾相连</span>';
const HL_STD = '<span class="kp-text-gold">分类标准</span>';
const HL_TREE = '<span class="kp-text-gold">图形分类</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：按维度分 · ${HL_2D}与${HL_3D}`,
  `★ 知识点 2：平面图形再分类 · 曲线与线段、边数`,
  `★ 知识点 3：吃透定义 · 必须由${HL_LINE}围成`,
  `★ 知识点 3：多视角分类 · 换个${HL_STD}看图形`,
  `★ 理知识：整理${HL_TREE}家族知识树`,
  `★ 做练习 · ★☆☆ 看清标准，精准找出四边形`,
  `★ 做练习 · ★★☆ 动手造图形 · 点子图画三角形`,
  `★ 做练习 · ★★☆ 空间切分 · 画一条线段分图形`,
  `★ 做练习 · ★★★ 雅典娜几何空间挑战`
];

const SUMMARY_CHIPS = [
  { id: 'vertex', text: '端点' },
  { id: 'plane', text: '平面图形' },
  { id: 'curve', text: '曲线' },
  { id: 'solid', text: '立体图形' }
];
const SUMMARY_ANS = ['solid', 'plane', 'curve', 'vertex'];

// Crisp vector geometry renderer (consistent Aegean navy + warm bronze-gold)
function shapeSVG(kind, size = 64, highlightCurve = false) {
  const S = '#1A3A63';
  const C = highlightCurve ? '#C5841F' : S;
  const F2 = 'rgba(26, 58, 99, 0.06)';
  const F3Top = 'rgba(229, 206, 157, 0.34)';
  const F3Side = 'rgba(26, 58, 99, 0.10)';
  const D = 'stroke-dasharray="3 2.5" opacity="0.48"';

  const svgs = {
    tri: `<polygon points="14,50 32,14 54,50" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    para: `<polygon points="18,18 56,18 46,48 8,48" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    rect: `<rect x="10" y="20" width="44" height="26" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    sq: `<rect x="16" y="16" width="32" height="32" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    diamond: `<polygon points="32,12 52,32 32,52 12,32" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    trap: `<polygon points="20,16 44,16 54,48 10,48" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    irreg4: `<polygon points="14,22 46,14 54,44 18,52" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>`,
    circle: `<circle cx="32" cy="32" r="19" fill="${F2}" stroke="${C}" stroke-width="${highlightCurve ? 2.8 : 2.2}"/>`,

    // 3D Solids with subtle face shading & dashed hidden back-edges
    cube: `
      <polygon points="14,22 25,13 51,13 40,22" fill="${F3Top}"/>
      <polygon points="40,22 51,13 51,39 40,48" fill="${F3Side}"/>
      <rect x="14" y="22" width="26" height="26" fill="rgba(26,58,99,0.04)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
      <polyline points="14,22 25,13 51,13 51,39 40,48" fill="none" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="40" y1="22" x2="51" y2="13" stroke="${S}" stroke-width="2"/>
      <polyline points="25,13 25,39 51,39" fill="none" stroke="${S}" stroke-width="1.5" ${D}/>
      <line x1="14" y1="48" x2="25" y2="39" stroke="${S}" stroke-width="1.5" ${D}/>
    `,
    cuboid: `
      <polygon points="9,24 20,15 55,15 44,24" fill="${F3Top}"/>
      <polygon points="44,24 55,15 55,39 44,48" fill="${F3Side}"/>
      <rect x="9" y="24" width="35" height="24" fill="rgba(26,58,99,0.04)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
      <polyline points="9,24 20,15 55,15 55,39 44,48" fill="none" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="44" y1="24" x2="55" y2="15" stroke="${S}" stroke-width="2"/>
      <polyline points="20,15 20,39 55,39" fill="none" stroke="${S}" stroke-width="1.5" ${D}/>
      <line x1="9" y1="48" x2="20" y2="39" stroke="${S}" stroke-width="1.5" ${D}/>
    `,
    cyl: `
      <ellipse cx="32" cy="17" rx="15" ry="6" fill="${F3Top}" stroke="${C}" stroke-width="${highlightCurve ? 2.6 : 2}"/>
      <path d="M17,17 V47 A15,6 0 0,0 47,47 V17" fill="${F3Side}" stroke="${C}" stroke-width="${highlightCurve ? 2.6 : 2}"/>
      <path d="M17,47 A15,6 0 0,1 47,47" fill="none" stroke="${C}" stroke-width="1.5" ${D}/>
    `,
    sphere: `
      <circle cx="32" cy="32" r="19" fill="${F3Side}" stroke="${C}" stroke-width="${highlightCurve ? 2.8 : 2.1}"/>
      <ellipse cx="32" cy="32" rx="19" ry="7" fill="none" stroke="${C}" stroke-width="1.5" opacity="0.72"/>
      <ellipse cx="32" cy="32" rx="7.5" ry="19" fill="none" stroke="${C}" stroke-width="1.4" ${D}/>
    `,

    // Step 2 Counterexamples (to make "首尾相连的线段围成" unforgettable!)
    badGap: `
      <polyline points="14,48 32,14 48,43" fill="none" stroke="${S}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="14" y1="48" x2="36" y2="48" stroke="${S}" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="48" cy="43" r="2.6" fill="#C75645"/><circle cx="36" cy="48" r="2.6" fill="#C75645"/>
    `,
    badCurve: `
      <path d="M14,48 L32,14 Q52,30 50,48 Z" fill="${F2}" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M32,14 Q52,30 50,48" fill="none" stroke="#C5841F" stroke-width="2.8" stroke-linecap="round"/>
    `,
    badOverhang: `
      <line x1="10" y1="46" x2="56" y2="46" stroke="${S}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="16" y1="52" x2="35" y2="10" stroke="${S}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="29" y1="10" x2="50" y2="52" stroke="${S}" stroke-width="2.2" stroke-linecap="round"/>
    `
  };

  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${svgs[kind] || ''}</svg>`;
}

const STEP0_SHAPES = [
  { id: 's1', num: '①', kind: 'tri', name: '三角形', solid: false },
  { id: 's2', num: '②', kind: 'cube', name: '正方体', solid: true },
  { id: 's3', num: '③', kind: 'para', name: '平行四边形', solid: false },
  { id: 's4', num: '④', kind: 'cyl', name: '圆柱', solid: true },
  { id: 's5', num: '⑤', kind: 'circle', name: '圆', solid: false },
  { id: 's6', num: '⑥', kind: 'cuboid', name: '长方体', solid: true }
];

const STEP2_SHAPES = [
  { id: 'd1', num: '①', kind: 'tri', ok: true, why: '3 条线段首尾相连（三角形）' },
  { id: 'd2', num: '②', kind: 'badGap', ok: false, why: '右下角有缺口，端点没连上' },
  { id: 'd3', num: '③', kind: 'badCurve', ok: false, why: '右侧是弯的曲线，不是线段' },
  { id: 'd4', num: '④', kind: 'irreg4', ok: true, why: '4 条线段首尾相连（四边形）' },
  { id: 'd5', num: '⑤', kind: 'badOverhang', ok: false, why: '线段出头交叉，端点未正好相连' },
  { id: 'd6', num: '⑥', kind: 'trap', ok: true, why: '4 条线段首尾相连（四边形）' }
];

const STEP5_SHAPES = [
  { id: 'q1', num: '①', kind: 'rect', isQuad: true },
  { id: 'q2', num: '②', kind: 'circle', isQuad: false },
  { id: 'q3', num: '③', kind: 'para', isQuad: true },
  { id: 'q4', num: '④', kind: 'tri', isQuad: false },
  { id: 'q5', num: '⑤', kind: 'cyl', isQuad: false },
  { id: 'q6', num: '⑥', kind: 'diamond', isQuad: true },
  { id: 'q7', num: '⑦', kind: 'trap', isQuad: true },
  { id: 'q8', num: '⑧', kind: 'cube', isQuad: false }
];

export function mountUnit2Lesson1Fenlei(container, ctx) {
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

    // Step 0: Pick 3D solids from 6 shapes
    s0Picks: [],

    // Step 1: Two-stage classification tree for 5 plane shapes
    s1Rule1: null, // 'curve' | 'size'
    s1Rule2: null, // 'sides' | 'angle'
    s1UnfoldStep2: false,

    // Step 2: Pick true polygons (3 or 4 closed segments)
    s2Picks: [],

    // Step 3: Qisi's alternative classification (curved vs flat/straight)
    s3Pick: null, // 'A' | 'B' | 'C'

    // Step 4: 理知识 (4 word slots)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ Pick all quadrilaterals among 8 shapes
    s5Picks: [],

    // Step 6: ★★☆ Interactive Geoboard (draw triangle with 3 non-collinear dots)
    s6Pts: [], // [{c, r}, ...] max 3

    // Step 7: ★★☆ Interactive Shape-Cutting (2 boards: parallelogram & trapezoid)
    s7Para: [], // up to 2 vertex ids: 'TL','TR','BR','BL'
    s7Trap: [], // up to 2 point ids: 'TL','TM','TR','BR','BM','BL'

    // Step 8: ★★★ Athena Space Challenge (count triangles + cuboid faces)
    s8Vals: { tris: '', faces: '' },
    s8Active: null,
    s8HintOpen: false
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
    keypad.close();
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
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-head">
          <h3>📖 本课笔记 · 图形分类</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 按维度分：<span class="kp-text-gold-light">平面图形</span> vs <span class="kp-text-gold-light">立体图形</span></div>
            <div>• <strong>立体图形</strong>（占空间、有多个面）：正方体、长方体、圆柱、球。</div>
            <div>• <strong>平面图形</strong>（平贴在纸面上）：圆、三角形、平行四边形、长方形、正方形、梯形。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 平面图形再细分（底层逻辑）</div>
            <div>• 按边曲直分：<strong>曲线围成</strong>（圆） vs <strong>线段围成</strong>（三角形、四边形）。</div>
            <div>• 按边数分：<strong>3 条边</strong> → 三角形；<strong>4 条边</strong> → 四边形（含长方形、正方形、平行四边形、梯形）。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 3. 牢记“围成”的几何底线</div>
            <div>• 必须由<strong>直的线段</strong>组成，且线段的<strong>端点正好首尾相连</strong>（不能有缺口、不能有曲线、不能出头），三角形 3 个顶点不能在同一直线上！</div>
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
        lessonId: 't02-l1',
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
              <div class="duo-topbar-lesson">第1课 · 图形分类</div>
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
      case 0: renderStep0Dim2D3D(mainEl, footerEl); break;
      case 1: renderStep1PlaneTree(mainEl, footerEl); break;
      case 2: renderStep2ClosedDef(mainEl, footerEl); break;
      case 3: renderStep3QisiStandard(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5PickQuads(mainEl, footerEl); break;
      case 6: renderStep6Geoboard(mainEl, footerEl); break;
      case 7: renderStep7CutShapes(mainEl, footerEl); break;
      case 8: renderStep8Challenge(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  function renderFooter(footerEl, { ready, onCheck, skipLabel, onSkip }) {
    if (local.feedback) {
      const fb = local.feedback;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <div class="duo-fb-head">${fb.head}</div>
          <div class="duo-fb-msg">${fb.msg}</div>
          <button class="duo-cta-btn ${fb.ok ? 'is-ok' : 'is-retry'}" id="btn-duo-continue" type="button">
            ${fb.ok ? (local.step === TOTAL_STEPS - 1 ? '完成本课 ✦' : '继续') : (fb.canRetry ? '再试一次' : '继续')}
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

  function bindKeypadGroup(mainEl, footerEl, { attr, valsObj, activeKeyField, allFilledFn, doCheckFn }) {
    mainEl.querySelectorAll(`[${attr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        const key = btn.getAttribute(attr);
        local[activeKeyField] = key;
        local.feedback = null;
        render();
        const freshBtn = container.querySelector(`[${attr}="${key}"]`);
        keypad.open({
          value: valsObj[key],
          allowX: false,
          anchorEl: freshBtn,
          onChange: (val) => {
            valsObj[key] = val;
            const cur = container.querySelector(`[${attr}="${key}"]`);
            if (cur) {
              cur.textContent = val || '?';
              cur.classList.toggle('is-empty', !val);
            }
            renderFooter(footerEl, { ready: allFilledFn(), onCheck: doCheckFn });
          },
          onSubmit: () => {
            local[activeKeyField] = null;
            keypad.close();
            render();
          }
        });
      });
    });
  }

  /* ========================================================================
     STEP 1 (index 0): 知识点 1 · 平面图形 vs 立体图形（教材 p.16）
     ======================================================================== */
  function renderStep0Dim2D3D(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">观察下面 6 个图形，点选所有“能拿在手里、有厚度占空间”的立体图形。（可多选）</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-geo-grid">
          ${STEP0_SHAPES.map((s) => {
            const picked = local.s0Picks.includes(s.id);
            let cls = '';
            if (checked) {
              if (picked && s.solid) cls = 'correct';
              else if (picked && !s.solid) cls = 'wrong';
            } else if (picked) {
              cls = 'selected';
            }
            return `
              <button class="duo-geo-card ${cls}" data-s0="${s.id}" type="button" ${locked ? 'disabled' : ''}>
                <span class="duo-geo-num">${s.num}</span>
                ${shapeSVG(s.kind, 62)}
                <span class="duo-geo-label">${s.name}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="duo-geo-status">
          <span>已选立体图形：<strong class="num-font" style="color:#144A80;">${local.s0Picks.length}</strong> 个</span>
          <span style="color:#8A7A62;">其余 ${6 - local.s0Picks.length} 个为平面图形</span>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s0]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = btn.dataset.s0;
        const idx = local.s0Picks.indexOf(id);
        if (idx >= 0) local.s0Picks.splice(idx, 1);
        else local.s0Picks.push(id);
        local.feedback = null;
        render();
      });
    });

    const hasPick = local.s0Picks.length > 0;
    const doCheck = () => {
      if (!hasPick) return;
      const expected = STEP0_SHAPES.filter((s) => s.solid).map((s) => s.id).sort().join(',');
      const got = [...local.s0Picks].sort().join(',');
      const ok = got === expected;
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 空间维度一眼分清！',
          msg: '②正方体、④圆柱、⑥长方体有多个面、占空间，是立体图形；①三角形、③平行四边形、⑤圆平贴在纸面上，是平面图形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看哪些图形有“厚度”和虚线画出的背面棱哦',
          msg: '立体图形是 ②正方体、④圆柱、⑥长方体（共 3 个），其余 3 个都是平面图形！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: hasPick, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 2 · 平面图形二次细分树（教材 p.16 底部）
     ======================================================================== */
  function renderStep1PlaneTree(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const r1Ok = local.s1Rule1 === 'curve';
    const r2Ok = local.s1Rule2 === 'sides';
    const playUnfold = local.s1UnfoldStep2;
    if (local.s1UnfoldStep2) local.s1UnfoldStep2 = false;

    const btnCls = (cur, val, expected) => {
      if (cur !== val) return '';
      return val === expected ? 'correct' : 'wrong';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">雅典娜把 5 个平面图形做了两步细分，请选出每一步的分类标准，点亮分类知识树！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-tree-card">
          <div style="font-size:12px;font-weight:800;color:#8A7A62;text-align:center;">第 1 次分：把「圆」和另外 4 个图形分开</div>
          <div class="duo-tree-branches">
            <div class="duo-tree-node ${r1Ok ? 'is-lit' : ''}">
              <span class="duo-tree-tag">${r1Ok ? '由线段围成' : '？类'}</span>
              <div class="duo-tree-shapes">
                ${shapeSVG('tri', 34)}${shapeSVG('para', 34)}${shapeSVG('rect', 34)}${shapeSVG('sq', 34)}
              </div>
            </div>
            <div class="duo-tree-node ${r1Ok ? 'is-lit' : ''}">
              <span class="duo-tree-tag">${r1Ok ? '由曲线围成' : '？类'}</span>
              <div class="duo-tree-shapes">${shapeSVG('circle', 38, r1Ok)}</div>
            </div>
          </div>
        </div>

        <div class="duo-seg-row ${!r1Ok && !locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 1 步是按什么标准分的？</span>
          <div class="duo-trial-btns cols-3" style="grid-template-columns:1fr 1fr;">
            <button class="duo-seg-btn ${btnCls(local.s1Rule1, 'curve', 'curve')}" data-s1r1="curve" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>线段围成 vs 曲线围成</button>
            <button class="duo-seg-btn ${btnCls(local.s1Rule1, 'size', 'curve')}" data-s1r1="size" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>图形的面积大小</button>
          </div>
        </div>

        ${r1Ok ? `
          <div class="duo-accordion-reveal ${playUnfold ? 'is-unfolding' : ''}">
            <div class="duo-accordion-inner">
              <div class="duo-tree-card" style="margin-top:2px;">
                <div style="font-size:12px;font-weight:800;color:#8A7A62;text-align:center;">第 2 次分：把「线段围成」的 4 个图形继续分开</div>
                <div class="duo-tree-branches">
                  <div class="duo-tree-node ${r2Ok ? 'is-lit' : ''}">
                    <span class="duo-tree-tag">${r2Ok ? '3 条边 · 三角形' : '？类'}</span>
                    <div class="duo-tree-shapes">${shapeSVG('tri', 38)}</div>
                  </div>
                  <div class="duo-tree-node ${r2Ok ? 'is-lit' : ''}">
                    <span class="duo-tree-tag">${r2Ok ? '4 条边 · 四边形' : '？类'}</span>
                    <div class="duo-tree-shapes">${shapeSVG('para', 34)}${shapeSVG('rect', 34)}${shapeSVG('sq', 34)}</div>
                  </div>
                </div>
              </div>

              <div class="duo-seg-row ${!r2Ok && !locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 2 步是按什么标准继续分的？</span>
                <div class="duo-trial-btns cols-3" style="grid-template-columns:1fr 1fr;">
                  <button class="duo-seg-btn ${btnCls(local.s1Rule2, 'sides', 'sides')}" data-s1r2="sides" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>边的条数（3 条 vs 4 条）</button>
                  <button class="duo-seg-btn ${btnCls(local.s1Rule2, 'angle', 'sides')}" data-s1r2="angle" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>有没有直角</button>
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1r1]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s1r1;
        const wasOk = local.s1Rule1 === 'curve';
        local.s1Rule1 = val;
        local.feedback = null;
        if (val === 'curve') {
          if (!wasOk) local.s1UnfoldStep2 = true;
          audio.tap();
        } else {
          audio.gentleWrong();
        }
        render();
      });
    });

    mainEl.querySelectorAll('[data-s1r2]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s1r2;
        local.s1Rule2 = val;
        local.feedback = null;
        if (val === 'sides') audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    const ready = r1Ok && Boolean(local.s1Rule2);
    const doCheck = () => {
      if (!ready) return;
      const ok = r1Ok && r2Ok;
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 平面图形分类树点亮啦！',
          msg: '先按「曲直」把圆分开，再按「边数」分成三角形（3 条边）和四边形（4 条边：平行四边形、长方形、正方形）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看平行四边形有没有直角哦',
          msg: '平行四边形没有直角却和长方形、正方形分在一起，因为它们都有 4 条边！应选「边的条数」。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 3 · 吃透定义：什么是“线段首尾相连围成”？（教材 p.17）
     ======================================================================== */
  function renderStep2ClosedDef(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下面 6 个图形里，哪些才是真正的三角形或四边形？（可多选，仔细看边和端点！）</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-geo-grid">
          ${STEP2_SHAPES.map((s) => {
            const picked = local.s2Picks.includes(s.id);
            let cls = '';
            if (checked) {
              if (picked && s.ok) cls = 'correct';
              else if (picked && !s.ok) cls = 'wrong';
            } else if (picked) {
              cls = 'selected';
            }
            return `
              <button class="duo-geo-card ${cls}" data-s2="${s.id}" type="button" ${locked ? 'disabled' : ''}>
                <span class="duo-geo-num">${s.num}</span>
                ${shapeSVG(s.kind, 64)}
              </button>
            `;
          }).join('')}
        </div>

        <div class="duo-geo-status">
          <span>记住底线：直的线段 + 端点正好首尾相连</span>
          <span class="num-font">已选 ${local.s2Picks.length} 个</span>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s2]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = btn.dataset.s2;
        const idx = local.s2Picks.indexOf(id);
        if (idx >= 0) local.s2Picks.splice(idx, 1);
        else local.s2Picks.push(id);
        local.feedback = null;
        render();
      });
    });

    const hasPick = local.s2Picks.length > 0;
    const doCheck = () => {
      if (!hasPick) return;
      const expected = STEP2_SHAPES.filter((s) => s.ok).map((s) => s.id).sort().join(',');
      const got = [...local.s2Picks].sort().join(',');
      const ok = got === expected;
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 几何眼力满分！一个伪图形也没骗过你！',
          msg: '①④⑥都是线段首尾紧连围成的（歪斜的④也是真正的四边形！）；②有缺口、③有曲线、⑤线段出头，都不算！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再逐个检查有没有缺口、弯边或出头哦',
          msg: '②右下角没封口、③有弯边、⑤出头了；只有 ①（三角形）和 ④⑥（四边形）符合“线段端点正好相连”！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: hasPick, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 4 (index 3): 知识点 3 拓展 · 奇思的多视角分类（教材 p.17 练一练 1）
     ======================================================================== */
  function renderStep3QisiStandard(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = [
      { id: 'A', text: 'A. 按立体图形和平面图形分' },
      { id: 'B', text: 'B. 按有没有曲的面（或曲线）分' },
      { id: 'C', text: 'C. 按边的条数多少分' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">奇思把下面的图形分成了左右两组，你知道他是按什么标准分类的吗？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-tree-card">
          <div class="duo-tree-branches">
            <div class="duo-tree-node is-lit">
              <span class="duo-tree-tag">奇思的第 1 组</span>
              <div class="duo-tree-shapes">
                ${shapeSVG('cyl', 42, true)}${shapeSVG('sphere', 42, true)}${shapeSVG('circle', 40, true)}
              </div>
            </div>
            <div class="duo-tree-node">
              <span class="duo-tree-tag">奇思的第 2 组</span>
              <div class="duo-tree-shapes">
                ${shapeSVG('cube', 36)}${shapeSVG('cuboid', 36)}${shapeSVG('tri', 34)}${shapeSVG('para', 34)}${shapeSVG('sq', 32)}
              </div>
            </div>
          </div>
          <div class="duo-vdiv-note">提示：看看第 1 组三个图形共有的金色弯曲部分！</div>
        </div>

        <div class="duo-choice-stack">
          ${opts.map((opt) => {
            let cls = '';
            if (checked) {
              if (local.s3Pick === opt.id) cls = opt.id === 'B' ? 'correct' : 'wrong';
            } else if (local.s3Pick === opt.id) {
              cls = 'selected';
            }
            return `<button class="duo-choice-btn ${cls}" data-s3opt="${opt.id}" type="button" ${locked ? 'disabled' : ''}>${opt.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s3opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Pick = btn.dataset.s3opt;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s3Pick);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s3Pick === 'B';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 换个视角也难不倒你！',
          msg: '分类标准不唯一！奇思按“有没有曲面/曲线”分，同样清晰合理，只要每一层标准统一就行！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看第 1 组里既有立体的圆柱/球，又有平面的圆哦',
          msg: '它们唯一的共同点是都有“曲的面或曲线”，而第 2 组全是平的面和直的线段！应选 B。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（图形分类知识树）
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
      <h1 class="duo-prompt-stem">把图形分类的底层逻辑和定义补充完整</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>图形按维度分为占空间的${renderSlot(0)}和平贴纸面的${renderSlot(1)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>平面图形中，圆由${renderSlot(2)}围成；三角形和四边形由线段围成，且线段的${renderSlot(3)}必须正好相连。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>平行四边形、长方形、正方形、梯形都有 4 条边，都属于四边形。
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
          head: '✦ 几何底层逻辑整理完毕！',
          msg: '先分 2D/3D，再分曲直，再数边数，牢记“线段端点正好相连”！下面进入动手实战！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '顺序是：立体图形 → 平面图形 → 曲线 → 端点。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 精准找出所有四边形（辅材 p.18 第 1 题）
     ======================================================================== */
  function renderStep5PickQuads(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">仔细观察下面 8 个图形，点选出全部的“四边形”（注意区分立体图形和斜放的图形哦！）。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-geo-grid cols-4">
          ${STEP5_SHAPES.map((s) => {
            const picked = local.s5Picks.includes(s.id);
            let cls = '';
            if (checked) {
              if (picked && s.isQuad) cls = 'correct';
              else if (picked && !s.isQuad) cls = 'wrong';
            } else if (picked) {
              cls = 'selected';
            }
            return `
              <button class="duo-geo-card ${cls}" data-s5="${s.id}" type="button" style="padding:10px 4px 8px;" ${locked ? 'disabled' : ''}>
                <span class="duo-geo-num">${s.num}</span>
                ${shapeSVG(s.kind, 54)}
              </button>
            `;
          }).join('')}
        </div>
        <div class="duo-geo-status">
          <span>四边形：由 4 条线段首尾相连围成的平面图形</span>
          <span class="num-font">已选 ${local.s5Picks.length} 个</span>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s5]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = btn.dataset.s5;
        const idx = local.s5Picks.indexOf(id);
        if (idx >= 0) local.s5Picks.splice(idx, 1);
        else local.s5Picks.push(id);
        local.feedback = null;
        render();
      });
    });

    const hasPick = local.s5Picks.length > 0;
    const doCheck = () => {
      if (!hasPick) return;
      const expected = STEP5_SHAPES.filter((s) => s.isQuad).map((s) => s.id).sort().join(',');
      const got = [...local.s5Picks].sort().join(',');
      const ok = got === expected;
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 火眼金睛！4 个四边形全找齐！',
          msg: '①长方形、③平行四边形、⑥斜放的正方形/菱形、⑦梯形都是四边形；⑧是立体的正方体，不是平面四边形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下有没有漏选斜放的 ⑥ 或误选了立体 ⑧ 哦',
          msg: '全部四边形是 ①、③、⑥、⑦（共 4 个）。图形转个角度依然是四边形，而立体正方体 ⑧ 不是平面图形！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: hasPick, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★★☆ 互动点子图画三角形（教材 p.17 练一练 3）
     ======================================================================== */
  function renderStep6Geoboard(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const pts = local.s6Pts;
    const cols = 7;
    const rows = 5;
    const padX = 28;
    const padY = 22;
    const stepX = 44;
    const stepY = 36;
    const W = padX * 2 + (cols - 1) * stepX;
    const H = padY * 2 + (rows - 1) * stepY;

    const ptXY = (p) => ({ x: padX + p.c * stepX, y: padY + p.r * stepY });
    const coords = pts.map(ptXY);

    let isCollinear = false;
    let isValidTri = false;
    if (pts.length === 3) {
      const area2 = Math.abs(
        (pts[1].c - pts[0].c) * (pts[2].r - pts[0].r) -
        (pts[2].c - pts[0].c) * (pts[1].r - pts[0].r)
      );
      isCollinear = area2 === 0;
      isValidTri = area2 > 0;
    }

    let overlaySvg = '';
    if (coords.length === 2) {
      overlaySvg = `<line x1="${coords[0].x}" y1="${coords[0].y}" x2="${coords[1].x}" y2="${coords[1].y}" stroke="#1E5D9B" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (coords.length === 3) {
      if (isValidTri) {
        const poly = coords.map((p) => `${p.x},${p.y}`).join(' ');
        overlaySvg = `<polygon points="${poly}" fill="rgba(30, 93, 155, 0.14)" stroke="#1A3A63" stroke-width="2.6" stroke-linejoin="round"/>`;
      } else {
        const poly = coords.map((p) => `${p.x},${p.y}`).join(' ');
        overlaySvg = `<polyline points="${poly}" fill="none" stroke="#C75645" stroke-width="3" stroke-linecap="round"/>`;
      }
    }

    let dotsSvg = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * stepX;
        const y = padY + r * stepY;
        const picked = pts.some((p) => p.c === c && p.r === r);
        const dotColor = picked ? (isCollinear ? '#C75645' : '#C5841F') : '#96A6BA';
        const dotR = picked ? 6 : 3.2;
        dotsSvg += `
          <g class="duo-svg-hit" data-dot="${c},${r}">
            <circle cx="${x}" cy="${y}" r="16" fill="transparent"/>
            ${picked ? `<circle cx="${x}" cy="${y}" r="10.5" fill="${isCollinear ? 'rgba(199,86,69,0.18)' : 'rgba(197,132,31,0.22)'}"/>` : ''}
            <circle cx="${x}" cy="${y}" r="${dotR}" fill="${dotColor}"/>
          </g>
        `;
      }
    }

    let noteText = `请点击点子图上任意 3 个点（已选 ${pts.length}/3 个点）`;
    let noteColor = '#364760';
    if (isCollinear) {
      noteText = '呀！这 3 个点排成了一条直线，压扁围不成三角形！点一点去掉其中 1 个点重选吧';
      noteColor = '#B43F30';
    } else if (isValidTri) {
      noteText = '✦ 3 个不在同一直线上的点首尾相连，围成了一个漂亮的三角形！';
      noteColor = '#1F6F4A';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在雅典娜点子图上点击任意 3 个点，围成一个三角形！</h1>

      <div class="duo-stage">
        <div class="duo-board-card ${pts.length < 3 && !locked ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span style="font-size:13px;font-weight:800;color:#162842;">点选 3 个顶点（再点已选点可取消）</span>
            <button class="duo-board-reset" id="btn-s6-clear" type="button" ${locked ? 'disabled' : ''}>清空重画</button>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 ${W} ${H}" aria-label="点子图画板">
            <rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="12" fill="#FAF6EE" stroke="#E5D9C2" stroke-width="1.2"/>
            ${overlaySvg}
            ${dotsSvg}
          </svg>
          <div class="duo-vdiv-note" style="color:${noteColor};font-weight:700;">${noteText}</div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-dot]').forEach((g) => {
      g.addEventListener('click', () => {
        if (locked) return;
        const [c, r] = g.dataset.dot.split(',').map(Number);
        const idx = local.s6Pts.findIndex((p) => p.c === c && p.r === r);
        if (idx >= 0) {
          audio.tap();
          local.s6Pts.splice(idx, 1);
        } else if (local.s6Pts.length < 3) {
          audio.tap();
          local.s6Pts.push({ c, r });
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
      const ok = isValidTri;
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太棒了！你亲手造出了一个三角形！',
          msg: '记牢几何底线：不在同一条直线上的 3 个点，用线段首尾相连，就能围成一个三角形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '这 3 个点排在一条直线上啦！',
          msg: '3 个点共线时围不出三角形，点掉其中 1 个点，换一个不在直线上的点试试吧！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · ★★☆ 空间切分：画一条线段分图形（辅材 p.18 第 2 题）
     ======================================================================== */
  function renderStep7CutShapes(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);

    // Board 1: Parallelogram -> 2 triangles (connect opposite vertices)
    const pPts = {
      TL: { x: 96, y: 26 },
      TR: { x: 244, y: 26 },
      BR: { x: 196, y: 112 },
      BL: { x: 48, y: 112 }
    };
    const pSel = local.s7Para;
    const pKey = [...pSel].sort().join('-');
    let pState = 'idle'; // 'idle' | 'ok' | 'edge'
    let pNote = '点击 2 个顶点画一条切分线（目标：分成 2 个三角形）';
    let pPolys = `<polygon points="96,26 244,26 196,112 48,112" fill="rgba(26,58,99,0.05)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>`;
    let pCutLine = '';

    if (pSel.length === 2) {
      const a = pPts[pSel[0]];
      const b = pPts[pSel[1]];
      pCutLine = `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#C5841F" stroke-width="2.8" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      if (pKey === 'BR-TL') {
        pState = 'ok';
        pNote = '✦ 切出 2 个三角形！（连了对角线）';
        pPolys = `
          <polygon points="96,26 244,26 196,112" fill="rgba(30,93,155,0.14)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="96,26 196,112 48,112" fill="rgba(218,165,68,0.20)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
        `;
      } else if (pKey === 'BL-TR') {
        pState = 'ok';
        pNote = '✦ 切出 2 个三角形！（连了对角线）';
        pPolys = `
          <polygon points="96,26 244,26 48,112" fill="rgba(30,93,155,0.14)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="244,26 196,112 48,112" fill="rgba(218,165,68,0.20)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
        `;
      } else {
        pState = 'edge';
        pNote = '这两点在同一条边上，没切开图形！试试连相对的两个角';
      }
    }

    // Board 2: Trapezoid -> 1 quad + 1 triangle
    const tPts = {
      TL: { x: 94, y: 26 },
      TM: { x: 146, y: 26 },
      TR: { x: 198, y: 26 },
      BR: { x: 248, y: 112 },
      BM: { x: 146, y: 112 },
      BL: { x: 44, y: 112 }
    };
    const tSel = local.s7Trap;
    const tKey = [...tSel].sort().join('-');
    let tState = 'idle'; // 'idle' | 'ok' | 'twoTri' | 'twoQuad' | 'edge'
    let tNote = '点击 2 个点画一条切分线（目标：1 个四边形 + 1 个三角形）';
    let tPolys = `<polygon points="94,26 198,26 248,112 44,112" fill="rgba(26,58,99,0.05)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>`;
    let tCutLine = '';

    const trapValidSplits = {
      'BM-TL': ['94,26 44,112 146,112', '94,26 198,26 248,112 146,112'],
      'BM-TR': ['94,26 198,26 146,112 44,112', '198,26 248,112 146,112'],
      'BL-TM': ['94,26 146,26 44,112', '146,26 198,26 248,112 44,112'],
      'BR-TM': ['94,26 146,26 248,112 44,112', '146,26 198,26 248,112']
    };

    if (tSel.length === 2) {
      const a = tPts[tSel[0]];
      const b = tPts[tSel[1]];
      tCutLine = `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#C5841F" stroke-width="2.8" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      if (trapValidSplits[tKey]) {
        tState = 'ok';
        tNote = '✦ 太妙了！正好切出 1 个四边形 + 1 个三角形！';
        tPolys = `
          <polygon points="${trapValidSplits[tKey][0]}" fill="rgba(30,93,155,0.14)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="${trapValidSplits[tKey][1]}" fill="rgba(218,165,68,0.20)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
        `;
      } else if (tKey === 'BR-TL' || tKey === 'BL-TR') {
        tState = 'twoTri';
        tNote = '这样切成了 2 个三角形！换一个非顶点试试看';
        const pA = tKey === 'BR-TL' ? '94,26 198,26 248,112' : '94,26 198,26 44,112';
        const pB = tKey === 'BR-TL' ? '94,26 248,112 44,112' : '198,26 248,112 44,112';
        tPolys = `
          <polygon points="${pA}" fill="rgba(199,86,69,0.12)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="${pB}" fill="rgba(218,165,68,0.16)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
        `;
      } else if (tKey === 'BM-TM') {
        tState = 'twoQuad';
        tNote = '这样切成了 2 个四边形！需要 1 个四边形 + 1 个三角形哦';
        tPolys = `
          <polygon points="94,26 146,26 146,112 44,112" fill="rgba(199,86,69,0.12)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="146,26 198,26 248,112 146,112" fill="rgba(218,165,68,0.16)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
        `;
      } else {
        tState = 'edge';
        tNote = '这两点在同一条边上，没切开图形哦！点重选试试';
      }
    }

    const renderPts = (map, sel, attr) => Object.entries(map).map(([id, pt]) => {
      const picked = sel.includes(id);
      return `
        <g class="duo-svg-hit" ${attr}="${id}">
          <circle cx="${pt.x}" cy="${pt.y}" r="18" fill="transparent"/>
          ${picked ? `<circle cx="${pt.x}" cy="${pt.y}" r="11" fill="rgba(197,132,31,0.24)"/>` : ''}
          <circle cx="${pt.x}" cy="${pt.y}" r="${picked ? 6.5 : 5}" fill="${picked ? '#C5841F' : '#FFFFFF'}" stroke="#1A3A63" stroke-width="2"/>
        </g>
      `;
    }).join('');

    const nextBoard = !locked ? (pState !== 'ok' ? 'p' : (tState !== 'ok' ? 't' : null)) : null;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">分别在下面两个图形里点击 2 个点画一条线段，按要求把图形一分为二！</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-board-card ${nextBoard === 'p' ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span style="font-size:13.5px;font-weight:800;color:#162842;">(1) 把平行四边形分成 2 个三角形</span>
            <button class="duo-board-reset" id="btn-s7-p-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 292 136" aria-label="切分平行四边形">
            ${pPolys}
            ${pCutLine}
            ${renderPts(pPts, pSel, 'data-s7p')}
          </svg>
          <div class="duo-vdiv-note" style="color:${pState === 'ok' ? '#1F6F4A' : (pState === 'edge' ? '#B43F30' : '#4D5C72')};font-weight:700;">${pNote}</div>
        </div>

        <div class="duo-board-card ${nextBoard === 't' ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span style="font-size:13.5px;font-weight:800;color:#162842;">(2) 把梯形分成 1 个四边形和 1 个三角形</span>
            <button class="duo-board-reset" id="btn-s7-t-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 292 136" aria-label="切分梯形">
            ${tPolys}
            ${tCutLine}
            ${renderPts(tPts, tSel, 'data-s7t')}
          </svg>
          <div class="duo-vdiv-note" style="color:${tState === 'ok' ? '#1F6F4A' : (tState !== 'idle' ? '#B43F30' : '#4D5C72')};font-weight:700;">${tNote}</div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s7p]').forEach((g) => {
      g.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = g.dataset.s7p;
        if (local.s7Para.includes(id)) {
          local.s7Para = local.s7Para.filter((x) => x !== id);
        } else if (local.s7Para.length < 2) {
          local.s7Para.push(id);
        } else {
          local.s7Para = [id];
        }
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s7t]').forEach((g) => {
      g.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = g.dataset.s7t;
        if (local.s7Trap.includes(id)) {
          local.s7Trap = local.s7Trap.filter((x) => x !== id);
        } else if (local.s7Trap.length < 2) {
          local.s7Trap.push(id);
        } else {
          local.s7Trap = [id];
        }
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-s7-p-reset')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s7Para = [];
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-s7-t-reset')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s7Trap = [];
      local.feedback = null;
      render();
    });

    const ready = pSel.length === 2 && tSel.length === 2;
    const doCheck = () => {
      if (!ready) return;
      const ok = pState === 'ok' && tState === 'ok';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 空间切分大师！两刀精准完美！',
          msg: '连对角线把平行四边形变成 2 个三角形；从 1 个顶点连到对边中间，把梯形变成 1 个四边形 + 1 个三角形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看哪一刀切出的图形还不对哦',
          msg: '(1) 平行四边形连相对两个角；(2) 梯形从 1 个顶点连到对边中点，就能得到 1 个四边形 + 1 个三角形！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 9 (index 8): 第三步 · ★★★ 雅典娜几何空间挑战（有序数三角形 + 立体面数）
     ======================================================================== */
  function renderStep8Challenge(mainEl, footerEl) {
    const v = local.s8Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['tris', 'faces'];
    const nextHintKey = (!checked && !locked && !local.s8Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s8Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">雅典娜出了两道空间思维挑战题：数一数图中有几个三角形，再数一数长方体由几个平面围成！</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <svg viewBox="0 0 130 92" width="118" height="84" aria-label="大三角形内有两条线段">
            <polygon points="65,10 12,82 118,82" fill="rgba(26,58,99,0.06)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
            <line x1="65" y1="10" x2="47" y2="82" stroke="#C5841F" stroke-width="2"/>
            <line x1="65" y1="10" x2="83" y2="82" stroke="#C5841F" stroke-width="2"/>
          </svg>
          <div style="flex:1;display:flex;flex-direction:column;gap:7px;">
            <div style="font-size:14px;font-weight:800;color:#162842;">(1) 一共有多少个三角形？</div>
            <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
              <button class="duo-inline-blank ${bCls('tris', '6')}" data-s8k="tris" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.tris || '?'}</button>
              <span>个</span>
            </div>
          </div>
        </div>

        <div class="duo-method-card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="width:118px;display:flex;justify-content:center;">
            ${shapeSVG('cuboid', 78)}
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:7px;">
            <div style="font-size:14px;font-weight:800;color:#162842;">(2) 长方体由几个平面围成？</div>
            <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
              <button class="duo-inline-blank ${bCls('faces', '6')}" data-s8k="faces" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.faces || '?'}</button>
              <span>个</span>
            </div>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s8HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 (1) 按大小分类有序数：单个的小三角形有 <strong>3</strong> 个，2 块拼成的有 <strong>2</strong> 个，3 块合起来的大三角形有 <strong>1</strong> 个，共 <strong class="num-font">3+2+1</strong> 个；(2) 长方体有上、下、前、后、左、右 6 个面！</div>`
              : `<button id="btn-s8-hint" type="button" style="font-size:13.5px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要雅典娜给一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s8-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s8HintOpen = true;
      render();
    });

    const allFilled = () => Boolean(v.tris.trim() && v.faces.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.tris.trim() === '6' && v.faces.trim() === '6';
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '🦉 雅典娜称赞：空间思维超棒！',
          msg: '(1) 分类有序数 3+2+1=6 个三角形不重不漏；(2) 立体长方体正是由 6 个平面四边形围成的！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再有序数一数红框那一题哦',
          msg: '(1) 别漏掉两块拼在一起和整个大三角形：3+2+1=6 个；(2) 长方体上下前后左右共 6 个面！'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s8k',
      valsObj: local.s8Vals,
      activeKeyField: 's8Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: doCheck,
      skipLabel: '跳过压轴题，直接结算',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Opulent Hexagon Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('poly', 'u2l1')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第二单元第 01 课通关 · 《图形分类》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">雅典娜几何圣殿首战告捷 · 9 关全通！</p>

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

  window.scrollTo({ top: 0, behavior: 'instant' });
  const session = createLessonSession({
    lessonId: 't02-l1',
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
