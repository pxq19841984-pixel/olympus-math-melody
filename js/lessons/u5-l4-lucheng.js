// 第四单元 第4课：谁走的路程长（星象几何殿 · 乌拉尼亚守护，t05-l4）
// V2.2 Upgrade: 1-tap auto-gliding compass edge transfer (zero 3-mode toolbar friction!), bobbing floating bubbles
// that auto-dismiss when done, choices above canvas for 1-screen mobile visibility, 60fps alignment proof animations!

import { audio } from '../audio.js?v=212';
import { createLessonSession } from '../lesson-session.js?v=212';
import { buildRealisticCompassInnerSVG } from '../compass-ruler.js?v=212';
import {
  svgArc,
  renderFloatTip,
  svgCompareTrace,
  animateCompassGlide,
  animateCompassSweep,
  renderAlignedFrameSVG,
  animateSegmentsAlign
} from '../u4-ui.js?v=212';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=212';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 2;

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

export function mountUnit5Lesson4Lucheng(container, { state, onBack, onComplete, previewVictory = false }) {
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
    hintsOpen: {},

    // Step 0: 两只蚂蚁 (triDone: ['tAB',...], sqDone: ['sDE',...])
    s0Est: '',
    s0TriDone: [],
    s0SqDone: [],
    s0Pick: '',

    // Step 1: 可靠比较方法
    s1Pick: '',

    // Step 2: 校园导航的两条路 (blueIdx: 0..3, goldIdx: 0..3)
    s2BlueIdx: 0,
    s2GoldIdx: 0,
    s2Pick: '',

    // Step 3: 路程与时间
    s3Pick: '',

    // Step 4: 理知识 4 条判断
    s4Picks: ['', '', '', ''],

    // Step 5: 电子围栏边条 (s5Done: ['AB', ...])
    s5Done: [],

    // Step 6: 运输路径记录 (tap AB/BC/CD -> show true-length colored comparison bars under 甲/乙/丙!)
    s6CheckedSegs: [],
    s6Pick: '',

    // Step 7: 不同形状一样围栏吗 (s7TriDone, s7SqDone)
    s7TriDone: [],
    s7SqDone: [],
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

  if (local.schemaVer !== SCHEMA_VER) {
    local.schemaVer = SCHEMA_VER;
    local.s0Est = ''; local.s0TriDone = []; local.s0SqDone = []; local.s0Pick = '';
    local.s1Pick = '';
    local.s2BlueIdx = 0; local.s2GoldIdx = 0; local.s2Pick = '';
    local.s3Pick = '';
    local.s4Picks = ['', '', '', ''];
    local.s5Done = [];
    local.s6CheckedSegs = []; local.s6Pick = '';
    local.s7TriDone = []; local.s7SqDone = []; local.s7Pick = '';
  }
  if (!Array.isArray(local.s0TriDone)) local.s0TriDone = [];
  if (!Array.isArray(local.s0SqDone)) local.s0SqDone = [];
  if (!Array.isArray(local.s4Picks) || local.s4Picks.length < 4) local.s4Picks = ['', '', '', ''];
  if (!Array.isArray(local.s5Done)) local.s5Done = [];
  if (!Array.isArray(local.s6CheckedSegs)) local.s6CheckedSegs = [];
  if (!Array.isArray(local.s7TriDone)) local.s7TriDone = [];
  if (!Array.isArray(local.s7SqDone)) local.s7SqDone = [];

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

  // Reusable perimeter transfer renderer for Step 0 (160 vs 180) and Step 7 (160 vs 160)
  function renderPerimeterCompare({
    mainEl, footerEl, stepIdx, stem, hintText,
    triEdges, sqEdges, triPts, sqPts,
    triDoneArr, sqDoneArr, requireEst, estVal, onSetEst,
    pickVal, onSetPick, correctAns, successHead, successMsg, wrongMsg,
    triLabel, sqLabel, equalHighlight
  }) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['三角形更长', '正方形更长', '一样长'];
    const totalDone = triDoneArr.length + sqDoneArr.length;
    const allDone = triDoneArr.length === triEdges.length && sqDoneArr.length === sqEdges.length;
    const BASE_X = 32, Y_TRI = 148, Y_SQ = 192;

    const buildSegments = (edges, doneIds, y, col) => {
      let cx = BASE_X;
      return doneIds.map((id) => {
        const e = edges.find((x) => x.id === id);
        if (!e) return '';
        const x1 = cx;
        const x2 = cx + e.len;
        cx = x2;
        return `
          <path d="${svgArc(x1, y, e.len, -26, 22)}" fill="none" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2.5"/>
          <line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="${x2.toFixed(1)}" cy="${y}" r="3.4" fill="${col}" stroke="#FFFDF8" stroke-width="1.2"/>
        `;
      }).join('');
    };

    const triEndX = BASE_X + triDoneArr.reduce((s, id) => s + (triEdges.find((e) => e.id === id)?.len || 0), 0);
    const sqEndX = BASE_X + sqDoneArr.reduce((s, id) => s + (sqEdges.find((e) => e.id === id)?.len || 0), 0);
    const canTapEdges = (!requireEst || Boolean(estVal)) && !locked;

    let topTip = '';
    if (!locked && !allDone) {
      if (requireEst && !estVal) {
        topTip = '';
      } else {
        topTip = renderFloatTip(requireEst ? '第二步' : '第一步', `点发光的边搬到下方直线（已搬 ${totalDone}/7 边）`, { noArrow: true });
      }
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${stem}</h1>
      <div class="duo-stage" style="gap:7px;">
        ${requireEst && !estVal ? `
          <div class="duo-method-card b2-card-breathe" style="gap:6px;">
            <div class="b2-inline-step-head">
              <span class="b2-float-tag">第一步</span>
              <span>先估计，谁的路程更长？</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
              ${opts.map((v) => `<button class="b1-pill" data-est="${v}" type="button" style="font-size:12.5px;">${v}</button>`).join('')}
            </div>
          </div>
        ` : `
          <div class="duo-method-card ${allDone && !pickVal && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <span style="font-size:13px;font-weight:800;color:#172B46;">${requireEst ? '尺规验证后，哪条更长？' : '围栏长度比较结果：'}</span>
              ${requireEst && estVal ? `<span style="font-size:11px;font-weight:700;color:#64748B;">估计：${estVal}</span>` : ''}
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
              ${opts.map((v) => {
                let cls = pickVal === v ? 'is-sel' : '';
                if (checked && pickVal === v) cls = v === correctAns ? 'is-ok' : 'is-err';
                return `<button class="b1-pill ${cls}" data-pick="${v}" type="button" style="font-size:12.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
              }).join('')}
            </div>
          </div>
        `}

        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 212" role="img" aria-label="周长转移到直线比较">
              <!-- Top shapes: Triangle & Square -->
              ${triEdges.map((e) => {
                const used = triDoneArr.includes(e.id);
                const pulse = canTapEdges && !used;
                return `
                  <g data-edge="tri:${e.id}" style="cursor:${pulse ? 'pointer' : 'default'};">
                    ${pulse ? `<line class="b2-blue-breathe" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="#2563EB" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${used ? '#237A4B' : '#2C6AA0'}" stroke-width="3.2" stroke-linecap="round"/>
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="transparent" stroke-width="24" stroke-linecap="round"/>
                    ${used ? `<text x="${e.lx}" y="${e.ly}" text-anchor="middle" font-size="11" font-weight="900" fill="#237A4B">✓</text>` : ''}
                  </g>
                `;
              }).join('')}
              ${sqEdges.map((e) => {
                const used = sqDoneArr.includes(e.id);
                const pulse = canTapEdges && !used;
                return `
                  <g data-edge="sq:${e.id}" style="cursor:${pulse ? 'pointer' : 'default'};">
                    ${pulse ? `<line class="b2-blue-breathe" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="#2563EB" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${used ? '#237A4B' : '#C88D2A'}" stroke-width="3.2" stroke-linecap="round"/>
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="transparent" stroke-width="24" stroke-linecap="round"/>
                    ${used ? `<text x="${e.lx}" y="${e.ly}" text-anchor="middle" font-size="11" font-weight="900" fill="#237A4B">✓</text>` : ''}
                  </g>
                `;
              }).join('')}

              ${[...triPts, ...sqPts].map((p) => `
                <circle cx="${p.x}" cy="${p.y}" r="3.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.2" pointer-events="none"/>
                <text x="${p.x + (p.dx || 0)}" y="${p.y + (p.dy || 0)}" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" pointer-events="none">${p.lbl}</text>
              `).join('')}

              <line x1="16" y1="112" x2="304" y2="112" stroke="#E4D7BE" stroke-width="1.1"/>

              <!-- Left alignment guide -->
              <line x1="${BASE_X}" y1="126" x2="${BASE_X}" y2="204" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3.5 3"/>
              <text x="${BASE_X}" y="122" text-anchor="middle" font-size="10" font-weight="800" fill="#64748B">起点对齐</text>

              <!-- Two comparison baselines -->
              <text x="${BASE_X + 6}" y="${Y_TRI - 10}" font-size="10.5" font-weight="800" fill="#2C6AA0">${triLabel}（${triDoneArr.length}/${triEdges.length}）</text>
              <line x1="${BASE_X}" y1="${Y_TRI}" x2="294" y2="${Y_TRI}" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
              ${buildSegments(triEdges, triDoneArr, Y_TRI, '#2C6AA0')}

              <text x="${BASE_X + 6}" y="${Y_SQ - 10}" font-size="10.5" font-weight="800" fill="#9A6312">${sqLabel}（${sqDoneArr.length}/${sqEdges.length}）</text>
              <line x1="${BASE_X}" y1="${Y_SQ}" x2="294" y2="${Y_SQ}" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
              ${buildSegments(sqEdges, sqDoneArr, Y_SQ, '#C88D2A')}

              <!-- Clear endpoint alignment proof once all 7 edges transferred -->
              ${allDone ? (equalHighlight ? `
                <line x1="${triEndX}" y1="${Y_TRI - 10}" x2="${triEndX}" y2="${Y_SQ + 10}" stroke="#237A4B" stroke-width="2" stroke-dasharray="3.5 2.5"/>
                <text x="${triEndX + 8}" y="${(Y_TRI + Y_SQ) / 2 + 4}" font-size="11" font-weight="900" fill="#237A4B">终点重合</text>
              ` : `
                <line x1="${triEndX}" y1="${Y_TRI - 8}" x2="${triEndX}" y2="${Y_SQ + 8}" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3.5 2.5"/>
                <line x1="${triEndX}" y1="${Y_SQ}" x2="${sqEndX}" y2="${Y_SQ}" stroke="#E04638" stroke-width="4.4" stroke-linecap="round"/>
                <text x="${sqEndX + 8}" y="${Y_SQ + 4}" font-size="10.5" font-weight="900" fill="#E04638">多出一段</text>
              `) : ''}

              <path id="p-live-arc" d="" fill="none" stroke="#94A3B8" stroke-width="1.7" stroke-dasharray="3.5 3"/>
              <g id="p-compass-layer" pointer-events="none"></g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="p-undo" type="button" ${totalDone === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="p-reset" type="button" ${totalDone === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[stepIdx], hintText) : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-est]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); onSetEst(b.dataset.est); render(); });
    });
    mainEl.querySelectorAll('[data-pick]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); onSetPick(b.dataset.pick); local.feedback = null; render(); });
    });
    mainEl.querySelectorAll('[data-edge]').forEach((el) => {
      el.addEventListener('click', () => {
        if (!canTapEdges) return;
        const [grp, eid] = el.dataset.edge.split(':');
        const isTri = grp === 'tri';
        const doneArr = isTri ? triDoneArr : sqDoneArr;
        if (doneArr.includes(eid)) return;
        const e = (isTri ? triEdges : sqEdges).find((x) => x.id === eid);
        if (!e) return;
        audio.tap();
        const startX = isTri ? triEndX : sqEndX;
        const targetY = isTri ? Y_TRI : Y_SQ;
        const edgeAng = (Math.atan2(e.y2 - e.y1, e.x2 - e.x1) * 180) / Math.PI;
        const layer = mainEl.querySelector('#p-compass-layer');
        const arcEl = mainEl.querySelector('#p-live-arc');
        animateCompassGlide(animState, layer, { cx: e.x1, cy: e.y1, r: e.len, ang: edgeAng }, { cx: startX, cy: targetY, r: e.len, ang: 0 }, { width: 320, height: 212, duration: 300 }, () => {
          animateCompassSweep(animState, layer, arcEl, startX, targetY, e.len, -26, 16, { width: 320, height: 212, duration: 220 }, () => {
            doneArr.push(eid);
            local.feedback = null;
            render();
          });
        });
      });
    });
    mainEl.querySelector('#p-undo')?.addEventListener('click', () => {
      audio.tap();
      if (sqDoneArr.length > 0) sqDoneArr.pop();
      else if (triDoneArr.length > 0) triDoneArr.pop();
      render();
    });
    mainEl.querySelector('#p-reset')?.addEventListener('click', () => {
      audio.tap();
      triDoneArr.length = 0;
      sqDoneArr.length = 0;
      local.feedback = null;
      render();
    });
    bindHint(mainEl, stepIdx);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: allDone && Boolean(pickVal) && (!requireEst || Boolean(estVal)),
      missingMsg: requireEst && !estVal ? '请先点选你的估计' : (!allDone ? '请点亮并搬完两个图形的全部 7 条边' : '请选择验证后的结论'),
      onCheck: () => {
        const ok = allDone && pickVal === correctAns;
        recordResult(stepIdx, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: successHead, msg: successMsg };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看下方两条对齐直线的终点', msg: wrongMsg };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 0: 两只蚂蚁的环形路线 (Tri=160 vs Sq=180)
  function renderStep0(mainEl, footerEl) {
    renderPerimeterCompare({
      mainEl, footerEl, stepIdx: 0,
      stem: '两只蚂蚁分别沿三角形和正方形走一圈。把各边搬到直线比一比，谁的路程长？',
      hintText: '走一圈的路程就是所有边长度的和。把各边依次搬到下方直线上，起点对齐再比终点。',
      triEdges: [
        { id: 'tAB', x1: 42, y1: 92, x2: 102, y2: 92, len: 60, lx: 72, ly: 104 },
        { id: 'tBC', x1: 102, y1: 92, x2: 72, y2: 52, len: 50, lx: 96, ly: 70 },
        { id: 'tCA', x1: 72, y1: 52, x2: 42, y2: 92, len: 50, lx: 48, ly: 70 }
      ],
      sqEdges: [
        { id: 'sDE', x1: 196, y1: 48, x2: 241, y2: 48, len: 45, lx: 218, ly: 42 },
        { id: 'sEF', x1: 241, y1: 48, x2: 241, y2: 93, len: 45, lx: 252, ly: 74 },
        { id: 'sFG', x1: 241, y1: 93, x2: 196, y2: 93, len: 45, lx: 218, ly: 105 },
        { id: 'sGD', x1: 196, y1: 93, x2: 196, y2: 48, len: 45, lx: 185, ly: 74 }
      ],
      triPts: [{ x: 42, y: 92, lbl: 'A', dx: -10, dy: 4 }, { x: 102, y: 92, lbl: 'B', dx: 10, dy: 4 }, { x: 72, y: 52, lbl: 'C', dy: -8 }],
      sqPts: [{ x: 196, y: 48, lbl: 'D', dx: -10, dy: -4 }, { x: 241, y: 48, lbl: 'E', dx: 10, dy: -4 }, { x: 241, y: 93, lbl: 'F', dx: 10, dy: 10 }, { x: 196, y: 93, lbl: 'G', dx: -10, dy: 10 }],
      triDoneArr: local.s0TriDone, sqDoneArr: local.s0SqDone,
      requireEst: true, estVal: local.s0Est, onSetEst: (v) => { local.s0Est = v; },
      pickVal: local.s0Pick, onSetPick: (v) => { local.s0Pick = v; },
      correctAns: '正方形更长',
      successHead: '✦ 验证完成！正方形周长更长！',
      successMsg: '三角形三边和正方形四边都搬到了起点对齐的直线上，正方形路线的终点更远，所以它更长。',
      wrongMsg: '起点对齐后，金色正方形路线多出了一段红线，说明正方形更长哦。',
      triLabel: '三角形路线', sqLabel: '正方形路线', equalHighlight: false
    });
  }

  // Step 1: 哪一种比较方法可靠
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = [
      { id: 'A', text: 'A. 只比较两个图形各自最长的一条边。' },
      { id: 'B', text: 'B. 把全部边首尾相接搬到起点对齐的直线上，再比终点。' },
      { id: 'C', text: 'C. 图形的边越多，它的周长一定越长。' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用尺规比较两个不规则图形的周长，哪种作法能保证正确？</h1>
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
          local.feedback = { ok: true, head: '✦ 方法选得很准确！', msg: '每个图形的所有边都要参与比较。把长度首尾相接转移到同起点的直线上，可以直接看出谁更长。' };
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

  // Step 2: 校园导航的两条路 (Choices ABOVE canvas + ordered 1-tap transfer!)
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const BLUE = [
      { id: 'b1', x1: 58, y1: 80, x2: 106, y2: 16, len: 80 },
      { id: 'b2', x1: 106, y1: 16, x2: 154, y2: 80, len: 80 },
      { id: 'b3', x1: 154, y1: 80, x2: 228, y2: 80, len: 74 }
    ]; // sum = 234
    const GOLD = [
      { id: 'g1', x1: 58, y1: 80, x2: 58, y2: 100, len: 20 },
      { id: 'g2', x1: 58, y1: 100, x2: 228, y2: 100, len: 170 },
      { id: 'g3', x1: 228, y1: 100, x2: 228, y2: 80, len: 20 }
    ]; // sum = 210
    const BASE_X = 24, Y_B = 152, Y_G = 194;
    const allDone = local.s2BlueIdx >= 3 && local.s2GoldIdx >= 3;

    const buildRoute = (segs, count, y, col) => {
      let cx = BASE_X;
      return segs.slice(0, count).map((s) => {
        const x1 = cx, x2 = cx + s.len;
        cx = x2;
        return `
          <path d="${svgArc(x1, y, s.len, -24, 20)}" fill="none" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2.5"/>
          <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="${x2}" cy="${y}" r="3.4" fill="${col}" stroke="#FFFDF8" stroke-width="1.2"/>
        `;
      }).join('');
    };
    const bEndX = BASE_X + BLUE.slice(0, local.s2BlueIdx).reduce((s, e) => s + e.len, 0);
    const gEndX = BASE_X + GOLD.slice(0, local.s2GoldIdx).reduce((s, e) => s + e.len, 0);

    const topTip = !locked && !allDone
      ? renderFloatTip('第一步', `按从 S 到 T 顺序点发光路段（已搬 ${local.s2BlueIdx + local.s2GoldIdx}/6 段）`, { arrowPct: 30 })
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">从 S 到 T 有蓝、金两条路。按顺序把各段搬到直线，哪条更短？</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card ${allDone && !local.s2Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">路程较短的是：</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${['蓝线', '金线'].map((v) => {
              let cls = local.s2Pick === v ? 'selected' : '';
              if (checked && local.s2Pick === v) cls = v === '金线' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s2="${v}" type="button" style="min-height:42px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}较短</button>`;
            }).join('')}
          </div>
        </div>

        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 214" role="img" aria-label="校园导航两条折线比较">
              <!-- Prominent aligned location icons & red labels: S 教室 (left) & T 实验室 (right) -->
              <g pointer-events="none">
                <!-- S 教室 crisp classroom icon -->
                <g transform="translate(31, 57)">
                  <polygon points="0,-10 -10,-2 10,-2" fill="#D97706" stroke="#92400E" stroke-width="1" stroke-linejoin="round"/>
                  <rect x="-8" y="-2" width="16" height="11" rx="1" fill="#FFFDF8" stroke="#1E4E8C" stroke-width="1.2"/>
                  <rect x="-5" y="1" width="10" height="5.5" rx="0.8" fill="#1E5F47"/>
                  <line x1="-3" y1="3.5" x2="3" y2="3.5" stroke="#FEF3C7" stroke-width="1" stroke-linecap="round"/>
                </g>
                <text x="31" y="81" text-anchor="middle" font-size="10.5" font-weight="900" fill="#C93B2B">S 教室</text>

                <!-- T 实验室 crisp science flask icon (closer to red dot T, exact same Y alignment!) -->
                <g transform="translate(254, 57)">
                  <rect x="-3.2" y="-9.5" width="6.4" height="3.2" rx="0.8" fill="#0F766E"/>
                  <path d="M -2.6 -6.5 L -2.6 -2 L -8.2 7.5 Q -8.8 9 -7 9 L 7 9 Q 8.8 9 8.2 7.5 L 2.6 -2 L 2.6 -6.5 Z" fill="#E0F2FE" stroke="#0F766E" stroke-width="1.2" stroke-linejoin="round"/>
                  <path d="M -5.4 3.5 L 5.4 3.5 L 7.6 7.8 Q 8 8.6 6.8 8.6 L -6.8 8.6 Q -8 8.6 -7.6 7.8 Z" fill="#10B981"/>
                  <circle cx="-1.5" cy="5.8" r="1.1" fill="#ECFDF5"/>
                  <circle cx="2" cy="1" r="1.2" fill="#34D399"/>
                </g>
                <text x="254" y="81" text-anchor="middle" font-size="10.5" font-weight="900" fill="#C93B2B">T 实验室</text>
              </g>

              <!-- Blue route S->P->Q->T -->
              ${BLUE.map((s, i) => {
                const done = i < local.s2BlueIdx;
                const isNext = i === local.s2BlueIdx && !locked;
                return `
                  <g data-s2-seg="b:${i}" style="cursor:${isNext ? 'pointer' : 'default'};" pointer-events="${isNext ? 'all' : 'none'}">
                    ${isNext ? `<line class="b2-blue-breathe" x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="#2563EB" stroke-width="12" stroke-linecap="round"/>` : ''}
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${done ? '#237A4B' : '#2563EB'}" stroke-width="3" stroke-linecap="round"/>
                    ${isNext ? `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="30" stroke-linecap="round"/>` : ''}
                  </g>
                `;
              }).join('')}

              <!-- Gold route S->U->V->T (extra-large 52x52 invisible hit pads on short SU & VT!) -->
              ${GOLD.map((s, i) => {
                const done = i < local.s2GoldIdx;
                const isNext = i === local.s2GoldIdx && !locked;
                const isShortVert = s.id === 'g1' || s.id === 'g3';
                return `
                  <g data-s2-seg="g:${i}" style="cursor:${isNext ? 'pointer' : 'default'};" pointer-events="${isNext ? 'all' : 'none'}">
                    ${isNext ? `<line class="b2-blue-breathe" x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="#C88D2A" stroke-width="13" stroke-linecap="round"/>` : ''}
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${done ? '#237A4B' : '#C88D2A'}" stroke-width="3" stroke-dasharray="5 3" stroke-linecap="round"/>
                    ${isNext ? (isShortVert
                      ? `<rect x="${s.x1 - 26}" y="64" width="52" height="54" rx="12" fill="transparent"/>`
                      : `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="32" stroke-linecap="round"/>`
                    ) : ''}
                  </g>
                `;
              }).join('')}

              <!-- Map points -->
              ${[
                { x: 58, y: 80, lbl: '', dx: 0, dy: 0 },
                { x: 106, y: 16, lbl: 'P', dx: 11, dy: 4 },
                { x: 154, y: 80, lbl: 'Q', dx: 0, dy: -10 },
                { x: 228, y: 80, lbl: '', dx: 0, dy: 0 },
                { x: 58, y: 100, lbl: 'U', dx: -11, dy: 10 },
                { x: 228, y: 100, lbl: 'V', dx: 11, dy: 10 }
              ].map((p) => `
                <circle cx="${p.x}" cy="${p.y}" r="${p.lbl ? 3.6 : 4.4}" fill="${p.lbl ? '#173257' : '#C93B2B'}" stroke="#FFFDF8" stroke-width="1.4" pointer-events="none"/>
                ${p.lbl ? `<text x="${p.x + p.dx}" y="${p.y + p.dy}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#172B46" pointer-events="none">${p.lbl}</text>` : ''}
              `).join('')}

              <line x1="16" y1="118" x2="304" y2="118" stroke="#E4D7BE" stroke-width="1.1"/>
              <line x1="${BASE_X}" y1="130" x2="${BASE_X}" y2="206" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3.5 3"/>

              <text x="${BASE_X + 6}" y="${Y_B - 10}" font-size="10.5" font-weight="800" fill="#2563EB">蓝线（${local.s2BlueIdx}/3）</text>
              <line x1="${BASE_X}" y1="${Y_B}" x2="296" y2="${Y_B}" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
              ${buildRoute(BLUE, local.s2BlueIdx, Y_B, '#2563EB')}

              <text x="${BASE_X + 6}" y="${Y_G - 10}" font-size="10.5" font-weight="800" fill="#9A6312">金线（${local.s2GoldIdx}/3）</text>
              <line x1="${BASE_X}" y1="${Y_G}" x2="296" y2="${Y_G}" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
              ${buildRoute(GOLD, local.s2GoldIdx, Y_G, '#C88D2A')}

              ${allDone ? `
                <line x1="${gEndX}" y1="${Y_B - 8}" x2="${gEndX}" y2="${Y_G + 8}" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3.5 2.5"/>
                <line x1="${gEndX}" y1="${Y_B}" x2="${bEndX}" y2="${Y_B}" stroke="#E04638" stroke-width="4.4" stroke-linecap="round"/>
                <text x="${bEndX + 6}" y="${Y_B + 4}" font-size="10" font-weight="900" fill="#E04638">多出一段</text>
                <text x="${gEndX + 8}" y="${Y_G + 4}" font-size="10" font-weight="900" fill="#237A4B">终点更靠左</text>
              ` : ''}

              <path id="s2-live-arc" d="" fill="none" stroke="#94A3B8" stroke-width="1.7" stroke-dasharray="3.5 3"/>
              <g id="s2-compass-layer" pointer-events="none"></g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s2-undo" type="button" ${local.s2BlueIdx + local.s2GoldIdx === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s2-reset" type="button" ${local.s2BlueIdx + local.s2GoldIdx === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '比较的是沿两条折线走过的所有路段总长度，按箭头顺序一段段搬到下方直线即可。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s2]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s2Pick = b.dataset.s2; local.feedback = null; render(); });
    });
    mainEl.querySelectorAll('[data-s2-seg]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        const [grp, idxStr] = el.dataset.s2Seg.split(':');
        const idx = Number(idxStr);
        const isBlue = grp === 'b';
        if (isBlue && idx !== local.s2BlueIdx) return;
        if (!isBlue && idx !== local.s2GoldIdx) return;
        const s = isBlue ? BLUE[idx] : GOLD[idx];
        audio.tap();
        const startX = isBlue ? bEndX : gEndX;
        const targetY = isBlue ? Y_B : Y_G;
        const ang = (Math.atan2(s.y2 - s.y1, s.x2 - s.x1) * 180) / Math.PI;
        const layer = mainEl.querySelector('#s2-compass-layer');
        const arcEl = mainEl.querySelector('#s2-live-arc');
        animateCompassGlide(animState, layer, { cx: s.x1, cy: s.y1, r: s.len, ang }, { cx: startX, cy: targetY, r: s.len, ang: 0 }, { width: 320, height: 214, duration: 290 }, () => {
          animateCompassSweep(animState, layer, arcEl, startX, targetY, s.len, -24, 16, { width: 320, height: 214, duration: 200 }, () => {
            if (isBlue) local.s2BlueIdx += 1;
            else local.s2GoldIdx += 1;
            local.feedback = null;
            render();
          });
        });
      });
    });
    mainEl.querySelector('#s2-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s2GoldIdx > 0) local.s2GoldIdx -= 1;
      else if (local.s2BlueIdx > 0) local.s2BlueIdx -= 1;
      render();
    });
    mainEl.querySelector('#s2-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s2BlueIdx = 0; local.s2GoldIdx = 0; local.feedback = null; render();
    });
    bindHint(mainEl, 2);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: allDone && Boolean(local.s2Pick),
      missingMsg: !allDone ? '请按顺序把蓝线 3 段和金线 3 段全部搬到下方直线' : '请选择较短的路线',
      onCheck: () => {
        const ok = allDone && local.s2Pick === '金线';
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 金线路程更短！',
            msg: '因为两条路线展开后从同一条虚线起点对齐出发：蓝线 3 段拼完后终点更靠右（还多出红色这一截），金线 3 段拼完后终点更靠左，所以金线的总路程更短！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看下方拉直后的两条终点', msg: '蓝线末端比金线多出一段红色，说明金线终点更靠左、总路程更短哦。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 3: 路程与行走时间 (Choices ABOVE figure!)
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['比12秒长', '比12秒短', '等于12秒'];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">同一机器人以相同速度沿甲、乙路线行走，甲用了 12 秒，乙用时怎样？</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="duo-method-card ${!local.s3Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">乙路线用时与 12 秒相比：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${opts.map((v) => {
              let cls = local.s3Pick === v ? 'selected' : '';
              if (checked && local.s3Pick === v) cls = v === '比12秒长' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:44px;font-size:13.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 112" role="img" aria-label="甲乙路线尺规比较结果示意">
              <line x1="42" y1="22" x2="42" y2="98" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3.5 3"/>
              <text x="42" y="15" text-anchor="middle" font-size="10" font-weight="800" fill="#64748B">起点对齐</text>
              <text x="20" y="45" font-size="12" font-weight="900" fill="#2C6AA0">甲</text>
              <line x1="42" y1="41" x2="196" y2="41" stroke="#2C6AA0" stroke-width="4.2" stroke-linecap="round"/>
              <circle cx="42" cy="41" r="3.8" fill="#173257"/><circle cx="196" cy="41" r="4" fill="#2C6AA0"/>
              <text x="206" y="45" font-size="11" font-weight="800" fill="#2C6AA0">12 秒</text>

              <text x="20" y="86" font-size="12" font-weight="900" fill="#C88D2A">乙</text>
              <line x1="42" y1="82" x2="236" y2="82" stroke="#C88D2A" stroke-width="4.2" stroke-linecap="round"/>
              ${locked ? `
                <line x1="196" y1="32" x2="196" y2="92" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3.5 3"/>
                <line x1="196" y1="82" x2="236" y2="82" stroke="#E04638" stroke-width="4.6" stroke-linecap="round"/>
                <text x="244" y="86" font-size="11" font-weight="900" fill="#E04638">更长</text>
              ` : ''}
              <circle cx="42" cy="82" r="3.8" fill="#173257"/><circle cx="236" cy="82" r="4" fill="#C88D2A"/>
            </svg>
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '速度相同时，路程越长，需要的时间就越长。') : ''}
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
          local.feedback = { ok: true, head: '✦ 推理准确！', msg: '乙的路程更长，速度相同，所以用时比 12 秒长。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '先看图比较甲乙两条路程谁更长', msg: '图中乙的线段明显更长，速度相同，走更长的路需要更多时间。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 4: 理知识｜怎样用尺规比较路程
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
      <div class="duo-stage" style="gap:7px;">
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
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '关注每条路线实际走过的所有路段，以及起点对齐比较终点的方法。') : ''}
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
          local.feedback = { ok: true, head: '✦ 全部判断正确！', msg: '把每条路线所有路段首尾相接转移到同起点直线上，不重不漏，再比终点远近。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的那条说法', msg: '注意起终点相同不代表走过的路程相同；周长需要包含全部边。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 5: 做练习 1/3 电子围栏边条 (1-tap edge pills -> smooth compass glide onto ray E->F!)
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const EDGES = [
      { id: 'AB', x1: 86, y1: 26, x2: 152, y2: 26, len: 66, col: '#2C6AA0', mx: 119, my: 16 },
      { id: 'BC', x1: 152, y1: 26, x2: 182, y2: 66, len: 50, col: '#C88D2A', mx: 185, my: 44 },
      { id: 'CD', x1: 182, y1: 66, x2: 116, y2: 66, len: 66, col: '#2C6AA0', mx: 149, my: 81 },
      { id: 'DA', x1: 116, y1: 66, x2: 86, y2: 26, len: 50, col: '#C88D2A', mx: 84, my: 48 }
    ];
    const E = { x: 28, y: 138 };
    const allDone = local.s5Done.length === 4;
    let curX = E.x;
    const placedHtml = local.s5Done.map((id) => {
      const e = EDGES.find((x) => x.id === id);
      if (!e) return '';
      const x1 = curX, x2 = curX + e.len;
      curX = x2;
      return `
        <path d="${svgArc(x1, E.y, e.len, -26, 20)}" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3.5 3"/>
        <line x1="${x1}" y1="${E.y}" x2="${x2}" y2="${E.y}" stroke="${e.col}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${x2}" cy="${E.y}" r="3.6" fill="${e.col}" stroke="#FFFDF8" stroke-width="1.3"/>
        <text x="${(x1 + x2) / 2}" y="${E.y - 10}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${e.col}">${e.id}</text>
      `;
    }).join('');

    const topTip = !locked && !allDone
      ? renderFloatTip('第一步', `点蓝色标签依次搬运 4 条边（已搬 ${local.s5Done.length}/4 条）`, { noArrow: true })
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">给平行四边形模型装一圈边条。依次点四条边，搬到下方直线拼出周长 EF。</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 172" role="img" aria-label="平行四边形电子围栏边条">
              ${EDGES.map((e) => {
                const used = local.s5Done.includes(e.id);
                const pulse = !used && !locked;
                return `
                  <g data-s5-edge="${e.id}" style="cursor:${pulse ? 'pointer' : 'default'};">
                    ${pulse ? `<line class="b2-blue-breathe" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="#2563EB" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${used ? '#237A4B' : e.col}" stroke-width="3.2" stroke-linecap="round"/>
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="transparent" stroke-width="24" stroke-linecap="round"/>
                  </g>
                `;
              }).join('')}

              ${[
                { x: 86, y: 26, lbl: 'A', dx: -11, dy: -4 },
                { x: 152, y: 26, lbl: 'B', dx: 11, dy: -4 },
                { x: 182, y: 66, lbl: 'C', dx: 11, dy: 9 },
                { x: 116, y: 66, lbl: 'D', dx: -11, dy: 9 }
              ].map((p) => `
                <circle cx="${p.x}" cy="${p.y}" r="3.6" fill="#173257" stroke="#FFFDF8" stroke-width="1.3" pointer-events="none"/>
                <text x="${p.x + p.dx}" y="${p.y + p.dy}" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" pointer-events="none">${p.lbl}</text>
              `).join('')}

              <!-- Clickable edge pills -->
              ${EDGES.map((e) => {
                const used = local.s5Done.includes(e.id);
                const pulse = !used && !locked;
                return `
                  <g data-s5-edge="${e.id}" style="cursor:${pulse ? 'pointer' : 'default'};">
                    <rect x="${e.mx - 20}" y="${e.my - 12}" width="40" height="24" rx="12" fill="transparent"/>
                    <g class="${pulse ? 'b2-pill-breathe' : ''}">
                      <rect x="${e.mx - 15}" y="${e.my - 9}" width="30" height="18" rx="9" fill="${used ? '#EFFAF3' : '#EFF6FF'}" stroke="${used ? '#237A4B' : '#2563EB'}" stroke-width="1.4"/>
                      <text x="${e.mx}" y="${e.my + 3.5}" text-anchor="middle" font-size="10" font-weight="900" fill="${used ? '#237A4B' : '#1D4ED8'}">${used ? '✓' : e.id}</text>
                    </g>
                  </g>
                `;
              }).join('')}

              <line x1="16" y1="100" x2="304" y2="100" stroke="#E4D7BE" stroke-width="1.1"/>
              <line x1="${E.x}" y1="${E.y}" x2="294" y2="${E.y}" stroke="#CBD5E1" stroke-width="2.2" stroke-linecap="round"/>
              ${placedHtml}
              <circle cx="${E.x}" cy="${E.y}" r="4.2" fill="#173257" stroke="#FFFDF8" stroke-width="1.4"/>
              <text x="${E.x}" y="${E.y + 18}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">E</text>
              ${allDone ? `
                <circle cx="${curX}" cy="${E.y}" r="4.8" fill="#237A4B" stroke="#FFFDF8" stroke-width="1.5"/>
                <text x="${curX}" y="${E.y + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#237A4B">F</text>
              ` : ''}

              <path id="s5-live-arc" d="" fill="none" stroke="#94A3B8" stroke-width="1.7" stroke-dasharray="3.5 3"/>
              <g id="s5-compass-layer" pointer-events="none"></g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s5-undo" type="button" ${local.s5Done.length === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s5-reset" type="button" ${local.s5Done.length === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '每一段都要从上一段终点接续；四条边各搬一次，正好围成完整周长。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s5-edge]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        const id = el.dataset.s5Edge;
        if (local.s5Done.includes(id)) return;
        const e = EDGES.find((x) => x.id === id);
        if (!e) return;
        audio.tap();
        const ang = (Math.atan2(e.y2 - e.y1, e.x2 - e.x1) * 180) / Math.PI;
        const layer = mainEl.querySelector('#s5-compass-layer');
        const arcEl = mainEl.querySelector('#s5-live-arc');
        animateCompassGlide(animState, layer, { cx: e.x1, cy: e.y1, r: e.len, ang }, { cx: curX, cy: E.y, r: e.len, ang: 0 }, { width: 320, height: 172, duration: 300 }, () => {
          animateCompassSweep(animState, layer, arcEl, curX, E.y, e.len, -26, 16, { width: 320, height: 172, duration: 200 }, () => {
            local.s5Done.push(id);
            local.feedback = null;
            render();
          });
        });
      });
    });
    mainEl.querySelector('#s5-undo')?.addEventListener('click', () => { audio.tap(); local.s5Done.pop(); render(); });
    mainEl.querySelector('#s5-reset')?.addEventListener('click', () => { audio.tap(); local.s5Done = []; local.feedback = null; render(); });
    bindHint(mainEl, 5);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: allDone,
      missingMsg: '请依次点亮并搬完平行四边形的 4 条边',
      onCheck: () => {
        const ok = allDone;
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 电子围栏边条 EF 制作成功！', msg: '你获得了一条与平行四边形周长等长的线段 EF。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 6: 做练习 2/3 运输路径记录 (Tap AB / BC / CD -> true-length colored bars under 甲/乙/丙!)
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const ROUTE = [
      { id: 'AB', idx: 0, x1: 66, y1: 60, x2: 116, y2: 60, len: 50, col: '#2C6AA0', bg: '#EFF6FF', mx: 91, my: 74 },
      { id: 'BC', idx: 1, x1: 116, y1: 60, x2: 140, y2: 28, len: 40, col: '#C88D2A', bg: '#FFFBEB', mx: 113, my: 38 },
      { id: 'CD', idx: 2, x1: 140, y1: 28, x2: 200, y2: 28, len: 60, col: '#1F9D63', bg: '#ECFDF5', mx: 170, my: 16 }
    ];
    const CANDS = [
      { id: '甲', y: 112, ticks: [66, 116, 176, 216] }, // 50, 60, 40
      { id: '乙', y: 156, ticks: [66, 116, 156, 216] }, // 50, 40, 60 (EXACT MATCH!)
      { id: '丙', y: 200, ticks: [66, 106, 156, 216] }  // 40, 50, 60
    ];
    const shown = new Set(local.s6CheckedSegs || []);
    const allShown = shown.has('AB') && shown.has('BC') && shown.has('CD');

    let topTip = '';
    if (!locked && !allShown) {
      if (!shown.has('AB')) {
        topTip = renderFloatTip('第一步', '点蓝色 AB，放到下方比一比', { arrowPct: 30 });
      } else if (!shown.has('BC')) {
        topTip = renderFloatTip('第二步', '再点金色 BC，比一比第二段', { arrowPct: 40 });
      } else {
        topTip = renderFloatTip('第三步', '再点绿色 CD，比一比第三段', { arrowPct: 54 });
      }
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">小车沿 A→B→C→D 行驶，哪条直线按先后顺序拼出了这三段？</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card ${allShown && !local.s6Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">顺序完全一致的是：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${CANDS.map((c) => {
              let cls = local.s6Pick === c.id ? 'selected' : '';
              if (checked && local.s6Pick === c.id) cls = c.id === '乙' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s6="${c.id}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${c.id}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 226" role="img" aria-label="运输路径顺序直观对照">
              <!-- Original polyline A->B->C->D (clickable AB / BC / CD) -->
              ${ROUTE.map((s) => {
                const isOn = shown.has(s.id);
                const isNext = !locked && (
                  (s.id === 'AB' && !shown.has('AB')) ||
                  (s.id === 'BC' && shown.has('AB') && !shown.has('BC')) ||
                  (s.id === 'CD' && shown.has('AB') && shown.has('BC') && !shown.has('CD'))
                );
                return `
                  <g data-s6-seg="${s.id}" style="cursor:${locked ? 'default' : 'pointer'};">
                    ${isNext ? `<line class="b2-blue-breathe" x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${s.col}" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${s.col}" stroke-width="${isOn ? 4.4 : 3.4}" stroke-linecap="round"/>
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="26" stroke-linecap="round"/>
                    <g class="${isNext ? 'b2-pill-breathe' : ''}">
                      <rect x="${s.mx - 14}" y="${s.my - 9.5}" width="28" height="17" rx="8.5" fill="${isOn ? s.col : s.bg}" stroke="${s.col}" stroke-width="1.2"/>
                      <text x="${s.mx}" y="${s.my - 0.8}" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="900" fill="${isOn ? '#FFFFFF' : s.col}">${s.id}</text>
                    </g>
                  </g>
                `;
              }).join('')}
              ${[
                { x: 66, y: 60, lbl: 'A', dx: 0, dy: 15 },
                { x: 116, y: 60, lbl: 'B', dx: 11, dy: 8 },
                { x: 140, y: 28, lbl: 'C', dx: -10, dy: -6 },
                { x: 200, y: 28, lbl: 'D', dx: 11, dy: 4 }
              ].map((p) => `
                <circle cx="${p.x}" cy="${p.y}" r="3.6" fill="#173257" stroke="#FFFDF8" stroke-width="1.3" pointer-events="none"/>
                <text x="${p.x + p.dx}" y="${p.y + p.dy}" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" pointer-events="none">${p.lbl}</text>
              `).join('')}

              <!-- Crisp red mini car positioned at start point A facing right along A->B -->
              <g transform="translate(45, 47)" pointer-events="none">
                <ellipse cx="0" cy="11.5" rx="13" ry="2.2" fill="rgba(23,43,70,0.14)"/>
                <path d="M -11 5 L -9.5 0.5 Q -8.5 -3 -5 -3 L 3 -3 Q 6.5 -3 8.2 0.8 L 11.5 2.5 Q 13 3.2 13 5.5 L 13 8.5 Q 13 10 11.5 10 L -11 10 Q -12.5 10 -12.5 8.5 L -12.5 6.2 Q -12.5 5 -11 5 Z" fill="#E04638" stroke="#9F241A" stroke-width="1.1" stroke-linejoin="round"/>
                <path d="M -7 2 L -5.5 -1.4 L 2.5 -1.4 L 5.8 2 Z" fill="#DBEAFE" stroke="#9F241A" stroke-width="0.8" stroke-linejoin="round"/>
                <line x1="-1.2" y1="-1.4" x2="-1.2" y2="2" stroke="#9F241A" stroke-width="0.8"/>
                <circle cx="11.5" cy="5.5" r="1.4" fill="#FDE047"/>
                <circle cx="-6.8" cy="10" r="3.1" fill="#1E293B" stroke="#FFFDF8" stroke-width="0.9"/>
                <circle cx="-6.8" cy="10" r="1.2" fill="#CBD5E1"/>
                <circle cx="6.8" cy="10" r="3.1" fill="#1E293B" stroke="#FFFDF8" stroke-width="0.9"/>
                <circle cx="6.8" cy="10" r="1.2" fill="#CBD5E1"/>
              </g>

              <line x1="16" y1="86" x2="304" y2="86" stroke="#E4D7BE" stroke-width="1.1"/>

              <!-- Three candidate lines 甲/乙/丙 with vertical dashed tick guides & true-length colored comparison bars underneath -->
              ${CANDS.map((c) => {
                const hi = local.s6Pick === c.id;
                const isWinnerLocked = locked && c.id === '乙';
                const grayCol = isWinnerLocked ? '#237A4B' : (hi ? '#475569' : '#94A3B8');
                const tickLabels = ['A', 'B', 'C', 'D'];
                // Prevent visual collision on 丙 where blue AB (len 50) extends 10px past B(106) into gold BC (106..146)
                const abOverflowsB = shown.has('AB') && (c.ticks[0] + 50 > c.ticks[1] + 1);
                const bcBarY = (abOverflowsB && shown.has('BC')) ? c.y + 14.5 : c.y + 9;
                const guideBot = (abOverflowsB && shown.has('BC')) ? c.y + 18 : c.y + 15;

                return `
                  <g pointer-events="none">
                    <!-- Subtle highlight pill behind winning row after check -->
                    ${isWinnerLocked ? `<rect x="20" y="${c.y - 16}" width="286" height="34" rx="8" fill="rgba(35,122,75,0.08)" stroke="#237A4B" stroke-width="1" stroke-dasharray="3 2.5"/>` : ''}
                    <!-- Row label 甲/乙/丙 -->
                    <text x="44" y="${c.y + 4}" text-anchor="end" font-size="12.5" font-weight="900" fill="${isWinnerLocked ? '#237A4B' : (hi ? '#1E4E8C' : '#475569')}">${c.id}</text>
                    <!-- Vertical dashed drop-lines at each dot A/B/C/D for instant alignment check -->
                    ${c.ticks.map((tx, ti) => `
                      <line x1="${tx}" y1="${c.y - 2}" x2="${tx}" y2="${guideBot}" stroke="#CBD5E1" stroke-width="1.1" stroke-dasharray="2.5 2.5"/>
                      <text x="${tx}" y="${c.y - 8}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#64748B">${tickLabels[ti]}</text>
                    `).join('')}
                    <!-- Candidate gray segmented line -->
                    <line x1="${c.ticks[0]}" y1="${c.y}" x2="${c.ticks[3]}" y2="${c.y}" stroke="${grayCol}" stroke-width="3" stroke-linecap="round"/>
                    ${c.ticks.map((tx) => `<circle cx="${tx}" cy="${c.y}" r="3.4" fill="${grayCol}" stroke="#FFFDF8" stroke-width="1.2"/>`).join('')}

                    <!-- True-length colored comparison bars underneath: AB=50 (blue), BC=40 (gold), CD=60 (green) -->
                    ${shown.has('AB') ? `
                      <line x1="${c.ticks[0]}" y1="${c.y + 9}" x2="${c.ticks[0] + 50}" y2="${c.y + 9}" stroke="#2C6AA0" stroke-width="3.6" stroke-linecap="butt"/>
                      <circle cx="${c.ticks[0] + 50}" cy="${c.y + 9}" r="2.2" fill="#2C6AA0"/>
                    ` : ''}
                    ${shown.has('BC') ? `
                      <line x1="${c.ticks[1]}" y1="${bcBarY}" x2="${c.ticks[1] + 40}" y2="${bcBarY}" stroke="#C88D2A" stroke-width="3.6" stroke-linecap="butt"/>
                      <circle cx="${c.ticks[1] + 40}" cy="${bcBarY}" r="2.2" fill="#C88D2A"/>
                    ` : ''}
                    ${shown.has('CD') ? `
                      <line x1="${c.ticks[2]}" y1="${c.y + 9}" x2="${c.ticks[2] + 60}" y2="${c.y + 9}" stroke="#1F9D63" stroke-width="3.6" stroke-linecap="butt"/>
                      <circle cx="${c.ticks[2] + 60}" cy="${c.y + 9}" r="2.2" fill="#1F9D63"/>
                    ` : ''}

                    ${isWinnerLocked ? `<text x="230" y="${c.y + 4}" font-size="10.5" font-weight="900" fill="#237A4B">✓ 全对齐</text>` : ''}
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s6-reset" type="button" ${shown.size === 0 ? 'disabled' : ''}>清除对比</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '依次点击上方的 AB、BC、CD，看看哪一条灰线下面的蓝、金、绿三段都刚好与虚线对齐！') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s6]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s6Pick = b.dataset.s6; local.feedback = null; render(); });
    });
    mainEl.querySelectorAll('[data-s6-seg]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const sid = el.dataset.s6Seg;
        const idx = local.s6CheckedSegs.indexOf(sid);
        if (idx >= 0) local.s6CheckedSegs.splice(idx, 1);
        else local.s6CheckedSegs.push(sid);
        render();
      });
    });
    mainEl.querySelector('#s6-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s6CheckedSegs = [];
      render();
    });
    bindHint(mainEl, 6);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s6Pick),
      missingMsg: '请选择顺序一致的直线（可先点 AB、BC、CD 核对）',
      onCheck: () => {
        const ok = local.s6Pick === '乙';
        recordResult(6, ok);
        local.s6CheckedSegs = ['AB', 'BC', 'CD'];
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 顺序完全吻合！选乙！',
            msg: '看下方对照：只有乙的蓝（AB）、金（BC）、绿（CD）三段全部与灰线上的 A、B、C、D 虚线端点严丝合缝对齐！甲的第 2 段偏长、第 3 段偏短；丙的第 1 段偏短、第 2 段偏长。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '看看蓝、金、绿三段哪一行全对齐',
            msg: '已经把真实的 AB、BC、CD 长度放在每行灰线下方了：只有乙的三段全部刚好对齐到虚线端点哦！'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 7: 做练习 3/3 不同形状，一样的围栏吗 (Tri=160 vs Sq=160 -> 一样长!)
  function renderStep7(mainEl, footerEl) {
    renderPerimeterCompare({
      mainEl, footerEl, stepIdx: 7,
      stem: '三角形和正方形展区各围一圈围栏，哪个更长？依次点各边搬到直线验证。',
      hintText: '形状和边数不同，不代表周长不同。把两个图形的所有边搬到起点对齐的直线上比一比终点。',
      triEdges: [
        { id: 'tAB', x1: 42, y1: 92, x2: 102, y2: 92, len: 60, lx: 72, ly: 104 },
        { id: 'tBC', x1: 102, y1: 92, x2: 72, y2: 52, len: 50, lx: 96, ly: 70 },
        { id: 'tCA', x1: 72, y1: 52, x2: 42, y2: 92, len: 50, lx: 48, ly: 70 }
      ],
      sqEdges: [
        { id: 'sDE', x1: 198, y1: 52, x2: 238, y2: 52, len: 40, lx: 218, ly: 45 },
        { id: 'sEF', x1: 238, y1: 52, x2: 238, y2: 92, len: 40, lx: 249, ly: 74 },
        { id: 'sFG', x1: 238, y1: 92, x2: 198, y2: 92, len: 40, lx: 218, ly: 104 },
        { id: 'sGD', x1: 198, y1: 92, x2: 198, y2: 52, len: 40, lx: 187, ly: 74 }
      ],
      triPts: [{ x: 42, y: 92, lbl: 'A', dx: -10, dy: 4 }, { x: 102, y: 92, lbl: 'B', dx: 10, dy: 4 }, { x: 72, y: 52, lbl: 'C', dy: -8 }],
      sqPts: [{ x: 198, y: 52, lbl: 'D', dx: -10, dy: -4 }, { x: 238, y: 52, lbl: 'E', dx: 10, dy: -4 }, { x: 238, y: 92, lbl: 'F', dx: 10, dy: 10 }, { x: 198, y: 92, lbl: 'G', dx: -10, dy: 10 }],
      triDoneArr: local.s7TriDone, sqDoneArr: local.s7SqDone,
      requireEst: false, estVal: '', onSetEst: () => {},
      pickVal: local.s7Pick, onSetPick: (v) => { local.s7Pick = v; },
      correctAns: '一样长',
      successHead: '✦ 两条基线终点刚好重合！',
      successMsg: '把三角形的 3 条边和正方形的 4 条边，从同一个起点依次首尾相接搬到直线上后，两条直线的终点完全重合，说明它们的总长度（周长）相等——图形形状和边数不同，周长也可以一样长！',
      wrongMsg: '看下方两条直线的绿色虚线，三角形和正方形的终点完全重合，说明一样长哦。',
      triLabel: '三角形围栏', sqLabel: '正方形围栏', equalHighlight: true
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
