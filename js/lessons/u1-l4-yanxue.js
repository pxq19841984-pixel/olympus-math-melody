// 第一单元《整数除法（二）》· 第 4 课《研学旅行》（雷霆圣殿 · 宙斯守护，t01-l4）
// 严格遵循《奥林匹斯数学冒险 · 样式规范 V1.5》（含第 3.3 节：一位数字一格 + 按数学计算顺序自动定位下一空）：
// - 学例题 1/4 (648 ÷ 24)：语音+竖式演示前两位 64≥24 定商十位 → 看成20试商3 → 原24验商72>64偏大 → 选 2 并讲透位值（20辆/480人/160人）
// - 学例题 2/4 (648 ÷ 24)：承接上题已完成竖式，落个位 8 成 168，孩子独立填个位商 7 完成整题（27辆车）
// - 学例题 3/4 (650 ÷ 26)：独立完成整题竖式（看成[3][0] + 一格一数字按数学计算顺序自动跳转，无提前提示），答对突出第二次试商 4→5
// - 学例题 4/4 (360 ÷ 24)：观察虚线框（十位1、24、12）理解竖式位值含义，语音同步高亮三处
// - 理知识 (643 ÷ 32)：为什么商的个位需要写 0 占位（0 / 1 / 不写），体会不写 0 会把 20 变成 2
// - 做练习 1/4：不用计算比大小（3 道同屏纵向排列，答对用乘法反推解说）
// - 做练习 2/4 (323 ÷ 16 = 20……3)：商末尾有 0 独立竖式（5 个单字方框严格按 q1→p1a→p1b→q2→r 数学顺序自动定位，无提前剧透）
// - 做练习 3/4 (940 ÷ 34)：小麦装袋去尾法（27 袋，删去无关背景文字，错填 28 时专项语音+图示讲清去尾法）
// - 做练习 4/4 (★★★ 错中求解)：除数 38 错看 83 商 9 无余 → 747 ÷ 38 = 19……25

import { audio } from '../audio.js?v=252';
import { createLessonSession } from '../lesson-session.js?v=265';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=235';
import { keypad } from '../keypad.js?v=280';
import {
  renderLessonShell,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=265';
import { narrationSync } from '../narration-sync.js?v=235';
import { mountDivision4Outro } from '../lesson-outro.js?v=276';
import { T01_L4_AUDIO } from '../t01-l4-audio-manifest.js?v=281';
import { renderLongDivision } from '../long-division.js?v=276';

const TOTAL_STEPS = 9;
const SCHEMA_VER = 6;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">商是两位数的试商（648 ÷ 24 定十位）</span>',
  '★ 知识点 1：<span class="kp-text-gold">落个位继续计算（648 ÷ 24 定个位）</span>',
  '★ 知识点 2：<span class="kp-text-gold">完整除法竖式（650 ÷ 26）</span>',
  '★ 知识点 2：<span class="kp-text-gold">读懂竖式每一步的含义（360 ÷ 24）</span>',
  '★ 理知识：<span class="kp-text-gold">为什么商的个位需要写 0？（643 ÷ 32）</span>',
  '★ 做练习 1/4：<span class="kp-text-gold">不用计算比大小 ★</span>',
  '★ 做练习 2/4：<span class="kp-text-gold">商末尾有 0 的竖式（323 ÷ 16）★</span>',
  '★ 做练习 3/4：<span class="kp-text-gold">实际应用 · 去尾法（940 ÷ 34）★★</span>',
  '★ 做练习 4/4：<span class="kp-text-gold">思维挑战 · 错中求解 ★★★</span>'
];

const CUE_TEXT = {
  ex1_intro: '算六百四十八除以二十四，先看前两位六十四。六十四比二十四大，所以商从十位写起。把二十四看成二十，先试商三。用原来的二十四检验，三乘二十四等于七十二，比六十四大，说明商三大了。商的十位应该填几呢？',
  ex1_err_big: '三乘二十四等于七十二，比六十四大，说明商三大了，应该调小成几呢？',
  ex1_err_small: '一乘二十四等于二十四，六十四减二十四还剩四十。四十比二十四大，还够再分一组，说明商一小了，应该调大成几呢？',
  ex1_ok: '商的十位填二。二乘二十四等于四十八，六十四减四十八，还剩十六。十位上的二表示二十辆车，竖式中的四十八表示四百八十人，剩下的十六个十表示一百六十人。',
  ex2_intro: '刚才还剩十六个十，把个位上的八落下来，就变成一百六十八人。接下来算一百六十八除以二十四。',
  ex2_err_8: '把二十四看成二十，先试商八。用原来的二十四检验，八乘二十四等于一百九十二，比一百六十八大，说明商八大了，应该调小成几呢？',
  ex2_err_big: '九乘二十四等于二百一十六，超过一百六十八了，说明商九太大了，应该调小成几呢？',
  ex2_err_small: '这样算出来的余数不比二十四小，还够再分一组，说明商偏小了，应该调大成几呢？',
  ex2_ok: '七乘二十四正好等于一百六十八，相减得零。六百四十八除以二十四等于二十七，一共需要二十七辆客车。',
  ex3_err_est: '先看除数二十六，二十六更接近哪个整十数呢？用五入法，应该看成三十。',
  ex3_err_q1: '先算前两位六十五除以二十六，把二十六看成三十，商的十位应该填几呢？',
  ex3_err_p1: '商的十位二已经对了，再仔细算一算，二乘二十六等于多少？',
  ex3_err_r1: '乘积五十二算对了，再算一算六十五减五十二，还剩多少？',
  ex3_err_q2: '把零落下来变成一百三十。把二十六看成三十，先试商四；用原来的二十六检验，四乘二十六等于一百零四，还剩二十六，够再分一组，所以商要调大成几呢？',
  ex3_err_p2: '个位商五已经对了，再仔细算一算五乘二十六，以及最后的余数。',
  ex3_ok: '算得真稳！把二十六看成三十，十位商二余十三，落零得到一百三十。一百三十里面最多有四个三十，先试商四；用原来的二十六检验，四乘二十六等于一百零四，还剩二十六，够再分一组，所以商要调大到五，结果是二十五。',
  ex4_err: '再看一看虚线框里的数对齐的是哪个数位。一在十位上，二十四和十二也对齐百位和十位，它们分别表示多少呢？',
  ex4_ok: '完全正确！商的一在十位上，表示先装满十箱；二十四对齐百位和十位，表示装走了二百四十个苹果；余下的十二也在百位和十位上，表示还剩一百二十个苹果。',
  kn_err_1: '个位落下来的三比除数三十二小，不够商一。商的个位应该填什么呢？',
  kn_err_omit: '如果不写零，十位上的二后面空着，商二十就会变成二，数位的含义就变了。商的个位应该填什么呢？',
  kn_ok: '十位刚好除尽，把个位的三落下来。三不够除以三十二，所以个位要写零占位。如果不写零，商二十就会变成二，数位的含义也就变了。',
  pr1_err: '不用算出准确结果，可以用除数乘右边的整十数来比一比。看一看哪一题的乘积比被除数大，哪一题比被除数小。',
  pr1_ok: '全对了！二十七乘十等于二百七十，比二百六十三更大，所以填小于号；二十一乘二十等于四百二十，比六百零二更小，所以填大于号；十八乘三十等于五百四十，比四百八十七更大，所以填小于号。',
  pr2_err_q1: '先看前两位三十二除以十六，三十二里面正好有几个十六呢？',
  pr2_err_p1: '十位商二已经对了，再算一算二乘十六等于多少？',
  pr2_err_q2: '十位三十二刚好除尽，落下来的三比十六小，不够商一，商的个位别忘了写零占位哦。',
  pr2_err_r: '商二十已经对了，再看一看最后剩下多少没有分完？',
  pr2_ok: '太棒了！三十二除以十六在十位商二，正好除尽；个位的三不够除以十六，在个位写零占位，余数是三。所以三百二十三除以十六等于二十余三。',
  pr3_brief: '九百四十除以三十四，商二十七，余二十二。剩下二十二千克，不够装满一袋，所以最多可以装满二十七袋。',
  pr4_anim: '依依把三十八错看成了八十三，算出来的商是九。原来的被除数是多少呢？因为没有余数，所以用八十三乘九，得到原来的被除数七百四十七。被除数没有变，现在把错误的八十三换回正确的三十八，重新计算。所以正确的商是十九，余数是二十五。',
  outro_full: '今天，我们学会了商是两位数的除法竖式。先看被除数前两位，确定商从十位写起；再一位一位试商和调整商；个位不够商一时，别忘写零占位。解决实际问题时，还要读懂余数的含义。下一课找规律，我们将探索商不变的奇妙规律。'
};

// EX3 (650 ÷ 26 = 25): 12 single-digit blanks following strict V1.5 mathematical digit order:
// 估算(3→0) → 商十位(2) → 乘积52从个位向高位(2→5) → 减法13从个位向高位(3→1) → 商个位(5) → 乘积130从个位向高位(0→3→1) → 余数(0)
const EX3_KEYS = [
  'ex3Est1', 'ex3Est2',
  'ex3Q1', 'ex3P1b', 'ex3P1a',
  'ex3R1b', 'ex3R1a',
  'ex3Q2', 'ex3P2c', 'ex3P2b', 'ex3P2a', 'ex3Rem'
];
const EX3_EXP = {
  ex3Est1: '3', ex3Est2: '0',
  ex3Q1: '2', ex3P1a: '5', ex3P1b: '2',
  ex3R1a: '1', ex3R1b: '3',
  ex3Q2: '5', ex3P2a: '1', ex3P2b: '3', ex3P2c: '0', ex3Rem: '0'
};
const EX3_STEPS = [
  { id: 1, keys: ['ex3Est1', 'ex3Est2'], cue: 'ex3_err_est', tip: '把 26 看成整十数' },
  { id: 2, keys: ['ex3Q1'], cue: 'ex3_err_q1', tip: '确定商的十位' },
  { id: 3, keys: ['ex3P1b', 'ex3P1a'], cue: 'ex3_err_p1', tip: '算 2 × 26（从个位写起）' },
  { id: 4, keys: ['ex3R1b', 'ex3R1a'], cue: 'ex3_err_r1', tip: '算 65 − 52（从个位算起）' },
  { id: 5, keys: ['ex3Q2'], cue: 'ex3_err_q2', tip: '130 ÷ 26 试商调商' },
  { id: 6, keys: ['ex3P2c', 'ex3P2b', 'ex3P2a', 'ex3Rem'], cue: 'ex3_err_p2', tip: '算 5 × 26（从个位写起）与余数' }
];

// PR2 (323 ÷ 16 = 20……3): 5 single-digit blanks following strict V1.5 mathematical digit order:
// 商十位(2) → 乘积32从个位向高位(2→3) → 商个位(0) → 余数(3)
const PR2_KEYS = ['pr2Q1', 'pr2P1b', 'pr2P1a', 'pr2Q2', 'pr2Rem'];
const PR2_EXP = { pr2Q1: '2', pr2P1a: '3', pr2P1b: '2', pr2Q2: '0', pr2Rem: '3' };
const PR2_STEPS = [
  { id: 1, keys: ['pr2Q1'], cue: 'pr2_err_q1', tip: '算 32 ÷ 16 的十位商' },
  { id: 2, keys: ['pr2P1b', 'pr2P1a'], cue: 'pr2_err_p1', tip: '算 2 × 16（从个位写起）' },
  { id: 3, keys: ['pr2Q2'], cue: 'pr2_err_q2', tip: '个位不够商 1 写 0 占位' },
  { id: 4, keys: ['pr2Rem'], cue: 'pr2_err_r', tip: '确认余数' }
];

const CMP_ITEMS = [
  { id: 'c1', left: '263 ÷ 27', right: '10', ans: '<', mul: '27 × 10 ＝ 270', sub: '263 比 270 小，所以商比 10 小。' },
  { id: 'c2', left: '602 ÷ 21', right: '20', ans: '>', mul: '21 × 20 ＝ 420', sub: '602 比 420 大，所以商比 20 大。' },
  { id: 'c3', left: '487 ÷ 18', right: '30', ans: '<', mul: '18 × 30 ＝ 540', sub: '487 比 540 小，所以商比 30 小。' }
];

// Concise single-line subtitles for offline / no-cache fallback (NEVER dump full voiceover paragraph!)
const SHORT_CAP = {
  ex1_intro: '先看前两位 64 ≥ 24，商从十位写起。',
  ex1_err_big: '3 × 24 ＝ 72 ＞ 64，商 3 大了，往回调小。',
  ex1_err_small: '64 − 24 ＝ 40 ＞ 24，商 1 小了，往回调大。',
  ex1_ok: '2 × 24 ＝ 48，64 − 48 ＝ 16。',
  ex2_intro: '剩 16 个十，落个位 8 成 168 人。',
  ex2_err_8: '8 × 24 ＝ 192 ＞ 168，商 8 大了，往回调小。',
  ex2_err_big: '9 × 24 ＝ 216 ＞ 168，商 9 太大了，往回调小。',
  ex2_err_small: '余数不比 24 小，商偏小了，往回调大。',
  ex2_ok: '7 × 24 ＝ 168，648 ÷ 24 ＝ 27（辆客车）。',
  ex3_err_est: '26 接近整十数 30（五入法）。',
  ex3_err_q1: '前两位 65 ÷ 26，商的十位应填 2。',
  ex3_err_p1: '算 2 × 26，先写个位 2，再写十位 5。',
  ex3_err_r1: '算 65 − 52，先算个位 5−2，再算十位 6−5。',
  ex3_err_q2: '130 ÷ 26 试商 4 余 26，够再分一组，调大为 5。',
  ex3_err_p2: '算 5 × 26，从个位向高位依次写 0、3、1，余 0。',
  ex3_ok: '26 看成 30，十位商 2 余 13，落 0 得 130。',
  ex4_err: '看虚线框里的 1、24、12 分别对齐什么数位。',
  ex4_ok: '十位 1 表示先装满 10 箱。',
  kn_err_1: '落下的 3 ＜ 32，不够商 1。',
  kn_err_omit: '不写 0，商 20 会变成 2，数位含义就变了。',
  kn_ok: '十位除尽，落个位 3。',
  pr1_err: '用除数乘右边整十数，和被除数比大小。',
  pr1_ok: '27 × 10 ＝ 270，263 比 270 小，商比 10 小。',
  pr2_err_q1: '前两位 32 ÷ 16，十位商 2。',
  pr2_err_p1: '算 2 × 16，先写个位 2，再写十位 3。',
  pr2_err_q2: '个位 3 ＜ 16 不够商 1，写 0 占位。',
  pr2_err_r: '最后还剩 3，余数是 3。',
  pr2_ok: '32 ÷ 16 商 2 除尽，个位写 0 占位，余 3。',
  pr3_brief: '940 ÷ 34 ＝ 27（袋）…… 22（千克）。',
  pr4_anim: '依依把 38 错看成了 83，算出来的商是 9。原来的被除数是多少呢？'
};

// PR4 (错中求解: 19 余 25): 4 single-digit boxes for zero-friction auto-advance (NO 「下一空」 button!)
const PR4_KEYS = ['pr4Q1', 'pr4Q2', 'pr4R1', 'pr4R2'];
const PR4_EXP = { pr4Q1: '1', pr4Q2: '9', pr4R1: '2', pr4R2: '5' };

function digitsToCells(num, cols = 3, opts = {}) {
  const str = String(Math.max(0, Math.round(num)));
  const pad = Math.max(0, cols - str.length);
  const out = [];
  for (let i = 0; i < pad; i++) out.push(null);
  for (let i = 0; i < str.length; i++) {
    const cell = { ch: str[i] };
    if (opts.color) cell.color = opts.color;
    if (opts.pill) cell.pill = opts.pill;
    if (opts.idPrefix) cell.id = `${opts.idPrefix}-${i}`;
    out.push(cell);
  }
  return out;
}

function cueObj(id, extra = {}) {
  const meta = T01_L4_AUDIO[id] || {};
  return {
    id,
    text: extra.text || SHORT_CAP[id] || CUE_TEXT[id] || '',
    audioUrl: meta.url || '',
    dur: meta.dur || 6.0,
    ...extra
  };
}

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    phase: 'lesson',
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,
    feedback: null,
    activeBlankKey: null,

    narrationActive: false,
    narrationMode: 'idle',
    narrationSubtitle: '',
    lastNarrationOffline: false,
    explained: {},
    fullExplained: {},
    outroCompletedOnce: false,

    // Step 0: EX1 (648 ÷ 24 十位)
    ex1Stage: 0, // 0=base 64 vs 24, 1=看成20, 2=q3 blue, 3=72 red + fade est
    ex1IntroDone: false,
    ex1Pick: '', // '1' | '2' | '3'
    ex1Checked: false,
    ex1ErrCue: '',
    ex1OkStage: 0, // 0=none, 1=2*24=48 & 16, 2=place-value card

    // Step 1: EX2 (648 ÷ 24 个位)
    ex2Stage: 0, // 0=base 16, 1=drop 8 -> 168
    ex2IntroDone: false,
    ex2Q2: '',
    ex2Wrong: false,
    ex2ErrCue: '',
    ex2OkStage: 0, // 0=none, 1=168 & 0 & 27辆

    // Step 2: EX3 (650 ÷ 26 完整竖式, 12 single-digit blanks)
    ex3Est1: '', ex3Est2: '',
    ex3Q1: '', ex3P1a: '', ex3P1b: '',
    ex3R1a: '', ex3R1b: '',
    ex3Q2: '', ex3P2a: '', ex3P2b: '', ex3P2c: '', ex3Rem: '',
    ex3Checked: false,
    ex3TutorStep: 0,
    ex3ErrCue: '',
    ex3OkStage: 0,

    // Step 3: EX4 (360 ÷ 24 竖式算理)
    ex4Pick: '',
    ex4Checked: false,

    // Step 4: KN (643 ÷ 32 商个位写 0)
    knPick: '', // '0' | '1' | 'omit'
    knChecked: false,
    knErrCue: '',
    knOkStage: 0,

    // Step 5: PR1 (比较大小 3 题同屏纵向)
    pr1Picks: {},
    pr1Checked: false,
    pr1OkStage: 0,
    pr1ActiveRow: -1,

    // Step 6: PR2 (323 ÷ 16 = 20……3, 5 single-digit blanks)
    pr2Q1: '', pr2P1a: '', pr2P1b: '', pr2Q2: '', pr2Rem: '',
    pr2Checked: false,
    pr2TutorStep: 0,
    pr2ErrCue: '',

    // Step 7: PR3 (940 ÷ 34 小麦装袋 去尾法)
    pr3Bags: '',
    pr3Checked: false,

    // Step 8: PR4 (★★★ 错中求解 83×9=747 -> 747÷38=19……25)
    pr4Q1: '', pr4Q2: '', pr4R1: '', pr4R2: '',
    pr4Checked: false,
    pr4AnimPlaying: false,
    pr4AnimStage: 0 // 0=none, 1=?÷83=9, 2=747÷83=9 & 83×9=747, 3=747÷38 vdiv, 4=747÷38=19 rem25 (retained after playback!)
  };
}

export function mountUnit1Lesson4Yanxue(container, ctx) {
  const { state, onBack, onComplete, directLessonStep = null } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  // Proactively cache current lesson's Zeus audio in background while online for smooth offline playback
  if (state.soundEnabled) {
    narrationSync.preloadBackground(Object.values(T01_L4_AUDIO).map((m) => m.url).filter(Boolean));
  }

  const local = makeInitialLocal();
  const animState = { timers: [], rafId: null };
  let outroCtrl = null;
  let lastEnteredStep = -1;

  function cleanupActive() {
    narrationSync.stop();
    stopAnimState(animState);
    if (outroCtrl) {
      outroCtrl.destroy();
      outroCtrl = null;
    }
    local.narrationActive = false;
    local.narrationMode = 'idle';
  }

  function flashEl(selector) {
    if (!selector) return;
    const el = container.querySelector(selector);
    if (!el) return;
    el.classList.remove('is-voice-hl');
    void el.offsetWidth;
    el.classList.add('is-voice-hl');
  }

  function flashIds(ids = []) {
    ids.forEach((id) => flashEl(`#${id}`));
  }

  function recordStep(stepIdx, ok) {
    if (local.scoredSteps[stepIdx] === undefined) {
      local.scoredSteps[stepIdx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(stepIdx, ok);
  }

  function setStepSub(text) {
    local.narrationSubtitle = text || '';
    syncVoicePillDom();
  }

  function syncVoicePillDom() {
    const pill = container.querySelector('#btn-u1v-voice');
    const skipBtn = container.querySelector('#btn-u1v-skip');
    const ico = container.querySelector('#u1v-voice-ico');
    const lbl = container.querySelector('#u1v-voice-lbl');
    const fbBar = container.querySelector('#u1v-fallback-bar');

    const playingLike = local.narrationMode === 'playing' || (local.narrationActive && local.narrationMode !== 'blocked');
    const isOfflineMode = local.narrationMode === 'fallback' || local.narrationMode === 'silent';

    if (pill && ico && lbl) {
      pill.classList.toggle('is-playing', playingLike);
      pill.classList.toggle('is-needs-tap', local.narrationMode === 'blocked');
      if (local.narrationMode === 'playing') {
        ico.innerHTML = '<span class="intro-eq-bars"><i></i><i></i><i></i></span>';
        lbl.textContent = '正在解说';
      } else if (playingLike) {
        ico.textContent = '✦';
        lbl.textContent = '图文讲解';
      } else if (local.narrationMode === 'blocked') {
        ico.textContent = '▶';
        lbl.textContent = '点击播讲解';
      } else {
        ico.textContent = '↺';
        lbl.textContent = local.lastNarrationOffline ? '重看' : '重听';
      }
    }
    if (skipBtn) {
      skipBtn.style.display = (local.narrationActive && local.narrationMode !== 'blocked') ? '' : 'none';
    }
    if (fbBar) {
      // Offline / no-cache fallback: concise step-synced subtitle right above the sticky bottom CTA (NO alarming network banner!)
      const show = isOfflineMode && Boolean(local.narrationSubtitle);
      fbBar.style.display = show ? 'block' : 'none';
      const tEl = fbBar.querySelector('.f2-fb-text');
      if (tEl) tEl.textContent = local.narrationSubtitle || '';
    }
  }

  function playStepVoice(cues, { onDone } = {}) {
    narrationSync.stop();
    local.narrationActive = true;
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    local.lastNarrationOffline = !state.soundEnabled;
    local.narrationSubtitle = cues[0]?.text || '';
    syncVoicePillDom();

    narrationSync.run({
      cues,
      soundEnabled: Boolean(state.soundEnabled),
      onStateChange: ({ mode }) => {
        local.narrationMode = mode;
        if (mode === 'fallback' || mode === 'silent') {
          local.lastNarrationOffline = true;
        } else if (mode === 'playing') {
          local.lastNarrationOffline = false;
        }
        syncVoicePillDom();
      },
      onCueStart: (cue) => {
        local.narrationSubtitle = cue.text || '';
        syncVoicePillDom();
      },
      onComplete: () => {
        local.narrationActive = false;
        local.narrationMode = 'ended';
        local.narrationSubtitle = '';
        syncVoicePillDom();
        onDone?.();
      }
    });
  }

  // ==================== VOICE & ANIMATION SEQUENCES ====================

  function playEx1Intro() {
    local.ex1Stage = 0;
    render();
    playStepVoice([
      cueObj('ex1_intro', {
        onEnter: () => {
          local.ex1Stage = 0;
          setStepSub('先看前两位 64 ≥ 24，商从十位写起。');
          render();
          flashIds(['ex1-d6', 'ex1-d4', 'ex1-div24']);
        },
        subCues: [
          { atSec: 4.74, fn: () => flashIds(['ex1-d6', 'ex1-d4', 'ex1-div24']) },
          { atSec: 8.70, fn: () => { local.ex1Stage = 1; setStepSub('把 24 看成 20 来试商。'); render(); flashIds(['ex1-est']); } },
          { atSec: 10.42, fn: () => { local.ex1Stage = 2; setStepSub('先在十位试商 3。'); render(); flashIds(['ex1-q3']); } },
          { atSec: 12.00, fn: () => { local.ex1Stage = 3; setStepSub('用原除数 24 检验：3 × 24 ＝ 72 ＞ 64，商 3 大了。'); render(); flashIds(['ex1-div24', 'ex1-q3']); } },
          { atSec: 15.10, fn: () => { flashIds(['ex1-p72']); } },
          { atSec: 19.20, fn: () => { setStepSub('商的十位应该填几？'); } }
        ]
      })
    ], {
      onDone: () => {
        local.ex1Stage = 3;
        local.ex1IntroDone = true;
        render();
      }
    });
  }

  function playEx1Ok() {
    local.ex1OkStage = 1;
    render();
    playStepVoice([
      cueObj('ex1_ok', {
        onEnter: () => { setStepSub('2 × 24 ＝ 48，64 − 48 ＝ 16。'); flashIds(['ex1-q2']); },
        subCues: [
          { atSec: 1.90, fn: () => flashIds(['ex1-p48']) },
          { atSec: 4.02, fn: () => flashIds(['ex1-r16']) },
          { atSec: 6.90, fn: () => { local.ex1OkStage = 2; setStepSub('十位上的 2 表示 20 辆车。'); render(); flashIds(['ex1-q2', 'ex1-pv-2']); } },
          { atSec: 9.13, fn: () => { setStepSub('竖式中的 48 表示 480 人。'); flashIds(['ex1-p48', 'ex1-pv-48']); } },
          { atSec: 11.95, fn: () => { setStepSub('剩下的 16 个十表示 160 人。'); flashIds(['ex1-r16', 'ex1-pv-16']); } }
        ]
      })
    ], {
      onDone: () => {
        local.ex1OkStage = 2;
        local.explained[0] = true;
        session.persist();
        render();
      }
    });
  }

  function playEx2Intro() {
    local.ex2Stage = 0;
    render();
    playStepVoice([
      cueObj('ex2_intro', {
        onEnter: () => { setStepSub('还剩 16 个十。'); flashIds(['ex2-r1', 'ex2-r6']); },
        subCues: [
          { atSec: 2.08, fn: () => { local.ex2Stage = 1; setStepSub('落个位 8，变成 168 人，接着算 168 ÷ 24。'); render(); flashIds(['ex2-d8', 'ex2-drop8']); } },
          { atSec: 3.67, fn: () => flashIds(['ex2-r1', 'ex2-r6', 'ex2-drop8']) }
        ]
      })
    ], {
      onDone: () => {
        local.ex2Stage = 1;
        local.ex2IntroDone = true;
        render();
      }
    });
  }

  function playEx2Ok() {
    local.ex2OkStage = 1;
    render();
    playStepVoice([
      cueObj('ex2_ok', {
        onEnter: () => { setStepSub('7 × 24 ＝ 168，正好除尽。'); flashIds(['ex2-q2-ok', 'ex2-p168']); },
        subCues: [
          { atSec: 2.90, fn: () => flashIds(['ex2-rem0']) },
          { atSec: 4.50, fn: () => { setStepSub('648 ÷ 24 ＝ 27，一共需要 27 辆客车。'); flashIds(['ex2-res-chip']); } }
        ]
      })
    ], {
      onDone: () => {
        local.ex2OkStage = 1;
        local.explained[1] = true;
        session.persist();
        render();
      }
    });
  }

  function playEx3Ok() {
    local.ex3OkStage = 1;
    render();
    playStepVoice([
      cueObj('ex3_ok', {
        onEnter: () => { setStepSub('26 看成 30，十位商 2 余 13，落 0 得 130。'); flashIds(['ex3-est-wrap']); },
        subCues: [
          { atSec: 7.55, fn: () => { local.ex3OkStage = 2; setStepSub('130 ÷ 26 先试商 4，4 × 26 ＝ 104，余 26。'); render(); flashIds(['ex3-trial-card']); } },
          { atSec: 18.55, fn: () => { setStepSub('余数 26 够再分一组，商调大为 5，结果是 25。'); flashIds(['ex3-trial-card']); } }
        ]
      })
    ], {
      onDone: () => {
        local.ex3OkStage = 2;
        local.explained[2] = true;
        session.persist();
        render();
      }
    });
  }

  function playEx4Ok() {
    render();
    playStepVoice([
      cueObj('ex4_ok', {
        onEnter: () => setStepSub('十位上的 1 表示先装满 10 箱。'),
        subCues: [
          { atSec: 1.55, fn: () => { setStepSub('十位上的 1 表示先装满 10 箱。'); flashIds(['ex4-q1']); } },
          { atSec: 4.87, fn: () => { setStepSub('24 对齐百位和十位，表示装走 240 个苹果。'); flashIds(['ex4-box-24']); } },
          { atSec: 9.75, fn: () => { setStepSub('余下的 12 也在百位和十位，表示还剩 120 个。'); flashIds(['ex4-box-12']); } }
        ]
      })
    ], {
      onDone: () => {
        local.explained[3] = true;
        session.persist();
        render();
      }
    });
  }

  function playKnOk() {
    local.knOkStage = 1;
    render();
    playStepVoice([
      cueObj('kn_ok', {
        onEnter: () => { setStepSub('十位刚好除尽，落个位 3。'); flashIds(['kn-p64']); },
        subCues: [
          { atSec: 1.77, fn: () => flashIds(['kn-d3', 'kn-r3']) },
          { atSec: 5.79, fn: () => { setStepSub('3 ＜ 32 不够商 1，个位写 0 占位。'); flashIds(['kn-q0']); } },
          { atSec: 7.88, fn: () => { local.knOkStage = 2; setStepSub('不写 0，商 20 会变成 2，数位含义就变了。'); render(); flashIds(['kn-q2', 'kn-q0', 'kn-cmp-box']); } }
        ]
      })
    ], {
      onDone: () => {
        local.knOkStage = 2;
        local.explained[4] = true;
        session.persist();
        render();
      }
    });
  }

  function playPr1Ok() {
    local.pr1OkStage = 1;
    local.pr1ActiveRow = 0;
    render();
    playStepVoice([
      cueObj('pr1_ok', {
        onEnter: () => { setStepSub(CMP_ITEMS[0].sub); },
        subCues: [
          { atSec: 1.38, fn: () => { local.pr1ActiveRow = 0; setStepSub(CMP_ITEMS[0].sub); render(); flashIds(['pr1-row-c1', 'pr1-mul-c1']); } },
          { atSec: 7.03, fn: () => { local.pr1ActiveRow = 1; setStepSub(CMP_ITEMS[1].sub); render(); flashIds(['pr1-row-c2', 'pr1-mul-c2']); } },
          { atSec: 13.50, fn: () => { local.pr1ActiveRow = 2; setStepSub(CMP_ITEMS[2].sub); render(); flashIds(['pr1-row-c3', 'pr1-mul-c3']); } }
        ]
      })
    ], {
      onDone: () => {
        local.pr1ActiveRow = -1;
        local.explained[5] = true;
        session.persist();
        render();
      }
    });
  }

  function playPr2Ok() {
    render();
    playStepVoice([
      cueObj('pr2_ok', {
        onEnter: () => { setStepSub('32 ÷ 16 商 2 除尽，个位写 0 占位，余 3。'); flashIds(['pr2-div16']); }
      })
    ], {
      onDone: () => {
        local.explained[6] = true;
        session.persist();
        render();
      }
    });
  }

  function playPr3Brief(isOk) {
    render();
    playStepVoice([
      cueObj('pr3_brief', {
        onEnter: () => { setStepSub('940 ÷ 34 ＝ 27（袋）…… 22（千克）。'); flashIds(['pr3-eq']); },
        subCues: [
          { atSec: 2.06, fn: () => { setStepSub('商 27，装满 27 袋。'); flashIds(['pr3-bar-full', 'pr3-cap-full']); } },
          { atSec: 3.15, fn: () => { setStepSub('余 22 千克，不够装满一袋。'); flashIds(['pr3-bar-rem', 'pr3-cap-rem']); } },
          { atSec: 7.70, fn: () => { setStepSub('所以最多可以装满 27 袋。'); flashIds(['pr3-ans-box']); } }
        ]
      })
    ], {
      onDone: () => {
        local.fullExplained[7] = true;
        if (isOk) local.explained[7] = true;
        session.persist();
        render();
      }
    });
  }

  function playPr4Anim(isOk) {
    local.pr4AnimPlaying = true;
    local.pr4AnimStage = 1;
    render();
    playStepVoice([
      cueObj('pr4_anim', {
        onEnter: () => {
          local.pr4AnimStage = 1;
          setStepSub('依依把 38 错看成了 83，算出来的商是 9。原来的被除数是多少呢？');
          render();
          flashIds(['pr4-pill-q', 'pr4-pill-83']);
        },
        subCues: [
          {
            atSec: 7.10,
            fn: () => {
              local.pr4AnimStage = 2;
              setStepSub('因为没有余数，用 83 × 9 得到原来的被除数 747。');
              render();
              flashIds(['pr4-pill-747', 'pr4-mul-747']);
            }
          },
          {
            atSec: 13.26,
            fn: () => {
              local.pr4AnimStage = 3;
              setStepSub('被除数没有变，把错误的 83 换回正确的 38，重新计算。');
              render();
              flashIds(['pr4-pill-747', 'pr4-pill-38']);
            }
          },
          {
            atSec: 19.39,
            fn: () => {
              local.pr4AnimStage = 4;
              setStepSub('所以正确的商是 19，余数是 25。');
              render();
              flashIds(['pr4-res-19', 'pr4-res-25']);
            }
          }
        ]
      })
    ], {
      onDone: () => {
        // Unified rule: mark full explanation completed, KEEP final Stage 4 visual intact, and restore answer boxes without replaying!
        local.pr4AnimPlaying = false;
        local.pr4AnimStage = 4;
        local.fullExplained[8] = true;
        if (isOk) local.explained[8] = true;
        session.persist();
        render();
      }
    });
  }

  function skipCurrentNarration() {
    narrationSync.stop();
    local.narrationActive = false;
    local.narrationMode = 'ended';
    local.narrationSubtitle = '';
    const s = local.step;
    if (s === 0) {
      if (!local.feedback?.ok) { local.ex1Stage = 3; local.ex1IntroDone = true; }
      else { local.ex1OkStage = 2; local.explained[0] = true; }
    } else if (s === 1) {
      if (!local.feedback?.ok) { local.ex2Stage = 1; local.ex2IntroDone = true; }
      else { local.ex2OkStage = 1; local.explained[1] = true; }
    } else if (s === 2 && local.feedback?.ok) {
      local.ex3OkStage = 2; local.explained[2] = true;
    } else if (s === 3 && local.feedback?.ok) {
      local.explained[3] = true;
    } else if (s === 4 && local.feedback?.ok) {
      local.knOkStage = 2; local.explained[4] = true;
    } else if (s === 5 && local.feedback?.ok) {
      local.pr1OkStage = 1; local.pr1ActiveRow = -1; local.explained[5] = true;
    } else if (s === 6 && local.feedback?.ok) {
      local.explained[6] = true;
    } else if (s === 7) {
      local.fullExplained[7] = true;
      if (local.feedback?.ok) local.explained[7] = true;
    } else if (s === 8) {
      local.pr4AnimPlaying = false;
      local.pr4AnimStage = 4;
      local.fullExplained[8] = true;
      if (local.feedback?.ok) local.explained[8] = true;
    }
    session.persist();
    render();
  }

  function replayCurrentStepVoice() {
    const s = local.step;
    if (s === 0) {
      if (local.feedback?.ok) playEx1Ok();
      else if (local.ex1ErrCue) playStepVoice([cueObj(local.ex1ErrCue)]);
      else playEx1Intro();
    } else if (s === 1) {
      if (local.feedback?.ok) playEx2Ok();
      else if (local.ex2ErrCue) playStepVoice([cueObj(local.ex2ErrCue)]);
      else playEx2Intro();
    } else if (s === 2) {
      if (local.feedback?.ok) playEx3Ok();
      else if (local.ex3ErrCue) playStepVoice([cueObj(local.ex3ErrCue)]);
    } else if (s === 3) {
      if (local.feedback?.ok) playEx4Ok();
      else if (local.ex4Checked) playStepVoice([cueObj('ex4_err')]);
    } else if (s === 4) {
      if (local.feedback?.ok) playKnOk();
      else if (local.knErrCue) playStepVoice([cueObj(local.knErrCue)]);
    } else if (s === 5) {
      if (local.feedback?.ok) playPr1Ok();
      else if (local.pr1Checked) playStepVoice([cueObj('pr1_err')]);
    } else if (s === 6) {
      if (local.feedback?.ok) playPr2Ok();
      else if (local.pr2ErrCue) playStepVoice([cueObj(local.pr2ErrCue)]);
    } else if (s === 7) {
      if (local.feedback?.ok || local.pr3Checked) playPr3Brief(Boolean(local.feedback?.ok));
    } else if (s === 8) {
      if (local.feedback?.ok || local.pr4Checked) playPr4Anim(Boolean(local.feedback?.ok));
    }
  }

  function hasVoiceForStep(stepIdx) {
    if (stepIdx === 0 || stepIdx === 1) return true;
    if (local.feedback?.ok || local.narrationActive) return true;
    if (stepIdx === 2) return Boolean(local.ex3ErrCue);
    if (stepIdx === 3) return Boolean(local.ex4Checked);
    if (stepIdx === 4) return Boolean(local.knErrCue);
    if (stepIdx === 5) return Boolean(local.pr1Checked);
    if (stepIdx === 6) return Boolean(local.pr2ErrCue);
    if (stepIdx === 7) return Boolean(local.pr3Checked);
    if (stepIdx === 8) return Boolean(local.pr4Checked);
    return false;
  }

  function renderVoicePillHtml(stepIdx) {
    if (!hasVoiceForStep(stepIdx)) return '';
    const playingLike = local.narrationMode === 'playing' || (local.narrationActive && local.narrationMode !== 'blocked');
    const isBlocked = local.narrationMode === 'blocked';
    const replayLbl = local.lastNarrationOffline ? '重看' : '重听';
    return `
      <div class="u1v-voice-row">
        <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${playingLike ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-u1v-voice">
          <span id="u1v-voice-ico">${local.narrationMode === 'playing' ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (playingLike ? '✦' : (isBlocked ? '▶' : '↺'))}</span>
          <span id="u1v-voice-lbl">${local.narrationMode === 'playing' ? '正在解说' : (playingLike ? '图文讲解' : (isBlocked ? '点击播讲解' : replayLbl))}</span>
        </button>
        <button type="button" class="u1v-skip-btn" id="btn-u1v-skip" style="${local.narrationActive && !isBlocked ? '' : 'display:none;'}">跳过</button>
      </div>
    `;
  }

  // ==================== NOTES DIALOG ====================

  function openNotes() {
    openNotesDialog('研学旅行', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 1：商是两位数的连续试商与调商</div>
        <div>例：<strong class="num-font">648 ÷ 24 ＝ 27</strong>（先看前两位 64 ≥ 24，商从十位写起）。</div>
        <div>十位上的 2 表示 20 辆车（480 人），余 16 个十（160 人），落个位 8 成 168 人，继续算个位商 7。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">知识点 2：商末尾有 0 与竖式规范</div>
        <div>除到个位不够商 1 时，必须在商的个位写 <strong>0</strong> 占位（如 <strong class="num-font">643 ÷ 32 ＝ 20……3</strong>、<strong class="num-font">323 ÷ 16 ＝ 20……3</strong>）。</div>
        <div>不写 0 会把商 20 变成 2，数位的含义就错了！</div>
      </div>
      <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 实际应用：去尾法 vs 进一法</div>
        <div>问“最多装满多少袋” → <strong>去尾法</strong>（<strong class="num-font">940 ÷ 34 ＝ 27……22</strong>，剩 22 千克装不满 1 袋，答 27 袋）。</div>
        <div>问“全部运走至少需要几辆车” → <strong>进一法</strong>（余下的人也要安排座位）。</div>
      </div>
    `);
  }

  // ==================== MAIN STEP BODY RENDERER ====================

  function renderStepBody() {
    const s = local.step;
    const locked = Boolean(local.feedback?.ok);

    // STEP 0 — 学例题 1/4：648 ÷ 24 确定商的十位
    if (s === 0) {
      const st = local.ex1Stage;
      const pick = local.ex1Pick;
      const checked = local.ex1Checked;

      let divEstVisible = false;
      let divEstFaded = false;
      let quotient = [null, null, null];
      const rows = [];

      if (locked) {
        quotient = [null, { ch: '2', id: 'ex1-q2', pill: 'green' }, null];
        rows.push({ type: 'digits', rowId: 'ex1-p48', cells: [{ ch: '4' }, { ch: '8' }, null] });
        rows.push({ type: 'line' });
        rows.push({ type: 'digits', rowId: 'ex1-r16', cells: [{ ch: '1', pill: 'blue' }, { ch: '6', pill: 'blue' }, null] });
      } else if (checked && pick === '1') {
        quotient = [null, { ch: '1', pill: 'red' }, null];
        rows.push({ type: 'digits', cells: [{ ch: '2' }, { ch: '4' }, null] });
        rows.push({ type: 'line' });
        rows.push({ type: 'digits', cells: [{ ch: '4', pill: 'red' }, { ch: '0', pill: 'red' }, null] });
      } else if (checked && pick === '3') {
        quotient = [null, { ch: '3', pill: 'red' }, null];
        rows.push({ type: 'digits', rowId: 'ex1-p72', pairPill: 'red', cells: [{ ch: '7' }, { ch: '2' }, null] });
      } else {
        if (st === 1 || st === 2) {
          divEstVisible = true;
          divEstFaded = false;
        } else if (st >= 3) {
          divEstVisible = true;
          divEstFaded = true;
        }
        if (st >= 2) {
          quotient = [null, { ch: '3', id: 'ex1-q3', pill: 'blue' }, null];
        }
        if (st >= 3) {
          rows.push({ type: 'digits', rowId: 'ex1-p72', pairPill: 'red', cells: [{ ch: '7' }, { ch: '2' }, null] });
        }
      }

      const choicesDisabled = locked || !local.ex1IntroDone;
      return `
        <h2 class="duo-prompt-stem">研学旅行共有 648 人，每辆客车最多乘坐 24 人。计算 648 ÷ 24，商的十位应填几？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(0)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:4px 0 6px;">
            ${renderLongDivision({
              divisor: '24',
              divisorId: 'ex1-div24',
              divisorEstimate: '看成20',
              divisorEstimateId: 'ex1-est',
              divisorEstimateVisible: divEstVisible,
              divisorEstimateFaded: divEstFaded,
              placeHeaders: ['百', '十', '个'],
              dividend: [
                { ch: '6', id: 'ex1-d6' },
                { ch: '4', id: 'ex1-d4' },
                { ch: '8', id: 'ex1-d8' }
              ],
              quotient,
              rows
            })}
          </div>

          ${locked && local.ex1OkStage >= 2 ? `
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px;">
              <span id="ex1-pv-2" class="u1v-tok num-font" style="padding:4px 9px;border-radius:8px;background:#E6F5EE;color:#1B6D4E;font-size:12px;font-weight:800;">十位 2 → 20 辆车</span>
              <span id="ex1-pv-48" class="u1v-tok num-font" style="padding:4px 9px;border-radius:8px;background:#FAF6EE;border:1px solid #E5DAC5;color:#26374E;font-size:12px;font-weight:800;">48 → 480 人</span>
              <span id="ex1-pv-16" class="u1v-tok num-font" style="padding:4px 9px;border-radius:8px;background:#EBF4FC;color:#1F5B8E;font-size:12px;font-weight:800;">余 16 个十 → 160 人</span>
            </div>
          ` : ''}

          <div class="u1l4-num-choices num-font">
            ${['1', '2', '3'].map((val) => {
              let cls = '';
              if (checked && pick === val) cls = val === '2' ? 'is-correct' : 'is-wrong';
              else if (pick === val) cls = 'is-selected';
              return `<button type="button" class="u1v-choice-btn ${cls}" data-ex1-pick="${val}" ${choicesDisabled ? 'disabled' : ''}>${val}</button>`;
            }).join('')}
          </div>
        </section>
      `;
    }

    // STEP 1 — 学例题 2/4：648 ÷ 24 落个位继续计算（承接上题竖式）
    if (s === 1) {
      const q2Str = local.ex2Q2;
      const q2Num = q2Str !== '' ? Number(q2Str) : null;
      const showDrop = local.ex2Stage >= 1 || local.ex2IntroDone || locked;

      let q2Cls = '';
      if (locked) q2Cls = 'is-correct';
      else if (local.ex2Wrong) q2Cls = 'is-wrong is-frac-pulse';
      else if (local.activeBlankKey === 'ex2Q2') q2Cls = 'is-active';
      else if (local.ex2IntroDone && q2Str === '') q2Cls = 'is-frac-pulse';

      const rows = [
        { type: 'digits', cells: [{ ch: '4' }, { ch: '8' }, null] },
        { type: 'line' },
        {
          type: 'digits',
          cells: [
            { ch: '1', id: 'ex2-r1' },
            { ch: '6', id: 'ex2-r6' },
            showDrop ? { ch: '8', id: 'ex2-drop8', color: '#2563EB' } : null
          ]
        }
      ];

      if (locked) {
        rows.push({ type: 'digits', rowId: 'ex2-p168', cells: [{ ch: '1' }, { ch: '6' }, { ch: '8' }] });
        rows.push({ type: 'line' });
        rows.push({ type: 'digits', cells: [null, null, { ch: '0', id: 'ex2-rem0', color: '#27966D' }] });
      } else if (local.ex2Wrong && q2Num !== null) {
        const prod = q2Num * 24;
        if (prod > 168) {
          rows.push({ type: 'digits', pillBg: 'red', cells: digitsToCells(prod, 3) });
        } else {
          const rem = 168 - prod;
          rows.push({ type: 'digits', cells: digitsToCells(prod, 3) });
          rows.push({ type: 'line' });
          rows.push({ type: 'digits', cells: digitsToCells(rem, 3, { pill: 'red' }) });
        }
      }

      return `
        <h2 class="duo-prompt-stem">还有多少人没有安排座位？接着计算 648 ÷ 24，完成竖式。</h2>
        <section class="u1v-card is-white u1l4-vdiv-tight" style="padding:10px 12px 16px;">
          ${renderVoicePillHtml(1)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:0 0 2px;">
            ${renderLongDivision({
              divisor: '24',
              divisorId: 'ex2-div24',
              placeHeaders: ['百', '十', '个'],
              dividend: [
                { ch: '6' },
                { ch: '4' },
                { ch: '8', id: 'ex2-d8', dropArrow: showDrop && !locked }
              ],
              quotient: [
                null,
                { ch: '2', color: '#27966D' },
                locked
                  ? { ch: '7', id: 'ex2-q2-ok', pill: 'green' }
                  : {
                      type: 'blank',
                      key: 'ex2Q2',
                      val: q2Str,
                      cls: q2Cls,
                      stepOrder: 1,
                      disabled: !local.ex2IntroDone
                    }
              ],
              rows
            })}
          </div>

          ${locked ? `
            <div style="display:flex;justify-content:center;margin:8px 0 0;">
              <span id="ex2-res-chip" class="u1v-tok num-font" style="padding:5px 14px;border-radius:10px;background:#E6F5EE;border:1.4px solid #27966D;color:#1B6D4E;font-size:14px;font-weight:900;">648 ÷ 24 ＝ 27（辆客车）</span>
            </div>
          ` : ''}
        </section>
      `;
    }

    // STEP 2 — 学例题 3/4：650 ÷ 26 完整竖式（一格一数字 + 按数学计算顺序自动定位，无提前剧透）
    if (s === 2) {
      const tutorStep = local.ex3TutorStep || 0;
      const curTutorObj = tutorStep > 0 ? EX3_STEPS.find((x) => x.id === tutorStep) : null;
      const firstEmpty = !locked
        ? EX3_KEYS.find((k) => {
            if (tutorStep > 0) {
              const owner = EX3_STEPS.find((x) => x.keys.includes(k));
              if (owner && owner.id < tutorStep) return false;
              if (owner && owner.id === tutorStep) return local[k] !== EX3_EXP[k];
            }
            return local[k] === '';
          })
        : null;

      const makeBlank = (k, stepOrder) => {
        const owner = EX3_STEPS.find((x) => x.keys.includes(k));
        let cls = '';
        if (locked) {
          cls = 'is-correct';
        } else if (tutorStep > 0) {
          if (owner.id < tutorStep) cls = 'is-correct';
          else if (owner.id === tutorStep) {
            if (local.activeBlankKey === k) cls = 'is-active';
            else if (local[k] !== EX3_EXP[k]) cls = (!local.activeBlankKey && firstEmpty === k) ? 'is-wrong is-frac-pulse' : 'is-wrong';
            else cls = 'is-correct';
          } else if (local.activeBlankKey === k) {
            cls = 'is-active';
          }
        } else {
          if (local.activeBlankKey === k) cls = 'is-active';
          else if (!local.activeBlankKey && firstEmpty === k) cls = 'is-frac-pulse';
        }
        return {
          type: 'blank',
          key: k,
          val: local[k],
          cls,
          stepOrder,
          disabled: locked || (tutorStep > 0 && owner.id < tutorStep)
        };
      };

      const estBlanks = [
        makeBlank('ex3Est1', 1),
        makeBlank('ex3Est2', 2)
      ];

      return `
        <h2 class="duo-prompt-stem">先把 26 看成接近的整十数，再用竖式计算 650 ÷ 26。</h2>
        <section class="u1v-card is-white u1l4-vdiv-tight" style="padding:10px 10px 12px;">
          ${renderVoicePillHtml(2)}

          ${!locked && curTutorObj ? `
            <div class="b2-float-wrap" style="margin:0 0 6px;">
              <div class="b2-float-tip" style="--tip-arrow:50%;">
                <span class="b2-float-tag">第 ${curTutorObj.id} 步</span>
                <span class="b2-float-txt">${curTutorObj.tip}</span>
              </div>
            </div>
          ` : ''}

          <div style="display:flex;flex-direction:column;align-items:center;">
            ${renderLongDivision({
              divisor: '26',
              divisorId: 'ex3-div26',
              divisorEstimateId: 'ex3-est-wrap',
              divisorEstimateBlanks: estBlanks,
              placeHeaders: ['百', '十', '个'],
              dividend: [{ ch: '6' }, { ch: '5' }, { ch: '0' }],
              quotient: [null, makeBlank('ex3Q1', 3), makeBlank('ex3Q2', 8)],
              rows: [
                { type: 'digits', cells: [makeBlank('ex3P1a', 5), makeBlank('ex3P1b', 4), null] },
                { type: 'line' },
                { type: 'digits', cells: [makeBlank('ex3R1a', 7), makeBlank('ex3R1b', 6), { ch: '0', color: '#5996C9' }] },
                { type: 'digits', cells: [makeBlank('ex3P2a', 11), makeBlank('ex3P2b', 10), makeBlank('ex3P2c', 9)] },
                { type: 'line' },
                { type: 'digits', cells: [null, null, makeBlank('ex3Rem', 12)] }
              ]
            })}
          </div>

          ${locked && local.ex3OkStage >= 2 ? `
            <div id="ex3-trial-card" class="u1v-tok num-font" style="display:block;width:100%;margin-top:8px;padding:8px 12px;border-radius:11px;background:#EBF4FC;border:1.4px solid #5996C9;color:#1F5B8E;font-size:12.5px;font-weight:800;text-align:left;line-height:1.5;">
              个位 130 ÷ 26：试商 4（4×26＝104，余 26）→ 调大为 5，650 ÷ 26 ＝ 25
            </div>
          ` : ''}
        </section>
      `;
    }

    // STEP 3 — 学例题 4/4：360 ÷ 24 读懂竖式每一步的含义
    if (s === 3) {
      const pick = local.ex4Pick;
      const checked = local.ex4Checked;
      const opts = [
        { id: 'A', text: '36 个苹果装 1 箱，还剩 12 个' },
        { id: 'B', text: '360 个苹果装 10 箱，还剩 12 个' },
        { id: 'C', text: '360 个苹果，先装满 10 箱，还剩 120 个' }
      ];

      return `
        <h2 class="duo-prompt-stem">360 个苹果，每箱装 24 个。观察竖式中虚线框出的部分，它表示什么？</h2>
        <section class="u1v-card is-white" style="padding:12px 12px 14px;">
          ${renderVoicePillHtml(3)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:2px 0 6px;">
            ${renderLongDivision({
              divisor: '24',
              compact: true,
              placeHeaders: ['百', '十', '个'],
              dividend: [{ ch: '3' }, { ch: '6' }, { ch: '0' }],
              quotient: [null, { ch: '1', id: 'ex4-q1', pill: 'dashed' }, { ch: '5' }],
              rows: [
                { type: 'digits', pairPill: 'dashed', pairPillId: 'ex4-box-24', cells: [{ ch: '2' }, { ch: '4' }, null] },
                { type: 'line' },
                { type: 'digits', pairPill: 'dashed', pairPillId: 'ex4-box-12', cells: [{ ch: '1' }, { ch: '2' }, { ch: '0', color: '#5996C9' }] },
                { type: 'digits', cells: [{ ch: '1' }, { ch: '2' }, { ch: '0' }] },
                { type: 'line' },
                { type: 'digits', cells: [null, null, { ch: '0' }] }
              ]
            })}
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
            ${opts.map((opt) => {
              let cls = '';
              if (checked && pick === opt.id) cls = opt.id === 'C' ? 'is-correct' : 'is-wrong';
              else if (pick === opt.id) cls = 'is-selected';
              return `<button type="button" class="u1v-choice-btn ${cls}" style="text-align:left;padding:10px 12px;font-size:14px;" data-ex4-pick="${opt.id}" ${locked ? 'disabled' : ''}>${opt.text}</button>`;
            }).join('')}
          </div>
        </section>
      `;
    }

    // STEP 4 — ② 理知识：为什么商的个位需要写 0（643 ÷ 32）
    if (s === 4) {
      const pick = local.knPick;
      const checked = local.knChecked;

      let qOnesCell;
      if (locked) {
        qOnesCell = { ch: '0', id: 'kn-q0', pill: 'green' };
      } else if (pick === '0') {
        qOnesCell = { ch: '0', id: 'kn-q0', pill: 'blue' };
      } else if (pick === '1') {
        qOnesCell = { ch: '1', pill: checked ? 'red' : 'blue' };
      } else if (pick === 'omit') {
        qOnesCell = { ch: ' ', pill: checked ? 'red' : 'blue' };
      } else {
        qOnesCell = { type: 'blank', key: 'knPreview', val: '', cls: 'is-frac-pulse', disabled: true };
      }

      const knOpts = [
        { id: '0', label: '0' },
        { id: '1', label: '1' },
        { id: 'omit', label: '不写' }
      ];

      return `
        <h2 class="duo-prompt-stem">计算 643 ÷ 32 时，商的个位应该填几？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(4)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:4px 0 8px;">
            ${renderLongDivision({
              divisor: '32',
              placeHeaders: ['百', '十', '个'],
              dividend: [{ ch: '6' }, { ch: '4' }, { ch: '3', id: 'kn-d3' }],
              quotient: [null, { ch: '2', id: 'kn-q2', color: '#27966D' }, qOnesCell],
              rows: [
                { type: 'digits', rowId: 'kn-p64', cells: [{ ch: '6' }, { ch: '4' }, null] },
                { type: 'line' },
                { type: 'digits', cells: [null, null, { ch: '3', id: 'kn-r3', color: '#2563EB' }] }
              ]
            })}
          </div>

          ${(locked && local.knOkStage >= 2) || (checked && pick === 'omit') ? `
            <div id="kn-cmp-box" class="u1v-tok num-font" style="display:block;width:100%;margin:6px 0 6px;padding:9px 12px;border-radius:11px;background:${locked ? '#E6F5EE' : '#FCEEEB'};border:1.4px solid ${locked ? '#27966D' : '#E46B4D'};color:${locked ? '#1B6D4E' : '#A6331D'};font-size:12.5px;font-weight:800;text-align:center;line-height:1.6;">
              <div>写 0：商是 20（2 个十）</div>
              <div>不写 0：商变成 2（数位含义改变）</div>
            </div>
          ` : ''}

          <div class="u1l4-num-choices num-font">
            ${knOpts.map((o) => {
              let cls = '';
              if (checked && pick === o.id) cls = o.id === '0' ? 'is-correct' : 'is-wrong';
              else if (pick === o.id) cls = 'is-selected';
              return `<button type="button" class="u1v-choice-btn ${cls}" data-kn-pick="${o.id}" ${locked ? 'disabled' : ''}>${o.label}</button>`;
            }).join('')}
          </div>
        </section>
      `;
    }

    // STEP 5 — ③ 做练习 1/4：不用计算比大小（3 道同屏纵向排列）
    if (s === 5) {
      const checked = local.pr1Checked;
      const nextRowId = (!checked && !locked)
        ? CMP_ITEMS.find((it) => !local.pr1Picks[it.id])?.id
        : null;

      return `
        <h2 class="duo-prompt-stem">不用算出精确结果，判断每道算式与右边数的大小关系。</h2>
        <section class="u1v-card is-white" style="padding:13px 11px;">
          ${renderVoicePillHtml(5)}
          <div class="u1l4-cmp-stack">
            ${CMP_ITEMS.map((item, idx) => {
              const picked = local.pr1Picks[item.id] || '';
              const rowOk = checked && picked === item.ans;
              const rowWrong = checked && picked !== item.ans;
              const isFocusExplain = locked && local.pr1ActiveRow === idx;
              const dimOther = locked && local.pr1ActiveRow >= 0 && local.pr1ActiveRow !== idx;
              let rowCls = '';
              if (rowOk) rowCls = 'is-correct';
              else if (rowWrong) rowCls = 'is-wrong';
              else if (nextRowId === item.id) rowCls = 'is-next';
              const showDetail = locked && (local.pr1ActiveRow < 0 || isFocusExplain);
              return `
                <div id="pr1-row-${item.id}" class="u1v-tok u1l4-cmp-row ${rowCls}" style="${dimOther ? 'opacity:0.55;' : ''}flex-direction:column;align-items:stretch;gap:6px;">
                  <div class="u1l4-cmp-top">
                    <span class="u1l4-cmp-expr num-font">${item.left}</span>
                    <div class="u1l4-cmp-btns">
                      ${['<', '=', '>'].map((sym) => {
                        let bCls = '';
                        if (checked && picked === sym) bCls = sym === item.ans ? 'is-correct' : 'is-wrong';
                        else if (picked === sym) bCls = 'is-selected';
                        const lbl = sym === '<' ? '＜' : (sym === '>' ? '＞' : '＝');
                        return `<button type="button" class="u1l4-sym-btn num-font ${bCls}" data-pr1-id="${item.id}" data-pr1-sym="${sym}" ${locked ? 'disabled' : ''}>${lbl}</button>`;
                      }).join('')}
                    </div>
                    <span class="u1l4-cmp-right num-font">${item.right}</span>
                  </div>
                  ${showDetail ? `
                    <div id="pr1-mul-${item.id}" class="u1l4-cmp-mul-row">
                      <div class="u1l4-cmp-mul-val u1v-tok num-font">${item.mul}</div>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `;
    }

    // STEP 6 — ③ 做练习 2/4：323 ÷ 16 商末尾有 0 独立竖式（5 单字方框，数学顺序自动定位，无提前提示）
    if (s === 6) {
      const tutorStep = local.pr2TutorStep || 0;
      const curTutorObj = tutorStep > 0 ? PR2_STEPS.find((x) => x.id === tutorStep) : null;
      const firstEmpty = !locked
        ? PR2_KEYS.find((k) => {
            if (tutorStep > 0) {
              const owner = PR2_STEPS.find((x) => x.keys.includes(k));
              if (owner && owner.id < tutorStep) return false;
              if (owner && owner.id === tutorStep) return local[k] !== PR2_EXP[k];
            }
            return local[k] === '';
          })
        : null;

      const makeBlank = (k, stepOrder) => {
        const owner = PR2_STEPS.find((x) => x.keys.includes(k));
        let cls = '';
        if (locked) {
          cls = 'is-correct';
        } else if (tutorStep > 0) {
          if (owner.id < tutorStep) cls = 'is-correct';
          else if (owner.id === tutorStep) {
            if (local.activeBlankKey === k) cls = 'is-active';
            else if (local[k] !== PR2_EXP[k]) cls = (!local.activeBlankKey && firstEmpty === k) ? 'is-wrong is-frac-pulse' : 'is-wrong';
            else cls = 'is-correct';
          } else if (local.activeBlankKey === k) {
            cls = 'is-active';
          }
        } else {
          if (local.activeBlankKey === k) cls = 'is-active';
          else if (!local.activeBlankKey && firstEmpty === k) cls = 'is-frac-pulse';
        }
        return {
          type: 'blank',
          key: k,
          val: local[k],
          cls,
          stepOrder,
          disabled: locked || (tutorStep > 0 && owner.id < tutorStep)
        };
      };

      return `
        <h2 class="duo-prompt-stem">用竖式计算 323 ÷ 16。</h2>
        <section class="u1v-card is-white" style="padding:14px 12px 22px;">
          ${renderVoicePillHtml(6)}

          ${!locked && curTutorObj ? `
            <div class="b2-float-wrap" style="margin:0 0 8px;">
              <div class="b2-float-tip" style="--tip-arrow:50%;">
                <span class="b2-float-tag">第 ${curTutorObj.id} 步</span>
                <span class="b2-float-txt">${curTutorObj.tip}</span>
              </div>
            </div>
          ` : ''}

          <div style="display:flex;flex-direction:column;align-items:center;padding:4px 0 6px;">
            ${renderLongDivision({
              divisor: '16',
              divisorId: 'pr2-div16',
              placeHeaders: ['百', '十', '个'],
              dividend: [{ ch: '3' }, { ch: '2' }, { ch: '3' }],
              quotient: [null, makeBlank('pr2Q1', 1), makeBlank('pr2Q2', 4)],
              rows: [
                { type: 'digits', cells: [makeBlank('pr2P1a', 3), makeBlank('pr2P1b', 2), null] },
                { type: 'line' },
                { type: 'digits', cells: [null, null, makeBlank('pr2Rem', 5)] }
              ]
            })}
          </div>

          ${locked ? `
            <div style="display:flex;justify-content:center;margin:12px 0 2px;">
              <span class="num-font" style="padding:6px 14px;border-radius:10px;background:#E6F5EE;border:1.4px solid #27966D;color:#1B6D4E;font-size:14px;font-weight:900;">323 ÷ 16 ＝ 20 …… 3</span>
            </div>
          ` : ''}
        </section>
      `;
    }

    // STEP 7 — ③ 做练习 3/4：940 千克小麦装袋（去尾法 · 真实比例色条 + 先算式后填答）
    if (s === 7) {
      const val = local.pr3Bags;
      const checked = local.pr3Checked;
      let bCls = '';
      if (locked) bCls = 'is-correct';
      else if (checked) bCls = local.activeBlankKey === 'pr3Bags' ? 'is-active' : 'is-wrong is-frac-pulse';
      else if (local.activeBlankKey === 'pr3Bags') bCls = 'is-active';
      else if (val === '') bCls = 'is-frac-pulse';

      const showVisual = locked || checked;
      return `
        <h2 class="duo-prompt-stem">收获了 940 千克小麦，每袋装 34 千克，最多可以装满多少袋？</h2>
        <section class="u1v-card is-white" style="padding:16px 14px;">
          ${renderVoicePillHtml(7)}

          ${showVisual ? `
            <div id="pr3-eq" class="u1v-tok num-font" style="display:block;text-align:center;font-size:15.5px;font-weight:900;color:#26374E;margin-top:2px;">
              940 ÷ 34 ＝ 27（袋）…… 22（千克）
            </div>
            <div class="u1l4-wheat-track num-font">
              <div id="pr3-bar-full" class="u1l4-wheat-full u1v-tok">27袋</div>
              <div id="pr3-bar-rem" class="u1l4-wheat-rem u1v-tok" aria-label="剩22千克"></div>
            </div>
            <div class="u1l4-wheat-caps">
              <span id="pr3-cap-full" class="u1v-tok" style="color:#6C5D49;">装满的27袋</span>
              <span id="pr3-cap-rem" class="u1v-tok" style="color:#91613F;">剩22千克</span>
            </div>
          ` : ''}

          <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:${showVisual ? '18px' : '12px'};padding:${showVisual ? '2px 0 4px' : '10px 0'};">
            <span style="font-size:15.5px;font-weight:900;color:#26374E;">最多可以装满</span>
            <button type="button" id="pr3-ans-box" class="f2-int-box num-font ${bCls}" data-blank="pr3Bags" data-step-order="1" style="width:54px;min-width:54px;height:44px;font-size:20px;" ${locked ? 'disabled' : ''}>${val !== '' ? val : '?'}</button>
            <span style="font-size:15.5px;font-weight:900;color:#26374E;">袋</span>
          </div>
        </section>
      `;
    }

    // STEP 8 — ③ 做练习 4/4：★★★ 错中求解（4 阶段错误算式→正确算式演变动画 + 4 单字自动跳空框）
    const checked8 = local.pr4Checked;
    const st8 = local.pr4AnimStage || 0;
    const showVisualCard = st8 > 0;
    const showInputs = !local.pr4AnimPlaying || locked;
    const firstEmpty8 = !locked
      ? PR4_KEYS.find((k) => (checked8 ? local[k] !== PR4_EXP[k] : local[k] === ''))
      : null;

    const cls8 = (k) => {
      if (locked) return 'is-correct';
      if (local.activeBlankKey === k) return 'is-active';
      if (checked8) {
        if (local[k] === PR4_EXP[k]) return 'is-correct';
        return (!local.activeBlankKey && firstEmpty8 === k) ? 'is-wrong is-frac-pulse' : 'is-wrong';
      }
      if (!local.activeBlankKey && firstEmpty8 === k) return 'is-frac-pulse';
      return '';
    };

    const renderAnimCard = () => {
      if (st8 === 1) {
        return `
          <div class="u1l4-pr4-stage num-font">
            <div class="u1l4-pr4-eq">
              <span id="pr4-pill-q" class="u1l4-pr4-pill is-blue u1v-tok">?</span>
              <span>÷</span>
              <span id="pr4-pill-83" class="u1l4-pr4-pill is-red u1v-tok">83</span>
              <span>＝</span>
              <span>9</span>
            </div>
          </div>
        `;
      }
      if (st8 === 2) {
        return `
          <div class="u1l4-pr4-stage num-font">
            <div class="u1l4-pr4-eq">
              <span id="pr4-pill-747" class="u1l4-pr4-pill is-green u1v-tok">747</span>
              <span>÷</span>
              <span class="u1l4-pr4-pill is-red">83</span>
              <span>＝</span>
              <span>9</span>
            </div>
            <div style="font-size:16px;font-weight:900;color:#5996C9;line-height:1;">↓</div>
            <div id="pr4-mul-747" class="u1v-tok" style="font-size:18px;font-weight:900;color:#1B6D4E;">83 × 9 ＝ 747</div>
          </div>
        `;
      }
      if (st8 === 3) {
        return `
          <div class="u1l4-pr4-stage num-font" style="padding:10px 10px 12px;">
            <div class="u1l4-pr4-eq" style="margin-bottom:2px;">
              <span id="pr4-pill-747" class="u1l4-pr4-pill is-green u1v-tok">747</span>
              <span>÷</span>
              <span id="pr4-pill-38" class="u1l4-pr4-pill is-green u1v-tok">38</span>
              <span>＝</span>
              <span style="color:#1B6D4E;">?</span>
            </div>
            ${renderLongDivision({
              divisor: '38',
              compact: true,
              dividend: [{ ch: '7' }, { ch: '4' }, { ch: '7' }],
              quotient: [null, { ch: '1' }, { ch: '9' }],
              rows: [
                { type: 'digits', cells: [{ ch: '3' }, { ch: '8' }, null] },
                { type: 'line' },
                { type: 'digits', cells: [{ ch: '3' }, { ch: '6' }, { ch: '7' }] },
                { type: 'digits', cells: [{ ch: '3' }, { ch: '4' }, { ch: '2' }] },
                { type: 'line' },
                { type: 'digits', cells: [null, { ch: '2' }, { ch: '5' }] }
              ]
            })}
          </div>
        `;
      }
      return `
        <div class="u1l4-pr4-stage num-font">
          <div class="u1l4-pr4-eq">
            <span class="u1l4-pr4-pill is-green">747</span>
            <span>÷</span>
            <span class="u1l4-pr4-pill is-green">38</span>
            <span>＝</span>
            <span id="pr4-res-19" class="u1v-tok" style="color:#1B6D4E;">19</span>
          </div>
          <div id="pr4-res-25" class="u1v-tok" style="font-size:15px;font-weight:900;color:#1B6D4E;">余数是 25</div>
        </div>
      `;
    };

    return `
      <h2 class="duo-prompt-stem">依依在计算一道除法算式时，把除数 38 错看成了 83，得到的商是 9，没有余数。这道题正确的商和余数各是多少？</h2>
      <section class="u1v-card is-white" style="padding:14px 12px;">
        ${renderVoicePillHtml(8)}

        ${showVisualCard ? renderAnimCard() : ''}

        ${showInputs ? `
          <div style="display:flex;flex-direction:column;gap:9px;margin-top:${showVisualCard ? '10px' : '0'};">
            <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:13px;background:#FAF6EE;border:1.5px solid #E5DAC5;">
              <span style="font-size:15px;font-weight:800;color:#26374E;">正确的商是</span>
              <div class="u1l4-pr4-digit-pair num-font">
                <button type="button" class="f2-int-box ${cls8('pr4Q1')}" data-blank="pr4Q1" data-step-order="1" ${locked ? 'disabled' : ''}>${local.pr4Q1 !== '' ? local.pr4Q1 : '?'}</button>
                <button type="button" class="f2-int-box ${cls8('pr4Q2')}" data-blank="pr4Q2" data-step-order="2" ${locked ? 'disabled' : ''}>${local.pr4Q2 !== '' ? local.pr4Q2 : '?'}</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:13px;background:#FAF6EE;border:1.5px solid #E5DAC5;">
              <span style="font-size:15px;font-weight:800;color:#26374E;">正确的余数是</span>
              <div class="u1l4-pr4-digit-pair num-font">
                <button type="button" class="f2-int-box ${cls8('pr4R1')}" data-blank="pr4R1" data-step-order="3" ${locked ? 'disabled' : ''}>${local.pr4R1 !== '' ? local.pr4R1 : '?'}</button>
                <button type="button" class="f2-int-box ${cls8('pr4R2')}" data-blank="pr4R2" data-step-order="4" ${locked ? 'disabled' : ''}>${local.pr4R2 !== '' ? local.pr4R2 : '?'}</button>
              </div>
            </div>
          </div>
        ` : ''}
      </section>
    `;
  }

  // ==================== CHECK & INTERACTION HANDLERS ====================

  function isStepReady() {
    const s = local.step;
    if (local.feedback?.ok) return true;
    if (s === 0) return local.ex1IntroDone && Boolean(local.ex1Pick);
    if (s === 1) return local.ex2IntroDone && local.ex2Q2 !== '';
    if (s === 2) return EX3_KEYS.every((k) => local[k] !== '');
    if (s === 3) return Boolean(local.ex4Pick);
    if (s === 4) return Boolean(local.knPick);
    if (s === 5) return CMP_ITEMS.every((it) => Boolean(local.pr1Picks[it.id]));
    if (s === 6) return PR2_KEYS.every((k) => local[k] !== '');
    if (s === 7) return local.pr3Bags !== '';
    if (s === 8) return !local.pr4AnimPlaying && PR4_KEYS.every((k) => local[k] !== '');
    return false;
  }

  function handleCheck() {
    const s = local.step;
    keypad.close();
    local.activeBlankKey = null;

    if (s === 0) {
      local.ex1Checked = true;
      const ok = local.ex1Pick === '2';
      recordStep(0, ok);
      if (ok) {
        audio.correct();
        local.ex1ErrCue = '';
        local.feedback = { ok: true };
        playEx1Ok();
      } else {
        audio.gentleWrong();
        local.ex1ErrCue = local.ex1Pick === '3' ? 'ex1_err_big' : 'ex1_err_small';
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj(local.ex1ErrCue)]);
      }
      return;
    }

    if (s === 1) {
      const n = Number(local.ex2Q2);
      const ok = local.ex2Q2 === '7';
      recordStep(1, ok);
      if (ok) {
        audio.correct();
        local.ex2Wrong = false;
        local.ex2ErrCue = '';
        local.feedback = { ok: true };
        playEx2Ok();
      } else {
        audio.gentleWrong();
        local.ex2Wrong = true;
        local.ex2ErrCue = n === 8 ? 'ex2_err_8' : (n > 8 ? 'ex2_err_big' : 'ex2_err_small');
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj(local.ex2ErrCue)]);
      }
      return;
    }

    if (s === 2) {
      local.ex3Checked = true;
      const firstWrong = EX3_STEPS.find((st) => st.keys.some((k) => local[k] !== EX3_EXP[k]));
      const ok = !firstWrong;
      recordStep(2, ok);
      if (ok) {
        audio.correct();
        local.ex3TutorStep = 0;
        local.ex3ErrCue = '';
        local.feedback = { ok: true };
        playEx3Ok();
      } else {
        audio.gentleWrong();
        local.ex3TutorStep = firstWrong.id;
        local.ex3ErrCue = firstWrong.cue;
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj(firstWrong.cue)]);
      }
      return;
    }

    if (s === 3) {
      local.ex4Checked = true;
      const ok = local.ex4Pick === 'C';
      recordStep(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playEx4Ok();
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj('ex4_err', {
          onEnter: () => flashIds(['ex4-q1', 'ex4-box-24', 'ex4-box-12'])
        })]);
      }
      return;
    }

    if (s === 4) {
      local.knChecked = true;
      const ok = local.knPick === '0';
      recordStep(4, ok);
      if (ok) {
        audio.correct();
        local.knErrCue = '';
        local.feedback = { ok: true };
        playKnOk();
      } else {
        audio.gentleWrong();
        local.knErrCue = local.knPick === '1' ? 'kn_err_1' : 'kn_err_omit';
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj(local.knErrCue)]);
      }
      return;
    }

    if (s === 5) {
      local.pr1Checked = true;
      const ok = CMP_ITEMS.every((it) => local.pr1Picks[it.id] === it.ans);
      recordStep(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playPr1Ok();
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj('pr1_err')]);
      }
      return;
    }

    if (s === 6) {
      local.pr2Checked = true;
      const firstWrong = PR2_STEPS.find((st) => st.keys.some((k) => local[k] !== PR2_EXP[k]));
      const ok = !firstWrong;
      recordStep(6, ok);
      if (ok) {
        audio.correct();
        local.pr2TutorStep = 0;
        local.pr2ErrCue = '';
        local.feedback = { ok: true };
        playPr2Ok();
      } else {
        audio.gentleWrong();
        local.pr2TutorStep = firstWrong.id;
        local.pr2ErrCue = firstWrong.cue;
        local.feedback = { ok: false };
        render();
        playStepVoice([cueObj(firstWrong.cue)]);
      }
      return;
    }

    if (s === 7) {
      local.pr3Checked = true;
      const ok = local.pr3Bags === '27';
      recordStep(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        // Unified narration rule: if full explanation already played/skipped on wrong attempt, do NOT replay!
        if (local.fullExplained[7]) {
          local.explained[7] = true;
          session.persist();
          render();
        } else {
          playPr3Brief(true);
        }
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false };
        if (local.fullExplained[7]) {
          // Already explained once — keep final diagram & guide cleanly without replaying full narration
          render();
        } else {
          playPr3Brief(false);
        }
      }
      return;
    }

    if (s === 8) {
      local.pr4Checked = true;
      const ok = PR4_KEYS.every((k) => local[k] === PR4_EXP[k]);
      recordStep(8, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        // Unified narration rule: if full 4-stage animation already played/skipped, just turn boxes green & unlock CTA!
        if (local.fullExplained[8]) {
          local.pr4AnimPlaying = false;
          local.pr4AnimStage = 4;
          local.explained[8] = true;
          session.persist();
          render();
        } else {
          playPr4Anim(true);
        }
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false };
        if (local.fullExplained[8]) {
          // Keep final Stage 4 visual intact & mark only wrong digits red without replaying full 4-stage animation
          local.pr4AnimPlaying = false;
          local.pr4AnimStage = 4;
          render();
        } else {
          playPr4Anim(false);
        }
      }
    }
  }

  function bindStepInteractions(mainEl) {
    // DS-07 Official Voice pill & skip
    mainEl.querySelector('#btn-u1v-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') narrationSync.retryBlockedPlay();
      else replayCurrentStepVoice();
    });
    mainEl.querySelector('#btn-u1v-skip')?.addEventListener('click', () => {
      audio.tap();
      skipCurrentNarration();
    });

    // Step 0 choices (1 / 2 / 3)
    mainEl.querySelectorAll('[data-ex1-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok || !local.ex1IntroDone) return;
        audio.tap();
        local.ex1Pick = btn.dataset.ex1Pick;
        local.ex1Checked = false;
        local.feedback = null;
        render();
      });
    });

    // Step 3 choices (A / B / C)
    mainEl.querySelectorAll('[data-ex4-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok) return;
        audio.tap();
        local.ex4Pick = btn.dataset.ex4Pick;
        local.ex4Checked = false;
        local.feedback = null;
        render();
      });
    });

    // Step 4 KN choices (0 / 1 / omit)
    mainEl.querySelectorAll('[data-kn-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok) return;
        audio.tap();
        local.knPick = btn.dataset.knPick;
        local.knChecked = false;
        local.feedback = null;
        render();
      });
    });

    // Step 5 PR1 compare symbols
    mainEl.querySelectorAll('[data-pr1-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok) return;
        audio.tap();
        local.pr1Picks[btn.dataset.pr1Id] = btn.dataset.pr1Sym;
        local.pr1Checked = false;
        local.feedback = null;
        render();
      });
    });

    // All keypad blanks (Steps 1, 2, 6, 7, 8)
    mainEl.querySelectorAll('[data-blank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.blank;
        if (!key || btn.disabled || local.feedback?.ok) return;
        audio.tap();
        local.activeBlankKey = key;

        // Single-box whole-number input (pr3Bags only) vs single-digit auto-advance boxes (vertical division & PR4!)
        const isSingleWhole = key === 'pr3Bags';
        const maxLen = isSingleWhole ? 3 : 1;

        // Highlight active box immediately without tearing down DOM before keypad opens
        mainEl.querySelectorAll('[data-blank]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.blank === key);
          if (b.dataset.blank === key) b.classList.remove('is-frac-pulse');
        });

        keypad.open({
          value: local[key] || '',
          maxLen,
          autoAdvance: !isSingleWhole,
          anchorEl: btn,
          onChange: (val) => {
            local[key] = val;
            if (key === 'ex2Q2') {
              // Immediately clear stale wrong product/remainder on edit!
              local.ex2Wrong = false;
              local.feedback = null;
              render();
              return;
            }
            if (key === 'pr3Bags') {
              local.feedback = null;
            }
            if (PR4_KEYS.includes(key)) {
              local.feedback = null;
            }
            btn.textContent = val !== '' ? val : '?';
            btn.classList.remove('is-wrong', 'is-frac-pulse');
            syncFooterCta();
          },
          onSubmit: () => {
            local.activeBlankKey = null;
            render();
          },
          onClose: () => {
            local.activeBlankKey = null;
            render();
          }
        });
      });
    });
  }

  function syncFooterCta() {
    const ctaBtn = container.querySelector('#btn-u1v-cta');
    if (!ctaBtn) return;
    const locked = Boolean(local.feedback?.ok);
    const ready = isStepReady();
    if (locked) {
      ctaBtn.disabled = false;
      ctaBtn.className = 'duo-cta-btn is-ok';
      ctaBtn.textContent = local.step === TOTAL_STEPS - 1 ? '查看本课总结' : '继续';
    } else if (ready) {
      ctaBtn.disabled = false;
      ctaBtn.className = 'duo-cta-btn is-ready';
      ctaBtn.textContent = '检查';
    } else {
      ctaBtn.disabled = true;
      ctaBtn.className = 'duo-cta-btn is-disabled';
      ctaBtn.textContent = '检查';
    }
  }

  // ==================== OUTRO & VICTORY ====================

  function renderOutro() {
    cleanupActive();
    document.body.classList.add('olympus-dark-body');
    outroCtrl = mountDivision4Outro(container, {
      god: 'zeus',
      unitLabel: '第一单元 · 第 4 课',
      lessonTitle: '研学旅行',
      sceneTitle: '今天的数学发现',
      finishLabel: '完成本课',
      soundEnabled: Boolean(state.soundEnabled),
      alreadyCompletedOnce: Boolean(local.outroCompletedOnce),
      fullCue: cueObj('outro_full'),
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
        session.leave();
      },
      onFinish: () => {
        document.body.classList.remove('olympus-dark-body');
        finishLesson();
      }
    });
  }

  function renderVictory() {
    cleanupActive();
    const earnedEnergy = local.challengeSolved ? 30 : 20;
    renderVictoryScreen(container, {
      badgeKey: 'compass',
      kickerText: '第 04 课通关 · 《研学旅行》勋章已点亮',
      studentName: state.studentName,
      subText: '《研学旅行》学例题 · 理知识 · 做练习 9 关全通',
      correctCount: local.correctCount,
      totalSteps: TOTAL_STEPS,
      earnedStars: 3,
      earnedEnergy,
      fireworkPreset: 'compact-lively',
      animState,
      onHome: () => {
        audio.stopVictoryAudio();
        document.body.classList.add('olympus-dark-body');
        onBack();
      },
      onRestart: restartLesson,
      onNotes: openNotes
    });
  }

  function finishLesson() {
    local.phase = 'victory';
    clearLessonDraft('t01-l4');
    clearActiveLessonId();
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't01',
      lessonId: 't01-l4',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: local.challengeSolved
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function restartLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t01-l4');
    Object.assign(local, makeInitialLocal());
    lastEnteredStep = -1;
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  // ==================== MAIN SHELL RENDER ====================

  function render() {
    if (local.phase === 'outro') {
      renderOutro();
      return;
    }
    if (local.phase === 'victory') {
      renderVictory();
      return;
    }

    const s = local.step;
    const isNewStep = s !== lastEnteredStep;
    if (isNewStep) {
      cleanupActive();
      keypad.close();
      local.activeBlankKey = null;
      lastEnteredStep = s;
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch {}
    }

    const locked = Boolean(local.feedback?.ok);
    const ready = isStepReady();

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第一单元 · 整数除法(二)',
      lessonSub: '第4课 · 研学旅行',
      kpBanner: STEP_KP_BANNERS[s] || '',
      step: s,
      totalSteps: TOTAL_STEPS,
      phaseCounts: [4, 1, 4],
      session,
      onBack: () => {
        cleanupActive();
        keypad.close();
        session.leave();
      },
      onNotes: openNotes
    });

    mainEl.innerHTML = renderStepBody();
    const ctaText = locked ? (s === TOTAL_STEPS - 1 ? '查看本课总结' : '继续') : '检查';
    const ctaState = locked ? 'is-ok' : (ready ? 'is-ready' : 'is-disabled');
    footerEl.className = `duo-footer ${locked ? 'is-correct' : ''}`;
    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        <div class="u1v-footer-fb" id="u1v-fallback-bar" style="display:none;">
          <div class="f2-fb-text"></div>
        </div>
        <button class="duo-cta-btn ${ctaState}" id="btn-u1v-cta" type="button" ${(!locked && !ready) ? 'disabled' : ''}>${ctaText}</button>
      </div>
    `;
    footerEl.querySelector('#btn-u1v-cta')?.addEventListener('click', () => {
      audio.tap();
      if (locked) {
        cleanupActive();
        if (s === TOTAL_STEPS - 1) {
          local.phase = 'outro';
          session.persist();
          window.scrollTo({ top: 0, behavior: 'instant' });
          render();
        } else {
          session.advanceNext();
        }
      } else if (isStepReady()) {
        handleCheck();
      }
    });

    bindStepInteractions(mainEl);
    syncVoicePillDom();

    // Auto-play intro explanation ONLY for Step 0 (648÷24 tens) & Step 1 (648÷24 ones) on fresh entry
    if (isNewStep && !locked) {
      if (s === 0 && !local.ex1IntroDone) {
        playEx1Intro();
      } else if (s === 1 && !local.ex2IntroDone) {
        playEx2Intro();
      }
    }
  }

  const session = createLessonSession({
    lessonId: 't01-l4',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    optionalSteps: [TOTAL_STEPS - 1],
    local,
    directStep: directLessonStep,
    onRender: render,
    onVictory: () => {
      local.phase = 'outro';
      session.persist();
      render();
    },
    onLeave: () => {
      cleanupActive();
      keypad.close();
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    Object.assign(local, makeInitialLocal());
    if (typeof directLessonStep === 'number' && directLessonStep >= 0 && directLessonStep < TOTAL_STEPS) {
      local.step = directLessonStep;
    }
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  render();
}
