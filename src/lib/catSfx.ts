/**
 * Cartoon sound effects for the cat, synthesised with the Web Audio API — no
 * audio files. Browsers only allow sound after a user gesture, which is fine:
 * every sound here is a reaction to a click.
 */

const STORAGE_KEY = "hm_sound";

class CatSfx {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  muted = false;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        this.muted = localStorage.getItem(STORAGE_KEY) === "off";
      } catch {}
    }
  }

  private listeners = new Set<() => void>();

  setMuted(m: boolean) {
    this.muted = m;
    try {
      localStorage.setItem(STORAGE_KEY, m ? "off" : "on");
    } catch {}
    this.listeners.forEach((l) => l());
  }

  /** For useSyncExternalStore: lets UI read `muted` without a hydration mismatch. */
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  getMuted = () => this.muted;

  private audio() {
    if (this.muted || typeof window === "undefined") return null;
    // Browsers block audio until the visitor has clicked/tapped somewhere.
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (activation && !activation.hasBeenActive) return null;
    this.ctx ??= new AudioContext();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private noise(ctx: AudioContext) {
    if (!this.noiseBuf) {
      const len = ctx.sampleRate;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    return src;
  }

  /** Gain node with a quick attack and exponential release. */
  private env(ctx: AudioContext, t: number, dur: number, peak = 0.2) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(ctx.destination);
    return g;
  }

  private tone(type: OscillatorType, freqs: [number, number][], start: number, dur: number, peak = 0.15) {
    const ctx = this.audio();
    if (!ctx) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    osc.type = type;
    freqs.forEach(([f, at], i) =>
      i === 0 ? osc.frequency.setValueAtTime(f, t + at) : osc.frequency.exponentialRampToValueAtTime(f, t + at),
    );
    osc.connect(this.env(ctx, t, dur, peak));
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private hissNoise(start: number, dur: number, freq: number, peak = 0.12, sweepTo?: number) {
    const ctx = this.audio();
    if (!ctx) return;
    const t = ctx.currentTime + start;
    const src = this.noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    src.connect(f).connect(this.env(ctx, t, dur, peak));
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  /** Cartoon meow; `mood` 0 = cute … 1 = grumpy (lower, longer). */
  meow(mood = 0) {
    const ctx = this.audio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const base = 700 - mood * 300;
    const dur = 0.35 + mood * 0.25;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(base * 0.8, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, t + dur * 0.35);
    osc.frequency.exponentialRampToValueAtTime(base * 0.7, t + dur);
    // vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 7;
    lfoGain.gain.value = 18 + mood * 25;
    lfo.connect(lfoGain).connect(osc.frequency);
    // "mouth" formant
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 3;
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(1800, t + dur * 0.4);
    f.frequency.exponentialRampToValueAtTime(800, t + dur);
    osc.connect(f).connect(this.env(ctx, t, dur, 0.35));
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.05);
    lfo.stop(t + dur + 0.05);
  }

  /** Furious hiss + growl, for the 5th poke. */
  hiss() {
    this.hissNoise(0, 0.9, 4500, 0.22, 2500);
    this.tone("sawtooth", [[95, 0], [70, 0.8]], 0.05, 0.85, 0.1);
  }

  /** Ball kick: thump + boing. */
  boing() {
    this.tone("sine", [[140, 0], [45, 0.12]], 0, 0.15, 0.35);
    this.tone("sine", [[220, 0], [700, 0.12], [160, 0.45]], 0.08, 0.5, 0.18);
  }

  /** Coffee: slurp then a satisfied "ahh". */
  slurp() {
    this.hissNoise(0, 0.55, 500, 0.16, 2200);
    this.tone("triangle", [[420, 0], [330, 0.5]], 0.6, 0.55, 0.12);
  }

  /** Weightlifting: two strained grunts. */
  grunt() {
    this.tone("sawtooth", [[120, 0], [95, 0.35]], 0, 0.38, 0.12);
    this.tone("sawtooth", [[135, 0], [100, 0.45]], 0.5, 0.5, 0.14);
  }

  /** Sofa: spring squeak + a long relaxed sigh. */
  flop() {
    this.tone("sine", [[900, 0], [1400, 0.06]], 0, 0.09, 0.08);
    this.tone("sine", [[1000, 0], [1500, 0.06]], 0.12, 0.09, 0.08);
    this.hissNoise(0.25, 0.9, 700, 0.1, 300);
  }

  /** Little paw patter. */
  steps(count = 4) {
    for (let i = 0; i < count; i++) this.hissNoise(i * 0.13, 0.05, 1800 + (i % 2) * 400, 0.09);
  }

  /** Sparkly arpeggio for a new outfit. */
  sparkle() {
    [880, 1320, 1760, 2640].forEach((f, i) => this.tone("triangle", [[f, 0]], i * 0.07, 0.25, 0.09));
  }

  /** Contented purr: low rumble with a fast tremolo. */
  purr(seconds = 1.2) {
    const ctx = this.audio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = this.noise(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 260;
    const trem = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = 24;
    lfoDepth.gain.value = 0.5;
    trem.gain.value = 0.5;
    lfo.connect(lfoDepth).connect(trem.gain);
    src.connect(lp).connect(trem).connect(this.env(ctx, t, seconds, 0.5));
    src.start(t);
    lfo.start(t);
    src.stop(t + seconds + 0.05);
    lfo.stop(t + seconds + 0.05);
  }

  /** Sleepy yawn. */
  yawn() {
    this.tone("triangle", [[500, 0], [700, 0.25], [260, 0.9]], 0, 0.95, 0.12);
  }

  /** Little snore, for napping on a button. */
  snore() {
    this.hissNoise(0, 0.7, 220, 0.12, 160);
  }

  /** Paw swipe at the cursor. */
  swat() {
    this.hissNoise(0, 0.18, 1200, 0.18, 4000);
    this.tone("square", [[300, 0], [120, 0.1]], 0.1, 0.12, 0.08);
  }

  /** Wardrobe opening: whoosh. */
  whoosh() {
    this.hissNoise(0, 0.4, 300, 0.12, 3000);
  }
}

export const catSfx = new CatSfx();
