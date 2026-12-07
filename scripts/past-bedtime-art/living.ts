import { ink, P, svg } from "./kit";

const INK = P.ink;

function trophy() {
  return svg("-4 -6 38 52", `<ellipse cx="15" cy="43" rx="15" ry="2.6" fill="#000" opacity="0.3"/>
    <path d="M7 6 Q0 6 1 13 Q2 19 9 19" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M7 6 Q0 6 1 13 Q2 19 9 19" fill="none" stroke="#e0a52a" stroke-width="2" stroke-linecap="round"/>
    <path d="M23 6 Q30 6 29 13 Q28 19 21 19" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M23 6 Q30 6 29 13 Q28 19 21 19" fill="none" stroke="#e0a52a" stroke-width="2" stroke-linecap="round"/>
    <path d="M5 2 L25 2 Q25 20 15 24 Q5 20 5 2 Z" fill="#ffc83d" ${ink(1.8)}/><ellipse cx="15" cy="2.4" rx="10" ry="2.2" fill="#e0a52a" ${ink(1.2)}/>
    <path d="M15 8 L16.4 11 L19.6 11.2 L17.1 13.2 L18 16.4 L15 14.6 L12 16.4 L12.9 13.2 L10.4 11.2 L13.6 11 Z" fill="#fff6d0" ${ink(0.8)}/>
    <path d="M8 5 Q8.5 13 12 19" fill="none" stroke="#fff6d0" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="12.5" y="24" width="5" height="6" fill="#e0a52a" ${ink(1.2)}/><rect x="9" y="29" width="12" height="3" rx="1" fill="#ffc83d" ${ink(1.1)}/>
    <rect x="3" y="32" width="24" height="10" rx="1.5" fill="#7c4527" ${ink(1.6)}/><rect x="8" y="34.5" width="14" height="5" rx="0.8" fill="#e8c86a" ${ink(0.8)}/><path d="M10 37 L20 37" stroke="#9a6a3c" stroke-width="0.9"/>`);
}

function floorLamp() {
  let fringe = "";
  for (let x = -13; x <= 13; x += 3.2) fringe += `<path d="M${x} 30 L${x * 1.02} 35" stroke="#e0a52a" stroke-width="1.4" stroke-linecap="round"/>`;
  return svg("-18 -2 36 94", `<ellipse cx="1" cy="87" rx="14" ry="3" fill="#000" opacity="0.3"/>
    <path d="M0 30 L0 84" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 30 L0 84" stroke="#c9a24a" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="0" cy="58" rx="3.4" ry="2" fill="#c9a24a" ${ink(1)}/>
    <path d="M-13 84 Q0 78 13 84 Q13 89 0 89 Q-13 89 -13 84 Z" fill="#7c4527" ${ink(1.6)}/>
    ${fringe}
    <path d="M-8 6 L8 6 L14 30 L-14 30 Z" fill="#f6e7c4" ${ink(2)}/><path d="M-11.5 22 L11.5 22" stroke="#e8b46a" stroke-width="2.6"/><path d="M-9.5 13 L9.5 13" stroke="#e8b46a" stroke-width="1.4"/>
    <path d="M-5 9 L-8.5 27" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
    <circle cx="0" cy="4" r="2.4" fill="#c9a24a" ${ink(1)}/><path d="M6 30 L6 40" stroke="#9aa6b8" stroke-width="0.9"/><circle cx="6" cy="41" r="1.2" fill="#c9a24a"/>`);
}

function wallShelf(w: number, h: number) {
  const board = h * 0.8;
  const cases = ["#1d1830", "#2b2150", "#1d1830", "#3a2f5c", "#1d1830", "#2b2150", "#1d1830"];
  const labels = ["#ef4f43", "#ffc83d", "#63d6c1", "#f06ba8", "#5cb9f0", "#fbf5e6", "#ffc83d"];
  let tapes = "";
  const tw = 11;
  let x = 6;
  let i = 0;
  while (x + tw < w * 0.74) {
    const lean = i === 4 ? 10 : 0;
    const top = 2 + (i % 3) * 1.5;
    tapes += `<g transform="rotate(${lean} ${x + tw} ${board})"><rect x="${x}" y="${top}" width="${tw}" height="${board - top}" rx="1" fill="${cases[i % cases.length]}" ${ink(1.2)}/><rect x="${x + 2}" y="${top + 4}" width="${tw - 4}" height="${(board - top) * 0.55}" rx="0.8" fill="${labels[i % labels.length]}"/><path d="M${x + 3.5} ${top + 8} L${x + 3.5} ${top + (board - top) * 0.5} M${x + 6} ${top + 7} L${x + 6} ${top + (board - top) * 0.42}" stroke="${INK}" stroke-width="0.9" opacity="0.55"/></g>`;
    x += tw + (lean ? 4 : 1.4);
    i += 1;
  }
  const sx = w * 0.76;
  const stack = [0, 1, 2].map((k) => `<rect x="${sx}" y="${board - 7 - k * 7}" width="${w * 0.16}" height="7" rx="1" fill="${cases[k]}" ${ink(1.1)}/><rect x="${sx + 3}" y="${board - 5.5 - k * 7}" width="${w * 0.16 - 6}" height="4" fill="${labels[k + 2]}"/>`).join("");
  const pot = `<path d="M${w * 0.94 - 6} ${board - 9} L${w * 0.94 + 6} ${board - 9} L${w * 0.94 + 4.5} ${board} L${w * 0.94 - 4.5} ${board} Z" fill="#c0703f" ${ink(1.2)}/><path d="M${w * 0.94} ${board - 9} Q${w * 0.94 - 9} ${board - 18} ${w * 0.94 - 6} ${board - 26} M${w * 0.94} ${board - 9} Q${w * 0.94 + 2} ${board - 20} ${w * 0.94 + 7} ${board - 24}" fill="none" stroke="#4c9a43" stroke-width="3" stroke-linecap="round"/>`;
  return svg(`-4 -6 ${w + 8} ${h + 14}`, `${tapes}${stack}${pot}
    <rect x="0" y="${board}" width="${w}" height="${h * 0.18}" rx="2" fill="#7c4527" ${ink(2)}/><path d="M3 ${board + 2} L${w - 3} ${board + 2}" stroke="#9a5a34" stroke-width="1.6"/>
    <path d="M${w * 0.14} ${board + h * 0.18} L${w * 0.14} ${board + h * 0.18 + 6} L${w * 0.14 + 7} ${board + h * 0.18}" fill="none" ${ink(2)}/><path d="M${w * 0.86} ${board + h * 0.18} L${w * 0.86} ${board + h * 0.18 + 6} L${w * 0.86 - 7} ${board + h * 0.18}" fill="none" ${ink(2)}/>`);
}

function seascape(w: number, h: number) {
  const m = 8;
  const iw = w - m * 2;
  const ih = h - m * 2;
  const hz = m + ih * 0.58;
  let waves = "";
  for (let k = 0; k < 3; k += 1) {
    const y = hz + 4 + k * 5;
    for (let x = m + 6 + (k % 2) * 8; x < w - m - 8; x += 18) waves += `<path d="M${x} ${y} q3 -2 6 0" fill="none" stroke="#fbe3c0" stroke-width="1.2" opacity="${0.8 - k * 0.2}" stroke-linecap="round"/>`;
  }
  let corners = "";
  for (const [cx, cy] of [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]]) corners += `<circle cx="${cx}" cy="${cy}" r="4.2" fill="#e8c86a" ${ink(1.4)}/><circle cx="${cx}" cy="${cy}" r="1.6" fill="#c9a24a"/>`;
  return svg(`-6 -6 ${w + 14} ${h + 14}`, `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4a9a"/><stop offset="0.55" stop-color="#f06ba8"/><stop offset="1" stop-color="#ffb35c"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7aa8"/><stop offset="1" stop-color="#2b4a7a"/></linearGradient>
    <clipPath id="canvas"><rect x="${m}" y="${m}" width="${iw}" height="${ih}"/></clipPath></defs>
    <rect x="4" y="5" width="${w}" height="${h}" rx="3" fill="#000" opacity="0.3"/>
    <rect x="0" y="0" width="${w}" height="${h}" rx="3" fill="#c9a24a" ${ink(2.6)}/>
    <rect x="3.5" y="3.5" width="${w - 7}" height="${h - 7}" rx="2" fill="none" stroke="#e8c86a" stroke-width="2" stroke-dasharray="3 2.4"/>
    <g clip-path="url(#canvas)">
      <rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="url(#sky)"/>
      <circle cx="${w * 0.56}" cy="${hz}" r="${ih * 0.22}" fill="#ffd66b"/>
      <path d="M${m + iw * 0.2} ${m + ih * 0.2} q2 -2 4 0 q2 -2 4 0 M${m + iw * 0.3} ${m + ih * 0.12} q1.6 -1.6 3.2 0 q1.6 -1.6 3.2 0" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>
      <rect x="${m}" y="${hz}" width="${iw}" height="${ih}" fill="url(#sea)"/>
      <path d="M${w * 0.5} ${hz + 1} L${w * 0.62} ${hz + 1} L${w * 0.6} ${hz + ih * 0.3}  L${w * 0.52} ${hz + ih * 0.3} Z" fill="#ffd66b" opacity="0.35"/>
      ${waves}
      <path d="M${w * 0.32} ${hz + 2} L${w * 0.42} ${hz + 2} L${w * 0.4} ${hz + 6} L${w * 0.34} ${hz + 6} Z" fill="#7c4527" ${ink(0.9)}/><path d="M${w * 0.37} ${hz + 2} L${w * 0.37} ${hz - 14} L${w * 0.43} ${hz} Z" fill="#fbf5e6" ${ink(0.9)}/><path d="M${w * 0.365} ${hz - 12} L${w * 0.33} ${hz} L${w * 0.365} ${hz}" fill="#ef4f43" ${ink(0.8)}/>
      <path d="M${w - m - iw * 0.2} ${hz + 4} Q${w - m - iw * 0.12} ${hz - 4} ${w - m + 2} ${hz - 2} L${w - m + 2} ${hz + 8} Z" fill="#4a3a5a" ${ink(1)}/>
      <path d="M${w - m - iw * 0.1} ${hz - 2} L${w - m - iw * 0.085} ${hz - 22} L${w - m - iw * 0.055} ${hz - 22} L${w - m - iw * 0.04} ${hz - 2} Z" fill="#fbf5e6" ${ink(1)}/><path d="M${w - m - iw * 0.094} ${hz - 9} L${w - m - iw * 0.046} ${hz - 9} M${w - m - iw * 0.09} ${hz - 15} L${w - m - iw * 0.05} ${hz - 15}" stroke="#ef4f43" stroke-width="2.4"/><rect x="${w - m - iw * 0.09}" y="${hz - 26}" width="${iw * 0.04}" height="4" fill="#ffd66b" ${ink(0.8)}/>
      <path d="M${w - m - iw * 0.07} ${hz - 24} L${w - m - iw * 0.32} ${hz - 30} L${w - m - iw * 0.32} ${hz - 20} Z" fill="#fff6d0" opacity="0.4"/>
      <path d="M${m + iw * 0.06} ${h - m} Q${m + iw * 0.09} ${hz - 4} ${m + iw * 0.13} ${m + ih * 0.22}" fill="none" stroke="#5a3a26" stroke-width="3" stroke-linecap="round"/>
      <path d="M${m + iw * 0.13} ${m + ih * 0.22} Q${m + iw * 0.02} ${m + ih * 0.18} ${m} ${m + ih * 0.34} M${m + iw * 0.13} ${m + ih * 0.22} Q${m + iw * 0.24} ${m + ih * 0.12} ${m + iw * 0.27} ${m + ih * 0.3} M${m + iw * 0.13} ${m + ih * 0.22} Q${m + iw * 0.12} ${m} ${m + iw * 0.2} ${m - 2}" fill="none" stroke="#2f6a3a" stroke-width="3.4" stroke-linecap="round"/>
    </g>
    <rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="none" ${ink(1.6)}/>
    ${corners}`);
}

function countryside(w: number, h: number) {
  const m = 8;
  const iw = w - m * 2;
  const ih = h - m * 2;
  const X = (t: number) => m + iw * t;
  const Y = (t: number) => m + ih * t;
  let corners = "";
  for (const [cx, cy] of [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]]) corners += `<circle cx="${cx}" cy="${cy}" r="4.2" fill="#e8c86a" ${ink(1.4)}/><circle cx="${cx}" cy="${cy}" r="1.6" fill="#c9a24a"/>`;
  let flowers = "";
  for (let i = 0; i < 9; i += 1) {
    const fx = X(0.04 + i * 0.05);
    const fy = Y(0.84 + (i % 2) * 0.06);
    flowers += `<path d="M${fx} ${fy + 6} L${fx} ${fy}" stroke="#3f7a36" stroke-width="1.2"/><circle cx="${fx}" cy="${fy}" r="2.6" fill="#ffc83d" ${ink(0.7)}/><circle cx="${fx}" cy="${fy}" r="1" fill="#7c4527"/>`;
  }
  const tree = (x: number, y: number, r: number, c: string) => `<path d="M${x} ${y + r * 1.6} L${x} ${y}" stroke="#5a3a26" stroke-width="${r * 0.4}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ink(0.9)}/><circle cx="${x - r * 0.35}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#8fd17a" opacity="0.6"/>`;
  const cow = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.2" fill="#fbf5e6" ${ink(0.7)}/><circle cx="${x - 1}" cy="${y - 0.5}" r="1" fill="${INK}"/><circle cx="${x + 3.6}" cy="${y - 1.2}" r="1.4" fill="#fbf5e6" ${ink(0.6)}/><path d="M${x - 2} ${y + 2} L${x - 2} ${y + 3.6} M${x + 2} ${y + 2} L${x + 2} ${y + 3.6}" stroke="${INK}" stroke-width="0.8"/>`;
  return svg(`-6 -6 ${w + 14} ${h + 14}`, `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6e8"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient>
    <clipPath id="canvas"><rect x="${m}" y="${m}" width="${iw}" height="${ih}"/></clipPath></defs>
    <rect x="4" y="5" width="${w}" height="${h}" rx="3" fill="#000" opacity="0.3"/>
    <rect x="0" y="0" width="${w}" height="${h}" rx="3" fill="#c9a24a" ${ink(2.6)}/>
    <rect x="3.5" y="3.5" width="${w - 7}" height="${h - 7}" rx="2" fill="none" stroke="#e8c86a" stroke-width="2" stroke-dasharray="3 2.4"/>
    <g clip-path="url(#canvas)">
      <rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="url(#dusk)"/>
      <circle cx="${X(0.82)}" cy="${Y(0.3)}" r="${ih * 0.14}" fill="#fff2b0"/>
      <path d="M${X(0.55)} ${Y(0.18)} q2 -2 4 0 q2 -2 4 0 M${X(0.62)} ${Y(0.1)} q1.6 -1.6 3.2 0 q1.6 -1.6 3.2 0" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M${m} ${Y(0.58)} Q${X(0.25)} ${Y(0.34)} ${X(0.5)} ${Y(0.52)} Q${X(0.75)} ${Y(0.36)} ${w - m} ${Y(0.5)} L${w - m} ${h} L${m} ${h} Z" fill="#7fae6a"/>
      <path d="M${m} ${Y(0.74)} Q${X(0.3)} ${Y(0.56)} ${X(0.62)} ${Y(0.7)} Q${X(0.84)} ${Y(0.6)} ${w - m} ${Y(0.66)} L${w - m} ${h} L${m} ${h} Z" fill="#5fb354"/>
      <path d="M${X(0.66)} ${h} Q${X(0.6)} ${Y(0.82)} ${X(0.7)} ${Y(0.7)} Q${X(0.78)} ${Y(0.6)} ${X(0.74)} ${Y(0.52)}" fill="none" stroke="#7fd3f7" stroke-width="4" stroke-linecap="round"/>
      ${tree(X(0.14), Y(0.46), 4, "#3f8a4a")}${tree(X(0.9), Y(0.44), 3.4, "#4c9a43")}${tree(X(0.56), Y(0.5), 3, "#3f8a4a")}
      <path d="M${X(0.3)} ${Y(0.6)} L${X(0.3)} ${Y(0.46)} L${X(0.36)} ${Y(0.38)} L${X(0.42)} ${Y(0.46)} L${X(0.42)} ${Y(0.6)} Z" fill="#fbf5e6" ${ink(1)}/>
      <path d="M${X(0.28)} ${Y(0.47)} L${X(0.36)} ${Y(0.36)} L${X(0.44)} ${Y(0.47)} Z" fill="#d94f5c" ${ink(1)}/>
      <rect x="${X(0.345)}" y="${Y(0.5)}" width="${iw * 0.03}" height="${ih * 0.1}" fill="#7c4527"/><rect x="${X(0.315)}" y="${Y(0.49)}" width="${iw * 0.025}" height="${ih * 0.06}" fill="#ffd66b" ${ink(0.6)}/>
      <rect x="${X(0.39)}" y="${Y(0.32)}" width="${iw * 0.014}" height="${ih * 0.08}" fill="#8a5a3c"/><path d="M${X(0.397)} ${Y(0.3)} q-3 -4 0 -7 q3 -3 0 -6" fill="none" stroke="#fbf5e6" stroke-width="1" opacity="0.7"/>
      <path d="M${X(0.2)} ${Y(0.66)} L${X(0.48)} ${Y(0.64)} M${X(0.22)} ${Y(0.62)} L${X(0.22)} ${Y(0.7)} M${X(0.3)} ${Y(0.61)} L${X(0.3)} ${Y(0.69)} M${X(0.38)} ${Y(0.6)} L${X(0.38)} ${Y(0.68)} M${X(0.46)} ${Y(0.6)} L${X(0.46)} ${Y(0.67)}" stroke="#8a5a3c" stroke-width="1.2"/>
      ${cow(X(0.8), Y(0.66))}${cow(X(0.9), Y(0.72))}
      ${flowers}
    </g>
    <rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="none" ${ink(1.6)}/>
    ${corners}`);
}

const LIVING: Record<string, (w: number, h: number) => string> = { trophy, floorLamp, wallShelf, seascape, countryside };

export function livingDecor(kind: string, w: number, h: number): string | null {
  return LIVING[kind]?.(w, h) ?? null;
}
