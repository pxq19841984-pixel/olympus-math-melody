// Unit 3 Lesson 4: 换数游戏（第三单元 · 等量代换）
// 11-step interactive edition (4 学例题 + 4 理知识动画归纳 + 3 做练习):
// 0: ① 学例题 1/4 — 手工材料重新分配（和不变：368 + 127 = [338] + 157）
// 1: ① 学例题 2/4 — 减法换数游戏（差不变：368 − 127 = [348] − 107）
// 2: ① 学例题 3/4 — 印刷店的排版方案（积不变：36 × 12 = [144] × 3 + 答对后自动播放 1张12券 -> 4张同比例3券 动画）
// 3: ① 学例题 4/4 — 文具店里的价格（商不变：36 ÷ 12 = [9] ÷ 3）
// 4: ② 理知识 1/4 — 和不变（8+4=12 -> 10+2=12 真实圆珠移动变色动画）
// 5: ② 理知识 2/4 — 差不变（8−3=5 -> 10−5=5 双条同步延长 + 绿色差值标尺刚性平移）
// 6: ② 理知识 3/4 — 积不变（2×6=12 -> 4×3=12 12颗圆珠真实移动重排）
// 7: ② 理知识 4/4 — 商不变（12÷3=4 -> 24÷6=4 4组每组同步+3颗）
// 8: ③ 做练习 1/3 — ★☆☆ 补全等式（382、520、15、768）
// 9: ③ 做练习 2/3 — ★★☆ 运动会队列调整（2排、3排 + 答对后自动依次播放 60 名学生真实队列移动动画）
// 10: ③ 做练习 3/3 — ★★★ 神秘算式挑战（179、32、3、99）

import { audio } from '../audio.js?v=220';
import { createLessonSession } from '../lesson-session.js?v=220';
import { keypad } from '../keypad.js?v=220';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=220';

const TOTAL_STEPS = 11;
const SCHEMA_VER = 2;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">和不变的规律</span>',
  '★ 知识点 2：<span class="kp-text-gold">差不变的规律</span>',
  '★ 知识点 3：<span class="kp-text-gold">积不变的规律</span>',
  '★ 知识点 4：<span class="kp-text-gold">商不变的规律</span>',
  '★ 理知识 1/4：<span class="kp-text-gold">和不变的规律</span>',
  '★ 理知识 2/4：<span class="kp-text-gold">差不变的规律</span>',
  '★ 理知识 3/4：<span class="kp-text-gold">积不变的规律</span>',
  '★ 理知识 4/4：<span class="kp-text-gold">商不变的规律</span>',
  '★ 做练习 · ★☆☆ 补全等式（<span class="kp-text-gold">基础巩固</span>）',
  '★ 做练习 · ★★☆ 运动会队列调整（<span class="kp-text-gold">生活应用</span>）',
  '★ 做练习 · ★★★ 神秘算式挑战（<span class="kp-text-gold">思维挑战</span>）'
];

const clamp01 = (v) => (v < 0 ? 0 : (v > 1 ? 1 : v));
const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* ============================================================================
   CARTOON CHIBI AVATARS — Melody (Girl) & 乐乐 (Boy)
   ============================================================================ */
function renderMelodyAvatarSVG() {
  return `
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" style="flex-shrink:0;border-radius:50%;box-shadow:0 2px 6px rgba(20,40,70,0.12);">
      <circle cx="32" cy="32" r="31" fill="#FDEBD2" stroke="#E5B96B" stroke-width="2"/>
      <circle cx="15" cy="21" r="7.5" fill="#4A3228"/>
      <circle cx="49" cy="21" r="7.5" fill="#4A3228"/>
      <circle cx="15.5" cy="22" r="3" fill="#E67E66"/>
      <circle cx="48.5" cy="22" r="3" fill="#E67E66"/>
      <path d="M14 60 C16 48 23 44 32 44 C41 44 48 48 50 60 Z" fill="#E8846B"/>
      <path d="M25 45 Q32 51 39 45 L36 52 H28 Z" fill="#FFF7EB"/>
      <ellipse cx="32" cy="31" rx="18" ry="17" fill="#4A3228"/>
      <circle cx="32" cy="34" r="14" fill="#FFE0C2"/>
      <path d="M18 30 C20 20 26 17 32 17 C38 17 44 20 46 30 C42 25 37 24 32 25 C27 24 22 25 18 30 Z" fill="#4A3228"/>
      <circle cx="26.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="37.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="25.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <circle cx="36.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <ellipse cx="22.5" cy="37.8" rx="2.7" ry="1.6" fill="#F59B92" opacity="0.65"/>
      <ellipse cx="41.5" cy="37.8" rx="2.7" ry="1.6" fill="#F59B92" opacity="0.65"/>
      <path d="M28.5 39.2 Q32 42.5 35.5 39.2" fill="none" stroke="#9C4E3A" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
}

function renderLeleAvatarSVG() {
  return `
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" style="flex-shrink:0;border-radius:50%;box-shadow:0 2px 6px rgba(20,40,70,0.12);">
      <circle cx="32" cy="32" r="31" fill="#E3F0FB" stroke="#7BAED9" stroke-width="2"/>
      <path d="M14 60 C16 48 23 44 32 44 C41 44 48 48 50 60 Z" fill="#4A85BD"/>
      <path d="M26 45 Q32 50 38 45" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <circle cx="17.5" cy="34.5" r="3.2" fill="#FAD7B8"/>
      <circle cx="46.5" cy="34.5" r="3.2" fill="#FAD7B8"/>
      <circle cx="32" cy="34" r="14" fill="#FFE0C2"/>
      <path d="M17 32 C17 20 23 14 33 14 C42 14 48 20 47 32 C45 26 42 24 38 25 C36 22 31 21 28 24 C24 23 20 26 17 32 Z" fill="#2E3B4E"/>
      <path d="M27 15 L31 10 L35 15" fill="#2E3B4E"/>
      <circle cx="26.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="37.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="25.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <circle cx="36.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <ellipse cx="22.5" cy="37.8" rx="2.6" ry="1.5" fill="#F49B8E" opacity="0.58"/>
      <ellipse cx="41.5" cy="37.8" rx="2.6" ry="1.5" fill="#F49B8E" opacity="0.58"/>
      <path d="M28 38.8 Q32 43 36 38.8" fill="none" stroke="#8C4A36" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
}

// Reusable miniature ticket icon (with stub perforation line & subtle notch accent)
function svgTicketShape(x, y, w, h, { id = '' } = {}) {
  const stubX = x + w * 0.75;
  const r = Math.max(1.4, Math.min(2.4, h * 0.16));
  const dotR = Math.max(0.8, Math.min(1.6, h * 0.1));
  return `
    <g ${id ? `id="${id}"` : ''}>
      <rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${r.toFixed(1)}" fill="#B6D7EA" stroke="#648FA8" stroke-width="0.85"/>
      <line x1="${stubX.toFixed(2)}" y1="${(y + 1.4).toFixed(2)}" x2="${stubX.toFixed(2)}" y2="${(y + h - 1.4).toFixed(2)}" stroke="#5A85A0" stroke-width="0.75" stroke-dasharray="1.8 1.1"/>
      <line x1="${(x + w * 0.14).toFixed(2)}" y1="${(y + h * 0.5).toFixed(2)}" x2="${(x + w * 0.58).toFixed(2)}" y2="${(y + h * 0.5).toFixed(2)}" stroke="#5A85A0" stroke-width="${Math.max(0.7, h * 0.08).toFixed(2)}" stroke-linecap="round" opacity="0.55"/>
      <circle cx="${(x + w * 0.88).toFixed(2)}" cy="${(y + h * 0.5).toFixed(2)}" r="${dotR.toFixed(2)}" fill="#D4AA52" opacity="0.85"/>
    </g>
  `;
}

// Reusable top-down uniform student icon (identical scale across all 3 formations!)
function svgStudentInner() {
  return `<rect x="-3" y="3" width="6" height="6" rx="2" fill="#648CB6"/><circle cy="1" r="2.8" fill="#E3B696" stroke="#735F48" stroke-width="0.35"/>`;
}

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    step: 0,
    feedback: null,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,
    activeBlankKey: null,

    // Step 0: 368 + 127 = [338] + 157
    s0Ans: '',

    // Step 1: 368 - 127 = [348] - 107
    s1Ans: '',
    s1HintOpen: false,

    // Step 2: 36 * 12 = [144] * 3 (auto ticket animation on correct)
    s2Ans: '',
    s2AnimDone: false,

    // Step 3: 36 / 12 = [9] / 3
    s3Ans: '',

    // Steps 4–7: ② 理知识 1/4 ~ 4/4 (animated rule discovery)
    k1Pick: '',
    k1AnimDone: false,
    k2Pick: '',
    k2AnimDone: false,
    k3Pick: '',
    k3AnimDone: false,
    k4Pick: '',
    k4AnimDone: false,

    // Step 8: ③ 做练习 1/3 (4 blanks: 382, 520, 15, 768)
    s5Inputs: { q1: '', q2: '', q3: '', q4: '' },

    // Step 9: ③ 做练习 2/3 (2 plans: 2, 3 + auto 60-student formation animation on correct)
    s6Inputs: { p1: '', p2: '' },
    s6HintOpen: false,
    s6AnimDone: false,

    // Step 10: ③ 做练习 3/3 (4 mystery symbol blanks: 179, 32, 3, 99)
    s7Inputs: { m1: '', m2: '', m3: '', m4: '' },
    s7HintOpen: false
  };
}

/* ============================================================================
   MAIN LESSON MOUNTER
   ============================================================================ */
export function mountUnit3Lesson4Huanshu(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = makeInitialLocal();

  let animRafId = null;
  let stepAnimRafId = null;
  let animTimers = [];

  function stopStepAnim() {
    if (stepAnimRafId) {
      cancelAnimationFrame(stepAnimRafId);
      stepAnimRafId = null;
    }
  }

  function stopCelebrationAnim() {
    stopStepAnim();
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    animTimers.forEach((id) => clearTimeout(id));
    animTimers = [];
  }

  function startVictoryConfetti(canvas) {
    if (!canvas) return;
    stopCelebrationAnim();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    const c = canvas.getContext('2d');
    const COLORS = ['#F7C948', '#5AC8FA', '#FF6B6B', '#4CD964', '#AF52DE', '#FF9F1C', '#FFFDF5'];
    const particles = [];
    const spawnBurst = (originX, originY, count, spread = 1) => {
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1 * spread;
        const speed = (5.5 + Math.random() * 8.5) * dpr;
        particles.push({
          x: originX * dpr,
          y: originY * dpr,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: (5 + Math.random() * 5.5) * dpr,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.007 + Math.random() * 0.006,
          isCircle: Math.random() < 0.28
        });
      }
    };
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.5, h * 0.42, 72, 1.35);
    animTimers.push(setTimeout(() => spawnBurst(w * 0.22, h * 0.55, 44, 0.9), 260));
    animTimers.push(setTimeout(() => spawnBurst(w * 0.78, h * 0.55, 44, 0.9), 480));

    const tick = () => {
      c.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22 * dpr;
        p.vx *= 0.988;
        p.rot += p.vRot;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, p.life));
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        if (p.isCircle) {
          c.beginPath();
          c.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          c.fill();
        } else {
          c.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        }
        c.restore();
      }
      if (particles.length > 0) animRafId = requestAnimationFrame(tick);
      else animRafId = null;
    };
    animRafId = requestAnimationFrame(tick);
  }

  function closeNotesModal() {
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.add('hidden');
    mr.innerHTML = '';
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
          <h3>📖 本课笔记 · 四大换数规律</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;font-size:13.5px;color:#273447;line-height:1.6;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">反向变化（一个变大，另一个变小）</div>
            <div>• <strong>和不变（加法）：</strong>一个加数增加几，另一个加数减少相同的数，和不变（<span class="num-font">368 + 127 = 338 + 157</span>）。</div>
            <div>• <strong>积不变（乘法）：</strong>一个乘数乘一个非零数，另一个乘数除以相同的数，积不变（<span class="num-font">36 × 12 = 144 × 3</span>）。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">同向变化（两个数同时变大或变小）</div>
            <div>• <strong>差不变（减法）：</strong>被减数和减数同时增加或减少相同的数，差不变（<span class="num-font">368 − 127 = 348 − 107</span>）。</div>
            <div>• <strong>商不变（除法）：</strong>被除数和除数同时乘或除以相同的非零数，商不变（<span class="num-font">36 ÷ 12 = 9 ÷ 3</span>）。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:9px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:3px;">超级口诀</div>
            <div><strong>加乘“一增一减 / 一乘一除”反向变，减除“同增同减 / 同乘同除”同向变！</strong></div>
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

  function goNextStep() {
    stopStepAnim();
    session.advanceNext();
  }

  function leaveLesson() {
    stopCelebrationAnim();
    session.leave();
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1Total = 4;
    const p2Total = 4;
    const p3Total = 3;
    const p2Start = p1Total;
    const p3Start = p1Total + p2Total;
    const p1State = s >= p2Start ? 'is-done' : 'is-active';
    const p2State = s >= p3Start ? 'is-done' : (s >= p2Start ? 'is-active' : '');
    const p3State = s >= p3Start ? 'is-active' : '';
    const p1Cnt = s < p2Start ? `<span class="duo-phase-cnt">${s + 1}/${p1Total}</span>` : '';
    const p2Cnt = s >= p2Start && s < p3Start ? `<span class="duo-phase-cnt">${s - p2Start + 1}/${p2Total}</span>` : '';
    const p3Cnt = s >= p3Start && s < TOTAL_STEPS ? `<span class="duo-phase-cnt">${s - p3Start + 1}/${p3Total}</span>` : '';
    return `
      <nav class="duo-phase-strip" aria-label="三步预习阶段">
        <div class="duo-phase-tabs">
          <div class="duo-phase-tab ${p1State}">① 学例题${p1Cnt}</div>
          <div class="duo-phase-tab ${p2State}">② 理知识${p2Cnt}</div>
          <div class="duo-phase-tab ${p3State}">③ 做练习${p3Cnt}</div>
        </div>
      </nav>
    `;
  }

  function renderFooter(footerEl, { ready, onCheck }) {
    if (local.feedback) {
      const fb = local.feedback;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <div class="duo-fb-head">${fb.head}</div>
          <div class="duo-fb-msg">${fb.msg}</div>
          <button class="duo-cta-btn ${fb.ok ? 'is-ok' : 'is-retry'}" id="btn-duo-next" type="button">
            ${fb.ok ? '继续' : (fb.canRetry ? '再试一次' : '继续')}
          </button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-next').addEventListener('click', () => {
        audio.tap();
        if (fb.ok || !fb.canRetry) {
          goNextStep();
        } else {
          local.feedback = null;
          render();
        }
      });
    } else {
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
        </div>
      `;
      if (ready && onCheck) {
        footerEl.querySelector('#btn-duo-check').addEventListener('click', onCheck);
      }
    }
  }

  function blankBtnHtml(key, val, { locked, checked, isOk, isNext, minW = 58 }) {
    const isAct = local.activeBlankKey === key;
    let cls = val ? '' : 'is-empty';
    if (checked) cls = isOk ? 'is-correct' : 'is-wrong';
    else if (isAct) cls += ' is-active';
    else if (isNext && !val) cls += ' is-next-hint';
    return `<button class="duo-inline-blank ${cls}" data-kb="${key}" type="button" style="min-width:${minW}px;" ${locked ? 'disabled' : ''}>${val || '?'}</button>`;
  }

  function syncCheckBtn(ready, onCheck) {
    const chk = container.querySelector('#btn-duo-check');
    if (!chk) return;
    chk.disabled = !ready;
    chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
    chk.onclick = ready ? onCheck : null;
  }

  function bindKeypadBlank(mainEl, key, getVal, setVal, { locked, maxLen = 4, onUpdate }) {
    if (locked) return;
    const el = mainEl.querySelector(`[data-kb="${key}"]`);
    if (!el) return;
    el.addEventListener('click', () => {
      audio.tap();
      local.activeBlankKey = key;
      local.feedback = null;
      render();
      const freshBtn = container.querySelector(`[data-kb="${key}"]`);
      keypad.open({
        value: getVal(),
        maxLen,
        allowX: false,
        anchorEl: freshBtn,
        onChange: (val) => {
          setVal(val);
          const cur = container.querySelector(`[data-kb="${key}"]`);
          if (cur) {
            cur.textContent = val || '?';
            cur.classList.toggle('is-empty', !val);
          }
          if (onUpdate) onUpdate();
        },
        onSubmit: () => {
          local.activeBlankKey = null;
          keypad.close();
          render();
        }
      });
    });
  }

  /* ==========================================================================
     STEP 0: 知识点 1 · 和不变的规律（手工材料重新分配）
     ========================================================================== */
  function renderStep0SumInvariant(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isNext = !checked && !locked && !local.activeBlankKey && !local.s0Ans;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${state.studentName} 和乐乐正在准备手工材料。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:10px;background:#FFFDF8;">
          <div style="display:flex;align-items:flex-start;gap:10px;">
            ${renderMelodyAvatarSVG()}
            <div style="flex:1;min-width:0;">
              <div style="font-size:12.5px;font-weight:800;color:#B2563E;margin-bottom:3px;">${state.studentName}</div>
              <div style="background:#FFF3E8;border:1px solid #F0CFAF;border-radius:4px 14px 14px 14px;padding:8px 11px;font-size:14px;color:#1D2E46;line-height:1.5;">
                我原来有 <strong class="num-font">368</strong> 颗串珠，你有 <strong class="num-font">127</strong> 颗。
              </div>
            </div>
          </div>

          <div style="display:flex;align-items:flex-start;gap:10px;flex-direction:row-reverse;">
            ${renderLeleAvatarSVG()}
            <div style="flex:1;min-width:0;text-align:right;">
              <div style="font-size:12.5px;font-weight:800;color:#2E6396;margin-bottom:3px;">乐乐</div>
              <div style="display:inline-block;text-align:left;background:#EDF5FD;border:1px solid #BDD6EE;border-radius:14px 4px 14px 14px;padding:8px 11px;font-size:14px;color:#1D2E46;line-height:1.5;">
                你分给我一些串珠后，我有 <strong class="num-font">157</strong> 颗了。你现在还剩多少颗？
              </div>
            </div>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;align-items:center;">
          <div style="font-size:13.5px;font-weight:700;color:#3A4A60;">两人的串珠总数不变，请补全等式。</div>
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:17.5px;font-weight:900;color:#142845;padding:4px 0;">
            <span>368 + 127 =</span>
            ${blankBtnHtml('s0a', local.s0Ans, { locked, checked, isOk: local.s0Ans.trim() === '338', isNext, minW: 64 })}
            <span>+ 157</span>
          </div>
        </div>
      </div>
    `;

    const isReady = () => Boolean(local.s0Ans.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s0Ans.trim() === '338';
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太棒了！368 + 127 = 338 + 157',
          msg: '和不变的规律：乐乐从 127 颗增加到 157 颗（多了 30 颗），总数不变，所以另一边要减少 30 颗：368 − 30 = 338 颗！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再观察一下两个加数的变化哦',
          msg: '127 变成 157 增加了多少颗？要让两人的串珠总数保持不变，368 应该增加还是减少同样的数量？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's0a', () => local.s0Ans, (v) => { local.s0Ans = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 1: 知识点 2 · 差不变的规律（减法换数游戏）
     ========================================================================== */
  function renderStep1DiffInvariant(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isNext = !checked && !locked && !local.activeBlankKey && !local.s1Ans;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在换数游戏中，把减法算式 368 − 127 中的减数 127 换成 107。要使差保持不变，被减数 368 应该换成多少？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:10px;align-items:center;padding:16px 14px;">
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:18px;font-weight:900;color:#142845;">
            <span>368 − 127 =</span>
            ${blankBtnHtml('s1a', local.s1Ans, { locked, checked, isOk: local.s1Ans.trim() === '348', isNext, minW: 66 })}
            <span>− 107</span>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s1HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 思路提示：减数从 <span class="num-font">127</span> 变成 <span class="num-font">107</span>，减少了 <strong class="num-font">20</strong>。回忆一下「差不变的规律」：减数减少 20，被减数应该同步怎样变化？</div>`
              : `<button id="btn-s1-hint" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s1-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s1HintOpen = true;
      render();
    });

    const isReady = () => Boolean(local.s1Ans.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s1Ans.trim() === '348';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 精准命中！368 − 127 = 348 − 107',
          msg: '差不变的规律：减数 127 减去 20 变成 107，被减数 368 也同时减去 20 变成 348，它们的差都是 241！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '别把加法和减法的规律弄混啦',
          msg: '减法中，减数 127 减少了 20 变成 107，想一想被减数也要同时加上还是减去 20，差才不会变？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's1a', () => local.s1Ans, (v) => { local.s1Ans = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 2: 知识点 3 · 积不变的规律（印刷店的排版方案）
     删除「查看排版图示」按钮；答对后自动在算式下方播放 1张纸(12张小票) -> 4张同比例纸(各3张大票) 动画
     ========================================================================== */
  function renderStep2ProdInvariant(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isNext = !checked && !locked && !local.activeBlankKey && !local.s2Ans;
    const animDone = locked && local.s2AnimDone;

    // Exact 1:1 identical paper sheet dimensions for original (1 sheet) & new (4 sheets): W=58, H=68!
    const SW = 58, SH = 68;
    const origX = 24, origY = 42;
    const newSheets = [
      { x: 148, y: 16 },
      { x: 220, y: 16 },
      { x: 148, y: 90 },
      { x: 220, y: 90 }
    ];

    // 12 small tickets on original sheet (2 cols × 6 rows): w=22.5, h=8.5
    const smW = 22.5, smH = 8.5;
    const lgW = 48, lgH = 18;
    const tickets = [];
    for (let g = 0; g < 4; g += 1) {
      const col = g % 2;
      const rowBase = g < 2 ? 0 : 3;
      for (let i = 0; i < 3; i += 1) {
        const r = rowBase + i;
        const sx = origX + 4.5 + col * 26.5;
        const sy = origY + 4 + r * 10.2;
        const tx = newSheets[g].x + 5;
        const ty = newSheets[g].y + 4.5 + i * 20.5;
        tickets.push({ idx: g * 3 + i, g, i, sx, sy, tx, ty });
      }
    }

    const groupBoxes = [
      { x: origX + 3, y: origY + 2.6, w: 25.5, h: 31.8 },
      { x: origX + 29.5, y: origY + 2.6, w: 25.5, h: 31.8 },
      { x: origX + 3, y: origY + 33.4, w: 25.5, h: 31.8 },
      { x: origX + 29.5, y: origY + 33.4, w: 25.5, h: 31.8 }
    ];

    const demoHtml = locked ? `
      <div class="duo-method-card" style="gap:6px;padding:8px 9px 8px;background:#FFFDF8;">
        <svg class="cr-svg" viewBox="0 0 306 174" role="img" aria-label="入场券由1张纸12张券放大重排到4张同比例纸的动画">
          <text x="${origX + SW / 2}" y="11" font-size="11" font-weight="800" text-anchor="middle" fill="#4E7391">原排版</text>
          <text id="s2-new-title" x="213" y="11" font-size="11" font-weight="800" text-anchor="middle" fill="#4E7391" opacity="${animDone ? 1 : 0}">放大后的排版</text>

          <!-- Original 1 paper sheet (58×68) with 12 small tickets (always retained!) -->
          <rect x="${origX}" y="${origY}" width="${SW}" height="${SH}" rx="4" fill="#F2F7FB" stroke="#91A9BB" stroke-width="1.2"/>
          ${tickets.map((t) => svgTicketShape(t.sx, t.sy, smW, smH)).join('')}

          <!-- Stage 2 subtle grouping frames (4 groups × 3 tickets) -->
          <g id="s2-groups" opacity="0">
            ${groupBoxes.map((b) => `<rect x="${b.x.toFixed(1)}" y="${b.y.toFixed(1)}" width="${b.w}" height="${b.h}" rx="3" fill="none" stroke="#C89336" stroke-width="1.3" stroke-dasharray="3 2"/>`).join('')}
          </g>

          <!-- Transition arrow -->
          <path id="s2-arrow" d="M100 76 H130 M123 70 L130 76 L123 82" fill="none" stroke="#B48A3A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="${animDone ? 1 : 0}"/>

          <!-- 4 IDENTICAL-SCALE new paper sheets (each 58×68!) -->
          <g id="s2-new-sheets" opacity="${animDone ? 1 : 0}">
            ${newSheets.map((s) => `<rect x="${s.x}" y="${s.y}" width="${SW}" height="${SH}" rx="4" fill="#F2F7FB" stroke="#91A9BB" stroke-width="1.2"/>`).join('')}
          </g>

          <!-- 12 animated enlarging tickets moving from original sheet into 4 new sheets -->
          <g id="s2-moving-tickets" opacity="${animDone ? 1 : 0}">
            ${tickets.map((t) => {
              const x = animDone ? t.tx : t.sx;
              const y = animDone ? t.ty : t.sy;
              const scX = animDone ? (lgW / smW) : 1;
              const scY = animDone ? (lgH / smH) : 1;
              return `
                <g id="s2-tk-${t.idx}" transform="translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${scX.toFixed(3)},${scY.toFixed(3)})">
                  ${svgTicketShape(0, 0, smW, smH)}
                </g>
              `;
            }).join('')}
          </g>

          <text x="${origX + SW / 2}" y="${origY + SH + 14}" font-size="10.5" font-weight="700" fill="#3B4C62" text-anchor="middle">1张纸 · 12张券</text>
          <text id="s2-new-sub" x="213" y="170" font-size="10.5" font-weight="700" fill="#3B4C62" text-anchor="middle" opacity="${animDone ? 1 : 0}">4张纸 · 共12张券（每张印3张）</text>
        </svg>

        <!-- Stage 4 Compact Summary: Paper ×4 / Tickets ÷4 + Total 432 unchanged -->
        <div id="s2-summary" style="opacity:${animDone ? 1 : 0};transition:opacity 0.35s ease;border-top:1px solid #EDE2CE;padding-top:6px;display:flex;flex-direction:column;gap:5px;">
          <svg viewBox="0 0 320 68" style="width:100%;max-width:300px;display:block;margin:0 auto;" aria-label="纸张数乘4与每张印刷数除以4反比关系">
            <text x="68" y="11" font-size="10.5" font-weight="700" text-anchor="middle" fill="#B48A3A">纸张数</text>
            <text x="252" y="11" font-size="10.5" font-weight="700" text-anchor="middle" fill="#397FA8">每张纸印刷数量</text>
            <text x="68" y="30" font-size="17" font-weight="800" text-anchor="middle" fill="#B48A3A" class="num-font">36</text>
            <text x="160" y="29" font-size="15" font-weight="700" text-anchor="middle" fill="#334155">×</text>
            <text x="252" y="30" font-size="17" font-weight="800" text-anchor="middle" fill="#397FA8" class="num-font">12</text>
            <path d="M68 34 V48 M64 44 L68 48 L72 44" fill="none" stroke="#B48A3A" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M252 34 V48 M248 44 L252 48 L256 44" fill="none" stroke="#397FA8" stroke-width="1.5" stroke-linecap="round"/>
            <text x="84" y="44" font-size="11" font-weight="800" fill="#B48A3A" class="num-font">×4</text>
            <text x="236" y="44" font-size="11" font-weight="800" text-anchor="end" fill="#397FA8" class="num-font">÷4</text>
            <text x="68" y="65" font-size="17" font-weight="800" text-anchor="middle" fill="#B48A3A" class="num-font">144</text>
            <text x="160" y="64" font-size="15" font-weight="700" text-anchor="middle" fill="#334155">×</text>
            <text x="252" y="65" font-size="17" font-weight="800" text-anchor="middle" fill="#397FA8" class="num-font">3</text>
          </svg>
          <div style="background:#E4F3EB;color:#21704E;border-radius:8px;padding:4px 8px;text-align:center;font-size:12px;font-weight:800;" class="num-font">
            36 × 12 = 144 × 3 = 432（入场券总数始终不变）
          </div>
        </div>
      </div>
    ` : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem" style="${locked ? 'font-size:14.5px;line-height:1.4;margin-bottom:4px;' : ''}">印刷店要制作一批活动入场券。原计划每张纸印 12 张入场券，需要 36 张纸。现在要把入场券的尺寸放大，每张纸只能印 3 张。入场券的总数不变，需要多少张纸？</h1>

      <div class="duo-stage" style="gap:7px;padding-bottom:${locked ? '156px' : '0'};">
        <div class="duo-method-card" style="gap:6px;align-items:center;padding:${locked ? '6px 12px' : '10px 12px'};">
          ${!locked ? `<div style="font-size:13px;font-weight:700;color:#3A4A60;">根据入场券总数不变的条件，补全等式。</div>` : ''}
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:17.5px;font-weight:900;color:#142845;padding:1px 0;">
            <span>36 × 12 =</span>
            ${blankBtnHtml('s2a', local.s2Ans, { locked, checked, isOk: local.s2Ans.trim() === '144', isNext, minW: 64 })}
            <span>× 3</span>
          </div>
        </div>
        ${demoHtml}
      </div>
    `;

    if (locked && !local.s2AnimDone) {
      stopStepAnim();
      const grpEl = mainEl.querySelector('#s2-groups');
      const arrEl = mainEl.querySelector('#s2-arrow');
      const sheetsEl = mainEl.querySelector('#s2-new-sheets');
      const titleEl = mainEl.querySelector('#s2-new-title');
      const subEl = mainEl.querySelector('#s2-new-sub');
      const movingWrap = mainEl.querySelector('#s2-moving-tickets');
      const sumEl = mainEl.querySelector('#s2-summary');
      const tkEls = tickets.map((t) => mainEl.querySelector(`#s2-tk-${t.idx}`));
      const sxTarget = lgW / smW;
      const syTarget = lgH / smH;
      const t0 = performance.now();

      const tick = (now) => {
        const s = (now - t0) / 1000;
        // Stage 2 (0.55-1.25s): highlight 4 groups of 3 tickets + fade in 4 identical blank sheets
        const grpOp = s < 0.55 ? 0 : (s < 1.25 ? clamp01((s - 0.55) / 0.3) : Math.max(0, 1 - (s - 1.25) / 0.45));
        grpEl?.setAttribute('opacity', grpOp.toFixed(3));
        const sheetOp = clamp01((s - 0.85) / 0.4);
        arrEl?.setAttribute('opacity', sheetOp.toFixed(3));
        sheetsEl?.setAttribute('opacity', sheetOp.toFixed(3));
        titleEl?.setAttribute('opacity', sheetOp.toFixed(3));

        // Stage 3 (1.2-2.7s): 12 tickets smoothly glide & enlarge into the 4 sheets (staggered by group!)
        if (s >= 1.15) movingWrap?.setAttribute('opacity', '1');
        tickets.forEach((t, idx) => {
          const el = tkEls[idx];
          if (!el) return;
          const start = 1.2 + t.g * 0.22 + t.i * 0.05;
          const p = easeIO(clamp01((s - start) / 0.78));
          const x = t.sx + (t.tx - t.sx) * p;
          const y = t.sy + (t.ty - t.sy) * p;
          const scX = 1 + (sxTarget - 1) * p;
          const scY = 1 + (syTarget - 1) * p;
          el.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${scX.toFixed(3)},${scY.toFixed(3)})`);
        });

        // Stage 4 (2.75-3.2s): reveal final caption + 36×12 = 144×3 = 432 breakdown
        const doneOp = clamp01((s - 2.75) / 0.38);
        subEl?.setAttribute('opacity', doneOp.toFixed(3));
        if (sumEl) sumEl.style.opacity = doneOp.toFixed(3);

        if (s < 3.25) {
          stepAnimRafId = requestAnimationFrame(tick);
        } else {
          stepAnimRafId = null;
          local.s2AnimDone = true;
        }
      };
      stepAnimRafId = requestAnimationFrame(tick);
    }

    const isReady = () => Boolean(local.s2Ans.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s2Ans.trim() === '144';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.s2AnimDone = false;
        local.feedback = {
          ok: true,
          head: '✦ 太聪明了！36 × 12 = 144 × 3',
          msg: '每张纸印的入场券从 12 张变成 3 张（除以 4），总数不变，纸张数量就需要乘 4，变成 144 张！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想想 12 变成 3 缩小了几倍哦',
          msg: '12 除以几等于 3？每张纸印的入场券变少了，总数不变，需要的纸张数应该变多还是变少？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's2a', () => local.s2Ans, (v) => { local.s2Ans = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 3: 知识点 4 · 商不变的规律（文具店里的价格）
     ========================================================================== */
  function renderStep3QuotInvariant(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isNext = !checked && !locked && !local.activeBlankKey && !local.s3Ans;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">文具店里，同一种铅笔每支的售价相同。买 12 支铅笔需要 36 元，如果只买 3 支，需要多少元？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:9px;align-items:center;padding:15px 14px;">
          <div style="font-size:13.5px;font-weight:700;color:#3A4A60;">根据每支铅笔的价格不变，补全等式。</div>
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:18px;font-weight:900;color:#142845;padding:4px 0;">
            <span>36 ÷ 12 =</span>
            ${blankBtnHtml('s3a', local.s3Ans, { locked, checked, isOk: local.s3Ans.trim() === '9', isNext, minW: 58 })}
            <span>÷ 3</span>
          </div>
        </div>
      </div>
    `;

    const isReady = () => Boolean(local.s3Ans.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s3Ans.trim() === '9';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 秒答正确！36 ÷ 12 = 9 ÷ 3',
          msg: '商不变的规律：铅笔支数从 12 除以 4 变成 3，每支单价（商 = 3 元）不变，总价也同时除以 4：36 ÷ 4 = 9（元）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下除法里的变化方向哦',
          msg: '除数 12 除以 4 变成 3，要让每支铅笔的单价（商）保持不变，被除数 36 也要同时除以 4 吗？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's3a', () => local.s3Ans, (v) => { local.s3Ans = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 4: ② 理知识 1/4 · 和不变（8 + 4 = 12 -> 10 + 2 = 12）
     初次只显示初始 8+4=12；答对后自动播放 2 颗圆珠移动并变为金色，保留前后对比
     ========================================================================== */
  function renderStep4K1Sum(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const done = locked && local.k1AnimDone;
    const xs = Array.from({ length: 12 }, (_, i) => 27 + i * 24);

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:10px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${locked ? 150 : 72}" role="img" aria-label="和不变的规律圆珠演示">
              <!-- Initial state: 8 + 4 = 12 (always retained) -->
              <text x="160" y="21" font-size="18" font-weight="800" text-anchor="middle" fill="#172B46" class="num-font">8 + 4 = 12</text>
              ${xs.map((cx, i) => `<circle cx="${cx}" cy="46" r="8.5" fill="${i < 8 ? '#D4AB55' : '#5794C0'}"/>`).join('')}

              ${locked ? `
                <!-- Highlight box around the 2 moving beads (#8 & #9) -->
                <rect id="k1-box" x="208" y="32" width="48" height="28" rx="4" stroke="#B08A3B" stroke-width="1.3" fill="none" opacity="${done ? 1 : 0}"/>
                <!-- Middle arrow +2 / -2 -->
                <g id="k1-mid" opacity="${done ? 1 : 0}">
                  <path d="M160 63 V86 M155 81 L160 86 L165 81" fill="none" stroke="#8C939B" stroke-width="1.6" stroke-linecap="round"/>
                  <text x="100" y="79" font-size="12" font-weight="800" fill="#B48A3A" text-anchor="middle" class="num-font">+2</text>
                  <text x="270" y="79" font-size="12" font-weight="800" fill="#397FA8" text-anchor="middle" class="num-font">−2</text>
                </g>
                <!-- Bottom row: exact same 12 beads moving down, #8 & #9 transition blue -> gold! -->
                ${xs.map((cx, i) => {
                  const initY = done ? 104 : 46;
                  const fill = i < 8 ? '#D4AB55' : (i < 10 ? (done ? '#D4AB55' : '#5794C0') : '#5794C0');
                  return `<circle id="k1-b-${i}" cx="${cx}" cy="${initY}" r="8.5" fill="${fill}" opacity="${done ? 1 : 0}"/>`;
                }).join('')}
                <text id="k1-eq2" x="160" y="140" font-size="18" font-weight="800" text-anchor="middle" fill="#172B46" class="num-font" opacity="${done ? 1 : 0}">10 + 2 = 12</text>
              ` : ''}
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">要让和不变，第一个加数加 2，第二个加数应该怎样变化？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['加 2', '减 2'].map((v) => {
              let cls = local.k1Pick === v ? 'selected' : '';
              if (checked && local.k1Pick === v) cls = v === '减 2' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k1="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (locked && !local.k1AnimDone) {
      stopStepAnim();
      const box = mainEl.querySelector('#k1-box');
      const mid = mainEl.querySelector('#k1-mid');
      const eq2 = mainEl.querySelector('#k1-eq2');
      const beads = xs.map((_, i) => mainEl.querySelector(`#k1-b-${i}`));
      const lerpHex = (p) => {
        const r = Math.round(0x57 + (0xD4 - 0x57) * p);
        const g = Math.round(0x94 + (0xAB - 0x94) * p);
        const b = Math.round(0xC0 + (0x55 - 0xC0) * p);
        return `rgb(${r},${g},${b})`;
      };
      const t0 = performance.now();
      const tick = (now) => {
        const s = (now - t0) / 1000;
        box?.setAttribute('opacity', clamp01(s / 0.35).toFixed(3));
        mid?.setAttribute('opacity', clamp01((s - 0.35) / 0.4).toFixed(3));

        // Phase 1: static beads glide straight down; Phase 2: boxed 2 beads arc down & join gold group!
        const dropP = easeIO(clamp01((s - 0.35) / 0.85));
        const xferP = easeIO(clamp01((s - 0.85) / 1.1));
        beads.forEach((el, i) => {
          if (!el) return;
          if (i === 8 || i === 9) {
            el.setAttribute('opacity', s >= 0.35 ? '1' : '0');
            const y = 46 + (104 - 46) * xferP;
            const sway = -10 * Math.sin(xferP * Math.PI);
            el.setAttribute('cx', (xs[i] + sway).toFixed(2));
            el.setAttribute('cy', y.toFixed(2));
            el.setAttribute('fill', lerpHex(clamp01((xferP - 0.25) / 0.75)));
          } else {
            el.setAttribute('opacity', clamp01((s - 0.3) / 0.25).toFixed(3));
            el.setAttribute('cy', (46 + (104 - 46) * dropP).toFixed(2));
          }
        });
        eq2?.setAttribute('opacity', clamp01((s - 1.95) / 0.35).toFixed(3));

        if (s < 2.35) {
          stepAnimRafId = requestAnimationFrame(tick);
        } else {
          stepAnimRafId = null;
          local.k1AnimDone = true;
        }
      };
      stepAnimRafId = requestAnimationFrame(tick);
    }

    mainEl.querySelectorAll('[data-k1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k1Pick = b.dataset.k1;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(local.k1Pick),
      onCheck: () => {
        const ok = local.k1Pick === '减 2';
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.k1AnimDone = false;
          local.feedback = {
            ok: true,
            head: '✦ 和不变的规律',
            msg: '一个加数增加几，另一个加数减少相同的数，和不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再想一想总数量怎样保持 12 颗不变',
            msg: '第一组多了 2 颗圆珠，总数还是 12 颗，第二组应该多 2 颗还是少 2 颗？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 5: ② 理知识 2/4 · 差不变（8 − 3 = 5 -> 10 − 5 = 5）
     初次只显示 8−3=5；答对后两条线段同步右延 2 格，绿色差值标尺刚性右移长度不变
     ========================================================================== */
  function renderStep5K2Diff(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const done = locked && local.k2AnimDone;

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:10px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${locked ? 196 : 112}" role="img" aria-label="差不变的规律线段演示">
              <!-- Initial state: 8 - 3 = 5 (unit = 25px) -->
              <text x="160" y="19" text-anchor="middle" font-size="17" font-weight="800" fill="#172B46" class="num-font">8 − 3 = 5</text>
              <rect x="24" y="30" width="200" height="19" rx="3" fill="#5794C0"/>
              <text x="32" y="43.5" font-size="11.5" font-weight="800" fill="#FFFFFF" class="num-font">8</text>
              <rect x="24" y="55" width="75" height="19" rx="3" fill="#D4AB55"/>
              <text x="32" y="68.5" font-size="11.5" font-weight="800" fill="#FFFFFF" class="num-font">3</text>
              <path d="M99 81 V87 H224 V81" stroke="#27916A" fill="none" stroke-width="1.6"/>
              <text x="161.5" y="101" font-size="12" font-weight="800" fill="#27815F" text-anchor="middle">相差 5</text>

              ${locked ? `
                <!-- Bottom comparison: both bars extend right by +2 units (+50px) together! -->
                <text id="k2-eq2" x="160" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#172B46" class="num-font" opacity="${done ? 1 : 0}">10 − 5 = 5</text>
                <rect id="k2-bar1" x="24" y="134" width="${done ? 250 : 200}" height="16" rx="3" fill="#5794C0"/>
                <text id="k2-t1" x="32" y="145.5" font-size="11" font-weight="800" fill="#FFFFFF" class="num-font">${done ? '10' : '8'}</text>
                <rect id="k2-bar2" x="24" y="155" width="${done ? 125 : 75}" height="16" rx="3" fill="#D4AB55"/>
                <text id="k2-t2" x="32" y="166.5" font-size="11" font-weight="800" fill="#FFFFFF" class="num-font">${done ? '5' : '3'}</text>
                <!-- Rigid green difference marker (always width = 125px!) glides right by +50px -->
                <g id="k2-diff" transform="translate(${done ? 50 : 0},0)">
                  <path d="M99 175 V181 H224 V175" stroke="#27916A" fill="none" stroke-width="1.6"/>
                  <text id="k2-diff-lbl" x="161.5" y="193" font-size="12" font-weight="800" fill="#27815F" text-anchor="middle">${done ? '仍然相差 5' : '相差 5'}</text>
                </g>
              ` : ''}
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">要让差不变，被减数加 2，减数应该怎样变化？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['加 2', '减 2'].map((v) => {
              let cls = local.k2Pick === v ? 'selected' : '';
              if (checked && local.k2Pick === v) cls = v === '加 2' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k2="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (locked && !local.k2AnimDone) {
      stopStepAnim();
      const bar1 = mainEl.querySelector('#k2-bar1');
      const bar2 = mainEl.querySelector('#k2-bar2');
      const t1 = mainEl.querySelector('#k2-t1');
      const t2 = mainEl.querySelector('#k2-t2');
      const diff = mainEl.querySelector('#k2-diff');
      const diffLbl = mainEl.querySelector('#k2-diff-lbl');
      const eq2 = mainEl.querySelector('#k2-eq2');
      const t0 = performance.now();
      const tick = (now) => {
        const s = (now - t0) / 1000;
        const p = easeIO(clamp01((s - 0.35) / 1.45));
        const dx = 50 * p;
        bar1?.setAttribute('width', (200 + dx).toFixed(2));
        bar2?.setAttribute('width', (75 + dx).toFixed(2));
        diff?.setAttribute('transform', `translate(${dx.toFixed(2)},0)`);
        if (t1) t1.textContent = p > 0.65 ? '10' : '8';
        if (t2) t2.textContent = p > 0.65 ? '5' : '3';
        if (diffLbl) diffLbl.textContent = p > 0.85 ? '仍然相差 5' : '相差 5';
        eq2?.setAttribute('opacity', clamp01((s - 1.75) / 0.35).toFixed(3));

        if (s < 2.2) {
          stepAnimRafId = requestAnimationFrame(tick);
        } else {
          stepAnimRafId = null;
          local.k2AnimDone = true;
        }
      };
      stepAnimRafId = requestAnimationFrame(tick);
    }

    mainEl.querySelectorAll('[data-k2]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k2Pick = b.dataset.k2;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(local.k2Pick),
      onCheck: () => {
        const ok = local.k2Pick === '加 2';
        recordStepResult(5, ok);
        if (ok) {
          audio.correct();
          local.k2AnimDone = false;
          local.feedback = {
            ok: true,
            head: '✦ 差不变的规律',
            msg: '被减数和减数同时增加或减少相同的数，差不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '观察两条线段相差的那一段',
            msg: '上面的蓝色线段向右拉长了 2 格，下面的金色线段要怎样变，绿色相差的那一段长度才不变？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 6: ② 理知识 3/4 · 积不变（2 × 6 = 12 -> 4 × 3 = 12）
     初次只显示 2排每排6个；答对后 12 颗圆珠真实移动重排为 4排每排3个，保留左右对比
     ========================================================================== */
  function renderStep6K3Prod(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const done = locked && local.k3AnimDone;

    // 12 beads: original 2×6 positions (on left when locked, centered when initial)
    const initBeads = [];
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        const sx = (locked ? 25 : 110) + c * 20;
        const sy = 52 + r * 22;
        // Split each 6-bead row into two 3-bead rows on the right (x=225,245,265; y=36,58,80,102)
        const tr = r * 2 + (c >= 3 ? 1 : 0);
        const tc = c % 3;
        const tx = 225 + tc * 20;
        const ty = 36 + tr * 22;
        initBeads.push({ i: r * 6 + c, sx, sy, tx, ty });
      }
    }

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:10px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${locked ? 142 : 116}" role="img" aria-label="积不变的规律圆珠重排演示">
              <text x="${locked ? 75 : 160}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3B4C62">2排，每排6个</text>
              ${initBeads.map((b) => `<circle cx="${b.sx}" cy="${b.sy}" r="7.5" fill="#5794C0"/>`).join('')}
              <text x="${locked ? 75 : 160}" y="${locked ? 132 : 104}" text-anchor="middle" font-size="16" font-weight="800" fill="#172B46" class="num-font">2 × 6 = 12</text>

              ${locked ? `
                <path id="k3-arrow" d="M148 64 H184 M177 58 L184 64 L177 70" fill="none" stroke="#B48A3A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="${done ? 1 : 0}"/>
                <text id="k3-rtitle" x="245" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3B4C62" opacity="${done ? 1 : 0}">4排，每排3个</text>
                ${initBeads.map((b) => `<circle id="k3-m-${b.i}" cx="${done ? b.tx : b.sx}" cy="${done ? b.ty : b.sy}" r="7.5" fill="#5794C0"/>`).join('')}
                <text id="k3-req" x="245" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#172B46" class="num-font" opacity="${done ? 1 : 0}">4 × 3 = 12</text>
              ` : ''}
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">要让积不变，第一个乘数乘 2，第二个乘数应该怎样变化？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['乘 2', '除以 2'].map((v) => {
              let cls = local.k3Pick === v ? 'selected' : '';
              if (checked && local.k3Pick === v) cls = v === '除以 2' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k3="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (locked && !local.k3AnimDone) {
      stopStepAnim();
      const arrow = mainEl.querySelector('#k3-arrow');
      const rtitle = mainEl.querySelector('#k3-rtitle');
      const req = mainEl.querySelector('#k3-req');
      const mEls = initBeads.map((b) => mainEl.querySelector(`#k3-m-${b.i}`));
      const t0 = performance.now();
      const tick = (now) => {
        const s = (now - t0) / 1000;
        arrow?.setAttribute('opacity', clamp01((s - 0.15) / 0.35).toFixed(3));
        initBeads.forEach((b, idx) => {
          const el = mEls[idx];
          if (!el) return;
          // Stagger right-half splits slightly after left-half moves so splitting 6 -> 3+3 is super clear!
          const delay = 0.25 + (idx % 6 >= 3 ? 0.25 : 0) + Math.floor(idx / 6) * 0.15;
          const p = easeIO(clamp01((s - delay) / 1.25));
          el.setAttribute('cx', (b.sx + (b.tx - b.sx) * p).toFixed(2));
          el.setAttribute('cy', (b.sy + (b.ty - b.sy) * p).toFixed(2));
        });
        const doneOp = clamp01((s - 1.9) / 0.38);
        rtitle?.setAttribute('opacity', doneOp.toFixed(3));
        req?.setAttribute('opacity', doneOp.toFixed(3));

        if (s < 2.35) {
          stepAnimRafId = requestAnimationFrame(tick);
        } else {
          stepAnimRafId = null;
          local.k3AnimDone = true;
        }
      };
      stepAnimRafId = requestAnimationFrame(tick);
    }

    mainEl.querySelectorAll('[data-k3]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k3Pick = b.dataset.k3;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(local.k3Pick),
      onCheck: () => {
        const ok = local.k3Pick === '除以 2';
        recordStepResult(6, ok);
        if (ok) {
          audio.correct();
          local.k3AnimDone = false;
          local.feedback = {
            ok: true,
            head: '✦ 积不变的规律',
            msg: '一个乘数乘一个非零数，另一个乘数除以相同的数，积不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '想一想排数变多后每排要放几个',
            msg: '总共还是 12 颗圆珠，排数从 2 排乘 2 变成 4 排，每排的个数应该乘 2 还是除以 2？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 7: ② 理知识 4/4 · 商不变（12 ÷ 3 = 4 -> 24 ÷ 6 = 4）
     初次只显示 12÷3=4（4组每组3颗）；答对后每组同步新增 3 颗成每组 6 颗、仍为 4 组
     ========================================================================== */
  function renderStep7K4Quot(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const done = locked && local.k4AnimDone;
    const grpXs = [9, 88, 167, 246];

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:10px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${locked ? 146 : 68}" role="img" aria-label="商不变的规律分组演示">
              <!-- Initial state: 12 ÷ 3 = 4 (4 groups of 3) -->
              <text x="160" y="18" font-size="17" font-weight="800" text-anchor="middle" fill="#172B46" class="num-font">12 ÷ 3 = 4</text>
              ${grpXs.map((gx) => `
                <rect x="${gx}" y="28" width="65" height="31" rx="5" fill="rgba(87,148,192,0.08)" stroke="#8DAEC4" stroke-width="1.1"/>
                <circle cx="${gx + 14}" cy="43.5" r="6.2" fill="#5794C0"/>
                <circle cx="${gx + 32}" cy="43.5" r="6.2" fill="#5794C0"/>
                <circle cx="${gx + 50}" cy="43.5" r="6.2" fill="#5794C0"/>
              `).join('')}

              ${locked ? `
                <!-- Bottom state: 24 ÷ 6 = 4 (same 4 groups, +3 beads simultaneously added to each!) -->
                <text id="k4-eq2" x="160" y="83" font-size="17" font-weight="800" text-anchor="middle" fill="#172B46" class="num-font" opacity="${done ? 1 : 0}">24 ÷ 6 = 4</text>
                ${grpXs.map((gx, gi) => `
                  <rect id="k4-box-${gi}" x="${gx}" y="94" width="65" height="${done ? 42 : 31}" rx="5" fill="rgba(87,148,192,0.08)" stroke="#8DAEC4" stroke-width="1.1"/>
                  <circle cx="${gx + 14}" cy="106" r="6.2" fill="#5794C0"/>
                  <circle cx="${gx + 32}" cy="106" r="6.2" fill="#5794C0"/>
                  <circle cx="${gx + 50}" cy="106" r="6.2" fill="#5794C0"/>
                  <g id="k4-add-${gi}" transform="translate(0,${done ? 0 : -14})" opacity="${done ? 1 : 0}">
                    <circle cx="${gx + 14}" cy="123" r="6.2" fill="#5794C0"/>
                    <circle cx="${gx + 32}" cy="123" r="6.2" fill="#5794C0"/>
                    <circle cx="${gx + 50}" cy="123" r="6.2" fill="#5794C0"/>
                  </g>
                `).join('')}
              ` : ''}
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">要让商不变，被除数乘 2，除数应该怎样变化？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['乘 2', '除以 2'].map((v) => {
              let cls = local.k4Pick === v ? 'selected' : '';
              if (checked && local.k4Pick === v) cls = v === '乘 2' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k4="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (locked && !local.k4AnimDone) {
      stopStepAnim();
      const boxes = grpXs.map((_, gi) => mainEl.querySelector(`#k4-box-${gi}`));
      const adds = grpXs.map((_, gi) => mainEl.querySelector(`#k4-add-${gi}`));
      const eq2 = mainEl.querySelector('#k4-eq2');
      const t0 = performance.now();
      const tick = (now) => {
        const s = (now - t0) / 1000;
        const growP = easeIO(clamp01((s - 0.3) / 0.55));
        boxes.forEach((b) => b?.setAttribute('height', (31 + 11 * growP).toFixed(2)));

        const addP = easeIO(clamp01((s - 0.7) / 0.95));
        adds.forEach((g) => {
          g?.setAttribute('opacity', clamp01(addP * 1.4).toFixed(3));
          g?.setAttribute('transform', `translate(0,${(-14 * (1 - addP)).toFixed(2)})`);
        });
        eq2?.setAttribute('opacity', clamp01((s - 1.65) / 0.38).toFixed(3));

        if (s < 2.15) {
          stepAnimRafId = requestAnimationFrame(tick);
        } else {
          stepAnimRafId = null;
          local.k4AnimDone = true;
        }
      };
      stepAnimRafId = requestAnimationFrame(tick);
    }

    mainEl.querySelectorAll('[data-k4]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k4Pick = b.dataset.k4;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(local.k4Pick),
      onCheck: () => {
        const ok = local.k4Pick === '乘 2';
        recordStepResult(7, ok);
        if (ok) {
          audio.correct();
          local.k4AnimDone = false;
          local.feedback = {
            ok: true,
            head: '✦ 商不变的规律',
            msg: '被除数和除数同时乘或除以相同的非零数，商不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '想一想怎样还是正好分成 4 组',
            msg: '总数从 12 颗乘 2 变成 24 颗，仍要分成 4 组，每组的颗数应该乘 2 还是除以 2？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 8: ③ 做练习 1/3 — ★☆☆ 补全等式（基础巩固）
     ========================================================================== */
  function renderStep8FillEquations(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s5Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.q1) nextKey = 's5q1';
      else if (!inp.q2) nextKey = 's5q2';
      else if (!inp.q3) nextKey = 's5q3';
      else if (!inp.q4) nextKey = 's5q4';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在空格中填入合适的数，使等式成立。</h1>

      <div class="duo-stage" style="gap:9px;">
        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>165 + 435 = 218 +</span>
            ${blankBtnHtml('s5q1', inp.q1, { locked, checked, isOk: inp.q1.trim() === '382', isNext: nextKey === 's5q1', minW: 62 })}
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>500 − 196 =</span>
            ${blankBtnHtml('s5q2', inp.q2, { locked, checked, isOk: inp.q2.trim() === '520', isNext: nextKey === 's5q2', minW: 62 })}
            <span>− 216</span>
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>49 ×</span>
            ${blankBtnHtml('s5q3', inp.q3, { locked, checked, isOk: inp.q3.trim() === '15', isNext: nextKey === 's5q3', minW: 54 })}
            <span>= 7 × 105</span>
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>384 ÷ 6 =</span>
            ${blankBtnHtml('s5q4', inp.q4, { locked, checked, isOk: inp.q4.trim() === '768', isNext: nextKey === 's5q4', minW: 62 })}
            <span>÷ 12</span>
          </div>
        </div>
      </div>
    `;

    const isReady = () => Boolean(inp.q1.trim() && inp.q2.trim() && inp.q3.trim() && inp.q4.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.q1.trim() === '382'
        && inp.q2.trim() === '520'
        && inp.q3.trim() === '15'
        && inp.q4.trim() === '768';
      recordStepResult(8, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 加减乘除 4 道等式全部命中！',
          msg: '和不变：435 − 53 = 382；差不变：500 + 20 = 520；积不变：105 ÷ 7 = 15；商不变：384 × 2 = 768！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的等式哦',
          msg: '先看清运算符号：加、乘反向变（一增一减 / 一乘一除），减、除同向变（同增同减 / 同乘同除）！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's5q1', () => local.s5Inputs.q1, (v) => { local.s5Inputs.q1 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5q2', () => local.s5Inputs.q2, (v) => { local.s5Inputs.q2 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5q3', () => local.s5Inputs.q3, (v) => { local.s5Inputs.q3 = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5q4', () => local.s5Inputs.q4, (v) => { local.s5Inputs.q4 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 9: ③ 做练习 2/3 — ★★☆ 运动会队列调整（答对后自动依次播放 60 名学生队列移动动画）
     严格绘制 60 名学生、统一服装色与同比例间距；最终保留 原队列 + 方案一 + 方案二 三组完整对比
     ========================================================================== */
  function renderStep9Formation(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const done = locked && local.s6AnimDone;
    const inp = local.s6Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.p1) nextKey = 's6p1';
      else if (!inp.p2) nextKey = 's6p2';
    }

    // Exact 60-student positions for all 3 formations (identical step=10.6px, rowStep=12.5px, identical icon scale!)
    const STEP_X = 10.6;
    const origX0 = 170 - (14 * STEP_X) / 2; // 95.8..244.2
    const p1X0 = 170 - (29 * STEP_X) / 2;   // 16.3..323.7 (clean left/right margin!)
    const p2X0 = 170 - (19 * STEP_X) / 2;   // 69.3..270.7

    const origPos = [];
    const p1Start = [];
    const p1End = [];
    const p2Start = [];
    const p2End = [];

    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 15; c += 1) {
        // Original: 4 rows × 15
        origPos.push({ x: origX0 + c * STEP_X, y: 50 + r * 12.5 });

        // Plan 1 starts as exact 4×15 in middle zone -> merges to 2×30!
        p1Start.push({ x: origX0 + c * STEP_X, y: 129 + r * 11.5 });
        const p1Row = r < 2 ? 0 : 1;
        const p1Col = (r % 2 === 0) ? c : (15 + c);
        p1End.push({ x: p1X0 + p1Col * STEP_X, y: 136 + p1Row * 12.5 });

        // Plan 2 starts fresh from original 4×15 in bottom zone -> splits Row 3 into 3 groups of 5 -> 3×20!
        p2Start.push({ x: origX0 + c * STEP_X, y: 204 + r * 11.5 });
        let p2Row = r;
        let p2Col = c;
        if (r === 3) {
          p2Row = Math.floor(c / 5);
          p2Col = 15 + (c % 5);
        }
        p2End.push({ x: p2X0 + p2Col * STEP_X, y: 206 + p2Row * 12.5 });
      }
    }

    const iconInner = svgStudentInner();
    const formationSvgHtml = locked ? `
      <div class="duo-method-card" style="padding:6px 7px;background:#FFFDF8;">
        <svg class="cr-svg" viewBox="0 0 340 274" role="img" aria-label="60名学生队列调整动画对比">
          <rect x="2" y="2" width="336" height="270" rx="9" fill="#E7EEE2" stroke="#BACAAF" stroke-width="1.2"/>
          <text x="170" y="20" font-size="12.5" font-weight="800" fill="#3C5944" text-anchor="middle">运动会表演队列</text>

          <!-- Original formation (always retained): 4 rows × 15 = 60 -->
          <text x="170" y="38" font-size="11" font-weight="700" fill="#3C5944" text-anchor="middle">原队列：4排，每排15人</text>
          ${origPos.map((p) => `<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})">${iconInner}</g>`).join('')}

          <line x1="18" y1="103" x2="322" y2="103" stroke="#BACAAF" stroke-width="1"/>

          <!-- Plan 1: 2 rows × 30 = 60 -->
          <text id="s6-p1-lbl" x="170" y="120" font-size="11" font-weight="700" fill="#3C5944" text-anchor="middle">
            ${done ? '方案一：2排，每排30人（15 × 4 = 30 × 2 = 60）' : '方案一：调整为 2 排…'}
          </text>
          <g id="s6-p1-group">
            ${p1Start.map((st, i) => {
              const p = done ? p1End[i] : st;
              return `<g id="s6-p1-${i}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})">${iconInner}</g>`;
            }).join('')}
          </g>

          <line x1="18" y1="172" x2="322" y2="172" stroke="#BACAAF" stroke-width="1"/>

          <!-- Plan 2: 3 rows × 20 = 60 (starts fresh from 4×15!) -->
          <text id="s6-p2-lbl" x="170" y="189" font-size="11" font-weight="700" fill="#3C5944" text-anchor="middle" opacity="${done ? 1 : 0}">
            ${done ? '方案二：3排，每排20人（15 × 4 = 20 × 3 = 60）' : '方案二：从原队列调整为 3 排…'}
          </text>
          <g id="s6-p2-group" opacity="${done ? 1 : 0}">
            ${p2Start.map((st, i) => {
              const p = done ? p2End[i] : st;
              return `<g id="s6-p2-${i}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})">${iconInner}</g>`;
            }).join('')}
          </g>

          <text id="s6-foot" x="170" y="262" font-size="12" font-weight="800" fill="#27815F" text-anchor="middle" opacity="${done ? 1 : 0}">参加表演的总人数始终是 60 人</text>
        </svg>
      </div>
    ` : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem" style="${locked ? 'font-size:14.5px;line-height:1.4;margin-bottom:4px;' : ''}">学校举行运动会，参加表演的同学原来站成 4 排，每排 15 人。老师需要根据场地大小调整队列，参加表演的总人数不变。</h1>

      <div class="duo-stage" style="gap:7px;padding-bottom:${locked ? '156px' : '0'};">
        ${locked ? `
          <div class="duo-method-card" style="flex-direction:row;align-items:center;justify-content:space-around;gap:8px;padding:7px 10px;flex-wrap:wrap;">
            <span class="num-font" style="font-size:13.5px;font-weight:800;color:#142845;"><strong style="color:#9A6616;">方案一：</strong>30 × <span style="color:#237A4B;">2</span> 排</span>
            <span style="color:#DFCFAF;">|</span>
            <span class="num-font" style="font-size:13.5px;font-weight:800;color:#142845;"><strong style="color:#9A6616;">方案二：</strong>20 × <span style="color:#237A4B;">3</span> 排</span>
          </div>
        ` : `
          <div class="duo-method-card" style="gap:12px;padding:12px;">
            <div style="display:flex;flex-direction:column;gap:5px;">
              <div style="font-size:13.5px;font-weight:700;color:#1E314B;">
                <strong style="color:#9A6616;">方案一：</strong>如果每排站 30 人，需要站几排？
              </div>
              <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:17px;font-weight:900;color:#142845;">
                <span>15 × 4 = 30 ×</span>
                ${blankBtnHtml('s6p1', inp.p1, { locked, checked, isOk: inp.p1.trim() === '2', isNext: nextKey === 's6p1', minW: 52 })}
                <span style="font-size:14px;font-weight:700;color:#516278;">排</span>
              </div>
            </div>

            <div style="height:1px;background:#EFE7D8;"></div>

            <div style="display:flex;flex-direction:column;gap:5px;">
              <div style="font-size:13.5px;font-weight:700;color:#1E314B;">
                <strong style="color:#9A6616;">方案二：</strong>如果每排站 20 人，需要站几排？
              </div>
              <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:17px;font-weight:900;color:#142845;">
                <span>15 × 4 = 20 ×</span>
                ${blankBtnHtml('s6p2', inp.p2, { locked, checked, isOk: inp.p2.trim() === '3', isNext: nextKey === 's6p2', minW: 52 })}
                <span style="font-size:14px;font-weight:700;color:#516278;">排</span>
              </div>
            </div>
          </div>
        `}

        ${formationSvgHtml}

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s6HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 思路提示：方案一可以直接用「积不变」——每排人数从 <span class="num-font">15</span> 乘 <span class="num-font">2</span> 变成 <span class="num-font">30</span>，排数就除以 <span class="num-font">2</span>；方案二也可以先算出总人数 <span class="num-font">15 × 4</span>，再看每排站 20 人能站几排！</div>`
              : `<button id="btn-s6-hint" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    if (locked && !local.s6AnimDone) {
      stopStepAnim();
      const p1Els = Array.from({ length: 60 }, (_, i) => mainEl.querySelector(`#s6-p1-${i}`));
      const p2Els = Array.from({ length: 60 }, (_, i) => mainEl.querySelector(`#s6-p2-${i}`));
      const p1Lbl = mainEl.querySelector('#s6-p1-lbl');
      const p2Grp = mainEl.querySelector('#s6-p2-group');
      const p2Lbl = mainEl.querySelector('#s6-p2-lbl');
      const foot = mainEl.querySelector('#s6-foot');
      const t0 = performance.now();

      const tick = (now) => {
        const s = (now - t0) / 1000;

        // Animation 1 (0.45s - 2.25s): Row 1 -> right of Row 0, Row 3 -> right of Row 2 -> 2×30!
        const a1Move = easeIO(clamp01((s - 0.45) / 1.45));
        for (let i = 0; i < 60; i += 1) {
          const el = p1Els[i];
          if (!el) continue;
          const r = Math.floor(i / 15);
          // Slight stagger: odd rows (moving to right) lift subtly as they glide into place
          const p = (r % 2 === 1) ? easeIO(clamp01((s - 0.45) / 1.35)) : easeIO(clamp01((s - 0.75) / 1.2));
          const x = p1Start[i].x + (p1End[i].x - p1Start[i].x) * p;
          const y = p1Start[i].y + (p1End[i].y - p1Start[i].y) * p;
          el.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
        }
        if (p1Lbl && s >= 2.0) {
          p1Lbl.textContent = '方案一：2排，每排30人（15 × 4 = 30 × 2 = 60）';
        }

        // Animation 2 (2.4s - 4.7s): starts fresh from 4×15 -> Row 3 splits into 3 groups of 5 -> 3×20!
        const p2Vis = clamp01((s - 2.3) / 0.35);
        p2Grp?.setAttribute('opacity', p2Vis.toFixed(3));
        p2Lbl?.setAttribute('opacity', p2Vis.toFixed(3));
        if (s >= 2.3) {
          for (let i = 0; i < 60; i += 1) {
            const el = p2Els[i];
            if (!el) continue;
            const r = Math.floor(i / 15);
            const c = i % 15;
            // Row 3 splits cleanly into 3 groups of 5 (group 0, 1, 2 staggered slightly!)
            const grpDelay = r === 3 ? (2.85 + Math.floor(c / 5) * 0.24) : 2.95;
            const p = easeIO(clamp01((s - grpDelay) / 1.15));
            const x = p2Start[i].x + (p2End[i].x - p2Start[i].x) * p;
            const y = p2Start[i].y + (p2End[i].y - p2Start[i].y) * p;
            el.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
          }
          if (p2Lbl && s >= 4.45) {
            p2Lbl.textContent = '方案二：3排，每排20人（15 × 4 = 20 × 3 = 60）';
          }
        }

        foot?.setAttribute('opacity', clamp01((s - 4.55) / 0.35).toFixed(3));

        if (s < 4.95) {
          stepAnimRafId = requestAnimationFrame(tick);
        } else {
          stepAnimRafId = null;
          local.s6AnimDone = true;
        }
      };
      stepAnimRafId = requestAnimationFrame(tick);
    }

    mainEl.querySelector('#btn-s6-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s6HintOpen = true;
      render();
    });

    const isReady = () => Boolean(inp.p1.trim() && inp.p2.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.p1.trim() === '2' && inp.p2.trim() === '3';
      recordStepResult(9, ok);
      if (ok) {
        audio.correct();
        local.s6AnimDone = false;
        local.feedback = {
          ok: true,
          head: '✦ 队列调整完美！2 排与 3 排',
          msg: '总人数不变（15 × 4 = 60 人）：方案一 30 × 2 = 60；方案二 20 × 3 = 60！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再算算两种方案的排数哦',
          msg: '总人数 15 × 4 = 60 人不变，看看 30 乘几等于 60，20 乘几等于 60？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's6p1', () => local.s6Inputs.p1, (v) => { local.s6Inputs.p1 = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's6p2', () => local.s6Inputs.p2, (v) => { local.s6Inputs.p2 = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 10: ③ 做练习 3/3 — ★★★ 神秘算式挑战（思维挑战，必做）
     ========================================================================== */
  function renderStep10MysteryChallenge(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s7Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.m1) nextKey = 's7m1';
      else if (!inp.m2) nextKey = 's7m2';
      else if (!inp.m3) nextKey = 's7m3';
      else if (!inp.m4) nextKey = 's7m4';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">○、△、◇、□ 分别代表数，同一种图形代表同一个数。已知下面两个等式成立：</h1>

      <div class="duo-stage" style="gap:9px;">
        <div class="duo-method-card" style="padding:10px 14px;background:#FBF7EE;border-color:#DFCFAF;gap:5px;align-items:center;">
          <div class="num-font" style="font-size:16px;font-weight:900;color:#142845;">○ + △ = 48 + 160</div>
          <div class="num-font" style="font-size:16px;font-weight:900;color:#142845;">◇ × □ = 27 × 33</div>
        </div>

        <div style="font-size:13.5px;font-weight:700;color:#3A4A60;">不用求出每个图形代表的数，根据上面的等式，在空格中填入合适的数。</div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:5px;font-size:15.5px;font-weight:800;color:#173257;">
            <span>○ + 19 + △ = 48 +</span>
            ${blankBtnHtml('s7m1', inp.m1, { locked, checked, isOk: inp.m1.trim() === '179', isNext: nextKey === 's7m1', minW: 58 })}
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:5px;font-size:15.5px;font-weight:800;color:#173257;">
            <span>○ +（△ − 16）=</span>
            ${blankBtnHtml('s7m2', inp.m2, { locked, checked, isOk: inp.m2.trim() === '32', isNext: nextKey === 's7m2', minW: 54 })}
            <span>+ 160</span>
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:5px;font-size:15.5px;font-weight:800;color:#173257;">
            <span>（◇ × □）÷ 9 =</span>
            ${blankBtnHtml('s7m3', inp.m3, { locked, checked, isOk: inp.m3.trim() === '3', isNext: nextKey === 's7m3', minW: 48 })}
            <span>× 33</span>
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:5px;font-size:15.5px;font-weight:800;color:#173257;">
            <span>◇ ×（□ × 3）= 27 ×</span>
            ${blankBtnHtml('s7m4', inp.m4, { locked, checked, isOk: inp.m4.trim() === '99', isNext: nextKey === 's7m4', minW: 54 })}
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s7HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 整体代换提示：把 <span class="num-font">○ + △</span> 看成一个整体（等于 <span class="num-font">48 + 160</span>），左边整体多加 19 或少减 16，右边只需把对应的那一个数同样加 19 或减 16；乘法同理，左边整体除以 9 或乘 3，右边把对应的乘数同样除以 9 或乘 3！</div>`
              : `<button id="btn-s7-hint" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s7-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s7HintOpen = true;
      render();
    });

    const isReady = () => Boolean(inp.m1.trim() && inp.m2.trim() && inp.m3.trim() && inp.m4.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.m1.trim() === '179'
        && inp.m2.trim() === '32'
        && inp.m3.trim() === '3'
        && inp.m4.trim() === '99';
      recordStepResult(10, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 思维挑战全通！太震撼的整体代换力！',
          msg: '160 + 19 = 179；48 − 16 = 32；27 ÷ 9 = 3；33 × 3 = 99。不用算出每个图形，也能直接驾驭整体等量变换！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再观察一下红框里的整体变化哦',
          msg: '把「○ + △」和「◇ × □」分别看成一个整体：左边整体怎么变，右边没写出来的那个数就要跟着做完全相同的运算！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's7m1', () => local.s7Inputs.m1, (v) => { local.s7Inputs.m1 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7m2', () => local.s7Inputs.m2, (v) => { local.s7Inputs.m2 = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7m3', () => local.s7Inputs.m3, (v) => { local.s7Inputs.m3 = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7m4', () => local.s7Inputs.m4, (v) => { local.s7Inputs.m4 = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     VICTORY SCREEN — Dark Mount Olympus Backdrop + 3D Spinning Swap Medal
     ========================================================================== */
  function finishLessonVictory() {
    stopStepAnim();
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete?.({
      templeId: 't03',
      lessonId: 't03-l4',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: local.challengeSolved
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=220');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.78) 0%, rgba(18,36,64,0.66) 100%);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('swap', 'u3l4')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第三单元第 04 课通关 · 《换数游戏》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《换数游戏》11 关全通，第三单元「等量代换」完美收官！</p>

          <div class="victory-stats">
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);">
              <div class="v-stat-num num-font">${local.correctCount}/${TOTAL_STEPS}</div>
              <div class="v-stat-label">首次答对</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);">
              <div class="v-stat-num num-font">+${earnedStars} ★</div>
              <div class="v-stat-label">智慧星星</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);">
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

    animTimers.push(setTimeout(() => startVictoryConfetti(container.querySelector('#victory-confetti-canvas')), 180));

    container.querySelector('#btn-v-home')?.addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-v-notes')?.addEventListener('click', openNotesModal);
  }

  /* ==========================================================================
     MAIN RENDER & SESSION INIT
     ========================================================================== */
  function render() {
    stopStepAnim();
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
              <div class="duo-topbar-unit">第三单元 · 等量代换</div>
              <div class="duo-topbar-lesson">第4课 · 换数游戏</div>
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
      case 0: renderStep0SumInvariant(mainEl, footerEl); break;
      case 1: renderStep1DiffInvariant(mainEl, footerEl); break;
      case 2: renderStep2ProdInvariant(mainEl, footerEl); break;
      case 3: renderStep3QuotInvariant(mainEl, footerEl); break;
      case 4: renderStep4K1Sum(mainEl, footerEl); break;
      case 5: renderStep5K2Diff(mainEl, footerEl); break;
      case 6: renderStep6K3Prod(mainEl, footerEl); break;
      case 7: renderStep7K4Quot(mainEl, footerEl); break;
      case 8: renderStep8FillEquations(mainEl, footerEl); break;
      case 9: renderStep9Formation(mainEl, footerEl); break;
      case 10: renderStep10MysteryChallenge(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  const session = createLessonSession({
    lessonId: 't03-l4',
    templeId: 't03',
    lessonTitle: '换数游戏',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '手工材料重新分配', '减法换数游戏', '印刷店入场券排版', '文具店里的价格',
      '理知识：和不变', '理知识：差不变', '理知识：积不变', '理知识：商不变',
      '补全等式', '运动会队列调整', '神秘算式挑战'
    ],
    local,
    onRender: () => { stopStepAnim(); render(); },
    onVictory: finishLessonVictory,
    onLeave: () => {
      stopCelebrationAnim();
      document.body.classList.add('olympus-dark-body');
      onBack?.();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    const keepStep = Math.min(local.step || 0, TOTAL_STEPS - 1);
    Object.assign(local, fresh, { step: keepStep });
  }

  if (ctx.previewVictory) {
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
    local.challengeSolved = true;
    renderVictory();
    return;
  }

  render();
}
