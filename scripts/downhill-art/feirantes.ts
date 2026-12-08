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

function standing(a: Adult, pose: Pose, behind: string, front: string, over = "") {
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
  o.push(over);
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

const kidHand = (x: number, y: number, skin: string) => hand(x, y, skin, 8);

function orange(x: number, y: number, r = 13) {
  return (
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.tangerine}" ${ink(3.5)}/>` +
    `<circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="${P.white}" opacity="0.55"/>` +
    `<path d="M${x} ${y - r} Q${x + 8} ${y - r - 8} ${x + 12} ${y - r - 2} Q${x + 6} ${y - r + 2} ${x} ${y - r} Z" fill="${P.leaf}" ${ink(2.5)}/>`
  );
}

function orangeBag(x: number, y: number) {
  const fruit = [[-16, 16], [2, 13], [18, 17], [-8, 31], [10, 33]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="11" fill="${P.tangerine}" ${ink(3)}/>`).join("");
  return (
    `<path d="M${x - 30} ${y + 4} Q${x - 38} ${y + 40} ${x} ${y + 48} Q${x + 38} ${y + 40} ${x + 30} ${y + 4} Z" fill="${P.tangerineDeep}" ${ink(4)}/>` +
    fruit +
    `<path d="M${x - 28} ${y + 8} L${x + 6} ${y + 46} M${x - 12} ${y + 5} L${x + 22} ${y + 40} M${x + 28} ${y + 8} L${x - 6} ${y + 46} M${x + 12} ${y + 5} L${x - 22} ${y + 40}" stroke="${P.tomatoDeep}" stroke-width="2.5" opacity="0.8"/>` +
    `<path d="M${x - 30} ${y + 4} Q${x - 38} ${y + 40} ${x} ${y + 48} Q${x + 38} ${y + 40} ${x + 30} ${y + 4}" fill="none" ${ink(4)}/>` +
    `<rect x="${x - 32}" y="${y - 2}" width="64" height="10" rx="4" fill="${P.tomato}" ${ink(3.5)}/>`
  );
}

const STRAW = "#f2cf73";
const GRAY_HAIR = "#d8d3e3";

const orangeHead: Kid = {
  skin: P.skinFair,
  skinShade: P.skinFairShade,
  shirt: P.lime,
  shirtShade: P.limeDeep,
  shorts: P.steelDeep,
  socks: P.white,
  shoes: P.woodDark,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M51 58 Q46 40 56 32 L66 34 Q58 44 60 58 Z" fill="${GRAY_HAIR}" ${ink(3.5)}/><path d="M119 58 Q124 40 114 32 L104 34 Q112 44 110 58 Z" fill="${GRAY_HAIR}" ${ink(3.5)}/>` +
    `<path d="M58 30 Q58 -4 85 -4 Q112 -4 112 30 Z" fill="${STRAW}" ${ink(5)}/>` +
    `<path d="M66 8 L72 14 M80 2 L86 8 M96 4 L100 10 M104 14 L108 20" stroke="${P.sunDeep}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M58 20 Q85 13 112 20 L112 29 Q85 22 58 29 Z" fill="${P.tomato}" ${ink(3.5)}/>` +
    `<path d="M32 33 Q85 18 138 33 Q142 40 132 41 Q85 28 38 41 Q28 40 32 33 Z" fill="${STRAW}" ${ink(4.5)}/>`,
  arms: () => "",
  brows: () => `<path d="M64 38 Q72 31 81 36 M89 36 Q98 31 106 38" fill="none" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M64 38 Q72 31 81 36 M89 36 Q98 31 106 38" fill="none" stroke="${GRAY_HAIR}" stroke-width="4" stroke-linecap="round"/>`,
  mouth: (pose) => (pose === "cheer" ? openMouth : `<path d="M74 65 Q85 79 96 65 Z" fill="${P.white}" ${ink(4)}/>`),
};

const orangeMan: Adult = { skin: P.skinFair, shirt: P.lime, shirtShade: P.limeDeep, pants: "#4a5a78", shoe: P.woodDark, apron: null, head: orangeHead };

function feiranteLaranja(pose: Pose) {
  const s = orangeMan.skin;
  const straps = limb("M92 104 L97 176", P.tomato, 13) + limb("M128 104 L123 176", P.tomato, 13);
  if (pose === "cheer") {
    const behind = limb("M140 112 Q176 86 176 28", P.lime, 22) + orange(178, 8) + hand(176, 24, s) + limb("M80 112 Q44 86 44 28", P.lime, 22) + orange(42, 8) + hand(44, 24, s);
    return standing(orangeMan, pose, behind, straps);
  }
  const front = straps + limb("M80 112 Q64 140 90 150", P.lime, 22) + limb("M140 112 Q156 140 130 150", P.lime, 22) + orangeBag(110, 146) + hand(90, 150, s) + hand(130, 150, s);
  return standing(orangeMan, pose, "", front);
}

function bouquet(x: number, y: number) {
  const blooms: [number, number, number, string][] = [
    [-16, -14, 12, P.tomato],
    [16, -12, 12, P.bubblegum],
    [0, -27, 13, P.sun],
    [-7, -3, 10, P.plum300],
    [10, -1, 9, P.white],
  ];
  return (
    `<ellipse cx="${x - 20}" cy="${y - 6}" rx="9" ry="5" fill="${P.leaf}" transform="rotate(-30 ${x - 20} ${y - 6})" ${ink(3)}/>` +
    `<ellipse cx="${x + 20}" cy="${y - 4}" rx="9" ry="5" fill="${P.leaf}" transform="rotate(30 ${x + 20} ${y - 4})" ${ink(3)}/>` +
    blooms.map(([dx, dy, r, c]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="${c}" ${ink(3)}/><circle cx="${x + dx}" cy="${y + dy}" r="${r * 0.35}" fill="${c === P.sun ? P.tangerine : P.sun}"/>`).join("") +
    `<path d="M${x - 20} ${y} L${x + 20} ${y} L${x + 5} ${y + 46} L${x - 5} ${y + 46} Z" fill="${P.cream}" ${ink(4)}/>` +
    `<path d="M${x - 12} ${y + 2} L${x - 2} ${y + 42}" stroke="${P.cream3}" stroke-width="3"/>` +
    `<path d="M${x - 10} ${y + 18} L${x + 10} ${y + 18}" stroke="${P.bubblegum}" stroke-width="5" stroke-linecap="round"/>`
  );
}

const FLOWER_HAIR = P.woodDark;

const flowerHead: Kid = {
  skin: P.skinTan,
  skinShade: P.skinTanShade,
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: P.mintDeep,
  socks: P.white,
  shoes: P.bubblegum,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M49 56 Q42 10 85 9 Q128 10 121 56 Q117 34 100 28 Q91 26 85 36 Q79 26 70 28 Q53 34 49 56 Z" fill="${FLOWER_HAIR}" ${ink(5)}/>` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${52 + 9 * Math.cos((a * Math.PI) / 180)}" cy="${28 + 9 * Math.sin((a * Math.PI) / 180)}" r="7" fill="${P.tomato}" ${ink(3)}/>`).join("") +
    `<circle cx="52" cy="28" r="5" fill="${P.sun}" ${ink(2.5)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

const flowerLady: Adult = { skin: P.skinTan, shirt: P.white, shirtShade: P.cream2, pants: P.mintDeep, shoe: P.bubblegum, apron: null, skirt: true, head: flowerHead };

function braid() {
  const links = [[92, 98], [90, 110], [88, 122], [87, 134]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="8" fill="${FLOWER_HAIR}" ${ink(3.5)}/>`).join("");
  return links + `<rect x="80" y="140" width="14" height="7" rx="3" fill="${P.sun}" ${ink(3)}/><path d="M82 146 Q87 160 92 146 Z" fill="${FLOWER_HAIR}" ${ink(3)}/>`;
}

function feiranteFlores(pose: Pose) {
  const s = flowerLady.skin;
  const sleeve = (d: string) => limb(d, P.white, 25);
  if (pose === "cheer") {
    const behind = limb("M140 112 Q174 86 172 40", s, 20) + bouquet(174, 22) + hand(172, 40, s) + sleeve("M140 112 Q152 104 156 96") + limb("M80 112 Q56 86 60 50", s, 20) + hand(60, 48, s, 11) + sleeve("M80 112 Q70 104 68 96");
    return standing(flowerLady, pose, behind, braid());
  }
  const front = braid() + limb("M80 112 Q66 142 98 150", s, 20) + limb("M140 112 Q154 142 122 150", s, 20) + sleeve("M80 112 Q74 120 72 128") + sleeve("M140 112 Q146 120 148 128") + bouquet(110, 130) + hand(98, 150, s) + hand(122, 150, s);
  return standing(flowerLady, pose, "", front);
}

function lettuce(x: number, y: number, r = 24) {
  return (
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.lime}" ${ink(4)}/>` +
    `<path d="M${x - r * 0.7} ${y + r * 0.1} Q${x} ${y - r * 0.8} ${x + r * 0.7} ${y + r * 0.1}" fill="none" stroke="${P.limeDeep}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M${x - r * 0.4} ${y + r * 0.45} Q${x} ${y - r * 0.2} ${x + r * 0.4} ${y + r * 0.45}" fill="none" stroke="${P.limeDeep}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M${x} ${y - r * 0.3} L${x} ${y + r * 0.8}" stroke="${P.white}" stroke-width="3" opacity="0.7" stroke-linecap="round"/>` +
    `<path d="M${x - r} ${y} Q${x - r - 6} ${y - 10} ${x - r + 6} ${y - r * 0.6} M${x + r} ${y} Q${x + r + 6} ${y - 10} ${x + r - 6} ${y - r * 0.6}" fill="none" ${ink(3.5)}/>`
  );
}

const greensHead: Kid = {
  skin: P.skinDeep,
  skinShade: P.skinDeepShade,
  shirt: P.tomato,
  shirtShade: P.tomatoDeep,
  shorts: P.skyDeep,
  socks: P.white,
  shoes: P.woodDark,
  number: "",
  legs: "relaxed",
  hairFront: () => `<path d="M51 44 Q48 12 85 10 Q122 12 119 44 Q112 30 85 30 Q58 30 51 44 Z" fill="${P.plum900}" ${ink(5)}/><path d="M60 26 Q85 18 110 26" fill="none" stroke="${P.inkSoft}" stroke-width="3" opacity="0.7"/>`,
  arms: () => "",
  brows: () => `<path d="M65 38 L80 35 M90 35 L105 38" fill="none" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/>`,
  mouth: (pose) =>
    `<path d="M57 60 Q58 94 85 97 Q112 94 113 60 Q108 80 97 79 Q85 86 73 79 Q62 80 57 60 Z" fill="${P.plum900}" ${ink(4)}/>` +
    (pose === "cheer" ? `<path d="M76 64 Q85 80 94 64 Z" fill="#7a2a33" ${ink(3.5)}/>` : `<path d="M77 67 Q85 72 93 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`),
};

const greensMan: Adult = { skin: P.skinDeep, shirt: P.tomato, shirtShade: P.tomatoDeep, pants: P.skyDeep, shoe: P.woodDark, apron: P.skyDeep, head: greensHead };

function plaidArm(d: string) {
  return limb(d, P.tomato, 22) + `<path d="${d}" fill="none" stroke="${P.tomatoDeep}" stroke-width="13" stroke-dasharray="4 8"/>`;
}

function feiranteVerduras(pose: Pose) {
  const s = greensMan.skin;
  const plaid = `<path d="M78 124 L88 124 M77 144 L87 144 M78 164 L87 164 M132 124 L142 124 M133 144 L143 144 M133 164 L142 164" stroke="${P.tomatoDeep}" stroke-width="4"/><rect x="100" y="132" width="20" height="14" rx="3" fill="#2a6fae" ${ink(3)}/>`;
  if (pose === "cheer") {
    const behind = plaidArm("M140 112 Q176 86 172 44") + lettuce(176, 18, 22) + hand(172, 40, s) + plaidArm("M80 112 Q54 88 56 50") + hand(56, 46, s, 11);
    return standing(greensMan, pose, behind, plaid);
  }
  const front = plaid + plaidArm("M80 112 Q64 140 92 150") + plaidArm("M140 112 Q156 140 128 150") + lettuce(110, 140) + hand(90, 152, s) + hand(130, 152, s);
  return standing(greensMan, pose, "", front);
}

const XEPA_SKIN = "#a8673f";

const grayCurls = [[55, 44, 10], [58, 30, 12], [70, 19, 13], [85, 15, 13], [100, 19, 13], [112, 30, 12], [115, 44, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GRAY_HAIR}" ${ink(4)}/>`).join("");

const xepaHead: Kid = {
  skin: XEPA_SKIN,
  skinShade: "#86502f",
  shirt: P.sun,
  shirtShade: P.sunDeep,
  shorts: P.plum600,
  socks: P.white,
  shoes: P.mintDeep,
  number: "",
  legs: "relaxed",
  hairFront: () => grayCurls + `<path d="M56 40 Q85 24 114 40 L111 28 Q85 12 59 28 Z" fill="${GRAY_HAIR}"/><circle cx="53" cy="67" r="4" fill="${P.white}" ${ink(2.5)}/><circle cx="117" cy="67" r="4" fill="${P.white}" ${ink(2.5)}/>`,
  arms: () => "",
  brows: (pose) => (pose === "cheer" ? `<path d="M65 34 Q72.8 29 80 33 M90 33 Q97.2 29 105 34" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>` : browsSoft),
  mouth: (pose) => (pose === "cheer" ? `<path d="M74 62 Q85 90 96 62 Z" fill="#7a2a33" ${ink(4)}/><path d="M79 76 Q85 70 91 76 Q85 82 79 76 Z" fill="${P.blush}"/>` : smile),
};

const xepaLady: Adult = { skin: XEPA_SKIN, shirt: P.sun, shirtShade: P.sunDeep, pants: P.plum600, shoe: P.mintDeep, apron: P.bubblegum, head: xepaHead };

function basin(x: number, y: number) {
  const tomatoes = [[-20, -8], [0, -12], [19, -8], [-9, -20], [10, -21]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="10" fill="${P.tomato}" ${ink(3)}/><path d="M${x + dx - 4} ${y + dy - 9} L${x + dx} ${y + dy - 6} L${x + dx + 4} ${y + dy - 9}" fill="none" stroke="${P.leaf}" stroke-width="3" stroke-linecap="round"/>`).join("");
  return tomatoes + `<path d="M${x - 38} ${y - 4} L${x + 38} ${y - 4} Q${x + 32} ${y + 24} ${x} ${y + 26} Q${x - 32} ${y + 24} ${x - 38} ${y - 4} Z" fill="${P.steel}" ${ink(4)}/><path d="M${x - 40} ${y - 4} L${x + 40} ${y - 4}" ${ink(7)}/><path d="M${x - 24} ${y + 6} Q${x - 20} ${y + 16} ${x - 8} ${y + 19}" fill="none" stroke="${P.white}" stroke-width="3.5" opacity="0.6" stroke-linecap="round"/>`;
}

function feiranteXepa(pose: Pose) {
  const s = xepaLady.skin;
  if (pose === "cheer") {
    const behind = limb("M140 112 Q168 86 164 48", P.sun, 22) + hand(164, 44, s, 11);
    const front = limb("M80 112 Q52 134 90 86", P.sun, 22);
    const over = `<ellipse cx="94" cy="80" rx="8" ry="13" fill="${s}" transform="rotate(-28 94 80)" ${ink(4)}/>`;
    return standing(xepaLady, pose, behind, front, over);
  }
  const front = limb("M80 112 Q66 134 74 154", P.sun, 22) + limb("M140 112 Q154 134 146 154", P.sun, 22) + basin(110, 156) + hand(74, 154, s) + hand(146, 154, s);
  return standing(xepaLady, pose, "", front);
}

function pinwheel(x: number, y: number) {
  const colors = [P.tomato, P.sun, P.sky, P.bubblegum];
  const blades = colors.map((c, i) => `<path d="M${x} ${y} L${x + 20} ${y - 2} Q${x + 20} ${y - 20} ${x + 2} ${y - 20} Z" fill="${c}" transform="rotate(${i * 90} ${x} ${y})" ${ink(3)}/>`).join("");
  return blades + `<circle cx="${x}" cy="${y}" r="4" fill="${P.white}" ${ink(2.5)}/>`;
}

const stick = (x0: number, y0: number, x1: number, y1: number) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.wood}" stroke-width="3.5" stroke-linecap="round"/>`;

const PIN_SKIN = "#8a5634";

const pinwheelBoy: Kid = {
  skin: PIN_SKIN,
  skinShade: "#6d4026",
  shirt: P.sky,
  shirtShade: P.skyDeep,
  shorts: P.tomato,
  socks: P.white,
  shoes: P.sun,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairFront: () => `<path d="M52 46 Q48 14 85 14 Q122 14 118 46 Q110 30 85 30 Q60 30 52 46 Z" fill="${P.plum900}" ${ink(5)}/><path d="M82 16 Q88 0 102 4 Q92 8 92 18 Z" fill="${P.plum900}" ${ink(4)}/>`,
  arms: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q44 60 58 4", PIN_SKIN, 18) + kidHand(58, 2, PIN_SKIN) + stick(112, 4, 116, -40) + pinwheel(116, -44) + limb("M106 98 Q126 60 112 4", PIN_SKIN, 18) + kidHand(112, 2, PIN_SKIN)
      : limb("M64 98 Q52 116 58 132", PIN_SKIN, 18) + kidHand(58, 134, PIN_SKIN) + stick(116, 124, 124, 50) + pinwheel(124, 46) + limb("M106 98 Q124 112 116 124", PIN_SKIN, 18) + kidHand(116, 124, PIN_SKIN),
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function popsicle(x: number, y: number) {
  return stick(x, y + 18, x, y + 34) + `<rect x="${x - 12}" y="${y - 18}" width="24" height="38" rx="11" fill="${P.bubblegum}" ${ink(3.5)}/><path d="M${x - 5} ${y - 10} L${x - 5} ${y + 8}" stroke="${P.white}" stroke-width="4" opacity="0.6" stroke-linecap="round"/><path d="M${x + 12} ${y - 6} Q${x + 4} ${y - 4} ${x + 6} ${y - 14}" fill="none" ${ink(3)}/>`;
}

const POP_SKIN = P.skinFair;

const popsicleGirl: Kid = {
  skin: POP_SKIN,
  skinShade: P.skinFairShade,
  shirt: P.plum300,
  shirtShade: P.plum500,
  shorts: P.mintDeep,
  socks: P.white,
  shoes: P.bubblegum,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairBack: `<path d="M48 40 Q36 78 50 90 L120 90 Q134 78 122 40 Z" fill="${P.tangerine}" ${ink(5)}/>`,
  hairFront: () =>
    `<path d="M50 52 Q46 12 85 12 Q124 12 120 52 Q112 36 104 42 Q96 30 85 40 Q74 30 66 42 Q58 36 50 52 Z" fill="${P.tangerine}" ${ink(5)}/>` +
    `<path d="M53 34 Q85 14 117 34" fill="none" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M53 34 Q85 14 117 34" fill="none" stroke="${P.mint}" stroke-width="5.5" stroke-linecap="round"/>` +
    `<g fill="${P.tangerineDeep}"><circle cx="66" cy="62" r="2"/><circle cx="72" cy="65" r="2"/><circle cx="64" cy="67" r="2"/><circle cx="104" cy="62" r="2"/><circle cx="98" cy="65" r="2"/><circle cx="106" cy="67" r="2"/></g>`,
  arms: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q44 60 58 4", POP_SKIN, 18) + kidHand(58, 2, POP_SKIN) + popsicle(112, -30) + limb("M106 98 Q126 60 112 4", POP_SKIN, 18) + kidHand(112, 2, POP_SKIN)
      : limb("M64 98 Q52 116 58 132", POP_SKIN, 18) + kidHand(58, 134, POP_SKIN) + popsicle(138, 88) + limb("M106 98 Q132 112 136 120", POP_SKIN, 18) + kidHand(137, 121, POP_SKIN),
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function kidFigure(k: Kid, pose: Pose) {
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
    "feirante-laranja-idle": thin(feiranteLaranja("idle"), ADULT_LINE),
    "feirante-laranja-cheer": thin(feiranteLaranja("cheer"), ADULT_LINE),
    "feirante-flores-idle": thin(feiranteFlores("idle"), ADULT_LINE),
    "feirante-flores-cheer": thin(feiranteFlores("cheer"), ADULT_LINE),
    "feirante-verduras-idle": thin(feiranteVerduras("idle"), ADULT_LINE),
    "feirante-verduras-cheer": thin(feiranteVerduras("cheer"), ADULT_LINE),
    "feirante-xepa-idle": thin(feiranteXepa("idle"), ADULT_LINE),
    "feirante-xepa-cheer": thin(feiranteXepa("cheer"), ADULT_LINE),
    "menino-catavento-idle": thin(kidFigure(pinwheelBoy, "idle"), KID_LINE),
    "menino-catavento-cheer": thin(kidFigure(pinwheelBoy, "cheer"), KID_LINE),
    "menina-picole-idle": thin(kidFigure(popsicleGirl, "idle"), KID_LINE),
    "menina-picole-cheer": thin(kidFigure(popsicleGirl, "cheer"), KID_LINE),
    cartaz: cartaz(),
  };
}
