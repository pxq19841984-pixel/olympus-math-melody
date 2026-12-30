// 第一单元《整数除法（二）》· 第 1 课《捐旧还绿》（雷霆圣殿 · 宙斯守护，t01-l1）
// 严格遵循 2026-12-28 逐题定稿教学母版 + 《奥林匹斯数学冒险 · 样式规范 V1.1》：
// - 简单知识轻交互，核心知识深交互，综合应用重思考
// - 信息合并与原位反馈（答对框变绿、答错框变红，零冗余「✓ 回答正确」角标与重复解释卡）
// - 全站语音与视觉逐词精准同步（.u1v-sync-flash 单次柔和高亮，支持「跳过」直达完整终态与「重听」）
// - 8 步递进：例1(80÷20直答) → 例2(用1/10来数同步动画) → 例3(360÷30独立迁移) → 例4(780÷60三解法自动导览)
//            → 理知识(420÷70边界辨析+3帧转换) → 练1(双算式逐词对比) → 练2(红绳与答框合并原位反馈) → 练3(161页补足推理+6×20精准对齐)

import { audio } from '../audio.js?v=252';
import { createLessonSession } from '../lesson-session.js?v=265';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=235';
import { keypad } from '../keypad.js?v=279';
import {
  renderLessonShell,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=265';
import { narrationSync } from '../narration-sync.js?v=235';
import { mountDivision1Outro } from '../lesson-outro.js?v=247';
import { T01_L1_AUDIO } from '../t01-l1-audio-manifest.js?v=244';
import { renderEditorialTreeSVG } from '../editorial-art.js?v=244';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">整十数除法（80 ÷ 20）</span>',
  '★ 知识点 1：<span class="kp-text-gold">为什么 80 ÷ 20 = 8 ÷ 2（计数单位）</span>',
  '★ 知识点 2：<span class="kp-text-gold">口算迁移（360 ÷ 30）</span>',
  '★ 知识点 2：<span class="kp-text-gold">780 ÷ 60（一题多解）</span>',
  '★ 理知识：<span class="kp-text-gold">什么时候可以换计数单位？</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">括号里最大能填几 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">编织中国结 ★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">161 页故事书挑战 ★★★</span>'
];

const CUE_TEXT = {
  ex2_compare_v2: '为什么八十除以二十可以变成八除以二呢？看上面，八个一，每两个分一组，一共四组。如果把每个一换成十，总数变成八十，每组变成二十，但还是四组。所以，八十除以二十可以用八除以二来算。',
  ex3_ok: '三百六十和三十都用十来数，变成三十六除以三，等于十二。',
  ex4_wrong: '试试刚才学过的方法，都用十来数。七十八除以六等于多少呢？',
  ex4_m2_v2: '用十来数，七百八十除以六十，就变成七十八除以六，等于十三。',
  ex4_m3_v2: '反过来想，六十乘几等于七百八十？六十乘十三正好等于七百八十，所以商是十三。',
  ex4_m1_v2: '把七百八十元拆成六百元和一百八十元，六百正好是六十的十倍。每棵六十元，分别除以六十，得到十棵和三棵，合起来就是十三棵。',
  kn_ok: '四百二十是四十二个十，七十是七个十，都用十来数，就是四十二除以七。计算结果不变。',
  kn_wrong: '被除数和除数都要用相同的计数单位来数，不能只改变其中一个数。',
  pr1_cmp: '填五，得到三百五十，比三百六十小；填六，得到四百二十，超过三百六十。所以最大只能填五。',
  pr2_err_tuan_s1: '再算一算，七百八十除以六十等于多少？',
  pr2_err_tuan_s2: '可以把七百八十除以六十，转化成七十八除以六来算一算。',
  pr2_err1_pipa: '琵琶结再算一算：用五百六十厘米编琵琶结，每个用八十厘米，五百六十除以八十等于几呢？',
  pr2_ok: '五百六十厘米，每八十厘米编一个琵琶结，可以编七个。用一千三百四十减去五百六十，还剩七百八十厘米。每六十厘米编一个团锦结，可以编十三个。',
  pr3_err1: '相邻两页相差一，它们加起来是八十一，想想是哪两页？',
  pr3_book_ok: '太棒了！已经读完第四十一页，用一百六十一减去四十一，再除以每天读的二十页。',
  pr3_book_err: '相邻两页相差一，八十一减一再除以二，想想这两页分别是多少？',
  pr3_err2: '八十一减一再除以二，得到四十，下一页就是四十一。已经读完四十一页，还剩多少页呢？',
  pr3_err3: '一百六十一减四十一，还剩一百二十页。每天读二十页，一百二十除以二十等于多少天？',
  pr3_reason_v2: '相邻两页相差一。八十一减一再除以二，得到四十。所以这两页是四十和四十一。已经读到四十一页，还剩一百二十页。每天读二十页，正好还要六天。',
  outro_full_v2: '今天，我们学习了除数是整十数的口算方法。我们可以换计数单位，把八十除以二十转化为熟悉的八除以二。遇到较大的数，还可以拆成容易计算的两部分，或者借助乘法来求商。下一课，我们将学习怎样用竖式记录这些计算过程。'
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
    phase: 'lesson',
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

    // Step 0 (EX1: 80 ÷ 20 direct answer)
    ex1Ans: '',

    // Step 1 (EX2: 为什么 80÷20=8÷2, synchronized visual teaching — NO 8-tile clicking!)
    ex2Stage: 0, // 0=init, 1=top 4x1, 2=bottom 4x10 appear, 3=eq2+conclusion done
    ex2Started: false,

    // Step 2 (EX3: 360 ÷ 30 direct transfer)
    ex3Ans: '',

    // Step 3 (EX4: 780 ÷ 60, 3-tab auto-tour: 换单位 → 想乘法 → 拆分法)
    ex4Ans: '',
    ex4WrongShown: false,
    ex4Tab: 'unit', // 'unit' | 'mul' | 'split'
    ex4M1Step: 0, // 0..6 progressive reveal inside 拆分法
    ex4M2Step: 0, // 0..2 progressive reveal inside 换单位
    ex4M3Step: 0, // 0..2 progressive reveal inside 想乘法

    // Step 4 (KN: 下面哪一道除法可以用 42 ÷ 7 来计算？)
    knPick: '', // '420/70' | '420/7'
    knFrame: 0, // 0=none, 1=420÷70, 2=42个十÷7个十, 3=42÷7

    // Step 5 (PR1: 70 × □ < 360, two-equation comparison)
    pr1Ans: '',
    pr1Stage: 0, // 0=none, 1=row1, 2=row2, 3=conclusion

    // Step 6 (PR2: 编织中国结, merged rope + in-place boxes)
    pr2Pipa: '',
    pr2Tuan: '',
    pr2Checked: false,
    pr2PipaOk: false,
    pr2TuanOk: false,
    pr2WrongCount: 0,
    pr2TuanWrongCount: 0,
    pr2ErrCue: '',

    // Step 7 (PR3: 161页故事书, interactive book blanks on wrong answer + progressive bar)
    pr3Ans: '',
    pr3WrongCount: 0,
    pr3ErrCue: '',
    pr3Stage: 0, // 0=init, 1=formula+40, 2=41+sum, 2.5=41+剩?页, 3=progress bar 120, 4=6x20 aligned under 120
    pr3BookActive: false,
    pr3BookSolved: false,
    pr3BookWrong: false,
    pr3AnsWrong: false,
    pr3PageL: '',
    pr3PageR: ''
  };
}

export function mountUnit1Lesson1Juanjiu(container, ctx) {
  const { state, onBack, onComplete, previewVictory = false, jumpToOutro = false } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();

  const local = makeInitialLocal();
  const animState = { timers: [], rafId: null };
  let outroCtrl = null;
  let lastEnteredStep = -1;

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

  // Unified single-pulse attention flash (Design System V1.1: runs ONCE and naturally restores!)
  function flashEl(selector) {
    const els = container.querySelectorAll(selector);
    els.forEach((el) => {
      el.classList.remove('u1v-sync-flash');
      void el.offsetWidth;
      el.classList.add('u1v-sync-flash');
    });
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
    lastEnteredStep = -1;
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  const session = createLessonSession({
    lessonId: 't01-l1',
    templeId: 't01',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '80÷20', '计数单位', '360÷30', '780÷60',
      '理知识', '70×□＜360', '中国结', '161页故事书'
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
        <div>• 用 10 来数：80 是 8 个十，20 是 2 个十；计数单位变了，组数没变。</div>
        <div>• 被除数和除数必须用<strong>相同的计数单位</strong>来数（420 ÷ 70 = 42 ÷ 7）。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:11px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">一题多解（780 ÷ 60 = 13）</div>
        <div>• 拆分法：600 ÷ 60 = 10，180 ÷ 60 = 3，10 + 3 = 13。</div>
        <div>• 换单位：78 个十 ÷ 6 个十 = 78 ÷ 6 = 13。</div>
        <div>• 想乘法：60 × 13 = 780。</div>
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
      || (stepIdx === 3 && local.ex4WrongShown)
      || (stepIdx === 4 && local.feedback && !local.feedback.ok)
      || (stepIdx === 6 && (local.pr2Checked || Boolean(local.pr2ErrCue)))
      || (stepIdx === 7 && (local.pr3WrongCount > 0 || Boolean(local.pr3ErrCue)));
    if (!show) return '';
    const isPlaying = local.narrationMode === 'playing';
    const isBlocked = local.narrationMode === 'blocked';
    return `
      <div class="u1v-voice-row">
        <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${isPlaying ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-u1v-voice">
          <span id="u1v-voice-ico">${isPlaying ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (isBlocked ? '▶' : '↺')}</span>
          <span id="u1v-voice-lbl">${isPlaying ? '正在解说' : (isBlocked ? '点击播讲解' : '重听')}</span>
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
    if (stepIdx === 1) {
      local.ex2Stage = 3;
      local.explained[1] = true;
      local.feedback = { ok: true };
      recordResult(1, true);
    } else if (stepIdx === 2 && local.feedback?.ok) {
      local.explained[2] = true;
    } else if (stepIdx === 3 && local.feedback?.ok) {
      local.ex4M1Step = 6;
      local.ex4M2Step = 2;
      local.ex4M3Step = 2;
      local.explained[3] = true;
    } else if (stepIdx === 4 && local.feedback?.ok) {
      local.knFrame = 3;
      local.explained[4] = true;
    } else if (stepIdx === 5) {
      local.pr1Stage = 3;
      local.explained[5] = true;
    } else if (stepIdx === 6 && local.feedback?.ok) {
      local.explained[6] = true;
    } else if (stepIdx === 7) {
      if (local.feedback?.ok) {
        local.pr3Stage = 4;
        local.explained[7] = true;
      } else if (local.pr3ErrCue === 'pr3_err2') {
        local.pr3Stage = Math.max(local.pr3Stage, 2.5);
      } else if (local.pr3ErrCue === 'pr3_err3') {
        local.pr3Stage = 4;
      }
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

  /* ========================================================================
     WORD-BY-WORD SYNCED VISUAL HELPERS (Zero full re-render stutter!)
     ======================================================================== */
  function syncEx2Dom() {
    const st = local.ex2Stage;
    const top = container.querySelector('#ex2-top-wrap');
    if (top) top.classList.toggle('is-on', st >= 1);
    const bot = container.querySelector('#ex2-bot-wrap');
    if (bot) bot.classList.toggle('is-on', st >= 2);
    const eq2 = container.querySelector('#ex2-eq2-wrap');
    if (eq2) eq2.classList.toggle('is-on', st >= 3);
    const concl = container.querySelector('#ex2-concl');
    if (concl) concl.classList.toggle('is-on', st >= 3);
  }

  function syncEx4Dom() {
    const s1 = local.ex4M1Step;
    const s2 = local.ex4M2Step;
    const s3 = local.ex4M3Step;
    container.querySelector('#ex4-m1-l-top')?.classList.toggle('is-on', s1 >= 1);
    container.querySelector('#ex4-m1-plus')?.classList.toggle('is-on', s1 >= 2);
    container.querySelector('#ex4-m1-r-top')?.classList.toggle('is-on', s1 >= 2);
    container.querySelectorAll('.ex4-m1-div60').forEach((el) => el.classList.toggle('is-on', s1 >= 3));
    container.querySelector('#ex4-m1-10')?.classList.toggle('is-on', s1 >= 4);
    container.querySelector('#ex4-m1-3')?.classList.toggle('is-on', s1 >= 5);
    container.querySelector('#ex4-m1-sum')?.classList.toggle('is-on', s1 >= 6);
    container.querySelector('#ex4-m2-res')?.classList.toggle('is-on', s2 >= 2);
    container.querySelector('#ex4-m3-res')?.classList.toggle('is-on', s3 >= 2);
  }

  function syncPr1Dom() {
    const st = local.pr1Stage;
    container.querySelector('#pr1-row-1')?.classList.toggle('is-on', st >= 1);
    container.querySelector('#pr1-row-2')?.classList.toggle('is-on', st >= 2);
    container.querySelector('#pr1-concl')?.classList.toggle('is-on', st >= 3);
  }

  function syncPr3Dom() {
    const st = local.pr3Stage;
    const fEl = container.querySelector('#pr3-calc-formula');
    if (fEl) fEl.style.display = st >= 1 ? 'block' : 'none';
    const pL = container.querySelector('#pr3-pg-l');
    const pR = container.querySelector('#pr3-pg-r');
    const pLRect = container.querySelector('#pr3-pg-box-l rect');
    const pRRect = container.querySelector('#pr3-pg-box-r rect');
    const sumL = container.querySelector('#pr3-book-sum');
    if (pL) {
      pL.textContent = st >= 1 ? '40' : '?';
      pL.setAttribute('fill', st >= 1 ? '#FAF1DD' : '#26374E');
    }
    if (pLRect) pLRect.setAttribute('fill', st >= 1 ? '#5996C9' : '#E5B477');
    if (pR) {
      pR.textContent = st >= 2 ? '41' : '?';
      pR.setAttribute('fill', st >= 2 ? '#FAF1DD' : '#26374E');
    }
    if (pRRect) pRRect.setAttribute('fill', st >= 2 ? '#5996C9' : '#E5B477');
    if (sumL) sumL.textContent = st >= 2 ? '40 + 41 = 81' : '相邻两页之和 = 81';
    const barWrap = container.querySelector('#pr3-bar-wrap');
    if (barWrap) barWrap.style.display = st >= 2.5 ? 'block' : 'none';
    const seg120 = container.querySelector('#pr3-seg-120');
    if (seg120) seg120.textContent = st >= 3 ? '剩 120 页' : '剩 ? 页';
    const segs = container.querySelector('#pr3-six-row');
    if (segs) segs.style.display = st >= 4 ? 'flex' : 'none';
  }

  function buildEx4Cue(tabId) {
    if (tabId === 'unit') {
      return cueObj('ex4_m2_v2', {
        onEnter: () => {
          local.ex4Tab = 'unit';
          local.ex4M2Step = 1;
          render();
        },
        subCues: [
          { atSec: 0.10, fn: () => { flashEl('.ex4-zero-hl'); } },
          { atSec: 1.23, fn: () => { flashEl('#ex4-m2-780'); } },
          { atSec: 2.41, fn: () => { flashEl('#ex4-m2-60'); } },
          { atSec: 3.31, fn: () => { local.ex4M2Step = 2; syncEx4Dom(); } },
          { atSec: 3.72, fn: () => { flashEl('#ex4-m2-78'); } },
          { atSec: 4.54, fn: () => { flashEl('#ex4-m2-6'); } },
          { atSec: 5.35, fn: () => { flashEl('#ex4-m2-13'); } }
        ]
      });
    }
    if (tabId === 'mul') {
      return cueObj('ex4_m3_v2', {
        onEnter: () => {
          local.ex4Tab = 'mul';
          local.ex4M3Step = 1;
          render();
        },
        subCues: [
          { atSec: 1.40, fn: () => { flashEl('#ex4-m3-q'); } },
          { atSec: 3.76, fn: () => { local.ex4M3Step = 2; syncEx4Dom(); flashEl('#ex4-m3-13'); } },
          { atSec: 5.51, fn: () => { flashEl('#ex4-m3-780'); } },
          { atSec: 7.59, fn: () => { flashEl('#ex4-m3-13'); } }
        ]
      });
    }
    return cueObj('ex4_m1_v2', {
      onEnter: () => {
        local.ex4Tab = 'split';
        local.ex4M1Step = 0;
        render();
      },
      subCues: [
        { atSec: 0.39, fn: () => { flashEl('#ex4-m1-780'); } },
        { atSec: 1.94, fn: () => { local.ex4M1Step = 1; syncEx4Dom(); flashEl('#ex4-m1-600'); } },
        { atSec: 2.90, fn: () => { local.ex4M1Step = 2; syncEx4Dom(); flashEl('#ex4-m1-180'); } },
        { atSec: 4.09, fn: () => { flashEl('#ex4-m1-600'); } },
        { atSec: 6.55, fn: () => { local.ex4M1Step = 3; syncEx4Dom(); flashEl('.ex4-m1-div60'); } },
        { atSec: 9.43, fn: () => { local.ex4M1Step = 4; syncEx4Dom(); flashEl('#ex4-m1-10'); } },
        { atSec: 10.00, fn: () => { local.ex4M1Step = 5; syncEx4Dom(); flashEl('#ex4-m1-3'); } },
        { atSec: 11.37, fn: () => { local.ex4M1Step = 6; syncEx4Dom(); flashEl('#ex4-m1-13'); } }
      ]
    });
  }

  function playStepVoice(stepIdx, extra = '') {
    if (stepIdx === 1) {
      local.ex2Stage = 0;
      local.ex2Started = true;
      runVoice([cueObj('ex2_compare_v2', {
        subCues: [
          { atSec: 0.15, fn: () => { flashEl('#ex2-stem'); } },
          { atSec: 4.00, fn: () => { local.ex2Stage = 1; syncEx2Dom(); flashEl('#ex2-top-row .u1v-gbox'); } },
          { atSec: 7.40, fn: () => { flashEl('#ex2-ans-1'); } },
          { atSec: 8.57, fn: () => { local.ex2Stage = 2; syncEx2Dom(); flashEl('#ex2-bot-row .u1v-gbox'); } },
          { atSec: 10.38, fn: () => { flashEl('[data-pair="0"]'); } },
          { atSec: 11.20, fn: () => { flashEl('[data-pair="1"]'); } },
          { atSec: 12.15, fn: () => { flashEl('[data-pair="2"]'); } },
          { atSec: 13.67, fn: () => { flashEl('[data-pair="3"]'); } },
          { atSec: 15.16, fn: () => { local.ex2Stage = 3; syncEx2Dom(); flashEl('#ex2-ans-1, #ex2-ans-2'); } },
          { atSec: 17.49, fn: () => { flashEl('#ex2-ans-1, #ex2-ans-2'); } }
        ]
      })], {
        preDelayMs: 360,
        onDone: () => {
          local.ex2Stage = 3;
          local.explained[1] = true;
          local.feedback = { ok: true };
          recordResult(1, true);
          session.persist();
        }
      });
      return;
    }

    if (stepIdx === 2) {
      runVoice([cueObj('ex3_ok', {
        subCues: [
          { atSec: 0.10, fn: () => flashEl('#ex3-360') },
          { atSec: 1.04, fn: () => flashEl('#ex3-30') },
          { atSec: 1.83, fn: () => flashEl('#ex3-u10') },
          { atSec: 3.28, fn: () => flashEl('#ex3-36') },
          { atSec: 4.19, fn: () => flashEl('#ex3-3') },
          { atSec: 5.00, fn: () => flashEl('#ex3-12') }
        ]
      })], {
        onDone: () => {
          local.explained[2] = true;
          session.persist();
        }
      });
      return;
    }

    if (stepIdx === 3) {
      if (extra === 'wrong' || !local.feedback?.ok) {
        runVoice([cueObj('ex4_wrong', {
          subCues: [
            { atSec: 2.35, fn: () => flashEl('#ex4-w-u10') },
            { atSec: 3.59, fn: () => flashEl('#ex4-w-78') },
            { atSec: 4.43, fn: () => flashEl('#ex4-w-6') }
          ]
        })]);
        return;
      }
      if (extra === 'single') {
        const t = local.ex4Tab || 'unit';
        runVoice([buildEx4Cue(t)], {
          onDone: () => {
            local.ex4M1Step = 6; local.ex4M2Step = 2; local.ex4M3Step = 2;
            local.explained[3] = true;
            session.persist();
          }
        });
      } else {
        local.ex4Tab = 'unit';
        local.ex4M2Step = 1; local.ex4M1Step = 0; local.ex4M3Step = 0;
        runVoice([buildEx4Cue('unit'), buildEx4Cue('split'), buildEx4Cue('mul')], {
          onDone: () => {
            local.ex4M1Step = 6; local.ex4M2Step = 2; local.ex4M3Step = 2;
            local.explained[3] = true;
            session.persist();
          }
        });
      }
      return;
    }

    if (stepIdx === 4) {
      if (local.feedback?.ok) {
        local.knFrame = 1;
        runVoice([cueObj('kn_ok', {
          subCues: [
            { atSec: 0.10, fn: () => { local.knFrame = 1; render(); flashEl('#kn-f1-a'); } },
            { atSec: 2.11, fn: () => { flashEl('#kn-f1-b'); } },
            { atSec: 2.80, fn: () => { local.knFrame = 2; render(); flashEl('#kn-f2-wrap'); } },
            { atSec: 5.18, fn: () => { local.knFrame = 3; render(); flashEl('#kn-f3-chip'); } },
            { atSec: 6.90, fn: () => { flashEl('#kn-f3-concl'); } }
          ]
        })], {
          onDone: () => {
            local.knFrame = 3;
            local.explained[4] = true;
            session.persist();
          }
        });
      } else {
        runVoice([cueObj('kn_wrong')]);
      }
      return;
    }

    if (stepIdx === 5) {
      local.pr1Stage = 1;
      runVoice([cueObj('pr1_cmp', {
        subCues: [
          { atSec: 0.35, fn: () => { local.pr1Stage = 1; syncPr1Dom(); flashEl('#pr1-tok-5'); } },
          { atSec: 1.13, fn: () => { flashEl('#pr1-tok-350'); } },
          { atSec: 2.09, fn: () => { flashEl('#pr1-tok-lt360'); } },
          { atSec: 3.47, fn: () => { local.pr1Stage = 2; syncPr1Dom(); flashEl('#pr1-tok-6'); } },
          { atSec: 4.48, fn: () => { flashEl('#pr1-tok-420'); } },
          { atSec: 5.43, fn: () => { flashEl('#pr1-tok-gt360'); } },
          { atSec: 7.88, fn: () => { local.pr1Stage = 3; syncPr1Dom(); } },
          { atSec: 8.85, fn: () => { flashEl('#pr1-tok-win5'); } }
        ]
      })], {
        onDone: () => {
          local.pr1Stage = 3;
          local.explained[5] = true;
          session.persist();
        }
      });
      return;
    }

    if (stepIdx === 6) {
      if (local.feedback?.ok) {
        runVoice([cueObj('pr2_ok', {
          subCues: [
            { atSec: 0.12, fn: () => flashEl('#pr2-seg-560') },
            { atSec: 1.59, fn: () => flashEl('#pr2-arr-80') },
            { atSec: 3.96, fn: () => flashEl('[data-blank="pr2Pipa"]') },
            { atSec: 8.15, fn: () => flashEl('#pr2-seg-780') },
            { atSec: 10.30, fn: () => flashEl('#pr2-arr-60') },
            { atSec: 12.66, fn: () => flashEl('[data-blank="pr2Tuan"]') }
          ]
        })], {
          onDone: () => {
            local.explained[6] = true;
            session.persist();
          }
        });
      } else {
        const cueId = extra || local.pr2ErrCue;
        if (!cueId) return;
        local.pr2ErrCue = cueId;
        const subCues = cueId === 'pr2_err_tuan_s1'
          ? [
              { atSec: 1.03, fn: () => flashEl('#pr2-seg-780') },
              { atSec: 2.16, fn: () => flashEl('#pr2-arr-60') },
              { atSec: 2.95, fn: () => flashEl('[data-blank="pr2Tuan"]') }
            ]
          : cueId === 'pr2_err_tuan_s2'
            ? [
                { atSec: 0.58, fn: () => flashEl('#pr2-seg-780') },
                { atSec: 1.66, fn: () => flashEl('#pr2-arr-60') },
                { atSec: 3.02, fn: () => flashEl('#pr2-tuan-unit-hint') }
              ]
            : [
                { atSec: 1.69, fn: () => flashEl('#pr2-seg-560') },
                { atSec: 3.80, fn: () => flashEl('#pr2-arr-80, [data-blank="pr2Pipa"]') }
              ];
        runVoice([cueObj(cueId, { subCues })]);
      }
      return;
    }

    if (stepIdx === 7) {
      if (!local.feedback?.ok) {
        const cueId = extra || local.pr3ErrCue || 'pr3_err1';
        local.pr3ErrCue = cueId;
        if (cueId === 'pr3_err1') {
          runVoice([cueObj('pr3_err1', {
            subCues: [
              { atSec: 0.12, fn: () => flashEl('[data-blank="pr3PageL"], [data-blank="pr3PageR"], #pr3-pg-box-l, #pr3-pg-box-r') },
              { atSec: 2.55, fn: () => flashEl('#pr3-book-sum') }
            ]
          })]);
        } else if (cueId === 'pr3_book_ok') {
          local.pr3Stage = Math.max(local.pr3Stage, 2.5);
          runVoice([cueObj('pr3_book_ok', {
            subCues: [
              { atSec: 2.12, fn: () => { local.pr3Stage = Math.max(local.pr3Stage, 2.5); syncPr3Dom(); flashEl('#pr3-pg-box-r, #pr3-seg-41'); } },
              { atSec: 3.37, fn: () => flashEl('#pr3-seg-120') },
              { atSec: 5.72, fn: () => flashEl('[data-blank="pr3Ans"]') }
            ]
          })], {
            onDone: () => {
              local.pr3Stage = Math.max(local.pr3Stage, 2.5);
              session.persist();
            }
          });
        } else if (cueId === 'pr3_book_err') {
          runVoice([cueObj('pr3_book_err', {
            subCues: [
              { atSec: 1.76, fn: () => flashEl('#pr3-book-sum') }
            ]
          })]);
        } else if (cueId === 'pr3_err2') {
          runVoice([cueObj('pr3_err2', {
            subCues: [
              { atSec: 0.12, fn: () => { local.pr3Stage = Math.max(local.pr3Stage, 1); syncPr3Dom(); flashEl('#pr3-calc-formula'); } },
              { atSec: 2.35, fn: () => flashEl('#pr3-pg-box-l') },
              { atSec: 4.05, fn: () => { local.pr3Stage = Math.max(local.pr3Stage, 2); syncPr3Dom(); flashEl('#pr3-pg-box-r'); } },
              { atSec: 5.95, fn: () => { local.pr3Stage = Math.max(local.pr3Stage, 2.5); syncPr3Dom(); flashEl('#pr3-seg-41'); } },
              { atSec: 7.04, fn: () => flashEl('#pr3-seg-120') }
            ]
          })], {
            onDone: () => {
              local.pr3Stage = Math.max(local.pr3Stage, 2.5);
              session.persist();
            }
          });
        } else {
          local.pr3Stage = Math.max(local.pr3Stage, 2.5);
          runVoice([cueObj('pr3_err3', {
            subCues: [
              { atSec: 2.40, fn: () => { local.pr3Stage = Math.max(local.pr3Stage, 3); syncPr3Dom(); flashEl('#pr3-seg-120'); } },
              { atSec: 4.45, fn: () => { local.pr3Stage = 4; syncPr3Dom(); flashEl('#pr3-six-20s > div'); } },
              { atSec: 7.05, fn: () => flashEl('[data-blank="pr3Ans"]') }
            ]
          })], {
            onDone: () => {
              local.pr3Stage = 4;
              session.persist();
            }
          });
        }
        return;
      }

      local.pr3Stage = 0;
      runVoice([cueObj('pr3_reason_v2', {
        subCues: [
          { atSec: 0.12, fn: () => { flashEl('#pr3-pg-box-l, #pr3-pg-box-r'); } },
          { atSec: 2.29, fn: () => { local.pr3Stage = 1; syncPr3Dom(); flashEl('#pr3-calc-formula'); } },
          { atSec: 4.57, fn: () => { flashEl('#pr3-pg-box-l'); } },
          { atSec: 7.19, fn: () => { local.pr3Stage = 2; syncPr3Dom(); flashEl('#pr3-pg-box-l, #pr3-pg-box-r'); } },
          { atSec: 8.92, fn: () => { local.pr3Stage = 3; syncPr3Dom(); } },
          { atSec: 9.67, fn: () => { flashEl('#pr3-seg-41'); } },
          { atSec: 10.98, fn: () => { flashEl('#pr3-seg-120'); } },
          { atSec: 12.92, fn: () => { local.pr3Stage = 4; syncPr3Dom(); flashEl('#pr3-six-20s > div'); } },
          { atSec: 14.60, fn: () => { flashEl('[data-blank="pr3Ans"]'); } }
        ]
      })], {
        onDone: () => {
          local.pr3Stage = 4;
          local.explained[7] = true;
          session.persist();
        }
      });
    }
  }

  function runKnEquationAnim() {
    stopAnimState(animState);
    local.knFrame = 1;
    render();
    flashEl('#kn-f1-a, #kn-f1-b');
    animState.timers.push(setTimeout(() => {
      local.knFrame = 2;
      render();
      flashEl('#kn-f2-wrap');
    }, 950));
    animState.timers.push(setTimeout(() => {
      local.knFrame = 3;
      render();
      flashEl('#kn-f3-chip');
    }, 1950));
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
    if (local.feedback && !local.feedback.ok && local.step !== 6 && !(local.step === 7 && (key === 'pr3PageL' || key === 'pr3PageR'))) {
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
        local[key] = val;
        if (local.feedback && !local.feedback.ok && local.step !== 6 && !(local.step === 7 && (key === 'pr3PageL' || key === 'pr3PageR'))) {
          local.feedback = null;
        }
        if (local.step === 7 && key === 'pr3Ans') local.pr3AnsWrong = false;
        if (local.step === 7 && (key === 'pr3PageL' || key === 'pr3PageR')) local.pr3BookWrong = false;
        if (local.step === 6) {
          if (key === 'pr2Pipa') local.pr2PipaOk = false;
          if (key === 'pr2Tuan') local.pr2TuanOk = false;
        }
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
        if (local.step === 7 && (key === 'pr3PageL' || key === 'pr3PageR') && local.pr3PageL.trim() && local.pr3PageR.trim()) {
          checkPr3BookPair();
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
      case 0: return Boolean(local.ex1Ans.trim());
      case 1: return false; // Teaching animation completes automatically (or via 跳过)
      case 2: return Boolean(local.ex3Ans.trim());
      case 3: return Boolean(local.ex4Ans.trim());
      case 4: return Boolean(local.knPick);
      case 5: return Boolean(local.pr1Ans.trim());
      case 6: return Boolean(local.pr2Pipa.trim() && local.pr2Tuan.trim());
      case 7: return Boolean(local.pr3Ans.trim());
      default: return false;
    }
  }

  function checkPr3BookPair() {
    const l = local.pr3PageL.trim();
    const r = local.pr3PageR.trim();
    if ((l === '40' && r === '41') || (l === '41' && r === '40')) {
      local.pr3PageL = '40';
      local.pr3PageR = '41';
      local.pr3BookSolved = true;
      local.pr3BookWrong = false;
      local.pr3Stage = Math.max(local.pr3Stage, 2.5);
      audio.correct();
      session.persist();
      playStepVoice(7, 'pr3_book_ok');
    } else {
      local.pr3BookWrong = true;
      audio.gentleWrong();
      session.persist();
      playStepVoice(7, 'pr3_book_err');
    }
  }

  function handleCheck(step) {
    if (!isStepReady(step)) return;
    keypad.close();
    local.activeBlankKey = null;

    if (step === 0) {
      if (local.ex1Ans.trim() === '4') {
        recordResult(0, true);
        audio.correct();
        local.feedback = { ok: true };
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '想一想，几个 20 元合起来是 80 元？' };
      }
      session.persist();
      render();
      return;
    }

    if (step === 2) {
      if (local.ex3Ans.trim() === '12') {
        recordResult(2, true);
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(2);
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '试试用上一题的方法：36 个十 ÷ 3 个十 = ？' };
        session.persist();
        render();
      }
      return;
    }

    if (step === 3) {
      if (local.ex4Ans.trim() === '13') {
        recordResult(3, true);
        audio.correct();
        local.ex4WrongShown = false;
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(3);
      } else {
        audio.gentleWrong();
        local.ex4WrongShown = true;
        local.feedback = { ok: false, msg: '' };
        session.persist();
        playStepVoice(3, 'wrong');
      }
      return;
    }

    if (step === 4) {
      if (local.knPick === '420/70') {
        cleanupActive();
        recordResult(4, true);
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(4);
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '被除数和除数都要用相同的计数单位来数，不能只改变其中一个数。' };
        session.persist();
        playStepVoice(4);
      }
      return;
    }

    if (step === 5) {
      if (local.pr1Ans.trim() === '5') {
        recordResult(5, true);
        audio.correct();
        local.feedback = { ok: true };
        session.persist();
        playStepVoice(5);
      } else {
        audio.gentleWrong();
        local.feedback = { ok: false, msg: '再算算 70 × 5 和 70 × 6，哪个最接近且小于 360？' };
        session.persist();
        render();
      }
      return;
    }

    if (step === 6) {
      const pipaOk = local.pr2Pipa.trim() === '7';
      const tuanOk = local.pr2Tuan.trim() === '13';
      local.pr2Checked = true;
      local.pr2PipaOk = pipaOk;
      local.pr2TuanOk = tuanOk;
      if (pipaOk && tuanOk) {
        cleanupActive();
        recordResult(6, true);
        audio.correct();
        local.feedback = { ok: true };
        local.pr2ErrCue = '';
        if (local.pr2WrongCount > 0) {
          // Already guided through error states -> no repetitive full lecture!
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
        let cueId = 'pr2_err_tuan_s1';
        if (!pipaOk) {
          cueId = 'pr2_err1_pipa';
        } else {
          local.pr2TuanWrongCount = (local.pr2TuanWrongCount || 0) + 1;
          cueId = local.pr2TuanWrongCount >= 2 ? 'pr2_err_tuan_s2' : 'pr2_err_tuan_s1';
        }
        session.persist();
        playStepVoice(6, cueId);
      }
      return;
    }

    if (step === 7) {
      if (local.pr3Ans.trim() === '6') {
        cleanupActive();
        recordResult(7, true);
        local.challengeSolved = true;
        audio.correct();
        local.feedback = { ok: true };
        local.pr3ErrCue = '';
        local.pr3AnsWrong = false;
        if (local.pr3WrongCount >= 2 || local.pr3BookSolved) {
          local.pr3Stage = 4;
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
        local.pr3AnsWrong = true;
        local.feedback = { ok: false, msg: '' };
        local.pr3BookActive = true;
        let cueId = 'pr3_err1';
        if (local.pr3WrongCount === 1) {
          cueId = 'pr3_err1';
        } else if (local.pr3BookSolved || local.pr3WrongCount >= 3) {
          local.pr3BookSolved = true;
          local.pr3PageL = '40';
          local.pr3PageR = '41';
          cueId = 'pr3_err3';
        } else {
          local.pr3BookSolved = true;
          local.pr3PageL = '40';
          local.pr3PageR = '41';
          cueId = 'pr3_err2';
        }
        session.persist();
        playStepVoice(7, cueId);
      }
    }
  }

  /* ========================================================================
     RENDER EACH STEP (2026-12-28 Finalized 8-Step Master Template)
     ======================================================================== */
  function renderStepBody(step) {
    const locked = Boolean(local.feedback?.ok);

    // STEP 0 — 例题1：80 ÷ 20 简化直答（作答前 1 棵树 + 20 元；答对后 4 棵树 + 80 元括线，无多余语音）
    if (step === 0) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const pulse = !locked && !local.activeBlankKey && !local.ex1Ans ? 'is-frac-pulse' : '';
      const cls = locked ? 'is-correct' : (isWrong ? 'is-wrong' : (local.activeBlankKey === 'ex1Ans' ? 'is-active' : pulse));
      return `
        <h2 class="duo-prompt-stem">万年青每棵 20 元，80 元可以买多少棵？</h2>
        <section class="u1v-card is-white" style="padding:16px 12px;">
          ${!locked ? `
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
              ${renderEditorialTreeSVG({ kind: 'evergreen', size: 64 })}
              <span class="u1v-price-pill num-font" style="padding:3px 11px;font-size:12.5px;">20元</span>
            </div>
          ` : `
            <div style="display:flex;justify-content:space-evenly;align-items:flex-end;gap:6px;padding:4px 0;">
              ${[0, 1, 2, 3].map(() => `
                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                  ${renderEditorialTreeSVG({ kind: 'evergreen', size: 52 })}
                  <span class="u1v-price-pill num-font">20元</span>
                </div>
              `).join('')}
            </div>
            <div class="u1v-bracket-wrap" style="margin-top:8px;">
              <div class="u1v-bracket-bar" style="width:88%;"></div>
              <div class="num-font" style="font-size:15px;font-weight:900;color:#26374E;margin-top:4px;">80 元</div>
            </div>
          `}
        </section>

        <section class="f2-answer-card" style="padding:14px 12px;">
          <div class="f2-int-row num-font" style="font-size:20px;font-weight:900;color:#26374E;">
            <span>80 ÷ 20 =</span>
            <button type="button" class="f2-int-box ${cls}" data-blank="ex1Ans" ${locked ? 'disabled' : ''}>${local.ex1Ans || '?'}</button>
            <span style="font-size:16px;">棵</span>
          </div>
        </section>
      `;
    }

    // STEP 1 — 例题2：为什么 80÷20 可以变成 8÷2？（纯演示教学：先读题目再展开图示 + 同步高亮）
    if (step === 1) {
      const st = locked ? 3 : local.ex2Stage;
      return `
        <h2 class="duo-prompt-stem" id="ex2-stem">为什么 80 ÷ 20 可以变成 8 ÷ 2 ？</h2>
        <section class="u1v-card is-white">
          ${renderVoicePillHtml(1)}

          <div id="ex2-top-wrap" class="u1v-fade-step ${st >= 1 ? 'is-on' : ''}">
            <div class="u1v-unit-lbl">用 1 来数</div>
            <div class="u1v-group-row" id="ex2-top-row">
              ${[0, 1, 2, 3].map((g) => `
                <div class="u1v-gbox" data-pair="${g}">
                  <span class="u1v-one-dot num-font">1</span><span class="u1v-one-dot num-font">1</span>
                </div>
              `).join('')}
            </div>
            <div class="u1v-eq-line num-font" style="margin-bottom:14px;">
              8 ÷ 2 = <span id="ex2-ans-1" class="u1v-tok" style="color:#27966D;">4</span>
            </div>
          </div>

          <div id="ex2-bot-wrap" class="u1v-fade-step ${st >= 2 ? 'is-on' : ''}">
            <div class="u1v-unit-lbl">用 10 来数</div>
            <div class="u1v-group-row" id="ex2-bot-row">
              ${[0, 1, 2, 3].map((g) => `
                <div class="u1v-gbox" data-pair="${g}">
                  <span class="u1v-ten-tile num-font">10</span><span class="u1v-ten-tile num-font">10</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div id="ex2-eq2-wrap" class="u1v-fade-step ${st >= 3 ? 'is-on' : ''}">
            <div class="u1v-eq-line num-font" style="margin-top:8px;">
              80 ÷ 20 = <span id="ex2-ans-2" class="u1v-tok" style="color:#27966D;">4</span>
            </div>
          </div>
          <div id="ex2-concl" class="u1v-fade-step ${st >= 3 ? 'is-on' : ''}" style="text-align:center;font-size:13.5px;font-weight:900;color:#27966D;margin-top:8px;">
            计数单位变了，组数没变。
          </div>
        </section>
      `;
    }

    // STEP 2 — 例题3：360 ÷ 30 知识迁移直答（无购物模拟，答对后简洁算式转换）
    if (step === 2) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const pulse = !locked && !local.activeBlankKey && !local.ex3Ans ? 'is-frac-pulse' : '';
      const cls = locked ? 'is-correct' : (isWrong ? 'is-wrong' : (local.activeBlankKey === 'ex3Ans' ? 'is-active' : pulse));
      return `
        <h2 class="duo-prompt-stem">杨树每棵 30 元，360 元可以买多少棵？</h2>
        <section class="u1v-card is-white" style="padding:16px 12px;">
          ${locked ? renderVoicePillHtml(2) : ''}
          ${!locked ? `
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
              ${renderEditorialTreeSVG({ kind: 'poplar', size: 64 })}
              <span class="u1v-price-pill num-font" style="padding:3px 11px;font-size:12.5px;">30元</span>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0;" class="num-font">
              <div style="font-size:21px;font-weight:900;color:#26374E;">
                <span id="ex3-360" class="u1v-tok">36<span style="color:#5996C9;">0</span></span> ÷ <span id="ex3-30" class="u1v-tok">3<span style="color:#5996C9;">0</span></span>
              </div>
              <div id="ex3-u10" class="u1v-tok" style="font-size:12.5px;font-weight:900;color:#5996C9;">↓ 用 10 来数</div>
              <div style="font-size:22px;font-weight:900;color:#26374E;">
                <span id="ex3-36" class="u1v-tok">36</span> ÷ <span id="ex3-3" class="u1v-tok">3</span> = <span id="ex3-12" class="u1v-tok" style="color:#27966D;">12</span>
              </div>
            </div>
          `}
        </section>

        <section class="f2-answer-card" style="padding:14px 12px;">
          <div class="f2-int-row num-font" style="font-size:20px;font-weight:900;color:#26374E;">
            <span>360 ÷ 30 =</span>
            <button type="button" class="f2-int-box ${cls}" data-blank="ex3Ans" ${locked ? 'disabled' : ''}>${local.ex3Ans || '?'}</button>
            <span style="font-size:16px;">棵</span>
          </div>
        </section>
      `;
    }

    // STEP 3 — 例题4：780 ÷ 60（作答前直答；答对后 3 页签简洁图示 + 语音自动导览切换）
    if (step === 3) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const pulse = !locked && !local.activeBlankKey && !local.ex4Ans ? 'is-frac-pulse' : '';
      const cls = isWrong ? 'is-wrong' : (local.activeBlankKey === 'ex4Ans' ? 'is-active' : pulse);
      const tab = local.ex4Tab || 'unit';
      const s1 = local.explained[3] ? 6 : (local.ex4M1Step || 0);
      const s2 = local.explained[3] ? 2 : (local.ex4M2Step || 1);
      const s3 = local.explained[3] ? 2 : (local.ex4M3Step || 1);

      return `
        <h2 class="duo-prompt-stem">银杏树每棵 60 元，780 元可以买多少棵？</h2>
        ${!locked ? `
          <section class="u1v-card is-white" style="padding:16px 14px;">
            ${local.ex4WrongShown ? renderVoicePillHtml(3) : ''}
            <div class="f2-int-row num-font" style="font-size:21px;font-weight:900;color:#26374E;">
              <span>780 ÷ 60 =</span>
              <button type="button" class="f2-int-box ${cls}" data-blank="ex4Ans">${local.ex4Ans || '?'}</button>
              <span style="font-size:16px;">棵</span>
            </div>
            ${local.ex4WrongShown ? `
              <div class="num-font" style="margin-top:12px;padding-top:10px;border-top:1px dashed #E5DAC5;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;">
                <span id="ex4-w-u10" class="u1v-tok" style="font-size:12.5px;font-weight:900;color:#5996C9;">↓ 用 10 来数</span>
                <div style="font-size:19px;font-weight:900;color:#26374E;">
                  <span id="ex4-w-78" class="u1v-tok">78</span> ÷ <span id="ex4-w-6" class="u1v-tok">6</span> = <span style="color:#5996C9;">?</span>
                </div>
              </div>
            ` : ''}
          </section>
        ` : `
          <section class="u1v-card is-white">
            ${renderVoicePillHtml(3)}
            <div class="u1v-eq-line num-font" style="font-size:19px;margin-top:0;">780 ÷ 60 = <span style="color:#27966D;">13</span>（棵）</div>
            <div class="u1v-method-tabs" role="tablist">
              <button type="button" class="u1v-mtab ${tab === 'unit' ? 'is-active' : ''}" data-ex4-tab="unit">换单位</button>
              <button type="button" class="u1v-mtab ${tab === 'split' ? 'is-active' : ''}" data-ex4-tab="split">拆分法</button>
              <button type="button" class="u1v-mtab ${tab === 'mul' ? 'is-active' : ''}" data-ex4-tab="mul">想乘法</button>
            </div>

            <div class="u1v-ex4-stage">
              ${tab === 'split' ? `
                <div id="ex4-m1-780" class="u1v-split-node is-tan u1v-tok num-font">780 元</div>
                <div style="display:flex;align-items:flex-start;justify-content:center;gap:14px;width:100%;" class="num-font">
                  <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <div id="ex4-m1-l-top" class="u1v-fade-step ${s1 >= 1 ? 'is-on' : ''}" style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                      <div style="font-size:12px;color:#91613F;font-weight:800;">↙</div>
                      <div id="ex4-m1-600" class="u1v-split-node is-blue u1v-tok">600 元</div>
                    </div>
                    <div class="ex4-m1-div60 u1v-fade-step u1v-tok ${s1 >= 3 ? 'is-on' : ''}" style="font-size:11.5px;color:#5996C9;font-weight:900;">↓ ÷60元</div>
                    <div id="ex4-m1-10" class="u1v-split-node is-green u1v-fade-step u1v-tok ${s1 >= 4 ? 'is-on' : ''}">10 棵</div>
                  </div>
                  <div id="ex4-m1-plus" class="u1v-fade-step ${s1 >= 2 ? 'is-on' : ''}" style="padding-top:26px;font-size:17px;font-weight:900;color:#91613F;">+</div>
                  <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <div id="ex4-m1-r-top" class="u1v-fade-step ${s1 >= 2 ? 'is-on' : ''}" style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                      <div style="font-size:12px;color:#91613F;font-weight:800;">↘</div>
                      <div id="ex4-m1-180" class="u1v-split-node is-tan u1v-tok">180 元</div>
                    </div>
                    <div class="ex4-m1-div60 u1v-fade-step u1v-tok ${s1 >= 3 ? 'is-on' : ''}" style="font-size:11.5px;color:#91613F;font-weight:900;">↓ ÷60元</div>
                    <div id="ex4-m1-3" class="u1v-split-node is-green u1v-fade-step u1v-tok ${s1 >= 5 ? 'is-on' : ''}">3 棵</div>
                  </div>
                </div>
                <div id="ex4-m1-sum" class="u1v-fade-step ${s1 >= 6 ? 'is-on' : ''} num-font" style="font-size:17px;font-weight:900;color:#26374E;margin-top:2px;">
                  10 + 3 = <span id="ex4-m1-13" class="u1v-tok" style="color:#27966D;">13</span>
                </div>
              ` : ''}

              ${tab === 'unit' ? `
                <div class="num-font" style="font-size:23px;font-weight:900;color:#26374E;">
                  <span id="ex4-m2-780" class="u1v-tok">78<span class="ex4-zero-hl" style="color:#5996C9;">0</span></span>
                  ÷
                  <span id="ex4-m2-60" class="u1v-tok">6<span class="ex4-zero-hl" style="color:#5996C9;">0</span></span>
                </div>
                <div style="font-size:13px;font-weight:900;color:#5996C9;">↓ 用 10 来数</div>
                <div id="ex4-m2-res" class="u1v-fade-step ${s2 >= 2 ? 'is-on' : ''} num-font" style="font-size:24px;font-weight:900;color:#26374E;">
                  <span id="ex4-m2-78" class="u1v-tok">78</span> ÷ <span id="ex4-m2-6" class="u1v-tok">6</span> = <span id="ex4-m2-13" class="u1v-tok" style="color:#27966D;">13</span>
                </div>
              ` : ''}

              ${tab === 'mul' ? `
                <div class="num-font" style="font-size:22px;font-weight:900;color:#26374E;">
                  60 × <span id="ex4-m3-q" class="u1v-tok" style="color:#5996C9;">?</span> = 780
                </div>
                <div style="font-size:16px;font-weight:900;color:#E5B477;">↓</div>
                <div id="ex4-m3-res" class="u1v-fade-step ${s3 >= 2 ? 'is-on' : ''} num-font" style="font-size:23px;font-weight:900;color:#26374E;">
                  60 × <span id="ex4-m3-13" class="u1v-tok" style="color:#27966D;">13</span> = <span id="ex4-m3-780" class="u1v-tok">780</span>
                </div>
              ` : ''}
            </div>
          </section>
        `}
      `;
    }

    // STEP 4 — 理知识：边界辨析题（下面哪一道除法可以用 42 ÷ 7 来计算？+ 3帧转换动画）
    if (step === 4) {
      const checked = Boolean(local.feedback);
      const opts = [
        { id: '420/70', text: '420 ÷ 70', ok: true },
        { id: '420/7', text: '420 ÷ 7', ok: false }
      ];
      const f = local.knFrame || (locked ? 3 : 0);
      return `
        <h2 class="duo-prompt-stem">下面哪一道除法可以用 42 ÷ 7 来计算？</h2>
        ${renderVoicePillHtml(4)}
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px;">
          ${opts.map((o) => {
            let cls = '';
            if (checked) {
              if (o.ok && local.knPick === o.id) cls = 'is-correct';
              else if (!o.ok && local.knPick === o.id) cls = 'is-wrong';
            } else if (local.knPick === o.id) {
              cls = 'is-selected';
            }
            return `
              <button type="button" class="u1v-radio-opt ${cls} num-font" style="font-size:18px;font-weight:900;" data-kn-opt="${o.id}" ${locked ? 'disabled' : ''}>
                <span class="u1v-radio-dot" aria-hidden="true"></span>
                <span>${o.text}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${locked ? `
          <div class="u1v-kn-anim num-font">
            ${f === 1 ? `
              <div style="display:flex;align-items:center;gap:10px;">
                <span id="kn-f1-a" class="u1v-kn-chip">420</span>
                <span style="font-size:20px;font-weight:900;color:#26374E;">÷</span>
                <span id="kn-f1-b" class="u1v-kn-chip">70</span>
              </div>
              <div style="font-size:13px;font-weight:800;color:#5996C9;">都用 10 来数</div>
            ` : ''}
            ${f === 2 ? `
              <div id="kn-f2-wrap" style="font-size:20px;font-weight:900;color:#26374E;">
                42 <span style="color:#5996C9;">个十</span> ÷ 7 <span style="color:#5996C9;">个十</span>
              </div>
              <div style="font-size:12.5px;font-weight:800;color:#6C5D49;">计数单位相同</div>
            ` : ''}
            ${f >= 3 ? `
              <div style="font-size:13.5px;font-weight:800;color:#6C5D49;">420 ÷ 70 → 42 个十 ÷ 7 个十</div>
              <span id="kn-f3-chip" class="u1v-kn-chip is-green">42 ÷ 7</span>
              <div id="kn-f3-concl" class="u1v-tok" style="font-size:13px;font-weight:900;color:#27966D;">计算结果不变</div>
            ` : ''}
          </div>
        ` : ''}
      `;
    }

    // STEP 5 — 做练习1：70 × □ ＜ 360（精简双算式对比 + 逐词单次闪烁同步！）
    if (step === 5) {
      const isWrong = Boolean(local.feedback && !local.feedback.ok);
      const pulse = !locked && !local.activeBlankKey && !local.pr1Ans ? 'is-frac-pulse' : '';
      const cls = locked ? 'is-correct' : (isWrong ? 'is-wrong' : (local.activeBlankKey === 'pr1Ans' ? 'is-active' : pulse));
      const st = local.explained[5] ? 3 : (local.pr1Stage || 1);
      return `
        <h2 class="duo-prompt-stem">70 × □ ＜ 360，□ 里最大能填几？</h2>
        <section class="f2-answer-card" style="padding:16px 12px;">
          <div class="f2-int-row num-font" style="font-size:22px;font-weight:900;color:#26374E;">
            <span>70 ×</span>
            <button type="button" class="f2-int-box ${cls}" data-blank="pr1Ans" ${locked ? 'disabled' : ''}>${local.pr1Ans || '?'}</button>
            <span>＜ 360</span>
          </div>
        </section>

        ${locked ? `
          <section class="u1v-card is-white" style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
            ${renderVoicePillHtml(5)}
            <div id="pr1-row-1" class="u1v-pr1-cmp-row is-ok u1v-fade-step ${st >= 1 ? 'is-on' : ''} num-font">
              <div>
                70 × <span id="pr1-tok-5" class="u1v-tok" style="color:#27966D;">5</span> = <span id="pr1-tok-350" class="u1v-tok">350</span> <span id="pr1-tok-lt360" class="u1v-tok" style="color:#27966D;">＜ 360</span>
              </div>
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" style="flex-shrink:0;"><path d="M4.5 10.5 L8.3 14.3 L15.8 6.2" fill="none" stroke="#27966D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            <div id="pr1-row-2" class="u1v-pr1-cmp-row is-over u1v-fade-step ${st >= 2 ? 'is-on' : ''} num-font">
              <div>
                70 × <span id="pr1-tok-6" class="u1v-tok" style="color:#E46B4D;">6</span> = <span id="pr1-tok-420" class="u1v-tok">420</span> <span id="pr1-tok-gt360" class="u1v-tok" style="color:#E46B4D;">＞ 360</span>
              </div>
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" style="flex-shrink:0;"><path d="M5.5 5.5 L14.5 14.5 M14.5 5.5 L5.5 14.5" fill="none" stroke="#E46B4D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            <div id="pr1-concl" class="u1v-fade-step ${st >= 3 ? 'is-on' : ''} num-font" style="text-align:center;font-size:15px;font-weight:900;color:#27966D;margin-top:2px;">
              最大能填 <span id="pr1-tok-win5" class="u1v-tok">5</span>
            </div>
          </section>
        ` : ''}
      `;
    }

    // STEP 6 — 做练习2：编织中国结（图示与作答框合二为一 + 原位红绿反馈，零冗余重复框！）
    if (step === 6) {
      const showSplit = locked || local.pr2Checked;
      const pulseKey = (!locked && !local.activeBlankKey)
        ? (!local.pr2Pipa ? 'pr2Pipa' : (!local.pr2Tuan ? 'pr2Tuan' : null))
        : null;
      const clsP = locked || (local.pr2Checked && local.pr2PipaOk)
        ? 'is-correct'
        : (local.pr2Checked && !local.pr2PipaOk
          ? 'is-wrong'
          : (local.activeBlankKey === 'pr2Pipa' ? 'is-active' : (pulseKey === 'pr2Pipa' ? 'is-frac-pulse' : '')));
      const clsT = locked || (local.pr2Checked && local.pr2TuanOk)
        ? 'is-correct'
        : (local.pr2Checked && !local.pr2TuanOk
          ? 'is-wrong'
          : (local.activeBlankKey === 'pr2Tuan' ? 'is-active' : (pulseKey === 'pr2Tuan' ? 'is-frac-pulse' : '')));

      return `
        <h2 class="duo-prompt-stem">红绳共 1340 厘米：560 厘米编琵琶结（每个 80 厘米），剩下的编团锦结（每个 60 厘米），分别能编几个？</h2>
        <section class="u1v-card is-white" style="padding:14px 12px;">
          ${renderVoicePillHtml(6)}

          ${!showSplit ? `
            <div style="width:100%;height:30px;border-radius:999px;background:#E46B4D;display:flex;align-items:center;justify-content:center;color:#FAF1DD;font-size:13.5px;font-weight:900;margin-bottom:14px;" class="num-font">1340 cm</div>
            <div style="display:flex;align-items:center;justify-content:space-evenly;padding-top:4px;">
              <div style="display:flex;align-items:center;gap:6px;font-size:14.5px;font-weight:900;color:#26374E;" class="num-font">
                <span>琵琶结</span>
                <button type="button" class="f2-int-box ${clsP}" data-blank="pr2Pipa" style="min-width:48px;height:40px;font-size:18px;">${local.pr2Pipa || '?'}</button>
                <span>个</span>
              </div>
              <div class="f2-dual-frac-sep" aria-hidden="true"></div>
              <div style="display:flex;align-items:center;gap:6px;font-size:14.5px;font-weight:900;color:#26374E;" class="num-font">
                <span>团锦结</span>
                <button type="button" class="f2-int-box ${clsT}" data-blank="pr2Tuan" style="min-width:48px;height:40px;font-size:18px;">${local.pr2Tuan || '?'}</button>
                <span>个</span>
              </div>
            </div>
          ` : `
            <!-- Merged Proportional Rope (560 : 780) -> Downward ÷80 / ÷60 Arrows -> In-Place Green/Red Answer Boxes! -->
            <div class="u1v-pr2-col-grid num-font">
              <div class="u1v-pr2-col" style="flex:56;">
                <div id="pr2-seg-560" class="u1v-pr2-split-seg is-blue" style="width:100%;">
                  <span style="font-size:11.5px;opacity:0.92;">琵琶结</span>
                  <span style="font-size:13.5px;">560 cm</span>
                </div>
                <div id="pr2-arr-80" class="u1v-pr2-arrow u1v-tok"><span>↓</span><span>÷80cm</span></div>
                <div style="display:flex;align-items:center;gap:5px;font-size:14px;font-weight:900;color:#26374E;">
                  <button type="button" class="f2-int-box ${clsP}" data-blank="pr2Pipa" style="min-width:48px;height:40px;font-size:18px;" ${locked ? 'disabled' : ''}>${local.pr2Pipa || '?'}</button>
                  <span>个</span>
                </div>
              </div>
              <div class="u1v-pr2-col" style="flex:78;">
                <div id="pr2-seg-780" class="u1v-pr2-split-seg is-tan" style="width:100%;">
                  <span style="font-size:11.5px;opacity:0.88;">团锦结</span>
                  <span style="font-size:13.5px;">780 cm</span>
                </div>
                <div id="pr2-arr-60" class="u1v-pr2-arrow u1v-tok"><span>↓</span><span>÷60cm</span></div>
                <div style="display:flex;align-items:center;gap:5px;font-size:14px;font-weight:900;color:#26374E;">
                  <button type="button" class="f2-int-box ${clsT}" data-blank="pr2Tuan" style="min-width:48px;height:40px;font-size:18px;" ${locked ? 'disabled' : ''}>${local.pr2Tuan || '?'}</button>
                  <span>个</span>
                </div>
                ${!locked && local.pr2TuanWrongCount >= 2 ? `
                  <div id="pr2-tuan-unit-hint" class="u1v-tok num-font" style="font-size:12px;font-weight:900;color:#5996C9;">78 ÷ 6 = ?</div>
                ` : ''}
              </div>
            </div>
          `}
        </section>
      `;
    }

    // STEP 7 — 做练习3：161页故事书（答错后书本内两空转为可填写输入框 + 6个20严格只对齐蓝色剩120页）
    const isWrong = Boolean((local.feedback && !local.feedback.ok) || local.pr3AnsWrong);
    const bookEditable = Boolean(!locked && local.pr3BookActive && !local.pr3BookSolved);
    const needAnsPulse = !locked && !bookEditable && !local.activeBlankKey && (!local.pr3Ans || local.pr3BookSolved);
    const cls = locked
      ? 'is-correct'
      : (local.activeBlankKey === 'pr3Ans'
        ? 'is-active'
        : `${isWrong ? 'is-wrong' : ''} ${needAnsPulse ? 'is-frac-pulse' : ''}`.trim());
    const st = local.explained[7] ? 4 : local.pr3Stage;
    const bookLCls = local.pr3BookSolved
      ? 'is-correct'
      : (local.pr3BookWrong ? 'is-wrong' : (local.activeBlankKey === 'pr3PageL' ? 'is-active' : (bookEditable && !local.activeBlankKey && !local.pr3PageL ? 'is-frac-pulse' : '')));
    const bookRCls = local.pr3BookSolved
      ? 'is-correct'
      : (local.pr3BookWrong ? 'is-wrong' : (local.activeBlankKey === 'pr3PageR' ? 'is-active' : (bookEditable && !local.activeBlankKey && local.pr3PageL && !local.pr3PageR ? 'is-frac-pulse' : '')));

    return `
      <h2 class="duo-prompt-stem">一本故事书有 161 页，从第 1 页按顺序阅读。刚读完相邻的两页，页码之和是 81。从下一页开始，每天读 20 页，还要几天读完？</h2>
      <section class="u1v-card is-white">
        ${renderVoicePillHtml(7)}

        <div class="u1v-book-stage">
          <svg viewBox="0 0 260 116" width="248" height="111" style="display:block;margin:0 auto;" role="img" aria-label="打开的故事书，相邻两页页码之和为81">
            <rect x="26" y="14" width="208" height="64" rx="8" fill="#91613F"/>
            <rect x="34" y="10" width="94" height="60" rx="5" fill="#FAF1DD" stroke="#E5B477" stroke-width="1.5"/>
            <rect x="132" y="10" width="94" height="60" rx="5" fill="#FAF1DD" stroke="#E5B477" stroke-width="1.5"/>
            <line x1="46" y1="23" x2="114" y2="23" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="46" y1="32" x2="104" y2="32" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="144" y1="23" x2="212" y2="23" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="144" y1="32" x2="202" y2="32" stroke="#E5B477" stroke-width="2.2" stroke-linecap="round"/>
            ${!bookEditable ? `
              <g id="pr3-pg-box-l">
                <rect x="64" y="43" width="34" height="20" rx="5" fill="${(st >= 1 || local.pr3BookSolved) ? '#27966D' : '#E5B477'}"/>
                <text id="pr3-pg-l" x="81" y="54" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="${(st >= 1 || local.pr3BookSolved) ? '#FAF1DD' : '#26374E'}">${(st >= 1 || local.pr3BookSolved) ? '40' : '?'}</text>
              </g>
              <g id="pr3-pg-box-r">
                <rect x="162" y="43" width="34" height="20" rx="5" fill="${(st >= 2 || local.pr3BookSolved) ? '#27966D' : '#E5B477'}"/>
                <text id="pr3-pg-r" x="179" y="54" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="${(st >= 2 || local.pr3BookSolved) ? '#FAF1DD' : '#26374E'}">${(st >= 2 || local.pr3BookSolved) ? '41' : '?'}</text>
              </g>
            ` : ''}
            <path d="M 81 82 L 81 89 L 179 89 L 179 82" fill="none" stroke="#91613F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <text id="pr3-book-sum" x="130" y="107" text-anchor="middle" font-size="12.5" font-weight="900" fill="#26374E">${(st >= 2 || local.pr3BookSolved) ? '40 + 41 = 81' : '相邻两页之和 = 81'}</text>
          </svg>
          ${bookEditable ? `
            <button type="button" class="u1v-book-pg-input is-left ${bookLCls} num-font" data-blank="pr3PageL" aria-label="左页码">${local.pr3PageL || '?'}</button>
            <button type="button" class="u1v-book-pg-input is-right ${bookRCls} num-font" data-blank="pr3PageR" aria-label="右页码">${local.pr3PageR || '?'}</button>
          ` : ''}
        </div>

        <!-- Key reasoning step revealed right on "81减1再除以2得到40" -->
        <div id="pr3-calc-formula" class="num-font" style="display:${st >= 1 ? 'block' : 'none'};text-align:center;font-size:13px;font-weight:900;color:#5996C9;margin-top:4px;">
          (81 − 1) ÷ 2 = 40
        </div>

        <!-- Progress bar (41 : 120) + Six 20-page blocks STRICTLY aligned under blue 剩120页 ONLY! -->
        <div id="pr3-bar-wrap" style="display:${st >= 2.5 ? 'block' : 'none'};margin-top:8px;">
          <div class="u1v-ratio-bar" style="height:28px;gap:4px;">
            <div id="pr3-seg-41" class="u1v-rseg is-malt num-font" style="flex:41;font-size:11px;white-space:nowrap;">已读 41 页</div>
            <div id="pr3-seg-120" class="u1v-rseg is-blue num-font" style="flex:120;font-size:11.5px;">${st >= 3 ? '剩 120 页' : '剩 ? 页'}</div>
          </div>
          <div id="pr3-six-row" style="display:${st >= 4 ? 'flex' : 'none'};width:100%;gap:4px;margin-top:5px;">
            <div style="flex:41;"></div>
            <div id="pr3-six-20s" style="flex:120;display:grid;grid-template-columns:repeat(6,1fr);gap:3px;">
              ${[1, 2, 3, 4, 5, 6].map(() => `<div class="num-font" style="height:23px;border-radius:5px;background:#27966D;color:#FAF1DD;font-size:10.5px;font-weight:900;display:flex;align-items:center;justify-content:center;">20</div>`).join('')}
            </div>
          </div>
        </div>

        <!-- Integrated answer line right inside the card (zero redundant outer container!) -->
        <div class="f2-int-row num-font" style="margin-top:12px;padding-top:10px;border-top:1px dashed #E5DAC5;">
          <span class="f2-int-txt">还要</span>
          <button type="button" class="f2-int-box ${cls}" data-blank="pr3Ans" style="min-width:52px;height:42px;" ${locked ? 'disabled' : ''}>${local.pr3Ans || '?'}</button>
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
      fullCue: cueObj('outro_full_v2'),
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
      ${local.feedback && !local.feedback.ok && local.feedback.msg ? `<div class="f2-wrong-banner" role="alert">${local.feedback.msg}</div>` : ''}
    `;

    // STRICT 4-STATE FOOTER BUTTON (ZERO extra green text box, ZERO "回答正确" badge!)
    let ctaClass = 'is-disabled';
    let ctaText = '检查';
    let ctaDisabled = true;

    if (local.narrationActive && local.narrationMode === 'blocked') {
      ctaClass = 'is-ready';
      ctaText = '▶ 点击播放讲解';
      ctaDisabled = false;
    } else if (local.narrationActive && (isOk || step === 1)) {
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

    // Bind voice pill & subtle Skip button
    container.querySelector('#btn-u1v-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      if (step === 3 && local.explained[3]) playStepVoice(3, 'single');
      else playStepVoice(step);
    });
    container.querySelector('#btn-u1v-skip')?.addEventListener('click', () => {
      audio.tap();
      skipVoice(step);
    });

    // Step 3 bindings (EX4 3-method tabs — free switch & optional replay after tour ends!)
    container.querySelectorAll('[data-ex4-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        const nextTab = b.dataset.ex4Tab;
        if (local.narrationActive) {
          narrationSync.stop();
          stopAnimState(animState);
          local.narrationActive = false;
          local.narrationMode = 'ended';
          local.ex4M1Step = 6; local.ex4M2Step = 2; local.ex4M3Step = 2;
          local.explained[3] = true;
        }
        local.ex4Tab = nextTab;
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
        else if (step === 7 && (k === 'pr3PageL' || k === 'pr3PageR')) openSinglePad(k, { maxLen: 2, order: ['pr3PageL', 'pr3PageR'] });
        else openSinglePad(k, { maxLen: 3 });
      });
    });

    refreshVoicePillOnly();
    session.persist();

    // Auto-start Step 1 (EX2) synchronized comparison teaching animation on first entry
    if (lastEnteredStep !== step) {
      lastEnteredStep = step;
      if (step === 1 && !local.explained[1] && !local.narrationActive) {
        playStepVoice(1);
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
