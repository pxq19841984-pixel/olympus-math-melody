// 第一单元《整数除法（二）》· 第 3 课《读书计划》
// 三步预习架构：① 学例题（四舍试商 · 五入调商 · 竖式验算 · 避坑诊所）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材 p.6–7 及预习辅材 p.11–12

import { audio } from '../audio.js?v=105';
import { createLessonSession } from '../lesson-session.js?v=105';
import { keypad } from '../keypad.js?v=105';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=105';

const TOTAL_STEPS = 9;

const HL_SISH = '<span class="kp-text-gold">四舍</span>';
const HL_WURU = '<span class="kp-text-gold">五入</span>';
const HL_TEN = '<span class="kp-text-gold">整十数</span>';
const HL_ADJ = '<span class="kp-text-gold">调商</span>';
const HL_VER = '<span class="kp-text-gold">验算</span>';
const HL_SSWR = '<span class="kp-text-gold">四舍五入</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：用“${HL_SISH}”法把除数看成${HL_TEN}试商`,
  `★ 知识点 2：用“${HL_WURU}”法试商与${HL_ADJ}`,
  `★ 知识点 3：有余数除法的竖式与${HL_VER}`,
  `★ 知识点 3：避坑诊所 · 找出试商竖式的错误`,
  `★ 理知识：总结“${HL_SSWR}”试商与${HL_ADJ}规律`,
  `★ 做练习 · ★☆☆ 看试商情况写正确的商`,
  `★ 做练习 · ★☆☆ 试商与调商竖式实战`,
  `★ 做练习 · ★★☆ 综合应用（进一法）`,
  `★ 做练习 · ★★★ 压轴思维挑战`
];

const SUMMARY_CHIPS = [
  { id: 'small', text: '偏小' },
  { id: 'orig', text: '原除数' },
  { id: 'ten', text: '整十数' },
  { id: 'big', text: '偏大' }
];
const SUMMARY_ANS = ['ten', 'big', 'small', 'orig'];

const DIAG_CASES = [
  {
    id: 'd1',
    dvsr: '23',
    divd: ['1', '3', '8'],
    qPos: 2, // 0=百, 1=十, 2=个
    qDigit: '6',
    prod: ['1', '2', '8'],
    rem: ['', '1', '0'],
    ans: 'prod',
    opts: [
      { id: 'prod', text: '商与除数的乘积算错了（23×6=138）' },
      { id: 'pos', text: '商 6 应该写在十位上' }
    ]
  },
  {
    id: 'd2',
    dvsr: '30',
    divd: ['1', '8', '0'],
    qPos: 1, // deliberately wrong tens place
    qDigit: '6',
    prod: ['1', '8', '0'],
    rem: ['', '', '0'],
    ans: 'pos',
    opts: [
      { id: 'pos', text: '商 6 应该写在个位上' },
      { id: 'rem', text: '余数比除数大了，需要调商' }
    ]
  },
  {
    id: 'd3',
    dvsr: '47',
    divd: ['3', '3', '0'],
    qPos: 2,
    qDigit: '6',
    prod: ['2', '8', '2'],
    rem: ['', '4', '8'],
    ans: 'rem',
    opts: [
      { id: 'rem', text: '余数 48 比除数大，商小了' },
      { id: 'big', text: '商 6 偏大了，需要调小成 5' }
    ]
  }
];

const ADJUST_ITEMS = [
  { id: 'a1', est: '20', dvsr: '22', divd: ['1', '5', '3'], q: '7', prod: ['1', '5', '4'], ans: '6' },
  { id: 'a2', est: '30', dvsr: '33', divd: ['1', '9', '5'], q: '6', prod: ['1', '9', '8'], ans: '5' },
  { id: 'a3', est: '60', dvsr: '58', divd: ['4', '0', '0'], q: '6', prod: ['3', '4', '8'], ans: '6' },
  { id: 'a4', est: '50', dvsr: '47', divd: ['3', '8', '5'], q: '7', prod: ['3', '2', '9'], ans: '8' }
];

export function mountUnit1Lesson3Dushu(container, ctx) {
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

    // Step 0: 176 ÷ 22 (四舍法试商)
    s0Est: null, // '20' | '30'
    s0TryQ: null, // 5 | 6 | 7 | 8 | 9

    // Step 1: 243 ÷ 27 (五入法试商与调商)
    s1Est: null, // '20' | '30'
    s1TryQ: null, // 7 | 8 | 9

    // Step 2: 562 ÷ 69 (竖式 + 验算)
    s2Vals: { q: '', prod: '', rem: '', vsum: '' },
    s2Active: null,

    // Step 3: 避坑诊所 (3 题选错因)
    s3Picks: {},

    // Step 4: 理知识 (4 词块槽位)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ 看试商情况写正确的商 (4 题)
    s5Vals: { a1: '', a2: '', a3: '', a4: '' },
    s5Active: null,

    // Step 6: ★☆☆ 310 ÷ 37 完整竖式实战
    s6Vals: { est: '', q: '', prod: '', rem: '' },
    s6Active: null,

    // Step 7: ★★☆ 研学租车 295 ÷ 48 (进一法)
    s7Vals: { bus: '' },
    s7Active: null,

    // Step 8: ★★★ 2□5 ÷ 33 压轴挑战 (多选 4, 5)
    s8Picks: [],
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
          <h3>📖 本课笔记 · 读书计划</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 1：“<span class="kp-text-gold-light">四舍</span>”法试商</div>
            <div>例：<strong class="num-font">176 ÷ 22 = 8</strong>（把 22 看成 20 来试商）</div>
            <div>• 除数估小了，初商容易<strong>偏大</strong>，发现乘积比被除数大时要<strong>调小</strong>。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 2：“<span class="kp-text-gold-light">五入</span>”法试商与调商</div>
            <div>例：<strong class="num-font">243 ÷ 27 = 9</strong>（把 27 看成 30 试商，初商 8 余 27 偏小，调大成 9）</div>
            <div>• 除数估大了，初商容易<strong>偏小</strong>，发现余数 ≥ 除数时要<strong>调大</strong>。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 计算与验算铁律</div>
            <div>• 试商后计算竖式，一定要用<strong>原除数</strong>乘商，且余数必须比除数小。</div>
            <div class="num-font">• 验算公式：<strong>商 × 除数 + 余数 = 被除数</strong>（别忘把余数加回去！）</div>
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
        lessonId: 't01-l3',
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
              <div class="duo-topbar-lesson">第3课 · 读书计划</div>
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
      case 0: renderStep0RoundDown176(mainEl, footerEl); break;
      case 1: renderStep1RoundUp243(mainEl, footerEl); break;
      case 2: renderStep2VDivAndVerify(mainEl, footerEl); break;
      case 3: renderStep3ErrorClinic(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5AdjustQuotient(mainEl, footerEl); break;
      case 6: renderStep6PracticeVDiv310(mainEl, footerEl); break;
      case 7: renderStep7BusProblem(mainEl, footerEl); break;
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
     STEP 1 (index 0): 知识点 1 · “四舍”法试商（教材 p.6 · 妙想读书 176 ÷ 22）
     ======================================================================== */
  function renderStep0RoundDown176(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const estOk = local.s0Est === '20';
    const q = local.s0TryQ;
    const prod = q ? 22 * q : null;
    const diff = q ? 176 - prod : null;
    const tooBig = q !== null && prod > 176;
    const tooSmall = q !== null && diff >= 22;
    const exactOk = q === 8;

    const pCells = prod !== null ? digits3(prod) : ['', '', ''];
    const rCells = (diff !== null && diff >= 0) ? digits3(diff) : ['', '', ''];

    let statusNote = estOk
      ? '想一想：20 × 几 最接近 176？点下方数字试着放进竖式里算一算'
      : '先选把除数 22 看成哪个整十数来试商';
    let statusCls = '';
    if (q !== null) {
      if (tooBig) {
        statusNote = `22 × ${q} = ${prod}，比 176 大了，说明商 ${q} 偏大，要调小！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (tooSmall) {
        statusNote = `22 × ${q} = ${prod}，余数 ${diff} ≥ 22，说明商 ${q} 偏小，要调大！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (exactOk) {
        statusNote = `22 × 8 = 176，余数是 0，商 8 正好！`;
        statusCls = 'duo-vdiv-num-ok';
      }
    }

    const estBtnCls = (val) => {
      if (local.s0Est !== val) return '';
      if (val === '20') return 'correct';
      return 'wrong';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">妙想读的书共 176 页，第一天看了 22 页。按这个进度，她几天可以读完？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-seg-row ${!estOk && !locked ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#34455E;">把除数 22 看成整十数：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${estBtnCls('20')}" data-s0est="20" type="button" ${locked ? 'disabled' : ''}>20（四舍）</button>
            <button class="duo-seg-btn ${estBtnCls('30')}" data-s0est="30" type="button" ${locked ? 'disabled' : ''}>30（五入）</button>
          </div>
        </div>

        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div class="duo-vdiv-est">${estOk ? '<span>20</span><span class="duo-vdiv-est-arrow">↑</span>' : ''}</div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div></div>
            <div class="${exactOk ? 'duo-vdiv-num-ok' : (q ? 'duo-vdiv-num-bad' : '')}">${q ?? '?'}</div>

            <div class="duo-vdiv-bar-top"></div>

            <div>22</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>1</div><div>7</div><div>6</div>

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

        ${estOk ? `
          <div class="duo-trial-row">
            <div style="font-size:13.5px;font-weight:700;color:#34455E;">点选一个商试一试：</div>
            <div class="duo-trial-btns">
              ${[5, 6, 7, 8, 9].map((n) => {
                let c = '';
                if (q === n) {
                  c = n === 8 ? 'correct' : 'wrong';
                }
                return `<button class="duo-trial-btn num-font ${c}" data-s0q="${n}" type="button" ${locked ? 'disabled' : ''}>${n}</button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s0est]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s0est;
        local.s0Est = val;
        local.feedback = null;
        if (val === '20') {
          audio.tap();
        } else {
          audio.gentleWrong();
        }
        render();
      });
    });

    mainEl.querySelectorAll('[data-s0q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const n = Number(btn.dataset.s0q);
        local.s0TryQ = n;
        local.feedback = null;
        if (n === 8) audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    const ready = estOk && q !== null;
    const doCheck = () => {
      if (!ready) return;
      const ok = q === 8;
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ “四舍”法试商成功！',
          msg: '22 接近 20，把 22 看成 20，想 20×8=160，再用原除数算 22×8=176，妙想 8 天读完！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: tooBig ? '商偏大了，往下调一调！' : '余数比除数大，商偏小了！',
          msg: '用原除数 22 乘商：试试把商调成 8，看看 22 × 8 等于多少。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 2 · “五入”法试商与调商（教材 p.6 · 笑笑读书 243 ÷ 27）
     ======================================================================== */
  function renderStep1RoundUp243(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const estOk = local.s1Est === '30';
    const q = local.s1TryQ;
    const prod = q ? 27 * q : null;
    const diff = q ? 243 - prod : null;
    const tooSmall = q !== null && diff >= 27;
    const exactOk = q === 9;

    const pCells = prod !== null ? digits3(prod) : ['', '', ''];
    const rCells = diff !== null ? digits3(diff) : ['', '', ''];

    let statusNote = estOk
      ? '想 30 × 8 = 240，先点 8 试一试，观察余数是不是比除数小！'
      : '先选把除数 27 看成哪个整十数来试商';
    let statusCls = '';
    if (q !== null) {
      if (tooSmall) {
        statusNote = `27 × ${q} = ${prod}，余数 ${diff} ≥ 27，说明商 ${q} 偏小了，需要调大！`;
        statusCls = 'duo-vdiv-num-bad';
      } else if (exactOk) {
        statusNote = `调商 9：27 × 9 = 243，余数为 0，正好读完！`;
        statusCls = 'duo-vdiv-num-ok';
      }
    }

    const estBtnCls = (val) => {
      if (local.s1Est !== val) return '';
      return val === '30' ? 'correct' : 'wrong';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">笑笑读的书共 243 页，第一天看了 27 页。按这个进度，她几天可以读完？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-seg-row ${!estOk && !locked ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#34455E;">把除数 27 看成整十数：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${estBtnCls('20')}" data-s1est="20" type="button" ${locked ? 'disabled' : ''}>20（四舍）</button>
            <button class="duo-seg-btn ${estBtnCls('30')}" data-s1est="30" type="button" ${locked ? 'disabled' : ''}>30（五入）</button>
          </div>
        </div>

        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div class="duo-vdiv-est">${estOk ? '<span>30</span><span class="duo-vdiv-est-arrow">↑</span>' : ''}</div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div></div>
            <div class="${exactOk ? 'duo-vdiv-num-ok' : (q ? 'duo-vdiv-num-bad' : '')}">${q ?? '?'}</div>

            <div class="duo-vdiv-bar-top"></div>

            <div>27</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>2</div><div>4</div><div>3</div>

            <div></div><div></div>
            <div>${pCells[0]}</div>
            <div>${pCells[1]}</div>
            <div>${pCells[2]}</div>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${rCells[0]}</div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${rCells[1]}</div>
            <div class="${tooSmall ? 'duo-vdiv-num-bad' : (exactOk ? 'duo-vdiv-num-ok' : '')}">${rCells[2]}</div>
          </div>
          <div class="duo-vdiv-note ${statusCls}">${statusNote}</div>
        </div>

        ${estOk ? `
          <div class="duo-trial-row">
            <div style="font-size:13.5px;font-weight:700;color:#34455E;">点选试商与调商：</div>
            <div class="duo-trial-btns cols-3">
              ${[7, 8, 9].map((n) => {
                let c = '';
                if (q === n) c = n === 9 ? 'correct' : 'wrong';
                return `<button class="duo-trial-btn num-font ${c}" data-s1q="${n}" type="button" ${locked ? 'disabled' : ''}>${n}</button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1est]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s1est;
        local.s1Est = val;
        local.feedback = null;
        if (val === '30') audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    mainEl.querySelectorAll('[data-s1q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const n = Number(btn.dataset.s1q);
        local.s1TryQ = n;
        local.feedback = null;
        if (n === 9) audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    const ready = estOk && q !== null;
    const doCheck = () => {
      if (!ready) return;
      const ok = q === 9;
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 发现关键规律啦！',
          msg: '“五入”法把 27 估大成 30，初商 8 会偏小（还余 27），调大 1 改成商 9 就正好，笑笑 9 天读完！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '余数还没有比除数 27 小哦',
          msg: '用 27 看成 30 估大了，初商偏小，点一下 9 调大商试试！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 3 · 有余数除法的竖式与验算（教材 p.7 · 562 ÷ 69）
     ======================================================================== */
  function renderStep2VDivAndVerify(mainEl, footerEl) {
    const v = local.s2Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['q', 'prod', 'rem', 'vsum'];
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
      <h1 class="duo-prompt-stem">用竖式计算 562 ÷ 69，并完成有余数除法的验算。</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div class="duo-vdiv-est"><span>70</span><span class="duo-vdiv-est-arrow">↑</span></div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div></div>
            <button class="duo-vdiv-blank ${bCls('q', '8')}" data-s2k="q" type="button" ${locked ? 'disabled' : ''}>${v.q || '?'}</button>

            <div class="duo-vdiv-bar-top"></div>

            <div>69</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>5</div><div>6</div><div>2</div>

            <div></div><div></div>
            <button class="duo-vdiv-blank is-wide is-span-3 ${bCls('prod', '552')}" data-s2k="prod" data-span="3" style="grid-column:3 / 6;" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.prod, 3)}</button>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div>
            <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('rem', '10')}" data-s2k="rem" data-span="2" style="grid-column:4 / 6;" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.rem, 2)}</button>
          </div>
          <div class="duo-vdiv-note">把 69 看成 70 试商，再用原除数 69 乘商哦</div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">验算（商 × 除数 + 余数 = 被除数）</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:17px;">
            69 × <strong>${v.q || '?'}</strong> + <strong>${v.rem || '?'}</strong> =
            <button class="duo-inline-blank ${bCls('vsum', '562')}" data-s2k="vsum" type="button" style="min-width:58px;" ${locked ? 'disabled' : ''}>${v.vsum || '?'}</button>
          </div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.q.trim() && v.prod.trim() && v.rem.trim() && v.vsum.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.q.trim() === '8' && v.prod.trim() === '552' && v.rem.trim() === '10' && v.vsum.trim() === '562';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 竖式与验算全部正确！',
          msg: '562 ÷ 69 = 8 …… 10，验算 69 × 8 + 10 = 552 + 10 = 562，验算时一定别忘把余数加回去！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再检查一下红框里的数字哦',
          msg: '把 69 看成 70，想 70×8=560，用原除数算 69×8=552，562−552=10，验算 552+10=562。'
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
     STEP 4 (index 3): 知识点 3 巩固 · 避坑诊所（教材 p.7 试一试 · 算的对吗）
     ======================================================================== */
  function renderStep3ErrorClinic(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const nextDiagId = (!checked && !locked)
      ? DIAG_CASES.find((c) => !local.s3Picks[c.id])?.id
      : null;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下面 3 道竖式都算错了，请为每一题选出真正错在哪里。</h1>

      <div class="duo-diag-list">
        ${DIAG_CASES.map((item) => {
          const picked = local.s3Picks[item.id];
          const qCols = ['', '', ''];
          qCols[item.qPos] = item.qDigit;
          return `
            <div class="duo-diag-card ${nextDiagId === item.id ? 'is-next-row' : ''}">
              <div class="duo-mini-vdiv" aria-label="竖式 ${item.divd.join('')} 除以 ${item.dvsr}">
                <div></div><div></div>
                <div>${qCols[0]}</div><div>${qCols[1]}</div><div>${qCols[2]}</div>
                <div class="mv-bar"></div>
                <div>${item.dvsr}</div><div class="mv-br">)</div>
                <div>${item.divd[0]}</div><div>${item.divd[1]}</div><div>${item.divd[2]}</div>
                <div></div><div></div>
                <div>${item.prod[0]}</div><div>${item.prod[1]}</div><div>${item.prod[2]}</div>
                <div class="mv-line"></div>
                <div></div><div></div>
                <div>${item.rem[0]}</div><div>${item.rem[1]}</div><div>${item.rem[2]}</div>
              </div>

              <div class="duo-diag-opts">
                ${item.opts.map((opt) => {
                  let cls = '';
                  if (checked) {
                    if (picked === opt.id) cls = opt.id === item.ans ? 'correct' : 'wrong';
                  } else if (picked === opt.id) {
                    cls = 'selected';
                  }
                  return `<button class="duo-diag-opt ${cls}" data-did="${item.id}" data-dopt="${opt.id}" type="button" ${locked ? 'disabled' : ''}>${opt.text}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-did]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Picks[btn.dataset.did] = btn.dataset.dopt;
        local.feedback = null;
        render();
      });
    });

    const allPicked = DIAG_CASES.every((c) => Boolean(local.s3Picks[c.id]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = DIAG_CASES.every((c) => local.s3Picks[c.id] === c.ans);
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 火眼金睛！3 大避坑点全揪出来啦！',
          msg: '笔算三步查：① 商的数位对齐；② 用原除数算乘积别算错；③ 余数必须比除数小！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '还有一处错因没找准，再仔细看看竖式！',
          msg: '第 1 题 23×6=138 不是 128；第 2 题商 6 写错在了十位；第 3 题余数 48＞47。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（总结“四舍五入”试商与调商规律）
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
      <h1 class="duo-prompt-stem">把除数是两位数的试商与调商规律补充完整</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>除数是两位数的除法，一般按“四舍五入”法，把除数看成接近的${renderSlot(0)}来试商。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>用“四舍”法试商时，除数估小了，初商容易${renderSlot(1)}，需要调小。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>用“五入”法试商时，除数估大了，初商容易${renderSlot(2)}，需要调大。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">4</span>试商后，计算竖式一定要用${renderSlot(3)}乘商，且余数必须比除数小。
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
          head: '✦ 试商心法整理完成！',
          msg: '记住口诀：「四舍商易大要调小，五入商易小要调大，竖式相乘用原除数！」下面进入练习！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '提示：四舍把除数估小了→初商容易偏大；五入把除数估大了→初商容易偏小。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 根据试商情况写正确的商（辅材 p.12 第 3 题）
     ======================================================================== */
  function renderStep5AdjustQuotient(mainEl, footerEl) {
    const v = local.s5Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ADJUST_ITEMS.map((it) => it.id);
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
      <h1 class="duo-prompt-stem">根据下面 4 道竖式的试商情况，写出每一题正确的商。</h1>

      <div class="duo-adjust-grid">
        ${ADJUST_ITEMS.map((item) => `
          <div class="duo-adjust-item">
            <div class="duo-mini-vdiv">
              <div class="mv-est">(${item.est})</div><div></div>
              <div></div><div></div><div>${item.q}</div>
              <div class="mv-bar"></div>
              <div>${item.dvsr}</div><div class="mv-br">)</div>
              <div>${item.divd[0]}</div><div>${item.divd[1]}</div><div>${item.divd[2]}</div>
              <div></div><div></div>
              <div>${item.prod[0]}</div><div>${item.prod[1]}</div><div>${item.prod[2]}</div>
              <div class="mv-line"></div>
            </div>

            <div class="duo-adjust-ans">
              <span>正确商</span>
              <button class="duo-inline-blank ${bCls(item.id, item.ans)}" data-s5k="${item.id}" type="button" style="min-width:44px;height:34px;font-size:17px;" ${locked ? 'disabled' : ''}>${v[item.id] || '?'}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const allFilled = () => ADJUST_ITEMS.every((it) => Boolean(v[it.id].trim()));
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = ADJUST_ITEMS.every((it) => v[it.id].trim() === it.ans);
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 调商判断又快又准！',
          msg: '154＞153 调小成 6；198＞195 调小成 5；400−348=52＜58 正好商 6；385−329=56＞47 调大成 8！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看红框对应的竖式哦',
          msg: '乘积比被除数大就调小 1；算完余数还比除数大就调大 1；余数小于除数就不用调！'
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
     STEP 7 (index 6): 第三步 · ★☆☆ 试商与调商竖式实战（辅材 p.12 第 2 题 · 310 ÷ 37）
     ======================================================================== */
  function renderStep6PracticeVDiv310(mainEl, footerEl) {
    const v = local.s6Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const order = ['est', 'q', 'prod', 'rem'];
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
      <h1 class="duo-prompt-stem">先填出把 37 看成几十来试商，再用竖式计算 310 ÷ 37。</h1>

      <div class="duo-stage">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <div style="display:flex;flex-direction:column;align-items:center;gap:1px;">
              <button class="duo-vdiv-blank ${bCls('est', '40')}" data-s6k="est" type="button" style="min-width:40px;height:26px;font-size:14px;" ${locked ? 'disabled' : ''}>${v.est || '?'}</button>
              <span class="duo-vdiv-est-arrow">↑</span>
            </div>
            <div></div>
            <div class="duo-vdiv-pv">百</div>
            <div class="duo-vdiv-pv">十</div>
            <div class="duo-vdiv-pv">个</div>

            <div></div><div></div>
            <div></div>
            <div></div>
            <button class="duo-vdiv-blank ${bCls('q', '8')}" data-s6k="q" type="button" ${locked ? 'disabled' : ''}>${v.q || '?'}</button>

            <div class="duo-vdiv-bar-top"></div>

            <div>37</div>
            <div class="duo-vdiv-bracket">)</div>
            <div>3</div><div>1</div><div>0</div>

            <div></div><div></div>
            <button class="duo-vdiv-blank is-wide is-span-3 ${bCls('prod', '296')}" data-s6k="prod" data-span="3" style="grid-column:3 / 6;" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.prod, 3)}</button>

            <div class="duo-vdiv-line"></div>

            <div></div><div></div>
            <div></div>
            <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('rem', '14')}" data-s6k="rem" data-span="2" style="grid-column:4 / 6;" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.rem, 2)}</button>
          </div>
          <div class="duo-vdiv-note">小习惯：试商后，计算要用原除数 37 乘商哦！</div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.est.trim() && v.q.trim() && v.prod.trim() && v.rem.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.est.trim() === '40' && v.q.trim() === '8' && v.prod.trim() === '296' && v.rem.trim() === '14';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 完美调商！竖式一气呵成！',
          msg: '把 37 看成 40 试商，初商 7 时 37×7=259 余 51＞37，调大成商 8：37×8=296，余 14！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下竖式里的红框哦',
          msg: '37 用五入法看成 40，初商 7 偏小，调成 8：37 × 8 = 296，310 − 296 = 14。'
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
     STEP 8 (index 7): 第三步 · ★★☆ 综合应用（辅材 p.12 第 4 题 · 研学租车）
     ======================================================================== */
  function renderStep7BusProblem(mainEl, footerEl) {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    const bCls = () => {
      if (checked) return v.bus === '7' ? 'is-correct' : 'is-wrong';
      if (local.s7Active === 'bus') return 'is-active';
      return v.bus ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">开心小学组织研学活动，共有 295 人参加。每辆客车限乘客 48 人，如果全租客车，至少需要租多少辆？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">至少需要租客车</div>
          <div class="num-font" style="display:flex;align-items:center;gap:6px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls()}" data-s7k="bus" type="button" style="min-width:60px;height:40px;font-size:19px;" ${locked ? 'disabled' : ''}>${v.bus || '?'}</button>
            <span>辆</span>
          </div>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:6px;">✦ 图解“进一法”（剩下的同学也要上车！）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #C5A66E;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:288;background:#EFE6D4;color:#5D4722;padding:6px 4px;">6 辆车坐满 288 人<br><span class="num-font">48 × 6 = 288</span></div>
              <div style="flex:85;background:#1A3A63;color:#FFE49E;padding:6px 4px;">剩 7 人<br><span class="num-font">+1 辆 = 7 辆</span></div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.bus.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.bus.trim() === '7';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太细心了！一个同学也没落下！',
          msg: '把 48 看成 50 试商，295 ÷ 48 = 6（辆）…… 7（人），剩下的 7 人还需多租 1 辆，共 7 辆！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '看看算完还剩几个人没上车？',
          msg: '295 ÷ 48 = 6（辆）…… 7（人），6 辆车只能坐 288 人，剩下的 7 人还得再租 1 辆哦！'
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
     STEP 9 (index 8): 第三步 · ★★★ 压轴思维挑战（辅材 p.12 第 5 题 · 2□5 ÷ 33）
     ======================================================================== */
  function renderStep8Challenge(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const digits = ['2', '3', '4', '5', '6', '7'];
    const correctSet = new Set(['4', '5']);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">算式 2□5 ÷ 33，把 33 看成 30 来试商，初商 8，商偏大。□ 里的数字可能是几？（可多选）</h1>

      <div class="duo-stage" style="gap:12px;">
        <div class="duo-trial-btns cols-6">
          ${digits.map((d) => {
            const isPicked = local.s8Picks.includes(d);
            let cls = '';
            if (checked) {
              if (isPicked && correctSet.has(d)) cls = 'correct';
              else if (isPicked && !correctSet.has(d)) cls = 'wrong';
            } else if (isPicked) {
              cls = 'selected';
            }
            return `<button class="duo-trial-btn num-font ${cls}" data-s8d="${d}" type="button" ${locked ? 'disabled' : ''}>${d}</button>`;
          }).join('')}
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s8HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 分两步推理：① 把 33 看成 30 初商是 8，说明 <strong class="num-font">30 × 8 = 240 ≤ 2□5 ＜ 30 × 9 = 270</strong>（□ 可能是 4、5、6）；② 商 8 偏大，说明 <strong class="num-font">33 × 8 = 264 ＞ 2□5</strong>！把 4、5、6 逐个比一比吧。</div>`
              : `<button id="btn-s8-hint" type="button" style="font-size:13.5px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s8d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const d = btn.dataset.s8d;
        const idx = local.s8Picks.indexOf(d);
        if (idx >= 0) local.s8Picks.splice(idx, 1);
        else local.s8Picks.push(d);
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-s8-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s8HintOpen = true;
      render();
    });

    const hasPick = local.s8Picks.length > 0;
    const doCheck = () => {
      if (!hasPick) return;
      const sorted = [...local.s8Picks].sort().join(',');
      const ok = sorted === '4,5';
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 太强了！压轴范围推理全对！',
          msg: '初商 8 需满足 240 ≤ 2□5 ＜ 270（4、5、6），又因 33×8=264 ＞ 2□5（商偏大），排除 6，所以可能是 4 或 5！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再结合两个条件筛一筛哦！',
          msg: '既要让 2□5 ÷ 30 初商是 8（≥240 且 ＜270），又要满足 33×8=264 ＞ 2□5（商 8 偏大），想想 265 行不行？'
        };
      }
      render();
    };

    renderFooter(footerEl, {
      ready: hasPick,
      onCheck: doCheck,
      skipLabel: '跳过压轴题，直接结算',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Opulent Scroll Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('scroll', 'u1l3')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第 03 课通关 · 《读书计划》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《读书计划》学例题 · 理知识 · 做练习 9 关全通</p>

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
    lessonId: 't01-l3',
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
