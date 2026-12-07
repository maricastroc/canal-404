import * as Phaser from "phaser";
import type { RaceCopy } from "../copy";
import type { ArraiaSet, Course } from "../sim/course";
import { heightAt, type Obstacle, type Surface } from "../sim/track";
import { HEX } from "@/games/kit/colors";
import type { Extra } from "./cast";
import { finishSign, PAD, placed, SAMPLE_RES, type SignSpec } from "./sample";
import { LANE_DEPTHS, LANE_OFFSETS, STREET, type Builder } from "./terrain";

const SIGN_INK = "#c4352c";
const STALL_KINDS = ["pescaria", "pipoca", "milho", "maca", "correio", "argola"] as const;
const FESTA_KIDS = ["caipira", "trancas", "florida", "lenco", "pipoqueira", "milheiro"] as const;
const STANDING = ["caipira", "trancas", "florida", "lenco"] as const;
const DANCERS = ["caipira", "trancas", "lenco", "florida", "milheiro", "pipoqueira"] as const;
const BAND = ["sanfona", "zabumba", "triangulo"] as const;
const NAMES = [
  ...STALL_KINDS.map((k) => `barraca-${k}`),
  "barril",
  "feno",
  "portao-escola",
  "muro-escola-a",
  "muro-escola-b",
  "fogueira",
  "fogo-a",
  "fogo-b",
  "palco",
  ...FESTA_KIDS.flatMap((k) => [`torcida-${k}-idle`, `torcida-${k}-cheer`]),
  ...STANDING.flatMap((k) => [`festa-${k}-idle`, `festa-${k}-cheer`]),
  ...DANCERS.flatMap((k) => [`danca-${k}-a`, `danca-${k}-b`]),
  ...BAND.flatMap((k) => [`banda-${k}-a`, `banda-${k}-b`]),
  "bg-morro-noite",
  "bg-morro-luzes",
  "bg-escola",
  "bg-escola-luzes",
];

export const NIGHT = { far: "j-bg-morro-noite", farLights: "j-bg-morro-luzes", mid: "j-bg-escola", midLights: "j-bg-escola-luzes" } as const;

export const KID_UNIT = 156 / 180;
export const KID_BOX_H = 256;
export const DANCER_KEYS = DANCERS.map((k) => [`j-danca-${k}-a`, `j-danca-${k}-b`] as const);
export const BAND_KEYS = BAND.map((k) => [`j-banda-${k}-a`, `j-banda-${k}-b`] as const);
export const FINISH_FANS: readonly Extra[] = STANDING.map((k) => ({ id: `festa-${k}`, kind: "full", idle: `j-festa-${k}-idle`, cheer: `j-festa-${k}-cheer`, height: KID_BOX_H * KID_UNIT }));
export const FIRE_ART = { w: 240, h: 150, top: 62, flameH: 260, scale: 0.6, lift: 118 } as const;
const STAGE_ART = { w: 820, h: 430, deck: 340, band: [230, 330, 600], host: 455, scale: 0.72 } as const;
const STAGE_SIGN: SignSpec = { key: "j-palco", scale: STAGE_ART.scale, w: STAGE_ART.w, h: STAGE_ART.h, text: { x: 410, y: 48, w: 290, h: 34, rot: 0, color: SIGN_INK, wrap: 600 }, depth: -6.5 };

const FAN_HEIGHT = 150;
export const CROWD_TINT = 0xcfcbe6;
const DECOR_TINT = 0xdedaf0;

export const FESTA_FANS: readonly Extra[] = FESTA_KIDS.map((k) => ({ id: `festa-${k}`, kind: "bust", idle: `j-torcida-${k}-idle`, cheer: `j-torcida-${k}-cheer`, height: FAN_HEIGHT }));

const SEATED = { box: 256, hip: 146, bottom: 196 } as const;
const STANDS = { rows: 3, rise: 74, tread: 18, base: 34, back: 80, step: 30, smooth: 700, lift: 40, seat: 70, joint: 150 } as const;
const RISER = 0x8f89b0;
const CONCRETE = 0xb6b0cd;
const CONCRETE_DARK = 0x77719a;
const NOSE = 0xc9a654;
const GATE = { w: 760, h: 480, sign: { x: 380, y: 64, w: 460 }, plaque: { x: 88, y: 300, w: 84 }, scale: 0.72 } as const;
const WALL = { w: 600, scale: 0.72 } as const;

export const ARRAIA_FILES: [string, string][] = NAMES.map((n) => [`j-${n}`, n]);

const STALL = { w: 320, h: 330, sign: { y: 38, w: 196 }, scale: 0.72 } as const;

const PIECE = 900;
const FLAG_COLORS = [0xef4f43, 0xffc83d, 0x3fc6a8, 0x6fb6ff, 0xf27aa8, 0xfffaf0];
const TENT_COLORS: [number, number][] = [
  [0xef4f43, 0xfbf5e6],
  [0x3f8fd9, 0xfbf5e6],
  [0xf2a93b, 0xfbf5e6],
  [0x3fae6a, 0xfbf5e6],
];

function v(x: number, y: number) {
  return new Phaser.Math.Vector2(x, y);
}

export function arraiaSet(course: Course) {
  return course.set?.kind === "arraia" ? course.set : null;
}

function pieces(x0: number, x1: number, each: (a: number, b: number) => void) {
  for (let a = x0; a < x1; a += PIECE) each(a, Math.min(x1, a + PIECE));
}

function bunting(b: Builder, x0: number, x1: number, lift: number, depth: number) {
  pieces(x0, x1, (a, c) => {
    const g = b.add(b.chunkFor(a + 10), b.scene.add.graphics());
    g.setDepth(depth);
    const span = 300;
    for (let x = Math.floor(a / span) * span; x < c; x += span) {
      const ya = b.backY(x) - lift;
      const yb = b.backY(x + span) - lift;
      const curve = new Phaser.Curves.QuadraticBezier(v(x, ya), v(x + span / 2, (ya + yb) / 2 + 46), v(x + span, yb));
      g.lineStyle(3, HEX.ink, 0.8);
      curve.draw(g, 16);
      for (let k = 1; k < 8; k += 1) {
        const p = curve.getPoint(k / 8);
        g.fillStyle(HEX.ink, 0.85);
        g.fillTriangle(p.x - 14, p.y - 2, p.x + 14, p.y - 2, p.x, p.y + 26);
        g.fillStyle(FLAG_COLORS[(Math.floor(x / span) + k) % FLAG_COLORS.length], 1);
        g.fillTriangle(p.x - 10, p.y, p.x + 10, p.y, p.x, p.y + 20);
      }
    }
  });
}

export function standsGeometry(b: Builder, course: Course) {
  const set = course.set as ArraiaSet;
  const x0 = set.stands[0] - 640;
  const x1 = set.standsEnd + 260;
  const n = Math.ceil((x1 - x0) / STANDS.step) + 1;
  const ys: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const x = x0 + i * STANDS.step;
    let sum = 0;
    let k = 0;
    for (let d = -STANDS.smooth; d <= STANDS.smooth; d += 100) {
      sum += b.backY(x + d);
      k += 1;
    }
    ys.push(sum / k - STANDS.lift);
  }
  const line = (x: number) => {
    const t = Phaser.Math.Clamp((x - x0) / STANDS.step, 0, n - 1);
    const i = Math.floor(t);
    const f = t - i;
    return ys[i] * (1 - f) + ys[Math.min(i + 1, n - 1)] * f;
  };
  const seatY = (x: number, row: number) => line(x) - STANDS.base - row * STANDS.rise;
  const aisles: number[] = [];
  for (let x = x0 + 900; x < x1 - 500; x += 1800) aisles.push(x);
  return { x0, x1, line, seatY, aisles };
}

export function standsDepth(row: number, people: boolean) {
  return -6.4 + (STANDS.rows - 1 - row) * 0.04 + (people ? 0.02 : 0);
}

export function standsSeats(b: Builder, course: Course) {
  const geo = standsGeometry(b, course);
  const seats: { x: number; y: number; depth: number; who: Extra }[] = [];
  const k = FAN_HEIGHT / SEATED.box;
  for (let row = 0; row < STANDS.rows; row += 1) {
    for (let x = geo.x0 + 70 + row * 29; x < geo.x1 - 60; x += STANDS.seat) {
      if (geo.aisles.some((a) => Math.abs(a - x) < 60)) continue;
      const h = (Math.imul(Math.floor(x), 2654435761) >>> 0) ^ (row * 97);
      if (h % 20 < 9) continue;
      seats.push({ x, y: geo.seatY(x, row) + STANDS.tread / 2 + (SEATED.bottom - SEATED.hip) * k, depth: standsDepth(row, true), who: FESTA_FANS[(h >>> 4) % FESTA_FANS.length] });
    }
  }
  return seats;
}

function stands(b: Builder, course: Course) {
  const geo = standsGeometry(b, course);
  pieces(geo.x0, geo.x1, (a, c) => {
    const ch = b.chunkFor(a + 10);
    const xs: number[] = [];
    for (let x = a; x <= c; x += 30) xs.push(x);
    if (xs[xs.length - 1] !== c) xs.push(c);
    const band = (g: Phaser.GameObjects.Graphics, top: (x: number) => number, bottom: (x: number) => number, color: number, alpha = 1) => {
      g.fillStyle(color, alpha);
      g.fillPoints([...xs.map((x) => v(x, top(x))), ...xs.slice().reverse().map((x) => v(x, bottom(x)))], true);
    };
    const stroke = (g: Phaser.GameObjects.Graphics, y: (x: number) => number, w: number) => {
      g.lineStyle(w, HEX.ink, 1);
      g.strokePoints(xs.map((x) => v(x, y(x))), false);
    };
    const R = STANDS.rows;
    const top = (x: number) => geo.seatY(x, R - 1) - STANDS.back;
    const back = b.add(ch, b.scene.add.graphics());
    back.setDepth(standsDepth(R - 1, false) - 0.01);
    band(back, (x) => top(x) - 4, (x) => geo.seatY(x, R - 1) + 2, HEX.ink);
    band(back, top, (x) => geo.seatY(x, R - 1), CONCRETE_DARK);
    band(back, (x) => top(x) + 18, (x) => top(x) + 26, 0x7f7a9c);
    for (let x = Math.ceil(a / 150) * 150; x <= c; x += 150) {
      back.fillStyle(HEX.ink, 1);
      back.fillRect(x - 5, top(x) - 46, 10, 48);
      back.fillStyle(HEX.steel, 1);
      back.fillRect(x - 2, top(x) - 44, 4, 44);
    }
    stroke(back, (x) => top(x) - 46, 5);
    back.lineStyle(2.5, 0x8a96aa, 1);
    back.strokePoints(xs.map((x) => v(x, top(x) - 46)), false);
    stroke(back, top, 3);
    for (let row = R - 1; row >= 0; row -= 1) {
      const g = b.add(ch, b.scene.add.graphics());
      g.setDepth(standsDepth(row, false));
      const seat = (x: number) => geo.seatY(x, row);
      const face = (x: number) => seat(x) + STANDS.tread;
      const foot = (x: number) => seat(x) + STANDS.rise;
      const floor = (x: number) => Math.max(b.backY(x), geo.line(x)) + 70;
      if (row === 0) {
        band(g, foot, floor, HEX.ink);
        band(g, (x) => foot(x) + 4, floor, CONCRETE_DARK);
        band(g, (x) => foot(x) + 16, (x) => foot(x) + 22, NOSE, 0.9);
      }
      band(g, (x) => seat(x) - 3, foot, HEX.ink);
      band(g, face, (x) => foot(x) - 2, RISER);
      band(g, face, (x) => face(x) + 8, 0x000000, 0.16);
      band(g, seat, face, CONCRETE);
      band(g, (x) => face(x) - 5, face, NOSE);
      band(g, (x) => seat(x) + 2, (x) => seat(x) + 5, 0xffffff, 0.4);
      stroke(g, seat, 3);
      stroke(g, face, 2);
      g.lineStyle(2, 0x68628a, 1);
      for (let x = Math.ceil(a / STANDS.joint) * STANDS.joint; x <= c; x += STANDS.joint) {
        g.lineBetween(x, seat(x) + 2, x, face(x) - 5);
        g.lineBetween(x, face(x) + 2, x, foot(x) - 3);
      }
      for (const ax of geo.aisles) {
        if (ax + 40 < a || ax - 40 > c) continue;
        const ys = seat(ax);
        const yf = foot(ax);
        g.fillStyle(HEX.ink, 1);
        g.fillRect(ax - 37, ys - 2, 74, yf - ys + 2);
        g.fillStyle(RISER, 1);
        g.fillRect(ax - 35, ys, 70, yf - ys - 2);
        for (let k = 1; k < 3; k += 1) {
          const y = ys + ((yf - ys) * k) / 3;
          g.fillStyle(NOSE, 0.6);
          g.fillRect(ax - 35, y - 3, 70, 4);
          g.lineStyle(1.5, HEX.ink, 1);
          g.lineBetween(ax - 35, y + 1, ax + 35, y + 1);
        }
        g.fillStyle(NOSE, 0.6);
        g.fillRect(ax - 35, ys, 70, 4);
        g.lineStyle(4, HEX.ink, 1);
        g.lineBetween(ax, ys - 44, ax, yf);
        g.lineStyle(1.5, 0x8a96aa, 1);
        g.lineBetween(ax, ys - 42, ax, yf);
      }
    }
  });
}

function standsCaps(b: Builder, course: Course) {
  const geo = standsGeometry(b, course);
  for (const [x, dir] of [[geo.x0, 1], [geo.x1, -1]] as const) {
    const g = b.add(b.chunkFor(x), b.scene.add.graphics());
    g.setDepth(standsDepth(0, true) + 0.01);
    const top = geo.seatY(x, STANDS.rows - 1) - STANDS.back - 10;
    const bottom = Math.max(b.backY(x), geo.line(x)) + 70;
    const w = 34;
    const x0 = dir > 0 ? x - 6 : x - w + 6;
    g.fillStyle(HEX.ink, 1);
    g.fillRect(x0 - 4, top - 4, w + 8, bottom - top + 8);
    g.fillStyle(CONCRETE_DARK, 1);
    g.fillRect(x0, top, w, bottom - top);
    g.fillStyle(CONCRETE, 1);
    g.fillRect(x0, top, w, 12);
    g.fillStyle(NOSE, 1);
    g.fillRect(x0, top + 30, w, 8);
  }
}

function gate(b: Builder, x: number, copy: RaceCopy) {
  if (!b.scene.textures.exists("j-portao-escola")) return null;
  const k = GATE.scale;
  const { img, w, y } = placed(b, "j-portao-escola", x, k, -6.5, "left", 6);
  img.setTint(DECOR_TINT);
  const ch = b.chunkFor(x + w / 2);
  const sign = b.add(ch, b.scene.add.text(x + GATE.sign.x * k, y - (GATE.h - GATE.sign.y) * k, copy.arraia.gate, { fontFamily: b.fonts.display, fontSize: "30px", color: SIGN_INK }));
  sign.setOrigin(0.5, 0.45).setDepth(-6.45);
  const room = GATE.sign.w * k - 24;
  if (sign.width > room) sign.setScale(room / sign.width);
  const plaque = b.add(ch, b.scene.add.text(x + GATE.plaque.x * k, y - (GATE.h - GATE.plaque.y) * k, copy.arraia.school, { fontFamily: b.fonts.display, fontSize: "14px", color: "#3f5fa8" }));
  plaque.setOrigin(0.5, 0.45).setDepth(-6.45);
  const fit = GATE.plaque.w * k - 8;
  if (plaque.width > fit) plaque.setScale(fit / plaque.width);
  return { x0: x, x1: x + w };
}

function walls(b: Builder, x0: number, x1: number, skip: { x0: number; x1: number } | null) {
  const k = WALL.scale;
  let x = x0;
  let i = 0;
  while (x + WALL.w * k * 0.5 < x1) {
    if (skip && x + WALL.w * k > skip.x0 - 10 && x < skip.x1 + 10) {
      x = skip.x1 + 10;
      continue;
    }
    const key = i % 2 === 0 ? "j-muro-escola-a" : "j-muro-escola-b";
    if (!b.scene.textures.exists(key)) return;
    const { img, w } = placed(b, key, x, k, -6.55, "left", 10);
    img.setTint(DECOR_TINT);
    x += w - 2;
    i += 1;
  }
}

function stallSign(b: Builder, x: number, y: number, text: string) {
  const label = b.add(b.chunkFor(x), b.scene.add.text(x, y, text, { fontFamily: b.fonts.display, fontSize: "20px", color: SIGN_INK }));
  const room = STALL.sign.w * STALL.scale - 16;
  label.setOrigin(0.5, 0.45).setDepth(-6.55);
  if (label.width > room) label.setScale(room / label.width);
}

function stallRow(b: Builder, copy: RaceCopy, x0: number, x1: number, first: number) {
  const k = STALL.scale;
  let x = x0;
  let i = first;
  while (x + STALL.w * k < x1) {
    const kind = STALL_KINDS[i % STALL_KINDS.length];
    const key = `j-barraca-${kind}`;
    if (!b.scene.textures.exists(key)) return i;
    const { img, w, y } = placed(b, key, x, k, -6.6, "left", 4);
    img.setTint(DECOR_TINT);
    stallSign(b, x + (STALL.w / 2) * k, y - (STALL.h - STALL.sign.y) * k, copy.arraia.stalls[kind]);
    x += w + 110 + ((i * 7) % 3) * 70;
    i += 1;
  }
  return i;
}


export function stageX(course: Course) {
  return course.finish + 150;
}

export function stageSpot(b: Builder, course: Course) {
  const k = STAGE_ART.scale;
  const x0 = stageX(course);
  const w = STAGE_ART.w * k;
  const y = b.floorY(x0, x0 + w) + 6;
  const deck = y - (STAGE_ART.h - STAGE_ART.deck) * k;
  return { band: STAGE_ART.band.map((sx) => x0 + sx * k), host: x0 + STAGE_ART.host * k, deck };
}

export function bonfireSpots(course: Course) {
  const set = course.set as ArraiaSet;
  return set.bonfire.map((r) => r.x1 + 300);
}

export function dressArraia(b: Builder, course: Course, copy: RaceCopy) {
  const set = course.set as ArraiaSet;
  const portal = gate(b, set.gate + 900, copy);
  walls(b, course.start - 900, set.stands[0] - 640, portal);
  stands(b, course);
  standsCaps(b, course);
  const next = stallRow(b, copy, set.standsEnd + 420, set.roofRamp.x0 - 80, 0);
  const sections = course.sections;
  const fire = sections.find((s) => s.key === "bonfire")?.x ?? set.bonfire[0].x0;
  stallRow(b, copy, set.roofs[set.roofs.length - 1].x1 + 260, fire - 500, next);
  finishSign(b, STAGE_SIGN, stageX(course), copy.finishSigns.arraia);
  bunting(b, course.start - 600, course.finish + 1200, 300, -6.8);
}

function tent(b: Builder, surface: Surface, road: Surface, index: number) {
  const [stripe, light] = TENT_COLORS[index % TENT_COLORS.length];
  const BAND = 30;
  const FLAP = 12;
  pieces(surface.x0, surface.x1, (a, c) => {
    const ch = b.chunkFor(a + 10);
    const g = b.add(ch, b.scene.add.graphics());
    g.setDepth(-5.5);
    const xs: number[] = [];
    for (let x = a; x <= c; x += 30) xs.push(x);
    if (xs[xs.length - 1] !== c) xs.push(c);
    const top = (x: number) => heightAt(surface, x);
    const floor = (x: number) => Math.min(b.backY(x), heightAt(road, x) - STREET) + 6;
    const under = (x: number) => top(x) + BAND + FLAP;
    const open = (x: number) => floor(x) - under(x);
    g.fillStyle(0x241f45, 0.92);
    g.fillPoints([...xs.map((x) => v(x, under(x) - 4)), ...xs.slice().reverse().map((x) => v(x, Math.max(under(x) - 4, floor(x))))], true);
    g.fillStyle(0xffd98a, 0.12);
    g.fillPoints([...xs.map((x) => v(x, Math.max(under(x), floor(x) - 70))), ...xs.slice().reverse().map((x) => v(x, Math.max(under(x), floor(x))))], true);
    for (let x = Math.ceil(a / 120) * 120; x < c; x += 120) {
      if (open(x) < 70) continue;
      const fy = floor(x);
      g.fillStyle(HEX.ink, 1);
      g.fillRect(x - 54, fy - 44, 108, 46);
      g.fillStyle(0xb06c3f, 1);
      g.fillRect(x - 50, fy - 40, 100, 42);
      g.fillStyle(0xc98b56, 1);
      g.fillRect(x - 56, fy - 50, 112, 10);
      g.lineStyle(3, HEX.ink, 1);
      g.strokeRect(x - 56, fy - 50, 112, 10);
      const goods = Math.floor(x / 120) % 3;
      for (let k = 0; k < 4; k += 1) {
        const gx = x - 36 + k * 24;
        g.fillStyle(HEX.ink, 1);
        if (goods === 0) g.fillCircle(gx, fy - 60, 10);
        else g.fillRoundedRect(gx - 9, fy - 76, 18, 26, 4);
        g.fillStyle(FLAG_COLORS[(k + goods * 2) % FLAG_COLORS.length], 1);
        if (goods === 0) g.fillCircle(gx, fy - 60, 7);
        else g.fillRoundedRect(gx - 6, fy - 73, 12, 20, 3);
      }
    }
    for (let x = Math.ceil(a / 450) * 450; x <= c; x += 450) {
      const y0 = top(x) + BAND - 2;
      const y1 = Math.max(y0 + 10, floor(x));
      g.fillStyle(HEX.ink, 1);
      g.fillRect(x - 9, y0, 18, y1 - y0);
      g.fillStyle(0xb06c3f, 1);
      g.fillRect(x - 5, y0, 10, y1 - y0);
    }
    for (let x = Math.ceil(a / 60) * 60 + 30; x < c; x += 60) {
      if (open(x) < 50) continue;
      const by = under(x) + 10 + Math.sin((x / 60) * Math.PI) * 4;
      g.fillStyle(0xffd98a, 0.28);
      g.fillCircle(x, by, 13);
      g.fillStyle(HEX.ink, 1);
      g.fillEllipse(x, by, 13, 16);
      g.fillStyle(0xfff1b8, 1);
      g.fillEllipse(x, by, 8, 11);
    }
    g.lineStyle(2.5, HEX.ink, 1);
    g.beginPath();
    xs.forEach((x, i) => {
      const y = under(x) + 3 + Math.sin((x / 60) * Math.PI) * 4;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.strokePath();
    g.fillStyle(HEX.ink, 1);
    g.fillPoints([...xs.map((x) => v(x, top(x) - 6)), ...xs.slice().reverse().map((x) => v(x, top(x) + BAND + 4))], true);
    for (let x = Math.floor(a / 40) * 40; x < c; x += 40) {
      const xa = Math.max(a, x);
      const xb = Math.min(c, x + 40);
      if (xb <= xa) continue;
      g.fillStyle(HEX.ink, 1);
      g.fillEllipse((xa + xb) / 2, top((xa + xb) / 2) + BAND + 1, xb - xa + 6, FLAP * 2 + 8);
    }
    for (let x = Math.floor(a / 40) * 40; x < c; x += 40) {
      const xa = Math.max(a, x);
      const xb = Math.min(c, x + 40);
      if (xb <= xa) continue;
      const fill = Math.floor(x / 40) % 2 === 0 ? stripe : light;
      g.fillStyle(fill, 1);
      g.fillEllipse((xa + xb) / 2, top((xa + xb) / 2) + BAND, xb - xa - 2, FLAP * 2);
      g.fillPoints([v(xa, top(xa)), v(xb, top(xb)), v(xb, top(xb) + BAND), v(xa, top(xa) + BAND)], true);
    }
    g.fillStyle(0xffffff, 0.22);
    g.fillPoints([...xs.map((x) => v(x, top(x) + 3)), ...xs.slice().reverse().map((x) => v(x, top(x) + 9))], true);
    g.lineStyle(5, HEX.ink, 1);
    g.strokePoints(xs.map((x) => v(x, top(x))), false);
  });
}

const SHADOW_W: Partial<Record<Obstacle["kind"], number>> = { crate: 118, bin: 92 };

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

export function drawArraia(b: Builder, course: Course) {
  const road = course.surfaces[0];
  course.surfaces.slice(1).forEach((surface, i) => tent(b, surface, road, i));
  obstacleShadows(b, course);
}

function obstacleImage(scene: Phaser.Scene, key: string, height: number) {
  if (!scene.textures.exists(key)) return null;
  const img = scene.add.image(0, 0, key);
  const src = img.texture.getSourceImage();
  const inner = (src.height || 100) - PAD * 2 * SAMPLE_RES;
  img.setScale(height / inner);
  img.setOrigin(0.5, 1 - (PAD * SAMPLE_RES) / (src.height || 100)).setY(4);
  return img;
}

export function arraiaObstacle(scene: Phaser.Scene, o: Obstacle): Phaser.GameObjects.GameObject | null {
  const art = o.kind === "crate" ? obstacleImage(scene, "j-feno", 86) : o.kind === "bin" ? obstacleImage(scene, "j-barril", 90) : null;
  if (art) return art;
  const g = scene.add.graphics();
  if (o.kind === "crate") {
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-52, -86, 104, 88, 10);
    g.fillStyle(0xe8c35a, 1);
    g.fillRoundedRect(-46, -80, 92, 76, 8);
    g.lineStyle(3, 0xb8902f, 1);
    for (let k = 0; k < 5; k += 1) {
      g.beginPath();
      g.moveTo(-40, -70 + k * 14);
      g.lineTo(40, -66 + k * 14);
      g.strokePath();
    }
    g.fillStyle(0x7a4a2a, 1);
    g.fillRect(-26, -82, 8, 80);
    g.fillRect(18, -82, 8, 80);
    return g;
  }
  if (o.kind === "bin") {
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-40, -92, 80, 94, 16);
    g.fillStyle(0x9a5a30, 1);
    g.fillRoundedRect(-34, -86, 68, 82, 12);
    g.fillStyle(0x6e3f22, 1);
    g.fillRect(-34, -74, 68, 10);
    g.fillRect(-34, -28, 68, 10);
    g.fillStyle(0xc98b4a, 0.6);
    g.fillRect(-20, -84, 10, 78);
    return g;
  }
  if (o.kind === "line") {
    for (const [px, top, h] of [[-254, -260 - STREET, 262 + STREET], [254, -260, 262]] as const) {
      g.fillStyle(HEX.ink, 1);
      g.fillRect(px - 9, top - 4, 18, h + 4);
      g.fillStyle(0xb06c3f, 1);
      g.fillRect(px - 5, top, 10, h);
      g.fillStyle(0xffd98a, 0.3);
      g.fillCircle(px, top - 16, 22);
      g.fillStyle(HEX.ink, 1);
      g.fillCircle(px, top - 14, 11);
      g.fillStyle(0xfff1b8, 1);
      g.fillCircle(px, top - 14, 7);
    }
    const rope = new Phaser.Curves.QuadraticBezier(v(-254, -250 - STREET), v(0, 10), v(254, -250));
    g.lineStyle(4, HEX.ink, 1);
    rope.draw(g, 24);
    for (let k = 1; k < 10; k += 1) {
      const p = rope.getPoint(k / 10);
      g.fillStyle(HEX.ink, 1);
      g.fillTriangle(p.x - 22, p.y - 2, p.x + 22, p.y - 2, p.x, p.y + 52);
      g.fillStyle(FLAG_COLORS[k % FLAG_COLORS.length], 1);
      g.fillTriangle(p.x - 17, p.y + 1, p.x + 17, p.y + 1, p.x, p.y + 44);
    }
    return g;
  }
  g.destroy();
  return null;
}
