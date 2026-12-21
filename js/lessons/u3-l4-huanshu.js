// Unit 3 Lesson 4: 换数游戏（第三单元 · 等量代换）
// Strictly follows the user's finalized 8-screen specification:
// 0: ① 学例题 1/4 — 手工材料重新分配（和不变的规律：368 + 127 = [338] + 157，Melody & 乐乐卡通头像对话）
// 1: ① 学例题 2/4 — 减法换数游戏（差不变的规律：368 − 127 = [348] − 107，含可展开提示）
// 2: ① 学例题 3/4 — 印刷店的排版方案（积不变的规律：36 × 12 = [144] × 3，含默认收起「查看排版图示」）
// 3: ① 学例题 4/4 — 文具店里的价格（商不变的规律：36 ÷ 12 = [9] ÷ 3，极简无冗余卡片）
// 4: ② 理知识     — 归纳四种换数规律（4 组单选：加/减/乘/除，答案：A/B/A/B）
// 5: ③ 做练习 1/3 — ★☆☆ 补全等式（基础巩固：382、520、15、768）
// 6: ③ 做练习 2/3 — ★★☆ 运动会队列调整（生活应用：2 排、3 排，无冗余原队列卡片，含可展开提示）
// 7: ③ 做练习 3/3 — ★★★ 神秘算式挑战（思维挑战必做：179、32、3、99，含可展开提示）

import { audio } from '../audio.js?v=135';
import { createLessonSession } from '../lesson-session.js?v=135';
import { keypad } from '../keypad.js?v=135';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=135';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">和不变的规律</span>',
  '★ 知识点 2：<span class="kp-text-gold">差不变的规律</span>',
  '★ 知识点 3：<span class="kp-text-gold">积不变的规律</span>',
  '★ 知识点 4：<span class="kp-text-gold">商不变的规律</span>',
  '★ 理知识：归纳<span class="kp-text-gold">四种换数规律</span>',
  '★ 做练习 · ★☆☆ 补全等式（<span class="kp-text-gold">基础巩固</span>）',
  '★ 做练习 · ★★☆ 运动会队列调整（<span class="kp-text-gold">生活应用</span>）',
  '★ 做练习 · ★★★ 神秘算式挑战（<span class="kp-text-gold">思维挑战</span>）'
];

/* ============================================================================
   CARTOON CHIBI AVATARS — Melody (Girl) & 乐乐 (Boy)
   ============================================================================ */
function renderMelodyAvatarSVG() {
  return `
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" style="flex-shrink:0;border-radius:50%;box-shadow:0 2px 6px rgba(20,40,70,0.12);">
      <circle cx="32" cy="32" r="31" fill="#FDEBD2" stroke="#E5B96B" stroke-width="2"/>
      <!-- Cute twin buns -->
      <circle cx="15" cy="21" r="7.5" fill="#4A3228"/>
      <circle cx="49" cy="21" r="7.5" fill="#4A3228"/>
      <circle cx="15.5" cy="22" r="3" fill="#E67E66"/>
      <circle cx="48.5" cy="22" r="3" fill="#E67E66"/>
      <!-- Shoulders / dress -->
      <path d="M14 60 C16 48 23 44 32 44 C41 44 48 48 50 60 Z" fill="#E8846B"/>
      <path d="M25 45 Q32 51 39 45 L36 52 H28 Z" fill="#FFF7EB"/>
      <!-- Hair back & bangs -->
      <ellipse cx="32" cy="31" rx="18" ry="17" fill="#4A3228"/>
      <!-- Face -->
      <circle cx="32" cy="34" r="14" fill="#FFE0C2"/>
      <!-- Soft bangs -->
      <path d="M18 30 C20 20 26 17 32 17 C38 17 44 20 46 30 C42 25 37 24 32 25 C27 24 22 25 18 30 Z" fill="#4A3228"/>
      <!-- Eyes + sparkles -->
      <circle cx="26.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="37.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="25.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <circle cx="36.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <!-- Rosy cheeks & happy smile -->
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
      <!-- Shoulders / hoodie -->
      <path d="M14 60 C16 48 23 44 32 44 C41 44 48 48 50 60 Z" fill="#4A85BD"/>
      <path d="M26 45 Q32 50 38 45" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <!-- Ears -->
      <circle cx="17.5" cy="34.5" r="3.2" fill="#FAD7B8"/>
      <circle cx="46.5" cy="34.5" r="3.2" fill="#FAD7B8"/>
      <!-- Face -->
      <circle cx="32" cy="34" r="14" fill="#FFE0C2"/>
      <!-- Playful spiky boy hair -->
      <path d="M17 32 C17 20 23 14 33 14 C42 14 48 20 47 32 C45 26 42 24 38 25 C36 22 31 21 28 24 C24 23 20 26 17 32 Z" fill="#2E3B4E"/>
      <path d="M27 15 L31 10 L35 15" fill="#2E3B4E"/>
      <!-- Eyes + sparkles -->
      <circle cx="26.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="37.5" cy="34.5" r="2.2" fill="#231F20"/>
      <circle cx="25.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <circle cx="36.8" cy="33.7" r="0.8" fill="#FFFFFF"/>
      <!-- Rosy cheeks & cheerful grin -->
      <ellipse cx="22.5" cy="37.8" rx="2.6" ry="1.5" fill="#F49B8E" opacity="0.58"/>
      <ellipse cx="41.5" cy="37.8" rx="2.6" ry="1.5" fill="#F49B8E" opacity="0.58"/>
      <path d="M28 38.8 Q32 43 36 38.8" fill="none" stroke="#8C4A36" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
}

/* ============================================================================
   COLLAPSIBLE PRINT LAYOUT VISUAL (Step 2 — 积不变的规律)
   Shows 1 original sheet (12 tickets) = 4 new sheets (3 tickets each)
   ============================================================================ */
function renderPrintLayoutSVG(revealed = false) {
  const smallCells = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      smallCells.push(`<rect x="${12 + c * 26}" y="${10 + r * 20}" width="22" height="16" rx="3.5" fill="#DCEBFB" stroke="#7AAAD6" stroke-width="1.2"/>`);
    }
  }
  const oneNewSheet = `
    <svg viewBox="0 0 116 68" width="100%" style="display:block;" aria-hidden="true">
      <rect x="2" y="2" width="112" height="64" rx="7" fill="#FFFDF7" stroke="#C8A054" stroke-width="1.5"/>
      <rect x="8" y="8" width="100" height="15" rx="3.5" fill="#F2D9A2" stroke="#C89E4C" stroke-width="1.1"/>
      <rect x="8" y="26.5" width="100" height="15" rx="3.5" fill="#F2D9A2" stroke="#C89E4C" stroke-width="1.1"/>
      <rect x="8" y="45" width="100" height="15" rx="3.5" fill="#F2D9A2" stroke="#C89E4C" stroke-width="1.1"/>
    </svg>
  `;
  return `
    <div style="background:#FFFDF8;border:1.5px solid #E3D6BE;border-radius:14px;padding:12px 12px 10px;display:flex;flex-direction:column;align-items:center;gap:8px;">
      <div style="font-size:13px;font-weight:800;color:#285580;">原方案：1 张纸，印 12 张入场券</div>
      <svg viewBox="0 0 124 76" width="124" height="76" style="display:block;" aria-label="原方案1张纸印12张入场券">
        <rect x="2" y="2" width="120" height="72" rx="8" fill="#F5F9FD" stroke="#8EB3D6" stroke-width="1.5"/>
        ${smallCells.join('')}
      </svg>

      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;color:#B94A34;font-weight:800;">
        <span style="font-size:14px;line-height:1;">↓</span>
        <span style="font-size:12.5px;">同样印 12 张入场券</span>
      </div>

      <div style="font-size:13px;font-weight:800;color:#9A6616;">新方案：需要 4 张纸，每张印 3 张</div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,118px));gap:8px;width:100%;justify-content:center;" aria-label="新方案需要4张纸每张印3张">
        ${oneNewSheet}${oneNewSheet}${oneNewSheet}${oneNewSheet}
      </div>

      <div style="width:100%;height:1px;background:#EFE7D8;margin-top:2px;"></div>
      <div style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center;">
        <div>
          <div style="font-size:11.5px;color:#5D6A7D;margin-bottom:2px;">每张纸印的入场券数量</div>
          <div class="num-font" style="font-size:14px;font-weight:900;color:#B94A34;">12 ÷ 4 = 3</div>
        </div>
        <div>
          <div style="font-size:11.5px;color:#5D6A7D;margin-bottom:2px;">需要的纸张数量</div>
          <div class="num-font" style="font-size:14px;font-weight:900;color:#9A6616;">${revealed ? '36 × 4 = 144' : '36 × 4 = ？'}</div>
        </div>
      </div>
    </div>
  `;
}

/* ============================================================================
   MAIN LESSON MOUNTER
   ============================================================================ */
export function mountUnit3Lesson4Huanshu(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = {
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

    // Step 2: 36 * 12 = [144] * 3
    s2Ans: '',
    s2ShowDiagram: false,

    // Step 3: 36 / 12 = [9] / 3
    s3Ans: '',

    // Step 4: ② 理知识 (4 radio groups: add, sub, mul, div -> A, B, A, B)
    s4Picks: { add: null, sub: null, mul: null, div: null },

    // Step 5: ③ 做练习 1/3 (4 blanks: 382, 520, 15, 768)
    s5Inputs: { q1: '', q2: '', q3: '', q4: '' },

    // Step 6: ③ 做练习 2/3 (2 plans: 2, 3)
    s6Inputs: { p1: '', p2: '' },
    s6HintOpen: false,

    // Step 7: ③ 做练习 3/3 (4 mystery symbol blanks: 179, 32, 3, 99)
    s7Inputs: { m1: '', m2: '', m3: '', m4: '' },
    s7HintOpen: false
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
            <div>• <strong>和不变（加法）：</strong>一个加数加上几，另一个加数减去相同的数，和不变（<span class="num-font">368 + 127 = 338 + 157</span>）。</div>
            <div>• <strong>积不变（乘法）：</strong>一个乘数乘非零数，另一个乘数除以同一个数，积不变（<span class="num-font">36 × 12 = 144 × 3</span>）。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">同向变化（两个数同时变大或变小）</div>
            <div>• <strong>差不变（减法）：</strong>被减数和减数同时加上或减去相同的数，差不变（<span class="num-font">368 − 127 = 348 − 107</span>）。</div>
            <div>• <strong>商不变（除法）：</strong>被除数和除数同时乘或除以同一个非零数，商不变（<span class="num-font">36 ÷ 12 = 9 ÷ 3</span>）。</div>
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
    session.advanceNext();
  }

  function leaveLesson() {
    stopCelebrationAnim();
    session.leave();
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1State = s > 3 ? 'is-done' : 'is-active';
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
     STEP 1 (index 0): 知识点 1 · 和不变的规律（手工材料重新分配）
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
     STEP 2 (index 1): 知识点 2 · 差不变的规律（减法换数游戏）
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
     STEP 3 (index 2): 知识点 3 · 积不变的规律（印刷店的排版方案）
     ========================================================================== */
  function renderStep2ProdInvariant(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const isNext = !checked && !locked && !local.activeBlankKey && !local.s2Ans;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">印刷店要制作一批活动入场券。原计划每张纸印 12 张入场券，需要 36 张纸。现在要把入场券的尺寸放大，每张纸只能印 3 张。入场券的总数不变，需要多少张纸？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:9px;align-items:center;">
          <div style="font-size:13.5px;font-weight:700;color:#3A4A60;">根据入场券总数不变的条件，补全等式。</div>
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:18px;font-weight:900;color:#142845;padding:4px 0;">
            <span>36 × 12 =</span>
            ${blankBtnHtml('s2a', local.s2Ans, { locked, checked, isOk: local.s2Ans.trim() === '144', isNext, minW: 66 })}
            <span>× 3</span>
          </div>
        </div>

        <div style="text-align:center;">
          <button id="btn-s2-diag" type="button" style="font-size:13px;font-weight:700;color:#8D601A;padding:5px 14px;border-radius:999px;background:#FAF3E4;border:1px solid #DFCCA4;">
            ${local.s2ShowDiagram ? '▲ 收起排版图示' : '📐 查看排版图示'}
          </button>
        </div>
        ${local.s2ShowDiagram ? renderPrintLayoutSVG(locked) : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s2-diag')?.addEventListener('click', () => {
      audio.tap();
      local.s2ShowDiagram = !local.s2ShowDiagram;
      render();
    });

    const isReady = () => Boolean(local.s2Ans.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s2Ans.trim() === '144';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太聪明了！36 × 12 = 144 × 3',
          msg: '积不变的规律：每张纸印的张数从 12 除以 4 变成 3，总数不变，纸张数就要乘 4：36 × 4 = 144（张），总数都是 432 张！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想想 12 变成 3 缩小了几倍哦',
          msg: '12 除以几等于 3？每张纸印的变少了，需要的纸张数要变多还是变少？（可以点「查看排版图示」直观理解）'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's2a', () => local.s2Ans, (v) => { local.s2Ans = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 4 (index 3): 知识点 4 · 商不变的规律（文具店里的价格，无冗余图片卡片）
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
     STEP 5 (index 4): ② 理知识 · 归纳四种换数规律（4 组单选，答案 A / B / A / B）
     ========================================================================== */
  function renderStep4RulesSummary(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s4Picks;

    const groups = [
      {
        key: 'add',
        q: '在加法换数游戏中，要使和不变，两个加数应该怎样变化？',
        expected: 'A',
        opts: [
          { id: 'A', text: '一个加数加上几，另一个加数减去相同的数。' },
          { id: 'B', text: '两个加数同时加上或同时减去相同的数。' }
        ]
      },
      {
        key: 'sub',
        q: '在减法换数游戏中，要使差不变，被减数和减数应该怎样变化？',
        expected: 'B',
        opts: [
          { id: 'A', text: '一个数增加几，另一个数减少相同的数。' },
          { id: 'B', text: '被减数和减数同时加上或同时减去相同的数。' }
        ]
      },
      {
        key: 'mul',
        q: '在乘法换数游戏中，要使积不变，两个乘数应该怎样变化？',
        expected: 'A',
        opts: [
          { id: 'A', text: '一个乘数乘一个非零数，另一个乘数除以这个数。' },
          { id: 'B', text: '两个乘数同时乘或同时除以同一个非零数。' }
        ]
      },
      {
        key: 'div',
        q: '在除法换数游戏中，要使商不变，被除数和除数应该怎样变化？',
        expected: 'B',
        opts: [
          { id: 'A', text: '一个数乘一个非零数，另一个数除以这个数。' },
          { id: 'B', text: '被除数和除数同时乘或同时除以同一个非零数。' }
        ]
      }
    ];

    const radioCls = (cur, id, expected) => {
      if (checked) {
        if (id === expected && cur === expected) return 'correct';
        if (id === cur && id !== expected) return 'wrong';
      } else if (cur === id) return 'selected';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">选择正确的换数规律。</h1>

      <div class="duo-stage" style="gap:9px;">
        ${groups.map((g) => `
          <div class="duo-method-card" style="gap:8px;padding:11px 13px;">
            <div style="font-size:13.5px;font-weight:800;color:#172B46;line-height:1.45;">${g.q}</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${g.opts.map((o) => `
                <button class="u3-radio-opt ${radioCls(p[g.key], o.id, g.expected)}" data-s4="${g.key}:${o.id}" type="button" style="width:100%;border-radius:11px;padding:8px 11px;text-align:left;line-height:1.4;font-size:13px;" ${locked ? 'disabled' : ''}>
                  <span class="u3-radio-dot"></span><span>${o.text}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    mainEl.querySelectorAll('[data-s4]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const [k, v] = b.dataset.s4.split(':');
        local.s4Picks[k] = v;
        local.feedback = null;
        render();
      });
    });

    const ready = Boolean(p.add && p.sub && p.mul && p.div);
    renderFooter(footerEl, {
      ready,
      onCheck: () => {
        const ok = p.add === 'A' && p.sub === 'B' && p.mul === 'A' && p.div === 'B';
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 四大换数规律全部打通！已收录进笔记',
            msg: '加法和乘法是“反向变”（一增一减和不变、一乘一除积不变）；减法和除法是“同向变”（同增同减差不变、同乘同除商不变）！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再区分一下“反向变”和“同向变”哦',
            msg: '可以代入刚才例题里的算式验算一下：368+127=338+157、368−127=348−107、36×12=144×3、36÷12=9÷3！'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 6 (index 5): ③ 做练习 1/3 — ★☆☆ 补全等式（基础巩固）
     ========================================================================== */
  function renderStep5FillEquations(mainEl, footerEl) {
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
      recordStepResult(5, ok);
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
     STEP 7 (index 6): ③ 做练习 2/3 — ★★☆ 运动会队列调整（生活应用，无原队列卡片）
     ========================================================================== */
  function renderStep6Formation(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s6Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.p1) nextKey = 's6p1';
      else if (!inp.p2) nextKey = 's6p2';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校举行运动会，参加表演的同学原来站成 4 排，每排 15 人。老师需要根据场地大小调整队列，参加表演的总人数不变。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:12px;">
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div style="font-size:14px;font-weight:700;color:#1E314B;">
              <strong style="color:#9A6616;">方案一：</strong>如果每排站 30 人，需要站几排？
            </div>
            <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:17.5px;font-weight:900;color:#142845;">
              <span>15 × 4 = 30 ×</span>
              ${blankBtnHtml('s6p1', inp.p1, { locked, checked, isOk: inp.p1.trim() === '2', isNext: nextKey === 's6p1', minW: 54 })}
              <span style="font-size:14px;font-weight:700;color:#516278;">排</span>
            </div>
          </div>

          <div style="height:1px;background:#EFE7D8;"></div>

          <div style="display:flex;flex-direction:column;gap:7px;">
            <div style="font-size:14px;font-weight:700;color:#1E314B;">
              <strong style="color:#9A6616;">方案二：</strong>如果每排站 20 人，需要站几排？
            </div>
            <div class="num-font" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:17.5px;font-weight:900;color:#142845;">
              <span>15 × 4 = 20 ×</span>
              ${blankBtnHtml('s6p2', inp.p2, { locked, checked, isOk: inp.p2.trim() === '3', isNext: nextKey === 's6p2', minW: 54 })}
              <span style="font-size:14px;font-weight:700;color:#516278;">排</span>
            </div>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s6HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 思路提示：方案一可以直接用「积不变」——每排人数从 <span class="num-font">15</span> 乘 <span class="num-font">2</span> 变成 <span class="num-font">30</span>，排数就除以 <span class="num-font">2</span>；方案二也可以先算出总人数 <span class="num-font">15 × 4</span>，再看每排站 20 人能站几排！</div>`
              : `<button id="btn-s6-hint" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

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
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 队列调整完美！2 排与 3 排',
          msg: '总人数不变（15 × 4 = 60 人）：方案一 30 × 2 = 60（每排人数 × 2，排数 ÷ 2）；方案二 20 × 3 = 60！'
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
     STEP 8 (index 7): ③ 做练习 3/3 — ★★★ 神秘算式挑战（思维挑战，必做）
     ========================================================================== */
  function renderStep7MysteryChallenge(mainEl, footerEl) {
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
      recordStepResult(7, ok);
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
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=135');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('swap', 'u3l4')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第三单元第 04 课通关 · 《换数游戏》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《换数游戏》8 关全通，第三单元「等量代换」完美收官！</p>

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

    startVictoryConfetti(container.querySelector('#victory-confetti-canvas'));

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
      case 4: renderStep4RulesSummary(mainEl, footerEl); break;
      case 5: renderStep5FillEquations(mainEl, footerEl); break;
      case 6: renderStep6Formation(mainEl, footerEl); break;
      case 7: renderStep7MysteryChallenge(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  const session = createLessonSession({
    lessonId: 't03-l4',
    templeId: 't03',
    totalSteps: TOTAL_STEPS,
    local,
    onRender: render,
    onVictory: finishLessonVictory,
    onLeave: () => {
      document.body.classList.add('olympus-dark-body');
      onBack?.();
    }
  });

  if (ctx.previewVictory) {
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
    local.challengeSolved = true;
    renderVictory();
    return;
  }

  render();
}
