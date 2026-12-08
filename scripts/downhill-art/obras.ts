import { framed, ink, P, type Sheet } from "./kit";

const SKIP = "#f2a33a";
const SKIP_DEEP = "#cf7f24";
const BAG = "#3a3157";
const BAG_SHINE = "#5b5180";
const DIRT = "#c98a5a";
const DIRT_DEEP = "#a86a40";
const DIRT_LIGHT = "#dfa676";

function bag(x: number, y: number, w: number, h: number, tilt: number) {
  return `<g transform="rotate(${tilt} ${x} ${y})"><path d="M${x - w / 2} ${y} Q${x - w / 2 - 6} ${y - h * 0.7} ${x - 8} ${y - h} L${x - 4} ${y - h - 12} L${x + 6} ${y - h - 10} L${x + 8} ${y - h} Q${x + w / 2 + 6} ${y - h * 0.7} ${x + w / 2} ${y} Z" fill="${BAG}" ${ink(4)}/><path d="M${x - w / 4} ${y - h * 0.3} Q${x - w / 5} ${y - h * 0.7} ${x - 4} ${y - h * 0.85}" stroke="${BAG_SHINE}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x - 8} ${y - h - 2} L${x - 14} ${y - h - 16} M${x + 6} ${y - h - 2} L${x + 14} ${y - h - 14}" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/></g>`;
}

function cacamba() {
  const W = 420;
  const H = 230;
  const o: string[] = [];
  o.push(`<path d="M120 64 L150 40 L170 58 L198 30 L230 52 L262 36 L300 66 Z" fill="${P.cream3}" ${ink(4)}/>`);
  o.push(`<rect x="168" y="20" width="16" height="46" rx="3" fill="${P.wood}" ${ink(3.5)}/><rect x="150" y="16" width="52" height="12" rx="3" fill="${P.wood}" ${ink(3.5)}/>`);
  o.push(`<path d="M232 44 L282 24 L292 36 L242 56 Z" fill="${P.sky}" ${ink(3.5)}/>`);
  o.push(`<path d="M84 64 L336 64 L312 196 L108 196 Z" fill="${SKIP}" ${ink(5)}/>`);
  o.push(`<path d="M300 64 L336 64 L312 196 L290 196 Z" fill="${SKIP_DEEP}"/>`);
  o.push(`<path d="M96 96 L324 96 M102 150 L318 150" stroke="${SKIP_DEEP}" stroke-width="5"/>`);
  o.push(`<path d="M84 64 L336 64 L312 196 L108 196 Z" fill="none" ${ink(5)}/>`);
  o.push(`<rect x="74" y="56" width="272" height="16" rx="4" fill="${SKIP}" ${ink(4.5)}/>`);
  o.push(`<path d="M136 112 L164 112 L150 136 Z" fill="${P.ink}" opacity="0.5"/><path d="M254 112 L282 112 L268 136 Z" fill="${P.ink}" opacity="0.5"/>`);
  o.push(`<rect x="110" y="196" width="40" height="18" rx="4" fill="${P.inkSoft}" ${ink(3.5)}/><rect x="270" y="196" width="40" height="18" rx="4" fill="${P.inkSoft}" ${ink(3.5)}/>`);
  o.push(bag(40, H, 62, 70, -6), bag(380, H, 58, 62, 8), bag(346, H, 46, 50, -4));
  o.push(`<path d="M14 ${H} L60 ${H - 6} L66 ${H} Z" fill="${P.cream3}" ${ink(3)}/>`);
  return framed(W, H, o.join(""));
}

function vala() {
  const W = 420;
  const H = 210;
  const o: string[] = [];
  o.push(`<path d="M30 ${H} Q70 112 130 104 Q190 98 230 ${H} Z" fill="${DIRT}" ${ink(4.5)}/>`);
  o.push(`<path d="M60 ${H - 10} Q86 140 126 132 M150 ${H - 20} Q170 150 200 ${H - 4}" stroke="${DIRT_DEEP}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  o.push(`<circle cx="98" cy="160" r="9" fill="${DIRT_LIGHT}" ${ink(3)}/><circle cx="176" cy="176" r="7" fill="${DIRT_LIGHT}" ${ink(3)}/>`);
  o.push(`<path d="M140 120 L188 24" stroke="${P.ink}" stroke-width="11" stroke-linecap="round"/><path d="M140 120 L188 24" stroke="${P.wood}" stroke-width="5" stroke-linecap="round"/>`);
  o.push(`<path d="M178 20 L204 18 M184 10 L196 32" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/>`);
  o.push(`<path d="M124 112 L152 136 L136 158 L108 136 Z" fill="${P.steel}" ${ink(4)}/>`);
  o.push(`<path d="M256 ${H} L272 92 M396 ${H} L380 92 M262 ${H} L246 140 M390 ${H} L406 140" stroke="${P.ink}" stroke-width="10" stroke-linecap="round"/><path d="M256 ${H} L272 92 M396 ${H} L380 92" stroke="${P.wood}" stroke-width="4" stroke-linecap="round"/>`);
  o.push(`<rect x="244" y="78" width="164" height="34" rx="4" fill="${P.white}" ${ink(4.5)}/>`);
  for (let k = 0; k < 4; k += 1) o.push(`<path d="M${258 + k * 38} 110 L${278 + k * 38} 80 L${296 + k * 38} 80 L${276 + k * 38} 110 Z" fill="${P.tomato}"/>`);
  o.push(`<rect x="244" y="78" width="164" height="34" rx="4" fill="none" ${ink(4.5)}/>`);
  o.push(`<circle cx="326" cy="64" r="12" fill="${P.sun}" ${ink(3.5)}/><circle cx="326" cy="64" r="5" fill="${P.white}" opacity="0.8"/><rect x="321" y="74" width="10" height="6" fill="${P.ink}"/>`);
  return framed(W, H, o.join(""));
}

export function obrasSheet(): Sheet {
  return { cacamba: cacamba(), vala: vala() };
}
