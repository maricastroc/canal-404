import { MORADORES_BOX } from "../../src/games/downhill-derby/scenes/residentBoxes";
import { ball } from "./campinho";
import { adultBody, box, faceExtra, grinMouth, hairOf, kidLegs, patternOf, SKINS, type Face, type HairStyle, type Pattern } from "./crowd";
import { browsSoft, kidFace, smile } from "./junina";
import { head, openMouth, type Kid, type Pose } from "./kids";
import { ADULT_LINE, ink, KID_LINE, limb, P, r1, thin, type Sheet } from "./kit";
import { ADULT_HEAD, SEATED_ADULT_HEAD } from "./stretch";

const oMouth = `<ellipse cx="85" cy="71" rx="6.5" ry="8.5" fill="#7a2a33" ${ink(3.5)}/>`;
const blowMouth = `<ellipse cx="86" cy="70" rx="4" ry="4.5" fill="#7a2a33" ${ink(3)}/>`;
const strainMouth = `<path d="M74 68 L96 68 L94 75 L76 75 Z" fill="${P.white}" ${ink(3.5)}/><path d="M80 68 L80 75 M85 68 L85 75 M90 68 L90 75" stroke="${P.ink}" stroke-width="1.5"/>`;
const browsUp = `<path d="M64 31 Q72.8 24 81 31 M89 31 Q97.2 24 106 31" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const browsFocus = `<path d="M65 36 L80 40 M90 40 L105 36" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const motion = (d: string) => `<path d="${d}" stroke="${P.sunPale}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
const shake = (d: string) => `<path d="${d}" stroke="${P.white}" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.85"/>`;

const BROWN = "#7c4527";
const BLACK = "#1d1830";
const INK2 = "#2b2150";
const GREY = "#d9d5e4";

function arm(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, skin: string, sleeve: string | null, w: number, cover = 0.32) {
  const full = limb(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`, skin, w);
  if (!sleeve) return full;
  if (cover >= 1) return limb(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`, sleeve, w);
  const t = cover;
  const qx = x0 + t * (cx - x0);
  const qy = y0 + t * (cy - y0);
  const ex = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
  const ey = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
  return full + limb(`M${x0} ${y0} Q${r1(qx)} ${r1(qy)} ${r1(ex)} ${r1(ey)}`, sleeve, w);
}

const kHand = (x: number, y: number, skin: string) => `<circle cx="${x}" cy="${y}" r="8" fill="${skin}" ${ink(4)}/>`;
const aHand = (x: number, y: number, skin: string) => `<circle cx="${x}" cy="${y}" r="10" fill="${skin}" ${ink(4)}/>`;

type KidLook = { skin: [string, string]; hair: HairStyle; hairColor: string; face: Face; shirt: string; pattern: Pattern; line: string; skirt: boolean; lower: string; shoes: string; socks?: string; hat?: string };

type KidFrame = { stance: Pose; eyes: Pose; mouth: string; brows?: string; behind?: string; arms: string; front?: string };

function kidSvg(id: string, k: KidLook, f: KidFrame) {
  const hair = hairOf(k.hair, k.hairColor);
  const extra = faceExtra(k.face);
  const look: Kid = {
    skin: k.skin[0],
    skinShade: k.skin[1],
    shirt: k.shirt,
    shirtShade: k.shirt,
    shorts: k.lower,
    socks: k.socks ?? k.skin[0],
    shoes: k.shoes,
    number: "",
    cleats: false,
    legs: f.stance === "cheer" ? "ready" : "relaxed",
    arms: () => "",
    brows: () => f.brows ?? browsSoft,
    mouth: () => extra + f.mouth,
    hairFront: () => hair.front + (k.hat ?? ""),
  };
  const T = k.skirt ? "M62 94 Q85 86 108 94 L114 148 L56 148 Z" : "M62 94 Q85 86 108 94 L110 148 L60 148 Z";
  const clip = `mo-${id}`;
  const torso = `<defs><clipPath id="${clip}"><path d="${T}"/></clipPath></defs><g clip-path="url(#${clip})">${patternOf(k.pattern, k.shirt, k.line)}</g><path d="M98 94 Q108 98 108 104 L110 148 L100 148 Z" fill="${P.ink}" opacity="0.12"/><path d="${T}" fill="none" ${ink(5)}/><path d="M76 92 L85 102 L94 92" fill="${P.white}" ${ink(3.5)}/>`;
  const lower = k.skirt ? `<path d="M58 138 L112 138 Q126 160 118 168 Q85 176 52 168 Q44 160 58 138 Z" fill="${k.lower}" ${ink(4.5)}/>` : `<path d="M60 136 L110 136 L113 160 L88 162 L85 150 L82 162 L57 160 Z" fill="${k.lower}" ${ink(4.5)}/>`;
  const legs = kidLegs({ skin: k.skin, socks: k.socks, shoes: k.shoes }, f.stance);
  return thin(box(MORADORES_BOX.kid, hair.back + (f.behind ?? "") + legs + lower + torso + f.arms + head(look, f.eyes) + (f.front ?? "")), KID_LINE);
}

type AdultLook = { skin: [string, string]; hair: HairStyle; hairColor: string; face: Face; beard?: string; mustache?: string; hat?: string; top: string; pattern: Pattern; line: string; skirt: boolean; bottom: string; shoes: string };

type AdultFrame = { stance: "stand" | "a" | "b"; eyes: Pose; mouth: string; brows?: string; behind?: string; over?: string; arms: string; front?: string };

const BEARD = (c: string) => `<path d="M56 56 Q58 96 85 100 Q112 96 114 56 Q104 76 85 76 Q66 76 56 56 Z" fill="${c}" ${ink(3)}/>`;
const MUSTACHE = (c: string) => `<path d="M72 63.5 Q78 57.5 85 62.5 Q92 57.5 98 63.5 Q91 67.5 85 64.6 Q79 67.5 72 63.5 Z" fill="${c}" ${ink(2.5)}/>`;

function adultHeadOf(a: AdultLook, f: { mouth: string; brows?: string }) {
  const hair = hairOf(a.hair, a.hairColor);
  const extra = faceExtra(a.face);
  return {
    hair,
    look: kidFace({ skin: a.skin[0], skinShade: a.skin[1], hairFront: () => hair.front + (a.hat ?? ""), brows: () => f.brows ?? browsSoft, mouth: () => (a.beard ? BEARD(a.beard) : "") + extra + f.mouth + (a.mustache ? MUSTACHE(a.mustache) : "") }),
  };
}

function adultSvg(id: string, a: AdultLook, f: AdultFrame) {
  const { hair, look } = adultHeadOf(a, f);
  const body = adultBody({ skin: a.skin, top: a.top, pattern: a.pattern, line: a.line, skirt: a.skirt, bottom: a.bottom, shoes: a.shoes }, `mo-${id}`, f.stance);
  return thin(box(MORADORES_BOX.adult, `<g transform="${ADULT_HEAD}">${hair.back}</g>` + (f.behind ?? "") + body + (f.over ?? "") + f.arms + `<g transform="${ADULT_HEAD}">${head(look, f.eyes)}</g>` + (f.front ?? "")), ADULT_LINE);
}

function rope(d: string) {
  return `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${P.mint}" stroke-width="3" stroke-linecap="round"/>`;
}

function grip(x: number, y: number, color: string) {
  return `<rect x="${x - 5}" y="${y - 15}" width="10" height="30" rx="4" fill="${color}" ${ink(3)}/>`;
}

function corda(pose: Pose) {
  const s = SKINS.deep[0];
  const k: KidLook = { skin: SKINS.deep, hair: "pigtails", hairColor: BLACK, face: "none", shirt: P.sun, pattern: "plain", line: P.white, skirt: true, lower: "#7b62c4", shoes: P.white };
  if (pose === "idle") {
    const behind = rope("M36 124 C 2 30, 34 -34, 85 -32 C 136 -34, 168 30, 134 124");
    const arms = arm(64, 98, 44, 120, 36, 138, s, k.shirt, 18) + arm(106, 98, 126, 120, 134, 138, s, k.shirt, 18) + grip(36, 138, P.tomato) + grip(134, 138, P.tomato) + kHand(36, 140, s) + kHand(134, 140, s);
    return kidSvg("corda-a", k, { stance: "idle", eyes: "idle", mouth: grinMouth, behind, arms });
  }
  const arms = arm(64, 98, 42, 124, 38, 144, s, k.shirt, 18) + arm(106, 98, 128, 124, 132, 144, s, k.shirt, 18) + grip(38, 144, P.tomato) + grip(132, 144, P.tomato) + kHand(38, 146, s) + kHand(132, 146, s);
  const front = rope("M38 158 C 34 214, 64 212, 85 212 C 106 212, 136 214, 132 158") + motion("M14 120 Q8 140 16 160 M156 120 Q162 140 154 160");
  return kidSvg("corda-b", k, { stance: "cheer", eyes: "cheer", mouth: openMouth, arms, front });
}

function bola(pose: Pose) {
  const s = SKINS.brown[0];
  const k: KidLook = { skin: SKINS.brown, hair: "curly", hairColor: BLACK, face: "none", shirt: "#2f86c9", pattern: "stripes", line: P.white, skirt: false, lower: P.white, shoes: P.tomato, socks: P.white };
  if (pose === "idle") {
    const arms = arm(64, 98, 50, 120, 58, 142, s, k.shirt, 18) + kHand(58, 145, s) + ball(126, 128, 18) + arm(106, 98, 144, 112, 116, 146, s, k.shirt, 18) + kHand(114, 147, s);
    return kidSvg("bola-a", k, { stance: "idle", eyes: "idle", mouth: smile, arms });
  }
  const arms = arm(64, 98, 40, 92, 32, 66, s, k.shirt, 18) + kHand(32, 62, s) + arm(106, 98, 126, 72, 128, 38, s, k.shirt, 18) + ball(128, 14, 18) + kHand(128, 32, s) + motion("M150 -4 L160 -12 M154 18 L166 16");
  return kidSvg("bola-b", k, { stance: "cheer", eyes: "cheer", mouth: grinMouth, arms });
}

function sacoleProp(x: number, y: number, rot: number) {
  return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - 7} ${y + 22} L${x - 7} ${y - 16} Q${x} ${y - 26} ${x + 7} ${y - 16} L${x + 7} ${y + 22} Z" fill="#ff5a6e" ${ink(3)}/><path d="M${x - 3} ${y + 16} L${x - 3} ${y - 12}" stroke="${P.white}" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/><path d="M${x - 5} ${y + 22} L${x} ${y + 30} L${x + 5} ${y + 22} Z" fill="#ffd9de" ${ink(2.5)}/></g>`;
}

function sacole(pose: Pose) {
  const s = SKINS.light[0];
  const k: KidLook = { skin: SKINS.light, hair: "ponytail", hairColor: BROWN, face: "freckles", shirt: P.bubblegum, pattern: "dots", line: P.white, skirt: false, lower: "#2fa996", shoes: P.sun };
  if (pose === "idle") {
    const arms = arm(64, 98, 50, 120, 58, 142, s, k.shirt, 18) + kHand(58, 145, s) + arm(106, 98, 126, 128, 104, 126, s, k.shirt, 18) + sacoleProp(108, 104, 10) + kHand(103, 124, s);
    return kidSvg("sacole-a", k, { stance: "idle", eyes: "idle", mouth: smile, arms });
  }
  const arms = arm(64, 98, 50, 120, 58, 142, s, k.shirt, 18) + kHand(58, 145, s) + arm(106, 98, 128, 72, 132, 44, s, k.shirt, 18) + sacoleProp(136, 22, 14) + kHand(132, 40, s) + motion("M154 4 Q162 14 156 26 M112 4 Q106 14 110 24");
  return kidSvg("sacole-b", k, { stance: "cheer", eyes: "cheer", mouth: openMouth, arms });
}

function toyCar(x: number, y: number, rot = 0) {
  return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - 18} ${y + 4} L${x - 16} ${y - 6} L${x - 8} ${y - 8} L${x - 2} ${y - 16} L${x + 10} ${y - 16} L${x + 16} ${y - 7} L${x + 20} ${y - 5} L${x + 20} ${y + 4} Z" fill="${P.tomato}" ${ink(3)}/><path d="M${x} ${y - 13} L${x + 9} ${y - 13} L${x + 12} ${y - 7} L${x - 3} ${y - 7} Z" fill="${P.skyPale}" ${ink(2)}/><circle cx="${x - 9}" cy="${y + 5}" r="5" fill="${P.ink}"/><circle cx="${x + 12}" cy="${y + 5}" r="5" fill="${P.ink}"/><circle cx="${x - 9}" cy="${y + 5}" r="2" fill="${P.steel}"/><circle cx="${x + 12}" cy="${y + 5}" r="2" fill="${P.steel}"/></g>`;
}

const string = (d: string) => `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="2" stroke-linecap="round"/>`;

function carrinho(pose: Pose) {
  const s = SKINS.tan[0];
  const k: KidLook = { skin: SKINS.tan, hair: "spiky", hairColor: INK2, face: "none", shirt: P.tangerine, pattern: "plain", line: P.white, skirt: false, lower: "#3f3170", shoes: P.sky };
  if (pose === "idle") {
    const arms = arm(64, 98, 50, 120, 58, 142, s, k.shirt, 18) + kHand(58, 145, s) + arm(106, 98, 122, 122, 114, 144, s, k.shirt, 18) + string("M116 150 Q140 186 152 196") + kHand(114, 147, s);
    return kidSvg("carrinho-a", k, { stance: "idle", eyes: "idle", mouth: smile, arms, front: toyCar(164, 199) });
  }
  const arms = arm(64, 98, 44, 70, 42, 42, s, k.shirt, 18) + string("M40 46 Q36 70 30 86") + toyCar(26, 100, -70) + kHand(42, 38, s) + arm(106, 98, 132, 98, 150, 86, s, k.shirt, 18) + kHand(152, 85, s) + `<path d="M158 82 L170 77" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="M158 82 L170 77" stroke="${s}" stroke-width="3" stroke-linecap="round"/>` + motion("M176 66 L186 60 M178 88 L190 90");
  return kidSvg("carrinho-b", k, { stance: "cheer", eyes: "cheer", mouth: grinMouth, arms });
}

function spool(x: number, y: number) {
  return `<circle cx="${x}" cy="${y}" r="16" fill="${P.wood}" ${ink(3.5)}/><circle cx="${x}" cy="${y}" r="11" fill="${P.white}" ${ink(2.5)}/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${P.steel}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3.5" fill="${P.woodDeep}" ${ink(2)}/>`;
}

const capBack = (c: string) => `<path d="M51 40 Q52 8 85 8 Q118 8 119 40 Z" fill="${c}" ${ink(4)}/><path d="M74 40 Q85 26 96 40" fill="${c}" ${ink(3)}/><path d="M76 40 L94 40" stroke="${P.ink}" stroke-width="3"/><circle cx="85" cy="9" r="4" fill="${P.ink}"/>`;

function pipaLaje(pose: Pose) {
  const s = SKINS.brown[0];
  const k: KidLook = { skin: SKINS.brown, hair: "buzz", hairColor: BLACK, face: "none", shirt: P.white, pattern: "plain", line: P.white, skirt: false, lower: P.sky, shoes: P.lime, hat: capBack(P.tomato) };
  if (pose === "idle") {
    const arms = arm(64, 98, 50, 126, 62, 138, s, k.shirt, 18, 0.2) + spool(76, 126) + kHand(62, 138, s) + string("M80 112 L130 54") + arm(106, 98, 124, 76, 132, 54, s, k.shirt, 18, 0.2) + kHand(132, 50, s);
    return kidSvg("pipa-laje-a", k, { stance: "idle", eyes: "idle", mouth: smile, arms });
  }
  const arms = arm(64, 98, 54, 124, 70, 124, s, k.shirt, 18, 0.2) + spool(84, 116) + kHand(70, 124, s) + string("M88 102 L122 70") + arm(106, 98, 132, 92, 124, 68, s, k.shirt, 18, 0.2) + kHand(124, 66, s) + motion("M28 70 L14 66 M30 90 L16 92");
  return kidSvg("pipa-laje-b", k, { stance: "cheer", eyes: "idle", mouth: strainMouth, brows: browsFocus, arms });
}

function bubble(x: number, y: number, r: number) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.skyPale}" opacity="0.4"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${P.ink}" stroke-width="2.5" opacity="0.7"/><path d="M${r1(x - r * 0.5)} ${r1(y - r * 0.2)} Q${r1(x - r * 0.4)} ${r1(y - r * 0.55)} ${r1(x - r * 0.05)} ${r1(y - r * 0.6)}" stroke="${P.white}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

function wand(hx: number, hy: number, rx: number, ry: number) {
  return `<path d="M${hx} ${hy} L${rx} ${ry + 9}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M${hx} ${hy} L${rx} ${ry + 9}" stroke="${P.bubblegum}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${rx}" cy="${ry}" r="9" fill="none" stroke="${P.ink}" stroke-width="5.5"/><circle cx="${rx}" cy="${ry}" r="9" fill="none" stroke="${P.bubblegum}" stroke-width="2.5"/>`;
}

function bottle(x: number, y: number) {
  return `<rect x="${x - 8}" y="${y - 14}" width="16" height="26" rx="4" fill="${P.screen}" ${ink(3)}/><rect x="${x - 5}" y="${y - 20}" width="10" height="7" rx="2" fill="${P.bubblegum}" ${ink(2.5)}/>`;
}

function bolhas(pose: Pose) {
  const s = SKINS.fair[0];
  const k: KidLook = { skin: SKINS.fair, hair: "bob", hairColor: "#c4632a", face: "freckles", shirt: P.mint, pattern: "stripes", line: P.white, skirt: true, lower: P.sun, shoes: P.bubblegum };
  const left = arm(64, 98, 50, 120, 60, 140, s, k.shirt, 18) + bottle(60, 146) + kHand(60, 142, s);
  if (pose === "idle") {
    const arms = left + arm(106, 98, 128, 120, 116, 96, s, k.shirt, 18) + wand(116, 96, 120, 64) + kHand(116, 96, s);
    const front = bubble(142, 52, 10) + bubble(160, 26, 7) + bubble(146, 4, 12) + bubble(172, 54, 6);
    return kidSvg("bolhas-a", k, { stance: "idle", eyes: "idle", mouth: blowMouth, arms, front });
  }
  const arms = left + arm(106, 98, 130, 72, 134, 46, s, k.shirt, 18) + wand(134, 44, 146, 16) + kHand(134, 44, s);
  const front = bubble(18, 30, 11) + bubble(34, 0, 8) + bubble(4, 70, 7) + bubble(160, -14, 12) + bubble(176, 30, 9) + bubble(118, -22, 7) + bubble(168, 74, 6);
  return kidSvg("bolhas-b", k, { stance: "cheer", eyes: "cheer", mouth: grinMouth, arms, front });
}

const pencil = `<g transform="rotate(28 121 46)"><rect x="117" y="26" width="8" height="36" rx="2" fill="${P.sun}" ${ink(2.5)}/><path d="M117 62 L121 71 L125 62 Z" fill="${P.cream2}" ${ink(2)}/><rect x="117" y="24" width="8" height="6" fill="${P.bubblegum}" ${ink(2)}/></g>`;

function breadBag(x: number, y: number) {
  return `<ellipse cx="${x - 8}" cy="${y - 12}" rx="6" ry="16" fill="#e0a15a" transform="rotate(-14 ${x - 8} ${y - 12})" ${ink(3)}/><ellipse cx="${x + 6}" cy="${y - 16}" rx="6" ry="17" fill="#e8b86a" transform="rotate(10 ${x + 6} ${y - 16})" ${ink(3)}/><path d="M${x - 17} ${y - 2} L${x + 17} ${y - 2} L${x + 15} ${y + 46} L${x - 15} ${y + 46} Z" fill="#d9b37a" ${ink(3.5)}/><path d="M${x - 17} ${y - 2} L${x - 11} ${y + 4} L${x - 5} ${y - 2} L${x + 1} ${y + 4} L${x + 7} ${y - 2} L${x + 13} ${y + 4} L${x + 17} ${y - 2}" fill="none" stroke="${P.ink}" stroke-width="2"/>`;
}

const apron = (fill: string, pocket: string) => `<path d="M90 118 Q110 112 130 118 L138 216 Q110 222 82 216 Z" fill="${fill}" ${ink(4)}/><path d="M92 120 Q110 98 128 120" stroke="${P.ink}" stroke-width="4" fill="none"/><path d="M80 150 L140 150" stroke="${P.ink}" stroke-width="3.5"/><rect x="98" y="164" width="24" height="18" rx="3" fill="${pocket}" ${ink(3)}/>`;

function mercearia(pose: Pose) {
  const s = SKINS.tan[0];
  const a: AdultLook = { skin: SKINS.tan, hair: "sidepart", hairColor: INK2, face: "none", mustache: BLACK, hat: pencil, top: P.sky, pattern: "plain", line: P.white, skirt: false, bottom: BROWN, shoes: BLACK };
  const left = arm(82, 112, 64, 148, 72, 176, s, a.top, 22) + breadBag(72, 188) + aHand(72, 182, s);
  if (pose === "idle") return adultSvg("mercearia-a", a, { stance: "stand", eyes: "idle", mouth: smile, over: apron(P.white, P.cream2), arms: left + arm(138, 112, 156, 148, 146, 178, s, a.top, 22) + aHand(144, 181, s) });
  return adultSvg("mercearia-b", a, { stance: "stand", eyes: "cheer", mouth: openMouth, over: apron(P.white, P.cream2), arms: left + arm(140, 112, 168, 86, 172, 50, s, a.top, 22) + aHand(174, 46, s) + motion("M190 26 L198 18 M194 50 L206 50") });
}

function tyre(x: number, y: number) {
  const notches: string[] = [];
  for (let i = 0; i < 14; i += 1) {
    const t = (i / 14) * Math.PI * 2;
    notches.push(`M${r1(x + Math.cos(t) * 34)} ${r1(y + Math.sin(t) * 34)} L${r1(x + Math.cos(t) * 41)} ${r1(y + Math.sin(t) * 41)}`);
  }
  return `<circle cx="${x}" cy="${y}" r="43" fill="#2e2b40" ${ink(5)}/><path d="${notches.join(" ")}" stroke="#4a4660" stroke-width="5"/><circle cx="${x}" cy="${y}" r="21" fill="${P.steel}" ${ink(4)}/><circle cx="${x}" cy="${y}" r="9" fill="${P.steelDeep}" ${ink(3)}/><path d="M${x - 30} ${y - 18} Q${x - 22} ${y - 32} ${x - 6} ${y - 36}" stroke="${P.white}" stroke-width="3" fill="none" opacity="0.35" stroke-linecap="round"/>`;
}

function borracheiro(pose: Pose) {
  const s = SKINS.deep[0];
  const a: AdultLook = { skin: SKINS.deep, hair: "buzz", hairColor: BLACK, face: "none", beard: BLACK, top: P.steelDeep, pattern: "plain", line: P.white, skirt: false, bottom: INK2, shoes: "#55301e" };
  const grease = `<path d="M96 132 Q102 128 104 136 M118 150 Q126 146 124 156" stroke="${P.ink}" stroke-width="3" fill="none" opacity="0.35"/>`;
  if (pose === "idle") return adultSvg("borracheiro-a", a, { stance: "stand", eyes: "idle", mouth: smile, over: grease + tyre(110, 172), arms: arm(82, 112, 58, 142, 68, 168, s, null, 22) + aHand(68, 170, s) + arm(138, 112, 162, 142, 152, 168, s, null, 22) + aHand(152, 170, s) });
  return adultSvg("borracheiro-b", a, { stance: "stand", eyes: "idle", mouth: oMouth, brows: browsUp, over: grease + tyre(110, 140), arms: arm(82, 112, 54, 128, 68, 140, s, null, 22) + aHand(68, 142, s) + arm(138, 112, 166, 128, 152, 140, s, null, 22) + aHand(152, 142, s), front: shake("M44 98 L32 90 M40 124 L26 124 M176 98 L188 90 M180 124 L194 124") });
}

function phone(x: number, y: number, w: number, h: number) {
  return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" fill="${P.plum700}" ${ink(3.5)}/><circle cx="${x - w / 2 + 7}" cy="${y - h / 2 + 7}" r="4" fill="${P.ink}"/><circle cx="${x - w / 2 + 7}" cy="${y - h / 2 + 7}" r="1.6" fill="${P.skyPale}"/><circle cx="${x - w / 2 + 15}" cy="${y - h / 2 + 7}" r="2" fill="${P.sunPale}"/>`;
}

const headband = (c: string) => `<path d="M50 38 Q85 16 120 38" fill="none" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M50 38 Q85 16 120 38" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;

function celular(pose: Pose) {
  const s = SKINS.brown[0];
  const a: AdultLook = { skin: SKINS.brown, hair: "long", hairColor: BLACK, face: "none", hat: headband(P.sun), top: P.sun, pattern: "stripes", line: P.white, skirt: false, bottom: "#3f5fa8", shoes: P.white };
  if (pose === "idle") return adultSvg("celular-a", a, { stance: "stand", eyes: "idle", mouth: smile, arms: arm(82, 112, 66, 150, 100, 150, s, a.top, 22) + arm(138, 112, 154, 150, 120, 150, s, a.top, 22) + phone(110, 136, 26, 40) + aHand(100, 150, s) + aHand(120, 150, s) });
  return adultSvg("celular-b", a, { stance: "stand", eyes: "idle", mouth: oMouth, brows: browsUp, arms: arm(80, 112, 46, 52, 100, -6, s, a.top, 22) + arm(140, 112, 174, 52, 120, -6, s, a.top, 22) + phone(110, -24, 28, 42) + aHand(100, -8, s) + aHand(120, -8, s) + motion("M80 -40 L70 -46 M140 -40 L150 -46") });
}

function radioBox(x: number, y: number) {
  return `<path d="M${x + 16} ${y - 16} L${x + 30} ${y - 40}" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><rect x="${x - 27}" y="${y - 16}" width="54" height="32" rx="6" fill="${P.tomato}" ${ink(4)}/><circle cx="${x - 13}" cy="${y + 1}" r="9" fill="${P.plum800}" ${ink(3)}/><circle cx="${x + 13}" cy="${y + 1}" r="9" fill="${P.plum800}" ${ink(3)}/><circle cx="${x - 13}" cy="${y + 1}" r="3.5" fill="${P.steel}"/><circle cx="${x + 13}" cy="${y + 1}" r="3.5" fill="${P.steel}"/><rect x="${x - 8}" y="${y - 13}" width="16" height="6" rx="1.5" fill="${P.sunPale}" ${ink(2)}/>`;
}

function note(x: number, y: number) {
  return `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="4.5" fill="${P.white}" ${ink(2.5)}/><path d="M${x + 5} ${y} L${x + 5} ${y - 18} L${x + 13} ${y - 14}" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + 5} ${y} L${x + 5} ${y - 18} L${x + 13} ${y - 14}" fill="none" stroke="${P.white}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function radio(pose: Pose) {
  const s = SKINS.fair[0];
  const a: AdultLook = { skin: SKINS.fair, hair: "bald", hairColor: GREY, face: "glasses", mustache: P.white, top: "#e9dcb8", pattern: "plaid", line: P.wood, skirt: false, bottom: P.steelDeep, shoes: "#55301e" };
  if (pose === "idle") return adultSvg("radio-a", a, { stance: "stand", eyes: "idle", mouth: smile, arms: arm(82, 112, 54, 146, 78, 172, s, a.top, 22) + aHand(80, 174, s) + arm(140, 112, 182, 126, 184, 106, s, a.top, 22) + radioBox(164, 90) + aHand(186, 104, s), front: note(206, 60) + note(222, 36) });
  return adultSvg("radio-b", a, { stance: "a", eyes: "cheer", mouth: openMouth, arms: arm(80, 112, 50, 108, 36, 84, s, a.top, 22) + aHand(34, 80, s) + arm(140, 112, 172, 72, 162, 30, s, a.top, 22) + radioBox(162, 6) + aHand(162, 24, s), front: note(196, -20) + note(214, 10) + note(128, -34) + motion("M14 66 Q4 84 14 102") });
}

function baby(x: number, y: number, pose: Pose) {
  const skin = SKINS.tan[0];
  const up = pose === "cheer";
  const arms = up ? limb(`M${x - 12} ${y + 30} Q${x - 26} ${y + 14} ${x - 24} ${y - 4}`, skin, 12) + limb(`M${x + 12} ${y + 30} Q${x + 28} ${y + 14} ${x + 26} ${y - 4}`, skin, 12) : limb(`M${x - 12} ${y + 30} Q${x - 26} ${y + 42} ${x - 30} ${y + 34}`, skin, 12) + limb(`M${x + 12} ${y + 30} Q${x + 22} ${y + 44} ${x + 14} ${y + 52}`, skin, 12);
  const eyes = up ? `<path d="M${x - 11} ${y} Q${x - 6} ${y - 6} ${x - 1} ${y} M${x + 4} ${y} Q${x + 9} ${y - 6} ${x + 14} ${y}" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/>` : `<circle cx="${x - 6}" cy="${y - 1}" r="3.4" fill="${P.ink}"/><circle cx="${x + 9}" cy="${y - 1}" r="3.4" fill="${P.ink}"/><circle cx="${x - 5}" cy="${y - 2.5}" r="1.1" fill="${P.white}"/><circle cx="${x + 10}" cy="${y - 2.5}" r="1.1" fill="${P.white}"/>`;
  const mouth = up ? `<path d="M${x - 4} ${y + 8} Q${x + 2} ${y + 17} ${x + 8} ${y + 8} Z" fill="#7a2a33" ${ink(2.2)}/>` : `<path d="M${x - 3} ${y + 9} Q${x + 2} ${y + 12} ${x + 7} ${y + 9}" fill="none" stroke="${P.ink}" stroke-width="2.6" stroke-linecap="round"/>`;
  return (
    `<path d="M${x - 20} ${y + 24} Q${x + 2} ${y + 16} ${x + 22} ${y + 24} L${x + 22} ${y + 62} Q${x} ${y + 68} ${x - 20} ${y + 62} Z" fill="${P.sunPale}" ${ink(3.5)}/>` +
    `<path d="M${x - 14} ${y + 40} L${x + 16} ${y + 40}" stroke="${P.sunDeep}" stroke-width="2.5" opacity="0.6"/>` +
    arms +
    `<circle cx="${x + 1}" cy="${y}" r="22" fill="${skin}" ${ink(3.5)}/>` +
    `<circle cx="${x - 20}" cy="${y + 3}" r="5" fill="${skin}" ${ink(3)}/>` +
    `<path d="M${x - 4} ${y - 21} Q${x + 2} ${y - 32} ${x + 8} ${y - 20} M${x + 4} ${y - 22} Q${x + 12} ${y - 30} ${x + 14} ${y - 18}" fill="none" stroke="${BROWN}" stroke-width="4" stroke-linecap="round"/>` +
    eyes +
    mouth
  );
}

function babyLegs(x: number, y: number) {
  const skin = SKINS.tan[0];
  return limb(`M${x - 8} ${y + 58} Q${x - 14} ${y + 72} ${x - 8} ${y + 84}`, skin, 13) + limb(`M${x + 10} ${y + 58} Q${x + 14} ${y + 72} ${x + 18} ${y + 82}`, skin, 13);
}

function maeBebe(pose: Pose) {
  const s = SKINS.light[0];
  const a: AdultLook = { skin: SKINS.light, hair: "bun", hairColor: BROWN, face: "none", top: "#2fa996", pattern: "dots", line: P.white, skirt: true, bottom: "#2fa996", shoes: P.bubblegum };
  const bx = 172;
  const by = 120;
  const hold = arm(140, 112, 150, 150, 150, 176, s, a.top, 22) + baby(bx, by, pose) + limb(`M150 176 Q172 186 190 172`, s, 20) + babyLegs(bx, by) + aHand(192, 170, s);
  if (pose === "idle") return adultSvg("mae-bebe-a", a, { stance: "stand", eyes: "idle", mouth: smile, arms: arm(82, 112, 64, 148, 74, 178, s, a.top, 22) + aHand(76, 181, s) + hold });
  return adultSvg("mae-bebe-b", a, { stance: "stand", eyes: "idle", mouth: oMouth, brows: browsUp, arms: hold + arm(80, 112, 58, 104, 92, 84, s, a.top, 22) + aHand(94, 84, s), front: shake("M206 92 L218 84 M210 116 L224 116") });
}

function skewer(x0: number, y0: number, x1: number, y1: number) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const bits: string[] = [];
  const kinds = ["#9a4f2b", "#c0392b", "#f2e6c0", "#9a4f2b", "#c0392b"];
  kinds.forEach((c, i) => {
    const t = 0.3 + i * 0.14;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    bits.push(`<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="9" ry="7" fill="${c}" ${ink(3)}/>`);
  });
  return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="6" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.steel}" stroke-width="2.5" stroke-linecap="round"/>` + bits.join("");
}

function churrasqueiro(pose: Pose) {
  const a: AdultLook = { skin: [P.skinBrown, P.skinBrownShade], hair: "bald", hairColor: BLACK, face: "none", beard: undefined, mustache: BLACK, top: P.white, pattern: "plain", line: P.white, skirt: false, bottom: "#4b5a78", shoes: "#2fa996" };
  const sk = P.skinBrown;
  const over = apron(P.tomato, P.tomatoDeep);
  if (pose === "idle") return adultSvg("churrasqueiro-a", a, { stance: "stand", eyes: "idle", mouth: smile, over, arms: arm(82, 112, 56, 140, 80, 168, sk, null, 22) + aHand(82, 170, sk) + arm(138, 112, 162, 150, 150, 150, sk, null, 22) + skewer(140, 172, 196, 70) + aHand(152, 150, sk) });
  return adultSvg("churrasqueiro-b", a, { stance: "stand", eyes: "cheer", mouth: openMouth, over, arms: arm(80, 112, 56, 80, 52, 50, sk, null, 22) + aHand(52, 46, sk) + arm(140, 112, 172, 84, 172, 44, sk, null, 22) + skewer(166, 66, 200, -40) + aHand(172, 40, sk) + motion("M216 -30 L226 -38 M220 -6 L232 -4") });
}

const flower = `<g transform="translate(116 22)"><circle cx="-8" cy="-4" r="7" fill="${P.bubblegum}" ${ink(2.5)}/><circle cx="6" cy="-8" r="7" fill="${P.bubblegum}" ${ink(2.5)}/><circle cx="8" cy="6" r="7" fill="${P.bubblegum}" ${ink(2.5)}/><circle cx="-6" cy="8" r="7" fill="${P.bubblegum}" ${ink(2.5)}/><circle cx="0" cy="0" r="5" fill="${P.sun}" ${ink(2.5)}/></g>`;

function dancarina(pose: Pose) {
  const s = SKINS.deep[0];
  const a: AdultLook = { skin: SKINS.deep, hair: "afro", hairColor: BLACK, face: "none", hat: flower, top: P.tangerine, pattern: "zigzag", line: P.sun, skirt: true, bottom: "#7b62c4", shoes: P.sun };
  if (pose === "idle") return adultSvg("dancarina-a", a, { stance: "a", eyes: "cheer", mouth: smile, arms: arm(80, 112, 58, 84, 64, 54, s, a.top, 22, 0.25) + aHand(64, 50, s) + arm(140, 112, 166, 120, 184, 104, s, a.top, 22, 0.25) + aHand(186, 100, s), front: motion("M40 40 Q30 56 40 72") });
  return adultSvg("dancarina-b", a, { stance: "b", eyes: "cheer", mouth: openMouth, arms: arm(80, 112, 52, 120, 38, 100, s, a.top, 22, 0.25) + aHand(36, 96, s) + arm(140, 112, 164, 80, 156, 48, s, a.top, 22, 0.25) + aHand(156, 44, s), front: motion("M184 30 Q194 46 184 62") });
}

const hardHat = (c: string, deep: string) => `<path d="M50 36 Q52 0 85 0 Q118 0 120 36 Z" fill="${c}" ${ink(5)}/><path d="M85 1 L85 36" stroke="${deep}" stroke-width="8"/><path d="M50 36 Q52 0 85 0 Q118 0 120 36 Z" fill="none" ${ink(5)}/><path d="M40 36 L130 36" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M40 36 L130 36" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;

function plan(x0: number, y0: number, x1: number, y1: number) {
  return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="18" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.skyDeep}" stroke-width="11" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.skyPale}" stroke-width="2" stroke-dasharray="6 6"/><circle cx="${x1}" cy="${y1}" r="5" fill="${P.skyPale}" ${ink(2.5)}/>`;
}

function mestre(pose: Pose) {
  const s = SKINS.tan[0];
  const a: AdultLook = { skin: SKINS.tan, hair: "sidepart", hairColor: "#55301e", face: "glasses", hat: hardHat(P.white, P.cream2), top: "#3f6fb0", pattern: "plaid", line: P.white, skirt: false, bottom: "#c9ad7a", shoes: BROWN };
  const hip = arm(82, 112, 54, 146, 78, 172, s, a.top, 22, 1) + aHand(80, 174, s);
  if (pose === "idle") return adultSvg("mestre-obras-a", a, { stance: "stand", eyes: "idle", mouth: smile, arms: hip + arm(138, 112, 158, 148, 148, 178, s, a.top, 22, 1) + plan(150, 152, 152, 214) + aHand(150, 180, s) });
  return adultSvg("mestre-obras-b", a, { stance: "stand", eyes: "idle", mouth: openMouth, brows: browsFocus, arms: hip + arm(140, 112, 172, 106, 196, 96, s, a.top, 22, 1) + plan(192, 100, 238, 82) + aHand(196, 96, s) });
}

const bandana = (c: string) => `<path d="M50 40 Q50 6 85 6 Q120 6 120 40 Q85 28 50 40 Z" fill="${c}" ${ink(4.5)}/><circle cx="70" cy="22" r="3" fill="${P.white}"/><circle cx="96" cy="16" r="3" fill="${P.white}"/><circle cx="108" cy="30" r="3" fill="${P.white}"/><path d="M118 36 L134 30 L130 46 Z" fill="${c}" ${ink(3.5)}/>`;

function sack(x: number, y: number, rot: number) {
  return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - 44} ${y - 16} Q${x - 50} ${y - 26} ${x - 38} ${y - 26} Q${x} ${y - 32} ${x + 38} ${y - 26} Q${x + 50} ${y - 26} ${x + 44} ${y - 16} L${x + 46} ${y + 18} Q${x + 50} ${y + 28} ${x + 38} ${y + 28} Q${x} ${y + 34} ${x - 38} ${y + 28} Q${x - 50} ${y + 28} ${x - 46} ${y + 18} Z" fill="#d8d0e0" ${ink(4)}/><rect x="${x - 20}" y="${y - 12}" width="40" height="26" rx="3" fill="${P.white}" ${ink(2.5)}/><path d="M${x - 14} ${y - 4} L${x + 14} ${y - 4} M${x - 14} ${y + 4} L${x + 8} ${y + 4}" stroke="${P.tomato}" stroke-width="3.5"/><path d="M${x - 34} ${y - 20} L${x - 34} ${y + 22} M${x + 34} ${y - 20} L${x + 34} ${y + 22}" stroke="${P.ink}" stroke-width="2" opacity="0.25"/></g>`;
}

function servente(pose: Pose) {
  const a: AdultLook = { skin: [P.skinDeep, P.skinDeepShade], hair: "buzz", hairColor: BLACK, face: "none", hat: bandana(P.tomato), top: P.white, pattern: "plain", line: P.white, skirt: false, bottom: P.steelDeep, shoes: "#55301e" };
  const sk = P.skinDeep;
  const dust = `<path d="M94 140 Q98 136 102 142 M120 164 Q126 160 128 168" stroke="${P.steel}" stroke-width="4" fill="none" opacity="0.6"/>`;
  if (pose === "idle") return adultSvg("servente-a", a, { stance: "stand", eyes: "idle", mouth: smile, over: dust, behind: sack(66, 88, -8), arms: arm(82, 112, 50, 112, 40, 96, sk, null, 22) + aHand(40, 94, sk) + arm(138, 112, 156, 148, 146, 178, sk, null, 22) + aHand(144, 181, sk) });
  return adultSvg("servente-b", a, { stance: "a", eyes: "idle", mouth: oMouth, brows: browsUp, over: dust, behind: sack(60, 80, 22), arms: arm(82, 112, 50, 104, 42, 84, sk, null, 22) + aHand(42, 82, sk) + arm(140, 112, 170, 110, 186, 94, sk, null, 22) + aHand(188, 90, sk), front: shake("M10 50 L0 40 M6 82 L-8 82 M28 30 L22 18") });
}

const headphones = (c: string) => `<path d="M46 52 Q44 0 85 -2 Q126 0 124 52" fill="none" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M46 52 Q44 0 85 -2 Q126 0 124 52" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><rect x="38" y="40" width="18" height="30" rx="7" fill="${c}" ${ink(4)}/><rect x="114" y="40" width="18" height="30" rx="7" fill="${c}" ${ink(4)}/>`;

const quiffTips = `<path d="M70 4 Q74 -4 82 0 M96 2 Q102 -6 108 2" stroke="${P.sky}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

function fone(pose: Pose) {
  const s = SKINS.light[0];
  const a: AdultLook = { skin: SKINS.light, hair: "quiff", hairColor: INK2, face: "none", hat: quiffTips + headphones(P.tomato), top: P.plum300, pattern: "plain", line: P.white, skirt: false, bottom: P.plum900, shoes: P.white };
  const strings = `<path d="M102 108 L100 136 M118 108 L120 136" stroke="${P.white}" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="138" r="3" fill="${P.white}" ${ink(1.5)}/><circle cx="120" cy="138" r="3" fill="${P.white}" ${ink(1.5)}/>`;
  const pocket = `<path d="M86 152 L134 152 L140 178 L80 178 Z" fill="${P.plum300}" ${ink(4)}/><path d="M88 156 L94 176 M132 156 L126 176" stroke="${P.ink}" stroke-width="2.5" opacity="0.35"/>`;
  if (pose === "idle") return adultSvg("jovem-fone-a", a, { stance: "stand", eyes: "cheer", mouth: smile, over: strings, arms: arm(82, 112, 66, 148, 96, 162, s, a.top, 22, 1) + arm(138, 112, 154, 148, 124, 162, s, a.top, 22, 1) + pocket, front: note(30, 30) + note(186, 14) });
  return adultSvg("jovem-fone-b", a, { stance: "a", eyes: "cheer", mouth: grinMouth, over: strings + pocket, arms: arm(80, 112, 58, 80, 50, 40, s, a.top, 22, 1) + aHand(48, 36, s) + arm(140, 112, 162, 80, 170, 40, s, a.top, 22, 1) + aHand(172, 36, s), front: note(10, 70) + note(206, 70) });
}

function bustSvg(id: string, line: number, body: string) {
  const b = MORADORES_BOX.bust;
  return thin(box(b, body), line).replace(/(<svg[^>]*>)/, `$1<defs><clipPath id="sill-${id}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.sill - b.y}"/></clipPath></defs>`);
}

function dishTowel(x: number, y: number) {
  return `<path d="M${x} ${y} Q${x + 20} ${y - 16} ${x + 42} ${y - 6} L${x + 46} ${y + 22} Q${x + 24} ${y + 10} ${x + 4} ${y + 26} Z" fill="${P.white}" ${ink(3.5)}/><path d="M${x + 2} ${y + 8} Q${x + 22} ${y - 6} ${x + 43} ${y + 4} M${x + 3} ${y + 17} Q${x + 23} ${y + 3} ${x + 45} ${y + 13}" fill="none" stroke="${P.skyDeep}" stroke-width="3"/>`;
}

function voJanela(pose: Pose) {
  const s = SKINS.brown[0];
  const hair = hairOf("curly", GREY);
  const look = kidFace({ skin: SKINS.brown[0], skinShade: SKINS.brown[1], hairFront: () => hair.front, mouth: () => faceExtra("glasses") + (pose === "cheer" ? openMouth : smile) });
  const t = "translate(85 70) scale(1.06) translate(-85 -52)";
  const blouse = "M54 112 Q85 100 116 112 L122 140 L48 140 Z";
  const flowers = [[66, 120], [92, 114], [106, 126], [80, 132]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${P.white}"/><circle cx="${x}" cy="${y}" r="2" fill="${P.tomato}"/>`).join("");
  const torso = `<g clip-path="url(#sill-vo-janela)"><path d="${blouse}" fill="${P.bubblegum}" ${ink(5)}/>${flowers}<path d="${blouse}" fill="none" ${ink(5)}/></g>`;
  const restL = arm(58, 116, 44, 126, 82, 120, s, P.bubblegum, 16, 0.25);
  const restR = arm(112, 116, 126, 126, 90, 120, s, P.bubblegum, 16, 0.25);
  const body = `<g transform="${t}">${hair.back}</g>` + torso;
  if (pose === "idle") return bustSvg("vo-janela", ADULT_LINE, body + restL + restR + kHand(84, 119, s) + kHand(92, 119, s) + `<g transform="${t}">${head(look, "idle")}</g>`);
  return bustSvg("vo-janela", ADULT_LINE, body + restL + kHand(84, 119, s) + `<g transform="${t}">${head(look, "cheer")}</g>` + arm(112, 114, 140, 90, 134, 52, s, P.bubblegum, 16, 0.25) + dishTowel(130, 26) + kHand(134, 50, s) + motion("M166 4 L174 -4 M150 -2 L152 -12"));
}

function meninoJanela(pose: Pose) {
  const s = SKINS.tan[0];
  const hair = hairOf("buzz", "#55301e");
  const look: Kid = { skin: SKINS.tan[0], skinShade: SKINS.tan[1], shirt: P.sky, shirtShade: P.sky, shorts: P.sky, socks: s, shoes: P.ink, number: "", cleats: false, legs: "relaxed", arms: () => "", brows: () => browsSoft, mouth: () => (pose === "cheer" ? grinMouth : smile), hairFront: () => hair.front };
  const t = "translate(0 12)";
  const shirt = "M60 108 Q85 98 110 108 L116 140 L54 140 Z";
  const torso = `<g clip-path="url(#sill-menino-janela)"><defs><clipPath id="mj-shirt"><path d="${shirt}"/></clipPath></defs><g clip-path="url(#mj-shirt)"><g transform="translate(0 14)">${patternOf("stripes", P.sky, P.white)}</g></g><path d="${shirt}" fill="none" ${ink(5)}/></g>`;
  if (pose === "idle") {
    const arms = arm(62, 112, 46, 126, 76, 102, s, P.sky, 16, 0.25) + arm(108, 112, 124, 126, 94, 102, s, P.sky, 16, 0.25);
    return bustSvg("menino-janela", KID_LINE, torso + arms + `<g transform="${t}">${head(look, "idle")}</g>` + kHand(77, 101, s) + kHand(93, 101, s));
  }
  const arms = arm(62, 112, 40, 86, 40, 54, s, P.sky, 16, 0.25) + arm(108, 112, 130, 86, 130, 54, s, P.sky, 16, 0.25) + kHand(40, 50, s) + kHand(130, 50, s);
  return bustSvg("menino-janela", KID_LINE, torso + `<g transform="${t}">${head(look, "cheer")}</g>` + arms + motion("M20 30 L12 22 M150 30 L158 22"));
}

function chairBack(color: string, shade: string) {
  return (
    limb("M82 196 L78 244", shade, 13) +
    limb("M138 196 L142 244", shade, 13) +
    `<path d="M60 124 Q60 104 78 104 L142 104 Q160 104 160 124 L156 194 L64 194 Z" fill="${color}" ${ink(4.5)}/>` +
    `<path d="M70 118 L150 118 M70 132 L150 132 M72 146 L148 146" stroke="${shade}" stroke-width="5" stroke-linecap="round"/>`
  );
}

const SEAT_TORSO = "M78 130 Q110 122 142 130 Q152 160 148 194 Q110 202 72 194 Q68 160 78 130 Z";

function tile(x: number, y: number, rot: number) {
  return `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - 7}" y="${y - 12}" width="14" height="24" rx="3" fill="${P.white}" ${ink(2.5)}/><path d="M${x - 6} ${y} L${x + 6} ${y}" stroke="${P.ink}" stroke-width="1.5"/><circle cx="${x - 3}" cy="${y - 6}" r="1.6" fill="${P.ink}"/><circle cx="${x + 3}" cy="${y - 6}" r="1.6" fill="${P.ink}"/><circle cx="${x}" cy="${y + 6}" r="1.6" fill="${P.ink}"/></g>`;
}

type Player = { look: AdultLook; shirt: string; seat: [string, string] };

function seatedMan(p: Player, mouth: string, eyes: Pose, brows?: string) {
  const { hair, look } = adultHeadOf(p.look, { mouth, brows });
  const skin = p.look.skin[0];
  const shins = limb("M90 204 L88 238", p.look.bottom, 21) + limb("M130 204 L132 238", p.look.bottom, 21) + `<ellipse cx="86" cy="243" rx="17" ry="6" fill="${p.look.shoes}" ${ink(3.5)}/><ellipse cx="134" cy="243" rx="17" ry="6" fill="${p.look.shoes}" ${ink(3.5)}/>`;
  const torso = `<path d="${SEAT_TORSO}" fill="${p.shirt}" ${ink(5)}/><path d="M96 128 L110 142 L124 128" fill="${P.white}" ${ink(4)}/>` + limb("M110 118 L110 130", skin, 23);
  return `<g transform="${SEATED_ADULT_HEAD}">${hair.back}</g>` + chairBack(p.seat[0], p.seat[1]) + shins + torso + `<g transform="${SEATED_ADULT_HEAD}">${head(look, eyes)}</g>`;
}

function table() {
  return (
    limb("M70 214 L64 250", P.cream2, 14) +
    limb("M330 214 L336 250", P.cream2, 14) +
    `<path d="M58 190 L342 190 L354 208 L46 208 Z" fill="${P.white}" ${ink(4.5)}/>` +
    `<rect x="46" y="206" width="308" height="12" rx="3" fill="${P.cream2}" ${ink(4)}/>` +
    tile(176, 198, 90) +
    tile(202, 198, 90) +
    tile(228, 198, 90) +
    tile(250, 196, 0)
  );
}

function domino(pose: Pose) {
  const left: Player = { look: { skin: SKINS.deep, hair: "buzz", hairColor: GREY, face: "none", top: P.sun, pattern: "plain", line: P.white, skirt: false, bottom: "#4b5a78", shoes: "#55301e", mustache: GREY, hat: `<path d="M50 36 Q52 8 85 8 Q118 8 120 36 Z" fill="${P.woodDeep}" ${ink(4)}/><path d="M48 36 Q85 26 132 34 L126 42 Q85 34 50 42 Z" fill="${P.woodDeep}" ${ink(3.5)}/>` }, shirt: P.sun, seat: [P.white, P.cream3] };
  const right: Player = { look: { skin: SKINS.fair, hair: "bald", hairColor: "#b9b4c9", face: "glasses", top: P.white, pattern: "plain", line: P.white, skirt: false, bottom: P.steelDeep, shoes: P.ink, mustache: "#8a8598" }, shirt: "#a9dcf7", seat: [P.tomato, P.tomatoDeep] };
  const ls = left.look.skin[0];
  const rs = right.look.skin[0];
  if (pose === "idle") {
    const lArms = arm(80, 140, 74, 176, 104, 192, ls, left.shirt, 22, 0.35) + arm(140, 140, 156, 172, 146, 190, ls, left.shirt, 22, 0.35) + tile(150, 178, -12) + tile(160, 178, 4) + tile(140, 180, -28) + aHand(148, 190, ls) + aHand(104, 192, ls);
    const rArms = arm(80, 140, 64, 170, 90, 186, rs, right.shirt, 22, 0.35) + aHand(92, 186, rs) + arm(140, 140, 176, 210, 122, 132, rs, right.shirt, 22, 0.35) + aHand(120, 130, rs);
    const body = seatedMan(left, smile, "idle", browsFocus) + `<g transform="translate(180 0)">${seatedMan(right, `<path d="M78 70 L92 70" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`, "idle", browsFocus)}</g>`;
    return thin(box(MORADORES_BOX.group, body + table() + lArms + `<g transform="translate(180 0)">${rArms}</g>`), ADULT_LINE);
  }
  const lArms = arm(80, 140, 74, 176, 104, 192, ls, left.shirt, 22, 0.35) + aHand(104, 192, ls) + arm(140, 140, 176, 100, 164, 44, ls, left.shirt, 22, 0.35) + tile(166, 28, 20) + aHand(164, 42, ls) + motion("M186 20 L198 12 M190 44 L204 44");
  const rArms = arm(80, 140, 58, 104, 50, 66, rs, right.shirt, 22, 0.35) + aHand(48, 62, rs) + arm(140, 140, 162, 104, 170, 66, rs, right.shirt, 22, 0.35) + aHand(172, 62, rs) + shake("M30 50 L20 42 M192 50 L202 42");
  const body = seatedMan(left, openMouth, "cheer") + `<g transform="translate(180 0)">${seatedMan(right, oMouth, "idle", browsUp)}</g>`;
  return thin(box(MORADORES_BOX.group, body + table() + lArms + `<g transform="translate(180 0)">${rArms}</g>`), ADULT_LINE);
}

const DOG = "#d98a3a";
const DOG_LIGHT = "#f4c98e";
const DOG_DEEP = "#b06a26";

function caramelo(pose: Pose) {
  const o: string[] = [];
  if (pose === "idle") {
    o.push(`<path d="M168 104 Q196 100 192 82 Q188 70 178 76" fill="none" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M168 104 Q196 100 192 82 Q188 70 178 76" fill="none" stroke="${DOG}" stroke-width="6" stroke-linecap="round"/>`);
    o.push(`<path d="M64 86 Q66 66 96 66 L150 68 Q178 70 178 96 Q178 120 150 122 L80 122 Q60 120 64 86 Z" fill="${DOG}" ${ink(4.5)}/>`);
    o.push(`<path d="M140 120 Q130 96 156 92 Q176 96 172 118 Z" fill="${DOG_DEEP}" ${ink(3.5)}/>`);
    o.push(`<path d="M82 120 L82 108 Q96 100 110 108 L110 120 Z" fill="${DOG_LIGHT}" opacity="0.8"/>`);
    o.push(`<path d="M26 120 Q22 110 36 108 L72 108 Q80 112 76 122 Z" fill="${DOG}" ${ink(4)}/><path d="M34 112 L34 120 M42 112 L42 120" stroke="${P.ink}" stroke-width="2" opacity="0.5"/>`);
    o.push(`<path d="M30 124 Q24 114 38 112 L80 112 Q88 116 84 126 Z" fill="${DOG}" ${ink(4)}/>`);
    o.push(`<path d="M86 74 Q80 50 70 44 L58 76 Z" fill="${DOG_LIGHT}" ${ink(4)}/>`);
    o.push(`<path d="M44 40 Q46 18 70 18 Q92 20 92 44 Q92 66 70 70 L40 70 Q18 70 14 58 Q12 48 26 46 Z" fill="${DOG}" ${ink(4.5)}/>`);
    o.push(`<path d="M14 58 Q12 48 26 46 L40 48 Q44 64 36 70 Q18 70 14 58 Z" fill="${DOG_LIGHT}" ${ink(3.5)}/>`);
    o.push(`<ellipse cx="15" cy="52" rx="6" ry="5" fill="${P.ink}"/><path d="M18 64 Q26 68 34 64" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round"/>`);
    o.push(`<ellipse cx="46" cy="38" rx="4.5" ry="6" fill="${P.white}" ${ink(3)}/><circle cx="44.5" cy="39" r="3" fill="${P.ink}"/>`);
    o.push(`<path d="M66 22 Q76 2 88 10 Q86 26 80 34 Z" fill="${DOG_DEEP}" ${ink(4)}/>`);
  } else {
    o.push(`<path d="M150 100 Q180 90 186 64 Q190 46 178 40" fill="none" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="M150 100 Q180 90 186 64 Q190 46 178 40" fill="none" stroke="${DOG}" stroke-width="6" stroke-linecap="round"/>`);
    o.push(shake("M196 34 Q206 44 200 56 M168 22 Q176 14 186 18"));
    o.push(`<path d="M104 124 Q92 92 120 78 Q154 70 160 100 Q164 124 140 124 Z" fill="${DOG}" ${ink(4.5)}/>`);
    o.push(`<path d="M118 124 Q110 106 128 100 Q146 102 146 124 Z" fill="${DOG_DEEP}" ${ink(3.5)}/>`);
    o.push(`<path d="M62 96 Q60 62 84 54 Q112 50 124 78 Q128 100 112 112 L78 112 Q62 110 62 96 Z" fill="${DOG}" ${ink(4.5)}/>`);
    o.push(`<path d="M66 96 Q66 70 84 64 Q92 80 88 110 L76 110 Q66 108 66 96 Z" fill="${DOG_LIGHT}" ${ink(3)}/>`);
    o.push(limb("M76 104 L74 122", DOG, 15) + limb("M96 106 L96 122", DOG, 15));
    o.push(`<ellipse cx="71" cy="124" rx="10" ry="5" fill="${DOG_LIGHT}" ${ink(3)}/><ellipse cx="95" cy="124" rx="10" ry="5" fill="${DOG_LIGHT}" ${ink(3)}/>`);
    o.push(`<path d="M56 24 Q58 2 82 2 Q104 4 104 28 Q104 50 82 54 L52 54 Q30 54 26 42 Q24 32 38 30 Z" fill="${DOG}" ${ink(4.5)}/>`);
    o.push(`<path d="M26 42 Q24 32 38 30 L52 32 Q56 48 48 54 Q30 54 26 42 Z" fill="${DOG_LIGHT}" ${ink(3.5)}/>`);
    o.push(`<ellipse cx="27" cy="36" rx="6" ry="5" fill="${P.ink}"/>`);
    o.push(`<path d="M32 46 Q40 58 50 48 Z" fill="#7a2a33" ${ink(2.5)}/><path d="M38 52 Q40 64 46 60 Q48 54 44 51 Z" fill="${P.bubblegum}" ${ink(2.5)}/>`);
    o.push(`<path d="M52 22 Q56 16 62 22" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>`);
    o.push(`<path d="M76 8 Q84 -14 98 -4 Q96 12 90 18 Z" fill="${DOG_DEEP}" ${ink(4)}/>`);
  }
  return thin(box(MORADORES_BOX.dog, o.join("")), KID_LINE);
}

const CAST: Record<string, (pose: Pose) => string> = {
  "menina-corda": corda,
  "menino-bola": bola,
  "menina-sacole": sacole,
  "menino-carrinho": carrinho,
  "menino-pipa-laje": pipaLaje,
  "menina-bolhas": bolhas,
  "dono-mercearia": mercearia,
  borracheiro,
  "moca-celular": celular,
  "senhor-radio": radio,
  "mae-bebe": maeBebe,
  churrasqueiro,
  dancarina,
  "mestre-obras": mestre,
  servente,
  "jovem-fone": fone,
  "vo-janela": voJanela,
  "menino-janela": meninoJanela,
  "mesa-domino": domino,
  caramelo,
};

export const MORADORES = Object.keys(CAST);

export function moradoresSheet(): Sheet {
  const out: Sheet = {};
  for (const [id, draw] of Object.entries(CAST)) {
    out[`${id}-a`] = draw("idle");
    out[`${id}-b`] = draw("cheer");
  }
  return out;
}
