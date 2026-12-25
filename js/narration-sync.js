// Reusable Single-Channel God Narration + Cue-Synced Animation Engine (v3 — Zero Clipping + Priority Preload)
//
// Guarantees:
// 1. Single persistent unlocked HTMLAudioElement: unlocked once on the user's first gesture
//    and reused across ALL cues and screens (including Outro!) so iOS Safari & WeChat WKWebView
//    NEVER drop autoplay permission mid-explanation or when transitioning to Outro.
// 2. Zero start-of-sentence syllable clipping:
//    - Calls el.load() after updating el.src + clamps currentTime = 0 on loadedmetadata so iOS WebKit
//      flushes any previous track buffer and begins at exact sample 0.
//    - Supports preDelayMs (e.g. 260ms after answer chime) so celebration SFX never clashes with or
//      ducks the first 2 characters of Artemis's voice.
//    - Priority preload queue (max 2 concurrent background fetches) so current step's MP3 is NEVER
//      clogged behind 20 future files on mobile networks!
// 3. Zero deadlocks on poor/offline networks:
//    - 4.5s initial load watchdog + 3.8s mid-playback stall watchdog gracefully hand off from curSec
//      to synced caption + animation mode so animations finish and CTA unlocks automatically.
// 4. True visibility/modal pause: tab backgrounding or opening Notes pauses audio & timers cleanly.

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    this._bgQueue = [];
    this._bgRunning = 0;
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
          // Guard: NEVER pause or touch el if real narration has already taken over!
          if (!this._active && el.src === SILENT_WAV_URI) {
            try { el.pause(); } catch {}
            el.muted = false;
          }
        }).catch(() => {
          this._unlocking = false;
          if (!this._active) el.muted = false;
        });
      } else {
        this._unlocked = true;
        this._unlocking = false;
        if (!this._active && el.src === SILENT_WAV_URI) {
          try { el.pause(); } catch {}
          el.muted = false;
        }
      }
    } catch {
      this._unlocking = false;
      if (!this._active) el.muted = false;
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

  _fetchBlob(url) {
    if (!url || typeof fetch !== 'function' || typeof URL === 'undefined') return Promise.resolve(null);
    if (this._blobCache.has(url)) return Promise.resolve(this._blobCache.get(url));
    if (this._blobInflight.has(url)) return this._blobInflight.get(url);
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
    return p;
  }

  // High-priority immediate preload for the CURRENT step's cues (max 2-3 files — never clogs network!)
  preload(urls = []) {
    if (!Array.isArray(urls)) return;
    urls.forEach((url) => {
      if (url && !this._blobCache.has(url)) {
        this._fetchBlob(url);
      }
    });
  }

  // Low-priority staggered background preload for future steps (strict concurrency = 2 so active audio is never slowed!)
  preloadBackground(urls = []) {
    if (!Array.isArray(urls)) return;
    urls.forEach((url) => {
      if (!url || this._blobCache.has(url) || this._blobInflight.has(url) || this._bgQueue.includes(url)) return;
      this._bgQueue.push(url);
    });
    this._drainBgQueue();
  }

  _drainBgQueue() {
    while (this._bgRunning < 2 && this._bgQueue.length > 0) {
      const url = this._bgQueue.shift();
      if (!url || this._blobCache.has(url) || this._blobInflight.has(url)) continue;
      this._bgRunning += 1;
      this._fetchBlob(url).finally(() => {
        this._bgRunning -= 1;
        this._drainBgQueue();
      });
    }
  }

  _clearTimers() {
    this._timers.forEach((t) => clearTimeout(t));
    this._timers = [];
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _pauseAudioCleanly() {
    const el = this._audioEl;
    if (!el) return;
    try {
      el.onended = null;
      el.onerror = null;
      el.onplaying = null;
      el.onstalled = null;
      el.onloadedmetadata = null;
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

  run({ cues, soundEnabled = true, preDelayMs = 0, onStateChange, onComplete }) {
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

    if (soundEnabled && cues.length > 1) {
      // ONLY preload future cues (index 1+); NEVER start a duplicate competing fetch for cue 0 which plays immediately!
      this.preloadBackground(cues.slice(1).map((c) => c?.audioUrl).filter(Boolean));
    }

    if (preDelayMs > 0) {
      // Prime & keep audio element unlocked synchronously during user gesture, then start voice cleanly after chime!
      let cueStarted = false;
      if (soundEnabled && this._audioEl && !this._unlocked) {
        this._audioEl.muted = true;
        this._audioEl.src = SILENT_WAV_URI;
        const p = this._audioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this._unlocked = true;
            // CRITICAL GUARD: NEVER pause real narration if _playCue already took over!
            if (this._runId === myRunId && !cueStarted && this._audioEl.src === SILENT_WAV_URI) {
              try { this._audioEl.pause(); } catch {}
              this._audioEl.muted = false;
            }
          }).catch(() => {
            if (!cueStarted) this._audioEl.muted = false;
          });
        }
      }
      this._timers.push(setTimeout(() => {
        if (this._runId !== myRunId || this._paused) return;
        cueStarted = true;
        this._playCue(myRunId, 0);
      }, preDelayMs));
    } else {
      this._playCue(myRunId, 0);
    }
    return myRunId;
  }

  retryBlockedPlay() {
    if (!this._active || !this._seq || this._mode !== 'blocked') return;
    const myRunId = this._runId;
    const idx = Math.max(0, this._blockedCueIdx);
    this._blockedTriedOnce = true;
    this._playCueAudio(myRunId, idx, true);
  }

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
    // Flush previous track buffer cleanly on iOS Safari / WeChat WKWebView so playback ALWAYS starts at exact sample 0!
    try {
      el.load();
      el.currentTime = 0;
    } catch {}

    el.onloadedmetadata = () => {
      if (this._runId !== myRunId) return;
      if (el.currentTime > 0.06) {
        try { el.currentTime = 0; } catch {}
      }
    };

    let settled = false;

    // 9.0s initial load watchdog (handles GitHub Pages latency on mobile 5G without prematurely giving up!)
    const loadWatchdog = setTimeout(() => {
      if (this._runId !== myRunId || settled || this._paused) return;
      if (el.paused || el.currentTime === 0) {
        settled = true;
        this._handoffFromAudioToFallback(myRunId, idx, 0);
      }
    }, 9000);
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
      } else if (!el.ended && now - lastProgressMs > 3800) {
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
