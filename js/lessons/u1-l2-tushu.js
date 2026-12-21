// 第一单元《整数除法（二）》· 第 2 课《图书包装》
// 三步预习架构：① 学例题（知识点 1 两位数÷整十数笔算 · 知识点 2 三位数÷整十数笔算）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材 p.4–5 及预习辅材 p.9–10

import { audio } from '../audio.js?v=137';
import { createLessonSession } from '../lesson-session.js?v=137';
import { keypad } from '../keypad.js?v=137';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=137';

const TOTAL_STEPS = 9;

const HL_TEN = '<span class="kp-text-gold">整十数</span>';
const HL_TWO = '<span class="kp-text-gold">两位数</span>';
const HL_THREE = '<span class="kp-text-gold">三位数</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：${HL_TWO}除以${HL_TEN}的笔算`,
  `★ 知识点 2：${HL_THREE}除以${HL_TEN}的笔算`,
  `★ 知识点 2：${HL_THREE}除以${HL_TEN}的笔算（十位有余数）`,
  `★ 知识点 2：${HL_THREE}除以${HL_TEN}的笔算（有余数）`,
  `★ 理知识：总结除数是${HL_TEN}的笔算方法`,
  `★ 做练习 · ★☆☆ 判断商是几位数`,
  `★ 做练习 · ★☆☆ 竖式笔算实战`,
  `★ 做练习 · ★★☆ 综合应用（进一法）`,
  `★ 做练习 · ★★★ 压轴思维挑战`
];

const SUMMARY_CHIPS = [
  { id: 'small', text: '小' },
  { id: 'two', text: '两位数' },
  { id: 'front2', text: '前两位' },
  { id: 'one', text: '一位数' }
];
const SUMMARY_ANS = ['front2', 'two', 'one', 'small'];

const DIGIT_QUIZ_ITEMS = [
  { id: 'q1', expr: '840 ÷ 60', ans: 'two', tip: '前两位 84 ＞ 60' },
  { id: 'q2', expr: '350 ÷ 70', ans: 'one', tip: '前两位 35 ＜ 70' },
  { id: 'q3', expr: '400 ÷ 40', ans: 'two', tip: '前两位 40 = 40（商 10）' },
  { id: 'q4', expr: '297 ÷ 30', ans: 'one', tip: '前两位 29 ＜ 30' }
];

export function mountUnit1Lesson2Tushu(container, ctx) {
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

    // Step 0: 80 ÷ 40 (pack bundles of 40 + quotient place choice)
    s0Packs: 0, // 0..4
    s0Place: null, // 'ones' | 'tens'

    // Step 1: 480 ÷ 40 (digit count + vertical division)
    s1Digits: null, // 'one' | 'two'
    s1Vals: { q1: '', r1: '', q2: '' },
    s1Active: null,

    // Step 2: 520 ÷ 40 (vertical division with tens remainder)
    s2Vals: { q1: '', r1: '', q2: '' },
    s2Active: null,

    // Step 3: 310 ÷ 60 (1-digit quotient with remainder)
    s3Digits: null,
    s3Vals: { q: '', prod: '', rem: '' },
    s3Active: null,

    // Step 4: 理知识 (4 word slots)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ 4-item quotient digits check
    s5Picks: {},

    // Step 6: ★☆☆ 340 ÷ 20 vertical division (端午包粽子 - 独立完整笔算)
    s6Vals: { q1: '', p1: '', r1: '', q2: '', p2: '' },
    s6Active: null,

    // Step 7: ★★☆ 插秧机 (200 ÷ 30 & 200 ÷ 80 进一法)
    s7Vals: { small: '', big: '' },
    s7Active: null,
    s7ShowExplain: false,

    // Step 8: ★★★ 压轴思维挑战 (最大被除数 & 最小除数)
    s8Vals: { divd: '', rem1: '', dvsr: '', quot2: '' },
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
          <h3>📖 本课笔记 · 图书包装</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 1：两位数除以<span class="kp-text-gold-light">整十数</span>的笔算</div>
            <div>例：80 本《词典》，每 40 本一包 → <strong class="num-font">80 ÷ 40 = 2（包）</strong></div>
            <div>• 80 里面有 2 个 40，表示 <strong>2 个一</strong>，所以商 <strong>2</strong> 要写在<strong>个位</strong>上。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 2：三位数除以<span class="kp-text-gold-light">整十数</span>的笔算</div>
            <div>例：<strong class="num-font">480 ÷ 40 = 12</strong>，<strong class="num-font">520 ÷ 40 = 13</strong>，<strong class="num-font">310 ÷ 60 = 5……10</strong></div>
            <div>• <strong>先定商的位数：</strong>看被除数的<strong>前两位</strong>——前两位 ≥ 除数，商是<strong>两位数</strong>；前两位 ＜ 除数，商是<strong>一位数</strong>。</div>
            <div>• <strong>再写竖式：</strong>除到被除数哪一位，就把商写在那一位上面；每次除后的<strong>余数必须比除数小</strong>。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 有余数关系式（压轴法宝）</div>
            <div class="num-font"><strong>被除数 = 除数 × 商 + 余数</strong>（且 余数 ＜ 除数）</div>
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
        lessonId: 't01-l2',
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
              <div class="duo-topbar-lesson">第2课 · 图书包装</div>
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
      case 0: renderStep0PackAndPlace(mainEl, footerEl); break;
      case 1: renderStep1VDiv480(mainEl, footerEl); break;
      case 2: renderStep2VDiv520(mainEl, footerEl); break;
      case 3: renderStep3VDiv310(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5DigitClassify(mainEl, footerEl); break;
      case 6: renderStep6ZongziVDiv(mainEl, footerEl); break;
      case 7: renderStep7RiceTransplanter(mainEl, footerEl); break;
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

  // Render each digit into its own exact place-value column (right-aligned) for multi-digit vertical division boxes
  function renderVDivCells(val, cols) {
    const s = String(val || '').trim();
    if (!s) return `<span class="vdiv-ph">?</span>`;
    const chars = s.slice(-cols).split('');
    const pad = Math.max(0, cols - chars.length);
    return `${'<span></span>'.repeat(pad)}${chars.map((c) => `<span>${c}</span>`).join('')}`;
  }

  // Helper to wire keypad to any keyed blank group cleanly (closes on confirm, lifts anchor into view)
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
            const chk = container.querySelector('#btn-duo-check');
            if (chk) {
              const ready = allFilledFn();
              chk.disabled = !ready;
              chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
              chk.onclick = ready ? doCheckFn : null;
            }
          },
          onSubmit: (val) => {
            valsObj[key] = val;
            local[activeKeyField] = null;
            render();
          },
          onClose: () => {
            local[activeKeyField] = null;
            container.querySelector(`[${attr}="${key}"]`)?.classList.remove('is-active');
          }
        });
      });
    });
  }

  /* ========================================================================
     STEP 1 (index 0): 知识点 1 · 打包 80 本《词典》+ 商写在哪一位
     ======================================================================== */
  function renderStep0PackAndPlace(mainEl, footerEl) {
    const packs = local.s0Packs; // 0..4 (固定 4 个打包位，不提前剧透答案)
    const packedBooks = packs * 40;
    const remBooks = 80 - packedBooks;
    const isExact = packedBooks === 80;
    const isOver = packedBooks > 80;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const bundlesHtml = Array.from({ length: 4 }, (_, i) => {
      const n = i + 1;
      const packed = n <= packs;
      return `
        <button class="duo-book-bundle ${packed ? 'is-packed' : ''}" data-pk="${n}" type="button" ${locked ? 'disabled' : ''} aria-label="第${n}包">
          <div class="duo-book-stacks">
            ${Array.from({ length: 4 }, () => `<div class="duo-book-stack ${packed ? '' : 'is-idle'}">10</div>`).join('')}
          </div>
          <span class="duo-book-tag num-font">${packed ? `第${n}包` : '点此打包'}</span>
        </button>
      `;
    }).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">《词典》80 本，《绘本故事》480 本，《百科全书》520 本，每 40 本一包。《词典》能分成多少包？</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-pack-card">
          <div class="duo-pack-head">
            <span class="duo-poplar-count num-font">${packs} 包</span>
            <div class="duo-poplar-ratio num-font">
              已打包 <span class="duo-poplar-spent ${isExact ? 'is-exact' : (isOver ? 'is-over' : '')}">${packedBooks}本</span>
              · ${isOver ? `<span class="duo-poplar-spent is-over">超出 ${packedBooks - 80}本</span>` : `剩余 ${remBooks}本`}
            </div>
          </div>
          <div class="duo-book-grid">${bundlesHtml}</div>
        </div>

        <div class="duo-pill-pair">
          <button class="duo-action-pill is-soft" id="btn-pk-sub" type="button" ${locked || packs === 0 ? 'disabled' : ''}>− 拆 1 包</button>
          <button class="duo-action-pill" id="btn-pk-add" type="button" ${locked || packs >= 4 ? 'disabled' : ''}>+ 打 1 包</button>
        </div>

        ${isExact ? `
          <div class="duo-method-card" style="gap:9px;border-color:#DFCFAF;">
            <div class="duo-method-head">
              <span class="duo-method-title">想一想</span>
            </div>
            <div class="${!local.s0Place && !checked ? 'duo-blink-red-tip' : ''}" style="font-size:13.5px;font-weight:800;color:#C93B2B;line-height:1.5;text-align:left;${!local.s0Place && !checked ? 'display:block;border-radius:10px;padding:7px 10px;' : ''}">
              80 本全部打包完成！想一想：用竖式计算 80 ÷ 40 时，商“2”应该写在哪一位上？
            </div>
            <div class="duo-reason-section" style="margin-top:0;">
              ${[
                { id: 'ones', text: '写在个位上（80 里面有 2 个 40，表示 2 个一）' },
                { id: 'tens', text: '写在十位上（表示 2 个十）' }
              ].map((opt) => {
                let cls = '';
                if (checked) {
                  if (opt.id === 'ones' && local.s0Place === 'ones') cls = 'correct';
                  else if (opt.id === local.s0Place && opt.id !== 'ones') cls = 'wrong';
                } else if (local.s0Place === opt.id) {
                  cls = 'selected';
                }
                return `<button class="duo-reason-opt ${cls}" data-s0p="${opt.id}" type="button" ${locked ? 'disabled' : ''}>${opt.text}</button>`;
              }).join('')}
            </div>
          </div>
        ` : `
          <div style="text-align:center;">
            <span class="duo-blink-red-tip">
              ${isOver ? '超过 80 本啦！点「− 拆 1 包」刚好把 80 本打包完' : '点击上方空包或「+ 打 1 包」，把 80 本《词典》全部打包完成吧！'}
            </span>
          </div>
        `}
      </div>
    `;

    mainEl.querySelectorAll('[data-pk]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const n = Number(b.dataset.pk);
        local.s0Packs = (n === local.s0Packs) ? n - 1 : n;
        local.s0Place = null;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelector('#btn-pk-sub')?.addEventListener('click', () => {
      audio.tap();
      local.s0Packs = Math.max(0, packs - 1);
      local.s0Place = null;
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-pk-add')?.addEventListener('click', () => {
      audio.tap();
      local.s0Packs = Math.min(4, packs + 1);
      local.s0Place = null;
      local.feedback = null;
      render();
    });
    mainEl.querySelectorAll('[data-s0p]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s0Place = b.dataset.s0p;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: isExact && Boolean(local.s0Place),
      onCheck: () => {
        const ok = packs === 2 && local.s0Place === 'ones';
        recordStepResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 太清晰了！80 ÷ 40 = 2（包）',
            msg: '80 里面有 2 个 40，所以商 2 写在个位上，40 × 2 = 80，正好分完！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: packs !== 2 ? `现在打了 ${packs} 包共 ${packedBooks} 本哦` : '再想想商 2 表示几个一',
            msg: '80 本每 40 本一包正好打 2 包；商 2 表示 2 个一（如果写在十位就变成 20 包啦）。'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 2 · 480 ÷ 40（先定商位数 → 竖式笔算）
     ======================================================================== */
  function renderStep1VDiv480(mainEl, footerEl) {
    const v = local.s1Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const s1Order = ['q1', 'r1', 'q2'];
    const s1NextKey = (!checked && !locked && local.s1Digits && !local.s1Active)
      ? s1Order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s1Active === key) return 'is-active';
      if (s1NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    const segCls = (opt) => {
      if (checked) {
        if (opt === 'two' && local.s1Digits === 'two') return 'correct';
        if (opt === local.s1Digits && opt !== 'two') return 'wrong';
      } else if (local.s1Digits === opt) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">《绘本故事》有 480 本，每 40 本一包，能分成多少包？先判断商是几位数，再用竖式算一算。</h1>
      <div class="duo-stage" style="gap:10px;">
        <div class="duo-seg-row ${!local.s1Digits && !locked ? 'is-next-row' : ''}">
          <span class="duo-seg-expr num-font" style="font-size:15px;">看前两位 48 ＞ 40，商是：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${segCls('one')}" data-s1d="one" type="button" ${locked ? 'disabled' : ''}>一位数</button>
            <button class="duo-seg-btn ${segCls('two')}" data-s1d="two" type="button" ${locked ? 'disabled' : ''}>两位数</button>
          </div>
        </div>

        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <span></span><span></span><span class="duo-vdiv-pv">百</span><span class="duo-vdiv-pv">十</span><span class="duo-vdiv-pv">个</span>
            <span></span><span></span><span></span>
            <button class="duo-vdiv-blank ${bCls('q1', '1')}" data-s1k="q1" type="button" ${locked ? 'disabled' : ''}>${v.q1 || '?'}</button>
            <button class="duo-vdiv-blank ${bCls('q2', '2')}" data-s1k="q2" type="button" ${locked ? 'disabled' : ''}>${v.q2 || '?'}</button>
            <div class="duo-vdiv-bar-top"></div>
            <span>40</span><span class="duo-vdiv-bracket">)</span><span>4</span><span>8</span><span>0</span>
            <span></span><span></span><span>4</span><span>0</span><span></span>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span><span></span>
            <button class="duo-vdiv-blank ${bCls('r1', '8')}" data-s1k="r1" type="button" ${locked ? 'disabled' : ''}>${v.r1 || '?'}</button>
            <span>0</span>
            <span></span><span></span><span></span><span>8</span><span>0</span>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span><span></span><span></span><span>0</span>
          </div>
        </div>

        <div class="duo-split-live num-font">
          <div class="duo-split-line is-lit"><span>横式对照：40×10 = 400（十位商 1）</span><span class="duo-split-tag">先分 10 包</span></div>
          <div class="duo-split-line is-lit"><span>剩下 480−400 = 80 → 80÷40 = 2（个位商 2）</span><span class="duo-split-tag">再分 2 包</span></div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s1d]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s1Digits = b.dataset.s1d;
        local.feedback = null;
        render();
      });
    });

    const allFilled = () => Boolean(local.s1Digits && v.q1.trim() && v.r1.trim() && v.q2.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = local.s1Digits === 'two' && v.q1.trim() === '1' && v.r1.trim() === '8' && v.q2.trim() === '2';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 竖式完全正确！480 ÷ 40 = 12（包）',
          msg: '48 ＞ 40 商是两位数；十位商 1 余 8 个十，落 0 成 80，个位商 2！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '检查一下红框里的竖式步骤哦',
          msg: '48 ＞ 40 商是两位数；48 里有 1 个 40（十位填 1），48−40=8，落 0 得 80，个位填 2。'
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
     STEP 3 (index 2): 知识点 2 · 《百科全书》520 ÷ 40（十位有余数带下变 120）
     ======================================================================== */
  function renderStep2VDiv520(mainEl, footerEl) {
    const v = local.s2Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const s2Order = ['q1', 'r1', 'q2'];
    const s2NextKey = (!checked && !locked && !local.s2Active)
      ? s2Order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s2Active === key) return 'is-active';
      if (s2NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">《百科全书》有 520 本，每 40 本一包，能分成多少包？用竖式计算。</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <span></span><span></span><span class="duo-vdiv-pv">百</span><span class="duo-vdiv-pv">十</span><span class="duo-vdiv-pv">个</span>
            <span></span><span></span><span></span>
            <button class="duo-vdiv-blank ${bCls('q1', '1')}" data-s2k="q1" type="button" ${locked ? 'disabled' : ''}>${v.q1 || '?'}</button>
            <button class="duo-vdiv-blank ${bCls('q2', '3')}" data-s2k="q2" type="button" ${locked ? 'disabled' : ''}>${v.q2 || '?'}</button>
            <div class="duo-vdiv-bar-top"></div>
            <span>40</span><span class="duo-vdiv-bracket">)</span><span>5</span><span>2</span><span>0</span>
            <span></span><span></span><span>4</span><span>0</span><span></span>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('r1', '12')}" data-s2k="r1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.r1, 2)}</button>
            </div>
            <span>0</span>
            <span></span><span></span><span>1</span><span>2</span><span>0</span>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span><span></span><span></span><span>0</span>
          </div>
          <div class="duo-vdiv-note">52 − 40 = 12（余数 12 ＜ 40），把个位 0 落下来合为 120 再除 40</div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.q1.trim() && v.r1.trim() && v.q2.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.q1.trim() === '1' && v.r1.trim() === '12' && v.q2.trim() === '3';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太稳了！520 ÷ 40 = 13（包）',
          msg: '52 里有 1 个 40（十位写 1），余 12 个十落 0 成 120，120 ÷ 40 = 3 写在个位！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对红框里的竖式数字',
          msg: '十位商 1（40×1=40），52−40=12，落 0 得 120，120÷40=3（个位写 3）。'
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
     STEP 4 (index 3): 知识点 2 巩固 · 310 ÷ 60（前两位＜除数，商是一位数且有余数）
     ======================================================================== */
  function renderStep3VDiv310(mainEl, footerEl) {
    const v = local.s3Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const s3Order = ['q', 'prod', 'rem'];
    const s3NextKey = (!checked && !locked && local.s3Digits && !local.s3Active)
      ? s3Order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s3Active === key) return 'is-active';
      if (s3NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    const segCls = (opt) => {
      if (checked) {
        if (opt === 'one' && local.s3Digits === 'one') return 'correct';
        if (opt === local.s3Digits && opt !== 'one') return 'wrong';
      } else if (local.s3Digits === opt) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用竖式计算 310 ÷ 60：先判断商是几位数，再算出商和余数。</h1>
      <div class="duo-stage" style="gap:10px;">
        <div class="duo-seg-row ${!local.s3Digits && !locked ? 'is-next-row' : ''}">
          <span class="duo-seg-expr num-font" style="font-size:15px;">看前两位 31 ＜ 60，商是：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${segCls('one')}" data-s3d="one" type="button" ${locked ? 'disabled' : ''}>一位数</button>
            <button class="duo-seg-btn ${segCls('two')}" data-s3d="two" type="button" ${locked ? 'disabled' : ''}>两位数</button>
          </div>
        </div>

        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <span></span><span></span><span class="duo-vdiv-pv">百</span><span class="duo-vdiv-pv">十</span><span class="duo-vdiv-pv">个</span>
            <span></span><span></span><span></span><span></span>
            <button class="duo-vdiv-blank ${bCls('q', '5')}" data-s3k="q" type="button" ${locked ? 'disabled' : ''}>${v.q || '?'}</button>
            <div class="duo-vdiv-bar-top"></div>
            <span>60</span><span class="duo-vdiv-bracket">)</span><span>3</span><span>1</span><span>0</span>
            <span></span><span></span>
            <div style="grid-column:3/6;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-3 ${bCls('prod', '300')}" data-s3k="prod" data-span="3" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.prod, 3)}</button>
            </div>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span><span></span>
            <div style="grid-column:4/6;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('rem', '10')}" data-s3k="rem" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.rem, 2)}</button>
            </div>
          </div>
          <div class="duo-vdiv-note">小习惯：算完检查一下，余数一定要比除数 60 小哦！</div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s3d]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s3Digits = b.dataset.s3d;
        local.feedback = null;
        render();
      });
    });

    const allFilled = () => Boolean(local.s3Digits && v.q.trim() && v.prod.trim() && v.rem.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = local.s3Digits === 'one' && v.q.trim() === '5' && v.prod.trim() === '300' && v.rem.trim() === '10';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 精准无误！310 ÷ 60 = 5 …… 10',
          msg: '前两位 31 ＜ 60，要看前三位，商 5 写在个位上，60×5=300，余数 10 ＜ 60！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下商和余数哦',
          msg: '31 ＜ 60 所以商是一位数；想 60×5=300 最接近 310，310−300=10（余数 10 ＜ 60）。'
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
     STEP 5 (index 4): 第二步 · 理知识（互动补全除数是整十数的笔算方法）
     ======================================================================== */
  function renderStep4Summary(mainEl, footerEl) {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">把除数是整十数的笔算方法补充完整</h1>
      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>两位数除以整十数，被除数里面有几个除数，商就是几，写在个位上。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>三位数除以整十数，先看被除数的${renderSlot(0)}：大于或等于除数，商是${renderSlot(1)}；小于除数，商是${renderSlot(2)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>除到被除数的哪一位，就把商写在那一位上面；每次除后的余数必须比除数${renderSlot(3)}。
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

    mainEl.querySelectorAll('[data-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.slot);
        audio.tap();
        local.feedback = null;
        if (local.s4Slots[idx]) local.s4Slots[idx] = null;
        local.s4FocusSlot = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-chip]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.feedback = null;
        const cid = b.dataset.chip;
        let target = local.s4FocusSlot;
        if (target == null || target < 0 || local.s4Slots[target]) {
          target = local.s4Slots.findIndex((x) => !x);
        }
        if (target >= 0) {
          local.s4Slots[target] = cid;
          const next = local.s4Slots.findIndex((x) => !x);
          local.s4FocusSlot = next >= 0 ? next : -1;
          render();
        }
      });
    });

    renderFooter(footerEl, {
      ready: slots.every(Boolean),
      onCheck: () => {
        const ok = slots.every((v, i) => v === SUMMARY_ANS[i]);
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 笔算规律梳理完毕！',
            msg: '先看前两位定商位数，除到哪位商哪位，余数必须比除数小。进入「③ 做练习」检验吧！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '有词块放错位置啦',
            msg: '点一下红框词块可退回：看前两位 → ≥除数是两位数、＜除数是一位数 → 余数比除数小。'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 判断商是几位数（课本 p.5 第 2 题）
     ======================================================================== */
  function renderStep5DigitClassify(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const nextRowId = (!checked && !locked)
      ? DIGIT_QUIZ_ITEMS.find((it) => !local.s5Picks[it.id])?.id
      : null;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">不用计算，直接判断下面各题的商是几位数。</h1>
      <div class="duo-stage" style="gap:10px;">
        ${DIGIT_QUIZ_ITEMS.map((item) => {
          const pick = local.s5Picks[item.id];
          const cls = (opt) => {
            if (checked) {
              if (opt === item.ans && pick === item.ans) return 'correct';
              if (opt === pick && opt !== item.ans) return 'wrong';
            } else if (pick === opt) return 'selected';
            return '';
          };
          return `
            <div class="duo-seg-row ${nextRowId === item.id ? 'is-next-row' : ''}">
              <span class="duo-seg-expr num-font">${item.expr}</span>
              <div class="duo-seg-btns">
                <button class="duo-seg-btn ${cls('one')}" data-s5id="${item.id}" data-s5v="one" type="button" ${locked ? 'disabled' : ''}>一位数</button>
                <button class="duo-seg-btn ${cls('two')}" data-s5id="${item.id}" data-s5v="two" type="button" ${locked ? 'disabled' : ''}>两位数</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s5id]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s5Picks[b.dataset.s5id] = b.dataset.s5v;
        local.feedback = null;
        render();
      });
    });

    const allPicked = DIGIT_QUIZ_ITEMS.every((it) => Boolean(local.s5Picks[it.id]));
    renderFooter(footerEl, {
      ready: allPicked,
      onCheck: () => {
        const ok = DIGIT_QUIZ_ITEMS.every((it) => local.s5Picks[it.id] === it.ans);
        recordStepResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 火眼金睛，4 题全中！',
            msg: '84＞60、40＝40 商都是两位数（400÷40=10）；35＜70、29＜30 商是一位数，一秒定商位！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '检查红框那题的前两位哦',
            msg: '只需比较被除数前两位和除数大小：≥除数就是两位数，＜除数就是一位数。'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★☆☆ 端午包粽子竖式实战（课本 p.5 第 1 题）
     ======================================================================== */
  function renderStep6ZongziVDiv(mainEl, footerEl) {
    const v = local.s6Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const s6Order = ['q1', 'p1', 'r1', 'q2', 'p2'];
    const s6NextKey = (!checked && !locked && !local.s6Active)
      ? s6Order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s6Active === key) return 'is-active';
      if (s6NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">端午节前，笑笑帮妈妈包粽子，用 340 克糯米包了 20 个迷你粽子，平均每个迷你粽子用了多少克糯米？</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-vdiv-card">
          <div class="duo-vdiv-grid">
            <span></span><span></span><span class="duo-vdiv-pv">百</span><span class="duo-vdiv-pv">十</span><span class="duo-vdiv-pv">个</span>
            <span></span><span></span><span></span>
            <button class="duo-vdiv-blank ${bCls('q1', '1')}" data-s6k="q1" type="button" ${locked ? 'disabled' : ''}>${v.q1 || '?'}</button>
            <button class="duo-vdiv-blank ${bCls('q2', '7')}" data-s6k="q2" type="button" ${locked ? 'disabled' : ''}>${v.q2 || '?'}</button>
            <div class="duo-vdiv-bar-top"></div>
            <span>20</span><span class="duo-vdiv-bracket">)</span><span>3</span><span>4</span><span>0</span>
            <span></span><span></span>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('p1', '20')}" data-s6k="p1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.p1, 2)}</button>
            </div>
            <span></span>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span>
            <div style="grid-column:3/5;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-2 ${bCls('r1', '14')}" data-s6k="r1" data-span="2" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.r1, 2)}</button>
            </div>
            <span>0</span>
            <span></span><span></span>
            <div style="grid-column:3/6;display:flex;justify-content:center;">
              <button class="duo-vdiv-blank is-wide is-span-3 ${bCls('p2', '140')}" data-s6k="p2" data-span="3" type="button" ${locked ? 'disabled' : ''}>${renderVDivCells(v.p2, 3)}</button>
            </div>
            <div class="duo-vdiv-line"></div>
            <span></span><span></span><span></span><span></span><span>0</span>
          </div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.q1.trim() && v.p1.trim() && v.r1.trim() && v.q2.trim() && v.p2.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.q1.trim() === '1'
        && v.p1.trim() === '20'
        && v.r1.trim() === '14'
        && v.q2.trim() === '7'
        && v.p2.trim() === '140';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 笔算满分！340 ÷ 20 = 17（克）',
          msg: '34 里有 1 个 20（十位写 1，1×20=20），余 14 个十落 0 成 140，140 ÷ 20 = 7（7×20=140），余 0！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的竖式步骤哦',
          msg: '先看被除数前两位 34 里有几个 20，写出乘积并相减，再把个位的 0 落下来继续除以 20。'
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
     STEP 8 (index 7): 第三步 · ★★☆ 综合应用（课本 p.5 第 3 题 · 插秧机进一法）
     ======================================================================== */
  function renderStep7RiceTransplanter(mainEl, footerEl) {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const hasWrong = Boolean(local.feedback && !local.feedback.ok);

    const s7Order = ['small', 'big'];
    const s7NextKey = (!checked && !locked && !local.s7Active)
      ? s7Order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s7Active === key) return 'is-active';
      if (s7NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">王伯伯承包了 200 亩稻田。1 台小型插秧机每天可以插秧 30 亩，1 台大型插秧机每天可以插秧 80 亩。如果分别只用 1 台机器，至少各需要几天才能全部插完？</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 用 1 台小型插秧机</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('small', '7')}" data-s7k="small" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.small || '?'}</button>
            <span>天</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 用 1 台大型插秧机</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${bCls('big', '3')}" data-s7k="big" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.big || '?'}</button>
            <span>天</span>
          </div>
        </div>

        ${hasWrong ? `
          <div style="text-align:center;">
            ${local.s7ShowExplain ? `
              <div style="background:rgba(255,255,255,0.78);border:1px dashed #C7B48E;border-radius:14px;padding:12px 13px;font-size:12.5px;color:#273447;text-align:left;">
                <div style="font-weight:800;color:#8D601A;margin-bottom:8px;">✦ 详细图解“进一法”（200 亩稻田比例示意）</div>
                <div style="display:flex;height:22px;border-radius:8px;overflow:hidden;border:1.5px solid #C5A66E;">
                  <div style="flex:9;background:#EFE6D4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#5D4722;" class="num-font">180 亩（90%）</div>
                  <div style="flex:1;background:#1A3A63;" title="剩余 20 亩（10%）"></div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;font-size:11.5px;line-height:1.45;">
                  <span style="color:#5D4722;white-space:nowrap;">□ 前 6 天 <strong class="num-font">180 亩</strong>（30×6）</span>
                  <span style="color:#1A3A63;font-weight:800;white-space:nowrap;">■ 剩 <strong class="num-font">20 亩</strong>（10%）→ +1 天</span>
                </div>
                <div style="margin-top:8px;padding-top:7px;border-top:1px dashed #E2D5BC;font-size:12px;color:#35445A;line-height:1.55;">
                  • 小型：<strong class="num-font">200 ÷ 30 = 6（天）……20（亩）</strong>，剩 20 亩还要再插 1 天 → <strong class="num-font">6 + 1 = 7（天）</strong><br>
                  • 大型：<strong class="num-font">200 ÷ 80 = 2（天）……40（亩）</strong>，剩 40 亩还要再插 1 天 → <strong class="num-font">2 + 1 = 3（天）</strong>
                </div>
              </div>
            ` : `
              <button id="btn-s7-explain" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:6px 14px;border-radius:999px;background:#FFF8EA;border:1px solid #E2CCA2;">💡 还是不太确定？查看详细解析</button>
            `}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s7-explain')?.addEventListener('click', () => {
      audio.tap();
      local.s7ShowExplain = true;
      render();
    });

    const allFilled = () => Boolean(v.small.trim() && v.big.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.small.trim() === '7' && v.big.trim() === '3';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太细心了！没有掉进余数陷阱！',
          msg: '200÷30=6(天)……20(亩) 需 6+1=7 天；200÷80=2(天)……40(亩) 需 2+1=3 天！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想一想，先别着急哦',
          msg: '还有没有没插完的稻田？剩下的稻田是否还需要增加一天？'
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
     STEP 9 (index 8): 第三步 · ★★★ 压轴思维挑战（辅材 p.10 第 3 题）
     ======================================================================== */
  function renderStep8Challenge(mainEl, footerEl) {
    const v = local.s8Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const s8Order = ['divd', 'rem1', 'dvsr', 'quot2'];
    const s8NextKey = (!checked && !locked && !local.s8Active)
      ? s8Order.find((k) => !v[k].trim())
      : null;

    const bCls = (key, exp) => {
      if (checked) return v[key] === exp ? 'is-correct' : 'is-wrong';
      if (local.s8Active === key) return 'is-active';
      if (s8NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在方框里填上合适的数，使每个除法算式满足要求。</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">(1) 使被除数最大</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:17px;">
            <button class="duo-inline-blank ${bCls('divd', '319')}" data-s8k="divd" type="button" style="min-width:54px;" ${locked ? 'disabled' : ''}>${v.divd || '?'}</button>
            ÷ 40 = 7 ……
            <button class="duo-inline-blank ${bCls('rem1', '39')}" data-s8k="rem1" type="button" style="min-width:46px;" ${locked ? 'disabled' : ''}>${v.rem1 || '?'}</button>
          </div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">(2) 使除数最小</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:17px;">
            539 ÷
            <button class="duo-inline-blank ${bCls('dvsr', '60')}" data-s8k="dvsr" type="button" style="min-width:48px;" ${locked ? 'disabled' : ''}>${v.dvsr || '?'}</button>
            =
            <button class="duo-inline-blank ${bCls('quot2', '8')}" data-s8k="quot2" type="button" style="min-width:42px;" ${locked ? 'disabled' : ''}>${v.quot2 || '?'}</button>
            …… 59
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s8HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 记住铁律：<strong>余数 ＜ 除数</strong>！(1) 除数是 40，余数最大只能是 <strong>39</strong>，再用 40×7+39 算被除数；(2) 余数是 59，除数最小只能是 <strong>60</strong>，再用 (539−59)÷60 算商。</div>`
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

    const allFilled = () => Boolean(v.divd.trim() && v.rem1.trim() && v.dvsr.trim() && v.quot2.trim());
    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.divd.trim() === '319' && v.rem1.trim() === '39' && v.dvsr.trim() === '60' && v.quot2.trim() === '8';
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 太厉害了！攻克压轴逆推挑战！',
          msg: '(1) 余数最大 39，被除数=40×7+39=319；(2) 除数最小 60，(539−59)÷60=8！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数哦',
          msg: '记住「余数必须小于除数」：先确定最大的余数或最小的除数，再用“被除数 = 除数 × 商 + 余数”算一算，卡壳时可以点上面的提示哦！'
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
      onCheck: doCheck
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Opulent Book Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=137');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('book', 'u1l2')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第 02 课通关 · 《图书包装》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《图书包装》学例题 · 理知识 · 做练习 9 关全通</p>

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
    lessonId: 't01-l2',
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
