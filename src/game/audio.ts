/**
 * Pure Web Audio API synthesized arcade sound FX (zero external files).
 */
export class ArcadeAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted() {
    return this.muted;
  }

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const len = this.ctx.sampleRate * 0.4;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public playWhoosh(heavy = false) {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 520 : 950, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 180 : 340, now + (heavy ? 0.16 : 0.09));
    filter.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.16 : 0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.18 : 0.1));
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.2);
  }

  public playWeaponSwing(
    weapon: 'katana' | 'nunchucks' | 'hammer' | 'red_katana' | 'scythe' | 'fire_sword' | 'dual_swords',
    heavy = false
  ) {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    if (weapon === 'dual_swords') {
      // Twin crisp criss-cross metallic blade slashes
      [0, 0.055].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer!;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(idx === 0 ? 2600 : 3200, now + offset);
        filter.frequency.exponentialRampToValueAtTime(heavy ? 620 : 880, now + offset + 0.11);
        filter.Q.value = 3.0;
        const g = ctx.createGain();
        g.gain.setValueAtTime(heavy ? 0.18 : 0.13, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
        src.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        src.start(now + offset);
        src.stop(now + offset + 0.13);
      });
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(heavy ? 1120 : 1480, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.15);
      og.gain.setValueAtTime(0.06, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (weapon === 'fire_sword') {
      // Roaring inferno flame whoosh + ember crackle
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(heavy ? 950 : 1280, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + (heavy ? 0.28 : 0.18));
      filter.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(heavy ? 0.28 : 0.19, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.3 : 0.2));
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.32);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(heavy ? 210 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(64, now + 0.22);
      og.gain.setValueAtTime(heavy ? 0.14 : 0.09, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }

    if (weapon === 'scythe') {
      // Ghostly sweeping shadow reap + eerie metallic hum
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1450, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + (heavy ? 0.24 : 0.16));
      filter.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(heavy ? 0.22 : 0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.25 : 0.17));
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.27);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(heavy ? 420 : 540, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.22);
      og.gain.setValueAtTime(0.11, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.connect(og);
      og.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (weapon === 'katana' || weapon === 'red_katana') {
      // Sharp metallic blade slice
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(weapon === 'red_katana' ? 2400 : 1850, now);
      filter.frequency.exponentialRampToValueAtTime(heavy ? 480 : 680, now + (heavy ? 0.18 : 0.12));
      filter.Q.value = 2.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(heavy ? 0.22 : 0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.2 : 0.13));
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.22);

      // Electric steel shimmer for Barq's red Japanese katana
      if (weapon === 'red_katana') {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(heavy ? 880 : 1240, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + (heavy ? 0.18 : 0.11));
        og.gain.setValueAtTime(heavy ? 0.11 : 0.08, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      }
      return;
    }

    if (weapon === 'nunchucks') {
      // Double quick whip-clack
      [0, 0.065].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 780 : 1020, now + offset);
        osc.frequency.exponentialRampToValueAtTime(260, now + offset + 0.055);
        g.gain.setValueAtTime(heavy ? 0.14 : 0.1, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.075);
      });
      return;
    }

    // Heavy Hammer: deep rushing swing
    this.playWhoosh(true);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
    g.gain.setValueAtTime(heavy ? 0.22 : 0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playUnlockFanfare() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.16, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.38);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.4);
    });
  }

  public playHit(heavy = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy sub-thud
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(heavy ? 155 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 38 : 65, now + (heavy ? 0.16 : 0.09));
    g.gain.setValueAtTime(heavy ? 0.28 : 0.19, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.18 : 0.11));
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Comic smack transient noise
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = heavy ? 600 : 1200;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.22 : 0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.08);
    }
  }

  public playBlock() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSpecial() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 330, 440, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.34);
      g.gain.setValueAtTime(0.09, now + idx * 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.03);
      osc.stop(now + 0.38);
    });
  }

  public playDash() {
    this.playWhoosh(false);
  }

  public playCrateBreak() {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1100, now);
    f.frequency.exponentialRampToValueAtTime(180, now + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.22);
  }

  public playPickup() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523, 659, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.11, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.16);
    });
  }

  public playBell() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [740, 1110].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(i === 0 ? 0.18 : 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  public playKo() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.62);
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.66);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  public playGoCue() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      g.gain.setValueAtTime(0.09, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.18);
    });
  }

  public playScrollWhoosh() {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + 0.22);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.48);
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.52);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.35);
    og.gain.setValueAtTime(0.07, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  public dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
