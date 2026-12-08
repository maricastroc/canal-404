import * as Phaser from "phaser";
import type { AntenaSet, Course } from "../sim/course";
import { heightAt, type Surface } from "../sim/track";
import { HEX } from "@/games/kit/colors";
import { fillOval, fillStrip } from "./tris";
import { placed } from "./sample";
import { STREET, type Builder } from "./terrain";

const CURB_W = 26;
const NEAR = 92;
const SKIRT = 150;
const RISE = 22;
const STEEP = 0.2;
const SPAN = 900;
const JOINTS = [-92, -46, 0, 46];
const HEAD = 260;

const TREADS = [0xdcd5e6, 0xd5cde0, 0xe1dbea, 0xd8d0e3];
const TREAD_EDGE = 0xaca2c2;
const SLAB = 0xd3cbdf;
const SLAB_LINE = 0xb2a8c6;
const CURB_TOP = 0xcac1d9;
const CURB_FACE = 0xa197b9;
const FACE = 0xbdb3cf;
const PAINT = [0xf47a7a, 0xffa24d, 0xffd65c, 0x9fdc6e, 0x5fd0c0, 0x6cb8f2, 0xa98bef, 0xf58cc8];

const WALL_H = 66;
const PILLAR = 34;
const PANEL = 300;
const COPING = 0xf3eef8;
const COPING_FACE = 0xc9c0da;
const WALL_PAINT = [0xf7a1c6, 0xffd97a, 0x9fe3d4, 0x9fd0f0, 0xffb27a, 0xcbbcf5];

type Pt = Phaser.Math.Vector2;

export type HillFlight = { noses: number[]; rise: number; a: number; z: number };

function v(x: number, y: number) {
  return new Phaser.Math.Vector2(x, y);
}

function fan(g: Phaser.GameObjects.Graphics, pts: readonly Pt[]) {
  for (let i = 1; i + 1 < pts.length; i += 1) g.fillTriangle(pts[0].x, pts[0].y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
}

function hash(n: number) {
  return ((Math.floor(n) * 2654435761) ^ 0x5bd1e995) >>> 0;
}

export function hillFlights(course: Course): HillFlight[] {
  const road = course.surfaces[0];
  const set = course.set as AntenaSet;
  const ground = (x: number) => heightAt(road, x);
  const slope = (x: number) => (ground(x + 8) - ground(x - 8)) / 16;
  return set.stairs.map((st) => {
    let a = st.x0;
    while (slope(a - 4) >= STEEP) a -= 4;
    let z = st.x1;
    while (slope(z + 4) >= STEEP) z += 4;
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
    return { noses, rise, a, z };
  });
}

export function hillFloor(course: Course, flights: HillFlight[]) {
  const road = course.surfaces[0];
  return (x: number) => {
    const f = flights.find((q) => x > q.a && x < q.z);
    if (!f) return heightAt(road, x);
    const k = f.noses.findIndex((n) => n >= x);
    return heightAt(road, f.noses[Math.max(1, k)]);
  };
}

function along(road: Surface, xa: number, xb: number, off: number, step = 24) {
  const pts: Pt[] = [];
  for (let x = xa; x < xb; x += step) pts.push(v(x, heightAt(road, x) + off));
  pts.push(v(xb, heightAt(road, xb) + off));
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

function curb(g: Phaser.GameObjects.Graphics, road: Surface, xa: number, xb: number) {
  g.fillStyle(CURB_TOP, 1);
  fillStrip(g, along(road, xa, xb, -(STREET + CURB_W)), along(road, xa, xb, -STREET));
  g.lineStyle(2.5, CURB_FACE, 1);
  g.beginPath();
  for (let x = Math.ceil(xa / 110) * 110; x < xb; x += 110) {
    g.moveTo(x, heightAt(road, x) - (STREET + CURB_W) + 3);
    g.lineTo(x, heightAt(road, x) - STREET - 3);
  }
  g.strokePath();
  g.lineStyle(5, HEX.ink, 1);
  g.strokePoints(along(road, xa, xb, -(STREET + CURB_W)), false);
}

function landing(g: Phaser.GameObjects.Graphics, road: Surface, xa: number, xb: number) {
  g.fillStyle(SLAB, 1);
  fillStrip(g, along(road, xa, xb, -STREET), along(road, xa, xb, NEAR));
  g.fillStyle(0xffffff, 0.14);
  fillStrip(g, along(road, xa, xb, -STREET), along(road, xa, xb, -STREET + 30));
  g.fillStyle(HEX.ink, 0.05);
  fillStrip(g, along(road, xa, xb, 40), along(road, xa, xb, NEAR));
  g.lineStyle(2.5, SLAB_LINE, 1);
  for (const d of [-STREET + 44, -40, 40]) g.strokePoints(along(road, xa, xb, d), false);
  g.lineStyle(6, HEX.sun, 0.9);
  g.strokePoints(along(road, xa, xb, NEAR - 12), false);
  g.fillStyle(FACE, 1);
  fillStrip(g, along(road, xa, xb, NEAR), along(road, xa, xb, SKIRT));
  g.fillStyle(HEX.ink, 0.12);
  fillStrip(g, along(road, xa, xb, NEAR + 18), along(road, xa, xb, SKIRT));
  g.lineStyle(3, CURB_FACE, 1);
  g.beginPath();
  for (let x = Math.ceil(xa / 120) * 120; x < xb; x += 120) {
    g.moveTo(x, heightAt(road, x) + NEAR + 20);
    g.lineTo(x, heightAt(road, x) + SKIRT - 4);
  }
  g.strokePath();
  g.lineStyle(6, HEX.ink, 1);
  g.strokePoints(along(road, xa, xb, NEAR), false);
  g.lineStyle(4, HEX.ink, 0.9);
  g.strokePoints(along(road, xa, xb, SKIRT), false);
  curb(g, road, xa, xb);
}

function treads(g: Phaser.GameObjects.Graphics, road: Surface, f: HillFlight, k0: number, k1: number) {
  const { noses, rise } = f;
  const ground = (x: number) => heightAt(road, x);
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    const w = xb - xa;
    g.fillStyle(TREADS[hash(k * 3 + f.a) % TREADS.length], 1);
    g.fillRect(xa, h - STREET, w, STREET + NEAR);
    g.fillStyle(0xffffff, 0.12);
    g.fillRect(xa, h - STREET, w, 34);
    g.fillStyle(HEX.ink, 0.05);
    g.fillRect(xa, h + 44, w, NEAR - 44);
    const shade = Math.min(rise * 0.6, w * 0.3);
    g.fillStyle(HEX.ink, 0.07);
    g.fillRect(xa, h - STREET, shade, STREET + NEAR);
    g.fillStyle(0xffffff, 0.4);
    g.fillRect(xb - 3, h - STREET, 2.5, STREET + NEAR);
  }
  g.lineStyle(3, TREAD_EDGE, 1);
  for (const d of JOINTS) {
    const saw: Pt[] = [v(noses[k0 - 1], ground(noses[k0 - 1]) - d)];
    for (let k = k0; k <= k1; k += 1) {
      const h = ground(noses[k]);
      saw.push(v(noses[k - 1], h - d), v(noses[k], h - d));
    }
    g.strokePoints(saw, false);
  }
}

function curbFace(g: Phaser.GameObjects.Graphics, road: Surface, f: HillFlight, k0: number, k1: number) {
  const { noses } = f;
  const ground = (x: number) => heightAt(road, x);
  g.fillStyle(CURB_FACE, 1);
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    const edge = along(road, xa, xb, -STREET, 8);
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

function stepEnds(g: Phaser.GameObjects.Graphics, road: Surface, f: HillFlight, k0: number, k1: number, offset: number) {
  const { noses, rise } = f;
  const ground = (x: number) => heightAt(road, x);
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const xb = noses[k];
    const h = ground(xb);
    const paint = PAINT[(k + offset) % PAINT.length];
    const top = h + NEAR;
    const body = [v(xa, top), v(xb, top), v(xb, ground(xb) + SKIRT), v(xa, ground(xa) + SKIRT)];
    g.fillStyle(paint, 1);
    fan(g, body);
    g.fillStyle(HEX.ink, 0.16);
    fan(g, [v(xa, top + rise), v(xb, top + rise), v(xb, ground(xb) + SKIRT), v(xa, ground(xa) + SKIRT)]);
    g.fillStyle(0xffffff, 0.3);
    g.fillRect(xa, top + 3, xb - xa - 2, 5);
  }
  g.lineStyle(3, HEX.ink, 0.35);
  g.beginPath();
  for (let k = k0; k <= k1; k += 1) {
    const xa = noses[k - 1];
    const h = ground(noses[k]);
    g.moveTo(xa, h + NEAR);
    g.lineTo(xa, ground(xa) + SKIRT);
  }
  g.strokePath();
  g.lineStyle(4, HEX.ink, 0.9);
  g.strokePoints(along(road, noses[k0 - 1], noses[k1], SKIRT), false);
  const saw: Pt[] = [v(noses[k0 - 1], ground(noses[k0 - 1]) + NEAR)];
  for (let k = k0; k <= k1; k += 1) {
    const h = ground(noses[k]);
    saw.push(v(noses[k - 1], h + NEAR), v(noses[k], h + NEAR));
  }
  g.lineStyle(6, HEX.ink, 1);
  g.strokePoints(saw, false);
}

function threshold(g: Phaser.GameObjects.Graphics, road: Surface, x: number, w: number) {
  g.fillStyle(CURB_FACE, 1);
  fillStrip(g, along(road, x, x + w, -(STREET + CURB_W)), along(road, x, x + w, NEAR));
  g.fillStyle(0xffffff, 0.35);
  fillStrip(g, along(road, x + 2, x + 4, -(STREET + CURB_W) + 3), along(road, x + 2, x + 4, NEAR - 3));
  g.lineStyle(3, HEX.ink, 0.7);
  g.strokePoints([...along(road, x, x + w, -(STREET + CURB_W)), ...along(road, x, x + w, NEAR).reverse()], true);
}

export function stairwaySpan(course: Course) {
  const flights = hillFlights(course);
  const set = course.set as AntenaSet;
  return { x0: flights[0].a - HEAD, x1: set.plaza.x0, flights };
}

export function drawHillStairs(b: Builder, course: Course) {
  const road = course.surfaces[0];
  const { x0, x1, flights } = stairwaySpan(course);
  const flats: [number, number][] = [];
  let from = x0;
  for (const f of flights) {
    flats.push([from, f.a]);
    from = f.z;
  }
  flats.push([from, x1]);
  for (const [xa, xb] of flats) for (const [pa, pb] of pieces(xa, xb)) landing(graphics(b, pa, pb, 0.5), road, pa, pb);
  let offset = 0;
  for (const f of flights) {
    const { noses } = f;
    for (let k = 1; k < noses.length; ) {
      let k1 = k;
      while (k1 + 1 < noses.length && noses[k1 + 1] - noses[k - 1] <= SPAN) k1 += 1;
      const g = graphics(b, noses[k - 1], noses[k1], 0.5);
      treads(g, road, f, k, k1);
      curb(g, road, noses[k - 1], noses[k1]);
      curbFace(g, road, f, k, k1);
      stepEnds(g, road, f, k, k1, offset);
      k = k1 + 1;
    }
    offset += noses.length - 1;
  }
  threshold(graphics(b, x0 - 6, x0 + 6, 0.52), road, x0 - 6, 12);
  threshold(graphics(b, x1 - 6, x1 + 6, 0.52), road, x1 - 6, 12);
}

function blobs(g: Phaser.GameObjects.Graphics, list: [number, number, number, number, number][], line = 3) {
  g.fillStyle(HEX.ink, 1);
  for (const [x, y, w, h] of list) fillOval(g, x, y, w + line * 2, h + line * 2, 9);
  for (const [x, y, w, h, color] of list) {
    g.fillStyle(color, 1);
    fillOval(g, x, y, w, h, 9);
  }
}

function planter(g: Phaser.GameObjects.Graphics, x: number, base: number, k: number) {
  const leaves: [number, number, number, number, number][] = [
    [x - 12, base - 34, 20, 16, HEX.leafDeep],
    [x + 11, base - 36, 20, 16, HEX.leafDeep],
    [x, base - 44, 22, 20, HEX.leaf],
  ];
  if (k % 3 !== 2) leaves.push([x - 8, base - 52, 11, 11, [HEX.tomato, HEX.sun, HEX.bubblegum][k % 3]], [x + 9, base - 50, 10, 10, [HEX.sun, HEX.bubblegum, HEX.tomato][k % 3]]);
  blobs(g, leaves);
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x - 19, base - 30, 38, 32);
  g.fillStyle(0xe6e9ef, 1);
  g.fillRect(x - 15, base - 26, 30, 25);
  g.fillStyle(PAINT[(k * 3) % PAINT.length], 1);
  g.fillRect(x - 15, base - 19, 30, 9);
  g.fillStyle(0xffffff, 0.45);
  g.fillRect(x - 12, base - 24, 4, 20);
}

function motif(g: Phaser.GameObjects.Graphics, kind: number, x: number, y: number) {
  if (kind === 0) {
    g.fillStyle(HEX.ink, 1);
    fillOval(g, x, y, 34, 34, 16);
    g.fillStyle(HEX.sun, 1);
    fillOval(g, x, y, 26, 26, 16);
    g.lineStyle(4, HEX.sun, 1);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      g.lineBetween(x + Math.cos(a) * 22, y + Math.sin(a) * 22, x + Math.cos(a) * 30, y + Math.sin(a) * 30);
    }
    return;
  }
  if (kind === 1) {
    g.lineStyle(7, 0xffffff, 0.85);
    const pts: Pt[] = [];
    for (let k = 0; k <= 16; k += 1) pts.push(v(x - 60 + k * 7.5, y + Math.sin(k * 0.9) * 7));
    g.strokePoints(pts, false);
    return;
  }
  const kite = [v(x, y - 22), v(x + 16, y), v(x, y + 22), v(x - 16, y)];
  g.fillStyle(HEX.ink, 1);
  fan(g, kite.map((p) => v(x + (p.x - x) * 1.25, y + (p.y - y) * 1.2)));
  g.fillStyle(HEX.tomato, 1);
  fan(g, kite);
  g.fillStyle(HEX.sun, 1);
  fan(g, [kite[0], kite[1], v(x, y)]);
  fan(g, [kite[2], kite[3], v(x, y)]);
  g.lineStyle(2.5, HEX.ink, 0.8);
  g.beginPath();
  g.moveTo(x, y + 22);
  for (let k = 1; k <= 5; k += 1) g.lineTo(x + Math.sin(k) * 7, y + 22 + k * 8);
  g.strokePath();
}

export function drawHillParapet(b: Builder, course: Course) {
  const { x0, x1, flights } = stairwaySpan(course);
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
    const paint = WALL_PAINT[(k * 5) % WALL_PAINT.length];
    g.fillStyle(paint, 1);
    fillStrip(g, strip(xa, xb, (x) => top(x) + 6), strip(xa, xb, foot));
    g.fillStyle(HEX.ink, 0.1);
    fillStrip(g, strip(xa, xb, (x) => foot(x) - 14), strip(xa, xb, foot));
    g.fillStyle(0xffffff, 0.18);
    fillStrip(g, strip(xa, xb, (x) => top(x) + 6), strip(xa, xb, (x) => top(x) + 16));
    if (hash(k * 17) % 3 === 0) {
      const mx = (xa + xb) / 2;
      motif(g, k % 3, mx, (top(mx) + foot(mx)) / 2 + 4);
    }
    g.fillStyle(COPING, 1);
    fillStrip(g, strip(xa, xb, (x) => top(x) - 7), strip(xa, xb, (x) => top(x) + 6));
    g.fillStyle(COPING_FACE, 1);
    fillStrip(g, strip(xa, xb, (x) => top(x)), strip(xa, xb, (x) => top(x) + 6));
    g.lineStyle(4.5, HEX.ink, 1);
    g.strokePoints(strip(xa, xb, (x) => top(x) - 7), false);
    g.strokePoints(strip(xa, xb, (x) => top(x) + 6), false);
    g.strokePoints(strip(xa, xb, foot), false);
  }
  const capOf = (k: number) => Math.min(top(pillars[k] - PILLAR / 2), top(pillars[k] + PILLAR / 2)) - 16;
  pillars.forEach((px, k) => {
    const g = graphics(b, px - 40, px + 40, -7.98);
    const l = px - PILLAR / 2;
    const r = px + PILLAR / 2;
    const cap = capOf(k);
    const body = [v(l, cap), v(r, cap), v(r, foot(r)), v(l, foot(l))];
    g.fillStyle(COPING, 1);
    fan(g, body);
    g.fillStyle(COPING_FACE, 1);
    fan(g, [v(r - 9, cap), v(r, cap), v(r, foot(r)), v(r - 9, foot(r - 9))]);
    g.lineStyle(4.5, HEX.ink, 1);
    g.strokePoints(body, true);
    g.fillStyle(HEX.ink, 1);
    g.fillRect(l - 7, cap - 12, PILLAR + 14, 15);
    g.fillStyle(COPING, 1);
    g.fillRect(l - 4, cap - 9, PILLAR + 8, 9);
    if (k % 2 === 1) planter(graphics(b, px - 40, px + 40, -7.97), px, cap - 11, k);
  });
  for (const f of flights.slice(1)) placed(b, "s-poste", f.a - 160, 0.62, -7.9, "center", 6);
  placed(b, "s-poste", x0 + 120, 0.62, -7.9, "center", 6);
  b.taken.push([x0, x1]);
}
