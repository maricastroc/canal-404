import { HOUSES } from "../../src/games/downhill-derby/scenes/christmasHouses";
import { framed, ink, P, r1, type Sheet } from "./kit";
import { door, plaster, slab, type Plaster } from "./morro";
import { BERRY, bow, gableRoof, GOLD, litWindow, PINE, PINE_DEEP, SNOW, star, tree, WARM, wreath } from "./natal";

const spec = (name: string) => HOUSES.find((h) => h.name === name)!;

const SILHOUETTE = "#6b4a6e";
const TV = "#8fd6ff";

export function windowScene(kind: "cat" | "tv" | "family" | "kid" | "lamp" | "dance" | "stars", x: number, y: number, w: number, h: number) {
  const cx = x + w / 2;
  const base = y + h;
  if (kind === "cat") {
    return (
      `<path d="M${cx - 22} ${base} Q${cx - 26} ${base - 30} ${cx - 10} ${base - 38} L${cx + 12} ${base - 38} Q${cx + 26} ${base - 28} ${cx + 22} ${base} Z" fill="${SILHOUETTE}"/>` +
      `<circle cx="${cx}" cy="${base - 48}" r="15" fill="${SILHOUETTE}"/><path d="M${cx - 13} ${base - 56} L${cx - 10} ${base - 72} L${cx - 2} ${base - 60} Z M${cx + 13} ${base - 56} L${cx + 10} ${base - 72} L${cx + 2} ${base - 60} Z" fill="${SILHOUETTE}"/>` +
      `<path d="M${cx + 20} ${base - 6} Q${cx + 40} ${base - 10} ${cx + 36} ${base - 30}" stroke="${SILHOUETTE}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      `<path d="M${cx - 14} ${base - 60} Q${cx} ${base - 92} ${cx + 22} ${base - 70} L${cx + 12} ${base - 58} Z" fill="${BERRY}" ${ink(2)}/><circle cx="${cx + 24}" cy="${base - 70}" r="5" fill="${SNOW}" ${ink(1.5)}/><rect x="${cx - 16}" y="${base - 62}" width="30" height="7" rx="3" fill="${SNOW}" ${ink(1.5)}/>`
    );
  }
  if (kind === "tv") {
    return (
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${TV}" opacity="0.55"/>` +
      `<rect x="${cx - 26}" y="${base - 58}" width="52" height="38" rx="5" fill="${SILHOUETTE}"/><rect x="${cx - 20}" y="${base - 53}" width="40" height="27" rx="3" fill="${TV}"/>` +
      `<circle cx="${x + w * 0.2}" cy="${base - 30}" r="12" fill="${SILHOUETTE}"/><path d="M${x + w * 0.08} ${base} Q${x + w * 0.2} ${base - 26} ${x + w * 0.32} ${base} Z" fill="${SILHOUETTE}"/>` +
      `<circle cx="${x + w * 0.82}" cy="${base - 26}" r="10" fill="${SILHOUETTE}"/><path d="M${x + w * 0.72} ${base} Q${x + w * 0.82} ${base - 22} ${x + w * 0.92} ${base} Z" fill="${SILHOUETTE}"/>`
    );
  }
  if (kind === "family") {
    const heads = [[0.22, 12, 34], [0.42, 9, 26], [0.62, 13, 36], [0.8, 8, 24]] as const;
    let o = `<rect x="${x + 6}" y="${base - 22}" width="${w - 12}" height="8" fill="${SILHOUETTE}"/>`;
    for (const [u, r, hh] of heads) o += `<circle cx="${r1(x + w * u)}" cy="${r1(base - 22 - hh)}" r="${r}" fill="${SILHOUETTE}"/><path d="M${r1(x + w * u - r * 1.3)} ${base - 22} Q${r1(x + w * u)} ${r1(base - 22 - hh + r)} ${r1(x + w * u + r * 1.3)} ${base - 22} Z" fill="${SILHOUETTE}"/>`;
    o += `<rect x="${cx - 4}" y="${base - 34}" width="8" height="12" fill="${GOLD}"/><path d="M${cx} ${base - 34} Q${cx - 3} ${base - 40} ${cx} ${base - 44} Q${cx + 3} ${base - 40} ${cx} ${base - 34} Z" fill="#ff9a3d"/>`;
    return o;
  }
  if (kind === "kid") {
    return (
      `<path d="M${cx - 24} ${base} Q${cx - 26} ${base - 30} ${cx} ${base - 34} Q${cx + 26} ${base - 30} ${cx + 24} ${base} Z" fill="#3f7fe0" ${ink(2.5)}/>` +
      `<circle cx="${cx}" cy="${base - 52}" r="20" fill="#e7a874" ${ink(2.5)}/><path d="M${cx - 20} ${base - 56} Q${cx - 18} ${base - 76} ${cx} ${base - 74} Q${cx + 20} ${base - 76} ${cx + 20} ${base - 56} Q${cx + 8} ${base - 66} ${cx - 20} ${base - 56} Z" fill="${P.woodDark}" ${ink(2)}/>` +
      `<circle cx="${cx - 7}" cy="${base - 52}" r="3" fill="${P.ink}"/><circle cx="${cx + 7}" cy="${base - 52}" r="3" fill="${P.ink}"/><ellipse cx="${cx}" cy="${base - 41}" rx="5" ry="4" fill="#7a2a33"/>` +
      `<circle cx="${cx - 28}" cy="${base - 46}" r="8" fill="#e7a874" ${ink(2)}/><circle cx="${cx + 28}" cy="${base - 46}" r="8" fill="#e7a874" ${ink(2)}/>`
    );
  }
  if (kind === "lamp") {
    return (
      `<path d="M${cx + w * 0.2 - 14} ${y + h * 0.2} L${cx + w * 0.2 + 14} ${y + h * 0.2} L${cx + w * 0.2 + 20} ${y + h * 0.42} L${cx + w * 0.2 - 20} ${y + h * 0.42} Z" fill="${GOLD}" ${ink(2)}/><path d="M${cx + w * 0.2} ${y + h * 0.42} L${cx + w * 0.2} ${base - 8}" stroke="${P.ink}" stroke-width="3"/>` +
      `<circle cx="${cx + w * 0.2}" cy="${y + h * 0.36}" r="${w * 0.3}" fill="#fff3c8" opacity="0.4"/>` +
      `<path d="M${x + w * 0.18} ${base} L${x + w * 0.22} ${base - 26} L${x + w * 0.36} ${base - 26} L${x + w * 0.4} ${base} Z" fill="#c4823f" ${ink(2)}/><path d="M${x + w * 0.29} ${base - 26} Q${x + w * 0.12} ${base - 54} ${x + w * 0.2} ${base - 64} M${x + w * 0.29} ${base - 26} Q${x + w * 0.44} ${base - 58} ${x + w * 0.38} ${base - 66} M${x + w * 0.29} ${base - 26} L${x + w * 0.29} ${base - 70}" stroke="${PINE}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    );
  }
  if (kind === "dance") {
    return (
      `<circle cx="${cx - 16}" cy="${y + h * 0.36}" r="11" fill="${SILHOUETTE}"/><path d="M${cx - 30} ${base} L${cx - 22} ${y + h * 0.5} L${cx - 6} ${y + h * 0.5} L${cx - 2} ${base} Z" fill="${SILHOUETTE}"/>` +
      `<circle cx="${cx + 16}" cy="${y + h * 0.4}" r="10" fill="${SILHOUETTE}"/><path d="M${cx + 2} ${base} L${cx + 8} ${y + h * 0.54} L${cx + 24} ${y + h * 0.54} L${cx + 34} ${base} Z" fill="${SILHOUETTE}"/>` +
      `<path d="M${cx - 8} ${y + h * 0.52} Q${cx} ${y + h * 0.32} ${cx + 8} ${y + h * 0.54}" stroke="${SILHOUETTE}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    );
  }
  let o = "";
  [[0.25, 0.3], [0.7, 0.25], [0.48, 0.62], [0.2, 0.75], [0.78, 0.7]].forEach(([u, t], i) => {
    o += star(x + w * u, y + h * t, 9 + (i % 2) * 4, i % 2 ? "#fff6d8" : GOLD);
  });
  return o;
}

function picketFence(x0: number, x1: number, y: number, h: number, gap?: [number, number]) {
  let o = "";
  for (let x = x0; x < x1; x += 20) {
    if (gap && x > gap[0] - 10 && x < gap[1]) continue;
    o += `<path d="M${x} ${y} L${x} ${y - h} L${x + 7} ${y - h - 10} L${x + 14} ${y - h} L${x + 14} ${y} Z" fill="${P.white}" ${ink(3)}/>`;
  }
  const rail = (yy: number) => (gap ? `M${x0} ${yy} L${gap[0] - 10} ${yy} M${gap[1]} ${yy} L${x1} ${yy}` : `M${x0} ${yy} L${x1} ${yy}`);
  o = `<path d="${rail(y - h * 0.3)} ${rail(y - h * 0.75)}" stroke="${P.ink}" stroke-width="9"/><path d="${rail(y - h * 0.3)} ${rail(y - h * 0.75)}" stroke="${P.white}" stroke-width="5"/>` + o;
  return o;
}

function bushes(x0: number, x1: number, y: number) {
  let o = "";
  for (let x = x0; x < x1; x += 34) o += `<circle cx="${x}" cy="${y - 14 - (x % 3) * 3}" r="${20 + (x % 2) * 4}" fill="${PINE_DEEP}" ${ink(3)}/>`;
  for (let x = x0 + 10; x < x1; x += 46) o += `<circle cx="${x}" cy="${y - 24}" r="4" fill="${BERRY}"/>`;
  return o;
}

function santaLegs(x: number, y: number) {
  const leg = (dx: number, kick: number) =>
    `<path d="M${x + dx} ${y} L${x + dx + kick} ${y - 34}" stroke="${P.ink}" stroke-width="20" stroke-linecap="round"/><path d="M${x + dx} ${y} L${x + dx + kick} ${y - 34}" stroke="${BERRY}" stroke-width="13" stroke-linecap="round"/>` +
    `<rect x="${x + dx + kick - 13}" y="${y - 40}" width="26" height="13" rx="4" fill="${SNOW}" ${ink(3)}/><path d="M${x + dx + kick - 10} ${y - 41} L${x + dx + kick - 11} ${y - 60} L${x + dx + kick + 15} ${y - 60} Q${x + dx + kick + 22} ${y - 53} ${x + dx + kick + 9} ${y - 46} Z" fill="${P.ink}"/>`;
  return leg(-10, -12) + leg(12, 9) + `<path d="M${x - 52} ${y - 50} Q${x - 46} ${y - 60} ${x - 36} ${y - 54} M${x + 40} ${y - 56} Q${x + 48} ${y - 64} ${x + 56} ${y - 56}" stroke="${P.sunPale}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}

function casaChamine() {
  const s = spec("casa-chamine");
  const c: Plaster = { wall: "#cfe9d4", shade: "#b3d6bb", trim: "#eef8f0" };
  let o = `<rect x="276" y="76" width="50" height="80" fill="#c9764f" ${ink(5)}/><path d="M276 96 L326 96 M276 116 L326 116 M300 76 L300 96 M290 96 L290 116" stroke="#a85f3d" stroke-width="2.5"/><rect x="268" y="66" width="66" height="16" fill="#a85f3d" ${ink(4.5)}/>`;
  o += santaLegs(301, 66);
  o += gableRoof(s.w, 160, 40);
  o += plaster(0, 154, s.w, s.h - 154, c);
  o += `<rect x="0" y="154" width="${s.w}" height="18" fill="${P.ink}" opacity="0.14"/>`;
  o += litWindow(36, 214, 128, 96, c.trim, windowScene("cat", 36, 214, 128, 96), PINE);
  o += door(238, 214, 82, s.h - 214 - 4, "#d9534a");
  o += bow(279, 250, 18, GOLD);
  o += `<circle cx="${s.w / 2}" cy="112" r="18" fill="${WARM}" ${ink(4)}/>`;
  o += bushes(20, 210, s.h - 2) + bushes(340, 392, s.h - 2);
  o += picketFence(0, s.w, s.h, 54, [230, 330]);
  return framed(s.w, s.h, o);
}

function balcony(y: number, w: number, kind: "lush" | "bare" | "plants") {
  let o = `<rect x="-10" y="${y}" width="${w + 20}" height="14" fill="${P.cream}" ${ink(4.5)}/>`;
  const bars: string[] = [];
  for (let x = 0; x <= w; x += 20) bars.push(`M${x} ${y + 14} L${x} ${y + 50}`);
  o += `<path d="${bars.join(" ")}" stroke="${P.ink}" stroke-width="5"/><path d="${bars.join(" ")}" stroke="${P.steel}" stroke-width="2.5"/><rect x="-10" y="${y + 48}" width="${w + 20}" height="8" fill="${P.cream}" ${ink(4)}/>`;
  if (kind === "bare") o += wreath(w / 2, y + 30, 11);
  if (kind === "plants") {
    for (const x of [30, 90, w - 60]) o += `<rect x="${x - 12}" y="${y - 22}" width="24" height="22" fill="#c4823f" ${ink(2.5)}/><circle cx="${x}" cy="${y - 30}" r="16" fill="${PINE}" ${ink(2.5)}/>`;
    o += tree(w - 120, y, 64);
    o += `<path d="M0 ${y + 24} Q${w / 4} ${y + 40} ${w / 2} ${y + 24} Q${(3 * w) / 4} ${y + 40} ${w} ${y + 24}" stroke="${P.ink}" stroke-width="11" fill="none"/><path d="M0 ${y + 24} Q${w / 4} ${y + 40} ${w / 2} ${y + 24} Q${(3 * w) / 4} ${y + 40} ${w} ${y + 24}" stroke="${PINE}" stroke-width="7" fill="none"/>`;
  }
  if (kind === "lush") o += `<path d="M${w / 2} ${y - 150} L${w / 2} ${y - 120}" stroke="${P.ink}" stroke-width="2"/>` + star(w / 2, y - 104, 18);
  return o;
}

function predio() {
  const s = spec("predio");
  const c: Plaster = { wall: "#f1d9b0", shade: "#e0c290", trim: "#fff3dc" };
  let o = `<rect x="${s.w - 110}" y="44" width="70" height="40" rx="8" fill="${P.sky}" ${ink(4)}/><ellipse cx="${s.w - 75}" cy="44" rx="38" ry="9" fill="${P.skyDeep}" ${ink(4)}/>`;
  o += `<path d="M${s.w - 110} 36 Q${s.w - 76} -4 ${s.w - 38} 36 Z" fill="${BERRY}" ${ink(3.5)}/><rect x="${s.w - 116}" y="30" width="84" height="12" rx="6" fill="${SNOW}" ${ink(3)}/><circle cx="${s.w - 30}" cy="16" r="8" fill="${SNOW}" ${ink(2.5)}/>`;
  o += slab(-8, 80, s.w + 16, 18);
  o += plaster(0, 98, s.w, s.h - 98, c);
  const floors: [number, "family" | "tv" | "kid", "lush" | "bare" | "plants"][] = [
    [130, "family", "lush"],
    [320, "tv", "bare"],
    [510, "kid", "plants"],
  ];
  for (const [fy, scene, kind] of floors) {
    o += `<rect x="40" y="${fy}" width="110" height="120" fill="${P.steel}" ${ink(4)}/><rect x="48" y="${fy + 8}" width="94" height="112" fill="#e9e0f6" ${ink(2.5)}/>`;
    o += litWindow(190, fy + 14, 100, 86, c.trim, windowScene(scene, 190, fy + 14, 100, 86), kind === "bare" ? null : PINE);
    o += balcony(fy + 120, s.w, kind);
  }
  o += `<rect x="0" y="${s.h - 150}" width="${s.w}" height="150" fill="${c.shade}" opacity="0.4"/>`;
  o += door(120, s.h - 130, 90, 126, P.skyDeep);
  o += `<rect x="226" y="${s.h - 110}" width="56" height="44" fill="${P.steel}" ${ink(3)}/><path d="M232 ${s.h - 96} L276 ${s.h - 96} M232 ${s.h - 82} L276 ${s.h - 82}" stroke="${P.ink}" stroke-width="2"/>`;
  o += wreath(165, s.h - 104, 14);
  return framed(s.w, s.h, o);
}

function ribbonWrap(x0: number, y0: number, x1: number, y1: number, rx: number, ry: number) {
  return `<rect x="${rx - 16}" y="${y0}" width="32" height="${y1 - y0}" fill="${BERRY}" ${ink(3)}/><rect x="${x0}" y="${ry - 16}" width="${x1 - x0}" height="32" fill="${BERRY}" ${ink(3)}/><path d="M${rx - 10} ${y0} L${rx - 10} ${y1} M${x0} ${ry - 10} L${x1} ${ry - 10}" stroke="${GOLD}" stroke-width="4"/>`;
}

function rosette(x: number, y: number) {
  return (
    `<path d="M${x - 12} ${y + 10} L${x - 22} ${y + 60} L${x - 8} ${y + 50} L${x} ${y + 64} L${x + 4} ${y + 14} Z" fill="${P.skyDeep}" ${ink(3)}/><path d="M${x + 12} ${y + 10} L${x + 22} ${y + 60} L${x + 8} ${y + 50} L${x} ${y + 64} L${x - 4} ${y + 14} Z" fill="${P.sky}" ${ink(3)}/>` +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<circle cx="${r1(x + Math.cos(a) * 22)}" cy="${r1(y + Math.sin(a) * 22)}" r="9" fill="${GOLD}" ${ink(2.5)}/>`;
    }).join("") +
    `<circle cx="${x}" cy="${y}" r="20" fill="${GOLD}" ${ink(3)}/><circle cx="${x}" cy="${y}" r="14" fill="${P.white}" ${ink(2.5)}/><path d="M${x - 4} ${y - 6} L${x + 2} ${y - 10} L${x + 2} ${y + 10} M${x - 5} ${y + 10} L${x + 8} ${y + 10}" stroke="${P.ink}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

function inflatableSnowman(x: number, base: number, s: number) {
  return (
    `<ellipse cx="${x}" cy="${base - 34 * s}" rx="${40 * s}" ry="${36 * s}" fill="${SNOW}" ${ink(4)}/><circle cx="${x}" cy="${base - 92 * s}" r="${28 * s}" fill="${SNOW}" ${ink(4)}/>` +
    `<circle cx="${x - 9 * s}" cy="${base - 96 * s}" r="${3.5 * s}" fill="${P.ink}"/><circle cx="${x + 9 * s}" cy="${base - 96 * s}" r="${3.5 * s}" fill="${P.ink}"/><path d="M${x} ${base - 88 * s} L${x + 22 * s} ${base - 84 * s} L${x} ${base - 80 * s} Z" fill="${P.tangerine}" ${ink(2)}/>` +
    `<path d="M${x - 30 * s} ${base - 70 * s} Q${x} ${base - 58 * s} ${x + 30 * s} ${base - 70 * s} L${x + 30 * s} ${base - 60 * s} Q${x} ${base - 48 * s} ${x - 30 * s} ${base - 60 * s} Z" fill="${PINE}" ${ink(2.5)}/>` +
    `<rect x="${x - 20 * s}" y="${base - 136 * s}" width="${40 * s}" height="${24 * s}" fill="${P.ink}"/><rect x="${x - 28 * s}" y="${base - 116 * s}" width="${56 * s}" height="${6 * s}" fill="${P.ink}"/>`
  );
}

function casaExagerada() {
  const s = spec("casa-exagerada");
  const c: Plaster = { wall: "#fbe3a0", shade: "#efcd78", trim: "#fff6dc" };
  let o = gableRoof(s.w, 150, 30);
  o += inflatableSnowman(90, 126, 0.75);
  o += inflatableSnowman(392, 128, 0.55);
  o += plaster(0, 144, s.w, s.h - 144, c);
  o += litWindow(40, 196, 120, 96, c.trim, windowScene("family", 40, 196, 120, 96), BERRY);
  o += litWindow(320, 196, 120, 96, c.trim, windowScene("dance", 320, 196, 120, 96), BERRY);
  o += ribbonWrap(0, 144, s.w, s.h, s.w / 2, 330);
  o += door(200, 300, 80, s.h - 304, PINE);
  o += wreath(240, 340, 20);
  o += bow(s.w / 2, 30, 34);
  o += rosette(110, 350);
  o += tree(420, s.h - 4, 110);
  o += `<rect x="-6" y="${s.h - 14}" width="${s.w + 12}" height="14" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function casaDiscreta() {
  const s = spec("casa-discreta");
  const c: Plaster = { wall: "#e6dccb", shade: "#d1c3ab", trim: "#f6f0e4" };
  let o = slab(-6, 24, s.w + 12, 18);
  o += plaster(0, 42, s.w, s.h - 42, c);
  o += `<rect x="40" y="110" width="100" height="76" fill="${c.trim}" ${ink(4)}/><rect x="46" y="116" width="88" height="64" fill="#cfd8e6" ${ink(3)}/>`;
  const slats: string[] = [];
  for (let y = 122; y < 178; y += 8) slats.push(`M46 ${y} L134 ${y}`);
  o += `<path d="${slats.join(" ")}" stroke="#a9b4c8" stroke-width="3"/>`;
  o += door(190, 110, 76, s.h - 114, P.woodDeep);
  o += `<rect x="150" y="${s.h - 34}" width="24" height="30" fill="#c4823f" ${ink(2.5)}/><path d="M162 ${s.h - 34} L148 ${s.h - 34} L162 ${s.h - 70} L176 ${s.h - 34} Z" fill="${PINE}" ${ink(2.5)}/>` + star(162, s.h - 72, 6);
  o += `<rect x="-6" y="${s.h - 12}" width="${s.w + 12}" height="12" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function paperStar(x: number, y: number, len: number, fill: string) {
  return `<path d="M${x} ${y} L${x} ${y + len}" stroke="${P.ink}" stroke-width="2"/>` + star(x, y + len + 16, 15, fill);
}

function casaVaranda() {
  const s = spec("casa-varanda");
  const c: Plaster = { wall: "#f6c9b8", shade: "#e6ab96", trim: "#fde6dc" };
  let o = gableRoof(s.w, 120, 20);
  o += plaster(0, 114, s.w, s.h - 114, c);
  o += litWindow(260, 220, 130, 90, c.trim, windowScene("lamp", 260, 220, 130, 90), "#f0a830");
  o += door(90, 210, 86, s.h - 214, "#2f86c9");
  o += wreath(133, 252, 18);
  o += `<rect x="-24" y="160" width="${s.w + 48}" height="24" fill="#b06c3f" ${ink(5)}/>`;
  for (const x of [-10, s.w / 2 - 8, s.w - 6]) o += `<rect x="${x}" y="184" width="16" height="${s.h - 196}" fill="${P.cream}" ${ink(4)}/>`;
  for (const [x, len, fill] of [[40, 30, GOLD], [200, 48, "#ff8fd0"], [330, 36, "#5fb4ff"], [420, 52, GOLD]] as const) o += paperStar(x, 184, len, fill);
  o += `<path d="M210 ${s.h - 4} L216 ${s.h - 60} L262 ${s.h - 60} L268 ${s.h - 4} M206 ${s.h - 60} Q206 ${s.h - 110} 240 ${s.h - 112} Q274 ${s.h - 110} 272 ${s.h - 60}" stroke="${P.ink}" stroke-width="8" fill="none"/><path d="M210 ${s.h - 4} L216 ${s.h - 60} L262 ${s.h - 60} L268 ${s.h - 4} M206 ${s.h - 60} Q206 ${s.h - 110} 240 ${s.h - 112} Q274 ${s.h - 110} 272 ${s.h - 60}" stroke="${P.wood}" stroke-width="4" fill="none"/><path d="M200 ${s.h - 4} Q240 ${s.h + 6} 280 ${s.h - 4}" stroke="${P.ink}" stroke-width="5" fill="none"/>`;
  for (const x of [20, 410]) o += `<rect x="${x}" y="${s.h - 40}" width="34" height="36" fill="#c4823f" ${ink(3)}/><circle cx="${x + 17}" cy="${s.h - 52}" r="22" fill="${PINE}" ${ink(3)}/><circle cx="${x + 10}" cy="${s.h - 58}" r="4" fill="${BERRY}"/><circle cx="${x + 26}" cy="${s.h - 48}" r="4" fill="${GOLD}"/>`;
  o += `<rect x="-6" y="${s.h - 12}" width="${s.w + 12}" height="12" fill="${c.shade}" ${ink(4)}/>`;
  return framed(s.w, s.h, o);
}

function outdoorTree(h: number, style: "pine" | "wire") {
  const W = Math.round(h * 0.75);
  let o = "";
  if (style === "pine") {
    o += `<rect x="${W / 2 - 40}" y="${h - 30}" width="80" height="30" rx="6" fill="${BERRY}" ${ink(4)}/>` + tree(W / 2, h - 30, h - 34);
    for (const [dx, w, hh, body] of [[-60, 40, 30, "#3f7fe0"], [44, 36, 26, GOLD], [-20, 30, 22, "#f28ac2"]] as const) o += `<rect x="${W / 2 + dx}" y="${h - hh}" width="${w}" height="${hh}" fill="${body}" ${ink(3)}/><rect x="${W / 2 + dx + w / 2 - 4}" y="${h - hh}" width="8" height="${hh}" fill="${P.white}"/>`;
  } else {
    const lines: string[] = [];
    for (let k = 0; k <= 6; k += 1) lines.push(`M${W / 2} 30 L${r1(W * 0.08 + (W * 0.84 * k) / 6)} ${h - 6}`);
    o += `<path d="${lines.join(" ")}" stroke="${P.ink}" stroke-width="5" fill="none"/><path d="${lines.join(" ")}" stroke="#e8f2ff" stroke-width="2.5" fill="none"/>`;
    o += `<ellipse cx="${W / 2}" cy="${h - 6}" rx="${W * 0.42}" ry="10" fill="none" stroke="${P.ink}" stroke-width="5"/><ellipse cx="${W / 2}" cy="${h - 6}" rx="${W * 0.42}" ry="10" fill="none" stroke="#e8f2ff" stroke-width="2.5"/>`;
    o += star(W / 2, 22, 18);
  }
  return framed(W, h, o);
}

function candyFence() {
  const W = 280;
  const H = 110;
  let o = `<path d="M0 46 Q70 72 140 46 Q210 72 280 46" stroke="${P.ink}" stroke-width="12" fill="none"/><path d="M0 46 Q70 72 140 46 Q210 72 280 46" stroke="${PINE}" stroke-width="7" fill="none"/>`;
  for (const x of [8, 140, 272]) {
    o += `<path d="M${x} ${H} L${x} 24 Q${x} 4 ${x + 18} 6 Q${x + 32} 10 ${x + 30} 26" stroke="${P.ink}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M${x} ${H} L${x} 24 Q${x} 4 ${x + 18} 6 Q${x + 32} 10 ${x + 30} 26" stroke="${P.white}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${x} ${H} L${x} 24 Q${x} 4 ${x + 18} 6 Q${x + 32} 10 ${x + 30} 26" stroke="${BERRY}" stroke-width="10" fill="none" stroke-dasharray="8 9"/>`;
  }
  for (const [x, w, h, body, rib] of [[40, 50, 40, "#3f7fe0", GOLD], [96, 40, 56, BERRY, P.white], [180, 56, 34, GOLD, BERRY], [214, 34, 28, PINE, BERRY]] as const) o += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="${body}" ${ink(3)}/><rect x="${x + w / 2 - 4}" y="${H - h}" width="8" height="${h}" fill="${rib}"/>` + bow(x + w / 2, H - h - 4, 8, rib);
  return framed(W, H, o);
}

function cadeira() {
  const W = 120;
  const H = 130;
  return framed(W, H, `<path d="M20 ${H} L26 70 M100 ${H} L94 70 M30 70 L26 10 Q60 0 94 10 L90 70" stroke="${P.ink}" stroke-width="12" fill="none" stroke-linejoin="round"/><path d="M20 ${H} L26 70 M100 ${H} L94 70 M30 70 L26 10 Q60 0 94 10 L90 70" stroke="${P.white}" stroke-width="7" fill="none" stroke-linejoin="round"/><rect x="16" y="62" width="88" height="14" rx="5" fill="${P.white}" ${ink(4)}/>`);
}

export function natalCasasSheet(): Sheet {
  return {
    "casa-chamine": casaChamine(),
    predio: predio(),
    "casa-exagerada": casaExagerada(),
    "casa-discreta": casaDiscreta(),
    "casa-varanda": casaVaranda(),
    "arvore-pinheiro": outdoorTree(300, "pine"),
    "arvore-arame": outdoorTree(260, "wire"),
    "cerca-bengala": candyFence(),
    cadeira: cadeira(),
  };
}
