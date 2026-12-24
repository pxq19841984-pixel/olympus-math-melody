// Reusable Post-Lesson God Monologue & Dynamic Knowledge Web Module
// First piloted in Unit 6 Lesson 1 (t07-l1) 《分一分（一）》 — reusable across all future lessons!
// Strictly follows §12:
// - Compact single-column deep-navy Olympus visual language (fits 375×667, 390×844, 375×600 cleanly)
// - Nodes & real math-relationship edges light up strictly in sync with god narration & stay permanently lit
// - Future nodes stay muted/unmastered and non-clickable
// - First-time mandatory lock: CTA shows "正在回顾，请观察…" until final cue finishes, then unlocks "完成本节"
// - Silent/audio-error fallback ensures completion never deadlocks; replay never re-locks CTA

import { audio } from './audio.js?v=202';
import { GOD_VOICE_PROFILES } from './lesson-intro.js?v=202';
import { narrationSync } from './narration-sync.js?v=202';

/**
 * Mount a reusable post-lesson God Monologue + Knowledge Web screen.
 * @param {HTMLElement} container
 * @param {Object} cfg
 * @param {string} cfg.god - key in GOD_VOICE_PROFILES (e.g. 'artemis')
 * @param {string} cfg.unitLabel - e.g. '第六单元 · 第1课'
 * @param {string} cfg.lessonTitle - e.g. '分一分（一）'
 * @param {string} [cfg.sceneTitle] - default '今天的数学发现'
 * @param {string} [cfg.studentName] - default 'Melody'
 * @param {boolean} [cfg.soundEnabled]
 * @param {boolean} [cfg.alreadyCompletedOnce] - review mode skips mandatory wait
 * @param {Object} cfg.graph - { centerTitle, centerSub, pastLeft, pastLeftEdge, pastRight, pastRightEdge, futures:[f1,f2,f3] }
 * @param {Array} cfg.cues - [{ id, text, audioUrl, dur, stage, subCues? }]
 * @param {Function} cfg.onBack - exit to map / lesson safely
 * @param {Function} cfg.onFinish - triggered when user taps unlocked "完成本节"
 * @param {Function} [cfg.onCompletedOnce] - callback persisted when first playthrough completes
 */
export function mountLessonOutro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.artemis;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const g = cfg.graph;
  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  // Cumulative visual reveal flags (once true, NEVER turn off during playthrough; reset only on explicit Replay)
  const vis = {
    center: unlocked,
    modelVisible: unlocked,
    onesLit: unlocked ? 3 : 0,
    quartersVisible: unlocked,
    quartersLit: unlocked ? 3 : 0,
    centerSub: unlocked,
    pastLeft: unlocked,
    pastLeftEdge: unlocked,
    pastRight: unlocked,
    pastRightEdge: unlocked,
    future1: unlocked,
    future2: unlocked,
    future3: unlocked,
    finalGlow: false
  };

  let curSubtitle = unlocked
    ? (cfg.cues[cfg.cues.length - 1]?.text || '')
    : (cfg.cues[0]?.text || '');
  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
          <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
          <span id="outro-voice-lbl">正在回顾</span>
        </button>
      </header>

      <main class="outro-main" id="outro-main">
        <div class="outro-god-strip">
          <div class="outro-god-avatar-wrap">
            <img class="outro-god-avatar" src="${god.godImg}" alt="${god.name}" draggable="false"/>
          </div>
          <div class="outro-god-meta">
            <div class="outro-god-name">${god.name}</div>
            <div class="outro-god-role">${god.title}</div>
          </div>
          <div class="outro-notice-chip" id="outro-notice-chip" style="display:none;"></div>
        </div>

        <div class="outro-web-card">
          <svg class="outro-web-svg" id="outro-web-svg" viewBox="0 0 320 272" role="img" aria-label="本课知识脉络图">
            <defs>
              <linearGradient id="outroGoldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FCE4A3"/>
                <stop offset="100%" stop-color="#C89B42"/>
              </linearGradient>
              <filter id="outroCenterGlow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="4" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            <!-- Subtle constellation guide rings -->
            <circle cx="160" cy="116" r="102" fill="none" stroke="rgba(191,214,242,0.08)" stroke-width="1"/>

            <!-- Past -> Center edges -->
            <g id="ow-edge-left" class="ow-elem ${vis.pastLeftEdge ? 'is-on' : ''}">
              <line x1="88" y1="48" x2="132" y2="90" stroke="#E5C06E" stroke-width="2.2" stroke-linecap="round" class="ow-draw-line"/>
              <rect x="78" y="59" width="46" height="17" rx="8.5" fill="#132542" stroke="#D9B15E" stroke-width="1"/>
              <text x="101" y="68" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="700" fill="#FCE5A8">${g.pastLeftEdge}</text>
            </g>
            <g id="ow-edge-right" class="ow-elem ${vis.pastRightEdge ? 'is-on' : ''}">
              <line x1="232" y1="48" x2="188" y2="90" stroke="#E5C06E" stroke-width="2.2" stroke-linecap="round" class="ow-draw-line"/>
              <rect x="192" y="59" width="54" height="17" rx="8.5" fill="#132542" stroke="#D9B15E" stroke-width="1"/>
              <text x="219" y="68" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="700" fill="#FCE5A8">${g.pastRightEdge}</text>
            </g>

            <!-- Center -> Future subtle edges (muted, non-interactive) -->
            <line id="ow-fedge-1" class="ow-elem ${vis.future1 ? 'is-on' : ''}" x1="126" y1="204" x2="62" y2="232" stroke="rgba(168,194,228,0.42)" stroke-width="1.35" stroke-dasharray="3 3"/>
            <line id="ow-fedge-2" class="ow-elem ${vis.future2 ? 'is-on' : ''}" x1="160" y1="204" x2="160" y2="232" stroke="rgba(168,194,228,0.42)" stroke-width="1.35" stroke-dasharray="3 3"/>
            <line id="ow-fedge-3" class="ow-elem ${vis.future3 ? 'is-on' : ''}" x1="194" y1="204" x2="258" y2="232" stroke="rgba(168,194,228,0.42)" stroke-width="1.35" stroke-dasharray="3 3"/>

            <!-- Top Row: Past Nodes -->
            <g id="ow-past-left" class="ow-elem ${vis.pastLeft ? 'is-on' : ''}">
              <rect x="26" y="16" width="114" height="34" rx="11" fill="rgba(22,45,80,0.92)" stroke="#E5C06E" stroke-width="1.5"/>
              <text x="83" y="33" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="800" fill="#FDF3D7">${g.pastLeft}</text>
            </g>
            <g id="ow-past-right" class="ow-elem ${vis.pastRight ? 'is-on' : ''}">
              <rect x="180" y="16" width="114" height="34" rx="11" fill="rgba(22,45,80,0.92)" stroke="#E5C06E" stroke-width="1.5"/>
              <text x="237" y="33" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="800" fill="#FDF3D7">${g.pastRight}</text>
            </g>

            <!-- Center Node: Current Lesson + Integrated Counting-Unit Micro Model -->
            <g id="ow-center" class="ow-elem ${vis.center ? 'is-on' : ''}">
              <rect id="ow-center-box" x="34" y="88" width="252" height="116" rx="15" fill="rgba(18,39,72,0.96)" stroke="url(#outroGoldGrad)" stroke-width="2"/>
              <text x="160" y="106" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="900" fill="#FFE8A8">${g.centerTitle}</text>
              <g id="ow-center-sub" class="ow-elem ${vis.centerSub ? 'is-on' : ''}">
                <rect x="108" y="117" width="104" height="18" rx="9" fill="rgba(245,205,112,0.18)" stroke="rgba(245,205,112,0.55)" stroke-width="1"/>
                <text x="160" y="126.5" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="800" fill="#F9DC8E">${g.centerSub}</text>
              </g>

              <!-- E2 Counting-unit visual comparison: EXACT same whole-unit width (W=64) for each "1" and for the 4-quarter bar! -->
              <g id="ow-unit-model" class="ow-elem ${vis.modelVisible ? 'is-on' : ''}">
                <!-- Row 1: 3 identical whole units, each W=64, H=18, gap=6 => x=52, 122, 192 -->
                <g id="ow-one-0" class="ow-unit-cell ${vis.onesLit >= 1 ? 'is-lit' : ''}">
                  <rect x="52" y="143" width="64" height="18" rx="3.5" fill="rgba(245,205,112,0.22)" stroke="#E5C06E" stroke-width="1.3"/>
                  <text x="84" y="152.5" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="800" fill="#FFE8A8">1</text>
                </g>
                <g id="ow-one-1" class="ow-unit-cell ${vis.onesLit >= 2 ? 'is-lit' : ''}">
                  <rect x="122" y="143" width="64" height="18" rx="3.5" fill="rgba(245,205,112,0.22)" stroke="#E5C06E" stroke-width="1.3"/>
                  <text x="154" y="152.5" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="800" fill="#FFE8A8">1</text>
                </g>
                <g id="ow-one-2" class="ow-unit-cell ${vis.onesLit >= 3 ? 'is-lit' : ''}">
                  <rect x="192" y="143" width="64" height="18" rx="3.5" fill="rgba(245,205,112,0.22)" stroke="#E5C06E" stroke-width="1.3"/>
                  <text x="224" y="152.5" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="800" fill="#FFE8A8">1</text>
                </g>
                <text id="ow-lbl-3" class="ow-elem ${vis.onesLit >= 3 ? 'is-on' : ''}" x="269" y="152.5" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="#FFE8A8">3</text>

                <!-- Row 2: 1 whole unit (EXACT W=64, x=52..116) split into 4 equal quarters (16px each) -->
                <g id="ow-q-group" class="ow-elem ${vis.quartersVisible ? 'is-on' : ''}">
                  <rect x="52" y="169" width="64" height="22" rx="3" fill="rgba(255,255,255,0.08)" stroke="#9CC2EC" stroke-width="1.25"/>
                  <rect id="ow-q-0" class="ow-q-cell ${vis.quartersLit >= 1 ? 'is-lit' : ''}" x="52" y="169" width="16" height="22" fill="#3B82F6" stroke="#CFE4FF" stroke-width="1"/>
                  <rect id="ow-q-1" class="ow-q-cell ${vis.quartersLit >= 2 ? 'is-lit' : ''}" x="68" y="169" width="16" height="22" fill="#3B82F6" stroke="#CFE4FF" stroke-width="1"/>
                  <rect id="ow-q-2" class="ow-q-cell ${vis.quartersLit >= 3 ? 'is-lit' : ''}" x="84" y="169" width="16" height="22" fill="#3B82F6" stroke="#CFE4FF" stroke-width="1"/>
                  <rect x="100" y="169" width="16" height="22" fill="rgba(255,255,255,0.06)" stroke="#9CC2EC" stroke-width="1"/>
                  <text x="128" y="180" text-anchor="start" dominant-baseline="central" font-size="10" font-weight="700" fill="#BFD8F8">3个四分之一 →</text>
                  <!-- Vertical fraction 3/4 -->
                  <g id="ow-lbl-34" class="ow-elem ${vis.quartersLit >= 3 ? 'is-on' : ''}">
                    <text x="218" y="173" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="900" fill="#93C5FD">3</text>
                    <line x1="210" y1="180" x2="226" y2="180" stroke="#93C5FD" stroke-width="1.3"/>
                    <text x="218" y="187.5" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="900" fill="#93C5FD">4</text>
                  </g>
                </g>
              </g>
            </g>

            <!-- Bottom Row: Future Nodes (muted, unmastered, non-clickable) -->
            <g id="ow-future-1" class="ow-elem ${vis.future1 ? 'is-on' : ''}">
              <rect x="20" y="232" width="84" height="30" rx="10" fill="rgba(255,255,255,0.05)" stroke="rgba(168,194,228,0.34)" stroke-width="1.15"/>
              <text x="62" y="247" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="rgba(205,221,242,0.72)">${g.futures[0]}</text>
            </g>
            <g id="ow-future-2" class="ow-elem ${vis.future2 ? 'is-on' : ''}">
              <rect x="118" y="232" width="84" height="30" rx="10" fill="rgba(255,255,255,0.05)" stroke="rgba(168,194,228,0.34)" stroke-width="1.15"/>
              <text x="160" y="247" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="rgba(205,221,242,0.72)">${g.futures[1]}</text>
            </g>
            <g id="ow-future-3" class="ow-elem ${vis.future3 ? 'is-on' : ''}">
              <rect x="216" y="232" width="84" height="30" rx="10" fill="rgba(255,255,255,0.05)" stroke="rgba(168,194,228,0.34)" stroke-width="1.15"/>
              <text x="258" y="247" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="rgba(205,221,242,0.72)">${g.futures[2]}</text>
            </g>
          </svg>
        </div>

        <div class="outro-subtitle-box" id="outro-subtitle-box" aria-live="polite">
          <div class="outro-subtitle-text" id="outro-subtitle-text">${curSubtitle}</div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? '完成本节' : '正在回顾，请观察…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const noticeChip = container.querySelector('#outro-notice-chip');
  const subTextEl = container.querySelector('#outro-subtitle-text');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');

  function setOn(id, on) {
    const el = container.querySelector(`#${id}`);
    if (el) el.classList.toggle('is-on', Boolean(on));
  }

  function setLit(id, on) {
    const el = container.querySelector(`#${id}`);
    if (el) el.classList.toggle('is-lit', Boolean(on));
  }

  function applyVis() {
    setOn('ow-center', vis.center);
    setOn('ow-unit-model', vis.modelVisible);
    setLit('ow-one-0', vis.onesLit >= 1);
    setLit('ow-one-1', vis.onesLit >= 2);
    setLit('ow-one-2', vis.onesLit >= 3);
    setOn('ow-lbl-3', vis.onesLit >= 3);
    setOn('ow-q-group', vis.quartersVisible);
    setLit('ow-q-0', vis.quartersLit >= 1);
    setLit('ow-q-1', vis.quartersLit >= 2);
    setLit('ow-q-2', vis.quartersLit >= 3);
    setOn('ow-lbl-34', vis.quartersLit >= 3);
    setOn('ow-center-sub', vis.centerSub);
    setOn('ow-past-left', vis.pastLeft);
    setOn('ow-edge-left', vis.pastLeftEdge);
    setOn('ow-past-right', vis.pastRight);
    setOn('ow-edge-right', vis.pastRightEdge);
    setOn('ow-future-1', vis.future1);
    setOn('ow-fedge-1', vis.future1);
    setOn('ow-future-2', vis.future2);
    setOn('ow-fedge-2', vis.future2);
    setOn('ow-future-3', vis.future3);
    setOn('ow-fedge-3', vis.future3);
    const box = container.querySelector('#ow-center-box');
    if (box) box.classList.toggle('ow-final-glow', vis.finalGlow);
  }

  function syncVoicePill() {
    if (!voiceBtn) return;
    voiceBtn.classList.toggle('is-playing', voiceMode === 'playing');
    voiceBtn.classList.toggle('is-needs-tap', voiceMode === 'blocked');
    if (voiceMode === 'playing') {
      voiceIco.innerHTML = '<span class="intro-eq-bars"><i></i><i></i><i></i></span>';
      voiceLbl.textContent = '正在解说';
    } else if (voiceMode === 'blocked') {
      voiceIco.innerHTML = '▶';
      voiceLbl.textContent = '点击播放讲解';
    } else if (voiceMode === 'silent' || voiceMode === 'fallback') {
      voiceIco.innerHTML = '字幕';
      voiceLbl.textContent = '图文回顾';
    } else {
      voiceIco.innerHTML = '↺';
      voiceLbl.textContent = '重听';
    }
    if (noticeChip) {
      if (voiceNotice && voiceMode === 'fallback') {
        noticeChip.style.display = 'inline-flex';
        noticeChip.textContent = voiceNotice;
      } else {
        noticeChip.style.display = 'none';
      }
    }
  }

  function syncFinishBtn() {
    if (!finishBtn) return;
    finishBtn.disabled = !unlocked;
    finishBtn.className = `duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}`;
    finishBtn.textContent = unlocked ? '完成本节' : '正在回顾，请观察…';
    if (restartBtn) restartBtn.style.display = unlocked ? '' : 'none';
  }

  function resetVisForReplay() {
    vis.center = false;
    vis.modelVisible = false;
    vis.onesLit = 0;
    vis.quartersVisible = false;
    vis.quartersLit = 0;
    vis.centerSub = false;
    vis.pastLeft = false;
    vis.pastLeftEdge = false;
    vis.pastRight = false;
    vis.pastRightEdge = false;
    vis.future1 = false;
    vis.future2 = false;
    vis.future3 = false;
    vis.finalGlow = false;
    applyVis();
  }

  function buildCues() {
    const raw = cfg.cues;
    return [
      {
        ...raw[0],
        postHoldMs: 600,
        onEnter: () => {
          vis.center = true;
          applyVis();
        }
      },
      {
        ...raw[1],
        postHoldMs: 650,
        onEnter: () => {
          vis.modelVisible = true;
          vis.onesLit = 1;
          applyVis();
        },
        subCues: [
          { ratio: 0.14, fn: () => { vis.onesLit = 2; applyVis(); } },
          { ratio: 0.27, fn: () => { vis.onesLit = 3; applyVis(); } },
          { ratio: 0.42, fn: () => { vis.quartersVisible = true; applyVis(); } },
          { ratio: 0.52, fn: () => { vis.quartersLit = 1; applyVis(); } },
          { ratio: 0.62, fn: () => { vis.quartersLit = 2; applyVis(); } },
          { ratio: 0.72, fn: () => { vis.quartersLit = 3; applyVis(); } },
          { ratio: 0.86, fn: () => { vis.centerSub = true; applyVis(); } }
        ]
      },
      {
        ...raw[2],
        postHoldMs: 600,
        onEnter: () => {
          vis.pastLeft = true;
          applyVis();
        },
        subCues: [
          { ratio: 0.24, fn: () => { vis.pastLeftEdge = true; applyVis(); } },
          { ratio: 0.52, fn: () => { vis.pastRight = true; applyVis(); } },
          { ratio: 0.72, fn: () => { vis.pastRightEdge = true; applyVis(); } }
        ]
      },
      {
        ...raw[3],
        postHoldMs: 600,
        onEnter: () => {
          vis.future1 = true;
          applyVis();
        },
        subCues: [
          { ratio: 0.34, fn: () => { vis.future2 = true; applyVis(); } },
          { ratio: 0.64, fn: () => { vis.future3 = true; applyVis(); } }
        ]
      },
      {
        ...raw[4],
        postHoldMs: 700,
        onEnter: () => {
          vis.finalGlow = true;
          applyVis();
        },
        onEnd: () => {
          vis.finalGlow = false;
          applyVis();
        }
      }
    ];
  }

  function startSequence(isReplay = false) {
    if (destroyed) return;
    if (isReplay) resetVisForReplay();
    narrationSync.run({
      cues: buildCues(),
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, cue, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        if (cue && subTextEl) {
          curSubtitle = cue.text;
          subTextEl.textContent = curSubtitle;
        }
        syncVoicePill();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') {
      narrationSync.retryBlockedPlay();
    } else {
      startSequence(true);
    }
  });

  container.querySelector('#btn-outro-back')?.addEventListener('click', () => {
    audio.tap();
    destroyed = true;
    narrationSync.stop();
    cfg.onBack?.();
  });

  finishBtn.addEventListener('click', () => {
    if (!unlocked) return;
    audio.tap();
    destroyed = true;
    narrationSync.stop();
    cfg.onFinish?.();
  });

  if (restartBtn && typeof cfg.onRestart === 'function') {
    restartBtn.addEventListener('click', () => {
      audio.tap();
      destroyed = true;
      narrationSync.stop();
      cfg.onRestart();
    });
  }

  applyVis();
  syncVoicePill();
  syncFinishBtn();

  // Auto-play on entry (on first-time, CTA stays locked until E5 finishes; on review, CTA stays unlocked)
  startSequence(false);

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}
