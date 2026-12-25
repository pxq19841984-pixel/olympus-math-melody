// 奥林匹斯数学冒险 · Stereoscopic Mount Olympus S-Path Home Page (v3)
// - All Heiti (黑体) crisp typography
// - Realistic 3D relief-shaded Mount Olympus panoramic backdrop
// - Alternating composition:
//     Odd (01,03,05,07,09): [God on LEFT edge of Temple] | [Temple Info + Inline Highlightable Chapters on RIGHT]
//     Even (02,04,06,08):   [Temple Info + Inline Highlightable Chapters on LEFT] | [Temple + God on RIGHT edge]
// - Wise Ancient Greek Dorian Lyre Home BGM (fades out when studying, returns on Home!)

import { audio } from './audio.js?v=224';
import { narrationSync } from './narration-sync.js?v=224';
import {
  TEMPLES,
  HIDDEN_ISLAND,
  SUMMIT_TRIAL,
  getWisdomLevel,
  getTempleMaxStars
} from './olympus-data.js?v=224';
import {
  renderMythSymbolSVG,
  renderSculpturalTempleSVG,
  renderSculpturalGodSVG,
  renderEmbossedCoinSVG,
  renderOrnateVictoryMedalSVG,
  preloadLessonVictoryMedal,
  renderMonumentCloudWorldSVG
} from './olympus-svgs.js?v=224';
import {
  loadState,
  saveState,
  getTotalStars,
  getLitTempleCount,
  applyPreviewPreset,
  exportProgressCode,
  importProgressCode,
  resetProgress,
  getAllLessonDrafts,
  getMostRecentDraft,
  loadLessonDraft,
  getActiveLessonId,
  clearActiveLessonId,
  hasSeenLessonIntro,
  markLessonIntroSeen
} from './storage.js?v=224';
import {
  hasLessonIntro,
  showLessonIntroOverlay,
  preloadLessonIntroAudio,
  preloadPriorityIntroAudios
} from './lesson-intro.js?v=224';

// Prevent accidental double-tap / two-finger pinch zoom on iOS Safari, iPadOS & WeChat WebView
// (Does NOT block single-finger rapid taps on keypad, pixel grid, or buttons.)
(function installAntiZoomGuard() {
  if (typeof document === 'undefined') return;
  const prevent = (e) => { if (e.cancelable) e.preventDefault(); };
  document.addEventListener('gesturestart', prevent, { passive: false });
  document.addEventListener('gesturechange', prevent, { passive: false });
  document.addEventListener('gestureend', prevent, { passive: false });
  const preventMultiTouch = (e) => {
    if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
  };
  document.addEventListener('touchstart', preventMultiTouch, { passive: false });
  document.addEventListener('touchmove', preventMultiTouch, { passive: false });
  document.addEventListener('dblclick', (e) => {
    if (!e.target?.closest?.('input, textarea')) prevent(e);
  }, { passive: false });
})();
// Lazy on-demand lesson module loaders — Home boot loads ZERO lesson JS files until a lesson is opened!
const PLAYABLE_LESSONS = {
  't01-l1': () => import('./lessons/u1-l1-juanjiu.js?v=224').then((m) => m.mountUnit1Lesson1Juanjiu),
  't01-l2': () => import('./lessons/u1-l2-tushu.js?v=224').then((m) => m.mountUnit1Lesson2Tushu),
  't01-l3': () => import('./lessons/u1-l3-dushu.js?v=224').then((m) => m.mountUnit1Lesson3Dushu),
  't01-l4': () => import('./lessons/u1-l4-yanxue.js?v=224').then((m) => m.mountUnit1Lesson4Yanxue),
  't01-l5': () => import('./lessons/u1-l5-guilv.js?v=224').then((m) => m.mountUnit1Lesson5Guilv),
  't01-l6': () => import('./lessons/u1-l6-fuxi.js?v=224').then((m) => m.mountUnit1Lesson6Fuxi),
  't02-l1': () => import('./lessons/u2-l1-fenlei.js?v=224').then((m) => m.mountUnit2Lesson1Fenlei),
  't02-l2': () => import('./lessons/u2-l2-sanjiao.js?v=224').then((m) => m.mountUnit2Lesson2Sanjiao),
  't02-l3': () => import('./lessons/u2-l3-sibian.js?v=224').then((m) => m.mountUnit2Lesson3Sibian),
  't02-l4': () => import('./lessons/u2-l4-fuxi.js?v=224').then((m) => m.mountUnit2Lesson4Fuxi),
  't03-l1': () => import('./lessons/u3-l1-tianping.js?v=224').then((m) => m.mountUnit3Lesson1Tianping),
  't03-l2': () => import('./lessons/u3-l2-duihuan.js?v=224').then((m) => m.mountUnit3Lesson2Duihuan),
  't03-l3': () => import('./lessons/u3-l3-anjie.js?v=224').then((m) => m.mountUnit3Lesson3Anjie),
  't03-l4': () => import('./lessons/u3-l4-huanshu.js?v=224').then((m) => m.mountUnit3Lesson4Huanshu),
  't04-l1': () => import('./lessons/u4-l1-duliangheng.js?v=224').then((m) => m.mountUnit4Lesson1Duliangheng),
  't05-l1': () => import('./lessons/u5-l1-chigui.js?v=224').then((m) => m.mountUnit5Lesson1Chigui),
  't05-l2': () => import('./lessons/u5-l2-bushi.js?v=224').then((m) => m.mountUnit5Lesson2Bushi),
  't05-l3': () => import('./lessons/u5-l3-dengchang.js?v=224').then((m) => m.mountUnit5Lesson3Dengchang),
  't05-l4': () => import('./lessons/u5-l4-lucheng.js?v=224').then((m) => m.mountUnit5Lesson4Lucheng),
  't05-l5': () => import('./lessons/u5-l5-sanjiao.js?v=224').then((m) => m.mountUnit5Lesson5Sanjiao),
  't06-l1': () => import('./lessons/u6-l1-mianji.js?v=224').then((m) => m.mountUnit6Lesson1Mianji),
  't07-l1': () => import('./lessons/u7-l1-fenyifen1.js?v=224').then((m) => m.mountUnit7Lesson1Fenyifen1),
  't07-l2': () => import('./lessons/u7-l2-fenyifen2.js?v=224').then((m) => m.mountUnit7Lesson2Fenyifen2),
  't07-l3': () => import('./lessons/u7-l3-fenyifen3.js?v=224').then((m) => m.mountUnit7Lesson3Fenyifen3)
};

if (!document.querySelector('link[href*="olympus-map.css"]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = './css/olympus-map.css?v=224';
  document.head.appendChild(link);
}
document.body.classList.add('olympus-dark-body');

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

const appEl = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

let state = loadState();
audio.setEnabled(state.soundEnabled);

let userHasScrolled = false;
let resumeModalDismissedThisVisit = false;
// Testing-phase switch: always show the God opening modal when opening any lesson from Home
// (flip to false for production release so it plays only on first entry & never replays mid-lesson).
const INTRO_TEST_ALWAYS_SHOW = true;
const unlockAudioOnce = () => {
  audio.unlockOnGesture();
  narrationSync.unlockOnGesture();
  syncSoundButton();
};
window.addEventListener('pointerdown', unlockAudioOnce, { once: true, passive: true });
window.addEventListener('wheel', () => { userHasScrolled = true; }, { passive: true });
window.addEventListener('touchstart', () => { userHasScrolled = true; }, { passive: true });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const existing = document.querySelector('.toast-banner');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'toast-banner';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function syncSoundButton() {
  const btn = document.getElementById('btn-hud-sound');
  if (!btn) return;
  btn.textContent = state.soundEnabled ? '♪' : '🔇';
  btn.classList.toggle('is-playing', state.soundEnabled && audio.bgmPlaying);
}

function triggerAllLitCelebrationSparks() {
  audio.victory();
  for (let i = 0; i < 28; i++) {
    setTimeout(() => {
      const sp = document.createElement('div');
      sp.className = 'celebration-spark';
      sp.style.left = `${4 + Math.random() * 92}%`;
      sp.style.animationDuration = `${2.4 + Math.random() * 1.6}s`;
      sp.style.width = `${5 + Math.random() * 5}px`;
      sp.style.height = sp.style.width;
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 4200);
    }, i * 75);
  }
}

function statusMeta(status) {
  switch (status) {
    case 'ready-first':
      return { label: '待解锁', cls: 'status-ready-first' };
    case 'studying':
      return { label: '探索中', cls: 'status-studying' };
    case 'lit':
      return { label: '✦ 已点亮', cls: 'status-lit' };
    default:
      return { label: '待解锁', cls: 'status-locked' };
  }
}

// Winding S-curve mountain trail connecting Foot -> Temple 01 -> Temple 02 ... -> Temple 09 -> Summit
function drawSPathSVG() {
  const svg = document.getElementById('s-path-svg');
  const col = document.getElementById('mountain-column');
  if (!svg || !col) return;

  const colRect = col.getBoundingClientRect();
  const w = colRect.width;
  const h = colRect.height;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  const points = [];
  const footEl = document.getElementById('mountain-foot');
  if (footEl) {
    const r = footEl.getBoundingClientRect();
    points.push({ x: w * 0.5, y: r.top - colRect.top + 32, lit: true });
  }

  TEMPLES.forEach((t) => {
    const btn = col.querySelector(`[data-temple-hit="${t.id}"]`);
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const cx = (r.left + r.right) / 2 - colRect.left;
    const cy = (r.top + r.bottom) / 2 - colRect.top;
    const st = state.templeProgress[t.id]?.status || 'locked';
    points.push({ x: cx, y: cy, lit: st === 'lit' });
  });

  const summitEl = document.getElementById('summit-visual-btn');
  if (summitEl) {
    const r = summitEl.getBoundingClientRect();
    const allLit = getLitTempleCount(state) === TEMPLES.length;
    points.push({ x: w * 0.5, y: (r.top + r.bottom) / 2 - colRect.top + 32, lit: allLit });
  }

  let pathsHtml = '';
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const midY = (p1.y + p2.y) / 2;
    const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    const segLit = p1.lit && p2.lit;
    // Ultra-fine hairline dashed path
    pathsHtml += `
      <path d="${d}" fill="none"
        stroke="${segLit ? 'rgba(218, 178, 98, 0.74)' : 'rgba(166, 192, 224, 0.28)'}"
        stroke-width="${segLit ? '0.95' : '0.75'}"
        stroke-dasharray="3 5"
        stroke-linecap="round"/>
    `;
  }
  svg.innerHTML = pathsHtml;
}

function renderTempleNode(temple, idxFromFoot, isCurrentActive = false) {
  const prog = state.templeProgress[temple.id] || { status: 'locked', stars: 0, completedLessons: [] };
  const completedSet = new Set(prog.completedLessons || []);
  const meta = statusMeta(prog.status);
  const sideCls = temple.side === 'left' ? 'side-left' : 'side-right';

  const imgLoadAttr = isCurrentActive || prog.status === 'lit' ? 'loading="eager"' : 'loading="lazy"';
  const imgPrioAttr = isCurrentActive ? ' fetchpriority="high"' : '';

  const templeArt = temple.templeImg
    ? `<img class="temple-img" src="${temple.templeImg}?v=224" alt="${temple.templeName}" ${imgLoadAttr}${imgPrioAttr} decoding="async" />`
    : renderSculpturalTempleSVG(temple.templeSvgKey);

  const godArt = temple.godImg
    ? `<img class="god-img" src="${temple.godImg}?v=224" alt="${temple.godName}" ${imgLoadAttr}${imgPrioAttr} decoding="async" />`
    : renderSculpturalGodSVG(temple.godSvgKey);

  // Highlight ONLY the single next unlearned lesson in the current active unlit temple!
  const allDrafts = getAllLessonDrafts();
  let nextMarked = false;

  const chapterRowsHtml = temple.lessons.map((l) => {
    const isDone = completedSet.has(l.id);
    const isNext = !isDone && isCurrentActive && !nextMarked;
    if (isNext) nextMarked = true;
    // Strict rule: completed lessons = luminous gold; unstarted or unfinished = cool matte silver-gray
    const isGoldCoin = isDone;
    return `
      <button class="chapter-coin-row ${isDone ? 'is-done' : ''}" data-open-lesson="${temple.id}:${l.id}" type="button">
        <span class="coin-medallion-wrap">${renderEmbossedCoinSVG(l.badge || 'shield', isGoldCoin, l.id)}</span>
        <span class="chapter-coin-title">${l.title}</span>
      </button>
    `;
  }).join('');

  return `
    <article class="temple-node ${sideCls} state-${prog.status}" data-temple-node="${temple.id}">
      <!-- Temple + Guardian God Visual Group -->
      <div class="temple-visual-group">
        <button class="temple-hit-btn" data-open-temple="${temple.id}" data-temple-hit="${temple.id}" type="button" aria-label="进入 ${temple.templeName}">
          <div class="temple-aura"></div>
          <div class="sacred-halo"></div>
          ${templeArt}
          <div class="temple-mist"></div>
        </button>

        <div class="god-float-slot" style="--float-delay: ${(idxFromFoot * 0.42).toFixed(2)}s;">
          <div class="god-figure-wrap">
            ${godArt}
          </div>
          <span class="god-name-tag">${temple.godName}</span>
        </div>
      </div>

      <!-- Embossed Laurel Coin & Text Chapter List (NO 待解锁 tag — color tells status naturally!) -->
      <div class="temple-info-col">
        <button class="info-head-btn" data-open-temple="${temple.id}" type="button">
          <div class="info-title-row">
            <span class="info-temple-name">${temple.templeName}</span>
          </div>
          <div class="info-unit-line">${temple.unitLabel}：${temple.unitTitle}</div>
        </button>

        <div class="chapter-coin-list" aria-label="${temple.unitTitle}小节列表">
          ${chapterRowsHtml}
        </div>
      </div>
    </article>
  `;
}

function scrollToFocusSection(targetTempleId, targetLessonId = null, smooth = false) {
  const behavior = smooth ? 'smooth' : 'instant';
  if (targetTempleId) {
    const lessonEl = targetLessonId
      ? document.querySelector(`[data-open-lesson="${targetTempleId}:${targetLessonId}"]`)
      : null;
    const node = lessonEl || document.querySelector(`[data-temple-node="${targetTempleId}"]`);
    if (node) {
      const rect = node.getBoundingClientRect();
      const absTop = rect.top + window.scrollY;
      const desiredTop = absTop - Math.max(88, (window.innerHeight - rect.height) * 0.45);
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: Math.max(0, Math.min(maxY, desiredTop)), behavior });
      return;
    }
  }
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  window.scrollTo({ top: maxY, behavior });
}

function openResumeDraftModal(draft) {
  openModal(`
    <div class="modal-head">
      <div>
        <div style="font-size:11.5px;color:#B88940;font-weight:700;">${escapeHtml(draft.unitLabel)} · ${escapeHtml(draft.unitTitle)}</div>
        <h3 style="margin:2px 0 0;font-size:18px;">继续上次的冒险？</h3>
      </div>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>

    <div style="padding:11px 13px;border-radius:12px;background:#F6F0E3;border:1px solid #DFD2BA;font-size:13.5px;color:#273447;line-height:1.6;margin-bottom:15px;">
      你上次学到 <strong>《${escapeHtml(draft.lessonTitle)}》</strong> 第 <strong>${draft.step + 1}/${draft.totalSteps}</strong> 题（已完成 ${draft.doneRequired}/${draft.totalRequired} 题），之前的答题与操作进度都已保存好啦！
    </div>

    <div style="display:flex;flex-direction:column;gap:9px;">
      <button class="duo-cta-btn is-ready" id="btn-resume-now" type="button" style="width:100%;">接着上次做</button>
      <button class="duo-gate-later" id="btn-resume-map" type="button">先看地图</button>
    </div>
  `, (root, close) => {
    const dismissAndFocus = () => {
      resumeModalDismissedThisVisit = true;
      close();
      requestAnimationFrame(() => {
        drawSPathSVG();
        scrollToFocusSection(draft.templeId, draft.lessonId, false);
      });
    };
    root.querySelector('.modal-close')?.addEventListener('click', () => {
      resumeModalDismissedThisVisit = true;
      requestAnimationFrame(() => {
        drawSPathSVG();
        scrollToFocusSection(draft.templeId, draft.lessonId, false);
      });
    });
    root.querySelector('#btn-resume-map')?.addEventListener('click', () => {
      audio.tap();
      dismissAndFocus();
    });
    root.querySelector('#btn-resume-now')?.addEventListener('click', () => {
      audio.tap();
      close();
      openFullScreenLesson(draft.lessonId, { skipIntro: true });
    });
  });
}

function syncTempleStatuses() {
  let foundCurrent = false;
  TEMPLES.forEach((t) => {
    const p = state.templeProgress[t.id];
    if (!p) return;
    const doneCount = (p.completedLessons || []).length;
    if (doneCount >= t.lessons.length || p.unitTestPassed) {
      p.status = 'lit';
    } else if (!foundCurrent) {
      foundCurrent = true;
      p.status = doneCount > 0 ? 'studying' : 'ready-first';
    } else {
      p.status = doneCount > 0 ? 'studying' : 'locked';
    }
  });
}

function renderHome(autoFocus = false, { checkResumeModal = false } = {}) {
  syncTempleStatuses();
  audio.enterHome();

  const totalStars = getTotalStars(state);
  const litCount = getLitTempleCount(state);
  const allLit = litCount === TEMPLES.length;
  const wisdom = getWisdomLevel(totalStars);

  const recentDraft = getMostRecentDraft(PLAYABLE_LESSONS);
  const currentActiveTempleId = TEMPLES.find((t) => state.templeProgress[t.id]?.status !== 'lit')?.id || null;

  // Highest temple (beyond pre-synced U1/U2) where the user already completed at least 1 lesson
  let highestDoneTemple = null;
  let highestDoneLessonId = null;
  for (let i = TEMPLES.length - 1; i >= 2; i--) {
    const t = TEMPLES[i];
    const doneList = state.templeProgress[t.id]?.completedLessons || [];
    if (doneList.length > 0) {
      highestDoneTemple = t;
      highestDoneLessonId = doneList[doneList.length - 1];
      break;
    }
  }

  // Auto-focus priority:
  // 1) Most recent actual study activity (comparing state.lastStudy.at vs recentDraft.updatedAt)
  // 2) For existing progress before lastStudy existed: highest temple with completed lessons if newer/higher than stale draft
  // 3) Unfinished draft temple
  // 4) Next unlit temple (currentActiveTempleId)
  const lastStudy = state.lastStudy || null;
  const draftIsRelevant = Boolean(
    recentDraft && (
      lastStudy
        ? (recentDraft.updatedAt || 0) > (lastStudy.at || 0)
        : (!highestDoneTemple || TEMPLES.findIndex((t) => t.id === recentDraft.templeId) >= TEMPLES.findIndex((t) => t.id === highestDoneTemple.id))
    )
  );
  let focusTempleId = currentActiveTempleId;
  let focusLessonId = null;

  if (draftIsRelevant) {
    focusTempleId = recentDraft.templeId;
    focusLessonId = recentDraft.lessonId || null;
  } else if (lastStudy?.templeId) {
    focusTempleId = lastStudy.templeId;
    focusLessonId = lastStudy.lessonId || null;
  } else if (highestDoneTemple) {
    focusTempleId = highestDoneTemple.id;
    focusLessonId = highestDoneLessonId;
  }
  const descendingTemples = [...TEMPLES].reverse();

  let templesMarkup = '';
  descendingTemples.forEach((t, revIdx) => {
    const idxFromFoot = TEMPLES.length - 1 - revIdx;
    templesMarkup += renderTempleNode(t, idxFromFoot, t.id === currentActiveTempleId);

    if (t.id === 't06') {
      templesMarkup += `
        <div class="hidden-island-row">
          <button class="hidden-island-btn" id="btn-open-hidden" type="button">
            <div class="hidden-island-art"><img src="./assets/processed/island_hidden_clockwork.webp?v=224" alt="隐藏挑战岛 · 时序秘境云岛" loading="lazy" decoding="async" /></div>
            <div>
              <div class="hidden-kicker">✦ 隐藏挑战岛 · ${state.hiddenIslandSolved ? '已探秘' : '云雾秘境'}</div>
              <div class="hidden-title">数学好玩 · 怎样合理安排</div>
              <div class="hidden-sub">统筹时间秘境挑战 · 随时可探访 ›</div>
            </div>
          </button>
        </div>
      `;
    }
  });

  const avatarSrc = state.customAvatar || './assets/processed/melody_avatar_photo.webp?v=224';

  appEl.innerHTML = `
    <!-- Fixed Frosted Top Bar -->
    <header class="olympus-hud">
      <div class="hud-inner">
        <div class="hud-identity">
          <button class="hud-avatar" id="btn-avatar-parent" type="button" title="点击更换头像或进入家长圣殿">
            <img src="${avatarSrc}" alt="${escapeHtml(state.studentName)}" />
          </button>
          <div class="hud-title-col">
            <div class="hud-app-name">奥林匹斯数学冒险</div>
            <div class="hud-level-row">
              <span class="hud-level-pill">Lv.${wisdom.level} ${wisdom.title}</span>
              <span style="font-size:10.5px;color:rgba(245,232,206,0.72);white-space:nowrap;">${litCount}/9 殿</span>
            </div>
          </div>
        </div>

        <div class="hud-right">
          <span class="hud-stat" title="智慧星星"><span class="star-ico">★</span><span class="num-font">${totalStars}</span></span>
          <span class="hud-stat" title="神殿能量"><span class="energy-ico">⚡</span><span class="num-font">${state.energy}</span></span>
          <button class="hud-icon-btn ${state.soundEnabled && audio.bgmPlaying ? 'is-playing' : ''}" id="btn-hud-sound" type="button" aria-label="首页音乐与音效开关">${state.soundEnabled ? '♪' : '🔇'}</button>
        </div>
      </div>
    </header>

    <!-- Volumetric Olympus Dark Twilight Cloud-Sea & Peaks Backdrop -->
    <main class="mountain-world ${allLit ? 'is-all-lit' : ''}" id="mountain-world">
      <div class="olympus-fixed-bg" aria-hidden="true"></div>
      <div class="summit-aurora"></div>
      <div class="cloud-band c1"></div>
      <div class="cloud-band c2"></div>
      <div class="cloud-band c3"></div>
      <div class="cloud-band c4"></div>

      <div class="mountain-column" id="mountain-column">
        <svg class="s-path-svg" id="s-path-svg" aria-hidden="true"></svg>

        <!-- Summit Ultimate Trial -->
        <section class="summit-station ${allLit ? 'is-unlocked' : 'is-locked'}">
          ${allLit ? `
            <div class="celebration-banner">
              <div style="font-size:16.5px;font-weight:700;color:#FFE7A3;margin-bottom:3px;">✦ 奥林匹斯圣山重焕璀璨！✦</div>
              <div style="font-size:12.5px;color:#F8EED8;">恭喜 ${escapeHtml(state.studentName)} 点亮全部九座神殿，山顶终极试炼已正式开启！</div>
            </div>
          ` : ''}
          <div class="summit-banner">
            ${renderMythSymbolSVG('crown', 14)}
            <span>山顶终极试炼 · 总复习</span>
          </div>
          <h1 class="summit-title">奥林匹斯云巅圣坛</h1>
          <button class="summit-visual-btn" id="summit-visual-btn" type="button" aria-label="奥林匹斯终极试炼">
            <img src="./assets/processed/temple_summit_olympus.webp?v=224" alt="奥林匹斯云巅圣坛" loading="lazy" decoding="async" />
          </button>
          <div class="summit-sub">
            ${allLit
              ? '九座神殿已全部点亮！点击进入全册四大领域终极试炼 ›'
              : `九座神殿全部点亮后开启（当前已点亮 ${litCount} / 9 座）`}
          </div>
        </section>

        <!-- 9 Temples Ascending in Alternating S-Path -->
        <section class="temples-stack">
          ${templesMarkup}
        </section>

        <!-- Seamless Borderless Mountain Foot: Real 3D Full-Body Melody + Exact Poetic Copy -->
        <section class="mountain-foot-scenic" id="mountain-foot">
          <div class="climb-whisper-cue">▲ 向上攀登</div>
          <div class="melody-foot-figure">
            <img src="./assets/processed/melody_protagonist.webp?v=224" alt="${escapeHtml(state.studentName)}" loading="eager" fetchpriority="high" decoding="async" />
          </div>
          <p class="foot-poetic-copy">
            <strong>${escapeHtml(state.studentName)}</strong> 向上攀登，用智慧点亮 9 座仍在云雾中深睡的神殿吧！
          </p>
        </section>
      </div>
    </main>

    <!-- Persistent Continue-Learning Floating Pill (always reachable even after clicking 「先看地图」) -->
    ${recentDraft ? `
      <button class="home-resume-fab" id="btn-home-resume" type="button">
        <span class="home-resume-dot">▶</span>
        <span class="home-resume-text">继续：${escapeHtml(recentDraft.lessonTitle)}（${recentDraft.step + 1}/${recentDraft.totalSteps}）</span>
      </button>
    ` : ''}

    <!-- Floating Quick-Jump Button -->
    <button class="climb-compass-fab" id="btn-quick-scroll" type="button">
      ${allLit ? '▲ 登顶' : '▲ 望山巅'}
    </button>
  `;

  // Bind HUD controls
  appEl.querySelector('#btn-hud-sound').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    audio.setEnabled(state.soundEnabled);
    saveState(state);
    if (state.soundEnabled) {
      audio.tap();
      audio.enterHome();
    }
    showToast(state.soundEnabled ? '已开启希腊竖琴背景音与点击反馈音' : '已静音');
    syncSoundButton();
  });

  const openParent = () => {
    audio.tap();
    openParentGateModal();
  };
  appEl.querySelector('#btn-hud-parent')?.addEventListener('click', openParent);
  appEl.querySelector('#btn-avatar-parent')?.addEventListener('click', openParent);

  appEl.querySelectorAll('[data-open-temple]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.tap();
      const temple = TEMPLES.find((t) => t.id === btn.dataset.openTemple);
      if (temple) openTempleDrawer(temple);
    });
  });

  // Clicking an individual chapter: open full-screen playable lesson if built!
  // Warm up intro voice MP3 on pointerdown for instant 0ms playback on click!
  appEl.querySelectorAll('[data-open-lesson]').forEach((btn) => {
    const [, lid] = btn.dataset.openLesson.split(':');
    if (PLAYABLE_LESSONS[lid] && hasLessonIntro(lid)) {
      btn.addEventListener('pointerdown', () => preloadLessonIntroAudio(lid), { passive: true });
    }
    btn.addEventListener('click', () => {
      audio.tap();
      const [tid, clickLid] = btn.dataset.openLesson.split(':');
      if (PLAYABLE_LESSONS[clickLid]) {
        openFullScreenLesson(clickLid);
        return;
      }
      const temple = TEMPLES.find((t) => t.id === tid);
      const lesson = temple?.lessons.find((l) => l.id === clickLid);
      if (temple && lesson) openLessonPreviewModal(temple, lesson);
    });
  });

  appEl.querySelector('#btn-open-hidden')?.addEventListener('click', () => {
    audio.chime();
    openHiddenIslandDrawer();
  });

  appEl.querySelector('#summit-visual-btn')?.addEventListener('click', () => {
    audio.chime();
    openSummitDrawer(allLit);
  });

  const fab = appEl.querySelector('#btn-quick-scroll');
  const syncFabLabel = () => {
    if (!fab) return;
    const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 240;
    fab.textContent = nearBottom ? '▲ 望山巅' : '▼ 回山脚';
  };
  window.addEventListener('scroll', syncFabLabel, { passive: true });

  fab?.addEventListener('click', () => {
    audio.tap();
    userHasScrolled = true;
    const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 240;
    if (nearBottom) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  });

  appEl.querySelector('#btn-home-resume')?.addEventListener('click', () => {
    audio.tap();
    if (recentDraft) openFullScreenLesson(recentDraft.lessonId);
  });

  const alignAfterLayout = () => {
    if (!document.body.classList.contains('olympus-dark-body') || !document.querySelector('.olympus-hud')) return;
    drawSPathSVG();
    if (autoFocus && !userHasScrolled) {
      scrollToFocusSection(focusTempleId, focusLessonId);
    }
    syncFabLabel();
  };

  requestAnimationFrame(alignAfterLayout);
  setTimeout(alignAfterLayout, 120);
  setTimeout(alignAfterLayout, 420);
  window.addEventListener('load', alignAfterLayout, { once: true });

  appEl.querySelectorAll('img').forEach((img) => {
    img.addEventListener('load', alignAfterLayout, { once: true });
  });

  if (checkResumeModal && recentDraft && draftIsRelevant && !resumeModalDismissedThisVisit) {
    setTimeout(() => {
      if (!resumeModalDismissedThisVisit && !document.getElementById('modal-root')?.classList.contains('hidden')) return;
      if (!resumeModalDismissedThisVisit && document.body.classList.contains('olympus-dark-body')) {
        openResumeDraftModal(recentDraft);
      }
    }, 360);
  }

  // Gently warm up God intro voiceovers in the background (HTTP 200 -> RAM Blob + sw.js permanent cache)
  // Viewport-first via IntersectionObserver so whichever temple Melody looks at preloads FIRST!
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const visibleIds = [];
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const tid = en.target.dataset.templeNode;
        const t = TEMPLES.find((x) => x.id === tid);
        if (t) t.lessons.forEach((l) => visibleIds.push(l.id));
        io.unobserve(en.target);
      });
      if (visibleIds.length) preloadPriorityIntroAudios(visibleIds);
    }, { rootMargin: '180px 0px' });
    appEl.querySelectorAll('[data-temple-node]').forEach((node) => io.observe(node));
  }

  setTimeout(() => {
    if (!document.body.classList.contains('olympus-dark-body')) return;
    const order = [];
    if (recentDraft?.lessonId) order.push(recentDraft.lessonId);
    const focusT = TEMPLES.find((t) => t.id === focusTempleId);
    if (focusT) focusT.lessons.forEach((l) => order.push(l.id));
    ['t04', 't05', 't03', 't02', 't01'].forEach((tid) => {
      const t = TEMPLES.find((x) => x.id === tid);
      if (t) t.lessons.forEach((l) => order.push(l.id));
    });
    preloadPriorityIntroAudios(order);
  }, 500);
}

window.addEventListener('resize', () => {
  drawSPathSVG();
});

/* ==========================================================================
   Full-Screen Lesson Router (Zero Modal Popup — Image 2 Daytime Marble Style!)
   ========================================================================== */
async function openFullScreenLesson(lessonId, opts = {}) {
  const loader = PLAYABLE_LESSONS[lessonId];
  if (!loader) return;

  // Start lazy-loading the lesson JS + victory medal assets immediately in parallel!
  const modulePromise = loader();
  let openedTempleId = null;
  for (const t of TEMPLES) {
    const found = t.lessons.find((l) => l.id === lessonId);
    if (found) {
      openedTempleId = t.id;
      if (found.badge) preloadLessonVictoryMedal(found.badge);
      break;
    }
  }
  if (openedTempleId && !opts.previewVictory) {
    state.lastStudy = { templeId: openedTempleId, lessonId, completed: false, at: Date.now() };
    saveState(state);
  }

  const shouldShowIntro = Boolean(
    opts.forceIntro
    || (
      !opts.previewVictory
      && !opts.skipIntro
      && hasLessonIntro(lessonId)
      && (INTRO_TEST_ALWAYS_SHOW || (!hasSeenLessonIntro(lessonId) && !loadLessonDraft(lessonId)))
    )
  );

  const launchLesson = async () => {
    try {
      const mounter = await modulePromise;
      if (typeof mounter !== 'function') return;
      window.scrollTo({ top: 0, behavior: 'instant' });
      mounter(appEl, {
        state,
        previewVictory: Boolean(opts.previewVictory),
        onBack: () => {
          clearActiveLessonId();
          const curParams = new URLSearchParams(window.location.search);
          if (curParams.has('lesson') || curParams.has('step') || curParams.has('go') || window.location.hash) {
            curParams.delete('lesson');
            curParams.delete('step');
            curParams.delete('go');
            const qs = curParams.toString();
            window.history.replaceState({}, '', window.location.pathname + (qs ? `?${qs}` : ''));
          }
          document.body.classList.add('olympus-dark-body');
          userHasScrolled = false;
          resumeModalDismissedThisVisit = true;
          renderHome(true, { checkResumeModal: false });
        },
        onToggleSound: () => {
          state.soundEnabled = !state.soundEnabled;
          audio.setEnabled(state.soundEnabled);
          saveState(state);
          if (state.soundEnabled) audio.tap();
        },
        onComplete: ({ templeId, lessonId: lid, challengeSolved }) => {
          const prog = state.templeProgress[templeId];
          if (!state.challengeAwards) state.challengeAwards = {};
          if (!prog.completedLessons.includes(lid)) {
            prog.completedLessons.push(lid);
            state.energy += challengeSolved ? 30 : 20;
            if (challengeSolved) state.challengeAwards[lid] = true;
          } else if (challengeSolved && !state.challengeAwards[lid]) {
            state.energy += 10;
            state.challengeAwards[lid] = true;
          }
          prog.stars = prog.completedLessons.length * 3;
          const tIdx = TEMPLES.findIndex((t) => t.id === templeId);
          const templeObj = tIdx >= 0 ? TEMPLES[tIdx] : null;
          if (templeObj && prog.completedLessons.length >= templeObj.lessons.length) {
            prog.status = 'lit';
            const nextTemple = TEMPLES[tIdx + 1];
            if (nextTemple && state.templeProgress[nextTemple.id]?.status === 'locked') {
              state.templeProgress[nextTemple.id].status = 'ready-first';
            }
          } else if (prog.status !== 'lit') {
            prog.status = 'studying';
          }
          state.lastStudy = { templeId, lessonId: lid, completed: true, at: Date.now() };
          saveState(state);
        }
      });
    } catch (err) {
      console.error('Failed to load lesson module:', lessonId, err);
      showToast('课程加载受网络影响，请稍后再点一次重试');
    }
  };

  if (shouldShowIntro) {
    showLessonIntroOverlay({
      lessonId,
      studentName: state.studentName,
      soundEnabled: state.soundEnabled,
      onStart: () => {
        markLessonIntroSeen(lessonId);
        launchLesson();
      },
      onBack: () => {
        clearActiveLessonId();
        document.body.classList.add('olympus-dark-body');
        renderHome(true, { checkResumeModal: false });
      }
    });
    return;
  }

  await launchLesson();
}

/* ==========================================================================
   Modals (Entering Lesson Preview fades out BGM -> Closing resumes Home BGM!)
   ========================================================================== */

function openModal(html, onMount, { pauseBgm = false } = {}) {
  if (pauseBgm) audio.leaveHomeForStudy();

  modalRoot.innerHTML = `<div class="modal-card">${html}</div>`;
  modalRoot.classList.remove('hidden');
  const close = () => {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    if (pauseBgm) {
      audio.enterHome();
      syncSoundButton();
    }
  };
  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) close();
  };
  modalRoot.querySelector('.modal-close')?.addEventListener('click', close);
  if (typeof onMount === 'function') onMount(modalRoot, close);
}

// Lesson Preview Modal — demonstrates silent study mode (only click sounds!) & 1-click toggle highlight demo
function openLessonPreviewModal(temple, lesson) {
  const prog = state.templeProgress[temple.id] || { status: 'locked', stars: 0, completedLessons: [] };
  const isDone = (prog.completedLessons || []).includes(lesson.id);

  openModal(`
    <div class="modal-head">
      <div>
        <div style="font-size:11px;color:#B88940;font-weight:600;">${temple.templeName} · ${temple.unitLabel}：${temple.unitTitle}</div>
        <h3 style="margin:2px 0 0;font-size:18px;">${lesson.title}</h3>
      </div>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>

    <div style="padding:10px 12px;border-radius:12px;background:#F6F0E3;border:1px solid #DFD2BA;font-size:13px;color:#3E4756;margin-bottom:12px;">
      <strong>本课目标：</strong>${lesson.summary}
    </div>

    <div class="drawer-modules-strip">
      <span class="module-pill">① 本章知识讲解</span>
      <span class="module-pill">② 公式与重点</span>
      <span class="module-pill">③ 典型例题</span>
      <span class="module-pill">④ 拓展思维题</span>
    </div>

    <div style="font-size:12.5px;color:#525B6B;line-height:1.65;margin-bottom:14px;">
      ✦ <strong>专注学习静音模式已自动生效</strong>：进入本课后，首页的希腊智慧背景音已柔和淡出，仅保留清脆点击与答题音效；关闭返回首页时背景音将自动重新响起。
    </div>

    <div class="inline-row" style="justify-content:space-between;">
      <button class="btn-outline" id="btn-demo-toggle-lesson" type="button" style="font-size:12.5px;">
        ${isDone ? '演示：取消本节高亮' : '演示：模拟学完本节（高亮 +3★）'}
      </button>
      <button class="btn-gold" id="btn-close-back-home" type="button" style="padding:9px 16px;font-size:13px;">返回圣山地图</button>
    </div>
  `, (root, close) => {
    root.querySelector('#btn-close-back-home').addEventListener('click', () => {
      audio.tap();
      close();
    });
    root.querySelector('#btn-demo-toggle-lesson').addEventListener('click', () => {
      const p = state.templeProgress[temple.id];
      const idx = p.completedLessons.indexOf(lesson.id);
      if (idx >= 0) {
        p.completedLessons.splice(idx, 1);
        p.stars = Math.max(0, p.completedLessons.length * 3);
        if (p.completedLessons.length === 0 && !p.unitTestPassed) {
          p.status = temple.id === 't01' ? 'ready-first' : 'locked';
        }
        audio.tap();
      } else {
        p.completedLessons.push(lesson.id);
        p.stars = p.completedLessons.length * 3;
        state.energy += 15;
        if (p.status !== 'lit') p.status = 'studying';
        audio.correct();
      }
      saveState(state);
      close();
      renderHome(false);
    });
  }, { pauseBgm: true });
}

function openTempleDrawer(temple) {
  const prog = state.templeProgress[temple.id] || { status: 'locked', stars: 0, completedLessons: [] };
  const maxStars = getTempleMaxStars(temple);
  const meta = statusMeta(prog.status);

  openModal(`
    <div class="modal-head">
      <div style="display:flex;align-items:center;gap:9px;">
        <span style="width:32px;height:32px;border-radius:50%;background:#13243E;color:#DFBE78;display:inline-flex;align-items:center;justify-content:center;border:1px solid #C89B50;">
          ${renderMythSymbolSVG(temple.symbolId, 17)}
        </span>
        <div>
          <div style="font-size:11px;color:#B88940;font-weight:600;">${temple.unitLabel}：${temple.unitTitle} · ${temple.godName}守护</div>
          <h3 style="margin:0;font-size:18px;">${temple.templeName}</h3>
        </div>
      </div>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:#F6F0E3;border:1px solid #DFD2BA;font-size:12.5px;">
      <span>建筑意象：<strong>${temple.architecture}</strong></span>
      <span class="num-font" style="color:#8F6420;font-weight:700;">★ ${prog.stars}/${maxStars} · ${meta.label}</span>
    </div>

    <div class="drawer-modules-strip">
      <span class="module-pill">① 本章知识讲解</span>
      <span class="module-pill">② 公式与重点</span>
      <span class="module-pill">③ 典型例题</span>
      <span class="module-pill">④ 拓展思维题</span>
      <span class="module-pill">⑤ 单元测试点亮神殿</span>
    </div>

    <div class="drawer-lesson-list">
      ${temple.lessons.map((l, idx) => {
        const done = (prog.completedLessons || []).includes(l.id);
        return `
          <button class="drawer-lesson-item ${done ? 'done' : ''}" data-drawer-lesson="${l.id}" type="button" style="width:100%;text-align:left;">
            <div>
              <div style="font-size:14px;font-weight:700;color:#14253D;">第 ${idx + 1} 课 · ${l.title}</div>
              <div style="font-size:12px;color:#525B6B;margin-top:2px;">${l.summary}</div>
            </div>
            <span style="font-size:11.5px;white-space:nowrap;font-weight:600;color:${done ? '#2B5E4C' : '#9A7230'};">
              ${done ? '★★★ 已高亮' : '点击预览 ›'}
            </span>
          </button>
        `;
      }).join('')}
      <div class="drawer-lesson-item" style="background:#FBF4E3;border-color:#D8B46C;">
        <div>
          <div style="font-size:14px;font-weight:700;color:#7D581B;">🏛️ 单元综合测试 · 点亮${temple.templeName}</div>
          <div style="font-size:12px;color:#6A4E20;margin-top:2px;">通过本单元综合测试后，神殿全面点亮、升起神圣光环，${temple.godName}高亮守护！</div>
        </div>
        <span style="font-size:11.5px;white-space:nowrap;font-weight:700;color:#8F6420;">
          ${prog.status === 'lit' ? '✦ 已点亮' : '终极考核'}
        </span>
      </div>
    </div>
  `, (root, close) => {
    root.querySelectorAll('[data-drawer-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.tap();
        const lid = btn.dataset.drawerLesson;
        if (PLAYABLE_LESSONS[lid]) {
          close();
          openFullScreenLesson(lid);
          return;
        }
        const l = temple.lessons.find((x) => x.id === lid);
        if (l) {
          close();
          openLessonPreviewModal(temple, l);
        }
      });
    });
  });
}

function openHiddenIslandDrawer() {
  openModal(`
    <div class="modal-head">
      <h3>✦ 隐藏挑战岛 · ${HIDDEN_ISLAND.title}</h3>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>
    <p style="margin:0 0 12px;font-size:14px;color:#424B5B;line-height:1.65;">${HIDDEN_ISLAND.desc}</p>
    <div class="drawer-lesson-item">
      <div>
        <div style="font-size:14.5px;font-weight:700;color:#14253D;">数学好玩 · 怎样合理安排</div>
        <div style="font-size:12.5px;color:#525B6B;margin-top:2px;">${HIDDEN_ISLAND.lessons[0].summary}</div>
      </div>
      <span style="font-size:12px;color:#2B5E4C;font-weight:600;">独立秘境</span>
    </div>
  `);
}

function openSummitDrawer(allLit) {
  openModal(`
    <div class="modal-head">
      <h3>👑 山顶终极试炼 · 总复习</h3>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>
    <p style="margin:0 0 12px;font-size:14px;color:#424B5B;line-height:1.65;">${SUMMIT_TRIAL.desc}</p>
    <div class="drawer-lesson-list">
      ${SUMMIT_TRIAL.lessons.map((l, i) => `
        <div class="drawer-lesson-item">
          <div>
            <div style="font-size:14px;font-weight:700;color:#14253D;">试炼 ${i + 1} · ${l.title}</div>
            <div style="font-size:12px;color:#525B6B;margin-top:2px;">${l.summary}</div>
          </div>
          <span style="font-size:11.5px;color:${allLit ? '#B88940' : '#7C8492'};font-weight:600;">${allLit ? '已开启' : '未解锁'}</span>
        </div>
      `).join('')}
    </div>
  `);
}

function openParentGateModal() {
  openModal(`
    <div class="modal-head">
      <h3>家长圣殿 · 快速校验</h3>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>
    <p style="margin:0 0 12px;font-size:14px;color:#525B6B;">请家长轻点正确答案进入（内含光影状态与小节高亮一键演示）：</p>
    <div style="text-align:center;font-size:22px;font-weight:700;color:#14253D;margin-bottom:14px;">7 × 8 ＝ ？</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
      <button class="btn-outline" data-gate="54" type="button">54</button>
      <button class="btn-outline" data-gate="56" type="button">56</button>
      <button class="btn-outline" data-gate="63" type="button">63</button>
    </div>
  `, (root) => {
    root.querySelectorAll('[data-gate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.gate === '56') {
          audio.tap();
          openParentDashboardModal();
        } else {
          audio.gentleWrong();
          showToast('再算一下哦～');
        }
      });
    });
  });
}

function openParentDashboardModal() {
  const totalStars = getTotalStars(state);
  const litCount = getLitTempleCount(state);
  const progressCode = exportProgressCode(state);

  openModal(`
    <div class="modal-head">
      <h3>学习档案与设置</h3>
      <button class="modal-close" type="button" aria-label="关闭">✕</button>
    </div>

    <div class="parent-stat-grid">
      <div class="parent-stat">
        <strong class="num-font">${litCount}/9</strong>
        <span>已点亮神殿</span>
      </div>
      <div class="parent-stat">
        <strong class="num-font">★ ${totalStars}</strong>
        <span>智慧星星</span>
      </div>
      <div class="parent-stat">
        <strong class="num-font">⚡ ${state.energy}</strong>
        <span>累计能量</span>
      </div>
    </div>

    <div style="margin-bottom:16px;padding:12px;border-radius:12px;background:#F6F0E3;border:1px solid #DFD2BA;">
      <div style="font-size:13px;font-weight:600;color:#14253D;margin-bottom:4px;">自定义头像（仅存本机）</div>
      <div class="inline-row" style="margin-top:6px;">
        <label class="btn-primary" style="padding:8px 14px;font-size:12.5px;cursor:pointer;">
          更换照片
          <input type="file" id="avatar-file-input" accept="image/*" style="display:none;" />
        </label>
        ${state.customAvatar ? `<button class="btn-outline" id="btn-clear-avatar" type="button" style="padding:7px 12px;font-size:12px;">恢复默认照片</button>` : ''}
      </div>
    </div>

    <div style="margin-bottom:16px;">
      <div style="font-size:13px;font-weight:600;color:#14253D;margin-bottom:6px;">孩子称呼</div>
      <div class="inline-row">
        <input class="name-input" id="parent-name-input" type="text" value="${escapeHtml(state.studentName)}" maxlength="20" />
        <button class="btn-primary" id="btn-save-name" type="button" style="padding:9px 16px;">保存</button>
      </div>
    </div>

    <div style="padding-top:10px;border-top:1px solid #E8DEC8;display:flex;justify-content:flex-end;">
      <button class="btn-outline" id="btn-reset-all" type="button" style="color:#AF4B3C;border-color:rgba(175,75,60,0.4);padding:8px 14px;font-size:13px;">重置学习记录</button>
    </div>
  `, (root, close) => {
    root.querySelector('#avatar-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 160;
          canvas.height = 160;
          const ctx2d = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx2d.drawImage(img, sx, sy, minSide, minSide, 0, 0, 160, 160);
          state.customAvatar = canvas.toDataURL('image/jpeg', 0.86);
          saveState(state);
          audio.correct();
          showToast('已更新头像！');
          close();
          renderHome(false);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    root.querySelector('#btn-clear-avatar')?.addEventListener('click', () => {
      state.customAvatar = '';
      saveState(state);
      audio.tap();
      close();
      renderHome(false);
    });

    root.querySelector('#btn-save-name')?.addEventListener('click', () => {
      const val = root.querySelector('#parent-name-input').value.trim();
      if (!val) return;
      state.studentName = val;
      saveState(state);
      audio.correct();
      showToast(`已更新称呼为 ${val}`);
      renderHome(false);
    });

    let resetArmed = false;
    root.querySelector('#btn-reset-all')?.addEventListener('click', (e) => {
      if (!resetArmed) {
        resetArmed = true;
        e.target.textContent = '再点一次确认清空';
        showToast('确认清空全部记录？再点一次执行');
        return;
      }
      state = resetProgress(state.studentName);
      userHasScrolled = false;
      audio.tap();
      close();
      renderHome(true);
    });
  });
}

// Hidden ?medals=1 interactive gallery so the author can preview all 26 3D spinning medals without playing each lesson
function openMedalShowcaseGallery() {
  document.body.classList.add('olympus-dark-body');
  const ALL_GALLERY = [
    ['tree', '1-1 捐旧还绿'], ['book', '1-2 图书包装'], ['scroll', '1-3 读书计划'], ['compass', '1-4 研学旅行'],
    ['spark', '1-5 找规律'], ['shield', '1-6 整理与复习(一)'], ['poly', '2-1 图形分类'], ['triangle', '2-2 三角形分类'],
    ['rhombus', '2-3 四边形分类'], ['athena_shield', '2-4 整理与复习(二)'], ['scale', '3-1 天平/度量衡'], ['card', '3-2 兑换卡片/面积'],
    ['calc', '3-3 按键失灵了'], ['swap', '3-4 换数/单位换算'], ['drafting_compass', '4-1 了解尺规作图'], ['ring', '4-2 捕食范围/西瓜'],
    ['ruler', '4-3 画等长线段'], ['wave', '4-4 路程/跳绳比赛'], ['grid', '5-2 面积单位/分数'], ['leaf', '5-6 小菜园/买竹笋'],
    ['pie', '6-1 分一分(一)'], ['bars', '6-4 比大小/条形图'], ['star', '7-3 点亮四百星'], ['sun', '二十四节气'],
    ['hourglass', '隐藏岛 · 怎样合理安排'], ['crown', '云巅终极试炼']
  ];
  let activeIdx = 12; // default to 按键失灵了
  const drawGallery = () => {
    const [activeKey, activeTitle] = ALL_GALLERY[activeIdx];
    appEl.innerHTML = `
      <div style="min-height:100vh;padding:20px 16px 36px;background:radial-gradient(circle at 50% 18%, #152B4A 0%, #091424 72%);color:#FAF2E3;max-width:640px;margin:0 auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="font-size:15px;font-weight:800;color:#F3D282;">🏛️ 全册 26 枚 3D 勋章动态展厅</div>
          <button id="btn-gal-home" type="button" style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(235,202,134,0.35);color:#F6E2B3;font-size:12.5px;font-weight:700;">返回首页</button>
        </div>
        <section class="victory-card" style="padding:22px 18px 18px;margin-bottom:18px;background:linear-gradient(160deg, rgba(11,23,43,0.78) 0%, rgba(18,36,64,0.66) 100%);border:0.75px solid rgba(235,202,134,0.42);">
          <div id="gal-stage-slot" style="display:flex;justify-content:center;">${renderOrnateVictoryMedalSVG(activeKey)}</div>
          <div style="margin-top:6px;font-size:17px;font-weight:800;color:#F6D98B;">${activeTitle}</div>
          <div style="margin-top:4px;font-size:12px;color:rgba(246,232,198,0.72);">点击上方勋章可再次 3D 旋转 · 点下方任意图标切换预览</div>
        </section>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px;">
          ${ALL_GALLERY.map(([k, t], idx) => `
            <button data-gal-idx="${idx}" type="button" style="padding:10px 6px 8px;border-radius:14px;background:${idx === activeIdx ? 'rgba(235,202,134,0.18)' : 'rgba(255,255,255,0.05)'};border:1px solid ${idx === activeIdx ? 'rgba(243,210,130,0.85)' : 'rgba(235,202,134,0.2)'};display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;">
              <img src="./assets/medals/medal_${k}.webp?v=224" alt="${t}" width="46" height="46" style="object-fit:contain;"/>
              <span style="font-size:11px;font-weight:700;color:${idx === activeIdx ? '#FFE7A8' : '#D9E2EF'};line-height:1.25;text-align:center;">${t}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    appEl.querySelector('#btn-gal-home')?.addEventListener('click', () => {
      window.history.replaceState({}, '', window.location.pathname + '?v=224');
      renderHome(true, { checkResumeModal: false });
    });
    appEl.querySelectorAll('[data-gal-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.tap();
        activeIdx = Number(b.dataset.galIdx);
        drawGallery();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  };
  drawGallery();
}

function parseDirectLessonRoute() {
  // 1. Hash route: #t05-l5/7 or #go/t05-l5/7 (immune to query/& escaping)
  const hashStr = (window.location.hash || '').replace(/^#\/?/, '').trim();
  const hashMatch = hashStr.match(/^(?:go\/)?(t\d{2}-l\d+)(?:[\/\-_](\d+))?$/i);
  if (hashMatch) {
    return {
      lessonId: hashMatch[1].toLowerCase(),
      step: hashMatch[2] !== undefined ? Number(hashMatch[2]) : null
    };
  }
  // 2. Query string (normalize accidental HTML-escaped &amp; -> &)
  const cleanSearch = (window.location.search || '').replace(/&amp;/g, '&');
  const params = new URLSearchParams(cleanSearch);
  const goVal = (params.get('go') || '').trim();
  const goMatch = goVal.match(/^(t\d{2}-l\d+)(?:[\/\-_:](\d+))?$/i);
  if (goMatch) {
    return {
      lessonId: goMatch[1].toLowerCase(),
      step: goMatch[2] !== undefined ? Number(goMatch[2]) : null
    };
  }
  const lessonVal = (params.get('lesson') || '').trim().toLowerCase();
  if (lessonVal) {
    const stepRaw = (params.get('step') || '').trim();
    return {
      lessonId: lessonVal,
      step: /^\d+$/.test(stepRaw) ? Number(stepRaw) : null
    };
  }
  return null;
}

// Boot: support ?medals=1, #t05-l5/7, ?go=t05-l5-7, ?lesson=<id>&step=<idx>, ?intro=<id>, & ?victory=<id>;
// otherwise ALWAYS land on Home first (auto-focused to the unfinished/next temple).
clearActiveLessonId();
const bootParams = new URLSearchParams((window.location.search || '').replace(/&amp;/g, '&'));
const directRoute = parseDirectLessonRoute();
const previewVictoryLesson = bootParams.get('victory');
const previewIntroLesson = bootParams.get('intro');
if (bootParams.get('medals') === '1') {
  openMedalShowcaseGallery();
} else if (directRoute && PLAYABLE_LESSONS[directRoute.lessonId]) {
  if (Number.isInteger(directRoute.step)) {
    window.__OLYMPUS_DIRECT_STEP__ = {
      lessonId: directRoute.lessonId,
      step: directRoute.step
    };
  }
  openFullScreenLesson(directRoute.lessonId, { skipIntro: true });
} else if (previewIntroLesson && PLAYABLE_LESSONS[previewIntroLesson]) {
  // Render the live Mount Olympus Home page underneath the frosted-glass intro modal!
  const targetTemple = TEMPLES.find((t) => t.lessons.some((l) => l.id === previewIntroLesson));
  renderHome(false, { checkResumeModal: false });
  if (targetTemple) {
    requestAnimationFrame(() => {
      drawSPathSVG();
      scrollToFocusSection(targetTemple.id, previewIntroLesson, false);
    });
  }
  openFullScreenLesson(previewIntroLesson, { forceIntro: true });
} else if (previewVictoryLesson && PLAYABLE_LESSONS[previewVictoryLesson]) {
  openFullScreenLesson(previewVictoryLesson, { previewVictory: true });
} else {
  renderHome(true, { checkResumeModal: true });
}

window.addEventListener('hashchange', () => {
  const route = parseDirectLessonRoute();
  if (route && PLAYABLE_LESSONS[route.lessonId]) {
    if (Number.isInteger(route.step)) {
      window.__OLYMPUS_DIRECT_STEP__ = {
        lessonId: route.lessonId,
        step: route.step
      };
    }
    openFullScreenLesson(route.lessonId, { skipIntro: true });
  }
});
