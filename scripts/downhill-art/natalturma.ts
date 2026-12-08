import { head, openMouth, type Kid, type Pose } from "./kids";
import { ink, limb, P, type Sheet } from "./kit";
import { aHand, CROWD_LINE, FINISH_LINE, hand, kidFace, seated, smile, thin, type Festa } from "./junina";
import { antlers, elfHat, santaHat, starBand } from "./natalgente";

const RED = "#e2453c";
const GREEN = "#2f9e5b";
const GOLD = "#ffc93d";
const SNOW = "#f4f8ff";
const BLUE = "#3f7fe0";
const PINK = "#f06ba8";
const PURPLE = "#7b62c4";
const ORANGE = "#ff8a3d";
const TEAL = "#2fa996";

export const CROWD_BOX = { kid: { x: 0, y: -40, w: 170, h: 254 }, adult: { x: -20, y: -40, w: 260, h: 318 }, seat: { x: -10, y: -30, w: 190, h: 226 } } as const;

const box = (b: { x: number; y: number; w: number; h: number }, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w}" height="${b.h}">${body}</svg>`;

type HairStyle = "afro" | "buzz" | "bob" | "ponytail" | "pigtails" | "spiky" | "curly" | "bun" | "sidepart" | "long" | "quiff" | "braids" | "bald";

function hairOf(style: HairStyle, c: string): { back: string; front: string } {
  const f = (d: string) => `<path d="${d}" fill="${c}" ${ink(4.5)}/>`;
  const line = "M52 46 Q54 18 85 16 Q116 18 118 46 Q102 30 85 30 Q68 30 52 46 Z";
  if (style === "afro") return { back: `<circle cx="85" cy="40" r="46" fill="${c}" ${ink(4.5)}/>` + [[44, 30], [126, 30], [60, 4], [110, 4], [85, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="${c}" ${ink(4)}/>`).join("") + `<circle cx="85" cy="40" r="42" fill="${c}"/>`, front: f(line) };
  if (style === "buzz") return { back: "", front: f("M54 40 Q56 18 85 17 Q114 18 116 40 Q100 27 85 27 Q70 27 54 40 Z") };
  if (style === "bob") return { back: f("M48 44 Q44 94 60 98 L110 98 Q126 94 122 44 Z"), front: f("M50 52 Q48 14 85 14 Q122 14 120 52 L114 40 L104 48 L94 36 L84 48 L74 36 L64 48 L56 40 Z") };
  if (style === "ponytail") return { back: f("M110 26 Q150 18 158 48 Q162 80 144 98 Q148 64 124 44 Z") + `<circle cx="120" cy="30" r="7" fill="${PINK}" ${ink(2.5)}/>`, front: f("M50 50 Q46 14 92 14 Q124 18 120 50 Q112 26 96 26 Q70 30 56 44 Z") };
  if (style === "pigtails") return { back: `<circle cx="38" cy="48" r="19" fill="${c}" ${ink(4)}/><circle cx="132" cy="48" r="19" fill="${c}" ${ink(4)}/><circle cx="50" cy="40" r="5" fill="${RED}" ${ink(2)}/><circle cx="120" cy="40" r="5" fill="${RED}" ${ink(2)}/>`, front: f("M50 50 Q48 14 85 14 Q122 14 120 50 Q106 26 85 26 Q64 26 50 50 Z") + `<path d="M85 15 L85 28" stroke="${P.ink}" stroke-width="2.5"/>` };
  if (style === "spiky") return { back: "", front: f("M52 46 L54 20 L66 32 L70 8 L82 28 L90 2 L98 28 L108 10 L110 32 L120 22 L118 46 Q102 32 85 32 Q68 32 52 46 Z") };
  if (style === "curly") return { back: "", front: [[54, 38], [62, 24], [76, 16], [92, 14], [106, 20], [116, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="${c}" ${ink(4)}/>`).join("") + `<path d="M50 44 Q85 22 120 44 L118 34 Q85 16 52 34 Z" fill="${c}"/>` };
  if (style === "bun") return { back: `<circle cx="85" cy="6" r="17" fill="${c}" ${ink(4)}/>`, front: f("M51 50 Q48 16 85 16 Q122 16 119 50 Q106 28 85 28 Q64 28 51 50 Z") };
  if (style === "sidepart") return { back: "", front: f("M50 50 Q46 12 92 14 Q126 18 120 48 Q110 24 92 26 Q72 32 58 46 Q56 38 50 50 Z") };
  if (style === "long") return { back: f("M46 40 Q34 104 52 124 L118 124 Q136 104 124 40 Z"), front: f("M50 52 Q48 14 85 14 Q122 14 120 52 Q104 22 86 22 Q66 22 50 52 Z") };
  if (style === "quiff") return { back: "", front: f("M52 46 Q52 24 66 20 Q74 -2 104 6 Q96 12 100 20 Q118 24 118 46 Q102 32 85 32 Q68 32 52 46 Z") };
  if (style === "braids") {
    const braid = (x0: number, dir: number) => [0, 1, 2, 3].map((k) => `<ellipse cx="${x0 + dir * k * 2}" cy="${70 + k * 14}" rx="8" ry="9" fill="${c}" ${ink(3)}/>`).join("") + `<circle cx="${x0 + dir * 8}" cy="${124}" r="5" fill="${GOLD}" ${ink(2)}/>`;
    return { back: braid(48, -1) + braid(122, 1), front: f("M50 52 Q48 14 85 14 Q122 14 120 52 Q106 26 85 26 Q64 26 50 52 Z") };
  }
  return { back: "", front: `<path d="M50 52 Q48 38 58 34 Q60 46 56 54 Z M120 52 Q122 38 112 34 Q110 46 114 54 Z" fill="${c}" ${ink(3.5)}/>` };
}

type Accessory = "santa" | "elf" | "antlers" | "star" | "beanie" | "earmuffs" | "bow" | "tiara" | "crown" | "none" | "cap";

function accessoryOf(a: Accessory, c: string) {
  if (a === "santa") return santaHat;
  if (a === "elf") return elfHat;
  if (a === "antlers") return antlers;
  if (a === "star") return starBand;
  if (a === "beanie") return `<path d="M50 40 Q50 4 85 4 Q120 4 120 40 Z" fill="${c}" ${ink(4)}/><path d="M60 14 L60 36 M72 8 L72 36 M85 6 L85 36 M98 8 L98 36 M110 14 L110 36" stroke="${P.ink}" stroke-width="2" opacity="0.25"/><rect x="46" y="32" width="78" height="14" rx="7" fill="${SNOW}" ${ink(3.5)}/><circle cx="85" cy="0" r="10" fill="${SNOW}" ${ink(3)}/>`;
  if (a === "earmuffs") return `<path d="M50 50 Q85 0 120 50" stroke="${P.ink}" stroke-width="7" fill="none"/><path d="M50 50 Q85 0 120 50" stroke="${c}" stroke-width="3" fill="none"/><circle cx="50" cy="54" r="13" fill="${c}" ${ink(3.5)}/><circle cx="120" cy="54" r="13" fill="${c}" ${ink(3.5)}/>`;
  if (a === "bow") return `<path d="M104 24 Q86 6 82 24 Q86 40 104 24 Z M104 24 Q122 6 126 24 Q122 40 104 24 Z" fill="${c}" ${ink(3.5)}/><circle cx="104" cy="24" r="6" fill="${c}" ${ink(3)}/>`;
  if (a === "tiara") return `<path d="M54 34 Q85 14 116 34" stroke="${P.ink}" stroke-width="5" fill="none"/>` + [[60, 30, RED], [72, 23, GOLD], [85, 20, GREEN], [98, 23, BLUE], [110, 30, PINK]].map(([x, y, col]) => `<circle cx="${x}" cy="${(y as number) - 8}" r="9" fill="${col}" opacity="0.35"/><ellipse cx="${x}" cy="${(y as number) - 7}" rx="5" ry="7" fill="${col}" ${ink(2)}/>`).join("");
  if (a === "crown") return `<path d="M54 34 L58 8 L70 24 L85 2 L100 24 L112 8 L116 34 Z" fill="${c}" ${ink(4)}/><path d="M56 30 L114 30" stroke="${P.ink}" stroke-width="2" opacity="0.3"/>`;
  if (a === "cap") return `<path d="M52 36 Q54 8 85 8 Q116 8 118 36 Z" fill="${c}" ${ink(4)}/><path d="M112 32 Q140 30 150 40 L118 40 Z" fill="${c}" ${ink(4)}/><circle cx="85" cy="9" r="4" fill="${P.ink}"/>`;
  return "";
}

type Extra = "glasses" | "freckles" | "nose" | "none";

function faceOf(extra: Extra, grin: boolean) {
  const glasses = `<circle cx="72.8" cy="49" r="10.5" fill="#cfe8f5" opacity="0.3"/><circle cx="97.2" cy="49" r="10.5" fill="#cfe8f5" opacity="0.3"/><circle cx="72.8" cy="49" r="10.5" fill="none" ${ink(3)}/><circle cx="97.2" cy="49" r="10.5" fill="none" ${ink(3)}/><path d="M83.3 48 L86.7 48" stroke="${P.ink}" stroke-width="3"/>`;
  const freckles = `<g fill="#8a4a2a" opacity="0.7"><circle cx="63" cy="59" r="1.8"/><circle cx="68" cy="63" r="1.8"/><circle cx="107" cy="59" r="1.8"/><circle cx="102" cy="63" r="1.8"/></g>`;
  const nose = `<circle cx="86" cy="58" r="8" fill="${RED}" ${ink(3)}/><circle cx="83" cy="55" r="2.5" fill="${P.white}"/>`;
  const add = extra === "glasses" ? glasses : extra === "freckles" ? freckles : extra === "nose" ? nose : "";
  const grinMouth = `<path d="M72 65 Q85 82 98 65 Z" fill="#7a2a33" ${ink(3.5)}/><path d="M74 66 L96 66 L94 71 L76 71 Z" fill="${P.white}"/>`;
  return (pose: Pose) => add + (pose === "cheer" ? (grin ? grinMouth : openMouth) : smile);
}

type Pattern = "zigzag" | "flakes" | "stripes" | "tree" | "reindeer" | "star" | "plaid" | "dots" | "candy" | "plain";

function patternOf(p: Pattern, base: string, line: string) {
  const T = "M56 86 L116 86 L120 160 L52 160 Z";
  const fill = `<path d="${T}" fill="${base}"/>`;
  if (p === "zigzag") return fill + `<path d="M50 118 L58 110 L66 118 L74 110 L82 118 L90 110 L98 118 L106 110 L114 118 L122 110" stroke="${line}" stroke-width="5" fill="none"/><path d="M50 128 L122 128" stroke="${line}" stroke-width="3"/>`;
  if (p === "flakes") return fill + [[72, 112], [96, 124], [80, 138], [100, 104]].map(([x, y]) => `<path d="M${x - 6} ${y} L${x + 6} ${y} M${x} ${y - 6} L${x} ${y + 6} M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x - 4} ${y + 4} L${x + 4} ${y - 4}" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/>`).join("");
  if (p === "stripes") return fill + [104, 120, 136].map((y) => `<rect x="50" y="${y}" width="74" height="7" fill="${line}"/>`).join("");
  if (p === "tree") return fill + `<path d="M85 100 L100 128 L70 128 Z" fill="${GREEN}" ${ink(2)}/><circle cx="85" cy="100" r="3" fill="${GOLD}"/><circle cx="80" cy="120" r="2.5" fill="${RED}"/><circle cx="91" cy="114" r="2.5" fill="${GOLD}"/>`;
  if (p === "reindeer") return fill + `<circle cx="85" cy="118" r="12" fill="#a06a3a" ${ink(2)}/><circle cx="85" cy="124" r="4" fill="${RED}"/><path d="M76 108 L70 98 M94 108 L100 98 M72 102 L66 102 M98 102 L104 102" stroke="#6e4425" stroke-width="3" stroke-linecap="round"/>`;
  if (p === "star") return fill + `<path d="M85 102 L90 113 L102 113 L92 120 L96 132 L85 125 L74 132 L78 120 L68 113 L80 113 Z" fill="${line}" ${ink(2)}/>`;
  if (p === "plaid") return fill + `<path d="M66 86 L66 160 M78 86 L78 160 M92 86 L92 160 M104 86 L104 160 M50 104 L124 104 M50 120 L124 120 M50 136 L124 136" stroke="${line}" stroke-width="4" opacity="0.55"/>`;
  if (p === "dots") return fill + [[70, 106], [96, 104], [84, 120], [66, 132], [102, 128], [88, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${line}"/>`).join("");
  if (p === "candy") return fill + [96, 112, 128, 144].map((y) => `<path d="M50 ${y} L124 ${y - 18}" stroke="${line}" stroke-width="7"/>`).join("");
  return fill;
}

type Action = "jump" | "wave" | "clap" | "sparkler" | "candy" | "gift" | "horn" | "teddy" | "plane" | "flag" | "drum" | "cookie" | "balloon";

function sparks(x: number, y: number, big: boolean) {
  const r = big ? 16 : 10;
  return `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="${GOLD}" opacity="0.3"/>` + Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + (big ? 0.3 : 0);
    return `<path d="M${x} ${y} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}" stroke="${i % 2 ? "#fff6d8" : GOLD}" stroke-width="2.5" stroke-linecap="round"/>`;
  }).join("");
}

function actionArms(a: Action, pose: Pose, shirt: string, skin: string) {
  const up = pose === "cheer";
  const L = (d: string) => limb(d, shirt, 18);
  const down = L("M64 98 Q50 120 60 142") + hand(60, 145, skin);
  const downR = L("M106 98 Q120 120 110 142") + hand(110, 145, skin);
  if (a === "jump") return up ? L("M64 98 Q46 72 40 42") + L("M106 98 Q124 72 130 42") + hand(40, 38, skin) + hand(130, 38, skin) : down + downR;
  if (a === "wave") return down + (up ? L("M106 98 Q128 74 132 44") + hand(134, 40, skin) + `<path d="M146 26 L154 18 M150 44 L160 44" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round"/>` : L("M106 98 Q130 90 128 64") + hand(128, 60, skin));
  if (a === "clap") return up ? L("M64 98 Q50 82 70 70") + L("M106 98 Q120 82 100 70") + hand(78, 68, skin) + hand(92, 68, skin) + `<path d="M70 52 L64 44 M100 52 L106 44 M85 48 L85 40" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round"/>` : L("M64 98 Q48 112 70 116") + L("M106 98 Q122 112 100 116") + hand(72, 116, skin) + hand(98, 116, skin);
  if (a === "sparkler") {
    const tip: [number, number] = up ? [146, 20] : [140, 46];
    return down + L(`M106 98 Q122 92 ${up ? 128 : 124} ${up ? 62 : 80}`) + `<path d="M${up ? 128 : 124} ${up ? 66 : 82} L${tip[0]} ${tip[1]}" stroke="${P.steelDeep}" stroke-width="4" stroke-linecap="round"/>` + sparks(tip[0], tip[1], up) + hand(up ? 128 : 124, up ? 64 : 82, skin);
  }
  if (a === "candy") {
    const y = up ? 40 : 70;
    const cane = `<path d="M40 ${y + 70} L40 ${y + 10} Q40 ${y - 8} 56 ${y - 6} Q70 ${y - 2} 66 ${y + 12}" stroke="${P.ink}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M40 ${y + 70} L40 ${y + 10} Q40 ${y - 8} 56 ${y - 6} Q70 ${y - 2} 66 ${y + 12}" stroke="${P.white}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M40 ${y + 70} L40 ${y + 10} Q40 ${y - 8} 56 ${y - 6} Q70 ${y - 2} 66 ${y + 12}" stroke="${RED}" stroke-width="8" fill="none" stroke-dasharray="7 7"/>`;
    return cane + L(`M64 98 Q46 ${up ? 70 : 100} 42 ${up ? 76 : 104}`) + hand(42, up ? 76 : 104, skin) + downR;
  }
  if (a === "gift") {
    const dy = up ? -26 : 0;
    return L(`M64 98 Q54 ${118 + dy} 66 ${124 + dy}`) + L(`M106 98 Q116 ${118 + dy} 104 ${124 + dy}`) + `<rect x="62" y="${104 + dy}" width="46" height="34" fill="${up ? PURPLE : TEAL}" ${ink(3.5)}/><rect x="81" y="${104 + dy}" width="8" height="34" fill="${GOLD}"/><path d="M85 ${104 + dy} Q74 ${92 + dy} 70 ${100 + dy} Q76 ${106 + dy} 85 ${104 + dy} Q96 ${92 + dy} 100 ${100 + dy} Q94 ${106 + dy} 85 ${104 + dy} Z" fill="${GOLD}" ${ink(2)}/>` + hand(66, 124 + dy, skin) + hand(104, 124 + dy, skin);
  }
  if (a === "horn") return down + L("M106 98 Q118 90 104 76") + hand(102, 74, skin) + (up ? `<path d="M95 70 L150 60" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M95 70 L150 60" stroke="${PINK}" stroke-width="7" stroke-linecap="round"/><path d="M98 70 L148 61" stroke="${GOLD}" stroke-width="2" stroke-dasharray="5 5"/>` : `<path d="M95 70 L106 68" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><circle cx="112" cy="70" r="7" fill="none" stroke="${PINK}" stroke-width="5"/>`);
  if (a === "teddy") {
    const dy = up ? -16 : 0;
    const bear = `<circle cx="85" cy="${122 + dy}" r="17" fill="#b0784a" ${ink(3)}/><circle cx="85" cy="${100 + dy}" r="13" fill="#b0784a" ${ink(3)}/><circle cx="75" cy="${90 + dy}" r="5" fill="#b0784a" ${ink(2.5)}/><circle cx="95" cy="${90 + dy}" r="5" fill="#b0784a" ${ink(2.5)}/><circle cx="81" cy="${99 + dy}" r="1.8" fill="${P.ink}"/><circle cx="89" cy="${99 + dy}" r="1.8" fill="${P.ink}"/><path d="M78 ${110 + dy} L92 ${110 + dy}" stroke="${RED}" stroke-width="4"/>`;
    return bear + L(`M64 98 Q54 ${120 + dy} 72 ${124 + dy}`) + L(`M106 98 Q116 ${120 + dy} 98 ${124 + dy}`) + hand(72, 124 + dy, skin) + hand(98, 124 + dy, skin);
  }
  if (a === "plane") {
    const p = up ? [134, 24] : [132, 60];
    return down + L(`M106 98 Q124 90 ${p[0] - 4} ${p[1] + 18}`) + `<g transform="translate(${p[0]} ${p[1]}) rotate(${up ? -18 : -6})"><path d="M-26 0 L24 0 Q32 0 30 6 L-26 6 Z" fill="${SNOW}" ${ink(3)}/><path d="M-4 3 L-14 22 L0 22 L8 3 Z" fill="${RED}" ${ink(2.5)}/><path d="M-22 0 L-28 -12 L-20 -12 L-14 0 Z" fill="${RED}" ${ink(2.5)}/></g>` + hand(p[0] - 4, p[1] + 18, skin);
  }
  if (a === "flag") {
    const top = up ? 4 : 30;
    const x0 = up ? 132 : 128;
    const cells: string[] = [];
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) if ((r + c) % 2 === 0) cells.push(`<rect x="${x0 + 2 + c * 9}" y="${top + 2 + r * 9}" width="9" height="9" fill="${P.ink}"/>`);
    return down + L(`M106 98 Q124 ${up ? 80 : 92} ${x0 - 2} ${up ? 60 : 76}`) + `<path d="M${x0} ${top} L${x0} ${top + 70}" stroke="${P.ink}" stroke-width="5"/><rect x="${x0 + 2}" y="${top + 2}" width="36" height="27" fill="${P.white}" ${ink(3)}/>` + cells.join("") + hand(x0 - 2, up ? 60 : 76, skin);
  }
  if (a === "drum") {
    const drum = `<ellipse cx="85" cy="126" rx="24" ry="8" fill="${GOLD}" ${ink(3)}/><rect x="61" y="126" width="48" height="24" fill="${RED}" ${ink(3)}/><path d="M61 126 L73 150 L85 126 L97 150 L109 126" stroke="${GOLD}" stroke-width="3" fill="none"/><ellipse cx="85" cy="126" rx="24" ry="8" fill="${SNOW}" ${ink(3)}/>`;
    const stick = (x0: number, y0: number, x1: number, y1: number) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.wood}" stroke-width="3" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="4" fill="${SNOW}" ${ink(2)}/>`;
    return drum + L("M64 98 Q54 110 64 116") + hand(64, 118, skin) + stick(64, 118, 78, 124) + (up ? L("M106 98 Q124 84 118 70") + hand(118, 68, skin) + stick(118, 68, 112, 50) : L("M106 98 Q118 110 106 116") + hand(106, 118, skin) + stick(106, 118, 94, 124));
  }
  if (a === "cookie") {
    const c = up ? [130, 46] : [120, 86];
    const man = `<g transform="translate(${c[0]} ${c[1]})"><circle cx="0" cy="-10" r="8" fill="#c98b4a" ${ink(2.5)}/><path d="M-8 -2 L8 -2 L14 6 L8 8 L8 20 L2 20 L0 12 L-2 20 L-8 20 L-8 8 L-14 6 Z" fill="#c98b4a" ${ink(2.5)}/><circle cx="0" cy="4" r="1.8" fill="${RED}"/><circle cx="0" cy="10" r="1.8" fill="${GREEN}"/></g>`;
    return down + L(`M106 98 Q124 ${up ? 76 : 96} ${c[0] - 6} ${c[1] + 8}`) + man + hand(c[0] - 6, c[1] + 8, skin);
  }
  const by = up ? -24 : -6;
  const balloon = `<path d="M120 ${by + 30} Q116 60 112 96" stroke="${P.ink}" stroke-width="2" fill="none"/><path d="M120 ${by - 14} L126 ${by} L140 ${by} L129 ${by + 9} L133 ${by + 23} L120 ${by + 15} L107 ${by + 23} L111 ${by + 9} L100 ${by} L114 ${by} Z" fill="${GOLD}" ${ink(3)}/>`;
  return balloon + down + L(`M106 98 Q122 ${up ? 84 : 96} 112 ${up ? 88 : 98}`) + hand(112, up ? 88 : 98, skin);
}

type KidSpec = { id: string; skin: [string, string]; hair: HairStyle; hairColor: string; acc: Accessory; accColor?: string; face: Extra; grin?: boolean; shirt: string; pattern: Pattern; line: string; skirt: boolean; lower: string; shoes: string; socks?: string; action: Action };

const SKINS: Record<string, [string, string]> = { fair: [P.skinFair, P.skinFairShade], light: [P.skinLight, P.skinLightShade], tan: [P.skinTan, P.skinTanShade], brown: [P.skinBrown, P.skinBrownShade], deep: [P.skinDeep, P.skinDeepShade] };

const HAIR = { dark: P.woodDark, ink: "#2b2150", ginger: "#c4632a", blond: "#e0b84a", brown: "#7c4527", black: "#1d1830" };

export const KIDS: readonly KidSpec[] = [
  { id: "ana", skin: SKINS.deep, hair: "afro", hairColor: HAIR.black, acc: "tiara", face: "none", shirt: PINK, pattern: "dots", line: SNOW, skirt: true, lower: PURPLE, shoes: GOLD, action: "jump" },
  { id: "caio", skin: SKINS.light, hair: "spiky", hairColor: HAIR.blond, acc: "none", face: "freckles", grin: true, shirt: GREEN, pattern: "tree", line: SNOW, skirt: false, lower: BLUE, shoes: RED, action: "flag" },
  { id: "bia", skin: SKINS.tan, hair: "pigtails", hairColor: HAIR.dark, acc: "none", face: "none", shirt: RED, pattern: "candy", line: SNOW, skirt: true, lower: GREEN, shoes: P.white, action: "sparkler" },
  { id: "theo", skin: SKINS.fair, hair: "curly", hairColor: HAIR.ginger, acc: "crown", accColor: GOLD, face: "glasses", shirt: BLUE, pattern: "star", line: GOLD, skirt: false, lower: P.woodDeep, shoes: P.ink, action: "horn" },
  { id: "lia", skin: SKINS.brown, hair: "braids", hairColor: HAIR.black, acc: "earmuffs", accColor: RED, face: "none", shirt: TEAL, pattern: "flakes", line: SNOW, skirt: true, lower: RED, shoes: PINK, action: "clap" },
  { id: "rafa", skin: SKINS.deep, hair: "buzz", hairColor: HAIR.black, acc: "cap", accColor: RED, face: "none", grin: true, shirt: ORANGE, pattern: "stripes", line: SNOW, skirt: false, lower: P.plum700, shoes: P.white, action: "drum" },
  { id: "malu", skin: SKINS.light, hair: "long", hairColor: HAIR.blond, acc: "bow", accColor: RED, face: "freckles", shirt: PURPLE, pattern: "flakes", line: GOLD, skirt: true, lower: PINK, shoes: RED, action: "teddy" },
  { id: "davi", skin: SKINS.tan, hair: "quiff", hairColor: HAIR.dark, acc: "none", face: "nose", grin: true, shirt: "#8a5a33", pattern: "reindeer", line: SNOW, skirt: false, lower: GREEN, shoes: P.ink, action: "jump" },
  { id: "nina", skin: SKINS.fair, hair: "bob", hairColor: HAIR.ink, acc: "beanie", accColor: TEAL, face: "none", shirt: SNOW, pattern: "zigzag", line: RED, skirt: true, lower: BLUE, shoes: TEAL, action: "cookie" },
  { id: "joao", skin: SKINS.brown, hair: "sidepart", hairColor: HAIR.black, acc: "elf", face: "none", grin: true, shirt: GREEN, pattern: "zigzag", line: GOLD, skirt: false, lower: RED, shoes: GOLD, action: "plane" },
  { id: "luna", skin: SKINS.deep, hair: "bun", hairColor: HAIR.ink, acc: "star", face: "glasses", shirt: BLUE, pattern: "dots", line: GOLD, skirt: true, lower: SNOW, shoes: BLUE, action: "balloon" },
  { id: "pedro", skin: SKINS.light, hair: "sidepart", hairColor: HAIR.brown, acc: "antlers", face: "nose", grin: true, shirt: RED, pattern: "plaid", line: GREEN, skirt: false, lower: P.woodDark, shoes: P.ink, action: "wave" },
  { id: "clara", skin: SKINS.tan, hair: "ponytail", hairColor: HAIR.brown, acc: "santa", face: "none", shirt: GOLD, pattern: "tree", line: SNOW, skirt: true, lower: RED, shoes: GREEN, action: "gift" },
  { id: "enzo", skin: SKINS.fair, hair: "buzz", hairColor: HAIR.dark, acc: "beanie", accColor: ORANGE, face: "freckles", grin: true, shirt: BLUE, pattern: "reindeer", line: SNOW, skirt: false, lower: P.plum800, shoes: ORANGE, action: "candy" },
  { id: "jade", skin: SKINS.brown, hair: "pigtails", hairColor: HAIR.ink, acc: "none", face: "glasses", shirt: PINK, pattern: "stripes", line: GOLD, skirt: true, lower: TEAL, shoes: P.white, action: "wave" },
  { id: "gui", skin: SKINS.deep, hair: "curly", hairColor: HAIR.black, acc: "santa", face: "none", grin: true, shirt: SNOW, pattern: "star", line: RED, skirt: false, lower: BLUE, shoes: RED, action: "jump" },
  { id: "isa", skin: SKINS.fair, hair: "long", hairColor: HAIR.ginger, acc: "elf", face: "freckles", shirt: GREEN, pattern: "candy", line: RED, skirt: true, lower: GOLD, shoes: RED, action: "clap" },
  { id: "leo", skin: SKINS.tan, hair: "spiky", hairColor: HAIR.ink, acc: "tiara", face: "none", grin: true, shirt: PURPLE, pattern: "zigzag", line: SNOW, skirt: false, lower: GREEN, shoes: GOLD, action: "sparkler" },
  { id: "sofia", skin: SKINS.light, hair: "braids", hairColor: HAIR.blond, acc: "crown", accColor: "#5fb4ff", face: "none", shirt: RED, pattern: "flakes", line: SNOW, skirt: true, lower: PURPLE, shoes: SNOW, action: "jump" },
  { id: "tomas", skin: SKINS.brown, hair: "quiff", hairColor: HAIR.dark, acc: "earmuffs", accColor: GREEN, face: "glasses", grin: true, shirt: GOLD, pattern: "plaid", line: RED, skirt: false, lower: P.woodDeep, shoes: P.ink, action: "flag" },
  { id: "mel", skin: SKINS.deep, hair: "ponytail", hairColor: HAIR.ink, acc: "bow", accColor: GOLD, face: "nose", shirt: TEAL, pattern: "tree", line: SNOW, skirt: true, lower: PINK, shoes: PURPLE, action: "horn" },
  { id: "vini", skin: SKINS.fair, hair: "afro", hairColor: HAIR.ginger, acc: "none", face: "freckles", grin: true, shirt: ORANGE, pattern: "dots", line: SNOW, skirt: false, lower: TEAL, shoes: RED, action: "balloon" },
];

function kidSvg(k: KidSpec, pose: Pose) {
  const hair = hairOf(k.hair, k.hairColor);
  const kid: Festa = {
    skin: k.skin[0],
    skinShade: k.skin[1],
    shirt: k.shirt,
    shirtShade: k.shirt,
    shorts: k.lower,
    socks: k.socks ?? k.skin[0],
    shoes: k.shoes,
    number: "",
    cleats: false,
    legs: pose === "cheer" ? "ready" : "relaxed",
    arms: () => "",
    brows: () => `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`,
    mouth: faceOf(k.face, Boolean(k.grin)),
    hairFront: () => hair.front + accessoryOf(k.acc, k.accColor ?? RED),
    skirt: k.skirt,
    blush: false,
    shirtArt: () => "",
  };
  const id = `turma-${k.id}-${pose}`;
  const T = k.skirt ? "M62 94 Q85 86 108 94 L114 148 L56 148 Z" : "M62 94 Q85 86 108 94 L110 148 L60 148 Z";
  const torso = `<defs><clipPath id="${id}"><path d="${T}"/></clipPath></defs><g clip-path="url(#${id})">${patternOf(k.pattern, k.shirt, k.line)}</g><path d="M98 94 Q108 98 108 104 L110 148 L100 148 Z" fill="${P.ink}" opacity="0.12"/><path d="${T}" fill="none" ${ink(5)}/><path d="M76 92 L85 102 L94 92" fill="${P.white}" ${ink(3.5)}/>`;
  const lower = k.skirt ? `<path d="M58 138 L112 138 Q126 160 118 168 Q85 176 52 168 Q44 160 58 138 Z" fill="${k.lower}" ${ink(4.5)}/>` : `<path d="M60 136 L110 136 L113 160 L88 162 L85 150 L82 162 L57 160 Z" fill="${k.lower}" ${ink(4.5)}/>`;
  return thin(box(CROWD_BOX.kid, hair.back + kidLegs(k, pose) + lower + torso + actionArms(k.action, pose, k.shirt, k.skin[0]) + head(kid, pose)), FINISH_LINE);
}

function kidShoe(x: number, color: string) {
  return `<path d="M${x - 13} 197 L${x + 9} 197 Q${x + 14} 204 ${x + 9} 209 L${x - 13} 209 Q${x - 17} 203 ${x - 13} 197 Z" fill="${color}" ${ink(4)}/><path d="M${x - 9} 203 L${x + 5} 203" stroke="${P.white}" stroke-width="2.5" stroke-linecap="round"/>`;
}

function kidLegs(k: KidSpec, pose: Pose) {
  const [l, r] = pose === "cheer" ? [[76, 68, 64], [94, 102, 106]] : [[76, 74, 73], [94, 96, 97]];
  const sock = k.socks ?? k.skin[0];
  const leg = ([hip, knee, foot]: number[]) => limb(`M${hip} 150 L${knee} 176`, k.skin[0], 18) + limb(`M${knee} 175 L${foot} 199`, sock, 18);
  return leg(l) + leg(r) + kidShoe(l[2] - 2, k.shoes) + kidShoe(r[2] + 3, k.shoes);
}

type AdultSpec = { id: string; skin: [string, string]; hair: HairStyle; hairColor: string; acc: Accessory; accColor?: string; face: Extra; beard?: string; top: string; pattern: Pattern; line: string; skirt: boolean; bottom: string; shoes: string; action: "wave" | "cheer" | "clap" | "phone" | "mug" | "tray" | "dance" };

const ADULTS: readonly AdultSpec[] = [
  { id: "dona-rosa", skin: SKINS.brown, hair: "bun", hairColor: "#d9d5e4", acc: "none", face: "glasses", top: RED, pattern: "flakes", line: SNOW, skirt: true, bottom: GREEN, shoes: P.woodDark, action: "tray" },
  { id: "seu-ze", skin: SKINS.fair, hair: "bald", hairColor: "#b9b4c9", acc: "santa", face: "none", beard: "#d9d5e4", top: GREEN, pattern: "zigzag", line: RED, skirt: false, bottom: "#4b5a78", shoes: P.ink, action: "dance" },
  { id: "tati", skin: SKINS.deep, hair: "afro", hairColor: HAIR.black, acc: "tiara", face: "none", top: PURPLE, pattern: "dots", line: GOLD, skirt: true, bottom: "#3f5fa8", shoes: GOLD, action: "phone" },
  { id: "marcos", skin: SKINS.tan, hair: "quiff", hairColor: HAIR.black, acc: "none", face: "none", beard: HAIR.black, top: "#3f5fa8", pattern: "reindeer", line: SNOW, skirt: false, bottom: P.woodDeep, shoes: P.ink, action: "cheer" },
  { id: "carla", skin: SKINS.light, hair: "long", hairColor: HAIR.ginger, acc: "beanie", accColor: RED, face: "freckles", top: SNOW, pattern: "stripes", line: RED, skirt: false, bottom: "#5a4790", shoes: RED, action: "mug" },
  { id: "jorge", skin: SKINS.deep, hair: "buzz", hairColor: "#d9d5e4", acc: "cap", accColor: GREEN, face: "glasses", top: GOLD, pattern: "plaid", line: RED, skirt: false, bottom: "#4a3a6e", shoes: P.woodDark, action: "clap" },
  { id: "bea", skin: SKINS.fair, hair: "ponytail", hairColor: HAIR.blond, acc: "antlers", face: "nose", top: GREEN, pattern: "tree", line: SNOW, skirt: true, bottom: RED, shoes: SNOW, action: "wave" },
  { id: "paulo", skin: SKINS.brown, hair: "curly", hairColor: HAIR.dark, acc: "elf", face: "none", top: RED, pattern: "candy", line: SNOW, skirt: false, bottom: GREEN, shoes: GOLD, action: "dance" },
];

function adultArms(a: AdultSpec["action"], pose: Pose, top: string, skin: string) {
  const L = (d: string) => limb(d, top, 22);
  const up = pose === "cheer";
  const downL = L("M82 112 Q64 148 74 178") + aHand(76, 181, skin);
  const downR = L("M138 112 Q156 148 146 178") + aHand(144, 181, skin);
  if (a === "wave") return downL + (up ? L("M140 112 Q166 86 172 50") + aHand(174, 46, skin) : L("M140 112 Q168 110 170 78") + aHand(170, 74, skin));
  if (a === "cheer") return up ? L("M80 112 Q58 80 50 40") + L("M140 112 Q162 80 170 40") + aHand(48, 36, skin) + aHand(172, 36, skin) : downL + downR;
  if (a === "clap") return up ? L("M80 112 Q70 90 98 80") + L("M140 112 Q150 90 122 80") + aHand(104, 78, skin) + aHand(116, 78, skin) : L("M80 112 Q66 134 98 140") + L("M140 112 Q154 134 122 140") + aHand(104, 140, skin) + aHand(116, 140, skin);
  if (a === "phone") {
    const y = up ? 40 : 62;
    return downL + L(`M140 112 Q160 ${y + 40} 150 ${y + 20}`) + `<rect x="138" y="${y - 6}" width="26" height="40" rx="5" fill="${P.ink}"/><rect x="141" y="${y - 2}" width="20" height="30" rx="3" fill="#8fd6ff"/>` + aHand(150, y + 26, skin);
  }
  if (a === "mug") {
    const y = up ? 84 : 120;
    return downL + L(`M140 112 Q156 ${y + 20} 136 ${y + 8}`) + `<rect x="120" y="${y - 10}" width="24" height="26" rx="4" fill="${RED}" ${ink(3)}/><path d="M144 ${y - 4} Q154 ${y + 2} 144 ${y + 10}" stroke="${P.ink}" stroke-width="4" fill="none"/><path d="M126 ${y - 16} Q122 ${y - 24} 128 ${y - 30} M136 ${y - 16} Q132 ${y - 24} 138 ${y - 30}" stroke="${P.white}" stroke-width="3" fill="none" opacity="0.8"/>` + aHand(134, y + 8, skin);
  }
  if (a === "tray") {
    const y = up ? 96 : 120;
    return L(`M80 112 Q74 ${y + 16} 92 ${y + 6}`) + L(`M140 112 Q146 ${y + 16} 128 ${y + 6}`) + `<ellipse cx="110" cy="${y}" rx="44" ry="8" fill="${P.steel}" ${ink(3)}/>` + [[90, "#c98b4a"], [104, "#e8b86a"], [118, "#c98b4a"], [132, "#e8b86a"]].map(([x, c]) => `<circle cx="${x}" cy="${y - 8}" r="7" fill="${c}" ${ink(2)}/>`).join("") + aHand(92, y + 6, skin) + aHand(128, y + 6, skin);
  }
  return up ? L("M80 112 Q60 90 66 60") + L("M140 112 Q166 120 178 96") + aHand(66, 56, skin) + aHand(180, 92, skin) : L("M80 112 Q54 120 44 98") + L("M140 112 Q156 86 152 58") + aHand(42, 94, skin) + aHand(152, 54, skin);
}

const ADULT_HEAD = "translate(110 92) scale(1.15) translate(-85 -86)";
const ADULT_TORSO = "M82 104 Q110 96 138 104 Q148 142 143 184 Q110 191 77 184 Q72 142 82 104 Z";

function adultBody(a: AdultSpec, id: string, stance: "stand" | "a" | "b") {
  const [l, r] = stance === "stand" ? [[98, 96], [122, 124]] : stance === "a" ? [[98, 82], [122, 136]] : [[98, 108], [122, 112]];
  const color = a.skirt ? a.skin[0] : a.bottom;
  const shoe = (x: number) => `<path d="M${x - 16} 272 L${x - 14} 258 L${x + 12} 258 Q${x + 20} 264 ${x + 18} 272 Z" fill="${a.shoes}" ${ink(4)}/>`;
  const legs = limb(`M${l[0]} 186 L${l[1]} 262`, color, 22) + limb(`M${r[0]} 186 L${r[1]} 262`, color, 22) + shoe(l[1] - 2) + shoe(r[1] + 2);
  const lower = a.skirt ? `<path d="M78 172 L142 172 Q162 208 156 228 Q110 238 64 228 Q58 208 78 172 Z" fill="${a.bottom}" ${ink(4.5)}/>` : `<path d="M79 176 L141 176 L145 204 L114 206 L110 196 L106 206 L75 204 Z" fill="${a.bottom}" ${ink(4.5)}/>`;
  const clip = `<defs><clipPath id="${id}"><path d="${ADULT_TORSO}"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(25 4) scale(1.06 1.14)">${patternOf(a.pattern, a.top, a.line)}</g></g>`;
  const torso = `<path d="${ADULT_TORSO}" fill="${a.top}"/>` + clip + `<path d="M128 104 Q140 108 142 120 L144 182 L132 184 Z" fill="${P.ink}" opacity="0.1"/><path d="${ADULT_TORSO}" fill="none" ${ink(5)}/>` + limb("M110 90 L110 102", a.skin[0], 23);
  return legs + lower + torso;
}

function adultSvg(a: AdultSpec, pose: Pose) {
  const hair = hairOf(a.hair, a.hairColor);
  const beard = a.beard ? `<path d="M56 56 Q58 96 85 100 Q112 96 114 56 Q104 76 85 76 Q66 76 56 56 Z" fill="${a.beard}" ${ink(3)}/>` : "";
  const face = faceOf(a.face, false);
  const k: Kid = kidFace({ skin: a.skin[0], skinShade: a.skin[1], blush: false, hairFront: () => hair.front + accessoryOf(a.acc, a.accColor ?? RED), mouth: (p) => beard + face(p) });
  const id = `turma-${a.id}-${pose}`;
  const stance = a.action === "dance" ? (pose === "cheer" ? "a" : "b") : "stand";
  return box(CROWD_BOX.adult, `<g transform="${ADULT_HEAD}">${hair.back}</g>` + adultBody(a, id, stance) + adultArms(a.action, pose, a.top, a.skin[0]) + `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`);
}

type SeatSpec = { id: string; kid: KidSpec; idle: Festa["idlePose"]; cheer: Festa["cheerPose"] };

const SEATS: readonly SeatSpec[] = [
  { id: "duda", kid: { id: "duda", skin: SKINS.tan, hair: "bob", hairColor: HAIR.dark, acc: "santa", face: "freckles", shirt: RED, pattern: "flakes", line: SNOW, skirt: true, lower: GREEN, shoes: RED, action: "clap" }, idle: "clap", cheer: "up" },
  { id: "kaue", kid: { id: "kaue", skin: SKINS.deep, hair: "quiff", hairColor: HAIR.black, acc: "none", face: "glasses", shirt: GOLD, pattern: "star", line: RED, skirt: false, lower: BLUE, shoes: P.ink, action: "wave" }, idle: "rest", cheer: "wave" },
  { id: "lara", kid: { id: "lara", skin: SKINS.fair, hair: "pigtails", hairColor: HAIR.ginger, acc: "bow", accColor: GREEN, face: "none", shirt: PURPLE, pattern: "dots", line: SNOW, skirt: true, lower: PINK, shoes: GOLD, action: "candy" }, idle: "candy", cheer: "candyUp" },
  { id: "beto", kid: { id: "beto", skin: SKINS.brown, hair: "spiky", hairColor: HAIR.dark, acc: "elf", face: "nose", shirt: GREEN, pattern: "reindeer", line: SNOW, skirt: false, lower: RED, shoes: SNOW, action: "jump" }, idle: "chin", cheer: "up" },
];

function seatSvg(s: SeatSpec, pose: Pose) {
  const k = s.kid;
  const hair = hairOf(k.hair, k.hairColor);
  const id = `turma-seat-${k.id}`;
  const festa: Festa = {
    skin: k.skin[0],
    skinShade: k.skin[1],
    shirt: k.shirt,
    shirtShade: k.shirt,
    shorts: k.lower,
    socks: k.skin[0],
    shoes: k.shoes,
    number: "",
    cleats: false,
    legs: "relaxed",
    arms: () => "",
    brows: () => `<path d="M66 37 Q72.8 33.6 79.6 37 M90.4 37 Q97.2 33.6 104 37" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`,
    mouth: faceOf(k.face, Boolean(k.grin)),
    hairFront: () => hair.front + accessoryOf(k.acc, k.accColor ?? RED),
    skirt: k.skirt,
    blush: false,
    idlePose: s.idle,
    cheerPose: s.cheer,
    shirtArt: (cid) => `<defs><clipPath id="${cid}"><path d="M62 94 Q85 86 108 94 L114 148 L56 148 Z"/></clipPath></defs><g clip-path="url(#${cid})">${patternOf(k.pattern, k.shirt, k.line)}</g>`,
  };
  const svg = thin(seated(id, festa, pose).replace(/(<svg[^>]*>)/, `$1${hair.back}`), CROWD_LINE);
  const b = CROWD_BOX.seat;
  return svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w}" height="${b.h}"`);
}

export const TURMA_KIDS = KIDS.map((k) => ({ id: k.id, action: k.action }));
export const TURMA_ADULTS = ADULTS.map((a) => ({ id: a.id, action: a.action }));
export const TURMA_SEATS = SEATS.map((s) => s.id);

export function natalTurmaSheet(): Sheet {
  const out: Sheet = {};
  for (const k of KIDS) for (const [frame, pose] of [["a", "idle"], ["b", "cheer"]] as const) out[`turma-${k.id}-${frame}`] = kidSvg(k, pose);
  for (const a of ADULTS) for (const [frame, pose] of [["a", "idle"], ["b", "cheer"]] as const) out[`turma-${a.id}-${frame}`] = adultSvg(a, pose);
  for (const s of SEATS) for (const [frame, pose] of [["a", "idle"], ["b", "cheer"]] as const) out[`turma-seat-${s.id}-${frame}`] = seatSvg(s, pose);
  return out;
}
