// 第二单元《认识三角形和四边形》（雅典娜几何圣殿）· 第 2 课《三角形分类》
// 三步预习架构：① 学例题（按角分 · 雷达遮挡看最大角 · 按边分与包含关系 · 超级工程稳定性）→ ② 理知识 → ③ 做练习
// 100% 对齐 2027 春北师大版四下教材及预习辅材 p.19–21，融入航天/大桥/新能源/无人机等科技与生活实景

import { audio } from '../audio.js?v=106';
import { createLessonSession } from '../lesson-session.js?v=106';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=106';

const TOTAL_STEPS = 9;

const HL_ANGLE = '<span class="kp-text-gold">锐角</span>、<span class="kp-text-gold">直角</span>、<span class="kp-text-gold">钝角</span>';
const HL_MAX = '<span class="kp-text-gold">最大角</span>';
const HL_SIDE = '<span class="kp-text-gold">等腰</span>与<span class="kp-text-gold">等边</span>';
const HL_STAB = '<span class="kp-text-gold">稳定性</span>';
const HL_ALL = '<span class="kp-text-gold">三角形分类</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：按角分类 · ${HL_ANGLE}三角形`,
  `★ 知识点 1：底层逻辑 · 为什么判断按角分要看${HL_MAX}？`,
  `★ 知识点 2：按边分类 · ${HL_SIDE}三角形及包含关系`,
  `★ 知识点 3：三角形的特性 · 超级工程为什么爱用${HL_STAB}？`,
  `★ 理知识：整理${HL_ALL}与特性心法`,
  `★ 做练习 · ★☆☆ 航天零件分拣：找出全部等腰三角形`,
  `★ 做练习 · ★★☆ 光伏工程师画图：点子图画直角三角形`,
  `★ 做练习 · ★★☆ 超级工程抗风结构选一选`,
  `★ 做练习 · ★★★ 动态几何挑战：升降点 A 看角变化`
];

const SUMMARY_CHIPS = [
  { id: 'stable', text: '稳定性' },
  { id: 'special', text: '特殊' },
  { id: 'obtuse', text: '钝角三角形' },
  { id: 'equil', text: '等边三角形' }
];
const SUMMARY_ANS = ['obtuse', 'equil', 'special', 'stable'];

const STEP0_CARDS = [
  { id: 'a1', ans: 'right', kind: 'right' },
  { id: 'a2', ans: 'obtuse', kind: 'obtuse' },
  { id: 'a3', ans: 'acute', kind: 'acute' }
];

const STEP5_PARTS = [
  { id: 'i1', num: '①', sides: ['4', '4', '6'], isIso: true, pts: '32,12 10,50 54,50', lbs: [[17, 30], [47, 30], [32, 60]] },
  { id: 'i2', num: '②', sides: ['3', '4', '5'], isIso: false, pts: '14,14 14,50 54,50', lbs: [[8, 34], [34, 60], [38, 29]] },
  { id: 'i3', num: '③', sides: ['5', '5', '5'], isIso: true, pts: '32,12 12,48 52,48', lbs: [[17, 30], [47, 30], [32, 59]] },
  { id: 'i4', num: '④', sides: ['4', '6', '8'], isIso: false, pts: '24,22 8,50 56,50', lbs: [[11, 35], [43, 33], [32, 60]] },
  { id: 'i5', num: '⑤', sides: ['7', '7', '10'], isIso: true, pts: '14,16 14,50 48,50', lbs: [[8, 34], [31, 60], [35, 30]] },
  { id: 'i6', num: '⑥', sides: ['3', '5', '7'], isIso: false, pts: '44,24 8,50 56,50', lbs: [[23, 34], [54, 38], [32, 60]] }
];

export function mountUnit2Lesson2Sanjiao(container, ctx) {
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

    // Step 0: Classify 3 triangles by largest angle
    s0Picks: {},

    // Step 1: AI radar cloud occlusion (Stage 1 obtuse -> accordion -> Stage 2 acute peek)
    s1Part1: null, // 'obtuse' | 'unsure'
    s1UnfoldPart2: false,
    s1PeekMode: 0, // 0=hidden, 1=acute, 2=right, 3=obtuse
    s1Part2: null, // 'acute' | 'unsure'

    // Step 2: Side classification (isosceles & equilateral)
    s2Q1: null, // '2' | '3'
    s2Q2: null, // 'yes' | 'no'

    // Step 3: Stability push demo
    s3Pushed: false,
    s3Ans: null, // 'stable' | 'soft'

    // Step 4: 理知识 (4 word slots)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ Pick all isosceles triangles (including equilateral!)
    s5Picks: [],

    // Step 6: ★★☆ Geoboard draw right triangle
    s6Pts: [],

    // Step 7: ★★☆ Typhoon-proof steel truss choice
    s7Pick: null, // 'A' | 'B' | 'C' | 'D'

    // Step 8: ★★★ Dynamic moving point A on rail OP (辅材 p.21 第 5 题)
    s8DemoPos: 'Q', // 'OQ' | 'Q' | 'QP'
    s8Picks: { atQ: null, atOQ: null, atQP: null }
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
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-head">
          <h3>📖 本课笔记 · 三角形分类</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 按角分（只看<span class="kp-text-gold-light">最大角</span>！）</div>
            <div>• <strong>锐角三角形</strong>：3 个角都是锐角（最大角是锐角）。</div>
            <div>• <strong>直角三角形</strong>：1 个直角 + 2 个锐角（最大角是直角）。</div>
            <div>• <strong>钝角三角形</strong>：1 个钝角 + 2 个锐角（最大角是钝角）。</div>
            <div>• 任何三角形至少有 <strong>2 个锐角</strong>，所以只露 1 个锐角无法确定种类！</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 按边分：<span class="kp-text-gold-light">等腰</span>与<span class="kp-text-gold-light">等边</span></div>
            <div>• <strong>等腰三角形</strong>：有两条边相等（相等的两条边叫腰，另一条边叫底）。</div>
            <div>• <strong>等边三角形</strong>：三条边都相等，它是<strong>特殊的等腰三角形</strong>！</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 3. 三角形的稳定性</div>
            <div>• 三条边长度确定，形状和大小唯一确定，不易变形——广泛应用于空间站桁架、大桥钢梁、光伏支架等超级工程！</div>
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
        templeId: 't02',
        lessonId: 't02-l2',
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
              <div class="duo-topbar-unit">第二单元 · 认识三角形和四边形</div>
              <div class="duo-topbar-lesson">第2课 · 三角形分类</div>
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
      case 0: renderStep0ByAngles(mainEl, footerEl); break;
      case 1: renderStep1RadarOcclusion(mainEl, footerEl); break;
      case 2: renderStep2BySides(mainEl, footerEl); break;
      case 3: renderStep3StabilityLab(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5PickIsosceles(mainEl, footerEl); break;
      case 6: renderStep6DrawRightTri(mainEl, footerEl); break;
      case 7: renderStep7TyphoonTruss(mainEl, footerEl); break;
      case 8: renderStep8MovingPointA(mainEl, footerEl); break;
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

  // Right-angle corner square helper for any 3 points (P = right-angle vertex, A & B = other vertices)
  function rightCornerPath(P, A, B, len = 11) {
    const ux = A.x - P.x;
    const uy = A.y - P.y;
    const ul = Math.hypot(ux, uy) || 1;
    const vx = B.x - P.x;
    const vy = B.y - P.y;
    const vl = Math.hypot(vx, vy) || 1;
    const p1x = P.x + (ux / ul) * len;
    const p1y = P.y + (uy / ul) * len;
    const p2x = P.x + (vx / vl) * len;
    const p2y = P.y + (vy / vl) * len;
    const midx = p1x + (vx / vl) * len;
    const midy = p1y + (vy / vl) * len;
    return `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${midx.toFixed(1)} ${midy.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
  }

  /* ========================================================================
     STEP 1 (index 0): 知识点 1 · 按角分类（航空实验室 3 块三角形机翼面板）
     ======================================================================== */
  function renderStep0ByAngles(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const nextId = (!checked && !locked)
      ? STEP0_CARDS.find((c) => !local.s0Picks[c.id])?.id
      : null;

    const triSvg = (kind) => {
      if (kind === 'right') {
        return `
          <svg viewBox="0 0 92 68" width="84" height="62" aria-label="直角三角形">
            <polygon points="16,12 16,56 76,56" fill="rgba(26,58,99,0.06)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
            <polyline points="16,45 27,45 27,56" fill="none" stroke="#C5841F" stroke-width="2.2"/>
          </svg>
        `;
      }
      if (kind === 'obtuse') {
        return `
          <svg viewBox="0 0 92 68" width="84" height="62" aria-label="钝角三角形">
            <polygon points="10,56 38,32 84,56" fill="rgba(26,58,99,0.06)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M 29 40 A 13 13 0 0 0 49 38" fill="none" stroke="#C5841F" stroke-width="2.4"/>
          </svg>
        `;
      }
      return `
        <svg viewBox="0 0 92 68" width="84" height="62" aria-label="锐角三角形">
          <polygon points="16,56 46,12 76,56" fill="rgba(26,58,99,0.06)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M 39 22 A 12 12 0 0 0 53 22" fill="none" stroke="#C5841F" stroke-width="2.2"/>
          <path d="M 23 46 A 12 12 0 0 1 28 56" fill="none" stroke="#C5841F" stroke-width="2"/>
          <path d="M 64 56 A 12 12 0 0 1 69 46" fill="none" stroke="#C5841F" stroke-width="2"/>
        </svg>
      `;
    };

    const opts = [
      { v: 'acute', t: '锐角' },
      { v: 'right', t: '直角' },
      { v: 'obtuse', t: '钝角' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">给航空实验室里的 3 块三角形机翼面板按“最大角”分类，判断它们分别是哪种三角形。</h1>

      <div class="duo-stage" style="gap:10px;">
        ${STEP0_CARDS.map((card) => {
          const pick = local.s0Picks[card.id];
          return `
            <div class="duo-seg-row ${nextId === card.id ? 'is-next-row' : ''}" style="padding:10px 11px;">
              ${triSvg(card.kind)}
              <div class="duo-seg-btns">
                ${opts.map((o) => {
                  let cls = '';
                  if (checked) {
                    if (pick === o.v) cls = o.v === card.ans ? 'correct' : 'wrong';
                  } else if (pick === o.v) cls = 'selected';
                  return `<button class="duo-seg-btn ${cls}" data-s0id="${card.id}" data-s0v="${o.v}" type="button" style="padding:0 10px;" ${locked ? 'disabled' : ''}>${o.t}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s0id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s0Picks[btn.dataset.s0id] = btn.dataset.s0v;
        local.feedback = null;
        render();
      });
    });

    const allPicked = STEP0_CARDS.every((c) => Boolean(local.s0Picks[c.id]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = STEP0_CARDS.every((c) => local.s0Picks[c.id] === c.ans);
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 一秒看最大角，分类全对！',
          msg: '最大角是直角 → 直角三角形；最大角是钝角 → 钝角三角形；3 个角都是锐角 → 锐角三角形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看标红那块机翼的金色最大角哦',
          msg: '第 1 块有直角方框（直角）；第 2 块顶角张得比直角大（钝角）；第 3 块三个角都尖尖的（锐角）。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allPicked, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 知识点 1 深化 · AI 雷达云层遮挡猜三角形（+ 手风琴展开）
     ======================================================================== */
  function renderStep1RadarOcclusion(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const p1Ok = local.s1Part1 === 'obtuse';
    const p2Ok = local.s1Part2 === 'unsure';
    const playUnfold = local.s1UnfoldPart2;
    if (local.s1UnfoldPart2) local.s1UnfoldPart2 = false;

    const btnCls = (cur, val, exp) => {
      if (cur !== val) return '';
      return val === exp ? 'correct' : 'wrong';
    };

    // Peek shapes sharing the exact same top acute corner (146,14) with rays passing (118,52) and (174,52)
    const pm = local.s1PeekMode;
    let hiddenTriSvg = '';
    let peekLabel = '点右上角按钮，看看云层下藏着什么！';
    if (pm === 1) {
      hiddenTriSvg = `<polygon points="146,14 96,86 196,86" fill="rgba(30,93,155,0.12)" stroke="#1E5D9B" stroke-width="2" stroke-dasharray="4 3"/>`;
      peekLabel = '可能 1：底下两个也是锐角 → 锐角三角形';
    } else if (pm === 2) {
      // Right angle at (112,62)? Let's use exact right angle at (98,82): vector (146-98,14-82)=(48,-68), perp=(68,48) -> wait easier:
      // Ray left slope: dx=-28, dy=38. Ray right slope: dx=28, dy=38.
      // Let left vertex be L=(118,52) + t*(-28,38) -> at t=0.4: (106.8,67.2). Make exact right angle at L: perp to (-28,38) is (38,28).
      // Intersection with right ray (146 + s*28, 14 + s*38):
      // Easier exact coordinates for right-angle vertex on left ray:
      // Top A=(146,14), Left ray through (110,62) [dx=-36, dy=48 -> unit (-0.6, 0.8), len 60].
      // Right ray through (170,62) [dx=24, dy=48 -> slope 2].
      // At L=(110,62), perp to (-3,4) is (4,3). Line L + k*(4,3) meets right ray (146+m, 14+2m):
      // 110+4k = 146+m, 62+3k = 14+2m -> m=4k-36 -> 62+3k = 14+8k-72 -> 5k=120 -> k=24 -> R=(206, 134) too big!
      // Instead pick L=(122,46) [dx=-24, dy=32, len 40], perp=(4,3): 122+4k=146+m -> m=4k-24; 46+3k=14+8k-48 -> 5k=80 -> k=16 -> R=(186, 94)!
      // Check dot((146-122,14-46), (186-122,94-46)) = 24*64 + (-32)*48 = 1536 - 1536 = 0! EXACT 90°!!
      hiddenTriSvg = `
        <polygon points="146,14 122,46 186,94" fill="rgba(30,93,155,0.12)" stroke="#1E5D9B" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="${rightCornerPath({ x: 122, y: 46 }, { x: 146, y: 14 }, { x: 186, y: 94 }, 10)}" fill="none" stroke="#C5841F" stroke-width="2.2"/>
      `;
      peekLabel = '可能 2：云下藏着 1 个直角 → 直角三角形！';
    } else if (pm === 3) {
      // Obtuse angle at L=(116,54) [on ray (-3,4)]: bottom-right R=(166,54) -> wait R on right ray (146+m,14+2m) at m=28 -> R=(174,70), L=(116,54)? Wait at L=(116,54), vector to A=(30,-40), to R=(58,16), dot=1740-640>0 acute;
      // Make L=(116,54), R=(162,46) [m=16, 14+32=46] -> above cloud? Put L=(104,70) [dx=-42,dy=56], R=(176,74) -> at R=(176,74) vector to A=(-30,-60), to L=(-72,-4) dot>0;
      // Put obtuse angle at R=(166,54)? Above cloud! Put obtuse at L=(110,62) with R=(182,86) [m=36, 14+72=86]:
      // Wait dot((36,-48), (72,24)) = 2592 - 1152 > 0 (acute). We want dot < 0 (obtuse at L), so R must have larger y (below perp)!
      // Perp from L=(122,46) hit right ray at (186,94); so at m=24 -> R=(170,62) is above; at m=42 -> R=(188,98) and L=(128,38) -> at L=(128,38) dot((18,-24),(60,60))=1080-1440<0 (obtuse!).
      // Better: put L=(116,54) and R=(174,70) -> check angle at R=(174,70): A-R=(-28,-56), L-R=(-58,-16) acute.
      // Put L=(100,75) [t=1.9], R=(170,62): angle at R=(170,62): A-R=(-24,-48), L-R=(-70,13) -> dot = 1680 - 624 > 0.
      // Put L=(92,86) [dx=-54,dy=72] and R=(166,54) [dx=20,dy=40]: angle at R: A-R=(-20,-40), L-R=(-74,32) -> dot = 1480 - 1280 > 0.
      // Put L=(92,86) and R=(160,42): A-R=(-14,-28), L-R=(-68,44) -> dot = 952 - 1232 = -280 < 0! OBTUSE AT R!
      // Wait R=(160,42) is right on cloud edge (y=42). Let's make cloud start at y=50, so L=(116,54), R=(166,54) no;
      // Wait: if top ray goes down-left (-24,32) and down-right (+20,40), then for L=(92,86) and R=(168,58) [m=22, 14+44=58]:
      // A-R=(-22,-44), L-R=(-76,28) -> dot = 1672 - 1232 > 0. Need steeper right or lower L!
      // Just set L=(86,94) and R=(166,54): A-R=(-20,-40), L-R=(-80,40) -> dot = 1600 - 1600 = 0; so L=(80,102) gives dot = 1600 - 1920 < 0 (clearly obtuse at R=(166,54), below cloud y=50!).
      hiddenTriSvg = `
        <polygon points="146,14 80,102 166,54" fill="rgba(199,86,69,0.12)" stroke="#C75645" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="166" cy="54" r="6" fill="rgba(199,86,69,0.22)" stroke="#C75645" stroke-width="1.6"/>
      `;
      peekLabel = '可能 3：云下藏着 1 个钝角 → 钝角三角形！';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">科技馆的 AI 雷达扫描被云层挡住大半的三角形太阳能板，只露出顶上 1 个角，请判断能不能确定种类！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-tree-card" style="align-items:center;">
          <div style="font-size:12px;font-weight:800;color:#8A7A62;">第 1 块：云层上方露出 1 个钝角</div>
          <svg viewBox="0 0 292 92" width="260" height="82" aria-label="露出钝角的遮挡三角形">
            <polygon points="146,16 58,64 234,64" fill="rgba(26,58,99,0.08)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M 131 24 A 18 18 0 0 0 161 24" fill="none" stroke="#C5841F" stroke-width="2.6"/>
            <rect x="34" y="46" width="224" height="40" rx="14" fill="#E9EFF6" stroke="#B7C8DC" stroke-width="1.4"/>
            <text x="146" y="71" text-anchor="middle" font-size="12" font-weight="700" fill="#526B88">云层遮挡区域</text>
          </svg>
        </div>

        <div class="duo-seg-row ${!p1Ok && !locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 1 块只露出 1 个钝角，能确定是什么三角形吗？</span>
          <div class="duo-trial-btns cols-3" style="grid-template-columns:1fr 1fr;">
            <button class="duo-seg-btn ${btnCls(local.s1Part1, 'obtuse', 'obtuse')}" data-s1p1="obtuse" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>一定是钝角三角形</button>
            <button class="duo-seg-btn ${btnCls(local.s1Part1, 'unsure', 'obtuse')}" data-s1p1="unsure" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>无法确定</button>
          </div>
        </div>

        ${p1Ok ? `
          <div class="duo-accordion-reveal ${playUnfold ? 'is-unfolding' : ''}">
            <div class="duo-accordion-inner">
              <div class="duo-tree-card" style="align-items:center;">
                <div class="duo-board-head">
                  <span style="font-size:12px;font-weight:800;color:#8A7A62;">第 2 块：只露出 1 个锐角</span>
                  <button class="duo-board-reset" id="btn-s1-peek" type="button">${pm === 0 ? '掀开云层看看' : '切换下一种可能'}</button>
                </div>
                <svg viewBox="0 0 292 108" width="266" height="98" aria-label="露出锐角的遮挡三角形">
                  ${hiddenTriSvg}
                  <polyline points="116,54 146,14 166,54" fill="rgba(26,58,99,0.08)" stroke="#1A3A63" stroke-width="2.4" stroke-linejoin="round"/>
                  <path d="M 137 26 A 14 14 0 0 0 153 27" fill="none" stroke="#C5841F" stroke-width="2.4"/>
                  <rect x="34" y="48" width="224" height="54" rx="14" fill="${pm === 0 ? '#E9EFF6' : 'rgba(233,239,246,0.34)'}" stroke="#B7C8DC" stroke-width="1.4" ${pm > 0 ? 'stroke-dasharray="4 3"' : ''}/>
                  ${pm === 0 ? `<text x="146" y="79" text-anchor="middle" font-size="12" font-weight="700" fill="#526B88">云层遮挡区域</text>` : ''}
                </svg>
                <div class="duo-vdiv-note" style="color:#1B4E84;font-weight:700;">${peekLabel}</div>
              </div>

              <div class="duo-seg-row ${!p2Ok && !locked ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 2 块只露出 1 个锐角，能确定是什么三角形吗？</span>
                <div class="duo-trial-btns cols-3" style="grid-template-columns:1fr 1fr;">
                  <button class="duo-seg-btn ${btnCls(local.s1Part2, 'acute', 'unsure')}" data-s1p2="acute" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>一定是锐角三角形</button>
                  <button class="duo-seg-btn ${btnCls(local.s1Part2, 'unsure', 'unsure')}" data-s1p2="unsure" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>3 种都有可能，无法确定</button>
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1p1]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s1p1;
        const wasOk = local.s1Part1 === 'obtuse';
        local.s1Part1 = val;
        local.feedback = null;
        if (val === 'obtuse') {
          if (!wasOk) local.s1UnfoldPart2 = true;
          audio.tap();
        } else {
          audio.gentleWrong();
        }
        render();
      });
    });

    mainEl.querySelector('#btn-s1-peek')?.addEventListener('click', () => {
      audio.tap();
      local.s1PeekMode = (local.s1PeekMode % 3) + 1;
      render();
    });

    mainEl.querySelectorAll('[data-s1p2]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const val = btn.dataset.s1p2;
        local.s1Part2 = val;
        local.feedback = null;
        if (val === 'unsure') audio.tap();
        else audio.gentleWrong();
        render();
      });
    });

    const ready = p1Ok && Boolean(local.s1Part2);
    const doCheck = () => {
      if (!ready) return;
      const ok = p1Ok && p2Ok;
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 彻底悟透“看最大角”的底层逻辑啦！',
          msg: '露出 1 个钝角（或直角）它就是最大角，立刻确定！但任意三角形都有至少 2 个锐角，只看到 1 个锐角完全无法确定！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '点一下“掀开云层看看”亲眼验证一下吧！',
          msg: '直角三角形和钝角三角形里也都藏着 2 个锐角，所以只露 1 个锐角，3 种三角形都有可能！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 知识点 2 · 按边分类：等腰三角形 & 等边三角形（辅材 p.20）
     ======================================================================== */
  function renderStep2BySides(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const nextQ = (!checked && !locked) ? (!local.s2Q1 ? 'q1' : (!local.s2Q2 ? 'q2' : null)) : null;

    const bCls = (cur, val, exp) => {
      if (checked) {
        if (cur === val) return val === exp ? 'correct' : 'wrong';
      } else if (cur === val) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">观察屋顶人字梁和新能源汽车随车三角警示牌的边长，回答下面两个问题。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-tree-card">
          <div class="duo-tree-branches">
            <div class="duo-tree-node">
              <span class="duo-tree-tag">屋顶人字梁 · 等腰</span>
              <svg viewBox="0 0 120 88" width="112" height="82" aria-label="等腰三角形">
                <polygon points="60,12 18,70 102,70" fill="rgba(26,58,99,0.06)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
                <line x1="35" y1="39" x2="43" y2="45" stroke="#C5841F" stroke-width="2.2"/>
                <line x1="85" y1="39" x2="77" y2="45" stroke="#C5841F" stroke-width="2.2"/>
                <text x="26" y="38" font-size="11" font-weight="800" fill="#9A6412">腰 5m</text>
                <text x="76" y="38" font-size="11" font-weight="800" fill="#9A6412">腰 5m</text>
                <text x="60" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#465872">底 6m</text>
              </svg>
            </div>
            <div class="duo-tree-node">
              <span class="duo-tree-tag">汽车警示牌 · 等边</span>
              <svg viewBox="0 0 120 88" width="112" height="82" aria-label="等边三角形">
                <polygon points="60,12 22,70 98,70" fill="rgba(197,132,31,0.08)" stroke="#1A3A63" stroke-width="2.2" stroke-linejoin="round"/>
                <line x1="38" y1="39" x2="46" y2="44" stroke="#C5841F" stroke-width="2.2"/>
                <line x1="82" y1="39" x2="74" y2="44" stroke="#C5841F" stroke-width="2.2"/>
                <line x1="60" y1="65" x2="60" y2="75" stroke="#C5841F" stroke-width="2.2"/>
                <text x="16" y="42" font-size="10.5" font-weight="800" fill="#9A6412">43cm</text>
                <text x="82" y="42" font-size="10.5" font-weight="800" fill="#9A6412">43cm</text>
                <text x="60" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9A6412">43cm</text>
              </svg>
            </div>
          </div>
        </div>

        <div class="duo-seg-row ${nextQ === 'q1' ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">等腰三角形至少有几条边相等？</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${bCls(local.s2Q1, '2', '2')}" data-s2q1="2" type="button" ${locked ? 'disabled' : ''}>2 条</button>
            <button class="duo-seg-btn ${bCls(local.s2Q1, '3', '2')}" data-s2q1="3" type="button" ${locked ? 'disabled' : ''}>3 条</button>
          </div>
        </div>

        <div class="duo-seg-row ${nextQ === 'q2' ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">等边三角形（3 条边相等）属于等腰三角形吗？</span>
          <div class="duo-trial-btns cols-3" style="grid-template-columns:1.35fr 0.65fr;">
            <button class="duo-seg-btn ${bCls(local.s2Q2, 'yes', 'yes')}" data-s2q2="yes" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>属于，它是特殊的等腰三角形</button>
            <button class="duo-seg-btn ${bCls(local.s2Q2, 'no', 'yes')}" data-s2q2="no" type="button" style="height:36px;" ${locked ? 'disabled' : ''}>不属于</button>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s2q1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s2Q1 = b.dataset.s2q1;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s2q2]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s2Q2 = b.dataset.s2q2;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s2Q1 && local.s2Q2);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s2Q1 === '2' && local.s2Q2 === 'yes';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 包含关系抓得超准！',
          msg: '两条边相等就是等腰三角形；等边三角形 3 条边都相等，当然满足“两条边相等”，所以它是特殊的等腰三角形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想想“等边”和“等腰”的包含关系哦',
          msg: '等腰三角形只需要有 2 条边相等；等边三角形 3 条边都相等，所以它属于特殊的等腰三角形！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 4 (index 3): 知识点 3 · 稳定性交互实验（空间站桁架 & 花江峡谷大桥）
     ======================================================================== */
  function renderStep3StabilityLab(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const pushed = local.s3Pushed;

    const bCls = (val) => {
      if (checked) {
        if (local.s3Ans === val) return val === 'stable' ? 'correct' : 'wrong';
      } else if (local.s3Ans === val) return 'selected';
      return '';
    };

    // Quadrilateral deforms sharply when pushed; triangle remains rock-solid
    const qPts = pushed ? '52,36 116,36 92,82 28,82' : '28,22 92,22 92,82 28,82';
    const qTopL = pushed ? [52, 36] : [28, 22];
    const qTopR = pushed ? [116, 36] : [92, 22];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">点一下“侧面推一推”测试两种框架，看看为什么中国空间站太阳翼桁架和世界第一高桥（花江峡谷大桥）钢梁全爱用三角形！</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-board-card ${!pushed && !locked ? 'is-next-row' : ''}">
          <div class="duo-stab-grid">
            <div class="duo-stab-box">
              <svg viewBox="0 0 132 96" width="124" height="90" aria-label="四边形框架推力测试">
                ${pushed ? `<path d="M 8 36 H 42 M 36 31 L 43 36 L 36 41" fill="none" stroke="#C75645" stroke-width="2.2" stroke-linecap="round"/>` : ''}
                <polygon points="${qPts}" fill="${pushed ? 'rgba(199,86,69,0.10)' : 'rgba(26,58,99,0.06)'}" stroke="${pushed ? '#B43F30' : '#1A3A63'}" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="${qTopL[0]}" cy="${qTopL[1]}" r="4" fill="#C5841F"/>
                <circle cx="${qTopR[0]}" cy="${qTopR[1]}" r="4" fill="#C5841F"/>
                <circle cx="92" cy="82" r="4" fill="#C5841F"/>
                <circle cx="28" cy="82" r="4" fill="#C5841F"/>
              </svg>
              <span class="duo-stab-tag ${pushed ? 'is-bad' : 'is-idle'}">${pushed ? '一推就歪（易变形）' : '四边形框架'}</span>
            </div>

            <div class="duo-stab-box">
              <svg viewBox="0 0 132 96" width="124" height="90" aria-label="三角形框架推力测试">
                ${pushed ? `<path d="M 10 22 H 52 M 46 17 L 53 22 L 46 27" fill="none" stroke="#C5841F" stroke-width="2.2" stroke-linecap="round"/>` : ''}
                <polygon points="66,20 26,82 106,82" fill="${pushed ? 'rgba(42,125,86,0.12)' : 'rgba(26,58,99,0.06)'}" stroke="${pushed ? '#1F6F4A' : '#1A3A63'}" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="66" cy="20" r="4" fill="#C5841F"/>
                <circle cx="26" cy="82" r="4" fill="#C5841F"/>
                <circle cx="106" cy="82" r="4" fill="#C5841F"/>
              </svg>
              <span class="duo-stab-tag ${pushed ? 'is-good' : 'is-idle'}">${pushed ? '纹丝不动（超牢固）' : '三角形框架'}</span>
            </div>
          </div>

          <button class="duo-cta-btn is-ready" id="btn-s3-push" type="button" style="height:40px;font-size:14.5px;max-width:220px;" ${locked ? 'disabled' : ''}>
            ${pushed ? '↺ 恢复原状' : '👉 侧面推一推试试'}
          </button>
        </div>

        <div class="duo-seg-row ${pushed && !local.s3Ans && !locked ? 'is-next-row' : ''}">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">实验说明三角形具有：</span>
          <div class="duo-seg-btns">
            <button class="duo-seg-btn ${bCls('stable')}" data-s3a="stable" type="button" ${locked ? 'disabled' : ''}>稳定性</button>
            <button class="duo-seg-btn ${bCls('soft')}" data-s3a="soft" type="button" ${locked ? 'disabled' : ''}>易变形性</button>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelector('#btn-s3-push')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s3Pushed = !local.s3Pushed;
      render();
    });

    mainEl.querySelectorAll('[data-s3a]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s3Ans = b.dataset.s3a;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s3Ans);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s3Ans === 'stable';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 发现超级工程背后的几何秘密！',
          msg: '三根杆子的长度一定，三角形形状就唯一锁定、推不歪——这就是空间站桁架和跨海/峡谷大桥都用三角形的原因！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '点一下“侧面推一推”对比一下两个框架吧！',
          msg: '四边形一推就歪，三角形推不动，说明三角形具有「稳定性」！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): 第二步 · 理知识（三角形分类与特性心法）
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
      <h1 class="duo-prompt-stem">把三角形按角分、按边分和稳定性规律补充完整</h1>

      <div class="duo-stage" style="gap:16px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>按角分（看最大角），分为锐角三角形、直角三角形和${renderSlot(0)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>两条边相等的是等腰三角形；三条边都相等的是${renderSlot(1)}，它是${renderSlot(2)}的等腰三角形。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>三条边长度确定，三角形形状和大小就唯一确定，这叫三角形的${renderSlot(3)}。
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
          head: '✦ 三角形分类知识整理完成！',
          msg: '按角看最大角，按边分等腰与等边（等边是特殊等腰），三边定形超稳定！进入科技实战练习！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '顺序是：钝角三角形 → 等边三角形 → 特殊 → 稳定性。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 卫星展开机构零件分拣（辅材 p.21 第 2 题）
     ======================================================================== */
  function renderStep5PickIsosceles(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">卫星展开机构有 6 块三角形钛合金支架（单位：cm），请点选出全部“等腰三角形”！（小心别漏掉特殊成员哦）</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-geo-grid">
          ${STEP5_PARTS.map((p) => {
            const picked = local.s5Picks.includes(p.id);
            let cls = '';
            if (checked) {
              if (picked && p.isIso) cls = 'correct';
              else if (picked && !p.isIso) cls = 'wrong';
            } else if (picked) {
              cls = 'selected';
            }
            return `
              <button class="duo-geo-card ${cls}" data-s5="${p.id}" type="button" ${locked ? 'disabled' : ''}>
                <span class="duo-geo-num">${p.num}</span>
                <svg viewBox="0 0 64 64" width="66" height="66" aria-hidden="true">
                  <polygon points="${p.pts}" fill="rgba(26,58,99,0.06)" stroke="#1A3A63" stroke-width="2" stroke-linejoin="round"/>
                  <text x="${p.lbs[0][0]}" y="${p.lbs[0][1]}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#8D5B14">${p.sides[0]}</text>
                  <text x="${p.lbs[1][0]}" y="${p.lbs[1][1]}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#8D5B14">${p.sides[1]}</text>
                  <text x="${p.lbs[2][0]}" y="${p.lbs[2][1]}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#8D5B14">${p.sides[2]}</text>
                </svg>
              </button>
            `;
          }).join('')}
        </div>

        <div class="duo-geo-status">
          <span>提示：至少有 2 条边相等就是等腰三角形</span>
          <span class="num-font">已选 ${local.s5Picks.length} 块</span>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s5]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const id = btn.dataset.s5;
        const idx = local.s5Picks.indexOf(id);
        if (idx >= 0) local.s5Picks.splice(idx, 1);
        else local.s5Picks.push(id);
        local.feedback = null;
        render();
      });
    });

    const hasPick = local.s5Picks.length > 0;
    const doCheck = () => {
      if (!hasPick) return;
      const expected = STEP5_PARTS.filter((p) => p.isIso).map((p) => p.id).sort().join(',');
      const got = [...local.s5Picks].sort().join(',');
      const ok = got === expected;
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 分拣满分！连特殊的等边支架也没漏掉！',
          msg: '①(4,4,6)、⑤(7,7,10) 有两条边相等；③(5,5,5) 是等边三角形，也是特殊的等腰三角形！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '检查有没有漏选 ③（5, 5, 5）哦！',
          msg: '等边三角形也是特殊的等腰三角形！全部等腰支架是 ①、③、⑤（共 3 块）。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: hasPick, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★★☆ 光伏工程师点子图画“直角三角形”（辅材 p.21 第 3 题）
     ======================================================================== */
  function renderStep6DrawRightTri(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const pts = local.s6Pts;
    const cols = 7;
    const rows = 5;
    const padX = 28;
    const padY = 22;
    const stepX = 44;
    const stepY = 36;
    const W = padX * 2 + (cols - 1) * stepX;
    const H = padY * 2 + (rows - 1) * stepY;

    const ptXY = (p) => ({ x: padX + p.c * stepX, y: padY + p.r * stepY });
    const coords = pts.map(ptXY);

    let triKind = null; // null | 'collinear' | 'right' | 'acute' | 'obtuse'
    let rightVertexIdx = -1;
    if (pts.length === 3) {
      const area2 = Math.abs(
        (pts[1].c - pts[0].c) * (pts[2].r - pts[0].r) -
        (pts[2].c - pts[0].c) * (pts[1].r - pts[0].r)
      );
      if (area2 === 0) {
        triKind = 'collinear';
      } else {
        // Use true geometric grid unit (c, r) for right-angle detection so horizontal/vertical AND tilted 90° work!
        const dots = [0, 1, 2].map((i) => {
          const j = (i + 1) % 3;
          const k = (i + 2) % 3;
          return (pts[j].c - pts[i].c) * (pts[k].c - pts[i].c) + (pts[j].r - pts[i].r) * (pts[k].r - pts[i].r);
        });
        rightVertexIdx = dots.findIndex((d) => d === 0);
        if (rightVertexIdx >= 0) triKind = 'right';
        else if (dots.some((d) => d < 0)) triKind = 'obtuse';
        else triKind = 'acute';
      }
    }

    let overlaySvg = '';
    if (coords.length === 2) {
      overlaySvg = `<line x1="${coords[0].x}" y1="${coords[0].y}" x2="${coords[1].x}" y2="${coords[1].y}" stroke="#1E5D9B" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (coords.length === 3) {
      const poly = coords.map((p) => `${p.x},${p.y}`).join(' ');
      if (triKind === 'collinear') {
        overlaySvg = `<polyline points="${poly}" fill="none" stroke="#C75645" stroke-width="3" stroke-linecap="round"/>`;
      } else if (triKind === 'right') {
        const P = coords[rightVertexIdx];
        const A = coords[(rightVertexIdx + 1) % 3];
        const B = coords[(rightVertexIdx + 2) % 3];
        overlaySvg = `
          <polygon points="${poly}" fill="rgba(42,125,86,0.14)" stroke="#1F6F4A" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="${rightCornerPath(P, A, B, 12)}" fill="none" stroke="#C5841F" stroke-width="2.4"/>
        `;
      } else {
        overlaySvg = `<polygon points="${poly}" fill="rgba(30,93,155,0.12)" stroke="#1A3A63" stroke-width="2.4" stroke-linejoin="round"/>`;
      }
    }

    let dotsSvg = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * stepX;
        const y = padY + r * stepY;
        const picked = pts.some((p) => p.c === c && p.r === r);
        const dotColor = picked ? (triKind === 'right' ? '#1F6F4A' : (triKind === 'collinear' ? '#C75645' : '#C5841F')) : '#96A6BA';
        dotsSvg += `
          <g class="duo-svg-hit" data-dot6="${c},${r}">
            <circle cx="${x}" cy="${y}" r="16" fill="transparent"/>
            ${picked ? `<circle cx="${x}" cy="${y}" r="10.5" fill="rgba(197,132,31,0.20)"/>` : ''}
            <circle cx="${x}" cy="${y}" r="${picked ? 6 : 3.2}" fill="${dotColor}"/>
          </g>
        `;
      }
    }

    let noteText = `点选 3 个格点画出直角三角形（已选 ${pts.length}/3 个点）`;
    let noteColor = '#364760';
    if (triKind === 'collinear') {
      noteText = '3 个点在一条直线上啦，点掉 1 个点重选吧';
      noteColor = '#B43F30';
    } else if (triKind === 'right') {
      noteText = '✦ 太棒了！正好形成一个 90° 直角三角形（已亮起金色直角标）！';
      noteColor = '#1F6F4A';
    } else if (triKind === 'acute') {
      noteText = '你画出了一个锐角三角形！试着让两条边分别沿横线和竖线垂直哦';
      noteColor = '#9A6412';
    } else if (triKind === 'obtuse') {
      noteText = '你画出了一个钝角三角形！把钝角收窄到刚好 90° 直角试试';
      noteColor = '#9A6412';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">帮光伏电站工程师在点子图上点选 3 个点，画出一个“直角三角形”支架！</h1>

      <div class="duo-stage">
        <div class="duo-board-card ${triKind !== 'right' && !locked ? 'is-next-row' : ''}">
          <div class="duo-board-head">
            <span style="font-size:13px;font-weight:800;color:#162842;">目标：1 个直角（90°）+ 2 个锐角</span>
            <button class="duo-board-reset" id="btn-s6-clear" type="button" ${locked ? 'disabled' : ''}>清空重画</button>
          </div>
          <svg class="duo-svg-board" viewBox="0 0 ${W} ${H}" aria-label="直角三角形点子图">
            <rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="12" fill="#FAF6EE" stroke="#E5D9C2" stroke-width="1.2"/>
            ${overlaySvg}
            ${dotsSvg}
          </svg>
          <div class="duo-vdiv-note" style="color:${noteColor};font-weight:700;">${noteText}</div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-dot6]').forEach((g) => {
      g.addEventListener('click', () => {
        if (locked) return;
        const [c, r] = g.dataset.dot6.split(',').map(Number);
        const idx = local.s6Pts.findIndex((p) => p.c === c && p.r === r);
        if (idx >= 0) {
          audio.tap();
          local.s6Pts.splice(idx, 1);
        } else if (local.s6Pts.length < 3) {
          audio.tap();
          local.s6Pts.push({ c, r });
        }
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-s6-clear')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s6Pts = [];
      local.feedback = null;
      render();
    });

    const ready = pts.length === 3;
    const doCheck = () => {
      if (!ready) return;
      const ok = triKind === 'right';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 光伏支架图纸一次验收通过！',
          msg: '画直角三角形最稳的巧招：先找一条横线和一条竖线交汇的顶点（互相垂直成 90°），再连第三条斜边！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '还差一个 90° 直角哦！',
          msg: '小技巧：先在同一行点 2 个点（横边），再在其中 1 个点的正上方或正下方点第 3 个点（竖边），就必成直角！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · ★★☆ 超级工程抗风结构 4 选 1（辅材 p.21 第 4(1) 题）
     ======================================================================== */
  function renderStep7TyphoonTruss(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const trussCards = [
      {
        id: 'A',
        label: 'A. 正方形网格',
        svg: `
          <svg viewBox="0 0 110 66" width="106" height="64">
            <g stroke="#1A3A63" stroke-width="2">
              <line x1="12" y1="16" x2="98" y2="16"/><line x1="12" y1="33" x2="98" y2="33"/><line x1="12" y1="50" x2="98" y2="50"/>
              <line x1="22" y1="8" x2="22" y2="58"/><line x1="44" y1="8" x2="44" y2="58"/><line x1="66" y1="8" x2="66" y2="58"/><line x1="88" y1="8" x2="88" y2="58"/>
            </g>
          </svg>`
      },
      {
        id: 'B',
        label: 'B. 平行四边形网格',
        svg: `
          <svg viewBox="0 0 110 66" width="106" height="64">
            <g stroke="#1A3A63" stroke-width="2">
              <line x1="16" y1="16" x2="100" y2="16"/><line x1="12" y1="33" x2="96" y2="33"/><line x1="8" y1="50" x2="92" y2="50"/>
              <line x1="28" y1="8" x2="14" y2="58"/><line x1="50" y1="8" x2="36" y2="58"/><line x1="72" y1="8" x2="58" y2="58"/><line x1="94" y1="8" x2="80" y2="58"/>
            </g>
          </svg>`
      },
      {
        id: 'C',
        label: 'C. 三角形交叉桁架',
        svg: `
          <svg viewBox="0 0 110 66" width="106" height="64">
            <g stroke="#1A3A63" stroke-width="1.9">
              <line x1="10" y1="14" x2="100" y2="14"/><line x1="10" y1="33" x2="100" y2="33"/><line x1="10" y1="52" x2="100" y2="52"/>
              <polyline points="16,52 32,14 48,52 64,14 80,52 94,14" fill="none" stroke="#C5841F" stroke-width="2"/>
              <polyline points="16,14 32,52 48,14 64,52 80,14 94,52" fill="none" stroke="#1A3A63" stroke-width="1.9"/>
            </g>
          </svg>`
      },
      {
        id: 'D',
        label: 'D. 开口折线支架',
        svg: `
          <svg viewBox="0 0 110 66" width="106" height="64">
            <polyline points="12,52 24,14 36,52 48,14 60,52 72,14 84,52 96,14" fill="none" stroke="#1A3A63" stroke-width="2.1" stroke-linejoin="round"/>
          </svg>`
      }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">工程师要给海边台风区的光伏电站和大桥设计抗风护栏，下面 4 种钢架方案中，哪一种利用了三角形稳定性、最牢固不易变形？</h1>

      <div class="duo-geo-grid cols-2">
        ${trussCards.map((c) => {
          const picked = local.s7Pick === c.id;
          let cls = '';
          if (checked) {
            if (picked) cls = c.id === 'C' ? 'correct' : 'wrong';
          } else if (picked) cls = 'selected';
          return `
            <button class="duo-geo-card ${cls}" data-s7c="${c.id}" type="button" style="padding:12px 8px 10px;gap:6px;" ${locked ? 'disabled' : ''}>
              ${c.svg}
              <span class="duo-geo-label">${c.label}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s7c]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s7Pick = btn.dataset.s7c;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(local.s7Pick);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s7Pick === 'C';
      recordStepResult(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 抗台风满分方案！就是 C！',
          msg: 'A 和 B 都是易变形的四边形网格，D 上下没封口围不成三角形；只有 C 围出密密麻麻的封闭三角形桁架，稳如泰山！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '仔细看看哪个方案真正围出了封闭的“三角形”哦',
          msg: 'D 虽然像锯齿，但上下没有横杆封口，不算封闭三角形；只有 C 围出了稳固的三角形桁架！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 9 (index 8): 第三步 · ★★★ 动态几何挑战（辅材 p.21 第 5 题 · 无人机升降塔）
     ======================================================================== */
  function renderStep8MovingPointA(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s8Picks;

    // Exact right triangle at Q=(110, 65.65) with B=(74, 128), C=(218, 128), O=(110, 128)
    const B = { x: 74, y: 128 };
    const C = { x: 218, y: 128 };
    const AMap = {
      OQ: { x: 110, y: 98, label: '点 A 在 O、Q 之间（低位：顶角张开 ＞90°）' },
      Q: { x: 110, y: 65.65, label: '点 A 在点 Q（正好 90° 直角！）' },
      QP: { x: 110, y: 24, label: '点 A 在 Q、P 之间（高位：顶角收尖 ＜90°）' }
    };
    const curA = AMap[local.s8DemoPos] || AMap.Q;

    const angleMark = local.s8DemoPos === 'Q'
      ? `<path d="${rightCornerPath(curA, B, C, 12)}" fill="none" stroke="#C5841F" stroke-width="2.4"/>`
      : (local.s8DemoPos === 'OQ'
        ? `<path d="M 97 109 A 17 17 0 0 0 126 103" fill="none" stroke="#C75645" stroke-width="2.6"/>`
        : `<path d="M 104 42 A 18 18 0 0 0 123 37" fill="none" stroke="#1F6F4A" stroke-width="2.4"/>`);

    const rows = [
      { key: 'atQ', label: '(1) 当点 A 移到点 Q 时，△ABC 是：', ans: 'right' },
      { key: 'atOQ', label: '(2) 当点 A 在 O、Q 之间时，△ABC 是：', ans: 'obtuse' },
      { key: 'atQP', label: '(3) 当点 A 在 Q、P 之间时，△ABC 是：', ans: 'acute' }
    ];
    const nextRowKey = (!checked && !locked) ? rows.find((r) => !p[r.key])?.key : null;

    const opts = [
      { v: 'acute', t: '锐角' },
      { v: 'right', t: '直角' },
      { v: 'obtuse', t: '钝角' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">无人机信号基站的地面锚点 B、C 固定，主塔顶点 A 沿竖直轨道 OP 上下升降（在点 Q 处 ∠BAC 正好是 90° 直角）。点一点轨道演示观察，判断 3 个位置分别是什么三角形！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-tree-card" style="align-items:center;gap:7px;">
          <div class="duo-pv-tabs">
            <button class="duo-pv-tab ${local.s8DemoPos === 'OQ' ? 'active' : ''}" data-s8m="OQ" type="button" style="font-size:12.5px;">演示 O–Q 间</button>
            <button class="duo-pv-tab ${local.s8DemoPos === 'Q' ? 'active' : ''}" data-s8m="Q" type="button" style="font-size:12.5px;">演示在点 Q</button>
            <button class="duo-pv-tab ${local.s8DemoPos === 'QP' ? 'active' : ''}" data-s8m="QP" type="button" style="font-size:12.5px;">演示 Q–P 间</button>
          </div>

          <svg viewBox="0 0 280 146" width="268" height="140" aria-label="动态升降点 A 观察三角形变化">
            <!-- Vertical rail OP & base BC -->
            <line x1="110" y1="12" x2="110" y2="128" stroke="#8FA3BA" stroke-width="1.8" stroke-dasharray="4 3"/>
            <polygon points="${curA.x},${curA.y} ${B.x},${B.y} ${C.x},${C.y}" fill="rgba(30,93,155,0.12)" stroke="#1A3A63" stroke-width="2.3" stroke-linejoin="round"/>
            ${angleMark}
            <!-- Rail markers P, Q, O -->
            <circle cx="110" cy="14" r="3" fill="#5D728C"/><text x="118" y="18" font-size="12" font-weight="800" fill="#5D728C">P</text>
            <circle cx="110" cy="65.65" r="3.5" fill="#C5841F"/><text x="95" y="64" font-size="12" font-weight="800" fill="#9A6412">Q</text>
            <circle cx="110" cy="128" r="3" fill="#5D728C"/><text x="113" y="142" font-size="12" font-weight="800" fill="#5D728C">O</text>
            <!-- Active moving point A -->
            <circle cx="${curA.x}" cy="${curA.y}" r="9" fill="rgba(197,132,31,0.24)"/>
            <circle cx="${curA.x}" cy="${curA.y}" r="5" fill="#C5841F" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="${curA.x + 12}" y="${curA.y + 4}" font-size="13" font-weight="800" fill="#1A3A63">A</text>
            <!-- Base anchors B & C -->
            <circle cx="${B.x}" cy="${B.y}" r="4" fill="#1A3A63"/><text x="58" y="134" font-size="13" font-weight="800" fill="#1A3A63">B</text>
            <circle cx="${C.x}" cy="${C.y}" r="4" fill="#1A3A63"/><text x="225" y="134" font-size="13" font-weight="800" fill="#1A3A63">C</text>
          </svg>
          <div class="duo-vdiv-note" style="color:#1B4E84;font-weight:700;">${curA.label}</div>
        </div>

        ${rows.map((r) => `
          <div class="duo-seg-row ${nextRowKey === r.key ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:7px;">
            <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">${r.label}</span>
            <div class="duo-trial-btns cols-3">
              ${opts.map((o) => {
                let cls = '';
                if (checked) {
                  if (p[r.key] === o.v) cls = o.v === r.ans ? 'correct' : 'wrong';
                } else if (p[r.key] === o.v) cls = 'selected';
                return `<button class="duo-seg-btn ${cls}" data-s8k="${r.key}" data-s8v="${o.v}" type="button" style="height:35px;" ${locked ? 'disabled' : ''}>${o.t}三角形</button>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s8m]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s8DemoPos = b.dataset.s8m;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s8k]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s8Picks[b.dataset.s8k] = b.dataset.s8v;
        local.feedback = null;
        render();
      });
    });

    const allPicked = rows.every((r) => Boolean(p[r.key]));
    const doCheck = () => {
      if (!allPicked) return;
      const ok = rows.every((r) => p[r.key] === r.ans);
      recordStepResult(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '🦉 震撼！动态空间思维全对！',
          msg: '底边不变时：在点 Q 刚好 90°（直角）；往下压矮，顶角撑大成钝角（钝角三角形）；往上拉高，顶角收尖成锐角（锐角三角形）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再点上面三个演示按钮看看顶角 A 的张合变化哦',
          msg: '点 Q 是临界直角：往下压矮顶角张开＞90°（钝角），往上拉高顶角变尖＜90°（锐角）！'
        };
      }
      render();
    };

    renderFooter(footerEl, {
      ready: allPicked,
      onCheck: doCheck,
      skipLabel: '跳过压轴题，直接结算',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Opulent Triangle Medallion + Colorful Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('triangle', 'u2l2')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第二单元第 02 课通关 · 《三角形分类》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《三角形分类》学例题 · 理知识 · 做练习 9 关全通！</p>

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
    lessonId: 't02-l2',
    templeId: 't02',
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
