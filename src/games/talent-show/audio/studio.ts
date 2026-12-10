import { crowd, midiToFreq, note, type Cheer, type Stage } from "./voices";

export type Tune = readonly (readonly [midi: number, at: number, length: number])[];

const TAIL: Cheer = { mood: "cheer", shouts: 2, claps: 70, seconds: 3.2, whistles: 0, level: 0.5 };

export class Studio {
  private readonly out: GainNode;

  constructor(private readonly stage: Stage) {
    this.out = stage.ctx.createGain();
    this.out.connect(stage.out);
  }

  applause(delay: number, cheer: Cheer = TAIL) {
    crowd(this.stage, this.out, this.stage.ctx.currentTime + delay, cheer);
  }

  tune(notes: Tune, level = 0.12) {
    const start = this.stage.ctx.currentTime + 0.05;
    for (const [midi, at, length] of notes) note(this.stage, this.out, midiToFreq(midi), start + at, length, "triangle", level, 4);
  }

  buzz(delay = 0) {
    const { ctx } = this.stage;
    const t = ctx.currentTime + delay;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1100;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.015);
    gain.gain.setValueAtTime(0.07, t + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    filter.connect(gain);
    gain.connect(this.out);
    for (const [wave, freq] of [["sawtooth", 98], ["square", 147]] as const) {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 0.32);
      osc.onended = () => osc.disconnect();
    }
    window.setTimeout(() => gain.disconnect(), (delay + 0.6) * 1000);
  }

  dispose() {
    this.out.disconnect();
  }
}
