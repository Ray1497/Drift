// js/audio.js — 進階音效引擎（換檔轉速 + 渦輪洩壓 + 排氣回火 + 甩尾胎噪）
export class AudioManager {
  constructor(volume = 0.8, bgmEnabled = true) {
    this.volume = volume;
    this.bgmEnabled = bgmEnabled;
    this.ctx = null;
    this.engineOsc = null;
    this.engineOsc2 = null;
    this.engineGain = null;
    this.skidGain = null;
    this.skidNode = null;
    this.bgmTimer = null;
    this.gear = 1;
    this.lastGearShift = 0;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  playTone(f1, f2, dur = 0.15, type = 'sine', gainVal = 0.12) {
    this.ensureCtx();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(gainVal * this.volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // 排氣管回火（Pop & Bang）
  playBackfire() {
    this.ensureCtx();
    const t = this.ctx.currentTime;
    const bufSize = this.ctx.sampleRate * 0.09;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650 + Math.random() * 400, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28 * this.volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t);
  }

  // 渦輪洩壓閥（Turbo Flutter / BOV）
  playTurboFlutter() {
    this.ensureCtx();
    const t = this.ctx.currentTime;
    const bufSize = this.ctx.sampleRate * 0.22;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.22);
    filter.Q.value = 3.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14 * this.volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t);
  }

  startEngine() {
    this.ensureCtx();
    this.stopEngine();
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    this.engineOsc.type = 'sawtooth';
    this.engineOsc2.type = 'triangle';
    this.engineOsc.frequency.value = 60;
    this.engineOsc2.frequency.value = 120;
    this.engineGain.gain.value = 0.04 * this.volume;

    this.engineOsc.connect(filter);
    this.engineOsc2.connect(filter);
    filter.connect(this.engineGain).connect(this.ctx.destination);
    this.engineOsc.start();
    this.engineOsc2.start();

    // 甩尾胎噪通道
    const bufSize = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    this.skidNode = this.ctx.createBufferSource();
    this.skidNode.buffer = buf;
    this.skidNode.loop = true;
    const skidFilter = this.ctx.createBiquadFilter();
    skidFilter.type = 'bandpass';
    skidFilter.frequency.value = 1400;
    skidFilter.Q.value = 4;
    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.value = 0;
    this.skidNode.connect(skidFilter).connect(this.skidGain).connect(this.ctx.destination);
    this.skidNode.start();
  }

  updateEngine(speed, isNitro = false, lateralVel = 0) {
    if (!this.engineOsc || !this.ctx) return;
    const absSpd = Math.abs(speed);
    // 模擬 1~6 檔轉速區間
    const gearThresholds = [0, 12, 22, 32, 42, 52, 999];
    let newGear = 1;
    for (let i = 1; i <= 6; i++) {
      if (absSpd >= gearThresholds[i - 1]) newGear = i;
    }
    const gMin = gearThresholds[newGear - 1];
    const gMax = Math.min(68, gearThresholds[newGear]);
    const rpmRatio = Math.max(0, Math.min(1, (absSpd - gMin) / Math.max(8, gMax - gMin)));

    if (newGear > this.gear && performance.now() - this.lastGearShift > 350) {
      this.lastGearShift = performance.now();
    }
    this.gear = newGear;

    const baseFreq = 58 + rpmRatio * 95 + (isNitro ? 35 : 0);
    this.engineOsc.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.98, this.ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime((0.045 + rpmRatio * 0.045) * this.volume, this.ctx.currentTime, 0.06);

    // 胎噪音量跟隨側滑速度
    if (this.skidGain) {
      const skidVol = Math.abs(lateralVel) > 3.5 && absSpd > 10
        ? Math.min(0.08, (Math.abs(lateralVel) - 3.5) * 0.012) * this.volume
        : 0;
      this.skidGain.gain.setTargetAtTime(skidVol, this.ctx.currentTime, 0.04);
    }
  }

  stopEngine() {
    if (this.engineOsc) { try { this.engineOsc.stop(); } catch {} this.engineOsc = null; }
    if (this.engineOsc2) { try { this.engineOsc2.stop(); } catch {} this.engineOsc2 = null; }
    if (this.skidNode) { try { this.skidNode.stop(); } catch {} this.skidNode = null; }
  }

  startBgm(isPlayingFn) {
    this.stopBgm();
    if (!this.bgmEnabled) return;
    const notes = [110, 110, 130.8, 110, 146.8, 130.8, 98, 123.5];
    let idx = 0;
    this.bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !isPlayingFn()) return;
      this.playTone(notes[idx % notes.length], notes[idx % notes.length] * 0.99, 0.14, 'triangle', 0.035);
      idx++;
    }, 240);
  }

  stopBgm() {
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  }
}