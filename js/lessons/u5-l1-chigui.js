// 第四单元 第1课：了解尺规作图（星象几何殿 · 乌拉尼亚守护，t05-l1）
// Redesigned per final curriculum plan:
// 认识真实的尺规 → 亲手画直线、圆弧和圆 → 改变圆规开口观察变化 → 理解尺规作图规律 → 独立创作几何图案

import { audio } from '../audio.js?v=159';
import { createLessonSession } from '../lesson-session.js?v=159';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasFullCircle,
  countFullCircles,
  hasArcCoveringSpan,
  hasLineThrough,
  intervalCoverage
} from '../compass-ruler.js?v=159';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=159';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识无刻度直尺与圆规</span>',
  '★ 知识点 2：<span class="kp-text-gold">用无刻度直尺画直线</span>',
  '★ 知识点 3：<span class="kp-text-gold">用圆规画圆弧和圆</span>',
  '★ 知识点 4：<span class="kp-text-gold">探索圆规开口与圆的大小</span>',
  '★ 理知识：<span class="kp-text-gold">理解尺规作图规律</span>',
  '★ 做练习 · 两个圆（<span class="kp-text-gold">开口不变、移动圆心</span>）',
  '★ 做练习 · 补全圆形（<span class="kp-text-gold">固定针与开口不变</span>）',
  '★ 做练习 · 我的尺规图案（<span class="kp-text-gold">自由创作</span>）'
];

// Step 0 textbook-style tool anatomy diagram: Unmarked Straightedge + School Drafting Compass
function renderToolAnatomySVG() {
  return `
    <div class="cr-anatomy-card">
      <div class="cr-anatomy-panel">
        <svg viewBox="0 0 132 108" width="100%" height="auto" role="img" aria-label="无刻度直尺示意图">
          <g transform="rotate(-24 66 56)">
            <rect x="14" y="42" width="104" height="24" rx="4" fill="rgba(182,211,236,0.52)" stroke="#5B8BB8" stroke-width="1.6"/>
            <line x1="18" y1="48" x2="114" y2="48" stroke="rgba(255,255,255,0.82)" stroke-width="1.5" stroke-linecap="round"/>
          </g>
          <text x="66" y="100" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1D3557">无刻度直尺</text>
        </svg>
      </div>
      <div class="cr-anatomy-divider"></div>
      <div class="cr-anatomy-panel cr-anatomy-compass">
        <svg viewBox="0 0 176 108" width="100%" height="auto" role="img" aria-label="圆规结构示意图：手柄、脚、固定针、笔尖">
          <!-- Handle (手柄) -->
          <rect x="85.2" y="8" width="5.6" height="14" rx="2.6" fill="#1F2937" stroke="#0F172A" stroke-width="0.6"/>
          <line x1="86.3" y1="11.5" x2="89.7" y2="11.5" stroke="#64748B" stroke-width="0.8"/>
          <line x1="86.3" y1="14.5" x2="89.7" y2="14.5" stroke="#64748B" stroke-width="0.8"/>
          <!-- Circular Hinge -->
          <circle cx="88" cy="26" r="6" fill="#232D3F" stroke="#0F172A" stroke-width="0.8"/>
          <circle cx="88" cy="26" r="2.2" fill="#CBD5E1"/>

          <!-- Left Drawing Leg (蓝色绘图脚 + 铅笔笔尖, matches textbook layout) -->
          <polygon points="84.5,29 90.2,31.5 76.2,68 71.2,65.5" fill="#2D74C4" stroke="#1A4D8F" stroke-width="0.7" stroke-linejoin="round"/>
          <circle cx="73.6" cy="66.5" r="3.2" fill="#232F42" stroke="#94A3B8" stroke-width="0.6"/>
          <!-- Pencil shaft + wood cone + graphite tip -->
          <polygon points="75.5,68.2 71.6,66.4 66.8,79.5 70.5,81" fill="#5B9AE8" stroke="#1E4B8A" stroke-width="0.5"/>
          <polygon points="70.5,81 66.8,79.5 64.6,86.2 66.4,86.9" fill="#EAC78E" stroke="#B68B4C" stroke-width="0.45"/>
          <polygon points="66.4,86.9 64.6,86.2 63.6,89.4" fill="#1E293B"/>

          <!-- Right Fixed Leg (金属脚 + 固定针) -->
          <polygon points="86.2,31.2 91.5,29.2 106.4,73.8 102.6,75" fill="#3E4B5E" stroke="#1E293B" stroke-width="0.7" stroke-linejoin="round"/>
          <polygon points="105.6,74 103.3,74.8 108.4,89.6" fill="#94A3B8" stroke="#334155" stroke-width="0.55"/>

          <!-- Textbook-style Callout Labels: 脚、手柄、笔尖、固定针 -->
          <!-- 脚 (top-left) -->
          <line x1="76" y1="44" x2="46" y2="38" stroke="#64748B" stroke-width="1" stroke-dasharray="2 1.8"/>
          <rect x="20" y="29" width="26" height="17" rx="5" fill="#FFFDF8" stroke="#D8C9AA" stroke-width="1"/>
          <text x="33" y="41" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E293B">脚</text>

          <!-- 手柄 (top-right) -->
          <line x1="93" y1="15" x2="122" y2="15" stroke="#64748B" stroke-width="1" stroke-dasharray="2 1.8"/>
          <rect x="122" y="6.5" width="34" height="17" rx="5" fill="#FFFDF8" stroke="#D8C9AA" stroke-width="1"/>
          <text x="139" y="18.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E293B">手柄</text>

          <!-- 笔尖 (bottom-left) -->
          <line x1="62" y1="86" x2="42" y2="82" stroke="#2D74C4" stroke-width="1" stroke-dasharray="2 1.8"/>
          <rect x="8" y="73" width="34" height="17" rx="5" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1"/>
          <text x="25" y="85" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">笔尖</text>

          <!-- 固定针 (bottom-right) -->
          <line x1="110" y1="85" x2="128" y2="80" stroke="#9A6212" stroke-width="1" stroke-dasharray="2 1.8"/>
          <rect x="128" y="71" width="42" height="17" rx="5" fill="#FFF7E6" stroke="#E4C17A" stroke-width="1"/>
          <text x="149" y="83" text-anchor="middle" font-size="10.5" font-weight="800" fill="#8A550B">固定针</text>

          <text x="88" y="102" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1D3557">圆规</text>
        </svg>
      </div>
    </div>
  `;
}

// Step 7 collapsible inspiration gallery (3 clean geometric patterns: stick figure, inscribed diamond, concentric crosshair)
function renderCreativeIdeasSVG() {
  return `
    <div class="cr-ideas-grid">
      <div class="cr-idea-card">
        <svg viewBox="0 0 90 90" width="100%" height="auto" aria-label="参考图案：小人">
          <circle cx="45" cy="23" r="13" fill="none" stroke="#B68A35" stroke-width="2.4"/>
          <line x1="45" y1="36" x2="45" y2="62" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="45" y1="43" x2="25" y2="51" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="45" y1="43" x2="65" y2="51" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="45" y1="62" x2="31" y2="81" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="45" y1="62" x2="59" y2="81" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="cr-idea-card">
        <svg viewBox="0 0 90 90" width="100%" height="auto" aria-label="参考图案：圆内菱形">
          <circle cx="45" cy="45" r="32" fill="none" stroke="#B68A35" stroke-width="2.4"/>
          <polygon points="45,13 77,45 45,77 13,45" fill="none" stroke="#2C5E8A" stroke-width="2.4" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="cr-idea-card">
        <svg viewBox="0 0 90 90" width="100%" height="auto" aria-label="参考图案：同心圆十字">
          <circle cx="45" cy="45" r="32" fill="none" stroke="#B68A35" stroke-width="2.4"/>
          <circle cx="45" cy="45" r="19" fill="none" stroke="#B68A35" stroke-width="2.4"/>
          <line x1="45" y1="13" x2="45" y2="77" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="13" y1="45" x2="77" y2="45" stroke="#2C5E8A" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
    <div style="font-size:11.5px;color:#5D6D82;margin-top:6px;">仅供参考，你完全可以按自己的想法自由创作！</div>
  `;
}

export function mountUnit5Lesson1Chigui(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = {
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    feedback: null,
    hintsOpen: {},

    // Step 0: 认识尺规 (3 judgments: 无刻度直尺 / 圆规 / 固定针)
    s0Picks: ['', '', ''],
    // Step 1: 用直尺画直线
    s1CR: createEmptyCRState('ruler'),
    // Step 2: 用圆规画一个圆
    s2CR: createEmptyCRState('compass'),
    // Step 3: 圆规开口的秘密（实验 + 选择）
    s3CR: createEmptyCRState('compass'),
    s3Widened: false,
    s3Pick: '',
    // Step 4: 理知识（3 道对错判断）
    s4Picks: ['', '', ''],
    // Step 5: 做练习 1/3 两个圆（移针尖画第二圆 + 判断）
    s5CR: createEmptyCRState('compass'),
    s5Moved: false,
    s5Pick: '',
    // Step 6: 做练习 2/3 补全圆形
    s6CR: createEmptyCRState('compass'),
    // Step 7: 做练习 3/3 我的尺规图案（自由创作）
    s7CR: createEmptyCRState('compass'),
    s7IdeasOpen: false
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l1',
    templeId: 't05',
    lessonTitle: '了解尺规作图',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '认识尺规', '用直尺画直线', '用圆规画圆', '圆规开口的秘密',
      '理知识：尺规规律', '两个圆', '补全圆形', '我的尺规图案'
    ],
    local,
    onRender: () => render(),
    onLeave: () => { stopAnimState(animState); onBack(); },
    onVictory: () => finishLesson()
  });

  // Defensive restore compatibility with older saved drafts
  if (!Array.isArray(local.s0Picks) || local.s0Picks.length < 3) {
    local.s0Picks = [local.s0Picks?.[0] || '', local.s0Picks?.[1] || '', ''];
  }
  if (!Array.isArray(local.s4Picks) || local.s4Picks.length < 3) {
    local.s4Picks = ['', '', ''];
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
    openNotesDialog('了解尺规作图', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">尺规作图的两件工具</div>
        <div>• <strong>无刻度直尺</strong>：没有刻度，不能直接读出长度，经过两点可以画一条确定的直线。</div>
        <div>• <strong>圆规</strong>：由<strong>手柄、脚、固定针、笔尖</strong>组成。固定针不动、开口不变，笔尖转一周就是一个圆。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">固定针与开口的规律</div>
        <div>• 固定针决定<strong>圆的位置</strong>；两脚开口决定<strong>圆的大小</strong>。</div>
        <div>• 开口越大，画出的圆越大；开口不变，只移动固定针，画出的圆一样大。</div>
      </div>
    `);
  }

  function finishLesson() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't05',
      lessonId: 't05-l1',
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
  // Step 0: 学例题 第1题 · 认识尺规
  // =========================================================================
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { text: '（1）画一条直线', opts: ['无刻度直尺', '圆规'], ans: '无刻度直尺' },
      { text: '（2）画一个圆', opts: ['无刻度直尺', '圆规'], ans: '圆规' },
      { text: '（3）使用圆规画圆时，哪一端保持不动？', opts: ['固定针', '笔尖'], ans: '固定针' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">认识无刻度直尺和圆规，完成下面的判断。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderToolAnatomySVG()}
        ${rows.map((r, i) => {
          const cur = local.s0Picks[i];
          const rowCls = checked ? (cur === r.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}" style="flex-direction:column;align-items:stretch;gap:7px;">
              <div class="b1-match-text">${r.text}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                ${r.opts.map((opt) => {
                  let pCls = '';
                  if (checked && cur === opt) pCls = opt === r.ans ? 'is-ok' : 'is-err';
                  else if (cur === opt) pCls = 'is-sel';
                  return `<button class="b1-pill ${pCls}" data-s0="${i}:${opt}" type="button" ${locked ? 'disabled' : ''}>${opt}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    mainEl.querySelectorAll('[data-s0]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const [i, v] = b.dataset.s0.split(':');
        local.s0Picks[Number(i)] = v;
        local.feedback = null;
        render();
      });
    });
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s0Picks.every(Boolean),
      missingMsg: '请先完成全部 3 项选择',
      onCheck: () => {
        const ok = rows.every((r, i) => local.s0Picks[i] === r.ans);
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 工具认识得非常清楚！',
            msg: '无刻度直尺用来画直线；圆规画圆时固定针保持不动，笔尖绕它转动。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再对照上面的工具图看一看',
            msg: '直边用来画直线；圆规有固定针和笔尖，想一想哪一端扎在纸上不动。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 1: 学例题 第2题 · 用直尺画直线
  // =========================================================================
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const hasDrawn = (local.s1CR.segments || []).length > 0;
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用无刻度直尺，画一条经过 A、B 两点的直线。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '依次点击 A、B 两点，无刻度直尺会自动对准它们并沿直边画线。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 165,
      tools: ['ruler'],
      rulerMode: 'infinite',
      showStraightedgeBar: true,
      locked,
      showIntersectionTargets: false,
      statusTextOverride: hasDrawn
        ? '直线已沿无刻度直尺画好，点击下方「检查」吧！'
        : (local.s1CR.rulerFirst ? '已选第一点，再点击另一个点沿直尺画直线' : '依次点击 A、B 两点，无刻度直尺会自动对准画线'),
      points: [
        { id: 'A', x: 74, y: 112, label: 'A', labelDy: -12, pulse: !hasDrawn && !local.s1CR.rulerFirst },
        { id: 'B', x: 244, y: 50, label: 'B', labelDy: -12, pulse: !hasDrawn && local.s1CR.rulerFirst === 'A' }
      ],
      state: local.s1CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 1);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasDrawn,
      missingMsg: '请先依次点击 A、B 两点，沿无刻度直尺画出直线',
      onCheck: () => {
        const ok = hasLineThrough(local.s1CR, 74, 112, 244, 50, 3.2);
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 直线画得又直又准！',
            msg: '经过两个不同的点，可以画出一条确定的直线。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再检查一下直线位置',
            msg: '直线需要同时经过 A、B 两点，点「重画」再试一次。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 2: 学例题 第3题 · 用圆规画一个圆（圆规预置就位，画完淡出）
  // =========================================================================
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const matchingArcs = (local.s2CR.arcs || []).filter(
      (a) => Math.hypot(a.cx - 160, a.cy - 116) <= 3.2 && Math.abs(a.r - 58) <= 2.5
    );
    const cov = intervalCoverage(matchingArcs.flatMap((a) => a.intervals || []));
    const circleDone = cov >= 350;
    const arcMilestone = cov >= 50 && !circleDone;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">拖动圆规的笔尖，绕固定针画一圈。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${arcMilestone && !locked ? `<div style="text-align:center;font-size:12.5px;font-weight:800;color:#237A4B;background:#EFFAF3;border:1px solid #B7E4C7;border-radius:10px;padding:6px 10px;">✦ 已经画出一段圆弧，继续转动画成完整的圆！</div>` : ''}
        ${circleDone && !locked ? `<div style="text-align:center;font-size:12.5px;font-weight:800;color:#237A4B;background:#EFFAF3;border:1px solid #B7E4C7;border-radius:10px;padding:6px 10px;">✦ 完整的圆画好了，点击下方「检查」吧！</div>` : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 222,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      presetCompass: {
        cx: 160,
        cy: 116,
        r: 58,
        startDeg: 20,
        centerId: 'O',
        lockCenter: true,
        showGuideCircle: true,
        showRotateHint: true,
        labelParts: true,
        hideOnComplete: true,
        arcColor: '#C88D2A'
      },
      points: [
        { id: 'O', x: 160, y: 116, label: 'O', labelDx: -10, labelDy: -8 }
      ],
      state: local.s2CR,
      onStateChange: () => { local.feedback = null; render(); }
    });

    const hasArc = (local.s2CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc,
      missingMsg: '请按住蓝色笔尖，绕固定针画出一个完整的圆',
      onCheck: () => {
        const ok = hasFullCircle(local.s2CR, 160, 116, 58, { minCoverageDeg: 350 });
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 完整的圆画成啦！',
            msg: '固定针的位置不变，圆规的开口不变，笔尖旋转一周就画出了一个圆。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '还差一点就闭合啦',
            msg: '已经画出的圆弧保留着呢，继续拖动笔尖转完一整圈吧。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 3: 学例题 第4题 · 圆规开口的秘密（先画第1个圆 → 点「增大开口」→ 画第2个圆 → 选结论）
  // =========================================================================
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const CX = 160;
    const CY = 114;
    const R1 = 34;
    const R2 = 64;
    const circle1Done = hasFullCircle(local.s3CR, CX, CY, R1, { minCoverageDeg: 345 });
    const circle2Done = hasFullCircle(local.s3CR, CX, CY, R2, { minCoverageDeg: 345 });
    const activeR = local.s3Widened ? R2 : R1;

    let expStatus = '第 1 步：拖动蓝色笔尖，先画第一个圆';
    if (circle1Done && !local.s3Widened) expStatus = '第一个圆画好啦！点击下方「增大开口」试试看';
    else if (local.s3Widened && !circle2Done) expStatus = '第 2 步：固定针不动，拖动笔尖再画第二个圆';
    else if (circle1Done && circle2Done) expStatus = '两个圆都画完啦！对比看看，选择下面的结论吧';

    const opts = ['变大', '变小', '不变'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">圆规的固定针位置不变，如果把两脚张得更开一些，画出的圆会有什么变化？</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>

        ${!locked ? `
          <div style="display:flex;justify-content:center;gap:8px;">
            ${!local.s3Widened ? `
              <button class="cr-exp-btn ${circle1Done ? 'is-ready b1-breath-btn' : ''}" id="btn-s3-widen" type="button" ${circle1Done ? '' : 'disabled'}>
                ↔ 增大开口
              </button>
            ` : `
              <button class="cr-exp-btn is-reset" id="btn-s3-reset-exp" type="button">
                ↺ 重新做一次实验
              </button>
            `}
          </div>
        ` : ''}

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">我的发现：两脚张得更开，画出的圆会——</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${opts.map((o) => {
              let cls = '';
              if (checked && local.s3Pick === o) cls = o === '变大' ? 'correct' : 'wrong';
              else if (local.s3Pick === o) cls = 'selected';
              return `<button class="duo-seg-btn ${cls}" data-s3="${o}" type="button" style="min-height:44px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${o}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 208,
      tools: ['compass'],
      hideToolbar: false,
      hideStepBtns: true,
      locked,
      showIntersectionTargets: false,
      statusTextOverride: expStatus,
      presetCompass: {
        cx: CX,
        cy: CY,
        r: activeR,
        startDeg: 14,
        centerId: 'O',
        lockCenter: true,
        showGuideCircle: true,
        showRotateHint: (!circle1Done) || (local.s3Widened && !circle2Done),
        showRadiusDash: true,
        labelParts: false,
        hideOnComplete: true,
        arcColor: local.s3Widened ? '#2D74C4' : '#C88D2A',
        isCompleted: () => (local.s3Widened ? circle2Done : circle1Done)
      },
      points: [
        { id: 'O', x: CX, y: CY, label: 'O', labelDx: -10, labelDy: -7 }
      ],
      state: local.s3CR,
      onStateChange: () => {
        // If user tapped 重画 in toolbar, reset experiment cleanly
        if ((local.s3CR.arcs || []).length === 0) {
          local.s3Widened = false;
        }
        local.feedback = null;
        render();
      }
    });

    mainEl.querySelector('#btn-s3-widen')?.addEventListener('click', () => {
      audio.tap();
      local.s3Widened = true;
      local.s3CR.radius = R2;
      local.s3CR.pencilDeg = 14;
      local.feedback = null;
      render();
    });

    mainEl.querySelector('#btn-s3-reset-exp')?.addEventListener('click', () => {
      audio.tap();
      local.s3CR = createEmptyCRState('compass');
      local.s3Widened = false;
      local.feedback = null;
      render();
    });

    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s3Pick = b.dataset.s3;
        local.feedback = null;
        render();
      });
    });

    const expReady = circle1Done && circle2Done;
    let missingMsg = '请先拖动笔尖画出第一个圆';
    if (circle1Done && !local.s3Widened) missingMsg = '请点击「增大开口」，再画第二个圆观察变化';
    else if (local.s3Widened && !circle2Done) missingMsg = '请拖动笔尖画出第二个圆，对比两个圆的大小';
    else if (expReady && !local.s3Pick) missingMsg = '请根据你的实验发现，选择变大、变小或不变';

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: expReady && Boolean(local.s3Pick),
      missingMsg,
      onCheck: () => {
        const ok = local.s3Pick === '变大';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 实验发现非常准确！',
            msg: '固定针位置不变时，圆规两脚张得越开，画出的圆就越大。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再对比画布上的两个圆',
            msg: '金色的是原来的圆，蓝色的是增大开口后画的圆，看看哪一个更大。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 4: 理知识 · 尺规作图规律（3 道对错判断）
  // =========================================================================
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const qs = [
      { stem: '1. 无刻度直尺可以画直线，但不能直接读出长度。', ans: '正确' },
      { stem: '2. 用圆规画圆时，固定针应保持不动。', ans: '正确' },
      { stem: '3. 画同一个圆的过程中，可以随意改变圆规的开口。', ans: '错误' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">选择正确的说法。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${qs.map((q, i) => {
          const cur = local.s4Picks[i];
          const rowCls = checked ? (cur === q.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}" style="flex-direction:column;align-items:stretch;gap:8px;">
              <div class="b1-match-text">${q.stem}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                ${['正确', '错误'].map((opt) => {
                  let pCls = '';
                  if (checked && cur === opt) pCls = opt === q.ans ? 'is-ok' : 'is-err';
                  else if (cur === opt) pCls = 'is-sel';
                  return `<button class="b1-pill ${pCls}" data-s4="${i}:${opt}" type="button" ${locked ? 'disabled' : ''}>${opt}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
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
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s4Picks.every(Boolean),
      missingMsg: '请完成全部 3 题判断',
      onCheck: () => {
        const ok = qs.every((q, i) => local.s4Picks[i] === q.ans);
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 尺规规律全部掌握！',
            msg: '无刻度直尺用来画直线、不能直接读数；画同一个圆时，固定针和圆规开口都要保持不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再检查标红的那一条',
            msg: '回想刚才画圆的实验：如果中途改变圆规开口，还能画成一个标准圆吗？'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 5: 做练习 1/3 · 两个圆（保持开口不变，移动固定针再画一个圆，判断是否一样大）
  // =========================================================================
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const O1 = { x: 92, y: 112 };
    const O2 = { x: 228, y: 112 };
    const R = 44;
    const circle2Done = hasFullCircle(local.s5CR, O2.x, O2.y, R, { minCoverageDeg: 345 });
    const opts = ['一样大', '第一个更大', '第二个更大'];

    let statusTxt = '第 1 步：点击「移到 O₂」把固定针换到新位置（开口保持不变）';
    if (local.s5Moved && !circle2Done) statusTxt = '第 2 步：开口不变，拖动蓝色笔尖绕 O₂ 画第二个圆';
    else if (circle2Done) statusTxt = '两个圆都画好啦！比较它们的大小并选择答案';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">保持圆规开口不变，改变固定针的位置，再画一个圆，判断两个圆是否一样大。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>

        ${!locked && !local.s5Moved ? `
          <div style="display:flex;justify-content:center;">
            <button class="cr-exp-btn is-ready b1-breath-btn" id="btn-s5-move" type="button">
              → 保持开口不变，把固定针移到 O₂
            </button>
          </div>
        ` : ''}

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">画出的两个圆大小会怎样？</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${opts.map((o) => {
              let cls = '';
              if (checked && local.s5Pick === o) cls = o === '一样大' ? 'correct' : 'wrong';
              else if (local.s5Pick === o) cls = 'selected';
              return `<button class="duo-seg-btn ${cls}" data-s5="${o}" type="button" style="min-height:44px;font-size:14px;" ${locked ? 'disabled' : ''}>${o}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const activeCenter = local.s5Moved ? O2 : O1;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 196,
      tools: ['compass'],
      hideStepBtns: true,
      locked,
      showIntersectionTargets: false,
      statusTextOverride: statusTxt,
      staticArcs: [
        { cx: O1.x, cy: O1.y, r: R, startDeg: 0, endDeg: 360, color: '#C88D2A', width: 2.3 }
      ],
      extraSvgBefore: `
        <line x1="${O1.x}" y1="${O1.y}" x2="${O1.x + R}" y2="${O1.y}" stroke="rgba(200,141,42,0.5)" stroke-width="1.3" stroke-dasharray="3 2.5"/>
        ${!local.s5Moved ? `<path d="M ${O1.x + 16} ${O1.y - 44} Q 160 ${O1.y - 68} ${O2.x - 14} ${O2.y - 16}" fill="none" stroke="#2D74C4" stroke-width="1.4" stroke-dasharray="3.5 3" opacity="0.72"/>` : ''}
      `,
      presetCompass: {
        cx: activeCenter.x,
        cy: activeCenter.y,
        r: R,
        startDeg: 18,
        centerId: local.s5Moved ? 'O2' : 'O1',
        lockCenter: true,
        showGuideCircle: local.s5Moved,
        showRotateHint: local.s5Moved && !circle2Done,
        showRadiusDash: true,
        labelParts: false,
        hideOnComplete: true,
        arcColor: '#2D74C4',
        isCompleted: () => (!local.s5Moved ? false : circle2Done)
      },
      points: [
        { id: 'O1', x: O1.x, y: O1.y, label: 'O₁', labelDx: -12, labelDy: -7 },
        { id: 'O2', x: O2.x, y: O2.y, label: 'O₂', labelDx: 12, labelDy: -7, pulse: !local.s5Moved }
      ],
      state: local.s5CR,
      onStateChange: () => {
        if ((local.s5CR.arcs || []).length === 0 && !circle2Done) {
          // keep moved state unless user explicitly resets
        }
        local.feedback = null;
        render();
      }
    });

    // Also allow clicking O2 directly on canvas to move the compass needle!
    if (!locked && !local.s5Moved) {
      mainEl.querySelector('[data-cr-pt="O2"]')?.addEventListener('click', () => {
        audio.tap();
        local.s5Moved = true;
        local.s5CR.centerPt = { id: 'O2', x: O2.x, y: O2.y };
        local.s5CR.pencilDeg = 18;
        local.feedback = null;
        render();
      });
    }

    mainEl.querySelector('#btn-s5-move')?.addEventListener('click', () => {
      audio.tap();
      local.s5Moved = true;
      local.s5CR.centerPt = { id: 'O2', x: O2.x, y: O2.y };
      local.s5CR.pencilDeg = 18;
      local.feedback = null;
      render();
    });

    mainEl.querySelectorAll('[data-s5]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s5Pick = b.dataset.s5;
        local.feedback = null;
        render();
      });
    });

    let missingMsg = '请先将固定针移到 O₂，再画第二个圆';
    if (local.s5Moved && !circle2Done) missingMsg = '请拖动笔尖绕 O₂ 画出第二个圆';
    else if (circle2Done && !local.s5Pick) missingMsg = '请选择两个圆的大小关系';

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: circle2Done && Boolean(local.s5Pick),
      missingMsg,
      onCheck: () => {
        const ok = local.s5Pick === '一样大';
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 判断准确！',
            msg: '只改变固定针的位置、不改变圆规开口，画出的两个圆一样大。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再比一比两个圆的开口',
            msg: '圆规两脚张开的程度没有变，想一想什么决定圆的大小。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 6: 做练习 2/3 · 补全圆形（根据已有圆弧和圆心，用圆规补画剩余部分）
  // =========================================================================
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const CX = 160;
    const CY = 112;
    const R = 52;
    const done = hasArcCoveringSpan(local.s6CR, CX, CY, R, 180, 360, 174);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">根据已有的圆弧和圆心，用圆规补画剩余部分。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${done && !locked ? `<div style="text-align:center;font-size:12.5px;font-weight:800;color:#237A4B;background:#EFFAF3;border:1px solid #B7E4C7;border-radius:10px;padding:6px 10px;">✦ 圆形已经补全啦，点击下方「检查」吧！</div>` : ''}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '固定针保持在圆心 O，开口和原来的圆弧一致，拖动笔尖补画上半圆。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 208,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      statusTextOverride: done
        ? '圆弧已完整接上，圆规自动收起！'
        : '固定针在圆心 O，拖动蓝色笔尖补画上半部分圆弧',
      staticArcs: [
        { cx: CX, cy: CY, r: R, startDeg: 0, endDeg: 180, color: '#1D3557', width: 2.5 }
      ],
      presetCompass: {
        cx: CX,
        cy: CY,
        r: R,
        startDeg: 0,
        centerId: 'O',
        lockCenter: true,
        showGuideCircle: false,
        showRotateHint: false,
        labelParts: true,
        hideOnComplete: true,
        arcColor: '#C88D2A',
        isCompleted: () => done
      },
      points: [
        { id: 'O', x: CX, y: CY, label: 'O', labelDx: -10, labelDy: -8 }
      ],
      state: local.s6CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 6);

    const hasArc = (local.s6CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc,
      missingMsg: '请拖动圆规笔尖，补全缺失的上半段圆弧',
      onCheck: () => {
        const ok = hasArcCoveringSpan(local.s6CR, CX, CY, R, 180, 360, 174);
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 圆弧完美接上了！',
            msg: '固定针在圆心 O、开口保持不变，补画的弧就和原圆弧属于同一个圆。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '还有一小段没有补完哦',
            msg: '继续拖动笔尖，把上半部分的缺口完整接上。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 7: 做练习 3/3 · 我的尺规图案（自由创作：至少 1 个圆 + 2 条线段）
  // =========================================================================
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const circleCnt = countFullCircles(local.s7CR, { minCoverageDeg: 325 });
    const segCnt = (local.s7CR.segments || []).length;
    const okCircle = circleCnt >= 1;
    const okSeg = segCnt >= 2;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">自己设计一个图案，至少使用圆规画 1 个圆、使用无刻度直尺画 2 条线段。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="cr-goal-bar">
          <span class="cr-goal-chip ${okCircle ? 'is-done' : ''}">${okCircle ? '✓' : '○'} 圆规画圆：${circleCnt} / 1</span>
          <span class="cr-goal-chip ${okSeg ? 'is-done' : ''}">${okSeg ? '✓' : '○'} 直尺画线段：${segCnt} / 2</span>
        </div>

        <div id="cr-host"></div>

        ${!locked ? `
          <div class="cr-ideas-wrap">
            <button class="cr-ideas-toggle" id="btn-s7-ideas" type="button">
              💡 ${local.s7IdeasOpen ? '收起参考图案' : '需要灵感？看看参考图案'}
            </button>
            ${local.s7IdeasOpen ? `<div class="cr-ideas-body">${renderCreativeIdeasSVG()}</div>` : ''}
          </div>
        ` : ''}
      </div>
    `;

    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 215,
      tools: ['compass', 'ruler'],
      rulerMode: 'segment',
      freeCanvas: true,
      hideStepBtns: true,
      showStraightedgeBar: true,
      locked,
      showIntersectionTargets: false,
      state: local.s7CR,
      onStateChange: () => { local.feedback = null; render(); }
    });

    mainEl.querySelector('#btn-s7-ideas')?.addEventListener('click', () => {
      audio.tap();
      local.s7IdeasOpen = !local.s7IdeasOpen;
      render();
    });

    const hasAnything = (local.s7CR.arcs || []).length > 0 || segCnt > 0;
    let missingMsg = '发挥想象，用圆规画至少 1 个圆、直尺画至少 2 条线段';
    if (hasAnything && !okCircle) missingMsg = '还需要用圆规画至少 1 个完整的圆哦';
    else if (hasAnything && !okSeg) missingMsg = `还需要用无刻度直尺再画 ${2 - segCnt} 条线段`;

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasAnything,
      missingMsg,
      onCheck: () => {
        const ok = okCircle && okSeg;
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 你的尺规作品完成了！',
            msg: '你已经能自由配合圆规和无刻度直尺创作几何图案，太棒了！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '还差一点就达标啦',
            msg: !okCircle
              ? '请切换「圆规」，拖动蓝色笔尖画至少 1 个完整的圆。'
              : `请切换「无刻度直尺」，在画布上点两点再画 ${2 - segCnt} 条线段。`
          };
        }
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
        badgeKey: 'drafting_compass',
        kickerText: '第四单元第 01 课通关 · 《了解尺规作图》勋章已点亮',
        studentName: state.studentName,
        subText: '《了解尺规作图》学例题 · 理知识 · 做练习 8 关全通！',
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
      lessonSub: '第1课 · 了解尺规作图',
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
