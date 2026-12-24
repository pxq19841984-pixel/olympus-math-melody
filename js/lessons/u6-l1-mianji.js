// 第五单元 第1课：什么是面积（丰饶庭院殿 · 德墨忒尔守护，t06-l1）
// Strictly implements 《奥林匹斯数学冒险_第五单元第1课_什么是面积_最终制作稿V2.0.md》 (4 学例题 + 1 理知识 + 3 做练习)

import { audio } from '../audio.js?v=197';
import { createLessonSession } from '../lesson-session.js?v=197';
import { keypad } from '../keypad.js?v=197';
import {
  renderLessonShell,
  renderFooterBar,
  syncCheckButton,
  blankBtnHtml,
  bindKeypadBlank,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=197';
import { renderFloatTip, renderCanvasTip } from '../u4-ui.js?v=197';

const TOTAL_STEPS = 10;
const SCHEMA_VER = 3;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识面积（面积就是面的大小）</span>',
  '★ 知识点 2：<span class="kp-text-gold">用重叠与剪拼比较面积大小</span>',
  '★ 知识点 3：<span class="kp-text-gold">用相同大小的小正方形比较面积</span>',
  '★ 知识点 4：<span class="kp-text-gold">两个半格拼成一个整格</span>',
  '★ 理知识 1/3：<span class="kp-text-gold">形状不同，面积可能相同吗？</span>',
  '★ 理知识 2/3：<span class="kp-text-gold">剪开重新拼，面积会改变吗？</span>',
  '★ 理知识 3/3：<span class="kp-text-gold">格子数量越多，面积就越大吗？</span>',
  '★ 做练习 · 宠物活动区（<span class="kp-text-gold">区分周长与面积</span>）',
  '★ 做练习 · 游戏地图建造区域（<span class="kp-text-gold">不同形状比面积</span>）',
  '★ 做练习 · 像素图案设计师（<span class="kp-text-gold">同面积不同形状</span>）'
];

// Step 0 Demeter voice audio controller (stops cleanly on leave or step switch)
let step0VoiceEl = null;
function stopStep0Voice() {
  if (step0VoiceEl) {
    try { step0VoiceEl.pause(); step0VoiceEl.currentTime = 0; } catch {}
    step0VoiceEl = null;
  }
}

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    feedback: null,
    activeBlankKey: null,
    hintsOpen: {},

    // Step 0: 美术课盖印章
    s0StampedA: false,
    s0StampedB: false,
    s0Pick: '',
    s0VoiceState: 'idle', // 'idle' | 'playing' | 'blocked' | 'ended'
    s0HighlightAnim: false,

    // Step 1: 哪张彩纸的面积大？ (0=拖重叠 -> 1=长按剪开 -> 2=拖拼合自动转90° -> 3=作答)
    s1Phase: 0,
    s1Pick: '',

    // Step 2: 屋顶安装太阳能板
    s2SolarA: [], // installed cell keys 'r,c'
    s2SolarB: [],
    s2AnsA: '',
    s2AnsB: '',
    s2Pick: '',
    s2View3D: false,

    // Step 3: 设计飞船徽章 (4 half-cells: h0, h1, h2, h3)
    s3SelectedHalf: '',
    s3Pairs: [], // [['h0','h1'], ...]
    s3Toast: '',
    s3AnsFull: '',
    s3AnsHalf: '',
    s3AnsTotal: '',

    // Steps 4–6: 理知识 1/3 ~ 3/3（先看动画，再判断）
    k1Played: false,
    k1Pick: '',
    k2Played: false,
    k2Pick: '',
    k3Played: false,
    k3Pick: '',

    // Step 7: 做练习 1/3 宠物活动区
    s5Pick: '',
    s5AnimStage: 0, // 0=idle, 1=fence lit, 2=cells lit + puppy runs!

    // Step 8: 做练习 2/3 游戏地图建造区域
    s6Q1: '',
    s6Q2: [],

    // Step 9: 做练习 3/3 像素图案设计师 (10x10, target 20 cells)
    s7Cells: [], // array of 'r,c'
    s7History: [] // stack of previous s7Cells snapshots for Undo
  };
}

// Reusable cute flat vector wooden-handle rubber stamp
function svgWoodStamp(cx, cy, { type = 'circle', label = '甲', active = false, stamped = false } = {}) {
  const isCircle = type === 'circle';
  const padColor = isCircle ? '#D94B43' : '#2E6CB8';
  const padDark = isCircle ? '#A8322B' : '#1E4E8C';
  const padW = isCircle ? 56 : 76;
  const x0 = cx - padW / 2;
  return `
    <g class="${active ? 'b2-pill-breathe' : ''}" opacity="${stamped ? 0.72 : 1}">
      <!-- Soft shadow under stamp -->
      <ellipse cx="${cx}" cy="${cy + 14}" rx="${padW / 2 + 2}" ry="5.5" fill="rgba(23,43,70,0.12)"/>
      <!-- Wooden knob handle (true circular top knob + tapered neck) -->
      <path d="M ${cx - 7.8} ${cy - 4} L ${cx - 5.2} ${cy - 22.9} A 10.5 10.5 0 1 1 ${cx + 5.2} ${cy - 22.9} L ${cx + 7.8} ${cy - 4} Z"
        fill="#B67C46" stroke="#7A4C22" stroke-width="1.4" stroke-linejoin="round"/>
      <!-- Wooden rectangular base block -->
      <rect x="${x0}" y="${cy - 6}" width="${padW}" height="11" rx="3" fill="#C9925B" stroke="#7A4C22" stroke-width="1.3"/>
      <line x1="${x0 + 3}" y1="${cy - 3.5}" x2="${x0 + padW - 3}" y2="${cy - 3.5}" stroke="rgba(255,244,218,0.45)" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Colored rubber stamp pad (exact width = 56 for 甲 circle, 76 for 乙 square!) -->
      <rect x="${x0}" y="${cy + 5}" width="${padW}" height="7.5" rx="2" fill="${padColor}" stroke="${padDark}" stroke-width="1.2"/>
      <!-- Clean white stamp label centered on round wooden knob -->
      <text x="${cx}" y="${cy - 32}" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="800" fill="#FFFFFF">${label}</text>
    </g>
  `;
}

// Reusable adorable top-down/cozy vector puppy (identical scale in both 甲 and 乙 enclosures!)
function svgCutePuppy(cx, cy, { scale = 1, id = '' } = {}) {
  return `
    <g ${id ? `id="${id}"` : ''} transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${scale})" pointer-events="none">
      <!-- Soft lawn contact shadow -->
      <ellipse cx="0" cy="4" rx="11" ry="6.5" fill="rgba(20,58,34,0.2)"/>
      <!-- Wagging tail -->
      <path class="dlh-puppy-tail" d="M -9 1 Q -15 -3 -13 -8" fill="none" stroke="#C98A42" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Fluffy golden body -->
      <ellipse cx="-2" cy="1" rx="9" ry="6" fill="#E3A65B" stroke="#9A6427" stroke-width="1"/>
      <!-- Cute paws -->
      <circle cx="5" cy="5.5" r="2.1" fill="#F8E3C0" stroke="#9A6427" stroke-width="0.7"/>
      <circle cx="-7" cy="5.5" r="2.1" fill="#F8E3C0" stroke="#9A6427" stroke-width="0.7"/>
      <!-- Red collar -->
      <path d="M 3.2 -3.2 Q 5.2 1 3.2 4.8" fill="none" stroke="#D94B43" stroke-width="2" stroke-linecap="round"/>
      <!-- Round puppy head -->
      <circle cx="7.5" cy="-1.2" r="6.2" fill="#ECC07F" stroke="#9A6427" stroke-width="1"/>
      <!-- Floppy warm brown ears -->
      <ellipse cx="4.5" cy="-5.8" rx="3.4" ry="2.2" transform="rotate(-24 4.5 -5.8)" fill="#B57532"/>
      <ellipse cx="10.5" cy="-5.5" rx="3.2" ry="2.1" transform="rotate(24 10.5 -5.5)" fill="#B57532"/>
      <!-- Bright eyes & tiny nose -->
      <circle cx="6.2" cy="-2" r="1.1" fill="#1F2937"/>
      <circle cx="9.6" cy="-2" r="1.1" fill="#1F2937"/>
      <circle cx="6.5" cy="-2.3" r="0.35" fill="#FFF"/>
      <circle cx="9.9" cy="-2.3" r="0.35" fill="#FFF"/>
      <ellipse cx="8.1" cy="0.3" rx="1.4" ry="1" fill="#2A1D14"/>
      <path d="M 6.9 1.7 Q 8.1 2.9 9.3 1.7" fill="none" stroke="#7A4A20" stroke-width="0.85" stroke-linecap="round"/>
    </g>
  `;
}

// Single realistic deep-blue solar photovoltaic panel cell
function svgSolarPanelCell(x, y, u, { glint = false } = {}) {
  const pad = 2;
  const w = u - pad * 2;
  const h = u - pad * 2;
  return `
    <g pointer-events="none">
      <rect x="${x + pad}" y="${y + pad}" width="${w}" height="${h}" rx="2.5" fill="#173D7A" stroke="#60A5FA" stroke-width="1"/>
      <line x1="${x + pad + w / 2}" y1="${y + pad}" x2="${x + pad + w / 2}" y2="${y + pad + h}" stroke="rgba(191,219,254,0.45)" stroke-width="0.8"/>
      <line x1="${x + pad}" y1="${y + pad + h / 2}" x2="${x + pad + w}" y2="${y + pad + h / 2}" stroke="rgba(191,219,254,0.45)" stroke-width="0.8"/>
      <polygon points="${x + pad + 2},${y + pad + 2} ${x + pad + w * 0.55},${y + pad + 2} ${x + pad + 2},${y + pad + h * 0.55}" fill="rgba(255,255,255,0.16)"/>
      ${glint ? `<rect class="mj-solar-glint" x="${x + pad}" y="${y + pad}" width="${w}" height="${h}" rx="2.5" fill="rgba(253,224,71,0.32)"/>` : ''}
    </g>
  `;
}

export function mountUnit6Lesson1Mianji(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = makeInitialLocal();
  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't06-l1',
    templeId: 't06',
    lessonTitle: '什么是面积',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '美术课盖印章', '哪张彩纸面积大', '屋顶装太阳能板', '设计飞船徽章',
      '理知识：形状不同比面积', '理知识：剪拼面积不变', '理知识：统一方格大小',
      '宠物活动区', '游戏地图建造区', '像素图案设计师'
    ],
    local,
    onRender: () => { stopStep0Voice(); stopAnimState(animState); render(); },
    onLeave: () => { stopStep0Voice(); stopAnimState(animState); keypad.close(); onBack(); },
    onVictory: () => finishLesson()
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    const keepStep = Math.min(local.step || 0, TOTAL_STEPS - 1);
    Object.assign(local, fresh, { step: keepStep });
  }
  if (!Array.isArray(local.s2SolarA)) local.s2SolarA = [];
  if (!Array.isArray(local.s2SolarB)) local.s2SolarB = [];
  if (!Array.isArray(local.s3Pairs)) local.s3Pairs = [];
  if (!Array.isArray(local.s6Q2)) local.s6Q2 = [];
  if (!Array.isArray(local.s7Cells)) local.s7Cells = [];
  if (!Array.isArray(local.s7History)) local.s7History = [];

  if (previewVictory) {
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
  }

  function recordResult(idx, ok) {
    if (local.scoredSteps[idx] === undefined) {
      local.scoredSteps[idx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(idx, ok);
  }

  function openNotes() {
    openNotesDialog('什么是面积', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">什么是面积？</div>
        <div>• <strong>物体表面或封闭平面图形的大小，就是它的面积</strong>。</div>
        <div>• 面积关注整个面的大小，周长关注一圈边界的长度；周长相同，面积不一定相同。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">怎样比较面积大小？</div>
        <div>• 常用方法：观察、重叠、剪拼、数<strong>相同大小</strong>的小方格。</div>
        <div>• 剪开、移动、旋转后无重叠无缺失地拼合，面积不变；两个半格可以拼成一个整格。</div>
      </div>
    `);
  }

  function finishLesson() {
    stopStep0Voice();
    keypad.close();
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't06',
      lessonId: 't06-l1',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: true
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function bindHint(mainEl, idx) {
    mainEl.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintsOpen[idx] = true;
      render();
    });
  }

  function playStep0DemeterVoice() {
    stopStep0Voice();
    if (!state.soundEnabled) {
      local.s0VoiceState = 'blocked';
      return;
    }
    const el = new Audio('./assets/audio/intros/step_t06-l1_s0.mp3?ar=1');
    el.preload = 'auto';
    step0VoiceEl = el;
    el.addEventListener('playing', () => {
      local.s0VoiceState = 'playing';
      const btn = container.querySelector('#s0-voice-btn');
      if (btn) btn.textContent = '🔊 解说中';
    });
    el.addEventListener('ended', () => {
      local.s0VoiceState = 'ended';
      const btn = container.querySelector('#s0-voice-btn');
      if (btn) btn.textContent = '↻ 重听';
    });
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        local.s0VoiceState = 'blocked';
        const btn = container.querySelector('#s0-voice-btn');
        if (btn) btn.textContent = '▶ 听解说';
      });
    }
  }

  /* ==========================================================================
     Step 0: 学例题 1/4 · 美术课盖印章（甲圆 d=56 vs 乙正 s=76）
     ========================================================================== */
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const bothStamped = local.s0StampedA && local.s0StampedB;

    let canvasTip = '';
    if (!locked) {
      if (!local.s0StampedA) {
        canvasTip = renderCanvasTip('第一步', '点击甲印章，盖个印子', { xPct: 33, yPct: -4, arrowPct: 45 });
      } else if (!local.s0StampedB) {
        canvasTip = renderCanvasTip('第二步', '点击乙印章，再盖一个印子', { xPct: 67, yPct: -4, arrowPct: 55 });
      }
    }

    const demeterBubbleHtml = locked ? `
      <div class="mj-demeter-bubble" role="status">
        <img src="./assets/processed/god_06_demeter.webp?v=197" alt="德墨忒尔" class="mj-god-mini"/>
        <div class="mj-demeter-bubble-text">
          <strong style="color:#8C5B12;">德墨忒尔：</strong>物体表面或封闭平面图形的大小，就是它的<strong>面积</strong>！
        </div>
        <button type="button" class="mj-demeter-bubble-btn" id="s0-voice-btn">
          ${local.s0VoiceState === 'playing' ? '🔊 解说中' : (local.s0VoiceState === 'blocked' ? '▶ 听解说' : '↻ 重听')}
        </button>
      </div>
    ` : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">美术课上有两枚印章。盖一盖，看看哪枚印章印出的图案占据的纸面更大。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${bothStamped && !locked ? `
          <div class="duo-method-card ${!local.s0Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;padding:9px 11px;">
            <div style="font-size:13.5px;font-weight:800;color:#172B46;display:flex;align-items:center;gap:6px;">
              <span class="b2-float-tag">第三步</span>
              <span>哪个图案占据的纸面更大？</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
              ${['甲', '乙', '一样大'].map((v) => {
                let cls = local.s0Pick === v ? 'selected' : '';
                if (checked && local.s0Pick === v) cls = v === '乙' ? 'correct' : 'wrong';
                return `<button class="duo-seg-btn ${cls}" data-s0="${v}" type="button" style="min-height:40px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="cr-shell is-minimal">
          ${demeterBubbleHtml}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" viewBox="0 0 320 206" role="img" aria-label="美术课盖印章画布">
              <!-- Blank white drawing paper below -->
              <rect x="20" y="96" width="280" height="102" rx="10" fill="#FFFFFF" stroke="#DDD1B8" stroke-width="1.6"/>
              <text x="96" y="191.5" text-anchor="middle" font-size="9" font-weight="700" fill="#172B46">甲印迹</text>
              <text x="220" y="191.5" text-anchor="middle" font-size="9" font-weight="700" fill="#172B46">乙印迹</text>

              <!-- Exact proportional stamped shapes: 甲 solid circle d=56 (r=28), 乙 solid square 76x76 -->
              ${local.s0StampedA ? `
                <circle cx="96" cy="142" r="28" fill="#D94B43" class="${locked ? 'mj-hi-a' : ''}"/>
              ` : ''}
              ${local.s0StampedB ? `
                <rect x="182" y="104" width="76" height="76" rx="2" fill="#2E6CB8" class="${locked ? 'mj-hi-b' : ''}"/>
              ` : ''}

              <!-- Stamp 甲 (clickable when phase 0) -->
              <g id="s0-stamp-a" style="cursor:${!local.s0StampedA && !locked ? 'pointer' : 'default'};">
                <rect x="48" y="20" width="96" height="72" fill="transparent"/>
                <g id="s0-stamp-a-body" class="${locked ? 'mj-hi-a' : ''}">
                  ${svgWoodStamp(96, 70, { type: 'circle', label: '甲', active: !local.s0StampedA && !locked, stamped: local.s0StampedA })}
                </g>
              </g>

              <!-- Stamp 乙 (clickable when phase 1) -->
              <g id="s0-stamp-b" style="cursor:${local.s0StampedA && !local.s0StampedB && !locked ? 'pointer' : 'default'};">
                <rect x="168" y="20" width="104" height="72" fill="transparent"/>
                <g id="s0-stamp-b-body" class="${locked ? 'mj-hi-b' : ''}">
                  ${svgWoodStamp(220, 70, { type: 'square', label: '乙', active: local.s0StampedA && !local.s0StampedB && !locked, stamped: local.s0StampedB })}
                </g>
              </g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s0-reset" type="button" ${!local.s0StampedA ? 'disabled' : ''}>重盖</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[0], '只看印章在纸上留下的图案，比较整个面的大小。') : ''}
      </div>
    `;

    // Rock-solid 60fps SVG transform press-down & spring-back animation (immune to iOS CSS transform quirks)
    let isPressing = false;
    const animateStampPress = (el, dy, done) => {
      if (isPressing) return;
      if (!el) { done(); return; }
      isPressing = true;
      stopAnimState(animState);
      const downMs = 155;
      const upMs = 175;
      const t0 = performance.now();
      let popped = false;
      const tick = (now) => {
        const dt = now - t0;
        if (dt < downMs) {
          const p = dt / downMs;
          const ease = 1 - Math.pow(1 - p, 2.5);
          el.setAttribute('transform', `translate(0,${(dy * ease).toFixed(1)})`);
          animState.rafId = requestAnimationFrame(tick);
        } else {
          if (!popped) {
            popped = true;
            try { audio.pop(); } catch {}
          }
          const pUp = Math.min(1, (dt - downMs) / upMs);
          const easeUp = 1 - Math.pow(1 - pUp, 2.2);
          el.setAttribute('transform', `translate(0,${(dy * (1 - easeUp)).toFixed(1)})`);
          if (pUp < 1) {
            animState.rafId = requestAnimationFrame(tick);
          } else {
            el.removeAttribute('transform');
            animState.rafId = null;
            isPressing = false;
            done();
          }
        }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    mainEl.querySelector('#s0-stamp-a')?.addEventListener('click', () => {
      if (locked || local.s0StampedA) return;
      audio.tap();
      animateStampPress(mainEl.querySelector('#s0-stamp-a-body'), 64, () => {
        local.s0StampedA = true;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#s0-stamp-b')?.addEventListener('click', () => {
      if (locked || !local.s0StampedA || local.s0StampedB) return;
      audio.tap();
      animateStampPress(mainEl.querySelector('#s0-stamp-b-body'), 64, () => {
        local.s0StampedB = true;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#s0-reset')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s0StampedA = false;
      local.s0StampedB = false;
      local.s0Pick = '';
      local.feedback = null;
      render();
    });

    mainEl.querySelectorAll('[data-s0]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s0Pick = b.dataset.s0;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#s0-voice-btn')?.addEventListener('click', () => {
      audio.tap();
      playStep0DemeterVoice();
    });

    bindHint(mainEl, 0);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: bothStamped && Boolean(local.s0Pick),
      missingMsg: !local.s0StampedA
        ? '请先点击甲印章盖一个印子'
        : (!local.s0StampedB ? '请再点击乙印章盖一个印子' : '请在上方选择哪个图案占据的纸面更大'),
      onCheck: () => {
        const ok = local.s0Pick === '乙';
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 选对了！面积就是面的大小！',
            msg: '乙印章印出的蓝色正方形占的纸面更大。物体表面或封闭平面图形的大小叫作面积。'
          };
          render();
          playStep0DemeterVoice();
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再比一比两个印迹的面积',
            msg: '比较两个印迹所占纸面的大小，不是比较印章手柄或高度。'
          };
          render();
        }
      },
      onContinue: () => { stopStep0Voice(); session.advanceNext(); },
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 1: 学例题 2/4 · 哪张彩纸的面积大？
     Exact u = 24px: 甲 Gold 4x4 (96x96) at (28, 44)..(124, 140)
                     乙 Blue 5x3 (120x72) at (162, 68)..(282, 140)
     State 0: drag blue onto gold -> snap bottom-left (28,68)..(148,140)
     State 1: hold 0.5s on protruding 1x3 right strip (124,68)..(148,140) -> auto-cut & detach to (140,68)..(164,140)
     State 2: drag detached strip (auto-rotates 90° to 72x24!) -> snap top-left (28,44)..(100,68), leaving gold 1x1 (100,44)..(124,68)!
     State 3: choice card above canvas (甲 / 乙 / 一样大)
     ========================================================================== */
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const p = local.s1Phase;
    const U = 24;
    const GX = 28, GY = 44, GW = 4 * U, GH = 4 * U; // Gold: (28,44)..(124,140)
    const BX0 = 162, BY0 = 68, BW = 5 * U, BH = 3 * U; // Blue init: (162,68)..(282,140)

    let topTip = '';
    let canvasTip = '';
    if (!locked) {
      if (p === 0) canvasTip = renderCanvasTip('第一步', '把蓝色彩纸拖到金色彩纸上', { xPct: 64, yPct: 18, arrowPct: 58 });
      else if (p === 1) canvasTip = renderCanvasTip('第二步', '按住蓝色多出的部分，沿虚线剪开', { xPct: 52, yPct: 18, arrowPct: 35 });
      else if (p === 2) canvasTip = renderCanvasTip('第三步', '拖动剪下的纸条，放到金色空处', { xPct: 54, yPct: 18, arrowPct: 44 });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">这两张彩纸，哪一张的面积更大？把它们重叠、剪拼后比一比。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${p >= 3 ? `
          <div class="duo-method-card ${!local.s1Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;padding:9px 11px;">
            <div style="font-size:13.5px;font-weight:800;color:#172B46;display:flex;align-items:center;gap:6px;">
              <span class="b2-float-tag">第四步</span>
              <span>哪张彩纸的面积更大？</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
              ${['甲', '乙', '一样大'].map((v) => {
                let cls = local.s1Pick === v ? 'selected' : '';
                if (checked && local.s1Pick === v) cls = v === '甲' ? 'correct' : 'wrong';
                return `<button class="duo-seg-btn ${cls}" data-s1="${v}" type="button" style="min-height:40px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            ${canvasTip}
            <svg class="cr-svg" id="s1-svg" viewBox="0 0 320 176" role="img" aria-label="重叠剪拼比较彩纸面积">
              <!-- Fixed Golden Paper 甲 (4×4 = 96×96) -->
              <rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" rx="2" fill="#E8B84B" stroke="#A67419" stroke-width="1.8"/>
              <text x="${GX + GW / 2}" y="160" text-anchor="middle" font-size="12.5" font-weight="900" fill="#8C5B12">甲（金色彩纸）</text>

              ${p === 0 ? `
                <!-- Draggable full Blue Paper 乙 (5×3 = 120×72) -->
                <text x="${BX0 + BW / 2}" y="160" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1E4E8C">乙（蓝色彩纸）</text>
                <g id="s1-drag-blue" style="cursor:grab;touch-action:none;">
                  <rect class="mj-breathe-blue" x="${BX0}" y="${BY0}" width="${BW}" height="${BH}" rx="2" fill="rgba(59,130,246,0.88)" stroke="#1D4ED8" stroke-width="2"/>
                  <text x="${BX0 + BW / 2}" y="${BY0 + BH / 2 + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#FFFFFF" pointer-events="none">按住拖动</text>
                </g>
              ` : ''}

              ${p >= 1 ? `
                <!-- Main overlapping Blue 4×3 section (fixed at bottom-left of gold) -->
                <rect x="${GX}" y="${GY + U}" width="${GW}" height="${3 * U}" fill="rgba(59,130,246,0.86)" stroke="#1D4ED8" stroke-width="1.6"/>
              ` : ''}

              ${p === 1 ? `
                <!-- Protruding Blue 1×3 strip: press & hold 0.5s to auto-cut! -->
                <g id="s1-hold-strip" style="cursor:pointer;touch-action:none;">
                  <rect class="mj-breathe-blue" x="${GX + GW}" y="${GY + U}" width="${U}" height="${3 * U}" fill="rgba(59,130,246,0.92)" stroke="#1D4ED8" stroke-width="2"/>
                  <!-- Extra generous hit pad -->
                  <rect x="${GX + GW - 8}" y="${GY + U - 8}" width="${U + 22}" height="${3 * U + 16}" fill="transparent"/>
                </g>
                <!-- Dashed cut boundary line + live hold progress line -->
                <line x1="${GX + GW}" y1="${GY + U - 4}" x2="${GX + GW}" y2="${GY + GH + 4}" stroke="#E04638" stroke-width="2.2" stroke-dasharray="4 3" pointer-events="none"/>
                <line id="s1-cut-prog" x1="${GX + GW}" y1="${GY + U}" x2="${GX + GW}" y2="${GY + U}" stroke="#FDE047" stroke-width="3.6" stroke-linecap="round" pointer-events="none"/>
              ` : ''}

              ${p === 2 ? `
                <!-- Subtle dashed target zone on uncovered top of Gold (4×1) -->
                <rect x="${GX}" y="${GY}" width="${GW}" height="${U}" fill="rgba(255,255,255,0.22)" stroke="#1D4ED8" stroke-width="1.8" stroke-dasharray="5 3.5" pointer-events="none"/>
                <!-- Detached 1×3 strip ready to drag (auto-rotates 90° to 3×1 on drag!) -->
                <g id="s1-drag-strip" style="cursor:grab;touch-action:none;">
                  <rect id="s1-strip-rect" class="mj-breathe-blue" x="${GX + GW + 16}" y="${GY + U}" width="${U}" height="${3 * U}" rx="2" fill="rgba(59,130,246,0.92)" stroke="#1D4ED8" stroke-width="2"/>
                  <rect id="s1-strip-hit" x="${GX + GW + 4}" y="${GY + U - 10}" width="${U + 24}" height="${3 * U + 20}" fill="transparent"/>
                </g>
              ` : ''}

              ${p >= 3 ? `
                <!-- Snapped 3×1 rotated blue strip on top-left of Gold, leaving exact 1×1 Gold uncovered! -->
                <rect x="${GX}" y="${GY}" width="${3 * U}" height="${U}" fill="rgba(59,130,246,0.88)" stroke="#1D4ED8" stroke-width="1.6"/>
                ${locked ? `
                  <rect x="${GX + 3 * U}" y="${GY}" width="${U}" height="${U}" fill="rgba(254,240,138,0.55)" stroke="#C93B2B" stroke-width="2.4"/>
                  <text x="${GX + 3.5 * U + 24}" y="${GY + 15}" font-size="11.5" font-weight="900" fill="#B94133">← 甲多出这一块</text>
                ` : ''}
              ` : ''}
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s1-undo" type="button" ${p === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s1-reset" type="button" ${p === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[1], '观察重新拼合以后，哪张彩纸还有多出的部分。') : ''}
      </div>
    `;

    const svgEl = mainEl.querySelector('#s1-svg');
    const toSvgPt = (ev) => {
      const r = svgEl.getBoundingClientRect();
      return {
        x: ((ev.clientX - r.left) / r.width) * 320,
        y: ((ev.clientY - r.top) / r.height) * 176
      };
    };

    // Phase 0: Drag blue rectangle onto golden square
    const dragBlue = mainEl.querySelector('#s1-drag-blue');
    if (dragBlue && !locked) {
      let dragging = false;
      let startPt = null;
      let curDx = 0, curDy = 0;
      dragBlue.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragBlue.setPointerCapture?.(e.pointerId);
        dragging = true;
        startPt = toSvgPt(e);
        curDx = 0; curDy = 0;
        dragBlue.style.cursor = 'grabbing';
      });
      dragBlue.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const pt = toSvgPt(e);
        curDx = pt.x - startPt.x;
        curDy = pt.y - startPt.y;
        dragBlue.setAttribute('transform', `translate(${curDx.toFixed(1)},${curDy.toFixed(1)})`);
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        dragBlue.style.cursor = 'grab';
        const finalX = BX0 + curDx;
        const finalY = BY0 + curDy;
        // Generous snap zone overlapping Gold
        if (finalX < GX + GW + 20 && finalX + BW > GX - 20 && finalY < GY + GH + 25 && finalY + BH > GY - 25) {
          audio.pop();
          local.s1Phase = 1;
          local.feedback = null;
          render();
        } else {
          dragBlue.setAttribute('transform', '');
        }
      };
      dragBlue.addEventListener('pointerup', endDrag);
      dragBlue.addEventListener('pointercancel', endDrag);
    }

    // Phase 1: Press & hold 0.5s on protruding 1×3 blue strip to auto-cut
    const holdStrip = mainEl.querySelector('#s1-hold-strip');
    if (holdStrip && !locked) {
      const progLine = mainEl.querySelector('#s1-cut-prog');
      let holdStart = 0;
      let holdRaf = null;
      const HOLD_MS = 480;
      const cancelHold = () => {
        if (holdRaf) cancelAnimationFrame(holdRaf);
        holdRaf = null;
        holdStart = 0;
        if (progLine) progLine.setAttribute('y2', String(GY + U));
      };
      holdStrip.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        holdStrip.setPointerCapture?.(e.pointerId);
        audio.tap();
        holdStart = performance.now();
        const step = (now) => {
          const frac = Math.min(1, (now - holdStart) / HOLD_MS);
          if (progLine) progLine.setAttribute('y2', (GY + U + 3 * U * frac).toFixed(1));
          if (frac >= 1) {
            holdRaf = null;
            audio.pop();
            local.s1Phase = 2;
            local.feedback = null;
            render();
          } else {
            holdRaf = requestAnimationFrame(step);
          }
        };
        holdRaf = requestAnimationFrame(step);
      });
      holdStrip.addEventListener('pointerup', cancelHold);
      holdStrip.addEventListener('pointercancel', cancelHold);
    }

    // Phase 2: Drag detached 1×3 strip — auto-rotates 90° to 3×1 (72×24) on drag start!
    const dragStrip = mainEl.querySelector('#s1-drag-strip');
    if (dragStrip && !locked) {
      const stripRect = mainEl.querySelector('#s1-strip-rect');
      const stripHit = mainEl.querySelector('#s1-strip-hit');
      let dragging = false;
      let curX = GX + GW + 16, curY = GY + U;
      dragStrip.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragStrip.setPointerCapture?.(e.pointerId);
        dragging = true;
        audio.tap();
        // Auto-rotate 90° immediately into horizontal 3×1 (72×24) centered under finger!
        const pt = toSvgPt(e);
        curX = pt.x - (3 * U) / 2;
        curY = pt.y - U / 2;
        stripRect.setAttribute('width', String(3 * U));
        stripRect.setAttribute('height', String(U));
        stripRect.setAttribute('x', curX.toFixed(1));
        stripRect.setAttribute('y', curY.toFixed(1));
        stripHit.setAttribute('width', String(3 * U + 16));
        stripHit.setAttribute('height', String(U + 16));
        stripHit.setAttribute('x', (curX - 8).toFixed(1));
        stripHit.setAttribute('y', (curY - 8).toFixed(1));
      });
      dragStrip.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const pt = toSvgPt(e);
        curX = pt.x - (3 * U) / 2;
        curY = pt.y - U / 2;
        stripRect.setAttribute('x', curX.toFixed(1));
        stripRect.setAttribute('y', curY.toFixed(1));
        stripHit.setAttribute('x', (curX - 8).toFixed(1));
        stripHit.setAttribute('y', (curY - 8).toFixed(1));
      });
      const endStrip = () => {
        if (!dragging) return;
        dragging = false;
        // Snap if near gold's uncovered top strip (GX..GX+GW, GY..GY+U)
        const cx = curX + (3 * U) / 2;
        const cy = curY + U / 2;
        if (cx >= GX - 24 && cx <= GX + GW + 28 && cy >= GY - 28 && cy <= GY + U + 34) {
          audio.pop();
          local.s1Phase = 3;
          local.feedback = null;
          render();
        } else {
          // Return upright to detached position
          stripRect.setAttribute('width', String(U));
          stripRect.setAttribute('height', String(3 * U));
          stripRect.setAttribute('x', String(GX + GW + 16));
          stripRect.setAttribute('y', String(GY + U));
          stripHit.setAttribute('width', String(U + 24));
          stripHit.setAttribute('height', String(3 * U + 20));
          stripHit.setAttribute('x', String(GX + GW + 4));
          stripHit.setAttribute('y', String(GY + U - 10));
        }
      };
      dragStrip.addEventListener('pointerup', endStrip);
      dragStrip.addEventListener('pointercancel', endStrip);
    }

    mainEl.querySelector('#s1-undo')?.addEventListener('click', () => {
      if (locked || local.s1Phase === 0) return;
      audio.tap();
      local.s1Phase = Math.max(0, local.s1Phase - 1);
      if (local.s1Phase < 3) local.s1Pick = '';
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#s1-reset')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s1Phase = 0;
      local.s1Pick = '';
      local.feedback = null;
      render();
    });
    mainEl.querySelectorAll('[data-s1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s1Pick = b.dataset.s1;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 1);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s1Phase >= 3 && Boolean(local.s1Pick),
      missingMsg: local.s1Phase < 3 ? '请先按提示拖动重叠、长按剪开并重新拼合彩纸' : '请在上方选择面积更大的彩纸',
      onCheck: () => {
        const ok = local.s1Pick === '甲';
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 比对了！甲（金色彩纸）面积更大！',
            msg: '剪开、移动和旋转没有改变纸片的面积。把蓝色彩纸重新拼合后，金色彩纸还有剩余，所以甲的面积更大。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看看拼合后哪张彩纸还有剩余',
            msg: '剪拼不会改变纸片的面积。看看哪张彩纸仍有没有被覆盖的部分。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 2: 学例题 3/4 · 屋顶安装太阳能板
     甲: rows [4, 4, 2] = 10 cells; 乙: rows [3, 3, 3, 2] = 11 cells (same cell u=27!)
     Clean flat top-down view; all solar panels auto-install upon correct check.
     ========================================================================== */
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const U = 27;
    const ROOF_A_ROWS = [4, 4, 2]; // 10 cells
    const ROOF_B_ROWS = [3, 3, 3, 2]; // 11 cells
    const AX = 24, AY = 24;
    const BX = 186, BY = 24;

    const allCellsA = [];
    ROOF_A_ROWS.forEach((cnt, r) => { for (let c = 0; c < cnt; c++) allCellsA.push(`${r},${c}`); });
    const allCellsB = [];
    ROOF_B_ROWS.forEach((cnt, r) => { for (let c = 0; c < cnt; c++) allCellsB.push(`${r},${c}`); });

    const bothTyped = Boolean(local.s2AnsA.trim() && local.s2AnsB.trim());

    const renderRoofSvg = (side, ox, oy, rows) => {
      const colsMax = Math.max(...rows);
      const rowsCnt = rows.length;
      const rw = colsMax * U + 16;
      const rh = rowsCnt * U + 16;
      const cells = [];
      rows.forEach((cnt, r) => {
        for (let c = 0; c < cnt; c++) {
          const cx = ox + c * U;
          const cy = oy + r * U;
          cells.push(`
            <g>
              <rect x="${cx}" y="${cy}" width="${U}" height="${U}" fill="#F8F4EA" stroke="#9A8D76" stroke-width="1.25"/>
              ${locked ? svgSolarPanelCell(cx, cy, U) : ''}
            </g>
          `);
        }
      });

      // Architectural flat-roof house shell (clean top-down view)
      return `
        <g>
          <!-- Outer parapet / flat roof border -->
          <rect x="${ox - 8}" y="${oy - 8}" width="${rw}" height="${rh}" rx="6" fill="#D5CCB8" stroke="#8A7E6B" stroke-width="1.8"/>
          <rect x="${ox - 4}" y="${oy - 4}" width="${rw - 8}" height="${rh - 8}" rx="3" fill="#E6DFCF" stroke="#B6AB95" stroke-width="1"/>
          ${cells.join('')}
          <text x="${ox + (colsMax * U) / 2}" y="${oy + rh + 12}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">${side === 'A' ? '甲屋顶' : '乙屋顶'}${locked ? `（${side === 'A' ? '10' : '11'}块）` : ''}</text>
        </g>
      `;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两栋房屋的屋顶可安装区域如图，每个小方格都能安装一块同样大小的太阳能板。哪块屋顶的可安装区域面积更大？</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card" style="gap:7px;padding:9px 11px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;display:flex;align-items:center;gap:6px;">
            <span class="b2-float-tag">第一步</span>
            <span>数一数两块屋顶各能安装多少块太阳能板</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;">
            <div style="display:inline-flex;align-items:center;gap:5px;">
              <span style="font-size:13.5px;font-weight:800;color:#172B46;">甲屋顶</span>
              ${blankBtnHtml('s2a', local.s2AnsA, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s2AnsA.trim() === '10', isNext: !local.s2AnsA, minW: 46 })}
              <span style="font-size:13.5px;font-weight:800;color:#172B46;">块</span>
            </div>
            <div style="display:inline-flex;align-items:center;gap:5px;">
              <span style="font-size:13.5px;font-weight:800;color:#172B46;">乙屋顶</span>
              ${blankBtnHtml('s2b', local.s2AnsB, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s2AnsB.trim() === '11', isNext: Boolean(local.s2AnsA) && !local.s2AnsB, minW: 46 })}
              <span style="font-size:13.5px;font-weight:800;color:#172B46;">块</span>
            </div>
          </div>

          ${bothTyped ? `
            <div style="border-top:1px dashed #E5D9C0;padding-top:7px;display:flex;flex-direction:column;gap:6px;" class="${!local.s2Pick && !locked ? 'b2-card-breathe' : ''}">
              <div style="font-size:13px;font-weight:800;color:#172B46;display:flex;align-items:center;gap:6px;">
                <span class="b2-float-tag">第二步</span>
                <span>哪块屋顶的可安装区域面积更大？</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
                ${[{ id: '甲', lbl: '甲屋顶' }, { id: '乙', lbl: '乙屋顶' }, { id: '一样大', lbl: '一样大' }].map((o) => {
                  let cls = local.s2Pick === o.id ? 'selected' : '';
                  if (checked && local.s2Pick === o.id) cls = o.id === '乙' ? 'correct' : 'wrong';
                  return `<button class="duo-seg-btn ${cls}" data-s2pick="${o.id}" type="button" style="min-height:38px;font-size:14px;" ${locked ? 'disabled' : ''}>${o.lbl}</button>`;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain" style="overflow:hidden;">
            <div class="mj-roof-stage">
              <svg class="cr-svg" id="s2-svg" viewBox="0 0 320 176" role="img" aria-label="两栋房屋平顶太阳能板安装区域俯视图">
                ${renderRoofSvg('A', AX, AY, ROOF_A_ROWS)}
                ${renderRoofSvg('B', BX, BY, ROOF_B_ROWS)}
              </svg>
            </div>
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[2], '每一块板占的面积一样大，按行数一数两块屋顶各有几个小方格。') : ''}
      </div>
    `;

    // Bind keypad blanks
    const s2CheckReady = () => Boolean(local.s2AnsA.trim() && local.s2AnsB.trim() && local.s2Pick);
    const s2OnUpdate = () => {
      // As soon as both roof numbers are entered, reveal the Step 2 choice row!
      if (local.s2AnsA.trim() && local.s2AnsB.trim() && !mainEl.querySelector('[data-s2pick]')) {
        render();
        return;
      }
      syncCheckButton(container, s2CheckReady(), runS2Check);
    };
    const runS2Check = () => {
      const ok = local.s2AnsA.trim() === '10' && local.s2AnsB.trim() === '11' && local.s2Pick === '乙';
      recordResult(2, ok);
      if (ok) {
        keypad.close();
        audio.correct();
        local.s2SolarA = [...allCellsA];
        local.s2SolarB = [...allCellsB];
        local.s2View3D = false;
        local.feedback = {
          ok: true,
          head: '✦ 铺设完成！乙屋顶面积更大！',
          msg: '每块太阳能板占的面积一样大。乙屋顶需要 11 块，比甲屋顶的 10 块更多，所以乙屋顶的可安装区域面积更大。太阳能板可以把太阳光能转化为电能。'
        };
        render();
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          head: '再数一数两块屋顶的方格数量',
          msg: '可以一行一行地数一数甲屋顶和乙屋顶各有几个小方格，再比较大小。'
        };
        render();
      }
    };
    bindKeypadBlank(container, mainEl, local, 's2a', () => local.s2AnsA, (v) => { local.s2AnsA = v; local.feedback = null; }, { locked, maxLen: 2, onUpdate: s2OnUpdate, onRender: render });
    bindKeypadBlank(container, mainEl, local, 's2b', () => local.s2AnsB, (v) => { local.s2AnsB = v; local.feedback = null; }, { locked, maxLen: 2, onUpdate: s2OnUpdate, onRender: render });

    mainEl.querySelectorAll('[data-s2pick]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s2Pick = b.dataset.s2pick;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 2);

    const ready = s2CheckReady();
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: !bothTyped ? '请先填出甲、乙屋顶各能安装多少块太阳能板' : '请再选择哪块屋顶的可安装区域面积更大',
      onCheck: runS2Check,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 3: 学例题 4/4 · 设计飞船徽章 (4×4 grid, 6 full + 4 exact half = 8)
     Polygon: (2,0),(3,1),(3,3),(4,4),(0,4),(1,3),(1,1)
     ========================================================================== */
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const U = 34;
    const OX = 28, OY = 22;
    const gx = (c) => OX + c * U;
    const gy = (r) => OY + r * U;

    // 4 exact half-cells (diagonal triangles)
    const HALVES = [
      { id: 'h0', c: 1, r: 0, pts: `${gx(1)},${gy(1)} ${gx(2)},${gy(1)} ${gx(2)},${gy(0)}`, cx: gx(1.66), cy: gy(0.66) },
      { id: 'h1', c: 2, r: 0, pts: `${gx(2)},${gy(0)} ${gx(2)},${gy(1)} ${gx(3)},${gy(1)}`, cx: gx(2.34), cy: gy(0.66) },
      { id: 'h2', c: 0, r: 3, pts: `${gx(0)},${gy(4)} ${gx(1)},${gy(4)} ${gx(1)},${gy(3)}`, cx: gx(0.66), cy: gy(3.66) },
      { id: 'h3', c: 3, r: 3, pts: `${gx(3)},${gy(3)} ${gx(3)},${gy(4)} ${gx(4)},${gy(4)}`, cx: gx(3.34), cy: gy(3.66) }
    ];
    const FULLS = [
      [1, 1], [2, 1],
      [1, 2], [2, 2],
      [1, 3], [2, 3]
    ];
    const pairedIds = new Set(local.s3Pairs.flat());
    const allPaired = local.s3Pairs.length >= 2;

    const remHalves = HALVES.filter((h) => !pairedIds.has(h.id)).map((h) => h.id);
    const remLoc = (remHalves.includes('h2') && remHalves.includes('h3')) ? '底部两个'
      : ((remHalves.includes('h0') && remHalves.includes('h1')) ? '顶部两个' : '剩下两个');
    const s3StepText = local.s3Pairs.length === 0
      ? (local.s3SelectedHalf ? '再点另一个发光半格，拼成第 1 个整格' : '点击两个发光半格，拼成第 1 个整格（共 2 组）')
      : (local.s3SelectedHalf ? '再点最后一个发光半格，完成拼格！' : `已拼 1/2 组！再点击${remLoc}发光半格`);
    const topTip = !locked && !allPaired
      ? renderFloatTip('第一步', s3StepText, { arrowPct: 30 })
      : '';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下面的飞船徽章，面积相当于多少个小方格的面积？把两个半格拼成一整格，再数一数。</h1>
      <div class="duo-stage" style="gap:7px;">
        ${allPaired ? `
          <div class="duo-method-card ${(!local.s3AnsFull || !local.s3AnsHalf || !local.s3AnsTotal) && !locked ? 'b2-card-breathe' : ''}" style="gap:7px;padding:9px 11px;">
            <div style="font-size:13px;font-weight:800;color:#172B46;display:flex;align-items:center;gap:6px;">
              <span class="b2-float-tag">第二步</span>
              <span>填出面积：</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:800;color:#172B46;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>原图有</span>
                ${blankBtnHtml('s3f', local.s3AnsFull, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s3AnsFull.trim() === '6', isNext: !local.s3AnsFull, minW: 44 })}
                <span>个完整小方格</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>半格拼成了</span>
                ${blankBtnHtml('s3h', local.s3AnsHalf, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s3AnsHalf.trim() === '2', isNext: Boolean(local.s3AnsFull) && !local.s3AnsHalf, minW: 44 })}
                <span>个完整小方格</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span>图案面积相当于</span>
                ${blankBtnHtml('s3t', local.s3AnsTotal, { activeKey: local.activeBlankKey, locked, checked, isOk: local.s3AnsTotal.trim() === '8', isNext: Boolean(local.s3AnsFull && local.s3AnsHalf) && !local.s3AnsTotal, minW: 44 })}
                <span>个小方格的面积</span>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="cr-shell is-minimal">
          ${topTip}
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 174" role="img" aria-label="飞船徽章半格拼整格画布">
              <!-- 4×4 background grid -->
              ${Array.from({ length: 4 }, (_, r) =>
                Array.from({ length: 4 }, (_, c) =>
                  `<rect x="${gx(c)}" y="${gy(r)}" width="${U}" height="${U}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>`
                ).join('')
              ).join('')}

              <!-- 6 Full spaceship cells (clickable only to show helpful reminder toast) -->
              ${FULLS.map(([c, r]) => `
                <rect data-s3-full="1" x="${gx(c)}" y="${gy(r)}" width="${U}" height="${U}" fill="#3B82F6" stroke="#1E40AF" stroke-width="1.2" style="cursor:${!allPaired && !locked ? 'pointer' : 'default'};"/>
              `).join('')}

              <!-- 4 Exact half-cells (unpaired halves pulse clearly in golden-amber with ½ tag so child immediately spots all 4!) -->
              ${HALVES.map((h) => {
                const isPaired = pairedIds.has(h.id);
                const isSel = local.s3SelectedHalf === h.id;
                const canTap = !isPaired && !locked;
                return `
                  <g data-s3-half="${h.id}" style="cursor:${canTap ? 'pointer' : 'default'};">
                    <rect x="${gx(h.c) - 4}" y="${gy(h.r) - 4}" width="${U + 8}" height="${U + 8}" fill="transparent"/>
                    <polygon points="${h.pts}"
                      class="${canTap && !isSel ? 'mj-breathe-half' : ''}"
                      fill="${isSel ? '#F59E0B' : (isPaired ? '#60A5FA' : '#2563EB')}"
                      stroke="${isSel ? '#FFFBEB' : (canTap ? '#FBBF24' : '#1D4ED8')}"
                      stroke-width="${isSel ? 2.6 : (canTap ? 2.3 : 1.4)}"
                      ${canTap && !isSel ? 'stroke-dasharray="4 2.5"' : ''}/>
                    ${isPaired
                      ? `<text x="${h.cx.toFixed(1)}" y="${(h.cy + 3.5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF" pointer-events="none">✓</text>`
                      : (canTap ? `<text x="${h.cx.toFixed(1)}" y="${(h.cy + 3.5).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#FEF08A" pointer-events="none">${isSel ? '★' : '半'}</text>` : '')}
                  </g>
                `;
              }).join('')}

              <!-- Crisp spaceship outer silhouette -->
              <polygon points="${gx(2)},${gy(0)} ${gx(3)},${gy(1)} ${gx(3)},${gy(3)} ${gx(4)},${gy(4)} ${gx(0)},${gy(4)} ${gx(1)},${gy(3)} ${gx(1)},${gy(1)}"
                fill="none" stroke="#1E3A8A" stroke-width="2" stroke-linejoin="round" pointer-events="none"/>

              <!-- Compact adjacent pairing showcase box (shows assembled copies without modifying original!) -->
              <rect x="190" y="22" width="108" height="136" rx="10" fill="#FFFDF8" stroke="#E2D5BC" stroke-width="1.4"/>
              <text x="244" y="40" text-anchor="middle" font-size="11.5" font-weight="900" fill="#172B46">半格拼整格</text>
              <text x="244" y="54" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748B">已拼 ${local.s3Pairs.length}/2 组</text>

              ${[0, 1].map((idx) => {
                const sy = 64 + idx * 44;
                const sx = 227;
                const done = idx < local.s3Pairs.length;
                return done ? `
                  <g class="mj-pop-in">
                    <polygon points="${sx},${sy} ${sx + U},${sy} ${sx},${sy + U}" fill="#3B82F6" stroke="#1E40AF" stroke-width="1.2"/>
                    <polygon points="${sx + U},${sy} ${sx + U},${sy + U} ${sx},${sy + U}" fill="#60A5FA" stroke="#1E40AF" stroke-width="1.2"/>
                    <line x1="${sx + U}" y1="${sy}" x2="${sx}" y2="${sy + U}" stroke="#FFFFFF" stroke-width="1.2" stroke-dasharray="3 2"/>
                    <rect x="${sx}" y="${sy}" width="${U}" height="${U}" fill="none" stroke="#1E3A8A" stroke-width="1.8"/>
                    <text x="${sx + U + 8}" y="${sy + 21}" font-size="11" font-weight="900" fill="#237A4B">1格</text>
                  </g>
                ` : `
                  <rect x="${sx}" y="${sy}" width="${U}" height="${U}" rx="3" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="4 3"/>
                `;
              }).join('')}
            </svg>
            ${local.s3Toast ? `<div style="text-align:center;font-size:12px;font-weight:800;color:#B45309;margin-top:2px;">${local.s3Toast}</div>` : ''}
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s3-undo" type="button" ${local.s3Pairs.length === 0 && !local.s3SelectedHalf ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s3-reset" type="button" ${local.s3Pairs.length === 0 && !local.s3SelectedHalf ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[3], '两个半格能拼成一个整格，先数完整格，再加上拼成的整格。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s3-half]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        const id = el.dataset.s3Half;
        if (pairedIds.has(id)) return;
        local.s3Toast = '';
        if (!local.s3SelectedHalf) {
          audio.tap();
          local.s3SelectedHalf = id;
        } else if (local.s3SelectedHalf === id) {
          audio.tap();
          local.s3SelectedHalf = '';
        } else {
          audio.pop();
          local.s3Pairs.push([local.s3SelectedHalf, id]);
          local.s3SelectedHalf = '';
        }
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelectorAll('[data-s3-full]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked || allPaired) return;
        audio.tap();
        local.s3Toast = '找一找只有一半被涂色的格子';
        render();
      });
    });

    mainEl.querySelector('#s3-undo')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s3Toast = '';
      if (local.s3SelectedHalf) local.s3SelectedHalf = '';
      else local.s3Pairs.pop();
      render();
    });
    mainEl.querySelector('#s3-reset')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.s3SelectedHalf = '';
      local.s3Pairs = [];
      local.s3Toast = '';
      render();
    });

    const runS3Check = () => {
      const ok = local.s3AnsFull.trim() === '6' && local.s3AnsHalf.trim() === '2' && local.s3AnsTotal.trim() === '8';
      recordResult(3, ok);
      if (ok) {
        keypad.close();
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 算得完全准确！',
          msg: '6 个整格和 4 个半格，合起来相当于 8 个整格的面积。'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          head: '再核对一下标红的数字',
          msg: '注意原本的完整格和半格拼成的完整格不能重复计数。'
        };
      }
      render();
    };
    const s3Ready = () => allPaired && Boolean(local.s3AnsFull.trim() && local.s3AnsHalf.trim() && local.s3AnsTotal.trim());
    if (allPaired) {
      const onUp = () => syncCheckButton(container, s3Ready(), runS3Check);
      bindKeypadBlank(container, mainEl, local, 's3f', () => local.s3AnsFull, (v) => { local.s3AnsFull = v; local.feedback = null; }, { locked, maxLen: 2, onUpdate: onUp, onRender: render });
      bindKeypadBlank(container, mainEl, local, 's3h', () => local.s3AnsHalf, (v) => { local.s3AnsHalf = v; local.feedback = null; }, { locked, maxLen: 2, onUpdate: onUp, onRender: render });
      bindKeypadBlank(container, mainEl, local, 's3t', () => local.s3AnsTotal, (v) => { local.s3AnsTotal = v; local.feedback = null; }, { locked, maxLen: 2, onUpdate: onUp, onRender: render });
    }
    bindHint(mainEl, 3);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: s3Ready(),
      missingMsg: !allPaired ? '请先点击半格，把 4 个半格两两拼成整格' : '请填完三个空格后再检查',
      onCheck: runS3Check,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  const clamp01 = (v) => (v < 0 ? 0 : (v > 1 ? 1 : v));
  const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /* ==========================================================================
     Step 4: 理知识 1/3｜形状不同，面积可能相同吗？
     金色 3×1 长方形不动；右侧统一蓝色平行四边形左端半格平移至右端拼成第 3 个整格，保留白色对角线
     自动播放一次，停留最终对比态（无虚线/箭头/呼吸/拖拽提示），顶部小按钮可重播
     ========================================================================== */
  function renderStep4K1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const alreadyDone = local.k1Played;

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <button id="k1-replay" type="button" style="position:absolute;top:7px;right:8px;z-index:4;background:rgba(255,253,248,0.92);border:1px solid #DECFA8;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;color:#6D5420;cursor:pointer;">↺ 重播</button>
            <svg class="cr-svg" viewBox="0 0 320 122" role="img" aria-label="金色长方形与蓝色平行四边形等面积演示">
              <!-- Left gold 3×1 rectangle (u=34: x=18..120, y=42..76) — always stationary -->
              <rect x="18" y="42" width="102" height="34" fill="#D4AD57" stroke="#B48C3D" stroke-width="1.6"/>
              <!-- Gold cell highlight overlays (staggered) -->
              <rect id="k1-g0" x="18.8" y="42.8" width="32.4" height="32.4" fill="rgba(255,248,214,0.38)" opacity="0"/>
              <rect id="k1-g1" x="52.8" y="42.8" width="32.4" height="32.4" fill="rgba(255,248,214,0.38)" opacity="0"/>
              <rect id="k1-g2" x="86.8" y="42.8" width="32.4" height="32.4" fill="rgba(255,248,214,0.38)" opacity="0"/>
              <g id="k1-gold-grid" opacity="${alreadyDone ? 1 : 0}" stroke="#FFF1CC" stroke-width="1.5">
                <line x1="52" y1="42" x2="52" y2="76"/>
                <line x1="86" y1="42" x2="86" y2="76"/>
              </g>

              <!-- Right blue shape (uniform #5496BE): stationary middle 2 full cells + right half-cell -->
              <path d="M192 42 H294 L260 76 H192 Z" fill="#5496BE" stroke="#377CA6" stroke-width="1.5" stroke-linejoin="round"/>
              <!-- Blue middle full-cell highlight overlays -->
              <rect id="k1-b0" x="192.8" y="42.8" width="32.4" height="32.4" fill="rgba(220,242,255,0.34)" opacity="0"/>
              <rect id="k1-b1" x="226.8" y="42.8" width="32.4" height="32.4" fill="rgba(220,242,255,0.34)" opacity="0"/>

              <!-- Seamless seam cover at x=192 before triangle detaches, so parallelogram starts as 1 solid shape -->
              <line id="k1-para-seam" x1="192" y1="43" x2="192" y2="75" stroke="#5496BE" stroke-width="2.4" opacity="${alreadyDone ? 0 : 1}"/>

              <!-- Clean internal grid lines for blue shape -->
              <g id="k1-blue-grid" opacity="${alreadyDone ? 1 : 0}" stroke="#D6ECF7" stroke-width="1.5">
                <line id="k1-blue-g192" x1="192" y1="42" x2="192" y2="76" opacity="${alreadyDone ? 0 : 1}"/>
                <line x1="226" y1="42" x2="226" y2="76"/>
                <line x1="260" y1="42" x2="260" y2="76"/>
              </g>

              <!-- Left blue half-cell triangle: lifts smoothly over middle cells and translates dx: 0 -> +102px into 3rd square -->
              <g id="k1-tri-move" transform="translate(${alreadyDone ? 102 : 0},0)">
                <polygon points="192,42 192,76 158,76" fill="#5496BE" stroke="#377CA6" stroke-width="1.4" stroke-linejoin="round"/>
              </g>

              <!-- Crisp assembled outer frame + preserved white diagonal inside 3rd cell -->
              <g id="k1-assembled" opacity="${alreadyDone ? 1 : 0}">
                <rect x="192" y="42" width="102" height="34" fill="none" stroke="#377CA6" stroke-width="1.6"/>
                <line x1="260" y1="76" x2="294" y2="42" stroke="#DCECF7" stroke-width="1.6"/>
              </g>

              <!-- Bottom comparison captions -->
              <text id="k1-lbl-left" x="69" y="102" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="${alreadyDone ? 1 : 0}">3个整格</text>
              <text id="k1-lbl-right-init" x="226" y="102" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="0">2个整格＋2个半格</text>
              <text id="k1-lbl-right-done" x="243" y="102" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="${alreadyDone ? 1 : 0}">3个整格</text>
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">两个形状不同的图形，面积可能相同。</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['正确', '错误'].map((v) => {
              let cls = local.k1Pick === v ? 'selected' : '';
              if (checked && local.k1Pick === v) cls = v === '正确' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k1="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[4], '看一看蓝色图形两端的两个半格拼合后，和金色长方形分别占了几个整格。') : ''}
      </div>
    `;

    const playK1Anim = () => {
      stopAnimState(animState);
      const goldGrid = mainEl.querySelector('#k1-gold-grid');
      const blueGrid = mainEl.querySelector('#k1-blue-grid');
      const blueG192 = mainEl.querySelector('#k1-blue-g192');
      const paraSeam = mainEl.querySelector('#k1-para-seam');
      const triMove = mainEl.querySelector('#k1-tri-move');
      const assembled = mainEl.querySelector('#k1-assembled');
      const lblLeft = mainEl.querySelector('#k1-lbl-left');
      const lblRInit = mainEl.querySelector('#k1-lbl-right-init');
      const lblRDone = mainEl.querySelector('#k1-lbl-right-done');
      const gCells = [0, 1, 2].map((i) => mainEl.querySelector(`#k1-g${i}`));
      const bCells = [0, 1].map((i) => mainEl.querySelector(`#k1-b${i}`));
      if (!triMove) return;

      const t0 = performance.now();
      const pulse = (s, start, dur) => {
        if (s < start || s > start + dur) return 0;
        const p = (s - start) / dur;
        return Math.sin(p * Math.PI);
      };
      const tick = (now) => {
        const s = (now - t0) / 1000;
        const gridOp = clamp01((s - 0.45) / 0.45);
        goldGrid?.setAttribute('opacity', gridOp.toFixed(3));
        blueGrid?.setAttribute('opacity', gridOp.toFixed(3));
        paraSeam?.setAttribute('opacity', (1 - clamp01((s - 1.95) / 0.15)).toFixed(3));
        blueG192?.setAttribute('opacity', (1 - clamp01((s - 2.02) / 0.12)).toFixed(3));
        lblLeft?.setAttribute('opacity', gridOp.toFixed(3));

        // Gently light up 3 gold full squares, then 2 blue full squares
        gCells.forEach((el, i) => el?.setAttribute('opacity', (pulse(s, 0.9 + i * 0.22, 0.45) * 0.95).toFixed(3)));
        bCells.forEach((el, i) => el?.setAttribute('opacity', (pulse(s, 1.55 + i * 0.22, 0.45) * 0.95).toFixed(3)));

        // Translate left blue triangle over the middle squares via gentle lift arc into 3rd square
        const moveP = easeIO(clamp01((s - 2.0) / 1.0));
        const arcLift = -14 * Math.sin(moveP * Math.PI);
        triMove.setAttribute('transform', `translate(${(102 * moveP).toFixed(2)},${arcLift.toFixed(2)})`);
        triMove.style.filter = (moveP > 0.02 && moveP < 0.98) ? 'drop-shadow(0 3px 4px rgba(23,43,70,0.22))' : 'none';

        const doneOp = clamp01((s - 3.0) / 0.28);
        assembled?.setAttribute('opacity', doneOp.toFixed(3));

        // Right caption switches smoothly from "2个整格＋2个半格" -> "3个整格"
        const initLblOp = gridOp * (1 - doneOp);
        lblRInit?.setAttribute('opacity', initLblOp.toFixed(3));
        lblRDone?.setAttribute('opacity', doneOp.toFixed(3));

        if (s < 3.35) {
          animState.rafId = requestAnimationFrame(tick);
        } else {
          animState.rafId = null;
          local.k1Played = true;
        }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    if (!alreadyDone) playK1Anim();

    mainEl.querySelector('#k1-replay')?.addEventListener('click', () => {
      audio.tap();
      playK1Anim();
    });
    mainEl.querySelectorAll('[data-k1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k1Played = true;
        local.k1Pick = b.dataset.k1;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 4);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.k1Pick),
      missingMsg: '请先判断这句话是否正确',
      onCheck: () => {
        local.k1Played = true;
        const ok = local.k1Pick === '正确';
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 判断正确！',
            msg: '形状虽然不同，但都占了 3 个同样大的方格，所以面积相同。两个半格可以拼成一个整格。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看一看上面拼好的结果',
            msg: '把蓝色平行四边形两端的两个半格拼成一个整格后，它和金色长方形都占了 3 个同样大的方格，面积一样大。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 5: 理知识 2/3｜剪开重新拼，面积会改变吗？
     左侧正方形沿对角线分为金、蓝两块三角形并保留原图；复制后蓝色三角形精准旋转 90° 与金色拼成大三角形
     ========================================================================== */
  function renderStep5K2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const alreadyDone = local.k2Played;

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <button id="k2-replay" type="button" style="position:absolute;top:7px;right:8px;z-index:4;background:rgba(255,253,248,0.92);border:1px solid #DECFA8;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;color:#6D5420;cursor:pointer;">↺ 重播</button>
            <svg class="cr-svg" viewBox="0 0 320 134" role="img" aria-label="正方形沿对角线剪开重拼成大三角形演示">
              <!-- Left original square (x=24..98, y=20..94, S=74) always kept on left -->
              <rect x="24" y="20" width="74" height="74" fill="#D6AD55" stroke="#B88F38" stroke-width="1.5"/>
              <path d="M24 20 L24 94 H98 Z" fill="#D6AD55" stroke="#B88F38" stroke-width="1.4" stroke-linejoin="round"/>
              <path id="k2-orig-blue" d="M24 20 H98 V94 Z" fill="#5293C2" stroke="#377B9F" stroke-width="1.4" stroke-linejoin="round" opacity="${alreadyDone ? 1 : 0}"/>
              <line id="k2-orig-cut" x1="24" y1="20" x2="${alreadyDone ? 98 : 24}" y2="${alreadyDone ? 94 : 20}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 3" opacity="${alreadyDone ? 1 : 0}"/>
              <text x="61" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46">原图</text>

              <!-- Middle transition arrow -->
              <path id="k2-arrow" d="M111 57 H132 M125 51 L132 57 L125 63" stroke="#9F8B67" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${alreadyDone ? 1 : 0}"/>

              <!-- Copied gold triangle: pure rigid translation dx: 0 -> +198px -> (222,20),(222,94),(296,94) -->
              <g id="k2-copy-gold" transform="translate(${alreadyDone ? 198 : 0},0)" opacity="${alreadyDone ? 1 : 0}">
                <path d="M24 20 L24 94 H98 Z" fill="#D6AD55" stroke="#B88F38" stroke-width="1.5" stroke-linejoin="round"/>
              </g>

              <!-- Copied blue triangle: rigid rotation +90° around (98,20) + translate(+124,+74) -> exact (222,20),(222,94),(148,94) -->
              <g id="k2-copy-blue" transform="${alreadyDone ? 'translate(124,74) rotate(90,98,20)' : 'translate(0,0) rotate(0,98,20)'}" opacity="${alreadyDone ? 1 : 0}">
                <path d="M24 20 H98 V94 Z" fill="#5293C2" stroke="#377B9F" stroke-width="1.5" stroke-linejoin="round"/>
              </g>

              <!-- Crisp center seam + final caption -->
              <line id="k2-seam" x1="222" y1="20" x2="222" y2="94" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="4 3" opacity="${alreadyDone ? 1 : 0}"/>
              <text id="k2-lbl-new" x="222" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="${alreadyDone ? 1 : 0}">重新拼成的图形</text>
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">把一个图形剪开后重新拼好，只要没有重叠和缺失，面积就不会改变。</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['正确', '错误'].map((v) => {
              let cls = local.k2Pick === v ? 'selected' : '';
              if (checked && local.k2Pick === v) cls = v === '正确' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k2="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[5], '看看右边拼成的大三角形，是不是刚好由左边剪出来的金色和蓝色两块组成。') : ''}
      </div>
    `;

    const playK2Anim = () => {
      stopAnimState(animState);
      const origBlue = mainEl.querySelector('#k2-orig-blue');
      const origCut = mainEl.querySelector('#k2-orig-cut');
      const arrow = mainEl.querySelector('#k2-arrow');
      const copyGold = mainEl.querySelector('#k2-copy-gold');
      const copyBlue = mainEl.querySelector('#k2-copy-blue');
      const seam = mainEl.querySelector('#k2-seam');
      const lblNew = mainEl.querySelector('#k2-lbl-new');
      if (!copyBlue) return;

      const t0 = performance.now();
      const tick = (now) => {
        const s = (now - t0) / 1000;
        // Phase 1 (0.45-1.05s): diagonal cut line draws & blue half distinguishes clearly
        const cutP = clamp01((s - 0.45) / 0.55);
        origCut?.setAttribute('opacity', cutP > 0 ? '1' : '0');
        origCut?.setAttribute('x2', (24 + 74 * cutP).toFixed(2));
        origCut?.setAttribute('y2', (20 + 74 * cutP).toFixed(2));
        origBlue?.setAttribute('opacity', clamp01((s - 0.6) / 0.45).toFixed(3));

        // Phase 2 (1.15-2.0s): arrow appears, copied gold glides right to (222,20..94)
        const arrowOp = clamp01((s - 1.1) / 0.3);
        arrow?.setAttribute('opacity', arrowOp.toFixed(3));
        const copyVis = s >= 1.15 ? 1 : 0;
        copyGold?.setAttribute('opacity', String(copyVis));
        copyBlue?.setAttribute('opacity', String(copyVis));

        const goldP = easeIO(clamp01((s - 1.2) / 0.85));
        copyGold?.setAttribute('transform', `translate(${(198 * goldP).toFixed(2)},0)`);

        // Phase 3 (1.85-3.05s): copied blue rotates +90° and glides flush against gold
        const blueP = easeIO(clamp01((s - 1.85) / 1.15));
        const bx = 124 * blueP;
        const by = 74 * blueP;
        const deg = 90 * blueP;
        copyBlue?.setAttribute('transform', `translate(${bx.toFixed(2)},${by.toFixed(2)}) rotate(${deg.toFixed(2)},98,20)`);

        const doneOp = clamp01((s - 3.0) / 0.3);
        seam?.setAttribute('opacity', doneOp.toFixed(3));
        lblNew?.setAttribute('opacity', doneOp.toFixed(3));

        if (s < 3.35) {
          animState.rafId = requestAnimationFrame(tick);
        } else {
          animState.rafId = null;
          local.k2Played = true;
        }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    if (!alreadyDone) playK2Anim();

    mainEl.querySelector('#k2-replay')?.addEventListener('click', () => {
      audio.tap();
      playK2Anim();
    });
    mainEl.querySelectorAll('[data-k2]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k2Played = true;
        local.k2Pick = b.dataset.k2;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 5);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.k2Pick),
      missingMsg: '请先判断这句话是否正确',
      onCheck: () => {
        local.k2Played = true;
        const ok = local.k2Pick === '正确';
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 判断正确！',
            msg: '剪拼改变了图形的形状，但没有增加或减少任何一部分，所以面积不变。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看看剪开和拼合的两块图形',
            msg: '右边的大三角形正是用左边正方形剪下来的金色和蓝色两块拼成的，没有重叠也没有缺失，面积没有改变。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 6: 理知识 3/3｜格子数量越多，面积就越大吗？
     金色 4 大格(104×104) vs 蓝色 9 小格(78×78) -> 蓝色左上对齐重叠露金色 -> 恢复左右 -> 金色细分为 16 小格
     ========================================================================== */
  function renderStep6K3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const alreadyDone = local.k3Played;

    mainEl.innerHTML = `
      <div class="duo-stage" style="gap:9px;margin-top:2px;">
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <button id="k3-replay" type="button" style="position:absolute;top:7px;right:8px;z-index:4;background:rgba(255,253,248,0.92);border:1px solid #DECFA8;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;color:#6D5420;cursor:pointer;">↺ 重播</button>
            <svg class="cr-svg" viewBox="0 0 320 148" role="img" aria-label="不同大小方格重叠对比与统一方格演示">
              <!-- Left gold square (4u × 4u = 104×104, u=26: x=34..138, y=14..118); centers to x=108 during overlap -->
              <g id="k3-gold-sq" transform="translate(0,0)">
                <rect x="34" y="14" width="104" height="104" fill="#D6AD55" stroke="#BA9038" stroke-width="1.6"/>
                <!-- Initial 2×2 big-grid lines (always visible) -->
                <path d="M86 14 V118 M34 66 H138" stroke="#FFF0CE" stroke-width="1.5"/>
                <!-- Subdivided 4×4 fine-grid lines (emerge when unifying cell size!) -->
                <path id="k3-gold-fine" d="M60 14 V118 M112 14 V118 M34 40 H138 M34 92 H138" stroke="#FFF0CE" stroke-width="1.4" opacity="${alreadyDone ? 1 : 0}"/>
              </g>

              <!-- Right blue square (3u × 3u = 78×78, u=26: x=198..276, y=40..118); centers onto gold top-left (108,14) via translate(-90,-26) -->
              <g id="k3-blue-sq" transform="translate(0,0)">
                <rect x="198" y="40" width="78" height="78" fill="#5396C2" stroke="#387DA8" stroke-width="1.5"/>
                <path d="M224 40 V118 M250 40 V118 M198 66 H276 M198 92 H276" stroke="#D6EDF8" stroke-width="1.4"/>
              </g>

              <!-- Captions for each phase -->
              <text id="k3-lbl-g-init" x="86" y="138" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="0">4个大方格</text>
              <text id="k3-lbl-g-done" x="86" y="138" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="${alreadyDone ? 1 : 0}">16个小方格</text>
              <text id="k3-lbl-b" x="237" y="138" text-anchor="middle" font-size="12.5" font-weight="800" fill="#172B46" opacity="${alreadyDone ? 1 : 0}">9个小方格</text>
              <text id="k3-lbl-overlap" x="160" y="138" text-anchor="middle" font-size="12" font-weight="800" fill="#8C5B12" opacity="0">方格更多的蓝色图形，面积反而更小</text>
            </svg>
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;padding:11px 12px;">
          <div style="font-size:14.5px;font-weight:900;color:#172B46;line-height:1.45;">用大小不同的方格测量两个图形，只看方格数量就能比较面积。</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;">
            ${['正确', '错误'].map((v) => {
              let cls = local.k3Pick === v ? 'selected' : '';
              if (checked && local.k3Pick === v) cls = v === '错误' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-k3="${v}" type="button" style="min-height:42px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>

        ${!locked ? renderCollapsibleHint(local.hintsOpen[6], '先看看重叠时哪块图形更大，再看看统一成同样大的小方格后各有几格。') : ''}
      </div>
    `;

    const playK3Anim = () => {
      stopAnimState(animState);
      const goldSq = mainEl.querySelector('#k3-gold-sq');
      const blueSq = mainEl.querySelector('#k3-blue-sq');
      const goldFine = mainEl.querySelector('#k3-gold-fine');
      const lblGInit = mainEl.querySelector('#k3-lbl-g-init');
      const lblGDone = mainEl.querySelector('#k3-lbl-g-done');
      const lblB = mainEl.querySelector('#k3-lbl-b');
      const lblOverlap = mainEl.querySelector('#k3-lbl-overlap');
      if (!blueSq || !goldSq) return;

      const t0 = performance.now();
      const tick = (now) => {
        const s = (now - t0) / 1000;
        let gx = 0, tx = 0, ty = 0;
        if (s < 0.85) {
          // Stage 1: side-by-side (4 big vs 9 small)
          lblGInit?.setAttribute('opacity', '1');
          lblB?.setAttribute('opacity', '1');
          lblGDone?.setAttribute('opacity', '0');
          lblOverlap?.setAttribute('opacity', '0');
          goldFine?.setAttribute('opacity', '0');
        } else if (s < 1.65) {
          // Stage 2: both glide smoothly to horizontal center (x=108) with blue aligned top-left on gold!
          const p = easeIO((s - 0.85) / 0.8);
          gx = 74 * p; tx = -90 * p; ty = -26 * p;
          const fadeOut = 1 - clamp01(p * 1.6);
          lblGInit?.setAttribute('opacity', fadeOut.toFixed(3));
          lblB?.setAttribute('opacity', fadeOut.toFixed(3));
          lblOverlap?.setAttribute('opacity', clamp01((p - 0.65) / 0.35).toFixed(3));
          lblGDone?.setAttribute('opacity', '0');
          goldFine?.setAttribute('opacity', '0');
        } else if (s < 2.95) {
          // Stage 3: hold centered overlapped so gold margin is unmistakable
          gx = 74; tx = -90; ty = -26;
          lblGInit?.setAttribute('opacity', '0');
          lblB?.setAttribute('opacity', '0');
          lblGDone?.setAttribute('opacity', '0');
          lblOverlap?.setAttribute('opacity', '1');
          goldFine?.setAttribute('opacity', '0');
        } else if (s < 3.75) {
          // Stage 4: both glide smoothly back to left/right side-by-side
          const p = easeIO((s - 2.95) / 0.8);
          gx = 74 * (1 - p); tx = -90 * (1 - p); ty = -26 * (1 - p);
          lblOverlap?.setAttribute('opacity', (1 - clamp01(p * 1.8)).toFixed(3));
          const fadeIn = clamp01((p - 0.5) / 0.5);
          lblGInit?.setAttribute('opacity', fadeIn.toFixed(3));
          lblB?.setAttribute('opacity', fadeIn.toFixed(3));
          lblGDone?.setAttribute('opacity', '0');
          goldFine?.setAttribute('opacity', '0');
        } else {
          // Stage 5: gold subdivides 2×2 -> 4×4 (16 small cells) & stays cleanly
          const subP = clamp01((s - 3.85) / 0.75);
          goldFine?.setAttribute('opacity', subP.toFixed(3));
          lblOverlap?.setAttribute('opacity', '0');
          lblGInit?.setAttribute('opacity', (1 - subP).toFixed(3));
          lblGDone?.setAttribute('opacity', subP.toFixed(3));
          lblB?.setAttribute('opacity', '1');
        }
        goldSq.setAttribute('transform', `translate(${gx.toFixed(2)},0)`);
        blueSq.setAttribute('transform', `translate(${tx.toFixed(2)},${ty.toFixed(2)})`);

        if (s < 4.7) {
          animState.rafId = requestAnimationFrame(tick);
        } else {
          animState.rafId = null;
          local.k3Played = true;
        }
      };
      animState.rafId = requestAnimationFrame(tick);
    };

    if (!alreadyDone) playK3Anim();

    mainEl.querySelector('#k3-replay')?.addEventListener('click', () => {
      audio.tap();
      playK3Anim();
    });
    mainEl.querySelectorAll('[data-k3]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.k3Played = true;
        local.k3Pick = b.dataset.k3;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 6);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.k3Pick),
      missingMsg: '请先判断这句话是否正确',
      onCheck: () => {
        local.k3Played = true;
        const ok = local.k3Pick === '错误';
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 判断正确！',
            msg: '方格大小不同时，格数多不代表面积大。只有用同样大小的方格，才能通过格数比较面积。<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(35,122,75,0.22);font-size:12px;line-height:1.5;"><strong>✦ 本节小结：</strong>形状不同面积可相等 · 剪拼不重叠不缺失面积不变 · 统一小方格才能比格数。</div>'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看看方格大小不同时的对比',
            msg: '方格大小不同时，格数多不代表面积大。统一成同样大的小方格后，金色有 16 格、蓝色只有 9 格。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 5: 做练习 1/3 · 宠物活动区 (甲 4×2 = 8格 vs 乙 3×3 = 9格，均 12 段围栏)
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const U = 29;
    const fenceLit = locked && local.s5AnimStage >= 1;
    const cellsLit = locked && local.s5AnimStage >= 2;

    const renderYard = (ox, oy, cols, rows, label, isWinner) => {
      const w = cols * U, h = rows * U;
      const cells = [];
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          idx += 1;
          cells.push(`
            <rect x="${ox + c * U}" y="${oy + r * U}" width="${U}" height="${U}"
              fill="${cellsLit ? (isWinner ? 'rgba(74,222,128,0.48)' : 'rgba(134,239,172,0.34)') : 'rgba(134,239,172,0.28)'}"
              stroke="rgba(34,112,62,0.38)" stroke-width="1.1"/>
            ${cellsLit ? `<text x="${ox + c * U + U / 2}" y="${oy + r * U + U / 2 + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#14532D">${idx}</text>` : ''}
          `);
        }
      }
      // Fence posts at every grid vertex along perimeter (strictly on border so internal area is 100% preserved!)
      const posts = [];
      for (let c = 0; c <= cols; c++) {
        posts.push([ox + c * U, oy], [ox + c * U, oy + h]);
      }
      for (let r = 1; r < rows; r++) {
        posts.push([ox, oy + r * U], [ox + w, oy + r * U]);
      }
      // Puppy sits neatly at bottom-right cell corner so grid lines stay crystal clear!
      const px = ox + w - 15;
      const py = oy + h - 14;
      return `
        <g>
          <!-- Lush textured lawn base -->
          <rect x="${ox}" y="${oy}" width="${w}" height="${h}" rx="3" fill="#8CD28E"/>
          <!-- Subtle grass tufts -->
          <path d="M ${ox + 8} ${oy + 12} l 2 -4 l 2 4 M ${ox + w - 18} ${oy + 10} l 2 -4 l 2 4" stroke="#5EA964" stroke-width="1" fill="none" opacity="0.65"/>
          ${cells.join('')}
          <!-- Wooden perimeter fence (12 identical rail segments!) -->
          <rect x="${ox}" y="${oy}" width="${w}" height="${h}" fill="none"
            stroke="${fenceLit ? '#F59E0B' : '#9C6838'}"
            stroke-width="${fenceLit ? 4.4 : 3.4}" stroke-linejoin="round"/>
          ${posts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="${fenceLit ? '#FDE047' : '#7C4D22'}" stroke="#FFFDF8" stroke-width="0.9"/>`).join('')}
          <!-- Exact same puppy at identical scale! -->
          <g class="${cellsLit && isWinner ? 'mj-puppy-run' : ''}">
            ${svgCutePuppy(px, py, { scale: 0.72 })}
          </g>
          <text x="${ox + w / 2}" y="${oy + h + 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">
            ${label}${cellsLit ? `（${cols * rows}格）` : (fenceLit ? '（围栏12段）' : '')}
          </text>
        </g>
      `;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用同样长的围栏，搭建两种小狗活动区。每个小方格一样大，哪种方案能给小狗提供更大的活动空间？</h1>
      <div class="duo-stage" style="gap:8px;">
        <div class="duo-method-card ${!local.s5Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:6px;padding:9px 11px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">活动空间更大的方案是：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['甲', '乙', '一样大'].map((v) => {
              let cls = local.s5Pick === v ? 'selected' : '';
              if (checked && local.s5Pick === v) cls = v === '乙' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s5="${v}" type="button" style="min-height:40px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 144" role="img" aria-label="甲4×2与乙3×3小狗草坪围栏活动区正俯视图">
              ${renderYard(22, 34, 4, 2, '方案甲', false)}
              ${renderYard(194, 20, 3, 3, '方案乙', true)}
            </svg>
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[7], '围栏同样长，数一数围栏里面的小方格。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s5]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s5Pick = b.dataset.s5;
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 7);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s5Pick),
      missingMsg: '请先选择活动空间更大的方案',
      onCheck: () => {
        const ok = local.s5Pick === '乙';
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.s5AnimStage = 1;
          local.feedback = {
            ok: true,
            head: '✦ 选对了！方案乙的活动空间更大！',
            msg: '两种方案的围栏一样长，周长相同（都是 12 段）；甲的活动区占 8 格，乙占 9 格。周长相同，面积却不一定相同。'
          };
          render();
          const t = setTimeout(() => {
            local.s5AnimStage = 2;
            render();
          }, 620);
          animState.timers.push(t);
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再数一数围栏里面的草坪格子',
            msg: '我们比较的是小狗可以活动的整个面，不是围栏的长度。'
          };
          render();
        }
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 6: 做练习 2/3 · 游戏地图中的建造区域 (甲=8, 乙=8, 丙=10)
     ========================================================================== */
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const U = 20;

    const renderMapGrid = (ox, oy, shapeSvg, title, solvedBadge) => `
      <g>
        ${Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 4 }, (_, c) =>
            `<rect x="${ox + c * U}" y="${oy + r * U}" width="${U}" height="${U}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>`
          ).join('')
        ).join('')}
        ${shapeSvg}
        <text x="${ox + 2 * U}" y="${oy + 4 * U + 16}" text-anchor="middle" font-size="12" font-weight="900" fill="#172B46">${title}</text>
        ${locked ? `<text x="${ox + 2 * U}" y="${oy + 4 * U + 30}" text-anchor="middle" font-size="11" font-weight="800" fill="#237A4B">${solvedBadge}</text>` : ''}
      </g>
    `;

    // 甲: 4×2 rectangle (rows 1..2, cols 0..3) = 8格
    const mapA = renderMapGrid(18, 12, `
      <rect x="18" y="${12 + U}" width="${4 * U}" height="${2 * U}" fill="rgba(59,130,246,0.72)" stroke="#1D4ED8" stroke-width="1.6"/>
      ${Array.from({ length: 2 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<rect x="${18 + c * U}" y="${12 + (r + 1) * U}" width="${U}" height="${U}" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/>`).join('')).join('')}
    `, '甲区域', '8 格');

    // 乙: diamond (2,0),(4,2),(2,4),(0,2) = 4 full + 8 half = 8格
    const bx = 120, by = 12;
    const mapB = renderMapGrid(bx, by, `
      <polygon points="${bx + 2 * U},${by} ${bx + 4 * U},${by + 2 * U} ${bx + 2 * U},${by + 4 * U} ${bx},${by + 2 * U}"
        fill="rgba(245,158,11,0.72)" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/>
      ${[1, 2, 3].map((i) => `<line x1="${bx + i * U}" y1="${by}" x2="${bx + i * U}" y2="${by + 4 * U}" stroke="rgba(255,255,255,0.45)" stroke-width="0.9"/>`).join('')}
      ${[1, 2, 3].map((i) => `<line x1="${bx}" y1="${by + i * U}" x2="${bx + 4 * U}" y2="${by + i * U}" stroke="rgba(255,255,255,0.45)" stroke-width="0.9"/>`).join('')}
    `, '乙区域', '4整+8半=8格');

    // 丙: L-shape rows 0..2 with 4, 4, 2 (left-aligned) = 10格
    const cx = 222, cy = 12;
    const mapC = renderMapGrid(cx, cy, `
      <polygon points="${cx},${cy} ${cx + 4 * U},${cy} ${cx + 4 * U},${cy + 2 * U} ${cx + 2 * U},${cy + 2 * U} ${cx + 2 * U},${cy + 3 * U} ${cx},${cy + 3 * U}"
        fill="rgba(16,185,129,0.72)" stroke="#047857" stroke-width="1.6" stroke-linejoin="round"/>
      ${[1, 2, 3].map((i) => `<line x1="${cx + i * U}" y1="${cy}" x2="${cx + i * U}" y2="${cy + (i <= 2 ? 3 : 2) * U}" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>`).join('')}
      <line x1="${cx}" y1="${cy + U}" x2="${cx + 4 * U}" y2="${cy + U}" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
      <line x1="${cx}" y1="${cy + 2 * U}" x2="${cx + 2 * U}" y2="${cy + 2 * U}" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
    `, '丙区域', '10 格（最大）');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">游戏地图中有三块可建造区域，所有小方格一样大。</h1>
      <div class="duo-stage" style="gap:7px;">
        <div class="duo-method-card" style="gap:8px;padding:9px 11px;">
          <div style="display:flex;flex-direction:column;gap:5px;">
            <div style="font-size:13px;font-weight:800;color:#172B46;">（1）哪个区域的面积最大？</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
              ${['甲', '乙', '丙'].map((v) => {
                let cls = local.s6Q1 === v ? 'selected' : '';
                if (checked && local.s6Q1 === v) cls = v === '丙' ? 'correct' : 'wrong';
                return `<button class="duo-seg-btn ${cls}" data-s6q1="${v}" type="button" style="min-height:36px;font-size:14px;" ${locked ? 'disabled' : ''}>${v}</button>`;
              }).join('')}
            </div>
          </div>

          <div style="border-top:1px dashed #E5D9C0;padding-top:7px;display:flex;flex-direction:column;gap:5px;">
            <div style="font-size:13px;font-weight:800;color:#172B46;">（2）哪两个区域的面积相等？（多选，选两个）</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
              ${['甲', '乙', '丙'].map((v) => {
                const sel = local.s6Q2.includes(v);
                let cls = sel ? 'is-sel' : '';
                if (checked && sel) cls = (v === '甲' || v === '乙') ? 'is-ok' : 'is-err';
                return `<button class="b1-pill ${cls}" data-s6q2="${v}" type="button" style="min-height:36px;" ${locked ? 'disabled' : ''}>${sel ? '✓ ' : ''}${v}</button>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 ${locked ? 132 : 116}" role="img" aria-label="甲乙丙三块同尺度方格建造区域">
              ${mapA}
              ${mapB}
              ${mapC}
            </svg>
          </div>
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[8], '完整小方格直接数，两个半格拼成一个整格。') : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s6q1]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s6Q1 = b.dataset.s6q1;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s6q2]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const v = b.dataset.s6q2;
        const idx = local.s6Q2.indexOf(v);
        if (idx >= 0) local.s6Q2.splice(idx, 1);
        else if (local.s6Q2.length < 2) local.s6Q2.push(v);
        else { local.s6Q2.shift(); local.s6Q2.push(v); }
        local.feedback = null;
        render();
      });
    });
    bindHint(mainEl, 8);

    const ready = Boolean(local.s6Q1) && local.s6Q2.length === 2;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready,
      missingMsg: !local.s6Q1 ? '请完成第（1）问' : '请在第（2）问选出面积相等的两个区域',
      onCheck: () => {
        const q1Ok = local.s6Q1 === '丙';
        const q2Ok = local.s6Q2.length === 2 && local.s6Q2.includes('甲') && local.s6Q2.includes('乙');
        const ok = q1Ok && q2Ok;
        recordResult(8, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 两问全对！',
            msg: '甲、乙都相当于 8 个小方格的面积，丙相当于 10 个小方格的面积。形状不一样，面积也可以相等。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再数一数三块区域的格数',
            msg: '形状不同也可以面积相等，按相同大小的方格比较；乙区域的 8 个半格可以拼成 4 个整格。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     Step 7: 做练习 3/3 · 像素图案设计师 (20 cells target + top inspiration bar + 10×10 swipe canvas)
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const cellSet = new Set(local.s7Cells);
    const count = cellSet.size;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">用 20 个小方格，设计一个你喜欢的像素图案。你可以参考下面的图形，也可以自由创作。</h1>
      <div class="duo-stage" style="gap:7px;">
        <!-- Static non-clickable flat geometric inspiration strip moved to top (NO grid lines, NO counter) -->
        <div class="mj-insp-bar" aria-label="图案灵感参考">
          <div class="mj-insp-label">图案灵感</div>
          <div class="mj-insp-row">
            <div class="mj-insp-item">
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
                <path d="M18 30 C18 30 6 22 6 13.5 C6 9 9.5 6 13.5 6 C15.8 6 17.3 7.2 18 8.6 C18.7 7.2 20.2 6 22.5 6 C26.5 6 30 9 30 13.5 C30 22 18 30 18 30 Z" fill="#E8645B"/>
              </svg>
              <span>爱心</span>
            </div>
            <div class="mj-insp-item">
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
                <polygon points="18,5 5,17 31,17" fill="#D97706"/>
                <rect x="9" y="17" width="18" height="14" fill="#F5B841"/>
                <rect x="15.5" y="22" width="5" height="9" fill="#92400E"/>
              </svg>
              <span>小房子</span>
            </div>
            <div class="mj-insp-item">
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
                <polygon points="6,18 13,11 13,25" fill="#2563EB"/>
                <ellipse cx="22" cy="18" rx="10" ry="7.5" fill="#3B82F6"/>
                <circle cx="27" cy="16.5" r="1.4" fill="#FFFFFF"/>
              </svg>
              <span>小鱼</span>
            </div>
            <div class="mj-insp-item">
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
                <path d="M18 4 C23 9 24 16 24 23 L12 23 C12 16 13 9 18 4 Z" fill="#2E8B57"/>
                <polygon points="12,18 7,25 12,24" fill="#E8645B"/>
                <polygon points="24,18 29,25 24,24" fill="#E8645B"/>
                <circle cx="18" cy="14" r="2.6" fill="#E0F2FE"/>
                <polygon points="15,24 21,24 18,31" fill="#F59E0B"/>
              </svg>
              <span>火箭</span>
            </div>
          </div>
        </div>

        <!-- 10×10 Pixel Creation Canvas (tap or smooth swipe!) -->
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain" style="display:flex;flex-direction:column;align-items:center;padding:8px 6px 4px;">
            <div id="s7-grid" class="mj-pixel-grid ${locked ? 'is-artwork' : ''}" role="grid" aria-label="10乘10像素创作画布">
              ${Array.from({ length: 10 }, (_, r) =>
                Array.from({ length: 10 }, (_, c) => {
                  const k = `${r},${c}`;
                  const on = cellSet.has(k);
                  return `<div class="mj-px-cell ${on ? 'is-on' : ''}" data-px="${k}"></div>`;
                }).join('')
              ).join('')}
            </div>
            ${locked ? `<div style="margin-top:6px;font-size:12.5px;font-weight:900;color:#237A4B;">✦ ${state.studentName} 的 20 格像素作品</div>` : ''}
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s7-undo" type="button" ${local.s7History.length === 0 ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s7-reset" type="button" ${count === 0 ? 'disabled' : ''}>重画</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${!locked ? renderCollapsibleHint(local.hintsOpen[9], '一边涂一边数，在 10×10 方格中正好涂满 20 个小方格，拼出你喜欢的形状就可以！') : ''}
      </div>
    `;

    // Interactive click + continuous swipe painting (1 change per cell per stroke!)
    const gridEl = mainEl.querySelector('#s7-grid');
    if (gridEl && !locked) {
      let stroking = false;
      let paintMode = true; // true = add, false = erase
      const strokeVisited = new Set();
      let strokeSnapshot = null;

      const toggleEl = (cellEl) => {
        const k = cellEl?.dataset?.px;
        if (!k || strokeVisited.has(k)) return;
        strokeVisited.add(k);
        const idx = local.s7Cells.indexOf(k);
        if (paintMode && idx < 0) {
          local.s7Cells.push(k);
          cellEl.classList.add('is-on');
          audio.tap();
        } else if (!paintMode && idx >= 0) {
          local.s7Cells.splice(idx, 1);
          cellEl.classList.remove('is-on');
          audio.tap();
        }
      };

      gridEl.addEventListener('pointerdown', (e) => {
        const cell = e.target.closest?.('[data-px]');
        if (!cell) return;
        e.preventDefault();
        gridEl.setPointerCapture?.(e.pointerId);
        stroking = true;
        strokeVisited.clear();
        strokeSnapshot = [...local.s7Cells];
        paintMode = !local.s7Cells.includes(cell.dataset.px);
        toggleEl(cell);
      });

      gridEl.addEventListener('pointermove', (e) => {
        if (!stroking) return;
        e.preventDefault();
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-px]');
        if (hit && gridEl.contains(hit)) toggleEl(hit);
      });

      const finishStroke = () => {
        if (!stroking) return;
        stroking = false;
        if (strokeSnapshot && strokeSnapshot.length !== local.s7Cells.length) {
          local.s7History.push(strokeSnapshot);
          if (local.s7History.length > 25) local.s7History.shift();
        }
        local.feedback = null;
        render();
      };
      gridEl.addEventListener('pointerup', finishStroke);
      gridEl.addEventListener('pointercancel', finishStroke);
    }

    mainEl.querySelector('#s7-undo')?.addEventListener('click', () => {
      if (locked || local.s7History.length === 0) return;
      audio.tap();
      local.s7Cells = local.s7History.pop();
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#s7-reset')?.addEventListener('click', () => {
      if (locked || local.s7Cells.length === 0) return;
      audio.tap();
      local.s7History.push([...local.s7Cells]);
      local.s7Cells = [];
      local.feedback = null;
      render();
    });
    bindHint(mainEl, 9);

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: count > 0,
      missingMsg: '请点击或滑动涂色，用 20 个小方格创作你的像素图案',
      onCheck: () => {
        if (count !== 20) {
          recordResult(9, false);
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: `当前涂了 ${count} 格，还不是 20 格哦`,
            msg: '再数一数涂色的小方格，调整到正好 20 个小方格吧。'
          };
          render();
          return;
        }
        recordResult(9, true);
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太棒了！你的 20 格像素作品完成啦！',
          msg: '你正好用了 20 个同样大小的小方格！不管拼成什么形状，面积都是 20 个小方格的大小。计算机也可以用一个个像素来表达形状。'
        };
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  function render() {
    session.persist();
    if (local.step >= TOTAL_STEPS) {
      renderVictoryScreen(container, {
        badgeKey: 'rhombus',
        kickerText: '第五单元第 01 课通关 · 《什么是面积》勋章已点亮',
        studentName: state.studentName,
        subText: '《什么是面积》学例题 · 理知识 · 做练习 10 关全通！',
        correctCount: local.correctCount,
        totalSteps: TOTAL_STEPS,
        earnedStars: 3,
        earnedEnergy: 30,
        animState,
        onHome: () => session.leave(),
        onNotes: openNotes
      });
      return;
    }

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第五单元 · 面积',
      lessonSub: '第1课 · 什么是面积',
      kpBanner: STEP_KP_BANNERS[local.step] || STEP_KP_BANNERS[0],
      step: local.step,
      totalSteps: TOTAL_STEPS,
      phaseCounts: [4, 3, 3],
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });
    [renderStep0, renderStep1, renderStep2, renderStep3, renderStep4K1, renderStep5K2, renderStep6K3, renderStep5, renderStep6, renderStep7][local.step](mainEl, footerEl);
  }

  render();
}
