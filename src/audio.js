// Procedural Web Audio API sound effects — zero external audio files needed

class CricketAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambienceNode = null;
    this.ambienceGain = null;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.startAmbience();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(on ? 0.032 : 0, this.ctx.currentTime, 0.15);
    }
  }

  startAmbience() {
    if (!this.ctx || this.ambienceNode) return;
    const len = this.ctx.sampleRate * 3;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.025 * w) / 1.025;
      data[i] = last * 2.4;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.65;

    const gain = this.ctx.createGain();
    gain.gain.value = this.enabled ? 0.032 : 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    this.ambienceNode = src;
    this.ambienceGain = gain;
  }

  _noiseBurst(duration, freq, q, volume, type = 'bandpass') {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    src.start(t);
  }

  batHit(quality = 0.85) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Crisp wooden knock
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = quality > 0.78 ? 310 : quality > 0.45 ? 460 : 680;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(125, t + 0.085);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32 + quality * 0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);

    // High wood crack transient
    this._noiseBurst(0.065, quality > 0.78 ? 1600 : 2800, 1.8, 0.28 + quality * 0.16);
  }

  pitchBounce() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.07);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  stumps() {
    if (!this.enabled || !this.ctx) return;
    [0, 0.045, 0.09].forEach((delay, idx) => {
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(620 - idx * 95, t);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.14);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
    this._noiseBurst(0.18, 2100, 1.4, 0.25);
  }

  crowdCheer(intensity = 0.7) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const dur = 1.1 + intensity * 1.4;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, t);
    filter.frequency.linearRampToValueAtTime(1250, t + dur * 0.28);
    filter.frequency.linearRampToValueAtTime(580, t + dur);
    filter.Q.value = 0.55;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16 * intensity, t + 0.22);
    g.gain.setValueAtTime(0.14 * intensity, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(t);
  }

  stinger(kind) {
    if (!this.enabled || !this.ctx) return;
    const notes =
      kind === 'six' ? [523, 659, 784, 1046] :
      kind === 'four' ? [440, 554, 659] :
      kind === 'wicket' ? [340, 280, 210] :
      kind === 'win' ? [523, 659, 784, 988, 1046] : [440];
    notes.forEach((freq, i) => {
      const t = this.ctx.currentTime + i * 0.085;
      const osc = this.ctx.createOscillator();
      osc.type = kind === 'wicket' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  click() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.04);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  dive() {
    this._noiseBurst(0.22, 420, 0.8, 0.22, 'lowpass');
  }

  drsBeep() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  // Try playing a REAL human-recorded MP3 clip from ./audio/comm/<kind>.mp3 first.
  // Never plays robotic OS/AI voice unless user explicitly enables TTS.
  playRealClip(kind) {
    if (!this.enabled) return;
    const clip = new Audio(`./audio/comm/${kind}.mp3`);
    clip.volume = 0.92;
    clip.play().catch(() => {}); // Silently skips if user hasn't added real MP3 clips yet
  }

  speak(text, voiceOn = false) {
    if (!this.enabled || !voiceOn || !text) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.08; u.pitch = 1.0; u.volume = 0.88;
      const voices = window.speechSynthesis.getVoices();
      const eng = voices.find((v) => /en-(IN|GB|AU)/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
      if (eng) u.voice = eng;
      window.speechSynthesis.speak(u);
    } catch {}
  }
}

export const audio = new CricketAudio();
