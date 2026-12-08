import { head, legs, openMouth, type Kid, type Pose } from "./kids";
import { framed, ink, limb, P, type Sheet } from "./kit";
import { adultIn, adultLegs, adultTorso, aHand, CROWD_LINE, FINISH_LINE, hand, kidFace, SEATED, seated, smallKid, smile, standIn, thin, type Adult, type Festa } from "./junina";
import { santaHat } from "./natalgente";
import { ADULT_HEAD } from "./stretch";

const RED = "#e2453c";
const GREEN = "#2f9e5b";
const GOLD = "#ffc93d";
const SNOW = "#f4f8ff";
const BULB = ["#ff5a4e", "#ffd23f", "#4fd18b", "#5fb4ff", "#ff8fd0"];

const adultHead = (k: Kid, pose: Pose) => `<g transform="${ADULT_HEAD}">${head(k, pose)}</g>`;
const worried = `<path d="M66 38 Q73 32 80 35 M90 35 Q97 32 104 38" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const grumpyBrows = `<path d="M64 34 L80 40 M106 34 L90 40" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>`;
const frown = `<path d="M76 72 Q85 65 94 72" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const singing = `<ellipse cx="85" cy="70" rx="7" ry="8" fill="#7a2a33" ${ink(3.5)}/>`;
const note = (x: number, y: number) => `<path d="M${x} ${y} L${x} ${y - 22} L${x + 14} ${y - 26} L${x + 14} ${y - 6}" stroke="${P.sunPale}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="${x - 4}" cy="${y}" r="5" fill="${P.sunPale}"/><circle cx="${x + 10}" cy="${y - 4}" r="5" fill="${P.sunPale}"/>`;

const beanie = (color: string, pom: string) => `<path d="M50 40 Q50 6 85 6 Q120 6 120 40 Z" fill="${color}" ${ink(4)}/><rect x="46" y="32" width="78" height="14" rx="7" fill="${pom}" ${ink(3.5)}/><circle cx="85" cy="2" r="9" fill="${pom}" ${ink(3)}/>`;

const scarf = (a: string, b: string) => `<path d="M88 98 Q110 110 132 98 L134 110 Q110 122 86 110 Z" fill="${a}" ${ink(3)}/><path d="M122 106 L128 150 L114 150 L112 110 Z" fill="${a}" ${ink(3)}/><path d="M114 128 L128 128 M114 140 L128 140" stroke="${b}" stroke-width="4"/>`;

const maeHair = `<g transform="${ADULT_HEAD}"><path d="M50 40 Q36 80 50 110 L66 104 Q56 76 62 48 Z M120 40 Q134 80 120 110 L104 104 Q114 76 108 48 Z" fill="${P.woodDark}" ${ink(4)}/></g>`;

const maeHead = kidFace({
  skin: P.skinTan,
  skinShade: P.skinTanShade,
  hairFront: () => `<path d="M51 50 Q48 14 85 14 Q122 14 119 50 Q106 28 85 28 Q64 28 51 50 Z" fill="${P.woodDark}" ${ink(4.5)}/>` + beanie(GREEN, SNOW),
  mouth: (p) => (p === "cheer" ? openMouth : smile),
});

const mae: Adult = { head: maeHead, skin: P.skinTan, top: RED, topArt: () => `<path d="M72 130 L82 122 L92 130 L102 122 L112 130 L122 122 L132 130 L142 122 L152 130" stroke="${SNOW}" stroke-width="5" fill="none"/><path d="M72 146 L152 146" stroke="${SNOW}" stroke-width="3"/>`, bottom: "#3f5fa8", skirt: false, shoes: P.woodDark };

const kidOf = (k: Festa, shirt: string, shade: string, hair?: (p: Pose) => string): Festa => ({ ...k, shirt, shirtShade: shade, shirtArt: (id) => `<defs><clipPath id="${id}"><path d="M62 94 Q85 86 108 94 L114 148 L56 148 Z"/></clipPath></defs><path d="M62 94 Q85 86 108 94 L114 148 L56 148 Z" fill="${shirt}"/>`, ...(hair ? { hairFront: hair } : {}) });

function maeAponta(frame: "a" | "b") {
  const s = P.skinTan;
  const up = frame === "a" ? [56, 40] : [48, 30];
  const front = limb(`M80 112 Q66 80 ${up[0]} ${up[1]}`, RED, 22) + aHand(up[0] - 2, up[1] - 4, s) + limb("M140 112 Q158 140 170 166", RED, 22) + aHand(172, 168, s);
  const k = kidOf(SEATED.trancas, "#3f7fe0", "#2f62b4", (p) => SEATED.trancas.hairFront(p) + santaHat);
  const kidArms = limb("M64 98 Q48 110 40 124", k.shirt, 18) + hand(38, 126, k.skin) + (frame === "a" ? limb("M106 98 Q122 76 126 54", k.shirt, 18) + hand(126, 50, k.skin) : limb("M106 98 Q128 70 136 46", k.shirt, 18) + hand(136, 42, k.skin));
  return adultIn(maeHair + adultLegs(mae, frame === "a" ? "stand" : "a") + adultTorso(mae, `mae-x-${frame}`) + front + adultHead(maeHead, "cheer") + smallKid(k, "relaxed", kidArms, 160, 108, 0.73, "cheer"));
}

function songbook(dx: number) {
  return `<path d="M${92 + dx} 128 L${110 + dx} 134 L${128 + dx} 128 L${128 + dx} 158 L${110 + dx} 164 L${92 + dx} 158 Z" fill="${RED}" ${ink(3.5)}/><path d="M${96 + dx} 130 L${110 + dx} 135 L${124 + dx} 130 L${124 + dx} 154 L${110 + dx} 159 L${96 + dx} 154 Z" fill="${P.paper}"/><path d="M${110 + dx} 135 L${110 + dx} 159" stroke="${P.ink}" stroke-width="2"/>`;
}

const cantorHead = kidFace({
  skin: P.skinBrown,
  skinShade: P.skinBrownShade,
  hairFront: () => `<path d="M52 46 Q52 20 85 18 Q118 20 118 46 Q102 34 85 34 Q68 34 52 46 Z" fill="${P.ink}" ${ink(4)}/>` + santaHat,
  mouth: (p) => `<path d="M64 62 Q85 92 106 62 Q100 84 85 86 Q70 84 64 62 Z" fill="${P.ink}" opacity="0.85"/>` + (p === "cheer" ? singing : smile),
});

const cantor: Adult = { head: cantorHead, skin: P.skinBrown, top: GREEN, bottom: "#4a3a6e", skirt: false, shoes: P.ink };

const cantoraHair = `<g transform="${ADULT_HEAD}"><path d="M48 40 Q30 90 46 120 L64 112 Q54 80 60 48 Z M122 40 Q140 90 124 120 L106 112 Q116 80 110 48 Z" fill="${P.tangerineDeep}" ${ink(4)}/></g>`;

const cantoraHead = kidFace({
  skin: P.skinFair,
  skinShade: P.skinFairShade,
  hairFront: () => `<path d="M50 48 Q46 14 85 12 Q124 14 120 48 Q108 26 85 26 Q62 26 50 48 Z" fill="${P.tangerineDeep}" ${ink(4.5)}/><circle cx="50" cy="54" r="12" fill="${RED}" ${ink(3)}/><circle cx="120" cy="54" r="12" fill="${RED}" ${ink(3)}/><path d="M50 44 Q85 -4 120 44" stroke="${P.ink}" stroke-width="6" fill="none"/>`,
  mouth: (p) => (p === "cheer" ? singing : smile),
});

const cantora: Adult = { head: cantoraHead, skin: P.skinFair, top: "#7b62c4", topArt: () => `<path d="M110 100 L110 180" stroke="${GOLD}" stroke-width="3"/><circle cx="104" cy="124" r="3" fill="${GOLD}"/><circle cx="104" cy="146" r="3" fill="${GOLD}"/>`, bottom: "#5a4790", skirt: true, shoes: RED };

function carolers(a: Adult, k: Kid, id: string, frame: "a" | "b", withScarf: boolean) {
  const s = a.skin;
  const dx = frame === "a" ? 0 : 2;
  const front = limb("M80 112 Q84 146 98 150", a.top, 22) + limb("M140 112 Q136 146 122 150", a.top, 22) + songbook(dx) + aHand(98, 152, s) + aHand(122, 152, s);
  return adultIn((a === cantora ? cantoraHair : "") + adultLegs(a, "stand") + adultTorso(a, `${id}-${frame}`) + (withScarf ? scarf(RED, SNOW) : "") + front + adultHead(k, frame === "a" ? "idle" : "cheer") + (frame === "b" ? note(196, 20) : note(204, 40)));
}

const vovoHead = kidFace({
  skin: P.skinFair,
  skinShade: P.skinFairShade,
  hairFront: () => `<path d="M50 50 Q48 36 58 32 Q60 44 56 52 Z M120 50 Q122 36 112 32 Q110 44 114 52 Z" fill="${P.white}" ${ink(3.5)}/>` + beanie(RED, SNOW),
  mouth: (p) => `<circle cx="72.8" cy="49" r="10.5" fill="none" ${ink(3)}/><circle cx="97.2" cy="49" r="10.5" fill="none" ${ink(3)}/><path d="M83.3 48 L86.7 48" stroke="${P.ink}" stroke-width="3"/><path d="M71 63.5 Q78 57 85 62.5 Q92 57 99 63.5 Q92 68.5 85 65.2 Q78 68.5 71 63.5 Z" fill="${P.white}" ${ink(2.5)}/>` + (p === "cheer" ? openMouth : smile),
});

const vovo: Adult = { head: vovoHead, skin: P.skinFair, top: "#8a5a33", bottom: "#4b5a78", skirt: false, shoes: P.woodDark };

function vovoCachecol(frame: "a" | "b") {
  const s = P.skinFair;
  const cane = `<path d="M70 168 L60 246" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M70 168 L60 246" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/><path d="M70 168 Q72 150 56 152" stroke="${P.ink}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M70 168 Q72 150 56 152" stroke="${P.wood}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const wave = frame === "a" ? limb("M140 112 Q160 120 166 150", "#8a5a33", 22) + aHand(168, 154, s) : limb("M140 112 Q166 86 172 50", "#8a5a33", 22) + aHand(174, 46, s) + `<path d="M186 30 L196 22 M192 50 L204 50" stroke="${P.sunPale}" stroke-width="3" stroke-linecap="round"/>`;
  return adultIn(adultLegs(vovo, "stand") + adultTorso(vovo, `vovo-c-${frame}`) + scarf(GREEN, RED) + limb("M80 112 Q66 140 70 166", "#8a5a33", 22) + cane + aHand(70, 168, s) + wave + adultHead(vovoHead, frame === "a" ? "idle" : "cheer"));
}

const mocaHead = kidFace({
  skin: P.skinDeep,
  skinShade: P.skinDeepShade,
  hairBack: `<circle cx="48" cy="40" r="20" fill="${P.plum900}" ${ink(4)}/><circle cx="122" cy="40" r="20" fill="${P.plum900}" ${ink(4)}/><circle cx="85" cy="16" r="24" fill="${P.plum900}" ${ink(4)}/>`,
  hairFront: () => `<path d="M52 46 Q52 18 85 16 Q118 18 118 46 Q102 30 85 30 Q68 30 52 46 Z" fill="${P.plum900}" ${ink(4.5)}/><path d="M60 26 Q85 14 110 26" stroke="${GOLD}" stroke-width="6" fill="none"/>`,
  mouth: (p) => (p === "cheer" ? `<path d="M76 68 Q85 76 94 68" fill="none" stroke="${P.ink}" stroke-width="4.5" stroke-linecap="round"/>` : smile),
});

const moca: Adult = { head: mocaHead, skin: P.skinDeep, top: "#f06ba8", topArt: () => `<path d="M76 150 L144 150" stroke="${P.white}" stroke-width="4"/>`, bottom: "#3f5fa8", skirt: true, shoes: P.white };

function giftStack(dx: number, tilt: number) {
  const box = (x: number, y: number, w: number, h: number, body: string, rib: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${body}" ${ink(3)}/><rect x="${x + w / 2 - 4}" y="${y}" width="8" height="${h}" fill="${rib}"/>`;
  return `<g transform="rotate(${tilt} 110 150)">` + box(80 + dx, 124, 64, 36, "#3f7fe0", GOLD) + box(88 + dx * 1.6, 92, 50, 32, RED, SNOW) + box(96 + dx * 2.4, 66, 36, 26, GOLD, RED) + `<path d="M${114 + dx * 2.4} 66 Q${104 + dx * 2.4} 54 ${100 + dx * 2.4} 62 Q${106 + dx * 2.4} 68 ${114 + dx * 2.4} 66 Q${124 + dx * 2.4} 54 ${128 + dx * 2.4} 62 Q${122 + dx * 2.4} 68 ${114 + dx * 2.4} 66 Z" fill="${RED}" ${ink(2.5)}/></g>`;
}

function mocaPresentes(frame: "a" | "b") {
  const s = P.skinDeep;
  const dx = frame === "a" ? 0 : 4;
  const tilt = frame === "a" ? -2 : 3;
  const front = limb("M80 112 Q74 146 84 156", "#f06ba8", 22) + limb("M140 112 Q146 146 138 156", "#f06ba8", 22) + giftStack(dx, tilt) + aHand(84, 158, s) + aHand(138, 158, s);
  return adultIn(adultLegs(moca, frame === "a" ? "a" : "b") + adultTorso(moca, `moca-x-${frame}`) + front + adultHead(mocaHead, frame === "a" ? "idle" : "cheer"));
}

const enroladoHead = kidFace({
  skin: P.skinLight,
  skinShade: P.skinLightShade,
  hairFront: () => `<path d="M52 44 Q50 14 85 14 Q120 14 118 44 Q112 24 96 28 Q84 20 72 28 Q58 26 52 44 Z" fill="${P.woodDeep}" ${ink(4.5)}/>`,
  mouth: () => `<ellipse cx="85" cy="70" rx="6" ry="7" fill="#7a2a33" ${ink(3.5)}/>`,
  brows: () => worried,
});

const enrolado: Adult = { head: enroladoHead, skin: P.skinLight, top: "#3f7fe0", bottom: "#4a3a6e", skirt: false, shoes: P.woodDark };

function enroladoArt(frame: "a" | "b") {
  const s = P.skinLight;
  const [l, r] = frame === "a" ? [[40, 96], [182, 80]] : [[44, 70], [178, 104]];
  const front = limb(`M80 112 Q58 112 ${l[0]} ${l[1]}`, enrolado.top, 22) + limb(`M140 112 Q162 108 ${r[0]} ${r[1]}`, enrolado.top, 22) + aHand(l[0] - 2, l[1] - 2, s) + aHand(r[0] + 2, r[1] - 2, s);
  const wire = `M${l[0]} ${l[1]} Q70 118 120 104 Q150 96 160 130 Q120 150 80 136 Q60 160 110 170 Q150 176 150 200 Q110 214 84 196 M120 104 Q150 92 ${r[0]} ${r[1]} M84 196 Q70 232 102 244`;
  let o = `<path d="${wire}" stroke="${P.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${wire}" stroke="#2f6a3e" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  const pts = [[66, 112], [96, 112], [132, 100], [156, 116], [140, 140], [100, 140], [76, 150], [100, 168], [134, 172], [146, 196], [112, 204], [88, 198], [86, 226], [102, 242], [170, 88], [52, 100]];
  pts.forEach(([x, y], i) => {
    const c = BULB[(i + (frame === "a" ? 0 : 2)) % BULB.length];
    o += `<circle cx="${x}" cy="${y}" r="11" fill="${c}" opacity="0.35"/><ellipse cx="${x}" cy="${y}" rx="5.5" ry="7" fill="${c}" ${ink(2)}/>`;
  });
  return adultIn(adultLegs(enrolado, frame === "a" ? "a" : "b") + adultTorso(enrolado, `enrolado-${frame}`) + front + o + adultHead(enroladoHead, "cheer") + `<path d="M58 26 Q52 16 58 8 M162 26 Q168 16 162 8" stroke="${P.skyPale}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
}

const pendHead = kidFace({
  skin: P.skinTan,
  skinShade: P.skinTanShade,
  hairFront: () => `<path d="M54 44 Q56 20 85 18 Q114 20 116 44 Q100 32 85 32 Q70 32 54 44 Z" fill="${P.ink}" ${ink(4)}/><path d="M50 30 L120 30 L118 20 Q85 10 52 20 Z" fill="${P.sun}" ${ink(3.5)}/><path d="M50 30 L132 30" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>`,
  mouth: (p) => (p === "cheer" ? openMouth : `<path d="M78 70 L92 70" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>`),
});

const pend: Adult = { head: pendHead, skin: P.skinTan, top: "#e8a12a", bottom: "#3f5fa8", skirt: false, shoes: P.woodDark };

function pendurando(frame: "a" | "b") {
  const s = P.skinTan;
  const [l, r] = frame === "a" ? [[60, -6], [158, 0]] : [[56, 0], [162, -8]];
  const front = limb(`M80 112 Q66 70 ${l[0]} ${l[1]}`, pend.top, 22) + limb(`M140 112 Q156 70 ${r[0]} ${r[1]}`, pend.top, 22);
  const sagY = frame === "a" ? 20 : 26;
  const sag = `M${l[0]} ${l[1]} Q110 ${sagY} ${r[0]} ${r[1]}`;
  let o = `<path d="${sag}" stroke="${P.ink}" stroke-width="3" fill="none"/>`;
  for (let k = 1; k < 6; k += 1) {
    const t = k / 6;
    const x = (1 - t) * (1 - t) * l[0] + 2 * (1 - t) * t * 110 + t * t * r[0];
    const y = (1 - t) * (1 - t) * l[1] + 2 * (1 - t) * t * sagY + t * t * r[1];
    o += `<ellipse cx="${x.toFixed(1)}" cy="${(y + 7).toFixed(1)}" rx="5" ry="7" fill="${BULB[(k + (frame === "a" ? 0 : 1)) % BULB.length]}" ${ink(2)}/>`;
  }
  return adultIn(adultLegs(pend, "stand") + adultTorso(pend, `pend-${frame}`) + front + adultHead(pendHead, frame === "a" ? "idle" : "cheer") + o + aHand(l[0], l[1], s) + aHand(r[0], r[1], s));
}

function kidBoneco(frame: "a" | "b") {
  const k: Festa = { ...SEATED.pipoqueira, legs: "relaxed", cleats: false, socks: SNOW, shoes: P.ink };
  const tilt = frame === "a" ? -4 : 4;
  const hatted: Kid = { ...k, hairFront: (p) => SEATED.pipoqueira.hairFront(p) + `<rect x="64" y="-14" width="42" height="34" fill="${P.ink}"/><rect x="54" y="16" width="62" height="9" rx="4" fill="${P.ink}"/><rect x="64" y="8" width="42" height="7" fill="${RED}"/>` };
  const arm = (x0: number, y0: number, x1: number, y1: number) => `<path d="M${x0} ${y0} L${x1} ${y1} M${(x0 + x1) / 2} ${(y0 + y1) / 2} L${(x0 + x1) / 2 + (x1 > x0 ? 6 : -6)} ${(y0 + y1) / 2 - 14}" stroke="${P.ink}" stroke-width="9" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1} M${(x0 + x1) / 2} ${(y0 + y1) / 2} L${(x0 + x1) / 2 + (x1 > x0 ? 6 : -6)} ${(y0 + y1) / 2 - 14}" stroke="${P.woodDeep}" stroke-width="5" stroke-linecap="round"/>`;
  const body = `<g transform="rotate(${tilt} 85 150)"><circle cx="85" cy="146" r="40" fill="${SNOW}" ${ink(4.5)}/><circle cx="85" cy="104" r="26" fill="${SNOW}" ${ink(4.5)}/>${[96, 112, 136, 156].map((y) => `<circle cx="85" cy="${y}" r="4" fill="${P.ink}"/>`).join("")}<path d="M62 90 Q85 100 108 90 L108 100 Q85 110 62 100 Z" fill="${RED}" ${ink(2.5)}/></g>`;
  const arms = frame === "a" ? arm(58, 112, 26, 86) + arm(112, 112, 142, 136) : arm(58, 112, 30, 136) + arm(112, 112, 146, 84);
  return standIn(legs(k) + body + arms + head(hatted, frame === "a" ? "idle" : "cheer"));
}

function kidBola(frame: "a" | "b") {
  const k: Festa = { ...SEATED.milheiro, legs: frame === "a" ? "relaxed" : "ready", cleats: true, shirt: RED, shirtShade: "#b8322c", shorts: SNOW, hairFront: () => `<path d="M54 40 Q56 14 85 12 Q114 14 116 40 Q100 30 85 30 Q70 30 54 40 Z" fill="${P.woodDark}" ${ink(4.5)}/>` + santaHat };
  const ball = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="18" fill="${P.white}" ${ink(3.5)}/><path d="M${x} ${y - 8} L${x + 8} ${y - 2} L${x + 5} ${y + 7} L${x - 5} ${y + 7} L${x - 8} ${y - 2} Z" fill="${P.ink}"/>`;
  const arms = frame === "a" ? limb("M64 98 Q54 120 70 128", k.shirt, 18) + limb("M106 98 Q116 120 100 128", k.shirt, 18) + ball(85, 130) + hand(70, 130, k.skin) + hand(100, 130, k.skin) : limb("M64 98 Q46 60 70 6", k.shirt, 18) + limb("M106 98 Q124 60 100 6", k.shirt, 18) + hand(70, 4, k.skin) + hand(100, 4, k.skin);
  const torso = `<path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${k.shirt}" ${ink(5)}/><rect x="78" y="108" width="14" height="22" rx="3" fill="${SNOW}"/>`;
  const shorts = `<path d="M60 136 L110 136 L113 160 L88 162 L85 150 L82 162 L57 160 Z" fill="${k.shorts}" ${ink(4.5)}/>`;
  return standIn(legs(k) + shorts + torso + arms + head(k, frame === "a" ? "idle" : "cheer") + (frame === "b" ? ball(85, -14) : ""));
}

function caoRena(frame: "a" | "b") {
  const W = 170;
  const H = 150;
  const fur = "#c98b4a";
  const tail = frame === "a" ? "M38 118 Q14 104 18 78" : "M38 118 Q8 116 6 92";
  let o = `<path d="${tail}" stroke="${P.ink}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="${fur}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M40 146 Q34 96 64 84 Q96 76 104 108 L108 146 Z" fill="${fur}" ${ink(4.5)}/><path d="M86 146 L86 118 M104 146 L104 116" stroke="${P.ink}" stroke-width="3"/>`;
  o += `<path d="M84 96 Q80 58 104 50 Q134 44 144 66 Q150 80 140 90 Q120 100 98 98 Z" fill="${fur}" ${ink(4.5)}/><ellipse cx="146" cy="74" rx="9" ry="7" fill="${P.ink}"/><circle cx="118" cy="64" r="4.5" fill="${P.ink}"/>`;
  o += `<path d="M92 56 Q80 66 86 86 Q96 76 98 60 Z" fill="#9a5f30" ${ink(3.5)}/>`;
  o += frame === "b" ? `<path d="M126 88 Q132 100 138 88" fill="#e2453c" ${ink(2.5)}/>` : `<path d="M124 86 Q132 92 140 86" stroke="${P.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M94 52 Q112 40 128 48" stroke="${P.ink}" stroke-width="6" fill="none"/><path d="M94 52 Q112 40 128 48" stroke="${RED}" stroke-width="3" fill="none"/>`;
  for (const [x, d] of [[100, -1], [124, 1]] as const) {
    const path = `M${x} 48 Q${x + d * 4} 30 ${x + d * 10} 18 M${x + d * 3} 34 L${x + d * 14} 30 M${x + d * 7} 26 L${x + d * 2} 14`;
    o += `<path d="${path}" stroke="${P.ink}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${path}" stroke="#8a5a33" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  o += `<path d="M86 100 Q104 110 122 100" stroke="${P.ink}" stroke-width="8" fill="none"/><path d="M86 100 Q104 110 122 100" stroke="${GREEN}" stroke-width="5" fill="none"/><circle cx="104" cy="108" r="6" fill="${GOLD}" ${ink(2)}/>`;
  return framed(W, H, o);
}

const regata = (id: string) => `<defs><clipPath id="${id}"><path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z"/></clipPath></defs><path d="M62 94 Q85 86 108 94 L110 148 L60 148 Z" fill="${P.white}"/><g clip-path="url(#${id})"><path d="M62 94 Q70 110 66 120 M108 94 Q100 110 104 120" stroke="${P.skinFair}" stroke-width="10" fill="none"/></g>`;

const ranzinza: Festa = {
  skin: P.skinFair,
  skinShade: P.skinFairShade,
  socks: P.skinFair,
  number: "",
  cleats: false,
  legs: "relaxed",
  arms: () => "",
  brows: () => grumpyBrows,
  shirt: P.white,
  shirtShade: P.cream2,
  shorts: "#3f6fd8",
  shoes: P.sky,
  skirt: false,
  idlePose: "fan",
  cheerPose: "fanUp",
  shirtArt: regata,
  hairFront: () => `<path d="M50 52 Q48 38 58 34 Q60 46 56 54 Z M120 52 Q122 38 112 34 Q110 46 114 54 Z" fill="#b9b4c9" ${ink(3.5)}/><path d="M118 30 Q124 40 120 46 Q114 40 118 30 Z" fill="${P.skyPale}" ${ink(2)}/>`,
  mouth: () => frown,
};

export function natalVizinhosSheet(): Sheet {
  const out: Sheet = {};
  for (const frame of ["a", "b"] as const) {
    out[`mae-aponta-${frame}`] = maeAponta(frame);
    out[`cantor-${frame}`] = carolers(cantor, cantorHead, "cantor", frame, true);
    out[`cantora-${frame}`] = carolers(cantora, cantoraHead, "cantora", frame, false);
    out[`vovo-cachecol-${frame}`] = vovoCachecol(frame);
    out[`moca-presentes-${frame}`] = mocaPresentes(frame);
    out[`enrolado-${frame}`] = enroladoArt(frame);
    out[`pendurando-${frame}`] = pendurando(frame);
    out[`kid-boneco-${frame}`] = thin(kidBoneco(frame), FINISH_LINE);
    out[`kid-bola-${frame}`] = thin(kidBola(frame), FINISH_LINE);
    out[`cao-rena-${frame}`] = caoRena(frame);
  }
  for (const pose of ["idle", "cheer"] as const) out[`seat-ranzinza-${pose}`] = thin(seated("x-ranzinza", ranzinza, pose), CROWD_LINE);
  return out;
}
