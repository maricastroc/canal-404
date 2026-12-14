import * as Phaser from "phaser";
import type { PajamaSfx } from "../sounds";
import type { Prop, Room } from "./room";
import { HEX } from "@/games/kit/colors";

type Img = Phaser.GameObjects.Image;
type Sfx = (n: PajamaSfx, v?: number) => void;
type Light = { img: Img; core: Img | null; prop: Prop; x: number; y: number; group: number; phase: number; base: number };
type Feet = { x: number; y: number; vx: number; vy: number };
type Hung = { img: Img; x: number; y: number; r: number; angle: number; spin: number; phase: number; fallen: boolean };
type Bauble = { img: Img; shadow: Img; r: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; until: number };
type Dish = { img: Img; x: number; y: number; lift: number; vz: number; tilt: number; spin: number; give: number; flip: number };
type Drip = { img: Img; y: number; vy: number; floor: number };
type Spark = { img: Img; x: number; y: number; vx: number; vy: number; born: number };

const COLORS = [0xffd36b, 0xff7d6b, 0x7ff0a8, 0x8fd0ff];
const TREE: [number, number, number][] = [
  [206, 112, 0], [236, 122, 1], [176, 160, 2], [214, 168, 0], [256, 186, 3], [150, 230, 1], [196, 240, 3], [252, 236, 0],
  [294, 250, 2], [116, 300, 0], [172, 300, 2], [214, 306, 1], [284, 300, 3], [330, 318, 0], [76, 372, 2], [138, 384, 3],
  [206, 384, 0], [238, 372, 2], [300, 384, 1], [334, 396, 3], [372, 384, 0], [90, 432, 1], [268, 436, 1], [346, 432, 2],
];
const HUNG: [x: number, y: number, r: number, look: number][] = [
  [196, 132, 12, 0], [246, 150, 12, 1], [168, 204, 14, 2], [276, 212, 14, 3], [142, 272, 15, 4], [232, 262, 15, 5], [316, 284, 15, 6],
  [104, 352, 16, 7], [264, 344, 16, 8], [356, 360, 16, 9], [58, 414, 16, 10], [172, 430, 17, 0], [304, 424, 17, 11], [394, 416, 15, 3],
];
const SHEET = { w: 44, h: 50, r: 16, cap: 7, middle: 28 };
const SPARE = 6;
const REST_MS = 9000;
const PLATES: [x: number, y: number][] = [[118, 122], [262, 124], [402, 122]];
const TOAST = { x: 64, y: 14 };
const TABLE = { x0: 875, x1: 1485, y0: 655, y1: 775, reach: 150 };
const TAP = { x: 52, y: 136 };
const STREET: [number, number, number][] = [
  [94, 169, 0], [118, 172, 2], [142, 169, 0], [160, 158, 1], [188, 155, 3], [206, 173, 1], [232, 173, 3], [252, 159, 0],
  [281, 162, 2], [300, 173, 0], [326, 176, 2], [352, 173, 0],
];
const SWAG: [number, number, number][] = [
  [46, 87, 0], [65, 96, 1], [85, 100, 2], [105, 100, 3], [125, 96, 0], [144, 87, 1], [184, 87, 2], [203, 96, 3],
  [223, 100, 0], [243, 100, 1], [263, 96, 2], [282, 87, 3], [321, 87, 0], [341, 96, 1], [360, 100, 2], [380, 100, 3],
  [399, 96, 0], [419, 87, 1],
];
const REFLECT: [dx: number, dy: number, group: number, w: number][] = [
  [-210, 46, 0, 190], [-120, 84, 1, 170], [0, 104, 3, 180], [120, 82, 2, 170], [214, 44, 0, 180], [-40, 52, 2, 130], [60, 58, 1, 130], [300, 84, 3, 150], [-300, 96, 3, 150],
];
const WALL_SPILL: [dx: number, dy: number, group: number, w: number][] = [[-196, -250, 1, 250], [-150, -392, 0, 220], [176, -392, 1, 230], [210, -240, 0, 240]];
const STAR = { x: 220, y: 58 };
const GLASS = { x0: 84, x1: 386, y0: 34, y1: 222 };
const FLY = { from: 30, to: 440, y: 96, ms: 2100, scale: 0.92, night: 0xb4bce4 };
const CAT = { x: 296, y: 262, hold: 1500, rest: 5200 };
const EYES = { x: 296, y: 236 };
const FLAME = { x: 23, y: 18 };
const FAN = { x: 66, y: 68 };
const PENDULUM = { x: 52, y: 88 };
const RIBBONS = [HEX.tomato, HEX.sun, 0x63b57c];
const SKY = { x0: 120, x1: 214, y0: 62, y1: 92 };

const NIGHT = { w: 480, h: 385, top: -220, scale: 4 };
const NIGHT_BASE = "rgb(233,219,216)";
const LIT: [x: number, y: number, r: number, rgb: string][] = [
  [560, 250, 620, "74,64,34"], [560, 520, 520, "58,44,20"], [1180, 600, 430, "52,40,14"], [1460, 380, 400, "40,36,18"], [960, 230, 330, "30,36,50"], [960, 470, 340, "10,16,34"],
];

function paintNight(scene: Phaser.Scene) {
  if (scene.textures.exists("dining-night")) return;
  const c = scene.textures.createCanvas("dining-night", NIGHT.w, NIGHT.h)!;
  const ctx = c.getContext();
  ctx.fillStyle = NIGHT_BASE;
  ctx.fillRect(0, 0, NIGHT.w, NIGHT.h);
  ctx.globalCompositeOperation = "lighter";
  for (const [x, y, r, rgb] of LIT) {
    const cx = x / NIGHT.scale;
    const cy = (y - NIGHT.top) / NIGHT.scale;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r / NIGHT.scale);
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(0.5, `rgba(${rgb},0.55)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, NIGHT.w, NIGHT.h);
  }
  c.refresh();
}

const hash = (n: number) => {
  const r = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
  return r - Math.floor(r);
};

export function makeDiningTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("bauble")) return;
  const g = scene.make.graphics({}, false);
  g.fillStyle(HEX.ink, 1);
  g.fillRoundedRect(11, 0, 10, 9, 2);
  g.fillCircle(16, 21, 15);
  g.fillStyle(0xd9d2e6, 1);
  g.fillRoundedRect(13, 2, 6, 6, 1);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(16, 21, 12);
  g.fillStyle(HEX.ink, 0.2);
  g.fillEllipse(21, 23, 9, 18);
  g.generateTexture("bauble", 32, 37);
  g.destroy();
}

export class DiningLife {
  private lights: Light[] = [];
  private reflections: { img: Img; group: number; base: number }[] = [];
  private tree: Prop | null;
  private star: Img | null = null;
  private starGlow: Img | null = null;
  private starTilt = 0;
  private starSpin = 0;
  private starRest = 0;
  private hits = 0;
  private kick = 0;
  private cat: Img | null = null;
  private eyes: Img[] = [];
  private catUntil = 0;
  private catNext = 9000;
  private flames: { img: Img; pool: Img; prop: Prop; phase: number }[] = [];
  private fan: { prop: Prop; blades: Img; grill: Img; ribbons: Phaser.GameObjects.Graphics; speed: number } | null = null;
  private pendulum: { prop: Prop; img: Img } | null = null;
  private window: Prop | null;
  private hung: Hung[] = [];
  private baubles: Bauble[] = [];
  private dishes: Dish[] = [];
  private toast: Dish | null = null;
  private drips: Drip[] = [];
  private filter: Prop | null = null;
  private rattledAt = 0;
  private gust = 0;
  private sparks: Spark[] = [];
  private burstAt = 5200;
  private time = 0;
  private dim = 0;

  constructor(
    private scene: Phaser.Scene,
    private room: Room,
    private reduced: boolean,
  ) {
    makeDiningTextures(scene);
    paintNight(scene);
    scene.add.image(0, NIGHT.top, "dining-night").setOrigin(0, 0).setScale(NIGHT.scale).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(23.5);
    const find = (key: string) => room.props.find((p) => p.def.key === key) ?? null;
    this.tree = find("xmas-tree");
    this.window = find("window-xmas");
    this.filter = find("clay-filter");
    const table = find("dining-table");
    if (table) this.setTable(table);
    const side = find("sideboard");
    if (this.tree) this.dressTree(this.tree);
    if (this.window) {
      const win = this.window;
      for (const [x, y, c] of STREET) this.light(win, x, y, c, 15, 0.75, 5.1);
      scene.add.image(win.def.x, win.def.y, "window-xmas-front").setOrigin(0.5, 1).setScale(win.base.sx).setDepth(5.4);
    }
    if (side) for (const [x, y, c] of SWAG) this.light(side, x, y, c, 46, 0.62, side.img.depth + 0.02, true);
    for (const p of room.props) {
      if (p.def.key === "feast-candle") {
        const at = p.artPoint(FLAME.x, FLAME.y);
        const img = this.glow(at.x, at.y, 112, 112, 0xffb35c, 0.4, p.img.depth + 0.3);
        const pool = this.glow(at.x, p.def.y + 6, 220, 74, 0xffb35c, 0.3, p.img.depth - 0.05);
        this.flames.push({ img, pool, prop: p, phase: p.def.x / 37 });
      }
      if (p.def.key === "floor-fan") this.dressFan(p);
      if (p.def.key === "xmas-clock") {
        const at = p.artPoint(PENDULUM.x, PENDULUM.y);
        this.pendulum = { prop: p, img: scene.add.image(at.x, at.y, "clock-pendulum").setOrigin(0.5, 0.04).setScale(p.base.sx).setDepth(p.img.depth + 0.01) };
      }
    }
  }

  private glow(x: number, y: number, w: number, h: number, tint: number, alpha: number, depth: number) {
    return this.scene.add.image(x, y, "glow").setDisplaySize(w, h).setTint(tint).setAlpha(alpha).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth);
  }

  private light(prop: Prop, x: number, y: number, group: number, size: number, base: number, depth: number, core = false) {
    const at = prop.artPoint(x, y);
    this.lights.push({
      img: this.glow(at.x, at.y, size, size, COLORS[group], base, depth),
      core: core ? this.glow(at.x, at.y, size * 0.36, size * 0.36, 0xffffff, base, depth + 0.001) : null,
      prop,
      x,
      y,
      group,
      phase: hash(x * 3.1 + y) * Math.PI * 2,
      base,
    });
  }

  private dressTree(tree: Prop) {
    const scene = this.scene;
    const d = tree.img.depth;
    this.glow(tree.def.x, tree.def.y - 220, 820, 680, 0xffc46b, 0.26, 23.6);
    this.glow(tree.def.x, tree.def.y + 40, 900, 250, 0xffb765, 0.3, 24);
    for (const [dx, dy, group, w] of REFLECT) this.reflections.push({ img: this.glow(tree.def.x + dx, tree.def.y + dy, w, w * 0.36, COLORS[group], 0.3, 24.2), group, base: 0.3 });
    for (const [dx, dy, group, w] of WALL_SPILL) this.reflections.push({ img: this.glow(tree.def.x + dx, tree.def.y + dy, w, w, COLORS[group], 0.17, 23.7), group, base: 0.17 });
    this.hangBaubles(tree);
    for (const [x, y, c] of TREE) this.light(tree, x, y, c, 46, 0.62, d + 0.03, true);
    const eye = tree.artPoint(EYES.x, EYES.y);
    this.eyes = [-9, 9].map((dx) => scene.add.image(eye.x + dx, eye.y, "dot").setDisplaySize(9, 9).setTint(0xfff3a0).setDepth(d + 0.04).setAlpha(0));
    const perch = tree.artPoint(CAT.x, CAT.y);
    this.cat = scene.add.image(perch.x, perch.y, "cat-peek").setOrigin(0.5, 1).setScale(0).setDepth(d + 0.06);
    const top = tree.artPoint(STAR.x, STAR.y);
    this.starGlow = this.glow(top.x, top.y - 40, 190, 190, HEX.sun, 0.5, d + 0.015);
    this.star = scene.add.image(top.x, top.y, "xmas-star").setOrigin(0.5, 0.94).setScale(tree.base.sx).setDepth(d + 0.02);
  }

  private hangBaubles(tree: Prop) {
    const tex = this.scene.textures.get("xmas-baubles");
    const res = tex.source[0].width / (SHEET.w * 12);
    if (!tex.has("b0")) for (let i = 0; i < 12; i += 1) tex.add(`b${i}`, 0, i * SHEET.w * res, 0, SHEET.w * res, SHEET.h * res);
    for (const [x, y, r, look] of HUNG) {
      const img = this.scene.add
        .image(0, 0, "xmas-baubles", `b${look}`)
        .setOrigin(0.5, SHEET.cap / SHEET.h)
        .setScale((tree.base.sx * r) / SHEET.r)
        .setDepth(tree.img.depth + 0.02);
      this.hung.push({ img, x, y: y - (r * (SHEET.middle - SHEET.cap)) / SHEET.r, r, angle: 0, spin: 0, phase: hash(x + y) * 6, fallen: false });
    }
  }

  private dish(img: Img, give: number): Dish {
    const d = { img, x: img.x, y: img.y, lift: 0, vz: 0, tilt: 0, spin: 0, give, flip: 0 };
    this.dishes.push(d);
    return d;
  }

  private setTable(table: Prop) {
    const scene = this.scene;
    const d = table.img.depth;
    const tex = scene.textures.get("feast-plates");
    const res = tex.source[0].width / 300;
    if (!tex.has("p0")) for (let i = 0; i < 3; i += 1) tex.add(`p${i}`, 0, i * 100 * res, 0, 100 * res, 36 * res);
    PLATES.forEach(([x, y], i) => {
      const at = table.artPoint(x, y);
      this.dish(scene.add.image(at.x, at.y, "feast-plates", `p${i}`).setScale(table.base.sx).setDepth(d + 0.35), 0.7);
    });
    for (const p of this.room.props) {
      if (!p.def.key.startsWith("feast-")) continue;
      this.dish(p.img, p.def.key === "feast-soda" ? 1.5 : p.def.key === "feast-turkey" ? 0.7 : 1);
      if (p.def.key !== "feast-toast") continue;
      const at = p.artPoint(TOAST.x, TOAST.y);
      this.toast = this.dish(scene.add.image(at.x, at.y, "feast-toast-one").setScale(p.base.sx).setDepth(p.img.depth + 0.01), 1.1);
    }
  }

  jolt(power: number, dir: number, sfx: Sfx) {
    if (power < 0.15) return;
    if (this.time - this.rattledAt > 160) {
      this.rattledAt = this.time;
      sfx("rattle", Math.min(1, 0.35 + power * 0.5));
    }
    this.gust = Math.max(this.gust, Math.min(1, power));
    if (this.reduced) return;
    for (const [i, d] of this.dishes.entries()) {
      const k = power * d.give * (0.7 + hash(this.time + i * 3.7) * 0.6);
      if (d === this.toast && power >= 0.75 && d.lift === 0) {
        d.vz = 470;
        d.flip = 1;
        continue;
      }
      d.vz = Math.max(d.vz, 150 * k);
      d.spin += dir * 130 * k * (i % 2 ? 1 : -0.6);
    }
  }

  private updateTable(dt: number) {
    this.gust = Math.max(0, this.gust - dt * 1.6);
    if (this.reduced) return;
    for (const d of this.dishes) {
      if (!d.vz && !d.lift && Math.abs(d.tilt) < 0.05 && Math.abs(d.spin) < 0.5) continue;
      d.vz -= 1500 * dt;
      d.lift += d.vz * dt;
      if (d.lift <= 0) {
        d.lift = 0;
        d.vz = d.vz < -110 ? -d.vz * 0.34 : 0;
        if (d.flip) {
          d.flip = 0;
          d.tilt = 0;
          d.spin = 40;
        }
      }
      if (d.flip) d.tilt = 360 * Math.min(1, 0.5 - d.vz / 940);
      else {
        d.spin += (-d.tilt * 320 - d.spin * 9) * dt;
        d.tilt = Phaser.Math.Clamp(d.tilt + d.spin * dt, -13, 13);
      }
      d.img.setY(d.y - d.lift).setAngle(d.tilt);
    }
  }

  private leak(power: number) {
    if (!this.filter || this.reduced || this.drips.length > 4) return;
    const at = this.filter.artPoint(TAP.x, TAP.y);
    const n = power > 0.8 ? 3 : 2;
    for (let i = 0; i < n; i += 1) {
      const img = this.scene.add.image(at.x + (i - 1) * 3, at.y, "drop").setScale(0.62).setDepth(this.filter.img.depth + 0.1);
      this.drips.push({ img, y: at.y - i * 34, vy: 0, floor: this.filter.def.y + 4 });
    }
  }

  private updateDrips(dt: number) {
    for (const d of this.drips) {
      d.vy += 900 * dt;
      d.y += d.vy * dt;
      d.img.setY(Math.min(d.y, d.floor)).setAlpha(d.y < d.floor - 70 ? 0 : 1);
      if (d.y < d.floor) continue;
      const img = d.img;
      this.scene.tweens.add({ targets: img, scaleX: 1.1, scaleY: 0.2, alpha: 0, duration: 260, onComplete: () => img.destroy() });
    }
    this.drips = this.drips.filter((d) => d.y < d.floor);
  }

  thump(key: string, power: number, dir: number, sfx: Sfx) {
    if (key === "dining-table") this.jolt(power, dir, sfx);
    else if (key === "xmas-tree") this.shake(power, dir, 1, sfx);
    else if (key === "clay-filter") this.leak(power);
  }

  private dressFan(p: Prop) {
    const at = p.artPoint(FAN.x, FAN.y);
    const d = p.img.depth;
    this.fan = {
      prop: p,
      blades: this.scene.add.image(at.x, at.y, "fan-blades").setScale(p.base.sx).setDepth(d + 0.01),
      grill: this.scene.add.image(at.x, at.y, "fan-grill").setScale(p.base.sx).setDepth(d + 0.02),
      ribbons: this.scene.add.graphics().setDepth(d + 0.03),
      speed: 620,
    };
  }

  private treePoint(x: number, y: number) {
    const tree = this.tree!;
    const p = tree.artPoint(x, y);
    const a = Phaser.Math.DegToRad(tree.img.angle);
    const dx = p.x - tree.def.x;
    const dy = p.y - tree.def.y;
    return { x: tree.img.x + dx * Math.cos(a) - dy * Math.sin(a), y: tree.img.y + dx * Math.sin(a) + dy * Math.cos(a) };
  }

  impact(x: number, y: number, power: number, sfx: Sfx) {
    if (this.fan && Math.hypot(x - this.fan.prop.def.x, (y - this.fan.prop.def.y) * 1.3) < 260) this.fan.speed = Math.min(1900, this.fan.speed + 900 * power);
    if (this.filter && Math.hypot(x - this.filter.def.x, (y - this.filter.def.y) * 1.3) < 190) this.leak(power);
    const gap = Math.hypot(Math.max(TABLE.x0 - x, 0, x - TABLE.x1), Math.max(TABLE.y0 - y, 0, y - TABLE.y1) * 1.2);
    if (gap < TABLE.reach) this.jolt(power * (1 - gap / (TABLE.reach * 1.3)), Math.sign(1180 - x) || 1, sfx);
    const tree = this.tree;
    if (!tree) return;
    const dx = tree.def.x - x;
    if (Math.abs(dx) > 250 || y > tree.def.y + 190) return;
    this.shake(power, Math.sign(dx) || 1, 1 - Math.abs(dx) / 330, sfx);
  }

  private shake(power: number, dir: number, near: number, sfx: Sfx) {
    this.kick = Math.min(1.4, this.kick + power * near);
    this.starSpin += dir * 190 * power * near;
    for (const [i, b] of this.hung.entries()) if (!b.fallen) b.spin += dir * power * near * (90 + hash(this.time + i) * 150);
    if (power < 0.6) return;
    this.hits += 1;
    this.starRest = Math.min(26, this.hits * 3.4);
    const n = this.reduced ? 1 : 1 + (this.hits % 2);
    for (let i = 0; i < n; i += 1) this.drop(dir, sfx);
    if (this.time > this.catNext - CAT.rest * 0.4) this.popCat(sfx);
  }

  private popCat(sfx: Sfx | null) {
    const cat = this.cat;
    const tree = this.tree;
    if (!cat || !tree) return;
    this.catUntil = this.time + CAT.hold;
    this.catNext = this.time + CAT.hold + CAT.rest + hash(this.time) * 4000;
    sfx?.("meow", 0.6);
    const s = tree.base.sx * 0.92;
    this.scene.tweens.killTweensOf(cat);
    if (this.reduced) {
      cat.setScale(s);
      return;
    }
    this.scene.tweens.add({ targets: cat, scaleX: { from: s * 0.7, to: s }, scaleY: { from: 0, to: s }, duration: 300, ease: "Back.easeOut" });
  }

  private hideCat() {
    const cat = this.cat;
    if (!cat || cat.scaleY === 0 || this.scene.tweens.isTweening(cat)) return;
    if (this.reduced) {
      cat.setScale(0);
      return;
    }
    this.scene.tweens.add({ targets: cat, scaleY: 0, scaleX: cat.scaleX * 0.8, duration: 200, ease: "Back.easeIn" });
  }

  private drop(dir: number, sfx: Sfx) {
    const left = this.hung.filter((b) => !b.fallen);
    if (left.length <= SPARE) return;
    const tree = this.tree!;
    const b = left[Math.floor(hash(this.time + left.length * 7) * left.length)];
    const p = this.treePoint(b.x, b.y + b.r);
    b.fallen = true;
    const r = b.r * tree.base.sx * 1.25;
    const floor = tree.def.y + 40 + hash(this.time * 1.7) * 50;
    const img = b.img.setOrigin(0.5, SHEET.middle / SHEET.h).setAngle(0);
    const shadow = this.scene.add.image(p.x, floor, "shade").setDisplaySize(r * 2.4, r * 0.8).setAlpha(0.4).setDepth(26);
    sfx("clink", 0.4);
    const item: Bauble = { img, shadow, r, x: p.x, y: floor, z: floor - p.y, vx: dir * (60 + hash(this.time) * 150), vy: 30 + hash(this.time + 5) * 70, vz: 130, until: this.time + REST_MS };
    if (this.reduced) Object.assign(item, { z: 0, vx: 0, vy: 0, vz: 0 });
    this.baubles.push(item);
  }

  private updateHung(t: number, dt: number) {
    for (const b of this.hung) {
      if (b.fallen) continue;
      const p = this.treePoint(b.x, b.y);
      if (!this.reduced) {
        b.spin += (-b.angle * 95 - b.spin * 2.6) * dt;
        b.angle = Phaser.Math.Clamp(b.angle + b.spin * dt, -42, 42);
      }
      b.img.setPosition(p.x, p.y).setAngle(b.angle + (this.reduced ? 0 : Math.sin(t / 900 + b.phase) * 1.6));
    }
  }

  private updateBaubles(t: number, dt: number, feet: readonly Feet[], sfx?: Sfx) {
    const bounds = this.room.def.bounds;
    for (const b of this.baubles) {
      if (!this.reduced) {
        b.vz -= 1500 * dt;
        b.z += b.vz * dt;
        if (b.z < 0) {
          b.z = 0;
          if (b.vz < -200) sfx?.("clink", 0.22);
          b.vz = b.vz < -90 ? -b.vz * 0.5 : 0;
        }
        for (const f of feet) {
          if (b.z > 30) break;
          const dx = b.x - f.x;
          const dy = (b.y - f.y) * 1.7;
          const pace = Math.hypot(f.vx, f.vy);
          if (pace < 90 || Math.hypot(dx, dy) > 46) continue;
          b.vx = f.vx * 1.15 + Math.sign(dx || 1) * 40;
          b.vy = f.vy * 0.9 + Math.sign(dy || 1) * 20;
          b.vz = 130;
          b.until = Math.max(b.until, t + 2600);
        }
        const fr = Math.exp(-dt * (b.z > 0 ? 0.2 : 1));
        b.vx *= fr;
        b.vy *= fr;
        const nx = b.x + b.vx * dt;
        const ny = b.y + b.vy * dt;
        if (nx < bounds.x0 - 20 || nx > bounds.x1 + 20 || this.room.blockAt(nx, b.y, 6)) b.vx *= -0.6;
        else b.x = nx;
        if (ny < bounds.y0 - 10 || ny > bounds.y1 + 20 || this.room.blockAt(b.x, ny, 6)) b.vy *= -0.6;
        else b.y = ny;
        b.img.angle += (b.vx / b.r) * 57 * dt;
      }
      const left = Phaser.Math.Clamp((b.until - t) / 600, 0, 1);
      b.img.setPosition(b.x, b.y - b.r * 0.9 - b.z).setDepth(b.y).setAlpha(left);
      b.shadow.setPosition(b.x, b.y).setAlpha(0.42 * left * (1 - Math.min(0.7, b.z / 300)));
      if (t < b.until) continue;
      b.img.setVisible(false);
      b.shadow.destroy();
    }
    this.baubles = this.baubles.filter((b) => t < b.until);
  }

  private burst(t: number) {
    const win = this.window;
    if (!win || this.reduced) return;
    this.burstAt = t + 6500 + hash(t) * 6000;
    const at = win.artPoint(SKY.x0 + hash(t + 1) * (SKY.x1 - SKY.x0), SKY.y0 + hash(t + 2) * (SKY.y1 - SKY.y0));
    const tint = COLORS[Math.floor(hash(t + 3) * COLORS.length)];
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const v = i % 2 ? 26 : 16;
      this.sparks.push({ img: this.glow(at.x, at.y, 11, 11, tint, 1, 5.3), x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.9, born: t });
    }
  }

  private updateSparks(t: number) {
    for (const s of this.sparks) {
      const k = (t - s.born) / 1100;
      const out = 1 - (1 - Math.min(1, k)) ** 2;
      s.img.setPosition(s.x + s.vx * out, s.y + s.vy * out + k * k * 8).setAlpha(Math.max(0, 1 - k));
      if (k >= 1) s.img.destroy();
    }
    this.sparks = this.sparks.filter((s) => s.img.active);
  }

  private level(group: number, t: number) {
    if (this.reduced) return 0.8;
    const slow = Math.sin(t / 760 + (group * Math.PI) / 2);
    const flash = this.kick > 0.05 && Math.sin(t / 44 + group * 1.7) > 0 ? -0.55 * Math.min(1, this.kick) : 0;
    return (0.66 + 0.34 * slow + flash) * (1 - this.dim);
  }

  setDim(k: number) {
    this.dim = k;
  }

  get sky() {
    const win = this.window;
    return win ? win.artPoint(235, 120) : { x: 960, y: 220 };
  }

  get snack() {
    const prop = this.room.props.find((p) => p.def.key === "santa-snack");
    return { x: prop?.def.x ?? 1472, y: (prop?.def.y ?? 344) - 40 };
  }

  fly() {
    const win = this.window;
    if (!win || !this.scene.textures.exists("santa-flyby")) return;
    const k = win.base.sx;
    const a = win.artPoint(FLY.from - 70, FLY.y + 18);
    const b = win.artPoint(FLY.to + 70, FLY.y - 10);
    const img = this.scene.add.image(a.x, a.y, "santa-flyby").setScale(k * FLY.scale).setTint(FLY.night).setDepth(5.3);
    const pane0 = win.artPoint(GLASS.x0, GLASS.y0);
    const pane1 = win.artPoint(GLASS.x1, GLASS.y1);
    const shape = this.scene.make.graphics({}, false).fillStyle(0xffffff, 1).fillRect(pane0.x, pane0.y, pane1.x - pane0.x, pane1.y - pane0.y);
    img.setMask(shape.createGeometryMask());
    const done = () => {
      img.clearMask(true).destroy();
      shape.destroy();
    };
    if (this.reduced) {
      const mid = win.artPoint(300, FLY.y);
      img.setPosition(mid.x, mid.y);
      this.scene.time.delayedCall(FLY.ms, done);
      return;
    }
    let dustAt = 0;
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: FLY.ms,
      onUpdate: (tw) => {
        const u = tw.getValue() ?? 1;
        const y = Phaser.Math.Linear(a.y, b.y, u) + Math.sin(u * Math.PI * 5) * 5 - Math.sin(u * Math.PI) * 10;
        img.setPosition(Phaser.Math.Linear(a.x, b.x, u), y).setAngle(Math.cos(u * Math.PI * 5) * 5 - 3);
        if (u < dustAt || img.x - 46 < pane0.x + 12 || img.x - 46 > pane1.x - 12) return;
        dustAt = u + 0.035;
        this.sparks.push({ img: this.glow(img.x - 46, img.y + 10, 12, 12, HEX.sun, 1, 5.2), x: img.x - 46, y: img.y + 10, vx: -14, vy: 14 + hash(u) * 14, born: this.time });
      },
      onComplete: done,
    });
  }

  nibble(last: boolean) {
    const prop = this.room.props.find((p) => p.def.key === "santa-snack");
    if (!prop) return;
    if (last) this.snacked();
    if (this.reduced) return;
    this.scene.tweens.killTweensOf(prop.img);
    this.scene.tweens.add({ targets: prop.img, angle: { from: -5, to: 0 }, duration: 300, ease: "Elastic.easeOut", easeParams: [1.2, 0.3] });
    for (let i = 0; i < 5; i += 1) {
      const crumb = this.scene.add.image(prop.def.x - 24, prop.def.y - 26, "dot").setDisplaySize(6, 6).setTint(0xd8924a).setDepth(1302);
      this.scene.tweens.add({ targets: crumb, x: crumb.x - 40 + i * 20, duration: 380 });
      this.scene.tweens.add({ targets: crumb, y: { from: crumb.y - 20, to: prop.def.y + 6 }, alpha: 0, duration: 380, ease: "Quad.easeIn", onComplete: () => crumb.destroy() });
    }
  }

  sparkle() {
    const { x, y } = this.snack;
    if (this.reduced) return;
    [[-34, 6], [22, -18], [44, 12]].forEach(([dx, dy], i) => {
      const star = this.scene.add.image(x + dx, y + dy, "star").setScale(0).setDepth(1302);
      this.scene.tweens.add({ targets: star, scale: 0.42, angle: 120, duration: 260, delay: 160 + i * 130, yoyo: true, hold: 120, ease: "Back.easeOut", onComplete: () => star.destroy() });
    });
  }

  private snacked() {
    const prop = this.room.props.find((p) => p.def.key === "santa-snack");
    if (this.scene.textures.exists("santa-snack-done")) prop?.img.setTexture("santa-snack-done");
  }

  update(t: number, dt: number, feet: readonly Feet[] = [], sfx?: Sfx) {
    this.time = t;
    this.kick = Math.max(0, this.kick - dt * 1.4);
    const levels = [0, 1, 2, 3].map((g) => this.level(g, t));
    for (const l of this.lights) {
      const twinkle = this.reduced ? 1 : 0.9 + 0.1 * Math.sin(t / 190 + l.phase);
      const a = Math.max(0.04, l.base * levels[l.group] * twinkle);
      if (l.prop === this.tree) {
        const p = this.treePoint(l.x, l.y);
        l.img.setPosition(p.x, p.y);
        l.core?.setPosition(p.x, p.y);
      }
      l.img.setAlpha(a);
      l.core?.setAlpha(Math.min(1, a * 1.1));
    }
    for (const r of this.reflections) r.img.setAlpha(Math.max(0, r.base * levels[r.group]));
    this.updateStar(t, dt);
    this.updateCat(t);
    for (const f of this.flames) {
      const at = f.prop.img;
      const blown = this.gust * Math.max(0, Math.sin(t / 36 + f.phase));
      const k = this.reduced ? 1 : (0.86 + 0.09 * Math.sin(t / 97 + f.phase) + 0.06 * Math.sin(t / 41 + f.phase * 2)) * (1 - 0.6 * blown);
      f.img.setAlpha(0.46 * k * (1 - this.dim)).setY(f.prop.artPoint(FLAME.x, FLAME.y).y + (at.y - f.prop.def.y));
      f.pool.setAlpha(0.3 * k * (1 - this.dim));
    }
    this.updateFan(t, dt);
    if (this.pendulum && !this.reduced) this.pendulum.img.setAngle(Math.sin(t / 480) * 13);
    this.updateHung(t, dt);
    this.updateBaubles(t, dt, feet, sfx);
    this.updateTable(dt);
    this.updateDrips(dt);
    if (t >= this.burstAt) this.burst(t);
    this.updateSparks(t);
  }

  private updateStar(t: number, dt: number) {
    if (!this.star || !this.tree) return;
    const top = this.treePoint(STAR.x, STAR.y);
    if (!this.reduced) {
      this.starSpin += ((this.starRest - this.starTilt) * 120 - this.starSpin * 6) * dt;
      this.starTilt += this.starSpin * dt;
    } else this.starTilt = this.starRest;
    this.star.setPosition(top.x, top.y).setAngle(this.tree.img.angle + this.starTilt);
    const a = Phaser.Math.DegToRad(this.tree.img.angle + this.starTilt);
    this.starGlow?.setPosition(top.x + Math.sin(a) * 40, top.y - Math.cos(a) * 40).setAlpha((this.reduced ? 0.5 : 0.46 + 0.1 * Math.sin(t / 620)) * (1 - this.dim));
  }

  private updateCat(t: number) {
    const cat = this.cat;
    if (!cat || !this.tree) return;
    const perch = this.treePoint(CAT.x, CAT.y);
    cat.setPosition(perch.x, perch.y).setAngle(this.tree.img.angle * 1.5);
    if (t >= this.catNext) this.popCat(null);
    if (this.catUntil && t >= this.catUntil) {
      this.catUntil = 0;
      this.hideCat();
    }
    const hidden = cat.scaleY < 0.02;
    const blink = (t % 3400) < 140 || (t % 9100) > 8000;
    const at = this.treePoint(EYES.x, EYES.y);
    this.eyes.forEach((e, i) => e.setPosition(at.x + (i ? 9 : -9), at.y).setAlpha(hidden && !blink ? 0.95 : 0));
  }

  private updateFan(t: number, dt: number) {
    const fan = this.fan;
    if (!fan) return;
    const img = fan.prop.img;
    const turn = this.reduced ? 0 : Math.sin(t / 2600) * 3;
    fan.speed += (620 - fan.speed) * Math.min(1, dt * 0.7);
    if (!this.reduced) fan.blades.angle += fan.speed * dt;
    const at = fan.prop.artPoint(FAN.x, FAN.y);
    const a = Phaser.Math.DegToRad(img.angle);
    const dy = at.y - fan.prop.def.y;
    const x = img.x - dy * Math.sin(a) + turn;
    const y = img.y + dy * Math.cos(a);
    fan.blades.setPosition(x, y);
    fan.grill.setPosition(x, y);
    const g = fan.ribbons;
    g.clear();
    const k = fan.prop.def.scale ?? 1;
    const wind = this.reduced ? 0.5 : Math.min(1.5, fan.speed / 620);
    RIBBONS.forEach((color, i) => {
      const pts: Phaser.Math.Vector2[] = [];
      const a0 = 0.5 + i * 0.55;
      const sx = x - Math.cos(a0) * 44 * k;
      const sy = y + Math.sin(a0) * 44 * k;
      for (let j = 0; j <= 9; j += 1) {
        const u = j / 9;
        pts.push(new Phaser.Math.Vector2(sx - u * (58 + i * 8) * k * wind, sy + u * 20 + (this.reduced ? 0 : Math.sin(t / 74 + i * 2 - u * 7) * 9 * u * wind)));
      }
      g.lineStyle(8.5 * k, HEX.ink, 1);
      g.strokePoints(pts);
      g.lineStyle(4.6 * k, color, 1);
      g.strokePoints(pts);
    });
  }
}
