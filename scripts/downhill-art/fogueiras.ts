import { BALE, baleBody, BULB, CHITAS, flower, GLOW } from "./arraia";
import { ADULT_LINE, framed, ink, KID_LINE, limb, P, r1, seeded, thin, type Sheet } from "./kit";
import { head, legs, openMouth, type Pose } from "./kids";
import { ADULT_BOX, adultHead, adultLegs, adultTorso, aHand, base, chita, freckles, glasses, hand, kidFace, lower, motion, seatedTorso, smile, standIn, standing, type Adult, type Festa } from "./junina";
import { stretchAdult } from "./stretch";

type Frame = "a" | "b";

const BRICK = "#b0523f";
const BRICK_DEEP = "#8a3c2e";
const SOIL = "#8a5a3a";
const POLE = "#7a4f30";
const GREASE = "#4a2f1e";

const SEBO = { w: 150, h: 360, pole: 26 } as const;

const pose = (f: Frame): Pose => (f === "a" ? "idle" : "cheer");

function svgBox(x: number, y: number, w: number, h: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
}

function tallAdult(top: number, body: string) {
  return stretchAdult(svgBox(ADULT_BOX.x, top, ADULT_BOX.w, ADULT_BOX.h + ADULT_BOX.y - top, body));
}

function bow(x: number, y: number, c: string, s = 1) {
  return `<path d="M${x} ${y} L${r1(x - 20 * s)} ${r1(y - 12 * s)} L${r1(x - 20 * s)} ${r1(y + 12 * s)} Z M${x} ${y} L${r1(x + 20 * s)} ${r1(y - 12 * s)} L${r1(x + 20 * s)} ${r1(y + 12 * s)} Z" fill="${c}" ${ink(3)}/><circle cx="${x}" cy="${y}" r="${r1(6 * s)}" fill="${c}" ${ink(3)}/>`;
}

function dress(id: string, color: string, art: string) {
  const shape = "M62 94 Q85 86 108 94 L114 148 L56 148 Z";
  return `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="${color}"/><g clip-path="url(#${id})">${art}</g>`;
}

function dots(color: string) {
  let o = "";
  for (let y = 98; y < 150; y += 12) for (let x = 60 + ((y / 12) % 2) * 6; x < 114; x += 12) o += `<circle cx="${x}" cy="${y}" r="2.8" fill="${color}"/>`;
  return o;
}

function checks(color: string, w = 10) {
  let o = "";
  for (let x = 54; x < 118; x += w * 2) o += `<rect x="${x}" y="86" width="${w}" height="64" fill="${color}" opacity="0.5"/>`;
  for (let y = 90; y < 150; y += w * 2) o += `<rect x="54" y="${y}" width="64" height="${w}" fill="${color}" opacity="0.5"/>`;
  return o;
}

function bouquet(x: number, y: number) {
  const petals: [number, number, string][] = [[-9, 0, P.bubblegum], [8, -2, P.sun], [0, -11, P.white], [-1, 5, P.tangerine]];
  let o = `<path d="M${x - 5} ${y + 2} L${x - 14} ${y - 10} M${x + 6} ${y + 2} L${x + 15} ${y - 8}" stroke="${P.leafDeep}" stroke-width="4" stroke-linecap="round"/>`;
  o += `<path d="M${x - 9} ${y + 6} L${x + 9} ${y + 6} L${x + 3} ${y + 26} L${x - 3} ${y + 26} Z" fill="${P.paper}" ${ink(3)}/>`;
  for (const [dx, dy, c] of petals) o += `<circle cx="${x + dx}" cy="${y + dy}" r="7" fill="${c}" ${ink(2.5)}/><circle cx="${x + dx}" cy="${y + dy}" r="2.4" fill="${P.sunDeep}"/>`;
  return o;
}

function sparkler(x: number, y: number, angle: number, seed: number) {
  const a = (angle * Math.PI) / 180;
  const tx = r1(x + Math.cos(a) * 34);
  const ty = r1(y + Math.sin(a) * 34);
  const rnd = seeded(seed);
  let sparks = "";
  for (let k = 0; k < 9; k += 1) {
    const t = (k / 9) * Math.PI * 2 + rnd() * 0.5;
    const r0 = 8 + rnd() * 4;
    const r = 18 + rnd() * 14;
    sparks += `M${r1(tx + Math.cos(t) * r0)} ${r1(ty + Math.sin(t) * r0)} L${r1(tx + Math.cos(t) * r)} ${r1(ty + Math.sin(t) * r)} `;
  }
  let dots2 = "";
  for (let k = 0; k < 7; k += 1) {
    const t = rnd() * Math.PI * 2;
    const r = 20 + rnd() * 16;
    dots2 += `<circle cx="${r1(tx + Math.cos(t) * r)}" cy="${r1(ty + Math.sin(t) * r)}" r="${r1(1.6 + rnd() * 1.6)}" fill="${k % 2 ? P.sun : P.white}"/>`;
  }
  const star = (sx: number, sy: number, s: number) => `<path d="M${r1(sx)} ${r1(sy - s)} L${r1(sx + s * 0.28)} ${r1(sy - s * 0.28)} L${r1(sx + s)} ${r1(sy)} L${r1(sx + s * 0.28)} ${r1(sy + s * 0.28)} L${r1(sx)} ${r1(sy + s)} L${r1(sx - s * 0.28)} ${r1(sy + s * 0.28)} L${r1(sx - s)} ${r1(sy)} L${r1(sx - s * 0.28)} ${r1(sy - s * 0.28)} Z" fill="${P.white}"/>`;
  return (
    `<circle cx="${tx}" cy="${ty}" r="30" fill="${GLOW}" opacity="0.28"/><circle cx="${tx}" cy="${ty}" r="15" fill="${P.sun}" opacity="0.5"/>` +
    `<path d="M${x} ${y} L${tx} ${ty}" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y} L${tx} ${ty}" stroke="${P.steel}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="${sparks}" stroke="${P.sun}" stroke-width="2.6" stroke-linecap="round"/>` +
    dots2 +
    star(tx + (rnd() - 0.5) * 30, ty + (rnd() - 0.5) * 30, 6) +
    star(tx + (rnd() - 0.5) * 34, ty + (rnd() - 0.5) * 34, 4.5) +
    `<circle cx="${tx}" cy="${ty}" r="5" fill="${P.white}"/>`
  );
}

function sino(x: number, y: number, a: number) {
  return `<g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y - 26} L${x} ${y}" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M${x} ${y - 26} L${x} ${y}" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 12} ${y} Q${x - 13} ${y + 20} ${x - 22} ${y + 30} L${x + 22} ${y + 30} Q${x + 13} ${y + 20} ${x + 12} ${y} Z" fill="${P.sun}" ${ink(3.5)}/><path d="M${x - 6} ${y + 4} Q${x - 8} ${y + 18} ${x - 14} ${y + 26}" stroke="${P.white}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/><circle cx="${x}" cy="${y + 34}" r="5.5" fill="${P.sunDeep}" ${ink(2.5)}/></g>`;
}

function mug(x: number, y: number, steam: boolean) {
  return (
    (steam ? `<path d="M${x - 6} ${y - 20} Q${x - 12} ${y - 30} ${x - 6} ${y - 40} M${x + 5} ${y - 20} Q${x + 11} ${y - 32} ${x + 5} ${y - 44}" stroke="${P.white}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.75"/>` : "") +
    `<path d="M${x + 12} ${y - 7} Q${x + 25} ${y - 5} ${x + 12} ${y + 6}" fill="none" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${x + 12} ${y - 7} Q${x + 25} ${y - 5} ${x + 12} ${y + 6}" fill="none" stroke="${P.white}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${x - 14} ${y - 14} L${x + 14} ${y - 14} L${x + 12} ${y + 12} L${x - 12} ${y + 12} Z" fill="${P.white}" ${ink(3.5)}/><path d="M${x - 13} ${y - 10} L${x + 13} ${y - 10}" stroke="${P.sky}" stroke-width="4"/><circle cx="${x - 3}" cy="${y + 2}" r="3.5" fill="${P.sky}"/>`
  );
}

function note(x: number, y: number) {
  return `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="${P.sunPale}" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 6} ${y - 1} L${x + 6} ${y - 26} Q${x + 16} ${y - 22} ${x + 18} ${y - 12}" stroke="${P.sunPale}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}

const capHair = `<path d="M51 44 Q49 54 55 62 L57 46 Z M119 44 Q121 54 115 62 L113 46 Z" fill="${P.ink}"/>`;

function boneCap(c: string, deep: string) {
  return `<path d="M52 44 Q51 12 85 10 Q119 12 118 44 Q101 34 85 34 Q69 34 52 44 Z" fill="${c}" ${ink(4.5)}/><path d="M70 14 Q73 26 71 37 M100 14 Q97 26 99 37" stroke="${deep}" stroke-width="2.5" fill="none"/><path d="M110 37 Q138 31 152 41 Q132 48 112 44 Z" fill="${deep}" ${ink(4)}/><circle cx="85" cy="11" r="4.5" fill="${deep}" ${ink(2.5)}/>`;
}

const pamonheiro: Adult = {
  head: kidFace({
    skin: P.skinBrown,
    skinShade: P.skinBrownShade,
    hairFront: () => capHair + boneCap(P.leaf, P.leafDeep),
    mouth: (p) => `<path d="M69 63 Q77 55 85 60 Q93 55 101 63 Q93 70 85 65.5 Q77 70 69 63 Z" fill="${P.plum900}" ${ink(2)}/>` + (p === "cheer" ? openMouth : `<path d="M78 71 Q85 75 92 71" fill="none" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
  }),
  skin: P.skinBrown,
  top: P.paper,
  topArt: () => `<path d="M88 94 L88 190 M102 94 L102 190 M116 94 L116 190 M130 94 L130 190" stroke="${P.leaf}" stroke-width="5"/>`,
  bottom: P.woodDeep,
  skirt: false,
  shoes: P.woodDark,
};

function pamonheiroArt(f: Frame) {
  const s = pamonheiro.skin;
  const pouch = `<path d="M86 168 Q110 176 134 168" stroke="${P.ink}" stroke-width="5" fill="none"/><rect x="96" y="164" width="30" height="20" rx="6" fill="${P.tomato}" ${ink(3.5)}/><path d="M100 172 L122 172" stroke="${P.tomatoDeep}" stroke-width="2.5"/>`;
  const left = limb("M80 112 Q58 142 86 160", pamonheiro.top, 22) + aHand(88, 160, s);
  const right =
    f === "a"
      ? limb("M140 112 Q160 140 156 156", pamonheiro.top, 22) + sino(156, 170, -6) + aHand(156, 158, s)
      : limb("M140 112 Q168 94 172 64", pamonheiro.top, 22) + sino(172, 76, 22) + aHand(172, 64, s) + motion("M196 44 Q208 56 198 70 M204 28 Q222 46 208 66");
  return adultBody(pamonheiro, `pmh-${f}`, pose(f), "stand", "", pouch + left + right);
}

function adultBody(a: Adult, id: string, p: Pose, stance: "stand" | "a" | "b", behind: string, front: string, extra = "") {
  return stretchAdult(svgBox(ADULT_BOX.x, ADULT_BOX.y, ADULT_BOX.w, ADULT_BOX.h, behind + adultLegs(a, stance) + adultTorso(a, id) + front + adultHead(a.head, p) + extra));
}

const fitas: Festa = {
  ...base(P.skinBrown, P.skinBrownShade),
  shirt: "#7b52c9",
  shirtShade: "#6340a8",
  shorts: "#7b52c9",
  shoes: P.tomato,
  skirt: true,
  shirtArt: (id) => dress(id, "#7b52c9", dots(P.white)) + `<path d="M70 96 Q85 104 100 96" stroke="${P.white}" stroke-width="4" fill="none"/>`,
  hairBack: `<circle cx="85" cy="-2" r="25" fill="${P.plum900}" ${ink(4)}/><path d="M70 -16 Q76 -22 84 -22" stroke="${P.plum600}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  hairFront: () => `<path d="M52 46 Q50 20 85 19 Q120 20 118 46 Q104 31 85 31 Q66 31 52 46 Z" fill="${P.plum900}" ${ink(4.5)}/>` + bow(85, 18, P.sun),
  mouth: (p) => (p === "cheer" ? openMouth : smile) + `<circle cx="104" cy="66" r="2" fill="${P.ink}"/>`,
};

function fitasArt(f: Frame) {
  const k = fitas;
  const arms =
    f === "a"
      ? limb("M64 98 Q44 124 44 152", k.shirt, 18) + hand(44, 154, k.skin) + limb("M106 98 Q126 78 128 54", k.shirt, 18) + bouquet(130, 40) + hand(128, 54, k.skin)
      : limb("M106 98 Q126 124 126 152", k.shirt, 18) + hand(126, 154, k.skin) + limb("M64 98 Q58 126 82 122", k.shirt, 18) + bouquet(86, 108) + hand(82, 122, k.skin);
  return standing(k, `fts-${f}`, f === "a" ? "relaxed" : "ready", arms, f === "a" ? -8 : 8);
}

const xale: Adult = {
  head: kidFace({
    skin: P.skinTan,
    skinShade: P.skinTanShade,
    hairBack: `<path d="M50 38 Q38 74 54 88 L68 64 Z M120 38 Q132 74 116 88 L102 64 Z" fill="${P.woodDark}" ${ink(4)}/>`,
    hairFront: () => `<path d="M50 52 Q44 14 88 14 Q126 16 120 50 Q112 32 96 30 Q76 40 58 36 Q52 42 50 52 Z" fill="${P.woodDark}" ${ink(4.5)}/>` + flower(112, 24, 8, CHITAS.red) + `<circle cx="52" cy="70" r="6.5" fill="none" stroke="${P.ink}" stroke-width="5"/><circle cx="52" cy="70" r="6.5" fill="none" stroke="${P.sun}" stroke-width="2.5"/><circle cx="118" cy="70" r="6.5" fill="none" stroke="${P.ink}" stroke-width="5"/><circle cx="118" cy="70" r="6.5" fill="none" stroke="${P.sun}" stroke-width="2.5"/>`,
    mouth: (p) => (p === "cheer" ? openMouth : `<path d="M77 67 Q85 75 93 67 Q85 71 77 67 Z" fill="${P.tomato}" ${ink(2.5)}/>`),
  }),
  skin: P.skinTan,
  top: P.sunPale,
  bottom: "#3f5fa8",
  skirt: true,
  shoes: P.tomato,
};

function shawl() {
  let fringe = "";
  for (let t = 0.06; t < 1; t += 0.1) {
    const x = 64 + 46 * t;
    const y = 122 + 46 * t;
    fringe += `M${r1(x)} ${r1(y)} L${r1(x - 4)} ${r1(y + 9)} M${r1(156 - 46 * t)} ${r1(y)} L${r1(160 - 46 * t)} ${r1(y + 9)} `;
  }
  let knit = "";
  for (let y = 112; y < 150; y += 12) knit += `M${74 + (y - 112) * 0.9} ${y} l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 `;
  return (
    `<path d="${fringe}" stroke="${P.mintDeep}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M72 100 Q110 88 148 100 L158 122 Q134 148 110 168 Q86 148 62 122 Z" fill="${P.mint}" ${ink(4)}/>` +
    `<path d="${knit}" stroke="${P.mintDeep}" stroke-width="2.5" fill="none" opacity="0.8"/>`
  );
}

function xaleArt(f: Frame) {
  const s = xale.skin;
  const t = xale.top;
  if (f === "a") {
    const arms = limb("M80 112 Q62 146 98 150", t, 22) + limb("M140 112 Q158 146 124 150", t, 22);
    return adultBody(xale, `xl-${f}`, "idle", "stand", "", arms + shawl() + mug(111, 142, true) + aHand(98, 150, s) + aHand(124, 150, s));
  }
  const arms = limb("M80 112 Q62 152 100 142", t, 22) + limb("M140 112 Q168 112 170 88", t, 22);
  return adultBody(xale, `xl-${f}`, "cheer", "stand", "", arms + shawl() + aHand(100, 142, s) + mug(172, 76, false) + aHand(170, 88, s) + motion("M186 60 L196 52 M190 74 L202 72"));
}

const violeiroHead = kidFace({
  skin: P.skinFair,
  skinShade: P.skinFairShade,
  hairFront: () =>
    `<path d="M50 50 Q47 38 56 33 Q59 44 56 54 Z M120 50 Q123 38 114 33 Q111 44 114 54 Z" fill="${P.white}" ${ink(3)}/>` +
    `<path d="M49 40 Q50 12 85 10 Q122 10 126 32 Q131 40 121 43 Q101 32 85 34 Q66 34 49 40 Z" fill="#7a6a5a" ${ink(4.5)}/><path d="M98 37 Q126 33 133 42 Q115 47 100 43 Z" fill="#5a4c40" ${ink(3.5)}/><path d="M62 26 Q85 18 112 24" stroke="#5a4c40" stroke-width="2.5" fill="none"/>`,
  mouth: (p) => glasses + `<path d="M68 63 Q76 54 85 60 Q94 54 102 63 Q94 71 85 66 Q76 71 68 63 Z" fill="${P.white}" ${ink(2.5)}/>` + (p === "cheer" ? `<ellipse cx="85" cy="74" rx="6" ry="6.5" fill="#7a2a33" ${ink(3)}/>` : `<path d="M79 73 Q85 76 91 73" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>`),
});

const violeiro: Adult = {
  head: violeiroHead,
  skin: P.skinFair,
  top: P.paper,
  topArt: () => `<path d="M74 100 L100 104 L98 190 L68 190 Z M146 100 L120 104 L122 190 L152 190 Z" fill="${P.woodDeep}"/><circle cx="104" cy="132" r="2.5" fill="${P.sun}"/><circle cx="104" cy="152" r="2.5" fill="${P.sun}"/>`,
  bottom: "#3f5fa8",
  skirt: false,
  shoes: P.woodDark,
};

function viola(f: Frame) {
  const body = `M84 165 Q84 146 100 146 Q110 146 112 152 Q116 142 132 142 Q152 142 152 165 Q152 188 132 188 Q116 188 112 178 Q110 184 100 184 Q84 184 84 165 Z`;
  return (
    `<g transform="rotate(28 110 165)">` +
    `<rect x="14" y="159" width="74" height="12" rx="3" fill="${P.woodDeep}" ${ink(3.5)}/>` +
    `<rect x="0" y="156" width="22" height="18" rx="4" fill="${P.woodDark}" ${ink(3.5)}/>` +
    `<circle cx="6" cy="153" r="3" fill="${P.steel}" ${ink(1.5)}/><circle cx="16" cy="153" r="3" fill="${P.steel}" ${ink(1.5)}/><circle cx="6" cy="177" r="3" fill="${P.steel}" ${ink(1.5)}/><circle cx="16" cy="177" r="3" fill="${P.steel}" ${ink(1.5)}/>` +
    `<path d="${body}" fill="#d9a35b" ${ink(4)}/>` +
    `<path d="M90 165 Q92 152 102 151" stroke="#f0c886" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="112" cy="165" r="8" fill="${P.woodDark}" ${ink(2.5)}/>` +
    `<rect x="134" y="158" width="6" height="14" rx="2" fill="${P.woodDark}"/>` +
    `<path d="M137 162 L18 162 M137 168 L18 168" stroke="${P.white}" stroke-width="1.4" opacity="${f === "b" ? 0.6 : 0.9}"/>` +
    `</g>`
  );
}

function violeiroArt(f: Frame) {
  const a = violeiro;
  const s = a.skin;
  const ground = ADULT_BOX.y + ADULT_BOX.h + 26;
  const seat = ground - BALE.h * 0.95;
  const bale = `<g transform="translate(${110 - (BALE.w * 1.02) / 2} ${seat}) scale(1.02 0.95)">${baleBody()}</g>`;
  const shoe = (x: number) => `<path d="M${x - 17} ${ground - 2} L${x - 15} ${ground - 16} L${x + 12} ${ground - 16} Q${x + 21} ${ground - 10} ${x + 19} ${ground - 2} Z" fill="${a.shoes}" ${ink(4)}/>`;
  const legs = limb(`M92 ${seat + 14} L88 ${ground - 16}`, a.bottom, 22) + limb(`M128 ${seat + 14} L132 ${ground - 16}`, a.bottom, 22) + shoe(86) + shoe(134);
  const lap = `<path d="M76 ${seat - 8} L144 ${seat - 8} Q154 ${seat + 6} 146 ${seat + 22} L74 ${seat + 22} Q66 ${seat + 6} 76 ${seat - 8} Z" fill="${a.bottom}" ${ink(4.5)}/><path d="M110 ${seat - 4} L110 ${seat + 20}" stroke="${P.ink}" stroke-width="2.5" opacity="0.5"/>`;
  const strum = f === "a" ? limb("M140 112 Q160 148 126 164", a.top, 22) + aHand(124, 164, s) : limb("M140 112 Q164 152 122 178", a.top, 22) + aHand(120, 178, s) + motion("M146 174 L158 182 M142 188 L152 198");
  const fret = limb("M80 112 Q50 118 48 130", a.top, 22) + aHand(48, 132, s);
  const notes = f === "b" ? note(176, 38) + note(198, 6) : note(184, 24);
  const upper = `<g transform="translate(0 14)">${adultTorso(a, `vl-${f}`)}<path d="M98 100 L110 118 L122 100 Z" fill="${P.tomato}" ${ink(3)}/>${adultHead(a.head, pose(f))}${viola(f)}${fret}${strum}</g>`;
  return svgBox(ADULT_BOX.x, ADULT_BOX.y, ADULT_BOX.w, ADULT_BOX.h + 26, bale + legs + lap + upper + notes);
}

const quentao: Adult = {
  head: kidFace({
    skin: P.skinDeep,
    skinShade: P.skinDeepShade,
    hairFront: () => `<path d="M51 46 Q48 8 85 6 Q122 8 119 46 Q102 38 85 38 Q68 38 51 46 Z" fill="${P.tomato}" ${ink(4.5)}/><path d="M66 14 L66 40 M78 10 L78 37 M92 10 L92 37 M104 14 L104 40" stroke="${P.tomatoDeep}" stroke-width="2.5"/><path d="M49 38 Q85 26 121 38 L121 48 Q85 36 49 48 Z" fill="${P.tomatoDeep}" ${ink(3.5)}/><circle cx="85" cy="2" r="10" fill="${P.white}" ${ink(3)}/>`,
    mouth: (p) => `<path d="M53 58 Q55 96 85 98 Q115 96 117 58 Q111 80 85 82 Q59 80 53 58 Z" fill="${P.plum900}" ${ink(3)}/><path d="M71 64 Q78 58 85 62 Q92 58 99 64 Q92 69 85 66 Q78 69 71 64 Z" fill="${P.plum900}"/>` + (p === "cheer" ? openMouth : smile),
  }),
  skin: P.skinDeep,
  top: "#2f8a55",
  topArt: () => `<path d="M110 100 L110 190" stroke="${P.ink}" stroke-width="2.5" opacity="0.6"/><rect x="84" y="150" width="18" height="14" rx="3" fill="none" stroke="#24704a" stroke-width="3"/><rect x="118" y="150" width="18" height="14" rx="3" fill="none" stroke="#24704a" stroke-width="3"/>`,
  bottom: P.woodDark,
  skirt: false,
  shoes: P.ink,
};

function scarf() {
  return `<path d="M120 108 L136 150 L124 156 L110 114 Z" fill="${P.sun}" ${ink(3.5)}/><path d="M124 150 L122 160 M130 148 L130 158 M135 146 L137 155" stroke="${P.sunDeep}" stroke-width="3" stroke-linecap="round"/><path d="M124 124 L128 134" stroke="${P.tomato}" stroke-width="5"/><path d="M86 98 Q110 112 134 98 L136 112 Q110 126 84 112 Z" fill="${P.sun}" ${ink(4)}/><path d="M96 106 L94 116 M110 108 L110 119 M124 106 L126 116" stroke="${P.tomato}" stroke-width="5"/>`;
}

function spoon(x0: number, y0: number, x1: number, y1: number) {
  return `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${P.wood}" stroke-width="6" stroke-linecap="round"/><ellipse cx="${x1}" cy="${y1}" rx="10" ry="15" fill="${P.wood}" ${ink(3.5)} transform="rotate(${r1((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI - 90)} ${x1} ${y1})"/>`;
}

function quentaoArt(f: Frame) {
  const s = quentao.skin;
  const t = quentao.top;
  const front =
    f === "a"
      ? limb("M80 112 Q70 146 96 150", t, 22) + limb("M140 112 Q150 130 122 136", t, 22) + spoon(132, 120, 92, 196) + aHand(96, 150, s) + aHand(120, 136, s)
      : limb("M140 112 Q150 146 124 150", t, 22) + limb("M80 112 Q70 130 98 136", t, 22) + spoon(88, 120, 128, 196) + aHand(124, 150, s) + aHand(100, 136, s);
  return adultBody(quentao, `qt-${f}`, pose(f), "stand", "", scarf() + front);
}

const faisca: Festa = {
  ...base(P.skinFair, P.skinFairShade),
  shirt: "#3fae9a",
  shirtShade: "#2f8a7a",
  shorts: "#3fae9a",
  shoes: P.white,
  skirt: true,
  shirtArt: (id) => dress(id, "#3fae9a", checks(P.white)),
  hairBack: `<path d="M48 40 Q40 78 56 88 L70 84 Z M122 40 Q130 78 114 88 L100 84 Z" fill="${P.woodDark}" ${ink(4)}/>`,
  hairFront: () => `<path d="M50 50 Q46 14 85 14 Q124 14 120 50 L112 40 L104 46 L96 38 L88 46 L80 38 L72 46 L64 40 L58 46 Z" fill="${P.woodDark}" ${ink(4.5)}/><path d="M55 31 Q85 12 115 31" stroke="${P.ink}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M55 31 Q85 12 115 31" stroke="${P.sun}" stroke-width="5" fill="none" stroke-linecap="round"/>` + flower(113, 29, 7, CHITAS.pink),
  mouth: (p) => (p === "cheer" ? openMouth : smile),
};

function faiscaArt(f: Frame) {
  const k = faisca;
  const arms =
    f === "a"
      ? limb("M64 98 Q48 122 52 144", k.shirt, 18) + hand(52, 146, k.skin) + limb("M106 98 Q128 80 136 56", k.shirt, 18) + sparkler(136, 54, -60, 11) + hand(136, 54, k.skin)
      : limb("M64 98 Q44 78 40 52", k.shirt, 18) + hand(40, 48, k.skin) + limb("M106 98 Q132 102 152 92", k.shirt, 18) + sparkler(154, 90, -15, 23) + hand(154, 90, k.skin) + `<path d="M150 30 Q178 40 186 70" stroke="${P.sunPale}" stroke-width="3" fill="none" stroke-dasharray="4 7" stroke-linecap="round"/>`;
  return standing(k, `fsc-${f}`, f === "a" ? "relaxed" : "ready", arms, f === "a" ? 4 : -4);
}

const chuvinha: Festa = {
  ...base(P.skinTan, P.skinTanShade),
  shirt: P.sky,
  shirtShade: P.skyDeep,
  shorts: "#3f5fa8",
  shoes: P.woodDark,
  skirt: false,
  shirtArt: () =>
    `<path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${P.sky}"/>` +
    `<rect x="66" y="108" width="15" height="15" fill="${P.tomato}" ${ink(2)}/><path d="M68 110 L79 110 M68 121 L79 121" stroke="${P.white}" stroke-width="1.5" stroke-dasharray="2 2"/>` +
    `<rect x="94" y="124" width="13" height="13" fill="${P.sun}" ${ink(2)}/><path d="M96 126 L105 126 M96 135 L105 135" stroke="${P.white}" stroke-width="1.5" stroke-dasharray="2 2"/>` +
    `<path d="M70 92 L72 148 M100 92 L98 148" stroke="${P.tomatoDeep}" stroke-width="5"/>`,
  hairFront: () => `<path d="M52 44 Q50 16 85 15 Q120 16 118 44 Q106 30 85 30 Q64 30 52 44 Z" fill="${P.woodDark}" ${ink(4.5)}/><path d="M86 17 Q90 0 104 4 Q94 8 94 18 Z" fill="${P.woodDark}" ${ink(3)}/>`,
  mouth: (p) => freckles + (p === "cheer" ? openMouth : smile),
};

function chuvinhaArt(f: Frame) {
  const k = chuvinha;
  const arms =
    f === "a"
      ? limb("M64 98 Q42 112 30 100", k.shirt, 18) + sparkler(28, 98, -140, 31) + hand(28, 98, k.skin) + limb("M106 98 Q128 112 140 100", k.shirt, 18) + sparkler(142, 98, -40, 37) + hand(142, 98, k.skin)
      : limb("M64 98 Q48 68 68 34", k.shirt, 18) + sparkler(70, 32, -112, 41) + hand(70, 32, k.skin) + limb("M106 98 Q122 68 102 34", k.shirt, 18) + sparkler(100, 32, -68, 47) + hand(100, 32, k.skin);
  return standing(k, `chv-${f}`, f === "a" ? "relaxed" : "ready", arms);
}

const sobe: Festa = {
  ...base(P.skinLight, P.skinLightShade),
  shirt: P.sun,
  shirtShade: P.sunDeep,
  shorts: P.tomato,
  shoes: P.skinLight,
  skirt: false,
  shirtArt: () => `<path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${P.sun}"/><ellipse cx="78" cy="116" rx="8" ry="5" fill="${GREASE}" opacity="0.4"/><ellipse cx="96" cy="134" rx="10" ry="6" fill="${GREASE}" opacity="0.35"/><ellipse cx="72" cy="140" rx="5" ry="3" fill="${GREASE}" opacity="0.35"/>`,
  hairFront: () => `<path d="M52 46 L50 30 L58 34 L58 18 L68 26 L72 10 L80 22 L88 8 L94 22 L104 12 L104 28 L114 22 L112 36 L120 34 L118 46 Q104 32 85 32 Q66 32 52 46 Z" fill="${P.plum900}" ${ink(4.5)}/>`,
  mouth: () => `<path d="M76 68 Q85 72 94 68" stroke="${P.ink}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M85 70 Q90 84 98 72 Q93 70 85 70 Z" fill="${P.blush}" ${ink(2.5)}/>` + `<ellipse cx="64" cy="66" rx="6" ry="3" fill="${GREASE}" opacity="0.35"/>`,
};

function seboArt(f: Frame) {
  const k = sobe;
  const foot = (x: number, y: number, a: number) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="${k.skin}" ${ink(3.5)} transform="rotate(${a} ${x} ${y})"/>`;
  const leg = (hip: [number, number], knee: [number, number], ft: [number, number]) => limb(`M${hip[0]} ${hip[1]} L${knee[0]} ${knee[1]}`, k.skin, 19) + limb(`M${knee[0]} ${knee[1]} L${ft[0]} ${ft[1]}`, k.skin, 19);
  const legsA = leg([74, 140], [54, 170], [80, 200]) + leg([96, 140], [116, 170], [90, 204]) + foot(84, 202, 20) + foot(88, 206, -20);
  const legsB = leg([74, 140], [46, 150], [78, 176]) + leg([96, 140], [124, 150], [92, 180]) + foot(82, 178, 25) + foot(88, 182, -25);
  const shorts = `<path d="M60 136 L110 136 L114 158 L88 160 L85 150 L82 160 L56 158 Z" fill="${k.shorts}" ${ink(4.5)}/>`;
  const arms =
    f === "a"
      ? limb("M64 98 Q56 52 80 14", k.skin, 18) + limb("M106 98 Q114 60 90 -2", k.skin, 18) + hand(82, 12, k.skin) + hand(88, -4, k.skin)
      : limb("M64 98 Q34 72 78 46", k.skin, 18) + limb("M106 98 Q136 68 92 30", k.skin, 18) + hand(80, 46, k.skin) + hand(90, 28, k.skin);
  const motionLines = f === "b" ? motion("M30 120 L18 124 M140 120 L152 124") : "";
  return standIn((f === "a" ? legsA : legsB) + shorts + seatedTorso(k, `sb-${f}`) + head(k, f === "a" ? "idle" : "cheer") + arms + motionLines);
}

const torcedora: Festa = {
  ...base(P.skinLight, P.skinLightShade),
  shirt: P.tomato,
  shirtShade: P.tomatoDeep,
  shorts: P.tomato,
  shoes: P.sky,
  skirt: true,
  shirtArt: (id) => dress(id, P.white, checks(P.tomato, 8)),
  hairBack: `<path d="M78 16 Q66 -18 94 -28 Q122 -26 112 -4 Q102 -14 94 -6 Q98 6 92 18 Z" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M50 52 Q46 14 85 14 Q124 14 120 52 Q110 30 92 28 Q74 34 60 34 Q52 40 50 52 Z" fill="${P.plum900}" ${ink(4.5)}/>` + bow(90, 12, P.bubblegum, 0.9),
  mouth: (p) => freckles + (p === "cheer" ? openMouth : smile),
};

function torcedoraArt(f: Frame) {
  const k = torcedora;
  const arms =
    f === "a"
      ? limb("M64 98 Q46 108 66 78", k.shirt, 18) + hand(68, 76, k.skin) + limb("M106 98 Q124 108 104 78", k.shirt, 18) + hand(102, 76, k.skin) + motion("M126 58 L146 50 M128 70 L150 70 M126 82 L146 90")
      : limb("M64 98 Q46 72 42 40", k.shirt, 18) + hand(42, 36, k.skin) + limb("M106 98 Q124 72 128 40", k.shirt, 18) + hand(128, 36, k.skin);
  const kid: Festa = { ...k, legs: f === "a" ? "relaxed" : "ready" };
  return standIn(`${legs(kid)}${lower(kid, f === "a" ? 0 : 4)}${seatedTorso(kid, `tcd-${f}`)}${arms}${head(kid, "cheer")}`);
}

const pai: Adult = {
  head: kidFace({
    skin: P.skinFair,
    skinShade: P.skinFairShade,
    hairFront: () => `<path d="M51 48 Q48 14 85 14 Q122 14 119 48 Q112 28 92 26 Q72 30 60 30 Q54 36 51 48 Z" fill="${P.tangerineDeep}" ${ink(4.5)}/>`,
    mouth: (p) => `<path d="M52 56 Q54 96 85 100 Q116 96 118 56 Q112 78 85 80 Q58 78 52 56 Z" fill="${P.tangerineDeep}" ${ink(3.5)}/><path d="M71 64 Q78 58 85 62 Q92 58 99 64 Q92 69 85 66 Q78 69 71 64 Z" fill="${P.tangerineDeep}" ${ink(2)}/>` + (p === "cheer" ? openMouth : smile),
  }),
  skin: P.skinFair,
  top: "#5b8fd9",
  topArt: () => `<path d="M110 100 L110 190" stroke="#2f5aa0" stroke-width="3"/><rect x="84" y="124" width="18" height="16" rx="2" fill="none" stroke="#2f5aa0" stroke-width="3"/><rect x="118" y="124" width="18" height="16" rx="2" fill="none" stroke="#2f5aa0" stroke-width="3"/><circle cx="104" cy="150" r="2.5" fill="${P.white}"/><circle cx="104" cy="168" r="2.5" fill="${P.white}"/>`,
  bottom: "#3f5fa8",
  skirt: false,
  shoes: P.woodDeep,
};

const filha: Festa = {
  ...base(P.skinFair, P.skinFairShade),
  shirt: P.bubblegum,
  shirtShade: P.bubblegumDeep,
  shorts: P.bubblegum,
  shoes: P.sun,
  skirt: true,
  shirtArt: (id) => chita(id, P.bubblegum, P.white, P.sun),
  hairBack: [44, 126].map((x) => `<path d="M${x} 36 Q${x + (x < 85 ? -18 : 18)} 50 ${x + (x < 85 ? -10 : 10)} 74" stroke="${P.ink}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M${x} 36 Q${x + (x < 85 ? -18 : 18)} 50 ${x + (x < 85 ? -10 : 10)} 74" stroke="${P.tangerineDeep}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="34" r="6" fill="${P.sun}" ${ink(2.5)}/>`).join(""),
  hairFront: () => `<path d="M51 50 Q48 14 85 14 Q122 14 119 50 Q110 32 85 32 Q60 32 51 50 Z" fill="${P.tangerineDeep}" ${ink(4.5)}/>`,
  mouth: (p) => freckles + (p === "cheer" ? openMouth : smile),
};

function ombrosArt(f: Frame) {
  const k = filha;
  const sc = 0.72;
  const tx = r1(110 - 85 * sc);
  const ty = r1(12 - 140 * sc);
  const kidG = (body: string) => `<g transform="translate(${tx} ${ty}) scale(${sc})">${body}</g>`;
  const kidArms =
    f === "a"
      ? limb("M64 98 Q50 118 72 134", k.shirt, 18) + hand(72, 136, k.skin) + limb("M106 98 Q132 72 150 44", k.shirt, 18) + hand(152, 40, k.skin) + `<path d="M156 34 L164 24" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="M156 34 L164 24" stroke="${k.skin}" stroke-width="3" stroke-linecap="round"/>`
      : limb("M64 98 Q46 72 42 40", k.shirt, 18) + hand(42, 36, k.skin) + limb("M106 98 Q124 72 128 40", k.shirt, 18) + hand(128, 36, k.skin) + motion("M24 26 Q18 36 24 46 M146 26 Q152 36 146 46");
  const kidLeg = (hip: number, knee: number, foot: number) => limb(`M${hip} 140 L${knee} 186`, k.skin, 20) + limb(`M${knee} 186 L${foot} 226`, k.skin, 20) + `<path d="M${foot - 14} 224 L${foot + 12} 224 Q${foot + 17} 234 ${foot + 10} 238 L${foot - 14} 238 Q${foot - 19} 231 ${foot - 14} 224 Z" fill="${k.shoes}" ${ink(3.5)}/>`;
  const skirtFront = `<path d="M60 136 L110 136 Q${f === "a" ? 126 : 130} 152 120 160 Q85 168 50 160 Q${f === "a" ? 44 : 40} 152 60 136 Z" fill="${k.shirt}" ${ink(4)}/>`;
  const behind = kidG(`${seatedTorso(k, `fl-${f}`)}${kidArms}${head(k, pose(f))}`);
  const front = kidG(`${kidLeg(70, 22, 16)}${kidLeg(100, 148, 154)}${skirtFront}`);
  const a = pai;
  const hands = limb("M80 112 Q50 118 58 90", a.top, 22) + limb("M140 112 Q170 118 162 90", a.top, 22) + aHand(58, 86, a.skin) + aHand(162, 86, a.skin);
  return tallAdult(-132, behind + adultLegs(a, "stand") + adultTorso(a, `pai-${f}`) + adultHead(a.head, pose(f)) + front + hands);
}

const noivo: Adult = {
  head: kidFace({
    skin: P.skinLight,
    skinShade: P.skinLightShade,
    hairFront: () =>
      `<path d="M52 44 Q50 30 62 28 L108 28 Q120 30 118 44 Q104 36 85 36 Q66 36 52 44 Z" fill="${P.plum900}" ${ink(4)}/>` +
      `<path d="M64 30 L67 -12 Q85 -18 103 -12 L106 30 Z" fill="${P.plum800}" ${ink(4.5)}/><path d="M66 18 L104 18 L105 28 L65 28 Z" fill="${P.tomato}" ${ink(3)}/><rect x="74" y="-6" width="14" height="13" fill="${P.sun}" ${ink(2.5)}/><path d="M76 -4 L86 -4 M76 5 L86 5" stroke="${P.ink}" stroke-width="1.5" stroke-dasharray="2 2"/>` +
      `<ellipse cx="85" cy="30" rx="42" ry="8" fill="${P.plum800}" ${ink(4.5)}/>` + flower(102, 22, 7, CHITAS.yellow),
    mouth: (p) => `<path d="M74 63 Q69 60 70 55 Q74 59 79 59.5 Q83 59 85 60.5 Q87 59 91 59.5 Q96 59 100 55 Q101 60 96 63 Q90 65 85 63 Q80 65 74 63 Z" fill="${P.ink}"/><circle cx="64" cy="66" r="1.8" fill="${P.ink}"/><circle cx="106" cy="66" r="1.8" fill="${P.ink}"/>` + (p === "cheer" ? openMouth : `<path d="M79 71 Q85 75 91 71" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>`),
  }),
  skin: P.skinLight,
  top: "#7c4527",
  topArt: () => `<path d="M96 100 L110 130 L124 100 Z" fill="${P.white}"/><rect x="86" y="140" width="18" height="18" fill="${P.sun}" ${ink(2)}/><path d="M88 143 L102 143 M88 155 L102 155" stroke="${P.ink}" stroke-width="1.5" stroke-dasharray="2 2"/><rect x="122" y="160" width="16" height="16" fill="${P.sky}" ${ink(2)}/>`,
  bottom: "#3f5fa8",
  skirt: false,
  shoes: P.ink,
};

const noiva: Adult = {
  head: kidFace({
    skin: P.skinBrown,
    skinShade: P.skinBrownShade,
    hairBack: `<path d="M56 24 Q38 80 40 128 Q85 142 130 128 Q132 80 114 24 Z" fill="${P.cream}" opacity="0.8" ${ink(3)}/><path d="M58 58 Q50 96 50 124 M112 58 Q120 96 120 124" stroke="${P.cream3}" stroke-width="2" fill="none"/>`,
    hairFront: () => `<path d="M51 50 Q48 16 85 16 Q122 16 119 50 Q110 30 85 30 Q60 30 51 50 Z" fill="${P.plum900}" ${ink(4.5)}/><path d="M54 30 Q85 14 116 30" stroke="${P.white}" stroke-width="8" fill="none" stroke-linecap="round"/>` + flower(66, 24, 6, CHITAS.pink) + flower(85, 18, 6.5, CHITAS.yellow) + flower(104, 24, 6, CHITAS.blue),
    mouth: (p) => freckles + `<circle cx="74" cy="62" r="1.8" fill="${P.ink}"/><circle cx="96" cy="64" r="1.8" fill="${P.ink}"/>` + (p === "cheer" ? openMouth + `<rect x="86" y="64" width="6" height="5" fill="${P.ink}"/>` : `<path d="M76 67 Q85 77 94 67 Q85 72 76 67 Z" fill="#7a2a33" ${ink(3)}/><rect x="86" y="68" width="5" height="3.5" fill="${P.ink}"/>`),
  }),
  skin: P.skinBrown,
  top: P.white,
  topArt: () => [[92, 124], [128, 124], [104, 146], [120, 166], [88, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${P.cream3}"/>`).join(""),
  bottom: P.white,
  skirt: true,
  shoes: P.sky,
};

function gown() {
  let lace = "";
  for (let x = 58; x < 164; x += 13) lace += `<path d="M${x} 238 Q${x + 6.5} 248 ${x + 13} 238" fill="${P.white}" stroke="${P.ink}" stroke-width="3"/>`;
  return lace + `<path d="M78 164 L142 164 Q168 206 164 238 Q110 248 56 238 Q52 206 78 164 Z" fill="${P.white}" ${ink(4.5)}/><path d="M66 214 Q110 224 154 214" stroke="${P.cream3}" stroke-width="3" fill="none"/><path d="M78 168 L142 168" stroke="${P.bubblegum}" stroke-width="7"/>`;
}

function socks() {
  return [96, 124].map((x) => limb(`M${x} 214 L${x} 232`, P.white, 22) + `<path d="M${x - 6} 218 L${x + 6} 218 M${x - 6} 225 L${x + 6} 225 M${x - 6} 232 L${x + 6} 232" stroke="${P.tomato}" stroke-width="3.5"/>`).join("");
}

function noivosArt(f: Frame) {
  const g = noivo;
  const groomLeft = f === "a" ? limb("M80 112 Q66 140 80 168", g.top, 22) + aHand(80, 170, g.skin) : limb("M80 112 Q56 128 50 150", g.top, 22) + aHand(48, 152, g.skin);
  const groomRight = f === "a" ? limb("M140 112 Q160 150 176 156", g.top, 22) + aHand(178, 158, g.skin) : "";
  const tipHat = f === "b" ? limb("M140 112 Q178 84 156 34", g.top, 22) + aHand(154, 30, g.skin) : "";
  const groom = stretchAdult(adultLegs(g, "stand") + socks() + adultTorso(g, `nv-${f}`) + bow(110, 106, P.tomato, 1.1) + groomLeft + groomRight) + adultHead(g.head, pose(f)) + tipHat;
  const n = noiva;
  const brideArms =
    f === "a"
      ? limb("M80 112 Q60 150 44 158", n.top, 22) + aHand(42, 160, n.skin) + limb("M140 112 Q152 148 132 156", n.top, 22) + bouquet(126, 148) + aHand(130, 158, n.skin)
      : limb("M80 112 Q64 150 96 160", n.top, 22) + aHand(98, 160, n.skin) + limb("M140 112 Q168 90 172 58", n.top, 22) + bouquet(174, 40) + aHand(172, 58, n.skin) + motion("M196 30 L208 22 M198 46 L212 46");
  const bride = stretchAdult(adultLegs(n, "stand") + gown() + adultTorso(n, `na-${f}`) + brideArms) + adultHead(n.head, pose(f));
  const dx = 66;
  return svgBox(ADULT_BOX.x - dx, ADULT_BOX.y, ADULT_BOX.w + dx * 2, ADULT_BOX.h + 26, `<g transform="translate(${-dx} 0)">${groom}</g><g transform="translate(${dx} 0)">${bride}</g>`);
}

function carrinho() {
  const W = 250;
  const H = 280;
  const apex: [number, number] = [132, 18];
  const edge = 74;
  const x0 = 30;
  const x1 = 234;
  const dome = `M${x0} ${edge} Q${apex[0]} ${-12} ${x1} ${edge} Z`;
  let wedges = "";
  const n = 6;
  for (let k = 0; k < n; k += 2) wedges += `M${apex[0]} ${apex[1]} L${r1(x0 + ((x1 - x0) * k) / n)} ${edge} L${r1(x0 + ((x1 - x0) * (k + 1)) / n)} ${edge} Z `;
  let scallops = "";
  for (let k = 0; k < n; k += 1) {
    const a = x0 + ((x1 - x0) * k) / n;
    const b = x0 + ((x1 - x0) * (k + 1)) / n;
    scallops += `<path d="M${r1(a)} ${edge} Q${r1((a + b) / 2)} ${edge + 18} ${r1(b)} ${edge} Z" fill="${k % 2 ? P.sun : P.leaf}" ${ink(3)}/>`;
  }
  let spokes = "";
  for (let k = 0; k < 6; k += 1) {
    const t = (k / 6) * Math.PI;
    spokes += `M${r1(160 + Math.cos(t) * 26)} ${r1(250 + Math.sin(t) * 26)} L${r1(160 - Math.cos(t) * 26)} ${r1(250 - Math.sin(t) * 26)} `;
  }
  const husk = (x: number, y: number) =>
    `<path d="M${x - 30} ${y + 8} Q${x - 34} ${y - 14} ${x - 10} ${y - 18} L${x + 18} ${y - 18} Q${x + 38} ${y - 10} ${x + 32} ${y + 8} Q${x} ${y + 18} ${x - 30} ${y + 8} Z" fill="${P.lime}" ${ink(3.5)}/>` +
    `<path d="M${x - 22} ${y - 6} Q${x} ${y - 2} ${x + 26} ${y - 6} M${x - 24} ${y + 4} Q${x} ${y + 8} ${x + 26} ${y + 2}" stroke="${P.limeDeep}" stroke-width="2.5" fill="none"/>` +
    `<path d="M${x - 2} ${y - 18} Q${x - 6} ${y} ${x - 2} ${y + 14}" stroke="${P.paper}" stroke-width="4" fill="none"/><path d="M${x - 2} ${y - 18} Q${x - 6} ${y} ${x - 2} ${y + 14}" stroke="${P.ink}" stroke-width="1.5" fill="none"/>`;
  const o =
    `<path d="M48 228 L42 ${H}" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M48 228 L42 ${H}" stroke="${P.woodDeep}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M40 176 L-6 160" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M40 176 L-6 160" stroke="${P.steel}" stroke-width="6" stroke-linecap="round"/><path d="M-4 160 L-20 155" stroke="${P.ink}" stroke-width="14" stroke-linecap="round"/><path d="M-4 160 L-20 155" stroke="${P.tomato}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M132 40 L132 168" stroke="${P.ink}" stroke-width="10"/><path d="M132 40 L132 168" stroke="${P.steel}" stroke-width="5"/>` +
    `<path d="M126 104 L96 92 L96 124 L126 112 Z" fill="${P.steel}" ${ink(3.5)}/><ellipse cx="96" cy="108" rx="6" ry="16" fill="${P.steelDeep}" ${ink(3)}/><path d="M126 108 L132 108" stroke="${P.ink}" stroke-width="5"/>` +
    `<path d="${dome}" fill="${P.sun}"/><defs><clipPath id="pm-dome"><path d="${dome}"/></clipPath></defs><path d="${wedges}" fill="${P.leaf}" clip-path="url(#pm-dome)"/>` +
    scallops +
    `<path d="${dome}" fill="none" ${ink(4.5)}/><circle cx="${apex[0]}" cy="${apex[1] - 2}" r="7" fill="${P.tomato}" ${ink(3)}/>` +
    `<rect x="34" y="160" width="196" height="14" rx="5" fill="${P.leafDeep}" ${ink(4)}/>` +
    `<rect x="40" y="172" width="184" height="62" rx="8" fill="${P.leaf}" ${ink(4.5)}/>` +
    `<rect x="48" y="180" width="168" height="46" rx="6" fill="none" stroke="${P.sun}" stroke-width="4"/>` +
    husk(132, 204) +
    `<path d="M62 192 L70 196 M64 214 L72 210 M194 192 L202 196 M192 212 L200 208" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="160" cy="250" r="30" fill="${P.ink}"/><circle cx="160" cy="250" r="25" fill="${P.steelDeep}"/><path d="${spokes}" stroke="${P.steel}" stroke-width="3"/><circle cx="160" cy="250" r="25" fill="none" stroke="${P.ink}" stroke-width="7"/><circle cx="160" cy="250" r="6" fill="${P.sun}" ${ink(2.5)}/>`;
  return framed(W, H, o);
}

function mastro() {
  const W = 190;
  const H = 350;
  const top = 70;
  const cx = 70;
  const pw = 26;
  let ribbon = "";
  for (let y = top - 30; y < H; y += 40) ribbon += `<path d="M${cx - pw / 2} ${y + 26} L${cx + pw / 2} ${y} L${cx + pw / 2} ${y + 14} L${cx - pw / 2} ${y + 40} Z" fill="${Math.round((y - top) / 40) % 2 === 0 ? P.tomato : P.sun}"/>`;
  let stones = "";
  for (const [x, y, rx] of [[26, 340, 10], [46, 346, 8], [100, 344, 9], [118, 338, 7], [80, 348, 7]] as const) stones += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.7}" fill="${P.steel}" ${ink(2.5)}/>`;
  let fruits = "";
  for (const [x, y] of [[40, 130], [54, 138], [86, 138], [100, 130], [70, 142]] as const) fruits += `<circle cx="${x}" cy="${y}" r="11" fill="${P.tangerine}" ${ink(3)}/><path d="M${x} ${y - 11} L${x + 3} ${y - 16}" stroke="${P.leafDeep}" stroke-width="2.5"/><ellipse cx="${x + 6}" cy="${y - 15}" rx="5" ry="2.5" fill="${P.leaf}"/>`;
  let flowers = "";
  [[cx - 14, 186, CHITAS.pink], [cx + 14, 226, CHITAS.blue], [cx - 14, 266, CHITAS.yellow], [cx + 14, 306, CHITAS.red]].forEach(([x, y, c]) => (flowers += flower(x as number, y as number, 11, c as (typeof CHITAS)["red"])));
  const fx = cx + pw / 2 + 4;
  const fw = 92;
  const fh = 76;
  const fy = top - 26;
  const lc = [fx + fw / 2, fy + fh / 2] as const;
  const lamb = `<circle cx="${lc[0]}" cy="${lc[1]}" r="24" fill="${P.sunPale}" ${ink(3)}/>` + [[-9, 2], [1, -5], [11, 2], [1, 7]].map(([dx, dy]) => `<circle cx="${lc[0] + dx}" cy="${lc[1] + dy}" r="9" fill="${P.white}" ${ink(2.5)}/>`).join("") + `<ellipse cx="${lc[0] - 15}" cy="${lc[1] - 3}" rx="6" ry="7.5" fill="${P.plum900}"/><path d="M${lc[0] - 5} ${lc[1] + 14} L${lc[0] - 5} ${lc[1] + 21} M${lc[0] + 9} ${lc[1] + 14} L${lc[0] + 9} ${lc[1] + 21}" stroke="${P.plum900}" stroke-width="3.5" stroke-linecap="round"/>`;
  let lace = "";
  for (let x = fx; x < fx + fw - 1; x += fw / 7) lace += `<path d="M${r1(x)} ${fy + fh} Q${r1(x + fw / 14)} ${fy + fh + 10} ${r1(x + fw / 7)} ${fy + fh}" fill="${P.white}" stroke="${P.ink}" stroke-width="2.5"/>`;
  const o =
    `<ellipse cx="${cx}" cy="${H - 8}" rx="64" ry="13" fill="${SOIL}" ${ink(4)}/>` +
    `<rect x="${cx - pw / 2}" y="${top - 34}" width="${pw}" height="${H - top + 26}" fill="${P.wood}"/>` +
    `<defs><clipPath id="ms-pole"><rect x="${cx - pw / 2}" y="${top - 34}" width="${pw}" height="${H - top + 26}"/></clipPath></defs><g clip-path="url(#ms-pole)">${ribbon}</g>` +
    `<rect x="${cx - pw / 2}" y="${top - 34}" width="${pw}" height="${H - top + 26}" fill="none" ${ink(4.5)}/>` +
    stones +
    `<path d="M${cx} ${fy - 2} L${fx + fw + 6} ${fy - 2}" stroke="${P.ink}" stroke-width="9" stroke-linecap="round"/><path d="M${cx} ${fy - 2} L${fx + fw + 6} ${fy - 2}" stroke="${P.woodDeep}" stroke-width="4.5" stroke-linecap="round"/>` +
    lace +
    `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="${P.sky}" ${ink(4)}/><rect x="${fx + 6}" y="${fy + 6}" width="${fw - 12}" height="${fh - 12}" fill="none" stroke="${P.white}" stroke-width="3"/>` +
    lamb +
    `<circle cx="${cx}" cy="${top - 44}" r="11" fill="${P.sun}" ${ink(3.5)}/>` +
    fruits +
    flowers;
  return framed(W, H, o);
}

const FOGAO = { w: 210, h: 130, rim: 30 } as const;

function fogao() {
  const { w: W, h: H, rim } = FOGAO;
  const cx = W / 2;
  const slab = rim + 36;
  let mortar = "";
  for (let y = slab + 22; y < H; y += 16) {
    mortar += `M22 ${y} L188 ${y} `;
    for (let x = 22 + (Math.round((y - slab) / 16) % 2) * 16; x < 188; x += 32) mortar += `M${x} ${y} L${x} ${Math.min(H - 2, y + 16)} `;
  }
  const mouth = `M${cx - 30} ${H} L${cx - 30} ${H - 32} Q${cx} ${H - 52} ${cx + 30} ${H - 32} L${cx + 30} ${H} Z`;
  const o =
    `<rect x="26" y="${rim - 30}" width="16" height="${slab - rim + 32}" fill="${P.steelDeep}" ${ink(4)}/><rect x="20" y="${rim - 36}" width="28" height="10" rx="3" fill="${P.steel}" ${ink(3.5)}/>` +
    `<rect x="20" y="${slab + 8}" width="170" height="${H - slab - 8}" fill="${BRICK}" ${ink(5)}/>` +
    `<path d="${mortar}" stroke="${BRICK_DEEP}" stroke-width="2.5"/>` +
    `<path d="${mouth}" fill="#2a1d3a" ${ink(4)}/>` +
    `<ellipse cx="${cx}" cy="${H - 16}" rx="26" ry="18" fill="${GLOW}" opacity="0.45"/>` +
    `<path d="M${cx - 20} ${H - 4} L${cx + 18} ${H - 12} M${cx - 16} ${H - 12} L${cx + 22} ${H - 4}" stroke="${P.woodDeep}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M${cx - 16} ${H - 8} Q${cx - 18} ${H - 26} ${cx - 4} ${H - 36} Q${cx - 2} ${H - 24} ${cx + 6} ${H - 28} Q${cx + 18} ${H - 20} ${cx + 14} ${H - 8} Z" fill="${P.tangerine}" ${ink(2.5)}/><path d="M${cx - 6} ${H - 10} Q${cx - 6} ${H - 20} ${cx + 2} ${H - 24} Q${cx + 8} ${H - 18} ${cx + 6} ${H - 10} Z" fill="${P.sun}"/>` +
    `<rect x="14" y="${slab}" width="182" height="12" rx="3" fill="#8f89a8" ${ink(4)}/>` +
    `<path d="M${cx - 48} ${rim} L${cx - 44} ${slab} L${cx + 44} ${slab} L${cx + 48} ${rim} Z" fill="${P.steel}" ${ink(4.5)}/>` +
    `<path d="M${cx - 30} ${rim + 6} L${cx - 28} ${slab - 6}" stroke="${P.white}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>` +
    `<path d="M${cx - 56} ${rim + 6} Q${cx - 64} ${rim + 6} ${cx - 62} ${rim + 16} L${cx - 48} ${rim + 16} M${cx + 56} ${rim + 6} Q${cx + 64} ${rim + 6} ${cx + 62} ${rim + 16} L${cx + 48} ${rim + 16}" stroke="${P.ink}" stroke-width="4" fill="none"/>` +
    `<ellipse cx="${cx}" cy="${rim}" rx="50" ry="9" fill="${P.steel}" ${ink(4)}/><ellipse cx="${cx}" cy="${rim}" rx="43" ry="5.5" fill="#7a2a33"/><circle cx="${cx - 14}" cy="${rim - 1}" r="5" fill="${P.tangerine}" ${ink(1.5)}/><path d="M${cx + 8} ${rim - 2} L${cx + 24} ${rim + 1}" stroke="${P.woodDeep}" stroke-width="3.5" stroke-linecap="round"/>` +
    mug(168, slab - 12, false) +
    mug(186, slab - 10, false);
  return framed(W, H, o);
}

function pauSebo() {
  const { w: W, h: H, pole } = SEBO;
  const cx = W / 2;
  const top = 58;
  const x0 = cx - pole / 2;
  let gloss = "";
  for (let y = top + 10; y < H - 20; y += 46) gloss += `M${cx - 6} ${y} L${cx - 6} ${y + 30} M${cx + 5} ${y + 18} L${cx + 5} ${y + 36} `;
  let drips = "";
  for (const [x, y, h] of [[x0 + 4, 120, 16], [x0 + pole - 6, 200, 22], [x0 + 8, 270, 14], [x0 + pole - 8, 96, 12]] as const) drips += `<path d="M${x} ${y} L${x} ${y + h}" stroke="${GREASE}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  const gift = `<path d="M44 74 L44 86" stroke="${P.ink}" stroke-width="2"/><rect x="30" y="86" width="28" height="24" rx="3" fill="${P.bubblegum}" ${ink(3)}/><path d="M44 86 L44 110 M30 97 L58 97" stroke="${P.sun}" stroke-width="4"/>`;
  const bag = `<path d="M106 74 L106 84" stroke="${P.ink}" stroke-width="2"/><path d="M96 88 Q106 80 116 88 L120 114 Q106 120 92 114 Z" fill="${P.sky}" ${ink(3)}/><path d="M98 90 L114 90" stroke="${P.tomato}" stroke-width="3.5"/><circle cx="106" cy="102" r="4" fill="${P.sun}"/>`;
  const o =
    `<ellipse cx="${cx}" cy="${H - 6}" rx="52" ry="11" fill="#e8d29a" ${ink(4)}/><path d="M${cx - 30} ${H - 8} Q${cx} ${H - 12} ${cx + 28} ${H - 6}" stroke="#c9b27a" stroke-width="3" fill="none"/>` +
    `<rect x="${x0}" y="${top}" width="${pole}" height="${H - top - 4}" fill="${POLE}" ${ink(4)}/>` +
    `<path d="${gloss}" stroke="${P.white}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>` +
    drips +
    `<path d="M${cx} ${top} L${cx} 8" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${cx} ${top} L${cx} 8" stroke="${P.woodDeep}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${cx} 10 L${cx + 38} 20 L${cx} 32 Z" fill="${P.tomato}" ${ink(3)}/>` +
    `<path d="M40 74 L110 74" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><path d="M40 74 L110 74" stroke="${P.woodDeep}" stroke-width="4" stroke-linecap="round"/>` +
    gift +
    bag +
    `<ellipse cx="${cx}" cy="${top}" rx="22" ry="6" fill="${P.woodDeep}" ${ink(3.5)}/>`;
  return framed(W, H, o);
}

function lanterna(x: number, y: number, kind: number, color: string, deep: string, size: number) {
  const halo = `<circle cx="${x}" cy="${y + 26 * size}" r="${r1(40 * size)}" fill="${GLOW}" opacity="0.22"/>`;
  const string = `<path d="M${x} ${y} L${x} ${r1(y + 10)}" stroke="${P.ink}" stroke-width="2"/>`;
  const cy = y + 10 + 26 * size;
  if (kind === 0) {
    const rx = r1(21 * size);
    const ry = r1(26 * size);
    return (
      halo + string +
      `<rect x="${r1(x - 8 * size)}" y="${r1(y + 8)}" width="${r1(16 * size)}" height="6" rx="2" fill="${P.woodDark}" ${ink(2)}/>` +
      `<ellipse cx="${x}" cy="${r1(cy)}" rx="${rx}" ry="${ry}" fill="${color}" ${ink(3.5)}/>` +
      `<ellipse cx="${x}" cy="${r1(cy + 2)}" rx="${r1(rx * 0.55)}" ry="${r1(ry * 0.6)}" fill="${BULB}" opacity="0.55"/>` +
      `<path d="M${x} ${r1(cy - ry)} Q${r1(x - rx * 0.7)} ${r1(cy)} ${x} ${r1(cy + ry)} M${x} ${r1(cy - ry)} Q${r1(x + rx * 0.7)} ${r1(cy)} ${x} ${r1(cy + ry)}" stroke="${deep}" stroke-width="2.5" fill="none"/>` +
      `<rect x="${r1(x - 7 * size)}" y="${r1(cy + ry - 2)}" width="${r1(14 * size)}" height="6" rx="2" fill="${P.woodDark}" ${ink(2)}/>` +
      `<path d="M${x} ${r1(cy + ry + 4)} L${x} ${r1(cy + ry + 16)} M${x - 3} ${r1(cy + ry + 8)} L${x - 4} ${r1(cy + ry + 18)} M${x + 3} ${r1(cy + ry + 8)} L${x + 4} ${r1(cy + ry + 18)}" stroke="${deep}" stroke-width="2" stroke-linecap="round"/>`
    );
  }
  if (kind === 1) {
    const r = 24 * size;
    let pts = "";
    for (let k = 0; k < 10; k += 1) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = k % 2 ? r * 0.48 : r;
      pts += `${k ? "L" : "M"}${r1(x + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)} `;
    }
    return halo + string + `<path d="${pts}Z" fill="${color}" ${ink(3.5)}/><circle cx="${x}" cy="${r1(cy)}" r="${r1(r * 0.34)}" fill="${BULB}" opacity="0.6"/><path d="M${x} ${r1(cy + r * 0.9)} L${x} ${r1(cy + r + 14)}" stroke="${deep}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  const w = r1(30 * size);
  const h = r1(44 * size);
  let folds = "";
  for (let k = 1; k < 5; k += 1) folds += `M${r1(x - w / 2 - 2)} ${r1(cy - h / 2 + (h * k) / 5)} Q${x} ${r1(cy - h / 2 + (h * k) / 5 + 4)} ${r1(x + w / 2 + 2)} ${r1(cy - h / 2 + (h * k) / 5)} `;
  return (
    halo + string +
    `<path d="M${r1(x - w / 2)} ${r1(cy - h / 2)} Q${r1(x - w / 2 - 6)} ${r1(cy)} ${r1(x - w / 2)} ${r1(cy + h / 2)} L${r1(x + w / 2)} ${r1(cy + h / 2)} Q${r1(x + w / 2 + 6)} ${r1(cy)} ${r1(x + w / 2)} ${r1(cy - h / 2)} Z" fill="${color}" ${ink(3.5)}/>` +
    `<rect x="${r1(x - w * 0.25)}" y="${r1(cy - h * 0.3)}" width="${r1(w * 0.5)}" height="${r1(h * 0.6)}" rx="4" fill="${BULB}" opacity="0.5"/>` +
    `<path d="${folds}" stroke="${deep}" stroke-width="2" fill="none"/>` +
    `<rect x="${r1(x - w / 2 - 3)}" y="${r1(cy - h / 2 - 5)}" width="${r1(w + 6)}" height="6" rx="2" fill="${P.ink}"/><rect x="${r1(x - w / 2 - 3)}" y="${r1(cy + h / 2 - 1)}" width="${r1(w + 6)}" height="6" rx="2" fill="${P.ink}"/>`
  );
}

const LANTERNS = { w: 440, h: 330, rope: 20, sag: 92 } as const;

function lanternas() {
  const { w: W, h: H, rope: y0, sag } = LANTERNS;
  const at = (t: number): [number, number] => [16 + (W - 32) * t, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * sag + t * t * y0];
  const kinds: [number, string, string, number][] = [
    [0, P.tomato, P.tomatoDeep, 0.95],
    [2, P.sun, P.sunDeep, 0.9],
    [1, P.mint, P.mintDeep, 1],
    [0, P.bubblegum, P.bubblegumDeep, 1.1],
    [2, P.sky, P.skyDeep, 0.95],
    [0, P.tangerine, P.tangerineDeep, 0.85],
  ];
  let lamps = "";
  kinds.forEach(([kind, c, d, s], i) => {
    const [x, y] = at((i + 1) / (kinds.length + 1));
    lamps += lanterna(r1(x), r1(y), kind, c, d, s);
  });
  const post = (x: number) => `<path d="M${x} ${y0 - 8} L${x} ${H}" stroke="${P.ink}" stroke-width="12"/><path d="M${x} ${y0 - 8} L${x} ${H}" stroke="${P.wood}" stroke-width="6"/><rect x="${x - 9}" y="${y0 - 16}" width="18" height="10" rx="3" fill="${P.woodDeep}" ${ink(3)}/>`;
  const o = post(16) + post(W - 16) + `<path d="M16 ${y0} Q${W / 2} ${sag} ${W - 16} ${y0}" stroke="${P.ink}" stroke-width="3.5" fill="none"/>` + lamps;
  return framed(W, H, o);
}

function arco() {
  const W = 360;
  const H = 300;
  const cx = W / 2;
  const arcY = 96;
  const pts: [number, number][] = [];
  for (let k = 0; k <= 16; k += 1) {
    const t = k / 16;
    const a = Math.PI * (1 - t);
    pts.push([cx + Math.cos(a) * (cx - 24), arcY - Math.sin(a) * 82]);
  }
  const path = `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L")}`;
  const colors = [CHITAS.red, CHITAS.yellow, CHITAS.pink, CHITAS.blue, CHITAS.purple, CHITAS.green];
  let flowers = "";
  pts.forEach(([x, y], i) => {
    if (i % 2 === 1) flowers += `<ellipse cx="${r1(x)}" cy="${r1(y + 8)}" rx="11" ry="5" fill="${P.leaf}" ${ink(2)} transform="rotate(${i * 13} ${r1(x)} ${r1(y + 8)})"/>`;
  });
  pts.forEach(([x, y], i) => {
    flowers += flower(x, y, i % 3 === 0 ? 12 : 9.5, colors[i % colors.length]);
  });
  let bunt = "";
  for (let k = 1; k < 8; k += 1) {
    const t = k / 8;
    const x = 34 + (W - 68) * t;
    const y = arcY + 20 + Math.sin(t * Math.PI) * 26;
    bunt += `<path d="M${r1(x - 10)} ${r1(y)} L${r1(x + 10)} ${r1(y)} L${r1(x)} ${r1(y + 18)} Z" fill="${[P.tomato, P.sun, P.mint, P.sky, P.bubblegum][k % 5]}" ${ink(2)}/>`;
  }
  const post = (x: number) => `<rect x="${x - 10}" y="${arcY - 4}" width="20" height="${H - arcY + 4}" fill="${P.wood}" ${ink(4)}/><path d="M${x - 10} ${arcY + 40} L${x + 10} ${arcY + 30} M${x - 10} ${arcY + 110} L${x + 10} ${arcY + 100} M${x - 10} ${arcY + 180} L${x + 10} ${arcY + 170}" stroke="${P.leaf}" stroke-width="5"/>`;
  const heart = `<path d="M${cx} ${arcY - 50} C${cx - 26} ${arcY - 68} ${cx - 22} ${arcY - 96} ${cx} ${arcY - 82} C${cx + 22} ${arcY - 96} ${cx + 26} ${arcY - 68} ${cx} ${arcY - 50} Z" fill="${P.tomato}" ${ink(3.5)}/><path d="M${cx - 12} ${arcY - 80} Q${cx - 16} ${arcY - 72} ${cx - 10} ${arcY - 66}" stroke="${P.white}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  const o =
    post(24) + post(W - 24) +
    `<path d="M${r1(24)} ${arcY + 20} Q${cx} ${arcY + 56} ${W - 24} ${arcY + 20}" stroke="${P.ink}" stroke-width="2" fill="none"/>` + bunt +
    `<path d="${path}" stroke="${P.ink}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="${path}" stroke="${P.woodDeep}" stroke-width="14" fill="none" stroke-linecap="round"/>` +
    flowers + heart;
  return framed(W, H, o);
}

export function fogueirasSheet(): Sheet {
  const out: Sheet = {};
  for (const f of ["a", "b"] as const) {
    out[`gente-pamonheiro-${f}`] = thin(pamonheiroArt(f), ADULT_LINE);
    out[`gente-fitas-${f}`] = thin(fitasArt(f), KID_LINE);
    out[`gente-xale-${f}`] = thin(xaleArt(f), ADULT_LINE);
    out[`gente-violeiro-${f}`] = thin(violeiroArt(f), ADULT_LINE);
    out[`gente-quentao-${f}`] = thin(quentaoArt(f), ADULT_LINE);
    out[`gente-faisca-${f}`] = thin(faiscaArt(f), KID_LINE);
    out[`gente-chuvinha-${f}`] = thin(chuvinhaArt(f), KID_LINE);
    out[`gente-sebo-${f}`] = thin(seboArt(f), KID_LINE);
    out[`gente-torcedora-${f}`] = thin(torcedoraArt(f), KID_LINE);
    out[`gente-ombros-${f}`] = thin(ombrosArt(f), ADULT_LINE);
    out[`gente-noivos-${f}`] = thin(noivosArt(f), ADULT_LINE);
  }
  out["carrinho-pamonha"] = carrinho();
  out.mastro = mastro();
  out["fogao-quentao"] = fogao();
  out["pau-sebo"] = pauSebo();
  out.lanternas = lanternas();
  out["arco-noivos"] = arco();
  return out;
}

