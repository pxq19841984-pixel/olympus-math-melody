// 第四单元 第4课：谁走的路程长（星象几何殿 · 乌拉尼亚守护，t05-l4）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 5 (8 mandatory screens)

import { audio } from '../audio.js?v=145';
import { createLessonSession } from '../lesson-session.js?v=145';
import {
  createEmptyCRState,
  mountCompassRuler
} from '../compass-ruler.js?v=145';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=145';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">用尺规将封闭图形周长转移到直线比较</span>',
  '★ 知识点 2：<span class="kp-text-gold">理解可靠的周长比较方法</span>',
  '★ 知识点 3：<span class="kp-text-gold">按行进顺序比较两条折线路程</span>',
  '★ 知识点 4：<span class="kp-text-gold">同速下路程长短与行走时间的关系</span>',
  '★ 理知识：<span class="kp-text-gold">归纳用尺规比较路程的方法</span>',
  '★ 做练习 · 电子围栏边条（<span class="kp-text-gold">转移平行四边形周长</span>）',
  '★ 做练习 · 运输路径记录（<span class="kp-text-gold">核对分段顺序</span>）',
  '★ 做练习 · 不同形状，一样的围栏吗（<span class="kp-text-gold">等周长验证</span>）'
];

// Verify consecutive non-overlapping transfer of an exact required set of edge IDs along a baseline
function verifyBaselineSet(crState, baselineId, startX, requiredEdgeIds, expectedTotalLen, ordered = false) {
  const trs = (crState.transfers || []).filter((t) => t.baselineId === baselineId);
  if (trs.length !== requiredEdgeIds.length) return false;
  // Check continuity from startX
  let curX = startX;
  for (const t of trs) {
    if (Math.abs(t.x1 - curX) > 3.5) return false;
    curX = t.x2;
  }
  if (Math.abs((curX - startX) - expectedTotalLen) > 4.5) return false;
  const usedIds = trs.map((t) => t.sourceEdgeId);
  if (ordered) {
    return requiredEdgeIds.every((id, idx) => usedIds[idx] === id);
  }
  const uniq = new Set(usedIds);
  return requiredEdgeIds.every((id) => uniq.has(id));
}

export function mountUnit5Lesson4Lucheng(container, { state, onBack, onComplete, previewVictory = false }) {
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

    s0Est: '',
    s0CR: createEmptyCRState('compass'),
    s0Pick: '',
    s1Pick: '',
    s2CR: createEmptyCRState('compass'),
    s2Pick: '',
    s3Pick: '',
    s4Picks: ['', '', '', ''],
    s5CR: createEmptyCRState('compass'),
    s6CR: createEmptyCRState('compass'),
    s6Pick: '',
    s7CR: createEmptyCRState('compass'),
    s7Pick: ''
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l4',
    templeId: 't05',
    lessonTitle: '谁走的路程长',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '两只蚂蚁的环形路线', '可靠的比较方法', '校园导航的两条路', '路程与行走时间',
      '理知识：比较路程', '电子围栏边条', '运输路径记录', '不同形状一样围栏吗'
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
    openNotesDialog('谁走的路程长', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">用尺规比较周长与路程</div>
        <div>• 沿封闭图形的边走一圈，走过的路程就是这个图形的<strong>周长</strong>。</div>
        <div>• 把图形或折线的每一段按顺序<strong>首尾相接</strong>转移到同一起点的直线上，不重不漏，再比终点远近。</div>
        <div>• 起终点相同，折线路程不一定相同；形状和边数不同的图形，周长也可以相等。</div>
      </div>
    `);
  }

  function finishLesson() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't05',
      lessonId: 't05-l4',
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

  // Step 0: 两只蚂蚁的环形路线 (320x260, Tri perim=160 -> x=188, Sq perim=180 -> x=208)
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['三角形更长', '正方形更长', '一样长'];
    const triUsed = new Set((local.s0CR.transfers || []).filter((t) => t.baselineId === 'bTri').map((t) => t.sourceEdgeId));
    const sqUsed = new Set((local.s0CR.transfers || []).filter((t) => t.baselineId === 'bSq').map((t) => t.sourceEdgeId));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两只蚂蚁分别沿三角形花坛和正方形花坛的边走一圈。只使用无刻度直尺和圆规，比较它们的路程。先估计，再用尺规验证。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="b1-match-row" style="padding:7px 9px;flex-wrap:wrap;gap:6px;">
          <span style="font-size:12px;font-weight:800;color:#475569;">先估计：</span>
          <div class="b1-pill-group">
            ${opts.map((v) => `
              <button class="b1-pill ${local.s0Est === v ? 'is-sel' : ''}" data-s0e="${v}" type="button" style="min-height:30px;font-size:11.5px;padding:0 7px;" ${locked ? 'disabled' : ''}>${v}</button>
            `).join('')}
          </div>
        </div>
        <div id="cr-host"></div>
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">用尺规验证后，哪条路线更长？</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
            ${opts.map((v) => {
              let cls = local.s0Pick === v ? 'is-sel' : '';
              if (checked && local.s0Pick === v) cls = v === '正方形更长' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s0p="${v}" type="button" style="font-size:12.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '走一圈的路程就是所有边长度的和。把各边依次搬到一条线上，起点对齐再比。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 260,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [
        { id: 'tAB', x1: 24, y1: 105, x2: 84, y2: 105, selectableEdge: true, color: triUsed.has('tAB') ? '#237A4B' : '#2C6AA0', label: triUsed.has('tAB') ? '✓' : '', labelY: 118 },
        { id: 'tBC', x1: 84, y1: 105, x2: 54, y2: 65, selectableEdge: true, color: triUsed.has('tBC') ? '#237A4B' : '#2C6AA0', label: triUsed.has('tBC') ? '✓' : '', labelX: 78, labelY: 82 },
        { id: 'tCA', x1: 54, y1: 65, x2: 24, y2: 105, selectableEdge: true, color: triUsed.has('tCA') ? '#237A4B' : '#2C6AA0', label: triUsed.has('tCA') ? '✓' : '', labelX: 30, labelY: 82 },
        { id: 'sDE', x1: 180, y1: 55, x2: 225, y2: 55, selectableEdge: true, color: sqUsed.has('sDE') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sDE') ? '✓' : '', labelY: 48 },
        { id: 'sEF', x1: 225, y1: 55, x2: 225, y2: 100, selectableEdge: true, color: sqUsed.has('sEF') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sEF') ? '✓' : '', labelX: 236, labelY: 80 },
        { id: 'sFG', x1: 225, y1: 100, x2: 180, y2: 100, selectableEdge: true, color: sqUsed.has('sFG') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sFG') ? '✓' : '', labelY: 114 },
        { id: 'sGD', x1: 180, y1: 100, x2: 180, y2: 55, selectableEdge: true, color: sqUsed.has('sGD') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sGD') ? '✓' : '', labelX: 169, labelY: 80 }
      ],
      baselines: [
        { id: 'bTri', x1: 28, y1: 166, x2: 292, y2: 166, label: '三角形路线', labelX: 28, labelY: 151, startId: 'stTri', color: '#2C6AA0' },
        { id: 'bSq', x1: 28, y1: 224, x2: 292, y2: 224, label: '正方形路线', labelX: 28, labelY: 209, startId: 'stSq', color: '#C88D2A' }
      ],
      points: [
        { id: 'A', x: 24, y: 105, label: 'A', labelDx: -10, labelDy: 6 },
        { id: 'B', x: 84, y: 105, label: 'B', labelDx: 10, labelDy: 6 },
        { id: 'C', x: 54, y: 65, label: 'C', labelDy: -9 },
        { id: 'D', x: 180, y: 55, label: 'D', labelDx: -10, labelDy: -5 },
        { id: 'E', x: 225, y: 55, label: 'E', labelDx: 10, labelDy: -5 },
        { id: 'F', x: 225, y: 100, label: 'F', labelDx: 10, labelDy: 10 },
        { id: 'G', x: 180, y: 100, label: 'G', labelDx: -10, labelDy: 10 }
      ],
      extraSvgAfter: locked ? `
        <line x1="188" y1="156" x2="188" y2="234" stroke="#2C6AA0" stroke-width="1.4" stroke-dasharray="3 2"/>
        <line x1="208" y1="156" x2="208" y2="234" stroke="#C88D2A" stroke-width="1.4" stroke-dasharray="3 2"/>
      ` : '',
      state: local.s0CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s0e]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s0Est = b.dataset.s0e; render(); });
    });
    mainEl.querySelectorAll('[data-s0p]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s0Pick = b.dataset.s0p; local.feedback = null; render(); });
    });
    bindHint(mainEl, 0);

    const ready = Boolean(local.s0Est && local.s0Pick && (local.s0CR.transfers || []).length >= 7);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: !local.s0Est ? '请先点选你的估计' : ((local.s0CR.transfers || []).length < 7 ? '请把三角形 3 条边和正方形 4 条边分别连续截取到下方直线上' : '请选择验证结果'),
      onCheck: () => {
        const triOk = verifyBaselineSet(local.s0CR, 'bTri', 28, ['tAB', 'tBC', 'tCA'], 160, false);
        const sqOk = verifyBaselineSet(local.s0CR, 'bSq', 28, ['sDE', 'sEF', 'sFG', 'sGD'], 180, false);
        const ok = triOk && sqOk && local.s0Pick === '正方形更长';
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 验证完成！正方形周长更长！', msg: '三角形的三边和正方形的四边都被转移到直线上了，正方形路线的终点更远，所以它的周长更长。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !(triOk && sqOk) ? '检查两条基线上是否不重不漏转移了一整圈' : '再从同一起点比较两条路线的终点', msg: '检查两个图形是否都恰好走了一圈，是否有漏掉、重复的边，基线上的每段有没有接在一起。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 1: 哪一种比较方法可靠 (pure choice B)
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = [
      { id: 'A', text: 'A. 只比较两个图形各自最长的一条边。' },
      { id: 'B', text: 'B. 把两个图形的全部边分别首尾相接地画在两条起点对齐的直线上，再比较终点。' },
      { id: 'C', text: 'C. 图形的边越多，它的周长一定越长。' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">要用尺规比较两个不规则图形的周长，下面哪种作法能够保证比较正确？</h1>
      <div class="duo-stage" style="gap:8px;">
        ${opts.map((o) => {
          let cls = local.s1Pick === o.id ? 'is-sel' : '';
          if (checked && local.s1Pick === o.id) cls = o.id === 'B' ? 'is-ok' : 'is-err';
          return `<button class="b1-check-opt ${cls}" data-s1="${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '周长是围一圈的总长度。单独一条边或边的数量都不能确定总长度。') : ''}
      </div>
    `;
    mainEl.querySelectorAll('[data-s1]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s1Pick = b.dataset.s1; local.feedback = null; render(); });
    });
    bindHint(mainEl, 1);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s1Pick),
      missingMsg: '请选择一种可靠的方法',
      onCheck: () => {
        const ok = local.s1Pick === 'B';
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 方法选得很准确！', msg: '每个图形的所有边都要参与比较。把长度转移到同起点的直线上，可以直接看出哪段更长。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再想想周长包含哪些边', msg: '比较周长需要保留完整的一圈长度，不能漏掉任何一段。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 2: 校园导航的两条路 (320x260, Blue S->P->Q->T len=260 x=282; Gold S->U->V->T len=240 x=262)
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">从教室 S 到实验室 T，有两条由直线段组成的校园路线。用尺规把两条路线的各段分别连续截取到下方的直线上，找出路程较短的路线。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${['蓝线', '金线'].map((v) => {
            let cls = local.s2Pick === v ? 'selected' : '';
            if (checked && local.s2Pick === v) cls = v === '金线' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s2="${v}" type="button" style="min-height:46px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}较短</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '比较的是沿指定路线经过的所有线段，不是直接连接 S、T 的长度。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 260,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [
        { id: 'b1', x1: 30, y1: 95, x2: 90, y2: 15, selectableEdge: true, color: '#2563EB', width: 2.6 },
        { id: 'b2', x1: 90, y1: 15, x2: 150, y2: 95, selectableEdge: true, color: '#2563EB', width: 2.6 },
        { id: 'b3', x1: 150, y1: 95, x2: 210, y2: 95, selectableEdge: true, color: '#2563EB', width: 2.6 },
        { id: 'g1', x1: 30, y1: 95, x2: 30, y2: 125, selectableEdge: true, color: '#C88D2A', width: 2.6, dashed: '6 3' },
        { id: 'g2', x1: 30, y1: 125, x2: 210, y2: 125, selectableEdge: true, color: '#C88D2A', width: 2.6, dashed: '6 3' },
        { id: 'g3', x1: 210, y1: 125, x2: 210, y2: 95, selectableEdge: true, color: '#C88D2A', width: 2.6, dashed: '6 3' }
      ],
      baselines: [
        { id: 'rBlue', x1: 22, y1: 173, x2: 298, y2: 173, label: '蓝线（实线）', labelX: 22, labelY: 159, labelColor: '#2563EB', startId: 'sbBlue', color: '#2563EB' },
        { id: 'rGold', x1: 22, y1: 226, x2: 298, y2: 226, label: '金线（虚线）', labelX: 22, labelY: 212, labelColor: '#9A6312', startId: 'sbGold', color: '#C88D2A', dashed: true }
      ],
      points: [
        { id: 'S', x: 30, y: 95, label: 'S教室', labelDx: -2, labelDy: -10, fill: '#173257' },
        { id: 'P', x: 90, y: 15, label: 'P', labelDx: 10, labelDy: 4, fill: '#2563EB' },
        { id: 'Q', x: 150, y: 95, label: 'Q', labelDy: -10, fill: '#2563EB' },
        { id: 'T', x: 210, y: 95, label: 'T实验室', labelDx: 14, labelDy: -10, fill: '#173257' },
        { id: 'U', x: 30, y: 125, label: 'U', labelDx: -10, labelDy: 10, fill: '#C88D2A' },
        { id: 'V', x: 210, y: 125, label: 'V', labelDx: 10, labelDy: 10, fill: '#C88D2A' }
      ],
      state: local.s2CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s2]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s2Pick = b.dataset.s2; local.feedback = null; render(); });
    });
    bindHint(mainEl, 2);

    const ready = (local.s2CR.transfers || []).length >= 6 && Boolean(local.s2Pick);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: (local.s2CR.transfers || []).length < 6 ? '请按从 S 到 T 的顺序分别截取蓝线 3 段和金线 3 段' : '请选择较短的路线',
      onCheck: () => {
        const bOk = verifyBaselineSet(local.s2CR, 'rBlue', 22, ['b1', 'b2', 'b3'], 260, true);
        const gOk = verifyBaselineSet(local.s2CR, 'rGold', 22, ['g1', 'g2', 'g3'], 240, true);
        const ok = bOk && gOk && local.s2Pick === '金线';
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 金线路程更短！', msg: '金线的总长度较短。这正是路线规划会用到的一种数学思想。真实导航还可能考虑通行时间等信息。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !(bOk && gOk) ? '请按从 S 到 T 的顺序分别转移蓝线和金线的三段' : '再从起点比较蓝线和金线哪个终点更近', msg: '两条路线的起终点相同，但走过的路段不同。请检查是否按各自路线顺序转移。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 3: 路程与行走时间 (static non-clickable comparison figure)
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['比12秒长', '比12秒短', '等于12秒'];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">同一个机器人以相同速度分别沿甲、乙两条路线行走。用尺规比较后的路程如图：甲路线走完用了12秒。乙路线用时与12秒相比怎样？</h1>
      <div class="duo-stage" style="gap:10px;">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${opts.map((v) => {
            let cls = local.s3Pick === v ? 'selected' : '';
            if (checked && local.s3Pick === v) cls = v === '比12秒长' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:46px;font-size:14px;" ${locked ? 'disabled' : ''}>${v}</button>`;
          }).join('')}
        </div>
        <div class="duo-ref-note-card" style="padding:10px;">
          <svg viewBox="0 0 320 112" width="100%" height="auto" role="img" aria-label="甲乙路线尺规比较结果示意">
            <line x1="36" y1="22" x2="36" y2="98" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="3 2"/>
            <text x="16" y="45" font-size="12" font-weight="800" fill="#2C6AA0">甲</text>
            <line x1="36" y1="41" x2="196" y2="41" stroke="#2C6AA0" stroke-width="4" stroke-linecap="round"/>
            <circle cx="36" cy="41" r="3.5" fill="#173257"/><circle cx="196" cy="41" r="3.5" fill="#2C6AA0"/>
            <text x="16" y="88" font-size="12" font-weight="800" fill="#C88D2A">乙</text>
            <line x1="36" y1="84" x2="216" y2="84" stroke="#C88D2A" stroke-width="4" stroke-linecap="round"/>
            <circle cx="36" cy="84" r="3.5" fill="#173257"/><circle cx="216" cy="84" r="3.5" fill="#C88D2A"/>
          </svg>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '速度相同时，路程较长需要的时间怎样变化？') : ''}
      </div>
    `;
    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s3Pick = b.dataset.s3; local.feedback = null; render(); });
    });
    bindHint(mainEl, 3);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s3Pick),
      missingMsg: '请选择乙路线的用时判断',
      onCheck: () => {
        const ok = local.s3Pick === '比12秒长';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 推理准确！', msg: '乙的路程更长，速度相同，所以用时比12秒长。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '先看图比较甲乙两条路程谁更长', msg: '图中给的是路程，不是速度；先比较哪条线长。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 4: 理知识｜怎样用尺规比较路程 (正确, 正确, 错误, 正确)
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { text: '1. 沿一个封闭图形的边走一圈，走过的路程就是这个图形的周长。', ans: '正确' },
      { text: '2. 用圆规搬运每一段时，后一段起点要与前一段终点相接。', ans: '正确' },
      { text: '3. 两条折线路线的起点和终点一样，它们的路程就一定一样长。', ans: '错误' },
      { text: '4. 比较两条已经拉直的路线时，若起点对齐，终点越远的路线越长。', ans: '正确' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">判断下面的说法是否正确。</h1>
      <div class="duo-stage" style="gap:8px;">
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
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '关注每条路线实际走过的所有路段，以及同起点比较的方法。') : ''}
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
      missingMsg: '请完成全部 4 条判断',
      onCheck: () => {
        const ok = rows.every((r, i) => local.s4Picks[i] === r.ans);
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 全部判断正确！', msg: '把每条路线所有路段依次转移到同一条直线上，做到首尾相接、没有重复和遗漏，再比较两条总长度。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的那条说法', msg: '注意路线的形状、起终点和路程是不同概念；确保所有边都被计算一次。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 5: 做练习 1/3 电子围栏边条 (320x195, A(60,30), B(126,30), C(156,70), D(90,70), perim=232, E(27,140)->F(259,140))
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const used = new Set((local.s5CR.transfers || []).map((t) => t.sourceEdgeId));
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校创客室准备给一个平行四边形模型安装一圈边条。用尺规把它的四条边依次画到下方直线上，获得一条和周长等长的线段。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '每一段都要从上一段终点开始；回到原图起点时，正好完成四条边。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 195,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [
        { id: 'AB', x1: 60, y1: 30, x2: 126, y2: 30, selectableEdge: true, color: used.has('AB') ? '#237A4B' : '#2C6AA0', label: used.has('AB') ? '✓' : '', labelY: 22 },
        { id: 'BC', x1: 126, y1: 30, x2: 156, y2: 70, selectableEdge: true, color: used.has('BC') ? '#237A4B' : '#C88D2A', label: used.has('BC') ? '✓' : '', labelX: 152, labelY: 48 },
        { id: 'CD', x1: 156, y1: 70, x2: 90, y2: 70, selectableEdge: true, color: used.has('CD') ? '#237A4B' : '#2C6AA0', label: used.has('CD') ? '✓' : '', labelY: 84 },
        { id: 'DA', x1: 90, y1: 70, x2: 60, y2: 30, selectableEdge: true, color: used.has('DA') ? '#237A4B' : '#C88D2A', label: used.has('DA') ? '✓' : '', labelX: 64, labelY: 54 }
      ],
      baselines: [{ id: 'fence', x1: 27, y1: 140, x2: 300, y2: 140, startId: 'E' }],
      points: [
        { id: 'A', x: 60, y: 30, label: 'A', labelDx: -10, labelDy: -6 },
        { id: 'B', x: 126, y: 30, label: 'B', labelDx: 10, labelDy: -6 },
        { id: 'C', x: 156, y: 70, label: 'C', labelDx: 10, labelDy: 10 },
        { id: 'D', x: 90, y: 70, label: 'D', labelDx: -10, labelDy: 10 },
        { id: 'E', x: 27, y: 140, label: 'E', labelDy: 16, baselineId: 'fence' }
      ],
      extraSvgAfter: verifyBaselineSet(local.s5CR, 'fence', 27, ['AB', 'BC', 'CD', 'DA'], 232, false)
        ? '<text x="259" y="128" text-anchor="middle" font-size="11.5" font-weight="900" fill="#237A4B">F</text>'
        : '',
      state: local.s5CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 5);

    const ready = (local.s5CR.transfers || []).length >= 4;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请把平行四边形的 4 条边依次首尾相接截取到下方直线上',
      onCheck: () => {
        const ok = verifyBaselineSet(local.s5CR, 'fence', 27, ['AB', 'BC', 'CD', 'DA'], 232, false);
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 电子围栏边条 EF 制作成功！', msg: '你获得了一条与模型周长等长的线段。以后遇到不同方向的边，也可以用这种方法。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查四条边是否各用一次且首尾相接', msg: '检查每条边是否都使用了一次，并且没有空隙、重叠。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 6: 做练习 2/3 运输路径记录 (320x235, A(30,85)->B(80,85)->C(104,53)->D(164,53), lens 50,40,60; candidates 甲/乙/丙)
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const cands = [
      { id: '甲', y: 130, ticks: [35, 85, 145, 185] },
      { id: '乙', y: 168, ticks: [35, 85, 125, 185] },
      { id: '丙', y: 206, ticks: [35, 75, 125, 185] }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">小车沿折线 A→B→C→D 行驶。下面三条直线中，哪条是把它走过的每一段按顺序首尾相接后得到的？</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${cands.map((c) => {
            let cls = local.s6Pick === c.id ? 'selected' : '';
            if (checked && local.s6Pick === c.id) cls = c.id === '乙' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s6="${c.id}" type="button" style="min-height:44px;font-size:15px;" ${locked ? 'disabled' : ''}>${c.id}</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '三条候选的总长度看起来一样，要比较的是每段长度与先后顺序。') : ''}
      </div>
    `;
    const candSegs = [];
    const candPts = [];
    cands.forEach((c) => {
      const hi = local.s6Pick === c.id;
      const col = hi ? '#1E4E8C' : '#64748B';
      candSegs.push({ id: `c_${c.id}`, x1: c.ticks[0], y1: c.y, x2: c.ticks[3], y2: c.y, color: col, width: hi ? 3.2 : 2.2, label: c.id, labelX: 16, labelY: c.y + 4, labelColor: col });
      c.ticks.forEach((tx, ti) => {
        candPts.push({ id: `cp_${c.id}_${ti}`, x: tx, y: c.y, r: 3.4, fill: col });
      });
    });

    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 235,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticSegments: [
        { id: 'AB', x1: 30, y1: 85, x2: 80, y2: 85, selectableEdge: true, color: '#2C6AA0', width: 2.6 },
        { id: 'BC', x1: 80, y1: 85, x2: 104, y2: 53, selectableEdge: true, color: '#C88D2A', width: 2.6 },
        { id: 'CD', x1: 104, y1: 53, x2: 164, y2: 53, selectableEdge: true, color: '#237A4B', width: 2.6 },
        ...candSegs
      ],
      points: [
        { id: 'A', x: 30, y: 85, label: 'A', labelDy: 15 },
        { id: 'B', x: 80, y: 85, label: 'B', labelDy: 15 },
        { id: 'C', x: 104, y: 53, label: 'C', labelDy: -9 },
        { id: 'D', x: 164, y: 53, label: 'D', labelDy: -9 },
        ...candPts
      ],
      state: local.s6CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s6]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s6Pick = b.dataset.s6; local.feedback = null; render(); });
    });
    bindHint(mainEl, 6);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s6Pick),
      missingMsg: '请选择对应的直线（可用圆规逐段核对）',
      onCheck: () => {
        const ok = local.s6Pick === '乙';
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 顺序完全吻合！选乙！', msg: 'AB 对应第一段，BC 对应第二段，CD 对应第三段。只有乙的分段顺序一致。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '用圆规逐段比一比顺序', msg: '仅看总长度还不够，题目要求各段按原路线的先后顺序连接。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 7: 做练习 3/3 不同形状，一样的围栏吗 (320x245, Tri=160, Sq=160 -> both end x=188 -> 一样长)
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['三角形更长', '正方形更长', '一样长'];
    const triUsed = new Set((local.s7CR.transfers || []).filter((t) => t.baselineId === 'bTri').map((t) => t.sourceEdgeId));
    const sqUsed = new Set((local.s7CR.transfers || []).filter((t) => t.baselineId === 'bSq').map((t) => t.sourceEdgeId));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两个植物园小展区分别围成下方的三角形和正方形。如果沿各自边缘安装一圈围栏（不留缺口、不考虑连接损耗），哪个需要的围栏更长？用尺规验证。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
          ${opts.map((v) => {
            let cls = local.s7Pick === v ? 'selected' : '';
            if (checked && local.s7Pick === v) cls = v === '一样长' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s7="${v}" type="button" style="min-height:44px;font-size:13px;" ${locked ? 'disabled' : ''}>${v}</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '三角形和正方形的边数不同，形状不同，但围栏总长度仍要比较所有边。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 245,
      tools: ['compass'],
      allowTransfer: true,
      locked,
      staticSegments: [
        { id: 'tAB', x1: 40, y1: 104, x2: 100, y2: 104, selectableEdge: true, color: triUsed.has('tAB') ? '#237A4B' : '#2C6AA0', label: triUsed.has('tAB') ? '✓' : '', labelY: 117 },
        { id: 'tBC', x1: 100, y1: 104, x2: 70, y2: 64, selectableEdge: true, color: triUsed.has('tBC') ? '#237A4B' : '#2C6AA0', label: triUsed.has('tBC') ? '✓' : '', labelX: 95, labelY: 82 },
        { id: 'tCA', x1: 70, y1: 64, x2: 40, y2: 104, selectableEdge: true, color: triUsed.has('tCA') ? '#237A4B' : '#2C6AA0', label: triUsed.has('tCA') ? '✓' : '', labelX: 46, labelY: 82 },
        { id: 'sDE', x1: 183, y1: 61, x2: 223, y2: 61, selectableEdge: true, color: sqUsed.has('sDE') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sDE') ? '✓' : '', labelY: 54 },
        { id: 'sEF', x1: 223, y1: 61, x2: 223, y2: 101, selectableEdge: true, color: sqUsed.has('sEF') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sEF') ? '✓' : '', labelX: 234, labelY: 83 },
        { id: 'sFG', x1: 223, y1: 101, x2: 183, y2: 101, selectableEdge: true, color: sqUsed.has('sFG') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sFG') ? '✓' : '', labelY: 114 },
        { id: 'sGD', x1: 183, y1: 101, x2: 183, y2: 61, selectableEdge: true, color: sqUsed.has('sGD') ? '#237A4B' : '#C88D2A', label: sqUsed.has('sGD') ? '✓' : '', labelX: 172, labelY: 83 }
      ],
      baselines: [
        { id: 'bTri', x1: 28, y1: 156, x2: 292, y2: 156, label: '三角形围栏', labelX: 28, labelY: 143, startId: 'stTri', color: '#2C6AA0' },
        { id: 'bSq', x1: 28, y1: 209, x2: 292, y2: 209, label: '正方形围栏', labelX: 28, labelY: 196, startId: 'stSq', color: '#C88D2A' }
      ],
      points: [
        { id: 'A', x: 40, y: 104, label: 'A', labelDx: -10, labelDy: 6 },
        { id: 'B', x: 100, y: 104, label: 'B', labelDx: 10, labelDy: 6 },
        { id: 'C', x: 70, y: 64, label: 'C', labelDy: -9 },
        { id: 'D', x: 183, y: 61, label: 'D', labelDx: -10, labelDy: -5 },
        { id: 'E', x: 223, y: 61, label: 'E', labelDx: 10, labelDy: -5 },
        { id: 'F', x: 223, y: 101, label: 'F', labelDx: 10, labelDy: 10 },
        { id: 'G', x: 183, y: 101, label: 'G', labelDx: -10, labelDy: 10 }
      ],
      extraSvgAfter: locked
        ? '<line x1="188" y1="146" x2="188" y2="220" stroke="#237A4B" stroke-width="2.2" stroke-dasharray="4 2"/><text x="196" y="186" font-size="11" font-weight="800" fill="#237A4B">终点对齐</text>'
        : '',
      state: local.s7CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s7]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s7Pick = b.dataset.s7; local.feedback = null; render(); });
    });
    bindHint(mainEl, 7);

    const ready = (local.s7CR.transfers || []).length >= 7 && Boolean(local.s7Pick);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: (local.s7CR.transfers || []).length < 7 ? '请先把三角形 3 条边和正方形 4 条边分别转移到下方直线' : '请选择围栏比较结果',
      onCheck: () => {
        const triOk = verifyBaselineSet(local.s7CR, 'bTri', 28, ['tAB', 'tBC', 'tCA'], 160, false);
        const sqOk = verifyBaselineSet(local.s7CR, 'bSq', 28, ['sDE', 'sEF', 'sFG', 'sGD'], 160, false);
        const ok = triOk && sqOk && local.s7Pick === '一样长';
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 两条基线终点刚好重合！', msg: '两条基线终点重合。不同形状的图形，周长可以相等。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查两个图形一整圈的转移长度', msg: '不要用看起来更大或者边数更多来判断。把两个图形的一整圈分别转移后再比。' };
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
        badgeKey: 'wave',
        kickerText: '第四单元第 04 课通关 · 《谁走的路程长》勋章已点亮',
        studentName: state.studentName,
        subText: '《谁走的路程长》学例题 · 理知识 · 做练习 8 关全通！',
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
      lessonSub: '第4课 · 谁走的路程长',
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
