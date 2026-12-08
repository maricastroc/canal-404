import * as Phaser from "phaser";
import type { RaceCopy } from "../copy";
import type { ChristmasSet, Course } from "../sim/course";
import { heightAt, type Obstacle, type Surface } from "../sim/track";
import { HEX } from "@/games/kit/colors";
import { HOUSES, SIGN_BOX, type HouseSpec, type LightLine } from "./christmasHouses";
import type { Extra } from "./cast";
import { finishSign, placed, SAMPLE_RES, type SignSpec } from "./sample";
import { LANE_DEPTHS, LANE_OFFSETS, STREET, type Builder } from "./terrain";

const KIDS = ["gorro", "rena", "duende", "estrela"] as const;
const SEATS = ["gorro", "rena", "duende", "estrela", "vovo", "vovozinho"] as const;
const NAMES: string[] = [
  ...HOUSES.map((h) => h.name),
  "rena-a",
  "rena-b",
  "boneco-neve",
  "bg-cidade",
  "bg-cidade-luzes",
  "bg-telhados",
  "bg-telhados-luzes",
  ...KIDS.flatMap((k) => [`kid-${k}-idle`, `kid-${k}-cheer`]),
  ...SEATS.flatMap((k) => [`seat-${k}-idle`, `seat-${k}-cheer`]),
  "noel-a",
  "noel-b",
  "vovo-panetone-a",
  "vovo-panetone-b",
  "arvore-pet",
  "mesa-ceia",
  "faixa",
];

export const XMAS_BG = { far: "x-bg-cidade", farLights: "x-bg-cidade-luzes", mid: "x-bg-telhados", midLights: "x-bg-telhados-luzes" } as const;

export const CHRISTMAS_FILES: [string, string][] = NAMES.map((n) => [`x-${n}`, n]);

export const BULBS = [0xff5a4e, 0xffd23f, 0x4fd18b, 0x5fb4ff, 0xff8fd0, 0xfff6d8] as const;
const RED = 0xe2453c;
const RED_DARK = 0xa92b2b;
const GOLD = 0xffc93d;
const GREEN = 0x2f9e5b;
const SNOW = 0xf4f8ff;
const PIECE = 900;

function v(x: number, y: number) {
  return new Phaser.Math.Vector2(x, y);
}

export function christmasSet(course: Course) {
  return course.set?.kind === "christmas" ? course.set : null;
}

function pieces(x0: number, x1: number, each: (a: number, b: number) => void) {
  for (let a = x0; a < x1; a += PIECE) each(a, Math.min(x1, a + PIECE));
}

export function bulb(g: Phaser.GameObjects.Graphics, x: number, y: number, color: number, r = 7, glow = 0.3) {
  if (glow > 0) {
    g.fillStyle(color, glow);
    g.fillCircle(x, y + r * 0.2, r * 2.3);
  }
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x - r * 0.45, y - r * 1.35, r * 0.9, r * 0.7);
  g.fillEllipse(x, y + r * 0.15, r * 1.6 + 3, r * 2.2 + 3);
  g.fillStyle(color, 1);
  g.fillEllipse(x, y + r * 0.15, r * 1.6 - 1, r * 2.2 - 1);
  g.fillStyle(0xffffff, 0.55);
  g.fillEllipse(x - r * 0.3, y - r * 0.15, r * 0.32, r * 0.55);
}

export function lightString(g: Phaser.GameObjects.Graphics, curve: Phaser.Curves.QuadraticBezier, count: number, offset: number, r = 7, glow = 0.3) {
  g.lineStyle(3, HEX.ink, 0.85);
  curve.draw(g, 24);
  for (let k = 1; k < count; k += 1) {
    const p = curve.getPoint(k / count);
    bulb(g, p.x, p.y + r * 0.9, BULBS[(k + offset) % BULBS.length], r, glow);
  }
}

function giftBox(g: Phaser.GameObjects.Graphics, x: number, bottom: number, w: number, h: number, body: number, ribbon: number) {
  const x0 = x - w / 2;
  const y0 = bottom - h;
  g.fillStyle(HEX.ink, 1);
  g.fillRoundedRect(x0 - 4, y0 - 4, w + 8, h + 8, 6);
  g.fillStyle(body, 1);
  g.fillRoundedRect(x0, y0, w, h, 4);
  g.fillStyle(0x000000, 0.14);
  g.fillRect(x0 + w * 0.68, y0, w * 0.32, h);
  g.fillStyle(0xffffff, 0.22);
  g.fillRect(x0 + 4, y0 + 4, w * 0.18, h - 8);
  const rw = Math.max(8, w * 0.16);
  g.fillStyle(ribbon, 1);
  g.fillRect(x - rw / 2, y0, rw, h);
  g.fillRect(x0, y0 + h * 0.36, w, rw * 0.8);
  g.lineStyle(2.5, HEX.ink, 0.9);
  g.strokeRect(x - rw / 2, y0, rw, h);
  const lid = Math.max(10, h * 0.18);
  g.fillStyle(HEX.ink, 1);
  g.fillRoundedRect(x0 - 8, y0 - lid - 2, w + 16, lid + 6, 5);
  g.fillStyle(body, 1);
  g.fillRoundedRect(x0 - 5, y0 - lid + 1, w + 10, lid, 4);
  g.fillStyle(ribbon, 1);
  g.fillRect(x - rw / 2, y0 - lid + 1, rw, lid);
  const bow = Math.max(10, w * 0.22);
  for (const dir of [-1, 1]) {
    g.fillStyle(HEX.ink, 1);
    g.fillEllipse(x + dir * bow * 0.62, y0 - lid - bow * 0.38, bow * 1.3 + 6, bow * 0.9 + 6);
    g.fillStyle(ribbon, 1);
    g.fillEllipse(x + dir * bow * 0.62, y0 - lid - bow * 0.38, bow * 1.3, bow * 0.9);
  }
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(x, y0 - lid - bow * 0.3, bow * 0.38 + 3);
  g.fillStyle(ribbon, 1);
  g.fillCircle(x, y0 - lid - bow * 0.3, bow * 0.38);
}

function trailer(b: Builder, surface: Surface, road: Surface) {
  const skirtTop = 34;
  pieces(surface.x0, surface.x1, (a, c) => {
    const ch = b.chunkFor(a + 10);
    const xs: number[] = [];
    for (let x = a; x <= c; x += 30) xs.push(x);
    if (xs[xs.length - 1] !== c) xs.push(c);
    const top = (x: number) => heightAt(surface, x);
    const floor = (x: number) => Math.min(b.backY(x), heightAt(road, x) - STREET) + 6;
    const body = b.add(ch, b.scene.add.graphics());
    body.setDepth(-5.5);
    const skirt = (x: number) => Math.min(top(x) + 120, floor(x) - 46);
    body.fillStyle(HEX.ink, 1);
    body.fillPoints([...xs.map((x) => v(x, top(x) - 6)), ...xs.slice().reverse().map((x) => v(x, skirt(x) + 5))], true);
    body.fillStyle(RED, 1);
    body.fillPoints([...xs.map((x) => v(x, top(x) + skirtTop)), ...xs.slice().reverse().map((x) => v(x, skirt(x)))], true);
    body.fillStyle(RED_DARK, 1);
    body.fillPoints([...xs.map((x) => v(x, skirt(x) - 16)), ...xs.slice().reverse().map((x) => v(x, skirt(x)))], true);
    for (let x = Math.ceil(a / 90) * 90; x < c; x += 90) {
      body.fillStyle(0xffffff, 0.9);
      body.fillPoints([v(x, top(x) + skirtTop), v(x + 24, top(x + 24) + skirtTop), v(x + 50, skirt(x + 50) - 16), v(x + 26, skirt(x + 26) - 16)], true);
    }
    body.fillStyle(SNOW, 1);
    body.fillPoints([...xs.map((x) => v(x, top(x))), ...xs.slice().reverse().map((x) => v(x, top(x) + skirtTop))], true);
    for (let x = Math.ceil(a / 40) * 40; x < c; x += 40) {
      body.fillStyle(SNOW, 1);
      body.fillCircle(x + 20, top(x + 20) + skirtTop, 13);
    }
    body.lineStyle(5, HEX.ink, 1);
    body.strokePoints(xs.map((x) => v(x, top(x))), false);
    for (let x = Math.ceil(a / 520) * 520 + 140; x < c; x += 520) {
      const wy = floor(x) - 32;
      body.fillStyle(HEX.ink, 1);
      body.fillCircle(x, wy, 34);
      body.fillStyle(0x3a3550, 1);
      body.fillCircle(x, wy, 28);
      body.fillStyle(0xbfc4d6, 1);
      body.fillCircle(x, wy, 12);
    }
    const lights = b.add(ch, b.scene.add.graphics());
    lights.setDepth(-5.45);
    for (let x = Math.ceil(a / 46) * 46; x < c; x += 46) bulb(lights, x, top(x) + skirtTop + 22, BULBS[Math.floor(x / 46) % BULBS.length], 6, 0.35);
  });
}

function foamPatches(b: Builder, course: Course) {
  for (const q of course.puddles ?? []) {
    const s = course.surfaces[q.surface];
    const back = LANE_OFFSETS[3] - 6;
    const c = b.chunkFor((q.x0 + q.x1) / 2);
    const g = b.add(c, b.scene.add.graphics());
    g.setDepth(0.69);
    const blobs: [number, number, number][] = [];
    const span = q.x1 - q.x0;
    for (let k = 0; k < Math.round(span / 9); k += 1) {
      const u = ((k * 0.61803) % 1) * 0.94 + 0.03;
      const w = (k * 0.41421) % 1;
      const bulge = Math.sin(u * Math.PI);
      const x = q.x0 + span * u;
      const y = heightAt(s, x) + back * w * (0.35 + 0.65 * bulge) - 4;
      blobs.push([x, y, (12 + ((k * 7) % 13)) * (0.55 + 0.45 * bulge)]);
    }
    blobs.sort((p, o) => p[1] - o[1]);
    for (const [x, y, r] of blobs) {
      g.fillStyle(HEX.ink, 1);
      g.fillCircle(x, y, r + 3.5);
    }
    for (const [x, y, r] of blobs) {
      g.fillStyle(0xd3e2f4, 1);
      g.fillCircle(x, y, r);
      g.fillStyle(SNOW, 1);
      g.fillCircle(x - r * 0.18, y - r * 0.22, r * 0.78);
    }
    for (const [x, y, r] of blobs.filter((_, i) => i % 4 === 0)) {
      g.fillStyle(0xffffff, 1);
      g.fillCircle(x - r * 0.4, y - r * 0.45, Math.max(2, r * 0.18));
    }
  }
}

function giftRamp(b: Builder, course: Course) {
  const set = course.set as ChristmasSet;
  const rp = set.giftRamp;
  const road = course.surfaces[0];
  const g = b.add(b.chunkFor(rp.x0 + 10), b.scene.add.graphics());
  g.setDepth(7.51);
  const top: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < road.xs.length && road.xs[i] <= rp.x1 + 0.5; i += 1) if (road.xs[i] >= rp.x0) top.push(v(road.xs[i], road.ys[i]));
  const span = rp.x1 - rp.x0;
  const bottom = (x: number) => rp.y0 + ((rp.y1 + 6 - rp.y0) * (x - rp.x0)) / span;
  const face = [...top.map((p) => v(p.x, p.y + 3)), v(rp.x1, rp.y1 + 6), v(rp.x0, rp.y0)];
  g.fillStyle(RED, 1);
  g.fillPoints(face, true);
  g.fillStyle(0xffffff, 0.18);
  for (let x = rp.x0 + 14; x < rp.x1; x += 34) g.fillCircle(x, (heightAt(road, x) + bottom(x)) / 2, 5);
  for (const u of [0.42, 0.78]) {
    const x = rp.x0 + span * u;
    const ty = heightAt(road, x) + 3;
    const by = bottom(x);
    if (by - ty < 16) continue;
    g.fillStyle(HEX.ink, 1);
    g.fillRect(x - 11, ty, 22, by - ty);
    g.fillStyle(GOLD, 1);
    g.fillRect(x - 8, ty, 16, by - ty);
  }
  g.lineStyle(5, HEX.ink, 1);
  g.strokePoints(top, false);
  g.lineBetween(rp.x1, rp.lipY, rp.x1, rp.y1 + 6);
  const bx = rp.x0 + span * 0.42;
  const by = heightAt(road, bx) + LANE_OFFSETS[3] + 4;
  for (const dir of [-1, 1]) {
    g.fillStyle(HEX.ink, 1);
    g.fillEllipse(bx + dir * 18, by - 8, 38, 26);
    g.fillStyle(GOLD, 1);
    g.fillEllipse(bx + dir * 18, by - 8, 31, 19);
  }
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(bx, by - 6, 11);
  g.fillStyle(GOLD, 1);
  g.fillCircle(bx, by - 6, 7.5);
}

function sleighFront(b: Builder, course: Course) {
  const set = course.set as ChristmasSet;
  const float = course.surfaces[1];
  if (!float) return;
  const x = set.float.x1;
  const top = heightAt(float, x - 1);
  const floor = b.backY(x) + 6;
  const g = b.add(b.chunkFor(x), b.scene.add.graphics());
  g.setDepth(-5.48);
  const curl = new Phaser.Curves.CubicBezier(v(x - 10, top + 40), v(x + 70, top + 40), v(x + 80, top - 40), v(x + 34, top - 30));
  g.lineStyle(16, HEX.ink, 1);
  curl.draw(g, 24);
  g.lineStyle(9, GOLD, 1);
  curl.draw(g, 24);
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(x + 34, top - 30, 12);
  g.fillStyle(GOLD, 1);
  g.fillCircle(x + 34, top - 30, 7);
  const reins = new Phaser.Curves.QuadraticBezier(v(x + 40, top + 10), v(x + 180, floor - 40), v(x + 330, floor - 110));
  g.lineStyle(5, HEX.ink, 0.9);
  reins.draw(g, 20);
  g.lineStyle(2.5, GOLD, 1);
  reins.draw(g, 20);
  for (const [dx, key] of [[200, "x-rena-a"], [380, "x-rena-b"]] as const) {
    if (!b.scene.textures.exists(key)) continue;
    const r = placed(b, key, x + dx, 0.62, -5.6, "center", 6);
    const glow = b.add(b.chunkFor(x + dx), b.scene.add.image(r.img.x, r.img.y, key).setOrigin(r.img.originX, r.img.originY).setScale(r.img.scaleX * 1.04));
    glow.setDepth(-5.61).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.45).setTint(0xfff2b0);
  }
}

function choir(course: Course): XmasFan[] {
  const float = course.surfaces[1];
  if (!float) return [];
  const out: XmasFan[] = [];
  KIDS.slice(0, 3).forEach((name, i) => {
    const x = float.x0 + 380 + i * 130;
    out.push({ who: kid(name, 0.78), x, y: heightAt(float, x) - 22, depth: -5.58, jump: 10 });
  });
  return out;
}

function decorBox(b: Builder, course: Course) {
  const set = course.set as ChristmasSet;
  const x = set.baubles.x0 - 170;
  const y = b.backY(x) + 8;
  const g = b.add(b.chunkFor(x), b.scene.add.graphics());
  g.setDepth(-4.4);
  const lx = x - 110;
  for (const [w, color] of [[10, HEX.ink], [5, 0xc0c8d8]] as const) {
    g.lineStyle(w, color, 1);
    g.lineBetween(lx - 50, y, lx - 10, y - 230);
    g.lineBetween(lx + 30, y, lx - 10, y - 230);
  }
  for (let k = 1; k < 5; k += 1) {
    const t = k / 5;
    for (const [w, color] of [[7, HEX.ink], [3.5, 0xc0c8d8]] as const) {
      g.lineStyle(w, color, 1);
      g.lineBetween(lx - 50 + 40 * t, y - 230 * t, lx + 30 - 40 * t, y - 230 * t);
    }
  }
  g.fillStyle(HEX.ink, 1);
  g.fillPoints([v(x - 60, y + 2), v(x + 40, y + 2), v(x + 60, y - 56), v(x - 30, y - 74)], true);
  g.fillStyle(0xc98b4a, 1);
  g.fillPoints([v(x - 55, y - 2), v(x + 36, y - 2), v(x + 54, y - 52), v(x - 28, y - 68)], true);
  g.fillStyle(0xa86f38, 1);
  g.fillPoints([v(x + 54, y - 52), v(x + 82, y - 72), v(x + 66, y - 86), v(x + 36, y - 66)], true);
  const colors = [RED, GOLD, 0x3f7fe0, 0xff8fd0, GREEN];
  [[-20, -30, 12], [10, -40, 10], [38, -24, 11], [70, -6, 9], [96, -8, 12], [128, -6, 8]].forEach(([dx, dy, r], i) => {
    const bg = b.add(b.chunkFor(x), b.scene.add.graphics());
    bg.setDepth(-4.39);
    bg.setPosition(x + dx, y + dy);
    drawBauble(bg, r, colors[i % colors.length]);
  });
}

function foamMachine(b: Builder, course: Course) {
  const set = course.set as ChristmasSet;
  const x = set.machine + 40;
  const y = b.backY(x) + 8;
  const g = b.add(b.chunkFor(x), b.scene.add.graphics());
  g.setDepth(-4.4);
  g.fillStyle(HEX.ink, 1);
  g.fillRoundedRect(x - 54, y - 120, 108, 110, 12);
  g.fillStyle(0x5fb4ff, 1);
  g.fillRoundedRect(x - 49, y - 115, 98, 100, 9);
  g.fillStyle(0xffffff, 0.9);
  g.fillRoundedRect(x - 36, y - 102, 72, 34, 6);
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(x - 18, y - 85, 9);
  g.fillCircle(x + 18, y - 85, 9);
  g.fillStyle(0x5fb4ff, 1);
  g.fillCircle(x - 18, y - 85, 5);
  g.fillCircle(x + 18, y - 85, 5);
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x + 40, y - 132, 80, 22);
  g.fillStyle(0xc0c8d8, 1);
  g.fillRect(x + 44, y - 128, 74, 14);
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(x - 32, y - 6, 14);
  g.fillCircle(x + 32, y - 6, 14);
  g.fillStyle(0x3a3550, 1);
  g.fillCircle(x - 32, y - 6, 9);
  g.fillCircle(x + 32, y - 6, 9);
  for (let k = 0; k < 9; k += 1) {
    const bx = x + 124 + k * 26 + (k % 2) * 6;
    const byy = y - 124 + Math.sin(k * 1.3) * 16 + k * 6;
    const r = 9 + (k % 3) * 4;
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(bx, byy, r + 3);
    g.fillStyle(SNOW, 1);
    g.fillCircle(bx, byy, r);
  }
}

const SHADOW_W: Partial<Record<Obstacle["kind"], number>> = { crate: 120, cone: 70 };

function obstacleShadows(b: Builder, course: Course) {
  const road = course.surfaces[0];
  for (const o of course.obstacles) {
    const w = SHADOW_W[o.kind];
    if (!w || o.surface !== 0) continue;
    LANE_OFFSETS.forEach((lane, i) => {
      const k = i > 0 ? 0.96 : 1;
      const g = b.add(b.chunkFor(o.x), b.scene.add.graphics());
      g.setDepth(LANE_DEPTHS[i] - 0.02);
      g.fillStyle(HEX.ink, 0.3);
      g.fillEllipse(o.x, heightAt(road, o.x) + lane + 5, w * k, 15 * k);
    });
  }
}

export function drawChristmas(b: Builder, course: Course) {
  const road = course.surfaces[0];
  const float = course.surfaces[1];
  if (float) trailer(b, float, road);
  sleighFront(b, course);
  giftRamp(b, course);
  foamPatches(b, course);
  obstacleShadows(b, course);
}

export const HOUSE_SCALE = 0.72;
export const HOUSE_TINT = 0xcdd3f0;
const SEQUENCE = ["casa-pisca", "sobrado-escalador", "muro-natal", "casa-estrela", "sobrado-neve", "muro-natal", "casa-pisca", "casa-estrela", "sobrado-escalador", "muro-natal", "sobrado-neve"] as const;

export type Twinkle = { x: number; even: Phaser.GameObjects.Image; odd: Phaser.GameObjects.Image; phase: number };

export const TWINKLES = new WeakMap<Phaser.Scene, Twinkle[]>();

export const STREET_GAPS = new WeakMap<Phaser.Scene, [number, number][]>();

export function streetFans(b: Builder): XmasFan[] {
  const out: XmasFan[] = [];
  const kids = KIDS.map((k) => kid(k, 0.9));
  (STREET_GAPS.get(b.scene) ?? []).forEach(([g0, g1], i) => {
    if (g1 - g0 < 130 || i % 3 !== 2) return;
    out.push({ who: kids[i % kids.length], x: (g0 + g1) / 2, y: null, depth: -4.3, jump: 12 });
  });
  STREET_GAPS.delete(b.scene);
  return out;
}

const WARM = [0xffd36b, 0xffe9a8, 0xffb85a] as const;
const WHITE = [0xffffff, 0xeaf6ff, 0xfff6d8] as const;
const GOLDS = [0xffd23f, 0xffe48a, 0xffc93d] as const;

function paletteOf(line: LightLine) {
  return line.palette === "warm" ? WARM : line.palette === "white" ? WHITE : line.palette === "gold" ? GOLDS : BULBS;
}

function along(pts: readonly (readonly [number, number])[], gap: number) {
  const out: [number, number][] = [];
  let carry = gap / 2;
  for (let i = 0; i + 1 < pts.length; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    let d = carry;
    while (d < len) {
      const t = d / len;
      out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
      d += gap;
    }
    carry = d - len;
  }
  return out;
}

type LightsArt = { key: string; ox: number; oy: number };

const LIGHTS_ART = new Map<string, LightsArt>();

function lightsArt(scene: Phaser.Scene, spec: HouseSpec, k: number, variant: number): LightsArt {
  const key = `xl-${spec.name}-${variant}`;
  const cached = LIGHTS_ART.get(key);
  if (cached && scene.textures.exists(`${key}-w`)) return cached;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const line of spec.lines) for (const [x, y] of line.pts) {
    xs.push(x);
    ys.push(y);
  }
  for (const c of spec.cascades ?? []) {
    xs.push(c.x0, c.x1);
    ys.push(c.y, c.y + c.len);
  }
  for (const g of spec.glows) {
    xs.push(g.x, g.x + g.w);
    ys.push(g.y, g.y + g.h);
  }
  const pad = 26;
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.ceil((Math.max(...xs) - minX) * k + pad * 2);
  const height = Math.ceil((Math.max(...ys) - minY) * k + pad * 2);
  const ox = pad - minX * k;
  const oy = pad - minY * k;
  const at = (sx: number, sy: number) => v(ox + sx * k, oy + sy * k);
  const wire = scene.make.graphics({ x: 0, y: 0 }, false);
  const even = scene.make.graphics({ x: 0, y: 0 }, false);
  const odd = scene.make.graphics({ x: 0, y: 0 }, false);
  for (const glow of spec.glows) {
    const p = at(glow.x, glow.y);
    wire.fillStyle(0xffc96b, 0.18);
    wire.fillRect(p.x - 6, p.y - 6, glow.w * k + 12, glow.h * k + 12);
  }
  let n = variant * 3;
  for (const line of spec.lines) {
    const colors = paletteOf(line);
    const pts = line.pts.map(([sx, sy]) => at(sx, sy));
    wire.lineStyle(2.5, HEX.ink, 0.8);
    wire.strokePoints(pts, false);
    for (const [px, py] of along(pts.map((p) => [p.x, p.y] as const), line.gap * k)) {
      const color = colors[n % colors.length];
      const target = n % 2 === 0 ? even : odd;
      target.fillStyle(color, 0.22);
      target.fillCircle(px, py + 6, 15);
      target.fillStyle(color, 0.3);
      target.fillCircle(px, py + 6, 8);
      bulb(wire, px, py + 5, color, 6, 0);
      n += 1;
    }
  }
  for (const c of spec.cascades ?? []) {
    for (let sx = c.x0; sx <= c.x1; sx += c.gap) {
      const len = c.len * (0.65 + 0.35 * Math.abs(Math.sin(sx * 0.7)));
      const top = at(sx, c.y);
      wire.lineStyle(1.5, HEX.ink, 0.6);
      wire.lineBetween(top.x, top.y, top.x, top.y + len * k);
      for (let d = 8; d < len; d += 14) {
        const target = (n + Math.floor(d / 14)) % 2 === 0 ? even : odd;
        target.fillStyle(0xeaf6ff, 0.35);
        target.fillCircle(top.x, top.y + d * k, 6);
        wire.fillStyle(0xffffff, 1);
        wire.fillCircle(top.x, top.y + d * k, 2.6);
      }
      n += 1;
    }
  }
  for (const [g, suffix] of [[wire, "w"], [even, "e"], [odd, "o"]] as const) {
    if (scene.textures.exists(`${key}-${suffix}`)) scene.textures.remove(`${key}-${suffix}`);
    g.generateTexture(`${key}-${suffix}`, width, height);
    g.destroy();
  }
  const art = { key, ox, oy };
  LIGHTS_ART.set(key, art);
  return art;
}

function houseLights(b: Builder, spec: HouseSpec, x0: number, floor: number, k: number, depth: number, seed: number) {
  const art = lightsArt(b.scene, spec, k, seed % 2);
  const x = x0 - art.ox;
  const y = floor - spec.h * k - art.oy;
  const ch = b.chunkFor(x0 + (spec.w * k) / 2);
  b.add(ch, b.scene.add.image(x, y, `${art.key}-w`).setOrigin(0, 0).setDepth(depth + 0.01));
  const even = b.add(ch, b.scene.add.image(x, y, `${art.key}-e`).setOrigin(0, 0).setDepth(depth + 0.015).setBlendMode(Phaser.BlendModes.ADD));
  const odd = b.add(ch, b.scene.add.image(x, y, `${art.key}-o`).setOrigin(0, 0).setDepth(depth + 0.015).setBlendMode(Phaser.BlendModes.ADD));
  const list = TWINKLES.get(b.scene) ?? [];
  list.push({ x: x0 + (spec.w * k) / 2, even, odd, phase: seed * 0.7 });
  TWINKLES.set(b.scene, list);
}

function placeHouse(b: Builder, name: string, x: number, sign?: string) {
  const key = `x-${name}`;
  if (!b.scene.textures.exists(key)) return null;
  const spec = HOUSES.find((h) => h.name === name)!;
  const { img, w, y } = placed(b, key, x, HOUSE_SCALE, -20);
  img.setTint(HOUSE_TINT);
  houseLights(b, spec, x, y, HOUSE_SCALE, -20, Math.floor(x / 97));
  if (sign) {
    const label = b.add(b.chunkFor(x + w / 2), b.scene.add.text(x + SIGN_BOX.x * HOUSE_SCALE, y + (SIGN_BOX.y - spec.h) * HOUSE_SCALE, sign, { fontFamily: b.fonts.display, fontSize: "40px", color: "#c4352c" }));
    label.setOrigin(0.5).setDepth(-19.98);
    const room = SIGN_BOX.w * HOUSE_SCALE - 20;
    if (label.width > room) label.setScale(room / label.width);
  }
  return { w, y, spec };
}

function houseWidth(b: Builder, name: string) {
  const key = `x-${name}`;
  if (!b.scene.textures.exists(key)) return 300;
  const src = b.scene.textures.get(key).getSourceImage();
  return ((src.width || 300) / SAMPLE_RES - 88) * HOUSE_SCALE;
}

function houseRow(b: Builder, x0: number, x1: number, blocked: [number, number][]) {
  let x = x0;
  let i = 0;
  let seed = 1225;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const gaps: [number, number][] = [];
  while (x < x1) {
    const name = SEQUENCE[i % SEQUENCE.length];
    const w = houseWidth(b, name);
    const hit = blocked.find(([a, c]) => x + w + 30 > a && x - 30 < c);
    if (hit) {
      x = Math.max(x + 40, hit[1] + 40);
      continue;
    }
    placeHouse(b, name, x);
    b.taken.push([x - 10, x + w + 10]);
    const gap = 40 + Math.floor(rnd() * 120);
    gaps.push([x + w, x + w + gap]);
    x += w + gap;
    i += 1;
  }
  return gaps;
}

function prop(b: Builder, key: string, x: number, scale: number, depth: number) {
  if (!b.scene.textures.exists(key)) return null;
  const r = placed(b, key, x, scale, depth, "center", 6);
  r.img.setTint(HOUSE_TINT);
  return r;
}

const KID_H = 256 * (156 / 180);
const ADULT_H = 316 * 0.83 * 0.78;
const SEAT_H = 128;
const TABLE = { w: 560, h: 170, top: 64, scale: 0.72 } as const;
const TREE = { w: 420, scale: 0.72 } as const;
const FAIXA: SignSpec = { key: "x-faixa", scale: 0.8, w: 620, h: 520, text: { x: 310, y: 138, w: 430, h: 78, rot: 0, color: "#c4352c", wrap: 520 }, depth: -6.4 };

const kid = (name: (typeof KIDS)[number], scale = 1): Extra => ({ id: `xmas-${name}`, kind: "full", idle: `x-kid-${name}-idle`, cheer: `x-kid-${name}-cheer`, height: KID_H * scale });
const seat = (name: (typeof SEATS)[number]): Extra => ({ id: `xmas-seat-${name}`, kind: "bust", idle: `x-seat-${name}-idle`, cheer: `x-seat-${name}-cheer`, height: SEAT_H });
export const NOEL: Extra = { id: "xmas-noel", kind: "full", idle: "x-noel-a", cheer: "x-noel-b", height: ADULT_H };
const VOVO: Extra = { id: "xmas-vovo", kind: "full", idle: "x-vovo-panetone-a", cheer: "x-vovo-panetone-b", height: ADULT_H };

export type XmasFan = { who: Extra; x: number; y: number | null; depth: number; jump: number };

const PLAZA = { before: 1900, after: 1300 } as const;

export function plazaSpots(course: Course) {
  const f = course.finish;
  return { faixa: f - 1150, table: f - 620, tree: f + 560, noel: f - 250, vovo: f - 960 };
}

function finishPlaza(b: Builder, course: Course, copy: RaceCopy) {
  const at = plazaSpots(course);
  finishSign(b, FAIXA, at.faixa, copy.finishSigns.christmas);
  if (b.scene.textures.exists("x-mesa-ceia")) {
    const r = placed(b, "x-mesa-ceia", at.table, TABLE.scale, -6.28, "center", 6);
    r.img.setTint(HOUSE_TINT);
  }
  if (b.scene.textures.exists("x-arvore-pet")) {
    const r = placed(b, "x-arvore-pet", at.tree, TREE.scale, -6.6, "center", 6);
    r.img.setTint(HOUSE_TINT);
    const g = b.add(b.chunkFor(at.tree), b.scene.add.graphics());
    g.setDepth(-6.55).setBlendMode(Phaser.BlendModes.ADD);
    const top = r.y - 760 * TREE.scale;
    g.fillStyle(0xfff2b0, 0.22);
    g.fillCircle(at.tree, top + 50 * TREE.scale, 70);
    let n = 0;
    for (let row = 2; row < 12; row += 1) {
      const t = (row + 1) / 12;
      const y = top + (90 + t * 570) * TREE.scale - 18;
      const half = (24 + t * 170) * TREE.scale;
      for (let k = 0; k < 4 + row; k += 1) {
        const x = at.tree - half + ((k + 0.5) * half * 2) / (4 + row);
        g.fillStyle(BULBS[(n += 1) % BULBS.length], 0.4);
        g.fillCircle(x, y + Math.sin(k * 1.9 + row) * 6, 7);
      }
    }
  }
  b.taken.push([course.finish - PLAZA.before, course.finish + PLAZA.after]);
}

export function christmasFans(b: Builder, course: Course): XmasFan[] {
  const at = plazaSpots(course);
  const f = course.finish;
  const out: XmasFan[] = [...choir(course)];
  const table = TABLE.w * TABLE.scale;
  const floor = b.floorY(at.table - table / 2, at.table + table / 2) + 6;
  const top = floor - (TABLE.h - TABLE.top) * TABLE.scale;
  SEATS.forEach((name, i) => {
    const x = at.table - table / 2 + 46 + (i * (table - 92)) / (SEATS.length - 1);
    out.push({ who: seat(name), x, y: top + 22, depth: -6.32, jump: 6 });
  });
  out.push({ who: NOEL, x: at.noel, y: null, depth: -4.3, jump: 10 });
  out.push({ who: VOVO, x: at.vovo, y: null, depth: -4.3, jump: 8 });
  for (const [x, name] of [[f - 1700, "duende"], [f - 1560, "estrela"], [f + 880, "rena"], [f + 1010, "gorro"]] as const) out.push({ who: kid(name), x, y: null, depth: -4.2, jump: 14 });
  return out;
}

export function dressChristmas(b: Builder, course: Course, copy: RaceCopy) {
  const set = course.set as ChristmasSet;
  const bazar = houseWidth(b, "bazar");
  const bazarX = set.machine - bazar + 20;
  placeHouse(b, "bazar", bazarX, copy.christmas.shop);
  foamMachine(b, course);
  decorBox(b, course);
  finishPlaza(b, course, copy);
  const contest = course.start + 1050;
  finishSign(b, FAIXA, contest, copy.christmas.contest);
  const gaps = houseRow(b, course.start - 900, course.finish + 2400, [
    [bazarX - 40, bazarX + bazar + 260],
    [contest - 40, contest + 560],
    [set.baubles.x0 - 360, set.baubles.x0 + 120],
    [set.float.x0 - 260, set.float.x1 + 360],
    [course.finish - PLAZA.before, course.finish + PLAZA.after],
  ]);
  STREET_GAPS.set(b.scene, gaps);
  gaps.forEach(([g0, g1], i) => {
    const room = g1 - g0;
    const c = (g0 + g1) / 2;
    if (room > 120 && i % 3 === 0) prop(b, i % 2 ? "x-rena-b" : "x-rena-a", c, 0.5, -19.5);
    else if (room > 110 && i % 3 === 1) prop(b, "x-boneco-neve", c, 0.5, -19.5);
  });
}

const GIFT_COLORS: [number, number][] = [
  [RED, GOLD],
  [GREEN, 0xfff2f0],
  [0x4f7fe0, GOLD],
  [0xf28ac2, 0xffffff],
];

export function christmasObstacle(scene: Phaser.Scene, o: Obstacle): Phaser.GameObjects.GameObject | null {
  const g = scene.add.graphics();
  if (o.kind === "crate") {
    giftBox(g, 0, 2, 96, 66, RED, GOLD);
    return g;
  }
  if (o.kind === "cone") {
    const [body, ribbon] = GIFT_COLORS[1 + (Math.floor(o.x / 130) % 3)];
    giftBox(g, 0, 2, 50, 30, body, ribbon);
    return g;
  }
  if (o.kind === "melon" || o.kind === "orange") {
    const r = o.kind === "melon" ? 31 : 17;
    drawBauble(g, r, o.kind === "melon" ? (o.roll?.phase ? 0x3f7fe0 : RED) : GOLD);
    g.setY(-r + 2);
    return g;
  }
  if (o.kind === "line") {
    for (const [px, top, h] of [[-254, -260 - STREET, 262 + STREET], [254, -260, 262]] as const) {
      g.fillStyle(HEX.ink, 1);
      g.fillRect(px - 9, top - 4, 18, h + 4);
      g.fillStyle(0xd94a3f, 1);
      g.fillRect(px - 5, top, 10, h);
      g.fillStyle(0xffffff, 1);
      for (let y = top + 8; y < top + h - 10; y += 28) g.fillPoints([v(px - 5, y), v(px + 5, y - 8), v(px + 5, y + 2), v(px - 5, y + 10)], true);
      g.fillStyle(HEX.ink, 1);
      g.fillCircle(px, top - 10, 14);
      g.fillStyle(GOLD, 1);
      g.fillCircle(px, top - 10, 10);
    }
    const rope = new Phaser.Curves.QuadraticBezier(v(-254, -250 - STREET), v(0, 10), v(254, -250));
    lightString(g, rope, 12, 0, 9, 0.4);
    return g;
  }
  g.destroy();
  return null;
}


export const SANTA_ART = { h: 270, base: -150, reach: 72 } as const;

export function drawSanta(g: Phaser.GameObjects.Graphics, t: number) {
  const ink = HEX.ink;
  const skin = 0xf4c9a3;
  const puff = Math.sin(t * 2.2) * 3;
  g.fillStyle(ink, 1);
  g.fillRoundedRect(-44, -26, 88, 30, 8);
  g.fillStyle(0x4b5a78, 1);
  g.fillRoundedRect(-40, -22, 80, 22, 6);
  g.lineStyle(3, 0x8fa1c4, 1);
  for (let k = -28; k <= 28; k += 14) g.lineBetween(k, -18, k, -4);
  const body = (x: number, y: number, w: number, h: number, color: number) => {
    g.fillStyle(ink, 1);
    g.fillEllipse(x, y, w + 8, h + 8);
    g.fillStyle(color, 1);
    g.fillEllipse(x, y, w, h);
  };
  body(-74, -128 + puff, 46, 96, RED);
  body(74, -150 - puff, 46, 96, RED);
  body(-80, -86 + puff, 40, 26, SNOW);
  body(86, -194 - puff, 40, 26, SNOW);
  body(-82, -68 + puff, 34, 34, 0x2c2a3a);
  body(90, -214 - puff, 34, 34, 0x2c2a3a);
  body(0, -112, 150 + puff, 176, RED);
  g.fillStyle(0xffffff, 0.16);
  g.fillEllipse(-30, -140, 40, 110);
  body(0, -34, 156, 34, SNOW);
  g.fillStyle(ink, 1);
  g.fillRect(-74, -96, 148, 26);
  g.fillStyle(0x2c2a3a, 1);
  g.fillRect(-72, -93, 144, 20);
  g.fillStyle(ink, 1);
  g.fillRect(-17, -98, 34, 30);
  g.fillStyle(GOLD, 1);
  g.fillRect(-13, -94, 26, 22);
  g.fillStyle(0x2c2a3a, 1);
  g.fillRect(-6, -88, 12, 10);
  body(0, -196, 92, 88, skin);
  g.fillStyle(ink, 1);
  for (const [x, y, r] of [[-38, -178, 20], [-20, -160, 24], [0, -152, 26], [20, -160, 24], [38, -178, 20]] as const) g.fillCircle(x, y, r + 4);
  g.fillStyle(SNOW, 1);
  for (const [x, y, r] of [[-38, -178, 20], [-20, -160, 24], [0, -152, 26], [20, -160, 24], [38, -178, 20]] as const) g.fillCircle(x, y, r);
  g.fillStyle(ink, 1);
  g.fillEllipse(-16, -184, 34, 18);
  g.fillEllipse(16, -184, 34, 18);
  g.fillStyle(SNOW, 1);
  g.fillEllipse(-16, -184, 28, 13);
  g.fillEllipse(16, -184, 28, 13);
  g.fillStyle(ink, 1);
  g.fillCircle(0, -192, 11);
  g.fillStyle(0xe8826f, 1);
  g.fillCircle(0, -192, 8);
  g.fillStyle(ink, 1);
  g.fillEllipse(-18, -210, 9, 13);
  g.fillEllipse(18, -210, 9, 13);
  g.fillStyle(0xf29a90, 0.7);
  g.fillCircle(-30, -196, 9);
  g.fillCircle(30, -196, 9);
  g.fillStyle(ink, 1);
  g.fillPoints([v(-52, -226), v(52, -226), v(70, -282), v(10, -300)], true);
  g.fillStyle(RED, 1);
  g.fillPoints([v(-46, -230), v(46, -230), v(63, -280), v(12, -294)], true);
  body(0, -228, 112, 28, SNOW);
  body(74, -284, 30, 30, SNOW);
}

export function drawBauble(g: Phaser.GameObjects.Graphics, r: number, color: number) {
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(0, 0, r + 3);
  g.fillStyle(color, 1);
  g.fillCircle(0, 0, r);
  g.fillStyle(0x000000, 0.16);
  g.fillCircle(r * 0.18, r * 0.18, r * 0.82);
  g.fillStyle(color, 1);
  g.fillCircle(-r * 0.06, -r * 0.06, r * 0.78);
  g.fillStyle(0xffffff, 0.85);
  g.fillRect(-r, -r * 0.12, r * 2, r * 0.24);
  g.fillStyle(GOLD, 1);
  for (let k = -2; k <= 2; k += 1) g.fillCircle((k * r) / 2.6, 0, r * 0.1);
  g.fillStyle(HEX.ink, 1);
  g.fillRect(-r * 0.32, -r - r * 0.28, r * 0.64, r * 0.36);
  g.fillStyle(GOLD, 1);
  g.fillRect(-r * 0.26, -r - r * 0.24, r * 0.52, r * 0.26);
  g.lineStyle(Math.max(2, r * 0.08), HEX.ink, 1);
  g.strokeCircle(0, -r - r * 0.42, r * 0.16);
  g.fillStyle(0xffffff, 0.8);
  g.fillEllipse(-r * 0.38, -r * 0.42, r * 0.34, r * 0.22);
}
