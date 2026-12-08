import { ball } from "./campinho";
import { ink, limb, P, type Sheet } from "./kit";

export const KID_BOX = { x: -50, y: -50, w: 270, h: 246 };
export const KID_SPAN = 180;

export type Pose = "idle" | "cheer";

export type Kid = {
  skin: string;
  skinShade: string;
  shirt: string;
  shirtShade: string;
  shorts: string;
  socks: string;
  shoes: string;
  number: string;
  cleats?: boolean;
  hairBack?: string;
  blush?: boolean;
  hairFront: (pose: Pose) => string;
  arms: (pose: Pose, k: Kid) => string;
  legs: "ready" | "relaxed";
  brows: (pose: Pose) => string;
  mouth: (pose: Pose) => string;
};

export const svgOf = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${KID_BOX.x} ${KID_BOX.y} ${KID_BOX.w} ${KID_BOX.h}" width="${KID_BOX.w}" height="${KID_BOX.h}">${body}</svg>`;

function shoe(x: number, color: string, cleats: boolean) {
  return (
    `<path d="M${x - 16} 176 L${x + 12} 176 Q${x + 16} 186 ${x + 10} 190 L${x - 16} 190 Q${x - 20} 184 ${x - 16} 176 Z" fill="${color}" ${ink(4)}/>` +
    `<path d="M${x - 12} 183 L${x + 8} 183" stroke="${P.white}" stroke-width="3" stroke-linecap="round"/>` +
    (cleats ? `<path d="M${x - 12} 190 L${x - 12} 194 M${x - 2} 190 L${x - 2} 194 M${x + 8} 190 L${x + 8} 194" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/>` : "")
  );
}

export function legs(k: Kid) {
  const [l, r] = k.legs === "ready" ? [[74, 62, 60], [96, 108, 110]] : [[74, 72, 72], [96, 98, 98]];
  const cleats = k.cleats ?? true;
  const leg = ([hip, knee, foot]: number[]) => limb(`M${hip} 140 L${knee} 160`, k.skin) + limb(`M${knee} 158 L${foot} 178`, k.socks) + (cleats ? `<path d="M${(knee + foot) / 2 - 7} 166 L${(knee + foot) / 2 + 7} 166" stroke="${P.white}" stroke-width="3" stroke-linecap="round"/>` : "");
  return leg(l) + leg(r) + shoe(l[2] + (k.legs === "ready" ? -2 : 0), k.shoes, cleats) + shoe(r[2] + (k.legs === "ready" ? 4 : 0), k.shoes, cleats);
}

export function torso(k: Kid) {
  return (
    `<path d="M62 128 L108 128 L112 152 L88 154 L85 144 L82 154 L58 152 Z" fill="${k.shorts}" ${ink(5)}/>` +
    `<path d="M62 94 Q85 86 108 94 L110 132 L60 132 Z" fill="${k.shirt}" ${ink(5)}/>` +
    `<path d="M98 94 Q108 98 108 104 L110 132 L100 132 Z" fill="${k.shirtShade}"/>` +
    `<path d="M62 94 Q85 86 108 94 L110 132 L60 132 Z" fill="none" ${ink(5)}/>` +
    `<path d="M76 92 L85 104 L94 92" fill="${P.white}" ${ink(4)}/>` +
    `<text x="85" y="127" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="19" fill="${P.white}" stroke="${P.ink}" stroke-width="1.6">${k.number}</text>`
  );
}

export function head(k: Kid, pose: Pose) {
  const eye = (x: number) =>
    pose === "cheer"
      ? `<path d="M${x - 7} 51 Q${x} 43 ${x + 7} 51" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="49.3" rx="5.8" ry="8.2" fill="${P.white}" ${ink(4)}/><circle cx="${x + 1.5}" cy="51.3" r="3.4" fill="${P.ink}"/><circle cx="${x + 2.5}" cy="47.3" r="1.2" fill="${P.white}"/>`;
  return (
    (k.hairBack ?? "") +
    limb("M85 82 L85 92", k.skin, 20) +
    `<circle cx="53" cy="56" r="7.5" fill="${k.skin}" ${ink(4)}/>` +
    `<circle cx="117" cy="56" r="7.5" fill="${k.skin}" ${ink(4)}/>` +
    `<circle cx="85" cy="52" r="34" fill="${k.skin}" ${ink(5)}/>` +
    `<path d="M96.9 24.8 Q117.3 45.2 103.7 77.5" fill="none" stroke="${P.ink}" stroke-width="17" opacity="0.08"/>` +
    eye(72.8) +
    eye(97.2) +
    k.brows(pose) +
    (k.blush === false ? "" : `<circle cx="66.6" cy="63.6" r="4.8" fill="${P.blush}" opacity="0.55"/><circle cx="103.4" cy="63.6" r="4.8" fill="${P.blush}" opacity="0.55"/>`) +
    `<path d="M82 54.7 Q90 59.5 83 62.2" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>` +
    k.mouth(pose) +
    k.hairFront(pose)
  );
}

const glove = (x: number, y: number, up: boolean) => {
  const t = up ? -1 : 1;
  return (
    `<rect x="${x - 9}" y="${y - 6 * t - 4}" width="18" height="9" rx="3" fill="${P.white}" ${ink(3.5)}/>` +
    `<path d="M${x - 14} ${y} Q${x - 16} ${y + 22 * t} ${x - 8} ${y + 26 * t} L${x + 8} ${y + 26 * t} Q${x + 16} ${y + 22 * t} ${x + 14} ${y} Z" fill="${P.tangerine}" ${ink(4)}/>` +
    `<path d="M${x - 5} ${y + 12 * t} L${x - 5} ${y + 24 * t} M${x + 4} ${y + 12 * t} L${x + 4} ${y + 24 * t}" stroke="${P.tangerineDeep}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${x - 15} ${y + 6 * t} Q${x - 24} ${y + 10 * t} ${x - 20} ${y + 18 * t}" fill="${P.tangerine}" ${ink(4)}/>`
  );
};

export const openMouth = `<path d="M75 64 Q85 84 95 64 Z" fill="#7a2a33" ${ink(4)}/><path d="M80 75 Q85 70 90 75 Q85 80 80 75 Z" fill="${P.blush}"/>`;

const keeper: Kid = {
  skin: P.skinTan ?? "#e7a874",
  skinShade: "#c4824f",
  shirt: P.lime,
  shirtShade: P.limeDeep,
  shorts: P.plum700,
  socks: P.lime,
  shoes: P.plum900,
  number: "1",
  legs: "ready",
  hairBack: `<path d="M108 24 Q144 20 146 56 Q144 74 128 80 Q136 52 114 40 Z" fill="${P.plum800}" ${ink(5)}/>`,
  hairFront: () =>
    `<path d="M51 52 Q46 14 85 14 Q124 14 119 52 Q114 34 98 30 Q82 40 60 38 Q54 44 51 52 Z" fill="${P.plum800}" ${ink(5)}/>` +
    `<path d="M52 45 Q85 28 118 45" fill="none" stroke="${P.ink}" stroke-width="13" stroke-linecap="round"/>` +
    `<path d="M52 45 Q85 28 118 45" fill="none" stroke="${P.bubblegum}" stroke-width="6" stroke-linecap="round"/>`,
  arms: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q48 74 44 48", P.lime, 18) + limb("M106 98 Q122 74 126 48", P.lime, 18) + glove(44, 44, true) + glove(126, 44, true)
      : limb("M64 98 Q44 106 38 126", P.lime, 18) + limb("M106 98 Q126 106 132 126", P.lime, 18) + glove(37, 128, false) + glove(133, 128, false),
  brows: (pose) =>
    pose === "cheer"
      ? `<path d="M66 36 Q72.8 32 79.6 36 M90.4 36 Q97.2 32 104 36" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`
      : `<path d="M66 36 L79.6 41 M90.4 41 L104 36" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`,
  mouth: (pose) => (pose === "cheer" ? openMouth : `<path d="M77 68 Q85 73 93 68" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`),
};

const curls = (color: string) => {
  const c: [number, number, number][] = [
    [56, 40, 10],
    [60, 27, 12],
    [72, 18, 13],
    [86, 14, 13],
    [100, 18, 13],
    [111, 27, 12],
    [115, 40, 10],
  ];
  return c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${ink(4)}/>`).join("") + `<path d="M56 38 Q85 24 115 38 L112 28 Q85 10 58 28 Z" fill="${color}"/>`;
};

const striker: Kid = {
  skin: "#8a5634",
  skinShade: "#6d4026",
  shirt: P.tomato,
  shirtShade: P.tomatoDeep,
  shorts: P.white,
  socks: P.tomato,
  shoes: P.plum900,
  number: "9",
  legs: "relaxed",
  hairFront: () => curls(P.plum900),
  arms: (pose) =>
    pose === "cheer"
      ? limb("M64 98 Q48 52 72 -4", "#8a5634", 18) + limb("M106 98 Q122 52 98 -4", "#8a5634", 18) + ball(85, -20, 17) + `<circle cx="70" cy="-6" r="8" fill="#8a5634" ${ink(4)}/><circle cx="100" cy="-6" r="8" fill="#8a5634" ${ink(4)}/>`
      : limb("M64 98 Q52 118 56 134", "#8a5634", 18) + `<circle cx="56" cy="136" r="8" fill="#8a5634" ${ink(4)}/>` + ball(126, 128, 17) + limb("M106 98 Q124 102 130 116", "#8a5634", 18) + `<circle cx="130" cy="117" r="8" fill="#8a5634" ${ink(4)}/>`,
  brows: () => `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`,
  mouth: (pose) => (pose === "cheer" ? openMouth : `<path d="M76.8 69 Q85 75.1 93.2 67" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`),
};

export function draw(k: Kid, pose: Pose) {
  const armsBehind = pose === "cheer";
  const arms = k.arms(pose, k);
  return svgOf(legs(k) + (armsBehind ? arms : "") + torso(k) + (armsBehind ? "" : arms) + head(k, pose));
}

export function kidsSheet(): Sheet {
  return {
    "goleira-idle": draw(keeper, "idle"),
    "goleira-cheer": draw(keeper, "cheer"),
    "craque-idle": draw(striker, "idle"),
    "craque-cheer": draw(striker, "cheer"),
  };
}
