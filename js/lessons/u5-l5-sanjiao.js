// 第四单元 第5课：尺规作三角形（星象几何殿 · 乌拉尼亚守护，t05-l5）
// V3.0 Upgrade (per 14:52 spec + final revision):
// - Step-by-step beginner-friendly cognitive sequence (explicit length transfer & compass move steps)
// - Single glowing target per step + tight target-anchored floating bubbles + zero "固定针"/"笔尖" label clutter
// - Directional curved arrow hints + preserved real drawn arcs + no stray straightedge overlay
// - 5-stage 60fps rigid-body post-check proof animation (edge light-trails -> unfolded true-length horizontal comparison!)

import { audio } from '../audio.js?v=181';
import { createLessonSession } from '../lesson-session.js?v=181';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasArcCoveringAngles,
  hasArcCoveringSpan,
  buildRealisticCompassInnerSVG
} from '../compass-ruler.js?v=181';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=181';
import {
  svgArc,
  renderFloatTip,
  renderCanvasTip,
  svgRedPulseTarget,
  animateCompassGlide,
  animateStraightedgeDraw,
  renderTriangleProofFrameSVG,
  animateTriangleProof
} from '../u4-ui.js?v=181';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 3;
const SQRT3 = Math.sqrt(3);

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">用尺规作等边三角形（两弧交点）</span>',
  '★ 知识点 2：<span class="kp-text-gold">理解第三个顶点为何在双弧交点</span>',
  '★ 知识点 3：<span class="kp-text-gold">探索等腰三角形能否围成（两弧相交）</span>',
  '★ 知识点 4：<span class="kp-text-gold">两边之和等于第三边能否围成三角形</span>',
  '★ 理知识：<span class="kp-text-gold">尺规作三角形与三边关系</span>',
  '★ 做练习 · 设计等腰窗花（<span class="kp-text-gold">作等腰三角形</span>）',
  '★ 做练习 · 机器人三角支架（<span class="kp-text-gold">三边不等作图</span>）',
  '★ 做练习 · 奥林匹斯三角徽章（<span class="kp-text-gold">嵌套等边三角形</span>）'
];

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    feedback: null,
    hintsOpen: {},

    // Step 0: 科技节等边三角形徽章 (0=点B量AB -> 1=点D画底边DE -> 2=D画弧 -> 3=点E移圆规 -> 4=E画弧 -> 5=点F连边 -> 6=完成)
    s0Phase: 0,
    s0CR: createEmptyCRState('compass'),
    s0ProofAnim: '',

    // Step 1: 第三个顶点在哪里
    s1Pick: '',

    // Step 2: 两种等腰三角形 (dual tab)
    s2Tab: 'long',
    s2LongPhase: 0, // 0=取长边作腰 -> 1=A画弧 -> 2=B画弧 -> 3=点交点C -> 4=完成
    s2LongCR: createEmptyCRState('compass'),
    s2LongAns: '',
    s2ShortPhase: 0, // 0=取短边作腰 -> 1=A画半圆弧 -> 2=B画半圆弧 -> 3=完成(发现空隙)
    s2ShortCR: createEmptyCRState('compass'),
    s2ShortAns: '',

    // Step 3: 4, 4, 8 共线相切
    s3Phase: 0, // 0=点Q取4cm -> 1=A画半圆弧 -> 2=B画半圆弧 -> 3=完成(只在底边接触)
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',

    // Step 4: 理知识
    s4Picks: ['', '', ''],
    s4Multi: [],

    // Step 5: 做练习 1/3 设计等腰窗花 (0=量短底 -> 1=点A画底AB -> 2=量长斜边 -> 3=点A放圆规 -> 4=A画弧 -> 5=点B移圆规 -> 6=B画弧 -> 7=点C连边 -> 8=完成)
    s5Phase: 0,
    s5CR: createEmptyCRState('compass'),
    s5ProofAnim: '',

    // Step 6: 做练习 2/3 机器人三角支架 (0=量长底 -> 1=点A画底AB -> 2=任选中/短 -> 3=点A放圆规 -> 4=A画弧 -> 5=量另一斜边 -> 6=点B移圆规 -> 7=B画弧 -> 8=点C连边 -> 9=完成)
    s6Phase: 0,
    s6FirstSide: '', // 'mid' | 'short'
    s6CR: createEmptyCRState('compass'),
    s6ProofAnim: '',

    // Step 7: 做练习 3/3 奥林匹斯三角徽章 (0=点E量DE -> 1=D画弧 -> 2=点E移圆规 -> 3=E画弧 -> 4=点F连边 -> 5=完成)
    s7Phase: 0,
    s7CR: createEmptyCRState('compass'),
    s7ProofAnim: ''
  };
}

// Animated sequential straightedge draw of two sides from top vertex -> left & right base endpoints (zero stray ruler!)
function animateTwoSidesConnect(animState, line1El, line2El, topPt, leftPt, rightPt, onDone) {
  animateStraightedgeDraw(animState, line1El, topPt.x, topPt.y, leftPt.x, leftPt.y, { duration: 240 }, () => {
    animateStraightedgeDraw(animState, line2El, topPt.x, topPt.y, rightPt.x, rightPt.y, { duration: 240 }, onDone);
  });
}

export function mountUnit5Lesson5Sanjiao(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = makeInitialLocal();
  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l5',
    templeId: 't05',
    lessonTitle: '尺规作三角形',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '科技节等边三角形徽章', '第三个顶点在哪里', '两种等腰三角形', '只有接触点算吗',
      '理知识：尺规作三角形', '设计等腰窗花', '机器人三角支架', '奥林匹斯三角徽章'
    ],
    local,
    onRender: () => render(),
    onLeave: () => { stopAnimState(animState); onBack(); },
    onVictory: () => finishLesson()
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    const keepStep = Math.min(local.step || 0, TOTAL_STEPS - 1);
    Object.assign(local, fresh, { step: keepStep });
  }

  if (previewVictory) {
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
  }

  function recordResult(idx, ok) {
    if (local.scoredSteps[idx] === undefined) {
      local.scoredSteps[idx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(idx, ok);
  }

  function openNotes() {
    openNotesDialog('尺规作三角形', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">用尺规作三角形的方法</div>
        <div>1. 先用圆规量出底边长，在基线上画出同样长的底边。</div>
        <div>2. 分别以底边两端点为针尖，按另外两条边的长度画两段相交的圆弧。</div>
        <div>3. 两段圆弧的交点就是第三个顶点，连接三点即可得到三角形。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">三角形三边关系</div>
        <div>• <strong>三角形任意两边的长度之和必须大于第三边</strong>。</div>
        <div>• 若两边之和小于或等于第三边，两段圆弧不相交或只落在底边上共线，都不能围成三角形。</div>
      </div>
    `);
  }

  function finishLesson() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't05',
      lessonId: 't05-l5',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: true
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function bindHint(mainEl, idx) {
    mainEl.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintsOpen[idx] = true;
      render();
    });
  }

  /* ==========================================================================
     Step 0: 学例题第 1 题｜科技节等边三角形徽章 (320×204 -> 320×302 on proof!)
     样图 A(28,84) B(98,84) C(63,23.4), len=70
     作图 D(126,178) E(196,178) F(161,117.4)
     Phases: 0=量AB -> 1=点D画DE -> 2=D画弧 -> 3=点E移圆规 -> 4=E画弧 -> 5=点F连边 -> 6=完成
     ========================================================================== */
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s0Phase;
    const A = { x: 28, y: 84 }, B = { x: 98, y: 84 }, C = { x: 63, y: 84 - 35 * SQRT3 };
    const D = { x: 126, y: 178 }, E = { x: 196, y: 178 }, F = { x: 161, y: 178 - 35 * SQRT3 };
    const L = 70;
    const svgH = locked ? 302 : 204;

    const proofEdges = [
      { label: 'FD', color: '#C88D2A', x1: F.x, y1: F.y, x2: D.x, y2: D.y },
      { label: 'FE', color: '#1F9D63', x1: F.x, y1: F.y, x2: E.x, y2: E.y },
      { label: 'DE', color: '#2C6AA0', x1: D.x, y1: D.y, x2: E.x, y2: E.y }
    ];
    const proofOpts = { alignX: 88, dividerY: 204, rowStartY: 230, rowGap: 24, equalEndCount: 3, caption: '右端重合 · 三边等长' };

    const staticRef = `
      <!-- Sample equilateral triangle ABC -->
      <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y.toFixed(1)}" fill="rgba(44,106,160,0.08)" stroke="#2C6AA0" stroke-width="2.4" stroke-linejoin="round"/>
      ${p >= 1 ? `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#C88D2A" stroke-width="3.6" stroke-linecap="round"/>` : ''}
      <text x="${C.x}" y="73" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2C6AA0">样图</text>
      <circle cx="${A.x}" cy="${A.y}" r="3.6" fill="${p === 0 ? '#C88D2A' : '#2C6AA0'}" stroke="#FFF" stroke-width="1.3"/>
      <text x="${A.x - 10}" y="${A.y + 14}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">A</text>
      <circle cx="${B.x}" cy="${B.y}" r="3.6" fill="#2C6AA0" stroke="#FFF" stroke-width="1.3"/>
      <text x="${B.x + 9}" y="${B.y + 14}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">B</text>
      <circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.3"/>
      <text x="${C.x}" y="${(C.y - 12).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">C</text>

      <!-- Baseline ray from D (E is NOT shown until Phase 2!) -->
      <line x1="${D.x}" y1="${D.y}" x2="288" y2="${D.y}" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>
      <line id="s0-base-live" x1="${D.x}" y1="${D.y}" x2="${p >= 2 ? E.x : D.x}" y2="${D.y}" stroke="${p >= 6 ? '#237A4B' : '#C88D2A'}" stroke-width="3.2" stroke-linecap="round"/>
      ${p >= 2 ? `
        <path d="${svgArc(D.x, D.y, L, -14, 14)}" fill="none" stroke="#94A3B8" stroke-width="1.7" stroke-dasharray="3.5 3" stroke-linecap="round"/>
        <circle cx="${E.x}" cy="${E.y}" r="4.2" fill="${p === 4 ? '#C88D2A' : (p >= 6 ? '#237A4B' : '#173257')}" stroke="#FFF" stroke-width="1.5"/>
        <text x="${E.x}" y="${E.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="${p >= 6 ? '#237A4B' : '#172B46'}">E</text>
      ` : ''}
      <circle cx="${D.x}" cy="${D.y}" r="4.2" fill="${p === 2 ? '#C88D2A' : '#173257'}" stroke="#FFF" stroke-width="1.5"/>
      <text x="${D.x}" y="${D.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">D</text>
    `;

    // Preserved drawn arcs (NEVER disappear once drawn!)
    const savedArcsSvg = `
      ${p >= 3 ? `<path d="${svgArc(D.x, D.y, L, -76, -8)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 5 ? `<path d="${svgArc(E.x, E.y, L, -172, -104)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTriSvg = p >= 6 ? `
      <polygon points="${D.x},${D.y} ${E.x},${E.y} ${F.x},${F.y.toFixed(1)}" fill="rgba(35,122,75,0.12)" stroke="${locked ? '#94A3B8' : '#237A4B'}" stroke-width="${locked ? 2.2 : 3}" stroke-linejoin="round"/>
      <circle cx="${F.x}" cy="${F.y.toFixed(1)}" r="4.4" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="${F.x}" y="${(F.y - 10).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">F</text>
    ` : (p === 5 ? `
      <line id="s0-side-fd" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <line id="s0-side-fe" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <text x="${F.x}" y="${(F.y - 16).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#C93B2B">F</text>
    ` : '');

    // Tight target-anchored floating bubbles (1 bubble per phase, auto-dismisses at p >= 6!)
    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (p === 0) topTip = renderFloatTip('第一步', '点击 B 点，量出样图的底边长', { arrowPct: 32 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '点击 D 点，画出同样长的底边', { xPct: 50, yPct: 55, arrowPct: 34 });
      else if (p === 2) canvasTip = renderCanvasTip('第三步', '拖动蓝色笔尖，沿箭头画弧', { xPct: 60, yPct: 26, arrowPct: 54 });
      else if (p === 3) canvasTip = renderCanvasTip('第四步', '点击 E 点，移动圆规', { xPct: 62, yPct: 30, arrowPct: 50 });
      else if (p === 4) canvasTip = renderCanvasTip('第五步', '拖动笔尖，直到两段圆弧相交', { xPct: 54, yPct: 24, arrowPct: 42 });
      else if (p === 5) canvasTip = renderCanvasTip('第六步', '点击交点 F，连接三角形', { xPct: 60, yPct: 26, arrowPct: 36 });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">科技节要制作三角形徽章。请用尺规照着样图，画一个同样大的等边三角形。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '先量出样图 AB 的长度并画到底边 DE 上，再分别以 D、E 为针尖画两段相交的圆弧，交点 F 就是第三个顶点。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 2 || p === 4) {
      const isD = p === 2;
      const cx = isD ? D.x : E.x;
      const cy = D.y;
      const targetAngle = isD ? -62 : -118;
      mountCompassRuler(host, {
        width: 320,
        height: 204,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        showIntersectionTargets: false,
        locked,
        topOverlayHtml: topTip,
        canvasOverlayHtml: canvasTip,
        extraSvgBefore: staticRef + savedArcsSvg,
        presetCompass: {
          cx,
          cy,
          r: L,
          centerId: isD ? 'D' : 'E',
          startDeg: isD ? -8 : -172,
          arcColor: '#C88D2A',
          showGuideCircle: false,
          showRotateHint: true,
          rotateHintDir: isD ? 'ccw' : 'cw',
          labelParts: false,
          hideOnComplete: true,
          isCompleted: (st) => hasArcCoveringAngles(st, cx, cy, L, [targetAngle], { angleTol: 9 })
        },
        state: local.s0CR,
        onUndo: () => {
          audio.tap();
          local.s0CR = createEmptyCRState('compass');
          local.s0Phase = Math.max(0, local.s0Phase - 1);
          local.feedback = null;
          render();
        },
        onReset: () => {
          local.s0Phase = 0;
          local.s0CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (hasArcCoveringAngles(local.s0CR, cx, cy, L, [targetAngle], { angleTol: 9 })) {
            audio.pop();
            local.s0CR = createEmptyCRState('compass');
            local.s0Phase = isD ? 3 : 5;
          }
          local.feedback = null;
          render();
        }
      });
    } else {
      let restingCompass = '';
      if (p === 0) {
        restingCompass = buildRealisticCompassInnerSVG(A.x, A.y, A.x + 28, A.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 28, width: 320, height: svgH });
      } else if (p === 1) {
        restingCompass = buildRealisticCompassInnerSVG(A.x, A.y, B.x, B.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L, width: 320, height: svgH });
      } else if (p === 3) {
        const rad = (-66 * Math.PI) / 180;
        restingCompass = buildRealisticCompassInnerSVG(D.x, D.y, D.x + L * Math.cos(rad), D.y + L * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L, width: 320, height: svgH });
      }

      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="作等边三角形徽章">
              ${staticRef}
              ${savedArcsSvg}
              ${doneTriSvg}
              <g id="s0-anim-layer" pointer-events="none">${restingCompass}</g>
              ${p === 0 && !locked ? `<g id="s0-tap-b" style="cursor:pointer;">${svgRedPulseTarget(B.x, B.y)}</g>` : ''}
              ${p === 1 && !locked ? `<g id="s0-tap-d" style="cursor:pointer;">${svgRedPulseTarget(D.x, D.y)}</g>` : ''}
              ${p === 3 && !locked ? `<g id="s0-tap-e" style="cursor:pointer;">${svgRedPulseTarget(E.x, E.y)}</g>` : ''}
              ${p === 5 && !locked ? `<g id="s0-tap-f" style="cursor:pointer;">${svgRedPulseTarget(F.x, F.y)}</g>` : ''}
              ${locked ? `<g id="s0-proof-layer">${local.s0ProofAnim === 'play' ? renderTriangleProofFrameSVG(proofEdges, 0, proofOpts) : renderTriangleProofFrameSVG(proofEdges, 3000, proofOpts)}</g>` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s0-undo" type="button" ${p === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s0-reset" type="button" ${p === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      if (locked && local.s0ProofAnim === 'play') {
        local.s0ProofAnim = 'done';
        animateTriangleProof(animState, host.querySelector('#s0-proof-layer'), proofEdges, proofOpts);
      }

      // Step 1 -> 2: Click B to measure AB
      host.querySelector('#s0-tap-b')?.addEventListener('click', () => {
        if (locked || local.s0Phase !== 0) return;
        audio.tap();
        const layer = host.querySelector('#s0-anim-layer');
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: 28, ang: 0 }, { cx: A.x, cy: A.y, r: L, ang: 0 }, { width: 320, height: 204, duration: 280 }, () => {
          audio.pop();
          local.s0Phase = 1;
          local.feedback = null;
          render();
        });
      });

      // Step 2 -> 3: Click D to transfer AB length and draw DE + generate E
      host.querySelector('#s0-tap-d')?.addEventListener('click', () => {
        if (locked || local.s0Phase !== 1) return;
        audio.tap();
        const layer = host.querySelector('#s0-anim-layer');
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L, ang: 0 }, { cx: D.x, cy: D.y, r: L, ang: 0 }, { width: 320, height: 204, duration: 380 }, () => {
          animateStraightedgeDraw(animState, host.querySelector('#s0-base-live'), D.x, D.y, E.x, E.y, { duration: 260 }, () => {
            audio.pop();
            local.s0CR = createEmptyCRState('compass');
            local.s0Phase = 2;
            local.feedback = null;
            render();
          });
        });
      });

      // Step 4 -> 5: Click E to move fixed needle to E keeping opening unchanged
      host.querySelector('#s0-tap-e')?.addEventListener('click', () => {
        if (locked || local.s0Phase !== 3) return;
        audio.tap();
        const layer = host.querySelector('#s0-anim-layer');
        animateCompassGlide(animState, layer, { cx: D.x, cy: D.y, r: L, ang: -66 }, { cx: E.x, cy: E.y, r: L, ang: -172 }, { width: 320, height: 204, duration: 380 }, () => {
          audio.pop();
          local.s0CR = createEmptyCRState('compass');
          local.s0Phase = 4;
          local.feedback = null;
          render();
        });
      });

      // Step 6 -> Done: Click intersection F to connect FD and FE smoothly
      host.querySelector('#s0-tap-f')?.addEventListener('click', () => {
        if (locked || local.s0Phase !== 5) return;
        audio.tap();
        animateTwoSidesConnect(animState, host.querySelector('#s0-side-fd'), host.querySelector('#s0-side-fe'), F, D, E, () => {
          audio.pop();
          local.s0Phase = 6;
          local.feedback = null;
          render();
        });
      });

      host.querySelector('#s0-undo')?.addEventListener('click', () => {
        if (locked || local.s0Phase === 0) return;
        audio.tap();
        local.s0CR = createEmptyCRState('compass');
        local.s0Phase = Math.max(0, local.s0Phase - 1);
        local.feedback = null;
        render();
      });

      host.querySelector('#s0-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s0CR = createEmptyCRState('compass');
        local.s0Phase = 0;
        local.feedback = null;
        render();
      });
    }

    bindHint(mainEl, 0);

    const ready = local.s0Phase >= 6;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示步骤量出边长、画底边与两段圆弧，并点交点 F 连接三角形',
      onCheck: () => {
        recordResult(0, true);
        audio.correct();
        local.s0ProofAnim = 'play';
        local.feedback = {
          ok: true,
          head: '✦ 三条边一样长！',
          msg: '两段圆弧的交点 F 到 D、E 的距离，都等于刚才量出的边长，所以这个三角形是等边三角形。'
        };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 1: 第三个顶点在哪里 (320×162，选项上移到标题下方！)
     ========================================================================== */
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const pY = 136 - 40 * SQRT3; // 66.72
    const pts = [
      { id: 'P', x: 155, y: pY, dx: 0, dy: -12 },
      { id: 'Q', x: 115, y: 56, dx: -12, dy: -8 },
      { id: 'R', x: 195, y: 56, dx: 12, dy: -8 }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">以 AB 为一条边作等边三角形，分别以 A、B 为圆心、AB 长为开口画弧。哪个点是第三个顶点？</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="duo-method-card ${!local.s1Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:7px;padding:9px 11px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">请选择第三个顶点：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['P', 'Q', 'R'].map((id) => {
              let cls = local.s1Pick === id ? 'selected' : '';
              if (checked && local.s1Pick === id) cls = id === 'P' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s1="${id}" type="button" style="min-height:42px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${id} 点</button>`;
            }).join('')}
          </div>
        </div>

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 162" role="img" aria-label="双弧交点与单弧上的点对比">
              <path d="${svgArc(115, 136, 80, -110, -35)}" fill="none" stroke="#C88D2A" stroke-width="2.3" stroke-linecap="round"/>
              <path d="${svgArc(195, 136, 80, -145, -70)}" fill="none" stroke="#2C6AA0" stroke-width="2.3" stroke-linecap="round"/>
              ${locked ? `<polygon points="115,136 195,136 155,${pY.toFixed(1)}" fill="rgba(35,122,75,0.13)" stroke="#237A4B" stroke-width="2.6" stroke-linejoin="round"/>` : ''}
              <line x1="115" y1="136" x2="195" y2="136" stroke="#173257" stroke-width="2.8" stroke-linecap="round"/>
              <circle cx="115" cy="136" r="4" fill="#173257" stroke="#FFF" stroke-width="1.5"/>
              <text x="106" y="153" font-size="12" font-weight="800" fill="#172B46">A</text>
              <circle cx="195" cy="136" r="4" fill="#173257" stroke="#FFF" stroke-width="1.5"/>
              <text x="198" y="153" font-size="12" font-weight="800" fill="#172B46">B</text>
              ${pts.map((pt) => {
                const sel = local.s1Pick === pt.id;
                const col = checked && sel ? (pt.id === 'P' ? '#237A4B' : '#C93B2B') : (sel ? '#C88D2A' : '#2563EB');
                return `
                  <g data-s1="${pt.id}" style="cursor:${locked ? 'default' : 'pointer'};">
                    <circle cx="${pt.x}" cy="${pt.y.toFixed(1)}" r="18" fill="transparent"/>
                    ${!local.s1Pick && !locked ? `<circle class="b2-blue-breathe" cx="${pt.x}" cy="${pt.y.toFixed(1)}" r="10.5" fill="rgba(37,99,235,0.16)" stroke="#2563EB" stroke-width="1.5"/>` : ''}
                    ${sel ? `<circle cx="${pt.x}" cy="${pt.y.toFixed(1)}" r="10.5" fill="rgba(200,141,42,0.2)" stroke="${col}" stroke-width="1.8"/>` : ''}
                    <circle cx="${pt.x}" cy="${pt.y.toFixed(1)}" r="5" fill="${col}" stroke="#FFF" stroke-width="1.6"/>
                    <text x="${pt.x + pt.dx}" y="${(pt.y + pt.dy).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="${col}">${pt.id}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '第三个顶点必须同时满足“到 A 的距离等于 AB”和“到 B 的距离等于 AB”。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s1Pick = b.dataset.s1;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 1);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s1Pick),
      missingMsg: '请点击选项或图中的 P、Q、R 点选择第三个顶点',
      onCheck: () => {
        const ok = local.s1Pick === 'P';
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 选对了！P 是双弧交点！', msg: 'P 在两条弧的交点上，AP、BP 都等于 AB，因此三边相等。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看看它是不是同时落在两条弧上', msg: '你选的点只在其中一条弧上；第三个顶点要同时满足两条边的长度要求。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 2: 两种等腰三角形都能画吗 (320×194，双标签 + 选项上移 + 零工具栏)
     ========================================================================== */
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isLong = local.s2Tab === 'long';
    const cLongY = 172 - Math.sqrt(90 * 90 - 20 * 20); // 84.25
    const longDone = local.s2LongPhase >= 4;
    const shortDone = local.s2ShortPhase >= 3;
    const curDone = isLong ? longDone : shortDone;
    const curAns = isLong ? local.s2LongAns : local.s2ShortAns;
    const needChoicePulse = curDone && !curAns && !locked;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用长、短两条线段分别尝试：①长边作腰、②短边作腰。画弧验证能否围成三角形。</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="b1-tab-row">
          <button class="b1-tab-btn ${isLong ? 'is-active' : ''} ${!isLong && (!longDone || !local.s2LongAns) && shortDone && local.s2ShortAns ? 'b2-card-breathe' : ''}" data-s2tab="long" type="button">
            ① 长边作腰 ${local.s2LongAns ? `(${local.s2LongAns})` : ''}
          </button>
          <button class="b1-tab-btn ${!isLong ? 'is-active' : ''} ${isLong && (!shortDone || !local.s2ShortAns) && longDone && local.s2LongAns ? 'b2-card-breathe' : ''}" data-s2tab="short" type="button">
            ② 短边作腰 ${local.s2ShortAns ? `(${local.s2ShortAns})` : ''}
          </button>
        </div>

        <div class="duo-method-card ${needChoicePulse ? 'b2-card-breathe' : ''}" style="gap:6px;padding:8px 11px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">
            「${isLong ? '长边作腰、短边作底' : '短边作腰、长边作底'}」能否围成三角形？
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${['能', '不能'].map((v) => {
              const expected = isLong ? '能' : '不能';
              let cls = curAns === v ? 'is-sel' : '';
              if (checked && curAns === v) cls = v === expected ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s2ans="${v}" type="button" style="min-height:38px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>

        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '先看哪条边是底、哪条边作腰。只有当两条腰画出的圆弧能相交在底边外，才能围成三角形。') : ''}
      </div>
    `;

    const refBarsSvg = `
      <line x1="22" y1="36" x2="112" y2="36" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="36" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="112" cy="36" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <text x="122" y="40" font-size="11" font-weight="800" fill="#9A6B19">长线段</text>

      <line x1="22" y1="58" x2="62" y2="58" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="58" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="62" cy="58" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <text x="72" y="62" font-size="11" font-weight="800" fill="#2C6AA0">短线段</text>
      <line x1="16" y1="70" x2="304" y2="70" stroke="#E8DEC6" stroke-width="1.2"/>
    `;

    const host = mainEl.querySelector('#cr-host');

    if (isLong) {
      const p = local.s2LongPhase;
      const baseSvg = `
        <line x1="140" y1="172" x2="180" y2="172" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="140" cy="172" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
        <text x="131" y="187" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">A</text>
        <circle cx="180" cy="172" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
        <text x="189" y="187" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">B</text>
        <text x="160" y="188" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2C6AA0">底(短)</text>
      `;
      const savedArcs = `
        ${p >= 2 ? `<path d="${svgArc(140, 172, 90, -94, -56)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
        ${p >= 3 ? `<path d="${svgArc(180, 172, 90, -124, -86)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      `;
      const doneTri = p >= 4 ? `
        <polygon points="140,172 180,172 160,${cLongY.toFixed(1)}" fill="rgba(35,122,75,0.13)" stroke="#237A4B" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="160" cy="${cLongY.toFixed(1)}" r="4.2" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
        <text x="160" y="${(cLongY - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#237A4B">C</text>
      ` : '';

      let topTip = '';
      let canvasTip = '';
      if (p === 0) topTip = renderFloatTip('第一步', '点长线段红点，用圆规取长线段作腰', { arrowPct: 35 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，从 A 向上画弧', { xPct: 58, yPct: 32, arrowPct: 52 });
      else if (p === 2) canvasTip = renderCanvasTip('第三步', '从 B 向上画弧，看两弧是否相交', { xPct: 48, yPct: 32, arrowPct: 48 });
      else if (p === 3) canvasTip = renderCanvasTip('第四步', '点红点交点 C，连成等腰三角形', { xPct: 52, yPct: 26, arrowPct: 50 });

      if (p === 1 || p === 2) {
        const isA = p === 1;
        const cx = isA ? 140 : 180;
        const targetAng = isA ? -77 : -103;
        mountCompassRuler(host, {
          width: 320,
          height: 194,
          tools: ['compass'],
          minimalLayout: true,
          hideStepBtns: true,
          showIntersectionTargets: false,
          locked,
          topOverlayHtml: topTip,
          canvasOverlayHtml: canvasTip,
          extraSvgBefore: refBarsSvg + baseSvg + savedArcs,
          presetCompass: {
            cx,
            cy: 172,
            r: 90,
            centerId: isA ? 'A' : 'B',
            startDeg: isA ? -54 : -126,
            arcColor: '#C88D2A',
            showGuideCircle: false,
            showRotateHint: true,
            rotateHintDir: isA ? 'ccw' : 'cw',
            labelParts: false,
            hideOnComplete: true,
            isCompleted: (st) => hasArcCoveringAngles(st, cx, 172, 90, [targetAng], { angleTol: 9 })
          },
          state: local.s2LongCR,
          onUndo: () => {
            audio.tap();
            local.s2LongCR = createEmptyCRState('compass');
            local.s2LongPhase = Math.max(0, local.s2LongPhase - 1);
            render();
          },
          onReset: () => {
            local.s2LongPhase = 0;
            local.s2LongCR = createEmptyCRState('compass');
            local.feedback = null;
            render();
          },
          onStateChange: () => {
            if (hasArcCoveringAngles(local.s2LongCR, cx, 172, 90, [targetAng], { angleTol: 9 })) {
              audio.pop();
              local.s2LongCR = createEmptyCRState('compass');
              local.s2LongPhase = isA ? 2 : 3;
            }
            local.feedback = null;
            render();
          }
        });
      } else {
        host.innerHTML = `
          <div class="cr-shell is-minimal">
            ${topTip}
            <div class="cr-canvas-plain">
              ${canvasTip}
              <svg class="cr-svg" viewBox="0 0 320 194" role="img" aria-label="长边作腰等腰三角形作图">
                ${refBarsSvg}
                ${baseSvg}
                ${savedArcs}
                ${doneTri}
                <g id="s2l-anim">
                  ${p === 0 ? buildRealisticCompassInnerSVG(22, 36, 54, 36, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 32, width: 320, height: 194 }) : ''}
                </g>
                ${p === 0 && !locked ? `<g id="s2l-tap-len" style="cursor:pointer;">${svgRedPulseTarget(112, 36)}</g>` : ''}
                ${p === 3 && !locked ? `<g id="s2l-tap-c" style="cursor:pointer;">${svgRedPulseTarget(160, cLongY)}</g>` : ''}
              </svg>
            </div>
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s2l-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s2l-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          </div>
        `;
        host.querySelector('#s2l-tap-len')?.addEventListener('click', () => {
          if (locked || local.s2LongPhase !== 0) return;
          audio.tap();
          const layer = host.querySelector('#s2l-anim');
          animateCompassGlide(animState, layer, { cx: 22, cy: 36, r: 32, ang: 0 }, { cx: 22, cy: 36, r: 90, ang: 0 }, { width: 320, height: 194, duration: 260 }, () => {
            animateCompassGlide(animState, layer, { cx: 22, cy: 36, r: 90, ang: 0 }, { cx: 140, cy: 172, r: 90, ang: -54 }, { width: 320, height: 194, duration: 380 }, () => {
              audio.pop();
              local.s2LongCR = createEmptyCRState('compass');
              local.s2LongPhase = 1;
              render();
            });
          });
        });
        host.querySelector('#s2l-tap-c')?.addEventListener('click', () => {
          if (locked || local.s2LongPhase !== 3) return;
          audio.pop();
          local.s2LongPhase = 4;
          render();
        });
        host.querySelector('#s2l-undo')?.addEventListener('click', () => {
          if (locked || local.s2LongPhase === 0) return;
          audio.tap();
          local.s2LongCR = createEmptyCRState('compass');
          local.s2LongPhase = Math.max(0, local.s2LongPhase - 1);
          render();
        });
        host.querySelector('#s2l-reset')?.addEventListener('click', () => {
          if (locked) return;
          audio.tap();
          local.s2LongCR = createEmptyCRState('compass');
          local.s2LongPhase = 0;
          render();
        });
      }
    } else {
      // Tab 2: 短边作腰 (base=90 at A(115,146)->B(205,146), legs=40)
      const p = local.s2ShortPhase;
      const baseSvg = `
        <line x1="115" y1="146" x2="205" y2="146" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="115" cy="146" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
        <text x="103" y="150" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">A</text>
        <circle cx="205" cy="146" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
        <text x="217" y="150" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">B</text>
        <text x="160" y="196" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9A6B19">底 = 长线段</text>
      `;
      const savedArcs = `
        ${p >= 2 ? `<path d="${svgArc(115, 146, 40, -90, 90)}" fill="none" stroke="#2C6AA0" stroke-width="2.3" stroke-linecap="round"/>` : ''}
        ${p >= 3 ? `<path d="${svgArc(205, 146, 40, 90, 270)}" fill="none" stroke="#2C6AA0" stroke-width="2.3" stroke-linecap="round"/>` : ''}
      `;
      const gapProof = p >= 3 ? `
        <line x1="155" y1="146" x2="165" y2="146" stroke="rgba(224,70,56,0.28)" stroke-width="11" stroke-linecap="round"/>
        <line x1="155" y1="146" x2="165" y2="146" stroke="#E04638" stroke-width="4" stroke-linecap="round"/>
        <rect x="106" y="76" width="108" height="22" rx="11" fill="#FEF2F2" stroke="#F4A89E" stroke-width="1.2"/>
        <text x="160" y="91" text-anchor="middle" font-size="11" font-weight="900" fill="#C93B2B">有空隙，不相交！</text>
      ` : '';

      let topTip = '';
      let canvasTip = '';
      if (p === 0) topTip = renderFloatTip('第一步', '点短线段红点，取短线段作腰', { arrowPct: 24 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，绕 A 向右画半圆弧', { xPct: 50, yPct: 30, arrowPct: 42 });
      else if (p === 2) canvasTip = renderCanvasTip('第三步', '绕 B 向左画半圆弧，看两弧能否相交', { xPct: 52, yPct: 30, arrowPct: 58 });

      if (p === 1 || p === 2) {
        const isA = p === 1;
        const cx = isA ? 115 : 205;
        const isDone = (st) => isA
          ? hasArcCoveringSpan(st, 115, 146, 40, -60, 60, 95)
          : hasArcCoveringSpan(st, 205, 146, 40, 120, 240, 95);
        mountCompassRuler(host, {
          width: 320,
          height: 204,
          tools: ['compass'],
          minimalLayout: true,
          hideStepBtns: true,
          showIntersectionTargets: false,
          locked,
          topOverlayHtml: topTip,
          canvasOverlayHtml: canvasTip,
          extraSvgBefore: refBarsSvg + baseSvg + savedArcs,
          presetCompass: {
            cx,
            cy: 146,
            r: 40,
            centerId: isA ? 'A' : 'B',
            startDeg: isA ? -75 : 105,
            arcColor: '#2C6AA0',
            showGuideCircle: false,
            showRotateHint: true,
            rotateHintDir: 'cw',
            labelParts: false,
            hideOnComplete: true,
            isCompleted: isDone
          },
          state: local.s2ShortCR,
          onUndo: () => {
            audio.tap();
            local.s2ShortCR = createEmptyCRState('compass');
            local.s2ShortPhase = Math.max(0, local.s2ShortPhase - 1);
            render();
          },
          onReset: () => {
            local.s2ShortPhase = 0;
            local.s2ShortCR = createEmptyCRState('compass');
            local.feedback = null;
            render();
          },
          onStateChange: () => {
            if (isDone(local.s2ShortCR)) {
              audio.pop();
              local.s2ShortCR = createEmptyCRState('compass');
              local.s2ShortPhase = isA ? 2 : 3;
            }
            local.feedback = null;
            render();
          }
        });
      } else {
        host.innerHTML = `
          <div class="cr-shell is-minimal">
            ${topTip}
            <div class="cr-canvas-plain">
              ${canvasTip}
              <svg class="cr-svg" viewBox="0 0 320 204" role="img" aria-label="短边作腰无法相交验证">
                ${refBarsSvg}
                ${baseSvg}
                ${savedArcs}
                ${gapProof}
                <g id="s2s-anim">
                  ${p === 0 ? buildRealisticCompassInnerSVG(22, 58, 46, 58, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 24, width: 320, height: 204 }) : ''}
                </g>
                ${p === 0 && !locked ? `<g id="s2s-tap-len" style="cursor:pointer;">${svgRedPulseTarget(62, 58)}</g>` : ''}
              </svg>
            </div>
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s2s-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s2s-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          </div>
        `;
        host.querySelector('#s2s-tap-len')?.addEventListener('click', () => {
          if (locked || local.s2ShortPhase !== 0) return;
          audio.tap();
          const layer = host.querySelector('#s2s-anim');
          animateCompassGlide(animState, layer, { cx: 22, cy: 58, r: 24, ang: 0 }, { cx: 22, cy: 58, r: 40, ang: 0 }, { width: 320, height: 204, duration: 240 }, () => {
            animateCompassGlide(animState, layer, { cx: 22, cy: 58, r: 40, ang: 0 }, { cx: 115, cy: 146, r: 40, ang: -75 }, { width: 320, height: 204, duration: 360 }, () => {
              audio.pop();
              local.s2ShortCR = createEmptyCRState('compass');
              local.s2ShortPhase = 1;
              render();
            });
          });
        });
        host.querySelector('#s2s-undo')?.addEventListener('click', () => {
          if (locked || local.s2ShortPhase === 0) return;
          audio.tap();
          local.s2ShortCR = createEmptyCRState('compass');
          local.s2ShortPhase = Math.max(0, local.s2ShortPhase - 1);
          render();
        });
        host.querySelector('#s2s-reset')?.addEventListener('click', () => {
          if (locked) return;
          audio.tap();
          local.s2ShortCR = createEmptyCRState('compass');
          local.s2ShortPhase = 0;
          render();
        });
      }
    }

    mainEl.querySelectorAll('[data-s2tab]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s2Tab = b.dataset.s2tab; render(); });
    });
    mainEl.querySelectorAll('[data-s2ans]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        if (isLong) local.s2LongAns = b.dataset.s2ans;
        else local.s2ShortAns = b.dataset.s2ans;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 2);

    const ready = longDone && shortDone && Boolean(local.s2LongAns && local.s2ShortAns);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: !longDone || !local.s2LongAns
        ? '请先完成「① 长边作腰」的画弧与选择'
        : '请切换到「② 短边作腰」完成画弧与选择',
      onCheck: () => {
        const ok = local.s2LongAns === '能' && local.s2ShortAns === '不能';
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 两种情况全部验证清楚！', msg: '以长线段作腰能围成三角形；两条短线段的长度和小于长线段时，两圆弧不能相交，所以不能围成。' };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: local.s2LongAns !== '能' ? '再看看「① 长边作腰」能不能围成' : '再看看「② 短边作腰」两弧之间有没有空隙',
            msg: '两圆弧相交在底边外才能围成三角形；两圆弧不相交（有空隙）就不能围成。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 3: 只有接触点，算三角形吗 (320×178，选项上移，4+4=8 共线相切)
     ========================================================================== */
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s3Phase;
    const needChoicePulse = p >= 3 && !local.s3Pick && !locked;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">三根直杆长 4厘米、4厘米、8厘米。以 8厘米作底、两根 4厘米作边，能围成三角形吗？</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="duo-method-card ${needChoicePulse ? 'b2-card-breathe' : ''}" style="gap:6px;padding:8px 11px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">这样的三根杆能围成三角形吗？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${['能围成', '不能围成'].map((v) => {
              let cls = local.s3Pick === v ? 'selected' : '';
              if (checked && local.s3Pick === v) cls = v === '不能围成' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:40px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>

        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '三角形的三个顶点不能在同一条直线上。看看两条弧的接触点落在哪里？') : ''}
      </div>
    `;

    const baseSvg = `
      <line x1="24" y1="34" x2="64" y2="34" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="24" cy="34" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="64" cy="34" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <text x="74" y="38" font-size="11" font-weight="800" fill="#9A6B19">短杆 4厘米</text>
      <line x1="16" y1="48" x2="304" y2="48" stroke="#E8DEC6" stroke-width="1.2"/>

      <line x1="120" y1="122" x2="200" y2="122" stroke="#173257" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="120" cy="122" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
      <text x="108" y="126" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">A</text>
      <circle cx="200" cy="122" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
      <text x="212" y="126" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">B</text>
      <text x="160" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569">底边 8厘米</text>
    `;

    const savedArcs = `
      ${p >= 2 ? `<path d="${svgArc(120, 122, 40, -90, 90)}" fill="none" stroke="#C88D2A" stroke-width="2.3" stroke-linecap="round"/>` : ''}
      ${p >= 3 ? `<path d="${svgArc(200, 122, 40, 90, 270)}" fill="none" stroke="#2C6AA0" stroke-width="2.3" stroke-linecap="round"/>` : ''}
    `;

    const tangentProof = p >= 3 ? `
      <circle class="cr-pt-pulse" cx="160" cy="122" r="10" fill="rgba(224,70,56,0.2)" stroke="#E04638" stroke-width="1.8"/>
      <circle cx="160" cy="122" r="4.2" fill="#E04638" stroke="#FFF" stroke-width="1.4"/>
      <rect x="96" y="54" width="128" height="22" rx="11" fill="#FEF2F2" stroke="#F4A89E" stroke-width="1.2"/>
      <text x="160" y="69" text-anchor="middle" font-size="11" font-weight="900" fill="#C93B2B">只在底边接触，围不成！</text>
    ` : '';

    let topTip = '';
    let canvasTip = '';
    if (p === 0) topTip = renderFloatTip('第一步', '点短杆红点，取 4厘米开口', { arrowPct: 22 });
    else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，绕 A 向右画半圆弧', { xPct: 50, yPct: 24, arrowPct: 42 });
    else if (p === 2) canvasTip = renderCanvasTip('第三步', '再绕 B 向左画半圆弧，看接触点在哪', { xPct: 52, yPct: 24, arrowPct: 58 });

    const host = mainEl.querySelector('#cr-host');
    if (p === 1 || p === 2) {
      const isA = p === 1;
      const cx = isA ? 120 : 200;
      const isDone = (st) => isA
        ? hasArcCoveringSpan(st, 120, 122, 40, -60, 60, 95)
        : hasArcCoveringSpan(st, 200, 122, 40, 120, 240, 95);
      mountCompassRuler(host, {
        width: 320,
        height: 178,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        showIntersectionTargets: false,
        locked,
        topOverlayHtml: topTip,
        canvasOverlayHtml: canvasTip,
        extraSvgBefore: baseSvg + savedArcs,
        presetCompass: {
          cx,
          cy: 122,
          r: 40,
          centerId: isA ? 'A' : 'B',
          startDeg: isA ? -75 : 105,
          arcColor: isA ? '#C88D2A' : '#2C6AA0',
          showGuideCircle: false,
          showRotateHint: true,
          rotateHintDir: 'cw',
          labelParts: false,
          hideOnComplete: true,
          isCompleted: isDone
        },
        state: local.s3CR,
        onUndo: () => {
          audio.tap();
          local.s3CR = createEmptyCRState('compass');
          local.s3Phase = Math.max(0, local.s3Phase - 1);
          render();
        },
        onReset: () => {
          local.s3Phase = 0;
          local.s3CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (isDone(local.s3CR)) {
            audio.pop();
            local.s3CR = createEmptyCRState('compass');
            local.s3Phase = isA ? 2 : 3;
          }
          local.feedback = null;
          render();
        }
      });
    } else {
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 178" role="img" aria-label="4、4、8厘米共线相切验证">
              ${baseSvg}
              ${savedArcs}
              ${tangentProof}
              <g id="s3-anim">
                ${p === 0 ? buildRealisticCompassInnerSVG(24, 34, 48, 34, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 24, width: 320, height: 178 }) : ''}
              </g>
              ${p === 0 && !locked ? `<g id="s3-tap-q" style="cursor:pointer;">${svgRedPulseTarget(64, 34)}</g>` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s3-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s3-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('#s3-tap-q')?.addEventListener('click', () => {
        if (locked || local.s3Phase !== 0) return;
        audio.tap();
        const layer = host.querySelector('#s3-anim');
        animateCompassGlide(animState, layer, { cx: 24, cy: 34, r: 24, ang: 0 }, { cx: 24, cy: 34, r: 40, ang: 0 }, { width: 320, height: 178, duration: 240 }, () => {
          animateCompassGlide(animState, layer, { cx: 24, cy: 34, r: 40, ang: 0 }, { cx: 120, cy: 122, r: 40, ang: -75 }, { width: 320, height: 178, duration: 360 }, () => {
            audio.pop();
            local.s3CR = createEmptyCRState('compass');
            local.s3Phase = 1;
            render();
          });
        });
      });
      host.querySelector('#s3-undo')?.addEventListener('click', () => {
        if (locked || local.s3Phase === 0) return;
        audio.tap();
        local.s3CR = createEmptyCRState('compass');
        local.s3Phase = Math.max(0, local.s3Phase - 1);
        render();
      });
      host.querySelector('#s3-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3CR = createEmptyCRState('compass');
        local.s3Phase = 0;
        render();
      });
    }

    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Pick = b.dataset.s3;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 3);

    const ready = local.s3Phase >= 3 && Boolean(local.s3Pick);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: local.s3Phase < 3 ? '请先按步骤用圆规画两条半圆弧观察接触点' : '请在上方选择「能围成」或「不能围成」',
      onCheck: () => {
        const ok = local.s3Pick === '不能围成';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 发现了关键临界规律！', msg: '4 + 4 = 8，两条弧只在底边上的一点接触，没有围成三角形。三角形任意两边的长度之和必须大于第三边。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看唯一的接触点落在了哪里', msg: '两条弧虽然接触，但接触点刚好落在了底边上，三点共线围不成三角形。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 4: 理知识｜用尺规作三角形 (A, A, B, 多选 A&B)
     ========================================================================== */
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const singleQs = [
      {
        stem: '(1) 作好一条与底边等长的线段后，怎样找第三个顶点？',
        ans: 'A',
        opts: [
          { id: 'A', text: 'A. 以底边两端点为针尖，分别按另外两条边的长度画弧，找交点。' },
          { id: 'B', text: 'B. 在底边上随意选一个点。' }
        ]
      },
      {
        stem: '(2) 作等腰三角形时，圆规画两条用于寻找顶点的弧，开口应当怎样？',
        ans: 'A',
        opts: [
          { id: 'A', text: 'A. 根据两条腰的长度，保持相同开口。' },
          { id: 'B', text: 'B. 两次开口必须不同。' }
        ]
      },
      {
        stem: '(3) 三条线段的长度分别为3厘米、4厘米和7厘米，能围成三角形吗？',
        ans: 'B',
        opts: [{ id: 'A', text: 'A. 能' }, { id: 'B', text: 'B. 不能' }]
      }
    ];
    const q4Opts = [
      { id: 'A', text: 'A. 1厘米和3厘米', ok: true },
      { id: 'B', text: 'B. 2厘米和2厘米', ok: true },
      { id: 'C', text: 'C. 1厘米和2厘米', ok: false },
      { id: 'D', text: 'D. 2厘米和3厘米', ok: false }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">选择正确的说法。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${singleQs.map((q, i) => `
          <div class="duo-method-card" style="gap:7px;">
            <div style="font-size:13.5px;font-weight:800;color:#172B46;">${q.stem}</div>
            ${q.opts.map((o) => {
              const cur = local.s4Picks[i];
              let cls = cur === o.id ? 'is-sel' : '';
              if (checked && cur === o.id) cls = o.id === q.ans ? 'is-ok' : 'is-err';
              return `<button class="b1-check-opt ${cls}" data-s4="${i}:${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
            }).join('')}
          </div>
        `).join('')}

        <div class="duo-method-card" style="gap:7px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">(4) 一个三角形周长是7厘米，其中一条边长3厘米，另外两条边是整厘米数。选出所有可能的另外两条边（多选）。</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
            ${q4Opts.map((o) => {
              const sel = local.s4Multi.includes(o.id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = o.ok ? 'is-ok' : 'is-err';
              return `
                <button class="b1-check-opt ${cls}" data-s4m="${o.id}" type="button" style="padding:8px 9px;font-size:12.5px;" ${locked ? 'disabled' : ''}>
                  <span class="b1-check-box">${sel ? '✓' : ''}</span>
                  <span>${o.text}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '第三个顶点到两个底边端点的距离分别等于另外两条边。任意两边之和要大于第三边；第 4 问还要保证三边总长是 7 厘米。') : ''}
      </div>
    `;
    mainEl.querySelectorAll('[data-s4]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const [i, v] = b.dataset.s4.split(':');
        local.s4Picks[Number(i)] = v;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s4m]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const id = b.dataset.s4m;
        const idx = local.s4Multi.indexOf(id);
        if (idx >= 0) local.s4Multi.splice(idx, 1);
        else local.s4Multi.push(id);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 4);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s4Picks.every(Boolean) && local.s4Multi.length > 0,
      missingMsg: '请完成全部 4 道小题',
      onCheck: () => {
        const sOk = singleQs.every((q, i) => local.s4Picks[i] === q.ans);
        const mOk = local.s4Multi.length === 2 && local.s4Multi.includes('A') && local.s4Multi.includes('B');
        const ok = sOk && mOk;
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 规律与应用全对！', msg: '先作底边，再按另外两边长度画弧找交点并连边。任意两边之和必须大于第三边；周长 7 厘米且有一边 3 厘米时，可以是 3、3、1 或 3、2、2。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的小题', msg: '检查任意两条较短边之和是否大于最长边；第 4 问还要同时满足总和等于 7 厘米。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => {
        local.s4Multi = local.s4Multi.filter((x) => x === 'A' || x === 'B');
        local.feedback = null;
        render();
      }
    });
  }

  /* ==========================================================================
     Step 5: 做练习第 1 题｜设计等腰窗花 (320×205 -> 320×302 on proof!)
     长线段=74, 短线段=56; A(132,174) B(188,174) C(160,105.5) — generous L/R margin!
     Phases: 0=量短底 -> 1=点A画底AB -> 2=量长斜边 -> 3=点A放圆规 -> 4=A画弧 -> 5=点B移圆规 -> 6=B画弧 -> 7=点C连边 -> 8=完成
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s5Phase;
    const L_LEG = 74, L_BASE = 56;
    const Y_LONG = 44, Y_SHORT = 68;
    const A = { x: 132, y: 186 }, B = { x: 188, y: 186 };
    const C = { x: 160, y: 186 - Math.sqrt(L_LEG * L_LEG - 28 * 28) }; // 117.5
    const angA = (Math.atan2(C.y - A.y, C.x - A.x) * 180) / Math.PI; // -67.77°
    const angB = (Math.atan2(C.y - B.y, C.x - B.x) * 180) / Math.PI; // -112.23°
    const svgH = locked ? 316 : 218;

    const proofEdges = [
      { label: 'CA', color: '#C88D2A', x1: C.x, y1: C.y, x2: A.x, y2: A.y },
      { label: 'CB', color: '#D97706', x1: C.x, y1: C.y, x2: B.x, y2: B.y },
      { label: 'AB', color: '#2C6AA0', x1: A.x, y1: A.y, x2: B.x, y2: B.y }
    ];
    const proofOpts = { alignX: 88, dividerY: 216, rowStartY: 242, rowGap: 24, equalEndCount: 2, caption: '两条腰一样长' };

    const staticSvg = `
      <!-- Top reference segments (always preserved!) -->
      <line x1="24" y1="${Y_LONG}" x2="${24 + L_LEG}" y2="${Y_LONG}" stroke="#C88D2A" stroke-width="${p >= 3 ? 3.8 : 3.2}" stroke-linecap="round"/>
      <circle cx="24" cy="${Y_LONG}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="${24 + L_LEG}" cy="${Y_LONG}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <text x="${24 + L_LEG + 15}" y="${Y_LONG + 4}" font-size="11" font-weight="800" fill="#9A6B19">长线段（斜边）</text>

      <line x1="24" y1="${Y_SHORT}" x2="${24 + L_BASE}" y2="${Y_SHORT}" stroke="#2C6AA0" stroke-width="${p === 1 ? 3.8 : 3.2}" stroke-linecap="round"/>
      <circle cx="24" cy="${Y_SHORT}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="${24 + L_BASE}" cy="${Y_SHORT}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <text x="${24 + L_BASE + 15}" y="${Y_SHORT + 4}" font-size="11" font-weight="800" fill="#2C6AA0">短线段（底边）</text>
      <line x1="16" y1="82" x2="304" y2="82" stroke="#E8DEC6" stroke-width="1.2"/>

      <!-- Baseline ray from A (B hidden until p >= 2!) -->
      <line x1="${A.x}" y1="${A.y}" x2="286" y2="${A.y}" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>
      <line id="s5-base-live" x1="${A.x}" y1="${A.y}" x2="${p >= 2 ? B.x : A.x}" y2="${A.y}" stroke="${p >= 8 ? '#237A4B' : '#2C6AA0'}" stroke-width="3.2" stroke-linecap="round"/>
      ${p >= 2 ? `
        <path d="${svgArc(A.x, A.y, L_BASE, -14, 14)}" fill="none" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="3.5 3" stroke-linecap="round"/>
        <circle cx="${B.x}" cy="${B.y}" r="4.1" fill="${p === 6 ? '#C88D2A' : (p >= 8 ? '#237A4B' : '#173257')}" stroke="#FFF" stroke-width="1.4"/>
        <text x="${B.x}" y="${B.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="${p >= 8 ? '#237A4B' : '#172B46'}">B</text>
      ` : ''}
      <circle cx="${A.x}" cy="${A.y}" r="4.1" fill="${p === 4 ? '#C88D2A' : '#173257'}" stroke="#FFF" stroke-width="1.4"/>
      <text x="${A.x}" y="${A.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">A</text>
    `;

    const savedArcs = `
      ${p >= 5 ? `<path d="${svgArc(A.x, A.y, L_LEG, angA - 16, -10)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 7 ? `<path d="${svgArc(B.x, B.y, L_LEG, -170, angB + 16)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTri = p >= 8 ? `
      <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y.toFixed(1)}" fill="rgba(35,122,75,0.12)" stroke="${locked ? '#94A3B8' : '#237A4B'}" stroke-width="${locked ? 2.2 : 3}" stroke-linejoin="round"/>
      <circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="4.3" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="${C.x}" y="${(C.y - 10).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">C</text>
    ` : (p === 7 ? `
      <line id="s5-side-ca" x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${C.x}" y2="${C.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <line id="s5-side-cb" x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${C.x}" y2="${C.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <text x="${C.x}" y="${(C.y - 16).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#C93B2B">C</text>
    ` : '');

    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (p === 0) topTip = renderFloatTip('第一步', '点击短线段红点，量出底边长', { arrowPct: 26 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '点击 A 点，画出底边', { xPct: 48, yPct: 54, arrowPct: 40 });
      else if (p === 2) topTip = renderFloatTip('第三步', '点击长线段红点，量出斜边长', { arrowPct: 32 });
      else if (p === 3) canvasTip = renderCanvasTip('第四步', '点击 A 点，放置圆规', { xPct: 48, yPct: 54, arrowPct: 40 });
      else if (p === 4) canvasTip = renderCanvasTip('第五步', '按住蓝色笔尖，沿箭头向上画弧', { xPct: 58, yPct: 38, arrowPct: 56 });
      else if (p === 5) canvasTip = renderCanvasTip('第六步', '点击 B 点，移动圆规', { xPct: 60, yPct: 37, arrowPct: 48 });
      else if (p === 6) canvasTip = renderCanvasTip('第七步', '拖动笔尖，直到两段圆弧相交', { xPct: 52, yPct: 38, arrowPct: 42 });
      else if (p === 7) canvasTip = renderCanvasTip('第八步', '点击交点 C，连接三角形', { xPct: 50, yPct: 32, arrowPct: 50 });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用长线段作两条斜边，短线段作底边，画一个等腰三角形。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '先用短线段画出底边 AB，再量出长线段的长度，分别以 A、B 为针尖画两段相交的圆弧找交点 C。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 4 || p === 6) {
      const isA = p === 4;
      const cx = isA ? A.x : B.x;
      const targetAng = isA ? angA - 2 : angB + 2;
      mountCompassRuler(host, {
        width: 320,
        height: 218,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        showIntersectionTargets: false,
        locked,
        topOverlayHtml: topTip,
        canvasOverlayHtml: canvasTip,
        extraSvgBefore: staticSvg + savedArcs,
        presetCompass: {
          cx,
          cy: A.y,
          r: L_LEG,
          centerId: isA ? 'A' : 'B',
          startDeg: isA ? -10 : -170,
          arcColor: '#C88D2A',
          showGuideCircle: false,
          showRotateHint: true,
          rotateHintDir: isA ? 'ccw' : 'cw',
          labelParts: false,
          hideOnComplete: true,
          isCompleted: (st) => hasArcCoveringAngles(st, cx, A.y, L_LEG, [targetAng], { angleTol: 9 })
        },
        state: local.s5CR,
        onUndo: () => {
          audio.tap();
          local.s5CR = createEmptyCRState('compass');
          local.s5Phase = Math.max(0, local.s5Phase - 1);
          local.feedback = null;
          render();
        },
        onReset: () => {
          local.s5Phase = 0;
          local.s5CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (hasArcCoveringAngles(local.s5CR, cx, A.y, L_LEG, [targetAng], { angleTol: 9 })) {
            audio.pop();
            local.s5CR = createEmptyCRState('compass');
            local.s5Phase = isA ? 5 : 7;
          }
          local.feedback = null;
          render();
        }
      });
    } else {
      let restingCompass = '';
      if (p === 0) restingCompass = buildRealisticCompassInnerSVG(24, Y_SHORT, 50, Y_SHORT, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 26, width: 320, height: svgH });
      else if (p === 1) restingCompass = buildRealisticCompassInnerSVG(24, Y_SHORT, 24 + L_BASE, Y_SHORT, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_BASE, width: 320, height: svgH });
      else if (p === 2) restingCompass = buildRealisticCompassInnerSVG(24, Y_LONG, 54, Y_LONG, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 30, width: 320, height: svgH });
      else if (p === 3) restingCompass = buildRealisticCompassInnerSVG(24, Y_LONG, 24 + L_LEG, Y_LONG, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LEG, width: 320, height: svgH });
      else if (p === 5) {
        const rad = ((angA - 6) * Math.PI) / 180;
        restingCompass = buildRealisticCompassInnerSVG(A.x, A.y, A.x + L_LEG * Math.cos(rad), A.y + L_LEG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LEG, width: 320, height: svgH });
      }

      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="设计等腰窗花三角形">
              ${staticSvg}
              ${savedArcs}
              ${doneTri}
              <g id="s5-anim" pointer-events="none">${restingCompass}</g>
              ${p === 0 && !locked ? `<g id="s5-tap-short" style="cursor:pointer;">${svgRedPulseTarget(24 + L_BASE, Y_SHORT)}</g>` : ''}
              ${p === 1 && !locked ? `<g id="s5-tap-a-base" style="cursor:pointer;">${svgRedPulseTarget(A.x, A.y)}</g>` : ''}
              ${p === 2 && !locked ? `<g id="s5-tap-long" style="cursor:pointer;">${svgRedPulseTarget(24 + L_LEG, Y_LONG)}</g>` : ''}
              ${p === 3 && !locked ? `<g id="s5-tap-a-leg" style="cursor:pointer;">${svgRedPulseTarget(A.x, A.y)}</g>` : ''}
              ${p === 5 && !locked ? `<g id="s5-tap-b" style="cursor:pointer;">${svgRedPulseTarget(B.x, B.y)}</g>` : ''}
              ${p === 7 && !locked ? `<g id="s5-tap-c" style="cursor:pointer;">${svgRedPulseTarget(C.x, C.y)}</g>` : ''}
              ${locked ? `<g id="s5-proof-layer">${local.s5ProofAnim === 'play' ? renderTriangleProofFrameSVG(proofEdges, 0, proofOpts) : renderTriangleProofFrameSVG(proofEdges, 3000, proofOpts)}</g>` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s5-undo" type="button" ${p === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s5-reset" type="button" ${p === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      if (locked && local.s5ProofAnim === 'play') {
        local.s5ProofAnim = 'done';
        animateTriangleProof(animState, host.querySelector('#s5-proof-layer'), proofEdges, proofOpts);
      }

      const layer = host.querySelector('#s5-anim');
      host.querySelector('#s5-tap-short')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 0) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: Y_SHORT, r: 26, ang: 0 }, { cx: 24, cy: Y_SHORT, r: L_BASE, ang: 0 }, { width: 320, height: 218, duration: 240 }, () => {
          audio.pop(); local.s5Phase = 1; render();
        });
      });
      host.querySelector('#s5-tap-a-base')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 1) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: Y_SHORT, r: L_BASE, ang: 0 }, { cx: A.x, cy: A.y, r: L_BASE, ang: 0 }, { width: 320, height: 218, duration: 360 }, () => {
          animateStraightedgeDraw(animState, host.querySelector('#s5-base-live'), A.x, A.y, B.x, B.y, { duration: 240 }, () => {
            audio.pop(); local.s5Phase = 2; render();
          });
        });
      });
      host.querySelector('#s5-tap-long')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 2) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: Y_LONG, r: 30, ang: 0 }, { cx: 24, cy: Y_LONG, r: L_LEG, ang: 0 }, { width: 320, height: 218, duration: 240 }, () => {
          audio.pop(); local.s5Phase = 3; render();
        });
      });
      host.querySelector('#s5-tap-a-leg')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 3) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: Y_LONG, r: L_LEG, ang: 0 }, { cx: A.x, cy: A.y, r: L_LEG, ang: -10 }, { width: 320, height: 218, duration: 360 }, () => {
          audio.pop(); local.s5CR = createEmptyCRState('compass'); local.s5Phase = 4; render();
        });
      });
      host.querySelector('#s5-tap-b')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 5) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L_LEG, ang: angA - 6 }, { cx: B.x, cy: B.y, r: L_LEG, ang: -170 }, { width: 320, height: 218, duration: 360 }, () => {
          audio.pop(); local.s5CR = createEmptyCRState('compass'); local.s5Phase = 6; render();
        });
      });
      host.querySelector('#s5-tap-c')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 7) return;
        audio.tap();
        animateTwoSidesConnect(animState, host.querySelector('#s5-side-ca'), host.querySelector('#s5-side-cb'), C, A, B, () => {
          audio.pop(); local.s5Phase = 8; render();
        });
      });
      host.querySelector('#s5-undo')?.addEventListener('click', () => {
        if (locked || local.s5Phase === 0) return;
        audio.tap(); local.s5CR = createEmptyCRState('compass'); local.s5Phase = Math.max(0, local.s5Phase - 1); render();
      });
      host.querySelector('#s5-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap(); local.s5CR = createEmptyCRState('compass'); local.s5Phase = 0; render();
      });
    }

    bindHint(mainEl, 5);
    const ready = local.s5Phase >= 8;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示量出底边与斜边、画两段圆弧，并点交点 C 完成等腰三角形',
      onCheck: () => {
        recordResult(5, true);
        audio.correct();
        local.s5ProofAnim = 'play';
        local.feedback = {
          ok: true,
          head: '✦ 两条金色的腰一样长！',
          msg: '两条斜边一样长，它们就是等腰三角形的两条腰。你画出的正是一个等腰三角形！'
        };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 6: 做练习第 2 题｜机器人三角支架 (320×210 -> 320×328 on proof!)
     长=100, 中=80, 短=60 (左侧对齐同比例，支持左右镜像两种画法！)
     A(110,184) B(210,184). mid-left -> C(174,136); short-left -> C(146,136)
     Phases: 0=量长底 -> 1=点A画底 -> 2=任选中/短 -> 3=点A放圆规 -> 4=A画弧 -> 5=量另一斜边 -> 6=点B移圆规 -> 7=B画弧 -> 8=点C连边 -> 9=完成
     ========================================================================== */
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s6Phase;
    const isMidFirst = local.s6FirstSide !== 'short';
    const Y_LONG = 44, Y_MID = 66, Y_SHORT = 88;
    const A = { x: 110, y: 196 }, B = { x: 210, y: 196 };
    const rA = isMidFirst ? 80 : 60;
    const rB = isMidFirst ? 60 : 80;
    const C = { x: isMidFirst ? 174 : 146, y: 148 };
    const angA = isMidFirst ? -36.87 : -53.13;
    const angB = isMidFirst ? -126.87 : -143.13;
    const firstBarY = isMidFirst ? Y_MID : Y_SHORT;
    const secondBarY = isMidFirst ? Y_SHORT : Y_MID;
    const firstCol = isMidFirst ? '#2C6AA0' : '#C88D2A';
    const secondCol = isMidFirst ? '#C88D2A' : '#2C6AA0';
    const svgH = locked ? 340 : 222;

    // Proof edges dynamically match whichever mirror orientation the child drew!
    const proofEdges = [
      { label: 'AB', refLabel: '长', color: '#173257', x1: A.x, y1: A.y, x2: B.x, y2: B.y },
      isMidFirst
        ? { label: 'CA', refLabel: '中', color: '#2C6AA0', x1: C.x, y1: C.y, x2: A.x, y2: A.y }
        : { label: 'CB', refLabel: '中', color: '#2C6AA0', x1: C.x, y1: C.y, x2: B.x, y2: B.y },
      isMidFirst
        ? { label: 'CB', refLabel: '短', color: '#C88D2A', x1: C.x, y1: C.y, x2: B.x, y2: B.y }
        : { label: 'CA', refLabel: '短', color: '#C88D2A', x1: C.x, y1: C.y, x2: A.x, y2: A.y }
    ];
    const proofOpts = { alignX: 84, dividerY: 218, rowStartY: 246, rowGap: 32, equalEndCount: 0, refCompare: true };

    const staticSvg = `
      <!-- 3 left-aligned reference bars at identical scale (NO redundant text buttons!) -->
      <line x1="24" y1="${Y_LONG}" x2="124" y2="${Y_LONG}" stroke="#173257" stroke-width="${p === 1 ? 3.8 : 3.2}" stroke-linecap="round"/>
      <circle cx="24" cy="${Y_LONG}" r="3.3" fill="#173257" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="124" cy="${Y_LONG}" r="3.3" fill="#173257" stroke="#FFF" stroke-width="1.2"/>
      <text x="142" y="${Y_LONG + 4}" font-size="11" font-weight="800" fill="#172B46">长（底边）</text>

      <line x1="24" y1="${Y_MID}" x2="104" y2="${Y_MID}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="24" cy="${Y_MID}" r="3.3" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="104" cy="${Y_MID}" r="3.3" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <text x="122" y="${Y_MID + 4}" font-size="11" font-weight="800" fill="#2C6AA0">中线段</text>

      <line x1="24" y1="${Y_SHORT}" x2="84" y2="${Y_SHORT}" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="24" cy="${Y_SHORT}" r="3.3" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="84" cy="${Y_SHORT}" r="3.3" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <text x="102" y="${Y_SHORT + 4}" font-size="11" font-weight="800" fill="#9A6B19">短线段</text>

      <line x1="16" y1="102" x2="304" y2="102" stroke="#E8DEC6" stroke-width="1.2"/>

      <!-- Baseline ray from A (B hidden until p >= 2!) -->
      <line x1="${A.x}" y1="${A.y}" x2="288" y2="${A.y}" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>
      <line id="s6-base-live" x1="${A.x}" y1="${A.y}" x2="${p >= 2 ? B.x : A.x}" y2="${A.y}" stroke="${p >= 9 ? '#237A4B' : '#173257'}" stroke-width="3.2" stroke-linecap="round"/>
      ${p >= 2 ? `
        <path d="${svgArc(A.x, A.y, 100, -12, 12)}" fill="none" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="3.5 3" stroke-linecap="round"/>
        <circle cx="${B.x}" cy="${B.y}" r="4.1" fill="${p === 7 ? '#C88D2A' : (p >= 9 ? '#237A4B' : '#173257')}" stroke="#FFF" stroke-width="1.4"/>
        <text x="${B.x}" y="${B.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">B</text>
      ` : ''}
      <circle cx="${A.x}" cy="${A.y}" r="4.1" fill="${p === 4 ? '#C88D2A' : '#173257'}" stroke="#FFF" stroke-width="1.4"/>
      <text x="${A.x}" y="${A.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">A</text>
    `;

    const savedArcs = `
      ${p >= 5 ? `<path d="${svgArc(A.x, A.y, rA, angA - 18, -8)}" fill="none" stroke="${firstCol}" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 8 ? `<path d="${svgArc(B.x, B.y, rB, -172, angB + 18)}" fill="none" stroke="${secondCol}" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTri = p >= 9 ? `
      <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="rgba(35,122,75,0.12)" stroke="${locked ? '#94A3B8' : '#237A4B'}" stroke-width="${locked ? 2.2 : 3}" stroke-linejoin="round"/>
      <circle cx="${C.x}" cy="${C.y}" r="4.3" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="${C.x}" y="${C.y - 10}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">C</text>
    ` : (p === 8 ? `
      <line id="s6-side-ca" x1="${C.x}" y1="${C.y}" x2="${C.x}" y2="${C.y}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <line id="s6-side-cb" x1="${C.x}" y1="${C.y}" x2="${C.x}" y2="${C.y}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <text x="${C.x}" y="${C.y - 16}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#C93B2B">C</text>
    ` : '');

    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (p === 0) topTip = renderFloatTip('第一步', '点击长线段红点，量出底边长', { arrowPct: 38 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '点击 A 点，画出底边', { xPct: 44, yPct: 58, arrowPct: 36 });
      else if (p === 2) topTip = renderFloatTip('第三步', '点击中或短线段红点，任选一条斜边', { arrowPct: 32 });
      else if (p === 3) canvasTip = renderCanvasTip('第四步', '点击 A 点，放置圆规', { xPct: 44, yPct: 58, arrowPct: 36 });
      else if (p === 4) canvasTip = renderCanvasTip('第五步', '拖动蓝色笔尖，沿箭头向上画弧', { xPct: 56, yPct: 42, arrowPct: 54 });
      else if (p === 5) topTip = renderFloatTip('第六步', `点击${isMidFirst ? '短' : '中'}线段红点，量出另一条斜边`, { arrowPct: isMidFirst ? 28 : 34 });
      else if (p === 6) canvasTip = renderCanvasTip('第七步', '点击 B 点，移动圆规', { xPct: 62, yPct: 58, arrowPct: 58 });
      else if (p === 7) canvasTip = renderCanvasTip('第八步', '拖动笔尖，直到两段圆弧相交', { xPct: 52, yPct: 42, arrowPct: 44 });
      else if (p === 8) canvasTip = renderCanvasTip('第九步', '点击交点 C，连接三角形', { xPct: 52, yPct: 38, arrowPct: isMidFirst ? 54 : 44 });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">机器人需要一个三角形支架。用下面三条线段作它的三条边，最长的一条作底边。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '先用最长线段画底边 AB，再分别量出中线段和短线段的长度画弧找交点 C，左右两种顺序都可以。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 4 || p === 7) {
      const isA = p === 4;
      const cx = isA ? A.x : B.x;
      const r = isA ? rA : rB;
      const targetAng = isA ? angA - 2 : angB + 2;
      mountCompassRuler(host, {
        width: 320,
        height: 222,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        showIntersectionTargets: false,
        locked,
        topOverlayHtml: topTip,
        canvasOverlayHtml: canvasTip,
        extraSvgBefore: staticSvg + savedArcs,
        presetCompass: {
          cx,
          cy: A.y,
          r,
          centerId: isA ? 'A' : 'B',
          startDeg: isA ? -8 : -172,
          arcColor: isA ? firstCol : secondCol,
          showGuideCircle: false,
          showRotateHint: true,
          rotateHintDir: isA ? 'ccw' : 'cw',
          labelParts: false,
          hideOnComplete: true,
          isCompleted: (st) => hasArcCoveringAngles(st, cx, A.y, r, [targetAng], { angleTol: 9 })
        },
        state: local.s6CR,
        onUndo: () => {
          audio.tap();
          local.s6CR = createEmptyCRState('compass');
          local.s6Phase = Math.max(0, local.s6Phase - 1);
          local.feedback = null;
          render();
        },
        onReset: () => {
          local.s6Phase = 0;
          local.s6FirstSide = '';
          local.s6CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (hasArcCoveringAngles(local.s6CR, cx, A.y, r, [targetAng], { angleTol: 9 })) {
            audio.pop();
            local.s6CR = createEmptyCRState('compass');
            local.s6Phase = isA ? 5 : 8;
          }
          local.feedback = null;
          render();
        }
      });
    } else {
      let restingCompass = '';
      if (p === 0) restingCompass = buildRealisticCompassInnerSVG(24, Y_LONG, 56, Y_LONG, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 32, width: 320, height: svgH });
      else if (p === 1) restingCompass = buildRealisticCompassInnerSVG(24, Y_LONG, 124, Y_LONG, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 100, width: 320, height: svgH });
      else if (p === 3) restingCompass = buildRealisticCompassInnerSVG(24, firstBarY, 24 + rA, firstBarY, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: rA, width: 320, height: svgH });
      else if (p === 5) restingCompass = buildRealisticCompassInnerSVG(24, secondBarY, 50, secondBarY, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 26, width: 320, height: svgH });
      else if (p === 6) restingCompass = buildRealisticCompassInnerSVG(24, secondBarY, 24 + rB, secondBarY, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: rB, width: 320, height: svgH });

      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="三边不等机器人三角支架作图">
              ${staticSvg}
              ${savedArcs}
              ${doneTri}
              <g id="s6-anim" pointer-events="none">${restingCompass}</g>
              ${p === 0 && !locked ? `<g id="s6-tap-long" style="cursor:pointer;">${svgRedPulseTarget(124, Y_LONG)}</g>` : ''}
              ${p === 1 && !locked ? `<g id="s6-tap-a-base" style="cursor:pointer;">${svgRedPulseTarget(A.x, A.y)}</g>` : ''}
              ${p === 2 && !locked ? `
                <g data-s6pick="mid" style="cursor:pointer;">${svgRedPulseTarget(104, Y_MID, { hitR: 22 })}</g>
                <g data-s6pick="short" style="cursor:pointer;">${svgRedPulseTarget(84, Y_SHORT, { hitR: 22 })}</g>
              ` : ''}
              ${p === 3 && !locked ? `<g id="s6-tap-a-leg" style="cursor:pointer;">${svgRedPulseTarget(A.x, A.y)}</g>` : ''}
              ${p === 5 && !locked ? `<g id="s6-tap-second" style="cursor:pointer;">${svgRedPulseTarget(24 + rB, secondBarY)}</g>` : ''}
              ${p === 6 && !locked ? `<g id="s6-tap-b-leg" style="cursor:pointer;">${svgRedPulseTarget(B.x, B.y)}</g>` : ''}
              ${p === 8 && !locked ? `<g id="s6-tap-c" style="cursor:pointer;">${svgRedPulseTarget(C.x, C.y)}</g>` : ''}
              ${locked ? `<g id="s6-proof-layer">${local.s6ProofAnim === 'play' ? renderTriangleProofFrameSVG(proofEdges, 0, proofOpts) : renderTriangleProofFrameSVG(proofEdges, 3000, proofOpts)}</g>` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s6-undo" type="button" ${p === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s6-reset" type="button" ${p === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      if (locked && local.s6ProofAnim === 'play') {
        local.s6ProofAnim = 'done';
        animateTriangleProof(animState, host.querySelector('#s6-proof-layer'), proofEdges, proofOpts);
      }

      const layer = host.querySelector('#s6-anim');
      host.querySelector('#s6-tap-long')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 0) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: Y_LONG, r: 32, ang: 0 }, { cx: 24, cy: Y_LONG, r: 100, ang: 0 }, { width: 320, height: 222, duration: 240 }, () => {
          audio.pop(); local.s6Phase = 1; render();
        });
      });
      host.querySelector('#s6-tap-a-base')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 1) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: Y_LONG, r: 100, ang: 0 }, { cx: A.x, cy: A.y, r: 100, ang: 0 }, { width: 320, height: 222, duration: 360 }, () => {
          animateStraightedgeDraw(animState, host.querySelector('#s6-base-live'), A.x, A.y, B.x, B.y, { duration: 250 }, () => {
            audio.pop(); local.s6Phase = 2; render();
          });
        });
      });
      host.querySelectorAll('[data-s6pick]').forEach((el) => {
        el.addEventListener('click', () => {
          if (locked || local.s6Phase !== 2) return;
          audio.tap();
          const side = el.dataset.s6pick;
          local.s6FirstSide = side;
          const rChosen = side === 'mid' ? 80 : 60;
          const yChosen = side === 'mid' ? Y_MID : Y_SHORT;
          animateCompassGlide(animState, layer, { cx: 24, cy: yChosen, r: 24, ang: 0 }, { cx: 24, cy: yChosen, r: rChosen, ang: 0 }, { width: 320, height: 222, duration: 240 }, () => {
            audio.pop(); local.s6Phase = 3; render();
          });
        });
      });
      host.querySelector('#s6-tap-a-leg')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 3) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: firstBarY, r: rA, ang: 0 }, { cx: A.x, cy: A.y, r: rA, ang: -8 }, { width: 320, height: 222, duration: 360 }, () => {
          audio.pop(); local.s6CR = createEmptyCRState('compass'); local.s6Phase = 4; render();
        });
      });
      host.querySelector('#s6-tap-second')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 5) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: secondBarY, r: 26, ang: 0 }, { cx: 24, cy: secondBarY, r: rB, ang: 0 }, { width: 320, height: 222, duration: 240 }, () => {
          audio.pop(); local.s6Phase = 6; render();
        });
      });
      host.querySelector('#s6-tap-b-leg')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 6) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 24, cy: secondBarY, r: rB, ang: 0 }, { cx: B.x, cy: B.y, r: rB, ang: -172 }, { width: 320, height: 222, duration: 360 }, () => {
          audio.pop(); local.s6CR = createEmptyCRState('compass'); local.s6Phase = 7; render();
        });
      });
      host.querySelector('#s6-tap-c')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 8) return;
        audio.tap();
        animateTwoSidesConnect(animState, host.querySelector('#s6-side-ca'), host.querySelector('#s6-side-cb'), C, A, B, () => {
          audio.pop(); local.s6Phase = 9; render();
        });
      });
      host.querySelector('#s6-undo')?.addEventListener('click', () => {
        if (locked || local.s6Phase === 0) return;
        audio.tap();
        local.s6CR = createEmptyCRState('compass');
        local.s6Phase = Math.max(0, local.s6Phase - 1);
        if (local.s6Phase <= 2) local.s6FirstSide = '';
        render();
      });
      host.querySelector('#s6-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s6CR = createEmptyCRState('compass');
        local.s6Phase = 0;
        local.s6FirstSide = '';
        render();
      });
    }

    bindHint(mainEl, 6);
    const ready = local.s6Phase >= 9;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示用三条线段完成底边、双弧与三角形连接',
      onCheck: () => {
        recordResult(6, true);
        audio.correct();
        local.s6ProofAnim = 'play';
        local.feedback = {
          ok: true,
          head: '✦ 每条边都与对应参考线段一样长！',
          msg: '三条边分别与给出的三条线段一样长。改变圆规的开口，就能画出不同长度的边。'
        };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 7: 做练习第 3 题｜奥林匹斯三角徽章 (320×205 -> 320×302 on proof!)
     Outer A(70,180) B(250,180) C(160,24.1), Inner DE: D(115,180) E(205,180) len=90, F(160,102.1)
     Phases: 0=点E量DE -> 1=D画弧 -> 2=点E移圆规 -> 3=E画弧 -> 4=点F连边 -> 5=完成
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s7Phase;
    const cY = 180 - 90 * SQRT3; // 24.12
    const D = { x: 115, y: 180 }, E = { x: 205, y: 180 }, F = { x: 160, y: 180 - 45 * SQRT3 };
    const L = 90;
    const svgH = locked ? 302 : 205;

    const proofEdges = [
      { label: 'FD', color: '#C88D2A', x1: F.x, y1: F.y, x2: D.x, y2: D.y },
      { label: 'FE', color: '#1F9D63', x1: F.x, y1: F.y, x2: E.x, y2: E.y },
      { label: 'DE', color: '#2C6AA0', x1: D.x, y1: D.y, x2: E.x, y2: E.y }
    ];
    const proofOpts = { alignX: 82, dividerY: 204, rowStartY: 230, rowGap: 24, equalEndCount: 3, caption: '小三角形三边等长' };

    const staticSvg = `
      <!-- Outer large equilateral triangle ABC (thin slate-blue, non-interactive!) -->
      <polygon points="70,180 250,180 160,${cY.toFixed(1)}"
        fill="rgba(100,116,139,0.04)" stroke="#64748B" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="70" cy="180" r="3" fill="#64748B" stroke="#FFF" stroke-width="1.1"/>
      <text x="58" y="189" font-size="11.5" font-weight="800" fill="#475569">A</text>
      <circle cx="250" cy="180" r="3" fill="#64748B" stroke="#FFF" stroke-width="1.1"/>
      <text x="256" y="189" font-size="11.5" font-weight="800" fill="#475569">B</text>
      <circle cx="160" cy="${cY.toFixed(1)}" r="3" fill="#64748B" stroke="#FFF" stroke-width="1.1"/>
      <text x="160" y="${(cY - 8).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">C</text>

      <!-- Golden base segment DE -->
      <line x1="${D.x}" y1="${D.y}" x2="${E.x}" y2="${E.y}" stroke="${p >= 5 ? '#237A4B' : '#C88D2A'}" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="${D.x}" cy="${D.y}" r="4.2" fill="${p === 0 || p === 1 ? '#C88D2A' : (p >= 5 ? '#237A4B' : '#173257')}" stroke="#FFF" stroke-width="1.4"/>
      <text x="${D.x}" y="${D.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#9A6B19">D</text>
      <circle cx="${E.x}" cy="${E.y}" r="4.2" fill="${p === 3 ? '#C88D2A' : (p >= 5 ? '#237A4B' : '#9A6B19')}" stroke="#FFF" stroke-width="1.4"/>
      <text x="${E.x}" y="${E.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#9A6B19">E</text>
    `;

    const savedArcs = `
      ${p >= 2 ? `<path d="${svgArc(D.x, D.y, L, -76, -8)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 4 ? `<path d="${svgArc(E.x, E.y, L, -172, -104)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneInner = p >= 5 ? `
      <polygon points="${D.x},${D.y} ${E.x},${E.y} ${F.x},${F.y.toFixed(1)}" fill="rgba(35,122,75,0.14)" stroke="${locked ? '#94A3B8' : '#237A4B'}" stroke-width="${locked ? 2.2 : 3}" stroke-linejoin="round"/>
      <circle cx="${F.x}" cy="${F.y.toFixed(1)}" r="4.4" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="${F.x}" y="${(F.y - 10).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">F</text>
    ` : (p === 4 ? `
      <line id="s7-side-fd" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <line id="s7-side-fe" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <text x="${F.x}" y="${(F.y - 16).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#C93B2B">F</text>
    ` : '');

    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (p === 0) canvasTip = renderCanvasTip('第一步', '点击 E 点，量出小三角形底边长', { xPct: 58, yPct: 36, arrowPct: 60 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖动蓝色笔尖，向三角形内部画弧', { xPct: 56, yPct: 26, arrowPct: 56 });
      else if (p === 2) canvasTip = renderCanvasTip('第三步', '点击 E 点，移动圆规', { xPct: 64, yPct: 34, arrowPct: 50 });
      else if (p === 3) canvasTip = renderCanvasTip('第四步', '拖动笔尖，直到两段圆弧相交', { xPct: 50, yPct: 26, arrowPct: 44 });
      else if (p === 4) canvasTip = renderCanvasTip('第五步', '点击交点 F，连接小三角形', { xPct: 50, yPct: 18, arrowPct: 50 });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">大三角形里面藏着一个小三角形。请用尺规，以 DE 为底边，在大三角形内部画一个小等边三角形。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '把 DE 的长度作为圆规开口，分别以 D、E 为针尖向大三角形内部画两段相交的圆弧，交点 F 就是小三角形的顶点。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 1 || p === 3) {
      const isD = p === 1;
      const cx = isD ? D.x : E.x;
      const targetAng = isD ? -62 : -118;
      mountCompassRuler(host, {
        width: 320,
        height: 205,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        showIntersectionTargets: false,
        locked,
        topOverlayHtml: topTip,
        canvasOverlayHtml: canvasTip,
        extraSvgBefore: staticSvg + savedArcs,
        presetCompass: {
          cx,
          cy: D.y,
          r: L,
          centerId: isD ? 'D' : 'E',
          startDeg: isD ? -8 : -172,
          arcColor: '#C88D2A',
          showGuideCircle: false,
          showRotateHint: true,
          rotateHintDir: isD ? 'ccw' : 'cw',
          labelParts: false,
          hideOnComplete: true,
          isCompleted: (st) => hasArcCoveringAngles(st, cx, D.y, L, [targetAng], { angleTol: 9 })
        },
        state: local.s7CR,
        onUndo: () => {
          audio.tap();
          local.s7CR = createEmptyCRState('compass');
          local.s7Phase = Math.max(0, local.s7Phase - 1);
          local.feedback = null;
          render();
        },
        onReset: () => {
          local.s7Phase = 0;
          local.s7CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (hasArcCoveringAngles(local.s7CR, cx, D.y, L, [targetAng], { angleTol: 9 })) {
            audio.pop();
            local.s7CR = createEmptyCRState('compass');
            local.s7Phase = isD ? 2 : 4;
          }
          local.feedback = null;
          render();
        }
      });
    } else {
      let restingCompass = '';
      if (p === 0) restingCompass = buildRealisticCompassInnerSVG(D.x, D.y, D.x + 36, D.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 36, width: 320, height: svgH });
      else if (p === 2) {
        const rad = (-66 * Math.PI) / 180;
        restingCompass = buildRealisticCompassInnerSVG(D.x, D.y, D.x + L * Math.cos(rad), D.y + L * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L, width: 320, height: svgH });
      }

      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="奥林匹斯嵌套等边三角形徽章">
              ${staticSvg}
              ${savedArcs}
              ${doneInner}
              <g id="s7-anim" pointer-events="none">${restingCompass}</g>
              ${p === 0 && !locked ? `<g id="s7-tap-e-len" style="cursor:pointer;">${svgRedPulseTarget(E.x, E.y)}</g>` : ''}
              ${p === 2 && !locked ? `<g id="s7-tap-e-move" style="cursor:pointer;">${svgRedPulseTarget(E.x, E.y)}</g>` : ''}
              ${p === 4 && !locked ? `<g id="s7-tap-f" style="cursor:pointer;">${svgRedPulseTarget(F.x, F.y)}</g>` : ''}
              ${locked ? `<g id="s7-proof-layer">${local.s7ProofAnim === 'play' ? renderTriangleProofFrameSVG(proofEdges, 0, proofOpts) : renderTriangleProofFrameSVG(proofEdges, 3000, proofOpts)}</g>` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s7-undo" type="button" ${p === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s7-reset" type="button" ${p === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      if (locked && local.s7ProofAnim === 'play') {
        local.s7ProofAnim = 'done';
        animateTriangleProof(animState, host.querySelector('#s7-proof-layer'), proofEdges, proofOpts);
      }

      const layer = host.querySelector('#s7-anim');
      host.querySelector('#s7-tap-e-len')?.addEventListener('click', () => {
        if (locked || local.s7Phase !== 0) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: D.x, cy: D.y, r: 36, ang: 0 }, { cx: D.x, cy: D.y, r: L, ang: -8 }, { width: 320, height: 205, duration: 300 }, () => {
          audio.pop(); local.s7CR = createEmptyCRState('compass'); local.s7Phase = 1; render();
        });
      });
      host.querySelector('#s7-tap-e-move')?.addEventListener('click', () => {
        if (locked || local.s7Phase !== 2) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: D.x, cy: D.y, r: L, ang: -66 }, { cx: E.x, cy: E.y, r: L, ang: -172 }, { width: 320, height: 205, duration: 360 }, () => {
          audio.pop(); local.s7CR = createEmptyCRState('compass'); local.s7Phase = 3; render();
        });
      });
      host.querySelector('#s7-tap-f')?.addEventListener('click', () => {
        if (locked || local.s7Phase !== 4) return;
        audio.tap();
        animateTwoSidesConnect(animState, host.querySelector('#s7-side-fd'), host.querySelector('#s7-side-fe'), F, D, E, () => {
          audio.pop(); local.s7Phase = 5; render();
        });
      });
      host.querySelector('#s7-undo')?.addEventListener('click', () => {
        if (locked || local.s7Phase === 0) return;
        audio.tap(); local.s7CR = createEmptyCRState('compass'); local.s7Phase = Math.max(0, local.s7Phase - 1); render();
      });
      host.querySelector('#s7-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap(); local.s7CR = createEmptyCRState('compass'); local.s7Phase = 0; render();
      });
    }

    bindHint(mainEl, 7);
    const ready = local.s7Phase >= 5;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示量出 DE 长度、画两段内部圆弧并点交点 F 连接小三角形',
      onCheck: () => {
        recordResult(7, true);
        audio.correct();
        local.s7ProofAnim = 'play';
        local.feedback = {
          ok: true,
          head: '✦ 成功画出了小等边三角形！',
          msg: '虽然大小不同，但大、小三角形都具有三条边分别相等的特点。'
        };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function render() {
    session.persist();
    if (local.step >= TOTAL_STEPS) {
      renderVictoryScreen(container, {
        badgeKey: 'triangle',
        kickerText: '第四单元第 05 课通关 · 《尺规作三角形》勋章已点亮',
        studentName: state.studentName,
        subText: '《尺规作三角形》学例题 · 理知识 · 做练习 8 关全通！',
        correctCount: local.correctCount,
        totalSteps: TOTAL_STEPS,
        earnedStars: 3,
        earnedEnergy: 30,
        animState,
        onHome: () => session.leave(),
        onNotes: openNotes
      });
      return;
    }

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第四单元 · 尺规作图',
      lessonSub: '第5课 · 尺规作三角形',
      kpBanner: STEP_KP_BANNERS[local.step] || STEP_KP_BANNERS[0],
      step: local.step,
      totalSteps: TOTAL_STEPS,
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });
    [renderStep0, renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6, renderStep7][local.step](mainEl, footerEl);
  }

  render();
}
