// 第四单元 第1课：了解尺规作图（星象几何殿 · 乌拉尼亚守护，t05-l1）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 2 (8 mandatory screens)

import { audio } from '../audio.js?v=147';
import { createLessonSession } from '../lesson-session.js?v=147';
import {
  createEmptyCRState,
  mountCompassRuler,
  hasFullCircle,
  hasArcCoveringSpan,
  hasSegment,
  hasLineThrough,
  intervalCoverage
} from '../compass-ruler.js?v=147';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=147';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识无刻度直尺与圆规</span>',
  '★ 知识点 2：<span class="kp-text-gold">用无刻度直尺过两点画直线</span>',
  '★ 知识点 3：<span class="kp-text-gold">用圆规画圆弧与完整圆</span>',
  '★ 知识点 4：<span class="kp-text-gold">综合使用尺规作图</span>',
  '★ 理知识：<span class="kp-text-gold">归纳尺规的用途与限制</span>',
  '★ 做练习 · 圆形零件检查（<span class="kp-text-gold">圆心与开口</span>）',
  '★ 做练习 · 修复断开的圆弧（<span class="kp-text-gold">同心补圆</span>）',
  '★ 做练习 · 科技节徽章（<span class="kp-text-gold">同心圆与连线</span>）'
];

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

    s0Picks: ['', ''],
    s1CR: createEmptyCRState('ruler'),
    s2CR: createEmptyCRState('compass'),
    s3CR: createEmptyCRState('compass'),
    s4Picks: ['', '', ''],
    s5Pick: '',
    s6CR: createEmptyCRState('compass'),
    s7CR: createEmptyCRState('compass')
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l1',
    templeId: 't05',
    lessonTitle: '了解尺规作图',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '选对工具', '连接两点', '画弧与画圆', '制作小卫星标志',
      '理知识：尺规的用途', '圆形零件检查', '修复断开的圆弧', '科技节徽章'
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
    openNotesDialog('了解尺规作图', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">尺规作图的两件工具</div>
        <div>• <strong>无刻度直尺</strong>：没有刻度，不能读出厘米数，用来经过两点画直线或连成线段。</div>
        <div>• <strong>圆规</strong>：针尖固定、开口不变，笔尖转一周就是一个圆；圆弧是圆的一部分；圆规还能保留和复制线段长度。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">圆心与开口的关系</div>
        <div>• 针尖位置决定<strong>圆心（位置）</strong>；两脚开口决定<strong>圆的大小</strong>。</div>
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

  // Step 0: 选对工具
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { text: '(1) 经过两个点画一条直线。', ans: '无刻度直尺' },
      { text: '(2) 固定一个点，让笔尖绕它画一段圆弧。', ans: '圆规' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">尺规作图只使用无刻度直尺和圆规。下面两项任务分别应该使用哪种工具？</h1>
      <div class="duo-stage" style="gap:9px;">
        ${rows.map((r, i) => {
          const cur = local.s0Picks[i];
          const rowCls = checked ? (cur === r.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}" style="flex-direction:column;align-items:stretch;gap:8px;">
              <div class="b1-match-text">${r.text}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                ${['无刻度直尺', '圆规'].map((tool) => {
                  let pCls = '';
                  if (checked && cur === tool) pCls = tool === r.ans ? 'is-ok' : 'is-err';
                  else if (cur === tool) pCls = 'is-sel';
                  return `<button class="b1-pill ${pCls}" data-s0="${i}:${tool}" type="button" ${locked ? 'disabled' : ''}>${tool}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '直尺提供直边，圆规的两脚可以保持固定距离。') : ''}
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
    bindHint(mainEl, 0);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s0Picks.every(Boolean),
      missingMsg: '请为两项任务选择工具',
      onCheck: () => {
        const ok = rows.every((r, i) => local.s0Picks[i] === r.ans);
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 工具选择完全正确！', msg: '无刻度直尺用于画直线；圆规用于画圆、圆弧，还能保留线段的长度。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再区分一下两件工具的特点', msg: '想想哪种工具有一条直边，哪种工具的一只脚能固定不动。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 1: 在设计图上连接两点 (320x145, A=(65,95), B=(245,45), infinite straight line)
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用无刻度直尺经过 A、B 两点画一条直线。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '把直尺的直边对准两点，再画线。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 145,
      tools: ['ruler'],
      rulerMode: 'infinite',
      locked,
      showIntersectionTargets: false,
      points: [
        { id: 'A', x: 65, y: 95, label: 'A', labelDy: -10 },
        { id: 'B', x: 245, y: 45, label: 'B', labelDy: -10 }
      ],
      state: local.s1CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 1);

    const hasDrawn = (local.s1CR.segments || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasDrawn,
      missingMsg: '请先用无刻度直尺点击 A、B 两点画出直线',
      onCheck: () => {
        const ok = hasLineThrough(local.s1CR, 65, 95, 245, 45, 3.2);
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 直线画得又直又准！', msg: '经过两个不同的点，可以确定一条直线。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查一下直线位置', msg: '直线还没有经过 A、B 两点，重新对准它们。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 2: 让圆规画出弧和圆 (320x210, O=(160,105), P=(218,105), r=58)
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const matchingArcs = (local.s2CR.arcs || []).filter((a) => Math.hypot(a.cx - 160, a.cy - 105) <= 3.2 && Math.abs(a.r - 58) <= 2.5);
    const cov = intervalCoverage(matchingArcs.flatMap((a) => a.intervals || []));
    const arcMilestone = cov >= 60 && cov < 355;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">把圆规针尖固定在 O 点，笔尖从 P 点开始转动。先画一段弧，再继续画成一个完整的圆。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${arcMilestone && !locked ? `<div style="text-align:center;font-size:12.5px;font-weight:800;color:#237A4B;background:#EFFAF3;border:1px solid #B7E4C7;border-radius:10px;padding:6px 10px;">✦ 已经画出一段弧，继续转动画成一个完整的圆！</div>` : ''}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '画圆时，针尖的位置不变，两脚间的距离也不变。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 210,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      points: [
        { id: 'O', x: 160, y: 105, label: 'O', labelDx: -10, labelDy: -8 },
        { id: 'P', x: 218, y: 105, label: 'P', labelDx: 10, labelDy: -8 }
      ],
      state: local.s2CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 2);

    const hasArc = (local.s2CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc,
      missingMsg: '请先取 O、P 长度，把针尖放 O 点再转动笔尖画圆',
      onCheck: () => {
        const ok = hasFullCircle(local.s2CR, 160, 105, 58, { minCoverageDeg: 355 });
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 完整的圆画成啦！', msg: '圆弧是圆的一部分。针尖固定、开口不变，笔尖转一周就是一个圆。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '圆还没有闭合哦', msg: '还缺一段弧，或针尖没有对准 O。保留已有弧，再补画。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 3: 制作小卫星标志 (320x190, O=(160,80), P=(202,80) r=42, A=(110,157), B=(210,157))
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用尺规完成卫星标志：以 O 为圆心、经过 P 点画圆，再用直尺连接圆心 O 和两个支架点 A、B。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '圆形部分交给圆规，直线部分交给直尺。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 190,
      tools: ['compass', 'ruler'],
      rulerMode: 'segment',
      locked,
      showIntersectionTargets: false,
      extraSvgBefore: '<text x="12" y="18" font-size="11" font-weight="800" fill="#64748B">卫星标志</text>',
      points: [
        { id: 'O', x: 160, y: 80, label: 'O', labelDx: -10, labelDy: -8 },
        { id: 'P', x: 202, y: 80, label: 'P', labelDx: 10, labelDy: -8 },
        { id: 'A', x: 110, y: 157, label: 'A', labelDy: 16 },
        { id: 'B', x: 210, y: 157, label: 'B', labelDy: 16 }
      ],
      state: local.s3CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 3);

    const ready = (local.s3CR.arcs || []).length > 0 || (local.s3CR.segments || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请用圆规画圆，并用无刻度直尺连接 OA 和 OB',
      onCheck: () => {
        const okCircle = hasFullCircle(local.s3CR, 160, 80, 42, { minCoverageDeg: 352 });
        const okOA = hasSegment(local.s3CR, 160, 80, 110, 157, 4);
        const okOB = hasSegment(local.s3CR, 160, 80, 210, 157, 4);
        const ok = okCircle && okOA && okOB;
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 卫星标志绘制成功！', msg: '你用两种基本几何线条完成了自己的卫星标志！' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '还差一点就完成了', msg: '检查是否画完整的圆，并把 O 分别与 A、B 连接。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 4: 理知识｜尺规的用途 (B, A, A)
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const qs = [
      { stem: '(1) 无刻度直尺可以：', ans: 'B', opts: [{ id: 'A', text: 'A. 读出线段的厘米数' }, { id: 'B', text: 'B. 画直线' }] },
      { stem: '(2) 圆规画圆时：', ans: 'A', opts: [{ id: 'A', text: 'A. 针尖固定，开口保持不变' }, { id: 'B', text: 'B. 针尖跟着笔尖移动' }] },
      { stem: '(3) 圆规可以：', ans: 'A', opts: [{ id: 'A', text: 'A. 保留一条线段的长度' }, { id: 'B', text: 'B. 直接读出线段的厘米数' }] }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">选择正确的尺规作图方法。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${qs.map((q, i) => `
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
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '没有刻度不能读数；圆规两脚的距离可以固定。') : ''}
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
      missingMsg: '请完成全部 3 道选择',
      onCheck: () => {
        const ok = qs.every((q, i) => local.s4Picks[i] === q.ans);
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 全部答对！', msg: '无刻度直尺画直线；圆规画圆、圆弧，也能比较和复制长度。尺规作图不靠直接读出长度数字。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的那一题', msg: '逐条判断工具真正能做什么，不要把它当成有刻度的测量尺。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 5: 做练习 1/3 圆形零件检查
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['一样大', '第一个更大', '第二个更大'];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">加工师傅要画两个圆。两个圆规的开口一样大，只改变针尖的位置。画出的两个圆大小会怎样？</h1>
      <div class="duo-stage" style="gap:10px;">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          ${opts.map((o) => {
            let cls = '';
            if (checked && local.s5Pick === o) cls = o === '一样大' ? 'correct' : 'wrong';
            else if (local.s5Pick === o) cls = 'selected';
            return `<button class="duo-seg-btn ${cls}" data-s5="${o}" type="button" style="min-height:48px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${o}</button>`;
          }).join('')}
        </div>
        ${locked ? `
          <div class="cr-canvas-frame" style="padding:6px;">
            <svg viewBox="0 0 320 116" width="100%" height="auto" aria-label="同开口不同圆心的两个等大圆演示">
              <circle cx="95" cy="58" r="42" fill="rgba(200,141,42,0.08)" stroke="#C88D2A" stroke-width="2.2"/>
              <circle cx="95" cy="58" r="3.5" fill="#173257"/>
              <line x1="95" y1="58" x2="137" y2="58" stroke="#2C6AA0" stroke-width="1.6" stroke-dasharray="3 2"/>
              <text x="95" y="109" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">圆心 1</text>

              <circle cx="225" cy="58" r="42" fill="rgba(200,141,42,0.08)" stroke="#C88D2A" stroke-width="2.2"/>
              <circle cx="225" cy="58" r="3.5" fill="#173257"/>
              <line x1="225" y1="58" x2="267" y2="58" stroke="#2C6AA0" stroke-width="1.6" stroke-dasharray="3 2"/>
              <text x="225" y="109" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">圆心 2（开口相同，大小一样）</text>
            </svg>
          </div>
        ` : ''}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '圆规的开口决定了从圆心到圆上各点的距离。') : ''}
      </div>
    `;
    mainEl.querySelectorAll('[data-s5]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s5Pick = b.dataset.s5;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 5);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s5Pick),
      missingMsg: '请选择你的判断',
      onCheck: () => {
        const ok = local.s5Pick === '一样大';
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 判断准确！', msg: '只移动针尖，不改变开口，两个圆大小相同。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再想想什么决定圆的大小', msg: '圆心的位置与圆的大小不是一回事。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 6: 做练习 2/3 修复断开的圆弧 (320x175, O=(160,85), P=(212,85), r=52, pre-drawn bottom 0..180)
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下面的圆只画出了一部分。用圆规补全它，不能改变原来弧的大小。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '利用已经标好的 O、P 确定开口，保持针尖不动。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 175,
      tools: ['compass'],
      locked,
      showIntersectionTargets: false,
      staticArcs: [{ cx: 160, cy: 85, r: 52, startDeg: 0, endDeg: 180, color: '#1D3557', width: 2.5 }],
      points: [
        { id: 'O', x: 160, y: 85, label: 'O', labelDx: -10, labelDy: -8 },
        { id: 'P', x: 212, y: 85, label: 'P', labelDx: 10, labelDy: -8 }
      ],
      state: local.s6CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 6);

    const hasArc = (local.s6CR.arcs || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: hasArc,
      missingMsg: '请先取 O、P 长度，以 O 为针尖补全上半圆弧',
      onCheck: () => {
        const ok = hasArcCoveringSpan(local.s6CR, 160, 85, 52, 180, 360, 175);
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 圆弧完美接上了！', msg: '原有弧和补画的弧属于同一个圆。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查一下补画的圆弧', msg: '看看新弧能否与旧弧接上；针尖和开口都需要与旧弧一致。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // Step 7: 做练习 3/3 科技节徽章 (320x205, O=(155,103), C=(195,103) r=40, D=(225,103) r=70, seg CD)
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用尺规画一个徽章：以 O 为圆心，画一个经过 C 的圆和一个经过 D 的圆，再画线段 CD。</h1>
      <div class="duo-stage" style="gap:9px;">
        <div id="cr-host"></div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '两个圆的针尖相同，开口不同。画 CD 时换用直尺。') : ''}
      </div>
    `;
    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 205,
      tools: ['compass', 'ruler'],
      rulerMode: 'segment',
      locked,
      showIntersectionTargets: false,
      points: [
        { id: 'O', x: 155, y: 103, label: 'O', labelDx: -10, labelDy: -8 },
        { id: 'C', x: 195, y: 103, label: 'C', labelDy: -10 },
        { id: 'D', x: 225, y: 103, label: 'D', labelDx: 8, labelDy: -10 }
      ],
      state: local.s7CR,
      onStateChange: () => { local.feedback = null; render(); }
    });
    bindHint(mainEl, 7);

    const ready = (local.s7CR.arcs || []).length > 0 || (local.s7CR.segments || []).length > 0;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请画出经过 C 和 D 的两个圆，并用直尺连接 CD',
      onCheck: () => {
        const ok1 = hasFullCircle(local.s7CR, 155, 103, 40, { minCoverageDeg: 350 });
        const ok2 = hasFullCircle(local.s7CR, 155, 103, 70, { minCoverageDeg: 350 });
        const okCD = hasSegment(local.s7CR, 195, 103, 225, 103, 4);
        const ok = ok1 && ok2 && okCD;
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 科技节徽章完成了！', msg: '你用同一个圆心和不同开口画出了两个圆，还完成了线段连接。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '还有部分未完成哦', msg: '检查两个圆是否都经过指定点，以及 CD 是否连接了正确的端点。' };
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
