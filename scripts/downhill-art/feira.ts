import { framed, ink, P, plain, r1, seeded, type Sheet } from "./kit";
import { DARK, GLASS, METAL, plaster, type Plaster } from "./morro";

type Shop = {
  c: Plaster;
  shutter: string;
  awning: [string, string];
  sign: string;
  icon: "tecidos" | "calcados" | "utilidades";
};

function archWindow(x: number, y: number, w: number, h: number, trim: string, shutter: string) {
  const r = w / 2;
  const arch = `M${x} ${y + h} L${x} ${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} L${x + w} ${y + h} Z`;
  const slats = (sx: number) => {
    const lines: string[] = [];
    for (let ly = y + r * 0.6; ly < y + h - 6; ly += 9) lines.push(`M${sx + 3} ${r1(ly)} L${sx + 15} ${r1(ly)}`);
    return `<rect x="${sx}" y="${r1(y + r * 0.4)}" width="18" height="${r1(h - r * 0.4)}" fill="${shutter}" ${ink(3.5)}/><path d="${lines.join(" ")}" stroke="${P.ink}" stroke-width="2" opacity="0.4"/>`;
  };
  return (
    slats(x - 22) +
    slats(x + w + 4) +
    `<path d="${arch}" fill="${trim}" stroke="${P.ink}" stroke-width="16" stroke-linejoin="round"/>` +
    `<path d="${arch}" fill="${trim}" stroke="${trim}" stroke-width="8" stroke-linejoin="round"/>` +
    `<path d="${arch}" fill="${GLASS}" ${ink(3.5)}/>` +
    `<path d="M${x + w / 2} ${y + 4} L${x + w / 2} ${y + h} M${x} ${y + r} L${x + w} ${y + r}" stroke="${P.ink}" stroke-width="3"/>` +
    `<path d="M${x + 8} ${y + h - 10} L${x + w * 0.38} ${y + r + 6}" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`
  );
}

function awning(x: number, y: number, w: number, colors: [string, string], h = 40) {
  const n = Math.round(w / 34);
  const sw = w / n;
  let o = "";
  for (let k = 0; k < n; k += 1) {
    const sx = x + k * sw;
    o += `<path d="M${r1(sx)} ${y} L${r1(sx + sw)} ${y} L${r1(sx + sw)} ${y + h - 10} Q${r1(sx + sw / 2)} ${y + h + 6} ${r1(sx)} ${y + h - 10} Z" fill="${colors[k % 2]}" ${ink(3.5)}/>`;
  }
  return o + `<rect x="${x - 6}" y="${y - 8}" width="${w + 12}" height="10" rx="3" fill="${colors[0]}" ${ink(3.5)}/>`;
}

function icon(kind: Shop["icon"], cx: number, cy: number) {
  if (kind === "tecidos")
    return `<circle cx="${cx - 18}" cy="${cy}" r="11" fill="${P.white}" ${ink(3)}/><circle cx="${cx - 18}" cy="${cy}" r="4" fill="${P.bubblegum}"/><path d="M${cx - 4} ${cy - 10} L${cx + 26} ${cy + 10} M${cx - 4} ${cy + 10} L${cx + 26} ${cy - 10}" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><circle cx="${cx + 28}" cy="${cy - 11}" r="5" fill="none" ${ink(3)}/><circle cx="${cx + 28}" cy="${cy + 11}" r="5" fill="none" ${ink(3)}/>`;
  if (kind === "calcados") return `<path d="M${cx - 26} ${cy - 10} L${cx - 10} ${cy - 10} L${cx - 6} ${cy} Q${cx + 22} ${cy - 2} ${cx + 26} ${cy + 10} L${cx - 26} ${cy + 10} Z" fill="${P.white}" ${ink(3)}/><path d="M${cx - 26} ${cy + 10} L${cx + 26} ${cy + 10}" stroke="${P.ink}" stroke-width="4"/>`;
  return `<path d="M${cx - 18} ${cy - 6} L${cx + 14} ${cy - 6} L${cx + 10} ${cy + 12} L${cx - 14} ${cy + 12} Z" fill="${P.white}" ${ink(3)}/><path d="M${cx + 14} ${cy - 2} Q${cx + 26} ${cy} ${cx + 18} ${cy + 8}" stroke="${P.ink}" stroke-width="3" fill="none"/><path d="M${cx - 18} ${cy - 2} L${cx - 28} ${cy - 8}" stroke="${P.ink}" stroke-width="3"/><rect x="${cx - 6}" y="${cy - 14}" width="8" height="8" rx="2" fill="${P.white}" ${ink(2.5)}/>`;
}

function vitrine(kind: Shop["icon"], x: number, y: number, w: number, h: number) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${GLASS}" ${ink(4)}/>`;
  const colors = [P.bubblegum, P.mint, P.sun, P.sky, P.tomato, P.plum300];
  if (kind === "tecidos") colors.forEach((c, i) => (o += `<rect x="${x + 10 + i * ((w - 20) / 6)}" y="${y + 24 + (i % 2) * 10}" width="${(w - 20) / 6 - 4}" height="${h - 34 - (i % 2) * 10}" rx="6" fill="${c}" ${ink(3)}/>`));
  else if (kind === "calcados")
    for (let row = 0; row < 3; row += 1) {
      o += `<path d="M${x + 6} ${y + 34 + row * 32} L${x + w - 6} ${y + 34 + row * 32}" stroke="${P.ink}" stroke-width="3"/>`;
      for (let k = 0; k < 3; k += 1) {
        const sx = x + 14 + k * ((w - 20) / 3);
        o += `<path d="M${sx} ${y + 34 + row * 32} L${sx} ${y + 22 + row * 32} L${sx + 10} ${y + 22 + row * 32} Q${sx + 30} ${y + 24 + row * 32} ${sx + 32} ${y + 34 + row * 32} Z" fill="${colors[(row * 3 + k) % 6]}" ${ink(2.5)}/>`;
      }
    }
  else
    for (let k = 0; k < 4; k += 1) {
      const px = x + 22 + k * ((w - 30) / 4);
      const py = y + h - 20 - (k % 2) * 36;
      o += `<ellipse cx="${px}" cy="${py}" rx="14" ry="11" fill="${colors[k]}" ${ink(3)}/><path d="M${px + 12} ${py - 4} L${px + 24} ${py - 10}" stroke="${P.ink}" stroke-width="3"/>`;
    }
  o += `<path d="M${x + 10} ${y + h - 14} L${x + w * 0.3} ${y + 10}" stroke="${P.white}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
  return o + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${ink(4)}/>`;
}

function sobradoComercial(s: Shop) {
  const W = 380;
  const H = 560;
  const o: string[] = [];
  o.push(`<path d="M120 84 Q190 22 260 84 Z" fill="${s.c.wall}" ${ink(5)}/><circle cx="190" cy="66" r="15" fill="${s.c.trim}" ${ink(4)}/>`);
  o.push(`<rect x="-4" y="80" width="${W + 8}" height="44" fill="${s.c.wall}" ${ink(5)}/>`);
  for (const [a, b] of [[16, 116], [264, 364]]) {
    o.push(`<rect x="${a}" y="88" width="${b - a}" height="26" fill="${s.c.shade}" ${ink(3)}/>`);
    for (let bx = a + 8; bx < b - 4; bx += 16) o.push(`<rect x="${bx}" y="91" width="8" height="20" rx="4" fill="${s.c.trim}" ${ink(2.5)}/>`);
  }
  o.push(`<rect x="-10" y="118" width="${W + 20}" height="12" rx="3" fill="${s.c.trim}" ${ink(4)}/>`);
  o.push(plaster(0, 130, W, 200, s.c));
  for (const wx of [44, 155, 266]) o.push(archWindow(wx, 166, 70, 118, s.c.trim, s.shutter));
  const rail: string[] = [];
  for (let rx = 150; rx < 232; rx += 10) rail.push(`M${rx} 284 L${rx} 306`);
  o.push(`<path d="${rail.join(" ")}" stroke="${P.ink}" stroke-width="3"/><rect x="142" y="280" width="96" height="8" fill="${METAL}" ${ink(3)}/><rect x="138" y="304" width="104" height="8" rx="2" fill="${s.c.trim}" ${ink(3)}/>`);
  o.push(`<rect x="-8" y="324" width="${W + 16}" height="14" rx="3" fill="${s.c.trim}" ${ink(4)}/>`);
  o.push(plaster(0, 338, W, H - 338, s.c));
  o.push(`<rect x="44" y="352" width="292" height="40" rx="6" fill="${s.sign}" ${ink(4)}/>${icon(s.icon, 190, 372)}`);
  o.push(`<rect x="30" y="436" width="320" height="${H - 436}" fill="${DARK}" ${ink(4)}/>`);
  o.push(vitrine(s.icon, 40, 446, 170, H - 446));
  o.push(`<rect x="226" y="446" width="110" height="${H - 446}" fill="${GLASS}" ${ink(4)}/><path d="M281 446 L281 ${H}" stroke="${P.ink}" stroke-width="3"/><path d="M266 500 L266 520 M296 500 L296 520" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M236 ${H - 14} L262 470" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`);
  o.push(awning(22, 404, 336, s.awning));
  return framed(W, H, o.join(""));
}

function farmacia() {
  const W = 300;
  const H = 440;
  const c: Plaster = { wall: "#e2f5f0", shade: "#c3e6dc", trim: P.white };
  const o: string[] = [];
  o.push(`<rect x="-4" y="70" width="${W + 8}" height="50" fill="${P.mintDeep}" ${ink(5)}/><path d="M0 108 L${W} 108" stroke="${P.white}" stroke-width="4"/>`);
  o.push(plaster(0, 120, W, H - 120, c));
  o.push(`<rect x="24" y="150" width="252" height="34" rx="6" fill="${P.mintDeep}" ${ink(4)}/><path d="M144 158 L156 158 L156 162 L162 162 L162 172 L156 172 L156 176 L144 176 L144 172 L138 172 L138 162 L144 162 Z" fill="${P.white}"/>`);
  o.push(`<rect x="24" y="200" width="252" height="${H - 200}" fill="${GLASS}" ${ink(4.5)}/>`);
  const boxes = [P.tomato, P.sun, P.sky, P.bubblegum, P.white, P.mint];
  for (let row = 0; row < 2; row += 1) {
    o.push(`<path d="M34 ${246 + row * 46} L96 ${246 + row * 46} M204 ${246 + row * 46} L266 ${246 + row * 46}" stroke="${P.ink}" stroke-width="3"/>`);
    for (let k = 0; k < 3; k += 1) {
      o.push(`<rect x="${38 + k * 19}" y="${226 + row * 46}" width="15" height="20" rx="2" fill="${boxes[(row + k) % 6]}" ${ink(2)}/>`);
      o.push(`<rect x="${208 + k * 19}" y="${228 + row * 46}" width="15" height="18" rx="2" fill="${boxes[(row + k + 3) % 6]}" ${ink(2)}/>`);
    }
  }
  o.push(`<rect x="110" y="236" width="80" height="${H - 236}" fill="#cfeaf8" ${ink(4)}/><path d="M150 236 L150 ${H}" stroke="${P.ink}" stroke-width="3"/><path d="M118 ${H - 12} L142 260" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`);
  o.push(`<path d="M40 ${H - 10} L70 210" stroke="${P.white}" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`);
  o.push(`<path d="M276 40 L296 40" stroke="${P.ink}" stroke-width="6"/><path d="M286 40 L286 70" stroke="${P.ink}" stroke-width="5"/>`);
  o.push(`<path d="M246 -2 L270 -2 L270 22 L294 22 L294 46 L270 46 L270 70 L246 70 L246 46 L222 46 L222 22 L246 22 Z" fill="${P.lime}" ${ink(5)}/>`);
  o.push(`<path d="M252 4 L264 4 L264 28 L288 28 L288 40 L264 40 L264 64 L252 64 L252 40 L228 40 L228 28 L252 28 Z" fill="${P.white}" opacity="0.5"/>`);
  return framed(W, H, o.join(""));
}

function bazar(c: Plaster, aw: [string, string], sign: string) {
  const W = 340;
  const H = 420;
  const o: string[] = [];
  o.push(`<rect x="-4" y="56" width="${W + 8}" height="50" fill="${c.trim}" ${ink(5)}/>`);
  for (let k = 0; k < 9; k += 1) o.push(`<circle cx="${22 + k * 37}" cy="81" r="9" fill="${c.wall}" ${ink(3)}/>`);
  o.push(plaster(0, 106, W, H - 106, c));
  o.push(`<rect x="50" y="116" width="240" height="40" rx="6" fill="${sign}" ${ink(4)}/>${icon("utilidades", 170, 136)}`);
  o.push(`<rect x="18" y="200" width="304" height="${H - 200}" fill="${DARK}" ${ink(4.5)}/>`);
  o.push(`<path d="M24 214 L316 214" stroke="${P.ink}" stroke-width="3"/>`);
  const buckets = [P.tomato, P.sky, P.sun, P.mint, P.bubblegum];
  buckets.forEach((col, i) => {
    const bx = 60 + i * 52;
    o.push(`<path d="M${bx} 214 L${bx} 226" stroke="${P.ink}" stroke-width="2.5"/><path d="M${bx - 18} 226 L${bx + 18} 226 L${bx + 13} 262 L${bx - 13} 262 Z" fill="${col}" ${ink(3.5)}/><path d="M${bx - 16} 230 Q${bx} 216 ${bx + 16} 230" stroke="${P.ink}" stroke-width="2.5" fill="none"/>`);
  });
  for (let k = 0; k < 3; k += 1) {
    const bx = 34 + k * 16;
    o.push(`<path d="M${bx} ${H - 6} L${bx + 22} 290" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${bx} ${H - 6} L${bx + 22} 290" stroke="${P.wood}" stroke-width="3.5" stroke-linecap="round"/><path d="M${bx - 12} ${H} L${bx + 8} ${H} L${bx + 4} ${H - 30} L${bx - 6} ${H - 30} Z" fill="${P.sun}" ${ink(3)}/>`);
  }
  for (let k = 0; k < 4; k += 1) o.push(`<path d="M244 ${H - k * 22} L304 ${H - k * 22} L300 ${H - 16 - k * 22} L248 ${H - 16 - k * 22} Z" fill="${P.tomato}" ${ink(3)}/><path d="M252 ${H - 16 - k * 22} L250 ${H - 50 - k * 22} L298 ${H - 50 - k * 22} L296 ${H - 16 - k * 22}" fill="none" ${ink(3)}/>`);
  o.push(`<rect x="112" y="290" width="104" height="80" rx="4" fill="${P.wood}" ${ink(3.5)}/>`);
  const flops = [P.sky, P.bubblegum, P.lime, P.sun, P.tangerine, P.mint];
  flops.forEach((col, i) => {
    const fx = 126 + (i % 3) * 32;
    const fy = 302 + Math.floor(i / 3) * 34;
    o.push(`<rect x="${fx}" y="${fy}" width="10" height="24" rx="5" fill="${col}" ${ink(2.5)}/><rect x="${fx + 12}" y="${fy}" width="10" height="24" rx="5" fill="${col}" ${ink(2.5)}/>`);
  });
  o.push(`<circle cx="160" cy="394" r="14" fill="${P.tomato}" ${ink(3)}/><circle cx="186" cy="398" r="12" fill="${P.sky}" ${ink(3)}/><circle cx="208" cy="396" r="13" fill="${P.sun}" ${ink(3)}/>`);
  o.push(awning(14, 168, 312, aw, 34));
  return framed(W, H, o.join(""));
}

function igreja() {
  const W = 520;
  const H = 780;
  const wall = P.paper;
  const trim = "#ffd97a";
  const trimDeep = "#e8b84a";
  const o: string[] = [];
  o.push(`<path d="M190 72 L260 4 L330 72 Z" fill="#5f7fae" ${ink(5)}/><path d="M260 4 L330 72 L296 72 Z" fill="#4a6893"/><path d="M190 72 L260 4 L330 72 Z" fill="none" ${ink(5)}/>`);
  o.push(`<path d="M260 4 L260 -40 M246 -26 L274 -26" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M260 4 L260 -40 M246 -26 L274 -26" stroke="${trim}" stroke-width="4" stroke-linecap="round"/>`);
  o.push(`<rect x="200" y="70" width="120" height="200" fill="${wall}" ${ink(5)}/><rect x="300" y="72" width="18" height="196" fill="#ecdfc4"/><rect x="200" y="70" width="120" height="200" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="194" y="66" width="132" height="14" rx="3" fill="${trim}" ${ink(4)}/>`);
  o.push(`<path d="M226 168 L226 118 A34 34 0 0 1 294 118 L294 168 Z" fill="${DARK}" ${ink(4)}/><path d="M246 126 Q260 100 274 126 L278 146 L242 146 Z" fill="${P.sun}" ${ink(3.5)}/><circle cx="260" cy="150" r="5" fill="${P.sunDeep}" ${ink(2.5)}/>`);
  o.push(`<circle cx="260" cy="214" r="28" fill="${P.white}" ${ink(5)}/><path d="M260 214 L260 196 M260 214 L274 220" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><circle cx="260" cy="214" r="3" fill="${P.ink}"/>`);
  o.push(`<path d="M50 340 L260 206 L470 340 Z" fill="${wall}" ${ink(5)}/><path d="M86 330 L260 220 L434 330" fill="none" stroke="${trim}" stroke-width="8" stroke-linejoin="round"/><path d="M50 340 L260 206 L470 340 Z" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="40" y="330" width="440" height="18" rx="3" fill="${trim}" ${ink(4.5)}/>`);
  o.push(`<rect x="60" y="346" width="400" height="384" fill="${wall}" ${ink(5)}/>`);
  for (const px of [60, 428]) o.push(`<rect x="${px}" y="346" width="32" height="384" fill="${trim}" ${ink(4)}/><rect x="${px + 22}" y="350" width="8" height="376" fill="${trimDeep}"/>`);
  o.push(`<rect x="60" y="346" width="400" height="384" fill="none" ${ink(5)}/>`);
  o.push(`<circle cx="260" cy="420" r="42" fill="${trim}" ${ink(5)}/><circle cx="260" cy="420" r="32" fill="${GLASS}" ${ink(3.5)}/>`);
  const petals = [P.sky, P.tomato, P.sun, P.mint, P.bubblegum, P.plum300];
  for (let k = 0; k < 6; k += 1) {
    const a0 = (k / 6) * Math.PI * 2;
    const a1 = ((k + 1) / 6) * Math.PI * 2;
    o.push(`<path d="M260 420 L${r1(260 + Math.cos(a0) * 30)} ${r1(420 + Math.sin(a0) * 30)} A30 30 0 0 1 ${r1(260 + Math.cos(a1) * 30)} ${r1(420 + Math.sin(a1) * 30)} Z" fill="${petals[k]}" stroke="${P.ink}" stroke-width="2.5"/>`);
  }
  o.push(`<circle cx="260" cy="420" r="9" fill="${P.white}" ${ink(3)}/>`);
  for (const wx of [118, 352]) o.push(`<path d="M${wx} 540 L${wx} 470 A25 25 0 0 1 ${wx + 50} 470 L${wx + 50} 540 Z" fill="${trim}" stroke="${P.ink}" stroke-width="15" stroke-linejoin="round"/><path d="M${wx} 540 L${wx} 470 A25 25 0 0 1 ${wx + 50} 470 L${wx + 50} 540 Z" fill="${GLASS}" ${ink(3.5)}/><path d="M${wx + 25} 446 L${wx + 25} 540" stroke="${P.ink}" stroke-width="3"/>`);
  o.push(`<path d="M196 730 L196 610 A64 64 0 0 1 324 610 L324 730 Z" fill="${trim}" stroke="${P.ink}" stroke-width="16" stroke-linejoin="round"/><path d="M196 730 L196 610 A64 64 0 0 1 324 610 L324 730 Z" fill="${P.wood}" ${ink(4)}/>`);
  o.push(`<path d="M260 548 L260 730" stroke="${P.ink}" stroke-width="4"/><rect x="212" y="628" width="36" height="84" rx="4" fill="none" stroke="${P.woodDark}" stroke-width="3"/><rect x="272" y="628" width="36" height="84" rx="4" fill="none" stroke="${P.woodDark}" stroke-width="3"/><circle cx="250" cy="676" r="4" fill="${P.sun}" ${ink(2)}/><circle cx="270" cy="676" r="4" fill="${P.sun}" ${ink(2)}/>`);
  o.push(`<rect x="100" y="730" width="320" height="16" fill="${P.cream2}" ${ink(4)}/><rect x="70" y="746" width="380" height="16" fill="${P.cream2}" ${ink(4)}/><rect x="40" y="762" width="440" height="18" fill="${P.cream2}" ${ink(4)}/>`);
  return framed(W, H, o.join(""));
}

const LINE = "#8173bd";

function downtown() {
  const rnd = seeded(1977);
  const TILE = 1600;
  const H = 360;
  const fills = ["#f3d4dc", "#f6e7b8", "#d6ecf7", "#cdeee2", "#e2d9f6", "#ffe0cc", "#f1e3d0"];
  const awnings = [["#f7a1c6", "#fff3e6"], ["#9fd0f0", "#ffffff"], ["#ffd36b", "#fff3e6"], ["#8fcfa6", "#ffffff"]];
  const o: string[] = [];
  const wrap = (x: number, w: number, draw: (x: number) => string) => draw(x) + (x < 0 ? draw(x + TILE) : "") + (x + w > TILE ? draw(x - TILE) : "");
  const market = { x0: 640, x1: 1000 };
  o.push(`<path d="M${market.x0 - 10} 236 Q${(market.x0 + market.x1) / 2} 118 ${market.x1 + 10} 236 Z" fill="#a9d3ec" stroke="${LINE}" stroke-width="3"/>`);
  for (let k = 1; k < 8; k += 1) {
    const x = market.x0 + (k * (market.x1 - market.x0)) / 8;
    const t = (x - market.x0) / (market.x1 - market.x0);
    const y = 236 - 2 * t * (1 - t) * 118;
    o.push(`<path d="M${r1(x)} ${r1(y)} L${r1(x)} 236" stroke="${LINE}" stroke-width="2" opacity="0.6"/>`);
  }
  o.push(`<rect x="${market.x0}" y="232" width="${market.x1 - market.x0}" height="${H - 232}" fill="#cdeee2" stroke="${LINE}" stroke-width="3"/>`);
  for (let k = 0; k < 5; k += 1) {
    const ax = market.x0 + 26 + k * 66;
    o.push(`<path d="M${ax} ${H} L${ax} 286 A24 24 0 0 1 ${ax + 48} 286 L${ax + 48} ${H} Z" fill="${k === 2 ? "#b8aae8" : "#eee8fb"}" stroke="${LINE}" stroke-width="2.5"/>`);
  }
  o.push(`<rect x="${market.x0 - 6}" y="226" width="${market.x1 - market.x0 + 12}" height="10" fill="#f6e7b8" stroke="${LINE}" stroke-width="2.5"/>`);
  const blocks: [number, number][] = [[-20, market.x0 - 14], [market.x1 + 14, TILE + 20]];
  for (const [b0, b1] of blocks) {
    for (let x = b0; x < b1 - 40; ) {
      const w = Math.min(b1 - x, 110 + Math.round(rnd() * 90));
      const h = 150 + Math.round(rnd() * 100);
      const y = H - h;
      const fill = fills[Math.floor(rnd() * fills.length)];
      const aw = awnings[Math.floor(rnd() * awnings.length)];
      const peak = rnd() < 0.5;
      const floors = h > 200 ? 3 : 2;
      o.push(
        wrap(x, w, (px) => {
          let s = `<rect x="${px}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${LINE}" stroke-width="3"/>`;
          s += peak ? `<path d="M${px + w * 0.3} ${y} Q${px + w / 2} ${y - 26} ${px + w * 0.7} ${y} Z" fill="${fill}" stroke="${LINE}" stroke-width="3"/>` : `<rect x="${px + w * 0.25}" y="${y - 14}" width="${w * 0.5}" height="14" fill="${fill}" stroke="${LINE}" stroke-width="3"/>`;
          s += `<rect x="${px - 4}" y="${y}" width="${w + 8}" height="9" fill="#fffaf0" stroke="${LINE}" stroke-width="2.5"/>`;
          const cols = Math.max(2, Math.floor(w / 42));
          for (let f = 0; f < floors - 1; f += 1) {
            for (let k = 0; k < cols; k += 1) {
              const wx = px + (k + 0.5) * (w / cols) - 9;
              const wy = y + 22 + f * 52;
              s += `<path d="M${r1(wx)} ${wy + 32} L${r1(wx)} ${wy + 9} A9 9 0 0 1 ${r1(wx + 18)} ${wy + 9} L${r1(wx + 18)} ${wy + 32} Z" fill="${(k + f) % 3 === 0 ? "#fff3c8" : "#eee8fb"}" stroke="${LINE}" stroke-width="2"/>`;
            }
          }
          const ay = H - 70;
          const n = Math.max(3, Math.round((w - 16) / 22));
          for (let k = 0; k < n; k += 1) s += `<rect x="${r1(px + 8 + (k * (w - 16)) / n)}" y="${ay}" width="${r1((w - 16) / n)}" height="16" fill="${aw[k % 2]}" stroke="${LINE}" stroke-width="1.5"/>`;
          s += `<rect x="${px + 14}" y="${ay - 22}" width="${w - 28}" height="14" rx="3" fill="${aw[0]}" stroke="${LINE}" stroke-width="2"/>`;
          s += `<rect x="${px + 16}" y="${ay + 22}" width="${w - 32}" height="${H - ay - 22}" fill="#b8aae8" stroke="${LINE}" stroke-width="2"/>`;
          return s;
        }),
      );
      x += w + 4;
    }
  }
  for (const tx of [470, 1180, 1460]) {
    o.push(`<path d="M${tx} ${H} Q${tx - 8} ${H - 90} ${tx + 6} ${H - 170}" stroke="${LINE}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${tx} ${H} Q${tx - 8} ${H - 90} ${tx + 6} ${H - 170}" stroke="#d9c3a5" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    for (const [dx, dy] of [[-58, 26], [-40, -10], [0, -26], [42, -12], [60, 24]]) o.push(`<path d="M${tx + 6} ${H - 170} Q${tx + 6 + dx * 0.5} ${H - 190 + dy * 0.4} ${tx + 6 + dx} ${H - 170 + dy}" stroke="#5fae7c" stroke-width="9" fill="none" stroke-linecap="round"/>`);
  }
  return plain(TILE, H, o.join(""));
}

export function feiraSheet(): Sheet {
  return {
    "sobrado-tecidos": sobradoComercial({ c: { wall: "#f7d0b0", shade: "#e8b48c", trim: P.white }, shutter: P.leaf, awning: [P.tomato, P.white], sign: P.skyDeep, icon: "tecidos" }),
    "sobrado-calcados": sobradoComercial({ c: { wall: "#c9dcf5", shade: "#a9c3e8", trim: P.cream }, shutter: P.skyDeep, awning: [P.sun, P.white], sign: P.tomato, icon: "calcados" }),
    "sobrado-utilidades": sobradoComercial({ c: { wall: "#f6e2a6", shade: "#e6cb82", trim: P.white }, shutter: P.tomato, awning: [P.mint, P.white], sign: P.plum600, icon: "utilidades" }),
    farmacia: farmacia(),
    "bazar-a": bazar({ wall: "#f3c6c9", shade: "#e0a7ac", trim: P.sun }, [P.sky, P.white], P.mintDeep),
    "bazar-b": bazar({ wall: "#d9cdf3", shade: "#bfb0e6", trim: P.mint }, [P.tomato, P.white], P.skyDeep),
    "igreja-matriz": igreja(),
    "bg-centro": downtown(),
  };
}
