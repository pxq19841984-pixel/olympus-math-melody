// 综合实践：度量衡的故事（正义天平殿 · 忒弥斯守护，t04-l1）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 1 (8 mandatory screens)

import { audio } from '../audio.js?v=146';
import { createLessonSession } from '../lesson-session.js?v=146';
import { keypad } from '../keypad.js?v=146';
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
} from '../lesson-kit.js?v=146';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识度、量、衡三类测量</span>',
  '★ 知识点 2：<span class="kp-text-gold">体会不统一测量标准的差异</span>',
  '★ 知识点 3：<span class="kp-text-gold">不同标准下相同数值的含义</span>',
  '★ 知识点 4：<span class="kp-text-gold">统一度量衡的意义</span>',
  '★ 理知识：<span class="kp-text-gold">从测量到统一标准</span>',
  '★ 做练习 · 智能快递分拣（<span class="kp-text-gold">选择合适单位</span>）',
  '★ 做练习 · 机器人零件验收（<span class="kp-text-gold">数字与单位</span>）',
  '★ 做练习 · 我的度量衡调查小展板（<span class="kp-text-gold">综合实践</span>）'
];

export function mountUnit4Lesson1Duliangheng(container, { state, onBack, onComplete, previewVictory = false }) {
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

    // Step 0: 三种测量 (度/量/衡)
    s0Picks: ['', '', ''],

    // Step 1: 两个人的“手掌尺” (desk=240; melody=60 -> 4 spans, lele=80 -> 3 spans)
    s1ActiveRuler: 'melody', // 'melody' | 'lele'
    s1MelodySpans: 0,
    s1LeleSpans: 0,
    s1MelodyAns: '',
    s1LeleAns: '',
    s1Reason: '',

    // Step 2: 市场里的秤
    s2Pick: '',

    // Step 3: 从各地标准到统一标准 (multi: A, B, D)
    s3Picks: [],

    // Step 4: 理知识 (true, false, true)
    s4Picks: ['', '', ''],

    // Step 5: 智能快递分拣 (厘米, 毫升, 克)
    s5Picks: ['', '', ''],

    // Step 6: 机器人零件验收 (multi: A, B)
    s6Picks: [],

    // Step 7: 我的度量衡调查小展板
    s7Sources: [],      // multi: A, B
    s7Conc1: '',        // 'diff' | 'same'
    s7Conc2: '',        // 'comm' | 'change'
    s7Question: '',     // required >=5 chars or quick pick
    s7PosterReady: false
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't04-l1',
    templeId: 't04',
    lessonTitle: '度量衡的故事',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '三种测量', '手掌尺实验', '市场里的秤', '统一度量衡',
      '理知识：从测量到标准', '智能快递分拣', '机器人零件验收', '度量衡调查小展板'
    ],
    local,
    onRender: () => render(),
    onLeave: () => {
      stopAnimState(animState);
      onBack();
    },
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
    openNotesDialog('度量衡的故事', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">什么是“度、量、衡”？</div>
        <div>• <strong>度</strong>：测量长度（如厘米、毫米、米）。</div>
        <div>• <strong>量</strong>：测量容量（如毫升、升）。</div>
        <div>• <strong>衡</strong>：测量质量（如克、千克）。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">为什么要统一计量标准？</div>
        <div>• 同一物体用不同标准测量，得到的数值可能不同。</div>
        <div>• 统一单位能让测量结果可比较、可交流；统一的是标准，物体本身大小不变。</div>
        <div>• 调查计量历史时，要选择可查证来源的资料。</div>
      </div>
    `);
  }

  function finishLesson() {
    keypad.close();
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't04',
      lessonId: 't04-l1',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: true
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function bindHint(mainEl, stepIdx) {
    mainEl.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintsOpen[stepIdx] = true;
      render();
    });
  }

  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const items = [
      { text: '1. 工人测量桌面的长度。', ans: '度' },
      { text: '2. 店员测量一壶水的容量。', ans: '量' },
      { text: '3. 快递员称出包裹的质量。', ans: '衡' }
    ];
    const choices = ['度', '量', '衡'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">古人把长度、容量和质量的测量称为“度、量、衡”。把下面三件事与相应的测量类别配对。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${items.map((it, i) => {
          const cur = local.s0Picks[i];
          const rowCls = checked ? (cur === it.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}">
              <div class="b1-match-text">${it.text}</div>
              <div class="b1-pill-group">
                ${choices.map((c) => {
                  let pCls = '';
                  if (checked && cur === c) pCls = c === it.ans ? 'is-ok' : 'is-err';
                  else if (cur === c) pCls = 'is-sel';
                  return `<button class="b1-pill ${pCls}" data-s0="${i}:${c}" type="button" ${locked ? 'disabled' : ''}>${c}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '度对应长短，量对应能容纳多少，衡对应物体有多少质量。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s0]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const [idx, val] = b.dataset.s0.split(':');
        local.s0Picks[Number(idx)] = val;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 0);

    const ready = local.s0Picks.every(Boolean);
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: '请为三件事分别选择一个测量类别',
      onCheck: () => {
        const ok = items.every((it, i) => local.s0Picks[i] === it.ans);
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 全部配对正确！', msg: '度测长度，量测容量，衡测质量。今天，我们仍在使用这三类测量。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查一下标红的那件事', msg: '看看标红的那件事，它测的是长短、容量，还是质量？' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const active = local.s1ActiveRuler;
    const curSpans = active === 'melody' ? local.s1MelodySpans : local.s1LeleSpans;
    const maxSpans = active === 'melody' ? 4 : 3;
    const deskX0 = 36;
    const deskW = 240;

    // Render ruler strips cleanly at identical scale (60 vs 80)
    const drawSpans = (count, stepW, y, color, bg) => {
      let out = '';
      for (let i = 0; i < count; i += 1) {
        const x = deskX0 + i * stepW;
        out += `
          <rect x="${x + 1}" y="${y}" width="${stepW - 2}" height="22" rx="6" fill="${bg}" stroke="${color}" stroke-width="1.6"/>
          <path d="M ${x + 8} ${y + 11} L ${x + stepW - 8} ${y + 11}" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 2"/>
          <circle cx="${x + 7}" cy="${y + 11}" r="2.4" fill="${color}"/>
          <circle cx="${x + stepW - 7}" cy="${y + 11}" r="2.4" fill="${color}"/>
        `;
      }
      return out;
    };

    const bothDone = local.s1MelodySpans === 4 && local.s1LeleSpans === 3;
    let nextKey = null;
    if (bothDone && !checked && !locked && !local.activeBlankKey) {
      if (!local.s1MelodyAns) nextKey = 's1m';
      else if (!local.s1LeleAns) nextKey = 's1l';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${state.studentName} 和乐乐用各自一拃（一手拇指和小指张开时的距离）测同一条桌边。两人的一拃长度如图。请分别用两把手掌尺从桌边左端连续量到右端，再判断为什么结果不同。</h1>

      <div class="duo-stage" style="gap:9px;">
        <div class="cr-shell" style="gap:8px;">
          <div class="b1-tab-row">
            <button class="b1-tab-btn ${active === 'melody' ? 'is-active' : ''}" data-s1-ruler="melody" type="button" ${locked ? 'disabled' : ''}>
              🖐️ ${state.studentName}的手掌尺 ${local.s1MelodySpans === 4 ? '✓' : ''}
            </button>
            <button class="b1-tab-btn ${active === 'lele' ? 'is-active' : ''}" data-s1-ruler="lele" type="button" ${locked ? 'disabled' : ''}>
              🖐️ 乐乐的手掌尺 ${local.s1LeleSpans === 3 ? '✓' : ''}
            </button>
          </div>

          <div class="cr-canvas-frame">
            <svg class="cr-svg" viewBox="0 0 320 162" role="img" aria-label="手掌尺测量同一条桌边">
              <!-- Reference hand-span lengths (same scale, NO numbers!) -->
              <text x="16" y="21" font-size="10.5" font-weight="800" fill="#8C5918">${state.studentName}一拃</text>
              <rect x="78" y="9" width="60" height="16" rx="5" fill="#FDEBD0" stroke="#C88D2A" stroke-width="1.5"/>
              <text x="156" y="21" font-size="10.5" font-weight="800" fill="#1F588A">乐乐一拃</text>
              <rect x="206" y="9" width="80" height="16" rx="5" fill="#E1F0FB" stroke="#2C6AA0" stroke-width="1.5"/>

              <!-- Desk edge (exact logical width 240: x=36..276) -->
              <text x="36" y="47" font-size="10.5" font-weight="800" fill="#475569">桌边左端</text>
              <text x="276" y="47" text-anchor="end" font-size="10.5" font-weight="800" fill="#475569">桌边右端</text>
              <line x1="${deskX0}" y1="56" x2="${deskX0 + deskW}" y2="56" stroke="#6B4F2B" stroke-width="6" stroke-linecap="round"/>
              <line x1="${deskX0}" y1="50" x2="${deskX0}" y2="145" stroke="#B8A98E" stroke-width="1.2" stroke-dasharray="3 3"/>
              <line x1="${deskX0 + deskW}" y1="50" x2="${deskX0 + deskW}" y2="145" stroke="#B8A98E" stroke-width="1.2" stroke-dasharray="3 3"/>

              <!-- Track 1: Melody -->
              <text x="16" y="88" font-size="10" font-weight="800" fill="#8C5918">M</text>
              <rect x="${deskX0}" y="72" width="${deskW}" height="24" rx="6" fill="rgba(255,255,255,0.6)" stroke="#E3D6BE" stroke-width="1"/>
              ${drawSpans(local.s1MelodySpans, 60, 73, '#C88D2A', '#FDEBD0')}

              <!-- Track 2: Lele -->
              <text x="16" y="126" font-size="10" font-weight="800" fill="#1F588A">乐</text>
              <rect x="${deskX0}" y="110" width="${deskW}" height="24" rx="6" fill="rgba(255,255,255,0.6)" stroke="#E3D6BE" stroke-width="1"/>
              ${drawSpans(local.s1LeleSpans, 80, 111, '#2C6AA0', '#E1F0FB')}
            </svg>
          </div>

          ${!locked ? `
            <div style="display:flex;gap:8px;">
              <button class="cr-cut-btn ${curSpans < maxSpans ? 'is-ready' : ''}" id="btn-s1-add" type="button" style="flex:1;" ${curSpans >= maxSpans ? 'disabled' : ''}>
                ${curSpans === 0 ? '从左端放第一拃' : (curSpans < maxSpans ? '再量一拃' : '已量到桌边右端')}
              </button>
              <button class="cr-util-btn" id="btn-s1-undo" type="button" ${curSpans === 0 ? 'disabled' : ''}>撤销一拃</button>
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card" style="gap:10px;">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:14px;font-weight:700;color:#172B46;">
            <span>(1) ${state.studentName} 量了</span>
            ${blankBtnHtml('s1m', local.s1MelodyAns, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s1MelodyAns.trim() === '4', isNext: nextKey === 's1m', minW: 48 })}
            <span>拃，乐乐量了</span>
            ${blankBtnHtml('s1l', local.s1LeleAns, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s1LeleAns.trim() === '3', isNext: nextKey === 's1l', minW: 48 })}
            <span>拃。</span>
          </div>
          <div style="font-size:14px;font-weight:700;color:#172B46;">(2) 哪种解释正确？</div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${[
              { id: 'A', text: 'A. 两个人的一拃长度不同。' },
              { id: 'B', text: 'B. 桌边的实际长度变了。' }
            ].map((o) => {
              let cls = '';
              if (checked && local.s1Reason === o.id) cls = o.id === 'A' ? 'is-ok' : 'is-err';
              else if (local.s1Reason === o.id) cls = 'is-sel';
              return `<button class="b1-check-opt ${cls}" data-s1-reason="${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '比较两把手掌尺本身的长度；他们量的是同一条桌边。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1-ruler]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s1ActiveRuler = b.dataset.s1Ruler;
        render();
      });
    });
    mainEl.querySelector('#btn-s1-add')?.addEventListener('click', () => {
      audio.tap();
      if (local.s1ActiveRuler === 'melody' && local.s1MelodySpans < 4) local.s1MelodySpans += 1;
      else if (local.s1ActiveRuler === 'lele' && local.s1LeleSpans < 3) local.s1LeleSpans += 1;
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-s1-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s1ActiveRuler === 'melody' && local.s1MelodySpans > 0) local.s1MelodySpans -= 1;
      else if (local.s1ActiveRuler === 'lele' && local.s1LeleSpans > 0) local.s1LeleSpans -= 1;
      local.feedback = null;
      render();
    });
    mainEl.querySelectorAll('[data-s1-reason]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s1Reason = b.dataset.s1Reason;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 1);

    const isReady = () => bothDone && Boolean(local.s1MelodyAns.trim() && local.s1LeleAns.trim() && local.s1Reason);
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s1MelodyAns.trim() === '4' && local.s1LeleAns.trim() === '3' && local.s1Reason === 'A';
      recordResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true, head: '✦ 发现测量差异的原因啦！', msg: '同样的一条桌边，较短的一拃要量更多次。想让测量结果能互相比较，就需要大家使用相同的单位。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: '再核对一下格数和解释', msg: '从起点开始一拃接一拃，检查有没有重叠或空隙；桌边一直没有变。' };
      }
      render();
    };

    bindKeypadBlank(container, mainEl, local, 's1m', () => local.s1MelodyAns, (v) => { local.s1MelodyAns = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });
    bindKeypadBlank(container, mainEl, local, 's1l', () => local.s1LeleAns, (v) => { local.s1LeleAns = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: !bothDone ? '请先把两把手掌尺都量到桌边右端' : '请填完拃数并选择解释',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = ['甲地', '乙地', '一样多'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">古代，各地使用的计量标准并不完全相同。假设两个地方规定的“1斤”分别如下：</h1>
      <div class="duo-stage" style="gap:11px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div style="background:#EAF2FB;border:1.5px solid #C2D9EE;border-radius:14px;padding:13px 10px;text-align:center;">
            <div style="font-size:13.5px;font-weight:800;color:#1A2D46;margin-bottom:5px;">甲地</div>
            <div class="num-font" style="font-size:16.5px;font-weight:900;color:#21548C;white-space:nowrap;">1斤 ＝ 500克</div>
          </div>
          <div style="background:#FBF2E1;border:1.5px solid #E5CE9E;border-radius:14px;padding:13px 10px;text-align:center;">
            <div style="font-size:13.5px;font-weight:800;color:#1A2D46;margin-bottom:5px;">乙地</div>
            <div class="num-font" style="font-size:16.5px;font-weight:900;color:#9A6212;white-space:nowrap;">1斤 ＝ 600克</div>
          </div>
        </div>

        <div style="font-size:14.5px;font-weight:700;color:#172B46;line-height:1.5;margin-top:2px;">
          如果分别在甲地和乙地购买2斤粮食，在哪里买到的粮食更多？
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${opts.map((o) => {
            let cls = local.s2Pick === o ? 'is-sel' : '';
            if (checked && local.s2Pick === o) cls = o === '乙地' ? 'is-ok' : 'is-err';
            return `
              <button class="b1-check-opt ${cls}" data-s2="${o}" type="button" ${locked ? 'disabled' : ''}>
                <span class="b1-radio-dot" aria-hidden="true"></span>
                <span>${o}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '分别算算在甲地和乙地买2斤粮食，各是多少克。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s2]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s2Pick = b.dataset.s2;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 2);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s2Pick),
      missingMsg: '请选择在哪里买到的粮食更多',
      onCheck: () => {
        const ok = local.s2Pick === '乙地';
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 判断准确！', msg: '在甲地买2斤是1000克，在乙地买2斤是1200克。同样叫“2斤”，实际质量可能不同，所以统一计量标准很重要。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再算算两个地方的实际克数', msg: '两个地方规定的“1斤”不一样重，不能只看数字2就判断一样多哦。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = [
      { id: 'A', text: 'A. 各地商人使用一致的计量标准。', ok: true },
      { id: 'B', text: 'B. 相同的计量数值和单位能表示相同的量。', ok: true },
      { id: 'C', text: 'C. 商品的质量会因为单位统一而自动改变。', ok: false },
      { id: 'D', text: 'D. 工匠按统一标准制作物品，更容易核对尺寸。', ok: true }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">公元前221年，秦统一六国后推行统一度量衡。统一度量衡能解决哪些问题？选出所有合理的说法。<span style="color:#B87814;">（多选）</span></h1>
      <div class="duo-stage" style="gap:8px;">
        ${opts.map((o) => {
          const sel = local.s3Picks.includes(o.id);
          let cls = sel ? 'is-sel' : '';
          if (checked && sel) cls = o.ok ? 'is-ok' : 'is-err';
          return `
            <button class="b1-check-opt ${cls}" data-s3="${o.id}" type="button" ${locked ? 'disabled' : ''}>
              <span class="b1-check-box">${sel ? '✓' : ''}</span>
              <span>${o.text}</span>
            </button>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '统一的是计量标准，不是物体本身。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const id = b.dataset.s3;
        const idx = local.s3Picks.indexOf(id);
        if (idx >= 0) local.s3Picks.splice(idx, 1);
        else local.s3Picks.push(id);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 3);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s3Picks.length > 0,
      missingMsg: '请选出所有合理的说法',
      onCheck: () => {
        const ok = local.s3Picks.length === 3 && ['A', 'B', 'D'].every((x) => local.s3Picks.includes(x));
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 全部找对！', msg: '统一标准有利于交易、制造和交流。计量的发展还让测量逐步从粗略走向精细。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查一下所选的说法', msg: '区分“让人们使用一致的标准”和“改变物体本身”。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => {
        // Keep correct picks, remove wrong picks
        local.s3Picks = local.s3Picks.filter((x) => x !== 'C');
        local.feedback = null;
        render();
      }
    });
  }

  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { text: '1. 用不同人的一拃作单位测同一物体，结果可能不同。', ans: '正确' },
      { text: '2. 测量越精细，就可以不需要统一的单位。', ans: '错误' },
      { text: '3. 古代各地的度量衡标准不统一，可能会给商品交易带来不便。', ans: '正确' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">判断下列说法是否正确。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${rows.map((r, i) => {
          const cur = local.s4Picks[i];
          const rowCls = checked ? (cur === r.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}">
              <div class="b1-match-text">${r.text}</div>
              <div class="b1-pill-group">
                ${['正确', '错误'].map((v) => {
                  let pCls = '';
                  if (checked && cur === v) pCls = v === r.ans ? 'is-ok' : 'is-err';
                  else if (cur === v) pCls = 'is-sel';
                  return `<button class="b1-pill ${pCls}" data-s4="${i}:${v}" type="button" ${locked ? 'disabled' : ''}>${v}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}

        <div class="duo-ref-note-card">
          <div style="font-size:12.5px;font-weight:800;color:#8D6523;">知识梳理 · 从测量到标准</div>
          <div style="font-size:13px;color:#3E4C60;line-height:1.58;">
            • <strong>度</strong>：测量长度；<strong>量</strong>：测量容量；<strong>衡</strong>：测量质量。<br/>
            • <strong>统一单位</strong>：让同一种量的测量结果能比较、能交流。<br/>
            • 随着计量技术发展，方法和工具逐渐从粗略走向精细。
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '精细测量和统一标准分别解决什么问题？想想前面甲地和乙地“1斤”不同的例子。') : ''}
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
          local.feedback = { ok: true, head: '✦ 全部判断正确！', msg: '统一标准、精细测量都是计量发展中的关键，各地标准统一后，交易与交流才不会产生误会。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再核对一下标红的判断', msg: '精细的工具也需要一致的单位；标准不统一时，同样说“1斤”实际重量却不同，交易就会不便。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { label: '包裹长度', ans: '厘米' },
      { label: '饮料样品容量', ans: '毫升' },
      { label: '包裹质量', ans: '克' }
    ];
    const units = ['厘米', '克', '毫升'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">快递站的智能分拣机需要记录包裹的长度、饮料样品的容量和包裹的质量。请选择适合记录这些数据的单位。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${rows.map((r, i) => {
          const cur = local.s5Picks[i];
          const rowCls = checked ? (cur === r.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}">
              <div class="b1-match-text">${r.label}</div>
              <div class="b1-pill-group">
                ${units.map((u) => {
                  let pCls = '';
                  if (checked && cur === u) pCls = u === r.ans ? 'is-ok' : 'is-err';
                  else if (cur === u) pCls = 'is-sel';
                  return `<button class="b1-pill ${pCls}" data-s5="${i}:${u}" type="button" ${locked ? 'disabled' : ''}>${u}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '只判断每个单位测的是什么，不需要做单位换算。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s5]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const [i, u] = b.dataset.s5.split(':');
        local.s5Picks[Number(i)] = u;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 5);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s5Picks.every(Boolean),
      missingMsg: '请为三项数据分别选择合适单位',
      onCheck: () => {
        const ok = rows.every((r, i) => local.s5Picks[i] === r.ans);
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 分拣数据录入准确！', msg: '正确记录量和单位，机器才能按同一标准处理数据。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查标红的那一项单位', msg: '机器不能把长度、容量和质量混作同一种数据。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const opts = [
      { id: 'A', text: '甲店：10厘米', ok: true },
      { id: 'B', text: '乙店：100毫米', ok: true },
      { id: 'C', text: '丙店：10', ok: false }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校机器人社团要订一根10厘米长的连接杆。甲店标“10厘米”，乙店标“100毫米”，丙店只标“10”。已知1厘米=10毫米，哪些店的标注能确认连接杆长度符合要求？选出所有符合的店。<span style="color:#B87814;">（多选）</span></h1>
      <div class="duo-stage" style="gap:8px;">
        ${opts.map((o) => {
          const sel = local.s6Picks.includes(o.id);
          let cls = sel ? 'is-sel' : '';
          if (checked && sel) cls = o.ok ? 'is-ok' : 'is-err';
          return `
            <button class="b1-check-opt ${cls}" data-s6="${o.id}" type="button" ${locked ? 'disabled' : ''}>
              <span class="b1-check-box">${sel ? '✓' : ''}</span>
              <span>${o.text}</span>
            </button>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '先把有单位的两个长度换成同一单位；没有单位的数据能判断长短吗？') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s6]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const id = b.dataset.s6;
        const idx = local.s6Picks.indexOf(id);
        if (idx >= 0) local.s6Picks.splice(idx, 1);
        else local.s6Picks.push(id);
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 6);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s6Picks.length > 0,
      missingMsg: '请选出所有符合要求的店',
      onCheck: () => {
        const ok = local.s6Picks.length === 2 && local.s6Picks.includes('A') && local.s6Picks.includes('B');
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = { ok: true, head: '✦ 验收准确！', msg: '10厘米=100毫米。丙店缺少单位，因此无法确认长度。数字和单位都非常重要。' };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再核对一下单位与换算', msg: '数字不同不一定长度不同；还要看单位。缺少单位的数字不能用于验收。' };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => {
        local.s6Picks = local.s6Picks.filter((x) => x !== 'C');
        local.feedback = null;
        render();
      }
    });
  }

  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const sources = [
      { id: 'A', text: 'A. 博物馆对古代计量器具的展品说明。', ok: true },
      { id: 'B', text: 'B. 正规计量机构发布的计量知识介绍。', ok: true },
      { id: 'C', text: 'C. 一条没有作者、出处和证据的网络传言。', ok: false }
    ];
    const suggestions = ['古人怎样测长度？', '古人怎样称重？', '容量单位如何变化？'];
    const qValid = local.s7Question.trim().length >= 5;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">你要为学校科技节制作一张“度量衡的故事”展板。先选出适合调查的资料，再完成展板的结论。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">（1）下面哪些资料更适合作为调查依据？选出所有合适的资料。<span style="color:#B87814;">（多选）</span></div>
          ${sources.map((s) => {
            const sel = local.s7Sources.includes(s.id);
            let cls = sel ? 'is-sel' : '';
            if (checked && sel) cls = s.ok ? 'is-ok' : 'is-err';
            return `
              <button class="b1-check-opt ${cls}" data-s7s="${s.id}" type="button" ${locked ? 'disabled' : ''}>
                <span class="b1-check-box">${sel ? '✓' : ''}</span>
                <span>${s.text}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="duo-method-card" style="gap:9px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">（2）把两条结论补完整：</div>
          <div style="font-size:13.5px;color:#1E314B;line-height:1.55;">
            “同一个物体用不同的旧标准测量，得到的数值可能 <strong>${local.s7Conc1 === 'diff' ? '不同' : (local.s7Conc1 === 'same' ? '一定相同' : '____')}</strong>。”
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
            ${[
              { id: 'diff', text: '不同' },
              { id: 'same', text: '一定相同' }
            ].map((o) => {
              let cls = local.s7Conc1 === o.id ? 'is-sel' : '';
              if (checked && local.s7Conc1 === o.id) cls = o.id === 'diff' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s7c1="${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
            }).join('')}
          </div>

          <div style="font-size:13.5px;color:#1E314B;line-height:1.55;margin-top:4px;">
            “使用统一的计量单位，有助于人们 <strong>${local.s7Conc2 === 'comm' ? '比较和交流测量结果' : (local.s7Conc2 === 'change' ? '改变物体本身的大小' : '____')}</strong>。”
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${[
              { id: 'comm', text: '比较和交流测量结果' },
              { id: 'change', text: '改变物体本身的大小' }
            ].map((o) => {
              let cls = local.s7Conc2 === o.id ? 'is-sel' : '';
              if (checked && local.s7Conc2 === o.id) cls = o.id === 'comm' ? 'is-ok' : 'is-err';
              return `<button class="b1-check-opt ${cls}" data-s7c2="${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">我还想调查：（点选建议或自行输入 5 字以上）</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${suggestions.map((sg) => `
              <button class="b1-pill ${local.s7Question === sg ? 'is-sel' : ''}" data-s7q="${sg}" type="button" style="font-size:12px;min-height:34px;padding:0 10px;" ${locked ? 'disabled' : ''}>${sg}</button>
            `).join('')}
          </div>
          <input class="b1-text-input" id="s7-q-input" type="text" placeholder="写下你想继续调查的问题（至少5个字）" value="${local.s7Question.replace(/"/g, '&quot;')}" ${locked ? 'disabled' : ''} />
        </div>

        ${local.s7PosterReady ? `
          <div class="b1-poster-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:15px;color:#173257;">🏛️ 度量衡的故事</strong>
              <span style="font-size:11px;font-weight:800;color:#8D5F16;background:#F6E7C3;padding:2px 8px;border-radius:999px;">课堂调查计划</span>
            </div>
            <div style="font-size:12.5px;color:#2C3D54;"><strong>三大类别：</strong>度（长度） · 量（容量） · 衡（质量）</div>
            <div style="font-size:12.5px;color:#2C3D54;line-height:1.5;">
              <strong>核心结论：</strong><br/>
              1. 同一个物体用不同的旧标准测量，得到的数值可能不同。<br/>
              2. 使用统一的计量单位，有助于人们比较和交流测量结果。
            </div>
            <div style="font-size:12.5px;color:#2C3D54;"><strong>可信资料来源：</strong>博物馆展品说明、正规计量机构资料</div>
            <div style="font-size:12.5px;color:#7C510F;"><strong>我的后续调查问题：</strong>${local.s7Question}</div>
          </div>
        ` : ''}

        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '可靠的资料应该可以查证；同一件物体的实际大小不因单位变化而改变。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s7s]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const id = b.dataset.s7s;
        const idx = local.s7Sources.indexOf(id);
        if (idx >= 0) local.s7Sources.splice(idx, 1);
        else local.s7Sources.push(id);
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s7c1]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s7Conc1 = b.dataset.s7c1;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s7c2]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s7Conc2 = b.dataset.s7c2;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s7q]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s7Question = b.dataset.s7q;
        local.feedback = null;
        render();
      });
    });
    const qInput = mainEl.querySelector('#s7-q-input');
    const isReady = () => local.s7Sources.length > 0 && Boolean(local.s7Conc1 && local.s7Conc2) && local.s7Question.trim().length >= 5;
    const doCheck = () => {
      if (!isReady()) return;
      const srcOk = local.s7Sources.length === 2 && local.s7Sources.includes('A') && local.s7Sources.includes('B');
      const ok = srcOk && local.s7Conc1 === 'diff' && local.s7Conc2 === 'comm' && local.s7Question.trim().length >= 5;
      recordResult(7, ok);
      if (ok) {
        audio.correct();
        local.s7PosterReady = true;
        local.feedback = { ok: true, head: '✦ 调查小展板已生成！', msg: '你的调查展板已经整理完成！你不仅理解了统一计量标准的原因，也知道了怎样寻找和记录可信资料。以后可以带着自己的问题去查证。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: '再检查一下资料或结论', msg: '请检查资料是否有可信出处，以及展板结论是否把单位和物体本身混淆。' };
      }
      render();
    };
    qInput?.addEventListener('input', () => {
      local.s7Question = qInput.value;
      syncCheckButton(container, isReady(), doCheck);
    });
    bindHint(mainEl, 7);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: !qValid ? '请完成资料、结论选择，并填写 5 字以上的调查问题' : '请完成所有必选项',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => {
        local.s7Sources = local.s7Sources.filter((x) => x !== 'C');
        local.feedback = null;
        render();
      }
    });
  }

  function render() {
    session.persist();
    if (local.step >= TOTAL_STEPS) {
      renderVictoryScreen(container, {
        badgeKey: 'scale',
        kickerText: '综合实践通关 · 《度量衡的故事》勋章已点亮',
        studentName: state.studentName,
        subText: '《度量衡的故事》学例题 · 理知识 · 做练习 8 关全通！',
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
      unitHeader: '综合实践 · 度量衡的故事',
      lessonSub: '正义天平殿 · 忒弥斯',
      kpBanner: STEP_KP_BANNERS[local.step] || STEP_KP_BANNERS[0],
      step: local.step,
      totalSteps: TOTAL_STEPS,
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });

    const renderers = [
      renderStep0, renderStep1, renderStep2, renderStep3,
      renderStep4, renderStep5, renderStep6, renderStep7
    ];
    renderers[local.step](mainEl, footerEl);
  }

  render();
}
