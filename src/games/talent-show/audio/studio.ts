import { crowd, midiToFreq, note, type Cheer, type Stage } from "./voices";

export type Tune = readonly (readonly [midi: number, at: number, length: number])[];

const LOOKAHEAD = 0.3;
const TICK_MS = 100;
const FORMANTS = [
  [520, 2.5, 1],
  [1250, 3.5, 0.5],
  [2350, 5, 0.16],
] as const;
const TAIL: Cheer = { mood: "cheer", shouts: 2, claps: 70, seconds: 3.2, whistles: 0, level: 0.5 };

export class Studio {
  private readonly out: GainNode;
  private readonly throat: GainNode;
  private readonly clap: GainNode;
  private readonly fixed: AudioNode[] = [];
  private air: { src: AudioBufferSourceNode; nodes: AudioNode[] } | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private quiet: ReturnType<typeof setTimeout> | null = null;
  private next = 0;

  constructor(private readonly stage: Stage) {
    const { ctx } = stage;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    const muffle = ctx.createBiquadFilter();
    muffle.type = "lowpass";
    muffle.frequency.value = 1900;
    this.out.connect(muffle);
    muffle.connect(stage.out);
    this.throat = ctx.createGain();
    for (const [freq, q, level] of FORMANTS) {
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = freq;
      band.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = level;
      this.throat.connect(band);
      band.connect(gain);
      gain.connect(this.out);
      this.fixed.push(band, gain);
    }
    this.clap = ctx.createGain();
    this.clap.connect(stage.out);
    this.fixed.push(muffle, this.throat, this.clap, this.out);
  }

  murmur(level: number, fade: number, hold = 0) {
    const { ctx } = this.stage;
    const now = ctx.currentTime;
    const gain = this.out.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(level, now + fade);
    if (this.quiet) clearTimeout(this.quiet);
    this.quiet = null;
    if (level > 0) {
      this.chatter();
      if (hold > 0) this.quiet = setTimeout(() => this.murmur(0, 2.5), (fade + hold) * 1000);
    } else {
      this.quiet = setTimeout(() => this.silence(), (fade + 0.3) * 1000);
    }
  }

  applause(delay: number, cheer: Cheer = TAIL) {
    crowd(this.stage, this.clap, this.stage.ctx.currentTime + delay, cheer);
  }

  tune(notes: Tune, level = 0.12) {
    const start = this.stage.ctx.currentTime + 0.05;
    for (const [midi, at, length] of notes) note(this.stage, this.clap, midiToFreq(midi), start + at, length, "triangle", level, 4);
  }

  dispose() {
    if (this.quiet) clearTimeout(this.quiet);
    this.quiet = null;
    this.silence();
    this.fixed.forEach((n) => n.disconnect());
  }

  private chatter() {
    if (this.timer) return;
    const { ctx } = this.stage;
    this.next = ctx.currentTime + 0.05;
    const src = ctx.createBufferSource();
    src.buffer = this.stage.noise;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 650;
    band.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0.045;
    src.connect(band);
    band.connect(gain);
    gain.connect(this.out);
    src.start();
    this.air = { src, nodes: [band, gain] };
    this.timer = setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  private tick() {
    const { ctx } = this.stage;
    const horizon = ctx.currentTime + LOOKAHEAD;
    while (this.next < horizon) {
      this.syllable(Math.max(ctx.currentTime, this.next));
      this.next += 0.04 + Math.random() * 0.1;
    }
  }

  private syllable(start: number) {
    const { ctx } = this.stage;
    const length = 0.12 + Math.random() * 0.26;
    const base = 105 + Math.random() * 190;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(base, start);
    osc.frequency.linearRampToValueAtTime(base * (0.9 + Math.random() * 0.2), start + length);
    const gain = ctx.createGain();
    const peak = 0.035 + Math.random() * 0.045;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.04);
    gain.gain.setValueAtTime(peak, start + length * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(this.throat);
    osc.start(start);
    osc.stop(start + length + 0.02);
    osc.onended = () => gain.disconnect();
  }

  private silence() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.air) {
      try {
        this.air.src.stop();
      } catch {}
      this.air.src.disconnect();
      this.air.nodes.forEach((n) => n.disconnect());
    }
    this.air = null;
  }
}
