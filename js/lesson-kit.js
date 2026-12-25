// Shared UI & Session Kit for 《奥林匹斯数学冒险》 Lessons (Batch 1+)
// Keeps topbar, phase strip, keypad blank auto-advance, collapsible hints, notes modal,
// and unflattened 3D victory medal celebration 100% consistent across all lessons.

import { audio } from './audio.js?v=219';
import { keypad } from './keypad.js?v=219';
import { renderOrnateVictoryMedalSVG } from './olympus-svgs.js?v=219';

export function startVictoryConfetti(canvas, animState) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const COLORS = ['#F4D27B', '#FFE8A3', '#8CC4F5', '#7FE0B0', '#F59B82', '#FFFFFF'];
  const particles = [];
  const spawnBurst = (cx, cy, count, power) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2.2 + Math.random() * 6.5) * power * dpr;
      particles.push({
        x: cx * dpr, y: cy * dpr,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2 * dpr,
        size: (5 + Math.random() * 5.2) * dpr,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        life: 1,
        decay: 0.0075 + Math.random() * 0.006,
        isCircle: Math.random() < 0.28
      });
    }
  };
  const w = window.innerWidth;
  const h = window.innerHeight;
  spawnBurst(w * 0.5, h * 0.42, 65, 1.3);
  animState.timers.push(setTimeout(() => spawnBurst(w * 0.24, h * 0.55, 38, 0.9), 260));
  animState.timers.push(setTimeout(() => spawnBurst(w * 0.76, h * 0.55, 38, 0.9), 480));

  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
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
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.isCircle) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      }
      ctx.restore();
    }
    if (particles.length > 0) animState.rafId = requestAnimationFrame(tick);
    else animState.rafId = null;
  };
  animState.rafId = requestAnimationFrame(tick);
}

export function stopAnimState(animState) {
  if (animState.rafId) {
    cancelAnimationFrame(animState.rafId);
    animState.rafId = null;
  }
  animState.timers.forEach((t) => clearTimeout(t));
  animState.timers = [];
}

export function openNotesDialog(title, sectionsHtml) {
  audio.tap();
  keypad.close();
  const mr = document.getElementById('modal-root');
  if (!mr) return;
  mr.classList.remove('hidden');
  const close = () => {
    mr.classList.add('hidden');
    mr.innerHTML = '';
  };
  mr.innerHTML = `
    <div class="modal-card" style="max-width:520px;">
      <div class="modal-head">
        <h3>📖 本课笔记 · ${title}</h3>
        <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;color:#273447;line-height:1.62;">
        ${sectionsHtml}
      </div>
    </div>
  `;
  mr.querySelector('#btn-close-notes')?.addEventListener('click', () => {
    audio.tap();
    close();
  });
  mr.onclick = (e) => {
    if (e.target === mr) close();
  };
}

export function renderPhaseTabsHtml(step, totalSteps = 8, phaseCounts = null) {
  const [p1Total, p2Total, p3Total] = Array.isArray(phaseCounts) && phaseCounts.length === 3
    ? phaseCounts
    : [4, 1, Math.max(1, totalSteps - 5)];
  const p2Start = p1Total;
  const p3Start = p1Total + p2Total;
  const p1State = step >= p2Start ? 'is-done' : 'is-active';
  const p2State = step >= p3Start ? 'is-done' : (step >= p2Start ? 'is-active' : '');
  const p3State = step >= p3Start ? 'is-active' : '';
  const p1Cnt = step < p2Start ? `<span class="duo-phase-cnt">${step + 1}/${p1Total}</span>` : '';
  const p2Cnt = p2Total > 1 && step >= p2Start && step < p3Start
    ? `<span class="duo-phase-cnt">${step - p2Start + 1}/${p2Total}</span>`
    : '';
  const p3Cnt = step >= p3Start && step < totalSteps
    ? `<span class="duo-phase-cnt">${step - p3Start + 1}/${p3Total}</span>`
    : '';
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

export function renderLessonShell(container, { unitHeader, lessonSub, kpBanner, step, totalSteps = 8, phaseCounts = null, session, onBack, onNotes }) {
  container.innerHTML = `
    <div class="duo-shell">
      <header class="duo-topbar has-kp-banner">
        <div class="duo-topbar-row1">
          <div class="duo-topbar-left">
            <button class="duo-close-btn" id="btn-duo-close" type="button" aria-label="返回圣山地图">✕</button>
          </div>
          <div class="duo-topbar-titles">
            <div class="duo-topbar-unit">${unitHeader}</div>
            <div class="duo-topbar-lesson">${lessonSub}</div>
          </div>
          <div class="duo-topbar-right">
            <button class="duo-tool-btn is-compact" id="btn-duo-notes" type="button">笔记</button>
          </div>
        </div>
        <div class="duo-kp-banner">${kpBanner}</div>
      </header>
      ${renderPhaseTabsHtml(step, totalSteps, phaseCounts)}
      <main class="duo-main" id="duo-main"></main>
      <footer class="duo-footer" id="duo-footer"></footer>
    </div>
  `;
  container.querySelector('#btn-duo-close')?.addEventListener('click', () => {
    audio.tap();
    onBack();
  });
  container.querySelector('#btn-duo-notes')?.addEventListener('click', onNotes);
  const mainEl = container.querySelector('#duo-main');
  const footerEl = container.querySelector('#duo-footer');
  session.mountProgressNav(mainEl);
  return { mainEl, footerEl };
}

export function renderFooterBar(footerEl, { feedback, ready, missingMsg, onCheck, onContinue, onRetry }) {
  footerEl.className = `duo-footer ${feedback ? (feedback.ok ? 'is-correct' : 'is-wrong') : ''}`;
  if (feedback) {
    const ok = feedback.ok;
    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        <div class="duo-fb-head">${feedback.head}</div>
        <div class="duo-fb-msg">${feedback.msg}</div>
        <button class="duo-cta-btn ${ok ? 'is-ok' : 'is-retry'}" id="btn-duo-next" type="button">
          ${ok ? '继续' : '再试一次'}
        </button>
      </div>
    `;
    footerEl.querySelector('#btn-duo-next')?.addEventListener('click', () => {
      audio.tap();
      if (ok) onContinue();
      else onRetry();
    });
    return;
  }

  footerEl.innerHTML = `
    <div class="duo-footer-inner">
      ${!ready && missingMsg ? `<div style="font-size:11.5px;color:#7C8798;text-align:center;margin-bottom:4px;">${missingMsg}</div>` : ''}
      <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
    </div>
  `;
  const btn = footerEl.querySelector('#btn-duo-check');
  if (btn && ready) btn.onclick = onCheck;
}

export function syncCheckButton(container, ready, onCheck) {
  const btn = container.querySelector('#btn-duo-check');
  if (!btn) return;
  btn.disabled = !ready;
  btn.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
  btn.onclick = ready ? onCheck : null;
}

export function blankBtnHtml(key, val, { activeKey, locked, checked, isOk, isNext, minW = 54 }) {
  let cls = val ? '' : 'is-empty';
  if (checked) cls = isOk ? 'is-correct' : 'is-wrong';
  else if (activeKey === key) cls += ' is-active';
  else if (isNext && !val) cls += ' is-next-hint';
  return `<button class="duo-inline-blank num-font ${cls}" data-kb="${key}" type="button" style="min-width:${minW}px;" ${locked ? 'disabled' : ''}>${val || '?'}</button>`;
}

export function bindKeypadBlank(container, mainEl, local, key, getVal, setVal, { locked, maxLen = 3, onUpdate, onRender }) {
  if (locked) return;
  const el = mainEl.querySelector(`[data-kb="${key}"]`);
  if (!el) return;
  el.addEventListener('click', () => {
    audio.tap();
    local.activeBlankKey = key;
    local.feedback = null;
    onRender();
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
        onRender();
      }
    });
  });
}

export function renderCollapsibleHint(isOpen, hintText, btnId = 'btn-step-hint') {
  return `
    <div style="text-align:center;margin-top:2px;">
      ${isOpen
        ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 ${hintText}</div>`
        : `<button id="${btnId}" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
    </div>
  `;
}

// Unified Unflattened 3D Victory Celebration (matches ?medals=1 100% — zero backdrop-filter!)
export function renderVictoryScreen(container, {
  badgeKey,
  kickerText,
  studentName,
  subText,
  correctCount,
  totalSteps = 8,
  earnedStars = 3,
  earnedEnergy = 30,
  animState,
  onHome,
  onRestart = null,
  onNotes
}) {
  container.innerHTML = `
    <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=219');background-size:cover;background-position:center;overflow:hidden;">
      <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

      <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.78) 0%, rgba(18,36,64,0.66) 100%);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
        <div style="display:flex;justify-content:center;margin:0 auto 6px;">
          ${renderOrnateVictoryMedalSVG(badgeKey)}
        </div>
        <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">${kickerText}</div>
        <h2 class="victory-title">太棒了 ${studentName}！</h2>
        <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">${subText}</p>

        <div class="victory-stats">
          <div class="v-stat-box" style="background:rgba(255,255,255,0.08);">
            <div class="v-stat-num num-font">${correctCount}/${totalSteps}</div>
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
          ${typeof onRestart === 'function' ? `<button class="icon-pill" id="btn-v-restart" type="button" style="height:40px;justify-content:center;width:100%;">↺ 重新做本节</button>` : ''}
          <button class="icon-pill" id="btn-v-notes" type="button" style="height:40px;justify-content:center;width:100%;">📖 回看本课笔记</button>
        </div>
      </section>
    </div>
  `;
  animState.timers.push(setTimeout(() => startVictoryConfetti(container.querySelector('#victory-confetti-canvas'), animState), 180));
  container.querySelector('#btn-v-home')?.addEventListener('click', () => {
    audio.tap();
    onHome();
  });
  if (typeof onRestart === 'function') {
    container.querySelector('#btn-v-restart')?.addEventListener('click', () => {
      audio.tap();
      onRestart();
    });
  }
  container.querySelector('#btn-v-notes')?.addEventListener('click', onNotes);
}
