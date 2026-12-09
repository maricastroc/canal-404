import * as Phaser from "phaser";
import type { RaceCopy } from "../copy";
import type { AntenaSet, Course } from "../sim/course";
import { heightAt, type Surface } from "../sim/track";
import { BACKDROP_NAMES, CAMPINHO_NAMES, dressCampinho, MORRO_NAMES, terraceCrowd } from "./campinho";
import { HillStreet, STREET_NAMES } from "./hillStreet";
import { hillResidents, RESIDENT_NAMES } from "./hillPeople";
import { drawFrontWall, kiteFor, LIGHT_WIRES, PAD, placed, poleLine, SAMPLE_RES, type SampleSpots } from "./sample";
import { BACK_LANE, LANES, type Builder } from "./terrain";
import { drawHillParapet, drawHillStairs, stairwaySpan } from "./hillStairs";
import { ART_RES } from "./artRes";
import { CSS, HEX } from "@/games/kit/colors";

const NAMES = [...STREET_NAMES, "cacamba", "vala", "antena-404", "guindaste", "saco-cimento", "betoneira-base", "betoneira-tambor", "andaime", "tijolos", "sacos-cimento", "carrinho-de-mao", "cano-estourado", "sapo-a", "sapo-b", ...CAMPINHO_NAMES, ...BACKDROP_NAMES, ...MORRO_NAMES];

export const ANTENA_FILES: [string, string, number?][] = [...NAMES.map((n): [string, string, number?] => [`a-${n}`, n, ART_RES[`a-${n}`]]), ...RESIDENT_NAMES.map((n): [string, string, number] => [`a-${n}`, n, 0.8])];

export const TUNNEL = 330;
export const MIXER_X = 1500;

function v(x: number, y: number) {
  return new Phaser.Math.Vector2(x, y);
}

export function antenaSet(course: Course) {
  return course.set?.kind === "antena" ? course.set : null;
}

function antenaScenes(street: HillStreet, set: AntenaSet) {
  street.anchor(4100, [{ gap: 470, feature: "line" }]);
  const sobrado = street.anchor(4640, [{ name: "sobrado-azulejo" }])[0];
  const gate = street.anchor(6050, [{ name: "muro-portao", flip: true }])[0];
  const porch = street.anchor(6420, [{ name: "casa-varanda" }])[0];
  const [market, snack, tv, tyres] = street.anchor(7900, [{ name: "mercearia" }, { name: "casa-loja" }, { name: "eletronica" }, { gap: 60 }, { name: "borracharia", flip: true }]);
  const filming = street.anchor(9700, [{ name: "casa-laje", flip: true }])[0];
  const tower = street.anchor(10900, [{ name: "predinho" }])[0];
  street.anchor(12000, [{ gap: 820, feature: "view" }]);
  const site = street.anchor(set.works.x0 + 1850, [{ name: "obra-inacabada" }], -20.5)[0];
  const site2 = street.anchor(set.works.x0 + 6400, [{ name: "obra-inacabada", flip: true }], -20.5)[0];
  const party = street.anchor(34100, [{ name: "casa-terraco" }])[0];
  street.anchor(set.exit + 3100, [{ name: "obra-inacabada" }]);
  const kiteRoof = street.anchor(42400, [{ name: "casa-laje" }])[0];
  return { sobrado, gate, porch, market, snack, tv, tyres, filming, tower, site, site2, party, kiteRoof };
}

export function dressAntena(b: Builder, course: Course, copy: RaceCopy): SampleSpots {
  const set = course.set as AntenaSet;
  const road = course.surfaces[0];
  const loop = course.loops![0];
  const stairs0 = stairwaySpan(course).x0 - 60;
  const blocked: [number, number][] = [
    [course.start - 700, course.start + 1500],
    [set.works.x0 - 200, set.works.x1 + 200],
    [loop.x - 900, loop.x + 900],
    [set.hole - 300, set.hole + 300],
    [set.exit - 300, set.exit + 300],
  ];
  const street = new HillStreet(b, blocked);
  const scenes = antenaScenes(street, set);
  street.fill(road.x0 + 400, stairs0);
  for (const o of street.opens) if (o.feature === "tree" || (o.feature === "line" && o.w < 430)) placed(b, "s-ipe", o.x + o.w / 2, 0.72, -7.4, "center", 6);
  const lines = street.opens.filter((o) => o.feature === "line" && o.w >= 430).map((o) => o.x + o.w / 2);
  poleLine(b, course.start + 2000, set.works.x0 - 300, LIGHT_WIRES, 1400);
  poleLine(b, set.works.x1 + 1400, stairs0 - 200, LIGHT_WIRES, 1400);
  placed(b, "a-antena-404", course.start + 700, 0.92, -24, "center", 6);
  drawFrontWall(b, road.x0, road.x1);
  works(b, set);
  rebuild(b, set);
  placed(b, "a-cacamba", 33150, 0.72, -7.5, "center", 6);
  for (const x of [set.exit - 820, 46700]) placed(b, "a-vala", x, 0.72, -7.5, "center", 6);
  drawHillParapet(b, course);
  const floodlights = dressCampinho(b, course, copy);
  loopSign(b, course, copy);
  const { residents, kites } = hillResidents(b, course, copy, scenes, { yard: 4335, head: stairs0 - 160 });
  return {
    residents,
    kites,
    neighbors: [
      { who: "obreiro", x: set.works.x0 - 500 },
      { who: "neide", x: set.exit + 1400 },
      { who: "pipa", x: course.start + 3000 },
      ...terraceCrowd(b, course, copy),
    ],
    kite: kiteFor(b, course.start + 3000, 142, { x: 45, y: 153 }, "a-pipa-morro"),
    floodlights,
    lines,
  };
}

function works(b: Builder, set: AntenaSet) {
  const x0 = set.works.x0;
  set.bags.forEach((bx, i) => placed(b, "a-guindaste", bx - 700, 0.85, -23 - i * 0.1, "left"));
  placed(b, "a-betoneira-base", x0 + MIXER_X, 0.8, -8.2, "center");
  placed(b, "a-andaime", x0 + 200, 0.9, -19, "left");
  placed(b, "a-tijolos", x0 + 700, 0.8, -8, "center");
  placed(b, "a-sacos-cimento", x0 + 1100, 0.8, -8, "center");
  placed(b, "a-carrinho-de-mao", set.bags[0] + 1300, 0.8, -7.8, "center");
  placed(b, "a-andaime", set.bags[1] + 900, 0.9, -19, "left");
  placed(b, "a-tijolos", set.works.x1 - 300, 0.8, -8, "center");
  b.taken.push([x0, set.works.x1]);
}

function rebuild(b: Builder, set: AntenaSet) {
  const x0 = set.exit;
  placed(b, "a-guindaste", x0 + 3250, 0.85, -23, "left");
  placed(b, "a-andaime", x0 + 3060, 0.9, -19, "left");
  placed(b, "a-tijolos", x0 + 3700, 0.8, -8, "center");
  placed(b, "a-carrinho-de-mao", x0 + 3950, 0.8, -7.8, "center");
  for (const x of [x0 + 3700, x0 + 3950]) b.taken.push([x - 140, x + 140]);
}

function loopSign(b: Builder, course: Course, copy: RaceCopy) {
  const loop = course.loops![0];
  const x = loop.x - 1500;
  const c = b.chunkFor(x);
  const y = b.backY(x);
  const label = b.add(c, b.scene.add.text(x, y - 250, copy.loopSign, { fontFamily: b.fonts.display, fontSize: "28px", color: CSS.ink, align: "center", wordWrap: { width: 300 } }));
  label.setOrigin(0.5).setDepth(-6.9).setRotation(-0.04);
  const g = b.add(c, b.scene.add.graphics());
  g.setDepth(-7);
  const w = label.width + 40;
  const h = label.height + 28;
  g.fillStyle(HEX.ink, 1);
  for (const lx of [x - 60, x + 46]) g.fillRect(lx, y - 250, 14, b.backY(lx + 7) + 6 - (y - 250));
  g.fillRoundedRect(x - w / 2 - 6, y - 250 - h / 2 - 6, w + 12, h + 12, 10);
  g.fillStyle(HEX.bubblegum, 1);
  g.fillRoundedRect(x - w / 2, y - 250 - h / 2, w, h, 8);
  b.taken.push([x - w / 2 - 20, x + w / 2 + 20]);
}

export function drawAntena(b: Builder, course: Course) {
  const set = course.set as AntenaSet;
  drawHillStairs(b, course);
  loopRing(b, course);
  sewer(b, course);
  holes(b, course, set);
}

function loopRing(b: Builder, course: Course) {
  const road = course.surfaces[0];
  for (const loop of course.loops ?? []) {
    const r = loop.r;
    const cx = loop.x;
    const cy = heightAt(road, cx) - r;
    const c = b.chunkFor(cx);
    const back = b.add(c, b.scene.add.graphics());
    back.setDepth(2.4);
    const steps = 48;
    const at = (k: number, rad: number, lane: number) => {
      const t = (k / steps) * Math.PI * 2;
      return v(cx + rad * Math.sin(t), cy + lane + rad * Math.cos(t));
    };
    for (let k = 0; k < steps; k += 1) {
      const quad = [at(k, r, 0), at(k + 1, r, 0), at(k + 1, r, BACK_LANE), at(k, r, BACK_LANE)];
      back.fillStyle(k % 2 === 0 ? 0xb8b0cc : 0xa79fc0, 1);
      back.fillPoints(quad, true);
    }
    back.lineStyle(3, HEX.ink, 0.35);
    for (let k = 0; k < steps; k += 4) {
      back.beginPath();
      back.moveTo(at(k, r, 0).x, at(k, r, 0).y);
      back.lineTo(at(k, r, BACK_LANE).x, at(k, r, BACK_LANE).y);
      back.strokePath();
    }
    back.lineStyle(5, HEX.ink, 1);
    back.strokeCircle(cx, cy + BACK_LANE, r);
    const shell = b.add(c, b.scene.add.graphics());
    shell.setDepth(2.45);
    shell.lineStyle(44, HEX.ink, 1);
    shell.strokeCircle(cx, cy, r + 22);
    shell.lineStyle(34, HEX.steel, 1);
    shell.strokeCircle(cx, cy, r + 22);
    shell.lineStyle(6, 0xdfe6f0, 0.8);
    shell.strokeCircle(cx, cy, r + 32);
    shell.lineStyle(4, HEX.ink, 0.5);
    for (let k = 0; k < 12; k += 1) {
      const t = (k / 12) * Math.PI * 2;
      shell.beginPath();
      shell.moveTo(cx + (r + 6) * Math.sin(t), cy + (r + 6) * Math.cos(t));
      shell.lineTo(cx + (r + 40) * Math.sin(t), cy + (r + 40) * Math.cos(t));
      shell.strokePath();
    }
    shell.fillStyle(HEX.ink, 1);
    shell.fillRect(cx - r - 70, cy + r - 6, 50, 12);
    shell.fillRect(cx + r + 20, cy + r - 6, 50, 12);
  }
}

function sewer(b: Builder, course: Course) {
  const road = course.surfaces[0];
  const s = course.surfaces[1];
  const floor = (x: number) => heightAt(s, Math.max(s.x0, Math.min(s.x1, x)));
  const top = (x: number) => heightAt(road, x) + 56;
  const span = (x0: number, x1: number, draw: (g: Phaser.GameObjects.Graphics, xs: number[]) => void, depth: number) => {
    for (let c0 = x0; c0 < x1; c0 += 1800) {
      const c1 = Math.min(x1, c0 + 1800);
      const g = b.add(b.chunkFor((c0 + c1) / 2), b.scene.add.graphics());
      g.setDepth(depth);
      const xs: number[] = [];
      for (let x = c0; x < c1; x += 90) xs.push(x);
      xs.push(c1);
      draw(g, xs);
    }
  };
  const roof = (x: number) => Math.max(top(x) + 6, floor(x) - TUNNEL);
  span(s.x0 - 160, s.x1 + 160, (g, xs) => {
    g.fillStyle(HEX.ink, 1);
    g.fillPoints([...xs.map((x) => v(x, Math.max(top(x), roof(x) - 70))), ...xs.slice().reverse().map((x) => v(x, floor(x) + 120))], true);
    g.fillStyle(0x6b4a33, 1);
    g.fillPoints([...xs.map((x) => v(x, Math.max(top(x) + 6, roof(x) - 64))), ...xs.slice().reverse().map((x) => v(x, floor(x) + 112))], true);
    g.fillStyle(0x5a3d2a, 1);
    for (const x of xs) g.fillCircle(x + 30, floor(x) + 70 + ((x * 13) % 30), 9);
  }, 0.04);
  span(s.x0 - 60, s.x1 + 60, (g, xs) => {
    g.fillStyle(HEX.ink, 1);
    g.fillPoints([...xs.map((x) => v(x, roof(x) - 8)), ...xs.slice().reverse().map((x) => v(x, floor(x) + 44))], true);
    g.fillStyle(HEX.plum800, 1);
    g.fillPoints([...xs.map((x) => v(x, roof(x))), ...xs.slice().reverse().map((x) => v(x, floor(x) + 36))], true);
    g.lineStyle(3, HEX.plum700, 1);
    for (let row = 1; row < 5; row += 1) g.strokePoints(xs.map((x) => v(x, Math.max(roof(x) + 8, floor(x) - TUNNEL + row * 62))), false);
    g.fillStyle(0x4f7fa8, 0.75);
    g.fillPoints([...xs.map((x) => v(x, floor(x) + 4)), ...xs.slice().reverse().map((x) => v(x, floor(x) + 24))], true);
    g.lineStyle(5, HEX.plum600, 1);
    g.strokePoints(xs.map((x) => v(x, floor(x))), false);
  }, 0.05);
}

const FRONT = 18;
const BACK_DEPTH = 26;
const SKEW = 56;

function flat(road: Surface, cx: number, u: number, y: number) {
  const BACK = LANES.mila - BACK_DEPTH;
  const x = cx + u + (SKEW * (FRONT - y)) / (FRONT - BACK);
  return v(x, heightAt(road, x) + y);
}

function drain(g: Phaser.GameObjects.Graphics, road: Surface, cx: number, half: number, wall: number) {
  const BACK = LANES.mila - BACK_DEPTH;
  const quad = (l: number, r: number, t: number, d: number) => [flat(road, cx, l, t), flat(road, cx, r, t), flat(road, cx, r, d), flat(road, cx, l, d)];
  g.fillStyle(HEX.ink, 1);
  g.fillPoints(quad(-half - 15, half + 15, BACK - 13, FRONT + 11), true);
  g.fillStyle(HEX.steel, 1);
  g.fillPoints(quad(-half - 10, half + 10, BACK - 8, FRONT + 6), true);
  g.fillStyle(HEX.ink, 1);
  g.fillPoints(quad(-half, half, BACK, FRONT), true);
  g.fillStyle(HEX.plum950, 1);
  g.fillPoints(quad(-half + 4, half - 4, BACK + 4, FRONT - 3), true);
  g.fillStyle(wall, 1);
  g.fillPoints(quad(-half + 4, half - 4, BACK + 4, BACK + 46), true);
  g.lineStyle(3, HEX.ink, 0.55);
  for (const row of [BACK + 18, BACK + 32]) {
    const a = flat(road, cx, -half + 4, row);
    const b = flat(road, cx, half - 4, row);
    g.lineBetween(a.x, a.y, b.x, b.y);
  }
  for (let u = -half + 22; u < half - 12; u += 30) {
    for (const [du, y0, y1] of [[0, BACK + 4, BACK + 18], [15, BACK + 18, BACK + 32], [0, BACK + 32, BACK + 46]] as const) {
      const a = flat(road, cx, u + du, y0);
      const b = flat(road, cx, u + du, y1);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }
  g.fillStyle(HEX.ink, 0.55);
  g.fillPoints(quad(-half + 4, half - 4, BACK + 46, BACK + 60), true);
  g.lineStyle(4, 0x4fb6a8, 0.85);
  for (const [u0, u1, y] of [[-half + 16, -half + 50, FRONT - 22], [half - 52, half - 24, FRONT - 40], [-10, 14, FRONT - 64]] as const) {
    const a = flat(road, cx, u0, y);
    const b = flat(road, cx, u1, y);
    g.lineBetween(a.x, a.y, b.x, b.y);
  }
  g.lineStyle(3, 0xc9d1dc, 1);
  const r0 = flat(road, cx, -half - 8, BACK - 6);
  const r1 = flat(road, cx, half + 8, BACK - 6);
  g.lineBetween(r0.x, r0.y, r1.x, r1.y);
}

function grate(g: Phaser.GameObjects.Graphics, road: Surface, cx: number) {
  const y0 = LANES.lina - 4;
  const y1 = LANES.mila - 18;
  const pts = [flat(road, cx, -50, y1), flat(road, cx, 50, y1 - 6), flat(road, cx, 54, y0 - 6), flat(road, cx, -46, y0)];
  g.fillStyle(HEX.ink, 1);
  g.fillPoints(pts.map((p, i) => v(p.x + [-5, 5, 5, -5][i], p.y + [-5, -5, 5, 5][i])), true);
  g.fillStyle(HEX.steelDeep, 1);
  g.fillPoints(pts, true);
  g.lineStyle(5, HEX.ink, 1);
  for (let k = 1; k < 6; k += 1) {
    const f = k / 6;
    const ax = pts[0].x + (pts[1].x - pts[0].x) * f;
    const ay = pts[0].y + (pts[1].y - pts[0].y) * f;
    const cx2 = pts[3].x + (pts[2].x - pts[3].x) * f;
    const cy = pts[3].y + (pts[2].y - pts[3].y) * f;
    g.lineBetween(ax, ay + 3, cx2, cy - 3);
  }
  g.lineStyle(3, HEX.steel, 1);
  g.lineBetween(pts[3].x + 4, pts[3].y - 3, pts[2].x - 4, pts[2].y - 3);
}

function holes(b: Builder, course: Course, set: AntenaSet) {
  const road = course.surfaces[0];
  const hx = set.hole;
  const g = b.add(b.chunkFor(hx), b.scene.add.graphics());
  g.setDepth(0.7);
  drain(g, road, hx, 60, HEX.plum700);
  grate(g, road, hx + 175);
  const ex = set.exit;
  const eg = b.add(b.chunkFor(ex), b.scene.add.graphics());
  eg.setDepth(0.7);
  drain(eg, road, ex, 70, 0x4a3a80);
  const pipe = b.add(b.chunkFor(ex), b.scene.add.image(ex, heightAt(road, ex) + 30, "a-cano-estourado"));
  const src = pipe.texture.getSourceImage();
  pipe.setOrigin(0.5, 1 - (PAD * SAMPLE_RES) / (src.height || 100)).setScale(0.9 / SAMPLE_RES).setDepth(0.75);
}
