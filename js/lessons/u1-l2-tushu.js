// 第一单元《整数除法（二）》· 第 2 课《图书包装》（雷霆圣殿 · 宙斯守护，t01-l2）
// 严格遵循 2026-12-28 16:14–17:07 全 13 轮定稿方案 + 《奥林匹斯数学冒险 · 样式规范 V1.5》：
// - 全站复用公共竖式组件 LongDivision（无断缝连续除号、横线拉通至个位右边缘、一格一数字、零位移）
// - 引导提示统一使用规范气泡组件（.b2-float-wrap > .b2-float-tip）
// - 数量插画真实比例（10箱画10箱、透明纸箱装4捆/剩2捆半空、200个→6×30个+2/3宽20个、130本→4×30本+1/3宽10本）
// - 凡自动生成计算结果必交代来源（例2前半段演示52÷40→12→120，后半段孩子在1旁填3）
// - 错题辅导严格从第一个错误步骤开始逐步呼吸高亮引导，绝不全红丢给孩子自己找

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
import { mountDivision2Outro } from '../lesson-outro.js?v=247';
import { T01_L2_AUDIO } from '../t01-l2-audio-manifest.js?v=269';
import { renderLongDivision } from '../long-division.js?v=266';
import {
  renderEditorialBookBundleSVG,
  renderEditorialCardboardBoxSVG,
  renderEditorialTransparentBoxSVG,
  renderEditorialRobotPartSVG
} from '../editorial-art.js?v=268';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 11;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">认识竖式除法（480 ÷ 40）</span>',
  '★ 知识点 1：<span class="kp-text-gold">竖式数位与落零（520 ÷ 40）</span>',
  '★ 知识点 2：<span class="kp-text-gold">商的第一位写在哪里？（310 ÷ 60）</span>',
  '★ 知识点 2：<span class="kp-text-gold">图书仓库质检（余数必须比除数小）</span>',
  '★ 理知识：<span class="kp-text-gold">判断商是几位数</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">用竖式计算 340 ÷ 20 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">创客工坊装箱（进一法）★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">社区图书运输综合挑战 ★★★</span>'
];

const CUE_TEXT = {
  ex1_vdiv: '四百八十本书，每箱装四十本，可以装满多少箱？我们来看看怎样用竖式计算。先看前两位四十八，里面有一个四十，商一写在十位，表示装满十箱。四十八减四十，剩下八个十。把个位的零落下来，就是八十本。八十除以四十等于二，商二写在个位，一共可以装满十二箱。',
  ex2_v4_ok: '先装满十箱，商一写在十位。一乘四十等于四十，这里的四十表示四百本。五十二减四十等于十二，这里的十二表示十二个十。把个位的零落下来，就是剩下的一百二十本。一百二十除以四十等于三，商三写在个位。三乘四十等于一百二十，相减得零，正好装满十三箱。',
  ex2_v4_err1: '十箱，每箱四十本，一共装了多少本？',
  ex2_v4_err2: '已经装了四百本，五百二十减四百，等于多少？',
  ex3_err_v2: '先看被除数的前两位，三十一比六十小，不够除。再看三百一十，商应该写在哪一位呢？',
  ex3_ok_v2: '三十一不够除以六十，要看三百一十。三百一十里面有五个六十，商五写在个位。五乘六十等于三百。三百一十减三百，剩下十。',
  ex4_ok_v3: '一共四百六十本书，已经装满十箱，还剩六十本。每箱装四十本，剩下的六十本里，可以拿出四捆装满一箱。装满封箱，现在一共装满了十一箱。还剩两捆，也就是二十本，只能装半箱，不够再装满一箱。所以余数必须比除数小。',
  ex4_ok_v4: '剩下六十本，还够装满一箱。再装入四十本，就只剩二十本了。二十本不够装满一箱，所以余数必须比除数小。',
  ex4_ok_v5: '一共有四百六十本书，每箱装四十本。已经装满十箱，一共装了四百本。四百六十本减去四百本，还剩六十本。每捆书有十本，每箱需要装四捆。从剩下的六十本中取出四十本，还能再装满一箱。现在已经装满十一箱，还剩二十本。如果再拿来一个空箱，剩下的二十本只能装满半箱，不够再装满一箱。所以四百六十除以四十，商是十一，余数是二十。余数必须比除数小。',
  ex4_ok_v6: '一共有四百六十本书，每箱最多装四十本。已经装满十箱，每箱四十本，一共装了四百本。四百六十本减去四百本，还剩六十本。每捆书有十本，每箱需要装四捆。从剩下的六十本中取出四十本，还能再装满一箱。现在已经装满十一箱，还剩二十本。剩下的二十本不够装满一箱，但也要运走，所以还要再用一个箱子，正好装半箱。四百六十除以四十，商是十一，余数是二十。二十比四十小，余数必须比除数小。所以，剩下的六十本书至少还需要两个箱子，一个装四十本，另一个装二十本。',
  ex4_err_v3: '再想一想，六十本够不够装满一个四十本的纸箱？',
  kn_ok: '先看被除数的前两位。三十九比四十小，商从个位写起。四十等于四十，商从十位写起。所以第二道的商是两位数。',
  kn_err: '比一比被除数的前两位和除数四十，哪一道的前两位够除以四十呢？',
  pr1_g1: '三十四里面有几个二十呢？',
  pr1_g2: '一乘二十等于多少？',
  pr1_g3: '三十四减二十等于多少？',
  pr1_g4: '一百四十里面有几个二十呢？',
  pr1_g5: '七乘二十等于多少？',
  pr1_g6: '一百四十减一百四十等于多少？',
  pr2_ok_v2: '两百个零件，每三十个装一箱，可以装满六箱，还剩二十个。剩下的二十个也要运走，所以至少需要七箱。',
  pr2_err_66: '六个满箱已经算对了，但剩下的二十个零件怎么办？还需要再准备一个箱子吗？',
  pr2_err_full: '想一想，两百里面最多有几个三十呢？',
  pr3_g1: '十二个大箱，每箱六十本，一共装了多少本？',
  pr3_g2: '八百五十本减去七百二十本，还剩多少本？',
  pr3_g3: '剩下一百三十本，每个小箱最多装三十本，至少需要几个小箱？',
  pr3_group_130: '一百三十本可以装满四个小箱，剩下的十本也需要一个小箱，所以至少需要五个小箱。',
  pr3_ok_full: '十二个大箱，每箱六十本，十二乘六十等于七百二十本。一共有八百五十本，减去已经装好的七百二十本，还剩一百三十本。一百三十本可以装满四个小箱，剩下的十本也需要一个小箱，所以至少需要五个小箱。',
  outro_full: '今天，我们学习了怎样用竖式计算除数是整十数的除法。竖式能够记录每个数位的计算过程，剩下的数可以换成更小的计数单位继续除，最后的余数必须比除数小。如果除数不是整十数，怎样更快找到合适的商呢？下一课，我们来学习试商。'
};

// PR1 (340 ÷ 20): 11 single-digit boxes in exact pen-and-paper writing order
const PR1_KEYS = ['pr1Q1', 'pr1P1a', 'pr1P1b', 'pr1R1a', 'pr1R1b', 'pr1R1c', 'pr1Q2', 'pr1P2a', 'pr1P2b', 'pr1P2c', 'pr1Rem'];
const PR1_EXP = {
  pr1Q1: '1',
  pr1P1a: '2', pr1P1b: '0',
  pr1R1a: '1', pr1R1b: '4', pr1R1c: '0',
  pr1Q2: '7',
  pr1P2a: '1', pr1P2b: '4', pr1P2c: '0',
  pr1Rem: '0'
};
const PR1_STEPS = [
  { id: 1, keys: ['pr1Q1'], cue: 'pr1_g1', hl: '#pr1-d3, #pr1-d4, #pr1-div20', tip: '填商的十位' },
  { id: 2, keys: ['pr1P1a', 'pr1P1b'], cue: 'pr1_g2', hl: '[data-blank="pr1Q1"], #pr1-div20', tip: '算 1 × 20' },
  { id: 3, keys: ['pr1R1a', 'pr1R1b', 'pr1R1c'], cue: 'pr1_g3', hl: '#pr1-d3, #pr1-d4, [data-blank="pr1P1a"], [data-blank="pr1P1b"]', tip: '算 34 − 20 再落 0' },
  { id: 4, keys: ['pr1Q2'], cue: 'pr1_g4', hl: '[data-blank="pr1R1a"], [data-blank="pr1R1b"], [data-blank="pr1R1c"], #pr1-div20', tip: '填商的个位' },
  { id: 5, keys: ['pr1P2a', 'pr1P2b', 'pr1P2c'], cue: 'pr1_g5', hl: '[data-blank="pr1Q2"], #pr1-div20', tip: '算 7 × 20' },
  { id: 6, keys: ['pr1Rem'], cue: 'pr1_g6', hl: '[data-blank="pr1R1a"], [data-blank="pr1R1b"], [data-blank="pr1R1c"], [data-blank="pr1P2a"], [data-blank="pr1P2b"], [data-blank="pr1P2c"]', tip: '算最后余数' }
];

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
    ex1Stage: 0, // 0..5

    // Step 1 (EX2: 520 ÷ 40 — Minimalist default "先装满10箱，还剩多少本？" -> 2-stage wrong guide -> 1-to-1 vertical division narration!)
    ex2Stage: 0, // 0=hidden before answer, 1=q1(10箱), 2=40(400本), 3=line+12(12个十), 4=drop0->120(120本), 5=q3, 6=second 120(3×40=120本), 7=line+0, 8=done 正好装满13箱
    ex2Rem: '',
    ex2RemWrong: false,
    ex2WrongCount: 0,

    // Step 2 (EX3: 310 ÷ 60 — clickable place candidates + bubble tip + synced 5×60=300)
    ex3Pick: '', // 'tens' | 'ones'
    ex3Stage: 0, // 0=init, 1=q5, 2=300, 3=line+10

    // Step 3 (EX4: 460 ÷ 40 — "现在可以停止装箱了吗？" 可以/不可以 ✅，保留选项红绿反馈并同步播放装箱动画！)
    ex4Pick: '', // 'stop' | 'cont'
    ex4Packed: false,
    ex4WrongStop: false,
    ex4Anim: 0,

    // Step 4 (KN: 哪一道算式的商是两位数？ + side-by-side LongDivision quotient slots)
    knPick: '',
    knTried: false,
    knStage: 0, // 0=none, 1=399/40 1-slot, 2=401/40 2-slots, 3=done

    // Step 5 (PR1: 340 ÷ 20 — 11 single-digit boxes + step-by-step guided tutoring on error!)
    pr1Q1: '', pr1P1a: '', pr1P1b: '',
    pr1R1a: '', pr1R1b: '', pr1R1c: '',
    pr1Q2: '', pr1P2a: '', pr1P2b: '', pr1P2c: '',
    pr1Rem: '',
    pr1Checked: false,
    pr1TutorStep: 0, // 0=normal, 1..6=guided tutoring active on first wrong step
    pr1ErrCue: '',

    // Step 6 (PR2: 创客工坊 200 ÷ 30 — 200个 bar -> 6×30个 + 2/3-width 20个 in dashed 7th box)
    pr2Full: '',
    pr2Need: '',
    pr2Checked: false,
    pr2FullOk: false,
    pr2NeedOk: false,
    pr2FullWrong: false,
    pr2NeedWrong: false,
    pr2WrongCount: 0,
    pr2ErrCue: '',
    pr2Stage: 0, // 0=before, 1=200 bar, 2=6×30 boxes, 3=7th 2/3 box

    // Step 7 (PR3: 社区图书运输 850本 — 3-step user layout + in-place 130本 5-box finale!)
    pr3Ans: '',
    pr3AnsWrong: false,
    pr3WrongCount: 0,
    pr3Guided: false,
    pr3Step: 0, // guided: 1=ask 720, 2=ask 130 in gold box, 3=show small box & ask 5, 4=in-place 130->5 boxes finale
    pr3OkAnim: 0, // first-try correct auto-demo: 1=720, 2=130, 3=in-place 130->5 boxes
    pr3BigTotal: '',
    pr3BigSolved: false,
    pr3BigWrong: false,
    pr3Rem: '',
    pr3RemSolved: false,
    pr3RemWrong: false,
    pr3ErrCue: ''
  };
}

export function mountUnit1Lesson2Tushu(container, ctx) {
  const { state, onBack, onComplete, directLessonStep = null } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = makeInitialLocal();
  const animState = { timers: [], rafId: null };
  let outroCtrl = null;
  let lastEnteredStep = -1;
  let pr3AutoTimer = null;

  function clearPr3AutoTimer() {
    if (pr3AutoTimer) {
      clearTimeout(pr3AutoTimer);
      pr3AutoTimer = null;
    }
  }

  function advancePr3Step1To2() {
    clearPr3AutoTimer();
    local.activeBlankKey = null;
    keypad.close();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    local.pr3BigSolved = true;
    local.pr3BigWrong = false;
    local.pr3Step = 2;
    audio.correct();
    session.persist();
    playStepVoice(7, 'pr3_g2');
  }

  function advancePr3Step2To3() {
    clearPr3AutoTimer();
    local.activeBlankKey = null;
    keypad.close();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    local.pr3RemSolved = true;
    local.pr3RemWrong = false;
    local.pr3Step = 3;
    local.pr3Ans = '';
    local.pr3AnsWrong = false;
    audio.correct();
    session.persist();
    playStepVoice(7, 'pr3_g3');
  }

  function cleanupActive() {
    clearPr3AutoTimer();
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
    clearLessonDraft('t01-l2');
    clearActiveLessonId();
    onComplete({
      templeId: 't01',
      lessonId: 't01-l2',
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
      '认识竖式', '竖式落零', '商的数位', '仓库质检',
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
      || Boolean(local.explained[stepIdx])
      || (stepIdx === 1 && local.ex2RemWrong)
      || (stepIdx === 2 && local.feedback && !local.feedback.ok)
      || (stepIdx === 3 && local.ex4WrongStop)
      || (stepIdx === 4 && local.feedback && !local.feedback.ok)
      || (stepIdx === 5 && Boolean(local.pr1ErrCue))
      || (stepIdx === 6 && (local.pr2Checked || Boolean(local.pr2ErrCue)))
      || (stepIdx === 7 && (local.pr3Guided || local.pr3WrongCount > 0 || Boolean(local.pr3ErrCue)));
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
      local.ex1Stage = 5;
      local.explained[0] = true;
      local.feedback = { ok: true };
      recordResult(0, true);
    } else if (stepIdx === 1 && local.feedback?.ok) {
      local.ex2Stage = 8;
      local.explained[1] = true;
    } else if (stepIdx === 2 && local.feedback?.ok) {
      local.ex3Stage = 3;
      local.explained[2] = true;
    } else if (stepIdx === 3 && local.feedback?.ok) {
      local.ex4Anim = 16;
      local.explained[3] = true;
    } else if (stepIdx === 4 && local.feedback?.ok) {
      local.knStage = 3;
      local.explained[4] = true;
    } else if (stepIdx === 6 && local.feedback?.ok) {
      local.pr2Stage = 3;
      local.explained[6] = true;
    } else if (stepIdx === 7 && local.feedback?.ok) {
      local.pr3Step = 4;
      local.pr3OkAnim = 3;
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
    // Step 0: EX1 480 ÷ 40 pure animation
    if (stepIdx === 0) {
      local.ex1Stage = 0;
      runVoice([cueObj('ex1_vdiv', {
        subCues: [
          { atSec: 0.10, fn: () => flashEl('#l2-ex1-stem') },
          { atSec: 8.39, fn: () => { local.ex1Stage = 1; render(); flashEl('#ex1-d4, #ex1-d8'); } },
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

    // Step 1: EX2 520 ÷ 40 — direct vertical-division 1-to-1 narration & 2-stage short wrong guidance!
    if (stepIdx === 1) {
      if (local.feedback?.ok) {
        local.ex2Stage = 1;
        runVoice([cueObj('ex2_v4_ok', {
          subCues: [
            { atSec: 0.10, fn: () => { local.ex2Stage = 1; render(); flashEl('#ex2-q1, #ex2-q1-note'); } },
            { atSec: 3.24, fn: () => flashEl('#ex2-q1') },
            { atSec: 3.66, fn: () => flashEl('#ex2-div40') },
            { atSec: 4.39, fn: () => { local.ex2Stage = 2; render(); flashEl('#ex2-p4, #ex2-p0'); } },
            { atSec: 6.47, fn: () => flashEl('#ex2-p4, #ex2-p0, #ex2-p40-note') },
            { atSec: 7.66, fn: () => flashEl('#ex2-d5, #ex2-d2') },
            { atSec: 8.35, fn: () => flashEl('#ex2-p4, #ex2-p0') },
            { atSec: 9.06, fn: () => { local.ex2Stage = 3; render(); flashEl('#ex2-r1, #ex2-r2'); } },
            { atSec: 11.08, fn: () => flashEl('#ex2-r1, #ex2-r2, #ex2-r12-note') },
            { atSec: 12.67, fn: () => { local.ex2Stage = 4; render(); flashEl('#ex2-d0, #ex2-drop0'); } },
            { atSec: 14.91, fn: () => flashEl('#ex2-r1, #ex2-r2, #ex2-drop0, [data-blank="ex2Rem"]') },
            { atSec: 16.39, fn: () => flashEl('#ex2-r1, #ex2-r2, #ex2-drop0') },
            { atSec: 17.49, fn: () => flashEl('#ex2-div40') },
            { atSec: 18.66, fn: () => { local.ex2Stage = 5; render(); flashEl('#ex2-q2-ok'); } },
            { atSec: 20.59, fn: () => { local.ex2Stage = 6; render(); flashEl('#ex2-q2-ok, #ex2-div40, #ex2-p2a, #ex2-p2b, #ex2-p2c'); } },
            { atSec: 22.93, fn: () => { local.ex2Stage = 7; render(); flashEl('#ex2-rem0'); } },
            { atSec: 24.02, fn: () => { local.ex2Stage = 8; render(); flashEl('#ex2-q1, #ex2-q2-ok, #ex2-done-lbl'); } }
          ]
        })], {
          onDone: () => {
            local.ex2Stage = 8;
            local.explained[1] = true;
            session.persist();
          }
        });
      } else if ((local.ex2WrongCount || 1) >= 2) {
        runVoice([cueObj('ex2_v4_err2', {
          subCues: [
            { atSec: 0.71, fn: () => flashEl('#ex2-err-400') },
            { atSec: 1.46, fn: () => flashEl('#ex2-stem-520, #ex2-err-520') },
            { atSec: 2.24, fn: () => flashEl('#ex2-err-400') },
            { atSec: 2.93, fn: () => flashEl('#ex2-err-rem, [data-blank="ex2Rem"]') }
          ]
        })]);
      } else {
        runVoice([cueObj('ex2_v4_err1', {
          subCues: [
            { atSec: 0.10, fn: () => flashEl('#ex2-stem-10, #ex2-err-400') },
            { atSec: 1.22, fn: () => flashEl('#ex2-stem-40, #ex2-err-400') },
            { atSec: 2.64, fn: () => flashEl('#ex2-err-400') }
          ]
        })]);
      }
      return;
    }

    // Step 2: EX3 310 ÷ 60 — 2-choice place selection: whether right or wrong, directly animate & explain!
    if (stepIdx === 2) {
      local.ex3Stage = 0;
      runVoice([cueObj('ex3_ok_v2', {
        subCues: [
          { atSec: 0.10, fn: () => flashEl('#ex3-d3, #ex3-d1') },
          { atSec: 1.43, fn: () => flashEl('#ex3-div60') },
          { atSec: 2.52, fn: () => flashEl('#ex3-d3, #ex3-d1, #ex3-d0') },
          { atSec: 6.41, fn: () => { local.ex3Stage = 1; render(); flashEl('#ex3-q5'); } },
          { atSec: 8.29, fn: () => flashEl('#ex3-q5') },
          { atSec: 8.74, fn: () => flashEl('#ex3-div60') },
          { atSec: 9.43, fn: () => { local.ex3Stage = 2; render(); flashEl('#ex3-p3, #ex3-p0a, #ex3-p0b'); } },
          { atSec: 12.15, fn: () => { local.ex3Stage = 3; render(); flashEl('#ex3-r1, #ex3-r0'); } }
        ]
      })], {
        onDone: () => {
          local.ex3Stage = 3;
          local.explained[2] = true;
          session.persist();
        }
      });
      return;
    }

    // Step 3: EX4 460 ÷ 40 — 锁定原动画内容与移动路径，仅按 ex4_ok_v6 新时长重新校准触发时间！
    if (stepIdx === 3) {
      local.ex4Anim = 1;
      runVoice([cueObj('ex4_ok_v6', {
        subCues: [
          // 1. 一共有460本书，每箱最多装40本。
          { atSec: 0.10, fn: () => { local.ex4Anim = 1; render(); flashEl('#ex4-bar-460'); } },
          { atSec: 1.86, fn: () => { local.ex4Anim = 2; render(); flashEl('#ex4-tbox'); } },
          // 2. 已经装满10箱，每箱40本，一共装了400本。
          { atSec: 4.08, fn: () => { local.ex4Anim = 3; render(); flashEl('#ex4-bar-10'); } },
          { atSec: 6.54, fn: () => flashEl('#ex4-bar-10') },
          // 3. 460本减去400本，还剩60本。
          { atSec: 8.42, fn: () => flashEl('#ex4-bar-460') },
          { atSec: 9.61, fn: () => flashEl('#ex4-bar-10') },
          { atSec: 10.73, fn: () => { local.ex4Anim = 4; render(); flashEl('#ex4-bar-60, #ex4-bundles-right'); } },
          // 4. 每捆书有10本，每箱需要装4捆。
          { atSec: 12.33, fn: () => { local.ex4Anim = 5; render(); flashEl('#ex4-bundle-0'); } },
          { atSec: 13.68, fn: () => { local.ex4Anim = 6; render(); } },
          // 5. 从剩下的60本中取出40本，还能再装满一箱。（4捆书依次飞入透明箱）
          { atSec: 17.38, fn: () => { local.ex4Anim = 7; render(); } },
          { atSec: 18.02, fn: () => { local.ex4Anim = 8; render(); } },
          { atSec: 18.66, fn: () => { local.ex4Anim = 9; render(); } },
          { atSec: 19.30, fn: () => { local.ex4Anim = 10; render(); flashEl('#ex4-tbox'); } },
          // 6. 现在已经装满11箱，还剩20本。
          { atSec: 20.70, fn: () => { local.ex4Anim = 11; render(); flashEl('#ex4-bar-10, #ex4-box11'); } },
          { atSec: 22.59, fn: () => flashEl('#ex4-bar-60, #ex4-bundles-right') },
          // 7. 剩下的20本不够装满一箱，但也要运走，所以还要再用一个箱子，正好装半箱。
          { atSec: 27.83, fn: () => { local.ex4Anim = 12; render(); flashEl('#ex4-tbox'); } },
          { atSec: 29.40, fn: () => { local.ex4Anim = 13; render(); } },
          { atSec: 30.05, fn: () => { local.ex4Anim = 14; render(); } },
          { atSec: 30.75, fn: () => { local.ex4Anim = 15; render(); flashEl('#ex4-tbox'); } },
          // 8. 460除以40，商是11，余数是20。20比40小，余数必须比除数小。
          { atSec: 33.28, fn: () => flashEl('#ex4-bar-10, #ex4-box11') },
          { atSec: 34.40, fn: () => flashEl('#ex4-bar-60, #ex4-tbox') },
          { atSec: 36.16, fn: () => { local.ex4Anim = 16; render(); flashEl('#ex4-rule-pill, #ex4-tbox'); } },
          // 9. 所以，剩下的60本书至少还需要2个箱子，一个装40本，另一个装20本。
          { atSec: 42.30, fn: () => flashEl('#btn-ex4-pack') },
          { atSec: 43.50, fn: () => flashEl('#ex4-box11') },
          { atSec: 44.87, fn: () => flashEl('#ex4-tbox') }
        ]
      })], {
        onDone: () => {
          local.ex4Anim = 16;
          local.explained[3] = true;
          session.persist();
        }
      });
      return;
    }

    // Step 4: KN 399÷40 vs 401÷40 — whether right or wrong, directly explain the answer with synced digit highlights!
    if (stepIdx === 4) {
      local.knStage = 0;
      runVoice([cueObj('kn_ok', {
        subCues: [
          { atSec: 0.62, fn: () => flashEl('#kn-c1-f1, #kn-c1-f2, #kn-c2-f1, #kn-c2-f2') },
          { atSec: 2.51, fn: () => flashEl('#kn-c1-f1, #kn-c1-f2') },
          { atSec: 3.31, fn: () => flashEl('#kn-c1-div') },
          { atSec: 4.00, fn: () => { local.knStage = 1; render(); flashEl('#kn-c1-slot, #kn-c1-tag'); } },
          { atSec: 5.99, fn: () => flashEl('#kn-c2-f1, #kn-c2-f2') },
          { atSec: 6.77, fn: () => flashEl('#kn-c2-div') },
          { atSec: 7.38, fn: () => { local.knStage = 2; render(); flashEl('#kn-c2-slot1, #kn-c2-slot2, #kn-c2-tag'); } },
          { atSec: 9.48, fn: () => { local.knStage = 3; render(); flashEl('#kn-card-2'); } }
        ]
      })], {
        onDone: () => {
          local.knStage = 3;
          local.explained[4] = true;
          session.persist();
        }
      });
      return;
    }

    // Step 5: PR1 340 ÷ 20 — guided step tutoring on first error!
    if (stepIdx === 5) {
      const stepObj = PR1_STEPS.find((s) => s.id === local.pr1TutorStep);
      const cid = extra || stepObj?.cue || local.pr1ErrCue;
      if (!cid) return;
      local.pr1ErrCue = cid;
      runVoice([cueObj(cid, {
        subCues: [
          { atSec: 0.12, fn: () => flashEl(stepObj?.hl || '') }
        ]
      })]);
      return;
    }

    // Step 6: PR2 200 ÷ 30
    if (stepIdx === 6) {
      if (local.feedback?.ok) {
        local.pr2Stage = 1;
        runVoice([cueObj('pr2_ok_v2', {
          subCues: [
            { atSec: 0.10, fn: () => { local.pr2Stage = 1; render(); flashEl('#pr2-bar-200'); } },
            { atSec: 2.65, fn: () => { local.pr2Stage = 2; render(); flashEl('.pr2-full-box'); } },
            { atSec: 4.44, fn: () => { local.pr2Stage = 3; render(); flashEl('#pr2-rem-box'); } },
            { atSec: 8.63, fn: () => flashEl('[data-blank="pr2Full"], [data-blank="pr2Need"]') }
          ]
        })], {
          onDone: () => {
            local.pr2Stage = 3;
            local.explained[6] = true;
            session.persist();
          }
        });
      } else {
        const cid = extra || local.pr2ErrCue;
        if (!cid) return;
        local.pr2ErrCue = cid;
        local.pr2Stage = cid === 'pr2_err_66' ? 3 : 2;
        runVoice([cueObj(cid, {
          subCues: [
            { atSec: 0.25, fn: () => flashEl(cid === 'pr2_err_66' ? '#pr2-rem-box' : '#pr2-bar-200, .pr2-full-box') },
            { atSec: 2.80, fn: () => flashEl(cid === 'pr2_err_66' ? '[data-blank="pr2Need"]' : '[data-blank="pr2Full"]') }
          ]
        })]);
      }
      return;
    }

    // Step 7: PR3 850本 — 3-step guided flow OR first-try full auto-demo + in-place 130本 5-box finale!
    if (stepIdx === 7) {
      if (local.feedback?.ok) {
        if (local.pr3Guided) {
          // Already completed 720 & 130 via 3-step guidance -> play ONLY the Turn 13 finale (130 -> 5 boxes)!
          local.pr3Step = 4;
          runVoice([cueObj('pr3_group_130', {
            subCues: [
              { atSec: 0.10, fn: () => flashEl('#pr3-f-130') },
              { atSec: 1.66, fn: () => flashEl('.pr3-sbox-full') },
              { atSec: 3.02, fn: () => flashEl('#pr3-sbox-rem') },
              { atSec: 5.94, fn: () => flashEl('[data-blank="pr3Ans"]') }
            ]
          })], {
            onDone: () => {
              local.pr3Step = 4;
              local.explained[7] = true;
              session.persist();
            }
          });
        } else {
          // First-try correct -> auto-demo all 3 steps + in-place 130 -> 5 boxes transition!
          local.pr3OkAnim = 1;
          runVoice([cueObj('pr3_ok_full', {
            subCues: [
              { atSec: 0.10, fn: () => flashEl('#pr3-boxes-12, #pr3-seg-blue') },
              { atSec: 3.81, fn: () => { local.pr3OkAnim = 1; render(); flashEl('#pr3-val-720'); } },
              { atSec: 5.96, fn: () => flashEl('#pr3-bar-850') },
              { atSec: 9.83, fn: () => { local.pr3OkAnim = 2; render(); flashEl('#pr3-seg-130'); } },
              { atSec: 11.29, fn: () => { local.pr3OkAnim = 3; render(); flashEl('#pr3-f-130'); } },
              { atSec: 12.85, fn: () => flashEl('.pr3-sbox-full') },
              { atSec: 14.21, fn: () => flashEl('#pr3-sbox-rem') },
              { atSec: 17.42, fn: () => flashEl('[data-blank="pr3Ans"]') }
            ]
          })], {
            onDone: () => {
              local.pr3OkAnim = 3;
              local.explained[7] = true;
              session.persist();
            }
          });
        }
        return;
      }

      const cid = extra || local.pr3ErrCue || 'pr3_g1';
      local.pr3ErrCue = cid;
      if (cid === 'pr3_g1') {
        runVoice([cueObj('pr3_g1', {
          subCues: [
            { atSec: 0.10, fn: () => flashEl('#pr3-boxes-12, #pr3-seg-blue') },
            { atSec: 2.72, fn: () => flashEl('[data-blank="pr3BigTotal"]') }
          ]
        })]);
      } else if (cid === 'pr3_g2') {
        runVoice([cueObj('pr3_g2', {
          subCues: [
            { atSec: 0.10, fn: () => flashEl('#pr3-bar-850') },
            { atSec: 1.51, fn: () => flashEl('#pr3-val-720') },
            { atSec: 2.69, fn: () => flashEl('[data-blank="pr3Rem"]') }
          ]
        })]);
      } else {
        runVoice([cueObj('pr3_g3', {
          subCues: [
            { atSec: 0.61, fn: () => flashEl('#pr3-seg-130') },
            { atSec: 1.87, fn: () => flashEl('#pr3-small-box-icon') },
            { atSec: 4.10, fn: () => flashEl('[data-blank="pr3Ans"]') }
          ]
        })]);
      }
    }
  }

  function findFirstWrongPr1Step() {
    for (const st of PR1_STEPS) {
      const ok = st.keys.every((k) => String(local[k] || '').trim() === PR1_EXP[k]);
      if (!ok) return st.id;
    }
    return 0;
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
    if (local.feedback && !local.feedback.ok && local.step !== 5 && local.step !== 6 && local.step !== 7) {
      local.feedback = null;
    }
    render();
    const anchorEl = container.querySelector(`[data-blank="${key}"]`);
    keypad.open({
      value: String(local[key] || ''),
      maxLen,
      allowX: false,
      anchorEl,
      onChange: (val) => {
        clearPr3AutoTimer();
        local[key] = val;
        if (local.step === 1 && key === 'ex2Rem') local.ex2RemWrong = false;
        if (local.step === 6) {
          if (key === 'pr2Full') {
            local.pr2FullOk = false;
            local.pr2FullWrong = false;
          }
          if (key === 'pr2Need') {
            local.pr2NeedOk = false;
            local.pr2NeedWrong = false;
          }
        }
        if (local.step === 7) {
          if (key === 'pr3BigTotal') local.pr3BigWrong = false;
          if (key === 'pr3Rem') local.pr3RemWrong = false;
          if (key === 'pr3Ans') local.pr3AnsWrong = false;
        }
        session.persist();
        render();

        // Seamless guided step progression: auto-advance 240ms after typing the exact intermediate value!
        if (local.step === 7 && local.pr3Guided) {
          if (key === 'pr3BigTotal' && local.pr3Step === 1 && String(val).trim() === '720') {
            pr3AutoTimer = setTimeout(() => {
              if (local.step === 7 && local.pr3Guided && local.pr3Step === 1 && local.pr3BigTotal.trim() === '720') {
                advancePr3Step1To2();
              }
            }, 240);
          } else if (key === 'pr3Rem' && local.pr3Step === 2 && String(val).trim() === '130') {
            pr3AutoTimer = setTimeout(() => {
              if (local.step === 7 && local.pr3Guided && local.pr3Step === 2 && local.pr3Rem.trim() === '130') {
                advancePr3Step2To3();
              }
            }, 240);
          }
        }
      },
      onSubmit: () => {
        clearPr3AutoTimer();
        local.activeBlankKey = null;
        keypad.close();
        // Auto-check PR1 current guided tutor step right when filled!
        if (local.step === 5 && local.pr1TutorStep > 0) {
          const curStep = PR1_STEPS.find((s) => s.id === local.pr1TutorStep);
          if (curStep && curStep.keys.every((k) => String(local[k] || '').trim() !== '')) {
            handleCheck(5);
            return;
          }
        }
        // Auto-check PR3 guided steps 1 & 2 right on keypad confirm!
        if (local.step === 7 && key === 'pr3BigTotal' && local.pr3BigTotal.trim()) {
          if (local.pr3BigTotal.trim() === '720') {
            advancePr3Step1To2();
          } else {
            local.pr3BigWrong = true;
            audio.gentleWrong();
            session.persist();
            playStepVoice(7, 'pr3_g1');
          }
          return;
        }
        if (local.step === 7 && key === 'pr3Rem' && local.pr3Rem.trim()) {
          if (local.pr3Rem.trim() === '130') {
            advancePr3Step2To3();
          } else {
            local.pr3RemWrong = true;
            audio.gentleWrong();
            session.persist();
            playStepVoice(7, 'pr3_g2');
          }
          return;
        }
        render();
      },
      onClose: () => {
        clearPr3AutoTimer();
        local.activeBlankKey = null;
        if (local.step === 7 && local.pr3Guided) {
          if (key === 'pr3BigTotal' && local.pr3Step === 1 && local.pr3BigTotal.trim() === '720') {
            advancePr3Step1To2();
            return;
          }
          if (key === 'pr3Rem' && local.pr3Step === 2 && local.pr3Rem.trim() === '130') {
            advancePr3Step2To3();
            return;
          }
        }
        render();
      }
    });
  }

  function isStepReady(step) {
    if (local.feedback?.ok) return false;
    switch (step) {
      case 0: return false; // pure animation
      case 1: return Boolean(local.ex2Rem.trim());
      case 2: return Boolean(local.ex3Pick);
      case 3: return Boolean(local.ex4Pick);
      case 4: return Boolean(local.knPick);
      case 5: {
        if (local.pr1TutorStep > 0) {
          const st = PR1_STEPS.find((s) => s.id === local.pr1TutorStep);
          return Boolean(st && st.keys.every((k) => String(local[k] || '').trim() !== ''));
        }
        return PR1_KEYS.every((k) => String(local[k] || '').trim() !== '');
      }
      case 6: return Boolean(local.pr2Full.trim() && local.pr2Need.trim());
      case 7: {
        if (local.pr3Guided && local.pr3Step === 1) return Boolean(local.pr3BigTotal.trim());
        if (local.pr3Guided && local.pr3Step === 2) return Boolean(local.pr3Rem.trim());
        return Boolean(local.pr3Ans.trim());
      }
      default: return false;
    }
  }

  function handleCheck(step) {
    if (!isStepReady(step)) return;
    keypad.close();
    local.activeBlankKey = null;

    if (step === 1) {
      if (local.ex2Rem.trim() === '120') {
        cleanupActive();
        recordResult(1, true);
        audio.correct();
        local.ex2RemWrong = false;
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(1);
      } else {
        audio.gentleWrong();
        local.ex2RemWrong = true;
        local.ex2WrongCount = (local.ex2WrongCount || 0) + 1;
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(1);
      }
      return;
    }

    if (step === 3) {
      cleanupActive();
      const isRight = local.ex4Pick === 'cont';
      if (isRight) {
        recordResult(3, true);
        audio.correct();
      } else {
        if (local.scoredSteps[3] === undefined) local.scoredSteps[3] = false;
        session.markStepResult(3, true);
        audio.gentleWrong();
      }
      local.ex4WrongStop = false;
      local.ex4Packed = true;
      local.feedback = { ok: true };
      session.persist();
      playStepVoice(3);
      return;
    }

    if (step === 2) {
      cleanupActive();
      const isRight = local.ex3Pick === 'ones';
      if (isRight) {
        recordResult(2, true);
        audio.correct();
      } else {
        if (local.scoredSteps[2] === undefined) local.scoredSteps[2] = false;
        session.markStepResult(2, true);
        audio.gentleWrong();
      }
      local.feedback = { ok: true };
      session.persist();
      playStepVoice(2);
      return;
    }

    if (step === 4) {
      cleanupActive();
      local.knTried = true;
      const isRight = local.knPick === '401/40';
      if (isRight) {
        recordResult(4, true);
        audio.correct();
      } else {
        if (local.scoredSteps[4] === undefined) local.scoredSteps[4] = false;
        session.markStepResult(4, true);
        audio.gentleWrong();
      }
      local.feedback = { ok: true };
      session.persist();
      playStepVoice(4);
      return;
    }

    if (step === 5) {
      local.pr1Checked = true;
      const firstWrong = findFirstWrongPr1Step();
      if (firstWrong === 0) {
        cleanupActive();
        recordResult(5, true);
        audio.correct();
        local.feedback = { ok: true };
        local.pr1TutorStep = 0;
        local.pr1ErrCue = '';
        local.explained[5] = true;
        session.persist();
        render();
      } else {
        // Step-by-step guided tutoring: locate FIRST wrong step, keep all earlier steps green, highlight ONLY this step!
        const prevStep = local.pr1TutorStep;
        if (prevStep > 0 && firstWrong > prevStep) {
          audio.correct();
        } else {
          audio.gentleWrong();
        }
        local.pr1TutorStep = firstWrong;
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(5);
      }
      return;
    }

    if (step === 6) {
      const fOk = local.pr2Full.trim() === '6';
      const nOk = local.pr2Need.trim() === '7';
      local.pr2Checked = true;
      local.pr2FullOk = fOk;
      local.pr2NeedOk = nOk;
      local.pr2FullWrong = !fOk;
      local.pr2NeedWrong = !nOk;
      if (fOk && nOk) {
        cleanupActive();
        recordResult(6, true);
        audio.correct();
        local.feedback = { ok: true };
        local.pr2ErrCue = '';
        if (local.pr2WrongCount > 0) {
          local.pr2Stage = 3;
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
      // Handle step 1 or step 2 if user tapped bottom CTA instead of keypad confirm
      if (local.pr3Guided && local.pr3Step === 1) {
        if (local.pr3BigTotal.trim() === '720') {
          advancePr3Step1To2();
        } else {
          local.pr3BigWrong = true;
          audio.gentleWrong();
          session.persist();
          playStepVoice(7, 'pr3_g1');
        }
        return;
      }
      if (local.pr3Guided && local.pr3Step === 2) {
        if (local.pr3Rem.trim() === '130') {
          advancePr3Step2To3();
        } else {
          local.pr3RemWrong = true;
          audio.gentleWrong();
          session.persist();
          playStepVoice(7, 'pr3_g2');
        }
        return;
      }

      if (local.pr3Ans.trim() === '5') {
        cleanupActive();
        recordResult(7, true);
        local.challengeSolved = true;
        audio.correct();
        local.pr3AnsWrong = false;
        local.feedback = { ok: true };
        local.pr3ErrCue = '';
        session.persist();
        playStepVoice(7);
      } else {
        audio.gentleWrong();
        local.pr3WrongCount = (local.pr3WrongCount || 0) + 1;
        local.feedback = { ok: false, msg: '' };
        if (!local.pr3Guided) {
          local.pr3Guided = true;
          local.pr3Step = 1;
          local.pr3Ans = '';
          local.pr3AnsWrong = false;
          session.persist();
          playStepVoice(7, 'pr3_g1');
        } else {
          // Already on step 3 (720 & 130 solved, final answer still wrong)
          local.pr3AnsWrong = true;
          session.persist();
          playStepVoice(7, 'pr3_g3');
        }
      }
    }
  }

  /* ========================================================================
     RENDER EACH STEP (2026-12-28 16:14–17:07 Finalized U1L2 Master)
     ======================================================================== */
  function renderStepBody(step) {
    const locked = Boolean(local.feedback?.ok);

    // STEP 0 — 学例题1：480 ÷ 40（通用 LongDivision：无断缝除号 + 全宽横线）
    if (step === 0) {
      const st = locked ? 5 : local.ex1Stage;
      const rows = [];
      if (st >= 1) {
        rows.push({
          type: 'digits',
          cells: [{ ch: '4', color: '#5996C9' }, { ch: '0', color: '#5996C9' }, null]
        });
      }
      if (st >= 2) {
        rows.push({ type: 'line' });
        rows.push({
          type: 'digits',
          cells: [
            null,
            { ch: '8', id: 'ex1-rem8' },
            st >= 3 ? { ch: '0', id: 'ex1-drop0', color: st === 3 ? '#5996C9' : '#26374E' } : null
          ],
          note: st === 2 ? '个十' : ''
        });
      }
      if (st >= 4) {
        rows.push({
          type: 'digits',
          cells: [null, { ch: '8', color: '#91613F' }, { ch: '0', color: '#91613F' }]
        });
        rows.push({ type: 'line' });
        rows.push({
          type: 'digits',
          cells: [null, null, { ch: '0', color: st >= 5 ? '#27966D' : '#26374E' }]
        });
      }

      return `
        <h2 class="duo-prompt-stem" id="l2-ex1-stem">480 本书，每箱装 40 本，可以装满多少箱？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(0)}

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

          <div style="display:flex;justify-content:center;">
            ${renderLongDivision({
              divisor: '40',
              dividend: [
                { ch: '4', id: 'ex1-d4' },
                { ch: '8', id: 'ex1-d8' },
                { ch: '0', dropArrow: st === 3 }
              ],
              quotient: [
                null,
                st >= 1 ? { ch: '1', id: 'ex1-q1', pill: st >= 5 ? 'green' : 'blue' } : null,
                st >= 4 ? { ch: '2', id: 'ex1-q2', pill: st >= 5 ? 'green' : 'tan' } : null
              ],
              rows
            })}
          </div>
        </section>
      `;
    }

    // STEP 1 — 学例题2：520 ÷ 40（默认极简仅题干+填写框；答对120后渐进展示完整竖式，讲清两个120不同来源并自然收尾13箱！）
    if (step === 1) {
      const st = local.explained[1] ? 8 : local.ex2Stage;
      const showVdiv = locked && st >= 1;
      const remBlankCls = locked
        ? 'is-correct'
        : (local.activeBlankKey === 'ex2Rem'
          ? 'is-active'
          : (local.ex2RemWrong ? 'is-wrong is-frac-pulse' : (!local.ex2Rem ? 'is-frac-pulse' : '')));

      const rows = [];
      if (st >= 2) {
        const pPill = st === 2 ? 'blue' : '';
        rows.push({
          type: 'digits',
          cells: [
            { ch: '4', id: 'ex2-p4', pill: pPill, color: '#2463A6' },
            { ch: '0', id: 'ex2-p0', pill: pPill, color: '#2463A6' },
            null
          ],
          note: st === 2 ? '400本' : '',
          noteId: 'ex2-p40-note',
          noteColor: '#2463A6'
        });
      }
      if (st >= 3) {
        rows.push({ type: 'line' });
        const rPill = st === 3 ? 'blue' : (st === 4 ? 'green' : '');
        const rColor = st === 3 ? '#2463A6' : (st === 4 ? '#1B6D4E' : '#26374E');
        rows.push({
          type: 'digits',
          cells: [
            { ch: '1', id: 'ex2-r1', pill: rPill, color: rColor },
            { ch: '2', id: 'ex2-r2', pill: rPill, color: rColor },
            st >= 4 ? { ch: '0', id: 'ex2-drop0', pill: rPill, color: st === 4 ? '#1B6D4E' : '#5996C9' } : null
          ],
          note: st === 3 ? '12个十' : (st === 4 ? '120本' : ''),
          noteId: 'ex2-r12-note',
          noteColor: st === 3 ? '#2463A6' : '#1B6D4E'
        });
      }
      if (st >= 6) {
        rows.push({
          type: 'digits',
          cells: [
            { ch: '1', id: 'ex2-p2a', pill: st === 6 ? 'tan' : '', color: '#91613F' },
            { ch: '2', id: 'ex2-p2b', pill: st === 6 ? 'tan' : '', color: '#91613F' },
            { ch: '0', id: 'ex2-p2c', pill: st === 6 ? 'tan' : '', color: '#91613F' }
          ],
          note: st === 6 ? '3×40=120本' : '',
          noteColor: '#91613F'
        });
      }
      if (st >= 7) {
        rows.push({ type: 'line' });
        rows.push({
          type: 'digits',
          cells: [null, null, { ch: '0', id: 'ex2-rem0', color: '#27966D' }]
        });
      }

      const showErrGuide = !locked && local.ex2WrongCount > 0;
      const errStage2 = (local.ex2WrongCount || 0) >= 2;
      return `
        <h2 class="duo-prompt-stem"><span id="ex2-stem-520" class="u1v-tok">520 本</span>书，每箱装 <span id="ex2-stem-40" class="u1v-tok">40 本</span>，先装满 <span id="ex2-stem-10" class="u1v-tok">10 箱</span>，还剩多少本？</h2>
        <section class="u1v-card is-white" style="padding:${(showVdiv || showErrGuide) ? '10px 10px 11px' : '22px 14px'};">
          ${renderVoicePillHtml(1)}

          ${showErrGuide ? `
            <div class="num-font" style="display:flex;flex-direction:column;gap:6px;padding-bottom:10px;border-bottom:1px dashed #E5DAC5;margin-bottom:10px;">
              <div id="ex2-err-520" class="u1v-tok" style="width:100%;height:28px;border-radius:8px;background:#26374E;color:#FAF1DD;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">520本</div>
              <div style="display:flex;gap:5px;width:100%;height:32px;">
                <div id="ex2-err-400" class="u1v-tok" style="flex:40;border-radius:8px;background:#5996C9;color:#FAF1DD;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">${errStage2 ? '已装 400本' : '10箱 × 40本 = ?本'}</div>
                <div id="ex2-err-rem" class="u1v-tok" style="flex:12;min-width:74px;border-radius:8px;background:#FEF2F0;border:1.6px dashed #E66E51;color:#B43822;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">还剩 ? 本</div>
              </div>
            </div>
          ` : ''}

          ${showVdiv ? `
            <div style="display:flex;flex-direction:column;align-items:center;gap:3px;padding-bottom:6px;border-bottom:1px dashed #E5DAC5;margin-bottom:7px;">
              ${renderLongDivision({
                divisor: '40',
                divisorId: 'ex2-div40',
                dividend: [
                  { ch: '5', id: 'ex2-d5' },
                  { ch: '2', id: 'ex2-d2' },
                  { ch: '0', id: 'ex2-d0', dropArrow: st === 4 }
                ],
                quotient: [
                  null,
                  { ch: '1', id: 'ex2-q1', pill: (st === 1 || st >= 8) ? 'green' : 'blue' },
                  st >= 5 ? { ch: '3', id: 'ex2-q2-ok', pill: 'green' } : null
                ],
                quotientNote: st === 1 ? '10箱' : '',
                quotientNoteId: 'ex2-q1-note',
                quotientNoteColor: '#1B6D4E',
                rows
              })}
              ${st >= 8 ? `<div id="ex2-done-lbl" class="u1v-tok num-font" style="font-size:14px;font-weight:900;color:#1B6D4E;line-height:1.2;">正好装满 13 箱</div>` : ''}
            </div>
          ` : ''}

          <div class="f2-int-row num-font" style="font-size:${showVdiv ? '15.5px' : '16.5px'};font-weight:900;color:#26374E;">
            <span>还剩</span>
            <button type="button" class="f2-int-box ${remBlankCls}" data-blank="ex2Rem" style="min-width:${showVdiv ? '66px' : '74px'};height:${showVdiv ? '34px' : '42px'};font-size:${showVdiv ? '16px' : '18px'};" ${locked ? 'disabled' : ''}>${locked ? '120' : (local.ex2Rem || '?')}</button>
            <span>本</span>
          </div>
        </section>
      `;
    }

    // STEP 2 — 学例题3：310 ÷ 60（无断缝竖式 + 规范气泡提示 + 5×60=300 同步演示）
    if (step === 2) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const st = local.explained[2] ? 3 : local.ex3Stage;
      const tensCls = locked
        ? ''
        : (local.ex3Pick === 'tens' ? (isWrong ? 'is-wrong' : 'is-selected') : (!local.ex3Pick ? 'is-frac-pulse' : ''));
      const onesCls = locked
        ? 'is-correct'
        : (local.ex3Pick === 'ones' ? 'is-selected' : (!local.ex3Pick ? 'is-frac-pulse' : ''));

      const rows = [];
      if (locked && st >= 2) {
        rows.push({
          type: 'digits',
          cells: [
            { ch: '3', id: 'ex3-p3', color: '#5996C9' },
            { ch: '0', id: 'ex3-p0a', color: '#5996C9' },
            { ch: '0', id: 'ex3-p0b', color: '#5996C9' }
          ]
        });
      }
      if (locked && st >= 3) {
        rows.push({ type: 'line' });
        rows.push({
          type: 'digits',
          cells: [null, { ch: '1', id: 'ex3-r1' }, { ch: '0', id: 'ex3-r0' }]
        });
      }

      return `
        <h2 class="duo-prompt-stem">310 本书，每箱装 60 本，竖式中的第一位商应写在哪一位上？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(2)}

          ${!locked ? `
            <div class="b2-float-wrap" style="margin:0 0 8px;padding-left:88px;">
              <div class="b2-float-tip" style="--tip-arrow:50%;">
                <span class="b2-float-txt">点击竖式中对应的数位</span>
              </div>
            </div>
          ` : ''}

          <div style="display:flex;justify-content:center;">
            ${renderLongDivision({
              divisor: '60',
              divisorId: 'ex3-div60',
              placeHeaders: ['', '十位', '个位'],
              dividend: [
                { ch: '3', id: 'ex3-d3' },
                { ch: '1', id: 'ex3-d1' },
                { ch: '0', id: 'ex3-d0' }
              ],
              quotient: [
                null,
                !locked ? { type: 'cand', pickKey: 'tens', cls: tensCls, label: local.ex3Pick === 'tens' ? '✓' : '?' } : null,
                !locked
                  ? { type: 'cand', pickKey: 'ones', cls: onesCls, label: local.ex3Pick === 'ones' ? '✓' : '?' }
                  : (st >= 1 ? { ch: '5', id: 'ex3-q5', pill: 'green' } : null)
              ],
              rows
            })}
          </div>
        </section>
      `;
    }

    // STEP 3 — 学例题4：图书仓库质检（"现在可以停止装箱了吗？" 保留「可以/不可以」按钮 + 完整8步严谨移动装箱动画！）
    if (step === 3) {
      const a = local.explained[3] ? 16 : local.ex4Anim;
      const showVisual = locked && a >= 1;
      const showLeftCol = a >= 3;
      const showRightCol = a >= 4;
      const show11 = a >= 11;
      const showTbox = showVisual && ((a >= 2 && a <= 10) || a >= 12);

      let tboxFilled = 0;
      let animateSlot = -1;
      if (a >= 7 && a <= 10) {
        tboxFilled = a - 6; // 1..4
        if (!local.explained[3]) animateSlot = tboxFilled - 1;
      } else if (a >= 13) {
        tboxFilled = a === 13 ? 1 : 2;
        if (!local.explained[3] && (a === 13 || a === 14)) animateSlot = tboxFilled - 1;
      }

      let rightCount = 0;
      if (a >= 4 && a <= 6) rightCount = 6;
      else if (a >= 7 && a <= 10) rightCount = 6 - (a - 6); // 5,4,3,2
      else if (a === 11 || a === 12) rightCount = 2;
      else if (a === 13) rightCount = 1;
      else if (a >= 14) rightCount = 0;

      const tboxLabel = a >= 13 ? '剩 20 本' : '每箱 40 本（4 捆）';
      const pickedStopWrong = locked && local.ex4Pick === 'stop';
      const stopCls = pickedStopWrong
        ? 'is-wrong'
        : (!locked && local.ex4Pick === 'stop' ? 'is-selected' : '');
      const contCls = locked
        ? 'is-correct'
        : (local.ex4Pick === 'cont' ? 'is-selected' : '');

      return `
        <h2 class="duo-prompt-stem">460 本书要全部装箱运走，每箱最多装 40 本。已经装满 10 箱，还剩 60 本。至少还需要几个箱子？</h2>
        <section class="u1v-card is-white" style="padding:${showVisual ? '10px 10px' : '14px 12px'};">
          ${renderVoicePillHtml(3)}

          ${showVisual ? `
            <div class="num-font" style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px;">
              <!-- Bar 1: 460本书 -->
              <div id="ex4-bar-460" class="u1v-tok" style="width:100%;height:26px;border-radius:8px;background:#26374E;color:#FAF1DD;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">460本书</div>

              <!-- Shared 2-Column Aligned Layout (progressively revealed: 10箱 400本 -> 60本 -> 11箱 440本 + 20本) -->
              ${showLeftCol ? `
                <div style="display:flex;gap:6px;width:100%;align-items:flex-start;">
                  <!-- Left Column -->
                  <div style="flex:${show11 ? 85 : 76};min-width:0;display:flex;flex-direction:column;gap:6px;transition:flex 0.45s ease;">
                    <div id="ex4-bar-10" class="u1v-tok" style="width:100%;height:26px;border-radius:8px;background:#5996C9;color:#FAF1DD;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">${show11 ? '装满 11 箱（440本）' : '10箱（400本）'}</div>
                    <div id="ex4-boxes-row" class="u1v-tok" style="width:100%;padding:0;display:grid;grid-template-columns:repeat(${show11 ? 11 : 10}, minmax(0, 1fr));gap:2px;align-items:center;">
                      ${Array.from({ length: show11 ? 11 : 10 }).map((_, idx) => `
                        <span ${idx === 10 ? `id="ex4-box11" class="u1v-tok ${!local.explained[3] && a === 11 ? 'ex4-box11-land' : ''}" style="display:flex;align-items:center;justify-content:center;padding:1px;border-radius:5px;background:#E6F5EE;outline:1.5px solid #27966D;"` : `class="${!local.explained[3] && a === 3 ? 'ex4-box-pop' : ''}" style="display:flex;align-items:center;justify-content:center;${!local.explained[3] && a === 3 ? `animation-delay:${(idx * 0.08).toFixed(2)}s;` : ''}"`}>
                          ${renderEditorialCardboardBoxSVG({ size: 22 }).replace('<svg ', '<svg style="width:100%;height:auto;display:block;" ')}
                        </span>
                      `).join('')}
                    </div>
                  </div>

                  <!-- Right Column -->
                  <div style="flex:${show11 ? 15 : 24};min-width:${show11 ? '46px' : '66px'};display:flex;flex-direction:column;gap:6px;align-items:center;transition:flex 0.45s ease;visibility:${showRightCol ? 'visible' : 'hidden'};">
                    <div id="ex4-bar-60" class="u1v-tok" style="width:100%;height:26px;border-radius:8px;background:#E5B477;color:#26374E;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;">${show11 ? '20本' : '60本'}</div>
                    <div id="ex4-bundles-right" class="u1v-tok" style="width:100%;min-height:36px;padding:0;display:grid;grid-template-columns:repeat(${rightCount <= 2 ? 2 : 3}, minmax(0, 1fr));gap:2px;align-items:center;justify-items:center;">
                      ${Array.from({ length: rightCount }).map((_, idx) => `
                        <span ${idx === 0 ? 'id="ex4-bundle-0" class="u1v-tok"' : ''} style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;padding:0;">
                          ${renderEditorialBookBundleSVG({ size: 20 }).replace('<svg ', '<svg style="width:100%;max-width:21px;height:auto;display:block;" ')}
                          ${idx === 0 && a === 5 ? `<span style="position:absolute;top:-15px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:9.5px;font-weight:900;color:#2463A6;background:#EBF4FC;border:1px solid #5996C9;border-radius:999px;padding:0 5px;line-height:1.3;">10本</span>` : ''}
                        </span>
                      `).join('')}
                    </div>
                  </div>
                </div>
              ` : ''}

              <!-- Enlarged centered transparent 4-slot packing box -->
              ${showTbox ? `
                <div style="display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:2px;">
                  <div class="num-font" style="font-size:13px;font-weight:900;color:${a >= 13 ? '#A6331D' : '#91613F'};">${tboxLabel}</div>
                  ${renderEditorialTransparentBoxSVG({
                    id: 'ex4-tbox',
                    cls: 'u1v-tok',
                    filled: tboxFilled,
                    size: 104,
                    highlightEmpty: a >= 15,
                    animateSlot,
                    sweepSlots: !local.explained[3] && a === 6
                  })}
                  ${a >= 16 ? `
                    <div id="ex4-rule-pill" class="u1v-tok" style="margin-top:3px;padding:2px 11px;border-radius:999px;background:#E6F5EE;border:1.2px solid #27966D;color:#1B6D4E;font-size:12.5px;font-weight:900;">
                      460 ÷ 40 ＝ 11 …… 20（余数 20 ＜ 40）
                    </div>
                  ` : ''}
                </div>
              ` : (a === 11 ? `
                <div style="height:122px;display:flex;align-items:center;justify-content:center;">
                  <span style="padding:5px 14px;border-radius:999px;background:#E6F5EE;border:1.4px solid #27966D;color:#1B6D4E;font-size:13px;font-weight:900;">✓ 第 11 箱装满归位，还剩 20 本</span>
                </div>
              ` : '')}
            </div>
          ` : ''}

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <button type="button" class="u1v-choice-btn ${stopCls} num-font" id="btn-ex4-stop" style="min-height:${showVisual ? '40px' : '46px'};font-size:15px;" ${locked ? 'disabled' : ''}>${pickedStopWrong ? '✗ 1个' : '1个'}</button>
            <button type="button" class="u1v-choice-btn ${contCls} num-font" id="btn-ex4-pack" style="min-height:${showVisual ? '40px' : '46px'};font-size:15px;" ${locked ? 'disabled' : ''}>${locked ? '✓ 2个' : '2个'}</button>
          </div>
        </section>
      `;
    }

    // STEP 4 — 理知识：哪一道算式的商是两位数？（提交后保留用户误选标红✗，正确答案标绿✓，下方左侧竖式卡保持中性边框）
    if (step === 4) {
      const showCompare = locked || local.knTried;
      const st = local.explained[4] ? 3 : local.knStage;
      const picked1Wrong = locked && local.knPick === '399/40';
      const cls1 = picked1Wrong ? 'is-wrong' : (!locked && local.knPick === '399/40' ? 'is-selected' : '');
      const cls2 = locked ? 'is-correct' : (local.knPick === '401/40' ? 'is-selected' : '');

      return `
        <h2 class="duo-prompt-stem">哪一道算式的商是两位数？</h2>
        ${renderVoicePillHtml(4)}

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
          <button type="button" class="u1v-radio-opt ${cls1} num-font" style="font-size:18px;font-weight:900;padding:10px 14px;" data-kn-opt="399/40" ${locked ? 'disabled' : ''}>
            <span class="u1v-radio-dot" aria-hidden="true">${picked1Wrong ? '✕' : ''}</span>
            <span><span id="kn-q1-f2" class="u1v-tok" style="padding:0 1px;">39</span>9 ÷ 40</span>
          </button>
          <button type="button" class="u1v-radio-opt ${cls2} num-font" style="font-size:18px;font-weight:900;padding:10px 14px;" data-kn-opt="401/40" ${locked ? 'disabled' : ''}>
            <span class="u1v-radio-dot" aria-hidden="true">${locked ? '✓' : ''}</span>
            <span><span id="kn-q2-f2" class="u1v-tok" style="padding:0 1px;">40</span>1 ÷ 40</span>
          </button>
        </div>

        ${showCompare ? `
          <div id="kn-compare-box" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
            <!-- Left card: 399 ÷ 40 (neutral clean border, NO red frame!) -->
            <div style="background:#FFFDF8;border:1.6px solid #E5DAC5;border-radius:14px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;">
              ${renderLongDivision({
                compact: true,
                divisor: '40',
                divisorId: 'kn-c1-div',
                dividend: [
                  { ch: '3', id: 'kn-c1-f1', pill: 'blue' },
                  { ch: '9', id: 'kn-c1-f2', pill: 'blue' },
                  { ch: '9' }
                ],
                quotient: [
                  null,
                  null,
                  st >= 1 ? { type: 'slot', id: 'kn-c1-slot', cls: 'is-blue' } : null
                ]
              })}
              <span id="kn-c1-tag" class="u1v-opt-tag is-one u1v-tok" style="margin:0;visibility:${st >= 1 ? 'visible' : 'hidden'};">39＜40 · 一位数</span>
            </div>

            <!-- Right card: 401 ÷ 40 (40 = 40 -> 2 green/mint quotient slots starting at tens place) -->
            <div id="kn-card-2" class="u1v-tok" style="background:${st >= 3 ? '#EEF8F3' : '#FFFDF8'};border:1.8px solid ${st >= 3 ? '#27966D' : '#E5DAC5'};border-radius:14px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;">
              ${renderLongDivision({
                compact: true,
                divisor: '40',
                divisorId: 'kn-c2-div',
                dividend: [
                  { ch: '4', id: 'kn-c2-f1', pill: 'blue' },
                  { ch: '0', id: 'kn-c2-f2', pill: 'blue' },
                  { ch: '1' }
                ],
                quotient: [
                  null,
                  st >= 2 ? { type: 'slot', id: 'kn-c2-slot1', cls: 'is-green' } : null,
                  st >= 2 ? { type: 'slot', id: 'kn-c2-slot2', cls: 'is-mint' } : null
                ]
              })}
              <span id="kn-c2-tag" class="u1v-opt-tag is-two u1v-tok" style="margin:0;visibility:${st >= 2 ? 'visible' : 'hidden'};">40＝40 · 两位数</span>
            </div>
          </div>
          ${locked && st >= 3 ? `
            <div style="text-align:center;font-size:13.5px;font-weight:900;color:#27966D;margin-top:8px;">
              前两位够除，商从十位写起，就是两位数。
            </div>
          ` : ''}
        ` : ''}
      `;
    }

    // STEP 5 — 练习1：340 ÷ 20（一格一数字 LongDivision + 错题逐步辅导定位第一个错步！）
    if (step === 5) {
      const tutorStep = local.pr1TutorStep || 0;
      const curTutorObj = PR1_STEPS.find((s) => s.id === tutorStep) || null;
      const firstEmpty = PR1_KEYS.find((k) => !local[k]);

      const blankFor = (k, stepOrder) => {
        const owner = PR1_STEPS.find((s) => s.keys.includes(k));
        let cls = '';
        if (locked) {
          cls = 'is-correct';
        } else if (tutorStep > 0) {
          if (owner.id < tutorStep) {
            cls = 'is-correct';
          } else if (owner.id === tutorStep) {
            const isExactOk = String(local[k] || '').trim() === PR1_EXP[k];
            const firstBadInStep = owner.keys.find((x) => String(local[x] || '').trim() !== PR1_EXP[x]);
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
        <h2 class="duo-prompt-stem">用竖式计算 340 ÷ 20。</h2>
        <section class="u1v-card is-white" style="padding:12px;">
          ${renderVoicePillHtml(5)}

          ${!locked && curTutorObj ? `
            <div class="b2-float-wrap" style="margin:0 0 8px;">
              <div class="b2-float-tip" style="--tip-arrow:50%;">
                <span class="b2-float-tag">第 ${curTutorObj.id} 步</span>
                <span class="b2-float-txt">${curTutorObj.tip}</span>
              </div>
            </div>
          ` : ''}

          <div style="display:flex;justify-content:center;">
            ${renderLongDivision({
              divisor: '20',
              divisorId: 'pr1-div20',
              dividend: [
                { ch: '3', id: 'pr1-d3' },
                { ch: '4', id: 'pr1-d4' },
                { ch: '0', id: 'pr1-d0' }
              ],
              quotient: [null, blankFor('pr1Q1', 1), blankFor('pr1Q2', 7)],
              rows: [
                { type: 'digits', cells: [blankFor('pr1P1a', 2), blankFor('pr1P1b', 3), null] },
                { type: 'line' },
                { type: 'digits', cells: [blankFor('pr1R1a', 4), blankFor('pr1R1b', 5), blankFor('pr1R1c', 6)] },
                { type: 'digits', cells: [blankFor('pr1P2a', 8), blankFor('pr1P2b', 9), blankFor('pr1P2c', 10)] },
                { type: 'line' },
                { type: 'digits', cells: [null, null, blankFor('pr1Rem', 11)] }
              ]
            })}
          </div>
        </section>
      `;
    }

    // STEP 6 — 练习2：创客工坊装箱（200个长条 → 下方6×30个 + 2/3宽20个虚线箱，删除多余算式文案！）
    if (step === 6) {
      const pulseKey = (!locked && !local.activeBlankKey)
        ? (!local.pr2Full ? 'pr2Full' : (!local.pr2Need ? 'pr2Need' : null))
        : null;
      const clsF = locked || local.pr2FullOk
        ? 'is-correct'
        : (local.activeBlankKey === 'pr2Full'
          ? 'is-active'
          : (local.pr2FullWrong ? 'is-wrong is-frac-pulse' : (pulseKey === 'pr2Full' ? 'is-frac-pulse' : '')));
      const clsN = locked || local.pr2NeedOk
        ? 'is-correct'
        : (local.activeBlankKey === 'pr2Need'
          ? 'is-active'
          : (local.pr2NeedWrong ? 'is-wrong is-frac-pulse' : (pulseKey === 'pr2Need' ? 'is-frac-pulse' : '')));
      const st = local.explained[6] ? 3 : local.pr2Stage;

      return `
        <h2 class="duo-prompt-stem">创客工坊制作了 200 个机器人零件，每箱最多装 30 个。可以装满几个箱子？如果全部运走，至少需要几个箱子？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(6)}

          ${!(locked || local.pr2Checked) ? `
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0 10px;">
              <div style="display:inline-flex;align-items:center;gap:8px;background:#EBF4FC;border:1.5px solid #BBD8F2;border-radius:12px;padding:6px 14px;">
                ${renderEditorialRobotPartSVG({ size: 34 })}
                <span class="num-font" style="font-size:17px;font-weight:900;color:#2463A6;">200个</span>
              </div>
              <div class="num-font" style="font-size:13px;font-weight:800;color:#6C5D49;">每箱最多 30 个</div>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:10px;" class="num-font">
              <!-- Top total bar: exact width matches 200 (6×30 + 20 = 200) -->
              <div style="display:flex;width:100%;">
                <div id="pr2-bar-200" class="u1v-tok" style="flex:20;height:28px;border-radius:8px;background:#5996C9;color:#FAF1DD;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">200个</div>
                <div style="flex:1;"></div>
              </div>

              <!-- Segmented boxes row: 6 equal 30个 boxes + 1 dashed box with 2/3-width 20个 fill -->
              <div style="display:flex;gap:3px;width:100%;align-items:stretch;">
                ${[0, 1, 2, 3, 4, 5].map(() => `
                  <div class="pr2-full-box u1v-fade-step ${st >= 2 ? 'is-on' : ''}" style="flex:1;height:30px;border-radius:7px;border:1.5px solid #91613F;padding:2px;background:#FAF6EE;display:flex;">
                    <div style="width:100%;height:100%;border-radius:5px;background:#5996C9;color:#FAF1DD;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;">30个</div>
                  </div>
                `).join('')}
                <div id="pr2-rem-box" class="u1v-cap-box u1v-fade-step ${st >= 3 ? 'is-on' : ''}">
                  <div class="u1v-cap-fill" style="width:66.67%;"></div>
                  <span class="u1v-cap-lbl">20个</span>
                </div>
              </div>

              <!-- Brackets: 6箱 under left 6 boxes | 1箱 under right 7th dashed box -->
              <div style="display:flex;gap:3px;width:100%;align-items:flex-start;">
                <div class="u1v-fade-step ${st >= 2 ? 'is-on' : ''}" style="flex:6;display:flex;flex-direction:column;align-items:center;">
                  <div style="width:94%;height:6px;border-left:1.6px solid #5996C9;border-right:1.6px solid #5996C9;border-bottom:1.6px solid #5996C9;border-radius:0 0 4px 4px;"></div>
                  <span style="font-size:12px;font-weight:900;color:#26374E;margin-top:2px;">6箱</span>
                </div>
                <div class="u1v-fade-step ${st >= 3 ? 'is-on' : ''}" style="flex:1;display:flex;flex-direction:column;align-items:center;">
                  <div style="height:6px;"></div>
                  <span style="font-size:12px;font-weight:900;color:#91613F;margin-top:2px;">1箱</span>
                </div>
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

    // STEP 7 — 练习3：社区图书运输（严格按交互图示 1:1 还原：解说1 -> 解说2 -> 解说3，12箱单排对齐 + 递进引导！）
    const showFinale = (locked && local.pr3Guided && local.pr3Step >= 4) || (locked && !local.pr3Guided && local.pr3OkAnim >= 3);
    const showGuidedBoard = !showFinale && (local.pr3Guided || (locked && !local.pr3Guided));
    const gStep = local.pr3Step || 1;
    const show60Labels = locked || local.pr3BigSolved;
    const show130Solved = local.pr3RemSolved || (locked && local.pr3OkAnim >= 2);
    const showBottomAnsRow = !local.pr3Guided || gStep >= 3 || locked;
    const isAnsWrong = Boolean(local.pr3AnsWrong && !locked);
    const needAnsPulse = !locked && !local.activeBlankKey && (!local.pr3Guided || gStep >= 3);
    const clsAns = locked
      ? 'is-correct'
      : (local.activeBlankKey === 'pr3Ans'
        ? 'is-active'
        : `${isAnsWrong ? 'is-wrong' : ''} ${needAnsPulse ? 'is-frac-pulse' : ''}`.trim());
    const clsBig = local.pr3BigSolved
      ? 'is-correct'
      : (local.activeBlankKey === 'pr3BigTotal' ? 'is-active' : (local.pr3BigWrong ? 'is-wrong is-frac-pulse' : (gStep === 1 ? 'is-frac-pulse' : '')));
    const clsRem = local.activeBlankKey === 'pr3Rem'
      ? 'is-active'
      : (local.pr3RemWrong ? 'is-wrong is-frac-pulse' : 'is-frac-pulse');
    const tightBoxSvg = renderEditorialCardboardBoxSVG({ size: 18 })
      .replace('viewBox="0 0 110 92"', 'viewBox="12 18 86 64"')
      .replace('<svg ', '<svg style="width:100%;height:auto;display:block;" ');
    const smallTightBoxSvg = renderEditorialCardboardBoxSVG({ size: 12 })
      .replace('viewBox="0 0 110 92"', 'viewBox="12 18 86 64"')
      .replace('<svg ', '<svg style="width:13px;height:auto;display:block;" ');
    const renderGreenDashedBrace = (withArrow = false) => `
      <div class="pr3-green-brace" style="width:100%;display:flex;align-items:flex-start;height:7px;margin-top:4px;">
        <svg width="7" height="7" viewBox="0 0 7 7" style="display:block;flex-shrink:0;overflow:visible;" aria-hidden="true">
          <path d="M 0.6 0.4 C 0.6 4.5, 2.4 6.4, 7 6.4" fill="none" stroke="#2D9B6E" stroke-width="1.2" stroke-dasharray="2.3 1.5" stroke-linecap="round"/>
        </svg>
        <svg width="100%" height="7" style="display:block;flex:1;min-width:0;overflow:visible;" aria-hidden="true">
          <line x1="0" y1="6.4" x2="100%" y2="6.4" stroke="#2D9B6E" stroke-width="1.2" stroke-dasharray="2.2 1.8"/>
        </svg>
        <svg width="7" height="7" viewBox="0 0 7 7" style="display:block;flex-shrink:0;overflow:visible;" aria-hidden="true">
          <path d="M 6.4 0.4 C 6.4 4.5, 4.6 6.4, 0 6.4" fill="none" stroke="#2D9B6E" stroke-width="1.2" stroke-dasharray="2.3 1.5" stroke-linecap="round"/>
        </svg>
      </div>
      ${withArrow ? `
        <svg width="10" height="19" viewBox="0 0 10 19" style="display:block;margin-top:-0.5px;margin-bottom:5px;" aria-hidden="true">
          <line x1="5" y1="0.6" x2="5" y2="13.8" stroke="#2D9B6E" stroke-width="1.2" stroke-dasharray="2.2 1.8" stroke-linecap="round"/>
          <polygon points="2.2,13.2 7.8,13.2 5,18.4" fill="#2D9B6E"/>
        </svg>
      ` : ''}
    `;

    return `
      <h2 class="duo-prompt-stem">社区图书室要运走 850 本书，先装满 12 个大箱，每箱 60 本。剩下的书用小箱装，每个小箱最多装 30 本，至少需要几个小箱？</h2>
      <section class="u1v-card is-white" style="padding:12px 10px;">
        ${renderVoicePillHtml(7)}

        ${showFinale ? `
          <!-- Finale: In-place transition to expanded 130本 -> 4 full 30本 + 1 one-third 10本 small box -->
          <div class="num-font" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0 2px;">
            <div id="pr3-f-130" class="u1v-tok" style="width:100%;height:30px;border-radius:8px;background:#E5B477;color:#26374E;font-size:14px;font-weight:900;display:flex;align-items:center;justify-content:center;">130本</div>
            <div style="font-size:14px;font-weight:900;color:#91613F;line-height:1;">↓</div>
            <div style="display:flex;gap:4px;width:100%;">
              ${[0, 1, 2, 3].map(() => `
                <div class="pr3-sbox-full" style="flex:1;height:30px;border-radius:7px;border:1.5px solid #91613F;padding:2px;background:#FAF6EE;display:flex;">
                  <div style="width:100%;height:100%;border-radius:5px;background:#5996C9;color:#FAF1DD;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;">30本</div>
                </div>
              `).join('')}
              <div id="pr3-sbox-rem" class="u1v-cap-box">
                <div class="u1v-cap-fill" style="width:33.33%;"></div>
                <span class="u1v-cap-lbl">10本</span>
              </div>
            </div>
          </div>
        ` : showGuidedBoard ? `
          <!-- User 3-Stage Interactive Diagram (解说1 -> 解说2 -> 解说3) -->
          <div class="num-font" style="display:flex;flex-direction:column;gap:6px;">
            <div id="pr3-bar-850" class="u1v-tok" style="width:100%;height:28px;border-radius:7px;background:#1A2B44;color:#FFFFFF;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">850本书</div>

            <div style="display:flex;gap:6px;width:100%;align-items:flex-start;">
              <!-- Left column: Blue bar + 12 single-row flush cardboard boxes (+ 60本 labels) + green dashed brace + [?]/[720] -->
              <div style="flex:77;min-width:0;display:flex;flex-direction:column;align-items:center;">
                <div id="pr3-seg-blue" class="u1v-tok" style="width:100%;height:28px;border-radius:7px;background:#5996C9;color:#FFFFFF;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">12个大箱 每箱60本</div>

                <div id="pr3-boxes-12" class="u1v-tok" style="padding:0;display:grid;grid-template-columns:repeat(12, minmax(0, 1fr));gap:3px;width:100%;margin-top:7px;">
                  ${Array.from({ length: 12 }).map(() => `
                    <div style="display:flex;flex-direction:column;align-items:center;min-width:0;">
                      ${tightBoxSvg}
                      ${show60Labels ? `<span style="font-size:8px;font-weight:800;color:#8D816F;line-height:1.1;margin-top:2px;white-space:nowrap;transform:scale(0.84);transform-origin:top center;">60本</span>` : ''}
                    </div>
                  `).join('')}
                </div>

                <!-- Flush full-width green dashed rounded brace + longer center downward arrow -->
                ${renderGreenDashedBrace(true)}

                <div id="pr3-val-720" class="u1v-tok" style="display:flex;align-items:center;justify-content:center;">
                  ${locked || local.pr3BigSolved ? `
                    <span style="min-width:54px;height:36px;padding:0 10px;border-radius:10px;background:#EAF6F0;border:1.6px solid #27966D;color:#1B6D4E;font-size:16px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;">720</span>
                  ` : `
                    <button type="button" class="f2-int-box ${clsBig}" data-blank="pr3BigTotal" style="min-width:48px;height:40px;font-size:16px;border-radius:11px;">${local.pr3BigTotal || '?'}</button>
                  `}
                </div>
              </div>

              <!-- Right column: Tan bar (blank on 解说1 -> [?] input on 解说2 -> 130本 + small 30本 box + brace on 解说3) -->
              <div style="flex:23;min-width:0;display:flex;flex-direction:column;align-items:center;">
                ${(local.pr3Guided && gStep === 2 && !local.pr3RemSolved) ? `
                  <button type="button" class="u1v-pr3-gold-blank ${clsRem}" data-blank="pr3Rem">${local.pr3Rem || '?'}</button>
                ` : `
                  <div id="pr3-seg-130" class="u1v-tok" style="width:100%;height:28px;border-radius:7px;background:#E5B477;color:#1A2B44;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">
                    ${show130Solved ? '130本' : ''}
                  </div>
                `}

                ${show130Solved ? `
                  <div id="pr3-small-box-icon" class="u1v-tok" style="width:100%;padding:0;display:flex;flex-direction:column;align-items:center;margin-top:7px;">
                    <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:26.5px;">
                      ${smallTightBoxSvg}
                      <span style="font-size:8px;font-weight:800;color:#8D816F;line-height:1.1;margin-top:2px;white-space:nowrap;transform:scale(0.88);transform-origin:top center;">30本</span>
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        ` : `
          <!-- Clean initial state before first attempt -->
          <div style="display:flex;justify-content:space-evenly;align-items:flex-end;padding:4px 0 6px;" class="num-font">
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
              ${renderEditorialCardboardBoxSVG({ size: 60 })}
              <span style="font-size:13px;font-weight:900;color:#26374E;">大箱 · 60本</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
              ${renderEditorialCardboardBoxSVG({ size: 44 })}
              <span style="font-size:13px;font-weight:900;color:#26374E;">小箱 · 30本</span>
            </div>
          </div>
        `}

        ${showBottomAnsRow ? `
          <div class="f2-int-row num-font" style="margin-top:10px;padding-top:10px;border-top:1px solid #EFE7D6;font-size:16px;font-weight:900;color:#26374E;">
            <span>至少需要</span>
            <button type="button" class="f2-int-box ${clsAns}" data-blank="pr3Ans" style="min-width:48px;height:40px;border-radius:11px;" ${locked ? 'disabled' : ''}>${local.pr3Ans || '?'}</button>
            <span>个小箱</span>
          </div>
        ` : ''}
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

    // Step 3: EX4 option selection (可以 / 不可以)
    container.querySelector('#btn-ex4-stop')?.addEventListener('click', () => {
      if (isOk) return;
      audio.tap();
      local.ex4Pick = 'stop';
      local.ex4WrongStop = false;
      local.feedback = null;
      render();
    });
    container.querySelector('#btn-ex4-pack')?.addEventListener('click', () => {
      if (isOk) return;
      audio.tap();
      local.ex4Pick = 'cont';
      local.ex4WrongStop = false;
      local.feedback = null;
      render();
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
        if (step === 1) {
          openSinglePad(k, { maxLen: k === 'ex2Rem' ? 3 : 1 });
        } else if (step === 5) {
          openSinglePad(k, { maxLen: 1 });
        } else if (step === 6) {
          openSinglePad(k, { maxLen: 2 });
        } else {
          openSinglePad(k, { maxLen: 3 });
        }
      });
    });

    refreshVoicePillOnly();
    session.persist();

    // Auto-start Step 0 (EX1 pure animation) ONLY on first entry — Step 1 enters quiet with minimalist prompt!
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
