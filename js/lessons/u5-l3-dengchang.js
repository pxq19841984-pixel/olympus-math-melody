// 第四单元 第3课：画等长线段（星象几何殿 · 乌拉尼亚守护，t05-l3）
// V2.2 Upgrade: Zero mode-switch toolbars, bobbing target-anchored speech bubbles, auto-dismiss after drawing,
// strong coral-red / cobalt-blue breathing cues, choices above canvas for 1-screen mobile visibility, 60fps glides!

import { audio } from '../audio.js?v=221';
import { createLessonSession } from '../lesson-session.js?v=221';
import { keypad } from '../keypad.js?v=221';
import {
  createEmptyCRState,
  mountCompassRuler,
  buildRealisticCompassInnerSVG,
  hasArcCoveringAngles
} from '../compass-ruler.js?v=221';
import {
  svgArc,
  renderFloatTip,
  renderCanvasTip,
  svgRedPulseTarget,
  svgCompareTrace,
  svgTreeIcon,
  svgStraightedgeBar,
  animateCompassGlide,
  animateCompassSweep,
  animateStraightedgeDraw
} from '../u4-ui.js?v=221';
import {
  renderLessonShell,
  renderFooterBar,
  syncCheckButton,
  blankBtnHtml,
  bindKeypadBlank,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=221';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 2;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">用尺规复制一条等长线段</span>',
  '★ 知识点 2：<span class="kp-text-gold">圆心到圆上各点距离相等</span>',
  '★ 知识点 3：<span class="kp-text-gold">等距连续截取（沿街种树）</span>',
  '★ 知识点 4：<span class="kp-text-gold">沿斜向直线复制等长确定位置</span>',
  '★ 理知识：<span class="kp-text-gold">整理作等长线段的合理步骤</span>',
  '★ 做练习 · 两段拼成一段（<span class="kp-text-gold">线段之和</span>）',
  '★ 做练习 · 复制三倍长度（<span class="kp-text-gold">连续截取</span>）',
  '★ 做练习 · 两个同样远的位置（<span class="kp-text-gold">直线双侧</span>）'
];

export function mountUnit5Lesson3Dengchang(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = {
    schemaVer: 0,
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    feedback: null,
    activeBlankKey: null,
    hintsOpen: {},

    // Step 0: 复制一条线段 (0=画直线, 1=取AB长度, 2=拖笔尖画弧, 3=已完成)
    s0Phase: 0,
    s0CR: createEmptyCRState('compass'),

    // Step 1: 圆心到圆上各点 (optional 1-tap compass verify + multi-select)
    s1ComparedId: '',
    s1ComparedList: [],
    s1Picks: [],

    // Step 2: 沿街种树 (0=量间隔, 1=向右连续种树, s2Planted: 0..3)
    s2Measured: false,
    s2Planted: 0,
    s2CountAns: '',

    // Step 3: 商场扶梯走到哪儿 (0=量AB, 1=画弧找终点, 2=已完成)
    s3Phase: 0,
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',

    // Step 4: 理知识排序
    s4Order: [],

    // Step 5: 两段拼成一段 (s5Segs: ['AB'] or ['CD'] -> ['AB','CD'] etc., s5Holding: ''|'AB'|'CD')
    s5Holding: '',
    s5Segs: [],

    // Step 6: 复制三倍长度 (s6Measured, s6Cuts: 0..3)
    s6Measured: false,
    s6Cuts: 0,

    // Step 7: 两个同样远的位置 (0=量AB, 1=绕C画弧找双侧交点, 2=两侧均找到)
    s7Phase: 0,
    s7CR: createEmptyCRState('compass'),
    s7CountAns: ''
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l3',
    templeId: 't05',
    lessonTitle: '画等长线段',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '复制一条线段', '圆心到圆上各点', '沿街种树', '商场扶梯走到哪儿',
      '理知识：作等长线段', '两段拼成一段', '复制三倍长度', '两个同样远的位置'
    ],
    local,
    onRender: () => render(),
    onLeave: () => { stopAnimState(animState); onBack(); },
    onVictory: () => finishLesson()
  });

  // Cleanly reset stale V1.0 drafts
  if (local.schemaVer !== SCHEMA_VER) {
    local.schemaVer = SCHEMA_VER;
    local.s0Phase = 0; local.s0CR = createEmptyCRState('compass');
    local.s1ComparedId = ''; local.s1ComparedList = []; local.s1Picks = [];
    local.s2Measured = false; local.s2Planted = 0; local.s2CountAns = '';
    local.s3Phase = 0; local.s3CR = createEmptyCRState('compass'); local.s3Pick = '';
    local.s4Order = [];
    local.s5Holding = ''; local.s5Segs = [];
    local.s6Measured = false; local.s6Cuts = 0;
    local.s7Phase = 0; local.s7CR = createEmptyCRState('compass'); local.s7CountAns = '';
  }
  if (!Array.isArray(local.s1Picks)) local.s1Picks = [];
  if (!Array.isArray(local.s1ComparedList)) local.s1ComparedList = [];
  if (!Array.isArray(local.s4Order)) local.s4Order = [];
  if (!Array.isArray(local.s5Segs)) local.s5Segs = [];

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
    openNotesDialog('画等长线段', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">作等长线段三步法</div>
        <div>1. 用无刻度直尺画一条直线（确定方向）。</div>
        <div>2. 用圆规两脚对准已知线段两端（保存长度）。</div>
        <div>3. 保持开口不变，在直线起点放针尖画弧，弧与直线的交点就是另一端点。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">拓展应用</div>
        <div>• 连续首尾相接截取，可以得到两线段之和或几倍长。</div>
        <div>• 在没有方向限制的直线上，到一点距离相等的点在左右<strong>两侧各有 1 个</strong>（共 2 个）。</div>
      </div>
    `);
  }

  function finishLesson() {
    keypad.close();
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't05',
      lessonId: 't05-l3',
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

  // =========================================================================
  // Step 0: 复制一条线段 (320x188, AB=(64,34)-(152,34) L=88, C=(64,132), T=(270,132), D=(152,132))
  // =========================================================================
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const A = { x: 64, y: 34 }, B = { x: 152, y: 34 }, L = 88;
    const C = { x: 64, y: 132 }, T = { x: 270, y: 132 }, D = { x: 152, y: 132 };

    const arcDone = hasArcCoveringAngles(local.s0CR, C.x, C.y, L, [0], { angleTol: 8 });
    if (local.s0Phase === 2 && arcDone) local.s0Phase = 3;
    if (local.s0Phase >= 3 && !arcDone) local.s0Phase = 0;

    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (local.s0Phase === 0) {
        canvasTip = renderCanvasTip('第一步', '点红点，用无刻度直尺过 C 画水平直线', { xPct: 58, yPct: 37, arrowPct: 80 });
      } else if (local.s0Phase === 1) {
        topTip = renderFloatTip('第二步', '点 B 处红点，用圆规取出 AB 长度', { arrowPct: 48 });
      } else if (local.s0Phase === 2) {
        canvasTip = renderCanvasTip('第三步', '拖蓝色笔尖向下画弧，找出 D 点', { xPct: 54, yPct: 19, arrowPct: 48 });
      }
    }

    const sceneBefore = `
      <!-- Reference segment AB -->
      <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#C88D2A" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="${A.x}" cy="${A.y}" r="4.2" fill="#9A6212" stroke="#FFFDF8" stroke-width="1.4"/>
      <circle cx="${B.x}" cy="${B.y}" r="4.2" fill="#9A6212" stroke="#FFFDF8" stroke-width="1.4"/>
      <text x="${A.x}" y="${A.y - 10}" text-anchor="middle" font-size="12" font-weight="900" fill="#8C5B12">A</text>
      <text x="${B.x}" y="${B.y - 10}" text-anchor="middle" font-size="12" font-weight="900" fill="#8C5B12">B</text>
      <text x="${(A.x + B.x) / 2}" y="${A.y + 16}" text-anchor="middle" font-size="11" font-weight="800" fill="#8C5B12">已知线段 AB</text>
      <line x1="16" y1="62" x2="304" y2="62" stroke="#E4D7BE" stroke-width="1.1"/>

      <!-- Drawn horizontal line through C -->
      ${local.s0Phase >= 1 ? `
        ${local.s0Phase === 1 ? svgStraightedgeBar(C.x, C.y, T.x, T.y, { pad: 10 }) : ''}
        <line x1="${C.x - 16}" y1="${C.y}" x2="${T.x + 12}" y2="${T.y}" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
      ` : `
        <line id="s0-ray" x1="${C.x}" y1="${C.y}" x2="${C.x}" y2="${C.y}" stroke="#1E4E8C" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="${C.x}" y1="${C.y}" x2="${T.x}" y2="${T.y}" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="4 4"/>
      `}

      <!-- Completed equal segment CD + alignment proof dashes -->
      ${local.s0Phase >= 3 ? `
        <line x1="${C.x}" y1="${C.y}" x2="${D.x}" y2="${D.y}" stroke="#237A4B" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${D.x}" cy="${D.y}" r="4.8" fill="#237A4B" stroke="#FFFDF8" stroke-width="1.6"/>
        <text x="${D.x}" y="${D.y - 11}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">D</text>
        ${locked ? `
          <line x1="${A.x}" y1="${A.y + 6}" x2="${C.x}" y2="${C.y - 6}" stroke="#237A4B" stroke-width="1.4" stroke-dasharray="3.5 3" opacity="0.65"/>
          <line x1="${B.x}" y1="${B.y + 6}" x2="${D.x}" y2="${D.y - 6}" stroke="#237A4B" stroke-width="1.4" stroke-dasharray="3.5 3" opacity="0.65"/>
          <text x="${(C.x + D.x) / 2}" y="${C.y + 20}" text-anchor="middle" font-size="11" font-weight="900" fill="#237A4B">CD = AB</text>
        ` : ''}
      ` : ''}

      <!-- Start point C -->
      <circle cx="${C.x}" cy="${C.y}" r="4.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.5"/>
      <text x="${C.x}" y="${C.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">C</text>
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用尺规在 C 右侧画一条与 AB 等长的线段 CD。</h1>
      <div class="duo-stage" style="gap:7px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '先过 C 画水平直线，再用圆规取出 AB 的长度，保持开口以 C 为针尖画弧找交点 D。') : ''}
      </div>
    `;

    if (local.s0Phase < 2) {
      const host = mainEl.querySelector('#cr-host');
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 188" role="img" aria-label="尺规复制等长线段画布">
              ${sceneBefore}
              <g id="s0-ruler-layer" pointer-events="none">
                ${local.s0Phase === 0 ? svgStraightedgeBar(C.x, C.y, T.x, T.y, { pad: 8 }) : ''}
              </g>
              <g id="s0-compass-layer" pointer-events="none">
                ${local.s0Phase === 1 ? buildRealisticCompassInnerSVG(A.x, A.y, A.x + 34, A.y, {
                  showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 34, width: 320, height: 188
                }) : ''}
              </g>
              ${local.s0Phase === 0 && !locked ? `
                <g data-s0-line="1" style="cursor:pointer;">
                  <rect x="${C.x}" y="${C.y - 18}" width="${T.x - C.x + 24}" height="36" fill="transparent"/>
                  ${svgRedPulseTarget(T.x, T.y, { hitR: 28, dotR: 5 })}
                </g>
              ` : ''}
              ${local.s0Phase === 1 && !locked ? `
                <g data-s0-measure="1" style="cursor:pointer;">
                  <rect x="${A.x - 6}" y="${A.y - 16}" width="${L + 24}" height="32" fill="transparent"/>
                  ${svgRedPulseTarget(B.x, B.y, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s0-undo" type="button" ${local.s0Phase === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s0-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('[data-s0-line]')?.addEventListener('click', () => {
        audio.tap();
        animateStraightedgeDraw(animState, host.querySelector('#s0-ray'), C.x, C.y, T.x, T.y, { duration: 360 }, () => {
          local.s0Phase = 1;
          local.feedback = null;
          render();
        });
      });
      host.querySelector('[data-s0-measure]')?.addEventListener('click', () => {
        audio.tap();
        const layer = host.querySelector('#s0-compass-layer');
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: 34, ang: 0 }, { cx: A.x, cy: A.y, r: L, ang: 0 }, { width: 320, height: 188, duration: 280 }, () => {
          animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L, ang: 0 }, { cx: C.x, cy: C.y, r: L, ang: -46 }, { width: 320, height: 188, duration: 420 }, () => {
            local.s0Phase = 2;
            local.s0CR = createEmptyCRState('compass');
            local.s0CR.pencilDeg = -46;
            local.feedback = null;
            render();
          });
        });
      });
      host.querySelector('#s0-undo')?.addEventListener('click', () => {
        audio.tap();
        if (local.s0Phase > 0) local.s0Phase -= 1;
        render();
      });
      host.querySelector('#s0-reset')?.addEventListener('click', () => {
        audio.tap();
        local.s0Phase = 0;
        local.s0CR = createEmptyCRState('compass');
        local.feedback = null;
        render();
      });
    } else {
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 320,
        height: 188,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        locked,
        canvasOverlayHtml: canvasTip,
        showIntersectionTargets: false,
        extraSvgBefore: sceneBefore,
        presetCompass: {
          cx: C.x,
          cy: C.y,
          r: L,
          startDeg: -46,
          centerId: 'C',
          lockCenter: true,
          showGuideCircle: false,
          showRotateHint: !arcDone,
          labelParts: false,
          hideOnComplete: true,
          arcColor: '#94A3B8',
          isCompleted: () => arcDone
        },
        points: [],
        state: local.s0CR,
        onReset: () => {
          local.s0Phase = 0;
          local.s0CR = createEmptyCRState('compass');
        },
        onStateChange: () => {
          local.feedback = null;
          render();
        }
      });
    }
    bindHint(mainEl, 0);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s0Phase >= 3,
      missingMsg: local.s0Phase === 0 ? '请先点红点过 C 画水平直线' : (local.s0Phase === 1 ? '请点 B 处红点取出 AB 长度' : '请拖蓝色笔尖向下画弧与直线相交'),
      onCheck: () => {
        const ok = local.s0Phase >= 3;
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 成功复制等长线段 CD！', msg: '线段 CD 与 AB 等长。无刻度直尺负责确定方向，圆规负责准确转移长度。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 1: 圆心到圆上各点 (Choices ABOVE canvas + 1-tap blue pill compass verify!)
  // =========================================================================
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const O = { x: 160, y: 88 }, R = 58;
    const P = { x: O.x + R, y: O.y }; // (218, 88)
    const SEGS = [
      { id: 'OQ', x2: 125, y2: 41.7, px: 122, py: 58, lx: 115, ly: 35, ok: true },
      { id: 'OR', x2: 160, y2: 146, px: 140, py: 126, lx: 160, ly: 160, ok: true },
      { id: 'OT', x2: 192, y2: 108, px: 192, py: 126, lx: 204, ly: 112, ok: false }
    ];
    const activeSeg = SEGS.find((s) => s.id === local.s1ComparedId) || null;
    const poseForSeg = (s) => ({
      cx: O.x, cy: O.y, r: R, ang: (Math.atan2(s.y2 - O.y, s.x2 - O.x) * 180) / Math.PI
    });
    const currentPose = activeSeg ? poseForSeg(activeSeg) : { cx: O.x, cy: O.y, r: R, ang: 0 };

    const topTip = !locked && local.s1ComparedList.length === 0
      ? renderFloatTip('小提示', '可点击蓝色标签 OQ、OR、OT 用圆规直接比一比', { noArrow: true })
      : '';

    const tracesHtml = local.s1ComparedList.map((cid) => {
      const s = SEGS.find((x) => x.id === cid);
      return s ? svgCompareTrace(O.x, O.y, s.x2, s.y2, R, { emphasize: cid === local.s1ComparedId, grayDashedArc: true }) : '';
    }).join('');

    let compSvg = '';
    if (!locked) {
      const rad = (currentPose.ang * Math.PI) / 180;
      compSvg = buildRealisticCompassInnerSVG(O.x, O.y, O.x + R * Math.cos(rad), O.y + R * Math.sin(rad), {
        showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true,
        sidewaysIfVertical: true, r: R, width: 320, height: 170
      });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">O 是圆心，哪些线段和 OP 等长？（多选）</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card ${!locked && local.s1Picks.length === 0 ? 'b2-card-breathe' : ''}" style="gap:6px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">与 OP 等长的线段（多选）：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['OQ', 'OR', 'OT'].map((v) => {
              const sel = local.s1Picks.includes(v);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = v !== 'OT' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s1="${v}" type="button" style="min-height:42px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 170" role="img" aria-label="圆心到圆上各点等长验证">
              <circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="#CBD5E1" stroke-width="1.6" stroke-dasharray="4 3"/>
              <!-- Reference radius OP -->
              <line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
              <circle cx="${P.x}" cy="${P.y}" r="4.2" fill="#9A6212" stroke="#FFFDF8" stroke-width="1.4"/>
              <text x="${P.x + 12}" y="${P.y + 4}" font-size="12" font-weight="900" fill="#8C5B12">P</text>

              <!-- Candidate segments OQ, OR, OT -->
              ${SEGS.map((s) => {
                const pulse = !local.s1ComparedList.includes(s.id) && !locked;
                return `
                  <g data-s1-seg="${s.id}" style="cursor:${locked ? 'default' : 'pointer'};">
                    ${pulse ? `<line class="b2-blue-breathe" x1="${O.x}" y1="${O.y}" x2="${s.x2}" y2="${s.y2}" stroke="#2563EB" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${O.x}" y1="${O.y}" x2="${s.x2}" y2="${s.y2}" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
                    <line x1="${O.x}" y1="${O.y}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="24" stroke-linecap="round"/>
                    <circle cx="${s.x2}" cy="${s.y2}" r="4" fill="#64748B" stroke="#FFFDF8" stroke-width="1.4"/>
                    <text x="${s.lx}" y="${s.ly}" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">${s.id[1]}</text>
                  </g>
                `;
              }).join('')}

              ${tracesHtml}
              <circle cx="${O.x}" cy="${O.y}" r="4.2" fill="#173257" stroke="#FFFDF8" stroke-width="1.4"/>
              <text x="${O.x - 13}" y="${O.y + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">O</text>

              <g id="s1-compass-layer" pointer-events="none">${compSvg}</g>

              <!-- Topmost clickable pill labels OQ, OR, OT -->
              ${SEGS.map((s) => {
                const isComp = local.s1ComparedList.includes(s.id);
                const pulse = !isComp && !locked;
                return `
                  <g data-s1-seg="${s.id}" style="cursor:${locked ? 'default' : 'pointer'};">
                    <rect x="${s.px - 22}" y="${s.py - 14}" width="44" height="28" rx="14" fill="transparent"/>
                    <g class="${pulse ? 'b2-pill-breathe' : ''}">
                      <rect x="${s.px - 17}" y="${s.py - 10}" width="34" height="20" rx="10" fill="${pulse ? '#EFF6FF' : '#FFFDF8'}" stroke="${pulse ? '#2563EB' : '#CBD5E1'}" stroke-width="${pulse ? 1.6 : 1.1}"/>
                      <text x="${s.px}" y="${s.py + 3.8}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${pulse ? '#1D4ED8' : '#475569'}">${s.id}</text>
                    </g>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s1-reset" type="button" ${local.s1ComparedList.length === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '圆规画圆时，针尖固定在圆心，圆上每个点到圆心的距离都相等。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const idx = local.s1Picks.indexOf(b.dataset.s1);
        if (idx >= 0) local.s1Picks.splice(idx, 1);
        else local.s1Picks.push(b.dataset.s1);
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s1-seg]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const sid = el.dataset.s1Seg;
        const target = SEGS.find((s) => s.id === sid);
        if (!target) return;
        animateCompassGlide(animState, mainEl.querySelector('#s1-compass-layer'), currentPose, poseForSeg(target), { width: 320, height: 170, duration: 380 }, () => {
          local.s1ComparedId = sid;
          if (!local.s1ComparedList.includes(sid)) local.s1ComparedList.push(sid);
          render();
        });
      });
    });
    mainEl.querySelector('#s1-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s1ComparedId = '';
      local.s1ComparedList = [];
      render();
    });
    bindHint(mainEl, 1);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s1Picks.length > 0,
      missingMsg: '请选出所有和 OP 等长的线段',
      onCheck: () => {
        const ok = local.s1Picks.length === 2 && local.s1Picks.includes('OQ') && local.s1Picks.includes('OR');
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 找得非常准确！', msg: 'OP、OQ、OR 都是从圆心到圆上各点的线段，长度相等；T 在圆内，OT 更短。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看看哪些点落在圆上', msg: '可以点图上的蓝色标签用圆规比一比：圆上的点到圆心距离相等，圆内的点更近。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s1Picks = local.s1Picks.filter((x) => x !== 'OT'); local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 2: 沿街种树 (Fill-in ABOVE canvas + 1-tap measure interval + 1-tap plant!)
  // =========================================================================
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const Y = 80, GAP = 48, END_X = 282;
    const BASE_X = [26, 74, 122];
    const NEW_X = [170, 218, 266];
    const allPlanted = local.s2Planted >= 3;
    const lastX = local.s2Planted > 0 ? NEW_X[local.s2Planted - 1] : BASE_X[2];
    const nextX = local.s2Planted < 3 ? NEW_X[local.s2Planted] : null;

    let canvasTip = '';
    if (!locked) {
      if (!local.s2Measured) {
        canvasTip = renderCanvasTip('第一步', '点红点，量出相邻两棵树的间隔', { xPct: 40, yPct: -4, arrowPct: 24 });
      } else if (!allPlanted && nextX) {
        const targetPct = (nextX / 320) * 100;
        const bx = Math.min(62, Math.max(40, Math.round(targetPct)));
        const arrowPct = Math.min(88, Math.max(16, Math.round(50 + (targetPct - bx) * 1.45)));
        canvasTip = renderCanvasTip('第二步', `点红点种下一棵树（已种 ${local.s2Planted}/3 棵）`, { xPct: bx, yPct: -4, arrowPct });
      }
    }

    const compSvg = !locked && !allPlanted
      ? (!local.s2Measured
        ? buildRealisticCompassInnerSVG(BASE_X[0], Y, BASE_X[0] + 22, Y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 22, width: 320, height: 112 })
        : buildRealisticCompassInnerSVG(lastX, Y, lastX + GAP, Y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: GAP, width: 320, height: 112 }))
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">小路已有 3 棵等距小树。保持同样间隔向右种树（不超过路端），还能种几棵？</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card ${allPlanted && !local.s2CountAns && !locked ? 'b2-card-breathe' : ''}" style="flex-direction:row;align-items:center;justify-content:center;gap:8px;padding:9px 12px;">
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">还能种</span>
          ${blankBtnHtml('s2c', local.s2CountAns, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s2CountAns.trim() === '3', isNext: !local.s2CountAns && allPlanted, minW: 52 })}
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">棵</span>
        </div>

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 112" role="img" aria-label="公园小路等距种树画布">
              <!-- Park road & end marker -->
              <rect x="16" y="${Y - 3}" width="${END_X - 16}" height="6" rx="3" fill="#E3DAC6"/>
              <line x1="20" y1="${Y}" x2="${END_X}" y2="${Y}" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round"/>
              <line x1="${END_X}" y1="${Y - 11}" x2="${END_X}" y2="${Y + 11}" stroke="#C93B2B" stroke-width="2.6" stroke-linecap="round"/>
              <text x="${END_X}" y="${Y + 24}" text-anchor="middle" font-size="11" font-weight="900" fill="#B94133">路端</text>

              <!-- Measured interval highlight -->
              ${local.s2Measured ? `<line x1="${BASE_X[0]}" y1="${Y}" x2="${BASE_X[1]}" y2="${Y}" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>` : ''}

              <!-- Compass arcs for planted trees -->
              ${NEW_X.slice(0, local.s2Planted).map((tx, idx) => {
                const cx = idx === 0 ? BASE_X[2] : NEW_X[idx - 1];
                return `
                  <path d="${svgArc(cx, Y, GAP, -34, 24)}" fill="none" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="3.5 3"/>
                  <line x1="${cx}" y1="${Y}" x2="${tx}" y2="${Y}" stroke="#238B55" stroke-width="3" stroke-linecap="round"/>
                `;
              }).join('')}

              <!-- Overflow arc after 3rd tree showing 4th tree exceeds 路端! -->
              ${allPlanted ? `
                <path d="${svgArc(NEW_X[2], Y, GAP, -28, 22)}" fill="none" stroke="#E04638" stroke-width="1.8" stroke-dasharray="3.5 3"/>
                <line x1="${END_X}" y1="${Y}" x2="${NEW_X[2] + GAP}" y2="${Y}" stroke="#E04638" stroke-width="2.4" stroke-dasharray="3 2.5"/>
                <text x="310" y="24" text-anchor="end" font-size="10.5" font-weight="900" fill="#E04638">再种会超出路端</text>
              ` : ''}

              <!-- Live sweep arc -->
              <path id="s2-live-arc" d="" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="3.5 3"/>

              <!-- Existing 3 trees (muted gray) & newly planted trees (emerald conifer) -->
              ${BASE_X.map((x) => svgTreeIcon(x, Y, { isNew: false })).join('')}
              ${NEW_X.slice(0, local.s2Planted).map((x) => svgTreeIcon(x, Y, { isNew: true })).join('')}
              <text x="${BASE_X[2]}" y="${Y + 17}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569">第3棵</text>

              <g id="s2-compass-layer" pointer-events="none">${compSvg}</g>

              <!-- Clickable red pulse target -->
              ${!local.s2Measured && !locked ? `
                <g data-s2-measure="1" style="cursor:pointer;">
                  <rect x="${BASE_X[0]}" y="${Y - 22}" width="${GAP + 18}" height="44" fill="transparent"/>
                  ${svgRedPulseTarget(BASE_X[1], Y, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}
              ${local.s2Measured && !allPlanted && !locked && nextX ? `
                <g data-s2-plant="1" style="cursor:pointer;">
                  ${svgRedPulseTarget(nextX, Y, { hitR: 28, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s2-undo" type="button" ${!local.s2Measured ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s2-reset" type="button">重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '每次都沿用原来的间隔，把针尖放在上一棵树的位置，直到放不下下一棵树。') : ''}
      </div>
    `;

    mainEl.querySelector('[data-s2-measure]')?.addEventListener('click', () => {
      audio.tap();
      const layer = mainEl.querySelector('#s2-compass-layer');
      animateCompassGlide(animState, layer, { cx: BASE_X[0], cy: Y, r: 22, ang: 0 }, { cx: BASE_X[0], cy: Y, r: GAP, ang: 0 }, { width: 320, height: 112, duration: 260 }, () => {
        animateCompassGlide(animState, layer, { cx: BASE_X[0], cy: Y, r: GAP, ang: 0 }, { cx: BASE_X[2], cy: Y, r: GAP, ang: 0 }, { width: 320, height: 112, duration: 380 }, () => {
          local.s2Measured = true;
          local.feedback = null;
          render();
        });
      });
    });
    mainEl.querySelector('[data-s2-plant]')?.addEventListener('click', () => {
      audio.tap();
      const layer = mainEl.querySelector('#s2-compass-layer');
      const arcEl = mainEl.querySelector('#s2-live-arc');
      animateCompassSweep(animState, layer, arcEl, lastX, Y, GAP, -34, 14, { width: 320, height: 112, duration: 300 }, () => {
        local.s2Planted = Math.min(3, local.s2Planted + 1);
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelector('#s2-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s2Planted > 0) local.s2Planted -= 1;
      else local.s2Measured = false;
      render();
    });
    mainEl.querySelector('#s2-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s2Measured = false;
      local.s2Planted = 0;
      local.feedback = null;
      render();
    });
    bindHint(mainEl, 2);

    const isReady = () => allPlanted && Boolean(local.s2CountAns.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = allPlanted && local.s2CountAns.trim() === '3';
      recordResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true, head: '✦ 沿街小树排得整整齐齐！', msg: '还能种 3 棵。每一段间隔都与原来的相等，再种第 4 棵就会超出路端。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: '数一数新种了几棵绿树', msg: '图上绿色小树都是新种的，再往右一个间隔就超出路端啦。' };
      }
      render();
    };
    bindKeypadBlank(container, mainEl, local, 's2c', () => local.s2CountAns, (v) => { local.s2CountAns = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: !local.s2Measured ? '请先点红点量出相邻两棵树的间隔' : (!allPlanted ? '请继续点红点沿小路种完小树' : '请填写还能种几棵'),
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 3: 商场扶梯走到哪儿 (Choices ABOVE canvas + 2-step compass sweep!)
  // =========================================================================
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const A = { x: 48, y: 120 }, B = { x: 112, y: 88 }, L = Math.hypot(64, 32); // 71.55
    const C = { x: 156, y: 66 }, D = { x: 176, y: 56 }, E = { x: 202, y: 43 }, F = { x: 268, y: 10 };
    const escAng = (Math.atan2(F.y - A.y, F.x - A.x) * 180) / Math.PI; // -26.57°

    const arcDone = hasArcCoveringAngles(local.s3CR, B.x, B.y, L, [escAng], { angleTol: 9 });
    if (local.s3Phase === 1 && arcDone) local.s3Phase = 2;
    if (local.s3Phase >= 2 && !arcDone) local.s3Phase = 0;

    let canvasTip = '';
    if (!locked) {
      if (local.s3Phase === 0) {
        canvasTip = renderCanvasTip('第一步', '点 B 处红点，量 AB', { xPct: 26, yPct: 14, arrowPct: 68 });
      } else if (local.s3Phase === 1) {
        canvasTip = renderCanvasTip('第二步', '拖蓝笔尖画弧找终点', { xPct: 29, yPct: 2, arrowPct: 76 });
      }
    }

    const sceneBefore = `
      <!-- Diagonal escalator handrail & track -->
      <line x1="${A.x - 10}" y1="${A.y + 5}" x2="${F.x + 8}" y2="${F.y - 4}" stroke="#E2D9C6" stroke-width="11" stroke-linecap="round"/>
      <line x1="${A.x - 6}" y1="${A.y + 3}" x2="${F.x}" y2="${F.y}" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Reference segment AB -->
      <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#C88D2A" stroke-width="3.6" stroke-linecap="round"/>
      ${locked ? `<line x1="${B.x}" y1="${B.y}" x2="${D.x}" y2="${D.y}" stroke="#237A4B" stroke-width="3.6" stroke-linecap="round"/>` : ''}
      <!-- Points -->
      ${[
        { pt: A, lbl: 'A', dy: 18, col: '#9A6212' },
        { pt: B, lbl: 'B', dy: 18, col: '#9A6212' },
        { pt: C, lbl: 'C', dy: 18, col: '#2C6AA0' },
        { pt: D, lbl: 'D', dy: -11, col: locked ? '#237A4B' : '#2C6AA0' },
        { pt: E, lbl: 'E', dy: -11, col: '#2C6AA0' }
      ].map(({ pt, lbl, dy, col }) => `
        <circle cx="${pt.x}" cy="${pt.y}" r="4.2" fill="${col}" stroke="#FFFDF8" stroke-width="1.4"/>
        <text x="${pt.x}" y="${pt.y + dy}" text-anchor="middle" font-size="12" font-weight="900" fill="${col}">${lbl}</text>
      `).join('')}
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${state.studentName} 沿扶梯从 A 走到 B，再继续走同样长会到哪一点？</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card ${arcDone && !local.s3Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">到达的位置：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['C', 'D', 'E'].map((v) => {
              let cls = local.s3Pick === v ? 'selected' : '';
              if (checked && local.s3Pick === v) cls = v === 'D' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:42px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v} 点</button>`;
            }).join('')}
          </div>
        </div>
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '到达 B 后，把 AB 的长度原样从 B 沿扶梯方向往前复制一次。') : ''}
      </div>
    `;

    if (local.s3Phase === 0) {
      const host = mainEl.querySelector('#cr-host');
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 144" role="img" aria-label="扶梯等长复制画布">
              ${sceneBefore}
              <g id="s3-compass-layer" pointer-events="none">
                ${buildRealisticCompassInnerSVG(A.x, A.y, A.x + 28 * Math.cos((escAng * Math.PI) / 180), A.y + 28 * Math.sin((escAng * Math.PI) / 180), {
                  showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 28, width: 320, height: 144
                })}
              </g>
              ${!locked ? `
                <g data-s3-measure="1" style="cursor:pointer;">
                  ${svgRedPulseTarget(B.x, B.y, { hitR: 28, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" type="button" disabled>撤销</button>
              <button class="cr-util-btn" id="s3-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('[data-s3-measure]')?.addEventListener('click', () => {
        audio.tap();
        const layer = host.querySelector('#s3-compass-layer');
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: 28, ang: escAng }, { cx: A.x, cy: A.y, r: L, ang: escAng }, { width: 320, height: 144, duration: 280 }, () => {
          animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L, ang: escAng }, { cx: B.x, cy: B.y, r: L, ang: -64 }, { width: 320, height: 144, duration: 400 }, () => {
            local.s3Phase = 1;
            local.s3CR = createEmptyCRState('compass');
            local.s3CR.pencilDeg = -64;
            local.feedback = null;
            render();
          });
        });
      });
    } else {
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 320,
        height: 144,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        locked,
        canvasOverlayHtml: canvasTip,
        showIntersectionTargets: false,
        extraSvgBefore: sceneBefore,
        presetCompass: {
          cx: B.x,
          cy: B.y,
          r: L,
          startDeg: -64,
          centerId: 'B',
          lockCenter: true,
          showGuideCircle: false,
          showRotateHint: !arcDone,
          labelParts: false,
          hideOnComplete: true,
          arcColor: '#C88D2A',
          isCompleted: () => arcDone
        },
        points: [],
        state: local.s3CR,
        onReset: () => {
          local.s3Phase = 0;
          local.s3CR = createEmptyCRState('compass');
        },
        onStateChange: () => {
          local.feedback = null;
          render();
        }
      });
    }

    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s3Pick = b.dataset.s3; local.feedback = null; render(); });
    });
    bindHint(mainEl, 3);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: arcDone && Boolean(local.s3Pick),
      missingMsg: !arcDone ? '请先按步骤用圆规从 B 点画弧找位置' : '请选择到达的位置',
      onCheck: () => {
        const ok = arcDone && local.s3Pick === 'D';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 定位精准！到达 D 点！', msg: 'D 是第二段的终点，AB 与 BD 等长。等长线段可以帮助我们确定路上的位置。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看金色圆弧穿过哪一个点', msg: '以 B 为起点、AB 为半径画弧，圆弧正好穿过 D 点哦。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 4: 理知识｜作等长线段的方法 (C,A,B or A,C,B both valid!)
  // =========================================================================
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const cards = [
      { id: 'A', text: 'A. 用圆规两脚对准已知线段的两个端点。' },
      { id: 'B', text: 'B. 在画好的直线上选定起点，保持开口截取并标出另一端点。' },
      { id: 'C', text: 'C. 用无刻度直尺画出一条直线。' }
    ];
    const orderStr = local.s4Order.join(',');
    const orderOk = orderStr === 'C,A,B' || orderStr === 'A,C,B';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">画一条与已知线段等长的线段，需要经过哪些步骤？按照作图顺序，依次点击下面的三个选项。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="duo-method-card" style="gap:6px;">
          <div style="font-size:12.5px;font-weight:800;color:#64748B;">点击下方选项进行排序，点击已选步骤可撤回。</div>
          ${[0, 1, 2].map((slot) => {
            const cid = local.s4Order[slot];
            const card = cards.find((x) => x.id === cid);
            let cls = cid ? 'is-sel' : 'is-empty-slot';
            if (checked && cid) cls = orderOk ? 'is-ok' : 'is-err';
            return `
              <button class="b1-check-opt ${cls}" data-s4-slot="${slot}" type="button" style="min-height:42px;padding:8px 12px;align-items:center;" ${locked || !cid ? 'disabled' : ''}>
                ${card
                  ? `<strong style="color:#8D5F16;flex-shrink:0;">第${slot + 1}步：</strong><span>${card.text}</span>`
                  : `<span style="flex-shrink:0;">第${slot + 1}步：</span><span>点击下方步骤卡放入</span>`
                }
              </button>
            `;
          }).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          ${cards.map((c) => {
            const used = local.s4Order.includes(c.id);
            return `<button class="b1-check-opt ${!used && !locked && local.s4Order.length < 3 ? 'b2-card-breathe' : ''}" data-s4-add="${c.id}" type="button" style="padding:8px 10px;${used ? 'opacity:0.35;' : ''}" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '画直线和取已知长度可以先后互换，但截取前两项都要完成。') : ''}
      </div>
    `;
    mainEl.querySelectorAll('[data-s4-add]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        if (local.s4Order.length < 3 && !local.s4Order.includes(b.dataset.s4Add)) {
          local.s4Order.push(b.dataset.s4Add);
          local.feedback = null;
          render();
        }
      });
    });
    mainEl.querySelectorAll('[data-s4-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s4Order.splice(Number(b.dataset.s4Slot), 1);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 4);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s4Order.length === 3,
      missingMsg: '请把三张步骤卡全部排入顺序',
      onCheck: () => {
        recordResult(4, orderOk);
        if (orderOk) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 步骤清晰合理！', msg: '先准备直线和圆规的开口，再保持开口，从起点截取等长线段。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查一下哪一步应该放在最后', msg: '截取之前，需要已经有直线，也已经取得已知线段的长度。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 5: 做练习 1/3 两段拼成一段 (EF = AB + CD, supports either order, zero toolbar!)
  // =========================================================================
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const SEG_INFO = {
      AB: { id: 'AB', x1: 30, y1: 28, x2: 105, y2: 28, len: 75, col: '#2C6AA0', px: 132, py: 28 },
      CD: { id: 'CD', x1: 186, y1: 28, x2: 246, y2: 28, len: 60, col: '#C88D2A', px: 274, py: 28 }
    };
    const E = { x: 40, y: 128 };
    let curEndX = E.x;
    const placed = local.s5Segs.map((id) => {
      const info = SEG_INFO[id];
      const seg = { id, x1: curEndX, x2: curEndX + info.len, col: info.col, len: info.len };
      curEndX += info.len;
      return seg;
    });
    const allDone = local.s5Segs.length === 2;
    const holdInfo = local.s5Holding ? SEG_INFO[local.s5Holding] : null;

    let topTip = '';
    let canvasTip = '';
    if (!locked && !allDone) {
      if (!local.s5Holding) {
        topTip = renderFloatTip(local.s5Segs.length === 0 ? '第一步' : '第三步', local.s5Segs.length === 0 ? '点蓝色 AB 或 CD，取出第一段' : '再点另一条线段，准备首尾相接', { noArrow: true });
      } else {
        const tx = curEndX + holdInfo.len;
        canvasTip = renderCanvasTip(local.s5Segs.length === 0 ? '第二步' : '第四步', `点射线上红点，截取 ${holdInfo.id}`, { xPct: Math.min(72, Math.max(30, (tx / 320) * 100)), yPct: 38, arrowPct: 50 });
      }
    }

    const compSvg = !locked && !allDone && holdInfo
      ? buildRealisticCompassInnerSVG(curEndX, E.y, curEndX + holdInfo.len, E.y, {
        showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true,
        r: holdInfo.len, width: 320, height: 168
      })
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在射线上从 E 出发，首尾相接画出等于 AB + CD 的线段 EF。</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 168" role="img" aria-label="尺规画线段之和 EF">
              <!-- Top reference segments AB and CD -->
              ${Object.values(SEG_INFO).map((s) => {
                const used = local.s5Segs.includes(s.id);
                const pulse = !used && !local.s5Holding && !locked;
                return `
                  <g data-s5-pick-seg="${s.id}" style="cursor:${!used && !locked ? 'pointer' : 'default'};">
                    ${pulse ? `<line class="b2-blue-breathe" x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="#2563EB" stroke-width="12" stroke-linecap="round"/>` : ''}
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${used ? '#237A4B' : s.col}" stroke-width="3.6" stroke-linecap="round"/>
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="26" stroke-linecap="round"/>
                    <circle cx="${s.x1}" cy="${s.y1}" r="3.8" fill="${s.col}" stroke="#FFFDF8" stroke-width="1.3"/>
                    <circle cx="${s.x2}" cy="${s.y2}" r="3.8" fill="${s.col}" stroke="#FFFDF8" stroke-width="1.3"/>
                    <g class="${pulse ? 'b2-pill-breathe' : ''}">
                      <rect x="${s.px - 20}" y="${s.py - 11}" width="40" height="22" rx="11" fill="${used ? '#EFFAF3' : (pulse ? '#EFF6FF' : '#FFFDF8')}" stroke="${used ? '#237A4B' : (pulse ? '#2563EB' : s.col)}" stroke-width="1.6"/>
                      <text x="${s.px}" y="${s.py + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="${used ? '#237A4B' : (pulse ? '#1D4ED8' : s.col)}">${used ? '✓' : s.id}</text>
                    </g>
                  </g>
                `;
              }).join('')}
              <line x1="16" y1="54" x2="304" y2="54" stroke="#E4D7BE" stroke-width="1.1"/>

              <!-- Ray from E -->
              <line x1="${E.x}" y1="${E.y}" x2="292" y2="${E.y}" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>
              <polyline points="286,${E.y - 4.5} 293,${E.y} 286,${E.y + 4.5}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Placed segments on ray -->
              ${placed.map((seg) => `
                <path d="${svgArc(seg.x1, E.y, seg.len, -32, 26)}" fill="none" stroke="#94A3B8" stroke-width="1.7" stroke-dasharray="3.5 3"/>
                <line x1="${seg.x1}" y1="${E.y}" x2="${seg.x2}" y2="${E.y}" stroke="${seg.col}" stroke-width="4" stroke-linecap="round"/>
                <circle cx="${seg.x2}" cy="${E.y}" r="4.2" fill="${seg.col}" stroke="#FFFDF8" stroke-width="1.4"/>
                <text x="${(seg.x1 + seg.x2) / 2}" y="${E.y - 10}" text-anchor="middle" font-size="11" font-weight="900" fill="${seg.col}">${seg.id}</text>
              `).join('')}

              ${allDone ? `
                <circle cx="${curEndX}" cy="${E.y}" r="5" fill="#237A4B" stroke="#FFFDF8" stroke-width="1.6"/>
                <text x="${curEndX}" y="${E.y + 19}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">F</text>
              ` : ''}

              <circle cx="${E.x}" cy="${E.y}" r="4.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.4"/>
              <text x="${E.x}" y="${E.y + 19}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">E</text>

              <path id="s5-live-arc" d="" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="3.5 3"/>
              <g id="s5-compass-layer" pointer-events="none">${compSvg}</g>

              ${holdInfo && !locked ? `
                <g data-s5-cut="1" style="cursor:pointer;">
                  ${svgRedPulseTarget(curEndX + holdInfo.len, E.y, { hitR: 28, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s5-undo" type="button" ${!local.s5Holding && local.s5Segs.length === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s5-reset" type="button">重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '两段要首尾相接，后一段的起点就是前一段的终点。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s5-pick-seg]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        const id = el.dataset.s5PickSeg;
        if (local.s5Segs.includes(id)) return;
        audio.tap();
        const s = SEG_INFO[id];
        const layer = mainEl.querySelector('#s5-compass-layer');
        animateCompassGlide(animState, layer, { cx: s.x1, cy: s.y1, r: s.len, ang: 0 }, { cx: curEndX, cy: E.y, r: s.len, ang: 0 }, { width: 320, height: 168, duration: 400 }, () => {
          local.s5Holding = id;
          local.feedback = null;
          render();
        });
      });
    });
    mainEl.querySelector('[data-s5-cut]')?.addEventListener('click', () => {
      if (!holdInfo) return;
      audio.tap();
      animateCompassSweep(animState, mainEl.querySelector('#s5-compass-layer'), mainEl.querySelector('#s5-live-arc'), curEndX, E.y, holdInfo.len, -32, 16, { width: 320, height: 168, duration: 300 }, () => {
        local.s5Segs.push(holdInfo.id);
        local.s5Holding = '';
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelector('#s5-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s5Holding) local.s5Holding = '';
      else local.s5Segs.pop();
      render();
    });
    mainEl.querySelector('#s5-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s5Holding = '';
      local.s5Segs = [];
      local.feedback = null;
      render();
    });
    bindHint(mainEl, 5);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: allDone,
      missingMsg: '请依次点击 AB、CD 并在射线上首尾相接截取两段',
      onCheck: () => {
        const ok = allDone && local.s5Segs.includes('AB') && local.s5Segs.includes('CD');
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 线段之和 EF 完成！', msg: '你把两条原来分开的线段首尾相接，拼成了一条等于它们长度之和的线段 EF。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 6: 做练习 2/3 复制三倍长度 (CD = 3 × AB, zero toolbar!)
  // =========================================================================
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const A = { x: 42, y: 40 }, B = { x: 102, y: 40 }, L = 60;
    const C = { x: 34, y: 124 };
    const curX = C.x + local.s6Cuts * L;
    const allDone = local.s6Cuts >= 3;

    let topTip = '';
    let canvasTip = '';
    if (!locked && !allDone) {
      if (!local.s6Measured) {
        topTip = renderFloatTip('第一步', '点 B 处红点，用圆规取出样条 AB 长度', { arrowPct: 33 });
      } else {
        const nextX = curX + L;
        canvasTip = renderCanvasTip('第二步', `点红点连续截取（已截 ${local.s6Cuts}/3 段）`, { xPct: Math.min(72, Math.max(30, (nextX / 320) * 100)), yPct: 36, arrowPct: 50 });
      }
    }

    const compSvg = !locked && !allDone
      ? (!local.s6Measured
        ? buildRealisticCompassInnerSVG(A.x, A.y, A.x + 26, A.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 26, width: 320, height: 162 })
        : buildRealisticCompassInnerSVG(curX, C.y, curX + L, C.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: L, width: 320, height: 162 }))
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">从 C 出发，用圆规向右连续截取 3 次样条 AB，画出 3 倍长边条 CD。</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 162" role="img" aria-label="尺规连续截取三倍长度 CD">
              <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2C6AA0" stroke-width="3.6" stroke-linecap="round"/>
              <circle cx="${A.x}" cy="${A.y}" r="3.8" fill="#173257" stroke="#FFFDF8" stroke-width="1.3"/>
              <circle cx="${B.x}" cy="${B.y}" r="3.8" fill="#173257" stroke="#FFFDF8" stroke-width="1.3"/>
              <text x="${A.x}" y="${A.y - 9}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">A</text>
              <text x="${B.x}" y="${B.y - 9}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">B</text>
              <text x="${B.x + 14}" y="${B.y + 4}" font-size="11.5" font-weight="800" fill="#2C6AA0">样条 AB</text>
              <line x1="16" y1="62" x2="304" y2="62" stroke="#E4D7BE" stroke-width="1.1"/>

              <!-- Ray C -->
              <line x1="${C.x}" y1="${C.y}" x2="290" y2="${C.y}" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>
              <polyline points="284,${C.y - 4.5} 291,${C.y} 284,${C.y + 4.5}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Completed cuts -->
              ${[0, 1, 2].slice(0, local.s6Cuts).map((i) => {
                const sx = C.x + i * L, ex = sx + L;
                return `
                  <path d="${svgArc(sx, C.y, L, -32, 24)}" fill="none" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="3.5 3"/>
                  <line x1="${sx}" y1="${C.y}" x2="${ex}" y2="${C.y}" stroke="#C88D2A" stroke-width="4" stroke-linecap="round"/>
                  <circle cx="${ex}" cy="${C.y}" r="4.2" fill="${i === 2 ? '#237A4B' : '#C88D2A'}" stroke="#FFFDF8" stroke-width="1.4"/>
                  <text x="${(sx + ex) / 2}" y="${C.y - 10}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#8C5B12">第${i + 1}段</text>
                `;
              }).join('')}

              ${allDone ? `<text x="${C.x + 3 * L}" y="${C.y + 19}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">D</text>` : ''}
              <circle cx="${C.x}" cy="${C.y}" r="4.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.4"/>
              <text x="${C.x}" y="${C.y + 19}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">C</text>

              <path id="s6-live-arc" d="" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="3.5 3"/>
              <g id="s6-compass-layer" pointer-events="none">${compSvg}</g>

              ${!local.s6Measured && !locked ? `
                <g data-s6-measure="1" style="cursor:pointer;">
                  <rect x="${A.x - 6}" y="${A.y - 16}" width="${L + 24}" height="32" fill="transparent"/>
                  ${svgRedPulseTarget(B.x, B.y, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}
              ${local.s6Measured && !allDone && !locked ? `
                <g data-s6-cut="1" style="cursor:pointer;">
                  ${svgRedPulseTarget(curX + L, C.y, { hitR: 28, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s6-undo" type="button" ${!local.s6Measured ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s6-reset" type="button">重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '保持 AB 开口不变，把针尖移到刚截出的新点上连续截取 3 次。') : ''}
      </div>
    `;

    mainEl.querySelector('[data-s6-measure]')?.addEventListener('click', () => {
      audio.tap();
      const layer = mainEl.querySelector('#s6-compass-layer');
      animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: 26, ang: 0 }, { cx: A.x, cy: A.y, r: L, ang: 0 }, { width: 320, height: 162, duration: 260 }, () => {
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L, ang: 0 }, { cx: C.x, cy: C.y, r: L, ang: 0 }, { width: 320, height: 162, duration: 380 }, () => {
          local.s6Measured = true;
          local.feedback = null;
          render();
        });
      });
    });
    mainEl.querySelector('[data-s6-cut]')?.addEventListener('click', () => {
      audio.tap();
      animateCompassSweep(animState, mainEl.querySelector('#s6-compass-layer'), mainEl.querySelector('#s6-live-arc'), curX, C.y, L, -32, 16, { width: 320, height: 162, duration: 290 }, () => {
        local.s6Cuts = Math.min(3, local.s6Cuts + 1);
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelector('#s6-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s6Cuts > 0) local.s6Cuts -= 1;
      else local.s6Measured = false;
      render();
    });
    mainEl.querySelector('#s6-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s6Measured = false;
      local.s6Cuts = 0;
      local.feedback = null;
      render();
    });
    bindHint(mainEl, 6);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: allDone,
      missingMsg: !local.s6Measured ? '请先点 B 处红点取出 AB 长度' : '请继续点红点完成 3 次连续截取',
      onCheck: () => {
        const ok = allDone;
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 3 倍长度边条 CD 做好啦！', msg: '保持同一开口连续截取三次，就得到了原线段长度的 3 倍。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 7: 做练习 3/3 两个同样远的位置 (Fill-in ABOVE canvas + compass drag both sides!)
  // =========================================================================
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const A = { x: 40, y: 40 }, B = { x: 108, y: 40 }, L = 68;
    const C = { x: 160, y: 122 };
    const rightHit = hasArcCoveringAngles(local.s7CR, C.x, C.y, L, [0], { angleTol: 8 });
    const leftHit = hasArcCoveringAngles(local.s7CR, C.x, C.y, L, [180], { angleTol: 8 });
    const bothHits = rightHit && leftHit;
    if (local.s7Phase === 1 && bothHits) local.s7Phase = 2;
    if (local.s7Phase >= 2 && !bothHits) local.s7Phase = 0;

    let topTip = '';
    let canvasTip = '';
    if (!locked && !bothHits) {
      if (local.s7Phase === 0) {
        topTip = renderFloatTip('第一步', '点 B 处红点，用圆规取出 AB 长度', { arrowPct: 34 });
      } else {
        canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖绕 C 画弧，找出直线两侧的交点', { xPct: 50, yPct: 14, arrowPct: 58 });
      }
    }

    const sceneBefore = `
      <line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2C6AA0" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="${A.x}" cy="${A.y}" r="3.6" fill="#173257" stroke="#FFFDF8" stroke-width="1.3"/>
      <circle cx="${B.x}" cy="${B.y}" r="3.6" fill="#173257" stroke="#FFFDF8" stroke-width="1.3"/>
      <text x="${A.x}" y="${A.y - 8}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">A</text>
      <text x="${B.x}" y="${B.y - 8}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">B</text>
      <line x1="16" y1="60" x2="304" y2="60" stroke="#E4D7BE" stroke-width="1.1"/>

      <!-- Infinite line through C -->
      <line x1="20" y1="${C.y}" x2="300" y2="${C.y}" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="${C.x}" cy="${C.y}" r="4.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.5"/>
      <text x="${C.x}" y="${C.y + 19}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">C</text>

      <!-- Auto-marked intersections as child sweeps left & right -->
      ${rightHit ? `
        <circle cx="${C.x + L}" cy="${C.y}" r="5.2" fill="#237A4B" stroke="#FFFDF8" stroke-width="1.6"/>
        <text x="${C.x + L}" y="${C.y + 19}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#237A4B">右侧点</text>
      ` : ''}
      ${leftHit ? `
        <circle cx="${C.x - L}" cy="${C.y}" r="5.2" fill="#237A4B" stroke="#FFFDF8" stroke-width="1.6"/>
        <text x="${C.x - L}" y="${C.y + 19}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#237A4B">左侧点</text>
      ` : ''}
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在直线上找出所有与 C 距离等于 AB 的点，共有几个？</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card ${bothHits && !local.s7CountAns && !locked ? 'b2-card-breathe' : ''}" style="flex-direction:row;align-items:center;justify-content:center;gap:8px;padding:9px 12px;">
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">共有</span>
          ${blankBtnHtml('s7c', local.s7CountAns, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s7CountAns.trim() === '2', isNext: !local.s7CountAns && bothHits, minW: 52 })}
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">个这样的点</span>
        </div>
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '题目没有限制向左还是向右，绕 C 画圆看看与直线有几个交点。') : ''}
      </div>
    `;

    if (local.s7Phase === 0) {
      const host = mainEl.querySelector('#cr-host');
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 186" role="img" aria-label="直线双侧等距点画布">
              ${sceneBefore}
              <g id="s7-compass-layer" pointer-events="none">
                ${buildRealisticCompassInnerSVG(A.x, A.y, A.x + 28, A.y, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 28, width: 320, height: 186 })}
              </g>
              ${!locked ? `
                <g data-s7-measure="1" style="cursor:pointer;">
                  <rect x="${A.x - 6}" y="${A.y - 16}" width="${L + 24}" height="32" fill="transparent"/>
                  ${svgRedPulseTarget(B.x, B.y, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" type="button" disabled>撤销</button>
              <button class="cr-util-btn" id="s7-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('[data-s7-measure]')?.addEventListener('click', () => {
        audio.tap();
        const layer = host.querySelector('#s7-compass-layer');
        animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: 28, ang: 0 }, { cx: A.x, cy: A.y, r: L, ang: 0 }, { width: 320, height: 186, duration: 260 }, () => {
          animateCompassGlide(animState, layer, { cx: A.x, cy: A.y, r: L, ang: 0 }, { cx: C.x, cy: C.y, r: L, ang: -35 }, { width: 320, height: 186, duration: 400 }, () => {
            local.s7Phase = 1;
            local.s7CR = createEmptyCRState('compass');
            local.s7CR.pencilDeg = -35;
            local.feedback = null;
            render();
          });
        });
      });
    } else {
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 320,
        height: 186,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        locked,
        canvasOverlayHtml: canvasTip,
        showIntersectionTargets: false,
        extraSvgBefore: sceneBefore,
        presetCompass: {
          cx: C.x,
          cy: C.y,
          r: L,
          startDeg: -35,
          centerId: 'C',
          lockCenter: true,
          showGuideCircle: false,
          showRotateHint: !bothHits,
          labelParts: false,
          hideOnComplete: true,
          arcColor: '#C88D2A',
          isCompleted: () => bothHits
        },
        points: [],
        state: local.s7CR,
        onReset: () => {
          local.s7Phase = 0;
          local.s7CR = createEmptyCRState('compass');
        },
        onStateChange: () => {
          local.feedback = null;
          render();
        }
      });
    }
    bindHint(mainEl, 7);

    const isReady = () => (leftHit || rightHit) && Boolean(local.s7CountAns.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = bothHits && local.s7CountAns.trim() === '2';
      recordResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true, head: '✦ 两侧两个点全部找到！', msg: '直线上共有 2 个符合条件的点，一个在 C 的左侧，一个在 C 的右侧。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: !bothHits ? '再继续转动圆规看看 C 的另一侧' : '再数数直线两侧共有几个交点', msg: '直线向左右两侧无限延伸，绕 C 画圆会与直线交出两个点哦。' };
      }
      render();
    };
    bindKeypadBlank(container, mainEl, local, 's7c', () => local.s7CountAns, (v) => { local.s7CountAns = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: local.s7Phase === 0 ? '请先点 B 处红点取出 AB 长度' : (!bothHits ? '请拖动蓝色笔尖绕 C 画弧找两侧交点' : '请填写共有几个点'),
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function render() {
    session.persist();
    if (local.step >= TOTAL_STEPS) {
      renderVictoryScreen(container, {
        badgeKey: 'ruler',
        kickerText: '第四单元第 03 课通关 · 《画等长线段》勋章已点亮',
        studentName: state.studentName,
        subText: '《画等长线段》学例题 · 理知识 · 做练习 8 关全通！',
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
      lessonSub: '第3课 · 画等长线段',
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
