import * as Phaser from "phaser";

const ARGS: Record<number, number> = { 0: 7, 1: 0, 2: 0, 3: 4, 4: 2, 5: 2, 6: 3, 7: 2, 8: 0, 9: 0, 10: 6, 11: 6, 14: 0, 15: 0, 21: 8, 22: 6 };
const MARGIN = 240;

type Item = { g: Phaser.GameObjects.Graphics; lo: number; hi: number; out: boolean };

function span(commands: number[]): [number, number] | null {
  let lo = Infinity;
  let hi = -Infinity;
  let pad = 0;
  const take = (...xs: number[]) => {
    for (const x of xs) {
      lo = Math.min(lo, x);
      hi = Math.max(hi, x);
    }
  };
  for (let i = 0; i < commands.length; ) {
    const cmd = commands[i];
    const n = ARGS[cmd];
    if (n === undefined) return null;
    if (cmd === 0) take(commands[i + 1] - commands[i + 3], commands[i + 1] + commands[i + 3]);
    else if (cmd === 3) take(commands[i + 1], commands[i + 1] + commands[i + 3]);
    else if (cmd === 4 || cmd === 5) take(commands[i + 1]);
    else if (cmd === 10 || cmd === 11) take(commands[i + 1], commands[i + 3], commands[i + 5]);
    else if (cmd === 6 || cmd === 22) pad = Math.max(pad, commands[i + 1]);
    i += n + 1;
  }
  return lo <= hi ? [lo - pad, hi + pad] : null;
}

export class GraphicsCull {
  private items: Item[] = [];

  constructor(private cam: Phaser.Cameras.Scene2D.Camera) {}

  collect(list: Phaser.GameObjects.GameObject[]) {
    for (const o of list) {
      if (!(o instanceof Phaser.GameObjects.Graphics)) continue;
      if (o.scrollFactorX !== 1 || o.scaleX !== 1 || o.rotation !== 0) continue;
      const s = span(o.commandBuffer);
      if (!s) continue;
      const item: Item = { g: o, lo: s[0], hi: s[1], out: false };
      const clear = o.clear;
      o.clear = () => {
        this.drop(item);
        o.clear = clear;
        return clear.call(o);
      };
      this.items.push(item);
    }
  }

  private drop(item: Item) {
    this.items = this.items.filter((it) => it !== item);
    if (item.out) item.g.cameraFilter &= ~this.cam.id;
  }

  update() {
    const view = this.cam.worldView;
    const id = this.cam.id;
    for (const it of this.items) {
      const x = it.g.x;
      const out = it.hi + x < view.x - MARGIN || it.lo + x > view.right + MARGIN;
      if (out === it.out) continue;
      it.out = out;
      if (out) it.g.cameraFilter |= id;
      else it.g.cameraFilter &= ~id;
    }
  }
}
