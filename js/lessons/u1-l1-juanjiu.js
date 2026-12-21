// 第一单元《整数除法（二）》· 第 1 课《捐旧还绿》
// 三步预习架构：① 学例题（知识点 1 & 知识点 2 · 一题多解）→ ② 理知识 → ③ 做练习（★☆☆～★★★）
// 视觉准则：白卡片=可交互点击，题干直接大粗字呈现不加白框；关键词仅变色不做按钮框

import { audio } from '../audio.js?v=133';
import { createLessonSession } from '../lesson-session.js?v=133';
import { keypad } from '../keypad.js?v=133';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=133';

const TOTAL_STEPS = 10;

const HL_TEN = '<span class="kp-text-gold">整十数</span>';
const HL_ONE = '<span class="kp-text-gold">一位数</span>';
const HL_TWO = '<span class="kp-text-gold">两位数</span>';

function renderEvergreenRealisticSVG(uid = 0) {
  return `<svg viewBox="0 0 48 58" aria-hidden="true">
    <defs>
      <linearGradient id="evgTrk${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#5C3A1E"/>
        <stop offset="50%" stop-color="#875832"/>
        <stop offset="100%" stop-color="#4A2D15"/>
      </linearGradient>
      <linearGradient id="evgDark${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#287B49"/>
        <stop offset="100%" stop-color="#14492A"/>
      </linearGradient>
      <linearGradient id="evgMid${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3CA05F"/>
        <stop offset="100%" stop-color="#1C6339"/>
      </linearGradient>
      <linearGradient id="evgTop${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#59BD7A"/>
        <stop offset="100%" stop-color="#257D48"/>
      </linearGradient>
    </defs>
    <rect x="20.5" y="45" width="7" height="10" rx="2" fill="url(#evgTrk${uid})"/>
    <path d="M24 27 L42 47 C36 49 30 48 24 49 C18 48 12 49 6 47 Z" fill="url(#evgDark${uid})"/>
    <path d="M24 19 L39 38 C34 40 29 39 24 40 C19 39 14 40 9 38 Z" fill="url(#evgMid${uid})"/>
    <path d="M24 11 L35.5 29 C31 30.5 27.5 30 24 30.5 C20.5 30 17 30.5 12.5 29 Z" fill="url(#evgMid${uid})"/>
    <path d="M24 3 L32 20 C29 21.5 26.5 21 24 21.5 C21.5 21 19 21.5 16 20 Z" fill="url(#evgTop${uid})"/>
  </svg>`;
}

function renderPoplarTreeSVG(uid = 0) {
  return `<svg viewBox="0 0 32 38" aria-hidden="true">
    <defs>
      <linearGradient id="popCr${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#58B67A"/>
        <stop offset="55%" stop-color="#358C59"/>
        <stop offset="100%" stop-color="#1D5F39"/>
      </linearGradient>
    </defs>
    <rect x="13.8" y="25" width="4.4" height="10.5" rx="1.5" fill="#7D5430"/>
    <ellipse cx="16" cy="14.5" rx="8.2" ry="12.5" fill="url(#popCr${uid})"/>
    <ellipse cx="13.2" cy="11.5" rx="3.2" ry="7.2" fill="#82D49D" opacity="0.34"/>
  </svg>`;
}

// Step 5 (index 5): Mixed mental-math matching
const MATCH_LEFT = [
  { id: 'm1', text: '400 ÷ 50', ans: '8' },
  { id: 'm2', text: '720 ÷ 60', ans: '12' },
  { id: 'm3', text: '750 ÷ 50', ans: '15' },
  { id: 'm4', text: '240 ÷ 80', ans: '3' }
];

const MATCH_RIGHT = [
  { id: 'r1', text: '15' },
  { id: 'r2', text: '3' },
  { id: 'r3', text: '12' },
  { id: 'r4', text: '8' }
];

// Step 4 (index 4): 理知识 word bank
const SUMMARY_CHIPS = [
  { id: 'table', text: '表内除法' },
  { id: 'tenx', text: '10 倍' },
  { id: 'mul', text: '乘法' },
  { id: 'two1', text: '两位数除以一位数' }
];
const SUMMARY_ANS = ['mul', 'table', 'two1', 'tenx'];

const STEP_KP_BANNERS = [
  `★ 知识点 1：除数是${HL_TEN}，商是${HL_ONE}的口算`,
  `★ 知识点 1：除数是${HL_TEN}，商是${HL_ONE}的口算`,
  `★ 知识点 2：除数是${HL_TEN}，商是${HL_TWO}的口算`,
  `★ 知识点 2：除数是${HL_TEN}，商是${HL_TWO}的口算`,
  `★ 理知识：总结除数是${HL_TEN}的口算方法`,
  `★ 做练习 · ★☆☆ 直接写出得数（混合进阶）`,
  `★ 做练习 · ★☆☆ 括号里最大能填几（试商准备）`,
  `★ 做练习 · ★★☆ 两步综合应用`,
  `★ 做练习 · ★★★ 开放多解与说理`,
  `★ 做练习 · ★★★ 压轴思维挑战`
];

export function mountUnit1Lesson1Juanjiu(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = {
    step: 0, // 0..9 (10 steps), 10 = Victory
    feedback: null, // null | { ok: boolean, head: string, msg: string, canRetry?: boolean }
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,

    // Step 0: 理一理 (formula choice) -> 15-tree & carry bead counter (80 ÷ 20)
    s0FormulaOk: false,
    s0WrongFormula: null,
    beadGroups: 0,

    // Step 1: 知识点 1 · 想一想 (两种口算方法 + 140÷20 迁移)
    s1Vals: { mul: '', div: '', ext: '' },
    s1Active: null,
    s1ZeroCut: false,

    // Step 2: 知识点 2 · 直观拆分 (360 ÷ 30 杨树数量)
    poplarCount: 0,

    // Step 3: 知识点 2 · 想一想 (780 ÷ 60 三种方法)
    s3Vals: { rem: '', sub: '', sum: '' },
    s3Active: null,
    s3ZeroCut: false,

    // Step 4: 第二步 · 理知识 (4 word slots)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: 第三步 · ★☆☆ 配对
    matchSelLeft: null,
    matchSelRight: null,
    matchedIds: [],
    matchWrongPair: null,

    // Step 6: 第三步 · ★☆☆ 括号最大填几 (双题直填)
    s6Vals: { a: '', b: '' },
    s6Active: null,

    // Step 7: 第三步 · ★★☆ 两步应用题 (中国结)
    s7Vals: { pipa: '', tuanjin: '' },
    s7Active: null,

    // Step 8: 第三步 · ★★★ 开放多解推理题 (300 元买玩具)
    s8Toys: [],
    s8Reason: null,

    // Step 9: 第三步 · ★★★ 压轴思维挑战 (161 页故事书)
    s9Val: '',
    s9HintOpen: false
  };

  let fwRafId = null;
  let fwTimers = [];

  function stopFireworks() {
    if (fwRafId) {
      cancelAnimationFrame(fwRafId);
      fwRafId = null;
    }
    fwTimers.forEach((id) => clearTimeout(id));
    fwTimers = [];
  }

  const FW_SYNC_PEAKS = {
    1: [120, 460, 840, 1320, 1760, 2380],
    2: [100, 300, 520, 880, 1120, 1380, 1840, 2160, 2600],
    3: [80, 340, 620]
  };

  function startOlympusFireworks(canvas, optId = 1) {
    stopFireworks();
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const palette = [
      '#FFE38A',
      '#FF7488',
      '#6CC8FF',
      '#C992FF',
      '#6AE6B4',
      '#FFB067',
      '#FFA4D4'
    ];
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Option 3: Joyful fluttering metallic confetti ribbons popping & drifting down!
    if (optId === 3) {
      const ribbons = [];
      const spawnConfettiVolley = (ox, oy, count = 46) => {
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

      const peaks = FW_SYNC_PEAKS[3];
      fwTimers.push(setTimeout(() => spawnConfettiVolley(W() * 0.16, H() * 0.52, 48), peaks[0]));
      fwTimers.push(setTimeout(() => spawnConfettiVolley(W() * 0.84, H() * 0.52, 48), peaks[1]));
      fwTimers.push(setTimeout(() => spawnConfettiVolley(W() * 0.50, H() * 0.20, 58), peaks[2]));

      const loopConfetti = () => {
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
        fwRafId = requestAnimationFrame(loopConfetti);
      };
      fwRafId = requestAnimationFrame(loopConfetti);
      return;
    }

    const particles = [];

    const spawnBurst = (bx, by, count = 62) => {
      const c1 = palette[Math.floor(Math.random() * palette.length)];
      let c2 = palette[Math.floor(Math.random() * palette.length)];
      if (c2 === c1) c2 = '#FFE79A';
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const isInner = i % 3 === 0;
        const speed = isInner ? (1.3 + Math.random() * 2.4) : (2.6 + Math.random() * 4.2);
        particles.push({
          x: bx,
          y: by,
          px: bx,
          py: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          life: 1,
          decay: 0.009 + Math.random() * 0.008,
          size: isInner ? (1.9 + Math.random() * 1.4) : (2.2 + Math.random() * 2.3),
          color: isInner ? '#FFF9E6' : (Math.random() > 0.35 ? c1 : c2)
        });
      }
    };

    const skySpots = [
      [0.20, 0.14], [0.80, 0.13], [0.50, 0.10],
      [0.16, 0.24], [0.84, 0.22], [0.35, 0.12],
      [0.68, 0.15], [0.26, 0.18], [0.74, 0.19]
    ];
    const peaks = FW_SYNC_PEAKS[optId] || FW_SYNC_PEAKS[1];
    peaks.forEach((ms, idx) => {
      const [rx, ry] = skySpots[idx % skySpots.length];
      fwTimers.push(setTimeout(() => {
        spawnBurst(W() * rx, H() * ry, idx % 3 === 2 ? 72 : 58);
      }, ms));
    });

    let tick = 0;
    const loop = () => {
      tick += 1;
      ctx2d.clearRect(0, 0, W(), H());
      if (tick > 290 && tick % 64 === 0 && particles.length < 220) {
        spawnBurst(
          W() * (0.14 + Math.random() * 0.72),
          H() * (0.09 + Math.random() * 0.22),
          50
        );
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.978;
        p.vy = p.vy * 0.978 + 0.042;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx2d.save();
        ctx2d.globalAlpha = Math.max(0, p.life);
        ctx2d.strokeStyle = p.color;
        ctx2d.lineWidth = Math.max(1.2, p.size * 0.85 * p.life);
        ctx2d.lineCap = 'round';
        ctx2d.shadowColor = p.color;
        ctx2d.shadowBlur = 12;
        ctx2d.beginPath();
        ctx2d.moveTo(p.px - p.vx * 2.2, p.py - p.vy * 2.2);
        ctx2d.lineTo(p.x, p.y);
        ctx2d.stroke();
        ctx2d.restore();
      }
      fwRafId = requestAnimationFrame(loop);
    };
    fwRafId = requestAnimationFrame(loop);
  }

  function leaveLesson() {
    stopFireworks();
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
          <h3>📖 本课笔记 · 捐旧还绿</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">第一步 · 知识点 1：除数是<span class="kp-text-gold-light">整十数</span>，商是<span class="kp-text-gold-light">一位数</span>的口算</div>
            <div>例：万年青 20 元/棵，80 元能买几棵？→ <strong class="num-font">80 ÷ 20 = 4（棵）</strong></div>
            <div>• <strong>方法一（想乘算除）：</strong>想 <span class="num-font">20 × 4 = 80</span>，所以 <span class="num-font">80 ÷ 20 = 4</span></div>
            <div>• <strong>方法二（表内除法）：</strong>8个十 ÷ 2个十 → <span class="num-font">8 ÷ 2 = 4</span></div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">第一步 · 知识点 2：除数是<span class="kp-text-gold-light">整十数</span>，商是<span class="kp-text-gold-light">两位数</span>的口算</div>
            <div>例：<strong class="num-font">360 ÷ 30 = 12</strong>，<strong class="num-font">780 ÷ 60 = 13</strong></div>
            <div>• <strong>方法一（拆分法）：</strong>可以先算 10 倍 <span class="num-font">60×10=600</span>，再算剩余 <span class="num-font">180÷60=3</span>，合起 <span class="num-font">10+3=13</span></div>
            <div>• <strong>方法二（同时除以 10）：</strong><span class="num-font">780÷60 = (780÷10)÷(60÷10) = 78÷6 = 13</span>（商不变）</div>
            <div>• <strong>方法三（想乘验算）：</strong><span class="num-font">60 × 13 = 780</span></div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">第二步 · 理知识（核心心法）</div>
            <div>除数是整十数，可以<strong>想乘法算除法</strong>；当被除数和除数末尾都有 0 时，可以把它们都看成“几个十”（同时除以 10，商不变），转化成<strong>表内除法</strong>或<strong>两位数除以一位数</strong>；当商是两位数、不容易直接口算时，可以先算除数的 <strong>10 倍</strong>，再算剩下的部分，最后把两次算出的商相加。</div>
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
        lessonId: 't01-l1',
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
              <div class="duo-topbar-lesson">第1课 · 捐旧还绿</div>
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
      case 0: renderStep0FormulaAndBeads(mainEl, footerEl); break;
      case 1: renderStep1TwoMethods(mainEl, footerEl); break;
      case 2: renderStep2PoplarSplit(mainEl, footerEl); break;
      case 3: renderStep3ThreeMethods(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5Matching(mainEl, footerEl); break;
      case 6: renderStep6EstimateDual(mainEl, footerEl); break;
      case 7: renderStep7ChineseKnot(mainEl, footerEl); break;
      case 8: renderStep8OpenToys(mainEl, footerEl); break;
      case 9: renderStep9Challenge(mainEl, footerEl); break;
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

  /* ========================================================================
     STEP 1 (index 0): 知识点 1 · 树价融入题干 → 先「理一理」选列式 → 再点树+珠盘验证
     ======================================================================== */
  function renderStep0FormulaAndBeads(mainEl, footerEl) {
    const formulaOk = local.s0FormulaOk;
    const g = local.beadGroups;
    const totalMoney = g * 20;
    const hundreds = Math.floor(totalMoney / 100);
    const tens = Math.floor((totalMoney % 100) / 10);
    const tenPairs = Math.floor(tens / 2);

    const hundredsHtml = Array.from({ length: hundreds }, () => `<div class="duo-bead is-hundred">100</div>`).join('');
    const tenPairsHtml = Array.from({ length: tenPairs }, () => `
      <div class="duo-bead-pair is-group">
        <div class="duo-bead">10</div>
        <div class="duo-bead">10</div>
      </div>
    `).join('');

    const orchardHtml = Array.from({ length: 15 }, (_, idx) => {
      const n = idx + 1;
      const lit = n <= g;
      return `
        <button class="duo-orchard-tree ${lit ? 'is-lit' : 'is-unlit'}" data-bp="${n}" type="button" ${!formulaOk || local.feedback?.ok ? 'disabled' : ''} aria-label="第${n}棵万年青">
          ${renderEvergreenRealisticSVG(n)}
        </button>
      `;
    }).join('');

    const formulaSection = formulaOk
      ? `
        <div class="duo-formula-confirmed">
          <span>✓ 理一理 · 求 80 里有几个 20</span>
          <strong class="num-font">80 ÷ 20 = ${g > 0 ? g : '?'}</strong>
        </div>
      `
      : `
        <div class="duo-formula-wrap is-next-row">
          <div class="duo-formula-q">理一理：求 80 元里面有多少个 20 元，应该怎样列式？</div>
          <div class="duo-formula-opts">
            ${[
              { id: 'div', text: '80 ÷ 20' },
              { id: 'sub', text: '80 − 20' },
              { id: 'mul', text: '80 × 20' }
            ].map((o) => `
              <button class="duo-formula-btn num-font ${local.s0WrongFormula === o.id ? 'wrong-flash' : ''}" data-s0f="${o.id}" type="button">${o.text}</button>
            `).join('')}
          </div>
          ${local.s0WrongFormula ? `<div class="duo-formula-err">想想看：求“80 里面包含几个 20”，要用除法哦！</div>` : ''}
        </div>
      `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">槐树 8元/棵，杨树 30元/棵，万年青 20元/棵，银杏树 60元/棵。80 元能买多少棵万年青？</h1>
      <div class="duo-stage" style="gap:11px;">
        ${formulaSection}

        <div class="duo-bead-tree-card ${formulaOk ? '' : 'is-locked-wait'}" style="padding:13px 10px 11px;">
          <div style="display:flex;flex-direction:column;align-items:center;">
            <div class="duo-rods compact" style="height:184px;">
              <div class="duo-rod-col">${hundredsHtml}</div>
              <div class="duo-rod-col">${tenPairsHtml}</div>
              <div class="duo-rod-col"></div>
            </div>
            <div class="duo-counter-base compact">
              <span>百</span><span>十</span><span>个</span>
            </div>
          </div>

          <div class="duo-orchard-grid">${orchardHtml}</div>
        </div>

        <div class="duo-pill-pair">
          <button class="duo-action-pill is-soft" id="btn-b-minus" type="button" ${!formulaOk || g === 0 || local.feedback?.ok ? 'disabled' : ''}>− 退 1 棵</button>
          <button class="duo-action-pill" id="btn-b-plus" type="button" ${!formulaOk || g === 15 || local.feedback?.ok ? 'disabled' : ''}>+ 买 1 棵</button>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s0f]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.s0f === 'div') {
          audio.chime();
          local.s0FormulaOk = true;
          local.s0WrongFormula = null;
          render();
        } else {
          audio.gentleWrong();
          local.s0WrongFormula = b.dataset.s0f;
          render();
        }
      });
    });

    const setG = (val) => {
      if (!local.s0FormulaOk) return;
      const clamped = Math.max(0, Math.min(15, val));
      if (clamped !== local.beadGroups) {
        local.beadGroups = clamped;
        local.feedback = null;
        audio.tap();
        render();
      }
    };

    mainEl.querySelectorAll('[data-bp]').forEach((b) => {
      b.addEventListener('click', () => {
        const n = Number(b.dataset.bp);
        setG(n === local.beadGroups ? n - 1 : n);
      });
    });
    mainEl.querySelector('#btn-b-minus')?.addEventListener('click', () => setG(g - 1));
    mainEl.querySelector('#btn-b-plus')?.addEventListener('click', () => setG(g + 1));

    renderFooter(footerEl, {
      ready: formulaOk && g > 0,
      onCheck: () => {
        if (g === 4) {
          recordStepResult(0, true);
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 答一答：80 ÷ 20 = 4（棵）',
            msg: '点亮 4 棵正好 80 元。接下来看看不用画图，怎么直接口算！'
          };
        } else if (g < 4) {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '还没花完 80 元哦',
            msg: `现在买了 ${g} 棵共 ${totalMoney} 元，还剩 ${80 - totalMoney} 元，再多点亮几棵吧！`
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '超出 80 元啦',
            msg: `现在买了 ${g} 棵共 ${totalMoney} 元，多了 ${totalMoney - 80} 元，退掉几棵试试！`
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 1 · 想一想（两种口算方法 + 每颗黄珠明确标 10）
     ======================================================================== */
  function renderStep1TwoMethods(mainEl, footerEl) {
    const v = local.s1Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const cut = local.s1ZeroCut;

    const s1Order = ['mul', 'div', 'ext'];
    const s1NextKey = (!checked && !locked && !local.s1Active)
      ? s1Order.find((k) => !v[k].trim())
      : null;

    const blankCls = (key, expected) => {
      if (checked) return v[key] === expected ? 'is-correct' : 'is-wrong';
      if (local.s1Active === key) return 'is-active';
      if (s1NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    const miniPairsHtml = Array.from({ length: 4 }, () => `
      <div class="duo-mini-pair">
        <div class="duo-mini-bead">10</div>
        <div class="duo-mini-bead">10</div>
      </div>
    `).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt" style="margin:6px 0 10px;">想一想：怎样口算 80 ÷ 20？</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">方法一 · 想乘法算除法</span>
          </div>
          <div class="duo-method-body num-font">
            想：20 × <button class="duo-inline-blank ${blankCls('mul', '4')}" data-s1k="mul" type="button" ${locked ? 'disabled' : ''}>${v.mul || '?'}</button> = 80，所以 80 ÷ 20 = <strong>${v.mul || '?'}</strong>
          </div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">方法二 · 利用表内除法口算</span>
            <button class="duo-zero-toggle ${cut ? 'is-on' : ''}" id="btn-s1-zero" type="button">${cut ? '已看作“几个十”' : '点击看作“几个十”'}</button>
          </div>
          <div class="duo-mini-ten-box">
            <div class="duo-mini-rod-wrap" aria-hidden="true">
              <div class="duo-mini-rod">${miniPairsHtml}</div>
              <div class="duo-mini-base">十</div>
            </div>
            <div class="duo-method-body num-font" style="flex:1;font-size:14.5px;">
              <div>80 是 <strong>8 个十</strong>，每 <strong>2 个十</strong>分一份</div>
              <div style="margin-top:6px;font-size:16.5px;">
                8<span class="duo-zero-char ${cut ? 'is-cut' : ''}">0</span> ÷ 2<span class="duo-zero-char ${cut ? 'is-cut' : ''}">0</span>
                → 8 ÷ 2 = <button class="duo-inline-blank ${blankCls('div', '4')}" data-s1k="div" type="button" ${locked ? 'disabled' : ''}>${v.div || '?'}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="duo-method-card" style="background:#FBF7EE;border-color:#DFCFAF;">
          <div class="duo-method-head">
            <span class="duo-method-title">趁热打铁 · 教材试一试</span>
            <span class="duo-method-note">14 个十 ÷ 2 个十</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:18px;">
            140 ÷ 20 = <button class="duo-inline-blank ${blankCls('ext', '7')}" data-s1k="ext" type="button" ${locked ? 'disabled' : ''}>${v.ext || '?'}</button>
          </div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.mul.trim() && v.div.trim() && v.ext.trim());

    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.mul.trim() === '4' && v.div.trim() === '4' && v.ext.trim() === '7';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 两种方法全掌握！',
          msg: '想乘法（20×4=80）或看成“几个十”（8÷2=4、14÷2=7）都能一秒口算！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数哦',
          msg: '20×4=80、8÷2=4；140 是 14 个十，14÷2=7（填 70 的话 20×70=1400 太大啦）。'
        };
      }
      render();
    };

    const openForKey = (key) => {
      local.s1Active = key;
      local.feedback = null;
      render();
      keypad.open({
        value: local.s1Vals[key],
        allowX: false,
        anchorEl: container.querySelector(`[data-s1k="${key}"]`),
        onChange: (val) => {
          local.s1Vals[key] = val;
          const btn = container.querySelector(`[data-s1k="${key}"]`);
          if (btn) {
            btn.textContent = val || '?';
            btn.classList.toggle('is-empty', !val);
          }
          if (key === 'mul') {
            const mirror = btn?.parentElement?.querySelector('strong');
            if (mirror) mirror.textContent = val || '?';
          }
          const chk = container.querySelector('#btn-duo-check');
          if (chk) {
            const ready = allFilled();
            chk.disabled = !ready;
            chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
            chk.onclick = ready ? doCheck : null;
          }
        },
        onSubmit: (val) => {
          local.s1Vals[key] = val;
          local.s1Active = null;
          render();
        },
        onClose: () => {
          local.s1Active = null;
          const btn = container.querySelector(`[data-s1k="${key}"]`);
          btn?.classList.remove('is-active');
        }
      });
    };

    mainEl.querySelectorAll('[data-s1k]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openForKey(b.dataset.s1k);
      });
    });

    mainEl.querySelector('#btn-s1-zero')?.addEventListener('click', () => {
      audio.chime();
      local.s1ZeroCut = !local.s1ZeroCut;
      render();
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 2 · 360 元买杨树（10 棵真实杨树编号 1–10 + 轻透明算理解释）
     ======================================================================== */
  function renderStep2PoplarSplit(mainEl, footerEl) {
    const count = local.poplarCount; // 0..20
    const totalMoney = count * 30;
    const isExact = totalMoney === 360;
    const isOver = totalMoney > 360;
    const locked = Boolean(local.feedback?.ok);

    const tenGroups = Math.floor(count / 10);
    const singles = count % 10;

    let treeCounter = 0;
    const groupsHtml = Array.from({ length: tenGroups }, () => {
      const trees = Array.from({ length: 10 }, () => {
        treeCounter += 1;
        return `
          <div class="duo-poplar-item">
            ${renderPoplarTreeSVG(treeCounter)}
            <span class="duo-poplar-num num-font">${treeCounter}</span>
          </div>
        `;
      }).join('');
      return `<div class="duo-poplar-group"><div class="duo-poplar-row-10">${trees}</div></div>`;
    }).join('');

    const singlesHtml = singles > 0
      ? `<div class="duo-poplar-singles">${Array.from({ length: singles }, () => {
          treeCounter += 1;
          return `
            <div class="duo-poplar-item is-single">
              ${renderPoplarTreeSVG(treeCounter)}
              <span class="duo-poplar-num num-font">${treeCounter}</span>
            </div>
          `;
        }).join('')}</div>`
      : '';

    const fieldContent = count === 0
      ? `<div class="duo-poplar-empty">点下方按钮添加杨树，凑满 360 元</div>`
      : `${groupsHtml}${singlesHtml}`;

    const hasTen = tenGroups >= 1;
    const hasExtra = count > 10;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">槐树 8元/棵，杨树 30元/棵，万年青 20元/棵，银杏树 60元/棵。360 元能买多少棵杨树？</h1>
      <div class="duo-stage" style="gap:10px;">
        <div class="duo-poplar-card">
          <div class="duo-poplar-head">
            <span class="duo-poplar-count num-font">${count} 棵</span>
            <div class="duo-poplar-ratio num-font">
              <span class="duo-poplar-spent ${isExact ? 'is-exact' : (isOver ? 'is-over' : '')}">${totalMoney}元</span> / 360元
            </div>
          </div>

          <div class="duo-poplar-field ${isExact ? 'is-exact' : (isOver ? 'is-over' : '')}">
            ${fieldContent}
          </div>
        </div>

        <div class="duo-quad-pills">
          <button class="duo-action-pill is-soft" id="btn-p-sub10" type="button" ${locked || count < 10 ? 'disabled' : ''}>− 10 棵</button>
          <button class="duo-action-pill is-soft" id="btn-p-sub1" type="button" ${locked || count === 0 ? 'disabled' : ''}>− 1 棵</button>
          <button class="duo-action-pill is-gold" id="btn-p-add1" type="button" ${locked || count >= 20 ? 'disabled' : ''}>+ 1 棵</button>
          <button class="duo-action-pill" id="btn-p-add10" type="button" ${locked || count + 10 > 20 ? 'disabled' : ''}>+ 10 棵</button>
        </div>

        <div class="duo-split-live num-font">
          <div class="duo-split-line ${hasTen ? 'is-lit' : ''}">
            <span>30 × 10 = 300 元</span>
            <span class="duo-split-tag">① 先算 10 个 30</span>
          </div>
          <div class="duo-split-line ${hasExtra ? 'is-lit' : ''}">
            <span>360 − 300 = 60 元 → 60 ÷ 30 = ${isExact ? 2 : '?'} 棵</span>
            <span class="duo-split-tag">② 再算剩下的</span>
          </div>
          <div class="duo-split-line ${isExact ? 'is-lit' : ''}">
            <span>10 + ${isExact ? '2 = 12' : '? = ?'} 棵</span>
            <span class="duo-split-tag">③ 两次相加</span>
          </div>
        </div>
      </div>
    `;

    const setCount = (next) => {
      const clamped = Math.max(0, Math.min(20, next));
      if (clamped !== local.poplarCount) {
        local.poplarCount = clamped;
        local.feedback = null;
        audio.tap();
        render();
      }
    };

    mainEl.querySelector('#btn-p-sub10')?.addEventListener('click', () => setCount(count - 10));
    mainEl.querySelector('#btn-p-sub1')?.addEventListener('click', () => setCount(count - 1));
    mainEl.querySelector('#btn-p-add1')?.addEventListener('click', () => setCount(count + 1));
    mainEl.querySelector('#btn-p-add10')?.addEventListener('click', () => setCount(count + 10));

    renderFooter(footerEl, {
      ready: count > 0,
      onCheck: () => {
        if (isExact) {
          recordStepResult(2, true);
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 拆分算理秒懂！360 ÷ 30 = 12（棵）',
            msg: '先买 10 棵用去 300 元，剩下 60 元再买 2 棵，合起来 10 + 2 = 12 棵！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: isOver ? '买多啦' : '还没凑满 360 元',
            msg: isOver
              ? `现在 ${count} 棵共 ${totalMoney} 元，超出 ${totalMoney - 360} 元，点「− 1 棵」或「− 10 棵」调一下！`
              : `现在 ${count} 棵共 ${totalMoney} 元，还差 ${360 - totalMoney} 元，继续添加杨树吧！`
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 4 (index 3): 知识点 2 · 想一想（三种方法口算 780 ÷ 60）
     ======================================================================== */
  function renderStep3ThreeMethods(mainEl, footerEl) {
    const v = local.s3Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const cut = local.s3ZeroCut;

    const s3Order = ['rem', 'sub', 'sum'];
    const s3NextKey = (!checked && !locked && !local.s3Active)
      ? s3Order.find((k) => !v[k].trim())
      : null;

    const blankCls = (key, expected) => {
      if (checked) return v[key] === expected ? 'is-correct' : 'is-wrong';
      if (local.s3Active === key) return 'is-active';
      if (s3NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">银杏树 60元/棵，780 元能买多少棵？想一想：怎样口算 780 ÷ 60？</h1>
      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card">
          <div class="duo-method-head">
            <span class="duo-method-title">方法一 · 利用拆分法口算</span>
          </div>
          <div class="duo-method-body num-font" style="font-size:15px;">
            <div class="duo-method-split-row">
              <span>60 × 10 = 600</span>
              <span class="duo-method-note">先算 10 个 60</span>
            </div>
            <div class="duo-method-split-row">
              <span>780 − 600 = <button class="duo-inline-blank ${blankCls('rem', '180')}" data-s3k="rem" type="button" ${locked ? 'disabled' : ''}>${v.rem || '?'}</button></span>
              <span class="duo-method-note">算出剩下的数</span>
            </div>
            <div class="duo-method-split-row">
              <span>${v.rem || '180'} ÷ 60 = <button class="duo-inline-blank ${blankCls('sub', '3')}" data-s3k="sub" type="button" ${locked ? 'disabled' : ''}>${v.sub || '?'}</button></span>
              <span class="duo-method-note">再算剩下的</span>
            </div>
            <div class="duo-method-split-row">
              <span>10 + ${v.sub || '?'} = <button class="duo-inline-blank ${blankCls('sum', '13')}" data-s3k="sum" type="button" ${locked ? 'disabled' : ''}>${v.sum || '?'}</button></span>
              <span class="duo-method-note">两次结果相加</span>
            </div>
          </div>
        </div>

        <div class="duo-method-card">
          <div class="duo-method-head" style="flex-wrap:wrap;gap:6px;">
            <span class="duo-method-title">方法二 · 转化成两位数除以一位数</span>
            <button class="duo-zero-toggle ${cut ? 'is-on' : ''}" id="btn-s3-zero" type="button">${cut ? '已同时除以 10' : '被除数和除数同时除以 10'}</button>
          </div>
          <div class="duo-method-body num-font" style="font-size:14.5px;line-height:1.7;">
            <div>
              78<span class="duo-zero-char ${cut ? 'is-cut' : ''}">0</span> ÷ 6<span class="duo-zero-char ${cut ? 'is-cut' : ''}">0</span>
              = (780 ÷ 10) ÷ (60 ÷ 10) = <strong>78 ÷ 6 = ${v.sum || '?'}</strong>
            </div>
            <div class="duo-method-note" style="margin-top:4px;font-family:inherit;line-height:1.45;">
              ${cut
                ? '✦ 因为被除数和除数同时除以相同的非零数（10），商不变！'
                : '因为被除数和除数同时除以相同的非零数，商不变（78个十 ÷ 6个十）'}
            </div>
          </div>
        </div>

        <div class="duo-method-card" style="padding:10px 14px;background:#FBF7EE;">
          <div class="duo-method-head">
            <span class="duo-method-title">方法三 · 想乘法验算</span>
            <span class="num-font" style="font-size:15px;font-weight:800;color:#173257;">60 × ${v.sum || '?'} = 780</span>
          </div>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.rem.trim() && v.sub.trim() && v.sum.trim());

    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.rem.trim() === '180' && v.sub.trim() === '3' && v.sum.trim() === '13';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太强了！780 ÷ 60 = 13',
          msg: '拆分法（600+180）、被除数和除数同时除以 10（78÷6）以及想乘法都能算出 13，哪种顺手就用哪种！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '检查一下红框里的拆分步骤哦',
          msg: '780 − 600 = 180，接着 180 ÷ 60 = 3，最后 10 + 3 = 13。'
        };
      }
      render();
    };

    const openForKey = (key) => {
      local.s3Active = key;
      local.feedback = null;
      render();
      keypad.open({
        value: local.s3Vals[key],
        allowX: false,
        anchorEl: container.querySelector(`[data-s3k="${key}"]`),
        onChange: (val) => {
          local.s3Vals[key] = val;
          const btn = container.querySelector(`[data-s3k="${key}"]`);
          if (btn) {
            btn.textContent = val || '?';
            btn.classList.toggle('is-empty', !val);
          }
          const chk = container.querySelector('#btn-duo-check');
          if (chk) {
            const ready = allFilled();
            chk.disabled = !ready;
            chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
            chk.onclick = ready ? doCheck : null;
          }
        },
        onSubmit: (val) => {
          local.s3Vals[key] = val;
          local.s3Active = null;
          render();
        },
        onClose: () => {
          local.s3Active = null;
          const btn = container.querySelector(`[data-s3k="${key}"]`);
          btn?.classList.remove('is-active');
        }
      });
    };

    mainEl.querySelectorAll('[data-s3k]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openForKey(b.dataset.s3k);
      });
    });

    mainEl.querySelector('#btn-s3-zero')?.addEventListener('click', () => {
      audio.chime();
      local.s3ZeroCut = !local.s3ZeroCut;
      render();
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（普通文字无误导 + 极醒目当前目标空槽）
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
      if (checked) {
        cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      } else if (val) {
        cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      } else if (isFocused) {
        cls = 'is-focus';
      }
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt" style="margin:6px 0 10px;">把除数是整十数的口算心法补全</h1>
      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>根据乘、除法的关系，想${renderSlot(0)}算除法。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>当被除数和除数末尾都有 0 时，可以把它们都看成“几个十”，转化成${renderSlot(1)}或${renderSlot(2)}口算。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>当商是两位数、不容易直接口算时，可以先算除数的${renderSlot(3)}，再算剩下的部分，最后把两次算出的商相加。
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
        if (local.s4Slots[idx]) {
          local.s4Slots[idx] = null;
        }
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

    const allFilled = slots.every(Boolean);

    renderFooter(footerEl, {
      ready: allFilled,
      onCheck: () => {
        const ok = slots.every((v, i) => v === SUMMARY_ANS[i]);
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 知识梳理完成！已收录进笔记',
            msg: '现在你已经彻底弄懂了本课的 2 个核心知识点，进入「③ 做练习」检验实力吧！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '有词块放错位置啦',
            msg: '点一下红框里的词块可以退回重放：想乘法 → 表内除法 / 两位数除以一位数 → 先拆 10 倍。'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · 做练习 ★☆☆ 进阶混合口算配对
     ======================================================================== */
  function renderStep5Matching(mainEl, footerEl) {
    const allMatched = local.matchedIds.length === MATCH_LEFT.length;

    const matchedPairsHtml = local.matchedIds.map((id) => {
      const item = MATCH_LEFT.find((x) => x.id === id);
      if (!item) return '';
      return `
        <div class="duo-matched-pair num-font">
          <span class="duo-matched-pair-l">${item.text}</span>
          <span class="duo-matched-pair-eq">=</span>
          <span class="duo-matched-pair-r">${item.ans} ✓</span>
        </div>
      `;
    }).join('');

    const leftUnmatched = MATCH_LEFT.filter((item) => !local.matchedIds.includes(item.id));
    const rightUnmatched = MATCH_RIGHT.filter((item) => {
      const matchedLeft = MATCH_LEFT.find((l) => l.ans === item.text && local.matchedIds.includes(l.id));
      return !matchedLeft;
    });

    const leftHtml = leftUnmatched.map((item) => {
      const isSel = local.matchSelLeft === item.id;
      const isWrong = local.matchWrongPair?.l === item.id;
      return `
        <button class="duo-match-tile num-font ${isSel ? 'selected' : ''} ${isWrong ? 'wrong-flash' : ''}" data-ml="${item.id}" type="button">
          ${item.text}
        </button>
      `;
    }).join('');

    const rightHtml = rightUnmatched.map((item) => {
      const isSel = local.matchSelRight === item.text;
      const isWrong = local.matchWrongPair?.r === item.text;
      return `
        <button class="duo-match-tile num-font ${isSel ? 'selected' : ''} ${isWrong ? 'wrong-flash' : ''}" data-mr="${item.text}" type="button">
          ${item.text}
        </button>
      `;
    }).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt" style="margin:6px 0 12px;">选择配对</h1>
      <div class="duo-stage" style="gap:12px;">
        ${matchedPairsHtml ? `<div class="duo-matched-list">${matchedPairsHtml}</div>` : ''}
        ${!allMatched ? `
          <div class="duo-match-grid">
            <div class="duo-match-col">${leftHtml}</div>
            <div class="duo-match-col">${rightHtml}</div>
          </div>
        ` : ''}
      </div>
    `;

    const tryMatch = () => {
      if (!local.matchSelLeft || !local.matchSelRight) {
        render();
        return;
      }
      const leftItem = MATCH_LEFT.find((x) => x.id === local.matchSelLeft);
      if (leftItem && leftItem.ans === local.matchSelRight) {
        local.matchedIds.push(leftItem.id);
        local.matchSelLeft = null;
        local.matchSelRight = null;
        local.matchWrongPair = null;
        if (local.matchedIds.length === MATCH_LEFT.length) {
          recordStepResult(5, true);
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 全部配对成功！',
            msg: '720÷60=12、750÷50=15 这种需要拆分的口算也稳稳拿捏啦！'
          };
        } else {
          audio.chime();
        }
        render();
      } else {
        audio.gentleWrong();
        local.matchWrongPair = { l: local.matchSelLeft, r: local.matchSelRight };
        render();
        setTimeout(() => {
          local.matchSelLeft = null;
          local.matchSelRight = null;
          local.matchWrongPair = null;
          if (local.step === 5) render();
        }, 560);
      }
    };

    mainEl.querySelectorAll('[data-ml]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.matchSelLeft = b.dataset.ml;
        tryMatch();
      });
    });
    mainEl.querySelectorAll('[data-mr]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.matchSelRight = b.dataset.mr;
        tryMatch();
      });
    });

    if (allMatched && !local.feedback) {
      local.feedback = {
        ok: true,
        head: '✦ 全部配对成功！',
        msg: '720÷60=12、750÷50=15 这种需要拆分的口算也稳稳拿捏啦！'
      };
    }

    renderFooter(footerEl, { ready: false });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · 做练习 ★☆☆ 括号里最大能填几（双题纯键盘直填）
     ======================================================================== */
  function renderStep6EstimateDual(mainEl, footerEl) {
    const v = local.s6Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const s6Order = ['a', 'b'];
    const s6NextKey = (!checked && !locked && !local.s6Active)
      ? s6Order.find((k) => !v[k].trim())
      : null;

    const blankCls = (key, expected) => {
      if (checked) return v[key] === expected ? 'is-correct' : 'is-wrong';
      if (local.s6Active === key) return 'is-active';
      if (s6NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt" style="margin:6px 0 12px;">括号里最大能填几？</h1>
      <div class="duo-stage" style="gap:14px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label num-font" style="font-size:22px;">
            70 × <button class="duo-inline-blank ${blankCls('a', '5')}" data-s6k="a" type="button" style="min-width:52px;height:40px;font-size:20px;" ${locked ? 'disabled' : ''}>${v.a || '?'}</button> ＜ 360
          </div>
          <span class="duo-method-note">第 1 题</span>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label num-font" style="font-size:22px;">
            90 × <button class="duo-inline-blank ${blankCls('b', '7')}" data-s6k="b" type="button" style="min-width:52px;height:40px;font-size:20px;" ${locked ? 'disabled' : ''}>${v.b || '?'}</button> ＜ 632
          </div>
          <span class="duo-method-note">第 2 题</span>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.a.trim() && v.b.trim());

    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.a.trim() === '5' && v.b.trim() === '7';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 两题试商全准！',
          msg: '70×5=350＜360（70×6=420超了）；90×7=630＜632（90×8=720超了）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再试一下乘积边界哦',
          msg: '提示：70×5=350、70×6=420；90×7=630、90×8=720，选“最大且不超”的那个数！'
        };
      }
      render();
    };

    const openForKey = (key) => {
      local.s6Active = key;
      local.feedback = null;
      render();
      keypad.open({
        value: local.s6Vals[key],
        allowX: false,
        anchorEl: container.querySelector(`[data-s6k="${key}"]`),
        onChange: (val) => {
          local.s6Vals[key] = val;
          const btn = container.querySelector(`[data-s6k="${key}"]`);
          if (btn) {
            btn.textContent = val || '?';
            btn.classList.toggle('is-empty', !val);
          }
          const chk = container.querySelector('#btn-duo-check');
          if (chk) {
            const ready = allFilled();
            chk.disabled = !ready;
            chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
            chk.onclick = ready ? doCheck : null;
          }
        },
        onSubmit: (val) => {
          local.s6Vals[key] = val;
          local.s6Active = null;
          render();
        },
        onClose: () => {
          local.s6Active = null;
          const btn = container.querySelector(`[data-s6k="${key}"]`);
          btn?.classList.remove('is-active');
        }
      });
    };

    mainEl.querySelectorAll('[data-s6k]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openForKey(b.dataset.s6k);
      });
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · 做练习 ★★☆ 两步综合应用题（题干直出大粗字无白框）
     ======================================================================== */
  function renderStep7ChineseKnot(mainEl, footerEl) {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    const s7Order = ['pipa', 'tuanjin'];
    const s7NextKey = (!checked && !locked && !local.s7Active)
      ? s7Order.find((k) => !v[k].trim())
      : null;

    const blankCls = (key, expected) => {
      if (checked) return v[key] === expected ? 'is-correct' : 'is-wrong';
      if (local.s7Active === key) return 'is-active';
      if (s7NextKey === key) return 'is-next-hint';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">
        手工社团要编织中国结，一共有 1340 cm 红线。先用 560 cm 编琵琶结（每个用 80 cm），剩下的全部用来编团锦结（每个用 60 cm）。
      </h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 能编多少个琵琶结？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${blankCls('pipa', '7')}" data-s7k="pipa" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.pipa || '?'}</button>
            <span>个</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 能编多少个团锦结？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            <button class="duo-inline-blank ${blankCls('tuanjin', '13')}" data-s7k="tuanjin" type="button" style="min-width:56px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.tuanjin || '?'}</button>
            <span>个</span>
          </div>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:6px;">✦ 图解审题（红线总长 1340 cm）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #C5A66E;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:56;background:#EFE6D4;color:#5D4722;padding:6px 4px;">琵琶结 560 cm<br><span class="num-font">560÷80 = 7 个</span></div>
              <div style="flex:78;background:#1A3A63;color:#FFE49E;padding:6px 4px;">剩下 1340−560 = 780 cm<br><span class="num-font">780÷60 = 13 个</span></div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.pipa.trim() && v.tuanjin.trim());

    const doCheck = () => {
      if (!allFilled()) return;
      keypad.close();
      const ok = v.pipa.trim() === '7' && v.tuanjin.trim() === '13';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 两步解答全对！',
          msg: '琵琶结：560÷80=7（个）；剩下 1340−560=780 cm，团锦结：780÷60=13（个）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '看看上方的线段图再算一次',
          msg: '先算 560÷80=7 个琵琶结；再算剩下 1340−560=780 cm，最后 780÷60=13 个团锦结。'
        };
      }
      render();
    };

    const openForKey = (key) => {
      local.s7Active = key;
      local.feedback = null;
      render();
      keypad.open({
        value: local.s7Vals[key],
        allowX: false,
        anchorEl: container.querySelector(`[data-s7k="${key}"]`),
        onChange: (val) => {
          local.s7Vals[key] = val;
          const btn = container.querySelector(`[data-s7k="${key}"]`);
          if (btn) {
            btn.textContent = val || '?';
            btn.classList.toggle('is-empty', !val);
          }
          const chk = container.querySelector('#btn-duo-check');
          if (chk) {
            const ready = allFilled();
            chk.disabled = !ready;
            chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
            chk.onclick = ready ? doCheck : null;
          }
        },
        onSubmit: (val) => {
          local.s7Vals[key] = val;
          local.s7Active = null;
          render();
        },
        onClose: () => {
          local.s7Active = null;
          const btn = container.querySelector(`[data-s7k="${key}"]`);
          btn?.classList.remove('is-active');
        }
      });
    };

    mainEl.querySelectorAll('[data-s7k]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openForKey(b.dataset.s7k);
      });
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     STEP 9 (index 8): 第三步 · 做练习 ★★★ 开放多解推理题（大粗字题干无白框）
     ======================================================================== */
  function renderStep8OpenToys(mainEl, footerEl) {
    const toys = local.s8Toys;
    const reason = local.s8Reason;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const toyItems = [
      { id: 'bear', icon: '🧸', name: '玩具小熊', price: '20元/只', ok: true },
      { id: 'dino', icon: '🦕', name: '玩具恐龙', price: '40元/只', ok: false },
      { id: 'plane', icon: '✈️', name: '玩具飞机', price: '50元/架', ok: true }
    ];

    const reasonItems = [
      { id: 'a', text: '300 ÷ 40 = 7……20，有余数，不能正好花完' },
      { id: 'b', text: '300 ÷ 20 除不尽，所以只能买一种' },
      { id: 'c', text: '40 元比 20 元贵，所以不能买' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">
        王老师带了 300 元，每次只买一种玩具，且刚好花完（一分不剩）。下面哪些玩具符合条件？（符合条件的可能不止一种，可多选）
      </h1>
      <div class="duo-stage" style="gap:12px;">
        <div class="duo-toy-grid">
          ${toyItems.map((t) => {
            const sel = toys.includes(t.id);
            let cls = '';
            if (checked) {
              if (t.ok && sel) cls = 'correct';
              else if (!t.ok && sel) cls = 'wrong';
              else if (t.ok && !sel) cls = 'wrong';
            } else if (sel) {
              cls = 'selected';
            }
            return `
              <button class="duo-toy-card ${cls}" data-toy="${t.id}" type="button" ${locked ? 'disabled' : ''}>
                <span class="duo-toy-icon">${t.icon}</span>
                <span class="duo-toy-name">${t.name}</span>
                <span class="duo-toy-price num-font">${t.price}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="duo-reason-section">
          <div class="duo-reason-q">说明理由：为什么不能选另外一种玩具？</div>
          ${reasonItems.map((r) => {
            let cls = '';
            if (checked) {
              if (r.id === 'a' && reason === 'a') cls = 'correct';
              else if (r.id === reason && r.id !== 'a') cls = 'wrong';
            } else if (reason === r.id) {
              cls = 'selected';
            }
            return `<button class="duo-reason-opt num-font ${cls}" data-rsn="${r.id}" type="button" ${locked ? 'disabled' : ''}>${r.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-toy]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.feedback = null;
        const id = b.dataset.toy;
        const idx = local.s8Toys.indexOf(id);
        if (idx >= 0) local.s8Toys.splice(idx, 1);
        else local.s8Toys.push(id);
        render();
      });
    });

    mainEl.querySelectorAll('[data-rsn]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.feedback = null;
        local.s8Reason = b.dataset.rsn;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: toys.length > 0 && Boolean(reason),
      onCheck: () => {
        const toysOk = toys.length === 2 && toys.includes('bear') && toys.includes('plane');
        const reasonOk = reason === 'a';
        const ok = toysOk && reasonOk;
        recordStepResult(8, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 推理满分！有理有据！',
            msg: '300÷20=15（只）小熊、300÷50=6（架）飞机都正好花完；300÷40=7……20 会剩 20 元！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '差一点就全想对了',
            msg: '把 300 分别除以 20、40、50：能整除无余数的有 2 种（小熊和飞机），40 元会剩 20 元哦！'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 10 (index 9): 第三步 · 做练习 ★★★ 压轴思维挑战（大粗字题干无白框）
     ======================================================================== */
  function renderStep9Challenge(mainEl, footerEl) {
    const val = local.s9Val;
    const locked = Boolean(local.feedback);
    const showVisualExplain = Boolean(local.feedback && !local.feedback.ok);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">
        ${state.studentName} 正在读一本 161 页的《奥林匹斯神话故事》，不小心合上了，她只记得刚读完的相邻两页页码之和是 81。如果以后每天读 20 页，剩下的书还需要几天才能读完？
      </h1>
      <div class="duo-stage" style="gap:12px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="duo-input-box num-font ${val ? '' : 'placeholder'}" id="btn-s9-pad" type="button" ${locked ? 'disabled' : ''}>
            ${val || '点击输入答案'}
          </button>
          <span style="font-size:18px;font-weight:700;color:#2B394F;flex-shrink:0;">天</span>
        </div>

        ${showVisualExplain ? `
          <div style="background:rgba(255,255,255,0.68);border:1px dashed #C7B48E;border-radius:14px;padding:11px 12px;font-size:12.5px;color:#273447;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:6px;">✦ 图解审题（全书 161 页）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #C5A66E;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:41;background:#EFE6D4;color:#5D4722;padding:6px 4px;">已读 1～41 页<br><span class="num-font">(40+41=81)</span></div>
              <div style="flex:120;background:#1A3A63;color:#FFE49E;padding:6px 4px;">剩下 161−41 = 120 页<br><span class="num-font">120 ÷ 20 = 6 天</span></div>
            </div>
          </div>
        ` : ''}

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s9HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 相邻两页之和是 81 → <strong>第 40 页和第 41 页</strong>；先算还剩 <strong>161 − 41</strong> 页，再除以 20。</div>`
              : `<button id="btn-s9-hint" type="button" style="font-size:13.5px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s9-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s9HintOpen = true;
      render();
    });

    const doCheck = () => {
      const cleaned = local.s9Val.trim();
      if (!cleaned) return;
      keypad.close();
      const ok = cleaned === '6';
      recordStepResult(9, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 太厉害了！攻克压轴挑战！',
          msg: '第 40、41 页之和 = 81，还剩 161 − 41 = 120 页，120 ÷ 20 = 6 天！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          head: '正确答案是 6 天',
          msg: '刚读完第 40、41 页（40+41=81），还剩 161 − 41 = 120 页，120 ÷ 20 = 6 天。'
        };
      }
      render();
    };

    mainEl.querySelector('#btn-s9-pad')?.addEventListener('click', () => {
      audio.tap();
      keypad.open({
        value: local.s9Val,
        allowX: false,
        anchorEl: mainEl.querySelector('#btn-s9-pad'),
        onChange: (v) => {
          local.s9Val = v;
          const b = mainEl.querySelector('#btn-s9-pad');
          if (b) {
            b.textContent = v || '点击输入答案';
            b.classList.toggle('placeholder', !v);
          }
          const chk = footerEl.querySelector('#btn-duo-check');
          if (chk) {
            chk.disabled = !v;
            chk.className = `duo-cta-btn ${v ? 'is-ready' : 'is-disabled'}`;
            chk.onclick = v ? doCheck : null;
          }
        },
        onSubmit: (v) => {
          local.s9Val = v;
          doCheck();
        }
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(val.trim()),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Dark Mount Olympus Backdrop + Frosted Card + Fireworks
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=133');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-fireworks-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('tree', 'u1l1')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第 01 课通关 · 《捐旧还绿》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《捐旧还绿》学例题 · 理知识 · 做练习 10 关全通</p>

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

    startOlympusFireworks(container.querySelector('#victory-fireworks-canvas'), 3);

    container.querySelector('#btn-v-home').addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-v-notes').addEventListener('click', openNotesModal);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  const session = createLessonSession({
    lessonId: 't01-l1',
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
