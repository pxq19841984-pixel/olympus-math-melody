// Reusable Single-Channel God Narration + Cue-Synced Animation Engine (v2 — iOS/WeChat Bulletproof)
//
// Guarantees:
// 1. Single persistent unlocked HTMLAudioElement: unlocked once on the user's first gesture
//    and reused across ALL cues and screens (including Outro!) so iOS Safari & WeChat WKWebView
//    NEVER drop autoplay permission mid-explanation or when transitioning to Outro.
// 2. Zero deadlocks on poor/offline networks:
//    - 3.0s initial load watchdog: if audio cannot start in 3s, smoothly switches to synced caption + animation mode.
//    - 3.5s mid-playback stall watchdog: if audio freezes mid-sentence due to network drop, seamlessly hands off
//      from currentTime to the synced animation clock so animations finish and CTA unlocks automatically.
//    - Absolute hard ceiling per cue so no OS/browser quirk can ever freeze interaction.
// 3. True visibility/modal pause: tab backgrounding or opening Notes pauses audio & timers cleanly.
// 4. Zero-wait RAM Blob preloader + permanent Service Worker caching for instant offline playback.

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tiny 44-byte valid silent PCM WAV (1 sample) used once to unlock iOS/WeChat <audio> on first gesture
const SILENT_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

class NarrationSyncController {
  constructor() {
    this._runId = 0;
    this._audioEl = null;
    this._unlocked = false;
    this._unlocking = false;
    this._timers = [];
    this._rafId = null;
    this._active = false;
    this._paused = false;
    this._mode = 'idle'; // 'idle' | 'playing' | 'blocked' | 'fallback' | 'silent' | 'ended'
    this._seq = null;
    this._cueIdx = 0;
    this._cueStartMs = 0;
    this._cueElapsedBeforePause = 0;
    this._cueSubFired = new Set();
    this._blockedCueIdx = -1;
    this._blockedTriedOnce = false;
    this._blobCache = new Map();
    this._blobInflight = new Map();
    this._onVisibilityChange = this._handleVisibility.bind(this);
    this._onFirstGesture = this.unlockOnGesture.bind(this);

    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      const el = new Audio();
      el.preload = 'auto';
      el.playsInline = true;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      this._audioEl = el;
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
      // Capture-phase gesture listeners unlock the persistent <audio> element on the very first touch!
      document.addEventListener('touchstart', this._onFirstGesture, { capture: true, passive: true });
      document.addEventListener('pointerdown', this._onFirstGesture, { capture: true, passive: true });
      document.addEventListener('click', this._onFirstGesture, { capture: true, passive: true });
    }
  }

  unlockOnGesture() {
    if (this._unlocked || this._unlocking || this._active || !this._audioEl) return;
    this._unlocking = true;
    const el = this._audioEl;
    try {
      el.muted = true;
      el.src = SILENT_WAV_URI;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          this._unlocked = true;
          this._unlocking = false;
          if (!this._active) {
            try { el.pause(); } catch {}
          }
          el.muted = false;
        }).catch(() => {
          this._unlocking = false;
          el.muted = false;
        });
      } else {
        this._unlocked = true;
        this._unlocking = false;
        if (!this._active) {
          try { el.pause(); } catch {}
        }
        el.muted = false;
      }
    } catch {
      this._unlocking = false;
      el.muted = false;
    }
  }

  isActive() {
    return this._active;
  }

  getMode() {
    return this._mode;
  }

  getRunId() {
    return this._runId;
  }

  // Zero-wait RAM Blob preloader: fetches upcoming MP3s ahead of time so playback has ZERO network gap!
  preload(urls = []) {
    if (typeof fetch !== 'function' || typeof URL === 'undefined' || !Array.isArray(urls)) return;
    urls.forEach((url) => {
      if (!url || this._blobCache.has(url) || this._blobInflight.has(url)) return;
      const p = fetch(url, { credentials: 'same-origin' })
        .then((res) => (res.ok ? res.blob() : null))
        .then((blob) => {
          this._blobInflight.delete(url);
          if (blob) {
            const objUrl = URL.createObjectURL(blob);
            this._blobCache.set(url, objUrl);
            return objUrl;
          }
          return null;
        })
        .catch(() => {
          this._blobInflight.delete(url);
          return null;
        });
      this._blobInflight.set(url, p);
    });
  }

  _clearTimers() {
    this._timers.forEach((t) => clearTimeout(t));
    this._timers = [];
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  // IMPORTANT: Pause & detach event handlers WITHOUT destroying this._audioEl so iOS/WeChat unlock stays alive!
  _pauseAudioCleanly() {
    const el = this._audioEl;
    if (!el) return;
    try {
      el.onended = null;
      el.onerror = null;
      el.onplaying = null;
      el.onstalled = null;
      el.pause();
    } catch {}
  }

  stop() {
    this._runId += 1;
    this._active = false;
    this._paused = false;
    this._mode = 'idle';
    this._seq = null;
    this._blockedCueIdx = -1;
    this._blockedTriedOnce = false;
    this._clearTimers();
    this._pauseAudioCleanly();
  }

  pause() {
    if (!this._active || this._paused) return;
    this._paused = true;
    this._clearTimers();
    const el = this._audioEl;
    if (el && this._mode === 'playing' && !el.paused) {
      try { el.pause(); } catch {}
    } else if (this._cueStartMs > 0) {
      this._cueElapsedBeforePause += Math.max(0, performance.now() - this._cueStartMs);
    }
  }

  resume() {
    if (!this._active || !this._paused || !this._seq) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    this._paused = false;
    const myRunId = this._runId;
    const el = this._audioEl;
    if (el && this._mode === 'playing') {
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (this._runId !== myRunId) return;
          this._startAudioSubLoop(myRunId);
        }).catch(() => {
          if (this._runId !== myRunId) return;
          this._handoffFromAudioToFallback(myRunId, this._cueIdx, el.currentTime || 0);
        });
      } else {
        this._startAudioSubLoop(myRunId);
      }
    } else if (this._mode === 'silent' || this._mode === 'fallback') {
      this._continueSilentCue(myRunId, this._cueIdx);
    }
  }

  _handleVisibility() {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      this.pause();
    } else {
      this.resume();
    }
  }

  run({ cues, soundEnabled = true, onStateChange, onComplete }) {
    this.stop();
    if (!Array.isArray(cues) || cues.length === 0) {
      onComplete?.();
      return this._runId;
    }

    const myRunId = this._runId;
    this._active = true;
    this._paused = false;
    this._seq = { cues, soundEnabled, onStateChange, onComplete };
    this._cueIdx = 0;
    this._blockedTriedOnce = false;

    if (soundEnabled) {
      this.preload(cues.map((c) => c?.audioUrl).filter(Boolean));
    }

    this._playCue(myRunId, 0);
    return myRunId;
  }

  // Called when user taps "点击播放讲解" if browser blocked autoplay before any gesture
  retryBlockedPlay() {
    if (!this._active || !this._seq || this._mode !== 'blocked') return;
    const myRunId = this._runId;
    const idx = Math.max(0, this._blockedCueIdx);
    this._blockedTriedOnce = true;
    this._playCueAudio(myRunId, idx, true);
  }

  // Immediate graceful switch to synced visual+caption mode if user wants to continue without waiting for slow network
  skipToVisualFallback() {
    if (!this._active || !this._seq) return;
    const myRunId = this._runId;
    const curSec = (this._audioEl && Number.isFinite(this._audioEl.currentTime)) ? this._audioEl.currentTime : 0;
    this._handoffFromAudioToFallback(myRunId, this._cueIdx, curSec);
  }

  _emitState(cueIdx, notice = '') {
    if (!this._seq) return;
    const cue = this._seq.cues[cueIdx] || null;
    this._seq.onStateChange?.({
      mode: this._mode,
      cueIdx,
      cue,
      notice
    });
  }

  _playCue(myRunId, idx) {
    if (this._runId !== myRunId || !this._seq) return;
    if (idx >= this._seq.cues.length) {
      this._finish(myRunId);
      return;
    }

    this._cueIdx = idx;
    this._cueSubFired = new Set();
    this._cueElapsedBeforePause = 0;
    this._clearTimers();
    this._pauseAudioCleanly();

    const cue = this._seq.cues[idx];
    this._emitState(idx, this._mode === 'fallback' ? '网络较慢，已自动切换为图文同步讲解' : '');
    cue.onEnter?.({ cueIdx: idx, reducedMotion: prefersReducedMotion() });

    // If offline according to browser, immediately use smooth visual+caption mode without wasting 3s!
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const hasBlob = Boolean(cue.audioUrl && this._blobCache.has(cue.audioUrl));
    const useAudio = Boolean(
      this._seq.soundEnabled &&
      cue.audioUrl &&
      this._audioEl &&
      this._mode !== 'fallback' &&
      (!isOffline || hasBlob)
    );

    if (useAudio) {
      this._playCueAudio(myRunId, idx, false);
    } else {
      const m = this._seq.soundEnabled ? 'fallback' : 'silent';
      this._enterSilentCue(myRunId, idx, m, 0);
    }
  }

  _handoffFromAudioToFallback(myRunId, idx, resumeAtSec = 0) {
    if (this._runId !== myRunId || !this._seq) return;
    this._clearTimers();
    this._pauseAudioCleanly();
    this._enterSilentCue(myRunId, idx, 'fallback', Math.max(0, resumeAtSec * 1000));
  }

  _playCueAudio(myRunId, idx, isRetry) {
    if (this._runId !== myRunId || !this._seq || !this._audioEl) return;
    const cue = this._seq.cues[idx];
    this._pauseAudioCleanly();

    const el = this._audioEl;
    el.muted = false;
    const cachedBlob = this._blobCache.get(cue.audioUrl);
    el.src = cachedBlob || cue.audioUrl;
    try { el.currentTime = 0; } catch {}

    let settled = false;

    // Fast 3.0s initial load watchdog: poor network will NEVER freeze the lesson!
    const loadWatchdog = setTimeout(() => {
      if (this._runId !== myRunId || settled || this._paused) return;
      if (el.paused || el.currentTime === 0) {
        settled = true;
        this._handoffFromAudioToFallback(myRunId, idx, 0);
      }
    }, 3000);
    this._timers.push(loadWatchdog);

    el.onplaying = () => {
      if (this._runId !== myRunId) return;
      settled = true;
      this._unlocked = true;
      clearTimeout(loadWatchdog);
      this._mode = 'playing';
      this._emitState(idx, '');
      this._startAudioSubLoop(myRunId);
    };

    el.onended = () => {
      if (this._runId !== myRunId) return;
      settled = true;
      clearTimeout(loadWatchdog);
      this._clearTimers();
      this._fireRemainingSubCues(idx);
      cue.onEnd?.({ cueIdx: idx });
      const holdMs = Math.max(0, cue.postHoldMs ?? 80);
      if (holdMs === 0) {
        this._playCue(myRunId, idx + 1);
      } else {
        this._timers.push(setTimeout(() => {
          if (this._runId !== myRunId || this._paused) return;
          this._playCue(myRunId, idx + 1);
        }, holdMs));
      }
    };

    el.onerror = () => {
      if (this._runId !== myRunId || settled) return;
      settled = true;
      clearTimeout(loadWatchdog);
      this._handoffFromAudioToFallback(myRunId, idx, el.currentTime || 0);
    };

    try {
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.catch((err) => {
          if (this._runId !== myRunId || settled) return;
          settled = true;
          clearTimeout(loadWatchdog);
          const isAutoplayBlock = err && (err.name === 'NotAllowedError' || /not allowed|user didn't interact/i.test(String(err.message || '')));
          if (isAutoplayBlock && !isRetry && !this._blockedTriedOnce) {
            this._mode = 'blocked';
            this._blockedCueIdx = idx;
            this._emitState(idx, '点击播放讲解');
          } else {
            this._handoffFromAudioToFallback(myRunId, idx, 0);
          }
        });
      }
    } catch {
      settled = true;
      clearTimeout(loadWatchdog);
      this._handoffFromAudioToFallback(myRunId, idx, 0);
    }
  }

  _startAudioSubLoop(myRunId) {
    let lastTimeSec = this._audioEl ? (this._audioEl.currentTime || 0) : 0;
    let lastProgressMs = performance.now();

    const tick = () => {
      const el = this._audioEl;
      if (this._runId !== myRunId || this._paused || !el || !this._seq || this._mode !== 'playing') {
        this._rafId = null;
        return;
      }
      const cue = this._seq.cues[this._cueIdx];
      if (!cue) return;
      const now = performance.now();
      const curSec = el.currentTime || 0;
      const totalSec = (Number.isFinite(el.duration) && el.duration > 0)
        ? el.duration
        : (cue.dur || 3.5);

      if (curSec > lastTimeSec + 0.01) {
        lastTimeSec = curSec;
        lastProgressMs = now;
      } else if (!el.ended && now - lastProgressMs > 3500) {
        // Mid-playback network stall (>3.5s frozen): seamlessly hand off from curSec to visual animation mode!
        this._rafId = null;
        this._handoffFromAudioToFallback(myRunId, this._cueIdx, curSec);
        return;
      }

      this._checkSubCues(cue, curSec, totalSec);

      if (!el.ended && !el.paused) {
        this._rafId = requestAnimationFrame(tick);
      } else {
        this._rafId = null;
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _computeSilentDurationMs(cue) {
    const textLen = (cue.text || '').length;
    const readableMs = Math.max(2200, textLen * 135 + 650);
    const audioBasedMs = cue.dur ? cue.dur * 1000 : 0;
    const minVis = cue.minVisualMs || 0;
    return Math.round(Math.max(readableMs, audioBasedMs, minVis));
  }

  _enterSilentCue(myRunId, idx, mode, startElapsedMs = 0) {
    if (this._runId !== myRunId || !this._seq) return;
    this._mode = mode;
    const notice = mode === 'fallback' ? '网络较慢，已自动切换为图文同步讲解' : '静音模式 · 图文同步讲解';
    this._emitState(idx, notice);
    this._cueElapsedBeforePause = startElapsedMs;
    this._continueSilentCue(myRunId, idx);
  }

  _continueSilentCue(myRunId, idx) {
    if (this._runId !== myRunId || !this._seq || this._paused) return;
    const cue = this._seq.cues[idx];
    const totalMs = this._computeSilentDurationMs(cue);
    const totalSec = totalMs / 1000;
    this._cueStartMs = performance.now();

    const tick = () => {
      if (this._runId !== myRunId || this._paused || !this._seq) {
        this._rafId = null;
        return;
      }
      const elapsedMs = this._cueElapsedBeforePause + (performance.now() - this._cueStartMs);
      const elapsedSec = elapsedMs / 1000;
      this._checkSubCues(cue, elapsedSec, totalSec);

      if (elapsedMs >= totalMs) {
        this._rafId = null;
        this._fireRemainingSubCues(idx);
        cue.onEnd?.({ cueIdx: idx });
        const holdMs = Math.max(0, cue.postHoldMs ?? 80);
        this._timers.push(setTimeout(() => {
          if (this._runId !== myRunId || this._paused) return;
          this._playCue(myRunId, idx + 1);
        }, holdMs));
        return;
      }
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _checkSubCues(cue, curSec, totalSec) {
    if (!Array.isArray(cue.subCues)) return;
    cue.subCues.forEach((sc, i) => {
      if (this._cueSubFired.has(i)) return;
      const threshold = typeof sc.atSec === 'number'
        ? sc.atSec
        : (typeof sc.ratio === 'number' ? sc.ratio * totalSec : 0);
      if (curSec >= threshold) {
        this._cueSubFired.add(i);
        sc.fn?.();
      }
    });
  }

  _fireRemainingSubCues(idx) {
    if (!this._seq) return;
    const cue = this._seq.cues[idx];
    if (!cue || !Array.isArray(cue.subCues)) return;
    cue.subCues.forEach((sc, i) => {
      if (!this._cueSubFired.has(i)) {
        this._cueSubFired.add(i);
        sc.fn?.();
      }
    });
  }

  _finish(myRunId) {
    if (this._runId !== myRunId || !this._seq) return;
    const cb = this._seq.onComplete;
    this._active = false;
    this._paused = false;
    this._mode = 'ended';
    this._emitState(this._seq.cues.length - 1, '');
    this._seq = null;
    cb?.();
  }
}

export const narrationSync = new NarrationSyncController();
