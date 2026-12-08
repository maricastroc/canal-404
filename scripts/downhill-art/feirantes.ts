import { head, legs, openMouth, svgOf, torso, type Kid, type Pose } from "./kids";
import { ADULT_LINE, framed, ink, KID_LINE, limb, P, thin, type Sheet } from "./kit";
import { ADULT_HEAD, stretchAdult } from "./stretch";
import { ADULT_BOX } from "./people";

const adultSvg = (body: string) => stretchAdult(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ADULT_BOX.x} ${ADULT_BOX.y} ${ADULT_BOX.w} ${ADULT_BOX.h}" width="${ADULT_BOX.w}" height="${ADULT_BOX.h}">${body}</svg>`);
const headAt = (k: Kid, pose: Pose) => `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`;
const hand = (x: number, y: number, skin: string, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}" ${ink(4)}/>`;
const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const browsSoft = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const BODY = "M80 104 Q110 96 140 104 Q150 140 144 174 Q110 182 76 174 Q70 140 80 104 Z";

type Adult = { skin: string; shirt: string; shirtShade: string; pants: string; shoe: string; apron: string | null; skirt?: boolean; head: Kid };

function standing(a: Adult, pose: Pose, behind: string, front: string) {
  const o: string[] = [];
  if (a.skirt) {
    o.push(limb("M100 196 L98 234", a.skin, 21), limb("M120 196 L122 234", a.skin, 21));
    o.push(`<path d="M80 166 L140 166 L152 206 L68 206 Z" fill="${a.pants}" ${ink(5)}/>`);
  } else {
    o.push(limb("M98 186 L96 234", a.pants, 22), limb("M122 186 L124 234", a.pants, 22));
    o.push(`<path d="M80 168 L140 168 L144 196 L114 198 L110 188 L106 198 L76 196 Z" fill="${a.pants}" ${ink(5)}/>`);
  }
  for (const x of [92, 128]) o.push(`<path d="M${x - 18} 246 L${x - 16} 232 L${x + 12} 232 Q${x + 22} 238 ${x + 20} 246 Z" fill="${a.shoe}" ${ink(4)}/>`);
  o.push(behind);
  o.push(`<path d="${BODY}" fill="${a.shirt}" ${ink(5)}/>`);
  o.push(`<path d="M128 102 Q142 106 144 120 L146 172 L132 176 Z" fill="${a.shirtShade}"/>`);
  if (a.apron) {
    o.push(`<path d="M88 118 Q110 112 132 118 L138 194 Q110 200 82 194 Z" fill="${a.apron}" ${ink(4.5)}/>`);
    o.push(`<path d="M88 118 L96 102 M132 118 L124 102" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`);
    o.push(`<rect x="96" y="150" width="28" height="20" rx="4" fill="none" stroke="${P.ink}" stroke-width="3" opacity="0.55"/>`);
  }
  o.push(`<path d="${BODY}" fill="none" ${ink(5)}/>`);
  o.push(front);
  o.push(limb("M110 88 L110 100", a.skin, 23));
  o.push(headAt(a.head, pose));
  return adultSvg(o.join(""));
}

function bananas(x: number, y: number, rot = 0) {
  const one = (dx: number, tilt: number) =>
    `<path d="M${x + dx} ${y} Q${x + dx - 14} ${y + 26} ${x + dx + 2} ${y + 50} Q${x + dx + 8} ${y + 26} ${x + dx + 4} ${y}" transform="rotate(${tilt} ${x} ${y})" fill="${P.sun}" ${ink(3.5)}/>`;
  return (
    `<g transform="rotate(${rot} ${x} ${y + 20})">` +
    one(-14, 22) +
    one(-6, 10) +
    one(2, 0) +
    one(10, -12) +
    one(16, -24) +
    `<rect x="${x - 6}" y="${y - 12}" width="12" height="16" rx="3" fill="${P.woodDark}" ${ink(3)}/>` +
    `</g>`
  );
}

function pineapple(x: number, y: number) {
  const crown = [-14, -6, 0, 6, 14].map((d, i) => `<path d="M${x + d * 0.4} ${y - 26} L${x + d} ${y - 52 + Math.abs(d) * 0.9} L${x + d * 0.4 + (i % 2 ? 4 : -4)} ${y - 26} Z" fill="${P.leaf}" ${ink(3)}/>`).join("");
  return (
    crown +
    `<ellipse cx="${x}" cy="${y}" rx="22" ry="29" fill="${P.sun}" ${ink(4)}/>` +
    `<path d="M${x - 16} ${y - 14} L${x + 14} ${y + 20} M${x - 20} ${y + 2} L${x + 2} ${y + 26} M${x - 4} ${y - 26} L${x + 20} ${y + 2} M${x + 16} ${y - 14} L${x - 14} ${y + 20} M${x + 20} ${y + 2} L${x - 2} ${y + 26} M${x + 4} ${y - 26} L${x - 20} ${y + 2}" stroke="${P.sunDeep}" stroke-width="3"/>`
  );
}

const bananaHead: Kid = {
  skin: P.skinBrown,
  skinShade: P.skinBrownShade,
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: P.plum700,
  socks: P.white,
  shoes: P.ink,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 52 Q46 30 54 28 L116 28 Q124 30 120 52 Q114 36 85 34 Q56 36 50 52 Z" fill="${P.plum900}" ${ink(4.5)}/>` +
    `<path d="M52 28 Q52 -4 85 -4 Q118 -4 118 28 Z" fill="${P.tomato}" ${ink(5)}/>` +
    `<path d="M85 -3 L85 28" stroke="${P.tomatoDeep}" stroke-width="5"/><circle cx="85" cy="-3" r="4" fill="${P.tomatoDeep}" ${ink(2.5)}/>` +
    `<path d="M50 28 Q85 20 120 28 Q127 32 119 35 Q85 28 51 35 Q43 32 50 28 Z" fill="${P.tomato}" ${ink(4)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => `<path d="M72 63 Q78 58 85 62 Q92 58 98 63 Q92 68 85 65 Q78 68 72 63 Z" fill="${P.plum900}" ${ink(3)}/>` + (pose === "cheer" ? `<path d="M77 70 Q85 82 93 70 Z" fill="#7a2a33" ${ink(3.5)}/>` : `<path d="M79 72 Q85 76 91 71" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
};

const bananaMan: Adult = { skin: P.skinBrown, shirt: P.white, shirtShade: P.cream2, pants: P.plum700, shoe: P.ink, apron: P.leaf, head: bananaHead };

function feiranteBanana(pose: Pose) {
  const s = bananaMan.skin;
  if (pose === "cheer") {
    const behind = limb("M140 112 Q166 84 160 46", P.white, 22) + bananas(160, 2, -8) + hand(160, 44, s) + limb("M80 112 Q56 86 62 50", P.white, 22) + hand(62, 46, s, 11);
    return standing(bananaMan, pose, behind, "");
  }
  const front = limb("M80 112 Q66 138 92 146", P.white, 22) + limb("M140 112 Q154 138 128 146", P.white, 22) + bananas(110, 116, 0) + hand(94, 146, s) + hand(126, 146, s);
  return standing(bananaMan, pose, "", front);
}

const scarfHead: Kid = {
  skin: P.skinDeep,
  skinShade: P.skinDeepShade,
  shirt: P.sky,
  shirtShade: P.skyDeep,
  shorts: P.plum700,
  socks: P.white,
  shoes: P.tomato,
  number: "",
  legs: "relaxed",
  hairBack: `<path d="M110 22 Q140 30 136 58 L120 50 Z" fill="${P.sun}" ${ink(4)}/>`,
  hairFront: () =>
    `<path d="M48 56 Q42 10 85 8 Q128 10 122 56 Q114 34 85 32 Q56 34 48 56 Z" fill="${P.sun}" ${ink(5)}/>` +
    `<g fill="${P.white}"><circle cx="66" cy="24" r="3.5"/><circle cx="86" cy="16" r="3.5"/><circle cx="104" cy="24" r="3.5"/><circle cx="76" cy="34" r="3"/><circle cx="96" cy="34" r="3"/></g>` +
    `<circle cx="130" cy="30" r="7" fill="${P.sun}" ${ink(3.5)}/>` +
    `<circle cx="52" cy="68" r="5" fill="none" stroke="${P.sunDeep}" stroke-width="3"/><circle cx="118" cy="68" r="5" fill="none" stroke="${P.sunDeep}" stroke-width="3"/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

const pineappleLady: Adult = { skin: P.skinDeep, shirt: P.sky, shirtShade: P.skyDeep, pants: P.plum700, shoe: P.tomato, apron: P.tangerine, skirt: true, head: scarfHead };

function feiranteAbacaxi(pose: Pose) {
  const s = pineappleLady.skin;
  if (pose === "cheer") {
    const behind = limb("M140 112 Q168 84 162 50", P.sky, 22) + pineapple(166, 16) + hand(162, 46, s) + limb("M80 112 Q56 86 62 52", P.sky, 22) + hand(62, 48, s, 11);
    return standing(pineappleLady, pose, behind, "");
  }
  const front = limb("M80 112 Q66 140 92 150", P.sky, 22) + limb("M140 112 Q154 140 128 150", P.sky, 22) + pineapple(110, 138) + hand(92, 150, s) + hand(128, 150, s);
  return standing(pineappleLady, pose, "", front);
}

function pastel(x: number, y: number, rot: number) {
  return (
    `<g transform="rotate(${rot} ${x} ${y})">` +
    `<path d="M${x - 30} ${y + 6} Q${x} ${y - 30} ${x + 30} ${y + 6} Z" fill="${P.sun}" ${ink(4)}/>` +
    `<path d="M${x - 26} ${y + 6} L${x + 26} ${y + 6}" stroke="${P.sunDeep}" stroke-width="3" stroke-dasharray="4 5"/>` +
    `<path d="M${x - 34} ${y + 6} L${x + 34} ${y + 6} L${x + 26} ${y + 20} L${x - 26} ${y + 20} Z" fill="${P.white}" ${ink(3.5)}/>` +
    `</g>`
  );
}

function cup(x: number, y: number) {
  return (
    `<path d="M${x + 4} ${y - 18} L${x + 10} ${y - 40}" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${x + 4} ${y - 18} L${x + 10} ${y - 40}" stroke="${P.bubblegum}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M${x - 15} ${y - 18} L${x + 15} ${y - 18} L${x + 11} ${y + 18} L${x - 11} ${y + 18} Z" fill="#e8ef9a" ${ink(4)}/>` +
    `<path d="M${x - 13} ${y - 8} L${x + 13} ${y - 8}" stroke="#c9d36a" stroke-width="4"/>`
  );
}

const pastelHead: Kid = {
  skin: P.skinLight,
  skinShade: P.skinLightShade,
  shirt: P.mint,
  shirtShade: P.mintDeep,
  shorts: P.wood,
  socks: P.white,
  shoes: P.white,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 50 Q46 12 85 10 Q124 12 120 50 Q116 30 100 26 Q86 34 70 28 Q56 32 50 50 Z" fill="${P.wood}" ${ink(5)}/>` +
    `<circle cx="72.8" cy="50" r="11" fill="none" stroke="${P.ink}" stroke-width="4"/><circle cx="97.2" cy="50" r="11" fill="none" stroke="${P.ink}" stroke-width="4"/><path d="M83.8 50 L86.2 50" stroke="${P.ink}" stroke-width="4"/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => `<path d="M62 62 Q66 92 85 94 Q104 92 108 62 Q100 78 85 78 Q70 78 62 62 Z" fill="${P.wood}" ${ink(4)}/>` + (pose === "cheer" ? `<path d="M77 66 Q85 80 93 66 Z" fill="#7a2a33" ${ink(3.5)}/>` : `<path d="M78 69 Q85 73 92 69" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
};

const pastelGuy: Adult = { skin: P.skinLight, shirt: P.mint, shirtShade: P.mintDeep, pants: P.wood, shoe: P.white, apron: null, head: pastelHead };

function mocoPastel(pose: Pose) {
  const s = pastelGuy.skin;
  if (pose === "cheer") {
    const behind = limb("M140 112 Q166 84 160 50", P.mint, 22) + pastel(162, 26, -10) + hand(160, 46, s) + limb("M80 112 Q56 86 62 54", P.mint, 22) + cup(60, 34) + hand(62, 52, s);
    return standing(pastelGuy, pose, behind, "");
  }
  const front = limb("M80 112 Q64 140 70 166", P.mint, 22) + cup(70, 176) + hand(70, 168, s) + limb("M140 112 Q156 136 136 142", P.mint, 22) + pastel(130, 130, -14) + hand(136, 142, s);
  return standing(pastelGuy, pose, "", front);
}

function slice(x: number, y: number, rot: number) {
  return (
    `<g transform="rotate(${rot} ${x} ${y})">` +
    `<path d="M${x - 34} ${y - 6} Q${x} ${y + 40} ${x + 34} ${y - 6} Z" fill="${P.leaf}" ${ink(4)}/>` +
    `<path d="M${x - 28} ${y - 6} Q${x} ${y + 30} ${x + 28} ${y - 6} Z" fill="${P.tomato}"/>` +
    `<path d="M${x - 34} ${y - 6} L${x + 34} ${y - 6}" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>` +
    `<g fill="${P.ink}"><ellipse cx="${x - 12}" cy="${y + 2}" rx="2" ry="3.5"/><ellipse cx="${x}" cy="${y + 8}" rx="2" ry="3.5"/><ellipse cx="${x + 12}" cy="${y + 2}" rx="2" ry="3.5"/></g>` +
    `</g>`
  );
}

const MELON_SKIN = P.skinTan;
const melonGirl: Kid = {
  skin: MELON_SKIN,
  skinShade: P.skinTanShade,
  shirt: P.bubblegum,
  shirtShade: P.bubblegumDeep,
  shorts: P.sky,
  socks: MELON_SKIN,
  shoes: P.sun,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairBack: `<circle cx="48" cy="22" r="17" fill="${P.plum900}" ${ink(4)}/><circle cx="122" cy="22" r="17" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M51 50 Q46 14 85 14 Q124 14 119 50 Q112 32 98 30 Q84 36 70 30 Q58 34 51 50 Z" fill="${P.plum900}" ${ink(5)}/>` + `<path d="M60 26 L70 34 M66 20 L76 30" stroke="${P.sun}" stroke-width="4" stroke-linecap="round"/>`,
  arms: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q44 60 64 2", MELON_SKIN, 18) + limb("M106 98 Q126 60 106 2", MELON_SKIN, 18) + slice(85, -22, 0) + hand(64, 0, MELON_SKIN, 8) + hand(106, 0, MELON_SKIN, 8)
      : limb("M64 98 Q52 118 72 126", MELON_SKIN, 18) + limb("M106 98 Q118 118 98 126", MELON_SKIN, 18) + slice(85, 116, 0) + hand(72, 124, MELON_SKIN, 8) + hand(98, 124, MELON_SKIN, 8),
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function meninaMelancia(pose: Pose) {
  const k = melonGirl;
  const arms = k.arms(pose, k);
  return svgOf(legs(k) + (pose === "cheer" ? arms : "") + torso(k) + (pose === "cheer" ? "" : arms) + head(k, pose));
}

export const CARTAZ_W = 300;
export const CARTAZ_H = 400;

function cartaz() {
  const o: string[] = [];
  const stick = (x: number) => `<path d="M${x} 60 L${x + 4} ${CARTAZ_H}" stroke="${P.ink}" stroke-width="13" stroke-linecap="round"/><path d="M${x} 60 L${x + 4} ${CARTAZ_H}" stroke="${P.wood}" stroke-width="6" stroke-linecap="round"/>`;
  o.push(stick(60), stick(236));
  o.push(`<g transform="rotate(-4 150 100)">`);
  o.push(`<path d="M10 34 L290 28 L294 168 L14 174 Z" fill="${P.ink}" transform="translate(5 7)"/>`);
  o.push(`<path d="M10 34 L290 28 L294 168 L14 174 Z" fill="#fff04d" ${ink(4.5)}/>`);
  o.push(`<path d="M20 44 L282 38" stroke="${P.white}" stroke-width="6" opacity="0.5" stroke-linecap="round"/>`);
  for (const [x, y, r] of [[22, 36, -30], [280, 30, 30], [26, 168, 30], [284, 162, -30]] as const) o.push(`<rect x="${x - 16}" y="${y - 6}" width="32" height="12" fill="${P.cream}" opacity="0.85" transform="rotate(${r} ${x} ${y})" ${ink(2)}/>`);
  o.push(`</g>`);
  return framed(CARTAZ_W, CARTAZ_H, o.join(""));
}

export function feirantesSheet(): Sheet {
  return {
    "feirante-banana-idle": thin(feiranteBanana("idle"), ADULT_LINE),
    "feirante-banana-cheer": thin(feiranteBanana("cheer"), ADULT_LINE),
    "feirante-abacaxi-idle": thin(feiranteAbacaxi("idle"), ADULT_LINE),
    "feirante-abacaxi-cheer": thin(feiranteAbacaxi("cheer"), ADULT_LINE),
    "moco-pastel-idle": thin(mocoPastel("idle"), ADULT_LINE),
    "moco-pastel-cheer": thin(mocoPastel("cheer"), ADULT_LINE),
    "menina-melancia-idle": thin(meninaMelancia("idle"), KID_LINE),
    "menina-melancia-cheer": thin(meninaMelancia("cheer"), KID_LINE),
    cartaz: cartaz(),
  };
}
