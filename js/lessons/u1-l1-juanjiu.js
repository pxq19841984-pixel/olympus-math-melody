// 第一单元《整数除法（二）》· 第 1 课《捐旧还绿》（雷霆圣殿 · 宙斯守护，t01-l1）
// 严格遵循《第一单元_视觉化教学与交互重制执行稿 V1.0》与 6 张参考验收图（1:1 结构）：
// - 4态统一底栏按钮：检查(灰) -> 检查(金) -> 正在讲解，请观察动画…(灰，仅必要语音题) -> 继续(绿)
// - 零「✓ 回答正确」角标、零底部重复解释文、零空语音占位
// - 8 步结构：4学例题(图1-4) + 1理知识(图5) + 3做练习(最大填几/中国结/161页故事书) -> 课后3幕总结(图6) -> Victory

import { audio } from '../audio.js?v=235';
import { createLessonSession } from '../lesson-session.js?v=235';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=235';
import { keypad } from '../keypad.js?v=235';
import {
  renderLessonShell,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=235';
import { narrationSync } from '../narration-sync.js?v=235';
import { mountDivision1Outro } from '../lesson-outro.js?v=235';
import { T01_L1_AUDIO } from '../t01-l1-audio-manifest.js?v=235';
import { renderEditorialTreeSVG } from '../editorial-art.js?v=235';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 3;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">80 元买万年青（实物分组）</span>',
  '★ 知识点 1：<span class="kp-text-gold">为什么 80 ÷ 20 = 8 ÷ 2（计数单位）</span>',
  '★ 知识点 2：<span class="kp-text-gold">360 元买杨树（先 10 棵再 2 棵）</span>',
  '★ 知识点 2：<span class="kp-text-gold">780 ÷ 60（三种口算方法）</span>',
  '★ 理知识：<span class="kp-text-gold">理解口算的原理</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">括号里最大能填几 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">编织中国结 ★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">161 页故事书挑战 ★★★</span>'
];

const CUE_TEXT = {
  ex2_group: '八十是八个十，二十是两个十。每两个十分成一组，还是四组。',
  ex3_split: '先算十棵，花三百元。还剩六十元，可以再买两棵。十加二，就是十二棵。',
  pr3_reason: '相邻两页是四十和四十一，已经读到四十一页。还剩一百二十页，每天二十页，正好六天。',
  outro_full: '八里面有四个二。换成十来数，八个十每两个十分成一组，还是四组。还可以先算十份，再算剩下的几份。下一课，我们把这个过程写成竖式。'
};

function cueObj(id, extra = {}) {
  const meta = T01_L1_AUDIO[id] || {};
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
    phase: 'lesson', // 'lesson' | 'outro' | 'victory'
    step: 0,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,
    feedback: null, // null | { ok: true } | { ok: false, msg: string }
    activeBlankKey: null,

    narrationActive: false,
    narrationMode: 'idle',
    narrationSubtitle: '',
    narrationNotice: '',
    explained: {},
    outroCompletedOnce: false,

    // Step 0 (EX1 图1: 80元买万年青)
    ex1Count: 0,
    ex1BudgetWarn: false,

    // Step 1 (EX2 图2: 8个一 -> 8个十动态分组 + 140÷20迁移)
    ex2Grouped: 0, // 0..4 completed pairs of 10-tiles
    ex2PickedIdx: null, // first picked loose tile index
    ex2VoiceDone: false,
    ex2Ans: '',

    // Step 2 (EX3 图3: 360元买杨树)
    ex3Count: 0,
    ex3TenBought: false,
    ex3BudgetWarn: false,
    ex3SyncStage: 0, // 0=all, 1=300+10棵, 2=60+2棵, 3=10+2=12

    // Step 3 (EX4 图4: 780÷60)
    ex4Ans: '',
    ex4Tab: 'split', // 'split' | 'unit' | 'mul'

    // Step 4 (KN 图5: 概念单选)
    knPick: '',

    // Step 5 (PR1: 70 × □ < 360)
    pr1Ans: '',

    // Step 6 (PR2: 编织中国结)
    pr2Pipa: '',
    pr2Tuan: '',

    // Step 7 (PR3: 161页故事书)
    pr3Ans: '',
    pr3Stage: 0 // 0=init, 1=40&41, 2=120bar, 3=6x20
  };
}

export function mountUnit1Lesson1Juanjiu(container, ctx) {
  const { state, onBack, onComplete, previewVictory = false, jumpToOutro = false } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();

  const local = makeInitialLocal();
  const animState = { timers: [], rafId: null };
  let outroCtrl = null;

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
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  const session = createLessonSession({
    lessonId: 't01-l1',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '80元买万年青', '计数单位转换', '360元买杨树', '780÷60多解',
      '理解口算原理', '70×□＜360', '编织中国结', '161页故事书'
    ],
    local,
    onRender: () => {
      cleanupActive();
      local.phase = 'lesson';
      local.narrationMode = 'idle';
      local.narrationSubtitle = '';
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
        <div>• 80 是 8 个十，20 是 2 个十；每 2 个十分成一组，仍是 4 组。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">拆分口算（360 ÷ 30 = 12，780 ÷ 60 = 13）</div>
        <div>• 先算 10 份，再算剩下的几份，两次结果相加。</div>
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
      pill.classList.toggle('is-playing', local.narrationMode === 'playing');
      pill.classList.toggle('is-needs-tap', local.narrationMode === 'blocked');
      if (local.narrationMode === 'playing') {
        ico.innerHTML = '<span class="intro-eq-bars"><i></i><i></i><i></i></span>';
        lbl.textContent = '正在解说';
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
    const cta = container.querySelector('#btn-u1v-cta');
    if (cta && local.narrationActive && local.narrationMode === 'blocked') {
      cta.disabled = false;
      cta.className = 'duo-cta-btn is-ready';
      cta.textContent = '▶ 点击播放讲解';
    }
  }

  function renderVoicePillHtml(stepIdx) {
    // STRICT RULE: Only show compact voice pill when narration is actively playing or has already played for this step!
    const show = local.narrationActive || Boolean(local.explained[stepIdx]);
    if (!show) return '';
    const isPlaying = local.narrationMode === 'playing';
    const isBlocked = local.narrationMode === 'blocked';
    return `
      <div class="u1v-voice-row">
        <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${isPlaying ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-u1v-voice">
          <span id="u1v-voice-ico">${isPlaying ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (isBlocked ? '▶' : '↺')}</span>
          <span id="u1v-voice-lbl">${isPlaying ? '正在解说' : (isBlocked ? '点击播讲解' : '重听')}</span>
        </button>
      </div>
      <div class="f2-fallback-bar" id="u1v-fallback-bar" style="display:none;margin-bottom:6px;">
        <div class="f2-fb-notice"></div>
        <div class="f2-fb-text"></div>
      </div>
    `;
  }

  function runVoice(cues, { onDone } = {}) {
    narrationSync.stop();
    stopAnimState(animState);
    local.narrationActive = true;
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    render();
    narrationSync.run({
      cues,
      soundEnabled: Boolean(state.soundEnabled),
      preDelayMs: 60,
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

  function playStepVoice(stepIdx) {
    if (stepIdx === 1) {
      runVoice([cueObj('ex2_group')], {
        onDone: () => {
          local.ex2VoiceDone = true;
          local.explained[1] = true;
          session.persist();
        }
      });
    } else if (stepIdx === 2) {
      local.ex3SyncStage = 1;
      runVoice([cueObj('ex3_split', {
        subCues: [
          { atSec: 0.10, fn: () => { local.ex3SyncStage = 1; updateEx3Sync(); } },
          { atSec: 2.90, fn: () => { local.ex3SyncStage = 2; updateEx3Sync(); } },
          { atSec: 5.40, fn: () => { local.ex3SyncStage = 3; updateEx3Sync(); } }
        ]
      })], {
        onDone: () => {
          local.ex3SyncStage = 0;
          local.explained[2] = true;
          session.persist();
        }
      });
    } else if (stepIdx === 7) {
      local.pr3Stage = 1;
      runVoice([cueObj('pr3_reason', {
        subCues: [
          { atSec: 0.90, fn: () => { local.pr3Stage = 1; updatePr3Sync(); } },
          { atSec: 4.30, fn: () => { local.pr3Stage = 2; updatePr3Sync(); } },
          { atSec: 6.10, fn: () => { local.pr3Stage = 3; updatePr3Sync(); } }
        ]
      })], {
        onDone: () => {
          local.pr3Stage = 3;
          local.explained[7] = true;
          session.persist();
        }
      });
    }
  }

  function updateEx3Sync() {
    const st = local.ex3SyncStage;
    container.querySelector('#ex3-bar-300')?.classList.toggle('is-hl', st === 1);
    container.querySelector('#ex3-bar-60')?.classList.toggle('is-hl', st === 2);
    container.querySelector('#ex3-col-10')?.classList.toggle('is-dim', st === 2);
    container.querySelector('#ex3-col-2')?.classList.toggle('is-dim', st === 1);
    const eq = container.querySelector('#ex3-sum-eq');
    if (eq) eq.style.color = st === 3 ? '#27966D' : '#26374E';
  }

  function updatePr3Sync() {
    const st = local.pr3Stage;
    const pL = container.querySelector('#pr3-pg-l');
    const pR = container.querySelector('#pr3-pg-r');
    if (pL) pL.textContent = st >= 1 ? '40' : '?';
    if (pR) pR.textContent = st >= 1 ? '41' : '?';
    const barWrap = container.querySelector('#pr3-bar-wrap');
    if (barWrap) barWrap.style.display = st >= 2 ? 'block' : 'none';
    const segs = container.querySelector('#pr3-six-segs');
    if (segs) segs.style.display = st >= 3 ? 'grid' : 'none';
  }

  function openSinglePad(key, { maxLen = 3, order = null } = {}) {
    if (local.feedback?.ok) return;
    local.activeBlankKey = key;
    if (local.feedback && !local.feedback.ok) local.feedback = null;
    render();
    const anchorEl = container.querySelector(`[data-blank="${key}"]`);
    keypad.open({
      value: String(local[key] || ''),
      maxLen,
      allowX: false,
      anchorEl,
      onChange: (val) => {
        local[key] = val;
        if (local.feedback && !local.feedback.ok) local.feedback = null;
        session.persist();
        render();
      },
      onSubmit: () => {
        if (Array.isArray(order)) {
          const idx = order.indexOf(key);
          const next = order.slice(idx + 1).find((k) => !local[k]) || order.find((k) => k !== key && !local[k]);
          if (next) {
            openSinglePad(next, { maxLen, order });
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

  function isStepReady(step) {
    if (local.feedback?.ok) return false;
    switch (step) {
      case 0: return local.ex1Count > 0;
      case 1: return local.ex2Grouped >= 4 && Boolean(local.ex2Ans.trim());
      case 2: return local.ex3Count > 0;
      case 3: return Boolean(local.ex4Ans.trim());
      case 4: return Boolean(local.knPick);
      case 5: return Boolean(local.pr1Ans.trim());
      case 6: return Boolean(local.pr2Pipa.trim() && local.pr2Tuan.trim());
      case 7: return Boolean(local.pr3Ans.trim());
      default: return false;
    }
  }

  function handleCheck(step) {
    if (!isStepReady(step)) return;
    keypad.close();
    local.activeBlankKey = null;

    if (step === 0) {
      if (local.ex1Count === 4) {
        recordResult(0, true);
        audio.correct();
        local.feedback = { ok: true };
        local.ex1BudgetWarn = false;
      } else {
        audio.gentleWrong();
        const rem = 80 - local.ex1Count * 20;
        local.feedback = { ok: false, msg: `还剩 ${rem} 元没花完，可以继续买树！` };
      }
      session.persist();
      render();
      return;
    }

    if (step === 1) {
      if (local.ex2Ans.trim() === '7') {
        recordResult(1, true);
        audio.correct();
        local.feedback = { ok: true };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '140 是 14 个十，20 是 2 个十，14 里有几个 2？' };
      }
      session.persist();
      render();
      return;
    }

    if (step === 2) {
      if (local.ex3Count === 12) {
        recordResult(2, true);
        audio.correct();
        local.ex3TenBought = true;
        local.ex3BudgetWarn = false;
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(2);
      } else {
        audio.gentleWrong();
        const rem = 360 - local.ex3Count * 30;
        local.feedback = { ok: false, msg: `还剩 ${rem} 元没花完，可以继续买杨树！` };
        session.persist();
        render();
      }
      return;
    }

    if (step === 3) {
      if (local.ex4Ans.trim() === '13') {
        recordResult(3, true);
        audio.correct();
        local.feedback = { ok: true };
        local.ex4Tab = 'split';
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '先想 10 棵花 600 元，剩下 180 元还能买几棵？' };
      }
      session.persist();
      render();
      return;
    }

    if (step === 4) {
      if (local.knPick === 'unit') {
        recordResult(4, true);
        audio.correct();
        local.feedback = { ok: true };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '80 有 8 个十，20 有 2 个十' };
      }
      session.persist();
      render();
      return;
    }

    if (step === 5) {
      if (local.pr1Ans.trim() === '5') {
        recordResult(5, true);
        audio.correct();
        local.feedback = { ok: true };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '再试一试 6 × 70 会不会超过 360' };
      }
      session.persist();
      render();
      return;
    }

    if (step === 6) {
      if (local.pr2Pipa.trim() === '7' && local.pr2Tuan.trim() === '13') {
        recordResult(6, true);
        audio.correct();
        local.feedback = { ok: true };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '先算 560 ÷ 80，再算剩下 1340 − 560 = 780 厘米能编几个团锦结。' };
      }
      session.persist();
      render();
      return;
    }

    if (step === 7) {
      if (local.pr3Ans.trim() === '6') {
        recordResult(7, true);
        local.challengeSolved = true;
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(7);
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '两个相邻的页码，一个比另一个多 1' };
        session.persist();
        render();
      }
    }
  }

  /* ========================================================================
     RENDER EACH STEP (Strict 1:1 Reference Diagrams 1–5 + PR1–PR3)
     ======================================================================== */
  function renderStepBody(step) {
    const locked = Boolean(local.feedback?.ok);

    // STEP 0 — 图1：80元买万年青
    if (step === 0) {
      const cnt = local.ex1Count;
      const spent = cnt * 20;
      const rem = 80 - spent;
      return `
        <h2 class="duo-prompt-stem">万年青每棵 20 元，80 元可以买多少棵？</h2>
        <section class="u1v-card">
          ${!locked ? `
            <div class="u1v-budget-head num-font">
              <span>预算 80 元</span>
              <span>剩余 ${rem} 元</span>
            </div>
            <div class="u1v-budget-track">
              ${spent > 0 ? `<div class="u1v-budget-spent num-font" style="width:${(spent / 80) * 100}%;">${spent}元</div>` : ''}
              ${rem > 0 ? `<div class="u1v-budget-rem num-font" style="width:${(rem / 80) * 100}%;">${rem}元</div>` : ''}
            </div>
          ` : ''}

          <div class="u1v-tree-shelf">
            ${cnt === 0
              ? `<div class="u1v-tree-empty">点击下方万年青开始购买</div>`
              : Array.from({ length: cnt }, (_, i) => `
                <button type="button" class="u1v-bought-item" data-ex1-rm="${i}" ${locked ? 'disabled' : ''} aria-label="已买第${i + 1}棵，点击撤销">
                  ${renderEditorialTreeSVG({ kind: 'evergreen', size: 52 })}
                  <span class="u1v-price-pill num-font">20元</span>
                </button>
              `).join('')}
          </div>

          ${locked ? `
            <div class="u1v-bracket-wrap">
              <div class="u1v-bracket-bar"></div>
              <div class="num-font" style="font-size:16px;font-weight:900;color:#26374E;margin-top:4px;">80元</div>
              <div class="num-font" style="font-size:15px;font-weight:900;color:#26374E;margin-top:2px;">80 ÷ 20 = 4</div>
            </div>
          ` : ''}
        </section>

        ${!locked ? `
          <div class="u1v-shop-bar">
            <button type="button" class="u1v-shop-btn" id="btn-ex1-buy">
              ${renderEditorialTreeSVG({ kind: 'evergreen', size: 28 })}
              <span>买 1 棵（20元）</span>
            </button>
            ${cnt > 0 ? `<button type="button" class="u1v-shop-btn is-undo" id="btn-ex1-undo">退 1 棵</button>` : ''}
          </div>
          ${local.ex1BudgetWarn ? `<div class="f2-wrong-banner" style="margin-top:8px;">剩下的钱不够买一棵</div>` : ''}
        ` : ''}
      `;
    }

    // STEP 1 — 图2：为什么 80÷20 可以变成 8÷2？（互动两两配对 + 简短语音 + 140÷20迁移）
    if (step === 1) {
      const grouped = local.ex2Grouped;
      const looseCount = 8 - grouped * 2;
      const allGrouped = grouped >= 4;
      const pulse = allGrouped && !locked && !local.activeBlankKey && !local.ex2Ans ? 'is-frac-pulse' : '';
      const activeCls = local.activeBlankKey === 'ex2Ans' ? 'is-active' : pulse;

      return `
        <h2 class="duo-prompt-stem">为什么 80 ÷ 20 可以变成 8 ÷ 2 ？</h2>
        <section class="u1v-card is-white">
          ${renderVoicePillHtml(1)}

          <div class="u1v-unit-lbl">8 个一，每 2 个为一组</div>
          <div class="u1v-group-row">
            ${[0, 1, 2, 3].map((g) => `
              <div class="u1v-gbox ${g < grouped ? 'is-sync' : ''}">
                <span class="u1v-dot"></span><span class="u1v-dot"></span>
              </div>
            `).join('')}
          </div>
          <div class="u1v-eq-line num-font" style="margin-bottom:10px;">8 ÷ 2 = 4</div>

          <div class="u1v-unit-lbl" style="display:flex;justify-content:space-between;align-items:center;">
            <span>8 个十，每 2 个十为一组</span>
            ${!allGrouped ? `<span style="font-size:11.5px;color:#27966D;">点两个 10 分成一组（${grouped}/4）</span>` : ''}
          </div>

          ${grouped > 0 ? `
            <div class="u1v-group-row" style="margin-bottom:${looseCount > 0 ? '8px' : '0'};">
              ${[0, 1, 2, 3].map((g) => g < grouped
                ? `<div class="u1v-gbox"><span class="u1v-ten-tile num-font">10</span><span class="u1v-ten-tile num-font">10</span></div>`
                : `<div class="u1v-gbox is-empty-slot"></div>`
              ).join('')}
            </div>
          ` : ''}

          ${looseCount > 0 ? `
            <div class="u1v-loose-tens">
              ${Array.from({ length: looseCount }, (_, idx) => `
                <button type="button" class="u1v-ten-tile num-font ${local.ex2PickedIdx === idx ? 'is-picked' : ''}" data-ex2-tile="${idx}">10</button>
              `).join('')}
            </div>
          ` : ''}

          ${allGrouped ? `
            <div class="u1v-eq-line num-font">80 ÷ 20 = 4</div>
            <div style="text-align:center;font-size:12.5px;font-weight:800;color:#27966D;margin-top:3px;">换了计数单位，分出的组数不变。</div>
          ` : ''}
        </section>

        ${allGrouped ? `
          <section class="f2-answer-card" style="margin-top:10px;padding:12px;">
            <div class="f2-int-row num-font" style="font-size:20px;font-weight:900;color:#26374E;">
              <span>140 ÷ 20 =</span>
              <button type="button" class="f2-int-box ${activeCls}" data-blank="ex2Ans" ${locked ? 'disabled' : ''}>${local.ex2Ans || '?'}</button>
            </div>
          </section>
        ` : ''}
      `;
    }

    // STEP 2 — 图3：360元买杨树（精确 5:1 比例条 + 10棵与2棵对应）
    if (step === 2) {
      const cnt = local.ex3Count;
      const spent = cnt * 30;
      const rem = 360 - spent;
      const tenCount = Math.min(10, cnt);
      const extraCount = Math.max(0, cnt - 10);

      return `
        <h2 class="duo-prompt-stem">杨树每棵 30 元，360 元可以买多少棵？</h2>
        <section class="u1v-card is-white">
          ${renderVoicePillHtml(2)}

          ${locked ? `
            <!-- EXACT 1:1 图3 Final State: 5:1 proportional bar + 10 & 2 aligned poplars -->
            <div class="u1v-ratio-bar">
              <div class="u1v-rseg is-blue num-font" id="ex3-bar-300" style="flex:5;">300 元</div>
              <div class="u1v-rseg is-malt num-font" id="ex3-bar-60" style="flex:1;">60元</div>
            </div>
            <div class="u1v-poplar-split-cols">
              <div class="u1v-poplar-col" id="ex3-col-10" style="flex:5;">
                <div class="u1v-poplar-row10">
                  ${Array.from({ length: 10 }, () => renderEditorialTreeSVG({ kind: 'poplar', size: 0 })).join('')}
                </div>
                <div class="u1v-bracket-bar" style="width:96%;margin-top:4px;"></div>
                <div style="font-size:12px;font-weight:800;color:#26374E;margin-top:3px;">先买 10 棵</div>
              </div>
              <div class="u1v-poplar-col" id="ex3-col-2" style="flex:1;">
                <div class="u1v-poplar-row2">
                  ${Array.from({ length: 2 }, () => renderEditorialTreeSVG({ kind: 'poplar', size: 0 })).join('')}
                </div>
                <div class="u1v-bracket-bar" style="width:92%;margin-top:4px;"></div>
                <div style="font-size:11px;font-weight:800;color:#26374E;margin-top:3px;white-space:nowrap;">再买2棵</div>
              </div>
            </div>
            <div class="u1v-eq-line num-font" id="ex3-sum-eq" style="margin-top:8px;">10 + 2 = 12（棵）</div>
          ` : `
            <div class="u1v-budget-head num-font">
              <span>预算 360 元（已买 ${cnt} 棵）</span>
              <span>剩余 ${rem} 元</span>
            </div>
            <div class="u1v-budget-track">
              ${tenCount > 0 ? `<div class="u1v-budget-spent num-font" style="width:${(tenCount * 30 / 360) * 100}%;">${tenCount * 30}元</div>` : ''}
              ${extraCount > 0 ? `<div class="u1v-budget-rem num-font" style="width:${(extraCount * 30 / 360) * 100}%;background:#F1BD49;">${extraCount * 30}元</div>` : ''}
              ${rem > 0 ? `<div class="u1v-budget-rem num-font" style="width:${(rem / 360) * 100}%;opacity:0.45;">${rem}元</div>` : ''}
            </div>

            <div style="min-height:76px;display:flex;align-items:flex-end;gap:6px;padding:4px 0;">
              ${cnt === 0
                ? `<div class="u1v-tree-empty" style="width:100%;text-align:center;">点下方选择买 10 棵一组或单棵杨树</div>`
                : `
                  <div style="flex:5;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:1px;align-items:end;">
                    ${Array.from({ length: tenCount }, () => renderEditorialTreeSVG({ kind: 'poplar', size: 0 })).join('')}
                  </div>
                  ${extraCount > 0 ? `
                    <div style="flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px;align-items:end;opacity:0.72;">
                      ${Array.from({ length: extraCount }, () => renderEditorialTreeSVG({ kind: 'poplar', size: 0 })).join('')}
                    </div>
                  ` : ''}
                `}
            </div>
          `}
        </section>

        ${!locked ? `
          <div class="u1v-shop-bar">
            <button type="button" class="u1v-shop-btn" id="btn-ex3-buy10" ${rem < 300 ? 'disabled' : ''}>
              <span>买 10 棵（300元）</span>
            </button>
            <button type="button" class="u1v-shop-btn" id="btn-ex3-buy1" ${rem < 30 ? 'disabled' : ''}>
              <span>买 1 棵（30元）</span>
            </button>
            ${cnt > 0 ? `<button type="button" class="u1v-shop-btn is-undo" id="btn-ex3-undo">撤销</button>` : ''}
          </div>
          ${local.ex3BudgetWarn ? `<div class="f2-wrong-banner" style="margin-top:8px;">剩下的钱不够买啦</div>` : ''}
        ` : ''}
      `;
    }

    // STEP 3 — 图4：780 ÷ 60（先独立算13，答对后同卡3页签切换，10:3精准比例条）
    if (step === 3) {
      const pulse = !locked && !local.activeBlankKey && !local.ex4Ans ? 'is-frac-pulse' : '';
      const activeCls = local.activeBlankKey === 'ex4Ans' ? 'is-active' : pulse;
      const tab = local.ex4Tab || 'split';

      return `
        <h2 class="duo-prompt-stem">银杏树每棵 60 元，780 元可以买多少棵？</h2>
        ${!locked ? `
          <section class="f2-answer-card" style="padding:18px 14px;">
            <div class="f2-int-row num-font" style="font-size:21px;font-weight:900;color:#26374E;">
              <span>780 ÷ 60 =</span>
              <button type="button" class="f2-int-box ${activeCls}" data-blank="ex4Ans">${local.ex4Ans || '?'}</button>
              <span style="font-size:16px;">棵</span>
            </div>
          </section>
        ` : `
          <section class="u1v-card is-white">
            <div class="u1v-eq-line num-font" style="font-size:20px;margin-top:0;">780 ÷ 60 = 13</div>
            <div class="u1v-method-tabs" role="tablist">
              <button type="button" class="u1v-mtab ${tab === 'split' ? 'is-active' : ''}" data-ex4-tab="split">拆分</button>
              <button type="button" class="u1v-mtab ${tab === 'unit' ? 'is-active' : ''}" data-ex4-tab="unit">换单位</button>
              <button type="button" class="u1v-mtab ${tab === 'mul' ? 'is-active' : ''}" data-ex4-tab="mul">想乘法</button>
            </div>

            ${tab === 'split' ? `
              <!-- Exact 10:3 proportional bar (600 : 180) with equations cleanly below so 180 never stretches! -->
              <div class="u1v-ratio-bar">
                <div class="u1v-rseg is-blue num-font" style="flex:10;">600</div>
                <div class="u1v-rseg is-malt num-font" style="flex:3;">180</div>
              </div>
              <div style="display:flex;width:100%;gap:4px;margin-top:6px;text-align:center;font-size:12px;font-weight:800;color:#26374E;" class="num-font">
                <div style="flex:10;">600 ÷ 60 = 10</div>
                <div style="flex:3;white-space:nowrap;">180÷60=3</div>
              </div>
              <div class="u1v-eq-line num-font" style="margin-top:10px;color:#27966D;">10 + 3 = 13</div>
            ` : ''}

            ${tab === 'unit' ? `
              <div style="text-align:center;padding:12px 6px;">
                <div style="font-size:14px;font-weight:800;color:#5996C9;margin-bottom:6px;">78 个十 ÷ 6 个十</div>
                <div class="num-font" style="font-size:22px;font-weight:900;color:#26374E;">78 ÷ 6 = 13</div>
              </div>
            ` : ''}

            ${tab === 'mul' ? `
              <div style="text-align:center;padding:12px 6px;">
                <div class="num-font" style="font-size:22px;font-weight:900;color:#26374E;margin-bottom:6px;">60 × 13 = 780</div>
                <div class="num-font" style="font-size:12.5px;font-weight:700;color:#91613F;">60 × 10 = 600，60 × 3 = 180</div>
              </div>
            ` : ''}
          </section>
        `}
      `;
    }

    // STEP 4 — 图5：理知识（4个绿虚线框8块10 + 80÷20→8÷2 + 2个单选圆点项）
    if (step === 4) {
      const checked = Boolean(local.feedback);
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const opts = [
        { id: 'unit', text: '都用十作计数单位，分出的组数不变。', ok: true },
        { id: 'drop0', text: '计算除法时，可以随意去掉末尾的 0。', ok: false }
      ];
      return `
        <h2 class="duo-prompt-stem">为什么 80 ÷ 20 可以转化成 8 ÷ 2 ？</h2>
        <section class="u1v-card" style="margin-bottom:12px;">
          <div class="u1v-group-row">
            ${[0, 1, 2, 3].map(() => `
              <div class="u1v-gbox ${isWrong ? 'is-sync' : ''}">
                <span class="u1v-ten-tile num-font">10</span>
                <span class="u1v-ten-tile num-font">10</span>
              </div>
            `).join('')}
          </div>
          <div class="u1v-eq-line num-font" style="margin-top:10px;">80 ÷ 20 → 8 ÷ 2</div>
        </section>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${opts.map((o) => {
            let cls = '';
            if (checked) {
              if (o.ok && local.knPick === o.id) cls = 'is-correct';
              else if (!o.ok && local.knPick === o.id) cls = 'is-wrong';
            } else if (local.knPick === o.id) {
              cls = 'is-selected';
            }
            return `
              <button type="button" class="u1v-radio-opt ${cls}" data-kn-opt="${o.id}" ${locked ? 'disabled' : ''}>
                <span class="u1v-radio-dot" aria-hidden="true"></span>
                <span>${o.text}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    // STEP 5 — 做练习1：70 × □ < 360（答后真实比例验证条：5×70=350 + 剩10 + 虚线第6段420）
    if (step === 5) {
      const pulse = !locked && !local.activeBlankKey && !local.pr1Ans ? 'is-frac-pulse' : '';
      const activeCls = local.activeBlankKey === 'pr1Ans' ? 'is-active' : pulse;
      return `
        <h2 class="duo-prompt-stem">70 × □ ＜ 360，□ 里最大能填几？</h2>
        <section class="f2-answer-card" style="padding:16px 12px;">
          <div class="f2-int-row num-font" style="font-size:22px;font-weight:900;color:#26374E;">
            <span>70 ×</span>
            <button type="button" class="f2-int-box ${activeCls}" data-blank="pr1Ans" ${locked ? 'disabled' : ''}>${local.pr1Ans || '?'}</button>
            <span>＜ 360</span>
          </div>
        </section>

        ${locked ? `
          <section class="u1v-card is-white" style="margin-top:10px;">
            <div style="font-size:12px;font-weight:800;color:#26374E;margin-bottom:6px;display:flex;justify-content:space-between;" class="num-font">
              <span>5 个 70 = 350（余 10）</span>
              <span style="color:#E46B4D;">6 个 70 = 420 超出</span>
            </div>
            <!-- True-scale 420 total width: 5x70 (350) + 10 + dashed 60 overshoot -->
            <div style="display:flex;width:100%;height:30px;gap:2px;">
              ${[1, 2, 3, 4, 5].map(() => `<div class="u1v-rseg is-blue num-font" style="flex:70;font-size:11px;border-radius:6px;">70</div>`).join('')}
              <div class="u1v-rseg is-malt num-font" style="flex:10;font-size:9px;border-radius:4px;" title="余10"></div>
              <div class="num-font" style="flex:60;border:2px dashed #E46B4D;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:900;color:#E46B4D;background:rgba(228,107,77,0.08);">超出</div>
            </div>
            <div style="display:flex;width:100%;margin-top:4px;font-size:10.5px;font-weight:800;color:#91613F;" class="num-font">
              <div style="flex:360;text-align:right;padding-right:4px;border-right:2px solid #26374E;">360</div>
              <div style="flex:60;text-align:right;color:#E46B4D;">420</div>
            </div>
          </section>
        ` : ''}
      `;
    }

    // STEP 6 — 做练习2：编织中国结（红绳条 + 并排双输入）
    if (step === 6) {
      const pulseKey = (!locked && !local.activeBlankKey) ? (!local.pr2Pipa ? 'pr2Pipa' : (!local.pr2Tuan ? 'pr2Tuan' : null)) : null;
      const clsP = local.activeBlankKey === 'pr2Pipa' ? 'is-active' : (pulseKey === 'pr2Pipa' ? 'is-frac-pulse' : '');
      const clsT = local.activeBlankKey === 'pr2Tuan' ? 'is-active' : (pulseKey === 'pr2Tuan' ? 'is-frac-pulse' : '');

      return `
        <h2 class="duo-prompt-stem">红绳共 1340 厘米：560 厘米编琵琶结（每个 80 厘米），剩下的编团锦结（每个 60 厘米），分别能编几个？</h2>
        <section class="u1v-card is-white" style="margin-bottom:10px;">
          ${!locked ? `
            <div class="num-font" style="font-size:12px;font-weight:800;color:#91613F;margin-bottom:6px;">红绳总长 1340 厘米</div>
            <div style="width:100%;height:26px;border-radius:999px;background:#E46B4D;display:flex;align-items:center;justify-content:center;color:#FAF1DD;font-size:12.5px;font-weight:900;" class="num-font">1340 cm</div>
          ` : `
            <!-- True-scale 560 : 780 rope split -->
            <div class="u1v-ratio-bar" style="height:32px;">
              <div class="u1v-rseg num-font" style="flex:56;background:#E46B4D;color:#FAF1DD;font-size:12px;">560 cm</div>
              <div class="u1v-rseg is-blue num-font" style="flex:78;font-size:12px;">780 cm</div>
            </div>
            <div style="display:flex;width:100%;gap:4px;margin-top:6px;text-align:center;font-size:11.5px;font-weight:800;color:#26374E;" class="num-font">
              <div style="flex:56;">560 ÷ 80 = 7 组</div>
              <div style="flex:78;">780 ÷ 60 = 13 组</div>
            </div>
          `}
        </section>

        <section class="f2-dual-frac-card" style="display:flex;align-items:center;justify-content:space-evenly;background:#FAF6EE;border:1.5px solid #E3D6BC;border-radius:14px;padding:10px 8px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:900;color:#26374E;" class="num-font">
            <span>琵琶结</span>
            <button type="button" class="f2-int-box ${clsP}" data-blank="pr2Pipa" style="min-width:48px;height:40px;font-size:18px;" ${locked ? 'disabled' : ''}>${local.pr2Pipa || '?'}</button>
            <span>个</span>
          </div>
          <div class="f2-dual-frac-sep" aria-hidden="true"></div>
          <div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:900;color:#26374E;" class="num-font">
            <span>团锦结</span>
            <button type="button" class="f2-int-box ${clsT}" data-blank="pr2Tuan" style="min-width:48px;height:40px;font-size:18px;" ${locked ? 'disabled' : ''}>${local.pr2Tuan || '?'}</button>
            <span>个</span>
          </div>
        </section>
      `;
    }

    // STEP 7 — 做练习3：161页故事书（打开的绘本书 + 答后40/41 -> 120页 -> 6段20页动画 + 宙斯语音）
    const pulse = !locked && !local.activeBlankKey && !local.pr3Ans ? 'is-frac-pulse' : '';
    const activeCls = local.activeBlankKey === 'pr3Ans' ? 'is-active' : pulse;
    const st = local.pr3Stage;

    return `
      <h2 class="duo-prompt-stem">一本故事书有 161 页。刚读完相邻的两页，页码之和是 81。从下一页开始，每天读 20 页，还要几天读完？</h2>
      <section class="u1v-card is-white" style="margin-bottom:10px;">
        ${renderVoicePillHtml(7)}
        <!-- Open flat matte book showing adjacent blank pages summing to 81 -->
        <svg viewBox="0 0 260 104" width="236" height="94" style="display:block;margin:0 auto;" role="img" aria-label="打开的书，相邻两页页码之和为81">
          <!-- Book cover base -->
          <rect x="26" y="14" width="208" height="66" rx="8" fill="#91613F"/>
          <!-- Left & right cream pages -->
          <rect x="34" y="10" width="94" height="62" rx="5" fill="#FAF1DD" stroke="#E5B477" stroke-width="1.5"/>
          <rect x="132" y="10" width="94" height="62" rx="5" fill="#FAF1DD" stroke="#E5B477" stroke-width="1.5"/>
          <!-- Subtle text lines -->
          <line x1="46" y1="24" x2="114" y2="24" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="46" y1="33" x2="104" y2="33" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="144" y1="24" x2="212" y2="24" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="144" y1="33" x2="202" y2="33" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Adjacent page numbers (blank ? before check -> 40 & 41 after check!) -->
          <rect x="64" y="45" width="34" height="20" rx="5" fill="${st >= 1 ? '#5996C9' : '#E5B477'}"/>
          <text id="pr3-pg-l" x="81" y="56" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="${st >= 1 ? '#FAF1DD' : '#26374E'}">${st >= 1 ? '40' : '?'}</text>
          <rect x="162" y="45" width="34" height="20" rx="5" fill="${st >= 1 ? '#5996C9' : '#E5B477'}"/>
          <text id="pr3-pg-r" x="179" y="56" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="${st >= 1 ? '#FAF1DD' : '#26374E'}">${st >= 1 ? '41' : '?'}</text>
          <!-- Sum bracket = 81 -->
          <path d="M 81 84 L 81 90 L 179 90 L 179 84" fill="none" stroke="#91613F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="130" y="101" text-anchor="middle" font-size="11.5" font-weight="900" fill="#26374E">相邻两页之和 = 81</text>
        </svg>

        <!-- Post-answer synced 161-page progress bar + 6x20 segments -->
        <div id="pr3-bar-wrap" style="display:${st >= 2 ? 'block' : 'none'};margin-top:10px;">
          <div class="u1v-ratio-bar" style="height:28px;">
            <div class="u1v-rseg is-malt num-font" style="flex:41;font-size:11px;">已读 41页</div>
            <div class="u1v-rseg is-blue num-font" style="flex:120;font-size:11.5px;">还剩 120 页</div>
          </div>
          <div id="pr3-six-segs" style="display:${st >= 3 ? 'grid' : 'none'};grid-template-columns:repeat(6,1fr);gap:3px;margin-top:6px;">
            ${[1, 2, 3, 4, 5, 6].map(() => `<div class="num-font" style="height:24px;border-radius:6px;background:#27966D;color:#FAF1DD;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;">20</div>`).join('')}
          </div>
        </div>
      </section>

      <section class="f2-answer-card" style="padding:12px;">
        <div class="f2-int-row num-font">
          <span class="f2-int-txt">还要</span>
          <button type="button" class="f2-int-box ${activeCls}" data-blank="pr3Ans" ${locked ? 'disabled' : ''}>${local.pr3Ans || '?'}</button>
          <span class="f2-int-txt">天</span>
        </div>
      </section>
    `;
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
        subText: '太棒了！你掌握了换计数单位和拆分口算两大核心思路！',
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

    mainEl.classList.add('f1-main');
    const isOk = Boolean(local.feedback?.ok);
    const ready = isStepReady(step);

    mainEl.innerHTML = `
      ${renderStepBody(step)}
      ${local.feedback && !local.feedback.ok ? `<div class="f2-wrong-banner" role="alert">${local.feedback.msg}</div>` : ''}
    `;

    // STRICT 4-STATE FOOTER BUTTON (ZERO extra green text box, ZERO "回答正确" badge!)
    let ctaClass = 'is-disabled';
    let ctaText = '检查';
    let ctaDisabled = true;

    if (local.narrationActive && local.narrationMode === 'blocked') {
      ctaClass = 'is-ready';
      ctaText = '▶ 点击播放讲解';
      ctaDisabled = false;
    } else if (local.narrationActive) {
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
        <button type="button" class="duo-cta-btn ${ctaClass}" id="btn-u1v-cta" ${ctaDisabled ? 'disabled' : ''}>${ctaText}</button>
      </div>
    `;

    // Bind bottom CTA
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

    // Bind voice pill (when present)
    container.querySelector('#btn-u1v-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      playStepVoice(step);
    });

    // Step 0 bindings (EX1)
    container.querySelector('#btn-ex1-buy')?.addEventListener('click', () => {
      if (local.ex1Count >= 4) {
        audio.gentleWrong();
        local.ex1BudgetWarn = true;
        render();
        return;
      }
      audio.tap();
      local.ex1Count += 1;
      local.ex1BudgetWarn = false;
      local.feedback = null;
      session.persist();
      render();
    });
    container.querySelector('#btn-ex1-undo')?.addEventListener('click', () => {
      if (local.ex1Count <= 0) return;
      audio.tap();
      local.ex1Count -= 1;
      local.ex1BudgetWarn = false;
      local.feedback = null;
      session.persist();
      render();
    });
    container.querySelectorAll('[data-ex1-rm]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk || local.ex1Count <= 0) return;
        audio.tap();
        local.ex1Count -= 1;
        local.ex1BudgetWarn = false;
        local.feedback = null;
        session.persist();
        render();
      });
    });

    // Step 1 bindings (EX2 two-tap pairing of loose 10-tiles -> 4 green dashed groups)
    container.querySelectorAll('[data-ex2-tile]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.ex2Tile);
        if (local.ex2PickedIdx === null) {
          audio.tap();
          local.ex2PickedIdx = idx;
          render();
        } else if (local.ex2PickedIdx === idx) {
          audio.tap();
          local.ex2PickedIdx = null;
          render();
        } else {
          audio.chime();
          local.ex2PickedIdx = null;
          local.ex2Grouped = Math.min(4, local.ex2Grouped + 1);
          session.persist();
          if (local.ex2Grouped === 4 && !local.ex2VoiceDone) {
            playStepVoice(1);
          } else {
            render();
          }
        }
      });
    });

    // Step 2 bindings (EX3)
    container.querySelector('#btn-ex3-buy10')?.addEventListener('click', () => {
      if (local.ex3Count + 10 > 12) {
        audio.gentleWrong();
        local.ex3BudgetWarn = true;
        render();
        return;
      }
      audio.chime();
      local.ex3Count += 10;
      local.ex3TenBought = true;
      local.ex3BudgetWarn = false;
      local.feedback = null;
      session.persist();
      render();
    });
    container.querySelector('#btn-ex3-buy1')?.addEventListener('click', () => {
      if (local.ex3Count + 1 > 12) {
        audio.gentleWrong();
        local.ex3BudgetWarn = true;
        render();
        return;
      }
      audio.tap();
      local.ex3Count += 1;
      local.ex3BudgetWarn = false;
      local.feedback = null;
      session.persist();
      render();
    });
    container.querySelector('#btn-ex3-undo')?.addEventListener('click', () => {
      if (local.ex3Count <= 0) return;
      audio.tap();
      if (local.ex3Count === 10 && local.ex3TenBought) {
        local.ex3Count = 0;
        local.ex3TenBought = false;
      } else {
        local.ex3Count -= 1;
      }
      local.ex3BudgetWarn = false;
      local.feedback = null;
      session.persist();
      render();
    });

    // Step 3 bindings (EX4 method tabs)
    container.querySelectorAll('[data-ex4-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.ex4Tab = b.dataset.ex4Tab;
        render();
      });
    });

    // Step 4 bindings (KN radio)
    container.querySelectorAll('[data-kn-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk) return;
        audio.tap();
        local.knPick = b.dataset.knOpt;
        local.feedback = null;
        render();
      });
    });

    // Numeric blank bindings
    container.querySelectorAll('[data-blank]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const k = b.dataset.blank;
        if (step === 6) openSinglePad(k, { maxLen: 2, order: ['pr2Pipa', 'pr2Tuan'] });
        else openSinglePad(k, { maxLen: 3 });
      });
    });

    refreshVoicePillOnly();
    if (step === 2 && isOk) updateEx3Sync();
    if (step === 7 && isOk) updatePr3Sync();
    session.persist();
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
