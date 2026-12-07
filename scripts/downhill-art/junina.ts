import { head, legs, openMouth, type Kid, type Pose } from "./kids";
import { ink, limb, P, type Sheet } from "./kit";

export const SEATED_BOX = { x: -50, y: -60, w: 270, h: 256 };
export const SEATED_HIP = 146;

const STRAW = "#e2b54e";
const STRAW_DEEP = "#b98a2c";
const FRECKLE = "#8a4a2a";

const smile = `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const browsSoft = `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const freckles = `<g fill="${FRECKLE}" opacity="0.75"><circle cx="63" cy="59" r="1.8"/><circle cx="68" cy="63" r="1.8"/><circle cx="62" cy="66" r="1.8"/><circle cx="107" cy="59" r="1.8"/><circle cx="102" cy="63" r="1.8"/><circle cx="108" cy="66" r="1.8"/></g>`;
const mustache = `<path d="M73 63.5 Q78 58 85 62.5 Q92 58 97 63.5 Q91 66.5 85 64.2 Q79 66.5 73 63.5 Z" fill="${P.ink}"/>`;

const INK_STROKE = new RegExp(`stroke="${P.ink}" stroke-width="([0-9.]+)"`, "g");

function thin(svg: string, k: number) {
  return svg.replace(INK_STROKE, (_, raw: string) => {
    const w = Number(raw);
    const next = w >= 12 ? w - 9 + 9 * k : w * k;
    return `stroke="${P.ink}" stroke-width="${Math.round(next * 10) / 10}"`;
  });
}

export const CROWD_LINE = 0.68;
export const FINISH_LINE = 0.8;

const svgIn = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SEATED_BOX.x} ${SEATED_BOX.y} ${SEATED_BOX.w} ${SEATED_BOX.h}" width="${SEATED_BOX.w}" height="${SEATED_BOX.h}">${body}</svg>`;
const hand = (x: number, y: number, skin: string, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}" ${ink(4)}/>`;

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

type Festa = Kid & { shirtArt: (id: string) => string; skirt: boolean; prop?: (pose: Pose) => string };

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

function armsFor(k: Festa, pose: Pose) {
  if (pose === "cheer") return limb("M64 98 Q46 72 42 40", k.shirt, 18) + limb("M106 98 Q124 72 128 40", k.shirt, 18) + hand(42, 36, k.skin) + hand(128, 36, k.skin);
  return limb("M64 98 Q52 120 64 138", k.shirt, 18) + limb("M106 98 Q118 120 106 138", k.shirt, 18) + hand(66, 140, k.skin) + hand(104, 140, k.skin);
}

function seated(name: string, k: Festa, pose: Pose) {
  const id = `${name}-${pose}`;
  const prop = k.prop?.(pose) ?? "";
  const arms = k.prop ? "" : armsFor(k, pose);
  return svgIn(seatedLegs(k) + seatedTorso(k, id) + arms + prop + head(k, pose));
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
  if (k.skirt) return `<path d="M58 138 L112 138 Q${126 + swing} 160 ${118 + swing} 168 Q85 176 ${52 + swing} 168 Q${44 + swing} 160 58 138 Z" fill="${k.shorts}" ${ink(4.5)}/><path d="M${60 + swing} 164 Q85 172 ${112 + swing} 164" stroke="${P.white}" stroke-width="3" fill="none" opacity="0.6"/>`;
  return `<path d="M60 136 L110 136 L113 160 L88 162 L85 150 L82 162 L57 160 Z" fill="${k.shorts}" ${ink(4.5)}/>` + (k.shorts === "#3f6fd8" ? `<rect x="92" y="146" width="12" height="10" rx="2" fill="${P.tomato}" ${ink(2)}/>` : "");
}

function standing(k: Festa, id: string, stance: "ready" | "relaxed", arms: string, swing = 0) {
  const kid: Festa = { ...k, legs: stance };
  return svgIn(legs(kid) + lower(kid, swing) + seatedTorso(kid, id) + arms + head(kid, stance === "ready" ? "cheer" : "idle"));
}

function festaKid(name: string, k: Festa, pose: Pose) {
  const id = `fk-${name}-${pose}`;
  const arms =
    pose === "cheer"
      ? limb("M64 98 Q46 72 42 40", k.shirt, 18) + limb("M106 98 Q124 72 128 40", k.shirt, 18) + hand(42, 36, k.skin) + hand(128, 36, k.skin)
      : limb("M64 98 Q50 112 62 128", k.shirt, 18) + limb("M106 98 Q120 112 108 128", k.shirt, 18) + hand(62, 130, k.skin) + hand(108, 130, k.skin);
  const kid: Festa = { ...k, legs: "relaxed" };
  return svgIn(legs(kid) + lower(kid) + seatedTorso(kid, id) + arms + head(kid, pose));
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
  return svgIn(body + front + head(kid, frame === "b" ? "cheer" : "idle"));
}

export const SEATED = { caipira, trancas, florida, lenco, pipoqueira, milheiro } as const;

export const STANDING_KIDS = ["caipira", "trancas", "florida", "lenco"] as const;
export const DANCERS = ["caipira", "trancas", "lenco", "florida", "milheiro", "pipoqueira"] as const;
export const BAND = { sanfona: "caipira", zabumba: "lenco", triangulo: "trancas" } as const;

export function juninaSheet(): Sheet {
  const out: Sheet = {};
  for (const [name, k] of Object.entries(SEATED)) for (const pose of ["idle", "cheer"] as const) out[`torcida-${name}-${pose}`] = thin(seated(name, k, pose), CROWD_LINE);
  for (const name of STANDING_KIDS) for (const pose of ["idle", "cheer"] as const) out[`festa-${name}-${pose}`] = thin(festaKid(name, SEATED[name], pose), FINISH_LINE);
  for (const name of DANCERS) for (const frame of ["a", "b"] as const) out[`danca-${name}-${frame}`] = dancer(name, SEATED[name], frame);
  for (const [name, kid] of Object.entries(BAND)) for (const frame of ["a", "b"] as const) out[`banda-${name}-${frame}`] = band(name, SEATED[kid], frame);
  return out;
}
