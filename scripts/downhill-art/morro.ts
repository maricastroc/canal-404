import { framed, ink, P, r1, seeded, type Sheet } from "./kit";

export const CONCRETE = "#cfc7d6";
export const CONCRETE_SHADE = "#b7adc3";
const BRICK = "#c9764f";
const MORTAR = "#a85f3d";
export const GLASS = "#9fd0f0";
export const DARK = "#3a3157";
export const METAL = "#9aa6b8";

export type Plaster = { wall: string; shade: string; trim: string };

export const PLASTERS: Record<string, Plaster> = {
  amarelo: { wall: "#f6e2a6", shade: "#e6cb82", trim: "#fff3cf" },
  rosa: { wall: "#f3c6c9", shade: "#e0a7ac", trim: "#fde3e4" },
  agua: { wall: "#bfe6dc", shade: "#9dd1c4", trim: "#e2f5f0" },
  lilas: { wall: "#d9cdf3", shade: "#bfb0e6", trim: "#eee8fb" },
  pessego: { wall: "#f7d0b0", shade: "#e8b48c", trim: "#fde8d6" },
  ceu: { wall: "#c9dcf5", shade: "#a9c3e8", trim: "#e6f0fc" },
};

export function plaster(x: number, y: number, w: number, h: number, c: Plaster) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.wall}"/><rect x="${x + w - Math.round(w * 0.07)}" y="${y}" width="${Math.round(w * 0.07)}" height="${h}" fill="${c.shade}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${ink(5)}/>`;
}

export function bricks(x: number, y: number, w: number, h: number, seed: number) {
  const rnd = seeded(seed);
  const out = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BRICK}"/>`];
  const rows: string[] = [];
  for (let ry = y + 16, row = 0; ry < y + h; ry += 16, row += 1) {
    rows.push(`M${x} ${ry} L${x + w} ${ry}`);
    for (let rx = x + (row % 2 ? 18 : 36); rx < x + w; rx += 36) rows.push(`M${rx} ${ry - 16} L${rx} ${ry}`);
  }
  out.push(`<path d="${rows.join(" ")}" stroke="${MORTAR}" stroke-width="2" fill="none" opacity="0.8"/>`);
  for (let i = 0; i < Math.floor((w * h) / 9000); i += 1) {
    const bx = x + 4 + Math.floor(rnd() * ((w - 40) / 36)) * 36 + (rnd() < 0.5 ? 18 : 0);
    const by = y + Math.floor(rnd() * (h / 16)) * 16;
    if (by + 16 <= y + h && bx + 32 <= x + w) out.push(`<rect x="${bx + 2}" y="${by + 2}" width="30" height="12" fill="#d98a63" opacity="0.8"/>`);
  }
  out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${ink(5)}/>`);
  return out.join("");
}

export function slab(x: number, y: number, w: number, h = 18) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${CONCRETE}" ${ink(5)}/><rect x="${x + 3}" y="${y + h - 6}" width="${w - 6}" height="4" fill="${CONCRETE_SHADE}"/>`;
}

export function windowBox(x: number, y: number, w: number, h: number, trim: string, grille = false, curtain?: string) {
  let o = `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="3" fill="${trim}" ${ink(4)}/>`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${GLASS}" ${ink(3.5)}/>`;
  o += `<path d="M${x + 8} ${y + h - 10} L${x + w * 0.45} ${y + 8}" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  if (curtain) o += `<path d="M${x} ${y} L${x + w * 0.38} ${y} Q${x + w * 0.26} ${y + h * 0.5} ${x + w * 0.3} ${y + h} L${x} ${y + h} Z" fill="${curtain}" ${ink(3)}/>`;
  if (grille) {
    const bars: string[] = [];
    for (let bx = x + 10; bx < x + w - 4; bx += 12) bars.push(`M${bx} ${y} L${bx} ${y + h}`);
    bars.push(`M${x} ${y + h / 2} L${x + w} ${y + h / 2}`);
    o += `<path d="${bars.join(" ")}" stroke="${P.ink}" stroke-width="3" fill="none"/>`;
  }
  o += `<rect x="${x - 10}" y="${y + h + 4}" width="${w + 20}" height="8" rx="2" fill="${trim}" ${ink(3.5)}/>`;
  return o;
}

export function door(x: number, y: number, w: number, h: number, fill: string, metal = false) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${ink(4.5)}/>`;
  if (metal) {
    const lines: string[] = [];
    for (let ly = y + 14; ly < y + h - 6; ly += 14) lines.push(`M${x + 6} ${ly} L${x + w - 6} ${ly}`);
    o += `<path d="${lines.join(" ")}" stroke="${P.ink}" stroke-width="2" opacity="0.35"/>`;
  } else {
    o += `<rect x="${x + 8}" y="${y + 10}" width="${w - 16}" height="${h * 0.32}" fill="none" stroke="${P.ink}" stroke-width="2.5" opacity="0.4"/>`;
  }
  o += `<circle cx="${x + w - 10}" cy="${y + h * 0.55}" r="4" fill="${P.sun}" ${ink(2.5)}/>`;
  return o;
}

function tank(x: number, y: number) {
  return (
    `<rect x="${x}" y="${y + 6}" width="58" height="38" rx="8" fill="${P.sky}" ${ink(4)}/>` +
    `<rect x="${x + 44}" y="${y + 10}" width="8" height="30" rx="3" fill="${P.skyDeep}" opacity="0.6"/>` +
    `<ellipse cx="${x + 29}" cy="${y + 6}" rx="32" ry="8" fill="${P.skyDeep}" ${ink(4)}/>` +
    `<rect x="${x + 6}" y="${y + 44}" width="46" height="6" fill="${CONCRETE}" ${ink(3)}/>`
  );
}

function rebar(x: number, y: number, h = 28) {
  return `<path d="M${x} ${y} L${x} ${y - h} Q${x} ${y - h - 6} ${x + 6} ${y - h - 6}" stroke="${P.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x} ${y} L${x} ${y - h} Q${x} ${y - h - 6} ${x + 6} ${y - h - 6}" stroke="${METAL}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

function clothesline(x0: number, x1: number, y: number, colors: string[]) {
  let o = `<path d="M${x0} ${y} L${x0} ${y + 40} M${x1} ${y} L${x1} ${y + 40}" stroke="${P.ink}" stroke-width="4"/>`;
  o += `<path d="M${x0} ${y + 2} Q${(x0 + x1) / 2} ${y + 14} ${x1} ${y + 2}" stroke="${P.ink}" stroke-width="2" fill="none"/>`;
  colors.forEach((c, i) => {
    const cx = x0 + ((i + 1) * (x1 - x0)) / (colors.length + 1);
    const cy = y + 4 + Math.sin(((i + 1) / (colors.length + 1)) * Math.PI) * 10;
    o += i % 2 ? `<path d="M${cx - 12} ${cy} L${cx + 12} ${cy} L${cx + 10} ${cy + 30} L${cx - 10} ${cy + 30} Z" fill="${c}" ${ink(3)}/>` : `<path d="M${cx - 16} ${cy} L${cx + 16} ${cy} L${cx + 20} ${cy + 10} L${cx + 12} ${cy + 12} L${cx + 12} ${cy + 26} L${cx - 12} ${cy + 26} L${cx - 12} ${cy + 12} L${cx - 20} ${cy + 10} Z" fill="${c}" ${ink(3)}/>`;
  });
  return o;
}

export function can(x: number, y: number, label: string, leaves: string) {
  return (
    `<path d="M${x - 12} ${y - 22} Q${x - 18} ${y - 44} ${x - 6} ${y - 50} M${x} ${y - 22} Q${x + 2} ${y - 50} ${x + 4} ${y - 56} M${x + 10} ${y - 22} Q${x + 20} ${y - 40} ${x + 14} ${y - 50}" stroke="${leaves}" stroke-width="7" stroke-linecap="round" fill="none"/>` +
    `<rect x="${x - 16}" y="${y - 26}" width="32" height="26" rx="3" fill="#e6e9ef" ${ink(3.5)}/>` +
    `<rect x="${x - 16}" y="${y - 18}" width="32" height="9" fill="${label}"/>` +
    `<rect x="${x - 16}" y="${y - 26}" width="32" height="26" rx="3" fill="none" ${ink(3.5)}/>`
  );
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
  const band = `${top.join(" ")} L${r1(x1 + 6)} ${r1(y1 + 30)} L${r1(x0 + 6)} ${r1(y0 + 30)} Z`;
  const rail = `M${r1(x0 + dx * 0.5)} ${r1(y0 - 50)} L${r1(x1 + dx * 0.5)} ${r1(y1 - 50)}`;
  const posts: string[] = [];
  for (let k = 0; k <= steps; k += 3) posts.push(`M${r1(x0 + dx * (k + 0.5))} ${r1(y0 + dy * (k + 1))} L${r1(x0 + dx * (k + 0.5))} ${r1(y0 + dy * k - 50 + dy * 0.5)}`);
  return `<path d="${band}" fill="${CONCRETE}" ${ink(4.5)}/><path d="${posts.join(" ")}" stroke="${P.ink}" stroke-width="3.5"/><path d="${rail}" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="${rail}" stroke="${METAL}" stroke-width="2.5" stroke-linecap="round"/>`;
}

function casaLaje(c: Plaster, seed: number, clothes: string[]) {
  const W = 360;
  const H = 600;
  const o: string[] = [];
  o.push(clothesline(120, 300, 70, clothes));
  o.push(tank(30, 66));
  o.push(rebar(346, 122), rebar(14, 122, 22), rebar(250, 122, 18));
  o.push(slab(-6, 120, W + 12));
  o.push(bricks(10, 138, W - 20, 196, seed));
  o.push(`<rect x="196" y="186" width="96" height="72" fill="${DARK}" ${ink(4.5)}/><path d="M190 238 L298 200" stroke="${P.wood}" stroke-width="12" stroke-linecap="round"/><path d="M190 238 L298 200" stroke="${P.ink}" stroke-width="3" opacity="0.4"/>`);
  o.push(door(40, 230, 58, 104, P.wood));
  o.push(slab(-6, 330, W + 12, 16));
  o.push(plaster(0, 346, W, H - 346, c));
  o.push(windowBox(30, 400, 84, 60, c.trim, true, P.tomato));
  o.push(door(134, 482, 62, 118, "#5f7fae", true));
  o.push(`<rect x="216" y="540" width="26" height="34" rx="3" fill="${METAL}" ${ink(3)}/><circle cx="229" cy="554" r="6" fill="${P.white}" ${ink(2)}/>`);
  o.push(stair(W - 8, H - 4, 100, 340, 10));
  o.push(can(40, H, P.tomato, P.leaf), can(78, H, P.sky, P.leafDeep));
  return framed(W, H, o.join(""));
}

function casaEmpilhada(c1: Plaster, c2: Plaster, seed: number) {
  const W = 280;
  const H = 720;
  const o: string[] = [];
  o.push(bricks(24, 56, 132, 80, seed));
  o.push(`<rect x="60" y="76" width="40" height="34" fill="${GLASS}" ${ink(3.5)}/>`);
  o.push(slab(16, 44, 148, 14));
  o.push(tank(186, 92));
  o.push(`<path d="M252 134 L252 70 M238 82 L266 82 M242 96 L262 96" stroke="${P.ink}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  o.push(slab(-6, 134, W + 12));
  o.push(plaster(0, 152, W, 180, c2));
  o.push(windowBox(40, 196, 82, 70, c2.trim, false, P.bubblegum));
  o.push(`<rect x="160" y="208" width="72" height="40" rx="5" fill="#eef0f4" ${ink(4)}/><path d="M168 220 L224 220 M168 230 L224 230 M168 240 L224 240" stroke="${P.ink}" stroke-width="2" opacity="0.45"/><path d="M220 248 Q224 266 216 280" stroke="${P.ink}" stroke-width="2.5" fill="none"/>`);
  o.push(slab(-6, 330, W + 12, 16));
  o.push(plaster(0, 346, W, 178, c1));
  o.push(windowBox(90, 380, 96, 76, c1.trim, false, P.sun));
  o.push(`<rect x="70" y="440" width="136" height="12" fill="${METAL}" ${ink(3.5)}/>`);
  const bars: string[] = [];
  for (let bx = 76; bx < 206; bx += 13) bars.push(`M${bx} 452 L${bx} 490`);
  o.push(`<path d="${bars.join(" ")}" stroke="${P.ink}" stroke-width="3.5"/><rect x="66" y="488" width="144" height="10" rx="2" fill="${CONCRETE}" ${ink(3.5)}/>`);
  o.push(can(96, 486, P.mint, P.leaf), can(176, 486, P.tomato, P.leafDeep));
  o.push(slab(-6, 520, W + 12, 16));
  o.push(plaster(0, 536, W, H - 536, PLASTERS.amarelo));
  const stripes: string[] = [];
  for (let k = 0; k < 7; k += 1) stripes.push(`<path d="M${-4 + k * 41} 548 L${37 + k * 41} 548 L${37 + k * 41} 576 Q${16 + k * 41} 590 ${-4 + k * 41} 576 Z" fill="${k % 2 ? P.white : P.tomato}" ${ink(3.5)}/>`);
  o.push(stripes.join(""));
  o.push(`<rect x="30" y="596" width="220" height="124" fill="${DARK}" ${ink(4.5)}/>`);
  const slats: string[] = [];
  for (let sy = 602; sy < 650; sy += 9) slats.push(`M32 ${sy} L248 ${sy}`);
  o.push(`<rect x="30" y="596" width="220" height="56" fill="${METAL}" ${ink(4)}/><path d="${slats.join(" ")}" stroke="${P.ink}" stroke-width="2" opacity="0.4"/>`);
  o.push(`<rect x="40" y="672" width="200" height="14" fill="${P.wood}" ${ink(3.5)}/>`);
  ["#ef4f43", "#ffc83d", "#63d6c1", "#f06ba8", "#5cb9f0", "#ff8a3d"].forEach((col, i) => o.push(`<rect x="${52 + i * 30}" y="${652 + (i % 2) * 4}" width="14" height="${20 - (i % 2) * 4}" rx="3" fill="${col}" ${ink(2.5)}/>`));
  return framed(W, H, o.join(""));
}

function casaTerraco(c: Plaster, parapet: string, seed: number) {
  const W = 400;
  const H = 420;
  const rnd = seeded(seed);
  const o: string[] = [];
  o.push(`<path d="M300 112 L300 30" stroke="${P.ink}" stroke-width="5"/><path d="M236 40 Q300 0 364 40 Z" fill="${P.sun}" ${ink(4)}/><path d="M268 40 Q300 6 300 6 Q300 6 332 40 Z" fill="${P.tomato}" opacity="0.85"/><path d="M236 40 Q300 0 364 40 Z" fill="none" ${ink(4)}/>`);
  o.push(bricks(186, 44, 40, 70, seed + 1));
  o.push(`<rect x="180" y="36" width="52" height="12" fill="${CONCRETE}" ${ink(3.5)}/><path d="M206 30 Q196 14 210 2 Q222 -10 212 -24" stroke="${P.white}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.55"/>`);
  for (const [cx, col] of [[80, P.tomato], [128, P.white]] as const) o.push(`<path d="M${cx - 18} 110 L${cx - 16} 64 Q${cx} 56 ${cx + 16} 64 L${cx + 18} 110 Z" fill="${col}" ${ink(4)}/><path d="M${cx - 10} 72 L${cx - 10} 104 M${cx} 70 L${cx} 104 M${cx + 10} 72 L${cx + 10} 104" stroke="${P.ink}" stroke-width="2" opacity="0.3"/>`);
  o.push(`<rect x="-6" y="96" width="${W + 12}" height="40" fill="${parapet}" ${ink(5)}/>`);
  const dots: string[] = [];
  for (let i = 0; i < 6; i += 1) dots.push(`<circle cx="${r1(20 + rnd() * (W - 40))}" cy="${r1(106 + rnd() * 20)}" r="${r1(3 + rnd() * 3)}" fill="${P.white}" opacity="0.5"/>`);
  o.push(dots.join(""));
  o.push(slab(-6, 134, W + 12));
  o.push(plaster(0, 152, W, H - 152, c));
  o.push(windowBox(170, 236, 80, 64, c.trim, true, P.mint));
  o.push(windowBox(290, 236, 80, 64, c.trim, true));
  o.push(door(54, 296, 70, 124, P.wood));
  o.push(`<rect x="44" y="282" width="90" height="10" rx="2" fill="${c.trim}" ${ink(3)}/>`);
  o.push(`<rect x="150" y="196" width="26" height="18" rx="3" fill="${P.skyDeep}" ${ink(3)}/>`);
  o.push(can(160, H, P.sun, P.leaf), can(196, H, P.bubblegum, P.leafDeep), can(232, H, P.sky, P.leaf));
  return framed(W, H, o.join(""));
}

function muroBase(W: number, H: number, base: string, art: string) {
  return (
    `<rect x="0" y="22" width="${W}" height="${H - 22}" fill="${base}" ${ink(5)}/>` +
    art +
    `<path d="M0 22 L${W} 22" stroke="${P.ink}" stroke-width="5"/>` +
    `<rect x="-8" y="10" width="${W + 16}" height="18" rx="3" fill="${CONCRETE}" ${ink(5)}/>` +
    `<rect x="0" y="22" width="${W}" height="${H - 22}" fill="none" ${ink(5)}/>`
  );
}

function muroGrafite(base: string) {
  const W = 300;
  const H = 260;
  const art =
    `<path d="M24 210 Q20 120 80 112 Q130 104 140 150 Q170 96 220 120 Q270 140 260 210 Z" fill="${P.bubblegum}" ${ink(4)}/>` +
    `<path d="M44 200 Q50 150 86 142 Q118 136 124 170" fill="none" stroke="${P.white}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>` +
    `<circle cx="214" cy="162" r="30" fill="${P.sun}" ${ink(4)}/><circle cx="204" cy="156" r="4" fill="${P.ink}"/><circle cx="224" cy="156" r="4" fill="${P.ink}"/><path d="M202 172 Q214 182 226 172" stroke="${P.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<path d="M70 60 L78 80 L100 80 L82 92 L90 114 L70 100 L50 114 L58 92 L40 80 L62 80 Z" fill="${P.mint}" ${ink(4)}/>` +
    `<path d="M130 60 Q150 40 170 60 Q190 80 210 60 Q230 40 250 60" stroke="${P.skyDeep}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  return framed(W, H, muroBase(W, H, base, art));
}

function muroArcoIris(base: string) {
  const W = 300;
  const H = 260;
  const arcs = [
    [112, P.tomato],
    [92, P.sun],
    [72, P.mint],
    [52, P.sky],
  ] as const;
  let art = "";
  for (const [r, c] of arcs) art += `<path d="M${150 - r} 200 A${r} ${r} 0 0 1 ${150 + r} 200" fill="none" stroke="${P.ink}" stroke-width="24"/><path d="M${150 - r} 200 A${r} ${r} 0 0 1 ${150 + r} 200" fill="none" stroke="${c}" stroke-width="16"/>`;
  for (const cx of [38, 262]) art += `<path d="M${cx - 34} 214 Q${cx - 36} 190 ${cx - 14} 192 Q${cx - 8} 172 ${cx + 10} 182 Q${cx + 32} 178 ${cx + 34} 200 Q${cx + 40} 216 ${cx + 22} 218 L${cx - 22} 218 Q${cx - 38} 220 ${cx - 34} 214 Z" fill="${P.white}" ${ink(4)}/>`;
  for (const [fx, fy, c] of [[40, 70, P.bubblegum], [258, 64, P.tangerine], [150, 54, P.plum500]] as const) {
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      art += `<circle cx="${r1(fx + Math.cos(a) * 11)}" cy="${r1(fy + Math.sin(a) * 11)}" r="8" fill="${c}" ${ink(3)}/>`;
    }
    art += `<circle cx="${fx}" cy="${fy}" r="7" fill="${P.sun}" ${ink(3)}/>`;
  }
  return framed(W, H, muroBase(W, H, base, art));
}

function pipa() {
  const o: string[] = [];
  o.push(`<path d="M60 150 Q44 176 62 196 Q78 214 56 236" stroke="${P.ink}" stroke-width="3" fill="none"/>`);
  for (const [x, y, c] of [[52, 172, P.tomato], [64, 196, P.mint], [58, 220, P.sun]] as const) o.push(`<path d="M${x - 12} ${y - 7} L${x} ${y} L${x - 12} ${y + 7} Z M${x + 12} ${y - 7} L${x} ${y} L${x + 12} ${y + 7} Z" fill="${c}" ${ink(2.5)}/>`);
  o.push(`<path d="M60 0 L116 70 L60 150 L4 70 Z" fill="${P.lime}" ${ink(4.5)}/>`);
  o.push(`<path d="M60 0 L116 70 L60 70 Z" fill="${P.sun}"/><path d="M4 70 L60 70 L60 150 Z" fill="${P.sun}"/>`);
  o.push(`<path d="M60 0 L116 70 L60 150 L4 70 Z" fill="none" ${ink(4.5)}/><path d="M60 0 L60 150 M4 70 L116 70" stroke="${P.ink}" stroke-width="3"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 136 256" width="136" height="256">${o.join("")}</svg>`;
}


export function morroSheet(): Sheet {
  return {
    "casa-laje-amarela": casaLaje(PLASTERS.amarelo, 11, [P.tomato, P.sky, P.sun]),
    "casa-laje-rosa": casaLaje(PLASTERS.rosa, 12, [P.mint, P.white, P.bubblegum]),
    "casa-empilhada-a": casaEmpilhada(PLASTERS.rosa, PLASTERS.agua, 21),
    "casa-empilhada-b": casaEmpilhada(PLASTERS.ceu, PLASTERS.pessego, 22),
    "casa-terraco-lilas": casaTerraco(PLASTERS.lilas, "#f7a1c6", 31),
    "casa-terraco-agua": casaTerraco(PLASTERS.agua, "#ffd97a", 32),
    "muro-grafite-a": muroGrafite("#d9d1e3"),
    "muro-grafite-b": muroArcoIris("#e7d5b8"),
    "pipa-morro": pipa(),
  };
}
