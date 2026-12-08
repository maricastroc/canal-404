import { openMouth, type Pose } from "./kids";
import { ink, limb, P } from "./kit";
import { smile } from "./junina";

export const RED = "#e2453c";
export const GREEN = "#2f9e5b";
export const GOLD = "#ffc93d";
export const SNOW = "#f4f8ff";
export const BLUE = "#3f7fe0";
export const PINK = "#f06ba8";
export const PURPLE = "#7b62c4";
export const ORANGE = "#ff8a3d";
export const TEAL = "#2fa996";

export const CROWD_BOX = { kid: { x: 0, y: -40, w: 170, h: 254 }, adult: { x: -20, y: -40, w: 260, h: 318 }, seat: { x: -10, y: -30, w: 190, h: 226 } } as const;

export const box = (b: { x: number; y: number; w: number; h: number }, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w}" height="${b.h}">${body}</svg>`;

export type HairStyle = "afro" | "buzz" | "bob" | "ponytail" | "pigtails" | "spiky" | "curly" | "bun" | "sidepart" | "long" | "quiff" | "braids" | "bald";

export function hairOf(style: HairStyle, c: string): { back: string; front: string } {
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

export type Face = "glasses" | "freckles" | "nose" | "none";

export function faceExtra(extra: Face) {
  const glasses = `<circle cx="72.8" cy="49" r="10.5" fill="#cfe8f5" opacity="0.3"/><circle cx="97.2" cy="49" r="10.5" fill="#cfe8f5" opacity="0.3"/><circle cx="72.8" cy="49" r="10.5" fill="none" ${ink(3)}/><circle cx="97.2" cy="49" r="10.5" fill="none" ${ink(3)}/><path d="M83.3 48 L86.7 48" stroke="${P.ink}" stroke-width="3"/>`;
  const freckles = `<g fill="#8a4a2a" opacity="0.7"><circle cx="63" cy="59" r="1.8"/><circle cx="68" cy="63" r="1.8"/><circle cx="107" cy="59" r="1.8"/><circle cx="102" cy="63" r="1.8"/></g>`;
  const nose = `<circle cx="86" cy="58" r="8" fill="${RED}" ${ink(3)}/><circle cx="83" cy="55" r="2.5" fill="${P.white}"/>`;
  return extra === "glasses" ? glasses : extra === "freckles" ? freckles : extra === "nose" ? nose : "";
}

export const grinMouth = `<path d="M72 65 Q85 82 98 65 Z" fill="#7a2a33" ${ink(3.5)}/><path d="M74 66 L96 66 L94 71 L76 71 Z" fill="${P.white}"/>`;

export function faceOf(extra: Face, grin: boolean) {
  const add = faceExtra(extra);
  return (pose: Pose) => add + (pose === "cheer" ? (grin ? grinMouth : openMouth) : smile);
}

export type Pattern = "zigzag" | "flakes" | "stripes" | "tree" | "reindeer" | "star" | "plaid" | "dots" | "candy" | "plain";

export function patternOf(p: Pattern, base: string, line: string) {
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

export const SKINS: Record<string, [string, string]> = { fair: [P.skinFair, P.skinFairShade], light: [P.skinLight, P.skinLightShade], tan: [P.skinTan, P.skinTanShade], brown: [P.skinBrown, P.skinBrownShade], deep: [P.skinDeep, P.skinDeepShade] };

export const HAIR = { dark: P.woodDark, ink: "#2b2150", ginger: "#c4632a", blond: "#e0b84a", brown: "#7c4527", black: "#1d1830" };

export type LegSpec = { skin: [string, string]; socks?: string; shoes: string };

export type BodySpec = { skin: [string, string]; top: string; pattern: Pattern; line: string; skirt: boolean; bottom: string; shoes: string };

export function kidShoe(x: number, color: string) {
  return `<path d="M${x - 13} 197 L${x + 9} 197 Q${x + 14} 204 ${x + 9} 209 L${x - 13} 209 Q${x - 17} 203 ${x - 13} 197 Z" fill="${color}" ${ink(4)}/><path d="M${x - 9} 203 L${x + 5} 203" stroke="${P.white}" stroke-width="2.5" stroke-linecap="round"/>`;
}

export function kidLegs(k: LegSpec, pose: Pose) {
  const [l, r] = pose === "cheer" ? [[76, 68, 64], [94, 102, 106]] : [[76, 74, 73], [94, 96, 97]];
  const sock = k.socks ?? k.skin[0];
  const leg = ([hip, knee, foot]: number[]) => limb(`M${hip} 150 L${knee} 176`, k.skin[0], 18) + limb(`M${knee} 175 L${foot} 199`, sock, 18);
  return leg(l) + leg(r) + kidShoe(l[2] - 2, k.shoes) + kidShoe(r[2] + 3, k.shoes);
}

export const ADULT_TORSO = "M82 104 Q110 96 138 104 Q148 142 143 184 Q110 191 77 184 Q72 142 82 104 Z";

export function adultBody(a: BodySpec, id: string, stance: "stand" | "a" | "b") {
  const [l, r] = stance === "stand" ? [[98, 96], [122, 124]] : stance === "a" ? [[98, 82], [122, 136]] : [[98, 108], [122, 112]];
  const color = a.skirt ? a.skin[0] : a.bottom;
  const shoe = (x: number) => `<path d="M${x - 16} 272 L${x - 14} 258 L${x + 12} 258 Q${x + 20} 264 ${x + 18} 272 Z" fill="${a.shoes}" ${ink(4)}/>`;
  const legs = limb(`M${l[0]} 186 L${l[1]} 262`, color, 22) + limb(`M${r[0]} 186 L${r[1]} 262`, color, 22) + shoe(l[1] - 2) + shoe(r[1] + 2);
  const lower = a.skirt ? `<path d="M78 172 L142 172 Q162 208 156 228 Q110 238 64 228 Q58 208 78 172 Z" fill="${a.bottom}" ${ink(4.5)}/>` : `<path d="M79 176 L141 176 L145 204 L114 206 L110 196 L106 206 L75 204 Z" fill="${a.bottom}" ${ink(4.5)}/>`;
  const clip = `<defs><clipPath id="${id}"><path d="${ADULT_TORSO}"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(25 4) scale(1.06 1.14)">${patternOf(a.pattern, a.top, a.line)}</g></g>`;
  const torso = `<path d="${ADULT_TORSO}" fill="${a.top}"/>` + clip + `<path d="M128 104 Q140 108 142 120 L144 182 L132 184 Z" fill="${P.ink}" opacity="0.1"/><path d="${ADULT_TORSO}" fill="none" ${ink(5)}/>` + limb("M110 90 L110 102", a.skin[0], 23);
  return legs + lower + torso;
}
