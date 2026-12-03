import { dadHead } from "./characters";
import { ink, limb, P, svg, type Sheet } from "./kit";

const DOG = { fur: "#d89a4e", furShade: "#b87a34", belly: "#f6e2bd", ear: "#8a5a2a", collar: P.tomato };

export type DogPose = "walk" | "sniff" | "happy" | "alert" | "sleep";

function dogHead(x: number, y: number, pose: DogPose) {
  const eye =
    pose === "happy"
      ? `<path d="M${x + 3} ${y - 5} Q${x + 9} ${y - 12} ${x + 15} ${y - 5}" fill="none" ${ink(3.2)}/>`
      : pose === "sniff"
        ? `<path d="M${x + 3} ${y - 6} Q${x + 9} ${y - 1} ${x + 15} ${y - 6}" fill="none" ${ink(3.2)}/>`
        : `<ellipse cx="${x + 9}" cy="${y - 6}" rx="${pose === "alert" ? 6.5 : 5.5}" ry="${pose === "alert" ? 7.5 : 6.5}" fill="${P.white}" ${ink(2.2)}/><circle cx="${x + 11}" cy="${y - 5}" r="3.4" fill="${P.ink}"/><circle cx="${x + 12.2}" cy="${y - 7}" r="1.3" fill="${P.white}"/>`;
  const earUp = pose === "alert" || pose === "happy";
  const ear = earUp
    ? `<path d="M${x - 10} ${y - 16} Q${x - 20} ${y - 40} ${x - 2} ${y - 32} Q${x + 4} ${y - 24} ${x - 2} ${y - 14} Z" fill="${DOG.ear}" ${ink(2.8)}/>`
    : `<path d="M${x - 8} ${y - 18} Q${x - 26} ${y - 16} ${x - 20} ${y + 10} Q${x - 10} ${y + 14} ${x - 4} ${y - 4} Z" fill="${DOG.ear}" ${ink(2.8)}/>`;
  const tongue = pose === "happy" ? `<path d="M${x + 22} ${y + 8} Q${x + 24} ${y + 20} ${x + 30} ${y + 16} Q${x + 30} ${y + 9} ${x + 27} ${y + 7} Z" fill="${P.bubblegum}" ${ink(2)}/>` : "";
  return `<ellipse cx="${x}" cy="${y}" rx="22" ry="20" fill="${DOG.fur}" ${ink(3.2)}/>
    <path d="M${x + 10} ${y - 2} Q${x + 24} ${y - 4} ${x + 29} ${y + 4} Q${x + 30} ${y + 13} ${x + 20} ${y + 14} Q${x + 10} ${y + 14} ${x + 6} ${y + 8} Z" fill="${DOG.belly}" ${ink(3)}/>
    <ellipse cx="${x + 28}" cy="${y + 3}" rx="5" ry="4.2" fill="${P.ink}"/><circle cx="${x + 27}" cy="${y + 1.5}" r="1.4" fill="${P.white}"/>
    <path d="M${x + 15} ${y + 11} Q${x + 19} ${y + 14} ${x + 23} ${y + 11}" fill="none" ${ink(2.2)}/>
    ${tongue}${eye}${ear}`;
}

const DOG_VB = "-58 -100 140 110";

function dogSide(pose: Exclude<DogPose, "sleep">) {
  const tilt = pose === "happy" ? -14 : pose === "sniff" ? 6 : 0;
  const head = pose === "sniff" ? { x: 30, y: -18 } : pose === "happy" ? { x: 26, y: -58 } : { x: 26, y: -50 };
  const stride = pose === "walk" ? 6 : 0;
  const paw = (x: number, y: number, c: string) => `<ellipse cx="${x + 2}" cy="${y}" rx="7" ry="4.5" fill="${c}" ${ink(2.6)}/>`;
  const legs = pose === "happy"
    ? `${limb("M14 -26 Q24 -36 30 -30", DOG.fur, 15)}${limb("M-22 -20 L-26 -6", DOG.fur, 15)}${paw(-26, -4, DOG.belly)}${limb("M-10 -20 L-6 -6", DOG.furShade, 15)}${paw(-6, -4, DOG.belly)}`
    : `${limb(`M4 -22 L${2 - stride} -6`, DOG.furShade, 15)}${paw(2 - stride, -4, DOG.belly)}${limb(`M-30 -22 L${-28 + stride} -6`, DOG.furShade, 15)}${paw(-28 + stride, -4, DOG.belly)}${limb(`M16 -22 L${18 + stride} -6`, DOG.fur, 15)}${paw(18 + stride, -4, DOG.belly)}${limb(`M-18 -22 L${-20 - stride} -6`, DOG.fur, 15)}${paw(-20 - stride, -4, DOG.belly)}`;
  const tailUp = pose === "sniff" ? "M-38 -34 Q-52 -50 -44 -62" : pose === "alert" ? "M-38 -34 Q-50 -46 -48 -60" : "M-38 -34 Q-56 -44 -50 -58";
  return svg(DOG_VB, `
    <ellipse cx="0" cy="0" rx="40" ry="5" fill="#000" opacity="0"/>
    <path d="${tailUp}" fill="none" stroke="${P.ink}" stroke-width="12" stroke-linecap="round"/><path d="${tailUp}" fill="none" stroke="${DOG.fur}" stroke-width="6" stroke-linecap="round"/>
    <g transform="rotate(${tilt} 0 -30)">
      ${legs}
      <ellipse cx="-6" cy="-32" rx="34" ry="17" fill="${DOG.fur}" ${ink(3.5)}/>
      <path d="M-30 -24 Q-6 -14 22 -22 Q12 -16 -6 -16 Q-22 -16 -30 -24 Z" fill="${DOG.belly}"/>
      <ellipse cx="-14" cy="-38" rx="10" ry="6" fill="${DOG.furShade}" opacity="0.6"/>
    </g>
    <path d="M${head.x - 14} ${head.y + 8} Q${head.x - 6} ${head.y + 16} ${head.x + 4} ${head.y + 12}" fill="none" stroke="${DOG.collar}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="${head.x - 4}" cy="${head.y + 16}" r="3.5" fill="${P.sun}" ${ink(1.5)}/>
    ${dogHead(head.x, head.y, pose)}
    ${pose === "sniff" ? `<path d="M${head.x + 40} ${head.y - 2} q4 -4 8 0 M${head.x + 40} ${head.y + 6} q4 -4 8 0" fill="none" stroke="${P.white}" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>` : ""}
    ${pose === "happy" ? `<path d="M${head.x + 34} ${head.y - 24} l4 -8 M${head.x + 42} ${head.y - 16} l8 -4" fill="none" ${ink(3)}/>` : ""}`);
}

function dogSleep() {
  return svg("-50 -56 100 62", `
    <path d="M-36 -18 Q-46 -36 -24 -42 Q4 -50 30 -38 Q46 -28 38 -12 Q20 -4 -10 -6 Q-30 -6 -36 -18 Z" fill="${DOG.fur}" ${ink(3.5)}/>
    <path d="M-30 -14 Q-8 -8 24 -12" fill="none" stroke="${DOG.furShade}" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 -38 Q48 -30 44 -14 Q30 -8 18 -14" fill="none" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M30 -38 Q48 -30 44 -14 Q30 -8 18 -14" fill="none" stroke="${DOG.fur}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="-20" cy="-24" rx="17" ry="14" fill="${DOG.fur}" ${ink(3)}/>
    <path d="M-34 -22 Q-46 -20 -42 -6 Q-32 -2 -28 -14 Z" fill="${DOG.ear}" ${ink(2.6)}/>
    <path d="M-12 -22 Q2 -22 6 -14 Q4 -8 -6 -8 Q-14 -10 -14 -16 Z" fill="${DOG.belly}" ${ink(2.6)}/>
    <ellipse cx="5" cy="-15" rx="3.5" ry="3" fill="${P.ink}"/>
    <path d="M-24 -26 Q-19 -22 -14 -26" fill="none" ${ink(2.6)}/>
    <path d="M-8 -12 Q-4 -6 4 -8" fill="none" stroke="${DOG.collar}" stroke-width="5" stroke-linecap="round"/><circle cx="-2" cy="-6" r="3" fill="${P.sun}" ${ink(1.4)}/>`);
}

const CAT = { fur: "#2a2342", furHi: "#433a63", eye: "#c8f07a" };

export type CatPose = "idle" | "ready" | "swipe";

function cat(pose: CatPose) {
  const crouch = pose === "ready" ? 6 : 0;
  const hy = -50 + crouch;
  const eyes =
    pose === "idle"
      ? `<path d="M-14 ${hy} Q-9 ${hy - 3} -4 ${hy} M4 ${hy} Q9 ${hy - 3} 14 ${hy}" fill="none" stroke="${CAT.eye}" stroke-width="3.2" stroke-linecap="round"/>`
      : [-9, 9].map((x) => `<ellipse cx="${x}" cy="${hy}" rx="6" ry="6.5" fill="${CAT.eye}" ${ink(1.8)}/><ellipse cx="${x + 1}" cy="${hy}" rx="1.6" ry="5" fill="${P.ink}"/>`).join("");
  const tail = pose === "ready" ? "M14 -10 Q38 -20 30 -50 Q28 -60 36 -62" : "M14 -8 Q40 -8 36 -30 Q34 -40 26 -38";
  const paw = pose === "swipe" ? `${limb("M12 -24 Q30 -30 42 -26", CAT.fur, 11)}<ellipse cx="44" cy="-26" rx="7" ry="5.5" fill="${CAT.fur}" ${ink(2.6)}/><path d="M48 -32 l6 -4 M50 -26 l7 0 M48 -20 l6 4" fill="none" stroke="${P.white}" stroke-width="2.2" stroke-linecap="round"/>` : "";
  return svg("-34 -84 96 90", `
    <path d="${tail}" fill="none" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${CAT.fur}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M-20 -4 Q-24 -30 -10 -38 L10 -38 Q24 -30 20 -4 Z" fill="${CAT.fur}" ${ink(3.2)}/>
    <path d="M-6 -30 Q0 -26 6 -30 L6 -10 Q0 -6 -6 -10 Z" fill="${CAT.furHi}"/>
    <ellipse cx="-11" cy="-3" rx="8" ry="4.5" fill="${CAT.fur}" ${ink(2.6)}/>
    ${pose === "swipe" ? "" : `<ellipse cx="11" cy="-3" rx="8" ry="4.5" fill="${CAT.fur}" ${ink(2.6)}/>`}
    ${paw}
    <path d="M-20 ${hy - 6} L-18 ${hy - 30} L-4 ${hy - 16} Z M20 ${hy - 6} L18 ${hy - 30} L4 ${hy - 16} Z" fill="${CAT.fur}" ${ink(2.8)}/>
    <path d="M-16 ${hy - 12} L-15 ${hy - 23} L-8 ${hy - 16} Z M16 ${hy - 12} L15 ${hy - 23} L8 ${hy - 16} Z" fill="${P.bubblegum}" opacity="0.8"/>
    <ellipse cx="0" cy="${hy}" rx="21" ry="17" fill="${CAT.fur}" ${ink(3.2)}/>
    ${eyes}
    <path d="M-2.5 ${hy + 6} L2.5 ${hy + 6} L0 ${hy + 9} Z" fill="${P.bubblegum}"/>
    <path d="M0 ${hy + 9} Q-3 ${hy + 13} -6 ${hy + 11} M0 ${hy + 9} Q3 ${hy + 13} 6 ${hy + 11}" fill="none" stroke="${CAT.furHi}" stroke-width="2" stroke-linecap="round"/>
    <path d="M-8 ${hy + 7} L-26 ${hy + 4} M-8 ${hy + 10} L-25 ${hy + 12} M8 ${hy + 7} L26 ${hy + 4} M8 ${hy + 10} L25 ${hy + 12}" stroke="#d9ccff" stroke-width="1.5" opacity="0.85"/>
    <path d="M-12 ${hy - 13} Q-6 ${hy - 16} 0 ${hy - 14}" fill="none" stroke="${CAT.furHi}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-8 -34 Q0 -30 8 -34" fill="none" stroke="${P.sun}" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-30" r="3" fill="${P.sun}" ${ink(1.2)}/>
    ${pose === "ready" ? `<path d="M-28 ${hy - 26} l-6 -6 M28 ${hy - 26} l6 -6" fill="none" ${ink(2.6)}/>` : ""}`);
}

type Look = "down" | "left" | "right" | "up";

const PJ = "#7d98c6";
const PJ_HI = "#a9bfe0";

function dadSeated(mood: string, look: Look) {
  const asleep = mood === "sleep" || mood === "stir";
  const headTilt = mood === "sleep" ? 18 : mood === "stir" ? 10 : 0;
  const headX = mood === "sleep" ? 8 : 0;
  const arms =
    mood === "angry"
      ? `${limb("M-24 -58 Q-42 -76 -36 -96", PJ, 14)}<circle cx="-36" cy="-98" r="7" fill="${P.skinTan}" ${ink(2.6)}/>${limb("M24 -58 Q34 -44 26 -34", PJ, 14)}<circle cx="26" cy="-32" r="7" fill="${P.skinTan}" ${ink(2.6)}/>`
      : mood === "sleepy"
        ? `${limb("M-24 -58 Q-34 -44 -26 -34", PJ, 14)}<circle cx="-26" cy="-32" r="7" fill="${P.skinTan}" ${ink(2.6)}/>${limb("M24 -58 Q36 -76 16 -92", PJ, 14)}<circle cx="14" cy="-94" r="7" fill="${P.skinTan}" ${ink(2.6)}/>`
        : `${limb("M-24 -58 Q-36 -42 -30 -30", PJ, 14)}<circle cx="-30" cy="-28" r="7" fill="${P.skinTan}" ${ink(2.6)}/>${limb("M24 -58 Q36 -42 30 -30", PJ, 14)}<circle cx="30" cy="-28" r="7" fill="${P.skinTan}" ${ink(2.6)}/>`;
  return svg("-52 -150 104 156", `
    ${limb("M-12 -30 L-14 -6", "#5d7cb0", 16)}${limb("M12 -30 L14 -6", "#5d7cb0", 16)}
    <ellipse cx="-15" cy="-2" rx="11" ry="6" fill="#7a4a32" ${ink(3)}/><ellipse cx="15" cy="-2" rx="11" ry="6" fill="#7a4a32" ${ink(3)}/>
    <path d="M-26 -36 Q0 -26 26 -36 L24 -24 Q0 -16 -24 -24 Z" fill="#5d7cb0" ${ink(3)}/>
    <path d="M-28 -60 Q-26 -82 0 -84 Q26 -82 28 -60 L26 -32 Q0 -26 -26 -32 Z" fill="${PJ}" ${ink(3.5)}/>
    <path d="M-14 -80 L-14 -32 M0 -84 L0 -30 M14 -80 L14 -32" stroke="${PJ_HI}" stroke-width="3"/>
    <path d="M-9 -84 L0 -72 L9 -84" fill="#f6f1e4" ${ink(2.5)}/>
    ${arms}
    <g transform="translate(${headX} -106) rotate(${headTilt}) scale(0.36) translate(-100 -110)">${dadHead(asleep ? (mood === "sleep" ? "sleep" : "stir") : mood, look)}</g>
    ${mood === "sleep" ? `<path d="M28 -100 Q30 -94 26 -90" fill="none" stroke="#9fdcff" stroke-width="3" stroke-linecap="round"/>` : ""}`);
}

export function residents(): Sheet {
  const out: Sheet = {};
  const put = (name: string, art: string) => {
    out[name] = { svg: art, res: 2 };
  };
  for (const pose of ["walk", "sniff", "happy", "alert"] as const) put(`dog-${pose}`, dogSide(pose));
  put("dog-sleep", dogSleep());
  for (const pose of ["idle", "ready", "swipe"] as const) put(`cat-${pose}`, cat(pose));
  put("dad-seat-sleep", dadSeated("sleep", "down"));
  put("dad-seat-stir", dadSeated("stir", "down"));
  put("dad-seat-sleepy", dadSeated("sleepy", "down"));
  put("dad-seat-angry", dadSeated("angry", "down"));
  for (const look of ["down", "left", "right", "up"] as const) {
    put(`dad-seat-startled-${look}`, dadSeated("startled", look));
    put(`dad-seat-suspicious-${look}`, dadSeated("suspicious", look));
  }
  return out;
}
