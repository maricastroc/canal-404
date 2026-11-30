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

  dispose() {
    this.out.disconnect();
  }
}
