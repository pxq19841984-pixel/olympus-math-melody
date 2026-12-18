// 第一单元《整数除法（二）》· 第 4 课《研学旅行》
// 三步预习架构：① 学例题（商是两位数的连续调商 · 完整竖式 · 算理理解）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材 p.9–10 及预习辅材 p.13–14

import { audio } from '../audio.js?v=105';
import { createLessonSession } from '../lesson-session.js?v=105';
import { keypad } from '../keypad.js?v=105';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=105';

const TOTAL_STEPS = 9;

const HL_TWO = '<span class="kp-text-gold">两位数</span>';
const HL_TENS = '<span class="kp-text-gold">十位</span>';
const HL_TRY = '<span class="kp-text-gold">试商</span>';
const HL_ADJ = '<span class="kp-text-gold">调商</span>';
const HL_MEAN = '<span class="kp-text-gold">真正含义</span>';
const HL_ZERO = '<span class="kp-text-gold">商末尾有 0</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：商是${HL_TWO}的试商（先定${HL_TENS}）`,
  `★ 知识点 1：落个位继续${HL_TRY}与${HL_ADJ}`,
  `★ 知识点 2：除数是${HL_TWO}的完整竖式笔算`,
  `★ 知识点 2：读懂竖式每一步的${HL_MEAN}`,
  `★ 理知识：总结除数是${HL_TWO}的笔算与${HL_ADJ}心法`,
  `★ 做练习 · ★☆☆ 不用计算，巧估商的大小`,
  `★ 做练习 · ★☆☆ ${HL_ZERO}的竖式实战`,
  `★ 做练习 · ★★☆ 综合应用（去尾法）`,
  `★ 做练习 · ★★★ 压轴思维挑战（错中求解）`
];

const SUMMARY_CHIPS = [
  { id: 'big', text: '调大' },
  { id: 'zero', text: '0' },
  { id: 'front2', text: '前两位' },
  { id: 'small', text: '调小' }
];
const SUMMARY_ANS = ['front2', 'small', 'big', 'zero'];

const CMP_ITEMS = [
  { id: 'c1', left: '263 ÷ 27', right: '10', ans: '<', tip: '前两位 26 ＜ 27，商是一位数，一定小于 10' },
  { id: 'c2', left: '602 ÷ 21', right: '20', ans: '>', tip: '21 × 20 = 420 ＜ 602，商一定大于 20' },
  { id: 'c3', left: '487 ÷ 18', right: '30', ans: '<', tip: '18 × 30 = 540 ＞ 487，商一定小于 30' }
];

export function mountUnit1Lesson4Yanxue(container, ctx) {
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

    // Step 0: 648 ÷ 24 十位试商与调商
    s0Digits: null, // 'one' | 'two'
    s0TryQ1: null, // 1 | 2 | 3

    // Step 1: 648 ÷ 24 落个位再试商调商
    s1TryQ2: null, // 6 | 7 | 8 | 9

    // Step 2: 650 ÷ 26 完整竖式笔算
    s2Vals: { est: '', q1: '', p1: '', r1: '', q2: '', p2: '' },
    s2Active: null,

    // Step 3: 360 ÷ 24 竖式算理选择
    s3Pick: null, // 'A' | 'B' | 'C'

    // Step 4: 理知识 (4 词块槽位)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ 不用计算比大小 (3 题)
    s5Picks: {},

    // Step 6: ★☆☆ 323 ÷ 16 商末尾有 0 竖式实战
    s6Vals: { q1: '', prod1: '', q2: '', rem: '' },
    s6Active: null,

    // Step 7: ★★☆ 小麦装袋 940 ÷ 34 (去尾法)
    s7Vals: { bags: '' },
    s7Active: null,

    // Step 8: ★★★ 错中求解 (38 错看成 83，商 9 无余)
    s8Vals: { quot: '', rem: '' },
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
          <h3>📖 本课笔记 · 研学旅行</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 1：商是<span class="kp-text-gold-light">两位数</span>的连续试商与调商</div>
            <div>例：<strong class="num-font">648 ÷ 24 = 27</strong>（把 24 看成 20，十位初商 3 偏大调成 2；落 8 成 168，个位初商 8 偏大调成 7）</div>
            <div>• 试商往往不能一次找准，发现商大就<strong>调小</strong>、商小就<strong>调大</strong>！</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 2：笔算完整步骤与<span class="kp-text-gold-light">易错点</span></div>
            <div>• 先看被除数<strong>前两位</strong>定商的位数；除到哪一位就把商写在那一位上面。</div>
            <div>• 个位不够商 1 时，别忘在商的个位写 <strong>0</strong> 占位（如 <strong class="num-font">323 ÷ 16 = 20……3</strong>）。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 应用题区分：进一法 vs 去尾法</div>
            <div>• 租车/运货全装完 → <strong>进一法</strong>（余下的还要加 1 辆）。</div>
            <div>• 装满几袋/买几件 → <strong>去尾法</strong>（余下的装不满 1 袋要舍去）。</div>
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
        lessonId: 't01-l4',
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
              <div class="duo-topbar-lesson">第4课 · 研学旅行</div>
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
      case 0: renderStep0TensTrial(mainEl, footerEl); break;
      case 1: renderStep1OnesTrial(mainEl, footerEl); break;
      case 2: renderStep2VDiv650(mainEl, footerEl); break;
      case 3: renderStep3AppleMeaning(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5CompareSize(mainEl, footerEl); break;
      case 6: renderStep6ZeroEndVDiv(mainEl, footerEl); break;
      case 7: renderStep7WheatBags(mainEl, footerEl); break;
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

  function renderVDivCells(val, cols) {
    const s = String(val || '').trim();
    if (!s) return `<span class="vdiv-ph">?</span>`;
    const chars = s.slice(-cols).split('');
    const pad = Math.max(0, cols - chars.length);
    return `${'<span></span>'.repeat(pad)}${chars.map((c) => `<span>${c}</span>`).join('')}`;
  }

  function digits2(n) {
    const s = String(n);
    return s.length === 1 ? ['', s[0]] : [s[s.length - 2], s[s.length - 1]];
  }

  function digits3(n) {
    const s = String(n);
    if (s.length === 1) return ['', '', s[0]];
    if (s.length === 2) return ['', s[0], s[1]];
    return [s[s.length - 3], s[s.length - 2], s[s.length - 1]];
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
              const spanCols = Number(cur.dataset.span || 0);
              if (spanCols > 1) {
                cur.innerHTML = renderVDivCells(val, spanCols);
              } else {
                cur.textContent = val || '?';
              }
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
     STEP 1 (index 0): 知识点 1 · 确定十位上的商（教材 p.9 · 648 ÷ 24 第一步）
     ======================================================================== */
  function renderStep0TensTrial(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const digitsOk = local.s0Digits === 'two';
    const q1 = local.s0TryQ1;
    const prod = q1 ? 24 * q1 : null;
    const diff = q1 ? 64 - prod : null;
    const tooBig = q1 !== null && prod > 64;
    const tooSmall = q1 !== null && diff >= 24;
    const exactOk = q1 === 2;

    const pCells = prod !== null ? digits2(prod) : ['', ''];
    const rCells = (diff !== null && diff >= 0) ? digits2(diff) : ['', ''];

    let statusNote = digitsOk
      ? '把 24 看成 20 试商，点下方数字试着算十位（64 ÷ 24）'
      : '先看前两位 64 和 24 的大小，判断商是几位数';
    let statusCls = '';
    if (q1 !== null) {
      if (tooBig) {
        statusNote = `24 × ${q1} = ${prod}，比 64 大了！说明十位商 ${q1} 偏大，要调小！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (tooSmall) {
        statusNote = `24 × ${q1} = ${prod}，余 ${diff} ≥ 24！说明十位商 ${q1} 偏小，要调大！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (exactOk) {
        statusNote = `24 × 2 = 48，64 − 48 = 16（16 ＜ 24），十位商 2 正合适！`;
        statusCls = 'duo-vdiv-num-ok';
      }
    }

    const segCls = (val) => {
      if (local.s0Digits !== val) return '';
      return val === 'two' ? 'correct' : 'wrong';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">研学旅行一共有 648 人，每辆客车限乘客 24 人。用竖式算 648 ÷ 24，先确定十位上的商。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-seg-row ${!digitsOk && !locked ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#34455E;">前两位 64 ≥ 24，商是：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${segCls('one')}" data-s0d="one" type="button" ${locked ? 'disabled' : ''}>一位数</button>
            <button class="duo-seg-btn ${segCls('two')}" data-s0d="two" type="button" ${locked ? 'disabled' : ''}>两位数</button>
          </div>
        </div>

        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div class="duo-vdiv-est">${digitsOk ? '<span>20</span><span class="duo-vdiv-est-arrow">↑</span>' : ''}</div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div class="${digitsOk && q1 === null ? 'duo-vdiv-blank is-next-hint' : (exactOk ? 'duo-vdiv-num-ok' : (q1 ? 'duo-vdiv-num-bad' : ''))}" style="${digitsOk && q1 === null ? 'pointer-events:none;' : ''}">${q1 ?? '?'}</div>
            <div></div>

            <div class="duo-vdiv-bar-top"></div>

            <div>24</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>6</div><div>4</div><div>8</div>

            <div></div><div></div>
            <div class="${tooBig ? 'duo-vdiv-num-bad' : ''}">${pCells[0]}</div>
            <div class="${tooBig ? 'duo-vdiv-num-bad' : ''}">${pCells[1]}</div>
            <div></div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${tooBig ? '' : rCells[0]}</div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${tooBig ? '×' : rCells[1]}</div>
            <div></div>
          </div>
          <div class="duo-vdiv-note ${statusCls}">${statusNote}</div>
        </div>

        ${digitsOk ? `
          <div class="duo-trial-row">
            <div style="font-size:13.5px;font-weight:700;color:#34455E;">点选十位上的商试一试：</div>
            <div class="duo-trial-btns cols-3">
              ${[1, 2, 3].map((n) => {
                let c = '';
                if (q1 === n) c = n === 2 ? 'correct' : 'wrong';
                return `<button class="duo-trial-btn num-font ${c}" data-s0q="${n}" type="button" ${locked ? 'disabled' : ''}>${n}</button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s0d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s0d;
        local.s0Digits = val;
        local.feedback = null;
        if (val === 'two') audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    mainEl.querySelectorAll('[data-s0q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const n = Number(btn.dataset.s0q);
        local.s0TryQ1 = n;
        local.feedback = null;
        if (n === 2) audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    const ready = digitsOk && q1 !== null;
    const doCheck = () => {
      if (!ready) return;
      const ok = q1 === 2;
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 十位调商成功！',
          msg: '把 24 看成 20 初商 3 算得 72＞64（商大了），及时调小成 2，余 16＜24！下面接着落个位！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: tooBig ? '商 3 偏大了，调小成 2 试试！' : '余数比 24 大，商偏小了！',
          msg: '24 × 3 = 72 ＞ 64，所以十位应该调商 2（24 × 2 = 48，余 16）。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 1 续 · 落个位继续试商与调商（648 ÷ 24 第二步）
     ======================================================================== */
  function renderStep1OnesTrial(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const q2 = local.s1TryQ2;
    const prod = q2 ? 24 * q2 : null;
    const diff = q2 ? 168 - prod : null;
    const tooBig = q2 !== null && prod > 168;
    const tooSmall = q2 !== null && diff >= 24;
    const exactOk = q2 === 7;

    const pCells = prod !== null ? digits3(prod) : ['', '', ''];
    const rCells = (diff !== null && diff >= 0) ? digits3(diff) : ['', '', ''];

    let statusNote = '把 24 看成 20，想 20 × 8 = 160，点下方数字试算 168 ÷ 24';
    let statusCls = '';
    if (q2 !== null) {
      if (tooBig) {
        statusNote = `24 × ${q2} = ${prod}，比 168 大了！又商大了，及时调小！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (tooSmall) {
        statusNote = `24 × ${q2} = ${prod}，余数 ${diff} ≥ 24，商偏小了，要调大！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (exactOk) {
        statusNote = `24 × 7 = 168，余数是 0！648 ÷ 24 = 27（辆），两次调商全搞定！`;
        statusCls = 'duo-vdiv-num-ok';
      }
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">十位商 2 余 16 后，把个位的 8 落下来变成 168，接着确定个位上的商。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div class="duo-vdiv-est"><span>20</span><span class="duo-vdiv-est-arrow">↑</span></div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div>2</div>
            <div class="${q2 === null ? 'duo-vdiv-blank is-next-hint' : (exactOk ? 'duo-vdiv-num-ok' : 'duo-vdiv-num-bad')}" style="${q2 === null ? 'pointer-events:none;' : ''}">${q2 ?? '?'}</div>

            <div class="duo-vdiv-bar-top"></div>

            <div>24</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>6</div><div>4</div><div>8</div>

            <div></div><div></div>
            <div>4</div><div>8</div><div></div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div>1</div><div>6</div><div>8</div>

            <div></div><div></div>
            <div class="${tooBig ? 'duo-vdiv-num-bad' : ''}">${pCells[0]}</div>
            <div class="${tooBig ? 'duo-vdiv-num-bad' : ''}">${pCells[1]}</div>
            <div class="${tooBig ? 'duo-vdiv-num-bad' : ''}">${pCells[2]}</div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${tooBig ? '' : rCells[0]}</div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${tooBig ? '' : rCells[1]}</div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${tooBig ? '×' : rCells[2]}</div>
          </div>
          <div class="duo-vdiv-note ${statusCls}">${statusNote}</div>
        </div>

        <div class="duo-trial-row">
          <div style="font-size:13.5px;font-weight:700;color:#34455E;">点选个位上的商试一试：</div>
          <div class="duo-trial-btns" style="grid-template-columns:repeat(4,1fr);">
            ${[6, 7, 8, 9].map((n) => {
              let c = '';
              if (q2 === n) c = n === 7 ? 'correct' : 'wrong';
              return `<button class="duo-trial-btn num-font ${c}" data-s1q="${n}" type="button" ${locked ? 'disabled' : ''}>${n}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s1q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const n = Number(btn.dataset.s1q);
        local.s1TryQ2 = n;
        local.feedback = null;
        if (n === 7) audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    const ready = q2 !== null;
    const doCheck = () => {
      if (!ready) return;
      const ok = q2 === 7;
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 两次调商全部通关！至少需要 27 辆车！',
          msg: '试商过程中往往不能一次找准，发现商大了就及时调小，648 ÷ 24 = 27（辆）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: tooBig ? '又商大了，往下调 1 试试！' : '余数还够再分 1 份，商偏小了！',
          msg: '24 × 8 = 192 ＞ 168，调小成 7：24 × 7 = 168，正好除尽！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 2 · 完整竖式笔算（教材 p.10 · 650 ÷ 26）
     ======================================================================== */
  function renderStep2VDiv650(mainEl, footerEl) {
    const v = local.s2Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['est', 'q1', 'p1', 'r1', 'q2', 'p2'];
    const nextHintKey = (!checked && !locked && !local.s2Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s2Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">先填出把 26 看成几十来试商，再用竖式计算 650 ÷ 26。</h1>

      <div class="duo-stage">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div style="display:flex;flex-direction:column;align-items:center;gap:1px;">
              <button class="duo-vdiv-blank ${bCls('est', '30')}" data-s2k="est" type="button" style="min-width:40px;height:26px;font-size:14px;" ${locked ? 'disabled' : ''}>${v.est || '?'}</button>
              <span class="duo-vdiv-est-arrow">↑</span>
            </div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <button class="duo-vdiv-blank ${bCls('q1', '2')}" data-s2k="q1" type="button" ${locked ? 'disabled' : ''}>${v.q1 || '?'}</button>
            <button class="duo-vdiv-blank ${bCls('q2', '5')}" data-s2k="q2" type="button" ${locked ? 'disabled' : ''}>${v.q2 || '?'}</button>

            <div class="duo-vdiv-bar-top"></div>

            <div>26</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>6</div><div>5</div><div>0</div>

            <div></div><div></div>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('p1', '52')}" data-s2k="p1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.p1, 2)}</button>
            </div>
            <div></div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('r1', '13')}" data-s2k="r1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.r1, 2)}</button>
            </div>
            <div>0</div>

            <div></div><div></div>
            <button class="duo-vdiv-blank is-wide is-span-3 ${bCls('p2', '130')}" data-s2k="p2" data-span="3" style="grid-column:3 / 6;" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.p2, 3)}</button>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div><div></div><div>0</div>
          </div>
          <div class="duo-vdiv-note">小习惯：试商后，计算要用原除数 26 乘商哦！</div>
        </div>
      </div>
    `;

    const allFilled = () => order.every((k) => Boolean(v[k].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.est.trim() === '30' && v.q1.trim() === '2' && v.p1.trim() === '52'
        && v.r1.trim() === '13' && v.q2.trim() === '5' && v.p2.trim() === '130';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 笔算稳稳拿下！650 ÷ 26 = 25',
          msg: '把 26 看成 30 试商，十位商 2（26×2=52）余 13，落 0 得 130，个位商 5（26×5=130）正好除尽！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下竖式里的红框哦',
          msg: '26 用五入法看成 30；65÷26 商 2 余 13，落 0 变 130；130÷26 试商 4 偏小，调成 5 正好！'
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
     STEP 4 (index 3): 知识点 2 巩固 · 竖式算理理解（辅材 p.14 第 2 题）
     ======================================================================== */
  function renderStep3AppleMeaning(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const opts = [
      { id: 'A', text: 'A. 36 个苹果装 1 箱，还剩 12 个' },
      { id: 'B', text: 'B. 360 个苹果装 10 箱，还剩 12 个' },
      { id: 'C', text: 'C. 360 个苹果装 10 箱，还剩 120 个' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">王叔叔摘了 360 个苹果，每箱装 24 个，可以装多少箱？竖式中虚线框出的部分表示的是：</h1>

      <div class="duo-stage" style="gap:12px;">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div></div><div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div class="duo-vdiv-hl-single">1</div>
            <div>5</div>

            <div class="duo-vdiv-bar-top"></div>

            <div>24</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>3</div><div>6</div><div>0</div>

            <div></div><div></div>
            <div class="duo-vdiv-hl-pair"><span>2</span><span>4</span></div>
            <div></div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div class="duo-vdiv-hl-pair"><span>1</span><span>2</span></div>
            <div>0</div>

            <div></div><div></div>
            <div>1</div><div>2</div><div>0</div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div><div></div><div>0</div>
          </div>
          <div class="duo-vdiv-note">仔细看看虚线框里的 1、24、12 分别在什么数位上！</div>
        </div>

        <div class="duo-choice-stack">
          ${opts.map((opt) => {
            let cls = '';
            if (checked) {
              if (local.s3Pick === opt.id) cls = opt.id === 'C' ? 'correct' : 'wrong';
            } else if (local.s3Pick === opt.id) {
              cls = 'selected';
            }
            return `<button class="duo-choice-btn ${cls}" data-s3opt="${opt.id}" type="button" ${locked ? 'disabled' : ''}>${opt.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s3opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Pick = btn.dataset.s3opt;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s3Pick);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s3Pick === 'C';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 算理透彻！真正看懂了位值！',
          msg: '1 在十位表示装了 10 箱（24 在百位十位即 240 个），余下的 12 也在百位十位，表示还剩 120 个！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看 24 和 12 对齐的是哪两个数位哦',
          msg: '商 1 在十位代表 10 箱（装走 240 个），剩下的 12 在百位和十位上，是 12 个十 = 120 个！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（总结除数是两位数的笔算与调商心法）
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
      <h1 class="duo-prompt-stem">把除数是两位数的除法笔算与调商心法补充完整</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>计算三位数除以两位数，先看被除数的${renderSlot(0)}，判断商是几位数。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>把除数看成整十数试商；试商往往不能一次找准，商大了及时${renderSlot(1)}，商小了及时${renderSlot(2)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>除到哪一位商就写在那一位上，不够商 1 时用${renderSlot(3)}占位，每次余数必须比除数小。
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
          head: '✦ 两位数除法总心法已掌握！',
          msg: '一看前两位定商位，二用四舍五入及时调商，三防末尾不够商 1 忘写 0！下面进入实战练习！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '提示：先看前两位；商大调小、商小调大；不够商 1 用 0 占位。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 不用计算比大小（教材 p.10 练一练第 1 题）
     ======================================================================== */
  function renderStep5CompareSize(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const nextRowId = (!checked && !locked)
      ? CMP_ITEMS.find((it) => !local.s5Picks[it.id])?.id
      : null;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">不用算出精确结果，判断每道除法算式与右边数的大小关系。</h1>

      <div class="duo-stage" style="gap:10px;">
        ${CMP_ITEMS.map((item) => {
          const picked = local.s5Picks[item.id];
          const isNext = nextRowId === item.id;
          return `
            <div class="duo-seg-row ${isNext ? 'is-next-row' : ''}">
              <span class="duo-seg-expr num-font">${item.left}</span>
              <div class="duo-seg-btns">
                ${['<', '=', '>'].map((sym) => {
                  let cls = '';
                  if (checked) {
                    if (picked === sym) cls = sym === item.ans ? 'correct' : 'wrong';
                  } else if (picked === sym) {
                    cls = 'selected';
                  }
                  const label = sym === '<' ? '＜' : (sym === '>' ? '＞' : '＝');
                  return `<button class="duo-seg-btn num-font ${cls}" data-cid="${item.id}" data-csym="${sym}" type="button" style="min-width:38px;font-size:15px;" ${locked ? 'disabled' : ''}>${label}</button>`;
                }).join('')}
              </div>
              <span class="duo-seg-expr num-font">${item.right}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-cid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s5Picks[btn.dataset.cid] = btn.dataset.csym;
        local.feedback = null;
        render();
      });
    });

    const allPicked = CMP_ITEMS.every((it) => Boolean(local.s5Picks[it.id]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = CMP_ITEMS.every((it) => local.s5Picks[it.id] === it.ans);
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 估算数感超敏锐！全对！',
          msg: '26＜27 商是一位数＜10；21×20=420＜602 所以＞20；18×30=540＞487 所以＜30！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再把除数乘右边的整十数比一比哦',
          msg: '乘法反推最快：27×10=270＞263（＜）；21×20=420＜602（＞）；18×30=540＞487（＜）！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★☆☆ 商末尾有 0 的竖式实战（辅材 p.14 · 323 ÷ 16）
     ======================================================================== */
  function renderStep6ZeroEndVDiv(mainEl, footerEl) {
    const v = local.s6Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['q1', 'prod1', 'q2', 'rem'];
    const nextHintKey = (!checked && !locked && !local.s6Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s6Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用竖式计算 323 ÷ 16（注意：十位刚好除尽后，个位不够商 1 怎么办？）。</h1>

      <div class="duo-stage">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div></div><div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <button class="duo-vdiv-blank ${bCls('q1', '2')}" data-s6k="q1" type="button" ${locked ? 'disabled' : ''}>${v.q1 || '?'}</button>
            <button class="duo-vdiv-blank ${bCls('q2', '0')}" data-s6k="q2" type="button" ${locked ? 'disabled' : ''}>${v.q2 || '?'}</button>

            <div class="duo-vdiv-bar-top"></div>

            <div>16</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>3</div><div>2</div><div>3</div>

            <div></div><div></div>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('prod1', '32')}" data-s6k="prod1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.prod1, 2)}</button>
            </div>
            <div></div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div><div></div>
            <button class="duo-vdiv-blank ${bCls('rem', '3')}" data-s6k="rem" type="button" ${locked ? 'disabled' : ''}>${v.rem || '?'}</button>
          </div>
          <div class="duo-vdiv-note">小习惯：商的个位不够商 1 一定要写 0 占位，余数要比除数 16 小哦！</div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.q1.trim() && v.prod1.trim() && v.q2.trim() && v.rem.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.q1.trim() === '2' && v.prod1.trim() === '32' && v.q2.trim() === '0' && v.rem.trim() === '3';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太稳了！没有漏掉末尾的 0！',
          msg: '32 ÷ 16 = 2 写在十位（2×16=32 刚好除尽），个位 3 ＜ 16 不够商 1，个位写 0 占位，余 3！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下竖式里的红框哦',
          msg: '十位 32 ÷ 16 = 2（下面写 32），落个位 3 不够除以 16，商的个位必须写 0，余数是 3。'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s6k',
      valsObj: local.s6Vals,
      activeKeyField: 's6Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · ★★☆ 综合应用（辅材 p.14 第 3 题 · 小麦装袋去尾法）
     ======================================================================== */
  function renderStep7WheatBags(mainEl, footerEl) {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    const bCls = () => {
      if (checked) return v.bags === '27' ? 'is-correct' : 'is-wrong';
      if (local.s7Active === 'bags') return 'is-active';
      if (!v.bags.trim() && !locked) return 'is-next-hint';
      return v.bags ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">小麦是我国三大主粮作物之一。王爷爷要将收获的 940 千克小麦装袋，每袋装 34 千克，这些小麦最多可以装满多少袋？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">最多可以装满</div>
          <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls()}" data-s7k="bags" type="button" style="min-width:64px;height:40px;font-size:19px;" ${locked ? 'disabled' : ''}>${v.bags || '?'}</button>
            <span>袋</span>
          </div>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:6px;">✦ 图解“去尾法”（问的是“装满”多少袋哦！）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #C5A66E;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:918;background:#EFE6D4;color:#5D4722;padding:6px 4px;">装满 27 袋共 918 千克<br><span class="num-font">34 × 27 = 918</span></div>
              <div style="flex:240;background:#F4ECE0;color:#8A7656;padding:6px 4px;border-left:1.5px dashed #C5A66E;">剩 22 千克<br>装不满 1 袋（舍去）</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.bags.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.bags.trim() === '27';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 分清了“去尾法”！太棒了！',
          msg: '940 ÷ 34 = 27（袋）…… 22（千克），剩下的 22 千克装不满 1 袋，所以最多装满 27 袋！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '仔细看题目问的是“装满”多少袋哦！',
          msg: '940 ÷ 34 = 27（袋）…… 22（千克），剩下的 22 千克不够 34 千克，装不满第 28 袋，应答 27 袋！'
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
     STEP 9 (index 8): 第三步 · ★★★ 压轴思维挑战（辅材 p.14 第 4 题 · 错中求解）
     ======================================================================== */
  function renderStep8Challenge(mainEl, footerEl) {
    const v = local.s8Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['quot', 'rem'];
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
      <h1 class="duo-prompt-stem">依依在计算一道除法算式时，把除数 38 错看成了 83，得到的商是 9，没有余数。这道题正确的商和余数各是多少？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">正确的商是</div>
          <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('quot', '19')}" data-s8k="quot" type="button" style="min-width:60px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.quot || '?'}</button>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">正确的余数是</div>
          <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('rem', '25')}" data-s8k="rem" type="button" style="min-width:60px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.rem || '?'}</button>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s8HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 “将错就错”两步走：① 被除数没看错，由错误算式 <strong class="num-font">被除数 ÷ 83 = 9</strong>，先算出原被除数 = <strong class="num-font">83 × 9 = 747</strong>；② 再算正确的除法 <strong class="num-font">747 ÷ 38</strong>！</div>`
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

    const allFilled = () => Boolean(v.quot.trim() && v.rem.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.quot.trim() === '19' && v.rem.trim() === '25';
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 太厉害了！攻克“错中求解”压轴题！',
          msg: '先将错就错算出被除数 83 × 9 = 747，再算 747 ÷ 38 = 19 …… 25！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数哦',
          msg: '先算原被除数：83 × 9 = 747，再用 747 ÷ 38：十位商 1 余 36，落 7 成 367，个位商 9（38×9=342），余 25！'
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
     VICTORY SCREEN — Opulent Compass Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('compass', 'u1l4')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第 04 课通关 · 《研学旅行》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《研学旅行》学例题 · 理知识 · 做练习 9 关全通</p>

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
    lessonId: 't01-l4',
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
