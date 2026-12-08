import { framed, ink, P, seeded, type Sheet } from "./kit";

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

export function can(x: number, y: number, label: string, leaves: string) {
  return (
    `<path d="M${x - 12} ${y - 22} Q${x - 18} ${y - 44} ${x - 6} ${y - 50} M${x} ${y - 22} Q${x + 2} ${y - 50} ${x + 4} ${y - 56} M${x + 10} ${y - 22} Q${x + 20} ${y - 40} ${x + 14} ${y - 50}" stroke="${leaves}" stroke-width="7" stroke-linecap="round" fill="none"/>` +
    `<rect x="${x - 16}" y="${y - 26}" width="32" height="26" rx="3" fill="#e6e9ef" ${ink(3.5)}/>` +
    `<rect x="${x - 16}" y="${y - 18}" width="32" height="9" fill="${label}"/>` +
    `<rect x="${x - 16}" y="${y - 26}" width="32" height="26" rx="3" fill="none" ${ink(3.5)}/>`
  );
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
    "muro-grafite-a": muroGrafite("#d9d1e3"),
    "pipa-morro": pipa(),
  };
}
