import { P } from "../../src/lib/palette";
import { AMP, CROWD_SIGN } from "../../src/games/talent-show/scenes/figure";
import { DESK_LIP, PHONE_DESK_GROW, layoutFor, phoneStage, type Orientation, type StageLayout } from "../../src/games/talent-show/scenes/layout";
import type { Sheet } from "../past-bedtime-art/kit";

const ink = (w = 5) => `stroke="${P.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const bulb = (x: number, y: number, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.sunPale}" ${ink(3)}/>`;

function curtain(x: number, top: number, w: number, h: number, flip: boolean) {
  const folds = 4;
  const fw = w / folds;
  let body = `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${P.tomato}"/>`;
  for (let i = 0; i < folds; i += 1) {
    const fx = x + i * fw;
    body += `<path d="M${fx + fw * 0.55} ${top} Q${fx + fw * 0.75} ${top + h * 0.5} ${fx + fw * 0.6} ${top + h} L${fx + fw} ${top + h} L${fx + fw} ${top} Z" fill="${P.tomatoDeep}" opacity="0.85"/>`;
    body += `<path d="M${fx + fw * 0.2} ${top} Q${fx + fw * 0.3} ${top + h * 0.5} ${fx + fw * 0.18} ${top + h}" stroke="#ff7a6e" stroke-width="5" fill="none" opacity="0.7"/>`;
  }
  const edge = flip ? x : x + w;
  body += `<path d="M${edge} ${top} L${edge} ${top + h}" ${ink(6)}/>`;
  const tie = top + h * 0.5;
  body += `<path d="M${x} ${tie} Q${x + w / 2} ${tie + h * 0.06} ${x + w} ${tie - h * 0.02}" stroke="${P.sun}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${x} ${tie} Q${x + w / 2} ${tie + h * 0.06} ${x + w} ${tie - h * 0.02}" ${ink(3)} fill="none" opacity="0.6"/>`;
  return body;
}

function valance(w: number, h: number) {
  const scallop = 96;
  let edge = `M0 0 L${w} 0 L${w} ${h}`;
  for (let x = w; x > 0; x -= scallop) edge += ` Q${x - scallop / 2} ${h + 30} ${Math.max(0, x - scallop)} ${h}`;
  edge += " Z";
  let fringe = "";
  for (let x = scallop / 2; x < w; x += scallop) fringe += `<circle cx="${x}" cy="${h + 20}" r="7" fill="${P.sun}" ${ink(3)}/>`;
  let folds = "";
  for (let x = scallop / 2; x < w; x += scallop) folds += `<path d="M${x} 4 L${x} ${h + 6}" stroke="${P.tomatoDeep}" stroke-width="8" opacity="0.6"/>`;
  return `<path d="${edge}" fill="${P.tomato}"/>${folds}<path d="${edge}" fill="none" ${ink(6)}/><path d="M0 ${h - 18} L${w} ${h - 18}" stroke="${P.sun}" stroke-width="6" opacity="0.9"/>${fringe}`;
}

function digit(d: string, x: number, y: number, s: number, color: string = P.sun, outline: string = P.ink) {
  const seg: Record<string, string> = {
    a: `M${x} ${y} L${x + s} ${y}`,
    b: `M${x + s} ${y} L${x + s} ${y + s}`,
    c: `M${x + s} ${y + s} L${x + s} ${y + 2 * s}`,
    d: `M${x} ${y + 2 * s} L${x + s} ${y + 2 * s}`,
    e: `M${x} ${y + s} L${x} ${y + 2 * s}`,
    f: `M${x} ${y} L${x} ${y + s}`,
    g: `M${x} ${y + s} L${x + s} ${y + s}`,
  };
  const on: Record<string, string> = { "4": "fgbc", "0": "abcdef" };
  const path = [...on[d]].map((k) => seg[k]).join(" ");
  return `<path d="${path}" fill="none" stroke="${outline}" stroke-width="${s * 0.42}" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${color}" stroke-width="${s * 0.26}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function sign(cx: number, cy: number, w: number, h: number) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const bulbs: string[] = [];
  const step = 34;
  for (let bx = x + 20; bx <= x + w - 20; bx += step) bulbs.push(bulb(bx, y + 14) + bulb(bx, y + h - 14));
  for (let by = y + 14 + step; by <= y + h - 14 - step / 2; by += step) bulbs.push(bulb(x + 14, by) + bulb(x + w - 14, by));
  const s = (h - 70) / 2;
  const gap = s * 0.7;
  const total = s * 3 + gap * 2;
  const dx = cx - total / 2;
  const dy = cy - s;
  const hang = `<path d="M${x + 40} ${y - 60} L${x + 40} ${y}" ${ink(4)}/><path d="M${x + w - 40} ${y - 60} L${x + w - 40} ${y}" ${ink(4)}/>`;
  return `${hang}<rect x="${x + 8}" y="${y + 10}" width="${w}" height="${h}" rx="22" fill="${P.ink}" opacity="0.35"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${P.plum700}" ${ink(6)}/><rect x="${x + 28}" y="${y + 28}" width="${w - 56}" height="${h - 56}" rx="12" fill="${P.plum950}" ${ink(4)}/>${bulbs.join("")}${digit("4", dx, dy, s)}${digit("0", dx + s + gap, dy, s)}${digit("4", dx + 2 * (s + gap), dy, s)}`;
}

function lamp(lx: number, y: number) {
  return `<path d="M${lx} ${y + 6} L${lx} ${y + 22}" ${ink(5)}/><path d="M${lx - 22} ${y + 22} L${lx + 22} ${y + 22} L${lx + 16} ${y + 62} L${lx - 16} ${y + 62} Z" fill="#3b3b4a" ${ink(4.5)}/><ellipse cx="${lx}" cy="${y + 62}" rx="16" ry="6" fill="${P.sunPale}" ${ink(3)}/>`;
}

function truss(w: number, y: number, lamps: number[]) {
  let body = `<rect x="0" y="${y - 10}" width="${w}" height="20" fill="${P.plum950}" ${ink(4)}/>`;
  for (let x = 0; x < w; x += 40) body += `<path d="M${x} ${y - 10} L${x + 20} ${y + 10} L${x + 40} ${y - 10}" stroke="${P.plum600}" stroke-width="3" fill="none"/>`;
  for (const lx of lamps) body += lamp(lx, y);
  return body;
}

function cornerLamp(x: number, y: number, flip: boolean) {
  const angle = flip ? 38 : -38;
  return `<path d="M${x} ${y - 90} L${x} ${y - 34}" ${ink(5)}/><g transform="rotate(${angle} ${x} ${y})"><path d="M${x - 26} ${y - 44} L${x + 26} ${y - 44} L${x + 20} ${y} L${x - 20} ${y} Z" fill="#3b3b4a" ${ink(4.5)}/><ellipse cx="${x}" cy="${y}" rx="20" ry="7" fill="${P.sunPale}" ${ink(3)}/></g>`;
}

function floor(w: number, top: number, bottom: number) {
  let body = `<rect x="0" y="${top}" width="${w}" height="${bottom - top}" fill="${P.wood}"/>`;
  for (let y = top + 24, row = 0; y < bottom - 18; y += 24, row += 1) {
    body += `<path d="M0 ${y} L${w} ${y}" stroke="${P.woodDeep}" stroke-width="3" opacity="0.7"/>`;
    for (let x = (row % 2) * 90; x < w; x += 180) body += `<path d="M${x} ${y - 24} L${x} ${y}" stroke="${P.woodDeep}" stroke-width="3" opacity="0.5"/>`;
  }
  body += `<rect x="0" y="${top}" width="${w}" height="10" fill="${P.woodDeep}"/><path d="M0 ${top} L${w} ${top}" ${ink(6)}/>`;
  body += `<rect x="0" y="${bottom - 18}" width="${w}" height="18" fill="${P.woodDark}"/><path d="M0 ${bottom - 18} L${w} ${bottom - 18}" ${ink(4)}/>`;
  for (let x = 40; x < w; x += 80) body += bulb(x, bottom - 9, 5);
  return body;
}

function sunburst(cx: number, cy: number, x0: number, x1: number, top: number, bottom: number) {
  const rays = 22;
  let body = "";
  const reach = Math.hypot(Math.max(cx - x0, x1 - cx), cy - top) + 40;
  for (let i = 0; i < rays; i += 1) {
    const a0 = Math.PI + (i / rays) * Math.PI;
    const a1 = Math.PI + ((i + 0.5) / rays) * Math.PI;
    body += `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * reach} ${cy + Math.sin(a0) * reach} L${cx + Math.cos(a1) * reach} ${cy + Math.sin(a1) * reach} Z" fill="${P.plum700}"/>`;
  }
  return `<clipPath id="burst"><rect x="${x0}" y="${top}" width="${x1 - x0}" height="${bottom - top}"/></clipPath><g clip-path="url(#burst)"><rect x="${x0}" y="${top}" width="${x1 - x0}" height="${bottom - top}" fill="${P.plum800}"/>${body}<circle cx="${cx}" cy="${cy}" r="${(bottom - top) * 0.55}" fill="${P.plum600}" opacity="0.55"/></g>`;
}

function riser(L: StageLayout) {
  const { x0, x1, top, front, tall } = L.riser;
  const w = x1 - x0;
  const lip = 16;
  const shadow = `<rect x="${x0 + 10}" y="${top - lip + 10}" width="${w}" height="${front - top + lip}" rx="10" fill="${P.ink}" opacity="0.3"/>`;
  const surface = `<rect x="${x0}" y="${top - lip}" width="${w}" height="${lip + 4}" rx="6" fill="${P.plum500}" ${ink(5)}/>`;
  if (!tall) {
    let bulbs = "";
    for (let x = x0 + 28; x < x1 - 14; x += 46) bulbs += bulb(x, front - 16, 6);
    return `${shadow}<rect x="${x0}" y="${top}" width="${w}" height="${front - top}" fill="${P.plum700}" ${ink(5)}/><path d="M${x0 + 6} ${top + 18} L${x1 - 6} ${top + 18}" stroke="${P.sun}" stroke-width="7" stroke-linecap="round"/>${bulbs}${surface}`;
  }
  let bulbs = "";
  for (let x = x0 + 30; x < x1 - 14; x += 48) bulbs += bulb(x, top + 22, 6);
  const panel = sunburst(L.performer.x, front + 30, x0, x1, top, front);
  return `${shadow}${panel}<rect x="${x0}" y="${top}" width="${w}" height="${front - top}" fill="none" ${ink(5)}/><path d="M${x0 + 6} ${top + 44} L${x1 - 6} ${top + 44}" stroke="${P.sun}" stroke-width="7" stroke-linecap="round"/>${bulbs}${surface}`;
}

function podium(L: StageLayout) {
  const { x, y, podium: rx } = L.performer;
  const ry = rx * 0.16;
  const depth = 20;
  let bulbs = "";
  for (let i = -3; i <= 3; i += 1) {
    const bx = x + i * rx * 0.27;
    const by = y + depth * 0.55 + ry * Math.sqrt(Math.max(0, 1 - ((bx - x) / rx) ** 2));
    bulbs += bulb(bx, by, 5);
  }
  return `<ellipse cx="${x + 8}" cy="${y + depth + 6}" rx="${rx + 6}" ry="${ry + 6}" fill="${P.ink}" opacity="0.35"/><path d="M${x - rx} ${y} L${x - rx} ${y + depth} A${rx} ${ry} 0 0 0 ${x + rx} ${y + depth} L${x + rx} ${y} Z" fill="${P.tomato}" ${ink(5)}/>${bulbs}<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P.cream3}" ${ink(5)}/><ellipse cx="${x}" cy="${y}" rx="${rx - 18}" ry="${ry - 5}" fill="none" stroke="${P.sun}" stroke-width="5"/>`;
}

function digits(text: string, cx: number, cy: number, s: number, color: string = P.sun, outline: string = P.ink) {
  const gap = s * 0.7;
  const total = s * text.length + gap * (text.length - 1);
  return [...text].map((d, i) => digit(d, cx - total / 2 + i * (s + gap), cy - s, s, color, outline)).join("");
}

function cable(L: StageLayout) {
  const { x, y, scale } = L.amp;
  const k = scale;
  const jx = x + (AMP.jack[0] - AMP.w / 2) * k;
  const jy = y - (AMP.h - AMP.jack[1]) * k;
  const fy = L.stage.top + (L.stage.front - L.stage.top) * 0.62;
  const end = L.performer.x + L.performer.podium * 0.92;
  const ey = L.performer.y + L.performer.podium * 0.1;
  const mid = (jx + end) / 2;
  const d = `M${jx} ${jy} Q${jx - 26 * k} ${jy + 6 * k} ${jx - 30 * k} ${fy - 4} Q${mid + (jx - mid) * 0.4} ${fy + 14} ${mid} ${fy + 4} Q${mid - (mid - end) * 0.5} ${fy - 8} ${end} ${ey}`;
  const tx = mid;
  const ty = fy + 4;
  const tw = Math.max(18, 36 * k);
  const th = Math.max(8, 12 * k);
  const tape = [-24, 24].map((a) => `<rect x="${tx - tw / 2}" y="${ty - th / 2}" width="${tw}" height="${th}" rx="2" fill="${P.cream2}" stroke="${P.ink}" stroke-width="2.5" transform="rotate(${a} ${tx} ${ty})"/>`).join("");
  return `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${Math.max(6, 11 * k)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3b3b4a" stroke-width="${Math.max(3, 6 * k)}" stroke-linecap="round"/>${tape}`;
}

function amp() {
  const { w, h, cone } = AMP;
  const crateTop = 158;
  let crate = `<rect x="8" y="${crateTop}" width="${w - 16}" height="${h - crateTop - 4}" rx="6" fill="${P.woodDark}" ${ink(5)}/>`;
  for (const [y0, y1] of [
    [crateTop + 6, crateTop + 24],
    [crateTop + 30, crateTop + 48],
    [crateTop + 54, h - 10],
  ])
    crate += `<rect x="14" y="${y0}" width="${w - 28}" height="${y1 - y0}" rx="3" fill="${P.wood}" stroke="${P.ink}" stroke-width="3"/>`;
  crate += `<rect x="8" y="${crateTop}" width="14" height="${h - crateTop - 4}" rx="4" fill="${P.woodDeep}" ${ink(4)}/><rect x="${w - 22}" y="${crateTop}" width="14" height="${h - crateTop - 4}" rx="4" fill="${P.woodDeep}" ${ink(4)}/>`;
  crate += `<path d="M44 ${crateTop + 36} Q56 ${crateTop + 30} 68 ${crateTop + 37} M92 ${crateTop + 14} L112 ${crateTop + 16}" stroke="${P.woodDeep}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const box = `<rect x="24" y="${crateTop - 6}" width="${w - 40}" height="10" rx="4" fill="${P.ink}" opacity="0.35"/><rect x="18" y="22" width="${w - 36}" height="${crateTop - 20}" rx="12" fill="#3b3b4a" ${ink(6)}/><rect x="28" y="32" width="${w - 56}" height="${crateTop - 40}" rx="8" fill="#2c2c38" stroke="#55556a" stroke-width="3"/>`;
  const handle = `<rect x="58" y="10" width="44" height="16" rx="7" fill="#2c2c38" ${ink(4)}/>`;
  const woofer = `<circle cx="${cone.x}" cy="${cone.y}" r="${cone.size / 2 + 8}" fill="#1f1f29" ${ink(4)}/><circle cx="${cone.x}" cy="${cone.y}" r="${cone.size / 2}" fill="#4a4a5c" stroke="${P.ink}" stroke-width="3"/><circle cx="${cone.x}" cy="${cone.y}" r="11" fill="#6a6a80" stroke="${P.ink}" stroke-width="3"/>`;
  const tweeter = `<circle cx="${cone.x}" cy="48" r="9" fill="#1f1f29" stroke="${P.ink}" stroke-width="3"/><circle cx="${cone.x}" cy="48" r="4" fill="#6a6a80"/>`;
  const knobs = [42, 118].map((kx) => `<circle cx="${kx}" cy="48" r="6" fill="${P.cream}" stroke="${P.ink}" stroke-width="3"/><path d="M${kx} 48 L${kx + 3} 44" stroke="${P.ink}" stroke-width="2" stroke-linecap="round"/>`).join("");
  const sticker = `<g transform="rotate(-9 112 140)"><rect x="92" y="130" width="42" height="22" rx="4" fill="${P.sun}" stroke="${P.ink}" stroke-width="3"/>${digits("404", 113, 141, 6.2, P.ink, P.sun)}</g>`;
  const tape = `<rect x="16" y="26" width="40" height="11" rx="2" fill="${P.cream2}" stroke="${P.ink}" stroke-width="2.5" transform="rotate(-34 36 32)"/>`;
  const jack = `<circle cx="${AMP.jack[0]}" cy="${AMP.jack[1]}" r="6" fill="${P.sunDeep}" stroke="${P.ink}" stroke-width="3"/>`;
  return svg(w, h, `${crate}${box}${handle}${woofer}${tweeter}${knobs}${sticker}${tape}${jack}`);
}

function ampCone() {
  const r = AMP.cone.size / 2;
  return svg(AMP.cone.size, AMP.cone.size, `<circle cx="${r}" cy="${r}" r="${r - 1.5}" fill="#4a4a5c" stroke="${P.ink}" stroke-width="3"/><circle cx="${r}" cy="${r}" r="${r * 0.62}" fill="none" stroke="#5c5c72" stroke-width="3"/><circle cx="${r}" cy="${r}" r="11" fill="#6a6a80" stroke="${P.ink}" stroke-width="3"/><circle cx="${r - 3}" cy="${r - 3}" r="3.5" fill="#8a8aa2"/>`);
}

function studio(L: StageLayout, curtainW: number) {
  const { W, H } = L;
  const floorTop = L.stage.top;
  const floorBottom = L.stage.front;
  const panelTop = L.valance + 40;
  const wallPanels = Array.from({ length: Math.ceil(W / 160) }, (_, i) => `<rect x="${i * 160 + 18}" y="${panelTop}" width="124" height="${floorTop - panelTop - 20}" rx="10" fill="${P.plum800}" opacity="0.7"/>`).join("");
  const signArt = L.sign ? sign(L.sign.cx, L.sign.cy, L.sign.w, L.sign.h) : "";
  const rig = L.truss ? truss(W, L.truss.y, L.truss.xs) : L.spots.map((s, i) => cornerLamp(s.x, s.y, i > 0)).join("");
  return svg(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="${P.plum900}"/>${wallPanels}${signArt}${riser(L)}${floor(W, floorTop, floorBottom)}<rect x="0" y="${floorBottom}" width="${W}" height="${H - floorBottom}" fill="${P.plum950}"/>${cable(L)}${podium(L)}${curtain(0, 0, curtainW, floorTop, false)}${curtain(W - curtainW, 0, curtainW, floorTop, true)}${rig}${valance(W, L.valance)}`,
  );
}

const SIDE_VALANCE_W = 2640;

function juryDesk(o: Orientation, phone = false) {
  const L = layoutFor(o);
  const { xs, deskTop, deskBottom } = L.jury;
  const grow = phone ? PHONE_DESK_GROW : 0;
  const x0 = L.jury.x0 - grow;
  const x1 = L.jury.x1 + grow;
  const w = x1 - x0;
  const h = deskBottom - deskTop + DESK_LIP;
  const top = DESK_LIP;
  const surface = 20;
  const frontTop = top + surface - 6;
  let props = "";
  const reach = Math.min(70, (xs[1] - xs[0]) * 0.34);
  xs.forEach((cx) => {
    const x = cx - x0;
    const side = 1;
    const bx = x + side * reach;
    props += `<path d="M${bx - 22} ${top + 6} Q${bx - 22} ${top - 22} ${bx} ${top - 22} Q${bx + 22} ${top - 22} ${bx + 22} ${top + 6} Z" fill="${P.tomato}" ${ink(4)}/><path d="M${bx - 12} ${top - 12} Q${bx - 4} ${top - 18} ${bx + 4} ${top - 16}" stroke="#ff9b8f" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="${bx - 30}" y="${top + 2}" width="60" height="10" rx="4" fill="${P.ink}"/>`;
    const mx = x - side * reach;
    props += `<path d="M${mx} ${top + 6} L${mx} ${top - 6} L${mx + side * 22} ${top - 26}" fill="none" ${ink(5)}/><rect x="${mx + side * 22 - 9}" y="${top - 44}" width="18" height="26" rx="9" transform="rotate(${side * 40} ${mx + side * 22} ${top - 31})" fill="#3b3b4a" ${ink(4)}/><ellipse cx="${mx}" cy="${top + 6}" rx="14" ry="5" fill="${P.ink}"/>`;
  });
  let bulbs = "";
  for (let x = 26; x < w - 14; x += 40) bulbs += bulb(x, h - 16, 6);
  const plates = phone ? "" : xs.map((cx) => `<rect x="${cx - x0 - 80}" y="${frontTop + 26}" width="160" height="46" rx="12" fill="${P.cream}" ${ink(4)}/>`).join("");
  return svg(
    w,
    h,
    `<rect x="10" y="${frontTop + 10}" width="${w - 6}" height="${h - frontTop - 10}" rx="14" fill="${P.ink}" opacity="0.35"/><rect x="3" y="${frontTop}" width="${w - 6}" height="${h - frontTop - 3}" rx="14" fill="${P.plum600}" ${ink(5)}/><path d="M18 ${frontTop + 14} L${w - 18} ${frontTop + 14}" stroke="${P.sun}" stroke-width="6" stroke-linecap="round"/>${(phone ? [] : xs)
      .slice(1)
      .map((cx, i) => {
        const mid = (cx + xs[i]) / 2 - x0;
        return `<path d="M${mid} ${frontTop + 26} L${mid} ${h - 30}" stroke="${P.plum700}" stroke-width="6" stroke-linecap="round"/>`;
      })
      .join("")}${plates}${bulbs}<rect x="0" y="${top}" width="${w}" height="${surface}" rx="8" fill="${P.cream3}" ${ink(5)}/>${props}`,
  );
}

function plate() {
  return svg(
    124,
    170,
    `<rect x="54" y="88" width="16" height="80" rx="6" fill="${P.wood}" ${ink(4)}/><rect x="6" y="6" width="112" height="96" rx="16" fill="${P.white}" ${ink(6)}/><rect x="14" y="14" width="96" height="80" rx="10" fill="none" stroke="${P.sun}" stroke-width="4"/>`,
  );
}

function crowd(variant: number) {
  const fill = P.plum800;
  const rim = P.plum500;
  const heads = [
    `<circle cx="60" cy="52" r="30" fill="${fill}"/><path d="M8 130 Q10 82 60 80 Q110 82 112 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="56" r="27" fill="${fill}"/><circle cx="60" cy="24" r="14" fill="${fill}"/><path d="M12 130 Q14 86 60 84 Q106 86 108 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="54" r="28" fill="${fill}"/><path d="M28 44 Q60 14 92 44 L104 48 L28 48 Z" fill="${fill}"/><path d="M10 130 Q12 84 60 82 Q108 84 110 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="58" r="28" fill="${fill}"/><path d="M10 130 Q12 88 60 86 Q108 88 110 130 Z" fill="${fill}"/><path d="M22 96 L6 20 M98 96 L114 20" stroke="${fill}" stroke-width="18" stroke-linecap="round"/>`,
    `<circle cx="60" cy="54" r="29" fill="${fill}"/><path d="M34 46 Q22 52 20 70" stroke="${fill}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M86 46 Q98 52 100 70" stroke="${fill}" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="19" cy="74" r="11" fill="${fill}"/><circle cx="101" cy="74" r="11" fill="${fill}"/><path d="M14 130 Q16 88 60 86 Q104 88 106 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="50" r="31" fill="${fill}"/>${[
      [36, 30, 15],
      [60, 20, 16],
      [84, 30, 15],
      [30, 52, 14],
      [90, 52, 14],
    ]
      .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`)
      .join("")}<path d="M10 130 Q12 86 60 84 Q108 86 110 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="54" r="28" fill="${fill}"/><path d="M80 34 Q110 30 112 62 Q114 84 100 92 Q104 70 86 56 Z" fill="${fill}"/><path d="M12 130 Q14 86 60 84 Q106 86 108 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="58" r="27" fill="${fill}"/><path d="M33 52 L30 26 L44 38 L50 14 L60 34 L70 12 L76 36 L90 22 L88 52 Z" fill="${fill}"/><path d="M12 130 Q14 88 60 86 Q106 88 108 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="72" r="25" fill="${fill}"/><path d="M38 66 Q40 44 60 44 Q80 44 82 66 Q72 54 60 54 Q48 54 38 66 Z" fill="${fill}"/><path d="M20 130 Q22 102 60 100 Q98 102 100 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="58" r="28" fill="${fill}"/><path d="M30 54 Q28 24 60 22 Q92 24 90 54 Z" fill="${fill}"/><circle cx="60" cy="16" r="11" fill="${fill}"/><path d="M12 130 Q14 88 60 86 Q106 88 108 130 Z" fill="${fill}"/>`,
    `<circle cx="60" cy="56" r="28" fill="${fill}"/><path d="M30 56 Q30 18 60 18 Q90 18 90 56" fill="none" stroke="${fill}" stroke-width="9"/><rect x="20" y="46" width="18" height="28" rx="8" fill="${fill}"/><rect x="82" y="46" width="18" height="28" rx="8" fill="${fill}"/><path d="M12 130 Q14 88 60 86 Q106 88 108 130 Z" fill="${fill}"/>`,
  ];
  const rims = ["M34 34 Q60 18 86 34", "M34 34 Q60 18 86 34", "M34 34 Q60 18 86 34", "M34 34 Q60 18 86 34", "M34 34 Q60 18 86 34", "M34 34 Q60 18 86 34", "M38 36 Q60 22 80 32", "M38 40 Q50 32 58 36", "M42 56 Q60 46 78 56", "M36 38 Q60 22 84 38", "M38 26 Q60 14 82 26"];
  return svg(120, 130, `${heads[variant]}<path d="${rims[variant]}" stroke="${rim}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
}

function crowdSign(mark: "404" | "heart") {
  const { w, h } = CROWD_SIGN;
  const arm = `stroke="${P.plum800}" stroke-width="18" stroke-linecap="round" fill="none"`;
  const top = 6;
  const bottom = 78;
  const board = `<rect x="8" y="${top}" width="${w - 16}" height="${bottom - top}" rx="10" fill="${P.plum700}" stroke="${P.plum500}" stroke-width="5"/>`;
  const symbol =
    mark === "404"
      ? digits("404", w / 2, (top + bottom) / 2, 17, P.plum300, P.plum800)
      : `<path d="M60 66 C30 46 30 22 46 22 C54 22 58 28 60 32 C62 28 66 22 74 22 C90 22 90 46 60 66 Z" fill="${P.plum300}" stroke="${P.plum800}" stroke-width="4" stroke-linejoin="round"/>`;
  return svg(w, h, `<path d="M28 ${h - 34} L42 ${bottom - 2} M92 ${h - 34} L78 ${bottom - 2}" ${arm}/>${board}${symbol}`);
}

function crowdArms(pose: "up" | "wave") {
  const stroke = `stroke="${P.plum800}" stroke-width="18" stroke-linecap="round"`;
  if (pose === "up") return svg(120, 130, `<path d="M22 96 L6 20 M98 96 L114 20" ${stroke}/>`);
  return svg(40, 90, `<path d="M20 78 L20 16" ${stroke}/><circle cx="20" cy="13" r="11" fill="${P.plum800}"/>`);
}

export function studioSheet(): Sheet {
  return {
    "studio-landscape": { svg: studio(layoutFor("landscape"), 120), res: 1 },
    "studio-portrait": { svg: studio(layoutFor("portrait"), 70), res: 1 },
    "studio-phone": { svg: studio(phoneStage(), 70), res: 1 },
    "valance-wide": { svg: svg(SIDE_VALANCE_W, 96, valance(SIDE_VALANCE_W, 52)), res: 1 },
    "curtain-side": { svg: svg(240, 800, curtain(0, 0, 240, 800, false)), res: 1 },
    "jury-desk-landscape": { svg: juryDesk("landscape") },
    "jury-desk-portrait": { svg: juryDesk("portrait") },
    "jury-desk-phone": { svg: juryDesk("portrait", true) },
    plate: { svg: plate() },
    "crowd-0": { svg: crowd(0) },
    "crowd-1": { svg: crowd(1) },
    "crowd-2": { svg: crowd(2) },
    "crowd-3": { svg: crowd(3) },
    "crowd-4": { svg: crowd(4) },
    "crowd-5": { svg: crowd(5) },
    "crowd-6": { svg: crowd(6) },
    "crowd-7": { svg: crowd(7) },
    "crowd-8": { svg: crowd(8) },
    "crowd-9": { svg: crowd(9) },
    "crowd-10": { svg: crowd(10) },
    "crowd-sign-404": { svg: crowdSign("404") },
    "crowd-sign-heart": { svg: crowdSign("heart") },
    "stage-amp": { svg: amp() },
    "amp-cone": { svg: ampCone() },
    "crowd-arms-up": { svg: crowdArms("up") },
    "crowd-arm-wave": { svg: crowdArms("wave") },
  };
}
