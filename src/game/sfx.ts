/**
 * Tiny 8-bit sound synth on the Web Audio API — square/triangle blips,
 * no audio files. Muted by default; the overlay toggles it.
 */
type Note = { f: number; t: number; d: number; type?: OscillatorType; slideTo?: number; vol?: number };

class Sfx {
  private ctx: AudioContext | null = null;
  muted = true;

  private context() {
    if (typeof AudioContext === "undefined") return null;
    this.ctx ??= new AudioContext();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private play(notes: Note[]) {
    if (this.muted) return;
    const ctx = this.context();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type ?? "square";
      osc.frequency.setValueAtTime(n.f, now + n.t);
      if (n.slideTo) osc.frequency.exponentialRampToValueAtTime(n.slideTo, now + n.t + n.d);
      const vol = (n.vol ?? 1) * 0.06;
      gain.gain.setValueAtTime(vol, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    }
  }

  dispose() {
    this.muted = true;
    if (this.ctx) void this.ctx.close();
    this.ctx = null;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.context(); // unlock audio on the user's click
  }

  swing = () => this.play([{ f: 370, t: 0, d: 0.1, slideTo: 85, type: "triangle", vol: 0.65 }]);
  jump = () => this.play([{ f: 300, t: 0, d: 0.12, slideTo: 620 }]);
  land = () => this.play([{ f: 140, t: 0, d: 0.05, type: "triangle", vol: 0.8 }]);
  coin = () =>
    this.play([
      { f: 988, t: 0, d: 0.07 },
      { f: 1319, t: 0.06, d: 0.18 },
    ]);
  bump = () => this.play([{ f: 180, t: 0, d: 0.09, slideTo: 90, type: "triangle", vol: 1.4 }]);
  reveal = () =>
    this.play([
      { f: 523, t: 0, d: 0.08 },
      { f: 659, t: 0.07, d: 0.08 },
      { f: 784, t: 0.14, d: 0.08 },
      { f: 1047, t: 0.21, d: 0.16 },
    ]);
  zone = () =>
    this.play([
      { f: 392, t: 0, d: 0.1, type: "triangle" },
      { f: 523, t: 0.1, d: 0.2, type: "triangle" },
    ]);
  fall = () => this.play([{ f: 600, t: 0, d: 0.45, slideTo: 80 }]);
  blip = () => this.play([{ f: 880, t: 0, d: 0.03, vol: 0.5 }]);
  win = () =>
    this.play(
      [523, 659, 784, 1047, 784, 1047, 1319].map((f, i) => ({ f, t: i * 0.11, d: i === 6 ? 0.5 : 0.12 })),
    );
}

export const sfx = new Sfx();
