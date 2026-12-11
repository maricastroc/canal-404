import * as Phaser from "phaser";
import { fillRound } from "@/games/kit/shapes";
import { fillOval, fillStrip } from "./tris";
import type { RaceCopy } from "../copy";
import type { ArlindoSet, Course, CourseId } from "../sim/course";
import type { Extra } from "./cast";
import type { Act } from "./christmas";
import { STREET, STREET_SPOTS, type Builder, type Zone } from "./terrain";
import { CSS, HEX } from "@/games/kit/colors";
import { resOf, SAMPLE_RES } from "./artRes";

export { SAMPLE_RES };
export const PAD = 8;
export const SIDE = PAD + 36;

const FACADES = ["facade-sobrado-rosa", "facade-sobrado-agua", "facade-terrea-amarelo", "facade-terrea-lilas", "facade-mercadinho-pessego", "facade-puxadinho-ceu"];
const PROPS = ["muro-rosa", "muro-agua", "poste", "ipe", "orelhao", "lixeira", "pipa", "facade-arlindo", "caminhao", "caminhao-luz", "lixeirao", "caixas", "lata"];
const PEOPLE = ["vizinha-zeze", "vizinho-tonho", "vizinho-juninho"].flatMap((p) => [`${p}-idle`, `${p}-cheer`]);

const TRACK_SAMPLES = {
  arlindo: [...FACADES, ...PROPS, ...PEOPLE],
  feira: ["facade-sobrado-rosa", "facade-mercadinho-pessego", "poste", "ipe", "orelhao", "lixeira", "bg-morro"],
  antena: ["facade-puxadinho-ceu", "poste", "ipe", "lixeirao"],
  arraia: [],
  christmas: [],
} satisfies Record<CourseId, string[]>;

export function sampleFiles(course: CourseId): [string, string][] {
  return TRACK_SAMPLES[course].map((n) => [`s-${n}`, `sample/${n}`]);
}

const FIGURE = { zeze: 162, tonho: 171, juninho: 144, obreiro: 173, neide: 164, pipa: 142, padeiro: 167, senhora: 162, menino: 140, tiao: 167, cida: 164, pai: 171, panela: 135, banana: 171, abacaxi: 166, pastel: 169, melancia: 135, laranja: 168, flores: 163, verduras: 171, xepa: 162, catavento: 140, picole: 136, bandeira: 144, balde: 140, corneta: 144, cacula: 124 };

const CALCADA_PEOPLE = ["seu-tiao", "dona-cida", "pai-cafe", "menino-panela"].flatMap((p) => [`${p}-idle`, `${p}-cheer`]);

export const ARLINDO_NAMES = ["padaria", "padeiro-idle", "padeiro-cheer", "senhora-pao-idle", "senhora-pao-cheer", "menino-pao-idle", "menino-pao-cheer", "bg-bairro", "bg-quintais", "lencol", ...CALCADA_PEOPLE];
export const ARLINDO_FILES: [string, string][] = ARLINDO_NAMES.map((n) => [`r-${n}`, n]);

export const NEIGHBORS: Record<"zeze" | "tonho" | "juninho" | "obreiro" | "neide" | "pipa" | "padeiro" | "senhora" | "menino" | "tiao" | "cida" | "pai" | "panela" | "banana" | "abacaxi" | "pastel" | "melancia" | "laranja" | "flores" | "verduras" | "xepa" | "catavento" | "picole" | "bandeira" | "balde" | "corneta" | "cacula", Extra> = {
  zeze: { id: "zeze", kind: "full", idle: "s-vizinha-zeze-idle", cheer: "s-vizinha-zeze-cheer", height: (FIGURE.zeze * 304) / 273 },
  tonho: { id: "tonho", kind: "full", idle: "s-vizinho-tonho-idle", cheer: "s-vizinho-tonho-cheer", height: (FIGURE.tonho * 342) / 250 },
  juninho: { id: "juninho", kind: "full", idle: "s-vizinho-juninho-idle", cheer: "s-vizinho-juninho-cheer", height: (FIGURE.juninho * 265) / 202 },
  obreiro: { id: "obreiro", kind: "full", idle: "a-obreiro-idle", cheer: "a-obreiro-cheer", height: (FIGURE.obreiro * 342) / 267 },
  neide: { id: "neide", kind: "full", idle: "a-vizinha-neide-idle", cheer: "a-vizinha-neide-cheer", height: (FIGURE.neide * 342) / 267 },
  pipa: { id: "pipa", kind: "full", idle: "a-menina-pipa-idle", cheer: "a-menina-pipa-cheer", height: (FIGURE.pipa * 265) / 199 },
  padeiro: { id: "padeiro", kind: "full", idle: "r-padeiro-idle", cheer: "r-padeiro-cheer", height: (FIGURE.padeiro * 342) / 267 },
  senhora: { id: "senhora", kind: "full", idle: "r-senhora-pao-idle", cheer: "r-senhora-pao-cheer", height: (FIGURE.senhora * 342) / 267 },
  menino: { id: "menino", kind: "full", idle: "r-menino-pao-idle", cheer: "r-menino-pao-cheer", height: (FIGURE.menino * 265) / 199 },
  tiao: { id: "tiao", kind: "full", idle: "r-seu-tiao-idle", cheer: "r-seu-tiao-cheer", height: (FIGURE.tiao * 316) / 242 },
  cida: { id: "cida", kind: "full", idle: "r-dona-cida-idle", cheer: "r-dona-cida-cheer", height: (FIGURE.cida * 316) / 242 },
  pai: { id: "pai", kind: "full", idle: "r-pai-cafe-idle", cheer: "r-pai-cafe-cheer", height: (FIGURE.pai * 342) / 267 },
  panela: { id: "panela", kind: "full", idle: "r-menino-panela-idle", cheer: "r-menino-panela-cheer", height: (FIGURE.panela * 265) / 199 },
  banana: { id: "banana", kind: "full", idle: "f-feirante-banana-idle", cheer: "f-feirante-banana-cheer", height: (FIGURE.banana * 342) / 267 },
  abacaxi: { id: "abacaxi", kind: "full", idle: "f-feirante-abacaxi-idle", cheer: "f-feirante-abacaxi-cheer", height: (FIGURE.abacaxi * 342) / 267 },
  pastel: { id: "pastel", kind: "full", idle: "f-moco-pastel-idle", cheer: "f-moco-pastel-cheer", height: (FIGURE.pastel * 342) / 267 },
  melancia: { id: "melancia", kind: "full", idle: "f-menina-melancia-idle", cheer: "f-menina-melancia-cheer", height: (FIGURE.melancia * 265) / 199 },
  laranja: { id: "laranja", kind: "full", idle: "f-feirante-laranja-idle", cheer: "f-feirante-laranja-cheer", height: (FIGURE.laranja * 342) / 267 },
  flores: { id: "flores", kind: "full", idle: "f-feirante-flores-idle", cheer: "f-feirante-flores-cheer", height: (FIGURE.flores * 342) / 267 },
  verduras: { id: "verduras", kind: "full", idle: "f-feirante-verduras-idle", cheer: "f-feirante-verduras-cheer", height: (FIGURE.verduras * 342) / 267 },
  xepa: { id: "xepa", kind: "full", idle: "f-feirante-xepa-idle", cheer: "f-feirante-xepa-cheer", height: (FIGURE.xepa * 342) / 267 },
  catavento: { id: "catavento", kind: "full", idle: "f-menino-catavento-idle", cheer: "f-menino-catavento-cheer", height: (FIGURE.catavento * 265) / 199 },
  picole: { id: "picole", kind: "full", idle: "f-menina-picole-idle", cheer: "f-menina-picole-cheer", height: (FIGURE.picole * 265) / 199 },
  bandeira: { id: "bandeira", kind: "full", idle: "a-menino-bandeira-idle", cheer: "a-menino-bandeira-cheer", height: (FIGURE.bandeira * 355) / 199 },
  balde: { id: "balde", kind: "full", idle: "a-menina-balde-idle", cheer: "a-menina-balde-cheer", height: (FIGURE.balde * 265) / 199 },
  corneta: { id: "corneta", kind: "full", idle: "a-menino-corneta-idle", cheer: "a-menino-corneta-cheer", height: (FIGURE.corneta * 265) / 199 },
  cacula: { id: "cacula", kind: "full", idle: "a-cacula-idle", cheer: "a-cacula-cheer", height: (FIGURE.cacula * 265) / 199 },
};

export type ResidentReact = "cheer" | "startle" | "look" | "film" | "none";

export type ResidentAct = "still" | "bob" | "sway" | "hop" | "dance" | "frames";

export type Resident = { who: Extra; x: number; y: number; depth: number; act: ResidentAct; react: ResidentReact; follow?: boolean; call?: string; flip?: boolean };

export type KiteSpot = { x: number; y: number; handX: number; handY: number; key?: string; depth?: number };

export type SampleSpots = { neighbors: { who: keyof typeof NEIGHBORS; x: number; depth?: number; lift?: number; act?: Act }[]; kite: KiteSpot | null; floodlights?: { x: number; y: number }[]; residents?: Resident[]; kites?: KiteSpot[]; lines?: number[] };

const FACADE_SCALE = 0.72;
const SEQUENCE = ["facade-sobrado-rosa", "muro-rosa", "facade-terrea-amarelo", "facade-mercadinho-pessego", "facade-puxadinho-ceu", "muro-agua", "facade-sobrado-agua", "facade-terrea-lilas"];

export function placed(b: Builder, key: string, x: number, scale: number, depth: number, anchor: "left" | "center" = "left", sink = 4) {
  const src = b.scene.textures.get(key).getSourceImage();
  const res = resOf(key);
  const sw = src.width || 100;
  const sh = src.height || 100;
  const k = scale / res;
  const w = (sw - SIDE * 2 * res) * k;
  const x0 = anchor === "left" ? x : x - w / 2;
  const y = b.floorY(x0, x0 + w) + sink;
  const img = b.add(b.chunkFor(x0 + w / 2), b.scene.add.image(x0, y, key));
  img.setOrigin((SIDE * res) / sw, 1 - (PAD * res) / sh).setScale(k).setDepth(depth);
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
  let end = x0;
  while (x < x1) {
    const key = keyOf(sequence[i % sequence.length]);
    const src = b.scene.textures.get(key).getSourceImage();
    const w = ((src.width || 300) / resOf(key) - SIDE * 2) * FACADE_SCALE;
    const hit = blocked.find(([a, c]) => x + w + 30 > a && x - 30 < c);
    if (hit) {
      x = Math.max(x + 40, hit[1] + 40);
      continue;
    }
    placed(b, key, x, FACADE_SCALE, -20);
    b.taken.push([x - 10, x + w + 10]);
    end = x + w;
    x += w + 26 + Math.floor(rnd() * 70);
    i += 1;
  }
  return end;
}

const WIRES: [number, number, number][] = [
  [-37, -37, 34],
  [-14, -14, 40],
  [14, 14, 40],
  [37, 37, 34],
  [-30, 30, 60],
];

export const LIGHT_WIRES: [number, number, number][] = [
  [-37, -37, 30],
  [37, 37, 44],
];

export function poleLine(b: Builder, x0: number, x1: number, wires: readonly [number, number, number][] = WIRES, gap = 1250) {
  const poles: { x: number; top: number }[] = [];
  for (let px = x0; px < x1; px += gap) {
    const { y } = placed(b, "s-poste", px, 0.62, -7.8, "center", 6);
    poles.push({ x: px + 3, top: y - (640 - 46) * 0.62 });
  }
  for (let k = 0; k + 1 < poles.length; k += 1) {
    const p0 = poles[k];
    const p1 = poles[k + 1];
    const g = b.add(b.chunkFor((p0.x + p1.x) / 2), b.scene.add.graphics());
    g.setDepth(-7.9);
    wires.forEach(([o0, o1, sag], idx) => {
      const y0 = p0.top + (idx === 4 ? 90 : 0);
      const y1 = p1.top + (idx === 4 ? 90 : 0);
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(p0.x + o0 * 0.62, y0), new Phaser.Math.Vector2((p0.x + p1.x) / 2, (y0 + y1) / 2 + sag * 2), new Phaser.Math.Vector2(p1.x + o1 * 0.62, y1));
      g.lineStyle(idx === 4 ? 4 : 3, HEX.ink, idx === 4 ? 0.85 : 0.7);
      curve.draw(g, 24);
    });
  }
}

export function kiteFor(b: Builder, kid: number, figure: number, hand: { x: number; y: number }, key: string) {
  const k = figure / 199;
  const handY = b.backY(kid) + 8 - hand.y * k;
  return { x: kid + 330, y: handY - 230, handX: kid + hand.x * k, handY, key };
}

function kiteSpots(b: Builder, kid: number) {
  const k = FIGURE.juninho / 202;
  const hand = b.backY(kid) + 8 - 154 * k;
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

const SHEET: SignSpec = { key: "r-lencol", scale: 0.8, w: 400, h: 400, text: { x: 200, y: 118, w: 240, h: 92, rot: -0.03, color: CSS.tomato, wrap: 250 }, depth: -6.4 };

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
    const band = (a: number, z: number) => fillStrip(g, xs.map((x) => ({ x, y: top(x) + a })), xs.map((x) => ({ x, y: top(x) + z })));
    g.fillStyle(HEX.cream2, 1);
    band(54, 92);
    g.fillStyle(HEX.cream3, 1);
    band(92, 1900);
    g.fillStyle(0xc9ad7a, 1);
    band(92, 104);
    const quad = (xa: number, xb: number, off: number) => fillStrip(g, [{ x: xa, y: top(xa) + off }, { x: xb, y: top(xb) + off }], [{ x: xa, y: top(xa) + off + 36 }, { x: xb, y: top(xb) + off + 36 }]);
    for (let row = 0; row < 18; row += 1) {
      const off = 104 + row * 36;
      const shift = row % 2 === 0 ? 0 : 40;
      for (let x = Math.floor((c0 - shift) / 80) * 80 + shift; x < c1; x += 80) {
        const h = ((Math.floor(x / 80) * 73856093) ^ (row * 19349663)) >>> 0;
        const pick = h % 7;
        if (pick > 2) continue;
        g.fillStyle([0xe6d2a9, 0xd1b784, 0xe0c99a][pick], 1);
        quad(Math.max(c0, x), Math.min(c1, x + 80), off);
      }
    }
    g.fillStyle(HEX.ink, 0.13);
    band(104, 132);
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
    g.lineStyle(3, HEX.ink, 0.35);
    g.beginPath();
    for (let x = Math.ceil(c0 / 60) * 60; x < c1; x += 60) {
      g.moveTo(x, top(x) + 58);
      g.lineTo(x - 4, top(x) + 88);
    }
    g.strokePath();
    g.lineStyle(5, HEX.ink, 1);
    g.beginPath();
    xs.forEach((x, k) => (k === 0 ? g.moveTo(x, top(x) + 92) : g.lineTo(x, top(x) + 92)));
    g.strokePath();
    for (let x = Math.ceil(c0 / 520) * 520 + 260; x < c1 - 40; x += 520) {
      const y = top(x);
      g.fillStyle(HEX.ink, 1);
      fillOval(g, x, y + 220, 26, 26, 14);
      g.fillStyle(HEX.inkSoft, 1);
      fillOval(g, x, y + 220, 18, 18, 12);
      g.fillStyle(0x7f9a6a, 0.35);
      g.fillRect(x - 6, y + 230, 12, 70);
    }
    for (let x = Math.ceil(c0 / 900) * 900 + 450; x < c1 - 80; x += 900) {
      const y = top(x) + 92;
      g.fillStyle(HEX.ink, 1);
      fillRound(g, x - 46, y - 2, 92, 24, 6);
      g.fillStyle(HEX.leaf, 1);
      for (let k = 0; k < 7; k += 1) {
        const lx = x - 40 + k * 13;
        const ll = 30 + ((k * 37) % 44);
        g.fillStyle(HEX.ink, 1);
        fillOval(g, lx, y + ll / 2, 14, ll + 6, 14);
        g.fillStyle(k % 2 ? HEX.leaf : HEX.leafDeep, 1);
        fillOval(g, lx, y + ll / 2, 9, ll, 14);
      }
    }
    for (let x = Math.ceil(c0 / 640) * 640 + 180; x < c1 - 60; x += 640) {
      const y = top(x) + 100;
      const len = 120 + ((x * 7) % 110);
      g.lineStyle(5, HEX.leafDeep, 1);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 1; k <= 8; k += 1) g.lineTo(x + Math.sin(k * 1.3) * 12, y + (len * k) / 8);
      g.strokePath();
      for (let k = 1; k <= 8; k += 1) {
        const lx = x + Math.sin(k * 1.3) * 12 + (k % 2 ? 10 : -10);
        const ly = y + (len * k) / 8 - 6;
        g.fillStyle(HEX.ink, 1);
        fillOval(g, lx, ly, 20, 14, 12);
        g.fillStyle(k % 3 === 0 ? HEX.lime : HEX.leaf, 1);
        fillOval(g, lx, ly, 15, 9, 12);
      }
    }
    for (let x = Math.ceil(c0 / 1100) * 1100 + 700; x < c1 - 60; x += 1100) {
      const y = top(x) + 56;
      g.fillStyle(HEX.ink, 1);
      fillRound(g, x - 30, y - 2, 60, 18, 4);
      g.fillStyle(HEX.steelDeep, 1);
      fillRound(g, x - 26, y + 1, 52, 12, 3);
      g.lineStyle(3, HEX.ink, 0.8);
      g.beginPath();
      for (let k = -18; k <= 18; k += 9) {
        g.moveTo(x + k, y + 1);
        g.lineTo(x + k, y + 13);
      }
      g.strokePath();
    }
    if (c1 === end) {
      const y = top(end);
      g.fillStyle(HEX.ink, 1);
      g.fillRect(end - 8, y + 84, 40, 1820);
      g.fillStyle(0xc9ad7a, 1);
      g.fillRect(end - 2, y + 90, 28, 1810);
    }
  }
}
