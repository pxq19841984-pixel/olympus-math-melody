// 第一单元《整数除法（二）》· 第 6 课《整理与复习》（雷霆圣殿收官战 · 宙斯守护，t01-l6）
// 严格遵循《奥林匹斯数学冒险 · 样式规范 V1.5》：
// - 全课答题输入框统一 DS-06 `.f2-int-box` 5 态（同屏仅 1 框柔和呼吸 `.is-frac-pulse`，局部错只标错项、保留绿项）
// - 全课语音同步高亮严格沿用 DS-10 母版（第一单元第 1 课·学例题第 1 题 `.u1v-tok + .is-voice-hl` 淡黄微光，无粗描边，同值异义数字严格隔离）
// - 全课统一 DS-07 右对齐语音胶囊（`正在解说 + 跳过` / `↺ 重听` / `↺ 重看`）+ 吸底极简离线字幕 `.u1v-footer-fb`
// - Step 0 竖式严格升级为 DS-13 `renderLongDivision` 一格一位、按笔算真实顺序自动推进（3→2→7→3→1→4→2→6）
// - Step 1 & Step 8 复用 DS-14 `.u1l5-op-anim` / `.u1l5-op-pill` 运算气泡同步动画
// - Step 7 遵循「统一解说触发规则」：380÷45 自动三阶段演示（分组 → 云车进一 9 辆 → 灯塔去尾 8 座），听过/跳过后改对直接通过不重复播放
// - 课后升级为「第一单元 · 知识总结」5 卡片深蓝结构化回顾（`mountDivision6Outro`），配合语音依次高亮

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
import { renderLongDivision } from '../long-division.js?v=276';
import { mountDivision6Outro } from '../lesson-outro.js?v=291';
import { T01_L6_AUDIO } from '../t01-l6-audio-manifest.js?v=291';

const TOTAL_STEPS = 9;
const SCHEMA_VER = 4;

const HL_V = '<span class="kp-text-gold">竖式笔算与验算</span>';
const HL_S = '<span class="kp-text-gold">商不变与除数不变</span>';
const HL_M = '<span class="kp-text-gold">易错辨析</span>';
const HL_A = '<span class="kp-text-gold">进一法与去尾法</span>';

const STEP_KP_BANNERS = [
  `★ 学例题 1/4：${HL_V}（750 ÷ 24）`,
  `★ 学例题 2/4：乘法验算与${HL_S}`,
  `★ 学例题 3/4：末尾划 0 快速口算`,
  `★ 学例题 4/4：${HL_M} · 火眼金睛判对错`,
  `★ 理知识：整理第一单元核心法则`,
  `★ 做练习 1/4：演讲稿与归总问题 ★☆☆`,
  `★ 做练习 2/4：水稻种子数据应用 ★★☆`,
  `★ 做练习 3/4：${HL_A} · 云车与灯塔 ★★☆`,
  `★ 做练习 4/4：思维挑战 · 破译数字钥匙 ★★★`
];

// Step 0: 750 ÷ 24 = 31 …… 6 (strict mathematical笔算 order 1..8)
const S0_ORDER = ['q1', 'p1b', 'p1a', 'r1', 'q2', 'p2b', 'p2a', 'rem'];
const S0_ANS = { q1: '3', p1b: '2', p1a: '7', r1: '3', q2: '1', p2b: '4', p2a: '2', rem: '6' };

// Step 2: 4 道划 0 口算
const S2_ITEMS = [
  { id: 'q1', preA: '15', cutA: '0', preB: '3', cutB: '0', ans: '5' },
  { id: 'q2', preA: '80', cutA: '0', preB: '2', cutB: '0', ans: '40' },
  { id: 'q3', preA: '42', cutA: '0', preB: '7', cutB: '0', ans: '6' },
  { id: 'q4', preA: '45', cutA: '0', preB: '5', cutB: '0', ans: '9' }
];

// Step 3: 3 道判断题
const S3_ITEMS = [
  {
    id: 'j1',
    text: '用“五入”法试商时，初商容易偏小。如果验商后发现商偏小，就要调大。',
    ans: 'yes'
  },
  {
    id: 'j2',
    isSlash: true,
    ans: 'no'
  },
  {
    id: 'j3',
    text: '三位数除以两位数，商不是两位数，就是一位数。',
    ans: 'yes'
  }
];

// Step 4: 理知识 4 词块
const SUMMARY_CHIPS = [
  { id: 'small', text: '小' },
  { id: 'inv', text: '逆运算' },
  { id: 'check', text: '验算' },
  { id: 'same', text: '不变' }
];
const SUMMARY_ANS = ['small', 'inv', 'check', 'same'];

// Concise single-line offline / silent fallback subtitles (NO wall of text!)
const SHORT_CAP = {
  ex1_ok: '把 24 看成 20 试商 3，用原除数 24 算 3 × 24 ＝ 72，落 0 商 1 余 6。',
  ex1_err_q1: '前两位 75 ÷ 24，把 24 看成 20 试商，商的十位填几？',
  ex1_err_p1: '用原来的除数 24 × 3，从个位向高位写出乘积。',
  ex1_err_r1: '再算 75 − 72，还剩几个十？',
  ex1_err_q2: '落 0 变成 30，30 里有几个 24？商的个位填几？',
  ex1_err_p2: '算一算 1 × 24 等于多少？',
  ex1_err_rem: '再算 30 − 24，最后的余数是多少？',
  ex2_ok: '24 × 31 + 6 ＝ 750；除数 14 不变，被除数除以几，商也除以几。',
  ex2_err_v: '乘法验算：除数 24 × 商 + 余数 ＝ 750。',
  ex2_err_r: '除数 14 不变，被除数除以几，商也要跟着除以几。',
  ex3_ok: '四道题同时划去 1 个 0；800 ÷ 20 变成 80 ÷ 2 ＝ 40。',
  ex3_err_q1: '150 ÷ 30 同时划去 1 个 0，变成 15 ÷ 3。',
  ex3_err_q2: '20 末尾只有 1 个 0，800 和 20 只能各划 1 个 0，变成 80 ÷ 2。',
  ex3_err_q3: '420 ÷ 70 同时划去 1 个 0，变成 42 ÷ 7。',
  ex3_err_q4: '450 ÷ 50 同时划去 1 个 0，变成 45 ÷ 5。',
  ex4_ok: '第 1 题对；第 2 题错，2400 ÷ 60 应得 40；第 3 题对。',
  ex4_err_1: '“五入”法除数估大了，初商易偏小，验商发现偏小就要调大。',
  ex4_err_2: '60 末尾只有 1 个 0，只能各划 1 个 0：240 ÷ 6 ＝ 40。',
  ex4_err_3: '前两位够除商是两位数，不够除商是一位数，没有其他情况。',
  kn_ok: '余数比除数小；除法是乘法逆运算，可用来验算；商不变规律。',
  kn_err_0: '第 1 空：每次除完后，余数必须比除数大还是小？',
  kn_err_1: '第 2 空：除法和乘法互为怎样的运算？',
  kn_err_2: '第 3 空：用“商 × 除数 + 余数”可以做什么？',
  kn_err_3: '第 4 空：被除数和除数同时乘或除以相同的非零数，商怎么样？',
  pr1_ok: '900 ÷ 60 ＝ 15（分）；先算 900 ÷ 4 ＝ 225 字/分，再乘 10 得 2250 字。',
  pr1_err_1: '用总字数 900 ÷ 每分钟 60 字，算一算需要几分钟？',
  pr1_err_2: '先算 900 ÷ 4 求出每分钟讲多少字，再乘 10 分钟。',
  pr2_ok: '200 ÷ 25 ＝ 8（千粒）；14 × 8 ＝ 112（克）；950 ÷ 25 ＝ 38（元）。',
  pr2_err_1: '第 1 问：200 克里面有几个 25 克？',
  pr2_err_2: '第 2 问：每 1000 粒重 14 克，8 千粒一共重多少克？',
  pr2_err_3: '第 3 问：25 亩共节省 950 元，用 950 ÷ 25 算每亩节省多少元？',
  pr3_err_lead: '先看 380 支按每 45 支分成几组，再分别看剩下的 20 支怎么处理。',
  pr3_full: '380 ÷ 45 ＝ 8（组）…… 20（支），运走需 9 辆，点亮最多 8 座。',
  pr4_ok: '余数最大 24，A ＝ 16 × 25 + 24 ＝ 424；720 ÷ 45 ＝ 80 ÷ 5 ＝ 16。',
  pr4_err_1: '除数是 25，余数必须比 25 小，先找最大余数再算商 × 除数 + 余数。',
  pr4_err_2: '720 和 45 都是 9 的倍数，试着同时除以 9 再口算。',
  outro_full: '恭喜你完成了整数除法这一单元的学习！'
};

function cueObj(id, extra = {}) {
  const meta = T01_L6_AUDIO[id] || {};
  return {
    id,
    text: extra.text || SHORT_CAP[id] || '',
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
    dirtyKeys: {},

    narrationActive: false,
    narrationMode: 'idle',
    narrationSubtitle: '',
    lastNarrationOffline: false,
    explained: {},
    fullExplained: {},
    outroCompletedOnce: false,

    // Step 0: 750 ÷ 24 = 31 …… 6
    s0Vals: { q1: '', p1b: '', p1a: '', r1: '', q2: '', p2b: '', p2a: '', rem: '' },
    s0Checked: false,
    s0EstFaded: false,

    // Step 1: 乘法验算 + 除数不变
    s1Vals: { vq: '', vr: '', c1: '', c2: '', c3: '' },
    s1Checked: false,
    s1LinkStage: 0, // 0=hidden, 1=÷2 left, 2=÷2 both, 3=÷10 left, 4=all visible

    // Step 2: 4 道划 0 口算
    s2Vals: { q1: '', q2: '', q3: '', q4: '' },
    s2Checked: false,
    s2Slash: { q1: false, q2: false, q3: false, q4: false },

    // Step 3: 3 道判断
    s3Picks: { j1: null, j2: null, j3: null },
    s3Checked: false,
    s3SlashJ2: false,

    // Step 4: 理知识 4 槽位
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,
    s4Checked: false,

    // Step 5: 演讲稿 900 字
    s5Vals: { min: '', words: '' },
    s5Checked: false,
    s5SubStage: 0, // 0=none, 1=Q1 eq, 2=Q2a eq, 3=Q2b eq

    // Step 6: 水稻种子
    s6Vals: { k: '', g: '', yuan: '' },
    s6Checked: false,
    s6SubStage: 0, // 0=none, 1=eq1, 2=eq2, 3=eq3

    // Step 7: 380 ÷ 45 云车与灯塔（自动 3 阶段动画 + 统一不重复规则）
    s7Vals: { cars: '', towers: '' },
    s7Checked: false,
    s7ShowDiagram: false,
    s7Stage: 0, // 1=grouping 380=8×45+20, 2=+cloud-carts(9), 3=+lighthouses(8)

    // Step 8: ★★★ 数字钥匙
    s8Vals: { keyA: '', keyB: '' },
    s8Checked: false,
    s8Sub1Stage: 0, // 0=none, 1=25-1=24, 2=16×25+24=424
    s8OpStage: 0    // 0=none, 1=720÷45, 2=÷9/÷9, 3=80, 4=5, 5=16
  };
}

export function mountUnit1Lesson6Fuxi(container, ctx) {
  const { state, onBack, onComplete, directLessonStep = null } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  if (state.soundEnabled) {
    narrationSync.preloadBackground(Object.values(T01_L6_AUDIO).map((m) => m.url).filter(Boolean));
  }

  const local = makeInitialLocal();
  const animState = { timers: [], rafId: null };
  let outroCtrl = null;
  let lastEnteredStep = -1;
  let replayHandler = null;
  let skipHandler = null;

  function clearVoiceHl() {
    container.querySelectorAll('.is-voice-hl').forEach((el) => el.classList.remove('is-voice-hl'));
  }

  function cleanupActive() {
    narrationSync.stop();
    stopAnimState(animState);
    clearVoiceHl();
    if (outroCtrl) {
      outroCtrl.destroy();
      outroCtrl = null;
    }
    local.narrationActive = false;
    local.narrationMode = 'idle';
    local.narrationSubtitle = '';
  }

  function flashSel(selector) {
    if (!selector) return;
    const el = container.querySelector(selector);
    if (!el) return;
    el.classList.remove('is-voice-hl');
    void el.offsetWidth;
    el.classList.add('is-voice-hl');
  }

  function flashSels(selectors = []) {
    clearVoiceHl();
    selectors.forEach((s) => flashSel(s));
  }

  function flashIds(ids = []) {
    flashSels(ids.map((id) => `#${id}`));
  }

  function scrollIntoViewWithFooterClearance(selector) {
    const el = container.querySelector(selector);
    if (!el) return;
    try {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 640;
      const safeBottom = vh - 104;
      if (rect.bottom > safeBottom) {
        window.scrollBy({ top: rect.bottom - safeBottom + 12, behavior: 'smooth' });
      }
    } catch {}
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
      const show = isOfflineMode && Boolean(local.narrationSubtitle);
      fbBar.style.display = show ? 'block' : 'none';
      const tEl = fbBar.querySelector('.f2-fb-text');
      if (tEl) tEl.textContent = local.narrationSubtitle || '';
    }
  }

  function playStepVoice(cues, { onDone, onReplay, onSkip } = {}) {
    narrationSync.stop();
    clearVoiceHl();
    replayHandler = onReplay || null;
    skipHandler = onSkip || null;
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
        if (mode === 'fallback' || mode === 'silent') local.lastNarrationOffline = true;
        else if (mode === 'playing') local.lastNarrationOffline = false;
        syncVoicePillDom();
      },
      onCueStart: (cue) => {
        local.narrationSubtitle = cue.text || '';
        syncVoicePillDom();
      },
      onComplete: () => {
        clearVoiceHl();
        local.narrationActive = false;
        local.narrationMode = 'ended';
        local.narrationSubtitle = '';
        syncVoicePillDom();
        onDone?.();
      }
    });
  }

  function renderVoiceBar(show) {
    if (!show) return '';
    return `
      <div class="u1v-voice-row">
        <div class="u1v-voice-inline">
          <button class="mj-demeter-bubble-btn f1-voice-pill" id="btn-u1v-voice" type="button" aria-label="语音解说">
            <span id="u1v-voice-ico" aria-hidden="true">↺</span>
            <span id="u1v-voice-lbl">重听</span>
          </button>
          <button class="u1v-skip-btn" id="btn-u1v-skip" type="button" style="display:none;">跳过</button>
        </div>
      </div>
    `;
  }

  // ==================== VOICE & SYNC ANIMATION SEQUENCES ====================

  // Step 0: 750 ÷ 24 = 31 …… 6
  function playStep0Ok() {
    local.s0EstFaded = false;
    render();
    const finish = () => {
      local.s0EstFaded = true;
      local.explained[0] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('ex1_ok', {
        onEnter: () => {
          setStepSub('750 ÷ 24，先把 24 看成 20 来试商。');
          flashSels(['#s0-st-750', '#s0-d7', '#s0-d5', '#s0-d0']);
        },
        subCues: [
          { atSec: 1.18, fn: () => flashSels(['#s0-st-24', '#s0-div24']) },
          { atSec: 2.30, fn: () => flashSels(['#s0-div24']) },
          { atSec: 3.21, fn: () => flashSels(['#s0-est20']) },
          { atSec: 4.77, fn: () => { setStepSub('75 里面试商 3，写在十位。'); flashSels(['#s0-d7', '#s0-d5']); } },
          { atSec: 6.21, fn: () => flashSels(['[data-blank="q1"]']) },
          { atSec: 9.08, fn: () => flashSels(['#s0-est20']) },
          { atSec: 13.50, fn: () => {
            local.s0EstFaded = true;
            setStepSub('真正计算要用原除数 24：3 × 24 ＝ 72。');
            render();
            flashSels(['#s0-div24']);
          } },
          { atSec: 14.64, fn: () => flashSels(['[data-blank="q1"]', '#s0-div24']) },
          { atSec: 16.04, fn: () => flashSels(['[data-blank="p1a"]', '[data-blank="p1b"]']) },
          { atSec: 16.80, fn: () => { setStepSub('75 − 72 ＝ 3，表示 3 个十。'); flashSels(['#s0-d7', '#s0-d5']); } },
          { atSec: 17.60, fn: () => flashSels(['[data-blank="p1a"]', '[data-blank="p1b"]']) },
          { atSec: 18.41, fn: () => flashSels(['[data-blank="r1"]']) },
          { atSec: 21.88, fn: () => { setStepSub('把个位的 0 落下来，变成 30。'); flashSels(['#s0-d0', '#s0-drop0']); } },
          { atSec: 23.45, fn: () => flashSels(['[data-blank="r1"]', '#s0-drop0']) },
          { atSec: 25.73, fn: () => flashSels(['#s0-div24']) },
          { atSec: 26.74, fn: () => { setStepSub('30 里有 1 个 24，个位商 1。'); flashSels(['[data-blank="q2"]']) ; } },
          { atSec: 28.36, fn: () => flashSels(['[data-blank="q2"]', '#s0-div24']) },
          { atSec: 29.65, fn: () => flashSels(['[data-blank="p2a"]', '[data-blank="p2b"]']) },
          { atSec: 30.51, fn: () => { setStepSub('30 − 24 ＝ 6，余数 6 ＜ 24。'); flashSels(['[data-blank="r1"]', '#s0-drop0']); } },
          { atSec: 31.13, fn: () => flashSels(['[data-blank="p2a"]', '[data-blank="p2b"]']) },
          { atSec: 32.10, fn: () => flashSels(['[data-blank="rem"]']) },
          { atSec: 34.21, fn: () => flashSels(['[data-blank="rem"]', '#s0-div24']) },
          { atSec: 36.15, fn: () => { setStepSub('750 ÷ 24 ＝ 31 …… 6，能装满 31 盒，剩 6 枚。'); flashSels(['#s0-st-750', '#s0-st-24']); } },
          { atSec: 38.74, fn: () => flashSels(['[data-blank="q1"]', '[data-blank="q2"]', '#s0-res-31']) },
          { atSec: 40.20, fn: () => flashSels(['[data-blank="rem"]', '#s0-res-6']) }
        ]
      })
    ], { onDone: finish, onReplay: playStep0Ok, onSkip: finish });
  }

  function playStep0Err(errKey) {
    const map = {
      q1: {
        cue: 'ex1_err_q1',
        onEnter: () => flashSels(['#s0-d7', '#s0-d5', '#s0-div24']),
        subCues: [
          { atSec: 4.28, fn: () => flashSels(['#s0-est20']) },
          { atSec: 5.78, fn: () => flashSels(['[data-blank="q1"]']) }
        ]
      },
      p1: {
        cue: 'ex1_err_p1',
        onEnter: () => flashSels(['[data-blank="q1"]']),
        subCues: [
          { atSec: 3.08, fn: () => flashSels(['#s0-div24', '[data-blank="q1"]']) },
          { atSec: 4.48, fn: () => flashSels(['[data-blank="p1b"]', '[data-blank="p1a"]']) }
        ]
      },
      r1: {
        cue: 'ex1_err_r1',
        onEnter: () => flashSels(['[data-blank="p1a"]', '[data-blank="p1b"]']),
        subCues: [
          { atSec: 2.16, fn: () => flashSels(['#s0-d7', '#s0-d5', '[data-blank="p1a"]', '[data-blank="p1b"]']) },
          { atSec: 3.92, fn: () => flashSels(['[data-blank="r1"]']) }
        ]
      },
      q2: {
        cue: 'ex1_err_q2',
        onEnter: () => flashSels(['[data-blank="r1"]', '#s0-drop0']),
        subCues: [
          { atSec: 2.82, fn: () => flashSels(['#s0-div24']) },
          { atSec: 4.35, fn: () => flashSels(['[data-blank="q2"]']) }
        ]
      },
      p2: {
        cue: 'ex1_err_p2',
        onEnter: () => flashSels(['[data-blank="q2"]']),
        subCues: [
          { atSec: 2.56, fn: () => flashSels(['[data-blank="q2"]', '#s0-div24']) },
          { atSec: 3.47, fn: () => flashSels(['[data-blank="p2b"]', '[data-blank="p2a"]']) }
        ]
      },
      rem: {
        cue: 'ex1_err_rem',
        onEnter: () => flashSels(['[data-blank="p2a"]', '[data-blank="p2b"]']),
        subCues: [
          { atSec: 2.17, fn: () => flashSels(['[data-blank="r1"]', '#s0-drop0', '[data-blank="p2a"]', '[data-blank="p2b"]']) },
          { atSec: 4.05, fn: () => flashSels(['[data-blank="rem"]']) }
        ]
      }
    };
    const cfg = map[errKey] || map.q1;
    playStepVoice([cueObj(cfg.cue, { onEnter: cfg.onEnter, subCues: cfg.subCues })], {
      onReplay: () => playStep0Err(errKey)
    });
  }

  // Step 1: 乘法验算 + 除数不变
  function playStep1Ok() {
    local.s1LinkStage = 0;
    render();
    const finish = () => {
      local.s1LinkStage = 4;
      local.explained[1] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('ex2_ok', {
        onEnter: () => {
          setStepSub('乘法验算：24 × 31 + 6 ＝ 750。');
          flashIds(['s1-v-750', 's1-v-24']);
        },
        subCues: [
          { atSec: 3.73, fn: () => flashSels(['[data-blank="vq"]']) },
          { atSec: 5.14, fn: () => flashSels(['[data-blank="vr"]']) },
          { atSec: 8.26, fn: () => flashSels(['#s1-v-24']) },
          { atSec: 9.02, fn: () => flashSels(['[data-blank="vq"]']) },
          { atSec: 12.21, fn: () => flashSels(['[data-blank="vr"]']) },
          { atSec: 13.31, fn: () => flashSels(['#s1-v-750']) },
          { atSec: 15.22, fn: () => flashSels(['[data-blank="vr"]', '#s1-v-24']) },
          { atSec: 20.01, fn: () => { setStepSub('14 × 4 ＝ 56，所以 560 ÷ 14 ＝ 40。'); flashIds(['s1-ref-14', 's1-ref-4', 's1-ref-56']); } },
          { atSec: 22.75, fn: () => flashIds(['s1-c1-560']) },
          { atSec: 24.02, fn: () => flashIds(['s1-c1-14']) },
          { atSec: 25.01, fn: () => flashSels(['[data-blank="c1"]']) },
          { atSec: 27.32, fn: () => { setStepSub('除数 14 不变，观察被除数和商的变化。'); flashIds(['s1-c1-14', 's1-c2-14', 's1-c3-14']); } },
          { atSec: 29.45, fn: () => flashIds(['s1-c1-560']) },
          { atSec: 30.49, fn: () => {
            local.s1LinkStage = 1;
            setStepSub('560 ÷ 2 变成 280，商 40 也 ÷ 2 变成 20。');
            render();
            flashIds(['s1-lk-1l']);
          } },
          { atSec: 31.11, fn: () => flashIds(['s1-c2-280']) },
          { atSec: 32.49, fn: () => flashSels(['[data-blank="c1"]']) },
          { atSec: 33.57, fn: () => { local.s1LinkStage = 2; render(); flashIds(['s1-lk-1r']); } },
          { atSec: 34.38, fn: () => flashSels(['[data-blank="c2"]']) },
          { atSec: 36.15, fn: () => flashIds(['s1-c2-280']) },
          { atSec: 37.63, fn: () => {
            local.s1LinkStage = 3;
            setStepSub('280 ÷ 10 变成 28，商 20 也 ÷ 10 变成 2。');
            render();
            flashIds(['s1-lk-2l']);
          } },
          { atSec: 38.22, fn: () => flashIds(['s1-c3-28']) },
          { atSec: 39.26, fn: () => flashSels(['[data-blank="c2"]']) },
          { atSec: 40.36, fn: () => { local.s1LinkStage = 4; render(); flashIds(['s1-lk-2r']); } },
          { atSec: 41.21, fn: () => flashSels(['[data-blank="c3"]']) },
          { atSec: 42.86, fn: () => flashIds(['s1-c1-14', 's1-c2-14', 's1-c3-14']) }
        ]
      })
    ], { onDone: finish, onReplay: playStep1Ok, onSkip: finish });
  }

  function playStep1Err(isVerify) {
    if (isVerify) {
      playStepVoice([
        cueObj('ex2_err_v', {
          onEnter: () => flashIds(['s1-v-24', 's1-v-750']),
          subCues: [
            { atSec: 5.34, fn: () => flashSels(['[data-blank="vq"]', '[data-blank="vr"]']) }
          ]
        })
      ], { onReplay: () => playStep1Err(true) });
    } else {
      playStepVoice([
        cueObj('ex2_err_r', {
          onEnter: () => flashIds(['s1-c1-14', 's1-c2-14', 's1-c3-14']),
          subCues: [
            { atSec: 3.37, fn: () => flashIds(['s1-c1-560', 's1-c2-280', 's1-c3-28']) },
            { atSec: 7.51, fn: () => flashSels(['[data-blank="c1"]', '[data-blank="c2"]', '[data-blank="c3"]']) }
          ]
        })
      ], { onReplay: () => playStep1Err(false) });
    }
  }

  // Step 2: 4 道划 0 口算
  function playStep2Ok() {
    local.s2Slash = { q1: false, q2: false, q3: false, q4: false };
    render();
    const finish = () => {
      local.s2Slash = { q1: true, q2: true, q3: true, q4: true };
      local.explained[2] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('ex3_ok', {
        onEnter: () => setStepSub('利用商不变规律，被除数和除数同时划去 1 个 0。'),
        subCues: [
          { atSec: 8.61, fn: () => { local.s2Slash.q1 = true; setStepSub('15 ÷ 3 ＝ 5'); render(); flashSels(['#s2-ex-q1', '[data-blank="q1"]']); } },
          { atSec: 10.66, fn: () => { local.s2Slash.q2 = true; setStepSub('80 ÷ 2 ＝ 40'); render(); flashSels(['#s2-ex-q2', '[data-blank="q2"]']); } },
          { atSec: 12.76, fn: () => { local.s2Slash.q3 = true; setStepSub('42 ÷ 7 ＝ 6'); render(); flashSels(['#s2-ex-q3', '[data-blank="q3"]']); } },
          { atSec: 14.95, fn: () => { local.s2Slash.q4 = true; setStepSub('45 ÷ 5 ＝ 9'); render(); flashSels(['#s2-ex-q4', '[data-blank="q4"]']); } },
          { atSec: 18.16, fn: () => { setStepSub('注意：800 ÷ 20 只能各划 1 个 0，变成 80 ÷ 2 ＝ 40。'); flashSels(['#s2-ex-q2', '[data-blank="q2"]']); } }
        ]
      })
    ], { onDone: finish, onReplay: playStep2Ok, onSkip: finish });
  }

  function playStep2Err(qid) {
    local.s2Slash = { q1: false, q2: false, q3: false, q4: false };
    local.s2Slash[qid] = true;
    render();
    const numTime = { q1: 1.08, q2: 1.66, q3: 1.20, q4: 1.16 }[qid] || 1.1;
    const simpTime = { q1: 4.49, q2: 7.63, q3: 4.75, q4: 4.54 }[qid] || 4.5;
    playStepVoice([
      cueObj(`ex3_err_${qid}`, {
        onEnter: () => flashSels([`#s2-card-${qid}`]),
        subCues: [
          { atSec: numTime, fn: () => flashSels([`#s2-ex-${qid}`]) },
          { atSec: simpTime, fn: () => flashSels([`#s2-ex-${qid}`, `[data-blank="${qid}"]`]) }
        ]
      })
    ], { onReplay: () => playStep2Err(qid) });
  }

  // Step 3: 3 道判断题
  function playStep3Ok() {
    local.s3SlashJ2 = false;
    render();
    const finish = () => {
      local.s3SlashJ2 = true;
      local.explained[3] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('ex4_ok', {
        onEnter: () => { setStepSub('第 1 题正确：“五入”法初商易偏小，验商偏小需调大。'); flashIds(['s3-card-j1']); },
        subCues: [
          { atSec: 12.79, fn: () => { setStepSub('第 2 题错误：只能同时划去同样多的 0。'); flashIds(['s3-card-j2']); } },
          { atSec: 17.84, fn: () => { local.s3SlashJ2 = true; setStepSub('60 末尾只有 1 个 0，2400 ÷ 60 → 240 ÷ 6 ＝ 40。'); render(); flashIds(['s3-j2-60']); } },
          { atSec: 20.22, fn: () => flashIds(['s3-j2-2400']) },
          { atSec: 22.88, fn: () => flashIds(['s3-j2-fix']) },
          { atSec: 25.87, fn: () => { setStepSub('第 3 题正确：前两位够除商两位，不够除商一位。'); flashIds(['s3-card-j3']); } }
        ]
      })
    ], { onDone: finish, onReplay: playStep3Ok, onSkip: finish });
  }

  function playStep3Err(idx) {
    const id = `j${idx}`;
    if (idx === 2) {
      local.s3SlashJ2 = true;
      render();
    }
    const subCues = idx === 2 ? [
      { atSec: 4.96, fn: () => flashIds(['s3-j2-60']) },
      { atSec: 7.10, fn: () => flashIds(['s3-j2-2400']) },
      { atSec: 9.64, fn: () => flashIds(['s3-j2-fix']) }
    ] : [];
    playStepVoice([
      cueObj(`ex4_err_${idx}`, {
        onEnter: () => flashIds([`s3-card-${id}`]),
        subCues
      })
    ], { onReplay: () => playStep3Err(idx) });
  }

  // Step 4: 理知识
  function playStep4Ok() {
    render();
    const finish = () => {
      local.explained[4] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('kn_ok', {
        onEnter: () => { setStepSub('1. 先判商的最高位，再试商调商，余数比除数小。'); flashIds(['s4-row-0']); },
        subCues: [
          { atSec: 10.04, fn: () => flashIds(['s4-slot-0']) },
          { atSec: 12.23, fn: () => { setStepSub('2. 除法是乘法的逆运算，可用商 × 除数 + 余数验算。'); flashIds(['s4-row-1']); } },
          { atSec: 13.37, fn: () => flashIds(['s4-slot-1']) },
          { atSec: 16.76, fn: () => flashIds(['s4-slot-2']) },
          { atSec: 18.19, fn: () => { setStepSub('3. 同时乘或除以相同的数（零除外），商不变。'); flashIds(['s4-row-2']); } },
          { atSec: 22.46, fn: () => flashIds(['s4-slot-3']) }
        ]
      })
    ], { onDone: finish, onReplay: playStep4Ok, onSkip: finish });
  }

  function playStep4Err(slotIdx) {
    playStepVoice([
      cueObj(`kn_err_${slotIdx}`, {
        onEnter: () => flashIds([`s4-slot-${slotIdx}`])
      })
    ], { onReplay: () => playStep4Err(slotIdx) });
  }

  // Step 5: 演讲稿 900 字
  function playStep5Ok() {
    local.s5SubStage = 0;
    render();
    const finish = () => {
      local.s5SubStage = 3;
      local.explained[5] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('pr1_ok', {
        onEnter: () => { setStepSub('第 1 题：总字数 900 ÷ 每分钟 60 字。'); flashIds(['s5-st-900']); },
        subCues: [
          { atSec: 3.75, fn: () => flashIds(['s5-st-60']) },
          { atSec: 10.51, fn: () => {
            local.s5SubStage = 1;
            setStepSub('900 ÷ 60 ＝ 15（分钟）。');
            render();
            flashIds(['s5-eq1-900']);
          } },
          { atSec: 11.29, fn: () => flashIds(['s5-eq1-60']) },
          { atSec: 11.93, fn: () => flashSels(['#s5-eq1-15', '[data-blank="min"]']) },
          { atSec: 15.64, fn: () => { setStepSub('第 2 题：先算 4 分钟讲 900 字，每分钟讲多少字。'); flashIds(['s5-st-4']); } },
          { atSec: 16.63, fn: () => flashIds(['s5-st-900']) },
          { atSec: 20.52, fn: () => {
            local.s5SubStage = 2;
            setStepSub('900 ÷ 4 ＝ 225（字/分）。');
            render();
            scrollIntoViewWithFooterClearance('#s5-card-2');
            flashIds(['s5-eq2-900']);
          } },
          { atSec: 21.35, fn: () => flashIds(['s5-eq2-4']) },
          { atSec: 22.01, fn: () => flashIds(['s5-eq2-225']) },
          { atSec: 25.07, fn: () => flashIds(['s5-st-10']) },
          { atSec: 26.18, fn: () => {
            local.s5SubStage = 3;
            setStepSub('225 × 10 ＝ 2250（字）。');
            render();
            scrollIntoViewWithFooterClearance('#s5-card-2');
            flashIds(['s5-eq3-225']);
          } },
          { atSec: 27.11, fn: () => flashIds(['s5-eq3-10']) },
          { atSec: 28.06, fn: () => flashSels(['#s5-eq3-2250', '[data-blank="words"]']) }
        ]
      })
    ], { onDone: finish, onReplay: playStep5Ok, onSkip: finish });
  }

  function playStep5Err(qNum) {
    if (qNum === 1) {
      playStepVoice([
        cueObj('pr1_err_1', {
          onEnter: () => flashIds(['s5-st-900']),
          subCues: [
            { atSec: 3.71, fn: () => flashIds(['s5-st-60']) },
            { atSec: 4.74, fn: () => flashSels(['#s5-st-900', '#s5-st-60', '[data-blank="min"]']) }
          ]
        })
      ], { onReplay: () => playStep5Err(1) });
    } else {
      playStepVoice([
        cueObj('pr1_err_2', {
          onEnter: () => flashIds(['s5-st-900', 's5-st-4']),
          subCues: [
            { atSec: 5.40, fn: () => flashSels(['#s5-st-10', '[data-blank="words"]']) }
          ]
        })
      ], { onReplay: () => playStep5Err(2) });
    }
  }

  // Step 6: 水稻种子 — STRICT SAME-VALUE ISOLATION (`#s6-st-25g` vs `#s6-st-25mu` NEVER cross-trigger!)
  function playStep6Ok() {
    local.s6SubStage = 0;
    render();
    const finish = () => {
      local.s6SubStage = 3;
      local.explained[6] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('pr2_ok', {
        onEnter: () => { setStepSub('普通种子每 1000 粒重 25 克。'); flashIds(['s6-st-1000a']); },
        subCues: [
          { atSec: 2.29, fn: () => flashIds(['s6-st-25g']) },
          { atSec: 3.65, fn: () => {
            local.s6SubStage = 1;
            setStepSub('200 ÷ 25 ＝ 8（千粒）。');
            render();
            flashIds(['s6-st-200', 's6-eq1-200']);
          } },
          { atSec: 4.39, fn: () => flashIds(['s6-st-25g', 's6-eq1-25']) },
          { atSec: 5.13, fn: () => flashSels(['#s6-eq1-8', '[data-blank="k"]']) },
          { atSec: 9.32, fn: () => flashSels(['[data-blank="k"]']) },
          { atSec: 11.35, fn: () => { setStepSub('“小粒种”每 1000 粒重 14 克，8 千粒重 14 × 8 ＝ 112 克。'); flashIds(['s6-st-1000b']); } },
          { atSec: 12.10, fn: () => flashIds(['s6-st-14']) },
          { atSec: 14.65, fn: () => {
            local.s6SubStage = 2;
            render();
            flashIds(['s6-eq2-14', 's6-eq2-8']);
          } },
          { atSec: 15.94, fn: () => flashSels(['#s6-eq2-112', '[data-blank="g"]']) },
          { atSec: 18.40, fn: () => {
            setStepSub('王伯伯种 25 亩地共节省 950 元，平均每亩 950 ÷ 25 ＝ 38 元。');
            scrollIntoViewWithFooterClearance('#s6-card-2');
            flashIds(['s6-st-25mu']);
          } },
          { atSec: 20.21, fn: () => flashIds(['s6-st-950']) },
          { atSec: 24.28, fn: () => {
            local.s6SubStage = 3;
            render();
            scrollIntoViewWithFooterClearance('#s6-card-2');
            flashIds(['s6-eq3-950']);
          } },
          { atSec: 25.49, fn: () => flashIds(['s6-st-25mu', 's6-eq3-25']) },
          { atSec: 26.64, fn: () => flashSels(['#s6-eq3-38', '[data-blank="yuan"]']) }
        ]
      })
    ], { onDone: finish, onReplay: playStep6Ok, onSkip: finish });
  }

  function playStep6Err(qNum) {
    if (qNum === 1) {
      playStepVoice([
        cueObj('pr2_err_1', {
          onEnter: () => flashIds(['s6-st-1000a', 's6-st-25g']),
          subCues: [
            { atSec: 3.32, fn: () => flashSels(['#s6-st-200', '#s6-st-25g', '[data-blank="k"]']) }
          ]
        })
      ], { onReplay: () => playStep6Err(1) });
    } else if (qNum === 2) {
      playStepVoice([
        cueObj('pr2_err_2', {
          onEnter: () => flashSels(['[data-blank="k"]']),
          subCues: [
            { atSec: 4.20, fn: () => flashIds(['s6-st-14']) },
            { atSec: 5.06, fn: () => flashSels(['#s6-st-14', '[data-blank="k"]', '[data-blank="g"]']) }
          ]
        })
      ], { onReplay: () => playStep6Err(2) });
    } else {
      playStepVoice([
        cueObj('pr2_err_3', {
          onEnter: () => { scrollIntoViewWithFooterClearance('#s6-card-2'); flashIds(['s6-st-25mu']); },
          subCues: [
            { atSec: 2.43, fn: () => flashIds(['s6-st-950']) },
            { atSec: 3.81, fn: () => flashSels(['#s6-st-950', '#s6-st-25mu', '[data-blank="yuan"]']) }
          ]
        })
      ], { onReplay: () => playStep6Err(3) });
    }
  }

  // Step 7: 380 ÷ 45 云车与灯塔（AUTO 3-STAGE ANIMATION + UNIFIED NO-REPLAY RULE）
  function playStep7Sequence(includeLead) {
    local.s7ShowDiagram = true;
    local.s7Stage = 1;
    // Mark as fullExplained as soon as the full diagram sequence starts/finishes so a subsequent wrong->right fix NEVER replays!
    local.fullExplained[7] = true;
    render();
    scrollIntoViewWithFooterClearance('#s7-grp-wrap');

    const finish = () => {
      local.s7ShowDiagram = true;
      local.s7Stage = 3;
      local.explained[7] = true;
      local.fullExplained[7] = true;
      session.persist();
      render();
    };

    const cues = [];
    if (includeLead) {
      cues.push(cueObj('pr3_err_lead', {
        onEnter: () => {
          setStepSub('先看 380 支按每 45 支能分几组，再看剩下 20 支怎么处理。');
          flashIds(['s7-st-380']);
        },
        subCues: [
          { atSec: 3.44, fn: () => flashIds(['s7-st-45']) },
          { atSec: 6.69, fn: () => flashIds(['s7-blk-rem']) }
        ]
      }));
    }

    cues.push(cueObj('pr3_full', {
      onEnter: () => {
        local.s7Stage = 1;
        setStepSub('380 ÷ 45 ＝ 8（组）…… 20（支）。');
        render();
        flashIds(['s7-st-380', 's7-bar-380']);
      },
      subCues: [
        { atSec: 2.62, fn: () => flashIds(['s7-st-45', 's7-eq-45']) },
        { atSec: 4.80, fn: () => flashIds(['s7-eq-380']) },
        { atSec: 5.98, fn: () => flashIds(['s7-eq-45']) },
        { atSec: 7.28, fn: () => flashIds(['s7-eq-8', 's7-b-full']) },
        { atSec: 8.33, fn: () => flashIds(['s7-eq-20', 's7-blk-rem']) },
        { atSec: 10.52, fn: () => flashIds(['s7-b-full']) },
        { atSec: 12.16, fn: () => flashIds(['s7-blk-rem', 's7-b-rem']) },
        { atSec: 13.37, fn: () => {
          local.s7Stage = 2;
          setStepSub('全部运走（进一法）：剩余 20 支也要 1 辆云车，至少 9 辆。');
          render();
          scrollIntoViewWithFooterClearance('#s7-panel-ceil');
          flashIds(['s7-panel-ceil']);
        } },
        { atSec: 15.91, fn: () => flashIds(['s7-blk-rem', 's7-cart-extra']) },
        { atSec: 19.40, fn: () => flashIds(['s7-cart-extra']) },
        { atSec: 22.08, fn: () => flashSels(['#s7-ceil-9', '[data-blank="cars"]']) },
        { atSec: 23.15, fn: () => {
          local.s7Stage = 3;
          setStepSub('点亮灯塔（去尾法）：剩余 20 支不够 45 支，最多 8 座。');
          render();
          scrollIntoViewWithFooterClearance('#s7-panel-floor');
          flashIds(['s7-panel-floor']);
        } },
        { atSec: 26.15, fn: () => flashIds(['s7-st-45', 's7-floor-45']) },
        { atSec: 28.29, fn: () => flashIds(['s7-blk-rem', 's7-tower-dim']) },
        { atSec: 32.08, fn: () => flashSels(['#s7-floor-8', '[data-blank="towers"]']) }
      ]
    }));

    playStepVoice(cues, {
      onDone: finish,
      onReplay: () => playStep7Sequence(false),
      onSkip: finish
    });
  }

  // Step 8: ★★★ 数字钥匙
  function playStep8Ok() {
    local.s8Sub1Stage = 0;
    local.s8OpStage = 0;
    render();
    const finish = () => {
      local.s8Sub1Stage = 2;
      local.s8OpStage = 5;
      local.explained[8] = true;
      session.persist();
      render();
    };
    playStepVoice([
      cueObj('pr4_ok', {
        onEnter: () => { setStepSub('钥匙 1：除数是 25，商是 16。'); flashIds(['s8-k1-25']); },
        subCues: [
          { atSec: 3.47, fn: () => flashIds(['s8-k1-16']) },
          { atSec: 10.01, fn: () => flashIds(['s8-k1-25']) },
          { atSec: 11.04, fn: () => {
            local.s8Sub1Stage = 1;
            setStepSub('余数最大是 25 − 1 ＝ 24。');
            render();
            flashIds(['s8-sub1-24']);
          } },
          { atSec: 16.57, fn: () => {
            local.s8Sub1Stage = 2;
            setStepSub('16 × 25 + 24 ＝ 400 + 24 ＝ 424。');
            render();
            flashIds(['s8-sub2-16', 's8-sub2-25']);
          } },
          { atSec: 17.99, fn: () => flashIds(['s8-sub2-400']) },
          { atSec: 19.06, fn: () => flashIds(['s8-sub2-24']) },
          { atSec: 20.27, fn: () => flashSels(['#s8-sub2-424', '[data-blank="keyA"]']) },
          { atSec: 22.86, fn: () => {
            local.s8OpStage = 1;
            setStepSub('钥匙 2：720 和 45 都能被 9 整除。');
            render();
            scrollIntoViewWithFooterClearance('#s8-card-2');
            flashIds(['s8-k2-720', 's8-op-720']);
          } },
          { atSec: 23.83, fn: () => flashIds(['s8-k2-45', 's8-op-45']) },
          { atSec: 29.23, fn: () => {
            local.s8OpStage = 2;
            setStepSub('被除数和除数同时除以 9，商不变。');
            render();
            scrollIntoViewWithFooterClearance('#s8-card-2');
            flashIds(['s8-op-d1', 's8-op-d2']);
          } },
          { atSec: 30.92, fn: () => flashIds(['s8-op-720', 's8-op-d1']) },
          { atSec: 32.53, fn: () => { local.s8OpStage = 3; render(); flashIds(['s8-op-80']); } },
          { atSec: 33.27, fn: () => flashIds(['s8-op-45', 's8-op-d2']) },
          { atSec: 35.03, fn: () => { local.s8OpStage = 4; render(); flashIds(['s8-op-5']); } },
          { atSec: 37.73, fn: () => flashIds(['s8-op-80', 's8-op-5']) },
          { atSec: 39.34, fn: () => {
            local.s8OpStage = 5;
            setStepSub('80 ÷ 5 ＝ 16，两把钥匙都破译成功！');
            render();
            scrollIntoViewWithFooterClearance('#s8-card-2');
            flashSels(['#s8-op-16', '[data-blank="keyB"]']);
          } }
        ]
      })
    ], { onDone: finish, onReplay: playStep8Ok, onSkip: finish });
  }

  function playStep8Err(keyNum) {
    if (keyNum === 1) {
      playStepVoice([
        cueObj('pr4_err_1', {
          onEnter: () => flashIds(['s8-k1-25']),
          subCues: [
            { atSec: 3.64, fn: () => flashIds(['s8-k1-25']) },
            { atSec: 6.48, fn: () => flashSels(['#s8-k1-16', '#s8-k1-25', '[data-blank="keyA"]']) }
          ]
        })
      ], { onReplay: () => playStep8Err(1) });
    } else {
      playStepVoice([
        cueObj('pr4_err_2', {
          onEnter: () => { scrollIntoViewWithFooterClearance('#s8-card-2'); flashIds(['s8-k2-720', 's8-k2-45']); },
          subCues: [
            { atSec: 5.57, fn: () => flashSels(['#s8-k2-720', '#s8-k2-45', '[data-blank="keyB"]']) }
          ]
        })
      ], { onReplay: () => playStep8Err(2) });
    }
  }

  // ==================== SESSION & STEP TRANSITIONS ====================

  function openNotes() {
    audio.tap();
    keypad.close();
    openNotesDialog('📖 本课笔记 · 整理与复习', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">1. 口算与估算 · 商不变规律</div>
        <div class="num-font">• 被除数和除数同时乘或除以相同的非零数，商不变。</div>
        <div class="num-font">• 末尾有 0 时同时划去同样多的 0（如 800 ÷ 20 → 80 ÷ 2 ＝ 40）。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">2. 试商调商 · 竖式与验算</div>
        <div>• “四舍”初商易偏大要调小，“五入”初商易偏小要调大；始终用<strong>原除数</strong>检验。</div>
        <div>• 数位对齐，不够商 1 写 0 占位，余数 ＜ 除数；<strong>除数 × 商 + 余数 ＝ 被除数</strong>。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">3. 解决实际问题 · 进一法 vs 去尾法</div>
        <div>• 全部装完/运走用<strong>进一法</strong>（剩余也要再加 1 份）。</div>
        <div>• 只求装满/点亮用<strong>去尾法</strong>（不够一份直接舍去）。</div>
      </div>
    `);
  }

  function restartLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t01-l6');
    Object.assign(local, makeInitialLocal());
    lastEnteredStep = -1;
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function finishLesson() {
    local.phase = 'victory';
    clearLessonDraft('t01-l6');
    clearActiveLessonId();
    audio.playConfettiCelebration();
    onComplete?.({
      templeId: 't01',
      lessonId: 't01-l6',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: local.challengeSolved
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function isStepReady() {
    switch (local.step) {
      case 0: return S0_ORDER.every((k) => String(local.s0Vals[k] || '').trim() !== '');
      case 1: return ['vq', 'vr', 'c1', 'c2', 'c3'].every((k) => String(local.s1Vals[k] || '').trim() !== '');
      case 2: return S2_ITEMS.every((it) => String(local.s2Vals[it.id] || '').trim() !== '');
      case 3: return S3_ITEMS.every((it) => local.s3Picks[it.id] !== null);
      case 4: return local.s4Slots.every((v) => v !== null);
      case 5: return String(local.s5Vals.min || '').trim() !== '' && String(local.s5Vals.words || '').trim() !== '';
      case 6: return ['k', 'g', 'yuan'].every((k) => String(local.s6Vals[k] || '').trim() !== '');
      case 7: return String(local.s7Vals.cars || '').trim() !== '' && String(local.s7Vals.towers || '').trim() !== '';
      case 8: return String(local.s8Vals.keyA || '').trim() !== '' && String(local.s8Vals.keyB || '').trim() !== '';
      default: return false;
    }
  }

  function handleCheck() {
    keypad.close();
    local.activeBlankKey = null;
    local.dirtyKeys = {};
    const step = local.step;

    if (step === 0) {
      local.s0Checked = true;
      const ok = S0_ORDER.every((k) => String(local.s0Vals[k]).trim() === S0_ANS[k]);
      recordStep(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep0Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        let errKey = 'q1';
        if (local.s0Vals.q1 !== S0_ANS.q1) errKey = 'q1';
        else if (local.s0Vals.p1b !== S0_ANS.p1b || local.s0Vals.p1a !== S0_ANS.p1a) errKey = 'p1';
        else if (local.s0Vals.r1 !== S0_ANS.r1) errKey = 'r1';
        else if (local.s0Vals.q2 !== S0_ANS.q2) errKey = 'q2';
        else if (local.s0Vals.p2b !== S0_ANS.p2b || local.s0Vals.p2a !== S0_ANS.p2a) errKey = 'p2';
        else errKey = 'rem';
        render();
        playStep0Err(errKey);
      }
      return;
    }

    if (step === 1) {
      local.s1Checked = true;
      const vOk = local.s1Vals.vq === '31' && local.s1Vals.vr === '6';
      const rOk = local.s1Vals.c1 === '40' && local.s1Vals.c2 === '20' && local.s1Vals.c3 === '2';
      const ok = vOk && rOk;
      recordStep(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep1Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        render();
        playStep1Err(!vOk);
      }
      return;
    }

    if (step === 2) {
      local.s2Checked = true;
      const firstWrong = S2_ITEMS.find((it) => String(local.s2Vals[it.id]).trim() !== it.ans);
      const ok = !firstWrong;
      recordStep(2, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep2Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        playStep2Err(firstWrong.id);
      }
      return;
    }

    if (step === 3) {
      local.s3Checked = true;
      const wrongIdx = S3_ITEMS.findIndex((it) => local.s3Picks[it.id] !== it.ans);
      const ok = wrongIdx === -1;
      recordStep(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep3Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        render();
        playStep3Err(wrongIdx + 1);
      }
      return;
    }

    if (step === 4) {
      local.s4Checked = true;
      const wrongIdx = SUMMARY_ANS.findIndex((ans, idx) => local.s4Slots[idx] !== ans);
      const ok = wrongIdx === -1;
      recordStep(4, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep4Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        local.s4FocusSlot = wrongIdx;
        render();
        playStep4Err(wrongIdx);
      }
      return;
    }

    if (step === 5) {
      local.s5Checked = true;
      const q1Ok = String(local.s5Vals.min).trim() === '15';
      const q2Ok = String(local.s5Vals.words).trim() === '2250';
      const ok = q1Ok && q2Ok;
      recordStep(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep5Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        render();
        playStep5Err(q1Ok ? 2 : 1);
      }
      return;
    }

    if (step === 6) {
      local.s6Checked = true;
      const ok1 = String(local.s6Vals.k).trim() === '8';
      const ok2 = String(local.s6Vals.g).trim() === '112';
      const ok3 = String(local.s6Vals.yuan).trim() === '38';
      const ok = ok1 && ok2 && ok3;
      recordStep(6, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        playStep6Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        render();
        playStep6Err(!ok1 ? 1 : (!ok2 ? 2 : 3));
      }
      return;
    }

    if (step === 7) {
      local.s7Checked = true;
      const ok = String(local.s7Vals.cars).trim() === '9' && String(local.s7Vals.towers).trim() === '8';
      recordStep(7, ok);
      if (ok) {
        audio.correct();
        local.feedback = { ok: true };
        // UNIFIED NO-REPLAY RULE: already heard/skipped full diagram explanation -> green & unlock CTA immediately!
        if (local.fullExplained[7]) {
          local.s7ShowDiagram = true;
          local.s7Stage = 3;
          local.explained[7] = true;
          session.persist();
          render();
        } else {
          playStep7Sequence(false);
        }
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        playStep7Sequence(true);
      }
      return;
    }

    if (step === 8) {
      local.s8Checked = true;
      const ok1 = String(local.s8Vals.keyA).trim() === '424';
      const ok2 = String(local.s8Vals.keyB).trim() === '16';
      const ok = ok1 && ok2;
      recordStep(8, ok);
      if (ok) {
        audio.correct();
        local.challengeSolved = true;
        local.feedback = { ok: true };
        playStep8Ok();
      } else {
        audio.wrong();
        local.feedback = { ok: false };
        render();
        playStep8Err(!ok1 ? 1 : 2);
      }
    }
  }

  function handleNext() {
    cleanupActive();
    keypad.close();
    local.feedback = null;
    local.activeBlankKey = null;
    local.dirtyKeys = {};

    if (local.step < TOTAL_STEPS - 1) {
      local.step += 1;
      lastEnteredStep = -1;
      session.persist();
      render();
      try { window.scrollTo(0, 0); } catch {}
    } else {
      local.phase = 'outro';
      session.persist();
      render();
    }
  }

  // ==================== DS-06 INPUT CLASS HELPER ====================

  function blankCls(key, val, expected, checked, firstPulseKey) {
    const isDirty = Boolean(local.dirtyKeys[key]);
    const isActive = local.activeBlankKey === key;
    if (local.feedback?.ok) return 'is-correct';
    if (checked && !isDirty && val !== '') {
      if (String(val).trim() === String(expected)) return 'is-correct';
      if (isActive) return 'is-wrong is-active';
      if (!local.activeBlankKey && firstPulseKey === key) return 'is-wrong is-frac-pulse';
      return 'is-wrong';
    }
    if (isActive) return 'is-active';
    if (!local.activeBlankKey && firstPulseKey === key) return 'is-frac-pulse';
    return '';
  }

  function firstEmptyKey(keys, map, checked, ansMap) {
    const empty = keys.find((k) => String(map[k] || '').trim() === '');
    if (empty) return empty;
    if (checked) {
      const wrong = keys.find((k) => !local.dirtyKeys[k] && String(map[k] || '').trim() !== String(ansMap[k]));
      if (wrong) return wrong;
    }
    return null;
  }

  // ==================== SVG MINI ICONS FOR STEP 7 ====================

  function renderMiniCartSvg(isExtra) {
    const body = isExtra ? '#E5B477' : '#5996C9';
    const roof = isExtra ? '#C98936' : '#3C75A6';
    return `
      <svg width="24" height="18" viewBox="0 0 28 20" aria-hidden="true">
        <rect x="3" y="5" width="20" height="10" rx="3" fill="${body}"/>
        <path d="M7 5 L10 2 L20 2 L22 5 Z" fill="${roof}"/>
        <circle cx="8.5" cy="16.5" r="2.3" fill="#26374E"/>
        <circle cx="19.5" cy="16.5" r="2.3" fill="#26374E"/>
      </svg>
    `;
  }

  function renderMiniTowerSvg(isLit) {
    const body = isLit ? '#5996C9' : '#B7C0CC';
    const glow = isLit ? '#F1BD49' : '#D5DCE4';
    const roof = isLit ? '#27966D' : '#94A0AE';
    return `
      <svg width="20" height="22" viewBox="0 0 22 24" aria-hidden="true">
        <path d="M7 22 L9 10 L13 10 L15 22 Z" fill="${body}"/>
        <rect x="8.2" y="6" width="5.6" height="4" rx="1" fill="${glow}"/>
        <polygon points="11,2 6.5,6.2 15.5,6.2" fill="${roof}"/>
        ${isLit ? '<circle cx="11" cy="8" r="1.4" fill="#FFFDF4"/>' : ''}
      </svg>
    `;
  }

  // ==================== STEP BODY RENDERERS ====================

  function renderStep0() {
    const locked = Boolean(local.feedback?.ok);
    const pulseKey = firstEmptyKey(S0_ORDER, local.s0Vals, local.s0Checked, S0_ANS);
    const bCell = (key, order) => ({
      type: 'blank',
      key,
      val: local.s0Vals[key],
      stepOrder: order,
      disabled: locked,
      cls: blankCls(key, local.s0Vals[key], S0_ANS[key], local.s0Checked, pulseKey)
    });

    const vdivHtml = renderLongDivision({
      divisor: '24',
      divisorId: 's0-div24',
      divisorEstimate: '看成20',
      divisorEstimateId: 's0-est20',
      divisorEstimateVisible: true,
      divisorEstimateFaded: local.s0EstFaded,
      placeHeaders: ['百位', '十位', '个位'],
      quotient: [null, bCell('q1', 1), bCell('q2', 5)],
      dividend: [
        { ch: '7', id: 's0-d7' },
        { ch: '5', id: 's0-d5' },
        { ch: '0', id: 's0-d0', dropArrow: true }
      ],
      rows: [
        { type: 'digits', cells: [bCell('p1a', 3), bCell('p1b', 2), null] },
        { type: 'line' },
        { type: 'digits', cells: [null, bCell('r1', 4), { ch: '0', id: 's0-drop0', color: '#2463A6' }] },
        { type: 'digits', cells: [null, bCell('p2a', 7), bCell('p2b', 6)] },
        { type: 'line' },
        { type: 'digits', cells: [null, null, bCell('rem', 8)] }
      ]
    });

    return `
      <div class="duo-stem">
        宙斯要将 <span id="s0-st-750" class="u1v-tok num-font">750</span> 枚金橄榄按每盒 <span id="s0-st-24" class="u1v-tok num-font">24</span> 枚装盒，请按笔算顺序完成下面的除法竖式。
      </div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:4px;padding:10px 14px 12px;">
        ${renderVoiceBar(local.s0Checked || local.explained[0] || local.narrationActive)}
        <div style="display:flex;justify-content:center;padding:0;">
          ${vdivHtml}
        </div>
        ${locked ? `
          <div class="u1l6-calc-sub" style="margin-top:2px;padding:5px 10px;background:#EBF7F1;border-color:#B5DEC8;">
            <div class="u1l6-calc-line is-green">
              装满 <span id="s0-res-31" class="u1v-tok num-font">31</span> 盒，还剩 <span id="s0-res-6" class="u1v-tok num-font">6</span> 枚金橄榄
            </div>
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderStep1() {
    const locked = Boolean(local.feedback?.ok);
    const ans = { vq: '31', vr: '6', c1: '40', c2: '20', c3: '2' };
    const pulseKey = firstEmptyKey(['vq', 'vr', 'c1', 'c2', 'c3'], local.s1Vals, local.s1Checked, ans);
    const box = (key, w = 52) => `
      <button type="button" class="f2-int-box num-font ${blankCls(key, local.s1Vals[key], ans[key], local.s1Checked, pulseKey)}"
        data-blank="${key}" style="min-width:${w}px;height:38px;" ${locked ? 'disabled' : ''}>
        ${local.s1Vals[key] !== '' ? local.s1Vals[key] : '?'}
      </button>
    `;

    return `
      <div class="duo-stem">先用乘法验算上一题的结果，再观察除数不变时商的变化规律并填空。</div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:10px;">
        ${renderVoiceBar(local.s1Checked || local.explained[1] || local.narrationActive)}

        <div style="padding:11px 10px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:12.5px;font-weight:800;color:#6C5D49;margin-bottom:7px;">（1）乘法验算：750 ÷ 24 ＝ 31 …… 6</div>
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:17px;font-weight:900;color:#26374E;flex-wrap:wrap;">
            <span id="s1-v-24" class="u1v-tok">24</span>
            <span>×</span>
            ${box('vq', 50)}
            <span>+</span>
            ${box('vr', 44)}
            <span>＝</span>
            <span id="s1-v-750" class="u1v-tok">750</span>
          </div>
        </div>

        <div class="u1l6-chain-card">
          <div style="font-size:12.5px;font-weight:800;color:#6C5D49;margin-bottom:6px;">
            （2）已知 <span id="s1-ref-14" class="u1v-tok num-font">14</span> × <span id="s1-ref-4" class="u1v-tok num-font">4</span> ＝ <span id="s1-ref-56" class="u1v-tok num-font">56</span>，直接写出下面各题的商：
          </div>

          <div class="u1l6-chain-row num-font">
            <span id="s1-c1-560" class="u1v-tok">560</span>
            <span>÷</span>
            <span id="s1-c1-14" class="u1v-tok">14</span>
            <span>＝</span>
            ${box('c1', 54)}
          </div>

          <div class="u1l6-chain-links">
            <div id="s1-lk-1l" class="u1l6-chain-link-cell u1v-tok ${local.s1LinkStage >= 1 ? 'is-on' : ''}">
              <span class="u1l5-op-pill num-font">↓ ÷2</span>
            </div>
            <span></span>
            <span class="u1l6-chain-same">${local.s1LinkStage >= 1 ? '不变' : ''}</span>
            <span></span>
            <div id="s1-lk-1r" class="u1l6-chain-link-cell u1v-tok ${local.s1LinkStage >= 2 ? 'is-on' : ''}">
              <span class="u1l5-op-pill num-font">↓ ÷2</span>
            </div>
          </div>

          <div class="u1l6-chain-row num-font">
            <span id="s1-c2-280" class="u1v-tok">280</span>
            <span>÷</span>
            <span id="s1-c2-14" class="u1v-tok">14</span>
            <span>＝</span>
            ${box('c2', 54)}
          </div>

          <div class="u1l6-chain-links">
            <div id="s1-lk-2l" class="u1l6-chain-link-cell u1v-tok ${local.s1LinkStage >= 3 ? 'is-on' : ''}">
              <span class="u1l5-op-pill num-font">↓ ÷10</span>
            </div>
            <span></span>
            <span class="u1l6-chain-same">${local.s1LinkStage >= 3 ? '不变' : ''}</span>
            <span></span>
            <div id="s1-lk-2r" class="u1l6-chain-link-cell u1v-tok ${local.s1LinkStage >= 4 ? 'is-on' : ''}">
              <span class="u1l5-op-pill num-font">↓ ÷10</span>
            </div>
          </div>

          <div class="u1l6-chain-row num-font">
            <span id="s1-c3-28" class="u1v-tok">28</span>
            <span>÷</span>
            <span id="s1-c3-14" class="u1v-tok">14</span>
            <span>＝</span>
            ${box('c3', 54)}
          </div>
        </div>
      </section>
    `;
  }

  function renderStep2() {
    const locked = Boolean(local.feedback?.ok);
    const ansMap = Object.fromEntries(S2_ITEMS.map((it) => [it.id, it.ans]));
    const pulseKey = firstEmptyKey(S2_ITEMS.map((i) => i.id), local.s2Vals, local.s2Checked, ansMap);

    return `
      <div class="duo-stem">利用商不变的规律，快速口算下面 4 道题。</div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:10px;">
        ${renderVoiceBar(local.s2Checked || local.explained[2] || local.narrationActive)}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${S2_ITEMS.map((it) => {
            const slash = Boolean(local.s2Slash[it.id]);
            return `
              <div id="s2-card-${it.id}" style="padding:12px 8px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;display:flex;flex-direction:column;align-items:center;gap:8px;">
                <div id="s2-ex-${it.id}" class="u1v-tok num-font" style="font-size:17px;font-weight:900;color:#26374E;letter-spacing:0.2px;">
                  ${it.preA}<span class="u1l5-cut0 ${slash ? 'is-slashed' : ''}">${it.cutA}</span> ÷ ${it.preB}<span class="u1l5-cut0 ${slash ? 'is-slashed' : ''}">${it.cutB}</span> ＝
                </div>
                <button type="button" class="f2-int-box num-font ${blankCls(it.id, local.s2Vals[it.id], it.ans, local.s2Checked, pulseKey)}"
                  data-blank="${it.id}" style="min-width:68px;height:38px;" ${locked ? 'disabled' : ''}>
                  ${local.s2Vals[it.id] !== '' ? local.s2Vals[it.id] : '?'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderStep3() {
    const locked = Boolean(local.feedback?.ok);
    return `
      <div class="duo-stem">判断下面 3 句话的对错，选出正确答案。</div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:10px;">
        ${renderVoiceBar(local.s3Checked || local.explained[3] || local.narrationActive)}
        ${S3_ITEMS.map((it, idx) => {
          const picked = local.s3Picks[it.id];
          const isDirty = Boolean(local.dirtyKeys[it.id]);
          const btnState = (val) => {
            if (picked !== val) return '';
            if (locked) return 'is-correct';
            if (local.s3Checked && !isDirty) return picked === it.ans ? 'is-correct' : 'is-wrong';
            return 'is-selected';
          };
          const bodyHtml = it.isSlash
            ? `算 <span id="s3-j2-2400" class="u1v-tok num-font">240<span class="u1l5-cut0 ${local.s3SlashJ2 ? 'is-slashed' : ''}">0</span></span> ÷ <span id="s3-j2-60" class="u1v-tok num-font">6<span class="u1l5-cut0 ${local.s3SlashJ2 ? 'is-slashed' : ''}">0</span></span> 时把末尾的 0 全部划掉，得 <span class="num-font">24 ÷ 6 ＝ 4</span>。`
            : it.text;
          return `
            <div id="s3-card-${it.id}" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;display:flex;flex-direction:column;gap:8px;">
              <div style="font-size:14px;font-weight:800;color:#26374E;line-height:1.5;">
                （${idx + 1}）${bodyHtml}
              </div>
              ${it.isSlash && local.s3SlashJ2 ? `
                <div id="s3-j2-fix" class="u1v-tok num-font" style="font-size:12.5px;font-weight:900;color:#1B6D4E;background:#E8F6EE;border:1px solid #B5DEC8;border-radius:8px;padding:4px 9px;align-self:flex-start;">
                  各划 1 个 0 → 240 ÷ 6 ＝ 40
                </div>
              ` : ''}
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;">
                <button type="button" class="u1v-choice-btn ${btnState('yes')}" data-judge="${it.id}:yes" style="width:100%;min-height:38px;padding:6px 10px;" ${locked ? 'disabled' : ''}>对</button>
                <button type="button" class="u1v-choice-btn ${btnState('no')}" data-judge="${it.id}:no" style="width:100%;min-height:38px;padding:6px 10px;" ${locked ? 'disabled' : ''}>错</button>
              </div>
            </div>
          `;
        }).join('')}
      </section>
    `;
  }

  function renderStep4() {
    const locked = Boolean(local.feedback?.ok);
    const chipById = Object.fromEntries(SUMMARY_CHIPS.map((c) => [c.id, c.text]));
    const usedIds = new Set(local.s4Slots.filter(Boolean));

    const slotBtn = (idx) => {
      const val = local.s4Slots[idx];
      const isDirty = Boolean(local.dirtyKeys[`slot_${idx}`]);
      let cls = '';
      if (locked) cls = 'is-correct';
      else if (local.s4Checked && !isDirty && val) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (local.s4FocusSlot === idx) cls = 'is-frac-pulse is-active';
      return `
        <button type="button" id="s4-slot-${idx}" class="u1v-tok f2-int-box ${cls}" data-slot="${idx}"
          style="display:inline-flex;min-width:60px;height:32px;padding:0 10px;font-size:14px;white-space:nowrap;vertical-align:middle;margin:0 3px;" ${locked ? 'disabled' : ''}>
          ${val ? chipById[val] : '?'}
        </button>
      `;
    };

    return `
      <div class="duo-stem">把下面 3 条知识点补充完整：</div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:10px;">
        ${renderVoiceBar(local.s4Checked || local.explained[4] || local.narrationActive)}
        <div id="s4-row-0" style="padding:10px 11px;border-radius:12px;background:#FAF6EE;border:1.2px solid #E5DAC5;font-size:14px;font-weight:700;color:#26374E;line-height:1.95;">
          1. 计算三位数除以两位数，先判商的最高位，再用“四舍五入”法试商、原除数验商调商；每次除后余数必须比除数${slotBtn(0)}。
        </div>
        <div id="s4-row-1" style="padding:10px 11px;border-radius:12px;background:#FAF6EE;border:1.2px solid #E5DAC5;font-size:14px;font-weight:700;color:#26374E;line-height:1.95;">
          2. 除法是乘法的${slotBtn(1)}，可以用“商 × 除数 + 余数 ＝ 被除数”来${slotBtn(2)}除法。
        </div>
        <div id="s4-row-2" style="padding:10px 11px;border-radius:12px;background:#FAF6EE;border:1.2px solid #E5DAC5;font-size:14px;font-weight:700;color:#26374E;line-height:1.95;">
          3. 被除数和除数同时乘或除以相同的数（零除外），商${slotBtn(3)}。
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding-top:4px;">
          ${SUMMARY_CHIPS.map((c) => {
            const used = usedIds.has(c.id);
            return `
              <button type="button" class="u1v-choice-btn ${used ? 'is-used' : ''}" data-chip="${c.id}"
                style="min-height:36px;padding:6px 14px;width:auto;opacity:${used ? 0.42 : 1};" ${locked || used ? 'disabled' : ''}>
                ${c.text}
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderStep5() {
    const locked = Boolean(local.feedback?.ok);
    const ans = { min: '15', words: '2250' };
    const pulseKey = firstEmptyKey(['min', 'words'], local.s5Vals, local.s5Checked, ans);
    const box = (key, w = 66) => `
      <button type="button" class="f2-int-box num-font ${blankCls(key, local.s5Vals[key], ans[key], local.s5Checked, pulseKey)}"
        data-blank="${key}" style="min-width:${w}px;height:38px;margin:0 4px;" ${locked ? 'disabled' : ''}>
        ${local.s5Vals[key] !== '' ? local.s5Vals[key] : '?'}
      </button>
    `;

    return `
      <div class="duo-stem">
        宙斯准备了一份 <span id="s5-st-900" class="u1v-tok num-font">900</span> 字的演讲稿，他在大会上用 <span id="s5-st-4" class="u1v-tok num-font">4</span> 分钟讲完了这份演讲稿。
      </div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:11px;">
        ${renderVoiceBar(local.s5Checked || local.explained[5] || local.narrationActive)}

        <div id="s5-card-1" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:14px;font-weight:800;color:#26374E;line-height:1.6;">
            （1）信使抄写这份演讲稿，每分钟抄 <span id="s5-st-60" class="u1v-tok num-font">60</span> 字，抄完需要多少分钟？
          </div>
          <div style="display:flex;align-items:center;justify-content:center;margin-top:8px;font-size:14.5px;font-weight:800;color:#26374E;">
            需要 ${box('min', 60)} 分钟
          </div>
          ${local.s5SubStage >= 1 ? `
            <div class="u1l6-calc-sub num-font">
              <div class="u1l6-calc-line">
                <span id="s5-eq1-900" class="u1v-tok">900</span> ÷ <span id="s5-eq1-60" class="u1v-tok">60</span> ＝ <span id="s5-eq1-15" class="u1v-tok">15</span>（分钟）
              </div>
            </div>
          ` : ''}
        </div>

        <div id="s5-card-2" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:14px;font-weight:800;color:#26374E;line-height:1.6;">
            （2）照宙斯原演讲速度，如果要讲 <span id="s5-st-10" class="u1v-tok num-font">10</span> 分钟，需要准备多少字的演讲稿？
          </div>
          <div style="display:flex;align-items:center;justify-content:center;margin-top:8px;font-size:14.5px;font-weight:800;color:#26374E;">
            需要准备 ${box('words', 74)} 字
          </div>
          ${local.s5SubStage >= 2 ? `
            <div class="u1l6-calc-sub num-font">
              <div class="u1l6-calc-line">
                先算每分钟：<span id="s5-eq2-900" class="u1v-tok">900</span> ÷ <span id="s5-eq2-4" class="u1v-tok">4</span> ＝ <span id="s5-eq2-225" class="u1v-tok">225</span>（字）
              </div>
              ${local.s5SubStage >= 3 ? `
                <div class="u1l6-calc-line is-green">
                  再算 10 分钟：<span id="s5-eq3-225" class="u1v-tok">225</span> × <span id="s5-eq3-10" class="u1v-tok">10</span> ＝ <span id="s5-eq3-2250" class="u1v-tok">2250</span>（字）
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderStep6() {
    const locked = Boolean(local.feedback?.ok);
    const ans = { k: '8', g: '112', yuan: '38' };
    const pulseKey = firstEmptyKey(['k', 'g', 'yuan'], local.s6Vals, local.s6Checked, ans);
    const box = (key, w = 58) => `
      <button type="button" class="f2-int-box num-font ${blankCls(key, local.s6Vals[key], ans[key], local.s6Checked, pulseKey)}"
        data-blank="${key}" style="min-width:${w}px;height:36px;margin:0 4px;" ${locked ? 'disabled' : ''}>
        ${local.s6Vals[key] !== '' ? local.s6Vals[key] : '?'}
      </button>
    `;

    return `
      <div class="duo-stem">
        普通杂交水稻种子每 <span id="s6-st-1000a" class="u1v-tok num-font">1000</span> 粒约重 <span id="s6-st-25g" class="u1v-tok num-font">25</span> 克，科学家培育的“小粒种”每 <span id="s6-st-1000b" class="u1v-tok num-font">1000</span> 粒约重 <span id="s6-st-14" class="u1v-tok num-font">14</span> 克。
      </div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:11px;">
        ${renderVoiceBar(local.s6Checked || local.explained[6] || local.narrationActive)}

        <div id="s6-card-1" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:13.8px;font-weight:800;color:#26374E;line-height:1.6;">
            （1）<span id="s6-st-200" class="u1v-tok num-font">200</span> 克普通种子约有多少千粒？相同千粒数的“小粒种”约重多少克？
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:14px;font-weight:800;color:#26374E;">
            <span>约有 ${box('k', 48)} 千粒，</span>
            <span>“小粒种”重 ${box('g', 58)} 克</span>
          </div>
          ${local.s6SubStage >= 1 ? `
            <div class="u1l6-calc-sub num-font">
              <div class="u1l6-calc-line">
                <span id="s6-eq1-200" class="u1v-tok">200</span> ÷ <span id="s6-eq1-25" class="u1v-tok">25</span> ＝ <span id="s6-eq1-8" class="u1v-tok">8</span>（千粒）
              </div>
              ${local.s6SubStage >= 2 ? `
                <div class="u1l6-calc-line is-green">
                  <span id="s6-eq2-14" class="u1v-tok">14</span> × <span id="s6-eq2-8" class="u1v-tok">8</span> ＝ <span id="s6-eq2-112" class="u1v-tok">112</span>（克）
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        <div id="s6-card-2" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:13.8px;font-weight:800;color:#26374E;line-height:1.6;">
            （2）王伯伯种 <span id="s6-st-25mu" class="u1v-tok num-font">25</span> 亩地用“小粒种”共节省 <span id="s6-st-950" class="u1v-tok num-font">950</span> 元，平均每亩节省多少元？
          </div>
          <div style="display:flex;align-items:center;justify-content:center;margin-top:8px;font-size:14px;font-weight:800;color:#26374E;">
            平均每亩节省 ${box('yuan', 60)} 元
          </div>
          ${local.s6SubStage >= 3 ? `
            <div class="u1l6-calc-sub num-font">
              <div class="u1l6-calc-line is-green">
                <span id="s6-eq3-950" class="u1v-tok">950</span> ÷ <span id="s6-eq3-25" class="u1v-tok">25</span> ＝ <span id="s6-eq3-38" class="u1v-tok">38</span>（元）
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderStep7() {
    const locked = Boolean(local.feedback?.ok);
    const ans = { cars: '9', towers: '8' };
    const pulseKey = firstEmptyKey(['cars', 'towers'], local.s7Vals, local.s7Checked, ans);
    const box = (key) => `
      <button type="button" class="f2-int-box num-font ${blankCls(key, local.s7Vals[key], ans[key], local.s7Checked, pulseKey)}"
        data-blank="${key}" style="min-width:54px;height:36px;margin:0 4px;" ${locked ? 'disabled' : ''}>
        ${local.s7Vals[key] !== '' ? local.s7Vals[key] : '?'}
      </button>
    `;

    return `
      <div class="duo-stem">
        雷霆宝库准备了 <span id="s7-st-380" class="u1v-tok num-font">380</span> 支小闪电，每辆云车最多运 <span id="s7-st-45" class="u1v-tok num-font">45</span> 支，每座灯塔也需装满 <span class="num-font">45</span> 支才能点亮。
      </div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:9px;">
        ${renderVoiceBar(local.s7Checked || local.explained[7] || local.narrationActive)}

        <div style="padding:10px 11px;border-radius:12px;background:#FAF6EE;border:1.3px solid #E5DAC5;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span style="font-size:13.8px;font-weight:800;color:#26374E;">（1）全部一次运走，至少派云车</span>
          <span style="display:inline-flex;align-items:center;font-size:14px;font-weight:800;color:#26374E;">${box('cars')} 辆</span>
        </div>

        <div style="padding:10px 11px;border-radius:12px;background:#FAF6EE;border:1.3px solid #E5DAC5;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span style="font-size:13.8px;font-weight:800;color:#26374E;">（2）用来点亮灯塔，最多点亮</span>
          <span style="display:inline-flex;align-items:center;font-size:14px;font-weight:800;color:#26374E;">${box('towers')} 座</span>
        </div>

        ${local.s7ShowDiagram ? `
          <div id="s7-grp-wrap" class="u1l6-grp-wrap">
            <div class="u1l6-grp-eq num-font">
              <span id="s7-eq-380" class="u1v-tok">380</span> ÷ <span id="s7-eq-45" class="u1v-tok">45</span> ＝ <span id="s7-eq-8" class="u1v-tok" style="color:#1B6D4E;">8</span>（组）…… <span id="s7-eq-20" class="u1v-tok" style="color:#9C5A10;">20</span>（支）
            </div>
            <div id="s7-bar-380" class="u1l6-grp-total u1v-tok num-font">一共 380 支小闪电</div>
            <div class="u1l6-grp-bars num-font">
              ${Array.from({ length: 8 }, (_, i) => `<div class="u1l6-grp-blk">45</div>`).join('')}
              <div id="s7-blk-rem" class="u1l6-grp-blk is-rem u1v-tok">20</div>
            </div>
            <div class="u1l6-grp-brackets num-font">
              <div id="s7-b-full" class="u1l6-grp-b-full u1v-tok">8 组，共 360 支</div>
              <div id="s7-b-rem" class="u1l6-grp-b-rem u1v-tok">剩 20</div>
            </div>

            ${local.s7Stage >= 2 ? `
              <div id="s7-panel-ceil" class="u1l6-cmp-panel is-ceil">
                <div class="u1l6-cmp-head">
                  <span>运走全部闪电 · 进一法</span>
                  <span id="s7-ceil-9" class="u1v-tok num-font" style="color:#1F5B8E;">8 + 1 ＝ 9（辆）</span>
                </div>
                <div class="u1l6-cmp-icons num-font">
                  ${Array.from({ length: 8 }, () => `
                    <div class="u1l6-ico-cell">
                      ${renderMiniCartSvg(false)}
                      <span class="u1l6-ico-lbl">45</span>
                    </div>
                  `).join('')}
                  <div id="s7-cart-extra" class="u1l6-ico-cell is-extra">
                    ${renderMiniCartSvg(true)}
                    <span class="u1l6-ico-lbl" style="color:#9C5A10;">20</span>
                  </div>
                </div>
                <div class="u1l6-cmp-cap">剩余 20 支虽然装不满 1 辆，也必须再派 1 辆云车</div>
              </div>
            ` : ''}

            ${local.s7Stage >= 3 ? `
              <div id="s7-panel-floor" class="u1l6-cmp-panel is-floor">
                <div class="u1l6-cmp-head">
                  <span>点亮雷霆灯塔 · 去尾法</span>
                  <span id="s7-floor-8" class="u1v-tok num-font" style="color:#1B6D4E;">最多 8 座</span>
                </div>
                <div class="u1l6-cmp-icons num-font">
                  ${Array.from({ length: 8 }, () => `
                    <div class="u1l6-ico-cell is-lit">
                      ${renderMiniTowerSvg(true)}
                      <span class="u1l6-ico-lbl" style="color:#1B6D4E;">45</span>
                    </div>
                  `).join('')}
                  <div id="s7-tower-dim" class="u1l6-ico-cell is-dim">
                    ${renderMiniTowerSvg(false)}
                    <span class="u1l6-ico-lbl" style="color:#7A8699;">不够</span>
                  </div>
                </div>
                <div class="u1l6-cmp-cap">每座必须凑够 <span id="s7-floor-45" class="u1v-tok num-font">45</span> 支，剩余 20 支无法点亮第 9 座</div>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderStep8() {
    const locked = Boolean(local.feedback?.ok);
    const ans = { keyA: '424', keyB: '16' };
    const pulseKey = firstEmptyKey(['keyA', 'keyB'], local.s8Vals, local.s8Checked, ans);
    const box = (key, w = 68) => `
      <button type="button" class="f2-int-box num-font ${blankCls(key, local.s8Vals[key], ans[key], local.s8Checked, pulseKey)}"
        data-blank="${key}" style="min-width:${w}px;height:38px;margin:0 4px;" ${locked ? 'disabled' : ''}>
        ${local.s8Vals[key] !== '' ? local.s8Vals[key] : '?'}
      </button>
    `;

    return `
      <div class="duo-stem">破译下面两把数字钥匙，点亮整座雷霆圣殿！</div>
      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:11px;">
        ${renderVoiceBar(local.s8Checked || local.explained[8] || local.narrationActive)}

        <div id="s8-card-1" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:13.8px;font-weight:800;color:#26374E;line-height:1.6;">
            钥匙 1：已知 <span class="num-font">A ÷ <span id="s8-k1-25" class="u1v-tok">25</span> ＝ <span id="s8-k1-16" class="u1v-tok">16</span> …… B</span>，被除数 A 最大是多少？
          </div>
          <div style="display:flex;align-items:center;justify-content:center;margin-top:8px;font-size:14.5px;font-weight:800;color:#26374E;">
            A 最大 ＝ ${box('keyA', 72)}
          </div>
          ${local.s8Sub1Stage >= 1 ? `
            <div class="u1l6-calc-sub num-font">
              <div class="u1l6-calc-line">
                最大余数：25 − 1 ＝ <span id="s8-sub1-24" class="u1v-tok">24</span>
              </div>
              ${local.s8Sub1Stage >= 2 ? `
                <div class="u1l6-calc-line is-green">
                  <span id="s8-sub2-16" class="u1v-tok">16</span> × <span id="s8-sub2-25" class="u1v-tok">25</span> + <span id="s8-sub2-24" class="u1v-tok">24</span> ＝ <span id="s8-sub2-400" class="u1v-tok">400</span> + 24 ＝ <span id="s8-sub2-424" class="u1v-tok">424</span>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        <div id="s8-card-2" style="padding:11px 11px;border-radius:13px;background:#FAF6EE;border:1.3px solid #E5DAC5;">
          <div style="font-size:13.8px;font-weight:800;color:#26374E;line-height:1.6;">
            钥匙 2：利用商不变的规律，把下面算式变简单再口算：
          </div>
          <div class="num-font" style="display:flex;align-items:center;justify-content:center;gap:6px;margin-top:8px;font-size:17px;font-weight:900;color:#26374E;">
            <span id="s8-k2-720" class="u1v-tok">720</span>
            <span>÷</span>
            <span id="s8-k2-45" class="u1v-tok">45</span>
            <span>＝</span>
            ${box('keyB', 64)}
          </div>

          ${local.s8OpStage >= 1 ? `
            <div class="u1l5-op-anim num-font">
              <div class="u1l5-op-role">被除数</div><div></div><div class="u1l5-op-role">除数</div><div></div><div class="u1l5-op-role">商</div>

              <div id="s8-op-720" class="u1l5-op-num is-blue u1v-tok">720</div>
              <div class="u1l5-op-sym">÷</div>
              <div id="s8-op-45" class="u1l5-op-num is-blue u1v-tok">45</div>
              <div class="u1l5-op-sym">＝</div>
              <div class="u1l5-op-num is-q">?</div>

              <div id="s8-op-d1" class="u1l5-op-link u1v-tok ${local.s8OpStage >= 2 ? 'is-on' : ''}">
                <div class="u1l5-op-dash"></div>
                <div class="u1l5-op-pill">÷ 9</div>
                <div class="u1l5-op-arrow">↓</div>
              </div>
              <div></div>
              <div id="s8-op-d2" class="u1l5-op-link u1v-tok ${local.s8OpStage >= 2 ? 'is-on' : ''}">
                <div class="u1l5-op-dash"></div>
                <div class="u1l5-op-pill">÷ 9</div>
                <div class="u1l5-op-arrow">↓</div>
              </div>
              <div></div>
              <div class="u1l5-op-link ${local.s8OpStage >= 2 ? 'is-on' : ''}">
                <div class="u1l5-op-dash is-green"></div>
              </div>

              <div id="s8-op-80" class="u1l5-op-num is-blue u1l5-op-bot u1v-tok ${local.s8OpStage >= 3 ? 'is-on' : ''}">80</div>
              <div class="u1l5-op-sym u1l5-op-bot ${local.s8OpStage >= 3 ? 'is-on' : ''}">÷</div>
              <div id="s8-op-5" class="u1l5-op-num is-blue u1l5-op-bot u1v-tok ${local.s8OpStage >= 4 ? 'is-on' : ''}">5</div>
              <div class="u1l5-op-sym u1l5-op-bot ${local.s8OpStage >= 4 ? 'is-on' : ''}">＝</div>
              <div id="s8-op-16" class="u1l5-op-num is-green u1l5-op-bot u1v-tok ${local.s8OpStage >= 5 ? 'is-on' : ''}">16</div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderCurrentBody() {
    switch (local.step) {
      case 0: return renderStep0();
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      case 6: return renderStep6();
      case 7: return renderStep7();
      case 8: return renderStep8();
      default: return '';
    }
  }

  // ==================== KEYPAD & INTERACTION BINDING ====================

  function setBlankVal(key, val) {
    if (local.step === 0) local.s0Vals[key] = val;
    else if (local.step === 1) local.s1Vals[key] = val;
    else if (local.step === 2) local.s2Vals[key] = val;
    else if (local.step === 5) local.s5Vals[key] = val;
    else if (local.step === 6) local.s6Vals[key] = val;
    else if (local.step === 7) local.s7Vals[key] = val;
    else if (local.step === 8) local.s8Vals[key] = val;
    local.dirtyKeys[key] = true;
    local.feedback = null;
  }

  function getBlankVal(key) {
    if (local.step === 0) return local.s0Vals[key] || '';
    if (local.step === 1) return local.s1Vals[key] || '';
    if (local.step === 2) return local.s2Vals[key] || '';
    if (local.step === 5) return local.s5Vals[key] || '';
    if (local.step === 6) return local.s6Vals[key] || '';
    if (local.step === 7) return local.s7Vals[key] || '';
    if (local.step === 8) return local.s8Vals[key] || '';
    return '';
  }

  function syncFooterCta() {
    const ctaBtn = container.querySelector('#btn-u1v-cta');
    if (!ctaBtn) return;
    const locked = Boolean(local.feedback?.ok);
    const ready = isStepReady();
    if (locked) {
      ctaBtn.disabled = false;
      ctaBtn.className = 'duo-cta-btn is-ok';
      ctaBtn.textContent = local.step === TOTAL_STEPS - 1 ? '查看单元总结' : '继续';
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

  function bindStepInteractions() {
    // Voice pill + Skip button
    container.querySelector('#btn-u1v-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
      } else if (replayHandler) {
        replayHandler();
      }
    });

    container.querySelector('#btn-u1v-skip')?.addEventListener('click', () => {
      audio.tap();
      narrationSync.stop();
      clearVoiceHl();
      local.narrationActive = false;
      local.narrationMode = 'ended';
      local.narrationSubtitle = '';
      if (skipHandler) skipHandler();
      else syncVoicePillDom();
    });

    // Blank inputs -> classical floating keypad
    const isSingleDigitStep = local.step === 0;
    container.querySelectorAll('[data-blank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || local.feedback?.ok) return;
        audio.tap();
        const key = btn.dataset.blank;
        local.activeBlankKey = key;
        container.querySelectorAll('[data-blank]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          if (b === btn) b.classList.remove('is-frac-pulse');
        });
        keypad.open({
          value: getBlankVal(key),
          maxLen: isSingleDigitStep ? 1 : 5,
          autoAdvance: isSingleDigitStep,
          anchorEl: btn,
          onChange: (val) => {
            setBlankVal(key, val);
            btn.textContent = val !== '' ? val : '?';
            btn.classList.remove('is-wrong', 'is-correct', 'is-frac-pulse');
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

    // Step 3: True/False judge buttons
    container.querySelectorAll('[data-judge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || local.feedback?.ok) return;
        audio.tap();
        const [id, val] = btn.dataset.judge.split(':');
        local.s3Picks[id] = val;
        local.dirtyKeys[id] = true;
        local.feedback = null;
        render();
      });
    });

    // Step 4: Slot selection & chip insertion
    container.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || local.feedback?.ok) return;
        audio.tap();
        const idx = Number(btn.dataset.slot);
        if (local.s4Slots[idx] !== null) {
          local.s4Slots[idx] = null;
          local.dirtyKeys[`slot_${idx}`] = true;
        }
        local.s4FocusSlot = idx;
        local.feedback = null;
        render();
      });
    });

    container.querySelectorAll('[data-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || local.feedback?.ok) return;
        audio.tap();
        const cid = btn.dataset.chip;
        let target = local.s4FocusSlot;
        if (target < 0 || target >= 4 || local.s4Slots[target] !== null) {
          target = local.s4Slots.findIndex((s) => s === null);
        }
        if (target === -1) return;
        local.s4Slots[target] = cid;
        local.dirtyKeys[`slot_${target}`] = true;
        const nextEmpty = local.s4Slots.findIndex((s) => s === null);
        local.s4FocusSlot = nextEmpty === -1 ? -1 : nextEmpty;
        local.feedback = null;
        render();
      });
    });

    // Footer primary CTA
    container.querySelector('#btn-u1v-cta')?.addEventListener('click', () => {
      audio.tap();
      if (local.feedback?.ok) handleNext();
      else if (isStepReady()) handleCheck();
    });
  }

  // ==================== MAIN RENDER ====================

  function render() {
    if (local.phase === 'outro') {
      cleanupActive();
      keypad.close();
      outroCtrl = mountDivision6Outro(container, {
        god: 'zeus',
        unitLabel: '第一单元 · 第 6 课',
        lessonTitle: '整理与复习',
        sceneTitle: '第一单元 · 知识总结',
        finishLabel: '完成本课',
        soundEnabled: state.soundEnabled,
        alreadyCompletedOnce: local.outroCompletedOnce,
        fullCue: cueObj('outro_full'),
        onCompletedOnce: () => {
          local.outroCompletedOnce = true;
          session.persist();
        },
        onBack: () => {
          local.phase = 'lesson';
          local.step = TOTAL_STEPS - 1;
          render();
        },
        onRestart: restartLesson,
        onFinish: () => {
          finishLesson();
        }
      });
      return;
    }

    if (local.phase === 'victory') {
      cleanupActive();
      keypad.close();
      const earnedEnergy = local.challengeSolved ? 30 : 20;
      renderVictoryScreen(container, {
        badgeKey: 'shield',
        kickerText: '第一单元通关 · 《整理与复习》神盾已点亮',
        studentName: state.studentName,
        subText: '学例题 · 理知识 · 做练习 9 关全通',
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
      return;
    }

    const s = local.step;
    const isNewStep = s !== lastEnteredStep;
    if (isNewStep) {
      cleanupActive();
      keypad.close();
      local.activeBlankKey = null;
      local.dirtyKeys = {};
      replayHandler = null;
      skipHandler = null;
      lastEnteredStep = s;
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch {}
    }

    const locked = Boolean(local.feedback?.ok);
    const ready = isStepReady();

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第一单元 · 整数除法(二)',
      lessonSub: '第 6 课 · 整理与复习',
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

    mainEl.innerHTML = renderCurrentBody();
    const ctaText = locked ? (s === TOTAL_STEPS - 1 ? '查看单元总结' : '继续') : '检查';
    const ctaState = locked ? 'is-ok' : (ready ? 'is-ready' : 'is-disabled');
    footerEl.className = `duo-footer ${locked ? 'is-correct' : ''}`;
    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        <div id="u1v-fallback-bar" class="u1v-footer-fb" style="display:none;" aria-live="polite">
          <div class="f2-fb-text"></div>
        </div>
        <button id="btn-u1v-cta" class="duo-cta-btn ${ctaState}" type="button" ${(!locked && !ready) ? 'disabled' : ''}>${ctaText}</button>
      </div>
    `;

    bindStepInteractions();
    syncVoicePillDom();
    session.persist();
  }

  const session = createLessonSession({
    lessonId: 't01-l6',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    optionalSteps: [TOTAL_STEPS - 1],
    local,
    stepLabels: [
      '学例题 1 · 750÷24 竖式',
      '学例题 2 · 乘法验算与除数不变',
      '学例题 3 · 划 0 快速口算',
      '学例题 4 · 易错判断辨析',
      '理知识 · 单元核心要点',
      '做练习 1 · 演讲稿 900 字',
      '做练习 2 · 水稻种子数据应用',
      '做练习 3 · 进一法 vs 去尾法',
      '做练习 4 · 破译数字钥匙'
    ],
    onRender: render,
    onVictory: () => {
      local.phase = 'outro';
      session.persist();
      render();
    },
    onLeave: () => {
      cleanupActive();
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    Object.assign(local, makeInitialLocal());
    session.persist();
  }
  if (typeof directLessonStep === 'number' && directLessonStep >= 0 && directLessonStep < TOTAL_STEPS) {
    local.phase = 'lesson';
    local.step = directLessonStep;
    local.feedback = null;
    session.persist();
  }

  render();

  return {
    destroy() {
      cleanupActive();
      keypad.close();
    }
  };
}
