// Local Persistence + Export/Import Progress Code + Custom Avatar & Preview Presets

import { TEMPLES, getTempleMaxStars } from './olympus-data.js';

const STORAGE_KEY = 'olympus_adventure_melody_v2';
const DRAFTS_KEY = 'olympus_lesson_drafts_v1';
const ACTIVE_LESSON_KEY = 'olympus_active_lesson_v1';

export function getDefaultState() {
  const templeProgress = {};
  TEMPLES.forEach((t, idx) => {
    templeProgress[t.id] = {
      // 'ready-first' (only temple 01 gently glows at start), 'locked', 'studying', 'lit'
      status: idx === 0 ? 'ready-first' : 'locked',
      stars: 0,
      completedLessons: [],
      unitTestPassed: false
    };
  });

  return {
    version: 2,
    studentName: 'Melody',
    customAvatar: '', // optional DataURL uploaded by parent
    soundEnabled: true,
    eyeCareEnabled: true,
    energy: 0,
    templeProgress,
    hiddenIslandSolved: false,
    summitSolved: false,
    mistakes: [],
    totalStudySeconds: 0,
    celebrationDismissed: false
  };
}

export function loadState() {
  let st;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      st = getDefaultState();
    } else {
      const parsed = JSON.parse(raw);
      const def = getDefaultState();
      st = {
        ...def,
        ...parsed,
        templeProgress: { ...def.templeProgress, ...(parsed.templeProgress || {}) }
      };
    }
  } catch {
    st = getDefaultState();
  }

  // One-time sync for already-built & tested Unit 1 + Unit 2 so t01 & t02 are lit
  // and t03-l1 (天平中的代换) highlights as the active next lesson (resetProgress still resets cleanly to 0!)
  if (!st.syncedBuildU1U2) {
    st.templeProgress.t01 = {
      status: 'lit',
      stars: getTempleMaxStars(TEMPLES[0]),
      completedLessons: TEMPLES[0].lessons.map((l) => l.id),
      unitTestPassed: true
    };
    st.templeProgress.t02 = {
      status: 'lit',
      stars: getTempleMaxStars(TEMPLES[1]),
      completedLessons: TEMPLES[1].lessons.map((l) => l.id),
      unitTestPassed: true
    };
    if (st.templeProgress.t03 && st.templeProgress.t03.status === 'locked') {
      st.templeProgress.t03.status = 'ready-first';
    }
    st.energy = Math.max(st.energy || 0, 220);
    st.syncedBuildU1U2 = true;
    saveState(st);
  }
  return st;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota gracefully
  }
}

export function getTotalStars(state) {
  return TEMPLES.reduce((sum, t) => sum + ((state.templeProgress[t.id]?.stars) || 0), 0);
}

export function getLitTempleCount(state) {
  return TEMPLES.filter((t) => state.templeProgress[t.id]?.status === 'lit').length;
}

export function applyPreviewPreset(state, mode) {
  const fresh = getDefaultState();
  fresh.studentName = state.studentName;
  fresh.customAvatar = state.customAvatar;
  fresh.soundEnabled = state.soundEnabled;
  fresh.eyeCareEnabled = state.eyeCareEnabled;

  if (mode === 'initial') {
    // Only Zeus temple ready at Lesson 1; all 9 temples dormant with mist
    fresh.syncedBuildU1U2 = true;
    saveState(fresh);
    return fresh;
  }

  if (mode === 'midway') {
    // Temples 01 & 02 fully lit; Temple 03 ready at Lesson 1 (天平中的代换 highlighted, temple still dormant); 04-09 locked
    fresh.templeProgress.t01 = { status: 'lit', stars: getTempleMaxStars(TEMPLES[0]), completedLessons: TEMPLES[0].lessons.map((l) => l.id), unitTestPassed: true };
    fresh.templeProgress.t02 = { status: 'lit', stars: getTempleMaxStars(TEMPLES[1]), completedLessons: TEMPLES[1].lessons.map((l) => l.id), unitTestPassed: true };
    fresh.templeProgress.t03 = { status: 'ready-first', stars: 0, completedLessons: [], unitTestPassed: false };
    fresh.energy = 220;
    fresh.syncedBuildU1U2 = true;
    saveState(fresh);
    return fresh;
  }

  if (mode === 'allLit') {
    // All 9 temples illuminated + Summit unlocked + full mountain celebration!
    TEMPLES.forEach((t) => {
      fresh.templeProgress[t.id] = {
        status: 'lit',
        stars: getTempleMaxStars(t),
        completedLessons: t.lessons.map((l) => l.id),
        unitTestPassed: true
      };
    });
    fresh.hiddenIslandSolved = true;
    fresh.energy = 450;
    fresh.celebrationDismissed = false;
    fresh.syncedBuildU1U2 = true;
    saveState(fresh);
    return fresh;
  }

  return state;
}

export function exportProgressCode(state) {
  // Exclude large custom avatar photo from text progress code so code stays compact
  const lean = { ...state, customAvatar: '' };
  const json = JSON.stringify(lean);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return 'OLYMPUS2-' + btoa(binary);
}

export function importProgressCode(code) {
  const trimmed = (code || '').trim();
  if (!trimmed.startsWith('OLYMPUS2-')) {
    throw new Error('进度码格式不正确，应以 OLYMPUS2- 开头');
  }
  const b64 = trimmed.slice('OLYMPUS2-'.length);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  const merged = { ...getDefaultState(), ...parsed };
  saveState(merged);
  return merged;
}

export function resetProgress(studentName = 'Melody') {
  const fresh = getDefaultState();
  fresh.studentName = studentName || 'Melody';
  fresh.syncedBuildU1U2 = true;
  saveState(fresh);
  try {
    localStorage.removeItem(DRAFTS_KEY);
    localStorage.removeItem(ACTIVE_LESSON_KEY);
    localStorage.removeItem(INTROS_SEEN_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

/* ==========================================================================
   Per-Lesson In-Progress Checkpoint / Draft Persistence
   - Independent per lessonId (switching lessons never overwrites other drafts)
   - Completing a lesson clears ONLY its unfinished draft (never completed records)
   ========================================================================== */

export function getAllLessonDrafts() {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadLessonDraft(lessonId) {
  if (!lessonId) return null;
  const all = getAllLessonDrafts();
  return all[lessonId] || null;
}

export function saveLessonDraft(lessonId, draft) {
  if (!lessonId || !draft) return;
  try {
    const all = getAllLessonDrafts();
    all[lessonId] = {
      ...draft,
      lessonId,
      updatedAt: Date.now()
    };
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearLessonDraft(lessonId) {
  if (!lessonId) return;
  try {
    const all = getAllLessonDrafts();
    if (all[lessonId]) {
      delete all[lessonId];
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getMostRecentDraft(playableMap = null) {
  const all = getAllLessonDrafts();
  let best = null;
  Object.values(all).forEach((d) => {
    if (!d || !d.lessonId) return;
    if (playableMap && !playableMap[d.lessonId]) return;
    if (!best || (d.updatedAt || 0) > (best.updatedAt || 0)) {
      best = d;
    }
  });
  if (!best) return null;

  let temple = null;
  let lesson = null;
  for (const t of TEMPLES) {
    const found = t.lessons.find((l) => l.id === best.lessonId);
    if (found) {
      temple = t;
      lesson = found;
      break;
    }
  }
  if (!temple || !lesson) return null;

  const totalSteps = best.totalSteps || 8;
  const states = best.stepStates || {};
  let totalRequired = totalSteps;
  let doneRequired = 0;
  for (let i = 0; i < totalSteps; i += 1) {
    if (states[i] === 'done') doneRequired += 1;
  }

  return {
    ...best,
    templeId: temple.id,
    templeName: temple.templeName,
    unitLabel: temple.unitLabel,
    unitTitle: temple.unitTitle,
    lessonTitle: lesson.title,
    doneRequired,
    totalRequired
  };
}

export function setActiveLessonId(lessonId) {
  try {
    if (lessonId) localStorage.setItem(ACTIVE_LESSON_KEY, lessonId);
  } catch {
    // Ignore
  }
}

export function getActiveLessonId() {
  try {
    return localStorage.getItem(ACTIVE_LESSON_KEY) || '';
  } catch {
    return '';
  }
}

export function clearActiveLessonId() {
  try {
    localStorage.removeItem(ACTIVE_LESSON_KEY);
  } catch {
    // Ignore
  }
}

const INTROS_SEEN_KEY = 'olympus_melody_intros_seen_v1';

export function hasSeenLessonIntro(lessonId) {
  try {
    const raw = localStorage.getItem(INTROS_SEEN_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Boolean(map && map[lessonId]);
  } catch {
    return false;
  }
}

export function markLessonIntroSeen(lessonId) {
  if (!lessonId) return;
  try {
    const raw = localStorage.getItem(INTROS_SEEN_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[lessonId] = true;
    localStorage.setItem(INTROS_SEEN_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}
