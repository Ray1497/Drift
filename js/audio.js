const BGM_NOTES = [110, 110, 130.8, 110, 146.8, 110, 164.8, 146.8];

export class AudioManager {
  constructor(initialVolume = 0.8, bgmEnabled = true) {
    this.volume = initialVolume;
    this.bgmEnabled = bgmEnabled;
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  getCtx() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  startEngine() {
    if (this.engineOsc) return;
    try {
      const ctx = this.getCtx();
      this.engineOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      this.engineGain = ctx.createGain();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 55;
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(ctx.destination);
      this.engineOsc.start();
    } catch {}
  }

  updateEngine(speed, isNitro) {
    if (!this.engineOsc || !this.engineGain || !this.ctx) return;
    const ratio = Math.min(1.4, Math.abs(speed) / 44);
    this.engineOsc.frequency.setTargetAtTime(52 + ratio * 155 + (isNitro ? 42 : 0), this.ctx.currentTime, 0.06);
    this.engineGain.gain.setTargetAtTime(this.volume * (0.025 + ratio * 0.045 + (isNitro ? 0.025 : 0)), this.ctx.currentTime, 0.08);
  }

  stopEngine() {
    if (this.engineOsc) {
      try { this.engineOsc.stop(); } catch {}
      this.engineOsc.disconnect();
      this.engineOsc = null;
      this.engineGain = null;
    }
  }

  playTone(f1, f2, dur, type = 'triangle', vol = 0.12) {
    if (this.volume <= 0) return;
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(f2, ctx.currentTime + dur);
    gain.gain.setValueAtTime(Math.max(0.001, vol * this.volume), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  startBgm(isPlayingRef) {
    if (this.bgmTimer || !this.bgmEnabled) return;
    this.bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !isPlayingRef() || this.volume <= 0) return;
      const ctx = this.getCtx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(BGM_NOTES[this.bgmStep % BGM_NOTES.length], ctx.currentTime);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      g.gain.setValueAtTime(0.032 * this.volume, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.19);
      osc.connect(f);
      f.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
      this.bgmStep++;
    }, 220);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}