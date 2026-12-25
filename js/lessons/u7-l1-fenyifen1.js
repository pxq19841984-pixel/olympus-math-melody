// 第六单元 第1课：分一分（一）（分割神殿 · 阿尔忒弥斯守护，t07-l1）
// Strictly implements 《奥林匹斯数学冒险_第六单元第1课_分一分（一）_最终制作稿V1.0.md》
// Structure: 4 学例题 + 1 理知识组(3子题依次呈现) + 3 做练习 = 8 顶层任务 -> 课后阿尔忒弥斯独白与动态知识脉络 -> Victory

import { audio } from '../audio.js?v=215';
import { createLessonSession } from '../lesson-session.js?v=215';
import { clearLessonDraft, clearActiveLessonId } from '../storage.js?v=215';
import { keypad } from '../keypad.js?v=215';
import {
  renderLessonShell,
  renderCollapsibleHint,
  renderVictoryScreen,
  openNotesDialog,
  stopAnimState
} from '../lesson-kit.js?v=215';
import { renderCanvasTip } from '../u4-ui.js?v=215';
import { GOD_VOICE_PROFILES } from '../lesson-intro.js?v=215';
import { narrationSync } from '../narration-sync.js?v=215';
import { mountLessonOutro } from '../lesson-outro.js?v=215';
import { T07_L1_AUDIO } from '../t07-l1-audio-manifest.js?v=215';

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
  kn1_1: '甲和乙都分成了4份。',
  kn1_2: '但是甲的每一份大小不同。',
  kn1_3: '乙的每一份都一样大。',
  kn1_4: '只有平均分成4份，每一份才都是原来整体的四分之一。',

  kn2: '平均分成4份，取3份，就是四分之三。',
  kn2_1: '整个图形被平均分成了5份。',
  kn2_2: '每一份都是整个图形的五分之一。',
  kn2_3: '蓝色部分有三个五分之一。',
  kn2_4: '三个五分之一，就是五分之三。',
  kn2_5: '即使这3份没有挨在一起，蓝色部分仍然占整个图形的五分之三。',

  kn3: '这个分数，先读下面的八，再读“分之”，最后读上面的五，读作八分之五。',
  kn2_full: '这两块蓝色彩纸，都是各自整张彩纸的四分之一。可是，两张彩纸本身大小不同，取出的四分之一也就不一样大。你发现了吗？即使分数相同，整体大小不同，所表示的实际数量也可能不同。',
  kn2_wrong: '先看看这两张整张彩纸一样大吗？把左边的蓝色纸片移到右边比一比，再重新判断吧。',
  pr2_rev_full: '整个发光圆环被平均分成了8份，其中3份没有点亮，是八分之三；剩下5份已经点亮，是八分之五。它们合起来，正好是一个完整的圆环。',

  pr1_a: '甲和丙都平均分成3份，涂其中1份，都是三分之一。',
  pr1_b: '乙虽然有3块，却不是平均分。我们把它进一步分成一样大的小三角形看看。',
  pr1_c: '从上到下分别是1个、3个、5个一样大的小三角形，所以这三块的面积不相等。',
  pr1_v1: '甲平均分成了3份，蓝色部分占其中1份，所以是三分之一。',
  pr1_v2a: '乙虽然也分成了3个部分，但它们一样大吗？',
  pr1_v2b: '我们把它进一步分成一样大的小三角形，看看蓝色部分到底占多少。',
  pr1_v2c: '现在可以看到，整个图形被平均分成了9份。',
  pr1_v2d: '蓝色部分只占其中1份，所以它是九分之一，而不是三分之一。',
  pr1_v3: '丙虽然是圆形，但它也被平均分成了3份，蓝色部分占其中1份，所以也是三分之一。',
  pr1_v4: '图形的形状可以不同，大小也可以不同。关键在于它是否被平均分，以及涂色部分占了其中几份。',

  pr2_a: '这里把整个发光圆环平均分成8份。',
  pr2_b: '你点亮了其中5份，这就是八分之五。',
  pr2_v1: '整个发光圆环被平均分成了8份，你点亮了其中5份，也就是八分之五。无论点亮的是哪5份，所占的比例都一样。',

  ex1_left_full: '把一整块巧克力平均分成2份，每人得到其中1份。平均分成2份，分母写2；得到其中1份，分子写1。这就是二分之一。',
  ex3_verify_all: '整个玻璃区域被平均分成了4份，所以分母是4。已经装好了其中3份，所以分子是3。三个四分之一，就是四分之三。这个分数读作四分之三。还剩最后一片玻璃，让我们帮工匠把它装好吧！现在有四个四分之一，正好是一个完整的整体。神殿的窗户终于装好啦！',
  ex4_ok_full: '机器人的整条路线被平均分成了4段。它已经走过了其中3段，也就是全程的四分之三。还记得刚才装好3片玻璃时的样子吗？一个表示走过的路程，一个表示装好的玻璃面积。虽然是不同的事情，但都是平均分成4份，取其中3份。原来，同一个分数，可以表示不同生活场景中的数量关系。',
  kn0_full: '甲和乙都分成了4份，但是甲的每一份大小不同，乙的每一份都一样大。只有平均分成4份，每一份才都是原来整体的四分之一。',
  kn0_shape_full: '这4块彩纸的形状并不完全相同。我们用同样大小的小方格来比较它们的面积。你看，每一块都占4个小方格。原来，平均分不要求形状相同，只要求每一份的大小相等。',
  kn0_shape_wrong: '虽然这4块的形状不同，但我们可以用同样大小的小方格来比一比，数数每一块各占几个小方格吧。',
  kn1_full: '整个图形被平均分成了5份，每一份都是整个图形的五分之一。蓝色部分有三个五分之一，三个五分之一，就是五分之三。即使这3份没有挨在一起，蓝色部分仍然占整个图形的五分之三。',
  kn1_wrong_full: '整个图形被平均分成了5份，蓝色部分有三个五分之一。',
  pr1_full: '甲平均分成了3份，蓝色部分占其中1份，所以是三分之一。乙虽然也分成了3个部分，但每个部分的大小不同。我们进一步把它分成一样大的小三角形。现在一共有9个一样大的小三角形。蓝色部分占其中1份，所以是九分之一。丙虽然是圆形，但它也被平均分成了3份，蓝色部分占其中1份，所以也是三分之一。图形的形状可以不同，大小也可以不同。关键在于它是否被平均分，以及涂色部分占了其中几份。',
  pr3_full: '这个长方形虽然分成了4块，但每块大小不同。我们以蓝色小正方形的大小为标准，把整个长方形进一步平均分成8份。蓝色部分占其中1份，所以是八分之一。',
  outro_full: 'Melody，你还记得我们以前是怎样数数的吗？一个一、两个一、三个一，三个一就是3。今天，我们认识了一种更小的计数单位，四分之一。一个四分之一，两个四分之一，三个四分之一，就是四分之三。你发现了吗？我们数数的方法没有变，只是换了一种计数单位。以前学过的除法，让我们学会了平均分。以前学习长度和面积，让我们懂得使用统一的单位进行测量。将来学习小数、分数运算和比例时，我们还会用到今天的发现。你又为自己的数学知识世界增添了一块重要的基石！',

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
    knWrongGuidingAnim: false,
    kn0HlPartAnim: -1, // 0..3 single piece highlight, 10=squares(0,1), 11=strips(2,3)
    kn0GridStageAnim: 0, // 0=hidden, 1=vertical drawn, 2=full 4x4 grid drawn
    kn0ShowQuartersAnim: false,
    kn0ShowConclAnim: false,
    kn1HlPartAnim: -1, // 0..4 sequential highlight
    kn1ShowUnitsAnim: false,
    kn1CountAnim: 0, // 0, 1, 2, 3
    kn1ShowEqAnim: false,
    kn1GlowBlueAnim: false,
    kn2HlWholeAnim: '', // '' | 'both' | 'a' | 'b'
    kn2CopyShowAnim: false,
    kn2CopyMovedAnim: false,
    kn2ShowConclAnim: false,

    // PR1: 小小分数鉴定师
    pr1Picks: [], // subset of ['甲','乙','丙']
    pr1VerifyAnimStage: 0,
    pr1ActiveCardAnim: '', // '' | '甲' | '乙' | '丙'
    pr1AStripAnim: -1, // -1 | 0 | 1 | 2 | 10(blue only)
    pr1ADone: false,
    pr1BBandAnim: -1, // -1 | 0 | 1 | 2
    pr1BGridStage: 0, // 0=none, 1=middle-row drawn, 2=all 9-triangle lines drawn
    pr1BShowGrid: false,
    pr1BSubTriAnim: -1, // -1 | 0..8
    pr1BTopHlAnim: false,
    pr1BDone: false,
    pr1CRotShowAnim: false,
    pr1CRotDegAnim: 0, // 0 | 120 | 240
    pr1CHlOrigAnim: false,
    pr1CDone: false,

    // PR2: 舞台灯光设计师（逆向思考升级版：初始亮2个、灭6个，调成熄灭3/8、点亮5/8）
    pr2Selected: [0, 1], // sorted unique indices 0..7
    pr2Touched: false,
    pr2VerifyAnimStage: 0, // 0=none, 1=8 parts, 2=3 unlit (3/8), 3=5 lit (5/8), 4=complete whole ring

    // PR3: 藏起来的分数
    pr3Num: '',
    pr3Den: '',
    pr3VerifyAnimStage: 0, // 0=none, 1=orig4, 2=blueUnit, 3=subdiv8, 4=done
    pr3LineStage: 0, // 0=none, 1=leftV, 2=leftV+leftH, 3=all 3 lines
    pr3HlCellAnim: -1, // -1 | 0..7
    pr3BlueGlowAnim: false,
    pr3ShowAnsAnim: false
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

  // Staggered background preload (strict concurrency=2) so active step's MP3 is NEVER clogged by 20 future files!
  if (state.soundEnabled) {
    narrationSync.preloadBackground([
      'ex1_st1', 'ex1_left_full', 'ex1_st4', 'ex1_st5', 'ex1_st6', 'ex1_st7',
      'ex2_wrong_a', 'ex2_right_b',
      'ex3_enter', 'ex3_p1', 'ex3_p2', 'ex3_p3', 'ex3_err_den', 'ex3_err_num', 'ex3_verify_all',
      'ex4_enter', 'ex4_paused', 'ex4_err_den', 'ex4_err_num', 'ex4_ok_full',
      'kn0_shape_full', 'kn0_shape_wrong', 'kn1_full', 'kn1_wrong_full', 'kn2_full', 'kn2_wrong',
      'pr1_full', 'pr2_rev_full', 'pr3_full', 'outro_full'
    ].map((k) => T07_L1_AUDIO[k]?.url));
  }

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
      const blockedWait = mustWait && local.narrationMode === 'blocked';
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${blockedWait ? 'is-ready' : (mustWait ? 'is-disabled' : 'is-ok')}" id="btn-duo-next" type="button" ${mustWait && !blockedWait ? 'disabled' : ''}>
            ${blockedWait ? '▶ 点击播放讲解' : (mustWait ? '正在讲解，请观察动画…' : '继续')}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && blockedWait) {
        btn.addEventListener('click', () => {
          audio.tap();
          narrationSync.retryBlockedPlay();
        });
      } else if (btn && !mustWait) {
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
      // Give 260ms breathing room after audio.correct() chime on first check so iOS CoreAudio never ducks/clips the first 2 characters!
      preDelayMs: isReplay ? 0 : 260,
      onStateChange: ({ mode, cue, notice }) => {
        const prevMode = local.narrationMode;
        local.narrationMode = mode;
        local.narrationNotice = notice || '';
        if (cue) local.narrationSubtitle = cue.text;
        syncNarrationDOM();
        if (prevMode !== mode && (mode === 'blocked' || mode === 'fallback' || mode === 'silent')) {
          render();
        }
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
        T07_L1_AUDIO.ex1_left_full?.url,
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

    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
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
          cueObj('ex1_left_full', {
            postHoldMs: 180,
            onEnter: () => { local._ex1CutL = 0; local._ex1LeftHl = 'none'; render(); },
            subCues: [
              { atSec: 0.65, fn: () => { local._ex1CutL = 1; render(); } },
              { atSec: 1.42, fn: () => { local._ex1CutL = 1; local._ex1LeftHl = 'all'; render(); } },
              { atSec: 2.92, fn: () => { local._ex1CutL = 1; local._ex1LeftHl = 'one'; local._ex1ShowHalfLbl = true; render(); } },
              { atSec: 4.80, fn: () => { local._ex1HalfPart = 1; render(); } },
              { atSec: 6.28, fn: () => { local._ex1HalfPart = 2; render(); } },
              { atSec: 8.62, fn: () => { local._ex1HalfPart = 3; render(); } },
              { atSec: 10.50, fn: () => { local._ex1HalfPart = 4; render(); } }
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
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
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

      const cardA = container.querySelector('#ex2-card-a');
      const cardB = container.querySelector('#ex2-card-b');
      if (cardA) {
        cardA.classList.toggle('is-wrong-anim', Boolean(local.ex2WrongAnim));
        cardA.classList.toggle('is-locked', Boolean(local.ex2WrongAnim || local.feedback?.ok || local.narrationActive));
      }
      if (cardB) {
        cardB.classList.toggle('is-correct-anim', Boolean(local.feedback?.ok));
        cardB.classList.toggle('is-locked', Boolean(local.ex2WrongAnim || local.feedback?.ok || local.narrationActive));
      }

      const ap1 = container.querySelector('#ex2-a-p1');
      const ap2 = container.querySelector('#ex2-a-p2');
      const ap0r = container.querySelector('#ex2-a-p0 rect');
      const ap1r = container.querySelector('#ex2-a-p1 rect');
      const ap2r = container.querySelector('#ex2-a-p2 rect');
      const aEdges = container.querySelector('#ex2-a-edges');
      if (ap1) ap1.style.transform = `translateX(${aS >= 1 ? -21 : 0}px)`;
      if (ap2) ap2.style.transform = `translateX(${aS >= 2 ? -63 : 0}px)`;
      if (ap0r) ap0r.setAttribute('fill', aS >= 1 ? 'rgba(96,165,250,0.72)' : '#D9E9FA');
      if (ap1r) ap1r.setAttribute('fill', aS >= 1 ? 'rgba(147,197,253,0.68)' : '#D9E9FA');
      if (ap2r) ap2r.setAttribute('fill', aS >= 2 ? 'rgba(186,214,247,0.68)' : '#D9E9FA');
      if (aEdges) aEdges.style.opacity = aS >= 2 ? '1' : '0';

      const slotA = container.querySelector('#ex2-slot-a');
      if (slotA) {
        slotA.innerHTML = aS >= 2
          ? `<span class="f1-ex2-badge is-bad f1-fade-in">三份不一样大</span>`
          : `<div class="f1-ex2-radio-row"><span class="f1-ex2-radio" aria-hidden="true"></span></div>`;
      }

      const bp1 = container.querySelector('#ex2-b-p1');
      const bp2 = container.querySelector('#ex2-b-p2');
      const bp0r = container.querySelector('#ex2-b-p0-rect');
      const bRing = container.querySelector('#ex2-b-match-ring');
      if (bp1) bp1.style.transform = `translateX(${bS === 1 || bS === 2 ? -42 : 0}px)`;
      if (bp2) bp2.style.transform = `translateX(${bS === 2 ? -84 : 0}px)`;
      if (bp0r) {
        bp0r.setAttribute('fill', bS === 4 ? '#60A5FA' : (bS === 2 ? 'rgba(59,130,246,0.42)' : '#D9E9FA'));
        bp0r.setAttribute('stroke', bS === 4 ? '#1D4ED8' : (bS === 2 ? '#16A34A' : '#2C4F7C'));
        bp0r.setAttribute('stroke-width', bS === 4 || bS === 2 ? '2.4' : '1.6');
      }
      if (bRing) bRing.style.opacity = bS === 2 ? '1' : '0';

      const slotB = container.querySelector('#ex2-slot-b');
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

      const topBar = container.querySelector('#ex2-top-bar');
      if (topBar) topBar.style.display = 'flex';
    };

    // Clicking anywhere on card (paper OR radio) selects 甲 or 乙
    container.querySelectorAll('[data-pick]').forEach((card) => {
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
      const topBar = container.querySelector('#ex2-top-bar');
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
      const topBar = container.querySelector('#ex2-top-bar');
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

    // Preload Step 2 active consolidated MP3s into RAM for 0ms start!
    if (state.soundEnabled) {
      narrationSync.preload([
        'ex3_enter', 'ex3_p1', 'ex3_p2', 'ex3_p3', 'ex3_verify_all'
      ].map((k) => T07_L1_AUDIO[k]?.url));
      narrationSync.preloadBackground([
        'ex3_err_den', 'ex3_err_num'
      ].map((k) => T07_L1_AUDIO[k]?.url));
    }

    const canTapPane = !locked && !local.ex3TeachingAnim && cnt < 3;
    const activePaneIdx = canTapPane ? cnt : -1;
    const showInputArea = !locked && cnt === 3 && local.ex3ReadyForInput && !local.ex3TeachingAnim;
    const showExprBar = cnt >= 1;

    // Tooltip horizontal anchor aligned strictly over pane 0, 1, or 2 (viewBox 22..298, pane centers at 88, 136, 184)
    const tipXPcts = ['24%', '41.5%', '58.5%'];
    const showTip = activePaneIdx >= 0 && activePaneIdx <= 2 && !busy;

    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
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
      <h1 class="duo-prompt-stem">神殿窗户有4个一样大的玻璃格，装好3片时，完成了全部任务的几分之几？</h1>

      <div class="f1-stage-card f1-ex3-stage">
        <div class="f1-stage-mini-bar">
          ${locked
            ? `<span class="f1-ok-chip">✓ 回答正确</span>`
            : `<span class="f1-stage-hint-chip">阿尔忒弥斯引导</span>`}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制">
            ${voicePillInner}
          </button>
        </div>

        <div class="f1-ex3-window-wrap ${showTip ? '' : 'is-no-tip'}">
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
              ${showInputArea ? `
                <span class="f1-ex3-eq">=</span>
                <div class="f1-ex1-inline-frac f1-fade-in">
                  <button class="f1-ex1-inline-box num-font ${numBoxCls}" data-kb="ex3Num" type="button" aria-label="分子">${numVal || ''}</button>
                  <div class="f1-ex1-inline-bar" aria-hidden="true"></div>
                  <button class="f1-ex1-inline-box num-font ${denBoxCls}" data-kb="ex3Den" type="button" aria-label="分母">${denVal || ''}</button>
                </div>
              ` : ''}
              ${locked && vStage >= 1 && vStage < 3 ? `
                <span class="f1-ex3-eq">=</span>
                ${renderFracDisplay(3, 4, {
                  size: 'lg',
                  hlDen: vStage === 1,
                  hlNum: vStage === 2
                })}
              ` : ''}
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

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    // Helper: update pane highlights in-place (zero SVG remount, silky smooth!)
    const setPaneHl = (panes) => {
      local.ex3HlPanesAnim = panes;
      const set = new Set(panes);
      container.querySelectorAll('[data-hl-pane]').forEach((el) => {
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
      if (idx >= 1 && container.querySelector('#ex3-count-digit')) {
        const host = container.querySelector('#ex3-window-host');
        const tip = container.querySelector('#ex3-pane-tip');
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
        const digitEl = container.querySelector('#ex3-count-digit');
        if (digitEl) {
          digitEl.textContent = String(local.ex3Installed);
          digitEl.classList.remove('is-pop');
          void digitEl.offsetWidth;
          digitEl.classList.add('is-pop');
        }
      } else {
        // Pane 0: keep expression hidden until "四分之一" is spoken, so re-render window now with pane 0 installed
        const host = container.querySelector('#ex3-window-host');
        const tip = container.querySelector('#ex3-pane-tip');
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
                if (!container.querySelector('#ex3-expr-bar')) {
                  const stage = container.querySelector('.f1-ex3-stage');
                  const winWrap = container.querySelector('.f1-ex3-window-wrap');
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

    // Post-correct full automatic verification (ONE single continuous MP3 ex3_verify_all.mp3 — NEVER stops after 读作四分之三!)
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
          cueObj('ex3_verify_all', {
            postHoldMs: 240,
            onEnter: () => { local.ex3VerifyAnimStage = 1; local.ex3HlPanesAnim = []; render(); },
            subCues: [
              // Den 4: 0.09..4.32s
              { atSec: 0.65, fn: () => setPaneHl([0]) },
              { atSec: 1.05, fn: () => setPaneHl([1]) },
              { atSec: 1.48, fn: () => setPaneHl([2]) },
              { atSec: 1.92, fn: () => setPaneHl([3]) },
              { atSec: 2.35, fn: () => setPaneHl([0, 1, 2, 3]) },
              // Num 3: 4.84..7.62s
              { atSec: 4.82, fn: () => { local.ex3VerifyAnimStage = 2; local.ex3HlPanesAnim = []; render(); } },
              { atSec: 5.12, fn: () => setPaneHl([0]) },
              { atSec: 5.52, fn: () => setPaneHl([1]) },
              { atSec: 5.92, fn: () => setPaneHl([2]) },
              { atSec: 6.38, fn: () => setPaneHl([0, 1, 2]) },
              // 3个 1/4 = 3/4 读作四分之三: 8.12..13.56s + built-in 1.15s hold!
              { atSec: 8.10, fn: () => { local.ex3VerifyAnimStage = 3; local.ex3HlPanesAnim = [0, 1, 2]; render(); } },
              { atSec: 11.20, fn: () => setPaneHl([]) },
              // Bonus 4th pane starts seamlessly inside the SAME MP3 at 14.16s!
              { atSec: 14.16, fn: () => { local.ex3VerifyAnimStage = 4; local.ex3HlPanesAnim = []; render(); } },
              {
                atSec: 16.25,
                fn: () => {
                  local.ex3BonusInstalled = true;
                  local.ex3JustInstalledAnim = 3;
                  local.ex3WindowGleamAnim = true;
                  render();
                }
              },
              // "现在有四个四分之一，正好是一个完整的整体。神殿的窗户终于装好啦！" (18.13..24.58s)
              {
                atSec: 18.10,
                fn: () => {
                  local.ex3BonusInstalled = true;
                  local.ex3JustInstalledAnim = -1;
                  local.ex3WindowGleamAnim = false;
                  local.ex3HlPanesAnim = [];
                  render();
                }
              },
              { atSec: 18.70, fn: () => setPaneHl([0]) },
              { atSec: 19.25, fn: () => setPaneHl([1]) },
              { atSec: 19.80, fn: () => setPaneHl([2]) },
              { atSec: 20.35, fn: () => setPaneHl([3]) },
              { atSec: 21.05, fn: () => setPaneHl([0, 1, 2, 3]) },
              { atSec: 22.40, fn: () => setPaneHl([]) }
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
        'ex4_enter', 'ex4_paused', 'ex4_ok_full'
      ].map((k) => T07_L1_AUDIO[k]?.url));
      narrationSync.preloadBackground([
        'ex4_err_den', 'ex4_err_num'
      ].map((k) => T07_L1_AUDIO[k]?.url));
    }

    const canTapRobot = !locked && !walked && !walking;
    const showInputArea = !locked && walked && !walking;
    const showRouteFrac = locked && vStage >= 2;
    const showCompareWin = locked && vStage >= 3;
    const showRelationPill = locked && vStage >= 5;

    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);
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
      <h1 class="duo-prompt-stem">机器人巡检路线平均分成4段，它走过了全程的几分之几？</h1>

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
      container.querySelectorAll('[data-hl-seg]').forEach((el) => {
        const i = Number(el.getAttribute('data-hl-seg'));
        el.style.opacity = set.has(i) ? '0.44' : '0';
      });
    };
    const setWinHl = (panes) => {
      local.ex4HlWinPanesAnim = panes;
      const set = new Set(panes);
      container.querySelectorAll('[data-hl-pane]').forEach((el) => {
        const i = Number(el.getAttribute('data-hl-pane'));
        el.style.opacity = set.has(i) ? '1' : '0';
        if (i >= 3) el.setAttribute('fill', set.has(i) ? 'rgba(251,191,36,0.16)' : 'none');
      });
    };
    const setGroupHl = (which) => {
      local.ex4GroupHlAnim = which;
      container.querySelector('#ex4-route-box')?.classList.toggle('is-group-hl', which === 'route');
      container.querySelector('#ex4-win-box')?.classList.toggle('is-group-hl', which === 'window');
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

    // Single continuous synchronized post-correct verification & transfer comparison (ex4_ok_full.mp3)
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
          cueObj('ex4_ok_full', {
            postHoldMs: 240,
            onEnter: () => { local.ex4VerifyAnimStage = 1; setSegHl([]); },
            subCues: [
              // 1. 4 segments (0.10..3.07s)
              { atSec: 0.65, fn: () => setSegHl([0]) },
              { atSec: 1.15, fn: () => setSegHl([1]) },
              { atSec: 1.65, fn: () => setSegHl([2]) },
              { atSec: 2.15, fn: () => setSegHl([3]) },
              { atSec: 2.60, fn: () => setSegHl([0, 1, 2, 3]) },
              // 2. 3 segments -> 3/4 (3.58..7.29s)
              { atSec: 3.56, fn: () => { local.ex4VerifyAnimStage = 2; local.ex4HlSegsAnim = []; render(); } },
              { atSec: 4.05, fn: () => setSegHl([0]) },
              { atSec: 4.50, fn: () => setSegHl([1]) },
              { atSec: 4.95, fn: () => setSegHl([2]) },
              { atSec: 5.58, fn: () => setSegHl([0, 1, 2]) },
              // 3. Recall 3-pane temple window (7.82..10.50s)
              {
                atSec: 7.80,
                fn: () => {
                  local.ex4VerifyAnimStage = 3;
                  local.ex4HlSegsAnim = [];
                  local.ex4HlWinPanesAnim = [];
                  render();
                }
              },
              // 4. Route vs Window group highlight (11.01..14.56s)
              { atSec: 11.00, fn: () => { local.ex4VerifyAnimStage = 4; setGroupHl('route'); } },
              { atSec: 12.70, fn: () => setGroupHl('window') },
              { atSec: 14.55, fn: () => setGroupHl('') },
              // 5. Shared structure: 平均分成4份，取其中3份 (15.09..19.52s)
              {
                atSec: 15.08,
                fn: () => {
                  local.ex4VerifyAnimStage = 5;
                  local.ex4GroupHlAnim = '';
                  local.ex4HlSegsAnim = [];
                  local.ex4HlWinPanesAnim = [];
                  render();
                }
              },
              { atSec: 17.16, fn: () => { setSegHl([0, 1, 2, 3]); setWinHl([0, 1, 2, 3]); } },
              { atSec: 18.54, fn: () => { setSegHl([0, 1, 2]); setWinHl([0, 1, 2]); } },
              // 6. Final summary hold (20.04..25.34s)
              {
                atSec: 20.04,
                fn: () => {
                  local.ex4VerifyAnimStage = 6;
                  local.ex4HlSegsAnim = [];
                  local.ex4HlWinPanesAnim = [];
                  local.ex4GroupHlAnim = '';
                  render();
                }
              }
            ]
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
     STEP 4 — ② 理知识｜检验概念理解（3子题依次显示）
     统一结构：题干（上）→ 图形（中）→ 正确 / 错误（下）→ 检查（底）
     删除：知识气泡、神祇头像文案区、底部大面积绿色卡片
     ========================================================================== */
  function renderStep4(mainEl, footerEl) {
    const sub = local.knSub; // 0, 1, 2
    const stepKey = `kn${sub}`;
    const locked = Boolean(local.feedback?.ok);
    const wrongGuide = Boolean(local.knWrongGuidingAnim);
    const pick = local.knPicks[sub] || '';
    const vStage = local.knVerifyAnimStage || 0;

    // Preload consolidated cues for current sub-question into RAM for 0ms start!
    if (state.soundEnabled) {
      const preloadIds = sub === 0
        ? ['kn0_shape_full', 'kn0_shape_wrong']
        : (sub === 1 ? ['kn1_full', 'kn1_wrong_full'] : ['kn2_full', 'kn2_wrong']);
      narrationSync.preload(preloadIds.map((k) => T07_L1_AUDIO[k]?.url));
    }

    const KN_SPECS = [
      {
        subTitle: '理知识 1/3 · 形状与面积',
        stem: '下面这张纸被分成了4块，每一块都是整张纸的四分之一吗？',
        options: ['是', '不是'],
        ans: '是'
      },
      {
        subTitle: '理知识 2/3 · 理解几分之几',
        stem: '图中蓝色部分可以用五分之三表示。',
        options: ['正确', '错误'],
        ans: '正确'
      },
      {
        subTitle: '理知识 3/3 · 整体与部分',
        stem: '两张大小不同的彩纸，各涂了其中的四分之一。它们的涂色面积一定相同吗？',
        options: ['一定相同', '不一定相同'],
        ans: '不一定相同'
      }
    ];
    const spec = KN_SPECS[sub];

    const showVoicePill = locked || wrongGuide || local.narrationActive || local.narrationMode === 'blocked';
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    // Compact fixed-height top-left status chip (hide duplicate subTitle pill before check!)
    const showMiniBar = locked || Boolean(local.feedback) || showVoicePill;
    const statusChipHtml = locked
      ? `<span class="f1-ok-chip">✓ 回答正确！</span>`
      : (local.feedback && !local.feedback.ok
        ? `<span class="f1-wrong-chip">再观察一下图形，重新判断</span>`
        : `<span></span>`);

    // Build visual canvas for current sub-task
    let visualHtml = '';
    if (sub === 0) {
      // 新题：形状不同，也算平均分吗？
      // 4x4 square (160x160 centered at x0=80, y0=10, cell u=40) partitioned into 4 equal-area pieces (4 cells each):
      // Piece 0: top-left 2x2 (80,10,80,80), Piece 1: bottom-left 2x2 (80,90,80,80),
      // Piece 2: col-2 1x4 strip (160,10,40,160), Piece 3: col-3 1x4 strip (200,10,40,160)
      // CRITICAL: NO internal 4x4 grid lines before checking!
      const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
      const hl = doneFinal ? -1 : (local.kn0HlPartAnim ?? -1);
      const gridStage = doneFinal ? 2 : (local.kn0GridStageAnim || 0);
      const showQ = doneFinal ? true : Boolean(local.kn0ShowQuartersAnim);
      const showConcl = doneFinal ? true : Boolean(local.kn0ShowConclAnim);

      const x0 = 80, y0 = 10, u = 40;
      const pieces = [
        { id: 0, x: x0, y: y0, w: 2 * u, h: 2 * u, cx: x0 + u, cy: y0 + u },
        { id: 1, x: x0, y: y0 + 2 * u, w: 2 * u, h: 2 * u, cx: x0 + u, cy: y0 + 3 * u },
        { id: 2, x: x0 + 2 * u, y: y0, w: u, h: 4 * u, cx: x0 + 2.5 * u, cy: y0 + 2 * u },
        { id: 3, x: x0 + 3 * u, y: y0, w: u, h: 4 * u, cx: x0 + 3.5 * u, cy: y0 + 2 * u }
      ];
      const isPieceHl = (id) => hl === id || (hl === 10 && (id === 0 || id === 1)) || (hl === 11 && (id === 2 || id === 3));

      visualHtml = `
        <svg class="f1-svg" id="kn0-svg" viewBox="0 0 320 182" role="img" aria-label="一张正方形彩纸分成形状不同但面积相等的4块">
          <!-- Base warm golden-tan square paper -->
          <rect x="${x0}" y="${y0}" width="${4 * u}" height="${4 * u}" rx="3" fill="#F2DFBA" stroke="#1E3557" stroke-width="2.2"/>

          <!-- 4 piece highlight fills -->
          ${pieces.map((p) => {
            const active = isPieceHl(p.id);
            return `
              <rect id="kn0-piece-${p.id}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"
                fill="${active ? 'rgba(59,130,246,0.28)' : 'transparent'}"
                stroke="${active ? '#2563EB' : 'none'}"
                stroke-width="${active ? 2.6 : 0}"
                style="transition:fill 0.25s ease, stroke 0.25s ease;"/>
            `;
          }).join('')}

          <!-- Hidden 4x4 internal small-square grid lines (ONLY drawn smoothly during verification / wrong guidance!) -->
          <g id="kn0-grid-lines" stroke="#FFFFFF" stroke-width="1.6" pointer-events="none">
            <!-- Internal vertical grid line inside left 2x2 (x0 + u) -->
            <line data-grid-dir="v" class="f1-kn0-grid-line ${gridStage >= 1 ? 'is-drawn' : ''}" x1="${x0 + u}" y1="${y0}" x2="${x0 + u}" y2="${y0 + 4 * u}"/>
            <!-- Internal horizontal grid lines (y0 + u, y0 + 2u right half, y0 + 3u) -->
            <line data-grid-dir="h" class="f1-kn0-grid-line ${gridStage >= 2 ? 'is-drawn' : ''}" x1="${x0}" y1="${y0 + u}" x2="${x0 + 4 * u}" y2="${y0 + u}"/>
            <line data-grid-dir="h" class="f1-kn0-grid-line ${gridStage >= 2 ? 'is-drawn' : ''}" style="transition-delay:0.12s" x1="${x0 + 2 * u}" y1="${y0 + 2 * u}" x2="${x0 + 4 * u}" y2="${y0 + 2 * u}"/>
            <line data-grid-dir="h" class="f1-kn0-grid-line ${gridStage >= 2 ? 'is-drawn' : ''}" style="transition-delay:0.24s" x1="${x0}" y1="${y0 + 3 * u}" x2="${x0 + 4 * u}" y2="${y0 + 3 * u}"/>
          </g>

          <!-- Original thick dark-navy outer border & 4-piece partition lines ALWAYS crisp on top -->
          <g stroke="#1E3557" stroke-width="2.3" fill="none" pointer-events="none">
            <rect x="${x0}" y="${y0}" width="${4 * u}" height="${4 * u}" rx="3"/>
            <line x1="${x0 + 2 * u}" y1="${y0}" x2="${x0 + 2 * u}" y2="${y0 + 4 * u}"/>
            <line x1="${x0}" y1="${y0 + 2 * u}" x2="${x0 + 2 * u}" y2="${y0 + 2 * u}"/>
            <line x1="${x0 + 3 * u}" y1="${y0}" x2="${x0 + 3 * u}" y2="${y0 + 4 * u}"/>
          </g>

          <!-- Vertical 1/4 badges inside all 4 pieces (appear at final conclusion!) -->
          <g id="kn0-quarters" style="opacity:${showQ ? 1 : 0};transition:opacity 0.35s ease;" pointer-events="none">
            ${pieces.map((p) => `
              <g transform="translate(${p.cx}, ${p.cy})">
                <rect x="-14" y="-16" width="28" height="32" rx="7" fill="rgba(255,253,248,0.92)" stroke="#1E3A5F" stroke-width="1.3"/>
                <text x="0" y="-7" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" fill="#3B82F6">1</text>
                <line x1="-7" y1="0" x2="7" y2="0" stroke="#1E3A5F" stroke-width="1.6" stroke-linecap="round"/>
                <text x="0" y="8" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" fill="#1E3A5F">4</text>
              </g>
            `).join('')}
          </g>
        </svg>
        <div class="f1-kn-status-line ${showConcl ? 'is-ok' : ''}" id="kn0-concl-slot">
          ${showConcl ? '每块都占 4 个小方格，形状不同但面积相等' : ''}
        </div>
      `;
    } else if (sub === 1) {
      // Single horizontal rectangle divided into 5 strictly equal parts (W=250, each 50px, x0=35, y0=22, H=48)
      // Non-contiguous blue parts at indices [0, 2, 4]
      const blueIdx = new Set([0, 2, 4]);
      const hlPart = local.kn1HlPartAnim;
      const showUnits = local.kn1ShowUnitsAnim || (locked && !local.narrationActive);
      const countN = (locked && !local.narrationActive && local.kn1CountAnim === 0) ? 3 : local.kn1CountAnim;
      const showEq = local.kn1ShowEqAnim || (locked && !local.narrationActive);
      const glowBlue = local.kn1GlowBlueAnim || (locked && !local.narrationActive);
      const blueSeq = [0, 2, 4];

      visualHtml = `
        <svg class="f1-svg" id="kn1-svg" viewBox="0 0 320 92" role="img" aria-label="平均分成5份、涂色3份不相邻的长方形">
          ${[0, 1, 2, 3, 4].map((i) => {
            const isBlue = blueIdx.has(i);
            const isSeqHl = hlPart === i;
            const blueOrder = blueSeq.indexOf(i);
            const isCountHl = countN > 0 && blueOrder >= 0 && blueOrder < countN;
            const isActiveGlow = (glowBlue && isBlue) || isCountHl;
            const stroke = isSeqHl ? '#F59E0B' : (isActiveGlow ? '#F59E0B' : '#1E3557');
            const sw = (isSeqHl || isActiveGlow) ? 2.8 : 1.6;
            const fill = isBlue
              ? (isActiveGlow ? '#2563EB' : '#3B82F6')
              : (isSeqHl ? '#FEF3C7' : '#F8F3E6');
            const cx = 35 + i * 50 + 25;
            const numColor = isBlue ? '#FFFFFF' : '#3B82F6';
            const denColor = isBlue ? '#FFFFFF' : '#1E3A5F';
            return `
              <g>
                <rect id="kn1-cell-${i}" x="${35 + i * 50}" y="20" width="50" height="50"
                  fill="${fill}" stroke="${stroke}" stroke-width="${sw}"
                  style="${glowBlue && isBlue ? 'filter:drop-shadow(0 0 5px rgba(59,130,246,0.55));' : ''}"/>
                <g id="kn1-unit-${i}" style="opacity:${showUnits ? 1 : 0};transition:opacity 0.28s ease;" pointer-events="none">
                  <text x="${cx}" y="37" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="900" fill="${numColor}">1</text>
                  <line x1="${cx - 7}" y1="45" x2="${cx + 7}" y2="45" stroke="${denColor}" stroke-width="1.6" stroke-linecap="round"/>
                  <text x="${cx}" y="54" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="900" fill="${denColor}">5</text>
                </g>
              </g>
            `;
          }).join('')}
        </svg>
        <div class="f1-kn-formula-slot ${countN > 0 || showEq ? '' : 'is-empty'}" id="kn1-formula-slot">
          ${countN > 0 || showEq ? `
            <span class="num-font" style="color:#1E4E8C;font-size:19px;">${countN || 3}</span>
            <span>个</span>
            ${renderFracDisplay(1, 5, { size: 'sm' })}
            ${showEq ? `<span style="color:#5D4B32;">=</span>${renderFracDisplay(3, 5, { size: 'md', hlNum: true, hlDen: true })}` : ''}
          ` : ''}
        </div>
      `;
    } else {
      // KN2 (3/3): 两张大小不同的彩纸，各涂了其中的 1/4 — 左侧 84x84，右侧 136x136，底边对齐 y=148
      // Top-left blue quarters: 甲 (34,64,42,42), 乙 (174,12,68,68) -> exact overlap glide = translate(140px, -52px)!
      const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
      const hlWhole = doneFinal ? '' : (local.kn2HlWholeAnim || '');
      const copyShow = doneFinal ? true : Boolean(local.kn2CopyShowAnim);
      const copyMoved = doneFinal ? true : Boolean(local.kn2CopyMovedAnim);
      const showConcl = doneFinal ? true : Boolean(local.kn2ShowConclAnim);

      visualHtml = `
        <svg class="f1-svg" id="kn2-svg" viewBox="0 0 340 184" role="img" aria-label="两张大小不同的彩纸各涂四分之一面积对比">
          <!-- Left square 甲: 84x84 at (34, 64), bottom y=148 -->
          <rect x="34" y="64" width="84" height="84" rx="2" fill="#F4EAD7" stroke="#B69B67" stroke-width="1.6"/>
          <rect x="34" y="64" width="42" height="42" fill="#3B82F6" stroke="#1E40AF" stroke-width="1.5"/>
          <line x1="76" y1="64" x2="76" y2="148" stroke="#B69B67" stroke-width="1.4"/>
          <line x1="34" y1="106" x2="118" y2="106" stroke="#B69B67" stroke-width="1.4"/>
          <rect id="kn2-hl-a" x="32.5" y="62.5" width="87" height="87" rx="3" fill="none" stroke="#D97706" stroke-width="2.8"
            style="opacity:${hlWhole === 'both' || hlWhole === 'a' ? 1 : 0};transition:opacity 0.28s ease;"/>
          <text x="76" y="168" text-anchor="middle" font-size="13" font-weight="800" fill="#1E3557">甲 · 四分之一</text>

          <!-- Right square 乙: 136x136 at (174, 12), bottom y=148 -->
          <rect x="174" y="12" width="136" height="136" rx="2" fill="#F4EAD7" stroke="#B69B67" stroke-width="1.6"/>
          <rect x="174" y="12" width="68" height="68" fill="#3B82F6" stroke="#1E40AF" stroke-width="1.5"/>
          <line x1="242" y1="12" x2="242" y2="148" stroke="#B69B67" stroke-width="1.4"/>
          <line x1="174" y1="80" x2="310" y2="80" stroke="#B69B67" stroke-width="1.4"/>
          <rect id="kn2-hl-b" x="172.5" y="10.5" width="139" height="139" rx="3" fill="none" stroke="#D97706" stroke-width="2.8"
            style="opacity:${hlWhole === 'both' || hlWhole === 'b' ? 1 : 0};transition:opacity 0.28s ease;"/>
          <text x="242" y="168" text-anchor="middle" font-size="13" font-weight="800" fill="#1E3557">乙 · 四分之一</text>

          <!-- Translucent sliding copy of 甲's 42x42 blue quarter (glides to exact top-left (174, 12) without resizing!) -->
          <g id="kn2-copy" class="f1-kn2-copy" style="opacity:${copyShow ? 1 : 0};transform:translate(${copyMoved ? '140px, -52px' : '0px, 0px'});">
            <rect x="34" y="64" width="42" height="42" fill="rgba(191,219,254,0.52)" stroke="#FFFFFF" stroke-width="2.4"/>
            <rect x="34" y="64" width="42" height="42" fill="none" stroke="#1E3A8A" stroke-width="1.6" stroke-dasharray="4 3"/>
          </g>
        </svg>
        <div class="f1-kn-status-line ${showConcl ? 'is-ok' : ''}" id="kn2-concl-slot">
          ${showConcl ? '分数相同，但整体大小不同，实际大小也不同' : ''}
        </div>
      `;
    }

    mainEl.innerHTML = `
      <div class="f1-kn-badge-row">
        <span class="f1-kn-pill">${spec.subTitle}</span>
      </div>

      <h1 class="duo-prompt-stem">${spec.stem}</h1>

      <div class="f1-stage-card f1-kn-stage">
        ${showMiniBar ? `
          <div class="f1-stage-mini-bar">
            ${statusChipHtml}
            <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制" style="visibility:${showVoicePill ? 'visible' : 'hidden'};">
              ${voicePillInner}
            </button>
          </div>
        ` : ''}

        <div class="cr-canvas-plain">${visualHtml}</div>
        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <div class="f1-kn-choice-row">
        ${spec.options.map((opt) => {
          const isSel = pick === opt;
          const isCorrectBtn = locked && opt === spec.ans;
          const isWrongBtn = Boolean(local.feedback && !local.feedback.ok && isSel);
          return `
            <button class="f1-kn-choice-btn ${isCorrectBtn ? 'is-correct' : (isWrongBtn ? 'is-wrong-pick' : (isSel ? 'is-selected' : ''))}"
              data-kn-pick="${opt}" type="button" ${locked || local.narrationActive ? 'disabled' : ''}>${opt}</button>
          `;
        }).join('')}
      </div>
    `;

    // Smooth in-place updater for KN0 (4 different-shape equal-area pieces + progressive 4x4 grid + 1/4 labels)
    const syncKn0InPlace = () => {
      const hl = local.kn0HlPartAnim ?? -1;
      const gridStage = local.kn0GridStageAnim || 0;
      const showQ = Boolean(local.kn0ShowQuartersAnim);
      const showConcl = Boolean(local.kn0ShowConclAnim);
      const isPieceHl = (id) => hl === id || (hl === 10 && (id === 0 || id === 1)) || (hl === 11 && (id === 2 || id === 3));

      [0, 1, 2, 3].forEach((id) => {
        const r = container.querySelector(`#kn0-piece-${id}`);
        if (!r) return;
        const active = isPieceHl(id);
        r.setAttribute('fill', active ? 'rgba(59,130,246,0.28)' : 'transparent');
        r.setAttribute('stroke', active ? '#2563EB' : 'none');
        r.setAttribute('stroke-width', active ? '2.6' : '0');
      });
      container.querySelectorAll('#kn0-grid-lines [data-grid-dir="v"]').forEach((ln) => {
        ln.classList.toggle('is-drawn', gridStage >= 1);
      });
      container.querySelectorAll('#kn0-grid-lines [data-grid-dir="h"]').forEach((ln) => {
        ln.classList.toggle('is-drawn', gridStage >= 2);
      });
      const qGroup = container.querySelector('#kn0-quarters');
      if (qGroup) qGroup.style.opacity = showQ ? '1' : '0';
      const concl = container.querySelector('#kn0-concl-slot');
      if (concl) {
        concl.classList.toggle('is-ok', showConcl);
        concl.textContent = showConcl ? '每块都占 4 个小方格，形状不同但面积相等' : '';
      }
    };

    // Smooth in-place updater for KN1 (5 equal parts, non-contiguous [0,2,4])
    const syncKn1InPlace = () => {
      const blueIdx = new Set([0, 2, 4]);
      const blueSeq = [0, 2, 4];
      const hlPart = local.kn1HlPartAnim;
      const showUnits = local.kn1ShowUnitsAnim;
      const countN = local.kn1CountAnim;
      const showEq = local.kn1ShowEqAnim;
      const glowBlue = local.kn1GlowBlueAnim;

      [0, 1, 2, 3, 4].forEach((i) => {
        const rect = container.querySelector(`#kn1-cell-${i}`);
        const isBlue = blueIdx.has(i);
        const isSeqHl = hlPart === i;
        const blueOrder = blueSeq.indexOf(i);
        const isCountHl = countN > 0 && blueOrder >= 0 && blueOrder < countN;
        const isActiveGlow = (glowBlue && isBlue) || isCountHl;
        if (rect) {
          rect.setAttribute('fill', isBlue ? (isActiveGlow ? '#2563EB' : '#3B82F6') : (isSeqHl ? '#FEF3C7' : '#F8F3E6'));
          rect.setAttribute('stroke', (isSeqHl || isActiveGlow) ? '#F59E0B' : '#1E3557');
          rect.setAttribute('stroke-width', (isSeqHl || isActiveGlow) ? '2.8' : '1.6');
          rect.style.filter = glowBlue && isBlue ? 'drop-shadow(0 0 5px rgba(59,130,246,0.55))' : '';
        }
        const unitEl = container.querySelector(`#kn1-unit-${i}`);
        if (unitEl) unitEl.style.opacity = showUnits ? '1' : '0';
      });
      const formulaSlot = container.querySelector('#kn1-formula-slot');
      if (formulaSlot) {
        if (countN > 0 || showEq) {
          formulaSlot.classList.remove('is-empty');
          formulaSlot.innerHTML = `
            <span class="num-font" style="color:#1E4E8C;font-size:19px;">${countN || 3}</span>
            <span>个</span>
            ${renderFracDisplay(1, 5, { size: 'sm' })}
            ${showEq ? `<span style="color:#5D4B32;">=</span>${renderFracDisplay(3, 5, { size: 'md', hlNum: true, hlDen: true })}` : ''}
          `;
        } else {
          formulaSlot.classList.add('is-empty');
          formulaSlot.innerHTML = '';
        }
      }
    };

    // Smooth in-place updater for KN2 (two different-size colored papers — translucent copy glides to top-left!)
    const syncKn2InPlace = () => {
      const hlWhole = local.kn2HlWholeAnim || '';
      const hlA = container.querySelector('#kn2-hl-a');
      const hlB = container.querySelector('#kn2-hl-b');
      if (hlA) hlA.style.opacity = (hlWhole === 'both' || hlWhole === 'a') ? '1' : '0';
      if (hlB) hlB.style.opacity = (hlWhole === 'both' || hlWhole === 'b') ? '1' : '0';
      const copyEl = container.querySelector('#kn2-copy');
      if (copyEl) {
        copyEl.style.opacity = local.kn2CopyShowAnim ? '1' : '0';
        copyEl.style.transform = local.kn2CopyMovedAnim ? 'translate(140px, -52px)' : 'translate(0px, 0px)';
      }
      const concl = container.querySelector('#kn2-concl-slot');
      if (concl) {
        concl.classList.toggle('is-ok', Boolean(local.kn2ShowConclAnim));
        concl.textContent = local.kn2ShowConclAnim ? '分数相同，但整体大小不同，实际大小也不同' : '';
      }
    };

    const resetKnAnim = () => {
      local.knVerifyAnimStage = 0;
      local.kn0HlPartAnim = -1;
      local.kn0GridStageAnim = 0;
      local.kn0ShowQuartersAnim = false;
      local.kn0ShowConclAnim = false;
      local.kn1HlPartAnim = -1;
      local.kn1ShowUnitsAnim = false;
      local.kn1CountAnim = 0;
      local.kn1ShowEqAnim = false;
      local.kn1GlowBlueAnim = false;
      local.kn2HlWholeAnim = '';
      local.kn2CopyShowAnim = false;
      local.kn2CopyMovedAnim = false;
      local.kn2ShowConclAnim = false;
    };

    const buildKnCues = (guidedOnly = false) => {
      if (sub === 0) {
        if (guidedOnly) {
          return [
            cueObj('kn0_shape_wrong', {
              postHoldMs: 360,
              onEnter: () => { local.kn0HlPartAnim = 10; syncKn0InPlace(); },
              subCues: [
                { atSec: 1.05, fn: () => { local.kn0HlPartAnim = 11; syncKn0InPlace(); } },
                { atSec: 2.65, fn: () => { local.kn0HlPartAnim = -1; local.kn0GridStageAnim = 1; syncKn0InPlace(); } },
                { atSec: 3.45, fn: () => { local.kn0GridStageAnim = 2; syncKn0InPlace(); } },
                { atSec: 5.10, fn: () => { local.kn0HlPartAnim = 0; syncKn0InPlace(); } },
                { atSec: 5.90, fn: () => { local.kn0HlPartAnim = 2; syncKn0InPlace(); } },
                { atSec: 6.95, fn: () => { local.kn0HlPartAnim = -1; syncKn0InPlace(); } }
              ]
            })
          ];
        }
        // Single seamless MP3 kn0_shape_full (15.17s):
        // "这4块彩纸的形状并不完全相同。(0.10..2.70) 我们用同样大小的小方格来比较它们的面积。(3.28..6.35)
        //  你看，每一块都占4个小方格。(6.96..9.30) 原来，平均分不要求形状相同，只要求每一份的大小相等。(9.87..14.60)"
        return [
          cueObj('kn0_shape_full', {
            postHoldMs: 380,
            onEnter: () => { local.kn0HlPartAnim = 10; syncKn0InPlace(); }, // highlight 2 squares
            subCues: [
              { atSec: 1.45, fn: () => { local.kn0HlPartAnim = 11; syncKn0InPlace(); } }, // highlight 2 strips
              // Progressively draw 4x4 grid lines on original square
              { atSec: 3.30, fn: () => { local.kn0HlPartAnim = -1; local.kn0GridStageAnim = 1; syncKn0InPlace(); } },
              { atSec: 4.35, fn: () => { local.kn0GridStageAnim = 2; syncKn0InPlace(); } },
              // Sequentially highlight all 4 pieces (each 4 small squares!)
              { atSec: 6.95, fn: () => { local.kn0HlPartAnim = 0; syncKn0InPlace(); } },
              { atSec: 7.65, fn: () => { local.kn0HlPartAnim = 1; syncKn0InPlace(); } },
              { atSec: 8.30, fn: () => { local.kn0HlPartAnim = 2; syncKn0InPlace(); } },
              { atSec: 8.95, fn: () => { local.kn0HlPartAnim = 3; syncKn0InPlace(); } },
              // Reveal 1/4 inside all 4 pieces + takeaway line!
              {
                atSec: 9.88,
                fn: () => {
                  local.kn0HlPartAnim = -1;
                  local.kn0ShowQuartersAnim = true;
                  local.kn0ShowConclAnim = true;
                  syncKn0InPlace();
                }
              }
            ]
          })
        ];
      }
      if (sub === 1) {
        if (guidedOnly) {
          return [
            cueObj('kn1_wrong_full', {
              postHoldMs: 360,
              onEnter: () => { local.kn1HlPartAnim = 0; syncKn1InPlace(); },
              subCues: [
                { atSec: 0.42, fn: () => { local.kn1HlPartAnim = 1; syncKn1InPlace(); } },
                { atSec: 0.82, fn: () => { local.kn1HlPartAnim = 2; syncKn1InPlace(); } },
                { atSec: 1.24, fn: () => { local.kn1HlPartAnim = 3; syncKn1InPlace(); } },
                { atSec: 1.66, fn: () => { local.kn1HlPartAnim = 4; syncKn1InPlace(); } },
                { atSec: 2.62, fn: () => { local.kn1HlPartAnim = -1; local.kn1CountAnim = 1; syncKn1InPlace(); } },
                { atSec: 3.35, fn: () => { local.kn1CountAnim = 2; syncKn1InPlace(); } },
                { atSec: 3.95, fn: () => { local.kn1CountAnim = 3; syncKn1InPlace(); } }
              ]
            })
          ];
        }
        // Single seamless MP3 kn1_full (16.29s)
        return [
          cueObj('kn1_full', {
            postHoldMs: 280,
            onEnter: () => { local.kn1HlPartAnim = 0; syncKn1InPlace(); },
            subCues: [
              // 整个图形被平均分成了5份 (0.09..2.33s)
              { atSec: 0.44, fn: () => { local.kn1HlPartAnim = 1; syncKn1InPlace(); } },
              { atSec: 0.86, fn: () => { local.kn1HlPartAnim = 2; syncKn1InPlace(); } },
              { atSec: 1.28, fn: () => { local.kn1HlPartAnim = 3; syncKn1InPlace(); } },
              { atSec: 1.72, fn: () => { local.kn1HlPartAnim = 4; syncKn1InPlace(); } },
              // 每一份都是整个图形的五分之一 (2.69..4.99s)
              { atSec: 2.68, fn: () => { local.kn1HlPartAnim = -1; local.kn1ShowUnitsAnim = true; syncKn1InPlace(); } },
              // 蓝色部分有三个五分之一 (5.51..7.60s)
              { atSec: 5.50, fn: () => { local.kn1CountAnim = 1; syncKn1InPlace(); } },
              { atSec: 6.20, fn: () => { local.kn1CountAnim = 2; syncKn1InPlace(); } },
              { atSec: 6.85, fn: () => { local.kn1CountAnim = 3; syncKn1InPlace(); } },
              // 三个五分之一，就是五分之三 (7.89..10.06s)
              { atSec: 9.02, fn: () => { local.kn1ShowEqAnim = true; syncKn1InPlace(); } },
              // 即使这3份没有挨在一起，蓝色部分仍然占整个图形的五分之三 (10.56..15.75s)
              { atSec: 11.00, fn: () => { local.kn1GlowBlueAnim = true; syncKn1InPlace(); } }
            ]
          })
        ];
      }
      // KN2 (3/3): 两张大小不同的彩纸各涂 1/4 — 整体轮廓高亮 -> 左侧蓝色半透明副本平移对齐左上角 -> 保留约2秒
      if (guidedOnly) {
        return [
          cueObj('kn2_wrong', {
            postHoldMs: 420,
            onEnter: () => { local.kn2HlWholeAnim = 'both'; syncKn2InPlace(); },
            subCues: [
              { atSec: 3.35, fn: () => { local.kn2HlWholeAnim = ''; local.kn2CopyShowAnim = true; syncKn2InPlace(); } },
              { atSec: 4.55, fn: () => { local.kn2CopyMovedAnim = true; syncKn2InPlace(); } }
            ]
          })
        ];
      }
      return [
        cueObj('kn2_full', {
          postHoldMs: 1850, // Explicit spec: hold overlapped blue comparison ~2s!
          onEnter: () => { local.kn2HlWholeAnim = 'both'; syncKn2InPlace(); },
          subCues: [
            // "可是，两张彩纸本身大小不同" (4.44..7.05s)
            { atSec: 4.95, fn: () => { local.kn2HlWholeAnim = 'a'; syncKn2InPlace(); } },
            { atSec: 5.95, fn: () => { local.kn2HlWholeAnim = 'b'; syncKn2InPlace(); } },
            // "取出的四分之一也就不一样大" (7.38..9.60s) -> show copy & glide to exact top-left (174, 12)!
            { atSec: 7.35, fn: () => { local.kn2HlWholeAnim = ''; local.kn2CopyShowAnim = true; syncKn2InPlace(); } },
            { atSec: 7.80, fn: () => { local.kn2CopyMovedAnim = true; syncKn2InPlace(); } },
            // "即使分数相同，整体大小不同，所表示的实际数量也可能不同" (11.50..16.70s)
            { atSec: 11.50, fn: () => { local.kn2ShowConclAnim = true; syncKn2InPlace(); } }
          ]
        })
      ];
    };

    const startVerify = (isReplay = false) => {
      resetKnAnim();
      local.knWrongGuidingAnim = false;
      render();
      runMandatoryVerification({
        stepIdx: sub === 2 ? 4 : null,
        stepKey,
        isReplay,
        cues: buildKnCues(false),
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

    const startWrongGuide = () => {
      resetKnAnim();
      local.knWrongGuidingAnim = true;
      local.narrationActive = true;
      local.narrationMode = state.soundEnabled ? 'playing' : 'silent';
      render();
      narrationSync.run({
        cues: buildKnCues(true),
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
          local.knWrongGuidingAnim = false;
          render();
        }
      });
    };

    mainEl.querySelectorAll('[data-kn-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        if (locked || local.narrationActive) return;
        audio.tap();
        local.knPicks[sub] = b.dataset.knPick;
        local.feedback = null;
        render();
      });
    });

    const doCheck = () => {
      if (pick === spec.ans) {
        audio.correct();
        local.feedback = { ok: true, head: '回答正确！', msg: '' };
        if (local.explained[stepKey]) {
          local.knDone[sub] = true;
          if (sub === 0) { local.kn0GridStageAnim = 2; local.kn0ShowQuartersAnim = true; local.kn0ShowConclAnim = true; }
          if (sub === 1) { local.kn1ShowUnitsAnim = true; local.kn1CountAnim = 3; local.kn1ShowEqAnim = true; local.kn1GlowBlueAnim = true; }
          if (sub === 2) { local.kn2CopyShowAnim = true; local.kn2CopyMovedAnim = true; local.kn2ShowConclAnim = true; }
          if (sub === 2) finalizeStepDone(4);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(4, false);
        local.feedback = { ok: false, head: '再观察一下', msg: '' };
        startWrongGuide();
      }
    };

    bindVoiceControls(mainEl);
    // Custom clean footer: allow re-checking directly after wrong guidance without extra forced reset!
    footerEl.className = 'duo-footer f1-minimal-footer';
    const ok = Boolean(local.feedback?.ok);
    const mustWait = ok && !local.explained[stepKey];
    if (ok) {
      const blockedWait = mustWait && local.narrationMode === 'blocked';
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${blockedWait ? 'is-ready' : (mustWait ? 'is-disabled' : 'is-ok')}" id="btn-duo-next" type="button" ${mustWait && !blockedWait ? 'disabled' : ''}>
            ${blockedWait ? '▶ 点击播放讲解' : (mustWait ? '正在讲解，请观察动画…' : '继续')}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && blockedWait) {
        btn.addEventListener('click', () => { audio.tap(); narrationSync.retryBlockedPlay(); });
      } else if (btn && !mustWait) {
        btn.addEventListener('click', () => {
          audio.tap();
          cleanupActive();
          local.feedback = null;
          local.narrationSubtitle = '';
          local.narrationMode = 'idle';
          resetKnAnim();
          if (sub < 2) {
            local.knSub = sub + 1;
            session.persist();
            window.scrollTo({ top: 0, behavior: 'instant' });
            render();
          } else {
            session.advanceNext();
          }
        });
      }
    } else {
      const canCheck = Boolean(pick) && !local.narrationActive;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${canCheck ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${canCheck ? '' : 'disabled'}>
            ${local.narrationActive ? '请先观察图形验证…' : '检查'}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-check');
      if (btn && canCheck) {
        btn.addEventListener('click', () => {
          if (local.narrationActive) return;
          doCheck();
        });
      }
    }
  }

  /* ==========================================================================
     STEP 5 — ③ 做练习 1/3｜小小分数鉴定师 ★
     单行3张可点击图形卡（卡内下方复选框+甲/乙/丙），删除独立按钮栏/头像区/底部绿卡
     严格顺序验证：甲 → 乙（9等分小三角形渐进绘制）→ 丙（半透明扇形旋转重合）→ 总结
     ========================================================================== */
  function renderStep5(mainEl, footerEl) {
    const stepKey = 'pr1';
    const locked = Boolean(local.feedback?.ok);
    const picks = local.pr1Picks;
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);

    if (state.soundEnabled) {
      narrationSync.preload([T07_L1_AUDIO.pr1_full?.url]);
    }

    // Equilateral triangle geometry in viewBox 0 0 96 96: side=84, h=72.75
    const T = [48, 11.5];
    const L = [6, 84.25];
    const R = [90, 84.25];
    const pt = (i, j) => [
      T[0] + (i / 3) * (L[0] - T[0]) + (j / 3) * (R[0] - T[0]),
      T[1] + (i / 3) * (L[1] - T[1]) + (j / 3) * (R[1] - T[1])
    ];
    const p10 = pt(1, 0), p01 = pt(0, 1);
    const p20 = pt(2, 0), p02 = pt(0, 2);
    const p11 = pt(1, 1), p21 = pt(2, 1), p12 = pt(1, 2);
    const poly = (pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

    const triBands = [
      poly([T, p10, p01]),
      poly([p10, p20, p02, p01]),
      poly([p20, L, R, p02])
    ];
    const subTris = [
      poly([T, p10, p01]),          // 0 (top blue)
      poly([p10, p20, p11]),        // 1
      poly([p10, p01, p11]),        // 2
      poly([p01, p11, p02]),        // 3
      poly([p20, L, p21]),          // 4
      poly([p20, p11, p21]),        // 5
      poly([p11, p21, p12]),        // 6
      poly([p11, p02, p12]),        // 7
      poly([p02, p12, R])           // 8
    ];

    const aDone = local.pr1ADone || doneFinal;
    const bDone = local.pr1BDone || doneFinal;
    const cDone = local.pr1CDone || doneFinal;
    const bGridStage = doneFinal ? 2 : (local.pr1BGridStage || 0);
    const activeCard = local.pr1ActiveCardAnim;

    const showVoicePill = locked || local.narrationActive || local.narrationMode === 'blocked';
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const statusChipHtml = locked
      ? `<span class="f1-ok-chip">✓ 回答正确！</span>`
      : (local.feedback && !local.feedback.ok
        ? `<span class="f1-wrong-chip">${local.feedback.msg}</span>`
        : `<span class="f1-stage-hint-chip">点击图形或复选框选择（可多选）</span>`);

    const cardCls = (opt) => {
      const sel = picks.includes(opt);
      const isOk = (opt === '甲' && aDone) || (opt === '丙' && cDone);
      const isNo = (opt === '乙' && bDone);
      return [
        'f1-pr1-card',
        !locked && sel ? 'is-selected' : '',
        isOk ? 'is-verified-ok' : '',
        isNo ? 'is-verified-no' : '',
        activeCard === opt ? 'is-verifying-now' : '',
        locked ? 'is-locked' : ''
      ].filter(Boolean).join(' ');
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">哪些图形的蓝色部分是整个图形的三分之一？（多选）</h1>

      <div class="f1-stage-card f1-pr1-stage">
        <div class="f1-stage-mini-bar">
          ${statusChipHtml}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制" style="visibility:${showVoicePill ? 'visible' : 'hidden'};">
            ${voicePillInner}
          </button>
        </div>

        <div class="f1-pr1-grid">
          <!-- CARD 甲: Square 84x84 split vertically into 3 equal 28px strips -->
          <div class="${cardCls('甲')}" id="pr1-card-甲" data-m="甲" role="checkbox" aria-checked="${picks.includes('甲')}" tabindex="0">
            <svg class="f1-pr1-svg" viewBox="0 0 96 96" role="img" aria-label="图甲：正方形平均分成3份，蓝色占1份">
              ${[0, 1, 2].map((i) => {
                const isBlue = i === 0;
                const isHl = local.pr1AStripAnim === i || (local.pr1AStripAnim === 10 && isBlue);
                return `
                  <rect id="pr1-a-s${i}" x="${6 + i * 28}" y="6" width="28" height="84"
                    fill="${isBlue ? '#3B82F6' : (isHl ? '#FEF3C7' : '#F8F3E6')}"
                    stroke="${isHl ? '#F59E0B' : '#1E3557'}"
                    stroke-width="${isHl ? 2.8 : 1.6}"/>
                `;
              }).join('')}
            </svg>
            <div class="f1-pr1-check-row">
              <span class="f1-pr1-checkbox" aria-hidden="true">${picks.includes('甲') ? '✓' : ''}</span>
              <span>甲</span>
            </div>
            <div class="f1-pr1-badge-slot" id="pr1-badge-甲">
              ${aDone ? `<span class="f1-pr1-res-badge is-ok f1-fade-in">✓ ${renderFracDisplay(1, 3, { size: 'xs' })}</span>` : ''}
            </div>
          </div>

          <!-- CARD 乙: Equilateral triangle (2 horizontal lines only before verify; 9-triangle subdivision drawn smoothly in verify) -->
          <div class="${cardCls('乙')}" id="pr1-card-乙" data-m="乙" role="checkbox" aria-checked="${picks.includes('乙')}" tabindex="0">
            <svg class="f1-pr1-svg" viewBox="0 0 96 96" role="img" aria-label="图乙：等边三角形横切3层，顶部小三角形涂蓝">
              <polygon points="${poly([T, L, R])}" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.6"/>
              <!-- 3 unequal band highlights (for pr1_v2a) -->
              ${triBands.map((pts, bIdx) => `
                <polygon id="pr1-b-band-${bIdx}" points="${pts}"
                  fill="${bIdx === 0 ? '#3B82F6' : (local.pr1BBandAnim === bIdx ? '#FEF3C7' : 'transparent')}"
                  stroke="${local.pr1BBandAnim === bIdx ? '#F59E0B' : 'none'}"
                  stroke-width="${local.pr1BBandAnim === bIdx ? 2.4 : 0}"/>
              `).join('')}

              <!-- 9 congruent small equilateral sub-triangles highlights (for pr1_v2c) -->
              ${subTris.map((pts, sIdx) => `
                <polygon id="pr1-b-sub-${sIdx}" points="${pts}"
                  fill="${sIdx === 0 ? '#3B82F6' : (local.pr1BSubTriAnim === sIdx ? '#FDE68A' : 'transparent')}"
                  stroke="${local.pr1BSubTriAnim === sIdx || (local.pr1BTopHlAnim && sIdx === 0) ? '#F59E0B' : 'none'}"
                  stroke-width="${local.pr1BSubTriAnim === sIdx || (local.pr1BTopHlAnim && sIdx === 0) ? 2.4 : 0}"/>
              `).join('')}

              <!-- Progressive 2-stage diagonal subdivision lines (ALWAYS in DOM for reliable iOS/WeChat CSS transitions!) -->
              <!-- Stage 1 (middle row): p10->p11 and p01->p11 -->
              <!-- Stage 2 (bottom row): p20->p21, p11->p21, p11->p12, p02->p12 -->
              <g id="pr1-b-grid" stroke="#1E4E8C" stroke-width="1.35">
                <line class="f1-tri-sub-line ${bGridStage >= 1 ? 'is-drawn' : ''}" data-tri-row="mid" x1="${p10[0].toFixed(2)}" y1="${p10[1].toFixed(2)}" x2="${p11[0].toFixed(2)}" y2="${p11[1].toFixed(2)}"/>
                <line class="f1-tri-sub-line ${bGridStage >= 1 ? 'is-drawn' : ''}" data-tri-row="mid" style="transition-delay:0.18s" x1="${p01[0].toFixed(2)}" y1="${p01[1].toFixed(2)}" x2="${p11[0].toFixed(2)}" y2="${p11[1].toFixed(2)}"/>
                <line class="f1-tri-sub-line ${bGridStage >= 2 ? 'is-drawn' : ''}" data-tri-row="bot" x1="${p20[0].toFixed(2)}" y1="${p20[1].toFixed(2)}" x2="${p21[0].toFixed(2)}" y2="${p21[1].toFixed(2)}"/>
                <line class="f1-tri-sub-line ${bGridStage >= 2 ? 'is-drawn' : ''}" data-tri-row="bot" style="transition-delay:0.12s" x1="${p11[0].toFixed(2)}" y1="${p11[1].toFixed(2)}" x2="${p21[0].toFixed(2)}" y2="${p21[1].toFixed(2)}"/>
                <line class="f1-tri-sub-line ${bGridStage >= 2 ? 'is-drawn' : ''}" data-tri-row="bot" style="transition-delay:0.24s" x1="${p11[0].toFixed(2)}" y1="${p11[1].toFixed(2)}" x2="${p12[0].toFixed(2)}" y2="${p12[1].toFixed(2)}"/>
                <line class="f1-tri-sub-line ${bGridStage >= 2 ? 'is-drawn' : ''}" data-tri-row="bot" style="transition-delay:0.36s" x1="${p02[0].toFixed(2)}" y1="${p02[1].toFixed(2)}" x2="${p12[0].toFixed(2)}" y2="${p12[1].toFixed(2)}"/>
              </g>

              <!-- Original 2 horizontal lines & outer triangle border ALWAYS preserved -->
              <line x1="${p10[0].toFixed(2)}" y1="${p10[1].toFixed(2)}" x2="${p01[0].toFixed(2)}" y2="${p01[1].toFixed(2)}" stroke="#1E3557" stroke-width="1.7"/>
              <line x1="${p20[0].toFixed(2)}" y1="${p20[1].toFixed(2)}" x2="${p02[0].toFixed(2)}" y2="${p02[1].toFixed(2)}" stroke="#1E3557" stroke-width="1.7"/>
              <polygon points="${poly([T, L, R])}" fill="none" stroke="#1E3557" stroke-width="1.7"/>
              <!-- Top blue triangle gold highlight ring on pr1_v2d -->
              <polygon id="pr1-b-top-ring" points="${poly([T, p10, p01])}" fill="none" stroke="#F59E0B" stroke-width="2.6" style="opacity:${local.pr1BTopHlAnim ? 1 : 0};transition:opacity 0.25s ease;"/>
            </svg>
            <div class="f1-pr1-check-row">
              <span class="f1-pr1-checkbox" aria-hidden="true">${picks.includes('乙') ? '✓' : ''}</span>
              <span>乙</span>
            </div>
            <div class="f1-pr1-badge-slot" id="pr1-badge-乙">
              ${bDone ? `<span class="f1-pr1-res-badge is-no f1-fade-in">✕ ${renderFracDisplay(1, 9, { size: 'xs' })}</span>` : ''}
            </div>
          </div>

          <!-- CARD 丙: Circle r=42 split into 3 exact 120° sectors + smooth rotating translucent overlay -->
          <div class="${cardCls('丙')}" id="pr1-card-丙" data-m="丙" role="checkbox" aria-checked="${picks.includes('丙')}" tabindex="0">
            <svg class="f1-pr1-svg" viewBox="0 0 96 96" role="img" aria-label="图丙：圆形平均分成3份，蓝色占1份">
              <path id="pr1-c-s0" d="${svgSectorPath(48, 48, 42, -90, 30)}" fill="#3B82F6" stroke="${local.pr1CHlOrigAnim ? '#F59E0B' : '#1E3557'}" stroke-width="${local.pr1CHlOrigAnim ? 2.6 : 1.6}"/>
              <path d="${svgSectorPath(48, 48, 42, 30, 150)}" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.6"/>
              <path d="${svgSectorPath(48, 48, 42, 150, 270)}" fill="#F8F3E6" stroke="#1E3557" stroke-width="1.6"/>
              <!-- Smoothly rotating translucent blue comparison sector (rotates +120° then +240° around (48,48)) -->
              <g id="pr1-c-rot" class="f1-pr1-rot-sector" style="opacity:${local.pr1CRotShowAnim ? 1 : 0};transform:rotate(${local.pr1CRotDegAnim}deg);">
                <path d="${svgSectorPath(48, 48, 42, -90, 30)}" fill="rgba(59,130,246,0.55)" stroke="#1D4ED8" stroke-width="2.2"/>
              </g>
            </svg>
            <div class="f1-pr1-check-row">
              <span class="f1-pr1-checkbox" aria-hidden="true">${picks.includes('丙') ? '✓' : ''}</span>
              <span>丙</span>
            </div>
            <div class="f1-pr1-badge-slot" id="pr1-badge-丙">
              ${cDone ? `<span class="f1-pr1-res-badge is-ok f1-fade-in">✓ ${renderFracDisplay(1, 3, { size: 'xs' })}</span>` : ''}
            </div>
          </div>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    // Smooth IN-PLACE DOM updater for PR1 sequential animations (keeps SVG nodes intact for 60fps CSS transitions!)
    const syncPr1InPlace = () => {
      ['甲', '乙', '丙'].forEach((opt) => {
        const card = container.querySelector(`#pr1-card-${opt}`);
        if (!card) return;
        card.classList.toggle('is-verifying-now', local.pr1ActiveCardAnim === opt);
        if (opt === '甲') card.classList.toggle('is-verified-ok', local.pr1ADone);
        if (opt === '乙') card.classList.toggle('is-verified-no', local.pr1BDone);
        if (opt === '丙') card.classList.toggle('is-verified-ok', local.pr1CDone);
      });

      // 甲 strips
      [0, 1, 2].forEach((i) => {
        const r = container.querySelector(`#pr1-a-s${i}`);
        if (!r) return;
        const isBlue = i === 0;
        const isHl = local.pr1AStripAnim === i || (local.pr1AStripAnim === 10 && isBlue);
        r.setAttribute('fill', isBlue ? '#3B82F6' : (isHl ? '#FEF3C7' : '#F8F3E6'));
        r.setAttribute('stroke', isHl ? '#F59E0B' : '#1E3557');
        r.setAttribute('stroke-width', isHl ? '2.8' : '1.6');
      });
      const badgeA = container.querySelector('#pr1-badge-甲');
      if (badgeA && local.pr1ADone && !badgeA.children.length) {
        badgeA.innerHTML = `<span class="f1-pr1-res-badge is-ok f1-fade-in">✓ ${renderFracDisplay(1, 3, { size: 'xs' })}</span>`;
      } else if (badgeA && !local.pr1ADone) {
        badgeA.innerHTML = '';
      }

      // 乙 bands, grid, 9 sub-triangles, top highlight
      [0, 1, 2].forEach((bIdx) => {
        const el = container.querySelector(`#pr1-b-band-${bIdx}`);
        if (!el) return;
        const isHl = local.pr1BBandAnim === bIdx;
        el.setAttribute('fill', bIdx === 0 ? '#3B82F6' : (isHl ? '#FEF3C7' : 'transparent'));
        el.setAttribute('stroke', isHl ? '#F59E0B' : 'none');
        el.setAttribute('stroke-width', isHl ? '2.4' : '0');
      });
      const gridEl = container.querySelector('#pr1-b-grid');
      if (gridEl) {
        gridEl.querySelectorAll('[data-tri-row="mid"]').forEach((ln) => {
          ln.classList.toggle('is-drawn', local.pr1BGridStage >= 1);
        });
        gridEl.querySelectorAll('[data-tri-row="bot"]').forEach((ln) => {
          ln.classList.toggle('is-drawn', local.pr1BGridStage >= 2);
        });
      }
      for (let sIdx = 0; sIdx < 9; sIdx++) {
        const el = container.querySelector(`#pr1-b-sub-${sIdx}`);
        if (!el) continue;
        const isHl = local.pr1BSubTriAnim === sIdx;
        el.setAttribute('fill', sIdx === 0 ? '#3B82F6' : (isHl ? '#FDE68A' : 'transparent'));
        el.setAttribute('stroke', isHl ? '#F59E0B' : 'none');
        el.setAttribute('stroke-width', isHl ? '2.2' : '0');
      }
      const topRing = container.querySelector('#pr1-b-top-ring');
      if (topRing) topRing.style.opacity = local.pr1BTopHlAnim ? '1' : '0';
      const badgeB = container.querySelector('#pr1-badge-乙');
      if (badgeB && local.pr1BDone && !badgeB.children.length) {
        badgeB.innerHTML = `<span class="f1-pr1-res-badge is-no f1-fade-in">✕ ${renderFracDisplay(1, 9, { size: 'xs' })}</span>`;
      } else if (badgeB && !local.pr1BDone) {
        badgeB.innerHTML = '';
      }

      // 丙 rotating translucent overlay & original sector highlight
      const rotG = container.querySelector('#pr1-c-rot');
      if (rotG) {
        rotG.style.opacity = local.pr1CRotShowAnim ? '1' : '0';
        rotG.style.transform = `rotate(${local.pr1CRotDegAnim}deg)`;
      }
      const cs0 = container.querySelector('#pr1-c-s0');
      if (cs0) {
        cs0.setAttribute('stroke', local.pr1CHlOrigAnim ? '#F59E0B' : '#1E3557');
        cs0.setAttribute('stroke-width', local.pr1CHlOrigAnim ? '2.8' : '1.6');
      }
      const badgeC = container.querySelector('#pr1-badge-丙');
      if (badgeC && local.pr1CDone && !badgeC.children.length) {
        badgeC.innerHTML = `<span class="f1-pr1-res-badge is-ok f1-fade-in">✓ ${renderFracDisplay(1, 3, { size: 'xs' })}</span>`;
      } else if (badgeC && !local.pr1CDone) {
        badgeC.innerHTML = '';
      }
    };

    const toggleOpt = (opt) => {
      if (locked) return;
      audio.tap();
      const idx = local.pr1Picks.indexOf(opt);
      if (idx >= 0) local.pr1Picks.splice(idx, 1);
      else local.pr1Picks.push(opt);
      local.feedback = null;
      render();
    };

    mainEl.querySelectorAll('[data-m]').forEach((card) => {
      card.addEventListener('click', () => toggleOpt(card.dataset.m));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleOpt(card.dataset.m);
        }
      });
    });

    const resetPr1Anim = () => {
      local.pr1ActiveCardAnim = '';
      local.pr1AStripAnim = -1;
      local.pr1ADone = false;
      local.pr1BBandAnim = -1;
      local.pr1BGridStage = 0;
      local.pr1BShowGrid = false;
      local.pr1BSubTriAnim = -1;
      local.pr1BTopHlAnim = false;
      local.pr1BDone = false;
      local.pr1CRotShowAnim = false;
      local.pr1CRotDegAnim = 0;
      local.pr1CHlOrigAnim = false;
      local.pr1CDone = false;
    };

    const startVerify = (isReplay = false) => {
      resetPr1Anim();
      render();
      runMandatoryVerification({
        stepIdx: 5,
        stepKey,
        isReplay,
        cues: [
          // ONE single seamless MP3 pr1_full (35.88s): 甲 -> 乙(原图→中层分割→底层分割→9等分→1/9保留) -> 丙(旋转重合→1/3) -> 总结
          cueObj('pr1_full', {
            postHoldMs: 280,
            onEnter: () => {
              local.pr1ActiveCardAnim = '甲';
              local.pr1AStripAnim = 0;
              syncPr1InPlace();
            },
            subCues: [
              // 1. 甲 (0.10..5.12s)
              { atSec: 0.62, fn: () => { local.pr1AStripAnim = 1; syncPr1InPlace(); } },
              { atSec: 1.12, fn: () => { local.pr1AStripAnim = 2; syncPr1InPlace(); } },
              { atSec: 1.94, fn: () => { local.pr1AStripAnim = 10; syncPr1InPlace(); } },
              { atSec: 4.35, fn: () => { local.pr1ADone = true; syncPr1InPlace(); } },

              // 2. 乙 (5.65..19.27s): 原图观察 (5.65..9.35s) -> 中层分割 (9.95s) -> 底层分割 (11.05s) -> 9小三角形依次亮 (13.10..15.35s) -> 1/9保留 (18.55s)
              {
                atSec: 5.64,
                fn: () => {
                  local.pr1AStripAnim = -1;
                  local.pr1ActiveCardAnim = '乙';
                  local.pr1BBandAnim = 0;
                  syncPr1InPlace();
                }
              },
              { atSec: 6.42, fn: () => { local.pr1BBandAnim = 1; syncPr1InPlace(); } },
              { atSec: 7.10, fn: () => { local.pr1BBandAnim = 2; syncPr1InPlace(); } },
              {
                atSec: 9.88,
                fn: () => {
                  local.pr1BBandAnim = -1;
                  local.pr1BGridStage = 1; // Middle-row subdivision lines draw first!
                  local.pr1BShowGrid = true;
                  syncPr1InPlace();
                }
              },
              {
                atSec: 11.00,
                fn: () => {
                  local.pr1BGridStage = 2; // Bottom-row subdivision lines draw smoothly -> 9 equal small triangles!
                  syncPr1InPlace();
                }
              },
              // Count all 9 congruent small equilateral triangles sequentially during "现在一共有9个一样大的小三角形" (13.08..15.6s)
              ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((sIdx) => ({
                atSec: 13.15 + sIdx * 0.24,
                fn: () => { local.pr1BSubTriAnim = sIdx; syncPr1InPlace(); }
              })),
              // "蓝色部分占其中1份，所以是九分之一" (16.12..19.27s)
              {
                atSec: 16.12,
                fn: () => {
                  local.pr1BSubTriAnim = -1;
                  local.pr1BTopHlAnim = true;
                  syncPr1InPlace();
                }
              },
              { atSec: 18.52, fn: () => { local.pr1BDone = true; syncPr1InPlace(); } },

              // 3. 丙 (19.80..26.72s) — 乙's 9-triangle subdivision & ✕ 1/9 stay permanently visible!
              {
                atSec: 19.80,
                fn: () => {
                  local.pr1BTopHlAnim = false;
                  local.pr1ActiveCardAnim = '丙';
                  syncPr1InPlace();
                }
              },
              { atSec: 21.36, fn: () => { local.pr1CRotShowAnim = true; local.pr1CRotDegAnim = 0; syncPr1InPlace(); } },
              { atSec: 21.62, fn: () => { local.pr1CRotDegAnim = 120; syncPr1InPlace(); } },
              { atSec: 22.58, fn: () => { local.pr1CRotDegAnim = 240; syncPr1InPlace(); } },
              { atSec: 23.40, fn: () => { local.pr1CRotShowAnim = false; local.pr1CHlOrigAnim = true; syncPr1InPlace(); } },
              { atSec: 25.95, fn: () => { local.pr1CDone = true; syncPr1InPlace(); } },

              // 4. Summary across all 3 verified shapes (27.25..35.88s)
              {
                atSec: 27.24,
                fn: () => {
                  local.pr1CHlOrigAnim = false;
                  local.pr1ActiveCardAnim = '';
                  syncPr1InPlace();
                }
              }
            ]
          })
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
        local.feedback = { ok: true, head: '回答正确！', msg: '' };
        if (local.explained[stepKey]) {
          local.pr1ADone = true;
          local.pr1BGridStage = 2;
          local.pr1BShowGrid = true;
          local.pr1BDone = true;
          local.pr1CDone = true;
          finalizeStepDone(5);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(5, false);
        const msg = s.has('乙')
          ? '乙分成的3个部分不一样大哦，调整一下选择再检查'
          : '再找找还有哪个图形平均分成了3份，直接点击调整';
        local.feedback = { ok: false, head: '再仔细看看', msg };
        render();
      }
    };

    bindVoiceControls(mainEl);
    // Clean footer: on wrong answer, keep 检查 directly usable after adjusting picks (never block graphics!)
    footerEl.className = 'duo-footer f1-minimal-footer';
    const ok = Boolean(local.feedback?.ok);
    const mustWait = ok && !local.explained[stepKey];
    if (ok) {
      const blockedWait = mustWait && local.narrationMode === 'blocked';
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${blockedWait ? 'is-ready' : (mustWait ? 'is-disabled' : 'is-ok')}" id="btn-duo-next" type="button" ${mustWait && !blockedWait ? 'disabled' : ''}>
            ${blockedWait ? '▶ 点击播放讲解' : (mustWait ? '正在讲解，请观察动画…' : '继续')}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && blockedWait) {
        btn.addEventListener('click', () => { audio.tap(); narrationSync.retryBlockedPlay(); });
      } else if (btn && !mustWait) {
        btn.addEventListener('click', () => {
          audio.tap();
          session.advanceNext();
        });
      }
    } else {
      const ready = picks.length > 0;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-check');
      if (btn && ready) {
        btn.addEventListener('click', () => {
          if (local.narrationActive) return;
          doCheck();
        });
      }
    }
  }

  /* ==========================================================================
     STEP 6 — ③ 做练习 2/3｜舞台灯光设计师 ★★（逆向思考升级版）
     题干要求：熄灭部分占 3/8，其余点亮（即 5 亮 3 灭，不限位置）
     直接点击灯环点亮/熄灭，无编号、无额外按钮；保留孩子自己的灯光布局
     ========================================================================== */
  function renderStep6(mainEl, footerEl) {
    const stepKey = 'pr2';
    const locked = Boolean(local.feedback?.ok);
    const selSet = new Set(local.pr2Selected);
    const litCount = selSet.size;
    const unlitCount = 8 - litCount;
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const vStage = doneFinal ? 4 : (local.pr2VerifyAnimStage || 0);

    if (state.soundEnabled) {
      narrationSync.preload([T07_L1_AUDIO.pr2_rev_full?.url]);
    }

    const cx = 160, cy = 128, R = 90, r = 46;
    const glowIntensity = Math.min(1, litCount / 5);

    const showVoicePill = locked || local.narrationActive || local.narrationMode === 'blocked';
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const statusChipHtml = locked
      ? `<span class="f1-ok-chip">✓ 回答正确！</span>`
      : (local.feedback && !local.feedback.ok
        ? `<span class="f1-wrong-chip">现在熄灭了 ${unlitCount} 个区域，需要熄灭 3 个、其余点亮</span>`
        : `<span class="f1-stage-hint-chip">直接点击灯环调整亮灭</span>`);

    // 8 crisp radial divider lines on top so LED glow NEVER blurs sector boundaries
    const dividerLines = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const rad = ((-90 + i * 45) * Math.PI) / 180;
      const x1 = cx + r * Math.cos(rad);
      const y1 = cy + r * Math.sin(rad);
      const x2 = cx + R * Math.cos(rad);
      const y2 = cy + R * Math.sin(rad);
      return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#0B1324" stroke-width="2.4" pointer-events="none"/>`;
    }).join('');

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">舞台环形灯有8个一样大的发光区域。导演要求熄灭的部分占整个发光圆环的八分之三，其余区域全部点亮。请调整灯光。</h1>

      <div class="f1-stage-card f1-pr2-stage">
        <div class="f1-stage-mini-bar">
          ${statusChipHtml}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制" style="visibility:${showVoicePill ? 'visible' : 'hidden'};">
            ${voicePillInner}
          </button>
        </div>

        <div class="f1-pr2-theater-wrap">
          ${!locked && !local.pr2Touched ? `<div class="f1-pr2-tip f1-fade-in">点击灯环，可以点亮或熄灭。</div>` : ''}
          <svg id="pr2-svg" class="f1-svg" viewBox="0 0 320 264" role="img" aria-label="吊挂在深蓝舞台幕布前的8等分LED环形灯">
            <defs>
              <linearGradient id="pr2CurtainBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#081122"/>
                <stop offset="55%" stop-color="#10203E"/>
                <stop offset="100%" stop-color="#091326"/>
              </linearGradient>
              <radialGradient id="pr2BackdropAmbient" cx="50%" cy="48%" r="48%">
                <stop offset="0%" stop-color="#38BDF8" stop-opacity="${(0.30 * glowIntensity).toFixed(2)}"/>
                <stop offset="65%" stop-color="#1D4ED8" stop-opacity="${(0.12 * glowIntensity).toFixed(2)}"/>
                <stop offset="100%" stop-color="#0A1428" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="pr2FloorGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#67E8F9" stop-opacity="${(0.36 * glowIntensity).toFixed(2)}"/>
                <stop offset="100%" stop-color="#1E3A8A" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="pr2MetalBezel" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#334155"/>
                <stop offset="50%" stop-color="#1E293B"/>
                <stop offset="100%" stop-color="#0F172A"/>
              </linearGradient>
              <radialGradient id="pr2DiffuserOff" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stop-color="#526076"/>
                <stop offset="100%" stop-color="#364155"/>
              </radialGradient>
              <radialGradient id="pr2DiffuserLit" cx="50%" cy="50%" r="58%">
                <stop offset="0%" stop-color="#CFFAFE"/>
                <stop offset="44%" stop-color="#38BDF8"/>
                <stop offset="100%" stop-color="#0284C7"/>
              </radialGradient>
              <filter id="pr2SoftHalo" x="-22%" y="-22%" width="144%" height="144%">
                <feGaussianBlur stdDeviation="5.5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            <!-- Layer 1: Deep blue theatrical stage curtain + subtle vertical folds -->
            <rect x="0" y="0" width="320" height="236" fill="url(#pr2CurtainBg)"/>
            ${[18, 52, 88, 124, 160, 196, 232, 268, 302].map((fx, idx) => `
              <rect x="${fx - 12}" y="0" width="24" height="236" fill="${idx % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)'}"/>
            `).join('')}

            <!-- Ambient cyan-blue light wash on stage curtain proportional to lit sectors -->
            <circle cx="${cx}" cy="${cy}" r="142" fill="url(#pr2BackdropAmbient)"/>

            <!-- Layer 2: Stage floor with soft ambient reflection -->
            <polygon points="0,234 320,234 320,264 0,264" fill="#0B1528"/>
            <line x1="0" y1="234" x2="320" y2="234" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>
            <ellipse cx="${cx}" cy="248" rx="116" ry="12" fill="url(#pr2FloorGlow)"/>

            <!-- Layer 3: Overhead stage rig bar & 2 steel suspension cables -->
            <rect x="24" y="6" width="272" height="7" rx="3" fill="#1E293B" stroke="#475569" stroke-width="1"/>
            <line x1="116" y1="13" x2="116" y2="48" stroke="#64748B" stroke-width="1.6"/>
            <line x1="204" y1="13" x2="204" y2="48" stroke="#64748B" stroke-width="1.6"/>
            <circle cx="116" cy="48" r="2.6" fill="#94A3B8"/>
            <circle cx="204" cy="48" r="2.6" fill="#94A3B8"/>

            <!-- Layer 4: Outer metallic housing ring (HOLLOW center — curtain shows cleanly through center!) -->
            <path d="${svgAnnularSectorPath(cx, cy, R + 7, r - 6, -90, 90)} ${svgAnnularSectorPath(cx, cy, R + 7, r - 6, 90, 270)}"
              fill="url(#pr2MetalBezel)" fill-rule="evenodd" stroke="#475569" stroke-width="1.2"/>

            <!-- Soft glow layer BEHIND dividers for lit sectors (intensifies cleanly during vStage === 3!) -->
            <g id="pr2-halo-group" filter="url(#pr2SoftHalo)" pointer-events="none">
              ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                if (!selSet.has(i)) return '';
                const a0 = -90 + i * 45;
                return `<path data-halo="${i}" d="${svgAnnularSectorPath(cx, cy, R - 1, r + 1, a0, a0 + 45)}" fill="#38BDF8" opacity="${vStage >= 3 ? '0.96' : '0.66'}"/>`;
              }).join('')}
            </g>

            <!-- Layer 5: 8 strictly equal 45° independent interactive frosted LED diffusers (NO numbers!) -->
            ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a0 = -90 + i * 45;
              const isLit = selSet.has(i);
              return `
                <path class="f1-pr2-sector" data-sector="${i}" d="${svgAnnularSectorPath(cx, cy, R, r, a0, a0 + 45)}"
                  fill="${isLit ? 'url(#pr2DiffuserLit)' : 'url(#pr2DiffuserOff)'}"
                  style="cursor:${locked ? 'default' : 'pointer'};"/>
              `;
            }).join('')}

            <!-- Layer 6: Crisp dark metallic hairline sector boundaries ON TOP (glow never blurs edges!) -->
            ${dividerLines}

            <!-- Unlit 3-sector amber outline highlight during vStage === 2 (NEVER turns unlit sectors on!) -->
            <g id="pr2-unlit-hl" pointer-events="none" style="opacity:${vStage === 2 ? 1 : 0};transition:opacity 0.28s ease;">
              ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                if (selSet.has(i)) return '';
                const a0 = -90 + i * 45;
                return `<path d="${svgAnnularSectorPath(cx, cy, R - 1.5, r + 1.5, a0 + 0.8, a0 + 44.2)}" fill="none" stroke="#FBBF24" stroke-width="3"/>`;
              }).join('')}
            </g>

            <!-- Lit 5-sector bright cyan outline sheen during vStage === 3 -->
            <g id="pr2-lit-hl" pointer-events="none" style="opacity:${vStage === 3 ? 1 : 0};transition:opacity 0.28s ease;">
              ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                if (!selSet.has(i)) return '';
                const a0 = -90 + i * 45;
                return `<path d="${svgAnnularSectorPath(cx, cy, R - 1.5, r + 1.5, a0 + 0.8, a0 + 44.2)}" fill="none" stroke="#E0F2FE" stroke-width="2.6"/>`;
              }).join('')}
            </g>

            <!-- Outer/inner structural rims (glow gold during vStage 1 and 4!) -->
            <circle id="pr2-rim-out" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${vStage === 1 || vStage === 4 ? '#F59E0B' : '#0B1324'}" stroke-width="${vStage === 1 || vStage === 4 ? 3 : 2.2}" pointer-events="none"/>
            <circle id="pr2-rim-in" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${vStage === 1 || vStage === 4 ? '#F59E0B' : '#0B1324'}" stroke-width="${vStage === 1 || vStage === 4 ? 2.8 : 2.2}" pointer-events="none"/>
            <circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="none" stroke="#334155" stroke-width="1.2" pointer-events="none"/>
            <circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="none" stroke="#334155" stroke-width="1.2" pointer-events="none"/>
          </svg>
        </div>

        <div class="f1-pr2-stat-pair">
          <div class="f1-pr2-stat-chip ${vStage === 2 ? 'is-hl-off' : ''}" id="pr2-chip-off">
            <span>未点亮 <strong class="num-font">${unlitCount}</strong> 个</span>
            <span id="pr2-frac-off" style="display:${locked && vStage >= 2 ? 'inline-flex' : 'none'};align-items:center;gap:4px;">→ ${renderFracDisplay(3, 8, { size: 'sm' })}</span>
          </div>
          <div class="f1-pr2-stat-chip ${vStage === 3 ? 'is-hl-on' : ''}" id="pr2-chip-on">
            <span>已点亮 <strong class="num-font" style="color:#0284C7;">${litCount}</strong> 个</span>
            <span id="pr2-frac-on" style="display:${locked && vStage >= 3 ? 'inline-flex' : 'none'};align-items:center;gap:4px;">→ ${renderFracDisplay(5, 8, { size: 'sm' })}</span>
          </div>
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>
    `;

    // Smooth IN-PLACE updater for PR2 verification (NEVER touches child's lighting pattern!)
    const syncPr2InPlace = () => {
      const s = local.pr2VerifyAnimStage || 0;
      const unlitHl = container.querySelector('#pr2-unlit-hl');
      const litHl = container.querySelector('#pr2-lit-hl');
      const rimOut = container.querySelector('#pr2-rim-out');
      const rimIn = container.querySelector('#pr2-rim-in');
      if (unlitHl) unlitHl.style.opacity = s === 2 ? '1' : '0';
      if (litHl) litHl.style.opacity = s === 3 ? '1' : '0';
      if (rimOut) {
        rimOut.setAttribute('stroke', s === 1 || s === 4 ? '#F59E0B' : '#0B1324');
        rimOut.setAttribute('stroke-width', s === 1 || s === 4 ? '3' : '2.2');
      }
      if (rimIn) {
        rimIn.setAttribute('stroke', s === 1 || s === 4 ? '#F59E0B' : '#0B1324');
        rimIn.setAttribute('stroke-width', s === 1 || s === 4 ? '2.8' : '2.2');
      }
      container.querySelectorAll('#pr2-halo-group [data-halo]').forEach((el) => {
        el.setAttribute('opacity', s >= 3 ? '0.96' : '0.66');
      });
      container.querySelector('#pr2-chip-off')?.classList.toggle('is-hl-off', s === 2);
      container.querySelector('#pr2-chip-on')?.classList.toggle('is-hl-on', s === 3);
      const fOff = container.querySelector('#pr2-frac-off');
      const fOn = container.querySelector('#pr2-frac-on');
      if (fOff) fOff.style.display = s >= 2 ? 'inline-flex' : 'none';
      if (fOn) fOn.style.display = s >= 3 ? 'inline-flex' : 'none';
    };

    mainEl.querySelectorAll('[data-sector]').forEach((el) => {
      el.addEventListener('click', () => {
        if (locked) return;
        audio.tap();
        local.pr2Touched = true;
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
          // ONE single seamless MP3 pr2_rev_full (12.38s):
          // "整个发光圆环被平均分成了8份(0.10..2.80)，其中3份没有点亮，是八分之三(3.12..5.55)；
          //  剩下5份已经点亮，是八分之五(5.90..8.55)。它们合起来，正好是一个完整的圆环(9.15..11.90)。"
          cueObj('pr2_rev_full', {
            postHoldMs: 360,
            onEnter: () => { local.pr2VerifyAnimStage = 1; syncPr2InPlace(); },
            subCues: [
              { atSec: 3.10, fn: () => { local.pr2VerifyAnimStage = 2; syncPr2InPlace(); } },
              { atSec: 5.88, fn: () => { local.pr2VerifyAnimStage = 3; syncPr2InPlace(); } },
              { atSec: 9.15, fn: () => { local.pr2VerifyAnimStage = 4; syncPr2InPlace(); } }
            ]
          })
        ]
      });
    };
    replayFn = startVerify;

    const doCheck = () => {
      if (litCount === 5 && unlitCount === 3) {
        audio.correct();
        recordFirstAttempt(6, true);
        local.feedback = { ok: true, head: '回答正确！', msg: '' };
        if (local.explained[stepKey]) {
          local.pr2VerifyAnimStage = 4;
          finalizeStepDone(6);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(6, false);
        local.feedback = { ok: false, head: '再调整一下', msg: '' };
        render();
      }
    };

    bindVoiceControls(mainEl);
    footerEl.className = 'duo-footer f1-minimal-footer';
    const ok = Boolean(local.feedback?.ok);
    const mustWait = ok && !local.explained[stepKey];
    if (ok) {
      const blockedWait = mustWait && local.narrationMode === 'blocked';
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${blockedWait ? 'is-ready' : (mustWait ? 'is-disabled' : 'is-ok')}" id="btn-duo-next" type="button" ${mustWait && !blockedWait ? 'disabled' : ''}>
            ${blockedWait ? '▶ 点击播放讲解' : (mustWait ? '正在讲解，请观察动画…' : '继续')}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && blockedWait) {
        btn.addEventListener('click', () => { audio.tap(); narrationSync.retryBlockedPlay(); });
      } else if (btn && !mustWait) {
        btn.addEventListener('click', () => {
          audio.tap();
          session.advanceNext();
        });
      }
    } else {
      const ready = Boolean(local.pr2Touched);
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-check');
      if (btn && ready) {
        btn.addEventListener('click', () => {
          if (local.narrationActive) return;
          doCheck();
        });
      }
    }
  }

  /* ==========================================================================
     STEP 7 — ③ 做练习 3/3｜藏起来的分数 ★★★
     统一页面结构：题干（上）→ 图形（中，答对后原图补齐8等分）→ 分数填写框（下）→ 检查（底）
     删除：神祇头像文字卡片、底部大面积绿色卡片；统一右上角语音/重听入口
     ========================================================================== */
  function renderStep7(mainEl, footerEl) {
    const stepKey = 'pr3';
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const doneFinal = locked && !local.narrationActive && Boolean(local.explained[stepKey]);
    const lineStage = doneFinal ? 3 : (local.pr3LineStage || 0);
    const hlCell = doneFinal ? -1 : (local.pr3HlCellAnim ?? -1);
    const blueGlow = doneFinal ? true : Boolean(local.pr3BlueGlowAnim);
    const showAns = doneFinal ? true : Boolean(local.pr3ShowAnsAnim);

    if (state.soundEnabled) {
      narrationSync.preload([T07_L1_AUDIO.pr3_full?.url]);
    }

    const showVoicePill = locked || local.narrationActive || local.narrationMode === 'blocked';
    const voicePillInner = local.narrationMode === 'playing'
      ? '<span class="intro-eq-bars" aria-hidden="true"><i></i><i></i><i></i></span><span>正在解说</span>'
      : (local.narrationMode === 'blocked'
        ? '<span>▶ 点击播放讲解</span>'
        : ((local.narrationMode === 'silent' || local.narrationMode === 'fallback')
          ? '<span>图示讲解中</span>'
          : '<span>↺ 重听</span>'));
    const showSilentFallback = locked && (local.narrationMode === 'silent' || local.narrationMode === 'fallback') && Boolean(local.narrationSubtitle);

    const statusChipHtml = locked
      ? `<span class="f1-ok-chip">✓ 回答正确！</span>`
      : (local.feedback && !local.feedback.ok
        ? `<span class="f1-wrong-chip">${local.feedback.msg}</span>`
        : `<span class="f1-stage-hint-chip">观察图形，写出分数</span>`);

    // Exact 4u x 2u, u=52 -> W=208, H=104 centered at x0=56, y0=14 in viewBox 0 0 320 132
    const x0 = 56, y0 = 14, u = 52;

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">蓝色部分占整个长方形的几分之几？</h1>

      <div class="f1-stage-card f1-pr3-stage">
        <div class="f1-stage-mini-bar">
          ${statusChipHtml}
          <button class="mj-demeter-bubble-btn f1-voice-pill ${local.narrationMode === 'playing' ? 'is-playing' : ''} ${local.narrationMode === 'blocked' ? 'is-needs-tap' : ''}" id="f1-voice-pill" type="button" aria-label="语音讲解控制" style="visibility:${showVoicePill ? 'visible' : 'hidden'};">
            ${voicePillInner}
          </button>
        </div>

        <div class="cr-canvas-plain">
          <svg class="f1-svg" id="pr3-svg" viewBox="0 0 320 132" role="img" aria-label="藏起来的分数：大长方形中蓝色小正方形占八分之一">
            <!-- Base whole rectangle -->
            <rect x="${x0}" y="${y0}" width="${4 * u}" height="${2 * u}" fill="#F8F3E6" stroke="#1E3557" stroke-width="2"/>

            <!-- 8 equal cell highlight overlays (for sequential counting 1..8) -->
            ${[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
              const r = Math.floor(idx / 4), c = idx % 4;
              const isBlue = r === 1 && c === 2;
              const isHl = hlCell === idx;
              return `
                <rect id="pr3-cell-${idx}" x="${x0 + c * u}" y="${y0 + r * u}" width="${u}" height="${u}"
                  fill="${isBlue ? '#3B82F6' : (isHl ? '#FEF3C7' : 'transparent')}"
                  stroke="${isHl ? '#F59E0B' : 'none'}"
                  stroke-width="${isHl ? 2.6 : 0}"/>
              `;
            }).join('')}

            <!-- Progressive 3 subdivision lines (ALWAYS in DOM for smooth CSS stroke-dashoffset draw!) -->
            <line id="pr3-ln-1" class="f1-pr3-sub-line ${lineStage >= 1 ? 'is-drawn' : ''}" x1="${x0 + u}" y1="${y0}" x2="${x0 + u}" y2="${y0 + 2 * u}" stroke="#1E4E8C" stroke-width="1.6"/>
            <line id="pr3-ln-2" class="f1-pr3-sub-line ${lineStage >= 2 ? 'is-drawn' : ''}" x1="${x0}" y1="${y0 + u}" x2="${x0 + 2 * u}" y2="${y0 + u}" stroke="#1E4E8C" stroke-width="1.6"/>
            <line id="pr3-ln-3" class="f1-pr3-sub-line ${lineStage >= 3 ? 'is-drawn' : ''}" x1="${x0 + 3 * u}" y1="${y0}" x2="${x0 + 3 * u}" y2="${y0 + u}" stroke="#1E4E8C" stroke-width="1.6"/>

            <!-- Original 3 solid lines ALWAYS thicker & preserved -->
            <g id="pr3-orig-lines" stroke="${local.pr3VerifyAnimStage === 1 ? '#D97706' : '#1E3557'}" stroke-width="2.1">
              <line x1="${x0 + 2 * u}" y1="${y0}" x2="${x0 + 2 * u}" y2="${y0 + 2 * u}"/>
              <line x1="${x0 + 2 * u}" y1="${y0 + u}" x2="${x0 + 4 * u}" y2="${y0 + u}"/>
              <line x1="${x0 + 3 * u}" y1="${y0 + u}" x2="${x0 + 3 * u}" y2="${y0 + 2 * u}"/>
              <rect x="${x0}" y="${y0}" width="${4 * u}" height="${2 * u}" fill="none"/>
            </g>

            <!-- Blue unit-square golden highlight ring -->
            <rect id="pr3-blue-ring" x="${x0 + 2 * u}" y="${y0 + u}" width="${u}" height="${u}" fill="none" stroke="#F59E0B" stroke-width="3"
              style="opacity:${blueGlow ? 1 : 0};transition:opacity 0.25s ease;"/>
          </svg>
        </div>

        <div class="f1-pr3-result-row" id="pr3-res-row" style="display:${showAns ? 'flex' : 'none'};">
          <span>平均分成 8 份，蓝色占 1 份 →</span>
          ${renderFracDisplay(1, 8, { size: 'md', hlNum: true, hlDen: true })}
        </div>

        ${showSilentFallback ? `<div class="f1-silent-caption" id="f1-sub-text">${local.narrationSubtitle}</div>` : ''}
      </div>

      <!-- Fraction input card STRICTLY BELOW the graphic! -->
      <div class="f1-pr3-input-card">
        ${renderFracInput('pr3Num', 'pr3Den', local.pr3Num, local.pr3Den, {
          activeKey: local.activeBlankKey,
          locked,
          checked,
          numOk: parsePosInt(local.pr3Num) === 1,
          denOk: parsePosInt(local.pr3Den) === 8
        })}
      </div>

      ${!locked ? renderCollapsibleHint(Boolean(local.hintsOpen[7]), '以蓝色小正方形的大小为标准，想想左边的正方形和右上角的长方形里，各能装下几个这样的小正方形？') : ''}
    `;

    // Smooth IN-PLACE updater for PR3 (keeps SVG lines in DOM so stroke-dashoffset draws smoothly at 60fps!)
    const syncPr3InPlace = () => {
      const origG = container.querySelector('#pr3-orig-lines');
      if (origG) origG.setAttribute('stroke', local.pr3VerifyAnimStage === 1 ? '#D97706' : '#1E3557');
      container.querySelector('#pr3-ln-1')?.classList.toggle('is-drawn', local.pr3LineStage >= 1);
      container.querySelector('#pr3-ln-2')?.classList.toggle('is-drawn', local.pr3LineStage >= 2);
      container.querySelector('#pr3-ln-3')?.classList.toggle('is-drawn', local.pr3LineStage >= 3);
      for (let idx = 0; idx < 8; idx++) {
        const el = container.querySelector(`#pr3-cell-${idx}`);
        if (!el) continue;
        const r = Math.floor(idx / 4), c = idx % 4;
        const isBlue = r === 1 && c === 2;
        const isHl = local.pr3HlCellAnim === idx;
        el.setAttribute('fill', isBlue ? '#3B82F6' : (isHl ? '#FEF3C7' : 'transparent'));
        el.setAttribute('stroke', isHl ? '#F59E0B' : 'none');
        el.setAttribute('stroke-width', isHl ? '2.6' : '0');
      }
      const ring = container.querySelector('#pr3-blue-ring');
      if (ring) ring.style.opacity = local.pr3BlueGlowAnim ? '1' : '0';
      const resRow = container.querySelector('#pr3-res-row');
      if (resRow) resRow.style.display = local.pr3ShowAnsAnim ? 'flex' : 'none';
    };

    container.querySelector('#btn-step-hint')?.addEventListener('click', () => {
      audio.tap();
      local.hintsOpen[7] = true;
      render();
    });

    const resetPr3Anim = () => {
      local.pr3VerifyAnimStage = 0;
      local.pr3LineStage = 0;
      local.pr3HlCellAnim = -1;
      local.pr3BlueGlowAnim = false;
      local.pr3ShowAnsAnim = false;
    };

    const startVerify = (isReplay = false) => {
      resetPr3Anim();
      local.pr3VerifyAnimStage = 1;
      render();
      runMandatoryVerification({
        stepIdx: 7,
        stepKey,
        isReplay,
        cues: [
          // ONE single seamless MP3 pr3_full (14.28s):
          // "这个长方形虽然分成了4块，但每块大小不同。(0.10..3.88) 我们以蓝色小正方形的大小为标准，(4.38..6.90)
          //  把整个长方形进一步平均分成8份。(7.21..10.10) 蓝色部分占其中1份，所以是八分之一。(10.59..13.75)"
          cueObj('pr3_full', {
            postHoldMs: 280,
            onEnter: () => {
              local.pr3VerifyAnimStage = 1;
              syncPr3InPlace();
            },
            subCues: [
              // Highlight blue square as the measuring standard
              {
                atSec: 4.38,
                fn: () => {
                  local.pr3VerifyAnimStage = 2;
                  local.pr3BlueGlowAnim = true;
                  syncPr3InPlace();
                }
              },
              // Progressively draw the 3 new subdivision lines on the SAME rectangle!
              { atSec: 7.20, fn: () => { local.pr3VerifyAnimStage = 3; local.pr3BlueGlowAnim = false; local.pr3LineStage = 1; syncPr3InPlace(); } },
              { atSec: 7.95, fn: () => { local.pr3LineStage = 2; syncPr3InPlace(); } },
              { atSec: 8.65, fn: () => { local.pr3LineStage = 3; syncPr3InPlace(); } },
              // Sequentially highlight all 8 equal small squares (9.20..10.45s)
              ...[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => ({
                atSec: 9.20 + idx * 0.16,
                fn: () => { local.pr3HlCellAnim = idx; syncPr3InPlace(); }
              })),
              // Blue square glows + 1/8 conclusion appears (10.59..13.75s)
              {
                atSec: 10.59,
                fn: () => {
                  local.pr3HlCellAnim = -1;
                  local.pr3BlueGlowAnim = true;
                  syncPr3InPlace();
                }
              },
              {
                atSec: 12.80,
                fn: () => {
                  local.pr3VerifyAnimStage = 4;
                  local.pr3ShowAnsAnim = true;
                  syncPr3InPlace();
                }
              }
            ]
          })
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
        local.feedback = { ok: true, head: '回答正确！', msg: '' };
        if (local.explained[stepKey]) {
          local.pr3VerifyAnimStage = 4;
          local.pr3LineStage = 3;
          local.pr3BlueGlowAnim = true;
          local.pr3ShowAnsAnim = true;
          finalizeStepDone(7);
          render();
        } else {
          startVerify(false);
        }
      } else {
        audio.gentleWrong();
        recordFirstAttempt(7, false);
        const msg = (n === 1 && d === 4)
          ? '这4块大小不同哦，想想整个图形能分成几个蓝色小正方形？'
          : '先找和蓝色一样大的份，再数整个长方形一共有几份';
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

    // Clean footer: on wrong answer allow direct re-edit & 检查 without blocking graphic
    footerEl.className = 'duo-footer f1-minimal-footer';
    const ok = Boolean(local.feedback?.ok);
    const mustWait = ok && !local.explained[stepKey];
    if (ok) {
      const blockedWait = mustWait && local.narrationMode === 'blocked';
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${blockedWait ? 'is-ready' : (mustWait ? 'is-disabled' : 'is-ok')}" id="btn-duo-next" type="button" ${mustWait && !blockedWait ? 'disabled' : ''}>
            ${blockedWait ? '▶ 点击播放讲解' : (mustWait ? '正在讲解，请观察动画…' : '继续')}
          </button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-next');
      if (btn && blockedWait) {
        btn.addEventListener('click', () => { audio.tap(); narrationSync.retryBlockedPlay(); });
      } else if (btn && !mustWait) {
        btn.addEventListener('click', () => {
          audio.tap();
          session.advanceNext(); // triggers onVictory -> enterOutro()
        });
      }
    } else {
      const ready = parsePosInt(local.pr3Num) !== null && parsePosInt(local.pr3Den) !== null;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <button class="duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}" id="btn-duo-check" type="button" ${ready ? '' : 'disabled'}>检查</button>
        </div>
      `;
      const btn = footerEl.querySelector('#btn-duo-check');
      if (btn && ready) {
        btn.addEventListener('click', () => {
          if (local.narrationActive) return;
          doCheck();
        });
      }
    }
  }

  /* ==========================================================================
     OUTRO — 最终课后小结｜四幕可视化数学微动画（单条无缝语音 outro_full.mp3）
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
      finishLabel: '完成本课',
      futures: ['小数', '分数运算', '比例'],
      fullCue: {
        id: 'outro_full',
        text: CUE_TEXT.outro_full,
        audioUrl: T07_L1_AUDIO.outro_full?.url || '',
        dur: T07_L1_AUDIO.outro_full?.dur || 41.3
      },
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
