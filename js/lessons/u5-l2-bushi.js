// 第四单元 第2课：捕食范围（星象几何殿 · 乌拉尼亚守护，t05-l2）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 3 (8 mandatory screens)

import { audio } from '../audio.js?v=159';
import { createLessonSession } from '../lesson-session.js?v=159';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasFullCircle,
  hasArcCoveringAngles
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
  '★ 知识点 1：<span class="kp-text-gold">用圆规判断可达范围与边界</span>',
  '★ 知识点 2：<span class="kp-text-gold">用同一开口比较不同方向的距离</span>',
  '★ 知识点 3：<span class="kp-text-gold">画完整圆确定工作范围</span>',
  '★ 知识点 4：<span class="kp-text-gold">用圆规比较倾斜线段长短</span>',
  '★ 理知识：<span class="kp-text-gold">长度保持与范围边界</span>',
  '★ 做练习 · 视觉错觉与尺规验证（<span class="kp-text-gold">横竖对比</span>）',
  '★ 做练习 · 机器人领料站（<span class="kp-text-gold">可达范围</span>）',
  '★ 做练习 · 两段距离的比较（<span class="kp-text-gold">同起点排序</span>）'
];

export function mountUnit5Lesson2Bushi(container, { state, onBack, onComplete, previewVictory = false }) {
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

    // S0: 变色龙
    s0CR: createEmptyCRState('compass'),
    s0Picks: [],

    // S1: 最近蚊子
    s1Est: '',
    s1CR: createEmptyCRState('compass'),
    s1Pick: '',

    // S2: 机械臂
    s2CR: createEmptyCRState('compass'),
    s2Picks: [],

    // S3: 连接线比较
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',

    // S4: 理知识 (正确, 正确, 错误)
    s4Picks: ['', '', ''],

    // S5: T字错觉
    s5Est: '',
    s5CR: createEmptyCRState('compass'),
    s5Pick: '',

    // S6: 领料站
    s6CR: createEmptyCRState('compass'),
    s6Picks: [],

    // S7: 三条射线排序 (AC, BC, AB)
    s7CR: createEmptyCRState('compass'),
    s7Order: []
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l2',
    templeId: 't05',
    lessonTitle: '捕食范围',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '变色龙能捉到谁', '哪只蚊子最近', '机械臂工作范围', '哪条连接线更长',
      '理知识：长度与范围', '眼睛会被骗到吗', '机器人领料站', '两段距离的比较'
    ],
    local,
    onRender: () => render(),
    onLeave: () => { stopAnimState(animState); onBack(); },
    onVictory: () => finishLesson()
  });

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
    openNotesDialog('捕食范围', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">圆规如何判断范围与长短？</div>
        <div>• 固定圆规开口后，无论平移还是转动，两脚之间的距离始终不变。</div>
        <div>• 以中心为针尖、最大距离为开口画圆弧：<strong>圆内和圆上（边界）</strong>的目标都在范围内，<strong>圆外</strong>的目标超出范围。</div>
        <div>• 比较不同方向的线段，可以把各段复制到同一起点的射线上再比终点。</div>
      </div>
    `);
  }

  function finishLesson() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't05',
      lessonId: 't05-l2',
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

  function toggleMulti(arr, val) {
    const idx = arr.indexOf(val);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(val);
  }

  // Step 0: 变色龙能捉到谁 (320x220, AB=(22,25)-(92,25) r=70, O=(96,133), m1=(138,77), m2=(146,153), m3=(181,133))
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">把图中的变色龙看作 O 点。它身体不动，舌头最长能伸到线段 AB 的长度。用圆规判断它能捉到哪几只蚊子（距离恰好等于舌头长度时也能捉到）。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">能捉到：（选出所有能捉到的蚊子）</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['1', '2', '3'].map((id) => {
              const sel = local.s0Picks.includes(id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = (id === '1' || id === '2') ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s0="${id}" type="button" ${locked ? 'disabled' : ''}>蚊子 ${id}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '先把舌头的最长距离保存在圆规开口中，针尖放在 O 点，看看蚊子落在弧的哪一侧。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 220,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticSegments: [{ id: 'AB', x1: 22, y1: 25, x2: 92, y2: 25, label: '舌头最长距离', labelX: 145, labelY: 29, selectableEdge: true }],
      extraSvgBefore: `
        <g opacity="0.22" pointer-events="none">
          <ellipse cx="70" cy="142" rx="22" ry="12" fill="#3B8C5E"/>
          <circle cx="90" cy="134" r="9" fill="#3B8C5E"/>
          <path d="M48 144 Q34 156 42 164" fill="none" stroke="#3B8C5E" stroke-width="4" stroke-linecap="round"/>
        </g>
      `,
      points: [
        { id: 'A', x: 22, y: 25, label: 'A', labelDy: -9 },
        { id: 'B', x: 92, y: 25, label: 'B', labelDy: -9 },
        { id: 'O', x: 96, y: 133, label: 'O', labelDx: -12, labelDy: 15, fill: '#2E7D57' },
        { id: 'm1', x: 138, y: 77, label: '1', labelDy: -10, fill: '#B44332' },
        { id: 'm2', x: 146, y: 153, label: '2', labelDy: 16, fill: '#B44332' },
        { id: 'm3', x: 181, y: 133, label: '3', labelDx: 12, labelDy: -8, fill: '#B44332' }
      ],
      state: local.s0CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s0]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        toggleMulti(local.s0Picks, b.dataset.s0);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 0);

    const hasArc = (local.s0CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc && local.s0Picks.length > 0,
      missingMsg: !hasArc ? '请先取 AB 长度，以 O 为针尖画弧覆盖三只蚊子方向' : '请选择能捉到的蚊子',
      onCheck: () => {
        const arcOk = hasArcCoveringAngles(local.s0CR, 96, 133, 70, [-53.13, 0, 21.8], { angleTol: 7 });
        const pickOk = local.s0Picks.length === 2 && local.s0Picks.includes('1') && local.s0Picks.includes('2');
        const ok = arcOk && pickOk;
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 捕食范围判断精准！', msg: '1号刚好够得着，2号更近，3号太远。固定开口的圆弧让我们看到了变色龙的捕食范围。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !arcOk ? '请用圆规以 O 为针尖、AB 为开口画弧覆盖三只蚊子方向' : '再看看蚊子落在弧的哪一侧', msg: '检查圆规的开口和针尖位置；落在边界上的蚊子也算能捕到。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s0Picks = local.s0Picks.filter((x) => x !== '3'); local.feedback = null; render(); }
    });
  }

  // Step 1: 哪只蚊子离得最近 (320x210, O=(95,110), 1=(143,74) d=60, 2=(160,110) d=65, 3=(143,174) d=80)
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">另一只变色龙停在 O 点。先估计哪只蚊子离它最近，再用圆规比较并验证你的判断。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="b1-match-row" style="padding:7px 10px;">
          <span style="font-size:12.5px;font-weight:800;color:#475569;">先估计：</span>
          <div class="b1-pill-group">
            ${['1号', '2号', '3号'].map((v) => `
              <button class="b1-pill ${local.s1Est === v ? 'is-sel' : ''}" data-s1e="${v}" type="button" style="min-height:32px;font-size:12px;" ${locked ? 'disabled' : ''}>${v}</button>
            `).join('')}
          </div>
        </div>
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">验证后，距离 O 最近的是：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['1号', '2号', '3号'].map((v) => {
              let cls = local.s1Pick === v ? 'is-sel' : '';
              if (checked && local.s1Pick === v) cls = v === '1号' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s1p="${v}" type="button" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '用同一个圆规开口比较不同方向的距离，不能只看谁更靠上、靠左。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 210,
      tools: ['compass', 'ruler'],
      rulerMode: 'segment',
      locked,
      showIntersectionTargets: false,
      points: [
        { id: 'O', x: 95, y: 110, label: 'O', labelDx: -12, labelDy: 4, fill: '#2E7D57' },
        { id: 'm1', x: 143, y: 74, label: '1号', labelDy: -10, fill: '#B44332' },
        { id: 'm2', x: 160, y: 110, label: '2号', labelDx: 16, labelDy: 4, fill: '#B44332' },
        { id: 'm3', x: 143, y: 174, label: '3号', labelDy: 16, fill: '#B44332' }
      ],
      state: local.s1CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s1e]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s1Est = b.dataset.s1e; render(); });
    });
    mainEl.querySelectorAll('[data-s1p]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s1Pick = b.dataset.s1p; local.feedback = null; render(); });
    });
    bindHint(mainEl, 1);

    const hasVerify = (local.s1CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s1Est && hasVerify && local.s1Pick),
      missingMsg: !local.s1Est ? '请先选择你的估计' : (!hasVerify ? '请用圆规以 O 为针尖画弧比较不同蚊子的距离' : '请选择验证结果'),
      onCheck: () => {
        // Valid comparison: arc at O with r=60 covering 2 & 3 (0° and 53.1°), OR multiple arcs at O comparing pairs
        const arc1Covers = hasArcCoveringAngles(local.s1CR, 95, 110, 60, [0, 53.13], { angleTol: 9 });
        const oArcs = (local.s1CR.arcs || []).filter((a) => Math.hypot(a.cx - 95, a.cy - 110) <= 3.5);
        const arcOk = arc1Covers || (oArcs.length >= 1 && (hasArcCoveringAngles(local.s1CR, 95, 110, 65, [-36.87, 53.13], { angleTol: 10 }) || oArcs.length >= 2));
        const ok = arcOk && local.s1Pick === '1号';
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 验证成功！1号最近！', msg: '1号距离最短。圆规的开口可以转动，方向改变不影响长度。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !arcOk ? '请用圆规把弧转到另外两只蚊子的方向对比一下' : '再核对哪只蚊子离 O 最近', msg: '比较的是从 O 到蚊子的整段直线距离，判断哪一段最短。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 2: 智能机械臂的工作范围 (320x220, AB=(24,25)-(89,25) r=65, O=(170,125), 甲=(131,73), 乙=(210,109), 丙=(246,125), 丁=(170,200))
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const parts = [
      { id: '甲', x: 131, y: 73, dx: -12, dy: -8, ok: true },
      { id: '乙', x: 210, y: 109, dx: 12, dy: -8, ok: true },
      { id: '丙', x: 246, y: 125, dx: 12, dy: 4, ok: false },
      { id: '丁', x: 170, y: 200, dx: 12, dy: 4, ok: false }
    ];
    const armExtra = locked
      ? `<g pointer-events="none">
          <line x1="170" y1="125" x2="131" y2="73" stroke="#237A4B" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
          <line x1="170" y1="125" x2="210" y2="109" stroke="#237A4B" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
        </g>`
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">一台固定在 O 点的教学机械臂模型，末端最远可以到达线段 AB 的长度，范围内没有障碍。用圆规画出它的工作范围，选出能够够到的零件。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">选出所有能够够到的零件：</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;">
            ${parts.map((p) => {
              const sel = local.s2Picks.includes(p.id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = p.ok ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s2="${p.id}" type="button" ${locked ? 'disabled' : ''}>${p.id}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '机械臂可以向任意方向转动。把最长距离作为圆规开口。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 220,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticSegments: [{ id: 'AB', x1: 24, y1: 25, x2: 89, y2: 25, label: '最远伸展距离', labelX: 146, labelY: 29, selectableEdge: true }],
      extraSvgAfter: armExtra,
      points: [
        { id: 'A', x: 24, y: 25, label: 'A', labelDy: -9 },
        { id: 'B', x: 89, y: 25, label: 'B', labelDy: -9 },
        { id: 'O', x: 170, y: 125, label: 'O', labelDx: -12, labelDy: 14, fill: '#173257' },
        ...parts.map((p) => ({
          id: p.id, x: p.x, y: p.y, label: p.id, labelDx: p.dx, labelDy: p.dy,
          fill: local.s2Picks.includes(p.id) ? '#1E4E8C' : '#64748B'
        }))
      ],
      state: local.s2CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s2]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        toggleMulti(local.s2Picks, b.dataset.s2);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 2);

    const hasArc = (local.s2CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc && local.s2Picks.length > 0,
      missingMsg: !hasArc ? '请先以 O 为圆心、AB 为开口画出完整工作范围圆' : '请选出能够到的零件',
      onCheck: () => {
        const circleOk = hasFullCircle(local.s2CR, 170, 125, 65, { minCoverageDeg: 350 });
        const pickOk = local.s2Picks.length === 2 && local.s2Picks.includes('甲') && local.s2Picks.includes('乙');
        const ok = circleOk && pickOk;
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 机械臂工作范围确认成功！', msg: '甲在边界上，乙在范围内。丙和丁超出最大距离。实际设备还会有角度、障碍等限制，本题只研究给定模型中的距离。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !circleOk ? '请以 O 为针尖、AB 为开口画一个完整的圆' : '再检查圆内和边界上的零件', msg: '圆弧是范围的边界，圆内和边界上的目标都符合本题条件。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s2Picks = local.s2Picks.filter((x) => x === '甲' || x === '乙'); local.feedback = null; render(); }
    });
  }

  // Step 3: 哪条连接线更长 (320x175, A=(75,130), B=(195,130), C=(123,66), AB=120, AC=80, BC=96.33)
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">三处校园通信设备 A、B、C 的位置如图，图上同样长的线段代表同样远的直线距离。用圆规比较三条连接线，找出最长的一条。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${['AB', 'AC', 'BC'].map((v) => {
            let cls = local.s3Pick === v ? 'selected' : '';
            if (checked && local.s3Pick === v) cls = v === 'AB' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:46px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '圆规可以把一条边的长度带到另一条边旁边比较，转动圆规不会改变开口。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 175,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticSegments: [
        { id: 'AB', x1: 75, y1: 130, x2: 195, y2: 130, selectableEdge: true },
        { id: 'AC', x1: 75, y1: 130, x2: 123, y2: 66, selectableEdge: true },
        { id: 'BC', x1: 195, y1: 130, x2: 123, y2: 66, selectableEdge: true }
      ],
      points: [
        { id: 'A', x: 75, y: 130, label: 'A', labelDx: -12, labelDy: 10 },
        { id: 'B', x: 195, y: 130, label: 'B', labelDx: 12, labelDy: 10 },
        { id: 'C', x: 123, y: 66, label: 'C', labelDy: -10 }
      ],
      state: local.s3CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s3Pick = b.dataset.s3; local.feedback = null; render(); });
    });
    bindHint(mainEl, 3);

    const compared = (local.s3CR.arcs || []).length > 0 || (local.s3CR.comparisons || []).length >= 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: compared && Boolean(local.s3Pick),
      missingMsg: !compared ? '请先用圆规取边长并移到另一条边端点比较' : '请选择最长的连接线',
      onCheck: () => {
        const ok = compared && local.s3Pick === 'AB';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 比较准确！AB 最长！', msg: 'AB 最长。即使线段方向不一样，也可以通过圆规比较长度。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再把圆规开口带到另一条边比比看', msg: '别只看线段倾斜的方向或横向投影，把圆规开口与另一条边对准再试。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 4: 理知识｜长度与范围 (正确, 正确, 错误)
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { text: '1. 固定圆规开口，移动或转动圆规，两脚之间的距离不变。', ans: '正确' },
      { text: '2. 圆规除了画圆和圆弧，还能比较不同方向的线段长度。', ans: '正确' },
      { text: '3. 目标在最远可达距离形成的圆外，也一定能够到达。', ans: '错误' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">判断下面的说法是否正确。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${rows.map((r, i) => {
          const cur = local.s4Picks[i];
          const rowCls = checked ? (cur === r.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}">
              <div class="b1-match-text">${r.text}</div>
              <div class="b1-pill-group">
                ${['正确', '错误'].map((v) => {
                  let pCls = cur === v ? 'is-sel' : '';
                  if (checked && cur === v) pCls = v === r.ans ? 'is-ok' : 'is-err';
                  return `<button class="b1-pill ${pCls}" data-s4="${i}:${v}" type="button" ${locked ? 'disabled' : ''}>${v}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '圆规的开口是保留下来的长度；比较从中心到目标的距离和开口大小。') : ''}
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
    bindHint(mainEl, 4);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s4Picks.every(Boolean),
      missingMsg: '请完成全部 3 条判断',
      onCheck: () => {
        const ok = rows.every((r, i) => local.s4Picks[i] === r.ans);
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 规律完全掌握！', msg: '圆规能保留长度，也能把距离画成圆弧。距离小于或等于给定的最大距离，才属于本题所说的可达范围。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的那一条', msg: '检查是“开口变了”，还是“位置、方向变了”；再区分范围以内、边界和以外。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 5: 做练习 1/3 眼睛会不会被图形骗到 (320x180, 3 T-groups)
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下图每组各有一条横线和一条竖线。先估计哪组的两条线一样长，再用圆规验证。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="b1-match-row" style="padding:7px 10px;">
          <span style="font-size:12.5px;font-weight:800;color:#475569;">先估计：</span>
          <div class="b1-pill-group">
            ${['第1组', '第2组', '第3组'].map((v) => `
              <button class="b1-pill ${local.s5Est === v ? 'is-sel' : ''}" data-s5e="${v}" type="button" style="min-height:32px;font-size:12px;" ${locked ? 'disabled' : ''}>${v}</button>
            `).join('')}
          </div>
        </div>
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">用圆规验证后，一样长的是：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['第1组', '第2组', '第3组'].map((v) => {
              let cls = local.s5Pick === v ? 'is-sel' : '';
              if (checked && local.s5Pick === v) cls = v === '第2组' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s5p="${v}" type="button" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '用同样的圆规开口分别对准横线、竖线的两个端点。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 180,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticSegments: [
        { id: 'h1', x1: 24, y1: 109, x2: 84, y2: 109, selectableEdge: true },
        { id: 'v1', x1: 54, y1: 43, x2: 54, y2: 109, selectableEdge: true },
        { id: 'h2', x1: 124, y1: 109, x2: 184, y2: 109, selectableEdge: true },
        { id: 'v2', x1: 154, y1: 49, x2: 154, y2: 109, selectableEdge: true },
        { id: 'h3', x1: 224, y1: 109, x2: 284, y2: 109, selectableEdge: true },
        { id: 'v3', x1: 254, y1: 57, x2: 254, y2: 109, selectableEdge: true }
      ],
      extraSvgAfter: `
        <text x="54" y="140" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">第1组</text>
        <text x="154" y="140" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">第2组</text>
        <text x="254" y="140" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">第3组</text>
      `,
      points: [
        { id: 'g1l', x: 24, y: 109, r: 3.6 }, { id: 'g1r', x: 84, y: 109, r: 3.6 }, { id: 'g1m', x: 54, y: 109, r: 4, fill: '#2C6AA0' }, { id: 'g1t', x: 54, y: 43, r: 3.6 },
        { id: 'g2l', x: 124, y: 109, r: 3.6 }, { id: 'g2r', x: 184, y: 109, r: 3.6 }, { id: 'g2m', x: 154, y: 109, r: 4, fill: '#2C6AA0' }, { id: 'g2t', x: 154, y: 49, r: 3.6 },
        { id: 'g3l', x: 224, y: 109, r: 3.6 }, { id: 'g3r', x: 284, y: 109, r: 3.6 }, { id: 'g3m', x: 254, y: 109, r: 4, fill: '#2C6AA0' }, { id: 'g3t', x: 254, y: 57, r: 3.6 }
      ],
      state: local.s5CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s5e]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s5Est = b.dataset.s5e; render(); });
    });
    mainEl.querySelectorAll('[data-s5p]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s5Pick = b.dataset.s5p; local.feedback = null; render(); });
    });
    bindHint(mainEl, 5);

    // Check student actually compared group 2 and at least one other group
    const touchedGroups = new Set();
    const recordGroup = (x) => {
      if (x < 104) touchedGroups.add(1);
      else if (x < 204) touchedGroups.add(2);
      else touchedGroups.add(3);
    };
    (local.s5CR.arcs || []).forEach((a) => recordGroup(a.cx));
    (local.s5CR.comparisons || []).forEach((c) => recordGroup(c.cx));
    const verifiedTwo = touchedGroups.has(2) && touchedGroups.size >= 2;

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s5Est && local.s5Pick && verifiedTwo),
      missingMsg: !local.s5Est ? '请先点选你的估计' : (!verifiedTwo ? '请用圆规至少验证第2组和另一组再检查' : '请选择验证结果'),
      onCheck: () => {
        const ok = verifiedTwo && local.s5Pick === '第2组';
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 没被眼睛骗到！第2组一样长！', msg: '第2组的方向不同，但长度相等。视觉估计不一定可靠，作图能够验证。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再拿圆规对准竖线端点看看', msg: '不要单凭看起来的高矮或宽窄，看看同一个圆规开口是否恰好对准两个端点。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 6: 做练习 2/3 机器人领料站 (320x210, PQ=(20,20)-(100,20) r=80, S=(160,112), 1=(112,48), 2=(210,152), 3=(254,112), 4=(160,192))
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">图中的送货小车以 S 点为起点，在空旷平面上沿直线行驶。一次充电最远能到达线段 PQ 的长度。请用圆规画出可到达范围，选出所有一次充电能到达的领料点。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">选出所有一次充电能到达的领料点：</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;">
            ${['1', '2', '3', '4'].map((id) => {
              const sel = local.s6Picks.includes(id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = (id !== '3') ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s6="${id}" type="button" ${locked ? 'disabled' : ''}>${id}号</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '只比较 S 到各点的直线距离；恰好用完电也算到达。不考虑返回和障碍。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 210,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticSegments: [{ id: 'PQ', x1: 20, y1: 20, x2: 100, y2: 20, label: '一次充电最远距离', labelX: 168, labelY: 24, selectableEdge: true }],
      points: [
        { id: 'P', x: 20, y: 20, label: 'P', labelDy: -8 },
        { id: 'Q', x: 100, y: 20, label: 'Q', labelDy: -8 },
        { id: 'S', x: 160, y: 112, label: 'S', labelDx: -12, labelDy: 4, fill: '#173257' },
        { id: 'p1', x: 112, y: 48, label: '1', labelDx: -10, labelDy: -6, fill: '#2C6AA0' },
        { id: 'p2', x: 210, y: 152, label: '2', labelDx: 11, labelDy: 10, fill: '#2C6AA0' },
        { id: 'p3', x: 254, y: 112, label: '3', labelDx: 12, labelDy: 4, fill: '#2C6AA0' },
        { id: 'p4', x: 160, y: 192, label: '4', labelDx: 12, labelDy: 4, fill: '#2C6AA0' }
      ],
      state: local.s6CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s6]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        toggleMulti(local.s6Picks, b.dataset.s6);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 6);

    const hasArc = (local.s6CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc && local.s6Picks.length > 0,
      missingMsg: !hasArc ? '请先以 S 为圆心、PQ 为开口画出完整范围圆' : '请选出能到达的领料点',
      onCheck: () => {
        const circleOk = hasFullCircle(local.s6CR, 160, 112, 80, { minCoverageDeg: 350 });
        const pickOk = local.s6Picks.length === 3 && ['1', '2', '4'].every((x) => local.s6Picks.includes(x));
        const ok = circleOk && pickOk;
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 领料点全部找准！', msg: '1和4在边界上，2在范围内，3在范围外。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !circleOk ? '请以 S 为圆心、PQ 为开口画完整的圆' : '再检查边界上的领料点', msg: '别漏掉距离恰好等于最远距离的位置。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s6Picks = local.s6Picks.filter((x) => x !== '3'); local.feedback = null; render(); }
    });
  }

  // Step 7: 做练习 3/3 两段距离的比较 (320x255, A=(70,92), B=(175,92), C=(118,28), AB=105, AC=80, BC=85.70)
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const edges = ['AB', 'AC', 'BC'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在同一比例的景区示意图上，A、B、C 是三个观景点。用圆规依次将三段直线距离 AB、AC、BC 复制到下方三条同起点的水平射线上，再按从短到长的顺序排列。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">按从短到长排列（点击边名填入，点已填项可撤回）：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${[0, 1, 2].map((slot) => {
              const val = local.s7Order[slot] || '';
              const expected = ['AC', 'BC', 'AB'][slot];
              let cls = val ? 'is-sel' : '';
              if (checked && val) cls = val === expected ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s7-slot="${slot}" type="button" ${locked || !val ? 'disabled' : ''}>${slot + 1}. ${val || '___'}</button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;justify-content:center;">
            ${edges.map((e) => {
              const used = local.s7Order.includes(e);
              return `<button class="b1-pill" data-s7-add="${e}" type="button" style="${used ? 'opacity:0.35;' : ''}" ${locked || used ? 'disabled' : ''}>${e}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '三条射线的起点已经对齐；每次都保留一条原线段的长度，再比较三个终点的位置。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 255,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [
        { id: 'AB', x1: 70, y1: 92, x2: 175, y2: 92, selectableEdge: true, color: '#2C6AA0' },
        { id: 'AC', x1: 70, y1: 92, x2: 118, y2: 28, selectableEdge: true, color: '#2E7D57' },
        { id: 'BC', x1: 175, y1: 92, x2: 118, y2: 28, selectableEdge: true, color: '#C88D2A' }
      ],
      baselines: [
        { id: 'rAB', x1: 28, y1: 142, x2: 290, y2: 142, label: 'AB', labelX: 12, labelY: 146, startId: 'sAB' },
        { id: 'rAC', x1: 28, y1: 184, x2: 290, y2: 184, label: 'AC', labelX: 12, labelY: 188, startId: 'sAC' },
        { id: 'rBC', x1: 28, y1: 226, x2: 290, y2: 226, label: 'BC', labelX: 12, labelY: 230, startId: 'sBC' }
      ],
      points: [
        { id: 'A', x: 70, y: 92, label: 'A', labelDx: -12, labelDy: 8 },
        { id: 'B', x: 175, y: 92, label: 'B', labelDx: 12, labelDy: 8 },
        { id: 'C', x: 118, y: 28, label: 'C', labelDy: -10 }
      ],
      state: local.s7CR,
      onStateChange: () => { local.feedback = null; render(); }
    });

    mainEl.querySelectorAll('[data-s7-add]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        if (local.s7Order.length < 3 && !local.s7Order.includes(b.dataset.s7Add)) {
          local.s7Order.push(b.dataset.s7Add);
          local.feedback = null;
          render();
        }
      });
    });
    mainEl.querySelectorAll('[data-s7-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s7Order.splice(Number(b.dataset.s7Slot), 1);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 7);

    // Check each baseline has matching transferred length (AB=105, AC=80, BC=85.70)
    const hasMatch = (bId, targetLen) =>
      (local.s7CR.markedPoints || []).some((p) => p.baselineId === bId && Math.abs((p.x - 28) - targetLen) <= 3);
    const allCut = (local.s7CR.markedPoints || []).length >= 3;

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: allCut && local.s7Order.length === 3,
      missingMsg: !allCut ? '请先将 AB、AC、BC 分别截取到下方三条射线上' : '请完成从短到长的排序',
      onCheck: () => {
        const cutsOk = hasMatch('rAB', 105) && hasMatch('rAC', 80) && hasMatch('rBC', Math.hypot(57, 64));
        const ordOk = local.s7Order.join(',') === 'AC,BC,AB';
        const ok = cutsOk && ordOk;
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 转移比较完全正确！', msg: '同起点时，终点越远，线段越长。你已经会把不同方向的长度转移到同一方向来比较。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !cutsOk ? '再核对三条射线是否分别复制了对应源边' : '再从共同起点比较三个终点的远近', msg: '核对每条射线是不是复制了对应的源边，然后从共同起点比较终点。' };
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
        badgeKey: 'ring',
        kickerText: '第四单元第 02 课通关 · 《捕食范围》勋章已点亮',
        studentName: state.studentName,
        subText: '《捕食范围》学例题 · 理知识 · 做练习 8 关全通！',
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
      lessonSub: '第2课 · 捕食范围',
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
