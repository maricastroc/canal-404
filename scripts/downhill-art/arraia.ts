import { framed, ink, P, r1, seeded, type Sheet } from "./kit";
import { DARK, GLASS, METAL } from "./morro";

export const STRAW = "#e2b54e";
export const STRAW_DEEP = "#b98a2c";
const STRAW_LIGHT = "#f3d27a";
export const GLOW = "#ffd98a";
export const BULB = "#fff1b8";
export const PLANK = "#f2dfb4";

export const STALL = { w: 320, h: 330, eave: 74, counter: 100, sign: { y: 38, w: 196 } } as const;

export type Chita = { base: string; petal: string; core: string; leaf: string };

export const CHITAS: Record<string, Chita> = {
  red: { base: "#d8433a", petal: P.white, core: P.sun, leaf: P.leaf },
  blue: { base: "#2f6fb8", petal: P.sunPale, core: P.tomato, leaf: P.mint },
  yellow: { base: "#e8a12a", petal: P.white, core: P.tomato, leaf: P.leafDeep },
  green: { base: "#2f8a55", petal: P.bubblegum, core: P.sun, leaf: P.lime },
  pink: { base: "#d9568f", petal: P.white, core: P.sun, leaf: P.leaf },
  purple: { base: "#6b4fb0", petal: P.sunPale, core: P.tomato, leaf: P.mint },
};

export function flower(x: number, y: number, r: number, c: Chita) {
  let o = `<ellipse cx="${r1(x + r * 1.1)}" cy="${r1(y + r * 0.7)}" rx="${r1(r * 0.8)}" ry="${r1(r * 0.38)}" fill="${c.leaf}" transform="rotate(30 ${r1(x + r * 1.1)} ${r1(y + r * 0.7)})"/>`;
  for (let k = 0; k < 5; k += 1) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    o += `<circle cx="${r1(x + Math.cos(a) * r * 0.55)}" cy="${r1(y + Math.sin(a) * r * 0.55)}" r="${r1(r * 0.48)}" fill="${c.petal}"/>`;
  }
  return o + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.34)}" fill="${c.core}"/>`;
}

function valance(x0: number, x1: number, y: number, h: number, c: Chita, seed: number) {
  const n = Math.max(4, Math.round((x1 - x0) / 36));
  const sw = (x1 - x0) / n;
  let edge = `M${x0} ${y} L${x1} ${y} L${x1} ${y + h - 10}`;
  for (let k = n - 1; k >= 0; k -= 1) edge += ` Q${r1(x0 + (k + 0.5) * sw)} ${y + h + 8} ${r1(x0 + k * sw)} ${y + h - 10}`;
  edge += " Z";
  const rnd = seeded(seed);
  let flowers = "";
  for (let k = 0; k < n; k += 1) flowers += flower(x0 + (k + 0.5) * sw + (rnd() - 0.5) * 8, y + h * 0.42 + (rnd() - 0.5) * 6, 7 + rnd() * 2, c);
  return `<path d="${edge}" fill="${c.base}" ${ink(4)}/>${flowers}<path d="${edge}" fill="none" ${ink(4)}/>`;
}

function bulbs(x0: number, x1: number, y: number, sag: number) {
  const n = Math.max(3, Math.round((x1 - x0) / 46));
  let wire = `M${x0} ${y}`;
  const pts: [number, number][] = [];
  for (let k = 0; k <= n; k += 1) {
    const t = k / n;
    const px = x0 + (x1 - x0) * t;
    const py = y + Math.sin(t * Math.PI) * sag;
    pts.push([px, py]);
  }
  wire += pts.map(([px, py]) => ` L${r1(px)} ${r1(py)}`).join("");
  let o = `<path d="${wire}" fill="none" stroke="${P.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const [px, py] of pts.slice(1, -1)) o += `<circle cx="${r1(px)}" cy="${r1(py + 9)}" r="14" fill="${GLOW}" opacity="0.35"/><ellipse cx="${r1(px)}" cy="${r1(py + 9)}" rx="5.5" ry="7" fill="${BULB}" ${ink(2.5)}/>`;
  return o;
}

function thatch(W: number, top: number, eave: number, seed: number) {
  const rnd = seeded(seed);
  const roof = `M-16 ${eave} L${W + 16} ${eave} L${W - 26} ${top} L26 ${top} Z`;
  let o = `<path d="${roof}" fill="${STRAW}" ${ink(5)}/>`;
  let lines = "";
  for (let x = 10; x < W; x += 13) {
    const tx = 26 + ((x - 10) / (W - 20)) * (W - 52);
    lines += `M${r1(tx + (rnd() - 0.5) * 4)} ${top + 6} L${r1(x + (rnd() - 0.5) * 6)} ${eave - 4} `;
  }
  o += `<path d="${lines}" stroke="${STRAW_DEEP}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.8"/>`;
  o += `<path d="M30 ${top + 14} L${W - 30} ${top + 14}" stroke="${STRAW_LIGHT}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`;
  const n = Math.ceil((W + 32) / 12);
  const step = (W + 32) / n;
  let fringe = `M-16 ${eave}`;
  for (let k = 0; k < n; k += 1) fringe += ` L${r1(-16 + (k + 0.5) * step)} ${r1(eave + 10 + rnd() * 6)} L${r1(-16 + (k + 1) * step)} ${eave}`;
  o += `<path d="${fringe} Z" fill="${STRAW_DEEP}" ${ink(3)}/>`;
  o += `<path d="${roof}" fill="none" ${ink(5)}/>`;
  return o;
}

function plank(cx: number, cy: number, w: number, h: number) {
  return (
    `<path d="M${cx - w * 0.3} ${cy - h / 2} L${cx - w * 0.22} ${cy - h / 2 - 18} M${cx + w * 0.3} ${cy - h / 2} L${cx + w * 0.22} ${cy - h / 2 - 18}" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/>` +
    `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="6" fill="${PLANK}" ${ink(4)}/>` +
    `<path d="M${cx - w / 2 + 8} ${cy + h / 2 - 7} L${cx + w / 2 - 8} ${cy + h / 2 - 7}" stroke="${P.cream3}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="${cx - w / 2 + 9}" cy="${cy - h / 2 + 9}" r="2.5" fill="${P.woodDeep}"/><circle cx="${cx + w / 2 - 9}" cy="${cy - h / 2 + 9}" r="2.5" fill="${P.woodDeep}"/>`
  );
}

function counter(W: number, H: number, top: number) {
  let o = `<rect x="4" y="${top}" width="${W - 8}" height="${H - top}" fill="${P.wood}" ${ink(4.5)}/>`;
  for (let x = 4 + 38; x < W - 8; x += 38) o += `<path d="M${x} ${top + 12} L${x} ${H - 4}" stroke="${P.woodDeep}" stroke-width="3"/>`;
  o += `<rect x="-6" y="${top - 12}" width="${W + 12}" height="16" rx="4" fill="#c98b56" ${ink(4)}/>`;
  o += `<path d="M10 ${top + 26} L${W - 10} ${top + 26}" stroke="${P.woodDeep}" stroke-width="2.5" opacity="0.6"/>`;
  return o;
}

type Goods = { back: string; front: string };

function stall(chita: Chita, goods: Goods, seed: number) {
  const { w: W, h: H, eave } = STALL;
  const top = 6;
  const counterTop = H - STALL.counter;
  const o: string[] = [];
  o.push(`<ellipse cx="${W / 2}" cy="${counterTop - 40}" rx="${W * 0.55}" ry="110" fill="${GLOW}" opacity="0.22"/>`);
  o.push(`<rect x="22" y="${eave + 10}" width="${W - 44}" height="${counterTop - eave - 10}" fill="${DARK}" ${ink(4)}/>`);
  o.push(`<rect x="22" y="${eave + 10}" width="${W - 44}" height="${counterTop - eave - 10}" fill="${GLOW}" opacity="0.14"/>`);
  o.push(goods.back);
  for (const px of [6, W - 26]) o.push(`<rect x="${px}" y="${eave - 6}" width="20" height="${H - eave + 6}" fill="${P.wood}" ${ink(4)}/><path d="M${px + 6} ${eave + 8} L${px + 6} ${H - 6}" stroke="${P.woodDeep}" stroke-width="2.5"/>`);
  o.push(bulbs(14, W - 14, eave + 38, 8));
  o.push(thatch(W, top, eave, seed));
  o.push(valance(-10, W + 10, eave + 6, 28, chita, seed + 7));
  o.push(plank(W / 2, STALL.sign.y, STALL.sign.w, 40));
  o.push(counter(W, H, counterTop));
  o.push(goods.front);
  return framed(W, H, o.join(""));
}

function shelf(y: number, W: number) {
  return `<rect x="30" y="${y}" width="${W - 60}" height="9" rx="3" fill="${P.woodDeep}" ${ink(3)}/>`;
}

function bear(x: number, y: number, fur: string) {
  return (
    `<circle cx="${x - 10}" cy="${y - 30}" r="6" fill="${fur}" ${ink(2.5)}/><circle cx="${x + 10}" cy="${y - 30}" r="6" fill="${fur}" ${ink(2.5)}/>` +
    `<ellipse cx="${x}" cy="${y - 9}" rx="12" ry="11" fill="${fur}" ${ink(2.5)}/><circle cx="${x}" cy="${y - 24}" r="11" fill="${fur}" ${ink(2.5)}/>` +
    `<ellipse cx="${x}" cy="${y - 21}" rx="5" ry="3.5" fill="${P.cream}"/><circle cx="${x - 4}" cy="${y - 27}" r="1.6" fill="${P.ink}"/><circle cx="${x + 4}" cy="${y - 27}" r="1.6" fill="${P.ink}"/>`
  );
}

function pescaria(): Goods {
  const { w: W, h: H } = STALL;
  const sy = 162;
  const back = shelf(sy, W) + [bear(70, sy, P.blush), bear(118, sy, P.sky), bear(204, sy, P.sunPale), bear(252, sy, P.mint)].join("") + `<path d="M150 ${sy - 2} L150 ${sy - 26} L170 ${sy - 26} L170 ${sy - 2} Z" fill="${P.bubblegum}" ${ink(2.5)}/><path d="M150 ${sy - 18} L170 ${sy - 18}" stroke="${P.white}" stroke-width="3"/>`;
  const pondTop = H - 140;
  let fish = "";
  const colors = [P.tomato, P.sun, P.mint, P.bubblegum, P.sky, P.tangerine];
  for (let k = 0; k < 6; k += 1) {
    const fx = 40 + k * 44;
    const fy = pondTop + 26 + (k % 2) * 10;
    const dir = k % 2 ? -1 : 1;
    fish += `<path d="M${fx - 14 * dir} ${fy} Q${fx} ${fy - 11} ${fx + 12 * dir} ${fy} Q${fx} ${fy + 11} ${fx - 14 * dir} ${fy} Z M${fx - 14 * dir} ${fy} L${fx - 22 * dir} ${fy - 7} L${fx - 22 * dir} ${fy + 7} Z" fill="${colors[k]}" ${ink(2.5)}/><circle cx="${fx + 5 * dir}" cy="${fy - 2}" r="1.8" fill="${P.ink}"/><circle cx="${fx + 6 * dir}" cy="${fy - 11}" r="3.5" fill="none" stroke="${METAL}" stroke-width="2.5"/>`;
  }
  const front =
    `<path d="M-2 ${pondTop} L${W + 2} ${pondTop} L${W - 6} ${H} L6 ${H} Z" fill="${P.wood}" ${ink(4.5)}/>` +
    `<rect x="12" y="${pondTop + 8}" width="${W - 24}" height="46" rx="8" fill="${P.sky}" ${ink(3.5)}/>` +
    `<path d="M22 ${pondTop + 18} Q60 ${pondTop + 12} 98 ${pondTop + 18} M170 ${pondTop + 16} Q210 ${pondTop + 10} 250 ${pondTop + 16}" stroke="${P.white}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>` +
    fish +
    `<path d="M${W - 40} ${H - 4} L${W - 92} ${pondTop - 74}" stroke="${P.woodDark}" stroke-width="5" stroke-linecap="round"/><path d="M${W - 92} ${pondTop - 74} Q${W - 112} ${pondTop - 40} ${W - 110} ${pondTop + 20}" stroke="${P.ink}" stroke-width="1.8" fill="none"/>` +
    `<path d="M30 ${pondTop + 68} L${W - 30} ${pondTop + 68}" stroke="${P.woodDeep}" stroke-width="3"/>`;
  return { back, front };
}

function popcornBag(x: number, y: number, s = 1) {
  const w = 30 * s;
  const h = 40 * s;
  let stripes = "";
  for (let k = 0; k < 3; k += 1) stripes += `<path d="M${r1(x - w / 2 + 5 * s + k * 10 * s)} ${r1(y - h + 4)} L${r1(x - w / 2 + 7 * s + k * 10 * s)} ${r1(y - 2)}" stroke="${P.tomato}" stroke-width="${r1(4 * s)}"/>`;
  let puffs = "";
  for (let k = 0; k < 4; k += 1) puffs += `<circle cx="${r1(x - w / 2 + 5 * s + k * 7 * s)}" cy="${r1(y - h - 2 * s + (k % 2) * 3 * s)}" r="${r1(6 * s)}" fill="${P.white}" ${ink(2)}/>`;
  return puffs + `<path d="M${r1(x - w / 2)} ${r1(y - h)} L${r1(x + w / 2)} ${r1(y - h)} L${r1(x + w / 2 - 3 * s)} ${r1(y)} L${r1(x - w / 2 + 3 * s)} ${r1(y)} Z" fill="${P.white}"/>` + stripes + `<path d="M${r1(x - w / 2)} ${r1(y - h)} L${r1(x + w / 2)} ${r1(y - h)} L${r1(x + w / 2 - 3 * s)} ${r1(y)} L${r1(x - w / 2 + 3 * s)} ${r1(y)} Z" fill="none" ${ink(2.5)}/>`;
}

function pipoca(): Goods {
  const { h: H } = STALL;
  const ct = H - STALL.counter;
  let kernels = "";
  const rnd = seeded(41);
  for (let k = 0; k < 24; k += 1) kernels += `<circle cx="${r1(118 + rnd() * 84)}" cy="${r1(ct - 20 - rnd() * 36)}" r="${r1(5 + rnd() * 2.5)}" fill="${k % 5 ? P.white : P.sunPale}" ${ink(1.8)}/>`;
  const back = `<rect x="104" y="${ct - 82}" width="112" height="82" rx="6" fill="${GLASS}" opacity="0.55"/>` + kernels + `<rect x="104" y="${ct - 82}" width="112" height="82" rx="6" fill="none" stroke="${P.tomato}" stroke-width="9"/><rect x="104" y="${ct - 82}" width="112" height="82" rx="6" fill="none" ${ink(3.5)}/><path d="M98 ${ct - 88} L222 ${ct - 88} L212 ${ct - 102} L108 ${ct - 102} Z" fill="${P.tomato}" ${ink(3.5)}/><path d="M118 ${ct - 70} L130 ${ct - 46}" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`;
  const front = [popcornBag(46, ct - 10), popcornBag(80, ct - 10, 0.9), popcornBag(244, ct - 10, 0.9), popcornBag(278, ct - 10)].join("");
  return { back, front };
}

function cob(x: number, y: number, a: number) {
  return `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 8} ${y} Q${x - 22} ${y - 26} ${x - 6} ${y - 40} L${x} ${y - 8} Z" fill="${P.lime}" ${ink(2.5)}/><ellipse cx="${x}" cy="${y - 22}" rx="8" ry="20" fill="${P.sun}" ${ink(2.5)}/><path d="M${x - 5} ${y - 34} L${x + 5} ${y - 34} M${x - 7} ${y - 26} L${x + 7} ${y - 26} M${x - 7} ${y - 18} L${x + 7} ${y - 18} M${x - 6} ${y - 10} L${x + 6} ${y - 10}" stroke="${P.sunDeep}" stroke-width="2"/><path d="M${x + 8} ${y} Q${x + 20} ${y - 24} ${x + 6} ${y - 36} L${x} ${y - 6} Z" fill="${P.lime}" ${ink(2.5)}/></g>`;
}

function pamonha(x: number, y: number) {
  return `<path d="M${x - 22} ${y} Q${x - 26} ${y - 14} ${x - 10} ${y - 18} L${x + 14} ${y - 18} Q${x + 28} ${y - 10} ${x + 22} ${y} Z" fill="${P.lime}" ${ink(2.5)}/><path d="M${x - 2} ${y - 18} L${x - 2} ${y}" stroke="${P.limeDeep}" stroke-width="3"/><path d="M${x - 16} ${y - 9} L${x + 16} ${y - 9}" stroke="${P.limeDeep}" stroke-width="2" opacity="0.6"/>`;
}

function milho(): Goods {
  const { h: H } = STALL;
  const ct = H - STALL.counter;
  const steam = `<path d="M198 ${ct - 84} Q188 ${ct - 98} 200 ${ct - 112} M226 ${ct - 82} Q216 ${ct - 96} 228 ${ct - 108}" stroke="${P.white}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.55"/>`;
  const pot = `<path d="M170 ${ct - 70} L254 ${ct - 70} Q256 ${ct - 4} 212 ${ct - 4} Q168 ${ct - 4} 170 ${ct - 70} Z" fill="${P.steel}" ${ink(4)}/><rect x="164" y="${ct - 78}" width="96" height="12" rx="5" fill="${P.steelDeep}" ${ink(3.5)}/><path d="M164 ${ct - 52} L152 ${ct - 52} M260 ${ct - 52} L272 ${ct - 52}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M184 ${ct - 58} Q184 ${ct - 30} 194 ${ct - 18}" stroke="${P.white}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  const back = steam + pot + [cob(60, ct - 16, -12), cob(84, ct - 14, 6), cob(108, ct - 16, -4)].join("");
  const front = [pamonha(48, ct - 2), pamonha(100, ct - 2), pamonha(76, ct - 18), pamonha(272, ct - 2)].join("");
  return { back, front: front + cob(236, ct, 80) };
}

function apple(x: number, y: number, r = 11) {
  return `<path d="M${x} ${y + r} L${x} ${y + r + 26}" stroke="${P.cream2}" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y + r} L${x} ${y + r + 26}" fill="none" stroke="${P.ink}" stroke-width="1.5" opacity="0.4"/><circle cx="${x}" cy="${y}" r="${r}" fill="${P.tomato}" ${ink(2.5)}/><path d="M${x - r * 0.45} ${y - r * 0.35} Q${x - r * 0.2} ${y - r * 0.65} ${x + r * 0.1} ${y - r * 0.55}" stroke="${P.white}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${x} ${y - r} L${x + 3} ${y - r - 6}" stroke="${P.woodDark}" stroke-width="2.5" stroke-linecap="round"/>`;
}

function pacoca(x: number, y: number) {
  return `<rect x="${x - 10}" y="${y - 16}" width="20" height="16" rx="3" fill="#d6a46a" ${ink(2.5)}/><circle cx="${x - 4}" cy="${y - 10}" r="1.5" fill="#a8743e"/><circle cx="${x + 4}" cy="${y - 6}" r="1.5" fill="#a8743e"/>`;
}

function maca(): Goods {
  const { w: W, h: H } = STALL;
  const ct = H - STALL.counter;
  let rack = "";
  for (let k = 0; k < 6; k += 1) rack += apple(98 + k * 25, ct - 98 + (k % 2) * 4, 10);
  for (let k = 0; k < 7; k += 1) rack += apple(86 + k * 25, ct - 76 + (k % 2) * 4);
  rack += `<path d="M70 ${ct - 4} L82 ${ct - 40} L238 ${ct - 40} L250 ${ct - 4} Z" fill="${P.woodDeep}" ${ink(3.5)}/>`;
  const jar = (x: number, fill: string) => `<rect x="${x - 13}" y="${ct - 112}" width="26" height="30" rx="5" fill="${GLASS}" ${ink(2.5)}/><rect x="${x - 10}" y="${ct - 100}" width="20" height="16" rx="3" fill="${fill}"/><rect x="${x - 15}" y="${ct - 118}" width="30" height="8" rx="3" fill="${P.tomato}" ${ink(2.5)}/>`;
  const back = shelf(ct - 82, W) + jar(48, "#d6a46a") + jar(272, P.bubblegum);
  const front = rack + [pacoca(30, ct), pacoca(52, ct), pacoca(278, ct), pacoca(300, ct), pacoca(289, ct - 16)].join("");
  return { back, front };
}

function heart(x: number, y: number, s: number, fill: string) {
  return `<path d="M${x} ${r1(y + 10 * s)} C${r1(x - 16 * s)} ${r1(y - 2 * s)} ${r1(x - 10 * s)} ${r1(y - 14 * s)} ${x} ${r1(y - 6 * s)} C${r1(x + 10 * s)} ${r1(y - 14 * s)} ${r1(x + 16 * s)} ${r1(y - 2 * s)} ${x} ${r1(y + 10 * s)} Z" fill="${fill}" ${ink(2.5)}/>`;
}

function envelope(x: number, y: number, a: number, fill: string) {
  return `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 16}" y="${y - 11}" width="32" height="22" rx="2" fill="${fill}" ${ink(2.5)}/><path d="M${x - 16} ${y - 11} L${x} ${y + 2} L${x + 16} ${y - 11}" fill="none" stroke="${P.ink}" stroke-width="2"/></g>`;
}

function correio(): Goods {
  const { h: H } = STALL;
  const ct = H - STALL.counter;
  let line = `<path d="M34 128 Q160 150 286 128" fill="none" stroke="${P.ink}" stroke-width="2"/>`;
  [60, 106, 214, 260].forEach((x, k) => {
    const y = 128 + Math.sin(((x - 34) / 252) * Math.PI) * 22;
    line += k % 2 ? heart(x, y + 12, 0.9, P.bubblegum) : envelope(x, y + 12, k * 7 - 10, P.paper);
  });
  const box = `<rect x="122" y="${ct - 70}" width="76" height="66" rx="10" fill="${P.tomato}" ${ink(4)}/><path d="M122 ${ct - 52} Q160 ${ct - 92} 198 ${ct - 52}" fill="${P.tomato}" ${ink(4)}/><rect x="141" y="${ct - 48}" width="38" height="8" rx="3" fill="${P.ink}"/>` + heart(160, ct - 22, 1, P.white);
  const front = box + envelope(60, ct - 12, -8, P.sunPale) + envelope(88, ct - 14, 12, P.paper) + envelope(250, ct - 12, 6, P.bubblegum) + heart(282, ct - 14, 0.9, P.tomato);
  return { back: line, front };
}

function bottle(x: number, y: number, glass: string) {
  return `<path d="M${x - 8} ${y} L${x - 8} ${y - 22} Q${x - 8} ${y - 29} ${x - 4} ${y - 32} L${x - 4} ${y - 42} L${x + 4} ${y - 42} L${x + 4} ${y - 32} Q${x + 8} ${y - 29} ${x + 8} ${y - 22} L${x + 8} ${y} Z" fill="${glass}" ${ink(2.5)}/><path d="M${x - 3} ${y - 24} L${x - 3} ${y - 6}" stroke="${P.white}" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>`;
}

function argola(): Goods {
  const { w: W, h: H } = STALL;
  const ct = H - STALL.counter;
  let back = shelf(ct - 56, W);
  const glass = ["#4f9a5a", "#8a5a2a", "#4f9a5a", "#5b8fc9", "#8a5a2a", "#4f9a5a", "#5b8fc9"];
  for (let k = 0; k < 7; k += 1) back += bottle(62 + k * 33, ct - 56, glass[k]);
  for (let k = 0; k < 6; k += 1) back += bottle(78 + k * 33, ct - 4, glass[(k + 3) % 7]);
  back += `<ellipse cx="128" cy="${ct - 92}" rx="12" ry="4.5" fill="none" stroke="${P.sun}" stroke-width="4"/><ellipse cx="128" cy="${ct - 92}" rx="12" ry="4.5" fill="none" stroke="${P.ink}" stroke-width="1.5"/>`;
  let rings = "";
  ["#ef4f43", "#ffc83d", "#63d6c1", "#f06ba8"].forEach((c, k) => (rings += `<circle cx="${40 + k * 12}" cy="${ct - 14}" r="13" fill="none" stroke="${c}" stroke-width="5"/><circle cx="${40 + k * 12}" cy="${ct - 14}" r="13" fill="none" stroke="${P.ink}" stroke-width="1.5"/>`));
  return { back, front: rings + bear(286, ct, P.plum300) };
}

function barril() {
  const W = 80;
  const H = 92;
  const body = `M8 6 Q-4 46 8 ${H} L${W - 8} ${H} Q${W + 4} 46 ${W - 8} 6 Z`;
  let o = `<path d="${body}" fill="#9a5a30" ${ink(5)}/>`;
  for (const x of [22, 40, 58]) o += `<path d="M${x} 8 Q${x + (x - 40) * 0.25} 46 ${x} ${H - 2}" stroke="#6e3f22" stroke-width="3" fill="none"/>`;
  o += `<path d="M16 26 Q14 46 16 70" stroke="#c98b56" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.7"/>`;
  for (const y of [18, H - 16]) o += `<path d="M${y < 46 ? 4 : 4} ${y} Q40 ${y + 6} ${W - 4} ${y}" stroke="${P.steelDeep}" stroke-width="8" fill="none"/><path d="M4 ${y - 4} Q40 ${y + 2} ${W - 4} ${y - 4} M4 ${y + 4} Q40 ${y + 10} ${W - 4} ${y + 4}" stroke="${P.ink}" stroke-width="2.5" fill="none"/>`;
  o += `<ellipse cx="40" cy="6" rx="32" ry="7" fill="#b8763f" ${ink(4)}/>`;
  o += `<path d="${body}" fill="none" ${ink(5)}/>`;
  return framed(W, H, o);
}

export const BALE = { w: 104, h: 86 } as const;

function feno() {
  return framed(BALE.w, BALE.h, baleBody());
}

export function baleBody() {
  const W = BALE.w;
  const H = BALE.h;
  const rnd = seeded(77);
  let o = `<rect x="0" y="4" width="${W}" height="${H - 4}" rx="12" fill="${STRAW}" ${ink(5)}/>`;
  let lines = "";
  for (let k = 0; k < 14; k += 1) {
    const y = 14 + rnd() * (H - 26);
    const x = 8 + rnd() * (W - 40);
    lines += `M${r1(x)} ${r1(y)} L${r1(x + 16 + rnd() * 14)} ${r1(y + (rnd() - 0.5) * 6)} `;
  }
  o += `<path d="${lines}" stroke="${STRAW_DEEP}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  o += `<path d="M10 14 L${W - 10} 14" stroke="${STRAW_LIGHT}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
  for (const x of [28, W - 28]) o += `<path d="M${x} 4 L${x} ${H}" stroke="#8a5a2a" stroke-width="5"/>`;
  let tufts = "";
  for (const [x, a] of [[18, -14], [52, 10], [80, -6]] as const) tufts += `<path d="M${x} 6 L${x + a * 0.4} -3 M${x + 5} 6 L${x + 5 + a * 0.2} -4" stroke="${STRAW_DEEP}" stroke-width="3" stroke-linecap="round"/>`;
  tufts += `<path d="M2 50 L-5 47 M${W - 2} 34 L${W + 5} 31" stroke="${STRAW_DEEP}" stroke-width="3" stroke-linecap="round"/>`;
  return o + tufts + `<rect x="0" y="4" width="${W}" height="${H - 4}" rx="12" fill="none" ${ink(5)}/>`;
}


export const GATE = { w: 760, h: 480, sign: { x: 380, y: 64, w: 460 }, plaque: { x: 92, y: 300, w: 92 } } as const;

const BRICK = "#b0523f";
const BRICK_DEEP = "#8a3c2e";
const SCHOOL = "#f2d26b";
const SCHOOL_DEEP = "#d9b24a";
const IRON = "#2f8a55";

function pillar(x: number, w: number, top: number, H: number) {
  let o = `<rect x="${x}" y="${top}" width="${w}" height="${H - top}" fill="${BRICK}" ${ink(5)}/>`;
  for (let y = top + 22; y < H - 6; y += 22) {
    o += `<path d="M${x + 4} ${y} L${x + w - 4} ${y}" stroke="${BRICK_DEEP}" stroke-width="2.5"/>`;
    const off = ((y - top) / 22) % 2 === 0 ? w / 2 : w / 4;
    for (let bx = x + off; bx < x + w - 4; bx += w / 2) o += `<path d="M${r1(bx)} ${y - 20} L${r1(bx)} ${y - 2}" stroke="${BRICK_DEEP}" stroke-width="2.5"/>`;
  }
  o += `<rect x="${x - 10}" y="${top - 16}" width="${w + 20}" height="20" rx="4" fill="${P.paper}" ${ink(4.5)}/>`;
  o += `<rect x="${x + w / 2 - 6}" y="${top - 40}" width="12" height="26" fill="${P.ink}"/>`;
  o += `<circle cx="${x + w / 2}" cy="${top - 52}" r="40" fill="${GLOW}" opacity="0.3"/><circle cx="${x + w / 2}" cy="${top - 52}" r="18" fill="${BULB}" ${ink(4)}/><path d="M${x + w / 2 - 8} ${top - 58} Q${x + w / 2 - 4} ${top - 64} ${x + w / 2 + 2} ${top - 62}" stroke="${P.white}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  o += `<rect x="${x - 4}" y="${H - 34}" width="${w + 8}" height="34" fill="${P.steelDeep}" ${ink(4)}/>`;
  return o;
}

function gateLeaf(x0: number, x1: number, top: number, H: number) {
  let o = `<rect x="${Math.min(x0, x1)}" y="${top}" width="${Math.abs(x1 - x0)}" height="${H - top - 10}" fill="none" stroke="${P.ink}" stroke-width="12"/><rect x="${Math.min(x0, x1)}" y="${top}" width="${Math.abs(x1 - x0)}" height="${H - top - 10}" fill="none" stroke="${IRON}" stroke-width="6"/>`;
  const n = 4;
  for (let k = 1; k < n; k += 1) {
    const x = x0 + ((x1 - x0) * k) / n;
    o += `<path d="M${r1(x)} ${top} L${r1(x)} ${H - 10}" stroke="${P.ink}" stroke-width="9"/><path d="M${r1(x)} ${top} L${r1(x)} ${H - 10}" stroke="${IRON}" stroke-width="4"/>`;
  }
  o += `<path d="M${x0} ${top + (H - top) * 0.45} L${x1} ${top + (H - top) * 0.45}" stroke="${P.ink}" stroke-width="9"/><path d="M${x0} ${top + (H - top) * 0.45} L${x1} ${top + (H - top) * 0.45}" stroke="${IRON}" stroke-width="4"/>`;
  return o;
}

function balloon(x: number, y: number, fill: string, tx: number, ty: number) {
  return `<path d="M${x} ${y + 26} Q${(x + tx) / 2 + 8} ${(y + ty) / 2} ${tx} ${ty}" stroke="${P.ink}" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="20" ry="24" fill="${fill}" ${ink(4)}/><path d="M${x - 4} ${y + 24} L${x + 4} ${y + 24} L${x} ${y + 30} Z" fill="${fill}" ${ink(2.5)}/><path d="M${x - 9} ${y - 10} Q${x - 6} ${y - 16} ${x} ${y - 16}" stroke="${P.white}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
}

function portao() {
  const { w: W, h: H } = GATE;
  const o: string[] = [];
  const pw = 92;
  o.push(`<rect x="${pw}" y="150" width="${W - pw * 2}" height="${H - 150}" fill="#241f45" ${ink(4)}/>`);
  o.push(`<ellipse cx="${W / 2}" cy="${H - 40}" rx="${W * 0.34}" ry="120" fill="${GLOW}" opacity="0.18"/>`);
  o.push(bulbs(pw + 20, W - pw - 20, 190, 40));
  o.push(gateLeaf(pw, pw + 120, 170, H));
  o.push(gateLeaf(W - pw, W - pw - 120, 170, H));
  o.push(pillar(0, pw, 110, H));
  o.push(pillar(W - pw, pw, 110, H));
  o.push(`<path d="M${pw - 6} 120 L${pw - 6} 82 Q${W / 2} 20 ${W - pw + 6} 82 L${W - pw + 6} 120 Q${W / 2} 64 ${pw - 6} 120 Z" fill="${SCHOOL}" ${ink(5)}/>`);
  o.push(`<path d="M${pw + 4} 96 Q${W / 2} 44 ${W - pw - 4} 96" stroke="${SCHOOL_DEEP}" stroke-width="6" fill="none"/>`);
  o.push(plank(GATE.sign.x, GATE.sign.y, GATE.sign.w, 64));
  let flags = "";
  const colors = [P.tomato, P.sun, P.mint, P.sky, P.bubblegum, P.white];
  for (let k = 0; k < 13; k += 1) {
    const t = (k + 0.5) / 13;
    const x = pw + 6 + (W - pw * 2 - 12) * t;
    const y = 124 + Math.sin(t * Math.PI) * 26;
    flags += `<path d="M${r1(x - 13)} ${r1(y)} L${r1(x + 13)} ${r1(y)} L${r1(x)} ${r1(y + 26)} Z" fill="${colors[k % colors.length]}" ${ink(2.5)}/>`;
  }
  o.push(`<path d="M${pw} 124 Q${W / 2} 176 ${W - pw} 124" stroke="${P.ink}" stroke-width="2.5" fill="none"/>` + flags);
  o.push(`<rect x="${GATE.plaque.x - GATE.plaque.w / 2 + pw / 2 - 46}" y="${GATE.plaque.y - 20}" width="${GATE.plaque.w - 8}" height="40" rx="5" fill="${P.paper}" ${ink(3.5)}/>`);
  o.push(balloon(-22, 60, P.tomato, 18, 104) + balloon(16, 40, P.sky, 26, 104) + balloon(W + 22, 60, P.sun, W - 18, 104) + balloon(W - 16, 40, P.bubblegum, W - 26, 104));
  return framed(W, H, o.join(""));
}

function poster(x: number, y: number, a: number, kind: number) {
  const w = 74;
  const h = 96;
  let art = "";
  if (kind === 0) art = `<path d="M${-14} 30 L14 30 M-10 36 L10 24 M-10 24 L10 36" stroke="${P.woodDeep}" stroke-width="5" stroke-linecap="round"/><path d="M-16 24 Q-18 -4 0 -26 Q4 -6 10 -14 Q20 6 16 24 Z" fill="${P.tangerine}" ${ink(3)}/><path d="M-6 22 Q-8 4 2 -8 Q8 6 6 22 Z" fill="${P.sun}"/>`;
  else if (kind === 1) art = `<path d="M-26 -20 Q0 -4 26 -20" stroke="${P.ink}" stroke-width="2" fill="none"/>` + [-18, -6, 6, 18].map((fx, i) => `<path d="M${fx - 6} ${-14 + Math.abs(fx) * -0.2} L${fx + 6} ${-14 + Math.abs(fx) * -0.2} L${fx} ${-2 + Math.abs(fx) * -0.2} Z" fill="${[P.tomato, P.sun, P.mint, P.sky][i]}" ${ink(2)}/>`).join("") + `<circle cx="-8" cy="18" r="9" fill="${P.skinTan}" ${ink(2.5)}/><path d="M-20 12 L4 12 L-8 2 Z" fill="${STRAW}" ${ink(2)}/><circle cx="10" cy="20" r="9" fill="${P.skinLight}" ${ink(2.5)}/><path d="M2 16 Q10 6 18 16" fill="${P.woodDark}" ${ink(2)}/>`;
  else art = `<ellipse cx="0" cy="4" rx="9" ry="22" fill="${P.sun}" ${ink(3)}/><path d="M-8 26 Q-24 -2 -10 -20 L0 18 Z M8 26 Q24 -2 10 -20 L0 18 Z" fill="${P.lime}" ${ink(3)}/><path d="M-6 -6 L6 -6 M-7 4 L7 4 M-6 14 L6 14" stroke="${P.sunDeep}" stroke-width="2.5"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${P.white}" ${ink(3.5)}/><rect x="${-w / 2 + 6}" y="${-h / 2 + 6}" width="${w - 12}" height="${h - 12}" fill="${[P.sunPale, P.skyPale, P.blush][kind]}"/>${art}<circle cx="0" cy="${-h / 2 + 4}" r="3.5" fill="${P.tomato}" ${ink(1.5)}/></g>`;
}

function muro(variant: number) {
  const W = 600;
  const H = 250;
  const o: string[] = [];
  o.push(`<rect x="0" y="40" width="${W}" height="${H - 40}" fill="${SCHOOL}" ${ink(5)}/>`);
  o.push(`<rect x="0" y="${H - 64}" width="${W}" height="64" fill="#3f6fb8" ${ink(4.5)}/>`);
  o.push(`<path d="M0 ${H - 70} L${W} ${H - 70}" stroke="${P.white}" stroke-width="8"/><path d="M0 ${H - 74} L${W} ${H - 74} M0 ${H - 66} L${W} ${H - 66}" stroke="${P.ink}" stroke-width="2.5"/>`);
  o.push(`<rect x="-6" y="26" width="${W + 12}" height="20" rx="4" fill="${P.paper}" ${ink(4.5)}/>`);
  for (let x = 40; x < W; x += 140) o.push(`<rect x="${x}" y="46" width="22" height="${H - 110}" fill="${SCHOOL_DEEP}" opacity="0.7"/>`);
  if (variant === 0) o.push(poster(150, 128, -4, 0) + poster(262, 124, 3, 1) + poster(462, 130, -2, 2));
  else o.push(poster(122, 126, 2, 2) + poster(332, 130, -3, 0) + poster(432, 124, 4, 1));
  o.push(`<path d="M0 26 Q${W / 2} 48 ${W} 26" stroke="${P.ink}" stroke-width="2" fill="none"/>`);
  const colors = [P.tomato, P.sun, P.mint, P.sky, P.bubblegum, P.white];
  for (let k = 0; k < 14; k += 1) {
    const t = (k + 0.5) / 14;
    const x = W * t;
    const y = 26 + Math.sin(t * Math.PI) * 22;
    o.push(`<path d="M${r1(x - 11)} ${r1(y)} L${r1(x + 11)} ${r1(y)} L${r1(x)} ${r1(y + 20)} Z" fill="${colors[(k + variant) % colors.length]}" ${ink(2.5)}/>`);
  }
  return framed(W, H, o.join(""));
}


export const FIRE = { w: 240, h: 150, flame: { w: 240, h: 260 } } as const;

function log(x0: number, y0: number, x1: number, y1: number) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const nx = -Math.sin(a) * 11;
  const ny = Math.cos(a) * 11;
  return `<path d="M${r1(x0 + nx)} ${r1(y0 + ny)} L${r1(x1 + nx)} ${r1(y1 + ny)} L${r1(x1 - nx)} ${r1(y1 - ny)} L${r1(x0 - nx)} ${r1(y0 - ny)} Z" fill="#8a5432" ${ink(4)}/><path d="M${r1(x0 + nx * 0.2)} ${r1(y0 + ny * 0.2)} L${r1(x1 + nx * 0.2)} ${r1(y1 + ny * 0.2)}" stroke="#6b3e22" stroke-width="2.5"/>`;
}

function logEnd(x: number, y: number) {
  return `<circle cx="${x}" cy="${y}" r="12" fill="#c98b56" ${ink(4)}/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#8a5432" stroke-width="2.5"/>`;
}

function fogueira() {
  const { w: W, h: H } = FIRE;
  const o: string[] = [];
  o.push(`<ellipse cx="${W / 2}" cy="${H - 6}" rx="${W * 0.52}" ry="14" fill="#5a3a2a" ${ink(3.5)}/>`);
  for (let k = 0; k < 6; k += 1) o.push(`<ellipse cx="${30 + k * 36}" cy="${H - 10}" rx="10" ry="6" fill="${k % 2 ? "#8a8aa0" : "#a7a7bb"}" ${ink(2.5)}/>`);
  const layers = 4;
  for (let l = 0; l < layers; l += 1) {
    const y = H - 26 - l * 26;
    const inset = l * 14;
    if (l % 2 === 0) {
      o.push(log(20 + inset, y, W - 20 - inset, y));
    } else {
      o.push(logEnd(34 + inset, y) + logEnd(W / 2, y) + logEnd(W - 34 - inset, y));
    }
  }
  return framed(W, H, o.join(""));
}

function fogo(frame: "a" | "b") {
  const { w: W, h: H } = FIRE.flame;
  const sway = frame === "a" ? 0 : 1;
  const tongue = (cx: number, base: number, w: number, h: number, lean: number, fill: string, wd = 4) =>
    `<path d="M${cx - w / 2} ${base} Q${cx - w * 0.62} ${base - h * 0.45} ${cx + lean * 0.4} ${base - h * 0.72} Q${cx + lean} ${base - h * 0.88} ${cx + lean * 1.2} ${base - h} Q${cx + w * 0.2 + lean * 0.4} ${base - h * 0.6} ${cx + w * 0.62} ${base - h * 0.42} Q${cx + w * 0.58} ${base - h * 0.16} ${cx + w / 2} ${base} Z" fill="${fill}" ${wd ? ink(wd) : ""}/>`;
  const lean = sway ? 16 : -12;
  const o: string[] = [];
  o.push(tongue(W * 0.3, H, 90, 150 + sway * 20, -18 + sway * 30, P.tomato));
  o.push(tongue(W * 0.7, H, 90, 170 - sway * 18, 14 - sway * 26, P.tomato));
  o.push(tongue(W / 2, H, 150, 240, lean, P.tomato));
  o.push(tongue(W / 2, H, 110, 180, lean * 0.7, P.tangerine, 0));
  o.push(tongue(W / 2, H, 64, 112, lean * 0.4, P.sun, 0));
  o.push(`<circle cx="${W * 0.22 + sway * 18}" cy="${H - 200 + sway * 10}" r="5" fill="${P.sun}" ${ink(2)}/><circle cx="${W * 0.8 - sway * 14}" cy="${H - 214 - sway * 12}" r="4" fill="${P.sunPale}" ${ink(2)}/>`);
  return framed(W, H, o.join(""));
}

export const STAGE = { w: 820, h: 430, deck: 340, banner: { x: 410, y: 48, w: 440 } } as const;

function speaker(x: number, y: number) {
  return `<rect x="${x}" y="${y}" width="72" height="96" rx="6" fill="#2a2540" ${ink(4.5)}/><circle cx="${x + 36}" cy="${y + 30}" r="16" fill="#4a4366" ${ink(3)}/><circle cx="${x + 36}" cy="${y + 30}" r="6" fill="${P.ink}"/><circle cx="${x + 36}" cy="${y + 70}" r="20" fill="#4a4366" ${ink(3)}/><circle cx="${x + 36}" cy="${y + 70}" r="8" fill="${P.ink}"/>`;
}

function palco() {
  const { w: W, h: H, deck } = STAGE;
  const o: string[] = [];
  const curtain = CHITAS.red;
  o.push(`<rect x="40" y="96" width="${W - 80}" height="${deck - 96}" fill="${curtain.base}" ${ink(5)}/>`);
  const rnd = seeded(91);
  for (let y = 120; y < deck - 10; y += 46) for (let x = 64 + ((y / 46) % 2) * 23; x < W - 60; x += 52) o.push(flower(x + (rnd() - 0.5) * 6, y + (rnd() - 0.5) * 6, 11, curtain));
  for (let x = 90; x < W - 60; x += 90) o.push(`<path d="M${x} 100 Q${x + 8} ${(96 + deck) / 2} ${x} ${deck - 4}" stroke="${P.tomatoDeep}" stroke-width="5" fill="none" opacity="0.6"/>`);
  o.push(`<ellipse cx="${W / 2}" cy="${deck - 20}" rx="${W * 0.4}" ry="70" fill="${GLOW}" opacity="0.2"/>`);
  for (const px of [18, W - 42]) o.push(`<rect x="${px}" y="60" width="24" height="${deck - 60}" fill="${P.wood}" ${ink(4.5)}/><path d="M${px + 8} 70 L${px + 8} ${deck - 6}" stroke="${P.woodDeep}" stroke-width="3"/>`);
  o.push(`<rect x="6" y="72" width="${W - 12}" height="30" rx="5" fill="${P.wood}" ${ink(5)}/><path d="M14 92 L${W - 14} 92" stroke="${P.woodDeep}" stroke-width="3"/>`);
  let flags = "";
  const colors = [P.tomato, P.sun, P.mint, P.sky, P.bubblegum, P.white];
  for (let k = 0; k < 18; k += 1) {
    const t = (k + 0.5) / 18;
    const x = 44 + (W - 88) * t;
    const y = 104 + Math.sin(t * Math.PI) * 20;
    flags += `<path d="M${r1(x - 14)} ${r1(y)} L${r1(x + 14)} ${r1(y)} L${r1(x)} ${r1(y + 28)} Z" fill="${colors[k % colors.length]}" ${ink(2.5)}/>`;
  }
  o.push(`<path d="M44 104 Q${W / 2} 144 ${W - 44} 104" stroke="${P.ink}" stroke-width="2.5" fill="none"/>` + flags);
  o.push(bulbs(30, W - 30, 72, 0).replace(/<path d="[^"]*" fill="none" stroke="[^"]*" stroke-width="2.5" stroke-linejoin="round"\/>/, ""));
  o.push(plank(STAGE.banner.x, STAGE.banner.y, STAGE.banner.w, 64));
  o.push(speaker(56, deck - 96) + speaker(W - 128, deck - 96));
  o.push(`<rect x="0" y="${deck}" width="${W}" height="${H - deck}" fill="${P.wood}" ${ink(5)}/>`);
  o.push(`<rect x="-6" y="${deck - 8}" width="${W + 12}" height="16" rx="4" fill="#c98b56" ${ink(4.5)}/>`);
  o.push(valance(0, W, deck + 10, 36, CHITAS.yellow, 17));
  for (let x = 60; x < W; x += 120) o.push(`<path d="M${x} ${deck + 56} L${x} ${H - 4}" stroke="${P.woodDeep}" stroke-width="3"/>`);
  for (let k = 0; k < 3; k += 1) o.push(`<rect x="${-70 + k * 22}" y="${deck + 24 + k * 22}" width="${70 - k * 22}" height="22" fill="#c98b56" ${ink(3.5)}/>`);
  return framed(W, H, o.join(""));
}

export const STALL_KINDS = ["pescaria", "pipoca", "milho", "maca", "correio", "argola"] as const;

export function arraiaSheet(): Sheet {
  return {
    "barraca-pescaria": stall(CHITAS.blue, pescaria(), 11),
    "barraca-pipoca": stall(CHITAS.red, pipoca(), 23),
    "barraca-milho": stall(CHITAS.green, milho(), 37),
    "barraca-maca": stall(CHITAS.pink, maca(), 51),
    "barraca-correio": stall(CHITAS.yellow, correio(), 67),
    "barraca-argola": stall(CHITAS.purple, argola(), 83),
    barril: barril(),
    feno: feno(),
    "portao-escola": portao(),
    "muro-escola-a": muro(0),
    "muro-escola-b": muro(1),
    fogueira: fogueira(),
    "fogo-a": fogo("a"),
    "fogo-b": fogo("b"),
    palco: palco(),
  };
}
