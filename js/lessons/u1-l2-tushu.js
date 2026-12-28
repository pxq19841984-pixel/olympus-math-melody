// 第一单元《整数除法（二）》· 第 2 课《图书包装》（雷霆圣殿 · 宙斯守护，t01-l2）
// 严格遵循 2026-12-28 逐题定稿教学母版 + 《奥林匹斯数学冒险 · 样式规范 V1.3》：
// - 8 步递进：例1(480÷40纯动画认识竖式) → 例2(520÷40理解12即120本) → 例3(310÷60判断商的数位) → 例4(460÷40仓库质检理解余数<除数)
//            → 理知识(399÷40 vs 401÷40原位判断商的位数) → 练1(340÷20独立竖式笔算) → 练2(200个机器人零件进一法) → 练3(850本书大箱+小箱综合应用)
// - 全站统一：纯平哑光 8 色插画（BookBundle 第二版 / 纸箱 / RobotPart）、零梯度按钮、原位红绿反馈、逐词精准同步高亮、全站单位标注规范

import { audio } from '../audio.js?v=235';
import { createLessonSession } from '../lesson-session.js?v=240';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=235';
import { keypad } from '../keypad.js?v=244';
import {
  renderLessonShell,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=235';
import { narrationSync } from '../narration-sync.js?v=235';
import { mountDivision2Outro } from '../lesson-outro.js?v=244';
import { T01_L2_AUDIO } from '../t01-l2-audio-manifest.js?v=244';
import {
  renderEditorialBookBundleSVG,
  renderEditorialCardboardBoxSVG,
  renderEditorialRobotPartSVG
} from '../editorial-art.js?v=244';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 2;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识竖式除法（480 ÷ 40）</span>',
  '★ 知识点 1：<span class="kp-text-gold">理解竖式中的数位含义（520 ÷ 40）</span>',
  '★ 知识点 2：<span class="kp-text-gold">商的第一位写在哪里？（310 ÷ 60）</span>',
  '★ 知识点 2：<span class="kp-text-gold">图书仓库质检（余数必须比除数小）</span>',
  '★ 理知识：<span class="kp-text-gold">判断商是几位数</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">用竖式计算 340 ÷ 20 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">创客工坊装箱（进一法）★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">社区图书运输综合挑战 ★★★</span>'
];

const CUE_TEXT = {
  ex1_vdiv: '四百八十本书，每箱装四十本，可以装满多少箱？我们来看看怎样用竖式计算。先看前两位四十八，里面有一个四十，商一写在十位，表示装满十箱。四十八减四十，剩下八个十。把个位的零落下来，就是八十本。八十除以四十等于二，商二写在个位，一共可以装满十二箱。',
  ex2_ok: '这里的十二表示十二个十，也就是一百二十本。把个位的零落下来，一百二十除以四十等于三，商三写在个位。',
  ex2_err1: '仔细看看，竖式中的十二表示十二个一，还是十二个十？',
  ex2_err2: '十位上的十二表示十二个十，十二个十是多少本呢？',
  ex3_ok: '前两位三十一不够除以六十，所以要看到三百一十，商从个位开始。三百一十本可以装满五箱，还剩十本。',
  ex3_err: '装满十箱至少需要六百本。现在只有三百一十本，够不够装十箱呢？',
  ex4_ok: '剩下六十本还够装满一箱。现在只剩二十本，不够再装满一箱。所以余数必须比除数小。',
  ex4_err: '每箱需要四十本。你看看，剩下的六十本还能不能再装满一箱？',
  kn_ok: '先看被除数的前两位。三十九比四十小，商从个位写起。四十等于四十，商从十位写起。所以第二道的商是两位数。',
  kn_err: '比一比被除数的前两位和除数四十，哪一道的前两位够除以四十呢？',
  pr1_err_q1: '先看前两位三十四，里面有几个二十呢？',
  pr1_err_p1: '商的十位乘二十，把积写在三十四下面。',
  pr1_err_r1: '三十四减二十剩十四个十，把个位的零落下来是多少？',
  pr1_err_q2: '再算一算，一百四十除以二十等于几？',
  pr1_err_p2: '七乘二十等于多少？再检查一下这一行。',
  pr1_err_rem: '一百四十减一百四十，最后还剩多少呢？',
  pr2_ok: '两百个零件能装满六箱，还剩二十个。剩下的二十个也要运走，所以至少需要七箱。',
  pr2_err_66: '六个满箱已经算对了，但剩下的二十个零件怎么办？还需要再准备一个箱子吗？',
  pr2_err_full: '想一想，两百里面最多有几个三十呢？',
  pr3_ok: '十二个大箱装了七百二十本，还剩一百三十本。一百三十本可以装满四个小箱，剩下十本也需要一个箱子，所以至少需要五个小箱。',
  pr3_err1: '先算一算，十二个大箱一共装了多少本书？',
  pr3_err2: '大箱装了七百二十本，用总数八百五十减去七百二十，还剩多少本？',
  pr3_err3: '剩下一百三十本，每个小箱最多装三十本。没装满的书也要运走哦。',
  outro_full: '今天，我们学习了怎样用竖式计算除数是整十数的除法。竖式能够记录每个数位的计算过程，剩下的数可以换成更小的计数单位继续除，最后的余数必须比除数小。如果除数不是整十数，怎样更快找到合适的商呢？下一课，我们来学习试商。'
};

function cueObj(id, extra = {}) {
  const meta = T01_L2_AUDIO[id] || {};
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

    // Step 0 (EX1: 480 ÷ 40 pure animation)
    ex1Stage: 0, // 0=init, 1=tens(1,40,400本/10箱), 2=rem 8个十, 3=drop 0 -> 80, 4=ones(2,80,0,2箱), 5=done green 12

    // Step 1 (EX2: 520 ÷ 40 -> 第一步还剩 120 本)
    ex2Ans: '',
    ex2WrongCount: 0,
    ex2Stage: 0, // 0=init, 1=drop 0 -> 120, 2=complete(3,120,0)

    // Step 2 (EX3: 310 ÷ 60 -> 商的第一位写在哪里)
    ex3Pick: '', // 'tens' | 'ones'
    ex3Stage: 0, // 0=before, 1=show 5 & 300 & 10

    // Step 3 (EX4: 460 ÷ 40 图书仓库质检)
    ex4Packed: false,
    ex4WrongStop: false,

    // Step 4 (KN: 哪一道算式的商是两位数？)
    knPick: '', // '399/40' | '401/40'
    knStage: 0, // 0=none, 1=q1 一位数, 2=q2 两位数, 3=conclusion

    // Step 5 (PR1: 340 ÷ 20 独立竖式笔算)
    pr1Q1: '',
    pr1P1: '',
    pr1R1: '',
    pr1Q2: '',
    pr1P2: '',
    pr1Rem: '',
    pr1Checked: false,
    pr1Status: {}, // { pr1Q1: true|false, ... }
    pr1ErrCue: '',

    // Step 6 (PR2: 创客工坊 200 ÷ 30)
    pr2Full: '',
    pr2Need: '',
    pr2Checked: false,
    pr2FullOk: false,
    pr2NeedOk: false,
    pr2WrongCount: 0,
    pr2ErrCue: '',
    pr2Stage: 0, // 0=init, 1=6 full boxes, 2=7th partial box

    // Step 7 (PR3: 社区图书运输 850本)
    pr3Ans: '',
    pr3WrongCount: 0,
    pr3Stage: 0, // 0=init, 1=ask bigTotal, 2=bar(720|剩?本)+ask rem, 3=bar(720|130)+5 small boxes
    pr3BigTotal: '',
    pr3BigSolved: false,
    pr3BigWrong: false,
    pr3Rem: '',
    pr3RemSolved: false,
    pr3RemWrong: false,
    pr3ErrCue: ''
  };
}

const VDIV_ARC_SVG = `<svg width="10" height="28" viewBox="0 0 10 28" aria-hidden="true"><path d="M 1 27 Q 9 14 7 1" fill="none" stroke="#26374E" stroke-width="2.4" stroke-linecap="round"/></svg>`;

export function mountUnit1Lesson2Tushu(container, ctx) {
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
    clearLessonDraft('t01-l2');
    clearActiveLessonId();
    local.phase = 'victory';
    onComplete({
      lessonId: 't01-l2',
      stars: 3,
      energy: local.challengeSolved ? 30 : 20,
      silent: true
    });
    render();
  }

  function restartLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t01-l2');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    lastEnteredStep = -1;
    session.persist();
    render();
  }

  const session = createLessonSession({
    lessonId: 't01-l2',
    totalSteps: TOTAL_STEPS,
    phaseCounts: [4, 1, 3],
    stepLabels: [
      '认识竖式', '理解120本', '商的数位', '仓库质检',
      '商是几位数', '笔算340÷20', '创客装箱', '图书运输'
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
    onFinish: () => {
      cleanupActive();
      keypad.close();
      local.phase = 'outro';
      session.persist();
      render();
    },
    onExitToHome: () => {
      cleanupActive();
      keypad.close();
      document.body.classList.add('olympus-dark-body');
      onBack();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    clearLessonDraft('t01-l2');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    if (directLessonStep !== null) local.step = directLessonStep;
  } else if (directLessonStep !== null) {
    local.phase = 'lesson';
  }

  function openNotes() {
    narrationSync.pause();
    openNotesDialog('图书包装', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">除数是整十数的竖式笔算</div>
        <div>• 先看被除数的前两位：够除，商从<strong>十位</strong>写起（两位数）；不够除，看前三位，商从<strong>个位</strong>写起（一位数）。</div>
        <div>• 每次除后剩下的余数，必须比<strong>除数小</strong>。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">生活中的余数（进一法）</div>
        <div>• 问「装满几箱」看商；问「全部运走至少几箱」时，只要有余数就要再加 1 箱。</div>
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
      if (playingLike) {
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
      || Boolean(local.explained[stepIdx])
      || (stepIdx === 1 && local.ex2WrongCount > 0)
      || (stepIdx === 2 && local.feedback && !local.feedback.ok)
      || (stepIdx === 3 && local.ex4WrongStop)
      || (stepIdx === 4 && local.feedback && !local.feedback.ok)
      || (stepIdx === 5 && Boolean(local.pr1ErrCue))
      || (stepIdx === 6 && (local.pr2Checked || Boolean(local.pr2ErrCue)))
      || (stepIdx === 7 && (local.pr3WrongCount > 0 || Boolean(local.pr3ErrCue)));
    if (!show) return '';
    const isPlaying = local.narrationMode === 'playing' || (local.narrationActive && local.narrationMode !== 'blocked');
    const isBlocked = local.narrationMode === 'blocked';
    return `
      <div class="u1v-voice-row">
        <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${isPlaying ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-u1v-voice">
          <span id="u1v-voice-ico">${isPlaying ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (isBlocked ? '▶' : '↺')}</span>
          <span id="u1v-voice-lbl">${isPlaying ? '正在解说' : (isBlocked ? '点击播讲解' : '重听')}</span>
        </button>
        ${local.narrationActive ? `<button type="button" class="u1v-skip-btn" id="btn-u1v-skip">跳过</button>` : ''}
      </div>
      <div class="f2-fallback-bar" id="u1v-fallback-bar" style="display:none;margin-bottom:6px;">
        <div class="f2-fb-notice"></div>
        <div class="f2-fb-text"></div>
      </div>
    `;
  }

  function skipVoice(stepIdx) {
    narrationSync.stop();
    stopAnimState(animState);
    local.narrationActive = false;
    local.narrationMode = 'ended';
    if (stepIdx === 0) {
      local.ex1Stage = 5;
      local.explained[0] = true;
      local.feedback = { ok: true };
      recordResult(0, true);
    } else if (stepIdx === 1 && local.feedback?.ok) {
      local.ex2Stage = 2;
      local.explained[1] = true;
    } else if (stepIdx === 2 && local.feedback?.ok) {
      local.ex3Stage = 1;
      local.explained[2] = true;
    } else if (stepIdx === 3 && local.feedback?.ok) {
      local.explained[3] = true;
    } else if (stepIdx === 4 && local.feedback?.ok) {
      local.knStage = 3;
      local.explained[4] = true;
    } else if (stepIdx === 6 && local.feedback?.ok) {
      local.pr2Stage = 2;
      local.explained[6] = true;
    } else if (stepIdx === 7 && local.feedback?.ok) {
      local.pr3Stage = 3;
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
    if (stepIdx === 0) {
      local.ex1Stage = 0;
      runVoice([cueObj('ex1_vdiv', {
        subCues: [
          { atSec: 0.10, fn: () => flashEl('#l2-ex1-stem') },
          { atSec: 8.39, fn: () => { local.ex1Stage = 1; render(); flashEl('#ex1-d48'); } },
          { atSec: 10.38, fn: () => flashEl('#ex1-q1') },
          { atSec: 12.36, fn: () => flashEl('#ex1-bar-400, #ex1-lbl-10') },
          { atSec: 13.74, fn: () => { local.ex1Stage = 2; render(); flashEl('#ex1-rem8'); } },
          { atSec: 16.71, fn: () => { local.ex1Stage = 3; render(); flashEl('#ex1-drop0, #ex1-bar-80'); } },
          { atSec: 19.78, fn: () => { local.ex1Stage = 4; render(); flashEl('#ex1-q2, #ex1-lbl-2'); } },
          { atSec: 23.74, fn: () => { local.ex1Stage = 5; render(); flashEl('#ex1-q1, #ex1-q2'); } }
        ]
      })], {
        preDelayMs: 360,
        onDone: () => {
          local.ex1Stage = 5;
          local.explained[0] = true;
          local.feedback = { ok: true };
          recordResult(0, true);
          session.persist();
        }
      });
      return;
    }

    if (stepIdx === 1) {
      if (local.feedback?.ok) {
        local.ex2Stage = 0;
        runVoice([cueObj('ex2_ok', {
          subCues: [
            { atSec: 0.49, fn: () => flashEl('#ex2-r12') },
            { atSec: 2.86, fn: () => flashEl('[data-blank="ex2Ans"]') },
            { atSec: 5.00, fn: () => { local.ex2Stage = 1; render(); flashEl('#ex2-drop0'); } },
            { atSec: 8.46, fn: () => { local.ex2Stage = 2; render(); flashEl('#ex2-q3'); } }
          ]
        })], {
          onDone: () => {
            local.ex2Stage = 2;
            local.explained[1] = true;
            session.persist();
          }
        });
      } else {
        const cid = extra || (local.ex2WrongCount >= 2 ? 'ex2_err2' : 'ex2_err1');
        runVoice([cueObj(cid, {
          subCues: [{ atSec: 1.20, fn: () => flashEl('#ex2-r12') }]
        })]);
      }
      return;
    }

    if (stepIdx === 2) {
      if (local.feedback?.ok) {
        local.ex3Stage = 0;
        runVoice([cueObj('ex3_ok', {
          subCues: [
            { atSec: 0.66, fn: () => flashEl('#ex3-d31') },
            { atSec: 1.72, fn: () => flashEl('#ex3-div60') },
            { atSec: 3.42, fn: () => flashEl('#ex3-d31, #ex3-d0') },
            { atSec: 4.78, fn: () => { local.ex3Stage = 1; render(); flashEl('#ex3-q5'); } },
            { atSec: 7.76, fn: () => flashEl('#ex3-summary') }
          ]
        })], {
          onDone: () => {
            local.ex3Stage = 1;
            local.explained[2] = true;
            session.persist();
          }
        });
      } else {
        runVoice([cueObj('ex3_err', {
          subCues: [{ atSec: 3.57, fn: () => flashEl('#ex3-d31, #ex3-d0') }]
        })]);
      }
      return;
    }

    if (stepIdx === 3) {
      if (local.feedback?.ok) {
        runVoice([cueObj('ex4_ok', {
          subCues: [
            { atSec: 3.88, fn: () => flashEl('#ex4-rem-title') },
            { atSec: 7.16, fn: () => flashEl('#ex4-ineq') }
          ]
        })], {
          onDone: () => {
            local.explained[3] = true;
            session.persist();
          }
        });
      } else {
        runVoice([cueObj('ex4_err', {
          subCues: [{ atSec: 3.19, fn: () => flashEl('#ex4-rem-title') }]
        })]);
      }
      return;
    }

    if (stepIdx === 4) {
      if (local.feedback?.ok) {
        local.knStage = 0;
        runVoice([cueObj('kn_ok', {
          subCues: [
            { atSec: 0.62, fn: () => flashEl('#kn-q1-f2, #kn-q2-f2') },
            { atSec: 2.51, fn: () => flashEl('#kn-q1-f2') },
            { atSec: 3.31, fn: () => flashEl('#kn-q1-d') },
            { atSec: 4.00, fn: () => { local.knStage = 1; render(); flashEl('#kn-q1-tag'); } },
            { atSec: 5.99, fn: () => flashEl('#kn-q2-f2') },
            { atSec: 6.77, fn: () => flashEl('#kn-q2-d') },
            { atSec: 7.38, fn: () => { local.knStage = 2; render(); flashEl('#kn-q2-tag'); } },
            { atSec: 9.48, fn: () => { local.knStage = 3; render(); flashEl('#kn-concl'); } }
          ]
        })], {
          onDone: () => {
            local.knStage = 3;
            local.explained[4] = true;
            session.persist();
          }
        });
      } else {
        runVoice([cueObj('kn_err', {
          subCues: [{ atSec: 1.37, fn: () => flashEl('#kn-q1-f2, #kn-q2-f2') }]
        })]);
      }
      return;
    }

    if (stepIdx === 5) {
      const cid = extra || local.pr1ErrCue;
      if (!cid) return;
      local.pr1ErrCue = cid;
      runVoice([cueObj(cid)]);
      return;
    }

    if (stepIdx === 6) {
      if (local.feedback?.ok) {
        local.pr2Stage = 0;
        runVoice([cueObj('pr2_ok', {
          subCues: [
            { atSec: 1.08, fn: () => { local.pr2Stage = 1; render(); flashEl('.pr2-full-box'); } },
            { atSec: 2.75, fn: () => { local.pr2Stage = 2; render(); flashEl('#pr2-rem-box'); } },
            { atSec: 6.47, fn: () => flashEl('[data-blank="pr2Full"], [data-blank="pr2Need"]') }
          ]
        })], {
          onDone: () => {
            local.pr2Stage = 2;
            local.explained[6] = true;
            session.persist();
          }
        });
      } else {
        const cid = extra || local.pr2ErrCue;
        if (!cid) return;
        local.pr2ErrCue = cid;
        runVoice([cueObj(cid, {
          subCues: [{ atSec: 2.80, fn: () => flashEl(cid === 'pr2_err_66' ? '[data-blank="pr2Need"]' : '[data-blank="pr2Full"]') }]
        })]);
      }
      return;
    }

    if (stepIdx === 7) {
      if (local.feedback?.ok) {
        local.pr3Stage = 3;
        runVoice([cueObj('pr3_ok', {
          subCues: [
            { atSec: 1.48, fn: () => flashEl('#pr3-seg-720') },
            { atSec: 3.01, fn: () => flashEl('#pr3-seg-130') },
            { atSec: 6.07, fn: () => flashEl('.pr3-sbox-full') },
            { atSec: 7.32, fn: () => flashEl('#pr3-sbox-rem') },
            { atSec: 10.52, fn: () => flashEl('[data-blank="pr3Ans"]') }
          ]
        })], {
          onDone: () => {
            local.pr3Stage = 3;
            local.explained[7] = true;
            session.persist();
          }
        });
      } else {
        const cid = extra || local.pr3ErrCue || 'pr3_err1';
        local.pr3ErrCue = cid;
        runVoice([cueObj(cid)]);
      }
    }
  }

  function openSinglePad(key, { maxLen = 3, order = null } = {}) {
    if (local.feedback?.ok) return;
    if (local.narrationActive && !local.feedback?.ok) {
      narrationSync.stop();
      stopAnimState(animState);
      local.narrationActive = false;
      local.narrationMode = 'ended';
    }
    local.activeBlankKey = key;
    if (local.feedback && !local.feedback.ok && local.step !== 5 && local.step !== 6) local.feedback = null;
    render();
    const anchorEl = container.querySelector(`[data-blank="${key}"]`);
    keypad.open({
      value: String(local[key] || ''),
      maxLen,
      allowX: false,
      anchorEl,
      onChange: (val) => {
        local[key] = val;
        if (local.step === 5 && local.pr1Checked) {
          delete local.pr1Status[key];
        }
        if (local.step === 6) {
          if (key === 'pr2Full') local.pr2FullOk = false;
          if (key === 'pr2Need') local.pr2NeedOk = false;
        }
        if (local.step === 7) {
          if (key === 'pr3BigTotal') local.pr3BigWrong = false;
          if (key === 'pr3Rem') local.pr3RemWrong = false;
        }
        session.persist();
        render();
      },
      onSubmit: () => {
        if (Array.isArray(order)) {
          const idx = order.indexOf(key);
          const next = order.slice(idx + 1).find((k) => !local[k] || local.pr1Status?.[k] === false)
            || order.find((k) => k !== key && !local[k]);
          if (next) {
            const nextMaxLen = (next === 'pr1Q1' || next === 'pr1Q2' || next === 'pr1Rem')
              ? 1
              : (next.startsWith('pr1') ? 3 : maxLen);
            openSinglePad(next, { maxLen: nextMaxLen, order });
            return;
          }
        }
        local.activeBlankKey = null;
        keypad.close();
        // Auto-check intermediate helper blanks in PR3 when confirmed
        if (local.step === 7 && key === 'pr3BigTotal' && local.pr3BigTotal.trim()) {
          if (local.pr3BigTotal.trim() === '720') {
            local.pr3BigSolved = true;
            local.pr3BigWrong = false;
            local.pr3Stage = Math.max(local.pr3Stage, 2);
            audio.correct();
            session.persist();
            playStepVoice(7, 'pr3_err2');
          } else {
            local.pr3BigWrong = true;
            audio.gentleWrong();
            session.persist();
            playStepVoice(7, 'pr3_err1');
          }
          return;
        }
        if (local.step === 7 && key === 'pr3Rem' && local.pr3Rem.trim()) {
          if (local.pr3Rem.trim() === '130') {
            local.pr3RemSolved = true;
            local.pr3RemWrong = false;
            local.pr3Stage = 3;
            audio.correct();
            session.persist();
            playStepVoice(7, 'pr3_err3');
          } else {
            local.pr3RemWrong = true;
            audio.gentleWrong();
            session.persist();
            playStepVoice(7, 'pr3_err2');
          }
          return;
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
      case 1: return Boolean(local.ex2Ans.trim());
      case 2: return Boolean(local.ex3Pick);
      case 3: return false; // direct 2-button action inside card
      case 4: return Boolean(local.knPick);
      case 5: return Boolean(local.pr1Q1 && local.pr1P1 && local.pr1R1 && local.pr1Q2 && local.pr1P2 && local.pr1Rem);
      case 6: return Boolean(local.pr2Full.trim() && local.pr2Need.trim());
      case 7: return Boolean(local.pr3Ans.trim());
      default: return false;
    }
  }

  function handleCheck(step) {
    if (!isStepReady(step)) return;
    keypad.close();
    local.activeBlankKey = null;

    if (step === 1) {
      if (local.ex2Ans.trim() === '120') {
        cleanupActive();
        recordResult(1, true);
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(1);
      } else {
        audio.gentleWrong();
        local.ex2WrongCount = (local.ex2WrongCount || 0) + 1;
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(1, local.ex2WrongCount >= 2 ? 'ex2_err2' : 'ex2_err1');
      }
      return;
    }

    if (step === 2) {
      if (local.ex3Pick === 'ones') {
        cleanupActive();
        recordResult(2, true);
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(2);
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(2);
      }
      return;
    }

    if (step === 4) {
      if (local.knPick === '401/40') {
        cleanupActive();
        recordResult(4, true);
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(4);
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(4);
      }
      return;
    }

    if (step === 5) {
      const expected = {
        pr1Q1: '1',
        pr1P1: '20',
        pr1R1: '140',
        pr1Q2: '7',
        pr1P2: '140',
        pr1Rem: '0'
      };
      const order = ['pr1Q1', 'pr1P1', 'pr1R1', 'pr1Q2', 'pr1P2', 'pr1Rem'];
      const errMap = {
        pr1Q1: 'pr1_err_q1',
        pr1P1: 'pr1_err_p1',
        pr1R1: 'pr1_err_r1',
        pr1Q2: 'pr1_err_q2',
        pr1P2: 'pr1_err_p2',
        pr1Rem: 'pr1_err_rem'
      };
      local.pr1Checked = true;
      const status = {};
      let firstErrKey = null;
      for (const k of order) {
        const ok = String(local[k] || '').trim() === expected[k];
        status[k] = ok;
        if (!ok && !firstErrKey) firstErrKey = k;
      }
      local.pr1Status = status;
      if (!firstErrKey) {
        cleanupActive();
        recordResult(5, true);
        audio.correct();
        local.feedback = { ok: true };
        local.pr1ErrCue = '';
        local.explained[5] = true;
        session.persist();
        render();
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(5, errMap[firstErrKey]);
      }
      return;
    }

    if (step === 6) {
      const fOk = local.pr2Full.trim() === '6';
      const nOk = local.pr2Need.trim() === '7';
      local.pr2Checked = true;
      local.pr2FullOk = fOk;
      local.pr2NeedOk = nOk;
      if (fOk && nOk) {
        cleanupActive();
        recordResult(6, true);
        audio.correct();
        local.feedback = { ok: true };
        local.pr2ErrCue = '';
        if (local.pr2WrongCount > 0) {
          local.pr2Stage = 2;
          local.explained[6] = true;
          session.persist();
          render();
        } else {
          session.persist();
          playStepVoice(6);
        }
      } else {
        audio.gentleWrong();
        local.pr2WrongCount = (local.pr2WrongCount || 0) + 1;
        local.feedback = { ok: false, msg: '' };
        const cid = fOk ? 'pr2_err_66' : 'pr2_err_full';
        session.persist();
        playStepVoice(6, cid);
      }
      return;
    }

    if (step === 7) {
      if (local.pr3Ans.trim() === '5') {
        cleanupActive();
        recordResult(7, true);
        local.challengeSolved = true;
        audio.correct();
        local.feedback = { ok: true };
        local.pr3ErrCue = '';
        local.pr3BigSolved = true;
        local.pr3RemSolved = true;
        local.pr3Stage = 3;
        if (local.pr3WrongCount >= 2 || local.pr3RemSolved) {
          local.explained[7] = true;
          session.persist();
          render();
        } else {
          session.persist();
          playStepVoice(7);
        }
      } else {
        audio.gentleWrong();
        local.pr3WrongCount = (local.pr3WrongCount || 0) + 1;
        local.feedback = { ok: false, msg: '' };
        let cid = 'pr3_err1';
        if (local.pr3Stage < 1) {
          local.pr3Stage = 1;
          cid = 'pr3_err1';
        } else if (local.pr3Stage < 2) {
          local.pr3BigSolved = true;
          local.pr3BigTotal = '720';
          local.pr3Stage = 2;
          cid = 'pr3_err2';
        } else {
          local.pr3BigSolved = true;
          local.pr3BigTotal = '720';
          local.pr3RemSolved = true;
          local.pr3Rem = '130';
          local.pr3Stage = 3;
          cid = 'pr3_err3';
        }
        session.persist();
        playStepVoice(7, cid);
      }
    }
  }

  /* ========================================================================
     RENDER EACH STEP (2026-12-28 U1L2 Finalized 8-Step Master Template)
     ======================================================================== */
  function renderStepBody(step) {
    const locked = Boolean(local.feedback?.ok);

    // STEP 0 — 学例题1：480 ÷ 40 纯动画认识竖式（先读题，再算十位→算个位→商12变绿）
    if (step === 0) {
      const st = locked ? 5 : local.ex1Stage;
      return `
        <h2 class="duo-prompt-stem" id="l2-ex1-stem">480 本书，每箱装 40 本，可以装满多少箱？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(0)}

          <!-- Proportional bar: 480本 -> splits into 400本(10箱) + 80本(2箱) -->
          <div style="margin:2px 0 12px;" class="num-font">
            ${st < 1 ? `
              <div style="width:100%;height:32px;border-radius:9px;background:#E5B477;color:#26374E;font-size:14.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">480本</div>
            ` : `
              <div style="display:flex;gap:5px;width:100%;align-items:flex-start;">
                <div style="flex:10;display:flex;flex-direction:column;align-items:center;gap:4px;">
                  <div id="ex1-bar-400" class="u1v-tok" style="width:100%;height:32px;border-radius:9px;background:#5996C9;color:#FAF1DD;font-size:14px;font-weight:900;display:flex;align-items:center;justify-content:center;">400本</div>
                  <div id="ex1-lbl-10" class="u1v-tok" style="font-size:12.5px;font-weight:900;color:#2463A6;">10箱</div>
                </div>
                <div style="flex:2;min-width:56px;display:flex;flex-direction:column;align-items:center;gap:4px;">
                  <div id="ex1-bar-80" class="u1v-tok" style="width:100%;height:32px;border-radius:9px;background:#E5B477;color:#26374E;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">80本</div>
                  <div id="ex1-lbl-2" class="u1v-tok" style="font-size:12.5px;font-weight:900;color:#91613F;visibility:${st >= 4 ? 'visible' : 'hidden'};">2箱</div>
                </div>
              </div>
            `}
          </div>

          <!-- Vertical Long Division 40 ) 4 8 0 -->
          <div style="display:flex;justify-content:center;">
            <div class="u1v-vdiv num-font" style="grid-template-columns:auto 10px 30px 30px 30px auto;">
              <!-- Row 1: Quotient -->
              <div></div><div></div><div></div>
              <div>
                ${st >= 1 ? `<span id="ex1-q1" class="u1v-vdiv-pill u1v-tok ${st >= 5 ? 'is-green' : 'is-blue'}">1</span>` : ''}
              </div>
              <div>
                ${st >= 4 ? `<span id="ex1-q2" class="u1v-vdiv-pill u1v-tok ${st >= 5 ? 'is-green' : 'is-tan'}">2</span>` : ''}
              </div>
              <div></div>

              <!-- Row 2: Top bar -->
              <div></div><div></div>
              <div class="u1v-vdiv-bar"></div>
              <div></div>

              <!-- Row 3: Divisor & Dividend 4 8 0 -->
              <div class="u1v-vdiv-divisor">40</div>
              <div class="u1v-vdiv-arc">${VDIV_ARC_SVG}</div>
              <div id="ex1-d48" class="u1v-tok" style="grid-column:3 / 5;display:flex;width:100%;justify-content:space-around;">
                <span>4</span><span>8</span>
              </div>
              <div style="position:relative;">
                <span>0</span>
                ${st === 3 ? `<span style="position:absolute;left:50%;top:24px;transform:translateX(-50%);font-size:14px;color:#5996C9;font-weight:900;">⇣</span>` : ''}
              </div>
              <div></div>

              <!-- Row 4: 4 0 -->
              ${st >= 1 ? `
                <div></div><div></div>
                <div style="color:#5996C9;">4</div>
                <div style="color:#5996C9;">0</div>
                <div></div><div></div>
              ` : ''}

              <!-- Row 5: Subtraction Line 1 -->
              ${st >= 2 ? `
                <div></div><div></div>
                <div class="u1v-vdiv-subline" style="grid-column:3 / 5;"></div>
                <div></div><div></div>
              ` : ''}

              <!-- Row 6: Remainder 8 (个十) -> 8 0 -->
              ${st >= 2 ? `
                <div></div><div></div><div></div>
                <div id="ex1-rem8" class="u1v-tok">8</div>
                <div id="ex1-drop0" class="u1v-tok" style="color:${st === 3 ? '#5996C9' : '#26374E'};">${st >= 3 ? '0' : ''}</div>
                <div class="u1v-vdiv-note">${st === 2 ? '个十' : ''}</div>
              ` : ''}

              <!-- Row 7: 8 0 -->
              ${st >= 4 ? `
                <div></div><div></div><div></div>
                <div style="color:#91613F;">8</div>
                <div style="color:#91613F;">0</div>
                <div></div>
              ` : ''}

              <!-- Row 8: Subtraction Line 2 -->
              ${st >= 4 ? `
                <div></div><div></div><div></div>
                <div class="u1v-vdiv-subline" style="grid-column:4 / 6;"></div>
                <div></div>
              ` : ''}

              <!-- Row 9: Final 0 -->
              ${st >= 4 ? `
                <div></div><div></div><div></div><div></div>
                <div style="color:${st >= 5 ? '#27966D' : '#26374E'};">0</div>
                <div></div>
              ` : ''}
            </div>
          </div>
        </section>
      `;
    }

    // STEP 1 — 学例题2：520 ÷ 40（理解竖式中的 12 代表 120 本）
    if (step === 1) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const pulse = !locked && !local.activeBlankKey && !local.ex2Ans ? 'is-frac-pulse' : '';
      const cls = locked ? 'is-correct' : (isWrong ? 'is-wrong' : (local.activeBlankKey === 'ex2Ans' ? 'is-active' : pulse));
      const st = local.explained[1] ? 2 : local.ex2Stage;

      return `
        <h2 class="duo-prompt-stem">520 本书，每箱装 40 本。竖式算到这里，还剩多少本没有装箱？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(1)}
          <div style="display:flex;justify-content:center;">
            <div class="u1v-vdiv num-font" style="grid-template-columns:auto 10px 30px 30px 30px auto;">
              <!-- Quotient -->
              <div></div><div></div><div></div>
              <div><span class="u1v-vdiv-pill is-blue">1</span></div>
              <div>${st >= 2 ? `<span id="ex2-q3" class="u1v-vdiv-pill is-green u1v-tok">3</span>` : ''}</div>
              <div></div>

              <!-- Bar -->
              <div></div><div></div>
              <div class="u1v-vdiv-bar"></div>
              <div></div>

              <!-- 40 ) 5 2 0 -->
              <div class="u1v-vdiv-divisor">40</div>
              <div class="u1v-vdiv-arc">${VDIV_ARC_SVG}</div>
              <div>5</div><div>2</div>
              <div style="position:relative;">
                <span>0</span>
                ${st >= 1 ? `<span style="position:absolute;left:50%;top:24px;transform:translateX(-50%);font-size:13px;color:#5996C9;font-weight:900;">⇣</span>` : ''}
              </div>
              <div></div>

              <!-- 4 0 -->
              <div></div><div></div>
              <div>4</div><div>0</div>
              <div></div><div></div>

              <!-- Sub line 1 -->
              <div></div><div></div>
              <div class="u1v-vdiv-subline" style="grid-column:3 / 5;"></div>
              <div></div><div></div>

              <!-- 1 2 (+ dropped 0) -->
              <div></div><div></div>
              <div id="ex2-r12" class="u1v-tok" style="grid-column:3 / 5;display:flex;justify-content:center;">
                <span class="u1v-vdiv-pill is-blue" style="min-width:52px;letter-spacing:8px;padding-left:10px;">12</span>
              </div>
              <div id="ex2-drop0" class="u1v-tok" style="color:#5996C9;">${st >= 1 ? '0' : ''}</div>
              <div class="u1v-vdiv-note">${!locked ? '还剩多少本？' : ''}</div>

              ${st >= 2 ? `
                <div></div><div></div>
                <div>1</div><div>2</div><div>0</div><div></div>
                <div></div><div></div>
                <div class="u1v-vdiv-subline" style="grid-column:3 / 6;"></div>
                <div></div>
                <div></div><div></div><div></div><div></div>
                <div style="color:#27966D;">0</div><div></div>
              ` : ''}
            </div>
          </div>

          ${!locked && local.ex2WrongCount >= 2 ? `
            <div class="num-font" style="text-align:center;font-size:13px;font-weight:900;color:#5996C9;margin-top:8px;">
              12 个十 = ? 本
            </div>
          ` : ''}

          <div class="f2-int-row num-font" style="margin-top:12px;padding-top:10px;border-top:1px dashed #E5DAC5;font-size:18px;font-weight:900;color:#26374E;">
            <span>第一步还剩</span>
            <button type="button" class="f2-int-box ${cls}" data-blank="ex2Ans" style="min-width:64px;height:42px;" ${locked ? 'disabled' : ''}>${local.ex2Ans || '?'}</button>
            <span>本</span>
          </div>
        </section>
      `;
    }

    // STEP 2 — 学例题3：310 ÷ 60（直接点击竖式上方十位/个位候选框）
    if (step === 2) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const st = local.explained[2] ? 1 : local.ex3Stage;
      const tensCls = locked
        ? ''
        : (local.ex3Pick === 'tens' ? (isWrong ? 'is-wrong' : 'is-selected') : (!local.ex3Pick ? 'is-frac-pulse' : ''));
      const onesCls = locked
        ? 'is-correct'
        : (local.ex3Pick === 'ones' ? 'is-selected' : (!local.ex3Pick ? 'is-frac-pulse' : ''));

      return `
        <h2 class="duo-prompt-stem">310 本书，每箱装 60 本，竖式中的第一位商应写在哪一位上？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(2)}
          <div style="display:flex;justify-content:center;">
            <div class="u1v-vdiv num-font" style="grid-template-columns:auto 10px 34px 40px 40px;">
              <!-- Place labels -->
              <div></div><div></div><div></div>
              <div class="u1v-vdiv-hdr">十位</div>
              <div class="u1v-vdiv-hdr">个位</div>

              <!-- Clickable candidate boxes right above quotient bar -->
              <div></div><div></div><div></div>
              <div>
                ${!locked ? `<button type="button" class="u1v-vdiv-cand ${tensCls}" data-ex3-pick="tens">${local.ex3Pick === 'tens' ? '✓' : '?'}</button>` : ''}
              </div>
              <div>
                ${!locked
                  ? `<button type="button" class="u1v-vdiv-cand ${onesCls}" data-ex3-pick="ones">${local.ex3Pick === 'ones' ? '✓' : '?'}</button>`
                  : `<span id="ex3-q5" class="u1v-vdiv-pill is-green u1v-tok" style="font-size:21px;">5</span>`
                }
              </div>

              <!-- Bar -->
              <div></div><div></div>
              <div class="u1v-vdiv-bar"></div>

              <!-- 60 ) 3 1 0 -->
              <div id="ex3-div60" class="u1v-vdiv-divisor u1v-tok">60</div>
              <div class="u1v-vdiv-arc">${VDIV_ARC_SVG}</div>
              <div id="ex3-d31" class="u1v-tok" style="grid-column:3 / 5;display:flex;width:100%;justify-content:space-around;">
                <span>3</span><span>1</span>
              </div>
              <div id="ex3-d0" class="u1v-tok">0</div>

              ${locked && st >= 1 ? `
                <div></div><div></div>
                <div>3</div><div>0</div><div>0</div>
                <div></div><div></div>
                <div class="u1v-vdiv-subline" style="grid-column:3 / 6;"></div>
                <div></div><div></div><div></div>
                <div>1</div><div>0</div>
              ` : ''}
            </div>
          </div>

          ${!locked ? `
            <div style="text-align:center;font-size:13px;font-weight:800;color:#6C5D49;margin-top:10px;">
              点击竖式中对应的数位
            </div>
          ` : `
            <div id="ex3-summary" class="u1v-tok num-font" style="text-align:center;font-size:15px;font-weight:900;color:#27966D;margin-top:10px;">
              装满 5 箱，剩 10 本
            </div>
          `}
        </section>
      `;
    }

    // STEP 3 — 学例题4：图书仓库质检（纸箱 + 6 捆 BookBundle 第二版）
    if (step === 3) {
      const packed = locked || local.ex4Packed;
      return `
        <h2 class="duo-prompt-stem">460 本书，每箱装 40 本。已经装满 10 箱，还剩 60 本。可以结束装箱了吗？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(3)}

          <div style="display:grid;grid-template-columns:126px 1fr;gap:12px;align-items:center;">
            <!-- Left: Cardboard box card -->
            <div style="background:#F6ECDC;border-radius:14px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;gap:6px;">
              ${renderEditorialCardboardBoxSVG({ size: 68 })}
              <div class="num-font" style="font-size:19px;font-weight:900;color:#26374E;">${packed ? '11箱' : '10箱'}</div>
            </div>

            <!-- Right: BookBundle grid (6 bundles -> 4 move into box -> 2 remain!) -->
            <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
              <div id="ex4-rem-title" class="u1v-tok num-font" style="font-size:16px;font-weight:900;color:#26374E;">
                ${packed ? '剩 20 本' : '剩 60 本'}
              </div>
              <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px 6px;width:100%;justify-items:center;">
                ${[0, 1, 2, 3, 4, 5].map((idx) => {
                  const isMoved = packed && idx >= 2;
                  return `
                    <div class="u1v-bundle-item ${isMoved ? 'is-packed' : ''}" style="${isMoved ? 'display:none;' : ''}">
                      ${renderEditorialBookBundleSVG({ size: 42 })}
                      <span class="num-font" style="font-size:11.5px;font-weight:800;color:#26374E;">10本</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          ${packed ? `
            <div id="ex4-ineq" class="u1v-tok num-font" style="text-align:center;font-size:17px;font-weight:900;color:#27966D;margin-top:12px;padding-top:10px;border-top:1px dashed #E5DAC5;">
              20本 ＜ 40本
            </div>
          ` : `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">
              <button type="button" class="u1v-shop-btn ${local.ex4WrongStop ? 'is-wrong' : ''}" id="btn-ex4-stop" style="min-height:46px;font-size:15px;">结束装箱</button>
              <button type="button" class="u1v-shop-btn" id="btn-ex4-pack" style="min-height:46px;font-size:15px;">再装 1 箱</button>
            </div>
          `}
        </section>
      `;
    }

    // STEP 4 — 理知识：哪一道算式的商是两位数？（原位高亮动画，零新增框体！）
    if (step === 4) {
      const checked = Boolean(local.feedback);
      const st = local.explained[4] ? 3 : local.knStage;
      const cls1 = locked
        ? (st >= 1 ? 'is-soft-tan' : '')
        : (checked && local.knPick === '399/40' ? 'is-wrong' : (local.knPick === '399/40' ? 'is-selected' : ''));
      const cls2 = locked
        ? 'is-correct'
        : (local.knPick === '401/40' ? 'is-selected' : '');

      return `
        <h2 class="duo-prompt-stem">哪一道算式的商是两位数？</h2>
        ${renderVoicePillHtml(4)}
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px;">
          <button type="button" class="u1v-radio-opt ${cls1} num-font" style="font-size:19px;font-weight:900;" data-kn-opt="399/40" ${locked ? 'disabled' : ''}>
            <span class="u1v-radio-dot" aria-hidden="true"></span>
            <span><span id="kn-q1-f2" class="u1v-tok" style="padding:0 1px;">39</span>9 ÷ <span id="kn-q1-d" class="u1v-tok">40</span></span>
            ${locked && st >= 1 ? `<span id="kn-q1-tag" class="u1v-opt-tag is-one u1v-tok">一位数</span>` : ''}
          </button>

          <button type="button" class="u1v-radio-opt ${cls2} num-font" style="font-size:19px;font-weight:900;" data-kn-opt="401/40" ${locked ? 'disabled' : ''}>
            <span class="u1v-radio-dot" aria-hidden="true"></span>
            <span><span id="kn-q2-f2" class="u1v-tok" style="padding:0 1px;">40</span>1 ÷ <span id="kn-q2-d" class="u1v-tok">40</span></span>
            ${locked && st >= 2 ? `<span id="kn-q2-tag" class="u1v-opt-tag is-two u1v-tok">两位数</span>` : ''}
          </button>
        </div>

        ${locked && st >= 3 ? `
          <div id="kn-concl" class="u1v-tok" style="text-align:center;font-size:14.5px;font-weight:900;color:#27966D;margin-top:12px;">
            商从十位写起，就是两位数。
          </div>
        ` : ''}
      `;
    }

    // STEP 5 — 练习1：用竖式计算 340 ÷ 20 ★（独立完整笔算，答错定位最早错步保留正确项）
    if (step === 5) {
      const order = ['pr1Q1', 'pr1P1', 'pr1R1', 'pr1Q2', 'pr1P2', 'pr1Rem'];
      const firstEmpty = order.find((k) => !local[k]);
      const clsFor = (k) => {
        if (locked || local.pr1Status?.[k] === true) return 'is-correct';
        if (local.pr1Status?.[k] === false) return 'is-wrong';
        if (local.activeBlankKey === k) return 'is-active';
        if (!local.activeBlankKey && firstEmpty === k) return 'is-frac-pulse';
        return '';
      };

      return `
        <h2 class="duo-prompt-stem">用竖式计算 340 ÷ 20。</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(5)}
          <div style="display:flex;justify-content:center;">
            <div class="u1v-vdiv num-font" style="grid-template-columns:auto 10px 34px 34px 34px;row-gap:6px;">
              <!-- Quotient blanks -->
              <div></div><div></div><div></div>
              <div>
                <button type="button" class="u1v-vdiv-blank ${clsFor('pr1Q1')}" data-blank="pr1Q1" data-step-order="1" ${locked ? 'disabled' : ''}>${local.pr1Q1 || '?'}</button>
              </div>
              <div>
                <button type="button" class="u1v-vdiv-blank ${clsFor('pr1Q2')}" data-blank="pr1Q2" data-step-order="4" ${locked ? 'disabled' : ''}>${local.pr1Q2 || '?'}</button>
              </div>

              <!-- Bar -->
              <div></div><div></div>
              <div class="u1v-vdiv-bar"></div>

              <!-- 20 ) 3 4 0 -->
              <div class="u1v-vdiv-divisor">20</div>
              <div class="u1v-vdiv-arc">${VDIV_ARC_SVG}</div>
              <div>3</div><div>4</div><div>0</div>

              <!-- First product (20) under 3 4 -->
              <div></div><div></div>
              <div style="grid-column:3 / 5;width:100%;">
                <button type="button" class="u1v-vdiv-blank is-wide ${clsFor('pr1P1')}" data-blank="pr1P1" data-step-order="2" ${locked ? 'disabled' : ''}>${local.pr1P1 || '?'}</button>
              </div>
              <div></div>

              <!-- Sub line 1 -->
              <div></div><div></div>
              <div class="u1v-vdiv-subline" style="grid-column:3 / 6;"></div>

              <!-- Remainder + dropped 0 (140) -->
              <div></div><div></div>
              <div style="grid-column:3 / 6;width:100%;">
                <button type="button" class="u1v-vdiv-blank is-wide3 ${clsFor('pr1R1')}" data-blank="pr1R1" data-step-order="3" ${locked ? 'disabled' : ''}>${local.pr1R1 || '?'}</button>
              </div>

              <!-- Second product (140) -->
              <div></div><div></div>
              <div style="grid-column:3 / 6;width:100%;">
                <button type="button" class="u1v-vdiv-blank is-wide3 ${clsFor('pr1P2')}" data-blank="pr1P2" data-step-order="5" ${locked ? 'disabled' : ''}>${local.pr1P2 || '?'}</button>
              </div>

              <!-- Sub line 2 -->
              <div></div><div></div>
              <div class="u1v-vdiv-subline" style="grid-column:3 / 6;"></div>

              <!-- Final remainder (0) -->
              <div></div><div></div><div></div><div></div>
              <div>
                <button type="button" class="u1v-vdiv-blank ${clsFor('pr1Rem')}" data-blank="pr1Rem" data-step-order="6" ${locked ? 'disabled' : ''}>${local.pr1Rem || '?'}</button>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    // STEP 6 — 练习2：创客工坊装箱（200个机器人零件，进一法 ★★）
    if (step === 6) {
      const pulseKey = (!locked && !local.activeBlankKey)
        ? (!local.pr2Full ? 'pr2Full' : (!local.pr2Need ? 'pr2Need' : null))
        : null;
      const clsF = locked || (local.pr2Checked && local.pr2FullOk)
        ? 'is-correct'
        : (local.pr2Checked && !local.pr2FullOk
          ? 'is-wrong'
          : (local.activeBlankKey === 'pr2Full' ? 'is-active' : (pulseKey === 'pr2Full' ? 'is-frac-pulse' : '')));
      const clsN = locked || (local.pr2Checked && local.pr2NeedOk)
        ? 'is-correct'
        : (local.pr2Checked && !local.pr2NeedOk
          ? 'is-wrong'
          : (local.activeBlankKey === 'pr2Need' ? 'is-active' : (pulseKey === 'pr2Need' ? 'is-frac-pulse' : '')));
      const st = local.explained[6] ? 2 : local.pr2Stage;

      return `
        <h2 class="duo-prompt-stem">创客工坊制作了 200 个机器人零件，每箱最多装 30 个。可以装满几个箱子？如果全部运走，至少需要几个箱子？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(6)}

          ${!locked ? `
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0 10px;">
              <div style="display:inline-flex;align-items:center;gap:8px;background:#EBF4FC;border:1.5px solid #BBD8F2;border-radius:12px;padding:6px 14px;">
                ${renderEditorialRobotPartSVG({ size: 34 })}
                <span class="num-font" style="font-size:17px;font-weight:900;color:#2463A6;">200个</span>
              </div>
              <div class="num-font" style="font-size:13px;font-weight:800;color:#6C5D49;">每箱最多 30 个</div>
            </div>
          ` : `
            <div style="margin:4px 0 10px;" class="num-font">
              <div class="u1v-box-grid">
                ${[0, 1, 2, 3, 4, 5].map(() => `
                  <div class="u1v-box-cell pr2-full-box u1v-fade-step ${st >= 1 ? 'is-on' : ''}">
                    <div class="u1v-box-fill is-blue">30个</div>
                  </div>
                `).join('')}
                <div id="pr2-rem-box" class="u1v-box-cell u1v-fade-step ${st >= 2 ? 'is-on' : ''}">
                  <div class="u1v-box-fill is-tan">20个</div>
                </div>
              </div>
              <div style="display:flex;width:100%;gap:4px;margin-top:4px;font-size:11.5px;font-weight:900;">
                <div style="flex:6;text-align:center;color:#2463A6;">6个满箱</div>
                <div style="flex:1;text-align:center;color:#91613F;">未满</div>
              </div>
              <div style="text-align:center;font-size:15px;font-weight:900;color:#26374E;margin-top:6px;">
                200 ÷ 30 = 6……20
              </div>
            </div>
          `}

          <div style="display:flex;align-items:center;justify-content:space-evenly;padding-top:10px;border-top:1px dashed #E5DAC5;" class="num-font">
            <div style="display:flex;align-items:center;gap:5px;font-size:14.5px;font-weight:900;color:#26374E;">
              <span>装满</span>
              <button type="button" class="f2-int-box ${clsF}" data-blank="pr2Full" style="min-width:46px;height:40px;font-size:18px;" ${locked ? 'disabled' : ''}>${local.pr2Full || '?'}</button>
              <span>箱</span>
            </div>
            <div class="f2-dual-frac-sep" aria-hidden="true"></div>
            <div style="display:flex;align-items:center;gap:5px;font-size:14.5px;font-weight:900;color:#26374E;">
              <span>至少</span>
              <button type="button" class="f2-int-box ${clsN}" data-blank="pr2Need" style="min-width:46px;height:40px;font-size:18px;" ${locked ? 'disabled' : ''}>${local.pr2Need || '?'}</button>
              <span>箱</span>
            </div>
          </div>
        </section>
      `;
    }

    // STEP 7 — 练习3：社区图书运输 ★★★（850本，12大箱×60本 + 小箱30本进一法）
    const isWrong = Boolean(local.feedback && !local.feedback.ok);
    const st = locked ? 3 : local.pr3Stage;
    const askBig = !locked && st === 1 && !local.pr3BigSolved;
    const askRem = !locked && st === 2 && !local.pr3RemSolved;
    const pulseAns = !locked && !askBig && !askRem && !local.activeBlankKey && !local.pr3Ans ? 'is-frac-pulse' : '';
    const clsAns = locked ? 'is-correct' : (isWrong ? 'is-wrong' : (local.activeBlankKey === 'pr3Ans' ? 'is-active' : pulseAns));
    const clsBig = local.pr3BigSolved ? 'is-correct' : (local.pr3BigWrong ? 'is-wrong' : (local.activeBlankKey === 'pr3BigTotal' ? 'is-active' : (askBig ? 'is-frac-pulse' : '')));
    const clsRem = local.pr3RemSolved ? 'is-correct' : (local.pr3RemWrong ? 'is-wrong' : (local.activeBlankKey === 'pr3Rem' ? 'is-active' : (askRem ? 'is-frac-pulse' : '')));

    return `
      <h2 class="duo-prompt-stem">社区图书室要运走 850 本书，先装满 12 个大箱，每箱 60 本。剩下的书用每箱最多装 30 本的小箱运走，至少需要几个小箱？</h2>
      <section class="u1v-card is-white" style="padding:14px 12px;">
        ${renderVoicePillHtml(7)}

        ${st < 2 ? `
          <div style="display:flex;justify-content:space-evenly;align-items:flex-end;padding:4px 0 8px;" class="num-font">
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
              ${renderEditorialCardboardBoxSVG({ size: 62 })}
              <span style="font-size:13px;font-weight:900;color:#26374E;">大箱 · 60本</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
              ${renderEditorialCardboardBoxSVG({ size: 46 })}
              <span style="font-size:13px;font-weight:900;color:#26374E;">小箱 · 30本</span>
            </div>
          </div>
          ${askBig ? `
            <div class="f2-int-row num-font" style="margin-top:6px;padding:8px 10px;border-radius:10px;background:#F4F9FE;font-size:14.5px;font-weight:900;color:#2463A6;">
              <span>12 个大箱共装</span>
              <button type="button" class="f2-int-box ${clsBig}" data-blank="pr3BigTotal" style="min-width:58px;height:36px;font-size:16px;">${local.pr3BigTotal || '?'}</button>
              <span>本</span>
            </div>
          ` : ''}
        ` : `
          <!-- Proportional bar 720本 : 130本 + downward arrow to 5 small boxes -->
          <div class="num-font" style="margin-top:2px;">
            <div style="display:flex;gap:5px;width:100%;align-items:flex-start;">
              <div style="flex:72;display:flex;flex-direction:column;align-items:center;gap:3px;">
                <div id="pr3-seg-720" class="u1v-tok" style="width:100%;height:30px;border-radius:8px;background:#5996C9;color:#FAF1DD;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">720本</div>
                <span style="font-size:11.5px;font-weight:800;color:#2463A6;">12个大箱</span>
              </div>
              <div style="flex:13;min-width:68px;display:flex;flex-direction:column;align-items:center;gap:3px;">
                <div id="pr3-seg-130" class="u1v-tok" style="width:100%;height:30px;border-radius:8px;background:#E5B477;color:#26374E;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">${st >= 3 ? '130本' : '剩 ? 本'}</div>
                ${st >= 3 ? `<span style="font-size:13px;font-weight:900;color:#91613F;">↓</span>` : ''}
              </div>
            </div>

            ${askRem ? `
              <div class="f2-int-row num-font" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#F4F9FE;font-size:14.5px;font-weight:900;color:#2463A6;">
                <span>850 − 720 = 还剩</span>
                <button type="button" class="f2-int-box ${clsRem}" data-blank="pr3Rem" style="min-width:58px;height:36px;font-size:16px;">${local.pr3Rem || '?'}</button>
                <span>本</span>
              </div>
            ` : ''}

            ${st >= 3 ? `
              <div class="u1v-box-grid" style="margin-top:4px;">
                ${[0, 1, 2, 3].map(() => `
                  <div class="u1v-box-cell pr3-sbox-full">
                    <div class="u1v-box-fill is-blue">30本</div>
                  </div>
                `).join('')}
                <div id="pr3-sbox-rem" class="u1v-box-cell">
                  <div class="u1v-box-fill is-tan">10本</div>
                </div>
              </div>
            ` : ''}
          </div>
        `}

        <div class="f2-int-row num-font" style="margin-top:12px;padding-top:10px;border-top:1px dashed #E5DAC5;font-size:16px;font-weight:900;color:#26374E;">
          <span>至少需要</span>
          <button type="button" class="f2-int-box ${clsAns}" data-blank="pr3Ans" style="min-width:50px;height:40px;" ${locked ? 'disabled' : ''}>${local.pr3Ans || '?'}</button>
          <span>个小箱</span>
        </div>
      </section>
    `;
  }

  function renderOutro() {
    cleanupActive();
    document.body.classList.add('olympus-dark-body');
    outroCtrl = mountDivision2Outro(container, {
      god: 'zeus',
      unitLabel: '第一单元 · 第 2 课',
      lessonTitle: '图书包装',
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
        badgeKey: 'book',
        kickerText: '雷霆圣殿 · 第 02 课勋章已点亮',
        studentName: state.studentName,
        subText: '太棒了！你已经掌握了除数是整十数的竖式笔算与进一法！',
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
      lessonSub: '第2课 · 图书包装',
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
    } else if (local.narrationActive && (isOk || step === 0)) {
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
      else playStepVoice(step);
    });
    container.querySelector('#btn-u1v-skip')?.addEventListener('click', () => {
      audio.tap();
      skipVoice(step);
    });

    // Step 2: EX3 place candidates
    container.querySelectorAll('[data-ex3-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk) return;
        audio.tap();
        local.ex3Pick = b.dataset.ex3Pick;
        local.feedback = null;
        render();
      });
    });

    // Step 3: EX4 warehouse buttons
    container.querySelector('#btn-ex4-stop')?.addEventListener('click', () => {
      if (isOk) return;
      audio.gentleWrong();
      local.ex4WrongStop = true;
      session.persist();
      playStepVoice(3);
    });
    container.querySelector('#btn-ex4-pack')?.addEventListener('click', () => {
      if (isOk) return;
      audio.correct();
      local.ex4WrongStop = false;
      local.ex4Packed = true;
      recordResult(3, true);
      local.feedback = { ok: true };
      session.persist();
      playStepVoice(3);
    });

    // Step 4: KN radio options
    container.querySelectorAll('[data-kn-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (isOk) return;
        audio.tap();
        local.knPick = b.dataset.knOpt;
        local.feedback = null;
        render();
      });
    });

    // Numeric blanks
    container.querySelectorAll('[data-blank]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const k = b.dataset.blank;
        if (step === 5) {
          const order = ['pr1Q1', 'pr1P1', 'pr1R1', 'pr1Q2', 'pr1P2', 'pr1Rem'];
          const maxLen = (k === 'pr1Q1' || k === 'pr1Q2' || k === 'pr1Rem') ? 1 : 3;
          openSinglePad(k, { maxLen, order });
        } else if (step === 6) {
          openSinglePad(k, { maxLen: 2, order: ['pr2Full', 'pr2Need'] });
        } else {
          openSinglePad(k, { maxLen: 3 });
        }
      });
    });

    refreshVoicePillOnly();
    session.persist();

    // Auto-start Step 0 (EX1) pure animation teaching on first entry
    if (lastEnteredStep !== step) {
      lastEnteredStep = step;
      if (step === 0 && !local.explained[0] && !local.narrationActive) {
        playStepVoice(0);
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
