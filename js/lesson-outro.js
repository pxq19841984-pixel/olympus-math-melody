// Post-Lesson 4-Act Visual Math Micro-Animation Module
// Clean full-height stage: NO duplicate god avatar strip, NO bottom subtitle box, NO dense knowledge web.
// Strictly follows the 4-Act voice-driven progression:
// - Act 1 (outro_m1): 整数 3 (3 equal 68x68 golden unit squares lighting 1->2->3 -> "3个一，就是 3")
// - Act 2 (outro_m2a/b/c): 分数 3/4 (1 SAME-SIZE 68x68 square split into 2x2 quarters -> 1->2->3 lit -> "3个四分之一，就是 3/4" -> core takeaway pill)
// - Act 3 (outro_m3a -> outro_m3b): Brief sequential visual reviews (平均分 4 apples on 2 plates -> 统一的单位 ruler + unit square grid)
// - Act 4 (outro_m4): Return to core comparison + 3 sequential unlinked soft future pills (小数 / 分数运算 / 比例) -> unlock "完成本课"

import { audio } from './audio.js?v=210';
import { GOD_VOICE_PROFILES } from './lesson-intro.js?v=210';
import { narrationSync } from './narration-sync.js?v=210';

export function mountLessonOutro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.artemis;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';
  const futures = Array.isArray(cfg.futures) && cfg.futures.length >= 3
    ? cfg.futures
    : ['小数', '分数运算', '比例'];

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && Array.isArray(cfg.cues)) {
    narrationSync.preload(cfg.cues.map((c) => c.audioUrl).filter(Boolean));
  }

  // Visual micro-animation state
  const vis = {
    act: unlocked ? 4 : 1, // 1 | 2 | 3a | 3b | 4
    onesLit: unlocked ? 3 : 0,
    onesConcl: unlocked,
    showFracRow: unlocked,
    quartersCut: unlocked,
    quartersLit: unlocked ? 3 : 0,
    quartersConcl: unlocked,
    takeawayOn: unlocked,
    showFutures: unlocked,
    future1: unlocked,
    future2: unlocked,
    future3: unlocked,
    keystoneGlow: false
  };

  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');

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
          <span id="outro-voice-lbl">正在解说</span>
        </button>
      </header>

      <main class="outro-micro-main" id="outro-main">
        <div class="outro-micro-stage" id="outro-micro-stage">

          <!-- ACT 1, ACT 2 & ACT 4: Core Comparison Stage (整数 3 vs 分数 3/4) -->
          <div class="outro-act-pane ${vis.act === 1 || vis.act === 2 || vis.act === 4 ? 'is-active' : ''}" id="outro-pane-core">
            <svg class="outro-micro-svg" viewBox="0 0 320 250" role="img" aria-label="从整数到分数：计数单位的视觉对比">
              <defs>
                <linearGradient id="omGoldSq" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#FCE49C"/>
                  <stop offset="100%" stop-color="#D49B32"/>
                </linearGradient>
                <linearGradient id="omBlueQ" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#60A5FA"/>
                  <stop offset="100%" stop-color="#2563EB"/>
                </linearGradient>
              </defs>

              <!-- Upper section: 我们熟悉的整数 -->
              <text x="160" y="13" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="800" fill="#F4D896">我们熟悉的整数</text>

              <!-- 3 identical 68x68 golden unit squares (x = 36, 126, 216; y = 26) -->
              ${[36, 126, 216].map((sx, idx) => `
                <g id="om-one-${idx}" class="outro-sq-unit ${vis.onesLit >= idx + 1 ? 'is-lit' : ''}">
                  <rect x="${sx}" y="26" width="68" height="68" rx="8" fill="url(#omGoldSq)" stroke="#FFF2C6" stroke-width="1.8"/>
                  <text x="${sx + 34}" y="61" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="900" fill="#172A46">1</text>
                </g>
              `).join('')}

              <!-- Equation revealed ONLY after "一个一、两个一、三个一" -->
              <text id="om-ones-concl" class="outro-fade-el ${vis.onesConcl ? 'is-on' : ''}" x="160" y="114" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="900" fill="#FFE8A8">3个一，就是 3</text>

              <!-- Lower section: 今天认识的分数 (1 square of EXACT SAME 68x68 size!) -->
              <g id="om-frac-row" class="outro-fade-el ${vis.showFracRow ? 'is-on' : ''}">
                <line x1="28" y1="131" x2="292" y2="131" stroke="rgba(191,214,242,0.2)" stroke-width="1" stroke-dasharray="4 4"/>
                <text x="160" y="146" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="800" fill="#93C5FD">今天认识的分数</text>

                <!-- Base whole square: EXACT SAME 68x68 size (x=36..104, y=160..228), aligned with 1st golden square above! -->
                <rect x="36" y="160" width="68" height="68" rx="6" fill="rgba(147,197,253,0.12)" stroke="#93C5FD" stroke-width="1.8"/>

                <!-- 2x2 田字格 quarters (each 34x34): Q0(TL), Q1(TR), Q2(BL) light up sequentially -->
                <rect id="om-q-0" class="outro-q-cell ${vis.quartersLit >= 1 ? 'is-lit' : ''}" x="36" y="160" width="34" height="34" rx="2" fill="url(#omBlueQ)"/>
                <rect id="om-q-1" class="outro-q-cell ${vis.quartersLit >= 2 ? 'is-lit' : ''}" x="70" y="160" width="34" height="34" rx="2" fill="url(#omBlueQ)"/>
                <rect id="om-q-2" class="outro-q-cell ${vis.quartersLit >= 3 ? 'is-lit' : ''}" x="36" y="194" width="34" height="34" rx="2" fill="url(#omBlueQ)"/>

                <!-- 2x2 cross cut lines + crisp vertical 1/4 inside all 4 quarters -->
                <g id="om-q-cuts" class="outro-fade-el ${vis.quartersCut ? 'is-on' : ''}">
                  <line x1="70" y1="160" x2="70" y2="228" stroke="#E0F2FE" stroke-width="1.6"/>
                  <line x1="36" y1="194" x2="104" y2="194" stroke="#E0F2FE" stroke-width="1.6"/>
                  <rect x="36" y="160" width="68" height="68" rx="6" fill="none" stroke="#93C5FD" stroke-width="1.8"/>
                  ${[
                    [53, 177], [87, 177],
                    [53, 211], [87, 211]
                  ].map(([qx, qy]) => `
                    <text x="${qx}" y="${qy - 6.5}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="#F8FAFC">1</text>
                    <line x1="${qx - 6}" y1="${qy}" x2="${qx + 6}" y2="${qy}" stroke="#F8FAFC" stroke-width="1.2"/>
                    <text x="${qx}" y="${qy + 7.5}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="#F8FAFC">4</text>
                  `).join('')}
                </g>

                <!-- Right-side conclusion: 3个四分之一，就是 3/4 -->
                <g id="om-q-concl" class="outro-fade-el ${vis.quartersConcl ? 'is-on' : ''}">
                  <text x="122" y="194" text-anchor="start" dominant-baseline="central" font-size="14.5" font-weight="900" fill="#DBEAFE">3个四分之一，就是</text>
                  <g transform="translate(274, 194)">
                    <text x="0" y="-11" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="900" fill="#93C5FD">3</text>
                    <line x1="-11" y1="0" x2="11" y2="0" stroke="#93C5FD" stroke-width="2.2" stroke-linecap="round"/>
                    <text x="0" y="12" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="900" fill="#93C5FD">4</text>
                  </g>
                </g>
              </g>
            </svg>

            <!-- Golden core takeaway pill -->
            <div class="outro-takeaway-pill ${vis.takeawayOn ? 'is-on' : ''}" id="om-takeaway">
              数数的方法没有变，只是换了一种计数单位
            </div>

            <!-- Act 4 ONLY: 3 sequential soft future pills (NO lines, NO arrows, NO pre-teaching) -->
            <div class="outro-future-row" id="om-future-row" style="display:${vis.showFutures ? 'flex' : 'none'};">
              <span class="outro-future-pill ${vis.future1 ? 'is-on' : ''}" id="om-fut-1">${futures[0]}</span>
              <span class="outro-future-pill ${vis.future2 ? 'is-on' : ''}" id="om-fut-2">${futures[1]}</span>
              <span class="outro-future-pill ${vis.future3 ? 'is-on' : ''}" id="om-fut-3">${futures[2]}</span>
            </div>
          </div>

          <!-- ACT 3A: Brief Visual Review 1 — 平均分 (4 apples on 2 plates) -->
          <div class="outro-act-pane ${vis.act === '3a' ? 'is-active' : ''}" id="outro-pane-3a">
            <div class="outro-act-heading">以前学过的除法</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 180" role="img" aria-label="4个苹果平均分到2个盘子">
              <defs>
                <radialGradient id="omAppleGrad" cx="38%" cy="32%" r="65%">
                  <stop offset="0%" stop-color="#FCA5A5"/>
                  <stop offset="45%" stop-color="#EF4444"/>
                  <stop offset="100%" stop-color="#B91C1C"/>
                </radialGradient>
              </defs>
              <!-- Two clean porcelain plates -->
              <ellipse cx="92" cy="126" rx="58" ry="15" fill="rgba(248,250,252,0.16)" stroke="#E2E8F0" stroke-width="1.6"/>
              <ellipse cx="92" cy="124" rx="44" ry="9" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="1"/>
              <ellipse cx="228" cy="126" rx="58" ry="15" fill="rgba(248,250,252,0.16)" stroke="#E2E8F0" stroke-width="1.6"/>
              <ellipse cx="228" cy="124" rx="44" ry="9" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="1"/>

              <!-- 2 apples on left plate + 2 apples on right plate -->
              ${[70, 114, 206, 250].map((ax) => `
                <g transform="translate(${ax}, 96)">
                  <circle cx="0" cy="4" r="17" fill="url(#omAppleGrad)"/>
                  <ellipse cx="-5" cy="-2" rx="4" ry="6" fill="rgba(255,255,255,0.28)" transform="rotate(-22 -5 -2)"/>
                  <path d="M 0 -13 Q 2 -21 6 -22" fill="none" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/>
                  <ellipse cx="7" cy="-18" rx="6" ry="3.2" fill="#4ADE80" transform="rotate(-22 7 -18)"/>
                </g>
              `).join('')}

              <!-- Equal count labels below plates -->
              <text x="92" y="158" text-anchor="middle" font-size="14" font-weight="900" fill="#FFE8A8">2 个</text>
              <text x="228" y="158" text-anchor="middle" font-size="14" font-weight="900" fill="#FFE8A8">2 个</text>
            </svg>
            <div class="outro-review-caption">平均分 · 4 ÷ 2 = 2</div>
          </div>

          <!-- ACT 3B: Brief Visual Review 2 — 统一的单位 (Ruler + Unit Square Grid) -->
          <div class="outro-act-pane ${vis.act === '3b' ? 'is-active' : ''}" id="outro-pane-3b">
            <div class="outro-act-heading is-blue">以前学过的长度与面积</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 190" role="img" aria-label="统一的测量单位：尺子刻度与面积单位格">
              <!-- Top: Uniform ruler ticks -->
              <g transform="translate(30, 18)">
                <rect x="0" y="0" width="260" height="40" rx="6" fill="rgba(252,228,156,0.14)" stroke="#E5C06E" stroke-width="1.6"/>
                <rect x="15" y="1" width="46" height="17" fill="rgba(245,205,112,0.28)" stroke="#F5CD70" stroke-width="1.4"/>
                ${[0, 1, 2, 3, 4, 5].map((t) => {
                  const tx = 15 + t * 46;
                  return `
                    <line x1="${tx}" y1="0" x2="${tx}" y2="16" stroke="#FFE8A8" stroke-width="2"/>
                    <text x="${tx}" y="31" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFE8A8">${t}</text>
                  `;
                }).join('')}
                <text x="260" y="54" text-anchor="end" font-size="11" font-weight="700" fill="#D8C291">统一的长度单位</text>
              </g>

              <!-- Bottom: 2x4 uniform unit squares for area -->
              <g transform="translate(88, 92)">
                ${[0, 1].map((row) => [0, 1, 2, 3].map((col) => `
                  <rect x="${col * 36}" y="${row * 36}" width="36" height="36"
                    fill="${row === 0 && col === 0 ? 'rgba(59,130,246,0.55)' : 'rgba(147,197,253,0.12)'}"
                    stroke="${row === 0 && col === 0 ? '#93C5FD' : 'rgba(147,197,253,0.48)'}"
                    stroke-width="${row === 0 && col === 0 ? 2 : 1.3}"/>
                `).join('')).join('')}
                <text x="18" y="19" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" fill="#FFFFFF">1</text>
                <text x="72" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#93C5FD">统一的面积单位</text>
              </g>
            </svg>
            <div class="outro-review-caption">统一的单位</div>
          </div>

        </div>

        <!-- Subtle non-interactive 4-act progress indicator -->
        <div class="outro-act-dots" id="outro-act-dots" aria-hidden="true">
          <span class="outro-act-dot" data-dot="1"></span>
          <span class="outro-act-dot" data-dot="2"></span>
          <span class="outro-act-dot" data-dot="3"></span>
          <span class="outro-act-dot" data-dot="4"></span>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在回顾，请观察…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const stageEl = container.querySelector('#outro-micro-stage');
  const voiceBtn = container.querySelector('#btn-outro-voice');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');

  const setCls = (id, cls, on) => {
    const el = container.querySelector(`#${id}`);
    if (el) el.classList.toggle(cls, Boolean(on));
  };

  function applyVis() {
    const isCore = vis.act === 1 || vis.act === 2 || vis.act === 4;
    setCls('outro-pane-core', 'is-active', isCore);
    setCls('outro-pane-3a', 'is-active', vis.act === '3a');
    setCls('outro-pane-3b', 'is-active', vis.act === '3b');

    setCls('om-one-0', 'is-lit', vis.onesLit >= 1);
    setCls('om-one-1', 'is-lit', vis.onesLit >= 2);
    setCls('om-one-2', 'is-lit', vis.onesLit >= 3);
    setCls('om-ones-concl', 'is-on', vis.onesConcl);

    setCls('om-frac-row', 'is-on', vis.showFracRow);
    setCls('om-q-cuts', 'is-on', vis.quartersCut);
    setCls('om-q-0', 'is-lit', vis.quartersLit >= 1);
    setCls('om-q-1', 'is-lit', vis.quartersLit >= 2);
    setCls('om-q-2', 'is-lit', vis.quartersLit >= 3);
    setCls('om-q-concl', 'is-on', vis.quartersConcl);
    setCls('om-takeaway', 'is-on', vis.takeawayOn);

    const futRow = container.querySelector('#om-future-row');
    if (futRow) futRow.style.display = vis.showFutures ? 'flex' : 'none';
    setCls('om-fut-1', 'is-on', vis.future1);
    setCls('om-fut-2', 'is-on', vis.future2);
    setCls('om-fut-3', 'is-on', vis.future3);

    if (stageEl) stageEl.classList.toggle('is-keystone-glow', vis.keystoneGlow);

    const actNum = vis.act === '3a' || vis.act === '3b' ? 3 : Number(vis.act);
    container.querySelectorAll('#outro-act-dots .outro-act-dot').forEach((dot) => {
      const n = Number(dot.dataset.dot);
      dot.classList.toggle('is-cur', n === actNum);
      dot.classList.toggle('is-done', n < actNum);
    });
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
      voiceIco.innerHTML = '✦';
      voiceLbl.textContent = '图示回顾';
    } else {
      voiceIco.innerHTML = '↺';
      voiceLbl.textContent = '重听';
    }
  }

  function syncFinishBtn() {
    if (!finishBtn) return;
    finishBtn.disabled = !unlocked;
    finishBtn.className = `duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}`;
    finishBtn.textContent = unlocked ? finishLabel : '正在回顾，请观察…';
    if (restartBtn) restartBtn.style.display = unlocked ? '' : 'none';
  }

  function resetVisForPlay() {
    vis.act = 1;
    vis.onesLit = 0;
    vis.onesConcl = false;
    vis.showFracRow = false;
    vis.quartersCut = false;
    vis.quartersLit = 0;
    vis.quartersConcl = false;
    vis.takeawayOn = false;
    vis.showFutures = false;
    vis.future1 = false;
    vis.future2 = false;
    vis.future3 = false;
    vis.keystoneGlow = false;
    applyVis();
  }

  function buildCues() {
    const raw = cfg.cues || [];
    // 7-cue 4-Act Micro-Animation (outro_m1, m2a, m2b, m2c, m3a, m3b, m4) with exact WordBoundary sync
    return [
      // Act 1: 整数 3 ("一个一" 3.88s, "两个一" 4.63s, "三个一" 5.39s, "三个一就是3" 6.22s)
      {
        ...raw[0],
        postHoldMs: 420,
        onEnter: () => {
          vis.act = 1;
          applyVis();
        },
        subCues: [
          { atSec: 3.85, fn: () => { vis.onesLit = 1; applyVis(); } },
          { atSec: 4.60, fn: () => { vis.onesLit = 2; applyVis(); } },
          { atSec: 5.36, fn: () => { vis.onesLit = 3; applyVis(); } },
          { atSec: 6.20, fn: () => { vis.onesConcl = true; applyVis(); } }
        ]
      },
      // Act 2a: 更小的计数单位 1/4 ("四分之一" 3.23s; divide at 2.28s)
      {
        ...raw[1],
        postHoldMs: 360,
        onEnter: () => {
          vis.act = 2;
          vis.onesLit = 3;
          vis.onesConcl = true;
          vis.showFracRow = true;
          applyVis();
        },
        subCues: [
          { atSec: 2.25, fn: () => { vis.quartersCut = true; applyVis(); } }
        ]
      },
      // Act 2b: 1个、2个、3个四分之一 -> 3/4 (0.10s, 1.31s, 2.58s, 3.79s)
      {
        ...raw[2],
        postHoldMs: 420,
        onEnter: () => {
          vis.quartersCut = true;
          vis.quartersLit = 1;
          applyVis();
        },
        subCues: [
          { atSec: 1.30, fn: () => { vis.quartersLit = 2; applyVis(); } },
          { atSec: 2.55, fn: () => { vis.quartersLit = 3; applyVis(); } },
          { atSec: 3.78, fn: () => { vis.quartersConcl = true; applyVis(); } }
        ]
      },
      // Act 2c: 核心金句 ("我们数数的方法没有变，只是换了一种计数单位" 1.45s, hold ~1.1s after)
      {
        ...raw[3],
        postHoldMs: 1100,
        subCues: [
          { atSec: 1.45, fn: () => { vis.takeawayOn = true; applyVis(); } }
        ]
      },
      // Act 3a: 除法 -> 平均分 (4 apples on 2 plates)
      {
        ...raw[4],
        postHoldMs: 420,
        onEnter: () => {
          vis.act = '3a';
          applyVis();
        }
      },
      // Act 3b: 长度与面积 -> 统一的单位 (ruler + unit square grid)
      {
        ...raw[5],
        postHoldMs: 480,
        onEnter: () => {
          vis.act = '3b';
          applyVis();
        }
      },
      // Act 4: Return to core comparison + 3 sequential unlinked soft future pills (0.79s, 1.50s, 2.38s) + keystone glow (5.50s)
      {
        ...raw[6],
        postHoldMs: 550,
        onEnter: () => {
          vis.act = 4;
          vis.onesLit = 3;
          vis.onesConcl = true;
          vis.showFracRow = true;
          vis.quartersCut = true;
          vis.quartersLit = 3;
          vis.quartersConcl = true;
          vis.takeawayOn = true;
          vis.showFutures = true;
          applyVis();
        },
        subCues: [
          { atSec: 0.78, fn: () => { vis.future1 = true; applyVis(); } },
          { atSec: 1.48, fn: () => { vis.future2 = true; applyVis(); } },
          { atSec: 2.35, fn: () => { vis.future3 = true; applyVis(); } },
          { atSec: 5.48, fn: () => { vis.keystoneGlow = true; applyVis(); } }
        ]
      }
    ];
  }

  function startSequence(isReplay = false) {
    if (destroyed) return;
    if (isReplay || !unlocked) resetVisForPlay();
    narrationSync.run({
      cues: buildCues(),
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode }) => {
        if (destroyed) return;
        voiceMode = mode;
        syncVoicePill();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.keystoneGlow = true;
        applyVis();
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

  // Auto-play on entry
  startSequence(false);

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}
