import { head as kidHead, openMouth, type Kid } from "./kids";
import { framed, ink, limb, P, r1, type Sheet } from "./kit";
import { ADULT_HEAD } from "./stretch";
import { adultIn, adultLegs, adultTorso, aHand, CROWD_LINE, FINISH_LINE, festaKid, kidFace, SEATED, seated, smile, thin, type Adult, type Festa } from "./junina";

const RED = "#e2453c";
const RED_DEEP = "#b8322c";
const GREEN = "#2f9e5b";
const GREEN_DEEP = "#1f6e40";
const GOLD = "#ffc93d";
const SNOW = "#f4f8ff";
const BROWN = "#8a5a33";

export const santaHat = `<path d="M50 34 Q58 2 92 0 Q128 0 146 40 L136 46 Q124 22 112 30 L120 34 Z" fill="${RED}" ${ink(4)}/><path d="M96 6 Q116 8 128 26" stroke="${RED_DEEP}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="44" y="24" width="82" height="17" rx="8.5" fill="${SNOW}" ${ink(4)}/><circle cx="142" cy="48" r="9" fill="${SNOW}" ${ink(3.5)}/>`;

export const antlers = `<path d="M60 30 Q85 14 110 30" stroke="${P.ink}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M60 30 Q85 14 110 30" stroke="${RED}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + [-1, 1].map((d) => {
  const x = 85 + d * 22;
  const path = `M${x} 22 Q${x + d * 6} 2 ${x + d * 14} -14 M${x + d * 5} 6 L${x + d * 20} 0 M${x + d * 10} -4 L${x + d * 4} -18`;
  return `<path d="${path}" stroke="${P.ink}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" stroke="${BROWN}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}).join("");

export const elfHat = `<path d="M50 34 Q64 -6 118 -20 Q104 8 120 34 Z" fill="${GREEN}" ${ink(4)}/><path d="M62 16 Q84 -2 108 -12" stroke="${GREEN_DEEP}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M46 26 L124 26 L124 40 L46 40 Z" fill="${RED}" ${ink(4)}/><path d="M50 26 L58 40 L66 26 L74 40 L82 26 L90 40 L98 26 L106 40 L114 26 L122 40" stroke="${SNOW}" stroke-width="3" fill="none"/><circle cx="120" cy="-20" r="7" fill="${GOLD}" ${ink(3)}/>`;

export const starBand = `<path d="M54 32 Q85 18 116 32" stroke="${P.ink}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M54 32 Q85 18 116 32" stroke="${GOLD}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M85 -10 L91 4 L106 4 L94 13 L98 28 L85 19 L72 28 L76 13 L64 4 L79 4 Z" fill="${GOLD}" ${ink(3)}/>`;

const torso = (skirt: boolean) => `M62 94 Q85 86 108 94 L${skirt ? 114 : 110} 148 L${skirt ? 56 : 60} 148 Z`;

const zigzag = (base: string, line: string, skirt = false) => (id: string) =>
  `<defs><clipPath id="${id}"><path d="${torso(skirt)}"/></clipPath></defs><path d="${torso(skirt)}" fill="${base}"/><g clip-path="url(#${id})"><path d="M50 118 L58 110 L66 118 L74 110 L82 118 L90 110 L98 118 L106 110 L114 118 L122 110" stroke="${line}" stroke-width="5" fill="none"/><path d="M50 128 L122 128" stroke="${line}" stroke-width="3"/></g>`;

const flakes = (base: string, skirt = false) => (id: string) =>
  `<defs><clipPath id="${id}"><path d="${torso(skirt)}"/></clipPath></defs><path d="${torso(skirt)}" fill="${base}"/><g clip-path="url(#${id})">` +
  [[72, 112], [96, 124], [80, 138], [100, 104]].map(([x, y]) => `<path d="M${x - 6} ${y} L${x + 6} ${y} M${x} ${y - 6} L${x} ${y + 6} M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x - 4} ${y + 4} L${x + 4} ${y - 4}" stroke="${SNOW}" stroke-width="2.5" stroke-linecap="round"/>`).join("") +
  `</g>`;

const XKIDS: Record<string, Festa> = {
  gorro: { ...SEATED.oculos, shirt: RED, shirtShade: RED_DEEP, shorts: "#3f5fa8", shirtArt: zigzag(RED, SNOW, SEATED.oculos.skirt), hairFront: (p) => SEATED.oculos.hairFront(p) + santaHat },
  rena: { ...SEATED.tiara, shirt: BROWN, shirtShade: "#6e4425", shorts: BROWN, shirtArt: flakes(BROWN, SEATED.tiara.skirt), hairFront: () => `<path d="M52 44 Q52 18 85 16 Q118 18 118 44 Q104 30 85 30 Q66 30 52 44 Z" fill="${P.plum900}" ${ink(4.5)}/>` + antlers },
  duende: { ...SEATED.lenco, shirt: GREEN, shirtShade: GREEN_DEEP, shorts: RED, shirtArt: zigzag(GREEN, GOLD, SEATED.lenco.skirt), hairFront: (p) => SEATED.lenco.hairFront(p).replace(/<path[^>]*fill="#ef4f43"[^>]*\/>/g, "") + elfHat },
  estrela: { ...SEATED.algodao, shirt: "#3f7fe0", shirtShade: "#2f62b4", shorts: "#3f7fe0", shirtArt: flakes("#3f7fe0", SEATED.algodao.skirt), hairFront: (p) => SEATED.algodao.hairFront(p) + starBand },
};

export const XMAS_KIDS = Object.keys(XKIDS);

const KID_SEAT: Record<string, Festa> = {
  ...XKIDS,
  vovo: { ...SEATED.vovo, hairFront: (p) => SEATED.vovo.hairFront(p) + santaHat },
  vovozinho: { ...SEATED.vovozinho, shirtArt: zigzag(GREEN, SNOW), shirt: GREEN, shirtShade: GREEN_DEEP, hairFront: () => `<path d="M50 50 Q48 36 58 32 Q60 44 56 52 Z M120 50 Q122 36 112 32 Q110 44 114 52 Z" fill="${P.white}" ${ink(3.5)}/>` + santaHat },
};

export const XMAS_SEATED = Object.keys(KID_SEAT);

const beard = `<path d="M54 52 Q54 104 85 110 Q116 104 116 52 Q108 74 85 74 Q62 74 54 52 Z" fill="${SNOW}" ${ink(3.5)}/><path d="M70 64 Q78 58 85 63 Q92 58 100 64 Q92 70 85 67 Q78 70 70 64 Z" fill="${SNOW}" ${ink(2.5)}/>`;

const noelHead: Kid = kidFace({
  skin: P.skinLight,
  skinShade: P.skinLightShade,
  hairFront: () => `<path d="M50 50 Q46 38 54 32 M120 50 Q124 38 116 32" stroke="${SNOW}" stroke-width="9" fill="none" stroke-linecap="round"/>` + santaHat,
  mouth: (p) => beard + (p === "cheer" ? `<ellipse cx="85" cy="76" rx="7" ry="6" fill="#7a2a33" ${ink(3)}/>` : `<path d="M78 74 Q85 79 92 74" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>`),
  brows: () => `<path d="M64 38 Q72 32 80 37 M90 37 Q98 32 106 38" fill="none" stroke="${SNOW}" stroke-width="6" stroke-linecap="round"/>`,
});

const noel: Adult = {
  head: noelHead,
  skin: P.skinLight,
  top: RED,
  topArt: () => `<rect x="70" y="96" width="80" height="90" fill="${RED}"/><path d="M110 98 L110 176" stroke="${SNOW}" stroke-width="10"/><rect x="70" y="150" width="80" height="14" fill="${P.ink}"/><rect x="101" y="148" width="18" height="18" fill="${GOLD}" ${ink(2.5)}/>`,
  bottom: RED,
  skirt: false,
  shoes: P.sky,
};

function noelLegs(stance: "a" | "b") {
  const [l, r] = stance === "a" ? [[98, 92], [122, 130]] : [[98, 104], [122, 118]];
  const flop = (x: number) => `<path d="M${x - 16} 246 L${x + 16} 246" stroke="${P.ink}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 15} 246 L${x + 15} 246" stroke="${P.sky}" stroke-width="5" stroke-linecap="round"/><path d="M${x} 236 L${x - 6} 244 M${x} 236 L${x + 6} 244" stroke="${P.tomato}" stroke-width="2.5"/>`;
  return (
    limb(`M${l[0]} 190 L${l[1]} 240`, P.skinLight, 22) +
    limb(`M${r[0]} 190 L${r[1]} 240`, P.skinLight, 22) +
    flop(l[1] - 2) +
    flop(r[1] + 2) +
    `<path d="M76 168 L144 168 L148 204 L114 206 L110 196 L106 206 L72 204 Z" fill="${RED}" ${ink(4.5)}/><path d="M74 198 L104 200 M116 200 L146 198" stroke="${SNOW}" stroke-width="5"/>`
  );
}

function sack(x: number, y: number) {
  return `<path d="M${x} ${y} Q${x - 40} ${y + 10} ${x - 44} ${y + 60} Q${x - 30} ${y + 92} ${x + 10} ${y + 84} Q${x + 34} ${y + 60} ${x + 18} ${y + 10} Z" fill="#c98b4a" ${ink(4)}/><path d="M${x - 6} ${y + 2} Q${x + 4} ${y - 8} ${x + 16} ${y + 4}" stroke="${P.ink}" stroke-width="4" fill="none"/><rect x="${x - 20}" y="${y - 22}" width="20" height="18" fill="${RED}" ${ink(2.5)}/><rect x="${x}" y="${y - 30}" width="18" height="26" fill="${GREEN}" ${ink(2.5)}/><rect x="${x - 12}" y="${y - 22}" width="4" height="18" fill="${GOLD}"/>`;
}

function papaiNoel(frame: "a" | "b") {
  const s = P.skinLight;
  const behind = sack(54, 116);
  const front =
    limb("M80 112 Q60 118 54 118", RED, 22) +
    aHand(54, 118, s) +
    (frame === "b" ? limb("M140 112 Q162 86 170 54", RED, 22) + aHand(172, 50, s) + `<path d="M182 34 L190 26 M188 50 L198 50" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round"/>` : limb("M140 112 Q160 132 166 156", RED, 22) + aHand(168, 160, s));
  return adultIn(behind + noelLegs(frame) + adultTorso(noel, `noel-${frame}`) + front + `<g transform="${ADULT_HEAD}">${kidHead(noelHead, frame === "b" ? "cheer" : "idle")}</g>`);
}


const vovoHead: Kid = kidFace({
  skin: P.skinBrown,
  skinShade: P.skinBrownShade,
  hairBack: `<circle cx="85" cy="12" r="15" fill="#d9d5e4" ${ink(4)}/>`,
  hairFront: () => `<path d="M51 52 Q46 16 85 16 Q124 16 119 52 Q112 30 85 30 Q58 30 51 52 Z" fill="#d9d5e4" ${ink(4.5)}/>`,
  mouth: (p) => `<circle cx="72.8" cy="49" r="10.5" fill="none" ${ink(3)}/><circle cx="97.2" cy="49" r="10.5" fill="none" ${ink(3)}/><path d="M83.3 48 L86.7 48" stroke="${P.ink}" stroke-width="3"/>` + (p === "cheer" ? openMouth : smile),
});

const vovoNoel: Adult = { head: vovoHead, skin: P.skinBrown, top: GREEN, topArt: () => [[90, 120], [126, 132], [100, 160], [132, 160], [84, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${RED}"/>`).join(""), bottom: RED_DEEP, skirt: true, shoes: P.woodDark };

function panetone(x: number, y: number) {
  return `<rect x="${x - 30}" y="${y - 34}" width="60" height="40" rx="4" fill="#2f62b4" ${ink(4)}/><path d="M${x - 30} ${y - 34} Q${x} ${y - 62} ${x + 30} ${y - 34} Z" fill="#d9a050" ${ink(4)}/><circle cx="${x - 10}" cy="${y - 44}" r="3" fill="${P.woodDeep}"/><circle cx="${x + 8}" cy="${y - 48}" r="3" fill="${RED}"/><rect x="${x - 30}" y="${y - 20}" width="60" height="8" fill="${GOLD}"/>`;
}


function vovoPanetone(frame: "a" | "b") {
  const s = P.skinBrown;
  const lift = frame === "b" ? -18 : 0;
  const front = limb(`M80 112 Q74 140 96 ${150 + lift}`, GREEN, 22) + limb(`M140 112 Q146 140 124 ${150 + lift}`, GREEN, 22) + panetone(110, 152 + lift) + aHand(94, 150 + lift, s) + aHand(126, 150 + lift, s);
  return adultIn(adultLegs(vovoNoel, frame === "a" ? "stand" : "b") + adultTorso(vovoNoel, `vovo-n-${frame}`) + front + `<g transform="${ADULT_HEAD}">${kidHead(vovoHead, frame === "b" ? "cheer" : "idle")}</g>`);
}

function petTree() {
  const W = 420;
  const H = 760;
  let o = `<rect x="${W / 2 - 26}" y="${H - 130}" width="52" height="130" fill="${P.woodDeep}" ${ink(4)}/><rect x="${W / 2 - 80}" y="${H - 30}" width="160" height="30" rx="6" fill="${RED}" ${ink(4)}/>`;
  const rows = 12;
  for (let r = 0; r < rows; r += 1) {
    const t = (r + 1) / rows;
    const y = 90 + t * (H - 190);
    const half = 24 + t * 170;
    const n = Math.max(1, Math.round((half * 2) / 30));
    for (let k = 0; k < n; k += 1) {
      const x = W / 2 - half + (k + 0.5) * ((half * 2) / n);
      const tint = (k + r) % 3 === 0 ? "#3fae6a" : (k + r) % 3 === 1 ? "#2f9e5b" : "#55c07a";
      o += `<rect x="${r1(x - 13)}" y="${r1(y - 46)}" width="26" height="50" rx="9" fill="${tint}" ${ink(3)}/><rect x="${r1(x - 6)}" y="${r1(y - 54)}" width="12" height="10" rx="2" fill="${(k + r) % 2 ? RED : P.white}" ${ink(2.5)}/><rect x="${r1(x - 9)}" y="${r1(y - 38)}" width="5" height="30" rx="2" fill="#ffffff" opacity="0.45"/>`;
    }
  }
  o += `<path d="M${W / 2} 12 L${W / 2 + 16} 46 L${W / 2 + 54} 48 L${W / 2 + 24} 72 L${W / 2 + 36} 108 L${W / 2} 86 L${W / 2 - 36} 108 L${W / 2 - 24} 72 L${W / 2 - 54} 48 L${W / 2 - 16} 46 Z" fill="${GOLD}" ${ink(5)}/>`;
  return framed(W, H, o);
}

export const PET_TREE = { w: 420, h: 760, scale: 0.72 } as const;

function mesaCeia() {
  const W = 560;
  const H = 170;
  let o = `<path d="M30 70 L30 ${H} M${W - 30} 70 L${W - 30} ${H} M150 70 L150 ${H} M${W - 150} 70 L${W - 150} ${H}" stroke="${P.ink}" stroke-width="14"/><path d="M30 70 L30 ${H} M${W - 30} 70 L${W - 30} ${H} M150 70 L150 ${H} M${W - 150} 70 L${W - 150} ${H}" stroke="${P.wood}" stroke-width="8"/>`;
  o += `<path d="M-6 64 L${W + 6} 64 L${W + 14} 118 Q${W * 0.75} 128 ${W / 2} 118 Q${W * 0.25} 128 -14 118 Z" fill="${P.white}" ${ink(4.5)}/>`;
  o += `<rect x="${W / 2 - 60}" y="64" width="120" height="60" fill="${RED}" ${ink(3)}/>`;
  o += `<ellipse cx="160" cy="56" rx="62" ry="14" fill="${P.steel}" ${ink(3.5)}/><path d="M112 54 Q118 14 160 12 Q204 14 208 54 Z" fill="#d48a3a" ${ink(4)}/><path d="M130 40 Q150 30 176 34" stroke="#f2b85a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M200 38 L216 22 M206 46 L222 34" stroke="${P.paper}" stroke-width="7" stroke-linecap="round"/>`;
  o += panetone(W / 2, 60);
  o += `<ellipse cx="400" cy="56" rx="48" ry="12" fill="${P.paper}" ${ink(3.5)}/>` + [376, 396, 416].map((x, i) => `<rect x="${x - 12}" y="${40 - i * 2}" width="26" height="14" rx="5" fill="#e8b86a" ${ink(2.5)}/>`).join("");
  o += `<path d="M470 58 Q470 30 490 22 Q510 30 510 58 Z" fill="#7a3f9a" ${ink(3)}/>` + [[482, 34], [494, 30], [500, 44], [486, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#9a5fc0" ${ink(2)}/>`).join("");
  for (const x of [60, 250, 330]) o += `<rect x="${x - 5}" y="22" width="10" height="38" fill="${P.white}" ${ink(2.5)}/><path d="M${x} 22 Q${x - 6} 10 ${x} 2 Q${x + 6} 10 ${x} 22 Z" fill="${GOLD}" ${ink(2)}/>`;
  return framed(W, H, o);
}

export const MESA = { w: 560, h: 170, top: 64 } as const;

function faixa() {
  const W = 620;
  const H = 520;
  let o = "";
  for (const x of [20, W - 20]) o += `<rect x="${x - 10}" y="40" width="20" height="${H - 40}" fill="${RED}" ${ink(4)}/>` + [70, 130, 190, 250, 310, 370, 430].map((y) => `<path d="M${x - 10} ${y} L${x + 10} ${y - 18}" stroke="${P.white}" stroke-width="7"/>`).join("") + `<circle cx="${x}" cy="34" r="16" fill="${GOLD}" ${ink(4)}/>`;
  o += `<path d="M30 70 Q${W / 2} 96 ${W - 30} 70 L${W - 30} 190 Q${W / 2} 214 30 190 Z" fill="${P.paper}" ${ink(5)}/>`;
  o += `<path d="M30 70 Q${W / 2} 96 ${W - 30} 70" stroke="${GREEN}" stroke-width="10" fill="none"/><path d="M30 190 Q${W / 2} 214 ${W - 30} 190" stroke="${GREEN}" stroke-width="10" fill="none"/>`;
  return framed(W, H, o);
}

export const FAIXA = { w: 620, h: 520, scale: 0.8, text: { x: 310, y: 136, w: 440, h: 80 } } as const;

export function natalGenteSheet(): Sheet {
  const out: Sheet = {};
  for (const [name, k] of Object.entries(XKIDS)) for (const pose of ["idle", "cheer"] as const) out[`kid-${name}-${pose}`] = thin(festaKid(`x-${name}`, k, pose), FINISH_LINE);
  for (const name of ["vovo", "vovozinho"] as const) for (const pose of ["idle", "cheer"] as const) out[`seat-${name}-${pose}`] = thin(seated(`x-${name}`, KID_SEAT[name], pose), CROWD_LINE);
  for (const frame of ["a", "b"] as const) {
    out[`noel-${frame}`] = papaiNoel(frame);
    out[`vovo-panetone-${frame}`] = vovoPanetone(frame);
  }
  out["arvore-pet"] = petTree();
  out["mesa-ceia"] = mesaCeia();
  out.faixa = faixa();
  return out;
}
