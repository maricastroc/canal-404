import { plain, r1, seeded, type Sheet } from "./kit";

const TILE = 1600;
const LIT = "#ffd36b";
const LAMP = "#fff2b8";
const LINE = "#8173bd";

function wrap(x: number, w: number, draw: (x: number) => string) {
  let out = draw(x);
  if (x < 0) out += draw(x + TILE);
  if (x + w > TILE) out += draw(x - TILE);
  return out;
}

function cityBelow() {
  const rnd = seeded(2004);
  const H = 420;
  const base: string[] = [];
  const lights: string[] = [];
  const ridge: string[] = [];
  for (let x = 0; x <= TILE; x += 40) ridge.push(`L${x} ${r1(150 + Math.sin((x / TILE) * Math.PI * 4) * 10 + Math.sin((x / TILE) * Math.PI * 2 + 1) * 8)}`);
  base.push(`<path d="M0 ${H} ${ridge.join(" ").replace(/^L/, "L")} L${TILE} ${H} Z" fill="#cbbfe3"/>`);
  base.push(`<path d="M0 ${H} L0 186 Q400 176 800 184 Q1200 192 ${TILE} 186 L${TILE} ${H} Z" fill="#ddd3ee"/>`);

  const avenue = (y0: number, amp: number, phase: number) => {
    const pts: [number, number][] = [];
    for (let x = -20; x <= TILE + 20; x += 20) pts.push([x, y0 + Math.sin((x / TILE) * Math.PI * 2 + phase) * amp]);
    base.push(`<path d="M${pts.map(([x, y]) => `${x} ${r1(y)}`).join(" L")}" fill="none" stroke="#f1ebf8" stroke-width="${y0 > 300 ? 9 : 6}" stroke-linecap="round"/>`);
    for (let i = 0; i < pts.length; i += 2) {
      const [x, y] = pts[i];
      if (x < 0 || x > TILE) continue;
      lights.push(`<circle cx="${x}" cy="${r1(y)}" r="${y0 > 300 ? 3 : 2.2}" fill="${LAMP}"/>`);
    }
  };
  avenue(232, 14, 0.4);
  avenue(318, 22, 2.1);

  const towers = [250, 292, 960, 1004, 1430];
  for (const tx of towers) {
    const w = 30 + Math.round(rnd() * 16);
    const h = 70 + Math.round(rnd() * 46);
    const y = 192 - h;
    base.push(`<rect x="${tx}" y="${y}" width="${w}" height="${h + 8}" fill="#c2b4ee"/><rect x="${tx + w - 7}" y="${y}" width="7" height="${h + 8}" fill="#b2a3e6"/>`);
    for (let wy = y + 8; wy < 186; wy += 12) {
      for (let wx = tx + 5; wx < tx + w - 8; wx += 9) {
        base.push(`<rect x="${wx}" y="${wy}" width="4" height="5" fill="#e6def8"/>`);
        if (rnd() < 0.55) lights.push(`<rect x="${wx}" y="${wy}" width="4" height="5" fill="${LIT}"/>`);
      }
    }
  }

  const cx = 724;
  base.push(`<rect x="${cx - 26}" y="166" width="52" height="30" fill="#a898dc"/><path d="M${cx - 30} 168 L${cx} 152 L${cx + 30} 168 Z" fill="#a898dc"/><rect x="${cx - 9}" y="124" width="18" height="44" fill="#a898dc"/><path d="M${cx - 11} 126 L${cx} 104 L${cx + 11} 126 Z" fill="#a898dc"/><path d="M${cx} 96 L${cx} 108 M${cx - 4} 100 L${cx + 4} 100" stroke="#8f7fc8" stroke-width="2.5"/><circle cx="${cx}" cy="140" r="5" fill="#eee8fb"/>`);
  lights.push(`<circle cx="${cx}" cy="140" r="5" fill="${LIT}"/><circle cx="${cx}" cy="140" r="11" fill="${LIT}" opacity="0.3"/><rect x="${cx - 5}" y="182" width="10" height="14" rx="5" fill="${LIT}"/>`);

  const fills = ["#efe2cf", "#f1d3d6", "#d8ebe4", "#dfd8f3", "#f3e7bd", "#e9dcf0"];
  const roofs = ["#e3a2a8", "#d99a9a", "#e8b49a"];
  for (let y = 196; y < H + 20; ) {
    const t = (y - 190) / (H - 190);
    const s = 0.38 + t * 0.9;
    for (let x = -30 + rnd() * 30; x < TILE + 10; ) {
      const w = (16 + rnd() * 22) * s;
      const h = (9 + rnd() * 10) * s;
      const fill = fills[Math.floor(rnd() * fills.length)];
      const roof = rnd() < 0.3 ? roofs[Math.floor(rnd() * roofs.length)] : null;
      const tank = !roof && rnd() < 0.25;
      const bx = x;
      const by = y - h;
      base.push(
        wrap(bx, w, (px) => {
          let o = `<rect x="${r1(px)}" y="${r1(by)}" width="${r1(w)}" height="${r1(h + 2)}" fill="${fill}"/>`;
          if (roof) o += `<path d="M${r1(px - 1)} ${r1(by)} L${r1(px + w / 2)} ${r1(by - h * 0.45)} L${r1(px + w + 1)} ${r1(by)} Z" fill="${roof}"/>`;
          if (tank) o += `<rect x="${r1(px + w * 0.6)}" y="${r1(by - 4 * s)}" width="${r1(6 * s)}" height="${r1(4 * s)}" fill="#9fd0f0"/>`;
          return o;
        }),
      );
      const windows = Math.max(1, Math.floor(w / (9 * s)));
      for (let k = 0; k < windows; k += 1) {
        const wx = bx + (k + 0.5) * (w / windows) - 1.5 * s;
        const wy = by + h * 0.35;
        base.push(wrap(wx, 3 * s, (px) => `<rect x="${r1(px)}" y="${r1(wy)}" width="${r1(3 * s)}" height="${r1(3.4 * s)}" fill="#cfc4e6"/>`));
        if (rnd() < 0.42) lights.push(wrap(wx, 3 * s, (px) => `<rect x="${r1(px)}" y="${r1(wy)}" width="${r1(3 * s)}" height="${r1(3.4 * s)}" fill="${LIT}"/>`));
      }
      x += w + (2 + rnd() * 8) * s;
    }
    y += 10 + t * 16;
  }
  return { base: plain(TILE, H, base.join("")), lights: plain(TILE, H, lights.join("")) };
}

function hillside() {
  const rnd = seeded(1984);
  const H = 360;
  const base: string[] = [];
  const lights: string[] = [];
  const plasters = ["#f3c6c9", "#bfe6dc", "#f6e2a6", "#d9cdf3", "#f7d9bf", "#c9dcf5"];
  const ground = (x: number, tier: number) => (tier === 0 ? 196 + Math.sin((x / TILE) * Math.PI * 2) * 14 : 300 + Math.sin((x / TILE) * Math.PI * 2 + 2) * 10);
  base.push(`<path d="M0 ${H} ${Array.from({ length: 41 }, (_, i) => `L${i * 40} ${r1(ground(i * 40, 0) + 6)}`).join(" ")} L${TILE} ${H} Z" fill="#cdb6e0"/>`);
  for (const tier of [0, 1]) {
    for (let x = -60 + rnd() * 40; x < TILE + 20; ) {
      const w = 74 + rnd() * 70;
      const h = (tier === 0 ? 64 : 76) + rnd() * 46;
      const g = Math.max(ground(x, tier), ground(x + w, tier));
      const y = g - h;
      const brick = rnd() < 0.38;
      const fill = brick ? "#d9967a" : plasters[Math.floor(rnd() * plasters.length)];
      const floors = h > 100 ? 2 : 1;
      const tank = rnd() < 0.55;
      const antenna = rnd() < 0.35;
      const clothes = rnd() < 0.25;
      const wins: [number, number][] = [];
      for (let f = 0; f < floors; f += 1) {
        const wy = y + 16 + f * (h / floors);
        const count = Math.max(1, Math.floor(w / 46));
        for (let k = 0; k < count; k += 1) wins.push([x + 12 + k * ((w - 24) / count) + ((w - 24) / count - 18) / 2, wy]);
      }
      const doorX = x + w * (0.2 + rnd() * 0.5);
      const draw = (px: number) => {
        const dx = px - x;
        let o = `<rect x="${r1(px)}" y="${r1(y)}" width="${r1(w)}" height="${r1(H - y)}" fill="${fill}" stroke="${LINE}" stroke-width="2.5"/>`;
        if (brick) for (let by = y + 10; by < g - 4; by += 12) o += `<path d="M${r1(px + 4)} ${r1(by)} L${r1(px + w - 4)} ${r1(by)}" stroke="#c07a5f" stroke-width="1.5" opacity="0.7"/>`;
        o += `<rect x="${r1(px - 4)}" y="${r1(y - 6)}" width="${r1(w + 8)}" height="8" fill="#ece6f7" stroke="${LINE}" stroke-width="2.5"/>`;
        if (tank) o += `<rect x="${r1(px + w - 40)}" y="${r1(y - 30)}" width="26" height="24" rx="5" fill="#8cc6ea" stroke="${LINE}" stroke-width="2.5"/>`;
        if (antenna) o += `<path d="M${r1(px + 20)} ${r1(y - 6)} L${r1(px + 20)} ${r1(y - 44)} M${r1(px + 10)} ${r1(y - 36)} L${r1(px + 30)} ${r1(y - 36)} M${r1(px + 13)} ${r1(y - 26)} L${r1(px + 27)} ${r1(y - 26)}" stroke="${LINE}" stroke-width="2.5" fill="none"/>`;
        if (clothes) {
          o += `<path d="M${r1(px + 6)} ${r1(y - 22)} Q${r1(px + w / 2)} ${r1(y - 12)} ${r1(px + w - 6)} ${r1(y - 22)}" stroke="${LINE}" stroke-width="1.5" fill="none"/>`;
          ["#ffc83d", "#f06ba8", "#5cb9f0"].forEach((c, i) => (o += `<rect x="${r1(px + 16 + i * 18)}" y="${r1(y - 19)}" width="10" height="12" fill="${c}" stroke="${LINE}" stroke-width="1.5"/>`));
        }
        for (const [wx, wy] of wins) o += `<rect x="${r1(wx + dx)}" y="${r1(wy)}" width="18" height="18" fill="#eee8fb" stroke="${LINE}" stroke-width="2"/>`;
        o += `<rect x="${r1(doorX + dx)}" y="${r1(g - 30)}" width="16" height="30" fill="#b8aae8" stroke="${LINE}" stroke-width="2"/>`;
        return o;
      };
      base.push(wrap(x, w, draw));
      for (const [wx, wy] of wins) if (rnd() < 0.62) lights.push(wrap(wx, 18, (px) => `<rect x="${r1(px)}" y="${r1(wy)}" width="18" height="18" fill="${LIT}"/><rect x="${r1(px - 5)}" y="${r1(wy - 5)}" width="28" height="28" rx="8" fill="${LIT}" opacity="0.22"/>`));
      if (rnd() < 0.3) {
        const lx = x + w + 6;
        base.push(wrap(lx, 4, (px) => `<path d="M${r1(px)} ${r1(g)} L${r1(px)} ${r1(g - 70)} L${r1(px + 12)} ${r1(g - 70)}" stroke="${LINE}" stroke-width="3" fill="none"/><circle cx="${r1(px + 12)}" cy="${r1(g - 66)}" r="4" fill="#eee8fb" stroke="${LINE}" stroke-width="2"/>`));
        lights.push(wrap(lx, 4, (px) => `<circle cx="${r1(px + 12)}" cy="${r1(g - 66)}" r="4" fill="${LAMP}"/><circle cx="${r1(px + 12)}" cy="${r1(g - 62)}" r="14" fill="${LAMP}" opacity="0.3"/>`));
      }
      x += w + 6 + rnd() * 30;
    }
    if (tier === 0) base.push(`<path d="M0 ${H} ${Array.from({ length: 41 }, (_, i) => `L${i * 40} ${r1(ground(i * 40, 1) + 4)}`).join(" ")} L${TILE} ${H} Z" fill="#c4abd8"/>`);
  }
  return { base: plain(TILE, H, base.join("")), lights: plain(TILE, H, lights.join("")) };
}

export function backdropSheet(): Sheet {
  const city = cityBelow();
  const hill = hillside();
  return {
    "bg-cidade": city.base,
    "bg-cidade-luzes": city.lights,
    "bg-encosta": hill.base,
    "bg-encosta-luzes": hill.lights,
  };
}
