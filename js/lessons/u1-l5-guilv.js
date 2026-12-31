// 第一单元《整数除法（二）》· 第 5 课《找规律》（商不变的规律 · 雷霆圣殿 · 宙斯守护，t01-l5）
// 严格遵循《奥林匹斯数学冒险 · 样式规范 V1.5》：
// - 全课答题输入框统一 DS-06 `.f2-int-box` 5 态（同屏仅 1 框柔和呼吸 `.is-frac-pulse`，局部错只标错项、保留绿项）
// - 全课统一 DS-07 右对齐语音胶囊（`正在解说 + 跳过` / `↺ 重听` / `↺ 重看`）+ 吸底极简离线字幕 `.u1v-footer-fb`
// - 遵循「统一解说触发规则」：已完整听过/跳过纠错动画的题目（如铁丝长度），改对后直接变绿激活继续，不重复播放
// - 保留已有优秀交互，升级：
//   Step 0–1：同时乘 / 同时除以（零除外）规律探索 + 同步高亮解说
//   Step 2：计数器计数单位三切换同步语音 + 末尾划 0 原位斜线简算（4800÷400, 2400÷60）
//   Step 3：深蓝基准式顶栏 `480 ÷ 40 = 12` + 3 题变形推导同步高亮
//   Step 4：理知识 4 词块填空（精准按首错槽位定向纠错）
//   Step 5：4 题划 0 快速口算（原位斜线，2000÷40 只划 1 个 0，按首错题定向纠错）
//   Step 6：商不变规律 2 题辨析选一选（V1.5 颜色态，无 ✓/× 图标，按错题定向纠错）
//   Step 7：铁丝长度应用题 —— 单条演进横向线段图 4 阶段平滑动画（V1.5 钢蓝 #5996C9 + 暖棕 2500克 + 翡翠绿虚线 50米）
//   Step 8：★★★ 简便计算 `810 ÷ 45` —— 无提前提示按钮，4 步精准逐空定向纠错高亮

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
import { mountDivision5Outro } from '../lesson-outro.js?v=282';
import { T01_L5_AUDIO } from '../t01-l5-audio-manifest.js?v=290';

const TOTAL_STEPS = 9;
const SCHEMA_VER = 4;

const HL_MUL = '<span class="kp-text-gold">同时乘</span>';
const HL_DIV = '<span class="kp-text-gold">同时除以</span>';
const HL_UNIT = '<span class="kp-text-gold">计数单位</span>';
const HL_RULE = '<span class="kp-text-gold">商不变的规律</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：被除数和除数${HL_MUL}相同的数`,
  `★ 知识点 1：被除数和除数${HL_DIV}相同的数`,
  `★ 知识点 2：用${HL_UNIT}理解商不变与划 0 简算`,
  `★ 知识点 2：巧用${HL_RULE}推算变形算式`,
  `★ 理知识：总结${HL_RULE}`,
  `★ 做练习 1/4：巧用规律快速口算 ★☆☆`,
  `★ 做练习 2/4：商不变规律辨析选一选 ★★☆`,
  `★ 做练习 3/4：综合应用 · 一捆铁丝有多长 ★★☆`,
  `★ 做练习 4/4：思维挑战 · 简便计算 ★★★`
];

const SUMMARY_CHIPS = [
  { id: 'unchanged', text: '不变' },
  { id: 'sameCnt', text: '同样多' },
  { id: 'sameNum', text: '相同的数' },
  { id: 'noZero', text: '零除外' }
];
const SUMMARY_ANS = ['sameNum', 'noZero', 'unchanged', 'sameCnt'];

const PV_MODES = [
  { id: 'ones', expr: '8 ÷ 2', colIdx: 2, cue: 'ex3_pv_ones', desc: '8 个一，每份 2 个一 → 分成 4 份，商是 4' },
  { id: 'tens', expr: '80 ÷ 20', colIdx: 1, cue: 'ex3_pv_tens', desc: '8 个十，每份 2 个十 → 仍然分成 4 份，商是 4' },
  { id: 'hundreds', expr: '800 ÷ 200', colIdx: 0, cue: 'ex3_pv_hundreds', desc: '8 个百，每份 2 个百 → 还是分成 4 份，商是 4' }
];

const QUICK_ITEMS = [
  { id: 'q1', preA: '27', cutA: '00', preB: '9', cutB: '00', ans: '3', simp: '27 ÷ 9 ＝ 3' },
  { id: 'q2', preA: '55', cutA: '00', preB: '5', cutB: '00', ans: '11', simp: '55 ÷ 5 ＝ 11' },
  { id: 'q3', preA: '200', cutA: '0', preB: '4', cutB: '0', ans: '50', simp: '200 ÷ 4 ＝ 50' },
  { id: 'q4', preA: '92', cutA: '00', preB: '4', cutB: '00', ans: '23', simp: '92 ÷ 4 ＝ 23' }
];

// Concise single-line subtitles for offline / silent fallback (NEVER dump full speech wall!)
const SHORT_CAP = {
  ex1_ok: '12 × 10 ＝ 120，3 × 10 ＝ 30，商依然是 4。',
  ex1_err: '想一想 120 乘几得 2400，30 乘几得 600，再看商变不变。',
  ex2_ok: '我们来做数学实验：64 除以 2 变成 32，32 除以 2 变成 16。',
  ex2_err: '核对红框：32 ÷ 2 ＝ 16，32 ÷ 4 ＝ 8；同时乘 0 或除以 0 商不能不变。',
  ex3_abacus_auto: '8 个一，每 2 个一分成一份，可以分成 4 份。',
  ex3_pv_ones: '8 个一，每 2 个一分成一份，可以分成 4 份。',
  ex3_pv_tens: '8 个十，每 2 个十分成一份，还是可以分成 4 份。',
  ex3_pv_hundreds: '8 个百，每 2 个百分成一份，依然可以分成 4 份。',
  ex3_pv_sum: '计数单位变了，但每份和总数的关系没变，所以商都是 4。',
  ex3_ok: '4800 ÷ 400 各划 2 个 0 得 48 ÷ 4 ＝ 12。',
  ex3_err: '被除数和除数末尾必须同时划去同样多的 0。',
  ex4_ok: '48 ÷ 4 是把 480 和 40 同时除以 10，商仍是 12。',
  ex4_err: '对照 480 ÷ 40 ＝ 12，两边必须同时乘或除以相同的数。',
  kn_ok: '被除数和除数同时乘或除以相同的数（零除外），商不变。',
  kn_err_0: '第 1 空：要同时乘或除以怎样的数，商才不变？',
  kn_err_1: '第 2 空：因为 0 不能作除数，所以必须强调哪三个字？',
  kn_err_2: '第 3 空：两边做相同的乘除变化后，商怎么样？',
  kn_err_3: '第 4 空：末尾都有 0 时，两边要同时划去多少个 0？',
  pr1_ok: '2700 ÷ 900 各划 2 个 0，变成 27 ÷ 9 ＝ 3。',
  pr1_err_q1: '2700 ÷ 900 两边都有两个 0，同时划去变成 27 ÷ 9。',
  pr1_err_q2: '5500 ÷ 500 两边都有两个 0，同时划去变成 55 ÷ 5。',
  pr1_err_q3: '注意：40 只有 1 个 0，两边只能各划 1 个 0，变成 200 ÷ 4。',
  pr1_err_q4: '9200 ÷ 400 同时划去 2 个 0，变成 92 ÷ 4。',
  pr2_ok: 'a 和 b 同时除以 3，商不变，依然是 9。',
  pr2_err_1: '被除数和除数同时除以 3，商不会跟着除以 3，依然不变。',
  pr2_err_2: '600 乘 3 变成 1800，要使商不变，除数 15 也要乘 3。',
  pr3_err_lead: '不着急，用线段图比一比 2500 克是 250 克的几倍。',
  pr3_wire_full: '5 米长的铁丝重 250 克。',
  pr4_ok: '810 和 45 都是 9 的倍数，可以同时除以 9。',
  pr4_err_d: '被除数 810 除以 9，要使商不变，除数 45 也要同时除以几？',
  pr4_err_a: '再仔细算一算：810 ÷ 9 等于多少？',
  pr4_err_b: '再仔细算一算：45 ÷ 9 等于多少？',
  pr4_err_ans: '前面都算对了，最后算一算 90 ÷ 5 等于多少？',
  outro_full: '被除数和除数同时乘或除以相同的数（零除外），商不变。'
};

function cueObj(id, extra = {}) {
  const meta = T01_L5_AUDIO[id] || {};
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

    // Step 0: 同时乘 (12÷3 → 120÷30 → 2400÷600)
    s0Vals: { m1: '', m2: '' },
    s0Rule: null, // 'same' | 'bigger'
    s0Checked: false,

    // Step 1: 同时除以 (64÷32 → 32÷16 → 8÷4) + 同时乘0/除以0辨析
    s1Vals: { d1: '', d2: '', d3: '' },
    s1Zero: null, // 'yes' | 'no'
    s1Checked: false,
    s1AnimStage: 0, // 0=pre-check all visible, 1..8=progressive experiment reveal, 9=settled + zero demo

    // Step 2: 计数器自动两阶段演示 + 划 0 简算 (4800÷400, 2400÷60)
    s2Mode: 'ones',
    s2AbacusDone: false,
    s2AbacusExpanded: true,
    s2Phase2Open: false,
    s2Vals: { a: '', b: '' },
    s2Checked: false,
    s2SlashA: false,
    s2SlashB: false,

    // Step 3: 已知 480 ÷ 40 = 12 变形推导
    s3Vals: { v1: '', v2: '', v3: '' },
    s3Checked: false,

    // Step 4: 理知识 4 词块
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,
    s4Checked: false,

    // Step 5: 4 题划 0 快速口算
    s5Vals: { q1: '', q2: '', q3: '', q4: '' },
    s5Checked: false,
    s5Slash: { q1: false, q2: false, q3: false, q4: false },

    // Step 6: 2 题辨析选一选 + 卡片内同步运算气泡动画
    s6Picks: { p1: null, p2: null },
    s6Checked: false,
    s6Heard1: false,
    s6Heard2: false,
    s6Anim1: 0, // 0=hidden, 1=a÷b=9, 2=÷3->(a÷3), 3=÷3->(b÷3), 4=green 9
    s6Anim2: 0, // 0=hidden, 1=600÷15=40, 2=×3->1800, 3=×3->45(or ?), 4=green 40
    s6Anim2ErrMode: false,

    // Step 7: 铁丝长度（单条演进线段图 4 阶段）
    s7Vals: { len: '' },
    s7Checked: false,
    s7ShowDiagram: false,
    s7Stage: 0,

    // Step 8: ★★★ 简便计算 810 ÷ 45
    s8Vals: { d: '', a: '', b: '', ans: '' },
    s8Checked: false
  };
}

export function mountUnit1Lesson5Guilv(container, ctx) {
  const { state, onBack, onComplete, directLessonStep = null } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  // Proactively cache current lesson's Zeus MP3s in background for smooth offline playback
  if (state.soundEnabled) {
    narrationSync.preloadBackground(Object.values(T01_L5_AUDIO).map((m) => m.url).filter(Boolean));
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

  function flashEl(selector) {
    if (!selector) return;
    const el = container.querySelector(selector);
    if (!el) return;
    el.classList.remove('is-voice-hl');
    void el.offsetWidth;
    el.classList.add('is-voice-hl');
  }

  // Spotlight the exact number(s) currently being spoken (clears prior spotlight so eyes follow cleanly!)
  function flashIds(ids = []) {
    clearVoiceHl();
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
      const show = isOfflineMode && Boolean(local.narrationSubtitle);
      fbBar.style.display = show ? 'block' : 'none';
      const tEl = fbBar.querySelector('.f2-fb-text');
      if (tEl) tEl.textContent = local.narrationSubtitle || '';
    }
  }

  function voiceRowHtml(visible) {
    if (!visible) return '';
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

  function playStepVoice(cues, { onDone, onSkip, onReplay } = {}) {
    narrationSync.stop();
    replayHandler = onReplay || null;
    skipHandler = onSkip || onDone || null;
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
        clearVoiceHl();
        syncVoicePillDom();
        onDone?.();
      }
    });
  }

  // Strict DS-06 `.f2-int-box` class builder (guarantees at most 1 `.is-frac-pulse` on screen!)
  function ds06BoxCls({ key, val, exp, checked, activeKey, pulseKey, extra = '' }) {
    const trimmed = String(val || '').trim();
    const parts = ['f2-int-box', 'num-font'];
    if (extra) parts.push(extra);
    const isDirty = Boolean(local.dirtyKeys && local.dirtyKeys[key]);
    if (checked && !isDirty) {
      if (trimmed === exp) {
        parts.push('is-correct');
      } else {
        parts.push('is-wrong');
        if (activeKey === key) parts.push('is-active');
        else if (pulseKey === key) parts.push('is-frac-pulse');
      }
    } else if (activeKey === key) {
      parts.push('is-active');
    } else if (pulseKey === key) {
      parts.push('is-frac-pulse');
    }
    return parts.join(' ');
  }

  function findPulseKey(order, valsObj, expMap, checked, locked) {
    if (locked || local.activeBlankKey) return null;
    if (checked) {
      const untouchedWrong = order.find((k) => !local.dirtyKeys?.[k] && String(valsObj[k] || '').trim() !== expMap[k]);
      if (untouchedWrong) return untouchedWrong;
      return order.find((k) => !String(valsObj[k] || '').trim()) || null;
    }
    return order.find((k) => !String(valsObj[k] || '').trim()) || null;
  }

  function syncWireStageDom() {
    const stageEl = container.querySelector('#s7-wire-stage');
    if (stageEl) {
      stageEl.setAttribute('data-stage', String(local.s7Stage));
    }
  }

  function syncSlashDom() {
    ['s2-cut-a1', 's2-cut-a2'].forEach((id) => {
      container.querySelector(`#${id}`)?.classList.toggle('is-slashed', Boolean(local.s2SlashA));
    });
    ['s2-cut-b1', 's2-cut-b2'].forEach((id) => {
      container.querySelector(`#${id}`)?.classList.toggle('is-slashed', Boolean(local.s2SlashB));
    });
    const subA = container.querySelector('#s2-sub-a');
    if (subA) subA.style.display = (local.feedback?.ok && local.s2SlashA) ? '' : 'none';
    const subB = container.querySelector('#s2-sub-b');
    if (subB) subB.style.display = (local.feedback?.ok && local.s2SlashB) ? '' : 'none';
    QUICK_ITEMS.forEach((it) => {
      const on = Boolean(local.s5Slash[it.id]);
      container.querySelector(`#s5-cut-${it.id}-a`)?.classList.toggle('is-slashed', on);
      container.querySelector(`#s5-cut-${it.id}-b`)?.classList.toggle('is-slashed', on);
    });
  }

  function openNotes() {
    audio.tap();
    keypad.close();
    openNotesDialog('📖 本课笔记 · 找规律', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">核心定理：<span class="kp-text-gold-light">商不变的规律</span></div>
        <div>• 被除数和除数同时乘或除以<strong>相同的数（零除外）</strong>，商不变。</div>
        <div>• 为什么“零除外”？因为 <strong>0 不能作除数</strong>！</div>
      </div>

      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">简算妙招 1：末尾同时划去<span class="kp-text-gold-light">同样多</span>的 0</div>
        <div class="num-font">• 4800 ÷ 400 ＝ 48 ÷ 4 ＝ 12（各划 2 个 0）</div>
        <div class="num-font">• 2400 ÷ 60 ＝ 240 ÷ 6 ＝ 40（除数只有 1 个 0，只能各划 1 个 0！）</div>
      </div>

      <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">✦ 简算妙招 2：把两位数除法变一位数口算</div>
        <div class="num-font">例：810 ÷ 45 ＝ (810 ÷ 9) ÷ (45 ÷ 9) ＝ 90 ÷ 5 ＝ 18</div>
      </div>
    `);
  }

  // ==================== VOICE & ANIMATION SEQUENCES ====================

  function playEx1Ok() {
    local.explained[0] = true;
    render();
    playStepVoice([
      cueObj('ex1_ok', {
        onEnter: () => setStepSub('12 × 10 ＝ 120，3 × 10 ＝ 30，商依然是 4。'),
        subCues: [
          { atSec: 2.10, fn: () => flashIds(['s0-n1']) },
          { atSec: 2.50, fn: () => flashIds(['s0-a1']) },
          { atSec: 3.40, fn: () => flashIds(['s0-n2']) },
          { atSec: 4.80, fn: () => flashIds(['s0-d1']) },
          { atSec: 5.18, fn: () => flashIds(['s0-a2']) },
          { atSec: 6.15, fn: () => flashIds(['s0-d2']) },
          { atSec: 8.00, fn: () => flashIds(['s0-q2']) },
          { atSec: 9.90, fn: () => { setStepSub('120 × 20 ＝ 2400，30 × 20 ＝ 600，商还是 4。'); flashIds(['s0-n2']); } },
          { atSec: 10.85, fn: () => flashIds(['s0-b-m1']) },
          { atSec: 11.90, fn: () => flashIds(['s0-n3']) },
          { atSec: 13.05, fn: () => flashIds(['s0-d2']) },
          { atSec: 13.65, fn: () => flashIds(['s0-b-m2']) },
          { atSec: 14.75, fn: () => flashIds(['s0-d3']) },
          { atSec: 16.15, fn: () => flashIds(['s0-q3']) },
          { atSec: 21.30, fn: () => { setStepSub('被除数和除数同时乘相同的数，商不变。'); flashIds(['s0-q1', 's0-q2', 's0-q3', 's0-opt-same']); } }
        ]
      })
    ], {
      onReplay: playEx1Ok,
      onDone: () => {
        local.fullExplained[0] = true;
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function syncEx2AnimDom() {
    const grid = container.querySelector('#s1-ex2-grid');
    if (grid) grid.setAttribute('data-stage', String(local.s1AnimStage || 0));
    const zDemo = container.querySelector('#s1-zero-demo');
    if (zDemo) {
      const showZ = (local.s1AnimStage || 0) >= 9;
      zDemo.style.display = showZ ? '' : 'none';
    }
  }

  function playEx2Ok() {
    local.explained[1] = true;
    local.s1AnimStage = 1;
    render();
    const finishEx2 = () => {
      local.s1AnimStage = 9;
      local.fullExplained[1] = true;
      clearVoiceHl();
      syncEx2AnimDom();
      session.persist();
      syncVoicePillDom();
    };
    playStepVoice([
      cueObj('ex2_ok', {
        onEnter: () => {
          local.s1AnimStage = 1;
          setStepSub('数学实验：把被除数和除数同时除以相同的数，看商变不变。');
          syncEx2AnimDom();
          flashIds(['s1-n1', 's1-d1', 's1-q1']);
        },
        subCues: [
          {
            atSec: 8.41,
            fn: () => {
              local.s1AnimStage = 2;
              setStepSub('先把被除数 64 除以 2，变成 32。');
              syncEx2AnimDom();
              flashIds(['s1-n1', 's1-a1']);
            }
          },
          { atSec: 10.00, fn: () => flashIds(['s1-n2']) },
          {
            atSec: 11.99,
            fn: () => {
              local.s1AnimStage = 3;
              setStepSub('再把除数 32 也除以 2，变成 16。');
              syncEx2AnimDom();
              flashIds(['s1-d1', 's1-b-d1']);
            }
          },
          { atSec: 13.95, fn: () => flashIds(['s1-d2']) },
          {
            atSec: 17.10,
            fn: () => {
              local.s1AnimStage = 4;
              setStepSub('原来的算式变成了 32 ÷ 16，商仍然是 2。');
              syncEx2AnimDom();
              flashIds(['s1-n2', 's1-d2']);
            }
          },
          { atSec: 19.55, fn: () => flashIds(['s1-q2']) },
          {
            atSec: 23.20,
            fn: () => {
              local.s1AnimStage = 5;
              setStepSub('再把新的被除数 32 除以 4，变成 8。');
              syncEx2AnimDom();
              flashIds(['s1-n2', 's1-b-d2']);
            }
          },
          { atSec: 24.80, fn: () => flashIds(['s1-n3']) },
          {
            atSec: 26.15,
            fn: () => {
              local.s1AnimStage = 6;
              setStepSub('除数 16 也除以 4，变成 4。');
              syncEx2AnimDom();
              flashIds(['s1-d2', 's1-b-d3']);
            }
          },
          { atSec: 28.05, fn: () => flashIds(['s1-d3']) },
          {
            atSec: 30.45,
            fn: () => {
              local.s1AnimStage = 7;
              setStepSub('新的算式是 8 ÷ 4，商还是 2。');
              syncEx2AnimDom();
              flashIds(['s1-n3', 's1-d3']);
            }
          },
          { atSec: 32.22, fn: () => flashIds(['s1-q3']) },
          {
            atSec: 37.25,
            fn: () => {
              local.s1AnimStage = 8;
              setStepSub('同时除以相同的非零数，商保持不变。');
              syncEx2AnimDom();
              flashIds(['s1-q1', 's1-q2', 's1-q3']);
            }
          },
          {
            atSec: 39.00,
            fn: () => {
              local.s1AnimStage = 9;
              setStepSub('如果同时乘 0，会变成 0 ÷ 0，因为 0 不能作除数！');
              syncEx2AnimDom();
              const zEl = container.querySelector('#s1-zero-demo');
              if (zEl) {
                const top = Math.max(0, window.scrollY + zEl.getBoundingClientRect().bottom - window.innerHeight + 96);
                window.scrollTo({ top, behavior: 'smooth' });
              }
            }
          },
          { atSec: 41.45, fn: () => flashIds(['s1-z-64', 's1-z-32']) },
          { atSec: 43.00, fn: () => flashIds(['s1-z-p1', 's1-z-p2']) },
          { atSec: 44.45, fn: () => flashIds(['s1-z-b0', 's1-z-d0', 's1-z-q']) },
          { atSec: 47.05, fn: () => flashIds(['s1-z-d0', 's1-z-note']) },
          { atSec: 54.30, fn: () => flashIds(['s1-opt-no']) }
        ]
      })
    ], {
      onReplay: playEx2Ok,
      onSkip: finishEx2,
      onDone: finishEx2
    });
  }

  function syncAbacusDom() {
    const curMode = PV_MODES.find((m) => m.id === local.s2Mode) || PV_MODES[0];
    const glider = container.querySelector('#s2-pv-glider');
    if (glider) glider.setAttribute('data-pos', curMode.id);
    container.querySelectorAll('#s2-pv-tabs [data-pvm]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pvm === curMode.id);
    });
    container.querySelectorAll('.u1l5-pv-col').forEach((col, idx) => {
      col.classList.toggle('is-lit', idx === curMode.colIdx);
      if (idx === curMode.colIdx) col.id = 's2-abacus-lit';
      else if (col.id === 's2-abacus-lit') col.removeAttribute('id');
    });
    const descEl = container.querySelector('#s2-pv-desc');
    if (descEl) descEl.textContent = curMode.desc;
    container.querySelectorAll('[data-qchip]').forEach((el) => {
      el.classList.toggle('is-cur', el.dataset.qchip === curMode.id);
    });
  }

  function playEx3AutoDemo() {
    local.s2Mode = 'ones';
    local.s2AbacusExpanded = true;
    local.explained[2] = true;
    render();

    const finishPhase1 = () => {
      local.s2AbacusExpanded = false;
      local.s2Phase2Open = true;
      local.s2AbacusDone = true;
      clearVoiceHl();
      session.persist();
      render();
    };

    playStepVoice([
      cueObj('ex3_abacus_auto', {
        onEnter: () => {
          local.s2Mode = 'ones';
          setStepSub('8 个一，每 2 个一分成一份，可以分成 4 份。');
          syncAbacusDom();
          flashIds(['s2-tab-ones']);
        },
        subCues: [
          { atSec: 1.10, fn: () => flashIds(['s2-pair-0']) },
          { atSec: 3.10, fn: () => flashIds(['s2-pair-0', 's2-pair-1', 's2-pair-2', 's2-pair-3']) },
          {
            atSec: 4.21,
            fn: () => {
              local.s2Mode = 'tens';
              setStepSub('计数单位变成了十，8 个十，仍然可以分成 4 份。');
              syncAbacusDom();
              flashIds(['s2-tab-tens']);
            }
          },
          { atSec: 6.90, fn: () => flashIds(['s2-pair-0', 's2-pair-1', 's2-pair-2', 's2-pair-3']) },
          {
            atSec: 7.99,
            fn: () => {
              local.s2Mode = 'hundreds';
              setStepSub('计数单位变成了百，8 个百，还是分成 4 份。');
              syncAbacusDom();
              flashIds(['s2-tab-hundreds']);
            }
          },
          { atSec: 10.45, fn: () => flashIds(['s2-pair-0', 's2-pair-1', 's2-pair-2', 's2-pair-3']) },
          { atSec: 12.90, fn: () => { setStepSub('被除数和除数同时扩大到原来的 10 倍，商没有变化。'); flashIds(['s2-qstrip-4a']); } },
          { atSec: 14.10, fn: () => flashIds(['s2-qstrip-4b']) },
          { atSec: 14.95, fn: () => flashIds(['s2-qstrip-4c']) },
          { atSec: 15.55, fn: () => flashIds(['s2-qstrip-4a', 's2-qstrip-4b', 's2-qstrip-4c']) },
          {
            atSec: 16.59,
            fn: () => {
              setStepSub('现在，我们利用刚才发现的规律来简便计算。');
              local.s2AbacusExpanded = false;
              local.s2Phase2Open = true;
              local.s2AbacusDone = true;
              clearVoiceHl();
              // Smoothly collapse abacus box in place first, then reveal Phase 2 cleanly!
              const collEl = container.querySelector('#s2-pv-collapsible');
              if (collEl) collEl.classList.add('is-collapsed');
              const tid = setTimeout(() => {
                if (local.step === 2) render();
              }, 480);
              animState.timers.push(tid);
            }
          }
        ]
      })
    ], {
      onReplay: playEx3AutoDemo,
      onSkip: finishPhase1,
      onDone: finishPhase1
    });
  }

  function playEx3Abacus(modeId) {
    const mode = PV_MODES.find((m) => m.id === modeId) || PV_MODES[0];
    local.s2Mode = mode.id;
    local.s2AbacusExpanded = true;
    local.explained[2] = true;
    syncAbacusDom();

    const pvSubs = mode.id === 'ones'
      ? [
          { atSec: 0.10, fn: () => flashIds(['s2-tab-ones']) },
          { atSec: 1.07, fn: () => flashIds(['s2-pair-0']) },
          { atSec: 3.01, fn: () => flashIds(['s2-pair-0', 's2-pair-1', 's2-pair-2', 's2-pair-3']) }
        ]
      : mode.id === 'tens'
        ? [
            { atSec: 0.10, fn: () => flashIds(['s2-tab-tens']) },
            { atSec: 3.75, fn: () => flashIds(['s2-pair-0']) },
            { atSec: 6.28, fn: () => flashIds(['s2-pair-0', 's2-pair-1', 's2-pair-2', 's2-pair-3']) }
          ]
        : [
            { atSec: 0.10, fn: () => flashIds(['s2-tab-hundreds']) },
            { atSec: 3.48, fn: () => flashIds(['s2-pair-0']) },
            { atSec: 5.60, fn: () => flashIds(['s2-pair-0', 's2-pair-1', 's2-pair-2', 's2-pair-3']) }
          ];

    playStepVoice([
      cueObj(mode.cue, {
        onEnter: () => flashIds([`s2-tab-${mode.id}`]),
        subCues: pvSubs
      })
    ], {
      onReplay: () => playEx3Abacus(local.s2Mode),
      onDone: () => {
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function playEx3Ok() {
    local.explained[2] = true;
    local.s2SlashA = false;
    local.s2SlashB = false;
    render();
    playStepVoice([
      cueObj('ex3_ok', {
        onEnter: () => {
          setStepSub('4800 ÷ 400 各划去 2 个 0，变成 48 ÷ 4 ＝ 12。');
          flashIds(['s2-num-a1']);
        },
        subCues: [
          { atSec: 0.99, fn: () => flashIds(['s2-num-a2']) },
          {
            atSec: 2.86,
            fn: () => {
              local.s2SlashA = true;
              syncSlashDom();
              flashIds(['s2-cut-a1', 's2-cut-a2']);
            }
          },
          { atSec: 5.06, fn: () => flashIds(['s2-pre-a1']) },
          { atSec: 5.75, fn: () => flashIds(['s2-pre-a2']) },
          { atSec: 6.45, fn: () => flashIds(['s2-b-a']) },
          {
            atSec: 7.66,
            fn: () => {
              setStepSub('2400 ÷ 60 只能各划去 1 个 0，变成 240 ÷ 6 ＝ 40。');
              flashIds(['s2-num-b1']);
            }
          },
          { atSec: 8.57, fn: () => flashIds(['s2-num-b2']) },
          {
            atSec: 10.08,
            fn: () => {
              local.s2SlashB = true;
              syncSlashDom();
              flashIds(['s2-cut-b1', 's2-cut-b2']);
            }
          },
          { atSec: 12.28, fn: () => flashIds(['s2-pre-b1']) },
          { atSec: 13.10, fn: () => flashIds(['s2-pre-b2']) },
          { atSec: 13.90, fn: () => flashIds(['s2-b-b']) },
          {
            atSec: 17.51,
            fn: () => {
              setStepSub('末尾划 0，两边必须划去同样多的 0！');
              flashIds(['s2-cut-a1', 's2-cut-a2', 's2-cut-b1', 's2-cut-b2']);
            }
          }
        ]
      })
    ], {
      onReplay: playEx3Ok,
      onSkip: () => {
        local.s2SlashA = true;
        local.s2SlashB = true;
        local.fullExplained[2] = true;
        syncSlashDom();
        session.persist();
        render();
      },
      onDone: () => {
        local.s2SlashA = true;
        local.s2SlashB = true;
        local.fullExplained[2] = true;
        syncSlashDom();
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function playEx4Ok() {
    local.explained[3] = true;
    render();
    playStepVoice([
      cueObj('ex4_ok', {
        onEnter: () => setStepSub('(1) 同时除以 10，48 ÷ 4 ＝ 12。'),
        subCues: [
          { atSec: 0.82, fn: () => flashIds(['s3-ref-480']) },
          { atSec: 1.81, fn: () => flashIds(['s3-ref-40']) },
          { atSec: 4.07, fn: () => flashIds(['s3-r1-48']) },
          { atSec: 4.67, fn: () => flashIds(['s3-r1-4']) },
          { atSec: 6.75, fn: () => flashIds(['s3-b-v1']) },
          { atSec: 9.20, fn: () => { setStepSub('(2) 被除数 ×2，除数也要 ×2。'); flashIds(['s3-r2-480', 's3-r2-x2']); } },
          { atSec: 12.36, fn: () => flashIds(['s3-r2-40']) },
          { atSec: 13.45, fn: () => flashIds(['s3-b-v2']) },
          { atSec: 15.65, fn: () => { setStepSub('(3) 除数 ×10 变 400，被除数也 ×10 变 4800。'); flashIds(['s3-ref-40']); } },
          { atSec: 16.80, fn: () => flashIds(['s3-r3-400']) },
          { atSec: 19.65, fn: () => flashIds(['s3-ref-480']) },
          { atSec: 20.90, fn: () => flashIds(['s3-b-v3']) },
          { atSec: 22.88, fn: () => flashIds(['s3-r3-12', 's3-ref-12']) }
        ]
      })
    ], {
      onReplay: playEx4Ok,
      onDone: () => {
        local.fullExplained[3] = true;
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function playKnOk() {
    local.explained[4] = true;
    render();
    playStepVoice([
      cueObj('kn_ok', {
        onEnter: () => setStepSub('被除数和除数同时乘或除以相同的数（零除外），商不变。'),
        subCues: [
          { atSec: 3.88, fn: () => flashIds(['s4-slot-0']) },
          { atSec: 4.82, fn: () => flashIds(['s4-slot-1']) },
          { atSec: 5.88, fn: () => flashIds(['s4-slot-2']) },
          { atSec: 12.25, fn: () => { setStepSub('末尾都有 0 时，同时划去同样多的 0，商不变。'); flashIds(['s4-slot-3']); } }
        ]
      })
    ], {
      onReplay: playKnOk,
      onDone: () => {
        local.fullExplained[4] = true;
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function playPr1Ok() {
    local.explained[5] = true;
    local.s5Slash = { q1: false, q2: false, q3: false, q4: false };
    render();
    playStepVoice([
      cueObj('pr1_ok', {
        onEnter: () => setStepSub('2700 ÷ 900 各划 2 个 0，变成 27 ÷ 9 ＝ 3。'),
        subCues: [
          { atSec: 0.86, fn: () => { local.s5Slash.q1 = true; syncSlashDom(); flashIds(['s5-cut-q1-a', 's5-cut-q1-b']); } },
          { atSec: 2.54, fn: () => flashIds(['s5-pre-q1-a']) },
          { atSec: 3.30, fn: () => flashIds(['s5-pre-q1-b']) },
          { atSec: 3.92, fn: () => flashIds(['s5-b-q1']) },
          { atSec: 5.69, fn: () => { local.s5Slash.q2 = true; setStepSub('5500 ÷ 500 各划 2 个 0，变成 55 ÷ 5 ＝ 11。'); syncSlashDom(); flashIds(['s5-cut-q2-a', 's5-cut-q2-b']); } },
          { atSec: 7.17, fn: () => flashIds(['s5-pre-q2-a']) },
          { atSec: 7.90, fn: () => flashIds(['s5-pre-q2-b']) },
          { atSec: 8.50, fn: () => flashIds(['s5-b-q2']) },
          { atSec: 11.07, fn: () => { setStepSub('2000 ÷ 40 只能各划 1 个 0，变成 200 ÷ 4 ＝ 50。'); flashIds(['s5-num-q3-b']); } },
          { atSec: 12.25, fn: () => flashIds(['s5-cut-q3-b']) },
          { atSec: 13.76, fn: () => { local.s5Slash.q3 = true; syncSlashDom(); flashIds(['s5-cut-q3-a', 's5-cut-q3-b']); } },
          { atSec: 15.29, fn: () => flashIds(['s5-pre-q3-a']) },
          { atSec: 16.05, fn: () => flashIds(['s5-pre-q3-b']) },
          { atSec: 16.62, fn: () => flashIds(['s5-b-q3']) },
          { atSec: 18.50, fn: () => { local.s5Slash.q4 = true; setStepSub('9200 ÷ 400 各划 2 个 0，变成 92 ÷ 4 ＝ 23。'); syncSlashDom(); flashIds(['s5-cut-q4-a', 's5-cut-q4-b']); } },
          { atSec: 20.22, fn: () => flashIds(['s5-pre-q4-a']) },
          { atSec: 20.95, fn: () => flashIds(['s5-pre-q4-b']) },
          { atSec: 21.55, fn: () => flashIds(['s5-b-q4']) }
        ]
      })
    ], {
      onReplay: playPr1Ok,
      onSkip: () => {
        local.s5Slash = { q1: true, q2: true, q3: true, q4: true };
        local.fullExplained[5] = true;
        syncSlashDom();
        session.persist();
        render();
      },
      onDone: () => {
        local.s5Slash = { q1: true, q2: true, q3: true, q4: true };
        local.fullExplained[5] = true;
        syncSlashDom();
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function syncPr2AnimDom() {
    const a1 = local.s6Anim1 || 0;
    const b1 = container.querySelector('#s6-anim-1');
    if (b1) {
      b1.style.display = a1 >= 1 ? '' : 'none';
      container.querySelector('#s6-a1-link1')?.classList.toggle('is-on', a1 >= 2);
      container.querySelector('#s6-a1-bot1')?.classList.toggle('is-on', a1 >= 2);
      container.querySelector('#s6-a1-sym1')?.classList.toggle('is-on', a1 >= 2);
      container.querySelector('#s6-a1-link2')?.classList.toggle('is-on', a1 >= 3);
      container.querySelector('#s6-a1-bot2')?.classList.toggle('is-on', a1 >= 3);
      container.querySelector('#s6-a1-sym2')?.classList.toggle('is-on', a1 >= 3);
      container.querySelector('#s6-a1-link3')?.classList.toggle('is-on', a1 >= 4);
      container.querySelector('#s6-a1-bot3')?.classList.toggle('is-on', a1 >= 4);
      container.querySelector('#s6-a1-9')?.classList.toggle('is-green', a1 >= 4);
    }
    const a2 = local.s6Anim2 || 0;
    const b2 = container.querySelector('#s6-anim-2');
    if (b2) {
      b2.style.display = a2 >= 1 ? '' : 'none';
      container.querySelector('#s6-a2-link1')?.classList.toggle('is-on', a2 >= 2);
      container.querySelector('#s6-a2-bot1')?.classList.toggle('is-on', a2 >= 2);
      container.querySelector('#s6-a2-sym1')?.classList.toggle('is-on', a2 >= 2);
      container.querySelector('#s6-a2-bot2')?.classList.toggle('is-on', a2 >= 2);
      container.querySelector('#s6-a2-sym2')?.classList.toggle('is-on', a2 >= 2);
      container.querySelector('#s6-a2-bot3')?.classList.toggle('is-on', a2 >= 2);
      container.querySelector('#s6-a2-link2')?.classList.toggle('is-on', a2 >= 3);
      const bot2 = container.querySelector('#s6-a2-bot2');
      if (bot2) {
        const show45 = a2 >= 3 && !local.s6Anim2ErrMode;
        bot2.textContent = show45 ? '45' : '?';
        bot2.classList.toggle('is-green', show45);
        bot2.classList.toggle('is-q', !show45);
      }
      container.querySelector('#s6-a2-link3')?.classList.toggle('is-on', a2 >= 4);
      container.querySelector('#s6-a2-40')?.classList.toggle('is-green', a2 >= 4);
      container.querySelector('#s6-a2-bot3')?.classList.toggle('is-green', a2 >= 4);
    }
  }

  function playPr2Ok() {
    local.explained[6] = true;
    local.s6Anim1 = 1;
    local.s6Anim2 = 0;
    local.s6Anim2ErrMode = false;
    render();
    playStepVoice([
      cueObj('pr2_ok', {
        onEnter: () => {
          local.s6Anim1 = 1;
          local.s6Anim2 = 0;
          setStepSub('(1) a 代表被除数，b 代表除数，a ÷ b ＝ 9。');
          syncPr2AnimDom();
          flashIds(['s6-a1-a', 's6-a1-b']);
        },
        subCues: [
          { atSec: 1.26, fn: () => flashIds(['s6-a1-a', 's6-a1-b', 's6-a1-9']) },
          { atSec: 3.80, fn: () => flashIds(['s6-a1-a']) },
          { atSec: 4.80, fn: () => flashIds(['s6-a1-b']) },
          {
            atSec: 5.22,
            fn: () => {
              local.s6Anim1 = 2;
              syncPr2AnimDom();
              flashIds(['s6-a1-a', 's6-a1-p1']);
            }
          },
          {
            atSec: 5.95,
            fn: () => {
              local.s6Anim1 = 3;
              syncPr2AnimDom();
              flashIds(['s6-a1-b', 's6-a1-p2']);
            }
          },
          {
            atSec: 7.97,
            fn: () => {
              local.s6Anim1 = 4;
              setStepSub('(1) 同时除以 3，商仍然是 9。');
              syncPr2AnimDom();
              flashIds(['s6-a1-9', 's6-a1-bot3']);
            }
          },
          { atSec: 8.90, fn: () => flashIds(['s6-a1-bot3', 's6-opt1-9']) },
          {
            atSec: 9.80,
            fn: () => {
              local.s6Anim2 = 1;
              setStepSub('(2) 已知 600 ÷ 15 ＝ 40。');
              syncPr2AnimDom();
              clearVoiceHl();
              container.querySelector('#s6-card-2')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          },
          {
            atSec: 10.61,
            fn: () => {
              flashIds(['s6-a2-600']);
            }
          },
          {
            atSec: 11.35,
            fn: () => {
              local.s6Anim2 = 2;
              setStepSub('(2) 600 变成 1800，被除数乘 3。');
              syncPr2AnimDom();
              flashIds(['s6-a2-600', 's6-a2-p1', 's6-a2-bot1']);
            }
          },
          { atSec: 15.30, fn: () => flashIds(['s6-a2-40']) },
          { atSec: 16.85, fn: () => flashIds(['s6-a2-15']) },
          {
            atSec: 17.88,
            fn: () => {
              local.s6Anim2 = 3;
              setStepSub('(2) 要使商不变，除数 15 也要乘 3，变成 45。');
              syncPr2AnimDom();
              flashIds(['s6-a2-15', 's6-a2-p2', 's6-a2-bot2']);
            }
          },
          {
            atSec: 19.35,
            fn: () => {
              local.s6Anim2 = 4;
              syncPr2AnimDom();
              flashIds(['s6-a2-bot2', 's6-a2-40', 's6-a2-bot3', 's6-opt2-45']);
            }
          }
        ]
      })
    ], {
      onReplay: playPr2Ok,
      onSkip: () => {
        local.s6Anim1 = 4;
        local.s6Anim2 = 4;
        local.s6Anim2ErrMode = false;
        local.s6Heard1 = true;
        local.s6Heard2 = true;
        local.fullExplained[6] = true;
        clearVoiceHl();
        syncPr2AnimDom();
        session.persist();
        render();
      },
      onDone: () => {
        local.s6Anim1 = 4;
        local.s6Anim2 = 4;
        local.s6Anim2ErrMode = false;
        local.s6Heard1 = true;
        local.s6Heard2 = true;
        local.fullExplained[6] = true;
        syncPr2AnimDom();
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function playPr3WireAnim({ withLead = false } = {}) {
    local.explained[7] = true;
    local.s7ShowDiagram = true;
    local.s7Stage = 0;
    render();

    const wireCue = cueObj('pr3_wire_full', {
      onEnter: () => {
        local.s7Stage = 0;
        setStepSub('5 米长的铁丝重 250 克。');
        syncWireStageDom();
      },
      subCues: [
        { atSec: 0.86, fn: () => flashIds(['s7-wire-5m']) },
        { atSec: 2.25, fn: () => flashIds(['s7-wire-250g']) },
        {
          atSec: 3.78,
          fn: () => {
            local.s7Stage = 1;
            setStepSub('一整捆同样的铁丝重 2500 克。');
            syncWireStageDom();
            flashIds(['s7-wire-2500g']);
          }
        },
        { atSec: 5.55, fn: () => flashIds(['s7-wire-2500g']) },
        {
          atSec: 11.90,
          fn: () => {
            local.s7Stage = 2;
            setStepSub('2500 ÷ 250 ＝ 10（倍），整捆重是 10 个 250 克。');
            syncWireStageDom();
            flashIds(['s7-eq1-2500']);
          }
        },
        { atSec: 12.90, fn: () => flashIds(['s7-eq1-250']) },
        { atSec: 13.80, fn: () => flashIds(['s7-eq1-10']) },
        {
          atSec: 18.20,
          fn: () => {
            local.s7Stage = 3;
            setStepSub('重量是 10 倍，长度也是 10 倍：5 × 10 ＝ 50（米）。');
            syncWireStageDom();
            flashIds(['s7-wire-bot-lbl']);
          }
        },
        { atSec: 21.17, fn: () => flashIds(['s7-eq2-5']) },
        { atSec: 21.65, fn: () => flashIds(['s7-eq2-10']) },
        { atSec: 22.25, fn: () => flashIds(['s7-eq2-50']) },
        { atSec: 24.40, fn: () => flashIds(['s7-wire-bot-lbl', 's7-b-len']) }
      ]
    });

    const cues = withLead ? [cueObj('pr3_err_lead'), wireCue] : [wireCue];
    playStepVoice(cues, {
      onReplay: () => playPr3WireAnim({ withLead: false }),
      onSkip: () => {
        local.s7Stage = 3;
        local.s7ShowDiagram = true;
        local.fullExplained[7] = true;
        syncWireStageDom();
        session.persist();
        render();
      },
      onDone: () => {
        local.s7Stage = 3;
        local.s7ShowDiagram = true;
        local.fullExplained[7] = true;
        syncWireStageDom();
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  function playPr4Ok() {
    local.explained[8] = true;
    render();
    playStepVoice([
      cueObj('pr4_ok', {
        onEnter: () => setStepSub('810 和 45 都是 9 的倍数，可以同时除以 9。'),
        subCues: [
          { atSec: 0.60, fn: () => flashIds(['s8-orig-a']) },
          { atSec: 1.45, fn: () => flashIds(['s8-orig-b']) },
          { atSec: 2.93, fn: () => flashIds(['s8-orig-a']) },
          { atSec: 4.49, fn: () => flashIds(['s8-orig-b']) },
          { atSec: 5.71, fn: () => flashIds(['s8-div9a']) },
          { atSec: 9.40, fn: () => { setStepSub('被除数和除数同时除以 9，商不变。'); flashIds(['s8-div9a']); } },
          { atSec: 11.20, fn: () => flashIds(['s8-b-d']) },
          { atSec: 12.11, fn: () => { setStepSub('810 ÷ 9 ＝ 90。'); flashIds(['s8-e-810', 's8-div9a']); } },
          { atSec: 13.45, fn: () => flashIds(['s8-b-a']) },
          { atSec: 14.35, fn: () => { setStepSub('45 ÷ 9 ＝ 5。'); flashIds(['s8-e-45', 's8-b-d']); } },
          { atSec: 15.60, fn: () => flashIds(['s8-b-b']) },
          { atSec: 18.41, fn: () => { setStepSub('90 ÷ 5 ＝ 18，两位数除法秒变一位数口算！'); flashIds(['s8-b-a']); } },
          { atSec: 19.00, fn: () => flashIds(['s8-b-b']) },
          { atSec: 19.58, fn: () => flashIds(['s8-b-ans']) }
        ]
      })
    ], {
      onReplay: playPr4Ok,
      onDone: () => {
        local.fullExplained[8] = true;
        session.persist();
        syncVoicePillDom();
      }
    });
  }

  // ==================== READINESS & CHECK LOGIC ====================

  function isStepReady() {
    switch (local.step) {
      case 0: return Boolean(local.s0Vals.m1.trim() && local.s0Vals.m2.trim() && local.s0Rule);
      case 1: return Boolean(local.s1Vals.d1.trim() && local.s1Vals.d2.trim() && local.s1Vals.d3.trim() && local.s1Zero);
      case 2: return Boolean(local.s2Vals.a.trim() && local.s2Vals.b.trim());
      case 3: return Boolean(local.s3Vals.v1.trim() && local.s3Vals.v2.trim() && local.s3Vals.v3.trim());
      case 4: return local.s4Slots.every(Boolean);
      case 5: return QUICK_ITEMS.every((it) => Boolean(local.s5Vals[it.id].trim()));
      case 6: return Boolean(local.s6Picks.p1 && local.s6Picks.p2);
      case 7: return Boolean(local.s7Vals.len.trim());
      case 8: return ['d', 'a', 'b', 'ans'].every((k) => Boolean(local.s8Vals[k].trim()));
      default: return false;
    }
  }

  function handleCheck() {
    keypad.close();
    local.activeBlankKey = null;
    local.dirtyKeys = {};
    const s = local.step;

    if (s === 0) {
      local.s0Checked = true;
      const ok = local.s0Vals.m1.trim() === '20' && local.s0Vals.m2.trim() === '20' && local.s0Rule === 'same';
      recordStep(0, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[0]) render();
        else playEx1Ok();
      } else {
        audio.gentleWrong();
        local.explained[0] = true;
        render();
        playStepVoice([cueObj('ex1_err')], { onReplay: () => playStepVoice([cueObj('ex1_err')]) });
      }
      return;
    }

    if (s === 1) {
      local.s1Checked = true;
      const ok = local.s1Vals.d1.trim() === '2' && local.s1Vals.d2.trim() === '4' && local.s1Vals.d3.trim() === '4' && local.s1Zero === 'no';
      recordStep(1, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[1]) {
          local.s1AnimStage = 9;
          render();
        } else {
          playEx2Ok();
        }
      } else {
        audio.gentleWrong();
        local.explained[1] = true;
        render();
        playStepVoice([cueObj('ex2_err')], { onReplay: () => playStepVoice([cueObj('ex2_err')]) });
      }
      return;
    }

    if (s === 2) {
      local.s2Checked = true;
      const okA = local.s2Vals.a.trim() === '12';
      const okB = local.s2Vals.b.trim() === '40';
      const ok = okA && okB;
      recordStep(2, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[2]) {
          local.s2SlashA = true;
          local.s2SlashB = true;
          render();
        } else {
          playEx3Ok();
        }
      } else {
        audio.gentleWrong();
        local.explained[2] = true;
        local.s2SlashA = !okA;
        local.s2SlashB = !okB;
        render();
        playStepVoice([cueObj('ex3_err')], {
          onReplay: () => playStepVoice([cueObj('ex3_err')])
        });
        if (!okA) flashIds(['s2-card-a', 's2-cut-a1', 's2-cut-a2']);
        if (!okB) flashIds(['s2-card-b', 's2-cut-b1', 's2-cut-b2']);
      }
      return;
    }

    if (s === 3) {
      local.s3Checked = true;
      const ok = local.s3Vals.v1.trim() === '12' && local.s3Vals.v2.trim() === '2' && local.s3Vals.v3.trim() === '4800';
      recordStep(3, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[3]) render();
        else playEx4Ok();
      } else {
        audio.gentleWrong();
        local.explained[3] = true;
        render();
        playStepVoice([cueObj('ex4_err')], { onReplay: () => playStepVoice([cueObj('ex4_err')]) });
        flashIds(['s3-ref']);
      }
      return;
    }

    if (s === 4) {
      local.s4Checked = true;
      const badIdx = local.s4Slots.findIndex((cid, idx) => cid !== SUMMARY_ANS[idx]);
      const ok = badIdx === -1;
      recordStep(4, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[4]) render();
        else playKnOk();
      } else {
        audio.gentleWrong();
        local.explained[4] = true;
        render();
        const errId = `kn_err_${badIdx}`;
        playStepVoice([cueObj(errId)], {
          onEnter: () => flashIds([`s4-slot-${badIdx}`]),
          onReplay: () => playStepVoice([cueObj(errId)])
        });
        flashIds([`s4-slot-${badIdx}`]);
      }
      return;
    }

    if (s === 5) {
      local.s5Checked = true;
      const firstBad = QUICK_ITEMS.find((it) => local.s5Vals[it.id].trim() !== it.ans);
      const ok = !firstBad;
      recordStep(5, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[5]) {
          local.s5Slash = { q1: true, q2: true, q3: true, q4: true };
          render();
        } else {
          playPr1Ok();
        }
      } else {
        audio.gentleWrong();
        local.explained[5] = true;
        // Slash ONLY the targeted wrong question so we never re-explain already correct ones
        local.s5Slash[firstBad.id] = true;
        render();
        const errId = `pr1_err_${firstBad.id}`;
        const qid = firstBad.id;
        const errSubs = qid === 'q3'
          ? [
              { atSec: 1.66, fn: () => flashIds(['s5-num-q3-b']) },
              { atSec: 2.85, fn: () => flashIds(['s5-cut-q3-b']) },
              { atSec: 4.75, fn: () => flashIds(['s5-cut-q3-a', 's5-cut-q3-b']) },
              { atSec: 6.30, fn: () => flashIds(['s5-pre-q3-a', 's5-pre-q3-b']) }
            ]
          : [
              { atSec: 1.15, fn: () => flashIds([`s5-num-${qid}-a`]) },
              { atSec: 2.05, fn: () => flashIds([`s5-num-${qid}-b`]) },
              { atSec: 3.80, fn: () => flashIds([`s5-cut-${qid}-a`, `s5-cut-${qid}-b`]) },
              { atSec: 5.25, fn: () => flashIds([`s5-pre-${qid}-a`, `s5-pre-${qid}-b`]) }
            ];
        const playErrPr1 = () => playStepVoice([cueObj(errId, { subCues: errSubs })], { onReplay: playErrPr1 });
        playErrPr1();
      }
      return;
    }

    if (s === 6) {
      local.s6Checked = true;
      const ok1 = local.s6Picks.p1 === '9';
      const ok2 = local.s6Picks.p2 === '45';
      const ok = ok1 && ok2;
      recordStep(6, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[6] || local.s6Heard1 || local.s6Heard2) {
          // Unified no-replay rule: already heard explanation -> stop cleanly, show both completed bubble diagrams, activate Continue immediately!
          narrationSync.stop();
          clearVoiceHl();
          local.narrationActive = false;
          local.narrationMode = 'ended';
          local.s6Anim1 = 4;
          local.s6Anim2 = 4;
          local.s6Anim2ErrMode = false;
          local.s6Heard1 = true;
          local.s6Heard2 = true;
          local.fullExplained[6] = true;
          replayHandler = playPr2Ok;
          session.persist();
          render();
        } else {
          playPr2Ok();
        }
      } else {
        audio.gentleWrong();
        local.explained[6] = true;
        const errId = !ok1 ? 'pr2_err_1' : 'pr2_err_2';
        if (!ok1) {
          local.s6Anim1 = 1;
          local.s6Anim2 = 0;
          local.s6Heard1 = true;
        } else {
          local.s6Anim1 = 0;
          local.s6Anim2 = 1;
          local.s6Anim2ErrMode = true;
          local.s6Heard2 = true;
        }
        render();
        const errSubs = !ok1
          ? [
              { atSec: 1.20, fn: () => { local.s6Anim1 = 1; syncPr2AnimDom(); flashIds(['s6-a1-a', 's6-a1-b']); } },
              { atSec: 2.55, fn: () => { local.s6Anim1 = 2; syncPr2AnimDom(); flashIds(['s6-a1-a', 's6-a1-p1']); } },
              { atSec: 3.18, fn: () => { local.s6Anim1 = 3; syncPr2AnimDom(); flashIds(['s6-a1-b', 's6-a1-p2']); } },
              { atSec: 5.20, fn: () => { local.s6Anim1 = 4; syncPr2AnimDom(); flashIds(['s6-a1-9', 's6-a1-bot3']); } }
            ]
          : [
              { atSec: 1.85, fn: () => { local.s6Anim2 = 1; syncPr2AnimDom(); flashIds(['s6-a2-600']); } },
              { atSec: 2.58, fn: () => { local.s6Anim2 = 2; syncPr2AnimDom(); flashIds(['s6-a2-600', 's6-a2-p1', 's6-a2-bot1']); } },
              { atSec: 6.60, fn: () => { local.s6Anim2 = 3; syncPr2AnimDom(); flashIds(['s6-a2-15', 's6-a2-p2', 's6-a2-bot2']); } }
            ];
        const finishErrPr2 = () => {
          if (!ok1) {
            local.s6Anim1 = 4;
            local.s6Heard1 = true;
          } else {
            local.s6Anim2 = 3;
            local.s6Heard2 = true;
          }
          clearVoiceHl();
          syncPr2AnimDom();
          session.persist();
          syncVoicePillDom();
        };
        const playErrPr2 = () => playStepVoice([cueObj(errId, { subCues: errSubs })], {
          onReplay: playErrPr2,
          onSkip: finishErrPr2,
          onDone: finishErrPr2
        });
        if (ok1) container.querySelector('#s6-card-2')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        playErrPr2();
      }
      return;
    }

    if (s === 7) {
      local.s7Checked = true;
      const ok = local.s7Vals.len.trim() === '50';
      recordStep(7, ok);
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[7]) {
          // UNIFIED NO-REPLAY RULE: retain Stage 3 final diagram, turn box green, activate Continue immediately!
          local.s7ShowDiagram = true;
          local.s7Stage = 3;
          replayHandler = () => playPr3WireAnim({ withLead: false });
          render();
        } else {
          playPr3WireAnim({ withLead: false });
        }
      } else {
        audio.gentleWrong();
        if (local.fullExplained[7]) {
          // Already saw full animation once: keep Stage 3 diagram and give only concise reminder
          local.s7ShowDiagram = true;
          local.s7Stage = 3;
          render();
          playStepVoice([cueObj('pr3_err_lead')], {
            onReplay: () => playPr3WireAnim({ withLead: false })
          });
        } else {
          playPr3WireAnim({ withLead: true });
        }
      }
      return;
    }

    if (s === 8) {
      local.s8Checked = true;
      const exp = { d: '9', a: '90', b: '5', ans: '18' };
      const order = ['d', 'a', 'b', 'ans'];
      const firstBad = order.find((k) => local.s8Vals[k].trim() !== exp[k]);
      const ok = !firstBad;
      recordStep(8, ok);
      local.challengeSolved = ok;
      local.feedback = { ok };
      if (ok) {
        audio.correct();
        if (local.fullExplained[8]) render();
        else playPr4Ok();
      } else {
        audio.gentleWrong();
        local.explained[8] = true;
        render();
        const errId = `pr4_err_${firstBad}`;
        const errSubsMap = {
          d: [
            { atSec: 0.77, fn: () => flashIds(['s8-e-810', 's8-div9a']) },
            { atSec: 3.75, fn: () => flashIds(['s8-e-45', 's8-b-d']) }
          ],
          a: [
            { atSec: 1.05, fn: () => flashIds(['s8-e-810', 's8-div9a']) },
            { atSec: 2.25, fn: () => flashIds(['s8-b-a']) }
          ],
          b: [
            { atSec: 1.05, fn: () => flashIds(['s8-e-45', 's8-b-d']) },
            { atSec: 2.70, fn: () => flashIds(['s8-b-b']) }
          ],
          ans: [
            { atSec: 1.50, fn: () => flashIds(['s8-b-a', 's8-b-b']) },
            { atSec: 3.55, fn: () => flashIds(['s8-b-ans']) }
          ]
        };
        const playErrPr4 = () => playStepVoice([cueObj(errId, { subCues: errSubsMap[firstBad] || [] })], { onReplay: playErrPr4 });
        playErrPr4();
      }
    }
  }

  // ==================== STEP BODY RENDERERS ====================

  function renderStepBody() {
    switch (local.step) {
      case 0: return renderStep0Body();
      case 1: return renderStep1Body();
      case 2: return renderStep2Body();
      case 3: return renderStep3Body();
      case 4: return renderStep4Body();
      case 5: return renderStep5Body();
      case 6: return renderStep6Body();
      case 7: return renderStep7Body();
      case 8: return renderStep8Body();
      default: return '';
    }
  }

  function renderStep0Body() {
    const v = local.s0Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s0Checked);
    const exp = { m1: '20', m2: '20' };
    const pulseKey = findPulseKey(['m1', 'm2'], v, exp, checked, locked);
    const showVoice = Boolean(local.narrationActive || local.explained[0]);

    const choiceCls = (val) => {
      const p = ['u1v-choice-btn'];
      if (checked && local.s0Rule === val) p.push(val === 'same' ? 'is-correct' : 'is-wrong');
      else if (local.s0Rule === val) p.push('is-selected');
      return p.join(' ');
    };

    return `
      <h1 class="duo-prompt-stem">观察下面这组算式从上往下的变化，填出被除数和除数同时乘几，并选出你的发现。</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:12px;">
        ${voiceRowHtml(showVoice)}

        <div class="duo-pattern-card" style="margin:0;border:none;box-shadow:none;padding:4px 8px;background:transparent;">
          <div class="duo-pattern-row">
            <span id="s0-n1" class="u1v-tok" style="min-width:58px;justify-content:center;">12</span>
            <span>÷</span>
            <span id="s0-d1" class="u1v-tok" style="min-width:48px;justify-content:center;">3</span>
            <span>＝</span>
            <span id="s0-q1" class="duo-pattern-q-badge u1v-tok">4</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span id="s0-a1" class="duo-pattern-cell u1v-tok" style="width:auto;justify-content:center;"><span class="duo-pattern-op">↓ ×</span><span class="duo-pattern-static-num">10</span></span>
            <span></span>
            <span id="s0-a2" class="duo-pattern-cell u1v-tok" style="width:auto;justify-content:center;"><span class="duo-pattern-op">↓ ×</span><span class="duo-pattern-static-num">10</span></span>
            <span></span>
            <span>商</span>
          </div>
          <div class="duo-pattern-row">
            <span id="s0-n2" class="u1v-tok" style="min-width:58px;justify-content:center;">120</span>
            <span>÷</span>
            <span id="s0-d2" class="u1v-tok" style="min-width:48px;justify-content:center;">30</span>
            <span>＝</span>
            <span id="s0-q2" class="duo-pattern-q-badge u1v-tok">4</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span class="duo-pattern-cell" style="width:auto;justify-content:center;gap:3px;">
              <span class="duo-pattern-op">↓ ×</span>
              <button id="s0-b-m1" class="${ds06BoxCls({ key: 'm1', val: v.m1, exp: '20', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s0k="m1" type="button" ${locked ? 'disabled' : ''}>${v.m1 || '?'}</button>
            </span>
            <span></span>
            <span class="duo-pattern-cell" style="width:auto;justify-content:center;gap:3px;">
              <span class="duo-pattern-op">↓ ×</span>
              <button id="s0-b-m2" class="${ds06BoxCls({ key: 'm2', val: v.m2, exp: '20', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s0k="m2" type="button" ${locked ? 'disabled' : ''}>${v.m2 || '?'}</button>
            </span>
            <span></span>
            <span>不变</span>
          </div>
          <div class="duo-pattern-row">
            <span id="s0-n3" class="u1v-tok" style="min-width:58px;justify-content:center;">2400</span>
            <span>÷</span>
            <span id="s0-d3" class="u1v-tok" style="min-width:48px;justify-content:center;">600</span>
            <span>＝</span>
            <span id="s0-q3" class="duo-pattern-q-badge u1v-tok">4</span>
          </div>
        </div>

        <div style="border-top:1px solid #EFE6D4;padding-top:10px;display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#26374E;">被除数和除数同时乘相同的数，商：</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button id="s0-opt-same" class="${choiceCls('same')}" data-s0r="same" type="button" ${locked ? 'disabled' : ''}>不变</button>
            <button class="${choiceCls('bigger')}" data-s0r="bigger" type="button" ${locked ? 'disabled' : ''}>变大</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderStep1Body() {
    const v = local.s1Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s1Checked);
    const exp = { d1: '2', d2: '4', d3: '4' };
    const pulseKey = findPulseKey(['d1', 'd2', 'd3'], v, exp, checked, locked);
    const showVoice = Boolean(local.narrationActive || local.explained[1]);
    const st = local.s1AnimStage || 0;

    const choiceCls = (val) => {
      const p = ['u1v-choice-btn'];
      if (checked && local.s1Zero === val) p.push(val === 'no' ? 'is-correct' : 'is-wrong');
      else if (local.s1Zero === val) p.push('is-selected');
      return p.join(' ');
    };

    return `
      <h1 class="duo-prompt-stem">观察被除数和除数的变化，填出分别除以几，并思考下面的问题。</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:12px;">
        ${voiceRowHtml(showVoice)}

        <div id="s1-ex2-grid" class="duo-pattern-card u1l5-ex2-grid" data-stage="${st}" style="margin:0;border:none;box-shadow:none;padding:4px 8px;background:transparent;">
          <div class="duo-pattern-row" data-st="1">
            <span id="s1-n1" class="u1v-tok" style="min-width:48px;justify-content:center;">64</span>
            <span>÷</span>
            <span id="s1-d1" class="u1v-tok" style="min-width:48px;justify-content:center;">32</span>
            <span>＝</span>
            <span id="s1-q1" class="duo-pattern-q-badge u1v-tok">2</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span id="s1-a1" data-st="2" class="duo-pattern-cell u1v-tok" style="width:auto;justify-content:center;"><span class="duo-pattern-op">↓ ÷</span><span class="duo-pattern-static-num">2</span></span>
            <span></span>
            <span data-st="3" class="duo-pattern-cell" style="width:auto;justify-content:center;gap:3px;">
              <span class="duo-pattern-op">↓ ÷</span>
              <button id="s1-b-d1" class="${ds06BoxCls({ key: 'd1', val: v.d1, exp: '2', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s1k="d1" type="button" ${locked ? 'disabled' : ''}>${v.d1 || '?'}</button>
            </span>
            <span></span>
            <span data-st="4">商</span>
          </div>
          <div class="duo-pattern-row">
            <span id="s1-n2" data-st="2" class="u1v-tok" style="min-width:48px;justify-content:center;">32</span>
            <span data-st="4">÷</span>
            <span id="s1-d2" data-st="3" class="u1v-tok" style="min-width:48px;justify-content:center;">16</span>
            <span data-st="4">＝</span>
            <span id="s1-q2" data-st="4" class="duo-pattern-q-badge u1v-tok">2</span>
          </div>
          <div class="duo-pattern-arrow-row num-font">
            <span data-st="5" class="duo-pattern-cell" style="width:auto;justify-content:center;gap:3px;">
              <span class="duo-pattern-op">↓ ÷</span>
              <button id="s1-b-d2" class="${ds06BoxCls({ key: 'd2', val: v.d2, exp: '4', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s1k="d2" type="button" ${locked ? 'disabled' : ''}>${v.d2 || '?'}</button>
            </span>
            <span></span>
            <span data-st="6" class="duo-pattern-cell" style="width:auto;justify-content:center;gap:3px;">
              <span class="duo-pattern-op">↓ ÷</span>
              <button id="s1-b-d3" class="${ds06BoxCls({ key: 'd3', val: v.d3, exp: '4', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s1k="d3" type="button" ${locked ? 'disabled' : ''}>${v.d3 || '?'}</button>
            </span>
            <span></span>
            <span data-st="7">不变</span>
          </div>
          <div class="duo-pattern-row">
            <span id="s1-n3" data-st="5" class="u1v-tok" style="min-width:48px;justify-content:center;">8</span>
            <span data-st="7">÷</span>
            <span id="s1-d3" data-st="6" class="u1v-tok" style="min-width:48px;justify-content:center;">4</span>
            <span data-st="7">＝</span>
            <span id="s1-q3" data-st="7" class="duo-pattern-q-badge u1v-tok">2</span>
          </div>
        </div>

        <div id="s1-zero-row" style="border-top:1px solid #EFE6D4;padding-top:10px;display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:13.5px;font-weight:800;color:#26374E;line-height:1.45;">如果被除数和除数同时乘 0 或除以 0，商还能保持不变吗？</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button id="s1-opt-yes" class="${choiceCls('yes')}" data-s1z="yes" type="button" ${locked ? 'disabled' : ''}>能</button>
            <button id="s1-opt-no" class="${choiceCls('no')}" data-s1z="no" type="button" ${locked ? 'disabled' : ''}>不能</button>
          </div>
        </div>

        <div id="s1-zero-demo" class="u1l5-op-anim num-font" style="${st >= 9 ? '' : 'display:none;'}" aria-label="同时乘0无意义演示">
          <span id="s1-z-64" class="u1l5-op-num u1v-tok">64</span>
          <span class="u1l5-op-sym">÷</span>
          <span id="s1-z-32" class="u1l5-op-num u1v-tok">32</span>
          <span class="u1l5-op-sym">＝</span>
          <span class="u1l5-op-num">2</span>

          <div class="u1l5-op-link is-on">
            <span class="u1l5-op-dash"></span>
            <span id="s1-z-p1" class="u1l5-op-pill u1v-tok">×0</span>
            <span class="u1l5-op-arrow">↓</span>
          </div>
          <span></span>
          <div class="u1l5-op-link is-on">
            <span class="u1l5-op-dash"></span>
            <span id="s1-z-p2" class="u1l5-op-pill u1v-tok">×0</span>
            <span class="u1l5-op-arrow">↓</span>
          </div>
          <span></span>
          <span></span>

          <span id="s1-z-b0" class="u1l5-op-num u1v-tok">0</span>
          <span class="u1l5-op-sym">÷</span>
          <span id="s1-z-d0" class="u1l5-op-num is-red u1v-tok">0</span>
          <span class="u1l5-op-sym">＝</span>
          <span id="s1-z-q" class="u1l5-op-num is-red u1v-tok">?</span>

          <div id="s1-z-note" class="u1l5-z-note u1v-tok">0 不能作除数（同时 ×0 或 ÷0 均无意义）</div>
        </div>
      </section>
    `;
  }

  function renderStep2Body() {
    const v = local.s2Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s2Checked);
    const curMode = PV_MODES.find((m) => m.id === local.s2Mode) || PV_MODES[0];
    const exp = { a: '12', b: '40' };
    const pulseKey = local.s2Phase2Open ? findPulseKey(['a', 'b'], v, exp, checked, locked) : null;
    const showVoice = Boolean(local.narrationActive || local.explained[2]);

    const pvLabels = ['百', '十', '个'];
    const pairsHtml = [0, 1, 2, 3].map((pi) => `
      <div id="s2-pair-${pi}" class="duo-pv-pair">
        <span class="duo-pv-bead"></span>
        <span class="duo-pv-bead"></span>
      </div>
    `).join('');

    const abacusOpen = Boolean(local.s2AbacusExpanded);

    return `
      <h1 class="duo-prompt-stem">观察计数器中计数单位的变化，理解为什么商不变，再用划 0 简算完成下面两题。</h1>

      <div class="duo-stage" style="gap:10px;">
        <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:9px;padding:12px 13px;">
          ${voiceRowHtml(showVoice)}

          ${local.s2Phase2Open && !abacusOpen ? `
            <div class="u1l5-pv-recap-bar">
              <span class="u1l5-pv-recap-txt num-font">✦ 计数单位：8÷2 ＝ 80÷20 ＝ 800÷200 ＝ 4</span>
              <button id="btn-s2-toggle-abacus" class="u1l5-pv-toggle-btn" type="button">展开回顾</button>
            </div>
          ` : ''}

          <div id="s2-pv-collapsible" class="u1l5-pv-collapsible ${abacusOpen ? '' : 'is-collapsed'}" style="display:flex;flex-direction:column;gap:9px;">
            <div id="s2-pv-tabs" class="duo-pv-tabs">
              ${PV_MODES.map((m) => `
                <button id="s2-tab-${m.id}" class="duo-pv-tab num-font ${local.s2Mode === m.id ? 'active' : ''}" data-pvm="${m.id}" type="button">${m.expr}</button>
              `).join('')}
            </div>

            <div class="u1l5-pv-stage" aria-label="计数单位珠子分组">
              ${pvLabels.map((lb, idx) => `
                <div ${idx === curMode.colIdx ? 'id="s2-abacus-lit"' : ''} class="u1l5-pv-col ${idx === curMode.colIdx ? 'is-lit' : ''}">
                  <div class="u1l5-pv-rod"></div>
                  <span class="duo-pv-label">${lb}</span>
                </div>
              `).join('')}
              <div id="s2-pv-glider" class="u1l5-pv-glider" data-pos="${curMode.id}">
                ${pairsHtml}
              </div>
            </div>

            <div id="s2-pv-desc" class="duo-vdiv-note" style="color:#1B3B63;font-weight:700;">${curMode.desc}</div>

            <div class="u1l5-pv-qstrip num-font">
              <div class="u1l5-pv-qchip ${local.s2Mode === 'ones' ? 'is-cur' : ''}" data-qchip="ones">8÷2＝<span id="s2-qstrip-4a" class="u1v-tok" style="padding:0 3px;">4</span></div>
              <div class="u1l5-pv-qchip ${local.s2Mode === 'tens' ? 'is-cur' : ''}" data-qchip="tens">80÷20＝<span id="s2-qstrip-4b" class="u1v-tok" style="padding:0 3px;">4</span></div>
              <div class="u1l5-pv-qchip ${local.s2Mode === 'hundreds' ? 'is-cur' : ''}" data-qchip="hundreds">800÷200＝<span id="s2-qstrip-4c" class="u1v-tok" style="padding:0 3px;">4</span></div>
            </div>

            ${local.s2Phase2Open ? `
              <div style="display:flex;justify-content:flex-end;">
                <button id="btn-s2-toggle-abacus" class="u1l5-pv-toggle-btn" type="button">收起计数器</button>
              </div>
            ` : ''}
          </div>
        </section>

        ${local.s2Phase2Open ? `
          <div class="u1l5-p2-wrap">
            <div id="s2-card-a" class="duo-dual-card u1l5-card-hl" style="flex-direction:column;align-items:stretch;gap:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
                <div class="duo-dual-label num-font" style="font-size:19px;">
                  <span id="s2-num-a1" class="u1v-tok" style="padding:1px 2px;"><span id="s2-pre-a1" class="u1v-tok" style="padding:0 1px;">48</span><span id="s2-cut-a1" class="u1l5-cut0 ${local.s2SlashA ? 'is-slashed' : ''}">00</span></span> ÷ <span id="s2-num-a2" class="u1v-tok" style="padding:1px 2px;"><span id="s2-pre-a2" class="u1v-tok" style="padding:0 1px;">4</span><span id="s2-cut-a2" class="u1l5-cut0 ${local.s2SlashA ? 'is-slashed' : ''}">00</span></span> ＝
                </div>
                <button id="s2-b-a" class="${ds06BoxCls({ key: 'a', val: v.a, exp: '12', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-sm' })}" data-s2k="a" type="button" ${locked ? 'disabled' : ''}>${v.a || '?'}</button>
              </div>
              <div id="s2-sub-a" class="u1l5-simp-sub num-font" style="${locked && local.s2SlashA ? '' : 'display:none;'}">48 ÷ 4 ＝ 12</div>
            </div>

            <div id="s2-card-b" class="duo-dual-card u1l5-card-hl" style="flex-direction:column;align-items:stretch;gap:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
                <div class="duo-dual-label num-font" style="font-size:19px;">
                  <span id="s2-num-b1" class="u1v-tok" style="padding:1px 2px;"><span id="s2-pre-b1" class="u1v-tok" style="padding:0 1px;">240</span><span id="s2-cut-b1" class="u1l5-cut0 ${local.s2SlashB ? 'is-slashed' : ''}">0</span></span> ÷ <span id="s2-num-b2" class="u1v-tok" style="padding:1px 2px;"><span id="s2-pre-b2" class="u1v-tok" style="padding:0 1px;">6</span><span id="s2-cut-b2" class="u1l5-cut0 ${local.s2SlashB ? 'is-slashed' : ''}">0</span></span> ＝
                </div>
                <button id="s2-b-b" class="${ds06BoxCls({ key: 'b', val: v.b, exp: '40', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-sm' })}" data-s2k="b" type="button" ${locked ? 'disabled' : ''}>${v.b || '?'}</button>
              </div>
              <div id="s2-sub-b" class="u1l5-simp-sub num-font" style="${locked && local.s2SlashB ? '' : 'display:none;'}">240 ÷ 6 ＝ 40</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderStep3Body() {
    const v = local.s3Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s3Checked);
    const exp = { v1: '12', v2: '2', v3: '4800' };
    const pulseKey = findPulseKey(['v1', 'v2', 'v3'], v, exp, checked, locked);
    const showVoice = Boolean(local.narrationActive || local.explained[3]);

    return `
      <h1 class="duo-prompt-stem">已知 480 ÷ 40 = 12，直接根据商不变的规律填一填。</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:11px;">
        ${voiceRowHtml(showVoice)}

        <div id="s3-ref" class="u1l5-ref-bar">
          <span class="u1l5-ref-label">基准算式</span>
          <span class="u1l5-ref-eq num-font"><span id="s3-ref-480" class="u1v-tok">480</span> ÷ <span id="s3-ref-40" class="u1v-tok">40</span> ＝ <span id="s3-ref-12" class="u1v-tok">12</span></span>
        </div>

        <div id="s3-r1" class="duo-method-card u1l5-card-hl" style="margin:0;">
          <div class="duo-method-body num-font" style="font-size:18px;display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
            <span>(1)</span>
            <span id="s3-r1-48" class="u1v-tok">48</span>
            <span>÷</span>
            <span id="s3-r1-4" class="u1v-tok">4</span>
            <span>＝</span>
            <button id="s3-b-v1" class="${ds06BoxCls({ key: 'v1', val: v.v1, exp: '12', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-sm' })}" data-s3k="v1" type="button" ${locked ? 'disabled' : ''}>${v.v1 || '?'}</button>
          </div>
        </div>

        <div id="s3-r2" class="duo-method-card u1l5-card-hl" style="margin:0;">
          <div class="duo-method-body num-font" style="font-size:16.5px;display:flex;align-items:center;gap:3px;flex-wrap:wrap;">
            <span>(2) (<span id="s3-r2-480" class="u1v-tok" style="padding:0 2px;">480</span> × <span id="s3-r2-x2" class="u1v-tok" style="padding:0 2px;">2</span>) ÷ (<span id="s3-r2-40" class="u1v-tok" style="padding:0 2px;">40</span> ×</span>
            <button id="s3-b-v2" class="${ds06BoxCls({ key: 'v2', val: v.v2, exp: '2', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s3k="v2" type="button" ${locked ? 'disabled' : ''}>${v.v2 || '?'}</button>
            <span>) ＝ <span id="s3-r2-12" class="u1v-tok" style="padding:0 2px;">12</span></span>
          </div>
        </div>

        <div id="s3-r3" class="duo-method-card u1l5-card-hl" style="margin:0;">
          <div class="duo-method-body num-font" style="font-size:18px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            <span>(3)</span>
            <button id="s3-b-v3" class="${ds06BoxCls({ key: 'v3', val: v.v3, exp: '4800', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-sm' })}" data-s3k="v3" type="button" style="min-width:68px;" ${locked ? 'disabled' : ''}>${v.v3 || '?'}</button>
            <span>÷</span>
            <span id="s3-r3-400" class="u1v-tok">400</span>
            <span>＝</span>
            <span id="s3-r3-12" class="u1v-tok">12</span>
          </div>
        </div>
      </section>
    `;
  }

  function renderStep4Body() {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s4Checked);
    const showVoice = Boolean(local.narrationActive || local.explained[4]);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    if (!locked && !checked && (local.s4FocusSlot === null || local.s4FocusSlot < 0 || slots[local.s4FocusSlot])) {
      const nextEmpty = slots.findIndex((s) => !s);
      local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
    }

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && !locked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button id="s4-slot-${idx}" class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    return `
      <h1 class="duo-prompt-stem">把商不变的规律和简算要点补充完整</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:14px;">
        ${voiceRowHtml(showVoice)}

        <div class="duo-summary-card" style="margin:0;border:none;padding:2px 0;background:transparent;">
          <div id="s4-item-1" class="duo-summary-item u1l5-card-hl" style="border-radius:10px;padding:6px 4px;">
            <span class="duo-summary-num">1</span>被除数和除数同时乘或除以${renderSlot(0)}（${renderSlot(1)}），商${renderSlot(2)}。
          </div>
          <div id="s4-item-2" class="duo-summary-item u1l5-card-hl" style="border-radius:10px;padding:6px 4px;">
            <span class="duo-summary-num">2</span>当被除数和除数末尾都有 0 时，可以同时划去${renderSlot(3)}的 0，商不变。
          </div>
        </div>

        <div class="duo-word-bank" style="padding-top:4px;border-top:1px solid #EFE6D4;">
          ${SUMMARY_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-chip="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderStep5Body() {
    const v = local.s5Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s5Checked);
    const order = QUICK_ITEMS.map((it) => it.id);
    const expMap = Object.fromEntries(QUICK_ITEMS.map((it) => [it.id, it.ans]));
    const pulseKey = findPulseKey(order, v, expMap, checked, locked);
    const showVoice = Boolean(local.narrationActive || local.explained[5]);

    return `
      <h1 class="duo-prompt-stem">用商不变的规律，直接写出下面 4 道题的得数。</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:10px;">
        ${voiceRowHtml(showVoice)}

        <div class="duo-adjust-grid">
          ${QUICK_ITEMS.map((it) => {
            const sl = Boolean(local.s5Slash[it.id]);
            return `
              <div id="s5-card-${it.id}" class="duo-adjust-item u1l5-card-hl" style="padding:13px 10px;gap:9px;">
                <div class="num-font" style="font-size:17px;font-weight:900;color:#26374E;">
                  <span id="s5-num-${it.id}-a" class="u1v-tok" style="padding:1px 2px;"><span id="s5-pre-${it.id}-a" class="u1v-tok" style="padding:0 1px;">${it.preA}</span><span id="s5-cut-${it.id}-a" class="u1l5-cut0 ${sl ? 'is-slashed' : ''}">${it.cutA}</span></span> ÷ <span id="s5-num-${it.id}-b" class="u1v-tok" style="padding:1px 2px;"><span id="s5-pre-${it.id}-b" class="u1v-tok" style="padding:0 1px;">${it.preB}</span><span id="s5-cut-${it.id}-b" class="u1l5-cut0 ${sl ? 'is-slashed' : ''}">${it.cutB}</span></span> ＝
                </div>
                <button id="s5-b-${it.id}" class="${ds06BoxCls({ key: it.id, val: v[it.id], exp: it.ans, checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-sm' })}" data-s5k="${it.id}" type="button" ${locked ? 'disabled' : ''}>${v[it.id] || '?'}</button>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderStep6Body() {
    const p = local.s6Picks;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s6Checked);
    const showVoice = Boolean(local.narrationActive || local.explained[6]);

    const btnCls = (key, val, ans) => {
      const parts = ['u1v-choice-btn', 'num-font'];
      if (checked && p[key] === val) parts.push(val === ans ? 'is-correct' : 'is-wrong');
      else if (p[key] === val) parts.push('is-selected');
      return parts.join(' ');
    };

    const a1 = local.s6Anim1 || 0;
    const a2 = local.s6Anim2 || 0;
    const show45 = a2 >= 3 && !local.s6Anim2ErrMode;

    return `
      <h1 class="duo-prompt-stem">仔细思考，为下面 2 道题选出正确答案。</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:12px;">
        ${voiceRowHtml(showVoice)}

        <div id="s6-card-1" class="duo-method-card" style="margin:0;">
          <div class="duo-method-body" style="font-size:15px;font-weight:800;color:#26374E;margin-bottom:9px;">
            (1) 已知 <span id="s6-ab9" class="u1v-tok num-font" style="padding:0 3px;">a ÷ b ＝ 9</span>，如果 <span id="s6-a" class="u1v-tok num-font" style="padding:0 3px;">a</span> 和 <span id="s6-b" class="u1v-tok num-font" style="padding:0 3px;">b</span> 同时除以 <span id="s6-div3" class="u1v-tok num-font" style="padding:0 3px;">3</span>，商是：
          </div>
          <div class="u1l4-num-choices" style="margin-top:0;">
            ${['9', '3', '27'].map((opt) => `
              <button id="s6-opt1-${opt}" class="${btnCls('p1', opt, '9')}" data-s6p="p1" data-s6v="${opt}" type="button" ${locked ? 'disabled' : ''}>${opt}</button>
            `).join('')}
          </div>

          <div id="s6-anim-1" class="u1l5-op-anim num-font" style="${a1 >= 1 ? '' : 'display:none;'}" aria-label="a÷b=9 商不变对应变化图">
            <span class="u1l5-op-role">被除数</span><span></span><span class="u1l5-op-role">除数</span><span></span><span class="u1l5-op-role" style="color:#1B6D4E;">商</span>

            <span id="s6-a1-a" class="u1l5-op-num is-blue u1v-tok">a</span>
            <span class="u1l5-op-sym">÷</span>
            <span id="s6-a1-b" class="u1l5-op-num is-blue u1v-tok">b</span>
            <span class="u1l5-op-sym">＝</span>
            <span id="s6-a1-9" class="u1l5-op-num ${a1 >= 4 ? 'is-green' : ''} u1v-tok">9</span>

            <div id="s6-a1-link1" class="u1l5-op-link ${a1 >= 2 ? 'is-on' : ''}">
              <span class="u1l5-op-dash"></span>
              <span id="s6-a1-p1" class="u1l5-op-pill u1v-tok">÷3</span>
              <span class="u1l5-op-arrow">↓</span>
            </div>
            <span></span>
            <div id="s6-a1-link2" class="u1l5-op-link ${a1 >= 3 ? 'is-on' : ''}">
              <span class="u1l5-op-dash"></span>
              <span id="s6-a1-p2" class="u1l5-op-pill u1v-tok">÷3</span>
              <span class="u1l5-op-arrow">↓</span>
            </div>
            <span></span>
            <div id="s6-a1-link3" class="u1l5-op-link ${a1 >= 4 ? 'is-on' : ''}">
              <span class="u1l5-op-dash is-green"></span>
            </div>

            <span id="s6-a1-bot1" class="u1l5-op-num is-blue u1l5-op-bot ${a1 >= 2 ? 'is-on' : ''}" style="font-size:14.5px;padding:2px 6px;">(a÷3)</span>
            <span id="s6-a1-sym1" class="u1l5-op-sym u1l5-op-bot ${a1 >= 2 ? 'is-on' : ''}">÷</span>
            <span id="s6-a1-bot2" class="u1l5-op-num is-blue u1l5-op-bot ${a1 >= 3 ? 'is-on' : ''}" style="font-size:14.5px;padding:2px 6px;">(b÷3)</span>
            <span id="s6-a1-sym2" class="u1l5-op-sym u1l5-op-bot ${a1 >= 3 ? 'is-on' : ''}">＝</span>
            <span id="s6-a1-bot3" class="u1l5-op-num is-green u1v-tok u1l5-op-bot ${a1 >= 4 ? 'is-on' : ''}">9</span>
          </div>
        </div>

        <div id="s6-card-2" class="duo-method-card" style="margin:0;">
          <div class="duo-method-body" style="font-size:15px;font-weight:800;color:#26374E;margin-bottom:9px;">
            (2) <span id="s6-600" class="u1v-tok num-font" style="padding:0 3px;">600</span> ÷ <span id="s6-15" class="u1v-tok num-font" style="padding:0 3px;">15</span> ＝ <span id="s6-40" class="u1v-tok num-font" style="padding:0 3px;">40</span>，若被除数变成 <span id="s6-1800" class="u1v-tok num-font" style="padding:0 3px;">1800</span>，要使商不变，除数应变成：
          </div>
          <div class="u1l4-num-choices" style="margin-top:0;">
            ${['5', '15', '45'].map((opt) => `
              <button id="s6-opt2-${opt}" class="${btnCls('p2', opt, '45')}" data-s6p="p2" data-s6v="${opt}" type="button" ${locked ? 'disabled' : ''}>${opt}</button>
            `).join('')}
          </div>

          <div id="s6-anim-2" class="u1l5-op-anim num-font" style="${a2 >= 1 ? '' : 'display:none;'}" aria-label="600÷15=40 商不变对应变化图">
            <span id="s6-a2-600" class="u1l5-op-num u1v-tok">600</span>
            <span class="u1l5-op-sym">÷</span>
            <span id="s6-a2-15" class="u1l5-op-num u1v-tok">15</span>
            <span class="u1l5-op-sym">＝</span>
            <span id="s6-a2-40" class="u1l5-op-num ${a2 >= 4 ? 'is-green' : ''} u1v-tok">40</span>

            <div id="s6-a2-link1" class="u1l5-op-link ${a2 >= 2 ? 'is-on' : ''}">
              <span class="u1l5-op-dash"></span>
              <span id="s6-a2-p1" class="u1l5-op-pill u1v-tok">×3</span>
              <span class="u1l5-op-arrow">↓</span>
            </div>
            <span></span>
            <div id="s6-a2-link2" class="u1l5-op-link ${a2 >= 3 ? 'is-on' : ''}">
              <span class="u1l5-op-dash"></span>
              <span id="s6-a2-p2" class="u1l5-op-pill u1v-tok">×3</span>
              <span class="u1l5-op-arrow">↓</span>
            </div>
            <span></span>
            <div id="s6-a2-link3" class="u1l5-op-link ${a2 >= 4 ? 'is-on' : ''}">
              <span class="u1l5-op-dash is-green"></span>
            </div>

            <span id="s6-a2-bot1" class="u1l5-op-num u1v-tok u1l5-op-bot ${a2 >= 2 ? 'is-on' : ''}">1800</span>
            <span id="s6-a2-sym1" class="u1l5-op-sym u1l5-op-bot ${a2 >= 2 ? 'is-on' : ''}">÷</span>
            <span id="s6-a2-bot2" class="u1l5-op-num ${show45 ? 'is-green' : 'is-q'} u1v-tok u1l5-op-bot ${a2 >= 2 ? 'is-on' : ''}">${show45 ? '45' : '?'}</span>
            <span id="s6-a2-sym2" class="u1l5-op-sym u1l5-op-bot ${a2 >= 2 ? 'is-on' : ''}">＝</span>
            <span id="s6-a2-bot3" class="u1l5-op-num ${a2 >= 4 ? 'is-green' : ''} u1v-tok u1l5-op-bot ${a2 >= 2 ? 'is-on' : ''}">40</span>
          </div>
        </div>
      </section>
    `;
  }

  function renderStep7Body() {
    const v = local.s7Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s7Checked);
    const pulseKey = findPulseKey(['len'], v, { len: '50' }, checked, locked);
    const showVoice = Boolean(local.narrationActive || local.explained[7]);
    const segsHtml = Array.from({ length: 10 }, () => '<div class="u1l5-wire-seg"></div>').join('');

    return `
      <h1 class="duo-prompt-stem">剪下一段 5 米长的铁丝，称得重 250 克；又把一整捆同样的铁丝放上电子秤，称得重 2500 克。这捆铁丝大约有多少米？</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:8px;padding:10px 12px;">
        ${voiceRowHtml(showVoice)}

        ${local.s7ShowDiagram ? `
          <div id="s7-wire-stage" class="u1l5-wire-stage" data-stage="${local.s7Stage}" aria-label="铁丝重量与长度倍数关系示意图">
            <div class="u1l5-wire-top-full">
              <div id="s7-wire-2500g" class="u1l5-wire-top-lbl num-font u1v-tok">整捆重 2500 克</div>
              <div class="u1l5-wire-bracket-top"></div>
            </div>

            <div class="u1l5-wire-top-unit">
              <div id="s7-wire-250g" class="u1l5-wire-unit-tag num-font">
                <span>250克</span>
                <span class="u1l5-wire-unit-tick"></span>
              </div>
            </div>

            <div class="u1l5-wire-track-shell">
              <div class="u1l5-wire-bar">${segsHtml}</div>
            </div>

            <div class="u1l5-wire-bot-unit num-font"><span id="s7-wire-5m" class="u1v-tok" style="padding:0 3px;">5米</span></div>

            <div class="u1l5-wire-bot-full">
              <div class="u1l5-wire-bracket-bot"></div>
              <div id="s7-wire-bot-lbl" class="u1l5-wire-bot-lbl num-font u1v-tok">共 50 米</div>
            </div>

            <div class="u1l5-wire-eqs num-font">
              <span id="s7-wire-eq1" class="u1l5-wire-eq is-blue"><span id="s7-eq1-2500" class="u1v-tok">2500</span> ÷ <span id="s7-eq1-250" class="u1v-tok">250</span> ＝ <span id="s7-eq1-10" class="u1v-tok">10</span>(倍)</span>
              <span id="s7-wire-eq2" class="u1l5-wire-eq is-green"><span id="s7-eq2-5" class="u1v-tok">5</span> × <span id="s7-eq2-10" class="u1v-tok">10</span> ＝ <span id="s7-eq2-50" class="u1v-tok">50</span>(米)</span>
            </div>
          </div>
        ` : ''}

        <div style="display:flex;align-items:center;justify-content:center;gap:8px;padding:2px 4px;">
          <span class="f2-int-txt">这捆铁丝大约有</span>
          <button id="s7-b-len" class="${ds06BoxCls({ key: 'len', val: v.len, exp: '50', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-sm' })}" data-s7k="len" type="button" style="min-width:64px;" ${locked ? 'disabled' : ''}>${v.len || '?'}</button>
          <span class="f2-int-txt">米</span>
        </div>
      </section>
    `;
  }

  function renderStep8Body() {
    const v = local.s8Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.s8Checked);
    const exp = { d: '9', a: '90', b: '5', ans: '18' };
    const pulseKey = findPulseKey(['d', 'a', 'b', 'ans'], v, exp, checked, locked);
    const showVoice = Boolean(local.narrationActive || local.explained[8]);

    return `
      <h1 class="duo-prompt-stem">照样子利用“商不变的规律”，把下面的除法变简单再算出得数。</h1>

      <section class="u1v-card is-white" style="display:flex;flex-direction:column;gap:11px;">
        ${voiceRowHtml(showVoice)}

        <div class="duo-split-live num-font" style="margin:0;">
          <div class="duo-split-line is-lit"><span>例：630 ÷ 42 ＝ (630 ÷ 7) ÷ (42 ÷ 7) ＝ 90 ÷ 6 ＝ 15</span></div>
        </div>

        <div class="duo-method-card" style="margin:0;">
          <div class="duo-method-head">
            <span class="duo-method-title num-font">计算：<span id="s8-orig-a" class="u1v-tok">810</span> ÷ <span id="s8-orig-b" class="u1v-tok">45</span></span>
          </div>
          <div class="duo-method-body num-font" style="font-size:16.5px;display:flex;flex-direction:column;gap:10px;padding-top:4px;">
            <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
              <span>＝</span>
              <span id="s8-expr-a" class="u1v-tok">(<span id="s8-e-810" class="u1v-tok" style="padding:0 2px;">810</span> ÷ <span id="s8-div9a" class="u1v-tok" style="padding:0 2px;">9</span>)</span>
              <span>÷</span>
              <span id="s8-expr-b" class="u1v-tok" style="gap:3px;">(<span id="s8-e-45" class="u1v-tok" style="padding:0 2px;">45</span> ÷ <button id="s8-b-d" class="${ds06BoxCls({ key: 'd', val: v.d, exp: '9', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s8k="d" type="button" ${locked ? 'disabled' : ''}>${v.d || '?'}</button>)</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span>＝</span>
              <button id="s8-b-a" class="${ds06BoxCls({ key: 'a', val: v.a, exp: '90', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s8k="a" type="button" style="min-width:52px;" ${locked ? 'disabled' : ''}>${v.a || '?'}</button>
              <span>÷</span>
              <button id="s8-b-b" class="${ds06BoxCls({ key: 'b', val: v.b, exp: '5', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s8k="b" type="button" ${locked ? 'disabled' : ''}>${v.b || '?'}</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span>＝</span>
              <button id="s8-b-ans" class="${ds06BoxCls({ key: 'ans', val: v.ans, exp: '18', checked, activeKey: local.activeBlankKey, pulseKey, extra: 'is-compact' })}" data-s8k="ans" type="button" style="min-width:56px;" ${locked ? 'disabled' : ''}>${v.ans || '?'}</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // ==================== INTERACTION BINDING ====================

  function syncCtaState() {
    const cta = container.querySelector('#btn-u1v-cta');
    if (!cta) return;
    const locked = Boolean(local.feedback?.ok);
    const ready = isStepReady();
    if (locked) {
      cta.disabled = false;
      cta.className = 'duo-cta-btn is-ok';
      cta.textContent = local.step === TOTAL_STEPS - 1 ? '查看本课总结' : '继续';
    } else {
      cta.disabled = !ready;
      cta.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
      cta.textContent = '检查';
    }
  }

  function bindKeypadGroup(mainEl, { attr, valsObj, checkedField, expMap }) {
    mainEl.querySelectorAll(`[${attr}]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok) return;
        audio.tap();
        const key = btn.getAttribute(attr);
        const wasWrong = Boolean(local[checkedField]) && String(valsObj[key] || '').trim() !== expMap[key];
        local.activeBlankKey = key;
        local.feedback = null;
        render();
        const freshBtn = container.querySelector(`[${attr}="${key}"]`);
        keypad.open({
          value: valsObj[key],
          replaceNext: wasWrong,
          allowX: false,
          anchorEl: freshBtn,
          onChange: (val) => {
            valsObj[key] = val;
            if (!local.dirtyKeys) local.dirtyKeys = {};
            local.dirtyKeys[key] = true;
            const cur = container.querySelector(`[${attr}="${key}"]`);
            if (cur) {
              cur.textContent = val || '?';
              cur.classList.remove('is-wrong', 'is-correct', 'is-frac-pulse');
              cur.classList.add('is-active');
            }
            syncCtaState();
          },
          onSubmit: () => {
            local.activeBlankKey = null;
            keypad.close();
            render();
          },
          onClose: () => {
            if (local.activeBlankKey === key) {
              local.activeBlankKey = null;
              render();
            }
          }
        });
      });
    });
  }

  function bindStepInteractions(mainEl) {
    // Voice pill + Skip button
    mainEl.querySelector('#btn-u1v-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      if (typeof replayHandler === 'function') {
        replayHandler();
      } else {
        // Default replay for current step if restored from draft
        const replayMap = [playEx1Ok, playEx2Ok, playEx3Ok, playEx4Ok, playKnOk, playPr1Ok, playPr2Ok, () => playPr3WireAnim({ withLead: false }), playPr4Ok];
        replayMap[local.step]?.();
      }
    });

    mainEl.querySelector('#btn-u1v-skip')?.addEventListener('click', () => {
      audio.tap();
      narrationSync.stop();
      clearVoiceHl();
      local.narrationActive = false;
      local.narrationMode = 'ended';
      local.narrationSubtitle = '';
      if (typeof skipHandler === 'function') {
        skipHandler();
      } else {
        syncVoicePillDom();
      }
    });

    const locked = Boolean(local.feedback?.ok);
    const s = local.step;

    if (s === 0) {
      bindKeypadGroup(mainEl, { attr: 'data-s0k', valsObj: local.s0Vals, checkedField: 's0Checked', expMap: { m1: '20', m2: '20' } });
      mainEl.querySelectorAll('[data-s0r]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          audio.tap();
          keypad.close();
          local.activeBlankKey = null;
          local.s0Rule = btn.dataset.s0r;
          local.s0Checked = false;
          local.feedback = null;
          render();
        });
      });
    } else if (s === 1) {
      bindKeypadGroup(mainEl, { attr: 'data-s1k', valsObj: local.s1Vals, checkedField: 's1Checked', expMap: { d1: '2', d2: '4', d3: '4' } });
      mainEl.querySelectorAll('[data-s1z]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          audio.tap();
          keypad.close();
          local.activeBlankKey = null;
          local.s1Zero = btn.dataset.s1z;
          local.s1Checked = false;
          local.feedback = null;
          render();
        });
      });
    } else if (s === 2) {
      mainEl.querySelector('#btn-s2-toggle-abacus')?.addEventListener('click', () => {
        audio.tap();
        keypad.close();
        local.activeBlankKey = null;
        local.s2AbacusExpanded = !local.s2AbacusExpanded;
        render();
      });
      mainEl.querySelectorAll('[data-pvm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.tap();
          keypad.close();
          local.activeBlankKey = null;
          playEx3Abacus(btn.dataset.pvm);
        });
      });
      bindKeypadGroup(mainEl, { attr: 'data-s2k', valsObj: local.s2Vals, checkedField: 's2Checked', expMap: { a: '12', b: '40' } });
    } else if (s === 3) {
      bindKeypadGroup(mainEl, { attr: 'data-s3k', valsObj: local.s3Vals, checkedField: 's3Checked', expMap: { v1: '12', v2: '2', v3: '4800' } });
    } else if (s === 4) {
      mainEl.querySelectorAll('[data-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          const idx = Number(btn.dataset.slot);
          audio.tap();
          local.s4Checked = false;
          local.feedback = null;
          if (local.s4Slots[idx]) local.s4Slots[idx] = null;
          local.s4FocusSlot = idx;
          render();
        });
      });
      mainEl.querySelectorAll('[data-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          audio.tap();
          local.s4Checked = false;
          local.feedback = null;
          const cid = btn.dataset.chip;
          let targetIdx = local.s4FocusSlot;
          if (targetIdx == null || targetIdx < 0 || local.s4Slots[targetIdx]) {
            targetIdx = local.s4Slots.findIndex((x) => !x);
          }
          if (targetIdx >= 0) {
            local.s4Slots[targetIdx] = cid;
            const nextEmpty = local.s4Slots.findIndex((x) => !x);
            local.s4FocusSlot = nextEmpty >= 0 ? nextEmpty : -1;
            render();
          }
        });
      });
    } else if (s === 5) {
      const expMap = Object.fromEntries(QUICK_ITEMS.map((it) => [it.id, it.ans]));
      bindKeypadGroup(mainEl, { attr: 'data-s5k', valsObj: local.s5Vals, checkedField: 's5Checked', expMap });
    } else if (s === 6) {
      mainEl.querySelectorAll('[data-s6p]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          audio.tap();
          local.s6Picks[btn.dataset.s6p] = btn.dataset.s6v;
          local.s6Checked = false;
          local.feedback = null;
          render();
        });
      });
    } else if (s === 7) {
      bindKeypadGroup(mainEl, { attr: 'data-s7k', valsObj: local.s7Vals, checkedField: 's7Checked', expMap: { len: '50' } });
    } else if (s === 8) {
      bindKeypadGroup(mainEl, { attr: 'data-s8k', valsObj: local.s8Vals, checkedField: 's8Checked', expMap: { d: '9', a: '90', b: '5', ans: '18' } });
    }
  }

  // ==================== OUTRO & VICTORY ====================

  function renderOutro() {
    cleanupActive();
    outroCtrl = mountDivision5Outro(container, {
      god: 'zeus',
      unitLabel: '第一单元 · 第 5 课',
      lessonTitle: '找规律',
      sceneTitle: '今天的数学发现',
      finishLabel: '完成本课',
      soundEnabled: Boolean(state.soundEnabled),
      alreadyCompletedOnce: Boolean(local.outroCompletedOnce),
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
  }

  function renderVictory() {
    cleanupActive();
    const earnedEnergy = local.challengeSolved ? 30 : 20;
    renderVictoryScreen(container, {
      badgeKey: 'spark',
      kickerText: '第 05 课通关 · 《找规律》勋章已点亮',
      studentName: state.studentName,
      subText: '《找规律》学例题 · 理知识 · 做练习 9 关全通',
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
    clearLessonDraft('t01-l5');
    clearActiveLessonId();
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't01',
      lessonId: 't01-l5',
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
    clearLessonDraft('t01-l5');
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
      lessonSub: '第5课 · 找规律',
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
    session.persist();

    // Auto-start Phase 1 3-rod abacus smooth-glide demo on fresh entry to Step 2
    if (isNewStep && !locked && s === 2 && !local.s2AbacusDone) {
      playEx3AutoDemo();
    }
  }

  const session = createLessonSession({
    lessonId: 't01-l5',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    optionalSteps: [TOTAL_STEPS - 1],
    local,
    stepLabels: [
      '学例题 1 · 同时乘商不变',
      '学例题 2 · 同时除与零除外',
      '学例题 3 · 计数单位与划 0',
      '学例题 4 · 480÷40 变形推导',
      '理知识 · 总结商不变规律',
      '做练习 1 · 划 0 快速口算',
      '做练习 2 · 商不变辨析选一选',
      '做练习 3 · 一捆铁丝有多长',
      '做练习 4 · 简便计算 810÷45'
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
}
