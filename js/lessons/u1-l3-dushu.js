// 第一单元《整数除法（二）》· 第 3 课《读书计划》（雷霆圣殿 · 宙斯守护，t01-l3）
// 严格遵循 2026-12-29 11:37 定稿重组方案（4例题 + 1理知识 + 3练习 = 8关）+ 《奥林匹斯数学冒险 · 样式规范 V1.5》：
// - 学例题1 (176 ÷ 22)：纯语音＋竖式动态演示，学会把除数看成整十数试商并回到原除数验证
// - 学例题2 (243 ÷ 27)：初商偏小（余27=除数27），不提前剧透方向，引导在商原位改9并完成竖式
// - 学例题3 (153 ÷ 22)：初商偏大（154 > 153，绝不产生负余数），引导在商原位改6并完成竖式
// - 学例题4 (562 ÷ 69 = 8……10)：原除数验算二选一 + 69×8=552 → +10=562 → 10<69 同步演示
// - 理知识 (400 ÷ 58 试商6)：三选一判断（调大 / 调小 / 不调整），理解初商合适时不必强行调整
// - 做练习1 (195 ÷ 33 → 385 ÷ 47)：独立判断调商方向，一次只展示一个竖式，原位修改
// - 做练习2 (310 ÷ 37)：一格一数字独立竖式 + 单字自动跳转 + 3步精准错题辅导
// - 做练习3 (2□5 ÷ 33)：逆向推理多选（4、5）+ 数轴范围与 33×8=264 边界动画解释

import { audio } from '../audio.js?v=252';
import { createLessonSession } from '../lesson-session.js?v=265';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=235';
import { keypad } from '../keypad.js?v=265';
import {
  renderLessonShell,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=265';
import { narrationSync } from '../narration-sync.js?v=235';
import { mountDivision3Outro } from '../lesson-outro.js?v=266';
import { T01_L3_AUDIO } from '../t01-l3-audio-manifest.js?v=266';
import { renderLongDivision } from '../long-division.js?v=266';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 2;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">把除数看成整十数试商（176 ÷ 22）</span>',
  '★ 知识点 2：<span class="kp-text-gold">试商后的调整（243 ÷ 27）</span>',
  '★ 知识点 2：<span class="kp-text-gold">试商后的调整（153 ÷ 22）</span>',
  '★ 知识点 3：<span class="kp-text-gold">用原除数验算（562 ÷ 69）</span>',
  '★ 理知识：<span class="kp-text-gold">初商一定要调整吗？（400 ÷ 58）</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">独立判断调商方向 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">用竖式计算 310 ÷ 37 ★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">逆向推理挑战（2□5 ÷ 33）★★★</span>'
];

const CUE_TEXT = {
  ex1_ok: '妙想有一本一百七十六页的书，每天读二十二页，几天能读完？二十二接近二十，先把二十二看成二十，一百七十六里面最多有八个二十，先试商八。再用原来的除数二十二乘八，等于一百七十六，正好除尽，八天可以读完。',
  ex2_intro: '把二十七看成三十，先试商八。八乘二十七等于二百一十六，还剩二十七页。剩下的二十七页还能再读一天，商应该改成几呢？',
  ex2_err: '剩下的二十七页正好还能再读一天，说明原来的商八偏小了，应该把商调大成几呢？',
  ex2_ok: '把商调大成九。九乘二十七等于二百四十三，相减得零，正好九天读完。',
  ex3_intro: '把二十二看成二十，先试商七。七乘二十二等于一百五十四，比一百五十三还大，商应该改成几呢？',
  ex3_err: '二十二乘七等于一百五十四，已经超过一百五十三了，说明商七太大了，应该把商调小成几呢？',
  ex3_ok: '把商调小成六。六乘二十二等于一百三十二，一百五十三减一百三十二，余数是二十一。',
  ex4_ok: '试商时可以把六十九看成七十，验算时必须用原除数六十九。六十九乘八等于五百五十二，再加上余数十，正好等于五百六十二。而且余数十比除数六十九小，说明计算正确。',
  kn_err: '看一看余数五十二和除数五十八，五十二比五十八小，还能再分出一组吗？',
  kn_ok: '五十二比五十八小，不能再分一组，所以商六是合适的，不需要调整。',
  pr1_err_big: '三十三乘六等于一百九十八，比一百九十五大，商六偏大了，再想一想应该改成几？',
  pr1_err_small: '余数五十六比除数四十七还大，说明商七偏小了，应该把商调大成几？',
  pr2_err_q_small: '三十七接近四十，先试商七，三十七乘七等于二百五十九，还剩五十一，比三十七大，所以商要调大成几呢？',
  pr2_err_q_big: '三十七乘九等于三百三十三，超过三百一十了，商九太大了，应该调小成几呢？',
  pr2_err_prod: '商八已经对了，再仔细算一算，八乘三十七等于多少？',
  pr2_err_rem: '乘积二百九十六算对了，再算一算三百一十减二百九十六，余数是多少？',
  pr3_err1: '把三十三看成三十，初商是八，被除数在二百四十和二百七十之间，可能是二百四十五、二百五十五或二百六十五。',
  pr3_err2: '商八偏大，说明被除数要比三十三乘八，也就是二百六十四小。比一比哪几个数比二百六十四小呢？',
  pr3_ok: '三十乘八等于二百四十，三十乘九等于二百七十，所以初商八时，被除数可能是二百四十五、二百五十五、二百六十五。三十三乘八等于二百六十四。二百四十五和二百五十五都小于二百六十四，试商八偏大；二百六十五不符合条件。所以方框里可以填四或五。',
  outro_full: '今天我们学会了把除数看成整十数来试商。商大了就调小，商小了就调大，合适就保持不变。最后用原除数验证计算结果。下一课，我们将学习商是两位数时，怎样连续试商。'
};

// PR2 (310 ÷ 37 = 8 …… 14): 6 single-digit boxes in exact pen-and-paper writing order
const PR2_KEYS = ['pr2Q', 'pr2P1', 'pr2P2', 'pr2P3', 'pr2R1', 'pr2R2'];
const PR2_EXP = {
  pr2Q: '8',
  pr2P1: '2', pr2P2: '9', pr2P3: '6',
  pr2R1: '1', pr2R2: '4'
};
const PR2_STEPS = [
  { id: 1, keys: ['pr2Q'], tip: '试商调商' },
  { id: 2, keys: ['pr2P1', 'pr2P2', 'pr2P3'], tip: '算 8 × 37' },
  { id: 3, keys: ['pr2R1', 'pr2R2'], tip: '算 310 − 296' }
];

function cueObj(id, extra = {}) {
  const meta = T01_L3_AUDIO[id] || {};
  return {
    id,
    text: extra.text || CUE_TEXT[id] || '',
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
    narrationNotice: '',
    explained: {},
    outroCompletedOnce: false,

    // Step 0: EX1 (176 ÷ 22 pure demo)
    ex1Stage: 0, // 0=base, 1=22->20, 2=q8 blue, 3=176+line, 4=q8 green + 0

    // Step 1: EX2 (243 ÷ 27 adjust up)
    ex2Stage: 0, // 0=base, 1=27->30, 2=q8, 3=216+line, 4=rem 27 + div 27 hl, 5=editable q8 box
    ex2IntroDone: false,
    ex2Q: '',
    ex2Wrong: false,
    ex2OkStage: 0, // 0=none, 1=q9 green, 2=243, 3=rem 0

    // Step 2: EX3 (153 ÷ 22 adjust down)
    ex3Stage: 0, // 0=base, 1=22->20, 2=q7, 3=154 red > 153, 4=editable q7 box
    ex3IntroDone: false,
    ex3Q: '',
    ex3Wrong: false,
    ex3OkStage: 0, // 0=none, 1=q6 green, 2=132+line, 3=rem 21

    // Step 3: EX4 (562 ÷ 69 = 8...10 verification 2-choice)
    ex4Pick: '', // 'orig' | 'est'
    ex4Stage: 0, // 0=none, 1=69×8=552, 2=552+10=562, 3=10<69

    // Step 4: KN (400 ÷ 58, trial 6 -> 不调整)
    knPick: '', // 'up' | 'down' | 'keep'
    knWrongCount: 0,
    knWrongPick: '',
    knStage: 0, // 0=none, 1=52<58, 2=keep ok

    // Step 5: PR1 (195÷33 -> 5, then 385÷47 -> 8, one at a time!)
    pr1Sub: 0, // 0=195÷33, 1=385÷47
    pr1Q0: '',
    pr1Q0Solved: false,
    pr1Q0Wrong: false,
    pr1Q1: '',
    pr1Q1Solved: false,
    pr1Q1Wrong: false,
    pr1ErrCue: '',

    // Step 6: PR2 (310 ÷ 37 = 8...14, 6 single-digit boxes + 3-step error tutor)
    pr2Q: '',
    pr2P1: '', pr2P2: '', pr2P3: '',
    pr2R1: '', pr2R2: '',
    pr2Checked: false,
    pr2TutorStep: 0, // 0=normal, 1=q, 2=prod, 3=rem
    pr2ErrCue: '',
    pr2TryMode: '', // 'small' | 'big'

    // Step 7: PR3 (2□5 ÷ 33 multi-select 4 & 5 + range animation)
    pr3Picks: [], // array of digit strings e.g. ['4', '5']
    pr3WrongCount: 0,
    pr3ErrStage: 0, // 0=none, 1=240..270 (245/255/265), 2=33×8=264
    pr3ErrCue: '',
    pr3OkStage: 0 // 0=none, 1=240..270, 2=245/255/265, 3=33×8=264, 4=check 245/255✓ & 265✗
  };
}

export function mountUnit1Lesson3Dushu(container, ctx) {
  const { state, onBack, onComplete, directLessonStep = null } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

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
    container.querySelectorAll(selector).forEach((el) => {
      el.classList.remove('u1v-sync-flash');
      void el.offsetWidth;
      el.classList.add('u1v-sync-flash');
    });
  }

  function finishLesson() {
    cleanupActive();
    keypad.close();
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    clearLessonDraft('t01-l3');
    clearActiveLessonId();
    onComplete({
      templeId: 't01',
      lessonId: 't01-l3',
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
    clearLessonDraft('t01-l3');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    lastEnteredStep = -1;
    session.persist();
    render();
  }

  const session = createLessonSession({
    lessonId: 't01-l3',
    totalSteps: TOTAL_STEPS,
    phaseCounts: [4, 1, 3],
    stepLabels: [
      '试商176÷22', '调大243÷27', '调小153÷22', '竖式验算',
      '初商判断', '调商实战', '笔算310÷37', '逆向推理'
    ],
    local,
    directLessonStep,
    onRender: () => {
      cleanupActive();
      keypad.close();
      local.activeBlankKey = null;
      lastEnteredStep = -1;
      render();
    },
    onRestart: restartLesson,
    onVictory: () => {
      cleanupActive();
      keypad.close();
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
    clearLessonDraft('t01-l3');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    if (directLessonStep !== null) local.step = directLessonStep;
  } else if (directLessonStep !== null) {
    local.phase = 'lesson';
  }

  function openNotes() {
    narrationSync.pause();
    openNotesDialog('读书计划', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">把除数看成整十数试商与调商</div>
        <div>• <strong>商太大</strong>（乘积超过被除数）→ <strong>调小</strong>；</div>
        <div>• <strong>商太小</strong>（余数大于或等于除数）→ <strong>调大</strong>；</div>
        <div>• <strong>商合适</strong>（余数比除数小）→ <strong>保持不调整</strong>。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">用原除数计算和验算</div>
        <div>• 估计值只用来帮助试商，实际计算和验算（<strong>原除数 × 商 ＋ 余数 ＝ 被除数</strong>）必须使用原除数。</div>
      </div>
    `);
    const obs = new MutationObserver(() => {
      if (!document.querySelector('#modal-root:not(.hidden)')) {
        obs.disconnect();
        narrationSync.resume();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true });
  }

  function recordResult(stepIdx, ok) {
    if (local.scoredSteps[stepIdx] === undefined) {
      local.scoredSteps[stepIdx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(stepIdx, ok);
  }

  function refreshVoicePillOnly() {
    const pill = container.querySelector('#btn-u1v-voice');
    const ico = container.querySelector('#u1v-voice-ico');
    const lbl = container.querySelector('#u1v-voice-lbl');
    const fbBar = container.querySelector('#u1v-fallback-bar');
    if (pill && ico && lbl) {
      const playingLike = local.narrationMode === 'playing' || (local.narrationActive && local.narrationMode !== 'blocked');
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
        lbl.textContent = '重听';
      }
    }
    if (fbBar) {
      const show = (local.narrationMode === 'fallback' || local.narrationMode === 'silent') && (local.narrationSubtitle || local.narrationNotice);
      fbBar.style.display = show ? 'block' : 'none';
      const nEl = fbBar.querySelector('.f2-fb-notice');
      const tEl = fbBar.querySelector('.f2-fb-text');
      if (nEl) nEl.textContent = local.narrationNotice || '';
      if (tEl) tEl.textContent = local.narrationSubtitle || '';
    }
    const skipBtn = container.querySelector('#btn-u1v-skip');
    if (skipBtn) skipBtn.style.display = local.narrationActive ? '' : 'none';
    const cta = container.querySelector('#btn-u1v-cta');
    if (cta && local.narrationActive && local.narrationMode === 'blocked') {
      cta.disabled = false;
      cta.className = 'duo-cta-btn is-ready';
      cta.textContent = '▶ 点击播放讲解';
    }
  }

  function renderVoicePillHtml(stepIdx) {
    const show = local.narrationActive
      || (Boolean(local.explained[stepIdx]) && stepIdx !== 5 && stepIdx !== 6)
      || (stepIdx === 1 && (local.ex2IntroDone || local.ex2Wrong))
      || (stepIdx === 2 && (local.ex3IntroDone || local.ex3Wrong))
      || (stepIdx === 4 && local.knWrongCount > 0)
      || (stepIdx === 5 && !local.feedback?.ok && Boolean(local.pr1ErrCue))
      || (stepIdx === 6 && !local.feedback?.ok && Boolean(local.pr2ErrCue))
      || (stepIdx === 7 && Boolean(local.pr3ErrCue));
    if (!show) return '';
    const playingLike = local.narrationMode === 'playing' || (local.narrationActive && local.narrationMode !== 'blocked');
    const isBlocked = local.narrationMode === 'blocked';
    return `
      <div class="u1v-voice-row">
        <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${playingLike ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-u1v-voice">
          <span id="u1v-voice-ico">${local.narrationMode === 'playing' ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (playingLike ? '✦' : (isBlocked ? '▶' : '↺'))}</span>
          <span id="u1v-voice-lbl">${local.narrationMode === 'playing' ? '正在解说' : (playingLike ? '图文讲解' : (isBlocked ? '点击播讲解' : '重听'))}</span>
        </button>
        ${local.narrationActive ? `<button type="button" class="u1v-skip-btn" id="btn-u1v-skip">跳过</button>` : ''}
      </div>
    `;
  }

  function skipVoice(stepIdx) {
    narrationSync.stop();
    stopAnimState(animState);
    local.narrationActive = false;
    local.narrationMode = 'ended';
    if (stepIdx === 0) {
      local.ex1Stage = 4;
      local.explained[0] = true;
      local.feedback = { ok: true };
      recordResult(0, true);
    } else if (stepIdx === 1) {
      if (local.feedback?.ok) {
        local.ex2OkStage = 3;
        local.explained[1] = true;
      } else {
        local.ex2Stage = 5;
        local.ex2IntroDone = true;
      }
    } else if (stepIdx === 2) {
      if (local.feedback?.ok) {
        local.ex3OkStage = 3;
        local.explained[2] = true;
      } else {
        local.ex3Stage = 4;
        local.ex3IntroDone = true;
      }
    } else if (stepIdx === 3 && local.feedback?.ok) {
      local.ex4Stage = 3;
      local.explained[3] = true;
    } else if (stepIdx === 4 && local.feedback?.ok) {
      local.knStage = 2;
      local.explained[4] = true;
    } else if (stepIdx === 7 && local.feedback?.ok) {
      local.pr3OkStage = 4;
      local.explained[7] = true;
    }
    session.persist();
    render();
  }

  function runVoice(cues, { onDone, preDelayMs = 60 } = {}) {
    narrationSync.stop();
    stopAnimState(animState);
    local.narrationActive = true;
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    render();
    narrationSync.run({
      cues,
      soundEnabled: Boolean(state.soundEnabled),
      preDelayMs,
      onCueStart: (cue) => {
        local.narrationSubtitle = cue.text || '';
        refreshVoicePillOnly();
      },
      onStateChange: ({ mode, notice }) => {
        local.narrationMode = mode;
        local.narrationNotice = notice || '';
        refreshVoicePillOnly();
      },
      onComplete: () => {
        local.narrationActive = false;
        local.narrationMode = 'ended';
        onDone?.();
        render();
      }
    });
  }

  function playStepVoice(stepIdx, extra = '') {
    // Step 0: EX1 176 ÷ 22 pure animation
    if (stepIdx === 0) {
      local.ex1Stage = 0;
      runVoice([cueObj('ex1_ok', {
        subCues: [
          { atSec: 0.10, fn: () => flashEl('#l3-ex1-stem') },
          { atSec: 5.53, fn: () => { local.ex1Stage = 1; render(); flashEl('#ex1-est, #ex1-div'); } },
          { atSec: 12.37, fn: () => { local.ex1Stage = 2; render(); flashEl('#ex1-q8'); } },
          { atSec: 14.84, fn: () => { local.ex1Stage = 3; render(); flashEl('#ex1-div, #ex1-q8, #ex1-p1, #ex1-p7, #ex1-p6'); } },
          { atSec: 17.28, fn: () => { local.ex1Stage = 4; render(); flashEl('#ex1-q8, #ex1-rem0'); } }
        ]
      })], {
        preDelayMs: 320,
        onDone: () => {
          local.ex1Stage = 4;
          local.explained[0] = true;
          local.feedback = { ok: true };
          recordResult(0, true);
          session.persist();
        }
      });
      return;
    }

    // Step 1: EX2 243 ÷ 27 (intro -> wait for child to change 8 to 9 -> ok completion!)
    if (stepIdx === 1) {
      if (local.feedback?.ok) {
        local.ex2OkStage = 1;
        runVoice([cueObj('ex2_ok', {
          subCues: [
            { atSec: 0.10, fn: () => flashEl('#ex2-q9') },
            { atSec: 2.02, fn: () => flashEl('#ex2-q9, #ex2-div') },
            { atSec: 3.36, fn: () => { local.ex2OkStage = 2; render(); flashEl('#ex2-p2, #ex2-p4, #ex2-p3'); } },
            { atSec: 4.88, fn: () => { local.ex2OkStage = 3; render(); flashEl('#ex2-rem0'); } }
          ]
        })], {
          onDone: () => {
            local.ex2OkStage = 3;
            local.explained[1] = true;
            session.persist();
          }
        });
      } else if (extra === 'ex2_err' || (local.ex2Wrong && extra !== 'ex2_intro')) {
        local.ex2Stage = 5;
        local.ex2IntroDone = true;
        runVoice([cueObj('ex2_err', {
          subCues: [
            { atSec: 0.60, fn: () => flashEl('#ex2-div, #ex2-rem-row') },
            { atSec: 4.00, fn: () => flashEl('[data-blank="ex2Q"]') }
          ]
        })]);
      } else {
        local.ex2Stage = 0;
        runVoice([cueObj('ex2_intro', {
          subCues: [
            { atSec: 0.30, fn: () => { local.ex2Stage = 1; render(); flashEl('#ex2-est, #ex2-div'); } },
            { atSec: 2.13, fn: () => { local.ex2Stage = 2; render(); flashEl('#ex2-q8-pre'); } },
            { atSec: 4.88, fn: () => { local.ex2Stage = 3; render(); flashEl('#ex2-p216-a, #ex2-p216-b, #ex2-p216-c'); } },
            { atSec: 6.32, fn: () => { local.ex2Stage = 4; render(); flashEl('#ex2-div, #ex2-rem-row'); } },
            { atSec: 10.13, fn: () => { local.ex2Stage = 5; local.ex2IntroDone = true; render(); flashEl('[data-blank="ex2Q"]'); } }
          ]
        })], {
          preDelayMs: 280,
          onDone: () => {
            local.ex2Stage = 5;
            local.ex2IntroDone = true;
            session.persist();
          }
        });
      }
      return;
    }

    // Step 2: EX3 153 ÷ 22 (intro -> wait for child to change 7 to 6 -> ok completion!)
    if (stepIdx === 2) {
      if (local.feedback?.ok) {
        local.ex3OkStage = 1;
        runVoice([cueObj('ex3_ok', {
          subCues: [
            { atSec: 0.10, fn: () => flashEl('#ex3-q6') },
            { atSec: 1.98, fn: () => flashEl('#ex3-q6, #ex3-div') },
            { atSec: 3.39, fn: () => { local.ex3OkStage = 2; render(); flashEl('#ex3-p1, #ex3-p3, #ex3-p2'); } },
            { atSec: 6.71, fn: () => { local.ex3OkStage = 3; render(); flashEl('#ex3-r2, #ex3-r1'); } }
          ]
        })], {
          onDone: () => {
            local.ex3OkStage = 3;
            local.explained[2] = true;
            session.persist();
          }
        });
      } else if (extra === 'ex3_err' || (local.ex3Wrong && extra !== 'ex3_intro')) {
        local.ex3Stage = 4;
        local.ex3IntroDone = true;
        runVoice([cueObj('ex3_err', {
          subCues: [
            { atSec: 1.56, fn: () => flashEl('#ex3-over-row') },
            { atSec: 3.24, fn: () => flashEl('#ex3-d1, #ex3-d5, #ex3-d3') },
            { atSec: 4.97, fn: () => flashEl('[data-blank="ex3Q"]') }
          ]
        })]);
      } else {
        local.ex3Stage = 0;
        runVoice([cueObj('ex3_intro', {
          subCues: [
            { atSec: 0.31, fn: () => { local.ex3Stage = 1; render(); flashEl('#ex3-est, #ex3-div'); } },
            { atSec: 2.04, fn: () => { local.ex3Stage = 2; render(); flashEl('#ex3-q7-pre'); } },
            { atSec: 4.74, fn: () => { local.ex3Stage = 3; render(); flashEl('#ex3-over-row'); } },
            { atSec: 5.99, fn: () => flashEl('#ex3-d1, #ex3-d5, #ex3-d3, #ex3-over-row') },
            { atSec: 7.27, fn: () => { local.ex3Stage = 4; local.ex3IntroDone = true; render(); flashEl('[data-blank="ex3Q"]'); } }
          ]
        })], {
          preDelayMs: 280,
          onDone: () => {
            local.ex3Stage = 4;
            local.ex3IntroDone = true;
            session.persist();
          }
        });
      }
      return;
    }

    // Step 3: EX4 562 ÷ 69 = 8...10 verification
    if (stepIdx === 3) {
      local.ex4Stage = 0;
      runVoice([cueObj('ex4_ok', {
        subCues: [
          { atSec: 4.10, fn: () => flashEl('[data-ex4-opt="orig"]') },
          { atSec: 6.04, fn: () => { local.ex4Stage = 1; render(); flashEl('#ex4-v1-a, #ex4-v1-b, #ex4-v1-res'); } },
          { atSec: 8.52, fn: () => { local.ex4Stage = 2; render(); flashEl('#ex4-v2-rem, #ex4-v2-res'); } },
          { atSec: 12.59, fn: () => { local.ex4Stage = 3; render(); flashEl('#ex4-v3-rem'); } }
        ]
      })], {
        onDone: () => {
          local.ex4Stage = 3;
          local.explained[3] = true;
          session.persist();
        }
      });
      return;
    }

    // Step 4: KN 400 ÷ 58 (trial 6 -> 不调整)
    if (stepIdx === 4) {
      if (local.feedback?.ok) {
        local.knStage = 0;
        runVoice([cueObj('kn_ok', {
          subCues: [
            { atSec: 0.10, fn: () => { local.knStage = 1; render(); flashEl('#kn-r5, #kn-r2'); } },
            { atSec: 0.78, fn: () => flashEl('#kn-div') },
            { atSec: 3.55, fn: () => { local.knStage = 2; render(); flashEl('#kn-q6, #kn-ok-pill'); } }
          ]
        })], {
          onDone: () => {
            local.knStage = 2;
            local.explained[4] = true;
            session.persist();
          }
        });
      } else {
        runVoice([cueObj('kn_err', {
          subCues: [
            { atSec: 1.13, fn: () => flashEl('#kn-r5, #kn-r2') },
            { atSec: 2.07, fn: () => flashEl('#kn-div') },
            { atSec: 2.80, fn: () => flashEl('#kn-r5, #kn-r2, #kn-div') }
          ]
        })]);
      }
      return;
    }

    // Step 5: PR1 error voices
    if (stepIdx === 5) {
      const cid = extra || local.pr1ErrCue;
      if (!cid) return;
      local.pr1ErrCue = cid;
      if (cid === 'pr1_err_big') {
        runVoice([cueObj('pr1_err_big', {
          subCues: [
            { atSec: 1.50, fn: () => flashEl('#pr1-over-row') },
            { atSec: 2.80, fn: () => flashEl('#pr1-d1, #pr1-d9, #pr1-d5') },
            { atSec: 3.98, fn: () => flashEl('[data-blank="pr1Q0"]') }
          ]
        })]);
      } else {
        runVoice([cueObj('pr1_err_small', {
          subCues: [
            { atSec: 0.54, fn: () => flashEl('#pr1-rem-row') },
            { atSec: 1.51, fn: () => flashEl('#pr1-div2') },
            { atSec: 3.20, fn: () => flashEl('[data-blank="pr1Q1"]') }
          ]
        })]);
      }
      return;
    }

    // Step 6: PR2 310 ÷ 37 error tutoring
    if (stepIdx === 6) {
      const cid = extra || local.pr2ErrCue;
      if (!cid) return;
      local.pr2ErrCue = cid;
      runVoice([cueObj(cid, {
        subCues: [
          {
            atSec: 0.15,
            fn: () => {
              if (cid === 'pr2_err_q_small' || cid === 'pr2_err_q_big') {
                flashEl('#pr2-est, #pr2-try-card, [data-blank="pr2Q"]');
              } else if (cid === 'pr2_err_prod') {
                flashEl('[data-blank="pr2Q"], #pr2-div37');
              } else {
                flashEl('#pr2-d3, #pr2-d1, #pr2-d0, [data-blank="pr2P1"], [data-blank="pr2P2"], [data-blank="pr2P3"]');
              }
            }
          }
        ]
      })]);
      return;
    }

    // Step 7: PR3 2□5 ÷ 33 reverse reasoning
    if (stepIdx === 7) {
      if (local.feedback?.ok) {
        local.pr3OkStage = 1;
        runVoice([cueObj('pr3_ok', {
          subCues: [
            { atSec: 0.10, fn: () => { local.pr3OkStage = 1; render(); flashEl('#pr3-r-240, #pr3-r-270'); } },
            { atSec: 7.02, fn: () => { local.pr3OkStage = 2; render(); flashEl('#pr3-c-245, #pr3-c-255, #pr3-c-265'); } },
            { atSec: 10.76, fn: () => { local.pr3OkStage = 3; render(); flashEl('#pr3-bound-264'); } },
            { atSec: 13.68, fn: () => { local.pr3OkStage = 4; render(); flashEl('#pr3-c-245, #pr3-c-255'); } },
            { atSec: 18.59, fn: () => flashEl('#pr3-c-265') }
          ]
        })], {
          onDone: () => {
            local.pr3OkStage = 4;
            local.explained[7] = true;
            session.persist();
          }
        });
      } else {
        const cid = extra || local.pr3ErrCue || 'pr3_err1';
        local.pr3ErrCue = cid;
        runVoice([cueObj(cid, {
          subCues: [
            {
              atSec: 0.25,
              fn: () => flashEl(cid === 'pr3_err2' ? '#pr3-bound-264' : '#pr3-r-240, #pr3-r-270, #pr3-c-245, #pr3-c-255, #pr3-c-265')
            }
          ]
        })]);
      }
    }
  }

  function findFirstWrongPr2Step() {
    for (const st of PR2_STEPS) {
      const ok = st.keys.every((k) => String(local[k] || '').trim() === PR2_EXP[k]);
      if (!ok) return st.id;
    }
    return 0;
  }

  function openSinglePad(key, { maxLen = 1 } = {}) {
    if (local.feedback?.ok) return;
    if (local.narrationActive && !local.feedback?.ok) {
      narrationSync.stop();
      stopAnimState(animState);
      local.narrationActive = false;
      local.narrationMode = 'ended';
      if (local.step === 1) {
        local.ex2Stage = 5;
        local.ex2IntroDone = true;
      } else if (local.step === 2) {
        local.ex3Stage = 4;
        local.ex3IntroDone = true;
      }
    }
    local.activeBlankKey = key;
    render();
    const anchorEl = container.querySelector(`[data-blank="${key}"]`);
    keypad.open({
      value: String(local[key] || ''),
      maxLen,
      allowX: false,
      anchorEl,
      onChange: (val) => {
        local[key] = val;
        if (local.step === 1 && key === 'ex2Q') local.ex2Wrong = false;
        if (local.step === 2 && key === 'ex3Q') local.ex3Wrong = false;
        if (local.step === 5 && key === 'pr1Q0') local.pr1Q0Wrong = false;
        if (local.step === 5 && key === 'pr1Q1') local.pr1Q1Wrong = false;
        session.persist();
        render();
      },
      onSubmit: () => {
        local.activeBlankKey = null;
        keypad.close();
        if (local.step === 6 && local.pr2TutorStep > 0) {
          const curStep = PR2_STEPS.find((s) => s.id === local.pr2TutorStep);
          if (curStep && curStep.keys.every((k) => String(local[k] || '').trim() !== '')) {
            handleCheck(6);
            return;
          }
        }
        render();
      },
      onClose: () => {
        local.activeBlankKey = null;
        render();
      }
    });
  }

  function isStepReady(step) {
    if (local.feedback?.ok) return false;
    switch (step) {
      case 0: return false; // pure animation
      case 1: return local.ex2Stage >= 5 && Boolean(local.ex2Q.trim());
      case 2: return local.ex3Stage >= 4 && Boolean(local.ex3Q.trim());
      case 3: return Boolean(local.ex4Pick);
      case 4: return Boolean(local.knPick);
      case 5: {
        if (local.pr1Sub === 0) return Boolean(local.pr1Q0.trim());
        return Boolean(local.pr1Q1.trim());
      }
      case 6: {
        if (local.pr2TutorStep > 0) {
          const st = PR2_STEPS.find((s) => s.id === local.pr2TutorStep);
          return Boolean(st && st.keys.every((k) => String(local[k] || '').trim() !== ''));
        }
        return PR2_KEYS.every((k) => String(local[k] || '').trim() !== '');
      }
      case 7: return Array.isArray(local.pr3Picks) && local.pr3Picks.length > 0;
      default: return false;
    }
  }

  function handleCheck(step) {
    if (!isStepReady(step)) return;
    keypad.close();
    local.activeBlankKey = null;

    // Step 1: EX2 (243 ÷ 27 -> 9)
    if (step === 1) {
      if (local.ex2Q.trim() === '9') {
        cleanupActive();
        recordResult(1, true);
        audio.correct();
        local.ex2Wrong = false;
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(1);
      } else {
        audio.gentleWrong();
        local.ex2Wrong = true;
        local.feedback = { ok: false };
        session.persist();
        playStepVoice(1, 'ex2_err');
      }
      return;
    }

    // Step 2: EX3 (153 ÷ 22 -> 6)
    if (step === 2) {
      if (local.ex3Q.trim() === '6') {
        cleanupActive();
        recordResult(2, true);
        audio.correct();
        local.ex3Wrong = false;
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(2);
      } else {
        audio.gentleWrong();
        local.ex3Wrong = true;
        local.feedback = { ok: false };
        session.persist();
        playStepVoice(2, 'ex3_err');
      }
      return;
    }

    // Step 3: EX4 (562 ÷ 69 = 8...10 verification 2-choice: preserve wrong ✕ + reveal ✓ + play full walkthrough)
    if (step === 3) {
      cleanupActive();
      const isRight = local.ex4Pick === 'orig';
      if (isRight) {
        recordResult(3, true);
        audio.correct();
      } else {
        if (local.scoredSteps[3] === undefined) local.scoredSteps[3] = false;
        session.markStepResult(3, true);
        audio.gentleWrong();
      }
      local.feedback = { ok: true };
      session.persist();
      playStepVoice(3);
      return;
    }

    // Step 4: KN (400 ÷ 58 -> 不调整; 3-choice allows 1 guided retry, auto-reveals on 2nd miss so never deadlocks!)
    if (step === 4) {
      if (local.knPick === 'keep') {
        cleanupActive();
        recordResult(4, true);
        audio.correct();
        local.knWrongPick = '';
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(4);
      } else {
        local.knWrongCount = (local.knWrongCount || 0) + 1;
        local.knWrongPick = local.knPick;
        audio.gentleWrong();
        if (local.knWrongCount >= 2) {
          cleanupActive();
          if (local.scoredSteps[4] === undefined) local.scoredSteps[4] = false;
          session.markStepResult(4, true);
          local.feedback = { ok: true };
          session.persist();
          playStepVoice(4);
        } else {
          local.feedback = { ok: false };
          session.persist();
          playStepVoice(4);
        }
      }
      return;
    }

    // Step 5: PR1 (Sub 0: 195÷33 -> 5, Sub 1: 385÷47 -> 8)
    if (step === 5) {
      if (local.pr1Sub === 0) {
        if (local.pr1Q0.trim() === '5') {
          cleanupActive();
          audio.correct();
          local.pr1Q0Solved = true;
          local.pr1Q0Wrong = false;
          local.pr1ErrCue = '';
          session.persist();
          render();
          // Smoothly transition to 2nd vertical division after 1.0s
          const tId = setTimeout(() => {
            if (local.step !== 5 || local.pr1Sub !== 0) return;
            local.pr1Sub = 1;
            session.persist();
            render();
          }, 1000);
          animState.timers.push(tId);
        } else {
          audio.gentleWrong();
          local.pr1Q0Wrong = true;
          if (local.scoredSteps[5] === undefined) local.scoredSteps[5] = false;
          session.persist();
          playStepVoice(5, 'pr1_err_big');
        }
      } else {
        if (local.pr1Q1.trim() === '8') {
          cleanupActive();
          recordResult(5, true);
          audio.correct();
          local.pr1Q1Solved = true;
          local.pr1Q1Wrong = false;
          local.pr1ErrCue = '';
          local.explained[5] = true;
          local.feedback = { ok: true };
          session.persist();
          render();
        } else {
          audio.gentleWrong();
          local.pr1Q1Wrong = true;
          if (local.scoredSteps[5] === undefined) local.scoredSteps[5] = false;
          session.persist();
          playStepVoice(5, 'pr1_err_small');
        }
      }
      return;
    }

    // Step 6: PR2 (310 ÷ 37 = 8...14, 3-step guided error tutor)
    if (step === 6) {
      local.pr2Checked = true;
      const firstWrong = findFirstWrongPr2Step();
      if (firstWrong === 0) {
        cleanupActive();
        recordResult(6, true);
        audio.correct();
        local.feedback = { ok: true };
        local.pr2TutorStep = 0;
        local.pr2ErrCue = '';
        local.pr2TryMode = '';
        local.explained[6] = true;
        session.persist();
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
        render();
      } else {
        const prevStep = local.pr2TutorStep;
        if (prevStep > 0 && firstWrong > prevStep) {
          audio.correct();
        } else {
          audio.gentleWrong();
        }
        local.pr2TutorStep = firstWrong;
        local.feedback = { ok: false };
        let cid = 'pr2_err_rem';
        if (firstWrong === 1) {
          const qNum = Number(local.pr2Q);
          if (qNum > 8) {
            local.pr2TryMode = 'big';
            cid = 'pr2_err_q_big';
          } else {
            local.pr2TryMode = 'small';
            cid = 'pr2_err_q_small';
          }
        } else if (firstWrong === 2) {
          cid = 'pr2_err_prod';
        }
        session.persist();
        playStepVoice(6, cid);
      }
      return;
    }

    // Step 7: PR3 (2□5 ÷ 33 multi-select 4 & 5)
    if (step === 7) {
      const sorted = [...local.pr3Picks].sort().join(',');
      if (sorted === '4,5') {
        cleanupActive();
        recordResult(7, true);
        local.challengeSolved = true;
        audio.correct();
        local.pr3ErrCue = '';
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(7);
      } else {
        audio.gentleWrong();
        local.pr3WrongCount = (local.pr3WrongCount || 0) + 1;
        local.feedback = { ok: false };
        if (local.pr3WrongCount === 1) {
          local.pr3ErrStage = 1;
          session.persist();
          playStepVoice(7, 'pr3_err1');
        } else {
          local.pr3ErrStage = 2;
          session.persist();
          playStepVoice(7, 'pr3_err2');
        }
      }
    }
  }

  /* ========================================================================
     RENDER EACH STEP (100% Unified LongDivision + V1.5 Rules)
     ======================================================================== */
  function renderStepBody(step) {
    const locked = Boolean(local.feedback?.ok);

    // STEP 0 — 学例题1：176 ÷ 22（纯教学演示，无多余Tab与文字）
    if (step === 0) {
      const st = locked ? 4 : local.ex1Stage;
      const rows = [];
      if (st >= 3) {
        const pColor = st >= 4 ? '#26374E' : '#5996C9';
        rows.push({
          type: 'digits',
          cells: [
            { ch: '1', id: 'ex1-p1', color: pColor },
            { ch: '7', id: 'ex1-p7', color: pColor },
            { ch: '6', id: 'ex1-p6', color: pColor }
          ]
        });
        rows.push({ type: 'line' });
      }
      if (st >= 4) {
        rows.push({
          type: 'digits',
          cells: [null, null, { ch: '0', id: 'ex1-rem0', color: '#27966D' }]
        });
      }

      return `
        <h2 class="duo-prompt-stem" id="l3-ex1-stem">妙想有一本 176 页的书，每天读 22 页，几天能读完？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(0)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:6px 0 4px;">
            <div id="ex1-est" class="u1l3-est-badge u1v-tok num-font" style="visibility:${st >= 1 ? 'visible' : 'hidden'};">22 → 20</div>
            ${renderLongDivision({
              divisor: '22',
              divisorId: 'ex1-div',
              dividend: [
                { ch: '1' },
                { ch: '7' },
                { ch: '6' }
              ],
              quotient: [
                null,
                null,
                st >= 2 ? { ch: '8', id: 'ex1-q8', pill: st >= 4 ? 'green' : 'blue' } : null
              ],
              rows
            })}
          </div>
        </section>
      `;
    }

    // STEP 1 — 学例题2：243 ÷ 27（初商8偏小，余27=除数27，直接在原位改商9！）
    if (step === 1) {
      const st = locked ? 5 : local.ex2Stage;
      const okSt = local.explained[1] ? 3 : local.ex2OkStage;
      const showEditableQ = !locked && st >= 5;
      const qBlankCls = local.activeBlankKey === 'ex2Q'
        ? 'is-active'
        : (local.ex2Wrong ? 'is-wrong is-frac-pulse' : 'is-frac-pulse');

      const rows = [];
      if (locked) {
        if (okSt >= 2) {
          rows.push({
            type: 'digits',
            cells: [
              { ch: '2', id: 'ex2-p2', color: '#26374E' },
              { ch: '4', id: 'ex2-p4', color: '#26374E' },
              { ch: '3', id: 'ex2-p3', color: '#26374E' }
            ]
          });
          rows.push({ type: 'line' });
        }
        if (okSt >= 3) {
          rows.push({
            type: 'digits',
            cells: [null, null, { ch: '0', id: 'ex2-rem0', color: '#27966D' }]
          });
        }
      } else {
        if (st >= 3) {
          rows.push({
            type: 'digits',
            cells: [
              { ch: '2', id: 'ex2-p216-a', color: '#26374E' },
              { ch: '1', id: 'ex2-p216-b', color: '#26374E' },
              { ch: '6', id: 'ex2-p216-c', color: '#26374E' }
            ]
          });
          rows.push({ type: 'line' });
        }
        if (st >= 4) {
          rows.push({
            type: 'digits',
            rowId: 'ex2-rem-row',
            cells: [
              null,
              { ch: '2', pill: 'blue' },
              { ch: '7', pill: 'blue' }
            ]
          });
        }
      }

      return `
        <h2 class="duo-prompt-stem">笑笑有一本 243 页的书，每天读 27 页，几天能读完？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(1)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:6px 0 4px;">
            <div id="ex2-est" class="u1l3-est-badge u1v-tok num-font" style="visibility:${st >= 1 ? 'visible' : 'hidden'};">27 → 30</div>
            ${renderLongDivision({
              divisor: '27',
              divisorId: 'ex2-div',
              divisorPill: (!locked && st >= 4) ? 'blue' : '',
              dividend: [
                { ch: '2' },
                { ch: '4' },
                { ch: '3' }
              ],
              quotient: [
                null,
                null,
                locked
                  ? { ch: '9', id: 'ex2-q9', pill: 'green' }
                  : (showEditableQ
                    ? { type: 'blank', key: 'ex2Q', val: local.ex2Q || '8', cls: qBlankCls }
                    : (st >= 2 ? { ch: '8', id: 'ex2-q8-pre', pill: 'blue' } : null))
              ],
              rows
            })}
          </div>
        </section>
      `;
    }

    // STEP 2 — 学例题3：153 ÷ 22（初商7偏大，154>153 不做减法绝无负余数，直接在原位改商6！）
    if (step === 2) {
      const st = locked ? 4 : local.ex3Stage;
      const okSt = local.explained[2] ? 3 : local.ex3OkStage;
      const showEditableQ = !locked && st >= 4;
      const qBlankCls = local.activeBlankKey === 'ex3Q'
        ? 'is-active'
        : (local.ex3Wrong ? 'is-wrong is-frac-pulse' : 'is-frac-pulse');

      const rows = [];
      if (locked) {
        if (okSt >= 2) {
          rows.push({
            type: 'digits',
            cells: [
              { ch: '1', id: 'ex3-p1', color: '#26374E' },
              { ch: '3', id: 'ex3-p3', color: '#26374E' },
              { ch: '2', id: 'ex3-p2', color: '#26374E' }
            ]
          });
          rows.push({ type: 'line' });
        }
        if (okSt >= 3) {
          rows.push({
            type: 'digits',
            cells: [
              null,
              { ch: '2', id: 'ex3-r2', color: '#27966D' },
              { ch: '1', id: 'ex3-r1', color: '#27966D' }
            ]
          });
        }
      } else if (st >= 3) {
        rows.push({
          type: 'digits',
          rowId: 'ex3-over-row',
          pillBg: 'red',
          cells: [
            { ch: '1' },
            { ch: '5' },
            { ch: '4' }
          ]
        });
      }

      return `
        <h2 class="duo-prompt-stem">计算 153 ÷ 22 时，先试商 7。正确的商是几？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(2)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:6px 0 4px;">
            <div id="ex3-est" class="u1l3-est-badge u1v-tok num-font" style="visibility:${st >= 1 ? 'visible' : 'hidden'};">22 → 20</div>
            ${renderLongDivision({
              divisor: '22',
              divisorId: 'ex3-div',
              dividend: [
                { ch: '1', id: 'ex3-d1' },
                { ch: '5', id: 'ex3-d5' },
                { ch: '3', id: 'ex3-d3' }
              ],
              quotient: [
                null,
                null,
                locked
                  ? { ch: '6', id: 'ex3-q6', pill: 'green' }
                  : (showEditableQ
                    ? { type: 'blank', key: 'ex3Q', val: local.ex3Q || '7', cls: qBlankCls }
                    : (st >= 2 ? { ch: '7', id: 'ex3-q7-pre', pill: 'blue' } : null))
              ],
              rows
            })}
            ${(!locked && st >= 3) ? `
              <div class="num-font" style="margin-top:8px;font-size:14px;font-weight:900;color:#C2452D;">154 ＞ 153</div>
            ` : ''}
          </div>
        </section>
      `;
    }

    // STEP 3 — 学例题4：562 ÷ 69 = 8……10（用原除数验算，默认极简2选1 + 答后步步核验动画）
    if (step === 3) {
      const st = local.explained[3] ? 3 : local.ex4Stage;
      const pickedEstWrong = locked && local.ex4Pick === 'est';
      const clsOrig = locked ? 'is-correct' : (local.ex4Pick === 'orig' ? 'is-selected' : '');
      const clsEst = pickedEstWrong ? 'is-wrong' : (!locked && local.ex4Pick === 'est' ? 'is-selected' : '');

      return `
        <h2 class="duo-prompt-stem">562 ÷ 69 ＝ 8……10，哪一道算式可以用来验算？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(3)}

          <div style="display:flex;flex-direction:column;gap:9px;margin-top:4px;">
            <button type="button" class="u1v-choice-btn ${clsOrig} num-font" data-ex4-opt="orig" style="font-size:18px;font-weight:900;min-height:50px;" ${locked ? 'disabled' : ''}>
              ${locked ? '✓ ' : ''}69 × 8 ＋ 10
            </button>
            <button type="button" class="u1v-choice-btn ${clsEst} num-font" data-ex4-opt="est" style="font-size:18px;font-weight:900;min-height:50px;" ${locked ? 'disabled' : ''}>
              ${pickedEstWrong ? '✗ ' : ''}70 × 8 ＋ 10
            </button>
          </div>

          ${locked && st >= 1 ? `
            <div class="num-font" style="margin-top:12px;padding:12px 10px;border-radius:12px;background:#FAF6EE;border:1.4px solid #E5DAC5;display:flex;flex-direction:column;align-items:center;gap:7px;">
              <div style="font-size:16.5px;font-weight:900;color:#26374E;display:flex;align-items:center;gap:4px;">
                <span id="ex4-v1-a" class="u1v-tok" style="background:#E3F0FB;color:#2463A6;">69</span>
                <span>×</span>
                <span id="ex4-v1-b" class="u1v-tok" style="background:#E3F0FB;color:#2463A6;">8</span>
                <span>＝</span>
                <span id="ex4-v1-res" class="u1v-tok" style="color:#1B6D4E;">552</span>
              </div>
              ${st >= 2 ? `
                <div style="font-size:16.5px;font-weight:900;color:#26374E;display:flex;align-items:center;gap:4px;">
                  <span>552 ＋</span>
                  <span id="ex4-v2-rem" class="u1v-tok" style="background:#FBF1DF;color:#8A5828;">10</span>
                  <span>＝</span>
                  <span id="ex4-v2-res" class="u1v-tok" style="background:#E6F5EE;color:#1B6D4E;">562 ✓</span>
                </div>
              ` : ''}
              ${st >= 3 ? `
                <div id="ex4-v3-rem" class="u1v-tok" style="margin-top:2px;padding:3px 12px;border-radius:999px;background:#E6F5EE;border:1.2px solid #27966D;color:#1B6D4E;font-size:13px;font-weight:900;">
                  余数 10 ＜ 除数 69 ✓
                </div>
              ` : ''}
            </div>
          ` : ''}
        </section>
      `;
    }

    // STEP 4 — 理知识：400 ÷ 58 试商 6，需要怎样调整？（调大 / 调小 / 不调整）
    if (step === 4) {
      const st = local.explained[4] ? 2 : local.knStage;
      const showCompareHl = local.knWrongCount > 0 || st >= 1;
      const clsFor = (k) => {
        if (locked) {
          if (k === 'keep') return 'is-correct';
          if (local.knWrongPick === k) return 'is-wrong';
          return '';
        }
        if (local.knWrongPick === k && local.knPick === k) return 'is-wrong';
        return local.knPick === k ? 'is-selected' : '';
      };

      return `
        <h2 class="duo-prompt-stem">计算 400 ÷ 58 时，试商 6，需要怎样调整？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(4)}
          <div style="display:flex;flex-direction:column;align-items:center;padding:4px 0 12px;">
            ${renderLongDivision({
              divisor: '58',
              divisorId: 'kn-div',
              divisorPill: showCompareHl ? 'blue' : '',
              dividend: [
                { ch: '4' },
                { ch: '0' },
                { ch: '0' }
              ],
              quotient: [
                null,
                null,
                { ch: '6', id: 'kn-q6', pill: (locked && st >= 2) ? 'green' : '', color: (locked && st >= 2) ? '' : '#5996C9' }
              ],
              rows: [
                { type: 'digits', cells: [{ ch: '3' }, { ch: '4' }, { ch: '8' }] },
                { type: 'line' },
                {
                  type: 'digits',
                  cells: [
                    null,
                    { ch: '5', id: 'kn-r5', pill: showCompareHl ? 'tan' : '' },
                    { ch: '2', id: 'kn-r2', pill: showCompareHl ? 'tan' : '' }
                  ]
                }
              ]
            })}
            ${(locked && st >= 2) ? `
              <div id="kn-ok-pill" class="u1v-tok num-font" style="margin-top:10px;padding:3px 12px;border-radius:999px;background:#E6F5EE;border:1.2px solid #27966D;color:#1B6D4E;font-size:13px;font-weight:900;">
                52 ＜ 58 · 商 6 合适，不需要调整 ✓
              </div>
            ` : ''}
          </div>

          <div style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:8px;">
            <button type="button" class="u1v-choice-btn ${clsFor('up')}" data-kn-opt="up" style="min-height:44px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${locked && local.knWrongPick === 'up' ? '✗ ' : ''}调大</button>
            <button type="button" class="u1v-choice-btn ${clsFor('down')}" data-kn-opt="down" style="min-height:44px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${locked && local.knWrongPick === 'down' ? '✗ ' : ''}调小</button>
            <button type="button" class="u1v-choice-btn ${clsFor('keep')}" data-kn-opt="keep" style="min-height:44px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${locked ? '✓ ' : ''}不调整</button>
          </div>
        </section>
      `;
    }

    // STEP 5 — 做练习 1/3：195 ÷ 33 → 385 ÷ 47（独立判断调商方向，一次只展示 1 个竖式！）
    if (step === 5) {
      const sub = local.pr1Sub || 0;
      const isSub0 = sub === 0;
      const solved0 = local.pr1Q0Solved;
      const solved1 = locked || local.pr1Q1Solved;

      const q0Cls = local.activeBlankKey === 'pr1Q0'
        ? 'is-active'
        : (local.pr1Q0Wrong ? 'is-wrong is-frac-pulse' : 'is-frac-pulse');
      const q1Cls = local.activeBlankKey === 'pr1Q1'
        ? 'is-active'
        : (local.pr1Q1Wrong ? 'is-wrong is-frac-pulse' : 'is-frac-pulse');

      const rows0 = solved0
        ? [
            { type: 'digits', cells: [{ ch: '1' }, { ch: '6' }, { ch: '5' }] },
            { type: 'line' },
            { type: 'digits', cells: [null, { ch: '3', color: '#27966D' }, { ch: '0', color: '#27966D' }] }
          ]
        : [
            { type: 'digits', rowId: 'pr1-over-row', pillBg: 'red', cells: [{ ch: '1' }, { ch: '9' }, { ch: '8' }] }
          ];

      const rows1 = solved1
        ? [
            { type: 'digits', cells: [{ ch: '3' }, { ch: '7' }, { ch: '6' }] },
            { type: 'line' },
            { type: 'digits', cells: [null, null, { ch: '9', color: '#27966D' }] }
          ]
        : [
            { type: 'digits', cells: [{ ch: '3' }, { ch: '2' }, { ch: '9' }] },
            { type: 'line' },
            { type: 'digits', rowId: 'pr1-rem-row', cells: [null, { ch: '5', pill: 'blue' }, { ch: '6', pill: 'blue' }] }
          ];

      return `
        <h2 class="duo-prompt-stem">根据试商情况，把商改正确。</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
            <span class="num-font" style="padding:2px 10px;border-radius:999px;background:#FAF1DD;border:1px solid #DFCFAF;color:#7D6034;font-size:12px;font-weight:900;">
              第 ${isSub0 ? '1' : '2'} / 2 题
            </span>
            <div>${renderVoicePillHtml(5)}</div>
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;padding:4px 0 6px;">
            ${isSub0 ? `
              <div class="u1l3-est-badge num-font">33 → 30</div>
              ${renderLongDivision({
                divisor: '33',
                dividend: [{ ch: '1', id: 'pr1-d1' }, { ch: '9', id: 'pr1-d9' }, { ch: '5', id: 'pr1-d5' }],
                quotient: [
                  null,
                  null,
                  solved0
                    ? { ch: '5', pill: 'green' }
                    : { type: 'blank', key: 'pr1Q0', val: local.pr1Q0 || '6', cls: q0Cls }
                ],
                rows: rows0
              })}
              ${!solved0 ? `<div class="num-font" style="margin-top:8px;font-size:13.5px;font-weight:900;color:#C2452D;">198 ＞ 195</div>` : ''}
            ` : `
              <div class="u1l3-est-badge num-font">47 → 50</div>
              ${renderLongDivision({
                divisor: '47',
                divisorId: 'pr1-div2',
                divisorPill: !solved1 ? 'blue' : '',
                dividend: [{ ch: '3' }, { ch: '8' }, { ch: '5' }],
                quotient: [
                  null,
                  null,
                  solved1
                    ? { ch: '8', pill: 'green' }
                    : { type: 'blank', key: 'pr1Q1', val: local.pr1Q1 || '7', cls: q1Cls }
                ],
                rows: rows1
              })}
              ${!solved1 ? `<div class="num-font" style="margin-top:8px;font-size:13.5px;font-weight:900;color:#2463A6;">余数 56 ＞ 47</div>` : ''}
            `}
          </div>
        </section>
      `;
    }

    // STEP 6 — 做练习 2/3：310 ÷ 37（一格一数字独立竖式 + 单字自动跳转 + 3步错题辅导）
    if (step === 6) {
      const tutorStep = local.pr2TutorStep || 0;
      const curTutorObj = PR2_STEPS.find((s) => s.id === tutorStep) || null;
      const firstEmpty = PR2_KEYS.find((k) => !local[k]);

      const blankFor = (k, stepOrder) => {
        const owner = PR2_STEPS.find((s) => s.keys.includes(k));
        let cls = '';
        if (locked) {
          cls = 'is-correct';
        } else if (tutorStep > 0) {
          if (owner.id < tutorStep) {
            cls = 'is-correct';
          } else if (owner.id === tutorStep) {
            const isExactOk = String(local[k] || '').trim() === PR2_EXP[k];
            const firstBadInStep = owner.keys.find((x) => String(local[x] || '').trim() !== PR2_EXP[x]);
            if (local.activeBlankKey === k) cls = 'is-active';
            else if (isExactOk) cls = 'is-correct';
            else cls = `is-wrong ${k === firstBadInStep ? 'is-frac-pulse' : ''}`.trim();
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
        <h2 class="duo-prompt-stem">用竖式计算 310 ÷ 37。</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(6)}

          ${!locked && curTutorObj ? `
            <div class="b2-float-wrap" style="margin:0 0 8px;">
              <div class="b2-float-tip" style="--tip-arrow:50%;">
                <span class="b2-float-tag">第 ${curTutorObj.id} 步</span>
                <span class="b2-float-txt">${curTutorObj.tip}</span>
              </div>
            </div>
          ` : ''}

          <div style="display:flex;flex-direction:column;align-items:center;">
            ${!locked && tutorStep === 1 ? `<div id="pr2-est" class="u1l3-est-badge u1v-tok num-font">37 → 40</div>` : ''}
            ${renderLongDivision({
              divisor: '37',
              divisorId: 'pr2-div37',
              dividend: [
                { ch: '3', id: 'pr2-d3' },
                { ch: '1', id: 'pr2-d1' },
                { ch: '0', id: 'pr2-d0' }
              ],
              quotient: [null, null, blankFor('pr2Q', 1)],
              rows: [
                { type: 'digits', cells: [blankFor('pr2P1', 2), blankFor('pr2P2', 3), blankFor('pr2P3', 4)] },
                { type: 'line' },
                { type: 'digits', cells: [null, blankFor('pr2R1', 5), blankFor('pr2R2', 6)] }
              ]
            })}

            ${!locked && tutorStep === 1 && local.pr2TryMode ? `
              <div id="pr2-try-card" class="u1v-tok num-font" style="margin-top:10px;padding:7px 12px;border-radius:10px;background:#FAF6EE;border:1.4px solid #E5B477;font-size:13px;font-weight:900;color:#8A5828;">
                ${local.pr2TryMode === 'big'
                  ? '试商 9：37 × 9 ＝ 333 ＞ 310（商偏大）'
                  : '试商 7：37 × 7 ＝ 259，余 51 ＞ 37（商偏小）'}
              </div>
            ` : ''}
          </div>
        </section>
      `;
    }

    // STEP 7 — 做练习 3/3：2□5 ÷ 33（逆向推理多选 4、5 + 数轴范围与 264 边界动画！）
    const picks = Array.isArray(local.pr3Picks) ? local.pr3Picks : [];
    const sortedPicks = [...picks].sort();
    const boxDisplay = locked ? '4、5' : (sortedPicks.length ? sortedPicks.join('、') : '?');
    const rangeStage = locked ? (local.explained[7] ? 4 : local.pr3OkStage) : local.pr3ErrStage;
    const showRange = rangeStage >= 1;
    const showCands = locked ? rangeStage >= 2 : rangeStage >= 1;
    const showBound264 = locked ? rangeStage >= 3 : rangeStage >= 2;
    const showVerdict = locked && rangeStage >= 4;

    return `
      <h2 class="duo-prompt-stem">计算 2□5 ÷ 33，把 33 看成 30 来试商，初商 8，商偏大。□ 里可以填哪些数字？</h2>
      <section class="u1v-card is-white" style="padding:14px 12px;">
        ${renderVoicePillHtml(7)}

        <div class="num-font" style="display:flex;align-items:center;justify-content:center;gap:5px;font-size:23px;font-weight:900;color:#1A2B44;padding:4px 0 2px;">
          <span>2</span>
          <span style="min-width:40px;height:40px;padding:0 8px;border-radius:10px;border:2px solid ${locked ? '#27966D' : '#5996C9'};background:${locked ? '#E6F5EE' : '#EBF4FC'};color:${locked ? '#1B6D4E' : '#2463A6'};font-size:${boxDisplay.length > 1 ? '17px' : '21px'};display:inline-flex;align-items:center;justify-content:center;">${boxDisplay}</span>
          <span>5 ÷ 33</span>
        </div>
        ${!locked ? `<div style="text-align:center;font-size:12px;font-weight:800;color:#8D7E67;margin-top:2px;">点击下方数字选择（可多选）</div>` : ''}

        <div class="u1l3-digit-grid num-font">
          ${['2', '3', '4', '5', '6', '7'].map((d) => {
            const picked = picks.includes(d);
            const isAns = d === '4' || d === '5';
            let cls = '';
            if (locked) {
              cls = isAns ? 'is-correct' : '';
            } else if (picked) {
              cls = 'is-selected';
            }
            return `<button type="button" class="u1l3-digit-btn ${cls}" data-pr3-digit="${d}" ${locked ? 'disabled' : ''}>${locked && isAns ? `✓ ${d}` : d}</button>`;
          }).join('')}
        </div>

        ${showRange ? `
          <div class="num-font" style="margin-top:12px;padding:10px;border-radius:12px;background:#FAF6EE;border:1.4px solid #E5DAC5;display:flex;flex-direction:column;gap:7px;">
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:900;color:#2463A6;">
              <span id="pr3-r-240" class="u1v-tok" style="background:#E3F0FB;padding:2px 7px;">30 × 8 ＝ 240</span>
              <span style="color:#8D7E67;">───</span>
              <span id="pr3-r-270" class="u1v-tok" style="background:#E3F0FB;padding:2px 7px;">30 × 9 ＝ 270</span>
            </div>

            ${showCands ? `
              <div style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:6px;">
                ${[
                  { num: '245', id: 'pr3-c-245', ok: true },
                  { num: '255', id: 'pr3-c-255', ok: true },
                  { num: '265', id: 'pr3-c-265', ok: false }
                ].map((c) => {
                  const bg = showVerdict ? (c.ok ? '#E6F5EE' : '#F2EFE8') : '#FFFFFF';
                  const bd = showVerdict ? (c.ok ? '#27966D' : '#D5CBB8') : '#DFCFAF';
                  const col = showVerdict ? (c.ok ? '#1B6D4E' : '#9B8F7E') : '#26374E';
                  return `
                    <div id="${c.id}" class="u1v-tok" style="padding:5px 4px;border-radius:9px;background:${bg};border:1.4px solid ${bd};color:${col};font-size:13.5px;font-weight:900;${showVerdict && !c.ok ? 'text-decoration:line-through;' : ''}">
                      ${c.num}${showVerdict ? (c.ok ? ' ✓' : ' ✗') : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}

            ${showBound264 ? `
              <div id="pr3-bound-264" class="u1v-tok" style="align-self:center;padding:3px 11px;border-radius:999px;background:#FDECE8;border:1.3px solid #E46B4D;color:#B43822;font-size:13px;font-weight:900;">
                原除数边界：33 × 8 ＝ 264（商偏大需 ＜ 264）
              </div>
            ` : ''}
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderOutro() {
    cleanupActive();
    document.body.classList.add('olympus-dark-body');
    outroCtrl = mountDivision3Outro(container, {
      god: 'zeus',
      unitLabel: '第一单元 · 第 3 课',
      lessonTitle: '读书计划',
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

  function render() {
    if (local.phase === 'outro') {
      renderOutro();
      return;
    }

    if (local.phase === 'victory' || local.step >= TOTAL_STEPS) {
      cleanupActive();
      document.body.classList.remove('olympus-dark-body');
      renderVictoryScreen(container, {
        badgeKey: 'scroll',
        kickerText: '雷霆圣殿 · 第 03 课勋章已点亮',
        studentName: state.studentName,
        subText: '太棒了！你已经掌握了四舍五入试商、调商与原除数验算！',
        correctCount: local.correctCount,
        totalSteps: TOTAL_STEPS,
        earnedStars: 3,
        earnedEnergy: local.challengeSolved ? 30 : 20,
        animState,
        fireworkPreset: 'compact-lively',
        onHome: () => { cleanupActive(); document.body.classList.add('olympus-dark-body'); onBack(); },
        onRestart: restartLesson,
        onNotes: openNotes
      });
      return;
    }

    document.body.classList.remove('olympus-dark-body');
    const step = Math.max(0, Math.min(TOTAL_STEPS - 1, local.step || 0));
    local.step = step;

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第一单元 · 整数除法(二)',
      lessonSub: '第3课 · 读书计划',
      kpBanner: STEP_KP_BANNERS[step] || STEP_KP_BANNERS[0],
      step,
      totalSteps: TOTAL_STEPS,
      phaseCounts: [4, 1, 3],
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });

    mainEl.classList.add('f1-main');
    const isOk = Boolean(local.feedback?.ok);
    const ready = isStepReady(step);

    mainEl.innerHTML = renderStepBody(step);

    let ctaClass = 'is-disabled';
    let ctaText = '检查';
    let ctaDisabled = true;

    if (local.narrationActive && local.narrationMode === 'blocked') {
      ctaClass = 'is-ready';
      ctaText = '▶ 点击播放讲解';
      ctaDisabled = false;
    } else if (local.narrationActive && (isOk || step === 0 || (step === 1 && !local.ex2IntroDone) || (step === 2 && !local.ex3IntroDone))) {
      ctaClass = 'is-disabled';
      ctaText = '正在讲解，请观察动画…';
      ctaDisabled = true;
    } else if (isOk) {
      ctaClass = 'is-ok';
      ctaText = '继续';
      ctaDisabled = false;
    } else if (ready) {
      ctaClass = 'is-ready';
      ctaText = '检查';
      ctaDisabled = false;
    }

    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        <div class="u1v-footer-fb" id="u1v-fallback-bar" style="display:none;">
          <div class="f2-fb-notice"></div>
          <div class="f2-fb-text"></div>
        </div>
        <button type="button" class="duo-cta-btn ${ctaClass}" id="btn-u1v-cta" ${ctaDisabled ? 'disabled' : ''}>${ctaText}</button>
      </div>
    `;

    // Bottom CTA
    footerEl.querySelector('#btn-u1v-cta')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationActive && local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      if (isOk) {
        cleanupActive();
        keypad.close();
        local.activeBlankKey = null;
        local.feedback = null;
        session.advanceNext();
      } else {
        handleCheck(step);
      }
    });

    // Voice pill & Skip
    container.querySelector('#btn-u1v-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') narrationSync.retryBlockedPlay();
      else if (step === 1 && !isOk) playStepVoice(1, 'ex2_intro');
      else if (step === 2 && !isOk) playStepVoice(2, 'ex3_intro');
      else playStepVoice(step);
    });
    container.querySelector('#btn-u1v-skip')?.addEventListener('click', () => {
      audio.tap();
      skipVoice(step);
    });

    // Step 3: EX4 options
    container.querySelectorAll('[data-ex4-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk) return;
        audio.tap();
        local.ex4Pick = b.dataset.ex4Opt;
        local.feedback = null;
        render();
      });
    });

    // Step 4: KN 3-choice options
    container.querySelectorAll('[data-kn-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk) return;
        audio.tap();
        local.knPick = b.dataset.knOpt;
        local.knWrongPick = '';
        local.feedback = null;
        render();
      });
    });

    // Step 7: PR3 multi-select digits
    container.querySelectorAll('[data-pr3-digit]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk) return;
        audio.tap();
        const d = b.dataset.pr3Digit;
        const cur = Array.isArray(local.pr3Picks) ? [...local.pr3Picks] : [];
        const idx = cur.indexOf(d);
        if (idx >= 0) cur.splice(idx, 1);
        else cur.push(d);
        local.pr3Picks = cur;
        local.feedback = null;
        render();
      });
    });

    // Single-digit numeric blanks (EX2, EX3, PR1, PR2)
    container.querySelectorAll('[data-blank]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openSinglePad(b.dataset.blank, { maxLen: 1 });
      });
    });

    refreshVoicePillOnly();
    session.persist();

    // Auto-start teaching demos on first entry to EX1 (pure demo), EX2 (first-half demo), EX3 (first-half demo)
    if (lastEnteredStep !== step) {
      lastEnteredStep = step;
      if (step === 0 && !local.explained[0] && !local.narrationActive) {
        playStepVoice(0);
      } else if (step === 1 && !local.ex2IntroDone && !isOk && !local.narrationActive) {
        playStepVoice(1, 'ex2_intro');
      } else if (step === 2 && !local.ex3IntroDone && !isOk && !local.narrationActive) {
        playStepVoice(2, 'ex3_intro');
      }
    }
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
