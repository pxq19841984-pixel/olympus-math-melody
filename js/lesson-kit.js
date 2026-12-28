// Shared UI & Session Kit for 《奥林匹斯数学冒险》 Lessons (Batch 1+)
// Keeps topbar, phase strip, keypad blank auto-advance, collapsible hints, notes modal,
// and unflattened 3D victory medal celebration 100% consistent across all lessons.

import { audio } from './audio.js?v=252';
import { keypad } from './keypad.js?v=233';
import { renderOrnateVictoryMedalSVG } from './olympus-svgs.js?v=230';

const GEOMETRIC_FW_COLORS = ['#3FE87F', '#59C8FF', '#F9CA4B', '#C47AFF', '#FF5AC8', '#FF8566'];

export function startVictoryConfetti(canvas, animState, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const state = animState || { rafId: null, timers: [] };
  stopAnimState(state);

  const embedded = Boolean(opts.embedded);
  const compact = opts.preset ? opts.preset === 'compact-lively' : true;
  const loop = opts.loop !== undefined ? Boolean(opts.loop) : !embedded;
  const withSound = opts.withSound !== false;
  const continuousSound = opts.continuousSound !== undefined ? Boolean(opts.continuousSound) : true;
  const chimeIntro = opts.chimeIntro !== undefined ? Boolean(opts.chimeIntro) : true;
  const startDelayMs = chimeIntro ? (opts.chimeDelayMs ?? 1550) : 0;
  if (withSound) {
    audio.preloadFireworkSfx();
    if (chimeIntro) audio.playConfettiChime(0.88);
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const getSize = () => {
    const w = embedded ? (canvas.clientWidth || 320) : window.innerWidth;
    const h = embedded ? (canvas.clientHeight || 200) : window.innerHeight;
    return { w: Math.max(120, w), h: Math.max(100, h) };
  };

  let { w: W, h: H } = getSize();
  const resize = () => {
    const sz = getSize();
    W = sz.w;
    H = sz.h;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const fireworks = [];
  let running = true;
  let colorCursor = 0;
  let pendingSpawns = 0;

  const spawnFirework = ({
    xRatio,
    yRatio,
    color = null,
    scale = embedded ? 0.68 : 1,
    depth = 'near',
    playSfx = false,
    pitchMul = 1,
    soundGain = 0.92
  }) => {
    if (!running || !canvas.isConnected) return;
    const depthScaleMul = depth === 'far' ? 0.72 : (depth === 'mid' ? 0.88 : 1.04);
    const depthAlphaMul = depth === 'far' ? 0.78 : (depth === 'mid' ? 0.92 : 1.0);
    const effScale = scale * depthScaleMul;
    const pan = (xRatio - 0.5) * 1.15;
    const tx = W * xRatio;
    const ty = H * yRatio;
    const riseDist = compact
      ? Math.min(H * (embedded ? 0.44 : 0.28), (embedded ? 86 : 165) * effScale)
      : Math.min(H * (embedded ? 0.56 : 0.42), (embedded ? 118 : 265) * effScale);
    const startY = Math.min(H + 10, ty + riseDist);
    const chosenColor = color || GEOMETRIC_FW_COLORS[colorCursor++ % GEOMETRIC_FW_COLORS.length];
    const riseDur = compact ? (300 + Math.random() * 55) : (360 + Math.random() * 65);
    const burstDur = compact ? (610 + Math.random() * 85) : (690 + Math.random() * 90);

    fireworks.push({
      tx,
      ty,
      startY,
      color: chosenColor,
      scale: effScale,
      depth,
      pan,
      alphaMul: depthAlphaMul,
      compact,
      t0: performance.now(),
      riseDur,
      burstDur,
      streakLen: (compact ? (16 + Math.random() * 4.5) : (26 + Math.random() * 8)) * effScale,
      popR: (compact ? (8.0 + Math.random() * 1.6) : (14.5 + Math.random() * 2.5)) * effScale,
      maxR: (compact ? (24 + Math.random() * 6) : (46 + Math.random() * 9)) * effScale,
      playSfx: withSound && playSfx,
      pitchMul,
      soundGain,
      burstFired: false
    });

    if (withSound && playSfx) {
      audio.fireworkLaunch(pitchMul, soundGain, { depth, pan });
    }
  };

  // Opening choreographed celebratory wave (with near/mid/far spatial depth layering!)
  const openingWave = compact
    ? (embedded
      ? [
          // Side-framed around centered 3D medal in embedded preview (ZERO medal overlap!)
          { delay: 0,    xRatio: 0.14, yRatio: 0.26, color: '#3FE87F', scale: 0.92, depth: 'near', pitchMul: 1.04 },
          { delay: 230,  xRatio: 0.86, yRatio: 0.24, color: '#59C8FF', scale: 0.90, depth: 'far',  pitchMul: 0.94 },
          { delay: 470,  xRatio: 0.21, yRatio: 0.60, color: '#F9CA4B', scale: 0.90, depth: 'mid',  pitchMul: 1.09 },
          { delay: 680,  xRatio: 0.81, yRatio: 0.56, color: '#FF5AC8', scale: 0.96, depth: 'near', pitchMul: 0.98 },
          { delay: 960,  xRatio: 0.11, yRatio: 0.44, color: '#C47AFF', scale: 0.88, depth: 'far',  pitchMul: 1.06 },
          { delay: 1180, xRatio: 0.89, yRatio: 0.40, color: '#FF8566', scale: 0.92, depth: 'mid',  pitchMul: 0.93 },
          { delay: 1460, xRatio: 0.18, yRatio: 0.20, color: '#59C8FF', scale: 0.96, depth: 'near', pitchMul: 1.02 }
        ]
      : [
          // Strictly framed in left/right sky margins (NEVER over the center 3D medal!), overlapping lively cadence
          { delay: 0,    xRatio: 0.15, yRatio: 0.14, color: '#3FE87F', scale: 0.96, depth: 'near', pitchMul: 1.05 },
          { delay: 200,  xRatio: 0.85, yRatio: 0.17, color: '#59C8FF', scale: 1.00, depth: 'far',  pitchMul: 0.95 },
          { delay: 420,  xRatio: 0.12, yRatio: 0.30, color: '#F9CA4B', scale: 0.90, depth: 'mid',  pitchMul: 1.10 },
          { delay: 590,  xRatio: 0.88, yRatio: 0.32, color: '#FF5AC8', scale: 0.96, depth: 'near', pitchMul: 0.99 },
          { delay: 840,  xRatio: 0.19, yRatio: 0.09, color: '#C47AFF', scale: 0.88, depth: 'far',  pitchMul: 1.06 },
          { delay: 1020, xRatio: 0.81, yRatio: 0.10, color: '#FF8566', scale: 0.92, depth: 'mid',  pitchMul: 0.93 },
          { delay: 1280, xRatio: 0.13, yRatio: 0.22, color: '#59C8FF', scale: 0.98, depth: 'near', pitchMul: 1.02 },
          { delay: 1460, xRatio: 0.87, yRatio: 0.25, color: '#3FE87F', scale: 0.95, depth: 'far',  pitchMul: 1.08 },
          { delay: 1740, xRatio: 0.16, yRatio: 0.37, color: '#F9CA4B', scale: 0.88, depth: 'mid',  pitchMul: 0.97 }
        ])
    : embedded
    ? [
        { delay: 0, xRatio: 0.16, yRatio: 0.28, color: '#3FE87F', scale: 0.66, depth: 'near', pitchMul: 1.05 },
        { delay: 290, xRatio: 0.84, yRatio: 0.26, color: '#59C8FF', scale: 0.70, depth: 'mid', pitchMul: 0.95 },
        { delay: 600, xRatio: 0.50, yRatio: 0.19, color: '#F9CA4B', scale: 0.74, depth: 'near', pitchMul: 1.12 },
        { delay: 940, xRatio: 0.22, yRatio: 0.58, color: '#C47AFF', scale: 0.60, depth: 'far', pitchMul: 0.98 },
        { delay: 1260, xRatio: 0.80, yRatio: 0.55, color: '#FF5AC8', scale: 0.62, depth: 'mid', pitchMul: 1.07 },
        { delay: 1620, xRatio: 0.35, yRatio: 0.22, color: '#FF8566', scale: 0.64, depth: 'far', pitchMul: 1.01 }
      ]
    : [
        { delay: 0, xRatio: 0.18, yRatio: 0.16, color: '#3FE87F', scale: 1.00, depth: 'near', pitchMul: 1.04 },
        { delay: 340, xRatio: 0.82, yRatio: 0.20, color: '#59C8FF', scale: 1.06, depth: 'mid', pitchMul: 0.94 },
        { delay: 700, xRatio: 0.50, yRatio: 0.11, color: '#F9CA4B', scale: 1.12, depth: 'near', pitchMul: 1.11 },
        { delay: 1100, xRatio: 0.13, yRatio: 0.38, color: '#C47AFF', scale: 0.92, depth: 'far', pitchMul: 0.97 },
        { delay: 1480, xRatio: 0.87, yRatio: 0.35, color: '#FF5AC8', scale: 0.95, depth: 'mid', pitchMul: 1.06 },
        { delay: 1920, xRatio: 0.27, yRatio: 0.14, color: '#FF8566', scale: 0.96, depth: 'far', pitchMul: 1.00 }
      ];

  pendingSpawns = openingWave.length;
  openingWave.forEach((w) => {
    state.timers.push(setTimeout(() => {
      pendingSpawns = Math.max(0, pendingSpawns - 1);
      spawnFirework({
        xRatio: w.xRatio,
        yRatio: w.yRatio,
        color: w.color,
        scale: w.scale,
        depth: w.depth || 'near',
        playSfx: true,
        pitchMul: w.pitchMul,
        soundGain: embedded ? 0.92 : 0.96
      });
    }, startDelayMs + w.delay));
  });

  // Continuous ambient loop (with near/mid/far depth audio whenever continuousSound is enabled!)
  if (loop) {
    const ambientZones = compact
      ? (embedded
        ? [
            { xMin: 0.08, xMax: 0.23, yMin: 0.16, yMax: 0.42 },
            { xMin: 0.77, xMax: 0.92, yMin: 0.16, yMax: 0.42 },
            { xMin: 0.09, xMax: 0.24, yMin: 0.45, yMax: 0.72 },
            { xMin: 0.76, xMax: 0.91, yMin: 0.45, yMax: 0.72 }
          ]
        : [
            // Strictly outer left & right margins — zero overlap with center medal!
            { xMin: 0.09, xMax: 0.21, yMin: 0.09, yMax: 0.22 },
            { xMin: 0.79, xMax: 0.91, yMin: 0.09, yMax: 0.22 },
            { xMin: 0.09, xMax: 0.19, yMin: 0.24, yMax: 0.39 },
            { xMin: 0.81, xMax: 0.91, yMin: 0.24, yMax: 0.39 },
            { xMin: 0.10, xMax: 0.22, yMin: 0.86, yMax: 0.94 },
            { xMin: 0.78, xMax: 0.90, yMin: 0.86, yMax: 0.94 }
          ])
      : [
          { xMin: 0.12, xMax: 0.32, yMin: 0.10, yMax: 0.24 },
          { xMin: 0.68, xMax: 0.88, yMin: 0.10, yMax: 0.26 },
          { xMin: 0.36, xMax: 0.64, yMin: 0.08, yMax: 0.16 },
          { xMin: 0.09, xMax: 0.18, yMin: 0.30, yMax: 0.52 },
          { xMin: 0.82, xMax: 0.91, yMin: 0.30, yMax: 0.52 },
          { xMin: 0.12, xMax: 0.30, yMin: 0.78, yMax: 0.90 },
          { xMin: 0.70, xMax: 0.88, yMin: 0.78, yMax: 0.90 }
        ];
    const depthCycle = ['near', 'far', 'mid', 'far', 'near', 'mid'];
    let zoneIdx = 0;
    let depthIdx = 0;
    const scheduleAmbient = () => {
      if (!running || !canvas.isConnected) return;
      const z = ambientZones[zoneIdx++ % ambientZones.length];
      const depth1 = depthCycle[depthIdx++ % depthCycle.length];
      spawnFirework({
        xRatio: z.xMin + Math.random() * (z.xMax - z.xMin),
        yRatio: z.yMin + Math.random() * (z.yMax - z.yMin),
        scale: (compact ? 0.88 : (embedded ? 0.58 : 0.84)) + Math.random() * 0.14,
        depth: depth1,
        pitchMul: 0.92 + Math.random() * 0.20,
        soundGain: 0.90,
        playSfx: continuousSound
      });
      if (compact && Math.random() < 0.52) {
        // Lively overlapping companion on the opposite flank with contrasting depth (near <-> far!)
        const z2 = ambientZones[zoneIdx++ % ambientZones.length];
        const depth2 = depth1 === 'near' ? 'far' : (depth1 === 'far' ? 'mid' : 'far');
        state.timers.push(setTimeout(() => {
          spawnFirework({
            xRatio: z2.xMin + Math.random() * (z2.xMax - z2.xMin),
            yRatio: z2.yMin + Math.random() * (z2.yMax - z2.yMin),
            scale: 0.84 + Math.random() * 0.14,
            depth: depth2,
            pitchMul: 0.90 + Math.random() * 0.22,
            soundGain: 0.85,
            playSfx: continuousSound
          });
        }, 170 + Math.random() * 120));
      }
      const nextWait = compact ? (440 + Math.random() * 240) : (860 + Math.random() * 440);
      state.timers.push(setTimeout(scheduleAmbient, nextWait));
    };
    state.timers.push(setTimeout(scheduleAmbient, startDelayMs + (compact ? (embedded ? 1750 : 2050) : 2800)));
  }

  const drawFirework = (fw, now) => {
    const elapsed = now - fw.t0;
    if (elapsed < 0) return true;

    // Phase 1: Vertical crisp rising streak
    if (elapsed < fw.riseDur) {
      const u = elapsed / fw.riseDur;
      const e = 1 - Math.pow(1 - u, 2.35);
      const headY = fw.startY + (fw.ty - fw.startY) * e;
      const tailLen = fw.streakLen * (1 - 0.76 * u * u);
      const alpha = Math.min(1, u * 4.5);

      ctx.save();
      ctx.globalAlpha = alpha * (fw.alphaMul ?? 1);
      ctx.strokeStyle = fw.color;
      ctx.lineWidth = (fw.compact ? 2.4 : 3.0) * fw.scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fw.tx, headY);
      ctx.lineTo(fw.tx, headY + tailLen);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    if (!fw.burstFired) {
      fw.burstFired = true;
      if (fw.playSfx) {
        audio.fireworkBurst(fw.soundGain, fw.pitchMul, { depth: fw.depth || 'near', pan: fw.pan || 0 });
      }
    }

    const p = (elapsed - fw.riseDur) / fw.burstDur;
    if (p >= 1) return false;

    ctx.save();
    ctx.strokeStyle = fw.color;
    ctx.fillStyle = fw.color;
    ctx.lineCap = 'round';

    // Phase 2: Instant flat solid circle pop + 4 tiny cardinal ticks (signature Duolingo pop frame)
    if (p < 0.16) {
      const k = p / 0.16;
      const popEase = Math.sin(Math.min(1, k) * Math.PI * 0.66) / Math.sin(Math.PI * 0.66);
      const r = fw.popR * (0.3 + 0.7 * popEase);
      ctx.globalAlpha = fw.alphaMul ?? 1;

      ctx.beginPath();
      ctx.arc(fw.tx, fw.ty, r, 0, Math.PI * 2);
      ctx.fill();

      const tickOut = r + (fw.compact ? 3.8 : 5.5) * fw.scale * k;
      const tickIn = Math.max(0, r * 0.78);
      ctx.lineWidth = (fw.compact ? 2.4 : 3.2) * fw.scale;
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(fw.tx + Math.cos(ang) * tickIn, fw.ty + Math.sin(ang) * tickIn);
        ctx.lineTo(fw.tx + Math.cos(ang) * tickOut, fw.ty + Math.sin(ang) * tickOut);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    // Phase 3 & 4: 8-ray alternating long/short rounded geometric starburst -> crisp tail contraction & dissolve
    const q = (p - 0.16) / 0.84;
    const outEase = 1 - Math.pow(1 - q, 3.0);
    const inEase = q < 0.1 ? 0 : Math.pow((q - 0.1) / 0.9, 1.85);
    const alpha = q > 0.78 ? Math.max(0, 1 - (q - 0.78) / 0.22) : 1;
    const lw = ((fw.compact ? 2.75 : 3.6) - (fw.compact ? 0.85 : 1.15) * Math.max(0, (q - 0.62) / 0.38)) * fw.scale;

    ctx.globalAlpha = alpha * (fw.alphaMul ?? 1);
    ctx.lineWidth = Math.max(1.2, lw);

    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const isCardinal = i % 2 === 0;
      const rayMax = isCardinal ? fw.maxR : fw.maxR * 0.74;
      const rOuter = fw.popR * 0.56 + (rayMax - fw.popR * 0.56) * outEase;
      const rInner = Math.min(rOuter, fw.popR * 0.40 + (rayMax - fw.popR * 0.40) * inEase);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);

      ctx.beginPath();
      ctx.moveTo(fw.tx + cos * rInner, fw.ty + sin * rInner);
      ctx.lineTo(fw.tx + cos * rOuter, fw.ty + sin * rOuter);
      ctx.stroke();
    }

    ctx.restore();
    return true;
  };

  const tick = (now) => {
    if (!running || !canvas.isConnected) {
      running = false;
      state.rafId = null;
      return;
    }
    ctx.clearRect(0, 0, W, H);
    for (let i = fireworks.length - 1; i >= 0; i -= 1) {
      if (!drawFirework(fireworks[i], now)) {
        fireworks.splice(i, 1);
      }
    }
    if (fireworks.length > 0 || pendingSpawns > 0 || loop) {
      state.rafId = requestAnimationFrame(tick);
    } else {
      state.rafId = null;
    }
  };

  state.rafId = requestAnimationFrame(tick);
}

export function stopAnimState(animState) {
  if (animState.rafId) {
    cancelAnimationFrame(animState.rafId);
    animState.rafId = null;
  }
  animState.timers.forEach((t) => clearTimeout(t));
  animState.timers = [];
  audio.stopVictoryAudio();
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
  fireworkPreset = null,
  onHome,
  onRestart = null,
  onNotes
}) {
  container.innerHTML = `
    <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=230');background-size:cover;background-position:center;overflow:hidden;">
      <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;" aria-hidden="true"></canvas>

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
  animState.timers.push(setTimeout(() => startVictoryConfetti(
    container.querySelector('#victory-confetti-canvas'),
    animState,
    fireworkPreset ? { preset: fireworkPreset } : {}
  ), 180));
  container.querySelector('#btn-v-home')?.addEventListener('click', () => {
    stopAnimState(animState);
    audio.tap();
    onHome();
  });
  if (typeof onRestart === 'function') {
    container.querySelector('#btn-v-restart')?.addEventListener('click', () => {
      stopAnimState(animState);
      audio.tap();
      onRestart();
    });
  }
  container.querySelector('#btn-v-notes')?.addEventListener('click', onNotes);
}
