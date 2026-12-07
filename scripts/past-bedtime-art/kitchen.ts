import { ink, P, svg } from "./kit";

const INK = P.ink;

const tube = (d: string, core: string, w = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${core}" stroke-width="${w - 2.6}" stroke-linecap="round"/>`;

function gasTank() {
  return svg("-10 -4 50 54", `<ellipse cx="18" cy="46" rx="16" ry="3.5" fill="#000" opacity="0.32"/>
    ${tube("M18 4 Q6 -2 -8 14", "#4a4268")}
    <path d="M9 14 L9 7 Q18 0 27 7 L27 14 Z" fill="#6f86c9" ${ink(2)}/><ellipse cx="18" cy="9" rx="5" ry="2.6" fill="#2b2150"/>
    <rect x="15" y="1" width="6" height="5" rx="1.5" fill="${P.tomato}" ${ink(1.4)}/>
    <rect x="4" y="13" width="28" height="31" rx="10" fill="#6f86c9" ${ink(2.4)}/>
    <path d="M5 28 L31 28" stroke="#4a62a8" stroke-width="3"/><path d="M9 18 Q8 26 10 36" stroke="#a9c0ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <rect x="6" y="42" width="24" height="4" rx="1.5" fill="#4a62a8" ${ink(1.4)}/>`);
}

function veggieCrate() {
  return svg("-2 -14 64 46", `<ellipse cx="30" cy="30" rx="30" ry="3.5" fill="#000" opacity="0.3"/>
    <circle cx="16" cy="4" r="7" fill="#c98a4e" ${ink(1.5)}/><circle cx="27" cy="2" r="6.5" fill="#b07a44" ${ink(1.5)}/>
    <path d="M36 6 Q36 -4 44 -4 Q52 -4 52 6 Q52 12 44 12 Q36 12 36 6 Z" fill="#ff8a3d" ${ink(1.5)}/><path d="M44 -4 Q45 -9 48 -10" fill="none" stroke="#3f7a36" stroke-width="2" stroke-linecap="round"/><path d="M40 -1 Q40 6 41 11 M48 -1 Q49 6 47 11" fill="none" stroke="#e0631f" stroke-width="1.2"/>
    <path d="M6 5 Q9 -6 12 5 Z" fill="#f6efe0" ${ink(1.2)}/>
    <rect x="2" y="6" width="56" height="24" rx="2" fill="#c08a5e" ${ink(2)}/>
    <path d="M2 14 L58 14 M2 22 L58 22" stroke="#9a6a3c" stroke-width="2"/><path d="M8 6 L8 30 M52 6 L52 30" stroke="#9a6a3c" stroke-width="2.4"/>`);
}

function pedalBin() {
  return svg("-4 -4 38 40", `<ellipse cx="15" cy="33" rx="14" ry="3" fill="#000" opacity="0.3"/>
    <path d="M3 8 L27 8 L25 32 L5 32 Z" fill="#e8e4dc" ${ink(2)}/><path d="M9 10 L9 30" stroke="#fff" stroke-width="2.4" opacity="0.8"/>
    <path d="M1 8 Q15 -2 29 8 Z" fill="#c9cfdc" ${ink(2)}/><rect x="12" y="1" width="6" height="3" rx="1" fill="#9aa6b8" ${ink(1)}/>
    <rect x="10" y="30" width="10" height="4" rx="1.5" fill="#9aa6b8" ${ink(1.2)}/>`);
}

function marketCart() {
  let plaid = "";
  for (let i = 0; i < 3; i += 1) plaid += `<path d="M${8 + i * 9} 12 L${8 + i * 9} 46" stroke="#fbf5e6" stroke-width="2" opacity="0.6"/><path d="M4 ${18 + i * 10} L34 ${18 + i * 10}" stroke="#7c2a2a" stroke-width="2.4" opacity="0.6"/>`;
  return svg("-6 -14 48 74", `<ellipse cx="20" cy="56" rx="18" ry="3" fill="#000" opacity="0.3"/>
    ${tube("M30 50 L32 -6 L24 -10", "#9aa6b8", 4.6)}
    <path d="M9 10 Q12 -4 14 -8 M14 10 Q18 0 22 -2" fill="none" stroke="#5fb354" stroke-width="3" stroke-linecap="round"/><path d="M6 10 L8 2 L16 4 L14 10 Z" fill="#f6efe0" ${ink(1.2)}/>
    <path d="M2 10 L34 10 L32 48 L4 48 Z" fill="#d94f5c" ${ink(2.2)}/>${plaid}
    <circle cx="10" cy="52" r="5" fill="#4a4268" ${ink(1.8)}/><circle cx="28" cy="52" r="5" fill="#4a4268" ${ink(1.8)}/><circle cx="10" cy="52" r="1.6" fill="#9aa6b8"/><circle cx="28" cy="52" r="1.6" fill="#9aa6b8"/>`);
}

function stool() {
  return svg("-4 -4 42 38", `<ellipse cx="17" cy="31" rx="16" ry="3" fill="#000" opacity="0.3"/>
    ${tube("M8 8 L5 30", "#a8774f", 5)}${tube("M26 8 L29 30", "#a8774f", 5)}${tube("M7 20 L27 20", "#8a5a3c", 4)}
    <rect x="1" y="3" width="32" height="8" rx="3" fill="#c08a5e" ${ink(2)}/><path d="M5 6 L16 6" stroke="#e0b07a" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="9" y="-1" width="15" height="5" rx="1" fill="#fbf5e6" ${ink(1.2)}/><path d="M11 1 L21 1" stroke="#9aa6b8" stroke-width="1"/>`);
}

function clayFilter() {
  return svg("-17 -56 34 58", `<ellipse cx="0" cy="0" rx="14" ry="2.6" fill="#000" opacity="0.3"/>
    <path d="M-12 -24 Q-14 -10 -10 -2 L10 -2 Q14 -10 12 -24 Z" fill="#c8735a" ${ink(2)}/>
    <path d="M-11 -50 Q-14 -36 -10 -26 L10 -26 Q14 -36 11 -50 Z" fill="#d4866a" ${ink(2)}/>
    <ellipse cx="0" cy="-50" rx="11" ry="3.4" fill="#b85f48" ${ink(1.6)}/><circle cx="0" cy="-54" r="2.4" fill="#b85f48" ${ink(1.2)}/>
    <path d="M-12 -25 L12 -25" ${ink(2.4)}/><path d="M-8 -44 Q-9 -36 -7 -30 M-7 -20 Q-8 -12 -6 -6" stroke="#f0b49a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M10 -10 L16 -10 L16 -7" fill="none" stroke="${INK}" stroke-width="3"/><path d="M10 -10 L16 -10 L16 -7" fill="none" stroke="#9aa6b8" stroke-width="1.4"/>`);
}

function cookieJar() {
  return svg("-11 -28 22 30", `<ellipse cx="0" cy="0" rx="9" ry="2" fill="#000" opacity="0.28"/>
    <rect x="-8" y="-18" width="16" height="18" rx="4" fill="#d9f0f7" fill-opacity="0.85" ${ink(1.6)}/>
    <circle cx="-3" cy="-6" r="3.4" fill="#c08a5e" ${ink(1)}/><circle cx="3" cy="-11" r="3.4" fill="#d9a066" ${ink(1)}/><circle cx="3" cy="-4" r="3" fill="#8a5a3c" ${ink(1)}/>
    <rect x="-9" y="-22" width="18" height="5" rx="2" fill="${P.tomato}" ${ink(1.4)}/><circle cx="0" cy="-24" r="2" fill="${P.tomato}" ${ink(1)}/>`);
}

function eggBasket() {
  return svg("-16 -16 32 18", `<ellipse cx="0" cy="0" rx="13" ry="2" fill="#000" opacity="0.28"/>
    <ellipse cx="-5" cy="-8" rx="4" ry="5" fill="#fbf5e6" ${ink(1.2)}/><ellipse cx="2" cy="-9" rx="4" ry="5" fill="#f2d6b0" ${ink(1.2)}/><ellipse cx="7" cy="-7" rx="3.6" ry="4.6" fill="#fbf5e6" ${ink(1.2)}/>
    <path d="M-12 -6 L12 -6 L9 0 L-9 0 Z" fill="#d9a066" ${ink(1.6)}/><path d="M-10 -3 L10 -3" stroke="#b07a44" stroke-width="1.4"/>`);
}

function dishTowel() {
  let checks = "";
  for (let j = 0; j < 4; j += 1) for (let i = 0; i < 3; i += 1) if ((i + j) % 2 === 0) checks += `<rect x="${2 + i * 6}" y="${4 + j * 6}" width="6" height="6" fill="${P.tomato}" opacity="0.75"/>`;
  return svg("-2 -4 24 34", `<path d="M0 0 L20 0 L19 28 L1 28 Z" fill="#fbf5e6" ${ink(1.6)}/>${checks}<path d="M0 0 L20 0" ${ink(2.4)}/>`);
}

function wateringCan() {
  return svg("-16 -18 34 20", `<ellipse cx="0" cy="0" rx="11" ry="2" fill="#000" opacity="0.28"/>
    ${tube("M7 -8 L15 -15", "#5cb9f0", 4.4)}
    <path d="M-9 -12 L7 -12 L7 0 L-9 0 Z" fill="#5cb9f0" ${ink(1.6)}/><path d="M-9 -8 Q-15 -8 -13 -2" fill="none" ${ink(1.8)}/>
    <path d="M-6 -10 L-6 -2" stroke="#a9dcf7" stroke-width="1.6"/>`);
}

function marketBag() {
  return svg("-34 -24 66 30", `<g transform="scale(1.5)"><ellipse cx="0" cy="1" rx="18" ry="2.4" fill="#000" opacity="0.28"/>
    <circle cx="-8" cy="-5" r="4.2" fill="#ff8a3d" ${ink(1.2)}/><circle cx="-1" cy="-7" r="4.2" fill="#ffa64d" ${ink(1.2)}/><circle cx="6" cy="-5" r="4.2" fill="#ff8a3d" ${ink(1.2)}/>
    <path d="M10 -3 L20 -12" stroke="#5fb354" stroke-width="3.4" stroke-linecap="round"/><path d="M10 -3 L13 -6" stroke="#f6efe0" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-15 -4 Q0 4 14 -4 L12 1 Q0 6 -13 1 Z" fill="#63d6c1" fill-opacity="0.85" ${ink(1.4)}/><path d="M-10 -1 L-6 3 M-4 0 L0 3 M3 0 L6 3" stroke="#2fa996" stroke-width="1"/></g>`);
}

const KITCHEN: Record<string, () => string> = { gasTank, veggieCrate, pedalBin, marketCart, stool, clayFilter, cookieJar, eggBasket, dishTowel, wateringCan, marketBag };

export const KITCHEN_KINDS = Object.keys(KITCHEN);

export function kitchenDecor(kind: string): string | null {
  return KITCHEN[kind]?.() ?? null;
}
