import { draw, head, type Kid, type Pose, openMouth } from "./kids";
import { ADULT_LINE, ink, KID_LINE, limb, P, thin, type Sheet } from "./kit";
import { ADULT_HEAD, stretchAdult } from "./stretch";

export const ADULT_BOX = { x: -64, y: -64, w: 348, h: 316 };
export const ADULT_SPAN = 230;

const adultSvg = (body: string) => stretchAdult(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ADULT_BOX.x} ${ADULT_BOX.y} ${ADULT_BOX.w} ${ADULT_BOX.h}" width="${ADULT_BOX.w}" height="${ADULT_BOX.h}">${body}</svg>`);

const headAt = (k: Kid, pose: Pose) => `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`;

const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const browsSoft = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;

const WORKER_SKIN = "#b5734a";

const workerHead: Kid = {
  skin: WORKER_SKIN,
  skinShade: "#8f5534",
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: P.skyDeep,
  socks: P.white,
  shoes: P.wood,
  number: "",
  legs: "relaxed",
  hairFront: () =>
    `<path d="M50 34 Q52 2 85 2 Q118 2 120 34 Z" fill="${P.sun}" ${ink(5)}/>` +
    `<path d="M85 3 L85 34" stroke="${P.sunDeep}" stroke-width="8"/>` +
    `<path d="M50 34 Q52 2 85 2 Q118 2 120 34 Z" fill="none" ${ink(5)}/>` +
    `<path d="M42 34 L128 34" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M42 34 L128 34" stroke="${P.sun}" stroke-width="5" stroke-linecap="round"/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => `<path d="M72 63 Q78 58 85 62 Q92 58 98 63 Q92 68 85 65 Q78 68 72 63 Z" fill="${P.plum800}" ${ink(3)}/>` + (pose === "cheer" ? `<path d="M77 70 Q85 82 93 70 Z" fill="#7a2a33" ${ink(3.5)}/>` : `<path d="M79 72 Q85 76 91 71" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
};

function worker(pose: Pose) {
  const o: string[] = [];
  o.push(`<path d="M182 92 L190 232" stroke="${P.ink}" stroke-width="14" stroke-linecap="round"/><path d="M182 92 L190 232" stroke="${P.wood}" stroke-width="7" stroke-linecap="round"/>`);
  o.push(`<path d="M170 88 L194 86" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M170 88 L194 86" stroke="${P.woodDeep}" stroke-width="5" stroke-linecap="round"/>`);
  o.push(`<path d="M176 222 L204 220 L210 248 Q192 256 174 248 Z" fill="${"#9aa6b8"}" ${ink(4)}/>`);
  o.push(limb("M98 186 L96 232", "#3f6fb0", 22), limb("M122 186 L124 232", "#3f6fb0", 22));
  for (const x of [92, 128]) o.push(`<path d="M${x - 18} 246 L${x - 16} 230 L${x + 12} 230 Q${x + 22} 236 ${x + 20} 246 Z" fill="${P.wood}" ${ink(4)}/><path d="M${x - 16} 246 L${x + 20} 246" stroke="${P.woodDark}" stroke-width="4"/>`);
  o.push(`<path d="M80 170 L140 170 L144 196 L114 198 L110 188 L106 198 L76 196 Z" fill="#3f6fb0" ${ink(5)}/>`);
  if (pose === "cheer") o.push(limb("M80 110 Q60 80 66 40", WORKER_SKIN, 22), `<circle cx="66" cy="38" r="11" fill="${WORKER_SKIN}" ${ink(4)}/>`);
  else o.push(limb("M80 112 Q66 140 72 170", WORKER_SKIN, 22), `<circle cx="72" cy="172" r="10" fill="${WORKER_SKIN}" ${ink(4)}/>`);
  o.push(limb("M140 112 Q166 118 178 136", WORKER_SKIN, 22));
  const torso = "M80 104 Q110 96 140 104 Q150 140 144 174 Q110 182 76 174 Q70 140 80 104 Z";
  o.push(`<path d="${torso}" fill="${P.white}" ${ink(5)}/>`);
  o.push(`<path d="M80 104 Q92 100 100 100 L104 176 Q90 178 76 174 Q70 140 80 104 Z" fill="${P.tangerine}" ${ink(4)}/>`);
  o.push(`<path d="M140 104 Q128 100 120 100 L116 176 Q130 178 144 174 Q150 140 140 104 Z" fill="${P.tangerine}" ${ink(4)}/>`);
  o.push(`<path d="M74 146 L104 146 M116 146 L146 146" stroke="${P.ink}" stroke-width="11"/><path d="M74 146 L104 146 M116 146 L146 146" stroke="#e6e9ef" stroke-width="5"/>`);
  o.push(`<path d="${torso}" fill="none" ${ink(5)}/>`);
  o.push(`<path d="M80 104 Q76 112 78 118 M140 104 Q144 112 142 118" stroke="${P.white}" stroke-width="12" stroke-linecap="round"/><path d="M70 116 Q78 102 92 102 M150 116 Q142 102 128 102" fill="none" ${ink(4)}/>`);
  o.push(`<circle cx="180" cy="134" r="10" fill="${WORKER_SKIN}" ${ink(4)}/>`);
  o.push(limb("M110 88 L110 100", WORKER_SKIN, 23));
  o.push(headAt(workerHead, pose));
  return adultSvg(o.join(""));
}

const NEIDE_SKIN = "#9c5f3a";

const neideHead: Kid = {
  skin: NEIDE_SKIN,
  skinShade: "#7d4a2c",
  shirt: P.bubblegum,
  shirtShade: P.bubblegumDeep,
  shorts: P.white,
  socks: P.white,
  shoes: P.sky,
  number: "",
  legs: "relaxed",
  hairBack: `<circle cx="62" cy="62" r="12" fill="${P.plum900}" ${ink(4)}/><circle cx="108" cy="62" r="12" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () =>
    `<path d="M48 50 Q40 6 85 4 Q130 6 122 50 Q108 36 85 36 Q62 36 48 50 Z" fill="${P.tangerine}" ${ink(5)}/>` +
    `<path d="M58 22 L70 30 M84 14 L92 24 M104 18 L112 28 M66 40 L76 44 M96 38 L106 42" stroke="${P.sun}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M48 50 Q40 6 85 4 Q130 6 122 50 Q108 36 85 36 Q62 36 48 50 Z" fill="none" ${ink(5)}/>` +
    `<path d="M74 8 Q85 -14 98 6 Q90 0 85 8 Q80 0 74 8 Z" fill="${P.tangerine}" ${ink(4)}/>`,
  arms: () => "",
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

function neide(pose: Pose) {
  const o: string[] = [];
  o.push(`<path d="M172 34 L170 214" stroke="${P.ink}" stroke-width="13" stroke-linecap="round"/><path d="M172 34 L170 214" stroke="${P.wood}" stroke-width="6" stroke-linecap="round"/>`);
  o.push(`<path d="M150 214 L190 214 L198 248 L142 248 Z" fill="${P.sun}" ${ink(4)}/><path d="M154 222 L150 244 M164 222 L162 246 M176 222 L178 246 M186 222 L190 244" stroke="${P.sunDeep}" stroke-width="3"/><rect x="148" y="206" width="44" height="12" rx="3" fill="${P.tomato}" ${ink(3.5)}/>`);
  o.push(limb("M100 196 L98 234", NEIDE_SKIN, 21), limb("M120 196 L122 234", NEIDE_SKIN, 21));
  for (const x of [94, 126]) o.push(`<ellipse cx="${x}" cy="242" rx="16" ry="6" fill="${P.sky}" ${ink(4)}/><path d="M${x - 6} 238 L${x} 230 L${x + 6} 238" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>`);
  if (pose === "cheer") o.push(limb("M84 112 Q62 84 66 40", NEIDE_SKIN, 20), `<circle cx="66" cy="38" r="10" fill="${NEIDE_SKIN}" ${ink(4)}/>`);
  else o.push(limb("M84 112 Q68 140 74 168", NEIDE_SKIN, 20), `<circle cx="74" cy="170" r="10" fill="${NEIDE_SKIN}" ${ink(4)}/>`);
  o.push(limb("M136 112 Q160 116 168 124", NEIDE_SKIN, 20));
  const dress = "M84 102 Q110 94 136 102 Q142 120 140 140 L156 200 Q110 212 64 200 L80 140 Q78 120 84 102 Z";
  o.push(`<path d="${dress}" fill="${P.bubblegum}" ${ink(5)}/>`);
  const dots: string[] = [];
  for (const [x, y] of [[96, 120], [122, 128], [104, 150], [130, 160], [88, 176], [116, 186], [140, 186], [76, 192]]) dots.push(`<circle cx="${x}" cy="${y}" r="4.5" fill="${P.white}" opacity="0.85"/>`);
  o.push(dots.join(""));
  o.push(`<path d="M92 140 L128 140 L138 196 Q110 204 82 196 Z" fill="${P.white}" ${ink(4)}/><path d="M92 140 L128 140" stroke="${P.ink}" stroke-width="4"/>`);
  o.push(`<path d="${dress}" fill="none" ${ink(5)}/>`);
  o.push(`<circle cx="170" cy="124" r="10" fill="${NEIDE_SKIN}" ${ink(4)}/>`);
  o.push(limb("M110 88 L110 100", NEIDE_SKIN, 22));
  o.push(headAt(neideHead, pose));
  return adultSvg(o.join(""));
}

const KITE_SKIN = P.skinLight;

const kiteGirl: Kid = {
  skin: KITE_SKIN,
  skinShade: P.skinLightShade,
  shirt: P.sky,
  shirtShade: P.skyDeep,
  shorts: P.sun,
  socks: KITE_SKIN,
  shoes: P.tomato,
  number: "",
  cleats: false,
  legs: "relaxed",
  hairBack: `<path d="M52 44 Q30 60 38 92 Q48 84 56 66 Z" fill="${P.woodDark}" ${ink(4)}/><path d="M118 44 Q140 60 132 92 Q122 84 114 66 Z" fill="${P.woodDark}" ${ink(4)}/>`,
  hairFront: () =>
    `<path d="M50 52 Q46 14 85 14 Q124 14 120 52 Q112 36 100 34 Q96 42 86 40 Q78 36 72 40 Q64 34 50 52 Z" fill="${P.woodDark}" ${ink(5)}/>` +
    `<circle cx="52" cy="50" r="6" fill="${P.bubblegum}" ${ink(3)}/><circle cx="118" cy="50" r="6" fill="${P.bubblegum}" ${ink(3)}/>`,
  arms: (pose) =>
    limb("M106 98 Q124 86 130 64", KITE_SKIN, 18) +
    `<circle cx="130" cy="62" r="8" fill="${KITE_SKIN}" ${ink(4)}/>` +
    (pose === "cheer"
      ? limb("M64 98 Q50 72 46 46", KITE_SKIN, 18) + `<rect x="34" y="28" width="22" height="20" rx="4" fill="#e6e9ef" ${ink(3.5)}/><path d="M36 36 L54 36 M36 42 L54 42" stroke="${P.white}" stroke-width="3"/><circle cx="46" cy="48" r="8" fill="${KITE_SKIN}" ${ink(4)}/>`
      : limb("M64 98 Q52 114 58 128", KITE_SKIN, 18) + `<rect x="44" y="124" width="24" height="22" rx="4" fill="#e6e9ef" ${ink(3.5)}/><path d="M46 132 L66 132 M46 138 L66 138" stroke="${P.white}" stroke-width="3"/><circle cx="58" cy="128" r="8" fill="${KITE_SKIN}" ${ink(4)}/>`),
  brows: () => browsSoft,
  mouth: (pose) => (pose === "cheer" ? openMouth : smile),
};

export function peopleSheet(): Sheet {
  return {
    "obreiro-idle": thin(worker("idle"), ADULT_LINE),
    "obreiro-cheer": thin(worker("cheer"), ADULT_LINE),
    "vizinha-neide-idle": thin(neide("idle"), ADULT_LINE),
    "vizinha-neide-cheer": thin(neide("cheer"), ADULT_LINE),
    "menina-pipa-idle": thin(draw(kiteGirl, "idle"), KID_LINE),
    "menina-pipa-cheer": thin(draw(kiteGirl, "cheer"), KID_LINE),
  };
}
