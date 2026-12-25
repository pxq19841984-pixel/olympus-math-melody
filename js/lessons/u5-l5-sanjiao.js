// 第四单元 第5课：尺规作三角形（星象几何殿 · 乌拉尼亚守护，t05-l5）
// V3.0 Upgrade (per 14:52 spec + final revision):
// - Step-by-step beginner-friendly cognitive sequence (explicit length transfer & compass move steps)
// - Single glowing target per step + tight target-anchored floating bubbles + zero "固定针"/"笔尖" label clutter
// - Directional curved arrow hints + preserved real drawn arcs + no stray straightedge overlay
// - 5-stage 60fps rigid-body post-check proof animation (edge light-trails -> unfolded true-length horizontal comparison!)

import { audio } from '../audio.js?v=215';
import { createLessonSession } from '../lesson-session.js?v=215';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasArcCoveringAngles,
  hasArcCoveringSpan,
  buildRealisticCompassInnerSVG
} from '../compass-ruler.js?v=215';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=215';
import {
  svgArc,
  renderFloatTip,
  renderCanvasTip,
  svgRedPulseTarget,
  animateCompassGlide,
  animateStraightedgeDraw,
  renderTriangleProofFrameSVG,
  animateTriangleProof
} from '../u4-ui.js?v=215';

const TOTAL_STEPS = 11;
const SCHEMA_VER = 5;
const SQRT3 = Math.sqrt(3);

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">用尺规作等边三角形（两弧交点）</span>',
  '★ 知识点 2：<span class="kp-text-gold">理解第三个顶点为何在双弧交点</span>',
  '★ 知识点 3：<span class="kp-text-gold">探索哪种拼法能围成三角形</span>',
  '★ 知识点 4：<span class="kp-text-gold">两边之和等于第三边能否围成三角形</span>',
  '★ 理知识 1/4：<span class="kp-text-gold">第三个顶点在哪里？</span>',
  '★ 理知识 2/4：<span class="kp-text-gold">圆规开口需要改变吗？</span>',
  '★ 理知识 3/4：<span class="kp-text-gold">碰到了，就能围成三角形吗？</span>',
  '★ 理知识 4/4：<span class="kp-text-gold">寻找符合条件的三角形</span>',
  '★ 做练习 · 制作六瓣窗花（<span class="kp-text-gold">作等腰三角形花瓣</span>）',
  '★ 做练习 · 机器人三角支架（<span class="kp-text-gold">三边不等作图</span>）',
  '★ 做练习 · 修复奥林匹斯徽章（<span class="kp-text-gold">选对圆规开口</span>）'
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

    // Step 2: 哪种拼法能围成三角形（0=待试甲 -> 1=甲完成待试乙 -> 2=甲乙均完成可作答）
    s2Phase: 0,
    s2Pick: '',
    s2AnimMode: '', // '' | 'jia' | 'yi' | 'proof'

    // Step 3: 4, 4, 8 共线相切
    s3Phase: 0, // 0=点Q取4cm -> 1=A画半圆弧 -> 2=B画半圆弧 -> 3=完成(只在底边接触)
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',

    // Step 4: 理知识 1/4 第三个顶点在哪里
    k1Played: false,
    k1Pick: '',
    k1Anim: '',

    // Step 5: 理知识 2/4 圆规开口需要改变吗
    k2Played: false,
    k2Pick: '',
    k2Anim: '',

    // Step 6: 理知识 3/4 碰到了就能围成三角形吗（三根杆合拢）
    k3Played: false,
    k3Pick: '',
    k3Anim: '',

    // Step 7: 理知识 4/4 周长7cm寻找符合条件的三角形（多选+保留对比+旋转成三角形）
    k4Tested: [],
    k4Selected: [],
    k4Anim: '',
    k4LatestOpt: '',

    // Step 8: 做练习 1/3 制作六瓣窗花
    s5Phase: 0,
    s5CR: createEmptyCRState('compass'),
    s5ProofAnim: '',

    // Step 9: 做练习 2/3 机器人三角支架
    s6Phase: 0,
    s6FirstSide: '', // 'mid' | 'short'
    s6CR: createEmptyCRState('compass'),
    s6ProofAnim: '',

    // Step 10: 做练习 3/3 修复奥林匹斯徽章（自主选择圆规开口 AD / DE / AB）
    s7RadiusPick: '', // '' | 'AD' | 'DE' | 'AB'
    s7ArcsDone: false,
    s7Connected: false,
    s7BadgeAnim: '' // '' | 'play' | 'done'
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
      '科技节等边三角形徽章', '第三个顶点在哪里', '哪种拼法能围成三角形', '只有接触点算吗',
      '理知识1：第三个顶点', '理知识2：圆规开口', '理知识3：合拢三根杆', '理知识4：周长7厘米',
      '制作六瓣窗花', '机器人三角支架', '修复奥林匹斯徽章'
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
    const vCol = { D: '#EA580C', E: '#1F9D63', F: '#7C3AED' };

    const proofEdges = [
      { label: 'FD', color: '#C88D2A', x1: F.x, y1: F.y, x2: D.x, y2: D.y },
      { label: 'FE', color: '#1F9D63', x1: F.x, y1: F.y, x2: E.x, y2: E.y },
      { label: 'DE', color: '#2C6AA0', x1: D.x, y1: D.y, x2: E.x, y2: E.y }
    ];
    const proofOpts = { alignX: 88, dividerY: 204, rowStartY: 230, rowGap: 24, equalEndCount: 3, vertexColors: vCol, caption: '右端重合 · 三边等长' };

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
        <circle cx="${E.x}" cy="${E.y}" r="4.2" fill="${vCol.E}" stroke="#FFF" stroke-width="1.5"/>
        <text x="${E.x}" y="${E.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.E}">E</text>
      ` : ''}
      <circle cx="${D.x}" cy="${D.y}" r="4.2" fill="${vCol.D}" stroke="#FFF" stroke-width="1.5"/>
      <text x="${D.x}" y="${D.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.D}">D</text>
    `;

    // Preserved drawn arcs (NEVER disappear once drawn!)
    const savedArcsSvg = `
      ${p >= 3 ? `<path d="${svgArc(D.x, D.y, L, -76, -8)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 5 ? `<path d="${svgArc(E.x, E.y, L, -172, -104)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTriSvg = p >= 6 ? `
      <polygon points="${D.x},${D.y} ${E.x},${E.y} ${F.x},${F.y.toFixed(1)}" fill="rgba(35,122,75,0.12)" stroke="${locked ? '#94A3B8' : '#237A4B'}" stroke-width="${locked ? 2.2 : 3}" stroke-linejoin="round"/>
      <circle cx="${F.x}" cy="${F.y.toFixed(1)}" r="4.4" fill="${vCol.F}" stroke="#FFF" stroke-width="1.5"/>
      <text x="${F.x}" y="${(F.y - 10).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.F}">F</text>
    ` : (p === 5 ? `
      <line id="s0-side-fd" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <line id="s0-side-fe" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <text x="${F.x}" y="${(F.y - 16).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.F}">F</text>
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
     Step 2: 学例题第 3 题｜哪种拼法能围成三角形？(320×228 -> 320×330 on proof)
     长线段=78(金色), 短线段=32(蓝色), 2×32=64 < 78 (14px清晰空隙)
     无切换页签、无工具栏、无重复提问；点击参考线段直接触发系统自动作图并同时保留甲、乙！
     ========================================================================== */
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s2Phase; // 0=待试甲, 1=甲完成待试乙, 2=甲乙均完成
    const L_LONG = 78;
    const L_SHORT = 32;
    const svgH = 228;

    // Reference bars (same scale everywhere!)
    const refLong = { x1: 28, y: 30, x2: 28 + L_LONG };
    const refShort = { x1: 28, y: 52, x2: 28 + L_SHORT };

    // Experiment 甲: base = short(32), legs = long(78) -> C(160, 75.66)
    const jA = { x: 144, y: 152 };
    const jB = { x: 176, y: 152 };
    const jC = { x: 160, y: 152 - Math.sqrt(L_LONG * L_LONG - 16 * 16) }; // 75.66
    const jAngA = (Math.atan2(jC.y - jA.y, jC.x - jA.x) * 180) / Math.PI; // -78.16
    const jAngB = (Math.atan2(jC.y - jB.y, jC.x - jB.x) * 180) / Math.PI; // -101.84

    // Experiment 乙: base = long(78), two short blue legs (32) leaning inward and visibly FAILING TO MEET!
    const yA = { x: 121, y: 210 };
    const yB = { x: 199, y: 210 };
    const yLegAngL = -34; // leans up-right along its blue arc
    const yLegAngR = -146; // leans up-left along its blue arc
    const yTipL = { x: yA.x + L_SHORT * Math.cos((yLegAngL * Math.PI) / 180), y: yA.y + L_SHORT * Math.sin((yLegAngL * Math.PI) / 180) };
    const yTipR = { x: yB.x + L_SHORT * Math.cos((yLegAngR * Math.PI) / 180), y: yB.y + L_SHORT * Math.sin((yLegAngR * Math.PI) / 180) };

    const needChoicePulse = p >= 2 && !local.s2Pick && !locked;

    // Floating bubble positioned cleanly above the reference bars (zero text overlap!)
    let topTip = '';
    if (!locked) {
      if (p === 0) topTip = renderFloatTip('第一步', '点击金色长线段，试一试', { arrowPct: 24 });
      else if (p === 1) topTip = renderFloatTip('第二步', '点击蓝色短线段，再试一次', { arrowPct: 18 });
    }

    const renderJiaStatic = () => `
      <line x1="${jA.x}" y1="${jA.y}" x2="${jB.x}" y2="${jB.y}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      <path d="${svgArc(jA.x, jA.y, L_LONG, jAngA - 14, jAngA + 16)}" fill="none" stroke="#C88D2A" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>
      <path d="${svgArc(jB.x, jB.y, L_LONG, jAngB - 16, jAngB + 14)}" fill="none" stroke="#C88D2A" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>
      <polygon points="${jA.x},${jA.y} ${jB.x},${jB.y} ${jC.x},${jC.y.toFixed(1)}" fill="rgba(200,141,42,0.11)" stroke="none"/>
      <line x1="${jA.x}" y1="${jA.y}" x2="${jC.x}" y2="${jC.y.toFixed(1)}" stroke="#C88D2A" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${jB.x}" y1="${jB.y}" x2="${jC.x}" y2="${jC.y.toFixed(1)}" stroke="#C88D2A" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="${jA.x}" cy="${jA.y}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="${jB.x}" cy="${jB.y}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="${jC.x}" cy="${jC.y.toFixed(1)}" r="3.8" fill="#C88D2A" stroke="#FFF" stroke-width="1.4"/>
    `;

    const renderYiStatic = (legProg = 1) => {
      const e = Math.max(0, Math.min(1, legProg));
      const aL = -68 + (yLegAngL - (-68)) * e;
      const aR = -112 + (yLegAngR - (-112)) * e;
      const lx = yA.x + L_SHORT * Math.cos((aL * Math.PI) / 180);
      const ly = yA.y + L_SHORT * Math.sin((aL * Math.PI) / 180);
      const rx = yB.x + L_SHORT * Math.cos((aR * Math.PI) / 180);
      const ry = yB.y + L_SHORT * Math.sin((aR * Math.PI) / 180);
      return `
        <line x1="${yA.x}" y1="${yA.y}" x2="${yB.x}" y2="${yB.y}" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
        <path d="${svgArc(yA.x, yA.y, L_SHORT, -58, 12)}" fill="none" stroke="#2C6AA0" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round" opacity="0.72"/>
        <path d="${svgArc(yB.x, yB.y, L_SHORT, 168, 238)}" fill="none" stroke="#2C6AA0" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round" opacity="0.72"/>
        <!-- Two short blue segments leaning inward along their arcs, visibly unable to meet! -->
        <line x1="${yA.x}" y1="${yA.y}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${yB.x}" y1="${yB.y}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" fill="#FFFDF8" stroke="#2C6AA0" stroke-width="1.8"/>
        <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="3.4" fill="#FFFDF8" stroke="#2C6AA0" stroke-width="1.8"/>
        ${e >= 0.92 ? `<line x1="${(lx + 4).toFixed(1)}" y1="${ly.toFixed(1)}" x2="${(rx - 4).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#E04638" stroke-width="1.8" stroke-dasharray="3.5 3" stroke-linecap="round" opacity="0.88"/>` : ''}
        <circle cx="${yA.x}" cy="${yA.y}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="${yB.x}" cy="${yB.y}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      `;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用两根长线段和一根短线段，或两根短线段和一根长线段，哪种拼法能围成三角形？试一试。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="甲乙两种拼法对比实验画布">
              <!-- Top Reference Segments -->
              <g id="s2-tap-long" style="${p === 0 && !locked ? 'cursor:pointer;' : ''}">
                ${p === 0 && !locked ? `<line x1="${refLong.x1}" y1="${refLong.y}" x2="${refLong.x2}" y2="${refLong.y}" stroke="rgba(224,70,56,0.22)" stroke-width="14" stroke-linecap="round" class="cr-pt-pulse"/>` : ''}
                <line x1="${refLong.x1}" y1="${refLong.y}" x2="${refLong.x2}" y2="${refLong.y}" stroke="#C88D2A" stroke-width="3.6" stroke-linecap="round"/>
                <circle cx="${refLong.x1}" cy="${refLong.y}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
                <circle cx="${refLong.x2}" cy="${refLong.y}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
                <text x="${refLong.x2 + 12}" y="${refLong.y + 4}" font-size="11" font-weight="800" fill="#9A6B19">长线段</text>
                ${p === 0 && !locked ? svgRedPulseTarget((refLong.x1 + refLong.x2) / 2, refLong.y, { hitR: 26 }) : ''}
                ${p === 0 && !locked ? `<rect x="${refLong.x1 - 8}" y="${refLong.y - 14}" width="${L_LONG + 56}" height="26" fill="transparent"/>` : ''}
              </g>

              <g id="s2-tap-short" style="${p === 1 && !locked ? 'cursor:pointer;' : ''}">
                ${p === 1 && !locked ? `<line x1="${refShort.x1}" y1="${refShort.y}" x2="${refShort.x2}" y2="${refShort.y}" stroke="rgba(224,70,56,0.22)" stroke-width="14" stroke-linecap="round" class="cr-pt-pulse"/>` : ''}
                <line x1="${refShort.x1}" y1="${refShort.y}" x2="${refShort.x2}" y2="${refShort.y}" stroke="#2C6AA0" stroke-width="3.6" stroke-linecap="round"/>
                <circle cx="${refShort.x1}" cy="${refShort.y}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
                <circle cx="${refShort.x2}" cy="${refShort.y}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
                <text x="${refShort.x2 + 12}" y="${refShort.y + 4}" font-size="11" font-weight="800" fill="#2C6AA0">短线段</text>
                ${p === 1 && !locked ? svgRedPulseTarget((refShort.x1 + refShort.x2) / 2, refShort.y, { hitR: 24 }) : ''}
                ${p === 1 && !locked ? `<rect x="${refShort.x1 - 8}" y="${refShort.y - 12}" width="${L_SHORT + 56}" height="24" fill="transparent"/>` : ''}
              </g>

              <line x1="16" y1="64" x2="304" y2="64" stroke="#E8DEC6" stroke-width="1.2"/>

              <!-- Static Area Labels: 甲 (top) & 乙 (bottom), NOT switcher buttons -->
              <rect x="16" y="72" width="26" height="20" rx="6" fill="#F4EFE2" stroke="#DECFA8" stroke-width="1.1"/>
              <text x="29" y="86" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">甲</text>
              ${p === 0 ? `<text x="160" y="120" text-anchor="middle" font-size="11" font-weight="700" fill="#94A3B8">两根长线段 + 一根短线段</text>` : ''}

              <line x1="16" y1="164" x2="304" y2="164" stroke="#EFE6D2" stroke-width="1.1" stroke-dasharray="4 3"/>

              <rect x="16" y="172" width="26" height="20" rx="6" fill="#F4EFE2" stroke="#DECFA8" stroke-width="1.1"/>
              <text x="29" y="186" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">乙</text>
              ${p < 2 ? `<text x="160" y="198" text-anchor="middle" font-size="11" font-weight="700" fill="#94A3B8">两根短线段 + 一根长线段</text>` : ''}

              <!-- Preserved Experiment Layers -->
              <g id="s2-jia-layer">${p >= 1 ? renderJiaStatic() : ''}</g>
              <g id="s2-yi-layer">${p >= 2 ? renderYiStatic(1) : ''}</g>
              <g id="s2-anim-layer" pointer-events="none"></g>
            </svg>
          </div>
          ${!locked && p > 0 ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s2-reset" type="button">重置实验</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card ${needChoicePulse ? 'b2-card-breathe' : ''}" style="gap:7px;padding:9px 11px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">
            ${p >= 2 ? '<span style="display:inline-block;background:#173257;color:#F8E1A6;font-size:10.5px;font-weight:900;padding:1px 7px;border-radius:999px;margin-right:6px;vertical-align:1px;">第三步</span>观察两组图形，选出能围成三角形的一组：' : '完成甲、乙两组实验后，选择能围成三角形的一组：'}
          </div>
          <div style="display:grid;grid-template-columns:1fr;gap:7px;">
            ${[
              { id: '甲', label: '甲　两根长线段，一根短线段' },
              { id: '乙', label: '乙　两根短线段，一根长线段' }
            ].map((opt) => {
              let cls = local.s2Pick === opt.id ? 'is-sel' : '';
              if (checked && local.s2Pick === opt.id) cls = opt.id === '甲' ? 'is-ok' : 'is-err';
              return `<button class="b1-check-opt ${cls}" data-s2pick="${opt.id}" type="button" style="padding:9px 12px;font-size:13.5px;font-weight:800;" ${locked || p < 2 ? 'disabled' : ''}>${opt.label}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '观察甲、乙两组中两段圆弧有没有相交，不相交时两弧之间有没有空隙。') : ''}
      </div>
    `;

    const jiaLayer = mainEl.querySelector('#s2-jia-layer');
    const yiLayer = mainEl.querySelector('#s2-yi-layer');
    const animLayer = mainEl.querySelector('#s2-anim-layer');
    let playing = false;

    const runTimeline = (durationMs, onFrame, onDone) => {
      stopAnimState(animState);
      const t0 = performance.now();
      const tick = (now) => {
        const elapsed = now - t0;
        onFrame(Math.min(elapsed, durationMs));
        if (elapsed < durationMs) animState.rafId = requestAnimationFrame(tick);
        else { animState.rafId = null; if (onDone) onDone(); }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    const ease = (u) => {
      const c = Math.max(0, Math.min(1, u));
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    };

    // Auto-play Experiment 甲 (~2.75s) when tapping gold segment
    mainEl.querySelector('#s2-tap-long')?.addEventListener('click', () => {
      if (locked || local.s2Phase !== 0 || playing) return;
      playing = true;
      audio.tap();
      // Hide bubble & pulse immediately while playing
      const tipEl = mainEl.querySelector('.cr-float-tip, .cr-canvas-tip');
      if (tipEl) tipEl.style.display = 'none';
      runTimeline(2750, (ms) => {
        let jHtml = '';
        let aHtml = '';
        if (ms < 450) {
          // 1. Copy blue short bar gliding to 甲 base
          const e = ease(ms / 450);
          const x1 = refShort.x1 + (jA.x - refShort.x1) * e;
          const y1 = refShort.y + (jA.y - refShort.y) * e;
          aHtml = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x1 + L_SHORT).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#2C6AA0" stroke-width="3.4" stroke-linecap="round"/>`;
        } else {
          jHtml += `<line x1="${jA.x}" y1="${jA.y}" x2="${jB.x}" y2="${jB.y}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>`;
          jHtml += `<circle cx="${jA.x}" cy="${jA.y}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/><circle cx="${jB.x}" cy="${jB.y}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>`;
        }

        if (ms >= 450 && ms < 850) {
          // 2. Compass measures gold long segment
          const e = ease((ms - 450) / 400);
          const r = 24 + (L_LONG - 24) * e;
          aHtml = buildRealisticCompassInnerSVG(refLong.x1, refLong.y, refLong.x1 + r, refLong.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r, width: 320, height: svgH });
        } else if (ms >= 850 && ms < 1150) {
          // 3a. Glide compass needle to jA
          const e = ease((ms - 850) / 300);
          const cx = refLong.x1 + (jA.x - refLong.x1) * e;
          const cy = refLong.y + (jA.y - refLong.y) * e;
          const ang = (jAngA + 16) * e;
          const rad = (ang * Math.PI) / 180;
          aHtml = buildRealisticCompassInnerSVG(cx, cy, cx + L_LONG * Math.cos(rad), cy + L_LONG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LONG, width: 320, height: svgH });
        } else if (ms >= 1150 && ms < 1600) {
          // 3b. Sweep Arc 1 from jA
          const e = ease((ms - 1150) / 450);
          const curAng = (jAngA + 16) + ((jAngA - 14) - (jAngA + 16)) * e;
          const rad = (curAng * Math.PI) / 180;
          jHtml += `<path d="${svgArc(jA.x, jA.y, L_LONG, curAng, jAngA + 16)}" fill="none" stroke="#C88D2A" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          aHtml = buildRealisticCompassInnerSVG(jA.x, jA.y, jA.x + L_LONG * Math.cos(rad), jA.y + L_LONG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LONG, width: 320, height: svgH });
        } else if (ms >= 1600) {
          jHtml += `<path d="${svgArc(jA.x, jA.y, L_LONG, jAngA - 14, jAngA + 16)}" fill="none" stroke="#C88D2A" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
        }

        if (ms >= 1600 && ms < 1850) {
          // 4a. Glide compass needle to jB keeping opening rigidly fixed
          const e = ease((ms - 1600) / 250);
          const cx = jA.x + (jB.x - jA.x) * e;
          const cy = jA.y;
          const ang = (jAngA - 14) + ((jAngB - 16) - (jAngA - 14)) * e;
          const rad = (ang * Math.PI) / 180;
          aHtml = buildRealisticCompassInnerSVG(cx, cy, cx + L_LONG * Math.cos(rad), cy + L_LONG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LONG, width: 320, height: svgH });
        } else if (ms >= 1850 && ms < 2300) {
          // 4b. Sweep Arc 2 from jB -> intersection appears!
          const e = ease((ms - 1850) / 450);
          const curAng = (jAngB - 16) + ((jAngB + 14) - (jAngB - 16)) * e;
          const rad = (curAng * Math.PI) / 180;
          jHtml += `<path d="${svgArc(jB.x, jB.y, L_LONG, jAngB - 16, curAng)}" fill="none" stroke="#C88D2A" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          if (e > 0.55) jHtml += `<circle cx="${jC.x}" cy="${jC.y.toFixed(1)}" r="3.8" fill="#C88D2A" stroke="#FFF" stroke-width="1.4"/>`;
          aHtml = buildRealisticCompassInnerSVG(jB.x, jB.y, jB.x + L_LONG * Math.cos(rad), jB.y + L_LONG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LONG, width: 320, height: svgH });
        } else if (ms >= 2300) {
          // 5. Connect golden legs & fade compass out
          const e = ease((ms - 2300) / 450);
          jHtml += `<path d="${svgArc(jB.x, jB.y, L_LONG, jAngB - 16, jAngB + 14)}" fill="none" stroke="#C88D2A" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          jHtml += `<polygon points="${jA.x},${jA.y} ${jB.x},${jB.y} ${jC.x},${jC.y.toFixed(1)}" fill="rgba(200,141,42,${(0.11 * e).toFixed(3)})" stroke="none"/>`;
          const l1x = jA.x + (jC.x - jA.x) * e;
          const l1y = jA.y + (jC.y - jA.y) * e;
          const l2x = jB.x + (jC.x - jB.x) * e;
          const l2y = jB.y + (jC.y - jB.y) * e;
          jHtml += `<line x1="${jA.x}" y1="${jA.y}" x2="${l1x.toFixed(1)}" y2="${l1y.toFixed(1)}" stroke="#C88D2A" stroke-width="2.8" stroke-linecap="round"/>`;
          jHtml += `<line x1="${jB.x}" y1="${jB.y}" x2="${l2x.toFixed(1)}" y2="${l2y.toFixed(1)}" stroke="#C88D2A" stroke-width="2.8" stroke-linecap="round"/>`;
          jHtml += `<circle cx="${jC.x}" cy="${jC.y.toFixed(1)}" r="3.8" fill="#C88D2A" stroke="#FFF" stroke-width="1.4"/>`;
          const op = Math.max(0, 1 - e * 1.8);
          if (op > 0.02) {
            const rad = ((jAngB + 14) * Math.PI) / 180;
            aHtml = `<g opacity="${op.toFixed(2)}">${buildRealisticCompassInnerSVG(jB.x, jB.y, jB.x + L_LONG * Math.cos(rad), jB.y + L_LONG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LONG, width: 320, height: svgH })}</g>`;
          }
        }
        if (jiaLayer) jiaLayer.innerHTML = jHtml;
        if (animLayer) animLayer.innerHTML = aHtml;
      }, () => {
        audio.pop();
        local.s2Phase = 1;
        render();
      });
    });

    // Auto-play Experiment 乙 (~2.5s) when tapping blue segment (甲 stays 100% intact!)
    mainEl.querySelector('#s2-tap-short')?.addEventListener('click', () => {
      if (locked || local.s2Phase !== 1 || playing) return;
      playing = true;
      audio.tap();
      const tipEl = mainEl.querySelector('.cr-float-tip, .cr-canvas-tip');
      if (tipEl) tipEl.style.display = 'none';
      runTimeline(2850, (ms) => {
        let yHtml = '';
        let aHtml = '';
        if (ms < 450) {
          // 1. Copy gold long bar gliding to 乙 base
          const e = ease(ms / 450);
          const x1 = refLong.x1 + (yA.x - refLong.x1) * e;
          const y1 = refLong.y + (yA.y - refLong.y) * e;
          aHtml = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x1 + L_LONG).toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#C88D2A" stroke-width="3.4" stroke-linecap="round"/>`;
        } else {
          yHtml += `<line x1="${yA.x}" y1="${yA.y}" x2="${yB.x}" y2="${yB.y}" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>`;
          yHtml += `<circle cx="${yA.x}" cy="${yA.y}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/><circle cx="${yB.x}" cy="${yB.y}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>`;
        }

        if (ms >= 450 && ms < 800) {
          // 2. Compass measures blue short segment
          const e = ease((ms - 450) / 350);
          const r = 16 + (L_SHORT - 16) * e;
          aHtml = buildRealisticCompassInnerSVG(refShort.x1, refShort.y, refShort.x1 + r, refShort.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r, width: 320, height: svgH });
        } else if (ms >= 800 && ms < 1100) {
          // 3a. Glide compass needle to yA
          const e = ease((ms - 800) / 300);
          const cx = refShort.x1 + (yA.x - refShort.x1) * e;
          const cy = refShort.y + (yA.y - refShort.y) * e;
          const ang = -58 * e;
          const rad = (ang * Math.PI) / 180;
          aHtml = buildRealisticCompassInnerSVG(cx, cy, cx + L_SHORT * Math.cos(rad), cy + L_SHORT * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_SHORT, width: 320, height: svgH });
        } else if (ms >= 1100 && ms < 1520) {
          // 3b. Sweep Arc 1 from yA
          const e = ease((ms - 1100) / 420);
          const curAng = -58 + (12 - (-58)) * e;
          const rad = (curAng * Math.PI) / 180;
          yHtml += `<path d="${svgArc(yA.x, yA.y, L_SHORT, -58, curAng)}" fill="none" stroke="#2C6AA0" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          aHtml = buildRealisticCompassInnerSVG(yA.x, yA.y, yA.x + L_SHORT * Math.cos(rad), yA.y + L_SHORT * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_SHORT, width: 320, height: svgH });
        } else if (ms >= 1520 && ms < 2260) {
          yHtml += `<path d="${svgArc(yA.x, yA.y, L_SHORT, -58, 12)}" fill="none" stroke="#2C6AA0" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
        }

        if (ms >= 1520 && ms < 1780) {
          // 4a. Glide compass to yB
          const e = ease((ms - 1520) / 260);
          const cx = yA.x + (yB.x - yA.x) * e;
          const cy = yA.y;
          const ang = 12 + (238 - 12) * e;
          const rad = (ang * Math.PI) / 180;
          aHtml = buildRealisticCompassInnerSVG(cx, cy, cx + L_SHORT * Math.cos(rad), cy + L_SHORT * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_SHORT, width: 320, height: svgH });
        } else if (ms >= 1780 && ms < 2260) {
          // 4b. Sweep Arc 2 from yB
          const e = ease((ms - 1780) / 480);
          const curAng = 238 + (168 - 238) * e;
          const rad = (curAng * Math.PI) / 180;
          yHtml += `<path d="${svgArc(yB.x, yB.y, L_SHORT, curAng, 238)}" fill="none" stroke="#2C6AA0" stroke-width="1.9" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          aHtml = buildRealisticCompassInnerSVG(yB.x, yB.y, yB.x + L_SHORT * Math.cos(rad), yB.y + L_SHORT * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_SHORT, width: 320, height: svgH });
        } else if (ms >= 2260) {
          // 5. Fade compass & lean two blue short segments inward to clearly reveal they CANNOT meet!
          const e = ease((ms - 2260) / 590);
          yHtml = renderYiStatic(e);
          const op = Math.max(0, 1 - e * 2.2);
          if (op > 0.02) {
            const rad = (168 * Math.PI) / 180;
            aHtml = `<g opacity="${op.toFixed(2)}">${buildRealisticCompassInnerSVG(yB.x, yB.y, yB.x + L_SHORT * Math.cos(rad), yB.y + L_SHORT * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_SHORT, width: 320, height: svgH })}</g>`;
          }
        }
        if (yiLayer) yiLayer.innerHTML = yHtml;
        if (animLayer) animLayer.innerHTML = aHtml;
      }, () => {
        audio.pop();
        local.s2Phase = 2;
        render();
      });
    });

    mainEl.querySelector('#s2-reset')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      stopAnimState(animState);
      local.s2Phase = 0;
      local.s2Pick = '';
      local.feedback = null;
      render();
    });

    mainEl.querySelectorAll('[data-s2pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || local.s2Phase < 2) return;
        audio.tap();
        local.s2Pick = btn.dataset.s2pick;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 2);

    const ready = local.s2Phase >= 2 && Boolean(local.s2Pick);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: local.s2Phase < 2 ? '请先点击上方长线段和短线段，完成甲、乙两组实验' : '请选择能围成三角形的一组（甲或乙）',
      onCheck: () => {
        const ok = local.s2Pick === '甲';
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.s2AnimMode = 'proof';
          local.feedback = {
            ok: true,
            head: '✦ 找对啦，甲能围成三角形！',
            msg: '你发现了吗？两根短线段加起来还没有长线段长，怎么也碰不到一起，所以不能围成三角形。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再仔细看看乙的两段圆弧',
            msg: '乙组中两段圆弧之间有明显的空隙，碰不到一起；甲组两段圆弧相交出顶点，能围成三角形。'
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
      ${p >= 2 ? `
        <path d="${svgArc(120, 122, 40, -90, 90)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
        <line x1="120" y1="117" x2="158" y2="117" stroke="#C88D2A" stroke-width="4.4" stroke-linecap="round"/>
        <text x="137" y="108" text-anchor="middle" font-size="10.5" font-weight="900" fill="#9A6B19">4厘米</text>
      ` : ''}
      ${p >= 3 ? `
        <path d="${svgArc(200, 122, 40, 90, 270)}" fill="none" stroke="#2C6AA0" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
        <line x1="162" y1="117" x2="200" y2="117" stroke="#2C6AA0" stroke-width="4.4" stroke-linecap="round"/>
        <text x="183" y="108" text-anchor="middle" font-size="10.5" font-weight="900" fill="#2C6AA0">4厘米</text>
      ` : ''}
    `;

    const tangentProof = p >= 3 ? `
      <circle class="cr-pt-pulse" cx="160" cy="117" r="9.5" fill="rgba(224,70,56,0.2)" stroke="#E04638" stroke-width="1.8"/>
      <circle cx="160" cy="117" r="4.2" fill="#E04638" stroke="#FFF" stroke-width="1.4"/>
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
     Step 4: 理知识 1/4｜第三个顶点在哪里？(320×176, 动画在上、提问与选项在下)
     点击圆规自动连续画两段弧 -> 显示交点 P 与底边点 Q -> 答对后连接三角形
     ========================================================================== */
  function renderStep4K1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const played = local.k1Played;
    const A = { x: 96, y: 146 }, B = { x: 224, y: 146 };
    const rA = 92, rB = 84;
    // Exact intersection P: dx = (92^2 - 84^2 + 128^2)/(2*128) = 69.5, dy = 60.28
    const P = { x: 165.5, y: 85.7 };
    const Q = { x: 160, y: 146 };
    const angA = (Math.atan2(P.y - A.y, P.x - A.x) * 180) / Math.PI; // -40.94
    const angB = (Math.atan2(P.y - B.y, P.x - B.x) * 180) / Math.PI; // -134.12

    const canvasTip = !played && !locked
      ? renderCanvasTip('点一点', '点击圆规，看看两段圆弧画在哪里', { xPct: 50, yPct: 4, arrowPct: 36 })
      : '';

    const staticArcs = played ? `
      <path d="${svgArc(A.x, A.y, rA, angA - 18, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
      <path d="${svgArc(B.x, B.y, rB, angB - 18, angB + 18)}" fill="none" stroke="#2C6AA0" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
      ${locked ? `
        <polygon points="${A.x},${A.y} ${B.x},${B.y} ${P.x},${P.y}" fill="rgba(35,122,75,0.13)" stroke="none"/>
        <line id="k1-side-pa" x1="${P.x}" y1="${P.y}" x2="${local.k1Anim === 'connect' ? P.x : A.x}" y2="${local.k1Anim === 'connect' ? P.y : A.y}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
        <line id="k1-side-pb" x1="${P.x}" y1="${P.y}" x2="${local.k1Anim === 'connect' ? P.x : B.x}" y2="${local.k1Anim === 'connect' ? P.y : B.y}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      ` : ''}
      <circle cx="${P.x}" cy="${P.y}" r="4.6" fill="${locked ? '#237A4B' : '#C88D2A'}" stroke="#FFF" stroke-width="1.5"/>
      <text x="${P.x}" y="${P.y - 11}" text-anchor="middle" font-size="13" font-weight="900" fill="${locked ? '#237A4B' : '#9A6B19'}">P</text>
      <circle cx="${Q.x}" cy="${Q.y}" r="4.4" fill="#64748B" stroke="#FFF" stroke-width="1.5"/>
      <text x="${Q.x}" y="${Q.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#475569">Q</text>
    ` : '';

    const restingCompass = !played
      ? buildRealisticCompassInnerSVG(A.x, A.y, A.x + rA * Math.cos((-22 * Math.PI) / 180), A.y + rA * Math.sin((-22 * Math.PI) / 180), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: rA, width: 320, height: 176 })
      : '';

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            ${canvasTip}
            ${played && !locked ? `<button id="k1-replay" type="button" style="position:absolute;top:8px;right:8px;z-index:4;background:rgba(255,253,248,0.92);border:1px solid #DECFA8;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;color:#6D5420;cursor:pointer;">↺ 重播</button>` : ''}
            <svg class="cr-svg" viewBox="0 0 320 176" role="img" aria-label="画两段弧找第三个顶点动画">
              <!-- Base AB -->
              <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#173257" stroke-width="3.2" stroke-linecap="round"/>
              <circle cx="${A.x}" cy="${A.y}" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
              <text x="${A.x - 10}" y="${A.y + 16}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">A</text>
              <circle cx="${B.x}" cy="${B.y}" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
              <text x="${B.x + 10}" y="${B.y + 16}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">B</text>
              <g id="k1-arc-layer">${staticArcs}</g>
              <g id="k1-play" style="${!played && !locked ? 'cursor:pointer;' : ''}">
                ${restingCompass}
                ${!played && !locked ? svgRedPulseTarget(A.x + 36, A.y - 42, { hitR: 38 }) : ''}
              </g>
              <g id="k1-anim-layer" pointer-events="none"></g>
            </svg>
          </div>
        </div>

        <div class="duo-method-card ${played && !local.k1Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:8px;padding:10px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;">三角形的第三个顶点在哪里？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['P 点', 'Q 点'].map((v) => {
              let cls = local.k1Pick === v ? 'selected' : '';
              if (checked && local.k1Pick === v) cls = v === 'P 点' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k1="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked || !played ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const playAnim = () => {
      if (locked) return;
      audio.tap();
      stopAnimState(animState);
      const tipEl = mainEl.querySelector('.cr-float-tip, .cr-canvas-tip');
      if (tipEl) tipEl.style.display = 'none';
      const playGroup = mainEl.querySelector('#k1-play');
      if (playGroup) playGroup.innerHTML = '';
      const arcLayer = mainEl.querySelector('#k1-arc-layer');
      const animLayer = mainEl.querySelector('#k1-anim-layer');
      const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };
      const t0 = performance.now();
      const tick = (now) => {
        const ms = now - t0;
        let ar = '';
        let cp = '';
        if (ms < 750) {
          const e = ease(ms / 750);
          const cur = (angA + 18) + ((angA - 18) - (angA + 18)) * e;
          const rad = (cur * Math.PI) / 180;
          ar = `<path d="${svgArc(A.x, A.y, rA, cur, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          cp = buildRealisticCompassInnerSVG(A.x, A.y, A.x + rA * Math.cos(rad), A.y + rA * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: rA, width: 320, height: 176 });
        } else if (ms < 1150) {
          const e = ease((ms - 750) / 400);
          const cx = A.x + (B.x - A.x) * e;
          const r = rA + (rB - rA) * e;
          const ang = (angA - 18) + ((angB - 18) - (angA - 18)) * e;
          const rad = (ang * Math.PI) / 180;
          ar = `<path d="${svgArc(A.x, A.y, rA, angA - 18, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          cp = buildRealisticCompassInnerSVG(cx, A.y, cx + r * Math.cos(rad), A.y + r * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r, width: 320, height: 176 });
        } else if (ms < 1900) {
          const e = ease((ms - 1150) / 750);
          const cur = (angB - 18) + ((angB + 18) - (angB - 18)) * e;
          const rad = (cur * Math.PI) / 180;
          ar = `
            <path d="${svgArc(A.x, A.y, rA, angA - 18, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            <path d="${svgArc(B.x, B.y, rB, angB - 18, cur)}" fill="none" stroke="#2C6AA0" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
          `;
          cp = buildRealisticCompassInnerSVG(B.x, B.y, B.x + rB * Math.cos(rad), B.y + rB * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: rB, width: 320, height: 176 });
        } else {
          const e = ease((ms - 1900) / 280);
          const op = Math.max(0, 1 - e);
          const rad = ((angB + 18) * Math.PI) / 180;
          ar = `
            <path d="${svgArc(A.x, A.y, rA, angA - 18, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            <path d="${svgArc(B.x, B.y, rB, angB - 18, angB + 18)}" fill="none" stroke="#2C6AA0" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            <g opacity="${e.toFixed(2)}">
              <circle cx="${P.x}" cy="${P.y}" r="4.6" fill="#C88D2A" stroke="#FFF" stroke-width="1.5"/>
              <text x="${P.x}" y="${P.y - 11}" text-anchor="middle" font-size="13" font-weight="900" fill="#9A6B19">P</text>
              <circle cx="${Q.x}" cy="${Q.y}" r="4.4" fill="#64748B" stroke="#FFF" stroke-width="1.5"/>
              <text x="${Q.x}" y="${Q.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#475569">Q</text>
            </g>
          `;
          if (op > 0.02) {
            cp = `<g opacity="${op.toFixed(2)}">${buildRealisticCompassInnerSVG(B.x, B.y, B.x + rB * Math.cos(rad), B.y + rB * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: rB, width: 320, height: 176 })}</g>`;
          }
        }
        if (arcLayer) arcLayer.innerHTML = ar;
        if (animLayer) animLayer.innerHTML = cp;
        if (ms < 2180) animState.rafId = requestAnimationFrame(tick);
        else { animState.rafId = null; audio.pop(); local.k1Played = true; render(); }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    mainEl.querySelector('#k1-play')?.addEventListener('click', () => { if (!played) playAnim(); });
    mainEl.querySelector('#k1-replay')?.addEventListener('click', () => playAnim());

    if (locked && local.k1Anim === 'connect') {
      local.k1Anim = 'done';
      animateTwoSidesConnect(animState, mainEl.querySelector('#k1-side-pa'), mainEl.querySelector('#k1-side-pb'), P, A, B);
    }

    mainEl.querySelectorAll('[data-k1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked || !played) return;
        audio.tap();
        local.k1Pick = b.dataset.k1;
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: played && Boolean(local.k1Pick),
      missingMsg: !played ? '请先点击圆规，观察两段圆弧画在哪里' : '请选择第三个顶点的位置',
      onCheck: () => {
        const ok = local.k1Pick === 'P 点';
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.k1Anim = 'connect';
          local.feedback = {
            ok: true,
            head: '✦ 判断准确！',
            msg: '分别按照另外两条边的长度画弧，两段圆弧的交点就是第三个顶点。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看看 Q 点落在了哪里',
            msg: 'Q 点落在底边 AB 上，三点在同一直线上围不成三角形；只有两段圆弧的交点 P 才是第三个顶点。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 5: 理知识 2/4｜圆规开口需要改变吗？(320×188, 动画在上、提问与选项在下)
     点击圆规 -> 量取 5cm -> A画弧 -> 保持开口不变平移到 B -> B画弧
     ========================================================================== */
  function renderStep5K2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const played = local.k2Played;
    const L_WAIST = 82; // 5厘米
    const A = { x: 124, y: 168 }, B = { x: 196, y: 168 };
    const C = { x: 160, y: 168 - Math.sqrt(L_WAIST * L_WAIST - 36 * 36) }; // 94.32
    const angA = (Math.atan2(C.y - A.y, C.x - A.x) * 180) / Math.PI; // -63.95
    const angB = (Math.atan2(C.y - B.y, C.x - B.x) * 180) / Math.PI; // -116.05
    const refX1 = 28, refY = 38;

    const topTip = !played && !locked
      ? renderFloatTip('点一点', '点击圆规，观察画两条腰时的开口变化', { arrowPct: 22 })
      : '';

    const staticArcs = played ? `
      <path d="${svgArc(A.x, A.y, L_WAIST, angA - 14, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
      <path d="${svgArc(B.x, B.y, L_WAIST, angB - 18, angB + 14)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
      <circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="4" fill="#C88D2A" stroke="#FFF" stroke-width="1.4"/>
      ${locked ? `
        <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y.toFixed(1)}" fill="rgba(200,141,42,0.12)" stroke="none"/>
        <line x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${A.x}" y2="${A.y}" stroke="#C88D2A" stroke-width="3" stroke-linecap="round"/>
        <line x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${B.x}" y2="${B.y}" stroke="#C88D2A" stroke-width="3" stroke-linecap="round"/>
        <text x="132" y="132" text-anchor="end" font-size="11" font-weight="900" fill="#9A6B19">5厘米</text>
        <text x="188" y="132" text-anchor="start" font-size="11" font-weight="900" fill="#9A6B19">5厘米</text>
      ` : ''}
    ` : '';

    const restingCompass = !played
      ? buildRealisticCompassInnerSVG(refX1, refY, refX1 + 36, refY, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 36, width: 320, height: 188 })
      : '';

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${played && !locked ? `<button id="k2-replay" type="button" style="position:absolute;top:8px;right:8px;z-index:4;background:rgba(255,253,248,0.92);border:1px solid #DECFA8;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;color:#6D5420;cursor:pointer;">↺ 重播</button>` : ''}
            <svg class="cr-svg" viewBox="0 0 320 188" role="img" aria-label="等腰三角形画双弧圆规开口观察动画">
              <!-- Top 5cm waist reference -->
              <line x1="${refX1}" y1="${refY}" x2="${refX1 + L_WAIST}" y2="${refY}" stroke="#C88D2A" stroke-width="3.4" stroke-linecap="round"/>
              <circle cx="${refX1}" cy="${refY}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
              <circle cx="${refX1 + L_WAIST}" cy="${refY}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
              <text x="${refX1 + L_WAIST + 10}" y="${refY + 4}" font-size="11" font-weight="800" fill="#9A6B19">腰长 5厘米</text>
              <line x1="16" y1="54" x2="304" y2="54" stroke="#E8DEC6" stroke-width="1.2"/>

              <!-- Base AB -->
              <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
              <circle cx="${A.x}" cy="${A.y}" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
              <text x="${A.x - 10}" y="${A.y + 15}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">A</text>
              <circle cx="${B.x}" cy="${B.y}" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
              <text x="${B.x + 10}" y="${B.y + 15}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">B</text>

              <g id="k2-arc-layer">${staticArcs}</g>
              <g id="k2-play" style="${!played && !locked ? 'cursor:pointer;' : ''}">
                ${restingCompass}
                ${!played && !locked ? svgRedPulseTarget(refX1 + 26, refY - 8, { hitR: 36 }) : ''}
              </g>
              <g id="k2-anim-layer" pointer-events="none"></g>
            </svg>
          </div>
        </div>

        <div class="duo-method-card ${played && !local.k2Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:8px;padding:10px 12px;">
          <div style="font-size:14px;font-weight:900;color:#172B46;">画这个等腰三角形时，圆规画完第一段圆弧，开口需要改变吗？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['保持不变', '改变开口'].map((v) => {
              let cls = local.k2Pick === v ? 'selected' : '';
              if (checked && local.k2Pick === v) cls = v === '保持不变' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k2="${v}" type="button" style="min-height:42px;font-size:14.5px;" ${locked || !played ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const playAnim = () => {
      if (locked) return;
      audio.tap();
      stopAnimState(animState);
      const tipEl = mainEl.querySelector('.cr-float-tip, .cr-canvas-tip');
      if (tipEl) tipEl.style.display = 'none';
      const playGroup = mainEl.querySelector('#k2-play');
      if (playGroup) playGroup.innerHTML = '';
      const arcLayer = mainEl.querySelector('#k2-arc-layer');
      const animLayer = mainEl.querySelector('#k2-anim-layer');
      const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };
      const t0 = performance.now();
      const spanBadge = (x1, y1, x2, y2) => {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return `
          <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#C88D2A" stroke-width="1.6" stroke-dasharray="3 2"/>
          <rect x="${(mx - 22).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="44" height="17" rx="8.5" fill="#FFFBEB" stroke="#E8C266" stroke-width="1"/>
          <text x="${mx.toFixed(1)}" y="${(my + 3).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#9A6B19">5厘米</text>
        `;
      };
      const tick = (now) => {
        const ms = now - t0;
        let ar = '';
        let cp = '';
        if (ms < 500) {
          // 1. Open compass to 5cm
          const e = ease(ms / 500);
          const r = 36 + (L_WAIST - 36) * e;
          cp = buildRealisticCompassInnerSVG(refX1, refY, refX1 + r, refY, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r, width: 320, height: 188 });
        } else if (ms < 900) {
          // 2. Glide to A
          const e = ease((ms - 500) / 400);
          const cx = refX1 + (A.x - refX1) * e;
          const cy = refY + (A.y - refY) * e;
          const ang = (angA + 18) * e;
          const rad = (ang * Math.PI) / 180;
          cp = buildRealisticCompassInnerSVG(cx, cy, cx + L_WAIST * Math.cos(rad), cy + L_WAIST * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_WAIST, width: 320, height: 188 });
        } else if (ms < 1450) {
          // 3. Sweep Arc 1 from A
          const e = ease((ms - 900) / 550);
          const cur = (angA + 18) + ((angA - 14) - (angA + 18)) * e;
          const rad = (cur * Math.PI) / 180;
          ar = `<path d="${svgArc(A.x, A.y, L_WAIST, cur, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          cp = buildRealisticCompassInnerSVG(A.x, A.y, A.x + L_WAIST * Math.cos(rad), A.y + L_WAIST * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_WAIST, width: 320, height: 188 });
        } else if (ms < 2050) {
          // 4. Highlight rigid transfer from A to B with visible 5cm span badge!
          const e = ease((ms - 1450) / 600);
          const cx = A.x + (B.x - A.x) * e;
          const cy = A.y - Math.sin(Math.PI * e) * 14;
          const ang = (angA - 14) + ((angB - 18) - (angA - 14)) * e;
          const rad = (ang * Math.PI) / 180;
          const px = cx + L_WAIST * Math.cos(rad);
          const py = cy + L_WAIST * Math.sin(rad);
          ar = `<path d="${svgArc(A.x, A.y, L_WAIST, angA - 14, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          cp = spanBadge(cx, cy, px, py) + buildRealisticCompassInnerSVG(cx, cy, px, py, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_WAIST, width: 320, height: 188 });
        } else if (ms < 2600) {
          // 5. Sweep Arc 2 from B
          const e = ease((ms - 2050) / 550);
          const cur = (angB - 18) + ((angB + 14) - (angB - 18)) * e;
          const rad = (cur * Math.PI) / 180;
          ar = `
            <path d="${svgArc(A.x, A.y, L_WAIST, angA - 14, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            <path d="${svgArc(B.x, B.y, L_WAIST, angB - 18, cur)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            ${e > 0.5 ? `<circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="4" fill="#C88D2A" stroke="#FFF" stroke-width="1.4"/>` : ''}
          `;
          cp = buildRealisticCompassInnerSVG(B.x, B.y, B.x + L_WAIST * Math.cos(rad), B.y + L_WAIST * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_WAIST, width: 320, height: 188 });
        } else {
          const e = ease((ms - 2600) / 260);
          const op = Math.max(0, 1 - e);
          const rad = ((angB + 14) * Math.PI) / 180;
          ar = `
            <path d="${svgArc(A.x, A.y, L_WAIST, angA - 14, angA + 18)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            <path d="${svgArc(B.x, B.y, L_WAIST, angB - 18, angB + 14)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>
            <circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="4" fill="#C88D2A" stroke="#FFF" stroke-width="1.4"/>
          `;
          if (op > 0.02) {
            cp = `<g opacity="${op.toFixed(2)}">${buildRealisticCompassInnerSVG(B.x, B.y, B.x + L_WAIST * Math.cos(rad), B.y + L_WAIST * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_WAIST, width: 320, height: 188 })}</g>`;
          }
        }
        if (arcLayer) arcLayer.innerHTML = ar;
        if (animLayer) animLayer.innerHTML = cp;
        if (ms < 2860) animState.rafId = requestAnimationFrame(tick);
        else { animState.rafId = null; audio.pop(); local.k2Played = true; render(); }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    mainEl.querySelector('#k2-play')?.addEventListener('click', () => { if (!played) playAnim(); });
    mainEl.querySelector('#k2-replay')?.addEventListener('click', () => playAnim());

    mainEl.querySelectorAll('[data-k2]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked || !played) return;
        audio.tap();
        local.k2Pick = b.dataset.k2;
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: played && Boolean(local.k2Pick),
      missingMsg: !played ? '请先点击圆规，观察画两条腰的过程' : '请选择圆规开口是否需要改变',
      onCheck: () => {
        const ok = local.k2Pick === '保持不变';
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 完全正确！',
            msg: '等腰三角形的两条腰一样长，所以画两段圆弧时，可以保持圆规开口不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再回想刚才圆规平移的过程',
            msg: '等腰三角形的两条腰都是 5厘米，长度完全一样，画第二段弧时圆规开口不需要改变。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 6: 理知识 3/4｜碰到了，就能围成三角形吗？(320×166, 三根可转动杆，不用圆规！)
     7cm蓝色固定底边 + 3cm金色左杆 + 4cm绿色右杆；点击闪动的杆 -> 向内合拢平放碰在一起
     ========================================================================== */
  function renderStep6K3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const played = local.k3Played;
    const SCALE = 28; // 7cm = 196px, 3cm = 84px, 4cm = 112px
    const A = { x: 62, y: 132 };
    const B = { x: 62 + 7 * SCALE, y: 132 }; // 258
    const L3 = 3 * SCALE; // 84
    const L4 = 4 * SCALE; // 112
    const M = { x: A.x + L3, y: A.y }; // 146

    const renderRods = (prog) => {
      const e = Math.max(0, Math.min(1, prog));
      const angL = -62 * (1 - e); // -62° -> 0°
      const angR = -122 + (-180 - (-122)) * e; // -122° -> -180°
      const radL = (angL * Math.PI) / 180;
      const radR = (angR * Math.PI) / 180;
      const lx = A.x + L3 * Math.cos(radL);
      const ly = A.y + L3 * Math.sin(radL) - (e > 0.92 ? 4 * (e - 0.92) / 0.08 : 0);
      const rx = B.x + L4 * Math.cos(radR);
      const ry = B.y + L4 * Math.sin(radR) - (e > 0.92 ? 4 * (e - 0.92) / 0.08 : 0);
      const yOff = e > 0.92 ? -4 * (e - 0.92) / 0.08 : 0;
      const lmx = (A.x + lx) / 2, lmy = (A.y + yOff + ly) / 2;
      const rmx = (B.x + rx) / 2, rmy = (B.y + yOff + ry) / 2;
      return `
        <!-- Left 3cm golden rod -->
        ${!played && e === 0 ? `<line x1="${A.x}" y1="${A.y}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="rgba(224,70,56,0.22)" stroke-width="15" stroke-linecap="round" class="cr-pt-pulse"/>` : ''}
        <line x1="${A.x}" y1="${(A.y + yOff).toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#C88D2A" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
        <text x="${(lmx - (1 - e) * 14).toFixed(1)}" y="${(lmy - 10).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#9A6B19">3厘米</text>

        <!-- Right 4cm emerald rod -->
        ${!played && e === 0 ? `<line x1="${B.x}" y1="${B.y}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="rgba(224,70,56,0.22)" stroke-width="15" stroke-linecap="round" class="cr-pt-pulse"/>` : ''}
        <line x1="${B.x}" y1="${(B.y + yOff).toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#1F9D63" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="3.4" fill="#1F9D63" stroke="#FFF" stroke-width="1.2"/>
        <text x="${(rmx + (1 - e) * 16).toFixed(1)}" y="${(rmy - 10).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#18794B">4厘米</text>

        ${e >= 0.99 ? `
          <circle cx="${M.x}" cy="${(M.y - 4).toFixed(1)}" r="5" fill="#E04638" stroke="#FFF" stroke-width="1.5"/>
          <circle cx="${M.x}" cy="${(M.y - 4).toFixed(1)}" r="10" fill="none" stroke="#E04638" stroke-width="1.4" opacity="0.55"/>
        ` : ''}
      `;
    };

    const topTip = !played && !locked
      ? renderFloatTip('试一试', '点击闪动的杆，试着合拢三根杆', { arrowPct: 50 })
      : '';

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${played && !locked ? `<button id="k3-replay" type="button" style="position:absolute;top:8px;right:8px;z-index:4;background:rgba(255,253,248,0.92);border:1px solid #DECFA8;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;color:#6D5420;cursor:pointer;">↺ 重播</button>` : ''}
            <svg class="cr-svg" viewBox="0 0 320 166" role="img" aria-label="3厘米、4厘米、7厘米三根杆合拢动画">
              <!-- Fixed 7cm blue base rod -->
              <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2C6AA0" stroke-width="5.5" stroke-linecap="round"/>
              <text x="${(A.x + B.x) / 2}" y="${A.y + 20}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#2C6AA0">7厘米</text>

              <g id="k3-rods" style="${!played && !locked ? 'cursor:pointer;' : ''}">
                ${renderRods(played ? 1 : 0)}
                ${!played && !locked ? `<rect x="44" y="34" width="232" height="106" fill="transparent"/>` : ''}
              </g>

              <!-- Pivot joints A & B -->
              <circle cx="${A.x}" cy="${A.y}" r="4.5" fill="#173257" stroke="#FFF" stroke-width="1.5"/>
              <circle cx="${B.x}" cy="${B.y}" r="4.5" fill="#173257" stroke="#FFF" stroke-width="1.5"/>
            </svg>
          </div>
        </div>

        <div class="duo-method-card ${played && !local.k3Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:8px;padding:10px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;">3厘米、4厘米、7厘米的三根杆，能围成三角形吗？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['能', '不能'].map((v) => {
              let cls = local.k3Pick === v ? 'selected' : '';
              if (checked && local.k3Pick === v) cls = v === '不能' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k3="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked || !played ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const playAnim = () => {
      if (locked) return;
      audio.tap();
      stopAnimState(animState);
      const tipEl = mainEl.querySelector('.cr-float-tip, .cr-canvas-tip');
      if (tipEl) tipEl.style.display = 'none';
      const rodsEl = mainEl.querySelector('#k3-rods');
      const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };
      const t0 = performance.now();
      const tick = (now) => {
        const ms = now - t0;
        const e = ease(ms / 1350);
        if (rodsEl) rodsEl.innerHTML = renderRods(e);
        if (ms < 1350) animState.rafId = requestAnimationFrame(tick);
        else { animState.rafId = null; audio.pop(); local.k3Played = true; render(); }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    mainEl.querySelector('#k3-rods')?.addEventListener('click', () => { if (!played) playAnim(); });
    mainEl.querySelector('#k3-replay')?.addEventListener('click', () => playAnim());

    mainEl.querySelectorAll('[data-k3]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked || !played) return;
        audio.tap();
        local.k3Pick = b.dataset.k3;
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: played && Boolean(local.k3Pick),
      missingMsg: !played ? '请先点击闪动的杆，看看合拢后会怎样' : '请选择「能」或「不能」',
      onCheck: () => {
        const ok = local.k3Pick === '不能';
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 观察得很透彻！',
            msg: '两条较短的边加起来恰好等于最长边，只能拼成一条直线，不能围成三角形。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看两根杆碰到一起时的样子',
            msg: '3 + 4 = 7，两根杆只有完全压平到底边上才能碰到，变成一条直线，围不成三角形。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 7: 理知识 4/4｜寻找符合条件的三角形 (320×164，3个选项 A/B/C + 右侧动态成图!)
     上方 7厘米参照线(蓝色3厘米已知)；点击任意选项，两条线段滑到蓝线后并永久保留对比，
     随后右侧直接动态折合画出该组能否拼成三角形（A/B闭合7cm，C仅6cm且压扁拼不成）！
     ========================================================================== */
  function renderStep7K4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    // Clean any legacy 'D' from older drafts
    local.k4Tested = (local.k4Tested || []).filter((k) => k !== 'D');
    local.k4Selected = (local.k4Selected || []).filter((k) => k !== 'D');
    const CM = 19; // 1cm = 19px -> 7cm = 133px (x=36..169)
    const leftX = 36;
    const x3 = leftX + 3 * CM; // 93
    const x7 = leftX + 7 * CM; // 169
    const svgH = 164;

    const OPTS = [
      { id: 'A', text: 'A. 1厘米和3厘米', s1: 1, s2: 3, c1: '#D97706', c2: '#C88D2A', ok: true, y: 66 },
      { id: 'B', text: 'B. 2厘米和2厘米', s1: 2, s2: 2, c1: '#0D9488', c2: '#1F9D63', ok: true, y: 102 },
      { id: 'C', text: 'C. 1厘米和2厘米', s1: 1, s2: 2, c1: '#7C3AED', c2: '#9333EA', ok: false, y: 138 }
    ];

    // Dynamic right-side triangle / failed-collapse mini figure for EVERY option A, B, C, D!
    const renderMiniTri = (o, triProg = 1) => {
      const e = Math.max(0, Math.min(1, triProg));
      if (e <= 0.01) return '';
      const sc = 11.5; // 3cm = 34.5px, 2cm = 23px, 1cm = 11.5px
      const baseLen = 3 * sc; // 34.5
      const bx1 = 250;
      const bx2 = bx1 + baseLen; // 284.5
      const by = o.y + 8;

      if (o.id === 'C') {
        // 3, 1, 2 -> 1 + 2 = 3: rods pivot downward from raised angles and collapse FLAT onto the 3cm base!
        const aL = -68 * (1 - e); // -68° -> 0°
        const aR = -112 + (-180 - (-112)) * e; // -112° -> -180°
        const lx = bx1 + o.s1 * sc * Math.cos((aL * Math.PI) / 180);
        const ly = by + o.s1 * sc * Math.sin((aL * Math.PI) / 180) - (e > 0.85 ? 2.6 * ((e - 0.85) / 0.15) : 0);
        const rx = bx2 + o.s2 * sc * Math.cos((aR * Math.PI) / 180);
        const ry = by + o.s2 * sc * Math.sin((aR * Math.PI) / 180) - (e > 0.85 ? 2.6 * ((e - 0.85) / 0.15) : 0);
        const yLift = e > 0.85 ? -2.6 * ((e - 0.85) / 0.15) : 0;
        return `
          <g opacity="${Math.min(1, e * 2.5).toFixed(2)}">
            <line x1="${bx1}" y1="${by}" x2="${bx2.toFixed(1)}" y2="${by}" stroke="#2C6AA0" stroke-width="2.6" stroke-linecap="round"/>
            <line x1="${bx1}" y1="${(by + yLift).toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${o.c1}" stroke-width="2.4" stroke-linecap="round"/>
            <line x1="${bx2.toFixed(1)}" y1="${(by + yLift).toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="${o.c2}" stroke-width="2.4" stroke-linecap="round"/>
            ${e >= 0.96 ? `<circle cx="${(bx1 + sc).toFixed(1)}" cy="${(by - 2.6).toFixed(1)}" r="2.6" fill="#E04638" stroke="#FFF" stroke-width="0.9"/><text x="${bx2 + 7}" y="${by + 2}" font-size="9.5" font-weight="900" fill="#C93B2B">压平</text>` : ''}
          </g>
        `;
      }

      // Real closed triangles: A(3,1,3), B(3,2,2), D(3,2,3) — true law-of-cosines geometry!
      const b = 3, a = o.s1, c = o.s2;
      const cosL = (b * b + a * a - c * c) / (2 * b * a);
      const cosR = (b * b + c * c - a * a) / (2 * b * c);
      const angTargetL = Math.acos(Math.max(-1, Math.min(1, cosL))); // rad above +x
      const angTargetR = Math.acos(Math.max(-1, Math.min(1, cosR))); // rad above -x
      // Pivot cleanly upward from flat (0 rad) to closed apex!
      const curL = angTargetL * e;
      const curR = angTargetR * e;
      const tipLx = bx1 + a * sc * Math.cos(curL);
      const tipLy = by - a * sc * Math.sin(curL);
      const tipRx = bx2 - c * sc * Math.cos(curR);
      const tipRy = by - c * sc * Math.sin(curR);
      const closed = e >= 0.96;
      const fillCol = o.id === 'A' ? 'rgba(200,141,42,0.16)' : (o.id === 'B' ? 'rgba(31,157,99,0.16)' : 'rgba(220,38,38,0.12)');
      return `
        <g opacity="${Math.min(1, e * 2.5).toFixed(2)}">
          ${closed ? `<polygon points="${bx1},${by} ${bx2.toFixed(1)},${by} ${tipLx.toFixed(1)},${tipLy.toFixed(1)}" fill="${fillCol}"/>` : ''}
          <line x1="${bx1}" y1="${by}" x2="${bx2.toFixed(1)}" y2="${by}" stroke="#2C6AA0" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="${bx1}" y1="${by}" x2="${tipLx.toFixed(1)}" y2="${tipLy.toFixed(1)}" stroke="${o.c1}" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="${bx2.toFixed(1)}" y1="${by}" x2="${tipRx.toFixed(1)}" y2="${tipRy.toFixed(1)}" stroke="${o.c2}" stroke-width="2.4" stroke-linecap="round"/>
          ${closed ? `<circle cx="${tipLx.toFixed(1)}" cy="${tipLy.toFixed(1)}" r="2.2" fill="${o.c2}" stroke="#FFF" stroke-width="0.8"/>` : ''}
          ${closed && locked && o.ok ? `<text x="${bx2 + 7}" y="${by - 2}" font-size="11" font-weight="900" fill="#237A4B">✓</text>` : ''}
        </g>
      `;
    };

    const renderBarRow = (o, slideProg = 1, triProg = 1) => {
      const tested = local.k4Tested.includes(o.id);
      const sel = local.k4Selected.includes(o.id);
      if (!tested) {
        return `
          <text x="${leftX - 10}" y="${o.y + 4}" text-anchor="end" font-size="11.5" font-weight="800" fill="#94A3B8">${o.id}</text>
          <line x1="${leftX}" y1="${o.y}" x2="${x7}" y2="${o.y}" stroke="#E5DFD0" stroke-width="2" stroke-dasharray="4 4"/>
        `;
      }
      const e = Math.max(0, Math.min(1, slideProg));
      const shift = (1 - e) * 32;
      const w1 = o.s1 * CM;
      const w2 = o.s2 * CM;
      const total = 3 + o.s1 + o.s2;
      const endX = x3 + w1 + w2;
      const totCol = total === 7 ? '#237A4B' : (total > 7 ? '#C93B2B' : '#94A3B8');
      const s2BarSvg = endX > x7
        ? `
          <line x1="${x3 + w1 + 2}" y1="${o.y}" x2="${x7}" y2="${o.y}" stroke="${o.c2}" stroke-width="4.6" stroke-linecap="round"/>
          <line x1="${x7 + 3}" y1="${o.y}" x2="${endX}" y2="${o.y}" stroke="${o.c2}" stroke-width="4.2" stroke-dasharray="4 3" stroke-linecap="butt"/>
        `
        : `<line x1="${x3 + w1 + 2}" y1="${o.y}" x2="${endX}" y2="${o.y}" stroke="${o.c2}" stroke-width="4.6" stroke-linecap="round"/>`;
      return `
        <text x="${leftX - 10}" y="${o.y + 4}" text-anchor="end" font-size="12" font-weight="900" fill="${sel ? '#173257' : '#64748B'}">${o.id}</text>
        <!-- Known 3cm blue bar -->
        <line x1="${leftX}" y1="${o.y}" x2="${x3}" y2="${o.y}" stroke="#2C6AA0" stroke-width="4.6" stroke-linecap="round"/>
        <text x="${(leftX + x3) / 2}" y="${o.y - 7}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2C6AA0">3</text>
        <!-- Sliding pair of segments behind blue 3cm -->
        <g transform="translate(${shift.toFixed(1)}, 0)" opacity="${(0.35 + 0.65 * e).toFixed(2)}">
          <line x1="${x3 + 2}" y1="${o.y}" x2="${x3 + w1}" y2="${o.y}" stroke="${o.c1}" stroke-width="4.6" stroke-linecap="round"/>
          <text x="${x3 + w1 / 2 + 1}" y="${o.y - 7}" text-anchor="middle" font-size="9.5" font-weight="900" fill="${o.c1}">${o.s1}</text>
          ${s2BarSvg}
          <text x="${x3 + w1 + w2 / 2 + 1}" y="${o.y - 7}" text-anchor="middle" font-size="9.5" font-weight="900" fill="${o.c2}">${o.s2}</text>
          <circle cx="${x3}" cy="${o.y}" r="2" fill="#FFF"/>
          <circle cx="${x3 + w1}" cy="${o.y}" r="2" fill="#FFF"/>
          <rect x="${endX + 4}" y="${o.y - 8}" width="32" height="15" rx="4" fill="#FFFDF8"/>
          <text x="${endX + 6}" y="${o.y + 4}" font-size="10" font-weight="900" fill="${totCol}">${total}厘米</text>
        </g>
        <!-- Dynamic right-hand triangle / collapse preview -->
        ${renderMiniTri(o, triProg)}
      `;
    };

    const optTip = local.k4Tested.length === 0 && !locked
      ? renderFloatTip('比一比', '点击下方任意选项，看长度和能否拼成三角形', { arrowPct: 50 })
      : '';

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="周长7厘米多组线段长度与成图对比">
              <!-- Top 7cm reference bar (blue 3cm known) -->
              <text x="${leftX - 8}" y="30" text-anchor="end" font-size="10" font-weight="800" fill="#475569">参照</text>
              <line x1="${leftX}" y1="26" x2="${x7}" y2="26" stroke="#CBD5E1" stroke-width="4.6" stroke-linecap="round"/>
              <line x1="${leftX}" y1="26" x2="${x3}" y2="26" stroke="#2C6AA0" stroke-width="4.6" stroke-linecap="round"/>
              <text x="${(leftX + x3) / 2}" y="16" text-anchor="middle" font-size="9.5" font-weight="900" fill="#2C6AA0">已知 3厘米</text>
              <text x="${x7}" y="16" text-anchor="middle" font-size="9.5" font-weight="900" fill="#237A4B">周长 7厘米</text>
              <text x="272" y="16" text-anchor="middle" font-size="9.5" font-weight="800" fill="#64748B">试拼图形</text>

              <!-- Vertical alignment guides (0cm start & 7cm target!) -->
              <line x1="${leftX}" y1="34" x2="${leftX}" y2="152" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="3 3"/>
              <line x1="${x7}" y1="32" x2="${x7}" y2="152" stroke="#237A4B" stroke-width="1.4" stroke-dasharray="4 3"/>
              <line x1="12" y1="42" x2="308" y2="42" stroke="#EDE3CE" stroke-width="1.1"/>

              <!-- Persistent comparison rows A / B / C with right-side dynamic triangles -->
              ${OPTS.map((o) => `<g id="k4-row-${o.id}">${renderBarRow(o, local.k4LatestOpt === o.id ? 0 : 1, local.k4LatestOpt === o.id ? 0 : 1)}</g>`).join('')}
            </svg>
          </div>
        </div>

        ${optTip}
        <div class="duo-method-card" style="gap:8px;padding:10px 12px;">
          <div style="font-size:13.8px;font-weight:900;color:#172B46;">周长是7厘米，已知一条边长3厘米，另外两条边可能是多少厘米？（多选）</div>
          <div style="display:grid;grid-template-columns:1fr;gap:7px;">
            ${OPTS.map((o) => {
              const sel = local.k4Selected.includes(o.id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = o.ok ? 'is-ok' : 'is-err';
              return `
                <button class="b1-check-opt ${cls}" data-k4m="${o.id}" type="button" style="padding:9px 12px;font-size:13.5px;" ${locked ? 'disabled' : ''}>
                  <span class="b1-check-box">${sel ? '✓' : ''}</span>
                  <span>${o.text}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    // Animate newly clicked option: 0..340ms bar slides behind 3cm, 340..920ms right-side triangle folds dynamically!
    if (local.k4LatestOpt) {
      const optObj = OPTS.find((x) => x.id === local.k4LatestOpt);
      local.k4LatestOpt = '';
      const rowEl = optObj ? mainEl.querySelector(`#k4-row-${optObj.id}`) : null;
      if (optObj && rowEl) {
        const t0 = performance.now();
        const tick = (now) => {
          const ms = now - t0;
          const barE = 1 - Math.pow(1 - Math.min(1, ms / 340), 3);
          const triRaw = Math.max(0, Math.min(1, (ms - 320) / 580));
          const triE = triRaw < 0.5 ? 2 * triRaw * triRaw : 1 - Math.pow(-2 * triRaw + 2, 2) / 2;
          rowEl.innerHTML = renderBarRow(optObj, barE, triE);
          if (ms < 920) animState.rafId = requestAnimationFrame(tick);
          else animState.rafId = null;
        };
        animState.rafId = requestAnimationFrame(tick);
      }
    }

    mainEl.querySelectorAll('[data-k4m]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = b.dataset.k4m;
        const firstTime = !local.k4Tested.includes(id);
        if (firstTime) {
          local.k4Tested.push(id);
          local.k4LatestOpt = id;
        }
        const idx = local.k4Selected.indexOf(id);
        if (idx >= 0) local.k4Selected.splice(idx, 1);
        else local.k4Selected.push(id);
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.k4Selected.length > 0,
      missingMsg: '请点击选项比一比，并选出所有符合条件的组合',
      onCheck: () => {
        const ok = local.k4Selected.length === 2 && local.k4Selected.includes('A') && local.k4Selected.includes('B');
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          // Ensure all 3 comparisons & right-side figures are visible upon completion!
          ['A', 'B', 'C'].forEach((k) => { if (!local.k4Tested.includes(k)) local.k4Tested.push(k); });
          local.feedback = {
            ok: true,
            head: '✦ 全部找对啦！',
            msg: 'A（3、1、3）和 B（3、2、2）总长都是 7 厘米，而且都能拼成三角形；C 总长只有 6 厘米，而且 1 + 2 = 3 会压平，围不成三角形！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '对照 7厘米 绿虚线和右侧试拼图形再查一查',
            msg: '既要正好对齐 7厘米 虚线，又要能在右侧拼出闭合三角形（选出全部符合的选项）。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => {
        local.k4Selected = local.k4Selected.filter((x) => x === 'A' || x === 'B');
        local.feedback = null;
        render();
      }
    });
  }

  /* ==========================================================================
     Step 5: 做练习第 1 题｜制作六瓣窗花 (320×222，保留原尺规流程 + 右上精致窗花样图 + 答对剪纸拼花贴窗动画!)
     长线段=74, 短线段=56; A(132,186) B(188,186) C(160,117.5)
     Phases: 0=量短底 -> 1=点A画底AB -> 2=量长腰 -> 3=点A放圆规 -> 4=A画弧 -> 5=点B移圆规 -> 6=B画弧 -> 7=点C连边 -> 8=完成
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s5Phase;
    const L_LEG = 74, L_BASE = 56;
    const Y_LONG = 38, Y_SHORT = 64;
    const A = { x: 132, y: 186 }, B = { x: 188, y: 186 };
    const C = { x: 160, y: 186 - Math.sqrt(L_LEG * L_LEG - 28 * 28) }; // 117.5
    const angA = (Math.atan2(C.y - A.y, C.x - A.x) * 180) / Math.PI; // -67.77°
    const angB = (Math.atan2(C.y - B.y, C.x - B.x) * 180) / Math.PI; // -112.23°
    const svgH = 224;
    const vCol = { A: '#EA580C', B: '#1F9D63', C: '#7C3AED' };

    // Helper: 6-petal Chinese paper-cut window flower mounted on a wooden windowpane (top-right x=224..304, y=6..80)
    // Each petal is mathematically similar to the drawn isosceles triangle (base : leg = 56 : 74)!
    const WX = 264, WY = 42; // Windowpane center
    const HEX_R = 11.6; // Side length of central regular hexagon = base of each petal (fills ~80% of windowpane!)
    const HEX_APOTHEM = HEX_R * (SQRT3 / 2); // 10.05
    const PETAL_H = HEX_R * (Math.sqrt(L_LEG * L_LEG - (L_BASE / 2) * (L_BASE / 2)) / L_BASE); // 14.18 (exact 74:56 ratio!)

    const renderSingleWindowPetal = (deg, { opacity = 1, scale = 1, highlight = false, filigree = true } = {}) => {
      const yBase = -HEX_APOTHEM;
      const yTip = -(HEX_APOTHEM + PETAL_H);
      const halfB = HEX_R / 2;
      const dCutY1 = yBase - PETAL_H * 0.24;
      const dCutY2 = yBase - PETAL_H * 0.62;
      const dCutMid = (dCutY1 + dCutY2) / 2;
      return `
        <g transform="translate(${WX},${WY}) rotate(${deg}) scale(${scale.toFixed(3)})" opacity="${opacity.toFixed(2)}">
          <polygon points="${(-halfB).toFixed(2)},${yBase.toFixed(2)} ${halfB.toFixed(2)},${yBase.toFixed(2)} 0,${yTip.toFixed(2)}"
            fill="#C9352B" stroke="${highlight ? '#F5C451' : '#A6221B'}" stroke-width="${highlight ? 1.45 : 0.45}"
            ${highlight ? 'stroke-dasharray="2.4 1.6"' : ''} stroke-linejoin="round"/>
          ${filigree ? `
            <polygon points="0,${dCutY2.toFixed(2)} 1.6,${dCutMid.toFixed(2)} 0,${dCutY1.toFixed(2)} -1.6,${dCutMid.toFixed(2)}"
              fill="#D9ECF5" opacity="0.88"/>
          ` : ''}
          ${highlight ? `<circle cx="0" cy="${yTip.toFixed(2)}" r="2.2" fill="#FDE047" stroke="#FFF" stroke-width="0.7"/>` : ''}
        </g>
      `;
    };

    const hexPts = Array.from({ length: 6 }, (_, i) => {
      const a = ((i * 60 - 60) * Math.PI) / 180;
      return `${(WX + HEX_R * Math.cos(a)).toFixed(2)},${(WY + HEX_R * Math.sin(a)).toFixed(2)}`;
    }).join(' ');

    const renderWindowPaneSVG = (mode = 'sample', animMs = 0) => {
      // mode === 'sample': before check (1 top petal highlighted with golden dashed border, 5 other petals softly visible)
      // mode === 'animate': post-check celebration (child's petal pops in, then 5 more fan out 60° by 60° to complete!)
      const isAnim = mode === 'animate';
      let petalsHtml = '';
      let centerOp = 0.72;
      let sheenOp = 0;
      let doneBadge = false;

      if (!isAnim) {
        for (let i = 1; i < 6; i++) {
          petalsHtml += renderSingleWindowPetal(i * 60, { opacity: 0.46, filigree: true });
        }
        petalsHtml += renderSingleWindowPetal(0, { opacity: 0.98, highlight: true, filigree: true });
      } else {
        // Timeline: 0..550ms child triangle turns red; 550..1750ms petals 0..5 appear one by one every 180ms; 1750..2200ms sparkle
        centerOp = Math.max(0, Math.min(1, (animMs - 450) / 260));
        for (let i = 0; i < 6; i++) {
          const start = 520 + i * 185;
          const u = Math.max(0, Math.min(1, (animMs - start) / 240));
          if (u > 0) {
            const pop = u < 0.7 ? (u / 0.7) * 1.08 : 1.08 - ((u - 0.7) / 0.3) * 0.08;
            petalsHtml += renderSingleWindowPetal(i * 60, { opacity: Math.min(1, u * 1.3), scale: pop, filigree: true });
          }
        }
        if (animMs >= 1650) {
          sheenOp = Math.sin(Math.min(1, (animMs - 1650) / 500) * Math.PI) * 0.65;
          doneBadge = animMs >= 1820;
        }
      }

      return `
        <g id="s5-window-group">
          <!-- Wooden window frame + pale sky-blue sunlit glass + cream muntin crossbars -->
          <rect x="225" y="7" width="78" height="70" rx="7" fill="#D9ECF5" stroke="#A68B6B" stroke-width="3.4"/>
          <line x1="264" y1="9" x2="264" y2="75" stroke="#FAF4E8" stroke-width="2.6"/>
          <line x1="227" y1="42" x2="301" y2="42" stroke="#FAF4E8" stroke-width="2.6"/>
          <!-- Subtle diagonal glass reflection -->
          <polygon points="231,11 247,11 231,32" fill="rgba(255,255,255,0.42)"/>
          <!-- Central red paper-cut core + intricate hollow star center -->
          <g opacity="${centerOp.toFixed(2)}">
            <polygon points="${hexPts}" fill="#C9352B"/>
            <circle cx="${WX}" cy="${WY}" r="3.4" fill="#D9ECF5" opacity="0.92"/>
            <circle cx="${WX}" cy="${WY}" r="1.5" fill="#C9352B"/>
          </g>
          ${petalsHtml}
          ${sheenOp > 0.01 ? `<rect x="227" y="9" width="74" height="66" rx="5" fill="#FFF7D6" opacity="${sheenOp.toFixed(2)}"/>` : ''}
          ${doneBadge
            ? `<rect x="234" y="64" width="60" height="14" rx="7" fill="#B91C1C"/><text x="264" y="74" text-anchor="middle" font-size="8.6" font-weight="900" fill="#FFFDF8">贴上窗户 ✦</text>`
            : `<text x="264" y="88" text-anchor="middle" font-size="9.2" font-weight="800" fill="#8C6239">${isAnim ? '六瓣窗花' : '窗花样图'}</text>`
          }
        </g>
      `;
    };

    const renderDrawnPetalFill = (fillProg = 1) => {
      const e = Math.max(0, Math.min(1, fillProg));
      if (e <= 0.01) return '';
      const midY = (A.y + C.y) / 2 + 8;
      return `
        <g opacity="${e.toFixed(2)}">
          <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y.toFixed(1)}" fill="rgba(201,53,43,0.86)"/>
          <!-- Traditional Chinese paper-cut hollow diamond filigree inside the child's drawn petal -->
          <polygon points="${C.x},${(midY - 15).toFixed(1)} ${(C.x + 7.5).toFixed(1)},${midY.toFixed(1)} ${C.x},${(midY + 13).toFixed(1)} ${(C.x - 7.5).toFixed(1)},${midY.toFixed(1)}"
            fill="#FFFDF8" opacity="0.90"/>
          <polygon points="${C.x},${(midY - 7).toFixed(1)} ${(C.x + 3.4).toFixed(1)},${midY.toFixed(1)} ${C.x},${(midY + 6).toFixed(1)} ${(C.x - 3.4).toFixed(1)},${midY.toFixed(1)}"
            fill="#C9352B" opacity="0.88"/>
          <!-- Keep drawn blue base & golden legs crisply highlighted over paper-cut petal -->
          <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${A.x}" y2="${A.y}" stroke="#E2A93B" stroke-width="3" stroke-linecap="round"/>
          <line x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${B.x}" y2="${B.y}" stroke="#E2A93B" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;
    };

    const staticSvg = `
      <!-- Top-left reference segments (always preserved!) -->
      <line x1="20" y1="${Y_LONG}" x2="${20 + L_LEG}" y2="${Y_LONG}" stroke="#C88D2A" stroke-width="${p >= 3 ? 3.8 : 3.2}" stroke-linecap="round"/>
      <circle cx="20" cy="${Y_LONG}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="${20 + L_LEG}" cy="${Y_LONG}" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <text x="${20 + L_LEG + 12}" y="${Y_LONG + 4}" font-size="11" font-weight="800" fill="#9A6B19">长线段（两腰）</text>

      <line x1="20" y1="${Y_SHORT}" x2="${20 + L_BASE}" y2="${Y_SHORT}" stroke="#2C6AA0" stroke-width="${p === 1 ? 3.8 : 3.2}" stroke-linecap="round"/>
      <circle cx="20" cy="${Y_SHORT}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="${20 + L_BASE}" cy="${Y_SHORT}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <text x="${20 + L_BASE + 12}" y="${Y_SHORT + 4}" font-size="11" font-weight="800" fill="#2C6AA0">短线段（底边）</text>

      <!-- Top-right compact 6-petal paper-cut window flower sample (or animated final window when locked!) -->
      ${!locked ? renderWindowPaneSVG('sample') : ''}

      <line x1="14" y1="92" x2="306" y2="92" stroke="#E8DEC6" stroke-width="1.2"/>

      <!-- Baseline ray from A (B hidden until p >= 2!) -->
      <line x1="${A.x}" y1="${A.y}" x2="286" y2="${A.y}" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>
      <line id="s5-base-live" x1="${A.x}" y1="${A.y}" x2="${p >= 2 ? B.x : A.x}" y2="${A.y}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      ${p >= 2 ? `
        <path d="${svgArc(A.x, A.y, L_BASE, -14, 14)}" fill="none" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="3.5 3" stroke-linecap="round"/>
        <circle cx="${B.x}" cy="${B.y}" r="4.1" fill="${vCol.B}" stroke="#FFF" stroke-width="1.4"/>
        <text x="${B.x}" y="${B.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.B}">B</text>
      ` : ''}
      <circle cx="${A.x}" cy="${A.y}" r="4.1" fill="${vCol.A}" stroke="#FFF" stroke-width="1.4"/>
      <text x="${A.x}" y="${A.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.A}">A</text>
    `;

    const savedArcs = `
      ${p >= 5 ? `<path d="${svgArc(A.x, A.y, L_LEG, angA - 16, -10)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 7 ? `<path d="${svgArc(B.x, B.y, L_LEG, -170, angB + 16)}" fill="none" stroke="#C88D2A" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTri = p >= 8 ? `
      <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y.toFixed(1)}" fill="rgba(200,141,42,0.12)" stroke="#C88D2A" stroke-width="3" stroke-linejoin="round"/>
      <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="4.3" fill="${vCol.C}" stroke="#FFF" stroke-width="1.5"/>
      <text x="${C.x}" y="${(C.y - 10).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.C}">C</text>
    ` : (p === 7 ? `
      <line id="s5-side-ca" x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${C.x}" y2="${C.y.toFixed(1)}" stroke="#C88D2A" stroke-width="3" stroke-linecap="round"/>
      <line id="s5-side-cb" x1="${C.x}" y1="${C.y.toFixed(1)}" x2="${C.x}" y2="${C.y.toFixed(1)}" stroke="#C88D2A" stroke-width="3" stroke-linecap="round"/>
      <text x="${C.x}" y="${(C.y - 16).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.C}">C</text>
    ` : '');

    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (p === 0) topTip = renderFloatTip('第一步', '点击短线段红点，量出花瓣底边长', { arrowPct: 24 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '点击 A 点，画出花瓣底边', { xPct: 48, yPct: 55, arrowPct: 40 });
      else if (p === 2) topTip = renderFloatTip('第三步', '点击长线段红点，量出花瓣两腰长', { arrowPct: 29 });
      else if (p === 3) canvasTip = renderCanvasTip('第四步', '点击 A 点，放置圆规', { xPct: 48, yPct: 55, arrowPct: 40 });
      else if (p === 4) canvasTip = renderCanvasTip('第五步', '按住蓝色笔尖，沿箭头向上画弧', { xPct: 58, yPct: 41, arrowPct: 56 });
      else if (p === 5) canvasTip = renderCanvasTip('第六步', '点击 B 点，移动圆规', { xPct: 60, yPct: 40, arrowPct: 48 });
      else if (p === 6) canvasTip = renderCanvasTip('第七步', '拖动笔尖，直到两段圆弧相交', { xPct: 52, yPct: 41, arrowPct: 42 });
      else if (p === 7) canvasTip = renderCanvasTip('第八步', '点击交点 C，完成这片花瓣', { xPct: 50, yPct: 35, arrowPct: 50 });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">窗花由6片一样的三角形花瓣组成。用长线段作两腰，短线段作底边，画出其中一片。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[8], '先用短线段画出底边 AB，再量出长线段的长度，分别以 A、B 为针尖画两段相交的圆弧找交点 C。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 4 || p === 6) {
      const isA = p === 4;
      const cx = isA ? A.x : B.x;
      const targetAng = isA ? angA - 2 : angB + 2;
      mountCompassRuler(host, {
        width: 320,
        height: svgH,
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
      if (p === 0) restingCompass = buildRealisticCompassInnerSVG(20, Y_SHORT, 46, Y_SHORT, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 26, width: 320, height: svgH });
      else if (p === 1) restingCompass = buildRealisticCompassInnerSVG(20, Y_SHORT, 20 + L_BASE, Y_SHORT, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_BASE, width: 320, height: svgH });
      else if (p === 2) restingCompass = buildRealisticCompassInnerSVG(20, Y_LONG, 50, Y_LONG, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 30, width: 320, height: svgH });
      else if (p === 3) restingCompass = buildRealisticCompassInnerSVG(20, Y_LONG, 20 + L_LEG, Y_LONG, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LEG, width: 320, height: svgH });
      else if (p === 5) {
        const rad = ((angA - 6) * Math.PI) / 180;
        restingCompass = buildRealisticCompassInnerSVG(A.x, A.y, A.x + L_LEG * Math.cos(rad), A.y + L_LEG * Math.sin(rad), { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L_LEG, width: 320, height: svgH });
      }

      const initFlowerHtml = locked
        ? (local.s5ProofAnim === 'play'
            ? renderWindowPaneSVG('animate', 0)
            : renderDrawnPetalFill(1) + renderWindowPaneSVG('animate', 2200))
        : '';

      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="制作六瓣窗花等腰三角形花瓣">
              ${staticSvg}
              ${savedArcs}
              ${doneTri}
              <g id="s5-flower-layer">${initFlowerHtml}</g>
              <g id="s5-anim" pointer-events="none">${restingCompass}</g>
              ${p === 0 && !locked ? `<g id="s5-tap-short" style="cursor:pointer;">${svgRedPulseTarget(20 + L_BASE, Y_SHORT)}</g>` : ''}
              ${p === 1 && !locked ? `<g id="s5-tap-a-base" style="cursor:pointer;">${svgRedPulseTarget(A.x, A.y)}</g>` : ''}
              ${p === 2 && !locked ? `<g id="s5-tap-long" style="cursor:pointer;">${svgRedPulseTarget(20 + L_LEG, Y_LONG)}</g>` : ''}
              ${p === 3 && !locked ? `<g id="s5-tap-a-leg" style="cursor:pointer;">${svgRedPulseTarget(A.x, A.y)}</g>` : ''}
              ${p === 5 && !locked ? `<g id="s5-tap-b" style="cursor:pointer;">${svgRedPulseTarget(B.x, B.y)}</g>` : ''}
              ${p === 7 && !locked ? `<g id="s5-tap-c" style="cursor:pointer;">${svgRedPulseTarget(C.x, C.y)}</g>` : ''}
              ${locked ? `
                <circle cx="${A.x}" cy="${A.y}" r="4.1" fill="${vCol.A}" stroke="#FFF" stroke-width="1.4"/>
                <circle cx="${B.x}" cy="${B.y}" r="4.1" fill="${vCol.B}" stroke="#FFF" stroke-width="1.4"/>
                <circle cx="${C.x}" cy="${C.y.toFixed(1)}" r="4.3" fill="${vCol.C}" stroke="#FFF" stroke-width="1.5"/>
              ` : ''}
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

      // Post-check 60fps Chinese paper-cut 6-petal window flower assembly animation!
      if (locked && local.s5ProofAnim === 'play') {
        local.s5ProofAnim = 'done';
        const flowerLayer = host.querySelector('#s5-flower-layer');
        const t0 = performance.now();
        const totalDur = 2150;
        const tick = (now) => {
          const ms = now - t0;
          const petalFillProg = Math.min(1, ms / 520);
          // Also glide a small glowing red petal ghost from △ABC up to the windowpane between 420..760ms
          let glideHtml = '';
          if (ms >= 380 && ms <= 780) {
            const gU = (ms - 380) / 400;
            const gE = 1 - Math.pow(1 - gU, 3);
            const gx = C.x + (WX - C.x) * gE;
            const gy = (A.y + C.y) / 2 + (WY - 14 - (A.y + C.y) / 2) * gE;
            const gSc = 1 - 0.72 * gE;
            glideHtml = `
              <g transform="translate(${gx.toFixed(1)},${gy.toFixed(1)}) scale(${gSc.toFixed(3)})" opacity="${(1 - gU * 0.45).toFixed(2)}">
                <polygon points="-24,26 24,26 0,-30" fill="#DC2626" stroke="#FDE047" stroke-width="2"/>
              </g>
            `;
          }
          if (flowerLayer) {
            flowerLayer.innerHTML = renderDrawnPetalFill(petalFillProg) + renderWindowPaneSVG('animate', ms) + glideHtml;
          }
          if (ms < totalDur) animState.rafId = requestAnimationFrame(tick);
          else animState.rafId = null;
        };
        animState.rafId = requestAnimationFrame(tick);
      }

      const layer = host.querySelector('#s5-anim');
      host.querySelector('#s5-tap-short')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 0) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 20, cy: Y_SHORT, r: 26, ang: 0 }, { cx: 20, cy: Y_SHORT, r: L_BASE, ang: 0 }, { width: 320, height: svgH, duration: 240 }, () => {
          audio.pop(); local.s5Phase = 1; render();
        });
      });
      host.querySelector('#s5-tap-a-base')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 1) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 20, cy: Y_SHORT, r: L_BASE, ang: 0 }, { cx: A.x, cy: A.y, r: L_BASE, ang: 0 }, { width: 320, height: svgH, duration: 360 }, () => {
          animateStraightedgeDraw(animState, host.querySelector('#s5-base-live'), A.x, A.y, B.x, B.y, { duration: 240 }, () => {
            audio.pop(); local.s5Phase = 2; render();
          });
        });
      });
      host.querySelector('#s5-tap-long')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 2) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 20, cy: Y_LONG, r: 30, ang: 0 }, { cx: 20, cy: Y_LONG, r: L_LEG, ang: 0 }, { width: 320, height: svgH, duration: 240 }, () => {
          audio.pop(); local.s5Phase = 3; render();
        });
      });
      host.querySelector('#s5-tap-a-leg')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 3) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: 20, cy: Y_LONG, r: L_LEG, ang: 0 }, { cx: A.x, cy: A.y, r: L_LEG, ang: -10 }, { width: 320, height: svgH, duration: 360 }, () => {
          audio.pop(); local.s5CR = createEmptyCRState('compass'); local.s5Phase = 4; render();
        });
      });
      host.querySelector('#s5-tap-b')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 5) return;
        audio.tap();
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L_LEG, ang: angA - 6 }, { cx: B.x, cy: B.y, r: L_LEG, ang: -170 }, { width: 320, height: svgH, duration: 360 }, () => {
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

    bindHint(mainEl, 8);
    const ready = local.s5Phase >= 8;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示量出底边与两腰、画两段圆弧，并点交点 C 完成等腰三角形花瓣',
      onCheck: () => {
        recordResult(8, true);
        audio.correct();
        local.s5ProofAnim = 'play';
        local.feedback = {
          ok: true,
          head: '✦ 六瓣剪纸窗花贴上窗户啦！',
          msg: '你画的等腰三角形花瓣两腰相等，复制 6 片旋转拼接，正好围成一朵漂亮的六瓣窗花！'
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
    const A = { x: 110, y: 190 }, B = { x: 210, y: 190 };
    const rA = isMidFirst ? 80 : 60;
    const rB = isMidFirst ? 60 : 80;
    const C = { x: isMidFirst ? 174 : 146, y: 142 };
    const angA = isMidFirst ? -36.87 : -53.13;
    const angB = isMidFirst ? -126.87 : -143.13;
    const firstBarY = isMidFirst ? Y_MID : Y_SHORT;
    const secondBarY = isMidFirst ? Y_SHORT : Y_MID;
    const firstCol = isMidFirst ? '#2C6AA0' : '#C88D2A';
    const secondCol = isMidFirst ? '#C88D2A' : '#2C6AA0';
    const svgH = locked ? 290 : 222;
    const vCol = { A: '#EA580C', B: '#1F9D63', C: '#7C3AED' };

    // Proof edges dynamically match whichever mirror orientation the child drew (NO duplicated gray bars!)
    const proofEdges = [
      { label: 'AB', color: '#173257', x1: A.x, y1: A.y, x2: B.x, y2: B.y },
      isMidFirst
        ? { label: 'CA', color: '#2C6AA0', x1: C.x, y1: C.y, x2: A.x, y2: A.y }
        : { label: 'CB', color: '#2C6AA0', x1: C.x, y1: C.y, x2: B.x, y2: B.y },
      isMidFirst
        ? { label: 'CB', color: '#C88D2A', x1: C.x, y1: C.y, x2: B.x, y2: B.y }
        : { label: 'CA', color: '#C88D2A', x1: C.x, y1: C.y, x2: A.x, y2: A.y }
    ];
    const proofOpts = { alignX: 88, dividerY: 218, rowStartY: 234, rowGap: 20, equalEndCount: 0, refCompare: false, hideAlignCaption: true, vertexColors: vCol };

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
        <circle cx="${B.x}" cy="${B.y}" r="4.1" fill="${vCol.B}" stroke="#FFF" stroke-width="1.4"/>
        <text x="${B.x}" y="${B.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.B}">B</text>
      ` : ''}
      <circle cx="${A.x}" cy="${A.y}" r="4.1" fill="${vCol.A}" stroke="#FFF" stroke-width="1.4"/>
      <text x="${A.x}" y="${A.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.A}">A</text>
    `;

    const savedArcs = `
      ${p >= 5 ? `<path d="${svgArc(A.x, A.y, rA, angA - 18, -8)}" fill="none" stroke="${firstCol}" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 8 ? `<path d="${svgArc(B.x, B.y, rB, -172, angB + 18)}" fill="none" stroke="${secondCol}" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTri = p >= 9 ? `
      <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}" fill="rgba(35,122,75,0.12)" stroke="${locked ? '#94A3B8' : '#237A4B'}" stroke-width="${locked ? 2.2 : 3}" stroke-linejoin="round"/>
      <circle cx="${C.x}" cy="${C.y}" r="4.3" fill="${vCol.C}" stroke="#FFF" stroke-width="1.5"/>
      <text x="${C.x}" y="${C.y - 10}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.C}">C</text>
    ` : (p === 8 ? `
      <line id="s6-side-ca" x1="${C.x}" y1="${C.y}" x2="${C.x}" y2="${C.y}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <line id="s6-side-cb" x1="${C.x}" y1="${C.y}" x2="${C.x}" y2="${C.y}" stroke="#237A4B" stroke-width="3" stroke-linecap="round"/>
      <text x="${C.x}" y="${C.y - 16}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${vCol.C}">C</text>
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
        ${!locked ? renderCollapsibleHint(local.hintsOpen[9], '先用最长线段画底边 AB，再分别量出中线段和短线段的长度画弧找交点 C，左右两种顺序都可以。') : ''}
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
            <svg class="cr-svg" viewBox="${locked ? '0 24 320 264' : `0 0 320 ${svgH}`}" role="img" aria-label="三边不等机器人三角支架作图">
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

    bindHint(mainEl, 9);
    const ready = local.s6Phase >= 9;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示用三条线段完成底边、双弧与三角形连接',
      onCheck: () => {
        recordResult(9, true);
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
     Step 7: 做练习第 3 题｜修复奥林匹斯徽章（综合思考挑战：自主选择圆规开口 AD / DE / AB！）
     精确几何尺寸（100%真实计算，绝无假交点！）：
       外框大等边三角形 △ABC: A(86, 204), B(234, 204), C(160, 75.83), 边长 AB = 148
       底边分段: AD = 34, DE = 80, EB = 34 -> D(120, 204), E(200, 204)
       - 选 AD (r=34): 34 + 34 = 68 < 80 -> 两段圆弧相距 12px 够不着，无交点！
       - 选 DE (r=80): 精确交点 F(160, 134.72) 在徽章内部 -> 三边均 = 80 的小等边三角形！
       - 选 AB (r=148): 精确交点 P(160, 61.51) 在外框顶点 C(160, 75.83) 上方 14.3px -> 交点落在徽章外部！
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const pick = local.s7RadiusPick || '';
    const arcsDone = Boolean(local.s7ArcsDone);
    const connected = Boolean(local.s7Connected);

    const S = 148;
    const A = { x: 86, y: 204 }, B = { x: 234, y: 204 }, C = { x: 160, y: 204 - (S / 2) * SQRT3 }; // C.y = 75.83
    const D = { x: 120, y: 204 }, E = { x: 200, y: 204 }; // AD=34, DE=80, EB=34
    const F = { x: 160, y: 204 - 40 * SQRT3 }; // 134.72 (exact r=DE=80 intersection)
    const P_OUT = { x: 160, y: 204 - Math.sqrt(S * S - 40 * 40) }; // 61.51 (exact r=AB=148 intersection, OUTSIDE above C!)
    const svgH = 230;

    const RADIUS_OPTS = [
      { id: 'AD', label: '开口 = AD', r: 34, measFrom: A, measTo: D, color: '#60A5FA', arcDStart: -8, arcDEnd: -82, arcEStart: -172, arcEEnd: -98 },
      { id: 'DE', label: '开口 = DE', r: 80, measFrom: D, measTo: E, color: '#F5C451', arcDStart: -8, arcDEnd: -74, arcEStart: -172, arcEEnd: -106 },
      { id: 'AB', label: '开口 = AB', r: 148, measFrom: A, measTo: B, color: '#F97316', arcDStart: -52, arcDEnd: -82, arcEStart: -128, arcEEnd: -98 }
    ];
    const activeOpt = RADIUS_OPTS.find((x) => x.id === pick) || null;

    // Helper: 4-pointed Olympic golden star path
    const starPath = (cx, cy, rOut, rIn) => {
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        const r = i % 2 === 0 ? rOut : rIn;
        pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const renderBadgeInlaySVG = (inlayProg = 1) => {
      const e = Math.max(0, Math.min(1, inlayProg));
      if (e <= 0.01) return '';
      const starE = Math.max(0, Math.min(1, (e - 0.35) / 0.65));
      const starScale = starE < 0.7 ? (starE / 0.7) * 1.15 : 1.15 - ((starE - 0.7) / 0.3) * 0.15;
      const starCy = (C.y + F.y) / 2 + 5; // centered with generous breathing room inside upper chamber
      const sheenOp = Math.sin(e * Math.PI) * 0.55;
      return `
        <g>
          <!-- Metallic embossed gold triangle inlay △DEF -->
          <polygon points="${D.x},${D.y} ${E.x},${E.y} ${F.x},${F.y.toFixed(1)}"
            fill="url(#oly-gold-inlay)" stroke="#FFF0B8" stroke-width="2.2" stroke-linejoin="round" opacity="${Math.min(1, e * 1.5).toFixed(2)}"/>
          <polygon points="${D.x + 5.5},${D.y - 3.2} ${E.x - 5.5},${E.y - 3.2} ${F.x},${(F.y + 6.4).toFixed(1)}"
            fill="none" stroke="rgba(120,74,14,0.55)" stroke-width="1.1" stroke-linejoin="round" opacity="${Math.min(1, e * 1.4).toFixed(2)}"/>
          <!-- Shimmer sweep across inlaid gold -->
          ${sheenOp > 0.02 ? `
            <polygon points="${D.x},${D.y} ${E.x},${E.y} ${F.x},${F.y.toFixed(1)}" fill="url(#oly-gold-sheen)" opacity="${sheenOp.toFixed(2)}"/>
          ` : ''}
          <!-- 4-pointed Olympic star blooming inside the upper badge chamber -->
          ${starE > 0.02 ? `
            <g transform="translate(160,${starCy.toFixed(1)}) scale(${starScale.toFixed(3)})" opacity="${Math.min(1, starE * 1.4).toFixed(2)}">
              <circle cx="0" cy="0" r="9.5" fill="rgba(251,211,115,0.20)"/>
              <polygon points="${starPath(0, 0, 10.5, 2.7)}" fill="url(#oly-gold-rim)" stroke="#FFF8DC" stroke-width="0.6"/>
            </g>
          ` : ''}
          ${e >= 0.96 ? `
            <rect x="218" y="16" width="84" height="20" rx="10" fill="rgba(245,196,81,0.18)" stroke="rgba(245,196,81,0.65)" stroke-width="1"/>
            <text x="260" y="29.5" text-anchor="middle" font-size="9.5" font-weight="900" fill="#FDE68A">徽章已修复 ✦</text>
          ` : ''}
        </g>
      `;
    };

    const renderStaticArcsResult = () => {
      if (!activeOpt || !arcsDone) return '';
      const o = activeOpt;
      const arcD = svgArc(D.x, D.y, o.r, o.arcDEnd, o.arcDStart);
      const arcE = svgArc(E.x, E.y, o.r, o.arcEStart, o.arcEEnd);
      let extraOutcome = '';
      if (o.id === 'AD') {
        // Exact 12px gap between D+34 (x=154) and E-34 (x=166)
        extraOutcome = `
          <line x1="154" y1="186" x2="166" y2="186" stroke="#FB7185" stroke-width="2" stroke-dasharray="2.5 2.5"/>
          <rect x="108" y="138" width="104" height="20" rx="10" fill="rgba(225,29,72,0.22)" stroke="#FB7185" stroke-width="1"/>
          <text x="160" y="151.5" text-anchor="middle" font-size="9.8" font-weight="900" fill="#FECDD3">够不着，没有交点</text>
        `;
      } else if (o.id === 'AB') {
        // Exact intersection P_OUT(160, 61.51) ABOVE outer vertex C(160, 75.83) — clearly OUTSIDE the badge!
        extraOutcome = `
          <line x1="${D.x}" y1="${D.y}" x2="${P_OUT.x}" y2="${P_OUT.y.toFixed(1)}" stroke="#FB923C" stroke-width="1.3" stroke-dasharray="3.5 3.5" opacity="0.62"/>
          <line x1="${E.x}" y1="${E.y}" x2="${P_OUT.x}" y2="${P_OUT.y.toFixed(1)}" stroke="#FB923C" stroke-width="1.3" stroke-dasharray="3.5 3.5" opacity="0.62"/>
          <circle cx="${P_OUT.x}" cy="${P_OUT.y.toFixed(1)}" r="4.5" fill="#EF4444" stroke="#FFF" stroke-width="1.4"/>
          <rect x="172" y="${(P_OUT.y - 10).toFixed(1)}" width="114" height="20" rx="10" fill="rgba(239,68,68,0.24)" stroke="#FCA5A5" stroke-width="1"/>
          <text x="229" y="${(P_OUT.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.6" font-weight="900" fill="#FEE2E2">交点跑到徽章外了！</text>
        `;
      } else if (o.id === 'DE' && !connected) {
        extraOutcome = `
          <text x="${F.x}" y="${(F.y - 15).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#FDE047">F</text>
          <line id="s7-side-fd" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#F5C451" stroke-width="3" stroke-linecap="round"/>
          <line id="s7-side-fe" x1="${F.x}" y1="${F.y.toFixed(1)}" x2="${F.x}" y2="${F.y.toFixed(1)}" stroke="#F5C451" stroke-width="3" stroke-linecap="round"/>
        `;
      }
      return `
        <path d="${arcD}" fill="none" stroke="${o.color}" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round" opacity="${locked ? 0.55 : 0.92}"/>
        <path d="${arcE}" fill="none" stroke="${o.color}" stroke-width="2.1" stroke-dasharray="4 3" stroke-linecap="round" opacity="${locked ? 0.55 : 0.92}"/>
        ${extraOutcome}
      `;
    };

    const doneWireframe = connected && !locked ? `
      <polygon points="${D.x},${D.y} ${E.x},${E.y} ${F.x},${F.y.toFixed(1)}"
        fill="rgba(245,196,81,0.22)" stroke="#F5C451" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="${F.x}" cy="${F.y.toFixed(1)}" r="4.4" fill="#FDE047" stroke="#14253D" stroke-width="1.3"/>
      <text x="${F.x}" y="${(F.y - 11).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#FDE047">F</text>
    ` : '';

    // Status banner below badge giving meaningful mathematical feedback for each explored radius!
    let obsBanner = '';
    if (!locked) {
      if (!pick) {
        obsBanner = renderFloatTip('先想一想', '选一种圆规开口，看看两段圆弧会交在哪里', { arrowPct: 50 });
      } else if (arcsDone && pick === 'AD') {
        obsBanner = `<div style="padding:8px 11px;border-radius:11px;background:#FFF1F2;border:1px solid #FECDD3;font-size:12.5px;color:#9F1239;font-weight:700;line-height:1.45;">
          选 <b>AD</b> 作开口太短了：两段圆弧在中间够不着，没有交点，拼不出三角形。换一个开口试试！
        </div>`;
      } else if (arcsDone && pick === 'AB') {
        obsBanner = `<div style="padding:8px 11px;border-radius:11px;background:#FFF7ED;border:1px solid #FED7AA;font-size:12.5px;color:#9A3412;font-weight:700;line-height:1.45;">
          选 <b>AB</b> 作开口太大了：两段圆弧的交点跑到了徽章外面，连出来的是细高三角形，不是边长为 DE 的等边三角形！
        </div>`;
      } else if (arcsDone && pick === 'DE' && !connected) {
        obsBanner = renderFloatTip('找到交点 F', '两段圆弧正好在徽章内部相交！点击闪动的交点 F，连出小三角形', { arrowPct: 50 });
      } else if (connected) {
        obsBanner = `<div style="padding:8px 11px;border-radius:11px;background:#ECFDF5;border:1px solid #A7F3D0;font-size:12.5px;color:#065F46;font-weight:700;line-height:1.45;">
          ✦ 三条边 FD = FE = DE，小等边三角形已就位！点下方「检查」点亮金色徽章。
        </div>`;
      }
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">奥林匹斯徽章缺少了一个小等边三角形。以 DE 为底边，你能选对圆规开口，修复徽章吗？</h1>
      <div class="duo-stage" style="gap:9px;">
        <div class="cr-shell is-minimal" style="background:#0E1F38;border-color:#26426B;">
          <div class="cr-canvas-plain" style="background:transparent;">
            <svg class="cr-svg" viewBox="0 0 320 ${svgH}" role="img" aria-label="修复奥林匹斯三角徽章">
              <defs>
                <radialGradient id="oly-bg" cx="50%" cy="46%" r="68%">
                  <stop offset="0%" stop-color="#19345B"/>
                  <stop offset="100%" stop-color="#0B192E"/>
                </radialGradient>
                <linearGradient id="oly-gold-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FFF2B8"/>
                  <stop offset="48%" stop-color="#DFA844"/>
                  <stop offset="100%" stop-color="#9A6819"/>
                </linearGradient>
                <linearGradient id="oly-gold-inlay" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stop-color="#FDE99C"/>
                  <stop offset="45%" stop-color="#D99B34"/>
                  <stop offset="100%" stop-color="#8A5612"/>
                </linearGradient>
                <linearGradient id="oly-gold-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
                  <stop offset="50%" stop-color="rgba(255,252,224,0.85)"/>
                  <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
                </linearGradient>
              </defs>

              <!-- Deep Olympic navy sanctuary card -->
              <rect x="6" y="6" width="308" height="${svgH - 12}" rx="14" fill="url(#oly-bg)"/>
              <!-- Subtle twinkling starfield -->
              <circle cx="38" cy="34" r="1.1" fill="#FDE68A" opacity="0.55"/>
              <circle cx="282" cy="48" r="1.2" fill="#FDE68A" opacity="0.45"/>
              <circle cx="48" cy="148" r="0.9" fill="#93C5FD" opacity="0.45"/>
              <circle cx="274" cy="156" r="1" fill="#FDE68A" opacity="0.4"/>

              <!-- Outer metallic beveled Olympic triangle badge △ABC -->
              <polygon points="${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y.toFixed(1)}"
                fill="rgba(16,35,62,0.72)" stroke="url(#oly-gold-rim)" stroke-width="6.2" stroke-linejoin="miter"/>
              <polygon points="${A.x + 8.5},${A.y - 4.8} ${B.x - 8.5},${B.y - 4.8} ${C.x},${(C.y + 9.8).toFixed(1)}"
                fill="none" stroke="rgba(253,230,138,0.45)" stroke-width="1.2" stroke-linejoin="miter"/>

              <!-- Outer vertices A, B, C (clear reference for AD and AB options!) -->
              <circle cx="${A.x}" cy="${A.y}" r="3.4" fill="#FDE68A" stroke="#10233E" stroke-width="1"/>
              <text x="${A.x - 13}" y="${A.y + 15}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#CBD5E1">A</text>
              <circle cx="${B.x}" cy="${B.y}" r="3.4" fill="#FDE68A" stroke="#10233E" stroke-width="1"/>
              <text x="${B.x + 13}" y="${B.y + 15}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#CBD5E1">B</text>
              <text x="${C.x}" y="${(C.y - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#94A3B8" opacity="${pick === 'AB' && arcsDone ? 0.35 : 0.85}">C</text>

              <!-- Highlighted base DE on bottom rim -->
              <line x1="${D.x}" y1="${D.y}" x2="${E.x}" y2="${E.y}" stroke="#FFF2B8" stroke-width="4.2" stroke-linecap="round"/>
              <circle cx="${D.x}" cy="${D.y}" r="4.4" fill="#FFF3C4" stroke="#8A5612" stroke-width="1.3"/>
              <text x="${D.x}" y="${D.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FDE68A">D</text>
              <circle cx="${E.x}" cy="${E.y}" r="4.4" fill="#FFF3C4" stroke="#8A5612" stroke-width="1.3"/>
              <text x="${E.x}" y="${E.y + 18}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FDE68A">E</text>

              <!-- Dynamic compass / arc animation layer -->
              <g id="s7-live-arcs">${renderStaticArcsResult()}</g>
              ${doneWireframe}
              <g id="s7-inlay-layer">${locked ? (local.s7BadgeAnim === 'play' ? renderBadgeInlaySVG(0) : renderBadgeInlaySVG(1)) : ''}</g>
              <g id="s7-compass-layer" pointer-events="none"></g>

              <!-- Clickable glowing intersection target F when DE arcs finished -->
              ${!locked && pick === 'DE' && arcsDone && !connected ? `<g id="s7-tap-f" style="cursor:pointer;">${svgRedPulseTarget(F.x, F.y)}</g>` : ''}
            </svg>
          </div>
        </div>

        ${obsBanner}

        <!-- 3 Radius Choices: AD / DE / AB -->
        <div class="duo-method-card" style="gap:8px;padding:10px 12px;">
          <div style="font-size:13px;font-weight:900;color:#172B46;">选择圆规开口长度（点击自动从 D、E 画弧观察）：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${RADIUS_OPTS.map((o) => {
              const isSel = pick === o.id;
              let cls = isSel ? 'is-sel' : '';
              if (isSel && arcsDone) cls = o.id === 'DE' ? 'is-ok' : 'is-err';
              return `
                <button class="b1-check-opt ${cls}" data-s7rad="${o.id}" type="button"
                  style="justify-content:center;padding:10px 6px;font-size:13.5px;font-weight:900;" ${locked ? 'disabled' : ''}>
                  <span>${o.label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${!locked ? renderCollapsibleHint(local.hintsOpen[10], '等边三角形三条边一样长，已知底边是 DE，所以另外两条边也要和 DE 一样长。选好圆规开口后，从 D、E 画弧看看交点在哪里！') : ''}
      </div>
    `;

    // Animate golden Olympic inlay + 4-pointed star bloom upon Check!
    if (locked && local.s7BadgeAnim === 'play') {
      local.s7BadgeAnim = 'done';
      const inlayLayer = mainEl.querySelector('#s7-inlay-layer');
      const t0 = performance.now();
      const tick = (now) => {
        const u = Math.min(1, (now - t0) / 1150);
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        if (inlayLayer) inlayLayer.innerHTML = renderBadgeInlaySVG(e);
        if (u < 1) animState.rafId = requestAnimationFrame(tick);
        else animState.rafId = null;
      };
      animState.rafId = requestAnimationFrame(tick);
    }

    // Auto-play true-geometry compass measurement + dual-arc sweep when user picks AD / DE / AB
    const runRadiusExperiment = (optId) => {
      if (locked) return;
      const opt = RADIUS_OPTS.find((x) => x.id === optId);
      if (!opt) return;
      audio.tap();
      stopAnimState(animState);
      local.s7RadiusPick = optId;
      local.s7ArcsDone = false;
      local.s7Connected = false;
      local.feedback = null;

      // Update button active highlights immediately without full DOM tear-down during animation
      mainEl.querySelectorAll('[data-s7rad]').forEach((b) => {
        b.classList.remove('is-sel', 'is-ok', 'is-err');
        if (b.dataset.s7rad === optId) b.classList.add('is-sel');
      });
      const arcsLayer = mainEl.querySelector('#s7-live-arcs');
      const compassLayer = mainEl.querySelector('#s7-compass-layer');
      const tapF = mainEl.querySelector('#s7-tap-f');
      if (tapF) tapF.remove();

      const t0 = performance.now();
      const T_MEAS = 320;
      const T_ARC1 = 440;
      const T_MOVE = 240;
      const T_ARC2 = 440;
      const TOTAL = T_MEAS + T_ARC1 + T_MOVE + T_ARC2;
      const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2; };
      const drawComp = (cx, cy, r, angDeg) => {
        const rad = (angDeg * Math.PI) / 180;
        return buildRealisticCompassInnerSVG(cx, cy, cx + r * Math.cos(rad), cy + r * Math.sin(rad), {
          showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r, width: 320, height: svgH
        });
      };

      const tick = (now) => {
        const ms = now - t0;
        let arcsHtml = '';
        let compHtml = '';
        if (ms < T_MEAS) {
          // Stage 1: measure chosen segment along bottom rim!
          const u = ease(ms / T_MEAS);
          const curR = 16 + (opt.r - 16) * u;
          arcsHtml = `<line x1="${opt.measFrom.x}" y1="${opt.measFrom.y}" x2="${(opt.measFrom.x + curR).toFixed(1)}" y2="${opt.measFrom.y}" stroke="${opt.color}" stroke-width="5" stroke-linecap="round" opacity="0.88"/>`;
          compHtml = drawComp(opt.measFrom.x, opt.measFrom.y, curR, 0);
        } else if (ms < T_MEAS + T_ARC1) {
          // Stage 2: sweep arc from D with exact radius opt.r
          const u = ease((ms - T_MEAS) / T_ARC1);
          const curAng = opt.arcDStart + (opt.arcDEnd - opt.arcDStart) * u;
          arcsHtml = `<path d="${svgArc(D.x, D.y, opt.r, curAng, opt.arcDStart)}" fill="none" stroke="${opt.color}" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          compHtml = drawComp(D.x, D.y, opt.r, curAng);
        } else if (ms < T_MEAS + T_ARC1 + T_MOVE) {
          // Stage 3: glide compass from D -> E keeping exact radius opt.r
          const u = ease((ms - T_MEAS - T_ARC1) / T_MOVE);
          const cx = D.x + (E.x - D.x) * u;
          const ang = opt.arcDEnd + (opt.arcEStart - opt.arcDEnd) * u;
          arcsHtml = `<path d="${svgArc(D.x, D.y, opt.r, opt.arcDEnd, opt.arcDStart)}" fill="none" stroke="${opt.color}" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>`;
          compHtml = drawComp(cx, D.y, opt.r, ang);
        } else {
          // Stage 4: sweep arc from E with exact radius opt.r
          const u = ease((ms - T_MEAS - T_ARC1 - T_MOVE) / T_ARC2);
          const curAng = opt.arcEStart + (opt.arcEEnd - opt.arcEStart) * u;
          arcsHtml = `
            <path d="${svgArc(D.x, D.y, opt.r, opt.arcDEnd, opt.arcDStart)}" fill="none" stroke="${opt.color}" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>
            <path d="${svgArc(E.x, E.y, opt.r, opt.arcEStart, curAng)}" fill="none" stroke="${opt.color}" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>
          `;
          compHtml = drawComp(E.x, E.y, opt.r, curAng);
        }

        if (arcsLayer) arcsLayer.innerHTML = arcsHtml;
        if (compassLayer) compassLayer.innerHTML = compHtml;
        if (ms < TOTAL) {
          animState.rafId = requestAnimationFrame(tick);
        } else {
          animState.rafId = null;
          if (optId === 'DE') audio.pop();
          else audio.gentleWrong();
          local.s7ArcsDone = true;
          render();
        }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    mainEl.querySelectorAll('[data-s7rad]').forEach((b) => {
      b.addEventListener('click', () => runRadiusExperiment(b.dataset.s7rad));
    });

    mainEl.querySelector('#s7-tap-f')?.addEventListener('click', () => {
      if (locked || local.s7RadiusPick !== 'DE' || !local.s7ArcsDone || local.s7Connected) return;
      audio.tap();
      animateTwoSidesConnect(animState, mainEl.querySelector('#s7-side-fd'), mainEl.querySelector('#s7-side-fe'), F, D, E, () => {
        audio.pop();
        local.s7Connected = true;
        render();
      });
    });

    bindHint(mainEl, 10);
    const ready = local.s7RadiusPick === 'DE' && local.s7Connected;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: !pick
        ? '请先选择圆规开口（AD、DE 或 AB）观察两段圆弧的相交情况'
        : (pick !== 'DE' ? '这个开口画不出合适的小等边三角形，换一个开口试试吧' : '请点击两段圆弧的交点 F，连接完成小三角形'),
      onCheck: () => {
        recordResult(10, true);
        audio.correct();
        local.s7BadgeAnim = 'play';
        local.feedback = {
          ok: true,
          head: '✦ 奥林匹斯金色徽章修复成功！',
          msg: '以 DE 为圆规开口，就能在徽章内部准确找到交点 F，镶嵌出三边相等的小等边三角形！'
        };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function render() {
    stopAnimState(animState);
    session.persist();
    if (local.step >= TOTAL_STEPS) {
      renderVictoryScreen(container, {
        badgeKey: 'triangle',
        kickerText: '第四单元第 05 课通关 · 《尺规作三角形》勋章已点亮',
        studentName: state.studentName,
        subText: '《尺规作三角形》学例题 · 理知识 · 做练习 11 关全通！',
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
      phaseCounts: [4, 4, 3],
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });
    [
      renderStep0, renderStep1, renderStep2, renderStep3,
      renderStep4K1, renderStep5K2, renderStep6K3, renderStep7K4,
      renderStep5, renderStep6, renderStep7
    ][local.step](mainEl, footerEl);
  }

  render();
}
