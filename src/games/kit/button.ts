import type * as Phaser from "phaser";
import { HEX } from "./colors";

const FACE = { shadowX: 5, shadowY: 7, line: 6, press: 5 };

export function roundButton(g: Phaser.GameObjects.Graphics, r: number, fill: number, pressed = false) {
  const press = pressed ? FACE.press : 0;
  g.clear();
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(FACE.shadowX, FACE.shadowY, r);
  g.fillStyle(fill, 1);
  g.fillCircle(0, press, r);
  g.lineStyle(FACE.line, HEX.ink, 1);
  g.strokeCircle(0, press, r);
  return press;
}
