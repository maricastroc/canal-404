import { bricks, can, CONCRETE, CONCRETE_SHADE, DARK, door, GLASS, METAL, PLASTERS, plaster, slab, windowBox } from "./morro";
import { framed, ink, P, r1, seeded, type Sheet } from "./kit";

const TILE = "#d9653b";
const TILE_DEEP = "#b54a2a";
const TILE_LIGHT = "#ec8a5c";
const TEAL = "#3fae9c";
const AZUL = "#2f6fb8";
const TIN = "#b7c0cf";
const TIN_DEEP = "#8d97a9";
const RUBBER = "#3a3448";
const RUBBER_DEEP = "#262131";
const TARP = "#3d86d6";
const TARP_DEEP = "#2a64ab";
const FLOOR_TILE = "#c96a4c";

function tank(x: number, y: number, color: string = P.sky, deep: string = P.skyDeep) {
  return (
    `<rect x="${x}" y="${y + 6}" width="58" height="40" rx="8" fill="${color}" ${ink(4)}/>` +
    `<rect x="${x + 44}" y="${y + 10}" width="8" height="32" rx="3" fill="${deep}" opacity="0.6"/>` +
    `<ellipse cx="${x + 29}" cy="${y + 6}" rx="32" ry="8" fill="${deep}" ${ink(4)}/>` +
    `<rect x="${x + 6}" y="${y + 46}" width="46" height="8" fill="${CONCRETE}" ${ink(3)}/>`
  );
}

function rebar(x: number, y: number, h = 28) {
  const d = `M${x} ${y} L${x} ${y - h} Q${x} ${y - h - 6} ${x + 6} ${y - h - 6}`;
  return `<path d="${d}" stroke="${P.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${METAL}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

function clothesline(x0: number, x1: number, top: number, floor: number, colors: string[]) {
  let o = `<path d="M${x0} ${top} L${x0} ${floor} M${x1} ${top} L${x1} ${floor}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>`;
  o += `<path d="M${x0} ${top + 2} Q${(x0 + x1) / 2} ${top + 16} ${x1} ${top + 2}" stroke="${P.ink}" stroke-width="2.5" fill="none"/>`;
  colors.forEach((c, i) => {
    const cx = x0 + ((i + 1) * (x1 - x0)) / (colors.length + 1);
    const cy = top + 4 + Math.sin(((i + 1) / (colors.length + 1)) * Math.PI) * 12;
    o +=
      i % 3 === 1
        ? `<path d="M${r1(cx - 13)} ${r1(cy)} L${r1(cx + 13)} ${r1(cy)} L${r1(cx + 11)} ${r1(cy + 34)} L${r1(cx - 11)} ${r1(cy + 34)} Z" fill="${c}" ${ink(3)}/>`
        : i % 3 === 2
          ? `<path d="M${r1(cx - 15)} ${r1(cy)} L${r1(cx + 15)} ${r1(cy)} L${r1(cx + 15)} ${r1(cy + 20)} L${r1(cx)} ${r1(cy + 26)} L${r1(cx - 15)} ${r1(cy + 20)} Z" fill="${c}" ${ink(3)}/>`
          : `<path d="M${r1(cx - 17)} ${r1(cy)} L${r1(cx + 17)} ${r1(cy)} L${r1(cx + 22)} ${r1(cy + 11)} L${r1(cx + 13)} ${r1(cy + 13)} L${r1(cx + 13)} ${r1(cy + 30)} L${r1(cx - 13)} ${r1(cy + 30)} L${r1(cx - 13)} ${r1(cy + 13)} L${r1(cx - 22)} ${r1(cy + 11)} Z" fill="${c}" ${ink(3)}/>`;
  });
  return o;
}

function stair(x0: number, y0: number, x1: number, y1: number, steps: number) {
  const dx = (x1 - x0) / steps;
  const dy = (y1 - y0) / steps;
  const top: string[] = [`M${x0} ${y0}`];
  for (let k = 0; k < steps; k += 1) {
    const x = x0 + dx * k;
    const y = y0 + dy * k;
    top.push(`L${r1(x)} ${r1(y + dy)}`, `L${r1(x + dx)} ${r1(y + dy)}`);
  }
  const band = `${top.join(" ")} L${r1(x1 + 8)} ${r1(y1 + 34)} L${r1(x0 + 8)} ${r1(y0 + 34)} Z`;
  const rail = `M${r1(x0 + dx * 0.5)} ${r1(y0 - 54)} L${r1(x1 + dx * 0.5)} ${r1(y1 - 54)}`;
  const posts: string[] = [];
  for (let k = 0; k <= steps; k += 3) posts.push(`M${r1(x0 + dx * (k + 0.5))} ${r1(y0 + dy * (k + 1))} L${r1(x0 + dx * (k + 0.5))} ${r1(y0 + dy * k - 54 + dy * 0.5)}`);
  return `<path d="${band}" fill="${CONCRETE}" ${ink(4.5)}/><path d="${posts.join(" ")}" stroke="${P.ink}" stroke-width="3.5"/><path d="${rail}" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="${rail}" stroke="${METAL}" stroke-width="3" stroke-linecap="round"/>`;
}

function meter(x: number, y: number) {
  return `<rect x="${x}" y="${y}" width="30" height="40" rx="3" fill="${METAL}" ${ink(3)}/><circle cx="${x + 15}" cy="${y + 16}" r="7" fill="${P.white}" ${ink(2)}/><path d="M${x + 15} ${y + 40} L${x + 15} ${y + 70}" stroke="${P.ink}" stroke-width="3"/>`;
}

function grilleRail(x0: number, x1: number, top: number, bottom: number, gap = 14) {
  const bars: string[] = [];
  for (let x = x0 + gap / 2; x < x1; x += gap) bars.push(`M${r1(x)} ${top} L${r1(x)} ${bottom}`);
  return `<path d="${bars.join(" ")}" stroke="${P.ink}" stroke-width="3.5"/><rect x="${x0 - 4}" y="${top - 6}" width="${x1 - x0 + 8}" height="10" rx="3" fill="${METAL}" ${ink(3.5)}/>`;
}

function plantPot(x: number, base: number, pot: string, leaves: string) {
  return (
    `<path d="M${x - 16} ${base - 24} Q${x - 30} ${base - 52} ${x - 12} ${base - 60} M${x} ${base - 24} Q${x - 2} ${base - 62} ${x + 6} ${base - 70} M${x + 14} ${base - 24} Q${x + 30} ${base - 50} ${x + 20} ${base - 60}" stroke="${P.ink}" stroke-width="11" stroke-linecap="round" fill="none"/>` +
    `<path d="M${x - 16} ${base - 24} Q${x - 30} ${base - 52} ${x - 12} ${base - 60} M${x} ${base - 24} Q${x - 2} ${base - 62} ${x + 6} ${base - 70} M${x + 14} ${base - 24} Q${x + 30} ${base - 50} ${x + 20} ${base - 60}" stroke="${leaves}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
    `<path d="M${x - 18} ${base - 26} L${x + 18} ${base - 26} L${x + 13} ${base} L${x - 13} ${base} Z" fill="${pot}" ${ink(3.5)}/>`
  );
}

function casaLaje() {
  const W = 440;
  const H = 680;
  const c = PLASTERS.amarelo;
  const o: string[] = [];
  o.push(`<rect x="0" y="84" width="${W}" height="30" fill="#d8cfe2" ${ink(4)}/><path d="M8 99 L${W - 8} 99" stroke="#c3b8d2" stroke-width="3"/>`);
  o.push(clothesline(232, 420, 30, 100, [P.tomato, P.sky, P.sun, P.white]));
  o.push(tank(30, 48));
  o.push(rebar(14, 112, 24), rebar(426, 112, 18));
  o.push(slab(-6, 110, W + 12));
  o.push(bricks(10, 128, W - 20, 252, 41));
  o.push(door(60, 144, 88, 236, P.wood));
  o.push(windowBox(272, 188, 100, 104, "#efe6d8", false, P.bubblegum));
  o.push(grilleRail(52, 176, 330, 380, 13));
  o.push(slab(-6, 380, W + 12));
  o.push(plaster(0, 398, W, H - 398, c));
  o.push(windowBox(138, 486, 92, 100, c.trim, true, P.tomato));
  o.push(door(24, 440, 92, 240, "#5f7fae", true));
  o.push(meter(296, 586));
  o.push(stair(W - 8, H - 4, 168, 380, 12));
  o.push(can(348, H, P.tomato, P.leaf), can(388, H, P.sky, P.leafDeep));
  return framed(W, H, o.join(""));
}

function rollUp(x: number, y: number, w: number, h: number, open: number) {
  const shut = h * open;
  const slats: string[] = [];
  for (let sy = y + 10; sy < y + shut - 4; sy += 10) slats.push(`M${x + 2} ${r1(sy)} L${x + w - 2} ${r1(sy)}`);
  return `<rect x="${x}" y="${y}" width="${w}" height="${r1(shut)}" fill="${METAL}" ${ink(4)}/><path d="${slats.join(" ")}" stroke="${P.ink}" stroke-width="2" opacity="0.35"/><rect x="${x + w / 2 - 14}" y="${r1(y + shut - 10)}" width="28" height="7" rx="3" fill="${P.steelDeep}" ${ink(2.5)}/>`;
}

function scallopAwning(x: number, y: number, w: number, a: string, b: string, n: number) {
  const step = w / n;
  let o = `<rect x="${x - 6}" y="${y - 10}" width="${w + 12}" height="14" rx="3" fill="${P.steelDeep}" ${ink(4)}/>`;
  for (let k = 0; k < n; k += 1) {
    const x0 = x + k * step;
    o += `<path d="M${r1(x0)} ${y} L${r1(x0 + step)} ${y} L${r1(x0 + step)} ${y + 30} Q${r1(x0 + step / 2)} ${y + 46} ${r1(x0)} ${y + 30} Z" fill="${k % 2 ? b : a}" ${ink(3.5)}/>`;
  }
  return o;
}

function coxinha(x: number, y: number, s = 1) {
  return `<path d="M${x} ${r1(y - 16 * s)} Q${r1(x + 13 * s)} ${r1(y + 4 * s)} ${r1(x + 9 * s)} ${r1(y + 10 * s)} Q${x} ${r1(y + 14 * s)} ${r1(x - 9 * s)} ${r1(y + 10 * s)} Q${r1(x - 13 * s)} ${r1(y + 4 * s)} ${x} ${r1(y - 16 * s)} Z" fill="${P.tangerine}" ${ink(3)}/><path d="M${r1(x - 4 * s)} ${r1(y - 4 * s)} Q${x} ${r1(y - 10 * s)} ${r1(x + 2 * s)} ${r1(y - 2 * s)}" stroke="${P.sunPale}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

function casaLoja() {
  const W = 380;
  const H = 700;
  const up = PLASTERS.ceu;
  const shop = PLASTERS.pessego;
  const o: string[] = [];
  o.push(bricks(20, 14, 150, 108, 52));
  o.push(`<rect x="62" y="38" width="58" height="46" fill="${GLASS}" ${ink(3.5)}/><path d="M91 38 L91 84" stroke="${P.ink}" stroke-width="3"/>`);
  o.push(slab(12, 4, 166, 14));
  o.push(tank(300, 66, P.mint, P.mintDeep));
  o.push(`<path d="M196 122 L196 54 M184 66 L208 66 M188 80 L204 80" stroke="${P.ink}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  o.push(slab(-6, 122, W + 12));
  o.push(plaster(0, 140, W, 252, up));
  o.push(`<rect x="38" y="152" width="86" height="240" fill="${GLASS}" ${ink(4.5)}/><path d="M81 152 L81 392" stroke="${P.ink}" stroke-width="4"/><path d="M38 152 L62 152 Q50 270 58 392 L38 392 Z" fill="${P.sun}" ${ink(3)}/><path d="M46 380 L72 170 M92 380 L116 200" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
  o.push(windowBox(186, 196, 104, 104, up.trim, false, P.bubblegum));
  o.push(`<rect x="306" y="190" width="58" height="36" rx="5" fill="#eef0f4" ${ink(4)}/><path d="M312 200 L358 200 M312 208 L358 208 M312 216 L358 216" stroke="${P.ink}" stroke-width="2" opacity="0.45"/><path d="M354 226 Q358 250 348 266" stroke="${P.ink}" stroke-width="2.5" fill="none"/>`);
  o.push(grilleRail(20, 300, 334, 392, 13));
  o.push(plantPot(150, 386, P.tomato, P.leaf), plantPot(270, 386, P.sky, P.leafDeep));
  o.push(`<rect x="10" y="388" width="300" height="12" rx="2" fill="${CONCRETE}" ${ink(3.5)}/>`);
  o.push(slab(-6, 392, W + 12));
  o.push(plaster(0, 410, W, H - 410, shop));
  o.push(`<rect x="34" y="456" width="312" height="${H - 456}" fill="${DARK}" ${ink(4.5)}/>`);
  o.push(`<rect x="52" y="500" width="276" height="10" fill="${P.wood}" ${ink(3)}/><rect x="52" y="548" width="276" height="10" fill="${P.wood}" ${ink(3)}/>`);
  ["#ef4f43", "#ffc83d", "#63d6c1", "#f06ba8", "#5cb9f0", "#ff8a3d", "#93cf4c", "#ffc83d"].forEach((col, i) => o.push(`<rect x="${60 + i * 33}" y="${520 - (i % 3) * 4}" width="18" height="${28 + (i % 3) * 4 - 8}" rx="3" fill="${col}" ${ink(2.5)}/>`));
  o.push(rollUp(34, 456, 312, H - 456, 0.36));
  o.push(`<rect x="44" y="598" width="292" height="102" fill="#f3f1ec" ${ink(4)}/><rect x="52" y="606" width="276" height="42" fill="#cfe9f5" ${ink(3)}/>`);
  for (let k = 0; k < 6; k += 1) o.push(coxinha(78 + k * 45, 632, 0.9));
  o.push(`<rect x="44" y="652" width="292" height="12" fill="${TEAL}" ${ink(3)}/>`);
  o.push(scallopAwning(20, 428, 340, TEAL, P.white, 8));
  o.push(`<path d="M352 418 L376 418" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M370 418 L370 440" stroke="${P.ink}" stroke-width="3"/><circle cx="370" cy="462" r="22" fill="${P.sunPale}" ${ink(4)}/>` + coxinha(370, 464, 0.95));
  return framed(W, H, o.join(""));
}

function casaTerraco() {
  const W = 440;
  const H = 500;
  const c = PLASTERS.lilas;
  const rnd = seeded(77);
  const o: string[] = [];
  o.push(`<rect x="-6" y="96" width="${W + 12}" height="74" fill="#f7a1c6" ${ink(5)}/>`);
  const dots: string[] = [];
  for (let i = 0; i < 8; i += 1) dots.push(`<circle cx="${r1(20 + rnd() * (W - 40))}" cy="${r1(110 + rnd() * 46)}" r="${r1(3 + rnd() * 3)}" fill="${P.white}" opacity="0.5"/>`);
  o.push(dots.join(""));
  o.push(`<rect x="-6" y="88" width="${W + 12}" height="14" rx="3" fill="${CONCRETE}" ${ink(4.5)}/>`);
  o.push(`<rect x="-6" y="170" width="${W + 12}" height="28" fill="${FLOOR_TILE}" ${ink(4)}/><path d="M-6 184 L${W + 6} 184" stroke="#a9533a" stroke-width="2.5"/>`);
  o.push(`<path d="M352 184 L352 40" stroke="${P.ink}" stroke-width="6"/><path d="M286 54 Q352 6 418 54 Z" fill="${P.sun}" ${ink(4)}/><path d="M318 54 Q352 12 352 12 Q352 12 386 54 Z" fill="${P.tomato}" opacity="0.85"/><path d="M286 54 Q352 6 418 54 Z" fill="none" ${ink(4)}/>`);
  o.push(bricks(40, 110, 80, 70, 78));
  o.push(`<rect x="34" y="104" width="92" height="12" fill="${CONCRETE}" ${ink(3.5)}/><rect x="52" y="94" width="56" height="12" rx="3" fill="${P.steelDeep}" ${ink(3)}/><path d="M60 92 L100 92" stroke="${P.tomato}" stroke-width="4" stroke-dasharray="6 5"/><rect x="66" y="40" width="22" height="56" fill="${CONCRETE_SHADE}" ${ink(3.5)}/><path d="M76 34 Q66 18 80 8 Q92 -2 82 -16" stroke="${P.white}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.55"/>`);
  for (const [cx, col] of [[190, P.tomato], [238, P.white]] as const) o.push(`<path d="M${cx - 18} 184 L${cx - 16} 138 Q${cx} 130 ${cx + 16} 138 L${cx + 18} 184 Z" fill="${col}" ${ink(4)}/><path d="M${cx - 10} 146 L${cx - 10} 178 M${cx} 144 L${cx} 178 M${cx + 10} 146 L${cx + 10} 178" stroke="${P.ink}" stroke-width="2" opacity="0.3"/>`);
  o.push(slab(-6, 196, W + 12));
  o.push(plaster(0, 214, W, H - 214, c));
  o.push(windowBox(196, 290, 100, 104, c.trim, true, P.mint));
  o.push(windowBox(320, 290, 100, 104, c.trim, true));
  o.push(door(58, 260, 90, 240, P.wood));
  o.push(`<rect x="48" y="246" width="110" height="10" rx="2" fill="${c.trim}" ${ink(3)}/>`);
  o.push(`<rect x="168" y="240" width="26" height="18" rx="3" fill="${P.skyDeep}" ${ink(3)}/>`);
  o.push(can(212, H, P.sun, P.leaf), can(248, H, P.bubblegum, P.leafDeep), can(284, H, P.sky, P.leaf));
  return framed(W, H, o.join(""));
}

function bottle(x: number, y: number, color: string) {
  return `<path d="M${x - 5} ${y} L${x + 5} ${y} L${x + 5} ${y + 8} Q${x + 12} ${y + 12} ${x + 12} ${y + 20} L${x + 12} ${y + 44} L${x - 12} ${y + 44} L${x - 12} ${y + 20} Q${x - 12} ${y + 12} ${x - 5} ${y + 8} Z" fill="${color}" ${ink(3)}/><rect x="${x - 12}" y="${y + 24}" width="24" height="10" fill="${P.white}" opacity="0.7"/>`;
}

function crate(x: number, y: number, color: string, caps: string[]) {
  let o = "";
  caps.forEach((c, i) => (o += `<rect x="${x + 6 + i * 16}" y="${y - 10}" width="10" height="14" rx="2" fill="${c}" ${ink(2.5)}/>`));
  o += `<rect x="${x}" y="${y}" width="${caps.length * 16 + 8}" height="38" rx="4" fill="${color}" ${ink(4)}/><rect x="${x + 8}" y="${y + 8}" width="${caps.length * 16 - 8}" height="10" rx="3" fill="${P.ink}" opacity="0.25"/>`;
  return o;
}

function mercearia() {
  const W = 460;
  const H = 470;
  const c = PLASTERS.agua;
  const o: string[] = [];
  o.push(`<rect x="-4" y="54" width="${W + 8}" height="110" fill="${c.wall}" ${ink(5)}/><rect x="-10" y="44" width="${W + 20}" height="18" rx="3" fill="${CONCRETE}" ${ink(5)}/>`);
  o.push(`<rect x="110" y="72" width="240" height="76" rx="12" fill="${P.sun}" ${ink(5)}/><rect x="118" y="80" width="224" height="60" rx="8" fill="none" stroke="${P.white}" stroke-width="3" opacity="0.7"/>`);
  o.push(bottle(170, 86, P.tomato) + `<path d="M216 128 Q206 100 230 90 Q254 82 262 104 Q270 128 244 134 Q222 140 216 128 Z" fill="#e0a64e" ${ink(3.5)}/><path d="M228 104 L236 116 M240 98 L248 110" stroke="${P.woodDeep}" stroke-width="3" stroke-linecap="round"/>` + `<ellipse cx="300" cy="118" rx="22" ry="16" fill="${P.white}" ${ink(3.5)}/><ellipse cx="300" cy="112" rx="14" ry="6" fill="#f5e7b0"/>`);
  o.push(plaster(0, 164, W, H - 164, c));
  o.push(`<rect x="28" y="196" width="280" height="${H - 196}" fill="${DARK}" ${ink(4.5)}/>`);
  const goods = ["#ef4f43", "#ffc83d", "#63d6c1", "#f06ba8", "#5cb9f0", "#ff8a3d", "#93cf4c", "#ffffff", "#b9a6ef"];
  const rnd = seeded(404);
  for (const [sy, sh] of [[226, 30], [280, 34], [338, 28]] as const) {
    o.push(`<rect x="40" y="${sy + sh}" width="256" height="9" fill="${P.wood}" ${ink(3)}/>`);
    for (let gx = 46; gx < 286; ) {
      const gw = 14 + Math.floor(rnd() * 14);
      const gh = sh - 2 - Math.floor(rnd() * 8);
      o.push(`<rect x="${gx}" y="${sy + sh - gh}" width="${gw}" height="${gh}" rx="2" fill="${goods[Math.floor(rnd() * goods.length)]}" ${ink(2.2)}/>`);
      gx += gw + 3;
    }
  }
  o.push(`<rect x="28" y="182" width="280" height="18" rx="4" fill="${METAL}" ${ink(4)}/><path d="M34 191 L302 191" stroke="${P.ink}" stroke-width="2" opacity="0.4"/>`);
  o.push(`<rect x="150" y="380" width="158" height="90" fill="${P.white}" ${ink(4)}/><rect x="150" y="380" width="158" height="16" fill="${P.tomato}" ${ink(3.5)}/>`);
  for (let k = 0; k < 5; k += 1) o.push(`<rect x="${158 + k * 30}" y="404" width="22" height="22" rx="3" fill="${["#ffc83d", "#63d6c1", "#f06ba8", "#5cb9f0", "#ff8a3d"][k]}" ${ink(2.5)}/>`);
  o.push(`<rect x="330" y="214" width="100" height="104" fill="${GLASS}" ${ink(3.5)}/><path d="M340 304 L376 222" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`);
  const bars: string[] = [];
  for (let bx = 340; bx < 430; bx += 12) bars.push(`M${bx} 214 L${bx} 318`);
  o.push(`<path d="${bars.join(" ")} M330 266 L430 266" stroke="${P.ink}" stroke-width="3"/><rect x="320" y="322" width="120" height="8" rx="2" fill="${c.trim}" ${ink(3.5)}/>`);
  o.push(`<rect x="326" y="376" width="122" height="94" rx="8" fill="${P.white}" ${ink(4.5)}/><rect x="320" y="364" width="134" height="18" rx="6" fill="#dfe8f2" ${ink(4)}/><rect x="356" y="396" width="62" height="52" rx="8" fill="${P.sky}" ${ink(3)}/><rect x="376" y="406" width="22" height="26" rx="8" fill="${P.bubblegum}" ${ink(2.5)}/><path d="M387 432 L387 444" stroke="${P.wood}" stroke-width="4" stroke-linecap="round"/>`);
  o.push(crate(36, 432, P.sun, [P.tomato, P.tomato, P.tomato, P.tomato]) + crate(36, 394, P.tomato, [P.leaf, P.leaf, P.leaf, P.leaf]) + crate(40, 356, P.sun, [P.woodDeep, P.woodDeep, P.woodDeep, P.woodDeep]));
  return framed(W, H, o.join(""));
}

function tyre(x: number, y: number, rx: number, ry: number) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${RUBBER}" ${ink(4)}/><ellipse cx="${x}" cy="${y}" rx="${r1(rx * 0.55)}" ry="${r1(ry * 0.55)}" fill="${RUBBER_DEEP}" ${ink(3)}/><ellipse cx="${x}" cy="${y}" rx="${r1(rx * 0.32)}" ry="${r1(ry * 0.32)}" fill="${METAL}" ${ink(2.5)}/>`;
}

function stackTyre(x: number, y: number, w: number) {
  return `<rect x="${x}" y="${y}" width="${w}" height="28" rx="12" fill="${RUBBER}" ${ink(4)}/><path d="M${x + 8} ${y + 9} L${x + w - 8} ${y + 9} M${x + 8} ${y + 19} L${x + w - 8} ${y + 19}" stroke="#5a5370" stroke-width="3" stroke-dasharray="7 6"/>`;
}

function borracharia() {
  const W = 460;
  const H = 420;
  const o: string[] = [];
  o.push(`<rect x="0" y="96" width="${W}" height="${H - 96}" fill="#f2d27a" ${ink(5)}/><rect x="0" y="${H - 80}" width="${W}" height="80" fill="${P.tomato}" ${ink(4)}/><rect x="${W - 30}" y="96" width="30" height="${H - 96}" fill="#e2bd5c"/><rect x="0" y="96" width="${W}" height="${H - 96}" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="60" y="150" width="270" height="${H - 150}" fill="${DARK}" ${ink(4.5)}/>`);
  o.push(`<rect x="76" y="186" width="240" height="10" fill="${P.wood}" ${ink(3)}/>`);
  for (let k = 0; k < 4; k += 1) o.push(tyre(104 + k * 60, 170, 24, 20));
  o.push(`<rect x="200" y="330" width="96" height="58" rx="20" fill="${P.tomato}" ${ink(4)}/><rect x="214" y="316" width="30" height="18" rx="3" fill="${METAL}" ${ink(3)}/><circle cx="228" cy="314" r="9" fill="${P.white}" ${ink(2.5)}/><circle cx="216" cy="396" r="12" fill="${RUBBER}" ${ink(3)}/><circle cx="282" cy="396" r="12" fill="${RUBBER}" ${ink(3)}/><path d="M244 324 Q270 290 300 300 Q330 312 318 340" stroke="${P.ink}" stroke-width="7" fill="none"/><path d="M244 324 Q270 290 300 300 Q330 312 318 340" stroke="${P.sun}" stroke-width="3" fill="none"/>`);
  o.push(tyre(120, 380, 40, 40) + `<path d="M86 420 L154 420" stroke="${P.ink}" stroke-width="5"/>`);
  o.push(`<rect x="52" y="140" width="12" height="${H - 140}" fill="${P.woodDeep}" ${ink(3.5)}/><rect x="326" y="140" width="12" height="${H - 140}" fill="${P.woodDeep}" ${ink(3.5)}/>`);
  for (let k = 0; k < 6; k += 1) o.push(stackTyre(352, H - 28 - k * 30, 86));
  o.push(tyre(420, H - 46, 26, 46));
  const roof = `M-20 46 L${W + 22} 112 L${W + 22} 140 L-20 74 Z`;
  o.push(`<path d="${roof}" fill="${TIN}" ${ink(5)}/>`);
  const ribs: string[] = [];
  for (let x = -8; x < W + 20; x += 18) ribs.push(`M${x} ${r1(48 + ((x + 20) * 66) / (W + 42))} L${x} ${r1(76 + ((x + 20) * 66) / (W + 42))}`);
  o.push(`<path d="${ribs.join(" ")}" stroke="${TIN_DEEP}" stroke-width="5"/><path d="${roof}" fill="none" ${ink(5)}/>`);
  o.push(`<path d="M-20 74 L${W + 22} 140" stroke="${P.ink}" stroke-width="3" opacity="0.4"/>`);
  o.push(`<path d="M10 68 L10 92 M-6 92 L26 92" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M4 92 L4 112 M16 92 L16 112" stroke="${P.ink}" stroke-width="3"/>` + `<ellipse cx="10" cy="146" rx="38" ry="36" fill="${P.white}" ${ink(4.5)}/><ellipse cx="10" cy="146" rx="26" ry="24" fill="${RUBBER}" ${ink(3)}/><ellipse cx="10" cy="146" rx="13" ry="12" fill="${P.sun}" ${ink(3)}/>`);
  return framed(W, H, o.join(""));
}

function casaVaranda() {
  const W = 480;
  const H = 470;
  const c = PLASTERS.pessego;
  const o: string[] = [];
  o.push(plaster(0, 170, W, H - 170, c));
  o.push(`<rect x="20" y="170" width="270" height="${H - 190}" fill="${c.shade}" opacity="0.55"/>`);
  o.push(door(70, 210, 90, 240, "#3f8f83"));
  o.push(`<path d="M182 262 Q226 330 278 262" stroke="${P.ink}" stroke-width="5" fill="none"/><path d="M182 262 Q226 336 278 262 L272 270 Q226 344 188 270 Z" fill="${P.tangerine}" ${ink(4)}/><path d="M196 284 L206 300 M220 296 L226 312 M244 292 L246 308 M262 280 L258 294" stroke="${P.sun}" stroke-width="5" stroke-linecap="round"/>`);
  o.push(windowBox(338, 246, 104, 112, c.trim, true, P.sky));
  o.push(`<rect x="10" y="450" width="290" height="20" fill="${FLOOR_TILE}" ${ink(4)}/>`);
  for (const x of [26, 284]) o.push(`<rect x="${x - 12}" y="186" width="24" height="264" fill="${P.white}" ${ink(4.5)}/><rect x="${x - 18}" y="180" width="36" height="12" rx="2" fill="${P.white}" ${ink(4)}/><rect x="${x - 18}" y="440" width="36" height="12" rx="2" fill="${P.white}" ${ink(4)}/><path d="M${x + 4} 194 L${x + 4} 436" stroke="${P.cream2}" stroke-width="5"/>`);
  o.push(`<rect x="-6" y="384" width="74" height="86" fill="${c.wall}" ${ink(4.5)}/><rect x="160" y="384" width="146" height="86" fill="${c.wall}" ${ink(4.5)}/><rect x="-10" y="376" width="82" height="12" rx="2" fill="${CONCRETE}" ${ink(4)}/><rect x="156" y="376" width="154" height="12" rx="2" fill="${CONCRETE}" ${ink(4)}/>`);
  o.push(`<rect x="68" y="392" width="92" height="78" fill="none" ${ink(4)}/>`);
  const gate: string[] = [];
  for (let gx = 78; gx < 160; gx += 12) gate.push(`M${gx} 392 L${gx} 470`);
  o.push(`<path d="${gate.join(" ")} M68 410 L160 410" stroke="${P.ink}" stroke-width="3.5"/>`);
  o.push(plantPot(196, 380, P.tomato, P.leaf), plantPot(262, 380, "#e8b48c", P.leafDeep), plantPot(26, 380, P.sky, P.leaf));
  o.push(`<defs><clipPath id="roof-varanda"><path d="M-16 176 L${W / 2} 22 L${W + 16} 176 Z"/></clipPath></defs>`);
  const rows: string[] = [];
  for (let ry = 30, row = 0; ry < 186; ry += 22, row += 1) {
    for (let rx = -40 + (row % 2) * 16; rx < W + 40; rx += 32) rows.push(`<path d="M${rx} ${ry} Q${rx + 16} ${ry + 24} ${rx + 32} ${ry}" fill="${row % 3 === 1 ? TILE_LIGHT : TILE}" stroke="${TILE_DEEP}" stroke-width="3"/>`);
  }
  o.push(`<path d="M-16 176 L${W / 2} 22 L${W + 16} 176 Z" fill="${TILE}"/><g clip-path="url(#roof-varanda)">${rows.join("")}</g><path d="M-16 176 L${W / 2} 22 L${W + 16} 176 Z" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="-20" y="170" width="${W + 40}" height="14" rx="3" fill="${P.white}" ${ink(4)}/><path d="M${W / 2 - 6} 24 L${W / 2 - 6} 6 L${W / 2 + 6} 6 L${W / 2 + 6} 24" fill="${TILE_DEEP}" ${ink(3)}/>`);
  return framed(W, H, o.join(""));
}

function obraInacabada() {
  const W = 420;
  const H = 640;
  const o: string[] = [];
  const pillar = (x: number, y0: number, y1: number) => `<rect x="${x}" y="${y0}" width="30" height="${y1 - y0}" fill="${CONCRETE}" ${ink(4.5)}/><rect x="${x + 22}" y="${y0}" width="8" height="${y1 - y0}" fill="${CONCRETE_SHADE}"/><rect x="${x}" y="${y0}" width="30" height="${y1 - y0}" fill="none" ${ink(4.5)}/>`;
  o.push(`<rect x="30" y="90" width="360" height="${H - 90}" fill="#4a3f66" ${ink(4)}/>`);
  o.push(bricks(30, 360, 165, H - 360, 61));
  o.push(`<path d="M74 430 L170 428 L168 528 L76 530 Z" fill="#4a3f66" ${ink(4)}/>`);
  o.push(bricks(225, 520, 165, H - 520, 62));
  o.push(`<path d="M225 520 L265 520 L265 504 L305 504 L305 488 L345 488 L345 504 L390 504 L390 520" fill="${"#c9764f"}" ${ink(3.5)}/>`);
  o.push(bricks(30, 90, 165, 240, 63));
  o.push(`<path d="M72 150 L168 148 L166 250 L74 252 Z" fill="#4a3f66" ${ink(4)}/>`);
  o.push(bricks(225, 270, 165, 60, 64));
  o.push(`<path d="M228 96 Q268 92 300 98 Q340 104 386 96 L392 230 Q360 254 330 236 Q300 220 270 244 Q246 262 228 246 Z" fill="${TARP}" ${ink(4.5)}/><path d="M244 110 L250 236 M290 104 L292 226 M340 108 L340 238" stroke="${TARP_DEEP}" stroke-width="4" opacity="0.7"/><circle cx="236" cy="104" r="5" fill="${P.white}" ${ink(2)}/><circle cx="380" cy="102" r="5" fill="${P.white}" ${ink(2)}/>`);
  o.push(`<path d="M300 ${H} L360 360" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M336 ${H} L396 360" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M300 ${H} L360 360 M336 ${H} L396 360" stroke="${P.wood}" stroke-width="6" stroke-linecap="round"/>`);
  const rungs: string[] = [];
  for (let k = 1; k < 9; k += 1) {
    const t = k / 9;
    rungs.push(`M${r1(300 + 60 * t)} ${r1(H - 280 * t)} L${r1(336 + 60 * t)} ${r1(H - 280 * t)}`);
  }
  o.push(`<path d="${rungs.join(" ")}" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="${rungs.join(" ")}" stroke="${P.woodDeep}" stroke-width="3" stroke-linecap="round"/>`);
  o.push(pillar(0, 60, H), pillar(195, 60, H), pillar(390, 60, H));
  o.push(`<rect x="-4" y="330" width="${W + 8}" height="32" fill="${CONCRETE}" ${ink(4.5)}/><rect x="-4" y="352" width="${W + 8}" height="10" fill="${CONCRETE_SHADE}"/><rect x="-4" y="330" width="${W + 8}" height="32" fill="none" ${ink(4.5)}/>`);
  o.push(`<rect x="-4" y="60" width="${W + 8}" height="32" fill="${CONCRETE}" ${ink(4.5)}/><rect x="-4" y="82" width="${W + 8}" height="10" fill="${CONCRETE_SHADE}"/><rect x="-4" y="60" width="${W + 8}" height="32" fill="none" ${ink(4.5)}/>`);
  for (const x of [8, 22, 203, 217, 398, 412]) o.push(rebar(x, 60, 36 + (x % 3) * 6));
  o.push(`<path d="M120 60 L126 30 L160 30 L166 60 Z" fill="${P.sun}" ${ink(4)}/><path d="M122 36 Q143 20 164 36" stroke="${P.ink}" stroke-width="3" fill="none"/><rect x="120" y="24" width="46" height="8" rx="3" fill="${P.sunDeep}" ${ink(3)}/>`);
  o.push(`<path d="M90 ${H} L96 ${H - 34} L130 ${H - 34} L136 ${H} Z" fill="${P.steelDeep}" ${ink(4)}/><path d="M92 ${H - 34} Q113 ${H - 54} 134 ${H - 34}" stroke="${P.ink}" stroke-width="3" fill="none"/>`);
  return framed(W, H, o.join(""));
}

function sobradoAzulejo() {
  const W = 320;
  const H = 650;
  const c = PLASTERS.amarelo;
  const o: string[] = [];
  o.push(`<defs><pattern id="azulejo" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f4f7fb"/><path d="M20 4 L36 20 L20 36 L4 20 Z" fill="none" stroke="${AZUL}" stroke-width="3"/><circle cx="20" cy="20" r="5" fill="${AZUL}"/><path d="M0 0 L6 0 L0 6 Z M40 0 L34 0 L40 6 Z M0 40 L6 40 L0 34 Z M40 40 L34 40 L40 34 Z" fill="${AZUL}"/><rect width="40" height="40" fill="none" stroke="#b9c9e0" stroke-width="1.5"/></pattern></defs>`);
  o.push(`<path d="M-4 92 L-4 54 L60 54 Q80 30 100 54 L220 54 Q240 30 260 54 L${W + 4} 54 L${W + 4} 92 Z" fill="${c.wall}" ${ink(5)}/><rect x="-10" y="44" width="76" height="14" rx="3" fill="${c.trim}" ${ink(4)}/><rect x="254" y="44" width="76" height="14" rx="3" fill="${c.trim}" ${ink(4)}/><circle cx="160" cy="72" r="12" fill="${c.trim}" ${ink(3.5)}/>`);
  o.push(plaster(0, 92, W, 250, c));
  o.push(`<rect x="104" y="104" width="104" height="238" fill="${GLASS}" ${ink(4.5)}/><path d="M156 104 L156 342 M104 180 L208 180" stroke="${P.ink}" stroke-width="4"/><path d="M104 104 L134 104 Q118 220 126 342 L104 342 Z" fill="${P.tomato}" ${ink(3)}/><path d="M208 104 L180 104 Q194 220 188 342 L208 342 Z" fill="${P.tomato}" ${ink(3)}/><path d="M138 330 L150 200 M166 330 L178 230" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
  o.push(`<path d="M96 96 Q156 70 216 96 L216 104 L96 104 Z" fill="${c.trim}" ${ink(4)}/>`);
  const curls: string[] = [];
  for (let x = 82; x < 236; x += 26) curls.push(`<path d="M${x} 342 L${x} 300 M${x + 13} 330 Q${x + 4} 320 ${x + 13} 312 Q${x + 22} 320 ${x + 13} 330 Z" fill="none" stroke="${P.ink}" stroke-width="3.5"/>`);
  o.push(curls.join("") + `<rect x="74" y="292" width="168" height="10" rx="3" fill="${P.plum700}" ${ink(3)}/><rect x="66" y="340" width="184" height="12" rx="2" fill="${CONCRETE}" ${ink(4)}/>`);
  o.push(plantPot(86, 340, P.tomato, P.leaf), plantPot(230, 340, P.sky, P.leafDeep));
  o.push(slab(-6, 342, W + 12));
  o.push(`<rect x="0" y="360" width="${W}" height="${H - 360}" fill="url(#azulejo)"/><rect x="0" y="360" width="${W}" height="${H - 360}" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="26" y="404" width="104" height="246" fill="${P.white}" ${ink(4)}/><path d="M36 650 L36 450 Q78 404 120 450 L120 650 Z" fill="${P.woodDeep}" ${ink(4.5)}/><path d="M78 432 L78 650 M46 520 L110 520" stroke="${P.ink}" stroke-width="3" opacity="0.4"/><circle cx="110" cy="560" r="5" fill="${P.sun}" ${ink(2.5)}/>`);
  o.push(windowBox(178, 446, 104, 112, P.white, true, P.sky));
  return framed(W, H, o.join(""));
}

function predinho() {
  const W = 300;
  const H = 900;
  const o: string[] = [];
  o.push(`<defs><pattern id="cobogo" x="0" y="0" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#efe6f4"/><circle cx="17" cy="17" r="10" fill="#4a3f66"/><path d="M17 7 L27 17 L17 27 L7 17 Z" fill="#efe6f4"/><circle cx="17" cy="17" r="4" fill="#4a3f66"/><rect width="34" height="34" fill="none" stroke="#c9bdd9" stroke-width="2"/></pattern></defs>`);
  o.push(`<path d="M40 62 L40 4 M24 16 L56 16 M28 30 L52 30 M32 44 L48 44" stroke="${P.ink}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  o.push(tank(200, 6, P.sky, P.skyDeep));
  o.push(rebar(120, 64, 18));
  o.push(slab(-6, 62, W + 12));
  o.push(bricks(0, 80, W, 252, 91));
  o.push(`<rect x="26" y="118" width="170" height="170" fill="url(#cobogo)"/><rect x="26" y="118" width="170" height="170" fill="none" ${ink(4.5)}/>`);
  o.push(windowBox(214, 150, 66, 94, "#efe6d8", false, P.mint));
  o.push(slab(-6, 332, W + 12));
  o.push(plaster(0, 350, W, 252, PLASTERS.pessego));
  o.push(`<rect x="28" y="404" width="150" height="112" fill="${GLASS}" ${ink(4)}/>`);
  const slats: string[] = [];
  for (let y = 412; y < 470; y += 9) slats.push(`M30 ${y} L176 ${y}`);
  o.push(`<rect x="30" y="406" width="146" height="64" fill="#f4efe6"/><path d="${slats.join(" ")}" stroke="${P.ink}" stroke-width="2" opacity="0.4"/><path d="M103 470 L103 516" stroke="${P.ink}" stroke-width="3"/><rect x="22" y="396" width="162" height="12" rx="3" fill="${PLASTERS.pessego.trim}" ${ink(3.5)}/><rect x="18" y="518" width="170" height="10" rx="2" fill="${PLASTERS.pessego.trim}" ${ink(3.5)}/>`);
  o.push(`<rect x="204" y="420" width="70" height="44" rx="5" fill="#eef0f4" ${ink(4)}/><path d="M210 432 L268 432 M210 442 L268 442 M210 452 L268 452" stroke="${P.ink}" stroke-width="2" opacity="0.45"/><path d="M262 464 Q266 490 256 504" stroke="${P.ink}" stroke-width="2.5" fill="none"/>`);
  o.push(`<path d="M250 380 L232 398" stroke="${P.ink}" stroke-width="5"/><ellipse cx="262" cy="372" rx="28" ry="26" fill="#eef0f4" ${ink(4)} transform="rotate(-30 262 372)"/><circle cx="262" cy="372" r="5" fill="${P.ink}"/>`);
  o.push(`<path d="M120 528 Q112 560 128 586 M140 528 Q150 552 142 578 M100 528 Q90 548 98 566" stroke="${P.ink}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M120 528 Q112 560 128 586 M140 528 Q150 552 142 578 M100 528 Q90 548 98 566" stroke="${P.leaf}" stroke-width="5" stroke-linecap="round" fill="none"/>`);
  o.push(slab(-6, 602, W + 12));
  o.push(plaster(0, 620, W, H - 620, PLASTERS.ceu));
  o.push(door(30, 660, 92, 240, "#7b62c4", true));
  o.push(windowBox(166, 690, 96, 100, PLASTERS.ceu.trim, true, P.sun));
  o.push(`<rect x="170" y="830" width="40" height="30" rx="3" fill="${P.tomato}" ${ink(3)}/><path d="M176 840 L204 840" stroke="${P.ink}" stroke-width="3"/>`);
  o.push(meter(236, 820));
  return framed(W, H, o.join(""));
}

function digit(x: number, y: number, d: string, w = 14, h = 22) {
  const segs: Record<string, string[]> = {
    "4": [`M${x} ${y} L${x} ${y + h / 2} L${x + w} ${y + h / 2}`, `M${x + w} ${y} L${x + w} ${y + h}`],
    "0": [`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`],
  };
  return segs[d].map((p) => `<path d="${p}" stroke="${P.white}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
}

function crt(x: number, y: number, w: number, h: number, body: string, screen: string) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${body}" ${ink(4)}/><rect x="${x + 8}" y="${y + 8}" width="${w - 30}" height="${h - 16}" rx="10" fill="${screen}" ${ink(3)}/><circle cx="${x + w - 11}" cy="${y + 16}" r="4" fill="${P.ink}"/><circle cx="${x + w - 11}" cy="${y + 30}" r="4" fill="${P.ink}"/>`;
}

function eletronica() {
  const W = 400;
  const H = 520;
  const c = PLASTERS.rosa;
  const o: string[] = [];
  o.push(`<path d="M300 208 L300 10" stroke="${P.ink}" stroke-width="6"/>`);
  const fish: string[] = [];
  for (let k = 0; k < 6; k += 1) {
    const y = 22 + k * 16;
    const half = 54 - k * 6;
    fish.push(`M${300 - half} ${y + 8} L${300 + half} ${y + 8}`);
  }
  o.push(`<path d="${fish.join(" ")}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="${fish.join(" ")}" stroke="${METAL}" stroke-width="2" stroke-linecap="round"/><path d="M230 24 L370 24" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="M230 24 L370 24" stroke="${METAL}" stroke-width="2.5" stroke-linecap="round"/>`);
  o.push(`<path d="M300 120 L340 200 M300 120 L260 200" stroke="${P.ink}" stroke-width="2.5" opacity="0.7"/>`);
  o.push(`<path d="M90 206 L110 170" stroke="${P.ink}" stroke-width="5"/><ellipse cx="116" cy="158" rx="38" ry="34" fill="#eef0f4" ${ink(4)} transform="rotate(-24 116 158)"/><path d="M116 158 L140 140" stroke="${P.ink}" stroke-width="3"/><circle cx="142" cy="138" r="5" fill="${P.ink}"/>`);
  o.push(`<rect x="-6" y="200" width="${W + 12}" height="30" fill="#d8cfe2" ${ink(4)}/>`);
  o.push(slab(-6, 222, W + 12));
  o.push(plaster(0, 240, W, H - 240, c));
  o.push(`<rect x="58" y="254" width="164" height="44" rx="8" fill="${P.plum700}" ${ink(4.5)}/>` + crt(84, 260, 50, 32, "#d6c3a4", P.screen) + `<path d="M150 266 L176 266 L166 278 L182 278 L156 296 L164 282 L148 282 Z" fill="${P.sun}" ${ink(2.5)}/><path d="M188 266 L206 284 M186 280 L194 288" stroke="${P.white}" stroke-width="5" stroke-linecap="round"/>`);
  o.push(`<rect x="24" y="312" width="214" height="168" fill="${GLASS}" ${ink(4.5)}/><rect x="30" y="318" width="202" height="156" fill="#3a3157" opacity="0.55"/>`);
  o.push(crt(36, 404, 96, 70, "#9a6b48", "#8fa6a8") + crt(134, 404, 92, 70, "#c9c2b5", "#6f8f9a"));
  const bars = ["#ffffff", "#ffd23f", "#63d6c1", "#5fd06f", "#f06ba8", "#ef4f43", "#5cb9f0"];
  const tx = 72;
  const ty = 336;
  const tw = 120;
  o.push(`<rect x="${tx - 10}" y="${ty - 10}" width="${tw + 30}" height="78" rx="9" fill="#e0d6c4" ${ink(4)}/>`);
  bars.forEach((b, i) => o.push(`<rect x="${r1(tx + (i * (tw - 4)) / bars.length)}" y="${ty}" width="${r1((tw - 4) / bars.length + 0.5)}" height="58" fill="${b}"/>`));
  o.push(`<rect x="${tx + 22}" y="${ty + 16}" width="68" height="28" rx="4" fill="${P.plum800}"/>` + digit(tx + 28, ty + 19, "4", 12, 22) + digit(tx + 50, ty + 19, "0", 12, 22) + digit(tx + 72, ty + 19, "4", 12, 22));
  o.push(`<rect x="${tx}" y="${ty}" width="${tw - 4}" height="58" fill="none" ${ink(3)}/><circle cx="${tx + tw + 8}" cy="${ty + 12}" r="4" fill="${P.ink}"/><circle cx="${tx + tw + 8}" cy="${ty + 28}" r="4" fill="${P.ink}"/>`);
  o.push(`<path d="M44 470 L60 330 M190 470 L206 360" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.35"/><rect x="16" y="480" width="230" height="10" rx="2" fill="${c.trim}" ${ink(3.5)}/>`);
  o.push(`<rect x="270" y="280" width="94" height="240" fill="${GLASS}" ${ink(4.5)}/><rect x="276" y="286" width="82" height="228" fill="#3a3157" opacity="0.45"/><path d="M276 390 L358 390" stroke="${P.ink}" stroke-width="4"/><rect x="342" y="380" width="8" height="26" rx="3" fill="${METAL}" ${ink(2)}/><path d="M290 500 L320 300" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.4"/>`);
  o.push(`<rect x="262" y="272" width="110" height="10" rx="2" fill="${c.trim}" ${ink(3.5)}/>`);
  return framed(W, H, o.join(""));
}

function wall(W: number, H: number, base: string, art: string) {
  return (
    `<rect x="0" y="22" width="${W}" height="${H - 22}" fill="${base}" ${ink(5)}/>` +
    art +
    `<path d="M0 22 L${W} 22" stroke="${P.ink}" stroke-width="5"/>` +
    `<rect x="-8" y="10" width="${W + 16}" height="18" rx="3" fill="${CONCRETE}" ${ink(5)}/>` +
    `<rect x="0" y="22" width="${W}" height="${H - 22}" fill="none" ${ink(5)}/>`
  );
}

function kite(x: number, y: number, s: number, a: string, b: string, rot: number, tail: string[]) {
  const t = tail.map((c, i) => `<path d="M${-8} ${66 + i * 22} L0 ${74 + i * 22} L${-8} ${82 + i * 22} Z M8 ${66 + i * 22} L0 ${74 + i * 22} L8 ${82 + i * 22} Z" fill="${c}" ${ink(2.5)}/>`).join("");
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 56 Q-14 80 2 100 Q14 118 -4 140" stroke="${P.ink}" stroke-width="3" fill="none"/>${t}<path d="M0 -40 L36 6 L0 56 L-36 6 Z" fill="${a}" ${ink(4)}/><path d="M0 -40 L36 6 L0 6 Z M-36 6 L0 6 L0 56 Z" fill="${b}"/><path d="M0 -40 L36 6 L0 56 L-36 6 Z" fill="none" ${ink(4)}/><path d="M0 -40 L0 56 M-36 6 L36 6" stroke="${P.ink}" stroke-width="2.5"/></g>`;
}

function muroPipas() {
  const W = 320;
  const H = 270;
  const art =
    `<rect x="0" y="22" width="${W}" height="${H - 22}" fill="#bfe3f5"/>` +
    `<path d="M0 ${H - 60} Q40 ${H - 80} 70 ${H - 66} Q100 ${H - 96} 140 ${H - 70} Q170 ${H - 90} 210 ${H - 64} Q250 ${H - 92} 280 ${H - 70} Q300 ${H - 80} ${W} ${H - 72} L${W} ${H} L0 ${H} Z" fill="${P.lime}" ${ink(4)}/>` +
    `<path d="M0 ${H - 30} Q80 ${H - 52} 160 ${H - 36} Q240 ${H - 22} ${W} ${H - 44} L${W} ${H} L0 ${H} Z" fill="${P.leaf}" ${ink(4)}/>` +
    `<path d="M220 66 Q234 56 248 66 Q262 56 276 66" stroke="${P.white}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<path d="M150 58 L156 52 L162 58 M176 76 L182 70 L188 76" stroke="${P.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    kite(74, 92, 0.85, P.tomato, P.sun, -12, [P.sky, P.mint]) +
    kite(186, 112, 0.7, P.plum500, P.bubblegum, 10, [P.sun, P.tomato]) +
    kite(266, 140, 0.55, P.mintDeep, P.mint, -4, [P.bubblegum]);
  return framed(W, H, wall(W, H, "#bfe3f5", art));
}

function muroPortao() {
  const W = 380;
  const H = 330;
  const o: string[] = [];
  o.push(`<rect x="0" y="62" width="${W}" height="${H - 62}" fill="${PLASTERS.agua.wall}" ${ink(5)}/><rect x="0" y="${H - 40}" width="${W}" height="40" fill="${PLASTERS.agua.shade}"/><rect x="0" y="62" width="${W}" height="${H - 62}" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="-8" y="52" width="${W + 16}" height="18" rx="3" fill="${CONCRETE}" ${ink(5)}/>`);
  o.push(`<rect x="66" y="84" width="248" height="${H - 84}" fill="${P.steelDeep}" ${ink(5)}/>`);
  const panels: string[] = [];
  for (let k = 0; k < 4; k += 1) panels.push(`<rect x="${74 + k * 60}" y="92" width="52" height="${H - 100}" fill="${METAL}" ${ink(3)}/><path d="M${78 + k * 60} ${110} L${122 + k * 60} ${110} M${78 + k * 60} ${H - 30} L${122 + k * 60} ${H - 30}" stroke="${P.ink}" stroke-width="2" opacity="0.35"/>`);
  o.push(panels.join(""));
  o.push(`<rect x="182" y="196" width="16" height="30" rx="4" fill="${P.sun}" ${ink(3)}/>`);
  o.push(`<rect x="66" y="78" width="248" height="10" fill="${P.ink}"/>`);
  const rnd = seeded(5150);
  const blobs: string[] = [];
  const flowers: string[] = [];
  const leaf = (x: number, y: number, r: number) => blobs.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r + 3)}" fill="${P.ink}"/>`);
  const pts: [number, number, number][] = [];
  for (let x = -14; x < 220; x += 16) pts.push([x, 46 - rnd() * 34 + (x > 150 ? (x - 150) * 0.2 : 0), 16 + rnd() * 8]);
  for (let y = 70; y < 200; y += 18) pts.push([-6 + rnd() * 26, y, 14 + rnd() * 6]);
  for (let y = 70; y < 140; y += 18) pts.push([30 + rnd() * 30, y, 12 + rnd() * 5]);
  for (const [x, y, r] of pts) leaf(x, y, r);
  for (const [x, y, r] of pts) blobs.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${rnd() < 0.3 ? P.leafDeep : P.leaf}"/>`);
  for (const [x, y] of pts) {
    const n = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < n; k += 1) {
      const fx = x + (rnd() - 0.5) * 24;
      const fy = y + (rnd() - 0.5) * 20;
      flowers.push(`<circle cx="${r1(fx)}" cy="${r1(fy)}" r="7.5" fill="${P.ink}"/><circle cx="${r1(fx)}" cy="${r1(fy)}" r="5.5" fill="${rnd() < 0.5 ? "#d9479b" : P.bubblegum}"/>`);
    }
  }
  o.push(blobs.join("") + flowers.join(""));
  o.push(`<rect x="330" y="96" width="30" height="40" rx="3" fill="${METAL}" ${ink(3)}/><circle cx="345" cy="112" r="6" fill="${P.white}" ${ink(2)}/>`);
  return framed(W, H, o.join(""));
}

function beco() {
  const W = 180;
  const H = 500;
  const o: string[] = [];
  o.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#cdbfe0"/>`);
  o.push(`<rect x="20" y="20" width="140" height="120" fill="${PLASTERS.rosa.wall}" ${ink(4)}/><rect x="70" y="44" width="54" height="96" fill="${P.wood}" ${ink(3.5)}/><rect x="40" y="10" width="100" height="16" rx="3" fill="${CONCRETE}" ${ink(4)}/><circle cx="54" cy="58" r="10" fill="${P.sunPale}" ${ink(3)}/>`);
  const steps = 13;
  const y0 = H;
  const y1 = 140;
  const rise = (y0 - y1) / steps;
  for (let k = 0; k < steps; k += 1) {
    const top = y0 - (k + 1) * rise;
    const narrow = 8 + k * 2.2;
    o.push(`<rect x="${r1(narrow)}" y="${r1(top)}" width="${r1(W - narrow * 2)}" height="${r1(rise * 0.42)}" fill="#e6e0ee"/><rect x="${r1(narrow)}" y="${r1(top + rise * 0.42)}" width="${r1(W - narrow * 2)}" height="${r1(rise * 0.58)}" fill="${k % 4 === 1 ? "#f3c6c9" : k % 4 === 3 ? "#bfe6dc" : CONCRETE}"/><path d="M${r1(narrow)} ${r1(top + rise * 0.42)} L${r1(W - narrow)} ${r1(top + rise * 0.42)}" stroke="${P.ink}" stroke-width="3"/>`);
  }
  o.push(`<path d="M0 ${H} L8 ${H} L${r1(8 + steps * 2.2)} ${y1} L0 ${y1} Z M${W} ${H} L${W - 8} ${H} L${r1(W - 8 - steps * 2.2)} ${y1} L${W} ${y1} Z" fill="${PLASTERS.lilas.shade}" ${ink(4)}/>`);
  o.push(`<path d="M0 ${y1} L0 ${H} M${W} ${y1} L${W} ${H}" stroke="${P.ink}" stroke-width="5"/>`);
  o.push(`<path d="M${W - 26} ${H - 70} L${W - 44} ${y1 + 30}" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${W - 26} ${H - 70} L${W - 44} ${y1 + 30}" stroke="${METAL}" stroke-width="3.5" stroke-linecap="round"/>`);
  for (const t of [0, 0.35, 0.7, 1]) {
    const px = W - 26 - 18 * t;
    const py = H - 70 - (H - 70 - y1 - 30) * t;
    o.push(`<path d="M${r1(px)} ${r1(py)} L${r1(px)} ${r1(py + 52 - t * 18)}" stroke="${P.ink}" stroke-width="4"/>`);
  }
  o.push(`<rect x="-4" y="${y1 + 60}" width="24" height="16" rx="3" fill="${P.sunPale}" ${ink(3)}/><path d="M8 ${y1 + 60} L8 ${y1 + 44}" stroke="${P.ink}" stroke-width="3"/>`);
  o.push(plantPot(40, H - rise * 3 + 2, P.tomato, P.leaf));
  o.push(`<path d="M0 0 L0 ${y1} M${W} 0 L${W} ${y1}" stroke="${P.ink}" stroke-width="4" opacity="0.5"/>`);
  return framed(W, H, o.join(""));
}

function bananaLeaf(x: number, y: number, angle: number, len: number, wide: number, bend: number, fill: string) {
  const top: string[] = [];
  const bottom: string[] = [];
  const rib: string[] = [];
  const n = 10;
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const cx = len * t;
    const cy = bend * t * t;
    const w = wide * Math.pow(Math.sin(Math.PI * Math.min(0.96, t * 0.88 + 0.06)), 0.6);
    top.push(`${r1(cx)} ${r1(cy - w)}`);
    bottom.push(`${r1(cx)} ${r1(cy + w * 0.85)}`);
    rib.push(`${r1(cx)} ${r1(cy)}`);
  }
  const tip = `${r1(len + 6)} ${r1(bend + 2)}`;
  const blade = `M0 0 L${top.join(" L")} L${tip} L${bottom.reverse().join(" L")} Z`;
  const tears: string[] = [];
  for (const t of [0.32, 0.52, 0.7]) {
    const cx = len * t;
    const cy = bend * t * t;
    const w = wide * Math.pow(Math.sin(Math.PI * (t * 0.88 + 0.06)), 0.6);
    tears.push(`M${r1(cx + 6)} ${r1(cy - w)} L${r1(cx - 2)} ${r1(cy - w * 0.35)}`);
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="${blade}" fill="${fill}" ${ink(4)}/><path d="M${rib.join(" L")}" stroke="#d7ea9a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="${tears.join(" ")}" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/></g>`;
}

function bananeira() {
  const W = 240;
  const H = 420;
  const o: string[] = [];
  o.push(bananaLeaf(116, 206, 168, 136, 26, 52, P.leafDeep));
  o.push(bananaLeaf(126, 206, 12, 136, 26, -52, P.leafDeep));
  o.push(bananaLeaf(116, 198, -150, 142, 30, 34, P.leaf));
  o.push(bananaLeaf(126, 198, -30, 142, 30, -34, P.leaf));
  o.push(bananaLeaf(118, 194, -112, 148, 30, 24, P.leaf));
  o.push(bananaLeaf(124, 194, -72, 144, 28, -22, P.lime));
  o.push(`<path d="M96 ${H} Q92 300 102 200 L140 200 Q150 300 146 ${H} Z" fill="#8fbf55" ${ink(4.5)}/><path d="M108 ${H - 6} Q104 300 112 208 M128 ${H - 4} Q134 300 130 210" stroke="#6d9b3c" stroke-width="5" fill="none"/><path d="M98 330 Q120 322 144 330 M100 262 Q121 254 142 262" stroke="#6d9b3c" stroke-width="3" fill="none" opacity="0.8"/><path d="M98 ${H - 40} Q90 ${H - 70} 104 ${H - 96}" stroke="#a0603a" stroke-width="6" fill="none" opacity="0.6"/>`);
  o.push(`<path d="M138 214 Q172 224 176 254" stroke="${P.ink}" stroke-width="8" fill="none"/><path d="M138 214 Q172 224 176 254" stroke="#8fbf55" stroke-width="4" fill="none"/>`);
  for (const [bx, by] of [[162, 244], [180, 246], [170, 260], [188, 262], [178, 276], [164, 274]] as const) o.push(`<path d="M${bx - 7} ${by - 12} Q${bx - 12} ${by + 6} ${bx + 2} ${by + 15} Q${bx + 7} ${by + 4} ${bx + 2} ${by - 12} Z" fill="${P.lime}" ${ink(3)}/>`);
  o.push(`<path d="M176 284 Q164 302 176 324 Q192 306 182 284 Z" fill="#8a3a6e" ${ink(3.5)}/>`);
  o.push(`<path d="M66 ${H} Q78 ${H - 30} 94 ${H - 12} Q104 ${H - 40} 118 ${H - 14} Q132 ${H - 38} 144 ${H - 10} Q160 ${H - 30} 172 ${H} Z" fill="${P.leaf}" ${ink(4)}/>`);
  o.push(`<ellipse cx="54" cy="${H - 8}" rx="18" ry="10" fill="${P.steel}" ${ink(3.5)}/><ellipse cx="186" cy="${H - 6}" rx="14" ry="8" fill="${P.steel}" ${ink(3.5)}/>`);
  return framed(W, H, o.join(""));
}

export function bairroSheet(): Sheet {
  return {
    "casa-laje": casaLaje(),
    "casa-loja": casaLoja(),
    "casa-terraco": casaTerraco(),
    mercearia: mercearia(),
    borracharia: borracharia(),
    "casa-varanda": casaVaranda(),
    "obra-inacabada": obraInacabada(),
    "sobrado-azulejo": sobradoAzulejo(),
    predinho: predinho(),
    eletronica: eletronica(),
    "muro-pipas": muroPipas(),
    "muro-portao": muroPortao(),
    beco: beco(),
    bananeira: bananeira(),
  };
}

