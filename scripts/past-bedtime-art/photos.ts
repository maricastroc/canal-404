import { ink, P, svg } from "./kit";

const INK = P.ink;

type Face = { skin: string; hair: string; glasses?: boolean; mustache?: boolean; bun?: boolean; spiky?: boolean; cheeks?: boolean; mouth?: "smile" | "open"; shades?: boolean };

const SKIN = { light: "#ffd2a8", tan: "#e7a874", granny: "#f6d6bd", fair: "#f6dcc4" };
const HAIR = { bruno: "#4a2c1c", dad: "#2a1d1a", deco: "#e0631f", gran: "#f3f0ea", mila: "#2a1f3d" };
const DOG = { fur: "#d89a4e", belly: "#f6e2bd", ear: "#8a5a2a" };

function face(cx: number, cy: number, r: number, f: Face) {
  let out = "";
  if (f.bun) out += `<circle cx="${cx}" cy="${cy - r * 1.02}" r="${r * 0.42}" fill="${f.hair}" ${ink(1.4)}/>`;
  out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f.skin}" ${ink(1.6)}/>`;
  out += `<path d="M${cx - r} ${cy - r * 0.05} Q${cx - r * 1.05} ${cy - r * 1.15} ${cx} ${cy - r * 1.08} Q${cx + r * 1.05} ${cy - r * 1.15} ${cx + r} ${cy - r * 0.05} Q${cx + r * 0.6} ${cy - r * 0.55} ${cx} ${cy - r * 0.48} Q${cx - r * 0.6} ${cy - r * 0.55} ${cx - r} ${cy - r * 0.05} Z" fill="${f.hair}" ${ink(1.4)}/>`;
  if (f.spiky) out += `<path d="M${cx - r * 0.7} ${cy - r * 0.8} L${cx - r * 0.45} ${cy - r * 1.45} L${cx - r * 0.15} ${cy - r * 0.98} L${cx + r * 0.12} ${cy - r * 1.5} L${cx + r * 0.32} ${cy - r * 1.0} L${cx + r * 0.62} ${cy - r * 1.38} L${cx + r * 0.72} ${cy - r * 0.8} Z" fill="${f.hair}" ${ink(1.4)}/>`;
  if (f.shades) {
    out += `<rect x="${cx - r * 0.72}" y="${cy - r * 0.12}" width="${r * 0.62}" height="${r * 0.4}" rx="${r * 0.12}" fill="${INK}"/><rect x="${cx + r * 0.1}" y="${cy - r * 0.12}" width="${r * 0.62}" height="${r * 0.4}" rx="${r * 0.12}" fill="${INK}"/><path d="M${cx - r * 0.1} ${cy} L${cx + r * 0.1} ${cy}" ${ink(1.2)}/><path d="M${cx - r * 0.6} ${cy - r * 0.04} L${cx - r * 0.42} ${cy - r * 0.04}" stroke="#fff" stroke-width="1" opacity="0.8"/>`;
  } else {
    out += `<circle cx="${cx - r * 0.36}" cy="${cy + r * 0.08}" r="${r * 0.12}" fill="${INK}"/><circle cx="${cx + r * 0.36}" cy="${cy + r * 0.08}" r="${r * 0.12}" fill="${INK}"/>`;
    if (f.glasses) out += `<circle cx="${cx - r * 0.36}" cy="${cy + r * 0.08}" r="${r * 0.3}" fill="#fff" fill-opacity="0.3" stroke="${f.bun ? "#c9a24a" : INK}" stroke-width="1.1"/><circle cx="${cx + r * 0.36}" cy="${cy + r * 0.08}" r="${r * 0.3}" fill="#fff" fill-opacity="0.3" stroke="${f.bun ? "#c9a24a" : INK}" stroke-width="1.1"/><path d="M${cx - r * 0.06} ${cy + r * 0.06} L${cx + r * 0.06} ${cy + r * 0.06}" stroke="${f.bun ? "#c9a24a" : INK}" stroke-width="1.1"/>`;
  }
  if (f.cheeks) out += `<ellipse cx="${cx - r * 0.6}" cy="${cy + r * 0.42}" rx="${r * 0.18}" ry="${r * 0.11}" fill="${P.bubblegum}" opacity="0.5"/><ellipse cx="${cx + r * 0.6}" cy="${cy + r * 0.42}" rx="${r * 0.18}" ry="${r * 0.11}" fill="${P.bubblegum}" opacity="0.5"/>`;
  if (f.mustache) out += `<path d="M${cx - r * 0.42} ${cy + r * 0.46} Q${cx} ${cy + r * 0.24} ${cx + r * 0.42} ${cy + r * 0.46} Q${cx} ${cy + r * 0.38} ${cx - r * 0.42} ${cy + r * 0.46} Z" fill="${f.hair}" ${ink(1)}/>`;
  if (f.mouth === "open") out += `<path d="M${cx - r * 0.22} ${cy + r * 0.5} Q${cx} ${cy + r * 0.86} ${cx + r * 0.22} ${cy + r * 0.5} Z" fill="${INK}"/>`;
  else out += `<path d="M${cx - r * 0.24} ${cy + r * (f.mustache ? 0.6 : 0.5)} Q${cx} ${cy + r * (f.mustache ? 0.76 : 0.72)} ${cx + r * 0.24} ${cy + r * (f.mustache ? 0.6 : 0.5)}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`;
  return out;
}

function torso(cx: number, top: number, w: number, h: number, color: string, extra = "") {
  return `<path d="M${cx - w / 2} ${top + h} L${cx - w / 2} ${top + h * 0.38} Q${cx - w / 2} ${top} ${cx - w * 0.18} ${top} L${cx + w * 0.18} ${top} Q${cx + w / 2} ${top} ${cx + w / 2} ${top + h * 0.38} L${cx + w / 2} ${top + h} Z" fill="${color}" ${ink(1.5)}/>${extra}`;
}

function dogHead(cx: number, cy: number, r: number) {
  return `<path d="M${cx - r * 0.7} ${cy - r * 0.6} Q${cx - r * 1.5} ${cy - r * 0.2} ${cx - r * 1.05} ${cy + r * 0.7} Q${cx - r * 0.55} ${cy + r * 0.6} ${cx - r * 0.5} ${cy - r * 0.1} Z" fill="${DOG.ear}" ${ink(1.2)}/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.9}" fill="${DOG.fur}" ${ink(1.5)}/>
    <ellipse cx="${cx + r * 0.35}" cy="${cy + r * 0.35}" rx="${r * 0.55}" ry="${r * 0.4}" fill="${DOG.belly}" ${ink(1.2)}/>
    <ellipse cx="${cx + r * 0.7}" cy="${cy + r * 0.22}" rx="${r * 0.2}" ry="${r * 0.16}" fill="${INK}"/>
    <circle cx="${cx - r * 0.05}" cy="${cy - r * 0.2}" r="${r * 0.13}" fill="${INK}"/>
    <path d="M${cx + r * 0.3} ${cy + r * 0.62} Q${cx + r * 0.38} ${cy + r * 1.0} ${cx + r * 0.58} ${cy + r * 0.66}" fill="${P.bubblegum}" ${ink(1)}/>`;
}

function catHead(cx: number, cy: number, r: number) {
  return `<path d="M${cx - r * 0.9} ${cy - r * 0.3} L${cx - r * 0.75} ${cy - r * 1.25} L${cx - r * 0.2} ${cy - r * 0.8} Z M${cx + r * 0.9} ${cy - r * 0.3} L${cx + r * 0.75} ${cy - r * 1.25} L${cx + r * 0.2} ${cy - r * 0.8} Z" fill="#2a2342" ${ink(1.2)}/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.86}" fill="#2a2342" ${ink(1.5)}/>
    <ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.05}" rx="${r * 0.22}" ry="${r * 0.26}" fill="#c8f07a"/><ellipse cx="${cx + r * 0.38}" cy="${cy - r * 0.05}" rx="${r * 0.22}" ry="${r * 0.26}" fill="#c8f07a"/>
    <ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.05}" rx="${r * 0.07}" ry="${r * 0.2}" fill="${INK}"/><ellipse cx="${cx + r * 0.38}" cy="${cy - r * 0.05}" rx="${r * 0.07}" ry="${r * 0.2}" fill="${INK}"/>
    <path d="M${cx - r * 0.1} ${cy + r * 0.32} L${cx + r * 0.1} ${cy + r * 0.32} L${cx} ${cy + r * 0.44} Z" fill="${P.bubblegum}"/>
    <path d="M${cx - r * 0.25} ${cy + r * 0.45} L${cx - r * 1.05} ${cy + r * 0.35} M${cx + r * 0.25} ${cy + r * 0.45} L${cx + r * 1.05} ${cy + r * 0.35}" stroke="#fbf5e6" stroke-width="0.8" opacity="0.8"/>`;
}

function framed(w: number, h: number, bg: string, dw: number, dh: number, body: string, wood = false) {
  const m = Math.max(5, Math.min(w, h) * 0.1);
  const iw = w - m * 2;
  const ih = h - m * 2;
  const k = Math.max(iw / dw, ih / dh);
  const ox = m + (iw - dw * k) / 2;
  const oy = m + (ih - dh * k) / 2;
  const rim = wood ? "#8a5a3c" : "#c9a24a";
  const hi = wood ? "#a8774f" : "#e8c86a";
  return svg(`-3 -3 ${w + 8} ${h + 8}`, `<defs><clipPath id="pic"><rect x="${m}" y="${m}" width="${iw}" height="${ih}"/></clipPath></defs>
    <rect x="3" y="4" width="${w}" height="${h}" rx="3" fill="#000" opacity="0.3"/>
    <rect x="0" y="0" width="${w}" height="${h}" rx="3" fill="${rim}" ${ink(2.5)}/>
    <rect x="2" y="2" width="${w - 4}" height="${m * 0.42}" fill="${hi}"/>
    <rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="${bg}"/>
    <g clip-path="url(#pic)"><g transform="translate(${ox} ${oy}) scale(${k})">${body}</g></g>
    <rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="none" ${ink(1.6)}/>
    <path d="M${m + 3} ${m + 3} L${m + iw * 0.3} ${m + 3}" stroke="#fff" stroke-width="1.6" opacity="0.7" stroke-linecap="round"/>`);
}

function family() {
  return `<rect width="120" height="80" fill="#a9dcf7"/><path d="M0 58 Q60 50 120 58 L120 80 L0 80 Z" fill="#8fd17a"/>
    <circle cx="104" cy="14" r="7" fill="#ffc83d" opacity="0.9"/>
    ${torso(26, 43, 26, 39, "#f06ba8", `<circle cx="20" cy="60" r="1.6" fill="#fbf5e6"/><circle cx="30" cy="66" r="1.6" fill="#fbf5e6"/><circle cx="24" cy="72" r="1.6" fill="#fbf5e6"/>`)}${face(26, 34, 12, { skin: SKIN.granny, hair: HAIR.gran, bun: true, glasses: true, cheeks: true })}
    ${torso(64, 38, 32, 44, "#5cb9f0", `<path d="M64 41 L64 82" stroke="#2f86c9" stroke-width="1.4"/>`)}${face(64, 28, 13, { skin: SKIN.tan, hair: HAIR.dad, mustache: true, spiky: true })}
    ${torso(94, 54, 22, 30, "#63d6c1")}${face(94, 46, 11, { skin: SKIN.light, hair: HAIR.bruno, glasses: true, mouth: "open" })}
    ${dogHead(40, 70, 8)}${catHead(108, 72, 7)}`;
}

function mascotHead() {
  return `<g transform="translate(-100 -92)">
    <path d="M100 36 L72 6 M102 36 L136 8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="71" cy="6" r="7.5" fill="${P.tomato}" ${ink(4)}/><circle cx="137" cy="7" r="7.5" fill="${P.sun}" ${ink(4)}/>
    <ellipse cx="22" cy="100" rx="15" ry="26" fill="#7b62c4" ${ink(5)}/><ellipse cx="178" cy="100" rx="15" ry="26" fill="#7b62c4" ${ink(5)}/>
    <path d="M52 36 Q58 31 100 31 Q146 31 151 36 Q174 40 174 66 L174 128 Q174 158 146 160 L56 161 Q27 160 26 130 L26 66 Q26 40 52 36 Z" fill="#f7ecd4" ${ink(5)}/>
    <rect x="40" y="48" width="104" height="92" rx="20" fill="#9df0dc" ${ink(4.5)}/>
    <path d="M63 93 Q74 78 85 93 M101 93 Q112 78 123 93" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="62" cy="108" rx="8" ry="5" fill="${P.bubblegum}" opacity="0.55"/><ellipse cx="124" cy="108" rx="8" ry="5" fill="${P.bubblegum}" opacity="0.55"/>
    <path d="M78 112 Q93 134 108 112 Z" fill="${INK}" ${ink(4)}/><path d="M86 122 Q93 128 100 122 Q94 118 86 122 Z" fill="${P.bubblegum}"/>
    <circle cx="160" cy="62" r="5.5" fill="#ff8a3d" ${ink(3)}/><circle cx="160" cy="82" r="5.5" fill="#63d6c1" ${ink(3)}/>
    <path d="M50 58 Q52 52 62 52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75"/></g>`;
}

function mascot() {
  let stars = "";
  for (const [x, y, r] of [[8, 10, 2.4], [44, 8, 2], [6, 46, 1.6], [46, 40, 2.2]]) stars += `<path d="M${x} ${y - r * 2} L${x + r * 0.6} ${y - r * 0.6} L${x + r * 2} ${y} L${x + r * 0.6} ${y + r * 0.6} L${x} ${y + r * 2} L${x - r * 0.6} ${y + r * 0.6} L${x - r * 2} ${y} L${x - r * 0.6} ${y - r * 0.6} Z" fill="#ffc83d"/>`;
  return `<rect width="50" height="64" fill="#5a4790"/><circle cx="25" cy="28" r="24" fill="#7b62c4" opacity="0.6"/>${stars}
    <g transform="translate(25 30) scale(0.2)">${mascotHead()}</g>
    <path d="M6 54 Q10 46 14 52 Q17 58 21 50 Q24 44 26 52 Q28 58 33 50 M30 56 Q38 54 45 47" fill="none" stroke="#fbf5e6" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M40 56 L42 60 L46 60 L43 63 L44 67 L40 65 L36 67 L37 63 L34 60 L38 60 Z" fill="${P.tomato}" ${ink(0.8)}/>`;
}

function cart() {
  let lines = "";
  for (const y of [22, 30, 38]) lines += `<path d="M4 ${y} L18 ${y + 2}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`;
  return `<rect width="80" height="56" fill="#a9dcf7"/><path d="M0 18 L18 14 L22 20 L38 12 L44 18 L60 8 L80 10 L80 22 L0 30 Z" fill="#c9b6e8"/>
    <path d="M0 30 L80 18 L80 56 L0 56 Z" fill="#9aa6b8"/><path d="M0 40 L80 28" stroke="#fbf5e6" stroke-width="1.6" stroke-dasharray="5 4"/>
    ${lines}
    <path d="M26 41 L60 36 L62 40 L28 45 Z" fill="#c08a5e" ${ink(1.4)}/>
    <circle cx="30" cy="47" r="3.4" fill="#4a4268" ${ink(1.2)}/><circle cx="58" cy="43" r="3.4" fill="#4a4268" ${ink(1.2)}/>
    <path d="M62 34 L62 22" ${ink(1.4)}/><path d="M62 22 L70 24 L62 27 Z" fill="${P.tomato}" ${ink(0.8)}/>
    ${torso(44, 28, 14, 12, "#ffc83d", `<path d="M37 33 L51 31" stroke="${P.tomato}" stroke-width="1.8"/>`)}
    ${face(44, 21, 8, { skin: SKIN.tan, hair: HAIR.deco, mouth: "open", spiky: true })}
    <path d="M37 30 L30 24 M51 29 L58 23" stroke="${SKIN.tan}" stroke-width="3" stroke-linecap="round"/><path d="M37 30 L30 24 M51 29 L58 23" fill="none" ${ink(0.6)}/>`;
}

function pillow() {
  let feathers = "";
  for (const [x, y, a] of [[10, 12, 20], [28, 8, -30], [46, 14, 50], [20, 30, -10], [40, 32, 30], [8, 44, 60]]) feathers += `<ellipse cx="${x}" cy="${y}" rx="4" ry="1.6" transform="rotate(${a} ${x} ${y})" fill="#fbf5e6" ${ink(0.7)}/>`;
  return `<rect width="56" height="70" fill="#2b2150"/><rect x="0" y="52" width="56" height="18" fill="#c4687c"/>${feathers}
    ${torso(16, 41, 16, 29, "#5cb9f0", `<path d="M10 50 L22 50 M10 56 L22 56" stroke="#a9dcf7" stroke-width="1.2"/>`)}${face(16, 35, 9, { skin: SKIN.light, hair: HAIR.bruno, glasses: true, mouth: "open" })}
    <g transform="rotate(-24 12 22)"><rect x="2" y="14" width="22" height="13" rx="5" fill="#fbf5e6" ${ink(1.4)}/></g>
    ${torso(40, 43, 16, 27, "#f06ba8", `<circle cx="36" cy="54" r="1.4" fill="#fbf5e6"/><circle cx="43" cy="60" r="1.4" fill="#fbf5e6"/>`)}${face(40, 37, 9, { skin: SKIN.fair, hair: HAIR.mila, mouth: "smile", cheeks: true })}
    <path d="M32 33 Q30 46 34 50 M48 33 Q50 46 46 50" fill="none" stroke="${HAIR.mila}" stroke-width="3" stroke-linecap="round"/>
    <g transform="rotate(20 46 20)"><rect x="34" y="12" width="22" height="13" rx="5" fill="#ffc83d" ${ink(1.4)}/></g>`;
}

function vacation() {
  return `<rect width="60" height="70" fill="#7fd3f7"/><circle cx="50" cy="10" r="7" fill="#ffc83d" ${ink(1)}/>
    <path d="M0 30 L60 30 L60 70 L0 70 Z" fill="#3fb7e0"/><path d="M0 36 Q8 33 16 36 T32 36 T48 36 T64 36 M0 50 Q8 47 16 50 T32 50 T48 50 T64 50" fill="none" stroke="#c9f1ff" stroke-width="1.6"/>
    <path d="M6 30 Q4 14 12 6 M12 6 Q2 6 -2 12 M12 6 Q20 2 26 6 M12 6 Q16 -2 22 -2" fill="none" stroke="#3f9a43" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="30" cy="50" rx="17" ry="7" fill="${P.tomato}" ${ink(1.4)}/><ellipse cx="30" cy="50" rx="8" ry="3" fill="#3fb7e0"/><path d="M15 48 L19 52 M41 48 L45 52 M30 43 L30 46" stroke="#fbf5e6" stroke-width="2.6"/>
    ${face(30, 37, 10, { skin: SKIN.light, hair: HAIR.bruno, shades: true, mouth: "open" })}
    <path d="M40 40 L46 34" stroke="${SKIN.light}" stroke-width="3.4" stroke-linecap="round"/><circle cx="47" cy="33" r="2.6" fill="${SKIN.light}" ${ink(0.8)}/>`;
}

function limbTube(d: string, fill: string, w = 4.6) {
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w - 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function team() {
  const gold = "#ffc83d";
  const skin = SKIN.tan;
  let crowd = "";
  const colors = ["#ef4f43", "#fbf5e6", "#ffc83d", "#5cb9f0", "#f06ba8"];
  for (let r = 0; r < 3; r += 1) for (let i = 0; i < 9; i += 1) crowd += `<circle cx="${3 + i * 5.6 + (r % 2) * 2.8}" cy="${17 + r * 4.4}" r="1.7" fill="${colors[(i + r * 2) % colors.length]}"/>`;
  let confetti = "";
  for (const [x, y, a, c] of [[6, 9, 20, "#ef4f43"], [12, 5, -30, "#ffc83d"], [40, 6, 40, "#63d6c1"], [45, 12, -10, "#f06ba8"], [36, 3, 70, "#5cb9f0"], [9, 30, 10, "#ffc83d"], [43, 30, -40, "#ef4f43"]] as const) confetti += `<rect x="${x - 1.4}" y="${y - 0.8}" width="2.8" height="1.6" transform="rotate(${a} ${x} ${y})" fill="${c}"/>`;
  let stripes = "";
  for (let i = 0; i < 5; i += 1) stripes += `<rect x="${12.5 + i * 5.6}" y="28" width="2.8" height="40" fill="#fbf5e6"/>`;
  const jersey = "M15 33 Q25 30 35 33 L42 37 L40 44 L36.5 42.5 L36.5 66 L13.5 66 L13.5 42.5 L10 44 L8 37 Z";
  return `<defs><clipPath id="jersey"><path d="${jersey}"/></clipPath></defs>
    <rect width="50" height="64" fill="#bfe3f5"/>
    <rect x="0" y="13" width="50" height="16" fill="#6a4a7a"/>${crowd}
    <rect x="0" y="28" width="50" height="36" fill="#7cc46a"/><path d="M0 40 L50 36" stroke="#fbf5e6" stroke-width="1.2" opacity="0.8"/><path d="M0 52 L50 48" stroke="#6ab45a" stroke-width="5" opacity="0.5"/>
    ${confetti}
    <rect x="21.8" y="23" width="6.4" height="11" rx="2" fill="${skin}" ${ink(1.1)}/>
    <path d="${jersey}" fill="#d94f5c"/><g clip-path="url(#jersey)">${stripes}</g><path d="${jersey}" fill="none" ${ink(1.5)}/>
    <path d="M20.5 31.5 L25 36.5 L29.5 31.5" fill="none" stroke="#fbf5e6" stroke-width="2.2" stroke-linejoin="round"/><path d="M20.5 31.5 L25 36.5 L29.5 31.5" fill="none" ${ink(0.7)}/>
    ${limbTube("M10.5 42 Q12 50 19 49", skin, 4.8)}${limbTube("M39.5 42 Q38 50 31 49", skin, 4.8)}
    <path d="M18 35 L32 35 Q32.5 45.5 25 48 Q17.5 45.5 18 35 Z" fill="${gold}" ${ink(1.3)}/>
    ${limbTube("M18.2 37.5 Q13.5 37.5 14.5 42 Q15.5 45 19.5 44.5", gold, 3)}${limbTube("M31.8 37.5 Q36.5 37.5 35.5 42 Q34.5 45 30.5 44.5", gold, 3)}
    <ellipse cx="25" cy="35" rx="7" ry="1.6" fill="#e0a52a" ${ink(0.9)}/>
    <path d="M20.5 37.5 Q20.8 43 23.5 45.5" fill="none" stroke="#fff6d0" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="23.2" y="47.5" width="3.6" height="3.6" fill="${gold}" ${ink(0.9)}/><rect x="20" y="51" width="10" height="3.6" rx="0.8" fill="#7c4527" ${ink(0.9)}/>
    <circle cx="19.5" cy="49" r="2.4" fill="${skin}" ${ink(1)}/><circle cx="30.5" cy="49" r="2.4" fill="${skin}" ${ink(1)}/>
    <circle cx="16.4" cy="20" r="2" fill="${skin}" ${ink(1)}/><circle cx="33.6" cy="20" r="2" fill="${skin}" ${ink(1)}/>
    ${face(25, 19, 8.6, { skin, hair: HAIR.dad, mustache: true, mouth: "open" })}
    <path d="M21.5 10.5 L22.6 7.4 L24.4 10 L26 6.8 L27.4 10 L29.2 8 L29.4 11.4 Z" fill="${HAIR.dad}" ${ink(1)}/>
    <circle cx="21.9" cy="19.6" r="1.35" fill="${INK}"/><circle cx="28.1" cy="19.6" r="1.35" fill="${INK}"/><circle cx="22.3" cy="19.1" r="0.45" fill="#fff"/><circle cx="28.5" cy="19.1" r="0.45" fill="#fff"/>
    <path d="M20.2 17.2 Q21.9 16.2 23.5 17 M26.5 17 Q28.1 16.2 29.8 17.2" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>
    <circle cx="8" cy="58" r="4" fill="#fbf5e6" ${ink(1.1)}/><path d="M8 55.8 L10 57.2 L9.3 59.6 L6.7 59.6 L6 57.2 Z" fill="${INK}"/>
    <rect width="50" height="64" fill="#c48a4e" opacity="0.14"/>`;
}

function baby() {
  let stars = "";
  for (const [x, y] of [[8, 8], [52, 10], [10, 40], [50, 42], [30, 6]]) stars += `<path d="M${x} ${y - 3} L${x + 1} ${y - 1} L${x + 3} ${y} L${x + 1} ${y + 1} L${x} ${y + 3} L${x - 1} ${y + 1} L${x - 3} ${y} L${x - 1} ${y - 1} Z" fill="#fff6d0" opacity="0.9"/>`;
  return `<rect width="60" height="50" fill="#a9dcf7"/>${stars}
    <path d="M-2 50 Q10 34 30 36 Q50 34 62 50 Z" fill="#fbf5e6" ${ink(1.2)}/><path d="M6 46 Q30 40 54 46" fill="none" stroke="#5cb9f0" stroke-width="1.4" stroke-dasharray="3 2"/>
    ${torso(30, 33, 20, 14, "#63d6c1", `<circle cx="30" cy="40" r="1.4" fill="#fbf5e6"/><circle cx="30" cy="44" r="1.4" fill="#fbf5e6"/>`)}
    <circle cx="30" cy="22" r="11" fill="${SKIN.light}" ${ink(1.5)}/>
    <path d="M27 12 Q29 7 33 9 Q30 10 31 13" fill="none" stroke="${HAIR.bruno}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M24.5 21 Q26 19.5 27.5 21 M32.5 21 Q34 19.5 35.5 21" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    <ellipse cx="23.5" cy="25.5" rx="2.4" ry="1.4" fill="${P.bubblegum}" opacity="0.55"/><ellipse cx="36.5" cy="25.5" rx="2.4" ry="1.4" fill="${P.bubblegum}" opacity="0.55"/>
    <ellipse cx="30" cy="28" rx="3.6" ry="2.4" fill="#f06ba8" ${ink(0.9)}/><circle cx="30" cy="28" r="1.2" fill="#fbf5e6"/>
    <path d="M46 30 L50 22" stroke="#c08a5e" stroke-width="2" stroke-linecap="round"/><circle cx="51" cy="20" r="3.6" fill="#ffc83d" ${ink(1)}/><circle cx="50" cy="19" r="1" fill="#fff"/>`;
}

function pets() {
  return `<rect width="60" height="50" fill="#f6e2bd"/><rect x="0" y="0" width="60" height="26" fill="#f2d2a0"/>
    <ellipse cx="30" cy="40" rx="28" ry="10" fill="#ef4f43" ${ink(1.4)}/><ellipse cx="30" cy="38" rx="24" ry="7" fill="#f06b5c"/>
    <path d="M10 40 Q12 28 26 28 Q40 26 44 34 Q46 42 36 44 L16 44 Q8 44 10 40 Z" fill="#d89a4e" ${ink(1.4)}/>
    <path d="M14 34 Q20 31 26 34" fill="none" stroke="#b87a34" stroke-width="1.2"/>
    ${dogHead(18, 34, 6)}
    <path d="M42 30 Q52 30 52 38 Q52 42 46 42" fill="none" stroke="#2a2342" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="38" cy="30" rx="8" ry="5" fill="#2a2342" ${ink(1.2)}/>
    <path d="M31 24 L32 18 L35 22 Z M37 22 L40 17 L41 23 Z" fill="#2a2342" ${ink(1)}/><ellipse cx="36" cy="24" rx="5.6" ry="4.6" fill="#2a2342" ${ink(1.2)}/>
    <path d="M33 24 Q34 25.4 35 24 M37 24 Q38 25.4 39 24" fill="none" stroke="#c8f07a" stroke-width="1" stroke-linecap="round"/>
    <path d="M47 44 L53 44" stroke="#fbf5e6" stroke-width="3" stroke-linecap="round"/><circle cx="46.5" cy="43" r="1.6" fill="#fbf5e6"/><circle cx="46.5" cy="45" r="1.6" fill="#fbf5e6"/><circle cx="53.5" cy="43" r="1.6" fill="#fbf5e6"/><circle cx="53.5" cy="45" r="1.6" fill="#fbf5e6"/>`;
}

function testCard() {
  const bars = ["#f4f4f4", "#ffd23d", "#40e0e8", "#4cd45a", "#e85ad8", "#ef4f43", "#3a5ae8"];
  let out = `<rect width="70" height="52" fill="#2b2150"/>`;
  bars.forEach((c, i) => (out += `<rect x="${i * 10}" y="0" width="10" height="38" fill="${c}"/>`));
  ["#1d1830", "#3a3157", "#6a6488", "#a9a4c0", "#f4f4f4"].forEach((c, i) => (out += `<rect x="${i * 14}" y="38" width="14" height="14" fill="${c}"/>`));
  out += `<circle cx="35" cy="24" r="15" fill="#2b2150" ${ink(1.6)}/><path d="M20 24 L50 24 M35 9 L35 39" stroke="#fbf5e6" stroke-width="0.8" opacity="0.6"/>`;
  out += `<g transform="translate(35 26) scale(0.13)">${mascotHead()}</g>`;
  return out;
}

const PHOTOS: Record<string, { bg: string; dw: number; dh: number; body: () => string; wood?: boolean }> = {
  familyPhoto: { bg: "#a9dcf7", dw: 120, dh: 80, body: family },
  mascotPhoto: { bg: "#5a4790", dw: 50, dh: 64, body: mascot, wood: true },
  cartPhoto: { bg: "#a9dcf7", dw: 80, dh: 56, body: cart },
  pillowPhoto: { bg: "#2b2150", dw: 56, dh: 70, body: pillow, wood: true },
  vacationPhoto: { bg: "#7fd3f7", dw: 60, dh: 70, body: vacation },
  teamPhoto: { bg: "#e9dcc0", dw: 50, dh: 64, body: team, wood: true },
  babyPhoto: { bg: "#a9dcf7", dw: 60, dh: 50, body: baby },
  petsPhoto: { bg: "#f6e2bd", dw: 60, dh: 50, body: pets, wood: true },
  testCard: { bg: "#2b2150", dw: 70, dh: 52, body: testCard, wood: true },
};

export const PHOTO_KINDS = Object.keys(PHOTOS);

export function photoArt(kind: string, w: number, h: number): string | null {
  const p = PHOTOS[kind];
  return p ? framed(w, h, p.bg, p.dw, p.dh, p.body(), p.wood) : null;
}
