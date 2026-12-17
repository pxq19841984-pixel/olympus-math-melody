// Local Persistence + Export/Import Progress Code + Custom Avatar & Preview Presets

import { TEMPLES, getTempleMaxStars } from './olympus-data.js';

const STORAGE_KEY = 'olympus_adventure_melody_v2';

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
  return fresh;
}
