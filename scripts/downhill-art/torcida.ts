import { head, legs, openMouth, torso, type Kid, type Pose } from "./kids";
import { framed, ink, KID_LINE, limb, P, thin, type Sheet } from "./kit";
import { stretchKid } from "./stretch";

export const FLAG_BOX = { x: -60, y: -140, w: 330, h: 336 };
const KID_VIEW = { x: -50, y: -50, w: 270, h: 246 };

const svgIn = (box: { x: number; y: number; w: number; h: number }, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${box.w}" height="${box.h}">${body}</svg>`;
const hand = (x: number, y: number, skin: string, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}" ${ink(4)}/>`;
const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const browsSoft = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;

const kid = (k: Kid, pose: Pose, behind: string, front: string, box = KID_VIEW, over = "") => stretchKid(svgIn(box, behind + legs(k) + torso(k) + front + head(k, pose) + over));

const shortHair = (color: string) => `<path d="M52 46 Q48 14 85 12 Q122 14 118 46 Q110 30 96 28 Q84 34 70 30 Q58 34 52 46 Z" fill="${color}" ${ink(5)}/>`;

const FLAG_SKIN = P.skinBrown;
const flagKid: Kid = {
  skin: FLAG_SKIN,
  skinShade: P.skinBrownShade,
  shirt: P.tomato,
  shirtShade: P.tomatoDeep,
  shorts: P.white,
  socks: P.tomato,
  shoes: P.plum900,
  number: "10",
  cleats: false,
  legs: "relaxed",
  hairFront: () => shortHair(P.plum900) + `<path d="M64 22 L70 28 M80 16 L84 24 M98 18 L96 26" stroke="${P.plum600}" stroke-width="3" stroke-linecap="round"/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function flagCloth(d: string, band: string, starX: number, starY: number) {
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 12 : 5;
    return `${(starX + Math.cos(a) * r).toFixed(1)},${(starY + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return `<path d="${d}" fill="${P.tomato}" ${ink(4.5)}/><path d="${band}" fill="none" stroke="${P.white}" stroke-width="12"/><path d="${d}" fill="none" ${ink(4.5)}/><polygon points="${star}" fill="${P.sun}" ${ink(2.5)}/>`;
}

function bandeira(pose: Pose) {
  const s = FLAG_SKIN;
  if (pose === "cheer") {
    const pole = `<path d="M128 170 L146 -128" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M128 170 L146 -128" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/>`;
    const cloth = flagCloth("M146 -126 Q180 -140 212 -122 Q240 -106 262 -118 L258 -52 Q236 -40 208 -56 Q178 -72 142 -60 Z", "M150 -70 Q200 -112 256 -100", 218, -90);
    const behind = cloth + pole + limb("M106 98 Q130 74 138 30", s, 18) + hand(138, 28, s);
    const front = limb("M64 98 Q96 116 132 100", s, 18) + hand(132, 98, s);
    return kid(flagKid, pose, behind, front, FLAG_BOX);
  }
  const pole = `<path d="M124 186 L124 -96" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M124 186 L124 -96" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/>`;
  const cloth = flagCloth("M124 -94 L176 -90 Q184 -50 170 -6 L124 -12 Z", "M128 -20 Q150 -56 172 -82", 150, -50);
  const behind = cloth + pole;
  const front = limb("M106 98 Q122 106 122 120", s, 18) + hand(122, 122, s) + limb("M64 98 Q90 86 118 70", s, 18) + hand(120, 70, s);
  return kid(flagKid, pose, behind, front, FLAG_BOX);
}

const DRUM_SKIN = P.skinLight;
const drumGirl: Kid = {
  skin: DRUM_SKIN,
  skinShade: P.skinLightShade,
  shirt: P.sun,
  shirtShade: P.sunDeep,
  shorts: P.plum700,
  socks: DRUM_SKIN,
  shoes: P.white,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairBack: `<path d="M114 30 Q148 30 150 66 Q140 88 126 76 Q138 54 116 46 Z" fill="${P.tangerineDeep}" ${ink(4)}/>`,
  hairFront: () => `<path d="M50 52 Q46 14 85 14 Q124 14 120 52 Q114 34 98 30 Q82 38 62 34 Q54 40 50 52 Z" fill="${P.tangerineDeep}" ${ink(5)}/><circle cx="118" cy="38" r="6" fill="${P.lime}" ${ink(3)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

const bucket = `<path d="M64 98 L118 136" stroke="${P.ink}" stroke-width="7"/><path d="M64 98 L118 136" stroke="${P.white}" stroke-width="3"/><path d="M54 120 L116 120 L110 166 L60 166 Z" fill="${P.sky}" ${ink(4.5)}/><ellipse cx="85" cy="120" rx="32" ry="7" fill="${P.skyPale}" ${ink(4)}/><path d="M58 140 L112 140" stroke="${P.skyDeep}" stroke-width="4"/>`;
const stick = (x0: number, y0: number, x1: number, y1: number) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.cream}" stroke-width="3.5" stroke-linecap="round"/>`;

function balde(pose: Pose) {
  const s = DRUM_SKIN;
  if (pose === "cheer") {
    const behind = limb("M64 98 Q42 70 40 30", s, 18) + stick(40, 30, 22, -6) + hand(40, 30, s) + limb("M106 98 Q128 70 130 30", s, 18) + stick(130, 30, 150, -6) + hand(130, 30, s) + `<path d="M8 -14 L-6 -22 M14 -26 L8 -40 M162 -26 L170 -40 M168 -12 L182 -20" stroke="${P.sun}" stroke-width="5" stroke-linecap="round"/>`;
    return kid(drumGirl, pose, behind, bucket);
  }
  const front = bucket + limb("M64 98 Q50 112 66 118", s, 18) + stick(66, 116, 96, 106) + hand(66, 118, s) + limb("M106 98 Q122 112 106 118", s, 18) + stick(106, 116, 78, 104) + hand(106, 118, s);
  return kid(drumGirl, pose, "", front);
}

const HORN_SKIN = P.skinDeep;
const hornKid: Kid = {
  skin: HORN_SKIN,
  skinShade: P.skinDeepShade,
  shirt: P.tomato,
  shirtShade: P.tomatoDeep,
  shorts: P.white,
  socks: P.tomato,
  shoes: P.lime,
  number: "7",
  cleats: false,
  legs: "relaxed",
  hairFront: () => `<path d="M54 40 Q56 14 85 12 Q114 14 116 40 Q100 30 85 30 Q70 30 54 40 Z" fill="${P.plum900}" ${ink(4.5)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? `<ellipse cx="85" cy="70" rx="5" ry="6" fill="#7a2a33" ${ink(3)}/>` : smile),
};

function horn(x0: number, y0: number, x1: number, y1: number) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const p = (x: number, y: number, w: number) => [`${(x + nx * w).toFixed(1)},${(y + ny * w).toFixed(1)}`, `${(x - nx * w).toFixed(1)},${(y - ny * w).toFixed(1)}`];
  const [a0, b0] = p(x0, y0, 4);
  const [a1, b1] = p(x1, y1, 18);
  const mx = x0 + (x1 - x0) * 0.55;
  const my = y0 + (y1 - y0) * 0.55;
  const [c0, d0] = p(mx, my, 10);
  return `<polygon points="${a0} ${a1} ${b1} ${b0}" fill="${P.sun}" ${ink(4)}/><path d="M${c0.replace(",", " ")} L${d0.replace(",", " ")}" stroke="${P.tomato}" stroke-width="5"/><ellipse cx="${x1}" cy="${y1}" rx="6" ry="18" transform="rotate(${(a * 180) / Math.PI} ${x1} ${y1})" fill="${P.sunDeep}" ${ink(3.5)}/>`;
}

function corneta(pose: Pose) {
  const s = HORN_SKIN;
  if (pose === "cheer") {
    const notes = `<path d="M196 -20 Q204 -30 212 -22 M206 -40 Q214 -50 222 -42" fill="none" stroke="${P.sun}" stroke-width="5" stroke-linecap="round"/>`;
    const front = horn(88, 74, 184, -8) + limb("M106 98 Q130 84 128 44", s, 18) + hand(128, 42, s) + notes;
    const behind = limb("M64 98 Q40 72 42 36", s, 18) + hand(42, 34, s);
    return kid(hornKid, pose, behind, "", KID_VIEW, front);
  }
  const front = limb("M106 98 Q120 116 116 134", s, 18) + horn(112, 136, 150, 184) + hand(116, 136, s) + limb("M64 98 Q50 116 58 134", s, 18) + hand(58, 136, s);
  return kid(hornKid, pose, "", front);
}

const LITTLE_SKIN = P.skinTan;
const littleKid: Kid = {
  skin: LITTLE_SKIN,
  skinShade: P.skinTanShade,
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: P.tomato,
  socks: P.white,
  shoes: P.tomato,
  number: "5",
  cleats: false,
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 52 Q46 30 54 28 L116 28 Q124 30 120 52 Q114 36 85 34 Q56 36 50 52 Z" fill="${P.woodDark}" ${ink(4.5)}/>` +
    `<path d="M52 28 Q52 -6 85 -6 Q118 -6 118 28 Z" fill="${P.lime}" ${ink(5)}/>` +
    `<path d="M85 -5 L85 28" stroke="${P.limeDeep}" stroke-width="5"/>` +
    `<path d="M48 28 Q85 18 122 28 Q130 33 120 36 Q85 28 50 36 Q40 33 48 28 Z" fill="${P.lime}" ${ink(4)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function cacula(pose: Pose) {
  const s = LITTLE_SKIN;
  if (pose === "cheer") return kid(littleKid, pose, limb("M64 98 Q44 70 48 34", s, 18) + hand(48, 32, s) + limb("M106 98 Q126 70 122 34", s, 18) + hand(122, 32, s), "");
  return kid(littleKid, pose, "", limb("M64 98 Q46 116 62 130", s, 18) + hand(62, 132, s) + limb("M106 98 Q124 116 108 130", s, 18) + hand(108, 132, s));
}

export const TERRACE = { w: 480, h: 180, front: 80, back: 160 };
export const MURETA = { w: 480, h: 124, text: { x: 240, y: 64, w: 360, h: 66 } };

function arquibancada() {
  const { w, h, front, back } = TERRACE;
  const o: string[] = [];
  const top = (lift: number) => h - lift;
  o.push(`<path d="M14 ${top(back)} L${w - 14} ${top(back)} L${w - 14} ${h} L14 ${h} Z" fill="#b8bfcb" ${ink(4.5)}/>`);
  o.push(`<rect x="14" y="${top(back)}" width="${w - 28}" height="12" fill="#d5dae2" ${ink(3.5)}/>`);
  o.push(`<path d="M14 ${top(back) + 12} L${w - 14} ${top(back) + 12} L${w - 14} ${top(front)} L14 ${top(front)} Z" fill="${P.lime}" ${ink(4)}/>`);
  for (let x = 54; x < w - 30; x += 80) o.push(`<rect x="${x}" y="${top(back) + 12}" width="40" height="${back - front - 12}" fill="${P.white}"/>`);
  o.push(`<path d="M14 ${top(back) + 12} L${w - 14} ${top(back) + 12} L${w - 14} ${top(front)} L14 ${top(front)} Z" fill="none" ${ink(4)}/>`);
  o.push(`<rect x="0" y="${top(front)}" width="${w}" height="12" fill="#d5dae2" ${ink(3.5)}/>`);
  o.push(`<path d="M0 ${top(front) + 12} L${w} ${top(front) + 12} L${w} ${h} L0 ${h} Z" fill="#a4acba" ${ink(4)}/>`);
  for (const [x, y] of [[60, 20], [190, 34], [330, 16], [420, 40]] as const) o.push(`<path d="M${x} ${top(back) + y} l10 6 l-4 8" fill="none" stroke="${P.ink}" stroke-width="2" opacity="0.35"/>`);
  return framed(w, h, o.join(""));
}

function mureta() {
  const { w, h, text } = MURETA;
  const o: string[] = [];
  o.push(`<path d="M0 34 L${w} 34 L${w} ${h} L0 ${h} Z" fill="#b8bfcb" ${ink(4.5)}/>`);
  o.push(`<rect x="-6" y="26" width="${w + 12}" height="14" rx="4" fill="#d5dae2" ${ink(4)}/>`);
  o.push(`<path d="M20 ${h - 20} l14 -4 M120 ${h - 14} l10 -6 M400 ${h - 24} l12 4" stroke="${P.ink}" stroke-width="2" opacity="0.3"/>`);
  const x0 = text.x - text.w / 2 - 22;
  const x1 = text.x + text.w / 2 + 22;
  o.push(`<path d="M${x0} 22 Q${text.x} 30 ${x1} 22 L${x1 - 4} 104 Q${text.x + 90} 112 ${text.x} 106 Q${text.x - 90} 112 ${x0 + 4} 104 Z" fill="${P.white}" ${ink(4.5)}/>`);
  o.push(`<path d="M${x0 + 4} 34 Q${text.x} 42 ${x1 - 4} 34" fill="none" stroke="${P.lime}" stroke-width="7"/><path d="M${x0 + 6} 94 Q${text.x} 102 ${x1 - 6} 94" fill="none" stroke="${P.tomato}" stroke-width="7"/>`);
  for (const x of [x0 + 4, x1 - 4]) o.push(`<circle cx="${x}" cy="24" r="5" fill="${P.steelDeep}" ${ink(2.5)}/><path d="M${x} 24 L${x + (x < text.x ? -6 : 6)} 36" stroke="${P.ink}" stroke-width="2.5"/>`);
  return framed(w, h, o.join(""));
}

export function torcidaSheet(): Sheet {
  return {
    "menino-bandeira-idle": thin(bandeira("idle"), KID_LINE),
    "menino-bandeira-cheer": thin(bandeira("cheer"), KID_LINE),
    "menina-balde-idle": thin(balde("idle"), KID_LINE),
    "menina-balde-cheer": thin(balde("cheer"), KID_LINE),
    "menino-corneta-idle": thin(corneta("idle"), KID_LINE),
    "menino-corneta-cheer": thin(corneta("cheer"), KID_LINE),
    "cacula-idle": thin(cacula("idle"), KID_LINE),
    "cacula-cheer": thin(cacula("cheer"), KID_LINE),
    arquibancada: arquibancada(),
    mureta: mureta(),
  };
}
