// Unit 1 · Lesson 1: 小数的意义（一）（二）（三）
// 赫尔墨斯 · 雅典商贸港
// Three-act visual learning module:
//   Act 1: Visual Codex (3 interactive concept cards)
//   Act 2: Hermes Visual Lab (10x10 Mosaic Grid, 5-Col Bronze Abacus w/ Carry-over, Marble Metric Ruler)
//   Act 3: 5-Question Progressive Trial with Built-in Classical Keypad & Step-by-step Visual Explanations

import { audio } from '../audio.js';
import { keypad } from '../keypad.js';
import { PHILOSOPHERS } from '../curriculum.js';

// Helper: Generate crisp SVG 10x10 mosaic preview for cards & quiz questions
function renderStaticMosaicSVG(filledCount, size = 156) {
  const fullCols = Math.floor(filledCount / 10);
  const rem = filledCount % 10;
  let cells = '';
  const pad = 6;
  const gap = 2;
  const cellSize = (size - pad * 2 - gap * 9) / 10;

  for (let col = 0; col < 10; col++) {
    for (let row = 0; row < 10; row++) {
      const x = pad + col * (cellSize + gap);
      const y = pad + row * (cellSize + gap);
      let fill = '#F3ECE0';
      if (col < fullCols) {
        fill = '#254C73'; // Aegean blue full tenths
      } else if (col === fullCols && row < rem) {
        fill = '#C8994A'; // Antique gold single hundredths
      }
      cells += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize.toFixed(1)}" height="${cellSize.toFixed(1)}" rx="2" fill="${fill}" />`;
    }
  }
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="border-radius:10px;background:#101E33;border:1.5px solid #B88940;display:block;">
      ${cells}
    </svg>
  `;
}

// Helper: Generate crisp SVG 10-strip bar (for 0.1 visualization)
function renderTenthBarSVG(filledTenths, width = 260, height = 56) {
  const pad = 5;
  const gap = 3;
  const w = (width - pad * 2 - gap * 9) / 10;
  let rects = '';
  for (let i = 0; i < 10; i++) {
    const x = pad + i * (w + gap);
    const fill = i < filledTenths ? '#254C73' : '#F3ECE0';
    rects += `<rect x="${x.toFixed(1)}" y="${pad}" width="${w.toFixed(1)}" height="${height - pad * 2}" rx="3" fill="${fill}" />`;
  }
  return `
    <svg width="100%" viewBox="0 0 ${width} ${height}" style="max-width:${width}px;border-radius:10px;background:#101E33;border:1.5px solid #B88940;display:block;margin:0 auto;">
      ${rects}
    </svg>
  `;
}

// Helper: Generate crisp SVG Bead Counter snapshot for Q5
function renderStaticAbacusSVG(digits) {
  // digits = [tens, ones, tenths, hundredths]
  const labels = ['十位', '个位', '十分位', '百分位'];
  const xs = [46, 108, 184, 246];
  let rods = '';
  digits.forEach((count, idx) => {
    const x = xs[idx];
    const isDec = idx >= 2;
    rods += `<line x1="${x}" y1="22" x2="${x}" y2="112" stroke="#C8994A" stroke-width="2.5" stroke-linecap="round"/>`;
    for (let b = 0; b < count; b++) {
      const cy = 104 - b * 11;
      const fill = isDec ? '#387B64' : '#D5A858';
      rods += `<rect x="${x - 13}" y="${cy - 4.5}" width="26" height="9" rx="4.5" fill="${fill}" stroke="#FFF5DE" stroke-width="0.7"/>`;
    }
    rods += `<text x="${x}" y="130" text-anchor="middle" fill="#F4E6C9" font-size="11" font-family="sans-serif">${labels[idx]}</text>`;
  });
  return `
    <svg width="292" height="142" viewBox="0 0 292 142" style="max-width:100%;border-radius:14px;background:linear-gradient(180deg,#172B47,#101F35);border:1.5px solid #B88940;display:block;">
      ${rods}
      <circle cx="146" cy="104" r="4.5" fill="#DFBE78"/>
      <text x="146" y="130" text-anchor="middle" fill="#DFBE78" font-size="12" font-weight="700">.</text>
    </svg>
  `;
}

// Helper: Chinese decimal reading
function readDecimalChinese(tens, ones, tenths, hundredths, thousandths) {
  const cn = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  let intPart = '';
  if (tens > 0) {
    intPart = (tens === 1 ? '十' : cn[tens] + '十') + (ones > 0 ? cn[ones] : '');
  } else {
    intPart = cn[ones];
  }
  const decDigits = [tenths, hundredths, thousandths];
  // Keep trailing non-zero up to last non-zero digit
  let lastNonZero = -1;
  for (let i = 2; i >= 0; i--) {
    if (decDigits[i] > 0) { lastNonZero = i; break; }
  }
  if (lastNonZero === -1) return `${intPart}（整数）`;
  const decStr = decDigits.slice(0, lastNonZero + 1).map((d) => cn[d]).join('');
  return `${intPart}点${decStr}`;
}

export const QUIZ_QUESTIONS = [
  {
    id: 'u1-l1-q1',
    type: 'keypad',
    tag: '看图写小数 · 小数的意义（一）',
    stem: '赫尔墨斯把 1 块完整的大理石板平均分成 100 格，下面已镶嵌的部分用小数表示是多少？',
    figureHtml: () => renderStaticMosaicSVG(36, 174),
    placeholder: '点击输入小数',
    unit: '',
    correct: '0.36',
    accepts: ['0.36'],
    steps: [
      '整块石板平均分成 100 格，每一小格代表 1/100，也就是 0.01。',
      '蓝色涂满了 3 整列（30 格 = 0.3），金色还有 6 小格（0.06）。',
      '合起来一共 36 格，写作分数 36/100，写成小数就是 0.36。'
    ]
  },
  {
    id: 'u1-l1-q2',
    type: 'keypad',
    tag: '单位换算避坑 · 小数的意义（二）',
    stem: '雅典神殿的一根青铜标杆长 2 米 8 厘米，如果统一用“米”作单位，写成小数是多少？',
    figureHtml: () => `
      <svg width="290" height="62" viewBox="0 0 290 62" style="max-width:100%;background:#FFFDF8;border:1px solid #D9C8A6;border-radius:12px;">
        <rect x="14" y="20" width="200" height="16" rx="4" fill="#1C3658"/>
        <rect x="216" y="20" width="22" height="16" rx="4" fill="#C8994A"/>
        <text x="114" y="14" text-anchor="middle" fill="#1C3658" font-size="11.5" font-weight="600">整整 2 米</text>
        <text x="234" y="14" text-anchor="middle" fill="#9A6E26" font-size="11.5" font-weight="600">+ 8 厘米</text>
        <text x="145" y="52" text-anchor="middle" fill="#525B6B" font-size="11.5">提示：1 米 = 100 厘米，8 厘米占 1 米的 8/100</text>
      </svg>
    `,
    placeholder: '点击输入数字',
    unit: '米',
    correct: '2.08',
    accepts: ['2.08'],
    steps: [
      '1 米 = 100 厘米，所以 1 厘米 = 0.01 米。',
      '8 厘米 = 8/100 米 = 0.08 米（注意百分位是 8，十分位没有要补 0 占位！）。',
      '2 米 + 0.08 米 = 2.08 米。（如果写成 2.8 米，那就变成 2 米 80 厘米啦！）'
    ]
  },
  {
    id: 'u1-l1-q3',
    type: 'choice',
    tag: '数位与计数单位 · 小数的意义（三）',
    stem: '在小数 5.42 中，数字“2”所在的数位和它表示的意义是？',
    options: [
      { key: 'A', text: '十分位，表示 2 个 0.1' },
      { key: 'B', text: '百分位，表示 2 个 0.01' },
      { key: 'C', text: '千分位，表示 2 个 0.001' },
      { key: 'D', text: '个位，表示 2 个 1' }
    ],
    correct: 'B',
    steps: [
      '从小数点往右数：第一位是十分位（计数单位 0.1），第二位是百分位（计数单位 0.01）。',
      '在 5.42 中，4 在十分位，2 在小数点后第二位，也就是百分位。',
      '所以它表示 2 个 0.01（即 2 个百分之一）。'
    ]
  },
  {
    id: 'u1-l1-q4',
    type: 'choice',
    tag: '小数的性质 · 雅典娜避坑',
    stem: '赫尔墨斯的账本上有 4 个数，哪一个数把“0”去掉后，大小完全不变？',
    options: [
      { key: 'A', text: '3.05' },
      { key: 'B', text: '30.5' },
      { key: 'C', text: '3.50' },
      { key: 'D', text: '0.05' }
    ],
    correct: 'C',
    steps: [
      '小数的性质：小数的“末尾”添上 0 或去掉 0，小数的大小不变。',
      '3.05 的 0 在小数中间，去掉就变成 3.5（变大了）；30.5 的 0 在整数个位，去掉变成 3.5（变小了）。',
      '只有 3.50 的 0 在小数末尾，去掉后是 3.5，和 3.50 大小完全相等！'
    ]
  },
  {
    id: 'u1-l1-q5',
    type: 'keypad',
    tag: '青铜计数器写数 · 综合应用',
    stem: '观察下面雅典青铜计数器上的算珠，用小数写出它表示的数：',
    figureHtml: () => renderStaticAbacusSVG([1, 0, 4, 7]),
    placeholder: '点击输入小数',
    unit: '',
    correct: '10.47',
    accepts: ['10.47'],
    steps: [
      '先看整数部分：十位 1 颗珠、个位 0 颗珠 → 写作 10（个位必须写 0 占位）。',
      '再看小数部分：十分位 4 颗珠、百分位 7 颗珠 → 写作 .47。',
      '合起来这个小数是 10.47（读作：十点四七）。'
    ]
  }
];

export function mountUnit1Lesson1(container, ctx) {
  const { state, onBack, onComplete, onMistake, onOpenMistakes, onToggleSound } = ctx;

  // Lesson local state
  const local = {
    act: 1,            // 1 = Visual Codex, 2 = Interactive Lab, 3 = Quiz
    cardIndex: 0,      // 0..2
    card1Mode: '100',  // '10' | '100' | '1000'
    card2Mode: 'len',  // 'len' | 'mass' | 'coin'
    card3Highlight: 3, // active place value column index
    // Act 2 Lab state
    labTab: 'mosaic',  // 'mosaic' | 'abacus' | 'ruler'
    mosaicCount: 24,   // 0..100
    mosaicMissionIdx: 0,
    mosaicMissions: [
      { target: 36, label: '请帮赫尔墨斯拼出 0.36 块大理石板' },
      { target: 8, label: '进阶挑战：拼出 0.08 块（注意不要拼成 0.8 哦！）' }
    ],
    abacus: [0, 1, 2, 5, 0], // [十位, 个位, 十分位, 百分位, 千分位]
    carryMsg: '点击 + / - 拨动算珠，试着在百分位加到 10 颗观察“满十进一”！',
    rulerCm: 106,      // 0..200 cm
    // Act 3 Quiz state
    qIdx: 0,
    answers: {},       // qIdx -> { value, isCorrect }
    draftValue: '',
    quizFinished: false,
    sessionMistakes: 0
  };

  function render() {
    container.innerHTML = `
      <header class="lesson-topbar">
        <div class="container">
          <div class="lesson-top-row">
            <button class="back-btn" id="btn-back-home" type="button">‹ 星图</button>
            <div class="lesson-top-title">
              <div class="lesson-top-realm">赫尔墨斯 · 雅典商贸港</div>
              <div class="lesson-top-name">第 01 课 · 小数的意义（一~三）</div>
            </div>
            <button class="icon-pill" id="btn-lesson-sound" type="button" aria-label="声音开关">
              ${state.soundEnabled ? '♪ 开' : '♪ 静'}
            </button>
          </div>
          <nav class="act-stepper" aria-label="学习阶段">
            <button class="act-tab ${local.act === 1 ? 'active' : ''}" data-act="1" type="button">
              <span class="act-tab-roman">ACT I</span>秘典图解
            </button>
            <button class="act-tab ${local.act === 2 ? 'active' : ''}" data-act="2" type="button">
              <span class="act-tab-roman">ACT II</span>互动实验台
            </button>
            <button class="act-tab ${local.act === 3 ? 'active' : ''}" data-act="3" type="button">
              <span class="act-tab-roman">ACT III</span>试炼闯关
            </button>
          </nav>
        </div>
      </header>

      <main class="container lesson-stage" id="lesson-stage"></main>
    `;

    container.querySelector('#btn-back-home').addEventListener('click', () => {
      keypad.close();
      onBack();
    });
    container.querySelector('#btn-lesson-sound').addEventListener('click', () => {
      onToggleSound();
      render();
    });
    container.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        keypad.close();
        local.act = Number(btn.dataset.act);
        window.scrollTo({ top: 0, behavior: 'instant' });
        render();
      });
    });

    const stage = container.querySelector('#lesson-stage');
    if (local.act === 1) renderAct1(stage);
    else if (local.act === 2) renderAct2(stage);
    else renderAct3(stage);
  }

  /* ========================================================================
     ACT I: Visual Codex (3 Interactive Visual Cards)
     ======================================================================== */
  function renderAct1(stage) {
    let cardHtml = '';

    if (local.cardIndex === 0) {
      let visualBody = '';
      let formula = '';
      if (local.card1Mode === '10') {
        visualBody = renderTenthBarSVG(3);
        formula = `把“1”平均分成 <strong>10 份</strong> → 3 份 = <span class="num-font">3/10</span> = <strong class="num-font" style="color:#B88940;">0.3</strong>`;
      } else if (local.card1Mode === '100') {
        visualBody = `<div style="display:flex;justify-content:center;">${renderStaticMosaicSVG(27, 152)}</div>`;
        formula = `把“1”平均分成 <strong>100 份</strong> → 27 份 = <span class="num-font">27/100</span> = <strong class="num-font" style="color:#B88940;">0.27</strong>`;
      } else {
        visualBody = `
          <svg width="166" height="134" viewBox="0 0 166 134" style="display:block;margin:0 auto;">
            <!-- Isometric 10x10x10 marble cube representation -->
            <polygon points="83,10 148,40 83,70 18,40" fill="#F2E8D5" stroke="#18304F" stroke-width="1.5"/>
            <polygon points="18,40 83,70 83,124 18,94" fill="#E3D4B7" stroke="#18304F" stroke-width="1.5"/>
            <polygon points="148,40 83,70 83,124 148,94" fill="#C9B694" stroke="#18304F" stroke-width="1.5"/>
            <!-- Highlight 1 tiny 1/1000 golden cube at front corner -->
            <polygon points="83,60 91,64 83,68 75,64" fill="#DFBE78" stroke="#7C561B" stroke-width="1"/>
            <polygon points="75,64 83,68 83,76 75,72" fill="#C6984A" stroke="#7C561B" stroke-width="1"/>
            <polygon points="91,64 83,68 83,76 91,72" fill="#9E732C" stroke="#7C561B" stroke-width="1"/>
            <text x="83" y="132" text-anchor="middle" fill="#525B6B" font-size="11">10×10×10 = 1000 块微立方体</text>
          </svg>
        `;
        formula = `把“1”平均分成 <strong>1000 份</strong> → 1 份 = <span class="num-font">1/1000</span> = <strong class="num-font" style="color:#B88940;">0.001</strong>`;
      }

      cardHtml = `
        <article class="codex-card">
          <div class="codex-pill-row">
            <span class="codex-step-badge">卷一 · 小数的意义（一）</span>
            <span class="num-font" style="font-size:12px;color:#7C8492;">1 / 3</span>
          </div>
          <h2 class="codex-title">小数，就是“切碎的分数”</h2>
          <p class="codex-lead">在雅典商贸港，一块完整的大理石代表“1”。把它平均分成 10 份、100 份、1000 份，就能用一位、两位、三位小数精准表示：</p>
          <div class="visual-stage">
            <div class="segment-switch">
              <button class="seg-btn ${local.card1Mode === '10' ? 'active' : ''}" data-c1="10" type="button">分 10 份 (0.1)</button>
              <button class="seg-btn ${local.card1Mode === '100' ? 'active' : ''}" data-c1="100" type="button">分 100 份 (0.01)</button>
              <button class="seg-btn ${local.card1Mode === '1000' ? 'active' : ''}" data-c1="1000" type="button">分 1000 份 (0.001)</button>
            </div>
            ${visualBody}
            <div class="equation-callout">${formula}</div>
          </div>
          <div class="athena-tip">
            <div class="athena-tip-title">✦ 雅典娜要点笺</div>
            <div class="athena-tip-body">分母是 <strong>10、100、1000</strong> 的分数，直接对应 <strong>一位、两位、三位</strong> 小数：十分之几 → 一位小数，百分之几 → 两位小数，千分之几 → 三位小数。</div>
          </div>
        </article>
      `;
    } else if (local.cardIndex === 1) {
      const modeMap = {
        len: {
          relation: '1 米 = 100 厘米',
          exampleTitle: '神殿立柱高 1 米 5 厘米',
          left: '1 米',
          right: '5 厘米 = 5/100 米 = 0.05 米',
          result: '1.05 米',
          warn: '千万别写成 1.5 米！因为 1.5 米是 1 米 50 厘米，比 1 米 5 厘米高出整整 45 厘米。'
        },
        mass: {
          relation: '1 千克 = 1000 克',
          exampleTitle: '一罐橄榄油重 1 千克 42 克',
          left: '1 千克',
          right: '42 克 = 42/1000 千克 = 0.042 千克',
          result: '1.042 千克',
          warn: '进率是 1000（三位小数），42 只有两位，所以十分位必须补“0”占位，写成 1.042！'
        },
        coin: {
          relation: '1 元 = 10 角 = 100 分',
          exampleTitle: '一枚纪念币值 3 元 6 分',
          left: '3 元',
          right: '0 角 6 分 = 6/100 元 = 0.06 元',
          result: '3.06 元',
          warn: '“角”对应十分位，“分”对应百分位。没有角的时候，十分位一定要写 0！'
        }
      };
      const cur = modeMap[local.card2Mode];

      cardHtml = `
        <article class="codex-card">
          <div class="codex-pill-row">
            <span class="codex-step-badge">卷二 · 小数的意义（二）</span>
            <span class="num-font" style="font-size:12px;color:#7C8492;">2 / 3</span>
          </div>
          <h2 class="codex-title">雅典度量衡：把“小单位”换成小数</h2>
          <p class="codex-lead">生活中常遇到“复名数”（如几米几厘米）。秘诀只有一步：<strong>先看两个单位的进率（10 / 100 / 1000）</strong>，再决定小数点后留几位！</p>
          <div class="visual-stage">
            <div class="segment-switch">
              <button class="seg-btn ${local.card2Mode === 'len' ? 'active' : ''}" data-c2="len" type="button">长度 (米/厘米)</button>
              <button class="seg-btn ${local.card2Mode === 'mass' ? 'active' : ''}" data-c2="mass" type="button">质量 (千克/克)</button>
              <button class="seg-btn ${local.card2Mode === 'coin' ? 'active' : ''}" data-c2="coin" type="button">币值 (元/角/分)</button>
            </div>
            <div style="text-align:center;font-size:13px;color:#7D581B;font-weight:600;margin-bottom:8px;">进率法则：${cur.relation}</div>
            <div style="background:#FFFDF8;border:1px solid #DFD2BA;border-radius:12px;padding:12px;">
              <div style="font-weight:700;color:#14253D;margin-bottom:8px;text-align:center;">${cur.exampleTitle}</div>
              <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;text-align:center;font-size:13px;">
                <div style="background:#EBF0F6;padding:8px;border-radius:8px;color:#1A304E;font-weight:600;">整数部分<br>${cur.left}</div>
                <div style="background:#FBF2DF;padding:8px;border-radius:8px;color:#7D581B;font-weight:600;">小数部分<br>${cur.right}</div>
              </div>
              <div class="equation-callout">合并结果 ＝ <strong class="num-font" style="color:#2B5E4C;font-size:20px;">${cur.result}</strong></div>
            </div>
          </div>
          <div class="athena-tip">
            <div class="athena-tip-title">✦ 雅典娜避坑笺（四年级最高频易错！）</div>
            <div class="athena-tip-body">${cur.warn}</div>
          </div>
        </article>
      `;
    } else {
      const cols = [
        { name: '十位', unit: '十', digit: '2', desc: '表示 2 个十（20）' },
        { name: '个位', unit: '一', digit: '1', desc: '表示 1 个一（1）' },
        { name: '十分位', unit: '0.1', digit: '6', desc: '表示 6 个 0.1（十分之六）' },
        { name: '百分位', unit: '0.01', digit: '0', desc: '表示 0 个 0.01（末尾的 0 可以化简）' }
      ];
      const activeCol = cols[local.card3Highlight];

      cardHtml = `
        <article class="codex-card">
          <div class="codex-pill-row">
            <span class="codex-step-badge">卷三 · 小数的意义（三）</span>
            <span class="num-font" style="font-size:12px;color:#7C8492;">3 / 3</span>
          </div>
          <h2 class="codex-title">数位顺序表 &amp; 小数的“去零”魔法</h2>
          <p class="codex-lead">点击下面任意一个数位，看看每个数字藏着什么计数单位（相邻两个计数单位之间都是 <strong>满十进一</strong>）：</p>
          <div class="visual-stage">
            <div style="display:grid;grid-template-columns:1fr 1fr 14px 1fr 1fr;gap:4px;align-items:center;text-align:center;">
              ${cols.map((c, i) => {
                const dot = i === 2 ? '<div style="font-size:24px;font-weight:700;color:#B88940;">.</div>' : '';
                const isSel = local.card3Highlight === i;
                return `${dot}<button type="button" data-c3="${i}" style="padding:10px 4px;border-radius:10px;border:1.5px solid ${isSel ? '#B88940' : '#DFD2BA'};background:${isSel ? '#14253D' : '#FFFDF8'};color:${isSel ? '#F6E8C8' : '#1F2633'};">
                  <div style="font-size:11px;opacity:0.8;">${c.name}</div>
                  <div class="num-font" style="font-size:22px;font-weight:700;color:${isSel ? '#DFBE78' : '#1A304E'};">${c.digit}</div>
                  <div style="font-size:10.5px;color:${isSel ? '#99D4BE' : '#7C8492'};">${c.unit}</div>
                </button>`;
              }).join('')}
            </div>
            <div class="equation-callout" style="font-size:14px;">
              <strong>${activeCol.name}</strong>：${activeCol.desc}
            </div>

            <div class="zero-compare-grid">
              <div class="mini-compare-card">
                <div style="font-weight:700;color:#2B5E4C;margin-bottom:6px;">0.6 = 0.60（相等！）</div>
                <div style="display:flex;justify-content:center;">${renderStaticMosaicSVG(60, 104)}</div>
                <div style="font-size:11.5px;color:#525B6B;margin-top:5px;">6 整列 = 60 小格，面积完全一样</div>
              </div>
              <div class="mini-compare-card">
                <div style="font-weight:700;color:#AF4B3C;margin-bottom:6px;">0.06 ≠ 0.6（不等！）</div>
                <div style="display:flex;justify-content:center;">${renderStaticMosaicSVG(6, 104)}</div>
                <div style="font-size:11.5px;color:#525B6B;margin-top:5px;">只有 6 小格，中间的 0 绝不能去！</div>
              </div>
            </div>
          </div>
          <div class="athena-tip">
            <div class="athena-tip-title">✦ 雅典娜避坑笺</div>
            <div class="athena-tip-body"><strong>小数的末尾</strong>添上“0”或去掉“0”，大小不变；但<strong>中间的“0”</strong>负责占位，去掉就会彻底改变大小！</div>
          </div>
        </article>
      `;
    }

    stage.innerHTML = `
      <div class="stage-intro-bar">
        <span class="stage-kicker">第一幕 · 图解秘典</span>
        <button class="skip-to-quiz-btn" id="btn-skip-quiz" type="button">我已懂了，直接试炼 →</button>
      </div>
      ${cardHtml}
      <div class="card-nav-row">
        <button class="btn-outline" id="btn-card-prev" type="button" ${local.cardIndex === 0 ? 'style="visibility:hidden;"' : ''}>← 上一卷</button>
        <div class="dot-indicators">
          ${[0, 1, 2].map((i) => `<span class="dot-ind ${local.cardIndex === i ? 'active' : ''}"></span>`).join('')}
        </div>
        ${local.cardIndex < 2
          ? `<button class="btn-primary" id="btn-card-next" type="button">下一卷 →</button>`
          : `<button class="btn-gold" id="btn-go-lab" type="button">进入互动实验台 →</button>`}
      </div>
    `;

    stage.querySelector('#btn-skip-quiz').addEventListener('click', () => {
      audio.tap();
      local.act = 3;
      render();
    });

    stage.querySelectorAll('[data-c1]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.card1Mode = b.dataset.c1;
        renderAct1(stage);
      });
    });

    stage.querySelectorAll('[data-c2]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.card2Mode = b.dataset.c2;
        renderAct1(stage);
      });
    });

    stage.querySelectorAll('[data-c3]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.card3Highlight = Number(b.dataset.c3);
        renderAct1(stage);
      });
    });

    stage.querySelector('#btn-card-prev')?.addEventListener('click', () => {
      audio.tap();
      local.cardIndex = Math.max(0, local.cardIndex - 1);
      renderAct1(stage);
    });

    stage.querySelector('#btn-card-next')?.addEventListener('click', () => {
      audio.tap();
      local.cardIndex = Math.min(2, local.cardIndex + 1);
      renderAct1(stage);
    });

    stage.querySelector('#btn-go-lab')?.addEventListener('click', () => {
      audio.chime();
      local.act = 2;
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
    });
  }

  /* ========================================================================
     ACT II: Interactive Visual Lab (Mosaic / Bronze Abacus / Marble Ruler)
     ======================================================================== */
  function renderAct2(stage) {
    let labBody = '';

    if (local.labTab === 'mosaic') {
      const mission = local.mosaicMissions[local.mosaicMissionIdx];
      const solved = local.mosaicCount === mission.target;
      const fullCols = Math.floor(local.mosaicCount / 10);
      const rem = local.mosaicCount % 10;
      const decStr = (local.mosaicCount / 100).toFixed(2);

      let cellsHtml = '';
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          const order = c * 10 + r; // column-major so tenths fill clean vertical bars!
          const isFilled = order < local.mosaicCount;
          const isFullCol = c < fullCols;
          cellsHtml += `<div class="mosaic-cell ${isFilled ? (isFullCol ? 'filled-col' : 'filled') : ''}" data-order="${order}"></div>`;
        }
      }

      labBody = `
        <article class="codex-card">
          <div class="mission-banner ${solved ? 'solved' : ''}">
            <span>${solved ? '✦ 任务达成！' : '◆ 探索任务：'}${mission.label}</span>
            ${solved && local.mosaicMissionIdx < local.mosaicMissions.length - 1
              ? `<button class="btn-outline" id="btn-next-mission" type="button" style="padding:5px 10px;font-size:12px;">下一个挑战</button>`
              : ''}
          </div>
          <div class="mosaic-wrap">
            <div class="mosaic-grid" id="mosaic-grid">${cellsHtml}</div>
            <div class="lab-controls">
              <button class="ctrl-chip" id="m-add-10" type="button">+ 1整列 (0.1)</button>
              <button class="ctrl-chip" id="m-add-1" type="button">+ 1小格 (0.01)</button>
              <button class="ctrl-chip" id="m-sub-1" type="button">- 1小格</button>
              <button class="ctrl-chip" id="m-clear" type="button">清空</button>
            </div>
            <div class="mosaic-readout">
              <div class="readout-box">
                <div class="readout-label">小数表示</div>
                <div class="readout-val num-font" style="color:#B88940;">${decStr}</div>
              </div>
              <div class="readout-box">
                <div class="readout-label">分数表示</div>
                <div class="readout-val num-font">${local.mosaicCount}/100</div>
              </div>
              <div class="readout-box">
                <div class="readout-label">组成拆解</div>
                <div class="readout-val" style="font-size:13.5px;line-height:1.4;">${fullCols}个0.1<br>${rem}个0.01</div>
              </div>
            </div>
            <div style="font-size:12px;color:#7C8492;text-align:center;">提示：可以直接点击或手指在格子上拖动，实时感受 0.1（蓝列）与 0.01（金格）</div>
          </div>
        </article>
      `;
    } else if (local.labTab === 'abacus') {
      const colMeta = [
        { label: '十位', unit: '10', isDec: false },
        { label: '个位', unit: '1', isDec: false },
        { label: '十分位', unit: '0.1', isDec: true },
        { label: '百分位', unit: '0.01', isDec: true },
        { label: '千分位', unit: '0.001', isDec: true }
      ];
      const [t, o, d1, d2, d3] = local.abacus;
      const numVal = (t * 10 + o) + (d1 * 100 + d2 * 10 + d3) / 1000;
      const formatted = `${t > 0 ? t : ''}${o}.${d1}${d2}${d3}`.replace(/0+$/, '').replace(/\.$/, '');
      const reading = readDecimalChinese(t, o, d1, d2, d3);

      const colsHtml = colMeta.map((m, idx) => {
        const count = local.abacus[idx];
        let beads = '';
        for (let b = 0; b < count; b++) {
          beads += `<div class="abacus-bead ${m.isDec ? 'decimal-bead' : ''}"></div>`;
        }
        const dotEl = idx === 2 ? `<div class="abacus-dot-col"><div class="abacus-dot"></div></div>` : '';
        return `
          ${dotEl}
          <div class="abacus-col">
            <div class="abacus-rod">${beads}</div>
            <div class="abacus-digit num-font">${count}</div>
            <div class="abacus-label">${m.label}</div>
            <div class="abacus-unit">${m.unit}</div>
            <div class="abacus-btns">
              <button class="bead-btn" data-ab-idx="${idx}" data-ab-dir="1" type="button">+</button>
              <button class="bead-btn" data-ab-idx="${idx}" data-ab-dir="-1" type="button">−</button>
            </div>
          </div>
        `;
      }).join('');

      labBody = `
        <article class="codex-card">
          <div class="abacus-frame">
            <div class="abacus-cols">${colsHtml}</div>
            <div class="carry-toast">${local.carryMsg}</div>
          </div>
          <div class="equation-callout" style="flex-direction:column;gap:4px;">
            <div>当前数值：<strong class="num-font" style="font-size:24px;color:#B88940;">${formatted || '0'}</strong></div>
            <div style="font-size:13px;color:#525B6B;font-weight:500;">读作：${reading} ｜ 精确值：${numVal.toFixed(3)}</div>
          </div>
          <div class="lab-controls" style="margin-top:12px;">
            <button class="ctrl-chip" id="ab-demo-carry" type="button">演示“百分位满十进一”</button>
            <button class="ctrl-chip" id="ab-demo-zero" type="button">摆出 10.47</button>
            <button class="ctrl-chip" id="ab-reset" type="button">清零</button>
          </div>
        </article>
      `;
    } else {
      const cm = local.rulerCm;
      const mInt = Math.floor(cm / 100);
      const cmRem = cm % 100;
      const decMeter = (cm / 100).toFixed(2);
      const isPitfallZone = cmRem >= 1 && cmRem <= 9;
      const pct = (cm / 200) * 100;

      // SVG ruler ticks
      let ticks = '';
      for (let i = 0; i <= 20; i++) {
        const x = 14 + (i / 20) * 272;
        const major = i % 10 === 0;
        const mid = i % 5 === 0;
        const h = major ? 22 : mid ? 15 : 9;
        ticks += `<line x1="${x.toFixed(1)}" y1="8" x2="${x.toFixed(1)}" y2="${8 + h}" stroke="${major ? '#14253D' : '#8E7B5A'}" stroke-width="${major ? 2 : 1}"/>`;
        if (major) {
          ticks += `<text x="${x.toFixed(1)}" y="60" text-anchor="middle" fill="#14253D" font-size="11.5" font-weight="700">${i / 10}米</text>`;
        }
      }
      const markerX = 14 + (cm / 200) * 272;

      labBody = `
        <article class="codex-card">
          <h3 class="serif" style="margin:0 0 6px;font-size:18px;color:#14253D;">神殿大理石丈量标尺</h3>
          <p style="margin:0 0 12px;font-size:13.5px;color:#525B6B;">拖动下方金色滑块，观察“几米几厘米”如何变成以米为单位的两位小数：</p>
          <div class="ruler-box">
            <svg class="ruler-scale-svg" viewBox="0 0 300 68" style="height:76px;">
              <rect x="10" y="6" width="280" height="24" rx="4" fill="#F4EDE0" stroke="#C6984A"/>
              <rect x="14" y="8" width="${Math.max(0, markerX - 14).toFixed(1)}" height="20" rx="2" fill="rgba(184,137,64,0.32)"/>
              ${ticks}
              <polygon points="${markerX.toFixed(1)},32 ${(markerX - 5.5).toFixed(1)},42 ${(markerX + 5.5).toFixed(1)},42" fill="#B88940"/>
            </svg>
            <input type="range" min="0" max="200" value="${cm}" class="ruler-slider" id="ruler-slider" aria-label="丈量标尺长度"/>
            <div class="equation-callout">
              <span>${mInt} 米 ${cmRem} 厘米</span>
              <span>＝</span>
              <strong class="num-font" style="font-size:24px;color:#2B5E4C;">${decMeter} 米</strong>
            </div>
            ${isPitfallZone ? `
              <div class="athena-tip" style="margin-top:10px;">
                <div class="athena-tip-title">✦ 发现“补零区”！</div>
                <div class="athena-tip-body">现在是 <strong>${mInt} 米 ${cmRem} 厘米</strong>，不足 10 厘米，十分位一定要用 <strong>0</strong> 占位，所以是 <strong>${decMeter} 米</strong>（不是 ${mInt}.${cmRem} 米）！</div>
              </div>
            ` : ''}
          </div>
          <div class="lab-controls" style="margin-top:12px;">
            <button class="ctrl-chip" data-rcm="105" type="button">试试 1米5厘米</button>
            <button class="ctrl-chip" data-rcm="150" type="button">对比 1米50厘米</button>
            <button class="ctrl-chip" data-rcm="8" type="button">试试 8厘米</button>
          </div>
        </article>
      `;
    }

    stage.innerHTML = `
      <div class="stage-intro-bar">
        <span class="stage-kicker">第二幕 · 赫尔墨斯互动实验台</span>
        <span style="font-size:12px;color:#7C8492;">自由操作 · 零压力探索</span>
      </div>
      <div class="lab-tabs">
        <button class="lab-tab-btn ${local.labTab === 'mosaic' ? 'active' : ''}" data-ltab="mosaic" type="button">① 百格马赛克<br><span style="font-size:11px;opacity:0.8;">0.1 与 0.01</span></button>
        <button class="lab-tab-btn ${local.labTab === 'abacus' ? 'active' : ''}" data-ltab="abacus" type="button">② 青铜算盘<br><span style="font-size:11px;opacity:0.8;">满十进一</span></button>
        <button class="lab-tab-btn ${local.labTab === 'ruler' ? 'active' : ''}" data-ltab="ruler" type="button">③ 丈量标尺<br><span style="font-size:11px;opacity:0.8;">单位换算</span></button>
      </div>
      ${labBody}
      <div class="card-nav-row">
        <button class="btn-outline" id="btn-lab-back" type="button">← 回看图解</button>
        <button class="btn-gold" id="btn-go-quiz" type="button">我明白了，开始试炼闯关 →</button>
      </div>
    `;

    // Bind Lab Tabs
    stage.querySelectorAll('[data-ltab]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.labTab = b.dataset.ltab;
        renderAct2(stage);
      });
    });

    stage.querySelector('#btn-lab-back').addEventListener('click', () => {
      audio.tap();
      local.act = 1;
      render();
    });

    stage.querySelector('#btn-go-quiz').addEventListener('click', () => {
      audio.chime();
      local.act = 3;
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
    });

    // Bind Lab 1: Mosaic
    if (local.labTab === 'mosaic') {
      const updateMosaic = (val) => {
        const clamped = Math.max(0, Math.min(100, val));
        const prev = local.mosaicCount;
        local.mosaicCount = clamped;
        const mission = local.mosaicMissions[local.mosaicMissionIdx];
        if (clamped === mission.target && prev !== clamped) {
          audio.correct();
        } else if (clamped !== prev) {
          audio.tap();
        }
        renderAct2(stage);
      };

      const grid = stage.querySelector('#mosaic-grid');
      let dragging = false;
      const pickCellFromPoint = (clientX, clientY) => {
        const el = document.elementFromPoint(clientX, clientY);
        if (el && el.dataset && el.dataset.order !== undefined) {
          const idx = Number(el.dataset.order) + 1;
          if (idx !== local.mosaicCount) updateMosaic(idx);
        }
      };

      grid?.addEventListener('pointerdown', (e) => {
        dragging = true;
        pickCellFromPoint(e.clientX, e.clientY);
      });
      grid?.addEventListener('pointermove', (e) => {
        if (dragging) pickCellFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener('pointerup', () => { dragging = false; }, { once: true });

      stage.querySelector('#m-add-10')?.addEventListener('click', () => updateMosaic(local.mosaicCount + 10));
      stage.querySelector('#m-add-1')?.addEventListener('click', () => updateMosaic(local.mosaicCount + 1));
      stage.querySelector('#m-sub-1')?.addEventListener('click', () => updateMosaic(local.mosaicCount - 1));
      stage.querySelector('#m-clear')?.addEventListener('click', () => updateMosaic(0));
      stage.querySelector('#btn-next-mission')?.addEventListener('click', () => {
        audio.tap();
        local.mosaicMissionIdx = Math.min(local.mosaicMissions.length - 1, local.mosaicMissionIdx + 1);
        local.mosaicCount = 0;
        renderAct2(stage);
      });
    }

    // Bind Lab 2: Bronze Abacus with automatic carry-over
    if (local.labTab === 'abacus') {
      const names = ['十位', '个位', '十分位', '百分位', '千分位'];
      const units = ['10', '1', '0.1', '0.01', '0.001'];

      stage.querySelectorAll('[data-ab-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.abIdx);
          const dir = Number(btn.dataset.abDir);
          if (dir > 0) {
            if (local.abacus[idx] < 9) {
              local.abacus[idx] += 1;
              local.carryMsg = `${names[idx]}增加 1 颗算珠（+${units[idx]}）`;
              audio.tap();
            } else if (idx > 0) {
              // Carry-over cascade!
              let cur = idx;
              while (cur > 0 && local.abacus[cur] === 9) {
                local.abacus[cur] = 0;
                cur--;
              }
              if (local.abacus[cur] < 9) local.abacus[cur] += 1;
              local.carryMsg = `✦ 满十进一！10 个 ${units[idx]} 汇成 1 个 ${units[idx - 1]}！`;
              audio.chime();
            } else {
              local.carryMsg = '十位已满 9 颗珠啦！';
            }
          } else {
            if (local.abacus[idx] > 0) {
              local.abacus[idx] -= 1;
              local.carryMsg = `${names[idx]}减少 1 颗算珠`;
              audio.tap();
            }
          }
          renderAct2(stage);
        });
      });

      stage.querySelector('#ab-demo-carry')?.addEventListener('click', () => {
        local.abacus = [0, 0, 1, 9, 0];
        local.carryMsg = '已摆好 0.19：现在点击百分位的“+”，亲眼见证满十进一！';
        audio.tap();
        renderAct2(stage);
      });
      stage.querySelector('#ab-demo-zero')?.addEventListener('click', () => {
        local.abacus = [1, 0, 4, 7, 0];
        local.carryMsg = '这是 10.47：个位没有算珠，写数时要写 0 占位。';
        audio.chime();
        renderAct2(stage);
      });
      stage.querySelector('#ab-reset')?.addEventListener('click', () => {
        local.abacus = [0, 0, 0, 0, 0];
        local.carryMsg = '算盘已清零。';
        audio.tap();
        renderAct2(stage);
      });
    }

    // Bind Lab 3: Marble Metric Ruler
    if (local.labTab === 'ruler') {
      const slider = stage.querySelector('#ruler-slider');
      slider?.addEventListener('input', (e) => {
        local.rulerCm = Number(e.target.value);
        renderAct2(stage);
        // Restore focus seamlessly
        const nextSlider = stage.querySelector('#ruler-slider');
        if (nextSlider) nextSlider.focus();
      });
      stage.querySelectorAll('[data-rcm]').forEach((b) => {
        b.addEventListener('click', () => {
          audio.tap();
          local.rulerCm = Number(b.dataset.rcm);
          renderAct2(stage);
        });
      });
    }
  }

  /* ========================================================================
     ACT III: 5-Question Trial with Classical Keypad & Explanations
     ======================================================================== */
  function renderAct3(stage) {
    if (local.quizFinished) {
      renderVictory(stage);
      return;
    }

    const q = QUIZ_QUESTIONS[local.qIdx];
    const submitted = local.answers[local.qIdx];

    const segsHtml = QUIZ_QUESTIONS.map((_, i) => {
      const ans = local.answers[i];
      let cls = '';
      if (ans) cls = ans.isCorrect ? 'correct' : 'wrong';
      else if (i === local.qIdx) cls = 'current';
      return `<div class="quiz-seg ${cls}"></div>`;
    }).join('');

    let inputAreaHtml = '';
    if (q.type === 'choice') {
      inputAreaHtml = `
        <div class="choice-list">
          ${q.options.map((opt) => {
            let cls = '';
            if (submitted) {
              if (opt.key === q.correct) cls = 'correct';
              else if (opt.key === submitted.value && !submitted.isCorrect) cls = 'wrong';
            }
            return `
              <button class="choice-card ${cls}" data-choice="${opt.key}" type="button" ${submitted ? 'disabled' : ''}>
                <span class="choice-letter">${opt.key}</span>
                <span>${opt.text}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else {
      const shownVal = submitted ? submitted.value : local.draftValue;
      let boxCls = shownVal ? '' : 'placeholder';
      if (submitted) boxCls = submitted.isCorrect ? 'correct' : 'wrong';

      inputAreaHtml = `
        <div class="keypad-input-row">
          <button class="keypad-trigger-box num-font ${boxCls}" id="btn-open-keypad" type="button" ${submitted ? 'disabled' : ''}>
            <span>${shownVal || q.placeholder}</span>
            <span style="font-size:13px;font-family:var(--font-sans);color:#B88940;">⌨ 键盘</span>
          </button>
          ${q.unit ? `<span class="input-unit-suffix">${q.unit}</span>` : ''}
          ${!submitted ? `<button class="btn-gold" id="btn-submit-keypad" type="button">提交</button>` : ''}
        </div>
      `;
    }

    let feedbackHtml = '';
    if (submitted) {
      feedbackHtml = `
        <div class="feedback-panel ${submitted.isCorrect ? 'is-correct' : 'is-wrong'}">
          <div class="feedback-title">
            ${submitted.isCorrect
              ? '✦ 妙极了，回答正确！'
              : `◆ 差一点点！正确答案是 ${q.correct}${q.unit ? ' ' + q.unit : ''}`}
          </div>
          ${!submitted.isCorrect ? `<div style="font-size:12.5px;color:#7C3A30;margin-bottom:4px;">已自动收入“错题卷轴”，随时可以回来重练。</div>` : ''}
          <ol class="feedback-steps">
            ${q.steps.map((s) => `<li>${s}</li>`).join('')}
          </ol>
        </div>
      `;
    }

    stage.innerHTML = `
      <div class="stage-intro-bar">
        <span class="stage-kicker">第三幕 · 赫尔墨斯试炼（${local.qIdx + 1} / ${QUIZ_QUESTIONS.length}）</span>
        <button class="skip-to-quiz-btn" id="btn-back-lab-peek" type="button">去实验台比划一下</button>
      </div>
      <div class="quiz-progress-bar">${segsHtml}</div>

      <article class="codex-card">
        <span class="quiz-type-pill">${q.tag}</span>
        <p class="quiz-stem">${q.stem}</p>
        ${q.figureHtml ? `<div class="quiz-visual-figure">${q.figureHtml()}</div>` : ''}
        ${inputAreaHtml}
        ${feedbackHtml}
      </article>

      <div class="card-nav-row">
        <button class="btn-outline" id="btn-q-prev" type="button" ${local.qIdx === 0 ? 'style="visibility:hidden;"' : ''}>← 上一题</button>
        ${submitted
          ? `<button class="btn-gold" id="btn-q-next" type="button">${local.qIdx < QUIZ_QUESTIONS.length - 1 ? '下一题 →' : '完成本课试炼 ✦'}</button>`
          : `<span style="font-size:12.5px;color:#7C8492;">作答后即可查看解析</span>`}
      </div>
    `;

    stage.querySelector('#btn-back-lab-peek').addEventListener('click', () => {
      audio.tap();
      keypad.close();
      local.act = 2;
      render();
    });

    const submitAnswer = (rawVal) => {
      const cleaned = String(rawVal || '').trim();
      if (!cleaned) return;

      let isCorrect = false;
      if (q.type === 'choice') {
        isCorrect = cleaned === q.correct;
      } else {
        // Normalize trailing dot if any, accept exact canonical form or numeric match when valid
        const normalized = cleaned.replace(/\.$/, '');
        isCorrect = q.accepts.includes(normalized);
      }

      local.answers[local.qIdx] = { value: cleaned, isCorrect };
      local.draftValue = '';

      if (isCorrect) {
        audio.correct();
      } else {
        local.sessionMistakes += 1;
        audio.gentleWrong();
        onMistake({
          id: q.id,
          lessonId: 'u1-l1',
          lessonTitle: '第 01 课 · 小数的意义（一~三）',
          stem: q.stem,
          userAnswer: cleaned + (q.unit || ''),
          correctAnswer: q.correct + (q.unit || ''),
          steps: q.steps
        });
      }
      renderAct3(stage);
    };

    if (q.type === 'choice' && !submitted) {
      stage.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => submitAnswer(btn.dataset.choice));
      });
    }

    if (q.type === 'keypad' && !submitted) {
      const openPad = () => {
        audio.tap();
        keypad.open({
          value: local.draftValue,
          allowX: false,
          onChange: (val) => {
            local.draftValue = val;
            const box = stage.querySelector('#btn-open-keypad span:first-child');
            const trigger = stage.querySelector('#btn-open-keypad');
            if (box) box.textContent = val || q.placeholder;
            if (trigger) trigger.classList.toggle('placeholder', !val);
          },
          onSubmit: (val) => submitAnswer(val)
        });
      };
      stage.querySelector('#btn-open-keypad')?.addEventListener('click', openPad);
      stage.querySelector('#btn-submit-keypad')?.addEventListener('click', () => {
        if (!local.draftValue) {
          openPad();
        } else {
          submitAnswer(local.draftValue);
        }
      });
    }

    stage.querySelector('#btn-q-prev')?.addEventListener('click', () => {
      audio.tap();
      keypad.close();
      local.qIdx = Math.max(0, local.qIdx - 1);
      local.draftValue = '';
      renderAct3(stage);
    });

    stage.querySelector('#btn-q-next')?.addEventListener('click', () => {
      keypad.close();
      if (local.qIdx < QUIZ_QUESTIONS.length - 1) {
        audio.tap();
        local.qIdx += 1;
        local.draftValue = '';
        renderAct3(stage);
      } else {
        // Compute score & finish
        const correctCount = Object.values(local.answers).filter((a) => a.isCorrect).length;
        local.quizFinished = true;
        audio.victory();
        onComplete({
          lessonId: 'u1-l1',
          score: correctCount,
          total: QUIZ_QUESTIONS.length,
          philosopherId: 'pythagoras'
        });
        renderAct3(stage);
      }
    });
  }

  function renderVictory(stage) {
    const correctCount = Object.values(local.answers).filter((a) => a.isCorrect).length;
    const accuracy = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
    const phil = PHILOSOPHERS.find((p) => p.id === 'pythagoras');

    stage.innerHTML = `
      <section class="victory-card">
        <div class="victory-crest">✦</div>
        <div style="font-size:12px;letter-spacing:0.16em;color:#DFBE78;margin-bottom:4px;">TRIAL COMPLETED · 首星已点亮</div>
        <h2 class="victory-title">恭喜 ${state.studentName}，攻克第 01 课！</h2>
        <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.82);">你已掌握《小数的意义（一）（二）（三）》的全部核心秘诀。</p>

        <div class="victory-stats">
          <div class="v-stat-box">
            <div class="v-stat-num num-font">${correctCount}/${QUIZ_QUESTIONS.length}</div>
            <div class="v-stat-label">答对题数</div>
          </div>
          <div class="v-stat-box">
            <div class="v-stat-num num-font">${accuracy}%</div>
            <div class="v-stat-label">本次正确率</div>
          </div>
          <div class="v-stat-box">
            <div class="v-stat-num">★</div>
            <div class="v-stat-label">赫尔墨斯初星</div>
          </div>
        </div>

        <div class="philosopher-unlock-box">
          <div style="font-size:11px;letter-spacing:0.14em;color:#B88940;font-weight:700;">UNLOCKED · 先贤秘卷已解锁</div>
          <div class="serif" style="font-size:19px;font-weight:700;color:#14253D;margin:4px 0 2px;">${phil.name}</div>
          <div style="font-size:11.5px;color:#7C8492;margin-bottom:8px;">${phil.greek}</div>
          <div class="serif" style="font-size:14.5px;color:#7D581B;font-weight:600;margin-bottom:6px;">${phil.motto}</div>
          <div style="font-size:13px;color:#424B5B;line-height:1.6;">${phil.story}</div>
        </div>

        <div class="inline-row" style="justify-content:center;margin-top:18px;">
          <button class="btn-gold" id="btn-victory-home" type="button">返回奥林匹斯星图</button>
          <button class="icon-pill" id="btn-victory-retry" type="button" style="height:42px;padding:0 16px;">再玩一次实验台</button>
          ${local.sessionMistakes > 0 ? `<button class="icon-pill" id="btn-victory-mistakes" type="button" style="height:42px;padding:0 16px;">复盘错题</button>` : ''}
        </div>
      </section>
    `;

    stage.querySelector('#btn-victory-home').addEventListener('click', () => {
      audio.tap();
      onBack();
    });
    stage.querySelector('#btn-victory-retry').addEventListener('click', () => {
      audio.tap();
      local.act = 2;
      local.quizFinished = false;
      local.qIdx = 0;
      local.answers = {};
      render();
    });
    stage.querySelector('#btn-victory-mistakes')?.addEventListener('click', () => {
      audio.tap();
      onOpenMistakes();
    });
  }

  render();
}
