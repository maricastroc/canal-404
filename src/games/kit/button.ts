import * as Phaser from "phaser";
import { HEX } from "./colors";
import { pressed } from "./press";

const FACE = { shadowX: 5, shadowY: 7, line: 6, press: 5 };

export function roundButton(g: Phaser.GameObjects.Graphics, r: number, fill: number, down = false) {
  const press = down ? FACE.press : 0;
  g.clear();
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(FACE.shadowX, FACE.shadowY, r);
  g.fillStyle(fill, 1);
  g.fillCircle(0, press, r);
  g.lineStyle(FACE.line, HEX.ink, 1);
  g.strokeCircle(0, press, r);
  return press;
}

export function rectButton(g: Phaser.GameObjects.Graphics, w: number, h: number, fill: number, down = false, radius = 18) {
  const press = down ? FACE.press : 0;
  g.clear();
  g.fillStyle(HEX.ink, 1);
  g.fillRoundedRect(-w / 2 + FACE.shadowX, -h / 2 + FACE.shadowY, w, h, radius);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(-w / 2, -h / 2 + press, w, h, radius);
  g.lineStyle(FACE.line, HEX.ink, 1);
  g.strokeRoundedRect(-w / 2, -h / 2 + press, w, h, radius);
  return press;
}

export function bindPress(target: Phaser.GameObjects.GameObject, redraw: (down: boolean) => void, action: () => void) {
  let down = false;
  const release = (fire: boolean) => {
    if (!down) return;
    down = false;
    redraw(false);
    if (fire) pressed(action);
  };
  target.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {
    down = true;
    redraw(true);
  });
  target.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => release(true));
  target.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => release(false));
}
