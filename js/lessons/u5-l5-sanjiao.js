// 第四单元 第5课：尺规作三角形（星象几何殿 · 乌拉尼亚守护，t05-l5）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 6 (8 mandatory screens)

import { audio } from '../audio.js?v=162';
import { createLessonSession } from '../lesson-session.js?v=162';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasArcCoveringAngles,
  hasArcCoveringSpan,
  hasSegment,
  hasMarkedPoint
} from '../compass-ruler.js?v=162';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=162';

const TOTAL_STEPS = 8;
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

export function mountUnit5Lesson5Sanjiao(container, { state, onBack, onComplete, previewVictory = false }) {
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

    s0CR: createEmptyCRState('compass'),
    s1Pick: '',
    s2Tab: 'long', // 'long' | 'short'
    s2LongCR: createEmptyCRState('compass'),
    s2ShortCR: createEmptyCRState('compass'),
    s2LongAns: '',
    s2ShortAns: '',
    s3CR: createEmptyCRState('compass'),
    s3Pick: '',
    s4Picks: ['', '', ''],
    s4Multi: [],
    s5CR: createEmptyCRState('compass'),
    s6CR: createEmptyCRState('compass'),
    s7CR: createEmptyCRState('compass')
  };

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

  // Step 0: 复制等边三角形徽章 (320x255, Ref len=70, D(112,215)->E(182,215), F(147, 154.38))
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const fY = 215 - 35 * SQRT3; // 154.38
    const cY = 100 - 35 * SQRT3; // 39.38
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">科技节需要一个和样图同样大的等边三角形徽章。请用尺规在底边上方作出它，保留作图痕迹。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '先画一条和样图边长相等的底边。第三个顶点到两个底边端点的距离应该怎样？分别以这两个端点为针尖画弧，就能找到满足条件的点。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 255,
      tools: ['compass', 'ruler'],
      allowTransfer: true,
      rulerMode: 'segment',
      locked,
      staticSegments: [
        { id: 'rAB', x1: 30, y1: 100, x2: 100, y2: 100, selectableEdge: true, color: '#2C6AA0' },
        { id: 'rBC', x1: 100, y1: 100, x2: 65, y2: cY, selectableEdge: true, color: '#2C6AA0' },
        { id: 'rCA', x1: 65, y1: cY, x2: 30, y2: 100, selectableEdge: true, color: '#2C6AA0' }
      ],
      baselines: [{ id: 'baseD', x1: 112, y1: 215, x2: 280, y2: 215, startId: 'D' }],
      points: [
        { id: 'A', x: 30, y: 100, label: 'A', labelDx: -10, labelDy: 6 },
        { id: 'B', x: 100, y: 100, label: 'B', labelDx: 10, labelDy: 6 },
        { id: 'C', x: 65, y: Number(cY.toFixed(2)), label: 'C', labelDy: -9 },
        { id: 'D', x: 112, y: 215, label: 'D', labelDy: 16, baselineId: 'baseD' }
      ],
      extraSvgAfter: locked
        ? `<polygon points="112,215 182,215 147,${fY.toFixed(2)}" fill="rgba(35,122,75,0.12)" stroke="#237A4B" stroke-width="3" stroke-linejoin="round"/>`
        : '',
      state: local.s0CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 0);

    const ready = (local.s0CR.arcs || []).length >= 2 && (local.s0CR.segments || []).length >= 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请先截取底边 DE，再分别以 D、E 为针尖向上画弧、点选上方交点并用直尺连边',
      onCheck: () => {
        const eOk = hasMarkedPoint(local.s0CR, 182, 215, 4);
        const fUpperOk = hasMarkedPoint(local.s0CR, 147, fY, 4.5);
        const fLower = hasMarkedPoint(local.s0CR, 147, 215 + 35 * SQRT3, 5);
        const arcDOk = hasArcCoveringAngles(local.s0CR, 112, 215, 70, [-60], { angleTol: 9 });
        const arcEOk = hasArcCoveringAngles(local.s0CR, 182, 215, 70, [-120], { angleTol: 9 });
        const segDF = hasSegment(local.s0CR, 112, 215, 147, fY, 4.5);
        const segEF = hasSegment(local.s0CR, 182, 215, 147, fY, 4.5);
        const ok = eOk && fUpperOk && arcDOk && arcEOk && segDF && segEF;
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 等边三角形徽章作出啦！', msg: '两条圆弧的交点到D、E的距离都等于已知边长，所以三条边等长。' };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: fLower && !fUpperOk ? '本题要求在底边上方完成图形哦' : '再检查底边、双弧交点和连边',
            msg: '检查底边是否复制了原边，两个圆弧是否使用了同一开口，并在真实交点处连接两边。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 1: 第三个顶点为什么在这里 (320x200, A(115,145), B(195,145), r=80, P=(155,75.72), Q=(115,65), R=(195,65))
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const pY = 145 - 40 * SQRT3; // 75.72
    const arcPath = (cx, cy, r, sDeg, eDeg) => {
      const s = (sDeg * Math.PI) / 180;
      const e = (eDeg * Math.PI) / 180;
      return `M ${(cx + r * Math.cos(s)).toFixed(2)} ${(cy + r * Math.sin(s)).toFixed(2)} A ${r} ${r} 0 0 1 ${(cx + r * Math.cos(e)).toFixed(2)} ${(cy + r * Math.sin(e)).toFixed(2)}`;
    };
    const pts = [
      { id: 'P', x: 155, y: pY, dx: 0, dy: -11 },
      { id: 'Q', x: 115, y: 65, dx: -11, dy: -8 },
      { id: 'R', x: 195, y: 65, dx: 11, dy: -8 }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">要以 AB 为一条边作等边三角形。分别以 A、B 为圆心，用等于 AB 的圆规开口画出两条弧。请选择能作为第三个顶点的点。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div class="cr-canvas-frame">
          <svg class="cr-svg" viewBox="0 0 320 200" role="img" aria-label="双弧交点与单弧上的点对比">
            <path d="${arcPath(115, 145, 80, -110, -35)}" fill="none" stroke="#C88D2A" stroke-width="2.2" stroke-linecap="round"/>
            <path d="${arcPath(195, 145, 80, -145, -70)}" fill="none" stroke="#2C6AA0" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="115" y1="145" x2="195" y2="145" stroke="#173257" stroke-width="2.8" stroke-linecap="round"/>
            ${locked ? `<line x1="115" y1="145" x2="155" y2="${pY.toFixed(2)}" stroke="#237A4B" stroke-width="2.4"/><line x1="195" y1="145" x2="155" y2="${pY.toFixed(2)}" stroke="#237A4B" stroke-width="2.4"/>` : ''}
            <circle cx="115" cy="145" r="4.2" fill="#173257" stroke="#FFF" stroke-width="1.5"/><text x="106" y="162" font-size="12" font-weight="800" fill="#172B46">A</text>
            <circle cx="195" cy="145" r="4.2" fill="#173257" stroke="#FFF" stroke-width="1.5"/><text x="198" y="162" font-size="12" font-weight="800" fill="#172B46">B</text>
            ${pts.map((pt) => {
              const sel = local.s1Pick === pt.id;
              const col = checked && sel ? (pt.id === 'P' ? '#237A4B' : '#C93B2B') : (sel ? '#C88D2A' : '#1E4E8C');
              return `
                <g data-s1="${pt.id}" style="cursor:${locked ? 'default' : 'pointer'};">
                  <circle cx="${pt.x}" cy="${pt.y.toFixed(2)}" r="16" fill="transparent"/>
                  ${sel ? `<circle cx="${pt.x}" cy="${pt.y.toFixed(2)}" r="9.5" fill="rgba(200,141,42,0.22)" stroke="${col}" stroke-width="1.6"/>` : ''}
                  <circle cx="${pt.x}" cy="${pt.y.toFixed(2)}" r="5" fill="${col}" stroke="#FFF" stroke-width="1.6"/>
                  <text x="${pt.x + pt.dx}" y="${(pt.y + pt.dy).toFixed(2)}" text-anchor="middle" font-size="12.5" font-weight="900" fill="${col}">${pt.id}</text>
                </g>
              `;
            }).join('')}
          </svg>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${['P', 'Q', 'R'].map((id) => {
            let cls = local.s1Pick === id ? 'selected' : '';
            if (checked && local.s1Pick === id) cls = id === 'P' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s1="${id}" type="button" style="min-height:44px;font-size:15px;" ${locked ? 'disabled' : ''}>${id} 点</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '第三个顶点必须同时满足“到A的距离等于AB”和“到B的距离等于AB”。') : ''}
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
      missingMsg: '请点击图上或下方的点选择第三个顶点',
      onCheck: () => {
        const ok = local.s1Pick === 'P';
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 选对了！P 是双弧交点！', msg: 'P在两条弧的交点上，AP、BP都等于AB，因此三边相等。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再看看它是不是同时落在两条弧上', msg: '你选的点可能只在其中一条弧上；要同时满足两条边的长度要求。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 2: 两种等腰三角形都能画吗 (320x270, dual-tab in same canvas: 长边作腰 90,90,40 vs 短边作腰 40,40,90)
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isLong = local.s2Tab === 'long';
    const cLongY = 161 - Math.sqrt(90 * 90 - 20 * 20); // 73.25

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下面给出长、短两条线段。分别尝试两种等腰三角形的作法：以长线段作腰、短线段作底；以短线段作腰、长线段作底。用圆规作弧，判断哪一种能围成三角形。</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="b1-tab-row">
          <button class="b1-tab-btn ${isLong ? 'is-active' : ''}" data-s2tab="long" type="button">① 长边作腰 ${local.s2LongAns ? `(${local.s2LongAns})` : ''}</button>
          <button class="b1-tab-btn ${!isLong ? 'is-active' : ''}" data-s2tab="short" type="button">② 短边作腰 ${local.s2ShortAns ? `(${local.s2ShortAns})` : ''}</button>
        </div>

        <div id="cr-host"></div>

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">
            当前任务「${isLong ? '长边作腰、短边作底' : '短边作腰、长边作底'}」能否围成三角形？
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${['能', '不能'].map((v) => {
              const cur = isLong ? local.s2LongAns : local.s2ShortAns;
              const expected = isLong ? '能' : '不能';
              let cls = cur === v ? 'is-sel' : '';
              if (checked && cur === v) cls = v === expected ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s2ans="${v}" type="button" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '先确定哪条边是底，哪条边需要出现两次。第三个顶点应同时在两条圆弧上。') : ''}
      </div>
    `;

    if (isLong) {
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 320,
        height: 270,
        tools: ['compass', 'ruler'],
        allowTransfer: true,
        rulerMode: 'segment',
        locked,
        staticSegments: [
          { id: 'longSeg', x1: 24, y1: 25, x2: 114, y2: 25, selectableEdge: true, color: '#C88D2A', label: '长线段', labelX: 142, labelY: 29 },
          { id: 'shortSeg', x1: 24, y1: 52, x2: 64, y2: 52, selectableEdge: true, color: '#2C6AA0', label: '短线段', labelX: 94, labelY: 56 }
        ],
        baselines: [{ id: 'bLong', x1: 140, y1: 161, x2: 260, y2: 161, startId: 'A1' }],
        points: [
          { id: 'L1', x: 24, y: 25, r: 3.5 }, { id: 'L2', x: 114, y: 25, r: 3.5 },
          { id: 'S1', x: 24, y: 52, r: 3.5 }, { id: 'S2', x: 64, y: 52, r: 3.5 },
          { id: 'A1', x: 140, y: 161, label: 'A', labelDy: 16, baselineId: 'bLong' }
        ],
        state: local.s2LongCR,
        onStateChange: () => { local.feedback = null; render(); }
      });
    } else {
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 320,
        height: 270,
        tools: ['compass'],
        allowTransfer: true,
        locked,
        staticSegments: [
          { id: 'longSeg', x1: 24, y1: 25, x2: 114, y2: 25, selectableEdge: true, color: '#C88D2A', label: '长线段', labelX: 142, labelY: 29 },
          { id: 'shortSeg', x1: 24, y1: 52, x2: 64, y2: 52, selectableEdge: true, color: '#2C6AA0', label: '短线段', labelX: 94, labelY: 56 }
        ],
        baselines: [{ id: 'bShort', x1: 115, y1: 161, x2: 270, y2: 161, startId: 'A2' }],
        points: [
          { id: 'L1', x: 24, y: 25, r: 3.5 }, { id: 'L2', x: 114, y: 25, r: 3.5 },
          { id: 'S1', x: 24, y: 52, r: 3.5 }, { id: 'S2', x: 64, y: 52, r: 3.5 },
          { id: 'A2', x: 115, y: 161, label: 'A', labelDy: 16, baselineId: 'bShort' }
        ],
        extraSvgAfter: locked
          ? '<line x1="155" y1="161" x2="165" y2="161" stroke="#C93B2B" stroke-width="4"/><text x="160" y="148" text-anchor="middle" font-size="10.5" font-weight="900" fill="#C93B2B">存在空隙，不相交</text>'
          : '',
        state: local.s2ShortCR,
        onStateChange: () => { local.feedback = null; render(); }
      });
    }

    mainEl.querySelectorAll('[data-s2tab]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s2Tab = b.dataset.s2tab; render(); });
    });
    mainEl.querySelectorAll('[data-s2ans]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        if (isLong) local.s2LongAns = b.dataset.s2ans;
        else local.s2ShortAns = b.dataset.s2ans;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 2);

    const ready = Boolean(local.s2LongAns && local.s2ShortAns);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请分别在「长边作腰」和「短边作腰」两个标签中作图并选择能否围成',
      onCheck: () => {
        // Tab 1: base 40 -> (180,161), arcs r=90 meeting at (160, 73.25), connected
        const longOk = hasMarkedPoint(local.s2LongCR, 180, 161, 4)
          && hasMarkedPoint(local.s2LongCR, 160, cLongY, 4.8)
          && hasSegment(local.s2LongCR, 140, 161, 160, cLongY, 5)
          && hasSegment(local.s2LongCR, 180, 161, 160, cLongY, 5)
          && local.s2LongAns === '能';
        // Tab 2: base 90 -> (205,161), opposing semicircles r=40 from (115,161) [-90..90] and (205,161) [90..270]
        const shortOk = hasMarkedPoint(local.s2ShortCR, 205, 161, 4)
          && hasArcCoveringSpan(local.s2ShortCR, 115, 161, 40, -90, 90, 140)
          && hasArcCoveringSpan(local.s2ShortCR, 205, 161, 40, 90, 270, 140)
          && local.s2ShortAns === '不能';
        const ok = longOk && shortOk;
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 两种情况全部验证清楚！', msg: '以长线段作腰能围成三角形；两条短线段的长度和小于长线段时，两圆弧不能相交，所以不能围成。' };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: !longOk ? '请检查「长边作腰」：复制短底、用长边画弧、点上方交点并连边' : '请检查「短边作腰」：复制长底、用短边在两端画相向半圆再判断',
            msg: '先检查两个圆规开口是不是所指定的腰长，再看两条弧是否能相交。不要把没有连上的形状当成三角形。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 3: 只有接触点，算三角形吗 (320x195, A(120,125), B(200,125) len=80, PQ=(25,25)-(65,25) len=40, tangent at (160,125))
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">三根相同粗细的直杆分别长4厘米、4厘米和8厘米。把8厘米的杆作底边，用两个短杆作另外两条边。这样的三根杆能围成三角形吗？先作图验证，再判断。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${['能围成', '不能围成'].map((v) => {
            let cls = local.s3Pick === v ? 'selected' : '';
            if (checked && local.s3Pick === v) cls = v === '不能围成' ? 'correct' : 'wrong';
            return `<button class="duo-seg-btn ${cls}" data-s3="${v}" type="button" style="min-height:46px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '三角形的三个顶点不能在同一条直线上。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 195,
      tools: ['compass', 'ruler'],
      rulerMode: 'segment',
      locked,
      staticSegments: [
        { id: 'PQ', x1: 25, y1: 25, x2: 65, y2: 25, selectableEdge: true, color: '#C88D2A', label: '短杆 4厘米', labelX: 108, labelY: 29 },
        { id: 'AB', x1: 120, y1: 125, x2: 200, y2: 125, color: '#173257', width: 2.8, label: '底边 8厘米', labelY: 145, intersectable: true }
      ],
      points: [
        { id: 'P', x: 25, y: 25, r: 3.5 }, { id: 'Q', x: 65, y: 25, r: 3.5 },
        { id: 'A', x: 120, y: 125, label: 'A', labelDx: -10, labelDy: 12 },
        { id: 'B', x: 200, y: 125, label: 'B', labelDx: 10, labelDy: 12 }
      ],
      state: local.s3CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => { audio.tap(); local.s3Pick = b.dataset.s3; local.feedback = null; render(); });
    });
    bindHint(mainEl, 3);

    const ready = (local.s3CR.arcs || []).length >= 2 && Boolean(local.s3Pick);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: (local.s3CR.arcs || []).length < 2 ? '请先取短杆长度，分别以 A、B 为针尖画相向半圆观察接触点' : '请选择能否围成',
      onCheck: () => {
        const arcA = hasArcCoveringSpan(local.s3CR, 120, 125, 40, -85, 85, 130);
        const arcB = hasArcCoveringSpan(local.s3CR, 200, 125, 40, 95, 265, 130);
        const ok = arcA && arcB && local.s3Pick === '不能围成';
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 发现了关键临界规律！', msg: '4+4=8，两条弧只在底边上的一点接触。没有围成三角形。三角形任意两边的长度之和必须大于第三边。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: !(arcA && arcB) ? '请分别以 A、B 为针尖、4厘米为开口画相向半圆' : '再看唯一的接触点落在了哪里', msg: '两条弧虽然接触，但看看它们的接触点在哪里，连接后有没有围出一个真正的三角形。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 4: 理知识｜用尺规作三角形 (A, A, B, multi A&B)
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
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">(4) 一个三角形周长是7厘米，其中一条边长3厘米，另外两条边的长度都是整厘米数。选出所有可能的另外两条边。</div>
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
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '第三个顶点到两个底边端点的距离分别等于另外两条边。三角形的任意两边之和要大于第三边；第4问还要保证三边总长度是7厘米。') : ''}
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
          local.feedback = { ok: true, head: '✦ 规律与应用全对！', msg: '先作一条底边，再根据另外两条边分别画圆弧，找到交点后连接。若两边长度和等于或小于第三边，就不能围成三角形。周长7厘米且有一条3厘米的三角形，整厘米边长组合可以是3、3、1，也可以是3、2、2。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的小题', msg: '检查第三个点是否同时满足两条边的长度，以及两条较短边之和是否大于最长边；周长条件也不能漏掉。' };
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

  // Step 5: 做练习 1/3 设计等腰窗花 (320x250, leg=70, base=60, A(110,195)->B(170,195), C(140, 131.75))
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const cY = 195 - Math.sqrt(70 * 70 - 30 * 30); // 131.75
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">根据给出的两条线段，用长线段作腰、短线段作底，作一个等腰三角形。把第三个顶点画在底边上方，保留作图痕迹。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '底边只用一次，腰要用同一开口分别从底边两端画弧。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 250,
      tools: ['compass', 'ruler'],
      allowTransfer: true,
      rulerMode: 'segment',
      locked,
      staticSegments: [
        { id: 'leg', x1: 24, y1: 27, x2: 94, y2: 27, selectableEdge: true, color: '#C88D2A', label: '长线段（腰）', labelX: 135, labelY: 31 },
        { id: 'base', x1: 24, y1: 53, x2: 84, y2: 53, selectableEdge: true, color: '#2C6AA0', label: '短线段（底）', labelX: 126, labelY: 57 }
      ],
      baselines: [{ id: 'rayA', x1: 110, y1: 195, x2: 280, y2: 195, startId: 'A' }],
      points: [
        { id: 'p1', x: 24, y: 27, r: 3.4 }, { id: 'p2', x: 94, y: 27, r: 3.4 },
        { id: 'p3', x: 24, y: 53, r: 3.4 }, { id: 'p4', x: 84, y: 53, r: 3.4 },
        { id: 'A', x: 110, y: 195, label: 'A', labelDy: 16, baselineId: 'rayA' }
      ],
      extraSvgAfter: locked
        ? `<polygon points="110,195 170,195 140,${cY.toFixed(2)}" fill="rgba(35,122,75,0.12)" stroke="#237A4B" stroke-width="2.8" stroke-linejoin="round"/>`
        : '',
      state: local.s5CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 5);

    const ready = (local.s5CR.arcs || []).length >= 2 && (local.s5CR.segments || []).length >= 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请截取短线段作底 AB，用长线段在 A、B 画弧，点选上方交点并连边',
      onCheck: () => {
        const bOk = hasMarkedPoint(local.s5CR, 170, 195, 4);
        const cOk = hasMarkedPoint(local.s5CR, 140, cY, 4.8);
        const sAC = hasSegment(local.s5CR, 110, 195, 140, cY, 5);
        const sBC = hasSegment(local.s5CR, 170, 195, 140, cY, 5);
        const ok = bOk && cOk && sAC && sBC;
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 等腰窗花三角形画成啦！', msg: '两条腰相等，底边符合给定长度，你作出了指定的等腰三角形。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查底边和两腰长度', msg: '检查底边有没有使用短线段，画两个弧时有没有使用长线段。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 6: 做练习 2/3 机器人三角支架设计图 (320x260, long=100, mid=80, short=60, A(105,205)->B(205,205), C=(141,157) OR (169,157)!)
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">机器人社团的一个三角形设计模型，需要三条边分别与图中的长、中、短三条线段等长。以长线段为底边，用尺规作出三角形，第三个顶点画在底边上方。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '等边、等腰三角形的两次开口常相同，但这次两条剩余的边不一样长，需要分别取长度。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 260,
      tools: ['compass', 'ruler'],
      allowTransfer: true,
      rulerMode: 'segment',
      locked,
      staticSegments: [
        { id: 'sL', x1: 24, y1: 25, x2: 124, y2: 25, selectableEdge: true, color: '#173257', label: '长（底边）', labelX: 160, labelY: 29 },
        { id: 'sM', x1: 24, y1: 51, x2: 104, y2: 51, selectableEdge: true, color: '#2C6AA0', label: '中', labelX: 120, labelY: 55 },
        { id: 'sS', x1: 24, y1: 77, x2: 84, y2: 77, selectableEdge: true, color: '#C88D2A', label: '短', labelX: 100, labelY: 81 }
      ],
      baselines: [{ id: 'rayA', x1: 105, y1: 205, x2: 290, y2: 205, startId: 'A' }],
      points: [
        { id: 'l1', x: 24, y: 25, r: 3.4 }, { id: 'l2', x: 124, y: 25, r: 3.4 },
        { id: 'm1', x: 24, y: 51, r: 3.4 }, { id: 'm2', x: 104, y: 51, r: 3.4 },
        { id: 's1', x: 24, y: 77, r: 3.4 }, { id: 's2', x: 84, y: 77, r: 3.4 },
        { id: 'A', x: 105, y: 205, label: 'A', labelDy: 16, baselineId: 'rayA' }
      ],
      state: local.s6CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 6);

    const ready = (local.s6CR.arcs || []).length >= 2 && (local.s6CR.segments || []).length >= 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请截取长线段作底 AB，再分别取中、短线段作弧找上方交点并连边',
      onCheck: () => {
        const bOk = hasMarkedPoint(local.s6CR, 205, 205, 4);
        const mirror1 = hasMarkedPoint(local.s6CR, 141, 157, 4.8)
          && hasSegment(local.s6CR, 105, 205, 141, 157, 5)
          && hasSegment(local.s6CR, 205, 205, 141, 157, 5);
        const mirror2 = hasMarkedPoint(local.s6CR, 169, 157, 4.8)
          && hasSegment(local.s6CR, 105, 205, 169, 157, 5)
          && hasSegment(local.s6CR, 205, 205, 169, 157, 5);
        const ok = bOk && (mirror1 || mirror2);
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 三角支架设计图验证通过！', msg: '三条边都符合给定样条，形状也通过了尺规验证。同一组边长可以在底边上方作出左右镜像的图形，它们同样大。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查两次画弧的开口是否分别对应中、短两段', msg: '找顶点时两次圆规开口要分别对应另外两条不同的边；不要沿用相同开口。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 7: 做练习 3/3 设计奥林匹斯三角徽章 (320x220, outer A(70,186), B(250,186), C(160,30.12), D(115,186), E(205,186) len=90, inner F(160,108.06))
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const cY = 186 - 90 * SQRT3; // 30.12
    const fY = 186 - 45 * SQRT3; // 108.06
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">图中已有一个等边三角形。在线段 DE 上，再作一个位于原三角形内部的等边三角形，保留圆弧痕迹，完成由大小两个等边三角形组成的徽章。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '要作等边三角形，三条边应等长。先把 DE 作为两次画弧的开口，找位于大三角形里面的交点。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 220,
      tools: ['compass', 'ruler'],
      rulerMode: 'segment',
      locked,
      staticSegments: [
        { id: 'AB', x1: 70, y1: 186, x2: 250, y2: 186, color: '#64748B', width: 2 },
        { id: 'BC', x1: 250, y1: 186, x2: 160, y2: cY, color: '#64748B', width: 2 },
        { id: 'CA', x1: 160, y1: cY, x2: 70, y2: 186, color: '#64748B', width: 2 },
        { id: 'DE', x1: 115, y1: 186, x2: 205, y2: 186, selectableEdge: true, color: '#C88D2A', width: 3.2 }
      ],
      points: [
        { id: 'A', x: 70, y: 186, label: 'A', labelDx: -10, labelDy: 10 },
        { id: 'B', x: 250, y: 186, label: 'B', labelDx: 10, labelDy: 10 },
        { id: 'C', x: 160, y: Number(cY.toFixed(2)), label: 'C', labelDy: -9 },
        { id: 'D', x: 115, y: 186, label: 'D', labelDy: 16, fill: '#C88D2A' },
        { id: 'E', x: 205, y: 186, label: 'E', labelDy: 16, fill: '#C88D2A' }
      ],
      extraSvgAfter: locked
        ? `<polygon points="70,186 250,186 160,${cY.toFixed(2)}" fill="rgba(200,141,42,0.08)" stroke="#C88D2A" stroke-width="2.4" stroke-linejoin="round"/><polygon points="115,186 205,186 160,${fY.toFixed(2)}" fill="rgba(35,122,75,0.16)" stroke="#237A4B" stroke-width="2.8" stroke-linejoin="round"/>`
        : '',
      state: local.s7CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 7);

    const ready = (local.s7CR.arcs || []).length >= 2 && (local.s7CR.segments || []).length >= 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请取 DE 长度分别以 D、E 为针尖向内画弧，点选内部交点并连结 DF、EF',
      onCheck: () => {
        const arcD = hasArcCoveringAngles(local.s7CR, 115, 186, 90, [-60], { angleTol: 9 });
        const arcE = hasArcCoveringAngles(local.s7CR, 205, 186, 90, [-120], { angleTol: 9 });
        const fOk = hasMarkedPoint(local.s7CR, 160, fY, 4.8);
        const sDF = hasSegment(local.s7CR, 115, 186, 160, fY, 5);
        const sEF = hasSegment(local.s7CR, 205, 186, 160, fY, 5);
        const ok = arcD && arcE && fOk && sDF && sEF;
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 奥林匹斯嵌套三角徽章完成！', msg: '你用同一种尺规作图方法，在大等边三角形里作出了一个小等边三角形。简单的几何规则可以不断组合成新的图案。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查圆弧开口与内部交点连边', msg: '检查小三角形的三个边是否都等于 DE，第三个顶点有没有落在大三角形内部。' };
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
