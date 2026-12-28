// 奥林匹斯数学冒险 · Concert-Hall Reverb Greek Harp & Warm Strings Nocturne + Tactile Chimes
// Home Map: Flowing, lyrical, wise 3/4 classical harp & celestial strings piece (with real stereo reverb!)
// Inside Lessons: BGM fades out cleanly — ONLY crisp click/answer feedback sounds play!

class OlympusAudio {
  constructor() {
    this.ctx = null;
    this.reverbNode = null;
    this.enabled = true;
    this.bgmEnabled = true;
    this.isHomeActive = true;
    this.bgmPlaying = false;
    this.bgmMaster = null;
    this.bgmTimer = null;
    this.padNodes = [];
    this.barIndex = 0;
    this._fwRaw = {};
    this._fwBuffers = {};
    this._fwLoading = null;
    this._fwDecoding = false;
    this._fwBurstIdx = 0;
    this._activeFwNodes = new Set();

    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      // Preload tiny (~29KB total) real firework SFX samples in background for zero-latency celebration
      setTimeout(() => this.preloadFireworkSfx(), 120);
    }

    // 8-bar graceful, memorable classical nocturne (A minor / F Lydian / C Major — noble, wise, soothing)
    // Each bar has: pad chord [Hz], rolling 6-note harp arpeggio [Hz], and singing lyrical melody notes [{beat, hz, dur}]
    this.score = [
      {
        pad: [110.00, 164.81, 220.00], // Am
        arp: [220.00, 329.63, 440.00, 493.88, 523.25, 440.00], // A3 E4 A4 B4 C5 A4
        mel: [{ step: 0, hz: 659.25, dur: 2.2 }, { step: 4, hz: 587.33, dur: 1.2 }] // E5 -> D5
      },
      {
        pad: [87.31, 130.81, 174.61], // Fmaj7
        arp: [174.61, 261.63, 349.23, 440.00, 523.25, 440.00], // F3 C4 F4 A4 C5 A4
        mel: [{ step: 0, hz: 523.25, dur: 1.8 }, { step: 3, hz: 493.88, dur: 1.0 }, { step: 5, hz: 440.00, dur: 1.2 }] // C5 B4 A4
      },
      {
        pad: [130.81, 196.00, 261.63], // Cmaj7
        arp: [261.63, 329.63, 392.00, 493.88, 523.25, 392.00], // C4 E4 G4 B4 C5 G4
        mel: [{ step: 0, hz: 523.25, dur: 1.4 }, { step: 2, hz: 587.33, dur: 1.4 }, { step: 4, hz: 659.25, dur: 1.6 }] // C5 D5 E5
      },
      {
        pad: [98.00, 146.83, 196.00], // G6
        arp: [196.00, 293.66, 392.00, 440.00, 493.88, 392.00], // G3 D4 G4 A4 B4 G4
        mel: [{ step: 0, hz: 587.33, dur: 2.6 }] // D5 (serene breath)
      },
      {
        pad: [146.83, 220.00, 261.63], // Dm9
        arp: [293.66, 349.23, 440.00, 523.25, 659.25, 523.25], // D4 F4 A4 C5 E5 C5
        mel: [{ step: 0, hz: 698.46, dur: 1.8 }, { step: 3, hz: 659.25, dur: 1.2 }, { step: 5, hz: 587.33, dur: 1.2 }] // F5 E5 D5
      },
      {
        pad: [110.00, 164.81, 220.00], // Am/C
        arp: [220.00, 329.63, 440.00, 523.25, 659.25, 523.25], // A3 E4 A4 C5 E5 C5
        mel: [{ step: 0, hz: 523.25, dur: 2.0 }, { step: 4, hz: 440.00, dur: 1.4 }] // C5 -> A4
      },
      {
        pad: [87.31, 130.81, 196.00], // Fadd9
        arp: [174.61, 261.63, 392.00, 440.00, 523.25, 440.00], // F3 C4 G4 A4 C5 A4
        mel: [{ step: 0, hz: 493.88, dur: 1.6 }, { step: 3, hz: 523.25, dur: 1.6 }] // B4 -> C5
      },
      {
        pad: [164.81, 246.94, 329.63], // Em7 -> gentle resolution
        arp: [164.81, 246.94, 329.63, 392.00, 493.88, 392.00], // E3 B3 E4 G4 B4 G4
        mel: [{ step: 0, hz: 493.88, dur: 1.5 }, { step: 3, hz: 440.00, dur: 2.2 }] // B4 -> A4
      }
    ];
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.stopHomeBgm(true);
    } else if (this.isHomeActive && this.bgmEnabled) {
      this.startHomeBgm();
    }
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.reverbNode = this._buildHallReverb(this.ctx, 2.7, 2.4);
      this.fwReverbNode = this._buildHallReverb(this.ctx, 1.85, 2.9);
      this.fwReverbNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._decodeFireworkSfx(this.ctx);
    return this.ctx;
  }

  // Lush procedural stereo marble-hall impulse response for warm acoustic concert harp sound
  _buildHallReverb(ctx, seconds = 2.6, decay = 2.4) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        // Gentle low-pass filtered noise for silky warm marble hall tail (zero harsh metallic hiss)
        const white = (Math.random() * 2 - 1) * env;
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * 0.55;
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  enterHome() {
    this.isHomeActive = true;
    if (this.enabled && this.bgmEnabled) {
      this.startHomeBgm();
    }
  }

  leaveHomeForStudy() {
    this.isHomeActive = false;
    this.stopHomeBgm(true);
  }

  _isInLessonView() {
    if (typeof document === 'undefined') return false;
    return Boolean(document.querySelector('.duo-shell, #olympus-intro-overlay'));
  }

  unlockOnGesture() {
    if (!this.enabled) return;
    this._ensureContext();
    if (this._isInLessonView()) {
      this.leaveHomeForStudy();
      return;
    }
    if (this.isHomeActive && this.bgmEnabled && !this.bgmPlaying) {
      this.startHomeBgm();
    }
  }

  startHomeBgm() {
    if (this._isInLessonView()) {
      this.isHomeActive = false;
      this.stopHomeBgm(true);
      return;
    }
    if (!this.enabled || !this.bgmEnabled || !this.isHomeActive || this.bgmPlaying) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    this.bgmPlaying = true;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.78, now + 1.6);

    // Parallel Dry + Warm Hall Reverb routing
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.52;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.58;

    master.connect(dryGain);
    dryGain.connect(ctx.destination);
    if (this.reverbNode) {
      master.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);
      wetGain.connect(ctx.destination);
    }

    this.bgmMaster = master;
    this._playBar();
  }

  _playBar() {
    if (!this.bgmPlaying || !this.bgmMaster || !this.ctx) return;
    const ctx = this.ctx;
    const bar = this.score[this.barIndex % this.score.length];
    this.barIndex += 1;

    const stepSec = 0.48; // Graceful ~62 BPM flowing 6/8 barcarolle
    const barDuration = stepSec * 6;
    const now = ctx.currentTime + 0.04;

    // 1. Velvety Warm String Pad swelling gently across this chord
    bar.pad.forEach((freq, idx) => {
      this._warmPadNote(freq, now, barDuration + 0.45, idx === 0 ? 0.022 : 0.015, this.bgmMaster);
    });

    // 2. Flowing Left-Hand Concert Harp Broken-Chord Arpeggio
    bar.arp.forEach((freq, i) => {
      const jitter = (i % 2) * 0.008; // subtle human touch
      const vel = i === 0 ? 0.046 : 0.032;
      this._concertHarpNote(freq, now + i * stepSec + jitter, 2.3, vel, this.bgmMaster);
    });

    // 3. Singing Upper Lyrical Harp + Soft Celestial Flute Melody
    bar.mel.forEach((m) => {
      const start = now + m.step * stepSec;
      this._concertHarpNote(m.hz, start, m.dur * 1.35, 0.052, this.bgmMaster);
      this._softFluteNote(m.hz, start + 0.03, m.dur * 0.95, 0.019, this.bgmMaster);
    });

    this.bgmTimer = setTimeout(() => this._playBar(), barDuration * 1000);
  }

  _concertHarpNote(freq, startTime, duration, gainPeak, dest) {
    const ctx = this.ctx;
    if (!ctx) return;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(gainPeak * 0.35, startTime + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    // Rich acoustic harp tone: pure fundamental + delicate 2nd & 3rd overtone shimmer
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, startTime);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 2, startTime);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, startTime);
    g2.gain.exponentialRampToValueAtTime(0.004, startTime + duration * 0.45);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, startTime);
    filter.frequency.exponentialRampToValueAtTime(620, startTime + duration);

    o1.connect(filter);
    o2.connect(g2);
    g2.connect(filter);
    filter.connect(env);
    env.connect(dest);

    o1.start(startTime);
    o2.start(startTime);
    o1.stop(startTime + duration + 0.06);
    o2.stop(startTime + duration + 0.06);
  }

  _softFluteNote(freq, startTime, duration, gainPeak, dest) {
    const ctx = this.ctx;
    if (!ctx) return;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainPeak, startTime + 0.24);
    env.gain.linearRampToValueAtTime(gainPeak * 0.72, startTime + duration * 0.65);
    env.gain.linearRampToValueAtTime(0.0001, startTime + duration);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Gentle lyrical vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(4.6, startTime);
    lfoGain.gain.setValueAtTime(2.2, startTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(env);
    env.connect(dest);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.06);
    lfo.stop(startTime + duration + 0.06);
  }

  _warmPadNote(freq, startTime, duration, gainPeak, dest) {
    const ctx = this.ctx;
    if (!ctx) return;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainPeak, startTime + 0.75);
    env.gain.linearRampToValueAtTime(gainPeak * 0.85, startTime + duration - 0.65);
    env.gain.linearRampToValueAtTime(0.0001, startTime + duration);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(520, startTime);

    osc.connect(lpf);
    lpf.connect(env);
    env.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.08);
  }

  stopHomeBgm(immediate = false) {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    const wasPlaying = this.bgmPlaying;
    this.bgmPlaying = false;
    if (!wasPlaying || !this.ctx || !this.bgmMaster) return;

    const now = this.ctx.currentTime;
    const master = this.bgmMaster;
    this.bgmMaster = null;

    const fadeSec = immediate ? 0.06 : 0.55;
    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      setTimeout(() => {
        try { master.disconnect(); } catch {}
      }, Math.ceil(fadeSec * 1000) + 120);
    } catch {}
  }

  // Crisp UI feedback sounds (always play even inside silent study lessons)
  _pluck(freq, startOffset = 0, duration = 0.75, gainPeak = 0.12) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    master.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(640, now + duration);
    osc.connect(filter);
    filter.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  _chime(freq, startOffset = 0, duration = 0.65, gainPeak = 0.09) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    [{ mult: 1, amp: 1 }, { mult: 2.756, amp: 0.22 }].forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.mult, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gainPeak * p.amp, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    });
  }

  tap() { this._pluck(523.25, 0, 0.14, 0.05); }
  pop() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.065);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }
  chime() { this._chime(880, 0, 0.65, 0.08); this._pluck(659.25, 0.06, 0.55, 0.075); }
  correct() { this._pluck(523.25, 0, 0.7, 0.11); this._pluck(659.25, 0.09, 0.85, 0.12); this._chime(1046.5, 0.14, 0.8, 0.075); }
  gentleWrong() { this._pluck(261.63, 0, 0.35, 0.075); this._pluck(233.08, 0.1, 0.45, 0.065); }
  wrong() { this.gentleWrong(); }
  victory() {
    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((n, idx) => this._pluck(n, idx * 0.095, 1.35, 0.11));
    this._chime(1174.66, 0.45, 1.4, 0.085);
  }

  _getNoiseBuffer(ctx) {
    if (this._noiseBuf && this._noiseBuf.sampleRate === ctx.sampleRate) {
      return this._noiseBuf;
    }
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this._noiseBuf = buf;
    return buf;
  }

  preloadFireworkSfx() {
    if (this._fwLoading) return this._fwLoading;
    const files = {
      chime: './assets/audio/confetti_celebrate.m4a?v=43',
      launch: './assets/audio/sfx/fw_launch.m4a?v=251',
      launchFar: './assets/audio/sfx/fw_launch_far.m4a?v=251',
      burstNear1: './assets/audio/sfx/fw_burst_near1.m4a?v=251',
      burstBig: './assets/audio/sfx/fw_burst_big.m4a?v=251',
      burstMid: './assets/audio/sfx/fw_burst_mid.m4a?v=251',
      burstSoft: './assets/audio/sfx/fw_burst_soft.m4a?v=251',
      burstFar: './assets/audio/sfx/fw_burst_far.m4a?v=251'
    };
    this._fwLoading = Promise.all(
      Object.entries(files).map(([key, url]) =>
        fetch(url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .then((buf) => { if (buf) this._fwRaw[key] = buf; })
          .catch(() => {})
      )
    ).then(() => {
      if (this.ctx) this._decodeFireworkSfx(this.ctx);
    });
    return this._fwLoading;
  }

  _decodeFireworkSfx(ctx) {
    if (!ctx) return Promise.resolve();
    if (this._fwDecodePromise) return this._fwDecodePromise;
    const keys = ['chime', 'launch', 'launchFar', 'burstNear1', 'burstBig', 'burstMid', 'burstSoft', 'burstFar'];
    const missing = keys.filter((k) => this._fwRaw[k] && !this._fwBuffers[k]);
    if (missing.length === 0) return Promise.resolve();
    this._fwDecodePromise = Promise.all(
      missing.map((k) =>
        ctx.decodeAudioData(this._fwRaw[k].slice(0))
          .then((decoded) => { this._fwBuffers[k] = decoded; })
          .catch(() => {})
      )
    ).finally(() => {
      this._fwDecodePromise = null;
    });
    return this._fwDecodePromise;
  }

  _playFwSample(buf, { gain = 0.85, playbackRate = 1, depth = 'near', pan = 0, rawDirect = false } = {}) {
    const ctx = this._ensureContext();
    if (!ctx || !buf) return false;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(Math.max(0.84, Math.min(1.18, playbackRate)), now);

    let lastNode = src;
    if (!rawDirect) {
      // Distance air-absorption filter: near=bright, mid=open air, far=warm distant muffled sky
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      const cutoff = depth === 'far' ? 2450 : (depth === 'mid' ? 6400 : 18000);
      lpf.frequency.setValueAtTime(cutoff, now);
      lastNode.connect(lpf);
      lastNode = lpf;

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-0.7, Math.min(0.7, pan)), now);
        lastNode.connect(panner);
        lastNode = panner;
      }
    }

    const dryGain = ctx.createGain();
    const dryMul = rawDirect ? 1 : (depth === 'far' ? 0.72 : (depth === 'mid' ? 0.90 : 1.0));
    dryGain.gain.setValueAtTime(gain * dryMul, now);
    lastNode.connect(dryGain);
    dryGain.connect(ctx.destination);

    // Subtle open-sky stereo reverb send proportional to distance (farther fireworks carry more sky echo!)
    if (!rawDirect && this.fwReverbNode) {
      const wetAmt = depth === 'far' ? 0.62 : (depth === 'mid' ? 0.32 : 0.14);
      const wetGain = ctx.createGain();
      wetGain.gain.setValueAtTime(gain * wetAmt, now);
      lastNode.connect(wetGain);
      wetGain.connect(this.fwReverbNode);
    }

    this._activeFwNodes.add(src);
    src.onended = () => { this._activeFwNodes.delete(src); };
    src.start(now);
    return true;
  }

  // Short ethereal chime arpeggio ("轻灵开场音") played right before continuous fireworks launch
  playConfettiChime(gain = 0.88) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (this._fwBuffers.chime) {
      this._playFwSample(this._fwBuffers.chime, { gain, rawDirect: true });
      return;
    }
    this.preloadFireworkSfx().then(() => this._decodeFireworkSfx(ctx)).then(() => {
      if (this.enabled && this._fwBuffers.chime) {
        this._playFwSample(this._fwBuffers.chime, { gain, rawDirect: true });
      }
    });
  }

  // Authentic skyrocket whistle ("咻——") with near/mid/far spatial depth
  fireworkLaunch(pitchMul = 1, intensity = 1, opts = {}) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const depth = opts.depth || 'near';
    const pan = typeof opts.pan === 'number' ? opts.pan : 0;
    const depthGain = depth === 'far' ? 0.36 : (depth === 'mid' ? 0.48 : 0.62);
    const pickBuf = () => (depth === 'far'
      ? (this._fwBuffers.launchFar || this._fwBuffers.launch)
      : (this._fwBuffers.launch || this._fwBuffers.launchFar));

    const buf = pickBuf();
    if (buf) {
      this._playFwSample(buf, { gain: depthGain * intensity, playbackRate: pitchMul, depth, pan });
      return;
    }
    if (this._fwRaw.launch || this._fwRaw.launchFar || this._fwDecodePromise) {
      this._decodeFireworkSfx(ctx).then(() => {
        const b = pickBuf();
        if (this.enabled && b) {
          this._playFwSample(b, { gain: depthGain * intensity, playbackRate: pitchMul, depth, pan });
        }
      });
      return;
    }
    this.preloadFireworkSfx();
    // Procedural fallback matching the real high-pitched downward airy whistle (~3700 -> 2250 Hz)
    const now = ctx.currentTime;
    const dur = 0.36;
    const noiseBuf = this._getNoiseBuffer(ctx);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3650 * pitchMul, now);
    osc.frequency.exponentialRampToValueAtTime(2250 * pitchMul, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.022 * intensity, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    const nSrc = ctx.createBufferSource();
    nSrc.buffer = noiseBuf;
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(3500 * pitchMul, now);
    nFilter.frequency.exponentialRampToValueAtTime(2200 * pitchMul, now + dur);
    nFilter.Q.setValueAtTime(4.5, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.032 * intensity, now + 0.09);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    nSrc.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(ctx.destination);
    nSrc.start(now, Math.random() * 0.15, dur + 0.03);
  }

  // Authentic festival firework boom + reverberant tail with rich near/mid/far depth layering
  fireworkBurst(intensity = 1, pitchMul = 1, opts = {}) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const depth = opts.depth || 'near';
    const pan = typeof opts.pan === 'number' ? opts.pan : 0;
    const idx = this._fwBurstIdx++;
    const pickBuf = () => {
      if (depth === 'far') {
        return idx % 2 === 0
          ? (this._fwBuffers.burstFar || this._fwBuffers.burstSoft)
          : (this._fwBuffers.burstSoft || this._fwBuffers.burstFar);
      }
      if (depth === 'mid') {
        return idx % 2 === 0
          ? (this._fwBuffers.burstMid || this._fwBuffers.burstSoft)
          : (this._fwBuffers.burstSoft || this._fwBuffers.burstMid);
      }
      return idx % 2 === 0
        ? (this._fwBuffers.burstNear1 || this._fwBuffers.burstBig)
        : (this._fwBuffers.burstBig || this._fwBuffers.burstNear1);
    };
    const depthGain = depth === 'far' ? 0.50 : (depth === 'mid' ? 0.72 : 0.94);

    const buf = pickBuf();
    if (buf) {
      this._playFwSample(buf, { gain: depthGain * intensity, playbackRate: pitchMul, depth, pan });
      return;
    }
    if (this._fwRaw.burstNear1 || this._fwRaw.burstBig || this._fwDecodePromise) {
      this._decodeFireworkSfx(ctx).then(() => {
        const b = pickBuf();
        if (this.enabled && b) {
          this._playFwSample(b, { gain: depthGain * intensity, playbackRate: pitchMul, depth, pan });
        }
      });
      return;
    }
    this.preloadFireworkSfx();
    // Procedural fallback matching warm reverberant festival boom
    const now = ctx.currentTime;
    const noiseBuf = this._getNoiseBuffer(ctx);
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(145 * pitchMul, now);
    boomOsc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.linearRampToValueAtTime(0.18 * intensity, now + 0.01);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    boomOsc.connect(boomGain);
    boomGain.connect(ctx.destination);
    boomOsc.start(now);
    boomOsc.stop(now + 0.38);

    const bloomSrc = ctx.createBufferSource();
    bloomSrc.buffer = noiseBuf;
    const bloomFilter = ctx.createBiquadFilter();
    bloomFilter.type = 'lowpass';
    bloomFilter.frequency.setValueAtTime(1200 * pitchMul, now);
    bloomFilter.frequency.exponentialRampToValueAtTime(240, now + 0.55);
    const bloomGain = ctx.createGain();
    bloomGain.gain.setValueAtTime(0.0001, now);
    bloomGain.gain.linearRampToValueAtTime(0.15 * intensity, now + 0.014);
    bloomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    bloomSrc.connect(bloomFilter);
    bloomFilter.connect(bloomGain);
    bloomGain.connect(ctx.destination);
    bloomSrc.start(now, Math.random() * 0.05, 0.6);
  }

  preloadCelebration() {
    this.preloadFireworkSfx();
  }

  stopVictoryAudio() {
    if (this._activeFwSrc) {
      try { this._activeFwSrc.stop(); } catch {}
      this._activeFwSrc = null;
    }
    if (this._activeFwNodes && this._activeFwNodes.size > 0) {
      this._activeFwNodes.forEach((n) => { try { n.stop(); } catch {} });
      this._activeFwNodes.clear();
    }
  }

  async playConfettiCelebration() {
    if (!this.enabled) return;
    this._ensureContext();
    this.stopVictoryAudio();
    this.preloadFireworkSfx();
  }
}

export const audio = new OlympusAudio();
