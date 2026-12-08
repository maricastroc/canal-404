import * as Phaser from "phaser";
import type { Course, FeiraSet } from "../sim/course";
import { heightAt } from "../sim/track";
import { HEX } from "@/games/kit/colors";
import { fillRound } from "@/games/kit/shapes";
import { fillOval, fillStrip } from "./tris";
import { placed } from "./sample";
import { LANE_OFFSETS, STREET, type Builder } from "./terrain";

const CURB_W = 26;
const PAVE = 54;
const NEAR = 92;
const BRICK = 140;
const RISE = 20;
const STEEP = 0.2;
const SPAN = 900;
const JOINTS = [-46, 0, 46, 92];

const TREADS = [0xd8cfbe, 0xd2c8b6, 0xdcd4c4, 0xd5ccba, 0xcfc5b2];
const TREAD_EDGE = 0xa5977f;
const STEP_END = 0xbfb198;
const STEP_END_EDGE = 0x988a6f;
const PAVING = 0xebe4d5;
const WAVE = 0x4f4862;
const CURB_TOP = 0xcbc0aa;
const CURB_FACE = 0xa89a81;
const BRICKS = 0xdcc394;
const MORTAR = 0xb89d6c;
const TACTILE = 0xf0c03a;
const TACTILE_EDGE = 0xc4931c;

type Pt = Phaser.Math.Vector2;

type Flight = { noses: number[]; rise: number; ground: (x: number) => number; floor: (x: number) => number; x0: number; x1: number };

function v(x: number, y: number) {
  return new Phaser.Math.Vector2(x, y);
}

function fan(g: Phaser.GameObjects.Graphics, pts: readonly Pt[]) {
  for (let i = 1; i + 1 < pts.length; i += 1) g.fillTriangle(pts[0].x, pts[0].y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
}

function hash(n: number) {
  return ((Math.floor(n) * 2654435761) ^ 0x5bd1e995) >>> 0;
}

export function stairFlight(course: Course): Flight {
  const set = course.set as FeiraSet;
  const road = course.surfaces[0];
  const ground = (x: number) => heightAt(road, x);
  const slope = (x: number) => (ground(x + 8) - ground(x - 8)) / 16;
  let a = set.stairs.x0;
  while (slope(a) < STEEP) a += 4;
  let z = set.plaza.x0;
  while (slope(z) < STEEP) z -= 4;
  const n = Math.max(1, Math.round((ground(z) - ground(a)) / RISE));
  const rise = (ground(z) - ground(a)) / n;
  const noses = [a];
  for (let k = 1; k < n; k += 1) {
    const want = ground(a) + k * rise;
    let lo = noses[k - 1];
    let hi = z;
    for (let i = 0; i < 40; i += 1) {
      const mid = (lo + hi) / 2;
      if (ground(mid) < want) lo = mid;
      else hi = mid;
    }
    noses.push((lo + hi) / 2);
  }
  noses.push(z);
  const floor = (x: number) => {
    if (x <= a || x >= z) return ground(x);
    let lo = 0;
    let hi = noses.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (noses[mid] < x) lo = mid;
      else hi = mid;
    }
    return ground(noses[hi]);
  };
  return { noses, rise, ground, floor, x0: set.stairs.x0, x1: set.plaza.x0 };
}

function along(f: Flight, xa: number, xb: number, off: number, step = 24) {
  const pts: Pt[] = [];
  for (let x = xa; x < xb; x += step) pts.push(v(x, f.ground(x) + off));
  pts.push(v(xb, f.ground(xb) + off));
  return pts;
}

function pieces(xa: number, xb: number) {
  const out: [number, number][] = [];
  const n = Math.max(1, Math.ceil((xb - xa) / SPAN));
  for (let i = 0; i < n; i += 1) out.push([xa + ((xb - xa) * i) / n, xa + ((xb - xa) * (i + 1)) / n]);
  return out;
}

function graphics(b: Builder, xa: number, xb: number, depth: number) {
  const g = b.add(b.chunkFor((xa + xb) / 2), b.scene.add.graphics());
  g.setDepth(depth);
  return g;
}

function paving(g: Phaser.GameObjects.Graphics, f: Flight, xa: number, xb: number) {
  g.fillStyle(PAVING, 1);
  fillStrip(g, along(f, xa, xb, -STREET), along(f, xa, xb, PAVE));
  g.lineStyle(7, WAVE, 0.62);
  for (const d of [-26, 30, 86]) {
    const pts: Pt[] = [];
    for (let x = xa; x < xb; x += 10) pts.push(v(x, f.ground(x) - d + Math.sin(x / 44 + d) * 9));
    pts.push(v(xb, f.ground(xb) - d + Math.sin(xb / 44 + d) * 9));
    g.strokePoints(pts, false);
  }
}

function guide(g: Phaser.GameObjects.Graphics, f: Flight, xa: number, xb: number, alert: number) {
  const d0 = 96;
  const d1 = 118;
  const strip = [...along(f, xa, xb, -d1), ...along(f, xa, xb, -d0).reverse()];
  g.fillStyle(TACTILE, 1);
  fillStrip(g, along(f, xa, xb, -d1), along(f, xa, xb, -d0));
  g.lineStyle(2.5, TACTILE_EDGE, 1);
  for (const d of [d0 + 7, d1 - 7]) {
    g.beginPath();
    for (let x = xa + 6; x < xb - 14; x += 22) {
      g.moveTo(x, f.ground(x) - d);
      g.lineTo(x + 14, f.ground(x + 14) - d);
    }
    g.strokePath();
  }
  const pad = [v(alert - 22, f.ground(alert - 22) - d1 - 8), v(alert + 22, f.ground(alert + 22) - d1 - 8), v(alert + 22, f.ground(alert + 22) - d0 + 8), v(alert - 22, f.ground(alert - 22) - d0 + 8)];
  fan(g, pad);
  g.fillStyle(TACTILE_EDGE, 0.85);
  for (let x = alert - 15; x <= alert + 15; x += 10) for (let d = d0 - 2; d <= d1 + 2; d += 10) g.fillRect(x - 2.2, f.ground(x) - d - 2.2, 4.4, 4.4);
  g.strokePoints(strip, true);
  g.strokePoints(pad, true);
}

function curb(g: Phaser.GameObjects.Graphics, f: Flight, xa: number, xb: number) {
  g.fillStyle(CURB_TOP, 1);
  fillStrip(g, along(f, xa, xb, -(STREET + CURB_W)), along(f, xa, xb, -STREET));
  g.lineStyle(2.5, CURB_FACE, 1);
  g.beginPath();
  for (let x = Math.ceil(xa / 96) * 96; x < xb; x += 96) {
    g.moveTo(x, f.ground(x) - (STREET + CURB_W) + 3);
    g.lineTo(x, f.ground(x) - STREET - 3);
  }
  g.strokePath();
}

function curbFace(g: Phaser.GameObjects.Graphics, f: Flight, k0: number, k1: number) {
  const { noses, ground } = f;
  g.fillStyle(CURB_FACE, 1);
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    const edge = along(f, xa, xb, -STREET, 8);
    fillStrip(g, edge, edge.map((p) => v(p.x, h - STREET)));
  }
  g.lineStyle(4, HEX.ink, 0.85);
  const saw: Pt[] = [v(noses[k0 - 1], ground(noses[k0 - 1]) - STREET)];
  for (let k = k0; k <= k1; k += 1) {
    const h = ground(noses[k]);
    saw.push(v(noses[k - 1], h - STREET), v(noses[k], h - STREET));
  }
  g.strokePoints(saw, false);
}

function treads(g: Phaser.GameObjects.Graphics, f: Flight, k0: number, k1: number) {
  const { noses, ground, rise } = f;
  const bands = [-NEAR, ...JOINTS, STREET];
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    const w = xb - xa;
    g.fillStyle(TREADS[hash(k) % TREADS.length], 1);
    g.fillRect(xa, h - STREET, w, STREET + NEAR);
    for (let band = 0; band + 1 < bands.length; band += 1) {
      const pick = hash(k * 7 + band * 131) % 4;
      if (pick === 0) continue;
      g.fillStyle(pick === 1 ? 0xffffff : HEX.ink, pick === 1 ? 0.12 : pick === 2 ? 0.035 : 0.06);
      g.fillRect(xa, h - bands[band + 1], w, bands[band + 1] - bands[band]);
    }
    g.fillStyle(HEX.ink, 0.05);
    g.fillRect(xa, h - STREET, w, STREET - JOINTS[JOINTS.length - 1]);
    const shade = Math.min(rise * 0.6, w * 0.32);
    g.fillStyle(HEX.ink, 0.11);
    g.fillRect(xa, h - STREET, shade, STREET + NEAR);
    g.fillStyle(HEX.ink, 0.05);
    g.fillRect(xa + shade, h - STREET, (w - shade) * 0.45, STREET + NEAR);
    g.fillStyle(0xffffff, 0.16);
    g.fillRect(xb - w * 0.3, h - STREET, w * 0.3 - 4, STREET + NEAR);
    g.fillStyle(0xffffff, 0.5);
    g.fillRect(xb - 4, h - STREET, 3, STREET + NEAR);
  }
  g.lineStyle(2.5, TREAD_EDGE, 1);
  for (const d of JOINTS) {
    const saw: Pt[] = [v(noses[k0 - 1], ground(noses[k0 - 1]) - d)];
    for (let k = k0; k <= k1; k += 1) {
      const h = ground(noses[k]);
      saw.push(v(noses[k - 1], h - d), v(noses[k], h - d));
    }
    g.strokePoints(saw, false);
  }
}

function stepEnds(g: Phaser.GameObjects.Graphics, f: Flight, k0: number, k1: number) {
  const { noses, ground, rise } = f;
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    g.fillStyle(BRICKS, 1);
    fan(g, [v(xa, h + NEAR + rise), v(xb, h + NEAR + rise), v(xb, ground(xb) + BRICK), v(xa, ground(xa) + BRICK)]);
    g.fillStyle(HEX.ink, 0.14);
    fan(g, [v(xa, h + NEAR + rise), v(xb, h + NEAR + rise), v(xb, Math.min(h + NEAR + rise + 14, ground(xb) + BRICK)), v(xa, Math.min(h + NEAR + rise + 14, ground(xa) + BRICK))]);
    g.fillStyle(STEP_END, 1);
    g.fillRect(xa, h + NEAR, xb - xa, rise);
    g.fillStyle(0xffffff, 0.25);
    g.fillRect(xa, h + NEAR + 3, xb - xa - 2, 4);
  }
  g.lineStyle(3, MORTAR, 1);
  g.beginPath();
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    for (let x = Math.ceil(xa / 80) * 80; x < xb; x += 80) {
      g.moveTo(x, h + NEAR + rise + 2);
      g.lineTo(x, ground(x) + BRICK - 2);
    }
  }
  g.strokePath();
  g.strokePoints(along(f, noses[k0 - 1], noses[k1], BRICK), false);
  g.lineStyle(3, STEP_END_EDGE, 1);
  g.beginPath();
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    g.moveTo(xa, h + NEAR + rise);
    g.lineTo(xb, h + NEAR + rise);
  }
  g.strokePath();
  const saw: Pt[] = [v(noses[k0 - 1], ground(noses[k0 - 1]) + NEAR)];
  for (let k = k0; k <= k1; k += 1) {
    const h = ground(noses[k]);
    saw.push(v(noses[k - 1], h + NEAR), v(noses[k], h + NEAR));
  }
  g.lineStyle(6, HEX.ink, 1);
  g.strokePoints(saw, false);
}

function threshold(g: Phaser.GameObjects.Graphics, f: Flight, x: number, w: number) {
  const box = [...along(f, x, x + w, -(STREET + CURB_W)), ...along(f, x, x + w, PAVE).reverse()];
  g.fillStyle(STEP_END, 1);
  fillStrip(g, along(f, x, x + w, -(STREET + CURB_W)), along(f, x, x + w, PAVE));
  g.fillStyle(0xffffff, 0.35);
  fillStrip(g, along(f, x + 2, x + 4, -(STREET + CURB_W) + 3), along(f, x + 2, x + 4, PAVE - 3));
  g.lineStyle(3, STEP_END_EDGE, 1);
  g.strokePoints(box, true);
}

export function drawStairway(b: Builder, course: Course) {
  const f = stairFlight(course);
  const { noses } = f;
  const a = noses[0];
  const z = noses[noses.length - 1];
  const landing = (xa: number, xb: number) => {
    for (const [pa, pb] of pieces(xa, xb)) {
      const g = graphics(b, pa, pb, 0.5);
      paving(g, f, pa, pb);
      curb(g, f, pa, pb);
      g.lineStyle(5, HEX.ink, 1);
      g.strokePoints(along(f, pa, pb, -(STREET + CURB_W)), false);
      g.lineStyle(3, CURB_FACE, 1);
      g.strokePoints(along(f, pa, pb, -STREET), false);
    }
  };
  landing(f.x0, a);
  landing(z, f.x1);
  const groups: [number, number][] = [];
  for (let k = 1; k < noses.length; ) {
    let k1 = k;
    while (k1 + 1 < noses.length && noses[k1 + 1] - noses[k - 1] <= SPAN) k1 += 1;
    groups.push([k, k1]);
    k = k1 + 1;
  }
  for (const [k0, k1] of groups) {
    const g = graphics(b, noses[k0 - 1], noses[k1], 0.5);
    treads(g, f, k0, k1);
    curb(g, f, noses[k0 - 1], noses[k1]);
    curbFace(g, f, k0, k1);
    g.lineStyle(5, HEX.ink, 1);
    g.strokePoints(along(f, noses[k0 - 1], noses[k1], -(STREET + CURB_W)), false);
    stepEnds(g, f, k0, k1);
  }
  const head = graphics(b, f.x0, a, 0.52);
  guide(head, f, f.x0 + 40, a - 8, a - 30);
  threshold(head, f, f.x0 - 4, 10);
  const tail = graphics(b, z, f.x1, 0.52);
  guide(tail, f, z + 8, f.x1 - 40, z + 30);
  const out = graphics(b, f.x1 - 20, f.x1 + 20, 0.52);
  threshold(out, f, f.x1 - 6, 10);
}

type RailStyle = { w: number; fill: number; shade: number; post: number; depth: number };

const RAILS: RailStyle[] = [
  { w: 14, fill: HEX.sun, shade: HEX.sunDeep, post: 10, depth: 7.45 },
  { w: 13, fill: 0xf2bb2e, shade: 0xd99a1a, post: 9, depth: 5.9 },
  { w: 12, fill: 0xe4ad2b, shade: 0xc98e19, post: 8, depth: 4.9 },
  { w: 11, fill: 0xd6a028, shade: 0xbb8418, post: 8, depth: 4.0 },
];

const POST_GAP = 400;
const STAGGER = [0, 0.5, 0.25, 0.75];

function pipe(g: Phaser.GameObjects.Graphics, path: Pt[], w: number, color: number) {
  g.lineStyle(w, color, 1);
  g.strokePoints(path, false);
}

function post(g: Phaser.GameObjects.Graphics, x: number, top: number, foot: number, w: number) {
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x - w / 2 - 3, top, w + 6, foot - top);
  fillOval(g, x, foot, w * 2.4 + 8, 12, 10);
  g.fillStyle(HEX.steel, 1);
  g.fillRect(x - w / 2, top, w, foot - top - 2);
  fillOval(g, x, foot, w * 2.4, 6, 10);
  g.fillStyle(HEX.steelDeep, 1);
  g.fillRect(x + w / 2 - 3, top, 3, foot - top - 3);
  g.fillStyle(0xffffff, 0.55);
  g.fillRect(x - w / 2 + 1.5, top + 2, 2, foot - top - 6);
}

function collar(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number) {
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x - w / 2 - 6, y - 4, w + 12, 11);
  g.fillStyle(HEX.steel, 1);
  g.fillRect(x - w / 2 - 3, y - 1, w + 6, 5);
}

function cap(g: Phaser.GameObjects.Graphics, p: Pt, w: number, color: number) {
  g.fillStyle(HEX.ink, 1);
  fillOval(g, p.x, p.y, w + 12, w + 12, 14);
  g.fillStyle(color, 1);
  fillOval(g, p.x, p.y, w + 5, w + 5, 14);
  g.fillStyle(0xffffff, 0.6);
  fillOval(g, p.x - 2.5, p.y - 3, 5, 5, 6);
}

export function drawStairRails(b: Builder, course: Course) {
  const set = course.set as FeiraSet;
  const f = stairFlight(course);
  const rail = course.surfaces[set.rail];
  const shadow = graphics(b, rail.x0, rail.x1, 0.55);
  const snap = (x: number) => {
    const k = f.noses.findIndex((n) => n >= x);
    return k > 0 ? (f.noses[k - 1] + f.noses[k]) / 2 : x;
  };
  LANE_OFFSETS.forEach((off, i) => {
    const s = RAILS[i];
    const lift = s.w / 2 - 3;
    const at = (x: number) => heightAt(rail, x) + off + lift;
    const line: Pt[] = [];
    for (let x = rail.x0; x < rail.x1 - 200; x += 30) line.push(v(x, at(x)));
    for (let x = rail.x1 - 200; x < rail.x1; x += 10) line.push(v(x, at(x)));
    line.push(v(rail.x1, at(rail.x1)));
    const a0 = rail.x0 + 44 + i * 26;
    const a1 = rail.x1 - 40 - i * 26;
    const n = Math.max(1, Math.round((a1 - a0) / POST_GAP));
    const stations = [a0, a1];
    for (let k = 0; k < n; k += 1) {
      const x = a0 + ((a1 - a0) * (k + STAGGER[i])) / n;
      if (x > a0 + 120 && x < a1 - 120) stations.push(x);
    }
    const g = graphics(b, rail.x0, rail.x1, s.depth);
    const spots = stations.map((x) => (x === a0 || x === a1 ? x : snap(x)));
    for (const x of spots) post(g, x, at(x), f.floor(x) + off, s.post);
    pipe(g, line, s.w + 7, HEX.ink);
    pipe(g, line, s.w, s.fill);
    g.lineStyle(3, s.shade, 1);
    g.strokePoints(line.map((p) => v(p.x, p.y + s.w / 2 - 2.5)), false);
    g.lineStyle(3, 0xffffff, i === 0 ? 0.75 : 0.55);
    g.strokePoints(line.map((p) => v(p.x, p.y - s.w / 2 + 3)), false);
    for (const x of spots) collar(g, x, at(x) + s.w / 2 + 1, s.post);
    cap(g, line[0], s.w, s.fill);
    cap(g, line[line.length - 1], s.w, s.fill);
    shadow.lineStyle(7, HEX.ink, 0.12);
    const trace: Pt[] = [v(rail.x0 + 26, f.floor(rail.x0 + 26) + off - 8)];
    for (const n of f.noses) if (n > rail.x0 + 26 && n < rail.x1 + 26) trace.push(v(n, f.floor(n) + off - 8), v(n, f.floor(n + 1) + off - 8));
    trace.push(v(rail.x1 + 26, f.floor(rail.x1 + 26) + off - 8));
    shadow.strokePoints(trace, false);
    shadow.fillStyle(HEX.ink, 0.18);
    for (const x of spots) fillOval(shadow, x + 12, f.floor(x) + off + 1, 32, 8, 10);
  });
}

const WALL = 0xf6eddb;
const WALL_SHADE = 0xe2d3b6;
const BARRADO = 0x5bb5a6;
const BARRADO_DEEP = 0x3f8f83;
const COPING = 0xd2c7b1;
const COPING_FACE = 0xb3a68e;
const WALL_H = 104;
const BAR_H = 30;
const PILLAR = 44;
const PANEL = 520;

type Blob = [x: number, y: number, w: number, h: number, color: number];

function blobs(g: Phaser.GameObjects.Graphics, list: Blob[], line = 3) {
  g.fillStyle(HEX.ink, 1);
  for (const [x, y, w, h] of list) fillOval(g, x, y, w + line * 2, h + line * 2, 9);
  for (const [x, y, w, h, color] of list) {
    g.fillStyle(color, 1);
    fillOval(g, x, y, w, h, 9);
  }
}

function pot(g: Phaser.GameObjects.Graphics, x: number, base: number, top: number, bottom: number, h: number, body: number, rim: number) {
  const shape = [v(x - top / 2, base - h), v(x + top / 2, base - h), v(x + bottom / 2, base), v(x - bottom / 2, base)];
  g.fillStyle(HEX.ink, 0.18);
  fillOval(g, x + 6, base, bottom + 16, 6, 10);
  g.fillStyle(body, 1);
  fan(g, shape);
  g.fillStyle(HEX.ink, 0.14);
  fan(g, [v(x + top / 6, base - h), v(x + top / 2, base - h), v(x + bottom / 2, base), v(x + bottom / 6, base)]);
  g.lineStyle(3.5, HEX.ink, 1);
  g.strokePoints(shape, true);
  g.fillStyle(HEX.ink, 1);
  fillRound(g, x - top / 2 - 5, base - h - 9, top + 10, 12, 3);
  g.fillStyle(rim, 1);
  g.fillRect(x - top / 2 - 2, base - h - 6, top + 4, 6);
}

function geranium(g: Phaser.GameObjects.Graphics, x: number, base: number) {
  blobs(g, [
    [x - 14, base - 34, 18, 16, HEX.leafDeep],
    [x + 13, base - 36, 18, 16, HEX.leafDeep],
    [x - 2, base - 42, 20, 18, HEX.leaf],
    [x - 10, base - 52, 12, 12, HEX.tomato],
    [x + 8, base - 56, 13, 13, HEX.tomato],
    [x - 1, base - 63, 11, 11, 0xff7a6e],
  ]);
  pot(g, x, base, 30, 22, 24, 0xc8693f, 0xdc8558);
}

function snakePlant(g: Phaser.GameObjects.Graphics, x: number, base: number) {
  const blades: [number, number, number][] = [
    [-9, 46, -0.22],
    [-3, 62, -0.06],
    [4, 54, 0.12],
    [10, 40, 0.3],
  ];
  for (const [dx, len, lean] of blades) {
    const bx = x + dx;
    const by = base - 26;
    const tip = v(bx + Math.sin(lean) * len, by - Math.cos(lean) * len);
    g.fillStyle(HEX.ink, 1);
    g.fillTriangle(bx - 8, by + 2, bx + 8, by + 2, tip.x, tip.y - 4);
    g.fillStyle(0x3f8f4a, 1);
    g.fillTriangle(bx - 5, by, bx + 5, by, tip.x, tip.y);
    g.lineStyle(2, HEX.lime, 1);
    g.lineBetween(bx - 4, by - 2, tip.x, tip.y + 3);
  }
  g.fillStyle(HEX.ink, 0.18);
  fillOval(g, x + 6, base, 40, 6, 10);
  g.fillStyle(HEX.ink, 1);
  fillRound(g, x - 17, base - 29, 34, 30, 10);
  g.fillStyle(HEX.skyDeep, 1);
  fillRound(g, x - 13, base - 25, 26, 22, 7);
  g.fillStyle(HEX.sky, 1);
  g.fillRect(x - 13, base - 16, 26, 4);
  g.fillStyle(0xffffff, 0.35);
  g.fillRect(x - 10, base - 22, 5, 14);
}

function cactus(g: Phaser.GameObjects.Graphics, x: number, base: number) {
  g.fillStyle(HEX.ink, 1);
  fillRound(g, x - 10, base - 58, 20, 44, 10);
  fillRound(g, x + 4, base - 44, 18, 12, 6);
  fillRound(g, x + 12, base - 56, 12, 24, 6);
  g.fillStyle(HEX.limeDeep, 1);
  fillRound(g, x - 7, base - 55, 14, 40, 7);
  fillRound(g, x + 5, base - 41, 14, 6, 3);
  fillRound(g, x + 15, base - 53, 6, 19, 3);
  g.fillStyle(HEX.lime, 1);
  g.fillRect(x - 3, base - 52, 3, 34);
  g.fillStyle(HEX.ink, 1);
  fillOval(g, x, base - 60, 16, 12, 10);
  g.fillStyle(HEX.bubblegum, 1);
  fillOval(g, x, base - 60, 10, 7, 10);
  pot(g, x, base, 24, 18, 18, 0xc8693f, 0xdc8558);
}

function brickPatch(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) {
  const edge = [v(x - w / 2, y + 2), v(x - w / 2 + 8, y - h / 2 + 4), v(x - w / 6, y - h / 2), v(x + w / 3, y - h / 2 + 3), v(x + w / 2, y - 4), v(x + w / 2 - 6, y + h / 2 - 2), v(x + w / 8, y + h / 2), v(x - w / 3, y + h / 2 - 4)];
  g.fillStyle(0xdb9a70, 1);
  fan(g, [v(x, y), ...edge, edge[0]]);
  g.fillStyle(HEX.ink, 0.12);
  fan(g, [v(x, y - h / 4), edge[0], edge[1], edge[2], edge[3], edge[4], v(x + w / 2 - 4, y - 1), v(x - w / 2 + 4, y + 5), edge[0]]);
  g.lineStyle(2.5, 0xf4d2b4, 1);
  g.beginPath();
  for (const ry of [-h / 6, h / 6]) {
    g.moveTo(x - w / 2 + 6, y + ry);
    g.lineTo(x + w / 2 - 6, y + ry);
  }
  for (const [rx, ry0, ry1] of [[-w / 4, -h / 2 + 4, -h / 6], [w / 8, -h / 2 + 4, -h / 6], [-w / 16, -h / 6, h / 6], [w / 3.2, -h / 6, h / 6], [-w / 4.4, h / 6, h / 2 - 4], [w / 6, h / 6, h / 2 - 4]]) {
    g.moveTo(x + rx, y + ry0);
    g.lineTo(x + rx, y + ry1);
  }
  g.strokePath();
  g.lineStyle(3, WALL_SHADE, 1);
  g.strokePoints(edge, true);
}

function bougainvillea(g: Phaser.GameObjects.Graphics, xa: number, xb: number, top: (x: number) => number) {
  const list: Blob[] = [];
  const pink = [0xd9479b, HEX.bubblegum, 0xe85fae, 0xc93d8c];
  const falls = [xa + (xb - xa) * 0.22, xa + (xb - xa) * 0.58, xa + (xb - xa) * 0.86];
  const lengths = [58, 40, 70];
  for (let x = xa; x < xb; x += 14) {
    const h = hash(x);
    list.push([x, top(x) - 8 - (h % 14), 24 + (h % 8), 17 + (h % 6), h % 3 === 0 ? HEX.leafDeep : HEX.leaf]);
  }
  falls.forEach((fx, i) => {
    for (let d = 6; d < lengths[i]; d += 10) list.push([fx + Math.sin(d * 0.18) * 6, top(fx) + d, 20 - d * 0.12, 15, d % 20 ? HEX.leaf : HEX.leafDeep]);
  });
  for (let x = xa + 6; x < xb - 6; x += 17) {
    const h = hash(x * 3);
    list.push([x + (h % 9), top(x) - 14 - (h % 11), 12, 11, pink[h % pink.length]]);
  }
  falls.forEach((fx, i) => {
    for (let d = 12; d < lengths[i]; d += 13) list.push([fx + Math.sin(d * 0.18) * 6 + 5, top(fx) + d, 11, 10, pink[(i + d) % pink.length]]);
  });
  blobs(g, list, 2.5);
}

function dressParapet(b: Builder, pillars: number[], panelTop: (x: number) => number, capOf: (k: number) => number) {
  const n = pillars.length - 1;
  const at = (k: number) => graphics(b, pillars[k] - 60, pillars[k] + 60, -7.96);
  geranium(at(1), pillars[1], capOf(1) - 13);
  snakePlant(at(3), pillars[3] - 2, capOf(3) - 13);
  cactus(at(n - 1), pillars[n - 1] + 4, capOf(n - 1) - 13);
  const mid = (k: number, t: number) => pillars[k] + PILLAR / 2 + (pillars[k + 1] - pillars[k] - PILLAR) * t;
  const patch = graphics(b, mid(2, 0.5), mid(2, 0.5) + 1, -7.97);
  brickPatch(patch, mid(2, 0.64), panelTop(mid(2, 0.64)) + 50, 66, 36);
  const second = graphics(b, mid(n - 2, 0.3), mid(n - 2, 0.3) + 1, -7.97);
  brickPatch(second, mid(n - 2, 0.3), panelTop(mid(n - 2, 0.3)) + 40, 48, 28);
  const bk = Math.max(0, Math.min(n - 1, 4));
  const bg = graphics(b, mid(bk, 0), mid(bk, 1), -7.95);
  bougainvillea(bg, mid(bk, 0.04) - 10, mid(bk, 0.96) + 10, panelTop);
}

export function drawStairParapet(b: Builder, course: Course, street: number) {
  const set = course.set as FeiraSet;
  const x0 = Math.max(set.stairs.x0 - 700, Math.min(street + 2, set.stairs.x0 - 210));
  const x1 = set.plaza.x0 - 30;
  const foot = (x: number) => b.backY(x) + 4;
  const top = (x: number) => b.backY(x) - WALL_H;
  const strip = (xa: number, xb: number, fn: (x: number) => number) => {
    const pts: Pt[] = [];
    for (let x = xa; x < xb; x += 20) pts.push(v(x, fn(x)));
    pts.push(v(xb, fn(xb)));
    return pts;
  };
  const count = Math.max(1, Math.round((x1 - x0) / PANEL));
  const pillars: number[] = [];
  for (let k = 0; k <= count; k += 1) pillars.push(x0 + PILLAR / 2 + ((x1 - x0 - PILLAR) * k) / count);
  for (let k = 0; k < count; k += 1) {
    const xa = pillars[k] + PILLAR / 2 - 2;
    const xb = pillars[k + 1] - PILLAR / 2 + 2;
    const g = graphics(b, xa, xb, -8);
    g.fillStyle(WALL, 1);
    fillStrip(g, strip(xa, xb, (x) => top(x) + 6), strip(xa, xb, foot));
    g.fillStyle(BARRADO, 1);
    fillStrip(g, strip(xa, xb, (x) => foot(x) - BAR_H), strip(xa, xb, foot));
    g.fillStyle(HEX.ink, 0.1);
    fillStrip(g, strip(xa, xb, (x) => top(x) + 6), strip(xa, xb, (x) => top(x) + 18));
    g.lineStyle(3, BARRADO_DEEP, 1);
    g.strokePoints(strip(xa, xb, (x) => foot(x) - BAR_H), false);
    g.fillStyle(COPING, 1);
    fillStrip(g, strip(xa, xb, (x) => top(x) - 8), strip(xa, xb, (x) => top(x) + 7));
    g.fillStyle(COPING_FACE, 1);
    fillStrip(g, strip(xa, xb, (x) => top(x) + 1), strip(xa, xb, (x) => top(x) + 7));
    g.lineStyle(4.5, HEX.ink, 1);
    g.strokePoints(strip(xa, xb, (x) => top(x) - 8), false);
    g.strokePoints(strip(xa, xb, (x) => top(x) + 7), false);
    g.strokePoints(strip(xa, xb, foot), false);
  }
  const capOf = (k: number) => Math.min(top(pillars[k] - PILLAR / 2), top(pillars[k] + PILLAR / 2)) - (k === 0 || k === count ? 40 : 26);
  pillars.forEach((px, k) => {
    const g = graphics(b, px - 40, px + 40, -7.98);
    const l = px - PILLAR / 2;
    const r = px + PILLAR / 2;
    const cap = capOf(k);
    const body = [v(l, cap), v(r, cap), v(r, foot(r)), v(l, foot(l))];
    g.fillStyle(WALL, 1);
    fan(g, body);
    g.fillStyle(WALL_SHADE, 1);
    fan(g, [v(r - 12, cap), v(r, cap), v(r, foot(r)), v(r - 12, foot(r - 12))]);
    g.fillStyle(BARRADO, 1);
    fan(g, [v(l, foot(l) - BAR_H), v(r, foot(r) - BAR_H), v(r, foot(r)), v(l, foot(l))]);
    g.fillStyle(BARRADO_DEEP, 1);
    fan(g, [v(r - 12, foot(r - 12) - BAR_H), v(r, foot(r) - BAR_H), v(r, foot(r)), v(r - 12, foot(r - 12))]);
    g.lineStyle(3, BARRADO_DEEP, 1);
    g.lineBetween(l, foot(l) - BAR_H, r, foot(r) - BAR_H);
    g.lineStyle(4.5, HEX.ink, 1);
    g.strokePoints(body, true);
    g.fillStyle(HEX.ink, 1);
    fillRound(g, l - 9, cap - 14, PILLAR + 18, 18, 4);
    g.fillStyle(COPING, 1);
    g.fillRect(l - 5, cap - 10, PILLAR + 10, 10);
    g.fillStyle(COPING_FACE, 1);
    g.fillRect(l - 5, cap - 4, PILLAR + 10, 4);
    g.fillStyle(HEX.ink, 0.12);
    g.fillRect(l + 2, cap + 4, PILLAR - 4, 8);
  });
  dressParapet(b, pillars, top, capOf);
  b.taken.push([x0, x1]);
}

export function stairLamps(b: Builder, course: Course) {
  const set = course.set as FeiraSet;
  for (const x of [set.stairs.x0 - 80, set.plaza.x0 - 110]) placed(b, "f-poste-praca", x, 0.9, -7.9, "center", 6);
}
