// 第一单元《整数除法（二）》· 第 1 课《捐旧还绿》（雷霆圣殿 · 宙斯守护，t01-l1）
// 核心数学发现：换一种计数单位，或者把数量拆开，就可以把复杂的除法变成熟悉的除法。
// Structure: 4 学例题 + 1 理知识（概念辨析） + 3 做练习 = 8 顶层任务 -> 3幕 宙斯「今天的数学发现」 -> Victory
// 解说边界：按需解说，不念题；静态观察/基础计算题进入时不解说且隐藏解说栏，仅在需要教学演示或答后验证时同步语音与动画。

import { audio } from '../audio.js?v=233';
import { createLessonSession } from '../lesson-session.js?v=233';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=233';
import { keypad } from '../keypad.js?v=233';
import {
  renderLessonShell,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=233';
import { GOD_VOICE_PROFILES } from '../lesson-intro.js?v=233';
import { narrationSync } from '../narration-sync.js?v=233';
import { mountDivision1Outro } from '../lesson-outro.js?v=233';
import { T01_L1_AUDIO } from '../t01-l1-audio-manifest.js?v=233';
import { renderEditorialTreeSVG } from '../editorial-art.js?v=233';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 2;
const ZEUS = GOD_VOICE_PROFILES.zeus;

const HL_TEN = '<span class="kp-text-gold">整十数</span>';
const HL_ONE = '<span class="kp-text-gold">一位数</span>';
const HL_TWO = '<span class="kp-text-gold">两位数</span>';

const STEP_KP_BANNERS = [
  `★ 知识点 1：除数是${HL_TEN}，商是${HL_ONE}的口算`,
  `★ 知识点 1：换计数单位（8个十 ÷ 2个十）`,
  `★ 知识点 2：除数是${HL_TEN}，商是${HL_TWO}的拆分口算`,
  `★ 知识点 2：780 ÷ 60（一题多解）`,
  `★ 理知识：<span class="kp-text-gold">理解口算的原理</span>`,
  `★ 做练习 1/3：<span class="kp-text-gold">试商准备与快速口算 ★</span>`,
  `★ 做练习 2/3：<span class="kp-text-gold">编织中国结（两步应用）★★</span>`,
  `★ 做练习 3/3：<span class="kp-text-gold">神话故事书（思维挑战）★★★</span>`
];

const CUE_TEXT = {
  ex1_ok: '80元里面有4个20元，所以可以买4棵。也可以想，20乘4刚好等于80。',
  ex2_enter: '80是8个十，20是2个十。我们都用十来数，看看8里面有几个2，仍然是4份。现在请你试一试140除以20吧。',
  ex2_ok: '140是14个十，20是2个十。都用十来数，14里面有7个2，所以140除以20等于7。',
  ex3_ok: '我们可以先买10棵，用掉300元。还剩60元，正好再买2棵。10棵加2棵，一共12棵。',
  ex4_ok: '算对了，780除以60等于13。可以用拆分法，先算600除以60等于10，再算剩下的180除以60等于3，合起来是13。也可以都看成几个十，算78除以6等于13。还可以想乘法，60乘13正好等于780。你可以根据数字特点，选择最方便的方法。',
  kn_ok: '没错！不是随便去掉末尾的0，而是把80和20都用十来数，8个十除以2个十，份数完全没有变。',
  pr3_ok: '太厉害了！相邻两页之和是81，说明刚读完第40页和第41页。剩下的120页，每天读20页，正好还需要6天！',
  outro_full: '我们以前会算8除以2，因为8里面有4个2。今天我们发现，换成十来数，80里面有8个十，20是2个十，仍然可以分成4份。数字变大时，还可以先算十份，再算剩下的几份。下一课，我们就把这两步计算写进竖式。'
};

// Only Step 1 (EX2: 换计数单位核心教学演示) plays enter narration automatically.
// All other steps stay silent on entry and hide the voice bar until explanation plays!
const SILENT_ENTER_STEPS = new Set([0, 2, 3, 4, 5, 6, 7]);

function cueObj(id, extra = {}) {
  const meta = T01_L1_AUDIO[id] || {};
  return {
    id,
    text: extra.text || CUE_TEXT[id] || '',
    audioUrl: meta.url || '',
    dur: meta.dur || 5.0,
    ...extra
  };
}

function renderEvergreenSVG() {
  return renderEditorialTreeSVG({ kind: 'evergreen', size: 0 });
}

function renderPoplarSVG() {
  return renderEditorialTreeSVG({ kind: 'poplar', size: 0 });
}

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    phase: 'lesson', // 'lesson' | 'outro' | 'victory'
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,
    feedback: null,
    activeBlankKey: null,
    hintOpen: false,

    narrationActive: false,
    narrationSubtitle: '',
    narrationMode: 'idle',
    narrationNotice: '',
    explained: {},
    outroCompletedOnce: false,

    // Step 0 (EX1: 80元买万年青)
    s0FormulaOk: false,
    s0WrongFormula: null,
    beadGroups: 0,

    // Step 1 (EX2: 为什么 80÷20 = 8÷2 + 140÷20 迁移)
    s1UnitSwitched: false,
    s1ExtVal: '',

    // Step 2 (EX3: 360元买杨树)
    poplarCount: 0,
    s2SyncStage: 0, // 0=none, 1=ten-group(300), 2=singles(60), 3=sum(12)

    // Step 3 (EX4: 780÷60 先算，再展示3种方法)
    s3Ans: '',
    s3MethodHl: 0, // 0=none, 1=split, 2=unit, 3=mul

    // Step 4 (KN: 概念辨析 80÷20 -> 8÷2)
    knPick: '',

    // Step 5 (PR1: 括号最大填几 + 1道快速口算)
    s5Vals: { a: '', b: '', c: '' },

    // Step 6 (PR2: 编织中国结)
    s6Vals: { pipa: '', tuanjin: '' },

    // Step 7 (PR3: 161页故事书挑战)
    s7Val: ''
  };
}

export function mountUnit1Lesson1Juanjiu(container, ctx) {
  const { state, onBack, onComplete, previewVictory = false, jumpToOutro = false } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();

  const local = makeInitialLocal();
  const animState = { timers: [], rafId: null };
  let outroCtrl = null;
  let lastRenderedStep = -1;

  const directStepObj = window.__OLYMPUS_DIRECT_STEP__;
  const directLessonStep = (directStepObj && directStepObj.lessonId === 't01-l1' && Number.isInteger(directStepObj.step))
    ? directStepObj.step
    : null;

  function cleanupActive() {
    narrationSync.stop();
    stopAnimState(animState);
    if (outroCtrl) {
      outroCtrl.destroy();
      outroCtrl = null;
    }
    local.narrationActive = false;
  }

  function enterOutro() {
    cleanupActive();
    keypad.close();
    local.phase = 'outro';
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function finishLesson() {
    cleanupActive();
    keypad.close();
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    clearLessonDraft('t01-l1');
    clearActiveLessonId();
    onComplete({
      templeId: 't01',
      lessonId: 't01-l1',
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
    clearLessonDraft('t01-l1');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    local.stepStates = {};
    lastRenderedStep = -1;
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  const session = createLessonSession({
    lessonId: 't01-l1',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '80元买万年青', '80÷20为什么=8÷2', '360元买杨树', '780÷60多解',
      '口算原理辨析', '最大能填几与口算', '编织中国结', '161页神话故事书'
    ],
    local,
    onRender: () => {
      cleanupActive();
      local.phase = 'lesson';
      local.hintOpen = false;
      local.narrationSubtitle = '';
      local.narrationMode = 'idle';
      local.narrationNotice = '';
      render();
    },
    onVictory: enterOutro,
    onLeave: () => {
      cleanupActive();
      keypad.close();
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    local.stepStates = {};
    if (directLessonStep !== null) local.step = directLessonStep;
  }
  if (!local.explained || typeof local.explained !== 'object') local.explained = {};

  if (previewVictory) {
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
  } else if (jumpToOutro) {
    local.phase = 'outro';
  } else if (local.phase === 'outro' || local.phase === 'victory') {
    clearLessonDraft('t01-l1');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    if (directLessonStep !== null) local.step = directLessonStep;
  } else if (directLessonStep !== null) {
    local.phase = 'lesson';
  }

  function openNotes() {
    narrationSync.pause();
    openNotesDialog('捐旧还绿', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">换计数单位口算（80 ÷ 20 = 4）</div>
        <div>• 80 是 <strong>8 个十</strong>，20 是 <strong>2 个十</strong>；都用“十”来数，8 里面有 4 个 2，所以 <strong>80 ÷ 20 = 4</strong>。</div>
        <div>• 也可以想乘法：<strong>20 × 4 = 80</strong>。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">拆分口算（360 ÷ 30 = 12，780 ÷ 60 = 13）</div>
        <div>• 数字变大时，可以先算 <strong>10 份</strong>（如 30×10=300），再算剩下的部分（60÷30=2），最后相加（10+2=12）。</div>
        <div>• 也可以看成 78 个十 ÷ 6 个十 = 13，或想 60 × 13 = 780。</div>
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

  function recordStepResult(stepIdx, ok) {
    if (local.scoredSteps[stepIdx] === undefined) {
      local.scoredSteps[stepIdx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(stepIdx, ok);
  }

  function refreshVoiceHeaderOnly() {
    const pill = container.querySelector('#btn-u1-voice');
    const lbl = container.querySelector('#u1-voice-lbl');
    const ico = container.querySelector('#u1-voice-ico');
    const fbBar = container.querySelector('#u1-fallback-bar');
    if (pill && lbl && ico) {
      pill.classList.toggle('is-playing', local.narrationMode === 'playing');
      pill.classList.toggle('is-needs-tap', local.narrationMode === 'blocked');
      if (local.narrationMode === 'playing') {
        ico.innerHTML = '<span class="intro-eq-bars"><i></i><i></i><i></i></span>';
        lbl.textContent = '正在解说';
      } else if (local.narrationMode === 'blocked') {
        ico.textContent = '▶';
        lbl.textContent = '点击播讲解';
      } else if (local.narrationMode === 'fallback' || local.narrationMode === 'silent') {
        ico.textContent = '✦';
        lbl.textContent = '图示讲解';
      } else {
        ico.textContent = '↺';
        lbl.textContent = '重听';
      }
    }
    if (fbBar) {
      const showFb = (local.narrationMode === 'fallback' || local.narrationMode === 'silent') && (local.narrationSubtitle || local.narrationNotice);
      fbBar.style.display = showFb ? 'block' : 'none';
      const nEl = fbBar.querySelector('.f2-fb-notice');
      const tEl = fbBar.querySelector('.f2-fb-text');
      if (nEl) nEl.textContent = local.narrationNotice || '';
      if (tEl) tEl.textContent = local.narrationSubtitle || '';
    }
  }

  function runVoiceSequence(cues, { onComplete: onDone, preDelayMs = 60 } = {}) {
    narrationSync.stop();
    stopAnimState(animState);
    local.narrationActive = true;
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    refreshVoiceHeaderOnly();
    narrationSync.run({
      cues,
      soundEnabled: Boolean(state.soundEnabled),
      preDelayMs,
      onCueStart: (cue) => {
        local.narrationSubtitle = cue.text || '';
        refreshVoiceHeaderOnly();
      },
      onStateChange: ({ mode, notice }) => {
        local.narrationMode = mode;
        local.narrationNotice = notice || '';
        refreshVoiceHeaderOnly();
      },
      onComplete: () => {
        local.narrationActive = false;
        local.narrationMode = 'ended';
        onDone?.();
        refreshVoiceHeaderOnly();
      }
    });
  }

  function renderVoiceHeader(step, showOkBadge = false) {
    const hasVoice = showOkBadge || local.narrationActive || Boolean(local.explained[step]);
    if (SILENT_ENTER_STEPS.has(step) && !hasVoice) return '';
    const isPlaying = local.narrationMode === 'playing';
    const isBlocked = local.narrationMode === 'blocked';
    return `
      <div class="f1-stage-mini-bar f2-guide-bar" style="margin-bottom:6px;">
        ${showOkBadge ? `<span class="f1-ok-chip">✓ 回答正确</span>` : `<span class="f1-stage-hint-chip">${ZEUS.name}讲解</span>`}
        <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${isPlaying ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-u1-voice">
          <span id="u1-voice-ico">${isPlaying ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (isBlocked ? '▶' : '↺')}</span>
          <span id="u1-voice-lbl">${isPlaying ? '正在解说' : (isBlocked ? '点击播讲解' : '重听')}</span>
        </button>
      </div>
      <div class="f2-fallback-bar" id="u1-fallback-bar" style="display:none;">
        <div class="f2-fb-notice"></div>
        <div class="f2-fb-text"></div>
      </div>
    `;
  }

  function playStepVerifyVoice(stepIdx) {
    if (stepIdx === 0) {
      runVoiceSequence([cueObj('ex1_ok')], {
        onComplete: () => { local.explained[0] = true; session.persist(); }
      });
    } else if (stepIdx === 1) {
      runVoiceSequence([cueObj('ex2_ok')], {
        onComplete: () => { local.explained[1] = true; session.persist(); }
      });
    } else if (stepIdx === 2) {
      local.s2SyncStage = 1;
      updateStep2SyncDom();
      runVoiceSequence([cueObj('ex3_ok', {
        subCues: [
          { atSec: 0.20, fn: () => { local.s2SyncStage = 1; updateStep2SyncDom(); } },
          { atSec: 3.40, fn: () => { local.s2SyncStage = 2; updateStep2SyncDom(); } },
          { atSec: 7.20, fn: () => { local.s2SyncStage = 3; updateStep2SyncDom(); } }
        ]
      })], {
        onComplete: () => { local.s2SyncStage = 3; local.explained[2] = true; updateStep2SyncDom(); session.persist(); }
      });
    } else if (stepIdx === 3) {
      local.s3MethodHl = 0;
      updateStep3SyncDom();
      runVoiceSequence([cueObj('ex4_ok', {
        subCues: [
          { atSec: 4.20, fn: () => { local.s3MethodHl = 1; updateStep3SyncDom(); } },
          { atSec: 12.60, fn: () => { local.s3MethodHl = 2; updateStep3SyncDom(); } },
          { atSec: 17.50, fn: () => { local.s3MethodHl = 3; updateStep3SyncDom(); } }
        ]
      })], {
        onComplete: () => { local.s3MethodHl = 0; local.explained[3] = true; updateStep3SyncDom(); session.persist(); }
      });
    } else if (stepIdx === 4) {
      runVoiceSequence([cueObj('kn_ok')], {
        onComplete: () => { local.explained[4] = true; session.persist(); }
      });
    } else if (stepIdx === 7) {
      runVoiceSequence([cueObj('pr3_ok')], {
        onComplete: () => { local.explained[7] = true; session.persist(); }
      });
    }
  }

  function updateStep2SyncDom() {
    container.querySelector('.duo-poplar-group')?.classList.toggle('is-sync-hl', local.s2SyncStage === 1);
    container.querySelector('.duo-poplar-singles')?.classList.toggle('is-sync-hl', local.s2SyncStage === 2);
    container.querySelector('#s2-line-1')?.classList.toggle('is-sync-hl', local.s2SyncStage === 1);
    container.querySelector('#s2-line-2')?.classList.toggle('is-sync-hl', local.s2SyncStage === 2);
    container.querySelector('#s2-line-3')?.classList.toggle('is-sync-hl', local.s2SyncStage === 3);
  }

  function updateStep3SyncDom() {
    [1, 2, 3].forEach((n) => {
      container.querySelector(`#s3-m-${n}`)?.classList.toggle('is-hl', local.s3MethodHl === n);
    });
  }

  function startStepEnter(stepIdx, isReplay = false) {
    if (SILENT_ENTER_STEPS.has(stepIdx) && !isReplay) {
      local.narrationActive = false;
      local.narrationMode = 'idle';
      refreshVoiceHeaderOnly();
      return;
    }
    if (stepIdx === 1) {
      if (!isReplay && local.feedback?.ok) return;
      local.s1UnitSwitched = false;
      runVoiceSequence([cueObj('ex2_enter', {
        subCues: [
          {
            atSec: 3.20,
            fn: () => {
              local.s1UnitSwitched = true;
              container.querySelector('#btn-s1-zero')?.classList.add('is-on');
              container.querySelectorAll('.duo-zero-char').forEach((z) => z.classList.add('is-cut'));
            }
          }
        ]
      })], {
        preDelayMs: 40,
        onComplete: () => {
          local.s1UnitSwitched = true;
          local.explained[1] = true;
          session.persist();
        }
      });
    }
  }

  function bindVoiceButton(stepIdx) {
    container.querySelector('#btn-u1-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      if (local.feedback?.ok) playStepVerifyVoice(stepIdx);
      else startStepEnter(stepIdx, true);
    });
  }

  function renderFooter(footerEl, { ready, onCheck }) {
    if (local.feedback) {
      const fb = local.feedback;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <div class="duo-fb-head">${fb.head}</div>
          <div class="duo-fb-msg">${fb.msg}</div>
          <button class="duo-cta-btn ${fb.ok ? 'is-ok' : 'is-retry'}" id="btn-duo-continue" type="button">
            ${fb.ok ? (local.step === TOTAL_STEPS - 1 ? '进入今天的数学发现 →' : '下一题 →') : (fb.canRetry ? '再试一次' : '下一题 →')}
          </button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-continue').addEventListener('click', () => {
        cleanupActive();
        if (!fb.ok && fb.canRetry) {
          audio.tap();
          local.feedback = null;
          render();
        } else {
          session.advanceNext();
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

  /* ========================================================================
     STEP 0 (EX1): 80元买万年青（保留理一理 + 点树 + 计数器，进入不解说，答对后宙斯简短解说）
     ======================================================================== */
  function renderStep0(mainEl, footerEl) {
    const formulaOk = local.s0FormulaOk;
    const g = local.beadGroups;
    const totalMoney = g * 20;
    const hundreds = Math.floor(totalMoney / 100);
    const tens = Math.floor((totalMoney % 100) / 10);
    const tenPairs = Math.floor(tens / 2);
    const locked = Boolean(local.feedback?.ok);

    const hundredsHtml = Array.from({ length: hundreds }, () => `<div class="duo-bead is-hundred">100</div>`).join('');
    const tenPairsHtml = Array.from({ length: tenPairs }, () => `
      <div class="duo-bead-pair is-group">
        <div class="duo-bead">10</div>
        <div class="duo-bead">10</div>
      </div>
    `).join('');

    const orchardHtml = Array.from({ length: 15 }, (_, idx) => {
      const n = idx + 1;
      const lit = n <= g;
      return `
        <button class="duo-orchard-tree ${lit ? 'is-lit' : 'is-unlit'}" data-bp="${n}" type="button" ${!formulaOk || locked ? 'disabled' : ''} aria-label="第${n}棵万年青">
          ${renderEvergreenSVG()}
        </button>
      `;
    }).join('');

    const formulaSection = formulaOk
      ? `
        <div class="duo-formula-confirmed">
          <span>✓ 理一理 · 求 80 里有几个 20</span>
          <strong class="num-font">80 ÷ 20 = ${g > 0 ? g : '?'}</strong>
        </div>
      `
      : `
        <div class="duo-formula-wrap is-next-row">
          <div class="duo-formula-q">理一理：求 80 元里面有多少个 20 元，应该怎样列式？</div>
          <div class="duo-formula-opts">
            ${[
              { id: 'div', text: '80 ÷ 20' },
              { id: 'sub', text: '80 − 20' },
              { id: 'mul', text: '80 × 20' }
            ].map((o) => `
              <button class="duo-formula-btn num-font ${local.s0WrongFormula === o.id ? 'wrong-flash' : ''}" data-s0f="${o.id}" type="button">${o.text}</button>
            `).join('')}
          </div>
          ${local.s0WrongFormula ? `<div class="duo-formula-err">想想看：求“80 里面包含几个 20”，要用除法哦！</div>` : ''}
        </div>
      `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">槐树 8元/棵，杨树 30元/棵，万年青 20元/棵，银杏树 60元/棵。80 元能买多少棵万年青？</h1>
      <div class="duo-stage" style="gap:10px;">
        ${renderVoiceHeader(0, locked)}
        ${formulaSection}

        <div class="duo-bead-tree-card ${formulaOk ? '' : 'is-locked-wait'}" style="padding:13px 10px 11px;">
          <div style="display:flex;flex-direction:column;align-items:center;">
            <div class="duo-rods compact" style="height:184px;">
              <div class="duo-rod-col">${hundredsHtml}</div>
              <div class="duo-rod-col">${tenPairsHtml}</div>
              <div class="duo-rod-col"></div>
            </div>
            <div class="duo-counter-base compact">
              <span>百</span><span>十</span><span>个</span>
            </div>
          </div>

          <div class="duo-orchard-grid">${orchardHtml}</div>
        </div>

        <div class="duo-pill-pair">
          <button class="duo-action-pill is-soft" id="btn-b-minus" type="button" ${!formulaOk || g === 0 || locked ? 'disabled' : ''}>− 退 1 棵</button>
          <button class="duo-action-pill" id="btn-b-plus" type="button" ${!formulaOk || g === 15 || locked ? 'disabled' : ''}>+ 买 1 棵</button>
        </div>
      </div>
    `;

    bindVoiceButton(0);
    mainEl.querySelectorAll('[data-s0f]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.s0f === 'div') {
          audio.chime();
          local.s0FormulaOk = true;
          local.s0WrongFormula = null;
          render();
        } else {
          audio.gentleWrong();
          local.s0WrongFormula = b.dataset.s0f;
          render();
        }
      });
    });

    const setG = (val) => {
      if (!local.s0FormulaOk) return;
      const clamped = Math.max(0, Math.min(15, val));
      if (clamped !== local.beadGroups) {
        local.beadGroups = clamped;
        local.feedback = null;
        audio.tap();
        render();
      }
    };
    mainEl.querySelectorAll('[data-bp]').forEach((b) => {
      b.addEventListener('click', () => {
        const n = Number(b.dataset.bp);
        setG(n === local.beadGroups ? n - 1 : n);
      });
    });
    mainEl.querySelector('#btn-b-minus')?.addEventListener('click', () => setG(g - 1));
    mainEl.querySelector('#btn-b-plus')?.addEventListener('click', () => setG(g + 1));

    renderFooter(footerEl, {
      ready: formulaOk && g > 0,
      onCheck: () => {
        if (g === 4) {
          recordStepResult(0, true);
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 80 ÷ 20 = 4（棵）',
            msg: '80 元里面有 4 个 20 元，所以可以买 4 棵；也可以想 20 × 4 = 80。'
          };
          render();
          playStepVerifyVoice(0);
        } else if (g < 4) {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '还没花完 80 元哦',
            msg: `现在买了 ${g} 棵共 ${totalMoney} 元，还剩 ${80 - totalMoney} 元，再多点亮几棵吧！`
          };
          render();
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '超出 80 元啦',
            msg: `现在买了 ${g} 棵共 ${totalMoney} 元，多了 ${totalMoney - 80} 元，退掉几棵试试！`
          };
          render();
        }
      }
    });
  }

  /* ========================================================================
     STEP 1 (EX2): 为什么 80÷20 可以变成 8÷2？（突出计数单位，减少重复填4，直接完成 140÷20）
     ======================================================================== */
  function renderStep1(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const cut = local.s1UnitSwitched;
    const val = local.s1ExtVal;

    const blankCls = checked
      ? (val.trim() === '7' ? 'is-correct' : 'is-wrong')
      : (local.activeBlankKey === 's1Ext' ? 'is-active' : (!val ? 'is-frac-pulse' : ''));

    const miniPairsHtml = Array.from({ length: 4 }, () => `
      <div class="duo-mini-pair">
        <div class="duo-mini-bead">10</div>
        <div class="duo-mini-bead">10</div>
      </div>
    `).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">为什么 80 ÷ 20 可以变成 8 ÷ 2 ？</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-method-card" style="padding:12px;">
          ${renderVoiceHeader(1, locked)}
          <div class="duo-method-head" style="margin-bottom:8px;">
            <span class="duo-method-title">计数单位变了，份数没有变</span>
            <button class="duo-zero-toggle ${cut ? 'is-on' : ''}" id="btn-s1-zero" type="button">${cut ? '已用“十”来数' : '换成“十”来数'}</button>
          </div>
          <div class="duo-mini-ten-box">
            <div class="duo-mini-rod-wrap" aria-hidden="true">
              <div class="duo-mini-rod">${miniPairsHtml}</div>
              <div class="duo-mini-base">十</div>
            </div>
            <div class="duo-method-body num-font" style="flex:1;font-size:14.5px;line-height:1.6;">
              <div>80 是 <strong>8 个十</strong>，20 是 <strong>2 个十</strong></div>
              <div>都用“十”来数，8 里有 <strong>4</strong> 个 2</div>
              <div style="margin-top:5px;font-size:16.5px;color:#26374E;">
                8<span class="duo-zero-char ${cut ? 'is-cut' : ''}">0</span> ÷ 2<span class="duo-zero-char ${cut ? 'is-cut' : ''}">0</span>
                → <strong>8 ÷ 2 = 4</strong>
              </div>
            </div>
          </div>
        </div>

        <section class="f2-answer-card" style="flex-direction:column;gap:8px;padding:12px;">
          <div style="font-size:13px;font-weight:800;color:#6B5B3E;">试一试 · 用同样的方法算一算</div>
          <div class="f2-int-row num-font" style="font-size:20px;font-weight:900;color:#26374E;">
            <span>140 ÷ 20 =</span>
            <button type="button" class="f2-int-box ${blankCls}" data-blank="s1Ext" ${locked ? 'disabled' : ''}>${val || '?'}</button>
          </div>
        </section>
      </div>
    `;

    bindVoiceButton(1);
    mainEl.querySelector('#btn-s1-zero')?.addEventListener('click', () => {
      audio.chime();
      local.s1UnitSwitched = !local.s1UnitSwitched;
      render();
    });

    const doCheck = () => {
      if (!local.s1ExtVal.trim()) return;
      keypad.close();
      local.activeBlankKey = null;
      const ok = local.s1ExtVal.trim() === '7';
      recordStepResult(1, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 140 ÷ 20 = 7',
          msg: '140 是 14 个十，20 是 2 个十；都用“十”来数，14 ÷ 2 = 7！'
        };
        render();
        playStepVerifyVoice(1);
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再想想“几个十”哦',
          msg: '140 是 14 个十，20 是 2 个十，14 里有几个 2？（填 70 的话 20×70=1400 太大啦）'
        };
        render();
      }
    };

    mainEl.querySelector('[data-blank="s1Ext"]')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.activeBlankKey = 's1Ext';
      local.feedback = null;
      render();
      keypad.open({
        value: local.s1ExtVal,
        maxLen: 3,
        allowX: false,
        anchorEl: container.querySelector('[data-blank="s1Ext"]'),
        onChange: (v) => {
          local.s1ExtVal = v;
          render();
        },
        onSubmit: () => {
          local.activeBlankKey = null;
          keypad.close();
          render();
        },
        onClose: () => {
          local.activeBlankKey = null;
          render();
        }
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(val.trim()),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     STEP 2 (EX3): 360元买杨树（保留买树操作 + 答对后300元/10棵 & 60元/2棵同步高亮与宙斯解说）
     ======================================================================== */
  function renderStep2(mainEl, footerEl) {
    const count = local.poplarCount;
    const totalMoney = count * 30;
    const isExact = totalMoney === 360;
    const isOver = totalMoney > 360;
    const locked = Boolean(local.feedback?.ok);

    const tenGroups = Math.floor(count / 10);
    const singles = count % 10;

    let treeCounter = 0;
    const groupsHtml = Array.from({ length: tenGroups }, () => {
      const trees = Array.from({ length: 10 }, () => {
        treeCounter += 1;
        return `
          <div class="duo-poplar-item">
            ${renderPoplarSVG()}
            <span class="duo-poplar-num num-font">${treeCounter}</span>
          </div>
        `;
      }).join('');
      return `<div class="duo-poplar-group ${local.s2SyncStage === 1 ? 'is-sync-hl' : ''}"><div class="duo-poplar-row-10">${trees}</div></div>`;
    }).join('');

    const singlesHtml = singles > 0
      ? `<div class="duo-poplar-singles ${local.s2SyncStage === 2 ? 'is-sync-hl' : ''}">${Array.from({ length: singles }, () => {
          treeCounter += 1;
          return `
            <div class="duo-poplar-item is-single">
              ${renderPoplarSVG()}
              <span class="duo-poplar-num num-font">${treeCounter}</span>
            </div>
          `;
        }).join('')}</div>`
      : '';

    const fieldContent = count === 0
      ? `<div class="duo-poplar-empty">点下方按钮添加杨树，凑满 360 元</div>`
      : `${groupsHtml}${singlesHtml}`;

    const hasTen = tenGroups >= 1;
    const hasExtra = count > 10;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">槐树 8元/棵，杨树 30元/棵，万年青 20元/棵，银杏树 60元/棵。360 元能买多少棵杨树？</h1>
      <div class="duo-stage" style="gap:10px;">
        ${renderVoiceHeader(2, locked)}
        <div class="duo-poplar-card">
          <div class="duo-poplar-head">
            <span class="duo-poplar-count num-font">${count} 棵</span>
            <div class="duo-poplar-ratio num-font">
              <span class="duo-poplar-spent ${isExact ? 'is-exact' : (isOver ? 'is-over' : '')}">${totalMoney}元</span> / 360元
            </div>
          </div>
          <div class="duo-poplar-field ${isExact ? 'is-exact' : (isOver ? 'is-over' : '')}">
            ${fieldContent}
          </div>
        </div>

        <div class="duo-quad-pills">
          <button class="duo-action-pill is-soft" id="btn-p-sub10" type="button" ${locked || count < 10 ? 'disabled' : ''}>− 10 棵</button>
          <button class="duo-action-pill is-soft" id="btn-p-sub1" type="button" ${locked || count === 0 ? 'disabled' : ''}>− 1 棵</button>
          <button class="duo-action-pill is-gold" id="btn-p-add1" type="button" ${locked || count >= 20 ? 'disabled' : ''}>+ 1 棵</button>
          <button class="duo-action-pill" id="btn-p-add10" type="button" ${locked || count + 10 > 20 ? 'disabled' : ''}>+ 10 棵</button>
        </div>

        <div class="duo-split-live num-font">
          <div class="duo-split-line ${hasTen ? 'is-lit' : ''} ${local.s2SyncStage === 1 ? 'is-sync-hl' : ''}" id="s2-line-1">
            <span>30 × 10 = 300 元</span>
            <span class="duo-split-tag">① 先买 10 棵</span>
          </div>
          <div class="duo-split-line ${hasExtra ? 'is-lit' : ''} ${local.s2SyncStage === 2 ? 'is-sync-hl' : ''}" id="s2-line-2">
            <span>360 − 300 = 60 元 → 60 ÷ 30 = ${isExact ? 2 : '?'} 棵</span>
            <span class="duo-split-tag">② 再买剩下的</span>
          </div>
          <div class="duo-split-line ${isExact ? 'is-lit' : ''} ${local.s2SyncStage === 3 ? 'is-sync-hl' : ''}" id="s2-line-3">
            <span>10 + ${isExact ? '2 = 12' : '? = ?'} 棵</span>
            <span class="duo-split-tag">③ 合起来</span>
          </div>
        </div>
      </div>
    `;

    bindVoiceButton(2);
    const setCount = (next) => {
      const clamped = Math.max(0, Math.min(20, next));
      if (clamped !== local.poplarCount) {
        local.poplarCount = clamped;
        local.feedback = null;
        audio.tap();
        render();
      }
    };
    mainEl.querySelector('#btn-p-sub10')?.addEventListener('click', () => setCount(count - 10));
    mainEl.querySelector('#btn-p-sub1')?.addEventListener('click', () => setCount(count - 1));
    mainEl.querySelector('#btn-p-add1')?.addEventListener('click', () => setCount(count + 1));
    mainEl.querySelector('#btn-p-add10')?.addEventListener('click', () => setCount(count + 10));

    renderFooter(footerEl, {
      ready: count > 0,
      onCheck: () => {
        if (isExact) {
          recordStepResult(2, true);
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 360 ÷ 30 = 12（棵）',
            msg: '先买 10 棵用掉 300 元，还剩 60 元正好再买 2 棵，一共 12 棵！'
          };
          render();
          playStepVerifyVoice(2);
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: isOver ? '买多啦' : '还没凑满 360 元',
            msg: isOver
              ? `现在 ${count} 棵共 ${totalMoney} 元，超出 ${totalMoney - 360} 元，点「− 1 棵」调一下！`
              : `现在 ${count} 棵共 ${totalMoney} 元，还差 ${360 - totalMoney} 元，继续添加杨树吧！`
          };
          render();
        }
      }
    });
  }

  /* ========================================================================
     STEP 3 (EX4): 780 ÷ 60（先独立算一遍，不重复填答案；答对后再对比展示三种口算方法 + 宙斯同步解说）
     ======================================================================== */
  function renderStep3(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const val = local.s3Ans;

    const blankCls = checked
      ? (val.trim() === '13' ? 'is-correct' : 'is-wrong')
      : (local.activeBlankKey === 's3Ans' ? 'is-active' : (!val ? 'is-frac-pulse' : ''));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">银杏树 60元/棵，780 元能买多少棵？先自己算一算，再看看有几种思路。</h1>
      <div class="duo-stage" style="gap:11px;">
        ${renderVoiceHeader(3, locked)}

        <section class="f2-answer-card" style="padding:14px 12px;">
          <div class="f2-int-row num-font" style="font-size:21px;font-weight:900;color:#26374E;">
            <span>780 ÷ 60 =</span>
            <button type="button" class="f2-int-box ${blankCls}" data-blank="s3Ans" ${locked ? 'disabled' : ''}>${val || '?'}</button>
            <span style="font-size:16px;">棵</span>
          </div>
        </section>

        ${!locked ? renderCollapsibleHint(local.hintOpen, '可以先想 10 棵用去 60 × 10 = 600 元，剩下的 180 元还能买几棵？也可以都看成“几个十”，算 78 ÷ 6。') : `
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="u1l1-method-card ${local.s3MethodHl === 1 ? 'is-hl' : ''}" id="s3-m-1">
              <div style="font-size:12.5px;font-weight:900;color:#27966D;margin-bottom:3px;">方法一 · 拆分法</div>
              <div class="num-font" style="font-size:14px;color:#26374E;line-height:1.55;">600 ÷ 60 = 10，180 ÷ 60 = 3 → <strong>10 + 3 = 13</strong></div>
            </div>
            <div class="u1l1-method-card ${local.s3MethodHl === 2 ? 'is-hl' : ''}" id="s3-m-2">
              <div style="font-size:12.5px;font-weight:900;color:#5996C9;margin-bottom:3px;">方法二 · 换计数单位</div>
              <div class="num-font" style="font-size:14px;color:#26374E;line-height:1.55;">78 个十 ÷ 6 个十 → <strong>78 ÷ 6 = 13</strong></div>
            </div>
            <div class="u1l1-method-card ${local.s3MethodHl === 3 ? 'is-hl' : ''}" id="s3-m-3">
              <div style="font-size:12.5px;font-weight:900;color:#91613F;margin-bottom:3px;">方法三 · 想乘法</div>
              <div class="num-font" style="font-size:14px;color:#26374E;line-height:1.55;"><strong>60 × 13 = 780</strong></div>
            </div>
          </div>
        `}
      </div>
    `;

    bindVoiceButton(3);
    mainEl.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintOpen = true;
      render();
    });

    const doCheck = () => {
      if (!local.s3Ans.trim()) return;
      keypad.close();
      local.activeBlankKey = null;
      const ok = local.s3Ans.trim() === '13';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 780 ÷ 60 = 13（棵）',
          msg: '三种思路都能算出 13，可以根据数字特点选择最顺手的方法！'
        };
        render();
        playStepVerifyVoice(3);
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再拆开算一算哦',
          msg: '先算 10 棵用掉 600 元，剩下 780 − 600 = 180 元，180 ÷ 60 = 3 棵，合起来是多少？'
        };
        render();
      }
    };

    mainEl.querySelector('[data-blank="s3Ans"]')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.activeBlankKey = 's3Ans';
      local.feedback = null;
      render();
      keypad.open({
        value: local.s3Ans,
        maxLen: 3,
        allowX: false,
        anchorEl: container.querySelector('[data-blank="s3Ans"]'),
        onChange: (v) => {
          local.s3Ans = v;
          render();
        },
        onSubmit: () => {
          local.activeBlankKey = null;
          keypad.close();
          render();
        },
        onClose: () => {
          local.activeBlankKey = null;
          render();
        }
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(val.trim()),
      onCheck: doCheck
    });
  }

  /* ========================================================================
     STEP 4 (KN): 理知识 · 概念辨析（不再背诵词块，检验是否真正理解口算原理）
     ======================================================================== */
  function renderStep4(mainEl, footerEl) {
    const pick = local.knPick;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);

    const opts = [
      { id: 'unit', text: '因为都可以用“十”作为计数单位，份数没有变。', ok: true },
      { id: 'drop0', text: '因为算除法时，可以随意去掉末尾的 0。', ok: false }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">为什么 80 ÷ 20 可以转化成 8 ÷ 2 ？</h1>
      <div class="duo-stage" style="gap:12px;">
        ${renderVoiceHeader(4, locked)}
        <div class="u1l1-kn-pill num-font">80 ÷ 20 → 8 ÷ 2</div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${opts.map((o) => {
            let cls = '';
            if (checked) {
              if (o.ok && pick === o.id) cls = 'is-correct';
              else if (!o.ok && pick === o.id) cls = 'is-wrong';
            } else if (pick === o.id) {
              cls = 'is-selected';
            }
            return `<button type="button" class="u1l1-kn-opt ${cls}" data-kn-opt="${o.id}" ${locked ? 'disabled' : ''}>${o.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    bindVoiceButton(4);
    mainEl.querySelectorAll('[data-kn-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.knPick = b.dataset.knOpt;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(pick),
      onCheck: () => {
        const ok = pick === 'unit';
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 真正理解原理啦！',
            msg: '80 是 8 个十，20 是 2 个十，都用“十”来数，份数没有变！'
          };
          render();
          playStepVerifyVoice(4);
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '想一个反例试试！',
            msg: '如果算 80 ÷ 2 时随便去掉 80 末尾的 0，变成 8 ÷ 2 = 4 就错啦！只有两个数都换用“十”作单位，份数才不变。'
          };
          render();
        }
      }
    });
  }

  /* ========================================================================
     STEP 5 (PR1 ★): 括号里最大能填几 + 1道快速口算（为后续试商打基础）
     ======================================================================== */
  function renderStep5(mainEl, footerEl) {
    const v = local.s5Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const order = ['a', 'b', 'c'];
    const nextKey = (!checked && !locked && !local.activeBlankKey)
      ? order.find((k) => !v[k].trim())
      : null;

    const blankCls = (key, exp) => {
      if (checked) return v[key].trim() === exp ? 'is-correct' : 'is-wrong';
      if (local.activeBlankKey === key) return 'is-active';
      if (nextKey === key) return 'is-frac-pulse';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">括号里最大能填几？再完成 1 道快速口算。</h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label num-font" style="font-size:21px;">
            70 × <button class="f2-int-box ${blankCls('a', '5')}" data-blank="a" type="button" style="min-width:50px;height:38px;font-size:19px;" ${locked ? 'disabled' : ''}>${v.a || '?'}</button> ＜ 360
          </div>
          <span class="duo-method-note">试商 1</span>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label num-font" style="font-size:21px;">
            90 × <button class="f2-int-box ${blankCls('b', '7')}" data-blank="b" type="button" style="min-width:50px;height:38px;font-size:19px;" ${locked ? 'disabled' : ''}>${v.b || '?'}</button> ＜ 632
          </div>
          <span class="duo-method-note">试商 2</span>
        </div>

        <div class="duo-dual-card" style="background:#FAF6EE;">
          <div class="duo-dual-label num-font" style="font-size:21px;">
            400 ÷ 50 = <button class="f2-int-box ${blankCls('c', '8')}" data-blank="c" type="button" style="min-width:50px;height:38px;font-size:19px;" ${locked ? 'disabled' : ''}>${v.c || '?'}</button>
          </div>
          <span class="duo-method-note">快速口算</span>
        </div>
      </div>
    `;

    const allFilled = () => Boolean(v.a.trim() && v.b.trim() && v.c.trim());
    const openKey = (key) => {
      if (locked) return;
      local.activeBlankKey = key;
      local.feedback = null;
      render();
      keypad.open({
        value: local.s5Vals[key],
        maxLen: 2,
        allowX: false,
        anchorEl: container.querySelector(`[data-blank="${key}"]`),
        onChange: (val) => {
          local.s5Vals[key] = val;
          render();
        },
        onSubmit: () => {
          const idx = order.indexOf(key);
          const nextEmpty = order.slice(idx + 1).find((k) => !local.s5Vals[k].trim()) || order.find((k) => k !== key && !local.s5Vals[k].trim());
          if (nextEmpty) openKey(nextEmpty);
          else {
            local.activeBlankKey = null;
            keypad.close();
            render();
          }
        },
        onClose: () => {
          local.activeBlankKey = null;
          render();
        }
      });
    };

    mainEl.querySelectorAll('[data-blank]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openKey(b.dataset.blank);
      });
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: () => {
        keypad.close();
        local.activeBlankKey = null;
        const ok = v.a.trim() === '5' && v.b.trim() === '7' && v.c.trim() === '8';
        recordStepResult(5, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 试商与口算全准！',
            msg: '70×5=350＜360，90×7=630＜632，400÷50=8（40个十÷5个十）！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再核对一下红框里的数哦',
            msg: '70×5=350、70×6=420；90×7=630、90×8=720；400÷50 看作 40÷5=8。'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 6 (PR2 ★★): 编织中国结（两步综合应用）
     ======================================================================== */
  function renderStep6(mainEl, footerEl) {
    const v = local.s6Vals;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showDiagram = Boolean(local.feedback);
    const order = ['pipa', 'tuanjin'];
    const nextKey = (!checked && !locked && !local.activeBlankKey)
      ? order.find((k) => !v[k].trim())
      : null;

    const blankCls = (key, exp) => {
      if (checked) return v[key].trim() === exp ? 'is-correct' : 'is-wrong';
      if (local.activeBlankKey === key) return 'is-active';
      if (nextKey === key) return 'is-frac-pulse';
      return v[key] ? '' : 'is-empty';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">
        手工社团要编织中国结，一共有 1340 cm 红线。先用 560 cm 编琵琶结（每个用 80 cm），剩下的全部用来编团锦结（每个用 60 cm）。
      </h1>
      <div class="duo-stage" style="gap:11px;">
        <div class="duo-dual-card">
          <div class="duo-dual-label">(1) 能编多少个琵琶结？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#26374E;">
            <button class="f2-int-box ${blankCls('pipa', '7')}" data-blank="pipa" type="button" style="min-width:54px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.pipa || '?'}</button>
            <span>个</span>
          </div>
        </div>

        <div class="duo-dual-card">
          <div class="duo-dual-label">(2) 能编多少个团锦结？</div>
          <div class="num-font" style="display:flex;align-items:center;gap:5px;font-weight:800;color:#26374E;">
            <button class="f2-int-box ${blankCls('tuanjin', '13')}" data-blank="tuanjin" type="button" style="min-width:54px;height:38px;font-size:18px;" ${locked ? 'disabled' : ''}>${v.tuanjin || '?'}</button>
            <span>个</span>
          </div>
        </div>

        ${showDiagram ? `
          <div style="background:#FAF6EE;border:1.4px solid #E5B477;border-radius:14px;padding:10px 12px;font-size:12.5px;color:#26374E;">
            <div style="font-weight:800;color:#91613F;margin-bottom:6px;">✦ 线段图（红线总长 1340 cm）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #E5B477;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:56;background:#F1BD49;color:#26374E;padding:6px 4px;">琵琶结 560 cm<br><span class="num-font">560÷80 = 7 个</span></div>
              <div style="flex:78;background:#26374E;color:#FAF1DD;padding:6px 4px;">剩下 1340−560 = 780 cm<br><span class="num-font">780÷60 = 13 个</span></div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const allFilled = () => Boolean(v.pipa.trim() && v.tuanjin.trim());
    const openKey = (key) => {
      if (locked) return;
      local.activeBlankKey = key;
      local.feedback = null;
      render();
      keypad.open({
        value: local.s6Vals[key],
        maxLen: 3,
        allowX: false,
        anchorEl: container.querySelector(`[data-blank="${key}"]`),
        onChange: (val) => {
          local.s6Vals[key] = val;
          render();
        },
        onSubmit: () => {
          const nextEmpty = order.find((k) => k !== key && !local.s6Vals[k].trim());
          if (nextEmpty) openKey(nextEmpty);
          else {
            local.activeBlankKey = null;
            keypad.close();
            render();
          }
        },
        onClose: () => {
          local.activeBlankKey = null;
          render();
        }
      });
    };

    mainEl.querySelectorAll('[data-blank]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        openKey(b.dataset.blank);
      });
    });

    renderFooter(footerEl, {
      ready: allFilled(),
      onCheck: () => {
        keypad.close();
        local.activeBlankKey = null;
        const ok = v.pipa.trim() === '7' && v.tuanjin.trim() === '13';
        recordStepResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 两步解答全对！',
            msg: '琵琶结：560÷80=7（个）；剩下 1340−560=780 cm，团锦结：780÷60=13（个）！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '看看线段图再算一次',
            msg: '先算 560÷80=7 个琵琶结；再算剩下 1340−560=780 cm，最后 780÷60=13 个团锦结。'
          };
        }
        render();
      }
    });
  }

  /* ========================================================================
     STEP 7 (PR3 ★★★): 161页神话故事书（隐藏条件推理 + 压轴挑战）
     ======================================================================== */
  function renderStep7(mainEl, footerEl) {
    const val = local.s7Val;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const showDiagram = Boolean(local.feedback);

    const blankCls = checked
      ? (val.trim() === '6' ? 'is-correct' : 'is-wrong')
      : (local.activeBlankKey === 's7Val' ? 'is-active' : (!val ? 'is-frac-pulse' : ''));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">
        ${state.studentName} 正在读一本 161 页的《奥林匹斯神话故事》，不小心合上了，她只记得刚读完的相邻两页页码之和是 81。如果以后每天读 20 页，剩下的书还需要几天才能读完？
      </h1>
      <div class="duo-stage" style="gap:11px;">
        ${renderVoiceHeader(7, locked)}
        <section class="f2-answer-card" style="padding:14px 12px;">
          <div class="f2-int-row num-font">
            <span class="f2-int-txt">还需要</span>
            <button type="button" class="f2-int-box ${blankCls}" data-blank="s7Val" ${locked ? 'disabled' : ''}>${val || '?'}</button>
            <span class="f2-int-txt">天</span>
          </div>
        </section>

        ${showDiagram ? `
          <div style="background:#FAF6EE;border:1.4px solid #E5B477;border-radius:14px;padding:10px 12px;font-size:12.5px;color:#26374E;">
            <div style="font-weight:800;color:#91613F;margin-bottom:6px;">✦ 图解推理（全书 161 页）</div>
            <div style="display:flex;border-radius:9px;overflow:hidden;border:1.5px solid #E5B477;font-size:11.5px;font-weight:700;text-align:center;">
              <div style="flex:41;background:#F1BD49;color:#26374E;padding:6px 4px;">已读 1～41 页<br><span class="num-font">(40+41=81)</span></div>
              <div style="flex:120;background:#26374E;color:#FAF1DD;padding:6px 4px;">剩下 161−41 = 120 页<br><span class="num-font">120 ÷ 20 = 6 天</span></div>
            </div>
          </div>
        ` : ''}

        ${!locked ? renderCollapsibleHint(local.hintOpen, '相邻两页页码相差 1，之和是 81 → 第 40 页和第 41 页；先算还剩 161 − 41 页，再除以 20。') : ''}
      </div>
    `;

    bindVoiceButton(7);
    mainEl.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintOpen = true;
      render();
    });

    const doCheck = () => {
      const cleaned = local.s7Val.trim();
      if (!cleaned) return;
      keypad.close();
      local.activeBlankKey = null;
      const ok = cleaned === '6';
      recordStepResult(7, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 太厉害了！攻克压轴挑战！',
          msg: '第 40、41 页之和 = 81，还剩 161 − 41 = 120 页，120 ÷ 20 = 6 天！'
        };
        render();
        playStepVerifyVoice(7);
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再看看上面的页码分析',
          msg: '刚读完第 40、41 页（40+41=81），还剩 161 − 41 = 120 页，120 ÷ 20 等于几天？'
        };
        render();
      }
    };

    mainEl.querySelector('[data-blank="s7Val"]')?.addEventListener('click', () => {
      if (locked) return;
      audio.tap();
      local.activeBlankKey = 's7Val';
      local.feedback = null;
      render();
      keypad.open({
        value: local.s7Val,
        maxLen: 2,
        allowX: false,
        anchorEl: container.querySelector('[data-blank="s7Val"]'),
        onChange: (v) => {
          local.s7Val = v;
          render();
        },
        onSubmit: () => {
          local.activeBlankKey = null;
          keypad.close();
          render();
        },
        onClose: () => {
          local.activeBlankKey = null;
          render();
        }
      });
    });

    renderFooter(footerEl, {
      ready: Boolean(val.trim()),
      onCheck: doCheck
    });
  }

  function renderOutro() {
    cleanupActive();
    document.body.classList.add('olympus-dark-body');
    outroCtrl = mountDivision1Outro(container, {
      god: 'zeus',
      unitLabel: '第一单元 · 第 1 课',
      lessonTitle: '捐旧还绿',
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
        badgeKey: 'tree',
        kickerText: '雷霆圣殿 · 第 01 课勋章已点亮',
        studentName: state.studentName,
        subText: '太棒了！你掌握了换计数单位和拆分口算两大核心思路，为下节课的竖式除法打好了基础！',
        correctCount: local.correctCount,
        totalSteps: TOTAL_STEPS,
        earnedStars: 3,
        earnedEnergy: local.challengeSolved ? 30 : 20,
        animState,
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
      lessonSub: '第1课 · 捐旧还绿',
      kpBanner: STEP_KP_BANNERS[step] || STEP_KP_BANNERS[0],
      step,
      totalSteps: TOTAL_STEPS,
      phaseCounts: [4, 1, 3],
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });

    if (local.feedback) {
      footerEl.classList.toggle('is-correct', Boolean(local.feedback.ok));
      footerEl.classList.toggle('is-wrong', !local.feedback.ok);
    }

    switch (step) {
      case 0: renderStep0(mainEl, footerEl); break;
      case 1: renderStep1(mainEl, footerEl); break;
      case 2: renderStep2(mainEl, footerEl); break;
      case 3: renderStep3(mainEl, footerEl); break;
      case 4: renderStep4(mainEl, footerEl); break;
      case 5: renderStep5(mainEl, footerEl); break;
      case 6: renderStep6(mainEl, footerEl); break;
      case 7: renderStep7(mainEl, footerEl); break;
    }

    refreshVoiceHeaderOnly();
    session.persist();

    if (lastRenderedStep !== step) {
      lastRenderedStep = step;
      startStepEnter(step, false);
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
