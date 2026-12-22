// 第四单元 第2课：捕食范围（星象几何殿 · 乌拉尼亚守护，t05-l2）
// V2.0 Redesign per Unit 4 Mandatory Standards:
// - Increase mathematical thinking depth, minimize operational friction (zero mode-switch buttons!)
// - Auto-advancing prominent step banners ("第一步：……" / "第二步：……") with single-target breathing cues
// - Unified realistic 2D school drafting compass, single-frame canvas + bottom 撤销/重画 + pan-y smooth scrolling
// - Real character art (chameleon, mosquitoes, garden sprinkler, flowers) strictly sharing math coordinates

import { audio } from '../audio.js?v=165';
import { createLessonSession } from '../lesson-session.js?v=165';
import {
  createEmptyCRState,
  mountCompassRuler,
  buildRealisticCompassInnerSVG,
  hasFullCircle,
  hasArcCoveringAngles
} from '../compass-ruler.js?v=165';
import {
  renderLessonShell,
  renderFooterBar,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=165';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">用圆弧判断捕食范围与边界</span>',
  '★ 知识点 2：<span class="kp-text-gold">用同一圆规开口比较不同方向距离</span>',
  '★ 知识点 3：<span class="kp-text-gold">用圆规直接比较线段长短</span>',
  '★ 知识点 4：<span class="kp-text-gold">画完整圆确定实际覆盖范围</span>',
  '★ 理知识：<span class="kp-text-gold">圆规开口与距离规律</span>',
  '★ 做练习 · 横竖线段比较（<span class="kp-text-gold">破除视觉错觉</span>）',
  '★ 做练习 · 三个观测站（<span class="kp-text-gold">比较三条线段</span>）',
  '★ 做练习 · 校园 Wi-Fi 覆盖（<span class="kp-text-gold">两圆重叠范围</span>）'
];

/* ============================================================================
   SHARED FLAT VECTOR ART HELPERS (Mathematically anchored at exact coordinates)
   ============================================================================ */
function svgArc(cx, cy, r, startDeg, endDeg) {
  const sRad = (startDeg * Math.PI) / 180;
  const eRad = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(sRad);
  const y1 = cy + r * Math.sin(sRad);
  const x2 = cx + r * Math.cos(eRad);
  const y2 = cy + r * Math.sin(eRad);
  const span = Math.abs(endDeg - startDeg);
  const large = span > 180 ? 1 : 0;
  const sweep = endDeg >= startDeg ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${large} ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

// Cute flat green chameleon whose exact mouth tip sits at (mouthX, mouthY)
function svgChameleon(mouthX, mouthY, { facing = 'right', scale = 1, tongueLen = 0, label = '' } = {}) {
  const sx = facing === 'left' ? -scale : scale;
  const labelY = mouthY + 31 * scale;
  const bodyCenterOffset = facing === 'left' ? 24 * scale : -24 * scale;
  return `
    <g pointer-events="none">
      ${tongueLen > 0 ? `<line x1="${mouthX}" y1="${mouthY}" x2="${mouthX + (facing === 'left' ? -tongueLen : tongueLen)}" y2="${mouthY}" stroke="#C95A52" stroke-width="4" stroke-linecap="round"/>` : ''}
      <g transform="translate(${mouthX.toFixed(1)},${mouthY.toFixed(1)}) scale(${sx},${scale})">
        <!-- Curled tail -->
        <path d="M -42 2 C -54 0 -58 14 -49 17 C -43 19 -39 14 -43 10" fill="none" stroke="#6FA16A" stroke-width="5.2" stroke-linecap="round"/>
        <!-- Body -->
        <ellipse cx="-26" cy="2" rx="19" ry="12.5" fill="#77AA72"/>
        <!-- Subtle belly highlight -->
        <path d="M -38 7 Q -26 14 -14 8" fill="none" stroke="#9AC695" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Legs -->
        <line x1="-34" y1="12" x2="-36" y2="18" stroke="#5A8B55" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="-18" y1="12" x2="-16" y2="18" stroke="#5A8B55" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Head pointing right to exact mouth tip (0,0) -->
        <polygon points="-14,-9 -2,-6 0,0 -4,7 -14,9" fill="#689A63"/>
        <path d="M -14 -9 Q -6 -12 -1 -5 L 0 0 L -5 7 Q -11 10 -14 8 Z" fill="#689A63"/>
        <!-- Eye -->
        <circle cx="-8.5" cy="-3.2" r="3.4" fill="#EEF4D8"/>
        <circle cx="-7.6" cy="-3.2" r="1.6" fill="#1F2937"/>
      </g>
      ${label ? `<text x="${(mouthX + bodyCenterOffset).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#2A5C3B">${label}</text>` : ''}
    </g>
  `;
}

// Cute flat mosquito icon whose exact geometric judgment dot is at (x, y)
function svgMosquito(x, y, label, { dx = 18, dy = 4 } = {}) {
  return `
    <g pointer-events="none">
      <!-- Tiny wings tucked above the dot -->
      <ellipse cx="${(x - 4).toFixed(1)}" cy="${(y - 7.5).toFixed(1)}" rx="5.5" ry="2.6" transform="rotate(-26 ${(x - 4).toFixed(1)} ${(y - 7.5).toFixed(1)})" fill="rgba(148,163,184,0.48)" stroke="#64748B" stroke-width="0.7"/>
      <ellipse cx="${(x + 4).toFixed(1)}" cy="${(y - 7.5).toFixed(1)}" rx="5.5" ry="2.6" transform="rotate(26 ${(x + 4).toFixed(1)} ${(y - 7.5).toFixed(1)})" fill="rgba(148,163,184,0.48)" stroke="#64748B" stroke-width="0.7"/>
      <!-- Tiny body -->
      <ellipse cx="${x.toFixed(1)}" cy="${(y - 3.5).toFixed(1)}" rx="3" ry="1.8" fill="#475569"/>
      <!-- Exact mathematical position dot -->
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#C94A3F" stroke="#FFFDF8" stroke-width="1.5"/>
      <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E293B">${label}</text>
    </g>
  `;
}

// Cute garden rotary sprinkler centered at (x, y)
function svgSprinkler(x, y) {
  return `
    <g pointer-events="none">
      <ellipse cx="${x}" cy="${y + 11}" rx="15" ry="5.5" fill="#94A3B8" opacity="0.55"/>
      <rect x="${x - 5.5}" y="${y + 1}" width="11" height="10" rx="2" fill="#527182"/>
      <rect x="${x - 13}" y="${y - 4.5}" width="20" height="6.5" rx="3.2" fill="#406173"/>
      <circle cx="${x}" cy="${y}" r="3.6" fill="#173257" stroke="#FFFDF8" stroke-width="1.4"/>
      <text x="${x}" y="${y + 28}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2A4458">喷头</text>
    </g>
  `;
}

// Animated water-spray sweep shown after solving Step 3 (strictly matches exact radius r!)
function svgSprinklerSpray(cx, cy, r) {
  const x2 = cx + r * Math.cos(-0.42);
  const y2 = cy + r * Math.sin(-0.42);
  const x3 = cx + r * Math.cos(0.42);
  const y3 = cy + r * Math.sin(0.42);
  return `
    <g pointer-events="none">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(56,163,219,0.11)" stroke="rgba(45,116,196,0.38)" stroke-width="1.4"/>
      <g class="b2-spray-spin" style="transform-origin:${cx}px ${cy}px;">
        <path d="M ${cx} ${cy} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${r} ${r} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)} Z" fill="rgba(56,163,219,0.28)"/>
        <circle cx="${(cx + r * 0.45).toFixed(1)}" cy="${(cy - 6).toFixed(1)}" r="2.2" fill="#38A3DB"/>
        <circle cx="${(cx + r * 0.72).toFixed(1)}" cy="${(cy + 8).toFixed(1)}" r="2.4" fill="#38A3DB"/>
        <circle cx="${(cx + r * 0.88).toFixed(1)}" cy="${(cy - 10).toFixed(1)}" r="2" fill="#38A3DB"/>
        <circle cx="${(cx + r * 0.62).toFixed(1)}" cy="${(cy + 14).toFixed(1)}" r="1.9" fill="#60A5FA"/>
      </g>
    </g>
  `;
}

// Cute 5-petal garden flower whose exact mathematical root point is at (x, y)
function svgFlower(x, y, label, { dx = 16, dy = 3 } = {}) {
  const fy = y - 16;
  return `
    <g pointer-events="none">
      <!-- Stem & leaf -->
      <line x1="${x}" y1="${y}" x2="${x}" y2="${fy + 3}" stroke="#4E9462" stroke-width="2.3" stroke-linecap="round"/>
      <ellipse cx="${x - 4.5}" cy="${y - 6}" rx="4.5" ry="2.2" transform="rotate(-28 ${x - 4.5} ${y - 6})" fill="#5FA874"/>
      <!-- 5 Petals -->
      ${[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = x + 5.6 * Math.cos(rad);
        const py = fy + 5.6 * Math.sin(rad);
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.1" fill="#E998A6"/>`;
      }).join('')}
      <circle cx="${x}" cy="${fy}" r="3.1" fill="#F2CA52"/>
      <!-- Exact root judgment dot -->
      <circle cx="${x}" cy="${y}" r="3.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.3"/>
      <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#1E293B">${label}</text>
    </g>
  `;
}

// Prominent step banner ("第一步：……")
function renderStepBanner(stepTag, text, done = false) {
  return `
    <div class="b2-step-banner ${done ? 'is-done' : ''}">
      <span class="b2-step-tag">${stepTag}</span>
      <span class="b2-step-txt">${text}</span>
    </div>
  `;
}

// Vivid coral-red double-ring radar pulse for clickable target points
function svgRedPulseTarget(x, y, { hitR = 26, dotR = 5 } = {}) {
  return `
    <circle cx="${x}" cy="${y}" r="${hitR}" fill="transparent"/>
    <circle class="cr-pt-pulse" cx="${x}" cy="${y}" r="14.5" fill="rgba(224,70,56,0.22)" stroke="#E04638" stroke-width="2.1"/>
    <circle class="cr-pt-pulse-inner" cx="${x}" cy="${y}" r="9.5" fill="rgba(224,70,56,0.24)" stroke="#E04638" stroke-width="1.5"/>
    <circle cx="${x}" cy="${y}" r="${dotR}" fill="#E04638" stroke="#FFFDF8" stroke-width="1.7"/>
  `;
}

// Persistent high-contrast RED length-comparison trace stamped along a gray candidate segment:
// - If r > segLen (compass exceeds segment): vivid red overhang extension + soft red band + red arc!
// - If r ≈ segLen (exact match): red line + concentric red target bullseye ring locked on endpoint!
// - If r < segLen (segment longer than compass): red line stops at crisp red cut-bar/arc, dark-slate leftover tail stands out!
function svgCompareTrace(x1, y1, x2, y2, r, { emphasize = false } = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const segLen = Math.hypot(dx, dy) || 1;
  const ux = dx / segLen;
  const uy = dy / segLen;
  const nx = -uy;
  const ny = ux;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const arcD = svgArc(x1, y1, r, ang - 18, ang + 18);
  const tx = x1 + r * ux;
  const ty = y1 + r * uy;
  const diff = r - segLen;
  const exactMatch = Math.abs(diff) <= 2.2;
  const exceeds = diff > 2.2; // compass opening is LONGER than gray segment
  const shorter = diff < -2.2; // compass opening is SHORTER than gray segment (gray tail sticks out)
  const tickHalf = 6.5;
  const t1x = tx + nx * tickHalf, t1y = ty + ny * tickHalf;
  const t2x = tx - nx * tickHalf, t2y = ty - ny * tickHalf;
  const op = emphasize ? 1 : 0.88;

  return `
    <g pointer-events="none" opacity="${op}">
      ${exceeds ? `
        <!-- Compass opening matches segment up to endpoint, then SHOOTS PAST in bright glowing coral-red! -->
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
          stroke="#E04638" stroke-opacity="0.42" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="rgba(224,70,56,0.22)" stroke-width="10" stroke-linecap="round"/>
        <line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="#E04638" stroke-width="3.4" stroke-dasharray="5 3.2" stroke-linecap="round"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.2" fill="#64748B" stroke="#FFFDF8" stroke-width="1.4"/>
      ` : ''}
      ${exactMatch ? `
        <!-- Compass opening matches segment EXACTLY: vivid red overlay + concentric target bullseye on endpoint! -->
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="rgba(224,70,56,0.18)" stroke-width="8" stroke-linecap="round"/>
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="#E04638" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="9.5" fill="rgba(224,70,56,0.18)" stroke="#E04638" stroke-width="1.8"/>
      ` : ''}
      ${shorter ? `
        <!-- Compass opening STOPS EARLY: red segment ends at crisp stop-bar, dark-slate leftover tail stands out clearly! -->
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}"
          stroke="#E04638" stroke-width="3.0" stroke-linecap="round"/>
        <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
          stroke="rgba(51,65,85,0.18)" stroke-width="9" stroke-linecap="round"/>
        <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
          stroke="#334155" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.4" fill="#334155" stroke="#FFFDF8" stroke-width="1.4"/>
      ` : ''}
      <!-- Bold red compass arc + perpendicular stop-tick + sharp red dot at exact compass radius r -->
      <path d="${arcD}" fill="none" stroke="rgba(224,70,56,0.22)" stroke-width="6" stroke-linecap="round"/>
      <path d="${arcD}" fill="none" stroke="#E04638" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${t1x.toFixed(1)}" y1="${t1y.toFixed(1)}" x2="${t2x.toFixed(1)}" y2="${t2y.toFixed(1)}"
        stroke="#E04638" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="4.0" fill="#E04638" stroke="#FFFDF8" stroke-width="1.5"/>
    </g>
  `;
}

// Celebration chameleon tongue-catch visual shown after solving Step 0 & Step 7
function svgTongueCatchFX(mouthX, mouthY, targets) {
  return `
    <g pointer-events="none">
      ${targets.map((t, i) => `
        <line class="b2-tongue-zap" style="animation-delay:${i * 0.16}s;"
          x1="${mouthX}" y1="${mouthY}" x2="${t.x}" y2="${t.y}"
          stroke="#D4574E" stroke-width="3.2" stroke-linecap="round"/>
        <g class="b2-catch-spark" style="animation-delay:${0.26 + i * 0.16}s;">
          <circle cx="${t.x}" cy="${t.y}" r="8.5" fill="rgba(242,202,82,0.28)" stroke="#D4962A" stroke-width="1.5"/>
          <circle cx="${t.x}" cy="${t.y}" r="3.4" fill="#E04638" stroke="#FFFDF8" stroke-width="1.3"/>
        </g>
      `).join('')}
    </g>
  `;
}

// Smooth 60fps rigid-body compass glide & rotation animation (preserves exact opening r!)
function animateCompassGlide(animState, layerEl, from, to, { width = 320, height = 202, duration = 460, sidewaysIfVertical = true } = {}, onDone = () => {}) {
  stopAnimState(animState);
  if (!layerEl) { onDone(); return; }
  const norm = (a) => ((a % 360) + 360) % 360;
  let dAng = norm(to.ang) - norm(from.ang);
  if (dAng > 180) dAng -= 360;
  if (dAng < -180) dAng += 360;

  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    const cx = from.cx + (to.cx - from.cx) * e;
    const cy = from.cy + (to.cy - from.cy) * e;
    const r = from.r + (to.r - from.r) * e;
    const ang = from.ang + dAng * e;
    const rad = (ang * Math.PI) / 180;
    const px = cx + r * Math.cos(rad);
    const py = cy + r * Math.sin(rad);
    layerEl.innerHTML = buildRealisticCompassInnerSVG(cx, cy, px, py, {
      showGuideCircle: false,
      showRotateHint: false,
      labelParts: false,
      hidePencilHotzone: true,
      sidewaysIfVertical,
      r,
      width,
      height
    });
    if (p < 1) {
      animState.rafId = requestAnimationFrame(tick);
    } else {
      animState.rafId = null;
      onDone();
    }
  };
  animState.rafId = requestAnimationFrame(tick);
}

export function mountUnit5Lesson2Bushi(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = {
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    feedback: null,
    hintsOpen: {},

    // Step 0: 变色龙能捉到哪些蚊子（0=量舌长, 1=点嘴部放固定针, 2=拖动画弧, 3=选答案）
    s0Phase: 0,
    s0CR: createEmptyCRState('compass'),
    s0Picks: [],

    // Step 1: 哪只蚊子离变色龙最近（单弧替换验证）
    s1Guess: '',
    s1VerifiedId: '',

    // Step 2: 哪两条线段一样长（0=取金线长度, 1=点蓝线比长短）
    s2Measured: false,
    s2ComparedId: '',
    s2ComparedList: [],
    s2Pick: '',

    // Step 3: 自动旋转喷头（圆规预置就位画圆 + 多选）
    s3CR: createEmptyCRState('compass'),
    s3Picks: [],

    // Step 4: 理知识（3道判断）
    s4Picks: ['', '', ''],

    // Step 5: 做练习 1/3 横放和竖放的线段
    s5Measured: false,
    s5Compared: false,
    s5CompassOn: 'h', // 'h' | 'v' (allows gliding back and forth anytime!)
    s5Pick: '',

    // Step 6: 做练习 2/3 三个观测站
    s6BaseId: '',
    s6CompareId: '',
    s6ComparedList: [],
    s6ComparedCount: 0,
    s6Pick: '',

    // Step 7: 做练习 3/3 校园 Wi-Fi 覆盖（0=取覆盖距离, 1=绕热点A画圆, 2=绕热点B画圆, 3=选重叠地点）
    s7SchemaVer: 0,
    s7Phase: 0,
    s7CR: createEmptyCRState('compass'),
    s7Pick: ''
  };

  const animState = { rafId: null, timers: [] };

  const session = createLessonSession({
    lessonId: 't05-l2',
    templeId: 't05',
    lessonTitle: '捕食范围',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '变色龙能捉到谁', '哪只蚊子最近', '哪两条线段一样长', '自动旋转喷头',
      '理知识：长度与范围', '横竖线段比较', '三个观测站', '校园 Wi-Fi 覆盖'
    ],
    local,
    onRender: () => render(),
    onLeave: () => { stopAnimState(animState); onBack(); },
    onVictory: () => finishLesson()
  });

  // Defensive restore compatibility with older v1.0 / v163 chameleon drafts
  if (!Array.isArray(local.s0Picks)) local.s0Picks = [];
  if (!Array.isArray(local.s3Picks)) local.s3Picks = [];
  if (!Array.isArray(local.s4Picks) || local.s4Picks.length < 3) local.s4Picks = ['', '', ''];
  if (typeof local.s7Pick !== 'string') local.s7Pick = '';
  if (!Array.isArray(local.s2ComparedList)) local.s2ComparedList = [];
  if (!Array.isArray(local.s6ComparedList)) local.s6ComparedList = [];
  const S7_WIFI_SCHEMA_VER = 3;
  if (local.s7SchemaVer !== S7_WIFI_SCHEMA_VER) {
    local.s7SchemaVer = S7_WIFI_SCHEMA_VER;
    local.s7Phase = 0;
    local.s7CR = createEmptyCRState('compass');
    local.s7Pick = '';
  }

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
    openNotesDialog('捕食范围', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">用圆规判断范围与比较长短</div>
        <div>• <strong>保持开口不变</strong>：圆规移动或转动方向后，两脚之间的距离不变。</div>
        <div>• <strong>判断范围</strong>：圆弧以内和圆弧上（边界）的目标都在范围内，圆弧外的超出范围。</div>
        <div>• <strong>比较线段长短</strong>：先取下基准线段长度，再移动圆规对准另一条线段，看笔尖是超过、重合还是没到达终点。</div>
      </div>
    `);
  }

  function finishLesson() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't05',
      lessonId: 't05-l2',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: true
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function toggleMulti(arr, val) {
    const idx = arr.indexOf(val);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(val);
  }

  // =========================================================================
  // Step 0: 学例题 第1题 · 变色龙能捉到哪些蚊子？
  // Preserves the independent "舌头的最大长度" segment (length transfer!)
  // =========================================================================
  function renderStep0(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // Exact unified coordinates (viewBox 320x258, L = 80 — full 360° circle stays 100% unclipped on all 4 sides!)
    const REF_X1 = 108, REF_X2 = 188, REF_Y = 44, L = 80;
    const O = { x: 108, y: 164 };
    // Full circle bounds: x ∈ [28, 188], y ∈ [84, 244] (plenty of margin below divider y=68 and above bottom y=258!)
    // 1号: d = hypot(88,-52) = 102.2 > 80 (OUTSIDE)
    // 2号: d = hypot(80, 0)  = 80.0  == 80 (ON ARC)
    // 3号: d = hypot(50, 26) = 56.4  < 80 (INSIDE)
    const MOS = [
      { id: '1', x: 196, y: 112, label: '1号', dx: 18, dy: 4, ok: false },
      { id: '2', x: 188, y: 164, label: '2号', dx: 20, dy: 4, ok: true },
      { id: '3', x: 158, y: 190, label: '3号', dx: -18, dy: 5, ok: true }
    ];
    // Guard against older v163/v164 drafts with O=(88,156), L=90
    if (local.s0CR && Array.isArray(local.s0CR.arcs) && local.s0CR.arcs.length > 0) {
      local.s0CR.arcs = local.s0CR.arcs.filter((a) =>
        Math.hypot((a.cx ?? -999) - O.x, (a.cy ?? -999) - O.y) <= 2.5 && Math.abs((a.r ?? 0) - L) <= 2.5
      );
    }
    const reqAngles = MOS.map((m) => (Math.atan2(m.y - O.y, m.x - O.x) * 180) / Math.PI);
    const arcDone = hasArcCoveringAngles(local.s0CR, O.x, O.y, L, reqAngles, { angleTol: 8 });
    if (local.s0Phase >= 3 && !arcDone) {
      local.s0Phase = 0;
      local.s0CR = createEmptyCRState('compass');
    }
    if (local.s0Phase === 2 && arcDone) {
      local.s0Phase = 3;
    }

    const banners = [
      ['第一步', '点击金色线段右端，用圆规量出舌头的长度'],
      ['第二步', '点击下方变色龙的嘴部，放好固定针'],
      ['第三步', '拖动蓝色笔尖向下画弧，覆盖三只蚊子方向'],
      ['第四步', '观察圆弧，选出能捉到的蚊子（多选）']
    ];
    const [bTag, bTxt] = banners[Math.min(3, local.s0Phase)];

    const sceneBefore = `
      <!-- Top reference area: Chameleon with tongue + bracketed 舌头的最大长度 (no A/B) -->
      ${svgChameleon(REF_X1, 23, { scale: 0.72, tongueLen: L })}
      <line x1="${REF_X1}" y1="${REF_Y}" x2="${REF_X2}" y2="${REF_Y}" stroke="#C88D2A" stroke-width="3" stroke-linecap="round"/>
      <line x1="${REF_X1}" y1="${REF_Y - 5}" x2="${REF_X1}" y2="${REF_Y + 5}" stroke="#C88D2A" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="${REF_X2}" y1="${REF_Y - 5}" x2="${REF_X2}" y2="${REF_Y + 5}" stroke="#C88D2A" stroke-width="2.2" stroke-linecap="round"/>
      <text x="${(REF_X1 + REF_X2) / 2}" y="${REF_Y + 16}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#8C5B12">舌头的最大长度</text>
      <line x1="16" y1="68" x2="304" y2="68" stroke="#E4D7BE" stroke-width="1.2"/>

      <!-- Bottom play area: Chameleon + 3 Mosquitoes -->
      ${locked ? svgTongueCatchFX(O.x, O.y, [MOS[1], MOS[2]]) : ''}
      ${svgChameleon(O.x, O.y, { scale: 0.96, label: '变色龙' })}
      ${MOS.map((m) => svgMosquito(m.x, m.y, m.label, { dx: m.dx, dy: m.dy })).join('')}
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">变色龙身体不动，伸出舌头捕捉蚊子。用圆规判断，它能捉到哪些蚊子？</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(bTag, bTxt, local.s0Phase === 3 && locked)}
        <div id="cr-host"></div>
        <div class="duo-method-card ${local.s0Phase === 3 && !locked && local.s0Picks.length === 0 ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">能捉到的蚊子（多选）：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${MOS.map((m) => {
              const sel = local.s0Picks.includes(m.id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = m.ok ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s0="${m.id}" type="button" ${locked ? 'disabled' : ''}>${m.label}蚊子</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (local.s0Phase < 2) {
      // Interactive guided Step 0 (phase 0: tap right end of tongue segment; phase 1: tap chameleon mouth O)
      const compX = local.s0Phase === 0 ? REF_X1 + 36 : REF_X2;
      const host = mainEl.querySelector('#cr-host');
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 258" role="img" aria-label="变色龙捕食范围画布">
              ${sceneBefore}
              <!-- Realistic 2D compass on reference segment -->
              <g id="s0-compass-layer" pointer-events="none">
                ${buildRealisticCompassInnerSVG(REF_X1, REF_Y, compX, REF_Y, {
                  showGuideCircle: false,
                  showRotateHint: false,
                  labelParts: false,
                  hidePencilHotzone: true,
                  r: compX - REF_X1,
                  width: 320,
                  height: 258
                })}
              </g>
              ${local.s0Phase === 0 && !locked ? `
                <g data-s0-measure="1" style="cursor:pointer;">
                  <rect x="${REF_X1 - 6}" y="${REF_Y - 18}" width="${L + 22}" height="36" fill="transparent"/>
                  ${svgRedPulseTarget(REF_X2, REF_Y, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}
              ${local.s0Phase === 1 && !locked ? `
                <path d="M ${REF_X1 + 14} ${REF_Y + 8} Q 72 96 ${O.x} ${O.y - 16}" fill="none" stroke="#E04638" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72" pointer-events="none"/>
                <g data-s0-plant="1" style="cursor:pointer;">
                  ${svgRedPulseTarget(O.x, O.y, { hitR: 30, dotR: 5 })}
                </g>
              ` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" id="s0-undo" type="button" ${local.s0Phase === 0 || locked ? 'disabled' : ''}>撤销</button>
              <button class="cr-util-btn" id="s0-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('[data-s0-measure]')?.addEventListener('click', () => {
        audio.tap();
        const layer = host.querySelector('#s0-compass-layer');
        animateCompassGlide(
          animState,
          layer,
          { cx: REF_X1, cy: REF_Y, r: 36, ang: 0 },
          { cx: REF_X1, cy: REF_Y, r: L, ang: 0 },
          { width: 320, height: 258, duration: 300 },
          () => {
            local.s0Phase = 1;
            local.feedback = null;
            render();
          }
        );
      });
      host.querySelector('[data-s0-plant]')?.addEventListener('click', () => {
        audio.tap();
        const layer = host.querySelector('#s0-compass-layer');
        animateCompassGlide(
          animState,
          layer,
          { cx: REF_X1, cy: REF_Y, r: L, ang: 0 },
          { cx: O.x, cy: O.y, r: L, ang: -46 },
          { width: 320, height: 258, duration: 420 },
          () => {
            local.s0Phase = 2;
            local.s0CR = createEmptyCRState('compass');
            local.s0CR.pencilDeg = -46;
            local.feedback = null;
            render();
          }
        );
      });
      host.querySelector('#s0-undo')?.addEventListener('click', () => {
        audio.tap();
        if (local.s0Phase > 0) local.s0Phase -= 1;
        render();
      });
      host.querySelector('#s0-reset')?.addEventListener('click', () => {
        audio.tap();
        local.s0Phase = 0;
        local.s0CR = createEmptyCRState('compass');
        local.feedback = null;
        render();
      });
    } else {
      // Phase 2 & 3: Real interactive compass arc sweep from chameleon mouth O!
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 320,
        height: 258,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        locked,
        showIntersectionTargets: false,
        extraSvgBefore: sceneBefore,
        presetCompass: {
          cx: O.x,
          cy: O.y,
          r: L,
          startDeg: -46,
          centerId: 'O',
          lockCenter: true,
          showGuideCircle: false,
          showRotateHint: !arcDone,
          labelParts: false,
          hideOnComplete: true,
          arcColor: '#C88D2A',
          isCompleted: () => arcDone
        },
        points: [
          { id: 'O', x: O.x, y: O.y, r: 3.4, fill: '#173257' }
        ],
        state: local.s0CR,
        onReset: () => {
          local.s0Phase = 0;
          local.s0CR = createEmptyCRState('compass');
        },
        onStateChange: () => {
          local.feedback = null;
          render();
        }
      });
    }

    mainEl.querySelectorAll('[data-s0]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        toggleMulti(local.s0Picks, b.dataset.s0);
        local.feedback = null;
        render();
      });
    });

    let missingMsg = '请先按上方步骤用圆规画弧判断';
    if (arcDone && local.s0Picks.length === 0) missingMsg = '请选出能捉到的蚊子（可多选）';

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: arcDone && local.s0Picks.length > 0,
      missingMsg,
      onCheck: () => {
        const pickOk = local.s0Picks.length === 2 && local.s0Picks.includes('2') && local.s0Picks.includes('3');
        const ok = arcDone && pickOk;
        recordResult(0, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 判断精准！',
            msg: '圆弧以内和圆弧上的蚊子，变色龙都能捉到（2 号刚好在圆弧上，3 号在圆弧内，1 号在圆弧外）。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再对照金色圆弧看一看',
            msg: '圆弧上（2 号）和圆弧里（3 号）的蚊子都在捕食范围内，圆弧外的够不到哦。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s0Picks = local.s0Picks.filter((x) => x !== '1'); local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 1: 学例题 第2题 · 哪只蚊子离变色龙最近？
  // Single-click guess -> Single-click「用圆规验证」(smooth sweep, replaces previous arc!)
  // =========================================================================
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // Exact coordinates: O=(74, 102)
    // 1号: (164, 46) d=106.0; 2号: (166, 98) d=92.1 (CLOSEST!); 3号: (178, 150) d=114.5
    const O = { x: 74, y: 102 };
    const MOS = [
      { id: '1', x: 164, y: 46, label: '1号', dx: 18, dy: 4, d: Math.hypot(164 - O.x, 46 - O.y) },
      { id: '2', x: 166, y: 98, label: '2号', dx: 18, dy: 4, d: Math.hypot(166 - O.x, 98 - O.y) },
      { id: '3', x: 178, y: 150, label: '3号', dx: 18, dy: 4, d: Math.hypot(178 - O.x, 150 - O.y) }
    ];
    const verifiedM = MOS.find((m) => m.id === local.s1VerifiedId) || null;
    const isFreshGuess = Boolean(local.s1Guess && local.s1Guess !== local.s1VerifiedId);

    let stepTag = '第一步';
    let stepTxt = '先估计，哪只蚊子离变色龙最近？';
    if (local.s1Guess && !local.s1VerifiedId) {
      stepTag = '第二步';
      stepTxt = '点击「用圆规验证」，观察圆弧结果';
    } else if (isFreshGuess) {
      stepTag = '第二步';
      stepTxt = `点击「用圆规验证」，看看 ${local.s1Guess} 号是不是最近`;
    } else if (verifiedM) {
      stepTag = '观察结果';
      stepTxt = `已以 ${verifiedM.label} 为参照画弧：看看另外两只蚊子在圆弧里还是圆弧外`;
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">哪只蚊子离变色龙最近？先估计，再用圆规验证。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(stepTag, stepTxt, verifiedM?.id === '2')}

        <div class="duo-method-card ${!local.s1Guess && !locked ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">选择离变色龙最近的蚊子：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${MOS.map((m) => {
              let cls = local.s1Guess === m.id ? 'is-sel' : '';
              if (checked && local.s1Guess === m.id) cls = m.id === '2' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s1="${m.id}" type="button" ${locked ? 'disabled' : ''}>${m.label}蚊子</button>`;
            }).join('')}
          </div>
        </div>

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" id="s1-svg" viewBox="0 0 320 190" role="img" aria-label="变色龙与三只蚊子距离比较图">
              <!-- Subtle dashed rays from O to each mosquito -->
              ${MOS.map((m) => `<line x1="${O.x}" y1="${O.y}" x2="${m.x}" y2="${m.y}" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="3.5 3"/>`).join('')}
              <!-- Active verified arc (replaces previous arc cleanly!) -->
              <path id="s1-arc" d="${verifiedM ? svgArc(O.x, O.y, verifiedM.d, -46, 40) : ''}" fill="none" stroke="#C88D2A" stroke-width="2.6" stroke-linecap="round"/>
              <!-- Chameleon & Mosquitoes -->
              ${svgChameleon(O.x, O.y, { scale: 0.92, label: '变色龙' })}
              <circle cx="${O.x}" cy="${O.y}" r="3.4" fill="#173257" stroke="#FFFDF8" stroke-width="1.3"/>
              ${MOS.map((m) => svgMosquito(m.x, m.y, m.label, { dx: m.dx, dy: m.dy })).join('')}
              <!-- Animated compass layer -->
              <g id="s1-compass-layer"></g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar" style="gap:10px;">
              <button class="cr-exp-btn ${local.s1Guess && (isFreshGuess || !local.s1VerifiedId) ? 'is-ready b1-breath-btn' : (local.s1Guess ? 'is-ready' : '')}" id="btn-s1-verify" type="button" ${local.s1Guess ? '' : 'disabled'}>
                用圆规验证
              </button>
              <button class="cr-util-btn" id="btn-s1-reset" type="button" ${!local.s1VerifiedId && !local.s1Guess ? 'disabled' : ''}>重画</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s1]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s1Guess = b.dataset.s1;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-s1-verify')?.addEventListener('click', () => {
      const m = MOS.find((x) => x.id === local.s1Guess);
      if (!m) return;
      audio.tap();
      stopAnimState(animState);
      const arcEl = mainEl.querySelector('#s1-arc');
      const compLayer = mainEl.querySelector('#s1-compass-layer');
      const startDeg = -46;
      const endDeg = 40;
      const dur = 620;
      const t0 = performance.now();

      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 2.2);
        const curDeg = startDeg + (endDeg - startDeg) * eased;
        if (arcEl) arcEl.setAttribute('d', svgArc(O.x, O.y, m.d, startDeg, curDeg));
        if (compLayer) {
          const rad = (curDeg * Math.PI) / 180;
          const px = O.x + m.d * Math.cos(rad);
          const py = O.y + m.d * Math.sin(rad);
          compLayer.innerHTML = buildRealisticCompassInnerSVG(O.x, O.y, px, py, {
            showGuideCircle: false,
            showRotateHint: false,
            labelParts: false,
            hidePencilHotzone: true,
            r: m.d,
            width: 320,
            height: 190
          });
        }
        if (p < 1) {
          animState.rafId = requestAnimationFrame(tick);
        } else {
          animState.rafId = null;
          local.s1VerifiedId = m.id;
          local.feedback = null;
          render();
        }
      };
      animState.rafId = requestAnimationFrame(tick);
    });

    mainEl.querySelector('#btn-s1-reset')?.addEventListener('click', () => {
      audio.tap();
      stopAnimState(animState);
      local.s1Guess = '';
      local.s1VerifiedId = '';
      local.feedback = null;
      render();
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: Boolean(local.s1Guess && local.s1VerifiedId),
      missingMsg: !local.s1Guess ? '请先估计哪只蚊子最近' : '请点击「用圆规验证」后再检查',
      onCheck: () => {
        const ok = Boolean(local.s1VerifiedId) && local.s1Guess === '2';
        recordResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 2 号蚊子离变色龙最近！',
            msg: '2 号蚊子与变色龙的距离最短。圆规开口不变，转动方向不会改变它所表示的长度。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '还有更近的蚊子哦',
            msg: '观察金色圆弧：落在圆弧里面的蚊子离变色龙更近，换一只再点「用圆规验证」看看！'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 2: 学例题 第3题 · 哪两条线段一样长？（取代原机械臂题）
  // 1 tap take golden length -> 1 tap any blue segment to compare directly!
  // =========================================================================
  function renderStep2(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const REF = { x1: 118, y1: 38, x2: 202, y2: 38, len: 84 };
    const SEGS = [
      { id: '1', label: '①', x1: 42, y1: 108, x2: 88, y2: 152.5, len: Math.hypot(46, 44.5), lx: 38, ly: 96, note: '笔尖超过了终点（① 更短）' },
      { id: '2', label: '②', x1: 160, y1: 96, x2: 160, y2: 180, len: 84, lx: 160, ly: 84, note: '笔尖恰好与终点重合（一样长！）' },
      { id: '3', label: '③', x1: 214, y1: 174, x2: 274, y2: 89, len: Math.hypot(60, -85), lx: 278, ly: 78, note: '笔尖还没到达终点（③ 更长）' }
    ];
    const activeSeg = SEGS.find((s) => s.id === local.s2ComparedId) || null;
    const poseForSeg = (seg) => ({
      cx: seg.x1,
      cy: seg.y1,
      r: REF.len,
      ang: (Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1) * 180) / Math.PI
    });
    const currentPose = !local.s2Measured
      ? { cx: REF.x1, cy: REF.y1, r: 32, ang: 0 }
      : (activeSeg ? poseForSeg(activeSeg) : { cx: REF.x1, cy: REF.y1, r: REF.len, ang: 0 });

    let stepTag = '第一步';
    let stepTxt = '点击金色线段右端红点，用圆规取出它的长度';
    if (local.s2Measured && !activeSeg) {
      stepTag = '第二步';
      stepTxt = '点击下方灰色线段 ① ② ③，圆规将保持开口平移并画出红色比长线';
    } else if (activeSeg) {
      stepTag = '第三步';
      stepTxt = `已对比 ${activeSeg.label} 号线段（红线 = 金色线段长度）：可继续点其他线段对比，或选出答案`;
    }

    // Persistent golden comparison traces on ALL compared segments so child can compare ① ② ③ side-by-side!
    const tracesHtml = local.s2ComparedList.map((cid) => {
      const s = SEGS.find((x) => x.id === cid);
      return s ? svgCompareTrace(s.x1, s.y1, s.x2, s.y2, REF.len, { emphasize: cid === local.s2ComparedId }) : '';
    }).join('');

    let compSvg = '';
    if (!locked) {
      const rad = (currentPose.ang * Math.PI) / 180;
      const px = currentPose.cx + currentPose.r * Math.cos(rad);
      const py = currentPose.cy + currentPose.r * Math.sin(rad);
      compSvg = buildRealisticCompassInnerSVG(currentPose.cx, currentPose.cy, px, py, {
        showGuideCircle: false,
        showRotateHint: false,
        labelParts: false,
        hidePencilHotzone: true,
        sidewaysIfVertical: true,
        r: currentPose.r,
        width: 320,
        height: 202
      });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">不用刻度尺，你能找出与金色线段一样长的线段吗？</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(stepTag, stepTxt, locked)}

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 202" role="img" aria-label="圆规比较三条蓝色线段与金色线段">
              <!-- Reference Golden Segment -->
              <line x1="${REF.x1}" y1="${REF.y1}" x2="${REF.x2}" y2="${REF.y2}" stroke="#C88D2A" stroke-width="3.4" stroke-linecap="round"/>
              <circle cx="${REF.x1}" cy="${REF.y1}" r="4.2" fill="#9A6212" stroke="#FFFDF8" stroke-width="1.4"/>
              <circle cx="${REF.x2}" cy="${REF.y2}" r="4.2" fill="#9A6212" stroke="#FFFDF8" stroke-width="1.4"/>
              <text x="160" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#8C5B12">金色线段</text>
              <line x1="16" y1="67" x2="304" y2="67" stroke="#E4D7BE" stroke-width="1.1"/>

              <!-- Clickable Measure Hitbox on Golden Segment -->
              ${!local.s2Measured && !locked ? `
                <g data-s2-measure="1" style="cursor:pointer;">
                  <rect x="${REF.x1 - 8}" y="${REF.y1 - 18}" width="${REF.len + 24}" height="36" fill="transparent"/>
                  ${svgRedPulseTarget(REF.x2, REF.y2, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}

              <!-- Three Neutral Gray Candidate Segments ① ② ③ (high contrast with vivid red compass trace!) -->
              ${SEGS.map((s) => {
                const shouldPulse = local.s2Measured && !local.s2ComparedList.includes(s.id) && !locked;
                return `
                  <g data-s2-seg="${s.id}" style="cursor:${local.s2Measured && !locked ? 'pointer' : 'default'};">
                    ${shouldPulse ? `<line class="b2-line-breathe" x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="rgba(224,70,56,0.34)" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="#94A3B8" stroke-width="3.4" stroke-linecap="round"/>
                    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="transparent" stroke-width="26" stroke-linecap="round"/>
                    <circle cx="${s.x1}" cy="${s.y1}" r="4.0" fill="#64748B" stroke="#FFFDF8" stroke-width="1.4"/>
                    <circle cx="${s.x2}" cy="${s.y2}" r="4.0" fill="#64748B" stroke="#FFFDF8" stroke-width="1.4"/>
                    <text x="${s.lx}" y="${s.ly}" text-anchor="middle" font-size="13.5" font-weight="900" fill="#475569">${s.label}</text>
                  </g>
                `;
              }).join('')}

              <!-- Persistent vivid RED comparison traces on all compared segments -->
              ${tracesHtml}

              <!-- Gliding Realistic 2D Compass -->
              <g id="s2-compass-layer" pointer-events="none">${compSvg}</g>
            </svg>
          </div>

          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s2-undo" type="button" ${!local.s2Measured ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s2-reset" type="button">重画</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card ${local.s2ComparedList.length >= 1 && !local.s2Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">与金色线段一样长的是：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${SEGS.map((s) => {
              let cls = local.s2Pick === s.id ? 'is-sel' : '';
              if (checked && local.s2Pick === s.id) cls = s.id === '2' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s2-pick="${s.id}" type="button" ${locked ? 'disabled' : ''}>${s.label} 号线段</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelector('[data-s2-measure]')?.addEventListener('click', () => {
      audio.tap();
      const layer = mainEl.querySelector('#s2-compass-layer');
      animateCompassGlide(
        animState,
        layer,
        { cx: REF.x1, cy: REF.y1, r: 32, ang: 0 },
        { cx: REF.x1, cy: REF.y1, r: REF.len, ang: 0 },
        { width: 320, height: 202, duration: 280 },
        () => {
          local.s2Measured = true;
          local.feedback = null;
          render();
        }
      );
    });

    mainEl.querySelectorAll('[data-s2-seg]').forEach((el) => {
      el.addEventListener('click', () => {
        if (!local.s2Measured || locked) return;
        audio.tap();
        const sid = el.dataset.s2Seg;
        const targetSeg = SEGS.find((s) => s.id === sid);
        if (!targetSeg) return;
        const layer = mainEl.querySelector('#s2-compass-layer');
        const toPose = poseForSeg(targetSeg);
        animateCompassGlide(
          animState,
          layer,
          currentPose,
          toPose,
          { width: 320, height: 202, duration: 420 },
          () => {
            local.s2ComparedId = sid;
            if (!local.s2ComparedList.includes(sid)) local.s2ComparedList.push(sid);
            local.feedback = null;
            render();
          }
        );
      });
    });

    mainEl.querySelector('#s2-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s2ComparedId) local.s2ComparedId = '';
      else local.s2Measured = false;
      render();
    });

    mainEl.querySelector('#s2-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s2Measured = false;
      local.s2ComparedId = '';
      local.s2ComparedList = [];
      local.feedback = null;
      render();
    });

    mainEl.querySelectorAll('[data-s2-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s2Pick = b.dataset.s2Pick;
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s2ComparedList.length >= 1 && Boolean(local.s2Pick),
      missingMsg: !local.s2Measured ? '请先点击金色线段右端取出长度' : (local.s2ComparedList.length === 0 ? '请点击蓝色线段用圆规比一比' : '请选出与金色线段一样长的线段'),
      onCheck: () => {
        const ok = local.s2ComparedList.length >= 1 && local.s2Pick === '2';
        recordResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 找对了，② 号线段一样长！',
            msg: '圆规不仅可以画圆，还能保持开口不变，直接把一条线段的长度拿到另一条线段旁比较。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再点一点蓝色线段对比笔尖位置',
            msg: '看看哪条线段的终点刚好与圆规笔尖重合，既没超出也没差一截。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 3: 学例题 第4题 · 自动旋转喷头
  // Pre-placed compass at sprinkler center O -> P (no pre-drawn dashed range!)
  // =========================================================================
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // Unified exact coordinates: O=(160, 112), P=(224, 112), R=64
    const O = { x: 160, y: 112 };
    const P = { x: 224, y: 112 };
    const R = 64;
    // 甲: (126, 72) d=hypot(-34,-40)=52.5 < 64 (INSIDE, ok)
    // 乙: (160, 176) d=64.0 == 64 (ON CIRCLE, ok)
    // 丙: (248, 152) d=hypot(88,40)=96.7 > 64 (OUTSIDE)
    // 丁: (86, 76) d=hypot(-74,-36)=82.3 > 64 (OUTSIDE)
    const FLOWERS = [
      { id: '甲', x: 126, y: 72, dx: 16, dy: 2, ok: true },
      { id: '乙', x: 160, y: 176, dx: 16, dy: 4, ok: true },
      { id: '丙', x: 248, y: 152, dx: 16, dy: 4, ok: false },
      { id: '丁', x: 86, y: 76, dx: 16, dy: 2, ok: false }
    ];
    const circleDone = hasFullCircle(local.s3CR, O.x, O.y, R, { minCoverageDeg: 346 });

    const [bTag, bTxt] = !circleDone
      ? ['第一步', '拖动蓝色笔尖，绕喷头画一圈']
      : ['第二步', '选出能被浇到的花苗（多选）'];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">花园里的喷头可以向四周喷水，最远能喷到图中的 P 点。用圆规画出喷水范围，选出能被浇到的花苗（多选）。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(bTag, bTxt, locked)}
        <div id="cr-host"></div>
        <div class="duo-method-card ${circleDone && !locked && local.s3Picks.length === 0 ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">能被浇到的花苗（多选）：</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;">
            ${FLOWERS.map((f) => {
              const sel = local.s3Picks.includes(f.id);
              let cls = sel ? 'is-sel' : '';
              if (checked && sel) cls = f.ok ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s3="${f.id}" type="button" ${locked ? 'disabled' : ''}>${f.id}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mountCompassRuler(mainEl.querySelector('#cr-host'), {
      width: 320,
      height: 214,
      tools: ['compass'],
      minimalLayout: true,
      hideStepBtns: true,
      locked,
      showIntersectionTargets: false,
      extraSvgBefore: `
        ${locked ? svgSprinklerSpray(O.x, O.y, R) : ''}
        <line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="#2D74C4" stroke-width="1.8" stroke-dasharray="4 3"/>
        <text x="${(O.x + P.x) / 2}" y="${O.y - 7}" text-anchor="middle" font-size="11" font-weight="800" fill="#235A9C">最远</text>
        ${svgSprinkler(O.x, O.y)}
        ${FLOWERS.map((f) => svgFlower(f.x, f.y, f.id, { dx: f.dx, dy: f.dy })).join('')}
      `,
      presetCompass: {
        cx: O.x,
        cy: O.y,
        r: R,
        startDeg: 0,
        centerId: 'O',
        lockCenter: true,
        showGuideCircle: false,
        showRotateHint: !circleDone,
        labelParts: false,
        hideOnComplete: true,
        arcColor: '#C88D2A',
        isCompleted: () => circleDone
      },
      extraSvgAfter: `
        <g pointer-events="none">
          <rect x="${P.x + 15}" y="${P.y - 23}" width="21" height="19" rx="6" fill="#173257" stroke="#FFFDF8" stroke-width="1.4"/>
          <text x="${P.x + 25.5}" y="${P.y - 9.5}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#FFE7A6">P</text>
        </g>
      `,
      points: [
        { id: 'P', x: P.x, y: P.y, r: 4.2, fill: '#173257' }
      ],
      state: local.s3CR,
      onStateChange: () => { local.feedback = null; render(); }
    });

    mainEl.querySelectorAll('[data-s3]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        toggleMulti(local.s3Picks, b.dataset.s3);
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: circleDone && local.s3Picks.length > 0,
      missingMsg: !circleDone ? '请先拖动蓝色笔尖绕喷头画完一整圈' : '请选出能被浇到的花苗（可多选）',
      onCheck: () => {
        const pickOk = local.s3Picks.length === 2 && local.s3Picks.includes('甲') && local.s3Picks.includes('乙');
        const ok = circleDone && pickOk;
        recordResult(3, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 喷水范围找准啦！',
            msg: '甲在圆内、乙刚好在圆上，都能被浇到；丙和丁在圆外，浇不到。你画出的圆就是喷头的喷水范围！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看看哪些花苗在圆内和圆上',
            msg: '花苗根部的圆点落在圆内（甲）和圆周边界上（乙）的都能被浇到哦。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.s3Picks = local.s3Picks.filter((x) => x === '甲' || x === '乙'); local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 4: 理知识 · 3 道简短判断题
  // =========================================================================
  function renderStep4(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const rows = [
      { text: '1. 圆规开口不变，转动方向后，两脚之间的距离不变。', ans: '正确' },
      { text: '2. 不使用刻度尺，也可以用圆规比较两条线段的长短。', ans: '正确' },
      { text: '3. 超出变色龙最长舌头距离的蚊子，也能被它捉到。', ans: '错误' }
    ];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">判断下面的说法是否正确。</h1>
      <div class="duo-stage" style="gap:9px;">
        ${rows.map((r, i) => {
          const cur = local.s4Picks[i];
          const rowCls = checked ? (cur === r.ans ? 'is-ok' : 'is-err') : '';
          return `
            <div class="b1-match-row ${rowCls}" style="flex-direction:column;align-items:stretch;gap:8px;">
              <div class="b1-match-text">${r.text}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                ${['正确', '错误'].map((v) => {
                  let pCls = cur === v ? 'is-sel' : '';
                  if (checked && cur === v) pCls = v === r.ans ? 'is-ok' : 'is-err';
                  return `<button class="b1-pill ${pCls}" data-s4="${i}:${v}" type="button" ${locked ? 'disabled' : ''}>${v}</button>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    mainEl.querySelectorAll('[data-s4]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const [i, v] = b.dataset.s4.split(':');
        local.s4Picks[Number(i)] = v;
        local.feedback = null;
        render();
      });
    });
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s4Picks.every(Boolean),
      missingMsg: '请完成全部 3 道判断',
      onCheck: () => {
        const ok = rows.every((r, i) => local.s4Picks[i] === r.ans);
        recordResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 核心规律完全掌握！',
            msg: '圆规开口不变就能保长、比长；超出最大距离（在圆弧外）的目标是到达不了的。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再检查标红的那一条',
            msg: '回想变色龙捉蚊子和比线段的实验，逐条核对。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 5: 做练习 1/3 · 横放和竖放的线段，哪条更长？（复用第3题极简比长交互）
  // =========================================================================
  function renderStep5(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // Classic Inverted-T illusion: BOTH segments are strictly length 100!
    const H = { x1: 110, y1: 146, x2: 210, y2: 146, len: 100 };
    const V = { x1: 160, y1: 146, x2: 160, y2: 46, len: 100 };

    const poseH = { cx: H.x1, cy: H.y1, r: H.len, ang: 0 };
    const poseV = { cx: V.x1, cy: V.y1, r: H.len, ang: -90 };
    const currentPose = !local.s5Measured
      ? { cx: H.x1, cy: H.y1, r: 38, ang: 0 }
      : (local.s5CompassOn === 'v' ? poseV : poseH);

    let stepTag = '第一步';
    let stepTxt = '点击横线右端红点，用圆规取出横线的长度';
    if (local.s5Measured && !local.s5Compared) {
      stepTag = '第二步';
      stepTxt = '点击竖线，看圆规保持开口平移过去比一比';
    } else if (local.s5Compared) {
      stepTag = '第三步';
      stepTxt = '观察红色比长线与竖线顶端（红线 = 横线长度），选出结论';
    }

    let compSvg = '';
    if (!locked) {
      const rad = (currentPose.ang * Math.PI) / 180;
      const px = currentPose.cx + currentPose.r * Math.cos(rad);
      const py = currentPose.cy + currentPose.r * Math.sin(rad);
      compSvg = buildRealisticCompassInnerSVG(currentPose.cx, currentPose.cy, px, py, {
        showGuideCircle: false,
        showRotateHint: false,
        labelParts: false,
        hidePencilHotzone: true,
        sidewaysIfVertical: true,
        r: currentPose.r,
        width: 320,
        height: 178
      });
    }

    const opts = ['横线更长', '竖线更长', '一样长'];
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">横放和竖放的两条线段，哪条更长？先观察，再用同一圆规开口验证。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(stepTag, stepTxt, locked)}

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 178" role="img" aria-label="横线与竖线长度对比图">
              <!-- Neutral Gray Horizontal Line (turns vivid red highlight once measured so child sees red = 横线 length!) -->
              <g data-s5-horiz="1" style="cursor:${local.s5Measured && !locked ? 'pointer' : 'default'};">
                <line x1="${H.x1}" y1="${H.y1}" x2="${H.x2}" y2="${H.y2}" stroke="#94A3B8" stroke-width="3.6" stroke-linecap="round"/>
                ${local.s5Measured ? `<line x1="${H.x1}" y1="${H.y1}" x2="${H.x2}" y2="${H.y2}" stroke="#E04638" stroke-opacity="0.72" stroke-width="2.6" stroke-linecap="round"/>` : ''}
                <line x1="${H.x1}" y1="${H.y1}" x2="${H.x2}" y2="${H.y2}" stroke="transparent" stroke-width="24" stroke-linecap="round"/>
                <text x="160" y="166" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">横线</text>
              </g>

              <!-- Neutral Gray Vertical Line -->
              <g data-s5-vert="1" style="cursor:${local.s5Measured && !locked ? 'pointer' : 'default'};">
                ${local.s5Measured && !local.s5Compared && !locked ? `<line class="b2-line-breathe" x1="${V.x1}" y1="${V.y1}" x2="${V.x2}" y2="${V.y2}" stroke="rgba(224,70,56,0.34)" stroke-width="12" stroke-linecap="round"/>` : ''}
                <line x1="${V.x1}" y1="${V.y1}" x2="${V.x2}" y2="${V.y2}" stroke="#94A3B8" stroke-width="3.6" stroke-linecap="round"/>
                <line x1="${V.x1}" y1="${V.y1}" x2="${V.x2}" y2="${V.y2}" stroke="transparent" stroke-width="30" stroke-linecap="round"/>
                <text x="148" y="66" text-anchor="end" font-size="11.5" font-weight="800" fill="#475569">竖线</text>
              </g>

              <!-- Endpoints -->
              <circle cx="${H.x1}" cy="${H.y1}" r="4" fill="#64748B" stroke="#FFFDF8" stroke-width="1.3"/>
              <circle cx="${H.x2}" cy="${H.y2}" r="4" fill="#64748B" stroke="#FFFDF8" stroke-width="1.3"/>
              <circle cx="${V.x2}" cy="${V.y2}" r="4" fill="#64748B" stroke="#FFFDF8" stroke-width="1.3"/>

              <!-- Persistent vivid RED comparison trace on vertical line once compared -->
              ${local.s5Compared ? svgCompareTrace(V.x1, V.y1, V.x2, V.y2, H.len, { emphasize: true }) : ''}

              ${!local.s5Measured && !locked ? `
                <g data-s5-measure="1" style="cursor:pointer;">
                  <rect x="${H.x1 - 8}" y="${H.y1 - 18}" width="${H.len + 24}" height="36" fill="transparent"/>
                  ${svgRedPulseTarget(H.x2, H.y2, { hitR: 26, dotR: 5 })}
                </g>
              ` : ''}

              <g id="s5-compass-layer" pointer-events="none">${compSvg}</g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s5-undo" type="button" ${!local.s5Measured ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s5-reset" type="button">重画</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card ${local.s5Compared && !local.s5Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">验证结果：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${opts.map((o) => {
              let cls = local.s5Pick === o ? 'selected' : '';
              if (checked && local.s5Pick === o) cls = o === '一样长' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s5="${o}" type="button" style="min-height:44px;font-size:14px;" ${locked ? 'disabled' : ''}>${o}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelector('[data-s5-measure]')?.addEventListener('click', () => {
      audio.tap();
      const layer = mainEl.querySelector('#s5-compass-layer');
      animateCompassGlide(
        animState,
        layer,
        { cx: H.x1, cy: H.y1, r: 38, ang: 0 },
        poseH,
        { width: 320, height: 178, duration: 280 },
        () => {
          local.s5Measured = true;
          local.s5CompassOn = 'h';
          local.feedback = null;
          render();
        }
      );
    });
    mainEl.querySelector('[data-s5-vert]')?.addEventListener('click', () => {
      if (!local.s5Measured || locked) return;
      audio.tap();
      const layer = mainEl.querySelector('#s5-compass-layer');
      animateCompassGlide(
        animState,
        layer,
        currentPose,
        poseV,
        { width: 320, height: 178, duration: 460 },
        () => {
          local.s5Compared = true;
          local.s5CompassOn = 'v';
          local.feedback = null;
          render();
        }
      );
    });
    mainEl.querySelector('[data-s5-horiz]')?.addEventListener('click', () => {
      if (!local.s5Measured || local.s5CompassOn === 'h' || locked) return;
      audio.tap();
      const layer = mainEl.querySelector('#s5-compass-layer');
      animateCompassGlide(
        animState,
        layer,
        currentPose,
        poseH,
        { width: 320, height: 178, duration: 420 },
        () => {
          local.s5CompassOn = 'h';
          render();
        }
      );
    });
    mainEl.querySelector('#s5-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s5Compared) { local.s5Compared = false; local.s5CompassOn = 'h'; }
      else local.s5Measured = false;
      render();
    });
    mainEl.querySelector('#s5-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s5Measured = false;
      local.s5Compared = false;
      local.s5CompassOn = 'h';
      local.feedback = null;
      render();
    });
    mainEl.querySelectorAll('[data-s5]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s5Pick = b.dataset.s5;
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s5Compared && Boolean(local.s5Pick),
      missingMsg: !local.s5Measured ? '请先点击横线右端取出长度' : (!local.s5Compared ? '请点击竖线用圆规验证' : '请选择你的验证结论'),
      onCheck: () => {
        const ok = local.s5Compared && local.s5Pick === '一样长';
        recordResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 没被眼睛骗到，两条一样长！',
            msg: '竖线只是在视觉上看起来更长；用同一个圆规开口验证后，笔尖恰好与终点重合。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再看看红色比长线的位置',
            msg: '红色圆弧与圆环正好压在竖线最顶端，说明两条线段长度完全相同哦。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 6: 做练习 2/3 · 三个观测站，哪两个之间的直线距离最长？
  // 1 tap pick any segment -> 1 tap another segment to compare!
  // =========================================================================
  function renderStep6(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // A=(68,148), B=(204,148) -> AB=136 (LONGEST!)
    // C=(126,64) -> AC=hypot(58,-84)=102.1, BC=hypot(-78,-84)=114.6
    const A = { x: 68, y: 148 };
    const B = { x: 204, y: 148 };
    const C = { x: 126, y: 64 };
    const EDGES = [
      { id: 'AB', x1: A.x, y1: A.y, x2: B.x, y2: B.y, len: Math.hypot(B.x - A.x, B.y - A.y), mx: 136, my: 166 },
      { id: 'AC', x1: A.x, y1: A.y, x2: C.x, y2: C.y, len: Math.hypot(C.x - A.x, C.y - A.y), mx: 84, my: 100 },
      { id: 'BC', x1: B.x, y1: B.y, x2: C.x, y2: C.y, len: Math.hypot(C.x - B.x, C.y - B.y), mx: 180, my: 100 }
    ];
    const baseE = EDGES.find((e) => e.id === local.s6BaseId) || null;
    const compE = EDGES.find((e) => e.id === local.s6CompareId) || null;
    const poseForEdge = (edge, rLen) => ({
      cx: edge.x1,
      cy: edge.y1,
      r: rLen,
      ang: (Math.atan2(edge.y2 - edge.y1, edge.x2 - edge.x1) * 180) / Math.PI
    });
    // Compass is ALWAYS visible on entry (ready beside A) so user never sees an empty canvas!
    const currentPose = !baseE
      ? { cx: A.x, cy: A.y, r: 42, ang: 0 }
      : poseForEdge(compE || baseE, baseE.len);

    let stepTag = '第一步';
    let stepTxt = '点击任意一条灰色线段，用圆规取下它的长度';
    if (baseE && !compE) {
      stepTag = '第二步';
      stepTxt = `已取 ${baseE.id} 长度（红线）！再点击另一条灰色线段平移对比`;
    } else if (baseE && compE) {
      stepTag = '第三步';
      stepTxt = `红线 = ${baseE.id} 长度，已平移到 ${compE.id}：可继续点击第三条对比，或选出最长线段`;
    }

    // Persistent golden traces on ALL compared edges for this base edge!
    const tracesHtml = baseE
      ? local.s6ComparedList.map((cid) => {
          const e = EDGES.find((x) => x.id === cid);
          return e ? svgCompareTrace(e.x1, e.y1, e.x2, e.y2, baseE.len, { emphasize: cid === local.s6CompareId }) : '';
        }).join('')
      : '';

    let compSvg = '';
    if (!locked) {
      const rad = (currentPose.ang * Math.PI) / 180;
      const px = currentPose.cx + currentPose.r * Math.cos(rad);
      const py = currentPose.cy + currentPose.r * Math.sin(rad);
      compSvg = buildRealisticCompassInnerSVG(currentPose.cx, currentPose.cy, px, py, {
        showGuideCircle: false,
        showRotateHint: false,
        labelParts: false,
        hidePencilHotzone: true,
        sidewaysIfVertical: true,
        r: currentPose.r,
        width: 320,
        height: 186
      });
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">A、B、C 是三个观测站，哪两个之间的直线距离最长？用圆规比一比。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(stepTag, stepTxt, locked)}

        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 320 186" role="img" aria-label="三个观测站线段比较图">
              ${EDGES.map((e) => {
                const isBase = local.s6BaseId === e.id;
                const pulse = (!baseE || (baseE && !local.s6ComparedList.includes(e.id) && !isBase)) && !locked;
                const col = isBase ? '#E04638' : '#94A3B8';
                const lblCol = isBase ? '#C93529' : '#475569';
                return `
                  <g data-s6-edge="${e.id}" style="cursor:${locked ? 'default' : 'pointer'};">
                    ${pulse ? `<line class="b2-line-breathe" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="rgba(224,70,56,0.34)" stroke-width="11" stroke-linecap="round"/>` : ''}
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${col}" stroke-width="${isBase ? 3.6 : 3.2}" stroke-linecap="round"/>
                    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="transparent" stroke-width="24" stroke-linecap="round"/>
                    <text x="${e.mx}" y="${e.my}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${lblCol}">${e.id}</text>
                  </g>
                `;
              }).join('')}

              <!-- Station nodes A, B, C -->
              ${[
                { pt: A, lbl: 'A', dx: -13, dy: 5 },
                { pt: B, lbl: 'B', dx: 13, dy: 5 },
                { pt: C, lbl: 'C', dx: 0, dy: -12 }
              ].map(({ pt, lbl, dx, dy }) => `
                <circle cx="${pt.x}" cy="${pt.y}" r="4.2" fill="#64748B" stroke="#FFFDF8" stroke-width="1.4" pointer-events="none"/>
                <text x="${pt.x + dx}" y="${pt.y + dy}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#334155" pointer-events="none">${lbl}</text>
              `).join('')}

              ${tracesHtml}
              <g id="s6-compass-layer" pointer-events="none">${compSvg}</g>
            </svg>
          </div>
          ${!locked ? `
            <div class="cr-bottom-bar">
              <div class="cr-util-group">
                <button class="cr-util-btn" id="s6-undo" type="button" ${!local.s6BaseId ? 'disabled' : ''}>撤销</button>
                <button class="cr-util-btn" id="s6-reset" type="button">重画</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="duo-method-card ${local.s6ComparedCount >= 1 && !local.s6Pick && !locked ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">直线距离最长的是：</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${['AB', 'AC', 'BC'].map((v) => {
              let cls = local.s6Pick === v ? 'selected' : '';
              if (checked && local.s6Pick === v) cls = v === 'AB' ? 'correct' : 'wrong';
              return `<button class="duo-seg-btn ${cls}" data-s6-pick="${v}" type="button" style="min-height:44px;font-size:15px;" ${locked ? 'disabled' : ''}>${v}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s6-edge]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const eid = el.dataset.s6Edge;
        const targetEdge = EDGES.find((e) => e.id === eid);
        if (!targetEdge) return;
        const layer = mainEl.querySelector('#s6-compass-layer');
        if (!local.s6BaseId) {
          const toPose = poseForEdge(targetEdge, targetEdge.len);
          animateCompassGlide(
            animState,
            layer,
            currentPose,
            toPose,
            { width: 320, height: 186, duration: 320 },
            () => {
              local.s6BaseId = eid;
              local.s6CompareId = '';
              local.s6ComparedList = [];
              local.feedback = null;
              render();
            }
          );
        } else if (eid === local.s6BaseId) {
          const toPose = poseForEdge(baseE, baseE.len);
          animateCompassGlide(
            animState,
            layer,
            currentPose,
            toPose,
            { width: 320, height: 186, duration: 380 },
            () => {
              local.s6CompareId = '';
              render();
            }
          );
        } else {
          const toPose = poseForEdge(targetEdge, baseE.len);
          animateCompassGlide(
            animState,
            layer,
            currentPose,
            toPose,
            { width: 320, height: 186, duration: 420 },
            () => {
              local.s6CompareId = eid;
              if (!local.s6ComparedList.includes(eid)) local.s6ComparedList.push(eid);
              local.s6ComparedCount += 1;
              local.feedback = null;
              render();
            }
          );
        }
      });
    });

    mainEl.querySelector('#s6-undo')?.addEventListener('click', () => {
      audio.tap();
      if (local.s6CompareId) {
        local.s6ComparedList = local.s6ComparedList.filter((x) => x !== local.s6CompareId);
        local.s6CompareId = local.s6ComparedList[local.s6ComparedList.length - 1] || '';
      } else {
        local.s6BaseId = '';
        local.s6ComparedList = [];
      }
      render();
    });

    mainEl.querySelector('#s6-reset')?.addEventListener('click', () => {
      audio.tap();
      local.s6BaseId = '';
      local.s6CompareId = '';
      local.s6ComparedList = [];
      local.s6ComparedCount = 0;
      local.feedback = null;
      render();
    });

    mainEl.querySelectorAll('[data-s6-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s6Pick = b.dataset.s6Pick;
        local.feedback = null;
        render();
      });
    });

    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: local.s6ComparedCount >= 1 && Boolean(local.s6Pick),
      missingMsg: !local.s6BaseId ? '请先点击一条线段取下长度' : (local.s6ComparedCount === 0 ? '请再点击另一条线段用圆规比一比' : '请选择最长的线段'),
      onCheck: () => {
        const ok = local.s6ComparedCount >= 1 && local.s6Pick === 'AB';
        recordResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 比较准确，AB 最长！',
            msg: '保持圆规开口不变，可以把任意斜向线段直接和另一条线段比长短，AB 最长。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再用圆规把两条线段比一比',
            msg: '可以点「重画」换取一条基准边，看看哪条线段比另外两条都长。'
          };
        }
        render();
      },
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  // =========================================================================
  // Step 7: 做练习 3/3 · 校园 Wi-Fi 覆盖（两圆重叠区域 + 答对后柔和科技光圈动效）
  // =========================================================================
  function renderStep7(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    // Unified exact coordinates (340x280, R = 80 — both full circles stay 100% inside map with wide clear overlap!)
    const REF_X1 = 130, REF_X2 = 210, REF_Y = 17, R = 80;
    const HA = { x: 122, y: 160 };
    const HB = { x: 218, y: 160 };
    // Overlap lens: x ∈ [138, 202] (64px wide), y ∈ [96, 224] (128px tall)
    // ① 阅读角 (74, 114):  dA=66.5<80 (in A),  dB=151.2>80 (out B)
    // ② 活动区 (170, 128): dA=57.7<80 (in A),  dB=57.7<80  (in B) => clearly centered inside overlap!
    // ③ 花坛   (266, 114): dA=151.2>80 (out A), dB=66.5<80  (in B)
    // ④ 校门   (170, 261): dA=111.8>80, dB=111.8>80 (out BOTH, clean below circle bottom y=240)
    const SPOTS = [
      { id: '1', label: '① 阅读角', x: 74, y: 114, ly: 101 },
      { id: '2', label: '② 活动区', x: 170, y: 128, ly: 115 },
      { id: '3', label: '③ 花坛', x: 266, y: 114, ly: 101 },
      { id: '4', label: '④ 校门', x: 170, y: 261, ly: 250 }
    ];

    // Guard against any stale/corrupted arcs not belonging to HA(122,160) or HB(218,160) with R=80
    if (local.s7CR && Array.isArray(local.s7CR.arcs) && local.s7CR.arcs.length > 0) {
      local.s7CR.arcs = local.s7CR.arcs.filter((a) => {
        const matchA = Math.hypot((a.cx ?? -999) - HA.x, (a.cy ?? -999) - HA.y) <= 2.5 && Math.abs((a.r ?? 0) - R) <= 2.5;
        const matchB = Math.hypot((a.cx ?? -999) - HB.x, (a.cy ?? -999) - HB.y) <= 2.5 && Math.abs((a.r ?? 0) - R) <= 2.5;
        return matchA || matchB;
      });
    }

    const circleADone = hasFullCircle(local.s7CR, HA.x, HA.y, R, { minCoverageDeg: 346 });
    const circleBDone = hasFullCircle(local.s7CR, HB.x, HB.y, R, { minCoverageDeg: 346 });

    // Invariant guard: never jump to a later phase unless the child has actually drawn the circles
    if (local.s7Phase >= 2 && !circleADone) {
      local.s7Phase = 0;
      local.s7CR = createEmptyCRState('compass');
      local.s7Pick = '';
    } else if (local.s7Phase >= 3 && !circleBDone) {
      local.s7Phase = 2;
      local.s7CR.centerPt = { id: 'HB', x: HB.x, y: HB.y };
      local.s7CR.pencilDeg = -18;
    }

    if (local.s7Phase === 1 && circleADone) {
      local.s7Phase = 2;
      local.s7CR.centerPt = { id: 'HB', x: HB.x, y: HB.y };
      local.s7CR.pencilDeg = -18;
    }
    if (local.s7Phase === 2 && circleBDone) {
      local.s7Phase = 3;
    }

    const banners = [
      ['第一步', '点击上方金色线段右端红点，用圆规取出最大信号覆盖距离'],
      ['第二步', '按住蓝色笔尖，绕热点 A 画一圈标出覆盖范围'],
      ['第三步', '保持圆规开口不变！按住蓝色笔尖，绕热点 B 画一圈'],
      ['第四步', '观察两个圆的重叠区域，选出两个热点都能覆盖到的地点']
    ];
    const [bTag, bTxt] = banners[Math.min(3, local.s7Phase)];

    // Post-solve ONLY: soft gold/blue expanding Wi-Fi ripples strictly clipped inside each circle + glowing overlap lens!
    const wifiSolvedFX = locked ? `
      <defs>
        <clipPath id="wifi-clip-a"><circle cx="${HA.x}" cy="${HA.y}" r="${R}"/></clipPath>
        <clipPath id="wifi-clip-b"><circle cx="${HB.x}" cy="${HB.y}" r="${R}"/></clipPath>
      </defs>
      <g pointer-events="none">
        <!-- Soft base tint inside drawn circles -->
        <circle cx="${HA.x}" cy="${HA.y}" r="${R}" fill="#DBB55A" fill-opacity="0.12"/>
        <circle cx="${HB.x}" cy="${HB.y}" r="${R}" fill="#6099C9" fill-opacity="0.12"/>
        <!-- Highlighted mathematical overlap lens (circle B clipped by circle A!) -->
        <g clip-path="url(#wifi-clip-a)">
          <circle class="b2-wifi-overlap" cx="${HB.x}" cy="${HB.y}" r="${R}" fill="#48B27A" fill-opacity="0.26"/>
        </g>
        <!-- Hotspot A gold expanding ripples (strictly clipped to r=80, 2.5s cycle) -->
        <g clip-path="url(#wifi-clip-a)">
          <circle class="b2-wifi-ripple" cx="${HA.x}" cy="${HA.y}" r="${R}" fill="none" stroke="#C8932E" stroke-width="2.4"/>
          <circle class="b2-wifi-ripple delay" cx="${HA.x}" cy="${HA.y}" r="${R}" fill="none" stroke="#D9A84A" stroke-width="1.8"/>
        </g>
        <!-- Hotspot B blue expanding ripples (strictly clipped to r=80, 2.5s cycle) -->
        <g clip-path="url(#wifi-clip-b)">
          <circle class="b2-wifi-ripple" cx="${HB.x}" cy="${HB.y}" r="${R}" fill="none" stroke="#3B82C4" stroke-width="2.4"/>
          <circle class="b2-wifi-ripple delay" cx="${HB.x}" cy="${HB.y}" r="${R}" fill="none" stroke="#60A5FA" stroke-width="1.8"/>
        </g>
      </g>
    ` : '';

    const sceneBefore = `
      <!-- Top reference segment: 最大信号覆盖距离 (length R = 80) -->
      <line x1="${REF_X1}" y1="${REF_Y}" x2="${REF_X2}" y2="${REF_Y}" stroke="#AD8438" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M ${REF_X1} ${REF_Y - 6} V ${REF_Y + 6} M ${REF_X2} ${REF_Y - 6} V ${REF_Y + 6}" stroke="#AD8438" stroke-width="2.4" stroke-linecap="round"/>
      <text x="170" y="${REF_Y + 23}" text-anchor="middle" font-size="12" font-weight="800" fill="#8C5B12">最大信号覆盖距离</text>

      <!-- Clean top-down campus map -->
      <rect x="8" y="48" width="324" height="226" rx="12" fill="#EAECDD"/>
      <path d="M 12 160 H 328 M 170 48 V 274" stroke="#FFFFFF" stroke-width="18"/>
      <rect x="24" y="72" width="76" height="52" rx="7" fill="#D9D9C7"/>
      <rect x="240" y="72" width="76" height="52" rx="7" fill="#D9D9C7"/>
      <rect x="134" y="99" width="72" height="39" rx="7" fill="${locked ? '#C2E5CE' : '#D2DFD0'}" stroke="${locked ? '#3A9A66' : 'none'}" stroke-width="${locked ? 1.5 : 0}"/>

      <!-- Post-solve Wi-Fi ripples & overlap glow (ONLY after correct answer!) -->
      ${wifiSolvedFX}

      <!-- Hotspot A refined compact Wi-Fi pin -->
      <g pointer-events="none">
        <circle cx="${HA.x}" cy="${HA.y}" r="10.5" fill="rgba(255,253,248,0.94)" stroke="${local.s7Phase === 1 && !locked ? '#C88D2A' : 'rgba(173,132,56,0.45)'}" stroke-width="${local.s7Phase === 1 && !locked ? 1.6 : 1}"/>
        <path d="M ${HA.x - 6.2} ${HA.y - 1.6} Q ${HA.x} ${HA.y - 7.6} ${HA.x + 6.2} ${HA.y - 1.6} M ${HA.x - 3.9} ${HA.y + 0.9} Q ${HA.x} ${HA.y - 3.1} ${HA.x + 3.9} ${HA.y + 0.9}" fill="none" stroke="#B07D26" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="${HA.x}" cy="${HA.y + 3.6}" r="1.75" fill="#B07D26"/>
        <text x="${HA.x}" y="${HA.y + 21}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9A6D1F">热点 A</text>
      </g>

      <!-- Hotspot B refined compact Wi-Fi pin -->
      <g pointer-events="none">
        <circle cx="${HB.x}" cy="${HB.y}" r="10.5" fill="rgba(255,253,248,0.94)" stroke="${local.s7Phase === 2 && !locked ? '#3B82C4' : 'rgba(75,133,181,0.45)'}" stroke-width="${local.s7Phase === 2 && !locked ? 1.6 : 1}"/>
        <path d="M ${HB.x - 6.2} ${HB.y - 1.6} Q ${HB.x} ${HB.y - 7.6} ${HB.x + 6.2} ${HB.y - 1.6} M ${HB.x - 3.9} ${HB.y + 0.9} Q ${HB.x} ${HB.y - 3.1} ${HB.x + 3.9} ${HB.y + 0.9}" fill="none" stroke="#3B7BB5" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="${HB.x}" cy="${HB.y + 3.6}" r="1.75" fill="#3B7BB5"/>
        <text x="${HB.x}" y="${HB.y + 21}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#356C9A">热点 B</text>
      </g>

      <!-- 4 Campus Locations -->
      ${SPOTS.map((sp) => {
        const isCorrectSpot = locked && sp.id === '2';
        return `
          <g pointer-events="none">
            ${isCorrectSpot ? `<circle class="b2-catch-spark" cx="${sp.x}" cy="${sp.y}" r="11" fill="rgba(58,154,102,0.28)" stroke="#237A4B" stroke-width="1.8"/>` : ''}
            <circle cx="${sp.x}" cy="${sp.y}" r="4.2" fill="${isCorrectSpot ? '#237A4B' : '#20364B'}" stroke="#FFFDF8" stroke-width="1.4"/>
            <text x="${sp.x}" y="${sp.ly}" text-anchor="middle" font-size="12" font-weight="800" fill="${isCorrectSpot ? '#1A6B40' : '#20364B'}">${sp.label}</text>
          </g>
        `;
      }).join('')}
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校安装了两个 Wi-Fi 热点，它们的最大信号覆盖距离相同。用圆规画出覆盖范围，找出两个热点的信号都能覆盖到的地点。</h1>
      <div class="duo-stage" style="gap:8px;">
        ${renderStepBanner(bTag, bTxt, local.s7Phase === 3 && locked)}
        <div id="cr-host"></div>
        <div class="duo-method-card ${local.s7Phase === 3 && !locked && !local.s7Pick ? 'b2-card-breathe' : ''}" style="gap:7px;">
          <div style="font-size:13px;font-weight:800;color:#172B46;">两个热点都能覆盖到的地点是：</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
            ${SPOTS.map((sp) => {
              let cls = local.s7Pick === sp.id ? 'is-sel' : '';
              if (checked && local.s7Pick === sp.id) cls = sp.id === '2' ? 'is-ok' : 'is-err';
              return `<button class="b1-pill ${cls}" data-s7="${sp.id}" type="button" ${locked ? 'disabled' : ''}>${sp.label}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (local.s7Phase === 0) {
      const host = mainEl.querySelector('#cr-host');
      host.innerHTML = `
        <div class="cr-shell is-minimal">
          <div class="cr-canvas-plain">
            <svg class="cr-svg" viewBox="0 0 340 282" role="img" aria-label="校园 Wi-Fi 覆盖平面图">
              ${sceneBefore}
              <g id="s7-compass-layer" pointer-events="none">
                ${buildRealisticCompassInnerSVG(REF_X1, REF_Y, REF_X1 + 32, REF_Y, {
                  showGuideCircle: false, showRotateHint: false, labelParts: false, hidePencilHotzone: true, r: 32, width: 340, height: 282
                })}
              </g>
              ${!locked ? `
                <g data-s7-measure="1" style="cursor:pointer;">
                  <rect x="${REF_X1 - 8}" y="${REF_Y - 16}" width="${R + 24}" height="34" fill="transparent"/>
                  ${svgRedPulseTarget(REF_X2, REF_Y, { hitR: 26, dotR: 5.2 })}
                </g>
              ` : ''}
            </svg>
          </div>
          <div class="cr-bottom-bar">
            <div class="cr-util-group">
              <button class="cr-util-btn" type="button" disabled>撤销</button>
              <button class="cr-util-btn" id="s7-reset" type="button" ${locked ? 'disabled' : ''}>重画</button>
            </div>
          </div>
        </div>
      `;
      host.querySelector('[data-s7-measure]')?.addEventListener('click', () => {
        audio.tap();
        const layer = host.querySelector('#s7-compass-layer');
        animateCompassGlide(
          animState,
          layer,
          { cx: REF_X1, cy: REF_Y, r: 32, ang: 0 },
          { cx: REF_X1, cy: REF_Y, r: R, ang: 0 },
          { width: 340, height: 282, duration: 280 },
          () => {
            animateCompassGlide(
              animState,
              layer,
              { cx: REF_X1, cy: REF_Y, r: R, ang: 0 },
              { cx: HA.x, cy: HA.y, r: R, ang: -18 },
              { width: 340, height: 282, duration: 420 },
              () => {
                local.s7Phase = 1;
                local.s7CR = createEmptyCRState('compass');
                local.s7CR.pencilDeg = -18;
                local.feedback = null;
                render();
              }
            );
          }
        );
      });
    } else {
      const onB = local.s7Phase >= 2;
      const activeH = onB ? HB : HA;
      mountCompassRuler(mainEl.querySelector('#cr-host'), {
        width: 340,
        height: 282,
        tools: ['compass'],
        minimalLayout: true,
        hideStepBtns: true,
        locked,
        showIntersectionTargets: false,
        extraSvgBefore: sceneBefore,
        presetCompass: {
          cx: activeH.x,
          cy: activeH.y,
          r: R,
          startDeg: -18,
          centerId: onB ? 'HB' : 'HA',
          lockCenter: true,
          showGuideCircle: false,
          showRotateHint: local.s7Phase < 3,
          labelParts: false,
          hideOnComplete: true,
          arcColor: onB ? '#4B85B5' : '#BC923B',
          isCompleted: () => (onB ? circleBDone : circleADone)
        },
        points: [],
        state: local.s7CR,
        onReset: () => {
          local.s7Phase = 0;
          local.s7CR = createEmptyCRState('compass');
        },
        onStateChange: () => {
          local.feedback = null;
          render();
        }
      });
    }

    mainEl.querySelectorAll('[data-s7]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s7Pick = b.dataset.s7;
        local.feedback = null;
        render();
      });
    });

    const bothDone = circleADone && circleBDone;
    renderFooterBar(footerEl, {
      feedback: local.feedback,
      ready: bothDone && Boolean(local.s7Pick),
      missingMsg: !bothDone ? '请按步骤先画出热点 A 和热点 B 的覆盖范围圆' : '请选择两个热点都能覆盖到的地点',
      onCheck: () => {
        const ok = bothDone && local.s7Pick === '2';
        recordResult(7, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 找对了，是 ② 活动区！',
            msg: '你找到了两个 Wi-Fi 热点共同覆盖的区域！原来，圆规还能帮助我们规划无线网络。'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            head: '再找找两个圆的重叠区域',
            msg: '只有同时落在金色圆（热点 A）和蓝色圆（热点 B）里面的地点，才能收到两个热点的信号哦。'
          };
        }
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
        badgeKey: 'drafting_compass',
        kickerText: '第四单元第 02 课通关 · 《捕食范围》勋章已点亮',
        studentName: state.studentName,
        subText: '《捕食范围》学例题 · 理知识 · 做练习 8 关全通！',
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
      unitHeader: '第四单元 · 尺规作图',
      lessonSub: '第2课 · 捕食范围',
      kpBanner: STEP_KP_BANNERS[local.step] || STEP_KP_BANNERS[0],
      step: local.step,
      totalSteps: TOTAL_STEPS,
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });
    [renderStep0, renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6, renderStep7][local.step](mainEl, footerEl);
  }

  render();
}
