// 第三单元《等量代换》（赫尔墨斯迷宫）· 第 1 课《天平中的代换》
// 三步预习架构：① 学例题（快递逐步等量替换 · 超市水果自主替换 · 仓库同去同留推理 · 单重计算）→ ② 理知识（数量相同 vs 质量相等微实验 + 严谨心法）→ ③ 做练习（低辅助 → 按需提示 → 连续图形代换挑战）
// 核心理念：交互的目的不是让孩子更轻松地得到答案，而是让原本看不见的数学思维过程变得可见。

import { audio } from '../audio.js?v=105';
import { createLessonSession } from '../lesson-session.js?v=105';
import { keypad } from '../keypad.js?v=105';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=105';

const TOTAL_STEPS = 8;

const HL_SWAP = '<span class="kp-text-gold">等量替换</span>';
const HL_MIX = '<span class="kp-text-gold">统一成同一种</span>';
const HL_SAME = '<span class="kp-text-gold">质量相等</span>';
const HL_CALC = '<span class="kp-text-gold">推算总质量</span>';
const HL_RULE = '<span class="kp-text-gold">天平平衡心法</span>';
const HL_GRAPH = '<span class="kp-text-gold">连续图形代换</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：观察${HL_SWAP} · 为何天平仍平衡？`,
  `★ 知识点 1：把混合水果${HL_MIX}计算`,
  `★ 知识点 2：两边同时拿走${HL_SAME}的物品`,
  `★ 知识点 2：已知单重，逐级${HL_CALC}`,
  `★ 理知识：微实验与${HL_RULE}`,
  `★ 做练习 · ★☆☆ 书店图书两级等量换算`,
  `★ 做练习 · ★★☆ 超市礼盒称重`,
  `★ 做练习 · ★★★ 神秘数的${HL_GRAPH}`
];

// Step 4 rigorous summary chips (both 'eq1' and 'eq2' display '相等' and are interchangeable!)
const SUMMARY_CHIPS = [
  { id: 'bal', text: '平衡' },
  { id: 'eq1', text: '相等' },
  { id: 'swap', text: '替换' },
  { id: 'eq2', text: '相等' }
];
const SUMMARY_ANS_TEXT = ['相等', '替换', '相等', '平衡'];

// Realistic 3/4-perspective 3D Hexagonal Dumbbell SVG (2 kg blue vs 1 kg pink; inner <g> pop-safe)
// Proper painter's order: 1) back bell w/ 3D depth -> 2) shaded cylindrical handle -> 3) front bell w/ 3D prism & weight text
function svgDumbbell(x, y, kg, attrs = '', pop = false) {
  if (kg === 2) {
    return `
      <g transform="translate(${x},${y})" ${attrs}>
        <g${pop ? ' class="duo-pan-pop"' : ''}>
          <rect x="-2" y="-2" width="52" height="30" fill="transparent"/>
          <!-- Contact shadow on pan -->
          <ellipse cx="24" cy="25.5" rx="22" ry="2.6" fill="rgba(22,38,60,0.13)"/>
          <!-- 1) Back Bell (right side, slightly higher by 3px for natural 3/4 elevation) -->
          <polygon points="34,3 43,3 47.5,11.5 43,20.5 34,20.5 30,11.5" fill="#2E6396" stroke="#224C75" stroke-width="1.15" stroke-linejoin="round"/>
          <polygon points="31,4 39.5,4 43.5,12 39.5,20.5 31,20.5 27,12" fill="#4E8EC8" stroke="#275684" stroke-width="1.15" stroke-linejoin="round"/>
          <polygon points="31,4 39.5,4 43,3 34,3" fill="#82BCEB"/>
          <!-- 2) Cylindrical Handle (gentle 10° perspective into center of back bell, occluded by front bell!) -->
          <line x1="17" y1="15.5" x2="35" y2="12.5" stroke="#25527C" stroke-width="7.8" stroke-linecap="round"/>
          <line x1="17" y1="15" x2="35" y2="12" stroke="#4F8EC7" stroke-width="5.6" stroke-linecap="round"/>
          <line x1="18" y1="13.7" x2="34.5" y2="10.8" stroke="#99CCF4" stroke-width="1.8" stroke-linecap="round" opacity="0.88"/>
          <!-- 3) Front Bell (left side, 3D side extrusion prism + flat hex front face) -->
          <polygon points="8,6 19,6 24.5,3.8 13.5,3.8" fill="#86C0EE" stroke="#2A5B8A" stroke-width="0.9" stroke-linejoin="round"/>
          <polygon points="19,6 24.5,3.8 29,13.5 24,16" fill="#5292CC" stroke="#265480" stroke-width="0.9" stroke-linejoin="round"/>
          <polygon points="24,16 29,13.5 24.5,23.2 19,26" fill="#2B5E8E" stroke="#224B72" stroke-width="0.9" stroke-linejoin="round"/>
          <polygon points="8,6 19,6 24,16 19,26 8,26 3,16" fill="#4687C2" stroke="#224E78" stroke-width="1.25" stroke-linejoin="round"/>
          <polygon points="8.8,7.4 18.2,7.4 22.3,15.8 18.2,24.6 8.8,24.6 4.7,15.8" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>
          <text x="13.5" y="19" text-anchor="middle" font-size="8.2" font-weight="800" fill="#FFFFFF" pointer-events="none">2 kg</text>
        </g>
      </g>
    `;
  }
  return `
    <g transform="translate(${x},${y})" ${attrs}>
      <g${pop ? ' class="duo-pan-pop"' : ''}>
        <rect x="-2" y="-2" width="42" height="26" fill="transparent"/>
        <!-- Contact shadow on pan -->
        <ellipse cx="19" cy="21.6" rx="17" ry="2.2" fill="rgba(22,38,60,0.12)"/>
        <!-- 1) Back Bell (right side, gentle 3px elevation) -->
        <polygon points="27,2.5 34.5,2.5 38,9.8 34.5,17.2 27,17.2 23.8,9.8" fill="#B25965" stroke="#8F434D" stroke-width="1.05" stroke-linejoin="round"/>
        <polygon points="24.5,3.3 31.5,3.3 34.8,10.2 31.5,17.2 24.5,17.2 21.3,10.2" fill="#E3939D" stroke="#A14D58" stroke-width="1.05" stroke-linejoin="round"/>
        <polygon points="24.5,3.3 31.5,3.3 34.5,2.5 27,2.5" fill="#F6C4CA"/>
        <!-- 2) Cylindrical Handle -->
        <line x1="13" y1="13.2" x2="27.8" y2="10.6" stroke="#A64E5A" stroke-width="6.2" stroke-linecap="round"/>
        <line x1="13" y1="12.8" x2="27.8" y2="10.2" stroke="#E08B96" stroke-width="4.4" stroke-linecap="round"/>
        <line x1="14" y1="11.8" x2="27.2" y2="9.3" stroke="#FAD2D7" stroke-width="1.5" stroke-linecap="round" opacity="0.9"/>
        <!-- 3) Front Bell (left side, 3D side prism + flat hex front face) -->
        <polygon points="6,5 15.2,5 19.6,3.2 10.4,3.2" fill="#F7C7CD" stroke="#A8525D" stroke-width="0.85" stroke-linejoin="round"/>
        <polygon points="15.2,5 19.6,3.2 23.2,11.2 19.2,13.5" fill="#E28F99" stroke="#9F4C57" stroke-width="0.85" stroke-linejoin="round"/>
        <polygon points="19.2,13.5 23.2,11.2 19.6,19.4 15.2,22" fill="#B65B67" stroke="#8F434D" stroke-width="0.85" stroke-linejoin="round"/>
        <polygon points="6,5 15.2,5 19.2,13.5 15.2,22 6,22 2,13.5" fill="#DC838E" stroke="#964651" stroke-width="1.15" stroke-linejoin="round"/>
        <polygon points="6.7,6.2 14.5,6.2 17.8,13.4 14.5,20.8 6.7,20.8 3.4,13.4" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="0.75"/>
        <text x="10.6" y="16.2" text-anchor="middle" font-size="7.2" font-weight="800" fill="#FFFFFF" pointer-events="none">1 kg</text>
      </g>
    </g>
  `;
}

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

    // Step 0: Click-to-place express box sandbox + immediate 2-blank answer card (left = 1 crate [mass 6])
    s0RightItems: [], // array of 'big' | 'small'
    s0JustAdded: false,
    s0PrevTilt: -13,
    s0FocusBlank: 's0s', // dynamically anchors to 's0s' or 's0b' based on which parcel child taps!
    s0Inputs: { big: '', small: '' },

    // Step 1: Supermarket single-fruit live physics scale (tap apple/orange to add 1, tap fruit on right pan to remove 1!)
    s1RightItems: [], // array of 'apple' | 'orange'
    s1JustAdded: false,
    s1PrevTilt: -13,
    s1BalancedOnce: false,
    s1FocusBlank: 's1a', // dynamically anchors to 's1a' or 's1o' based on which fruit child taps!
    s1Inputs: { apple: '', orange: '' },

    // Step 2: Supermarket milk & rice U-arm balance scale (5 milk vs 2 milk + 1 rice; buttons + direct tap on milk!)
    s2LeftCount: 5, // 0..5 milk cartons on left pan
    s2RightCount: 2, // 0..2 milk cartons on right pan (plus fixed 1 rice bag = 3)
    s2PrevTilt: 0,
    s2RiceHint: false,
    s2UnlockedAns: false,
    s2UnfoldAns: false,
    s2Input: '',

    // Step 3: Baking flour weight calculation (1 spoon = 20g, 6 spoons = 1 cup, 2 cups = 1 cake -> 120g, 240g)
    s3Inputs: { cup: '', cake: '' },

    // Step 4: 理知识 — Hands-on dumbbell balance experiment (L: 2kg+1kg+1kg, R: 2kg+2kg) + 「我的发现」
    s4RemovedIds: [], // stack of removed dumbbell IDs ('L0','L1','L2','R0','R1') for Undo & Reset
    s4RestoredId: null,
    s4PrevTilt: 0,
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
    session.leave();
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
    session.markStepResult(stepIdx, ok);
  }

  function finishLessonVictory() {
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

  function goNextStep() {
    session.advanceNext();
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1State = s >= 4 ? 'is-done' : 'is-active';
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
     STEP 1 (index 0): 动手拖动/点击称重（左盘 1 货箱，下方 小/大包裹 2 选 + 实时 2 空输入卡，零卡死！）
     ======================================================================== */
  function renderStep0ObserveSwap(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const items = local.s0RightItems;
    const inp = local.s0Inputs;

    // Compute live physics mass: small=1, big=2 (left pan fixed = 1 crate = 6)
    const massOf = (k) => (k === 'big' ? 2 : 1);
    const rightMass = items.reduce((s, k) => s + massOf(k), 0);
    const diff = rightMass - 6; // negative -> left heavier (tilt left-down), positive -> right heavier
    const curTilt = diff === 0 ? 0 : Math.max(-13, Math.min(13, diff * 2.5));
    const prevTilt = local.s0PrevTilt;
    local.s0PrevTilt = curTilt;

    const cBig = items.filter((k) => k === 'big').length;
    const cSmall = items.filter((k) => k === 'small').length;
    const isBalanced = rightMass === 6;

    // Left pan ALWAYS holds 1 big labeled 货箱
    const leftMarkup = svgCrate(14, 4);

    // Lay out dragged/tapped boxes neatly on the right pan (each box stays at its exact x,y; only newly dropped box pops!)
    const isEmptyPan = items.length === 0;
    const isPop = (idx) => local.s0JustAdded && idx === items.length - 1;
    let rightMarkup = '';
    if (isEmptyPan) {
      rightMarkup = `
        <text x="46" y="19" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5C7088" pointer-events="none">点击下方包裹</text>
        <text x="46" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5C7088" pointer-events="none">放入右盘</text>
      `;
    } else if (cSmall === 0) {
      // Pure big parcels: 3 cleanly side-by-side on bottom row (x = 1, 32, 63; y = 24), 4th+ stacked cleanly above
      items.forEach((k, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 1 + col * 31;
        const y = 24 - row * 25;
        rightMarkup += svgBigBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
      });
    } else if (cBig === 0) {
      // Pure small parcels: neat 3-per-row stack (6 small = exact 2x3 flush on pan!)
      items.forEach((k, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 13 + col * 24;
        const y = 33 - row * 16;
        rightMarkup += svgSmallBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
      });
    } else {
      // Mixed big + small boxes: guaranteed non-overlapping, flush on pan or neatly stacked above!
      let bigCol = 0;
      let smCol = 0;
      items.forEach((k, idx) => {
        if (k === 'big') {
          const x = 1 + (bigCol % 3) * 31;
          const y = 24 - Math.floor(bigCol / 3) * 25;
          bigCol += 1;
          rightMarkup += svgBigBox(x, y, `class="duo-svg-hit" data-rm-idx="${idx}"`, isPop(idx));
        } else {
          let x;
          let y;
          if (cBig === 1) {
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

    // Live status bar: red blinking instruction right upon entry so child knows immediately how to operate!
    let statusHtml = '';
    if (isEmptyPan) {
      statusHtml = `<div class="duo-blink-red-tip">点击下方包裹放入右盘，看看各需要几个才能平衡！</div>`;
    } else if (isBalanced) {
      let msg = '';
      if (cSmall === 6 && cBig === 0) {
        msg = '⚖️ 平衡啦！1 个货箱 = 6 个小包裹！填进下面方框，再清空试试大包裹吧';
      } else if (cBig === 3 && cSmall === 0) {
        msg = '⚖️ 平衡啦！1 个货箱 = 3 个大包裹！填进下面方框，再清空试试小包裹吧';
      } else {
        msg = `⚖️ 平衡啦（${cSmall} 小 + ${cBig} 大）！试试只放「小包裹」或只放「大包裹」各要几个`;
      }
      statusHtml = `<span class="duo-stab-tag is-good" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">${msg}</span>`;
    } else if (rightMass > 6) {
      statusHtml = `<span class="duo-stab-tag is-bad" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">右盘太重下沉啦！点一下右盘上的包裹可取下，或点「清空右盘」</span>`;
    } else {
      statusHtml = `<span class="duo-stab-tag is-bad" style="white-space:normal;text-align:center;line-height:1.4;padding:4px 10px;">左盘还重一些，继续点击下方包裹放入右盘试试！</span>`;
    }

    // Smart anchor: focuses whichever parcel blank matches what child is actively testing (if still empty), else the remaining empty blank!
    let nextKey = null;
    if (local.s0FocusBlank === 's0b' && !inp.big) nextKey = 's0b';
    else if (local.s0FocusBlank === 's0s' && !inp.small) nextKey = 's0s';
    else nextKey = !inp.small ? 's0s' : (!inp.big ? 's0b' : null);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">同类纸箱一样重：2 个小包裹 = 1 个大包裹，3 个大包裹 = 1 个货箱。1 个货箱相当于几个小包裹、几个大包裹？</h1>

      <div class="duo-stage" style="gap:9px;">
        <!-- Translucent dashed reference legend with CLEAR volume differences & labels -->
        <div class="duo-tree-card" style="padding:7px 10px;gap:4px;">
          <div style="display:grid;grid-template-columns:0.88fr 1.12fr;gap:6px;align-items:center;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              <svg viewBox="0 0 108 32" width="104" height="28" aria-hidden="true">
                ${svgSmallBox(4, 11)}${svgSmallBox(25, 11)}
                <text x="55" y="23" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1A2B45">=</text>
                ${svgBigBox(68, 4)}
              </svg>
              <span style="font-size:11px;font-weight:700;color:#5D4C32;">2 个小 = 1 个大</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
              <svg viewBox="0 0 182 48" width="160" height="40" aria-hidden="true">
                ${svgBigBox(2, 16)}${svgBigBox(32, 16)}${svgBigBox(62, 16)}
                <text x="101" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1A2B45">=</text>
                ${svgCrate(112, 2)}
              </svg>
              <span style="font-size:11px;font-weight:700;color:#5D4C32;">3 个大 = 1 个货箱</span>
            </div>
          </div>
        </div>

        <!-- Live Interactive Physics Balance Scale (click-only: 小包裹 / 大包裹) -->
        <div class="duo-board-card" style="padding:10px;gap:6px;">
          <div class="duo-scale-stage">
            <svg class="duo-svg-board" id="s0-scale-svg" viewBox="0 16 320 132" aria-label="点击放包裹的真实物理天平">
              <!-- Base pedestal & fulcrum -->
              <polygon points="142,138 178,138 160,100" fill="#7D8C9E"/>
              <rect x="126" y="136" width="68" height="7" rx="3.5" fill="#5D6E82"/>
              <!-- Live Tilting Beam -->
              <g id="s0-beam" class="duo-beam-group" style="transform-origin:160px 102px;transform:rotate(${prevTilt}deg);">
                <rect x="40" y="98" width="240" height="6" rx="3" fill="#6F8094"/>
                <circle cx="160" cy="101" r="4.5" fill="#FFFDF7" stroke="#4D5E73" stroke-width="2"/>
                <!-- Left Pan (fixed 1 货箱) -->
                <g transform="translate(36, 50)">
                  ${leftMarkup}
                </g>
                <!-- Right Pan Drop Zone -->
                <g transform="translate(192, 50)">
                  <rect id="s0-drop-zone" class="${isEmptyPan ? 'duo-drop-pulse-box' : ''}" x="-4" y="-6" width="100" height="56" rx="10" fill="rgba(30,93,155,0.05)" stroke="#9BB4CE" stroke-width="1.5" stroke-dasharray="5 3"/>
                  ${rightMarkup}
                </g>
              </g>
              <circle cx="160" cy="116" r="4.2" fill="${isBalanced ? '#2A7D56' : '#C75645'}"/>
            </svg>
            ${items.length > 0 ? `<button class="duo-pan-clear-btn ${rightMass > 6 ? 'is-pulse' : ''}" id="btn-s0-clear" type="button">清空右盘</button>` : ''}
          </div>

          ${statusHtml}

          <!-- Two Click-to-Add Parcel Buttons (小包裹 left, 大包裹 right — mirrors answer rows below!) -->
          <div class="duo-box-shelf cols-2" aria-label="点击放入快递包裹">
            <button class="duo-drag-item" data-s0-add="small" type="button">
              <svg viewBox="0 0 48 34" width="46" height="32" aria-hidden="true">
                ${svgSmallBox(15, 16)}
              </svg>
              <span style="font-size:12px;font-weight:800;color:#6F4714;">放入 1 个小包裹</span>
            </button>
            <button class="duo-drag-item" data-s0-add="big" type="button">
              <svg viewBox="0 0 48 34" width="46" height="32" aria-hidden="true">
                ${svgBigBox(10, 7)}
              </svg>
              <span style="font-size:12px;font-weight:800;color:#6F4714;">放入 1 个大包裹</span>
            </button>
          </div>
        </div>

        <!-- Immediate 2-Blank Input Card (Row 1 小包裹, Row 2 大包裹 — aligned with buttons + dynamic focus anchor!) -->
        <div class="duo-method-card">
          <div style="display:flex;flex-direction:column;gap:9px;font-size:15px;font-weight:700;color:#1D2E46;">
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个货箱需要</span>
              ${blankBtnHtml('s0s', inp.small, { locked, checked, expected: '6', isNext: nextKey === 's0s' })}
              <span>个小包裹</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:center;gap:6px;">
              <span>1 个货箱需要</span>
              ${blankBtnHtml('s0b', inp.big, { locked, checked, expected: '3', isNext: nextKey === 's0b' })}
              <span>个大包裹</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Smoothly animate beam from prevTilt -> curTilt right after DOM paints!
    if (prevTilt !== curTilt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const beam = mainEl.querySelector('#s0-beam');
          if (beam) beam.style.transform = `rotate(${curTilt}deg)`;
        });
      });
    }

    mainEl.querySelectorAll('[data-s0-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.s0RightItems.length >= 9) {
          audio.gentleWrong();
          return;
        }
        const kind = btn.dataset.s0Add;
        local.s0RightItems.push(kind);
        local.s0JustAdded = true;
        // Dynamically anchor blinking question blank to whichever parcel the child is currently tapping!
        if (kind === 'small' && !local.s0Inputs.small) local.s0FocusBlank = 's0s';
        else if (kind === 'big' && !local.s0Inputs.big) local.s0FocusBlank = 's0b';
        const newMass = local.s0RightItems.reduce((s, k) => s + massOf(k), 0);
        if (newMass === 6) audio.correct();
        else audio.tap();
        render();
      });
    });

    // Click any box on the right pan to take it off!
    mainEl.querySelectorAll('[data-rm-idx]').forEach((g) => {
      g.addEventListener('click', () => {
        const idx = Number(g.dataset.rmIdx);
        if (idx >= 0 && idx < local.s0RightItems.length) {
          local.s0RightItems.splice(idx, 1);
          const newMass = local.s0RightItems.reduce((s, k) => s + massOf(k), 0);
          if (newMass === 6) audio.correct();
          else audio.tap();
          render();
        }
      });
    });

    mainEl.querySelector('#btn-s0-clear')?.addEventListener('click', () => {
      audio.tap();
      local.s0RightItems = [];
      render();
    });

    bindKeypadBlank(mainEl, 's0s', () => local.s0Inputs.small, (v) => { local.s0Inputs.small = v; }, { locked, maxLen: 2 });
    bindKeypadBlank(mainEl, 's0b', () => local.s0Inputs.big, (v) => { local.s0Inputs.big = v; }, { locked, maxLen: 2 });

    const ready = Boolean(inp.big && inp.small);
    currentReadyFn = () => Boolean(local.s0Inputs.big && local.s0Inputs.small);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = inp.big === '3' && inp.small === '6';
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太棒了！1 个货箱 = 3 个大包裹 = 6 个小包裹！',
          msg: '物体变了，但总质量没有变，所以每次等量替换后天平依然保持平衡！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '把包裹放到天平右盘亲手数一数哦',
          msg: '已知 3 个大包裹 = 1 个货箱；每个大包裹又等于 2 个小包裹，所以 3 × 2 = 6 个小包裹！'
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
        <text x="50" y="19" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5C7088" pointer-events="none">点击下方水果</text>
        <text x="50" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5C7088" pointer-events="none">放入右盘</text>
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
    if (isEmptyPan) {
      statusHtml = `<div class="duo-blink-red-tip">点击下方水果放入右盘，看看各需要几个才能平衡！</div>`;
    } else if (isBalanced) {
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

    // Smart anchor for Step 1: focuses whichever fruit blank child is actively tapping (if still empty)!
    let nextKey = null;
    if (local.s1FocusBlank === 's1o' && !inp.orange) nextKey = 's1o';
    else if (local.s1FocusBlank === 's1a' && !inp.apple) nextKey = 's1a';
    else nextKey = !inp.apple ? 's1a' : (!inp.orange ? 's1o' : null);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">同类水果一样重：1 个西瓜 = 4 个苹果 + 4 个橘子，1 个苹果 = 2 个橘子。1 个西瓜相当于几个苹果、几个橘子？</h1>

      <div class="duo-stage" style="gap:9px;">
        <div class="duo-board-card" style="padding:9px 10px;gap:5px;">
          <!-- Top-left pictorial equation legend (compact so scale sits higher!) -->
          <div style="width:100%;display:flex;flex-direction:column;gap:1px;padding-left:2px;">
            <svg viewBox="0 0 218 22" width="196" height="19" aria-label="1个西瓜等于4个苹果加4个橘子">
              ${svgWatermelon(2, 2, 0.52)}
              <text x="30" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2B45">=</text>
              ${svgApple(39, 3, '', false, 0.88)}${svgApple(55, 3, '', false, 0.88)}${svgApple(71, 3, '', false, 0.88)}${svgApple(87, 3, '', false, 0.88)}
              <text x="110" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2B45">+</text>
              ${svgOrange(120, 4, '', false, 0.92)}${svgOrange(135, 4, '', false, 0.92)}${svgOrange(150, 4, '', false, 0.92)}${svgOrange(165, 4, '', false, 0.92)}
            </svg>
            <svg viewBox="0 0 218 20" width="196" height="17" aria-label="1个苹果等于2个橘子">
              ${svgApple(5, 2, '', false, 0.88)}
              <text x="30" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2B45">=</text>
              ${svgOrange(40, 3, '', false, 0.92)}${svgOrange(56, 3, '', false, 0.92)}
            </svg>
          </div>

          <!-- Live Physics Balance Scale (tight viewBox shifts scale & fruits higher so bottom blanks show cleanly!) -->
          <div class="duo-scale-stage">
            <svg class="duo-svg-board" id="s1-scale-svg" viewBox="0 22 320 124" aria-label="超市水果自由放入与等量替换天平">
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
              <svg viewBox="0 0 22 22" width="26" height="26" aria-hidden="true">${svgApple(3, 2, '', false, 1.08)}</svg>
              <span>点击放入 1 个</span>
            </button>
            <button class="duo-fruit-btn" data-s1-add="orange" type="button">
              <svg viewBox="0 0 22 22" width="26" height="26" aria-hidden="true">${svgOrange(3.5, 3, '', false, 1.12)}</svg>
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
        if (kind === 'apple' && !local.s1Inputs.apple) local.s1FocusBlank = 's1a';
        else if (kind === 'orange' && !local.s1Inputs.orange) local.s1FocusBlank = 's1o';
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
     STEP 3 (index 2): 自主推理 · 超市牛奶与大米称重（左 5 盒牛奶 vs 右 2 盒牛奶 + 1 袋大米）
     ======================================================================== */
  function renderStep2WarehouseRemove(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const unfoldAnsCls = local.s2UnfoldAns ? 'is-unfolding' : '';

    // Live physics: 1 milk = 1, 1 rice bag = 3
    const leftMass = local.s2LeftCount;
    const rightMass = local.s2RightCount + 3;
    const diff = rightMass - leftMass;
    const curTilt = diff === 0 ? 0 : Math.max(-13, Math.min(13, diff * 4.5));
    const prevTilt = local.s2PrevTilt;
    local.s2PrevTilt = curTilt;
    const goalSolved = local.s2LeftCount === 3 && local.s2RightCount === 0;
    const isStuck = local.s2LeftCount < 3;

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
      leftMarkup += svgMilkBox(mx, my, `class="duo-svg-hit" data-s2-take="left"`);
    }

    // Right pan: 0..2 clickable milk cartons + 1 rice sack grounded cleanly on right elevated pan (y = 99)
    const rightMilkCoords = [
      [198, 65],
      [228, 65]
    ];
    let rightMarkup = '';
    for (let i = 0; i < local.s2RightCount; i += 1) {
      const [mx, my] = rightMilkCoords[i];
      rightMarkup += svgMilkBox(mx, my, `class="duo-svg-hit" data-s2-take="right"`);
    }
    rightMarkup += svgRiceBag(260, 39, `class="duo-svg-hit" data-s2-rice="1"`);

    // Live guidance right under the scale (unified .duo-blink-red-tip pill while exploring, green tag when solved!)
    let statusHtml = `<div class="duo-blink-red-tip">怎样让右边只剩下大米，同时让天平保持平衡？</div>`;
    if (local.s2RiceHint) {
      statusHtml = `<div class="duo-blink-red-tip">要留住大米哦，试试拿走天平上的牛奶！</div>`;
    } else if (goalSolved) {
      statusHtml = `<span class="duo-stab-tag is-good">天平保持平衡</span>`;
    } else if (isStuck) {
      statusHtml = `<div class="duo-blink-red-tip">左边拿走太多牛奶啦，点「重新尝试」再来一次</div>`;
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">超市工作人员正在给牛奶和大米称重。观察下面天平，1 袋大米和几盒牛奶一样重？</h1>

      <div class="duo-stage" style="gap:9px;">
        <!-- Exact U-arm Two-Pan Scale Card (moved upward cleanly with red goal prompt below the scale!) -->
        <div class="duo-board-card" style="padding:8px 10px 10px;gap:7px;">
          <svg class="duo-svg-board" id="s2-scale-svg" viewBox="0 6 340 156" style="max-width:360px;" aria-label="牛奶和大米双盘动态天平">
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

          ${statusHtml}

          <!-- Two explicit milk-removal buttons (plus direct tap on milk cartons works too!) -->
          <div class="duo-trial-btns cols-2">
            <button class="duo-seg-btn" data-s2-take="left" type="button" style="white-space:nowrap;border-radius:999px;" ${local.s2LeftCount === 0 ? 'disabled' : ''}>拿走左边 1 盒牛奶</button>
            <button class="duo-seg-btn" data-s2-take="right" type="button" style="white-space:nowrap;border-radius:999px;" ${local.s2RightCount === 0 ? 'disabled' : ''}>拿走右边 1 盒牛奶</button>
          </div>

          ${goalSolved ? `
            <div style="width:100%;padding:10px 12px;border-radius:11px;background:#EDF7F1;border:1px solid #B7E0C9;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;">
              <span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;border:1.8px solid #1E7A4C;color:#1E7A4C;font-size:12px;font-weight:800;">✓</span>
              <span style="font-size:14px;font-weight:800;color:#1A2B45;">成功啦！看看左边还剩下几盒牛奶？</span>
            </div>
          ` : ''}

          <button class="duo-board-reset ${isStuck ? 'is-pulse-inline' : ''}" id="btn-s2-reset" type="button" style="background:transparent;border-color:${isStuck ? '#1E5D9B' : 'transparent'};color:#4B5565;padding:4px 12px;">↺ 重新尝试</button>
        </div>

        ${local.s2UnlockedAns ? `
          <!-- Step 3: Independent Answer Input -->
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
    `;
    const justUnfoldAns = local.s2UnfoldAns;
    local.s2UnfoldAns = false;

    if (prevTilt !== curTilt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const beam = mainEl.querySelector('#s2-beam');
          if (beam) beam.style.transform = `rotate(${curTilt}deg)`;
        });
      });
    }

    if (justUnfoldAns) {
      setTimeout(() => {
        mainEl.querySelector('#s2-stage3')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 220);
    }

    // Both the two buttons AND tapping any milk carton on left/right pan remove 1 milk!
    mainEl.querySelectorAll('[data-s2-take]').forEach((el) => {
      el.addEventListener('click', () => {
        const side = el.dataset.s2Take;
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

    const ready = local.s2UnlockedAns && Boolean(local.s2Input);
    currentReadyFn = () => local.s2UnlockedAns && Boolean(local.s2Input);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = local.s2Input === '3';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 回答正确！1 袋大米和 3 盒牛奶一样重！',
          msg: '平衡的天平，两边同时拿走同样重的物品，天平仍然保持平衡。'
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
     STEP 4 (index 3): 应用计算（低辅助）· 烘焙做蛋糕称面粉（从数量关系迁移到实际克数独立计算）
     ======================================================================== */
  function renderStep3WeightCalc(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s3Inputs;
    const nextKey = !inp.cup ? 's3c' : (!inp.cake ? 's3k' : null);

    // Crisp custom SVG illustrations matching the 3 baking items: flour spoon, measuring cup, sponge cake
    const svgFlourSpoon = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <defs>
          <radialGradient id="flrSpoonGrad" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="72%" stop-color="#F6F0E4"/>
            <stop offset="100%" stop-color="#E3D7C3"/>
          </radialGradient>
        </defs>
        <ellipse cx="42" cy="54" rx="26" ry="7" fill="rgba(40,48,60,0.08)"/>
        <!-- Stainless open-loop handle -->
        <path d="M58,39 L94,35 C101,35 101,45 94,45 L58,41" fill="none" stroke="#9AA5B4" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M62,39.5 L92,36.8 C96,36.8 96,43.2 92,43.2 L62,40.5" fill="none" stroke="#DCE2EA" stroke-width="1.2"/>
        <!-- Metal spoon bowl -->
        <ellipse cx="38" cy="40" rx="23" ry="18" fill="#BDC6D2" stroke="#8994A4" stroke-width="1.4"/>
        <!-- Heaped fluffy flour -->
        <path d="M18,41 Q20,21 38,22 Q54,23 58,39 Q55,54 37,55 Q20,54 18,41 Z" fill="url(#flrSpoonGrad)" stroke="#DDD1BC" stroke-width="0.9"/>
        <circle cx="30" cy="34" r="1.1" fill="#DDD2BE"/>
        <circle cx="43" cy="31" r="1" fill="#DDD2BE"/>
        <circle cx="36" cy="44" r="1.2" fill="#E3D8C6"/>
        <circle cx="48" cy="40" r="0.9" fill="#DDD2BE"/>
      </svg>
    `;

    const svgMeasuringCup = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="68" rx="24" ry="5" fill="rgba(40,48,60,0.09)"/>
        <!-- Glass beaker body -->
        <path d="M31,15 L27,12 L81,12 L75,65 Q56,70 37,65 Z" fill="#F2F6FA" stroke="#B0C0D2" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- White flour inside cup -->
        <path d="M34.5,38 Q44,34 55,37 Q66,34 77.2,38 L74.2,64.2 Q56,68.8 37.8,64.2 Z" fill="#FFFDF8" stroke="#E4DAC7" stroke-width="0.9"/>
        <ellipse cx="56" cy="38" rx="20.5" ry="3.5" fill="#F7F1E5"/>
        <!-- Rim ellipse -->
        <ellipse cx="55.5" cy="13" rx="25" ry="3.6" fill="rgba(255,255,255,0.55)" stroke="#B0C0D2" stroke-width="1.2"/>
        <!-- Red scale ticks -->
        <g stroke="#D94E4A" stroke-width="1.25" stroke-linecap="round">
          <line x1="63" y1="22" x2="63" y2="62"/>
          <line x1="57" y1="26" x2="63" y2="26"/>
          <line x1="59" y1="33" x2="63" y2="33"/>
          <line x1="57" y1="40" x2="63" y2="40"/>
          <line x1="59" y1="47" x2="63" y2="47"/>
          <line x1="57" y1="54" x2="63" y2="54"/>
        </g>
        <text x="54.5" y="28.5" text-anchor="end" font-size="6.2" font-weight="800" fill="#D94E4A">200</text>
        <text x="54.5" y="42.5" text-anchor="end" font-size="6.2" font-weight="800" fill="#D94E4A">100</text>
        <!-- Glass reflection highlight -->
        <line x1="39" y1="19" x2="42" y2="60" stroke="rgba(255,255,255,0.75)" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `;

    const svgSpongeCake = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <defs>
          <radialGradient id="cakeTopGrad" cx="44%" cy="38%" r="62%">
            <stop offset="0%" stop-color="#F8C463"/>
            <stop offset="70%" stop-color="#E79C35"/>
            <stop offset="100%" stop-color="#C9781D"/>
          </radialGradient>
          <linearGradient id="cakeSideGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#E7B345"/>
            <stop offset="45%" stop-color="#F7CF67"/>
            <stop offset="100%" stop-color="#D99C30"/>
          </linearGradient>
        </defs>
        <ellipse cx="56" cy="64" rx="38" ry="8" fill="rgba(40,48,60,0.11)"/>
        <!-- Sponge side cylinder -->
        <path d="M20,35 L20,56 A36,12 0 0,0 92,56 L92,35 Z" fill="url(#cakeSideGrad)" stroke="#C68824" stroke-width="1.2"/>
        <!-- Golden baked top -->
        <ellipse cx="56" cy="35" rx="36" ry="13.5" fill="url(#cakeTopGrad)" stroke="#BC721C" stroke-width="1.2"/>
        <ellipse cx="50" cy="31.5" rx="18" ry="5.2" fill="rgba(255,244,210,0.28)"/>
        <!-- Subtle sponge texture dots -->
        <circle cx="34" cy="49" r="1" fill="#C98A22" opacity="0.5"/>
        <circle cx="52" cy="54" r="1.1" fill="#C98A22" opacity="0.45"/>
        <circle cx="71" cy="50" r="1" fill="#C98A22" opacity="0.5"/>
        <circle cx="80" cy="46" r="0.9" fill="#C98A22" opacity="0.45"/>
      </svg>
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">妈妈准备做蛋糕，1 勺面粉重 20 克，6 勺面粉正好装满 1 个量杯。制作蛋糕需要 2 杯面粉，一共需要准备多少克面粉？</h1>

      <div class="duo-stage" style="gap:11px;">
        <!-- Clean 3-column baking pictorial reference (non-interactive, translucent dashed frame) -->
        <div class="duo-tree-card" style="padding:10px 8px;">
          <div class="duo-bake-grid">
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgFlourSpoon}</div>
              <div class="duo-bake-title">1 勺面粉</div>
              <div class="duo-bake-sub">20 克</div>
            </div>
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgMeasuringCup}</div>
              <div class="duo-bake-title">1 杯面粉</div>
              <div class="duo-bake-sub">相当于 6 勺</div>
            </div>
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgSpongeCake}</div>
              <div class="duo-bake-title">1 个蛋糕</div>
              <div class="duo-bake-sub">需要 2 杯面粉</div>
            </div>
          </div>
        </div>

        <!-- Clean 2-row independent calculation card (no extra outer border pulse) -->
        <div class="duo-method-card" style="padding:12px 14px;">
          <div style="display:flex;flex-direction:column;gap:11px;font-size:15px;font-weight:700;color:#1D2E46;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span>1 杯面粉重</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">
                ${blankBtnHtml('s3c', inp.cup, { locked, checked, expected: '120', isNext: nextKey === 's3c', minW: 68 })}
                <span>克</span>
              </span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span>制作蛋糕需要面粉</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">
                ${blankBtnHtml('s3k', inp.cake, { locked, checked, expected: '240', isNext: nextKey === 's3k', minW: 68 })}
                <span>克</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    `;

    bindKeypadBlank(mainEl, 's3c', () => local.s3Inputs.cup, (v) => { local.s3Inputs.cup = v; }, { locked, maxLen: 4 });
    bindKeypadBlank(mainEl, 's3k', () => local.s3Inputs.cake, (v) => { local.s3Inputs.cake = v; }, { locked, maxLen: 4 });

    const ready = Boolean(inp.cup && inp.cake);
    currentReadyFn = () => Boolean(local.s3Inputs.cup && local.s3Inputs.cake);
    const doCheck = () => {
      if (!ready) return;
      keypad.close();
      const ok = inp.cup === '120' && inp.cake === '240';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 烘焙大师！逐级代换算得又快又准！',
          msg: '1 杯面粉 = 6 勺 = 20 × 6 = 120 克；做蛋糕需要 2 杯面粉 = 120 × 2 = 240 克！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '先算 1 杯面粉重多少克，再算 2 杯哦',
          msg: '1 勺面粉重 20 克，6 勺装满 1 杯 → 20 × 6 = 120 克；做蛋糕需要 2 杯 → 120 × 2 = 240 克！'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 5 (index 4): ② 理知识 · 哑铃天平自由小实验（点击拿走 + 撤销 + 重新实验）+ 「我的发现」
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

    // 5 interactive dumbbells resting flush on U-arm pans (pan top y = 96): Left = 2kg + 1kg + 1kg (4kg), Right = 2kg + 2kg (4kg)
    const DUMBBELLS = [
      { id: 'L0', side: 'L', kg: 2, x: 17, y: 70 },
      { id: 'L1', side: 'L', kg: 1, x: 69, y: 74 },
      { id: 'L2', side: 'L', kg: 1, x: 113, y: 74 },
      { id: 'R0', side: 'R', kg: 2, x: 198, y: 70 },
      { id: 'R1', side: 'R', kg: 2, x: 260, y: 70 }
    ];
    const removed = local.s4RemovedIds;
    const active = DUMBBELLS.filter((d) => !removed.includes(d.id));
    const leftKg = active.filter((d) => d.side === 'L').reduce((s, d) => s + d.kg, 0);
    const rightKg = active.filter((d) => d.side === 'R').reduce((s, d) => s + d.kg, 0);
    const diff = rightKg - leftKg;
    const curTilt = diff === 0 ? 0 : Math.max(-13, Math.min(13, diff * 4.5));
    const prevTilt = local.s4PrevTilt;
    local.s4PrevTilt = curTilt;
    const isBalanced = diff === 0;

    let dumbbellMarkup = '';
    active.forEach((d) => {
      dumbbellMarkup += svgDumbbell(
        d.x,
        d.y,
        d.kg,
        `class="duo-svg-hit" data-db-id="${d.id}"`,
        local.s4RestoredId === d.id
      );
    });
    local.s4RestoredId = null;

    // Below-scale guidance: unified .duo-blink-red-tip pill initially, live balance readout once tapped!
    let statusHtml = '';
    if (removed.length === 0) {
      statusHtml = `<div class="duo-blink-red-tip">试一试点击天平上的哑铃，拿走后会有什么变化？</div>`;
    } else if (isBalanced) {
      const t = leftKg === 0 ? '天平平衡（两盘都清空啦）' : `天平平衡（左右各 ${leftKg} kg）`;
      statusHtml = `<span class="duo-stab-tag is-good" style="white-space:normal;text-align:center;">${t}</span>`;
    } else if (leftKg > rightKg) {
      statusHtml = `<span class="duo-stab-tag is-bad" style="white-space:normal;text-align:center;">天平失衡 · 左边更重（左 ${leftKg} kg，右 ${rightKg} kg）</span>`;
    } else {
      statusHtml = `<span class="duo-stab-tag is-bad" style="white-space:normal;text-align:center;">天平失衡 · 右边更重（左 ${leftKg} kg，右 ${rightKg} kg）</span>`;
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
      <h1 class="duo-prompt-stem">做个天平小实验！天平两边各拿走一个哑铃，还能保持平衡吗？动手试一试。</h1>

      <div class="duo-stage" style="gap:10px;">
        <!-- Dumbbell Balance Experiment Card (scale shifted upward cleanly; red prompt sits below scale!) -->
        <div class="duo-board-card" style="padding:8px 10px 10px;gap:6px;background:linear-gradient(180deg,#F5FAFF 0%,#FFFFFF 100%);">
          <svg class="duo-svg-board" id="s4-scale-svg" viewBox="0 36 340 126" style="max-width:360px;" aria-label="哑铃天平平衡小实验">
            <!-- Fixed Base & Fulcrum -->
            <polygon points="145,152 195,152 170,110" fill="#7D8C9E"/>
            <rect x="132" y="150" width="76" height="8" rx="4" fill="#5D6E82"/>
            <!-- Live Tilting U-Arm Beam + Dumbbells -->
            <g id="s4-beam" class="duo-beam-group" style="transform-origin:170px 114px;transform:rotate(${prevTilt}deg);">
              <path d="M84,102 L84,114 L256,114 L256,102" fill="none" stroke="#8595A8" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="14" y="96" width="142" height="9" rx="4.5" fill="#7B8B9E"/>
              <rect x="184" y="96" width="142" height="9" rx="4.5" fill="#7B8B9E"/>
              <circle cx="170" cy="114" r="7.5" fill="#FFFDF8" stroke="#5D6E82" stroke-width="2.6"/>
              <circle cx="170" cy="114" r="3.8" fill="${isBalanced ? '#2A7D56' : '#C75645'}"/>
              ${dumbbellMarkup}
            </g>
          </svg>

          ${statusHtml}

          <div style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:2px;">
            <button class="duo-seg-btn" id="btn-s4-undo" type="button" style="min-width:104px;padding:7px 14px;font-size:13px;" ${removed.length === 0 ? 'disabled' : ''}>撤销</button>
            <button class="duo-seg-btn" id="btn-s4-reset" type="button" style="min-width:104px;padding:7px 14px;font-size:13px;" ${removed.length === 0 ? 'disabled' : ''}>重新实验</button>
          </div>
        </div>

        <!-- 「我的发现」Summary Card (ONLY the active 「▼ 填这里」 slot pulses!) -->
        <div class="duo-summary-card">
          <div style="margin-bottom:2px;">
            <span class="duo-discovery-badge">我的发现</span>
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>天平平衡，说明两边物品的总质量${renderSlot(0)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>质量相等的物体，可以互相${renderSlot(1)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>平衡的天平两边增加或拿走总质量${renderSlot(2)}的物体，天平仍然保持${renderSlot(3)}。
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

    if (prevTilt !== curTilt) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const beam = mainEl.querySelector('#s4-beam');
          if (beam) beam.style.transform = `rotate(${curTilt}deg)`;
        });
      });
    }

    // Click any dumbbell on either pan to remove it and watch live tilt!
    mainEl.querySelectorAll('[data-db-id]').forEach((g) => {
      g.addEventListener('click', () => {
        const id = g.dataset.dbId;
        if (!local.s4RemovedIds.includes(id)) {
          local.s4RemovedIds.push(id);
          const rem = DUMBBELLS.filter((d) => !local.s4RemovedIds.includes(d.id));
          const lk = rem.filter((d) => d.side === 'L').reduce((s, d) => s + d.kg, 0);
          const rk = rem.filter((d) => d.side === 'R').reduce((s, d) => s + d.kg, 0);
          if (lk === rk) audio.correct();
          else audio.tap();
          render();
        }
      });
    });

    mainEl.querySelector('#btn-s4-undo')?.addEventListener('click', () => {
      if (local.s4RemovedIds.length === 0) return;
      audio.tap();
      local.s4RestoredId = local.s4RemovedIds.pop();
      render();
    });

    mainEl.querySelector('#btn-s4-reset')?.addEventListener('click', () => {
      if (local.s4RemovedIds.length === 0) return;
      audio.tap();
      local.s4RemovedIds = [];
      local.s4RestoredId = null;
      render();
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
          msg: '顺序是：相等 → 替换 → 相等 → 平衡。'
        };
      }
      render();
    };

    renderFooter(footerEl, { ready: allFilled, onCheck: doCheck });
  }

  /* ========================================================================
     STEP 6 (index 5): 第三步 · ★☆☆ 基础练习（独立迁移）· 书店图书两级等量换算
     ======================================================================== */
  function renderStep5ExpressPractice(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // Three clean bookstore scene illustrations (scene aid only — zero equation spoilers!)
    const svgNotebook = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="64" rx="34" ry="7" fill="rgba(26,45,70,0.09)"/>
        <!-- Thin white page edge -->
        <polygon points="18,41 55,14 96,43 59,68" fill="#F4F1EA" stroke="#BFC5CE" stroke-width="1"/>
        <!-- Blue exercise notebook cover -->
        <polygon points="18,38 55,11 96,40 59,65" fill="#5D84B5" stroke="#3F628F" stroke-width="1.3" stroke-linejoin="round"/>
        <!-- Spine crease -->
        <line x1="23" y1="34.5" x2="64" y2="61.5" stroke="#416593" stroke-width="1.2" opacity="0.7"/>
        <!-- Classic white rectangular label box with blue lines -->
        <polygon points="39,34 59,20 75,31 55,45" fill="#FFFDF9" stroke="#3F628F" stroke-width="1"/>
        <line x1="46" y1="34.5" x2="60" y2="24.5" stroke="#9DB5D2" stroke-width="0.9"/>
        <line x1="50" y1="37.5" x2="64" y2="27.5" stroke="#9DB5D2" stroke-width="0.9"/>
        <line x1="54" y1="40.5" x2="68" y2="30.5" stroke="#9DB5D2" stroke-width="0.9"/>
      </svg>
    `;

    const svgDictionary = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="69" rx="26" ry="5" fill="rgba(26,45,70,0.11)"/>
        <!-- Thick curved red spine (left) -->
        <path d="M35,13 Q29,14 29,19 L29,63 Q29,68 37,69 L37,13 Z" fill="#9E1E24" stroke="#781318" stroke-width="1.1"/>
        <!-- Front crimson cover -->
        <rect x="37" y="13" width="44" height="56" rx="1.8" fill="#CE2B31" stroke="#8C181E" stroke-width="1.2"/>
        <!-- Warm golden decorative wave at bottom -->
        <path d="M37.5,52 Q59,46 80.5,54 L80.5,68.4 L37.5,68.4 Z" fill="#DF4C39" opacity="0.65"/>
        <!-- Spine vertical label -->
        <text x="33" y="34" text-anchor="middle" font-size="5" font-weight="800" fill="#F8E2A6" writing-mode="tb">字典</text>
        <!-- Crisp cover title -->
        <rect x="44" y="18" width="30" height="7" rx="3.5" fill="rgba(255,244,210,0.22)"/>
        <text x="59" y="23.5" text-anchor="middle" font-size="5.2" font-weight="800" fill="#FFE6A8">XINHUA</text>
        <text x="59" y="38.5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#FFFDF8" letter-spacing="0.5">新华字典</text>
        <circle cx="59" cy="51" r="4.5" fill="none" stroke="rgba(255,232,174,0.65)" stroke-width="0.9"/>
      </svg>
    `;

    const svgEncyclopedia = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="65" rx="40" ry="8" fill="rgba(26,45,70,0.12)"/>
        <!-- Thick gilded page block (bottom-left & bottom-right thickness!) -->
        <polygon points="15,43 57,68 57,57 15,32" fill="#E8C66D" stroke="#A67E26" stroke-width="1.1" stroke-linejoin="round"/>
        <polygon points="57,68 97,45 97,34 57,57" fill="#D5AF52" stroke="#966E1B" stroke-width="1.1" stroke-linejoin="round"/>
        <line x1="18" y1="37" x2="55" y2="60" stroke="#B98D2E" stroke-width="0.8"/>
        <line x1="18" y1="40.5" x2="55" y2="63.5" stroke="#B98D2E" stroke-width="0.8"/>
        <line x1="60" y1="60" x2="94" y2="40" stroke="#A97D22" stroke-width="0.8"/>
        <line x1="60" y1="63.5" x2="94" y2="43.5" stroke="#A97D22" stroke-width="0.8"/>
        <!-- Heavy terracotta-gold hardcover top -->
        <polygon points="13,31 55,9 99,33 57,57" fill="#B84B24" stroke="#7A2D12" stroke-width="1.35" stroke-linejoin="round"/>
        <!-- Inner ornate gold frame -->
        <polygon points="22,31 55,14 90,33 57,51" fill="none" stroke="#F0C970" stroke-width="1.15" stroke-dasharray="2.5 1.5"/>
        <!-- Gold medallion emblem on cover -->
        <ellipse cx="58" cy="30" rx="11" ry="7.2" fill="#2A4468" stroke="#F4D078" stroke-width="1.4"/>
        <circle cx="58" cy="30" r="3.4" fill="#F4D078"/>
      </svg>
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">书店工作人员发现，3 本练习本和 1 本字典一样重，2 本字典和 1 本百科全书一样重。那么，2 本百科全书和多少本练习本一样重？</h1>

      <div class="duo-stage" style="gap:11px;">
        <!-- Pure visual scene cards (no equation repetition, no step hints — tests independent transfer!) -->
        <div class="duo-tree-card" style="padding:10px 8px;">
          <div class="duo-bake-grid">
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgNotebook}</div>
              <div class="duo-bake-title">练习本</div>
            </div>
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgDictionary}</div>
              <div class="duo-bake-title">字典</div>
            </div>
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgEncyclopedia}</div>
              <div class="duo-bake-title">百科全书</div>
            </div>
          </div>
        </div>

        <div class="duo-method-card">
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;font-weight:700;color:#1D2E46;">
            <span>2 本百科全书和</span>
            ${blankBtnHtml('s5i', local.s5Input, { locked, checked, expected: '12', isNext: !local.s5Input, minW: 60 })}
            <span>本练习本一样重。</span>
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
          head: '✦ 独立换算成功！就是 12 本练习本！',
          msg: '1 本百科全书 = 2 本字典 = 2 × 3 = 6 本练习本，所以 2 本百科全书 = 6 × 2 = 12 本练习本！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '别忘了题目问的是「2 本」百科全书哦！',
          msg: '先算 1 本百科全书：2 × 3 = 6 本练习本；再算 2 本百科全书：6 × 2 = 12 本练习本！'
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

    // Three clean grocery scene illustrations (scene aid only — zero equation repetition!)
    const svgMilkTin = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="68" rx="25" ry="5.5" fill="rgba(26,45,70,0.10)"/>
        <!-- Cream cylindrical tin body -->
        <path d="M33,20 L33,62 A23,6.5 0 0,0 79,62 L79,20 Z" fill="#FFFDF8" stroke="#D5C6AA" stroke-width="1.2"/>
        <!-- Soft pastel gold lower accent -->
        <path d="M33.5,52 Q56,57 78.5,52 L78.5,62 A22.5,6 0 0,1 33.5,62 Z" fill="#F4E7CF"/>
        <!-- Golden snap-on lid -->
        <path d="M31,15 L31,23 A25,6 0 0,0 81,23 L81,15 Z" fill="#C99843" stroke="#9B6E22" stroke-width="1.15"/>
        <ellipse cx="56" cy="15" rx="25" ry="5.5" fill="#DFB564" stroke="#9B6E22" stroke-width="1.15"/>
        <ellipse cx="56" cy="14.5" rx="18" ry="3.2" fill="rgba(255,247,226,0.35)"/>
        <!-- Navy brand band & golden milk drop -->
        <text x="56" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E467A" letter-spacing="0.4">奶粉</text>
        <path d="M56,38 Q62,45 62,49 A6,6 0 0,1 50,49 Q50,45 56,38 Z" fill="#F6D58E" stroke="#C99843" stroke-width="0.9"/>
      </svg>
    `;

    const svgBiscuitPack = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="69" rx="26" ry="4.5" fill="rgba(26,45,70,0.10)"/>
        <!-- Classic deep-blue crimped foil snack pouch -->
        <path d="M30,11 L82,11 L79,19 L79,61 L82,67 L30,67 L33,61 L33,19 Z" fill="#143791" stroke="#0C2363" stroke-width="1.2" stroke-linejoin="round"/>
        <!-- Red flavor panel -->
        <path d="M33,24 Q56,19 79,26 L79,53 Q56,57 33,51 Z" fill="#C92228"/>
        <!-- Brand ribbon -->
        <rect x="37" y="18" width="28" height="9" rx="4.5" fill="#1C46B3" stroke="#F4D37B" stroke-width="0.9" transform="rotate(-8 51 22)"/>
        <text x="50" y="25" text-anchor="middle" font-size="6.4" font-weight="800" fill="#FFFDF8" transform="rotate(-8 51 22)">饼干</text>
        <!-- Golden round wheat biscuit -->
        <circle cx="64" cy="45" r="12.5" fill="#E39E3B" stroke="#A66516" stroke-width="1.15"/>
        <circle cx="64" cy="45" r="10" fill="none" stroke="#F6C873" stroke-width="0.9" stroke-dasharray="2 1.6"/>
        <circle cx="60" cy="42" r="0.9" fill="#9E5E12"/>
        <circle cx="66" cy="41" r="0.9" fill="#9E5E12"/>
        <circle cx="63" cy="47" r="0.9" fill="#9E5E12"/>
        <circle cx="68" cy="48" r="0.9" fill="#9E5E12"/>
      </svg>
    `;

    const svgGiftBox = `
      <svg viewBox="0 0 112 78" style="width:100%;height:auto;display:block;" aria-hidden="true">
        <ellipse cx="56" cy="65" rx="38" ry="7.5" fill="rgba(26,45,70,0.12)"/>
        <!-- Left & right crimson box sides -->
        <polygon points="18,37 46,64 46,49 18,27" fill="#C81E24" stroke="#8C1015" stroke-width="1.1" stroke-linejoin="round"/>
        <polygon points="46,64 95,47 95,32 46,49" fill="#A5141A" stroke="#780D11" stroke-width="1.1" stroke-linejoin="round"/>
        <!-- Festive top flaps -->
        <polygon points="16,27 62,16 97,32 46,49" fill="#E0282F" stroke="#9C141A" stroke-width="1.2" stroke-linejoin="round"/>
        <line x1="34" y1="36" x2="77" y2="23" stroke="#9C141A" stroke-width="1.1"/>
        <!-- Subtle gold festive swirl dots -->
        <circle cx="34" cy="29" r="1.4" fill="#F7D070" opacity="0.85"/>
        <circle cx="45" cy="34" r="1.4" fill="#F7D070" opacity="0.85"/>
        <circle cx="69" cy="31" r="1.4" fill="#F7D070" opacity="0.85"/>
        <!-- Arched crimson carry handle -->
        <path d="M44,28 C44,10 68,8 70,24" fill="none" stroke="#B5161D" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M44,28 C44,10 68,8 70,24" fill="none" stroke="#E5353C" stroke-width="3.2" stroke-linecap="round"/>
      </svg>
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">2 罐奶粉和 6 袋饼干一样重。1 个礼盒的重量等于 2 罐奶粉和 3 袋饼干的总重量。1 个礼盒分别和多少罐奶粉、多少袋饼干一样重？</h1>

      <div class="duo-stage" style="gap:11px;">
        <!-- Pure visual scene cards (no equation repetition — tests independent mental substitution!) -->
        <div class="duo-tree-card" style="padding:10px 8px;">
          <div class="duo-bake-grid">
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgMilkTin}</div>
              <div class="duo-bake-title">奶粉</div>
            </div>
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgBiscuitPack}</div>
              <div class="duo-bake-title">饼干</div>
            </div>
            <div class="duo-bake-item">
              <div class="duo-bake-thumb">${svgGiftBox}</div>
              <div class="duo-bake-title">礼盒</div>
            </div>
          </div>
        </div>

        <div class="duo-method-card">
          <div style="display:flex;flex-direction:column;gap:10px;font-size:15px;font-weight:700;color:#1D2E46;">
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

        <!-- Subtle on-demand hint toggle below the answer card -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:7px;">
          <button class="duo-hint-btn" id="btn-s6-hint" type="button" style="background:transparent;border-color:transparent;color:#6E5A38;">
            ${local.s6ShowHint ? '▲ 收起提示' : '💡 需要一点提示？'}
          </button>
          ${local.s6ShowHint ? `
            <div style="width:100%;padding:8px 11px;border-radius:10px;background:rgba(255,252,244,0.92);border:1px dashed #D3BC8D;font-size:12.5px;font-weight:700;color:#7B5314;line-height:1.5;text-align:center;">
              先由「2 罐奶粉 = 6 袋饼干」算出 <strong>1 罐奶粉 = 3 袋饼干</strong>，再把礼盒里的物品全部换成同一种商品！
            </div>
          ` : ''}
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
    const hl = local.s7HintLevel;
    const hintBtnText = hl === 0
      ? '💡 需要一点提示？'
      : (hl === 1 ? '💡 再看下一步提示？' : (hl === 2 ? '💡 再看最后一步提示？' : '▲ 收起提示'));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">三角形、正方形和圆形分别代表不同的数。根据下面的等式，找出每个图形代表的数。</h1>

      <div class="duo-stage" style="gap:11px;">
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
        </div>

        <!-- 3 Equal-State Free-Order Keypad Blanks (NO forced order highlight so child can solve □ first!) -->
        <div class="duo-method-card">
          <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;align-items:center;">
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
              <span>${shapeBadge('tri', 22)}</span>
              ${blankBtnHtml('s7t', inp.tri, { locked, checked, expected: '150', isNext: false, minW: 66 })}
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
              <span>${shapeBadge('sq', 22)}</span>
              ${blankBtnHtml('s7s', inp.sq, { locked, checked, expected: '100', isNext: false, minW: 66 })}
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:5px;">
              <span>${shapeBadge('cir', 22)}</span>
              ${blankBtnHtml('s7c', inp.cir, { locked, checked, expected: '75', isNext: false, minW: 66 })}
            </div>
          </div>
        </div>

        <!-- 3-Stage Heuristic Hints (NEVER reveals final numbers — guides child to calculate independently!) -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <button class="duo-hint-btn" id="btn-s7-hint" type="button" style="background:transparent;border-color:transparent;color:#6E5A38;">
            ${hintBtnText}
          </button>

          ${hl >= 1 ? `
            <div style="width:100%;display:flex;flex-direction:column;gap:9px;padding:11px 12px;border-radius:12px;background:rgba(255,253,247,0.95);border:1px solid #E5D9C0;">
              <div>
                <div style="font-size:11.5px;font-weight:700;color:#857761;margin-bottom:4px;">提示 1：比较前两个等式</div>
                <div class="duo-eq-line" style="font-size:14.5px;padding:3px 0;">
                  ${shapeBadge('tri', 16)} + ${shapeBadge('tri', 16)} = ${shapeBadge('cir', 16)} + ${shapeBadge('cir', 16)} + ${shapeBadge('cir', 16)} + ${shapeBadge('cir', 16)}
                </div>
                <div style="font-size:13px;font-weight:700;color:#1D2E46;margin-top:3px;">想一想，1 个三角形等于几个圆形？</div>
              </div>
              ${hl >= 2 ? `
                <div style="border-top:1px dashed #E5D6B8;padding-top:9px;">
                  <div style="font-size:11.5px;font-weight:700;color:#857761;margin-bottom:4px;">提示 2：尝试替换</div>
                  <div class="duo-eq-line" style="font-size:14.5px;padding:3px 0;">
                    ${shapeBadge('tri', 16)} + ${shapeBadge('sq', 16)} + ${shapeBadge('cir', 16)} + ${shapeBadge('cir', 16)} = 400
                  </div>
                  <div style="font-size:13px;font-weight:700;color:#1D2E46;margin-top:3px;">第三个等式中的两个圆形，可以换成什么图形？</div>
                </div>
              ` : ''}
              ${hl >= 3 ? `
                <div style="border-top:1px dashed #E5D6B8;padding-top:9px;">
                  <div style="font-size:11.5px;font-weight:700;color:#857761;margin-bottom:4px;">提示 3：继续替换</div>
                  <div class="duo-eq-line" style="font-size:14.5px;padding:3px 0;">
                    ${shapeBadge('tri', 16)} + ${shapeBadge('sq', 16)} + ${shapeBadge('tri', 16)} = 400
                  </div>
                  <div style="font-size:13px;font-weight:700;color:#1D2E46;margin-top:3px;">两个三角形又可以换成什么图形？</div>
                </div>
              ` : ''}
            </div>
          ` : ''}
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
          head: '有图形还没算准，点「💡 需要一点提示？」试试哦',
          msg: '试着把第三个等式里的图形一步步全部换成「正方形」，先算出正方形代表多少，再推另外两个！'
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

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  const session = createLessonSession({
    lessonId: 't03-l1',
    templeId: 't03',
    totalSteps: TOTAL_STEPS,
    optionalSteps: [TOTAL_STEPS - 1],
    local,
    onRender: render,
    onVictory: finishLessonVictory,
    onLeave: () => {
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  render();
}
