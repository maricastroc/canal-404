import * as Phaser from "phaser";
import { INK } from "./cart";
import type { RaceCopy } from "../copy";
import type { ArlindoSet, Course } from "../sim/course";
import type { Extra } from "./cast";
import { STREET, STREET_SPOTS, type Builder, type Zone } from "./terrain";

export const SAMPLE_RES = 1.5;
export const PAD = 8;
export const SIDE = PAD + 36;

const FACADES = ["facade-sobrado-rosa", "facade-sobrado-agua", "facade-terrea-amarelo", "facade-terrea-lilas", "facade-mercadinho-pessego", "facade-puxadinho-ceu"];
const PROPS = ["muro-rosa", "muro-agua", "poste", "ipe", "orelhao", "lixeira", "pipa", "facade-arlindo", "bg-morro", "bg-telhados", "caminhao", "caminhao-luz", "lixeirao", "garagem", "cerca", "caixas", "lata"];
const PEOPLE = ["vizinha-zeze", "vizinho-tonho", "vizinho-juninho"].flatMap((p) => [`${p}-idle`, `${p}-cheer`]);

export const SAMPLE_FILES: [string, string][] = [...FACADES, ...PROPS, ...PEOPLE].map((n) => [`s-${n}`, n]);

const FIGURE = { zeze: 180, tonho: 190, juninho: 160, obreiro: 192, neide: 182, pipa: 158, padeiro: 186, senhora: 180, menino: 156, tiao: 186, cida: 182, pai: 190, panela: 150, banana: 190, abacaxi: 184, pastel: 188, melancia: 150, bandeira: 160, balde: 156, corneta: 160, cacula: 138 };

const CALCADA_PEOPLE = ["seu-tiao", "dona-cida", "pai-cafe", "menino-panela"].flatMap((p) => [`${p}-idle`, `${p}-cheer`]);

export const ARLINDO_NAMES = ["padaria", "padeiro-idle", "padeiro-cheer", "senhora-pao-idle", "senhora-pao-cheer", "menino-pao-idle", "menino-pao-cheer", "bg-bairro", "bg-quintais", "lencol", ...CALCADA_PEOPLE];
export const ARLINDO_FILES: [string, string][] = ARLINDO_NAMES.map((n) => [`r-${n}`, n]);

export const NEIGHBORS: Record<"zeze" | "tonho" | "juninho" | "obreiro" | "neide" | "pipa" | "padeiro" | "senhora" | "menino" | "tiao" | "cida" | "pai" | "panela" | "banana" | "abacaxi" | "pastel" | "melancia" | "bandeira" | "balde" | "corneta" | "cacula", Extra> = {
  zeze: { id: "zeze", kind: "full", idle: "s-vizinha-zeze-idle", cheer: "s-vizinha-zeze-cheer", height: (FIGURE.zeze * 280) / 249 },
  tonho: { id: "tonho", kind: "full", idle: "s-vizinho-tonho-idle", cheer: "s-vizinho-tonho-cheer", height: (FIGURE.tonho * 316) / 224 },
  juninho: { id: "juninho", kind: "full", idle: "s-vizinho-juninho-idle", cheer: "s-vizinho-juninho-cheer", height: (FIGURE.juninho * 246) / 183 },
  obreiro: { id: "obreiro", kind: "full", idle: "a-obreiro-idle", cheer: "a-obreiro-cheer", height: (FIGURE.obreiro * 316) / 230 },
  neide: { id: "neide", kind: "full", idle: "a-vizinha-neide-idle", cheer: "a-vizinha-neide-cheer", height: (FIGURE.neide * 316) / 230 },
  pipa: { id: "pipa", kind: "full", idle: "a-menina-pipa-idle", cheer: "a-menina-pipa-cheer", height: (FIGURE.pipa * 246) / 180 },
  padeiro: { id: "padeiro", kind: "full", idle: "r-padeiro-idle", cheer: "r-padeiro-cheer", height: (FIGURE.padeiro * 316) / 230 },
  senhora: { id: "senhora", kind: "full", idle: "r-senhora-pao-idle", cheer: "r-senhora-pao-cheer", height: (FIGURE.senhora * 316) / 230 },
  menino: { id: "menino", kind: "full", idle: "r-menino-pao-idle", cheer: "r-menino-pao-cheer", height: (FIGURE.menino * 246) / 180 },
  tiao: { id: "tiao", kind: "full", idle: "r-seu-tiao-idle", cheer: "r-seu-tiao-cheer", height: (FIGURE.tiao * 316) / 230 },
  cida: { id: "cida", kind: "full", idle: "r-dona-cida-idle", cheer: "r-dona-cida-cheer", height: (FIGURE.cida * 316) / 230 },
  pai: { id: "pai", kind: "full", idle: "r-pai-cafe-idle", cheer: "r-pai-cafe-cheer", height: (FIGURE.pai * 316) / 230 },
  panela: { id: "panela", kind: "full", idle: "r-menino-panela-idle", cheer: "r-menino-panela-cheer", height: (FIGURE.panela * 246) / 180 },
  banana: { id: "banana", kind: "full", idle: "f-feirante-banana-idle", cheer: "f-feirante-banana-cheer", height: (FIGURE.banana * 316) / 230 },
  abacaxi: { id: "abacaxi", kind: "full", idle: "f-feirante-abacaxi-idle", cheer: "f-feirante-abacaxi-cheer", height: (FIGURE.abacaxi * 316) / 230 },
  pastel: { id: "pastel", kind: "full", idle: "f-moco-pastel-idle", cheer: "f-moco-pastel-cheer", height: (FIGURE.pastel * 316) / 230 },
  melancia: { id: "melancia", kind: "full", idle: "f-menina-melancia-idle", cheer: "f-menina-melancia-cheer", height: (FIGURE.melancia * 246) / 180 },
  bandeira: { id: "bandeira", kind: "full", idle: "a-menino-bandeira-idle", cheer: "a-menino-bandeira-cheer", height: (FIGURE.bandeira * 336) / 180 },
  balde: { id: "balde", kind: "full", idle: "a-menina-balde-idle", cheer: "a-menina-balde-cheer", height: (FIGURE.balde * 246) / 180 },
  corneta: { id: "corneta", kind: "full", idle: "a-menino-corneta-idle", cheer: "a-menino-corneta-cheer", height: (FIGURE.corneta * 246) / 180 },
  cacula: { id: "cacula", kind: "full", idle: "a-cacula-idle", cheer: "a-cacula-cheer", height: (FIGURE.cacula * 246) / 180 },
};

export type SampleSpots = { neighbors: { who: keyof typeof NEIGHBORS; x: number; depth?: number; lift?: number }[]; kite: { x: number; y: number; handX: number; handY: number; key?: string } | null; floodlights?: { x: number; y: number }[] };

const FACADE_SCALE = 0.72;
const SEQUENCE = ["facade-sobrado-rosa", "muro-rosa", "facade-terrea-amarelo", "facade-mercadinho-pessego", "facade-puxadinho-ceu", "muro-agua", "facade-sobrado-agua", "facade-terrea-lilas"];

export function placed(b: Builder, key: string, x: number, scale: number, depth: number, anchor: "left" | "center" = "left", sink = 4) {
  const src = b.scene.textures.get(key).getSourceImage();
  const sw = src.width || 100;
  const sh = src.height || 100;
  const k = scale / SAMPLE_RES;
  const w = (sw - SIDE * 2 * SAMPLE_RES) * k;
  const x0 = anchor === "left" ? x : x - w / 2;
  const y = b.floorY(x0, x0 + w) + sink;
  const img = b.add(b.chunkFor(x0 + w / 2), b.scene.add.image(x0, y, key));
  img.setOrigin((SIDE * SAMPLE_RES) / sw, 1 - (PAD * SAMPLE_RES) / sh).setScale(k).setDepth(depth);
  return { img, w, y };
}

export function facadeRow(b: Builder, x0: number, x1: number, blocked: [number, number][], sequence: readonly string[] = SEQUENCE) {
  const keyOf = (name: string) => (/^[a-z]-/.test(name) ? name : `s-${name}`);
  let x = x0;
  let i = 0;
  let seed = 977;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  while (x < x1) {
    const key = keyOf(sequence[i % sequence.length]);
    const src = b.scene.textures.get(key).getSourceImage();
    const w = ((src.width || 300) / SAMPLE_RES - SIDE * 2) * FACADE_SCALE;
    const hit = blocked.find(([a, c]) => x + w + 30 > a && x - 30 < c);
    if (hit) {
      x = Math.max(x + 40, hit[1] + 40);
      continue;
    }
    placed(b, key, x, FACADE_SCALE, -20);
    b.taken.push([x - 10, x + w + 10]);
    x += w + 26 + Math.floor(rnd() * 70);
    i += 1;
  }
}

export function poleLine(b: Builder, x0: number, x1: number) {
  const poles: { x: number; top: number }[] = [];
  for (let px = x0; px < x1; px += 1250) {
    const { y } = placed(b, "s-poste", px, 0.62, -7.8, "center", 6);
    poles.push({ x: px + 3, top: y - (640 - 46) * 0.62 });
  }
  for (let k = 0; k + 1 < poles.length; k += 1) {
    const p0 = poles[k];
    const p1 = poles[k + 1];
    const g = b.add(b.chunkFor((p0.x + p1.x) / 2), b.scene.add.graphics());
    g.setDepth(-7.9);
    const wires: [number, number, number][] = [
      [-37, -37, 34],
      [-14, -14, 40],
      [14, 14, 40],
      [37, 37, 34],
      [-30, 30, 60],
    ];
    wires.forEach(([o0, o1, sag], idx) => {
      const y0 = p0.top + (idx === 4 ? 90 : 0);
      const y1 = p1.top + (idx === 4 ? 90 : 0);
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(p0.x + o0 * 0.62, y0), new Phaser.Math.Vector2((p0.x + p1.x) / 2, (y0 + y1) / 2 + sag * 2), new Phaser.Math.Vector2(p1.x + o1 * 0.62, y1));
      g.lineStyle(idx === 4 ? 4 : 3, INK, idx === 4 ? 0.85 : 0.7);
      curve.draw(g, 24);
    });
  }
}

export function kiteFor(b: Builder, kid: number, figure: number, hand: { x: number; y: number }, key: string) {
  const k = figure / 180;
  const handY = b.backY(kid) + 8 - hand.y * k;
  return { x: kid + 330, y: handY - 230, handX: kid + hand.x * k, handY, key };
}

function kiteSpots(b: Builder, kid: number) {
  const k = FIGURE.juninho / 185;
  const hand = b.backY(kid) + 8 - 135 * k;
  return { x: kid + 330, y: hand - 230, handX: kid + 47 * k, handY: hand };
}

export function sampleStreet(b: Builder, zone: Zone, startX: number): SampleSpots {
  const resident = zone.x0 + STREET_SPOTS.resident;
  facadeRow(b, Math.max(zone.x0 + 700, startX + 1000), zone.x1 - 450, [[resident - 270, resident + 270]]);
  poleLine(b, zone.x0 + 1500, zone.x1 - 300);
  for (const tx of [zone.x0 + 3500, zone.x0 + 8300, zone.x0 + 12100]) if (Math.abs(tx - resident) > 410) placed(b, "s-ipe", tx, 0.72, -7.4, "center", 6);
  placed(b, "s-orelhao", zone.x0 + 10450, 0.72, -7.3, "center", 6);
  for (const lx of [zone.x0 + 2250, zone.x0 + 9050]) placed(b, "s-lixeira", lx, 0.72, -7.2, "center", 6);
  drawFrontWall(b, zone.x0, zone.x1 + 120);
  const kiteKid = startX + 8300;
  return {
    neighbors: [
      { who: "zeze", x: startX + 1900 },
      { who: "tonho", x: startX + 6000 },
      { who: "juninho", x: kiteKid },
    ],
    kite: kiteSpots(b, kiteKid),
  };
}

export type SignSpec = { key: string; scale: number; w: number; h: number; text: { x: number; y: number; w: number; h: number; rot: number; color: string; wrap: number }; depth: number };

const SHEET: SignSpec = { key: "r-lencol", scale: 0.8, w: 400, h: 400, text: { x: 200, y: 118, w: 240, h: 92, rot: -0.03, color: "#ef4f43", wrap: 250 }, depth: -6.4 };

export function finishSign(b: Builder, spec: SignSpec, x0: number, text: string) {
  const { y } = placed(b, spec.key, x0, spec.scale, spec.depth, "left", 6);
  const t = spec.text;
  const label = b.add(b.chunkFor(x0 + (spec.w * spec.scale) / 2), b.scene.add.text(x0 + t.x * spec.scale, y - (spec.h - t.y) * spec.scale, text, { fontFamily: b.fonts.display, fontSize: "40px", color: t.color, align: "center", wordWrap: { width: t.wrap } }));
  label.setOrigin(0.5).setDepth(spec.depth + 0.1).setRotation(t.rot);
  label.setScale(Math.min(1, t.w / Math.max(1, label.width), t.h / Math.max(1, label.height)));
  b.taken.push([x0 - 20, x0 + spec.w * spec.scale + 20]);
}

export function dressNeighborhood(b: Builder, course: Course, copy: RaceCopy): SampleSpots {
  const set = course.set as ArlindoSet;
  const road = course.surfaces[0];
  const blocked: [number, number][] = [
    [course.start - 700, course.start + 900],
    [set.house - 300, set.fence + 260],
    [set.cat - 190, set.cat + 190],
    [course.finish - 760, course.finish + 520],
    [course.finish + 520, course.finish + 980],
    [set.boxes - 320, set.boxes + 320],
  ];
  facadeRow(b, road.x0 + 600, road.x1 - 400, blocked);
  const bakery = course.finish + 760;
  placed(b, "r-padaria", bakery, 0.72, -20, "center", 6);
  b.taken.push([bakery - 160, bakery + 160]);
  const stand = course.finish - 1030;
  finishSign(b, SHEET, stand, copy.finishSigns.arlindo);
  poleLine(b, road.x0 + 1500, road.x1 - 300);
  const trees = [course.start + 3300, course.start + 11800, set.fence + 1500, course.finish - 2600];
  for (const tx of trees) if (!blocked.some(([a, c]) => tx + 140 > a && tx - 140 < c)) placed(b, "s-ipe", tx, 0.72, -7.4, "center", 6);
  placed(b, "s-orelhao", course.start + 9400, 0.72, -7.3, "center", 6);
  for (const lx of [course.start + 2400, set.truck - 700, course.finish - 1500]) placed(b, "s-lixeira", lx, 0.72, -7.2, "center", 6);
  drawFrontWall(b, road.x0, road.x1);
  const kiteKid = course.start + 6900;
  return {
    neighbors: [
      { who: "zeze", x: course.start + 2000 },
      { who: "juninho", x: kiteKid },
      { who: "tonho", x: set.cat + 900 },
      { who: "menino", x: bakery - 300 },
      { who: "senhora", x: bakery - 170 },
      { who: "padeiro", x: bakery + 80 },
      { who: "tiao", x: stand + 95 },
      { who: "cida", x: stand + 225 },
      { who: "pai", x: stand + 372 },
      { who: "panela", x: stand + 470 },
    ],
    kite: kiteSpots(b, kiteKid),
  };
}

export function drawFrontWall(b: Builder, from: number, end: number) {
  const top = (x: number) => b.backY(x) + STREET + 24;
  for (let c0 = from; c0 < end; c0 += 1800) {
    const c1 = Math.min(end, c0 + 1800);
    const g = b.add(b.chunkFor((c0 + c1) / 2), b.scene.add.graphics());
    g.setDepth(0.02);
    const xs: number[] = [];
    for (let x = c0; x <= c1; x += 90) xs.push(x);
    if (xs[xs.length - 1] !== c1) xs.push(c1);
    const band = (a: number, z: number) => [...xs.map((x) => new Phaser.Math.Vector2(x, top(x) + a)), ...xs.slice().reverse().map((x) => new Phaser.Math.Vector2(x, top(x) + z))];
    g.fillStyle(0xecd9b2, 1);
    g.fillPoints(band(54, 92), true);
    g.fillStyle(0xdcc394, 1);
    g.fillPoints(band(92, 1900), true);
    g.fillStyle(0xc9ad7a, 1);
    g.fillPoints(band(92, 104), true);
    const quad = (xa: number, xb: number, off: number) => [new Phaser.Math.Vector2(xa, top(xa) + off), new Phaser.Math.Vector2(xb, top(xb) + off), new Phaser.Math.Vector2(xb, top(xb) + off + 36), new Phaser.Math.Vector2(xa, top(xa) + off + 36)];
    for (let row = 0; row < 18; row += 1) {
      const off = 104 + row * 36;
      const shift = row % 2 === 0 ? 0 : 40;
      for (let x = Math.floor((c0 - shift) / 80) * 80 + shift; x < c1; x += 80) {
        const h = ((Math.floor(x / 80) * 73856093) ^ (row * 19349663)) >>> 0;
        const pick = h % 7;
        if (pick > 2) continue;
        g.fillStyle([0xe6d2a9, 0xd1b784, 0xe0c99a][pick], 1);
        g.fillPoints(quad(Math.max(c0, x), Math.min(c1, x + 80), off), true);
      }
    }
    g.fillStyle(INK, 0.13);
    g.fillPoints(band(104, 132), true);
    g.lineStyle(3, 0xb89d6c, 1);
    for (let row = 1; row < 19; row += 1) {
      const off = 104 + row * 36;
      g.beginPath();
      xs.forEach((x, k) => (k === 0 ? g.moveTo(x, top(x) + off) : g.lineTo(x, top(x) + off)));
      g.strokePath();
    }
    g.beginPath();
    for (let row = 0; row < 18; row += 1) {
      const off = 104 + row * 36;
      const shift = row % 2 === 0 ? 0 : 40;
      for (let x = Math.ceil((c0 - shift) / 80) * 80 + shift; x < c1; x += 80) {
        g.moveTo(x, top(x) + off + 2);
        g.lineTo(x, top(x) + off + 34);
      }
    }
    g.strokePath();
    g.lineStyle(3, INK, 0.35);
    g.beginPath();
    for (let x = Math.ceil(c0 / 60) * 60; x < c1; x += 60) {
      g.moveTo(x, top(x) + 58);
      g.lineTo(x - 4, top(x) + 88);
    }
    g.strokePath();
    g.lineStyle(5, INK, 1);
    g.beginPath();
    xs.forEach((x, k) => (k === 0 ? g.moveTo(x, top(x) + 92) : g.lineTo(x, top(x) + 92)));
    g.strokePath();
    for (let x = Math.ceil(c0 / 520) * 520 + 260; x < c1 - 40; x += 520) {
      const y = top(x);
      g.fillStyle(INK, 1);
      g.fillCircle(x, y + 220, 13);
      g.fillStyle(0x3a3157, 1);
      g.fillCircle(x, y + 220, 9);
      g.fillStyle(0x7f9a6a, 0.35);
      g.fillRect(x - 6, y + 230, 12, 70);
    }
    for (let x = Math.ceil(c0 / 900) * 900 + 450; x < c1 - 80; x += 900) {
      const y = top(x) + 92;
      g.fillStyle(INK, 1);
      g.fillRoundedRect(x - 46, y - 2, 92, 24, 6);
      g.fillStyle(0x4c9a43, 1);
      for (let k = 0; k < 7; k += 1) {
        const lx = x - 40 + k * 13;
        const ll = 30 + ((k * 37) % 44);
        g.fillStyle(INK, 1);
        g.fillEllipse(lx, y + ll / 2, 14, ll + 6);
        g.fillStyle(k % 2 ? 0x4c9a43 : 0x2f6e35, 1);
        g.fillEllipse(lx, y + ll / 2, 9, ll);
      }
    }
    for (let x = Math.ceil(c0 / 640) * 640 + 180; x < c1 - 60; x += 640) {
      const y = top(x) + 100;
      const len = 120 + ((x * 7) % 110);
      g.lineStyle(5, 0x2f6e35, 1);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 1; k <= 8; k += 1) g.lineTo(x + Math.sin(k * 1.3) * 12, y + (len * k) / 8);
      g.strokePath();
      for (let k = 1; k <= 8; k += 1) {
        const lx = x + Math.sin(k * 1.3) * 12 + (k % 2 ? 10 : -10);
        const ly = y + (len * k) / 8 - 6;
        g.fillStyle(INK, 1);
        g.fillEllipse(lx, ly, 20, 14);
        g.fillStyle(k % 3 === 0 ? 0x93cf4c : 0x4c9a43, 1);
        g.fillEllipse(lx, ly, 15, 9);
      }
    }
    for (let x = Math.ceil(c0 / 1100) * 1100 + 700; x < c1 - 60; x += 1100) {
      const y = top(x) + 56;
      g.fillStyle(INK, 1);
      g.fillRoundedRect(x - 30, y - 2, 60, 18, 4);
      g.fillStyle(0x64708a, 1);
      g.fillRoundedRect(x - 26, y + 1, 52, 12, 3);
      g.lineStyle(3, INK, 0.8);
      g.beginPath();
      for (let k = -18; k <= 18; k += 9) {
        g.moveTo(x + k, y + 1);
        g.lineTo(x + k, y + 13);
      }
      g.strokePath();
    }
    if (c1 === end) {
      const y = top(end);
      g.fillStyle(INK, 1);
      g.fillRect(end - 8, y + 84, 40, 1820);
      g.fillStyle(0xc9ad7a, 1);
      g.fillRect(end - 2, y + 90, 28, 1810);
    }
  }
}
