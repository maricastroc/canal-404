import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Sheet } from "../past-bedtime-art/kit";
import { outlineText } from "../sign-art/outline";
import { AD_BOX } from "../../src/games/talent-show/scenes/figure";

const GNOME = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "public", "assets", "dead-end-street", "gnome.svg");
const INK = "#1d1830";
const OUT = 4.2;
const IN = 3.2;
const FINE = 2.4;
const JURY_LINE = 5.5;
const PEN = OUT / JURY_LINE;
const TOP = AD_BOX.counter;

const num = (v: number) => String(+v.toFixed(2));

function inner(svg: string) {
  return svg.replace(/^[\s\S]*?<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "");
}

function swap(svg: string, from: string, to: string) {
  if (!svg.includes(from)) throw new Error(`ads: not found ${from.slice(0, 48)}`);
  return svg.replace(from, to);
}

function cut(svg: string, from: string, to: string) {
  const start = svg.indexOf(from);
  const end = svg.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`ads: range not found ${from.slice(0, 48)}`);
  return svg.slice(0, start) + svg.slice(end + to.length);
}

function restroke(svg: string, k: number, shape: number) {
  const tube = /<path d="([^"]+)"[^>]*?stroke-width="([\d.]+)"[^>]*?(?:\/>|><\/path>)\s*<path d="\1"[^>]*?stroke="(?!#1d1830)#[0-9a-f]{6}"[^>]*?stroke-width="([\d.]+)"/g;
  const paired = svg.replace(tube, (whole, _d: string, ink: string, color: string) => {
    const first = whole.indexOf(`stroke-width="${ink}"`);
    const last = whole.lastIndexOf(`stroke-width="${color}"`);
    const fill = Number(ink) - (Number(ink) - Number(color)) * k;
    return `${whole.slice(0, first)}stroke-width="@${ink}"${whole.slice(first + `stroke-width="${ink}"`.length, last)}stroke-width="@${num(fill)}"${whole.slice(last + `stroke-width="${color}"`.length)}`;
  });
  return paired.replace(/stroke-width="([\d.]+)"/g, (_m, w: string) => `stroke-width="${num(Number(w) <= shape ? Number(w) * k : (Number(w) * (1 + k)) / 2)}"`).replace(/stroke-width="@/g, 'stroke-width="');
}

function frame(body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AD_BOX.w} ${AD_BOX.h}" width="${AD_BOX.w}" height="${AD_BOX.h}">${body}</svg>`;
}

function star(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    pts.push(`${num(cx + Math.cos(a) * rr)} ${num(cy + Math.sin(a) * rr)}`);
  }
  return `M${pts.join(" L")} Z`;
}

function sparkle(cx: number, cy: number, r: number) {
  const q = r * 0.2;
  return `<path d="M${num(cx)} ${num(cy - r)} Q${num(cx + q)} ${num(cy - q)} ${num(cx + r)} ${num(cy)} Q${num(cx + q)} ${num(cy + q)} ${num(cx)} ${num(cy + r)} Q${num(cx - q)} ${num(cy + q)} ${num(cx - r)} ${num(cy)} Q${num(cx - q)} ${num(cy - q)} ${num(cx)} ${num(cy - r)} Z" fill="#fffaf0" stroke="${INK}" stroke-width="${FINE}" stroke-linejoin="round"/>`;
}

function counter() {
  return `<g stroke="${INK}" stroke-linejoin="round">
    <rect x="22" y="${TOP + 18}" width="396" height="${AD_BOX.h}" fill="#5a4790" stroke-width="${OUT}"/>
    <rect x="44" y="${TOP + 38}" width="352" height="${AD_BOX.h}" rx="18" fill="#7b62c4" stroke="none"/>
    <path d="${star(220, TOP + 52, 18)}" fill="#ffc83d" stroke-width="${IN}"/>
    <rect x="6" y="${TOP}" width="428" height="24" rx="10" fill="#fffaf0" stroke-width="${OUT}"/>
    <path d="M20 ${TOP + 16} L420 ${TOP + 16}" stroke="#ecd9b2" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

function hand(cx: number, cy: number, r: number, skin: string) {
  return `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${skin}" stroke="${INK}" stroke-width="${OUT}"/>`;
}

function pudding(sheet: Sheet) {
  const T = { x: 60, y: 10 };
  let svg = inner(sheet["jury-lunch-happy"].svg);
  svg = cut(svg, '<path d="M166 250 Q186 290 164 318"', '<circle cx="164" cy="318" r="14" fill="#f6dcc4" stroke="#1d1830" stroke-width="6"/>');
  svg = svg.replaceAll("M58 226 Q34.0 282 50 334", "M58 226 Q34 270 44 310");
  svg = swap(svg, '<circle cx="50" cy="334" r="14"', '<circle cx="44" cy="310" r="14"');
  svg = restroke(svg, 0.92 * PEN, 7);
  const arm = `<path d="M172 258 Q220 318 228 244" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M172 258 Q220 318 228 244" fill="none" stroke="#f6dcc4" stroke-width="${24 - OUT * 2}" stroke-linecap="round"/>`;
  svg = swap(svg, '<path d="M162 226 Q172 246 174 262"', `${arm}<path d="M162 226 Q172 246 174 262"`);
  const plate = `${hand(228, 242, 14, "#f6dcc4")}
    <ellipse cx="232" cy="228" rx="50" ry="11" fill="#fffaf0" stroke="${INK}" stroke-width="${IN}"/>
    <ellipse cx="232" cy="226" rx="36" ry="6" fill="#ecd9b2"/>
    <g transform="translate(232 230) scale(1.25) translate(-38 -57)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <path d="M10 54 L18 18 Q38 8 58 18 L66 54 Q38 62 10 54 Z" fill="#ffe39a" stroke-width="${num((IN + 0.6) / 1.25)}"/>
      <path d="M18 18 Q38 8 58 18 L60 28 Q54 36 50 28 Q46 40 40 30 Q32 40 28 28 Q22 36 16 28 Z" fill="#b5652e" stroke-width="${num(FINE / 1.25)}"/>
      <path d="M22 44 Q26 50 34 50" fill="none" stroke="#fff3c4" stroke-width="3.4"/>
      <path d="M2 22 Q-4 32 2 42 M74 22 Q80 32 74 42" fill="none" stroke-width="${num(FINE / 1.25)}"/>
    </g>
    ${sparkle(296, 150, 12)}${sparkle(178, 196, 8)}`;
  const back = frame(`<g transform="translate(${T.x} ${T.y})">${svg}${plate}</g>`);
  const front = frame(`${counter()}${hand(T.x + 44, T.y + 310, 14, "#f6dcc4")}`);
  return { back, front };
}

function gnome(sheet: Sheet) {
  const T = { x: 40, y: 4, s: 1.7 };
  let svg = inner(sheet["jury-arlindo-happy"].svg);
  svg = swap(svg, '<path d="M18 140 Q20 104 50 96 L100 96 Q130 104 132 140 Z"', '<path d="M16 206 L18 140 Q20 104 50 96 L100 96 Q130 104 132 140 L134 206 Z"');
  svg = swap(svg, '<path d="M60 96 L75 120 L90 96" fill="#fffaf0" stroke-width="3.7"/>', '<path d="M60 96 L75 120 L90 96" fill="#fffaf0" stroke-width="3.7"/><circle cx="75" cy="140" r="3.4" fill="#1d1830" stroke="none"/><circle cx="75" cy="164" r="3.4" fill="#1d1830" stroke="none"/><path d="M28 110 Q-2 156 30 184" fill="none" stroke-width="16.2"/><path d="M28 110 Q-2 156 30 184" fill="none" stroke="#b9a6ef" stroke-width="7"/><circle cx="32" cy="186" r="9" fill="#ffd2a8"/>');
  svg = swap(svg, '<path d="M124 52 Q122 34 136 32', '<rect x="125" y="16" width="11" height="24" rx="5.5" fill="#ffd2a8"/><path d="M124 52 Q122 34 136 32');
  svg = restroke(svg, (1.2 / T.s) * PEN, 6.5);
  const g = { x: 364, s: 1.6 };
  const figurine = `<g transform="translate(${g.x} ${TOP + 3}) scale(${g.s}) translate(-33 -98)">
    ${restroke(inner(readFileSync(GNOME, "utf8")), IN / (3.4 * g.s), 99)}
    <g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <g transform="rotate(-40 36 22)"><rect x="24" y="18" width="24" height="9" rx="4" fill="#ffd2a8" stroke-width="2.6"/></g>
      <g transform="rotate(40 36 22)"><rect x="24" y="18" width="24" height="9" rx="4" fill="#ffd2a8" stroke-width="2.6"/><rect x="32" y="20" width="8" height="5" rx="1.5" fill="#fffaf0" stroke="none"/></g>
      <path d="M22 62 L27 67 L23 72 L28 77" fill="none" stroke-width="2.2"/>
    </g>
  </g>
  ${sparkle(420, 170, 11)}${sparkle(306, 200, 7)}`;
  const back = frame(`<g transform="translate(${T.x} ${T.y}) scale(${T.s})">${svg}</g>`);
  const front = frame(`${counter()}${hand(T.x + 32 * T.s, T.y + 186 * T.s, 9 * T.s, "#ffd2a8")}${figurine}`);
  return { back, front };
}

function earplugs(sheet: Sheet) {
  const T = { x: 4, y: 0, s: 0.92 };
  let svg = inner(sheet["jury-inspector-nod"].svg);
  svg = cut(svg, '<g transform="translate(282 270) rotate(8)">', "</g>");
  svg = swap(
    svg,
    '<g stroke="#1d1830" stroke-width="5.6"><circle cx="154" cy="92" r="11" fill="#fffaf0"/><circle cx="206" cy="92" r="11" fill="#fffaf0"/></g><circle cx="158" cy="94" r="5" fill="#1d1830"/><circle cx="210" cy="94" r="5" fill="#1d1830"/>',
    '<path d="M144 96 Q154 84 164 96 M196 96 Q206 84 216 96" fill="none" stroke="#1d1830" stroke-width="5.6" stroke-linecap="round"/>',
  );
  const box = `<g transform="translate(298 254) rotate(8)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
    <rect x="-38" y="-52" width="76" height="96" rx="10" fill="#ff8a3d" stroke-width="7.1"/>
    <path d="M-38 -32 L38 -32" fill="none" stroke-width="5.6"/>
    <rect x="-27" y="-20" width="54" height="52" rx="9" fill="#fffaf0" stroke-width="5.6"/>
    <rect x="-17" y="-2" width="34" height="14" rx="7" fill="#ff8a3d" stroke-width="4.6" transform="rotate(-32 0 5)"/>
    <rect x="-17" y="-2" width="34" height="14" rx="7" fill="#ffc83d" stroke-width="4.6" transform="rotate(32 0 5)"/>
  </g>`;
  svg = swap(svg, '<circle cx="270" cy="264" r="15"', `${box}<circle cx="270" cy="264" r="15"`);
  const plugs = '<g stroke="#1d1830" stroke-width="4.6" stroke-linejoin="round"><ellipse cx="106" cy="114" rx="9" ry="7" fill="#ff8a3d"/><ellipse cx="256" cy="114" rx="9" ry="7" fill="#ff8a3d"/></g>';
  svg = svg.replace(/<\/g>\s*<\/g>\s*$/, `${plugs}</g></g>`);
  svg = restroke(svg, (0.78 / T.s) * PEN, 7.5);
  const shine = `${sparkle(356, 168, 12)}${sparkle(404, 232, 7)}`;
  const back = frame(`<g transform="translate(${T.x} ${T.y}) scale(${T.s})">${svg}</g>${shine}`);
  const front = frame(counter());
  return { back, front };
}

function antenna(sheet: Sheet) {
  const T = { x: 40, y: 24, s: 1.2 };
  let svg = outlineText(inner(sheet["host-happy"].svg), "ad-antenna");
  svg = restroke(svg, OUT / (5 * T.s), 6);
  const rod = (x1: number, y1: number, x2: number, y2: number, mid: number) => {
    const mx = x1 + (x2 - x1) * mid;
    const my = y1 + (y2 - y1) * mid;
    return `<path d="M${x1} ${y1} L${num(mx)} ${num(my)}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y1} L${num(mx)} ${num(my)}" stroke="#c9d2de" stroke-width="${13 - FINE * 2}" stroke-linecap="round"/>
      <path d="M${num(mx)} ${num(my)} L${x2} ${y2}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${num(mx)} ${num(my)} L${x2} ${y2}" stroke="#c9d2de" stroke-width="${9 - FINE * 2}" stroke-linecap="round"/>`;
  };
  const waves = (cx: number, cy: number, dir: number) =>
    [16, 26].map((r) => `<path d="M${num(cx + dir * r * Math.cos(-1.1))} ${num(cy + r * Math.sin(-1.1))} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${num(cx + dir * r * Math.cos(0.3))} ${num(cy + r * Math.sin(0.3))}" fill="none" stroke="${INK}" stroke-width="${FINE}" stroke-linecap="round"/>`).join("");
  const product = `<g stroke-linejoin="round">
    ${rod(338, 306, 296, 152, 0.45)}${rod(352, 306, 400, 146, 0.45)}
    <circle cx="296" cy="150" r="10" fill="#ef4f43" stroke="${INK}" stroke-width="${IN}"/><circle cx="293" cy="147" r="2.6" fill="#fffaf0"/>
    <circle cx="400" cy="144" r="10" fill="#ffc83d" stroke="${INK}" stroke-width="${IN}"/><circle cx="397" cy="141" r="2.6" fill="#fffaf0"/>
    ${waves(296, 150, -1)}${waves(400, 144, 1)}
    <path d="M302 ${TOP + 2} Q302 292 345 292 Q388 292 388 ${TOP + 2} Z" fill="#3a3157" stroke="${INK}" stroke-width="${IN}"/>
    <path d="M314 312 Q320 302 336 299" fill="none" stroke="#5a4790" stroke-width="4" stroke-linecap="round"/>
    <path d="M350 300 L338 316 L347 316 L340 328 L358 310 L349 310 L356 300 Z" fill="#ffc83d" stroke="${INK}" stroke-width="2.6"/>
  </g>`;
  const back = frame(`<g transform="translate(${T.x} ${T.y}) scale(${T.s})">${svg}</g>`);
  const front = frame(`${counter()}${product}${sparkle(264, 196, 8)}${sparkle(424, 236, 9)}`);
  return { back, front };
}

export function adSheet(sheet: Sheet): Sheet {
  const out: Sheet = {};
  for (const [id, make] of Object.entries({ pudding, gnome, earplugs, antenna })) {
    const { back, front } = make(sheet);
    out[`ad-${id}`] = { svg: back };
    out[`ad-${id}-front`] = { svg: front };
  }
  return out;
}
