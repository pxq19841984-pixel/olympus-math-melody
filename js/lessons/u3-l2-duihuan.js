// Unit 3 Lesson 2: 兑换卡片（第三单元 · 等量代换）
// Strictly follows the user's 8-screen curriculum design:
// 0: ① 学例题 1/4 — 环保回收站（4 塑料瓶 → 3 海洋卡片，12 瓶分 3 组自主操作 + 算式表达）
// 1: ① 学例题 2/4 — 明信片集市（5 动物 → 2 风景，表格填空 1/2/3 组 + 计算法对比）
// 2: ① 学例题 3/4 — 游乐园兑换（3 奖券 → 2 纪念卡，目标 10 张反向推算）
// 3: ① 学例题 4/4 — 商场积分（碰碰车 9→2、旋转木马 13→3，独立识别规则并计算）
// 4: ② 理知识   — 我的兑换小秘诀（词块填空：相同 / 除法 / 乘法 + 3 种方法图解）
// 5: ③ 做练习 1/3 — 旅行换汇（模拟银行 100 人民币 → 14 美元，正反向独立答题）
// 6: ③ 做练习 2/3 — 绿色公益（2000km→3 棵树、100 度电→1 棵树，生活迁移 + 可选倍数提示）
// 7: ③ 做练习 3/3 — 赫尔墨斯宝物兑换机（95 碎片多级兑换 + 余数思考 + 可选模拟器与答对后多级展示）

import { audio } from '../audio.js?v=133';
import { createLessonSession } from '../lesson-session.js?v=133';
import { keypad } from '../keypad.js?v=133';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=133';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：动手操作，理解<span class="kp-text-gold">按组兑换</span>',
  '★ 知识点 2：填兑换表，发现<span class="kp-text-gold">倍数关系</span>',
  '★ 知识点 3：明确目标，<span class="kp-text-gold">反向推算</span>准备量',
  '★ 知识点 4：识别不同规则，<span class="kp-text-gold">独立计算</span>',
  '★ 理知识：总结兑换问题的<span class="kp-text-gold">核心秘诀</span>',
  '★ 做练习 · ★☆☆ 旅行换汇（<span class="kp-text-gold">正反向兑换</span>）',
  '★ 做练习 · ★★☆ 绿色公益（<span class="kp-text-gold">生活迁移</span>）',
  '★ 做练习 · ★★★ 赫尔墨斯<span class="kp-text-gold">宝物兑换机</span>'
];

/* ============================================================================
   HIGH-CLARITY REALISTIC SCENE & ITEM SVGs
   ============================================================================ */

function renderBottleSVG(size = 30, muted = false) {
  return `
    <svg viewBox="0 0 36 48" width="${Math.round(size * 0.75)}" height="${size}" aria-hidden="true">
      <defs>
        <linearGradient id="btlBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${muted ? '#D5DFE8' : '#BCE3F8'}"/>
          <stop offset="45%" stop-color="${muted ? '#EDF2F6' : '#EBF7FE'}"/>
          <stop offset="100%" stop-color="${muted ? '#C5D2DD' : '#8FC9EC'}"/>
        </linearGradient>
      </defs>
      <!-- Cap -->
      <rect x="13" y="2" width="10" height="5" rx="1.6" fill="${muted ? '#94A3B4' : '#2678B8'}"/>
      <rect x="14" y="7" width="8" height="3" fill="${muted ? '#B5C2CF' : '#63B0DF'}"/>
      <!-- Neck & shoulder -->
      <path d="M14 10 L10 16 V42 C10 44.2 11.8 46 14 46 H22 C24.2 46 26 44.2 26 42 V16 L22 10 Z" fill="url(#btlBody)" stroke="${muted ? '#9BA8B6' : '#4290C5'}" stroke-width="1.4"/>
      <!-- Water label band -->
      <rect x="10.7" y="22" width="14.6" height="11" fill="${muted ? '#B9C7D4' : '#4BA4DC'}" opacity="0.88"/>
      <path d="M11 28 Q14.5 25.5 18 28 T25 28" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.85"/>
      <!-- Specular highlight -->
      <line x1="14" y1="16" x2="14" y2="42" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
    </svg>
  `;
}

function renderOceanCardSVG(variant = 0, size = 28) {
  const critters = [
    // Dolphin
    `<path d="M9 21 C11 13 19 10 25 13 C23 15 22 16 24 18 C20 18 17 20 15 24 C14 21 12 20 9 21 Z" fill="#2A7AB5"/><circle cx="20.5" cy="14" r="1" fill="#FFF"/>`,
    // Sea turtle
    `<ellipse cx="17" cy="18" rx="6.5" ry="5" fill="#2F8E67"/><circle cx="24.5" cy="17.5" r="2.3" fill="#4BA87F"/><path d="M12 14 L9 11 M12 22 L9 25 M20 14 L22 11 M20 22 L22 25" stroke="#4BA87F" stroke-width="2" stroke-linecap="round"/>`,
    // Whale
    `<path d="M8 20 C8 13 15 11 21 13 C24 14 25 17 25 20 H11 L8 23 Z" fill="#1F5F99"/><path d="M16 11 Q15 7 12 8 M16 11 Q18 7 20 8" fill="none" stroke="#53B2E8" stroke-width="1.5" stroke-linecap="round"/><circle cx="21" cy="16.5" r="1" fill="#FFF"/>`
  ];
  return `
    <svg viewBox="0 0 34 34" width="${size}" height="${size}" aria-hidden="true">
      <rect x="2" y="2" width="30" height="30" rx="7" fill="#E3F2FD" stroke="#64A8D9" stroke-width="1.6"/>
      <path d="M3 25 Q10 22 17 25 T31 25 V30 C31 31 30 31.5 29 31.5 H5 C4 31.5 3 31 3 30 Z" fill="#B5DDF7"/>
      ${critters[variant % 3]}
    </svg>
  `;
}

function renderTicketSVG(size = 26) {
  return `
    <svg viewBox="0 0 38 28" width="${Math.round(size * 1.32)}" height="${size}" aria-hidden="true">
      <path d="M4 3 H34 C35.5 3 36 4 36 5.5 V10.5 A3.5 3.5 0 0 0 36 17.5 V22.5 C36 24 35.5 25 34 25 H4 C2.5 25 2 24 2 22.5 V17.5 A3.5 3.5 0 0 0 2 10.5 V5.5 C2 4 2.5 3 4 3 Z" fill="#F8E4AF" stroke="#C59233" stroke-width="1.6"/>
      <line x1="12" y1="5" x2="12" y2="23" stroke="#C59233" stroke-width="1.2" stroke-dasharray="2.2 2"/>
      <polygon points="24,8 25.7,12 30,12.3 26.7,15 27.7,19.2 24,17 20.3,19.2 21.3,15 18,12.3 22.3,12" fill="#D58E1E"/>
    </svg>
  `;
}

function renderStarCardSVG(size = 26) {
  return `
    <svg viewBox="0 0 32 34" width="${Math.round(size * 0.94)}" height="${size}" aria-hidden="true">
      <rect x="2" y="2" width="28" height="30" rx="6" fill="#E5F1FC" stroke="#7BAFD9" stroke-width="1.6"/>
      <polygon points="16,8 18.6,13.6 24.8,14.3 20.2,18.4 21.4,24.5 16,21.4 10.6,24.5 11.8,18.4 7.2,14.3 13.4,13.6" fill="#F2B830" stroke="#C68714" stroke-width="0.9"/>
    </svg>
  `;
}

function renderBumperCarSVG() {
  return `
    <svg viewBox="0 0 200 124" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="bcBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F7FAFC"/>
          <stop offset="100%" stop-color="#E7EEF5"/>
        </linearGradient>
        <linearGradient id="bcBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#A6F52B"/>
          <stop offset="55%" stop-color="#5CD11D"/>
          <stop offset="100%" stop-color="#2D8C14"/>
        </linearGradient>
      </defs>
      <rect width="200" height="124" fill="url(#bcBg)"/>
      <!-- Floor shadow -->
      <ellipse cx="100" cy="105" rx="74" ry="11" fill="#1C2938" opacity="0.16"/>
      <!-- Pole -->
      <line x1="158" y1="10" x2="152" y2="62" stroke="#536374" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="158" cy="12" r="4" fill="#F2B734"/>
      <!-- Rubber bumper ring -->
      <path d="M26 85 C26 71 58 64 102 64 C146 64 174 71 174 85 C174 99 146 107 100 107 C54 107 26 99 26 85 Z" fill="#232B34"/>
      <path d="M32 84 C32 74 60 68 100 68 C140 68 168 74 168 84" fill="none" stroke="#45515E" stroke-width="2.5"/>
      <!-- Green sports body -->
      <path d="M36 82 C36 62 56 46 86 44 L108 38 C126 36 146 44 156 58 L164 78 C154 88 128 92 100 92 C68 92 44 88 36 82 Z" fill="url(#bcBody)" stroke="#236E10" stroke-width="1.6"/>
      <!-- Cockpit & seat -->
      <ellipse cx="110" cy="54" rx="26" ry="12" fill="#1E2833"/>
      <path d="M114 40 C124 38 134 45 134 55 L118 57 Z" fill="#32404E"/>
      <!-- Steering wheel -->
      <line x1="88" y1="56" x2="96" y2="42" stroke="#1E2833" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="96" cy="40" rx="10" ry="4" fill="none" stroke="#1E2833" stroke-width="3"/>
      <!-- Racing stripes & headlights -->
      <path d="M44 74 L76 62 L84 68 L52 80 Z" fill="#E8FF7A" opacity="0.88"/>
      <ellipse cx="52" cy="70" rx="8" ry="4.5" fill="#4BE0FF" stroke="#1A5C75" stroke-width="1.2"/>
      <ellipse cx="82" cy="78" rx="9" ry="4.2" fill="#4BE0FF" stroke="#1A5C75" stroke-width="1.2"/>
    </svg>
  `;
}

function renderCarouselSVG() {
  return `
    <svg viewBox="0 0 200 124" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="crSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E3050"/>
          <stop offset="100%" stop-color="#3C4E73"/>
        </linearGradient>
        <linearGradient id="crRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F7CF6F"/>
          <stop offset="100%" stop-color="#C88725"/>
        </linearGradient>
      </defs>
      <rect width="200" height="124" fill="url(#crSky)"/>
      <!-- Soft warm glow -->
      <ellipse cx="100" cy="72" rx="76" ry="44" fill="#FFD97D" opacity="0.22"/>
      <!-- Carousel spire & scalloped canopy -->
      <polygon points="100,6 105,18 95,18" fill="#FFE08A"/>
      <path d="M100 14 L176 42 H24 Z" fill="url(#crRoof)" stroke="#9A6213" stroke-width="1.4"/>
      <path d="M100 14 L144 42 H56 Z" fill="#D94B4B" opacity="0.85"/>
      <path d="M100 14 L118 42 H82 Z" fill="#FCE29C"/>
      <!-- Scalloped trim with lights -->
      <rect x="24" y="42" width="152" height="10" rx="3" fill="#B5741B" stroke="#FCE29C" stroke-width="1"/>
      <g fill="#FFF5C8">
        <circle cx="36" cy="47" r="2.2"/><circle cx="56" cy="47" r="2.2"/><circle cx="76" cy="47" r="2.2"/>
        <circle cx="96" cy="47" r="2.2"/><circle cx="116" cy="47" r="2.2"/><circle cx="136" cy="47" r="2.2"/>
        <circle cx="156" cy="47" r="2.2"/><circle cx="168" cy="47" r="2.2"/>
      </g>
      <!-- Center column & brass poles -->
      <rect x="86" y="52" width="28" height="50" fill="#F2D186" stroke="#A66D1D" stroke-width="1.2"/>
      <line x1="48" y1="52" x2="48" y2="100" stroke="#F6D078" stroke-width="2.5"/>
      <line x1="72" y1="52" x2="72" y2="100" stroke="#F6D078" stroke-width="2.5"/>
      <line x1="128" y1="52" x2="128" y2="100" stroke="#F6D078" stroke-width="2.5"/>
      <line x1="152" y1="52" x2="152" y2="100" stroke="#F6D078" stroke-width="2.5"/>
      <!-- Carousel horses -->
      <g>
        <ellipse cx="48" cy="79" rx="13" ry="6.5" fill="#FFFDF7" stroke="#C59C57" stroke-width="1.1"/>
        <circle cx="59" cy="72" r="4.2" fill="#FFFDF7" stroke="#C59C57" stroke-width="1.1"/>
        <rect x="44" y="74" width="8" height="5" rx="2" fill="#D94B4B"/>
      </g>
      <g>
        <ellipse cx="152" cy="76" rx="13" ry="6.5" fill="#FFF7E2" stroke="#C59C57" stroke-width="1.1"/>
        <circle cx="141" cy="69" r="4.2" fill="#FFF7E2" stroke="#C59C57" stroke-width="1.1"/>
        <rect x="148" y="71" width="8" height="5" rx="2" fill="#3B82C4"/>
      </g>
      <g>
        <ellipse cx="100" cy="84" rx="16" ry="7.5" fill="#FFFDF7" stroke="#C59C57" stroke-width="1.2"/>
        <circle cx="114" cy="76" r="4.6" fill="#FFFDF7" stroke="#C59C57" stroke-width="1.2"/>
        <rect x="95" y="79" width="10" height="5.5" rx="2" fill="#E39B2B"/>
      </g>
      <!-- Platform base -->
      <rect x="20" y="99" width="160" height="12" rx="5" fill="#C98A28" stroke="#FFE29A" stroke-width="1.3"/>
      <rect x="14" y="110" width="172" height="8" rx="4" fill="#8C5814"/>
    </svg>
  `;
}

function renderRmbNoteSVG() {
  return `
    <svg viewBox="0 0 92 50" width="82" height="45" aria-hidden="true">
      <rect x="2" y="2" width="88" height="46" rx="6" fill="#FBE4E7" stroke="#D1586A" stroke-width="1.8"/>
      <rect x="7" y="7" width="78" height="36" rx="4" fill="none" stroke="#E08B97" stroke-width="1" stroke-dasharray="3 2"/>
      <circle cx="24" cy="25" r="11" fill="#F3C3CA" stroke="#D1586A" stroke-width="1.2"/>
      <text x="24" y="29.5" text-anchor="middle" font-size="13" font-weight="800" fill="#B23247">¥</text>
      <text x="60" y="27" text-anchor="middle" font-size="16" font-weight="900" fill="#B23247" font-family="ui-rounded, sans-serif">100</text>
      <text x="60" y="38.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#9E4252">人民币</text>
    </svg>
  `;
}

function renderUsdNoteSVG() {
  return `
    <svg viewBox="0 0 92 50" width="82" height="45" aria-hidden="true">
      <rect x="2" y="2" width="88" height="46" rx="6" fill="#E3F2E7" stroke="#3D8A5A" stroke-width="1.8"/>
      <rect x="7" y="7" width="78" height="36" rx="4" fill="none" stroke="#7AB88F" stroke-width="1" stroke-dasharray="3 2"/>
      <circle cx="24" cy="25" r="11" fill="#C2E3CC" stroke="#3D8A5A" stroke-width="1.2"/>
      <text x="24" y="29.5" text-anchor="middle" font-size="13" font-weight="800" fill="#1F683D">$</text>
      <text x="60" y="27" text-anchor="middle" font-size="16" font-weight="900" fill="#1F683D" font-family="ui-rounded, sans-serif">14</text>
      <text x="60" y="38.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#317049">美元</text>
    </svg>
  `;
}

function renderGemSVG(size = 24) {
  return `
    <svg viewBox="0 0 28 32" width="${Math.round(size * 0.88)}" height="${size}" aria-hidden="true">
      <polygon points="14,2 25,16 14,30 3,16" fill="#77AFD9" stroke="#3D78A8" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="14,2 21,16 14,16" fill="#AED4F2" opacity="0.8"/>
      <polygon points="14,2 7,16 14,30 3,16" fill="#5D99C9" opacity="0.5"/>
    </svg>
  `;
}

function renderMedalTokenSVG(tier = 'bronze', size = 26) {
  const palette = {
    bronze: { fill: '#BD844D', stroke: '#87572A', star: '#FFF7E8' },
    silver: { fill: '#B5C0CC', stroke: '#7A8899', star: '#FFFFFF' },
    gold: { fill: '#E8BC4B', stroke: '#B0811D', star: '#FFFDF0' }
  }[tier] || { fill: '#BD844D', stroke: '#87572A', star: '#FFF7E8' };
  return `
    <svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="1.8"/>
      <circle cx="16" cy="16" r="10.2" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1"/>
      <polygon points="16,7.8 18.4,13 24,13.6 19.8,17.4 20.9,23 16,20.2 11.1,23 12.2,17.4 8,13.6 13.6,13" fill="${palette.star}"/>
    </svg>
  `;
}

/* ============================================================================
   MAIN LESSON MOUNTER
   ============================================================================ */

export function mountUnit3Lesson2Duihuan(container, ctx) {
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

    // Step 0: 环保回收站（12 塑料瓶，每次选 4 个换 3 张卡）
    s0DoneIdx: [], // bottle indices 0..11 already redeemed
    s0SelIdx: [],  // currently selected indices (up to 4)
    s0Logs: [],    // [{ groupNo, cards: 3 }]
    s0Inputs: { groups: '', cards: '' },

    // Step 1: 明信片集市（表格填空）
    s1Inputs: { g2: '', g3: '' },

    // Step 2: 游乐园兑换（目标 10 张纪念卡反向推算）
    s2Inputs: { groups: '', tickets: '' },

    // Step 3: 商场积分（碰碰车 & 旋转木马）
    s3Inputs: { bumper: '', carousel: '' },

    // Step 4: ② 理知识（词块填空：相同 / 除法 / 乘法）
    s4Slots: [null, null, null],
    s4FocusSlot: 0,

    // Step 5: ③ 做练习 1/3 — 旅行换汇
    s5Inputs: { usd: '', rmb: '' },
    s5HintOpen: false,

    // Step 6: ③ 做练习 2/3 — 绿色公益
    s6Inputs: { trees: '', kwh: '' },
    s6HintOpen: false,

    // Step 7: ③ 做练习 3/3 — 赫尔墨斯宝物兑换机
    s7Inputs: { gold: '', remGem: '', remBronze: '', needGem: '' },
    s7SimOpen: false,
    s7SimStage: 0 // 0=95碎片, 1=已换铜, 2=已换银, 3=已换金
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
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();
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
    spawnBurst(w * 0.5, h * 0.42, 70, 1.35);
    animTimers.push(setTimeout(() => spawnBurst(w * 0.22, h * 0.55, 42, 0.9), 260));
    animTimers.push(setTimeout(() => spawnBurst(w * 0.78, h * 0.55, 42, 0.9), 480));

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
          <h3>📖 本课笔记 · 兑换卡片</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;color:#273447;line-height:1.62;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 核心规律 · 兑换规则不变，变的是“组数”</div>
            <div>• 按照固定规则兑换时，两种物品的数量会扩大<strong>相同的倍数</strong>。</div>
            <div>• <strong>两步口诀：</strong>先用<strong>除法</strong>算出一共要兑换几组，再用<strong>乘法</strong>算出另一种物品的数量。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 三种常用方法（按题选用）</div>
            <div>• <strong>画图法：</strong>把物品按兑换规则分组（如 12 瓶每 4 瓶分一组）。</div>
            <div>• <strong>表格法：</strong>列表记录 1 组、2 组、3 组的数量变化，一眼看出倍数。</div>
            <div>• <strong>计算法：</strong>已知现有量顺推，或已知目标量倒推，先求组数再求数量。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">3. 多级兑换小贴士</div>
            <div>遇到连续多级兑换（如 碎片→铜→银→金）时，<strong>逐级除法求商和余数</strong>，每一级凑不够一组的余数都要保留在当前层级哦！</div>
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

  function blankBtnHtml(key, val, { locked, checked, expected, isNext, minW = 54 }) {
    const isAct = local.activeBlankKey === key;
    let cls = val ? '' : 'is-empty';
    if (checked) cls = String(val).trim() === String(expected) ? 'is-correct' : 'is-wrong';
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
     STEP 1 (index 0): 环保回收站 · 理解按组兑换（12 瓶每 4 瓶换 3 张卡）
     ========================================================================== */
  function renderStep0EcoRecycle(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const doneSet = new Set(local.s0DoneIdx);
    const selSet = new Set(local.s0SelIdx);
    const allRedeemed = local.s0Logs.length >= 3;
    const canRedeemNow = !locked && selSet.size === 4;
    const totalCards = local.s0Logs.reduce((acc, r) => acc + r.cards, 0);
    const inp = local.s0Inputs;

    let nextKey = null;
    if (allRedeemed && !checked && !locked && !local.activeBlankKey) {
      if (!inp.groups) nextKey = 's0g';
      else if (!inp.cards) nextKey = 's0c';
    }

    const bottlesHtml = Array.from({ length: 12 }, (_, idx) => {
      const isDone = doneSet.has(idx);
      const isSel = selSet.has(idx);
      return `
        <button class="ex-bottle-btn ${isDone ? 'is-done' : (isSel ? 'is-sel' : '')}" data-btl="${idx}" type="button" ${locked || isDone ? 'disabled' : ''} aria-label="塑料瓶 ${idx + 1}">
          ${renderBottleSVG(30, isDone)}
        </button>
      `;
    }).join('');

    const logsHtml = local.s0Logs.map((log, i) => `
      <div class="ex-log-row">
        <span>第 ${i + 1} 组：4 个塑料瓶 → 3 张海洋动物卡片</span>
        <span style="display:inline-flex;gap:3px;align-items:center;">
          ${renderOceanCardSVG(0, 22)}${renderOceanCardSVG(1, 22)}${renderOceanCardSVG(2, 22)}
        </span>
      </div>
    `).join('');

    const guideText = allRedeemed
      ? ''
      : (selSet.size === 4
        ? '已选好 4 个塑料瓶！点下方「兑换这一组」换 3 张卡片'
        : `点击塑料瓶选出 4 个一组（已选 ${selSet.size}/4），再点兑换`);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">海洋保护活动中，每回收 4 个塑料瓶，就可以兑换 3 张海洋动物卡片。${state.studentName} 回收了 12 个塑料瓶，一共可以兑换多少张卡片？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:10px;">
          <div class="ex-rule-bar">
            <div class="ex-rule-label">兑换规则：每 4 个塑料瓶 → 3 张海洋动物卡片</div>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              ${renderBottleSVG(26)}${renderBottleSVG(26)}${renderBottleSVG(26)}${renderBottleSVG(26)}
            </div>
            <span style="font-size:17px;font-weight:900;color:#9A6C22;">→</span>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              ${renderOceanCardSVG(0, 26)}${renderOceanCardSVG(1, 26)}${renderOceanCardSVG(2, 26)}
            </div>
          </div>

          ${!allRedeemed ? `
            <div style="text-align:center;">
              <span class="duo-blink-red-tip" style="display:inline-block;">${guideText}</span>
            </div>
          ` : ''}

          <div class="ex-bottle-grid">${bottlesHtml}</div>

          ${!allRedeemed ? `
            <button class="ex-action-bar ${canRedeemNow ? 'is-ready' : ''}" id="btn-s0-redeem" type="button" ${canRedeemNow ? '' : 'disabled'}>
              ${canRedeemNow ? '✓ 兑换这一组（+3 张卡片）' : `兑换这一组（先选满 4 个塑料瓶：${selSet.size}/4）`}
            </button>
          ` : ''}

          <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:700;color:#5D6A7D;">
            <span>已兑换 <strong class="num-font" style="color:#16365C;">${local.s0Logs.length}</strong> 组</span>
            <div style="display:flex;align-items:center;gap:10px;">
              <span>获得 <strong class="num-font" style="color:#1E7549;">${totalCards}</strong> 张卡片</span>
              ${local.s0Logs.length > 0 && !locked ? `<button id="btn-s0-reset" type="button" style="font-size:12px;color:#8D6523;font-weight:700;padding:2px 6px;border-radius:6px;background:#F7EFE0;">↺ 重置</button>` : ''}
            </div>
          </div>

          ${logsHtml ? `<div class="ex-log-list">${logsHtml}</div>` : ''}
        </div>

        ${allRedeemed ? `
          <div class="duo-method-card" style="gap:9px;border-color:#DFCFAF;">
            <div class="duo-method-head">
              <span class="duo-method-title">想一想 · 用算式记录你的兑换过程</span>
            </div>
            <div class="${(!inp.groups || !inp.cards) && !checked ? 'duo-blink-red-tip' : ''}" style="font-size:13px;font-weight:800;color:#C93B2B;line-height:1.45;text-align:left;${(!inp.groups || !inp.cards) && !checked ? 'display:block;border-radius:10px;padding:6px 10px;' : ''}">
              12 个塑料瓶全部兑换完成啦！把刚才的操作过程填成算式吧：
            </div>
            <div style="display:flex;flex-direction:column;gap:9px;font-size:15px;font-weight:700;color:#172B46;">
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                <span>一共兑换了：<span class="num-font">12 ÷ 4 =</span></span>
                ${blankBtnHtml('s0g', inp.groups, { locked, checked, expected: '3', isNext: nextKey === 's0g' })}
                <span>组</span>
              </div>
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                <span>一共获得卡片：<span class="num-font">3 × 3 =</span></span>
                ${blankBtnHtml('s0c', inp.cards, { locked, checked, expected: '9', isNext: nextKey === 's0c' })}
                <span>张</span>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-btl]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(b.dataset.btl);
        if (doneSet.has(idx)) return;
        audio.tap();
        const pos = local.s0SelIdx.indexOf(idx);
        if (pos >= 0) {
          local.s0SelIdx.splice(pos, 1);
        } else if (local.s0SelIdx.length < 4) {
          local.s0SelIdx.push(idx);
        }
        render();
      });
    });

    mainEl.querySelector('#btn-s0-redeem')?.addEventListener('click', () => {
      if (local.s0SelIdx.length !== 4 || locked) return;
      audio.chime();
      local.s0DoneIdx.push(...local.s0SelIdx);
      local.s0SelIdx = [];
      local.s0Logs.push({ groupNo: local.s0Logs.length + 1, cards: 3 });
      render();
    });

    mainEl.querySelector('#btn-s0-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s0DoneIdx = [];
      local.s0SelIdx = [];
      local.s0Logs = [];
      local.s0Inputs = { groups: '', cards: '' };
      local.feedback = null;
      render();
    });

    const isReady = () => allRedeemed && Boolean(inp.groups.trim() && inp.cards.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.groups.trim() === '3' && inp.cards.trim() === '9';
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太棒了！你彻底体验了“按组兑换”！',
          msg: '12 个塑料瓶每 4 个为 1 组：12 ÷ 4 = 3（组）；每组换 3 张卡片，3 × 3 = 9（张）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的数字哦',
          msg: '看看上面的兑换记录：12 个塑料瓶一共分成了几组？每组换 3 张，合起来一共有几张卡片？'
        };
      }
      render();
    };

    if (allRedeemed) {
      bindKeypadBlank(mainEl, 's0g', () => local.s0Inputs.groups, (v) => { local.s0Inputs.groups = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
      bindKeypadBlank(mainEl, 's0c', () => local.s0Inputs.cards, (v) => { local.s0Inputs.cards = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    }

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 2 (index 1): 明信片集市 · 表格填空发现倍数关系（5 动物 → 2 风景，15 → 6）
     ========================================================================== */
  function renderStep1PostcardTable(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s1Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.g2) nextKey = 's1g2';
      else if (!inp.g3) nextKey = 's1g3';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校举办明信片交换活动，每 5 张动物明信片可以换 2 张风景明信片。${state.studentName} 有 15 张动物明信片，可以换多少张风景明信片？</h1>

      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card" style="gap:9px;">
          <div class="duo-method-head">
            <span class="duo-method-title">完成兑换记录表，观察数量变化</span>
          </div>
          <table class="ex-table" aria-label="明信片兑换记录表">
            <thead>
              <tr>
                <th>兑换组数</th>
                <th>动物明信片</th>
                <th>风景明信片</th>
              </tr>
            </thead>
            <tbody class="num-font">
              <tr>
                <td style="font-weight:800;color:#173257;">1 组</td>
                <td>5 张</td>
                <td style="font-weight:800;color:#1F6E47;">2 张</td>
              </tr>
              <tr>
                <td style="font-weight:800;color:#173257;">2 组</td>
                <td>10 张</td>
                <td>
                  ${blankBtnHtml('s1g2', inp.g2, { locked, checked, expected: '4', isNext: nextKey === 's1g2', minW: 50 })}
                  <span style="font-size:13px;font-weight:700;color:#394A60;">张</span>
                </td>
              </tr>
              <tr>
                <td style="font-weight:800;color:#173257;">3 组</td>
                <td>15 张</td>
                <td>
                  ${blankBtnHtml('s1g3', inp.g3, { locked, checked, expected: '6', isNext: nextKey === 's1g3', minW: 50 })}
                  <span style="font-size:13px;font-weight:700;color:#394A60;">张</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        ${locked ? `
          <div class="duo-method-card" style="background:#FBF7EE;border-color:#DFCFAF;gap:6px;">
            <div class="duo-method-head">
              <span class="duo-method-title">✦ 对比一下：计算法更快捷！</span>
            </div>
            <div style="font-size:13.5px;color:#273447;line-height:1.6;">
              • <strong>表格法：</strong>1 组 → 2 组 → 3 组，组数扩大几倍，两种明信片都扩大相同倍数。<br>
              • <strong>计算法：</strong>先求组数 <strong class="num-font">15 ÷ 5 = 3（组）</strong>，再算总数 <strong class="num-font">2 × 3 = 6（张）</strong>（数字很大时直接算更快哦！）
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const isReady = () => Boolean(inp.g2.trim() && inp.g3.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.g2.trim() === '4' && inp.g3.trim() === '6';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 表格填得完全正确！可以换 6 张！',
          msg: '看看上面多出来的「计算法」：15 ÷ 5 = 3（组），2 × 3 = 6（张），比逐行列表更快捷！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再观察一下组数的倍数变化哦',
          msg: '1 组能换 2 张风景明信片，那 2 组、3 组分别是 1 组的几倍呢？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's1g2', () => local.s1Inputs.g2, (v) => { local.s1Inputs.g2 = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's1g3', () => local.s1Inputs.g3, (v) => { local.s1Inputs.g3 = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 3 (index 2): 游乐园兑换 · 反向推算（3 奖券 → 2 纪念卡，目标 10 张 → 需 15 奖券）
     ========================================================================== */
  function renderStep2AmusementReverse(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s2Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.groups) nextKey = 's2g';
      else if (!inp.tickets) nextKey = 's2t';
    }

    const starsHtml = Array.from({ length: 10 }, () => `
      <div class="ex-star-tile">${renderStarCardSVG(26)}</div>
    `).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">游乐园规定，每 3 张奖券可以兑换 2 张纪念卡。${state.studentName} 想兑换 10 张纪念卡，需要准备多少张奖券？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="gap:10px;">
          <div class="ex-rule-bar">
            <div class="ex-rule-label">兑换规则：每 3 张奖券 → 2 张纪念卡</div>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              ${renderTicketSVG(22)}${renderTicketSVG(22)}${renderTicketSVG(22)}
            </div>
            <span style="font-size:17px;font-weight:900;color:#9A6C22;">→</span>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              ${renderStarCardSVG(24)}${renderStarCardSVG(24)}
            </div>
          </div>

          <div style="font-size:13px;font-weight:800;color:#173257;">兑换目标：10 张纪念卡</div>
          <div class="ex-star-grid">${starsHtml}</div>
        </div>

        <div class="duo-method-card" style="gap:9px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14.5px;font-weight:700;color:#172B46;">
            <span>① 一共需要兑换几组？</span>
            <span style="display:inline-flex;align-items:center;gap:5px;">
              ${blankBtnHtml('s2g', inp.groups, { locked, checked, expected: '5', isNext: nextKey === 's2g' })}
              <span>组</span>
            </span>
          </div>
          <div style="height:1px;background:#EFE7D8;"></div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14.5px;font-weight:700;color:#172B46;">
            <span>② 需要准备多少张奖券？</span>
            <span style="display:inline-flex;align-items:center;gap:5px;">
              ${blankBtnHtml('s2t', inp.tickets, { locked, checked, expected: '15', isNext: nextKey === 's2t' })}
              <span>张</span>
            </span>
          </div>
        </div>
      </div>
    `;

    const isReady = () => Boolean(inp.groups.trim() && inp.tickets.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.groups.trim() === '5' && inp.tickets.trim() === '15';
      recordStepResult(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 反向推算完全正确！需要 15 张奖券！',
          msg: '想得到 10 张纪念卡，每 2 张是一组：10 ÷ 2 = 5（组）；每组需要准备 3 张奖券，3 × 5 = 15（张）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '顺着目标倒推试一试哦',
          msg: '每组能换 2 张纪念卡，想换 10 张纪念卡需要几组？算出组数后，再想每组需要准备 3 张奖券。'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's2g', () => local.s2Inputs.groups, (v) => { local.s2Inputs.groups = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's2t', () => local.s2Inputs.tickets, (v) => { local.s2Inputs.tickets = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 4 (index 3): 商场积分 · 识别不同兑换规则（独立计算）
     ========================================================================== */
  function renderStep3MallPoints(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s3Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.bumper) nextKey = 's3b';
      else if (!inp.carousel) nextKey = 's3c';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">商场的亲子乐园可以使用会员积分兑换游乐项目门票，兑换规则如下。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="ex-ride-grid">
          <div class="ex-ride-card">
            <div class="ex-ride-art">${renderBumperCarSVG()}</div>
            <div class="ex-ride-info">
              <div class="ex-ride-name">碰碰车</div>
              <div class="ex-ride-rule num-font">9 积分 → 2 张票</div>
            </div>
          </div>
          <div class="ex-ride-card">
            <div class="ex-ride-art">${renderCarouselSVG()}</div>
            <div class="ex-ride-info">
              <div class="ex-ride-name">旋转木马</div>
              <div class="ex-ride-rule num-font">13 积分 → 3 张票</div>
            </div>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 用 27 积分，可以兑换多少张碰碰车票？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            ${blankBtnHtml('s3b', inp.bumper, { locked, checked, expected: '6', isNext: nextKey === 's3b' })}
            <span>张</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 想兑换 18 张旋转木马票，需要多少积分？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            ${blankBtnHtml('s3c', inp.carousel, { locked, checked, expected: '78', isNext: nextKey === 's3c' })}
            <span>积分</span>
          </div>
        </div>
      </div>
    `;

    const isReady = () => Boolean(inp.bumper.trim() && inp.carousel.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.bumper.trim() === '6' && inp.carousel.trim() === '78';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 规则识别精准，独立计算满分！',
          msg: '碰碰车：27 ÷ 9 × 2 = 6（张）；旋转木马：18 ÷ 3 × 13 = 78（积分）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '对照一下两张游乐项目卡片的规则哦',
          msg: '第 (1) 题先看 27 积分是 9 积分的几组；第 (2) 题先看 18 张票是 3 张票的几组，别把两条规则混用啦！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's3b', () => local.s3Inputs.bumper, (v) => { local.s3Inputs.bumper = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's3c', () => local.s3Inputs.carousel, (v) => { local.s3Inputs.carousel = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 5 (index 4): ② 理知识 · 我的兑换小秘诀（词块填空 + 3 种方法小图解）
     ========================================================================== */
  const SUMMARY_CHIPS = [
    { id: 'mul', text: '乘法' },
    { id: 'diff', text: '不同' },
    { id: 'div', text: '除法' },
    { id: 'same', text: '相同' }
  ];
  const SUMMARY_ANS = ['same', 'div', 'mul'];

  function renderStep4Summary(mainEl, footerEl) {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt" style="margin:6px 0 10px;">根据刚才的兑换经历，补全下面的规律</h1>
      <div class="duo-stage" style="gap:14px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span>按照固定规则兑换时，两种物品的数量扩大${renderSlot(0)}的倍数。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span>先用${renderSlot(1)}算出一共需要兑换几组。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span>再用${renderSlot(2)}算出另一种物品的数量。
          </div>
        </div>

        <div class="duo-word-bank">
          ${SUMMARY_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-chip="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>

        ${locked ? `
          <div class="duo-method-card" style="background:#FBF7EE;border-color:#DFCFAF;gap:8px;">
            <div class="duo-method-head">
              <span class="duo-method-title">✦ 本课学到的三种兑换方法（按题选用）</span>
            </div>
            <div class="ex-method-trio">
              <div class="ex-method-mini">
                <svg viewBox="0 0 48 32" width="44" height="30" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="24" rx="5" fill="#EAF4FC" stroke="#5A9AD1" stroke-dasharray="3 2"/>
                  <circle cx="9" cy="16" r="3" fill="#4693CC"/><circle cx="15" cy="16" r="3" fill="#4693CC"/>
                  <rect x="26" y="4" width="20" height="24" rx="5" fill="#EAF4FC" stroke="#5A9AD1" stroke-dasharray="3 2"/>
                  <circle cx="33" cy="16" r="3" fill="#4693CC"/><circle cx="39" cy="16" r="3" fill="#4693CC"/>
                </svg>
                <div style="font-size:12.5px;font-weight:800;color:#173257;">画图法</div>
                <div style="font-size:11px;color:#667080;line-height:1.35;">把物品按兑换规则分组</div>
              </div>
              <div class="ex-method-mini">
                <svg viewBox="0 0 48 32" width="44" height="30" aria-hidden="true">
                  <rect x="3" y="4" width="42" height="24" rx="4" fill="#FFF" stroke="#C9B288" stroke-width="1.4"/>
                  <line x1="3" y1="12" x2="45" y2="12" stroke="#C9B288"/>
                  <line x1="3" y1="20" x2="45" y2="20" stroke="#E5D9C0"/>
                  <line x1="18" y1="4" x2="18" y2="28" stroke="#E5D9C0"/>
                  <line x1="32" y1="4" x2="32" y2="28" stroke="#E5D9C0"/>
                </svg>
                <div style="font-size:12.5px;font-weight:800;color:#173257;">表格法</div>
                <div style="font-size:11px;color:#667080;line-height:1.35;">记录两种物品的数量变化</div>
              </div>
              <div class="ex-method-mini">
                <svg viewBox="0 0 48 32" width="44" height="30" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="22" rx="5" fill="#E8F5EE" stroke="#57A67B"/>
                  <text x="12" y="20" text-anchor="middle" font-size="13" font-weight="900" fill="#1F6F45">÷</text>
                  <path d="M22 16 H26" stroke="#9A6C22" stroke-width="1.8" stroke-linecap="round"/>
                  <rect x="27" y="5" width="18" height="22" rx="5" fill="#FDF3DC" stroke="#D49B38"/>
                  <text x="36" y="20" text-anchor="middle" font-size="13" font-weight="900" fill="#A06B14">×</text>
                </svg>
                <div style="font-size:12.5px;font-weight:800;color:#173257;">计算法</div>
                <div style="font-size:11px;color:#667080;line-height:1.35;">先求组数，再求兑换数量</div>
              </div>
            </div>
            <div style="font-size:11.5px;color:#6C7686;text-align:center;">不是三种方法都必须使用，可以根据题目灵活选择更合适的方法。</div>
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.slot);
        audio.tap();
        local.feedback = null;
        if (local.s4Slots[idx]) local.s4Slots[idx] = null;
        local.s4FocusSlot = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-chip]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.feedback = null;
        const cid = b.dataset.chip;
        let target = local.s4FocusSlot;
        if (target == null || target < 0 || local.s4Slots[target]) {
          target = local.s4Slots.findIndex((x) => !x);
        }
        if (target >= 0) {
          local.s4Slots[target] = cid;
          const next = local.s4Slots.findIndex((x) => !x);
          local.s4FocusSlot = next >= 0 ? next : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    renderFooter(footerEl, {
      ready: allFilled,
      onCheck: () => {
        const ok = slots.every((v, i) => v === SUMMARY_ANS[i]);
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 核心秘诀总结完成！已收录进笔记',
            msg: '兑换规则没变，变的是组数！先用除法求组数，再用乘法算数量，进入「③ 做练习」试试身手吧！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '有词块放错位置啦',
            msg: '点一下红框里的词块退回重放：想想两种物品扩大的倍数一样吗？算组数和算总数分别用哪种运算？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 6 (index 5): ③ 做练习 1/3 — 旅行换汇（模拟银行 100 RMB → 14 USD）
     ========================================================================== */
  function renderStep5Currency(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s5Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.usd) nextKey = 's5u';
      else if (!inp.rmb) nextKey = 's5r';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${state.studentName} 准备和家人出国旅行。假设银行每 100 元人民币可以兑换 14 美元，不考虑手续费。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="ex-bank-banner">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#F3D388;font-weight:800;">
            <span>🏛️ 银行外币兑换柜台</span>
            <span style="opacity:0.85;">模拟比例</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:12px;">
            ${renderRmbNoteSVG()}
            <span style="font-size:20px;font-weight:900;color:#F7D174;">⇌</span>
            ${renderUsdNoteSVG()}
          </div>
          <div style="text-align:center;font-size:11.5px;color:rgba(244,234,214,0.82);">每 100 元人民币 → 14 美元（题目设定模拟比例，不代表实际银行汇率）</div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 500 元人民币可以兑换多少美元？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            ${blankBtnHtml('s5u', inp.usd, { locked, checked, expected: '70', isNext: nextKey === 's5u' })}
            <span>美元</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 想兑换 42 美元，需要多少元人民币？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            ${blankBtnHtml('s5r', inp.rmb, { locked, checked, expected: '300', isNext: nextKey === 's5r' })}
            <span>元</span>
          </div>
        </div>
      </div>
    `;

    const isReady = () => Boolean(inp.usd.trim() && inp.rmb.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.usd.trim() === '70' && inp.rmb.trim() === '300';
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 外币兑换难不倒你！70 美元、300 元！',
          msg: '500 ÷ 100 = 5（组），14 × 5 = 70（美元）；42 ÷ 14 = 3（组），100 × 3 = 300（元）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的换算结果哦',
          msg: '记住两步秘诀：先分别算一算 500 元里有几个 100 元、42 美元里有几个 14 美元，再用组数去乘！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's5u', () => local.s5Inputs.usd, (v) => { local.s5Inputs.usd = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5r', () => local.s5Inputs.rmb, (v) => { local.s5Inputs.rmb = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 7 (index 6): ③ 做练习 2/3 — 绿色公益（2000km→3棵树，100度电→1棵树）
     ========================================================================== */
  function renderStep6EcoCharity(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s6Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.trees) nextKey = 's6t';
      else if (!inp.kwh) nextKey = 's6k';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">某社区举办绿色公益活动，居民可以通过绿色出行和节约用电，为社区争取植树奖励，由活动主办方负责植树。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="ex-ride-grid">
          <div class="duo-method-card" style="padding:10px;gap:7px;background:#EEF8F2;border-color:#C5E4D2;">
            <div style="font-size:13.5px;font-weight:800;color:#1A6340;">🚲 绿色出行</div>
            <img src="./assets/u3l2_eco_bike.jpg?v=133" alt="绿色出行骑行" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;display:block;" />
            <div style="font-size:11px;font-weight:700;color:#2E7D57;">步行、骑自行车等</div>
            <div style="font-size:11.5px;font-weight:700;color:#1F3128;line-height:1.4;white-space:nowrap;">团队每累计出行 <strong class="num-font">2000</strong>千米</div>
            <div style="border-top:1px solid #CBE7D7;padding-top:6px;font-size:13.5px;font-weight:800;color:#1A6C43;">主办方种植 <span class="num-font">3</span> 棵树</div>
          </div>
          <div class="duo-method-card" style="padding:10px;gap:7px;background:#FDF8EC;border-color:#EADAB5;">
            <div style="font-size:13.5px;font-weight:800;color:#8D5F16;">💡 节约用电</div>
            <img src="./assets/u3l2_eco_switch.jpg?v=133" alt="随手关灯节约用电" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;display:block;" />
            <div style="font-size:11px;font-weight:700;color:#9B6D21;">随手关灯、减少电器空转</div>
            <div style="font-size:11.5px;font-weight:700;color:#3A301F;line-height:1.4;white-space:nowrap;">社区每累计节约 <strong class="num-font">100</strong>度电</div>
            <div style="border-top:1px solid #ECE0C2;padding-top:6px;font-size:13.5px;font-weight:800;color:#9A6612;">主办方种植 <span class="num-font">1</span> 棵树</div>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 团队累计绿色出行 4000 千米，主办方可以为社区种植多少棵树？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            ${blankBtnHtml('s6t', inp.trees, { locked, checked, expected: '6', isNext: nextKey === 's6t' })}
            <span>棵</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 如果社区想通过节约用电获得 3 棵树的植树奖励，需要节约多少度电？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#182942;">
            ${blankBtnHtml('s6k', inp.kwh, { locked, checked, expected: '300', isNext: nextKey === 's6k' })}
            <span>度</span>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s6HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 倍数关系提示：(1) <strong>4000 千米</strong>是 <strong>2000 千米</strong>的几倍？树的数量也扩大相同的倍数；(2) 想捐 <strong>3 棵树</strong>是 <strong>1 棵树</strong>的几倍？节约用电量也扩大相同的倍数。</div>`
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

    const isReady = () => Boolean(inp.trees.trim() && inp.kwh.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.trees.trim() === '6' && inp.kwh.trim() === '300';
      recordStepResult(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 绿色公益达人！6 棵树、300 度电！',
          msg: '4000 ÷ 2000 = 2 倍，3 × 2 = 6（棵树）；3 ÷ 1 = 3 倍，100 × 3 = 300（度电）！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框对应的公益规则哦',
          msg: '先找准每道题对应上面哪张卡片，再看看数量扩大了几倍（需要帮助可以点上方提示哦）！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's6t', () => local.s6Inputs.trees, (v) => { local.s6Inputs.trees = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's6k', () => local.s6Inputs.kwh, (v) => { local.s6Inputs.kwh = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 8 (index 7): ③ 做练习 3/3 — 赫尔墨斯宝物兑换机（95 碎片多级兑换 + 余数）
     ========================================================================== */
  function renderStep7HermesMachine(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s7Inputs;
    const showSim = locked || local.s7SimOpen;
    const simStage = locked ? 3 : local.s7SimStage;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.gold) nextKey = 's7g';
      else if (!inp.remGem) nextKey = 's7rg';
      else if (!inp.remBronze) nextKey = 's7rb';
      else if (!inp.needGem) nextKey = 's7ng';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">赫尔墨斯开启了宝物兑换机，${state.studentName} 收集了 95 个宝石碎片，按以下规则兑换：</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="ex-tier-board">
          <div class="ex-tier-row">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="display:inline-flex;gap:2px;">${renderGemSVG(20)}${renderGemSVG(20)}${renderGemSVG(20)}</span>
              <span style="font-size:12.5px;font-weight:700;color:#475569;">3 个宝石碎片</span>
            </div>
            <span style="font-weight:900;color:#9A6C22;">→</span>
            <div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#7C4F23;white-space:nowrap;">
              ${renderMedalTokenSVG('bronze', 22)} 1 枚铜徽章
            </div>
          </div>
          <div class="ex-tier-row">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="display:inline-flex;gap:3px;">${renderMedalTokenSVG('bronze', 20)}${renderMedalTokenSVG('bronze', 20)}</span>
              <span style="font-size:12.5px;font-weight:700;color:#475569;">2 枚铜徽章</span>
            </div>
            <span style="font-weight:900;color:#9A6C22;">→</span>
            <div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#516072;white-space:nowrap;">
              ${renderMedalTokenSVG('silver', 22)} 1 枚银徽章
            </div>
          </div>
          <div class="ex-tier-row">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span style="display:inline-flex;gap:2px;">${renderMedalTokenSVG('silver', 18)}${renderMedalTokenSVG('silver', 18)}${renderMedalTokenSVG('silver', 18)}${renderMedalTokenSVG('silver', 18)}${renderMedalTokenSVG('silver', 18)}</span>
              <span style="font-size:12.5px;font-weight:700;color:#475569;">5 枚银徽章</span>
            </div>
            <span style="font-weight:900;color:#9A6C22;">→</span>
            <div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#9C6C11;white-space:nowrap;">
              ${renderMedalTokenSVG('gold', 22)} 1 枚金徽章
            </div>
          </div>
        </div>

        <div class="duo-method-card" style="gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;font-weight:700;color:#172B46;">
            <span>(1) 最多可以兑换几枚金徽章？</span>
            <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
              ${blankBtnHtml('s7g', inp.gold, { locked, checked, expected: '3', isNext: nextKey === 's7g', minW: 48 })}
              <span>枚</span>
            </span>
          </div>

          <div style="height:1px;background:#EFE7D8;"></div>

          <div style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:700;color:#172B46;">
            <div>(2) 每一级都尽可能兑换后，还剩下多少？</div>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
              <span>剩</span>
              ${blankBtnHtml('s7rg', inp.remGem, { locked, checked, expected: '2', isNext: nextKey === 's7rg', minW: 46 })}
              <span>个宝石碎片、</span>
              ${blankBtnHtml('s7rb', inp.remBronze, { locked, checked, expected: '1', isNext: nextKey === 's7rb', minW: 46 })}
              <span>枚铜徽章</span>
            </div>
          </div>

          <div style="height:1px;background:#EFE7D8;"></div>

          <div style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:700;color:#172B46;">
            <div>(3) 如果想兑换 4 枚金徽章，至少还需要收集几个宝石碎片？</div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span>至少还需</span>
              ${blankBtnHtml('s7ng', inp.needGem, { locked, checked, expected: '25', isNext: nextKey === 's7ng', minW: 52 })}
              <span>个宝石碎片</span>
            </div>
          </div>
        </div>

        ${showSim ? `
          <div class="ex-sim-panel">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:13px;font-weight:800;color:#8A5F1B;">🔮 ${locked ? '多级兑换全过程回放' : '宝物兑换模拟器（分步验证）'}</span>
              ${!locked && simStage > 0 ? `<button id="btn-s7-sim-reset" type="button" style="font-size:11.5px;font-weight:700;color:#8A5F1B;background:#FFF;border:1px solid #DFCFAF;border-radius:7px;padding:2px 8px;">重置</button>` : ''}
            </div>

            <div class="ex-sim-step ${simStage >= 1 ? 'is-lit' : ''}">
              <span><strong>第 1 级（碎片→铜）：</strong><span class="num-font">95 ÷ 3</span></span>
              ${simStage >= 1
                ? `<span class="num-font" style="font-weight:800;color:#1A6540;">31 铜 · 余 2 碎片</span>`
                : `<button class="duo-zero-toggle" id="btn-s7-sim-1" type="button">点击兑换铜徽章</button>`}
            </div>

            ${simStage >= 1 ? `
              <div class="ex-sim-step ${simStage >= 2 ? 'is-lit' : ''}">
                <span><strong>第 2 级（铜→银）：</strong><span class="num-font">31 ÷ 2</span></span>
                ${simStage >= 2
                  ? `<span class="num-font" style="font-weight:800;color:#1A6540;">15 银 · 余 1 铜</span>`
                  : `<button class="duo-zero-toggle" id="btn-s7-sim-2" type="button">点击兑换银徽章</button>`}
              </div>
            ` : ''}

            ${simStage >= 2 ? `
              <div class="ex-sim-step ${simStage >= 3 ? 'is-lit' : ''}">
                <span><strong>第 3 级（银→金）：</strong><span class="num-font">15 ÷ 5</span></span>
                ${simStage >= 3
                  ? `<span class="num-font" style="font-weight:800;color:#9C6C11;">3 金 · 余 0 银</span>`
                  : `<button class="duo-zero-toggle" id="btn-s7-sim-3" type="button">点击兑换金徽章</button>`}
              </div>
            ` : ''}

            ${simStage >= 3 ? `
              <div style="font-size:12px;color:#475569;line-height:1.5;padding-top:2px;">
                ✦ <strong>小发现：</strong>1 枚金徽章 = <span class="num-font">5×2×3 = 30</span> 个碎片；换 4 枚金徽章共需 <span class="num-font">4×30 = 120</span> 个碎片，已有 95 个，还差 <span class="num-font">120 − 95 = 25</span> 个！
              </div>
            ` : ''}
          </div>
        ` : `
          <div style="text-align:center;">
            <button id="btn-s7-open-sim" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:5px 14px;border-radius:999px;background:#FFF8EA;border:1px solid #E2CCA2;">🔮 遇到困难？打开兑换模拟器验证</button>
          </div>
        `}
      </div>
    `;

    mainEl.querySelector('#btn-s7-open-sim')?.addEventListener('click', () => {
      audio.tap();
      local.s7SimOpen = true;
      render();
    });
    mainEl.querySelector('#btn-s7-sim-1')?.addEventListener('click', () => {
      audio.chime();
      local.s7SimStage = 1;
      render();
    });
    mainEl.querySelector('#btn-s7-sim-2')?.addEventListener('click', () => {
      audio.chime();
      local.s7SimStage = 2;
      render();
    });
    mainEl.querySelector('#btn-s7-sim-3')?.addEventListener('click', () => {
      audio.chime();
      local.s7SimStage = 3;
      render();
    });
    mainEl.querySelector('#btn-s7-sim-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s7SimStage = 0;
      render();
    });

    const isReady = () => Boolean(inp.gold.trim() && inp.remGem.trim() && inp.remBronze.trim() && inp.needGem.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.gold.trim() === '3'
        && inp.remGem.trim() === '2'
        && inp.remBronze.trim() === '1'
        && inp.needGem.trim() === '25';
      recordStepResult(7, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.s7SimOpen = true;
        local.s7SimStage = 3;
        local.feedback = {
          ok: true,
          head: '⚡ 太厉害了！攻克赫尔墨斯多级兑换机！',
          msg: '95 碎片 → 31 铜余 2 碎片 → 15 银余 1 铜 → 3 金徽章！换 4 金需 120 碎片，还差 25 个！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再核对一下红框里的结果哦',
          msg: '试着逐级计算：先算 95 个碎片能换几枚铜徽章、余几个碎片；再把铜徽章换银徽章、银徽章换金徽章（也可以点上方模拟器验证）！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's7g', () => local.s7Inputs.gold, (v) => { local.s7Inputs.gold = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7rg', () => local.s7Inputs.remGem, (v) => { local.s7Inputs.remGem = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7rb', () => local.s7Inputs.remBronze, (v) => { local.s7Inputs.remBronze = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7ng', () => local.s7Inputs.needGem, (v) => { local.s7Inputs.needGem = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     VICTORY SCREEN — Dark Mount Olympus Backdrop + Frosted Card + Twin Card Medal
     ========================================================================== */
  function finishLessonVictory() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete?.({
      templeId: 't03',
      lessonId: 't03-l2',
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
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.webp?v=133');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('card', 'u3l2')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第三单元第 02 课通关 · 《兑换卡片》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《兑换卡片》学例题 · 理知识 · 做练习 8 关全通！</p>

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
              <div class="duo-topbar-lesson">第2课 · 兑换卡片</div>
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
      case 0: renderStep0EcoRecycle(mainEl, footerEl); break;
      case 1: renderStep1PostcardTable(mainEl, footerEl); break;
      case 2: renderStep2AmusementReverse(mainEl, footerEl); break;
      case 3: renderStep3MallPoints(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5Currency(mainEl, footerEl); break;
      case 6: renderStep6EcoCharity(mainEl, footerEl); break;
      case 7: renderStep7HermesMachine(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  const session = createLessonSession({
    lessonId: 't03-l2',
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
