// 第六单元 第2课：分一分（二）（分割神殿 · 阿尔忒弥斯守护，t07-l2）
// 核心主题：分数到底是谁的几分之几？（理解部分与整体的关系）
// Structure: 4 学例题 + 1 理知识 + 3 做练习 = 8 顶层任务 -> 课后阿尔忒弥斯独白 -> Victory
// Strictly follows all confirmed design decisions & mobile layout norms:
// - Step 0 (EX1): Short animated teaching (NO quiz/check), realistic mooncake split into 4 -> "1/4个月饼" & "这个月饼的1/4"
// - Step 1 (EX2): Two different-size colored papers (bottom-aligned, safe 16-20px spacing, unscaled copy overlap)
// - Step 2 (EX3): Two ribbons with identical blue piece (1/2 vs 1/4, copy overlap proves equal length)
// - Step 3 (EX4): High-speed water splash photography (same-scene 1s blur vs sharp freeze + 1秒 timeline local zoom loupe)
// - Step 4 (KN):  Different shapes, equal area (4-piece square, NO grid before check -> progressive 4x4 grid + 4格 + 1/4)
// - Step 5 (PR1): Earth Observer ★ (rotating 3D-feel globe, 7/10 water, expands 10-slot ratio bar on correct)
// - Step 6 (PR2): Mini Audio Editor ★★ (50s waveform, NO reserved anim height before check, inline horizontal "占原录音的 [2/5]", on-demand trim merge "共剪去20秒", NO duplicate 2/5 or extra "回答正确" row)
// - Step 7 (PR3): Restore Temple Mosaic ★★★ (120x60 blue-gold diamond mural + 30/40/60 clickable fragments -> 3-split -> exact match -> snap to complete 4/4!)

import { audio } from '../audio.js?v=223';
import { createLessonSession } from '../lesson-session.js?v=223';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=223';
import { keypad } from '../keypad.js?v=223';
import {
  renderLessonShell,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=223';
import { GOD_VOICE_PROFILES } from '../lesson-intro.js?v=223';
import { narrationSync } from '../narration-sync.js?v=223';
import { mountFraction2Outro } from '../lesson-outro.js?v=223';
import { T07_L2_AUDIO } from '../t07-l2-audio-manifest.js?v=223';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 1;
const ARTEMIS = GOD_VOICE_PROFILES.artemis;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">一个分数，两种表达（月饼示意）</span>',
  '★ 知识点 2：<span class="kp-text-gold">大小不同的彩纸（整体决定大小）</span>',
  '★ 知识点 3：<span class="kp-text-gold">一样长的彩带（整体决定分数）</span>',
  '★ 知识点 4：<span class="kp-text-gold">高速摄影师（分数与时间）</span>',
  '★ 理知识：<span class="kp-text-gold">不同形状的平均分</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">地球观察员 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">小小录音剪辑师 ★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">修复神殿壁画 ★★★</span>'
];

const CUE_TEXT = {
  ex1_teach_full: '把一个月饼平均分成4份。每人得到其中的1份。我们可以说，每人得到了四分之一个月饼。也可以说，每人得到了这个月饼的四分之一。两种说法不同，表示的量却相同。',
  ex2_enter: '仔细观察这两张彩纸，它们都涂了自己的四分之一。看看蓝色部分一样大吗？',
  ex2_wrong: '两张纸都平均分成了4份，但每张纸原来的大小一样吗？请再观察一下。',
  ex2_ok_full: '它们都是各自彩纸的四分之一。但是，两张完整彩纸的大小不同。我们把这两个四分之一放在一起比较。你发现了吗？相同的分数，不代表实际数量一定相同。所以，看到一个分数时，我们要先找到它所对应的整体。',
  ex3_enter: '两段蓝色彩带一样长。请分别观察它们所在的整条彩带，用分数表示出来。',
  ex3_wrong: '蓝色部分一样长，但两条彩带的完整长度不同。请分别数一数，每条彩带被平均分成了几份。',
  ex3_ok_full: '这两段蓝色彩带明明一样长。第一条彩带平均分成了2份，蓝色部分是它的二分之一。第二条彩带平均分成了4份，蓝色部分是它的四分之一。实际长度相同，但因为整体不同，它们所表示的分数也不同。',
  ex4_enter: '相机可以捕捉非常短暂的瞬间。想一想，八百分之一秒表示多长的时间？',
  ex4_wrong: '想一想，八百分之一秒是非常短的一瞬间，它是把1秒平均分成800份后的其中1份，再看看选项吧。',
  ex4_ok_full: '相机的曝光时间越短，就越有机会捕捉清晰的运动瞬间。八百分之一秒，就是把完整的1秒平均分成800份，再取其中很小的1份。原来，分数不仅能表示面积和长度，还能表示非常短暂的时间。',
  kn_enter: '这4块彩纸的形状不完全相同。你能判断它们的面积是否相等吗？',
  kn_wrong: '虽然这4块的形状不同，但我们可以用同样大小的小方格来比一比，数数每一块各占几个小方格吧。',
  kn_ok_full: '这4块彩纸的形状确实不完全相同。我们用同样大小的小方格来比较它们的面积。第一块占4格，第二块也占4格，两个长方形同样各占4格。原来，平均分不要求形状相同。只要每一份的面积相等，就是平均分。',
  pr1_enter: '地球表面大约有十分之七被水覆盖。如果把地球表面平均分成10份，那么水覆盖了其中的几份？',
  pr1_wrong: '再看看分数十分之七，分母10表示平均分成10份，分子7表示其中的几份呢？',
  pr1_ok_full: '我们把地球的全部表面看作一个整体，平均分成10份，其中大约7份被水覆盖。这就是十分之七所表示的意思。科学家可以用分数来描述自然世界中的数量关系。',
  pr2_enter: '请观察原来的录音和需要剪去的部分，用分数表示剪去的时间。',
  pr2_wrong: '题目问的是原来录音的几分之几，不是剩下录音的几分之几。再看看最初的时间轴。',
  pr2_ok_full: '原来的录音一共有50秒。每10秒是一份，一共有5份。剪去开头和结尾，一共剪去了2份。所以，剪去的是原录音的五分之二。虽然剪辑后只剩下30秒，但这道题问的是原来的录音，所以整体仍然是50秒。',
  pr3_enter: '神殿的壁画还缺少一部分。观察现有壁画，找出能够补齐它的碎片吧。',
  pr3_wrong: '已经有3个四分之一，还需要1个四分之一。试着把现有的壁画平均分成3份，再选一个与其中一份一样大的碎片。',
  pr3_ok_full: '现有壁画是完整壁画的四分之三。也就是说，它包含3个四分之一。只要再找到一个同样大的四分之一，就能补成完整的壁画。正好一样大！4个四分之一，组成一个完整的整体。这次我们没有先知道整体，却能根据分数反过来找到它。',
  outro_full: 'Melody，上一节课，我们学会了用新的计数单位来表示数量。今天，我们又发现，分数还可以描述部分与整体之间的关系。同样的分数，实际大小可能不同。同样大小的一部分，也可能对应不同的分数。以后，无论是学习百分数、比，还是分析生活中的数据，我们都需要先找到正确的整体。下一次，我们还会发现，一个整体不仅可以是一个物体，也可以是许多个物体。你又为自己的数学知识世界增添了一块重要的基石！'
};

function cueObj(id, extra = {}) {
  const meta = T07_L2_AUDIO[id] || {};
  return {
    id,
    text: extra.text || CUE_TEXT[id] || '',
    audioUrl: meta.url || '',
    dur: meta.dur || 3.5,
    ...extra
  };
}

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    phase: 'lesson', // 'lesson' | 'outro' | 'victory'
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    feedback: null,
    activeBlankKey: null,

    // Narration state
    narrationActive: false,
    narrationSubtitle: '',
    narrationMode: 'idle',
    narrationNotice: '',
    explained: {},
    enteredSteps: {},
    outroCompletedOnce: false,

    // Step 0: EX1 Mooncake teaching (no quiz)
    ex1CutStage: 0,      // 0=whole, 1=vertical, 2=cross(4 parts)
    ex1HlQuarter: false,
    ex1ShowExpr1: false,
    ex1ShowExpr2: false,
    ex1BothGlow: false,

    // Step 1: EX2 Different-size colored papers
    ex2Pick: '',
    ex2HlQuarter: '',    // '' | 'sm' | 'lg' | 'both'
    ex2HlWhole: '',      // '' | 'sm' | 'lg' | 'both'
    ex2CopyShow: false,
    ex2CopyMoved: false,
    ex2ShowConcl: false,

    // Step 2: EX3 Same-length ribbons (1/2 vs 1/4)
    ex3ANum: '', ex3ADen: '',
    ex3BNum: '', ex3BDen: '',
    ex3CopyOverlap: false,
    ex3HlWhole: '',      // '' | 'a' | 'b'
    ex3HlPartA: -1,
    ex3HlPartB: -1,
    ex3ShowConcl: false,

    // Step 3: EX4 High-speed water splash photography
    ex4Pick: '',
    ex4DropIntroDone: false,
    ex4HlCard: '',       // '' | 'blur' | 'sharp'
    ex4ShowTimeline: false,
    ex4ShowZoom: false,
    ex4ZoomLit: false,

    // Step 4: KN Different shapes, equal area
    knPick: '',
    knHlPart: -1,        // -1 | 0..3 | 10(left 2) | 11(right 2)
    knGridStage: 0,      // 0 | 1(v) | 2(v+h)
    knLitCells: 0,       // 0..16 progressive individual small-square illumination across pieces 0->1->2->3
    knShowConcl: false,
    knWrongGuiding: false,

    // Step 5: PR1 Earth Observer ★
    pr1Pick: '',
    pr1GlobeAura: false,
    pr1ShowBar: false,
    pr1BlueCount: 0,     // 0..7
    pr1ShowLegend: false,

    // Step 6: PR2 Mini Audio Editor ★★
    pr2Num: '', pr2Den: '',
    pr2HlFull: false,
    pr2HlSeg: -1,        // 0..4
    pr2ShowTrim: false,  // Expands ONLY after correct!
    pr2TrimMerged: false,
    pr2PulseAns: false,

    // Step 7: PR3 Restore Temple Mosaic ★★★
    pr3Pick: '',         // '甲' | '乙' | '丙'
    pr3HintOpen: false,
    pr3HlMural: false,
    pr3SplitLines: 0,    // 0 | 1 | 2
    pr3CompareShow: false,
    pr3CompareAligned: false,
    pr3MatchGlow: false,
    pr3Snapped: false,
    pr3LitQuarters: 0    // 0..4
  };
}

function parsePosInt(v) {
  const s = String(v ?? '').trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

// Reusable vertical stacked fraction display (follows v215 color rule: light-blue num, matching navy bar & den)
function renderFracDisplay(num, den, { hlNum = false, hlDen = false, size = 'md' } = {}) {
  return `
    <span class="f1-frac f1-frac-${size}" aria-label="${den}分之${num}">
      <span class="f1-frac-num num-font ${hlNum ? 'is-hl-num' : ''}">${num}</span>
      <span class="f1-frac-bar"></span>
      <span class="f1-frac-den num-font ${hlDen ? 'is-hl-den' : ''}">${den}</span>
    </span>
  `;
}

// Reusable vertical stacked fraction input box (always vertical structure!)
function renderFracInput({ numKey, denKey, numVal, denVal, activeKey, locked, checked, okNum, okDen, hintDen = false, hintNum = false, compact = false }) {
  const numCls = checked
    ? (okNum ? 'is-correct' : 'is-wrong')
    : (activeKey === numKey ? 'is-active' : (hintNum ? 'is-frac-pulse' : ''));
  const denCls = checked
    ? (okDen ? 'is-correct' : 'is-wrong')
    : (activeKey === denKey ? 'is-active' : (hintDen ? 'is-frac-pulse' : ''));

  return `
    <div class="f2-frac-inp ${compact ? 'is-compact' : ''}">
      <button class="f1-frac-box f2-frac-box num-font ${numCls}" data-kb="${numKey}" type="button" aria-label="分子" ${locked ? 'disabled' : ''}>${numVal || '?'}</button>
      <div class="f2-frac-inp-bar" aria-hidden="true"></div>
      <button class="f1-frac-box f2-frac-box num-font ${denCls}" data-kb="${denKey}" type="button" aria-label="分母" ${locked ? 'disabled' : ''}>${denVal || '?'}</button>
    </div>
  `;
}

// Unified Artemis Top Guide Bar inside drawing card (never jumps height!)
function renderGuideBar({ locked = false, hideOkChip = false, narrationMode = 'idle' } = {}) {
  const voicePillInner = narrationMode === 'playing'
    ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
    : (narrationMode === 'blocked'
      ? '<span>▶ 点击播放讲解</span>'
      : ((narrationMode === 'silent' || narrationMode === 'fallback')
        ? '<span>图示讲解中</span>'
        : '<span>↺ 重听</span>'));
  const leftHtml = (locked && !hideOkChip)
    ? `<span class="f1-ok-chip">✓ 回答正确</span>`
    : `<span class="f1-stage-hint-chip">阿尔忒弥斯引导</span>`;
  return `
    <div class="f1-stage-mini-bar f2-guide-bar">
      ${leftHtml}
      <button class="mj-demeter-bubble-btn f1-voice-pill ${narrationMode === 'playing' ? 'is-playing' : ''} ${narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
        ${voicePillInner}
      </button>
    </div>
  `;
}

// Clean flat/semi-flat vector scalloped mooncake helper (matches chocolate bar & temple window art style!)
function buildScallopedMooncakePath(cx, cy, rInner = 73, rOuter = 78.5, lobes = 16) {
  const pts = [];
  for (let i = 0; i < lobes; i += 1) {
    const a0 = (i * 2 * Math.PI) / lobes;
    const aMid = ((i + 0.5) * 2 * Math.PI) / lobes;
    const a1 = ((i + 1) * 2 * Math.PI) / lobes;
    const x0 = cx + rInner * Math.cos(a0);
    const y0 = cy + rInner * Math.sin(a0);
    const xc = cx + (rOuter + 2.6) * Math.cos(aMid);
    const yc = cy + (rOuter + 2.6) * Math.sin(aMid);
    const x1 = cx + rInner * Math.cos(a1);
    const y1 = cy + rInner * Math.sin(a1);
    if (i === 0) pts.push(`M ${x0.toFixed(2)} ${y0.toFixed(2)}`);
    pts.push(`Q ${xc.toFixed(2)} ${yc.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

function renderFlatMooncakeSvg({ cutStage = 0, hlQ = false } = {}) {
  const cx = 140, cy = 108;
  const rimPath = buildScallopedMooncakePath(cx, cy, 72.5, 78, 16);
  // Subtle symmetrical 8-petal lotus relief (low contrast, ZERO grid lines!)
  const petals = Array.from({ length: 8 }, (_, i) => {
    const deg = i * 45 + 22.5;
    return `<path d="M ${cx} ${cy - 10} C ${cx - 11} ${cy - 24}, ${cx - 9} ${cy - 44}, ${cx} ${cy - 50} C ${cx + 9} ${cy - 44}, ${cx + 11} ${cy - 24}, ${cx} ${cy - 10} Z" transform="rotate(${deg} ${cx} ${cy})" fill="rgba(255,236,192,0.22)" stroke="#B56E22" stroke-width="1.35" stroke-opacity="0.46"/>`;
  }).join('');

  return `
    <svg class="f2-mooncake-svg" id="ex1-mc-svg" viewBox="0 0 280 220" role="img" aria-label="一家四口平均分成4份的圆形月饼">
      <defs>
        <clipPath id="f2McClip">
          <path d="${rimPath}"/>
        </clipPath>
        <radialGradient id="f2McFlatShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stop-color="#6B4418" stop-opacity="0.16"/>
          <stop offset="55%"  stop-color="#6B4418" stop-opacity="0.09"/>
          <stop offset="82%"  stop-color="#6B4418" stop-opacity="0.03"/>
          <stop offset="100%" stop-color="#6B4418" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="f2McPastry" cx="42%" cy="36%" r="65%">
          <stop offset="0%"   stop-color="#F6CB7A"/>
          <stop offset="58%"  stop-color="#DF9C44"/>
          <stop offset="100%" stop-color="#C17624"/>
        </radialGradient>
        <radialGradient id="f2McInner" cx="44%" cy="38%" r="62%">
          <stop offset="0%"   stop-color="#F9D792"/>
          <stop offset="70%"  stop-color="#E7AA52"/>
          <stop offset="100%" stop-color="#CE8530"/>
        </radialGradient>
      </defs>

      <!-- Gentle airy flat-vector shadow -->
      <ellipse cx="${cx + 3}" cy="${cy + 10}" rx="98" ry="92" fill="url(#f2McFlatShadow)"/>

      <!-- Scalloped golden pastry base -->
      <path d="${rimPath}" fill="url(#f2McPastry)" stroke="#8B4F14" stroke-width="2.2" stroke-linejoin="round"/>

      <!-- Delicate recessed inner frame & low-contrast lotus relief (no distracting grids!) -->
      <circle cx="${cx}" cy="${cy}" r="60" fill="url(#f2McInner)" stroke="#9E5E1B" stroke-width="1.6" stroke-opacity="0.65"/>
      <circle cx="${cx}" cy="${cy}" r="54.5" fill="none" stroke="#FFF2D0" stroke-width="1.1" stroke-opacity="0.42" stroke-dasharray="3.5 3.5"/>
      ${petals}
      <circle cx="${cx}" cy="${cy}" r="11" fill="#E8AC55" stroke="#B56E22" stroke-width="1.35" stroke-opacity="0.52"/>
      <circle cx="${cx}" cy="${cy}" r="4.5" fill="#FBE1A8" opacity="0.6"/>

      <!-- Subtle top-left gloss arc matching chocolate bar finish -->
      <path d="M ${cx - 46} ${cy - 44} A 64 64 0 0 1 ${cx + 24} ${cy - 58}" fill="none" stroke="rgba(255,250,235,0.45)" stroke-width="2.4" stroke-linecap="round"/>

      <!-- Top-right 1/4 highlight clipped cleanly to the scalloped rim (crisp vibrant sky-blue!) -->
      <g id="ex1-mc-hl" clip-path="url(#f2McClip)" style="opacity:${hlQ ? 1 : 0};transition:opacity 0.35s ease;">
        <rect x="${cx}" y="${cy - 84}" width="84" height="84" fill="rgba(59,130,246,0.70)"/>
        <path d="M ${cx} ${cy} L ${cx} ${cy - 78} A 78 78 0 0 1 ${cx + 78} ${cy} Z" fill="none" stroke="#1D4ED8" stroke-width="3.2"/>
      </g>

      <!-- 2 crisp divider lines drawn sequentially across mooncake -->
      <g clip-path="url(#f2McClip)" stroke="#FFFDF8" stroke-width="3.2" stroke-linecap="round">
        <line id="ex1-cut-v" class="f2-draw-line ${cutStage >= 1 ? 'is-drawn' : ''}" x1="${cx}" y1="${cy - 80}" x2="${cx}" y2="${cy + 80}"/>
        <line id="ex1-cut-h" class="f2-draw-line ${cutStage >= 2 ? 'is-drawn' : ''}" x1="${cx - 80}" y1="${cy}" x2="${cx + 80}" y2="${cy}"/>
      </g>

      <!-- Crisp outer rim stroke re-stroked on top so white cut lines tuck neatly inside border -->
      <path d="${rimPath}" fill="none" stroke="#8B4F14" stroke-width="2.2" stroke-linejoin="round" pointer-events="none"/>
    </svg>
  `;
}

// Reusable blue-and-gold Olympus diamond mosaic tile SVG generator (exact mathematical scale: 1 unit = 1.5 SVG px)
function renderMosaicPatternDefs(uid = 'f2m') {
  return `
    <defs>
      <linearGradient id="${uid}Bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E467A"/>
        <stop offset="100%" stop-color="#15325B"/>
      </linearGradient>
      <linearGradient id="${uid}Gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F7DF9C"/>
        <stop offset="100%" stop-color="#C9963B"/>
      </linearGradient>
      <pattern id="${uid}Diamond" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="url(#${uid}Bg)"/>
        <polygon points="10,2 18,10 10,18 2,10" fill="rgba(59,130,246,0.34)" stroke="url(#${uid}Gold)" stroke-width="1.15"/>
        <polygon points="10,6.5 13.5,10 10,13.5 6.5,10" fill="#F3D27E" opacity="0.88"/>
        <rect x="0.4" y="0.4" width="19.2" height="19.2" fill="none" stroke="rgba(255,240,196,0.18)" stroke-width="0.6"/>
      </pattern>
    </defs>
  `;
}

export function mountUnit7Lesson2Fenyifen2(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = makeInitialLocal();
  const animState = { rafId: null, timers: [] };
  let outroCtrl = null;
  let replayFn = null;

  // Staggered background preload (strict concurrency=2)
  if (state.soundEnabled) {
    narrationSync.preloadBackground([
      'ex1_teach_full',
      'ex2_enter', 'ex2_ok_full', 'ex2_wrong',
      'ex3_enter', 'ex3_ok_full', 'ex3_wrong',
      'ex4_enter', 'ex4_ok_full', 'ex4_wrong',
      'kn_enter', 'kn_ok_full', 'kn_wrong',
      'pr1_enter', 'pr1_ok_full', 'pr1_wrong',
      'pr2_enter', 'pr2_ok_full', 'pr2_wrong',
      'pr3_enter', 'pr3_ok_full', 'pr3_wrong',
      'outro_full'
    ].map((k) => T07_L2_AUDIO[k]?.url));
  }

  // Deep link support (#t07-l2/0..7 or #t07-l2/8 for outro)
  const directJump = window.__OLYMPUS_DIRECT_STEP__;
  const jumpToOutro = Boolean(directJump && directJump.lessonId === 't07-l2' && directJump.step === TOTAL_STEPS);
  const directLessonStep = (directJump && directJump.lessonId === 't07-l2' && Number.isInteger(directJump.step) && directJump.step >= 0 && directJump.step < TOTAL_STEPS)
    ? directJump.step
    : null;
  if (jumpToOutro) window.__OLYMPUS_DIRECT_STEP__ = null;

  function cleanupActive() {
    narrationSync.stop();
    stopAnimState(animState);
    if (outroCtrl) {
      outroCtrl.destroy();
      outroCtrl = null;
    }
    local.narrationActive = false;
  }

  const session = createLessonSession({
    lessonId: 't07-l2',
    templeId: 't07',
    lessonTitle: '分一分（二）',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '一个分数，两种表达', '大小不同的彩纸', '一样长的彩带', '高速摄影师',
      '不同形状的平均分', '地球观察员', '小小录音剪辑师', '修复神殿壁画'
    ],
    local,
    onRender: () => {
      cleanupActive();
      local.phase = 'lesson';
      local.narrationSubtitle = '';
      local.narrationMode = 'idle';
      local.narrationNotice = '';
      render();
    },
    onLeave: () => {
      cleanupActive();
      keypad.close();
      onBack();
    },
    onVictory: () => {
      enterOutro();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    const keepStep = Math.min(local.step || 0, TOTAL_STEPS - 1);
    Object.assign(local, fresh, { step: keepStep });
  }
  if (!local.explained || typeof local.explained !== 'object') local.explained = {};
  if (!local.enteredSteps || typeof local.enteredSteps !== 'object') local.enteredSteps = {};

  if (previewVictory) {
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
  } else if (jumpToOutro) {
    local.phase = 'outro';
  } else if (local.phase === 'outro' || local.phase === 'victory') {
    clearLessonDraft('t07-l2');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    if (directLessonStep !== null) local.step = directLessonStep;
  } else if (directLessonStep !== null) {
    local.phase = 'lesson';
  }

  function recordFirstAttempt(idx, ok) {
    if (local.scoredSteps[idx] === undefined) {
      local.scoredSteps[idx] = ok;
      if (ok) local.correctCount += 1;
    }
    if (!ok) session.markStepResult(idx, false);
  }

  function finalizeStepDone(idx) {
    if (local.scoredSteps[idx] === undefined) {
      local.scoredSteps[idx] = true;
      local.correctCount += 1;
    }
    session.markStepResult(idx, true);
  }

  function openNotes() {
    narrationSync.pause();
    openNotesDialog('分一分（二）', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">分数与整体的关系</div>
        <div>• 同一个分数，<strong>整体不同</strong>，实际大小也可能不同。</div>
        <div>• 同样长或同样大的一部分，如果所在的<strong>整体不同</strong>，对应的分数也会不同。</div>
        <div>• 每次看到分数，都要先找准<strong>它所对应的整体</strong>。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">平均分与反推整体</div>
        <div>• 平均分不要求每份形状相同，只要求<strong>面积或大小相等</strong>。</div>
        <div>• 已知几分之几对应的部分，也能反过来拼出完整的整体。</div>
      </div>
    `);
    const obs = new MutationObserver(() => {
      if (!document.querySelector('.notes-modal-backdrop')) {
        obs.disconnect();
        narrationSync.resume();
      }
    });
    obs.observe(document.body, { childList: true });
  }

  function syncNarrationDOM() {
    const subText = container.querySelector('#f1-sub-text');
    const pill = container.querySelector('#f1-voice-pill');
    if (subText) {
      subText.textContent = local.narrationNotice
        ? `${local.narrationNotice} ${local.narrationSubtitle || ''}`.trim()
        : (local.narrationSubtitle || '');
    }
    if (pill) {
      pill.classList.toggle('is-playing', local.narrationMode === 'playing');
      pill.classList.toggle('is-needs-tap', local.narrationMode === 'blocked');
      if (local.narrationMode === 'playing') {
        pill.innerHTML = '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>';
      } else if (local.narrationMode === 'blocked') {
        pill.innerHTML = '<span>▶ 点击播放讲解</span>';
      } else if (local.narrationMode === 'silent' || local.narrationMode === 'fallback') {
        pill.innerHTML = '<span>图示讲解中</span>';
      } else {
        pill.innerHTML = '<span>↺ 重听</span>';
      }
    }
  }

  function bindVoiceControls(mainEl) {
    const pill = mainEl.querySelector('#f1-voice-pill');
    if (pill) {
      pill.addEventListener('click', () => {
        audio.tap();
        if (local.narrationMode === 'blocked') {
          narrationSync.retryBlockedPlay();
        } else if (replayFn) {
          replayFn(true);
        }
      });
    }
  }

  function playEnterCue(cueId) {
    local.narrationActive = false; // Never block observation / picking while entry guide speaks!
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    local.narrationSubtitle = CUE_TEXT[cueId] || '';
    syncNarrationDOM();
    narrationSync.run({
      cues: [cueObj(cueId, { postHoldMs: 120 })],
      soundEnabled: Boolean(state.soundEnabled),
      onStateChange: ({ mode, cue, notice }) => {
        local.narrationMode = mode;
        local.narrationNotice = notice || '';
        if (cue) local.narrationSubtitle = cue.text;
        syncNarrationDOM();
      },
      onComplete: () => {
        local.narrationMode = 'ended';
        syncNarrationDOM();
      }
    });
  }

  function runMandatoryVerification({ stepIdx, stepKey, cues, isReplay = false, preDelayMs = 260, onVisualStep }) {
    local.narrationActive = true;
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    local.narrationNotice = '';
    if (cues && cues[0]) local.narrationSubtitle = cues[0].text;
    let prevMode = local.narrationMode;
    syncNarrationDOM();

    narrationSync.run({
      cues,
      soundEnabled: Boolean(state.soundEnabled),
      preDelayMs: isReplay ? 0 : preDelayMs,
      onCueStart: (cue) => {
        local.narrationSubtitle = cue.text;
        syncNarrationDOM();
        if (onVisualStep) onVisualStep('enter', cue);
      },
      onStateChange: ({ mode, cue, notice }) => {
        const modeChanged = mode !== prevMode;
        prevMode = mode;
        local.narrationMode = mode;
        local.narrationNotice = notice || '';
        if (cue) local.narrationSubtitle = cue.text;
        syncNarrationDOM();
        if (modeChanged && (mode === 'blocked' || mode === 'fallback' || mode === 'silent')) {
          render();
        }
      },
      onComplete: () => {
        local.narrationActive = false;
        local.narrationMode = 'ended';
        if (!isReplay) {
          local.explained[stepKey] = true;
          if (typeof stepIdx === 'number') finalizeStepDone(stepIdx);
          session.persist();
        }
        if (onVisualStep) onVisualStep('done', null);
        render();
      }
    });
  }

  function renderMinimalFooter(footerEl, { stepKey, ready, onCheck, onContinue, teachingOnly = false }) {
    footerEl.className = 'duo-footer f1-minimal-footer';
    const ok = teachingOnly ? true : Boolean(local.feedback?.ok);
    const mustWait = ok && (!local.explained[stepKey] || local.narrationActive);

    if (ok) {
      const blockedWait = mustWait && local.narrationMode === 'blocked';
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${blockedWait ? 'is-ready' : (mustWait ? 'is-disabled' : 'is-ok')}" id="btn-duo-next" type="button" ${mustWait && !blockedWait ? 'disabled' : ''}>
            ${blockedWait ? '▶ 点击播放讲解' : (mustWait ? '正在讲解，请观察动画…' : '继续')}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && blockedWait) {
        btn.addEventListener('click', () => { audio.tap(); narrationSync.retryBlockedPlay(); });
      } else if (btn && !mustWait) {
        btn.addEventListener('click', () => { audio.tap(); onContinue(); });
      }
      return;
    }

    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        <button class="duo-cta-btn ${ready && !local.narrationActive ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready && !local.narrationActive ? '' : 'disabled'}>
          ${local.narrationActive ? '请先观察动画…' : '检查'}
        </button>
      </div>
    `;
    footerEl.querySelector('#btn-duo-check')?.addEventListener('click', () => {
      if (!ready || local.narrationActive) return;
      keypad.close();
      audio.tap();
      onCheck();
    });
  }

  function openKb(key, maxLen, nextKey, onApply) {
    local.activeBlankKey = key;
    render();
    const anchorEl = container.querySelector(`[data-kb="${key}"]`);
    keypad.open({
      value: String(local[key] || ''),
      maxLen,
      allowX: false,
      anchorEl,
      onChange: (val) => {
        local[key] = val;
        if (onApply) onApply(val);
      },
      onSubmit: (val) => {
        local[key] = val;
        if (nextKey) {
          const nextBlank = nextKey();
          if (nextBlank) {
            openKb(nextBlank.key, nextBlank.maxLen || 2, nextBlank.nextFn, nextBlank.onApply);
            return;
          }
        }
        local.activeBlankKey = null;
        keypad.close();
        render();
      },
      onClose: () => {
        local.activeBlankKey = null;
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 0 — 学例题 1/4｜一个分数，两种表达（简短动画教学，无判题按钮）
     ========================================================================== */
  function renderStep0(mainEl, footerEl) {
    const stepKey = 'ex1';
    const done = Boolean(local.explained[stepKey]) && !local.narrationActive;
    const cutStage = done ? 2 : local.ex1CutStage;
    const hlQ = done ? true : local.ex1HlQuarter;
    const showE1 = done ? true : local.ex1ShowExpr1;
    const showE2 = done ? true : local.ex1ShowExpr2;
    const bothGlow = done ? true : local.ex1BothGlow;

    if (state.soundEnabled) {
      narrationSync.preload([T07_L2_AUDIO.ex1_teach_full?.url]);
    }
    const showSilentFallback = (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">一家四口平分一个月饼。</h1>

      <div class="f1-stage-card f2-stage-pad">
        ${renderGuideBar({ locked: false, narrationMode: local.narrationMode })}

        <div class="f2-mooncake-stage">
          ${renderFlatMooncakeSvg({ cutStage, hlQ })}

          <!-- Two equivalent expressions appearing below mooncake -->
          <div class="f2-mc-expr-row">
            <div class="f2-mc-expr-card ${showE1 ? 'is-shown' : ''} ${bothGlow ? 'is-both-hl' : ''}" id="ex1-expr-1">
              ${renderFracDisplay(1, 4, { size: 'md' })}<span>个月饼</span>
            </div>
            <div class="f2-mc-expr-card ${showE2 ? 'is-shown' : ''} ${bothGlow ? 'is-both-hl' : ''}" id="ex1-expr-2">
              <span>这个月饼的</span>${renderFracDisplay(1, 4, { size: 'md' })}
            </div>
          </div>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    const syncEx1InPlace = () => {
      const cv = container.querySelector('#ex1-cut-v');
      const ch = container.querySelector('#ex1-cut-h');
      const hl = container.querySelector('#ex1-mc-hl');
      const e1 = container.querySelector('#ex1-expr-1');
      const e2 = container.querySelector('#ex1-expr-2');
      if (cv) cv.classList.toggle('is-drawn', local.ex1CutStage >= 1);
      if (ch) ch.classList.toggle('is-drawn', local.ex1CutStage >= 2);
      if (hl) hl.style.opacity = local.ex1HlQuarter ? '1' : '0';
      if (e1) { e1.classList.toggle('is-shown', local.ex1ShowExpr1); e1.classList.toggle('is-both-hl', local.ex1BothGlow); }
      if (e2) { e2.classList.toggle('is-shown', local.ex1ShowExpr2); e2.classList.toggle('is-both-hl', local.ex1BothGlow); }
    };

    const startTeach = (isReplay = false) => {
      local.ex1CutStage = 0;
      local.ex1HlQuarter = false;
      local.ex1ShowExpr1 = false;
      local.ex1ShowExpr2 = false;
      local.ex1BothGlow = false;
      syncEx1InPlace();
      runMandatoryVerification({
        stepIdx: 0,
        stepKey,
        isReplay,
        preDelayMs: 0,
        cues: [
          cueObj('ex1_teach_full', {
            postHoldMs: 360,
            onEnter: () => { local.ex1CutStage = 0; syncEx1InPlace(); },
            subCues: [
              // "把一个月饼平均分成4份" (0.16..2.22s)
              { atSec: 0.45, fn: () => { local.ex1CutStage = 1; syncEx1InPlace(); } },
              { atSec: 1.15, fn: () => { local.ex1CutStage = 2; syncEx1InPlace(); } },
              // "每人得到其中的1份" (2.82..4.28s)
              { atSec: 2.82, fn: () => { local.ex1HlQuarter = true; syncEx1InPlace(); } },
              // "我们可以说，每人得到了四分之一个月饼" (4.88..7.72s)
              { atSec: 5.80, fn: () => { local.ex1ShowExpr1 = true; syncEx1InPlace(); } },
              // "也可以说，每人得到了这个月饼的四分之一" (8.34..11.44s)
              { atSec: 9.20, fn: () => { local.ex1ShowExpr2 = true; syncEx1InPlace(); } },
              // "两种说法不同，表示的量却相同" (12.04..14.64s)
              { atSec: 12.04, fn: () => { local.ex1BothGlow = true; syncEx1InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.ex1CutStage = 2;
            local.ex1HlQuarter = true;
            local.ex1ShowExpr1 = true;
            local.ex1ShowExpr2 = true;
            local.ex1BothGlow = true;
          }
        }
      });
    };
    replayFn = startTeach;

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: true,
      teachingOnly: true,
      onContinue: () => session.advanceNext()
    });

    if (!local.explained[stepKey] && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      startTeach(false);
    }
  }

  /* ==========================================================================
     STEP 1 — 学例题 2/4｜大小不同的彩纸（从第一节迁移并按间距规范精修）
     Strict safe spacing: ≥18px below guide bar, 16px margins, bottom-aligned, identical blue!
     ========================================================================== */
  function renderStep1(mainEl, footerEl) {
    const stepKey = 'ex2';
    const locked = Boolean(local.feedback?.ok);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const hlQ = doneFinal ? '' : local.ex2HlQuarter;
    const hlW = doneFinal ? 'both' : local.ex2HlWhole;
    const copyShow = doneFinal ? true : local.ex2CopyShow;
    const copyMoved = doneFinal ? true : local.ex2CopyMoved;
    const showConcl = doneFinal ? true : local.ex2ShowConcl;

    if (state.soundEnabled) {
      narrationSync.preload(['ex2_enter', 'ex2_ok_full', 'ex2_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    // Exact shared math coordinates inside safe padded viewBox 320x190:
    // Small paper: 76x76 at (36, 70), bottom y=146; blue 1/4 = (36, 70, 38, 38)
    // Gap: 32px -> Large paper: 124x124 at (144, 22), bottom y=146; blue 1/4 = (144, 22, 62, 62)
    // Exact unscaled glide dx = 144 - 36 = +108, dy = 22 - 70 = -48!
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两张大小不同的彩纸，各涂了自己的四分之一。蓝色部分一样大吗？</h1>

      <div class="f1-stage-card f2-stage-pad">
        ${renderGuideBar({ locked, narrationMode: local.narrationMode })}

        <div class="f2-safe-canvas">
          <svg class="f1-svg" id="ex2-svg" viewBox="0 0 320 186" role="img" aria-label="两张大小不同、底边对齐的彩纸，各涂了左上角四分之一">
            <!-- Small square paper: 76x76 at (36, 70) -->
            <rect x="36" y="70" width="76" height="76" rx="3" fill="#F2E4C8" stroke="#8C744A" stroke-width="1.6"/>
            <rect id="ex2-q-sm" x="36" y="70" width="38" height="38" fill="#3B82F6" stroke="${hlQ === 'sm' ? '#F59E0B' : '#1E40AF'}" stroke-width="${hlQ === 'sm' ? 2.6 : 1.3}"/>
            <line x1="74" y1="70" x2="74" y2="146" stroke="#8C744A" stroke-width="1.4"/>
            <line x1="36" y1="108" x2="112" y2="108" stroke="#8C744A" stroke-width="1.4"/>
            <rect id="ex2-wh-sm" x="33" y="67" width="82" height="82" rx="5" fill="none" stroke="#F59E0B" stroke-width="3" style="opacity:${hlW === 'sm' || hlW === 'both' ? 1 : 0};transition:opacity 0.28s ease;"/>

            <!-- 1/4 label under small paper (10px below bottom y=146 -> y=166) -->
            <g transform="translate(74, 168)">
              <text x="0" y="-7" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="#3B82F6">1</text>
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#1E3A5F" stroke-width="1.8" stroke-linecap="round"/>
              <text x="0" y="9" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="#1E3A5F">4</text>
            </g>

            <!-- Large square paper: 124x124 at (144, 22), bottom y=146 aligned! -->
            <rect x="144" y="22" width="124" height="124" rx="3" fill="#F2E4C8" stroke="#8C744A" stroke-width="1.6"/>
            <rect id="ex2-q-lg" x="144" y="22" width="62" height="62" fill="#3B82F6" stroke="${hlQ === 'lg' ? '#F59E0B' : '#1E40AF'}" stroke-width="${hlQ === 'lg' ? 2.6 : 1.3}"/>
            <line x1="206" y1="22" x2="206" y2="146" stroke="#8C744A" stroke-width="1.4"/>
            <line x1="144" y1="84" x2="268" y2="84" stroke="#8C744A" stroke-width="1.4"/>
            <rect id="ex2-wh-lg" x="141" y="19" width="130" height="130" rx="5" fill="none" stroke="#F59E0B" stroke-width="3" style="opacity:${hlW === 'lg' || hlW === 'both' ? 1 : 0};transition:opacity 0.28s ease;"/>

            <!-- 1/4 label under large paper -->
            <g transform="translate(206, 168)">
              <text x="0" y="-7" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="#3B82F6">1</text>
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#1E3A5F" stroke-width="1.8" stroke-linecap="round"/>
              <text x="0" y="9" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="900" fill="#1E3A5F">4</text>
            </g>

            <!-- Exact unscaled translucent copy of small 1/4 gliding onto top-left of large 1/4 (dx=+108, dy=-48) -->
            <g id="ex2-copy" style="opacity:${copyShow ? 1 : 0};transform:translate(${copyMoved ? '108px,-48px' : '0px,0px'});transition:transform 0.95s cubic-bezier(0.22,1,0.36,1),opacity 0.28s ease;" pointer-events="none">
              <rect x="36" y="70" width="38" height="38" fill="rgba(254,240,138,0.52)" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="4 2.5"/>
            </g>
          </svg>
        </div>

        <div class="f1-kn-status-line ${showConcl ? 'is-ok' : ''}" id="ex2-concl">
          ${showConcl ? '分数相同，但整体不同，实际大小也不同' : ''}
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <div class="f1-kn-choice-row">
        ${['一样大', '不一样大'].map((opt) => {
          const isSel = local.ex2Pick === opt;
          const isOkBtn = locked && opt === '不一样大';
          const isBadBtn = Boolean(local.feedback && !local.feedback.ok && isSel);
          return `<button class="f1-kn-choice-btn ${isOkBtn ? 'is-correct' : (isBadBtn ? 'is-wrong-pick' : (isSel ? 'is-selected' : ''))}" data-ex2-pick="${opt}" type="button" ${locked || local.narrationActive ? 'disabled' : ''}>${opt}</button>`;
        }).join('')}
      </div>
    `;

    const syncEx2InPlace = () => {
      const qs = container.querySelector('#ex2-q-sm');
      const ql = container.querySelector('#ex2-q-lg');
      const ws = container.querySelector('#ex2-wh-sm');
      const wl = container.querySelector('#ex2-wh-lg');
      const cp = container.querySelector('#ex2-copy');
      const cc = container.querySelector('#ex2-concl');
      if (qs) { qs.setAttribute('stroke', local.ex2HlQuarter === 'sm' ? '#F59E0B' : '#1E40AF'); qs.setAttribute('stroke-width', local.ex2HlQuarter === 'sm' ? '2.8' : '1.3'); }
      if (ql) { ql.setAttribute('stroke', local.ex2HlQuarter === 'lg' ? '#F59E0B' : '#1E40AF'); ql.setAttribute('stroke-width', local.ex2HlQuarter === 'lg' ? '2.8' : '1.3'); }
      if (ws) ws.style.opacity = (local.ex2HlWhole === 'sm' || local.ex2HlWhole === 'both') ? '1' : '0';
      if (wl) wl.style.opacity = (local.ex2HlWhole === 'lg' || local.ex2HlWhole === 'both') ? '1' : '0';
      if (cp) {
        cp.style.opacity = local.ex2CopyShow ? '1' : '0';
        cp.style.transform = local.ex2CopyMoved ? 'translate(108px,-48px)' : 'translate(0px,0px)';
      }
      if (cc) {
        cc.classList.toggle('is-ok', local.ex2ShowConcl);
        cc.textContent = local.ex2ShowConcl ? '分数相同，但整体不同，实际大小也不同' : '';
      }
    };

    const startVerify = (isReplay = false) => {
      local.ex2HlQuarter = '';
      local.ex2HlWhole = '';
      local.ex2CopyShow = false;
      local.ex2CopyMoved = false;
      local.ex2ShowConcl = false;
      syncEx2InPlace();
      runMandatoryVerification({
        stepIdx: 1,
        stepKey,
        isReplay,
        cues: [
          cueObj('ex2_ok_full', {
            postHoldMs: 500,
            onEnter: () => { local.ex2HlQuarter = 'sm'; syncEx2InPlace(); },
            subCues: [
              // "它们都是各自彩纸的四分之一" (0.14..2.24s)
              { atSec: 1.05, fn: () => { local.ex2HlQuarter = 'lg'; syncEx2InPlace(); } },
              // "但是，两张完整彩纸的大小不同" (2.82..5.52s)
              { atSec: 3.45, fn: () => { local.ex2HlQuarter = ''; local.ex2HlWhole = 'sm'; syncEx2InPlace(); } },
              { atSec: 4.45, fn: () => { local.ex2HlWhole = 'lg'; syncEx2InPlace(); } },
              // "我们把这两个四分之一放在一起比较" (6.10..8.64s)
              { atSec: 6.10, fn: () => { local.ex2HlWhole = ''; local.ex2CopyShow = true; syncEx2InPlace(); } },
              { atSec: 6.70, fn: () => { local.ex2CopyMoved = true; syncEx2InPlace(); } },
              // "你发现了吗？相同的分数，不代表实际数量一定相同" (9.24..13.86s)
              { atSec: 10.68, fn: () => { local.ex2ShowConcl = true; syncEx2InPlace(); } },
              // "所以，看到一个分数时，我们要先找到它所对应的整体" (14.54..18.90s)
              { atSec: 15.24, fn: () => { local.ex2HlWhole = 'both'; syncEx2InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.ex2HlQuarter = '';
            local.ex2HlWhole = 'both';
            local.ex2CopyShow = true;
            local.ex2CopyMoved = true;
            local.ex2ShowConcl = true;
          }
        }
      });
    };
    replayFn = () => (locked ? startVerify(true) : playEnterCue('ex2_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('ex2_enter');
    }

    mainEl.querySelectorAll('[data-ex2-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || local.narrationActive) return;
        audio.tap();
        local.ex2Pick = btn.dataset.ex2Pick;
        local.feedback = null;
        render();
      });
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(local.ex2Pick),
      onCheck: () => {
        if (local.ex2Pick === '不一样大') {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(1, false);
          local.feedback = { ok: false };
          render();
          playEnterCue('ex2_wrong');
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     STEP 2 — 学例题 3/4｜一样长的彩带（实际长度相同，整体不同 → 分数不同）
     Exact math units: unit = 56px. Ribbon A = 2*56=112px (1 blue + 1 tan),
     Ribbon B = 4*56=224px (1 blue + 3 tan). Left-aligned at x=62.
     ========================================================================== */
  function renderStep2(mainEl, footerEl) {
    const stepKey = 'ex3';
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const overlapOn = doneFinal ? true : local.ex3CopyOverlap;
    const hlWhole = doneFinal ? '' : local.ex3HlWhole;
    const hlA = doneFinal ? -1 : local.ex3HlPartA;
    const hlB = doneFinal ? -1 : local.ex3HlPartB;
    const showConcl = doneFinal ? true : local.ex3ShowConcl;

    if (state.soundEnabled) {
      narrationSync.preload(['ex3_enter', 'ex3_ok_full', 'ex3_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const aNumOk = parsePosInt(local.ex3ANum) === 1;
    const aDenOk = parsePosInt(local.ex3ADen) === 2;
    const bNumOk = parsePosInt(local.ex3BNum) === 1;
    const bDenOk = parsePosInt(local.ex3BDen) === 4;
    const ready = parsePosInt(local.ex3ANum) !== null && parsePosInt(local.ex3ADen) !== null
      && parsePosInt(local.ex3BNum) !== null && parsePosInt(local.ex3BDen) !== null;

    // Single breathing hint strictly follows exact order: A-den -> A-num -> B-den -> B-num
    const activeK = local.activeBlankKey;
    const hintADen = !locked && !checked && !activeK && !local.ex3ADen;
    const hintANum = !locked && !checked && !activeK && Boolean(local.ex3ADen) && !local.ex3ANum;
    const hintBDen = !locked && !checked && !activeK && Boolean(local.ex3ADen) && Boolean(local.ex3ANum) && !local.ex3BDen;
    const hintBNum = !locked && !checked && !activeK && Boolean(local.ex3ADen) && Boolean(local.ex3ANum) && Boolean(local.ex3BDen) && !local.ex3BNum;

    const u = 56;
    const x0 = 64;
    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两条彩带的蓝色部分一样长。它们各占整条彩带的几分之几？</h1>

      <div class="f1-stage-card f2-stage-pad f2-compact-stage">
        ${renderGuideBar({ locked, narrationMode: local.narrationMode })}

        <div class="f2-safe-canvas is-tight">
          <svg class="f1-svg" id="ex3-svg" viewBox="0 0 320 ${overlapOn ? 102 : 84}" role="img" aria-label="两条左端对齐、蓝色部分等长的彩带A和彩带B">
            <!-- Ribbon A: 2 units (x=64..176, y=6..34) -->
            <text x="52" y="20" text-anchor="end" dominant-baseline="central" font-size="13" font-weight="800" fill="#1E3A5F">彩带A</text>
            ${[0, 1].map((i) => `
              <rect id="ex3-a-${i}" x="${x0 + i * u}" y="6" width="${u}" height="28"
                fill="${i === 0 ? '#3B82F6' : (hlA === i ? '#FDE68A' : '#EFE2C5')}"
                stroke="${hlA === i ? '#F59E0B' : '#1E3A5F'}" stroke-width="${hlA === i ? 2.4 : 1.5}"/>
            `).join('')}
            <rect id="ex3-wh-a" x="${x0 - 2}" y="4" width="${2 * u + 4}" height="32" rx="4" fill="none" stroke="#F59E0B" stroke-width="2.8" style="opacity:${hlWhole === 'a' ? 1 : 0};transition:opacity 0.25s ease;"/>

            <!-- Ribbon B: 4 units (x=64..288, y=48..76) -->
            <text x="52" y="62" text-anchor="end" dominant-baseline="central" font-size="13" font-weight="800" fill="#1E3A5F">彩带B</text>
            ${[0, 1, 2, 3].map((i) => `
              <rect id="ex3-b-${i}" x="${x0 + i * u}" y="48" width="${u}" height="28"
                fill="${i === 0 ? '#3B82F6' : (hlB === i ? '#FDE68A' : '#EFE2C5')}"
                stroke="${hlB === i ? '#F59E0B' : '#1E3A5F'}" stroke-width="${hlB === i ? 2.4 : 1.5}"/>
            `).join('')}
            <rect id="ex3-wh-b" x="${x0 - 2}" y="46" width="${4 * u + 4}" height="32" rx="4" fill="none" stroke="#F59E0B" stroke-width="2.8" style="opacity:${hlWhole === 'b' ? 1 : 0};transition:opacity 0.25s ease;"/>

            <!-- Animated equal-length overlap copy of Ribbon A's blue segment gliding down onto Ribbon B's blue segment (dy=+42) -->
            <g id="ex3-overlap-copy" style="opacity:${overlapOn ? 1 : 0};transform:translateY(${overlapOn ? '42px' : '0px'});transition:transform 0.85s cubic-bezier(0.22,1,0.36,1),opacity 0.28s ease;" pointer-events="none">
              <rect x="${x0}" y="6" width="${u}" height="28" fill="rgba(254,240,138,0.45)" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="4 2.5"/>
            </g>
            <!-- Subtle vertical alignment guide when overlapped (crisp text outside dashed stroke!) -->
            <g id="ex3-align-guides" style="opacity:${overlapOn ? 1 : 0};transition:opacity 0.35s ease;" pointer-events="none">
              <line x1="${x0}" y1="2" x2="${x0}" y2="82" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="3 3"/>
              <line x1="${x0 + u}" y1="2" x2="${x0 + u}" y2="82" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="3 3"/>
              <text x="${x0 + u / 2}" y="95" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1D4ED8" stroke="none">蓝色部分一样长</text>
            </g>
          </svg>
        </div>

        <div class="f1-kn-status-line f2-collapse-empty ${showConcl ? 'is-ok' : ''}" id="ex3-concl">${showConcl ? '实际长度相同，但整体不同，分数也不同' : ''}</div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <!-- Compact dual fraction input card below graphic -->
      <div class="f2-dual-frac-card">
        <div class="f2-dual-frac-col">
          <span class="f2-dual-frac-lbl">彩带 A</span>
          ${renderFracInput({ numKey: 'ex3ANum', denKey: 'ex3ADen', numVal: local.ex3ANum, denVal: local.ex3ADen, activeKey: activeK, locked, checked, okNum: aNumOk, okDen: aDenOk, hintDen: hintADen, hintNum: hintANum, compact: true })}
        </div>
        <div class="f2-dual-frac-sep" aria-hidden="true"></div>
        <div class="f2-dual-frac-col">
          <span class="f2-dual-frac-lbl">彩带 B</span>
          ${renderFracInput({ numKey: 'ex3BNum', denKey: 'ex3BDen', numVal: local.ex3BNum, denVal: local.ex3BDen, activeKey: activeK, locked, checked, okNum: bNumOk, okDen: bDenOk, hintDen: hintBDen, hintNum: hintBNum, compact: true })}
        </div>
      </div>
    `;

    const syncEx3InPlace = () => {
      const svg = container.querySelector('#ex3-svg');
      if (svg) svg.setAttribute('viewBox', `0 0 320 ${local.ex3CopyOverlap ? 102 : 84}`);
      const ov = container.querySelector('#ex3-overlap-copy');
      const ag = container.querySelector('#ex3-align-guides');
      const wa = container.querySelector('#ex3-wh-a');
      const wb = container.querySelector('#ex3-wh-b');
      const cc = container.querySelector('#ex3-concl');
      if (ov) { ov.style.opacity = local.ex3CopyOverlap ? '1' : '0'; ov.style.transform = local.ex3CopyOverlap ? 'translateY(42px)' : 'translateY(0px)'; }
      if (ag) ag.style.opacity = local.ex3CopyOverlap ? '1' : '0';
      if (wa) wa.style.opacity = local.ex3HlWhole === 'a' ? '1' : '0';
      if (wb) wb.style.opacity = local.ex3HlWhole === 'b' ? '1' : '0';
      [0, 1].forEach((i) => {
        const el = container.querySelector(`#ex3-a-${i}`);
        if (!el) return;
        const on = local.ex3HlPartA === i;
        el.setAttribute('fill', i === 0 ? '#3B82F6' : (on ? '#FDE68A' : '#EFE2C5'));
        el.setAttribute('stroke', on ? '#F59E0B' : '#1E3A5F');
        el.setAttribute('stroke-width', on ? '2.4' : '1.5');
      });
      [0, 1, 2, 3].forEach((i) => {
        const el = container.querySelector(`#ex3-b-${i}`);
        if (!el) return;
        const on = local.ex3HlPartB === i;
        el.setAttribute('fill', i === 0 ? '#3B82F6' : (on ? '#FDE68A' : '#EFE2C5'));
        el.setAttribute('stroke', on ? '#F59E0B' : '#1E3A5F');
        el.setAttribute('stroke-width', on ? '2.4' : '1.5');
      });
      if (cc) {
        cc.classList.toggle('is-ok', local.ex3ShowConcl);
        cc.textContent = local.ex3ShowConcl ? '实际长度相同，但整体不同，分数也不同' : '';
      }
    };

    const startVerify = (isReplay = false) => {
      local.ex3CopyOverlap = false;
      local.ex3HlWhole = '';
      local.ex3HlPartA = -1;
      local.ex3HlPartB = -1;
      local.ex3ShowConcl = false;
      syncEx3InPlace();
      runMandatoryVerification({
        stepIdx: 2,
        stepKey,
        isReplay,
        cues: [
          cueObj('ex3_ok_full', {
            postHoldMs: 420,
            onEnter: () => { local.ex3CopyOverlap = true; syncEx3InPlace(); },
            subCues: [
              // "第一条彩带平均分成了2份，蓝色部分是它的二分之一" (3.02..7.54s)
              { atSec: 3.02, fn: () => { local.ex3HlWhole = 'a'; local.ex3HlPartA = 0; syncEx3InPlace(); } },
              { atSec: 4.00, fn: () => { local.ex3HlPartA = 1; syncEx3InPlace(); } },
              { atSec: 5.55, fn: () => { local.ex3HlPartA = 0; syncEx3InPlace(); } },
              // "第二条彩带平均分成了4份，蓝色部分是它的四分之一" (8.14..12.60s)
              { atSec: 8.14, fn: () => { local.ex3HlWhole = 'b'; local.ex3HlPartA = -1; local.ex3HlPartB = 0; syncEx3InPlace(); } },
              { atSec: 8.70, fn: () => { local.ex3HlPartB = 1; syncEx3InPlace(); } },
              { atSec: 9.25, fn: () => { local.ex3HlPartB = 2; syncEx3InPlace(); } },
              { atSec: 9.80, fn: () => { local.ex3HlPartB = 3; syncEx3InPlace(); } },
              { atSec: 10.64, fn: () => { local.ex3HlPartB = 0; syncEx3InPlace(); } },
              // "实际长度相同，但因为整体不同，它们所表示的分数也不同" (13.20..17.84s)
              { atSec: 13.20, fn: () => { local.ex3HlWhole = ''; local.ex3HlPartB = -1; local.ex3ShowConcl = true; syncEx3InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.ex3CopyOverlap = true;
            local.ex3HlWhole = '';
            local.ex3HlPartA = -1;
            local.ex3HlPartB = -1;
            local.ex3ShowConcl = true;
          }
        }
      });
    };
    replayFn = () => (locked ? startVerify(true) : playEnterCue('ex3_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('ex3_enter');
    }

    // Chain keyboard cleanly: ex3ADen -> ex3ANum -> ex3BDen -> ex3BNum
    const nextBlankFor = (cur) => {
      const order = [
        { key: 'ex3ADen', lbl: '填A分母 →' },
        { key: 'ex3ANum', lbl: '填A分子 →' },
        { key: 'ex3BDen', lbl: '填B分母 →' },
        { key: 'ex3BNum', lbl: '填B分子 →' }
      ];
      const idx = order.findIndex((o) => o.key === cur);
      const rest = [...order.slice(idx + 1), ...order.slice(0, idx)];
      const empty = rest.find((o) => !local[o.key]);
      if (!empty) return null;
      return {
        key: empty.key,
        maxLen: 2,
        nextLabel: (() => {
          const after = order.find((o) => o.key !== empty.key && !local[o.key]);
          return after ? after.lbl : '';
        })(),
        nextFn: () => nextBlankFor(empty.key),
        onApply: () => { local.feedback = null; render(); }
      };
    };

    mainEl.querySelectorAll('[data-kb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const k = btn.dataset.kb;
        const nxt = nextBlankFor(k);
        openKb(k, 2, () => nextBlankFor(k), () => { local.feedback = null; render(); }, nxt ? nxt.lbl || nxt.nextLabel : '');
      });
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready,
      onCheck: () => {
        if (aNumOk && aDenOk && bNumOk && bDenOk) {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(2, false);
          local.feedback = { ok: false };
          render();
          playEnterCue('ex3_wrong');
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     STEP 3 — 学例题 4/4｜高速摄影师（分数与时间 · 同场景曝光对比 + 1秒局部放大）
     ========================================================================== */
  function renderStep3(mainEl, footerEl) {
    const stepKey = 'ex4';
    const locked = Boolean(local.feedback?.ok);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const hlCard = doneFinal ? '' : local.ex4HlCard;
    const showTL = doneFinal ? true : local.ex4ShowTimeline;
    const showZoom = doneFinal ? true : local.ex4ShowZoom;
    const zoomLit = doneFinal ? true : local.ex4ZoomLit;

    if (state.soundEnabled) {
      narrationSync.preload(['ex4_enter', 'ex4_ok_full', 'ex4_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const OPT_OK = '把1秒平均分成800份，取其中1份。';
    const OPT_NO = '把800秒平均分成1份。';

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">摄影师用 ${renderFracDisplay(1, 800, { size: 'sm' })} 秒的曝光时间拍摄水滴。八百分之一秒表示什么意思？</h1>

      <div class="f1-stage-card f2-stage-pad f2-compact-stage">
        ${renderGuideBar({ locked, narrationMode: local.narrationMode })}

        <!-- Same-scene dual exposure studio photos (1s blur vs ultra-short freeze) -->
        <div class="f2-photo-grid">
          <div class="f2-photo-card ${hlCard === 'blur' ? 'is-hl' : ''}" id="ex4-card-blur">
            <div class="f2-photo-frame">
              <img src="./assets/generated/u7_l2_splash_blur.webp" alt="1秒曝光效果示意：水滴模糊运动轨迹" loading="eager"/>
            </div>
            <div class="f2-photo-cap"><strong>1秒曝光</strong> · 模糊轨迹</div>
          </div>
          <div class="f2-photo-card ${hlCard === 'sharp' ? 'is-hl' : ''}" id="ex4-card-sharp">
            <div class="f2-photo-frame">
              <img src="./assets/generated/u7_l2_splash_sharp.webp" alt="极短曝光效果示意：清晰定格水滴瞬间" loading="eager"/>
            </div>
            <div class="f2-photo-cap"><strong>${renderFracDisplay(1, 800, { size: 'xs' })}秒曝光</strong> · 清晰定格</div>
          </div>
        </div>
        <div class="f2-photo-note">同一水滴飞溅场景的曝光效果示意</div>

        <!-- On-demand 1-second timeline + local magnified loupe (ONLY expands during verification!) -->
        <div class="f2-tl-expand ${showTL ? 'is-open' : ''}" id="ex4-tl-wrap">
          <svg class="f1-svg" viewBox="0 0 320 100" role="img" aria-label="1秒时间轴及其局部放大中的1份八百分之一秒">
            <!-- Full 1-second bar -->
            <text x="12" y="13" font-size="11" font-weight="800" fill="#1E3A5F">完整的 1 秒</text>
            <text x="308" y="13" text-anchor="end" font-size="10.5" font-weight="700" fill="#64748B">平均分成 800 份</text>
            <rect x="12" y="20" width="296" height="12" rx="6" fill="#E6EEF9" stroke="#1E3A5F" stroke-width="1.3"/>
            <!-- Tiny highlighted sliver representing local zoomed neighborhood -->
            <rect x="74" y="20" width="8" height="12" fill="#3B82F6"/>

            <!-- Zoomed loupe connectors + box (strictly labeled 局部放大!) -->
            <g id="ex4-zoom-box" style="opacity:${showZoom ? 1 : 0};transition:opacity 0.35s ease;">
              <line x1="74" y1="32" x2="46" y2="52" stroke="#3B82F6" stroke-width="1.2" stroke-dasharray="3 2"/>
              <line x1="82" y1="32" x2="274" y2="52" stroke="#3B82F6" stroke-width="1.2" stroke-dasharray="3 2"/>
              <rect x="46" y="52" width="228" height="24" rx="5" fill="#F8FAFC" stroke="#2563EB" stroke-width="1.5"/>
              <!-- Show 6 adjacent magnified ticks out of 800 (NEVER claim these 6 are all 800!) -->
              ${[0, 1, 2, 3, 4, 5].map((i) => {
                const sx = 54 + i * 34;
                const isFirst = i === 0;
                return `<rect id="ex4-ztick-${i}" x="${sx}" y="55" width="32" height="18" rx="2.5"
                  fill="${isFirst && zoomLit ? '#3B82F6' : '#E2E8F0'}"
                  stroke="${isFirst && zoomLit ? '#1D4ED8' : '#94A3B8'}" stroke-width="${isFirst && zoomLit ? 1.8 : 1}"/>`;
              }).join('')}
              <text x="160" y="90" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">局部放大（相邻的几个等份 · 亮起其中 1 份 = 1/800 秒）</text>
            </g>
          </svg>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <div class="f1-choice-col">
        ${[OPT_OK, OPT_NO].map((opt) => {
          const isSel = local.ex4Pick === opt;
          const isOkBtn = locked && opt === OPT_OK;
          const isBadBtn = Boolean(local.feedback && !local.feedback.ok && isSel);
          return `<button class="f1-kn-choice-btn is-left-opt ${isOkBtn ? 'is-correct' : (isBadBtn ? 'is-wrong-pick' : (isSel ? 'is-selected' : ''))}" data-ex4-pick="${opt}" type="button" ${locked || local.narrationActive ? 'disabled' : ''}>${opt}</button>`;
        }).join('')}
      </div>
    `;

    const syncEx4InPlace = () => {
      container.querySelector('#ex4-card-blur')?.classList.toggle('is-hl', local.ex4HlCard === 'blur');
      container.querySelector('#ex4-card-sharp')?.classList.toggle('is-hl', local.ex4HlCard === 'sharp');
      container.querySelector('#ex4-tl-wrap')?.classList.toggle('is-open', local.ex4ShowTimeline);
      const zb = container.querySelector('#ex4-zoom-box');
      if (zb) zb.style.opacity = local.ex4ShowZoom ? '1' : '0';
      const t0 = container.querySelector('#ex4-ztick-0');
      if (t0) {
        t0.setAttribute('fill', local.ex4ZoomLit ? '#3B82F6' : '#E2E8F0');
        t0.setAttribute('stroke', local.ex4ZoomLit ? '#1D4ED8' : '#94A3B8');
      }
    };

    const startVerify = (isReplay = false) => {
      local.ex4HlCard = '';
      local.ex4ShowTimeline = false;
      local.ex4ShowZoom = false;
      local.ex4ZoomLit = false;
      syncEx4InPlace();
      runMandatoryVerification({
        stepIdx: 3,
        stepKey,
        isReplay,
        cues: [
          cueObj('ex4_ok_full', {
            postHoldMs: 420,
            onEnter: () => { local.ex4HlCard = 'blur'; syncEx4InPlace(); },
            subCues: [
              // "就越有机会捕捉清晰的运动瞬间" (2.02..4.58s)
              { atSec: 2.02, fn: () => { local.ex4HlCard = 'sharp'; syncEx4InPlace(); } },
              // "八百分之一秒，就是把完整的1秒平均分成800份" (5.18..9.14s)
              { atSec: 5.18, fn: () => { local.ex4HlCard = ''; local.ex4ShowTimeline = true; syncEx4InPlace(); } },
              // "再取其中很小的1份" (9.54..10.98s)
              { atSec: 9.54, fn: () => { local.ex4ShowZoom = true; local.ex4ZoomLit = true; syncEx4InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.ex4HlCard = '';
            local.ex4ShowTimeline = true;
            local.ex4ShowZoom = true;
            local.ex4ZoomLit = true;
          }
        }
      });
    };
    replayFn = () => (locked ? startVerify(true) : playEnterCue('ex4_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('ex4_enter');
    }

    mainEl.querySelectorAll('[data-ex4-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || local.narrationActive) return;
        audio.tap();
        local.ex4Pick = btn.dataset.ex4Pick;
        local.feedback = null;
        render();
      });
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(local.ex4Pick),
      onCheck: () => {
        if (local.ex4Pick === OPT_OK) {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(3, false);
          local.feedback = { ok: false };
          render();
          playEnterCue('ex4_wrong');
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     STEP 4 — ② 理知识｜不同形状的平均分（无遮挡辅助线 + 逐格点亮4个小方格）
     NO grid lines before checking -> progressive white 4x4 grid -> sequentially light 4 small squares per piece -> show conclusion!
     ========================================================================== */
  function renderStep4(mainEl, footerEl) {
    const stepKey = 'kn';
    const locked = Boolean(local.feedback?.ok);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const hl = doneFinal ? -1 : local.knHlPart;
    const gridStage = doneFinal ? 2 : local.knGridStage;
    const litCells = doneFinal ? 16 : (local.knLitCells || 0);
    const showConcl = doneFinal ? true : local.knShowConcl;

    if (state.soundEnabled) {
      narrationSync.preload(['kn_enter', 'kn_ok_full', 'kn_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const x0 = 80, y0 = 12, u = 40;
    const pieces = [
      { id: 0, x: x0, y: y0, w: 2 * u, h: 2 * u },
      { id: 1, x: x0, y: y0 + 2 * u, w: 2 * u, h: 2 * u },
      { id: 2, x: x0 + 2 * u, y: y0, w: u, h: 4 * u },
      { id: 3, x: x0 + 3 * u, y: y0, w: u, h: 4 * u }
    ];
    // Ordered 16 small squares: Piece 0 (左上 4格) -> Piece 1 (左下 4格) -> Piece 2 (右一 4格) -> Piece 3 (右二 4格)
    const orderedCells = [
      // Piece 0 (top-left 2x2)
      { r: 0, c: 0, p: 0 }, { r: 0, c: 1, p: 0 }, { r: 1, c: 0, p: 0 }, { r: 1, c: 1, p: 0 },
      // Piece 1 (bottom-left 2x2)
      { r: 2, c: 0, p: 1 }, { r: 2, c: 1, p: 1 }, { r: 3, c: 0, p: 1 }, { r: 3, c: 1, p: 1 },
      // Piece 2 (right strip 1, 1x4)
      { r: 0, c: 2, p: 2 }, { r: 1, c: 2, p: 2 }, { r: 2, c: 2, p: 2 }, { r: 3, c: 2, p: 2 },
      // Piece 3 (right strip 2, 1x4)
      { r: 0, c: 3, p: 3 }, { r: 1, c: 3, p: 3 }, { r: 2, c: 3, p: 3 }, { r: 3, c: 3, p: 3 }
    ];
    const pieceTint = [
      'rgba(59,130,246,0.26)',
      'rgba(16,185,129,0.24)',
      'rgba(245,158,11,0.24)',
      'rgba(139,92,246,0.22)'
    ];
    const isPieceHl = (id) => hl === id || (hl === 10 && (id === 0 || id === 1)) || (hl === 11 && (id === 2 || id === 3));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">这张正方形纸的4块，每一块都是整张纸的四分之一吗？</h1>

      <div class="f1-stage-card f2-stage-pad">
        ${renderGuideBar({ locked, narrationMode: local.narrationMode })}

        <div class="f2-safe-canvas">
          <svg class="f1-svg" id="kn-svg" viewBox="0 0 320 184" role="img" aria-label="一张正方形彩纸分成形状不同但面积相等的4块">
            <rect x="${x0}" y="${y0}" width="${4 * u}" height="${4 * u}" rx="3" fill="#F2DFBA" stroke="#1E3A5F" stroke-width="2.2"/>

            <!-- 16 individual small cells lit sequentially (ZERO center label blocking the white grid lines!) -->
            ${orderedCells.map((cell, idx) => {
              const cx = x0 + cell.c * u;
              const cy = y0 + cell.r * u;
              const isLit = litCells > idx;
              const fill = isLit ? pieceTint[cell.p] : 'transparent';
              return `<rect id="kn-cell-${idx}" x="${cx}" y="${cy}" width="${u}" height="${u}" fill="${fill}" style="transition:fill 0.22s ease;"/>`;
            }).join('')}

            <!-- Piece highlight borders -->
            ${pieces.map((p) => {
              const active = isPieceHl(p.id);
              return `<rect id="kn-p-${p.id}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"
                fill="${active && litCells === 0 ? 'rgba(59,130,246,0.24)' : 'transparent'}"
                stroke="${active ? '#2563EB' : 'none'}" stroke-width="${active ? 2.8 : 0}"
                style="transition:fill 0.22s ease,stroke 0.22s ease;"/>`;
            }).join('')}

            <!-- Hidden 4x4 internal white grid lines (100% unobstructed on top of tinted cells!) -->
            <g id="kn-grid-lines" stroke="#FFFFFF" stroke-width="1.8" pointer-events="none">
              <line data-dir="v" class="f1-kn0-grid-line ${gridStage >= 1 ? 'is-drawn' : ''}" x1="${x0 + u}" y1="${y0}" x2="${x0 + u}" y2="${y0 + 4 * u}"/>
              <line data-dir="h" class="f1-kn0-grid-line ${gridStage >= 2 ? 'is-drawn' : ''}" x1="${x0}" y1="${y0 + u}" x2="${x0 + 4 * u}" y2="${y0 + u}"/>
              <line data-dir="h" class="f1-kn0-grid-line ${gridStage >= 2 ? 'is-drawn' : ''}" style="transition-delay:0.12s" x1="${x0 + 2 * u}" y1="${y0 + 2 * u}" x2="${x0 + 4 * u}" y2="${y0 + 2 * u}"/>
              <line data-dir="h" class="f1-kn0-grid-line ${gridStage >= 2 ? 'is-drawn' : ''}" style="transition-delay:0.24s" x1="${x0}" y1="${y0 + 3 * u}" x2="${x0 + 4 * u}" y2="${y0 + 3 * u}"/>
            </g>

            <!-- Original dark-navy outer & 4-piece borders crisp on top -->
            <g stroke="#1E3A5F" stroke-width="2.3" fill="none" pointer-events="none">
              <rect x="${x0}" y="${y0}" width="${4 * u}" height="${4 * u}" rx="3"/>
              <line x1="${x0 + 2 * u}" y1="${y0}" x2="${x0 + 2 * u}" y2="${y0 + 4 * u}"/>
              <line x1="${x0}" y1="${y0 + 2 * u}" x2="${x0 + 2 * u}" y2="${y0 + 2 * u}"/>
              <line x1="${x0 + 3 * u}" y1="${y0}" x2="${x0 + 3 * u}" y2="${y0 + 4 * u}"/>
            </g>
          </svg>
        </div>

        <div class="f1-kn-status-line ${showConcl ? 'is-ok' : ''}" id="kn-concl">
          ${showConcl ? '每块都占 4 个小方格，面积相同，都是整张纸的四分之一' : ''}
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <div class="f1-kn-choice-row">
        ${['是', '不是'].map((opt) => {
          const isSel = local.knPick === opt;
          const isOkBtn = locked && opt === '是';
          const isBadBtn = Boolean(local.feedback && !local.feedback.ok && isSel);
          return `<button class="f1-kn-choice-btn ${isOkBtn ? 'is-correct' : (isBadBtn ? 'is-wrong-pick' : (isSel ? 'is-selected' : ''))}" data-kn-pick="${opt}" type="button" ${locked || local.narrationActive ? 'disabled' : ''}>${opt}</button>`;
        }).join('')}
      </div>
    `;

    const syncKnInPlace = () => {
      const activeFn = (id) => local.knHlPart === id || (local.knHlPart === 10 && (id === 0 || id === 1)) || (local.knHlPart === 11 && (id === 2 || id === 3));
      orderedCells.forEach((cell, idx) => {
        const el = container.querySelector(`#kn-cell-${idx}`);
        if (el) el.setAttribute('fill', (local.knLitCells || 0) > idx ? pieceTint[cell.p] : 'transparent');
      });
      [0, 1, 2, 3].forEach((id) => {
        const r = container.querySelector(`#kn-p-${id}`);
        if (r) {
          const on = activeFn(id);
          r.setAttribute('fill', on && !(local.knLitCells > 0) ? 'rgba(59,130,246,0.24)' : 'transparent');
          r.setAttribute('stroke', on ? '#2563EB' : 'none');
          r.setAttribute('stroke-width', on ? '2.8' : '0');
        }
      });
      container.querySelectorAll('#kn-grid-lines [data-dir="v"]').forEach((ln) => ln.classList.toggle('is-drawn', local.knGridStage >= 1));
      container.querySelectorAll('#kn-grid-lines [data-dir="h"]').forEach((ln) => ln.classList.toggle('is-drawn', local.knGridStage >= 2));
      const cc = container.querySelector('#kn-concl');
      if (cc) {
        cc.classList.toggle('is-ok', local.knShowConcl);
        cc.textContent = local.knShowConcl ? '每块都占 4 个小方格，面积相同，都是整张纸的四分之一' : '';
      }
    };

    const startVerify = (isReplay = false) => {
      local.knHlPart = -1;
      local.knGridStage = 0;
      local.knLitCells = 0;
      local.knShowConcl = false;
      syncKnInPlace();
      runMandatoryVerification({
        stepIdx: 4,
        stepKey,
        isReplay,
        cues: [
          cueObj('kn_ok_full', {
            postHoldMs: 420,
            onEnter: () => { local.knHlPart = 10; syncKnInPlace(); },
            subCues: [
              // "这4块彩纸的形状确实不完全相同" (0.16..2.96s)
              { atSec: 1.50, fn: () => { local.knHlPart = 11; syncKnInPlace(); } },
              // "我们用同样大小的小方格来比较它们的面积" (3.54..6.62s) -> draw white 4x4 grid!
              { atSec: 3.55, fn: () => { local.knHlPart = -1; local.knGridStage = 1; syncKnInPlace(); } },
              { atSec: 4.55, fn: () => { local.knGridStage = 2; syncKnInPlace(); } },
              // "第一块占4格" (7.22..8.26s) -> light Piece 0's 4 small squares sequentially!
              { atSec: 7.20, fn: () => { local.knHlPart = 0; local.knLitCells = 1; syncKnInPlace(); } },
              { atSec: 7.45, fn: () => { local.knLitCells = 2; syncKnInPlace(); } },
              { atSec: 7.70, fn: () => { local.knLitCells = 3; syncKnInPlace(); } },
              { atSec: 7.95, fn: () => { local.knLitCells = 4; syncKnInPlace(); } },
              // "第二块也占4格" (8.58..9.80s) -> light Piece 1's 4 small squares sequentially!
              { atSec: 8.58, fn: () => { local.knHlPart = 1; local.knLitCells = 5; syncKnInPlace(); } },
              { atSec: 8.83, fn: () => { local.knLitCells = 6; syncKnInPlace(); } },
              { atSec: 9.08, fn: () => { local.knLitCells = 7; syncKnInPlace(); } },
              { atSec: 9.33, fn: () => { local.knLitCells = 8; syncKnInPlace(); } },
              // "两个长方形同样各占4格" (10.12..12.20s) -> light Piece 2 & Piece 3's 4 small squares each!
              { atSec: 10.10, fn: () => { local.knHlPart = 2; local.knLitCells = 9; syncKnInPlace(); } },
              { atSec: 10.32, fn: () => { local.knLitCells = 10; syncKnInPlace(); } },
              { atSec: 10.54, fn: () => { local.knLitCells = 11; syncKnInPlace(); } },
              { atSec: 10.76, fn: () => { local.knLitCells = 12; syncKnInPlace(); } },
              { atSec: 11.15, fn: () => { local.knHlPart = 3; local.knLitCells = 13; syncKnInPlace(); } },
              { atSec: 11.37, fn: () => { local.knLitCells = 14; syncKnInPlace(); } },
              { atSec: 11.59, fn: () => { local.knLitCells = 15; syncKnInPlace(); } },
              { atSec: 11.81, fn: () => { local.knLitCells = 16; syncKnInPlace(); } },
              // "原来，平均分不要求形状相同。只要每一份的面积相等，就是平均分。" (12.80..18.52s)
              { atSec: 13.40, fn: () => { local.knHlPart = -1; local.knShowConcl = true; syncKnInPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.knHlPart = -1;
            local.knGridStage = 2;
            local.knLitCells = 16;
            local.knShowConcl = true;
          }
        }
      });
    };

    const startWrongGuide = () => {
      local.knHlPart = 10;
      local.knGridStage = 0;
      local.knWrongGuiding = true;
      local.narrationActive = true;
      render();
      narrationSync.run({
        cues: [
          cueObj('kn_wrong', {
            postHoldMs: 320,
            subCues: [
              { atSec: 1.10, fn: () => { local.knHlPart = 11; syncKnInPlace(); } },
              { atSec: 2.30, fn: () => { local.knHlPart = -1; local.knGridStage = 1; syncKnInPlace(); } },
              { atSec: 3.20, fn: () => { local.knGridStage = 2; syncKnInPlace(); } },
              { atSec: 5.20, fn: () => { local.knHlPart = 0; syncKnInPlace(); } },
              { atSec: 6.10, fn: () => { local.knHlPart = 2; syncKnInPlace(); } },
              { atSec: 7.20, fn: () => { local.knHlPart = -1; syncKnInPlace(); } }
            ]
          })
        ],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
        },
        onComplete: () => {
          local.narrationActive = false;
          local.knWrongGuiding = false;
          local.narrationMode = 'ended';
          render();
        }
      });
    };

    replayFn = () => (locked ? startVerify(true) : playEnterCue('kn_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('kn_enter');
    }

    mainEl.querySelectorAll('[data-kn-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || local.narrationActive) return;
        audio.tap();
        local.knPick = btn.dataset.knPick;
        local.feedback = null;
        render();
      });
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(local.knPick),
      onCheck: () => {
        if (local.knPick === '是') {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(4, false);
          local.feedback = { ok: false };
          startWrongGuide();
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     STEP 5 — ③ 做练习 1/3｜地球观察员 ★（最终定稿版 Reply 9 & 10）
     Stem: 地球表面大约有 7/10 被水覆盖。如果把地球表面平均分成10份，那么水覆盖了其中的几份？
     Options: 3份 / 7份 / 10份. Visual: Large slowly-rotating 3D-feel Earth globe (NO duplicate text!)
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const stepKey = 'pr1';
    const locked = Boolean(local.feedback?.ok);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const auraOn = doneFinal ? true : local.pr1GlobeAura;
    const showBar = doneFinal ? true : local.pr1ShowBar;
    const blueN = doneFinal ? 7 : local.pr1BlueCount;
    const showLeg = doneFinal ? true : local.pr1ShowLegend;

    if (state.soundEnabled) {
      narrationSync.preload(['pr1_enter', 'pr1_ok_full', 'pr1_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">地球表面大约有 ${renderFracDisplay(7, 10, { size: 'sm' })} 被水覆盖。如果把地球表面平均分成10份，那么水覆盖了其中的几份？</h1>

      <div class="f1-stage-card f2-stage-pad f2-compact-stage">
        ${renderGuideBar({ locked, narrationMode: local.narrationMode })}

        <!-- Enlarged gently rotating realistic-continent Earth globe (NO duplicate 7/10 caption!) -->
        <div class="f2-globe-wrap">
          <svg class="f2-globe-svg" viewBox="0 0 180 156" role="img" aria-label="缓慢旋转的蓝色地球模型">
            <defs>
              <radialGradient id="f2OceanGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#60A5FA"/>
                <stop offset="50%" stop-color="#2563EB"/>
                <stop offset="100%" stop-color="#17347A"/>
              </radialGradient>
              <linearGradient id="f2LandGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#9BD07C"/>
                <stop offset="55%" stop-color="#6EA858"/>
                <stop offset="100%" stop-color="#4D8040"/>
              </linearGradient>
              <radialGradient id="f2Spec" cx="28%" cy="24%" r="52%">
                <stop offset="0%" stop-color="rgba(255,255,255,0.42)"/>
                <stop offset="65%" stop-color="rgba(255,255,255,0.06)"/>
                <stop offset="100%" stop-color="rgba(12,28,68,0.28)"/>
              </radialGradient>
              <clipPath id="f2EarthClip">
                <circle cx="90" cy="78" r="64"/>
              </clipPath>
            </defs>

            <!-- Outer whole-surface golden highlight aura during verification -->
            <circle id="pr1-aura" cx="90" cy="78" r="70" fill="none" stroke="#F59E0B" stroke-width="3" stroke-dasharray="6 4"
              style="opacity:${auraOn ? 1 : 0};transition:opacity 0.35s ease;"/>

            <!-- Ocean sphere -->
            <circle cx="90" cy="78" r="64" fill="url(#f2OceanGrad)" stroke="#1D4ED8" stroke-width="1.5"/>

            <!-- Realistic stylized world continents rotating smoothly (260px seamless equirectangular tile) -->
            <g clip-path="url(#f2EarthClip)">
              <g class="f2-earth-spin">
                ${[0, 260].map((ox) => `
                  <g transform="translate(${ox}, 0)" fill="url(#f2LandGrad)" stroke="#48783C" stroke-width="0.65" stroke-linejoin="round">
                    <!-- North America -->
                    <path d="M 18 32 L 32 28 L 48 31 L 56 38 L 51 47 L 45 50 L 42 58 L 36 62 L 30 58 L 28 50 L 21 44 L 16 38 Z"/>
                    <!-- Greenland -->
                    <path d="M 58 22 L 69 20 L 73 27 L 66 32 L 58 29 Z"/>
                    <!-- South America -->
                    <path d="M 44 68 L 54 67 L 62 76 L 64 87 L 56 99 L 49 114 L 44 112 L 45 96 L 40 82 Z"/>
                    <!-- Europe -->
                    <path d="M 96 30 L 112 27 L 122 33 L 120 42 L 112 45 L 104 47 L 96 44 L 94 37 Z"/>
                    <!-- Africa -->
                    <path d="M 95 50 L 110 49 L 123 55 L 128 66 L 123 79 L 116 96 L 107 104 L 101 92 L 99 77 L 91 66 L 91 56 Z"/>
                    <!-- Madagascar -->
                    <path d="M 125 88 L 129 86 L 129 94 L 125 94 Z"/>
                    <!-- Asia -->
                    <path d="M 122 28 L 154 24 L 188 28 L 204 37 L 198 48 L 186 54 L 178 64 L 169 66 L 162 58 L 153 64 L 146 57 L 138 56 L 130 52 L 122 44 Z"/>
                    <!-- Japan / Maritime SE Asia -->
                    <path d="M 196 46 L 201 44 L 202 52 L 197 53 Z"/>
                    <path d="M 172 72 L 186 73 L 188 77 L 173 77 Z"/>
                    <!-- Australia -->
                    <path d="M 184 88 L 202 85 L 214 93 L 212 104 L 198 107 L 185 101 Z"/>
                  </g>
                `).join('')}
              </g>
              <!-- 3D sphere shading & specular highlight (clean blue ocean all around, NO white cloud ovals or white bottom rim!) -->
              <circle cx="90" cy="78" r="64" fill="url(#f2Spec)"/>
            </g>
          </svg>
        </div>

        <!-- On-demand 10-slot area ratio bar (ONLY expands after correct!) -->
        <div class="f2-earth-ratio-wrap ${showBar ? 'is-open' : ''}" id="pr1-ratio-wrap">
          <div class="f2-ratio-title">地球表面总面积（平均分成 10 份）</div>
          <div class="f2-ratio-bar" id="pr1-ratio-bar">
            ${Array.from({ length: 10 }, (_, i) => `
              <span class="f2-ratio-slot ${i < blueN ? 'is-water' : ''}" data-slot="${i}"></span>
            `).join('')}
          </div>
          <div class="f2-ratio-legend ${showLeg ? 'is-on' : ''}" id="pr1-legend">
            <span><i class="f2-dot-water"></i>水域约占 ${renderFracDisplay(7, 10, { size: 'xs' })}</span>
            <span><i class="f2-dot-land"></i>陆地约占 ${renderFracDisplay(3, 10, { size: 'xs' })}</span>
          </div>
          <div class="f2-ratio-note ${showLeg ? 'is-on' : ''}" id="pr1-note">面积比例示意，并非地球实际地理分区。</div>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <div class="f1-choice-row f1-choice-3">
        ${['3份', '7份', '10份'].map((opt) => {
          const isSel = local.pr1Pick === opt;
          const isOkBtn = locked && opt === '7份';
          const isBadBtn = Boolean(local.feedback && !local.feedback.ok && isSel);
          return `<button class="f1-kn-choice-btn ${isOkBtn ? 'is-correct' : (isBadBtn ? 'is-wrong-pick' : (isSel ? 'is-selected' : ''))}" data-pr1-pick="${opt}" type="button" ${locked || local.narrationActive ? 'disabled' : ''}>${opt}</button>`;
        }).join('')}
      </div>
    `;

    const syncPr1InPlace = () => {
      const aura = container.querySelector('#pr1-aura');
      if (aura) aura.style.opacity = local.pr1GlobeAura ? '1' : '0';
      container.querySelector('#pr1-ratio-wrap')?.classList.toggle('is-open', local.pr1ShowBar);
      container.querySelectorAll('#pr1-ratio-bar .f2-ratio-slot').forEach((s, i) => {
        s.classList.toggle('is-water', i < local.pr1BlueCount);
      });
      container.querySelector('#pr1-legend')?.classList.toggle('is-on', local.pr1ShowLegend);
      container.querySelector('#pr1-note')?.classList.toggle('is-on', local.pr1ShowLegend);
    };

    const startVerify = (isReplay = false) => {
      local.pr1GlobeAura = false;
      local.pr1ShowBar = false;
      local.pr1BlueCount = 0;
      local.pr1ShowLegend = false;
      syncPr1InPlace();
      runMandatoryVerification({
        stepIdx: 5,
        stepKey,
        isReplay,
        cues: [
          cueObj('pr1_ok_full', {
            postHoldMs: 420,
            onEnter: () => { local.pr1GlobeAura = true; syncPr1InPlace(); },
            subCues: [
              // "平均分成10份" (3.14..4.30s)
              { atSec: 3.10, fn: () => { local.pr1ShowBar = true; syncPr1InPlace(); } },
              // "其中大约7份被水覆盖" (4.70..6.46s) -> light 7 slots sequentially!
              { atSec: 4.70, fn: () => { local.pr1BlueCount = 1; syncPr1InPlace(); } },
              { atSec: 4.95, fn: () => { local.pr1BlueCount = 2; syncPr1InPlace(); } },
              { atSec: 5.20, fn: () => { local.pr1BlueCount = 3; syncPr1InPlace(); } },
              { atSec: 5.45, fn: () => { local.pr1BlueCount = 4; syncPr1InPlace(); } },
              { atSec: 5.70, fn: () => { local.pr1BlueCount = 5; syncPr1InPlace(); } },
              { atSec: 5.95, fn: () => { local.pr1BlueCount = 6; syncPr1InPlace(); } },
              { atSec: 6.20, fn: () => { local.pr1BlueCount = 7; syncPr1InPlace(); } },
              // "这就是十分之七所表示的意思" (7.08..9.26s)
              { atSec: 7.08, fn: () => { local.pr1ShowLegend = true; syncPr1InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.pr1GlobeAura = true;
            local.pr1ShowBar = true;
            local.pr1BlueCount = 7;
            local.pr1ShowLegend = true;
          }
        }
      });
    };
    replayFn = () => (locked ? startVerify(true) : playEnterCue('pr1_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('pr1_enter');
    }

    mainEl.querySelectorAll('[data-pr1-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || local.narrationActive) return;
        audio.tap();
        local.pr1Pick = btn.dataset.pr1Pick;
        local.feedback = null;
        render();
      });
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(local.pr1Pick),
      onCheck: () => {
        if (local.pr1Pick === '7份') {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(5, false);
          local.feedback = { ok: false };
          render();
          playEnterCue('pr1_wrong');
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     STEP 6 — ③ 做练习 2/3｜小小录音剪辑师 ★★（最终优化定稿 Reply 11 & 12）
     - NO reserved blank height before check! Expand trimmed merge ONLY after correct!
     - NO duplicate 2/5 in anim area! Only show "共剪去20秒"!
     - NO extra standalone "回答正确" row! Turn user's own fraction boxes green!
     - Horizontal inline row: "占原录音的" + vertical stacked fraction boxes!
     ========================================================================== */
  function renderStep6(mainEl, footerEl) {
    const stepKey = 'pr2';
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const hlFull = doneFinal ? true : local.pr2HlFull;
    const hlSeg = doneFinal ? -1 : local.pr2HlSeg;
    const showTrim = doneFinal ? true : local.pr2ShowTrim;
    const trimMerged = doneFinal ? true : local.pr2TrimMerged;
    const pulseAns = doneFinal ? false : local.pr2PulseAns;

    if (state.soundEnabled) {
      narrationSync.preload(['pr2_enter', 'pr2_ok_full', 'pr2_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const numOk = parsePosInt(local.pr2Num) === 2;
    const denOk = parsePosInt(local.pr2Den) === 5;
    const ready = parsePosInt(local.pr2Num) !== null && parsePosInt(local.pr2Den) !== null;
    const activeK = local.activeBlankKey;
    const hintDen = !locked && !checked && !activeK && !local.pr2Den;
    const hintNum = !locked && !checked && !activeK && Boolean(local.pr2Den) && !local.pr2Num;

    // Exact GPT audio waveform style: 5 sharp-grid cells (58px each in 320px viewBox, x0=15)
    // Trim cells (0,4): warm beige #EFE4CC with 9 crisp vertical golden pill dots (NO "剪去" clutter!)
    // Active cells (1,2,3): light sky-blue #EDF3F9 with full-height steel-blue waveform bars!
    const segW = 58, x0 = 15;
    const wavePatterns = [
      [38, 22, 14, 30, 44, 28, 46, 22, 34],
      [20, 44, 32, 16, 46, 30, 22, 42, 36],
      [34, 24, 42, 20, 46, 28, 16, 40, 26]
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">一段50秒的录音，开头和结尾各剪去10秒。剪去的时间占原录音的几分之几？</h1>

      <div class="f1-stage-card f2-stage-pad f2-compact-stage">
        ${renderGuideBar({ locked, hideOkChip: true, narrationMode: local.narrationMode })}

        <div class="f2-audio-head is-centered">原录音 · 50秒</div>
        <svg class="f1-svg" id="pr2-svg" viewBox="0 0 320 92" role="img" aria-label="50秒录音波形时间轴，开头和结尾各10秒为剪去部分">
          <!-- Full 50s outer highlight bracket -->
          <rect id="pr2-hl-full" x="${x0 - 2}" y="4" width="${5 * segW + 4}" height="64" rx="2" fill="none" stroke="#F59E0B" stroke-width="2.6"
            style="opacity:${hlFull ? 1 : 0};transition:opacity 0.28s ease;"/>

          ${[0, 1, 2, 3, 4].map((i) => {
            const sx = x0 + i * segW;
            const isTrim = i === 0 || i === 4;
            const isHi = hlSeg === i;
            const wp = !isTrim ? wavePatterns[i - 1] : null;
            return `
              <g id="pr2-seg-${i}">
                <rect x="${sx}" y="6" width="${segW}" height="60"
                  fill="${isTrim ? (isHi ? '#FDE68A' : '#EFE4CC') : (isHi ? '#DBEAFE' : '#EDF3F9')}"
                  stroke="${isHi ? '#F59E0B' : '#94A3B8'}" stroke-width="${isHi ? 2 : 1.1}"/>
                ${isTrim ? `
                  <!-- 9 crisp centered vertical golden pill dots (exact GPT style!) -->
                  ${Array.from({ length: 9 }, (_, di) => {
                    const dx = sx + 6 + di * 5.6;
                    return `<rect x="${dx.toFixed(1)}" y="31.5" width="2.4" height="9" rx="1.2" fill="#C49642"/>`;
                  }).join('')}
                ` : `
                  <!-- Tall clean steel-blue vertical waveform bars -->
                  ${wp.map((h, wi) => {
                    const bx = sx + 5 + wi * 5.8;
                    return `<rect x="${bx.toFixed(1)}" y="${(36 - h / 2).toFixed(1)}" width="2.5" height="${h.toFixed(1)}" rx="1.25" fill="#4E89BD"/>`;
                  }).join('')}
                `}
              </g>
            `;
          }).join('')}

          <!-- Clean 10-second axis labels (0, 10, 20, 30, 40, 50秒) -->
          ${[0, 10, 20, 30, 40, 50].map((t, idx) => `
            <text x="${x0 + idx * segW}" y="84" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">${t}${t === 50 ? '秒' : ''}</text>
          `).join('')}
        </svg>

        <!-- On-demand solid golden trimmed blocks merge (exact GPT style, ZERO height before check!) -->
        <div class="f2-trim-expand ${showTrim ? 'is-open' : ''}" id="pr2-trim-wrap">
          <svg class="f1-svg" viewBox="0 0 320 62" role="img" aria-label="开头和结尾两段10秒剪去部分拼在一起共20秒">
            <!-- Left trimmed 10s solid golden block glides from x=15 -> x=99 (dx=+84) -->
            <g id="pr2-tr-l" style="transform:translateX(${trimMerged ? '84px' : '0px'});transition:transform 0.85s cubic-bezier(0.22,1,0.36,1);">
              <rect x="15" y="4" width="58" height="30" rx="3.5" fill="#D5B06B" stroke="#B3893C" stroke-width="1.4"/>
            </g>
            <!-- Right trimmed 10s solid golden block glides from x=247 -> x=163 (dx=-84) -->
            <g id="pr2-tr-r" style="transform:translateX(${trimMerged ? '-84px' : '0px'});transition:transform 0.85s cubic-bezier(0.22,1,0.36,1);">
              <rect x="247" y="4" width="58" height="30" rx="3.5" fill="#D5B06B" stroke="#B3893C" stroke-width="1.4"/>
            </g>
            <text id="pr2-trim-lbl" x="160" y="53" text-anchor="middle" font-size="14.5" font-weight="900" fill="#1E3A5F"
              style="opacity:${trimMerged ? 1 : 0};transition:opacity 0.3s ease;">共剪去20秒</text>
          </svg>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <!-- Airy inline answer row right below card (exact GPT layout!) -->
      <div class="f2-inline-ans-row is-bare ${pulseAns ? 'is-pulse' : ''}" id="pr2-ans-row">
        <span class="f2-inline-ans-lbl">占原录音的</span>
        ${renderFracInput({ numKey: 'pr2Num', denKey: 'pr2Den', numVal: local.pr2Num, denVal: local.pr2Den, activeKey: activeK, locked, checked, okNum: numOk, okDen: denOk, hintDen, hintNum, compact: true })}
      </div>
    `;

    const syncPr2InPlace = () => {
      const hf = container.querySelector('#pr2-hl-full');
      if (hf) hf.style.opacity = local.pr2HlFull ? '1' : '0';
      [0, 1, 2, 3, 4].forEach((i) => {
        const g = container.querySelector(`#pr2-seg-${i} rect`);
        if (!g) return;
        const isTrim = i === 0 || i === 4;
        const on = local.pr2HlSeg === i;
        g.setAttribute('fill', isTrim ? (on ? '#FDE68A' : '#EFE4CC') : (on ? '#DBEAFE' : '#EDF3F9'));
        g.setAttribute('stroke', on ? '#F59E0B' : '#94A3B8');
        g.setAttribute('stroke-width', on ? '2' : '1.1');
      });
      container.querySelector('#pr2-trim-wrap')?.classList.toggle('is-open', local.pr2ShowTrim);
      const tl = container.querySelector('#pr2-tr-l');
      const tr = container.querySelector('#pr2-tr-r');
      const lbl = container.querySelector('#pr2-trim-lbl');
      if (tl) tl.style.transform = local.pr2TrimMerged ? 'translateX(84px)' : 'translateX(0px)';
      if (tr) tr.style.transform = local.pr2TrimMerged ? 'translateX(-84px)' : 'translateX(0px)';
      if (lbl) lbl.style.opacity = local.pr2TrimMerged ? '1' : '0';
      container.querySelector('#pr2-ans-row')?.classList.toggle('is-pulse', local.pr2PulseAns);
    };

    const startVerify = (isReplay = false) => {
      local.pr2HlFull = false;
      local.pr2HlSeg = -1;
      local.pr2ShowTrim = false;
      local.pr2TrimMerged = false;
      local.pr2PulseAns = false;
      syncPr2InPlace();
      runMandatoryVerification({
        stepIdx: 6,
        stepKey,
        isReplay,
        cues: [
          cueObj('pr2_ok_full', {
            postHoldMs: 420,
            onEnter: () => { local.pr2HlFull = true; syncPr2InPlace(); },
            subCues: [
              // "每10秒是一份，一共有5份" (2.76..4.86s)
              { atSec: 2.76, fn: () => { local.pr2HlFull = false; local.pr2HlSeg = 0; syncPr2InPlace(); } },
              { atSec: 3.16, fn: () => { local.pr2HlSeg = 1; syncPr2InPlace(); } },
              { atSec: 3.56, fn: () => { local.pr2HlSeg = 2; syncPr2InPlace(); } },
              { atSec: 3.96, fn: () => { local.pr2HlSeg = 3; syncPr2InPlace(); } },
              { atSec: 4.36, fn: () => { local.pr2HlSeg = 4; syncPr2InPlace(); } },
              // "剪去开头和结尾，一共剪去了2份" (5.48..8.12s) -> expand & merge!
              { atSec: 5.48, fn: () => { local.pr2HlSeg = -1; local.pr2ShowTrim = true; syncPr2InPlace(); } },
              { atSec: 6.10, fn: () => { local.pr2TrimMerged = true; syncPr2InPlace(); } },
              // "所以，剪去的是原录音的五分之二" (8.80..11.30s)
              { atSec: 9.20, fn: () => { local.pr2PulseAns = true; syncPr2InPlace(); } },
              // "所以整体仍然是50秒" (16.50..18.50s)
              { atSec: 15.80, fn: () => { local.pr2PulseAns = false; local.pr2HlFull = true; syncPr2InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.pr2HlFull = true;
            local.pr2HlSeg = -1;
            local.pr2ShowTrim = true;
            local.pr2TrimMerged = true;
            local.pr2PulseAns = false;
          }
        }
      });
    };
    replayFn = () => (locked ? startVerify(true) : playEnterCue('pr2_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('pr2_enter');
    }

    const nextPr2 = (cur) => {
      const other = cur === 'pr2Den' ? 'pr2Num' : 'pr2Den';
      if (local[other]) return null;
      return {
        key: other,
        maxLen: 2,
        nextLabel: '',
        nextFn: () => null,
        onApply: () => { local.feedback = null; render(); }
      };
    };

    mainEl.querySelectorAll('[data-kb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const k = btn.dataset.kb;
        const other = k === 'pr2Den' ? 'pr2Num' : 'pr2Den';
        const lbl = !local[other] ? (other === 'pr2Num' ? '填分子 →' : '填分母 →') : '';
        openKb(k, 2, () => nextPr2(k), () => { local.feedback = null; render(); }, lbl);
      });
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready,
      onCheck: () => {
        if (numOk && denOk) {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(6, false);
          local.feedback = { ok: false };
          render();
          playEnterCue('pr2_wrong');
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     STEP 7 — ③ 做练习 3/3｜修复神殿壁画 ★★★（从部分反推整体）
     Exact mathematical proportions (1 unit = 1.5 SVG px, height = 60u = 90px):
     - Existing mural: 120u = 180px (3 x 60px) at x=40..220, y=14..104
     - Full mural after snapping 乙: 160u = 240px at x=40..280, y=14..104
     - Fragment 甲: 30u = 45px, 乙: 40u = 60px (EXACT 1/4!), 丙: 60u = 90px
     - NO internal division lines & NO dotted full outline before check (unless Hint opened)!
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const stepKey = 'pr3';
    const locked = Boolean(local.feedback?.ok);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const hlMural = doneFinal ? false : local.pr3HlMural;
    const splits = doneFinal ? 2 : (local.pr3HintOpen ? 2 : local.pr3SplitLines);
    const cmpShow = doneFinal ? false : local.pr3CompareShow;
    const cmpAligned = doneFinal ? false : local.pr3CompareAligned;
    const matchGlow = doneFinal ? false : local.pr3MatchGlow;
    const snapped = doneFinal ? true : local.pr3Snapped;
    const litQ = doneFinal ? 4 : local.pr3LitQuarters;

    if (state.soundEnabled) {
      narrationSync.preload(['pr3_enter', 'pr3_ok_full', 'pr3_wrong'].map((k) => T07_L2_AUDIO[k]?.url));
    }
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const mx = 40, my = 4, mh = 84, qW = 60; // 3 * 60 = 180 (120u), + 60 = 240 (160u)
    const frags = [
      { id: '甲', w: 45, label: '碎片 甲' }, // 30u
      { id: '乙', w: 60, label: '碎片 乙' }, // 40u -> exact match!
      { id: '丙', w: 90, label: '碎片 丙' }  // 60u
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">这段壁画是完整壁画面积的 ${renderFracDisplay(3, 4, { size: 'sm' })}。保持高度不变，选择一块碎片，从右侧补齐壁画。</h1>

      <div class="f1-stage-card f2-stage-pad f2-compact-stage">
        ${renderGuideBar({ locked, narrationMode: local.narrationMode })}

        <div class="f2-mural-caption">${snapped ? '完整壁画（4 个四分之一 = 完整整体）' : '现有壁画（占完整壁画的四分之三）'}</div>
        <svg class="f1-svg" id="pr3-mural-svg" viewBox="0 0 320 ${matchGlow || snapped ? 114 : 92}" role="img" aria-label="奥林匹斯蓝金马赛克神殿壁画">
          ${renderMosaicPatternDefs('pr3m')}

          <!-- Existing 3/4 mural: 180x84 (120x60 units) at (40, 4) -->
          <rect x="${mx}" y="${my}" width="${3 * qW}" height="${mh}" rx="3" fill="url(#pr3mDiamond)" stroke="#C9963B" stroke-width="2.4"/>

          <!-- Outer highlight on existing mural -->
          <rect id="pr3-hl-mural" x="${mx - 2}" y="${my - 2}" width="${3 * qW + 4}" height="${mh + 4}" rx="5" fill="none" stroke="#F59E0B" stroke-width="3"
            style="opacity:${hlMural ? 1 : 0};transition:opacity 0.28s ease;"/>

          <!-- 2 internal vertical division lines (ONLY shown after checking or hint!) -->
          <g stroke="#FFFDF8" stroke-width="2.2" stroke-dasharray="5 3">
            <line id="pr3-sp-1" x1="${mx + qW}" y1="${my}" x2="${mx + qW}" y2="${my + mh}" style="opacity:${splits >= 1 ? 1 : 0};transition:opacity 0.3s ease;"/>
            <line id="pr3-sp-2" x1="${mx + 2 * qW}" y1="${my}" x2="${mx + 2 * qW}" y2="${my + mh}" style="opacity:${splits >= 2 ? 1 : 0};transition:opacity 0.3s ease;"/>
          </g>

          <!-- Animated comparison / snapping copy of Fragment 乙 (exact 60x84 = 40x60u!) -->
          <g id="pr3-frag-copy"
            style="opacity:${cmpShow || snapped ? 1 : 0};transform:translate(${snapped ? '180px,0px' : (cmpAligned ? '120px,0px' : '120px,18px')});transition:transform 0.85s cubic-bezier(0.22,1,0.36,1),opacity 0.3s ease;">
            <rect x="${mx}" y="${my}" width="${qW}" height="${mh}" rx="2" fill="url(#pr3mDiamond)" stroke="${snapped ? '#38BDF8' : '#F59E0B'}" stroke-width="2.6"/>
            <rect id="pr3-match-ring" x="${mx - 2}" y="${my - 2}" width="${qW + 4}" height="${mh + 4}" rx="4" fill="none" stroke="#16A34A" stroke-width="3.2"
              style="opacity:${matchGlow ? 1 : 0};transition:opacity 0.25s ease;"/>
          </g>

          <!-- Sequential 4-quarter golden glow overlay -->
          ${[0, 1, 2, 3].map((i) => `
            <rect id="pr3-qglow-${i}" x="${mx + i * qW + 2}" y="${my + 2}" width="${qW - 4}" height="${mh - 4}" rx="2"
              fill="rgba(252,211,77,0.28)" stroke="#FDE68A" stroke-width="2"
              style="opacity:${litQ > i ? 1 : 0};transition:opacity 0.25s ease;" pointer-events="none"/>
          `).join('')}

          <text id="pr3-match-txt" x="160" y="108" text-anchor="middle" font-size="11.5" font-weight="900" fill="#15803D"
            style="opacity:${matchGlow || snapped ? 1 : 0};transition:opacity 0.3s ease;">${snapped ? '3 个四分之一 + 1 个四分之一 = 完整的壁画' : '正好一样大！'}</text>
        </svg>

        <!-- Direct clickable candidate fragments (EXACT same height=60u proportional scale!) -->
        <div class="f2-frag-row">
          ${frags.map((f) => {
            const isSel = local.pr3Pick === f.id;
            const isOkBtn = locked && f.id === '乙';
            const isBadBtn = Boolean(local.feedback && !local.feedback.ok && isSel);
            return `
              <button class="f2-frag-btn ${isOkBtn ? 'is-correct' : (isBadBtn ? 'is-wrong-pick' : (isSel ? 'is-selected' : ''))}"
                data-pr3-pick="${f.id}" type="button" ${locked || local.narrationActive ? 'disabled' : ''}>
                <svg class="f2-frag-svg" viewBox="0 0 ${f.w + 8} 92" style="width:${Math.round((f.w + 8) * 0.65)}px;height:60px;" aria-hidden="true">
                  ${renderMosaicPatternDefs(`f_${f.id}`)}
                  <rect x="4" y="4" width="${f.w}" height="84" rx="2.5" fill="url(#f_${f.id}Diamond)" stroke="#C9963B" stroke-width="2.2"/>
                </svg>
                <span class="f2-frag-lbl">${f.label}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${!locked ? renderCollapsibleHint(
          Boolean(local.pr3HintOpen),
          '现有壁画是 3 个四分之一，先把它平均分成 3 份，看看其中 1 份有多宽吧！（已为你显示辅助分割线）',
          'btn-pr3-hint'
        ) : ''}

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    const syncPr3InPlace = () => {
      const mSvg = container.querySelector('#pr3-mural-svg');
      if (mSvg) mSvg.setAttribute('viewBox', `0 0 320 ${(local.pr3MatchGlow || local.pr3Snapped) ? 114 : 92}`);
      const hm = container.querySelector('#pr3-hl-mural');
      const s1 = container.querySelector('#pr3-sp-1');
      const s2 = container.querySelector('#pr3-sp-2');
      const fc = container.querySelector('#pr3-frag-copy');
      const mr = container.querySelector('#pr3-match-ring');
      const mt = container.querySelector('#pr3-match-txt');
      if (hm) hm.style.opacity = local.pr3HlMural ? '1' : '0';
      if (s1) s1.style.opacity = (local.pr3SplitLines >= 1 || local.pr3HintOpen) ? '1' : '0';
      if (s2) s2.style.opacity = (local.pr3SplitLines >= 2 || local.pr3HintOpen) ? '1' : '0';
      if (fc) {
        fc.style.opacity = (local.pr3CompareShow || local.pr3Snapped) ? '1' : '0';
        fc.style.transform = local.pr3Snapped
          ? 'translate(180px,0px)'
          : (local.pr3CompareAligned ? 'translate(120px,0px)' : 'translate(120px,18px)');
        const r = fc.querySelector('rect');
        if (r) r.setAttribute('stroke', local.pr3Snapped ? '#38BDF8' : '#F59E0B');
      }
      if (mr) mr.style.opacity = local.pr3MatchGlow ? '1' : '0';
      if (mt) {
        mt.style.opacity = (local.pr3MatchGlow || local.pr3Snapped) ? '1' : '0';
        mt.textContent = local.pr3Snapped ? '3 个四分之一 + 1 个四分之一 = 完整的壁画' : '正好一样大！';
      }
      [0, 1, 2, 3].forEach((i) => {
        const q = container.querySelector(`#pr3-qglow-${i}`);
        if (q) q.style.opacity = local.pr3LitQuarters > i ? '1' : '0';
      });
    };

    const startVerify = (isReplay = false) => {
      local.pr3HlMural = false;
      local.pr3SplitLines = 0;
      local.pr3CompareShow = false;
      local.pr3CompareAligned = false;
      local.pr3MatchGlow = false;
      local.pr3Snapped = false;
      local.pr3LitQuarters = 0;
      syncPr3InPlace();
      runMandatoryVerification({
        stepIdx: 7,
        stepKey,
        isReplay,
        cues: [
          cueObj('pr3_ok_full', {
            postHoldMs: 460,
            onEnter: () => { local.pr3HlMural = true; syncPr3InPlace(); },
            subCues: [
              // "也就是说，它包含3个四分之一" (3.36..5.84s) -> draw 2 split lines!
              { atSec: 4.20, fn: () => { local.pr3HlMural = false; local.pr3SplitLines = 1; syncPr3InPlace(); } },
              { atSec: 4.85, fn: () => { local.pr3SplitLines = 2; syncPr3InPlace(); } },
              // "只要再找到一个同样大的四分之一，就能补成完整的壁画" (6.42..10.48s) -> compare fragment 乙 with 3rd part!
              { atSec: 6.50, fn: () => { local.pr3CompareShow = true; syncPr3InPlace(); } },
              { atSec: 7.20, fn: () => { local.pr3CompareAligned = true; syncPr3InPlace(); } },
              // "正好一样大！" (11.10..11.92s) -> flash green match ring, then glide right to snap!
              { atSec: 11.05, fn: () => { local.pr3MatchGlow = true; syncPr3InPlace(); } },
              { atSec: 11.95, fn: () => { local.pr3MatchGlow = false; local.pr3Snapped = true; syncPr3InPlace(); } },
              // "4个四分之一，组成一个完整的整体" (12.62..15.28s) -> light 1, 2, 3, 4!
              { atSec: 12.65, fn: () => { local.pr3LitQuarters = 1; syncPr3InPlace(); } },
              { atSec: 13.15, fn: () => { local.pr3LitQuarters = 2; syncPr3InPlace(); } },
              { atSec: 13.65, fn: () => { local.pr3LitQuarters = 3; syncPr3InPlace(); } },
              { atSec: 14.15, fn: () => { local.pr3LitQuarters = 4; syncPr3InPlace(); } }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.pr3HlMural = false;
            local.pr3SplitLines = 2;
            local.pr3CompareShow = false;
            local.pr3MatchGlow = false;
            local.pr3Snapped = true;
            local.pr3LitQuarters = 4;
          }
        }
      });
    };
    replayFn = () => (locked ? startVerify(true) : playEnterCue('pr3_enter'));

    if (!locked && !local.enteredSteps[stepKey]) {
      local.enteredSteps[stepKey] = true;
      playEnterCue('pr3_enter');
    }

    mainEl.querySelectorAll('[data-pr3-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || local.narrationActive) return;
        audio.tap();
        local.pr3Pick = btn.dataset.pr3Pick;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-pr3-hint')?.addEventListener('click', () => {
      audio.tap();
      local.pr3HintOpen = !local.pr3HintOpen;
      render();
    });

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(local.pr3Pick),
      onCheck: () => {
        if (local.pr3Pick === '乙') {
          audio.correct();
          local.feedback = { ok: true };
          render();
          startVerify(false);
        } else {
          audio.gentleWrong();
          recordFirstAttempt(7, false);
          local.feedback = { ok: false };
          render();
          playEnterCue('pr3_wrong');
        }
      },
      onContinue: () => session.advanceNext()
    });
  }

  /* ==========================================================================
     POST-LESSON OUTRO & VICTORY
     ========================================================================== */
  function enterOutro() {
    cleanupActive();
    keypad.close();
    local.phase = 'outro';
    session.persist();
    render();
  }

  function finishLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t07-l2');
    clearActiveLessonId();
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't07',
      lessonId: 't07-l2',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: true
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function restartLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t07-l2');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function renderOutro() {
    cleanupActive();
    document.body.classList.add('olympus-dark-body');
    outroCtrl = mountFraction2Outro(container, {
      god: 'artemis',
      unitLabel: '第六单元 · 第 2 课',
      lessonTitle: '分一分（二）',
      sceneTitle: '每个分数，都有它所对应的整体',
      finishLabel: '完成本课',
      futures: ['百分数', '比', '数据分析'],
      soundEnabled: Boolean(state.soundEnabled),
      alreadyCompletedOnce: Boolean(local.outroCompletedOnce),
      fullCue: {
        id: 'outro_full',
        audioUrl: T07_L2_AUDIO.outro_full?.url || '',
        dur: T07_L2_AUDIO.outro_full?.dur || 35.83,
        text: CUE_TEXT.outro_full
      },
      onCompletedOnce: () => {
        local.outroCompletedOnce = true;
        session.persist();
      },
      onRestart: () => {
        document.body.classList.remove('olympus-dark-body');
        restartLesson();
      },
      onBack: () => {
        document.body.classList.remove('olympus-dark-body');
        onBack();
      },
      onFinish: () => {
        document.body.classList.remove('olympus-dark-body');
        finishLesson();
      }
    });
  }

  function render() {
    replayFn = null;

    if (local.phase === 'outro') {
      renderOutro();
      return;
    }

    if (local.phase === 'victory' || local.step >= TOTAL_STEPS) {
      cleanupActive();
      document.body.classList.remove('olympus-dark-body');
      renderVictoryScreen(container, {
        badgeKey: 'poly',
        kickerText: '分割神殿 · 阿尔忒弥斯新月勋章',
        studentName: state.studentName,
        subText: '你已经发现：每个分数背后，都有它所对应的整体！',
        correctCount: local.correctCount,
        totalSteps: TOTAL_STEPS,
        earnedStars: 3,
        earnedEnergy: 30,
        animState,
        onHome: () => { cleanupActive(); onBack(); },
        onRestart: restartLesson,
        onNotes: openNotes
      });
      return;
    }

    document.body.classList.remove('olympus-dark-body');
    const step = Math.max(0, Math.min(TOTAL_STEPS - 1, local.step || 0));
    local.step = step;

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第六单元 · 认识分数',
      lessonSub: '第2课 · 分一分（二）',
      kpBanner: STEP_KP_BANNERS[step] || STEP_KP_BANNERS[0],
      step,
      totalSteps: TOTAL_STEPS,
      phaseCounts: [4, 1, 3],
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });

    mainEl.classList.add('f1-main');

    if (step === 0) renderStep0(mainEl, footerEl);
    else if (step === 1) renderStep1(mainEl, footerEl);
    else if (step === 2) renderStep2(mainEl, footerEl);
    else if (step === 3) renderStep3(mainEl, footerEl);
    else if (step === 4) renderStep4(mainEl, footerEl);
    else if (step === 5) renderStep5(mainEl, footerEl);
    else if (step === 6) renderStep6(mainEl, footerEl);
    else renderStep7(mainEl, footerEl);
  }

  render();

  return {
    destroy() {
      cleanupActive();
      session.destroy();
      keypad.close();
    }
  };
}
