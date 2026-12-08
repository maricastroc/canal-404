import { head, legs, openMouth, svgOf, torso, type Kid, type Pose } from "./kids";
import { ADULT_LINE, framed, ink, KID_LINE, limb, P, thin, type Sheet } from "./kit";
import { ADULT_BOX } from "./people";
import { ADULT_HEAD, SEATED_ADULT_HEAD, stretchAdult } from "./stretch";

const adultSvg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ADULT_BOX.x} ${ADULT_BOX.y} ${ADULT_BOX.w} ${ADULT_BOX.h}" width="${ADULT_BOX.w}" height="${ADULT_BOX.h}">${body}</svg>`;
const seatedHead = (k: Kid, pose: Pose) => `<g transform="${SEATED_ADULT_HEAD}">${head(k, pose)}</g>`;
const standingHead = (k: Kid, pose: Pose) => `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`;

const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const browsSoft = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const hand = (x: number, y: number, skin: string, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}" ${ink(4)}/>`;

function chairBack(color: string, shade: string) {
  return (
    limb("M82 196 L78 240", shade, 13) +
    limb("M138 196 L142 240", shade, 13) +
    `<path d="M60 124 Q60 104 78 104 L142 104 Q160 104 160 124 L156 194 L64 194 Z" fill="${color}" ${ink(4.5)}/>` +
    `<path d="M70 118 L150 118 M70 132 L150 132 M72 146 L148 146" stroke="${shade}" stroke-width="5" stroke-linecap="round"/>` +
    limb("M62 148 Q44 150 46 168 L54 196", color, 15) +
    limb("M158 148 Q176 150 174 168 L166 196", color, 15)
  );
}

function chairFront(color: string) {
  return limb("M58 198 L50 242", color, 15) + limb("M162 198 L170 242", color, 15) + `<rect x="48" y="186" width="124" height="15" rx="7" fill="${color}" ${ink(4)}/>`;
}

function seatedLegs(skin: string, slipper: string, strap: string) {
  const foot = (x: number) => `<ellipse cx="${x}" cy="241" rx="17" ry="6" fill="${slipper}" ${ink(3.5)}/><path d="M${x - 7} 239 L${x} 232 L${x + 7} 239" fill="none" stroke="${strap}" stroke-width="4" stroke-linecap="round"/>`;
  return limb("M90 204 L88 236", skin, 21) + limb("M130 204 L132 236", skin, 21) + foot(86) + foot(134);
}

const SEAT_TORSO = "M78 130 Q110 122 142 130 Q152 160 148 194 Q110 202 72 194 Q68 160 78 130 Z";

const TIAO_SKIN = P.skinDeep;
const tiaoHead: Kid = {
  skin: TIAO_SKIN,
  skinShade: P.skinDeepShade,
  shirt: P.sky,
  shirtShade: P.skyDeep,
  shorts: P.wood,
  socks: TIAO_SKIN,
  shoes: P.sun,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 56 Q46 44 54 38 L58 58 Z M120 56 Q124 44 116 38 L112 58 Z" fill="${P.cream2}" ${ink(4)}/>` +
    `<path d="M50 40 Q50 6 85 6 Q120 6 120 40 Z" fill="${P.steelDeep}" ${ink(5)}/>` +
    `<path d="M66 18 Q85 10 104 18" fill="none" stroke="${P.steel}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M44 40 Q85 52 126 40" fill="none" stroke="${P.ink}" stroke-width="13" stroke-linecap="round"/><path d="M44 40 Q85 52 126 40" fill="none" stroke="${P.steelDeep}" stroke-width="6" stroke-linecap="round"/>`,
  arms: () => "",
  brows: () => `<path d="M64 36 Q72.8 31 81 36 M89 36 Q97.2 31 106 36" fill="none" stroke="${P.cream2}" stroke-width="6" stroke-linecap="round"/><path d="M64 36 Q72.8 31 81 36 M89 36 Q97.2 31 106 36" fill="none" stroke="${P.ink}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>`,
  mouth: (pose) =>
    (pose === "cheer" ? `<path d="M77 69 Q85 84 93 69 Z" fill="#7a2a33" ${ink(3.5)}/>` : `<path d="M79 72 Q85 76 91 71" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`) +
    `<path d="M68 63 Q76 55 85 60 Q94 55 102 63 Q94 71 85 66 Q76 71 68 63 Z" fill="${P.white}" ${ink(3)}/>`,
};

function radio(x: number, y: number) {
  return (
    `<path d="M${x + 10} ${y - 10} L${x + 22} ${y - 40}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="${x + 22}" cy="${y - 41}" r="3.5" fill="${P.ink}"/>` +
    `<rect x="${x - 18}" y="${y - 12}" width="36" height="26" rx="5" fill="${P.tomato}" ${ink(4)}/>` +
    `<circle cx="${x - 6}" cy="${y + 1}" r="7" fill="${P.cream2}" ${ink(3)}/><path d="M${x - 10} ${y + 1} L${x - 2} ${y + 1} M${x - 6} ${y - 3} L${x - 6} ${y + 5}" stroke="${P.plum500}" stroke-width="1.5"/>` +
    `<rect x="${x + 5}" y="${y - 6}" width="9" height="5" rx="1.5" fill="${P.sunPale}" ${ink(2)}/>`
  );
}

function tiao(pose: Pose) {
  const o: string[] = [chairBack(P.white, P.cream3), seatedLegs(TIAO_SKIN, P.sun, P.tomato), chairFront(P.white)];
  if (pose === "cheer") o.push(limb("M140 138 Q166 112 162 74", P.sky, 22), radio(164, 62), hand(162, 72, TIAO_SKIN), limb("M80 138 Q56 112 60 76", P.sky, 22), hand(60, 72, TIAO_SKIN, 11));
  o.push(`<path d="${SEAT_TORSO}" fill="${P.sky}" ${ink(5)}/>`);
  o.push(`<path d="M110 128 L110 196" stroke="${P.skyDeep}" stroke-width="3"/><circle cx="110" cy="146" r="3" fill="${P.white}"/><circle cx="110" cy="164" r="3" fill="${P.white}"/><circle cx="110" cy="182" r="3" fill="${P.white}"/>`);
  o.push(`<path d="M96 128 L110 142 L124 128" fill="${P.skyPale}" ${ink(4)}/>`);
  o.push(`<path d="M68 184 L152 184 Q160 196 156 210 L64 210 Q60 196 68 184 Z" fill="${P.wood}" ${ink(4.5)}/><path d="M110 188 L110 208" stroke="${P.woodDeep}" stroke-width="3"/>`);
  o.push(`<circle cx="90" cy="208" r="12" fill="${TIAO_SKIN}" ${ink(4)}/><circle cx="130" cy="208" r="12" fill="${TIAO_SKIN}" ${ink(4)}/>`);
  if (pose !== "cheer") o.push(limb("M80 140 Q60 160 66 180", P.sky, 22), hand(66, 184, TIAO_SKIN), limb("M140 140 Q156 166 140 180", P.sky, 22), radio(132, 190), hand(140, 182, TIAO_SKIN));
  o.push(limb("M110 118 L110 130", TIAO_SKIN, 23));
  o.push(seatedHead(tiaoHead, pose));
  return adultSvg(o.join(""));
}

const CIDA_SKIN = P.skinLight;
const ROBE = P.bubblegum;
const ROBE_DEEP = P.bubblegumDeep;
const curler = (x: number, y: number, rot: number, color: string) => `<rect x="${x - 9}" y="${y - 6}" width="18" height="12" rx="5" fill="${color}" transform="rotate(${rot} ${x} ${y})" ${ink(3.5)}/>`;
const cidaHead: Kid = {
  skin: CIDA_SKIN,
  skinShade: P.skinLightShade,
  shirt: ROBE,
  shirtShade: ROBE_DEEP,
  shorts: ROBE,
  socks: CIDA_SKIN,
  shoes: ROBE,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 56 Q44 16 85 14 Q126 16 120 56 Q114 38 100 34 Q86 40 70 36 Q56 40 50 56 Z" fill="${P.plum300}" ${ink(5)}/>` +
    curler(60, 26, -40, P.sky) +
    curler(76, 14, -15, P.lime) +
    curler(94, 14, 15, P.sun) +
    curler(110, 26, 40, P.mint) +
    curler(85, 30, 0, P.tangerine),
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function towel(x: number, y: number, flap: boolean) {
  const d = flap ? `M${x} ${y} Q${x + 22} ${y - 14} ${x + 46} ${y - 2} L${x + 50} ${y + 26} Q${x + 26} ${y + 14} ${x + 4} ${y + 28} Z` : `M${x - 22} ${y} L${x + 22} ${y} L${x + 24} ${y + 22} L${x - 24} ${y + 22} Z`;
  const stripe = flap ? `M${x + 2} ${y + 8} Q${x + 24} ${y - 4} ${x + 47} ${y + 7} M${x + 3} ${y + 18} Q${x + 25} ${y + 6} ${x + 49} ${y + 17}` : `M${x - 22} ${y + 6} L${x + 22} ${y + 6} M${x - 23} ${y + 15} L${x + 23} ${y + 15}`;
  return `<path d="${d}" fill="${P.white}" ${ink(3.5)}/><path d="${stripe}" fill="none" stroke="${P.tomato}" stroke-width="3"/>`;
}

function cida(pose: Pose) {
  const o: string[] = [chairBack(P.tomato, P.tomatoDeep), seatedLegs(CIDA_SKIN, ROBE, P.white)];
  o.push(`<ellipse cx="86" cy="238" rx="19" ry="9" fill="${P.white}" ${ink(3.5)}/><ellipse cx="134" cy="238" rx="19" ry="9" fill="${P.white}" ${ink(3.5)}/>`);
  o.push(chairFront(P.tomato));
  if (pose === "cheer") o.push(limb("M140 138 Q164 110 158 70", ROBE, 22), hand(158, 66, CIDA_SKIN), towel(160, 40, true), limb("M80 138 Q58 114 62 80", ROBE, 22), hand(62, 76, CIDA_SKIN, 11));
  o.push(`<path d="${SEAT_TORSO}" fill="${ROBE}" ${ink(5)}/>`);
  for (const [x, y] of [[88, 150], [126, 144], [104, 176], [136, 178], [84, 182]]) o.push(`<circle cx="${x}" cy="${y}" r="4.5" fill="${P.white}"/><circle cx="${x}" cy="${y}" r="1.8" fill="${P.sun}"/>`);
  o.push(`<path d="M96 128 L112 178 L124 128" fill="none" stroke="${ROBE_DEEP}" stroke-width="9" stroke-linejoin="round"/>`);
  o.push(`<path d="M70 176 Q110 186 150 176" fill="none" stroke="${ROBE_DEEP}" stroke-width="7" stroke-linecap="round"/>`);
  o.push(`<path d="M66 184 L154 184 Q164 200 160 216 L60 216 Q56 200 66 184 Z" fill="${ROBE}" ${ink(4.5)}/><path d="M110 188 L110 214" stroke="${ROBE_DEEP}" stroke-width="3"/>`);
  if (pose !== "cheer") o.push(limb("M80 140 Q62 166 88 182", ROBE, 22), limb("M140 140 Q158 166 132 182", ROBE, 22), towel(110, 176, false), hand(92, 184, CIDA_SKIN), hand(128, 184, CIDA_SKIN));
  o.push(limb("M110 118 L110 130", CIDA_SKIN, 23));
  o.push(seatedHead(cidaHead, pose));
  return adultSvg(o.join(""));
}

const DAD_SKIN = P.skinTan;
const dadHead: Kid = {
  skin: DAD_SKIN,
  skinShade: P.skinTanShade,
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: P.skyDeep,
  socks: DAD_SKIN,
  shoes: P.lime,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 50 Q44 12 66 14 L62 0 L78 12 L84 -6 L94 12 L108 0 L106 16 Q126 18 120 50 Q112 32 98 30 Q84 36 68 32 Q56 36 50 50 Z" fill="${P.woodDark}" ${ink(5)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) =>
    (pose === "cheer" ? openMouth : `<path d="M78 70 Q85 74 92 70" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`) +
    `<g fill="${P.skinTanShade}" opacity="0.8"><circle cx="70" cy="74" r="1.6"/><circle cx="76" cy="80" r="1.6"/><circle cx="85" cy="83" r="1.6"/><circle cx="94" cy="80" r="1.6"/><circle cx="100" cy="74" r="1.6"/></g>`,
};

function mug(x: number, y: number, splash: boolean) {
  return (
    (splash ? `<path d="M${x - 8} ${y - 16} Q${x - 14} ${y - 30} ${x - 6} ${y - 34} M${x + 6} ${y - 18} Q${x + 12} ${y - 32} ${x + 4} ${y - 38}" fill="none" stroke="${P.woodDark}" stroke-width="5" stroke-linecap="round"/><circle cx="${x + 14}" cy="${y - 36}" r="3.5" fill="${P.woodDark}"/>` : `<path d="M${x - 4} ${y - 18} Q${x - 10} ${y - 28} ${x - 2} ${y - 36} M${x + 8} ${y - 18} Q${x + 2} ${y - 28} ${x + 10} ${y - 36}" fill="none" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`) +
    `<path d="M${x + 14} ${y - 8} Q${x + 28} ${y - 6} ${x + 26} ${y + 6} Q${x + 24} ${y + 14} ${x + 14} ${y + 12}" fill="none" stroke="${P.ink}" stroke-width="10"/><path d="M${x + 14} ${y - 8} Q${x + 28} ${y - 6} ${x + 26} ${y + 6} Q${x + 24} ${y + 14} ${x + 14} ${y + 12}" fill="none" stroke="${P.sun}" stroke-width="4"/>` +
    `<path d="M${x - 16} ${y - 14} L${x + 16} ${y - 14} L${x + 14} ${y + 18} Q${x} ${y + 22} ${x - 14} ${y + 18} Z" fill="${P.sun}" ${ink(4)}/>` +
    `<ellipse cx="${x}" cy="${y - 14}" rx="16" ry="4" fill="${P.woodDark}" ${ink(3)}/><path d="M${x - 6} ${y} L${x + 6} ${y} M${x} ${y - 6} L${x} ${y + 6}" stroke="${P.tomato}" stroke-width="3" stroke-linecap="round"/>`
  );
}

function dad(pose: Pose) {
  const o: string[] = [];
  o.push(limb("M98 192 L96 234", DAD_SKIN, 22), limb("M122 192 L124 234", DAD_SKIN, 22));
  for (const x of [92, 128]) o.push(`<ellipse cx="${x}" cy="241" rx="18" ry="6" fill="${P.lime}" ${ink(3.5)}/><path d="M${x - 7} 239 L${x} 232 L${x + 7} 239" fill="none" stroke="${P.leafDeep}" stroke-width="4" stroke-linecap="round"/>`);
  o.push(`<path d="M78 168 L142 168 L146 200 L114 202 L110 190 L106 202 L74 200 Z" fill="${P.skyDeep}" ${ink(5)}/><path d="M84 176 L104 176 M118 176 L138 176" stroke="${P.sky}" stroke-width="4"/>`);
  if (pose === "cheer") o.push(limb("M142 112 Q166 84 160 50", DAD_SKIN, 22), hand(160, 48, DAD_SKIN), mug(166, 30, true));
  const body = "M80 104 Q110 96 140 104 Q150 140 144 174 Q110 182 76 174 Q70 140 80 104 Z";
  o.push(`<path d="${body}" fill="${DAD_SKIN}" ${ink(5)}/>`);
  o.push(`<path d="M86 106 L90 120 Q110 128 130 120 L134 106 Q144 140 140 174 Q110 182 80 174 Q76 140 86 106 Z" fill="${P.white}" ${ink(4.5)}/>`);
  o.push(`<path d="M112 150 Q118 146 122 152 Q118 158 112 154 Z" fill="${P.wood}" opacity="0.7"/>`);
  o.push(`<path d="${body}" fill="none" ${ink(5)}/>`);
  if (pose === "cheer") o.push(limb("M80 112 Q64 138 72 166", DAD_SKIN, 22), hand(72, 168, DAD_SKIN));
  else o.push(limb("M80 112 Q66 140 72 168", DAD_SKIN, 22), hand(72, 170, DAD_SKIN), limb("M140 112 Q156 138 132 146", DAD_SKIN, 22), mug(124, 140, false), hand(132, 146, DAD_SKIN));
  o.push(limb("M110 88 L110 100", DAD_SKIN, 23));
  o.push(standingHead(dadHead, pose));
  return stretchAdult(adultSvg(o.join("")));
}

const KID_SKIN = P.skinBrown;
const panKid: Kid = {
  skin: KID_SKIN,
  skinShade: P.skinBrownShade,
  shirt: P.lime,
  shirtShade: P.limeDeep,
  shorts: P.plum700,
  socks: KID_SKIN,
  shoes: P.tomato,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairFront: () =>
    `<path d="M52 46 Q48 14 85 12 Q122 14 118 46 Q110 30 96 28 Q84 34 70 30 Q58 34 52 46 Z" fill="${P.plum900}" ${ink(5)}/>` +
    `<path d="M66 20 Q70 12 78 16 M88 14 Q94 8 100 14" fill="none" stroke="${P.plum600}" stroke-width="3" stroke-linecap="round"/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function pan(x: number, y: number, rot: number) {
  return (
    `<g transform="rotate(${rot} ${x} ${y})">` +
    `<path d="M${x + 26} ${y} L${x + 58} ${y}" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M${x + 26} ${y} L${x + 58} ${y}" stroke="${P.woodDark}" stroke-width="6" stroke-linecap="round"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="28" ry="24" fill="#9aa6b8" ${ink(4.5)}/><ellipse cx="${x - 2}" cy="${y - 2}" rx="18" ry="15" fill="#c3cbd8"/><path d="M${x - 14} ${y - 12} Q${x - 4} ${y - 18} ${x + 6} ${y - 14}" stroke="${P.white}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `</g>`
  );
}

const spoon = (x0: number, y0: number, x1: number, y1: number) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/><ellipse cx="${x1}" cy="${y1}" rx="7" ry="10" fill="${P.wood}" transform="rotate(${(Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90} ${x1} ${y1})" ${ink(3.5)}/>`;

function panelaKid(pose: Pose) {
  const k = panKid;
  const cape = `<path d="M62 96 Q40 140 46 182 L124 182 Q130 140 108 96 Z" fill="${P.tomato}" ${ink(4.5)}/><path d="M50 172 L120 172" stroke="${P.tomatoDeep}" stroke-width="5"/>`;
  const arms =
    pose === "cheer"
      ? limb("M64 98 Q46 72 40 42", KID_SKIN, 18) + pan(40, 22, -20) + hand(40, 44, KID_SKIN, 8) + limb("M106 98 Q126 74 118 46", KID_SKIN, 18) + spoon(118, 44, 72, 10) + hand(118, 46, KID_SKIN, 8) + `<path d="M8 -6 L-4 -14 M14 -16 L10 -30 M24 -18 L30 -32" stroke="${P.sun}" stroke-width="5" stroke-linecap="round"/>`
      : limb("M64 98 Q50 116 54 132", KID_SKIN, 18) + pan(50, 152, 80) + hand(54, 134, KID_SKIN, 8) + limb("M106 98 Q122 114 120 130", KID_SKIN, 18) + spoon(120, 132, 130, 166) + hand(120, 132, KID_SKIN, 8);
  return svgOf(cape + legs(k) + (pose === "cheer" ? arms : "") + torso(k) + (pose === "cheer" ? "" : arms) + head(k, pose));
}

export const LENCOL_W = 400;
export const LENCOL_H = 400;
export const LENCOL_TEXT = { x: 200, y: 118, w: 300 };

function lencol() {
  const o: string[] = [];
  const pole = (x: number) => `<path d="M${x} 6 L${x} ${LENCOL_H}" stroke="${P.ink}" stroke-width="15" stroke-linecap="round"/><path d="M${x} 6 L${x} ${LENCOL_H}" stroke="${P.woodDeep}" stroke-width="8" stroke-linecap="round"/>`;
  o.push(pole(14), pole(LENCOL_W - 14));
  const sag = (t: number, top: number, depth: number) => top + depth * 4 * t * (1 - t);
  o.push(`<path d="M14 14 Q200 ${14 + 60} ${LENCOL_W - 14} 14" fill="none" stroke="${P.ink}" stroke-width="3"/>`);
  const colors = [P.tomato, P.sun, P.sky, P.lime, P.bubblegum, P.tangerine];
  for (let i = 0; i < 13; i += 1) {
    const t = (i + 0.5) / 13;
    const x = 14 + t * (LENCOL_W - 28);
    const y = sag(t, 14, 30);
    o.push(`<path d="M${x - 11} ${y} L${x + 11} ${y} L${x} ${y + 24} Z" fill="${colors[i % colors.length]}" ${ink(3)}/>`);
  }
  o.push(`<path d="M14 58 Q200 70 ${LENCOL_W - 14} 58" fill="none" stroke="${P.ink}" stroke-width="4"/>`);
  o.push(`<path d="M30 60 Q200 74 ${LENCOL_W - 30} 60 L${LENCOL_W - 34} 176 Q${LENCOL_W - 80} 186 ${LENCOL_W - 120} 178 Q260 190 200 182 Q140 192 110 180 Q70 188 34 178 Z" fill="${P.cream}" ${ink(4.5)}/>`);
  o.push(`<path d="M40 74 Q200 88 ${LENCOL_W - 40} 74 M44 168 Q120 178 200 172 Q280 180 ${LENCOL_W - 44} 168" fill="none" stroke="${P.skyPale}" stroke-width="6"/>`);
  o.push(`<path d="M120 78 Q114 120 124 170 M282 80 Q290 124 276 172" fill="none" stroke="${P.cream3}" stroke-width="3" stroke-linecap="round"/>`);
  for (const x of [44, 120, 200, 280, LENCOL_W - 44]) o.push(`<path d="M${x - 5} ${sag((x - 30) / (LENCOL_W - 60), 58, 12) - 4} L${x} ${sag((x - 30) / (LENCOL_W - 60), 58, 12) + 10} L${x + 5} ${sag((x - 30) / (LENCOL_W - 60), 58, 12) - 4}" fill="${P.sun}" ${ink(2.5)}/>`);
  return framed(LENCOL_W, LENCOL_H, o.join(""));
}

export function calcadaSheet(): Sheet {
  return {
    "seu-tiao-idle": thin(tiao("idle"), ADULT_LINE),
    "seu-tiao-cheer": thin(tiao("cheer"), ADULT_LINE),
    "dona-cida-idle": thin(cida("idle"), ADULT_LINE),
    "dona-cida-cheer": thin(cida("cheer"), ADULT_LINE),
    "pai-cafe-idle": thin(dad("idle"), ADULT_LINE),
    "pai-cafe-cheer": thin(dad("cheer"), ADULT_LINE),
    "menino-panela-idle": thin(panelaKid("idle"), KID_LINE),
    "menino-panela-cheer": thin(panelaKid("cheer"), KID_LINE),
    lencol: lencol(),
  };
}

