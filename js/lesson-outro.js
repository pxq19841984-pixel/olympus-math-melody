// Post-Lesson 4-Act Visual Math Micro-Animation Module (v2 — Single Continuous Track + Zero Deadlock)
// Clean full-height stage: NO duplicate god avatar strip, NO bottom subtitle box (only shows subtle fallback bar if network/audio fails), NO dense knowledge web.
// Strictly follows the 4-Act voice-driven progression driven by ONE seamless MP3 (outro_full.mp3):
// - Act 1: 整数 3 (3 equal 68x68 golden unit squares lighting 1->2->3 -> "3个一，就是 3")
// - Act 2: 分数 3/4 (1 SAME-SIZE 68x68 square split into 2x2 quarters -> 1->2->3 lit -> "3个四分之一，就是 3/4" -> core takeaway pill)
// - Act 3: Brief sequential visual reviews (平均分 4 apples on 2 plates -> 统一的单位 ruler + unit square grid)
// - Act 4: Return to core comparison + 3 sequential unlinked soft future pills (小数 / 分数运算 / 比例) -> unlock "完成本课"

import { audio } from './audio.js?v=252';
import { GOD_VOICE_PROFILES } from './lesson-intro.js?v=230';
import { narrationSync } from './narration-sync.js?v=230';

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
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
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
                  <stop offset="0%" stop-color="#5996C9"/>
                  <stop offset="100%" stop-color="#5996C9"/>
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
                    <text x="${qx}" y="${qy - 6.5}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="#FAF1DD">1</text>
                    <line x1="${qx - 6}" y1="${qy}" x2="${qx + 6}" y2="${qy}" stroke="#FAF1DD" stroke-width="1.2"/>
                    <text x="${qx}" y="${qy + 7.5}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="900" fill="#FAF1DD">4</text>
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

          <!-- ACT 3A: Brief Visual Review 1 — 平均分 (4 matte editorial apples on 2 plates) -->
          <div class="outro-act-pane ${vis.act === '3a' ? 'is-active' : ''}" id="outro-pane-3a">
            <div class="outro-act-heading">以前学过的除法</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 180" role="img" aria-label="4个苹果平均分到2个盘子">
              <ellipse cx="92" cy="126" rx="58" ry="15" fill="rgba(250,241,221,0.16)" stroke="#E5B477" stroke-width="1.6"/>
              <ellipse cx="92" cy="124" rx="44" ry="9" fill="none" stroke="rgba(250,241,221,0.32)" stroke-width="1"/>
              <ellipse cx="228" cy="126" rx="58" ry="15" fill="rgba(250,241,221,0.16)" stroke="#E5B477" stroke-width="1.6"/>
              <ellipse cx="228" cy="124" rx="44" ry="9" fill="none" stroke="rgba(250,241,221,0.32)" stroke-width="1"/>
              ${[70, 114, 206, 250].map((ax) => `
                <g transform="translate(${ax}, 96)">
                  <path d="M 0 -11 Q 2 -20 6 -21" fill="none" stroke="#91613F" stroke-width="2.4" stroke-linecap="round"/>
                  <path d="M 1 -14 Q 10 -20 12 -13 Q 7 -9 1 -14 Z" fill="#27966D"/>
                  <path d="M 0 -10 C -10 -14, -18 -5, -17 6 C -16 17, -7 22, 0 19 C 7 22, 16 17, 17 6 C 18 -5, 10 -14, 0 -10 Z" fill="#E46B4D"/>
                  <ellipse cx="-6" cy="0" rx="3" ry="5.5" fill="#FAF1DD" opacity="0.28" transform="rotate(-18 -6 0)"/>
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
                <rect x="15" y="1" width="46" height="17" fill="rgba(245,205,112,0.28)" stroke="#F1BD49" stroke-width="1.4"/>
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
  const skipBtn = container.querySelector('#btn-outro-skip');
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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    voiceNotice = '';
    unlocked = true;
    vis.act = 4;
    vis.onesLit = 3;
    vis.onesConcl = true;
    vis.showFracRow = true;
    vis.quartersCut = true;
    vis.quartersLit = 3;
    vis.quartersConcl = true;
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
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main" id="outro-main">
        <div class="outro-micro-stage" id="outro-micro-stage">

          <!-- ACT 1: Quick Review of Lesson 1 (3/4 counting unit) -->
          <div class="outro-act-pane ${vis.act === 1 ? 'is-active' : ''}" id="f2o-pane-1">
            <div class="outro-act-heading">上一节课 · 新的计数单位</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 176" role="img" aria-label="一个整体平均分成4份，点亮其中3份表示四分之三">
              <defs>
                <linearGradient id="f2oBlueQ" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#5996C9"/>
                  <stop offset="100%" stop-color="#5996C9"/>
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
                <rect x="52" y="54" width="52" height="52" rx="3" fill="rgba(255,244,218,0.14)" stroke="#E5B477" stroke-width="1.4"/>
                <rect x="52" y="54" width="26" height="26" fill="#5996C9"/>
                <line x1="78" y1="54" x2="78" y2="106" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <line x1="52" y1="80" x2="104" y2="80" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <rect id="f2o-wh-p1" x="50" y="52" width="56" height="56" rx="4" fill="none" stroke="#F1BD49" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <!-- 1/4 next to small -->
                <g transform="translate(30, 80)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">4</text>
                </g>

                <!-- Large paper: 84x84 at (156, 22) -> bottom y=106 -->
                <rect x="156" y="22" width="84" height="84" rx="3" fill="rgba(255,244,218,0.14)" stroke="#E5B477" stroke-width="1.4"/>
                <rect x="156" y="22" width="42" height="42" fill="#5996C9"/>
                <line x1="198" y1="22" x2="198" y2="106" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <line x1="156" y1="64" x2="240" y2="64" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
                <rect id="f2o-wh-p2" x="154" y="20" width="88" height="88" rx="4" fill="none" stroke="#F1BD49" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <!-- 1/4 next to large -->
                <g transform="translate(262, 64)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">4</text>
                </g>

                <!-- Gliding copy of small 1/4 (52,54) -> (156,22), dx=+104, dy=-32 -->
                <rect id="f2o-p-copy" x="52" y="54" width="26" height="26" fill="rgba(252,211,77,0.45)" stroke="#E5B477" stroke-width="2"
                  style="opacity:0;transform:translate(0px,0px);transition:transform 0.9s cubic-bezier(0.22,1,0.36,1),opacity 0.3s ease;"/>
              </g>

              <!-- Divider -->
              <line x1="24" y1="120" x2="296" y2="120" stroke="rgba(191,214,242,0.2)" stroke-width="1" stroke-dasharray="4 4"/>

              <!-- Bottom comparison: Two ribbons with IDENTICAL 52px blue piece (1/2 vs 1/4) -->
              <g id="f2o-ribbons" class="outro-fade-el ${vis.showRibbons ? 'is-on' : ''}">
                <text x="160" y="136" text-anchor="middle" font-size="11.5" font-weight="800" fill="#93C5FD">同样长的一段，整体不同，分数不同</text>
                <!-- Ribbon A: 2x52 = 104px at (36, 148) -->
                <rect x="36" y="148" width="52" height="24" rx="2" fill="#5996C9"/>
                <rect x="88" y="148" width="52" height="24" rx="2" fill="rgba(255,244,218,0.18)"/>
                <rect x="36" y="148" width="104" height="24" rx="3" fill="none" stroke="#E5B477" stroke-width="1.3"/>
                <line x1="88" y1="148" x2="88" y2="172" stroke="#E2EEFF" stroke-width="1.2"/>
                <rect id="f2o-wh-r1" x="34" y="146" width="108" height="28" rx="4" fill="none" stroke="#F1BD49" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
                <g transform="translate(274, 160)">
                  <text x="0" y="-7" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7CC0FA">1</text>
                  <line x1="-7" y1="0" x2="7" y2="0" stroke="#E2EEFF" stroke-width="1.6"/>
                  <text x="0" y="11" text-anchor="middle" font-size="11.5" font-weight="900" fill="#E2EEFF">2</text>
                </g>

                <!-- Ribbon B: 4x52 = 208px at (36, 186) -->
                <rect x="36" y="186" width="52" height="24" rx="2" fill="#5996C9"/>
                <rect x="88" y="186" width="156" height="24" rx="2" fill="rgba(255,244,218,0.18)"/>
                <rect x="36" y="186" width="208" height="24" rx="3" fill="none" stroke="#E5B477" stroke-width="1.3"/>
                <line x1="88" y1="186" x2="88" y2="210" stroke="#E2EEFF" stroke-width="1.2"/>
                <line x1="140" y1="186" x2="140" y2="210" stroke="#E2EEFF" stroke-width="1.2"/>
                <line x1="192" y1="186" x2="192" y2="210" stroke="#E2EEFF" stroke-width="1.2"/>
                <rect id="f2o-wh-r2" x="34" y="184" width="212" height="28" rx="4" fill="none" stroke="#F1BD49" stroke-width="2.2" style="opacity:0;transition:opacity 0.35s ease;"/>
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
                    fill="${sq.blue ? '#5996C9' : 'rgba(255,244,218,0.22)'}"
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
  const skipBtn = container.querySelector('#btn-outro-skip');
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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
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

// ============================================================================
// UNIT 6 LESSON 3 OUTRO (分一分三 — Ties All 3 Lessons Together!)
//   Act 1: L1 — 1 single object split equally (1 paper -> 1/4)
//   Act 2: L2 — Different wholes (small vs big paper, both 1/4)
//   Act 3: L3 — Multiple objects as 1 whole (12 water bottles in 4 crates -> 3 bottles = 1/4)
//   Act 4: All 3 worlds side-by-side + golden takeaway + 3 soft future pills
// ============================================================================
export function mountFraction3Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.artemis;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';
  const futures = Array.isArray(cfg.futures) && cfg.futures.length >= 3
    ? cfg.futures
    : ['分数运算', '百分数', '比和统计'];

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = {
    act: unlocked ? 4 : 1, // 1 | 2 | 3 | 4
    l1Lit: unlocked,
    l2Show: unlocked,
    l3CrateHl: unlocked,
    takeawayOn: unlocked,
    showFutures: unlocked,
    future1: unlocked,
    future2: unlocked,
    future3: unlocked,
    keystoneGlow: unlocked
  };

  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main" id="outro-main">
        <div class="outro-micro-stage" id="outro-micro-stage">

          <!-- ACT 1: Lesson 1 — Single Object -> Counting Unit -->
          <div class="outro-act-pane ${vis.act === 1 ? 'is-active' : ''}" id="f3o-pane-1">
            <div class="outro-act-heading">第 1 课 · 把一个物体平均分</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 176" role="img" aria-label="把一张正方形彩纸平均分成4份，取其中1份是四分之一">
              <rect x="64" y="32" width="112" height="112" rx="8" fill="rgba(250,241,221,0.14)" stroke="#E5B477" stroke-width="1.8"/>
              <rect id="f3o-l1-q" class="outro-q-cell ${vis.l1Lit ? 'is-lit' : ''}" x="64" y="32" width="56" height="56" rx="3" fill="#5996C9"/>
              <line x1="120" y1="32" x2="120" y2="144" stroke="#FAF1DD" stroke-width="1.6"/>
              <line x1="64" y1="88" x2="176" y2="88" stroke="#FAF1DD" stroke-width="1.6"/>
              <g transform="translate(226, 88)">
                <text x="0" y="-15" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="900" fill="#7CC0FA">1</text>
                <line x1="-16" y1="0" x2="16" y2="0" stroke="#FAF1DD" stroke-width="2.8" stroke-linecap="round"/>
                <text x="0" y="17" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="900" fill="#FAF1DD">4</text>
              </g>
            </svg>
            <div class="outro-review-caption">认识了分数这种新的计数单位</div>
          </div>

          <!-- ACT 2: Lesson 2 — Different Wholes -> Same Fraction, Different Size -->
          <div class="outro-act-pane ${vis.act === 2 ? 'is-active' : ''}" id="f3o-pane-2">
            <div class="outro-act-heading">第 2 课 · 每个分数都有对应的整体</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 176" role="img" aria-label="大小不同的两张彩纸，都取四分之一，大小不同">
              <rect x="52" y="76" width="56" height="56" rx="4" fill="rgba(250,241,221,0.14)" stroke="#E5B477" stroke-width="1.6"/>
              <rect x="52" y="76" width="28" height="28" fill="#5996C9"/>
              <line x1="80" y1="76" x2="80" y2="132" stroke="#FAF1DD" stroke-width="1.2"/>
              <line x1="52" y1="104" x2="108" y2="104" stroke="#FAF1DD" stroke-width="1.2"/>
              <text x="80" y="152" text-anchor="middle" font-size="13" font-weight="800" fill="#93C5FD">1/4</text>

              <rect x="164" y="42" width="90" height="90" rx="5" fill="rgba(250,241,221,0.14)" stroke="#E5B477" stroke-width="1.6"/>
              <rect x="164" y="42" width="45" height="45" fill="#5996C9"/>
              <line x1="209" y1="42" x2="209" y2="132" stroke="#FAF1DD" stroke-width="1.2"/>
              <line x1="164" y1="87" x2="254" y2="87" stroke="#FAF1DD" stroke-width="1.2"/>
              <text x="209" y="152" text-anchor="middle" font-size="13" font-weight="800" fill="#93C5FD">1/4</text>
            </svg>
            <div class="outro-review-caption">整体不同，同样的分数实际大小也不同</div>
          </div>

          <!-- ACT 3: Lesson 3 — Multiple Objects as 1 Whole (12 bottles in 4 crates -> 3 bottles = 1/4) -->
          <div class="outro-act-pane ${vis.act === 3 ? 'is-active' : ''}" id="f3o-pane-3">
            <div class="outro-act-heading is-blue">第 3 课 · 多个物体也能组成一个整体</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 176" role="img" aria-label="12瓶水平均装进4个箱子，1个箱子3瓶就是全部的四分之一">
              <rect x="18" y="28" width="284" height="94" rx="14" fill="rgba(250,241,221,0.06)" stroke="#F1BD49" stroke-width="1.6" stroke-dasharray="5 4"/>
              ${[0, 1, 2, 3].map((ci) => {
                const bx = 28 + ci * 68;
                const isFirst = ci === 0;
                return `
                  <g id="f3o-crate-${ci}">
                    <rect x="${bx}" y="42" width="60" height="66" rx="8"
                      fill="${isFirst ? 'rgba(89,150,201,0.28)' : 'rgba(250,241,221,0.1)'}"
                      stroke="${isFirst ? '#F1BD49' : 'rgba(229,180,119,0.55)'}"
                      stroke-width="${isFirst ? 2.2 : 1.3}"/>
                    ${[0, 1, 2].map((bi) => `
                      <g transform="translate(${bx + 10 + bi * 16}, 54)">
                        <rect x="2" y="0" width="6" height="4" rx="1.5" fill="${isFirst ? '#93C5FD' : '#5996C9'}"/>
                        <rect x="0" y="5" width="10" height="32" rx="3" fill="${isFirst ? '#5996C9' : '#9EC6E3'}"/>
                      </g>
                    `).join('')}
                  </g>
                `;
              }).join('')}
              <text x="160" y="148" text-anchor="middle" font-size="13.5" font-weight="900" fill="#F1BD49">1 个箱子 = 3 瓶水 = 全部的 1/4</text>
            </svg>
            <div class="outro-review-caption">四分之一不仅是一小块，也可以是一组物体</div>
          </div>

          <!-- ACT 4: All 3 Worlds Side-by-Side + Core Takeaway + 3 Soft Future Pills -->
          <div class="outro-act-pane ${vis.act === 4 ? 'is-active' : ''}" id="f3o-pane-4">
            <div class="outro-act-heading">分数世界的三大基石</div>
            <svg class="outro-micro-svg" viewBox="0 0 320 144" role="img" aria-label="三节课核心图示并排呈现">
              <!-- Card 1: 1 object -->
              <rect x="12" y="14" width="90" height="104" rx="10" fill="rgba(250,241,221,0.08)" stroke="rgba(229,180,119,0.45)" stroke-width="1.3"/>
              <rect x="33" y="28" width="48" height="48" rx="4" fill="rgba(250,241,221,0.14)" stroke="#E5B477" stroke-width="1.3"/>
              <rect x="33" y="28" width="24" height="24" fill="#5996C9"/>
              <line x1="57" y1="28" x2="57" y2="76" stroke="#FAF1DD" stroke-width="1"/>
              <line x1="33" y1="52" x2="81" y2="52" stroke="#FAF1DD" stroke-width="1"/>
              <text x="57" y="102" text-anchor="middle" font-size="11" font-weight="800" fill="#FAF1DD">新的计数单位</text>

              <!-- Card 2: Whole decides -->
              <rect x="115" y="14" width="90" height="104" rx="10" fill="rgba(250,241,221,0.08)" stroke="rgba(229,180,119,0.45)" stroke-width="1.3"/>
              <rect x="126" y="48" width="26" height="26" rx="2" fill="rgba(250,241,221,0.14)" stroke="#E5B477" stroke-width="1.2"/>
              <rect x="126" y="48" width="13" height="13" fill="#5996C9"/>
              <rect x="158" y="34" width="40" height="40" rx="2" fill="rgba(250,241,221,0.14)" stroke="#E5B477" stroke-width="1.2"/>
              <rect x="158" y="34" width="20" height="20" fill="#5996C9"/>
              <text x="160" y="102" text-anchor="middle" font-size="11" font-weight="800" fill="#FAF1DD">先找对应整体</text>

              <!-- Card 3: Many objects -->
              <rect x="218" y="14" width="90" height="104" rx="10" fill="rgba(250,241,221,0.08)" stroke="#F1BD49" stroke-width="1.6"/>
              ${[0, 1, 2, 3].map((k) => {
                const gx = 230 + (k % 2) * 36;
                const gy = 28 + Math.floor(k / 2) * 26;
                return `<rect x="${gx}" y="${gy}" width="28" height="20" rx="4" fill="${k === 0 ? '#5996C9' : 'rgba(250,241,221,0.2)'}" stroke="#E5B477" stroke-width="1"/>`;
              }).join('')}
              <text x="263" y="102" text-anchor="middle" font-size="11" font-weight="800" fill="#F1BD49">多物体成整体</text>
            </svg>

            <div class="outro-takeaway-pill ${vis.takeawayOn ? 'is-on' : ''}" id="f3o-takeaway">
              一个整体，可以是一个物体，也可以是许多物体
            </div>

            <div class="outro-future-row" id="f3o-future-row" style="display:${vis.showFutures ? 'flex' : 'none'};">
              <span class="outro-future-pill ${vis.future1 ? 'is-on' : ''}" id="f3o-fut-1">${futures[0]}</span>
              <span class="outro-future-pill ${vis.future2 ? 'is-on' : ''}" id="f3o-fut-2">${futures[1]}</span>
              <span class="outro-future-pill ${vis.future3 ? 'is-on' : ''}" id="f3o-fut-3">${futures[2]}</span>
            </div>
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
  const skipBtn = container.querySelector('#btn-outro-skip');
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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
    setCls('f3o-pane-1', 'is-active', vis.act === 1);
    setCls('f3o-pane-2', 'is-active', vis.act === 2);
    setCls('f3o-pane-3', 'is-active', vis.act === 3);
    setCls('f3o-pane-4', 'is-active', vis.act === 4);
    setCls('f3o-l1-q', 'is-lit', vis.l1Lit);
    setCls('f3o-takeaway', 'is-on', vis.takeawayOn);
    const futRow = container.querySelector('#f3o-future-row');
    if (futRow) futRow.style.display = vis.showFutures ? 'flex' : 'none';
    setCls('f3o-fut-1', 'is-on', vis.future1);
    setCls('f3o-fut-2', 'is-on', vis.future2);
    setCls('f3o-fut-3', 'is-on', vis.future3);
    if (stageEl) stageEl.classList.toggle('is-keystone-glow', Boolean(vis.keystoneGlow));
    container.querySelectorAll('.outro-act-dot').forEach((d) => {
      const idx = Number(d.dataset.dot);
      d.classList.toggle('is-cur', idx === vis.act);
      d.classList.toggle('is-done', idx < vis.act);
    });
  }

  function resetVis() {
    vis.act = 1;
    vis.l1Lit = false;
    vis.l2Show = false;
    vis.l3CrateHl = false;
    vis.takeawayOn = false;
    vis.showFutures = false;
    vis.future1 = false;
    vis.future2 = false;
    vis.future3 = false;
    vis.keystoneGlow = false;
    applyVis();
  }

  function buildSubCues() {
    return [
      { atSec: 0.90, fn: () => { fallbackLine = '这三节课，我们一步步走进了分数的世界。'; applyVis(); syncFallbackBar(); } },
      { atSec: 5.74, fn: () => { vis.act = 1; vis.l1Lit = true; fallbackLine = '第一节课，我们把一个物体平均分，认识了分数这种新的计数单位。'; applyVis(); syncFallbackBar(); } },
      { atSec: 11.84, fn: () => { vis.act = 2; vis.l2Show = true; fallbackLine = '第二节课，我们发现每个分数都有它对应的整体。'; applyVis(); syncFallbackBar(); } },
      { atSec: 21.40, fn: () => { vis.act = 3; vis.l3CrateHl = true; fallbackLine = '今天，一个整体也可以是许多个物体合在一起。'; applyVis(); syncFallbackBar(); } },
      { atSec: 33.00, fn: () => { vis.act = 4; vis.takeawayOn = true; fallbackLine = '只要能被平均分，分数就能清楚地描述部分与整体的关系。'; applyVis(); syncFallbackBar(); } },
      { atSec: 38.84, fn: () => { vis.showFutures = true; vis.future1 = true; fallbackLine = '未来，我们还会学习分数运算、百分数、比和统计图。'; applyVis(); syncFallbackBar(); } },
      { atSec: 42.60, fn: () => { vis.future2 = true; applyVis(); } },
      { atSec: 45.20, fn: () => { vis.future3 = true; applyVis(); } },
      { atSec: 48.36, fn: () => { vis.keystoneGlow = true; fallbackLine = '你已经为分数世界打下了非常扎实的基础！'; applyVis(); syncFallbackBar(); } }
    ];
  }

  function startSequence(isReplay = false) {
    if (destroyed) return;
    resetVis();
    if (!isReplay && !unlocked) {
      fallbackLine = 'Melody，这三节课，我们一步步走进了分数的世界。';
    }
    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 52.56,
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
        vis.act = 4;
        vis.l1Lit = true;
        vis.l2Show = true;
        vis.l3CrateHl = true;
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

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.act = 4;
    vis.l1Lit = true;
    vis.l2Show = true;
    vis.l3CrateHl = true;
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


/* ============================================================================
   UNIT 1 LESSON 1 OUTRO (t01-l1 · 《捐旧还绿》 — 1:1 图6 Deep-Navy Progressive 3-Act Outro)
   Act 1 (0.0s):  以前学过的除法 — 4 gold-bordered boxes, 2 gold dots each -> 8 ÷ 2 = 4
   Act 2 (2.07s): 今天发现的新方法 — aligned 4 gold-bordered boxes, 2 blue 10-tiles each -> 80 ÷ 20 = 4 + 换计数单位，份数不变
   Act 3 (6.80s): 数字更大，还可以拆开算 — 5:1 bar (300/10份 + 60/2份) -> 10 + 2 = 12 + 下一课：图书包装 · 除法竖式
   ============================================================================ */
export function mountDivision1Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.zeus;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  // 4-Card Dark-Navy Structured Summary for Unit 1 Lesson 1 (Turn 3 Finalized!)
  const vis = {
    step: unlocked ? 4 : 0 // 0=header, 1=换计数单位, 2=拆分法, 3=想乘法, 4=下一课
  };

  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main is-d1s" id="outro-main">
        <div class="d1s-stack">
          <div class="d1s-head">
            <div class="d1s-head-sub">除数是整十数的口算</div>
          </div>

          <!-- Card 1: 换计数单位 -->
          <div id="d1s-c1" class="d1s-card ${vis.step >= 1 ? 'is-on' : ''}">
            <div class="d1s-lbl">换计数单位</div>
            <div class="d1s-body num-font" style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              <div style="font-size:18px;font-weight:900;">80 ÷ 20</div>
              <div style="font-size:12px;font-weight:900;color:#F1BD49;">↓</div>
              <div style="font-size:19px;font-weight:900;color:#F1BD49;">8 ÷ 2 = 4</div>
            </div>
          </div>

          <!-- Card 2: 拆分法 -->
          <div id="d1s-c2" class="d1s-card ${vis.step >= 2 ? 'is-on' : ''}">
            <div class="d1s-lbl">拆分法</div>
            <div class="d1s-body num-font" style="display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;gap:4px;width:100%;height:26px;">
                <div style="flex:10;border-radius:6px;background:#5996C9;color:#FAF1DD;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;">600元</div>
                <div style="flex:3;border-radius:6px;background:#E5B477;color:#26374E;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;">180元</div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;padding:0 2px;">
                <span style="color:#FAF1DD;">600 ÷ 60 = 10</span>
                <span style="color:#F1BD49;">180 ÷ 60 = 3</span>
              </div>
              <div style="font-size:16px;font-weight:900;color:#F1BD49;">10 + 3 = 13</div>
            </div>
          </div>

          <!-- Card 3: 想乘法 -->
          <div id="d1s-c3" class="d1s-card ${vis.step >= 3 ? 'is-on' : ''}">
            <div class="d1s-lbl">想乘法</div>
            <div class="d1s-body num-font" style="display:flex;flex-direction:column;gap:2px;">
              <div style="font-size:14.5px;font-weight:800;color:rgba(250,241,221,0.9);">60 × 13 = 780</div>
              <div style="font-size:17px;font-weight:900;color:#F1BD49;">780 ÷ 60 = 13</div>
            </div>
          </div>

          <!-- Card 4: Next Lesson Bridge -->
          <div id="d1s-c4" class="d1s-card is-next ${vis.step >= 4 ? 'is-on' : ''}">
            <div class="d1s-lbl">下一课 · 图书包装</div>
            <div class="d1s-body" style="font-size:15px;font-weight:900;">从口算走向竖式</div>
          </div>
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;margin-top:8px;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在讲解，请观察动画…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const skipBtn = container.querySelector('#btn-outro-skip');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
      finishBtn.textContent = '正在讲解，请观察动画…';
    }
  }

  function applyVis() {
    if (destroyed) return;
    [1, 2, 3, 4].forEach((n) => {
      const el = container.querySelector(`#d1s-c${n}`);
      if (!el) return;
      el.classList.toggle('is-on', vis.step >= n);
      el.classList.toggle('is-hl', vis.step === n && voiceMode === 'playing');
    });
  }

  function startSequence() {
    if (destroyed) return;
    vis.step = 0;
    fallbackLine = '今天，我们学习了除数是整十数的口算方法。';
    applyVis();

    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full_v2',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 21.02,
      text: cfg.fullCue?.text || '',
      postHoldMs: 300,
      subCues: [
        { atSec: 4.65, fn: () => { vis.step = 1; fallbackLine = '换计数单位：把 80 ÷ 20 转化为 8 ÷ 2 = 4。'; applyVis(); syncFallbackBar(); } },
        { atSec: 11.10, fn: () => { vis.step = 2; fallbackLine = '拆分法：把 780 拆成 600 和 180 分别计算。'; applyVis(); syncFallbackBar(); } },
        { atSec: 13.90, fn: () => { vis.step = 3; fallbackLine = '想乘法：60 × 13 = 780，所以 780 ÷ 60 = 13。'; applyVis(); syncFallbackBar(); } },
        { atSec: 15.85, fn: () => { vis.step = 4; fallbackLine = '下一课《图书包装》，我们学习用竖式记录计算过程。'; applyVis(); syncFallbackBar(); } }
      ]
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        applyVis();
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.step = 4;
        applyVis();
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') narrationSync.retryBlockedPlay();
    else startSequence();
  });

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.step = 4;
    applyVis();
    syncVoicePill();
    syncFinishBtn();
    cfg.onCompletedOnce?.();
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
  startSequence();

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}

// ============================================================================
// UNIT 1 LESSON 2 OUTRO — 《图书包装》 Dark-Navy 4-Card Progressive Summary
// ============================================================================
export function mountDivision2Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.zeus;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = { step: unlocked ? 4 : 0 };
  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main is-d1s" id="outro-main">
        <div class="d1s-stack">
          <div class="d1s-head">
            <div class="d1s-head-sub">用竖式计算除数是整十数的除法</div>
          </div>

          <!-- Card 1: 商的数位 -->
          <div id="d2s-c1" class="d1s-card ${vis.step >= 1 ? 'is-on' : ''}">
            <div class="d1s-lbl">商的数位</div>
            <div class="d1s-body num-font" style="display:flex;flex-direction:column;align-items:center;gap:4px;">
              <div style="display:flex;align-items:center;gap:14px;">
                <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
                  <span style="padding:3px 10px;border-radius:7px;background:#5996C9;color:#FAF1DD;font-size:12.5px;font-weight:900;">10箱</span>
                  <span style="font-size:12px;color:#F1BD49;font-weight:900;">↘</span>
                  <span style="font-size:20px;font-weight:900;color:#7CC0FA;">1</span>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
                  <span style="padding:3px 10px;border-radius:7px;background:#E5B477;color:#26374E;font-size:12.5px;font-weight:900;">2箱</span>
                  <span style="font-size:12px;color:#F1BD49;font-weight:900;">↙</span>
                  <span style="font-size:20px;font-weight:900;color:#F1BD49;">2</span>
                </div>
              </div>
              <div style="font-size:12px;color:rgba(250,241,221,0.82);font-weight:700;">十位的 1 表示 10 箱，个位的 2 表示 2 箱。</div>
            </div>
          </div>

          <!-- Card 2: 换计数单位 -->
          <div id="d2s-c2" class="d1s-card ${vis.step >= 2 ? 'is-on' : ''}">
            <div class="d1s-lbl">换计数单位</div>
            <div class="d1s-body num-font" style="font-size:18px;font-weight:900;">12 个十 <span style="color:#F1BD49;">→</span> 120 个一</div>
          </div>

          <!-- Card 3: 理解余数 -->
          <div id="d2s-c3" class="d1s-card ${vis.step >= 3 ? 'is-on' : ''}">
            <div class="d1s-lbl">理解余数</div>
            <div class="d1s-body num-font">
              <div style="font-size:19px;font-weight:900;color:#6AE6B4;">20 &lt; 40</div>
              <div style="font-size:12px;color:rgba(250,241,221,0.82);font-weight:700;margin-top:2px;">余数必须比除数小。</div>
            </div>
          </div>

          <!-- Card 4: Next Lesson Bridge -->
          <div id="d2s-c4" class="d1s-card is-next ${vis.step >= 4 ? 'is-on' : ''}">
            <div class="d1s-lbl">下一课 · 读书计划</div>
            <div class="d1s-body">
              <div style="font-size:15.5px;font-weight:900;">学习怎样试商</div>
              <div style="font-size:12px;color:rgba(250,241,221,0.78);margin-top:2px;">如果除数不是 40，而是 42 呢？</div>
            </div>
          </div>
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;margin-top:8px;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在讲解，请观察动画…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const skipBtn = container.querySelector('#btn-outro-skip');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
      finishBtn.textContent = '正在讲解，请观察动画…';
    }
  }

  function applyVis() {
    if (destroyed) return;
    [1, 2, 3, 4].forEach((n) => {
      const el = container.querySelector(`#d2s-c${n}`);
      if (!el) return;
      el.classList.toggle('is-on', vis.step >= n);
      el.classList.toggle('is-hl', vis.step === n && voiceMode === 'playing');
    });
  }

  function startSequence() {
    if (destroyed) return;
    vis.step = 0;
    fallbackLine = '今天，我们学习了怎样用竖式计算除数是整十数的除法。';
    applyVis();

    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 21.84,
      text: cfg.fullCue?.text || '',
      postHoldMs: 300,
      subCues: [
        { atSec: 5.55, fn: () => { vis.step = 1; fallbackLine = '竖式能够记录每个数位的计算过程。'; applyVis(); syncFallbackBar(); } },
        { atSec: 8.45, fn: () => { vis.step = 2; fallbackLine = '剩下的数可以换成更小的计数单位继续除。'; applyVis(); syncFallbackBar(); } },
        { atSec: 12.10, fn: () => { vis.step = 3; fallbackLine = '最后的余数必须比除数小。'; applyVis(); syncFallbackBar(); } },
        { atSec: 14.90, fn: () => { vis.step = 4; fallbackLine = '下一课《读书计划》，我们来学习试商。'; applyVis(); syncFallbackBar(); } }
      ]
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        applyVis();
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.step = 4;
        applyVis();
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') narrationSync.retryBlockedPlay();
    else startSequence();
  });

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.step = 4;
    applyVis();
    syncVoicePill();
    syncFinishBtn();
    cfg.onCompletedOnce?.();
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
  startSequence();

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}

// Unit 1 Lesson 3 《读书计划》 Outro — 今天的数学发现（把除数看成整十数试商：商太大↓调小 | 商太小↑调大 | 商合适✓保持 + 用原除数计算和验算）
export function mountDivision3Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.zeus;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = { step: unlocked ? 5 : 0 };
  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main is-d1s" id="outro-main">
        <div class="d1s-stack">
          <div class="d1s-head">
            <div class="d1s-head-sub">把除数看成整十数试商</div>
          </div>

          <!-- 3 Side-by-Side Trial-Quotient Rule Cards -->
          <div class="d3s-trio">
            <div id="d3s-c1" class="d3s-mini ${vis.step >= 1 ? 'is-on' : ''}">
              <div style="font-size:13.5px;font-weight:800;color:#FAF1DD;">商太大</div>
              <div style="font-size:20px;font-weight:900;color:#F1BD49;line-height:1.1;">↓</div>
              <div style="font-size:15.5px;font-weight:900;color:#F1BD49;">调小</div>
            </div>
            <div id="d3s-c2" class="d3s-mini ${vis.step >= 2 ? 'is-on' : ''}">
              <div style="font-size:13.5px;font-weight:800;color:#FAF1DD;">商太小</div>
              <div style="font-size:20px;font-weight:900;color:#F1BD49;line-height:1.1;">↑</div>
              <div style="font-size:15.5px;font-weight:900;color:#F1BD49;">调大</div>
            </div>
            <div id="d3s-c3" class="d3s-mini ${vis.step >= 3 ? 'is-on' : ''}">
              <div style="font-size:13.5px;font-weight:800;color:#FAF1DD;">商合适</div>
              <div style="font-size:20px;font-weight:900;color:#6AE6B4;line-height:1.1;">✓</div>
              <div style="font-size:15.5px;font-weight:900;color:#6AE6B4;">保持</div>
            </div>
          </div>

          <!-- Card 4: 原除数计算和验算 -->
          <div id="d3s-c4" class="d1s-card ${vis.step >= 4 ? 'is-on' : ''}">
            <div class="d1s-lbl">计算与验算</div>
            <div class="d1s-body">
              <div style="font-size:16.5px;font-weight:900;color:#FAF1DD;">用原除数计算和验算</div>
              <div class="num-font" style="font-size:13.5px;color:#7CC0FA;font-weight:800;margin-top:3px;">69 × 8 ＋ 10 ＝ 562</div>
            </div>
          </div>

          <!-- Card 5: Next Lesson Bridge -->
          <div id="d3s-c5" class="d1s-card is-next ${vis.step >= 5 ? 'is-on' : ''}">
            <div class="d1s-lbl">下一课 · 研学之行</div>
            <div class="d1s-body">
              <div style="font-size:15.5px;font-weight:900;">商是两位数时，怎样连续试商</div>
              <div style="font-size:12px;color:rgba(250,241,221,0.78);margin-top:2px;">把今天的试商与调商方法延续到两位数商！</div>
            </div>
          </div>
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;margin-top:8px;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在讲解，请观察动画…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const skipBtn = container.querySelector('#btn-outro-skip');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
      finishBtn.textContent = '正在讲解，请观察动画…';
    }
  }

  function applyVis() {
    if (destroyed) return;
    [1, 2, 3, 4, 5].forEach((n) => {
      const el = container.querySelector(`#d3s-c${n}`);
      if (!el) return;
      el.classList.toggle('is-on', vis.step >= n);
      el.classList.toggle('is-hl', vis.step === n && voiceMode === 'playing');
    });
  }

  function startSequence() {
    if (destroyed) return;
    vis.step = 0;
    fallbackLine = '今天我们学会了把除数看成整十数来试商。';
    applyVis();

    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 16.46,
      text: cfg.fullCue?.text || '',
      postHoldMs: 300,
      subCues: [
        { atSec: 4.34, fn: () => { vis.step = 1; fallbackLine = '商大了就调小。'; applyVis(); syncFallbackBar(); } },
        { atSec: 5.68, fn: () => { vis.step = 2; fallbackLine = '商小了就调大。'; applyVis(); syncFallbackBar(); } },
        { atSec: 7.04, fn: () => { vis.step = 3; fallbackLine = '合适就保持不变。'; applyVis(); syncFallbackBar(); } },
        { atSec: 9.13, fn: () => { vis.step = 4; fallbackLine = '最后用原除数验证计算结果。'; applyVis(); syncFallbackBar(); } },
        { atSec: 12.04, fn: () => { vis.step = 5; fallbackLine = '下一课，我们将学习商是两位数时，怎样连续试商。'; applyVis(); syncFallbackBar(); } }
      ]
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        applyVis();
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.step = 5;
        applyVis();
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') narrationSync.retryBlockedPlay();
    else startSequence();
  });

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.step = 5;
    applyVis();
    syncVoicePill();
    syncFinishBtn();
    cfg.onCompletedOnce?.();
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
  startSequence();

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}


// Unit 1 Lesson 4 《研学旅行》 Outro — 今天的数学发现（商是两位数的除法竖式：前两位定商位 → 逐位试商调商 → 末尾不够商 1 写 0 占位 → 读懂余数含义）
export function mountDivision4Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.zeus;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = { step: unlocked ? 5 : 0 };
  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main is-d1s" id="outro-main">
        <div class="d1s-stack">
          <div class="d1s-head">
            <div class="d1s-head-sub">商是两位数的除法竖式</div>
          </div>

          <div class="d3s-trio">
            <div id="d4s-c1" class="d3s-mini ${vis.step >= 1 ? 'is-on' : ''}">
              <div style="font-size:12.5px;font-weight:800;color:#FAF1DD;">看前两位</div>
              <div style="font-size:18px;font-weight:900;color:#7CC0FA;line-height:1.15;">十位起</div>
              <div style="font-size:11px;font-weight:700;color:rgba(250,241,221,0.75);">定商位数</div>
            </div>
            <div id="d4s-c2" class="d3s-mini ${vis.step >= 2 ? 'is-on' : ''}">
              <div style="font-size:12.5px;font-weight:800;color:#FAF1DD;">逐位计算</div>
              <div style="font-size:18px;font-weight:900;color:#F1BD49;line-height:1.15;">试与调</div>
              <div style="font-size:11px;font-weight:700;color:rgba(250,241,221,0.75);">原除数验</div>
            </div>
            <div id="d4s-c3" class="d3s-mini ${vis.step >= 3 ? 'is-on' : ''}">
              <div style="font-size:12.5px;font-weight:800;color:#FAF1DD;">不够商 1</div>
              <div style="font-size:18px;font-weight:900;color:#6AE6B4;line-height:1.15;">写 0</div>
              <div style="font-size:11px;font-weight:700;color:rgba(250,241,221,0.75);">占位不漏</div>
            </div>
          </div>

          <div id="d4s-c4" class="d1s-card ${vis.step >= 4 ? 'is-on' : ''}">
            <div class="d1s-lbl">实际应用</div>
            <div class="d1s-body">
              <div style="font-size:16px;font-weight:900;color:#FAF1DD;">读懂竖式与余数的真实含义</div>
              <div class="num-font" style="font-size:13px;color:#7CC0FA;font-weight:800;margin-top:3px;">装满几袋 → 去尾法 ｜ 全部运走 → 进一法</div>
            </div>
          </div>

          <div id="d4s-c5" class="d1s-card is-next ${vis.step >= 5 ? 'is-on' : ''}">
            <div class="d1s-lbl">下一课 · 找规律</div>
            <div class="d1s-body">
              <div style="font-size:15.5px;font-weight:900;">探索“商不变”的奇妙规律</div>
              <div style="font-size:12px;color:rgba(250,241,221,0.78);margin-top:2px;">发现规律，让大数除法一秒化繁为简！</div>
            </div>
          </div>
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;margin-top:8px;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在讲解，请观察动画…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const skipBtn = container.querySelector('#btn-outro-skip');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
      finishBtn.textContent = '正在讲解，请观察动画…';
    }
  }

  function applyVis() {
    if (destroyed) return;
    [1, 2, 3, 4, 5].forEach((n) => {
      const el = container.querySelector(`#d4s-c${n}`);
      if (!el) return;
      el.classList.toggle('is-on', vis.step >= n);
      el.classList.toggle('is-hl', vis.step === n && voiceMode === 'playing');
    });
  }

  function startSequence() {
    if (destroyed) return;
    vis.step = 0;
    fallbackLine = '今天，我们学会了商是两位数的除法竖式。';
    applyVis();

    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 21.6,
      text: cfg.fullCue?.text || '',
      postHoldMs: 300,
      subCues: [
        { atSec: 4.02, fn: () => { vis.step = 1; fallbackLine = '先看被除数前两位，确定商从十位写起。'; applyVis(); syncFallbackBar(); } },
        { atSec: 7.90, fn: () => { vis.step = 2; fallbackLine = '再一位一位试商和调整商。'; applyVis(); syncFallbackBar(); } },
        { atSec: 10.26, fn: () => { vis.step = 3; fallbackLine = '个位不够商一时，别忘写零占位。'; applyVis(); syncFallbackBar(); } },
        { atSec: 13.58, fn: () => { vis.step = 4; fallbackLine = '解决实际问题时，还要读懂余数的含义。'; applyVis(); syncFallbackBar(); } },
        { atSec: 17.25, fn: () => { vis.step = 5; fallbackLine = '下一课《找规律》，我们将探索商不变的奇妙规律。'; applyVis(); syncFallbackBar(); } }
      ]
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        applyVis();
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.step = 5;
        applyVis();
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') narrationSync.retryBlockedPlay();
    else startSequence();
  });

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.step = 5;
    applyVis();
    syncVoicePill();
    syncFinishBtn();
    cfg.onCompletedOnce?.();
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
  startSequence();

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}


// Unit 1 Lesson 5 《找规律》 Outro — 今天的数学发现（商不变的规律：同时乘除相同的数零除外 → 末尾划同样多的0 → 化繁为简变口算 → 下一课整理与复习）
export function mountDivision5Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.zeus;
  const sceneTitle = cfg.sceneTitle || '今天的数学发现';
  const finishLabel = cfg.finishLabel || '完成本课';

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = { step: unlocked ? 4 : 0 };
  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main is-d1s" id="outro-main">
        <div class="d1s-stack">
          <div class="d1s-head">
            <div class="d1s-head-sub">商不变的规律与简便计算</div>
          </div>

          <div id="d5s-c1" class="d1s-card ${vis.step >= 1 ? 'is-on' : ''}">
            <div class="d1s-lbl">核心规律</div>
            <div class="d1s-body">
              <div style="font-size:15.5px;font-weight:900;color:#FAF1DD;">同时乘或除以相同的数（零除外）</div>
              <div class="num-font" style="font-size:13px;color:#F1BD49;font-weight:800;margin-top:3px;">商不变（因为 0 不能作除数）</div>
            </div>
          </div>

          <div class="d3s-trio" style="grid-template-columns:1fr 1fr;">
            <div id="d5s-c2" class="d3s-mini ${vis.step >= 2 ? 'is-on' : ''}">
              <div style="font-size:12.5px;font-weight:800;color:#FAF1DD;">末尾有 0</div>
              <div style="font-size:16.5px;font-weight:900;color:#7CC0FA;line-height:1.2;">划同样多的 0</div>
              <div class="num-font" style="font-size:11px;font-weight:700;color:rgba(250,241,221,0.75);">2400÷60 → 240÷6</div>
            </div>
            <div id="d5s-c3" class="d3s-mini ${vis.step >= 3 ? 'is-on' : ''}">
              <div style="font-size:12.5px;font-weight:800;color:#FAF1DD;">化繁为简</div>
              <div style="font-size:16.5px;font-weight:900;color:#6AE6B4;line-height:1.2;">大数变口算</div>
              <div class="num-font" style="font-size:11px;font-weight:700;color:rgba(250,241,221,0.75);">810÷45 → 90÷5</div>
            </div>
          </div>

          <div id="d5s-c4" class="d1s-card is-next ${vis.step >= 4 ? 'is-on' : ''}">
            <div class="d1s-lbl">下一课 · 整理与复习</div>
            <div class="d1s-body">
              <div style="font-size:15.5px;font-weight:900;">串联全单元整数除法知识</div>
              <div style="font-size:12px;color:rgba(250,241,221,0.78);margin-top:2px;">把口算、竖式试商调商与商不变规律融会贯通！</div>
            </div>
          </div>
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;margin-top:8px;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在讲解，请观察动画…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const skipBtn = container.querySelector('#btn-outro-skip');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
      finishBtn.textContent = '正在讲解，请观察动画…';
    }
  }

  function applyVis() {
    if (destroyed) return;
    [1, 2, 3, 4].forEach((n) => {
      const el = container.querySelector(`#d5s-c${n}`);
      if (!el) return;
      el.classList.toggle('is-on', vis.step >= n);
      el.classList.toggle('is-hl', vis.step === n && voiceMode === 'playing');
    });
  }

  function startSequence() {
    if (destroyed) return;
    vis.step = 0;
    fallbackLine = '今天，我们发现了商不变的规律。';
    applyVis();

    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 22.75,
      text: cfg.fullCue?.text || '',
      postHoldMs: 300,
      subCues: [
        { atSec: 2.97, fn: () => { vis.step = 1; fallbackLine = '被除数和除数同时乘或除以相同的数（零除外），商不变。'; applyVis(); syncFallbackBar(); } },
        { atSec: 8.53, fn: () => { vis.step = 2; fallbackLine = '末尾有 0 时，可以同时划去同样多的 0。'; applyVis(); syncFallbackBar(); } },
        { atSec: 12.58, fn: () => { vis.step = 3; fallbackLine = '还能把两位数除法变成简单的一位数口算。'; applyVis(); syncFallbackBar(); } },
        { atSec: 16.99, fn: () => { vis.step = 4; fallbackLine = '下一课《整理与复习》，把整数除法的知识串成一张网。'; applyVis(); syncFallbackBar(); } }
      ]
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        applyVis();
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.step = 4;
        applyVis();
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') narrationSync.retryBlockedPlay();
    else startSequence();
  });

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.step = 4;
    applyVis();
    syncVoicePill();
    syncFinishBtn();
    cfg.onCompletedOnce?.();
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
  startSequence();

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}


// Unit 1 Lesson 6 《整理与复习》 Outro — 第一单元 · 知识总结（5 大核心知识卡片配合语音依次高亮，不再重复出题）
export function mountDivision6Outro(container, cfg) {
  const god = GOD_VOICE_PROFILES[cfg.god] || GOD_VOICE_PROFILES.zeus;
  const sceneTitle = cfg.sceneTitle || '第一单元 · 知识总结';
  const finishLabel = cfg.finishLabel || '完成本课';

  let unlocked = Boolean(cfg.alreadyCompletedOnce);
  let destroyed = false;

  if (cfg.soundEnabled && cfg.fullCue?.audioUrl) {
    narrationSync.preload([cfg.fullCue.audioUrl]);
  }

  const vis = { step: unlocked ? 5 : 0 };
  let voiceMode = unlocked ? 'ended' : (cfg.soundEnabled ? 'playing' : 'silent');
  let voiceNotice = '';
  let fallbackLine = '';
  try { window.scrollTo(0, 0); } catch {}

  const CARDS = [
    {
      n: 1,
      title: '口算与估算',
      sub: '利用整十数，让计算更简单。',
      ex: '150 ÷ 30 ＝ 5'
    },
    {
      n: 2,
      title: '试商与调商',
      sub: '先用接近的整十数试商，再用原除数检验。',
      ex: '27 → 30'
    },
    {
      n: 3,
      title: '竖式计算与验算',
      sub: '注意数位对齐，个位不够商 1 时写 0 占位，余数比除数小。',
      ex: '除数 × 商 + 余数 ＝ 被除数'
    },
    {
      n: 4,
      title: '商不变的规律',
      sub: '被除数和除数同时乘或除以相同的非零数，商不变。',
      ex: '4800 ÷ 400 ＝ 48 ÷ 4'
    },
    {
      n: 5,
      title: '解决实际问题',
      sub: '全部装完要进一，只求装满要去尾。',
      ex: '380 ÷ 45 ＝ 8 …… 20'
    }
  ];

  container.innerHTML = `
    <div class="duo-shell outro-shell" style="--god-accent:${god.accent};--god-soft:${god.accentSoft};">
      <header class="outro-topbar">
        <button class="intro-close-btn" id="btn-outro-back" type="button" aria-label="返回">✕</button>
        <div class="outro-top-titles">
          <div class="outro-top-kicker">${cfg.unitLabel} · 《${cfg.lessonTitle}》</div>
          <div class="outro-top-title">${sceneTitle}</div>
        </div>
        <div class="u1v-voice-inline">
          <button class="intro-voice-pill" id="btn-outro-voice" type="button" aria-label="语音重听">
            <span class="intro-voice-ico" id="outro-voice-ico" aria-hidden="true"></span>
            <span id="outro-voice-lbl">正在解说</span>
          </button>
          <button class="u1v-skip-btn is-dark" id="btn-outro-skip" type="button" style="display:none;">跳过</button>
        </div>
      </header>

      <main class="outro-micro-main is-d1s is-d6s" id="outro-main">
        <div class="d1s-stack d6s-stack">
          <div class="d1s-head">
            <div class="d1s-head-sub" style="font-size:15px;font-weight:900;color:#F1BD49;letter-spacing:0.5px;">整数除法（二）</div>
          </div>

          ${CARDS.map((c) => `
            <div id="d6s-c${c.n}" class="d1s-card d6s-card ${vis.step >= c.n ? 'is-on' : ''}">
              <div class="d6s-card-title">${c.title}</div>
              <div class="d6s-card-sub">${c.sub}</div>
              <div class="d6s-card-ex num-font">${c.ex}</div>
            </div>
          `).join('')}
        </div>

        <div class="outro-fallback-bar" id="outro-fallback-bar" style="display:none;margin-top:8px;" aria-live="polite">
          <div class="outro-fallback-notice" id="outro-fallback-notice"></div>
          <div id="outro-fallback-text"></div>
        </div>
      </main>

      <footer class="duo-footer outro-footer">
        <div class="duo-footer-inner outro-footer-row">
          ${typeof cfg.onRestart === 'function' ? `<button class="outro-restart-btn" id="btn-outro-restart" type="button" ${unlocked ? '' : 'style="display:none;"'}>↺ 重做本节</button>` : ''}
          <button class="duo-cta-btn ${unlocked ? 'is-ok' : 'is-disabled'}" id="btn-outro-finish" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? finishLabel : '正在讲解，请观察总结…'}
          </button>
        </div>
      </footer>
    </div>
  `;

  const voiceBtn = container.querySelector('#btn-outro-voice');
  const skipBtn = container.querySelector('#btn-outro-skip');
  const voiceIco = container.querySelector('#outro-voice-ico');
  const voiceLbl = container.querySelector('#outro-voice-lbl');
  const finishBtn = container.querySelector('#btn-outro-finish');
  const restartBtn = container.querySelector('#btn-outro-restart');
  const fbBar = container.querySelector('#outro-fallback-bar');
  const fbNotice = container.querySelector('#outro-fallback-notice');
  const fbText = container.querySelector('#outro-fallback-text');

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
    if (skipBtn) skipBtn.style.display = (voiceMode === 'playing' || voiceMode === 'silent' || voiceMode === 'fallback') ? '' : 'none';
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
      finishBtn.textContent = '正在讲解，请观察总结…';
    }
  }

  function applyVis(scrollCard = false) {
    if (destroyed) return;
    [1, 2, 3, 4, 5].forEach((n) => {
      const el = container.querySelector(`#d6s-c${n}`);
      if (!el) return;
      el.classList.toggle('is-on', vis.step >= n);
      el.classList.toggle('is-hl', vis.step === n && voiceMode === 'playing');
      if (scrollCard && vis.step === n && n >= 4) {
        try {
          const rect = el.getBoundingClientRect();
          const vh = window.innerHeight || 640;
          if (rect.bottom > vh - 96) {
            window.scrollBy({ top: rect.bottom - (vh - 104), behavior: 'smooth' });
          }
        } catch {}
      }
    });
  }

  function startSequence() {
    if (destroyed) return;
    vis.step = 0;
    fallbackLine = '恭喜你完成了整数除法这一单元的学习！';
    applyVis();

    const fullCue = {
      id: cfg.fullCue?.id || 'outro_full',
      audioUrl: cfg.fullCue?.audioUrl || '',
      dur: cfg.fullCue?.dur || 24.36,
      text: cfg.fullCue?.text || '',
      postHoldMs: 300,
      subCues: [
        { atSec: 4.55, fn: () => { vis.step = 1; fallbackLine = '口算与估算：利用整十数，让计算更简单。'; applyVis(true); syncFallbackBar(); } },
        { atSec: 6.34, fn: () => { vis.step = 2; fallbackLine = '试商与调商：先用接近的整十数试商，再用原除数检验。'; applyVis(true); syncFallbackBar(); } },
        { atSec: 8.06, fn: () => { vis.step = 3; fallbackLine = '竖式计算与验算：数位对齐，不够商 1 写 0 占位，余数比除数小。'; applyVis(true); syncFallbackBar(); } },
        { atSec: 11.66, fn: () => { vis.step = 4; fallbackLine = '商不变的规律：同时乘或除以相同的非零数，商不变。'; applyVis(true); syncFallbackBar(); } },
        { atSec: 16.33, fn: () => { vis.step = 5; fallbackLine = '解决实际问题：全部装完要进一，只求装满要去尾。'; applyVis(true); syncFallbackBar(); } }
      ]
    };

    narrationSync.run({
      cues: [fullCue],
      soundEnabled: Boolean(cfg.soundEnabled),
      onStateChange: ({ mode, notice }) => {
        if (destroyed) return;
        voiceMode = mode;
        voiceNotice = notice || '';
        applyVis();
        syncVoicePill();
        syncFinishBtn();
      },
      onComplete: () => {
        if (destroyed) return;
        voiceMode = 'ended';
        unlocked = true;
        vis.step = 5;
        applyVis();
        syncVoicePill();
        syncFinishBtn();
        cfg.onCompletedOnce?.();
      }
    });
  }

  voiceBtn.addEventListener('click', () => {
    audio.tap();
    if (voiceMode === 'blocked') narrationSync.retryBlockedPlay();
    else startSequence();
  });

  skipBtn?.addEventListener('click', () => {
    audio.tap();
    narrationSync.stop();
    voiceMode = 'ended';
    unlocked = true;
    vis.step = 5;
    applyVis();
    syncVoicePill();
    syncFinishBtn();
    cfg.onCompletedOnce?.();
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
  startSequence();

  return {
    destroy() {
      destroyed = true;
      narrationSync.stop();
    }
  };
}
