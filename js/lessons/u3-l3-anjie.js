// Unit 3 Lesson 3: 按键失灵了（第三单元 · 等量代换）
// Strictly follows the user's 8-screen specification:
// 0: ① 学例题 1/4 — 计算器坏了（拆分法：7 失灵，37 − 26，自由拆分验证）
// 1: ① 学例题 2/4 — 少算了怎么办？（换数补偿法：37→36，动态条形图 + 36 − 26 (?) 1）
// 2: ① 学例题 3/4 — 两个数同时改变（差不变规律：动态条形图支持同时减1 / 同时加1 / 恢复）
// 3: ① 学例题 4/4 — 更复杂的按键故障（836 − 477：改变减数，换数补偿法 + 差不变法）
// 4: ② 理知识   — 补全算式变形心法（拆分法 / 换数补偿法 / 差不变 / 拓展：和不变）
// 5: ③ 做练习 1/3 — ★☆☆ 算式变形（4 道纯等式变形：37、124、6、+1）
// 6: ③ 做练习 2/3 — ★★☆ 哪种方法可行？（义卖 527 − 247，数字键 5 失灵，多选 A/B/C）
// 7: ③ 做练习 3/3 — ★★★ 计算器错误侦探（赫尔墨斯宝库 597 − 324 少算 30，逆向找两种可能：567 / 354）

import { audio } from '../audio.js?v=118';
import { createLessonSession } from '../lesson-session.js?v=118';
import { keypad } from '../keypad.js?v=118';
import { renderOrnateVictoryMedalSVG } from '../olympus-svgs.js?v=118';

const TOTAL_STEPS = 8;

const STEP_KP_BANNERS = [
  '★ 知识点 1：用<span class="kp-text-gold">拆分法</span>绕过失灵按键',
  '★ 知识点 2：用<span class="kp-text-gold">换数补偿法</span>调整结果',
  '★ 知识点 3：动手发现<span class="kp-text-gold">差不变的规律</span>',
  '★ 知识点 4：减数含失灵键的<span class="kp-text-gold">灵活变形</span>',
  '★ 理知识：归纳<span class="kp-text-gold">算式变形规律</span>',
  '★ 做练习 · ★☆☆ 算式变形（<span class="kp-text-gold">基础巩固</span>）',
  '★ 做练习 · ★★☆ 多种方法辨析（<span class="kp-text-gold">可多选</span>）',
  '★ 做练习 · ★★★ 计算器<span class="kp-text-gold">错误侦探</span>'
];

/* ============================================================================
   SAFE ARITHMETIC EVALUATOR FOR INTERACTIVE BROKEN-KEY CALCULATOR
   ============================================================================ */
function evalSimpleExpr(raw) {
  const s = String(raw || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
  if (!s || !/^[\d+\-*/\s.]+$/.test(s)) return null;
  const tokens = s.match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens || !tokens.length) return null;

  // Reject leading/trailing operators or consecutive operators
  if (/^[+*/]|[+\-*/]$/.test(s)) return null;
  const nums = [];
  const ops = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (i % 2 === 0) {
      const n = Number(t);
      if (!Number.isFinite(n)) return null;
      nums.push(n);
    } else {
      if (!['+', '-', '*', '/'].includes(t)) return null;
      ops.push(t);
    }
  }
  if (nums.length !== ops.length + 1) return null;

  // Pass 1: * and /
  const n2 = [nums[0]];
  const o2 = [];
  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    const rhs = nums[i + 1];
    if (op === '*') {
      n2[n2.length - 1] *= rhs;
    } else if (op === '/') {
      if (rhs === 0) return null;
      n2[n2.length - 1] /= rhs;
    } else {
      o2.push(op);
      n2.push(rhs);
    }
  }
  // Pass 2: + and -
  let acc = n2[0];
  for (let i = 0; i < o2.length; i += 1) {
    acc = o2[i] === '+' ? acc + n2[i + 1] : acc - n2[i + 1];
  }
  if (!Number.isFinite(acc)) return null;
  return Number.isInteger(acc) ? String(acc) : String(Number(acc.toFixed(4)));
}

/* ============================================================================
   MAIN LESSON MOUNTER
   ============================================================================ */
export function mountUnit3Lesson3Anjie(container, ctx) {
  const { state, onBack, onComplete } = ctx;

  document.body.classList.remove('olympus-dark-body');
  audio.leaveHomeForStudy();
  audio.preloadCelebration();

  const local = {
    step: 0,
    feedback: null,
    correctCount: 0,
    scoredSteps: {},
    challengeSolved: false,
    activeBlankKey: null,

    // Reusable broken-key calculator state (persisted per step cleanly)
    calcExpr: '',
    calcRes: '',
    calcWarn: '',
    calcShakeKey: '',
    s0TriedBroken: false,

    // Step 0: 37 - 26 split (a + b = 37, ans = 11)
    s0Inputs: { a: '', b: '', ans: '' },

    // Step 1: 37 - 26 = 36 - 26 (?) 1
    s1Choice: null, // 'add1' | 'sub1' | 'none'
    s1ShowCalc: false,

    // Step 2: 37 - 26 difference-invariant interactive bar
    s2Delta: 0, // -5..+5
    s2TriedShift: false,
    s2Choice: null, // 'big' | 'small' | 'same'

    // Step 3: 836 - 477 (two methods)
    s3DirChoice: null, // 'up11' | 'down11'
    s3Sign: null, // '+' | '-'
    s3Inputs: { res: '', minuend2: '' },
    s3ShowCalc: false,

    // Step 4: ② 理知识 (4 word slots)
    s4Slots: [null, null, null, null],
    s4FocusSlot: 0,

    // Step 5: ③ 做练习 1/3 — 4 pure equations
    s5Inputs: { q1: '', q2: '', q3: '', q4num: '' },
    s5Q4Sign: null, // '+' | '-'

    // Step 6: ③ 做练习 2/3 — multi-select A/B/C
    s6Picks: [],

    // Step 7: ③ 做练习 3/3 — Error detective (567, 354)
    s7Inputs: { case1: '', case2: '' },
    s7HintOpen: false
  };

  let animRafId = null;
  let animTimers = [];

  function stopCelebrationAnim() {
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    animTimers.forEach((id) => clearTimeout(id));
    animTimers = [];
  }

  function startVictoryConfetti(canvas) {
    if (!canvas) return;
    stopCelebrationAnim();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    const c = canvas.getContext('2d');
    const COLORS = ['#F7C948', '#5AC8FA', '#FF6B6B', '#4CD964', '#AF52DE', '#FF9F1C', '#FFFDF5'];
    const particles = [];
    const spawnBurst = (originX, originY, count, spread = 1) => {
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1 * spread;
        const speed = (5.5 + Math.random() * 8.5) * dpr;
        particles.push({
          x: originX * dpr,
          y: originY * dpr,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: (5 + Math.random() * 5.5) * dpr,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 1,
          decay: 0.007 + Math.random() * 0.006,
          isCircle: Math.random() < 0.28
        });
      }
    };
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.5, h * 0.42, 70, 1.35);
    animTimers.push(setTimeout(() => spawnBurst(w * 0.22, h * 0.55, 42, 0.9), 260));
    animTimers.push(setTimeout(() => spawnBurst(w * 0.78, h * 0.55, 42, 0.9), 480));

    const tick = () => {
      c.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22 * dpr;
        p.vx *= 0.988;
        p.rot += p.vRot;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, p.life));
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        if (p.isCircle) {
          c.beginPath();
          c.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          c.fill();
        } else {
          c.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
        }
        c.restore();
      }
      if (particles.length > 0) animRafId = requestAnimationFrame(tick);
      else animRafId = null;
    };
    animRafId = requestAnimationFrame(tick);
  }

  function closeNotesModal() {
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.add('hidden');
    mr.innerHTML = '';
  }

  function openNotesModal() {
    audio.tap();
    keypad.close();
    const mr = document.getElementById('modal-root');
    if (!mr) return;
    mr.classList.remove('hidden');
    mr.innerHTML = `
      <div class="modal-card" style="max-width:520px;">
        <div class="modal-head">
          <h3>📖 本课笔记 · 按键失灵了</h3>
          <button class="modal-close" id="btn-close-notes" type="button" aria-label="关闭">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;color:#273447;line-height:1.62;">
          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">核心思想：算式变了，计算结果可以不变！</div>
            <div>• <strong>拆分法：</strong>把含失灵数字的数拆成两个不含该数字的数相加（如 <span class="num-font">37 = 34 + 3</span>）。</div>
            <div>• <strong>换数补偿法：</strong>换数后看结果变大还是变小，再反向补回（注意改变<strong>被减数</strong>和改变<strong>减数</strong>的补偿方向相反！）。</div>
          </div>

          <div style="background:#FFFDF8;border:1px solid #DFCFAF;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#142845;margin-bottom:4px;">两大恒等变形规律</div>
            <div>• <strong>差不变的规律：</strong>被减数和减数<strong>同时加上或减去相同的数</strong>，差不变（如 <span class="num-font">836 − 477 = 825 − 466</span>）。</div>
            <div>• <strong>和不变的规律：</strong>一个加数增加几，另一个加数就减少几（<strong>变化方向相反</strong>），和不变（如 <span class="num-font">48 + 23 = 50 + 21</span>）。</div>
          </div>

          <div style="background:#F7F1E4;border:1px solid #D9C192;border-radius:12px;padding:10px 12px;">
            <div style="font-weight:800;color:#8D601A;margin-bottom:4px;">小提醒</div>
            <div>按键失灵只影响<strong>输入</strong>，计算器屏幕显示的<strong>运算结果</strong>里是可以出现该数字的（例如 <span class="num-font">836 − 466 = 370</span> 完全正常）。</div>
          </div>
        </div>
      </div>
    `;
    mr.querySelector('#btn-close-notes')?.addEventListener('click', () => {
      audio.tap();
      closeNotesModal();
    });
    mr.onclick = (e) => {
      if (e.target === mr) closeNotesModal();
    };
  }

  function recordStepResult(stepIdx, ok) {
    if (local.scoredSteps[stepIdx] === undefined) {
      local.scoredSteps[stepIdx] = ok;
      if (ok) local.correctCount += 1;
    }
    session.markStepResult(stepIdx, ok);
  }

  function goNextStep() {
    local.calcExpr = '';
    local.calcRes = '';
    local.calcWarn = '';
    session.advanceNext();
  }

  function leaveLesson() {
    stopCelebrationAnim();
    session.leave();
  }

  function renderPhaseTabs() {
    const s = local.step;
    const p1State = s > 3 ? 'is-done' : 'is-active';
    const p2State = s > 4 ? 'is-done' : (s === 4 ? 'is-active' : '');
    const p3State = s >= 5 ? 'is-active' : '';
    const p1Cnt = s < 4 ? `<span class="duo-phase-cnt">${s + 1}/4</span>` : '';
    const p3Total = TOTAL_STEPS - 5;
    const p3Cnt = s >= 5 && s < TOTAL_STEPS ? `<span class="duo-phase-cnt">${s - 4}/${p3Total}</span>` : '';
    return `
      <nav class="duo-phase-strip" aria-label="三步预习阶段">
        <div class="duo-phase-tabs">
          <div class="duo-phase-tab ${p1State}">① 学例题${p1Cnt}</div>
          <div class="duo-phase-tab ${p2State}">② 理知识</div>
          <div class="duo-phase-tab ${p3State}">③ 做练习${p3Cnt}</div>
        </div>
      </nav>
    `;
  }

  function renderFooter(footerEl, { ready, onCheck }) {
    if (local.feedback) {
      const fb = local.feedback;
      footerEl.innerHTML = `
        <div class="duo-footer-inner">
          <div class="duo-fb-head">${fb.head}</div>
          <div class="duo-fb-msg">${fb.msg}</div>
          <button class="duo-cta-btn ${fb.ok ? 'is-ok' : 'is-retry'}" id="btn-duo-next" type="button">
            ${fb.ok ? '继续' : (fb.canRetry ? '再试一次' : '继续')}
          </button>
        </div>
      `;
      footerEl.querySelector('#btn-duo-next').addEventListener('click', () => {
        audio.tap();
        if (fb.ok || !fb.canRetry) {
          goNextStep();
        } else {
          local.feedback = null;
          render();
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

  function blankBtnHtml(key, val, { locked, checked, isOk, isNext, minW = 54 }) {
    const isAct = local.activeBlankKey === key;
    let cls = val ? '' : 'is-empty';
    if (checked) cls = isOk ? 'is-correct' : 'is-wrong';
    else if (isAct) cls += ' is-active';
    else if (isNext && !val) cls += ' is-next-hint';
    return `<button class="duo-inline-blank ${cls}" data-kb="${key}" type="button" style="min-width:${minW}px;" ${locked ? 'disabled' : ''}>${val || '?'}</button>`;
  }

  function syncCheckBtn(ready, onCheck) {
    const chk = container.querySelector('#btn-duo-check');
    if (!chk) return;
    chk.disabled = !ready;
    chk.className = `duo-cta-btn ${ready ? 'is-ready' : 'is-disabled'}`;
    chk.onclick = ready ? onCheck : null;
  }

  function bindKeypadBlank(mainEl, key, getVal, setVal, { locked, maxLen = 4, onUpdate }) {
    if (locked) return;
    const el = mainEl.querySelector(`[data-kb="${key}"]`);
    if (!el) return;
    el.addEventListener('click', () => {
      audio.tap();
      local.activeBlankKey = key;
      local.feedback = null;
      render();
      const freshBtn = container.querySelector(`[data-kb="${key}"]`);
      keypad.open({
        value: getVal(),
        maxLen,
        allowX: false,
        anchorEl: freshBtn,
        onChange: (val) => {
          setVal(val);
          const cur = container.querySelector(`[data-kb="${key}"]`);
          if (cur) {
            cur.textContent = val || '?';
            cur.classList.toggle('is-empty', !val);
          }
          if (onUpdate) onUpdate();
        },
        onSubmit: () => {
          local.activeBlankKey = null;
          keypad.close();
          render();
        }
      });
    });
  }

  /* ==========================================================================
     REUSABLE COMPONENT 1: BROKEN-KEY CALCULATOR
     ========================================================================== */
  function renderBrokenCalculatorHtml({ brokenKey = '7', targetLabel = '' }) {
    const keys = [
      { k: 'AC', cls: 'is-fn' }, { k: '⌫', cls: 'is-fn' }, { k: '÷', cls: 'is-op' }, { k: '×', cls: 'is-op' },
      { k: '7', cls: '' }, { k: '8', cls: '' }, { k: '9', cls: '' }, { k: '−', cls: 'is-op' },
      { k: '4', cls: '' }, { k: '5', cls: '' }, { k: '6', cls: '' }, { k: '+', cls: 'is-op' },
      { k: '1', cls: '' }, { k: '2', cls: '' }, { k: '3', cls: '' }, { k: '=', cls: 'is-eq' },
      { k: '0', cls: '', span2: true }
    ];
    return `
      <div class="calc-shell" aria-label="按键失灵计算器">
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;color:#EED397;">
          <span>🧮 计算器（数字键「${brokenKey}」失灵）</span>
          ${targetLabel ? `<span style="opacity:0.85;">${targetLabel}</span>` : ''}
        </div>
        <div class="calc-screen num-font">
          <div class="calc-expr">${local.calcExpr || '&nbsp;'}</div>
          <div class="calc-val">${local.calcRes || local.calcExpr || '0'}</div>
        </div>
        ${local.calcWarn ? `<div class="calc-warn">⚠ ${local.calcWarn}</div>` : ''}
        <div class="calc-grid">
          ${keys.map((item) => {
            const isBroken = item.k === brokenKey;
            const isShake = local.calcShakeKey === item.k;
            return `
              <button
                class="calc-key num-font ${item.cls} ${isBroken ? 'is-broken' : ''} ${isShake ? 'is-shake' : ''}"
                data-ck="${item.k}"
                type="button"
                style="${item.span2 ? 'grid-column:span 2;' : ''}"
              >${item.k}</button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function bindBrokenCalculator(mainEl, { brokenKey = '7' }) {
    mainEl.querySelectorAll('[data-ck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ck;
        if (k === brokenKey) {
          audio.gentleWrong();
          local.s0TriedBroken = true;
          local.calcWarn = `按键「${brokenKey}」失灵了！试着输入不含 ${brokenKey} 的替代算式`;
          local.calcShakeKey = k;
          render();
          setTimeout(() => {
            local.calcShakeKey = '';
          }, 360);
          return;
        }
        audio.tap();
        local.calcWarn = '';
        if (k === 'AC') {
          local.calcExpr = '';
          local.calcRes = '';
        } else if (k === '⌫') {
          local.calcRes = '';
          local.calcExpr = local.calcExpr.slice(0, -1);
        } else if (k === '=') {
          const val = evalSimpleExpr(local.calcExpr);
          if (val === null) {
            local.calcWarn = '算式还没有输完整哦，检查一下符号';
          } else {
            local.calcRes = `= ${val}`;
          }
        } else {
          if (local.calcRes) {
            // Starting fresh or continuing from clean expression
            local.calcExpr = '';
            local.calcRes = '';
          }
          if (local.calcExpr.length < 22) {
            local.calcExpr += k;
          }
        }
        render();
      });
    });
  }

  /* ==========================================================================
     STEP 1 (index 0): 知识点 1 · 拆分法（37 − 26，数字键 7 失灵）
     ========================================================================== */
  function renderStep0BrokenCalcSplit(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s0Inputs;

    const aNum = Number(inp.a);
    const bNum = Number(inp.b);
    const splitValid = Number.isInteger(aNum) && Number.isInteger(bNum)
      && aNum > 0 && bNum > 0
      && aNum + bNum === 37
      && !String(aNum).includes('7')
      && !String(bNum).includes('7');
    const ansOk = inp.ans.trim() === '11';

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.a) nextKey = 's0a';
      else if (!inp.b) nextKey = 's0b';
      else if (!inp.ans) nextKey = 's0ans';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">${state.studentName} 想用计算器计算 37 − 26，却发现数字键「7」失灵了。不能直接输入 37，该怎么办呢？</h1>

      <div class="duo-stage" style="gap:10px;">
        ${renderBrokenCalculatorHtml({ brokenKey: '7', targetLabel: '目标：37 − 26' })}

        <div class="duo-method-card" style="gap:9px;">
          <div class="duo-method-head">
            <span class="duo-method-title">拆分法 · 把 37 拆成两个不含「7」的数相加</span>
          </div>
          ${!locked && !checked ? `
            <div style="text-align:center;">
              <span class="duo-blink-red-tip" style="display:inline-block;">
                ${local.s0TriedBroken
                  ? '把 37 拆成两个不含 7 的数，再用上面的计算器验证结果！'
                  : '先试着按一下失灵的「7」，再把 37 拆成两个不含 7 的数！'}
              </span>
            </div>
          ` : ''}
          <div style="display:flex;flex-direction:column;gap:9px;font-size:15px;font-weight:700;color:#172B46;">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
              <span class="num-font">37 =</span>
              ${blankBtnHtml('s0a', inp.a, { locked, checked, isOk: splitValid, isNext: nextKey === 's0a', minW: 52 })}
              <span class="num-font">+</span>
              ${blankBtnHtml('s0b', inp.b, { locked, checked, isOk: splitValid, isNext: nextKey === 's0b', minW: 52 })}
              <span style="font-size:12px;color:#6E7A8B;">（不含数字 7）</span>
            </div>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
              <span>验证结果：<span class="num-font">37 − 26 =</span></span>
              ${blankBtnHtml('s0ans', inp.ans, { locked, checked, isOk: ansOk, isNext: nextKey === 's0ans', minW: 52 })}
            </div>
          </div>
        </div>
      </div>
    `;

    bindBrokenCalculator(mainEl, { brokenKey: '7' });

    const isReady = () => Boolean(inp.a.trim() && inp.b.trim() && inp.ans.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const hasSeven = String(inp.a).includes('7') || String(inp.b).includes('7');
      const ok = splitValid && ansOk;
      recordStepResult(0, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: `✦ 太巧啦！${aNum} + ${bNum} − 26 = 11`,
          msg: `把 37 拆成 ${aNum} + ${bNum}，完美绕开了失灵的「7」，而且算式变了、结果依然是 11！`
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: hasSeven ? '拆出来的数里不能有失灵的「7」哦！' : '再核对一下红框里的拆分或结果哦',
          msg: hasSeven
            ? '因为数字键「7」失灵了，选两个相加等于 37、且都不含数字 7 的数试一试！'
            : '先检查两个数相加是否正好等于 37，再把拆分后的算式输进计算器减 26 验证一下！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's0a', () => local.s0Inputs.a, (v) => { local.s0Inputs.a = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's0b', () => local.s0Inputs.b, (v) => { local.s0Inputs.b = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's0ans', () => local.s0Inputs.ans, (v) => { local.s0Inputs.ans = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 2 (index 1): 知识点 2 · 换数补偿法（37 → 36，动态条形图表现少掉的 1）
     ========================================================================== */
  function renderStep1Compensate(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const pick = local.s1Choice;

    const opts = [
      { id: 'add1', text: '加上 1（+ 1）' },
      { id: 'sub1', text: '减去 1（− 1）' },
      { id: 'none', text: '不用调整' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">还是这台「7」失灵的计算器，换一种方法算 37 − 26：如果先把 37 换成 36，最后应该怎样调整，才能得到正确结果？</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="diff-bar-card">
          <div style="font-size:12.5px;font-weight:800;color:#8A6120;">✦ 条形图观察：把 37 换成 36 后，少了哪一块？</div>
          <div class="diff-row">
            <span class="diff-lbl">原来 37</span>
            <div class="diff-track">
              <div class="diff-fill is-top num-font" style="width:78%;">36（已输入）</div>
              <div class="diff-ghost-one num-font" style="width:16%;">少 1</div>
            </div>
          </div>
          <div class="diff-row">
            <span class="diff-lbl">减去 26</span>
            <div class="diff-track">
              <div class="diff-fill is-bot num-font" style="width:56%;">26</div>
              <div class="diff-gap-bar num-font" style="left:57%;width:21%;">差 10</div>
            </div>
          </div>
          <div style="font-size:12px;color:#5D6A7D;text-align:center;">
            用 36 减 26 只算出了 <strong class="num-font">10</strong>，红色虚框那「少算的 1」还没算进去哦！
          </div>
        </div>

        <div class="duo-method-card" style="gap:9px;">
          <div class="num-font" style="text-align:center;font-size:17px;font-weight:900;color:#173257;padding:4px 0;">
            37 − 26 = 36 − 26 <span style="display:inline-block;padding:1px 9px;border-radius:8px;background:#EAF3FC;border:1.5px solid #4A85BD;color:#144A80;">${pick === 'add1' ? '+ 1' : (pick === 'sub1' ? '− 1' : (pick === 'none' ? '不变' : '?'))}</span>
          </div>
          <div class="duo-reason-section" style="margin-top:0;">
            ${opts.map((o) => {
              let cls = '';
              if (checked) {
                if (o.id === 'add1' && pick === 'add1') cls = 'correct';
                else if (o.id === pick && o.id !== 'add1') cls = 'wrong';
              } else if (pick === o.id) {
                cls = 'selected';
              }
              return `<button class="duo-reason-opt ${cls}" data-s1c="${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
            }).join('')}
          </div>
        </div>

        <div style="text-align:center;">
          <button id="btn-s1-calc" type="button" style="font-size:12.5px;font-weight:700;color:#8D601A;padding:4px 12px;">
            ${local.s1ShowCalc ? '▲ 收起失灵计算器' : '🧮 打开失灵计算器验算一下'}
          </button>
        </div>
        ${local.s1ShowCalc ? renderBrokenCalculatorHtml({ brokenKey: '7', targetLabel: '36 − 26 + 1' }) : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s1c]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s1Choice = b.dataset.s1c;
        local.feedback = null;
        render();
      });
    });

    mainEl.querySelector('#btn-s1-calc')?.addEventListener('click', () => {
      audio.tap();
      local.s1ShowCalc = !local.s1ShowCalc;
      render();
    });

    if (local.s1ShowCalc) bindBrokenCalculator(mainEl, { brokenKey: '7' });

    renderFooter(footerEl, {
      ready: Boolean(pick),
      onCheck: () => {
        const ok = pick === 'add1';
        recordStepResult(1, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 思路超清晰！少算的 1 要加回来！',
            msg: '被减数从 37 换成 36 少了 1，所以 36 − 26 算出的结果也少了 1，最后加上 1 就能补回正确结果 11！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再看看条形图里少掉的那一块哦',
            msg: '把 37 换成 36 时被减数变小了 1，36 − 26 得到 10，比原来的 11 少 1，要怎样才能变回 11？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 3 (index 2): 知识点 3 · 差不变的规律（动态条形图支持同时减1 / 加1 / 恢复）
     ========================================================================== */
  function renderStep2DiffInvariant(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const d = local.s2Delta;
    const topVal = 37 + d;
    const botVal = 26 + d;
    // Scale to 48 max so +5 (42) still fits comfortably inside 100% bar track
    const topPct = Math.round((topVal / 46) * 100);
    const botPct = Math.round((botVal / 46) * 100);
    const gapPct = topPct - botPct;

    const opts = [
      { id: 'big', text: '变大' },
      { id: 'small', text: '变小' },
      { id: 'same', text: '不变' }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">如果 37 和 26 同时减去或加上相同的数，它们的差会发生什么变化？动手试一试！</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="diff-bar-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:13px;font-weight:800;color:#173257;" class="num-font">
              当前算式：${topVal} − ${botVal} = <strong style="color:#1E7549;">${topVal - botVal}</strong>
            </span>
            <span style="font-size:11.5px;font-weight:700;color:#8D601A;">
              ${d === 0 ? '原算式' : (d < 0 ? `同时减 ${Math.abs(d)}` : `同时加 ${d}`)}
            </span>
          </div>

          <div class="diff-row">
            <span class="diff-lbl">被减数</span>
            <div class="diff-track">
              <div class="diff-fill is-top num-font" style="width:${topPct}%;">${topVal}</div>
            </div>
          </div>
          <div class="diff-row">
            <span class="diff-lbl">减数</span>
            <div class="diff-track">
              <div class="diff-fill is-bot num-font" style="width:${botPct}%;">${botVal}</div>
              <div class="diff-gap-bar num-font" style="left:${botPct + 0.5}%;width:${Math.max(14, gapPct - 1)}%;">差 = 11</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:7px;margin-top:2px;">
            <button class="duo-action-pill" id="btn-s2-sub" type="button" style="min-height:38px;font-size:13px;" ${locked || d <= -5 ? 'disabled' : ''}>− 同时减 1</button>
            <button class="duo-action-pill" id="btn-s2-add" type="button" style="min-height:38px;font-size:13px;background:#2A6A9E;" ${locked || d >= 5 ? 'disabled' : ''}>+ 同时加 1</button>
            <button class="duo-action-pill is-soft" id="btn-s2-rst" type="button" style="min-height:38px;font-size:12.5px;padding:0 11px;" ${locked || d === 0 ? 'disabled' : ''}>恢复</button>
          </div>
        </div>

        ${!local.s2TriedShift ? `
          <div style="text-align:center;">
            <span class="duo-blink-red-tip" style="display:inline-block;">点击「− 同时减 1」或「+ 同时加 1」，观察绿色长度差！</span>
          </div>
        ` : `
          <div class="duo-method-card" style="gap:9px;border-color:#DFCFAF;">
            <div class="duo-method-head">
              <span class="duo-method-title">想一想 · 你的发现</span>
            </div>
            <div class="${!local.s2Choice && !checked ? 'duo-blink-red-tip' : ''}" style="font-size:13px;font-weight:800;color:#C93B2B;line-height:1.45;text-align:left;${!local.s2Choice && !checked ? 'display:block;border-radius:10px;padding:6px 10px;' : ''}">
              观察：两个数同时加上或减去相同的数，它们的差会怎样？
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">
              ${opts.map((o) => {
                let cls = '';
                if (checked) {
                  if (o.id === 'same' && local.s2Choice === 'same') cls = 'correct';
                  else if (o.id === local.s2Choice && o.id !== 'same') cls = 'wrong';
                } else if (local.s2Choice === o.id) {
                  cls = 'selected';
                }
                return `<button class="duo-seg-btn ${cls}" data-s2c="${o.id}" type="button" style="min-height:42px;font-size:14.5px;" ${locked ? 'disabled' : ''}>${o.text}</button>`;
              }).join('')}
            </div>
          </div>
        `}
      </div>
    `;

    mainEl.querySelector('#btn-s2-sub')?.addEventListener('click', () => {
      audio.tap();
      local.s2Delta = Math.max(-5, local.s2Delta - 1);
      local.s2TriedShift = true;
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-s2-add')?.addEventListener('click', () => {
      audio.tap();
      local.s2Delta = Math.min(5, local.s2Delta + 1);
      local.s2TriedShift = true;
      local.feedback = null;
      render();
    });
    mainEl.querySelector('#btn-s2-rst')?.addEventListener('click', () => {
      audio.tap();
      local.s2Delta = 0;
      local.feedback = null;
      render();
    });
    mainEl.querySelectorAll('[data-s2c]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s2Choice = b.dataset.s2c;
        local.feedback = null;
        render();
      });
    });

    renderFooter(footerEl, {
      ready: local.s2TriedShift && Boolean(local.s2Choice),
      onCheck: () => {
        const ok = local.s2Choice === 'same';
        recordStepResult(2, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 发现重大数学规律：差不变！',
            msg: '被减数和减数同时减去相同的数，差不变（如 36 − 25 = 11）；同时加上相同的数，差也不变！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再多点几次「同时减 1 / 同时加 1」观察一下',
            msg: '看绿色「差 = 11」那一截的长度和数字，不管一起变长还是变短，它有没有变化？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 4 (index 3): 知识点 4 · 更复杂的按键故障（836 − 477，改变减数！）
     ========================================================================== */
  function renderStep3Complex836(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s3Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.res) nextKey = 's3res';
      else if (!inp.minuend2) nextKey = 's3m2';
    }

    const dirCls = (id) => {
      if (checked) {
        if (id === 'up11' && local.s3DirChoice === 'up11') return 'correct';
        if (id === local.s3DirChoice && id !== 'up11') return 'wrong';
      } else if (local.s3DirChoice === id) return 'selected';
      return '';
    };

    const signCls = (s) => {
      if (checked) {
        if (s === '-' && local.s3Sign === '-') return 'is-ok';
        if (s === local.s3Sign && s !== '-') return 'is-err';
      } else if (local.s3Sign === s) return 'is-sel';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">数字键「7」仍然失灵，${state.studentName} 这次要计算 836 − 477（减数里有两个 7）。用两种方法算一算！</h1>

      <div class="duo-stage" style="gap:10px;">
        <!-- Method 1: Compensate subtrahend -->
        <div class="duo-method-card" style="gap:9px;">
          <div class="duo-method-head">
            <span class="duo-method-title">方法一 · 换数补偿法（把 477 换成 466）</span>
          </div>
          <div style="font-size:13px;color:#475569;line-height:1.5;">
            把减数 <strong class="num-font">477 → 466</strong>（少减了 <strong class="num-font">11</strong>），算出的结果会变大还是变小？
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="duo-seg-btn ${dirCls('up11')}" data-s3d="up11" type="button" ${locked ? 'disabled' : ''}>变大 11</button>
            <button class="duo-seg-btn ${dirCls('down11')}" data-s3d="down11" type="button" ${locked ? 'disabled' : ''}>变小 11</button>
          </div>
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:15px;font-weight:800;color:#173257;padding-top:2px;">
            <span class="num-font">836 − 466</span>
            <span class="sign-toggle-grp">
              <button class="sign-toggle-btn ${signCls('+')}" data-s3s="+" type="button" ${locked ? 'disabled' : ''}>+</button>
              <button class="sign-toggle-btn ${signCls('-')}" data-s3s="-" type="button" ${locked ? 'disabled' : ''}>−</button>
            </span>
            <span class="num-font">11 =</span>
            ${blankBtnHtml('s3res', inp.res, { locked, checked, isOk: inp.res.trim() === '359', isNext: nextKey === 's3res', minW: 58 })}
          </div>
        </div>

        <!-- Method 2: Difference-invariant -->
        <div class="duo-method-card" style="gap:8px;">
          <div class="duo-method-head">
            <span class="duo-method-title">方法二 · 差不变的规律</span>
          </div>
          <div style="font-size:13px;color:#475569;line-height:1.5;">
            如果减数 477 减去了 11（变成 466），被减数也要减 11：
          </div>
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:15px;font-weight:800;color:#173257;">
            <span class="num-font">836 − 11 =</span>
            ${blankBtnHtml('s3m2', inp.minuend2, { locked, checked, isOk: inp.minuend2.trim() === '825', isNext: nextKey === 's3m2', minW: 58 })}
            <span style="font-size:12.5px;font-weight:700;color:#5D6A7D;">→ 再算 <span class="num-font">${inp.minuend2 || '?'} − 466</span></span>
          </div>
        </div>

        <div style="text-align:center;">
          <button id="btn-s3-calc" type="button" style="font-size:12.5px;font-weight:700;color:#8D601A;padding:4px 12px;">
            ${local.s3ShowCalc ? '▲ 收起失灵计算器' : '🧮 打开失灵计算器验算（提示：结果允许出现 7）'}
          </button>
        </div>
        ${local.s3ShowCalc ? renderBrokenCalculatorHtml({ brokenKey: '7', targetLabel: '836 − 477' }) : ''}
      </div>
    `;

    mainEl.querySelectorAll('[data-s3d]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s3DirChoice = b.dataset.s3d;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelectorAll('[data-s3s]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s3Sign = b.dataset.s3s;
        local.feedback = null;
        render();
      });
    });
    mainEl.querySelector('#btn-s3-calc')?.addEventListener('click', () => {
      audio.tap();
      local.s3ShowCalc = !local.s3ShowCalc;
      render();
    });
    if (local.s3ShowCalc) bindBrokenCalculator(mainEl, { brokenKey: '7' });

    const isReady = () => Boolean(local.s3DirChoice && local.s3Sign && inp.res.trim() && inp.minuend2.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = local.s3DirChoice === 'up11'
        && local.s3Sign === '-'
        && inp.res.trim() === '359'
        && inp.minuend2.trim() === '825';
      recordStepResult(3, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 太厉害了！减数变化方向完全拿捏！',
          msg: '少减了 11，得数就变大 11，所以要再减去 11（836−466=370，370−11=359）；用差不变则是 825−466=359！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '注意！这次改变的是“减数”哦',
          msg: '把减数从 477 换成 466，相当于少减了 11，剩下的数反而变大了 11，最后应该加 11 还是减 11？'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's3res', () => local.s3Inputs.res, (v) => { local.s3Inputs.res = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's3m2', () => local.s3Inputs.minuend2, (v) => { local.s3Inputs.minuend2 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 5 (index 4): ② 理知识 · 补全算式变形心法（含拓展：和不变的规律）
     ========================================================================== */
  const SUMMARY_CHIPS = [
    { id: 'sameNum', text: '相同' },
    { id: 'sameVal', text: '不变' },
    { id: 'opp', text: '相反' },
    { id: 'add', text: '相加' }
  ];
  const SUMMARY_ANS = ['add', 'sameVal', 'sameNum', 'opp'];

  function renderStep4Summary(mainEl, footerEl) {
    const slots = local.s4Slots;
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const chipText = (id) => SUMMARY_CHIPS.find((c) => c.id === id)?.text || '';

    const renderSlot = (idx) => {
      const val = slots[idx];
      const isFocused = !checked && local.s4FocusSlot === idx;
      let cls = '';
      if (checked) cls = val === SUMMARY_ANS[idx] ? 'is-correct' : 'is-wrong';
      else if (val) cls = isFocused ? 'is-filled is-focus' : 'is-filled';
      else if (isFocused) cls = 'is-focus';
      const label = val ? chipText(val) : (isFocused ? '▼ 填这里' : '待填');
      return `<button class="duo-word-slot ${cls}" data-slot="${idx}" type="button" ${locked ? 'disabled' : ''}>${label}</button>`;
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt" style="margin:6px 0 10px;">补全算式变形心法</h1>
      <div class="duo-stage" style="gap:14px;">
        <div class="duo-summary-card">
          <div class="duo-summary-item">
            <span class="duo-summary-num">1</span><strong>拆分法：</strong>把不能直接输入的数，用其他不含失灵数字的数${renderSlot(0)}来代替。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">2</span><strong>换数补偿法：</strong>把一个数换成另一个数后，通过适当调整，让计算结果保持${renderSlot(1)}。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">3</span><strong>差不变的规律：</strong>被减数和减数同时加上或减去${renderSlot(2)}的数，差不变。
          </div>
          <div class="duo-summary-item">
            <span class="duo-summary-num">4</span><strong>拓展 · 和不变的规律：</strong>一个加数增加几，另一个加数就减少几，变化方向${renderSlot(3)}，和不变。<span class="num-font" style="font-size:12.5px;color:#6E5B3B;">（例：48 + 23 = 50 + 21）</span>
          </div>
        </div>

        <div class="duo-word-bank">
          ${SUMMARY_CHIPS.map((c) => {
            const used = slots.includes(c.id);
            return `<button class="duo-word-chip ${used ? 'is-used' : ''}" data-chip="${c.id}" type="button" ${locked || used ? 'disabled' : ''}>${c.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.slot);
        audio.tap();
        local.feedback = null;
        if (local.s4Slots[idx]) local.s4Slots[idx] = null;
        local.s4FocusSlot = idx;
        render();
      });
    });

    mainEl.querySelectorAll('[data-chip]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.feedback = null;
        const cid = b.dataset.chip;
        let target = local.s4FocusSlot;
        if (target == null || target < 0 || local.s4Slots[target]) {
          target = local.s4Slots.findIndex((x) => !x);
        }
        if (target >= 0) {
          local.s4Slots[target] = cid;
          const next = local.s4Slots.findIndex((x) => !x);
          local.s4FocusSlot = next >= 0 ? next : -1;
          render();
        }
      });
    });

    const allFilled = slots.every(Boolean);
    renderFooter(footerEl, {
      ready: allFilled,
      onCheck: () => {
        const ok = slots.every((v, i) => v === SUMMARY_ANS[i]);
        recordStepResult(4, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 四大变形心法全掌握！已收录进笔记',
            msg: '差不变要“同增同减”，和不变要“一增一减（方向相反）”，进入「③ 做练习」检验一下吧！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '有词块放错位置啦',
            msg: '点一下红框里的词块退回重放：区分清楚“差不变”是同向变化，“和不变”是一增一减哦！'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 6 (index 5): ③ 做练习 1/3 — ★☆☆ 算式变形（基础巩固）
     ========================================================================== */
  function renderStep5EquationTransform(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s5Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.q1) nextKey = 's5q1';
      else if (!inp.q2) nextKey = 's5q2';
      else if (!inp.q3) nextKey = 's5q3';
      else if (!inp.q4num) nextKey = 's5q4n';
    }

    const signCls = (s) => {
      if (checked) {
        if (s === '+' && local.s5Q4Sign === '+') return 'is-ok';
        if (s === local.s5Q4Sign && s !== '+') return 'is-err';
      } else if (local.s5Q4Sign === s) return 'is-sel';
      return '';
    };

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">在下面的空格中填入合适的数或运算符号，使等式成立。</h1>

      <div class="duo-stage" style="gap:9px;">
        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>198 + 39 = 200 +</span>
            ${blankBtnHtml('s5q1', inp.q1, { locked, checked, isOk: inp.q1.trim() === '37', isNext: nextKey === 's5q1', minW: 54 })}
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>125 + 269 =</span>
            ${blankBtnHtml('s5q2', inp.q2, { locked, checked, isOk: inp.q2.trim() === '124', isNext: nextKey === 's5q2', minW: 56 })}
            <span>+ 270</span>
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>105 − 67 = 99 − 67 +</span>
            ${blankBtnHtml('s5q3', inp.q3, { locked, checked, isOk: inp.q3.trim() === '6', isNext: nextKey === 's5q3', minW: 50 })}
          </div>
        </div>

        <div class="duo-dual-card" style="justify-content:center;">
          <div class="num-font" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;font-size:16.5px;font-weight:800;color:#173257;">
            <span>317 − 99 = 317 − 100</span>
            <span class="sign-toggle-grp">
              <button class="sign-toggle-btn ${signCls('+')}" data-s5s="+" type="button" ${locked ? 'disabled' : ''}>+</button>
              <button class="sign-toggle-btn ${signCls('-')}" data-s5s="-" type="button" ${locked ? 'disabled' : ''}>−</button>
            </span>
            ${blankBtnHtml('s5q4n', inp.q4num, { locked, checked, isOk: inp.q4num.trim() === '1', isNext: nextKey === 's5q4n', minW: 48 })}
          </div>
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s5s]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.s5Q4Sign = b.dataset.s5s;
        local.feedback = null;
        render();
      });
    });

    const isReady = () => Boolean(inp.q1.trim() && inp.q2.trim() && inp.q3.trim() && local.s5Q4Sign && inp.q4num.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.q1.trim() === '37'
        && inp.q2.trim() === '124'
        && inp.q3.trim() === '6'
        && local.s5Q4Sign === '+'
        && inp.q4num.trim() === '1';
      recordStepResult(5, ok);
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '✦ 4 道等式变形全部命中！',
          msg: '和不变（37、124）、被减数补偿（+6）、减数多减 1 要加回 1（+1），每一种都稳稳掌握啦！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再检查一下红框里的等式哦',
          msg: '加法看“一增一减和不变”；减法看清楚变的是被减数还是减数：多减了要加回，少算了也要补回！'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's5q1', () => local.s5Inputs.q1, (v) => { local.s5Inputs.q1 = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5q2', () => local.s5Inputs.q2, (v) => { local.s5Inputs.q2 = v; }, { locked, maxLen: 3, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5q3', () => local.s5Inputs.q3, (v) => { local.s5Inputs.q3 = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's5q4n', () => local.s5Inputs.q4num, (v) => { local.s5Inputs.q4num = v; }, { locked, maxLen: 2, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     STEP 7 (index 6): ③ 做练习 2/3 — ★★☆ 哪种方法可行？（527 − 247，按键 5 失灵）
     ========================================================================== */
  function renderStep6MultiChoice(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const picks = local.s6Picks;

    const options = [
      { id: 'A', text: 'A. 427 − 247 + 100', ok: true },
      { id: 'B', text: 'B. 627 − 247 − 100', ok: true },
      { id: 'C', text: 'C. 327 − 47', ok: true },
      { id: 'D', text: 'D. 427 − 247 − 100', ok: false },
      { id: 'E', text: 'E. 527 − 247', ok: false }
    ];

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">学校义卖活动共收入 527 元，购买材料花费 247 元。记账时计算器的数字键「5」失灵了，下面哪些算式既能输入又能得到正确结果？（可多选）</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="padding:10px 12px;background:#FBF7EE;border-color:#DFCFAF;gap:6px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:13px;font-weight:700;color:#2A3B52;">
            <span>义卖收入 <strong class="num-font">527 元</strong></span>
            <span>材料支出 <strong class="num-font">247 元</strong></span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;padding-top:5px;border-top:1px dashed #E2D5BC;">
            <span class="num-font" style="font-size:14px;font-weight:800;color:#173257;">待计算：527 − 247</span>
            <span style="font-size:12px;font-weight:800;color:#C93B2B;background:#FCECE9;border:1px solid #E5B2A8;padding:2px 8px;border-radius:999px;">数字键「5」失灵</span>
          </div>
        </div>

        <div class="duo-reason-section" style="margin-top:0;">
          ${options.map((o) => {
            const sel = picks.includes(o.id);
            let cls = '';
            if (checked) {
              if (o.ok && sel) cls = 'correct';
              else if (!o.ok && sel) cls = 'wrong';
              else if (o.ok && !sel) cls = 'wrong';
            } else if (sel) {
              cls = 'selected';
            }
            return `<button class="duo-reason-opt num-font ${cls}" data-s6o="${o.id}" type="button" ${locked ? 'disabled' : ''}>${o.text}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    mainEl.querySelectorAll('[data-s6o]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        local.feedback = null;
        const id = b.dataset.s6o;
        const idx = local.s6Picks.indexOf(id);
        if (idx >= 0) local.s6Picks.splice(idx, 1);
        else local.s6Picks.push(id);
        render();
      });
    });

    renderFooter(footerEl, {
      ready: picks.length > 0,
      onCheck: () => {
        const ok = picks.length === 3 && picks.includes('A') && picks.includes('B') && picks.includes('C');
        recordStepResult(6, ok);
        if (ok) {
          audio.correct();
          local.feedback = {
            ok: true,
            head: '✦ 火眼金睛！A、B、C 全选对了！',
            msg: 'A、B 是换数补偿法，C 是同减 200 的差不变法；D 补偿方向反了，E 含有失灵的数字「5」输不进去！'
          };
        } else {
          audio.gentleWrong();
          local.feedback = {
            ok: false,
            canRetry: true,
            head: '再逐个检查一下两个条件哦',
            msg: '既要保证算式里不含失灵的数字「5」，又要保证变形后的结果和 527 − 247 相等，看看有没有漏选或多选？'
          };
        }
        render();
      }
    });
  }

  /* ==========================================================================
     STEP 8 (index 7): ③ 做练习 3/3 — ★★★ 计算器错误侦探（逆向推理）
     ========================================================================== */
  function renderStep7ErrorDetective(mainEl, footerEl) {
    const locked = Boolean(local.feedback?.ok);
    const checked = Boolean(local.feedback);
    const inp = local.s7Inputs;

    let nextKey = null;
    if (!checked && !locked && !local.activeBlankKey) {
      if (!inp.case1) nextKey = 's7c1';
      else if (!inp.case2) nextKey = 's7c2';
    }

    mainEl.innerHTML = `
      <h1 class="duo-prompt-stem">赫尔墨斯正在清点宝库里的金币。原来有 597 枚金币，取走 324 枚。他用计算器算剩余金币时按错了一个数字键，导致结果比正确结果少 30。他实际输入的减法算式可能是什么？找出两种可能。</h1>

      <div class="duo-stage" style="gap:10px;">
        <div class="duo-method-card" style="padding:10px 12px;background:#FBF7EE;border-color:#DFCFAF;gap:5px;">
          <div style="font-size:12.5px;font-weight:800;color:#8D601A;">🏛️ 宝库金币清点记录</div>
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <span class="num-font" style="font-size:15px;font-weight:900;color:#173257;">原算式：597 − 324</span>
            <span style="font-size:12.5px;font-weight:800;color:#C93B2B;">错误结果比正确结果少 30</span>
          </div>
        </div>

        <div class="duo-method-card" style="gap:10px;">
          <div style="display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:13.5px;font-weight:700;color:#3A4A60;">情况一：只按错了被减数中的一个数字</div>
            <div class="num-font" style="display:flex;align-items:center;gap:6px;font-size:17px;font-weight:800;color:#173257;">
              ${blankBtnHtml('s7c1', inp.case1, { locked, checked, isOk: inp.case1.trim() === '567', isNext: nextKey === 's7c1', minW: 64 })}
              <span>− 324</span>
            </div>
          </div>

          <div style="height:1px;background:#EFE7D8;"></div>

          <div style="display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:13.5px;font-weight:700;color:#3A4A60;">情况二：只按错了减数中的一个数字</div>
            <div class="num-font" style="display:flex;align-items:center;gap:6px;font-size:17px;font-weight:800;color:#173257;">
              <span>597 −</span>
              ${blankBtnHtml('s7c2', inp.case2, { locked, checked, isOk: inp.case2.trim() === '354', isNext: nextKey === 's7c2', minW: 64 })}
            </div>
          </div>
        </div>

        ${!locked ? `
          <div style="text-align:center;">
            ${local.s7HintOpen
              ? `<div class="hint-box" style="margin-top:0;text-align:left;">💡 侦探线索：结果比原来<strong>少了 30</strong>（也就是少了 3 个十）：<br>• 如果只按错了<strong>被减数</strong>，说明被减数比 597 少了 30；<br>• 如果只按错了<strong>减数</strong>，说明减数比 324 多减了 30！</div>`
              : `<button id="btn-s7-hint" type="button" style="font-size:13px;font-weight:700;color:#9C6F23;padding:4px 12px;">💡 需要一点提示？</button>`}
          </div>
        ` : ''}
      </div>
    `;

    mainEl.querySelector('#btn-s7-hint')?.addEventListener('click', () => {
      audio.tap();
      local.s7HintOpen = true;
      render();
    });

    const isReady = () => Boolean(inp.case1.trim() && inp.case2.trim());
    const doCheck = () => {
      if (!isReady()) return;
      keypad.close();
      const ok = inp.case1.trim() === '567' && inp.case2.trim() === '354';
      recordStepResult(7, ok);
      local.challengeSolved = ok;
      if (ok) {
        audio.correct();
        local.feedback = {
          ok: true,
          head: '⚡ 破案成功！超级算式侦探！',
          msg: '情况一：被减数少 30 → 567 − 324；情况二：减数多 30 → 597 − 354，两种都只错了一个十位数字！'
        };
      } else {
        audio.gentleWrong();
        local.feedback = {
          ok: false,
          canRetry: true,
          head: '再顺着“差少了 30”倒推一下哦',
          msg: '想一想：要让减法结果变小 30，被减数应该变小还是变大？减数又应该变大还是变小？（需要线索可以点上方提示）'
        };
      }
      render();
    };

    bindKeypadBlank(mainEl, 's7c1', () => local.s7Inputs.case1, (v) => { local.s7Inputs.case1 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });
    bindKeypadBlank(mainEl, 's7c2', () => local.s7Inputs.case2, (v) => { local.s7Inputs.case2 = v; }, { locked, maxLen: 4, onUpdate: () => syncCheckBtn(isReady(), doCheck) });

    renderFooter(footerEl, { ready: isReady(), onCheck: doCheck });
  }

  /* ==========================================================================
     VICTORY SCREEN — Dark Mount Olympus Backdrop + Frosted Card + Calc Medal
     ========================================================================== */
  function finishLessonVictory() {
    local.step = TOTAL_STEPS;
    audio.playConfettiCelebration();
    onComplete?.({
      templeId: 't03',
      lessonId: 't03-l3',
      coreCorrect: Math.min(4, Math.ceil((local.correctCount / TOTAL_STEPS) * 4)),
      coreTotal: 4,
      challengeSolved: local.challengeSolved
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function renderVictory() {
    const earnedStars = 3;
    const earnedEnergy = local.challengeSolved ? 30 : 20;

    container.innerHTML = `
      <div class="duo-shell" style="position:relative;justify-content:center;padding:20px 18px;background-color:#091424;background-image:linear-gradient(180deg, rgba(7,15,29,0.42) 0%, rgba(10,21,38,0.28) 50%, rgba(7,15,29,0.58) 100%), url('./assets/processed/olympus_backdrop_dark.jpg?v=31');background-size:cover;background-position:center;overflow:hidden;">
        <canvas id="victory-confetti-canvas" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;" aria-hidden="true"></canvas>

        <section class="victory-card" style="position:relative;z-index:4;max-width:440px;width:100%;margin:0 auto;padding:24px 20px 22px;background:linear-gradient(160deg, rgba(11,23,43,0.70) 0%, rgba(18,36,64,0.58) 100%);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);border:0.75px solid rgba(235,202,134,0.42);box-shadow:0 18px 46px rgba(4,10,22,0.58), inset 0 0.5px 0 rgba(255,244,210,0.14);">
          <div style="display:flex;justify-content:center;margin:0 auto 6px;">
            ${renderOrnateVictoryMedalSVG('calc', 'u3l3')}
          </div>
          <div style="font-size:12px;letter-spacing:0.12em;color:#F3D282;margin-bottom:4px;">第三单元第 03 课通关 · 《按键失灵了》勋章已点亮</div>
          <h2 class="victory-title">太棒了 ${state.studentName}！</h2>
          <p style="margin:0;font-size:13.5px;color:rgba(250,242,227,0.88);">《按键失灵了》学例题 · 理知识 · 做练习 8 关全通！</p>

          <div class="victory-stats">
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">${local.correctCount}/${TOTAL_STEPS}</div>
              <div class="v-stat-label">首次答对</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">+${earnedStars} ★</div>
              <div class="v-stat-label">智慧星星</div>
            </div>
            <div class="v-stat-box" style="background:rgba(255,255,255,0.08);backdrop-filter:blur(6px);">
              <div class="v-stat-num num-font">+${earnedEnergy} ⚡</div>
              <div class="v-stat-label">神殿能量</div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;">
            <button class="btn-gold btn-full-width" id="btn-v-home" type="button">返回奥林匹斯圣山</button>
            <button class="icon-pill" id="btn-v-notes" type="button" style="height:40px;justify-content:center;width:100%;">📖 回看本课笔记</button>
          </div>
        </section>
      </div>
    `;

    startVictoryConfetti(container.querySelector('#victory-confetti-canvas'));

    container.querySelector('#btn-v-home')?.addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-v-notes')?.addEventListener('click', openNotesModal);
  }

  /* ==========================================================================
     MAIN RENDER & SESSION INIT
     ========================================================================== */
  function render() {
    if (local.step >= TOTAL_STEPS) {
      renderVictory();
      return;
    }

    const kpHtml = STEP_KP_BANNERS[local.step] || '';

    container.innerHTML = `
      <div class="duo-shell">
        <header class="duo-topbar has-kp-banner">
          <div class="duo-topbar-row1">
            <div class="duo-topbar-left">
              <button class="duo-close-btn" id="btn-duo-close" type="button" aria-label="返回圣山">✕</button>
            </div>
            <div class="duo-topbar-titles">
              <div class="duo-topbar-unit">第三单元 · 等量代换</div>
              <div class="duo-topbar-lesson">第3课 · 按键失灵了</div>
            </div>
            <div class="duo-topbar-right">
              <button class="duo-tool-btn is-compact" id="btn-duo-notes" type="button">笔记</button>
            </div>
          </div>
          <div class="duo-kp-banner">${kpHtml}</div>
        </header>

        ${renderPhaseTabs()}

        <main class="duo-main" id="duo-main"></main>
        <footer class="duo-footer ${local.feedback ? (local.feedback.ok ? 'is-correct' : 'is-wrong') : ''}" id="duo-footer"></footer>
      </div>
    `;

    container.querySelector('#btn-duo-close').addEventListener('click', () => {
      audio.tap();
      leaveLesson();
    });
    container.querySelector('#btn-duo-notes').addEventListener('click', openNotesModal);

    const mainEl = container.querySelector('#duo-main');
    const footerEl = container.querySelector('#duo-footer');

    switch (local.step) {
      case 0: renderStep0BrokenCalcSplit(mainEl, footerEl); break;
      case 1: renderStep1Compensate(mainEl, footerEl); break;
      case 2: renderStep2DiffInvariant(mainEl, footerEl); break;
      case 3: renderStep3Complex836(mainEl, footerEl); break;
      case 4: renderStep4Summary(mainEl, footerEl); break;
      case 5: renderStep5EquationTransform(mainEl, footerEl); break;
      case 6: renderStep6MultiChoice(mainEl, footerEl); break;
      case 7: renderStep7ErrorDetective(mainEl, footerEl); break;
    }

    session.mountProgressNav(mainEl);
    session.persist();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  const session = createLessonSession({
    lessonId: 't03-l3',
    templeId: 't03',
    totalSteps: TOTAL_STEPS,
    local,
    onRender: render,
    onVictory: finishLessonVictory,
    onLeave: () => {
      document.body.classList.add('olympus-dark-body');
      onBack?.();
    }
  });

  if (ctx.previewVictory) {
    local.step = TOTAL_STEPS;
    local.correctCount = TOTAL_STEPS;
    local.challengeSolved = true;
    renderVictory();
    return;
  }

  render();
}
