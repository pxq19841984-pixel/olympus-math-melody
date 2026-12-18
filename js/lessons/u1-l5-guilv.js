// 第一单元《整数除法（二）》· 第 5 课《找规律》（商不变的规律）
// 三步预习架构：① 学例题（同时乘 · 同时除 · 计数器算理与划 0 · 变形推导）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材 p.11–12 及预习辅材 p.15–16

import { audio } from '../audio.js?v=106';
import { createLessonSession } from '../lesson-session.js?v=106';
import { keypad } from '../keypad.js?v=106';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=106';

const TOTAL_STEPS = 9;

const HL_MUL = '<span class="kp-text-gold">同时乘</span>';
const HL_DIV = '<span class="kp-text-gold">同时除以</span>';
const HL_UNIT = '<span class="kp-text-gold">计数单位</span>';
const HL_RULE = '<span class="kp-text-gold">商不变的规律</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：被除数和除数${HL_MUL}相同的数`,
  `★ 知识点 1：被除数和除数${HL_DIV}相同的数`,
  `★ 知识点 2：用${HL_UNIT}理解商不变与划 0 简算`,
  `★ 知识点 2：巧用${HL_RULE}推算变形算式`,
  `★ 理知识：总结${HL_RULE}`,
  `★ 做练习 · ★☆☆ 巧用规律快速口算`,
  `★ 做练习 · ★★☆ 商不变规律辨析选一选`,
  `★ 做练习 · ★★☆ 综合应用（巧用倍数）`,
  `★ 做练习 · ★★★ 压轴思维挑战（简便计算）`
];

const SUMMARY_CHIPS = [
  { id: 'unchanged', text: '不变' },
  { id: 'sameCnt', text: '同样多' },
  { id: 'sameNum', text: '相同的数' },
  { id: 'noZero', text: '零除外' }
];
const SUMMARY_ANS = ['sameNum', 'noZero', 'unchanged', 'sameCnt'];

const PV_MODES = [
  { id: 'ones', expr: '8 ÷ 2', colIdx: 3, desc: '8 个一，每份 2 个一 → 分成 4 份，商是 4' },
  { id: 'tens', expr: '80 ÷ 20', colIdx: 2, desc: '8 个十，每份 2 个十 → 还是分成 4 份，商是 4' },
  { id: 'hundreds', expr: '800 ÷ 200', colIdx: 1, desc: '8 个百，每份 2 个百 → 依然分成 4 份，商是 4' }
];

const QUICK_ITEMS = [
  { id: 'q1', expr: '2700 ÷ 900 =', ans: '3' },
  { id: 'q2', expr: '5500 ÷ 500 =', ans: '11' },
  { id: 'q3', expr: '2000 ÷ 40 =', ans: '50' },
  { id: 'q4', expr: '9200 ÷ 400 =', ans: '23' }
];

export function mountUnit1Lesson5Guilv(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = {
    step: 0, // 0..8 (9 steps), 9 = Victory
    feedback: null,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,

    // Step 0: 同时乘 (12÷3 → 120÷30 → 2400÷600)
    s0Vals: { m1: '', m2: '' },
    s0Active: null,
    s0Rule: null, // 'same' | 'bigger'

    // Step 1: 同时除以 (64÷32 → 32÷16 → 8÷4) + 为什么零除外
    s1Vals: { d1: '', d2: '', d3: '' },
    s1Active: null,
    s1Zero: null, // 'zero' | 'slow'

    // Step 2: 计数器计数单位演示 + 划 0 简算 (4800÷400, 2400÷60)
    s2Mode: 'ones',
    s2Vals: { a: '', b: '' },
    s2Active: null,

    // Step 3: 已知 480 ÷ 40 = 12，填一填
    s3Vals: { v1: '', v2: '', v3: '' },
    s3Active: null,

    // Step 4: 理知识 (4 词块槽位)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ 4 题快速口算
    s5Vals: { q1: '', q2: '', q3: '', q4: '' },
    s5Active: null,

    // Step 6: ★★☆ 概念辨析 2 题选一选
    s6Picks: { p1: null, p2: null },

    // Step 7: ★★☆ 一捆铁丝有多长
    s7Vals: { len: '' },
    s7Active: null,

    // Step 8: ★★★ 照样子简算 810 ÷ 45
    s8Vals: { d: '', a: '', b: '', ans: '' },
    s8Active: null,
    s8HintOpen: false
  };

  let animRafId = null;
  let animTimers = [];

  function stopCelebrationAnim() {
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    animTimers.forEach((id) => clearTimeout(id));
    animTimers = [];
  }

  function startConfetti(canvas) {
    stopCelebrationAnim();
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ['#FFE38A', '#FF7488', '#6CC8FF', '#C992FF', '#6AE6B4', '#FFB067', '#FFA4D4'];
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const ribbons = [];

    const spawnVolley = (ox, oy, count = 48) => {
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * 1.45;
        const baseAngle = ox < W() * 0.4 ? -Math.PI * 0.36 : (ox > W() * 0.6 ? -Math.PI * 0.64 : -Math.PI * 0.5);
        const angle = baseAngle + spread;
        const speed = 5.5 + Math.random() * 7.5;
        ribbons.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 5 + Math.random() * 5.5,
          h: 8 + Math.random() * 9,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.22,
          sway: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.0045 + Math.random() * 0.003
        });
      }
    };

    animTimers.push(setTimeout(() => spawnVolley(W() * 0.16, H() * 0.52, 48), 80));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.84, H() * 0.52, 48), 340));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.50, H() * 0.20, 58), 620));

    const loop = () => {
      ctx2d.clearRect(0, 0, W(), H());
      for (let i = ribbons.length - 1; i >= 0; i--) {
        const r = ribbons[i];
        r.sway += 0.12;
        r.vx *= 0.985;
        r.vy = r.vy * 0.982 + 0.14;
        r.x += r.vx + Math.sin(r.sway) * 0.9;
        r.y += r.vy;
        r.rot += r.vrot;
        r.life -= r.decay;
        if (r.life <= 0 || r.y > H() + 30) {
          ribbons.splice(i, 1);
          continue;
        }
        ctx2d.save();
        ctx2d.globalAlpha = Math.min(1, r.life * 1.4);
        ctx2d.translate(r.x, r.y);
        ctx2d.rotate(r.rot);
        ctx2d.scale(1, Math.cos(r.sway * 1.3));
        ctx2d.fillStyle = r.color;
        ctx2d.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
        ctx2d.restore();
      }
      animRafId = requestAnimationFrame(loop);
    };
    animRafId = requestAnimationFrame(loop);
  }

  function leaveLesson() {
    stopCelebrationAnim();
    audio.stopVictoryAudio();
    keypad.close();
    closeNotesModal();
    session.leave();
  }

  function closeNotesModal() {
    const mr = document.getElementById('modal-root');
    if (mr) {
      mr.classList.add('hidden');
      mr.innerHTML = '';
    }
  }

  function openNotesModal() {
    audio.tap();
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-head">
          <h3>📖 本课笔记 · 找规律</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">核心定理：<span class="kp-text-gold-light">商不变的规律</span></div>
            <div>• 被除数和除数同时乘或除以<strong>相同的数（零除外）</strong>，商不变。</div>
            <div>• 为什么“零除外”？因为 <strong>0 不能作除数</strong>！</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">简算妙招 1：末尾同时划去<span class="kp-text-gold-light">同样多</span>的 0</div>
            <div class="num-font">• 4800 ÷ 400 = 48 ÷ 4 = 12（各划 2 个 0）</div>
            <div class="num-font">• 2400 ÷ 60 = 240 ÷ 6 = 40（除数只有 1 个 0，只能各划 1 个 0！）</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 简算妙招 2：把两位数除法变一位数口算</div>
            <div class="num-font">例：810 ÷ 45 = (810 ÷ 9) ÷ (45 ÷ 9) = 90 ÷ 5 = 18</div>
          </div>
        </div>
      </div>
    `;
    mr.querySelector('#btn-close-notes')?.addEventListener('click', () => {
      audio.tap();
      closeNotesModal();
    });
    mr.onclick = (e) => {
      if (e.target === mr) closeNotesModal();
    };
  }

  function recordStepResult(stepIdx, ok) {
    if (local.scoredSteps[stepIdx] === undefined) {
      local.scoredSteps[stepIdx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(stepIdx, ok);
  }

  function finishLessonVictory() {
      local.step = TOTAL_STEPS;
      audio.playConfettiCelebration();
      onComplete({
        templeId: 't01',
        lessonId: 't01-l5',
        coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
        coreTotal: 4,
        challengeSolved: local.challengeSolved
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
  }

  function goNextStep() {
    session.advanceNext();
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1State = s >= 4 ? 'is-done' : 'is-active';
    const p2State = s > 4 ? 'is-done' : (s === 4 ? 'is-active' : '');
    const p3State = s >= 5 ? 'is-active' : '';
    const p1Cnt = s < 4 ? `<span class="duo-phase-cnt">${s + 1}/4</span>` : '';
    const p3Total = TOTAL_STEPS - 5;
    const p3Cnt = s >= 5 && s < TOTAL_STEPS ? `<span class="duo-phase-cnt">${s - 4}/${p3Total}</span>` : '';
    return `
      <nav class="duo-phase-strip" aria-label="三步预习阶段">
        <div class="duo-phase-tabs">
          <div class="duo-phase-tab ${p1State}">① 学例题${p1Cnt}</div>
          <div class="duo-phase-tab ${p2State}">② 理知识</div>
          <div class="duo-phase-tab ${p3State}">③ 做练习${p3Cnt}</div>
        </div>
      </nav>
    `;
  }

  function render() {
    if (local.step >= TOTAL_STEPS) {
      renderVictory();
      return;
    }

    const kpHtml = STEP_KP_BANNERS[local.step] || '';

    container.innerHTML = `
      <div class="duo-shell">
        <header class="duo-topbar has-kp-banner">
          <div class="duo-topbar-row1">
            <div class="duo-topbar-left">
              <button class="duo-close-btn" id="btn-duo-close" type="button" aria-label="返回圣山">✕</button>
            </div>
            <div class="duo-topbar-titles">
              <div class="duo-topbar-unit">第一单元 · 整数除法(二)</div>
              <div class="duo-topbar-lesson">第5课 · 找规律</div>
            </div>
            <div class="duo-topbar-right">
              <button class="duo-tool-btn is-compact" id="btn-duo-notes" type="button">笔记</button>
            </div>
          </div>
          <div class="duo-kp-banner">${kpHtml}</div>
        </header>

        ${renderPhaseTabs()}

        <main class="duo-main" id="duo-main"></main>
        <footer class="duo-footer ${local.feedback ? (local.feedback.ok ? 'is-correct' : 'is-wrong') : ''}" id="duo-footer"></footer>
      </div>
    `;

    container.querySelector('#btn-duo-close').addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-duo-notes').addEventListener('click', openNotesModal);

    const mainEl = container.querySelector('#duo-main');
    const footerEl = container.querySelector('#duo-footer');

    switch (local.step) {
      case 0: renderStep0DiscoverMul(mainEl, footerEl); break;
      case 1: renderStep1DiscoverDiv(mainEl, footerEl); break;
      case 2: renderStep2CounterAndZeroCut(mainEl, footerEl); break;
      case 3: renderStep3DeriveFrom480(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5QuickMental(mainEl, footerEl); break;
      case 6: renderStep6ConceptChoice(mainEl, footerEl); break;
      case 7: renderStep7WireProblem(mainEl, footerEl); break;
      case 8: renderStep8Challenge(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  function renderFooter(footerEl, { ready, onCheck, skipLabel, onSkip }) {
    if (local.feedback) {
      const fb = local.feedback;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <div class="duo-fb-head">${fb.head}</div>
          <div class="duo-fb-msg">${fb.msg}</div>
          <button class="duo-cta-btn ${fb.ok ? 'is-ok' : 'is-retry'}" id="btn-duo-continue" type="button">
            ${fb.ok ? (local.step === TOTAL_STEPS - 1 ? '完成本课 ✦' : '继续') : (fb.canRetry ? '再试一次' : '继续')}
          </button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-continue').addEventListener('click', () => {
        if (!fb.ok && fb.canRetry) {
          audio.tap();
          local.feedback = null;
          render();
        } else {
          goNextStep();
        }
      });
    } else {
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
          ${skipLabel ? `<button id="btn-duo-skip" type="button" style="font-size:13px;color:#7C8492;padding:2px 0;">${skipLabel}</button>` : ''}
        </div>
      `;
      if (ready && onCheck) {
        footerEl.querySelector('#btn-duo-check').addEventListener('click', onCheck);
      }
      if (skipLabel && onSkip) {
        footerEl.querySelector('#btn-duo-skip').addEventListener('click', onSkip);
      }
    }
  }

  function bindKeypadGroup(mainEl, footerEl, { attr, valsObj, activeKeyField, allFilledFn, doCheckFn }) {
    mainEl.querySelectorAll(`[${attr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        const key = btn.getAttribute(attr);
        local[activeKeyField] = key;
        local.feedback = null;
        render();
        const freshBtn = container.querySelector(`[${attr}="${key}"]`);
        keypad.open({
          value: valsObj[key],
          allowX: false,
          anchorEl: freshBtn,
          onChange: (val) => {
            valsObj[key] = val;
            const cur = container.querySelector(`[${attr}="${key}"]`);
            if (cur) {
              cur.textContent = val || '?';
              cur.classList.toggle('is-empty', !val);
            }
            renderFooter(footerEl, { ready: allFilledFn(), onCheck: doCheckFn });
          },
          onSubmit: () => {
            local[activeKeyField] = null;
            keypad.close();
            render();
          }
        });
      });
    });
  }

  /* ========================================================================
     STEP 1 (index 0): 知识点 1 · 发现“同时乘”商不变（辅材 p.15 例题 1）
     ======================================================================== */
  function renderStep0DiscoverMul(mainEl, footerEl) {
    const v = local.s0Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['m1', 'm2'];
    const blanksDone = order.every((k) => Boolean(v[k].trim()));
    const nextHintKey = (!checked && !locked && !local.s0Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s0Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    const segCls = (val) => {
      if (checked) {
        if (local.s0Rule === val) return val === 'same' ? 'correct' : 'wrong';
      } else if (local.s0Rule === val) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">观察下面这组算式从上往下的变化，填出被除数和除数同时乘几，并选出你的发现。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-pattern-card">
          <div class="duo-pattern-row">
            <span style="min-width:58px;text-align:center;">12</span><span>÷</span><span style="min-width:46px;text-align:center;">3</span><span>=</span><span class="duo-pattern-q-badge">4</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span class="duo-pattern-cell" style="width:58px;"><span class="duo-pattern-op">↓ ×</span><span class="duo-pattern-static-num">10</span></span>
            <span></span>
            <span class="duo-pattern-cell" style="width:46px;"><span class="duo-pattern-op">↓ ×</span><span class="duo-pattern-static-num">10</span></span>
            <span></span><span>商</span>
          </div>
          <div class="duo-pattern-row">
            <span style="min-width:58px;text-align:center;">120</span><span>÷</span><span style="min-width:46px;text-align:center;">30</span><span>=</span><span class="duo-pattern-q-badge">4</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span class="duo-pattern-cell" style="width:58px;">
              <span class="duo-pattern-op">↓ ×</span>
              <button class="duo-inline-blank ${bCls('m1', '20')}" data-s0k="m1" type="button" style="width:58px;min-width:58px;height:30px;font-size:15px;" ${locked ? 'disabled' : ''}>${v.m1 || '?'}</button>
            </span>
            <span></span>
            <span class="duo-pattern-cell" style="width:46px;">
              <span class="duo-pattern-op">↓ ×</span>
              <button class="duo-inline-blank ${bCls('m2', '20')}" data-s0k="m2" type="button" style="width:46px;min-width:46px;height:30px;font-size:15px;" ${locked ? 'disabled' : ''}>${v.m2 || '?'}</button>
            </span>
            <span></span>
            <span>不变</span>
          </div>
          <div class="duo-pattern-row">
            <span style="min-width:58px;text-align:center;">2400</span><span>÷</span><span style="min-width:46px;text-align:center;">600</span><span>=</span><span class="duo-pattern-q-badge">4</span>
          </div>
        </div>

        <div class="duo-seg-row ${blanksDone && !local.s0Rule && !locked ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#34455E;">被除数和除数同时乘相同的数，商：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${segCls('same')}" data-s0r="same" type="button" ${locked ? 'disabled' : ''}>不变</button>
            <button class="duo-seg-btn ${segCls('bigger')}" data-s0r="bigger" type="button" ${locked ? 'disabled' : ''}>变大</button>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s0r]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s0Rule = btn.dataset.s0r;
        local.feedback = null;
        render();
      });
    });

    const allReady = () => Boolean(v.m1.trim() && v.m2.trim() && local.s0Rule);
    const doCheck = () => {
      if (!allReady()) return;
      keypad.close();
      const ok = v.m1.trim() === '20' && v.m2.trim() === '20' && local.s0Rule === 'same';
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 发现一：同时乘相同的数，商不变！',
          msg: '120 × 20 = 2400，30 × 20 = 600，被除数和除数同时乘 20，商依然是 4！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再算算 120 乘几等于 2400 哦',
          msg: '120 × 20 = 2400，30 × 20 = 600，被除数和除数同时乘 20，商始终不变！'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s0k',
      valsObj: local.s0Vals,
      activeKeyField: 's0Active',
      allFilledFn: allReady,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allReady(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 1 续 · 发现“同时除以”商不变（辅材 p.15 例题 2）
     ======================================================================== */
  function renderStep1DiscoverDiv(mainEl, footerEl) {
    const v = local.s1Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['d1', 'd2', 'd3'];
    const blanksDone = order.every((k) => Boolean(v[k].trim()));
    const nextHintKey = (!checked && !locked && !local.s1Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s1Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    const segCls = (val) => {
      if (checked) {
        if (local.s1Zero === val) return val === 'zero' ? 'correct' : 'wrong';
      } else if (local.s1Zero === val) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">再观察下面这组算式从上往下的变化，填出分别除以几，并思考为什么“零除外”。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-pattern-card">
          <div class="duo-pattern-row">
            <span style="min-width:44px;text-align:center;">64</span><span>÷</span><span style="min-width:44px;text-align:center;">32</span><span>=</span><span class="duo-pattern-q-badge">2</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span class="duo-pattern-cell" style="width:44px;"><span class="duo-pattern-op">↓ ÷</span><span class="duo-pattern-static-num">2</span></span>
            <span></span>
            <span class="duo-pattern-cell" style="width:44px;">
              <span class="duo-pattern-op">↓ ÷</span>
              <button class="duo-inline-blank ${bCls('d1', '2')}" data-s1k="d1" type="button" style="width:44px;min-width:44px;height:30px;font-size:15px;" ${locked ? 'disabled' : ''}>${v.d1 || '?'}</button>
            </span>
            <span></span><span>商</span>
          </div>
          <div class="duo-pattern-row">
            <span style="min-width:44px;text-align:center;">32</span><span>÷</span><span style="min-width:44px;text-align:center;">16</span><span>=</span><span class="duo-pattern-q-badge">2</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span class="duo-pattern-cell" style="width:44px;">
              <span class="duo-pattern-op">↓ ÷</span>
              <button class="duo-inline-blank ${bCls('d2', '4')}" data-s1k="d2" type="button" style="width:44px;min-width:44px;height:30px;font-size:15px;" ${locked ? 'disabled' : ''}>${v.d2 || '?'}</button>
            </span>
            <span></span>
            <span class="duo-pattern-cell" style="width:44px;">
              <span class="duo-pattern-op">↓ ÷</span>
              <button class="duo-inline-blank ${bCls('d3', '4')}" data-s1k="d3" type="button" style="width:44px;min-width:44px;height:30px;font-size:15px;" ${locked ? 'disabled' : ''}>${v.d3 || '?'}</button>
            </span>
            <span></span><span>不变</span>
          </div>
          <div class="duo-pattern-row">
            <span style="min-width:44px;text-align:center;">8</span><span>÷</span><span style="min-width:44px;text-align:center;">4</span><span>=</span><span class="duo-pattern-q-badge">2</span>
          </div>
        </div>

        <div class="duo-seg-row ${blanksDone && !local.s1Zero && !locked ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#34455E;">为什么规律要强调“零除外”？</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${segCls('zero')}" data-s1z="zero" type="button" ${locked ? 'disabled' : ''}>0 不能作除数</button>
            <button class="duo-seg-btn ${segCls('slow')}" data-s1z="slow" type="button" ${locked ? 'disabled' : ''}>乘 0 太麻烦</button>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s1z]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s1Zero = btn.dataset.s1z;
        local.feedback = null;
        render();
      });
    });

    const allReady = () => Boolean(v.d1.trim() && v.d2.trim() && v.d3.trim() && local.s1Zero);
    const doCheck = () => {
      if (!allReady()) return;
      keypad.close();
      const ok = v.d1.trim() === '2' && v.d2.trim() === '4' && v.d3.trim() === '4' && local.s1Zero === 'zero';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 发现二：同时除以相同的数（零除外），商不变！',
          msg: '如果同时乘 0 或除以 0，除数就会变成 0，而 0 不能作除数，所以必须强调“零除外”！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数和选项哦',
          msg: '32÷2=16，32÷4=8，16÷4=4；因为 0 不能作除数，所以不能同时乘 0 或除以 0。'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s1k',
      valsObj: local.s1Vals,
      activeKeyField: 's1Active',
      allFilledFn: allReady,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allReady(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 2 · 计数器理解算理 + 划 0 简算（教材 p.12）
     ======================================================================== */
  function renderStep2CounterAndZeroCut(mainEl, footerEl) {
    const v = local.s2Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const curMode = PV_MODES.find((m) => m.id === local.s2Mode) || PV_MODES[0];

    const order = ['a', 'b'];
    const nextHintKey = (!checked && !locked && !local.s2Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s2Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    const pvLabels = ['千', '百', '十', '个'];
    const pairsHtml = [1, 2, 3, 4].map(() => `
      <div class="duo-pv-pair">
        <span class="duo-pv-bead"></span>
        <span class="duo-pv-bead"></span>
      </div>
    `).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">点一点切换计数单位，看看为什么 8÷2、80÷20、800÷200 的商都是 4，再用划 0 简算完成下面两题。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-vdiv-card" style="gap:9px;padding:12px 13px;">
          <div class="duo-pv-tabs">
            ${PV_MODES.map((m) => `
              <button class="duo-pv-tab num-font ${local.s2Mode === m.id ? 'active' : ''}" data-pvm="${m.id}" type="button">${m.expr}</button>
            `).join('')}
          </div>

          <div class="duo-pv-abacus" aria-label="计数单位珠子分组">
            ${pvLabels.map((lb, idx) => `
              <div class="duo-pv-col ${idx === curMode.colIdx ? 'is-lit' : ''}">
                <div class="duo-pv-rod">${idx === curMode.colIdx ? pairsHtml : ''}</div>
                <span class="duo-pv-label">${lb}</span>
              </div>
            `).join('')}
          </div>
          <div class="duo-vdiv-note" style="color:#1B3B63;font-weight:700;">${curMode.desc}</div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label num-font" style="font-size:18px;">4800 ÷ 400 =</div>
          <button class="duo-inline-blank ${bCls('a', '12')}" data-s2k="a" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.a || '?'}</button>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label num-font" style="font-size:18px;">2400 ÷ 60 =</div>
          <button class="duo-inline-blank ${bCls('b', '40')}" data-s2k="b" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.b || '?'}</button>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-pvm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        local.s2Mode = btn.dataset.pvm;
        render();
      });
    });

    const allFilled = () => Boolean(v.a.trim() && v.b.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.a.trim() === '12' && v.b.trim() === '40';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太细心了！没有多划 0！',
          msg: '4800÷400 各划 2 个 0 得 48÷4=12；2400÷60 除数只有 1 个 0，只能各划 1 个 0 得 240÷6=40！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '注意两边的 0 要划掉“同样多”哦！',
          msg: '4800÷400 = 48÷4 = 12；2400÷60 只能同时除以 10（各划 1 个 0），变成 240÷6 = 40！'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s2k',
      valsObj: local.s2Vals,
      activeKeyField: 's2Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 4 (index 3): 知识点 2 巩固 · 已知 480 ÷ 40 = 12，填一填（辅材 p.16 第 3 题）
     ======================================================================== */
  function renderStep3DeriveFrom480(mainEl, footerEl) {
    const v = local.s3Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['v1', 'v2', 'v3'];
    const nextHintKey = (!checked && !locked && !local.s3Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s3Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">已知 480 ÷ 40 = 12，直接根据商不变的规律填一填。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card">
          <div class="duo-method-body num-font" style="font-size:18px;">
            (1) 48 ÷ 4 = <button class="duo-inline-blank ${bCls('v1', '12')}" data-s3k="v1" type="button" style="min-width:52px;" ${locked ? 'disabled' : ''}>${v.v1 || '?'}</button>
          </div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-body num-font" style="font-size:17px;">
            (2) (480 × 2) ÷ (40 × <button class="duo-inline-blank ${bCls('v2', '2')}" data-s3k="v2" type="button" style="min-width:44px;" ${locked ? 'disabled' : ''}>${v.v2 || '?'}</button>) = 12
          </div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-body num-font" style="font-size:18px;">
            (3) <button class="duo-inline-blank ${bCls('v3', '4800')}" data-s3k="v3" type="button" style="min-width:66px;" ${locked ? 'disabled' : ''}>${v.v3 || '?'}</button> ÷ 400 = 12
          </div>
        </div>
      </div>
    `;

    const allFilled = () => order.every((k) => Boolean(v[k].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.v1.trim() === '12' && v.v2.trim() === '2' && v.v3.trim() === '4800';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 举一反三全对！',
          msg: '同除以 10 商还是 12；被除数 ×2 除数也必须 ×2；除数 ×10 变 400，被除数也要 ×10 变 4800！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数哦',
          msg: '保持商不变，两边必须做相同的乘除变化：(1) 12；(2) 2；(3) 480×10 = 4800。'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s3k',
      valsObj: local.s3Vals,
      activeKeyField: 's3Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（总结商不变的规律）
     ======================================================================== */
  function renderStep4Summary(mainEl, footerEl) {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    if (!locked && !checked && (local.s4FocusSlot === null || local.s4FocusSlot < 0 || slots[local.s4FocusSlot])) {
      const nextEmpty = slots.findIndex((s) => !s);
      local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
    }

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && !locked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">把商不变的规律和简算要点补充完整</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>被除数和除数同时乘或除以${renderSlot(0)}（${renderSlot(1)}），商${renderSlot(2)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>计算末尾有 0 的除法时，被除数和除数末尾可以同时划去${renderSlot(3)}的 0，让口算更简便。
          </div>
        </div>

        <div class="duo-word-bank">
          ${SUMMARY_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-chip="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(btn.dataset.slot);
        audio.tap();
        local.feedback = null;
        if (slots[idx]) slots[idx] = null;
        local.s4FocusSlot = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.feedback = null;
        const cid = btn.dataset.chip;
        let targetIdx = local.s4FocusSlot;
        if (targetIdx == null || targetIdx < 0 || slots[targetIdx]) {
          targetIdx = slots.findIndex((s) => !s);
        }
        if (targetIdx >= 0) {
          slots[targetIdx] = cid;
          const nextEmpty = slots.findIndex((s) => !s);
          local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    const doCheck = () => {
      if (!allFilled) return;
      const ok = slots.every((cid, idx) => cid === SUMMARY_ANS[idx]);
      recordStepResult(4, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 商不变的规律已牢牢记住！',
          msg: '“同时乘除相同的数（零除外），商不变；划 0 要划同样多！”下面进入实战练习！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '顺序是：相同的数 → 零除外 → 不变 → 同样多。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 巧用商不变规律快速口算（辅材 p.16 + 教材 p.12）
     ======================================================================== */
  function renderStep5QuickMental(mainEl, footerEl) {
    const v = local.s5Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = QUICK_ITEMS.map((it) => it.id);
    const nextHintKey = (!checked && !locked && !local.s5Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s5Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用商不变的规律，直接写出下面 4 道题的得数。</h1>

      <div class="duo-adjust-grid">
        ${QUICK_ITEMS.map((item) => `
          <div class="duo-adjust-item" style="padding:14px 10px;gap:10px;">
            <div class="num-font" style="font-size:17px;font-weight:800;color:#162842;">${item.expr}</div>
            <button class="duo-inline-blank ${bCls(item.id, item.ans)}" data-s5k="${item.id}" type="button" style="min-width:58px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v[item.id] || '?'}</button>
          </div>
        `).join('')}
      </div>
    `;

    const allFilled = () => QUICK_ITEMS.every((it) => Boolean(v[it.id].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = QUICK_ITEMS.every((it) => v[it.id].trim() === it.ans);
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 秒算全对！商不变神技炉火纯青！',
          msg: '27÷9=3，55÷5=11，200÷4=50（只划 1 个 0！），92÷4=23！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框那道题划掉了几个 0 哦',
          msg: '2700÷900=3；5500÷500=11；2000÷40 只能各划 1 个 0 得 200÷4=50；9200÷400=23。'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s5k',
      valsObj: local.s5Vals,
      activeKeyField: 's5Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★★☆ 商不变规律辨析选一选（辅材 p.16 第 4 题）
     ======================================================================== */
  function renderStep6ConceptChoice(mainEl, footerEl) {
    const p = local.s6Picks;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const nextCard = (!checked && !locked) ? (!p.p1 ? 'p1' : (!p.p2 ? 'p2' : null)) : null;

    const btnCls = (key, val, ans) => {
      if (checked) {
        if (p[key] === val) return val === ans ? 'correct' : 'wrong';
      } else if (p[key] === val) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">仔细思考，为下面 2 道题选出正确答案。</h1>

      <div class="duo-stage" style="gap:12px;">
        <div class="duo-method-card ${nextCard === 'p1' ? 'is-next-row' : ''}">
          <div class="duo-method-body" style="font-size:15px;font-weight:700;color:#162842;margin-bottom:8px;">
            (1) 已知 <span class="num-font">a ÷ b = 9</span>，如果 <span class="num-font">a</span> 和 <span class="num-font">b</span> 同时除以 3，商是：
          </div>
          <div class="duo-trial-btns cols-3">
            ${['9', '3', '27'].map((opt) => `
              <button class="duo-seg-btn num-font ${btnCls('p1', opt, '9')}" data-s6p="p1" data-s6v="${opt}" type="button" style="height:38px;font-size:16px;" ${locked ? 'disabled' : ''}>${opt}</button>
            `).join('')}
          </div>
        </div>

        <div class="duo-method-card ${nextCard === 'p2' ? 'is-next-row' : ''}">
          <div class="duo-method-body" style="font-size:15px;font-weight:700;color:#162842;margin-bottom:8px;">
            (2) <span class="num-font">600 ÷ 15 = 40</span>，若被除数变成 1800，要使商不变，除数应变成：
          </div>
          <div class="duo-trial-btns cols-3">
            ${['5', '15', '45'].map((opt) => `
              <button class="duo-seg-btn num-font ${btnCls('p2', opt, '45')}" data-s6p="p2" data-s6v="${opt}" type="button" style="height:38px;font-size:16px;" ${locked ? 'disabled' : ''}>${opt}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s6p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s6Picks[btn.dataset.s6p] = btn.dataset.s6v;
        local.feedback = null;
        render();
      });
    });

    const allPicked = Boolean(p.p1 && p.p2);
    const doCheck = () => {
      if (!allPicked) return;
      const ok = p.p1 === '9' && p.p2 === '45';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 概念零失误！两题全对！',
          msg: '(1) 同时除以 3 商不变仍是 9；(2) 600 乘 3 变 1800，除数 15 也要乘 3 变 45！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想想商不变的条件哦',
          msg: '(1) a 和 b 同时除以 3，商不除以 3，依然是 9；(2) 600→1800 乘了 3，所以 15×3=45。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · ★★☆ 综合应用（教材 p.12 第 4 题 · 一捆铁丝有多长）
     ======================================================================== */
  function renderStep7WireProblem(mainEl, footerEl) {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    const bCls = () => {
      if (checked) return v.len === '50' ? 'is-correct' : 'is-wrong';
      if (local.s7Active === 'len') return 'is-active';
      if (!v.len.trim() && !locked) return 'is-next-hint';
      return v.len ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">剪下一段 5 米长的铁丝，称得重 250 克；又把一整捆同样的铁丝放上电子秤，称得重 2500 克。这捆铁丝大约有多少米？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">这捆铁丝大约有</div>
          <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls()}" data-s7k="len" type="button" style="min-width:64px;height:40px;font-size:19px;" ${locked ? 'disabled' : ''}>${v.len || '?'}</button>
            <span>米</span>
          </div>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:6px;">✦ 图解巧算思路（不用算每米多重也能秒算！）</div>
            <div style="display:flex;flex-direction:column;gap:5px;font-weight:700;">
              <div class="num-font">① 整捆重是 5 米重的几倍：2500 ÷ 250 = 250 ÷ 25 = <strong>10 倍</strong></div>
              <div class="num-font">② 长度也是 10 倍：5 × 10 = <strong>50（米）</strong></div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.len.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.len.trim() === '50';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太聪明了！生活问题秒解！',
          msg: '2500 ÷ 250 = 10（倍），重量是 10 倍，长度也是 10 倍：5 × 10 = 50（米）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '比一比 2500 克是 250 克的几倍哦',
          msg: '2500 ÷ 250 = 10，一整捆的重量是 5 米铁丝的 10 倍，所以长度是 5 × 10 = 50 米！'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s7k',
      valsObj: local.s7Vals,
      activeKeyField: 's7Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 9 (index 8): 第三步 · ★★★ 压轴思维挑战（辅材 p.16 第 5 题 · 简便计算）
     ======================================================================== */
  function renderStep8Challenge(mainEl, footerEl) {
    const v = local.s8Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['d', 'a', 'b', 'ans'];
    const nextHintKey = (!checked && !locked && !local.s8Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s8Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">照样子利用“商不变的规律”，把下面的除法变简单再算出得数。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-split-live num-font">
          <div class="duo-split-line is-lit"><span>例：630 ÷ 42 = (630 ÷ 7) ÷ (42 ÷ 7) = 90 ÷ 6 = 15</span></div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title num-font">计算：810 ÷ 45</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:16.5px;display:flex;flex-direction:column;gap:9px;">
            <div>= (810 ÷ 9) ÷ (45 ÷ <button class="duo-inline-blank ${bCls('d', '9')}" data-s8k="d" type="button" style="min-width:42px;" ${locked ? 'disabled' : ''}>${v.d || '?'}</button>)</div>
            <div>= <button class="duo-inline-blank ${bCls('a', '90')}" data-s8k="a" type="button" style="min-width:48px;" ${locked ? 'disabled' : ''}>${v.a || '?'}</button> ÷ <button class="duo-inline-blank ${bCls('b', '5')}" data-s8k="b" type="button" style="min-width:42px;" ${locked ? 'disabled' : ''}>${v.b || '?'}</button></div>
            <div>= <button class="duo-inline-blank ${bCls('ans', '18')}" data-s8k="ans" type="button" style="min-width:52px;" ${locked ? 'disabled' : ''}>${v.ans || '?'}</button></div>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s8HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 810 和 45 都是 9 的倍数！被除数 810 除以 9，要使商不变，除数 45 也要同时除以 <strong>9</strong>；算出 <strong class="num-font">810÷9=90</strong> 和 <strong class="num-font">45÷9=5</strong>，再算 <strong class="num-font">90÷5</strong> 就秒出答案啦！</div>`
              : `<button id="btn-s8-hint" type="button" style="font-size:13.5px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s8-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s8HintOpen = true;
      render();
    });

    const allFilled = () => order.every((k) => Boolean(v[k].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.d.trim() === '9' && v.a.trim() === '90' && v.b.trim() === '5' && v.ans.trim() === '18';
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 太厉害了！把两位数除法秒变口算！',
          msg: '810 ÷ 45 = (810 ÷ 9) ÷ (45 ÷ 9) = 90 ÷ 5 = 18，这就是学商不变规律的超级威力！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数哦',
          msg: '两边同时除以 9：810÷9=90，45÷9=5，最后 90÷5 = 18！'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s8k',
      valsObj: local.s8Vals,
      activeKeyField: 's8Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: doCheck,
      skipLabel: '跳过压轴题，直接结算',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Opulent Spark Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('spark', 'u1l5')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第 05 课通关 · 《找规律》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《找规律》学例题 · 理知识 · 做练习 9 关全通</p>

          <div class="victory-stats">
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">${local.correctCount}/${TOTAL_STEPS}</div>
              <div class="v-stat-label">首次答对</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">+${earnedStars} ★</div>
              <div class="v-stat-label">智慧星星</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">+${earnedEnergy} ⚡</div>
              <div class="v-stat-label">神殿能量</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;">
            <button class="btn-gold btn-full-width" id="btn-v-home" type="button">返回奥林匹斯圣山</button>
            <button class="icon-pill" id="btn-v-notes" type="button" style="height:40px;justify-content:center;width:100%;">📖 回看本课笔记</button>
          </div>
        </section>
      </div>
    `;

    startConfetti(container.querySelector('#victory-confetti-canvas'));

    container.querySelector('#btn-v-home').addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-v-notes').addEventListener('click', openNotesModal);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  const session = createLessonSession({
    lessonId: 't01-l5',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    optionalSteps: [TOTAL_STEPS - 1],
    local,
    onRender: render,
    onVictory: finishLessonVictory,
    onLeave: () => {
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  render();
}
