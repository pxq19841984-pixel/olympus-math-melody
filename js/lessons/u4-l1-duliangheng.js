// 综合实践：度量衡的故事（正义天平殿 · 忒弥斯守护，t04-l1）
// Strictly implements 《奥林匹斯数学冒险_第一批六节课制作稿.md》 Lesson 1 (8 mandatory screens)

import { audio } from '../audio.js?v=210';
import { createLessonSession } from '../lesson-session.js?v=210';
import { keypad } from '../keypad.js?v=210';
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
} from '../lesson-kit.js?v=210';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识度、量、衡三类测量</span>',
  '★ 知识点 2：<span class="kp-text-gold">体会不统一测量标准的差异</span>',
  '★ 知识点 3：<span class="kp-text-gold">不同标准下相同数值的含义</span>',
  '★ 知识点 4：<span class="kp-text-gold">统一度量衡的意义</span>',
  '★ 理知识：<span class="kp-text-gold">从测量到统一标准</span>',
  '★ 做练习 · 智能快递分拣（<span class="kp-text-gold">选择合适单位</span>）',
  '★ 做练习 · 机器人零件验收（<span class="kp-text-gold">数字与单位</span>）',
  '★ 做练习 · 智能回收数据统计（<span class="kp-text-gold">统一单位排序</span>）'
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

    // Step 7: 智能回收数据统计 (甲8千克, 乙6000克=6千克, 丙18斤=9千克 -> 丙班最多)
    s7AnsA: '',
    s7AnsB: '',
    s7AnsC: '',
    s7Pick: '',
    s7Sorted: false,
    s7SortAnimPending: false
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't04-l1',
    templeId: 't04',
    lessonTitle: '度量衡的故事',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '三种测量', '手掌尺实验', '市场里的秤', '统一度量衡',
      '理知识：从测量到标准', '智能快递分拣', '机器人零件验收', '智能回收数据统计'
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

  function openArtifactZoom(item) {
    document.querySelector('.dlh-zoom-backdrop')?.remove();
    const wrap = document.createElement('div');
    wrap.className = 'dlh-zoom-backdrop';
    wrap.innerHTML = `
      <div class="dlh-zoom-dialog" role="dialog" aria-label="${item.title}">
        <img class="dlh-zoom-img" src="${item.img}" alt="${item.title}"/>
        <div style="margin-top:10px;font-size:16px;font-weight:900;color:#142845;">${item.title}</div>
        <div style="margin-top:4px;font-size:13px;color:#475569;line-height:1.55;">${item.detail}</div>
        <button type="button" class="btn-gold" id="dlh-zoom-close" style="margin-top:12px;padding:8px 24px;font-size:13.5px;">知道了</button>
      </div>
    `;
    const close = () => wrap.remove();
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) close();
    });
    wrap.querySelector('#dlh-zoom-close')?.addEventListener('click', () => {
      audio.tap();
      close();
    });
    document.body.appendChild(wrap);
  }

  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const items = [
      {
        title: '古代量尺',
        desc: '测量物体的长度',
        detail: '古人用木、骨或青铜制成有刻度的量尺，用来量布匹、木料和房梁的长短。',
        img: './assets/artifacts/ancient_ruler.webp?v=210',
        ans: '度'
      },
      {
        title: '古代量斗',
        desc: '测量粮食的容量',
        detail: '古代的方形木斗用榫卯拼合、铁片包角，装满谷物刮平斗口，就能准确量出粮食的容量。',
        img: './assets/artifacts/ancient_dou.webp?v=210',
        ans: '量'
      },
      {
        title: '古代杆秤',
        desc: '测量物体的质量',
        detail: '杆秤由带铜星刻度的秤杆、铜秤盘、秤钩和可滑动的秤砣组成，平衡时就能读出物体的质量。',
        img: './assets/artifacts/ancient_steelyard.webp?v=210',
        ans: '衡'
      }
    ];
    const choices = ['度', '量', '衡'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">博物馆正在整理古代度量衡器具的电子档案，但有三件展品的分类信息丢失了。请帮工作人员完成分类。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${items.map((it, i) => {
          const cur = local.s0Picks[i];
          const rowCls = checked ? (cur === it.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="dlh-exhibit-card ${rowCls}">
              <button class="dlh-exhibit-thumb-btn" data-s0-zoom="${i}" type="button" aria-label="放大查看${it.title}">
                <img class="dlh-exhibit-thumb" src="${it.img}" alt="${it.title}" width="78" height="78"/>
                <span class="dlh-exhibit-zoom-badge" aria-hidden="true">i</span>
              </button>
              <div class="dlh-exhibit-body">
                <div class="dlh-exhibit-title">${it.title}</div>
                <div class="dlh-exhibit-desc">${it.desc}</div>
                <div class="dlh-exhibit-pills">
                  ${choices.map((c) => {
                    let pCls = '';
                    if (checked && cur === c) pCls = c === it.ans ? 'is-ok' : 'is-err';
                    else if (cur === c) pCls = 'is-sel';
                    return `<button class="b1-pill ${pCls}" data-s0="${i}:${c}" type="button" ${locked ? 'disabled' : ''}>${c}</button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '度对应长短，量对应能容纳多少，衡对应物体有多少质量。点文物图片还可以放大仔细看！') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s0-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        const it = items[Number(btn.dataset.s0Zoom)];
        if (it) openArtifactZoom(it);
      });
    });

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
      missingMsg: '请为三件古代展品分别选择对应的“度、量、衡”类别',
      onCheck: () => {
        const ok = items.every((it, i) => local.s0Picks[i] === it.ans);
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 展品档案修复成功！',
            msg: '从古代的量尺、量斗和杆秤，到今天的测量仪器，度量衡始终服务于人们的生产和生活。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = { ok: false, head: '再检查一下标红的那件展品', msg: '看看标红的那件器具，它是用来测长度、容量，还是质量的？' };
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
    const isLeleTurn = local.s1MelodySpans === 4 && local.s1LeleSpans < 3;
    const anyMeasured = local.s1MelodySpans > 0 || local.s1LeleSpans > 0;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${state.studentName} 和乐乐用各自一拃（拇指到小指张开的距离）量同一条桌边。动手量一量，为什么两人的结果不同？</h1>

      <div class="duo-stage" style="gap:9px;">
        <div class="cr-shell" style="gap:8px;">
          <div class="cr-canvas-frame">
            <svg class="cr-svg" viewBox="0 0 320 148" role="img" aria-label="手掌尺测量同一条桌边">
              <!-- Reference hand-span lengths (same scale, NO numbers!) -->
              <text x="14" y="20" font-size="10.5" font-weight="800" fill="#8C5918">${state.studentName}一拃</text>
              <rect x="76" y="8" width="60" height="15" rx="5" fill="#FDEBD0" stroke="#C88D2A" stroke-width="1.5"/>
              <text x="152" y="20" font-size="10.5" font-weight="800" fill="#1F588A">乐乐一拃</text>
              <rect x="202" y="8" width="80" height="15" rx="5" fill="#E1F0FB" stroke="#2C6AA0" stroke-width="1.5"/>

              <!-- Desk edge (exact logical width 240: x=36..276) -->
              <text x="36" y="42" font-size="10.5" font-weight="800" fill="#475569">桌边左端</text>
              <text x="276" y="42" text-anchor="end" font-size="10.5" font-weight="800" fill="#475569">桌边右端</text>
              <line x1="${deskX0}" y1="50" x2="${deskX0 + deskW}" y2="50" stroke="#6B4F2B" stroke-width="5.5" stroke-linecap="round"/>
              <line x1="${deskX0}" y1="45" x2="${deskX0}" y2="136" stroke="#B8A98E" stroke-width="1.2" stroke-dasharray="3 3"/>
              <line x1="${deskX0 + deskW}" y1="45" x2="${deskX0 + deskW}" y2="136" stroke="#B8A98E" stroke-width="1.2" stroke-dasharray="3 3"/>

              <!-- Track 1: Melody -->
              <text x="16" y="81" font-size="10.5" font-weight="800" fill="#8C5918">M</text>
              <rect x="${deskX0}" y="65" width="${deskW}" height="24" rx="6" fill="rgba(255,255,255,0.6)" stroke="${!isLeleTurn && !bothDone ? '#C88D2A' : '#E3D6BE'}" stroke-width="${!isLeleTurn && !bothDone ? '1.5' : '1'}"/>
              ${drawSpans(local.s1MelodySpans, 60, 66, '#C88D2A', '#FDEBD0')}
              ${local.s1MelodySpans > 0 ? `<text x="298" y="81" text-anchor="middle" font-size="11.5" font-weight="900" fill="#8C5918">${local.s1MelodySpans}拃</text>` : ''}

              <!-- Track 2: Lele -->
              <text x="16" y="118" font-size="10.5" font-weight="800" fill="#1F588A">乐</text>
              <rect x="${deskX0}" y="102" width="${deskW}" height="24" rx="6" fill="rgba(255,255,255,0.6)" stroke="${isLeleTurn ? '#2C6AA0' : '#E3D6BE'}" stroke-width="${isLeleTurn ? '1.5' : '1'}"/>
              ${drawSpans(local.s1LeleSpans, 80, 103, '#2C6AA0', '#E1F0FB')}
              ${local.s1LeleSpans > 0 ? `<text x="298" y="118" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1F588A">${local.s1LeleSpans}拃</text>` : ''}
            </svg>
          </div>

          ${!locked ? `
            <div style="display:flex;gap:8px;align-items:center;">
              ${bothDone ? `
                <div style="flex:1;min-height:40px;border-radius:11px;background:#EDF8F1;border:1.5px solid #8CCFA5;color:#1D6B42;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 10px;">
                  ✓ 已量完：${state.studentName} 4 拃 · 乐乐 3 拃
                </div>
                <button class="cr-util-btn" id="btn-s1-reset" type="button">重测</button>
              ` : `
                <button class="cr-cut-btn is-ready b1-breath-btn ${isLeleTurn ? 'is-blue' : ''}" id="btn-s1-add" type="button" style="flex:1;${isLeleTurn ? 'background:linear-gradient(180deg,#2D6DA6 0%,#1E4E8C 100%);color:#FFFDF8;border-color:#1A4378;' : ''}">
                  ${isLeleTurn ? '✋ 用乐乐的手掌尺量一量' : `✋ 用 ${state.studentName} 的手掌尺量一量`}
                </button>
                <button class="cr-util-btn" id="btn-s1-undo" type="button" ${!anyMeasured ? 'disabled' : ''}>撤销</button>
              `}
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:14px;font-weight:800;color:#172B46;">哪种解释正确？</div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${[
              { id: 'A', text: 'A. 两个人的一拃长度不同。' },
              { id: 'B', text: 'B. 桌边的实际长度变了。' }
            ].map((o) => {
              let cls = '';
              if (checked && local.s1Reason === o.id) cls = o.id === 'A' ? 'is-ok' : 'is-err';
              else if (local.s1Reason === o.id) cls = 'is-sel';
              return `
                <button class="b1-check-opt ${cls}" data-s1-reason="${o.id}" type="button" ${locked ? 'disabled' : ''}>
                  <span class="b1-radio-dot" aria-hidden="true"></span>
                  <span>${o.text}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '比较两把手掌尺本身的长度；他们量的是同一条桌边。') : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s1-add')?.addEventListener('click', () => {
      audio.tap();
      if (local.s1MelodySpans < 4) local.s1MelodySpans += 1;
      else if (local.s1LeleSpans < 3) local.s1LeleSpans += 1;
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-s1-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s1LeleSpans > 0) local.s1LeleSpans -= 1;
      else if (local.s1MelodySpans > 0) local.s1MelodySpans -= 1;
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-s1-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s1MelodySpans = 0;
      local.s1LeleSpans = 0;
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

    const isReady = () => bothDone && Boolean(local.s1Reason);
    const doCheck = () => {
      if (!isReady()) return;
      const ok = local.s1Reason === 'A';
      recordResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true, head: '✦ 发现测量差异的原因啦！', msg: '同一条桌边，较短的一拃要量更多次（4 拃 vs 3 拃）。想让测量结果能互相比较，就需要大家使用相同的单位。' };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, head: '再想想桌边有没有变化', msg: '两人量的是同一条桌边，桌边本身并没有变长或变短，不同的是各自的一拃长度。' };
      }
      render();
    };

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: !bothDone ? '请先点击上方按钮，依次用两把手掌尺量完桌边' : '请选择正确的解释',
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
    const showSortedNow = local.s7Sorted && !local.s7SortAnimPending;

    // Leaderboard rows: fixed identity per class so CSS transform glides them into true order!
    const boardItems = [
      { id: 'B', name: '乙班', rawVal: '6000 克', kgVal: '6 千克', wrongSlot: 0, rightSlot: 2, wrongRank: 1, rightRank: 3 },
      { id: 'C', name: '丙班', rawVal: '18 斤',   kgVal: '9 千克', wrongSlot: 1, rightSlot: 0, wrongRank: 2, rightRank: 1 },
      { id: 'A', name: '甲班', rawVal: '8 千克',  kgVal: '8 千克', wrongSlot: 2, rightSlot: 1, wrongRank: 3, rightRank: 2 }
    ];

    const firstEmpty = !local.s7AnsB.trim() ? 's7b' : (!local.s7AnsC.trim() ? 's7c' : null);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校开展废纸回收活动，三个班级分别上传了废纸的质量。由于使用的计量单位不同，统计系统直接按照数字大小排序，把乙班排在了第一名。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div id="s7-rank-board" style="background:${showSortedNow ? '#EEF8F2' : '#F1ECE0'};border:1.5px solid ${showSortedNow ? '#8CCFA5' : '#DFD4BE'};border-radius:14px;padding:13px 15px 12px;transition:background-color 0.45s ease,border-color 0.45s ease;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;min-height:22px;">
            <span id="s7-rank-title" style="font-size:14px;font-weight:800;color:${showSortedNow ? '#1D6B42' : '#6A4C1E'};">废纸回收统计</span>
            <span id="s7-rank-badge" style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#D7F1E2;color:#1D6B42;opacity:${showSortedNow ? '1' : '0'};transform:scale(${showSortedNow ? '1' : '0.9'});transition:opacity 0.35s ease,transform 0.35s ease;pointer-events:none;">
              ✓ 已按千克修正
            </span>
          </div>
          <div style="position:relative;height:102px;">
            ${boardItems.map((item) => {
              const slot = showSortedNow ? item.rightSlot : item.wrongSlot;
              const rank = showSortedNow ? item.rightRank : item.wrongRank;
              const valText = showSortedNow ? item.kgVal : item.rawVal;
              const isChamp = showSortedNow && item.id === 'C';
              const inkColor = isChamp ? '#1B663E' : '#5E421B';
              const numBgColor = showSortedNow ? '#EEF8F2' : '#F1ECE0';
              return `
                <div data-rank-id="${item.id}" style="position:absolute;left:0;right:0;top:0;height:32px;padding:0 6px;border-radius:8px;display:flex;align-items:center;gap:7px;background:${isChamp ? 'rgba(46,139,87,0.12)' : 'transparent'};transform:translateY(${slot * 35}px);transition:transform 0.72s cubic-bezier(0.22,1,0.36,1),background-color 0.45s ease;">
                  <span class="b1-rank-left-txt" style="display:inline-flex;align-items:center;gap:6px;font-size:14.5px;font-weight:800;color:${inkColor};white-space:nowrap;flex-shrink:0;">
                    <span data-rank-num class="num-font" style="width:20px;height:20px;border-radius:50%;background:${inkColor};color:${numBgColor};font-size:12px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;line-height:1;flex-shrink:0;transition:background-color 0.45s ease,color 0.45s ease;">${rank}</span>
                    <span>${item.name}</span>
                  </span>
                  <span style="flex:1;min-width:16px;height:0;border-bottom:1.6px dotted ${isChamp ? '#5DA87E' : '#BCA47C'};margin-top:2px;"></span>
                  <span data-rank-val class="num-font" style="font-size:14.5px;font-weight:900;color:${inkColor};white-space:nowrap;flex-shrink:0;">${valText}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">（1）甲班已是 8 千克，请把乙班和丙班换算成千克。</div>
          <div class="num-font" style="font-size:12px;color:#6A778C;font-weight:700;margin-top:-2px;">1千克 ＝ 1000克，1斤 ＝ 500克</div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px dashed rgba(215,200,172,0.55);">
            <span style="font-size:14px;font-weight:700;color:#1D3049;white-space:nowrap;">乙班：<strong class="num-font">6000 克</strong></span>
            <span style="display:inline-flex;align-items:center;gap:6px;">
              ${blankBtnHtml('s7b', local.s7AnsB, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s7AnsB.trim() === '6', isNext: firstEmpty === 's7b', minW: 54 })}
              <span style="font-size:13.5px;font-weight:700;color:#3D4E66;">千克</span>
            </span>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0;">
            <span style="font-size:14px;font-weight:700;color:#1D3049;white-space:nowrap;">丙班：<strong class="num-font">18 斤</strong></span>
            <span style="display:inline-flex;align-items:center;gap:6px;">
              ${blankBtnHtml('s7c', local.s7AnsC, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s7AnsC.trim() === '9', isNext: firstEmpty === 's7c', minW: 54 })}
              <span style="font-size:13.5px;font-weight:700;color:#3D4E66;">千克</span>
            </span>
          </div>
        </div>

        <div class="duo-method-card" style="gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#172B46;">（2）哪个班回收的废纸最多？</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['甲班', '乙班', '丙班'].map((clsName) => {
              let cls = local.s7Pick === clsName ? 'is-sel' : '';
              if (checked && local.s7Pick === clsName) cls = clsName === '丙班' ? 'is-ok' : 'is-err';
              return `
                <button class="b1-check-opt ${cls}" data-s7p="${clsName}" type="button" style="justify-content:center;align-items:center;padding:10px 8px;" ${locked ? 'disabled' : ''}>
                  <span class="b1-radio-dot" style="margin-top:0;" aria-hidden="true"></span>
                  <span>${clsName}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '6000克里有几个1000克？2斤正好是1000克（1千克），18斤里有几个2斤？统一成千克后再比较大小。') : ''}
      </div>
    `;

    // Trigger smooth animated leaderboard re-sort right after answering correctly!
    if (local.s7Sorted && local.s7SortAnimPending) {
      local.s7SortAnimPending = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const board = mainEl.querySelector('#s7-rank-board');
      if (board) {
        const t = setTimeout(() => {
          board.style.background = '#EEF8F2';
          board.style.borderColor = '#8CCFA5';
          const titleEl = board.querySelector('#s7-rank-title');
          if (titleEl) titleEl.style.color = '#1D6B42';
          const badge = board.querySelector('#s7-rank-badge');
          if (badge) {
            badge.style.opacity = '1';
            badge.style.transform = 'scale(1)';
          }
          boardItems.forEach((item) => {
            const row = board.querySelector(`[data-rank-id="${item.id}"]`);
            if (!row) return;
            row.style.transform = `translateY(${item.rightSlot * 35}px)`;
            const numEl = row.querySelector('[data-rank-num]');
            const valEl = row.querySelector('[data-rank-val]');
            const leftEl = row.querySelector('.b1-rank-left-txt');
            if (numEl) {
              numEl.textContent = String(item.rightRank);
              numEl.style.color = '#EEF8F2';
              if (item.id === 'C') numEl.style.background = '#1B663E';
            }
            if (valEl) valEl.textContent = item.kgVal;
            if (item.id === 'C') {
              row.style.background = 'rgba(46,139,87,0.12)';
              if (leftEl) leftEl.style.color = '#1B663E';
              if (valEl) valEl.style.color = '#1B663E';
            }
          });
        }, 120);
        animState.timers.push(t);
      }
    }

    mainEl.querySelectorAll('[data-s7p]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s7Pick = b.dataset.s7p;
        local.feedback = null;
        render();
      });
    });

    const isReady = () => Boolean(local.s7AnsB.trim() && local.s7AnsC.trim() && local.s7Pick);
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const bOk = local.s7AnsB.trim() === '6';
      const cOk = local.s7AnsC.trim() === '9';
      const pOk = local.s7Pick === '丙班';
      const ok = bOk && cOk && pOk;
      recordResult(7, ok);
      if (ok) {
        audio.correct();
        local.s7Sorted = true;
        local.s7SortAnimPending = true;
        local.feedback = {
          ok: true,
          head: '✦ 成功纠正统计系统的排名错误！',
          msg: '统一换算成千克后：丙班 9 千克 > 甲班 8 千克 > 乙班 6 千克。只有先统一计量单位，数据统计和排序才会准确！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          head: '再核对一下换算结果或班级排名',
          msg: '1千克=1000克，2斤=1000克=1千克。先把乙班和丙班都换成“千克”，再和甲班 8 千克比较。'
        };
      }
      render();
    };

    bindKeypadBlank(container, mainEl, local, 's7b', () => local.s7AnsB, (v) => { local.s7AnsB = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });
    bindKeypadBlank(container, mainEl, local, 's7c', () => local.s7AnsC, (v) => { local.s7AnsC = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckButton(container, isReady(), doCheck), onRender: render });
    bindHint(mainEl, 7);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: isReady(),
      missingMsg: '请填完乙班和丙班的千克数，并选出回收最多的班级',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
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
