import { head, legs, openMouth, type Kid, type Pose } from "./kids";
import { framed, ink, limb, P, type Sheet } from "./kit";
import { ADULT_GROWTH, ADULT_HEAD, KEEP, KID_GROWTH, stretchAdult, stretchKid } from "./stretch";

export const SEATED_BOX = { x: -50, y: -60, w: 270, h: 256 };
export const SEATED_HIP = 146;

const STRAW = "#e2b54e";
const STRAW_DEEP = "#b98a2c";
const PLANK = "#f2dfb4";
const FRECKLE = "#8a4a2a";

export const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
export const browsSoft = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const freckles = `<g fill="${FRECKLE}" opacity="0.75"><circle cx="63" cy="59" r="1.8"/><circle cx="68" cy="63" r="1.8"/><circle cx="62" cy="66" r="1.8"/><circle cx="107" cy="59" r="1.8"/><circle cx="102" cy="63" r="1.8"/><circle cx="108" cy="66" r="1.8"/></g>`;
const mustache = `<path d="M73 63.5 Q78 58 85 62.5 Q92 58 97 63.5 Q91 66.5 85 64.2 Q79 66.5 73 63.5 Z" fill="${P.ink}"/>`;

const INK_STROKE = new RegExp(`stroke="${P.ink}" stroke-width="([0-9.]+)"`, "g");

export function thin(svg: string, k: number) {
  return svg.replace(INK_STROKE, (_, raw: string) => {
    const w = Number(raw);
    const next = w >= 12 ? w - 9 + 9 * k : w * k;
    return `stroke="${P.ink}" stroke-width="${Math.round(next * 10) / 10}"`;
  });
}

export const CROWD_LINE = 0.68;
export const FINISH_LINE = 0.8;

export const svgIn = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SEATED_BOX.x} ${SEATED_BOX.y} ${SEATED_BOX.w} ${SEATED_BOX.h}" width="${SEATED_BOX.w}" height="${SEATED_BOX.h}">${body}</svg>`;
export const standIn = (body: string) => stretchKid(svgIn(body));
export const hand = (x: number, y: number, skin: string, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}" ${ink(4)}/>`;

function hat(band: string, flower = "") {
  return (
    `<path d="M60 28 Q62 2 85 0 Q108 2 110 28 Z" fill="${STRAW}" ${ink(4.5)}/>` +
    `<path d="M61 22 Q85 14 109 22 L110 28 Q85 20 60 28 Z" fill="${band}" ${ink(3)}/>` +
    `<path d="M70 8 L74 22 M84 4 L84 18 M98 8 L95 21" stroke="${STRAW_DEEP}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<ellipse cx="85" cy="30" rx="56" ry="11" fill="${STRAW}" ${ink(4.5)}/>` +
    `<path d="M38 30 Q85 40 132 30" fill="none" stroke="${STRAW_DEEP}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M44 34 L48 38 M120 34 L116 38 M64 38 L66 42 M104 38 L102 42" stroke="${STRAW_DEEP}" stroke-width="2.5" stroke-linecap="round"/>` +
    flower
  );
}

const hatFlower = `<circle cx="104" cy="22" r="6" fill="${P.bubblegum}" ${ink(2.5)}/><circle cx="104" cy="22" r="2.5" fill="${P.sun}"/><circle cx="114" cy="24" r="4.5" fill="${P.white}" ${ink(2)}/>`;

function plaid(id: string, base: string, line: string) {
  const clip = `<clipPath id="${id}"><path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z"/></clipPath>`;
  let lines = "";
  for (let x = 66; x < 110; x += 11) lines += `M${x} 86 L${x} 150 `;
  let rows = "";
  for (let y = 100; y < 150; y += 11) rows += `M58 ${y} L112 ${y} `;
  return `<defs>${clip}</defs><path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${base}"/><g clip-path="url(#${id})"><path d="${lines}" stroke="${line}" stroke-width="5" opacity="0.55"/><path d="${rows}" stroke="${line}" stroke-width="5" opacity="0.55"/><path d="${lines}" stroke="${P.white}" stroke-width="1.2" opacity="0.5" transform="translate(4 0)"/></g>`;
}

function chita(id: string, base: string, petal: string, core: string) {
  const clip = `<clipPath id="${id}"><path d="M62 94 Q85 86 108 94 L114 148 L56 148 Z"/></clipPath>`;
  let flowers = "";
  for (const [x, y] of [[70, 104], [96, 100], [82, 120], [64, 134], [102, 128], [90, 142]] as const) {
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      flowers += `<circle cx="${(x + Math.cos(a) * 3.6).toFixed(1)}" cy="${(y + Math.sin(a) * 3.6).toFixed(1)}" r="3" fill="${petal}"/>`;
    }
    flowers += `<circle cx="${x}" cy="${y}" r="2" fill="${core}"/>`;
  }
  return `<defs>${clip}</defs><path d="M62 94 Q85 86 108 94 L114 148 L56 148 Z" fill="${base}"/><g clip-path="url(#${id})">${flowers}</g>`;
}

type ArmPose = "knees" | "rest" | "clap" | "up" | "wave" | "flag" | "point" | "chin" | "talk" | "fan" | "fanUp" | "letter" | "letterUp" | "doze" | "candy" | "candyUp";

export type Festa = Kid & { shirtArt: (id: string) => string; skirt: boolean; prop?: (pose: Pose) => string; idlePose?: ArmPose; cheerPose?: ArmPose; dozer?: boolean; flagColor?: string };

function seatedLegs(k: Festa) {
  const knees = k.skirt
    ? `<path d="M56 140 L114 140 L118 160 Q85 168 52 160 Z" fill="${k.shorts}" ${ink(4.5)}/>`
    : `<path d="M60 140 L84 140 L84 160 L60 160 Z M86 140 L110 140 L110 160 L86 160 Z" fill="${k.shorts}" ${ink(4.5)}/>`;
  const shin = (x: number) => limb(`M${x} 160 L${x} 180`, k.skin, 17) + `<path d="M${x - 13} 180 L${x + 11} 180 Q${x + 15} 189 ${x + 9} 192 L${x - 13} 192 Q${x - 17} 186 ${x - 13} 180 Z" fill="${k.shoes}" ${ink(3.5)}/>`;
  return shin(72) + shin(98) + knees;
}

function seatedTorso(k: Festa, id: string) {
  return (
    k.shirtArt(id) +
    `<path d="M98 94 Q108 98 108 104 L110 148 L100 148 Z" fill="${P.ink}" opacity="0.12"/>` +
    `<path d="M62 94 Q85 86 108 94 L${k.skirt ? 114 : 110} 148 L${k.skirt ? 56 : 60} 148 Z" fill="none" ${ink(5)}/>` +
    `<path d="M76 92 L85 102 L94 92" fill="${k.skirt ? P.white : k.shirtShade}" ${ink(3.5)}/>`
  );
}

const leftKnee = (k: Festa) => limb("M64 98 Q52 120 64 138", k.shirt, 18) + hand(66, 140, k.skin);
const rightKnee = (k: Festa) => limb("M106 98 Q118 120 106 138", k.shirt, 18) + hand(104, 140, k.skin);
const motion = (d: string) => `<path d="${d}" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round" fill="none"/>`;

function leque(x: number, y: number, a: number, fill: string) {
  let ribs = "";
  for (let k = 0; k <= 4; k += 1) {
    const t = Math.PI + (k / 4) * Math.PI;
    ribs += `M${x} ${y} L${(x + Math.cos(t) * 22).toFixed(1)} ${(y + Math.sin(t) * 22).toFixed(1)} `;
  }
  return `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 24} ${y} A24 24 0 0 1 ${x + 24} ${y} Z" fill="${fill}" ${ink(3)}/><path d="${ribs}" stroke="${P.ink}" stroke-width="1.5" opacity="0.5"/><path d="M${x - 14} ${y - 8} A16 16 0 0 1 ${x + 14} ${y - 8}" stroke="${P.white}" stroke-width="2.5" fill="none" opacity="0.7"/></g>`;
}

function flagOn(x: number, y: number, fill: string) {
  return `<path d="M${x} ${y} L${x + 4} ${y - 52}" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${y} L${x + 4} ${y - 52}" stroke="${P.wood}" stroke-width="2.5" stroke-linecap="round"/><path d="M${x + 4} ${y - 52} L${x + 34} ${y - 44} L${x + 3} ${y - 30} Z" fill="${fill}" ${ink(3)}/>`;
}

function envelope(x: number, y: number, a: number) {
  return `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 17}" y="${y - 12}" width="34" height="24" rx="2" fill="${P.paper}" ${ink(3)}/><path d="M${x - 17} ${y - 12} L${x} ${y + 2} L${x + 17} ${y - 12}" fill="none" stroke="${P.ink}" stroke-width="2"/><path d="M${x} ${y + 7} C${x - 6} ${y + 2} ${x - 4} ${y - 2} ${x} ${y + 1} C${x + 4} ${y - 2} ${x + 6} ${y + 2} ${x} ${y + 7} Z" fill="${P.tomato}"/></g>`;
}

function candy(x: number, y: number) {
  return `<path d="M${x} ${y} L${x} ${y - 30}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y} L${x} ${y - 30}" stroke="${P.paper}" stroke-width="2" stroke-linecap="round"/>` + [[-10, -38, 11], [6, -44, 12], [-2, -56, 11], [10, -32, 8]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#f7a6c9" ${ink(2.5)}/>`).join("") + `<path d="M${x - 8} ${y - 50} Q${x - 2} ${y - 56} ${x + 6} ${y - 52}" stroke="${P.white}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

function armsFor(k: Festa, arm: ArmPose) {
  const s = k.shirt;
  const sk = k.skin;
  switch (arm) {
    case "up":
      return limb("M64 98 Q46 72 42 40", s, 18) + limb("M106 98 Q124 72 128 40", s, 18) + hand(42, 36, sk) + hand(128, 36, sk);
    case "rest":
      return limb("M64 98 Q58 128 80 134", s, 18) + limb("M106 98 Q112 128 90 134", s, 18) + hand(80, 134, sk) + hand(90, 132, sk);
    case "clap":
      return limb("M64 98 Q56 118 79 108", s, 18) + limb("M106 98 Q114 118 91 106", s, 18) + hand(80, 107, sk) + hand(90, 104, sk) + motion("M62 98 L52 92 M108 96 L118 90 M70 116 L62 120");
    case "wave":
      return leftKnee(k) + limb("M106 98 Q130 74 138 46", s, 18) + hand(139, 42, sk) + motion("M150 30 Q158 40 152 52 M126 26 Q120 34 124 44");
    case "flag":
      return leftKnee(k) + limb("M106 98 Q126 76 130 56", s, 18) + flagOn(130, 58, k.flagColor ?? P.tomato) + hand(130, 56, sk);
    case "point":
      return leftKnee(k) + limb("M106 98 Q128 100 148 90", s, 18) + hand(150, 89, sk) + `<path d="M156 87 L166 83" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="M156 87 L166 83" stroke="${sk}" stroke-width="2.5" stroke-linecap="round"/>`;
    case "chin":
      return limb("M64 98 Q46 136 70 90", s, 18) + limb("M106 98 Q124 136 100 90", s, 18) + hand(72, 90, sk) + hand(98, 90, sk);
    case "talk":
      return leftKnee(k) + limb("M106 98 Q134 112 132 84", s, 18) + hand(132, 80, sk);
    case "fan":
      return leftKnee(k) + limb("M106 98 Q130 108 134 86", s, 18) + leque(140, 72, 20, P.bubblegum) + hand(134, 84, sk);
    case "fanUp":
      return leftKnee(k) + limb("M106 98 Q128 72 132 44", s, 18) + leque(136, 30, -10, P.bubblegum) + hand(132, 42, sk) + motion("M158 24 Q164 32 158 40");
    case "letter":
      return limb("M64 98 Q58 124 76 118", s, 18) + limb("M106 98 Q112 124 94 118", s, 18) + envelope(85, 116, -4) + hand(72, 118, sk) + hand(98, 118, sk);
    case "letterUp":
      return leftKnee(k) + limb("M106 98 Q126 74 130 50", s, 18) + envelope(132, 36, 12) + hand(130, 48, sk);
    case "doze":
      return limb("M64 98 Q60 128 100 122", s, 18) + limb("M106 98 Q110 128 70 126", s, 18) + hand(100, 122, sk) + hand(70, 126, sk);
    case "candy":
      return leftKnee(k) + limb("M106 98 Q130 118 134 110", s, 18) + candy(138, 108) + hand(136, 110, sk);
    case "candyUp":
      return leftKnee(k) + limb("M106 98 Q126 76 130 54", s, 18) + candy(130, 54) + hand(130, 54, sk) + motion("M150 10 Q156 18 150 26");
    default:
      return leftKnee(k) + rightKnee(k);
  }
}

const zees = `<path d="M128 6 L140 6 L128 18 L140 18 M146 -14 L156 -14 L146 -4 L156 -4" stroke="${P.white}" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;

export function seated(name: string, k: Festa, pose: Pose) {
  const id = `${name}-${pose}`;
  const prop = k.prop?.(pose) ?? "";
  const arms = k.prop ? "" : armsFor(k, pose === "idle" ? (k.idlePose ?? "knees") : (k.cheerPose ?? "up"));
  const face = k.dozer ? (pose === "idle" ? "cheer" : "idle") : pose;
  return svgIn(seatedLegs(k) + seatedTorso(k, id) + arms + prop + head(k, face) + (k.dozer && pose === "idle" ? zees : ""));
}

const base = (skin: string, shade: string) => ({ skin, skinShade: shade, socks: skin, number: "", cleats: false, legs: "relaxed" as const, arms: () => "", brows: () => browsSoft });

const caipira: Festa = {
  ...base(P.skinBrown, P.skinBrownShade),
  shirt: P.tomato,
  shirtShade: P.tomatoDeep,
  shorts: "#3f6fd8",
  shoes: P.woodDark,
  skirt: false,
  shirtArt: (id) => plaid(id, P.tomato, P.tomatoDeep),
  hairFront: () => `<path d="M54 44 Q56 26 70 22 L100 22 Q114 26 116 44 Q100 34 85 34 Q70 34 54 44 Z" fill="${P.plum900}" ${ink(4.5)}/>` + hat(P.tomato),
  mouth: (pose) => mustache + freckles + (pose === "cheer" ? openMouth : `<path d="M78 70 Q85 74.5 92 70" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
};

const braidsBack = (color: string, ribbon: string) =>
  [44, 126]
    .map((x) => {
      const dir = x < 85 ? -1 : 1;
      let o = `<path d="M${x} 50 Q${x + dir * 10} 76 ${x + dir * 6} 104" fill="none" stroke="${P.ink}" stroke-width="17" stroke-linecap="round"/><path d="M${x} 50 Q${x + dir * 10} 76 ${x + dir * 6} 104" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;
      for (const y of [62, 76, 90]) o += `<path d="M${x + dir * 2} ${y} Q${x + dir * 8} ${y + 5} ${x + dir * 12} ${y}" stroke="${P.ink}" stroke-width="2" fill="none" opacity="0.5"/>`;
      o += `<path d="M${x + dir * 6 - 9} ${100} L${x + dir * 6 + 9} ${108} L${x + dir * 6 + 9} ${100} L${x + dir * 6 - 9} ${108} Z" fill="${ribbon}" ${ink(2.5)}/>`;
      return o;
    })
    .join("");

const trancas: Festa = {
  ...base(P.skinLight, P.skinLightShade),
  shirt: "#e8a12a",
  shirtShade: "#c4831a",
  shorts: "#e8a12a",
  shoes: P.tomato,
  skirt: true,
  shirtArt: (id) => chita(id, "#e8a12a", P.white, P.tomato),
  idlePose: "rest",
  cheerPose: "clap",
  hairBack: braidsBack(P.woodDark, P.tomato),
  hairFront: () => `<path d="M51 50 Q46 14 85 14 Q124 14 119 50 Q112 30 85 30 Q58 30 51 50 Z" fill="${P.woodDark}" ${ink(5)}/><path d="M85 16 L85 30" stroke="${P.ink}" stroke-width="3" opacity="0.5"/>`,
  mouth: (pose) => freckles + (pose === "cheer" ? openMouth : smile),
};

const florida: Festa = {
  ...base(P.skinDeep, P.skinDeepShade),
  shirt: "#2f6fb8",
  shirtShade: "#24569a",
  shorts: "#2f6fb8",
  shoes: P.sun,
  skirt: true,
  shirtArt: (id) => chita(id, "#2f6fb8", P.sunPale, P.tomato),
  idlePose: "talk",
  cheerPose: "wave",
  hairBack: `<path d="M50 40 Q38 70 52 96 L66 92 Q56 70 62 48 Z M120 40 Q132 70 118 96 L104 92 Q114 70 108 48 Z" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M54 44 Q60 26 85 24 Q110 26 116 44 Q100 36 85 36 Q70 36 54 44 Z" fill="${P.plum900}" ${ink(4.5)}/>` + hat(P.bubblegum, hatFlower),
  mouth: (pose) => freckles + (pose === "cheer" ? openMouth : smile),
};

const curls = (color: string) =>
  [[56, 40, 10], [60, 27, 12], [72, 18, 13], [86, 14, 13], [100, 18, 13], [111, 27, 12], [115, 40, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${ink(4)}/>`).join("") + `<path d="M56 38 Q85 24 115 38 L112 28 Q85 10 58 28 Z" fill="${color}"/>`;

const lenco: Festa = {
  ...base(P.skinTan, P.skinTanShade),
  shirt: "#2f6fb8",
  shirtShade: "#24569a",
  shorts: P.woodDeep,
  shoes: P.plum900,
  skirt: false,
  idlePose: "point",
  cheerPose: "flag",
  flagColor: P.sun,
  shirtArt: (id) => plaid(id, "#5b8fd9", "#2f5aa0") + `<path d="M72 92 L98 92 L85 112 Z" fill="${P.tomato}" ${ink(3)}/><circle cx="80" cy="100" r="1.6" fill="${P.white}"/><circle cx="90" cy="100" r="1.6" fill="${P.white}"/>`,
  hairFront: () => curls(P.ink),
  mouth: (pose) => mustache + (pose === "cheer" ? openMouth : smile),
};

const popcorn = (x: number, y: number) => {
  let puffs = "";
  for (let k = 0; k < 4; k += 1) puffs += `<circle cx="${x - 9 + k * 6}" cy="${y - 30 + (k % 2) * 3}" r="6" fill="${P.white}" ${ink(2)}/>`;
  return puffs + `<path d="M${x - 13} ${y - 28} L${x + 13} ${y - 28} L${x + 10} ${y + 6} L${x - 10} ${y + 6} Z" fill="${P.white}" ${ink(3)}/><path d="M${x - 6} ${y - 26} L${x - 5} ${y + 4} M${x + 3} ${y - 26} L${x + 3} ${y + 4}" stroke="${P.tomato}" stroke-width="4"/><path d="M${x - 13} ${y - 28} L${x + 13} ${y - 28} L${x + 10} ${y + 6} L${x - 10} ${y + 6} Z" fill="none" ${ink(3)}/>`;
};

const pipoqueira: Festa = {
  ...base(P.skinFair, P.skinFairShade),
  shirt: P.leaf,
  shirtShade: P.leafDeep,
  shorts: "#d9568f",
  shoes: P.white,
  skirt: true,
  shirtArt: (id) => chita(id, "#d9568f", P.white, P.sun),
  hairBack: `<path d="M114 28 Q150 30 150 70 Q142 92 126 82 Q138 56 116 44 Z" fill="${P.tangerineDeep}" ${ink(4)}/>`,
  hairFront: () => `<path d="M50 52 Q46 14 85 14 Q124 14 120 52 Q114 34 98 30 Q82 38 62 34 Q54 40 50 52 Z" fill="${P.tangerineDeep}" ${ink(5)}/><path d="M112 22 L124 14 L126 28 Z" fill="${P.sun}" ${ink(2.5)}/>`,
  mouth: (pose) => freckles + (pose === "cheer" ? openMouth : smile),
  prop: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q50 112 72 120", "#d9568f", 18) + popcorn(80, 118) + hand(72, 122, P.skinFair) + limb("M106 98 Q124 72 128 40", "#d9568f", 18) + hand(128, 36, P.skinFair)
      : limb("M64 98 Q50 116 74 126", "#d9568f", 18) + limb("M106 98 Q120 116 96 126", "#d9568f", 18) + popcorn(85, 122) + hand(74, 128, P.skinFair) + hand(96, 128, P.skinFair),
};

const cob = (x: number, y: number) => `<path d="M${x - 6} ${y + 10} Q${x - 18} ${y - 8} ${x - 4} ${y - 18} L${x} ${y + 6} Z" fill="${P.lime}" ${ink(2.5)}/><ellipse cx="${x}" cy="${y - 8}" rx="8" ry="18" fill="${P.sun}" ${ink(2.5)}/><path d="M${x - 6} ${y - 18} L${x + 6} ${y - 18} M${x - 7} ${y - 10} L${x + 7} ${y - 10} M${x - 7} ${y - 2} L${x + 7} ${y - 2}" stroke="${P.sunDeep}" stroke-width="2"/><path d="M${x + 6} ${y + 10} Q${x + 18} ${y - 6} ${x + 4} ${y - 16} L${x} ${y + 6} Z" fill="${P.lime}" ${ink(2.5)}/>`;

const milheiro: Festa = {
  ...base(P.skinTan, P.skinTanShade),
  shirt: P.leaf,
  shirtShade: P.leafDeep,
  shorts: "#3f6fd8",
  shoes: P.tomato,
  skirt: false,
  shirtArt: (id) => plaid(id, P.lime, P.leafDeep),
  hairFront: () => `<path d="M54 40 Q56 14 85 12 Q114 14 116 40 Q100 30 85 30 Q70 30 54 40 Z" fill="${P.woodDark}" ${ink(4.5)}/>` + hat(P.sky),
  mouth: (pose) => mustache + freckles + (pose === "cheer" ? openMouth : smile),
  prop: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q46 72 42 44", P.lime, 18) + cob(42, 26) + hand(42, 42, P.skinTan) + limb("M106 98 Q124 72 128 40", P.lime, 18) + hand(128, 36, P.skinTan)
      : limb("M64 98 Q52 120 64 138", P.lime, 18) + hand(66, 140, P.skinTan) + limb("M106 98 Q126 108 128 124", P.lime, 18) + cob(132, 112) + hand(128, 126, P.skinTan),
};


function lower(k: Festa, swing = 0) {
  if (k.skirt) return `<path${KEEP} d="M58 138 L112 138 Q${126 + swing} 160 ${118 + swing} 168 Q85 176 ${52 + swing} 168 Q${44 + swing} 160 58 138 Z" fill="${k.shorts}" ${ink(4.5)}/><path${KEEP} d="M${60 + swing} 164 Q85 172 ${112 + swing} 164" stroke="${P.white}" stroke-width="3" fill="none" opacity="0.6"/>`;
  return `<path d="M60 136 L110 136 L113 160 L88 162 L85 150 L82 162 L57 160 Z" fill="${k.shorts}" ${ink(4.5)}/>` + (k.shorts === "#3f6fd8" ? `<rect x="92" y="146" width="12" height="10" rx="2" fill="${P.tomato}" ${ink(2)}/>` : "");
}

function standing(k: Festa, id: string, stance: "ready" | "relaxed", arms: string, swing = 0) {
  const kid: Festa = { ...k, legs: stance };
  return standIn(legs(kid) + lower(kid, swing) + seatedTorso(kid, id) + arms + head(kid, stance === "ready" ? "cheer" : "idle"));
}

export function festaKid(name: string, k: Festa, pose: Pose) {
  const id = `fk-${name}-${pose}`;
  const arms =
    pose === "cheer"
      ? limb("M64 98 Q46 72 42 40", k.shirt, 18) + limb("M106 98 Q124 72 128 40", k.shirt, 18) + hand(42, 36, k.skin) + hand(128, 36, k.skin)
      : limb("M64 98 Q50 120 62 142", k.shirt, 18) + limb("M106 98 Q120 120 108 142", k.shirt, 18) + hand(62, 145, k.skin) + hand(108, 145, k.skin);
  const kid: Festa = { ...k, legs: "relaxed" };
  return standIn(legs(kid) + lower(kid) + seatedTorso(kid, id) + arms + head(kid, pose));
}

function dancer(name: string, k: Festa, frame: "a" | "b") {
  const lift = frame === "a" ? 0 : -8;
  const arms = limb(`M64 98 Q42 ${104 + lift} 22 ${114 + lift}`, k.shirt, 18) + limb(`M106 98 Q128 ${104 - lift} 148 ${114 - lift}`, k.shirt, 18) + hand(20, 116 + lift, k.skin) + hand(150, 116 - lift, k.skin);
  return standing({ ...k, prop: undefined }, `dz-${name}-${frame}`, frame === "a" ? "relaxed" : "ready", arms, frame === "a" ? -4 : 6);
}

function sanfona(frame: "a" | "b") {
  const w = frame === "a" ? 50 : 66;
  const x0 = 85 - w / 2;
  let folds = "";
  for (let k = 1; k < 6; k += 1) folds += `<path d="M${(x0 + (w * k) / 6).toFixed(1)} 104 L${(x0 + (w * k) / 6).toFixed(1)} 140" stroke="${P.tomatoDeep}" stroke-width="3"/>`;
  return (
    `<rect x="${x0 - 22}" y="98" width="24" height="48" rx="4" fill="${P.white}" ${ink(4)}/>` +
    [0, 1, 2, 3, 4].map((i) => `<rect x="${x0 - 18}" y="${102 + i * 8.5}" width="12" height="5" rx="1" fill="${P.ink}"/>`).join("") +
    `<rect x="${x0}" y="100" width="${w}" height="44" fill="${P.tomato}" ${ink(4)}/>` +
    folds +
    `<rect x="${x0 + w - 2}" y="98" width="20" height="48" rx="4" fill="${P.tomatoDeep}" ${ink(4)}/><circle cx="${x0 + w + 8}" cy="110" r="3" fill="${P.sun}"/><circle cx="${x0 + w + 8}" cy="122" r="3" fill="${P.sun}"/><circle cx="${x0 + w + 8}" cy="134" r="3" fill="${P.sun}"/>`
  );
}

function band(name: string, k: Festa, frame: "a" | "b") {
  const id = `bd-${name}-${frame}`;
  const kid: Festa = { ...k, legs: "relaxed", prop: undefined };
  const body = legs(kid) + lower(kid) + seatedTorso(kid, id);
  let front = "";
  if (name === "sanfona") {
    const w = frame === "a" ? 50 : 66;
    front = sanfona(frame) + limb(`M64 98 Q${85 - w / 2 - 30} 110 ${85 - w / 2 - 12} 122`, k.shirt, 18) + hand(85 - w / 2 - 10, 122, k.skin) + limb(`M106 98 Q${85 + w / 2 + 34} 110 ${85 + w / 2 + 18} 124`, k.shirt, 18) + hand(85 + w / 2 + 16, 124, k.skin);
  } else if (name === "zabumba") {
    const mallet = frame === "a" ? [132, 64, 150, 40] : [118, 112, 104, 120];
    front =
      `<path d="M58 100 L118 150" stroke="${P.ink}" stroke-width="7"/><path d="M58 100 L118 150" stroke="${P.tomato}" stroke-width="3"/>` +
      `<rect x="44" y="118" width="82" height="50" fill="${P.sky}" ${ink(4.5)}/><path d="M44 118 L58 168 L72 118 L86 168 L100 118 L114 168 L126 124" stroke="${P.white}" stroke-width="3" fill="none"/>` +
      `<ellipse cx="44" cy="143" rx="10" ry="27" fill="${P.paper}" ${ink(4)}/><ellipse cx="126" cy="143" rx="10" ry="27" fill="${P.paper}" ${ink(4)}/>` +
      `<rect x="44" y="114" width="82" height="8" fill="${P.tomato}" ${ink(3)}/><rect x="44" y="164" width="82" height="8" fill="${P.tomato}" ${ink(3)}/>` +
      limb("M64 98 Q40 116 36 136", k.shirt, 18) + hand(36, 138, k.skin) +
      limb(`M106 98 Q130 96 ${mallet[0]} ${mallet[1]}`, k.shirt, 18) + `<path d="M${mallet[0]} ${mallet[1]} L${mallet[2]} ${mallet[3]}" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${mallet[0]} ${mallet[1]} L${mallet[2]} ${mallet[3]}" stroke="${P.wood}" stroke-width="4" stroke-linecap="round"/><circle cx="${mallet[2]}" cy="${mallet[3]}" r="8" fill="${P.paper}" ${ink(3.5)}/>` + hand(mallet[0], mallet[1], k.skin);
  } else {
    const beat = frame === "a" ? [146, 96, 128, 84] : [134, 110, 118, 100];
    front =
      limb("M106 98 Q138 92 152 66", k.shirt, 18) + `<path d="M154 54 L154 62" stroke="${P.ink}" stroke-width="2"/><path d="M154 64 L136 104 L172 104 Z" fill="none" stroke="${P.ink}" stroke-width="8" stroke-linejoin="round"/><path d="M154 64 L136 104 L172 104 Z" fill="none" stroke="${P.steel}" stroke-width="4" stroke-linejoin="round"/>` + hand(154, 60, k.skin) +
      limb(`M64 98 Q92 118 ${beat[2]} ${beat[3] + 14}`, k.shirt, 18) + `<path d="M${beat[2]} ${beat[3] + 14} L${beat[0]} ${beat[1]}" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="M${beat[2]} ${beat[3] + 14} L${beat[0]} ${beat[1]}" stroke="${P.steel}" stroke-width="2.5" stroke-linecap="round"/>` + hand(beat[2], beat[3] + 14, k.skin) +
      (frame === "b" ? `<path d="M176 92 L186 88 M178 104 L190 106 M130 112 L122 120" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round"/>` : "");
  }
  return standIn(body + front + head(kid, frame === "b" ? "cheer" : "idle"));
}


const glasses = `<circle cx="72.8" cy="49" r="10.5" fill="#cfe8f5" opacity="0.3"/><circle cx="97.2" cy="49" r="10.5" fill="#cfe8f5" opacity="0.3"/><circle cx="72.8" cy="49" r="10.5" fill="none" ${ink(3)}/><circle cx="97.2" cy="49" r="10.5" fill="none" ${ink(3)}/><path d="M83.3 48 L86.7 48" stroke="${P.ink}" stroke-width="3"/>`;
const talking = `<ellipse cx="85" cy="71" rx="5" ry="4" fill="#7a2a33" ${ink(3)}/>`;

const vovo: Festa = {
  ...base(P.skinFair, P.skinFairShade),
  shirt: "#6b4fb0",
  shirtShade: "#56409a",
  shorts: "#6b4fb0",
  shoes: P.plum700,
  skirt: true,
  idlePose: "fan",
  cheerPose: "fanUp",
  shirtArt: (id) => chita(id, "#6b4fb0", P.sunPale, P.tomato) + `<path d="M60 96 Q85 118 110 96 L111 108 Q85 132 59 108 Z" fill="${P.mint}" ${ink(3)}/><path d="M66 106 L62 120 M104 106 L108 120" stroke="${P.mintDeep}" stroke-width="3" stroke-linecap="round"/>`,
  hairBack: `<circle cx="85" cy="12" r="15" fill="#d9d5e4" ${ink(4)}/><path d="M76 8 Q85 2 94 8" stroke="#b9b4c9" stroke-width="2.5" fill="none"/>`,
  hairFront: () => `<path d="M51 52 Q46 16 85 16 Q124 16 119 52 Q112 30 85 30 Q58 30 51 52 Z" fill="#d9d5e4" ${ink(4.5)}/><path d="M66 24 Q76 20 84 26 M100 22 Q108 26 112 34" stroke="#b9b4c9" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  mouth: (pose) => glasses + (pose === "cheer" ? openMouth : smile),
};

const whiteMustache = `<path d="M71 63.5 Q78 57 85 62.5 Q92 57 99 63.5 Q92 68.5 85 65.2 Q78 68.5 71 63.5 Z" fill="${P.white}" ${ink(2.5)}/>`;

const vovozinho: Festa = {
  ...base(P.skinDeep, P.skinDeepShade),
  shirt: P.lime,
  shirtShade: P.limeDeep,
  shorts: P.woodDeep,
  shoes: P.woodDark,
  skirt: false,
  dozer: true,
  idlePose: "doze",
  cheerPose: "up",
  shirtArt: (id) => plaid(id, P.lime, P.leafDeep),
  hairFront: (pose) => `<path d="M50 50 Q48 36 58 32 Q60 44 56 52 Z M120 50 Q122 36 112 32 Q110 44 114 52 Z" fill="${P.white}" ${ink(3.5)}/>` + (pose === "idle" ? `<g transform="translate(0 -26) rotate(-8 85 20)">${hat(P.tomato)}</g>` + motion("M44 2 Q40 -6 46 -12 M126 -2 Q132 -8 128 -16") : hat(P.tomato)),
  mouth: (pose) => whiteMustache + (pose === "cheer" ? `<path d="M80 72 Q85 75 90 72" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>` : `<ellipse cx="85" cy="74" rx="6" ry="7.5" fill="#7a2a33" ${ink(3.5)}/>`),
};

const flowerCrown = [52, 64, 78, 92, 106, 118]
  .map((x, i) => {
    const y = 24 - Math.sin(((x - 52) / 66) * Math.PI) * 8;
    const c = [P.bubblegum, P.sun, P.white, P.tangerine, P.mint, P.bubblegum][i];
    return `<circle cx="${x}" cy="${y.toFixed(1)}" r="6.5" fill="${c}" ${ink(2.5)}/><circle cx="${x}" cy="${y.toFixed(1)}" r="2.2" fill="${P.sunDeep}"/>`;
  })
  .join("");

const tiara: Festa = {
  ...base(P.skinDeep, P.skinDeepShade),
  shirt: "#d9568f",
  shirtShade: "#b8437a",
  shorts: "#d9568f",
  shoes: P.white,
  skirt: true,
  idlePose: "chin",
  cheerPose: "up",
  shirtArt: (id) => chita(id, "#d9568f", P.white, P.sun),
  hairBack: `<circle cx="46" cy="30" r="20" fill="${P.plum900}" ${ink(4)}/><circle cx="124" cy="30" r="20" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M52 44 Q52 18 85 16 Q118 18 118 44 Q104 30 85 30 Q66 30 52 44 Z" fill="${P.plum900}" ${ink(4.5)}/>` + flowerCrown,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

const couroHat = `<path d="M44 34 Q85 -16 126 34 Q85 16 44 34 Z" fill="#a0612f" ${ink(4.5)}/><path d="M58 30 Q85 -4 112 30 Q85 14 58 30 Z" fill="#c4823f" ${ink(3)}/><path d="M85 6 L88 13 L95 13 L89.5 17.5 L91.5 24.5 L85 20 L78.5 24.5 L80.5 17.5 L75 13 L82 13 Z" fill="${P.sun}" ${ink(2)}/><path d="M50 32 Q85 22 120 32" stroke="#7c4527" stroke-width="3" fill="none"/>`;

const couro: Festa = {
  ...base(P.skinTan, P.skinTanShade),
  shirt: P.paper,
  shirtShade: P.cream2,
  shorts: "#3f5fa8",
  shoes: P.woodDark,
  skirt: false,
  idlePose: "talk",
  cheerPose: "flag",
  flagColor: P.sky,
  shirtArt: () => `<path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${P.paper}"/><path d="M62 94 Q72 92 78 96 L80 148 L60 148 Z M108 94 Q98 92 92 96 L90 148 L110 148 Z" fill="#a0612f"/><path d="M78 96 L80 148 M92 96 L90 148" stroke="${P.ink}" stroke-width="2.5"/><circle cx="74" cy="118" r="2" fill="${P.sun}"/><circle cx="96" cy="118" r="2" fill="${P.sun}"/>`,
  hairFront: () => `<path d="M54 44 Q56 26 70 24 L100 24 Q114 26 116 44 Q100 36 85 36 Q70 36 54 44 Z" fill="${P.woodDark}" ${ink(4.5)}/>` + couroHat,
  mouth: (pose) => (pose === "cheer" ? openMouth : talking),
};

const algodao: Festa = {
  ...base(P.skinLight, P.skinLightShade),
  shirt: "#2f8a55",
  shirtShade: "#24704a",
  shorts: "#2f8a55",
  shoes: P.bubblegum,
  skirt: true,
  idlePose: "candy",
  cheerPose: "candyUp",
  shirtArt: (id) => chita(id, "#2f8a55", P.white, P.sun),
  hairBack: `<path d="M114 28 Q150 30 150 70 Q142 92 126 82 Q138 56 116 44 Z" fill="${P.woodDeep}" ${ink(4)}/>`,
  hairFront: () => `<path d="M50 52 Q46 14 85 14 Q124 14 120 52 Q114 34 98 30 Q82 38 62 34 Q54 40 50 52 Z" fill="${P.woodDeep}" ${ink(5)}/><circle cx="116" cy="26" r="6" fill="${P.bubblegum}" ${ink(2.5)}/>`,
  mouth: (pose) => freckles + (pose === "cheer" ? openMouth : smile),
};

const oculos: Festa = {
  ...base(P.skinFair, P.skinFairShade),
  shirt: P.sun,
  shirtShade: P.sunDeep,
  shorts: "#3f6fd8",
  shoes: P.tomato,
  skirt: false,
  idlePose: "letter",
  cheerPose: "letterUp",
  shirtArt: () => `<path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${P.sun}"/><path d="M70 92 L72 148 M100 92 L98 148" stroke="${P.tomato}" stroke-width="6"/><circle cx="72" cy="140" r="2.5" fill="${P.white}"/><circle cx="98" cy="140" r="2.5" fill="${P.white}"/>`,
  hairFront: () => `<path d="M52 46 Q50 14 85 13 Q120 14 118 46 Q110 26 94 25 L72 29 Q58 33 52 46 Z" fill="${P.woodDeep}" ${ink(4.5)}/>`,
  mouth: (pose) => glasses + (pose === "cheer" ? openMouth : smile),
};

export const SEATED = { caipira, trancas, florida, lenco, pipoqueira, milheiro, vovo, vovozinho, tiara, couro, algodao, oculos } as const;
const SEATED_REF = SEATED;


export const ADULT_BOX = { x: -64, y: -64, w: 348, h: 316 };
export const adultIn = (body: string) => stretchAdult(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ADULT_BOX.x} ${ADULT_BOX.y} ${ADULT_BOX.w} ${ADULT_BOX.h}" width="${ADULT_BOX.w}" height="${ADULT_BOX.h}">${body}</svg>`);
const adultHead = (k: Kid, pose: Pose) => `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`;
const TORSO = "M80 104 Q110 96 140 104 Q150 140 144 174 Q110 182 76 174 Q70 140 80 104 Z";

export type Adult = { head: Kid; skin: string; top: string; topArt?: (id: string) => string; bottom: string; skirt: boolean; shoes: string; apron?: string };

export function adultLegs(a: Adult, stance: "stand" | "a" | "b") {
  const [l, r] = stance === "stand" ? [[98, 96], [122, 124]] : stance === "a" ? [[98, 84], [122, 134]] : [[98, 110], [122, 112]];
  const color = a.skirt ? a.skin : a.bottom;
  const shoe = (x: number) => `<path d="M${x - 16} 246 L${x - 14} 232 L${x + 12} 232 Q${x + 20} 238 ${x + 18} 246 Z" fill="${a.shoes}" ${ink(4)}/>`;
  let o = limb(`M${l[0]} 186 L${l[1]} 234`, color, 22) + limb(`M${r[0]} 186 L${r[1]} 234`, color, 22) + shoe(l[1] - 2) + shoe(r[1] + 2);
  o += a.skirt
    ? `<path d="M78 166 L142 166 Q160 200 154 218 Q110 228 66 218 Q60 200 78 166 Z" fill="${a.bottom}" ${ink(4.5)}/>`
    : `<path d="M80 170 L140 170 L144 196 L114 198 L110 188 L106 198 L76 196 Z" fill="${a.bottom}" ${ink(4.5)}/>`;
  return o;
}

export function adultTorso(a: Adult, id: string) {
  let o = `<path d="${TORSO}" fill="${a.top}"/>`;
  if (a.topArt) o += `<defs><clipPath id="${id}"><path d="${TORSO}"/></clipPath></defs><g clip-path="url(#${id})">${a.topArt(id)}</g>`;
  if (a.apron) o += `<path d="M90 122 L130 122 L136 182 L84 182 Z" fill="${a.apron}" ${ink(3.5)}/><path d="M92 122 Q110 112 128 122" stroke="${a.apron}" stroke-width="4" fill="none"/><rect x="100" y="142" width="20" height="14" rx="3" fill="none" stroke="${P.cream3}" stroke-width="2.5"/>`;
  return o + `<path d="M128 104 Q140 108 142 120 L144 174 L132 176 Z" fill="${P.ink}" opacity="0.1"/><path d="${TORSO}" fill="none" ${ink(5)}/>` + limb("M110 88 L110 100", a.skin, 23);
}

export const aHand = (x: number, y: number, skin: string) => `<circle cx="${x}" cy="${y}" r="10" fill="${skin}" ${ink(4)}/>`;

export function adult(a: Adult, id: string, pose: Pose, stance: "stand" | "a" | "b", behind: string, front: string) {
  return adultIn(behind + adultLegs(a, stance) + adultTorso(a, id) + front + adultHead(a.head, pose));
}

export const kidFace = (k: Partial<Kid> & { skin: string; skinShade: string; hairFront: Kid["hairFront"]; mouth: Kid["mouth"] }): Kid => ({ shirt: P.white, shirtShade: P.cream2, shorts: P.white, socks: P.white, shoes: P.ink, number: "", legs: "relaxed", arms: () => "", brows: () => browsSoft, ...k });

const bunHair = (c: string) => `<circle cx="85" cy="10" r="15" fill="${c}" ${ink(4)}/>`;

const vendedoraHead = kidFace({
  skin: P.skinBrown,
  skinShade: P.skinBrownShade,
  hairBack: bunHair(P.plum900),
  hairFront: () => `<path d="M51 52 Q46 16 85 16 Q124 16 119 52 Q110 30 85 30 Q60 30 51 52 Z" fill="${P.plum900}" ${ink(4.5)}/><path d="M56 34 Q85 22 114 34" stroke="${P.tomato}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  mouth: (p) => (p === "cheer" ? openMouth : smile),
});

const vendedora: Adult = { head: vendedoraHead, skin: P.skinBrown, top: "#d8433a", topArt: () => [[90, 120], [126, 132], [100, 160], [132, 160], [84, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${P.white}"/><circle cx="${x}" cy="${y}" r="2" fill="${P.sun}"/>`).join(""), bottom: "#3f5fa8", skirt: true, shoes: P.woodDark, apron: P.paper };

function concha(x: number, y: number, a: number) {
  return `<g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y} L${x} ${y - 46}" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y} L${x} ${y - 46}" stroke="${P.steel}" stroke-width="3" stroke-linecap="round"/><path d="M${x - 14} ${y - 46} Q${x} ${y - 30} ${x + 14} ${y - 46} Z" fill="${P.steel}" ${ink(3)}/></g>`;
}

function vendedoraArt(pose: Pose) {
  const s = vendedora.skin;
  const front =
    pose === "cheer"
      ? limb("M80 112 Q70 130 84 140", vendedora.top, 22) + aHand(86, 140, s) + limb("M140 112 Q166 92 168 60", vendedora.top, 22) + concha(168, 62, 18) + aHand(168, 60, s) + motion("M190 40 Q198 50 190 60")
      : limb("M80 112 Q70 130 84 140", vendedora.top, 22) + aHand(86, 140, s) + limb("M140 112 Q160 136 150 150", vendedora.top, 22) + concha(150, 152, -10) + aHand(150, 150, s);
  return adult(vendedora, `vda-${pose}`, pose, "stand", "", front);
}

const vendedorHead = kidFace({
  skin: P.skinLight,
  skinShade: P.skinLightShade,
  hairFront: () => `<path d="M54 44 Q56 26 70 24 L100 24 Q114 26 116 44 Q100 36 85 36 Q70 36 54 44 Z" fill="${P.woodDark}" ${ink(4.5)}/>` + hat(P.sky),
  mouth: (p) => `<path d="M71 63.5 Q78 57 85 62.5 Q92 57 99 63.5 Q92 68.5 85 65.2 Q78 68.5 71 63.5 Z" fill="${P.woodDark}"/>` + (p === "cheer" ? openMouth : smile),
});

function adultPlaid(base: string, line: string) {
  let d = "";
  for (let x = 76; x < 150; x += 12) d += `M${x} 94 L${x} 188 `;
  for (let y = 104; y < 188; y += 12) d += `M66 ${y} L154 ${y} `;
  return `<rect x="66" y="94" width="90" height="96" fill="${base}"/><path d="${d}" stroke="${line}" stroke-width="5" opacity="0.5"/>`;
}

const vendedor: Adult = { head: vendedorHead, skin: P.skinLight, top: P.tomato, topArt: () => adultPlaid(P.tomato, P.tomatoDeep), bottom: "#7c4527", skirt: false, shoes: P.woodDark, apron: P.white };

function cobOut(x: number, y: number) {
  return `<path d="M${x - 6} ${y + 10} Q${x - 18} ${y - 8} ${x - 4} ${y - 18} L${x} ${y + 6} Z" fill="${P.lime}" ${ink(2.5)}/><ellipse cx="${x}" cy="${y - 8}" rx="8" ry="18" fill="${P.sun}" ${ink(2.5)}/><path d="M${x - 6} ${y - 18} L${x + 6} ${y - 18} M${x - 7} ${y - 10} L${x + 7} ${y - 10} M${x - 7} ${y - 2} L${x + 7} ${y - 2}" stroke="${P.sunDeep}" stroke-width="2"/><path d="M${x + 6} ${y + 10} Q${x + 18} ${y - 6} ${x + 4} ${y - 16} L${x} ${y + 6} Z" fill="${P.lime}" ${ink(2.5)}/>`;
}

function vendedorArt(pose: Pose) {
  const s = vendedor.skin;
  const front =
    pose === "cheer"
      ? limb("M80 112 Q70 130 84 140", vendedor.top, 22) + aHand(86, 140, s) + limb("M140 112 Q164 90 166 58", vendedor.top, 22) + cobOut(168, 44) + aHand(166, 56, s)
      : limb("M80 112 Q70 130 84 140", vendedor.top, 22) + aHand(86, 140, s) + limb("M140 112 Q172 118 186 112", vendedor.top, 22) + cobOut(196, 100) + aHand(188, 112, s);
  return adult(vendedor, `vdo-${pose}`, pose, "stand", "", front);
}

const maeHead = kidFace({
  skin: P.skinTan,
  skinShade: P.skinTanShade,
  hairBack: `<path d="M50 40 Q36 80 50 110 L66 104 Q56 76 62 48 Z M120 40 Q134 80 120 110 L104 104 Q114 76 108 48 Z" fill="${P.woodDark}" ${ink(4)}/>`,
  hairFront: () => `<path d="M51 50 Q48 14 85 14 Q122 14 119 50 Q106 28 85 28 Q64 28 51 50 Z" fill="${P.woodDark}" ${ink(4.5)}/><circle cx="110" cy="24" r="7" fill="${P.sun}" ${ink(2.5)}/>`,
  mouth: (p) => (p === "cheer" ? openMouth : smile),
});

const mae: Adult = { head: maeHead, skin: P.skinTan, top: "#2f8a55", topArt: () => [[92, 120], [126, 128], [104, 154], [134, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${P.bubblegum}"/><circle cx="${x}" cy="${y}" r="2" fill="${P.white}"/>`).join(""), bottom: "#2f8a55", skirt: true, shoes: P.tomato };

export function smallKid(k: Festa, stance: "ready" | "relaxed", arms: string, tx: number, ty: number, sc: number, pose: Pose) {
  const kid: Festa = { ...k, legs: stance, prop: undefined };
  return `<g transform="translate(${tx} ${ty + ADULT_GROWTH - KID_GROWTH * sc}) scale(${sc})">${stretchKid(`${legs(kid)}${lower(kid)}${seatedTorso(kid, `sk-${tx}-${pose}`)}${arms}${head(kid, pose)}`)}</g>`;
}

function maeFilho(frame: "a" | "b") {
  const s = mae.skin;
  const kid = SEATED_REF.lenco;
  const kidArms = limb("M64 98 Q40 92 28 76", kid.shirt, 18) + hand(26, 74, kid.skin) + limb("M106 98 Q124 112 118 130", kid.shirt, 18) + hand(118, 132, kid.skin);
  const front = limb("M80 112 Q66 140 78 166", mae.top, 22) + aHand(80, 168, s) + limb("M140 112 Q160 132 176 158", mae.top, 22) + aHand(178, 160, s);
  return adultIn(adultLegs(mae, frame) + adultTorso(mae, `mae-${frame}`) + front + adultHead(mae.head, "idle") + smallKid(kid, frame === "a" ? "ready" : "relaxed", kidArms, 166, 112, 0.7, frame === "a" ? "cheer" : "idle"));
}

const vovoHead = kidFace({
  skin: P.skinBrown,
  skinShade: P.skinBrownShade,
  hairFront: () => `<path d="M50 50 Q48 36 58 32 Q60 44 56 52 Z M120 50 Q122 36 112 32 Q110 44 114 52 Z" fill="${P.white}" ${ink(3.5)}/>` + hat(P.leaf),
  mouth: (p) => `<path d="M71 63.5 Q78 57 85 62.5 Q92 57 99 63.5 Q92 68.5 85 65.2 Q78 68.5 71 63.5 Z" fill="${P.white}" ${ink(2.5)}/>` + (p === "cheer" ? openMouth : smile),
});

const vovoAdult: Adult = { head: vovoHead, skin: P.skinBrown, top: P.sun, topArt: () => `<path d="M100 98 L100 182 M120 98 L120 182" stroke="${P.sunDeep}" stroke-width="3"/>` + `<path d="M76 140 L144 140" stroke="${P.tomato}" stroke-width="8"/>`, bottom: "#5b4a8a", skirt: false, shoes: P.woodDark };

function bengala(x0: number, y0: number, x1: number, y1: number) {
  return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/><path d="M${x0} ${y0} Q${x0 - 4} ${y0 - 18} ${x0 - 18} ${y0 - 14}" stroke="${P.ink}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${x0} ${y0} Q${x0 - 4} ${y0 - 18} ${x0 - 18} ${y0 - 14}" stroke="${P.wood}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

function vovoDanca(frame: "a" | "b") {
  const s = vovoAdult.skin;
  const front =
    frame === "a"
      ? limb("M80 112 Q66 136 76 160", vovoAdult.top, 22) + aHand(78, 162, s) + limb("M140 112 Q160 140 168 166", vovoAdult.top, 22) + bengala(170, 166, 180, 246) + aHand(170, 166, s)
      : limb("M80 112 Q58 100 52 74", vovoAdult.top, 22) + aHand(50, 70, s) + limb("M140 112 Q166 88 176 54", vovoAdult.top, 22) + bengala(178, 50, 200, 116) + aHand(178, 52, s) + motion("M30 40 Q22 52 30 62 M206 24 Q214 34 206 44");
  return adult(vovoAdult, `vv-${frame}`, frame === "b" ? "cheer" : "idle", frame, "", front);
}

const mocaHead = kidFace({
  skin: P.skinDeep,
  skinShade: P.skinDeepShade,
  hairBack: `<circle cx="46" cy="32" r="18" fill="${P.plum900}" ${ink(4)}/><circle cx="124" cy="32" r="18" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M52 44 Q52 18 85 16 Q118 18 118 44 Q104 30 85 30 Q66 30 52 44 Z" fill="${P.plum900}" ${ink(4.5)}/><path d="M56 30 Q85 18 114 30" stroke="${P.bubblegum}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  mouth: (p) => (p === "cheer" ? openMouth : smile),
});

const moca: Adult = { head: mocaHead, skin: P.skinDeep, top: P.sun, topArt: () => [[90, 122], [128, 130], [100, 158], [134, 162]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${P.tomato}"/><circle cx="${x}" cy="${y}" r="2" fill="${P.white}"/>`).join(""), bottom: P.sun, skirt: true, shoes: P.mint };

function mocaPrato(frame: "a" | "b") {
  const s = moca.skin;
  const steam = frame === "a" ? "M132 66 Q124 54 132 42 M150 68 Q144 58 150 46" : "M134 64 Q142 52 134 40 M152 66 Q158 56 152 44";
  const plate = `<ellipse cx="142" cy="102" rx="44" ry="10" fill="${P.white}" ${ink(4)}/>` + pamonhaArt(124, 96) + pamonhaArt(146, 92) + pamonhaArt(162, 98) + `<path d="${steam}" stroke="${P.white}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  const front = limb("M80 112 Q74 134 88 146", moca.top, 22) + aHand(90, 146, s) + limb("M140 112 Q150 124 128 112", moca.top, 22) + plate + aHand(126, 108, s) + aHand(158, 108, s);
  return adult(moca, `mc-${frame}`, frame === "b" ? "cheer" : "idle", frame === "a" ? "a" : "b", "", front);
}

function pamonhaArt(x: number, y: number) {
  return `<path d="M${x - 14} ${y} Q${x - 16} ${y - 10} ${x - 6} ${y - 12} L${x + 8} ${y - 12} Q${x + 18} ${y - 6} ${x + 14} ${y} Z" fill="${P.lime}" ${ink(2.5)}/><path d="M${x} ${y - 12} L${x} ${y}" stroke="${P.limeDeep}" stroke-width="2.5"/>`;
}

function algodaoKid(frame: "a" | "b") {
  const k = SEATED_REF.algodao;
  const arms = frame === "a" ? limb("M64 98 Q50 120 62 142", k.shirt, 18) + hand(62, 145, k.skin) + limb("M106 98 Q130 118 134 110", k.shirt, 18) + candy(138, 108) + hand(136, 110, k.skin) : limb("M64 98 Q50 120 62 142", k.shirt, 18) + hand(62, 145, k.skin) + limb("M106 98 Q126 76 130 54", k.shirt, 18) + candy(130, 54) + hand(130, 54, k.skin);
  return standing({ ...k, prop: undefined }, `alg-${frame}`, frame === "a" ? "relaxed" : "ready", arms);
}

function cartaKid(frame: "a" | "b") {
  const k = SEATED_REF.oculos;
  const kid: Festa = { ...k, prop: undefined };
  const leg = (hip: number, knee: [number, number], foot: [number, number]) => limb(`M${hip} 140 L${knee[0]} ${knee[1]}`, kid.skin, 19) + limb(`M${knee[0]} ${knee[1] - 2} L${foot[0]} ${foot[1]}`, kid.skin, 19) + `<path d="M${foot[0] - 14} ${foot[1] - 2} L${foot[0] + 12} ${foot[1] - 2} Q${foot[0] + 16} ${foot[1] + 8} ${foot[0] + 10} ${foot[1] + 10} L${foot[0] - 14} ${foot[1] + 10} Z" fill="${kid.shoes}" ${ink(3.5)}/>`;
  const legsRun = frame === "a" ? leg(74, [56, 160], [44, 178]) + leg(96, [114, 156], [120, 182]) : leg(74, [80, 162], [70, 184]) + leg(96, [104, 160], [118, 172]);
  const arms = limb(`M64 98 Q48 ${frame === "a" ? 120 : 84} 40 ${frame === "a" ? 126 : 80}`, kid.shirt, 18) + hand(38, frame === "a" ? 128 : 78, kid.skin) + limb("M106 98 Q130 80 140 58", kid.shirt, 18) + envelope(146, 44, 14) + hand(140, 56, kid.skin) + motion("M10 110 L-14 110 M6 128 L-20 128 M14 92 L-8 92");
  return standIn(legsRun + lower(kid) + seatedTorso(kid, `ct-${frame}`) + arms + head(kid, "cheer"));
}

function duplaConversa(frame: "a" | "b") {
  const a = SEATED_REF.couro;
  const b = SEATED_REF.tiara;
  const armsA = limb("M64 98 Q50 120 62 142", a.shirt, 18) + hand(62, 145, a.skin) + (frame === "a" ? limb("M106 98 Q134 112 132 84", a.shirt, 18) + hand(132, 80, a.skin) : limb("M106 98 Q126 120 112 128", a.shirt, 18) + hand(112, 130, a.skin));
  const armsB = frame === "a" ? limb("M64 98 Q58 124 80 120", b.shirt, 18) + limb("M106 98 Q112 124 90 120", b.shirt, 18) + hand(80, 120, b.skin) + hand(90, 118, b.skin) : limb("M64 98 Q50 120 62 142", b.shirt, 18) + hand(62, 145, b.skin) + limb("M106 98 Q124 70 118 60", b.shirt, 18) + hand(116, 58, b.skin);
  const kidG = (k: Festa, arms: string, tx: number, pose: Pose, id: string) => `<g transform="translate(${tx} ${69 + ADULT_GROWTH - KID_GROWTH * 0.92}) scale(0.92)">${stretchKid(`${legs({ ...k, legs: "relaxed" })}${lower(k)}${seatedTorso(k, id)}${arms}${head(k, pose)}`)}</g>`;
  return adultIn(kidG(a, armsA, -40, "idle", `dca-${frame}`) + kidG(b, armsB, 104, frame === "a" ? "cheer" : "idle", `dcb-${frame}`));
}

export const PROP_BOX = { pad: 8, side: 44 } as const;

function banco() {
  const W = 220;
  const H = 70;
  const o = `<rect x="14" y="26" width="10" height="${H - 26}" fill="${P.woodDeep}" ${ink(3.5)}/><rect x="${W - 24}" y="26" width="10" height="${H - 26}" fill="${P.woodDeep}" ${ink(3.5)}/><rect x="0" y="14" width="${W}" height="16" rx="4" fill="${P.wood}" ${ink(4)}/><path d="M10 22 L${W - 10} 22" stroke="${P.woodDeep}" stroke-width="2.5"/><path d="M24 54 L${W - 24} 54" stroke="${P.woodDeep}" stroke-width="6"/><path d="M24 54 L${W - 24} 54" stroke="${P.ink}" stroke-width="1.5" opacity="0.5"/>`;
  return framed(W, H, o);
}

function mesa() {
  const W = 200;
  const H = 110;
  let checks = "";
  for (let i = 0; i < 10; i += 1) for (let j = 0; j < 3; j += 1) if ((i + j) % 2 === 0) checks += `<rect x="${i * 20}" y="${30 + j * 14}" width="20" height="14" fill="${P.tomato}" opacity="0.85"/>`;
  const o =
    `<rect x="24" y="60" width="12" height="${H - 60}" fill="${P.woodDeep}" ${ink(3.5)}/><rect x="${W - 36}" y="60" width="12" height="${H - 60}" fill="${P.woodDeep}" ${ink(3.5)}/>` +
    `<path d="M-6 30 L${W + 6} 30 L${W + 10} 72 L-10 72 Z" fill="${P.white}"/>` + `<g>${checks}</g>` + `<path d="M-6 30 L${W + 6} 30 L${W + 10} 72 L-10 72 Z" fill="none" ${ink(4)}/>` +
    `<ellipse cx="60" cy="26" rx="26" ry="7" fill="${P.white}" ${ink(3)}/>` + pamonhaArt(54, 24) + pamonhaArt(70, 22) +
    `<path d="M120 26 L124 4 L140 4 L144 26 Z" fill="${P.sunPale}" ${ink(3)}/><path d="M152 26 L155 8 L167 8 L170 26 Z" fill="${P.blush}" ${ink(3)}/>`;
  return framed(W, H, o);
}

function placa(kind: "fogueira" | "milho" | "coracao") {
  const W = 120;
  const H = 150;
  let icon = "";
  if (kind === "fogueira") icon = `<path d="M40 52 L80 52 M44 58 L76 46 M44 46 L76 58" stroke="${P.woodDeep}" stroke-width="5" stroke-linecap="round"/><path d="M46 46 Q42 22 60 6 Q62 22 70 16 Q80 30 74 46 Z" fill="${P.tangerine}" ${ink(2.5)}/><path d="M54 44 Q52 30 60 22 Q66 32 64 44 Z" fill="${P.sun}"/>`;
  else if (kind === "milho") icon = cobOut(60, 36);
  else icon = `<path d="M60 52 C40 38 42 16 60 26 C78 16 80 38 60 52 Z" fill="${P.tomato}" ${ink(3)}/>`;
  const o = `<rect x="54" y="50" width="12" height="${H - 50}" fill="${P.woodDeep}" ${ink(3.5)}/><path d="M6 0 L100 0 L118 32 L100 64 L6 64 Z" fill="${PLANK}" ${ink(4)}/><path d="M14 54 L96 54" stroke="${P.cream3}" stroke-width="3" stroke-linecap="round"/>` + `<g transform="translate(-2 4)">${icon}</g>`;
  return framed(W, H, o);
}

function cadeia(frame: "a" | "b") {
  const W = 210;
  const H = 280;
  const k = SEATED_REF.caipira;
  const inside = `<g transform="translate(18 64) scale(1.02)">${seatedTorso({ ...k }, `cd-${frame}`)}${limb("M64 98 Q40 70 44 52", k.shirt, 18)}${hand(46, 48, k.skin)}${limb("M106 98 Q130 70 126 52", k.shirt, 18)}${hand(124, 48, k.skin)}${head(k, frame === "a" ? "cheer" : "idle")}</g>`;
  let bars = "";
  for (let x = 34; x < W - 20; x += 24) bars += `<path d="M${x} 60 L${x} ${H - 40}" stroke="${P.ink}" stroke-width="9"/><path d="M${x} 60 L${x} ${H - 40}" stroke="${P.steel}" stroke-width="4"/>`;
  const sign = `<rect x="${W / 2 - 50}" y="8" width="100" height="40" rx="6" fill="${PLANK}" ${ink(3.5)}/><path d="M${W / 2 - 16} 30 C${W / 2 - 28} 22 ${W / 2 - 26} 12 ${W / 2 - 16} 18 C${W / 2 - 6} 12 ${W / 2 - 4} 22 ${W / 2 - 16} 30 Z" fill="${P.tomato}" ${ink(2)}/><rect x="${W / 2 + 4}" y="20" width="18" height="16" rx="3" fill="${P.sun}" ${ink(2.5)}/><path d="M${W / 2 + 7} 20 Q${W / 2 + 13} 8 ${W / 2 + 19} 20" stroke="${P.ink}" stroke-width="3" fill="none"/>`;
  const o =
    `<rect x="16" y="56" width="${W - 32}" height="${H - 92}" fill="#3a2f55" ${ink(4)}/>` + inside + bars +
    `<rect x="6" y="50" width="20" height="${H - 50}" fill="${P.wood}" ${ink(4)}/><rect x="${W - 26}" y="50" width="20" height="${H - 50}" fill="${P.wood}" ${ink(4)}/>` +
    `<rect x="0" y="${H - 44}" width="${W}" height="44" fill="${P.wood}" ${ink(4)}/><path d="M10 ${H - 22} L${W - 10} ${H - 22}" stroke="${P.woodDeep}" stroke-width="3"/>` +
    `<path d="M-8 56 L${W + 8} 56 L${W - 10} 36 L10 36 Z" fill="${STRAW}" ${ink(4)}/>` + sign;
  return framed(W, H, o);
}

export const STANDING_KIDS = ["caipira", "trancas", "florida", "lenco"] as const;
export const DANCERS = ["caipira", "trancas", "lenco", "florida", "milheiro", "pipoqueira"] as const;
export const BAND = { sanfona: "caipira", zabumba: "lenco", triangulo: "trancas" } as const;

export function juninaSheet(): Sheet {
  const out: Sheet = {};
  for (const [name, k] of Object.entries(SEATED)) for (const pose of ["idle", "cheer"] as const) out[`torcida-${name}-${pose}`] = thin(seated(name, k, pose), CROWD_LINE);
  for (const name of STANDING_KIDS) for (const pose of ["idle", "cheer"] as const) out[`festa-${name}-${pose}`] = thin(festaKid(name, SEATED[name], pose), FINISH_LINE);
  for (const name of DANCERS) for (const frame of ["a", "b"] as const) out[`danca-${name}-${frame}`] = dancer(name, SEATED[name], frame);
  for (const [name, kid] of Object.entries(BAND)) for (const frame of ["a", "b"] as const) out[`banda-${name}-${frame}`] = band(name, SEATED[kid], frame);
  for (const frame of ["a", "b"] as const) {
    out[`gente-vendedora-${frame}`] = vendedoraArt(frame === "a" ? "idle" : "cheer");
    out[`gente-vendedor-${frame}`] = vendedorArt(frame === "a" ? "idle" : "cheer");
    out[`gente-mae-filho-${frame}`] = maeFilho(frame);
    out[`gente-vovo-danca-${frame}`] = vovoDanca(frame);
    out[`gente-moca-prato-${frame}`] = mocaPrato(frame);
    out[`gente-algodao-${frame}`] = algodaoKid(frame);
    out[`gente-carta-${frame}`] = cartaKid(frame);
    out[`gente-conversa-${frame}`] = duplaConversa(frame);
    out[`cadeia-${frame}`] = thin(cadeia(frame), 0.9);
  }
  out.banco = banco();
  out.mesa = mesa();
  for (const kind of ["fogueira", "milho", "coracao"] as const) out[`placa-${kind}`] = placa(kind);
  return out;
}
