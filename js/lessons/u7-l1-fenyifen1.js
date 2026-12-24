// 第六单元 第1课：分一分（一）（分割神殿 · 阿尔忒弥斯守护，t07-l1）
// Strictly implements 《奥林匹斯数学冒险_第六单元第1课_分一分（一）_最终制作稿V1.0.md》
// Structure: 4 学例题 + 1 理知识组(3子题依次呈现) + 3 做练习 = 8 顶层任务 -> 课后阿尔忒弥斯独白与动态知识脉络 -> Victory

import { audio } from '../audio.js?v=209';
import { createLessonSession } from '../lesson-session.js?v=209';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=209';
import { keypad } from '../keypad.js?v=209';
import {
  renderLessonShell,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=209';
import { renderCanvasTip } from '../u4-ui.js?v=209';
import { GOD_VOICE_PROFILES } from '../lesson-intro.js?v=209';
import { narrationSync } from '../narration-sync.js?v=209';
import { mountLessonOutro } from '../lesson-outro.js?v=209';
import { T07_L1_AUDIO } from '../t07-l1-audio-manifest.js?v=209';

const TOTAL_STEPS = 8; // 4 学例题 + 1 理知识组(3子题) + 3 做练习
const SCHEMA_VER = 1;
const ARTEMIS = GOD_VOICE_PROFILES.artemis;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">分享巧克力（认识几分之一）</span>',
  '★ 知识点 2：<span class="kp-text-gold">美术课分彩纸（理解平均分）</span>',
  '★ 知识点 3：<span class="kp-text-gold">神殿玻璃窗（认识几分之几）</span>',
  '★ 知识点 4：<span class="kp-text-gold">机器人巡检进度（共同的数学关系）</span>',
  '★ 理知识：<span class="kp-text-gold">分数到底在表达什么？</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">小小分数鉴定师 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">舞台灯光设计师 ★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">藏起来的分数 ★★★</span>'
];

const CUE_TEXT = {
  ex1_st1: '点击左边的巧克力，把它平均分给2个人。',
  ex1_st2: '把一整块巧克力平均分成2份，每人得到其中1份。',
  ex1_st3: '平均分成2份，分母写2；得到其中1份，分子写1。这就是二分之一。',
  ex1_st4: '现在试试把另一块巧克力平均分给4个人。',
  ex1_st5: '这次，一整块巧克力被平均分成了4份，每人得到其中1份。你能用刚才的方法写出这个分数吗？',
  ex1_st6: '想一想，平均分成了几份？每人得到了其中几份？',
  ex1_st7: '二分之一和四分之一，都是从一个完整的整体中平均分出来的一份。以前，我们用整数表示完整的数量。现在，即使不足一整块，我们也可以用分数准确地表示它。',
  ex1_s2: '把一块巧克力平均分成2份，每一份就是这块巧克力的二分之一。',
  ex1_verify: '看，右边一整块平均分成4份，每个人得到其中1份，就是四分之一。即使不足一整块，我们也能用分数准确表示。',
  ex1_s2a: '把一块巧克力平均分成2份。',
  ex1_s2b: '每一份就是这块巧克力的二分之一。',
  ex1_1a: '看，右边一整块平均分成4份。',
  ex1_1b: '每个人得到其中1份，就是四分之一。',
  ex1_1c: '即使不足一整块，我们也能用分数准确表示。',

  ex2_wrong_a: '虽然分成了3份，但是每一份的大小不同，所以不是平均分。',
  ex2_right_b: '这3份完全一样大，这才叫平均分。把一张彩纸平均分成3份，每一份就是这张彩纸的三分之一。',
  ex2_2a: '都分成3份，可甲的三张纸片大小不同。',
  ex2_2b: '乙的三张纸片完全重合，每份一样大，这才是平均分。',
  ex2_2c: '把一张纸平均分成3份，其中每一份就是整张纸的三分之一。',

  ex3_enter: '这扇窗户的玻璃区域被平均分成了4份，我们来帮工匠安装玻璃吧！',
  ex3_p1: '每个窗格一样大。装好一片玻璃，就是装好了整个玻璃区域的四分之一。',
  ex3_p2: '又装好了一片，现在有两个四分之一。',
  ex3_p3: '现在有三个四分之一了。你能用一个分数表示已经完成的部分吗？',
  ex3_err_den: '仔细看看，整个玻璃区域被平均分成了几份？',
  ex3_err_num: '再数一数，已经装好了其中几份？',
  ex3_ok_den: '整个玻璃区域被平均分成了4份，所以分母是4。',
  ex3_ok_num: '已经装好了其中3份，所以分子是3。',
  ex3_ok_unit: '三个四分之一，就是四分之三。这个分数读作四分之三。',
  ex3_bonus_1: '还剩最后一片玻璃，让我们帮工匠把它装好吧！',
  ex3_bonus_2: '现在有四个四分之一，正好是一个完整的整体。神殿的窗户终于装好啦！',

  ex4_enter: '这次，我们来看看分数怎样帮助机器人记录巡检进度。',
  ex4_paused: '机器人暂停下来，要记录一下自己的巡检进度。观察它走过的路线，你能用分数表示吗？',
  ex4_err_den: '仔细看看，整条巡检路线被平均分成了几段？',
  ex4_err_num: '再数一数，机器人已经走过了其中几段？',
  ex4_ok_1: '机器人的整条路线被平均分成了4段。',
  ex4_ok_2: '它已经走过了其中3段，也就是全程的四分之三。',
  ex4_ok_3: '还记得刚才装好3片玻璃时的样子吗？',
  ex4_ok_4: '一个表示走过的路程，一个表示装好的玻璃面积。',
  ex4_ok_5: '虽然是不同的事情，但都是平均分成4份，取其中3份。',
  ex4_ok_6: '原来，同一个分数，可以表示不同生活场景中的数量关系。',

  kn1: '分成4份还不够，必须是平均分成4份，每份才是四分之一。',
  kn2: '平均分成4份，取3份，就是四分之三。',
  kn3: '这个分数，先读下面的八，再读“分之”，最后读上面的五，读作八分之五。',

  pr1_a: '甲和丙都平均分成3份，涂其中1份，都是三分之一。',
  pr1_b: '乙虽然有3块，却不是平均分。我们把它进一步分成一样大的小三角形看看。',
  pr1_c: '从上到下分别是1个、3个、5个一样大的小三角形，所以这三块的面积不相等。',

  pr2_a: '这里把整个发光圆环平均分成8份。',
  pr2_b: '你点亮了其中5份，这就是八分之五。',

  pr3_a: '这里虽然看起来有4块，但大小不一样，不能直接按4份来数。',
  pr3_b: '我们以蓝色小正方形的大小为一份，看看左边可以分成几份。',
  pr3_c: '右上面还可以平均分成2份。',
  pr3_d: '现在整个长方形恰好有8个一样大的小正方形，蓝色只是其中1份。所以蓝色部分是整个长方形的八分之一。'
};

function cueObj(id, extra = {}) {
  const meta = T07_L1_AUDIO[id] || {};
  return {
    id,
    text: extra.text || CUE_TEXT[id] || '',
    audioUrl: meta.url || '',
    dur: meta.dur || 3.2,
    ...extra
  };
}

function makeInitialLocal() {
  return {
    schemaVer: SCHEMA_VER,
    step: 0,
    phase: 'lesson', // 'lesson' | 'outro' | 'victory'
    correctCount: 0,
    scoredSteps: {},
    stepStates: {},
    explained: {}, // stepKey -> true once mandatory first-time explanation finishes
    outroCompletedOnce: false,
    feedback: null,
    activeBlankKey: null,
    hintsOpen: {},

    // Transient UI narration state (not persisted by TRANSIENT_KEY_RE if named *Anim*/*Active)
    narrationActive: false,
    narrationMode: 'idle',
    narrationSubtitle: '',
    narrationNotice: '',

    // EX1: 分享巧克力
    ex1Phase: 0, // 0=S1 wait left tap, 1=anim left cut, 2=S2-S3 left teach+write 1/2, 3=S4 wait right tap, 4=S5 right cut+teach, 5=S6 answer ready
    ex1Num: '',
    ex1Den: '',
    ex1VerifyAnimStage: 0, // 0=none, 1=both 1/2 & 1/4 hl, 2=final hold
    ex1EntrySpoken: false,

    // EX2: 美术课分彩纸（一次选择、一次检查 + 原位平移重叠自动验证）
    ex2Pick: '',
    ex2WrongAnim: false,
    ex2AnimA: 0, // 0=normal, 1=p1 overlapped, 2=p1+p2 overlapped (staggered right edges), 3=badge shown
    ex2AnimB: 0, // 0=normal, 1=p1 overlapped, 2=p1+p2 overlapped (exact match), 3=restored, 4=left piece hl + 1/3
    ex2VerifyAnimStage: 0,

    // EX3: 神殿玻璃窗（逐片安装 + 计数变化 + 填写分数 + 自动验证 + 第4片补齐惊喜）
    ex3Installed: 0, // 0, 1, 2, 3 (4th pane is bonusInstalled only after correct!)
    ex3EntrySpoken: false,
    ex3ReadyToTap: false,
    ex3TeachingAnim: false,
    ex3ReadyForInput: false,
    ex3Num: '',
    ex3Den: '',
    ex3WrongField: '', // '' | 'den' | 'num'
    ex3HlPanesAnim: [], // e.g. [0], [0,1,2,3]
    ex3JustInstalledAnim: -1,
    ex3WindowGleamAnim: false,
    ex3VerifyAnimStage: 0, // 0=none, 1=den4, 2=num3, 3=3x1/4=3/4, 4=bonus4th+4x1/4=1
    ex3BonusInstalled: false,

    // EX4: 机器人巡检进度（点击机器人连续巡检 + 填写分数 + 与第3题3片玻璃对比）
    ex4EntrySpoken: false,
    ex4Walked: false,
    ex4WalkingAnim: false,
    ex4PosAnim: 36, // x from 36 -> 222
    ex4Num: '',
    ex4Den: '',
    ex4WrongField: '', // '' | 'den' | 'num'
    ex4HlSegsAnim: [], // route segment indices 0..3
    ex4HlWinPanesAnim: [], // comparison temple window pane indices 0..3
    ex4GroupHlAnim: '', // '' | 'route' | 'window'
    ex4VerifyAnimStage: 0, // 0=none, 1=4segs, 2=3segs+3/4, 3=showWindow, 4=groupCompare, 5=sharedStructure, 6=finalHold

    // KN: 理知识 1/3, 2/3, 3/3 (within step 4)
    knSub: 0, // 0, 1, 2
    knDemoDone: { 0: false, 1: false, 2: false },
    knPicks: { 0: '', 1: '', 2: '' },
    knDone: { 0: false, 1: false, 2: false },
    knVerifyAnimStage: 0,

    // PR1: 小小分数鉴定师
    pr1Picks: [], // subset of ['甲','乙','丙']
    pr1VerifyAnimStage: 0, // 0=none, 1=甲丙 1/3, 2=乙 grid, 3=乙 1/3/5 counts

    // PR2: 舞台灯光设计师
    pr2Selected: [], // sorted unique indices 0..7
    pr2VerifyAnimStage: 0, // 0=none, 1=8 parts, 2=5 lit + 5/8

    // PR3: 藏起来的分数
    pr3Num: '',
    pr3Den: '',
    pr3VerifyAnimStage: 0 // 0=none, 1=4 orig, 2=left 4, 3=top-right 2, 4=all 8 + 1/8
  };
}

// Helper: clean vertical fraction HTML (display or interactive input)
function renderFracDisplay(num, den, { hlNum = false, hlDen = false, hlBar = false, size = 'md', showNum = true, showDen = true, showBar = true } = {}) {
  return `
    <span class="f1-frac f1-frac-${size}" aria-label="${den}分之${num}">
      <span class="f1-frac-num ${hlNum ? 'is-hl-num' : ''} ${showNum ? '' : 'is-ghost'}">${showNum ? num : ''}</span>
      <span class="f1-frac-bar ${hlBar ? 'is-hl-bar' : ''} ${showBar ? '' : 'is-ghost'}"></span>
      <span class="f1-frac-den ${hlDen ? 'is-hl-den' : ''} ${showDen ? '' : 'is-ghost'}">${showDen ? den : ''}</span>
    </span>
  `;
}

function renderFracInput(numKey, denKey, numVal, denVal, { activeKey, locked, checked, numOk, denOk } = {}) {
  // Teach writing order: 分母 first (blinking/breathing focus), then auto-advance to 分子!
  const denNext = !locked && !checked && !denVal && activeKey !== denKey && activeKey !== numKey;
  const numNext = !locked && !checked && Boolean(denVal) && !numVal && activeKey !== numKey && activeKey !== denKey;
  const numCls = checked
    ? (numOk ? 'is-correct' : 'is-wrong')
    : (activeKey === numKey ? 'is-active' : (numNext ? 'is-next-hint is-frac-pulse' : ''));
  const denCls = checked
    ? (denOk ? 'is-correct' : 'is-wrong')
    : (activeKey === denKey ? 'is-active' : (denNext ? 'is-next-hint is-frac-pulse' : ''));
  return `
    <div class="f1-frac-input-wrap">
      <div class="f1-frac-input-col">
        <div class="f1-frac-field-row">
          <span class="f1-frac-lbl">分子</span>
          <button class="f1-frac-box num-font ${numCls}" data-kb="${numKey}" type="button" aria-label="分子" ${locked ? 'disabled' : ''}>${numVal || '?'}</button>
        </div>
        <div class="f1-frac-input-bar" aria-hidden="true"></div>
        <div class="f1-frac-field-row">
          <span class="f1-frac-lbl">分母</span>
          <button class="f1-frac-box num-font ${denCls}" data-kb="${denKey}" type="button" aria-label="分母" ${locked ? 'disabled' : ''}>${denVal || '?'}</button>
        </div>
      </div>
    </div>
  `;
}

function parsePosInt(v) {
  if (!/^\d+$/.test(String(v || '').trim())) return null;
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Helper: exact SVG sector / annular sector path (degrees, standard SVG clockwise y-down)
function svgSectorPath(cx, cy, r, startDeg, endDeg) {
  const s = (startDeg * Math.PI) / 180;
  const e = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(s), y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e), y2 = cy + r * Math.sin(e);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function svgAnnularSectorPath(cx, cy, rOut, rIn, startDeg, endDeg) {
  const s = (startDeg * Math.PI) / 180;
  const e = (endDeg * Math.PI) / 180;
  const ox1 = cx + rOut * Math.cos(s), oy1 = cy + rOut * Math.sin(s);
  const ox2 = cx + rOut * Math.cos(e), oy2 = cy + rOut * Math.sin(e);
  const ix1 = cx + rIn * Math.cos(e), iy1 = cy + rIn * Math.sin(e);
  const ix2 = cx + rIn * Math.cos(s), iy2 = cy + rIn * Math.sin(s);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${rOut} ${rOut} 0 ${large} 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L ${ix1.toFixed(2)} ${iy1.toFixed(2)} A ${rIn} ${rIn} 0 ${large} 0 ${ix2.toFixed(2)} ${iy2.toFixed(2)} Z`;
}

// Reusable chocolate block SVG piece (authentic cocoa texture without fake dividing lines)
function svgChocolatePiece(x, y, w, h, { highlight = false, breathe = false, id = '', clickable = false } = {}) {
  return `
    <g ${id ? `id="${id}"` : ''} class="${breathe ? 'f1-breathe-target' : ''}" ${clickable ? 'style="cursor:pointer;"' : ''}>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#f1ChocGrad)" stroke="${highlight ? '#F59E0B' : '#4E2A14'}" stroke-width="${highlight ? 2.6 : 1.35}"/>
      <rect x="${x + 2.5}" y="${y + 2.5}" width="${Math.max(2, w - 5)}" height="${Math.max(2, h - 5)}" rx="2" fill="none" stroke="rgba(255,222,188,0.22)" stroke-width="1"/>
      <line x1="${x + 4}" y1="${y + 4.5}" x2="${x + w - 4}" y2="${y + 4.5}" stroke="rgba(255,235,212,0.28)" stroke-width="1.4" stroke-linecap="round"/>
      ${highlight ? `<rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}" rx="4" fill="none" stroke="#F59E0B" stroke-width="2.2"/>` : ''}
    </g>
  `;
}

export function mountUnit7Lesson1Fenyifen1(container, { state, onBack, onComplete, previewVictory = false }) {
  audio.leaveHomeForStudy();
  audio.preloadCelebration();
  document.body.classList.remove('olympus-dark-body');

  const local = makeInitialLocal();
  const animState = { rafId: null, timers: [] };
  let outroCtrl = null;
  let replayFn = null;

  // Support deep-link directly to outro (#t07-l1/8) or any lesson step (#t07-l1/0..7)
  const directJump = window.__OLYMPUS_DIRECT_STEP__;
  const jumpToOutro = Boolean(directJump && directJump.lessonId === 't07-l1' && directJump.step === TOTAL_STEPS);
  const directLessonStep = (directJump && directJump.lessonId === 't07-l1' && Number.isInteger(directJump.step) && directJump.step >= 0 && directJump.step < TOTAL_STEPS)
    ? directJump.step
    : null;
  if (jumpToOutro) {
    window.__OLYMPUS_DIRECT_STEP__ = null;
  }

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
    lessonId: 't07-l1',
    templeId: 't07',
    lessonTitle: '分一分（一）',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '分享巧克力', '美术课分彩纸', '彩色玻璃窗', '巡检机器人',
      '理知识（3小题）', '小小分数鉴定师', '舞台灯光设计师', '藏起来的分数'
    ],
    local,
    onRender: () => {
      cleanupActive();
      local.phase = 'lesson';
      render();
    },
    onLeave: () => {
      cleanupActive();
      keypad.close();
      onBack();
    },
    onVictory: () => {
      // Instead of jumping straight to Victory medal, enter the mandatory post-lesson Artemis Monologue!
      enterOutro();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    const keepStep = Math.min(local.step || 0, TOTAL_STEPS - 1);
    Object.assign(local, fresh, { step: keepStep });
  }
  if (!local.explained || typeof local.explained !== 'object') local.explained = {};
  if (!local.knDemoDone || typeof local.knDemoDone !== 'object') local.knDemoDone = { 0: false, 1: false, 2: false };
  if (!local.knPicks || typeof local.knPicks !== 'object') local.knPicks = { 0: '', 1: '', 2: '' };
  if (!local.knDone || typeof local.knDone !== 'object') local.knDone = { 0: false, 1: false, 2: false };
  if (!Array.isArray(local.pr1Picks)) local.pr1Picks = [];
  if (!Array.isArray(local.pr2Selected)) local.pr2Selected = [];

  if (previewVictory) {
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
  } else if (jumpToOutro) {
    local.phase = 'outro';
  } else if (local.phase === 'outro' || local.phase === 'victory') {
    // Auto-recover from any stale completed/outro draft so re-entering the lesson ALWAYS starts fresh!
    clearLessonDraft('t07-l1');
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
    if (!ok) {
      session.markStepResult(idx, false);
    }
  }

  // Mark step officially 'done' ONLY after mandatory first-time explanation completes (prevents jumping past narration!)
  function finalizeStepDone(idx) {
    if (local.scoredSteps[idx] === undefined) {
      local.scoredSteps[idx] = true;
      local.correctCount += 1;
    }
    session.markStepResult(idx, true);
  }

  function openNotes() {
    narrationSync.pause();
    openNotesDialog('分一分（一）', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">平均分与分数</div>
        <div>• 把一个整体<strong>平均分成</strong>若干份（每一份一样大），表示其中 1 份或几份的数，叫作<strong>分数</strong>。</div>
        <div>• 平均分成 4 份，每份是它的 <strong>1/4</strong>；取 3 份，就是 3 个 1/4，即 <strong>3/4</strong>。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">分数的读写与含义</div>
        <div>• <strong>分母</strong>表示平均分成的份数，<strong>分子</strong>表示取的份数，中间是<strong>分数线</strong>。</div>
        <div>• 读法：先读分母，再读“分之”，最后读分子。写法：通常先写分数线，再写分母，最后写分子。</div>
      </div>
    `);
    // Resume narration cleanly when notes modal is closed
    const mr = document.getElementById('modal-root');
    if (mr) {
      const obs = new MutationObserver(() => {
        if (mr.classList.contains('hidden')) {
          obs.disconnect();
          narrationSync.resume();
        }
      });
      obs.observe(mr, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function enterOutro() {
    cleanupActive();
    keypad.close();
    local.phase = 'outro';
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function finishLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t07-l1');
    clearActiveLessonId();
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete({
      templeId: 't07',
      lessonId: 't07-l1',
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
    clearLessonDraft('t07-l1');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => { delete local[k]; });
    Object.assign(local, fresh);
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function scrollCanvasIntoFocus() {
    requestAnimationFrame(() => {
      const el = container.querySelector('.f1-stage-card') || container.querySelector('.f1-sub-bar');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // Update live subtitle strip & voice pill WITHOUT full re-render so animations never stutter
  function syncNarrationDOM() {
    const subEl = container.querySelector('#f1-sub-text');
    const subWrap = container.querySelector('#f1-sub-bar');
    if (subEl && local.narrationSubtitle) {
      subEl.textContent = local.narrationSubtitle;
    }
    if (subWrap) {
      subWrap.classList.toggle('is-speaking', local.narrationMode === 'playing');
    }
    const pill = container.querySelector('#f1-voice-pill');
    if (pill) {
      pill.classList.toggle('is-playing', local.narrationMode === 'playing');
      pill.classList.toggle('is-needs-tap', local.narrationMode === 'blocked');
      if (local.narrationMode === 'playing') {
        pill.innerHTML = '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>';
      } else if (local.narrationMode === 'blocked') {
        pill.innerHTML = '<span>▶ 点击播放讲解</span>';
      } else if (local.narrationMode === 'silent' || local.narrationMode === 'fallback') {
        pill.innerHTML = '<span>字幕讲解中</span>';
      } else {
        pill.innerHTML = '<span>↺ 重听</span>';
      }
    }
    const noticeEl = container.querySelector('#f1-voice-notice');
    if (noticeEl) {
      if (local.narrationNotice && local.narrationMode === 'fallback') {
        noticeEl.style.display = 'block';
        noticeEl.textContent = local.narrationNotice;
      } else {
        noticeEl.style.display = 'none';
      }
    }
  }

  function renderSubtitleStripHtml(defaultHint = '') {
    const txt = local.narrationSubtitle || defaultHint;
    if (!txt) return '<div class="f1-sub-bar is-placeholder" id="f1-sub-bar" aria-live="polite"></div>';
    return `
      <div class="f1-sub-bar ${local.narrationMode === 'playing' ? 'is-speaking' : ''}" id="f1-sub-bar" aria-live="polite">
        <img class="f1-sub-avatar" src="${ARTEMIS.godImg}" alt="${ARTEMIS.name}" draggable="false"/>
        <div class="f1-sub-body">
          <div class="f1-sub-text" id="f1-sub-text">${txt}</div>
          <div class="f1-voice-notice" id="f1-voice-notice" style="display:${local.narrationMode === 'fallback' && local.narrationNotice ? 'block' : 'none'};">${local.narrationNotice || ''}</div>
        </div>
        ${local.narrationMode === 'blocked' ? `<button class="f1-sub-tap-btn" id="btn-f1-unblock" type="button">▶ 播放</button>` : ''}
      </div>
    `;
  }

  // Document-flow feedback card (NEVER overlays the canvas!)
  function renderInFlowFeedbackHtml(stepKey) {
    if (!local.feedback) return '';
    const ok = local.feedback.ok;
    if (!ok) {
      return `
        <div class="f1-fb-card is-wrong" role="status">
          <div class="f1-fb-top">
            <span class="f1-fb-head">${local.feedback.head}</span>
          </div>
          <div class="f1-fb-msg">${local.feedback.msg}</div>
        </div>
      `;
    }
    const pillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>字幕讲解中</span>'
          : '<span>↺ 重听</span>'));
    return `
      <div class="f1-fb-card is-correct" role="status">
        <div class="f1-fb-top">
          <span class="f1-fb-head">✦ ${local.feedback.head || '回答正确！'}</span>
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
            ${pillInner}
          </button>
        </div>
        <div class="f1-fb-msg">${local.feedback.msg}</div>
      </div>
    `;
  }

  // Sticky footer holds ONLY the single primary CTA button (§1.2)
  function renderMinimalFooter(footerEl, { stepKey, ready, missingMsg, onCheck, onContinue, onRetry }) {
    footerEl.className = 'duo-footer f1-minimal-footer';
    const ok = Boolean(local.feedback?.ok);
    const wrong = Boolean(local.feedback && !local.feedback.ok);
    const mustWait = ok && !local.explained[stepKey];

    if (ok) {
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${mustWait ? 'is-disabled' : 'is-ok'}" id="btn-duo-next" type="button" ${mustWait ? 'disabled' : ''}>
            ${mustWait ? '正在讲解，请观察动画…' : '继续'}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && !mustWait) {
        btn.addEventListener('click', () => {
          audio.tap();
          onContinue();
        });
      }
      return;
    }

    if (wrong) {
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn is-retry" id="btn-duo-retry" type="button">再试一次</button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-retry')?.addEventListener('click', () => {
        audio.tap();
        onRetry();
      });
      return;
    }

    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        ${!ready && missingMsg ? `<div class="f1-missing-tip">${missingMsg}</div>` : ''}
        <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
      </div>
    `;
    const btn = footerEl.querySelector('#btn-duo-check');
    if (btn && ready) {
      btn.addEventListener('click', () => {
        if (local.narrationActive) return;
        onCheck();
      });
    }
  }

  function bindVoiceControls(mainEl) {
    mainEl.querySelector('#f1-voice-pill')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
      } else if (typeof replayFn === 'function') {
        replayFn(true);
      }
    });
    mainEl.querySelector('#btn-f1-unblock')?.addEventListener('click', () => {
      audio.tap();
      narrationSync.retryBlockedPlay();
    });
  }

  function bindFractionInputs(mainEl, numKey, denKey, getNum, setNum, getDen, setDen, { locked, onCheck, emptyPlaceholder = '?' } = {}) {
    if (locked) return;
    const syncReady = () => {
      const okReady = parsePosInt(getNum()) !== null && parsePosInt(getDen()) !== null;
      const btn = container.querySelector('#btn-duo-check');
      if (btn) {
        btn.disabled = !okReady;
        btn.className = `duo-cta-btn ${okReady ? 'is-ready' : 'is-disabled'}`;
        btn.onclick = okReady ? onCheck : null;
      }
    };
    const openBox = (key) => {
      const isDen = key === denKey;
      const getVal = isDen ? getDen : getNum;
      const setVal = isDen ? setDen : setNum;
      local.activeBlankKey = key;
      local.feedback = null;
      render();
      const fresh = container.querySelector(`[data-kb="${key}"]`);
      keypad.open({
        value: getVal(),
        maxLen: 2,
        allowX: false,
        anchorEl: fresh,
        onChange: (val) => {
          setVal(val);
          const cur = container.querySelector(`[data-kb="${key}"]`);
          if (cur) {
            cur.textContent = val || emptyPlaceholder;
            cur.classList.toggle('is-next-hint', !val);
            cur.classList.remove('is-frac-pulse', 'is-den-pulse', 'is-num-pulse');
          }
          syncReady();
        },
        onSubmit: () => {
          if (isDen && getDen() && !getNum()) {
            openBox(numKey);
            return;
          }
          if (!isDen && getNum() && !getDen()) {
            openBox(denKey);
            return;
          }
          local.activeBlankKey = null;
          render();
        },
        onClose: () => {
          if (local.activeBlankKey === key) {
            local.activeBlankKey = null;
            render();
          }
        }
      });
    };
    const bindClick = (key) => {
      const el = mainEl.querySelector(`[data-kb="${key}"]`);
      if (!el) return;
      el.addEventListener('click', () => {
        audio.tap();
        openBox(key);
      });
    };
    bindClick(denKey);
    bindClick(numKey);
  }

  // Run mandatory post-answer verification cue sequence
  function runMandatoryVerification({ stepIdx, stepKey, cues, onVisualStep, isReplay = false }) {
    local.narrationActive = true;
    local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
    local.narrationNotice = '';
    if (!isReplay) scrollCanvasIntoFocus();

    narrationSync.run({
      cues,
      soundEnabled: Boolean(state.soundEnabled),
      onStateChange: ({ mode, cue, notice }) => {
        local.narrationMode = mode;
        local.narrationNotice = notice || '';
        if (cue) local.narrationSubtitle = cue.text;
        syncNarrationDOM();
        if (mode === 'blocked') render();
      },
      onComplete: () => {
        local.narrationActive = false;
        local.narrationMode = 'ended';
        local.explained[stepKey] = true;
        if (typeof stepIdx === 'number') {
          finalizeStepDone(stepIdx);
        }
        session.persist();
        onVisualStep?.('done');
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 0 — 学例题 1/4｜分享巧克力（平滑无格巧克力 · 左右对照 · 7步动画语音联动）
     ========================================================================== */
  function renderPersonSvg(highlighted) {
    const bodyFill = highlighted ? '#3B7EA1' : '#B8A086';
    const headFill = highlighted ? '#D5AA7C' : '#CCA883';
    return `
      <svg class="f1-ex1-person ${highlighted ? 'is-hl' : ''}" viewBox="0 0 28 30" aria-hidden="true">
        <circle cx="14" cy="9.5" r="5.6" fill="${headFill}"/>
        <path d="M4.2 27.5 C4.2 20.4 8.6 16.8 14 16.8 C19.4 16.8 23.8 20.4 23.8 27.5 Z" fill="${bodyFill}"/>
      </svg>
    `;
  }

  // Smooth realistic chocolate bar (strictly identical 136x58 size on Left & Right, ZERO preset grid lines!)
  function renderSmoothChocSvg(side, { parts = 1, cutCount = 0, hlMode = 'none', breathe = false, clickable = false }) {
    // Bar geometry: x=4, y=4, w=136, h=58, rx=9
    const X = 4, Y = 4, W = 136, H = 58, R = 9;
    const gradId = `f1SmoothChoc_${side}`;
    const clipId = `f1SmoothClip_${side}`;
    const pieceW = W / parts;
    const cuts = [];
    for (let i = 1; i < parts; i++) {
      if (i <= cutCount) {
        const cx = X + pieceW * i;
        cuts.push(`<line x1="${cx}" y1="${Y + 1.5}" x2="${cx}" y2="${Y + H - 1.5}" stroke="#EAD7B7" stroke-width="2.6" stroke-linecap="round"/>`);
      }
    }
    const hlOne = hlMode === 'one' && cutCount >= parts - 1;
    const hlAll = hlMode === 'all' && cutCount >= parts - 1;
    return `
      <svg class="f1-ex1-choc-svg ${breathe ? 'f1-breathe-target' : ''}" viewBox="0 0 144 66" role="img" aria-label="${side === 'left' ? '左侧巧克力' : '右侧巧克力'}" ${clickable ? 'style="cursor:pointer;"' : ''}>
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#9B633A"/>
            <stop offset="38%" stop-color="#7E4C28"/>
            <stop offset="100%" stop-color="#5E351A"/>
          </linearGradient>
          <clipPath id="${clipId}">
            <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${R}"/>
          </clipPath>
        </defs>

        <!-- Base smooth chocolate bar (rich cocoa sheen, zero internal grid squares) -->
        <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${R}" fill="url(#${gradId})" stroke="${hlAll ? '#F59E0B' : '#4C2912'}" stroke-width="${hlAll ? 2.8 : 2}"/>
        <!-- Subtle top glossy specular rim + soft inner bevel -->
        <rect x="${X + 3}" y="${Y + 3}" width="${W - 6}" height="${H - 6}" rx="${R - 2.5}" fill="none" stroke="rgba(255,232,205,0.2)" stroke-width="1.2"/>
        <line x1="${X + 10}" y1="${Y + 6}" x2="${X + W - 10}" y2="${Y + 6}" stroke="rgba(255,240,220,0.34)" stroke-width="2" stroke-linecap="round"/>

        <!-- Selected 1-of-N slice highlight (clean steel-blue tint + crisp blue frame matching spec) -->
        ${hlOne ? `
          <g clip-path="url(#${clipId})">
            <rect x="${X}" y="${Y}" width="${pieceW}" height="${H}" fill="rgba(126,164,191,0.78)"/>
            <rect x="${X + 1}" y="${Y + 1}" width="${pieceW - 2}" height="${H - 2}" rx="6" fill="none" stroke="#2D78B4" stroke-width="2.4"/>
          </g>
        ` : ''}

        <!-- Mathematically meaningful dividing lines ONLY after cutting -->
        ${cuts.join('')}

        <!-- Outer golden highlight ring when speaking "平均分成2份 / 4份" -->
        ${hlAll ? `<rect x="${X - 1}" y="${Y - 1}" width="${W + 2}" height="${H + 2}" rx="${R + 1}" fill="none" stroke="#F59E0B" stroke-width="2.6"/>` : ''}
      </svg>
    `;
  }

  function renderStep0(mainEl, footerEl) {
    const stepKey = 'ex1';
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const leftCut = local.ex1Phase >= 2 || local._ex1CutL >= 1;
    const leftTaught = local.ex1Phase >= 3;
    const rightCutCount = local.ex1Phase >= 5 ? 3 : (local._ex1CutR || 0);
    const rightReady = local.ex1Phase >= 5;
    const vStage = local.ex1VerifyAnimStage;

    // Preload ALL Step 0 Artemis cues into RAM immediately for 0ms latency!
    if (state.soundEnabled) {
      narrationSync.preload([
        T07_L1_AUDIO.ex1_st1?.url,
        T07_L1_AUDIO.ex1_st2?.url,
        T07_L1_AUDIO.ex1_st3?.url,
        T07_L1_AUDIO.ex1_st4?.url,
        T07_L1_AUDIO.ex1_st5?.url,
        T07_L1_AUDIO.ex1_st6?.url,
        T07_L1_AUDIO.ex1_st7?.url
      ]);
    }

    const ready = rightReady && parsePosInt(local.ex1Num) !== null && parsePosInt(local.ex1Den) !== null;

    // Determine left/right highlight modes
    const leftHlMode = local.ex1Phase === 2
      ? (local._ex1LeftHl || 'none')
      : (leftTaught ? 'one' : 'none');
    const rightHlMode = local.ex1Phase === 4
      ? (local._ex1RightHl || 'none')
      : ((rightReady || locked) ? 'one' : 'none');

    const leftPerson0Hl = leftHlMode === 'one';
    const rightPerson0Hl = rightHlMode === 'one';
    const showLeftResult = leftTaught || Boolean(local._ex1ShowHalfLbl);
    const leftFracPart = leftTaught ? 4 : (local._ex1HalfPart || 0);

    // Inline denominator-first pulse on right fraction input
    const denPulse = rightReady && !locked && !checked && !local.ex1Den && local.activeBlankKey !== 'ex1Den' && local.activeBlankKey !== 'ex1Num';
    const numPulse = rightReady && !locked && !checked && Boolean(local.ex1Den) && !local.ex1Num && local.activeBlankKey !== 'ex1Num' && local.activeBlankKey !== 'ex1Den';
    const numBoxCls = checked
      ? (parsePosInt(local.ex1Num) === 1 ? 'is-correct' : 'is-wrong')
      : (local.activeBlankKey === 'ex1Num' ? 'is-active' : (numPulse ? 'is-num-pulse' : ''));
    const denBoxCls = checked
      ? (parsePosInt(local.ex1Den) === 4 ? 'is-correct' : 'is-wrong')
      : (local.activeBlankKey === 'ex1Den' ? 'is-active' : (denPulse ? 'is-den-pulse' : ''));

    const showSilentFallback = (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两块一样大的巧克力，分别平均分给2人和4人。每人各能分到多少块？</h1>

      <div class="f1-stage-card f1-ex1-stage">
        <div class="f1-stage-mini-bar">
          ${locked ? `<span class="f1-ok-chip">✓ 回答正确</span>` : `<span class="f1-stage-hint-chip">阿尔忒弥斯引导</span>`}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
            ${voicePillInner}
          </button>
        </div>

        <div class="f1-ex1-compare">
          <!-- LEFT COLUMN: 平均分给2个人 -->
          <div class="f1-ex1-col">
            <div class="f1-ex1-col-title">平均分给2个人</div>
            <div class="f1-ex1-choc-wrap" id="ex1-left-whole" data-hit="left">
              ${renderSmoothChocSvg('left', {
                parts: 2,
                cutCount: leftCut ? 1 : 0,
                hlMode: leftHlMode,
                breathe: local.ex1Phase === 0,
                clickable: local.ex1Phase === 0
              })}
              ${local.ex1Phase === 0 ? `<span class="f1-ex1-tap-badge">点击平均分</span>` : ''}
            </div>
            <div class="f1-ex1-people">
              ${renderPersonSvg(leftPerson0Hl)}
              ${renderPersonSvg(false)}
            </div>
            <div class="f1-ex1-result">
              ${showLeftResult ? `
                <div class="f1-ex1-sub-lbl f1-fade-in">每人得到半块</div>
                ${leftFracPart >= 1 ? `
                  <div class="f1-ex1-frac-static ${leftFracPart >= 4 || vStage >= 1 ? 'is-hl' : ''}" aria-label="二分之一">
                    <span class="f1-ex1-num num-font ${leftFracPart >= 3 ? '' : 'is-hidden'}">1</span>
                    <span class="f1-ex1-bar"></span>
                    <span class="f1-ex1-den num-font ${leftFracPart >= 2 ? '' : 'is-hidden'}">2</span>
                  </div>
                ` : ''}
              ` : ''}
            </div>
          </div>

          <!-- RIGHT COLUMN: 平均分给4个人 -->
          <div class="f1-ex1-col">
            <div class="f1-ex1-col-title">平均分给4个人</div>
            <div class="f1-ex1-choc-wrap" id="ex1-right-whole" data-hit="right">
              ${renderSmoothChocSvg('right', {
                parts: 4,
                cutCount: rightCutCount,
                hlMode: rightHlMode,
                breathe: local.ex1Phase === 3,
                clickable: local.ex1Phase === 3
              })}
              ${local.ex1Phase === 3 ? `<span class="f1-ex1-tap-badge">点击平均分</span>` : ''}
            </div>
            <div class="f1-ex1-people">
              ${renderPersonSvg(rightPerson0Hl)}
              ${renderPersonSvg(false)}
              ${renderPersonSvg(false)}
              ${renderPersonSvg(false)}
            </div>
            <div class="f1-ex1-result">
              ${rightReady ? `
                <div class="f1-ex1-sub-lbl f1-fade-in">${locked ? '每人得到四分之一块' : '每人得到多少块？'}</div>
                ${locked ? `
                  <div class="f1-ex1-frac-static ${vStage >= 1 ? 'is-hl' : ''}" aria-label="四分之一">
                    <span class="f1-ex1-num num-font">1</span>
                    <span class="f1-ex1-bar"></span>
                    <span class="f1-ex1-den num-font">4</span>
                  </div>
                ` : `
                  <div class="f1-ex1-inline-frac f1-fade-in">
                    <button class="f1-ex1-inline-box num-font ${numBoxCls}" data-kb="ex1Num" type="button" aria-label="分子">${local.ex1Num || ''}</button>
                    <div class="f1-ex1-inline-bar" aria-hidden="true"></div>
                    <button class="f1-ex1-inline-box num-font ${denBoxCls}" data-kb="ex1Den" type="button" aria-label="分母">${local.ex1Den || ''}</button>
                  </div>
                `}
              ` : ''}
            </div>
          </div>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      ${local.feedback && !local.feedback.ok ? `
        <div class="f1-fb-card is-wrong" role="status">
          <div class="f1-fb-msg"><strong>${local.feedback.head}：</strong>${local.feedback.msg}</div>
        </div>
      ` : ''}
    `;

    // Helper: play a non-locking guidance cue (does NOT block user taps!)
    const playGuideCue = (cueId) => {
      narrationSync.run({
        cues: [cueObj(cueId, { postHoldMs: 120 })],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationMode = 'ended';
          syncNarrationDOM();
        }
      });
    };

    // Step 1 auto-voice on first entry (if user hasn't tapped yet)
    if (local.ex1Phase === 0 && !local.ex1EntrySpoken) {
      local.ex1EntrySpoken = true;
      playGuideCue('ex1_st1');
    }

    // Step 2 + Step 3: Tap left chocolate -> invoke narrationSync.run SYNCHRONOUSLY inside click handler (100% iOS/WeChat autoplay-safe!)
    const runLeftSequence = () => {
      narrationSync.stop();
      stopAnimState(animState);
      local.ex1Phase = 2;
      local._ex1CutL = 0;
      local._ex1LeftHl = 'none';
      local._ex1ShowHalfLbl = false;
      local._ex1HalfPart = 0;
      local.narrationActive = true;
      render();
      narrationSync.run({
        cues: [
          cueObj('ex1_st2', {
            postHoldMs: 120,
            onEnter: () => { local._ex1CutL = 0; local._ex1LeftHl = 'none'; render(); },
            subCues: [
              { atSec: 0.65, fn: () => { local._ex1CutL = 1; render(); } },
              { atSec: 1.34, fn: () => { local._ex1CutL = 1; local._ex1LeftHl = 'all'; render(); } },
              { atSec: 2.70, fn: () => { local._ex1CutL = 1; local._ex1LeftHl = 'one'; local._ex1ShowHalfLbl = true; render(); } }
            ]
          }),
          cueObj('ex1_st3', {
            postHoldMs: 220,
            onEnter: () => { local._ex1CutL = 1; local._ex1LeftHl = 'one'; local._ex1ShowHalfLbl = true; local._ex1HalfPart = 1; render(); },
            subCues: [
              { atSec: 1.52, fn: () => { local._ex1HalfPart = 2; render(); } },
              { atSec: 3.64, fn: () => { local._ex1HalfPart = 3; render(); } },
              { atSec: 5.04, fn: () => { local._ex1HalfPart = 4; render(); } }
            ]
          })
        ],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationActive = false;
          local.ex1Phase = 3; // Left result permanently retained; right chocolate starts breathing!
          session.persist();
          render();
          // Step 4 voice guidance (non-blocking — user can tap right chocolate immediately!)
          playGuideCue('ex1_st4');
        }
      });
    };

    if (local.ex1Phase === 0) {
      mainEl.querySelector('#ex1-left-whole')?.addEventListener('click', () => {
        if (local.ex1Phase !== 0) return;
        audio.tap();
        runLeftSequence();
      });
    }

    // Step 5 -> Step 6: Tap right chocolate -> invoke narrationSync.run SYNCHRONOUSLY inside click handler, drawing 3 sequential cuts in sync!
    const runRightSequence = () => {
      narrationSync.stop();
      stopAnimState(animState);
      local.ex1Phase = 4;
      local._ex1CutR = 0;
      local._ex1RightHl = 'none';
      local.narrationActive = true;
      render();
      narrationSync.run({
        cues: [
          cueObj('ex1_st5', {
            postHoldMs: 180,
            onEnter: () => { local._ex1CutR = 0; local._ex1RightHl = 'none'; render(); },
            subCues: [
              { atSec: 0.45, fn: () => { local._ex1CutR = 1; render(); } },
              { atSec: 0.88, fn: () => { local._ex1CutR = 2; render(); } },
              { atSec: 1.30, fn: () => { local._ex1CutR = 3; render(); } },
              { atSec: 1.94, fn: () => { local._ex1CutR = 3; local._ex1RightHl = 'all'; render(); } },
              { atSec: 3.36, fn: () => { local._ex1CutR = 3; local._ex1RightHl = 'one'; render(); } }
            ]
          })
        ],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationActive = false;
          local.ex1Phase = 5; // Reveal right inline fraction input (denominator pulses gold first!)
          session.persist();
          render();
          // Step 6 gentle thinking prompt (non-blocking!)
          playGuideCue('ex1_st6');
        }
      });
    };

    if (local.ex1Phase === 3) {
      mainEl.querySelector('#ex1-right-whole')?.addEventListener('click', () => {
        if (local.ex1Phase !== 3) return;
        audio.tap();
        runRightSequence();
      });
    }

    // Post-answer verification (Step 7)
    const startVerify = (isReplay = false) => {
      local.ex1VerifyAnimStage = 1;
      render();
      runMandatoryVerification({
        stepIdx: 0,
        stepKey,
        isReplay,
        cues: [
          cueObj('ex1_st7', {
            postHoldMs: 240,
            onEnter: () => { local.ex1VerifyAnimStage = 1; render(); },
            subCues: [
              { atSec: 5.32, fn: () => { local.ex1VerifyAnimStage = 2; render(); } }
            ]
          })
        ]
      });
    };

    // Context-aware Replay button for every phase of Step 0
    replayFn = () => {
      if (locked) startVerify(true);
      else if (local.ex1Phase === 0) playGuideCue('ex1_st1');
      else if (local.ex1Phase === 2) runLeftSequence();
      else if (local.ex1Phase === 3) playGuideCue('ex1_st4');
      else if (local.ex1Phase === 4) runRightSequence();
      else if (local.ex1Phase === 5) playGuideCue('ex1_st6');
    };

    const doCheck = () => {
      keypad.close();
      local.activeBlankKey = null;
      const n = parsePosInt(local.ex1Num);
      const d = parsePosInt(local.ex1Den);
      if (n === 1 && d === 4) {
        audio.correct();
        recordFirstAttempt(0, true);
        local.feedback = { ok: true, head: '回答正确！', msg: '一个整体平均分成4份，每份是它的四分之一。' };
        if (local.explained[stepKey]) {
          local.ex1VerifyAnimStage = 2;
          finalizeStepDone(0);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(0, false);
        let msg = '先看右边这块巧克力平均分成了几份，再看每人得到其中几份。';
        if (n === 4 && d === 1) msg = '下面的分母表示平均分成的份数，上面的分子表示每人得到的份数。';
        else if (d === 2) msg = '注意看右边这块巧克力平均分给了几个人哦。';
        local.feedback = { ok: false, head: '再检查一下', msg };
        render();
      }
    };

    bindFractionInputs(mainEl, 'ex1Num', 'ex1Den',
      () => local.ex1Num, (v) => { local.ex1Num = v; },
      () => local.ex1Den, (v) => { local.ex1Den = v; },
      { locked, onCheck: doCheck, autoJumpDen: true, emptyPlaceholder: '' }
    );
    bindVoiceControls(mainEl);

    renderMinimalFooter(footerEl, {
      stepKey,
      ready,
      missingMsg: '',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     STEP 1 — 学例题 2/4｜美术课分彩纸（一次选择、一次检查 + 原位平移重叠自动验证）
     ========================================================================== */
  function renderStep1(mainEl, footerEl) {
    const stepKey = 'ex2';
    const locked = Boolean(local.feedback?.ok);
    const busy = Boolean(local.ex2WrongAnim || local.narrationActive);

    // Preload both Step 1 verification MP3s into RAM right away for 0ms start!
    if (state.soundEnabled) {
      narrationSync.preload([T07_L1_AUDIO.ex2_wrong_a?.url, T07_L1_AUDIO.ex2_right_b?.url]);
    }

    const showVoiceBar = locked || local.ex2WrongAnim || local.narrationMode === 'playing' || local.narrationMode === 'blocked';
    const showSilentFallback = (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));

    // Exact 6u x 4u (126x84) in viewBox="0 0 132 90" (x=3..129, y=3..87)
    // 甲 pieces: w=21 (x=3), w=42 (x=24, dx=-21), w=63 (x=66, dx=-63)
    // 乙 pieces: w=42 (x=3), w=42 (x=45, dx=-42), w=42 (x=87, dx=-84)
    const aStage = local.ex2AnimA || 0;
    const bStage = locked && !local.narrationActive && local.ex2AnimB === 0 ? 4 : (local.ex2AnimB || 0);

    const cardACls = [
      'f1-ex2-card',
      local.ex2Pick === '甲' && !local.ex2WrongAnim ? 'is-selected' : '',
      local.ex2WrongAnim ? 'is-wrong-anim' : '',
      (locked || busy) ? 'is-locked' : ''
    ].filter(Boolean).join(' ');

    const cardBCls = [
      'f1-ex2-card',
      local.ex2Pick === '乙' && !locked ? 'is-selected' : '',
      locked ? 'is-correct-anim' : '',
      (locked || busy) ? 'is-locked' : ''
    ].filter(Boolean).join(' ');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">两位同学都想把一张彩纸平均分成3份，看看谁的分法正确？</h1>

      <div class="f1-ex2-wrap">
        <div class="f1-stage-mini-bar" id="ex2-top-bar" style="display:${showVoiceBar ? 'flex' : 'none'};">
          ${locked
            ? `<span class="f1-ok-chip">✓ 回答正确</span>`
            : `<span class="f1-stage-hint-chip" id="ex2-bar-hint">${local.ex2WrongAnim ? '观察重叠后的边缘' : '阿尔忒弥斯验证'}</span>`}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
            ${voicePillInner}
          </button>
        </div>

        <div class="f1-ex2-grid">
          <!-- CARD A: 甲的分法 (21 + 42 + 63 = 126, unequal) -->
          <div class="${cardACls}" id="ex2-card-a" data-pick="甲" role="radio" aria-checked="${local.ex2Pick === '甲'}" tabindex="0">
            <div class="f1-ex2-card-title">甲的分法</div>
            <svg class="f1-ex2-svg" viewBox="0 0 132 92" role="img" aria-label="甲的分法：宽窄不同的3份彩纸">
              <!-- Subtle ghost frame of original paper outline during overlap -->
              <rect x="3" y="4" width="126" height="84" rx="3" fill="rgba(184,158,116,0.08)" stroke="rgba(148,163,184,0.4)" stroke-width="1" stroke-dasharray="3 3"/>
              <!-- Piece 2 (widest, w=63, x=66) rendered behind so Piece 1 & Piece 0 sit cleanly on top when overlapped -->
              <g id="ex2-a-p2" class="f1-ex2-piece" style="transform:translateX(${aStage >= 2 ? -63 : 0}px);">
                <rect x="66" y="4" width="63" height="84" fill="${aStage >= 2 ? 'rgba(186,214,247,0.68)' : '#D9E9FA'}" stroke="#2C4F7C" stroke-width="1.6"/>
              </g>
              <!-- Piece 1 (medium, w=42, x=24) -->
              <g id="ex2-a-p1" class="f1-ex2-piece" style="transform:translateX(${aStage >= 1 ? -21 : 0}px);">
                <rect x="24" y="4" width="42" height="84" fill="${aStage >= 1 ? 'rgba(147,197,253,0.68)' : '#D9E9FA'}" stroke="#2C4F7C" stroke-width="1.6"/>
              </g>
              <!-- Piece 0 (narrowest, w=21, x=3) stays anchored at left edge -->
              <g id="ex2-a-p0" class="f1-ex2-piece">
                <rect x="3" y="4" width="21" height="84" fill="${aStage >= 1 ? 'rgba(96,165,250,0.72)' : '#D9E9FA'}" stroke="#2C4F7C" stroke-width="1.6"/>
              </g>
              <!-- Crisp red staggered right-edge indicators when overlapped (x=24, 45, 66) -->
              <g id="ex2-a-edges" style="opacity:${aStage >= 2 ? 1 : 0};transition:opacity 0.25s ease;">
                <line x1="24" y1="3" x2="24" y2="89" stroke="#DC2626" stroke-width="2.2"/>
                <line x1="45" y1="3" x2="45" y2="89" stroke="#DC2626" stroke-width="2.2"/>
                <line x1="66" y1="3" x2="66" y2="89" stroke="#DC2626" stroke-width="2.2"/>
              </g>
            </svg>
            <div class="f1-ex2-status-slot" id="ex2-slot-a">
              ${aStage >= 2
                ? `<span class="f1-ex2-badge is-bad f1-fade-in">三份不一样大</span>`
                : `<div class="f1-ex2-radio-row"><span class="f1-ex2-radio" aria-hidden="true"></span></div>`}
            </div>
          </div>

          <!-- CARD B: 乙的分法 (42 + 42 + 42 = 126, strictly equal) -->
          <div class="${cardBCls}" id="ex2-card-b" data-pick="乙" role="radio" aria-checked="${local.ex2Pick === '乙'}" tabindex="0">
            <div class="f1-ex2-card-title">乙的分法</div>
            <svg class="f1-ex2-svg" viewBox="0 0 132 92" role="img" aria-label="乙的分法：大小完全相等的3份彩纸">
              <rect x="3" y="4" width="126" height="84" rx="3" fill="rgba(184,158,116,0.08)" stroke="rgba(148,163,184,0.4)" stroke-width="1" stroke-dasharray="3 3"/>
              <!-- Piece 2 (w=42, x=87, dx=-84 when overlapped) -->
              <g id="ex2-b-p2" class="f1-ex2-piece" style="transform:translateX(${bStage === 2 ? -84 : 0}px);">
                <rect x="87" y="4" width="42" height="84" fill="#D9E9FA" stroke="#2C4F7C" stroke-width="1.6"/>
              </g>
              <!-- Piece 1 (w=42, x=45, dx=-42 when overlapped) -->
              <g id="ex2-b-p1" class="f1-ex2-piece" style="transform:translateX(${bStage === 1 || bStage === 2 ? -42 : 0}px);">
                <rect x="45" y="4" width="42" height="84" fill="#D9E9FA" stroke="#2C4F7C" stroke-width="1.6"/>
              </g>
              <!-- Piece 0 (w=42, x=3) stays anchored; highlights sky-blue on stage 4 -->
              <g id="ex2-b-p0" class="f1-ex2-piece">
                <rect id="ex2-b-p0-rect" x="3" y="4" width="42" height="84"
                  fill="${bStage === 4 ? '#60A5FA' : (bStage === 2 ? 'rgba(59,130,246,0.42)' : '#D9E9FA')}"
                  stroke="${bStage === 4 ? '#1D4ED8' : (bStage === 2 ? '#16A34A' : '#2C4F7C')}"
                  stroke-width="${bStage === 4 || bStage === 2 ? 2.4 : 1.6}"/>
              </g>
              <!-- Green exact-overlap highlight frame on stage 2 -->
              <rect id="ex2-b-match-ring" x="2" y="3" width="44" height="86" rx="3" fill="none" stroke="#16A34A" stroke-width="2.6" style="opacity:${bStage === 2 ? 1 : 0};transition:opacity 0.25s ease;"/>
            </svg>
            <div class="f1-ex2-status-slot" id="ex2-slot-b">
              ${bStage === 2
                ? `<span class="f1-ex2-badge is-good f1-fade-in">三份一样大</span>`
                : (bStage === 4
                  ? `
                    <div class="f1-ex2-frac-res f1-fade-in" aria-label="每份是三分之一">
                      <span class="f1-ex2-frac-lbl">每份是</span>
                      <span class="f1-ex2-frac-stack">
                        <span class="f1-ex2-frac-n num-font">1</span>
                        <span class="f1-ex2-frac-b"></span>
                        <span class="f1-ex2-frac-d num-font">3</span>
                      </span>
                    </div>
                  `
                  : `<div class="f1-ex2-radio-row"><span class="f1-ex2-radio" aria-hidden="true"></span></div>`)}
            </div>
          </div>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    // Smooth IN-PLACE DOM updater (preserves SVG nodes so CSS translateX glides cleanly at 60fps!)
    const syncEx2InPlace = () => {
      const aS = local.ex2AnimA || 0;
      const bS = local.ex2AnimB || 0;

      const cardA = mainEl.querySelector('#ex2-card-a');
      const cardB = mainEl.querySelector('#ex2-card-b');
      if (cardA) {
        cardA.classList.toggle('is-wrong-anim', Boolean(local.ex2WrongAnim));
        cardA.classList.toggle('is-locked', Boolean(local.ex2WrongAnim || local.feedback?.ok || local.narrationActive));
      }
      if (cardB) {
        cardB.classList.toggle('is-correct-anim', Boolean(local.feedback?.ok));
        cardB.classList.toggle('is-locked', Boolean(local.ex2WrongAnim || local.feedback?.ok || local.narrationActive));
      }

      const ap1 = mainEl.querySelector('#ex2-a-p1');
      const ap2 = mainEl.querySelector('#ex2-a-p2');
      const ap0r = mainEl.querySelector('#ex2-a-p0 rect');
      const ap1r = mainEl.querySelector('#ex2-a-p1 rect');
      const ap2r = mainEl.querySelector('#ex2-a-p2 rect');
      const aEdges = mainEl.querySelector('#ex2-a-edges');
      if (ap1) ap1.style.transform = `translateX(${aS >= 1 ? -21 : 0}px)`;
      if (ap2) ap2.style.transform = `translateX(${aS >= 2 ? -63 : 0}px)`;
      if (ap0r) ap0r.setAttribute('fill', aS >= 1 ? 'rgba(96,165,250,0.72)' : '#D9E9FA');
      if (ap1r) ap1r.setAttribute('fill', aS >= 1 ? 'rgba(147,197,253,0.68)' : '#D9E9FA');
      if (ap2r) ap2r.setAttribute('fill', aS >= 2 ? 'rgba(186,214,247,0.68)' : '#D9E9FA');
      if (aEdges) aEdges.style.opacity = aS >= 2 ? '1' : '0';

      const slotA = mainEl.querySelector('#ex2-slot-a');
      if (slotA) {
        slotA.innerHTML = aS >= 2
          ? `<span class="f1-ex2-badge is-bad f1-fade-in">三份不一样大</span>`
          : `<div class="f1-ex2-radio-row"><span class="f1-ex2-radio" aria-hidden="true"></span></div>`;
      }

      const bp1 = mainEl.querySelector('#ex2-b-p1');
      const bp2 = mainEl.querySelector('#ex2-b-p2');
      const bp0r = mainEl.querySelector('#ex2-b-p0-rect');
      const bRing = mainEl.querySelector('#ex2-b-match-ring');
      if (bp1) bp1.style.transform = `translateX(${bS === 1 || bS === 2 ? -42 : 0}px)`;
      if (bp2) bp2.style.transform = `translateX(${bS === 2 ? -84 : 0}px)`;
      if (bp0r) {
        bp0r.setAttribute('fill', bS === 4 ? '#60A5FA' : (bS === 2 ? 'rgba(59,130,246,0.42)' : '#D9E9FA'));
        bp0r.setAttribute('stroke', bS === 4 ? '#1D4ED8' : (bS === 2 ? '#16A34A' : '#2C4F7C'));
        bp0r.setAttribute('stroke-width', bS === 4 || bS === 2 ? '2.4' : '1.6');
      }
      if (bRing) bRing.style.opacity = bS === 2 ? '1' : '0';

      const slotB = mainEl.querySelector('#ex2-slot-b');
      if (slotB) {
        if (bS === 2) {
          slotB.innerHTML = `<span class="f1-ex2-badge is-good f1-fade-in">三份一样大</span>`;
        } else if (bS === 4) {
          slotB.innerHTML = `
            <div class="f1-ex2-frac-res f1-fade-in" aria-label="每份是三分之一">
              <span class="f1-ex2-frac-lbl">每份是</span>
              <span class="f1-ex2-frac-stack">
                <span class="f1-ex2-frac-n num-font">1</span>
                <span class="f1-ex2-frac-b"></span>
                <span class="f1-ex2-frac-d num-font">3</span>
              </span>
            </div>
          `;
        } else {
          slotB.innerHTML = `<div class="f1-ex2-radio-row"><span class="f1-ex2-radio" aria-hidden="true"></span></div>`;
        }
      }

      const topBar = mainEl.querySelector('#ex2-top-bar');
      if (topBar) topBar.style.display = 'flex';
    };

    // Clicking anywhere on card (paper OR radio) selects 甲 or 乙
    mainEl.querySelectorAll('[data-pick]').forEach((card) => {
      const selectOpt = () => {
        if (locked || local.ex2WrongAnim || local.narrationActive) return;
        audio.tap();
        local.ex2Pick = card.dataset.pick;
        local.feedback = null;
        render();
      };
      card.addEventListener('click', selectOpt);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectOpt();
        }
      });
    });

    // Wrong pick (甲): in-place overlap animation + Artemis voice -> smoothly return pieces to original position -> re-select!
    const runWrongAnimA = () => {
      local.ex2WrongAnim = true;
      local.ex2AnimA = 0;
      local.narrationActive = true;
      local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
      // Update top bar & lock cards immediately while keeping SVG nodes alive for smooth CSS glide!
      const topBar = mainEl.querySelector('#ex2-top-bar');
      if (topBar) topBar.style.display = 'flex';
      const checkBtn = footerEl.querySelector('#btn-duo-check');
      if (checkBtn) {
        checkBtn.disabled = true;
        checkBtn.className = 'duo-cta-btn is-disabled';
        checkBtn.textContent = '观察重叠比较…';
      }
      syncEx2InPlace();
      // Start audio SYNCHRONOUSLY inside click handler (iOS/WeChat safe!)
      narrationSync.run({
        cues: [
          cueObj('ex2_wrong_a', {
            postHoldMs: 450,
            onEnter: () => {
              requestAnimationFrame(() => {
                local.ex2AnimA = 1;
                syncEx2InPlace();
              });
            },
            subCues: [
              { atSec: 0.70, fn: () => { local.ex2AnimA = 2; syncEx2InPlace(); } }
            ]
          })
        ],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          // Smoothly return 甲's pieces back to original positions, then allow re-selection!
          local.ex2AnimA = 0;
          syncEx2InPlace();
          animState.timers.push(setTimeout(() => {
            local.ex2WrongAnim = false;
            local.narrationActive = false;
            local.narrationMode = 'ended';
            local.ex2Pick = '';
            local.feedback = null;
            render();
          }, 580));
        }
      });
    };

    // Correct pick (乙): in-place overlap animation -> hold >1s -> restore paper -> highlight 1 piece + 1/3 -> unlock 继续!
    const startVerify = (isReplay = false) => {
      local.ex2AnimB = 0;
      local.narrationActive = true;
      local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
      const topBar = mainEl.querySelector('#ex2-top-bar');
      if (topBar) {
        topBar.style.display = 'flex';
        const hint = topBar.querySelector('#ex2-bar-hint');
        if (hint) {
          hint.className = 'f1-ok-chip';
          hint.textContent = '✓ 回答正确';
        }
      }
      if (!isReplay && !local.explained[stepKey]) {
        footerEl.innerHTML = `
          <div class="duo-footer-inner">
            <button class="duo-cta-btn is-disabled" id="btn-duo-next" type="button" disabled>正在讲解，请观察动画…</button>
          </div>
        `;
      }
      syncEx2InPlace();
      // Start audio SYNCHRONOUSLY inside click handler (100% iOS/WeChat safe!)
      narrationSync.run({
        cues: [
          cueObj('ex2_right_b', {
            postHoldMs: 260,
            onEnter: () => {
              requestAnimationFrame(() => {
                local.ex2AnimB = 1;
                syncEx2InPlace();
              });
            },
            subCues: [
              { atSec: 0.58, fn: () => { local.ex2AnimB = 2; syncEx2InPlace(); } },
              { atSec: 3.22, fn: () => { local.ex2AnimB = 3; syncEx2InPlace(); } },
              { atSec: 5.72, fn: () => { local.ex2AnimB = 4; syncEx2InPlace(); } }
            ]
          })
        ],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.ex2AnimB = 4;
          local.narrationActive = false;
          local.narrationMode = 'ended';
          local.explained[stepKey] = true;
          finalizeStepDone(1);
          session.persist();
          render();
        }
      });
    };
    replayFn = () => {
      if (locked) startVerify(true);
    };

    const doCheck = () => {
      if (locked || local.ex2WrongAnim || local.narrationActive) return;
      if (local.ex2Pick === '乙') {
        audio.correct();
        recordFirstAttempt(1, true);
        local.feedback = { ok: true, head: '回答正确！', msg: '平均分：每一份一样大。' };
        if (local.explained[stepKey]) {
          local.ex2AnimB = 4;
          finalizeStepDone(1);
          render();
        } else {
          startVerify(false);
        }
      } else if (local.ex2Pick === '甲') {
        audio.gentleWrong();
        recordFirstAttempt(1, false);
        runWrongAnimA();
      }
    };

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(local.ex2Pick) && !local.ex2WrongAnim,
      missingMsg: '',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     SHARED LAYERED GREEK TEMPLE WINDOW SVG (Orthographic front view, 4 strictly equal vertical panes)
     Used by Step 2 (EX3) and reused in its exact 3-pane state by Step 3 (EX4)!
     ========================================================================== */
  function renderTempleWindowSvg({
    uid = 'tw',
    installedCount = 0, // 0..4
    clickableIdx = -1,  // 0, 1, 2 only (NEVER 3!)
    breatheIdx = -1,    // 0, 1, 2 only (NEVER 3!)
    hlPanes = [],       // array of 0..3 indices to highlight
    justInstalledIdx = -1,
    windowGleam = false,
    compact = false
  } = {}) {
    // Inner glass aperture: x=64..256 (W=192 -> 4 panes x 48), y=30..142 (H=112), zero horizontal dividers!
    const paneX0 = 64;
    const paneY = 30;
    const paneW = 48;
    const paneH = 112;
    const hlSet = new Set(Array.isArray(hlPanes) ? hlPanes : []);
    const vb = compact ? '34 6 252 168' : '22 4 276 172';

    return `
      <svg class="f1-svg" viewBox="${vb}" role="img" aria-label="古希腊神殿蓝色玻璃窗（4个等大窗格）">
        <defs>
          <linearGradient id="${uid}_woodV" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8A5833"/>
            <stop offset="45%" stop-color="#6F4324"/>
            <stop offset="100%" stop-color="#532F17"/>
          </linearGradient>
          <linearGradient id="${uid}_woodH" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#96633B"/>
            <stop offset="50%" stop-color="#704324"/>
            <stop offset="100%" stop-color="#4D2B14"/>
          </linearGradient>
          <linearGradient id="${uid}_gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F7E3A1"/>
            <stop offset="48%" stop-color="#D7AB52"/>
            <stop offset="100%" stop-color="#A67A28"/>
          </linearGradient>
          <linearGradient id="${uid}_stone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F5EFE0"/>
            <stop offset="55%" stop-color="#E6DAC2"/>
            <stop offset="100%" stop-color="#CFC0A1"/>
          </linearGradient>
          <linearGradient id="${uid}_empty" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F4F7FB"/>
            <stop offset="100%" stop-color="#E3EBF4"/>
          </linearGradient>
          <linearGradient id="${uid}_glass" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stop-color="#64B9FA"/>
            <stop offset="48%" stop-color="#2E83E3"/>
            <stop offset="100%" stop-color="#1D59B0"/>
          </linearGradient>
          <linearGradient id="${uid}_sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
            <stop offset="50%" stop-color="rgba(255,255,255,0.68)"/>
            <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
          </linearGradient>
          <clipPath id="${uid}_glassClip">
            <rect x="${paneX0}" y="${paneY}" width="${paneW * 4}" height="${paneH}"/>
          </clipPath>
        </defs>

        <!-- Layer 1: Subtle warm stone wall recess shadow behind outer frame -->
        <rect x="44" y="14" width="232" height="142" rx="4" fill="#E9DFCA" opacity="0.55"/>

        <!-- Layer 2: Classical outer pediment/cornice crown strictly outside the inner glass -->
        <rect x="40" y="9" width="240" height="7" rx="2" fill="url(#${uid}_woodH)" stroke="#492812" stroke-width="1"/>
        <line x1="44" y1="12.5" x2="276" y2="12.5" stroke="url(#${uid}_gold)" stroke-width="1.3"/>

        <!-- Outer walnut wooden window frame -->
        <rect x="48" y="16" width="224" height="138" rx="3" fill="url(#${uid}_woodV)" stroke="#472611" stroke-width="1.4"/>
        <!-- Brushed gold outer decorative trim -->
        <rect x="52.5" y="20.5" width="215" height="129" rx="2" fill="none" stroke="url(#${uid}_gold)" stroke-width="1.45"/>
        <!-- Inner recessed timber reveal -->
        <rect x="60.5" y="26.5" width="199" height="119" rx="1.5" fill="#4E2D16" stroke="#C99E48" stroke-width="1.1"/>

        <!-- Layer 3: 4 Strictly Equal Vertical Panes (48 x 112 each, ZERO horizontal crossbars!) -->
        ${[0, 1, 2, 3].map((i) => {
          const px = paneX0 + i * paneW;
          const isFilled = i < installedCount;
          const isClick = i === clickableIdx && i < 3;
          const isBreathe = i === breatheIdx && i < 3;
          const isHl = hlSet.has(i);
          const isJust = i === justInstalledIdx;
          return `
            <g class="f1-tw-pane-group" data-tw-pane="${i}" ${isClick ? `data-pane="${i}" style="cursor:pointer;"` : ''}>
              <!-- Empty recessed pane base -->
              <rect x="${px}" y="${paneY}" width="${paneW}" height="${paneH}"
                fill="url(#${uid}_empty)"
                stroke="${isBreathe ? '#D98A1B' : '#6C4223'}"
                stroke-width="${isBreathe ? 2.2 : 1.1}"
                class="${isBreathe ? 'f1-temple-pane-breathe' : ''}"/>
              <!-- Subtle inner cavity shadow for empty pane -->
              ${!isFilled ? `
                <rect x="${px + 1.5}" y="${paneY + 1.5}" width="${paneW - 3}" height="${paneH - 3}" fill="none" stroke="rgba(68,90,118,0.16)" stroke-width="1.2"/>
              ` : ''}

              <!-- Installed translucent sapphire-blue glass layer -->
              ${isFilled ? `
                <g class="${isJust ? 'f1-glass-install' : ''}">
                  <rect x="${px + 0.8}" y="${paneY + 0.8}" width="${paneW - 1.6}" height="${paneH - 1.6}" fill="url(#${uid}_glass)"/>
                  <!-- Soft realistic diagonal reflection & depth bevel -->
                  <polygon points="${px + 2},${paneY + 2} ${px + 30},${paneY + 2} ${px + 2},${paneY + 46}" fill="rgba(255,255,255,0.24)" pointer-events="none"/>
                  <polygon points="${px + 8},${paneY + paneH - 2} ${px + paneW - 2},${paneY + 56} ${px + paneW - 2},${paneY + 74} ${px + 20},${paneY + paneH - 2}" fill="rgba(255,255,255,0.13)" pointer-events="none"/>
                  <rect x="${px + 2.5}" y="${paneY + 2.5}" width="${paneW - 5}" height="${paneH - 5}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="1.15" pointer-events="none"/>
                  <line x1="${px + paneW - 2}" y1="${paneY + 2}" x2="${px + paneW - 2}" y2="${paneY + paneH - 2}" stroke="rgba(12,38,82,0.28)" stroke-width="1.4" pointer-events="none"/>
                  <line x1="${px + 2}" y1="${paneY + paneH - 2}" x2="${px + paneW - 2}" y2="${paneY + paneH - 2}" stroke="rgba(12,38,82,0.28)" stroke-width="1.4" pointer-events="none"/>
                  ${isJust ? `
                    <rect x="${px}" y="${paneY}" width="26" height="${paneH}" fill="url(#${uid}_sheen)" class="f1-glass-gleam" clip-path="url(#${uid}_glassClip)"/>
                  ` : ''}
                </g>
              ` : ''}

              <!-- Independent highlight ring (keeps blue glass color unchanged!) -->
              <rect class="f1-tw-hl-ring" data-hl-pane="${i}" x="${px + 1.5}" y="${paneY + 1.5}" width="${paneW - 3}" height="${paneH - 3}"
                fill="${isHl && !isFilled ? 'rgba(251,191,36,0.16)' : 'none'}"
                stroke="#F59E0B" stroke-width="3.2"
                style="opacity:${isHl ? 1 : 0};transition:opacity 0.2s ease;" pointer-events="none"/>
            </g>
          `;
        }).join('')}

        <!-- Crisp vertical wooden-gold mullions strictly between the 4 panes -->
        ${[1, 2, 3].map((k) => {
          const mx = paneX0 + k * paneW;
          return `
            <line x1="${mx}" y1="${paneY}" x2="${mx}" y2="${paneY + paneH}" stroke="#593319" stroke-width="3" pointer-events="none"/>
            <line x1="${mx}" y1="${paneY}" x2="${mx}" y2="${paneY + paneH}" stroke="#DFB660" stroke-width="0.9" pointer-events="none"/>
          `;
        }).join('')}

        <!-- Outer crisp inner-aperture gold-brown border -->
        <rect x="${paneX0}" y="${paneY}" width="${paneW * 4}" height="${paneH}" fill="none" stroke="#593319" stroke-width="2.2" pointer-events="none"/>

        <!-- Full-window soft completion sheen (only when 4th glass completes the whole window!) -->
        ${windowGleam ? `
          <g clip-path="url(#${uid}_glassClip)" pointer-events="none">
            <polygon points="30,26 88,26 56,146 -2,146" fill="url(#${uid}_sheen)" class="f1-window-gleam"/>
          </g>
        ` : ''}

        <!-- Layer 4: Light Aegean travertine stone windowsill -->
        <rect x="34" y="152" width="252" height="10" rx="2.5" fill="url(#${uid}_stone)" stroke="#B7A37E" stroke-width="1.2"/>
        <rect x="42" y="162" width="236" height="6" rx="1.5" fill="#D5C6A8" stroke="#B39E79" stroke-width="1"/>
        <line x1="37" y1="154.5" x2="283" y2="154.5" stroke="rgba(255,255,255,0.7)" stroke-width="1.2"/>
      </svg>
    `;
  }

  /* ==========================================================================
     STEP 2 — 学例题 3/4｜神殿玻璃窗（认识几分之几）
     Flow: Click 3 panes -> live counting unit (1/4 -> 2/4 -> 3/4) -> input 1 fraction ->
           auto verify (den4 -> num3 -> 3x1/4=3/4 hold 1.5s) -> bonus 4th pane (4x1/4=1) -> 继续
     ========================================================================== */
  function renderStep2(mainEl, footerEl) {
    const stepKey = 'ex3';
    const locked = Boolean(local.feedback?.ok);
    const cnt = local.ex3Installed || 0; // 0..3 (student installs 3 panes; 4th is bonusInstalled)
    const displayPanes = local.ex3BonusInstalled ? 4 : cnt;
    const vStage = local.ex3VerifyAnimStage || 0;
    const busy = Boolean(local.ex3TeachingAnim || (local.narrationActive && local.narrationMode !== 'blocked'));

    // Preload Step 2 MP3s into RAM for zero-gap playback
    if (state.soundEnabled) {
      narrationSync.preload([
        'ex3_enter', 'ex3_p1', 'ex3_p2', 'ex3_p3',
        'ex3_err_den', 'ex3_err_num',
        'ex3_ok_den', 'ex3_ok_num', 'ex3_ok_unit', 'ex3_bonus_1', 'ex3_bonus_2'
      ].map((k) => T07_L1_AUDIO[k]?.url));
    }

    const canTapPane = !locked && !local.ex3TeachingAnim && cnt < 3 && (local.ex3ReadyToTap || cnt > 0 || local.narrationMode === 'blocked');
    const activePaneIdx = canTapPane ? cnt : -1;
    const showInputArea = !locked && cnt === 3 && local.ex3ReadyForInput && !local.ex3TeachingAnim;
    const showExprBar = cnt >= 1;

    // Tooltip horizontal anchor aligned strictly over pane 0, 1, or 2 (viewBox 22..298, pane centers at 88, 136, 184)
    const tipXPcts = ['24%', '41.5%', '58.5%'];
    const showTip = activePaneIdx >= 0 && activePaneIdx <= 2 && !busy;

    const showSilentFallback = (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));

    // Denominator / numerator box visual classes (same clean inline widget as Step 0!)
    const denVal = local.ex3Den;
    const numVal = local.ex3Num;
    const denPulse = showInputArea && (
      local.ex3WrongField === 'den' ||
      (!local.ex3WrongField && !denVal && local.activeBlankKey !== 'ex3Den' && local.activeBlankKey !== 'ex3Num')
    );
    const numPulse = showInputArea && (
      local.ex3WrongField === 'num' ||
      (!local.ex3WrongField && Boolean(denVal) && !numVal && local.activeBlankKey !== 'ex3Num' && local.activeBlankKey !== 'ex3Den')
    );
    const denBoxCls = local.activeBlankKey === 'ex3Den'
      ? 'is-active'
      : (denPulse ? 'is-den-pulse' : (local.ex3WrongField === 'den' ? 'is-wrong' : ''));
    const numBoxCls = local.activeBlankKey === 'ex3Num'
      ? 'is-active'
      : (numPulse ? 'is-num-pulse' : (local.ex3WrongField === 'num' ? 'is-wrong' : ''));

    // Expression count digit: 1, 2, 3, or 4 (during bonus completion)
    const exprCount = local.ex3BonusInstalled ? 4 : cnt;
    const showResultEq = locked && vStage >= 3;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">工匠正在给神殿安装蓝色玻璃。窗户有4个一样大的玻璃格，装好3片时，已经完成了全部安装任务的几分之几？</h1>

      <div class="f1-stage-card f1-ex3-stage">
        <div class="f1-stage-mini-bar">
          ${locked
            ? `<span class="f1-ok-chip">✓ 回答正确</span>`
            : `<span class="f1-stage-hint-chip">阿尔忒弥斯引导</span>`}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
            ${voicePillInner}
          </button>
        </div>

        <div class="f1-ex3-window-wrap">
          ${showTip ? `<div class="f1-ex3-tip f1-fade-in" id="ex3-pane-tip" style="--tip-x:${tipXPcts[activePaneIdx]};">点击窗格，安装玻璃。</div>` : ''}
          <div id="ex3-window-host">
            ${renderTempleWindowSvg({
              uid: 'ex3tw',
              installedCount: displayPanes,
              clickableIdx: activePaneIdx,
              breatheIdx: showTip ? activePaneIdx : -1,
              hlPanes: local.ex3HlPanesAnim || [],
              justInstalledIdx: local.ex3JustInstalledAnim,
              windowGleam: Boolean(local.ex3WindowGleamAnim)
            })}
          </div>
        </div>

        ${showExprBar ? `
          <div class="f1-ex3-expr-bar" id="ex3-expr-bar">
            <div class="f1-ex3-expr-line">
              <span class="f1-ex3-count-digit num-font" id="ex3-count-digit">${exprCount}</span>
              <span>个</span>
              ${renderFracDisplay(1, 4, { size: 'md' })}
              ${showResultEq && !local.ex3BonusInstalled ? `
                <span class="f1-ex3-eq f1-fade-in">=</span>
                <span class="f1-fade-in">${renderFracDisplay(3, 4, {
                  size: 'lg',
                  hlDen: vStage === 1 || vStage === 3,
                  hlNum: vStage === 2 || vStage === 3
                })}</span>
                <span class="f1-ex3-read-badge f1-fade-in">读作：四分之三</span>
              ` : ''}
              ${local.ex3BonusInstalled ? `
                <span class="f1-ex3-eq f1-fade-in">=</span>
                <span class="f1-ex3-whole-one num-font f1-fade-in">1</span>
              ` : ''}
            </div>
            ${local.ex3BonusInstalled ? `
              <div class="f1-ex3-saved-ans f1-fade-in">
                <span>装好3片时：</span>
                ${renderFracDisplay(3, 4, { size: 'sm' })}
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${showInputArea ? `
          <div class="f1-ex3-input-row f1-fade-in">
            <div class="f1-ex3-input-prompt">用分数表示已经完成的部分。</div>
            <div class="f1-ex1-inline-frac">
              <button class="f1-ex1-inline-box num-font ${numBoxCls}" data-kb="ex3Num" type="button" aria-label="分子">${numVal || ''}</button>
              <div class="f1-ex1-inline-bar" aria-hidden="true"></div>
              <button class="f1-ex1-inline-box num-font ${denBoxCls}" data-kb="ex3Den" type="button" aria-label="分母">${denVal || ''}</button>
            </div>
          </div>
        ` : ''}

        ${locked && vStage >= 1 && vStage < 3 ? `
          <div class="f1-ex3-input-row">
            <div class="f1-ex3-input-prompt">你的答案</div>
            ${renderFracDisplay(3, 4, {
              size: 'lg',
              hlDen: vStage === 1,
              hlNum: vStage === 2
            })}
          </div>
        ` : ''}

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    // Helper: update pane highlights in-place (zero SVG remount, silky smooth!)
    const setPaneHl = (panes) => {
      local.ex3HlPanesAnim = panes;
      const set = new Set(panes);
      mainEl.querySelectorAll('[data-hl-pane]').forEach((el) => {
        const i = Number(el.getAttribute('data-hl-pane'));
        el.style.opacity = set.has(i) ? '1' : '0';
        if (i >= (local.ex3BonusInstalled ? 4 : (local.ex3Installed || 0))) {
          el.setAttribute('fill', set.has(i) ? 'rgba(251,191,36,0.16)' : 'none');
        }
      });
    };

    // Helper: sequential 0..N-1 pane highlight sub-cues inside a single voice cue
    const makeSeqPaneSubCues = (count, startRatio, stepRatio) => {
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({ ratio: startRatio + i * stepRatio, fn: () => setPaneHl([i]) });
      }
      list.push({ ratio: Math.min(0.95, startRatio + count * stepRatio), fn: () => setPaneHl(Array.from({ length: count }, (_, idx) => idx)) });
      return list;
    };

    // State 1: Play entry guidance on first arrival
    const playEnterCue = () => {
      local.narrationActive = true;
      local.ex3JustInstalledAnim = -1;
      narrationSync.run({
        cues: [
          cueObj('ex3_enter', {
            postHoldMs: 140,
            onEnter: () => setPaneHl([]),
            subCues: [
              { ratio: 0.28, fn: () => setPaneHl([0]) },
              { ratio: 0.37, fn: () => setPaneHl([1]) },
              { ratio: 0.46, fn: () => setPaneHl([2]) },
              { ratio: 0.55, fn: () => setPaneHl([3]) },
              { ratio: 0.68, fn: () => setPaneHl([]) }
            ]
          })
        ],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationActive = false;
          local.narrationMode = 'ended';
          local.ex3ReadyToTap = true;
          setPaneHl([]);
          render();
        }
      });
    };

    if (!locked && cnt === 0 && !local.ex3EntrySpoken) {
      local.ex3EntrySpoken = true;
      playEnterCue();
    }

    // Install pane 0, 1, or 2 (strictly sequential, locks during audio+anim, in-place digit update for 1->2->3!)
    const handlePaneInstall = (idx) => {
      if (locked || local.ex3TeachingAnim || idx !== (local.ex3Installed || 0) || idx >= 3) return;
      audio.tap();
      narrationSync.stop();
      stopAnimState(animState);
      local.ex3TeachingAnim = true;
      local.ex3ReadyToTap = true;
      local.ex3Installed = idx + 1;
      local.ex3JustInstalledAnim = idx;
      local.ex3HlPanesAnim = [];
      local.narrationActive = true;

      // For pane 2 & 3 (idx 1 & 2), update the window SVG and ONLY the counting digit in-place so "个 1/4" NEVER disappears!
      if (idx >= 1 && mainEl.querySelector('#ex3-count-digit')) {
        const host = mainEl.querySelector('#ex3-window-host');
        const tip = mainEl.querySelector('#ex3-pane-tip');
        if (tip) tip.remove();
        if (host) {
          host.innerHTML = renderTempleWindowSvg({
            uid: 'ex3tw',
            installedCount: local.ex3Installed,
            clickableIdx: -1,
            breatheIdx: -1,
            hlPanes: [],
            justInstalledIdx: idx,
            windowGleam: false
          });
        }
        const digitEl = mainEl.querySelector('#ex3-count-digit');
        if (digitEl) {
          digitEl.textContent = String(local.ex3Installed);
          digitEl.classList.remove('is-pop');
          void digitEl.offsetWidth;
          digitEl.classList.add('is-pop');
        }
      } else {
        // Pane 0: keep expression hidden until "四分之一" is spoken, so re-render window now with pane 0 installed
        const host = mainEl.querySelector('#ex3-window-host');
        const tip = mainEl.querySelector('#ex3-pane-tip');
        if (tip) tip.remove();
        if (host) {
          host.innerHTML = renderTempleWindowSvg({
            uid: 'ex3tw',
            installedCount: 1,
            clickableIdx: -1,
            breatheIdx: -1,
            hlPanes: [],
            justInstalledIdx: 0,
            windowGleam: false
          });
        }
      }

      const installedNow = local.ex3Installed;
      let cueSpec;
      if (installedNow === 1) {
        cueSpec = cueObj('ex3_p1', {
          postHoldMs: 180,
          subCues: [
            {
              ratio: 0.72,
              fn: () => {
                setPaneHl([0]);
                // Reveal "1个 1/4" right on "四分之一"
                if (!mainEl.querySelector('#ex3-expr-bar')) {
                  const stage = mainEl.querySelector('.f1-ex3-stage');
                  const winWrap = mainEl.querySelector('.f1-ex3-window-wrap');
                  if (stage && winWrap) {
                    const bar = document.createElement('div');
                    bar.className = 'f1-ex3-expr-bar f1-fade-in';
                    bar.id = 'ex3-expr-bar';
                    bar.innerHTML = `
                      <div class="f1-ex3-expr-line">
                        <span class="f1-ex3-count-digit num-font is-pop" id="ex3-count-digit">1</span>
                        <span>个</span>
                        ${renderFracDisplay(1, 4, { size: 'md' })}
                      </div>
                    `;
                    winWrap.insertAdjacentElement('afterend', bar);
                  }
                }
              }
            }
          ]
        });
      } else if (installedNow === 2) {
        cueSpec = cueObj('ex3_p2', {
          postHoldMs: 180,
          subCues: [
            { ratio: 0.48, fn: () => setPaneHl([0]) },
            { ratio: 0.66, fn: () => setPaneHl([1]) },
            { ratio: 0.82, fn: () => setPaneHl([0, 1]) }
          ]
        });
      } else {
        cueSpec = cueObj('ex3_p3', {
          postHoldMs: 180,
          subCues: [
            { ratio: 0.14, fn: () => setPaneHl([0]) },
            { ratio: 0.25, fn: () => setPaneHl([1]) },
            { ratio: 0.36, fn: () => setPaneHl([2]) },
            { ratio: 0.48, fn: () => setPaneHl([0, 1, 2]) },
            { ratio: 0.70, fn: () => setPaneHl([]) }
          ]
        });
      }

      narrationSync.run({
        cues: [cueSpec],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationActive = false;
          local.narrationMode = 'ended';
          local.ex3TeachingAnim = false;
          local.ex3JustInstalledAnim = -1;
          local.ex3HlPanesAnim = [];
          if (local.ex3Installed === 3) {
            local.ex3ReadyForInput = true;
          }
          session.persist();
          render();
        }
      });
    };

    mainEl.querySelectorAll('[data-pane]').forEach((el) => {
      el.addEventListener('click', () => handlePaneInstall(Number(el.dataset.pane)));
    });

    // Post-correct full automatic verification (Den -> Num -> Unit + 1.5s hold -> Bonus 4th pane -> Unlock 继续)
    const startVerify = (isReplay = false) => {
      local.ex3BonusInstalled = false;
      local.ex3WindowGleamAnim = false;
      local.ex3JustInstalledAnim = -1;
      local.ex3VerifyAnimStage = 1;
      local.ex3HlPanesAnim = [];
      render();
      runMandatoryVerification({
        stepIdx: 2,
        stepKey,
        isReplay,
        cues: [
          cueObj('ex3_ok_den', {
            postHoldMs: 220,
            onEnter: () => { local.ex3VerifyAnimStage = 1; local.ex3HlPanesAnim = []; render(); },
            subCues: makeSeqPaneSubCues(4, 0.16, 0.14)
          }),
          cueObj('ex3_ok_num', {
            postHoldMs: 220,
            onEnter: () => { local.ex3VerifyAnimStage = 2; local.ex3HlPanesAnim = []; render(); },
            subCues: makeSeqPaneSubCues(3, 0.16, 0.16)
          }),
          cueObj('ex3_ok_unit', {
            postHoldMs: 1500, // Explicit spec: hold final 3/4 result ~1.5s before 4th-pane bonus!
            onEnter: () => { local.ex3VerifyAnimStage = 3; local.ex3HlPanesAnim = [0, 1, 2]; render(); },
            subCues: [
              { ratio: 0.55, fn: () => setPaneHl([]) }
            ]
          }),
          cueObj('ex3_bonus_1', {
            postHoldMs: 200,
            onEnter: () => {
              local.ex3VerifyAnimStage = 4;
              local.ex3HlPanesAnim = [];
              render();
            },
            subCues: [
              {
                ratio: 0.45,
                fn: () => {
                  local.ex3BonusInstalled = true;
                  local.ex3JustInstalledAnim = 3;
                  local.ex3WindowGleamAnim = true;
                  render();
                }
              }
            ]
          }),
          cueObj('ex3_bonus_2', {
            postHoldMs: 260,
            onEnter: () => {
              local.ex3BonusInstalled = true;
              local.ex3JustInstalledAnim = -1;
              local.ex3WindowGleamAnim = false;
              local.ex3HlPanesAnim = [];
              render();
            },
            subCues: [
              { ratio: 0.12, fn: () => setPaneHl([0]) },
              { ratio: 0.22, fn: () => setPaneHl([1]) },
              { ratio: 0.32, fn: () => setPaneHl([2]) },
              { ratio: 0.42, fn: () => setPaneHl([3]) },
              { ratio: 0.56, fn: () => setPaneHl([0, 1, 2, 3]) },
              { ratio: 0.78, fn: () => setPaneHl([]) }
            ]
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.ex3BonusInstalled = true;
            local.ex3VerifyAnimStage = 4;
            local.ex3JustInstalledAnim = -1;
            local.ex3WindowGleamAnim = false;
            local.ex3HlPanesAnim = [];
          }
        }
      });
    };

    replayFn = () => {
      if (locked) startVerify(true);
      else if (cnt === 0) playEnterCue();
      else if (cnt === 1) narrationSync.run({ cues: [cueObj('ex3_p1')], soundEnabled: Boolean(state.soundEnabled), onStateChange: ({ mode, cue, notice }) => { local.narrationMode = mode; local.narrationNotice = notice || ''; if (cue) local.narrationSubtitle = cue.text; syncNarrationDOM(); } });
      else if (cnt === 2) narrationSync.run({ cues: [cueObj('ex3_p2')], soundEnabled: Boolean(state.soundEnabled), onStateChange: ({ mode, cue, notice }) => { local.narrationMode = mode; local.narrationNotice = notice || ''; if (cue) local.narrationSubtitle = cue.text; syncNarrationDOM(); } });
      else if (cnt === 3) narrationSync.run({ cues: [cueObj('ex3_p3')], soundEnabled: Boolean(state.soundEnabled), onStateChange: ({ mode, cue, notice }) => { local.narrationMode = mode; local.narrationNotice = notice || ''; if (cue) local.narrationSubtitle = cue.text; syncNarrationDOM(); } });
    };

    // Wrong-answer targeted guidance (no red popup, no reset of installed glass, never clears correct digit, never blocks editing/re-checking!)
    const playWrongGuide = (field) => {
      local.ex3WrongField = field;
      local.narrationActive = false;
      render();
      const cueId = field === 'den' ? 'ex3_err_den' : 'ex3_err_num';
      const subCues = field === 'den'
        ? makeSeqPaneSubCues(4, 0.18, 0.15)
        : makeSeqPaneSubCues(3, 0.18, 0.18);
      narrationSync.run({
        cues: [cueObj(cueId, { postHoldMs: 180, subCues })],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationMode = 'ended';
          local.ex3HlPanesAnim = [];
          render();
        }
      });
    };

    const doCheck = () => {
      keypad.close();
      narrationSync.stop();
      local.narrationActive = false;
      local.activeBlankKey = null;
      const n = parsePosInt(local.ex3Num);
      const d = parsePosInt(local.ex3Den);
      if (n === 3 && d === 4) {
        audio.correct();
        recordFirstAttempt(2, true);
        local.ex3WrongField = '';
        local.feedback = { ok: true, head: '回答正确！', msg: '' };
        if (local.explained[stepKey]) {
          local.ex3VerifyAnimStage = 4;
          local.ex3BonusInstalled = true;
          finalizeStepDone(2);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(2, false);
        // Guide denominator first if wrong (or both wrong); otherwise guide numerator
        if (d !== 4) {
          playWrongGuide('den');
        } else {
          playWrongGuide('num');
        }
      }
    };

    if (showInputArea) {
      bindFractionInputs(mainEl, 'ex3Num', 'ex3Den',
        () => local.ex3Num, (v) => { local.ex3Num = v; if (local.ex3WrongField === 'num') local.ex3WrongField = ''; },
        () => local.ex3Den, (v) => { local.ex3Den = v; if (local.ex3WrongField === 'den') local.ex3WrongField = ''; },
        { locked, onCheck: doCheck, emptyPlaceholder: '' }
      );
    }

    bindVoiceControls(mainEl);
    const ready = showInputArea && parsePosInt(local.ex3Num) !== null && parsePosInt(local.ex3Den) !== null;
    renderMinimalFooter(footerEl, {
      stepKey,
      ready,
      missingMsg: '',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     STEP 3 — 学例题 4/4｜机器人巡检进度（共同的数学关系）
     Flow: Click breathing robot -> continuous patrol 3/4 segments -> input fraction below ->
           auto 6-cue comparison reusing Step 3's exact 3-pane temple window -> 继续
     ========================================================================== */
  function renderStep3(mainEl, footerEl) {
    const stepKey = 'ex4';
    const locked = Boolean(local.feedback?.ok);
    const walked = Boolean(local.ex4Walked);
    const walking = Boolean(local.ex4WalkingAnim);
    const rx = walked && !walking ? 222 : (local.ex4PosAnim || 36);
    const vStage = local.ex4VerifyAnimStage || 0;

    if (state.soundEnabled) {
      narrationSync.preload([
        'ex4_enter', 'ex4_paused', 'ex4_err_den', 'ex4_err_num',
        'ex4_ok_1', 'ex4_ok_2', 'ex4_ok_3', 'ex4_ok_4', 'ex4_ok_5', 'ex4_ok_6'
      ].map((k) => T07_L1_AUDIO[k]?.url));
    }

    const canTapRobot = !locked && !walked && !walking;
    const showInputArea = !locked && walked && !walking;
    const showRouteFrac = locked && vStage >= 2;
    const showCompareWin = locked && vStage >= 3;
    const showRelationPill = locked && vStage >= 5;

    const showSilentFallback = (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));

    const denVal = local.ex4Den;
    const numVal = local.ex4Num;
    const denPulse = showInputArea && (
      local.ex4WrongField === 'den' ||
      (!local.ex4WrongField && !denVal && local.activeBlankKey !== 'ex4Den' && local.activeBlankKey !== 'ex4Num')
    );
    const numPulse = showInputArea && (
      local.ex4WrongField === 'num' ||
      (!local.ex4WrongField && Boolean(denVal) && !numVal && local.activeBlankKey !== 'ex4Num' && local.activeBlankKey !== 'ex4Den')
    );
    const denBoxCls = local.activeBlankKey === 'ex4Den'
      ? 'is-active'
      : (denPulse ? 'is-den-pulse' : (local.ex4WrongField === 'den' ? 'is-wrong' : ''));
    const numBoxCls = local.activeBlankKey === 'ex4Num'
      ? 'is-active'
      : (numPulse ? 'is-num-pulse' : (local.ex4WrongField === 'num' ? 'is-wrong' : ''));

    // 5 nodes at x=36, 98, 160, 222, 284 (4 strictly equal 62u segments, NO numbers 0..4!)
    const NODES = [36, 98, 160, 222, 284];
    const hlSegSet = new Set(Array.isArray(local.ex4HlSegsAnim) ? local.ex4HlSegsAnim : []);

    const routeSvgHtml = `
      <svg id="ex4-svg" class="f1-svg" viewBox="0 0 320 98" role="img" aria-label="机器人巡检路线图">
        <!-- Subtle corridor track deck -->
        <rect x="16" y="46" width="288" height="28" rx="9" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.1"/>

        <!-- Segment highlight overlays (0..3) -->
        ${[0, 1, 2, 3].map((i) => {
          const x1 = NODES[i];
          const x2 = NODES[i + 1];
          const isHl = hlSegSet.has(i);
          return `
            <line data-hl-seg="${i}" x1="${x1 + 2}" y1="60" x2="${x2 - 2}" y2="60"
              stroke="#F59E0B" stroke-width="12" stroke-linecap="round"
              style="opacity:${isHl ? 0.42 : 0};transition:opacity 0.2s ease;" pointer-events="none"/>
          `;
        }).join('')}

        <!-- Full gray baseline track x=36..284 -->
        <line x1="36" y1="60" x2="284" y2="60" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>

        <!-- Continuous walked blue trail synced to robot rx -->
        <line id="ex4-trail" x1="36" y1="60" x2="${rx.toFixed(1)}" y2="60" stroke="#2563EB" stroke-width="6.4" stroke-linecap="round"/>

        <!-- 5 crisp equal-spacing nodes (NO numbers 0..4!) -->
        ${NODES.map((bx, i) => `
          <line x1="${bx}" y1="53" x2="${bx}" y2="67" stroke="#334155" stroke-width="1.8"/>
          <circle cx="${bx}" cy="60" r="3.4" fill="${bx <= rx + 0.5 && (walked || walking) ? '#EFF6FF' : '#FFFFFF'}" stroke="${bx <= rx + 0.5 && (walked || walking) ? '#1D4ED8' : '#334155'}" stroke-width="1.6"/>
        `).join('')}

        <!-- Start / End labels only -->
        <text x="36" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">起点</text>
        <text x="284" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">终点</text>

        <!-- Clickable Inspection Robot (breathes gently before patrol!) -->
        <g id="ex4-bot" transform="translate(${rx.toFixed(1)}, 31)"
           class="${canTapRobot ? 'f1-breathe-target' : ''}"
           ${canTapRobot ? 'style="cursor:pointer;" role="button" tabindex="0" aria-label="点击机器人，开始巡检"' : ''}>
          ${canTapRobot ? `<rect x="-22" y="-26" width="44" height="44" fill="transparent"/>` : ''}
          <line x1="0" y1="-12" x2="0" y2="-18" stroke="#1E3557" stroke-width="1.7"/>
          <circle cx="0" cy="-19.5" r="2.8" fill="#F59E0B"/>
          <rect x="-13" y="-12" width="26" height="17" rx="5.5" fill="#1E3A5F" stroke="#0F172A" stroke-width="1.2"/>
          <rect x="-8.5" y="-8.5" width="17" height="8.5" rx="2.5" fill="#93C5FD"/>
          <circle cx="-4" cy="-4.3" r="1.5" fill="#0F172A"/>
          <circle cx="4" cy="-4.3" r="1.5" fill="#0F172A"/>
          <circle cx="-6.5" cy="7.5" r="3.5" fill="#334155"/>
          <circle cx="6.5" cy="7.5" r="3.5" fill="#334155"/>
        </g>
      </svg>
    `;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">机器人的巡检路线平均分成了4段。观察机器人走过的路线，它已经走过全程的几分之几？</h1>

      <div class="f1-stage-card f1-ex4-stage">
        <div class="f1-stage-mini-bar">
          ${locked
            ? `<span class="f1-ok-chip">✓ 回答正确</span>`
            : `<span class="f1-stage-hint-chip">阿尔忒弥斯引导</span>`}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
            ${voicePillInner}
          </button>
        </div>

        <!-- Route Card -->
        <div class="f1-ex4-route-box ${local.ex4GroupHlAnim === 'route' ? 'is-group-hl' : ''}" id="ex4-route-box">
          ${locked ? `<div class="f1-ex4-box-head"><span class="f1-ex4-box-title">巡检路线</span></div>` : ''}
          <div class="f1-ex4-compare-row">
            <div class="f1-ex4-compare-visual">
              <div class="${canTapRobot ? 'f1-ex4-route-wrap' : ''}">
                ${canTapRobot ? `<div class="f1-ex4-tip f1-fade-in">点击机器人，开始巡检。</div>` : ''}
                ${routeSvgHtml}
              </div>
            </div>
            ${showRouteFrac ? `
              <div class="f1-ex4-compare-frac f1-fade-in">
                ${renderFracDisplay(3, 4, {
                  size: 'lg',
                  hlDen: vStage === 5 && (local.ex4HlSegsAnim || []).length === 4,
                  hlNum: vStage === 2 || (vStage === 5 && (local.ex4HlSegsAnim || []).length === 3)
                })}
              </div>
            ` : ''}
          </div>
        </div>

        <!-- Fraction Input STRICTLY BELOW the route (appears only after robot stops at segment 3!) -->
        ${showInputArea ? `
          <div class="f1-ex4-input-row f1-fade-in">
            <div class="f1-ex4-input-prompt">已走过全程的几分之几？</div>
            <div class="f1-ex1-inline-frac">
              <button class="f1-ex1-inline-box num-font ${numBoxCls}" data-kb="ex4Num" type="button" aria-label="分子">${numVal || ''}</button>
              <div class="f1-ex1-inline-bar" aria-hidden="true"></div>
              <button class="f1-ex1-inline-box num-font ${denBoxCls}" data-kb="ex4Den" type="button" aria-label="分母">${denVal || ''}</button>
            </div>
          </div>
        ` : ''}

        <!-- Post-correct Comparison: Reuses Step 3's EXACT Greek Temple Window in 3-pane state (NEVER 4 panes!) -->
        ${showCompareWin ? `
          <div class="f1-ex4-win-box f1-fade-in ${local.ex4GroupHlAnim === 'window' ? 'is-group-hl' : ''}" id="ex4-win-box">
            <div class="f1-ex4-box-head">
              <span class="f1-ex4-box-title">刚才装好3片玻璃时</span>
            </div>
            <div class="f1-ex4-compare-row">
              <div class="f1-ex4-compare-visual" style="max-width:210px;margin:0 auto;">
                ${renderTempleWindowSvg({
                  uid: 'ex4tw',
                  installedCount: 3, // STRICTLY 3 panes installed, 4th empty!
                  clickableIdx: -1,
                  breatheIdx: -1,
                  hlPanes: local.ex4HlWinPanesAnim || [],
                  justInstalledIdx: -1,
                  windowGleam: false,
                  compact: true
                })}
              </div>
              <div class="f1-ex4-compare-frac">
                ${renderFracDisplay(3, 4, {
                  size: 'lg',
                  hlDen: vStage === 5 && (local.ex4HlWinPanesAnim || []).length === 4,
                  hlNum: vStage === 5 && (local.ex4HlWinPanesAnim || []).length === 3
                })}
              </div>
            </div>
          </div>
        ` : ''}

        ${showRelationPill ? `<div class="f1-ex4-relation-pill f1-fade-in">平均分成4份，取其中3份</div>` : ''}

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    // In-place highlight helpers (zero SVG remount!)
    const setSegHl = (segs) => {
      local.ex4HlSegsAnim = segs;
      const set = new Set(segs);
      mainEl.querySelectorAll('[data-hl-seg]').forEach((el) => {
        const i = Number(el.getAttribute('data-hl-seg'));
        el.style.opacity = set.has(i) ? '0.44' : '0';
      });
    };
    const setWinHl = (panes) => {
      local.ex4HlWinPanesAnim = panes;
      const set = new Set(panes);
      mainEl.querySelectorAll('[data-hl-pane]').forEach((el) => {
        const i = Number(el.getAttribute('data-hl-pane'));
        el.style.opacity = set.has(i) ? '1' : '0';
        if (i >= 3) el.setAttribute('fill', set.has(i) ? 'rgba(251,191,36,0.16)' : 'none');
      });
    };
    const setGroupHl = (which) => {
      local.ex4GroupHlAnim = which;
      mainEl.querySelector('#ex4-route-box')?.classList.toggle('is-group-hl', which === 'route');
      mainEl.querySelector('#ex4-win-box')?.classList.toggle('is-group-hl', which === 'window');
    };

    const playGuideCue = (cueId) => {
      narrationSync.run({
        cues: [cueObj(cueId, { postHoldMs: 140 })],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationMode = 'ended';
          syncNarrationDOM();
        }
      });
    };

    if (!locked && !walked && !local.ex4EntrySpoken) {
      local.ex4EntrySpoken = true;
      playGuideCue('ex4_enter');
    }

    // Click robot -> smooth continuous travel across 3 equal segments with brief node pauses -> pause & play ex4_paused + show fraction input!
    const runWalkAnim = () => {
      if (!canTapRobot) return;
      audio.tap();
      narrationSync.stop();
      stopAnimState(animState);
      local.ex4WalkingAnim = true;
      local.ex4PosAnim = 36;
      render();

      const segStops = [36, 98, 160, 222];
      const segDur = 640;
      const pauseDur = 260;
      let segIdx = 0;

      const animateSegment = () => {
        const x0 = segStops[segIdx];
        const x1 = segStops[segIdx + 1];
        const t0 = performance.now();
        const frame = (now) => {
          const p = Math.min(1, (now - t0) / segDur);
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const curX = x0 + (x1 - x0) * ease;
          local.ex4PosAnim = curX;
          const bot = container.querySelector('#ex4-bot');
          const trail = container.querySelector('#ex4-trail');
          if (bot) bot.setAttribute('transform', `translate(${curX.toFixed(1)}, 31)`);
          if (trail) trail.setAttribute('x2', curX.toFixed(1));
          if (p < 1) {
            animState.rafId = requestAnimationFrame(frame);
          } else {
            animState.rafId = null;
            segIdx += 1;
            if (segIdx < 3) {
              animState.timers.push(setTimeout(animateSegment, pauseDur));
            } else {
              animState.timers.push(setTimeout(() => {
                local.ex4WalkingAnim = false;
                local.ex4Walked = true;
                local.ex4PosAnim = 222;
                session.persist();
                render();
                playGuideCue('ex4_paused');
              }, 240));
            }
          }
        };
        animState.rafId = requestAnimationFrame(frame);
      };
      animateSegment();
    };

    const botEl = mainEl.querySelector('#ex4-bot');
    if (botEl && canTapRobot) {
      botEl.addEventListener('click', runWalkAnim);
      botEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          runWalkAnim();
        }
      });
    }

    // 6-cue synchronized post-correct verification & transfer comparison
    const startVerify = (isReplay = false) => {
      local.ex4VerifyAnimStage = 1;
      local.ex4HlSegsAnim = [];
      local.ex4HlWinPanesAnim = [];
      local.ex4GroupHlAnim = '';
      render();
      runMandatoryVerification({
        stepIdx: 3,
        stepKey,
        isReplay,
        cues: [
          // 1. 机器人的整条路线被平均分成了4段。
          cueObj('ex4_ok_1', {
            postHoldMs: 180,
            onEnter: () => { local.ex4VerifyAnimStage = 1; setSegHl([]); },
            subCues: [
              { ratio: 0.22, fn: () => setSegHl([0]) },
              { ratio: 0.38, fn: () => setSegHl([1]) },
              { ratio: 0.54, fn: () => setSegHl([2]) },
              { ratio: 0.70, fn: () => setSegHl([3]) },
              { ratio: 0.86, fn: () => setSegHl([0, 1, 2, 3]) }
            ]
          }),
          // 2. 它已经走过了其中3段，也就是全程的四分之三。
          cueObj('ex4_ok_2', {
            postHoldMs: 220,
            onEnter: () => { local.ex4VerifyAnimStage = 2; local.ex4HlSegsAnim = []; render(); },
            subCues: [
              { ratio: 0.14, fn: () => setSegHl([0]) },
              { ratio: 0.28, fn: () => setSegHl([1]) },
              { ratio: 0.42, fn: () => setSegHl([2]) },
              { ratio: 0.58, fn: () => setSegHl([0, 1, 2]) }
            ]
          }),
          // 3. 还记得刚才装好3片玻璃时的样子吗？
          cueObj('ex4_ok_3', {
            postHoldMs: 220,
            onEnter: () => {
              local.ex4VerifyAnimStage = 3;
              local.ex4HlSegsAnim = [];
              local.ex4HlWinPanesAnim = [];
              render();
            }
          }),
          // 4. 一个表示走过的路程，一个表示装好的玻璃面积。
          cueObj('ex4_ok_4', {
            postHoldMs: 200,
            onEnter: () => { local.ex4VerifyAnimStage = 4; setGroupHl('route'); },
            subCues: [
              { ratio: 0.50, fn: () => setGroupHl('window') },
              { ratio: 0.92, fn: () => setGroupHl('') }
            ]
          }),
          // 5. 虽然是不同的事情，但都是平均分成4份，取其中3份。
          cueObj('ex4_ok_5', {
            postHoldMs: 240,
            onEnter: () => {
              local.ex4VerifyAnimStage = 5;
              local.ex4GroupHlAnim = '';
              local.ex4HlSegsAnim = [];
              local.ex4HlWinPanesAnim = [];
              render();
            },
            subCues: [
              { ratio: 0.40, fn: () => { setSegHl([0, 1, 2, 3]); setWinHl([0, 1, 2, 3]); } },
              { ratio: 0.72, fn: () => { setSegHl([0, 1, 2]); setWinHl([0, 1, 2]); } }
            ]
          }),
          // 6. 原来，同一个分数，可以表示不同生活场景中的数量关系。
          cueObj('ex4_ok_6', {
            postHoldMs: 320,
            onEnter: () => {
              local.ex4VerifyAnimStage = 6;
              local.ex4HlSegsAnim = [];
              local.ex4HlWinPanesAnim = [];
              local.ex4GroupHlAnim = '';
              render();
            }
          })
        ],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.ex4VerifyAnimStage = 6;
            local.ex4HlSegsAnim = [];
            local.ex4HlWinPanesAnim = [];
            local.ex4GroupHlAnim = '';
          }
        }
      });
    };

    replayFn = () => {
      if (locked) startVerify(true);
      else if (!walked) playGuideCue('ex4_enter');
      else playGuideCue('ex4_paused');
    };

    const playWrongGuide = (field) => {
      local.ex4WrongField = field;
      local.narrationActive = false;
      render();
      const cueId = field === 'den' ? 'ex4_err_den' : 'ex4_err_num';
      const subCues = field === 'den'
        ? [
            { ratio: 0.18, fn: () => setSegHl([0]) },
            { ratio: 0.34, fn: () => setSegHl([1]) },
            { ratio: 0.50, fn: () => setSegHl([2]) },
            { ratio: 0.66, fn: () => setSegHl([3]) },
            { ratio: 0.82, fn: () => setSegHl([0, 1, 2, 3]) }
          ]
        : [
            { ratio: 0.18, fn: () => setSegHl([0]) },
            { ratio: 0.38, fn: () => setSegHl([1]) },
            { ratio: 0.58, fn: () => setSegHl([2]) },
            { ratio: 0.78, fn: () => setSegHl([0, 1, 2]) }
          ];
      narrationSync.run({
        cues: [cueObj(cueId, { postHoldMs: 180, subCues })],
        soundEnabled: Boolean(state.soundEnabled),
        onStateChange: ({ mode, cue, notice }) => {
          local.narrationMode = mode;
          local.narrationNotice = notice || '';
          if (cue) local.narrationSubtitle = cue.text;
          syncNarrationDOM();
          if (mode === 'blocked' || mode === 'silent' || mode === 'fallback') render();
        },
        onComplete: () => {
          local.narrationMode = 'ended';
          local.ex4HlSegsAnim = [];
          render();
        }
      });
    };

    const doCheck = () => {
      keypad.close();
      narrationSync.stop();
      local.narrationActive = false;
      local.activeBlankKey = null;
      const n = parsePosInt(local.ex4Num);
      const d = parsePosInt(local.ex4Den);
      if (n === 3 && d === 4) {
        audio.correct();
        recordFirstAttempt(3, true);
        local.ex4WrongField = '';
        local.feedback = { ok: true, head: '回答正确！', msg: '' };
        if (local.explained[stepKey]) {
          local.ex4VerifyAnimStage = 6;
          finalizeStepDone(3);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(3, false);
        if (d !== 4) {
          playWrongGuide('den');
        } else {
          playWrongGuide('num');
        }
      }
    };

    if (showInputArea) {
      bindFractionInputs(mainEl, 'ex4Num', 'ex4Den',
        () => local.ex4Num, (v) => { local.ex4Num = v; if (local.ex4WrongField === 'num') local.ex4WrongField = ''; },
        () => local.ex4Den, (v) => { local.ex4Den = v; if (local.ex4WrongField === 'den') local.ex4WrongField = ''; },
        { locked, onCheck: doCheck, emptyPlaceholder: '' }
      );
    }

    bindVoiceControls(mainEl);
    const ready = showInputArea && parsePosInt(local.ex4Num) !== null && parsePosInt(local.ex4Den) !== null;
    renderMinimalFooter(footerEl, {
      stepKey,
      ready,
      missingMsg: '',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     STEP 4 — 理知识｜分数到底在表达什么？（同一组 3 子题依次显示，§8）
     ========================================================================== */
  function renderStep4(mainEl, footerEl) {
    const sub = local.knSub; // 0, 1, 2
    const stepKey = `kn${sub}`;
    const locked = Boolean(local.feedback?.ok);
    const pick = local.knPicks[sub] || '';
    const vStage = local.knVerifyAnimStage;

    const KN_SPECS = [
      {
        subTitle: '理知识 1/3 · 平均分',
        statement: '把一个整体随意分成 4 份，每一份都是它的四分之一。',
        ans: '错误',
        wrongMsg: '看看每份是不是一样大，而不只是看分了几份。',
        okMsg: '平均分才能表示相应的几分之一。',
        cueId: 'kn1'
      },
      {
        subTitle: '理知识 2/3 · 取其中几份',
        statement: '四分之三表示把一个整体平均分成 4 份，取其中 3 份。',
        ans: '正确',
        wrongMsg: '先看整个图形分成几份，再数涂色的有几份。',
        okMsg: '3/4 就是 3 个 1/4。',
        cueId: 'kn2'
      },
      {
        subTitle: '理知识 3/3 · 分数的读法',
        statement: '读分数时，先读分母，再读“分之”，最后读分子。',
        ans: '正确',
        wrongMsg: '回想刚才读四分之三时，先读的是哪个数？',
        okMsg: '先读分母，再读“分之”，最后读分子。',
        cueId: 'kn3'
      }
    ];
    const spec = KN_SPECS[sub];

    // Build visual canvas for current sub-task (Template C: visual on top, judgment below)
    let visualSvg = '';
    if (sub === 0) {
      // Two 240x34 strips: 甲 1:1:2:4 (30,30,60,120), 乙 2:2:2:2 (60,60,60,60)
      visualSvg = `
        <svg class="f1-svg" viewBox="0 0 320 124" role="img" aria-label="平均分与不平均分对比">
          <text x="26" y="34" font-size="12" font-weight="800" fill="#1E3557">甲</text>
          <rect x="48" y="16" width="240" height="32" rx="3" fill="#F8F3E6" stroke="${vStage === 1 ? '#DC2626' : '#2B4C7E'}" stroke-width="${vStage === 1 ? 2.2 : 1.4}"/>
          <line class="f1-kn-cut" x1="78" y1="16" x2="78" y2="48" stroke="#2B4C7E" stroke-width="1.5"/>
          <line class="f1-kn-cut" x1="108" y1="16" x2="108" y2="48" stroke="#2B4C7E" stroke-width="1.5"/>
          <line class="f1-kn-cut" x1="168" y1="16" x2="168" y2="48" stroke="#2B4C7E" stroke-width="1.5"/>

          <text x="26" y="88" font-size="12" font-weight="800" fill="#1E3557">乙</text>
          <rect x="48" y="70" width="240" height="32" rx="3" fill="#F8F3E6" stroke="${vStage === 2 ? '#16A34A' : '#2B4C7E'}" stroke-width="${vStage === 2 ? 2.4 : 1.4}"/>
          <line class="f1-kn-cut" x1="108" y1="70" x2="108" y2="102" stroke="#2B4C7E" stroke-width="1.5"/>
          <line class="f1-kn-cut" x1="168" y1="70" x2="168" y2="102" stroke="#2B4C7E" stroke-width="1.5"/>
          <line class="f1-kn-cut" x1="228" y1="70" x2="228" y2="102" stroke="#2B4C7E" stroke-width="1.5"/>
          ${locked && vStage >= 2 ? `<text x="168" y="118" text-anchor="middle" font-size="11" font-weight="800" fill="#1E4E8C">乙平均分成 4 份，每份才是 1/4</text>` : ''}
        </svg>
      `;
    } else if (sub === 1) {
      // 4 equal parts, 3 blue sequentially lit (NO 3/4 text until checked!)
      const litN = local.knDemoDone[1] ? 3 : (local._kn2LitAnim || 0);
      visualSvg = `
        <svg class="f1-svg" viewBox="0 0 320 106" role="img" aria-label="4等份取3份示意">
          ${[0, 1, 2, 3].map((i) => `
            <rect x="${40 + i * 60}" y="22" width="60" height="44"
              fill="${i < litN ? '#3B82F6' : '#E5EAF1'}"
              stroke="${vStage === 2 && i < 3 ? '#F59E0B' : '#1E3557'}"
              stroke-width="${vStage === 2 && i < 3 ? 2.4 : 1.5}"/>
          `).join('')}
          <rect x="40" y="22" width="240" height="44" fill="none" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="${vStage === 1 ? 2.6 : 1.7}"/>
          ${locked && vStage >= 2 ? `<text x="160" y="90" text-anchor="middle" font-size="13" font-weight="900" fill="#1E4E8C">3个 1/4 → 3/4（四分之三）</text>` : ''}
        </svg>
      `;
    } else {
      // Neutral 5/8 vertical fraction + 8-part bar with 5 blue
      visualSvg = `
        <svg class="f1-svg" viewBox="0 0 320 122" role="img" aria-label="八分之五读法示意">
          <!-- Vertical 5/8 -->
          <g transform="translate(142, 8)">
            <rect x="0" y="0" width="36" height="26" rx="6" fill="${vStage === 3 ? 'rgba(245,158,11,0.22)' : 'transparent'}" stroke="${vStage === 3 ? '#D97706' : 'transparent'}" stroke-width="1.8"/>
            <text x="18" y="14" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="900" fill="#1E3557">5</text>
            <line x1="2" y1="30" x2="34" y2="30" stroke="${vStage === 2 ? '#D97706' : '#1E3557'}" stroke-width="2.6" stroke-linecap="round"/>
            <rect x="0" y="34" width="36" height="26" rx="6" fill="${vStage === 1 ? 'rgba(37,99,235,0.18)' : 'transparent'}" stroke="${vStage === 1 ? '#2563EB' : 'transparent'}" stroke-width="1.8"/>
            <text x="18" y="48" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="900" fill="#1E3557">8</text>
          </g>
          <!-- 8 equal parts bar (5 blue) -->
          ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `
            <rect x="${40 + i * 30}" y="82" width="30" height="22" fill="${i < 5 ? '#3B82F6' : '#E5EAF1'}" stroke="#1E3557" stroke-width="1.2"/>
          `).join('')}
          ${locked && vStage >= 3 ? `<text x="160" y="118" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E4E8C">读作：八分之五</text>` : ''}
        </svg>
      `;
    }

    mainEl.innerHTML = `
      <div class="f1-kn-badge-row">
        <span class="f1-kn-pill">${spec.subTitle}</span>
        <div class="f1-kn-dots" aria-label="理知识进度 ${sub + 1}/3">
          ${[0, 1, 2].map((d) => `<span class="f1-kn-dot ${d < sub || local.knDone[d] ? 'is-done' : (d === sub ? 'is-cur' : '')}"></span>`).join('')}
        </div>
      </div>

      <div class="f1-stage-card">
        <div class="cr-canvas-plain">${visualSvg}</div>
        ${renderSubtitleStripHtml('')}
      </div>

      <div class="f1-ans-card">
        <div class="f1-kn-stmt">${spec.statement}</div>
        <div class="f1-choice-row">
          ${['正确', '错误'].map((opt) => `
            <button class="f1-choice-btn ${pick === opt ? 'is-selected' : ''} ${locked && opt === spec.ans ? 'is-correct' : ''}" data-kn-pick="${opt}" type="button" ${locked ? 'disabled' : ''}>${opt}</button>
          `).join('')}
        </div>
      </div>

      ${renderInFlowFeedbackHtml(stepKey)}
    `;

    // Auto-run brief non-interactive visual demo once when KN2 becomes visible
    if (sub === 1 && !local.knDemoDone[1] && !local._kn2Running) {
      local._kn2Running = true;
      local._kn2LitAnim = 0;
      [350, 720, 1090].forEach((ms, i) => {
        animState.timers.push(setTimeout(() => {
          local._kn2LitAnim = i + 1;
          if (i === 2) {
            local.knDemoDone[1] = true;
            local._kn2Running = false;
          }
          render();
        }, ms));
      });
    } else if (sub !== 1) {
      local.knDemoDone[sub] = true;
    }

    mainEl.querySelectorAll('[data-kn-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.knPicks[sub] = b.dataset.knPick;
        local.feedback = null;
        render();
      });
    });

    const startVerify = (isReplay = false) => {
      local.knVerifyAnimStage = 1;
      render();
      const subCues = sub === 0
        ? [{ ratio: 0.48, fn: () => { local.knVerifyAnimStage = 2; render(); } }]
        : (sub === 1
          ? [{ ratio: 0.45, fn: () => { local.knVerifyAnimStage = 2; render(); } }]
          : [
              { ratio: 0.42, fn: () => { local.knVerifyAnimStage = 2; render(); } },
              { ratio: 0.65, fn: () => { local.knVerifyAnimStage = 3; render(); } }
            ]);
      runMandatoryVerification({
        stepIdx: sub === 2 ? 4 : null,
        stepKey,
        isReplay,
        cues: [cueObj(spec.cueId, { postHoldMs: 550, subCues })],
        onVisualStep: (st) => {
          if (st === 'done') {
            local.knDone[sub] = true;
            if (local.knDone[0] && local.knDone[1] && local.knDone[2]) {
              finalizeStepDone(4);
            }
          }
        }
      });
    };
    replayFn = startVerify;

    const doCheck = () => {
      if (pick === spec.ans) {
        audio.correct();
        local.feedback = { ok: true, head: '回答正确！', msg: spec.okMsg };
        if (local.explained[stepKey]) {
          local.knVerifyAnimStage = sub === 2 ? 3 : 2;
          local.knDone[sub] = true;
          if (sub === 2) finalizeStepDone(4);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(4, false);
        local.feedback = { ok: false, head: '再想一想', msg: spec.wrongMsg };
        render();
      }
    };

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: Boolean(pick),
      missingMsg: '请先判断正确或错误',
      onCheck: doCheck,
      onContinue: () => {
        local.feedback = null;
        local.narrationSubtitle = '';
        local.knVerifyAnimStage = 0;
        if (sub < 2) {
          local.knSub = sub + 1;
          session.persist();
          window.scrollTo({ top: 0, behavior: 'instant' });
          render();
        } else {
          session.advanceNext();
        }
      },
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     STEP 5 — 做练习 1/3｜小小分数鉴定师 ★ (§9)
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const stepKey = 'pr1';
    const locked = Boolean(local.feedback?.ok);
    const picks = local.pr1Picks;
    const vStage = local.pr1VerifyAnimStage;

    // Exact equilateral triangle vertices: side=84, height=84*sqrt(3)/2 = 72.746
    const T = [154, 26];
    const L = [112, 26 + 72.75];
    const R = [196, 26 + 72.75];
    const pt = (i, j) => [
      T[0] + (i / 3) * (L[0] - T[0]) + (j / 3) * (R[0] - T[0]),
      T[1] + (i / 3) * (L[1] - T[1]) + (j / 3) * (R[1] - T[1])
    ];
    // Original 2 horizontal lines (i+j=1 and i+j=2)
    const p10 = pt(1, 0), p01 = pt(0, 1);
    const p20 = pt(2, 0), p02 = pt(0, 2);
    // New diagonal grid lines for 9 congruent small equilateral triangles (side=28)
    const p11 = pt(1, 1), p21 = pt(2, 1), p12 = pt(1, 2);

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">下面哪些图形的涂色部分，表示整个图形的三分之一？（多选）</h1>

      <div class="f1-ans-card">
        <div class="f1-choice-row f1-choice-3">
          ${['甲', '乙', '丙'].map((opt) => {
            const sel = picks.includes(opt);
            const okMark = locked && (opt === '甲' || opt === '丙');
            return `<button class="f1-choice-btn ${sel ? 'is-selected' : ''} ${okMark ? 'is-correct' : ''}" data-m="${opt}" type="button" ${locked ? 'disabled' : ''}>${opt}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="f1-stage-card">
        <div class="cr-canvas-plain">
          <svg class="f1-svg" viewBox="0 0 320 148" role="img" aria-label="甲乙丙三个三分之一鉴定图形">
            <!-- 甲: Square 84x84 split vertically into 3 equal 28px strips -->
            <g>
              <rect x="14" y="20" width="28" height="84" fill="#3B82F6" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="${vStage === 1 ? 2.2 : 1.4}"/>
              <rect x="42" y="20" width="28" height="84" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.4"/>
              <rect x="70" y="20" width="28" height="84" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.4"/>
              <text x="56" y="122" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E3557">甲${locked && vStage >= 1 ? ' · 1/3' : ''}</text>
            </g>

            <!-- 乙: Equilateral triangle side=84, horizontal splits at 1/3 & 2/3 height (area ratio 1:3:5!) -->
            <g>
              <polygon points="${T[0]},${T[1]} ${L[0]},${L[1]} ${R[0]},${R[1]}" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.5"/>
              <!-- Top 1/3-height triangle filled blue (stays unchanged!) -->
              <polygon points="${T[0]},${T[1]} ${p10[0].toFixed(2)},${p10[1].toFixed(2)} ${p01[0].toFixed(2)},${p01[1].toFixed(2)}" fill="#3B82F6"/>
              <!-- Post-check P1B: 9 congruent equilateral sub-triangles grid (thin solid lines) -->
              ${locked && vStage >= 2 ? `
                <g stroke="#1E4E8C" stroke-width="1.3">
                  <line x1="${p10[0].toFixed(2)}" y1="${p10[1].toFixed(2)}" x2="${p12[0].toFixed(2)}" y2="${p12[1].toFixed(2)}"/>
                  <line x1="${p20[0].toFixed(2)}" y1="${p20[1].toFixed(2)}" x2="${p21[0].toFixed(2)}" y2="${p21[1].toFixed(2)}"/>
                  <line x1="${p01[0].toFixed(2)}" y1="${p01[1].toFixed(2)}" x2="${p21[0].toFixed(2)}" y2="${p21[1].toFixed(2)}"/>
                  <line x1="${p02[0].toFixed(2)}" y1="${p02[1].toFixed(2)}" x2="${p12[0].toFixed(2)}" y2="${p12[1].toFixed(2)}"/>
                </g>
              ` : ''}
              <!-- Original thicker horizontal lines preserved -->
              <line x1="${p10[0].toFixed(2)}" y1="${p10[1].toFixed(2)}" x2="${p01[0].toFixed(2)}" y2="${p01[1].toFixed(2)}" stroke="#1E3557" stroke-width="1.7"/>
              <line x1="${p20[0].toFixed(2)}" y1="${p20[1].toFixed(2)}" x2="${p02[0].toFixed(2)}" y2="${p02[1].toFixed(2)}" stroke="#1E3557" stroke-width="1.7"/>
              <polygon points="${T[0]},${T[1]} ${L[0]},${L[1]} ${R[0]},${R[1]}" fill="none" stroke="#1E3557" stroke-width="1.5"/>

              <!-- P1C row count callouts: 1个 / 3个 / 5个 -->
              ${locked && vStage >= 3 ? `
                <g font-size="9.5" font-weight="800" fill="#B45309">
                  <text x="176" y="44">1个</text>
                  <text x="188" y="68">3个</text>
                  <text x="199" y="92">5个</text>
                </g>
              ` : ''}
              <text x="154" y="122" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E3557">乙</text>
              ${locked && vStage >= 3 ? `<text x="154" y="138" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B45309">1个 / 3个 / 5个（不相等）</text>` : ''}
            </g>

            <!-- 丙: Circle r=42 split into 3 exact 120° sectors -->
            <g>
              <path d="${svgSectorPath(268, 62, 42, -90, 30)}" fill="#3B82F6" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="${vStage === 1 ? 2.2 : 1.4}"/>
              <path d="${svgSectorPath(268, 62, 42, 30, 150)}" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.4"/>
              <path d="${svgSectorPath(268, 62, 42, 150, 270)}" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.4"/>
              <text x="268" y="122" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E3557">丙${locked && vStage >= 1 ? ' · 1/3' : ''}</text>
            </g>
          </svg>
        </div>
        ${renderSubtitleStripHtml('')}
      </div>

      ${renderInFlowFeedbackHtml(stepKey)}
    `;

    mainEl.querySelectorAll('[data-m]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const opt = b.dataset.m;
        const idx = local.pr1Picks.indexOf(opt);
        if (idx >= 0) local.pr1Picks.splice(idx, 1);
        else local.pr1Picks.push(opt);
        local.feedback = null;
        render();
      });
    });

    const startVerify = (isReplay = false) => {
      local.pr1VerifyAnimStage = 1;
      render();
      runMandatoryVerification({
        stepIdx: 5,
        stepKey,
        isReplay,
        cues: [
          cueObj('pr1_a', { postHoldMs: 550, onEnter: () => { local.pr1VerifyAnimStage = 1; render(); } }),
          cueObj('pr1_b', { postHoldMs: 650, onEnter: () => { local.pr1VerifyAnimStage = 2; render(); } }),
          cueObj('pr1_c', { postHoldMs: 700, onEnter: () => { local.pr1VerifyAnimStage = 3; render(); } })
        ]
      });
    };
    replayFn = startVerify;

    const doCheck = () => {
      const s = new Set(local.pr1Picks);
      const isRight = s.size === 2 && s.has('甲') && s.has('丙');
      if (isRight) {
        audio.correct();
        recordFirstAttempt(5, true);
        local.feedback = { ok: true, head: '回答正确！', msg: '分成相同的份数，还必须保证每份一样大。' };
        if (local.explained[stepKey]) {
          local.pr1VerifyAnimStage = 3;
          finalizeStepDone(5);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(5, false);
        const msg = s.has('乙')
          ? '看看分成的每份是否一样大。'
          : '还要找一找其他平均分成3份的图形。';
        local.feedback = { ok: false, head: '再仔细看看', msg };
        render();
      }
    };

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: picks.length > 0,
      missingMsg: '请至少选择一个图形',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     STEP 6 — 做练习 2/3｜舞台灯光设计师 ★★ (§10)
     ========================================================================== */
  function renderStep6(mainEl, footerEl) {
    const stepKey = 'pr2';
    const locked = Boolean(local.feedback?.ok);
    const selSet = new Set(local.pr2Selected);
    const vStage = local.pr2VerifyAnimStage;

    // Exact annular ring: cx=160, cy=124, R=104 (scaled from 112/48 ratio => r=44.6), 8 exact 45° sectors starting -90°
    // Actually keep exact R=112, r=48 inside viewBox 0 0 320 264 (cx=160, cy=128) as specified in §10!
    const cx = 160, cy = 128, R = 112, r = 48;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">一块圆形舞台灯板的发光圆环被平均分成8个区域。请点亮整个发光圆环的八分之五。</h1>

      <div class="f1-stage-card">
        ${!locked ? `<div class="f1-inline-bubble" style="margin:0 auto 6px;">点击任意灯区，点亮其中 5 块。</div>` : ''}
        <div class="cr-canvas-plain">
          <svg id="pr2-svg" class="f1-svg" viewBox="0 0 320 264" role="img" aria-label="圆形舞台灯板8等分圆环">
            <!-- Outer stage lamp housing -->
            <circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="#1E293B" stroke="#475569" stroke-width="2"/>
            ${!locked ? `<circle cx="${cx}" cy="${cy}" r="${R + 4}" fill="none" stroke="#F59E0B" stroke-width="2" class="f1-ring-breathe"/>` : ''}

            <!-- 8 exact 45° annular sectors -->
            ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a0 = -90 + i * 45;
              const a1 = a0 + 45;
              const isLit = selSet.has(i);
              return `
                <path data-sector="${i}" d="${svgAnnularSectorPath(cx, cy, R, r, a0, a1)}"
                  fill="${isLit ? '#3B82F6' : '#E5EAF1'}"
                  stroke="${vStage === 1 ? '#F59E0B' : (isLit && vStage === 2 ? '#93C5FD' : '#1E3557')}"
                  stroke-width="${vStage === 1 ? 2.4 : 1.6}"
                  style="cursor:${locked ? 'default' : 'pointer'};${isLit && vStage === 2 ? 'filter:drop-shadow(0 0 5px rgba(59,130,246,0.55));' : ''}"/>
              `;
            }).join('')}

            <!-- Non-interactive dark central support hub (NOT part of the mathematical whole!) -->
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="#1E293B" stroke="${vStage === 1 ? '#F59E0B' : '#334155'}" stroke-width="2" pointer-events="none"/>
            <circle cx="${cx}" cy="${cy}" r="${r - 12}" fill="#0F172A" stroke="#334155" stroke-width="1" pointer-events="none"/>
            <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="#94A3B8" pointer-events="none">中心支架</text>
          </svg>
        </div>

        <div class="f1-pr2-stat">
          <span>已点亮 <strong>${selSet.size}</strong> 块</span>
          ${locked && vStage >= 2 ? `<span class="f1-pr2-frac">→ ${renderFracDisplay(5, 8, { size: 'sm' })}（八分之五）</span>` : ''}
        </div>

        ${renderSubtitleStripHtml('')}
      </div>

      ${renderInFlowFeedbackHtml(stepKey)}
    `;

    mainEl.querySelectorAll('[data-sector]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        const idx = Number(el.dataset.sector);
        const pos = local.pr2Selected.indexOf(idx);
        if (pos >= 0) local.pr2Selected.splice(pos, 1);
        else local.pr2Selected.push(idx);
        local.pr2Selected.sort((a, b) => a - b);
        local.feedback = null;
        session.persist();
        render();
      });
    });

    const startVerify = (isReplay = false) => {
      local.pr2VerifyAnimStage = 1;
      render();
      runMandatoryVerification({
        stepIdx: 6,
        stepKey,
        isReplay,
        cues: [
          cueObj('pr2_a', { postHoldMs: 500, onEnter: () => { local.pr2VerifyAnimStage = 1; render(); } }),
          cueObj('pr2_b', { postHoldMs: 650, onEnter: () => { local.pr2VerifyAnimStage = 2; render(); } })
        ]
      });
    };
    replayFn = startVerify;

    const doCheck = () => {
      if (selSet.size === 5) {
        audio.correct();
        recordFirstAttempt(6, true);
        local.feedback = { ok: true, head: '回答正确！', msg: '8等份，取5份，就是八分之五。' };
        if (local.explained[stepKey]) {
          local.pr2VerifyAnimStage = 2;
          finalizeStepDone(6);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(6, false);
        local.feedback = { ok: false, head: '再数一数', msg: '八分之五表示8个一样大的区域中取5个，请数一数已点亮的区域。' };
        render();
      }
    };

    bindVoiceControls(mainEl);
    renderMinimalFooter(footerEl, {
      stepKey,
      ready: selSet.size > 0,
      missingMsg: '请点击圆环上的灯区点亮',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(),
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     STEP 7 — 做练习 3/3｜藏起来的分数 ★★★ (§11)
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const stepKey = 'pr3';
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const vStage = local.pr3VerifyAnimStage;

    // Exact 4u x 2u, u=48 -> W=192, H=96 at x0=64, y0=20
    const x0 = 64, y0 = 20, u = 48;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">蓝色部分占整个长方形的几分之几？</h1>

      <div class="f1-ans-card">
        <div class="f1-ans-row-center">
          ${renderFracInput('pr3Num', 'pr3Den', local.pr3Num, local.pr3Den, {
            activeKey: local.activeBlankKey,
            locked,
            checked,
            numOk: parsePosInt(local.pr3Num) === 1,
            denOk: parsePosInt(local.pr3Den) === 8
          })}
        </div>
      </div>

      <div class="f1-stage-card">
        <div class="cr-canvas-plain">
          <svg class="f1-svg" viewBox="0 0 320 144" role="img" aria-label="藏起来的分数长方形图">
            <!-- Base whole rectangle -->
            <rect x="${x0}" y="${y0}" width="${4 * u}" height="${2 * u}" fill="#F8F3E6" stroke="#1E3557" stroke-width="2"/>
            <!-- Blue cell: bottom-right-left [2u,3u]x[u,2u] -->
            <rect x="${x0 + 2 * u}" y="${y0 + u}" width="${u}" height="${u}" fill="#3B82F6"/>

            <!-- Post-check P3B: split left 2u x 2u into 4 equal u x u squares -->
            ${locked && vStage >= 2 ? `
              <g stroke="#2563EB" stroke-width="1.5">
                <line x1="${x0 + u}" y1="${y0}" x2="${x0 + u}" y2="${y0 + 2 * u}"/>
                <line x1="${x0}" y1="${y0 + u}" x2="${x0 + 2 * u}" y2="${y0 + u}"/>
              </g>
            ` : ''}

            <!-- Post-check P3C: split top-right 2u x u into 2 equal u x u squares -->
            ${locked && vStage >= 3 ? `
              <line x1="${x0 + 3 * u}" y1="${y0}" x2="${x0 + 3 * u}" y2="${y0 + u}" stroke="#2563EB" stroke-width="1.5"/>
            ` : ''}

            <!-- Original 3 solid lines ALWAYS thicker & preserved -->
            <line x1="${x0 + 2 * u}" y1="${y0}" x2="${x0 + 2 * u}" y2="${y0 + 2 * u}" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="2"/>
            <line x1="${x0 + 2 * u}" y1="${y0 + u}" x2="${x0 + 4 * u}" y2="${y0 + u}" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="2"/>
            <line x1="${x0 + 3 * u}" y1="${y0 + u}" x2="${x0 + 3 * u}" y2="${y0 + 2 * u}" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="2"/>
            <rect x="${x0}" y="${y0}" width="${4 * u}" height="${2 * u}" fill="none" stroke="${vStage === 1 ? '#F59E0B' : '#1E3557'}" stroke-width="2"/>

            <!-- P3D: 8 equal cells counted (outline only, non-blue stay unfilled!) + 1/8 conclusion -->
            ${locked && vStage >= 4 ? `
              <g>
                ${[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                  const r = Math.floor(idx / 4), c = idx % 4;
                  const isBlue = r === 1 && c === 2;
                  return `<text x="${x0 + c * u + u / 2}" y="${y0 + r * u + u / 2}" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="800" fill="${isBlue ? '#FFFFFF' : '#475569'}">${idx + 1}</text>`;
                }).join('')}
                <rect x="${x0 + 2 * u}" y="${y0 + u}" width="${u}" height="${u}" fill="none" stroke="#F59E0B" stroke-width="2.6"/>
                <text x="160" y="134" text-anchor="middle" font-size="12" font-weight="900" fill="#1E4E8C">共 8 个一样大的小正方形，蓝色占 1 份 → 1/8</text>
              </g>
            ` : ''}
          </svg>
        </div>

        ${renderSubtitleStripHtml('')}
      </div>

      ${!locked ? renderCollapsibleHint(Boolean(local.hintsOpen[7]), '先看蓝色小正方形的大小，想一想左边的正方形和右上角的长方形里，各能装下几个这样的小正方形？') : ''}

      ${renderInFlowFeedbackHtml(stepKey)}
    `;

    mainEl.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintsOpen[7] = true;
      render();
    });

    const startVerify = (isReplay = false) => {
      local.pr3VerifyAnimStage = 1;
      render();
      runMandatoryVerification({
        stepIdx: 7,
        stepKey,
        isReplay,
        cues: [
          cueObj('pr3_a', { postHoldMs: 550, onEnter: () => { local.pr3VerifyAnimStage = 1; render(); } }),
          cueObj('pr3_b', { postHoldMs: 650, onEnter: () => { local.pr3VerifyAnimStage = 2; render(); } }),
          cueObj('pr3_c', { postHoldMs: 650, onEnter: () => { local.pr3VerifyAnimStage = 3; render(); } }),
          cueObj('pr3_d', { postHoldMs: 750, onEnter: () => { local.pr3VerifyAnimStage = 4; render(); } })
        ]
      });
    };
    replayFn = startVerify;

    const doCheck = () => {
      keypad.close();
      local.activeBlankKey = null;
      const n = parsePosInt(local.pr3Num);
      const d = parsePosInt(local.pr3Den);
      if (n === 1 && d === 8) {
        audio.correct();
        recordFirstAttempt(7, true);
        local.feedback = { ok: true, head: '回答正确！', msg: '先平均分成相同大小的份，再数整体有几份、涂色占几份。' };
        if (local.explained[stepKey]) {
          local.pr3VerifyAnimStage = 4;
          finalizeStepDone(7);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(7, false);
        const msg = (n === 1 && d === 4)
          ? '虽然看见4块，但它们并不一样大。试着想想，整个图形可以分成几个和蓝色部分一样大的小块？'
          : '找出与蓝色小正方形一样大的份，再数整个长方形一共有几份。';
        local.feedback = { ok: false, head: '再仔细想想', msg };
        render();
      }
    };

    bindFractionInputs(mainEl, 'pr3Num', 'pr3Den',
      () => local.pr3Num, (v) => { local.pr3Num = v; },
      () => local.pr3Den, (v) => { local.pr3Den = v; },
      { locked, onCheck: doCheck }
    );
    bindVoiceControls(mainEl);

    const ready = parsePosInt(local.pr3Num) !== null && parsePosInt(local.pr3Den) !== null;
    renderMinimalFooter(footerEl, {
      stepKey,
      ready,
      missingMsg: '填写分子和分母后点击检查',
      onCheck: doCheck,
      onContinue: () => session.advanceNext(), // triggers onVictory -> enterOutro()
      onRetry: () => { local.feedback = null; render(); }
    });
  }

  /* ==========================================================================
     OUTRO — 课后｜阿尔忒弥斯神祇独白与局部知识脉络 (§12)
     ========================================================================== */
  function renderOutroScene() {
    if (outroCtrl) {
      outroCtrl.destroy();
      outroCtrl = null;
    }
    const name = state.studentName || 'Melody';
    outroCtrl = mountLessonOutro(container, {
      god: 'artemis',
      unitLabel: '第六单元 · 第1课',
      lessonTitle: '分一分（一）',
      sceneTitle: '今天的数学发现',
      studentName: name,
      soundEnabled: Boolean(state.soundEnabled),
      alreadyCompletedOnce: Boolean(local.outroCompletedOnce),
      graph: {
        centerTitle: '分一分（一）',
        centerSub: '新的计数单位',
        pastLeft: '整数除法',
        pastLeftEdge: '平均分',
        pastRight: '长度与面积',
        pastRightEdge: '计量单位',
        futures: ['小数', '分数运算', '比与比例']
      },
      cues: [
        {
          id: 'outro_e1',
          text: `${name}，你有没有发现，其实分数和整数有一个共同的秘密？`,
          audioUrl: T07_L1_AUDIO.outro_e1?.url || '',
          dur: T07_L1_AUDIO.outro_e1?.dur || 5.23
        },
        {
          id: 'outro_e2a',
          text: '一、二、三，3个一，就是3。',
          audioUrl: T07_L1_AUDIO.outro_e2a?.url || '',
          dur: T07_L1_AUDIO.outro_e2a?.dur || 3.55
        },
        {
          id: 'outro_e2b',
          text: '把同样大的一个整体平均分成4份，1个四分之一、2个四分之一、3个四分之一，3个四分之一，就是四分之三。我们数数的方法没有变，只是换了一种计数单位。',
          audioUrl: T07_L1_AUDIO.outro_e2b?.url || '',
          dur: T07_L1_AUDIO.outro_e2b?.dur || 13.1
        },
        {
          id: 'outro_e3',
          text: '以前学习除法时，我们学会了平均分。今天，我们又学会了用平均分得到的小单位来表示数量。',
          audioUrl: T07_L1_AUDIO.outro_e3?.url || '',
          dur: T07_L1_AUDIO.outro_e3?.dur || 8.3
        },
        {
          id: 'outro_e4',
          text: '将来学习小数、分数运算和比例时，我们还会用到今天的发现。',
          audioUrl: T07_L1_AUDIO.outro_e4?.url || '',
          dur: T07_L1_AUDIO.outro_e4?.dur || 5.47
        },
        {
          id: 'outro_e5',
          text: '你又为自己的数学知识世界增添了一块重要的基石！',
          audioUrl: T07_L1_AUDIO.outro_e5?.url || '',
          dur: T07_L1_AUDIO.outro_e5?.dur || 4.22
        }
      ],
      onCompletedOnce: () => {
        local.outroCompletedOnce = true;
      },
      onBack: () => {
        cleanupActive();
        keypad.close();
        clearLessonDraft('t07-l1');
        clearActiveLessonId();
        onBack();
      },
      onRestart: () => {
        restartLesson();
      },
      onFinish: () => {
        finishLesson();
      }
    });
  }

  /* ==========================================================================
     MAIN RENDER ROUTER
     ========================================================================== */
  function render() {
    replayFn = null;

    if (local.phase === 'victory' || local.step >= TOTAL_STEPS) {
      renderVictoryScreen(container, {
        badgeKey: 'pie',
        kickerText: '分割神殿 · 阿尔忒弥斯新月勋章',
        studentName: state.studentName,
        subText: '你用平均分与新的计数单位，成功点亮了《分一分（一）》！',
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

    if (local.phase === 'outro') {
      renderOutroScene();
      return;
    }

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第六单元 · 认识分数',
      lessonSub: '第1课 · 分一分（一）',
      kpBanner: STEP_KP_BANNERS[local.step] || STEP_KP_BANNERS[0],
      step: local.step,
      totalSteps: TOTAL_STEPS,
      phaseCounts: [4, 1, 3],
      session,
      onBack: () => session.leave(),
      onNotes: openNotes
    });

    mainEl.classList.add('f1-main');

    switch (local.step) {
      case 0: renderStep0(mainEl, footerEl); break;
      case 1: renderStep1(mainEl, footerEl); break;
      case 2: renderStep2(mainEl, footerEl); break;
      case 3: renderStep3(mainEl, footerEl); break;
      case 4: renderStep4(mainEl, footerEl); break;
      case 5: renderStep5(mainEl, footerEl); break;
      case 6: renderStep6(mainEl, footerEl); break;
      case 7: renderStep7(mainEl, footerEl); break;
      default: renderStep0(mainEl, footerEl); break;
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
