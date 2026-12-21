/* ============================================================
   Synthesized sound — no files, starts only on a user gesture
   ============================================================ */

RD.Audio = class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.lastTick = 0;
    this.lastScratch = 0;
  }

  get ready() {
    return Boolean(this.ctx && this.master && !this.muted);
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);

      const length = Math.floor(this.ctx.sampleRate * 1.2);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    } catch (error) {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.5, now, 0.03);
    }
  }

  tone({ freq, endFreq = null, dur = 0.2, type = 'sine', gain = 0.08, delay = 0 }) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    }
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  noise({ dur = 0.1, type = 'lowpass', freq = 1000, endFreq = null, q = 1, gain = 0.05, delay = 0 }) {
    if (!this.ready || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = this.noiseBuffer;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    }
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.min(0.015, dur * 0.3));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  lever() {
    this.noise({ dur: 0.22, type: 'lowpass', freq: 850, endFreq: 180, gain: 0.14 });
    this.tone({ freq: 130, endFreq: 52, dur: 0.32, type: 'sine', gain: 0.17 });
    this.noise({ dur: 0.05, type: 'highpass', freq: 2600, gain: 0.05, delay: 0.02 });
  }

  startMotor() {
    if (!this.ready || !this.noiseBuffer) return () => {};
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    filter.Q.value = 0.7;
    env.gain.value = 0.0001;
    src.connect(filter).connect(env).connect(this.master);
    src.start();
    env.gain.setTargetAtTime(0.022, ctx.currentTime, 0.18);
    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      const now = ctx.currentTime;
      env.gain.cancelScheduledValues(now);
      env.gain.setTargetAtTime(0.0001, now, 0.12);
      try { src.stop(now + 0.7); } catch (error) { /* already stopped */ }
    };
  }

  tick(strength = 1) {
    if (!this.ready) return;
    const now = performance.now();
    if (now - this.lastTick < 42) return;
    this.lastTick = now;
    this.noise({ dur: 0.022, type: 'highpass', freq: 2400, gain: 0.026 * strength });
  }

  reelStop(index = 0) {
    this.tone({ freq: 105 - index * 6, endFreq: 46, dur: 0.25, type: 'sine', gain: 0.2 });
    this.noise({ dur: 0.16, type: 'lowpass', freq: 420, endFreq: 120, gain: 0.1 });
    this.tone({ freq: 320, endFreq: 190, dur: 0.07, type: 'triangle', gain: 0.03, delay: 0.01 });
  }

  whoosh(dur = 0.7, gain = 0.09) {
    this.noise({ dur, type: 'bandpass', freq: 340, endFreq: 2300, q: 1.1, gain });
    this.noise({ dur: dur * 0.8, type: 'bandpass', freq: 1800, endFreq: 420, q: 1.4, gain: gain * 0.5, delay: dur * 0.18 });
  }

  flip() {
    this.whoosh(0.36, 0.055);
    this.noise({ dur: 0.1, type: 'highpass', freq: 1800, gain: 0.025, delay: 0.3 });
  }

  chime() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.tone({ freq, dur: 0.55, type: 'triangle', gain: 0.045, delay: i * 0.075 });
      this.tone({ freq: freq * 2, dur: 0.32, type: 'sine', gain: 0.012, delay: i * 0.075 });
    });
  }

  reveal() {
    this.tone({ freq: 880, endFreq: 1320, dur: 0.18, type: 'sine', gain: 0.035 });
    this.noise({ dur: 0.2, type: 'highpass', freq: 3200, gain: 0.02, delay: 0.03 });
  }

  scratch() {
    if (!this.ready) return;
    const now = performance.now();
    if (now - this.lastScratch < 95) return;
    this.lastScratch = now;
    this.noise({ dur: 0.045, type: 'bandpass', freq: 1900, q: 0.8, gain: 0.018 });
  }
};
