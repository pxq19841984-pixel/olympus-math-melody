// 第四单元 第3课：画等长线段（星象几何殿 · 乌拉尼亚守护，t05-l3）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 4 (8 mandatory screens)

import { audio } from '../audio.js?v=150';
import { createLessonSession } from '../lesson-session.js?v=150';
import { keypad } from '../keypad.js?v=150';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasArcCoveringAngles,
  hasLineThrough,
  hasMarkedPoint
} from '../compass-ruler.js?v=150';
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
} from '../lesson-kit.js?v=150';

const TOTAL_STEPS = 8;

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
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    feedback: null,
    activeBlankKey: null,
    hintsOpen: {},

    s0CR: createEmptyCRState('ruler'),
    s1CR: createEmptyCRState('compass'),
    s1Picks: [],
    s2CR: createEmptyCRState('compass'),
    s2CountAns: '',
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',
    s4Order: [],
    s5CR: createEmptyCRState('compass'),
    s6CR: createEmptyCRState('compass'),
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

  // Step 0: 复制一条线段 (320x205, AB=(38,35)-(126,35) len=88, C=(58,135), T=(270,135), D=(146,135))
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用尺规画一条与 AB 等长的线段 CD。先经过 C 点画一条水平直线，再在 C 的右侧找到 D 点。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '用圆规两脚保存 AB 的长度，不改变开口，把针尖放在 C 上；D 在圆弧与直线的交点处。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 205,
      tools: ['ruler', 'compass'],
      rulerMode: 'infinite',
      locked,
      staticSegments: [{ id: 'AB', x1: 38, y1: 35, x2: 126, y2: 35, selectableEdge: true }],
      points: [
        { id: 'A', x: 38, y: 35, label: 'A', labelDy: -9 },
        { id: 'B', x: 126, y: 35, label: 'B', labelDy: -9 },
        { id: 'C', x: 58, y: 135, label: 'C', labelDy: 16 },
        { id: 'T', x: 270, y: 135, label: '水平方向点', labelDy: 16, fill: '#94A3B8', r: 3.4, labelColor: '#64748B' }
      ],
      extraSvgAfter: hasMarkedPoint(local.s0CR, 146, 135, 4)
        ? '<line x1="58" y1="135" x2="146" y2="135" stroke="#237A4B" stroke-width="3.6" stroke-linecap="round"/><text x="146" y="123" text-anchor="middle" font-size="11.5" font-weight="900" fill="#237A4B">D</text>'
        : '',
      state: local.s0CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 0);

    const ready = (local.s0CR.segments || []).length > 0 && (local.s0CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请先用直尺过 C 与方向点画水平直线，再用圆规画弧并点选右侧交点 D',
      onCheck: () => {
        const lineOk = hasLineThrough(local.s0CR, 58, 135, 270, 135, 3.5);
        const arcOk = hasArcCoveringAngles(local.s0CR, 58, 135, 88, [0], { angleTol: 8 });
        const dOk = hasMarkedPoint(local.s0CR, 146, 135, 4.2);
        const ok = lineOk && arcOk && dOk;
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 成功复制等长线段 CD！', msg: '线段 CD 与 AB 等长。无刻度直尺负责确定方向，圆规负责准确转移长度。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !lineOk ? '请先画出经过 C 的水平直线' : (!dOk ? '请点选右侧圆弧与直线的交点生成 D' : '检查圆规开口是否等于 AB'), msg: '检查开口是否等于 AB，D 是不是在 C 的右侧弧线交点上。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 1: 圆心到圆上各点 (320x180, O=(155,90), r=60, P=(215,90), Q=(119,42), R=(155,150), T=(185,105))
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">图中 O 是圆心，P、Q、R、T 为标出的四个点。哪些线段和 OP 等长？选出所有符合的线段，可以用圆规验证。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${['OQ', 'OR', 'OT'].map((v) => {
            const sel = local.s1Picks.includes(v);
            let cls = sel ? 'is-sel' : '';
            if (checked && sel) cls = (v !== 'OT') ? 'is-ok' : 'is-err';
            return `<button class="b1-pill ${cls}" data-s1="${v}" type="button" style="min-height:44px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '圆规画圆时，针尖固定在圆心，笔尖到针尖的距离始终不变。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 180,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticArcs: [{ cx: 155, cy: 90, r: 60, startDeg: 0, endDeg: 360, color: '#94A3B8', width: 1.6, dashed: '4 3' }],
      staticSegments: [
        { id: 'OP', x1: 155, y1: 90, x2: 215, y2: 90, color: '#C88D2A', width: 2.5, selectableEdge: true },
        { id: 'OQ', x1: 155, y1: 90, x2: 119, y2: 42, color: '#2C6AA0', width: 2 },
        { id: 'OR', x1: 155, y1: 90, x2: 155, y2: 150, color: '#2C6AA0', width: 2 },
        { id: 'OT', x1: 155, y1: 90, x2: 185, y2: 105, color: '#2C6AA0', width: 2 }
      ],
      points: [
        { id: 'O', x: 155, y: 90, label: 'O', labelDx: -12, labelDy: 4 },
        { id: 'P', x: 215, y: 90, label: 'P', labelDx: 12, labelDy: 4 },
        { id: 'Q', x: 119, y: 42, label: 'Q', labelDx: -10, labelDy: -8 },
        { id: 'R', x: 155, y: 150, label: 'R', labelDy: 16 },
        { id: 'T', x: 185, y: 105, label: 'T', labelDx: 10, labelDy: 11 }
      ],
      state: local.s1CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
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
          local.feedback = { ok: true, head: '✦ 找得非常准确！', msg: 'OP、OQ、OR 都是从圆心到圆上各点的线段，长度相等。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看看哪些点落在圆上', msg: '圆上的点与圆内的点到圆心的距离是否一样？' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s1Picks = local.s1Picks.filter((x) => x !== 'OT'); local.feedback = null; render(); }
    });
  }

  // Step 2: 沿街种树 (320x145, y=88, x=25..281, existing x=25,73,121 step=48; targets 169,217,265; ans=3)
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">公园小路上的三棵树已经种好，相邻两棵树的间隔相同。请沿小路向右继续标出树的位置，直到路端之前再也放不下一棵树。树可以恰好种在路端。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div class="duo-method-card" style="flex-direction:row;align-items:center;justify-content:center;gap:8px;">
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">还能种</span>
          ${blankBtnHtml('s2c', local.s2CountAns, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s2CountAns.trim() === '3', isNext: !local.s2CountAns && (local.s2CR.markedPoints || []).length >= 3, minW: 52 })}
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">棵</span>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '每一次都沿用原来的间隔，把针尖放在上一棵树的位置。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 145,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      baselines: [{
        id: 'road', x1: 25, y1: 88, x2: 281, y2: 88, maxDist: 256, endTick: true, noArrow: true,
        isTreeRoad: true, outOfBoundsMsg: '这次落点超出了路端，不能种在这里',
        label: '路端', labelX: 274, labelY: 112, labelColor: '#B94133', startId: 't1'
      }],
      staticSegments: [
        { id: 'gap1', x1: 25, y1: 88, x2: 73, y2: 88, selectableEdge: true, color: '#3B9B64', width: 2.5 },
        { id: 'gap2', x1: 73, y1: 88, x2: 121, y2: 88, selectableEdge: true, color: '#3B9B64', width: 2.5 }
      ],
      points: [
        { id: 't1', x: 25, y: 88, tree: true, baselineId: 'road' },
        { id: 't2', x: 73, y: 88, tree: true, baselineId: 'road' },
        { id: 't3', x: 121, y: 88, tree: true, baselineId: 'road', label: '第3棵', labelDy: 16 }
      ],
      state: local.s2CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 2);

    const isReady = () => (local.s2CR.markedPoints || []).length > 0 && Boolean(local.s2CountAns.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ptsOk = hasMarkedPoint(local.s2CR, 169, 88, 3.5)
        && hasMarkedPoint(local.s2CR, 217, 88, 3.5)
        && hasMarkedPoint(local.s2CR, 265, 88, 3.5)
        && (local.s2CR.markedPoints || []).length === 3;
      const ok = ptsOk && local.s2CountAns.trim() === '3';
      recordResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true, head: '✦ 沿街小树排得整整齐齐！', msg: '还能种3棵。每一段间隔都和原来的间隔相等，下一棵会超出路端。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: '再检查每棵树的间隔和总数', msg: '检查新树是不是等间隔排列，并看看最后一棵树到路端剩下的距离够不够一个间隔。' };
      }
      render();
    };
    bindKeypadBlank(container, mainEl, local, 's2c', () => local.s2CountAns, (v) => { local.s2CountAns = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: '请先取相邻两棵树的间隔并向右连续截取，再填写还能种几棵',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 3: 商场扶梯走到哪儿 (320x160, A=(36,130), B=(100,98), C=(144,76), D=(164,66), E=(190,53), F=(252,22))
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">把扶梯看作一条直线。${state.studentName} 从 A 点走到 B 点。如果继续沿原方向前进与 AB 一样长的距离，会到达哪个位置？请用圆规找出该位置。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${['C', 'D', 'E'].map((v) => {
            let cls = local.s3Pick === v ? 'selected' : '';
            if (checked && local.s3Pick === v) cls = v === 'D' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:46px;font-size:15px;" ${locked ? 'disabled' : ''}>${v} 点</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '到达 B 后，把 A 到 B 的长度原样从 B 往前复制一次。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 160,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      baselines: [{ id: 'esc', x1: 36, y1: 130, x2: 252, y2: 22, startId: 'A', trackColor: '#64748B' }],
      staticSegments: [{ id: 'AB', x1: 36, y1: 130, x2: 100, y2: 98, selectableEdge: true, color: '#C88D2A', width: 3 }],
      points: [
        { id: 'A', x: 36, y: 130, label: 'A', labelDy: 16, baselineId: 'esc' },
        { id: 'B', x: 100, y: 98, label: 'B', labelDy: 16, baselineId: 'esc' },
        { id: 'C', x: 144, y: 76, label: 'C', labelDy: -10, baselineId: 'esc', fill: '#2C6AA0' },
        { id: 'D', x: 164, y: 66, label: 'D', labelDy: -10, baselineId: 'esc', fill: '#2C6AA0' },
        { id: 'E', x: 190, y: 53, label: 'E', labelDy: -10, baselineId: 'esc', fill: '#2C6AA0' },
        { id: 'F', x: 252, y: 22, label: 'F', labelDx: 10, labelDy: 4, fill: '#94A3B8', r: 3.4 }
      ],
      state: local.s3CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s3Pick = b.dataset.s3; local.feedback = null; render(); });
    });
    bindHint(mainEl, 3);

    const hasArc = (local.s3CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc && Boolean(local.s3Pick),
      missingMsg: !hasArc ? '请先取 AB 长度，在 B 点画弧或截取到扶梯线上' : '请选择到达的位置',
      onCheck: () => {
        const abLen = Math.hypot(64, 32);
        const arcOk = hasArcCoveringAngles(local.s3CR, 100, 98, abLen, [-26.57], { angleTol: 10 })
          || hasMarkedPoint(local.s3CR, 164, 66, 4.2);
        const ok = arcOk && local.s3Pick === 'D';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 定位精准！到达 D 点！', msg: 'D 是第二段的终点，AB 与 BD 等长。等长线段可以帮助我们确定路上的位置。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查针尖起点与方向', msg: '别从 A 重新量，第二次出发点是 B，方向与 A 到 B 相同。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 4: 理知识｜作等长线段的方法 (C,A,B or A,C,B both valid!)
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const cards = [
      { id: 'A', text: 'A. 用圆规两脚对准已知线段的两个端点。' },
      { id: 'B', text: 'B. 在画好的直线上选定新线段起点，用保持开口的圆规截取长度，标出另一端点。' },
      { id: 'C', text: 'C. 用无刻度直尺画出一条直线。' }
    ];
    const orderStr = local.s4Order.join(',');
    const orderOk = orderStr === 'C,A,B' || orderStr === 'A,C,B';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">按照尺规作等长线段的方法，把三张步骤卡排成一组合理的作图顺序。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div class="duo-method-card" style="gap:7px;">
          <div style="font-size:12.5px;font-weight:800;color:#64748B;">已排顺序（点击可移回）：</div>
          ${[0, 1, 2].map((slot) => {
            const cid = local.s4Order[slot];
            const card = cards.find((x) => x.id === cid);
            let cls = cid ? 'is-sel' : '';
            if (checked && cid) cls = orderOk ? 'is-ok' : 'is-err';
            return `
              <button class="b1-check-opt ${cls}" data-s4-slot="${slot}" type="button" style="min-height:42px;" ${locked || !cid ? 'disabled' : ''}>
                <strong style="color:#8D5F16;flex-shrink:0;">第 ${slot + 1} 步：</strong>
                <span>${card ? card.text : '点击下方步骤卡放入'}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:7px;">
          ${cards.map((c) => {
            const used = local.s4Order.includes(c.id);
            return `<button class="b1-check-opt" data-s4-add="${c.id}" type="button" style="${used ? 'opacity:0.35;' : ''}" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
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

  // Step 5: 做练习 1/3 两段拼成一段 (320x190, AB=75, CD=60, ray E=(35,145)..290 -> F=(170,145))
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用尺规在右向射线上画线段 EF，使 EF 的长度等于 AB 与 CD 的长度之和。保留作图痕迹。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '两段要首尾相接，后一段的起点是前一段的终点。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 190,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [
        { id: 'AB', x1: 25, y1: 28, x2: 100, y2: 28, selectableEdge: true, color: '#2C6AA0' },
        { id: 'CD', x1: 25, y1: 66, x2: 85, y2: 66, selectableEdge: true, color: '#C88D2A' }
      ],
      baselines: [{ id: 'rayE', x1: 35, y1: 145, x2: 290, y2: 145, startId: 'E' }],
      points: [
        { id: 'A', x: 25, y: 28, label: 'A', labelDy: -8 }, { id: 'B', x: 100, y: 28, label: 'B', labelDy: -8 },
        { id: 'C', x: 25, y: 66, label: 'C', labelDy: -8 }, { id: 'D', x: 85, y: 66, label: 'D', labelDy: -8 },
        { id: 'E', x: 35, y: 145, label: 'E', labelDy: 16, baselineId: 'rayE' }
      ],
      extraSvgAfter: hasMarkedPoint(local.s5CR, 170, 145, 4)
        ? '<text x="170" y="133" text-anchor="middle" font-size="11.5" font-weight="900" fill="#237A4B">F</text>'
        : '',
      state: local.s5CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 5);

    const ready = (local.s5CR.markedPoints || []).length >= 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请依次从 E 出发连续截取 AB 和 CD 两段长度',
      onCheck: () => {
        const midOk = hasMarkedPoint(local.s5CR, 110, 145, 3.8) || hasMarkedPoint(local.s5CR, 95, 145, 3.8);
        const fOk = hasMarkedPoint(local.s5CR, 170, 145, 3.8);
        const ok = midOk && fOk;
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 线段之和 EF 完成！', msg: '你把两条原来分开的线段变成了一条等于它们长度之和的线段。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查两段是否首尾相接', msg: '查看两次截取是不是接在一起，以及是否使用了两条不同的已知线段。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 6: 做练习 2/3 复制三倍长度 (320x160, AB=(20,28)-(80,28) len=60, C=(30,110) -> 90,150,210)
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">加工一个简化的包装边条，长度需要是样条 AB 的3倍。请从 C 出发，在右向射线上用尺规画出这条边条 CD。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '每次都用 AB 的开口，把针尖移到刚画出的点；不要把圆规开口变成3倍。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 160,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [{ id: 'AB', x1: 20, y1: 28, x2: 80, y2: 28, selectableEdge: true, color: '#2C6AA0', label: '样条 AB', labelX: 118, labelY: 32 }],
      baselines: [{ id: 'rayC', x1: 30, y1: 110, x2: 288, y2: 110, startId: 'C' }],
      points: [
        { id: 'A', x: 20, y: 28, label: 'A', labelDy: -8 }, { id: 'B', x: 80, y: 28, label: 'B', labelDy: -8 },
        { id: 'C', x: 30, y: 110, label: 'C', labelDy: 16, baselineId: 'rayC' }
      ],
      extraSvgAfter: hasMarkedPoint(local.s6CR, 210, 110, 4)
        ? '<text x="210" y="98" text-anchor="middle" font-size="11.5" font-weight="900" fill="#237A4B">D</text>'
        : '',
      state: local.s6CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 6);

    const ready = (local.s6CR.markedPoints || []).length >= 3;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请保持 AB 开口，从 C 出发向右连续截取 3 次',
      onCheck: () => {
        const ok = hasMarkedPoint(local.s6CR, 90, 110, 3.8)
          && hasMarkedPoint(local.s6CR, 150, 110, 3.8)
          && hasMarkedPoint(local.s6CR, 210, 110, 3.8);
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 3 倍长度边条 CD 做好啦！', msg: '连续截取三次同样的长度，得到原线段长度的3倍。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查每次截取是否连续相等', msg: '检查每次长度是否一样、有没有漏接或重叠。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 7: 做练习 3/3 两个同样远的位置 (320x160, AB=(25,30)-(93,30) len=68, line x=18..302 y=110, C=(160,110), L=(92,110), R=(228,110), ans=2)
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在这条直线上，点 C 已经标好。用尺规找出直线上所有与 C 的距离等于 AB 长度的点。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div class="duo-method-card" style="flex-direction:row;align-items:center;justify-content:center;gap:8px;">
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">共有</span>
          ${blankBtnHtml('s7c', local.s7CountAns, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s7CountAns.trim() === '2', isNext: !local.s7CountAns && (local.s7CR.markedPoints || []).length >= 2, minW: 52 })}
          <span style="font-size:14.5px;font-weight:800;color:#172B46;">个这样的点</span>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '这里没有限制向左还是向右，想一想从 C 出发有哪些方向。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 160,
      tools: ['compass'],
      allowTransfer: false,
      locked,
      staticSegments: [
        { id: 'AB', x1: 25, y1: 30, x2: 93, y2: 30, selectableEdge: true, color: '#2C6AA0' },
        { id: 'mainLine', x1: 18, y1: 110, x2: 302, y2: 110, color: '#64748B', width: 2, intersectable: true }
      ],
      points: [
        { id: 'A', x: 25, y: 30, label: 'A', labelDy: -8 }, { id: 'B', x: 93, y: 30, label: 'B', labelDy: -8 },
        { id: 'C', x: 160, y: 110, label: 'C', labelDy: 16 }
      ],
      state: local.s7CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 7);

    const isReady = () => (local.s7CR.markedPoints || []).length >= 1 && Boolean(local.s7CountAns.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const arcOk = hasArcCoveringAngles(local.s7CR, 160, 110, 68, [0, 180], { angleTol: 8 });
      const ptsOk = hasMarkedPoint(local.s7CR, 92, 110, 4.2) && hasMarkedPoint(local.s7CR, 228, 110, 4.2);
      const ok = arcOk && ptsOk && local.s7CountAns.trim() === '2';
      recordResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true, head: '✦ 两侧两个点全部找到！', msg: '直线上有两个符合条件的点，一个在 C 的左侧，一个在右侧。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: '再看看 C 的另一侧', msg: '如果只找到了一个点，再看看 C 的另一侧。' };
      }
      render();
    };
    bindKeypadBlank(container, mainEl, local, 's7c', () => local.s7CountAns, (v) => { local.s7CountAns = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: '请取 AB 长度以 C 为针尖画弧，点出交点并填写共有几个点',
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
