// Post-Lesson 4-Act Visual Math Micro-Animation Module (v2 — Single Continuous Track + Zero Deadlock)
// Clean full-height stage: NO duplicate god avatar strip, NO bottom subtitle box (only shows subtle fallback bar if network/audio fails), NO dense knowledge web.
// Strictly follows the 4-Act voice-driven progression driven by ONE seamless MP3 (outro_full.mp3):
// - Act 1: 整数 3 (3 equal 68x68 golden unit squares lighting 1->2->3 -> "3个一，就是 3")
// - Act 2: 分数 3/4 (1 SAME-SIZE 68x68 square split into 2x2 quarters -> 1->2->3 lit -> "3个四分之一，就是 3/4" -> core takeaway pill)
// - Act 3: Brief sequential visual reviews (平均分 4 apples on 2 plates -> 统一的单位 ruler + unit square grid)
// - Act 4: Return to core comparison + 3 sequential unlinked soft future pills (小数 / 分数运算 / 比例) -> unlock "完成本课"

import { audio } from './audio.js?v=219';
import { GOD_VOICE_PROFILES } from './lesson-intro.js?v=219';
import { narrationSync } from './narration-sync.js?v=219';

export function mountLessonOutro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.artemis;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';
  const futures = Array.isArray(cfg.futures) && cfg.futures.length >= 3
    ? cfg.futures
    : ['小数', '分数运算', '比例'];

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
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
  let voiceNotice = '';
  let fallbackLine = '';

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
            <svg class="outro-micro-svg" viewBox="0 0 320 260" role="img" aria-label="从整数到分数：计数单位的视觉对比">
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

              <!-- Upper section: 我们熟悉的整数 (extra breathing room above golden squares!) -->
              <text x="160" y="10" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="#F4D896">我们熟悉的整数</text>

              <!-- 3 identical 68x68 golden unit squares (x = 36, 126, 216; y = 34) -->
              ${[36, 126, 216].map((sx, idx) => `
                <g id="om-one-${idx}" class="outro-sq-unit ${vis.onesLit >= idx + 1 ? 'is-lit' : ''}">
                  <rect x="${sx}" y="34" width="68" height="68" rx="8" fill="url(#omGoldSq)" stroke="#FFF2C6" stroke-width="1.8"/>
                  <text x="${sx + 34}" y="69" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="900" fill="#172A46">1</text>
                </g>
              `).join('')}

              <!-- Equation revealed ONLY after "一个一、两个一、三个一" -->
              <text id="om-ones-concl" class="outro-fade-el ${vis.onesConcl ? 'is-on' : ''}" x="160" y="122" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="900" fill="#FFE8A8">3个一，就是 3</text>

              <!-- Lower section: 今天认识的分数 (1 square of EXACT SAME 68x68 size!) -->
              <g id="om-frac-row" class="outro-fade-el ${vis.showFracRow ? 'is-on' : ''}">
                <line x1="28" y1="139" x2="292" y2="139" stroke="rgba(191,214,242,0.2)" stroke-width="1" stroke-dasharray="4 4"/>
                <text x="160" y="154" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="800" fill="#93C5FD">今天认识的分数</text>

                <!-- Base whole square: EXACT SAME 68x68 size (x=36..104, y=170..238), aligned with 1st golden square above! -->
                <rect x="36" y="170" width="68" height="68" rx="6" fill="rgba(147,197,253,0.12)" stroke="#93C5FD" stroke-width="1.8"/>

                <!-- 2x2 田字格 quarters (each 34x34): Q0(TL), Q1(TR), Q2(BL) light up sequentially -->
                <rect id="om-q-0" class="outro-q-cell ${vis.quartersLit >= 1 ? 'is-lit' : ''}" x="36" y="170" width="34" height="34" rx="2" fill="url(#omBlueQ)"/>
                <rect id="om-q-1" class="outro-q-cell ${vis.quartersLit >= 2 ? 'is-lit' : ''}" x="70" y="170" width="34" height="34" rx="2" fill="url(#omBlueQ)"/>
                <rect id="om-q-2" class="outro-q-cell ${vis.quartersLit >= 3 ? 'is-lit' : ''}" x="36" y="204" width="34" height="34" rx="2" fill="url(#omBlueQ)"/>

                <!-- 2x2 cross cut lines + crisp vertical 1/4 inside all 4 quarters -->
                <g id="om-q-cuts" class="outro-fade-el ${vis.quartersCut ? 'is-on' : ''}">
                  <line x1="70" y1="170" x2="70" y2="238" stroke="#E0F2FE" stroke-width="1.6"/>
                  <line x1="36" y1="204" x2="104" y2="204" stroke="#E0F2FE" stroke-width="1.6"/>
                  <rect x="36" y="170" width="68" height="68" rx="6" fill="none" stroke="#93C5FD" stroke-width="1.8"/>
                  ${[
                    [53, 187], [87, 187],
                    [53, 221], [87, 221]
                  ].map(([qx, qy]) => `
                    <text x="${qx}" y="${qy - 6.5}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="#F8FAFC">1</text>
                    <line x1="${qx - 6}" y1="${qy}" x2="${qx + 6}" y2="${qy}" stroke="#F8FAFC" stroke-width="1.2"/>
                    <text x="${qx}" y="${qy + 7.5}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="#F8FAFC">4</text>
                  `).join('')}
                </g>

                <!-- Right-side conclusion: 3个四分之一，就是 3/4 -->
                <g id="om-q-concl" class="outro-fade-el ${vis.quartersConcl ? 'is-on' : ''}">
                  <text x="122" y="204" text-anchor="start" dominant-baseline="central" font-size="14.5" font-weight="900" fill="#DBEAFE">3个四分之一，就是</text>
                  <g transform="translate(274, 204)">
                    <text x="0" y="-11" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="900" fill="#7CC0FA">3</text>
                    <line x1="-11" y1="0" x2="11" y2="0" stroke="#E2EEFF" stroke-width="2.2" stroke-linecap="round"/>
                    <text x="0" y="12" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="900" fill="#E2EEFF">4</text>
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
              <ellipse cx="92" cy="126" rx="58" ry="15" fill="rgba(248,250,252,0.16)" stroke="#E2E8F0" stroke-width="1.6"/>
              <ellipse cx="92" cy="124" rx="44" ry="9" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="1"/>
              <ellipse cx="228" cy="126" rx="58" ry="15" fill="rgba(248,250,252,0.16)" stroke="#E2E8F0" stroke-width="1.6"/>
              <ellipse cx="228" cy="124" rx="44" ry="9" fill="none" stroke="rgba(226,232,240,0.35)" stroke-width="1"/>
              ${[70, 114, 206, 250].map((ax) => `
                <g transform="translate(${ax}, 96)">
                  <circle cx="0" cy="4" r="17" fill="url(#omAppleGrad)"/>
                  <ellipse cx="-5" cy="-2" rx="4" ry="6" fill="rgba(255,255,255,0.28)" transform="rotate(-22 -5 -2)"/>
                  <path d="M 0 -13 Q 2 -21 6 -22" fill="none" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/>
                  <ellipse cx="7" cy="-18" rx="6" ry="3.2" fill="#4ADE80" transform="rotate(-22 7 -18)"/>
                </g>
              `).join('')}
              <text x="92" y="158" text-anchor="middle" font-size="14" font-weight="900" fill="#FFE8A8">2 个</text>
              <text x="228" y="158" text-anchor="middle" font-size="14" font-weight="900" fill="#FFE8A8">2 个</text>
            </svg>
            <div class="outro-review-caption">平均分 · 4 ÷ 2 = 2</div>
          </div>

          <!-- ACT 3B: Brief Visual Review 2 — 统一的单位 (Ruler + Unit Square Grid) -->
          <div class="outro-act-pane ${vis.act === '3b' ? 'is-active' : ''}" id="outro-pane-3b">
            <div class="outro-act-heading is-blue">以前学过的长度与面积</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 190" role="img" aria-label="统一的测量单位：尺子刻度与面积单位格">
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

        <!-- Compact fallback bar: ONLY shown when audio fails / offline / muted -->
        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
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
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

  const setCls = (id, cls, on) => {
    const el = container.querySelector(`#${id}`);
    if (el) el.classList.toggle(cls, Boolean(on));
  };

  function syncFallbackBar() {
    if (!fbBar) return;
    const show = (voiceMode === 'fallback' || voiceMode === 'silent') && Boolean(fallbackLine);
    fbBar.style.display = show ? 'block' : 'none';
    if (fbNotice) fbNotice.textContent = voiceNotice || '';
    if (fbText) fbText.textContent = fallbackLine || '';
  }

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
    syncFallbackBar();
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
      voiceLbl.textContent = '图文回顾';
    } else {
      voiceIco.innerHTML = '↺';
      voiceLbl.textContent = '重听';
    }
    syncFallbackBar();
    syncFinishBtn();
  }

  function syncFinishBtn() {
    if (!finishBtn) return;
    if (!unlocked && voiceMode === 'blocked') {
      // Never deadlock if browser strictly blocked autoplay before any gesture!
      finishBtn.disabled = false;
      finishBtn.className = 'duo-cta-btn is-ready';
      finishBtn.textContent = '▶ 点击播放回顾';
      if (restartBtn) restartBtn.style.display = 'none';
      return;
    }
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
    fallbackLine = `${cfg.studentName || 'Melody'}，你还记得我们以前是怎样数数的吗？一个一、两个一、三个一，三个一就是3。`;
    applyVis();
  }

  function buildCues() {
    const fc = cfg.fullCue || {};
    // ONE single continuous MP3 (outro_full.mp3, 41.3s) with exact WordBoundary subCues across all 4 acts!
    return [
      {
        id: fc.id || 'outro_full',
        text: fc.text || '今天，我们认识了一种更小的计数单位，四分之一。我们数数的方法没有变，只是换了一种计数单位。',
        audioUrl: fc.audioUrl || '',
        dur: fc.dur || 41.3,
        postHoldMs: 320,
        onEnter: () => {
          vis.act = 1;
          fallbackLine = `${cfg.studentName || 'Melody'}，你还记得我们以前是怎样数数的吗？一个一、两个一、三个一，三个一就是3。`;
          applyVis();
        },
        subCues: [
          // Act 1: 整数 3 ("一个一" 3.88, "两个一" 4.63, "三个一" 5.39, "三个一就是3" 6.22)
          { atSec: 3.85, fn: () => { vis.onesLit = 1; applyVis(); } },
          { atSec: 4.60, fn: () => { vis.onesLit = 2; applyVis(); } },
          { atSec: 5.36, fn: () => { vis.onesLit = 3; applyVis(); } },
          { atSec: 6.20, fn: () => { vis.onesConcl = true; applyVis(); } },

          // Act 2a: 今天，我们认识了一种更小的计数单位，四分之一 (7.79s; 计数单位 9.99s)
          {
            atSec: 7.78,
            fn: () => {
              vis.act = 2;
              vis.onesLit = 3;
              vis.onesConcl = true;
              vis.showFracRow = true;
              fallbackLine = '今天，我们认识了一种更小的计数单位，四分之一。';
              applyVis();
            }
          },
          { atSec: 9.95, fn: () => { vis.quartersCut = true; applyVis(); } },

          // Act 2b: 一个四分之一(12.22), 两个(13.44), 三个(14.71), 就是四分之三(15.91)
          {
            atSec: 12.20,
            fn: () => {
              vis.quartersCut = true;
              vis.quartersLit = 1;
              fallbackLine = '一个四分之一，两个四分之一，三个四分之一，就是四分之三。';
              applyVis();
            }
          },
          { atSec: 13.42, fn: () => { vis.quartersLit = 2; applyVis(); } },
          { atSec: 14.68, fn: () => { vis.quartersLit = 3; applyVis(); } },
          { atSec: 15.90, fn: () => { vis.quartersConcl = true; applyVis(); } },

          // Act 2c: 你发现了吗？我们数数的方法没有变，只是换了一种计数单位 (17.54s; 金句 18.89s)
          {
            atSec: 17.52,
            fn: () => {
              fallbackLine = '你发现了吗？我们数数的方法没有变，只是换了一种计数单位。';
              applyVis();
            }
          },
          { atSec: 18.88, fn: () => { vis.takeawayOn = true; applyVis(); } },

          // Act 3a: 以前学过的除法，让我们学会了平均分 (22.92s)
          {
            atSec: 22.90,
            fn: () => {
              vis.act = '3a';
              fallbackLine = '以前学过的除法，让我们学会了平均分。';
              applyVis();
            }
          },

          // Act 3b: 以前学习长度和面积，让我们懂得使用统一的单位进行测量 (26.27s)
          {
            atSec: 26.25,
            fn: () => {
              vis.act = '3b';
              fallbackLine = '以前学习长度和面积，让我们懂得使用统一的单位进行测量。';
              applyVis();
            }
          },

          // Act 4: 将来学习小数(32.35)、分数运算(33.06)和比例(33.94)时... 增添基石(37.06)
          {
            atSec: 31.62,
            fn: () => {
              vis.act = 4;
              vis.onesLit = 3;
              vis.onesConcl = true;
              vis.showFracRow = true;
              vis.quartersCut = true;
              vis.quartersLit = 3;
              vis.quartersConcl = true;
              vis.takeawayOn = true;
              vis.showFutures = true;
              fallbackLine = '将来学习小数、分数运算和比例时，我们还会用到今天的发现。你又为自己的数学知识世界增添了一块重要的基石！';
              applyVis();
            }
          },
          { atSec: 32.32, fn: () => { vis.future1 = true; applyVis(); } },
          { atSec: 33.04, fn: () => { vis.future2 = true; applyVis(); } },
          { atSec: 33.92, fn: () => { vis.future3 = true; applyVis(); } },
          { atSec: 37.05, fn: () => { vis.keystoneGlow = true; applyVis(); } }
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
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        syncVoicePill();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        voiceNotice = '';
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
    if (!unlocked && voiceMode === 'blocked') {
      audio.tap();
      narrationSync.retryBlockedPlay();
      return;
    }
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

  // Auto-play on entry (reuses persistent unlocked <audio> so iOS/WeChat plays automatically!)
  startSequence(false);

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}

/* ============================================================================
   UNIT 6 LESSON 2 OUTRO: 《分一分（二）》 · 每个分数，都有它所对应的整体
   Clean full-height midnight stage driven by single seamless MP3 (outro_full.mp3):
   - Act 1 (0.14s): Review 3/4 (1 whole split into 4 parts, 3 lit)
   - Act 2 (5.48s): Same fraction 1/4, different wholes -> overlap comparison (10.82s)
                     + Same blue piece, different wholes 1/2 vs 1/4 (13.96s)
   - Act 3 (17.76s): Keep both comparisons, highlight wholes' outlines + takeaway pill + future pills (百分数 / 比 / 数据分析)
   - Act 4 (25.26s): Gentle preview of Lesson 3 (paper of small squares separating apart) -> final glow (31.62s) & unlock
   ============================================================================ */
export function mountFraction2Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.artemis;
  const sceneTitle = cfg.sceneTitle || '每个分数，都有它所对应的整体';
  const finishLabel = cfg.finishLabel || '完成本课';
  const futures = Array.isArray(cfg.futures) && cfg.futures.length >= 3
    ? cfg.futures
    : ['百分数', '比', '数据分析'];

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = {
    act: unlocked ? 3 : 1, // 1 (review 3/4) | 2 (papers + ribbons) | 3 (both + wholes + futures) | 4 (L3 preview)
    revLit: unlocked ? 3 : 0,
    showPapers: unlocked,
    paperOverlap: unlocked,
    showRibbons: unlocked,
    hlWholes: unlocked,
    takeawayOn: unlocked,
    showFutures: unlocked,
    future1: unlocked,
    future2: unlocked,
    future3: unlocked,
    l3Scattered: false,
    keystoneGlow: false
  };

  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';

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

          <!-- ACT 1: Quick Review of Lesson 1 (3/4 counting unit) -->
          <div class="outro-act-pane ${vis.act === 1 ? 'is-active' : ''}" id="f2o-pane-1">
            <div class="outro-act-heading">上一节课 · 新的计数单位</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 176" role="img" aria-label="一个整体平均分成4份，点亮其中3份表示四分之三">
              <defs>
                <linearGradient id="f2oBlueQ" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#60A5FA"/>
                  <stop offset="100%" stop-color="#2563EB"/>
                </linearGradient>
              </defs>
              <rect x="44" y="34" width="112" height="112" rx="8" fill="rgba(147,197,253,0.12)" stroke="#93C5FD" stroke-width="1.8"/>
              <rect id="f2o-r0" class="outro-q-cell" x="44" y="34" width="56" height="56" rx="2" fill="url(#f2oBlueQ)"/>
              <rect id="f2o-r1" class="outro-q-cell" x="100" y="34" width="56" height="56" rx="2" fill="url(#f2oBlueQ)"/>
              <rect id="f2o-r2" class="outro-q-cell" x="44" y="90" width="56" height="56" rx="2" fill="url(#f2oBlueQ)"/>
              <line x1="100" y1="34" x2="100" y2="146" stroke="#E0F2FE" stroke-width="1.6"/>
              <line x1="44" y1="90" x2="156" y2="90" stroke="#E0F2FE" stroke-width="1.6"/>
              <rect x="44" y="34" width="112" height="112" rx="8" fill="none" stroke="#93C5FD" stroke-width="1.8"/>
              <g transform="translate(226, 90)">
                <text x="0" y="-16" text-anchor="middle" dominant-baseline="central" font-size="28" font-weight="900" fill="#7CC0FA">3</text>
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#E2EEFF" stroke-width="3" stroke-linecap="round"/>
                <text x="0" y="18" text-anchor="middle" dominant-baseline="central" font-size="28" font-weight="900" fill="#E2EEFF">4</text>
              </g>
            </svg>
            <div class="outro-review-caption">3 个四分之一，就是四分之三</div>
          </div>

          <!-- ACT 2 & 3: Core Lesson 2 Dual Comparison (Papers 1/4 vs 1/4 + Ribbons 1/2 vs 1/4) -->
          <div class="outro-act-pane ${vis.act === 2 || vis.act === 3 ? 'is-active' : ''}" id="f2o-pane-core">
            <svg class="outro-micro-svg" viewBox="0 0 320 228" role="img" aria-label="分数与整体的双向关系：同分数不同大小、同大小不同分数">
              <!-- Top comparison: Two different-size papers, both 1/4 -->
              <g id="f2o-papers" class="outro-fade-el ${vis.showPapers ? 'is-on' : ''}">
                <text x="160" y="12" text-anchor="middle" font-size="11.5" font-weight="800" fill="#F4D896">同样的分数，整体不同，大小不同</text>
                <!-- Small paper: 52x52 at (52, 54) -> bottom y=106 -->
                <rect x="52" y="54" width="52" height="52" rx="3" fill="rgba(255,244,218,0.14)" stroke="#D6BE88" stroke-width="1.4"/>
                <rect x="52" y="54" width="26" height="26" fill="#3B82F6"/>
                <line x1="78" y1="54" x2="78" y2="106" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <line x1="52" y1="80" x2="104" y2="80" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <rect id="f2o-wh-p1" x="50" y="52" width="56" height="56" rx="4" fill="none" stroke="#FCD34D" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <!-- 1/4 next to small -->
                <g transform="translate(30, 80)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">4</text>
                </g>

                <!-- Large paper: 84x84 at (156, 22) -> bottom y=106 -->
                <rect x="156" y="22" width="84" height="84" rx="3" fill="rgba(255,244,218,0.14)" stroke="#D6BE88" stroke-width="1.4"/>
                <rect x="156" y="22" width="42" height="42" fill="#3B82F6"/>
                <line x1="198" y1="22" x2="198" y2="106" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <line x1="156" y1="64" x2="240" y2="64" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <rect id="f2o-wh-p2" x="154" y="20" width="88" height="88" rx="4" fill="none" stroke="#FCD34D" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <!-- 1/4 next to large -->
                <g transform="translate(262, 64)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">4</text>
                </g>

                <!-- Gliding copy of small 1/4 (52,54) -> (156,22), dx=+104, dy=-32 -->
                <rect id="f2o-p-copy" x="52" y="54" width="26" height="26" fill="rgba(252,211,77,0.45)" stroke="#FDE68A" stroke-width="2"
                  style="opacity:0;transform:translate(0px,0px);transition:transform 0.9s cubic-bezier(0.22,1,0.36,1),opacity 0.3s ease;"/>
              </g>

              <!-- Divider -->
              <line x1="24" y1="120" x2="296" y2="120" stroke="rgba(191,214,242,0.2)" stroke-width="1" stroke-dasharray="4 4"/>

              <!-- Bottom comparison: Two ribbons with IDENTICAL 52px blue piece (1/2 vs 1/4) -->
              <g id="f2o-ribbons" class="outro-fade-el ${vis.showRibbons ? 'is-on' : ''}">
                <text x="160" y="136" text-anchor="middle" font-size="11.5" font-weight="800" fill="#93C5FD">同样长的一段，整体不同，分数不同</text>
                <!-- Ribbon A: 2x52 = 104px at (36, 148) -->
                <rect x="36" y="148" width="52" height="24" rx="2" fill="#3B82F6"/>
                <rect x="88" y="148" width="52" height="24" rx="2" fill="rgba(255,244,218,0.18)"/>
                <rect x="36" y="148" width="104" height="24" rx="3" fill="none" stroke="#D6BE88" stroke-width="1.3"/>
                <line x1="88" y1="148" x2="88" y2="172" stroke="#E2EEFF" stroke-width="1.2"/>
                <rect id="f2o-wh-r1" x="34" y="146" width="108" height="28" rx="4" fill="none" stroke="#FCD34D" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <g transform="translate(274, 160)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">2</text>
                </g>

                <!-- Ribbon B: 4x52 = 208px at (36, 186) -->
                <rect x="36" y="186" width="52" height="24" rx="2" fill="#3B82F6"/>
                <rect x="88" y="186" width="156" height="24" rx="2" fill="rgba(255,244,218,0.18)"/>
                <rect x="36" y="186" width="208" height="24" rx="3" fill="none" stroke="#D6BE88" stroke-width="1.3"/>
                <line x1="88" y1="186" x2="88" y2="210" stroke="#E2EEFF" stroke-width="1.2"/>
                <line x1="140" y1="186" x2="140" y2="210" stroke="#E2EEFF" stroke-width="1.2"/>
                <line x1="192" y1="186" x2="192" y2="210" stroke="#E2EEFF" stroke-width="1.2"/>
                <rect id="f2o-wh-r2" x="34" y="184" width="212" height="28" rx="4" fill="none" stroke="#FCD34D" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <g transform="translate(274, 198)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">4</text>
                </g>
              </g>
            </svg>

            <div class="outro-takeaway-pill ${vis.takeawayOn ? 'is-on' : ''}" id="f2o-takeaway">
              每个分数，都有它所对应的整体
            </div>

            <div class="outro-future-row" id="f2o-future-row" style="display:${vis.showFutures ? 'flex' : 'none'};">
              <span class="outro-future-pill ${vis.future1 ? 'is-on' : ''}" id="f2o-fut-1">${futures[0]}</span>
              <span class="outro-future-pill ${vis.future2 ? 'is-on' : ''}" id="f2o-fut-2">${futures[1]}</span>
              <span class="outro-future-pill ${vis.future3 ? 'is-on' : ''}" id="f2o-fut-3">${futures[2]}</span>
            </div>
          </div>

          <!-- ACT 4: Gentle Preview of Lesson 3 (1 paper of small squares gently separates apart) -->
          <div class="outro-act-pane ${vis.act === 4 ? 'is-active' : ''}" id="f2o-pane-l3">
            <div class="outro-act-heading is-blue">下一节课预告 · 扩大整体的认识</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 176" role="img" aria-label="由小正方形组成的彩纸逐渐分散，预示多个物体也能组成一个整体">
              ${[
                { r: 0, c: 0, dx: -22, dy: -16, blue: true },
                { r: 0, c: 1, dx: -7,  dy: -18, blue: true },
                { r: 0, c: 2, dx: 9,   dy: -14, blue: false },
                { r: 0, c: 3, dx: 24,  dy: -16, blue: false },
                { r: 1, c: 0, dx: -24, dy: 16,  blue: false },
                { r: 1, c: 1, dx: -8,  dy: 18,  blue: false },
                { r: 1, c: 2, dx: 8,   dy: 15,  blue: false },
                { r: 1, c: 3, dx: 22,  dy: 18,  blue: false }
              ].map((sq, idx) => {
                const bx = 84 + sq.c * 38;
                const by = 50 + sq.r * 38;
                return `
                  <rect id="f2o-sq-${idx}" data-dx="${sq.dx}" data-dy="${sq.dy}" x="${bx}" y="${by}" width="36" height="36" rx="4"
                    fill="${sq.blue ? '#3B82F6' : 'rgba(255,244,218,0.22)'}"
                    stroke="${sq.blue ? '#93C5FD' : '#E3C47C'}" stroke-width="1.6"
                    style="transform:translate(0px,0px);transition:transform 1.1s cubic-bezier(0.22,1,0.36,1);"/>
                `;
              }).join('')}
            </svg>
            <div class="outro-review-caption">一个整体，也可以是许多个物体</div>
          </div>

        </div>

        <div class="outro-act-dots" id="outro-act-dots" aria-hidden="true">
          <span class="outro-act-dot" data-dot="1"></span>
          <span class="outro-act-dot" data-dot="2"></span>
          <span class="outro-act-dot" data-dot="3"></span>
          <span class="outro-act-dot" data-dot="4"></span>
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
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
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

  const setCls = (id, cls, on) => {
    const el = container.querySelector(`#${id}`);
    if (el) el.classList.toggle(cls, Boolean(on));
  };

  function syncFallbackBar() {
    if (!fbBar) return;
    const needBar = voiceMode === 'fallback' || voiceMode === 'silent';
    fbBar.style.display = needBar && (fallbackLine || voiceNotice) ? 'block' : 'none';
    if (fbNotice) fbNotice.textContent = voiceNotice || '';
    if (fbText) fbText.textContent = fallbackLine || '';
  }

  function syncVoicePill() {
    voiceBtn.classList.toggle('is-playing', voiceMode === 'playing');
    voiceBtn.classList.toggle('is-needs-tap', voiceMode === 'blocked');
    if (voiceMode === 'playing') {
      voiceIco.innerHTML = '<span class="intro-eq-bars"><i></i><i></i><i></i></span>';
      voiceLbl.textContent = '正在解说';
    } else if (voiceMode === 'blocked') {
      voiceIco.textContent = '▶';
      voiceLbl.textContent = '点击播放讲解';
    } else if (voiceMode === 'fallback' || voiceMode === 'silent') {
      voiceIco.textContent = '✦';
      voiceLbl.textContent = '图示回顾中';
    } else {
      voiceIco.textContent = '↺';
      voiceLbl.textContent = '重听';
    }
    syncFallbackBar();
  }

  function syncFinishBtn() {
    if (restartBtn) restartBtn.style.display = unlocked ? '' : 'none';
    if (unlocked) {
      finishBtn.disabled = false;
      finishBtn.className = 'duo-cta-btn is-ok';
      finishBtn.textContent = finishLabel;
    } else if (voiceMode === 'blocked') {
      finishBtn.disabled = false;
      finishBtn.className = 'duo-cta-btn is-ready';
      finishBtn.textContent = '▶ 点击播放讲解';
    } else {
      finishBtn.disabled = true;
      finishBtn.className = 'duo-cta-btn is-disabled';
      finishBtn.textContent = '正在回顾，请观察…';
    }
  }

  function applyVis() {
    if (destroyed) return;
    setCls('f2o-pane-1', 'is-active', vis.act === 1);
    setCls('f2o-pane-core', 'is-active', vis.act === 2 || vis.act === 3);
    setCls('f2o-pane-l3', 'is-active', vis.act === 4);

    for (let i = 0; i < 3; i++) setCls(`f2o-r${i}`, 'is-lit', vis.revLit >= i + 1);
    setCls('f2o-papers', 'is-on', vis.showPapers);
    setCls('f2o-ribbons', 'is-on', vis.showRibbons);
    setCls('f2o-takeaway', 'is-on', vis.takeawayOn);

    const pCopy = container.querySelector('#f2o-p-copy');
    if (pCopy) {
      pCopy.style.opacity = vis.paperOverlap ? '1' : '0';
      pCopy.style.transform = vis.paperOverlap ? 'translate(104px, -32px)' : 'translate(0px, 0px)';
    }

    ['f2o-wh-p1', 'f2o-wh-p2', 'f2o-wh-r1', 'f2o-wh-r2'].forEach((id) => {
      const el = container.querySelector(`#${id}`);
      if (el) el.style.opacity = vis.hlWholes ? '1' : '0';
    });

    const futRow = container.querySelector('#f2o-future-row');
    if (futRow) futRow.style.display = vis.showFutures ? 'flex' : 'none';
    setCls('f2o-fut-1', 'is-on', vis.future1);
    setCls('f2o-fut-2', 'is-on', vis.future2);
    setCls('f2o-fut-3', 'is-on', vis.future3);

    for (let i = 0; i < 8; i++) {
      const sq = container.querySelector(`#f2o-sq-${i}`);
      if (sq) {
        sq.style.transform = vis.l3Scattered
          ? `translate(${sq.dataset.dx}px, ${sq.dataset.dy}px)`
          : 'translate(0px, 0px)';
      }
    }

    if (stageEl) stageEl.classList.toggle('is-keystone-glow', Boolean(vis.keystoneGlow));
    container.querySelectorAll('.outro-act-dot').forEach((d) => {
      const idx = Number(d.dataset.dot);
      d.classList.toggle('is-cur', idx === vis.act);
      d.classList.toggle('is-done', idx < vis.act);
    });
  }

  function resetVis() {
    vis.act = 1;
    vis.revLit = 0;
    vis.showPapers = false;
    vis.paperOverlap = false;
    vis.showRibbons = false;
    vis.hlWholes = false;
    vis.takeawayOn = false;
    vis.showFutures = false;
    vis.future1 = false;
    vis.future2 = false;
    vis.future3 = false;
    vis.l3Scattered = false;
    vis.keystoneGlow = false;
    applyVis();
  }

  function buildSubCues() {
    return [
      // Act 1: Review 3/4 (0.14..4.86s)
      { atSec: 0.90, fn: () => { vis.revLit = 1; fallbackLine = '上一节课，我们学会了用新的计数单位来表示数量。'; applyVis(); syncFallbackBar(); } },
      { atSec: 1.95, fn: () => { vis.revLit = 2; applyVis(); } },
      { atSec: 3.00, fn: () => { vis.revLit = 3; applyVis(); } },
      // Act 2: Papers 1/4 vs 1/4 (5.48..10.22s)
      { atSec: 5.48, fn: () => { vis.act = 2; vis.showPapers = true; fallbackLine = '今天，我们又发现，分数还可以描述部分与整体之间的关系。'; applyVis(); syncFallbackBar(); } },
      // Overlap comparison (10.82..13.38s)
      { atSec: 10.82, fn: () => { vis.paperOverlap = true; fallbackLine = '同样的分数，实际大小可能不同。'; applyVis(); syncFallbackBar(); } },
      // Ribbons 1/2 vs 1/4 (13.96..17.14s)
      { atSec: 13.96, fn: () => { vis.showRibbons = true; fallbackLine = '同样大小的一部分，也可能对应不同的分数。'; applyVis(); syncFallbackBar(); } },
      // Act 3: Highlight wholes + takeaway + futures (17.76..24.58s)
      { atSec: 17.76, fn: () => { vis.act = 3; vis.hlWholes = true; vis.takeawayOn = true; vis.showFutures = true; fallbackLine = '以后学习百分数、比、分析数据时，都要先找到正确的整体。'; applyVis(); syncFallbackBar(); } },
      { atSec: 19.30, fn: () => { vis.future1 = true; applyVis(); } },
      { atSec: 20.30, fn: () => { vis.future2 = true; applyVis(); } },
      { atSec: 21.40, fn: () => { vis.future3 = true; applyVis(); } },
      // Act 4: L3 Preview — squares separating apart (25.26..31.04s)
      { atSec: 25.26, fn: () => { vis.act = 4; vis.l3Scattered = false; fallbackLine = '下一次，我们还会发现，一个整体也可以是许多个物体。'; applyVis(); syncFallbackBar(); } },
      { atSec: 27.20, fn: () => { vis.l3Scattered = true; applyVis(); } },
      // Return to core golden glow (31.62..35.28s)
      { atSec: 31.62, fn: () => { vis.act = 3; vis.keystoneGlow = true; fallbackLine = '你又为自己的数学知识世界增添了一块重要的基石！'; applyVis(); syncFallbackBar(); } }
    ];
  }

  function startSequence(isReplay = false) {
    if (destroyed) return;
    resetVis();
    if (!isReplay && !unlocked) {
      fallbackLine = 'Melody，上一节课，我们学会了用新的计数单位来表示数量。';
    }
    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 35.83,
      text: cfg.fullCue?.text || '',
      postHoldMs: 360,
      subCues: buildSubCues()
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.act = 3;
        vis.showPapers = true;
        vis.paperOverlap = true;
        vis.showRibbons = true;
        vis.hlWholes = true;
        vis.takeawayOn = true;
        vis.showFutures = true;
        vis.future1 = true;
        vis.future2 = true;
        vis.future3 = true;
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
    if (!unlocked && voiceMode === 'blocked') {
      audio.tap();
      narrationSync.retryBlockedPlay();
      return;
    }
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
  startSequence(false);

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}
