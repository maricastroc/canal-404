import { draw, head, type Kid, type Pose, openMouth } from "./kids";
import { ADULT_LINE, framed, ink, KID_LINE, limb, P, plain, r1, seeded, thin, type Sheet } from "./kit";
import { ADULT_HEAD, stretchAdult } from "./stretch";
import { DARK, GLASS, plaster, type Plaster } from "./morro";

const KRAFT = "#d9a86c";
const KRAFT_DEEP = "#b9864a";
const BREAD = "#e8a25a";
const BREAD_DEEP = "#c47f3a";

function breadBag(x: number, y: number, s = 1) {
  const w = 38 * s;
  const h = 46 * s;
  return (
    `<path d="M${r1(x - w * 0.2)} ${r1(y - h * 0.45)} L${r1(x - w * 0.36)} ${r1(y - h * 0.95)} Q${r1(x - w * 0.28)} ${r1(y - h * 1.05)} ${r1(x - w * 0.18)} ${r1(y - h * 0.95)} L${r1(x - w * 0.04)} ${r1(y - h * 0.45)} Z" fill="${BREAD}" ${ink(3)}/>` +
    `<path d="M${r1(x + w * 0.06)} ${r1(y - h * 0.45)} L${r1(x + w * 0.2)} ${r1(y - h * 1.05)} Q${r1(x + w * 0.32)} ${r1(y - h * 1.1)} ${r1(x + w * 0.38)} ${r1(y - h * 0.98)} L${r1(x + w * 0.28)} ${r1(y - h * 0.45)} Z" fill="${BREAD}" ${ink(3)}/>` +
    `<path d="M${r1(x - w * 0.3)} ${r1(y - h * 0.8)} L${r1(x - w * 0.22)} ${r1(y - h * 0.76)} M${r1(x + w * 0.22)} ${r1(y - h * 0.86)} L${r1(x + w * 0.3)} ${r1(y - h * 0.82)}" stroke="${BREAD_DEEP}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<path d="M${r1(x - w / 2)} ${r1(y - h * 0.55)} L${r1(x + w / 2)} ${r1(y - h * 0.55)} L${r1(x + w * 0.44)} ${r1(y)} L${r1(x - w * 0.44)} ${r1(y)} Z" fill="${KRAFT}" ${ink(3.5)}/>` +
    `<path d="M${r1(x - w / 2)} ${r1(y - h * 0.55)} L${r1(x - w * 0.36)} ${r1(y - h * 0.46)} L${r1(x - w * 0.22)} ${r1(y - h * 0.55)} L${r1(x - w * 0.08)} ${r1(y - h * 0.46)} L${r1(x + w * 0.06)} ${r1(y - h * 0.55)} L${r1(x + w * 0.2)} ${r1(y - h * 0.46)} L${r1(x + w * 0.34)} ${r1(y - h * 0.55)}" fill="none" stroke="${KRAFT_DEEP}" stroke-width="2.5"/>`
  );
}

function roll(x: number, y: number, r = 9) {
  return `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r}" fill="${BREAD}" ${ink(3)}/><path d="M${x - r * 0.6} ${y - r * 0.2} Q${x} ${y - r * 0.7} ${x + r * 0.6} ${y - r * 0.2}" stroke="${BREAD_DEEP}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

function padaria() {
  const W = 420;
  const H = 430;
  const c: Plaster = { wall: "#f6e2a6", shade: "#e6cb82", trim: P.white };
  const o: string[] = [];
  o.push(`<rect x="-4" y="40" width="${W + 8}" height="78" fill="${P.tomato}" ${ink(5)}/><rect x="-4" y="40" width="${W + 8}" height="12" fill="${P.tomatoDeep}"/><rect x="-4" y="40" width="${W + 8}" height="78" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="110" y="52" width="200" height="56" rx="10" fill="${P.paper}" ${ink(4)}/>`);
  o.push(`<path d="M150 92 Q152 70 176 66 L250 64 Q272 66 270 86 Q260 96 240 94 L176 96 Q156 98 150 92 Z" fill="${BREAD}" ${ink(3.5)}/><path d="M178 72 L188 88 M202 70 L212 86 M226 70 L236 86 M248 70 L256 84" stroke="${BREAD_DEEP}" stroke-width="3" stroke-linecap="round"/>`);
  for (const sx of [132, 288]) o.push(`<path d="M${sx} 98 L${sx} 64 M${sx} 70 L${sx - 7} 64 M${sx} 70 L${sx + 7} 64 M${sx} 80 L${sx - 7} 74 M${sx} 80 L${sx + 7} 74 M${sx} 90 L${sx - 7} 84 M${sx} 90 L${sx + 7} 84" stroke="${P.sunDeep}" stroke-width="3" stroke-linecap="round" fill="none"/>`);
  o.push(`<circle cx="${W - 34}" cy="8" r="26" fill="${P.white}" ${ink(5)}/><path d="M${W - 34} 8 L${W - 34} 28 M${W - 34} 8 L${W - 48} -2" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><circle cx="${W - 34}" cy="8" r="3" fill="${P.ink}"/><path d="M${W - 34} 34 L${W - 34} 40" stroke="${P.ink}" stroke-width="5"/>`);
  o.push(plaster(0, 118, W, H - 118, c));
  const n = 12;
  for (let k = 0; k < n; k += 1) {
    const sx = 4 + (k * (W - 8)) / n;
    const sw = (W - 8) / n;
    o.push(`<path d="M${r1(sx)} 160 L${r1(sx + sw)} 160 L${r1(sx + sw)} 192 Q${r1(sx + sw / 2)} 206 ${r1(sx)} 192 Z" fill="${k % 2 ? P.cream : "#b06c3f"}" ${ink(3.5)}/>`);
  }
  o.push(`<rect x="-2" y="152" width="${W + 4}" height="10" rx="3" fill="#b06c3f" ${ink(3.5)}/>`);
  o.push(`<rect x="24" y="214" width="190" height="${H - 214}" fill="${DARK}" ${ink(4.5)}/>`);
  o.push(`<rect x="34" y="226" width="170" height="70" fill="#4a3d6e" ${ink(3)}/><path d="M34 262 L204 262" stroke="${P.ink}" stroke-width="3"/>`);
  for (let k = 0; k < 6; k += 1) o.push(roll(52 + k * 28, 250 - (k % 2) * 4, 8));
  for (let k = 0; k < 4; k += 1) o.push(`<path d="M${50 + k * 40} 290 L${50 + k * 40} 272 Q${64 + k * 40} 264 ${78 + k * 40} 272 L${78 + k * 40} 290 Z" fill="${[P.bubblegum, P.paper, P.sun, P.mint][k]}" ${ink(3)}/>`);
  o.push(`<rect x="30" y="${H - 104}" width="178" height="${104 - 2}" fill="${GLASS}" ${ink(4)}/><path d="M30 ${H - 70} L208 ${H - 70}" stroke="${P.ink}" stroke-width="3"/>`);
  for (let k = 0; k < 5; k += 1) o.push(roll(50 + k * 36, H - 84, 7));
  o.push(`<path d="M44 ${H - 46} Q60 ${H - 64} 76 ${H - 46} Z" fill="${P.paper}" ${ink(3)}/><path d="M96 ${H - 46} L96 ${H - 62} L130 ${H - 62} L130 ${H - 46} Z" fill="${P.bubblegum}" ${ink(3)}/><path d="M96 ${H - 62} Q113 ${H - 72} 130 ${H - 62}" fill="${P.white}" ${ink(3)}/><circle cx="160" cy="${H - 54}" r="10" fill="${P.wood}" ${ink(3)}/>`);
  o.push(`<path d="M40 ${H - 10} L70 ${H - 96}" stroke="${P.white}" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`);
  o.push(`<rect x="232" y="214" width="164" height="${H - 214}" fill="${DARK}" ${ink(4.5)}/>`);
  o.push(`<rect x="244" y="300" width="140" height="${H - 300}" fill="#b06c3f" ${ink(4)}/><rect x="244" y="300" width="140" height="14" fill="${P.paper}" ${ink(3.5)}/>`);
  o.push(`<path d="M262 300 L262 286 Q274 280 286 286 L286 300 Z" fill="${P.white}" ${ink(3)}/><path d="M286 290 Q296 292 290 298" stroke="${P.ink}" stroke-width="3" fill="none"/><path d="M270 280 Q266 270 272 262 M278 280 Q274 268 282 258" stroke="${P.white}" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>`);
  o.push(`<rect x="312" y="232" width="64" height="52" rx="4" fill="#2f4a3a" stroke="${P.wood}" stroke-width="6"/><rect x="312" y="232" width="64" height="52" rx="4" fill="none" ${ink(3)}/>`);
  o.push(`<path d="M326 262 L326 252 Q334 248 342 252 L342 262 Z" fill="none" stroke="${P.white}" stroke-width="2.5"/><path d="M342 254 Q348 256 343 260" stroke="${P.white}" stroke-width="2" fill="none"/><ellipse cx="360" cy="258" rx="10" ry="6" fill="none" stroke="${P.white}" stroke-width="2.5"/>`);
  o.push(`<rect x="330" y="${H - 52}" width="78" height="50" rx="4" fill="${P.wood}" ${ink(3.5)}/><path d="M334 ${H - 36} L404 ${H - 36}" stroke="${P.woodDark}" stroke-width="2.5"/>`);
  for (let k = 0; k < 3; k += 1) o.push(`<rect x="${338 + k * 22}" y="${H - 72}" width="16" height="22" rx="4" fill="${P.white}" ${ink(2.5)}/><rect x="${338 + k * 22}" y="${H - 66}" width="16" height="6" fill="${P.sky}"/>`);
  return framed(W, H, o.join(""));
}

const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const brows = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const ADULT = { x: -64, y: -64, w: 348, h: 316 };
const adultSvg = (body: string) => stretchAdult(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ADULT.x} ${ADULT.y} ${ADULT.w} ${ADULT.h}" width="${ADULT.w}" height="${ADULT.h}">${body}</svg>`);
const headAt = (k: Kid, pose: Pose) => `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`;

const BAKER_SKIN = P.skinLight;
const bakerHead: Kid = {
  skin: BAKER_SKIN,
  skinShade: P.skinLightShade,
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: P.white,
  socks: P.white,
  shoes: P.ink,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M56 30 Q46 2 66 -2 Q70 -22 92 -18 Q112 -24 116 -4 Q130 0 116 30 Z" fill="${P.white}" ${ink(5)}/>` +
    `<path d="M74 -6 Q76 8 74 22 M96 -10 Q98 6 96 22" stroke="${P.cream2}" stroke-width="4" fill="none"/>` +
    `<rect x="52" y="24" width="66" height="14" rx="5" fill="${P.white}" ${ink(4.5)}/>`,
  arms: () => "",
  brows: () => brows,
  mouth: (pose) => `<path d="M72 63 Q78 58 85 62 Q92 58 98 63 Q92 68 85 65 Q78 68 72 63 Z" fill="${P.woodDark}" ${ink(3)}/>` + (pose === "cheer" ? `<path d="M77 70 Q85 82 93 70 Z" fill="#7a2a33" ${ink(3.5)}/>` : `<path d="M79 72 Q85 76 91 71" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
};

function baguette(x0: number, y0: number, x1: number, y1: number) {
  const d = `M${x0} ${y0} L${x1} ${y1}`;
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  return `<path d="${d}" stroke="${P.ink}" stroke-width="20" stroke-linecap="round"/><path d="${d}" stroke="${BREAD}" stroke-width="12" stroke-linecap="round"/><path d="M${mx - 10} ${my - 2} L${mx - 4} ${my + 6} M${mx + 4} ${my - 8} L${mx + 10} ${my}" stroke="${BREAD_DEEP}" stroke-width="3" stroke-linecap="round"/>`;
}

function baker(pose: Pose) {
  const o: string[] = [];
  o.push(limb("M98 186 L96 232", P.plum700, 22), limb("M122 186 L124 232", P.plum700, 22));
  for (const x of [92, 128]) o.push(`<ellipse cx="${x}" cy="240" rx="17" ry="7" fill="${P.ink}"/><ellipse cx="${x - 4}" cy="237" rx="6" ry="2" fill="${P.white}" opacity="0.4"/>`);
  o.push(`<path d="M80 170 L140 170 L144 196 L114 198 L110 188 L106 198 L76 196 Z" fill="${P.plum700}" ${ink(5)}/>`);
  if (pose === "cheer") o.push(limb("M140 112 Q164 86 160 48", BAKER_SKIN, 22), baguette(150, 70, 186, 14), `<circle cx="160" cy="46" r="10" fill="${BAKER_SKIN}" ${ink(4)}/>`);
  const torso = "M78 104 Q110 96 142 104 Q156 140 148 176 Q110 186 72 176 Q64 140 78 104 Z";
  o.push(`<path d="${torso}" fill="${P.skyPale}" ${ink(5)}/>`);
  o.push(`<path d="M84 106 L84 176 M98 102 L98 180 M112 100 L112 182 M126 102 L126 180 M140 106 L140 176" stroke="${P.sky}" stroke-width="5" opacity="0.8"/>`);
  o.push(`<path d="M92 116 Q110 110 128 116 L136 184 Q110 192 84 184 Z" fill="${P.white}" ${ink(4.5)}/><path d="M92 116 L84 104 M128 116 L136 104" stroke="${P.ink}" stroke-width="3"/>`);
  o.push(`<circle cx="102" cy="150" r="3" fill="${P.cream3}"/><circle cx="118" cy="162" r="2.5" fill="${P.cream3}"/><circle cx="108" cy="172" r="2" fill="${P.cream3}"/>`);
  o.push(`<path d="${torso}" fill="none" ${ink(5)}/>`);
  if (pose === "cheer") {
    o.push(limb("M80 112 Q66 140 74 168", BAKER_SKIN, 22), `<circle cx="74" cy="170" r="10" fill="${BAKER_SKIN}" ${ink(4)}/>`);
  } else {
    o.push(limb("M80 112 Q70 134 88 144", BAKER_SKIN, 22), limb("M140 112 Q150 134 132 144", BAKER_SKIN, 22));
    o.push(`<rect x="66" y="136" width="88" height="12" rx="4" fill="${P.wood}" ${ink(4)}/>`);
    for (let k = 0; k < 4; k += 1) o.push(roll(80 + k * 20, 128 - (k % 2) * 4, 8));
    o.push(`<circle cx="88" cy="146" r="9" fill="${BAKER_SKIN}" ${ink(4)}/><circle cx="132" cy="146" r="9" fill="${BAKER_SKIN}" ${ink(4)}/>`);
  }
  o.push(limb("M110 88 L110 100", BAKER_SKIN, 23));
  o.push(headAt(bakerHead, pose));
  return adultSvg(o.join(""));
}

const LADY_SKIN = P.skinTan;
const ladyHead: Kid = {
  skin: LADY_SKIN,
  skinShade: P.skinTanShade,
  shirt: P.sun,
  shirtShade: P.sunDeep,
  shorts: P.white,
  socks: P.white,
  shoes: P.tomato,
  number: "",
  legs: "relaxed",
  hairBack: `<circle cx="85" cy="12" r="16" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M50 54 Q42 14 85 14 Q128 14 120 54 Q114 34 96 30 Q80 38 62 36 Q54 40 50 54 Z" fill="${P.plum900}" ${ink(5)}/><path d="M72 4 Q85 -6 98 4" stroke="${P.bubblegum}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  arms: () => "",
  brows: () => brows,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function lady(pose: Pose) {
  const o: string[] = [];
  o.push(limb("M100 196 L98 234", LADY_SKIN, 21), limb("M120 196 L122 234", LADY_SKIN, 21));
  for (const x of [94, 126]) o.push(`<path d="M${x - 16} 244 L${x - 14} 234 L${x + 12} 234 Q${x + 20} 238 ${x + 18} 244 Z" fill="${P.tomato}" ${ink(4)}/>`);
  o.push(`<path d="M82 160 L138 160 L152 204 Q110 214 68 204 Z" fill="${P.skyDeep}" ${ink(5)}/><path d="M96 166 L90 204 M118 166 L122 206 M138 170 L142 202" stroke="${P.sky}" stroke-width="4" opacity="0.6"/>`);
  if (pose === "cheer") o.push(limb("M84 112 Q62 84 66 40", LADY_SKIN, 20), `<circle cx="66" cy="38" r="10" fill="${LADY_SKIN}" ${ink(4)}/>`);
  else o.push(limb("M84 112 Q70 138 76 164", LADY_SKIN, 20));
  const top = "M84 102 Q110 94 136 102 Q144 130 140 164 Q110 172 80 164 Q76 130 84 102 Z";
  o.push(`<path d="${top}" fill="${P.sun}" ${ink(5)}/><path d="M118 104 Q134 120 134 160 L140 162 Q144 130 136 102 Z" fill="${P.sunDeep}"/><path d="${top}" fill="none" ${ink(5)}/>`);
  o.push(`<path d="M98 102 Q110 116 122 102" fill="${LADY_SKIN}" ${ink(3.5)}/>`);
  o.push(`<path d="M150 150 L170 150 L176 196 L144 196 Z" fill="${P.paper}" ${ink(3.5)}/><path d="M150 162 L170 162 M150 172 L170 172 M150 182 L166 182" stroke="${P.ink}" stroke-width="2" opacity="0.4"/>`);
  o.push(limb("M136 112 Q156 124 150 146", LADY_SKIN, 20));
  if (pose !== "cheer") o.push(breadBag(78, 196, 1), `<circle cx="76" cy="166" r="10" fill="${LADY_SKIN}" ${ink(4)}/>`);
  else o.push(breadBag(150, 214, 0.9));
  o.push(`<circle cx="150" cy="148" r="10" fill="${LADY_SKIN}" ${ink(4)}/>`);
  o.push(limb("M110 88 L110 100", LADY_SKIN, 22));
  o.push(headAt(ladyHead, pose));
  return adultSvg(o.join(""));
}

const BOY_SKIN = P.skinBrown;
const breadBoy: Kid = {
  skin: BOY_SKIN,
  skinShade: "#8f5534",
  shirt: P.mint,
  shirtShade: P.mintDeep,
  shorts: P.skyDeep,
  socks: BOY_SKIN,
  shoes: P.sky,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairFront: () => `<path d="M50 50 Q46 14 85 14 Q124 14 120 50 Q110 30 85 30 Q60 30 50 50 Z" fill="${P.plum900}" ${ink(5)}/><path d="M66 22 L72 30 M84 18 L86 28 M100 20 L98 30" stroke="${P.plum700}" stroke-width="3" stroke-linecap="round"/>`,
  arms: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q50 72 46 46", BOY_SKIN, 18) + `<circle cx="46" cy="44" r="8" fill="${BOY_SKIN}" ${ink(4)}/>` + limb("M106 98 Q124 84 128 62", BOY_SKIN, 18) + breadBag(128, 70, 0.9) + `<circle cx="128" cy="62" r="8" fill="${BOY_SKIN}" ${ink(4)}/>`
      : breadBag(86, 134, 1.05) + limb("M64 98 Q58 116 72 122", BOY_SKIN, 18) + limb("M106 98 Q112 116 100 122", BOY_SKIN, 18) + `<circle cx="72" cy="122" r="8" fill="${BOY_SKIN}" ${ink(4)}/><circle cx="100" cy="122" r="8" fill="${BOY_SKIN}" ${ink(4)}/>`,
  brows: () => brows,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

const LINE = "#8173bd";

function wrapTile(x: number, w: number, tile: number, drawAt: (x: number) => string) {
  return drawAt(x) + (x < 0 ? drawAt(x + tile) : "") + (x + w > tile ? drawAt(x - tile) : "");
}

function bairro() {
  const rnd = seeded(1985);
  const TILE = 1600;
  const H = 420;
  const o: string[] = [];
  const ridge = (base: number, amp: number, ph: number) => Array.from({ length: 41 }, (_, i) => `L${i * 40} ${r1(base + Math.sin((i / 40) * Math.PI * 2 + ph) * amp + Math.sin((i / 40) * Math.PI * 6 + ph * 2) * amp * 0.3)}`).join(" ");
  o.push(`<path d="M0 ${H} ${ridge(178, 18, 0.6)} L${TILE} ${H} Z" fill="#cfe6cf"/>`);
  o.push(`<path d="M0 ${H} ${ridge(236, 22, 2.2)} L${TILE} ${H} Z" fill="#bcdfc0"/>`);
  const tower = 1120;
  o.push(`<path d="M${tower - 18} 232 L${tower - 10} 160 M${tower + 18} 232 L${tower + 10} 160 M${tower - 16} 210 L${tower + 16} 210 M${tower - 14} 186 L${tower + 14} 186" stroke="#a9a3c9" stroke-width="3"/><rect x="${tower - 24}" y="124" width="48" height="38" rx="6" fill="#bcd6ee"/><path d="M${tower - 26} 126 Q${tower} 108 ${tower + 26} 126 Z" fill="#a9c3e8"/>`);
  for (let i = 0; i < 70; i += 1) {
    const x = rnd() * TILE;
    const band = rnd() < 0.5 ? 0 : 1;
    const base = band === 0 ? 196 + rnd() * 40 : 258 + rnd() * 120;
    const s = band === 0 ? 0.55 + rnd() * 0.2 : 0.8 + rnd() * 0.4;
    if (rnd() < 0.4) {
      const r = 10 * s + rnd() * 8 * s;
      o.push(wrapTile(x - r, r * 2, TILE, (px) => `<circle cx="${r1(px + r)}" cy="${r1(base - r * 0.8)}" r="${r1(r)}" fill="${rnd() < 0.5 ? "#9fd2a8" : "#8cc79a"}"/>`));
    } else {
      const w = (22 + rnd() * 18) * s;
      const h = (14 + rnd() * 8) * s;
      const wall = ["#f3e6d4", "#f7d9cf", "#e9e2f5", "#f6ecc4", "#dcefe6"][Math.floor(rnd() * 5)];
      const roof = ["#e8957a", "#e3866a", "#d97b62"][Math.floor(rnd() * 3)];
      o.push(wrapTile(x, w, TILE, (px) => `<rect x="${r1(px)}" y="${r1(base - h)}" width="${r1(w)}" height="${r1(h)}" fill="${wall}"/><path d="M${r1(px - 2 * s)} ${r1(base - h)} L${r1(px + w / 2)} ${r1(base - h - h * 0.6)} L${r1(px + w + 2 * s)} ${r1(base - h)} Z" fill="${roof}"/><rect x="${r1(px + w * 0.4)}" y="${r1(base - h * 0.6)}" width="${r1(4 * s)}" height="${r1(6 * s)}" fill="#cfc4e6"/>`));
    }
  }
  return plain(TILE, H, o.join(""));
}

function quintais() {
  const rnd = seeded(2025);
  const TILE = 1600;
  const H = 360;
  const o: string[] = [];
  const walls = ["#f3d4dc", "#f6e7b8", "#d6ecf7", "#cdeee2", "#e2d9f6", "#ffe0cc"];
  const items: { x: number; draw: (px: number) => string; w: number }[] = [];
  for (let x = -40; x < TILE; ) {
    const kind = rnd();
    if (kind < 0.28) {
      const r = 46 + rnd() * 20;
      const cx = x + r;
      const base = H - 40 - rnd() * 40;
      const mangoes = Array.from({ length: 5 }, () => [cx - r * 0.6 + rnd() * r * 1.2, base - r * 1.6 + rnd() * r * 1.1]);
      items.push({
        x,
        w: r * 2,
        draw: (px) => {
          const dx = px - x;
          let s = `<path d="M${r1(cx + dx)} ${H} L${r1(cx + dx)} ${r1(base - r * 0.6)}" stroke="${LINE}" stroke-width="12"/><path d="M${r1(cx + dx)} ${H} L${r1(cx + dx)} ${r1(base - r * 0.6)}" stroke="#c9a98a" stroke-width="7"/>`;
          s += `<circle cx="${r1(cx + dx - r * 0.45)}" cy="${r1(base - r * 1.05)}" r="${r1(r * 0.7)}" fill="#7fbf8a" stroke="${LINE}" stroke-width="3"/><circle cx="${r1(cx + dx + r * 0.45)}" cy="${r1(base - r * 1.1)}" r="${r1(r * 0.72)}" fill="#7fbf8a" stroke="${LINE}" stroke-width="3"/><circle cx="${r1(cx + dx)}" cy="${r1(base - r * 1.45)}" r="${r1(r * 0.75)}" fill="#8cc79a" stroke="${LINE}" stroke-width="3"/>`;
          for (const [mx, my] of mangoes) s += `<ellipse cx="${r1(mx + dx)}" cy="${r1(my)}" rx="5" ry="7" fill="#ffc65a" stroke="${LINE}" stroke-width="1.5"/>`;
          return s;
        },
      });
      x += r * 1.6;
    } else {
      const w = 130 + rnd() * 70;
      const h = 90 + rnd() * 60;
      const y = H - h;
      const wall = walls[Math.floor(rnd() * walls.length)];
      const clothes = rnd() < 0.35;
      const antenna = rnd() < 0.4;
      items.push({
        x,
        w,
        draw: (px) => {
          let s = `<rect x="${r1(px)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${wall}" stroke="${LINE}" stroke-width="3"/>`;
          s += `<path d="M${r1(px - 12)} ${r1(y + 4)} L${r1(px + w / 2)} ${r1(y - 46)} L${r1(px + w + 12)} ${r1(y + 4)} Z" fill="#e8957a" stroke="${LINE}" stroke-width="3"/>`;
          for (let k = 1; k < 4; k += 1) s += `<path d="M${r1(px - 12 + (k * (w / 2 + 12)) / 4)} ${r1(y + 4 - (k * 50) / 4)} L${r1(px + w + 12 - (k * (w / 2 + 12)) / 4)} ${r1(y + 4 - (k * 50) / 4)}" stroke="#d07a62" stroke-width="2" opacity="0.7"/>`;
          s += `<rect x="${r1(px + w * 0.2)}" y="${r1(y + 22)}" width="24" height="22" fill="#eee8fb" stroke="${LINE}" stroke-width="2"/><rect x="${r1(px + w * 0.62)}" y="${r1(y + 22)}" width="24" height="22" fill="#fff3c8" stroke="${LINE}" stroke-width="2"/>`;
          if (antenna) s += `<path d="M${r1(px + w * 0.5)} ${r1(y - 40)} L${r1(px + w * 0.5)} ${r1(y - 78)} M${r1(px + w * 0.5 - 12)} ${r1(y - 70)} L${r1(px + w * 0.5 + 12)} ${r1(y - 70)} M${r1(px + w * 0.5 - 8)} ${r1(y - 60)} L${r1(px + w * 0.5 + 8)} ${r1(y - 60)}" stroke="${LINE}" stroke-width="2.5"/>`;
          if (clothes) {
            s += `<path d="M${r1(px + 10)} ${r1(H - 40)} Q${r1(px + w / 2)} ${r1(H - 30)} ${r1(px + w - 10)} ${r1(H - 40)}" stroke="${LINE}" stroke-width="1.5" fill="none"/>`;
            ["#f7a1c6", "#9fd0f0", "#ffd36b", "#8fcfa6"].forEach((c, i) => (s += `<rect x="${r1(px + 22 + i * ((w - 40) / 4))}" y="${r1(H - 38)}" width="14" height="18" fill="${c}" stroke="${LINE}" stroke-width="1.5"/>`));
          }
          return s;
        },
      });
      x += w + 8 + rnd() * 20;
    }
  }
  for (const it of items) o.push(wrapTile(it.x, it.w, TILE, it.draw));
  return plain(TILE, H, o.join(""));
}

export function arlindoSheet(): Sheet {
  return {
    padaria: padaria(),
    "padeiro-idle": thin(baker("idle"), ADULT_LINE),
    "padeiro-cheer": thin(baker("cheer"), ADULT_LINE),
    "senhora-pao-idle": thin(lady("idle"), ADULT_LINE),
    "senhora-pao-cheer": thin(lady("cheer"), ADULT_LINE),
    "menino-pao-idle": thin(draw(breadBoy, "idle"), KID_LINE),
    "menino-pao-cheer": thin(draw(breadBoy, "cheer"), KID_LINE),
    "bg-bairro": bairro(),
    "bg-quintais": quintais(),
  };
}
