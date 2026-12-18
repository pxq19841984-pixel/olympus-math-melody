// 第三单元《等量代换》（赫尔墨斯迷宫）· 第 1 课《天平中的代换》
// 三步预习架构：① 学例题（快递逐步等量替换 · 超市水果自主替换 · 仓库同去同留推理 · 单重计算）→ ② 理知识（数量相同 vs 质量相等微实验 + 严谨心法）→ ③ 做练习（低辅助 → 按需提示 → 连续图形代换挑战）
// 核心理念：交互的目的不是让孩子更轻松地得到答案，而是让原本看不见的数学思维过程变得可见。

import { audio } from '../audio.js?v=91';
import { keypad } from '../keypad.js?v=91';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=91';

const TOTAL_STEPS = 8;

const HL_SWAP = '<span class="kp-text-gold">等量替换</span>';
const HL_MIX = '<span class="kp-text-gold">统一成同一种</span>';
const HL_SAME = '<span class="kp-text-gold">质量相等</span>';
const HL_CALC = '<span class="kp-text-gold">推算总质量</span>';
const HL_RULE = '<span class="kp-text-gold">天平平衡心法</span>';
const HL_GRAPH = '<span class="kp-text-gold">连续图形代换</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：观察代换 · 为什么每次${HL_SWAP}后天平依然平衡？`,
  `★ 知识点 1：尝试代换 · 把混合水果${HL_MIX}来计算`,
  `★ 知识点 2：自主推理 · 等量传递与同时拿走${HL_SAME}的物体`,
  `★ 知识点 2：应用计算 · 已知单个质量，逐级${HL_CALC}`,
  `★ 理知识：对比微实验与严谨${HL_RULE}`,
  `★ 做练习 · ★☆☆ 基础练习：快递站两级等量换算`,
  `★ 做练习 · ★★☆ 综合应用：超市礼盒称重（按需提示）`,
  `★ 做练习 · ★★★ 思维挑战：3 个神秘数的${HL_GRAPH}`
];

// Step 4 rigorous summary chips (both 'mass1' and 'mass2' display '质量相等' and are interchangeable!)
const SUMMARY_CHIPS = [
  { id: 'bal', text: '平衡' },
  { id: 'mass1', text: '质量相等' },
  { id: 'swap', text: '替换' },
  { id: 'mass2', text: '质量相等' }
];
const SUMMARY_ANS_TEXT = ['质量相等', '替换', '质量相等', '平衡'];

// Clean kraft box SVG helpers with CLEAR size contrast & printed labels (小 / 大 / 货箱)!
// Size ratios: 小 (18x15) << 大 (28x24) << 货箱 (64x44)
// IMPORTANT: Never attach CSS transform animation (.duo-pan-pop) onto an SVG <g transform="translate(...)">;
// always animate the inner <g> so translate coordinates are never overridden!
function svgSmallBox(x, y, attrs = '', pop = false) {
  return `
    <g transform="translate(${x},${y})" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <rect x="0" y="0" width="18" height="15" rx="2.5" fill="#F2D9AE" stroke="#A67432" stroke-width="1.3"/>
        <line x1="9" y1="0" x2="9" y2="3.5" stroke="#A67432" stroke-width="1.2"/>
        <text x="9" y="11.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="#6F4714" pointer-events="none">小</text>
      </g>
    </g>
  `;
}

function svgBigBox(x, y, attrs = '', pop = false) {
  return `
    <g transform="translate(${x},${y})" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <rect x="0" y="0" width="28" height="24" rx="3.5" fill="#DAA45D" stroke="#8A5A1E" stroke-width="1.5"/>
        <rect x="11.5" y="0" width="5" height="6" fill="#F5E3C6"/>
        <text x="14" y="17.5" text-anchor="middle" font-size="11.5" font-weight="800" fill="#523109" pointer-events="none">大</text>
      </g>
    </g>
  `;
}

function svgCrate(x, y, attrs = '', pop = false) {
  return `
    <g transform="translate(${x},${y})" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <rect x="0" y="0" width="64" height="44" rx="5.5" fill="#B17636" stroke="#6B4112" stroke-width="1.8"/>
        <rect x="27" y="0" width="10" height="13" fill="#EFD8B4"/>
        <rect x="7" y="17" width="50" height="19" rx="3" fill="rgba(255,244,224,0.16)" stroke="rgba(255,240,214,0.35)" stroke-width="0.9"/>
        <text x="32" y="31" text-anchor="middle" font-size="13.5" font-weight="800" fill="#FFF7E6" letter-spacing="1" pointer-events="none">货箱</text>
      </g>
    </g>
  `;
}

// Fruit SVG helpers (watermelon, apple, orange) — pop animation always on INNER <g> so translate() is never overridden!
function svgWatermelon(x, y, scale = 1) {
  return `
    <g transform="translate(${x},${y})${scale !== 1 ? ` scale(${scale})` : ''}">
      <ellipse cx="22" cy="18" rx="20" ry="16" fill="#2E8B57" stroke="#1B5E39" stroke-width="1.6"/>
      <path d="M12,4 Q16,18 12,32 M22,2 Q25,18 22,34 M32,4 Q28,18 32,32" fill="none" stroke="#184C2E" stroke-width="1.8" opacity="0.65"/>
      <ellipse cx="15" cy="11" rx="4" ry="2.2" fill="rgba(255,255,255,0.28)" transform="rotate(-20 15 11)"/>
    </g>
  `;
}

function svgApple(x, y, attrs = '', pop = false, scale = 1) {
  return `
    <g transform="translate(${x},${y})${scale !== 1 ? ` scale(${scale})` : ''}" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <circle cx="8" cy="9.5" r="10.2" fill="transparent"/>
        <circle cx="8" cy="9.5" r="7.2" fill="#DC463B" stroke="#96241C" stroke-width="1.2"/>
        <path d="M8,2.5 Q9.8,0 11.6,1.3" fill="none" stroke="#5E401C" stroke-width="1.3" stroke-linecap="round"/>
        <ellipse cx="11" cy="3" rx="2.6" ry="1.3" fill="#46984E" transform="rotate(-22 11 3)"/>
        <circle cx="5.6" cy="7.2" r="1.7" fill="rgba(255,255,255,0.42)"/>
      </g>
    </g>
  `;
}

function svgOrange(x, y, attrs = '', pop = false, scale = 1) {
  return `
    <g transform="translate(${x},${y})${scale !== 1 ? ` scale(${scale})` : ''}" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <circle cx="7" cy="8" r="9.4" fill="transparent"/>
        <circle cx="7" cy="8" r="6.2" fill="#F09428" stroke="#AD5C0A" stroke-width="1.15"/>
        <circle cx="4.9" cy="5.9" r="1.4" fill="rgba(255,255,255,0.44)"/>
        <ellipse cx="8.5" cy="2.1" rx="2.2" ry="1.1" fill="#46984E" transform="rotate(-16 8.5 2.1)"/>
      </g>
    </g>
  `;
}

// Everyday supermarket grocery SVG helpers for Step 2 (matches user's exact milk carton, rice sack & U-arm scale!)
// Always keep CSS pop animation on an inner <g> so SVG translate() is never overridden!
function svgMilkBox(x, y, attrs = '', pop = false, scale = 1) {
  return `
    <g transform="translate(${x},${y})${scale !== 1 ? ` scale(${scale})` : ''}" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <rect x="-2" y="-2" width="32" height="38" fill="transparent"/>
        <path d="M1,8 L5.5,1 L22.5,1 L27,8 L27,33 L1,33 Z" fill="#FFFDF8" stroke="#6E8276" stroke-width="1.35" stroke-linejoin="round"/>
        <rect x="1.8" y="21" width="24.4" height="11.2" fill="#77B88D"/>
        <text x="14" y="16.8" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2E4438" pointer-events="none">牛奶</text>
      </g>
    </g>
  `;
}

function svgRiceBag(x, y, attrs = '', pop = false, scale = 1) {
  return `
    <g transform="translate(${x},${y})${scale !== 1 ? ` scale(${scale})` : ''}" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <path d="M4,2 L52,2 L48,11 L54,53 Q28,61 2,53 L8,11 Z" fill="#EED5A4" stroke="#B68946" stroke-width="1.7" stroke-linejoin="round"/>
        <ellipse cx="28" cy="45" rx="16" ry="8.5" fill="rgba(255,250,238,0.62)"/>
        <text x="28" y="32" text-anchor="middle" font-size="14.5" font-weight="800" fill="#5D421C" pointer-events="none">大米</text>
      </g>
    </g>
  `;
}

function svgJuiceBottle(x, y, scale = 1) {
  return `
    <g transform="translate(${x},${y})${scale !== 1 ? ` scale(${scale})` : ''}">
      <rect x="5.5" y="0" width="6" height="3.5" rx="1" fill="#D47420"/>
      <path d="M6,3.5 L11,3.5 L12.5,8.5 L15,11.5 L15,26.5 Q8.5,28 2,26.5 L2,11.5 L4.5,8.5 Z" fill="#F5B94E" stroke="#A66514" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="2.6" y="13" width="11.8" height="9" rx="1.2" fill="#FFF7E6"/>
      <text x="8.5" y="19.5" text-anchor="middle" font-size="5.6" font-weight="800" fill="#7D4508" pointer-events="none">果汁</text>
    </g>
  `;
}

// Compact balanced U-arm two-pan scale SVG for the two reference scales in Step 2
function renderMiniUArmScaleSVG(leftMarkup, rightMarkup, ariaLabel) {
  return `
    <svg viewBox="0 0 240 96" style="width:100%;height:auto;display:block;" aria-label="${ariaLabel}">
      <polygon points="104,89 136,89 120,62" fill="#7D8C9E"/>
      <rect x="96" y="88" width="48" height="5" rx="2.5" fill="#5D6E82"/>
      <path d="M58,56 L58,64 L182,64 L182,56" fill="none" stroke="#8595A8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="8" y="53" width="100" height="5.5" rx="2.75" fill="#7B8B9E"/>
      <rect x="132" y="53" width="100" height="5.5" rx="2.75" fill="#7B8B9E"/>
      <circle cx="120" cy="64" r="4.5" fill="#FFFDF8" stroke="#5D6E82" stroke-width="2.2"/>
      ${leftMarkup}
      ${rightMarkup}
    </svg>
  `;
}

// Reusable Clean Balance Scale SVG wrapper (tiltDeg = 0 balanced, negative = left drops, positive = right drops)
function renderBalanceSVG({ leftMarkup, rightMarkup, tiltDeg = 0, wobble = false, clickableRight = false, rightAttr = '', label = '' }) {
  const isBal = Math.abs(tiltDeg) < 0.5;
  const beamCls = wobble ? 'duo-beam-group is-wobbling' : 'duo-beam-group';
  return `
    <svg class="duo-svg-board" viewBox="0 0 320 144" aria-label="${label || '等量代换天平'}">
      <!-- Base pedestal & fulcrum triangle -->
      <polygon points="142,134 178,134 160,96" fill="#7D8C9E"/>
      <rect x="126" y="132" width="68" height="7" rx="3.5" fill="#5D6E82"/>
      <!-- Tilting/Balanced Beam + Pans (clean minimalist beam, no extra under-triangles) -->
      <g class="${beamCls}" style="transform:rotate(${tiltDeg}deg);">
        <!-- Horizontal beam bar -->
        <rect x="40" y="94" width="240" height="6" rx="3" fill="#6F8094"/>
        <circle cx="160" cy="97" r="4.5" fill="#FFFDF7" stroke="#4D5E73" stroke-width="2"/>
        <!-- Left Pan Contents (centered around x=82, sitting flush on y=94) -->
        <g transform="translate(36, 46)">
          ${leftMarkup}
        </g>
        <!-- Right Pan Contents (centered around x=238, sitting on y=94) -->
        <g transform="translate(192, 46)" ${clickableRight ? `class="duo-svg-hit" ${rightAttr}` : ''}>
          ${clickableRight ? `<rect x="-6" y="-4" width="104" height="54" rx="10" fill="rgba(30,93,155,0.06)" stroke="#1E5D9B" stroke-width="1.4" stroke-dasharray="4 3"/>` : ''}
          ${rightMarkup}
        </g>
      </g>
      <!-- Center pointer status dot -->
      <circle cx="160" cy="112" r="4" fill="${isBal ? '#2A7D56' : '#C75645'}"/>
    </svg>
  `;
}

// Inline colored geometric shape icons for Step 7 (matches User Figure 3!)
function shapeBadge(kind, size = 20) {
  if (kind === 'tri') {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="vertical-align:-4px;" aria-label="三角形"><polygon points="12,3 22,20 2,20" fill="#4E87C8" stroke="#24568F" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }
  if (kind === 'sq') {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="vertical-align:-4px;" aria-label="正方形"><rect x="3" y="3" width="18" height="18" rx="3" fill="#599E76" stroke="#266844" stroke-width="1.6"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="vertical-align:-4px;" aria-label="圆形"><circle cx="12" cy="12" r="9.5" fill="#DFA043" stroke="#9C6516" stroke-width="1.6"/></svg>`;
}

export function mountUnit3Lesson1Tianping(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = {
    step: 0, // 0..7 (8 steps), 8 = Victory
    feedback: null,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,
    activeBlankKey: null,

    // Step 0: Real drag-to-scale express box sandbox (left = 1 crate [mass 6], right = dragged boxes!)
    s0RightItems: [], // array of 'crate' | 'big' | 'small'
    s0JustAdded: false,
    s0PrevTilt: -13,
    s0FoundBig: false,
    s0FoundSmall: false,
    s0UnfoldQ: false,
    s0Ans: null, // 'mass' | 'count'

    // Step 1: Supermarket single-fruit live physics scale (tap apple/orange to add 1, tap fruit on right pan to remove 1!)
    s1RightItems: [], // array of 'apple' | 'orange'
    s1JustAdded: false,
    s1PrevTilt: -13,
    s1BalancedOnce: false,
    s1Inputs: { apple: '', orange: '' },

    // Step 2: Supermarket everyday groceries (milk/rice/juice) — direct click on milk cartons to remove & balance!
    s2BalAns: null, // 'yes' | 'no'
    s2Unfold2: false,
    s2JustMerged: false,
    s2LeftCount: 5, // 0..5 milk cartons on left pan
    s2RightCount: 2, // 0..2 milk cartons on right pan (plus fixed 1 rice bag = 3)
    s2PrevTilt: 0,
    s2RiceHint: false,
    s2UnlockedAns: false,
    s2UnfoldAns: false,
    s2Input: '',

    // Step 3: Compute weights from 1 orange = 100g (low scaffold)
    s3Inputs: { apple: '', melon: '' },

    // Step 4: 理知识 — Micro-experiment (same count vs same mass) + rigorous 3-rule fill
    s4ExpMode: 'init', // 'init' | 'sameCount' | 'sameMass'
    s4TriedExp: false,
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ★☆☆ Express two-level conversion (low scaffold)
    s5Input: '',

    // Step 6: ★★☆ Supermarket gift box (on-demand collapsible hint)
    s6ShowHint: false,
    s6Inputs: { milk: '', cookie: '' },

    // Step 7: ★★★ 3 Mystery Numbers — progressive 3-step visual shape substitution hint
    s7HintLevel: 0, // 0..3 on-demand
    s7Inputs: { tri: '', sq: '', cir: '' }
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
    keypad.close();
    closeNotesModal();
    document.body.classList.add('olympus-dark-body');
    onBack();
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
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-head">
          <h3>📖 本课笔记 · 天平中的代换</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;font-size:13.5px;color:#273447;line-height:1.65;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 天平中的<span class="kp-text-gold-light">三大规律</span></div>
            <div>• 天平平衡，说明左右两边的<strong>质量相等</strong>。</div>
            <div>• <strong>质量相等</strong>的物体，可以互相<strong>替换</strong>（物体变了，总质量没变，天平依然平衡）。</div>
            <div>• 平衡的天平两边同时增加或拿走<strong>质量相等</strong>的物体（注意不是“数量相同”！），天平仍然保持平衡。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 解决混合托盘与多符号代换的巧招</div>
            <div>• <strong>统一成同一种物体</strong>：找到两种物体之间的换算关系，把不同物品全部换成同一种，就能直接相加！</div>
            <div>• <strong>连续图形代换</strong>：一步一步把式子里的图形全部替换成同一种图形，就能轻松算出每个神秘数！</div>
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
  }

  function goNextStep() {
    keypad.close();
    local.activeBlankKey = null;
    local.feedback = null;
    if (local.step < TOTAL_STEPS - 1) {
      local.step += 1;
      audio.tap();
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
    } else {
      local.step = TOTAL_STEPS;
      audio.playConfettiCelebration();
      onComplete({
        templeId: 't03',
        lessonId: 't03-l1',
        coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
        coreTotal: 4,
        challengeSolved: local.challengeSolved
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
    }
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1State = s >= 4 ? 'is-done' : 'is-active';
    const p2State = s > 4 ? 'is-done' : (s === 4 ? 'is-active' : '');
    const p3State = s >= 5 ? 'is-active' : '';
    return `
      <nav class="duo-phase-strip" aria-label="三步预习阶段">
        <div class="duo-phase-tabs">
          <div class="duo-phase-tab ${p1State}">① 学例题</div>
          <div class="duo-phase-tab ${p2State}">② 理知识</div>
          <div class="duo-phase-tab ${p3State}">③ 做练习</div>
        </div>
      </nav>
    `;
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

  // Helper to render a keypad-bound inline blank with sequential breathing pulse
  function blankBtnHtml(key, val, { locked, checked, expected, isNext, minW = 54 }) {
    const isAct = local.activeBlankKey === key;
    let cls = val ? '' : 'is-empty';
    if (checked) cls = String(val) === String(expected) ? 'is-correct' : 'is-wrong';
    else if (isAct) cls += ' is-active';
    else if (isNext && !val) cls += ' is-next-hint';
    return `<button class="duo-inline-blank ${cls}" data-kb="${key}" type="button" style="min-width:${minW}px;" ${locked ? 'disabled' : ''}>${val || '?'}</button>`;
  }

  function bindKeypadBlank(mainEl, key, getter, setter, { locked, maxLen = 5 }) {
    const btn = mainEl.querySelector(`[data-kb="${key}"]`);
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.feedback = null;
      local.activeBlankKey = key;
      render();
      const freshBtn = container.querySelector(`[data-kb="${key}"]`);
      keypad.open({
        value: getter(),
        maxLen,
        anchorEl: freshBtn,
        onChange: (v) => {
          setter(v);
          const b = container.querySelector(`[data-kb="${key}"]`);
          if (b) {
            b.textContent = v || '?';
            b.classList.toggle('is-empty', !v);
          }
          // Live enable/disable footer check button cleanly
          syncCheckBtnWithoutRebuilding();
        },
        onSubmit: () => {
          keypad.close();
        },
        onClose: () => {
          local.activeBlankKey = null;
          render();
        }
      });
    });
  }

  let currentReadyFn = null;
  function syncCheckBtnWithoutRebuilding() {
    if (typeof currentReadyFn !== 'function') return;
    const btn = container.querySelector('#btn-duo-check');
    if (!btn) return;
    const ready = currentReadyFn();
    btn.disabled = !ready;
    btn.classList.toggle('is-ready', ready);
    btn.classList.toggle('is-disabled', !ready);
  }

  /* ========================================================================
     STEP 1 (index 0): 动手拖动称重 + 等量替换（左盘 1 货箱，孩子从下方备货架拖动 小/大/货箱 上右盘！）
     ======================================================================== */
  function renderStep0ObserveSwap(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const items = local.s0RightItems;
    const unfoldCls = local.s0UnfoldQ ? 'is-unfolding' : '';

    // Compute live physics mass: small=1, big=2, crate=6 (left pan fixed = 1 crate = 6)
    const massOf = (k) => (k === 'crate' ? 6 : (k === 'big' ? 2 : 1));
    const rightMass = items.reduce((s, k) => s + massOf(k), 0);
    const diff = rightMass - 6; // negative -> left heavier (tilt left-down), positive -> right heavier
    const curTilt = diff === 0 ? 0 : Math.max(-13, Math.min(13, diff * 2.5));
    const prevTilt = local.s0PrevTilt;
    local.s0PrevTilt = curTilt;

    const cCrate = items.filter((k) => k === 'crate').length;
    const cBig = items.filter((k) => k === 'big').length;
    const cSmall = items.filter((k) => k === 'small').length;
    const isBalanced = rightMass === 6;

    // Left pan ALWAYS holds 1 big labeled 货箱
    const leftMarkup = svgCrate(14, 4);

    // Lay out dragged boxes neatly on the right pan (each box stays at its exact x,y; only newly dropped box pops!)
    const isEmptyPan = items.length === 0;
    const isPop = (idx) => local.s0JustAdded && idx === items.length - 1;
    const qUnlocked = local.s0FoundBig && local.s0FoundSmall;
    // Guide remaining target ONLY after child already discovered one of the two (zero spoiler on initial entry!)
    const guideKind = isEmptyPan && !qUnlocked
      ? (local.s0FoundBig && !local.s0FoundSmall ? 'small' : (!local.s0FoundBig && local.s0FoundSmall ? 'big' : null))
      : null;
    const dropPromptText = guideKind === 'small'
      ? '把「小包裹」拖到这里'
      : (guideKind === 'big' ? '把「大包裹」拖到这里' : '把箱子拖到这里');
    // Pulse 清空右盘 whenever pan is non-empty and child needs to clear it to try the next box (balanced with non-final, or overweight)
    const shouldPulseClear = !isEmptyPan && !qUnlocked && (isBalanced || rightMass > 6);

    let rightMarkup = '';
    if (isEmptyPan) {
      rightMarkup = `<text x="46" y="29" text-anchor="middle" font-size="${guideKind ? '10.2' : '11.5'}" font-weight="800" class="duo-drop-pulse-text" pointer-events="none">${dropPromptText}</text>`;
    } else if (cCrate > 0 && cBig === 0 && cSmall === 0) {
      items.forEach((k, idx) => {
        const ox = 14;
        const oy = 4 - idx * 44;
        rightMarkup += svgCrate(ox, oy, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
      });
    } else if (cCrate === 0 && cSmall === 0) {
      // Pure big parcels: 3 cleanly side-by-side on bottom row (x = 1, 32, 63; y = 24), 4th+ stacked cleanly above
      items.forEach((k, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 1 + col * 31;
        const y = 24 - row * 25;
        rightMarkup += svgBigBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
      });
    } else if (cCrate === 0 && cBig === 0) {
      // Pure small parcels: neat 3-per-row stack (6 small = exact 2x3 flush on pan!)
      items.forEach((k, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 13 + col * 24;
        const y = 33 - row * 16;
        rightMarkup += svgSmallBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
      });
    } else {
      // Mixed boxes: guaranteed non-overlapping, flush on pan or neatly stacked above!
      let crCol = 0;
      let bigCol = 0;
      let smCol = 0;
      items.forEach((k, idx) => {
        if (k === 'crate') {
          rightMarkup += svgCrate(14, 4 - crCol * 44, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
          crCol += 1;
        } else if (k === 'big') {
          if (cCrate > 0) {
            const x = 16 + (bigCol % 2) * 32;
            const y = -20 - Math.floor(bigCol / 2) * 25;
            rightMarkup += svgBigBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
          } else {
            const x = 1 + (bigCol % 3) * 31;
            const y = 24 - Math.floor(bigCol / 3) * 25;
            rightMarkup += svgBigBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
          }
          bigCol += 1;
        } else {
          let x;
          let y;
          if (cCrate > 0) {
            x = 16 + (smCol % 3) * 21;
            y = (cBig > 0 ? -36 : -11) - Math.floor(smCol / 3) * 16;
          } else if (cBig === 1) {
            x = 35 + (smCol % 3) * 20;
            y = 33 - Math.floor(smCol / 3) * 16;
          } else if (cBig === 2) {
            if (smCol < 2) {
              x = 67;
              y = 33 - smCol * 16;
            } else {
              const topIdx = smCol - 2;
              x = 6 + (topIdx % 3) * 20;
              y = 8 - Math.floor(topIdx / 3) * 16;
            }
          } else {
            x = 8 + (smCol % 4) * 21;
            y = 8 - Math.floor(smCol / 4) * 16;
          }
          smCol += 1;
          rightMarkup += svgSmallBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
        }
      });
    }
    local.s0JustAdded = false;

    // Live status description with unmistakable next-step cue so child NEVER wonders why 检查 is disabled!
    let statusText = '左盘更重！从下面把箱子拖到右盘，试出「大包裹」和「小包裹」各需几个';
    let statusCls = 'is-bad';
    if (isEmptyPan && guideKind === 'small') {
      statusText = '还差最后 1 步！把「小包裹」拖到右盘，看看 1 个货箱等于几个小包裹';
      statusCls = 'is-bad';
    } else if (isEmptyPan && guideKind === 'big') {
      statusText = '还差最后 1 步！把「大包裹」拖到右盘，看看 1 个货箱等于几个大包裹';
      statusCls = 'is-bad';
    } else if (isBalanced) {
      if (qUnlocked) {
        statusCls = 'is-good';
        statusText = cSmall === 6
          ? '⚖️ 全部发现啦！1 个货箱 = 6 个小包裹！回答下方「想一想」即可通关！'
          : '⚖️ 全部发现啦！1 个货箱 = 3 个大包裹！回答下方「想一想」即可通关！';
      } else if (cBig === 3 && cSmall === 0 && cCrate === 0) {
        statusCls = 'is-good';
        statusText = '⚖️ 1 货箱 = 3 个大包裹！点下方「清空右盘」，再试「小包裹」需要几个（还差 1 步）';
      } else if (cSmall === 6 && cBig === 0 && cCrate === 0) {
        statusCls = 'is-good';
        statusText = '⚖️ 1 货箱 = 6 个小包裹！点下方「清空右盘」，再试「大包裹」需要几个（还差 1 步）';
      } else if (cCrate === 1 && cBig === 0 && cSmall === 0) {
        statusCls = 'is-bad';
        statusText = '这是 1 货箱 = 1 货箱！请点「清空右盘」，换「大包裹」或「小包裹」试试';
      } else {
        const parts = [];
        if (cCrate) parts.push(`${cCrate}货箱`);
        if (cBig) parts.push(`${cBig}大`);
        if (cSmall) parts.push(`${cSmall}小`);
        statusCls = 'is-bad';
        statusText = `混合平衡啦（${parts.join(' + ')}）！点「清空右盘」，试试全用「大」或全用「小」包裹各要几个`;
      }
    } else if (rightMass > 6) {
      statusCls = 'is-bad';
      statusText = '右盘太重下沉啦！点右盘箱子取下，或点「清空右盘」重来';
    } else if (rightMass > 0) {
      statusCls = 'is-bad';
      statusText = '左盘还是重一些，继续把箱子拖到右盘试试！';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">快递站里同类纸箱质量相等：2 个小包裹 = 1 个大包裹，3 个大包裹 = 1 个货箱。把下面的箱子拖到天平右盘，亲手试试 1 个货箱相当于几个「大」包裹、几个「小」包裹！</h1>

      <div class="duo-stage" style="gap:10px;">
        <!-- Translucent dashed reference legend with CLEAR volume differences & labels -->
        <div class="duo-tree-card" style="padding:8px 10px;gap:4px;">
          <div style="display:grid;grid-template-columns:0.88fr 1.12fr;gap:6px;align-items:center;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              <svg viewBox="0 0 108 32" width="106" height="30" aria-hidden="true">
                ${svgSmallBox(4, 11)}${svgSmallBox(25, 11)}
                <text x="55" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1A2B45">=</text>
                ${svgBigBox(68, 4)}
              </svg>
              <span style="font-size:11px;font-weight:700;color:#5D4C32;">2 个小 = 1 个大</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              <svg viewBox="0 0 182 48" width="166" height="42" aria-hidden="true">
                ${svgBigBox(2, 16)}${svgBigBox(32, 16)}${svgBigBox(62, 16)}
                <text x="101" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1A2B45">=</text>
                ${svgCrate(112, 2)}
              </svg>
              <span style="font-size:11px;font-weight:700;color:#5D4C32;">3 个大 = 1 个货箱</span>
            </div>
          </div>
        </div>

        <!-- Live Interactive Physics Balance Scale (clean beam without under-triangles; 清空右盘 sits right under right pan!) -->
        <div class="duo-board-card" style="gap:7px;">
          <div class="duo-scale-stage">
            <svg class="duo-svg-board" id="s0-scale-svg" viewBox="0 0 320 152" aria-label="可拖动箱子的真实物理天平">
              <!-- Base pedestal & fulcrum -->
              <polygon points="142,138 178,138 160,100" fill="#7D8C9E"/>
              <rect x="126" y="136" width="68" height="7" rx="3.5" fill="#5D6E82"/>
              <!-- Live Tilting Beam (clean minimalist bar, no triangles below) -->
              <g id="s0-beam" class="duo-beam-group" style="transform-origin:160px 102px;transform:rotate(${prevTilt}deg);">
                <rect x="40" y="98" width="240" height="6" rx="3" fill="#6F8094"/>
                <circle cx="160" cy="101" r="4.5" fill="#FFFDF7" stroke="#4D5E73" stroke-width="2"/>
                <!-- Left Pan (fixed 1 货箱) -->
                <g transform="translate(36, 50)">
                  ${leftMarkup}
                </g>
                <!-- Right Pan Drop Zone (pulses clearly when empty!) -->
                <g transform="translate(192, 50)">
                  <rect id="s0-drop-zone" class="${isEmptyPan ? 'duo-drop-pulse-box' : ''}" x="-4" y="-6" width="100" height="56" rx="10" fill="rgba(30,93,155,0.05)" stroke="#9BB4CE" stroke-width="1.5" stroke-dasharray="5 3"/>
                  ${rightMarkup}
                </g>
              </g>
              <circle cx="160" cy="116" r="4.2" fill="${isBalanced ? '#2A7D56' : '#C75645'}"/>
            </svg>
            ${items.length > 0 ? `<button class="duo-pan-clear-btn ${shouldPulseClear ? 'is-pulse' : ''}" id="btn-s0-clear" type="button">清空右盘</button>` : ''}
          </div>

          <span class="duo-stab-tag ${statusCls}" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">${statusText}</span>

          <!-- Draggable Box Shelf (no pulse initially; pulses ONLY the remaining untried box after 1 of 2 is done!) -->
          <div class="duo-box-shelf" aria-label="可拖动快递箱货架">
            <div class="duo-drag-item ${guideKind === 'small' ? 'is-target-guide' : ''}" data-drag-kind="small" role="button" tabindex="0">
              <svg viewBox="0 0 68 48" width="64" height="44" aria-hidden="true">
                ${svgSmallBox(25, 29)}
              </svg>
              <span style="font-size:11.5px;font-weight:800;color:#6F4714;">小包裹（拖/点）</span>
            </div>
            <div class="duo-drag-item ${guideKind === 'big' ? 'is-target-guide' : ''}" data-drag-kind="big" role="button" tabindex="0">
              <svg viewBox="0 0 68 48" width="64" height="44" aria-hidden="true">
                ${svgBigBox(20, 20)}
              </svg>
              <span style="font-size:11.5px;font-weight:800;color:#6F4714;">大包裹（拖/点）</span>
            </div>
            <div class="duo-drag-item" data-drag-kind="crate" role="button" tabindex="0">
              <svg viewBox="0 0 68 48" width="64" height="44" aria-hidden="true">
                ${svgCrate(2, 2)}
              </svg>
              <span style="font-size:11.5px;font-weight:800;color:#6F4714;">超大货箱（拖/点）</span>
            </div>
          </div>

          ${qUnlocked ? `
            <div style="width:100%;padding:8px 10px;border-radius:10px;background:#EDF7F1;border:1px dashed #69B38D;text-align:center;">
              <div style="font-size:13.5px;font-weight:800;color:#1A2B45;">1 个货箱 = 3 个大包裹 = 6 个小包裹</div>
              <div style="font-size:12.5px;font-weight:800;color:#1D6F47;margin-top:2px;">物体变了，但总质量没有变。</div>
            </div>
          ` : ''}
        </div>

        ${qUnlocked ? `
          <div id="s0-q-reveal" class="duo-accordion-reveal ${unfoldCls}">
            <div class="duo-accordion-inner">
              <div class="duo-seg-row ${!local.s0Ans ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
                <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">想一想：把右盘从 1 个货箱换成 3 个大包裹、再换成 6 个小包裹，天平为什么都能保持平衡？</span>
                <div class="duo-trial-btns cols-2">
                  <button class="duo-seg-btn ${checked ? (local.s0Ans === 'mass' ? 'correct' : '') : (local.s0Ans === 'mass' ? 'selected' : '')}" data-s0a="mass" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>替换前后总质量相等</button>
                  <button class="duo-seg-btn ${checked ? (local.s0Ans === 'count' ? 'wrong' : '') : (local.s0Ans === 'count' ? 'selected' : '')}" data-s0a="count" type="button" style="white-space:nowrap;" ${locked ? 'disabled' : ''}>两盘物品数量一样多</button>
                </div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    const justUnfolded = local.s0UnfoldQ;
    local.s0UnfoldQ = false;

    // Smoothly scroll newly unfolded 想一想 card into view so child never misses it on mobile!
    if (justUnfolded) {
      setTimeout(() => {
        mainEl.querySelector('#s0-q-reveal')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 220);
    }

    // Smoothly animate beam from prevTilt -> curTilt right after DOM paints!
    if (prevTilt !== curTilt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const beam = mainEl.querySelector('#s0-beam');
          if (beam) beam.style.transform = `rotate(${curTilt}deg)`;
        });
      });
    }

    const addBoxToRightPan = (kind) => {
      if (local.s0RightItems.length >= 8) {
        audio.gentleWrong();
        return;
      }
      // If adding a crate while other boxes exist or vice versa, cap total items cleanly
      local.s0RightItems.push(kind);
      local.s0JustAdded = true;
      const newMass = local.s0RightItems.reduce((s, k) => s + massOf(k), 0);
      const nb = local.s0RightItems.filter((k) => k === 'big').length;
      const ns = local.s0RightItems.filter((k) => k === 'small').length;
      const nc = local.s0RightItems.filter((k) => k === 'crate').length;

      const wasUnlocked = local.s0FoundBig && local.s0FoundSmall;
      if (newMass === 6) {
        audio.correct();
        if (nb === 3 && ns === 0 && nc === 0) local.s0FoundBig = true;
        if (ns === 6 && nb === 0 && nc === 0) local.s0FoundSmall = true;
        if (!wasUnlocked && local.s0FoundBig && local.s0FoundSmall) {
          local.s0UnfoldQ = true;
        }
      } else {
        audio.tap();
      }
      render();
    };

    // Real touch + mouse drag-and-drop (plus single tap fallback!)
    const ghostMarkup = (kind) => {
      if (kind === 'crate') return `<svg viewBox="0 0 68 48" width="76" height="54">${svgCrate(2, 2)}</svg>`;
      if (kind === 'big') return `<svg viewBox="0 0 36 32" width="44" height="38">${svgBigBox(4, 4)}</svg>`;
      return `<svg viewBox="0 0 26 22" width="32" height="28">${svgSmallBox(4, 3)}</svg>`;
    };

    mainEl.querySelectorAll('[data-drag-kind]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const kind = el.dataset.dragKind;
        const startX = e.clientX;
        const startY = e.clientY;
        let dragged = false;
        let ghost = null;
        const scaleSvg = mainEl.querySelector('#s0-scale-svg');
        const dropZone = mainEl.querySelector('#s0-drop-zone');

        const isOverScale = (cx, cy) => {
          if (!scaleSvg) return false;
          const r = scaleSvg.getBoundingClientRect();
          // Generous right-half + pan target zone for kid-friendly dropping
          return cx >= r.left + r.width * 0.35 && cx <= r.right + 28 && cy >= r.top - 24 && cy <= r.bottom + 24;
        };

        const onMove = (ev) => {
          const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
          if (!dragged && dist > 6) {
            dragged = true;
            ghost = document.createElement('div');
            ghost.className = 'duo-drag-ghost';
            ghost.innerHTML = ghostMarkup(kind);
            document.body.appendChild(ghost);
          }
          if (ghost) {
            ghost.style.left = `${ev.clientX}px`;
            ghost.style.top = `${ev.clientY}px`;
            if (dropZone) dropZone.classList.toggle('duo-drop-zone-active', isOverScale(ev.clientX, ev.clientY));
          }
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (ghost) ghost.remove();
          if (dropZone) dropZone.classList.remove('duo-drop-zone-active');
        };

        const onUp = (ev) => {
          const droppedOnScale = dragged && isOverScale(ev.clientX, ev.clientY);
          const wasTap = !dragged;
          cleanup();
          if (droppedOnScale || wasTap) {
            addBoxToRightPan(kind);
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    });

    // Click any box on the right pan to take it off (and still detect balance if taking off an extra box achieves 3大 or 6小!)
    mainEl.querySelectorAll('[data-rm-idx]').forEach((g) => {
      g.addEventListener('click', () => {
        const idx = Number(g.dataset.rmIdx);
        if (idx >= 0 && idx < local.s0RightItems.length) {
          const wasUnlocked = local.s0FoundBig && local.s0FoundSmall;
          local.s0RightItems.splice(idx, 1);
          const newMass = local.s0RightItems.reduce((s, k) => s + massOf(k), 0);
          const nb = local.s0RightItems.filter((k) => k === 'big').length;
          const ns = local.s0RightItems.filter((k) => k === 'small').length;
          const nc = local.s0RightItems.filter((k) => k === 'crate').length;
          if (newMass === 6) {
            audio.correct();
            if (nb === 3 && ns === 0 && nc === 0) local.s0FoundBig = true;
            if (ns === 6 && nb === 0 && nc === 0) local.s0FoundSmall = true;
            if (!wasUnlocked && local.s0FoundBig && local.s0FoundSmall) {
              local.s0UnfoldQ = true;
            }
          } else {
            audio.tap();
          }
          render();
        }
      });
    });

    mainEl.querySelector('#btn-s0-clear')?.addEventListener('click', () => {
      audio.tap();
      local.s0RightItems = [];
      render();
    });

    mainEl.querySelectorAll('[data-s0a]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.s0Ans = b.dataset.s0a;
        local.feedback = null;
        render();
      });
    });

    const ready = qUnlocked && Boolean(local.s0Ans);
    currentReadyFn = () => local.s0FoundBig && local.s0FoundSmall && Boolean(local.s0Ans);
    const doCheck = () => {
      if (!ready) return;
      const ok = local.s0Ans === 'mass';
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 抓住了等量代换的灵魂！',
          msg: '左盘只有 1 个货箱，右盘拖放 3 个大包裹或 6 个小包裹都能让天平水平平衡——物体变了，但总质量没有变！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '数一数两盘的箱子数量哦',
          msg: '左盘 1 个货箱，右盘 6 个小包裹，数量明明不同却平衡了——决定天平平衡的是「总质量相等」！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 2 (index 1): 尝试代换 · 单水果动手放入 + 点盘取下替换（左盘 1 西瓜=12，苹果=2，橘子=1）
     ======================================================================== */
  function renderStep1FruitSwap(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const items = local.s1RightItems;
    const inp = local.s1Inputs;

    // Live physics: 1 orange = 1, 1 apple = 2, 1 watermelon = 12
    const cApple = items.filter((k) => k === 'apple').length;
    const cOrange = items.filter((k) => k === 'orange').length;
    const rightMass = cApple * 2 + cOrange;
    const diff = rightMass - 12;
    const curTilt = diff === 0 ? 0 : (diff < 0 ? Math.max(-13, diff * 1.35) : Math.min(13, diff * 1.8));
    const prevTilt = local.s1PrevTilt;
    local.s1PrevTilt = curTilt;
    const isBalanced = rightMass === 12;
    const isEmptyPan = items.length === 0;

    // Left pan: 1 watermelon sitting flush on beam
    const leftMarkup = svgWatermelon(26, 14);

    // Right pan: apples neatly on bottom row(s) (6 per row), oranges neatly stacked above (or on beam if 0 apples)
    // Tap ANY fruit on right pan to remove that single fruit!
    const isPop = (idx) => local.s1JustAdded && idx === items.length - 1;
    let rightMarkup = '';
    if (isEmptyPan) {
      rightMarkup = `
        <rect class="duo-drop-pulse-box" x="0" y="-4" width="100" height="54" rx="10" fill="rgba(30,93,155,0.05)" stroke="#9BB4CE" stroke-width="1.5" stroke-dasharray="5 3"/>
        <text x="50" y="19" text-anchor="middle" font-size="11" font-weight="800" class="duo-drop-pulse-text" pointer-events="none">点击下方水果</text>
        <text x="50" y="35" text-anchor="middle" font-size="11" font-weight="800" class="duo-drop-pulse-text" pointer-events="none">放入右盘</text>
      `;
    } else {
      const appleRows = Math.ceil(cApple / 6);
      const oBaseY = cApple === 0 ? 33.5 : (31 - (appleRows - 1) * 16.5 - 15.5);
      let aIdx = 0;
      let oIdx = 0;
      items.forEach((k, idx) => {
        if (k === 'apple') {
          const col = aIdx % 6;
          const row = Math.floor(aIdx / 6);
          const x = 2 + col * 16.5;
          const y = 31 - row * 16.5;
          aIdx += 1;
          rightMarkup += svgApple(x, y, `class="duo-svg-hit" data-s1-rm="${idx}"`, isPop(idx));
        } else {
          const col = oIdx % 6;
          const row = Math.floor(oIdx / 6);
          const x = 3 + col * 16;
          const y = oBaseY - row * 15;
          oIdx += 1;
          rightMarkup += svgOrange(x, y, `class="duo-svg-hit" data-s1-rm="${idx}"`, isPop(idx));
        }
      });
    }
    local.s1JustAdded = false;

    // Combine "putting fruits from zero" with "equal-weight substitution" in concise live feedback
    let statusHtml = '';
    if (!isEmptyPan) {
      if (isBalanced) {
        let msg = '';
        if (cApple === 6 && cOrange === 0) {
          msg = '⚖️ 平衡啦！1 个西瓜 = 6 个苹果！点苹果取下、换橘子放上，试试全换成橘子要几个？';
        } else if (cOrange === 12 && cApple === 0) {
          msg = '⚖️ 平衡啦！1 个西瓜 = 12 个橘子！';
        } else if (cApple === 4 && cOrange === 4) {
          msg = '⚖️ 摆出题目平衡啦（4 苹果 + 4 橘子）！点掉 2 个橘子换 1 个苹果（或反过来），一步步统一成同一种水果试试！';
        } else {
          msg = `⚖️ 平衡啦（${cApple} 苹果 + ${cOrange} 橘子）！点右盘水果取下、换另一种放上，试着全换成同一种水果！`;
        }
        statusHtml = `<span class="duo-stab-tag is-good" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">${msg}</span>`;
      } else if (rightMass > 12) {
        statusHtml = `<span class="duo-stab-tag is-bad" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">右盘超重下沉啦！直接点一下右盘上的水果就能取掉 1 个</span>`;
      } else {
        statusHtml = `<span class="duo-stab-tag is-bad" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">左盘还重一些（右盘已有 ${cApple ? `${cApple} 苹果` : ''}${cApple && cOrange ? ' + ' : ''}${cOrange ? `${cOrange} 橘子` : ''}），继续放入或替换试试！</span>`;
      }
    }

    const nextKey = !inp.apple ? 's1a' : (!inp.orange ? 's1o' : null);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">超市里同类水果质量相等：1 个西瓜 = 4 个苹果 + 4 个橘子，且 1 个苹果 = 2 个橘子。自己选一种水果替换试试，算出 1 个西瓜相当于几个苹果、几个橘子！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-board-card" style="gap:7px;">
          <!-- Top-left pictorial equation legend -->
          <div style="width:100%;display:flex;flex-direction:column;gap:2px;padding-left:2px;">
            <svg viewBox="0 0 218 22" width="206" height="21" aria-label="1个西瓜等于4个苹果加4个橘子">
              ${svgWatermelon(2, 2, 0.52)}
              <text x="30" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2B45">=</text>
              ${svgApple(39, 3, '', false, 0.88)}${svgApple(55, 3, '', false, 0.88)}${svgApple(71, 3, '', false, 0.88)}${svgApple(87, 3, '', false, 0.88)}
              <text x="110" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2B45">+</text>
              ${svgOrange(120, 4, '', false, 0.92)}${svgOrange(135, 4, '', false, 0.92)}${svgOrange(150, 4, '', false, 0.92)}${svgOrange(165, 4, '', false, 0.92)}
            </svg>
            <svg viewBox="0 0 218 20" width="206" height="19" aria-label="1个苹果等于2个橘子">
              ${svgApple(5, 2, '', false, 0.88)}
              <text x="30" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2B45">=</text>
              ${svgOrange(40, 3, '', false, 0.92)}${svgOrange(56, 3, '', false, 0.92)}
            </svg>
          </div>

          <!-- Live Physics Balance Scale (no under-beam triangles; 清空右盘 right below right pan!) -->
          <div class="duo-scale-stage">
            <svg class="duo-svg-board" id="s1-scale-svg" viewBox="0 0 320 152" aria-label="超市水果自由放入与等量替换天平">
              <!-- Base pedestal & fulcrum -->
              <polygon points="142,138 178,138 160,100" fill="#7D8C9E"/>
              <rect x="126" y="136" width="68" height="7" rx="3.5" fill="#5D6E82"/>
              <!-- Live Tilting Beam -->
              <g id="s1-beam" class="duo-beam-group" style="transform-origin:160px 102px;transform:rotate(${prevTilt}deg);">
                <rect x="30" y="98" width="260" height="6" rx="3" fill="#6F8094"/>
                <circle cx="160" cy="101" r="4.5" fill="#FFFDF7" stroke="#4D5E73" stroke-width="2"/>
                <!-- Left Pan (fixed 1 watermelon) -->
                <g transform="translate(34, 50)">
                  ${leftMarkup}
                </g>
                <!-- Right Pan (tap any fruit here to remove 1!) -->
                <g transform="translate(186, 50)">
                  ${rightMarkup}
                </g>
              </g>
              <circle cx="160" cy="116" r="4.2" fill="${isBalanced ? '#2A7D56' : '#C75645'}"/>
            </svg>
            ${items.length > 0 ? `<button class="duo-pan-clear-btn" id="btn-s1-clear" type="button">清空右盘</button>` : ''}
          </div>

          ${statusHtml}

          <!-- Two single-fruit tap buttons -->
          <div class="duo-fruit-shelf">
            <button class="duo-fruit-btn" data-s1-add="apple" type="button">
              <svg viewBox="0 0 22 22" width="28" height="28" aria-hidden="true">${svgApple(3, 2, '', false, 1.08)}</svg>
              <span>点击放入 1 个</span>
            </button>
            <button class="duo-fruit-btn" data-s1-add="orange" type="button">
              <svg viewBox="0 0 22 22" width="28" height="28" aria-hidden="true">${svgOrange(3.5, 3, '', false, 1.12)}</svg>
              <span>点击放入 1 个</span>
            </button>
          </div>
        </div>

        <div class="duo-method-card">
          <div style="display:flex;flex-direction:column;gap:9px;font-size:15px;font-weight:700;color:#1D2E46;">
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个西瓜 =</span>
              ${blankBtnHtml('s1a', inp.apple, { locked, checked, expected: '6', isNext: nextKey === 's1a' })}
              <span>个苹果</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个西瓜 =</span>
              ${blankBtnHtml('s1o', inp.orange, { locked, checked, expected: '12', isNext: nextKey === 's1o' })}
              <span>个橘子</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Smoothly animate beam from prevTilt -> curTilt right after DOM paints!
    if (prevTilt !== curTilt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const beam = mainEl.querySelector('#s1-beam');
          if (beam) beam.style.transform = `rotate(${curTilt}deg)`;
        });
      });
    }

    // Add 1 apple or 1 orange to right pan
    mainEl.querySelectorAll('[data-s1-add]').forEach((b) => {
      b.addEventListener('click', () => {
        if (local.s1RightItems.length >= 18) {
          audio.gentleWrong();
          return;
        }
        const kind = b.dataset.s1Add;
        local.s1RightItems.push(kind);
        local.s1JustAdded = true;
        const nA = local.s1RightItems.filter((k) => k === 'apple').length;
        const nO = local.s1RightItems.filter((k) => k === 'orange').length;
        if (nA * 2 + nO === 12) {
          audio.correct();
          local.s1BalancedOnce = true;
        } else {
          audio.tap();
        }
        render();
      });
    });

    // Click any single fruit on the right pan to remove it!
    mainEl.querySelectorAll('[data-s1-rm]').forEach((g) => {
      g.addEventListener('click', () => {
        const idx = Number(g.dataset.s1Rm);
        if (idx >= 0 && idx < local.s1RightItems.length) {
          local.s1RightItems.splice(idx, 1);
          const nA = local.s1RightItems.filter((k) => k === 'apple').length;
          const nO = local.s1RightItems.filter((k) => k === 'orange').length;
          if (nA * 2 + nO === 12) {
            audio.correct();
            local.s1BalancedOnce = true;
          } else {
            audio.tap();
          }
          render();
        }
      });
    });

    mainEl.querySelector('#btn-s1-clear')?.addEventListener('click', () => {
      audio.tap();
      local.s1RightItems = [];
      render();
    });

    bindKeypadBlank(mainEl, 's1a', () => local.s1Inputs.apple, (v) => { local.s1Inputs.apple = v; }, { locked, maxLen: 3 });
    bindKeypadBlank(mainEl, 's1o', () => local.s1Inputs.orange, (v) => { local.s1Inputs.orange = v; }, { locked, maxLen: 3 });

    const ready = Boolean(inp.apple && inp.orange);
    currentReadyFn = () => Boolean(local.s1Inputs.apple && local.s1Inputs.orange);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = inp.apple === '6' && inp.orange === '12';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 动手试出规律，统一代换秒算成功！',
          msg: '4 个橘子可换 2 个苹果 → 4 + 2 = 6 个苹果；4 个苹果可换 8 个橘子 → 8 + 4 = 12 个橘子！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '用天平亲手摆一摆、换一换再算哦',
          msg: '因为 1 个苹果 = 2 个橘子：先摆 4 苹果 + 4 橘子平衡，再把 4 橘子换成 2 苹果就是 6 个苹果；6 个苹果换成橘子就是 12 个橘子！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 3 (index 2): 自主推理 · 超市牛奶/大米/果汁（观察等量 → 直接点击天平牛奶拿走找规律 → 独立填空 → 归纳规律）
     ======================================================================== */
  function renderStep2WarehouseRemove(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const unfold2Cls = local.s2Unfold2 ? 'is-unfolding' : '';
    const unfoldAnsCls = local.s2UnfoldAns ? 'is-unfolding' : '';

    // Live physics: 1 milk = 1, 1 rice bag = 3
    const leftMass = local.s2LeftCount;
    const rightMass = local.s2RightCount + 3;
    const diff = rightMass - leftMass;
    const curTilt = diff === 0 ? 0 : Math.max(-13, Math.min(13, diff * 4.5));
    const prevTilt = local.s2PrevTilt;
    local.s2PrevTilt = curTilt;
    const isBalanced = diff === 0;
    const goalSolved = local.s2LeftCount === 3 && local.s2RightCount === 0;
    const isStuck = local.s2LeftCount < 3;
    const hasTouched = local.s2LeftCount < 5 || local.s2RightCount < 2;
    const popEnter = local.s2JustMerged;

    // Left pan: 0..5 clickable milk cartons grounded cleanly on left elevated pan (y = 99; carton height = 34)
    const leftMilkCoords = [
      [40, 65],
      [70, 65],
      [100, 65],
      [40, 30],
      [70, 30]
    ];
    let leftMarkup = '';
    for (let i = 0; i < local.s2LeftCount; i += 1) {
      const [mx, my] = leftMilkCoords[i];
      leftMarkup += svgMilkBox(mx, my, `class="duo-svg-hit" data-s2-take="left"`, popEnter);
    }

    // Right pan: 0..2 clickable milk cartons + 1 rice sack grounded cleanly on right elevated pan (y = 99)
    const rightMilkCoords = [
      [198, 65],
      [228, 65]
    ];
    let rightMarkup = '';
    for (let i = 0; i < local.s2RightCount; i += 1) {
      const [mx, my] = rightMilkCoords[i];
      rightMarkup += svgMilkBox(mx, my, `class="duo-svg-hit" data-s2-take="right"`, popEnter);
    }
    rightMarkup += svgRiceBag(260, 39, `class="duo-svg-hit" data-s2-rice="1"`, popEnter);

    // Live status line (matches user's exact phrasing!)
    let statusText = '天平保持平衡';
    let statusColor = '#1E7A4C';
    if (local.s2RiceHint) {
      statusText = '要留住大米哦，直接点击天平上的牛奶就可以拿走';
      statusColor = '#C24130';
    } else if (goalSolved) {
      statusText = '天平保持平衡';
      statusColor = '#1E7A4C';
    } else if (isStuck) {
      statusText = '左边拿走太多牛奶啦，点击下方「重新尝试」再来一次';
      statusColor = '#C24130';
    } else if (leftMass > rightMass) {
      statusText = '左边比较重';
      statusColor = '#4B5565';
    } else if (rightMass > leftMass) {
      statusText = '右边比较重';
      statusColor = '#4B5565';
    }

    // Top two balanced reference scales (天平① & 天平②)
    const refScale1 = renderMiniUArmScaleSVG(
      `${svgMilkBox(24, 28.5, '', false, 0.72)}${svgMilkBox(46, 28.5, '', false, 0.72)}${svgMilkBox(68, 28.5, '', false, 0.72)}${svgMilkBox(24, 3.5, '', false, 0.72)}${svgMilkBox(46, 3.5, '', false, 0.72)}`,
      `${svgJuiceBottle(152, 26.4, 0.95)}${svgJuiceBottle(174, 26.4, 0.95)}${svgJuiceBottle(196, 26.4, 0.95)}`,
      '天平1：5盒牛奶和3瓶果汁保持平衡'
    );
    const refScale2 = renderMiniUArmScaleSVG(
      `${svgMilkBox(14, 28.5, '', false, 0.72)}${svgMilkBox(36, 28.5, '', false, 0.72)}${svgRiceBag(60, 8.6, '', false, 0.74)}`,
      `${svgJuiceBottle(152, 26.4, 0.95)}${svgJuiceBottle(174, 26.4, 0.95)}${svgJuiceBottle(196, 26.4, 0.95)}`,
      '天平2：2盒牛奶和1袋大米与3瓶果汁保持平衡'
    );

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">超市工作人员正在给牛奶和大米称重。观察下面两台平衡的天平，想一想：1 袋大米和几盒牛奶一样重？</h1>

      <div class="duo-stage" style="gap:10px;">
        <!-- Top two balanced scales (U-arm style matching main interactive scale!) -->
        <div class="duo-tree-card" style="padding:10px 8px;">
          <div class="duo-dual-scales">
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              ${refScale1}
              <span style="font-size:11.5px;font-weight:700;color:#5D4C32;">天平①：5 盒牛奶 = 3 瓶果汁</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              ${refScale2}
              <span style="font-size:11.5px;font-weight:700;color:#5D4C32;">天平②：2 盒牛奶 + 1 袋大米 = 3 瓶果汁</span>
            </div>
          </div>
        </div>

        <!-- Stage 1: Observe & Discover Equivalence -->
        <div class="duo-seg-row ${local.s2BalAns !== 'yes' ? 'is-next-row' : ''}" style="flex-direction:column;align-items:stretch;gap:8px;">
          <span style="font-size:13.5px;font-weight:700;color:#1D2E46;">第 1 步：两台天平左边的商品如果放在同一台天平上，天平会平衡吗？</span>
          <div class="duo-trial-btns cols-2">
            <button class="duo-seg-btn ${local.s2BalAns === 'yes' ? 'correct' : ''}" data-s2b="yes" type="button" style="white-space:nowrap;" ${local.s2BalAns === 'yes' ? 'disabled' : ''}>会平衡</button>
            <button class="duo-seg-btn ${local.s2BalAns === 'no' ? 'wrong' : ''}" data-s2b="no" type="button" style="white-space:nowrap;" ${local.s2BalAns === 'yes' ? 'disabled' : ''}>不会平衡</button>
          </div>
        </div>

        ${local.s2BalAns === 'yes' ? `
          <div id="s2-stage2" class="duo-accordion-reveal ${unfold2Cls}">
            <div class="duo-accordion-inner" style="display:flex;flex-direction:column;gap:10px;">
              <!-- Stage 2: Exact U-arm Two-Pan Scale — Direct Click on Milk Cartons (NO extra left/right buttons!) -->
              <div class="duo-board-card ${!local.s2UnlockedAns && !hasTouched ? 'is-next-row' : ''}" style="gap:6px;">
                <div style="width:100%;font-size:14px;font-weight:800;color:#1D2E46;line-height:1.4;">怎样让右边只剩下大米，同时让天平保持平衡？</div>
                ${!hasTouched ? `<div style="width:100%;font-size:12px;font-weight:700;color:#1E5D9B;">提示：直接点击天平上的牛奶图片，就可以把它拿走</div>` : ''}

                <svg class="duo-svg-board" id="s2-scale-svg" viewBox="0 -14 340 182" style="max-width:360px;" aria-label="牛奶和大米双盘动态天平">
                  <!-- Fixed Fulcrum Triangle & Base -->
                  <polygon points="145,154 195,154 170,112" fill="#7D8C9E"/>
                  <rect x="132" y="152" width="76" height="8" rx="4" fill="#5D6E82"/>
                  <!-- Live Tilting U-Arm Beam + Two Elevated Pans -->
                  <g id="s2-beam" class="duo-beam-group" style="transform-origin:170px 116px;transform:rotate(${prevTilt}deg);">
                    <path d="M88,104 L88,116 L252,116 L252,104" fill="none" stroke="#8595A8" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <rect x="18" y="99" width="136" height="8.5" rx="4.25" fill="#7B8B9E"/>
                    <rect x="186" y="99" width="136" height="8.5" rx="4.25" fill="#7B8B9E"/>
                    <circle cx="170" cy="116" r="7" fill="#FFFDF8" stroke="#5D6E82" stroke-width="3.2"/>
                    ${leftMarkup}
                    ${rightMarkup}
                  </g>
                </svg>

                <div style="font-size:14px;font-weight:800;color:${statusColor};text-align:center;">${statusText}</div>

                ${goalSolved ? `
                  <div style="width:100%;padding:10px 12px;border-radius:11px;background:#EDF7F1;border:1px solid #B7E0C9;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;border:1.8px solid #1E7A4C;color:#1E7A4C;font-size:12px;font-weight:800;">✓</span>
                    <span style="font-size:14px;font-weight:800;color:#1A2B45;">成功啦！看看左边还剩下几盒牛奶？</span>
                  </div>
                ` : ''}

                ${hasTouched ? `
                  <button class="duo-board-reset ${isStuck ? 'is-pulse-inline' : ''}" id="btn-s2-reset" type="button" style="margin-top:2px;">↺ 重新尝试</button>
                ` : ''}
              </div>

              ${local.s2UnlockedAns ? `
                <!-- Stage 3: Independent Answer Input -->
                <div id="s2-stage3" class="duo-accordion-reveal ${unfoldAnsCls}">
                  <div class="duo-accordion-inner">
                    <div class="duo-method-card">
                      <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;font-weight:700;color:#1D2E46;">
                        <span>1 袋大米和</span>
                        ${blankBtnHtml('s2i', local.s2Input, { locked, checked, expected: '3', isNext: !local.s2Input })}
                        <span>盒牛奶一样重。</span>
                      </div>
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    const justUnfold2 = local.s2Unfold2;
    const justUnfoldAns = local.s2UnfoldAns;
    local.s2Unfold2 = false;
    local.s2JustMerged = false;
    local.s2UnfoldAns = false;

    if (prevTilt !== curTilt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const beam = mainEl.querySelector('#s2-beam');
          if (beam) beam.style.transform = `rotate(${curTilt}deg)`;
        });
      });
    }

    if (justUnfold2) {
      setTimeout(() => {
        mainEl.querySelector('#s2-stage2')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 220);
    } else if (justUnfoldAns) {
      setTimeout(() => {
        mainEl.querySelector('#s2-stage3')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 220);
    }

    mainEl.querySelectorAll('[data-s2b]').forEach((b) => {
      b.addEventListener('click', () => {
        if (local.s2BalAns === 'yes') return;
        const val = b.dataset.s2b;
        local.s2BalAns = val;
        if (val === 'yes') {
          audio.correct();
          local.s2Unfold2 = true;
          local.s2JustMerged = true;
          local.feedback = null;
        } else {
          audio.gentleWrong();
          recordStepResult(2, false);
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '看看上面两台天平的右边哦',
            msg: '两台天平的右边都是「3 瓶果汁」，说明两台天平左边的商品一样重，放到同一台天平上一定会平衡！'
          };
        }
        render();
      });
    });

    // Direct tap on ANY milk carton on left or right pan to take 1 away!
    mainEl.querySelectorAll('[data-s2-take]').forEach((g) => {
      g.addEventListener('click', () => {
        const side = g.dataset.s2Take;
        local.s2RiceHint = false;
        if (side === 'left' && local.s2LeftCount > 0) {
          local.s2LeftCount -= 1;
        } else if (side === 'right' && local.s2RightCount > 0) {
          local.s2RightCount -= 1;
        } else {
          return;
        }
        const nowBal = local.s2LeftCount === local.s2RightCount + 3;
        const nowGoal = local.s2LeftCount === 3 && local.s2RightCount === 0;
        if (nowGoal) {
          audio.correct();
          if (!local.s2UnlockedAns) local.s2UnfoldAns = true;
          local.s2UnlockedAns = true;
        } else if (nowBal) {
          audio.correct();
        } else {
          audio.tap();
        }
        render();
      });
    });

    mainEl.querySelector('[data-s2-rice]')?.addEventListener('click', () => {
      audio.gentleWrong();
      local.s2RiceHint = true;
      render();
    });

    mainEl.querySelector('#btn-s2-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s2LeftCount = 5;
      local.s2RightCount = 2;
      local.s2RiceHint = false;
      render();
    });

    bindKeypadBlank(mainEl, 's2i', () => local.s2Input, (v) => { local.s2Input = v; }, { locked, maxLen: 2 });

    const ready = local.s2BalAns === 'yes' && local.s2UnlockedAns && Boolean(local.s2Input);
    currentReadyFn = () => local.s2BalAns === 'yes' && local.s2UnlockedAns && Boolean(local.s2Input);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = local.s2Input === '3';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 推理太棒了！1 袋大米和 3 盒牛奶一样重！',
          msg: '你发现了重要规律：平衡的天平，两边同时拿走同样重的物品（各拿走 2 盒牛奶），天平仍然保持平衡！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再数一数天平左边剩下的牛奶哦',
          msg: '两边各拿走 2 盒牛奶后天平依然平衡：右边只剩 1 袋大米，左边剩下 5 − 2 = 3 盒牛奶！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 4 (index 3): 应用计算（低辅助）· 已知单重算总重（教材 p.27 奇思算克数）
     ======================================================================== */
  function renderStep3WeightCalc(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s3Inputs;
    const nextKey = !inp.apple ? 's3a' : (!inp.melon ? 's3m' : null);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">超市里同类水果质量相等：已知 1 个苹果 = 2 个橘子，1 个西瓜 = 6 个苹果。如果 1 个橘子重 100 克，那么 1 个苹果重多少克？1 个西瓜重多少克？</h1>

      <div class="duo-stage" style="gap:12px;">
        <!-- Low-scaffold translucent dashed relationship strip -->
        <div class="duo-tree-card" style="padding:10px 12px;gap:6px;text-align:center;">
          <div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;font-size:13.5px;font-weight:800;color:#2C3E57;">
            <span>1 个橘子 = 100 克</span>
            <span style="color:#B88735;">→</span>
            <span>1 个苹果 = 2 个橘子</span>
            <span style="color:#B88735;">→</span>
            <span>1 个西瓜 = 6 个苹果</span>
          </div>
        </div>

        <div class="duo-method-card ${!locked && (!inp.apple || !inp.melon) ? 'is-next-row' : ''}">
          <div style="display:flex;flex-direction:column;gap:11px;font-size:15.5px;font-weight:700;color:#1D2E46;">
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个苹果重</span>
              ${blankBtnHtml('s3a', inp.apple, { locked, checked, expected: '200', isNext: nextKey === 's3a', minW: 64 })}
              <span>克</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个西瓜重</span>
              ${blankBtnHtml('s3m', inp.melon, { locked, checked, expected: '1200', isNext: nextKey === 's3m', minW: 72 })}
              <span>克</span>
            </div>
          </div>
        </div>
      </div>
    `;

    bindKeypadBlank(mainEl, 's3a', () => local.s3Inputs.apple, (v) => { local.s3Inputs.apple = v; }, { locked, maxLen: 4 });
    bindKeypadBlank(mainEl, 's3m', () => local.s3Inputs.melon, (v) => { local.s3Inputs.melon = v; }, { locked, maxLen: 5 });

    const ready = Boolean(inp.apple && inp.melon);
    currentReadyFn = () => Boolean(local.s3Inputs.apple && local.s3Inputs.melon);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = inp.apple === '200' && inp.melon === '1200';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 一气呵成！逐级代换算得又快又准！',
          msg: '1 个苹果 = 100 × 2 = 200 克；1 个西瓜 = 200 × 6 = 1200 克！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '顺着箭头一步步乘哦',
          msg: '1 个苹果 = 2 个橘子 = 100 × 2 = 200 克；再算 1 个西瓜 = 6 个苹果 = 200 × 6 = 1200 克！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): ② 理知识 · 「数量相同 vs 质量相等」对比微实验 + 严谨心法总结
     ======================================================================== */
  function renderStep4Summary(mainEl, footerEl) {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    if (!locked && !checked && (local.s4FocusSlot < 0 || slots[local.s4FocusSlot])) {
      const nextEmpty = slots.findIndex((s) => !s);
      local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
    }

    // Micro-experiment scale: 1 big = 2 small. Initial: Left = 1 big + 2 small (4u), Right = 2 big (4u).
    const m = local.s4ExpMode;
    let leftExp = '';
    let rightExp = '';
    let tiltDeg = 0;
    let expTag = '<span class="duo-stab-tag is-idle">初始平衡（左右各相当于 4 个小包裹）</span>';

    if (m === 'init') {
      leftExp = `${svgBigBox(10, 24)}${svgSmallBox(44, 33)}${svgSmallBox(66, 33)}`;
      rightExp = `${svgBigBox(16, 24)}${svgBigBox(50, 24)}`;
      tiltDeg = 0;
    } else if (m === 'sameCount') {
      // Both sides remove 1 item (Left removes 1 small -> 3u left; Right removes 1 big -> 2u left) -> LEFT DROPS!
      leftExp = `${svgBigBox(18, 24)}${svgSmallBox(52, 33)}`;
      rightExp = `${svgBigBox(32, 24)}`;
      tiltDeg = -10.5;
      expTag = '<span class="duo-stab-tag is-bad">失衡！数量相同，但拿走的质量不同！</span>';
    } else {
      // Both sides remove equal mass (Left removes 2 small -> 2u; Right removes 1 big -> 2u) -> BALANCED!
      leftExp = `${svgBigBox(32, 24)}`;
      rightExp = `${svgBigBox(32, 24)}`;
      tiltDeg = 0;
      expTag = '<span class="duo-stab-tag is-good">平衡！两边拿走的质量相等！</span>';
    }

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && !locked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = chipText(val) === SUMMARY_ANS_TEXT[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">先做个小实验辨一辨「拿走数量相同」和「拿走质量相等」有什么区别，再补全天平平衡的三条心法！</h1>

      <div class="duo-stage" style="gap:12px;">
        <!-- 10-second Concept Contrast Micro-Experiment -->
        <div class="duo-board-card ${!local.s4TriedExp ? 'is-next-row' : ''}" style="gap:7px;">
          <div class="duo-board-head">
            <span class="duo-geo-label">已知：<strong>1 个大包裹 = 2 个小包裹</strong></span>
            ${m !== 'init' ? '<button class="duo-board-reset" data-exp="init" type="button">还原</button>' : ''}
          </div>
          ${renderBalanceSVG({ leftMarkup: leftExp, rightMarkup: rightExp, tiltDeg, label: '数量相同与质量相等对比实验' })}
          ${expTag}
          <div class="duo-trial-btns cols-2">
            <button class="duo-seg-btn ${m === 'sameCount' ? 'selected' : ''}" data-exp="sameCount" type="button" style="font-size:12px;white-space:nowrap;">各拿走 1 个（数量相同）</button>
            <button class="duo-seg-btn ${m === 'sameMass' ? 'selected' : ''}" data-exp="sameMass" type="button" style="font-size:12px;white-space:nowrap;">左拿 2 小·右拿 1 大（等重）</button>
          </div>
        </div>

        <!-- Rigorous 3-Rule Summary Card -->
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>天平平衡，说明左右两边的${renderSlot(0)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>质量相等的物体，可以互相${renderSlot(1)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>平衡的天平两边同时增加或拿走${renderSlot(2)}的物体，天平仍然保持${renderSlot(3)}。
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

    mainEl.querySelectorAll('[data-exp]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s4ExpMode = b.dataset.exp;
        if (local.s4ExpMode !== 'init') local.s4TriedExp = true;
        render();
      });
    });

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
        if (targetIdx < 0 || slots[targetIdx]) targetIdx = slots.findIndex((s) => !s);
        if (targetIdx >= 0) {
          slots[targetIdx] = cid;
          const nextEmpty = slots.findIndex((s) => !s);
          local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    currentReadyFn = () => slots.every(Boolean);
    const doCheck = () => {
      if (!allFilled) return;
      const ok = slots.every((cid, idx) => chipText(cid) === SUMMARY_ANS_TEXT[idx]);
      recordStepResult(4, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 严谨的数学心法记牢啦！',
          msg: '记住最关键的区别：不是“数量相同”，而是「质量相等」！接下来独立闯关做练习！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '有词块放错位置啦，点击红框可以撤回重填',
          msg: '顺序是：质量相等 → 替换 → 质量相等 → 平衡。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 基础练习（低辅助）· 快递站两级等量换算
     ======================================================================== */
  function renderStep5ExpressPractice(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">快递站里同类纸箱质量相等：已知 3 盒小件 = 1 箱中件，2 箱中件 = 1 个大木箱。那么 2 个大木箱和多少盒小件一样重？</h1>

      <div class="duo-stage" style="gap:12px;">
        <div class="duo-tree-card" style="padding:10px 12px;gap:6px;">
          <div style="display:flex;flex-direction:column;gap:5px;font-size:13.5px;font-weight:800;color:#2C3E57;text-align:center;">
            <div>3 盒小件 = 1 箱中件　｜　2 箱中件 = 1 个大木箱</div>
            <div style="color:#8C5E14;">问：2 个大木箱 = ？盒小件</div>
          </div>
        </div>

        <div class="duo-method-card ${!locked && !local.s5Input ? 'is-next-row' : ''}">
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:15.5px;font-weight:700;color:#1D2E46;">
            <span>2 个大木箱 =</span>
            ${blankBtnHtml('s5i', local.s5Input, { locked, checked, expected: '12', isNext: !local.s5Input, minW: 60 })}
            <span>盒小件</span>
          </div>
        </div>
      </div>
    `;

    bindKeypadBlank(mainEl, 's5i', () => local.s5Input, (v) => { local.s5Input = v; }, { locked, maxLen: 3 });

    const ready = Boolean(local.s5Input);
    currentReadyFn = () => Boolean(local.s5Input);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = local.s5Input === '12';
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 心算满分！就是 12 盒小件！',
          msg: '1 个大木箱 = 2 箱中件 = 2 × 3 = 6 盒小件，所以 2 个大木箱 = 6 × 2 = 12 盒小件！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '别忘了题目问的是「2 个」大木箱哦！',
          msg: '先算 1 个大木箱：2 × 3 = 6 盒小件；再算 2 个大木箱：6 × 2 = 12 盒小件！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 7 (index 6): 第三步 · ★★☆ 综合应用（按需提示）· 超市礼盒称重（辅材 p.26 练 1）
     ======================================================================== */
  function renderStep6GiftBox(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s6Inputs;
    const nextKey = !inp.milk ? 's6m' : (!inp.cookie ? 's6c' : null);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">超市里同类商品质量相等：天平① 2 罐奶粉 = 6 袋饼干；天平② 1 个礼盒 = 2 罐奶粉 + 3 袋饼干。1 个礼盒相当于几罐奶粉？几袋饼干？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-tree-card" style="padding:10px 12px;gap:7px;">
          <div style="display:flex;flex-direction:column;gap:5px;font-size:13.5px;font-weight:800;color:#2C3E57;text-align:center;">
            <div>天平①：2 罐奶粉 = 6 袋饼干</div>
            <div>天平②：1 个礼盒 = 2 罐奶粉 + 3 袋饼干</div>
          </div>
          <div style="display:flex;justify-content:center;margin-top:2px;">
            <button class="duo-hint-btn" id="btn-s6-hint" type="button">
              ${local.s6ShowHint ? '▲ 收起思路提示' : '💡 需要思路提示？点我查看'}
            </button>
          </div>
          ${local.s6ShowHint ? `
            <div style="padding:7px 10px;border-radius:9px;background:rgba(255,252,244,0.86);border:1px dashed #D3BC8D;font-size:12.5px;font-weight:700;color:#7B5314;line-height:1.5;">
              思路：由天平①可知 2 罐奶粉 = 6 袋饼干，除以 2 得 <strong>1 罐奶粉 = 3 袋饼干</strong>！把天平②里的 3 袋饼干换成 1 罐奶粉，或把 2 罐奶粉换成 6 袋饼干即可。
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card ${!locked && (!inp.milk || !inp.cookie) ? 'is-next-row' : ''}">
          <div style="display:flex;flex-direction:column;gap:10px;font-size:15.5px;font-weight:700;color:#1D2E46;">
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个礼盒 =</span>
              ${blankBtnHtml('s6m', inp.milk, { locked, checked, expected: '3', isNext: nextKey === 's6m' })}
              <span>罐奶粉</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个礼盒 =</span>
              ${blankBtnHtml('s6c', inp.cookie, { locked, checked, expected: '9', isNext: nextKey === 's6c' })}
              <span>袋饼干</span>
            </div>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelector('#btn-s6-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s6ShowHint = !local.s6ShowHint;
      render();
    });

    bindKeypadBlank(mainEl, 's6m', () => local.s6Inputs.milk, (v) => { local.s6Inputs.milk = v; }, { locked, maxLen: 3 });
    bindKeypadBlank(mainEl, 's6c', () => local.s6Inputs.cookie, (v) => { local.s6Inputs.cookie = v; }, { locked, maxLen: 3 });

    const ready = Boolean(inp.milk && inp.cookie);
    currentReadyFn = () => Boolean(local.s6Inputs.milk && local.s6Inputs.cookie);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = inp.milk === '3' && inp.cookie === '9';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 完美代换！3 罐奶粉、9 袋饼干！',
          msg: '1 罐奶粉 = 3 袋饼干 → 2 罐 + 1 罐 = 3 罐奶粉；6 袋 + 3 袋 = 9 袋饼干！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '可以点开上面的「思路提示」再算一遍哦',
          msg: '先由 2 罐奶粉 = 6 袋饼干算出 1 罐 = 3 袋，再统一替换到天平②里！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 8 (index 7): 第三步 · ★★★ 思维挑战（按需连续图形代换提示 · 辅材 p.26 第 3 题）
     ======================================================================== */
  function renderStep7MysteryNumbers(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s7Inputs;
    const nextKey = !inp.tri ? 's7t' : (!inp.sq ? 's7s' : (!inp.cir ? 's7c' : null));
    const hl = local.s7HintLevel;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">△、□、○ 分别表示 3 个神秘数（均不为 0）。根据下面的等量关系，用连续图形代换算出它们各自是多少！</h1>

      <div class="duo-stage" style="gap:10px;">
        <!-- Clean Colored-Shape Equations Card -->
        <div class="duo-tree-card" style="padding:10px 10px;gap:5px;">
          <div class="duo-eq-line">
            ${shapeBadge('tri')} + ${shapeBadge('tri')} = ${shapeBadge('sq')} + ${shapeBadge('sq')} + ${shapeBadge('sq')}
          </div>
          <div class="duo-eq-line">
            ${shapeBadge('sq')} + ${shapeBadge('sq')} + ${shapeBadge('sq')} = ${shapeBadge('cir')} + ${shapeBadge('cir')} + ${shapeBadge('cir')} + ${shapeBadge('cir')}
          </div>
          <div class="duo-eq-line">
            ${shapeBadge('tri')} + ${shapeBadge('sq')} + ${shapeBadge('cir')} + ${shapeBadge('cir')} = 400
          </div>

          <!-- Progressive On-Demand 3-Step Visual Substitution Hints (Zero fractions, zero algebra!) -->
          <div style="display:flex;justify-content:center;gap:8px;margin-top:4px;">
            <button class="duo-hint-btn" id="btn-s7-hint" type="button">
              ${hl < 3 ? `💡 看第 ${hl + 1} 步图形代换提示 (${hl}/3)` : '▲ 收起全部提示'}
            </button>
          </div>

          ${hl >= 1 ? `
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;padding:9px 10px;border-radius:10px;background:rgba(255,252,244,0.92);border:1px dashed #D3BC8D;">
              <div style="font-size:12.5px;font-weight:700;color:#273A55;text-align:center;">
                <span style="color:#8D5B14;">第 1 步（发现等量）：</span>因为 2 个${shapeBadge('tri', 15)} = 4 个${shapeBadge('cir', 15)}，所以 ${shapeBadge('cir', 16)} + ${shapeBadge('cir', 16)} = ${shapeBadge('tri', 16)}
              </div>
              ${hl >= 2 ? `
                <div style="font-size:12.5px;font-weight:700;color:#273A55;text-align:center;border-top:1px dashed #E5D6B8;padding-top:6px;">
                  <span style="color:#8D5B14;">第 2 步（把 2 个圆换成三角）：</span>${shapeBadge('tri', 16)} + ${shapeBadge('sq', 16)} + ${shapeBadge('tri', 16)} = 400
                </div>
              ` : ''}
              ${hl >= 3 ? `
                <div style="font-size:12.5px;font-weight:700;color:#1C6442;text-align:center;border-top:1px dashed #E5D6B8;padding-top:6px;">
                  <span style="color:#8D5B14;">第 3 步（把 2 个三角换成 3 个正方形）：</span>${shapeBadge('sq', 16)} + ${shapeBadge('sq', 16)} + ${shapeBadge('sq', 16)} + ${shapeBadge('sq', 16)} = 400 → <strong>${shapeBadge('sq', 16)} = 100</strong>！
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        <!-- 3 Sequential Keypad Blanks -->
        <div class="duo-method-card ${!locked && (!inp.tri || !inp.sq || !inp.cir) ? 'is-next-row' : ''}">
          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;align-items:center;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
              <span>${shapeBadge('tri', 22)}</span>
              ${blankBtnHtml('s7t', inp.tri, { locked, checked, expected: '150', isNext: nextKey === 's7t', minW: 66 })}
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
              <span>${shapeBadge('sq', 22)}</span>
              ${blankBtnHtml('s7s', inp.sq, { locked, checked, expected: '100', isNext: nextKey === 's7s', minW: 66 })}
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
              <span>${shapeBadge('cir', 22)}</span>
              ${blankBtnHtml('s7c', inp.cir, { locked, checked, expected: '75', isNext: nextKey === 's7c', minW: 66 })}
            </div>
          </div>
        </div>
      </div>
    `;

    mainEl.querySelector('#btn-s7-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s7HintLevel = local.s7HintLevel < 3 ? local.s7HintLevel + 1 : 0;
      render();
    });

    bindKeypadBlank(mainEl, 's7t', () => local.s7Inputs.tri, (v) => { local.s7Inputs.tri = v; }, { locked, maxLen: 4 });
    bindKeypadBlank(mainEl, 's7s', () => local.s7Inputs.sq, (v) => { local.s7Inputs.sq = v; }, { locked, maxLen: 4 });
    bindKeypadBlank(mainEl, 's7c', () => local.s7Inputs.cir, (v) => { local.s7Inputs.cir = v; }, { locked, maxLen: 4 });

    const ready = Boolean(inp.tri && inp.sq && inp.cir);
    currentReadyFn = () => Boolean(local.s7Inputs.tri && local.s7Inputs.sq && local.s7Inputs.cir);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = inp.tri === '150' && inp.sq === '100' && inp.cir === '75';
      recordStepResult(7, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.s7HintLevel = 3;
        local.feedback = {
          ok: true,
          head: '✦ 赫尔墨斯惊叹！连续图形代换全破！',
          msg: '两次巧妙代换把式子变成 4 个 □ = 400 → □ = 100；再算 3 个 □ = 300，所以 △ = 300 ÷ 2 = 150，○ = 300 ÷ 4 = 75！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '可以点上面的「图形代换提示」一步步看图形变身哦',
          msg: '先算出 4 个 □ = 400 → □ = 100，再由 2 个 △ = 3 个 □ = 300 算出 △ = 150，4 个 ○ = 300 算出 ○ = 75！'
        };
      }
      render();
    };

    renderFooter(footerEl, {
      ready,
      onCheck: doCheck,
      skipLabel: '跳过思维挑战，直接结算',
      onSkip: goNextStep
    });
  }

  /* ========================================================================
     VICTORY SCREEN — Sculpted Hermes Balance Scale Medallion + Confetti + Clean Harp
     ======================================================================== */
  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('scale', 'u3l1')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第三单元第 01 课通关 · 《天平中的代换》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《天平中的代换》学例题 · 理知识 · 做练习 8 关全通！</p>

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

  function render() {
    currentReadyFn = null;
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
              <div class="duo-topbar-lesson">第1课 · 天平中的代换</div>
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
      case 0: renderStep0ObserveSwap(mainEl, footerEl); break;
      case 1: renderStep1FruitSwap(mainEl, footerEl); break;
      case 2: renderStep2WarehouseRemove(mainEl, footerEl); break;
      case 3: renderStep3WeightCalc(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5ExpressPractice(mainEl, footerEl); break;
      case 6: renderStep6GiftBox(mainEl, footerEl); break;
      case 7: renderStep7MysteryNumbers(mainEl, footerEl); break;
    }
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  render();
}
