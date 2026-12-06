import * as Phaser from "phaser";
import type { GadgetDef, PhaseDef, StaticDef } from "../phases";
import type { StreetCopy } from "../copy";
import { type Fonts } from "./ui";
import { CSS, HEX } from "@/games/kit/colors";
import type { Daylight } from "./daylight";

const LOOKS: Record<Exclude<StaticDef["look"], "none">, { fill: number; light: number; dark: number }> = {
  beam: { fill: HEX.wood, light: 0xd68d5a, dark: HEX.woodDeep },
  post: { fill: HEX.woodDeep, light: 0x9c5d36, dark: 0x5a3018 },
  metal: { fill: HEX.steel, light: 0xc3ccd8, dark: HEX.steelDeep },
  hedge: { fill: HEX.limeDeep, light: HEX.lime, dark: 0x3f7a22 },
  brick: { fill: 0xc4614a, light: 0xe08a6c, dark: 0x8f3f2e },
  roof: { fill: HEX.steel, light: 0xc3ccd8, dark: HEX.steelDeep },
  shelf: { fill: 0xd68d5a, light: 0xf0b47e, dark: HEX.wood },
  stump: { fill: 0x8a5a3c, light: 0xb07a52, dark: 0x6b3f26 },
  ramp: { fill: 0xd68d5a, light: 0xf0b47e, dark: HEX.wood },
  spout: { fill: HEX.steel, light: 0xc3ccd8, dark: HEX.steelDeep },
};

function drawSpout(g: Phaser.GameObjects.Graphics, w: number, h: number) {
  const x = -w / 2;
  const y = -h / 2;
  const look = LOOKS.spout;
  g.fillStyle(look.fill, 1);
  g.fillRect(x + 4, y + 6, w - 8, h - 16);
  g.lineStyle(3, look.dark, 0.9);
  g.lineBetween(x + 5, y + h * 0.48, x + w - 5, y + h * 0.48);
  g.lineStyle(3, look.light, 0.9);
  g.lineBetween(x + 8, y + 12, x + 8, y + h - 16);
  g.lineStyle(4.5, HEX.ink, 1);
  g.strokeRect(x + 4, y + 6, w - 8, h - 16);
  g.fillStyle(look.fill, 1);
  g.fillRoundedRect(x, y, w, 9, 2);
  g.strokeRoundedRect(x, y, w, 9, 2);
  g.fillRoundedRect(x, y + h - 13, w, 13, 4);
  g.strokeRoundedRect(x, y + h - 13, w, 13, 4);
  g.fillStyle(look.dark, 1);
  g.fillEllipse(0, y + h - 4, w - 10, 5);
}

export function drawStatics(scene: Phaser.Scene, phase: PhaseDef) {
  for (const s of phase.statics) {
    if (s.look === "none") continue;
    const look = LOOKS[s.look];
    const g = scene.add.graphics().setDepth(4.2).setPosition(s.x, s.y).setRotation(((s.angle ?? 0) * Math.PI) / 180);
    const w = s.w;
    const h = s.h;
    if (s.look === "spout") {
      drawSpout(g, w, h);
      continue;
    }
    const x = -w / 2;
    const y = -h / 2;
    const r = s.look === "hedge" ? Math.min(18, w / 2, h / 2) : Math.min(5, w / 4, h / 4);
    g.fillStyle(look.fill, 1);
    g.fillRoundedRect(x, y, w, h, r);
    if (s.look === "brick") {
      g.lineStyle(3, look.dark, 0.9);
      const rows = Math.max(1, Math.floor(h / 26));
      for (let i = 1; i < rows; i += 1) g.lineBetween(x + 4, y + (i * h) / rows, x + w - 4, y + (i * h) / rows);
      for (let i = 0; i < rows; i += 1) {
        const off = i % 2 === 0 ? 0 : 24;
        for (let cx = x + 24 + off; cx < x + w - 8; cx += 48) g.lineBetween(cx, y + (i * h) / rows + 3, cx, y + ((i + 1) * h) / rows - 3);
      }
      g.lineStyle(4, look.light, 0.8);
      g.lineBetween(x + 8, y + 8, x + Math.min(w - 8, 70), y + 8);
    } else if (s.look === "roof") {
      g.lineStyle(3, look.dark, 0.8);
      for (let cx = x + 14; cx < x + w - 6; cx += 18) g.lineBetween(cx, y + 4, cx, y + h - 4);
      g.lineStyle(4, look.light, 0.9);
      g.lineBetween(x + 6, y + 6, x + w - 6, y + 6);
    } else if (s.look === "hedge") {
      g.fillStyle(look.light, 1);
      for (let cx = x + 14; cx < x + w - 6; cx += 22) g.fillCircle(cx, y + 14, 10);
      g.fillStyle(look.dark, 0.6);
      g.fillRect(x + 4, y + h * 0.6, w - 8, h * 0.35);
    } else if (s.look === "stump") {
      g.fillStyle(look.light, 1);
      g.fillEllipse(0, y + 6, w - 8, 14);
      g.lineStyle(3, look.dark, 1);
      g.strokeEllipse(0, y + 6, w - 22, 7);
      g.lineBetween(x + 12, y + 20, x + 14, y + h - 8);
    } else if (s.look === "metal") {
      g.lineStyle(4, HEX.white, 0.6);
      g.lineBetween(x + Math.min(6, w / 3), y + 8, x + Math.min(6, w / 3), y + h - 8);
    } else {
      g.lineStyle(3, look.dark, 0.9);
      if (w >= h) {
        g.lineBetween(x + 10, y + h * 0.55, x + w * 0.45, y + h * 0.45);
        g.lineBetween(x + w * 0.55, y + h * 0.6, x + w - 10, y + h * 0.5);
      } else {
        g.lineBetween(x + w * 0.5, y + 10, x + w * 0.42, y + h - 10);
      }
      g.lineStyle(4, look.light, 0.9);
      if (w >= h) g.lineBetween(x + 6, y + 5, x + Math.min(w - 6, 80), y + 5);
      else g.lineBetween(x + 5, y + 6, x + 5, y + Math.min(h - 6, 80));
    }
    g.lineStyle(5, HEX.ink, 1);
    g.strokeRoundedRect(x, y, w, h, r);
  }
}

export function plankTexture(scene: Phaser.Scene, key: string, w: number, h: number, kind: "plank" | "door") {
  if (scene.textures.exists(key)) return key;
  const pad = 4;
  const g = scene.make.graphics({}, false);
  const ox = pad;
  const oy = pad;
  g.fillStyle(kind === "door" ? HEX.wood : 0xd68d5a, 1);
  g.fillRoundedRect(ox, oy, w, h, 4);
  g.lineStyle(3, kind === "door" ? HEX.woodDeep : HEX.wood, 1);
  if (kind === "door") {
    if (h >= w) {
      for (let i = 1; i < 3; i += 1) g.lineBetween(ox + (i * w) / 3, oy + 6, ox + (i * w) / 3, oy + h - 6);
      for (const sy of [oy + 18, oy + h * 0.62]) {
        g.fillStyle(HEX.steelDeep, 1);
        g.fillRect(ox, sy, w, 12);
        g.fillStyle(HEX.ink, 1);
        g.fillCircle(ox + w / 2, sy + 6, 2.4);
      }
      g.fillStyle(HEX.sun, 1);
      g.fillCircle(ox + w / 2, oy + h - 24, 5.5);
      g.lineStyle(2.4, HEX.ink, 1);
      g.strokeCircle(ox + w / 2, oy + h - 24, 5.5);
    } else {
      for (let i = 1; i < 3; i += 1) g.lineBetween(ox + 6, oy + (i * h) / 3, ox + w - 6, oy + (i * h) / 3);
      g.fillStyle(HEX.sun, 1);
      g.fillCircle(ox + w / 2, oy + h / 2, Math.min(w, h) * 0.18);
    }
  } else if (w >= h) {
    g.lineBetween(ox + 10, oy + h * 0.45, ox + w * 0.45, oy + h * 0.35);
    g.lineBetween(ox + w * 0.55, oy + h * 0.6, ox + w - 10, oy + h * 0.5);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(ox + 8, oy + h / 2, 2.4);
    g.fillCircle(ox + w - 8, oy + h / 2, 2.4);
  } else {
    g.lineBetween(ox + w * 0.5, oy + 10, ox + w * 0.42, oy + h - 10);
  }
  g.lineStyle(4.5, HEX.ink, 1);
  g.strokeRoundedRect(ox, oy, w, h, 4);
  g.generateTexture(key, w + pad * 2, h + pad * 2);
  g.destroy();
  return key;
}

type Decor = (scene: Phaser.Scene, copy: StreetCopy, fonts: Fonts, light: Daylight) => void;

const FENCE_LINE = 3.6;

function plaque(scene: Phaser.Scene, x: number, y: number, text: string, fonts: Fonts, angle: number, depth: number, wrap = 130) {
  const t = scene.add.text(0, -4, text, { fontFamily: fonts.display, fontSize: "20px", color: CSS.tomatoDeep, align: "center", padding: { x: 2, y: 2 }, wordWrap: { width: wrap } }).setOrigin(0.5);
  const w = Math.max(110, t.width + 24);
  const h = t.height + 18;
  const g = scene.add.graphics();
  g.fillStyle(HEX.paper, 1);
  g.fillRoundedRect(-w / 2, -h / 2 - 4, w, h, 6);
  g.lineStyle(4, HEX.ink, 1);
  g.strokeRoundedRect(-w / 2, -h / 2 - 4, w, h, 6);
  g.fillStyle(HEX.steelDeep, 1);
  g.fillCircle(-w / 2 + 9, -h / 2 + 5, 3);
  g.fillCircle(w / 2 - 9, -h / 2 + 5, 3);
  scene.add.container(x, y, [g, t]).setDepth(depth).setAngle(angle);
}

const DECOR: Decor[] = [
  () => {},
  (scene) => {
    scene.add.image(1872, 330, "shoe").setAngle(22).setDepth(3.2);
  },
  (scene) => {
    scene.add.image(600, 936, "tire-flat").setAngle(-6).setDepth(3.3).setScale(0.9);
  },
  (scene) => {
    const g = scene.add.graphics().setDepth(3.1);
    const picket = (px: number, angle: number) => {
      g.save();
      g.translateCanvas(px, 950);
      g.rotateCanvas((angle * Math.PI) / 180);
      g.fillStyle(0xe9a36b, 1);
      g.fillPoints([new Phaser.Math.Vector2(-22, 0), new Phaser.Math.Vector2(-22, -230), new Phaser.Math.Vector2(0, -246), new Phaser.Math.Vector2(22, -230), new Phaser.Math.Vector2(22, 0)], true);
      g.lineStyle(FENCE_LINE, HEX.woodDark, 1);
      g.strokePoints([new Phaser.Math.Vector2(-22, 0), new Phaser.Math.Vector2(-22, -230), new Phaser.Math.Vector2(0, -246), new Phaser.Math.Vector2(22, -230), new Phaser.Math.Vector2(22, 0)], true);
      g.restore();
    };
    picket(952, -11);
    picket(1004, 8);
  },
  (scene, _copy, _fonts, light) => {
    const g = scene.add.graphics().setDepth(3.05);
    for (const [x, y, w] of [
      [640, 978, 90],
      [330, 1010, 70],
      [1760, 994, 80],
    ]) {
      g.fillStyle(light.puddle.fill, 0.75);
      g.fillEllipse(x, y, w, w * 0.22);
      g.lineStyle(3, HEX.ink, 0.8);
      g.strokeEllipse(x, y, w, w * 0.22);
      g.lineStyle(3, light.puddle.shine, 0.8);
      g.lineBetween(x - w * 0.25, y - 2, x - w * 0.05, y - 4);
    }
    scene.add.image(560, 928, "bucket").setAngle(172).setDepth(3.3).setScale(0.85);
  },
  (scene, copy, fonts) => {
    plaque(scene, 1856, 764, copy.arlindo.sign, fonts, -5, 3.4, 96);
  },
  (scene) => {
    const g = scene.add.graphics().setDepth(3.2);
    g.fillStyle(HEX.inkSoft, 1);
    g.fillRoundedRect(1096, 366, 46, 28, 6);
    g.fillStyle(HEX.steel, 1);
    g.fillRect(1112, 394, 8, 20);
    g.fillStyle(HEX.tomato, 1);
    g.fillCircle(1100, 380, 6);
    g.lineStyle(4, HEX.ink, 1);
    g.strokeRoundedRect(1096, 366, 46, 28, 6);
    g.strokeRect(1112, 394, 8, 20);
    g.strokeCircle(1100, 380, 6);
  },
  (scene) => {
    scene.add.image(1235, 238, "duck").setAngle(-20).setDepth(3.2).setScale(0.9);
  },
  (scene, copy, fonts) => {
    plaque(scene, 1600, 846, copy.arlindo.sign2, fonts, 3, 4.25);
  },
];

export function decorate(scene: Phaser.Scene, index: number, copy: StreetCopy, fonts: Fonts, light: Daylight) {
  for (let i = 0; i <= index && i < DECOR.length; i += 1) DECOR[i](scene, copy, fonts, light);
}

const POLE = { fill: HEX.woodDeep, light: 0x9c5d36, line: HEX.woodDark };

function pole(g: Phaser.GameObjects.Graphics, x: number, top: number, bottom: number, w: number) {
  g.fillStyle(POLE.fill, 1);
  g.fillRect(x - w / 2, top, w, bottom - top);
  g.lineStyle(3, POLE.light, 1);
  g.lineBetween(x - w / 2 + 4, top + 5, x - w / 2 + 4, bottom - 5);
  g.lineStyle(FENCE_LINE, POLE.line, 1);
  g.strokeRect(x - w / 2, top, w, bottom - top);
}

function wallBracket(g: Phaser.GameObjects.Graphics, x: number, y: number, size: number, dir: 1 | -1) {
  const pts = [new Phaser.Math.Vector2(x, y), new Phaser.Math.Vector2(x, y + size), new Phaser.Math.Vector2(x + dir * size, y)];
  for (const [width, color] of [
    [9, HEX.steelDeep],
    [4, HEX.steel],
  ] as const) {
    g.lineStyle(width, color, 1);
    g.lineBetween(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
    g.lineBetween(pts[1].x, pts[1].y, pts[2].x, pts[2].y);
  }
  g.fillStyle(HEX.steelDeep, 1);
  g.fillCircle(x, y + size, 4);
}

function sideBracket(g: Phaser.GameObjects.Graphics, wallX: number, y: number, size: number) {
  g.lineStyle(10, HEX.woodDark, 1);
  g.lineBetween(wallX, y + size, wallX - size, y);
  g.lineStyle(5, HEX.wood, 1);
  g.lineBetween(wallX - 2, y + size - 3, wallX - size + 3, y + 1);
}

const GARAGE = { left: 1214, right: 1776, top: 608, floor: 951, door: { left: 1294, right: 1700, top: 640, open: 690 } };
const GARAGE_INK = 0x8d7a5f;

function garage(scene: Phaser.Scene) {
  const g = scene.add.graphics().setDepth(3.05);
  const { left, right, top, floor, door } = GARAGE;
  g.fillStyle(0xe6d8bd, 1);
  g.fillRect(left, top, right - left, floor - top);
  g.fillStyle(0xd3c3a5, 1);
  g.fillRect(left, top, right - left, 24);
  g.fillStyle(0x8f8170, 1);
  g.fillRect(door.left, door.open, door.right - door.left, floor - door.open);
  g.fillStyle(0x7f7262, 1);
  g.fillRect(door.left, door.open, door.right - door.left, 22);
  g.fillStyle(0xa29380, 1);
  g.fillRect(1540, 724, 132, 74);
  g.fillStyle(0x7f7262, 1);
  for (let px = 1552; px < 1668; px += 14) for (let py = 734; py < 794; py += 14) g.fillCircle(px, py, 1.8);
  g.lineStyle(5, 0x6b5f51, 1);
  g.lineBetween(1562, 736, 1562, 780);
  g.lineBetween(1554, 738, 1570, 738);
  g.lineBetween(1600, 738, 1612, 786);
  g.strokeCircle(1600, 738, 6);
  g.lineBetween(1640, 736, 1652, 782);
  g.lineBetween(1634, 744, 1648, 738);
  g.lineStyle(6, 0x6b5f51, 1);
  g.lineBetween(1318, 790, 1440, 790);
  for (const [cx, w, h, c] of [
    [1336, 22, 30, 0xa56350],
    [1366, 26, 24, 0x6f8aa0],
    [1400, 20, 34, 0xa58a4f],
  ] as const) {
    g.fillStyle(c, 1);
    g.fillRect(cx - w / 2, 787 - h, w, h);
    g.lineStyle(2.4, 0x5e5245, 1);
    g.strokeRect(cx - w / 2, 787 - h, w, h);
  }
  g.fillStyle(0xc3ccd8, 1);
  g.fillRect(door.left, door.top, door.right - door.left, door.open - door.top);
  g.lineStyle(2, HEX.steelDeep, 0.7);
  for (let y = door.top + 9; y < door.open - 2; y += 9) g.lineBetween(door.left + 2, y, door.right - 2, y);
  g.fillStyle(HEX.steelDeep, 1);
  g.fillRect(door.left, door.open - 6, door.right - door.left, 6);
  g.fillRect((door.left + door.right) / 2 - 16, door.open - 2, 32, 7);
  g.fillStyle(HEX.steel, 1);
  g.fillRoundedRect(door.left - 10, door.top - 22, door.right - door.left + 20, 24, 6);
  g.lineStyle(3, HEX.steelDeep, 1);
  g.strokeRoundedRect(door.left - 10, door.top - 22, door.right - door.left + 20, 24, 6);
  g.lineStyle(FENCE_LINE, GARAGE_INK, 1);
  g.strokeRect(door.left, door.top, door.right - door.left, floor - door.top);
  g.strokeRect(left, top, right - left, floor - top);
  g.fillStyle(0xd2c6b2, 1);
  g.fillRect(left - 6, floor - 8, right - left + 12, 14);
  g.lineStyle(3, GARAGE_INK, 1);
  g.strokeRect(left - 6, floor - 8, right - left + 12, 14);
  g.fillStyle(0x5e5548, 0.35);
  g.fillEllipse(1470, floor, 70, 8);
}

const DRESS: Partial<Record<PhaseDef["id"], (scene: Phaser.Scene) => void>> = {
  domino: garage,
  "blocked-path": (scene) => {
    const back = scene.add.graphics().setDepth(2.95);
    pole(back, 720, 494, 790, 18);
    pole(back, 860, 494, 790, 18);
    const front = scene.add.graphics().setDepth(4.15);
    wallBracket(front, 1668, 575, 40, 1);
    sideBracket(front, 1420, 829, 30);
  },
};

export function dressPhase(scene: Phaser.Scene, phase: PhaseDef) {
  DRESS[phase.id]?.(scene);
}

function knuckle(scene: Phaser.Scene, x: number, y: number, plate: boolean) {
  const g = scene.add.graphics().setDepth(5.05).setPosition(x, y);
  if (plate) {
    g.fillStyle(HEX.steel, 1);
    g.fillRoundedRect(-19, -18, 38, 22, 5);
    g.lineStyle(3.4, HEX.ink, 1);
    g.strokeRoundedRect(-19, -18, 38, 22, 5);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(-12, -11, 2.4);
    g.fillCircle(12, -11, 2.4);
  }
  g.fillStyle(HEX.steel, 1);
  g.fillCircle(0, 0, 10);
  g.lineStyle(3.4, HEX.ink, 1);
  g.strokeCircle(0, 0, 10);
  g.fillStyle(HEX.steelDeep, 1);
  g.fillCircle(0, 0, 4);
}

export function drawHinges(scene: Phaser.Scene, gadgets: GadgetDef[]) {
  for (const gd of gadgets) {
    if (gd.type === "turnstile" && gd.hinge) knuckle(scene, gd.hinge.x, gd.hinge.y, true);
    if (gd.type === "pivot") knuckle(scene, gd.at.x, gd.at.y, false);
  }
}
