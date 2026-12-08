import * as Phaser from "phaser";
import type { RaceCopy } from "../copy";
import type { Course, FeiraSet } from "../sim/course";
import { AWNING } from "../sim/feira";
import { heightAt, type Obstacle } from "../sim/track";
import type { Extra } from "./cast";
import { fillRound } from "@/games/kit/shapes";
import { fillOval, fillStrip } from "./tris";
import { drawFrontWall, facadeRow, finishSign, PAD, placed, poleLine, SAMPLE_RES, type SampleSpots, type SignSpec } from "./sample";
import { BACK_LANE, LANE_OFFSETS, STREET, type Builder } from "./terrain";
import type { Act } from "./christmas";
import { NEIGHBORS } from "./sample";
import { CSS, HEX } from "@/games/kit/colors";

const NAMES = [
  "banca-frutas",
  "banca-verduras",
  "banca-pastel",
  "banca-flores",
  "caixote",
  "caixote-laranja",
  "melancia",
  "laranja",
  "melancia-capacete",
  "carrinho-feira",
  "carrinho-tombado",
  "dona-cidinha-idle",
  "dona-cidinha-cheer",
  "pombo-a",
  "pombo-b",
  "pombo-voa-a",
  "pombo-voa-b",
  "caixotes-tombados",
  "banco-praca",
  "chafariz",
  "poste-praca",
  "sobrado-tecidos",
  "sobrado-calcados",
  "sobrado-utilidades",
  "farmacia",
  "bazar-a",
  "bazar-b",
  "igreja-matriz",
  "bg-centro",
  "cartaz",
];

const PEOPLE = ["feirante-banana", "feirante-abacaxi", "feirante-laranja", "feirante-flores", "feirante-verduras", "feirante-xepa", "moco-pastel", "menina-melancia", "menino-catavento", "menina-picole"].flatMap((p) => [`${p}-idle`, `${p}-cheer`]);

const FIGURE_RES = 1;

export const FEIRA_FILES: [string, string, number?][] = [...NAMES.map((n): [string, string, number?] => [`f-${n}`, n, n.startsWith("dona-cidinha") ? FIGURE_RES : undefined]), ...PEOPLE.map((n): [string, string, number?] => [`f-${n}`, n, FIGURE_RES])];

export const CIDINHA: Extra = { id: "cidinha", kind: "full", idle: "f-dona-cidinha-idle", cheer: "f-dona-cidinha-cheer", height: (158 * 296) / 258 };

const STALL_SCALE = 0.84;
const STALLS = ["banca-frutas", "banca-verduras", "banca-pastel", "banca-flores"] as const;
const MARKET_STREET = ["f-sobrado-tecidos", "f-bazar-a", "facade-mercadinho-pessego", "f-farmacia", "f-sobrado-calcados", "f-bazar-b", "facade-sobrado-rosa", "f-sobrado-utilidades"];

export type StreetStop = { x: number; vendor: boolean; trolley: boolean };

export function streetStops(course: Course): StreetStop[] {
  const set = course.set as FeiraSet;
  return [
    { x: course.start + 3600, vendor: true, trolley: false },
    { x: course.start + 8600, vendor: false, trolley: true },
    { x: set.market.x1 + 2400, vendor: true, trolley: false },
    { x: set.fruit[1].x1 + 2600, vendor: false, trolley: true },
  ];
}

const STALL_VENDOR = 205;

export type FeiraVendor = { who: Extra; x: number; act: Act; call: ((copy: RaceCopy) => string) | null };

export function feiraVendors(course: Course): FeiraVendor[] {
  const set = course.set as FeiraSet;
  const gaps = awningGaps(set);
  const [first, , second] = streetStops(course);
  return [
    { who: NEIGHBORS.abacaxi, x: first.x + STALL_VENDOR, act: "wave", call: (c) => c.feira.ahead },
    { who: NEIGHBORS.laranja, x: set.fruit[0].crate + 250, act: "bounce", call: (c) => c.vendorCalls[0] },
    { who: NEIGHBORS.banana, x: gaps[0][0] + 170, act: "sway", call: (c) => c.vendorCalls[2] },
    { who: NEIGHBORS.pastel, x: gaps[2][0] + 170, act: "hop", call: (c) => c.vendorCalls[1] },
    { who: NEIGHBORS.flores, x: gaps[3][0] + 170, act: "dance", call: null },
    { who: NEIGHBORS.verduras, x: gaps[5][0] + 170, act: "wave", call: (c) => c.vendorCalls[3] },
    { who: NEIGHBORS.xepa, x: second.x + STALL_VENDOR, act: "bounce", call: (c) => c.feira.soon },
  ];
}

const CLOTH: [number, number][] = [
  [HEX.sun, HEX.white],
  [HEX.mint, HEX.white],
  [HEX.tomato, HEX.white],
  [HEX.bubblegum, HEX.white],
  [HEX.sky, HEX.white],
];

function v(x: number, y: number) {
  return new Phaser.Math.Vector2(x, y);
}

export function feiraSet(course: Course) {
  return course.set?.kind === "feira" ? course.set : null;
}

export function awningGaps(set: FeiraSet) {
  const gaps: [number, number][] = [];
  for (let i = 0; i + 1 < set.awnings.length; i += 1) gaps.push([set.awnings[i] + AWNING.length, set.awnings[i + 1]]);
  return gaps;
}

export function dressFeira(b: Builder, course: Course, copy: RaceCopy): SampleSpots {
  const set = course.set as FeiraSet;
  const road = course.surfaces[0];
  const blocked: [number, number][] = [
    [course.start - 700, course.start + 900],
    [set.stairs.x0 - 200, set.stairs.x1 + 500],
    [set.plaza.x0 + 300, set.plaza.x1],
    ...set.fruit.map((f): [number, number] => [f.crate - 220, f.crate + 260]),
  ];
  for (const x0 of set.awnings) blocked.push([x0 - 40, x0 + AWNING.length + 40]);
  const gaps = awningGaps(set);
  facadeRow(b, road.x0 + 600, set.stairs.x0 - 200, blocked.filter(([a]) => a < set.market.x0 || a > set.market.x1).concat([[set.market.x0 - 100, set.market.x1 + 300]]), MARKET_STREET);
  facadeRow(b, set.market.x0 - 100, set.market.x1 + 300, [[set.crateRamp.x0 - 300, set.crateRamp.x1 + 100]], MARKET_STREET);
  poleLine(b, road.x0 + 1500, set.market.x0 - 200);
  poleLine(b, set.market.x1 + 400, set.stairs.x0 - 300);
  for (const tx of [course.start + 3000, course.start + 7800, set.market.x1 + 1400, set.stairs.x0 - 1500]) if (!blocked.some(([a, c]) => tx + 140 > a && tx - 140 < c)) placed(b, "s-ipe", tx, 0.72, -7.4, "center", 6);
  placed(b, "s-orelhao", course.start + 5200, 0.72, -7.3, "center", 6);
  placed(b, "s-lixeira", set.market.x1 + 900, 0.72, -7.2, "center", 6);
  for (const f of set.fruit) placed(b, "f-caixotes-tombados", f.crate, 0.62, -7, "center", 4);
  drawFrontWall(b, road.x0, road.x1);
  for (const stop of streetStops(course)) sidewalkStall(b, stop);
  bunting(b, course.start + 1500, set.fruit[0].x0 - 300);
  bunting(b, set.market.x0 + 600, set.market.x1 - 300);
  bunting(b, set.market.x1 + 600, set.market.x1 + 3300);
  bunting(b, set.fruit[1].x1 + 500, set.stairs.x0 - 1200);
  gate(b, set.market.x0 + 260, copy.feira.fair, HEX.mintDeep);
  closingTime(b, course, copy);
  stairsWall(b, course, set.stairs.x0 - 200, set.stairs.x1 + 600);
  plaza(b, course, set.plaza, copy);
  for (const [a, c] of gaps) b.taken.push([a + 40, c - 40]);
  return { neighbors: finishCrowd(b, course, copy), kite: null };
}

const CARTAZ: SignSpec = { key: "f-cartaz", scale: 0.8, w: 300, h: 400, text: { x: 152, y: 100, w: 206, h: 96, rot: -0.07, color: CSS.ink, wrap: 230 }, depth: -7.5 };
const CRATE_H = 60;

function finishCrowd(b: Builder, course: Course, copy: RaceCopy): SampleSpots["neighbors"] {
  const f = course.finish;
  finishSign(b, CARTAZ, f - 1190, copy.finishSigns.feira);
  const crate = (key: string, x: number) => placed(b, key, x, 0.8, -7.3, "center", 4);
  crate("f-caixote-laranja", f - 1045);
  crate("f-caixote", f - 945);
  crate("f-caixote-laranja", f - 845);
  crate("f-caixote", f - 745);
  for (const dx of [-30, 22]) {
    const mx = f - 945 + dx;
    const img = b.add(b.chunkFor(mx), b.scene.add.image(mx, b.floorY(mx - 30, mx + 30) + 2 - CRATE_H, "f-melancia"));
    const h = img.texture.getSourceImage().height || 108;
    img.setOrigin(0.5, 1 - (6 * SAMPLE_RES) / h).setScale(46 / (h - 12 * SAMPLE_RES)).setDepth(-7.29);
  }
  b.taken.push([f - 1210, f - 500]);
  return [
    { who: "catavento", x: f - 655, depth: -7.2, act: "hop" },
    { who: "picole", x: f - 565, depth: -7.2, act: "wave" },
    { who: "melancia", x: f - 745, depth: -7.25, lift: CRATE_H, act: "bounce" },
  ];
}

function sidewalkStall(b: Builder, stop: StreetStop) {
  const x = stop.x;
  const crate = (key: string, cx: number, scale: number, depth: number, lift = 0) => {
    const { img } = placed(b, key, cx, scale, depth, "center", 4);
    img.setY(img.y - lift);
    return img;
  };
  crate("f-caixote-laranja", x - 150, 0.78, -7.3);
  crate("f-caixote", x - 10, 0.8, -7.32);
  crate("f-caixote", x - 18, 0.8, -7.31, 62);
  crate("f-caixote-laranja", x + 120, 0.78, -7.3);
  const melons = stop.vendor ? 110 : 0;
  if (stop.trolley) {
    const tx = x + 290;
    const y = b.floorY(tx - 60, tx + 60) + 4;
    const img = b.add(b.chunkFor(tx), b.scene.add.image(tx, y, "f-carrinho-feira"));
    const h = img.texture.getSourceImage().height || 285;
    img.setOrigin(0.5, 1 - (10 * SAMPLE_RES) / h).setScale(108 / (h - 20 * SAMPLE_RES)).setDepth(-7.28);
  } else {
    for (const [dx, lift] of [[250, 0], [300, 0], [275, 38]] as const) {
      const mx = x + dx + melons;
      const img = b.add(b.chunkFor(mx), b.scene.add.image(mx, b.floorY(mx - 30, mx + 30) + 2 - lift, "f-melancia"));
      const h = img.texture.getSourceImage().height || 108;
      img.setOrigin(0.5, 1 - (6 * SAMPLE_RES) / h).setScale(46 / (h - 12 * SAMPLE_RES)).setDepth(-7.29);
    }
  }
  b.taken.push([x - 240, x + 360 + melons]);
}

function closingTime(b: Builder, course: Course, copy: RaceCopy) {
  const set = course.set as FeiraSet;
  const fruit = set.fruit[1];
  const start = course.sections.find((s) => s.key === "descent2")?.x ?? fruit.x0 - 900;
  gate(b, start + 260, copy.feira.sale, HEX.tomato);
  bunting(b, start + 700, fruit.x1);
  STALLS.forEach((key, i) => {
    if (i === 2) return;
    const x = fruit.x0 + 520 + i * 1050;
    const { w } = placed(b, `f-${key}`, x, STALL_SCALE * 0.92, -12.2);
    b.taken.push([x - 20, x + w + 20]);
  });
}

function bunting(b: Builder, from: number, to: number) {
  const colors = [HEX.tomato, HEX.sun, HEX.mint, HEX.bubblegum, HEX.sky, HEX.lime];
  for (let x = from; x < to; x += 900) {
    const x1 = x + 900;
    const y0 = b.backY(x) - 330;
    const y1 = b.backY(x1) - 330;
    const g = b.add(b.chunkFor(x + 450), b.scene.add.graphics());
    g.setDepth(-11);
    const curve = new Phaser.Curves.QuadraticBezier(v(x, y0), v(x + 450, (y0 + y1) / 2 + 70), v(x1, y1));
    g.lineStyle(3, HEX.ink, 0.8);
    curve.draw(g, 24);
    for (let k = 1; k < 14; k += 1) {
      const p = curve.getPoint(k / 14);
      g.fillStyle(HEX.ink, 1);
      g.fillTriangle(p.x - 17, p.y - 2, p.x + 17, p.y - 2, p.x, p.y + 34);
      g.fillStyle(colors[(k + Math.floor(x / 900)) % colors.length], 1);
      g.fillTriangle(p.x - 12, p.y + 1, p.x + 12, p.y + 1, p.x, p.y + 27);
    }
  }
}

function gate(b: Builder, x: number, text: string, color: number) {
  const c = b.chunkFor(x);
  const y = b.backY(x);
  const label = b.add(c, b.scene.add.text(x, y - 330, text, { fontFamily: b.fonts.display, fontSize: "40px", color: CSS.paper, stroke: CSS.ink, strokeThickness: 9 }));
  label.setOrigin(0.5).setDepth(-10.9);
  const w = label.width + 70;
  const g = b.add(c, b.scene.add.graphics());
  g.setDepth(-11);
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x - w / 2 + 10, y - 330, 14, 334);
  g.fillRect(x + w / 2 - 24, y - 330, 14, 334);
  g.fillRoundedRect(x - w / 2 - 6, y - 368, w + 12, 76, 14);
  g.fillStyle(color, 1);
  g.fillRoundedRect(x - w / 2, y - 362, w, 64, 10);
  b.taken.push([x - w / 2 - 20, x + w / 2 + 20]);
}

export type StairStyle = "feira" | "morro";

const MORRO_PAINT = [0xf7a1c6, 0xffd97a, 0x9fe3d4, 0x9fd0f0, 0xffb27a, 0xcbbcf5];

export function stairsWall(b: Builder, course: Course, x0: number, x1: number, style: StairStyle = "feira") {
  const morro = style === "morro";
  const road = course.surfaces[0];
  const g = b.add(b.chunkFor((x0 + x1) / 2), b.scene.add.graphics());
  g.setDepth(-8);
  const top = (x: number) => heightAt(road, x) - STREET - 24;
  const pts: Phaser.Math.Vector2[] = [];
  for (let x = x0; x <= x1; x += 90) pts.push(v(x, top(x) - 120));
  const base: Phaser.Math.Vector2[] = [];
  for (let x = x1; x >= x0; x -= 90) base.push(v(x, top(x) + 8));
  const under = base.slice().reverse();
  g.fillStyle(HEX.ink, 1);
  fillStrip(g, pts.map((p) => v(p.x, p.y - 6)), under);
  g.fillStyle(morro ? 0xd9d1e3 : 0xe7d5b8, 1);
  fillStrip(g, pts, under);
  if (morro) {
    for (let x = x0 + 250; x < x1 - 160; x += 260) {
      const w = 120 + ((x * 7) % 50);
      const color = MORRO_PAINT[Math.floor(x / 260) % MORRO_PAINT.length];
      g.fillStyle(color, 1);
      fillStrip(g, [v(x - w / 2, top(x - w / 2) - 96), v(x + w / 2, top(x + w / 2) - 96)], [v(x - w / 2, top(x - w / 2) - 8), v(x + w / 2, top(x + w / 2) - 8)]);
    }
  }
  g.lineStyle(3, morro ? 0xbcb1cc : 0xc9ad7a, 1);
  for (let row = 1; row < 4; row += 1) {
    g.beginPath();
    pts.forEach((p, k) => (k === 0 ? g.moveTo(p.x, p.y + row * 32) : g.lineTo(p.x, p.y + row * 32)));
    g.strokePath();
  }
  g.fillStyle(morro ? 0xc9bfd8 : 0xd4bf98, 1);
  fillStrip(g, pts.map((p) => v(p.x, p.y - 4)), pts.map((p) => v(p.x, p.y + 12)));
  g.lineStyle(5, HEX.ink, 1);
  g.strokePoints(pts.map((p) => v(p.x, p.y - 4)), false);
  for (let x = x0 + 120; x < x1 - 60; x += 260) {
    const y = top(x) - 124;
    if (morro) {
      g.fillStyle(HEX.ink, 1);
      fillRound(g, x - 26, y - 6, 52, 36, 6);
      g.fillStyle(0xe6e9ef, 1);
      fillRound(g, x - 21, y - 1, 42, 26, 3);
      g.fillStyle(MORRO_PAINT[Math.floor(x / 260 + 2) % MORRO_PAINT.length], 1);
      g.fillRect(x - 21, y + 6, 42, 10);
    } else {
      g.fillStyle(HEX.ink, 1);
      fillRound(g, x - 34, y - 6, 68, 34, 6);
      g.fillStyle(HEX.tangerine, 1);
      fillRound(g, x - 29, y - 1, 58, 24, 4);
    }
    for (let k = 0; k < 4; k += 1) {
      g.fillStyle(HEX.ink, 1);
      fillOval(g, x - 21 + k * 14, y - 12 - (k % 2) * 8, 26, 26, 14);
      g.fillStyle(k % 2 ? HEX.leaf : HEX.leafDeep, 1);
      fillOval(g, x - 21 + k * 14, y - 12 - (k % 2) * 8, 18, 18, 12);
    }
    g.fillStyle(HEX.ink, 1);
    fillOval(g, x - 6, y - 26, 14, 14, 10);
    g.fillStyle([HEX.bubblegum, HEX.sun, HEX.tomato][Math.floor(x / 260) % 3], 1);
    fillOval(g, x - 6, y - 26, 8, 8, 8);
  }
  b.taken.push([x0, x1]);
}

export function plaza(b: Builder, course: Course, area: { x0: number; x1: number }, copy: RaceCopy) {
  const road = course.surfaces[0];
  const x0 = area.x0;
  const x1 = area.x1;
  for (let c0 = x0; c0 < x1; c0 += 1800) {
    const c1 = Math.min(x1, c0 + 1800);
    const g = b.add(b.chunkFor(c0 + 10), b.scene.add.graphics());
    g.setDepth(0.4);
    g.lineStyle(5, HEX.ink, 0.22);
    for (let row = 0; row < 3; row += 1) {
      g.beginPath();
      for (let x = c0; x <= c1; x += 55) {
        const y = heightAt(road, x) - 22 - row * 40 + Math.sin(x / 70 + row) * 9;
        if (x === c0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
  }
  const fountain = x0 + 1900;
  placed(b, "f-chafariz", fountain, 0.9, -9, "center", 6);
  b.taken.push([fountain - 190, fountain + 190]);
  const church = course.finish + 950;
  placed(b, "f-igreja-matriz", church, 0.74, -20.5, "center", 6);
  b.taken.push([church - 200, church + 200]);
  for (const bx of [x0 + 1200, course.finish + 1750]) {
    placed(b, "f-banco-praca", bx, 0.8, -7.6, "center", 6);
    b.taken.push([bx - 130, bx + 130]);
  }
  for (const lx of [x0 + 820, fountain - 420, fountain + 1150, course.finish + 1500]) {
    placed(b, "f-poste-praca", lx, 0.9, -7.8, "center", 6);
    b.taken.push([lx - 50, lx + 50]);
  }
  for (const tx of [x0 + 2700, course.finish + 2200]) placed(b, "s-ipe", tx, 0.72, -9.5, "center", 6);
  const signX = x0 + 450;
  const c = b.chunkFor(signX);
  const y = b.backY(signX);
  const label = b.add(c, b.scene.add.text(signX, y - 220, copy.feira.plaza, { fontFamily: b.fonts.display, fontSize: "26px", color: CSS.paper }));
  label.setOrigin(0.5).setDepth(-6.9);
  const pg = b.add(c, b.scene.add.graphics());
  pg.setDepth(-7);
  const w = label.width + 32;
  pg.fillStyle(HEX.ink, 1);
  pg.fillRect(signX - 7, y - 200, 14, 204);
  pg.fillRoundedRect(signX - w / 2 - 5, y - 247, w + 10, 54, 8);
  pg.fillStyle(HEX.skyDeep, 1);
  pg.fillRoundedRect(signX - w / 2, y - 242, w, 44, 6);
  b.taken.push([signX - w / 2 - 20, signX + w / 2 + 20]);
}

export function drawFeira(b: Builder, course: Course, copy: RaceCopy) {
  const set = course.set as FeiraSet;
  const road = course.surfaces[0];
  set.awnings.forEach((x0, i) => {
    const surface = course.surfaces[1 + i];
    const stallKey = `f-${STALLS[i % STALLS.length]}`;
    const tex = b.scene.textures.get(stallKey).getSourceImage();
    const stallW = ((tex.width || 600) / SAMPLE_RES - (PAD + 36) * 2) * STALL_SCALE;
    const sx = x0 + (AWNING.length - stallW) / 2;
    const stall = placed(b, stallKey, sx, STALL_SCALE, -12.2);
    stall.img.setTint(STALL_SHADE);
    awning(b, course, surface, CLOTH[i % CLOTH.length], { x0: sx, x1: sx + stallW, counter: stall.y - STALL_COUNTER * STALL_SCALE });
    const text = [copy.feira.fruit, copy.feira.greens, copy.feira.pastel, copy.feira.flowers][i % 4];
    const cx = x0 + AWNING.length / 2;
    const top = heightAt(surface, cx) + BACK_LANE;
    const c = b.chunkFor(cx);
    const label = b.add(c, b.scene.add.text(cx, top - 38, text, { fontFamily: b.fonts.display, fontSize: "26px", color: CSS.tomato }));
    label.setOrigin(0.5).setDepth(2.52);
    const g = b.add(c, b.scene.add.graphics());
    g.setDepth(2.51);
    const w = label.width + 30;
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(cx - w / 2 - 5, top - 64, w + 10, 52, 8);
    g.fillStyle(HEX.white, 1);
    g.fillRoundedRect(cx - w / 2, top - 59, w, 42, 6);
    g.fillRect(cx - w / 2 + 16, top - 18, 8, 16);
    g.fillRect(cx + w / 2 - 24, top - 18, 8, 16);
  });
  stairs(b, course);
  rails(b, course, set);
  const crateRamp = set.crateRamp;
  for (const [dx, dy, s] of [[-170, 0, 0.9], [-90, 0, 0.9], [-130, -72, 0.9]] as const) {
    const cx = crateRamp.x0 + dx;
    const img = b.add(b.chunkFor(cx), b.scene.add.image(cx, heightAt(road, cx) + BACK_LANE - 10 + dy, "f-caixote"));
    const src = img.texture.getSourceImage();
    img.setOrigin(0.5, 1 - (PAD * SAMPLE_RES) / (src.height || 100)).setScale(s / SAMPLE_RES).setDepth(2.4);
  }
}

const STALL_COUNTER = 104;
const POLE_INSET = 18;
const STALL_SHADE = 0xe4dff0;
const STRIPE = 45;
const VALANCE = 18;

type StallFrame = { x0: number; x1: number; counter: number };

function shade(color: number, amount: number) {
  return Phaser.Display.Color.IntegerToColor(color).darken(amount).color;
}

function awning(b: Builder, course: Course, s: Course["surfaces"][number], cloth: [number, number], frame: StallFrame) {
  const road = course.surfaces[0];
  const c = b.chunkFor((s.x0 + s.x1) / 2);
  const front = (x: number) => heightAt(s, x);
  const back = (x: number) => heightAt(s, x) + BACK_LANE;
  const xs: number[] = [];
  for (let x = s.x0; x <= s.x1 + 0.5; x += 30) xs.push(Math.min(x, s.x1));

  const shadow = b.add(c, b.scene.add.graphics());
  shadow.setDepth(0.72);
  shadow.fillStyle(HEX.ink, 0.13);
  const sx0 = s.x0 + 50;
  const sx1 = s.x1 + 50;
  const lane = (x: number, l: number) => v(x, heightAt(road, x) + l);
  const ground: Phaser.Math.Vector2[] = [];
  for (let x = sx0; x <= sx1 + 0.5; x += 30) ground.push(lane(Math.min(x, sx1), BACK_LANE + 6));
  for (let x = sx1; x >= sx0 - 0.5; x -= 30) ground.push(lane(Math.max(x, sx0), -4));
  shadow.fillPoints(ground, true);

  const frameG = b.add(c, b.scene.add.graphics());
  frameG.setDepth(-12.15);
  frameG.fillStyle(HEX.ink, 0.2);
  const shadeTop = (x: number) => front(x) + VALANCE - 4;
  frameG.fillPoints([v(frame.x0, shadeTop(frame.x0)), v(frame.x1, shadeTop(frame.x1)), v(frame.x1, Math.max(shadeTop(frame.x1), frame.counter)), v(frame.x0, Math.max(shadeTop(frame.x0) + 44, frame.counter))], true);
  for (const px of [s.x0 + POLE_INSET, s.x1 - POLE_INSET]) {
    const top = back(px);
    const foot = b.floorY(px - 10, px + 10) + 4;
    frameG.fillStyle(HEX.ink, 1);
    frameG.fillRect(px - 8, top, 16, foot - top);
    frameG.fillRoundedRect(px - 15, foot - 9, 30, 13, 4);
    frameG.fillStyle(HEX.steel, 1);
    frameG.fillRect(px - 4, top, 8, foot - top - 6);
    frameG.fillRoundedRect(px - 11, foot - 5, 22, 5, 2);
    frameG.fillStyle(0xffffff, 0.45);
    frameG.fillRect(px - 3, top, 2, foot - top - 8);
  }

  const g = b.add(c, b.scene.add.graphics());
  g.setDepth(2.5);
  const stripes: [number, number, number][] = [];
  for (let x = s.x0, k = 0; x < s.x1 - 1; x += STRIPE, k += 1) stripes.push([x, Math.min(s.x1, x + STRIPE), cloth[k % 2]]);
  const scallop = (xa: number, xb: number, drop: number, grow = 0) => {
    const pts: Phaser.Math.Vector2[] = [];
    for (let t = 0; t <= 8; t += 1) {
      const x = xa + ((xb - xa) * t) / 8;
      pts.push(v(x, front(x) + VALANCE * 0.55 + Math.sin((Math.PI * t) / 8) * drop + grow));
    }
    return pts;
  };

  g.fillStyle(HEX.ink, 1);
  for (const [xa, xb] of stripes) g.fillPoints([v(xa - 2, back(xa) - 4), v(xb + 2, back(xb) - 4), v(xb + 2, front(xb)), ...scallop(xa - 2, xb + 2, VALANCE * 0.5 + 2, 3).reverse()], true);

  for (const [xa, xb, color] of stripes) {
    g.fillStyle(color, 1);
    g.fillPoints([v(xa, back(xa)), v(xb, back(xb)), v(xb, front(xb)), v(xa, front(xa))], true);
    g.fillStyle(shade(color, 14), 1);
    g.fillPoints([v(xa, front(xa)), v(xb, front(xb)), ...scallop(xa, xb, VALANCE * 0.5).reverse()], true);
  }

  const backLine = xs.map((x) => v(x, back(x)));
  g.fillStyle(HEX.ink, 0.14);
  g.fillPoints([...backLine, ...backLine.slice().reverse().map((p) => v(p.x, p.y + 34))], true);
  g.fillStyle(HEX.ink, 0.07);
  g.fillPoints([...backLine.map((p) => v(p.x, p.y + 34)), ...backLine.slice().reverse().map((p) => v(p.x, p.y + 70))], true);
  g.fillStyle(0xffffff, 0.22);
  g.fillPoints([...xs.map((x) => v(x, front(x) - 16)), ...xs.slice().reverse().map((x) => v(x, front(x) - 4))], true);

  g.lineStyle(3, HEX.ink, 0.55);
  g.beginPath();
  for (const [xa] of stripes.slice(1)) {
    g.moveTo(xa, back(xa));
    g.lineTo(xa, front(xa));
  }
  g.strokePath();
  g.lineStyle(4, HEX.ink, 1);
  for (const [xa, xb] of stripes) g.strokePoints(scallop(xa, xb, VALANCE * 0.5), false);
  g.beginPath();
  for (const [xa] of [...stripes.slice(1), [s.x1, s.x1, 0] as [number, number, number]]) {
    g.moveTo(xa, front(xa));
    g.lineTo(xa, front(xa) + VALANCE * 0.55);
  }
  g.strokePath();
  g.lineStyle(5, HEX.ink, 1);
  g.strokePoints(xs.map((x) => v(x, front(x))), false);
  g.strokePoints(backLine, false);
  g.beginPath();
  g.moveTo(s.x0, back(s.x0));
  g.lineTo(s.x0, front(s.x0) + VALANCE * 0.55);
  g.moveTo(s.x1, back(s.x1));
  g.lineTo(s.x1, front(s.x1) + VALANCE * 0.55);
  g.strokePath();
}

export function stairs(b: Builder, course: Course, style: StairStyle = "feira") {
  for (const zone of course.cobbles) if (zone.stairs) stairRun(b, course, zone, style);
}

function stairRun(b: Builder, course: Course, zone: { x0: number; x1: number }, style: StairStyle) {
  const road = course.surfaces[0];
  const tread = 46;
  for (let c0 = zone.x0; c0 < zone.x1; c0 += 1800) {
    const c1 = Math.min(zone.x1, c0 + 1800);
    const g = b.add(b.chunkFor(c0 + 10), b.scene.add.graphics());
    g.setDepth(0.5);
    const xs: number[] = [];
    for (let x = c0; x < c1; x += 90) xs.push(x);
    xs.push(c1);
    g.fillStyle(0xe7dccb, 1);
    g.fillPoints([...xs.map((x) => v(x, heightAt(road, x) - STREET)), ...xs.slice().reverse().map((x) => v(x, heightAt(road, x) + 6))], true);
    if (style === "morro") {
      for (let x = c0; x < c1; x += tread) {
        const xb = Math.min(c1, x + tread);
        const ya = heightAt(road, x);
        g.fillStyle(MORRO_PAINT[Math.floor(x / tread) % MORRO_PAINT.length], 1);
        g.fillPoints([v(x, ya - STREET), v(xb, ya - STREET), v(xb, ya), v(x, ya)], true);
        g.fillStyle(0xffffff, 0.25);
        g.fillPoints([v(x, ya - STREET), v(xb, ya - STREET), v(xb, ya - STREET + 16), v(x, ya - STREET + 16)], true);
      }
    }
    g.lineStyle(4, HEX.ink, 0.85);
    g.beginPath();
    for (let x = c0; x < c1; x += tread) {
      const xb = Math.min(c1, x + tread);
      const ya = heightAt(road, x);
      g.moveTo(x, ya);
      g.lineTo(xb, ya);
      g.lineTo(xb, heightAt(road, xb));
    }
    g.strokePath();
    g.lineStyle(3, HEX.ink, 0.3);
    g.beginPath();
    for (let x = c0 + tread; x < c1; x += tread) {
      const ya = heightAt(road, x - tread);
      g.moveTo(x, ya - STREET);
      g.lineTo(x, ya);
    }
    g.strokePath();
    g.lineStyle(5, HEX.ink, 1);
    g.strokePoints(xs.map((x) => v(x, heightAt(road, x) - STREET)), false);
  }
}

function rails(b: Builder, course: Course, set: FeiraSet) {
  const rail = course.surfaces[set.rail];
  const road = course.surfaces[0];
  const depths = [7.45, 5.9, 4.9, 4.0];
  LANE_OFFSETS.forEach((lane, i) => {
    const c = b.chunkFor((rail.x0 + rail.x1) / 2);
    const g = b.add(c, b.scene.add.graphics());
    g.setDepth(depths[i]);
    const pts: Phaser.Math.Vector2[] = [];
    for (let x = rail.x0; x < rail.x1 - 200; x += 90) pts.push(v(x, heightAt(rail, x) + lane));
    for (let x = rail.x1 - 200; x <= rail.x1 + 0.5; x += 25) pts.push(v(Math.min(x, rail.x1), heightAt(rail, Math.min(x, rail.x1)) + lane));
    for (let x = rail.x0 + 30; x < rail.x1 - 40; x += 300) {
      const top = heightAt(rail, x) + lane;
      const foot = heightAt(road, x) + lane;
      g.fillStyle(HEX.ink, 1);
      g.fillRect(x - 7, top, 14, foot - top);
      g.fillStyle(HEX.steel, 1);
      g.fillRect(x - 3, top + 4, 6, foot - top - 6);
    }
    g.lineStyle(16, HEX.ink, 1);
    g.strokePoints(pts, false);
    g.lineStyle(8, i === 0 ? HEX.sun : 0xe8b52e, 1);
    g.strokePoints(pts, false);
    g.lineStyle(3, 0xffffff, 0.6);
    g.strokePoints(pts.map((p) => v(p.x, p.y - 2)), false);
  });
}

export function feiraObstacle(scene: Phaser.Scene, o: Obstacle): Phaser.GameObjects.GameObject | null {
  const key = o.kind === "crate" ? "f-caixote" : o.kind === "stand" ? "f-caixote-laranja" : o.kind === "melon" ? "f-melancia" : o.kind === "orange" ? "f-laranja" : null;
  if (!key || !scene.textures.exists(key)) return null;
  const img = scene.add.image(0, 0, key);
  const src = img.texture.getSourceImage();
  const pad = o.kind === "melon" || o.kind === "orange" ? 6 : PAD;
  const inner = (src.height || 100) - pad * 2 * SAMPLE_RES;
  const h = o.kind === "crate" ? 86 : o.kind === "stand" ? 104 : o.kind === "melon" ? 62 : 34;
  const k = h / inner;
  img.setScale(k);
  if (o.kind === "melon" || o.kind === "orange") img.setOrigin(0.5, 0.5).setY(-h / 2 + 2);
  else img.setOrigin(0.5, 1 - (pad * SAMPLE_RES) / (src.height || 100)).setY(4);
  return img;
}

const RAMP_BOARDS = [0xd6a061, 0xc58a4b, 0xdba868, 0xbf8445] as const;
const RAMP_PLANK = 9;

function rampCrate(g: Phaser.GameObjects.Graphics, cx: number, w: number, bottom: number, h: number, angle: number) {
  const c = Math.cos(angle);
  const sn = Math.sin(angle);
  const at = (dx: number, dy: number) => v(cx + dx * c - dy * sn, bottom + dx * sn + dy * c);
  const box = (x0: number, y0: number, x1: number, y1: number) => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  g.fillStyle(HEX.wood, 1);
  g.fillPoints(box(-w / 2, -h, w / 2, 0), true);
  g.fillStyle(HEX.woodDeep, 1);
  g.fillPoints(box(-w / 2, -h, -w / 2 + 9, 0), true);
  g.fillPoints(box(w / 2 - 9, -h, w / 2, 0), true);
  g.fillStyle(HEX.woodDark, 0.85);
  for (const t of [0.34, 0.67]) g.fillPoints(box(-w / 2 + 9, -h * t - 2, w / 2 - 9, -h * t + 2), true);
  g.fillStyle(0xffffff, 0.14);
  g.fillPoints(box(-w / 2 + 9, -h + 3, w / 2 - 9, -h + 7), true);
  g.lineStyle(4, HEX.ink, 1);
  g.strokePoints(box(-w / 2, -h, w / 2, 0), true);
}

export function plankRamp(scene: Phaser.Scene, course: Course) {
  const set = course.set as FeiraSet;
  const road = course.surfaces[0];
  const rp = set.trolley;
  const g = scene.add.graphics();
  const top = (x: number) => heightAt(road, x);
  const slope = (rp.y1 - rp.y0) / (rp.x1 - rp.x0);
  const ground = (x: number) => rp.y0 + slope * (x - rp.x0);
  const angle = Math.atan(slope);
  const span = (xa: number, xb: number) => {
    const out: number[] = [];
    for (let x = xa; x < xb; x += 8) out.push(x);
    out.push(xb);
    return out;
  };
  const xs = span(rp.x0, rp.x1);
  const edge = (lane: number, xa = rp.x0, xb = rp.x1) => span(xa, xb).map((x) => v(x, top(x) + lane));
  const START = [0, 9, 3, 13];
  const END = [0, 4, 1, 6];

  g.fillStyle(HEX.ink, 0.17);
  const shade: Phaser.Math.Vector2[] = [];
  for (let x = rp.x0 + 30; x <= rp.x1 + 46; x += 8) shade.push(v(x, ground(x) + BACK_LANE + 6));
  for (let x = rp.x1 + 46; x >= rp.x0 + 30; x -= 8) shade.push(v(x + 18, ground(x + 18) - 1));
  g.fillPoints(shade, true);

  const mid = rp.x0 + (rp.x1 - rp.x0) * 0.5;
  const under = (x: number) => ground(x) - (top(x) + RAMP_PLANK);
  const crates: [number, number][] = [];
  for (let k = 0; k < 4; k += 1) {
    const w = k === 0 ? 64 : 54;
    const cx = rp.x1 - 6 - w / 2 - k * 58;
    if (cx - w / 2 < rp.x0 + 20) break;
    crates.push([cx, w]);
  }
  for (const [cx, w] of crates.slice().reverse()) {
    const h = under(cx + w / 2) + 3;
    if (h < 16) continue;
    g.fillStyle(HEX.ink, 0.28);
    g.fillEllipse(cx + 5, ground(cx) + 3, w + 16, 8);
    if (h > 64) {
      const lower = Math.round(h * 0.52);
      rampCrate(g, cx, w, ground(cx) + 2, lower, angle);
      rampCrate(g, cx + 3, w - 4, ground(cx) + 2 - lower + 2, h - lower + 2, angle);
    } else rampCrate(g, cx, w, ground(cx) + 2, h, angle);
  }

  const lanes = [0, -33, -66, -100, BACK_LANE];
  for (let i = lanes.length - 2; i >= 0; i -= 1) {
    const near = lanes[i] - (i === 0 ? 0 : 1.5);
    const far = lanes[i + 1] + 1.5;
    const xa = rp.x0 + START[i];
    const xb = rp.x1 - END[i];
    g.fillStyle(HEX.ink, 1);
    g.fillPoints([...edge(far - 3, xa - 3, xb + 3), ...edge(near + 3, xa - 3, xb + 3).reverse()], true);
    const board = [...edge(far, xa, xb), ...edge(near, xa, xb).reverse()];
    g.fillStyle(RAMP_BOARDS[i % RAMP_BOARDS.length], 1);
    g.fillPoints(board, true);
    g.fillStyle(0xffffff, 0.16);
    g.fillPoints([...edge(far, xa, xb), ...edge(far + 5, xa, xb).reverse()], true);
    g.lineStyle(2, HEX.woodDeep, 0.45);
    g.strokePoints(xs.filter((x) => x > xa + 24 && x < xb - 18).map((x) => v(x, top(x) + (near + far) / 2 + Math.sin(x * 0.05 + i) * 2)), false);
    g.fillStyle(HEX.woodDark, 1);
    for (const nx of [xa + 14, mid, rp.x1 - 34]) g.fillCircle(nx, top(nx) + (near + far) / 2, 2.6);
  }
  const lip = xs.map((x) => v(x, Math.min(top(x) + RAMP_PLANK, ground(x))));
  g.fillStyle(HEX.woodDeep, 1);
  g.fillPoints([...edge(0), ...lip.slice().reverse()], true);
  g.lineStyle(4, HEX.ink, 1);
  g.strokePoints([...edge(0), ...lip.slice().reverse()], true);
  g.fillStyle(HEX.ink, 0.3);
  g.fillEllipse(rp.x0 + 4, rp.y0 + 2, 26, 5);
  return g;
}
