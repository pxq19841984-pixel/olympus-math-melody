// 第六单元 第3课：分一分（三）（分割神殿 · 阿尔忒弥斯守护，t07-l3）
// 核心主题：一个整体，可以有多少个物体？（把多个独立物体合起来看作一个整体）
// Structure: 4 学例题 + 1 理知识 + 3 做练习 = 8 顶层任务 -> 课后阿尔忒弥斯独白（串联三节课） -> Victory
// Visual Standard: Olympus Editorial Illustration (js/editorial-art.js)

import { audio } from '../audio.js?v=235';
import { createLessonSession } from '../lesson-session.js?v=233';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=230';
import { keypad } from '../keypad.js?v=235';
import {
  renderLessonShell,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=233';
import { GOD_VOICE_PROFILES } from '../lesson-intro.js?v=230';
import { narrationSync } from '../narration-sync.js?v=230';
import { mountFraction3Outro } from '../lesson-outro.js?v=236';
import { T07_L3_AUDIO } from '../t07-l3-audio-manifest.js?v=235';
import {
  renderEditorialGemSVG,
  renderEditorialButterflySVG,
  renderEditorialBottleSVG,
  renderEditorialCanSVG,
  renderEditorialExplorerSVG,
  renderEditorial3DPrinterSVG,
  renderEditorialRobotPartSVG,
  renderEditorialWeightParcelSVG
} from '../editorial-art.js?v=233';

const TOTAL_STEPS = 8;
const SCHEMA_VER = 1;
const ARTEMIS = GOD_VOICE_PROFILES.artemis;

const STEP_KP_BANNERS = [
  '★ 知识点 1：<span class="kp-text-gold">被剪开的彩纸（分散也能成整体）</span>',
  '★ 知识点 2：<span class="kp-text-gold">宝石鉴定师（大小不同也能数颗数）</span>',
  '★ 知识点 3：<span class="kp-text-gold">飞来的蝴蝶（整体变，分数变）</span>',
  '★ 知识点 4：<span class="kp-text-gold">救援物资站（1份可以是多个物体）</span>',
  '★ 理知识：<span class="kp-text-gold">快递分拣站（件数与重量）</span>',
  '★ 做练习 1/3：<span class="kp-text-gold">奥林匹斯探险队 ★</span>',
  '★ 做练习 2/3：<span class="kp-text-gold">智能垃圾分类站 ★★</span>',
  '★ 做练习 3/3：<span class="kp-text-gold">3D打印工坊 ★★★</span>'
];

const CUE_TEXT = {
  ex1_bridge: '以前，我们把一张纸看作一个整体。现在，即使把它剪成了8片，我们也可以把这8片拼片看作一个整体。分数不仅可以表示一个物体的几分之几，还可以表示一组物品中，某一部分占全部物品的几分之几。',
  ex1_enter: '这张彩纸由10个同样大小的小方格组成，其中有3格是蓝色的。请点一下彩纸，把它剪成10张小方片。',
  ex1_cut: '现在，彩纸被剪成了10张分开的小方片。蓝色方片还占全部方片的几分之几呢？',
  ex1_wrong: '虽然10张小方片分开了，但总共有10张，蓝色有3张。把它们合起来看作一个整体，应该选哪个分数？',
  ex1_ok_full: '把彩纸剪开以后，一共有10张同样大小的小方片。其中有3张蓝色，占全部10张的十分之三。原来，即使这些小方片不再连在一起，只要把它们合起来看作一个整体，仍然可以用分数来表示。',
  ex2_enter: '这些宝石有大有小。请你数一数，蓝色宝石占全部宝石总颗数的几分之几？',
  ex2_wrong: '题目问的是总颗数的几分之几。数一数一共有几颗宝石，蓝色有几颗，把分母和分子填进去吧。',
  ex2_ok_full: '一共有8颗宝石。其中有3颗蓝色宝石。虽然每颗宝石的大小不同，但在统计颗数时，每一颗都算作1颗。所以，蓝色宝石占全部宝石总颗数的八分之三。',
  ex3_enter_full: '原本这里有6只蝴蝶，蓝色蝴蝶占六分之三。刚才又飞来了3只黄色蝴蝶。现在，蝴蝶的总数量发生了变化。请你算一算，蓝色蝴蝶现在占全部蝴蝶的几分之几？',
  ex3_wrong: '蓝色蝴蝶还是3只，但现在全部蝴蝶一共有几只呢？重新数一数总数再填吧。',
  ex3_ok_full: '蓝色蝴蝶的数量没有变，还是3只。但是，又飞来了3只黄色蝴蝶。现在，一共有9只蝴蝶，蓝色蝴蝶占全部的九分之三。即使部分没有变，只要整体变了，分数也会跟着变化。',
  ex3_ok_equiv: '答对了！现在一共有9只蝴蝶，蓝色有3只，是九分之三；每3只看成一份，也可以写成三分之一。整体变了，分数也跟着变化。',
  ex4_enter: '12瓶水平均装进4个箱子。如果带走全部水瓶的四分之一，要带走几瓶？',
  ex4_wrong: '先把12瓶水平均分成4个箱子，看看每个箱子里有几瓶水，1个箱子就是四分之一。',
  ex4_ok_full: '一共有12瓶水，平均装进4个箱子。每个箱子正好装3瓶。我们把这4个箱子看作4个相等的份。其中的1个箱子，就是全部水瓶的四分之一，里面有3瓶水。原来，四分之一不一定是一小块东西，也可以是一组物体。',
  kn_enter: '快递站有8个同样大小的包裹，其中3个是蓝色，其余是黄色。蓝色包裹每个重2千克，黄色包裹每个重1千克。蓝色包裹的总重量也占全部包裹总重量的八分之三吗？',
  kn_wrong: '先算一算蓝色包裹一共重多少千克，再算全部包裹一共重多少千克，看看重量占比还是八分之三吗？',
  kn_ok_full: '按件数数，蓝色包裹有3个，一共8个，所以是八分之三。按重量算，蓝色包裹一共重6千克，所有包裹一共重11千克，所以是十一分之六。比较的量不同，得到的分数也不一定相同。',
  pr1_enter: '仔细观察这支8人探险队，分别写出戴帽子的队员和背背包的队员各占全队人数的几分之几。',
  pr1_wrong: '全队一共有8名队员，分母都是8。再仔细数一数，有几人戴帽子？有几人背背包？注意有的队员两样都有哦。',
  pr1_ok_full: '这支探险队一共有8名队员。仔细数一数，有3名队员戴着帽子，占全队人数的八分之三。有5名队员背着背包，占全队人数的八分之五。同一支探险队，按不同的特征分类，就能写出不同的分数。',
  pr2_enter: '这里有塑料瓶和易拉罐。蓝色塑料瓶占全部塑料瓶的几分之几？又占全部回收物的几分之几？',
  pr2_wrong: '注意两个问题的整体不同！第一个只数全部塑料瓶，不包括易拉罐；第二个要数全部9件回收物。',
  pr2_ok_full: '这里有4个蓝色塑料瓶、3个绿色塑料瓶和2个易拉罐。第一个问题，整体是全部塑料瓶，一共有7个。蓝色塑料瓶占七分之四。第二个问题，整体变成全部回收物，一共有9件。蓝色塑料瓶占九分之四。同样的4个蓝色塑料瓶，整体变了，分数也跟着变了。',
  pr3_enter: '3D打印机已经打印好6个机器人零件，正好完成全部的四分之三。一共需要打印多少个零件？',
  pr3_wrong: '已经打印好的6个零件正好是3个四分之一。先想一想，1个四分之一有几个零件，那么4个四分之一一共是多少个？',
  pr3_ok_full: '已经打印好的6个零件，占全部零件的四分之三。也就是3个四分之一。每一个四分之一，都包含2个零件。完整的任务需要4个这样的份。打印机还需要制作2个零件。现在4份都完成了，一共是8个零件。',
  outro_full: 'Melody，这三节课，我们一步步走进了分数的世界。第一节课，我们把一个物体平均分，认识了分数这种新的计数单位。第二节课，我们发现，每个分数都有它对应的整体，整体不同，同样的分数也可能代表不同的大小。今天，我们又把“整体”扩大了。原来，一个整体不仅可以是一块月饼、一张彩纸，也可以是许多个物体合在一起。只要能被平均分，分数就能帮我们清楚地描述部分与整体的关系。未来，我们还会用分数来计算、比较，甚至用它去理解百分数、比和统计图里的信息。你已经为分数世界打下了非常扎实的基础！'
};

// 8 equal pieces (4x2 grid: 3 sky-blue + 5 warm-gold -> exact match to bridging animation spec!)
const EX1_SQUARES = [
  { r: 0, c: 0, blue: true  },
  { r: 0, c: 1, blue: false },
  { r: 0, c: 2, blue: false },
  { r: 0, c: 3, blue: true  },
  { r: 1, c: 0, blue: false },
  { r: 1, c: 1, blue: false },
  { r: 1, c: 2, blue: true  },
  { r: 1, c: 3, blue: false }
];

// 8 varying-size gems: 3 blue (includes large & small!), 5 gold
const GEMS_SPEC = [
  { color: 'blue', scale: 1.12 },
  { color: 'gold', scale: 0.84 },
  { color: 'gold', scale: 1.08 },
  { color: 'blue', scale: 0.76 },
  { color: 'gold', scale: 1.04 },
  { color: 'blue', scale: 0.96 },
  { color: 'gold', scale: 0.78 },
  { color: 'gold', scale: 1.12 }
];

// 8 explorers equipment matrix (Turn 3 final):
// Hats = 3/8 (#1,#3,#6 -> idx 0,2,5); Backpacks = 5/8 (#2,#3,#4,#5,#8 -> idx 1,2,3,4,7)
const EXPLORERS_SPEC = [
  { hasHat: true,  hasPack: false },
  { hasHat: false, hasPack: true  },
  { hasHat: true,  hasPack: true  },
  { hasHat: false, hasPack: true  },
  { hasHat: false, hasPack: true  },
  { hasHat: true,  hasPack: false },
  { hasHat: false, hasPack: false },
  { hasHat: false, hasPack: true  }
];

// 9 recycling items in 3x3 grid: 4 blue bottles, 3 green bottles, 2 coral cans (no brand logos)
const RECYCLE_SPEC = [
  { type: 'blue'  }, { type: 'green' }, { type: 'blue'  },
  { type: 'can'   }, { type: 'blue'  }, { type: 'green' },
  { type: 'green' }, { type: 'can'   }, { type: 'blue'  }
];

// 8 identical-size shipping parcels for KN (快递分拣站): 3 blue (2kg each) + 5 gold (1kg each)
const PARCELS_SPEC = [
  { color: 'blue', wt: '2kg' }, { color: 'gold', wt: '1kg' }, { color: 'blue', wt: '2kg' }, { color: 'gold', wt: '1kg' },
  { color: 'gold', wt: '1kg' }, { color: 'blue', wt: '2kg' }, { color: 'gold', wt: '1kg' }, { color: 'gold', wt: '1kg' }
];

// Self-explanatory steps: NO auto-narration on entry, and hide voice guide bar until explanation/feedback plays!
// Steps WITH enter voice: 0 (EX1 cut-paper guidance), 2 (EX3 butterflies fly-in animation)
const SILENT_ENTER_STEPS = new Set([1, 3, 4, 5, 6, 7]);

const HINT_MAP = [
  '把剪开后的 10 张小方片合起来看作一个整体，总数 10 做分母，蓝色 3 张做分子。',
  '数总颗数时不看宝石大小：一共有 8 颗宝石，蓝色有 3 颗。',
  '蓝色蝴蝶一直是 3 只，又飞来 3 只黄色蝴蝶后，总数变成 9 只。',
  '12 瓶水平均放进 4 个箱子，每箱 3 瓶；带走四分之一就是带走 1 个箱子。',
  '3个蓝色包裹共重 3×2=6 千克，5个黄色包裹共重 5×1=5 千克，全部重 11 千克，所以重量占 6/11，不是 3/8。',
  '全队共 8 人：戴帽子的有 3 人，背背包的有 5 人（第 3 位队员两样都有）。',
  '塑料瓶共 4 + 3 = 7 个（不含易拉罐）；全部回收物共 4 + 3 + 2 = 9 件。',
  '6 个零件正好是 3 个四分之一，所以每份有 6 ÷ 3 = 2 个，4 份一共 2 × 4 = 8 个。'
];

function cueObj(id, extra = {}) {
  const meta = T07_L3_AUDIO[id] || {};
  return {
    id,
    text: extra.text || CUE_TEXT[id] || '',
    audioUrl: meta.url || '',
    dur: meta.dur || 4.0,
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
    feedback: null,
    activeBlankKey: null,
    hintOpen: false,

    narrationActive: false,
    narrationSubtitle: '',
    narrationMode: 'idle',
    narrationNotice: '',
    explained: {},
    enteredSteps: {},
    outroCompletedOnce: false,

    // Step 0 (EX1)
    ex1Cut: false,
    ex1Pick: '',
    ex1CountLit: 0,
    ex1HlBlue: false,
    ex1WholeRing: false,

    // Step 1 (EX2)
    ex2Num: '', ex2Den: '',
    ex2CountLit: 0,
    ex2HlBlue: false,
    ex2UnitBadges: false,

    // Step 2 (EX3)
    ex3FlownIn: false,
    ex3Num: '', ex3Den: '',
    ex3EquivAns: false,
    ex3HlBlue: false,
    ex3HlNew: false,
    ex3ShowCompare: false,

    // Step 3 (EX4)
    ex4Ans: '',
    ex4HlCrates: false,
    ex4HlFirst: false,
    ex4ShowFormula: false,

    // Step 4 (KN)
    knPick: '',
    knHlBlue: false,
    knShowWeightQ: false,

    // Step 5 (PR1)
    pr1HatNum: '', pr1HatDen: '',
    pr1PackNum: '', pr1PackDen: '',
    pr1HlMode: '',

    // Step 6 (PR2)
    pr2BotNum: '', pr2BotDen: '',
    pr2AllNum: '', pr2AllDen: '',
    pr2Mode: '',

    // Step 7 (PR3)
    pr3Ans: '',
    pr3Grouped: false,
    pr3Show4thBox: false,
    pr3PrintLayer: 0,
    pr3NozzleX: 110,
    pr3NewPartsDone: false,
    pr3ShowFormula: false
  };
}

function renderInlineFrac(n, d) {
  return `<span class="f1-frac f1-frac-sm" aria-label="${d}分之${n}"><span class="f1-frac-num num-font">${n}</span><span class="f1-frac-bar"></span><span class="f1-frac-den num-font">${d}</span></span>`;
}

function renderStackedBlank({ numKey, denKey, numVal, denVal, activeKey, locked, label = '', labelHtml = '', compact = false, pulseKey = null }) {
  const numCls = activeKey === numKey ? 'is-active' : (pulseKey === numKey ? 'is-frac-pulse' : '');
  const denCls = activeKey === denKey ? 'is-active' : (pulseKey === denKey ? 'is-frac-pulse' : '');
  const shownLbl = labelHtml || label;
  return `
    <div class="f2-dual-frac-col">
      ${shownLbl ? `<span class="f2-dual-frac-lbl">${shownLbl}</span>` : ''}
      <div class="f2-frac-inp ${compact ? 'is-compact' : ''}">
        <button type="button" class="f1-frac-box f2-frac-box num-font ${numCls}" data-blank="${numKey}" ${locked ? 'disabled' : ''} aria-label="${label}分子">${numVal || '?'}</button>
        <div class="f2-frac-inp-bar" aria-hidden="true"></div>
        <button type="button" class="f1-frac-box f2-frac-box num-font ${denCls}" data-blank="${denKey}" ${locked ? 'disabled' : ''} aria-label="${label}分母">${denVal || '?'}</button>
      </div>
    </div>
  `;
}

function renderSingleIntBlank({ key, val, activeKey, locked, prefix = '', suffix = '', pulseKey = null }) {
  const cls = `f2-int-box ${activeKey === key ? 'is-active' : (pulseKey === key ? 'is-frac-pulse' : '')} ${val ? 'is-filled' : ''}`;
  return `
    <div class="f2-int-row">
      ${prefix ? `<span class="f2-int-txt">${prefix}</span>` : ''}
      <button type="button" class="${cls}" data-blank="${key}" ${locked ? 'disabled' : ''} aria-label="输入数字">${val || '?'}</button>
      ${suffix ? `<span class="f2-int-txt">${suffix}</span>` : ''}
    </div>
  `;
}

function getStepBlanks(step) {
  switch (step) {
    case 1: return ['ex2Den', 'ex2Num'];
    case 2: return ['ex3Den', 'ex3Num'];
    case 3: return ['ex4Ans'];
    case 5: return ['pr1HatDen', 'pr1HatNum', 'pr1PackDen', 'pr1PackNum'];
    case 6: return ['pr2BotDen', 'pr2BotNum', 'pr2AllDen', 'pr2AllNum'];
    case 7: return ['pr3Ans'];
    default: return [];
  }
}

export function mountUnit7Lesson3Fenyifen3(container, { state, onBack, onComplete, onUpdateState, previewVictory = false, jumpToOutro = false }) {
  audio.leaveHomeForStudy();
  const local = makeInitialLocal();
  const animState = { timers: [], rafs: [] };
  let outroCtrl = null;
  let lastRenderedStep = -1;

  const directStepObj = window.__OLYMPUS_DIRECT_STEP__;
  const directLessonStep = (directStepObj && directStepObj.lessonId === 't07-l3' && Number.isInteger(directStepObj.step))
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
    clearLessonDraft('t07-l3');
    clearActiveLessonId();
    onComplete?.({ stars: 3, energy: 30, correctCount: local.correctCount, totalSteps: TOTAL_STEPS });
    render();
  }

  function restartLesson() {
    cleanupActive();
    keypad.close();
    clearLessonDraft('t07-l3');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => delete local[k]);
    Object.assign(local, fresh);
    local.stepStates = {};
    lastRenderedStep = -1;
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  const session = createLessonSession({
    lessonId: 't07-l3',
    templeId: 't07',
    lessonTitle: '分一分（三）',
    totalSteps: TOTAL_STEPS,
    stepLabels: [
      '被剪开的彩纸', '宝石鉴定师', '飞来的蝴蝶', '救援物资站',
      '快递分拣站', '奥林匹斯探险队', '智能垃圾分类站', '3D打印工坊'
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
    onLeave: () => {
      cleanupActive();
      keypad.close();
      onBack();
    },
    onVictory: () => {
      enterOutro();
    }
  });

  if (local.schemaVer !== SCHEMA_VER) {
    const fresh = makeInitialLocal();
    const keepStep = Math.min(local.step || 0, TOTAL_STEPS - 1);
    Object.assign(local, fresh, { step: keepStep });
  }
  if (!local.explained || typeof local.explained !== 'object') local.explained = {};
  if (!local.enteredSteps || typeof local.enteredSteps !== 'object') local.enteredSteps = {};

  if (previewVictory) {
    local.phase = 'victory';
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
  } else if (jumpToOutro) {
    local.phase = 'outro';
  } else if (local.phase === 'outro' || local.phase === 'victory') {
    clearLessonDraft('t07-l3');
    const fresh = makeInitialLocal();
    Object.keys(local).forEach((k) => delete local[k]);
    Object.assign(local, fresh);
    if (directLessonStep !== null) local.step = directLessonStep;
  } else if (directLessonStep !== null) {
    local.phase = 'lesson';
  }

  function openNotes() {
    narrationSync.pause();
    openNotesDialog('分一分（三）', `
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">多个物体也能组成一个整体</div>
        <div>• 一个整体不仅可以是一个物体，也可以由<strong>许多个独立物体</strong>共同组成。</div>
        <div>• 统计<strong>颗数/个数</strong>占比时，无论大小，每个物体都算作 1 个单位；但颗数占比不代表重量占比。</div>
      </div>
      <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
        <div style="font-weight:800;color:#142845;margin-bottom:4px;">整体变化与每份数量</div>
        <div>• 部分数量不变时，只要<strong>整体总数</strong>变化，对应的分数就会变化。</div>
        <div>• 四分之一不一定是一小块东西，也可以是<strong>一组物体</strong>（例如 12 瓶水的 1/4 是 3 瓶）。</div>
      </div>
    `);
    const obs = new MutationObserver(() => {
      if (!document.querySelector('.notes-modal-backdrop')) {
        obs.disconnect();
        narrationSync.resume();
      }
    });
    obs.observe(document.body, { childList: true });
  }

  function preloadStepAudio(stepIdx) {
    if (!state.soundEnabled) return;
    const map = {
      0: ['ex1_cut', 'ex1_ok_full', 'ex1_wrong'],
      1: ['ex2_ok_full', 'ex2_wrong'],
      2: ['ex3_ok_full', 'ex3_ok_equiv', 'ex3_wrong'],
      3: ['ex4_ok_full', 'ex4_wrong'],
      4: ['kn_ok_full', 'kn_wrong'],
      5: ['pr1_ok_full', 'pr1_wrong'],
      6: ['pr2_ok_full', 'pr2_wrong'],
      7: ['pr3_ok_full', 'pr3_wrong', 'outro_full']
    };
    const ids = map[stepIdx] || [];
    // Delay preloading follow-up cues by 1.8s so the current step's enter MP3 gets 100% exclusive bandwidth!
    animState.timers.push(setTimeout(() => {
      narrationSync.preloadBackground(ids.map((id) => T07_L3_AUDIO[id]?.url).filter(Boolean));
    }, 1800));
  }

  function refreshVoiceHeaderOnly() {
    const pill = container.querySelector('#btn-f3-voice');
    const lbl = container.querySelector('#f3-voice-lbl');
    const ico = container.querySelector('#f3-voice-ico');
    const fbBar = container.querySelector('#f3-fallback-bar');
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
    const skipBtn = container.querySelector('#btn-f3-skip');
    if (skipBtn) skipBtn.style.display = local.narrationActive ? '' : 'none';
    const cta = container.querySelector('#btn-f3-cta');
    if (cta && local.narrationActive && local.narrationMode === 'blocked') {
      cta.disabled = false;
      cta.className = 'duo-cta-btn is-ready';
      cta.textContent = '▶ 点击播放讲解';
    }
  }

  function skipF3Voice() {
    narrationSync.stop();
    stopAnimState(animState);
    local.narrationActive = false;
    local.narrationMode = 'ended';
    const s = local.step;
    if (s === 0) {
      local.ex1Cut = true;
      local.ex1HlBlue = true;
      local.ex1WholeRing = true;
      local.feedback = { ok: true };
      local.explained[0] = true;
    } else if (local.feedback?.ok) {
      if (s === 1) { local.ex2CountLit = 8; local.ex2HlBlue = true; local.ex2UnitBadges = true; }
      else if (s === 2) { local.ex3HlBlue = true; local.ex3HlNew = true; local.ex3ShowCompare = true; }
      else if (s === 3) { local.ex4HlCrates = true; local.ex4HlFirst = true; local.ex4ShowFormula = true; }
      else if (s === 4) { local.knHlBlue = true; local.knShowWeightQ = true; }
      else if (s === 5) { local.pr1HlMode = 'all'; }
      else if (s === 6) { local.pr2Mode = 'all'; }
      else if (s === 7) {
        local.pr3Grouped = true; local.pr3Show4thBox = true;
        local.pr3PrintLayer = 0; local.pr3NozzleX = 110;
        local.pr3NewPartsDone = true; local.pr3ShowFormula = true;
      }
      local.explained[s] = true;
    }
    session.persist();
    render();
  }

  function runVoiceSequence(cues, { onComplete: onDone, preDelayMs = 80 } = {}) {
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
        render();
      }
    });
  }

  function isStepReadyToCheck() {
    if (local.feedback?.ok) return false;
    switch (local.step) {
      case 0: return local.ex1Cut && Boolean(local.ex1Pick);
      case 1: return Boolean(local.ex2Num && local.ex2Den);
      case 2: return local.ex3FlownIn && Boolean(local.ex3Num && local.ex3Den);
      case 3: return Boolean(local.ex4Ans);
      case 4: return Boolean(local.knPick);
      case 5: return Boolean(local.pr1HatNum && local.pr1HatDen && local.pr1PackNum && local.pr1PackDen);
      case 6: return Boolean(local.pr2BotNum && local.pr2BotDen && local.pr2AllNum && local.pr2AllDen);
      case 7: return Boolean(local.pr3Ans);
      default: return false;
    }
  }

  function openKeypadForBlank(blankKey) {
    // NEVER block opening the keypad during enter narration — only block after answering correctly!
    if (local.feedback?.ok) return;
    local.activeBlankKey = blankKey;
    const blanks = getStepBlanks(local.step);
    const nextHint = '下一空 →';
    render();
    const anchorEl = container.querySelector(`[data-blank="${blankKey}"]`);
    keypad.open({
      value: String(local[blankKey] || ''),
      maxLen: 2,
      allowX: false,
      anchorEl,
      nextLabel: nextHint,
      onChange: (val) => {
        local[blankKey] = val;
        if (local.feedback && !local.feedback.ok) local.feedback = null;
        session.persist();
        render();
      },
      onSubmit: () => {
        const curIdx = blanks.indexOf(blankKey);
        const nextEmpty = blanks.slice(curIdx + 1).find((k) => !local[k]) || blanks.find((k) => k !== blankKey && !local[k]);
        if (nextEmpty) {
          openKeypadForBlank(nextEmpty);
        } else {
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
  }

  function startStepEnter(stepIdx, isReplay = false) {
    preloadStepAudio(stepIdx);

    // Self-explanatory steps (EX2, EX4, PR1, PR2, PR3): NO auto-narration on entry!
    // (Voice guide & replay button only appear once feedback/explanation runs.)
    if (SILENT_ENTER_STEPS.has(stepIdx) && !isReplay) {
      local.narrationActive = false;
      local.narrationMode = 'idle';
      refreshVoiceHeaderOnly();
      return;
    }

    if (stepIdx === 0) {
      // Short bridging animation: 1 connected sheet of 8 squares -> cut & scatter into 8 independent pieces -> dashed whole ring (NO repetitive quiz!)
      if (!isReplay && local.feedback?.ok) return;
      local.ex1Cut = false;
      local.ex1WholeRing = false;
      local.ex1HlBlue = false;
      render();
      runVoiceSequence([cueObj('ex1_bridge', {
        subCues: [
          {
            atSec: 4.60,
            fn: () => {
              local.ex1Cut = true;
              container.querySelector('#ex1-paper-wrap')?.classList.add('is-cut');
              container.querySelector('#ex1-paper-wrap')?.classList.remove('is-whole');
            }
          },
          {
            atSec: 7.60,
            fn: () => {
              local.ex1WholeRing = true;
              local.ex1HlBlue = true;
              container.querySelector('#ex1-paper-wrap')?.classList.add('is-whole-ring', 'is-hl-blue');
              const note = container.querySelector('#ex1-bridge-note');
              if (note) note.classList.add('is-on');
            }
          }
        ]
      })], {
        preDelayMs: 40,
        onComplete: () => {
          local.ex1Cut = true;
          local.ex1WholeRing = true;
          local.ex1HlBlue = true;
          local.explained[0] = true;
          if (local.scoredSteps[0] === undefined) {
            local.scoredSteps[0] = true;
            local.correctCount += 1;
          }
          session.markStepResult(0, true);
          local.feedback = { ok: true };
          session.persist();
        }
      });
      return;
    }

    if (stepIdx === 2) {
      // EX3 (飞来的蝴蝶): ALWAYS play enter voice + fly-in animation when entering fresh (even if previously visited!)
      if (!isReplay && local.feedback?.ok) return;
      local.ex3FlownIn = false;
      render();
      const cue = cueObj('ex3_enter_full', {
        subCues: [
          {
            atSec: 4.26,
            fn: () => {
              local.ex3FlownIn = true;
              container.querySelector('#ex3-bf-stage')?.classList.add('is-flown-in');
              container.querySelector('#ex3-init-note')?.classList.add('is-faded');
              const denBtn = container.querySelector('[data-blank="ex3Den"]');
              if (denBtn && !local.ex3Den && !local.activeBlankKey) {
                denBtn.classList.add('is-frac-pulse');
              }
            }
          }
        ]
      });
      runVoiceSequence([cue], {
        preDelayMs: 0,
        onComplete: () => {
          local.ex3FlownIn = true;
          session.persist();
        }
      });
      return;
    }

    if (!isReplay && local.feedback?.ok) return;
    const enterId = ['ex1_enter', 'ex2_enter', 'ex3_enter_full', 'ex4_enter', 'kn_enter', 'pr1_enter', 'pr2_enter', 'pr3_enter'][stepIdx];
    if (enterId) {
      runVoiceSequence([cueObj(enterId)], { preDelayMs: 0 });
    }
  }

  function updateStep0Dom() {
    const wrap = container.querySelector('#ex1-paper-wrap');
    if (!wrap) return;
    wrap.classList.toggle('is-hl-blue', local.ex1HlBlue);
    wrap.classList.toggle('is-whole-ring', local.ex1WholeRing);
    wrap.querySelectorAll('.f3-paper-sq').forEach((sq, idx) => {
      sq.classList.toggle('is-counted', idx < local.ex1CountLit);
    });
  }

  function updateStep1Dom() {
    const grid = container.querySelector('#ex2-gem-grid');
    if (!grid) return;
    grid.classList.toggle('is-hl-blue', local.ex2HlBlue);
    grid.classList.toggle('is-show-badges', local.ex2UnitBadges);
    grid.querySelectorAll('.f3-gem-cell').forEach((c, idx) => {
      c.classList.toggle('is-counted', idx < local.ex2CountLit);
    });
  }

  function updateStep2Dom() {
    const stage = container.querySelector('#ex3-bf-stage');
    if (!stage) return;
    stage.classList.toggle('is-hl-blue', local.ex3HlBlue);
    stage.classList.toggle('is-hl-new', local.ex3HlNew);
    container.querySelector('#ex3-cmp-bar')?.classList.toggle('is-on', local.ex3ShowCompare);
  }

  function updateStep3Dom() {
    const wrap = container.querySelector('#ex4-crates-wrap');
    if (!wrap) return;
    wrap.classList.toggle('is-hl-crates', local.ex4HlCrates);
    wrap.classList.toggle('is-hl-first', local.ex4HlFirst);
    container.querySelector('#ex4-formula')?.classList.toggle('is-on', local.ex4ShowFormula);
  }

  function updateStep4Dom() {
    const grid = container.querySelector('#kn-parcel-grid');
    if (grid) grid.classList.toggle('is-hl-count', local.knHlBlue);
    container.querySelector('#kn-wt-proof')?.classList.toggle('is-on', local.knShowWeightQ);
  }

  function updateStep5Dom() {
    const grid = container.querySelector('#pr1-exp-grid');
    if (!grid) return;
    grid.dataset.hl = local.pr1HlMode || '';
    grid.querySelectorAll('.f3-exp-cell').forEach((cell, idx) => {
      const sp = EXPLORERS_SPEC[idx];
      const hlHat = local.pr1HlMode === 'hat' && sp.hasHat;
      const hlPack = local.pr1HlMode === 'pack' && sp.hasPack;
      cell.classList.toggle('is-dim', (local.pr1HlMode === 'hat' && !sp.hasHat) || (local.pr1HlMode === 'pack' && !sp.hasPack));
      cell.classList.toggle('is-hl', hlHat || hlPack);
      cell.innerHTML = renderEditorialExplorerSVG({ index: idx, hasHat: sp.hasHat, hasPack: sp.hasPack, hlHat, hlPack, size: 70 });
    });
  }

  function updateStep6Dom() {
    const grid = container.querySelector('#pr2-rec-grid');
    if (grid) grid.dataset.mode = local.pr2Mode || '';
  }

  function updateStep7Dom() {
    const stage = container.querySelector('#pr3-stage-wrap');
    if (!stage) return;
    stage.classList.toggle('is-grouped', local.pr3Grouped);
    const printerHost = stage.querySelector('#pr3-printer-host');
    if (printerHost) {
      printerHost.innerHTML = renderEditorial3DPrinterSVG({
        printingLayer: local.pr3PrintLayer,
        nozzleX: local.pr3NozzleX
      });
    }
    const box4 = stage.querySelector('#pr3-box-4');
    if (box4) {
      box4.style.display = local.pr3Show4thBox ? 'flex' : 'none';
      box4.classList.toggle('is-done', local.pr3NewPartsDone);
    }
    stage.querySelector('#pr3-formula')?.classList.toggle('is-on', local.pr3ShowFormula);
  }

  function playVerifyAnimation(stepIdx) {
    keypad.close();
    local.activeBlankKey = null;

    if (stepIdx === 0) {
      local.ex1CountLit = 0; local.ex1HlBlue = false; local.ex1WholeRing = false;
      render();
      runVoiceSequence([cueObj('ex1_ok_full', {
        subCues: [
          { atSec: 0.40, fn: () => { local.ex1CountLit = 5; updateStep0Dom(); } },
          { atSec: 1.80, fn: () => { local.ex1CountLit = 10; updateStep0Dom(); } },
          { atSec: 4.42, fn: () => { local.ex1HlBlue = true; updateStep0Dom(); } },
          { atSec: 11.92, fn: () => { local.ex1WholeRing = true; updateStep0Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.ex1CountLit = 10; local.ex1HlBlue = true; local.ex1WholeRing = true;
          local.explained[0] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 1) {
      local.ex2CountLit = 0; local.ex2HlBlue = false; local.ex2UnitBadges = false;
      render();
      runVoiceSequence([cueObj('ex2_ok_full', {
        subCues: [
          { atSec: 0.30, fn: () => { local.ex2CountLit = 8; updateStep1Dom(); } },
          { atSec: 2.34, fn: () => { local.ex2HlBlue = true; updateStep1Dom(); } },
          { atSec: 4.70, fn: () => { local.ex2UnitBadges = true; updateStep1Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.ex2CountLit = 8; local.ex2HlBlue = true; local.ex2UnitBadges = true;
          local.explained[1] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 2) {
      local.ex3HlBlue = false; local.ex3HlNew = false; local.ex3ShowCompare = false;
      render();
      const useEquiv = Boolean(local.ex3EquivAns);
      runVoiceSequence([cueObj(useEquiv ? 'ex3_ok_equiv' : 'ex3_ok_full', {
        subCues: useEquiv
          ? [
              { atSec: 1.60, fn: () => { local.ex3HlBlue = true; updateStep2Dom(); } },
              { atSec: 5.20, fn: () => { local.ex3HlNew = true; updateStep2Dom(); } },
              { atSec: 9.00, fn: () => { local.ex3ShowCompare = true; updateStep2Dom(); } }
            ]
          : [
              { atSec: 0.30, fn: () => { local.ex3HlBlue = true; updateStep2Dom(); } },
              { atSec: 2.92, fn: () => { local.ex3HlNew = true; updateStep2Dom(); } },
              { atSec: 7.18, fn: () => { local.ex3ShowCompare = true; updateStep2Dom(); } }
            ]
      })], {
        onComplete: () => {
          local.ex3HlBlue = true; local.ex3HlNew = true; local.ex3ShowCompare = true;
          local.explained[2] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 3) {
      local.ex4HlCrates = false; local.ex4HlFirst = false; local.ex4ShowFormula = false;
      render();
      runVoiceSequence([cueObj('ex4_ok_full', {
        subCues: [
          { atSec: 1.20, fn: () => { local.ex4HlCrates = true; updateStep3Dom(); } },
          { atSec: 8.98, fn: () => { local.ex4HlFirst = true; updateStep3Dom(); } },
          { atSec: 11.60, fn: () => { local.ex4ShowFormula = true; updateStep3Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.ex4HlCrates = true; local.ex4HlFirst = true; local.ex4ShowFormula = true;
          local.explained[3] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 4) {
      local.knHlBlue = false; local.knShowWeightQ = false;
      render();
      runVoiceSequence([cueObj('kn_ok_full', {
        subCues: [
          { atSec: 0.30, fn: () => { local.knHlBlue = true; updateStep4Dom(); } },
          { atSec: 5.20, fn: () => { local.knShowWeightQ = true; updateStep4Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.knHlBlue = true; local.knShowWeightQ = true;
          local.explained[4] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 5) {
      local.pr1HlMode = 'all';
      render();
      runVoiceSequence([cueObj('pr1_ok_full', {
        subCues: [
          { atSec: 3.94, fn: () => { local.pr1HlMode = 'hat'; updateStep5Dom(); } },
          { atSec: 11.54, fn: () => { local.pr1HlMode = 'pack'; updateStep5Dom(); } },
          { atSec: 16.02, fn: () => { local.pr1HlMode = 'all'; updateStep5Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.pr1HlMode = 'all'; local.explained[5] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 6) {
      local.pr2Mode = 'scan';
      render();
      runVoiceSequence([cueObj('pr2_ok_full', {
        subCues: [
          { atSec: 4.66, fn: () => { local.pr2Mode = 'bottles'; updateStep6Dom(); } },
          { atSec: 12.08, fn: () => { local.pr2Mode = 'all'; updateStep6Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.pr2Mode = 'all'; local.explained[6] = true; session.persist();
        }
      });
      return;
    }

    if (stepIdx === 7) {
      local.pr3Grouped = false; local.pr3Show4thBox = false;
      local.pr3PrintLayer = 0; local.pr3NozzleX = 110;
      local.pr3NewPartsDone = false; local.pr3ShowFormula = false;
      render();
      runVoiceSequence([cueObj('pr3_ok_full', {
        subCues: [
          { atSec: 4.30, fn: () => { local.pr3Grouped = true; updateStep7Dom(); } },
          { atSec: 9.38, fn: () => { local.pr3Show4thBox = true; updateStep7Dom(); } },
          { atSec: 11.50, fn: () => { local.pr3PrintLayer = 1; local.pr3NozzleX = 94; updateStep7Dom(); } },
          { atSec: 12.20, fn: () => { local.pr3PrintLayer = 2; local.pr3NozzleX = 124; updateStep7Dom(); } },
          { atSec: 12.90, fn: () => { local.pr3PrintLayer = 3; local.pr3NozzleX = 98; updateStep7Dom(); } },
          { atSec: 13.60, fn: () => { local.pr3PrintLayer = 4; local.pr3NozzleX = 116; updateStep7Dom(); } },
          { atSec: 14.88, fn: () => { local.pr3PrintLayer = 0; local.pr3NozzleX = 110; local.pr3NewPartsDone = true; local.pr3ShowFormula = true; updateStep7Dom(); } }
        ]
      })], {
        onComplete: () => {
          local.pr3Grouped = true; local.pr3Show4thBox = true;
          local.pr3PrintLayer = 0; local.pr3NozzleX = 110;
          local.pr3NewPartsDone = true; local.pr3ShowFormula = true;
          local.explained[7] = true; session.persist();
        }
      });
    }
  }

  function handleCheck() {
    if (!isStepReadyToCheck()) return;
    keypad.close();
    local.activeBlankKey = null;

    let ok = false;
    let wrongCue = '';

    if (local.step === 0) {
      ok = local.ex1Pick === '3/10';
      wrongCue = 'ex1_wrong';
    } else if (local.step === 1) {
      ok = Number(local.ex2Num) === 3 && Number(local.ex2Den) === 8;
      wrongCue = 'ex2_wrong';
    } else if (local.step === 2) {
      const n = Number(local.ex3Num);
      const d = Number(local.ex3Den);
      if (n === 3 && d === 9) { ok = true; local.ex3EquivAns = false; }
      else if (n === 1 && d === 3) { ok = true; local.ex3EquivAns = true; }
      wrongCue = 'ex3_wrong';
    } else if (local.step === 3) {
      ok = Number(local.ex4Ans) === 3;
      wrongCue = 'ex4_wrong';
    } else if (local.step === 4) {
      ok = local.knPick === 'no';
      wrongCue = 'kn_wrong';
    } else if (local.step === 5) {
      ok = Number(local.pr1HatNum) === 3 && Number(local.pr1HatDen) === 8
        && Number(local.pr1PackNum) === 5 && Number(local.pr1PackDen) === 8;
      wrongCue = 'pr1_wrong';
    } else if (local.step === 6) {
      ok = Number(local.pr2BotNum) === 4 && Number(local.pr2BotDen) === 7
        && Number(local.pr2AllNum) === 4 && Number(local.pr2AllDen) === 9;
      wrongCue = 'pr2_wrong';
    } else if (local.step === 7) {
      ok = Number(local.pr3Ans) === 8;
      wrongCue = 'pr3_wrong';
    }

    if (ok) {
      audio.correct();
      if (local.scoredSteps[local.step] === undefined) {
        local.scoredSteps[local.step] = true;
        local.correctCount += 1;
      }
      session.markStepResult(local.step, true);
      local.feedback = { ok: true };
      session.persist();
      playVerifyAnimation(local.step);
    } else {
      audio.gentleWrong();
      if (local.scoredSteps[local.step] === undefined) {
        local.scoredSteps[local.step] = false;
      }
      session.markStepResult(local.step, false);
      local.feedback = { ok: false, msg: CUE_TEXT[wrongCue] };
      session.persist();
      render();
      runVoiceSequence([cueObj(wrongCue)], { preDelayMs: 60 });
    }
  }

  function advanceNext() {
    cleanupActive();
    keypad.close();
    local.activeBlankKey = null;
    local.feedback = null;
    local.hintOpen = false;
    if (local.step + 1 >= TOTAL_STEPS) {
      enterOutro();
      return;
    }
    local.step += 1;
    session.persist();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function renderVoiceHeader(showOkBadge = false) {
    // On self-explanatory steps without entry narration, hide the voice bar & replay button until explanation actually runs!
    const hasActiveOrDoneVoice = showOkBadge || Boolean(local.feedback) || local.narrationActive || Boolean(local.explained[local.step]);
    if (SILENT_ENTER_STEPS.has(local.step) && !hasActiveOrDoneVoice) {
      return '';
    }
    const isPlaying = local.narrationMode === 'playing';
    const isBlocked = local.narrationMode === 'blocked';
    // Allow skipping post-answer verification & wrong-answer guidance (never skips entry butterfly fly-in)
    const canSkip = local.narrationActive && (Boolean(local.feedback) || local.step === 0);
    return `
      <div class="f1-stage-mini-bar f2-guide-bar">
        ${showOkBadge ? `<span class="f1-ok-chip">✓ 回答正确</span>` : `<span class="f1-stage-hint-chip">${ARTEMIS.name}引导</span>`}
        <div class="u1v-voice-inline">
          <button type="button" class="mj-demeter-bubble-btn f1-voice-pill ${isPlaying ? 'is-playing' : ''} ${isBlocked ? 'is-needs-tap' : ''}" id="btn-f3-voice">
            <span id="f3-voice-ico">${isPlaying ? '<span class="intro-eq-bars"><i></i><i></i><i></i></span>' : (isBlocked ? '▶' : '↺')}</span>
            <span id="f3-voice-lbl">${isPlaying ? '正在解说' : (isBlocked ? '点击播讲解' : '重听')}</span>
          </button>
          ${canSkip ? `<button type="button" class="u1v-skip-btn" id="btn-f3-skip">跳过</button>` : ''}
        </div>
      </div>
      <div class="f2-fallback-bar" id="f3-fallback-bar" style="display:none;">
        <div class="f2-fb-notice"></div>
        <div class="f2-fb-text"></div>
      </div>
    `;
  }

  function getPulseBlankKey(step) {
    if (local.feedback?.ok || local.activeBlankKey) return null;
    if (step === 2 && !local.ex3FlownIn) return null;
    const blanks = getStepBlanks(step);
    return blanks.find((k) => !local[k]) || null;
  }

  function renderStepBody(step) {
    const locked = Boolean(local.feedback?.ok);
    const pulseKey = getPulseBlankKey(step);

    if (step === 0) {
      return `
        <h2 class="duo-prompt-stem">一张纸剪成 8 片独立拼片，还能把它们看作一个整体吗？</h2>
        <section class="f1-stage-card f2-stage-pad">
          ${renderVoiceHeader(false)}
          <div class="f3-paper-stage">
            <div class="f3-paper-wrap ${local.ex1Cut ? 'is-cut' : 'is-whole'} ${local.ex1HlBlue ? 'is-hl-blue' : ''} ${local.ex1WholeRing ? 'is-whole-ring' : ''}" id="ex1-paper-wrap">
              <div class="f3-paper-grid">
                ${EX1_SQUARES.map((sq, idx) => `
                  <div class="f3-paper-sq ${sq.blue ? 'is-blue' : 'is-tan'}" data-idx="${idx}"></div>
                `).join('')}
              </div>
            </div>
            <div class="f3-stage-note ${local.ex1WholeRing ? 'is-on' : ''}" id="ex1-bridge-note">
              <div style="font-size:14.5px;font-weight:900;color:#26374E;margin-bottom:3px;">把全部 8 片拼片看作一个整体</div>
              <div>${renderInlineFrac(3, 8)} 按物品的个数来计算</div>
            </div>
          </div>
        </section>
      `;
    }

    if (step === 1) {
      return `
        <h2 class="duo-prompt-stem">蓝色宝石占全部宝石总颗数的几分之几？</h2>
        <section class="f1-stage-card f2-stage-pad">
          ${renderVoiceHeader(locked)}
          <div class="f3-gem-grid ${local.ex2HlBlue ? 'is-hl-blue' : ''} ${local.ex2UnitBadges ? 'is-show-badges' : ''}" id="ex2-gem-grid">
            ${GEMS_SPEC.map((g, idx) => `
              <div class="f3-gem-cell ${g.color === 'blue' ? 'is-blue' : 'is-gold'} ${idx < local.ex2CountLit ? 'is-counted' : ''}">
                ${renderEditorialGemSVG({ color: g.color, scale: g.scale, size: 52 })}
                ${g.color === 'blue' ? `<span class="f3-gem-unit-badge">1颗</span>` : ''}
              </div>
            `).join('')}
          </div>
          ${local.ex2UnitBadges ? `<div class="f3-stage-note is-on">无论大小，每颗都算 1 颗：共 8 颗，蓝色 3 颗</div>` : ''}
        </section>
        <section class="f2-answer-card">
          ${renderStackedBlank({
            numKey: 'ex2Num', denKey: 'ex2Den',
            numVal: local.ex2Num, denVal: local.ex2Den,
            activeKey: local.activeBlankKey, locked, pulseKey,
            label: '蓝色宝石占总颗数的'
          })}
        </section>
      `;
    }

    if (step === 2) {
      const origButterflies = [
        { color: 'blue' }, { color: 'gold' }, { color: 'blue' },
        { color: 'gold' }, { color: 'blue' }, { color: 'gold' }
      ];
      return `
        <h2 class="duo-prompt-stem">现在，蓝色蝴蝶占全部蝴蝶的几分之几？</h2>
        <section class="f1-stage-card f2-stage-pad">
          ${renderVoiceHeader(locked)}
          <div class="f3-bf-stage ${local.ex3FlownIn ? 'is-flown-in' : ''} ${local.ex3HlBlue ? 'is-hl-blue' : ''} ${local.ex3HlNew ? 'is-hl-new' : ''}" id="ex3-bf-stage">
            <div class="f3-bf-init-note ${local.ex3FlownIn ? 'is-faded' : ''}" id="ex3-init-note">原来 6 只：蓝色占 ${renderInlineFrac(3, 6)}</div>
            <div class="f3-bf-grid">
              ${origButterflies.map((b, i) => `
                <div class="f3-bf-cell is-orig ${b.color === 'blue' ? 'is-blue' : 'is-gold'}" data-idx="${i}">
                  ${renderEditorialButterflySVG({ color: b.color, size: 50 })}
                </div>
              `).join('')}
              ${[0, 1, 2].map((j) => `
                <div class="f3-bf-cell is-new is-gold" style="--fly-delay:${j * 160}ms;">
                  ${renderEditorialButterflySVG({ color: 'gold', size: 50 })}
                </div>
              `).join('')}
            </div>
            <div class="f3-cmp-bar ${local.ex3ShowCompare ? 'is-on' : ''}" id="ex3-cmp-bar">
              <span>${renderInlineFrac(3, 6)}</span>
              <span class="f3-cmp-arrow">→</span>
              <span class="f3-cmp-now">${renderInlineFrac(3, 9)}</span>
              <span class="f3-cmp-cap">总数 6 → 9，分母变了</span>
            </div>
          </div>
        </section>
        <section class="f2-answer-card">
          ${renderStackedBlank({
            numKey: 'ex3Num', denKey: 'ex3Den',
            numVal: local.ex3Num, denVal: local.ex3Den,
            activeKey: local.activeBlankKey, locked, pulseKey,
            label: '现在蓝色蝴蝶占'
          })}
        </section>
      `;
    }

    if (step === 3) {
      return `
        <h2 class="duo-prompt-stem">12瓶水平均装进4个箱子。带走全部水瓶的 ${renderInlineFrac(1, 4)}，要带走几瓶？</h2>
        <section class="f1-stage-card f2-stage-pad">
          ${renderVoiceHeader(locked)}
          <div class="f3-crates-wrap ${local.ex4HlCrates ? 'is-hl-crates' : ''} ${local.ex4HlFirst ? 'is-hl-first' : ''}" id="ex4-crates-wrap">
            ${[0, 1, 2, 3].map((ci) => `
              <div class="f3-crate ${ci === 0 ? 'is-first' : ''}">
                <div class="f3-crate-bottles">
                  ${[0, 1, 2].map(() => renderEditorialBottleSVG({ variant: 'blue', size: 28 })).join('')}
                </div>
                <div class="f3-crate-lbl">${ci === 0 && local.ex4HlFirst ? '1/4 = 3瓶' : `第${ci + 1}箱`}</div>
              </div>
            `).join('')}
          </div>
          <div class="f3-cmp-bar ${local.ex4ShowFormula ? 'is-on' : ''}" id="ex4-formula">
            <span>12 ÷ 4 = 3（瓶）</span>
            <span class="f3-cmp-cap">1 份可以是 3 瓶水</span>
          </div>
        </section>
        <section class="f2-answer-card">
          ${renderSingleIntBlank({
            key: 'ex4Ans', val: local.ex4Ans,
            activeKey: local.activeBlankKey, locked, pulseKey,
            prefix: '要带走', suffix: '瓶'
          })}
        </section>
      `;
    }

    if (step === 4) {
      return `
        <h2 class="duo-prompt-stem">快递站有8个同样大小的包裹，其中3个是蓝色，其余是黄色。蓝色包裹每个重2千克，黄色包裹每个重1千克。蓝色包裹的总重量也占全部包裹总重量的 ${renderInlineFrac(3, 8)} 吗？</h2>
        <section class="f1-stage-card f2-stage-pad">
          ${renderVoiceHeader(locked)}
          <div class="f3-parcel-grid ${local.knHlBlue ? 'is-hl-count' : ''}" id="kn-parcel-grid">
            ${PARCELS_SPEC.map((p) => `
              <div class="f3-parcel-cell is-${p.color}">
                ${renderEditorialWeightParcelSVG({ color: p.color, weightText: p.wt, size: 54 })}
              </div>
            `).join('')}
          </div>
          <div class="f3-wt-proof ${local.knShowWeightQ ? 'is-on' : ''}" id="kn-wt-proof" style="display:${local.knShowWeightQ || locked ? 'flex' : 'none'};">
            <div class="f3-wt-row">
              <span>按件数：3个 / 共8个 = ${renderInlineFrac(3, 8)}</span>
              <span>按重量：6kg / 共11kg = ${renderInlineFrac(6, 11)}</span>
            </div>
            <div class="f3-wt-blocks" aria-label="11个等重1千克色块：蓝色6块、黄色5块">
              ${Array.from({ length: 6 }, () => `<span class="f3-wt-blk is-blue">1</span>`).join('')}
              ${Array.from({ length: 5 }, () => `<span class="f3-wt-blk is-gold">1</span>`).join('')}
            </div>
          </div>
        </section>
        <div class="f3-choice-row is-two" role="radiogroup" aria-label="判断蓝色包裹总重量是否占总重量的八分之三">
          <button type="button" class="f3-choice-btn ${local.knPick === 'yes' ? 'is-selected' : ''}" data-kn-pick="yes" ${locked ? 'disabled' : ''}>
            <span class="f3-choice-txt">是</span>
          </button>
          <button type="button" class="f3-choice-btn ${local.knPick === 'no' ? 'is-selected' : ''} ${locked ? 'is-correct' : ''}" data-kn-pick="no" ${locked ? 'disabled' : ''}>
            <span class="f3-choice-txt">不是</span>
          </button>
        </div>
      `;
    }

    if (step === 5) {
      return `
        <h2 class="duo-prompt-stem">戴帽子的队员占全队人数的几分之几？背背包的队员呢？</h2>
        <section class="f1-stage-card f2-stage-pad f3-exp-stage-card">
          ${renderVoiceHeader(locked)}
          <div class="f3-exp-grid" id="pr1-exp-grid" data-hl="${local.pr1HlMode || ''}">
            ${EXPLORERS_SPEC.map((sp, idx) => {
              const hlHat = local.pr1HlMode === 'hat' && sp.hasHat;
              const hlPack = local.pr1HlMode === 'pack' && sp.hasPack;
              const isDim = (local.pr1HlMode === 'hat' && !sp.hasHat) || (local.pr1HlMode === 'pack' && !sp.hasPack);
              return `
                <div class="f3-exp-cell ${isDim ? 'is-dim' : ''} ${hlHat || hlPack ? 'is-hl' : ''}">
                  ${renderEditorialExplorerSVG({ index: idx, hasHat: sp.hasHat, hasPack: sp.hasPack, hlHat, hlPack, size: 70 })}
                </div>
              `;
            }).join('')}
          </div>
        </section>
        <section class="f2-dual-frac-card f3-dual-row">
          ${renderStackedBlank({
            numKey: 'pr1HatNum', denKey: 'pr1HatDen',
            numVal: local.pr1HatNum, denVal: local.pr1HatDen,
            activeKey: local.activeBlankKey, locked, pulseKey,
            label: '戴帽子', compact: true
          })}
          <div class="f2-dual-frac-sep" aria-hidden="true"></div>
          ${renderStackedBlank({
            numKey: 'pr1PackNum', denKey: 'pr1PackDen',
            numVal: local.pr1PackNum, denVal: local.pr1PackDen,
            activeKey: local.activeBlankKey, locked, pulseKey,
            label: '背背包', compact: true
          })}
        </section>
      `;
    }

    if (step === 6) {
      return `
        <h2 class="duo-prompt-stem">智能回收站收集了一批塑料瓶和易拉罐。蓝色塑料瓶占全部塑料瓶的几分之几？占全部回收物的几分之几？</h2>
        <section class="f1-stage-card f2-stage-pad">
          ${renderVoiceHeader(locked)}
          <div class="f3-rec-grid" id="pr2-rec-grid" data-mode="${local.pr2Mode || ''}">
            ${RECYCLE_SPEC.map((it) => `
              <div class="f3-rec-cell is-${it.type}">
                ${it.type === 'can'
                  ? renderEditorialCanSVG({ size: 39 })
                  : renderEditorialBottleSVG({ variant: it.type, size: 37 })}
              </div>
            `).join('')}
          </div>
        </section>
        <section class="f2-dual-frac-card f3-dual-row is-compact-lbl">
          ${renderStackedBlank({
            numKey: 'pr2BotNum', denKey: 'pr2BotDen',
            numVal: local.pr2BotNum, denVal: local.pr2BotDen,
            activeKey: local.activeBlankKey, locked, pulseKey,
            label: '蓝色塑料瓶占全部塑料瓶',
            labelHtml: '蓝色塑料瓶<br>占全部塑料瓶',
            compact: true
          })}
          <div class="f2-dual-frac-sep" aria-hidden="true"></div>
          ${renderStackedBlank({
            numKey: 'pr2AllNum', denKey: 'pr2AllDen',
            numVal: local.pr2AllNum, denVal: local.pr2AllDen,
            activeKey: local.activeBlankKey, locked, pulseKey,
            label: '蓝色塑料瓶占全部回收物',
            labelHtml: '蓝色塑料瓶<br>占全部回收物',
            compact: true
          })}
        </section>
      `;
    }

    return `
      <h2 class="duo-prompt-stem">创客工坊正在用3D打印机制作机器人零件。已经打印好6个，正好完成全部零件数量的 ${renderInlineFrac(3, 4)}。一共需要打印多少个零件？</h2>
      <section class="f1-stage-card f2-stage-pad">
        ${renderVoiceHeader(locked)}
        <div class="f3-pr3-stage ${local.pr3Grouped ? 'is-grouped' : ''}" id="pr3-stage-wrap">
          <div class="f3-printer-host" id="pr3-printer-host">
            ${renderEditorial3DPrinterSVG({ printingLayer: local.pr3PrintLayer, nozzleX: local.pr3NozzleX })}
          </div>
          <div class="f3-parts-zone">
            ${[0, 1, 2].map(() => `
              <div class="f3-part-group">
                <div class="f3-part-pair">
                  ${renderEditorialRobotPartSVG({ size: 40 })}
                  ${renderEditorialRobotPartSVG({ size: 40 })}
                </div>
                <span class="f3-part-grp-tag">1/4</span>
              </div>
            `).join('')}
            <div class="f3-part-group is-fourth ${local.pr3NewPartsDone ? 'is-done' : ''}" id="pr3-box-4" style="display:${local.pr3Show4thBox ? 'flex' : 'none'};">
              <div class="f3-part-pair">
                ${renderEditorialRobotPartSVG({ size: 40, isNew: true, cls: 'f3-new-part' })}
                ${renderEditorialRobotPartSVG({ size: 40, isNew: true, cls: 'f3-new-part' })}
              </div>
              <span class="f3-part-grp-tag is-new">补齐 1/4</span>
            </div>
          </div>
          <div class="f3-cmp-bar ${local.pr3ShowFormula ? 'is-on' : ''}" id="pr3-formula">
            <span>2 个 × 4 份 = 8 个</span>
            <span class="f3-cmp-cap">还需打印 2 个，共 8 个</span>
          </div>
        </div>
      </section>
      <section class="f2-answer-card">
        ${renderSingleIntBlank({
          key: 'pr3Ans', val: local.pr3Ans,
          activeKey: local.activeBlankKey, locked, pulseKey,
          prefix: '一共需要打印', suffix: '个零件'
        })}
      </section>
    `;
  }

  function renderOutro() {
    cleanupActive();
    document.body.classList.add('olympus-dark-body');
    outroCtrl = mountFraction3Outro(container, {
      god: 'artemis',
      unitLabel: '第六单元 · 第 3 课',
      lessonTitle: '分一分（三）',
      sceneTitle: '一个整体，可以是许多物体',
      finishLabel: '完成本课',
      futures: ['分数运算', '百分数', '比和统计'],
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
        onBack();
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
        badgeKey: 'grid',
        kickerText: '分割神殿 · 阿尔忒弥斯新月勋章',
        studentName: state.studentName,
        subText: '太棒了！你不仅认识了分数，还把“整体”扩大到了多个物体组成的集合！',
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

    document.body.classList.remove('olympus-dark-body');
    const step = Math.max(0, Math.min(TOTAL_STEPS - 1, local.step || 0));
    local.step = step;

    const { mainEl, footerEl } = renderLessonShell(container, {
      unitHeader: '第六单元 · 认识分数',
      lessonSub: '第3课 · 分一分（三）',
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
    const canCheck = isStepReadyToCheck();

    mainEl.innerHTML = `
      ${renderStepBody(step)}
      ${local.feedback && !local.feedback.ok ? `<div class="f2-wrong-banner" role="alert">${local.feedback.msg}</div>` : ''}
      ${!isOk && step !== 0 ? renderCollapsibleHint(local.hintOpen, HINT_MAP[step]) : ''}
    `;

    let ctaClass = 'is-disabled';
    let ctaText = '检查';
    let ctaDisabled = true;

    if (isOk || (step === 0 && local.narrationActive)) {
      if (local.narrationActive && local.narrationMode === 'blocked') {
        ctaClass = 'is-ready';
        ctaText = '▶ 点击播放讲解';
        ctaDisabled = false;
      } else if (local.narrationActive) {
        ctaClass = 'is-disabled';
        ctaText = '正在讲解，请观察动画…';
        ctaDisabled = true;
      } else {
        ctaClass = 'is-ok';
        ctaText = step === TOTAL_STEPS - 1 ? '进入本课小结 →' : '继续';
        ctaDisabled = false;
      }
    } else if (canCheck) {
      ctaClass = 'is-ready';
      ctaText = '检查';
      ctaDisabled = false;
    }

    footerEl.innerHTML = `
      <div class="duo-footer-inner">
        <button type="button" class="duo-cta-btn ${ctaClass}" id="btn-f3-cta" ${ctaDisabled ? 'disabled' : ''}>${ctaText}</button>
      </div>
    `;

    // Bind events
    container.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintOpen = true;
      render();
    });

    container.querySelector('#btn-f3-voice')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      if (step === 0) startStepEnter(0, true);
      else if (local.feedback?.ok) playVerifyAnimation(step);
      else startStepEnter(step, true);
    });

    container.querySelector('#btn-f3-skip')?.addEventListener('click', () => {
      audio.tap();
      skipF3Voice();
    });

    container.querySelector('#btn-f3-cta')?.addEventListener('click', () => {
      audio.tap();
      if (local.narrationActive && local.narrationMode === 'blocked') {
        narrationSync.retryBlockedPlay();
        return;
      }
      if (local.feedback?.ok) advanceNext();
      else handleCheck();
    });

    container.querySelectorAll('[data-blank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        openKeypadForBlank(btn.dataset.blank);
      });
    });

    const paperWrap = container.querySelector('#ex1-paper-wrap');
    if (paperWrap && !local.ex1Cut) {
      const doCut = () => {
        if (local.ex1Cut) return;
        audio.tap();
        local.ex1Cut = true;
        session.persist();
        render();
        runVoiceSequence([cueObj('ex1_cut')], { preDelayMs: 60 });
      };
      paperWrap.addEventListener('click', doCut);
      paperWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doCut(); }
      });
    }

    container.querySelectorAll('[data-ex1-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok) return;
        audio.tap();
        local.ex1Pick = btn.dataset.ex1Pick;
        local.feedback = null;
        session.persist();
        render();
      });
    });

    container.querySelectorAll('[data-kn-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (local.feedback?.ok) return;
        audio.tap();
        local.knPick = btn.dataset.knPick;
        local.feedback = null;
        session.persist();
        render();
      });
    });

    refreshVoiceHeaderOnly();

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
