import { HOUSES, STAR_WALL } from "../../src/games/downhill-derby/scenes/christmasHouses";
import { framed, ink, P, plain, r1, type Sheet } from "./kit";
import { door, PLASTERS, plaster, slab, windowBox, type Plaster } from "./morro";
import { windowScene } from "./natalcasas";

export const PINE = "#2f9e5b";
export const PINE_DEEP = "#1f6e40";
export const BERRY = "#e2453c";
export const GOLD = "#ffc93d";
export const WARM = "#ffe2a0";
export const WARM_DEEP = "#f2b85a";
export const SNOW = "#f4f8ff";
export const TILE = "#d9534a";
export const TILE_DEEP = "#b13a35";

const spec = (name: string) => HOUSES.find((h) => h.name === name)!;

export function tree(cx: number, base: number, h: number, lit = true) {
  const w = h * 0.62;
  let o = `<rect x="${r1(cx - h * 0.05)}" y="${r1(base - h * 0.12)}" width="${r1(h * 0.1)}" height="${r1(h * 0.12)}" fill="${P.woodDeep}" ${ink(2.5)}/>`;
  for (let k = 0; k < 3; k += 1) {
    const top = base - h * 0.1 - h * (0.32 + k * 0.26);
    const bottom = base - h * 0.1 - h * k * 0.24;
    const half = (w / 2) * (1 - k * 0.24);
    o += `<path d="M${r1(cx - half)} ${r1(bottom)} L${r1(cx)} ${r1(top)} L${r1(cx + half)} ${r1(bottom)} Q${r1(cx)} ${r1(bottom + h * 0.04)} ${r1(cx - half)} ${r1(bottom)} Z" fill="${k % 2 ? PINE : PINE_DEEP}" ${ink(3)}/>`;
  }
  if (lit) {
    const colors = [BERRY, GOLD, "#5fb4ff", "#ff8fd0", P.white];
    for (let k = 0; k < 9; k += 1) {
      const t = 0.2 + (k / 9) * 0.7;
      const y = base - h * 0.12 - h * 0.78 * (1 - t);
      const span = (w / 2) * t * 0.8;
      const x = cx + Math.sin(k * 2.4) * span;
      o += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(h * 0.035)}" fill="${colors[k % colors.length]}" ${ink(1.5)}/>`;
    }
  }
  o += star(cx, base - h * 0.92, h * 0.09);
  return o;
}

export function star(cx: number, cy: number, r: number, fill = GOLD) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`);
  }
  return `<path d="M${pts.join(" L")} Z" fill="${fill}" ${ink(3)}/>`;
}

export function bow(cx: number, cy: number, s: number, fill = BERRY) {
  return (
    `<path d="M${r1(cx)} ${r1(cy)} L${r1(cx - s * 0.5)} ${r1(cy + s * 1.1)} L${r1(cx - s * 0.2)} ${r1(cy + s * 1.0)} Z" fill="${fill}" ${ink(2.5)}/>` +
    `<path d="M${r1(cx)} ${r1(cy)} L${r1(cx + s * 0.5)} ${r1(cy + s * 1.1)} L${r1(cx + s * 0.2)} ${r1(cy + s * 1.0)} Z" fill="${fill}" ${ink(2.5)}/>` +
    `<ellipse cx="${r1(cx - s * 0.55)}" cy="${r1(cy - s * 0.1)}" rx="${r1(s * 0.6)}" ry="${r1(s * 0.38)}" fill="${fill}" ${ink(3)}/>` +
    `<ellipse cx="${r1(cx + s * 0.55)}" cy="${r1(cy - s * 0.1)}" rx="${r1(s * 0.6)}" ry="${r1(s * 0.38)}" fill="${fill}" ${ink(3)}/>` +
    `<circle cx="${r1(cx)}" cy="${r1(cy - s * 0.05)}" r="${r1(s * 0.26)}" fill="${fill}" ${ink(3)}/>`
  );
}

export function wreath(cx: number, cy: number, r: number) {
  let o = `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${P.ink}" stroke-width="${r * 0.72}"/>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${PINE_DEEP}" stroke-width="${r * 0.6}"/>`;
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    o += `<circle cx="${r1(cx + Math.cos(a) * (r + 3))}" cy="${r1(cy + Math.sin(a) * (r + 3))}" r="${r1(r * 0.26)}" fill="${PINE}"/>`;
  }
  for (const a of [0.4, 1.6, 2.6, 3.6, 4.7, 5.6]) o += `<circle cx="${r1(cx + Math.cos(a) * (r + 3))}" cy="${r1(cy + Math.sin(a) * (r + 3))}" r="${r1(r * 0.12)}" fill="${BERRY}" ${ink(1.5)}/>`;
  return o + bow(cx, cy + r * 0.95, r * 0.42);
}

export function litWindow(x: number, y: number, w: number, h: number, trim: string, inside = "", curtain: string | null = BERRY) {
  let o = `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="3" fill="${trim}" ${ink(4)}/>`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${WARM}" ${ink(3.5)}/>`;
  o += `<rect x="${x}" y="${y + h * 0.72}" width="${w}" height="${h * 0.28}" fill="${WARM_DEEP}" opacity="0.55"/>`;
  o += inside;
  if (curtain) {
    o += `<path d="M${x} ${y} L${x + w * 0.3} ${y} Q${x + w * 0.2} ${y + h * 0.5} ${x + w * 0.24} ${y + h} L${x} ${y + h} Z" fill="${curtain}" ${ink(3)}/>`;
    o += `<path d="M${x + w} ${y} L${x + w * 0.7} ${y} Q${x + w * 0.8} ${y + h * 0.5} ${x + w * 0.76} ${y + h} L${x + w} ${y + h} Z" fill="${curtain}" ${ink(3)}/>`;
  }
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${ink(3.5)}/>`;
  o += `<rect x="${x - 10}" y="${y + h + 4}" width="${w + 20}" height="8" rx="2" fill="${trim}" ${ink(3.5)}/>`;
  return o;
}

export function cottonSill(x: number, y: number, w: number) {
  let o = "";
  for (let k = 0; k <= Math.floor(w / 14); k += 1) o += `<circle cx="${r1(x + k * 14)}" cy="${r1(y - 2 - (k % 2) * 3)}" r="${9 + (k % 3)}" fill="${SNOW}" ${ink(2)}/>`;
  for (let k = 0; k <= Math.floor(w / 14); k += 1) o += `<circle cx="${r1(x + k * 14)}" cy="${r1(y - 2 - (k % 2) * 3)}" r="${7 + (k % 3)}" fill="${SNOW}"/>`;
  return o;
}

export function gableRoof(w: number, eave: number, peak: number) {
  let o = `<path d="M-30 ${eave} L${w / 2} ${peak} L${w + 30} ${eave} Z" fill="${TILE}" ${ink(6)}/>`;
  const rows: string[] = [];
  for (let k = 1; k < 4; k += 1) {
    const y = peak + ((eave - peak) * k) / 4;
    const half = ((w + 60) / 2) * (k / 4);
    rows.push(`M${r1(w / 2 - half + 8)} ${r1(y)} L${r1(w / 2 + half - 8)} ${r1(y)}`);
  }
  o += `<path d="${rows.join(" ")}" stroke="${TILE_DEEP}" stroke-width="4" stroke-linecap="round"/>`;
  return o;
}

function santaClimber(x: number, y: number) {
  const red = "#e2453c";
  let o = `<path d="M${x - 16} ${y - 150} L${x - 16} ${y + 150} M${x + 16} ${y - 150} L${x + 16} ${y + 150}" stroke="${P.woodDeep}" stroke-width="5"/>`;
  for (let k = -140; k <= 140; k += 28) o += `<path d="M${x - 16} ${y + k} L${x + 16} ${y + k}" stroke="${P.woodDeep}" stroke-width="5" stroke-linecap="round"/>`;
  o += `<path d="M${x - 16} ${y - 150} L${x - 16} ${y + 150} M${x + 16} ${y - 150} L${x + 16} ${y + 150}" stroke="${P.ink}" stroke-width="1.5" opacity="0.5"/>`;
  o += `<path d="M${x - 6} ${y + 40} L${x - 22} ${y + 74} L${x - 30} ${y + 74}" stroke="${P.ink}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x - 6} ${y + 40} L${x - 22} ${y + 74}" stroke="${red}" stroke-width="10" stroke-linecap="round"/>`;
  o += `<path d="M${x + 6} ${y + 40} L${x + 14} ${y + 18} L${x + 26} ${y + 20}" stroke="${P.ink}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + 6} ${y + 40} L${x + 14} ${y + 18}" stroke="${red}" stroke-width="10" stroke-linecap="round"/>`;
  o += `<rect x="${x - 36}" y="${y + 66}" width="18" height="12" rx="4" fill="${P.ink}"/><rect x="${x + 20}" y="${y + 14}" width="18" height="12" rx="4" fill="${P.ink}"/>`;
  o += `<ellipse cx="${x}" cy="${y + 6}" rx="30" ry="40" fill="${red}" ${ink(4)}/><rect x="${x - 30}" y="${y + 18}" width="60" height="10" fill="${P.ink}"/><rect x="${x - 6}" y="${y + 16}" width="12" height="14" fill="${GOLD}" ${ink(2)}/>`;
  o += `<path d="M${x - 22} ${y - 18} L${x - 34} ${y - 70}" stroke="${P.ink}" stroke-width="16" stroke-linecap="round"/><path d="M${x - 22} ${y - 18} L${x - 34} ${y - 70}" stroke="${red}" stroke-width="10" stroke-linecap="round"/><circle cx="${x - 34}" cy="${y - 74}" r="8" fill="${P.ink}"/>`;
  o += `<path d="M${x + 22} ${y - 18} L${x + 30} ${y - 44}" stroke="${P.ink}" stroke-width="16" stroke-linecap="round"/><path d="M${x + 22} ${y - 18} L${x + 30} ${y - 44}" stroke="${red}" stroke-width="10" stroke-linecap="round"/><circle cx="${x + 30}" cy="${y - 48}" r="8" fill="${P.ink}"/>`;
  o += `<circle cx="${x + 2}" cy="${y - 44}" r="20" fill="#f4c9a3" ${ink(3.5)}/>`;
  o += `<path d="M${x - 18} ${y - 40} Q${x + 2} ${y - 6} ${x + 22} ${y - 40} Q${x + 12} ${y - 30} ${x + 2} ${y - 34} Q${x - 8} ${y - 30} ${x - 18} ${y - 40} Z" fill="${SNOW}" ${ink(2.5)}/>`;
  o += `<path d="M${x - 20} ${y - 56} L${x + 22} ${y - 56} L${x + 32} ${y - 88} Z" fill="${red}" ${ink(3)}/><rect x="${x - 22}" y="${y - 62}" width="46" height="12" rx="6" fill="${SNOW}" ${ink(2.5)}/><circle cx="${x + 34}" cy="${y - 88}" r="7" fill="${SNOW}" ${ink(2.5)}/>`;
  o += `<path d="M${x - 24} ${y + 32} Q${x} ${y + 44} ${x + 24} ${y + 32}" stroke="${SNOW}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M${x - 50} ${y + 6} Q${x - 30} ${y - 10} ${x - 22} ${y + 20} L${x - 52} ${y + 40} Z" fill="#8a5a33" ${ink(3)}/><path d="M${x - 50} ${y + 6} L${x - 70} ${y + 10}" stroke="${P.ink}" stroke-width="3"/>`;
  return o;
}

function casaPisca() {
  const s = spec("casa-pisca");
  const c: Plaster = PLASTERS.pessego;
  let o = gableRoof(s.w, 124, 14);
  o += plaster(0, 118, s.w, s.h - 118, c);
  o += `<rect x="0" y="118" width="${s.w}" height="20" fill="${P.ink}" opacity="0.14"/>`;
  o += litWindow(34, 176, 132, 112, c.trim, tree(100, 286, 96));
  o += door(228, 150, 104, s.h - 150, "#2f8a55");
  o += wreath(280, 200, 26);
  o += `<circle cx="${s.w / 2}" cy="76" r="20" fill="${WARM}" ${ink(4)}/><path d="M${s.w / 2 - 20} 76 L${s.w / 2 + 20} 76 M${s.w / 2} 56 L${s.w / 2} 96" stroke="${P.ink}" stroke-width="3"/>`;
  o += bow(s.w / 2, 102, 16);
  o += star(s.w / 2, 2, 22);
  o += `<rect x="-6" y="${s.h - 14}" width="${s.w + 12}" height="14" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function sobradoEscalador() {
  const s = spec("sobrado-escalador");
  const c: Plaster = PLASTERS.agua;
  let o = slab(-10, 24, s.w + 20, 20);
  o += plaster(0, 44, s.w, s.h - 44, c);
  o += litWindow(44, 120, 108, 104, c.trim, tree(98, 222, 80));
  o += litWindow(210, 120, 108, 104, c.trim, windowScene("tv", 210, 120, 108, 104), null);
  o += `<rect x="-14" y="296" width="${s.w + 28}" height="16" fill="${P.cream}" ${ink(4.5)}/>`;
  const bars: string[] = [];
  for (let x = -4; x <= s.w + 4; x += 22) bars.push(`M${x} 312 L${x} 352`);
  o += `<path d="${bars.join(" ")}" stroke="${P.ink}" stroke-width="5"/><path d="${bars.join(" ")}" stroke="${P.steel}" stroke-width="2.5"/>`;
  o += `<rect x="-14" y="348" width="${s.w + 28}" height="10" fill="${P.cream}" ${ink(4)}/>`;
  o += `<path d="M20 316 Q60 336 100 316 Q140 336 180 316 Q220 336 260 316 Q300 336 340 316" stroke="${P.ink}" stroke-width="12" fill="none"/><path d="M20 316 Q60 336 100 316 Q140 336 180 316 Q220 336 260 316 Q300 336 340 316" stroke="${PINE}" stroke-width="8" fill="none"/>`;
  for (const x of [20, 100, 180, 260, 340]) o += bow(x, 314, 10);
  o += door(40, 430, 140, s.h - 430, P.steel, true);
  o += door(230, 440, 92, s.h - 440, P.woodDeep);
  o += wreath(276, 484, 20);
  o += santaClimber(200, 470);
  o += `<rect x="-6" y="${s.h - 14}" width="${s.w + 12}" height="14" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function casaEstrela() {
  const s = spec("casa-estrela");
  const c: Plaster = PLASTERS.lilas;
  let o = slab(-6, 20, s.w + 12, 22);
  o += plaster(0, 42, s.w, s.h - 42, c);
  o += litWindow(40, 140, 120, 96, c.trim, windowScene("cat", 40, 140, 120, 96), "#7b62c4");
  o += `<path d="M${STAR_WALL.cx} ${STAR_WALL.cy + STAR_WALL.r * 0.5} L${STAR_WALL.cx - 70} ${s.h - 120}" stroke="${P.ink}" stroke-width="2" opacity="0.25"/>`;
  o += `<rect x="190" y="${s.h - 110}" width="210" height="110" fill="${P.steel}" ${ink(4.5)}/>`;
  const bars: string[] = [];
  for (let x = 204; x < 400; x += 16) bars.push(`M${x} ${s.h - 106} L${x} ${s.h - 4}`);
  o += `<path d="${bars.join(" ")}" stroke="${P.steelDeep}" stroke-width="3"/>`;
  o += `<path d="M190 ${s.h - 112} Q245 ${s.h - 92} 295 ${s.h - 112} Q345 ${s.h - 92} 400 ${s.h - 112}" stroke="${P.ink}" stroke-width="12" fill="none"/><path d="M190 ${s.h - 112} Q245 ${s.h - 92} 295 ${s.h - 112} Q345 ${s.h - 92} 400 ${s.h - 112}" stroke="${GOLD}" stroke-width="8" fill="none"/>`;
  o += bow(295, s.h - 114, 14);
  o += `<rect x="-6" y="${s.h - 14}" width="${s.w + 12}" height="14" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function sobradoNeve() {
  const s = spec("sobrado-neve");
  const c: Plaster = PLASTERS.ceu;
  let o = gableRoof(s.w, 124, 12);
  o += plaster(0, 118, s.w, s.h - 118, c);
  o += `<rect x="0" y="118" width="${s.w}" height="20" fill="${P.ink}" opacity="0.14"/>`;
  o += litWindow(60, 200, 120, 110, c.trim, windowScene("family", 60, 200, 120, 110), PINE);
  o += cottonSill(50, 318, 140);
  o += windowBox(220, 200, 110, 110, c.trim, false, BERRY);
  for (const [x, y] of [[250, 230], [300, 260], [270, 286]] as const) o += `<path d="M${x - 10} ${y} L${x + 10} ${y} M${x} ${y - 10} L${x} ${y + 10} M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x - 7} ${y + 7} L${x + 7} ${y - 7}" stroke="${P.white}" stroke-width="3" stroke-linecap="round"/>`;
  o += cottonSill(210, 318, 130);
  o += litWindow(60, 380, 120, 90, c.trim, tree(120, 468, 76));
  o += cottonSill(50, 478, 140);
  o += door(236, 400, 96, s.h - 400, BERRY);
  o += wreath(284, 446, 20);
  o += `<circle cx="${s.w / 2}" cy="72" r="18" fill="${WARM}" ${ink(4)}/>`;
  o += `<rect x="-6" y="${s.h - 14}" width="${s.w + 12}" height="14" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function bazar() {
  const s = spec("bazar");
  const c: Plaster = PLASTERS.amarelo;
  let o = plaster(0, 0, s.w, s.h, c);
  o += `<rect x="56" y="30" width="368" height="88" rx="8" fill="${P.paper}" ${ink(5)}/>`;
  o += `<rect x="-10" y="150" width="${s.w + 20}" height="46" fill="${P.white}" ${ink(5)}/>`;
  for (let x = -10; x < s.w + 10; x += 40) o += `<rect x="${x}" y="150" width="20" height="46" fill="${BERRY}"/>`;
  for (let x = -10; x < s.w + 10; x += 20) o += `<path d="M${x} 196 Q${x + 10} 220 ${x + 20} 196 Z" fill="${(x / 20) % 2 ? P.white : BERRY}" ${ink(3)}/>`;
  for (const [x, w] of [[30, 150], [300, 150]] as const) {
    o += `<rect x="${x - 6}" y="224" width="${w + 12}" height="142" fill="${c.trim}" ${ink(4)}/>`;
    o += `<rect x="${x}" y="230" width="${w}" height="130" fill="${WARM}" ${ink(3.5)}/>`;
    o += `<rect x="${x}" y="320" width="${w}" height="40" fill="${WARM_DEEP}" opacity="0.6"/>`;
  }
  o += tree(70, 352, 90);
  const gift = (x: number, y: number, w: number, h: number, body: string, rib: string) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${body}" ${ink(3)}/><rect x="${x + w / 2 - 4}" y="${y - h}" width="8" height="${h}" fill="${rib}"/>` + bow(x + w / 2, y - h - 4, 8, rib);
  o += gift(120, 354, 40, 34, "#3f7fe0", GOLD) + gift(136, 320, 30, 24, BERRY, P.white);
  o += gift(310, 354, 44, 40, PINE, BERRY) + gift(360, 354, 36, 28, "#f28ac2", P.white) + gift(400, 354, 40, 50, GOLD, BERRY);
  o += `<rect x="190" y="230" width="100" height="${s.h - 230}" fill="${P.steel}" ${ink(4.5)}/>`;
  const lines: string[] = [];
  for (let y = 244; y < s.h - 4; y += 14) lines.push(`M196 ${y} L284 ${y}`);
  o += `<path d="${lines.join(" ")}" stroke="${P.ink}" stroke-width="2" opacity="0.35"/>`;
  let tinsel = "";
  for (let x = 0; x < s.w; x += 60) tinsel += `<path d="M${x} 132 Q${x + 30} 150 ${x + 60} 132" stroke="${P.ink}" stroke-width="11" fill="none"/><path d="M${x} 132 Q${x + 30} 150 ${x + 60} 132" stroke="${GOLD}" stroke-width="7" fill="none" stroke-dasharray="3 4"/>`;
  o += tinsel;
  for (let x = 60; x < s.w; x += 120) o += bow(x, 130, 12);
  o += `<rect x="-6" y="${s.h - 14}" width="${s.w + 12}" height="14" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function muroNatal() {
  const s = spec("muro-natal");
  const c: Plaster = PLASTERS.rosa;
  let o = plaster(0, 10, s.w, s.h - 10, c);
  o += `<rect x="-8" y="0" width="${s.w + 16}" height="18" fill="${c.trim}" ${ink(4.5)}/>`;
  o += `<path d="M0 30 Q75 64 150 30 Q225 64 300 30" stroke="${P.ink}" stroke-width="14" fill="none"/><path d="M0 30 Q75 64 150 30 Q225 64 300 30" stroke="${PINE}" stroke-width="10" fill="none"/>`;
  for (const x of [0, 150, 300]) o += bow(x, 28, 14);
  for (const [x, y] of [[75, 50], [225, 50]] as const) o += `<circle cx="${x}" cy="${y + 14}" r="10" fill="${GOLD}" ${ink(3)}/><rect x="${x - 4}" y="${y}" width="8" height="6" fill="${P.steel}" ${ink(2)}/>`;
  return framed(s.w, s.h, o);
}

function rena(frame: "a" | "b") {
  const W = 200;
  const H = 190;
  const line = (d: string, w = 6) => `<path d="${d}" stroke="${P.ink}" stroke-width="${w + 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${P.white}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const head = frame === "a" ? "M150 70 L172 52 Q186 50 186 62 L166 78" : "M150 70 L176 64 Q190 66 186 78 L162 82";
  let o = line("M40 110 Q40 80 70 78 L140 78 Q156 78 156 96 L156 116 Q150 126 136 126 L60 126 Q40 126 40 110 Z");
  o += line(`M150 80 L156 60 ${head.replace(/^M150 70/, "L150 70")}`);
  o += line(`M156 60 L150 30 M156 60 L170 30 M150 30 L140 18 M150 30 L156 16 M170 30 L178 18`, 4);
  o += line("M60 126 L52 182 M80 126 L86 182 M124 126 L118 182 M140 126 L148 182");
  o += line("M40 96 L22 84", 4);
  return framed(W, H, o);
}

function snowman() {
  const W = 180;
  const H = 210;
  let o = `<ellipse cx="80" cy="168" rx="56" ry="40" fill="${SNOW}" ${ink(4.5)}/><ellipse cx="80" cy="104" rx="42" ry="34" fill="${SNOW}" ${ink(4.5)}/><circle cx="80" cy="52" r="30" fill="${SNOW}" ${ink(4.5)}/>`;
  o += `<circle cx="70" cy="46" r="4" fill="${P.ink}"/><circle cx="90" cy="46" r="4" fill="${P.ink}"/><path d="M80 54 L104 60 L80 62 Z" fill="${P.tangerine}" ${ink(2)}/><path d="M68 66 Q80 72 92 66" stroke="${P.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M58 30 Q60 18 80 18 Q100 18 102 30" fill="none"/><rect x="58" y="10" width="44" height="22" rx="3" fill="${P.ink}"/><rect x="50" y="28" width="60" height="8" rx="3" fill="${P.ink}"/><rect x="58" y="22" width="44" height="6" fill="${BERRY}"/>`;
  o += `<path d="M50 84 Q80 96 110 84 L112 96 Q80 108 48 96 Z" fill="${BERRY}" ${ink(3)}/><path d="M96 92 L104 124 L92 124 Z" fill="${BERRY}" ${ink(3)}/>`;
  for (const y of [100, 116]) o += `<circle cx="80" cy="${y}" r="4" fill="${P.ink}"/>`;
  o += `<path d="M58 66 Q54 78 60 84" stroke="#9fd0f0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="88" r="4" fill="#9fd0f0"/>`;
  o += `<rect x="134" y="150" width="12" height="54" fill="${P.steelDeep}" ${ink(3)}/><rect x="124" y="198" width="32" height="10" rx="3" fill="${P.steelDeep}" ${ink(3)}/>`;
  o += `<circle cx="140" cy="130" r="30" fill="${P.white}" ${ink(4)}/><circle cx="140" cy="130" r="22" fill="none" stroke="${P.steel}" stroke-width="3"/><path d="M140 130 L140 112 M140 130 L156 138 M140 130 L124 138" stroke="${P.skyDeep}" stroke-width="7" stroke-linecap="round"/><circle cx="140" cy="130" r="5" fill="${P.ink}"/>`;
  return framed(W, H, o);
}

export function natalSheet(): Sheet {
  return {
    "casa-pisca": casaPisca(),
    "sobrado-escalador": sobradoEscalador(),
    "casa-estrela": casaEstrela(),
    "sobrado-neve": sobradoNeve(),
    bazar: bazar(),
    "muro-natal": muroNatal(),
    "rena-a": rena("a"),
    "rena-b": rena("b"),
    "boneco-neve": snowman(),
  };
}

const XMAS = ["#ff5a4e", "#ffd23f", "#4fd18b", "#5fb4ff", "#ff8fd0", "#fff6d8"];
const LIT = "#ffd36b";

function wrapper(tile: number) {
  return (x: number, w: number, draw: (x: number) => string) => {
    let out = draw(x);
    if (x < 0) out += draw(x + tile);
    if (x + w > tile) out += draw(x - tile);
    return out;
  };
}

function cidade() {
  const TILE = 1600;
  const H = 420;
  const wrap = wrapper(TILE);
  const rnd = seededLocal(2512);
  const base: string[] = [];
  const lights: string[] = [];
  for (let k = 0; k < 40; k += 1) {
    const x = rnd() * TILE;
    const y = 6 + rnd() * 110;
    const r = 1.1 + rnd() * 1.5;
    lights.push(rnd() < 0.18 ? `<path d="M${r1(x - r * 2.6)} ${r1(y)} L${r1(x + r * 2.6)} ${r1(y)} M${r1(x)} ${r1(y - r * 2.6)} L${r1(x)} ${r1(y + r * 2.6)}" stroke="#fffbe8" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>` : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#fffbe8" opacity="${r1(0.45 + rnd() * 0.45)}"/>`);
  }
  const ridge: string[] = [];
  for (let x = 0; x <= TILE; x += 40) ridge.push(`L${x} ${r1(160 + Math.sin((x / TILE) * Math.PI * 4 + 0.8) * 18 + Math.sin((x / TILE) * Math.PI * 2) * 10)}`);
  base.push(`<path d="M0 ${H} ${ridge.join(" ")} L${TILE} ${H} Z" fill="#c6c8ea"/>`);
  base.push(`<path d="M0 ${H} L0 210 Q400 196 800 206 Q1200 216 ${TILE} 210 L${TILE} ${H} Z" fill="#d6d6f0"/>`);
  const fills = ["#eae4f4", "#f1dbe3", "#dcebf0", "#e3def6", "#f2ead0"];
  const roofs = ["#e3a2a8", "#d99a9a", "#e8b49a"];
  for (let y = 192; y < H + 20; ) {
    const t = (y - 186) / (H - 186);
    const s = 0.4 + t * 0.85;
    let run = 0;
    for (let x = -30 + rnd() * 40; x < TILE + 10; ) {
      const w = (16 + rnd() * 22) * s;
      const h = (9 + rnd() * 10) * s;
      const fill = fills[Math.floor(rnd() * fills.length)];
      const roof = rnd() < 0.45 ? roofs[Math.floor(rnd() * roofs.length)] : null;
      const by = y - h;
      base.push(wrap(x, w, (px) => `<rect x="${r1(px)}" y="${r1(by)}" width="${r1(w)}" height="${r1(h + 2)}" fill="${fill}"/>` + (roof ? `<path d="M${r1(px - 1)} ${r1(by)} L${r1(px + w / 2)} ${r1(by - h * 0.45)} L${r1(px + w + 1)} ${r1(by)} Z" fill="${roof}"/>` : "")));
      const windows = Math.max(1, Math.floor(w / (9 * s)));
      for (let k = 0; k < windows; k += 1) {
        const wx = x + (k + 0.5) * (w / windows) - 1.5 * s;
        if (rnd() < 0.6) lights.push(wrap(wx, 3 * s, (px) => `<rect x="${r1(px)}" y="${r1(by + h * 0.35)}" width="${r1(3 * s)}" height="${r1(3.6 * s)}" fill="${LIT}"/>`));
      }
      if (roof && rnd() < 0.55) {
        const n = 5;
        for (let k = 0; k <= n; k += 1) {
          const u = k / n;
          const lx = x + u * w;
          const ly = by - (u < 0.5 ? u : 1 - u) * 2 * h * 0.45;
          lights.push(wrap(lx, 2, (px) => `<circle cx="${r1(px)}" cy="${r1(ly)}" r="${r1(1.1 * s + 0.4)}" fill="${XMAS[(run + k) % XMAS.length]}"/>`));
        }
        run += 1;
      }
      x += w + (4 + rnd() * 16) * s;
    }
    y += 16 + t * 26;
  }
  for (const [y0, amp, phase] of [[246, 9, 0.6], [318, 14, 2.4]] as const) {
    for (let x = 8; x < TILE; x += 16) {
      const y = y0 + Math.sin((x / TILE) * Math.PI * 4 + phase) * amp;
      lights.push(`<circle cx="${x}" cy="${r1(y)}" r="2" fill="${XMAS[Math.floor(x / 16) % XMAS.length]}" opacity="0.9"/>`);
    }
  }
  return { base: plain(TILE, H, base.join("")), lights: plain(TILE, H, lights.join("")) };
}

function palm(x: number, ground: number, s: number, fill: string) {
  let o = `<path d="M${x} ${ground} Q${r1(x + 10 * s)} ${r1(ground - 70 * s)} ${r1(x + 4 * s)} ${r1(ground - 140 * s)}" stroke="${fill}" stroke-width="${r1(9 * s)}" fill="none"/>`;
  const tx = x + 4 * s;
  const ty = ground - 140 * s;
  for (const a of [-160, -120, -60, -20, 200, 90]) {
    const rad = (a * Math.PI) / 180;
    o += `<path d="M${r1(tx)} ${r1(ty)} Q${r1(tx + Math.cos(rad) * 30 * s)} ${r1(ty + Math.sin(rad) * 30 * s - 14 * s)} ${r1(tx + Math.cos(rad) * 56 * s)} ${r1(ty + Math.sin(rad) * 56 * s + 10 * s)}" stroke="#bcd4c8" stroke-width="${r1(8 * s)}" fill="none" stroke-linecap="round"/>`;
  }
  return o;
}

function palmLights(x: number, ground: number, s: number, seed: number) {
  let o = "";
  for (let k = 0; k < 16; k += 1) {
    const t = k / 16;
    const y = ground - t * 136 * s;
    const sway = Math.sin(t * Math.PI * 0.9) * 8 * s;
    const side = Math.sin(t * 34) * 6 * s;
    o += `<circle cx="${r1(x + sway + side)}" cy="${r1(y)}" r="${r1(2.4 * s + 0.6)}" fill="${XMAS[(seed + k) % XMAS.length]}"/>`;
  }
  return o;
}

function telhados() {
  const TILE = 2400;
  const H = 360;
  const G = 318;
  const wrap = wrapper(TILE);
  const rnd = seededLocal(1224);
  const base: string[] = [];
  const lights: string[] = [];
  base.push(`<rect x="0" y="${G}" width="${TILE}" height="${H - G}" fill="#d5d3ee"/>`);
  const walls = ["#ece4f2", "#f3dce2", "#dceaf1", "#e6e0f6", "#f3ebcf", "#e9e0d6"];
  const roofs = ["#e3a2a8", "#d99a9a", "#e8b49a", "#c9b3d8"];
  let x = 10;
  let seed = 0;
  while (x < TILE - 40) {
    const w = 120 + rnd() * 110;
    const h = 90 + rnd() * 90;
    const wall = walls[Math.floor(rnd() * walls.length)];
    const gable = rnd() < 0.6;
    const top = G - h;
    base.push(wrap(x, w, (px) => `<rect x="${r1(px)}" y="${r1(top)}" width="${r1(w)}" height="${r1(h)}" fill="${wall}"/>`));
    if (gable) {
      const roof = roofs[Math.floor(rnd() * roofs.length)];
      const peak = top - 26 - rnd() * 22;
      base.push(wrap(x - 10, w + 20, (px) => `<path d="M${r1(px - 10)} ${r1(top + 4)} L${r1(px + w / 2)} ${r1(peak)} L${r1(px + w + 10)} ${r1(top + 4)} Z" fill="${roof}"/>`));
      const n = Math.round(w / 16);
      for (let k = 0; k <= n; k += 1) {
        const u = k / n;
        const lx = x - 10 + u * (w + 20);
        const ly = top + 4 - (1 - Math.abs(u - 0.5) * 2) * (top + 4 - peak);
        lights.push(wrap(lx - 4, 8, (px) => `<circle cx="${r1(px + 4)}" cy="${r1(ly + 3)}" r="3" fill="${XMAS[(seed + k) % XMAS.length]}"/>`));
      }
      if (rnd() < 0.4) lights.push(wrap(x + w / 2 - 12, 24, (px) => star(px + 12, peak - 12, 11, "#ffe48a").replace(/stroke="[^"]*"/g, 'stroke="none"')));
    } else {
      base.push(wrap(x - 6, w + 12, (px) => `<rect x="${r1(px - 6)}" y="${r1(top - 10)}" width="${r1(w + 12)}" height="12" fill="#cfc9df"/>`));
      if (rnd() < 0.6) base.push(wrap(x + w - 70, 54, (px) => `<rect x="${r1(px)}" y="${r1(top - 40)}" width="50" height="30" rx="6" fill="#b9d3ee"/>`));
      const n = Math.round(w / 16);
      for (let k = 0; k <= n; k += 1) lights.push(wrap(x - 6 + (k / n) * (w + 12) - 4, 8, (px) => `<circle cx="${r1(px + 4)}" cy="${r1(top - 2 + Math.sin(k * 1.3) * 3)}" r="3" fill="${XMAS[(seed + k) % XMAS.length]}"/>`));
    }
    const cols = Math.max(1, Math.floor(w / 46));
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < Math.floor(h / 60); r += 1) {
        const wx = x + 14 + c * ((w - 28) / cols);
        const wy = top + 20 + r * 56;
        const ww = (w - 28) / cols - 14;
        base.push(wrap(wx, ww, (px) => `<rect x="${r1(px)}" y="${r1(wy)}" width="${r1(ww)}" height="30" fill="#c8c4e4"/>`));
        if (rnd() < 0.62) lights.push(wrap(wx, ww, (px) => `<rect x="${r1(px)}" y="${r1(wy)}" width="${r1(ww)}" height="30" fill="${LIT}" opacity="0.9"/>`));
      }
    }
    if (rnd() < 0.3) {
      const cx = x + w * 0.5;
      lights.push(wrap(cx - 30, 60, (px) => cascade(px + 30, top + 6, w * 0.8)));
    }
    seed += 3;
    x += w + 20 + rnd() * 50;
    if (rnd() < 0.45 && x < TILE - 60) {
      const px = x + 10;
      base.push(palm(px, G, 1.05, "#cdbfb4"));
      lights.push(palmLights(px, G, 1.05, seed));
      x += 60;
    }
  }
  return { base: plain(TILE, H, base.join("")), lights: plain(TILE, H, lights.join("")) };
}

function cascade(cx: number, y: number, w: number) {
  let o = "";
  for (let k = 0; k <= Math.floor(w / 12); k += 1) {
    const x = cx - w / 2 + k * 12;
    const len = 18 + Math.abs(Math.sin(k * 1.7)) * 26;
    for (let d = 4; d < len; d += 8) o += `<circle cx="${r1(x)}" cy="${r1(y + d)}" r="1.6" fill="#f4fbff"/>`;
  }
  return o;
}

function seededLocal(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function natalBackdrop(): Sheet {
  const far = cidade();
  const mid = telhados();
  return { "bg-cidade": far.base, "bg-cidade-luzes": far.lights, "bg-telhados": mid.base, "bg-telhados-luzes": mid.lights };
}
