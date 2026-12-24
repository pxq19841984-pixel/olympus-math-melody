// Reusable Single-Channel God Narration + Cue-Synced Animation Engine
// Designed for 《奥林匹斯数学冒险》 deep-understanding lessons (starting with Unit 6 《认识分数》)
//
// Guarantees:
// 1. Single active audio channel: launching a new sequence immediately stops & cleans up any prior audio/timers.
// 2. Exact cue progression: next cue starts ONLY after previous cue's real audio ends (or timed subtitle completes).
// 3. True visibility/modal pause: tab backgrounding (document.hidden) or opening Notes pauses audio & timers
//    so mandatory explanations NEVER secretly complete while unseen.
// 4. Bulletproof anti-deadlock fallback:
//    - Muted (soundEnabled=false) -> synced subtitle + visual animation mode (never turns sound back on).
//    - Autoplay blocked -> shows clickable "点击播放讲解" entry once; if tap still fails or audio errors ->
//      smoothly switches to subtitle + visual animation mode ("语音暂不可用，查看图示讲解") and unlocks normally.
// 5. Supports internal sub-cues keyed to real audio currentTime (or elapsed silent timer).

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

class NarrationSyncController {
  constructor() {
    this._runId = 0;
    this._audio = null;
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

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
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

  // Zero-wait RAM Blob preloader: fetches upcoming MP3s ahead of time so consecutive cues have ZERO network gap!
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

  _stopAudioOnly() {
    if (this._audio) {
      try {
        this._audio.onended = null;
        this._audio.onerror = null;
        this._audio.onplaying = null;
        this._audio.pause();
        this._audio.currentTime = 0;
        this._audio.removeAttribute('src');
        this._audio.load();
      } catch {}
      this._audio = null;
    }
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
    this._stopAudioOnly();
  }

  pause() {
    if (!this._active || this._paused) return;
    this._paused = true;
    this._clearTimers();
    if (this._audio && !this._audio.paused) {
      try { this._audio.pause(); } catch {}
    } else if (this._cueStartMs > 0) {
      this._cueElapsedBeforePause += Math.max(0, performance.now() - this._cueStartMs);
    }
  }

  resume() {
    if (!this._active || !this._paused || !this._seq) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    this._paused = false;
    const myRunId = this._runId;
    if (this._audio && this._mode === 'playing') {
      const p = this._audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (this._runId !== myRunId) return;
          this._startAudioSubLoop(myRunId);
        }).catch(() => {
          if (this._runId !== myRunId) return;
          this._enterSilentCue(myRunId, this._cueIdx, 'fallback');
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

  /**
   * Run an ordered sequence of audio/visual cues.
   * @param {Object} opts
   * @param {Array<{id:string, text:string, audioUrl?:string, dur?:number, postHoldMs?:number, onEnter?:Function, subCues?:Array<{atSec?:number, ratio?:number, fn:Function}>, onEnd?:Function}>} opts.cues
   * @param {boolean} opts.soundEnabled
   * @param {Function} [opts.onStateChange] - ({ mode, cueIdx, cue, notice })
   * @param {Function} [opts.onComplete] - called ONLY once all cues + hold times finish
   */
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

  // Called when user taps the explicit "点击播放讲解" button after browser blocked autoplay
  retryBlockedPlay() {
    if (!this._active || !this._seq || this._mode !== 'blocked') return;
    const myRunId = this._runId;
    const idx = Math.max(0, this._blockedCueIdx);
    this._blockedTriedOnce = true;
    this._playCueAudio(myRunId, idx, true);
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
    this._stopAudioOnly();

    const cue = this._seq.cues[idx];
    this._emitState(idx, this._mode === 'fallback' ? '语音暂不可用，查看图示讲解' : '');
    cue.onEnter?.({ cueIdx: idx, reducedMotion: prefersReducedMotion() });

    const useAudio = Boolean(this._seq.soundEnabled && cue.audioUrl && this._mode !== 'fallback');
    if (useAudio) {
      this._playCueAudio(myRunId, idx, false);
    } else {
      const m = this._seq.soundEnabled ? 'fallback' : 'silent';
      this._enterSilentCue(myRunId, idx, m);
    }
  }

  _playCueAudio(myRunId, idx, isRetry) {
    if (this._runId !== myRunId || !this._seq) return;
    const cue = this._seq.cues[idx];
    this._stopAudioOnly();

    const el = new Audio();
    el.preload = 'auto';
    el.playsInline = true;
    const cachedBlob = this._blobCache.get(cue.audioUrl);
    el.src = cachedBlob || cue.audioUrl;
    this._audio = el;

    let settled = false;
    // Safety watchdog: if audio stalls > 4.5s without starting, gracefully fall back to subtitle+animation
    const loadWatchdog = setTimeout(() => {
      if (this._runId !== myRunId || settled) return;
      if (el.paused || el.currentTime === 0) {
        settled = true;
        this._stopAudioOnly();
        this._enterSilentCue(myRunId, idx, 'fallback');
      }
    }, 4500);
    this._timers.push(loadWatchdog);

    el.onplaying = () => {
      if (this._runId !== myRunId) return;
      settled = true;
      clearTimeout(loadWatchdog);
      this._mode = 'playing';
      this._emitState(idx, '');
      this._startAudioSubLoop(myRunId);
    };

    el.onended = () => {
      if (this._runId !== myRunId) return;
      settled = true;
      clearTimeout(loadWatchdog);
      this._fireRemainingSubCues(idx);
      cue.onEnd?.({ cueIdx: idx });
      const holdMs = Math.max(0, cue.postHoldMs ?? 140);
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
      this._stopAudioOnly();
      this._enterSilentCue(myRunId, idx, 'fallback');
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
            // Also offer an automatic fallback timer if browser stays blocked? No — per spec §2.2:
            // show real "点击播放讲解" once; if tapped and still fails, switch to subtitle fallback.
            // To ensure automated/unattended environments or silent users can also never deadlock if they tap "查看图示讲解",
            // UI can expose both "点击播放讲解" and allow fallback.
          } else {
            this._stopAudioOnly();
            this._enterSilentCue(myRunId, idx, 'fallback');
          }
        });
      }
    } catch {
      settled = true;
      clearTimeout(loadWatchdog);
      this._stopAudioOnly();
      this._enterSilentCue(myRunId, idx, 'fallback');
    }
  }

  _startAudioSubLoop(myRunId) {
    const tick = () => {
      if (this._runId !== myRunId || this._paused || !this._audio || !this._seq) {
        this._rafId = null;
        return;
      }
      const cue = this._seq.cues[this._cueIdx];
      if (!cue) return;
      const curSec = this._audio.currentTime || 0;
      const totalSec = (Number.isFinite(this._audio.duration) && this._audio.duration > 0)
        ? this._audio.duration
        : (cue.dur || 3.5);
      this._checkSubCues(cue, curSec, totalSec);
      if (!this._audio.ended && !this._audio.paused) {
        this._rafId = requestAnimationFrame(tick);
      } else {
        this._rafId = null;
      }
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _computeSilentDurationMs(cue) {
    const textLen = (cue.text || '').length;
    const readableMs = Math.max(2200, textLen * 150 + 750);
    const audioBasedMs = cue.dur ? cue.dur * 1000 : 0;
    const minVis = cue.minVisualMs || 0;
    return Math.round(Math.max(readableMs, audioBasedMs, minVis));
  }

  _enterSilentCue(myRunId, idx, mode) {
    if (this._runId !== myRunId || !this._seq) return;
    this._mode = mode;
    const notice = mode === 'fallback' ? '语音暂不可用，查看图示讲解' : '静音模式 · 同步字幕讲解';
    this._emitState(idx, notice);
    this._cueElapsedBeforePause = 0;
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
        const holdMs = Math.max(0, cue.postHoldMs ?? 140);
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
