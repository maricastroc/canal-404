import { plain, r1, seeded, type Sheet } from "./kit";

const LIT = "#ffd36b";
const LAMP = "#fff2b8";
const STAR = "#fff7d6";
const FESTA = ["#ff8a3d", "#ffd36b", "#63d6c1", "#f06ba8", "#9fd0f0"];

function wrapper(tile: number) {
  return (x: number, w: number, draw: (x: number) => string) => {
    let out = draw(x);
    if (x < 0) out += draw(x + tile);
    if (x + w > tile) out += draw(x - tile);
    return out;
  };
}

function morro() {
  const TILE = 1600;
  const H = 420;
  const wrap = wrapper(TILE);
  const rnd = seeded(2406);
  const base: string[] = [];
  const lights: string[] = [];
  for (let k = 0; k < 46; k += 1) {
    const x = rnd() * TILE;
    const y = 8 + rnd() * 120;
    const r = 1.2 + rnd() * 1.6;
    lights.push(rnd() < 0.2 ? `<path d="M${r1(x - r * 2.4)} ${r1(y)} L${r1(x + r * 2.4)} ${r1(y)} M${r1(x)} ${r1(y - r * 2.4)} L${r1(x)} ${r1(y + r * 2.4)}" stroke="${STAR}" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>` : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${STAR}" opacity="${r1(0.5 + rnd() * 0.4)}"/>`);
  }
  const ridge: string[] = [];
  for (let x = 0; x <= TILE; x += 40) ridge.push(`L${x} ${r1(166 + Math.sin((x / TILE) * Math.PI * 4) * 16 + Math.sin((x / TILE) * Math.PI * 2 + 0.6) * 12)}`);
  base.push(`<path d="M0 ${H} ${ridge.join(" ")} L${TILE} ${H} Z" fill="#c9bde2"/>`);
  base.push(`<path d="M0 ${H} L0 214 Q400 198 800 210 Q1200 222 ${TILE} 214 L${TILE} ${H} Z" fill="#dad0ec"/>`);
  const fills = ["#efe2cf", "#f1d3d6", "#d8ebe4", "#dfd8f3", "#f3e7bd", "#e9dcf0"];
  const roofs = ["#e3a2a8", "#d99a9a", "#e8b49a"];
  for (let y = 196; y < H + 20; ) {
    const t = (y - 190) / (H - 190);
    const s = 0.4 + t * 0.85;
    for (let x = -30 + rnd() * 40; x < TILE + 10; ) {
      const w = (16 + rnd() * 22) * s;
      const h = (9 + rnd() * 10) * s;
      const fill = fills[Math.floor(rnd() * fills.length)];
      const roof = rnd() < 0.4 ? roofs[Math.floor(rnd() * roofs.length)] : null;
      const by = y - h;
      base.push(
        wrap(x, w, (px) => {
          let o = `<rect x="${r1(px)}" y="${r1(by)}" width="${r1(w)}" height="${r1(h + 2)}" fill="${fill}"/>`;
          if (roof) o += `<path d="M${r1(px - 1)} ${r1(by)} L${r1(px + w / 2)} ${r1(by - h * 0.45)} L${r1(px + w + 1)} ${r1(by)} Z" fill="${roof}"/>`;
          return o;
        }),
      );
      const windows = Math.max(1, Math.floor(w / (9 * s)));
      for (let k = 0; k < windows; k += 1) {
        const wx = x + (k + 0.5) * (w / windows) - 1.5 * s;
        const wy = by + h * 0.35;
        if (rnd() < 0.62) lights.push(wrap(wx, 3 * s, (px) => `<rect x="${r1(px)}" y="${r1(wy)}" width="${r1(3 * s)}" height="${r1(3.6 * s)}" fill="${LIT}"/>`));
      }
      x += w + (4 + rnd() * 16) * s;
    }
    y += 16 + t * 26;
  }
  for (const [y0, amp, phase] of [[232, 10, 0.3], [300, 16, 2.2]] as const) {
    for (let x = 10; x < TILE; x += 22) {
      const y = y0 + Math.sin((x / TILE) * Math.PI * 4 + phase) * amp + Math.abs(Math.sin((x / 110) * Math.PI)) * 6;
      lights.push(`<circle cx="${x}" cy="${r1(y)}" r="2.4" fill="${FESTA[Math.floor(x / 22) % FESTA.length]}"/>`);
    }
  }
  return { base: plain(TILE, H, base.join("")), lights: plain(TILE, H, lights.join("")) };
}

function tree(x: number, ground: number, s: number) {
  const leaf = ["#c7dcbc", "#b8d1ad", "#d3e5c8"];
  return (
    `<rect x="${r1(x - 6 * s)}" y="${r1(ground - 60 * s)}" width="${r1(12 * s)}" height="${r1(60 * s)}" fill="#cdbba8"/>` +
    [[-30, -70, 34], [0, -92, 40], [30, -72, 34], [-12, -60, 30], [18, -56, 28]].map(([dx, dy, r], i) => `<circle cx="${r1(x + dx * s)}" cy="${r1(ground + dy * s)}" r="${r1(r * s)}" fill="${leaf[i % leaf.length]}"/>`).join("")
  );
}

function palm(x: number, ground: number, s: number) {
  let o = `<path d="M${x} ${ground} Q${r1(x + 10 * s)} ${r1(ground - 70 * s)} ${r1(x + 4 * s)} ${r1(ground - 140 * s)}" stroke="#cdbba8" stroke-width="${r1(9 * s)}" fill="none"/>`;
  const tx = x + 4 * s;
  const ty = ground - 140 * s;
  for (const a of [-160, -120, -60, -20, 200, 90]) {
    const rad = (a * Math.PI) / 180;
    o += `<path d="M${r1(tx)} ${r1(ty)} Q${r1(tx + Math.cos(rad) * 30 * s)} ${r1(ty + Math.sin(rad) * 30 * s - 14 * s)} ${r1(tx + Math.cos(rad) * 56 * s)} ${r1(ty + Math.sin(rad) * 56 * s + 10 * s)}" stroke="#bcd4b0" stroke-width="${r1(8 * s)}" fill="none" stroke-linecap="round"/>`;
  }
  return o;
}

function escola() {
  const TILE = 3200;
  const H = 360;
  const G = 312;
  const wrap = wrapper(TILE);
  const rnd = seeded(1906);
  const base: string[] = [];
  const lights: string[] = [];
  base.push(`<rect x="0" y="${G}" width="${TILE}" height="${H - G}" fill="#dcd2ee"/>`);
  const sx = 420;
  const sw = 820;
  base.push(`<rect x="${sx}" y="150" width="${sw}" height="${G - 150}" fill="#efe3c6"/>`);
  base.push(`<rect x="${sx}" y="${G - 40}" width="${sw}" height="40" fill="#c7d3ee"/>`);
  base.push(`<path d="M${sx - 16} 152 L${sx + 60} 108 L${sx + sw - 60} 108 L${sx + sw + 16} 152 Z" fill="#e3a2a8"/>`);
  base.push(`<rect x="${sx + sw / 2 - 70}" y="92" width="140" height="70" fill="#efe3c6"/><path d="M${sx + sw / 2 - 82} 94 L${sx + sw / 2} 58 L${sx + sw / 2 + 82} 94 Z" fill="#e3a2a8"/>`);
  base.push(`<circle cx="${sx + sw / 2}" cy="124" r="20" fill="#f7f1e2"/>`);
  lights.push(`<rect x="${sx}" y="150" width="${sw}" height="${G - 150}" fill="${LIT}" opacity="0.16"/><path d="M${sx - 16} 152 L${sx + 60} 108 L${sx + sw - 60} 108 L${sx + sw + 16} 152" stroke="${LAMP}" stroke-width="3" fill="none" opacity="0.55"/><path d="M${sx} 150 L${sx} ${G} M${sx + sw} 150 L${sx + sw} ${G}" stroke="${LAMP}" stroke-width="2.5" opacity="0.4"/>`);
  lights.push(`<circle cx="${sx + sw / 2}" cy="124" r="16" fill="${LAMP}"/><path d="M${sx + sw / 2} 124 L${sx + sw / 2} 112 M${sx + sw / 2} 124 L${sx + sw / 2 + 9} 128" stroke="#8a7f6a" stroke-width="2.5" stroke-linecap="round"/>`);
  for (let row = 0; row < 2; row += 1) {
    for (let k = 0; k < 11; k += 1) {
      const wx = sx + 34 + k * 72;
      const wy = 172 + row * 62;
      if (row === 1 && k === 5) continue;
      base.push(`<rect x="${wx}" y="${wy}" width="40" height="38" fill="#cfc6e6"/>`);
      if (rnd() < 0.55) lights.push(`<rect x="${wx}" y="${wy}" width="40" height="38" fill="${LIT}" opacity="0.92"/><path d="M${wx + 20} ${wy} L${wx + 20} ${wy + 38}" stroke="#e0a83a" stroke-width="2"/>`);
    }
  }
  base.push(`<rect x="${sx + sw / 2 - 30}" y="${G - 66}" width="60" height="66" fill="#b8a9dc"/>`);
  lights.push(`<rect x="${sx + sw / 2 - 26}" y="${G - 62}" width="52" height="62" fill="${LIT}" opacity="0.85"/>`);
  base.push(`<rect x="${sx - 60}" y="100" width="5" height="${G - 100}" fill="#cdbba8"/>`);
  lights.push(`<path d="M${sx - 55} 104 L${sx - 20} 110 L${sx - 55} 120 Z" fill="#63d6c1"/>`);
  for (const px of [1520, 1980]) {
    base.push(`<rect x="${px - 5}" y="70" width="10" height="${G - 70}" fill="#cfc6e6"/><rect x="${px - 30}" y="58" width="60" height="18" fill="#c2b4ee"/>`);
    lights.push(`<circle cx="${px}" cy="67" r="46" fill="${LAMP}" opacity="0.18"/><circle cx="${px}" cy="67" r="26" fill="${LAMP}" opacity="0.3"/>` + [-20, -7, 7, 20].map((d) => `<circle cx="${px + d}" cy="67" r="5.5" fill="${LAMP}"/>`).join(""));
  }
  base.push(`<path d="M1480 ${G} L1480 ${G - 70} L2020 ${G - 70} L2020 ${G}" stroke="#cfc6e6" stroke-width="4" fill="none"/>`);
  for (let x = 1500; x < 2020; x += 30) base.push(`<path d="M${x} ${G} L${x} ${G - 70}" stroke="#cfc6e6" stroke-width="2"/>`);
  for (const [x, s] of [[180, 1.1], [1340, 1], [2200, 1.2], [2540, 0.95], [3050, 1.05]] as const) base.push(wrap(x - 50 * s, 100 * s, (px) => tree(px + 50 * s, G, s)));
  for (const [x, s] of [[1280, 1], [2380, 1.1], [2860, 0.9]] as const) base.push(palm(x, G, s));
  const fills = ["#efe2cf", "#f1d3d6", "#d8ebe4", "#f3e7bd"];
  for (let x = 2620; x < 3020; ) {
    const w = 70 + rnd() * 50;
    const h = 60 + rnd() * 40;
    base.push(`<rect x="${r1(x)}" y="${r1(G - h)}" width="${r1(w)}" height="${r1(h)}" fill="${fills[Math.floor(rnd() * fills.length)]}"/><path d="M${r1(x - 6)} ${r1(G - h)} L${r1(x + w / 2)} ${r1(G - h - 26)} L${r1(x + w + 6)} ${r1(G - h)} Z" fill="#e8b49a"/>`);
    if (rnd() < 0.7) lights.push(`<rect x="${r1(x + w * 0.3)}" y="${r1(G - h * 0.7)}" width="${r1(w * 0.3)}" height="${r1(h * 0.3)}" fill="${LIT}"/>`);
    x += w + 16;
  }
  const swags = 8;
  for (let i = 0; i < swags; i += 1) {
    const x0 = (TILE / swags) * i;
    const x1 = x0 + TILE / swags;
    const y0 = 58 + (i % 2) * 14;
    for (let k = 1; k < 14; k += 1) {
      const t = k / 14;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + Math.sin(t * Math.PI) * 34;
      lights.push(`<path d="M${r1(x - 7)} ${r1(y)} L${r1(x + 7)} ${r1(y)} L${r1(x)} ${r1(y + 13)} Z" fill="${FESTA[(i + k) % FESTA.length]}" opacity="0.9"/>`);
    }
    lights.push(`<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${y0 + 68} ${x1} ${y0 + 14 * (((i + 1) % 2) - (i % 2))}" stroke="#8a7f6a" stroke-width="1.6" fill="none" opacity="0.7"/>`);
  }
  return { base: plain(TILE, H, base.join("")), lights: plain(TILE, H, lights.join("")) };
}

export function noiteSheet(): Sheet {
  const far = morro();
  const mid = escola();
  return { "bg-morro-noite": far.base, "bg-morro-luzes": far.lights, "bg-escola": mid.base, "bg-escola-luzes": mid.lights };
}
