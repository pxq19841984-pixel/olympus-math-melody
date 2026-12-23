// 第四单元 第5课：尺规作三角形（星象几何殿 · 乌拉尼亚守护，t05-l5）
// V2.2: 零工具栏引导式自动推进 + 漂浮气泡指引 + 强呼吸目标 + 手机一屏优先 + 保留作图痕迹

import { audio } from '../audio.js?v=179';
import { createLessonSession } from '../lesson-session.js?v=179';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasArcCoveringAngles,
  hasArcCoveringSpan,
  buildRealisticCompassInnerSVG
} from '../compass-ruler.js?v=179';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=179';
import {
  svgArc,
  renderFloatTip,
  renderCanvasTip,
  svgRedPulseTarget,
  svgStraightedgeBar,
  animateCompassGlide
} from '../u4-ui.js?v=179';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 2;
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

    // Step 0: 复制等边三角形 (0=点B量边并截DE -> 1=D画弧 -> 2=E画弧 -> 3=点交点F连边 -> 4=完成)
    s0Phase: 0,
    s0CR: createEmptyCRState('compass'),

    // Step 1: 第三个顶点在哪里
    s1Pick: '',

    // Step 2: 两种等腰三角形 (dual tab)
    s2Tab: 'long',
    s2LongPhase: 0, // 0=取长边作腰 -> 1=A画弧 -> 2=B画弧 -> 3=点交点C -> 4=完成
    s2LongCR: createEmptyCRState('compass'),
    s2LongAns: '',
    s2ShortPhase: 0, // 0=取短边作腰 -> 1=A画半圆 -> 2=B画半圆 -> 3=完成(发现空隙)
    s2ShortCR: createEmptyCRState('compass'),
    s2ShortAns: '',

    // Step 3: 4, 4, 8 共线相切
    s3Phase: 0, // 0=点Q取4cm -> 1=A画半圆 -> 2=B画半圆 -> 3=完成(只在底边接触)
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',

    // Step 4: 理知识
    s4Picks: ['', '', ''],
    s4Multi: [],

    // Step 5: 做练习 1/3 等腰窗花 (0=取短边截AB -> 1=A画弧 -> 2=B画弧 -> 3=点交点C -> 4=完成)
    s5Phase: 0,
    s5CR: createEmptyCRState('compass'),

    // Step 6: 做练习 2/3 机器人三角支架 (0=截长边AB -> 1=选A端用中/短 -> 2=A画弧 -> 3=B画弧 -> 4=点交点C -> 5=完成)
    s6Phase: 0,
    s6FirstSide: '', // 'mid' | 'short'
    s6CR: createEmptyCRState('compass'),

    // Step 7: 做练习 3/3 奥林匹斯嵌套三角徽章 (0=点E量DE -> 1=D画弧 -> 2=E画弧 -> 3=点交点F -> 4=完成)
    s7Phase: 0,
    s7CR: createEmptyCRState('compass')
  };
}

// Keep a clean saved arc entry when transitioning between two consecutive compass centers
function pushSnapshotArc(crState, cx, cy, r, sDeg, eDeg) {
  crState.arcs = crState.arcs || [];
  // Remove any draft arcs at the exact same center so snapshots stay crisp
  crState.arcs = crState.arcs.filter((a) => Math.hypot(a.cx - cx, a.cy - cy) > 2);
  const norm = (d) => ((d % 360) + 360) % 360;
  let a = norm(sDeg);
  let b = norm(eDeg);
  const intervals = a <= b ? [[a, b]] : [[a, 360], [0, b]];
  crState.arcs.push({ cx, cy, r, intervals, color: '#94A3B8', dashed: true });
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
      '复制等边三角形', '第三个顶点在哪里', '两种等腰三角形', '只有接触点算吗',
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
        <div>1. 先在基线上截取一条与底边等长的线段。</div>
        <div>2. 以底边两端点为针尖，分别按另外两条边的长度画弧。</div>
        <div>3. 找到两条圆弧的真实交点作为第三个顶点，再用无刻度直尺连边。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">三角形三边关系</div>
        <div>• <strong>三角形任意两边的长度之和必须大于第三边</strong>。</div>
        <div>• 若两边之和小于或等于第三边，两圆弧不相交或只落在底边上共线，都不能围成三角形。</div>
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
     Step 0: 复制等边三角形徽章 (320×204)
     样图 A(26,86) B(96,86) C(61,25.38), len=70
     作图 D(126,180) E(196,180) F(161,119.38)
     ========================================================================== */
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s0Phase;
    const cY = 86 - 35 * SQRT3; // 25.38
    const fY = 180 - 35 * SQRT3; // 119.38

    const staticRef = `
      <polygon points="26,86 96,86 61,${cY.toFixed(1)}" fill="rgba(44,106,160,0.08)" stroke="#2C6AA0" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="61" y="75" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2C6AA0">样图</text>
      <circle cx="26" cy="86" r="3.6" fill="#2C6AA0" stroke="#FFF" stroke-width="1.3"/>
      <text x="17" y="96" font-size="11.5" font-weight="800" fill="#172B46">A</text>
      <circle cx="96" cy="86" r="3.6" fill="#2C6AA0" stroke="#FFF" stroke-width="1.3"/>
      <text x="103" y="96" font-size="11.5" font-weight="800" fill="#172B46">B</text>
      <circle cx="61" cy="${cY.toFixed(1)}" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.3"/>
      <text x="61" y="${(cY - 8).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">C</text>

      <line x1="126" y1="180" x2="286" y2="180" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>
      ${p >= 1 ? `
        <path d="${svgArc(126, 180, 70, -14, 14)}" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round"/>
        <line x1="126" y1="180" x2="196" y2="180" stroke="${p >= 4 ? '#237A4B' : '#C88D2A'}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="196" cy="180" r="4.2" fill="${p >= 4 ? '#237A4B' : '#C88D2A'}" stroke="#FFF" stroke-width="1.5"/>
        <text x="196" y="196" text-anchor="middle" font-size="12" font-weight="800" fill="${p >= 4 ? '#237A4B' : '#9A6B19'}">E</text>
      ` : ''}
      <circle cx="126" cy="180" r="4.2" fill="#173257" stroke="#FFF" stroke-width="1.5"/>
      <text x="126" y="196" text-anchor="middle" font-size="12" font-weight="800" fill="#172B46">D</text>
    `;

    const savedArcsSvg = `
      ${p >= 2 ? `<path d="${svgArc(126, 180, 70, -82, -22)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 3 ? `<path d="${svgArc(196, 180, 70, -158, -98)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTriSvg = p >= 4 ? `
      <polygon points="126,180 196,180 161,${fY.toFixed(1)}" fill="rgba(35,122,75,0.13)" stroke="#237A4B" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="161" cy="${fY.toFixed(1)}" r="4.4" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="161" y="${(fY - 9).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">F</text>
    ` : '';

    // Floating bubble disappears at p >= 4
    let topTip = '';
    let canvasTip = '';
    if (p === 0) topTip = renderFloatTip('第一步', '点红点 B，量边长并截出底边 DE', { arrowPct: 30 });
    else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，以 D 为针尖向上画弧', { xPct: 56, yPct: 16, arrowPct: 52 });
    else if (p === 2) canvasTip = renderCanvasTip('第三步', '再以 E 为针尖向左上方画弧', { xPct: 54, yPct: 16, arrowPct: 46 });
    else if (p === 3) canvasTip = renderCanvasTip('第四步', '点红点交点 F，用直尺连成三角形', { xPct: 52, yPct: 24, arrowPct: 50 });

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">科技节需要和样图同样大的等边三角形徽章。用尺规在底边上方作出它，保留作图痕迹。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '先截取和样图边长相等的底边 DE，再分别以 D、E 为针尖用同一开口画弧，双弧交点就是第三个顶点 F。') : ''}
      </div>
    `;

    if (p === 1 || p === 2) {
      const isD = p === 1;
      const cx = isD ? 126 : 196;
      const cy = 180;
      const targetAngle = isD ? -60 : -120;
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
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
          r: 70,
          centerId: isD ? 'D' : 'E',
          startDeg: isD ? -22 : -158,
          arcColor: '#C88D2A',
          showGuideCircle: false,
          showRotateHint: true,
          hideOnComplete: false,
          isCompleted: () => false
        },
        state: local.s0CR,
        onReset: () => {
          local.s0Phase = 0;
          local.s0CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (hasArcCoveringAngles(local.s0CR, cx, cy, 70, [targetAngle], { angleTol: 10 })) {
            audio.pop();
            local.s0CR = createEmptyCRState('compass');
            local.s0Phase = isD ? 2 : 3;
          }
          local.feedback = null;
          render();
        }
      });
    } else {
      const host = mainEl.querySelector('#cr-host');
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 204" role="img" aria-label="作等边三角形徽章">
              ${staticRef}
              ${savedArcsSvg}
              ${doneTriSvg}
              <g id="s0-anim-layer">
                ${p === 0 ? buildRealisticCompassInnerSVG(26, 86, 56, 86, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 30, width: 320, height: 204 }) : ''}
              </g>
              ${p === 0 && !locked ? `<g id="s0-tap-b" style="cursor:pointer;">${svgRedPulseTarget(96, 86)}</g>` : ''}
              ${p === 3 && !locked ? `<g id="s0-tap-f" style="cursor:pointer;">${svgRedPulseTarget(161, fY)}</g>` : ''}
              ${p === 4 && !locked ? svgStraightedgeBar(126, 180, 161, fY, { pad: 8 }) : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s0-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s0-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;

      host.querySelector('#s0-tap-b')?.addEventListener('click', () => {
        if (locked || local.s0Phase !== 0) return;
        audio.tap();
        const layer = host.querySelector('#s0-anim-layer');
        animateCompassGlide(animState, layer, { cx: 26, cy: 86, r: 30, ang: 0 }, { cx: 26, cy: 86, r: 70, ang: 0 }, { width: 320, height: 204, duration: 280 }, () => {
          animateCompassGlide(animState, layer, { cx: 26, cy: 86, r: 70, ang: 0 }, { cx: 126, cy: 180, r: 70, ang: 0 }, { width: 320, height: 204, duration: 380 }, () => {
            audio.pop();
            local.s0CR = createEmptyCRState('compass');
            local.s0Phase = 1;
            local.feedback = null;
            render();
          });
        });
      });

      host.querySelector('#s0-tap-f')?.addEventListener('click', () => {
        if (locked || local.s0Phase !== 3) return;
        audio.pop();
        local.s0Phase = 4;
        local.feedback = null;
        render();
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

    const ready = local.s0Phase >= 4;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示步骤用圆规截底边、画双弧并点交点 F 连成三角形',
      onCheck: () => {
        recordResult(0, true);
        audio.correct();
        local.feedback = { ok: true, head: '✦ 等边三角形徽章作出啦！', msg: '两条圆弧的交点 F 到 D、E 的距离都等于已知边长，所以三条边等长。' };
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
     长线段=90, 短线段=40
     Tab1 (long): 底=40 A(140,172) B(180,172), 腰=90, C(160, 84.25)
     Tab2 (short): 底=90 A(115,142) B(205,142), 腰=40, 空隙 155..165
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
        <text x="131" y="186" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">A</text>
        <circle cx="180" cy="172" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
        <text x="189" y="186" text-anchor="middle" font-size="11.5" font-weight="800" fill="#172B46">B</text>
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
            hideOnComplete: false,
            isCompleted: () => false
          },
          state: local.s2LongCR,
          onReset: () => {
            local.s2LongPhase = 0;
            local.s2LongCR = createEmptyCRState('compass');
            local.feedback = null;
            render();
          },
          onStateChange: () => {
            const targetAng = isA ? -77 : -103;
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
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，绕 A 向右画半圆', { xPct: 50, yPct: 30, arrowPct: 42 });
      else if (p === 2) canvasTip = renderCanvasTip('第三步', '绕 B 向左画半圆，看两弧能否相交', { xPct: 52, yPct: 30, arrowPct: 58 });

      if (p === 1 || p === 2) {
        const isA = p === 1;
        const cx = isA ? 115 : 205;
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
            hideOnComplete: false,
            isCompleted: () => false
          },
          state: local.s2ShortCR,
          onReset: () => {
            local.s2ShortPhase = 0;
            local.s2ShortCR = createEmptyCRState('compass');
            local.feedback = null;
            render();
          },
          onStateChange: () => {
            const done = isA
              ? hasArcCoveringSpan(local.s2ShortCR, 115, 146, 40, -60, 60, 95)
              : hasArcCoveringSpan(local.s2ShortCR, 205, 146, 40, 120, 240, 95);
            if (done) {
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
     Step 3: 只有接触点，算三角形吗 (320×166，选项上移，4+4=8 共线相切)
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
    else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，绕 A 向右画半圆', { xPct: 50, yPct: 24, arrowPct: 42 });
    else if (p === 2) canvasTip = renderCanvasTip('第三步', '再绕 B 向左画半圆，看接触点在哪', { xPct: 52, yPct: 24, arrowPct: 58 });

    const host = mainEl.querySelector('#cr-host');
    if (p === 1 || p === 2) {
      const isA = p === 1;
      const cx = isA ? 120 : 200;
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
          hideOnComplete: false,
          isCompleted: () => false
        },
        state: local.s3CR,
        onReset: () => {
          local.s3Phase = 0;
          local.s3CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          const done = isA
            ? hasArcCoveringSpan(local.s3CR, 120, 122, 40, -60, 60, 95)
            : hasArcCoveringSpan(local.s3CR, 200, 122, 40, 120, 240, 95);
          if (done) {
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
      missingMsg: local.s3Phase < 3 ? '请先按步骤用圆规画两条半圆观察接触点' : '请在上方选择「能围成」或「不能围成」',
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
     Step 5: 做练习 1/3 设计等腰窗花 (320×205, 腰=70, 底=60)
     A(115,178)->B(175,178), C(145, 114.75)
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s5Phase;
    const cY = 178 - Math.sqrt(70 * 70 - 30 * 30); // 114.75

    const staticSvg = `
      <line x1="22" y1="30" x2="92" y2="30" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="30" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="92" cy="30" r="3.4" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <text x="102" y="34" font-size="11" font-weight="800" fill="#9A6B19">长线段（腰）</text>

      <line x1="22" y1="54" x2="82" y2="54" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="54" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="82" cy="54" r="3.4" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <text x="92" y="58" font-size="11" font-weight="800" fill="#2C6AA0">短线段（底）</text>
      <line x1="16" y1="68" x2="304" y2="68" stroke="#E8DEC6" stroke-width="1.2"/>

      <line x1="115" y1="178" x2="282" y2="178" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>
      ${p >= 1 ? `
        <path d="${svgArc(115, 178, 60, -14, 14)}" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round"/>
        <line x1="115" y1="178" x2="175" y2="178" stroke="${p >= 4 ? '#237A4B' : '#2C6AA0'}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="175" cy="178" r="4" fill="${p >= 4 ? '#237A4B' : '#2C6AA0'}" stroke="#FFF" stroke-width="1.4"/>
        <text x="175" y="194" text-anchor="middle" font-size="12" font-weight="800" fill="${p >= 4 ? '#237A4B' : '#2C6AA0'}">B</text>
      ` : ''}
      <circle cx="115" cy="178" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
      <text x="115" y="194" text-anchor="middle" font-size="12" font-weight="800" fill="#172B46">A</text>
    `;

    const savedArcs = `
      ${p >= 2 ? `<path d="${svgArc(115, 178, 70, -86, -24)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 3 ? `<path d="${svgArc(175, 178, 70, -156, -94)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTri = p >= 4 ? `
      <polygon points="115,178 175,178 145,${cY.toFixed(1)}" fill="rgba(35,122,75,0.13)" stroke="#237A4B" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="145" cy="${cY.toFixed(1)}" r="4.3" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="145" y="${(cY - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#237A4B">C</text>
    ` : '';

    let topTip = '';
    let canvasTip = '';
    if (p === 0) topTip = renderFloatTip('第一步', '点短线段红点，截取底边 AB', { arrowPct: 26 });
    else if (p === 1) canvasTip = renderCanvasTip('第二步', '已取长线段作腰，拖笔尖从 A 向上画弧', { xPct: 54, yPct: 30, arrowPct: 50 });
    else if (p === 2) canvasTip = renderCanvasTip('第三步', '保持相同开口，从 B 向左上方画弧', { xPct: 50, yPct: 30, arrowPct: 48 });
    else if (p === 3) canvasTip = renderCanvasTip('第四步', '点红点交点 C，连成等腰三角形', { xPct: 48, yPct: 32, arrowPct: 46 });

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用长线段作腰、短线段作底，在底边上方作一个等腰三角形，保留作图痕迹。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '底边只用短线段截一次；两条腰用同一开口（长线段），分别以 A、B 为针尖画弧找交点。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 1 || p === 2) {
      const isA = p === 1;
      const cx = isA ? 115 : 175;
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
          cy: 178,
          r: 70,
          centerId: isA ? 'A' : 'B',
          startDeg: isA ? -26 : -154,
          arcColor: '#C88D2A',
          showGuideCircle: false,
          showRotateHint: true,
          hideOnComplete: false,
          isCompleted: () => false
        },
        state: local.s5CR,
        onReset: () => {
          local.s5Phase = 0;
          local.s5CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          const targetAng = isA ? -64.6 : -115.4;
          if (hasArcCoveringAngles(local.s5CR, cx, 178, 70, [targetAng], { angleTol: 9 })) {
            audio.pop();
            local.s5CR = createEmptyCRState('compass');
            local.s5Phase = isA ? 2 : 3;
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
            <svg class="cr-svg" viewBox="0 0 320 205" role="img" aria-label="设计等腰窗花三角形">
              ${staticSvg}
              ${savedArcs}
              ${doneTri}
              <g id="s5-anim">
                ${p === 0 ? buildRealisticCompassInnerSVG(22, 54, 50, 54, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 28, width: 320, height: 205 }) : ''}
              </g>
              ${p === 0 && !locked ? `<g id="s5-tap-base" style="cursor:pointer;">${svgRedPulseTarget(82, 54)}</g>` : ''}
              ${p === 3 && !locked ? `<g id="s5-tap-c" style="cursor:pointer;">${svgRedPulseTarget(145, cY)}</g>` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s5-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s5-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('#s5-tap-base')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 0) return;
        audio.tap();
        const layer = host.querySelector('#s5-anim');
        animateCompassGlide(animState, layer, { cx: 22, cy: 54, r: 28, ang: 0 }, { cx: 22, cy: 54, r: 60, ang: 0 }, { width: 320, height: 205, duration: 240 }, () => {
          animateCompassGlide(animState, layer, { cx: 22, cy: 54, r: 60, ang: 0 }, { cx: 115, cy: 178, r: 60, ang: 0 }, { width: 320, height: 205, duration: 360 }, () => {
            audio.pop();
            local.s5CR = createEmptyCRState('compass');
            local.s5Phase = 1;
            render();
          });
        });
      });
      host.querySelector('#s5-tap-c')?.addEventListener('click', () => {
        if (locked || local.s5Phase !== 3) return;
        audio.pop();
        local.s5Phase = 4;
        render();
      });
      host.querySelector('#s5-undo')?.addEventListener('click', () => {
        if (locked || local.s5Phase === 0) return;
        audio.tap();
        local.s5CR = createEmptyCRState('compass');
        local.s5Phase = Math.max(0, local.s5Phase - 1);
        render();
      });
      host.querySelector('#s5-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s5CR = createEmptyCRState('compass');
        local.s5Phase = 0;
        render();
      });
    }

    bindHint(mainEl, 5);
    const ready = local.s5Phase >= 4;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示截底边、画双弧并点交点 C 完成等腰三角形',
      onCheck: () => {
        recordResult(5, true);
        audio.correct();
        local.feedback = { ok: true, head: '✦ 等腰窗花三角形画成啦！', msg: '两条腰相等，底边符合给定长度，你作出了指定的等腰三角形。' };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 6: 做练习 2/3 机器人三角支架 (320×210, 长=100, 中=80, 短=60，双镜像皆认可！)
     A(110,186)->B(210,186).
     If firstSide==='mid': rA=80, rB=60 -> C=(174,138), angA=-36.87, angB=-126.87
     If firstSide==='short': rA=60, rB=80 -> C=(146,138), angA=-53.13, angB=-143.13
     ========================================================================== */
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s6Phase;
    const isMidFirst = local.s6FirstSide !== 'short';
    const rA = isMidFirst ? 80 : 60;
    const rB = isMidFirst ? 60 : 80;
    const cxTarget = isMidFirst ? 174 : 146;
    const cyTarget = 138;
    const angA = isMidFirst ? -36.87 : -53.13;
    const angB = isMidFirst ? -126.87 : -143.13;

    const staticSvg = `
      <line x1="22" y1="34" x2="122" y2="34" stroke="#173257" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="34" r="3.3" fill="#173257" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="122" cy="34" r="3.3" fill="#173257" stroke="#FFF" stroke-width="1.2"/>
      <text x="132" y="38" font-size="11" font-weight="800" fill="#172B46">长（底边）</text>

      <line x1="22" y1="59" x2="102" y2="59" stroke="#2C6AA0" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="59" r="3.3" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="102" cy="59" r="3.3" fill="#2C6AA0" stroke="#FFF" stroke-width="1.2"/>
      ${p !== 1 ? `<text x="111" y="63" font-size="11" font-weight="800" fill="#2C6AA0">中${p >= 2 ? (isMidFirst ? '（A端）' : '（B端）') : ''}</text>` : ''}

      <line x1="22" y1="84" x2="82" y2="84" stroke="#C88D2A" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="22" cy="84" r="3.3" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      <circle cx="82" cy="84" r="3.3" fill="#C88D2A" stroke="#FFF" stroke-width="1.2"/>
      ${p !== 1 ? `<text x="91" y="88" font-size="11" font-weight="800" fill="#9A6B19">短${p >= 2 ? (!isMidFirst ? '（A端）' : '（B端）') : ''}</text>` : ''}

      <line x1="16" y1="98" x2="304" y2="98" stroke="#E8DEC6" stroke-width="1.2"/>
      <line x1="110" y1="186" x2="286" y2="186" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="5 3"/>

      ${p >= 1 ? `
        <path d="${svgArc(110, 186, 100, -12, 12)}" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round"/>
        <line x1="110" y1="186" x2="210" y2="186" stroke="${p >= 5 ? '#237A4B' : '#173257'}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="210" cy="186" r="4" fill="${p >= 5 ? '#237A4B' : '#173257'}" stroke="#FFF" stroke-width="1.4"/>
        <text x="210" y="202" text-anchor="middle" font-size="12" font-weight="800" fill="#172B46">B</text>
      ` : ''}
      <circle cx="110" cy="186" r="4" fill="#173257" stroke="#FFF" stroke-width="1.4"/>
      <text x="110" y="202" text-anchor="middle" font-size="12" font-weight="800" fill="#172B46">A</text>
    `;

    const savedArcs = `
      ${p >= 3 ? `<path d="${svgArc(110, 186, rA, angA - 24, angA + 22)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 4 ? `<path d="${svgArc(210, 186, rB, angB - 22, angB + 24)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneTri = p >= 5 ? `
      <polygon points="110,186 210,186 ${cxTarget},${cyTarget}" fill="rgba(35,122,75,0.13)" stroke="#237A4B" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="${cxTarget}" cy="${cyTarget}" r="4.3" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="${cxTarget}" y="${cyTarget - 9}" text-anchor="middle" font-size="12" font-weight="900" fill="#237A4B">C</text>
    ` : '';

    let topTip = '';
    let canvasTip = '';
    if (p === 0) topTip = renderFloatTip('第一步', '点长线段红点，截取底边 AB', { arrowPct: 38 });
    else if (p === 1) topTip = renderFloatTip('第二步', '点选「中」或「短」作为 A 端开口（两种都对）', { arrowPct: 46 });
    else if (p === 2) canvasTip = renderCanvasTip('第三步', `已取「${isMidFirst ? '中' : '短'}」线段，拖笔尖从 A 向上画弧`, { xPct: 54, yPct: 42, arrowPct: 50 });
    else if (p === 3) canvasTip = renderCanvasTip('第四步', `已换「${isMidFirst ? '短' : '中'}」线段，从 B 向左上方画弧`, { xPct: 52, yPct: 42, arrowPct: 56 });
    else if (p === 4) canvasTip = renderCanvasTip('第五步', '点红点交点 C，用直尺连成三角形', { xPct: 50, yPct: 44, arrowPct: 50 });

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用长线段作底边，再分别按中、短两条线段的长度，在底边上方作出三角形，保留作图痕迹。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '这次剩余的两条边不一样长，需要分别取「中」和「短」作为 A、B 两端的圆规开口。左右两种顺序都正确。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 2 || p === 3) {
      const isA = p === 2;
      const cx = isA ? 110 : 210;
      const r = isA ? rA : rB;
      const targetAng = isA ? angA : angB;
      mountCompassRuler(host, {
        width: 320,
        height: 210,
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
          cy: 186,
          r,
          centerId: isA ? 'A' : 'B',
          startDeg: isA ? -12 : -168,
          arcColor: isA ? (isMidFirst ? '#2C6AA0' : '#C88D2A') : (isMidFirst ? '#C88D2A' : '#2C6AA0'),
          showGuideCircle: false,
          showRotateHint: true,
          hideOnComplete: false,
          isCompleted: () => false
        },
        state: local.s6CR,
        onReset: () => {
          local.s6Phase = 0;
          local.s6FirstSide = '';
          local.s6CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          if (hasArcCoveringAngles(local.s6CR, cx, 186, r, [targetAng], { angleTol: 9 })) {
            audio.pop();
            local.s6CR = createEmptyCRState('compass');
            local.s6Phase = isA ? 3 : 4;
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
            <svg class="cr-svg" viewBox="0 0 320 210" role="img" aria-label="三边不等机器人三角支架作图">
              ${staticSvg}
              ${savedArcs}
              ${doneTri}
              <g id="s6-anim">
                ${p === 0 ? buildRealisticCompassInnerSVG(22, 34, 54, 34, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 32, width: 320, height: 210 }) : ''}
              </g>
              ${p === 0 && !locked ? `<g id="s6-tap-long" style="cursor:pointer;">${svgRedPulseTarget(122, 34)}</g>` : ''}
              ${p === 1 && !locked ? `
                <g data-s6pick="mid" style="cursor:pointer;">
                  <rect x="108" y="46" width="76" height="24" rx="12" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8" class="b2-pill-breathe"/>
                  <text x="146" y="62" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1D4ED8">选「中」</text>
                </g>
                <g data-s6pick="short" style="cursor:pointer;">
                  <rect x="88" y="72" width="76" height="24" rx="12" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8" class="b2-pill-breathe"/>
                  <text x="126" y="88" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1D4ED8">选「短」</text>
                </g>
              ` : ''}
              ${p === 4 && !locked ? `<g id="s6-tap-c" style="cursor:pointer;">${svgRedPulseTarget(cxTarget, cyTarget)}</g>` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s6-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s6-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;

      host.querySelector('#s6-tap-long')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 0) return;
        audio.tap();
        const layer = host.querySelector('#s6-anim');
        animateCompassGlide(animState, layer, { cx: 22, cy: 34, r: 32, ang: 0 }, { cx: 22, cy: 34, r: 100, ang: 0 }, { width: 320, height: 210, duration: 250 }, () => {
          animateCompassGlide(animState, layer, { cx: 22, cy: 34, r: 100, ang: 0 }, { cx: 110, cy: 186, r: 100, ang: 0 }, { width: 320, height: 210, duration: 360 }, () => {
            audio.pop();
            local.s6Phase = 1;
            render();
          });
        });
      });

      host.querySelectorAll('[data-s6pick]').forEach((el) => {
        el.addEventListener('click', () => {
          if (locked || local.s6Phase !== 1) return;
          audio.tap();
          const side = el.dataset.s6pick;
          local.s6FirstSide = side;
          const rStart = side === 'mid' ? 80 : 60;
          const yStart = side === 'mid' ? 59 : 84;
          const layer = host.querySelector('#s6-anim');
          animateCompassGlide(animState, layer, { cx: 22, cy: yStart, r: rStart, ang: 0 }, { cx: 110, cy: 186, r: rStart, ang: -12 }, { width: 320, height: 210, duration: 360 }, () => {
            audio.pop();
            local.s6CR = createEmptyCRState('compass');
            local.s6Phase = 2;
            render();
          });
        });
      });

      host.querySelector('#s6-tap-c')?.addEventListener('click', () => {
        if (locked || local.s6Phase !== 4) return;
        audio.pop();
        local.s6Phase = 5;
        render();
      });

      host.querySelector('#s6-undo')?.addEventListener('click', () => {
        if (locked || local.s6Phase === 0) return;
        audio.tap();
        local.s6CR = createEmptyCRState('compass');
        local.s6Phase = Math.max(0, local.s6Phase - 1);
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
    const ready = local.s6Phase >= 5;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示截底边 AB，再分别用中、短两段画弧并点交点 C 连边',
      onCheck: () => {
        recordResult(6, true);
        audio.correct();
        local.feedback = { ok: true, head: '✦ 三角支架设计图验证通过！', msg: '三条边都符合给定样条，同一组边长在底边上方作出左右镜像图形同样大。' };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 7: 做练习 3/3 奥林匹斯嵌套三角徽章 (320×205)
     Outer A(70,180) B(250,180) C(160, 24.12), Inner DE: D(115,180) E(205,180) len=90, F(160, 102.06)
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p = local.s7Phase;
    const cY = 180 - 90 * SQRT3; // 24.12
    const fY = 180 - 45 * SQRT3; // 102.06

    const staticSvg = `
      <polygon points="70,180 250,180 160,${cY.toFixed(1)}"
        fill="${p >= 4 ? 'rgba(200,141,42,0.09)' : 'rgba(100,116,139,0.04)'}"
        stroke="${p >= 4 ? '#C88D2A' : '#64748B'}" stroke-width="${p >= 4 ? 2.4 : 2}" stroke-linejoin="round"/>
      <circle cx="70" cy="180" r="3.4" fill="#64748B" stroke="#FFF" stroke-width="1.2"/>
      <text x="58" y="188" font-size="11.5" font-weight="800" fill="#475569">A</text>
      <circle cx="250" cy="180" r="3.4" fill="#64748B" stroke="#FFF" stroke-width="1.2"/>
      <text x="256" y="188" font-size="11.5" font-weight="800" fill="#475569">B</text>
      <circle cx="160" cy="${cY.toFixed(1)}" r="3.4" fill="#64748B" stroke="#FFF" stroke-width="1.2"/>
      <text x="160" y="${(cY - 8).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">C</text>

      <line x1="115" y1="180" x2="205" y2="180" stroke="${p >= 4 ? '#237A4B' : '#C88D2A'}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="115" cy="180" r="4" fill="${p >= 4 ? '#237A4B' : '#C88D2A'}" stroke="#FFF" stroke-width="1.4"/>
      <text x="115" y="196" text-anchor="middle" font-size="12" font-weight="800" fill="#9A6B19">D</text>
      <circle cx="205" cy="180" r="4" fill="${p >= 4 ? '#237A4B' : '#C88D2A'}" stroke="#FFF" stroke-width="1.4"/>
      <text x="205" y="196" text-anchor="middle" font-size="12" font-weight="800" fill="#9A6B19">E</text>
    `;

    const savedArcs = `
      ${p >= 2 ? `<path d="${svgArc(115, 180, 90, -82, -22)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
      ${p >= 3 ? `<path d="${svgArc(205, 180, 90, -158, -98)}" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
    `;

    const doneInner = p >= 4 ? `
      <polygon points="115,180 205,180 160,${fY.toFixed(1)}" fill="rgba(35,122,75,0.16)" stroke="#237A4B" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="160" cy="${fY.toFixed(1)}" r="4.4" fill="#237A4B" stroke="#FFF" stroke-width="1.5"/>
      <text x="160" y="${(fY - 9).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#237A4B">F</text>
    ` : '';

    let topTip = '';
    let canvasTip = '';
    if (p === 0) topTip = renderFloatTip('第一步', '点红点 E，用圆规量出 DE 长度', { arrowPct: 64 });
    else if (p === 1) canvasTip = renderCanvasTip('第二步', '拖蓝色笔尖，从 D 向三角形内画弧', { xPct: 52, yPct: 14, arrowPct: 52 });
    else if (p === 2) canvasTip = renderCanvasTip('第三步', '再从 E 向内画弧，找内部交点', { xPct: 50, yPct: 14, arrowPct: 48 });
    else if (p === 3) canvasTip = renderCanvasTip('第四步', '点内部红点交点 F，连成嵌套徽章', { xPct: 50, yPct: 18, arrowPct: 50 });

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在大等边三角形内，以线段 DE 为底边再作一个小等边三角形，保留圆弧痕迹。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '把 DE 的长度作为圆规开口，分别以 D、E 为针尖向大三角形内部画弧，交点就是第三个顶点 F。') : ''}
      </div>
    `;

    const host = mainEl.querySelector('#cr-host');
    if (p === 1 || p === 2) {
      const isD = p === 1;
      const cx = isD ? 115 : 205;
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
          cy: 180,
          r: 90,
          centerId: isD ? 'D' : 'E',
          startDeg: isD ? -22 : -158,
          arcColor: '#C88D2A',
          showGuideCircle: false,
          showRotateHint: true,
          hideOnComplete: false,
          isCompleted: () => false
        },
        state: local.s7CR,
        onReset: () => {
          local.s7Phase = 0;
          local.s7CR = createEmptyCRState('compass');
          local.feedback = null;
          render();
        },
        onStateChange: () => {
          const targetAng = isD ? -60 : -120;
          if (hasArcCoveringAngles(local.s7CR, cx, 180, 90, [targetAng], { angleTol: 9 })) {
            audio.pop();
            local.s7CR = createEmptyCRState('compass');
            local.s7Phase = isD ? 2 : 3;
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
            <svg class="cr-svg" viewBox="0 0 320 205" role="img" aria-label="奥林匹斯嵌套等边三角形徽章">
              ${staticSvg}
              ${savedArcs}
              ${doneInner}
              <g id="s7-anim">
                ${p === 0 ? buildRealisticCompassInnerSVG(115, 180, 150, 180, { showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 35, width: 320, height: 205 }) : ''}
              </g>
              ${p === 0 && !locked ? `<g id="s7-tap-e" style="cursor:pointer;">${svgRedPulseTarget(205, 180)}</g>` : ''}
              ${p === 3 && !locked ? `<g id="s7-tap-f" style="cursor:pointer;">${svgRedPulseTarget(160, fY)}</g>` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s7-undo" type="button" ${p === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s7-reset" type="button" ${p === 0 || locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('#s7-tap-e')?.addEventListener('click', () => {
        if (locked || local.s7Phase !== 0) return;
        audio.tap();
        const layer = host.querySelector('#s7-anim');
        animateCompassGlide(animState, layer, { cx: 115, cy: 180, r: 35, ang: 0 }, { cx: 115, cy: 180, r: 90, ang: 0 }, { width: 320, height: 205, duration: 300 }, () => {
          audio.pop();
          local.s7CR = createEmptyCRState('compass');
          local.s7Phase = 1;
          render();
        });
      });
      host.querySelector('#s7-tap-f')?.addEventListener('click', () => {
        if (locked || local.s7Phase !== 3) return;
        audio.pop();
        local.s7Phase = 4;
        render();
      });
      host.querySelector('#s7-undo')?.addEventListener('click', () => {
        if (locked || local.s7Phase === 0) return;
        audio.tap();
        local.s7CR = createEmptyCRState('compass');
        local.s7Phase = Math.max(0, local.s7Phase - 1);
        render();
      });
      host.querySelector('#s7-reset')?.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s7CR = createEmptyCRState('compass');
        local.s7Phase = 0;
        render();
      });
    }

    bindHint(mainEl, 7);
    const ready = local.s7Phase >= 4;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请按提示量出 DE 长度、画双弧并点内部交点 F 连成小等边三角形',
      onCheck: () => {
        recordResult(7, true);
        audio.correct();
        local.feedback = { ok: true, head: '✦ 奥林匹斯嵌套三角徽章完成！', msg: '你用同一种尺规作图方法，在大等边三角形里作出了一个小等边三角形。简单的几何规则可以不断组合成新的图案。' };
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
