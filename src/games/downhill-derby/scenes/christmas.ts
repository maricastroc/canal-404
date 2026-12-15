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
  ...["vovo", "vovozinho"].flatMap((k) => [`seat-${k}-idle`, `seat-${k}-cheer`]),
  "noel-a",
  "noel-b",
  "vovo-panetone-a",
  "vovo-panetone-b",
  "arvore-pet",
  "mesa-ceia",
  "faixa",
  "arvore-pinheiro",
  "arvore-arame",
  "cerca-bengala",
  "cadeira",
  ...["mae-aponta", "cantor", "cantora", "vovo-cachecol", "moca-presentes", "enrolado", "pendurando", "kid-boneco", "kid-bola", "cao-rena"].flatMap((n) => [`${n}-a`, `${n}-b`]),
  "seat-ranzinza-idle",
  "seat-ranzinza-cheer",
  ...["ana", "caio", "bia", "theo", "lia", "rafa", "malu", "davi", "nina", "joao", "luna", "pedro", "clara", "enzo", "jade", "gui", "isa", "leo", "sofia", "tomas", "mel", "vini", "dona-rosa", "seu-ze", "tati", "marcos", "carla", "jorge", "bea", "paulo", "seat-duda", "seat-kaue", "seat-lara", "seat-beto"].flatMap((n) => [`turma-${n}-a`, `turma-${n}-b`]),
];

export const XMAS_BG = { far: "x-bg-cidade", farLights: "x-bg-cidade-luzes", mid: "x-bg-telhados", midLights: "x-bg-telhados-luzes" } as const;

const FIGURES = /^(kid|seat|turma|noel|vovo-panetone|mae-aponta|cantor|cantora|vovo-cachecol|moca-presentes|enrolado|pendurando|cao-rena)-/;

export const CHRISTMAS_FILES: [string, string, number?][] = NAMES.map((n) => [`x-${n}`, n, FIGURES.test(n) ? 0.8 : undefined]);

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
  const top = (x: number) => heightAt(surface, x);
  const floor = (x: number) => Math.min(b.backY(x), heightAt(road, x) - STREET) + 6;
  const skirt = (x: number) => Math.max(top(x) + skirtTop + 8, Math.min(top(x) + 120, floor(x) - 52));
  const x0 = surface.x0;
  const x1 = surface.x1;
  const frame = b.add(b.chunkFor(x0 + 10), b.scene.add.graphics());
  frame.setDepth(-5.52);
  const beam: Phaser.Math.Vector2[] = [];
  const beamBottom: Phaser.Math.Vector2[] = [];
  for (let x = x0 + 30; x <= x1 - 40; x += 60) {
    beam.push(v(x, floor(x) - 58));
    beamBottom.push(v(x, floor(x) - 40));
  }
  frame.fillStyle(HEX.ink, 1);
  frame.fillPoints([...beam.map((p) => v(p.x, p.y - 4)), ...beamBottom.slice().reverse().map((p) => v(p.x, p.y + 4))], true);
  frame.fillStyle(0x4b4766, 1);
  frame.fillPoints([...beam, ...beamBottom.slice().reverse()], true);
  pieces(x0, x1, (a, c) => {
    const ch = b.chunkFor(a + 10);
    const xs: number[] = [];
    for (let x = a; x <= c; x += 30) xs.push(x);
    if (xs[xs.length - 1] !== c) xs.push(c);
    const body = b.add(ch, b.scene.add.graphics());
    body.setDepth(-5.5);
    body.fillStyle(HEX.ink, 1);
    body.fillPoints([...xs.map((x) => v(x, top(x) - 6)), ...xs.slice().reverse().map((x) => v(x, skirt(x) + 5))], true);
    body.fillStyle(RED, 1);
    body.fillPoints([...xs.map((x) => v(x, top(x) + skirtTop)), ...xs.slice().reverse().map((x) => v(x, skirt(x)))], true);
    for (let x = Math.ceil(a / 90) * 90; x < c - 30; x += 90) {
      const bottom = skirt(x + 40) - 12;
      if (bottom - (top(x) + skirtTop) < 18) continue;
      body.fillStyle(0xffffff, 0.92);
      body.fillPoints([v(x, top(x) + skirtTop), v(x + 22, top(x + 22) + skirtTop), v(x + 46, bottom), v(x + 24, bottom)], true);
    }
    body.fillStyle(GOLD, 1);
    body.fillPoints([...xs.map((x) => v(x, skirt(x) - 12)), ...xs.slice().reverse().map((x) => v(x, skirt(x)))], true);
    body.lineStyle(3, HEX.ink, 1);
    body.strokePoints(xs.map((x) => v(x, skirt(x) - 12)), false);
    body.fillStyle(SNOW, 1);
    body.fillPoints([...xs.map((x) => v(x, top(x))), ...xs.slice().reverse().map((x) => v(x, top(x) + skirtTop))], true);
    for (let x = Math.ceil(a / 40) * 40; x < c; x += 40) body.fillCircle(x + 20, top(x + 20) + skirtTop, 12);
    body.lineStyle(5, HEX.ink, 1);
    body.strokePoints(xs.map((x) => v(x, top(x))), false);
    for (let x = Math.ceil(a / 50) * 50 + 25; x < c; x += 50) {
      const y = top(x) + skirtTop + 4;
      body.fillStyle(BULBS[Math.floor(x / 50) % BULBS.length], 1);
      body.fillCircle(x, y, 5);
    }
  });
  const g = b.add(b.chunkFor(x0), b.scene.add.graphics());
  g.setDepth(-5.49);
  for (const wx of [x0 + 150, x0 + 232, x1 - 300, x1 - 218]) {
    const wy = floor(wx) - 30;
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(wx, wy, 31);
    g.fillStyle(0x3a3550, 1);
    g.fillCircle(wx, wy, 25);
    g.fillStyle(0xbfc4d6, 1);
    g.fillCircle(wx, wy, 10);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(wx, wy, 3.5);
  }
  for (const [ax, bx] of [[x0 + 106, x0 + 276], [x1 - 344, x1 - 174]] as const) {
    const ya = floor(ax) - 66;
    const yb = floor(bx) - 66;
    g.lineStyle(12, HEX.ink, 1);
    g.lineBetween(ax, ya, bx, yb);
    g.lineStyle(6, RED_DARK, 1);
    g.lineBetween(ax, ya, bx, yb);
  }
  const t0 = top(x0);
  const s0 = skirt(x0);
  g.fillStyle(HEX.ink, 1);
  g.fillRoundedRect(x0 - 22, t0 - 10, 40, s0 - t0 + 20, 10);
  g.fillStyle(RED, 1);
  g.fillRoundedRect(x0 - 17, t0 - 5, 30, s0 - t0 + 10, 8);
  g.fillStyle(SNOW, 1);
  g.fillRoundedRect(x0 - 17, t0 - 5, 30, 20, 8);
  for (const ly of [t0 + 36, s0 - 14]) {
    g.fillStyle(0xff3b30, 0.35);
    g.fillCircle(x0 - 4, ly, 15);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(x0 - 4, ly, 8);
    g.fillStyle(0xff4f43, 1);
    g.fillCircle(x0 - 4, ly, 5.5);
  }
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x0 - 30, s0 + 2, 70, 12);
  g.fillStyle(0x8a8fa8, 1);
  g.fillRect(x0 - 27, s0 + 5, 64, 6);
  for (let k = 0; k < 2; k += 1) {
    const ry = s0 + 26 + k * 18;
    g.lineStyle(5, HEX.ink, 1);
    g.lineBetween(x0 - 20, ry, x0 + 12, ry);
  }
  g.lineStyle(5, HEX.ink, 1);
  g.lineBetween(x0 - 20, s0 + 12, x0 - 20, s0 + 50);
  g.lineBetween(x0 + 12, s0 + 12, x0 + 12, s0 + 50);
}

function floatDeck(b: Builder, course: Course, copy: RaceCopy) {
  const float = course.surfaces[1];
  if (!float) return;
  const x0 = float.x0;
  const x1 = float.x1;
  const top = (x: number) => heightAt(float, x);
  const back = b.add(b.chunkFor(x0), b.scene.add.graphics());
  back.setDepth(-5.585);
  [[x0 + 40, 70, 56, RED, GOLD], [x0 + 118, 54, 74, GREEN, 0xfff2f0], [x0 + 70, 46, 40, 0x4f7fe0, GOLD], [x0 + 190, 44, 46, 0xf28ac2, 0xffffff]].forEach(([x, w, h, body, ribbon], i) => {
    const by = top(x) - 10 - (i === 2 ? 56 : 0);
    giftBox(back, x, by, w, h, body, ribbon);
  });
  const rail = b.add(b.chunkFor(x0 + 600), b.scene.add.graphics());
  rail.setDepth(-5.57);
  const posts: number[] = [];
  for (let x = x0 + 250; x < x1 - 120; x += 230) posts.push(x);
  for (let k = 0; k + 1 < posts.length; k += 1) {
    const pa = posts[k];
    const pb = posts[k + 1];
    const ya = top(pa) - 58;
    const yb = top(pb) - 58;
    const swag = new Phaser.Curves.QuadraticBezier(v(pa, ya), v((pa + pb) / 2, (ya + yb) / 2 + 26), v(pb, yb));
    rail.lineStyle(13, HEX.ink, 1);
    swag.draw(rail, 16);
    rail.lineStyle(8, GREEN, 1);
    swag.draw(rail, 16);
    const mid = swag.getPoint(0.5);
    rail.fillStyle(HEX.ink, 1);
    rail.fillCircle(mid.x, mid.y + 6, 9);
    rail.fillStyle(GOLD, 1);
    rail.fillCircle(mid.x, mid.y + 6, 6);
  }
  for (const x of posts) {
    const y = top(x) - 4;
    rail.fillStyle(HEX.ink, 1);
    rail.fillRoundedRect(x - 8, y - 74, 16, 76, 6);
    rail.fillStyle(0xffffff, 1);
    rail.fillRoundedRect(x - 5, y - 71, 10, 70, 4);
    rail.fillStyle(RED, 1);
    for (let s = y - 66; s < y - 6; s += 16) rail.fillPoints([v(x - 5, s), v(x + 5, s - 6), v(x + 5, s + 2), v(x - 5, s + 8)], true);
    rail.fillStyle(HEX.ink, 1);
    rail.fillCircle(x, y - 78, 9);
    rail.fillStyle(GOLD, 1);
    rail.fillCircle(x, y - 78, 6);
  }
  const bx = x0 + 980;
  const by = top(bx) - 8;
  const sign = b.add(b.chunkFor(bx), b.scene.add.graphics());
  sign.setDepth(-5.575);
  for (const px of [bx - 170, bx + 170]) {
    sign.fillStyle(HEX.ink, 1);
    sign.fillRect(px - 7, by - 150, 14, 150);
    sign.fillStyle(0xb06c3f, 1);
    sign.fillRect(px - 4, by - 148, 8, 148);
  }
  sign.fillStyle(HEX.ink, 1);
  sign.fillRoundedRect(bx - 196, by - 196, 392, 74, 14);
  sign.fillStyle(GOLD, 1);
  sign.fillRoundedRect(bx - 191, by - 191, 382, 64, 11);
  sign.fillStyle(0xfff8ea, 1);
  sign.fillRoundedRect(bx - 183, by - 183, 366, 48, 8);
  const label = b.add(b.chunkFor(bx), b.scene.add.text(bx, by - 159, copy.christmas.float, { fontFamily: b.fonts.display, fontSize: "30px", color: "#c4352c" }));
  label.setOrigin(0.5).setDepth(-5.574);
  if (label.width > 340) label.setScale(340 / label.width);
  const sx = x1 - 360;
  const sy = top(sx) - 8;
  const star = b.add(b.chunkFor(sx), b.scene.add.graphics());
  star.setDepth(-5.58);
  star.fillStyle(HEX.ink, 1);
  star.fillRect(sx - 6, sy - 190, 12, 190);
  star.fillStyle(0xc0c8d8, 1);
  star.fillRect(sx - 3, sy - 188, 6, 188);
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 46 : 20;
    pts.push(v(sx + Math.cos(a) * r, sy - 220 + Math.sin(a) * r));
  }
  star.fillStyle(0xfff2b0, 0.28);
  star.fillCircle(sx, sy - 220, 70);
  star.fillStyle(HEX.ink, 1);
  star.fillPoints(pts.map((p) => v(sx + (p.x - sx) * 1.16, sy - 220 + (p.y - sy + 220) * 1.16)), true);
  star.fillStyle(GOLD, 1);
  star.fillPoints(pts, true);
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
  const along = (lane: number) => {
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < road.xs.length && road.xs[i] <= rp.x1 + 0.5; i += 1) if (road.xs[i] >= rp.x0) pts.push(v(road.xs[i], road.ys[i] + lane));
    return pts;
  };
  const backLane = LANE_OFFSETS[3] - 8;
  const lid = b.add(b.chunkFor(rp.x0 + 10), b.scene.add.graphics());
  lid.setDepth(2.61);
  const backTop = along(backLane);
  const frontTop = along(0);
  lid.fillStyle(0xf4f0e6, 1);
  lid.fillPoints([...backTop, ...frontTop.slice().reverse()], true);
  lid.fillStyle(RED, 1);
  for (let k = 0; k < 5; k += 1) {
    const l0 = (backLane * k) / 5;
    const l1 = (backLane * (k + 0.5)) / 5;
    lid.fillPoints([...along(l0), ...along(l1).reverse()], true);
  }
  const mid = along(backLane * 0.5);
  lid.fillStyle(HEX.ink, 1);
  lid.fillPoints([...mid.map((p) => v(p.x, p.y - 9)), ...mid.slice().reverse().map((p) => v(p.x, p.y + 9))], true);
  lid.fillStyle(GOLD, 1);
  lid.fillPoints([...mid.map((p) => v(p.x, p.y - 6)), ...mid.slice().reverse().map((p) => v(p.x, p.y + 6))], true);
  lid.lineStyle(5, HEX.ink, 1);
  lid.strokePoints(backTop, false);
  lid.lineBetween(rp.x1, rp.lipY + backLane, rp.x1, rp.lipY);
  const g = b.add(b.chunkFor(rp.x0 + 10), b.scene.add.graphics());
  g.setDepth(7.51);
  const span = rp.x1 - rp.x0;
  const bottom = (x: number) => rp.y0 + ((rp.y1 + 6 - rp.y0) * (x - rp.x0)) / span;
  const boxes: [number, number, number, number][] = [
    [0, 0.42, GREEN, 0xfff2f0],
    [0.42, 0.74, RED, GOLD],
    [0.74, 1, 0x4f7fe0, GOLD],
  ];
  for (const [u0, u1, body, ribbon] of boxes) {
    const xa = rp.x0 + span * u0;
    const xb = rp.x0 + span * u1;
    const topPts = frontTop.filter((p) => p.x >= xa - 0.5 && p.x <= xb + 0.5).map((p) => v(p.x, p.y + 3));
    if (topPts.length < 2) continue;
    const poly = [...topPts, v(xb, bottom(xb)), v(xa, bottom(xa))];
    g.fillStyle(body, 1);
    g.fillPoints(poly, true);
    const rx = (xa + xb) / 2;
    const ty = heightAt(road, rx) + 3;
    const by = bottom(rx);
    if (by - ty > 14) {
      g.fillStyle(HEX.ink, 1);
      g.fillRect(rx - 10, ty, 20, by - ty);
      g.fillStyle(ribbon, 1);
      g.fillRect(rx - 7, ty, 14, by - ty);
    }
    g.lineStyle(4, HEX.ink, 1);
    g.lineBetween(xb, heightAt(road, Math.min(xb, rp.x1)) + 3, xb, bottom(xb));
  }
  g.lineStyle(5, HEX.ink, 1);
  g.strokePoints(frontTop, false);
  g.lineBetween(rp.x1, rp.lipY, rp.x1, rp.y1 + 6);
  const bx = rp.x1 - 34;
  const byy = heightAt(road, bx) + backLane - 2;
  const bow = b.add(b.chunkFor(bx), b.scene.add.graphics());
  bow.setDepth(2.62);
  for (const dir of [-1, 1]) {
    bow.fillStyle(HEX.ink, 1);
    bow.fillEllipse(bx + dir * 22, byy - 12, 46, 30);
    bow.fillStyle(GOLD, 1);
    bow.fillEllipse(bx + dir * 22, byy - 12, 38, 22);
  }
  bow.fillStyle(HEX.ink, 1);
  bow.fillCircle(bx, byy - 9, 13);
  bow.fillStyle(GOLD, 1);
  bow.fillCircle(bx, byy - 9, 9);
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

export type Twinkle = { x: number; even: Phaser.GameObjects.Image; odd: Phaser.GameObjects.Image; phase: number };

export const TWINKLES = new WeakMap<Phaser.Scene, Twinkle[]>();

export type Blinker = { x: number; even: Phaser.GameObjects.Graphics[]; odd: Phaser.GameObjects.Graphics[] };

export const BLINKERS = new WeakMap<Phaser.Scene, Blinker[]>();

export const BLINK_HZ = 5;

const STRING_BULBS = 11;
const STRING_WIRE = 0x3fbf6a;
const HALO_RINGS = [[3.6, 0.06], [3, 0.07], [2.4, 0.09], [1.8, 0.12], [1.3, 0.16]] as const;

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
  for (const net of spec.nets ?? []) {
    xs.push(net.x, net.x + net.w);
    ys.push(net.y, net.y + net.h);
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
  for (const net of spec.nets ?? []) {
    const p0 = at(net.x, net.y);
    const p1 = at(net.x + net.w, net.y + net.h);
    wire.lineStyle(1.2, HEX.ink, 0.5);
    for (let y = p0.y; y <= p1.y + 0.5; y += net.gap * k) wire.lineBetween(p0.x, y, p1.x, y);
    for (let x = p0.x; x <= p1.x + 0.5; x += net.gap * k) wire.lineBetween(x, p0.y, x, p1.y);
    let row = 0;
    for (let y = p0.y; y <= p1.y + 0.5; y += net.gap * k) {
      for (let x = p0.x + ((row % 2) * net.gap * k) / 2; x <= p1.x + 0.5; x += net.gap * k) {
        const color = BULBS[n % BULBS.length];
        const target = n % 2 === 0 ? even : odd;
        target.fillStyle(color, 0.35);
        target.fillCircle(x, y, 7);
        wire.fillStyle(color, 1);
        wire.fillCircle(x, y, 2.8);
        n += 1;
      }
      row += 1;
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

function prop(b: Builder, key: string, x: number, scale: number, depth: number) {
  if (!b.scene.textures.exists(key)) return null;
  const r = placed(b, key, x, scale, depth, "center", 6);
  r.img.setTint(HOUSE_TINT);
  return r;
}

const TABLE = { w: 560, h: 170, top: 64, scale: 0.72 } as const;
const TREE = { w: 420, scale: 0.72 } as const;
const FAIXA: SignSpec = { key: "x-faixa", scale: 0.8, w: 620, h: 520, text: { x: 310, y: 138, w: 430, h: 78, rot: 0, color: "#c4352c", wrap: 520 }, depth: -6.4 };

export const NOEL: Extra = { id: "xmas-noel", kind: "full", idle: "x-noel-a", cheer: "x-noel-b", height: 342 * 0.6475 };
const VOVO: Extra = { id: "xmas-vovo", kind: "full", idle: "x-vovo-panetone-a", cheer: "x-vovo-panetone-b", height: 342 * 0.6475 };

const PLAZA = { before: 1900, after: 1300 } as const;

export function plazaSpots(course: Course) {
  const f = course.finish;
  return { faixa: f - 1150, table: f - 620, tree: f + 560, noel: f - 250, vovo: f - 960 };
}

export type TreeSpot = { star: { x: number; y: number }; bulbs: { x: number; y: number; color: number; row: number }[] };

export const PLAZA_TREE = new WeakMap<Phaser.Scene, TreeSpot>();

function treeSpot(cx: number, base: number): TreeSpot {
  const top = base - 760 * TREE.scale;
  const bulbs: TreeSpot["bulbs"] = [];
  let n = 0;
  for (let row = 2; row < 12; row += 1) {
    const t = (row + 1) / 12;
    const y = top + (90 + t * 570) * TREE.scale - 18;
    const half = (24 + t * 170) * TREE.scale;
    for (let k = 0; k < 4 + row; k += 1) {
      const x = cx - half + ((k + 0.5) * half * 2) / (4 + row);
      bulbs.push({ x, y: y + Math.sin(k * 1.9 + row) * 6, color: BULBS[(n += 1) % BULBS.length], row });
    }
  }
  return { star: { x: cx, y: top + 50 * TREE.scale }, bulbs };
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
    const spot = treeSpot(at.tree, r.y);
    g.fillStyle(0xfff2b0, 0.22);
    g.fillCircle(spot.star.x, spot.star.y, 70);
    for (const bulb of spot.bulbs) {
      g.fillStyle(bulb.color, 0.4);
      g.fillCircle(bulb.x, bulb.y, 7);
    }
    PLAZA_TREE.set(b.scene, spot);
  }
  b.taken.push([course.finish - PLAZA.before, course.finish + PLAZA.after]);
}

export type Act = "hop" | "dance" | "bounce" | "wave" | "sway" | "frames" | "walk";

export type CrowdPerson = { who: Extra; x: number; y: number | null; depth: number; act: Act; lift: number; range: number };

export const CROWD = new WeakMap<Phaser.Scene, CrowdPerson[]>();

const UNIT = { kid: 0.675, adult: 0.6475, seat: 0.5 } as const;
const CROWD_H = { kid: 254 * UNIT.kid, adult: 318 * UNIT.adult, seat: 226 * UNIT.seat } as const;
const OLD_H = { kid: 275 * UNIT.kid, adult: 342 * UNIT.adult, seat: 256 * UNIT.seat, dog: 104 } as const;

const pair = (name: string, height: number): Extra => ({ id: `xmas-${name}`, kind: "full", idle: `x-${name}-a`, cheer: `x-${name}-b`, height });
const oldKid = (name: (typeof KIDS)[number]): Extra => ({ id: `xmas-${name}`, kind: "full", idle: `x-kid-${name}-idle`, cheer: `x-kid-${name}-cheer`, height: OLD_H.kid });
const oldSeat = (name: "vovo" | "vovozinho"): Extra => ({ id: `xmas-seat-${name}`, kind: "bust", idle: `x-seat-${name}-idle`, cheer: `x-seat-${name}-cheer`, height: OLD_H.seat });

type Member = { who: Extra; act: Act };

const turma = (id: string, kind: "kid" | "adult", act: Act): Member => ({ who: pair(`turma-${id}`, CROWD_H[kind]), act });

export const TURMA_KID_IDS = ["ana", "caio", "bia", "theo", "lia", "rafa", "malu", "davi", "nina", "joao", "luna", "pedro", "clara", "enzo", "jade", "gui", "isa", "leo", "sofia", "tomas", "mel", "vini"] as const;
export const TURMA_ADULT_IDS = ["dona-rosa", "seu-ze", "tati", "marcos", "carla", "jorge", "bea", "paulo"] as const;
export const TURMA_SEAT_IDS = ["duda", "kaue", "lara", "beto"] as const;

const KID_ACTS: Record<(typeof TURMA_KID_IDS)[number], Act> = { ana: "hop", caio: "wave", bia: "wave", theo: "bounce", lia: "bounce", rafa: "bounce", malu: "dance", davi: "hop", nina: "dance", joao: "hop", luna: "bounce", pedro: "wave", clara: "hop", enzo: "dance", jade: "wave", gui: "hop", isa: "bounce", leo: "wave", sofia: "hop", tomas: "wave", mel: "bounce", vini: "bounce" };
const ADULT_ACTS: Record<(typeof TURMA_ADULT_IDS)[number], Act> = { "dona-rosa": "sway", "seu-ze": "dance", tati: "frames", marcos: "hop", carla: "sway", jorge: "bounce", bea: "wave", paulo: "dance" };

const PLAZA_KIDS = ["gui", "sofia", "luna", "caio"] as const;
const CHOIR_KIDS = ["ana", "joao", "malu"] as const;

const SIGNATURE = {
  mae: { who: pair("mae-aponta", OLD_H.adult), act: "wave" as Act },
  cantor: { who: pair("cantor", OLD_H.adult), act: "sway" as Act },
  cantora: { who: pair("cantora", OLD_H.adult), act: "sway" as Act },
  vovo: { who: pair("vovo-cachecol", OLD_H.adult), act: "wave" as Act },
  moca: { who: pair("moca-presentes", OLD_H.adult), act: "walk" as Act },
  enrolado: { who: pair("enrolado", OLD_H.adult), act: "dance" as Act },
  pendurando: { who: pair("pendurando", OLD_H.adult), act: "frames" as Act },
  boneco: { who: { id: "xmas-boneco", kind: "full", idle: "x-kid-boneco-a", cheer: "x-kid-boneco-b", height: OLD_H.kid } as Extra, act: "dance" as Act },
  bola: { who: { id: "xmas-bola", kind: "full", idle: "x-kid-bola-a", cheer: "x-kid-bola-b", height: OLD_H.kid } as Extra, act: "hop" as Act },
  cao: { who: pair("cao-rena", OLD_H.dog), act: "hop" as Act },
  ranzinza: { who: { id: "xmas-ranzinza", kind: "bust", idle: "x-seat-ranzinza-idle", cheer: "x-seat-ranzinza-cheer", height: OLD_H.seat } as Extra, act: "frames" as Act },
};

function streetQueue(): Member[] {
  const kids: Member[] = [
    ...TURMA_KID_IDS.filter((id) => !(PLAZA_KIDS as readonly string[]).includes(id) && !(CHOIR_KIDS as readonly string[]).includes(id)).map((id) => turma(id, "kid", KID_ACTS[id])),
    ...KIDS.map((n) => ({ who: oldKid(n), act: "hop" as Act })),
  ];
  const adults = TURMA_ADULT_IDS.map((id) => turma(id, "adult", ADULT_ACTS[id]));
  const out: Member[] = [];
  let a = 0;
  kids.forEach((k, i) => {
    out.push(k);
    if (i % 3 === 1 && a < adults.length) out.push(adults[a++]);
  });
  while (a < adults.length) out.push(adults[a++]);
  return out;
}

type Cast = { queue: Member[]; used: Set<string>; rate: number; acc: number };

const PEOPLE_YARDS = new Set<Yard>(["familia", "vovo", "coral", "presentes", "bola", "cao", "ranzinza", "fantasia", "enrolado"]);

const YARD_SIGNATURES: Record<Yard, (keyof typeof SIGNATURE)[]> = { familia: ["mae"], vovo: ["vovo"], coral: ["cantor", "cantora"], presentes: ["moca"], bola: ["bola"], cao: ["cao"], ranzinza: ["ranzinza"], fantasia: ["boneco"], enrolado: ["enrolado"], arvore: [], arame: [], renas: [], boneco: [], cerca: [] };

const CASTS = new WeakMap<Phaser.Scene, Cast>();

function castOf(b: Builder) {
  let c = CASTS.get(b.scene);
  if (!c) {
    c = { queue: streetQueue(), used: new Set(), rate: 1, acc: 0 };
    CASTS.set(b.scene, c);
  }
  return c;
}

function crowd(b: Builder, list: CrowdPerson[]) {
  const all = CROWD.get(b.scene) ?? [];
  all.push(...list);
  CROWD.set(b.scene, all);
}

const at = (m: Member, x: number, depth = -4.3, lift = 0, y: number | null = null, range = 0): CrowdPerson => ({ who: m.who, act: m.act, x, y, depth, lift, range });

function signature(b: Builder, key: keyof typeof SIGNATURE) {
  const cast = castOf(b);
  if (cast.used.has(key)) return null;
  cast.used.add(key);
  return SIGNATURE[key];
}

function nextShare(b: Builder, max: number) {
  const cast = castOf(b);
  cast.acc += cast.rate;
  const take = Math.min(max, Math.floor(cast.acc));
  cast.acc -= take;
  return cast.queue.splice(0, take);
}

const PROP_YARDS = ["arvore", "renas", "cerca", "arame", "boneco"] as const;

export function christmasCrowd(b: Builder, course: Course): CrowdPerson[] {
  const spots = plazaSpots(course);
  const f = course.finish;
  const out: CrowdPerson[] = [];
  const float = course.surfaces[1];
  if (float) CHOIR_KIDS.forEach((id, i) => {
    const x = float.x0 + 380 + i * 130;
    out.push(at(turma(id, "kid", i === 1 ? "wave" : "bounce"), x, -5.58, 0, heightAt(float, x) - 2));
  });
  const table = TABLE.w * TABLE.scale;
  const floor = b.floorY(spots.table - table / 2, spots.table + table / 2) + 6;
  const top = floor - (TABLE.h - TABLE.top) * TABLE.scale;
  const seats: Extra[] = [...TURMA_SEAT_IDS.map((id) => pair(`turma-seat-${id}`, CROWD_H.seat)), oldSeat("vovo"), oldSeat("vovozinho")];
  const order = [0, 4, 1, 2, 5, 3];
  order.forEach((k, i) => {
    const x = spots.table - table / 2 + 46 + (i * (table - 92)) / (order.length - 1);
    out.push({ who: seats[k], act: "bounce", x, y: top + 22, depth: -6.32, lift: 0, range: 0 });
  });
  out.push(at({ who: NOEL, act: "wave" }, spots.noel));
  out.push(at({ who: VOVO, act: "sway" }, spots.vovo));
  PLAZA_KIDS.forEach((id, i) => out.push(at(turma(id, "kid", i % 2 ? "hop" : "dance"), [f - 1700, f - 1560, f + 880, f + 1010][i], -4.2)));
  out.push(...(CROWD.get(b.scene) ?? []));
  CROWD.delete(b.scene);
  CASTS.delete(b.scene);
  return out;
}

type Slot = { house: string } | { yard: Yard; w: number };

type Yard = "arvore" | "arame" | "renas" | "boneco" | "cerca" | "familia" | "vovo" | "coral" | "presentes" | "bola" | "cao" | "ranzinza" | "enrolado" | "fantasia";

const YARD_W: Record<Yard, number> = { arvore: 230, arame: 210, renas: 260, boneco: 170, cerca: 230, familia: 250, vovo: 170, coral: 300, presentes: 360, bola: 240, cao: 230, ranzinza: 200, enrolado: 220, fantasia: 230 };

const yard = (name: Yard): Slot => ({ yard: name, w: YARD_W[name] });
const house = (name: string): Slot => ({ house: name });

const PLAN_OPENING: Slot[] = [house("casa-pisca"), yard("familia"), house("predio"), house("casa-varanda"), yard("arvore"), house("sobrado-escalador"), yard("coral"), house("casa-estrela"), yard("renas")];
const PLAN_GIFTS: Slot[] = [house("casa-chamine"), yard("bola"), house("sobrado-neve"), yard("cerca"), house("casa-discreta"), yard("ranzinza"), house("casa-exagerada"), yard("vovo"), house("predio"), yard("presentes"), house("casa-varanda"), yard("arame"), house("casa-pisca"), yard("cao"), house("sobrado-escalador"), house("muro-natal")];
const PLAN_MIDDLE: Slot[] = [house("casa-estrela"), yard("arvore"), house("casa-chamine"), yard("familia"), house("sobrado-neve"), yard("renas"), house("predio"), yard("cao"), house("casa-varanda"), yard("fantasia"), house("muro-natal"), house("casa-pisca"), yard("boneco"), house("casa-estrela"), yard("presentes")];
const PLAN_LATE: Slot[] = [house("sobrado-escalador"), yard("fantasia"), house("casa-estrela"), yard("arame"), house("casa-chamine"), yard("bola"), house("predio"), yard("coral"), house("casa-varanda"), yard("vovo"), house("sobrado-neve"), yard("cerca"), house("casa-exagerada"), yard("familia"), house("casa-pisca")];

function dressYard(b: Builder, kind: Yard, x0: number, w: number) {
  const c = x0 + w / 2;
  const sig = (key: keyof typeof SIGNATURE) => signature(b, key);
  if (kind === "familia") {
    const m = sig("mae");
    if (m) return crowd(b, [at(m, c)]);
  } else if (kind === "vovo") {
    const m = sig("vovo");
    if (m) return crowd(b, [at(m, c)]);
  } else if (kind === "coral") {
    const a = sig("cantor");
    const z = sig("cantora");
    if (a && z) return crowd(b, [at(a, c - 62), at(z, c + 62, -4.32)]);
  } else if (kind === "presentes") {
    const m = sig("moca");
    if (m) return crowd(b, [at(m, c, -4.3, 0, null, w / 2 - 50)]);
  } else if (kind === "bola") {
    const m = sig("bola");
    if (m) return crowd(b, [at(m, c)]);
  } else if (kind === "cao") {
    const m = sig("cao");
    if (m) return crowd(b, [at(m, c, -4.28)]);
  } else if (kind === "ranzinza") {
    const m = sig("ranzinza");
    if (m && prop(b, "x-cadeira", c, 0.5, -4.35)) return crowd(b, [at(m, c + 2, -4.3, 16)]);
  } else if (kind === "fantasia") {
    const m = sig("boneco");
    if (m) return crowd(b, [at(m, c)]);
  } else if (kind === "enrolado") {
    const m = sig("enrolado");
    if (m) return crowd(b, [at(m, c - 30)]);
  }
  if (PEOPLE_YARDS.has(kind)) {
    const group = nextShare(b, w >= 240 ? 2 : 1);
    if (group.length) return crowd(b, group.map((m, i) => at(m, group.length === 1 ? c : c + (i === 0 ? -48 : 52), i ? -4.32 : -4.3)));
    kind = PROP_YARDS[Math.floor(x0 / 977) % PROP_YARDS.length];
  }
  if (kind === "arvore") prop(b, "x-arvore-pinheiro", c, 0.6, -19.5);
  else if (kind === "arame") {
    const r = prop(b, "x-arvore-arame", c, 0.66, -19.5);
    if (r) {
      const g = b.add(b.chunkFor(c), b.scene.add.graphics());
      g.setDepth(-19.49).setBlendMode(Phaser.BlendModes.ADD);
      const top = r.y - 260 * 0.66;
      for (let k = 0; k < 26; k += 1) {
        const t = ((k * 0.381) % 1) * 0.9 + 0.08;
        const y = top + t * 250 * 0.66;
        const half = t * 0.42 * 195 * 0.66;
        const x = c + Math.sin(k * 2.3) * half;
        g.fillStyle(BULBS[k % BULBS.length], 0.55);
        g.fillCircle(x, y, 5);
      }
    }
  } else if (kind === "renas") {
    prop(b, "x-rena-a", c - 60, 0.5, -19.5);
    prop(b, "x-rena-b", c + 60, 0.46, -19.5);
  } else if (kind === "boneco") prop(b, "x-boneco-neve", c, 0.5, -19.5);
  else if (kind === "cerca") prop(b, "x-cerca-bengala", c, 0.66, -19.5);
}

type Visit = (slot: Slot, x: number, w: number) => void;

function planRow(b: Builder, x0: number, x1: number, plan: readonly Slot[], blocked: [number, number][], phase = 0, visit?: Visit) {
  let x = x0;
  let i = phase;
  let guard = 0;
  while (x < x1 && guard < 400) {
    guard += 1;
    const slot = plan[i % plan.length];
    const w = "house" in slot ? houseWidth(b, slot.house) : slot.w;
    const hit = blocked.find(([a, c]) => x + w + 20 > a && x - 20 < c);
    if (hit) {
      x = Math.max(x + 40, hit[1] + 40);
      continue;
    }
    if (x + w > x1 + 200) break;
    if (visit) visit(slot, x, w);
    else {
      if ("house" in slot) placeHouse(b, slot.house, x);
      else dressYard(b, slot.yard, x, w);
      b.taken.push([x - 10, x + w + 10]);
    }
    x += w + ("house" in slot ? 34 + ((i * 37) % 50) : 20);
    i += 1;
  }
}

function swagArt(scene: Phaser.Scene) {
  const key = "xl-swag";
  if (scene.textures.exists(`${key}-w`)) return key;
  const W = 600;
  const H = 120;
  const curve = new Phaser.Curves.QuadraticBezier(v(6, 20), v(W / 2, 110), v(W - 6, 20));
  const wire = scene.make.graphics({ x: 0, y: 0 }, false);
  const even = scene.make.graphics({ x: 0, y: 0 }, false);
  const odd = scene.make.graphics({ x: 0, y: 0 }, false);
  wire.lineStyle(3, HEX.ink, 0.85);
  curve.draw(wire, 30);
  for (let k = 1; k < 16; k += 1) {
    const p = curve.getPoint(k / 16);
    const color = BULBS[k % BULBS.length];
    const glow = k % 2 === 0 ? even : odd;
    glow.fillStyle(color, 0.25);
    glow.fillCircle(p.x, p.y + 8, 15);
    glow.fillStyle(color, 0.35);
    glow.fillCircle(p.x, p.y + 8, 8);
    bulb(wire, p.x, p.y + 7, color, 6, 0);
  }
  for (const [g, suffix] of [[wire, "w"], [even, "e"], [odd, "o"]] as const) {
    g.generateTexture(`${key}-${suffix}`, W, H);
    g.destroy();
  }
  return key;
}

function poleArt(scene: Phaser.Scene) {
  const key = "xl-pole";
  if (scene.textures.exists(key)) return key;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(HEX.ink, 1);
  g.fillRect(16, 30, 16, 350);
  g.fillStyle(0x6b6890, 1);
  g.fillRect(20, 32, 8, 348);
  g.fillStyle(RED, 1);
  for (let y = 60; y < 360; y += 34) g.fillPoints([v(20, y), v(28, y - 8), v(28, y + 2), v(20, y + 10)], true);
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 20 : 9;
    pts.push(v(24 + Math.cos(a) * r, 26 + Math.sin(a) * r));
  }
  g.fillStyle(HEX.ink, 1);
  g.fillPoints(pts.map((p) => v(24 + (p.x - 24) * 1.25, 26 + (p.y - 26) * 1.25)), true);
  g.fillStyle(GOLD, 1);
  g.fillPoints(pts, true);
  g.generateTexture(key, 48, 384);
  g.destroy();
  return key;
}

function hangSwag(b: Builder, a: Phaser.Math.Vector2, c: Phaser.Math.Vector2, depth: number, phase: number) {
  const swag = swagArt(b.scene);
  const ang = Math.atan2(c.y - a.y, c.x - a.x);
  const len = Math.hypot(c.x - a.x, c.y - a.y);
  const ch = b.chunkFor((a.x + c.x) / 2);
  const place = (suffix: string, d: number) => b.add(ch, b.scene.add.image(a.x, a.y, `${swag}-${suffix}`).setOrigin(6 / 600, 20 / 120).setRotation(ang).setScale(len / 588, 1).setDepth(d));
  place("w", depth);
  const even = place("e", depth + 0.005).setBlendMode(Phaser.BlendModes.ADD);
  const odd = place("o", depth + 0.005).setBlendMode(Phaser.BlendModes.ADD);
  const list = TWINKLES.get(b.scene) ?? [];
  list.push({ x: (a.x + c.x) / 2, even, odd, phase });
  TWINKLES.set(b.scene, list);
}

const POLE_HOOK = 340;

function streetSwags(b: Builder, x0: number, x1: number) {
  const pole = poleArt(b.scene);
  const span = 600;
  const tops: Phaser.Math.Vector2[] = [];
  for (let x = x0; x <= x1; x += span) {
    const y = b.backY(x) + 10;
    b.add(b.chunkFor(x), b.scene.add.image(x, y, pole).setOrigin(0.5, 1).setDepth(-7.85));
    tops.push(v(x, y - POLE_HOOK));
  }
  for (let k = 0; k + 1 < tops.length; k += 1) hangSwag(b, tops[k], tops[k + 1], -7.84, k * 1.3);
}

const HANGER = { lift: 138, scale: 0.6475, feet: 278, left: [-50, -6], right: [48, 0] } as const;

function hangingLights(b: Builder, x: number) {
  const pend = signature(b, "pendurando");
  if (!pend) return;
  const pole = poleArt(b.scene);
  const feet = b.backY(x) + 8 - HANGER.lift;
  const hand = ([dx, dy]: readonly [number, number]) => v(x + dx * HANGER.scale, feet - (HANGER.feet - dy) * HANGER.scale);
  const right = hand(HANGER.right);
  const shrink = (b.backY(x + 42) + 10 - right.y) / POLE_HOOK;
  b.add(b.chunkFor(x + 42), b.scene.add.image(x + 42, b.backY(x + 42) + 10, pole).setOrigin(0.5, 1).setScale(shrink).setDepth(-4.405));
  const from = x - 600;
  const base = b.backY(from) + 10;
  b.add(b.chunkFor(from), b.scene.add.image(from, base, pole).setOrigin(0.5, 1).setDepth(-7.85));
  hangSwag(b, v(from, base - POLE_HOOK), hand(HANGER.left), -7.84, 0.6);
  crowd(b, [at(pend, x, -4.395, HANGER.lift)]);
}

export function dressChristmas(b: Builder, course: Course, copy: RaceCopy) {
  const set = course.set as ChristmasSet;
  const bazar = houseWidth(b, "bazar");
  const bazarX = set.machine - bazar + 20;
  placeHouse(b, "bazar", bazarX, copy.christmas.shop);
  floatDeck(b, course, copy);
  foamMachine(b, course);
  decorBox(b, course);
  finishPlaza(b, course, copy);
  const contest = course.start + 1050;
  finishSign(b, FAIXA, contest, copy.christmas.contest);
  const blocked: [number, number][] = [
    [bazarX - 40, bazarX + bazar + 260],
    [contest - 40, contest + 560],
    [set.santa - 470, set.santa + 160],
    [set.baubles.x0 - 360, set.baubles.x0 + 120],
    [set.float.x0 - 260, set.float.x1 + 360],
    [set.garland - 380, set.garland + 380],
    [course.finish - PLAZA.before, course.finish + PLAZA.after],
  ];
  const sections = (key: string) => course.sections.find((s) => s.key === key)?.x ?? 0;
  const rows: [number, number, readonly Slot[], number][] = [
    [course.start - 900, sections("gifts"), PLAN_OPENING, 0],
    [sections("gifts"), sections("baubles"), PLAN_GIFTS, 0],
    [sections("baubles"), sections("garland"), PLAN_MIDDLE, 2],
    [sections("garland"), course.finish + 2600, PLAN_LATE, 0],
  ];
  const seen = new Set<string>(["enrolado", "pendurando"]);
  let generic = 0;
  for (const [x0, x1, plan, phase] of rows)
    planRow(b, x0, x1, plan, blocked, phase, (slot) => {
      if ("house" in slot || !PEOPLE_YARDS.has(slot.yard)) return;
      const keys = YARD_SIGNATURES[slot.yard];
      if (keys.length && keys.every((k) => !seen.has(k))) keys.forEach((k) => seen.add(k));
      else generic += 1;
    });
  const cast = castOf(b);
  cast.rate = generic > 0 ? cast.queue.length / generic : 0;
  for (const [x0, x1, plan, phase] of rows) planRow(b, x0, x1, plan, blocked, phase);
  streetSwags(b, course.start - 600, sections("gifts") - 200);
  streetSwags(b, course.finish - 7200, course.finish - PLAZA.before - 100);
  hangingLights(b, set.baubles.x0 - 284);
  const tangled = signature(b, "enrolado");
  if (tangled) crowd(b, [at(tangled, set.garland - 460)]);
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
    g.destroy();
    return blinkingString(scene, o);
  }
  g.destroy();
  return null;
}

function shade(color: number, k: number) {
  return (Math.round(((color >> 16) & 255) * k) << 16) | (Math.round(((color >> 8) & 255) * k) << 8) | Math.round((color & 255) * k);
}

function blinkingString(scene: Phaser.Scene, o: Obstacle) {
  const poles = scene.add.graphics();
  for (const [px, top, h] of [[-254, -260 - STREET, 262 + STREET], [254, -260, 262]] as const) {
    poles.fillStyle(HEX.ink, 1);
    poles.fillRect(px - 9, top - 4, 18, h + 4);
    poles.fillStyle(0xd94a3f, 1);
    poles.fillRect(px - 5, top, 10, h);
    poles.fillStyle(0xffffff, 1);
    for (let y = top + 8; y < top + h - 10; y += 28) poles.fillPoints([v(px - 5, y), v(px + 5, y - 8), v(px + 5, y + 2), v(px - 5, y + 10)], true);
    poles.fillStyle(HEX.ink, 1);
    poles.fillCircle(px, top - 10, 14);
    poles.fillStyle(GOLD, 1);
    poles.fillCircle(px, top - 10, 10);
  }
  const rope = new Phaser.Curves.QuadraticBezier(v(-254, -250 - STREET), v(0, 10), v(254, -250));
  const halos = [scene.add.graphics(), scene.add.graphics()];
  const lit = [scene.add.graphics(), scene.add.graphics()];
  const wire = scene.add.graphics();
  for (const h of halos) h.setBlendMode(Phaser.BlendModes.ADD);
  wire.lineStyle(9, HEX.ink, 1);
  rope.draw(wire, 32);
  wire.lineStyle(4, STRING_WIRE, 1);
  rope.draw(wire, 32);
  const r = 12;
  for (let k = 1; k < STRING_BULBS; k += 1) {
    const p = rope.getPoint(k / STRING_BULBS);
    const y = p.y + r * 0.9;
    const color = BULBS[k % BULBS.length];
    const side = k % 2;
    for (const [size, alpha] of HALO_RINGS) {
      halos[side].fillStyle(color, alpha);
      halos[side].fillCircle(p.x, y + 2, r * size);
    }
    bulb(wire, p.x, y, shade(color, 0.58), r, 0);
    bulb(lit[side], p.x, y, color, r, 0);
  }
  const list = BLINKERS.get(scene) ?? [];
  list.push({ x: o.x, even: [halos[0], lit[0]], odd: [halos[1], lit[1]] });
  BLINKERS.set(scene, list);
  return scene.add.container(0, 0, [poles, ...halos, wire, ...lit]);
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
