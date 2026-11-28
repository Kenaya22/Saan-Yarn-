/**
 * Saan ’Yarn? sound engine. Everything is synthesized with the Web Audio API:
 * no audio files. Sound effects and music have separate on/off switches.
 */

type Wave = OscillatorType;

interface ToneOpts {
  type?: Wave;
  gain?: number;
  attack?: number;
  release?: number;
  /** Frequency to glide to by the end of the note. */
  glideTo?: number;
  lowpass?: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private noiseBuf: AudioBuffer | null = null;

  sfxOn = true;
  musicOn = true;
  private musicVolume = 0.55;
  private ducked = false;

  /** Creates/resumes the audio context. Must be called from a user gesture first. */
  unlock(): boolean {
    if (typeof window === 'undefined') return false;
    const AC =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      // Gentle compressor keeps stacked sounds from clipping.
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master.connect(comp).connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicOn ? this.musicLevel() : 0;
      this.musicBus.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return true;
  }

  get ready() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  get context() {
    return this.ctx;
  }

  get musicOut() {
    return this.musicBus;
  }

  private musicLevel() {
    return (this.ducked ? 0.35 : 1) * this.musicVolume * 0.32;
  }

  setMusicOn(on: boolean) {
    this.musicOn = on;
    this.applyMusicGain();
  }

  setDucked(ducked: boolean) {
    this.ducked = ducked;
    this.applyMusicGain();
  }

  private applyMusicGain() {
    if (!this.ctx) return;
    const g = this.musicBus.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setTargetAtTime(this.musicOn ? this.musicLevel() : 0, this.ctx.currentTime, 0.15);
  }

  // ---------- low-level voices ----------

  /** One enveloped oscillator note. `bus` defaults to the effects bus. */
  tone(freq: number, at: number, dur: number, o: ToneOpts = {}, bus?: AudioNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const out = bus ?? this.sfxBus;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, at);
    if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, at + dur);
    const peak = o.gain ?? 0.3;
    const attack = o.attack ?? 0.005;
    const release = o.release ?? dur;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(peak, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + attack + release);
    let node: AudioNode = osc;
    if (o.lowpass) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lowpass;
      osc.connect(f);
      node = f;
    }
    node.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + attack + release + 0.05);
  }

  /** Marimba-like mallet: fundamental plus a fast-fading 4th harmonic. */
  mallet(freq: number, at: number, gain = 0.25, bus?: AudioNode, decay = 0.45) {
    this.tone(freq, at, decay, { gain, release: decay }, bus);
    this.tone(freq * 4, at, 0.06, { gain: gain * 0.35, release: 0.06 }, bus);
  }

  /** Filtered noise burst (shakers, whooshes, hi-hats). */
  noise(
    at: number,
    dur: number,
    opts: { gain?: number; from?: number; to?: number; type?: BiquadFilterType } = {},
    bus?: AudioNode,
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.noiseBuf) {
      this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = opts.type ?? 'bandpass';
    f.frequency.setValueAtTime(opts.from ?? 3000, at);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, at + dur);
    f.Q.value = 1.2;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(opts.gain ?? 0.2, at + Math.min(0.02, dur / 3));
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src
      .connect(f)
      .connect(env)
      .connect(bus ?? this.sfxBus);
    src.start(at, Math.random() * 0.5);
    src.stop(at + dur + 0.05);
  }

  /** Runs `fn(now)` only when effects are on and audio is unlocked. */
  sfx(fn: (now: number) => void) {
    if (!this.sfxOn || !this.ctx) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    fn(this.ctx.currentTime + 0.01);
  }
}

export const engine = new SoundEngine();

/** Note name helper: midi number → frequency. */
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
