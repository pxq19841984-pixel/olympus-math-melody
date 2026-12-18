// 第一单元《整数除法（二）》· 第 6 课《整理与复习》（宙斯雷霆圣殿收官试炼）
// 三步架构：① 学例题（全单元四大核心复盘 + 宙斯趣味情景）→ ② 理知识（单元总图谱）→ ③ 做练习（教材综合 + 宙斯试炼）
// 100% 对齐 2027 春北师大版四下教材 p.13–14

import { audio } from '../audio.js?v=106';
import { createLessonSession } from '../lesson-session.js?v=106';
import { keypad } from '../keypad.js?v=106';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=106';

const TOTAL_STEPS = 9;

const HL_VDIV = '<span class="kp-text-gold">竖式笔算</span>';
const HL_INV = '<span class="kp-text-gold">乘除互逆</span>';
const HL_TEN = '<span class="kp-text-gold">整十数</span>';
const HL_RULE = '<span class="kp-text-gold">商不变</span>';
const HL_TRAP = '<span class="kp-text-gold">三大易错点</span>';
const HL_UNIT = '<span class="kp-text-gold">整数除法（二）</span>';

const STEP_KP_BANNERS = [
  `★ 复盘 1：两位数除法${HL_VDIV}（宙斯金橄榄装盒）`,
  `★ 复盘 2：${HL_INV}验算与商的变化规律`,
  `★ 复盘 3：宙斯雷电充能 · ${HL_TEN}与${HL_RULE}速算`,
  `★ 复盘 4：宙斯裁决 · 全单元${HL_TRAP}辨析`,
  `★ 理知识：搭建第一单元${HL_UNIT}总图谱`,
  `★ 做练习 · ★☆☆ 宙斯的圣山演讲（两步乘除）`,
  `★ 做练习 · ★★☆ 丰收奇迹 · “小粒种”巧算`,
  `★ 做练习 · ★★☆ 宙斯雷霆车队（进一法 vs 去尾法）`,
  `★ 做练习 · ★★★ 宙斯雷霆密室终极挑战`
];

const SUMMARY_CHIPS = [
  { id: 'verify', text: '验算' },
  { id: 'same', text: '不变' },
  { id: 'small', text: '小' },
  { id: 'inv', text: '逆运算' }
];
const SUMMARY_ANS = ['small', 'inv', 'verify', 'same'];

const BOLT_ITEMS = [
  { id: 'q1', expr: '150 ÷ 30 =', ans: '5' },
  { id: 'q2', expr: '800 ÷ 20 =', ans: '40' },
  { id: 'q3', expr: '420 ÷ 70 =', ans: '6' },
  { id: 'q4', expr: '450 ÷ 50 =', ans: '9' }
];

const JUDGE_ITEMS = [
  { id: 'j1', text: '用“五入”法试商时，初商容易偏小，需要调大。', ans: 'yes' },
  { id: 'j2', text: '算 2400 ÷ 60 时把末尾的 0 全部划掉，得 24 ÷ 6 = 4。', ans: 'no' },
  { id: 'j3', text: '三位数除以两位数，商不是两位数，就是一位数。', ans: 'yes' }
];

export function mountUnit1Lesson6Fuxi(container, ctx) {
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

    // Step 0: 750 ÷ 24 = 31 …… 6 (教材 p.13)
    s0Vals: { q1: '', p1: '', r1: '', q2: '', p2: '', rem: '' },
    s0Active: null,

    // Step 1: 乘法验算 + 除数不变规律卡 (教材 p.13–14)
    s1Vals: { vq: '', vr: '', c1: '', c2: '', c3: '' },
    s1Active: null,

    // Step 2: 宙斯雷电充能 4 题速算 (教材 p.14 第 1 题)
    s2Vals: { q1: '', q2: '', q3: '', q4: '' },
    s2Active: null,

    // Step 3: 宙斯避坑裁决 3 题对错判断
    s3Picks: {},

    // Step 4: 理知识 (第一单元总图谱 4 词块)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ 宙斯的圣山演讲 (教材 p.14 第 3 题 · 900 字)
    s5Vals: { mins: '', words: '' },
    s5Active: null,

    // Step 6: ★★☆ 杂交水稻“小粒种” (教材 p.14 第 4 题)
    s6Vals: { kilo: '', grams: '', save: '' },
    s6Active: null,

    // Step 7: ★★☆ 宙斯雷霆车队 (380 ÷ 45 · 进一法 vs 去尾法)
    s7Vals: { cars: '', towers: '' },
    s7Active: null,

    // Step 8: ★★★ 宙斯雷霆密室终极挑战 (最大被除数 + 720÷45 巧算)
    s8Vals: { keyA: '', keyB: '' },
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

    const spawnVolley = (ox, oy, count = 52) => {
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
          decay: 0.0042 + Math.random() * 0.003
        });
      }
    };

    animTimers.push(setTimeout(() => spawnVolley(W() * 0.16, H() * 0.52, 52), 80));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.84, H() * 0.52, 52), 340));
    animTimers.push(setTimeout(() => spawnVolley(W() * 0.50, H() * 0.18, 64), 620));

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
          <h3>📖 第一单元总笔记 · 整数除法（二）</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 笔算与<span class="kp-text-gold-light">试商调商</span></div>
            <div>• 先看被除数前两位定商的位数；再按“四舍五入”把除数看成整十数试商。</div>
            <div>• 四舍商易大要调小，五入商易小要调大；用<strong>原除数</strong>乘商，余数必须比除数小。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. <span class="kp-text-gold-light">乘除互逆</span>与验算</div>
            <div>• 除法是乘法的逆运算，验算公式：<strong class="num-font">商 × 除数 + 余数 = 被除数</strong>。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 3. 商不变规律与应用题铁律</div>
            <div>• 被除数和除数同时乘或除以相同的数（零除外），商不变。</div>
            <div>• 全部运完/租车用<strong>进一法</strong>；装满几盒/点亮几座用<strong>去尾法</strong>。</div>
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
        lessonId: 't01-l6',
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
              <div class="duo-topbar-lesson">第6课 · 整理与复习</div>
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
      case 0: renderStep0VDiv750(mainEl, footerEl); break;
      case 1: renderStep1VerifyAndRule(mainEl, footerEl); break;
      case 2: renderStep2ZeusCharge(mainEl, footerEl); break;
      case 3: renderStep3ZeusJudge(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5ZeusSpeech(mainEl, footerEl); break;
      case 6: renderStep6RiceSeeds(mainEl, footerEl); break;
      case 7: renderStep7ZeusFleet(mainEl, footerEl); break;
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
            ${fb.ok ? (local.step === TOTAL_STEPS - 1 ? '点亮雷霆圣殿 ✦' : '继续') : (fb.canRetry ? '再试一次' : '继续')}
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
     STEP 1 (index 0): 复盘 1 · 竖式笔算 750 ÷ 24（教材 p.13 · 宙斯金橄榄）
     ======================================================================== */
  function renderStep0VDiv750(mainEl, footerEl) {
    const v = local.s0Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['q1', 'p1', 'r1', 'q2', 'p2', 'rem'];
    const nextHintKey = (!checked && !locked && !local.s0Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s0Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">宙斯为圣殿庆典准备了 750 枚金橄榄，每 24 枚装成 1 盒。能装满多少盒？还剩多少枚？用竖式算一算。</h1>

      <div class="duo-stage">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div class="duo-vdiv-est"><span>20</span><span class="duo-vdiv-est-arrow">↑</span></div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <button class="duo-vdiv-blank ${bCls('q1', '3')}" data-s0k="q1" type="button" ${locked ? 'disabled' : ''}>${v.q1 || '?'}</button>
            <button class="duo-vdiv-blank ${bCls('q2', '1')}" data-s0k="q2" type="button" ${locked ? 'disabled' : ''}>${v.q2 || '?'}</button>

            <div class="duo-vdiv-bar-top"></div>

            <div>24</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>7</div><div>5</div><div>0</div>

            <div></div><div></div>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('p1', '72')}" data-s0k="p1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.p1, 2)}</button>
            </div>
            <div></div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div>
            <button class="duo-vdiv-blank ${bCls('r1', '3')}" data-s0k="r1" type="button" ${locked ? 'disabled' : ''}>${v.r1 || '?'}</button>
            <div>0</div>

            <div></div><div></div>
            <div></div>
            <div style="grid-column:4/6;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('p2', '24')}" data-s0k="p2" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.p2, 2)}</button>
            </div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div><div></div>
            <button class="duo-vdiv-blank ${bCls('rem', '6')}" data-s0k="rem" type="button" ${locked ? 'disabled' : ''}>${v.rem || '?'}</button>
          </div>
          <div class="duo-vdiv-note">按闪烁顺序一步步填完竖式，检查余数要比 24 小哦！</div>
        </div>
      </div>
    `;

    const allFilled = () => order.every((k) => Boolean(v[k].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.q1.trim() === '3' && v.p1.trim() === '72' && v.r1.trim() === '3'
        && v.q2.trim() === '1' && v.p2.trim() === '24' && v.rem.trim() === '6';
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 笔算满分！可装满 31 盒，还剩 6 枚！',
          msg: '十位 75÷24 商 3（72）余 3，落 0 成 30；个位 30÷24 商 1（24）余 6（6＜24）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数字哦',
          msg: '24×3=72，75−72=3，落 0 得 30；30÷24 商 1（24×1=24），余 30−24=6。'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s0k',
      valsObj: local.s0Vals,
      activeKeyField: 's0Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 复盘 2 · 乘除互逆验算 + 除数不变规律卡（教材 p.13–14）
     ======================================================================== */
  function renderStep1VerifyAndRule(mainEl, footerEl) {
    const v = local.s1Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['vq', 'vr', 'c1', 'c2', 'c3'];
    const nextHintKey = (!checked && !locked && !local.s1Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s1Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">先帮宙斯用乘法验算 750 ÷ 24 = 31……6，再找规律直接填出下面 3 道题的商。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">除法是乘法的逆运算 · 乘法验算</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:17px;">
            24 × <button class="duo-inline-blank ${bCls('vq', '31')}" data-s1k="vq" type="button" style="min-width:48px;" ${locked ? 'disabled' : ''}>${v.vq || '?'}</button>
            + <button class="duo-inline-blank ${bCls('vr', '6')}" data-s1k="vr" type="button" style="min-width:42px;" ${locked ? 'disabled' : ''}>${v.vr || '?'}</button>
            = 750
          </div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">教材规律卡 · 除数不变，观察被除数与商</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:17px;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span>560 ÷ 14 =</span>
              <button class="duo-inline-blank ${bCls('c1', '40')}" data-s1k="c1" type="button" style="min-width:54px;" ${locked ? 'disabled' : ''}>${v.c1 || '?'}</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span>280 ÷ 14 =</span>
              <button class="duo-inline-blank ${bCls('c2', '20')}" data-s1k="c2" type="button" style="min-width:54px;" ${locked ? 'disabled' : ''}>${v.c2 || '?'}</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span>28 ÷ 14 =</span>
              <button class="duo-inline-blank ${bCls('c3', '2')}" data-s1k="c3" type="button" style="min-width:54px;" ${locked ? 'disabled' : ''}>${v.c3 || '?'}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const allFilled = () => order.every((k) => Boolean(v[k].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.vq.trim() === '31' && v.vr.trim() === '6'
        && v.c1.trim() === '40' && v.c2.trim() === '20' && v.c3.trim() === '2';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 验算与规律全掌握！',
          msg: '24×31+6=750；除数 14 不变时，560→280（÷2）商 40→20，280→28（÷10）商 20→2！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数哦',
          msg: '验算：24×31+6=750；规律卡：560÷14=40，280÷14=20，28÷14=2。'
        };
      }
      render();
    };

    bindKeypadGroup(mainEl, footerEl, {
      attr: 'data-s1k',
      valsObj: local.s1Vals,
      activeKeyField: 's1Active',
      allFilledFn: allFilled,
      doCheckFn: doCheck
    });

    renderFooter(footerEl, { ready: allFilled(), onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 复盘 3 · 宙斯雷电充能 4 题速算（教材 p.14 第 1 题）
     ======================================================================== */
  function renderStep2ZeusCharge(mainEl, footerEl) {
    const v = local.s2Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = BOLT_ITEMS.map((it) => it.id);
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
      <h1 class="duo-prompt-stem">给宙斯的雷霆穹顶充能！用口算或商不变规律，快速算出 4 道闪电算式。</h1>

      <div class="duo-adjust-grid">
        ${BOLT_ITEMS.map((item) => `
          <div class="duo-adjust-item" style="padding:14px 10px;gap:10px;">
            <div class="num-font" style="font-size:17px;font-weight:800;color:#162842;">⚡ ${item.expr}</div>
            <button class="duo-inline-blank ${bCls(item.id, item.ans)}" data-s2k="${item.id}" type="button" style="min-width:58px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v[item.id] || '?'}</button>
          </div>
        `).join('')}
      </div>
    `;

    const allFilled = () => BOLT_ITEMS.every((it) => Boolean(v[it.id].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = BOLT_ITEMS.every((it) => v[it.id].trim() === it.ans);
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 雷霆穹顶充能 100%！',
          msg: '150÷30=5，800÷20=40（各划 1 个 0 得 80÷2），420÷70=6，450÷50=9！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有一道闪电充偏了，看看红框那题！',
          msg: '特别注意 800 ÷ 20 只能各划 1 个 0，变成 80 ÷ 2 = 40 哦！'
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
     STEP 4 (index 3): 复盘 4 · 宙斯裁决（全单元三大易错点判断对错）
     ======================================================================== */
  function renderStep3ZeusJudge(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const nextId = (!checked && !locked)
      ? JUDGE_ITEMS.find((it) => !local.s3Picks[it.id])?.id
      : null;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">三位小工匠给宙斯交了数学答卷，请你当小裁判，判断每句话是对还是错。</h1>

      <div class="duo-stage" style="gap:10px;">
        ${JUDGE_ITEMS.map((item) => {
          const pick = local.s3Picks[item.id];
          const cls = (val) => {
            if (checked) {
              if (pick === val) return val === item.ans ? 'correct' : 'wrong';
            } else if (pick === val) return 'selected';
            return '';
          };
          return `
            <div class="duo-seg-row ${nextId === item.id ? 'is-next-row' : ''}" style="align-items:center;">
              <span style="font-size:13.5px;font-weight:700;color:#1D2E46;line-height:1.45;flex:1;">${item.text}</span>
              <div class="duo-seg-btns" style="flex-shrink:0;">
                <button class="duo-seg-btn ${cls('yes')}" data-jid="${item.id}" data-jv="yes" type="button" style="min-width:44px;" ${locked ? 'disabled' : ''}>对</button>
                <button class="duo-seg-btn ${cls('no')}" data-jid="${item.id}" data-jv="no" type="button" style="min-width:44px;" ${locked ? 'disabled' : ''}>错</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-jid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Picks[btn.dataset.jid] = btn.dataset.jv;
        local.feedback = null;
        render();
      });
    });

    const allPicked = JUDGE_ITEMS.every((it) => Boolean(local.s3Picks[it.id]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = JUDGE_ITEMS.every((it) => local.s3Picks[it.id] === it.ans);
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 宙斯称赞你：裁决精准无误！',
          msg: '五入除数估大→初商偏小要调大（对）；2400÷60 只能各划 1 个 0 得 40（错）；三位数÷两位数商必为一位或两位数（对）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再仔细复核一下标红的那一条裁决哦',
          msg: '第 1 句对；第 2 句 2400÷60 只能划 1 个 0 应得 40（错）；第 3 句对！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（第一单元《整数除法（二）》总图谱）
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
      <h1 class="duo-prompt-stem">把第一单元 4 大核心法宝补充完整，准备迎接宙斯终极试炼</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span><strong>定商与试商：</strong>看前两位定商位，按“四舍五入”试商并及时调商，每次余数必须比除数${renderSlot(0)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span><strong>乘除互逆：</strong>除法是乘法的${renderSlot(1)}，可用“商 × 除数 + 余数 = 被除数”来${renderSlot(2)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span><strong>商不变规律：</strong>被除数和除数同时乘或除以相同的数（零除外），商${renderSlot(3)}。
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
          head: '✦ 第一单元知识图谱组装完成！',
          msg: '你已集齐整单元全部法宝！接下来闯过最后 4 道试炼，点亮宙斯雷霆圣殿！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '顺序是：小 → 逆运算 → 验算 → 不变。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 宙斯的圣山演讲（教材 p.14 第 3 题 · 900 字）
     ======================================================================== */
  function renderStep5ZeusSpeech(mainEl, footerEl) {
    const v = local.s5Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    const order = ['mins', 'words'];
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
      <h1 class="duo-prompt-stem">宙斯为圣山大会准备了一篇 900 字的演讲稿，预计 4 分钟讲完。(1) 如果信使平均每分钟抄写 60 字，抄完大约需要多少分钟？(2) 按宙斯同样的语速，作一场 10 分钟的演讲大约要准备多少字？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 信使抄完大约需要</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('mins', '15')}" data-s5k="mins" type="button" style="min-width:58px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.mins || '?'}</button>
            <span>分钟</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 10 分钟演讲要准备</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('words', '2250')}" data-s5k="words" type="button" style="min-width:66px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.words || '?'}</button>
            <span>字</span>
          </div>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:5px;">✦ 两步拆解思路</div>
            <div class="num-font" style="font-weight:700;">(1) 900 ÷ 60 = 90 ÷ 6 = <strong>15（分钟）</strong></div>
            <div class="num-font" style="font-weight:700;margin-top:4px;">(2) 先算每分钟讲多少字：900 ÷ 4 = 225（字/分）→ 225 × 10 = <strong>2250（字）</strong></div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.mins.trim() && v.words.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.mins.trim() === '15' && v.words.trim() === '2250';
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 圣山演讲准备妥当！两问全对！',
          msg: '900÷60=15 分钟；每分钟讲 900÷4=225 字，10 分钟就是 225×10=2250 字！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再算一算红框那一问哦',
          msg: '(1) 900÷60=15 分钟；(2) 先算 1 分钟讲 900÷4=225 字，再乘 10 得 2250 字。'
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
     STEP 7 (index 6): 第三步 · ★★☆ 丰收奇迹“小粒种”（教材 p.14 第 4 题）
     ======================================================================== */
  function renderStep6RiceSeeds(mainEl, footerEl) {
    const v = local.s6Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['kilo', 'grams', 'save'];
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
      <h1 class="duo-prompt-stem">普通杂交水稻种子约 25 克/千粒，科学家培育的“小粒种”约 14 克/千粒。(1) 200 克普通种子约有多少千粒？相同千粒数的“小粒种”约重多少克？(2) 王伯伯种 25 亩地用“小粒种”共节省 950 元，平均每亩节省多少元？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">200 克普通种子约有</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('kilo', '8')}" data-s6k="kilo" type="button" style="min-width:54px;height:36px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.kilo || '?'}</button>
            <span>千粒</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">相同千粒数“小粒种”重</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('grams', '112')}" data-s6k="grams" type="button" style="min-width:58px;height:36px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.grams || '?'}</button>
            <span>克</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">平均每亩节省成本</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('save', '38')}" data-s6k="save" type="button" style="min-width:58px;height:36px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.save || '?'}</button>
            <span>元</span>
          </div>
        </div>
      </div>
    `;

    const allFilled = () => order.every((k) => Boolean(v[k].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.kilo.trim() === '8' && v.grams.trim() === '112' && v.save.trim() === '38';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太厉害了！三问一气呵成！',
          msg: '200÷25=8 千粒；8×14=112 克（重量省了近一半！）；950÷25=38 元/亩！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框那一问哦',
          msg: '提示：200÷25=8 千粒；8×14=112 克；950÷25 可巧算 (950×4)÷(25×4)=3800÷100=38 元！'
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
     STEP 8 (index 7): 第三步 · ★★☆ 宙斯雷霆车队（进一法 vs 去尾法双考）
     ======================================================================== */
  function renderStep7ZeusFleet(mainEl, footerEl) {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    const order = ['cars', 'towers'];
    const nextHintKey = (!checked && !locked && !local.s7Active)
      ? order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s7Active === key) return 'is-active';
      if (nextHintKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">雷霆工坊锻造了 380 支小闪电送往宙斯神殿。(1) 每辆云车最多装 45 支，全部运完至少需要派几辆云车？(2) 每 45 支可以点亮 1 座雷霆灯塔，这些闪电最多能点亮几座灯塔？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 全部运完至少派云车</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('cars', '9')}" data-s7k="cars" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.cars || '?'}</button>
            <span>辆</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 最多能点亮灯塔</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('towers', '8')}" data-s7k="towers" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.towers || '?'}</button>
            <span>座</span>
          </div>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:6px;">✦ 图解同一算式的“进一法”与“去尾法”</div>
            <div class="num-font" style="font-weight:700;margin-bottom:6px;">380 ÷ 45 = 8 …… 20（支）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #C5A66E;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:360;background:#EFE6D4;color:#5D4722;padding:6px 4px;">装满 8 份（360 支）<br>点亮 8 座灯塔</div>
              <div style="flex:120;background:#1A3A63;color:#FFE49E;padding:6px 4px;">剩 20 支<br>运完要 +1 辆 = 9 辆</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.cars.trim() && v.towers.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.cars.trim() === '9' && v.towers.trim() === '8';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 进一法与去尾法彻底分清啦！',
          msg: '380 ÷ 45 = 8 …… 20：运完不能落下 20 支→进一法 9 辆；20 支点不亮第 9 座灯塔→去尾法 8 座！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '同样余 20 支，两问的处理方式刚好相反哦！',
          msg: '380 ÷ 45 = 8 …… 20：全部运完需要 8+1=9 辆云车；最多只能点亮 8 座灯塔！'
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
     STEP 9 (index 8): 第三步 · ★★★ 宙斯雷霆密室终极挑战（两把数字钥匙）
     ======================================================================== */
  function renderStep8Challenge(mainEl, footerEl) {
    const v = local.s8Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['keyA', 'keyB'];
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
      <h1 class="duo-prompt-stem">打开宙斯雷霆圣殿大门需要两把数字钥匙：(1) 已知 A ÷ 25 = 16 …… B，要使被除数 A 最大，A 是多少？(2) 巧用商不变的规律算一算 720 ÷ 45，得数是多少？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">🔑 钥匙 1（最大被除数 A）</div>
          <button class="duo-inline-blank ${bCls('keyA', '424')}" data-s8k="keyA" type="button" style="min-width:64px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.keyA || '?'}</button>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">🔑 钥匙 2（720 ÷ 45 的商）</div>
          <button class="duo-inline-blank ${bCls('keyB', '16')}" data-s8k="keyB" type="button" style="min-width:64px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.keyB || '?'}</button>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s8HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 钥匙 1：余数 B ＜ 25，最大只能是 <strong>24</strong>，所以 <strong class="num-font">A = 25 × 16 + 24</strong>；钥匙 2：把 720 和 45 同时除以 9，变成 <strong class="num-font">80 ÷ 5</strong>（或同时乘 2 变成 <strong class="num-font">1440 ÷ 90</strong>）！</div>`
              : `<button id="btn-s8-hint" type="button" style="font-size:13.5px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要宙斯给一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s8-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s8HintOpen = true;
      render();
    });

    const allFilled = () => Boolean(v.keyA.trim() && v.keyB.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.keyA.trim() === '424' && v.keyB.trim() === '16';
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 雷霆圣殿大门轰然开启！',
          msg: '钥匙 1：25×16+24=424；钥匙 2：(720÷9)÷(45÷9)=80÷5=16！第一单元完美收官！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的钥匙数字哦',
          msg: '钥匙 1：余数最大 24，25×16+24=424；钥匙 2：720÷45 = 80÷5 = 16！'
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
     VICTORY SCREEN — Opulent Aegis Shield Medallion + Temple Lit Celebration
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;
    const t01Lit = state.templeProgress?.t01?.status === 'lit';

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('shield', 'u1l6')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">
            ${t01Lit ? '⚡ 第一单元 6 课全通 · 宙斯雷霆圣殿已点亮' : '第 06 课通关 · 《整理与复习》神盾勋章已点亮'}
          </div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">
            ${t01Lit ? '宙斯为你送上雷霆祝福，下一站雅典娜几何圣殿已开启！' : '《整理与复习》温故 · 理图谱 · 宙斯试炼 9 关全通'}
          </p>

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
            <button class="icon-pill" id="btn-v-notes" type="button" style="height:40px;justify-content:center;width:100%;">📖 回看第一单元总笔记</button>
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
    lessonId: 't01-l6',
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
