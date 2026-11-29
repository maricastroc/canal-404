import { framed, ink, P, plain, r1, seeded, type Sheet } from "./kit";

const POST = "#9aa6b8";
const POST_SHADE = "#7d879c";
const DIRT = "#d99a64";
const DIRT_DARK = "#c47f4c";
const DIRT_LIGHT = "#e8b582";
const CHALK = P.white;
const LAMP_OFF = "#596179";
const LAMP_OFF_IN = "#7b859b";

const FENCE_W = 520;
const FENCE_H = 250;

function mesh(x0: number, y0: number, x1: number, y1: number, step: number, opacity: number, width: number) {
  const h = y1 - y0;
  const lines: string[] = [];
  for (let k = x0 - h; k < x1 + step; k += step) {
    lines.push(`M${k} ${y0} L${k + h} ${y1}`, `M${k + h} ${y0} L${k} ${y1}`);
  }
  return `<path d="${lines.join(" ")}" fill="none" stroke="${P.ink}" stroke-opacity="${opacity}" stroke-width="${width}"/>`;
}

function alambrado(variant: "a" | "b") {
  const hole = "M292 118 Q318 96 352 112 Q376 140 362 172 Q330 194 300 178 Q280 150 292 118 Z";
  const clip =
    variant === "b"
      ? `<clipPath id="mesh"><path d="M30 26 H540 V216 H30 Z ${hole}" clip-rule="evenodd"/></clipPath>`
      : `<clipPath id="mesh"><rect x="30" y="26" width="510" height="190"/></clipPath>`;
  const torn =
    variant === "b"
      ? `<path d="${hole}" fill="none" stroke="${P.ink}" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="3 7"/>` +
        `<path d="M296 116 L288 108 M318 102 L314 92 M352 112 L360 104 M366 146 L376 146 M346 182 L352 192 M304 180 L298 190 M288 150 L278 152" stroke="${P.ink}" stroke-opacity="0.55" stroke-width="2" fill="none" stroke-linecap="round"/>` +
        `<path d="M418 22 L470 22 L478 70 L462 66 L460 92 L428 92 L426 66 L410 70 Z" fill="${P.tomato}" ${ink(4)}/>` +
        `<path d="M446 22 L460 92 L452 92 Z" fill="${P.tomatoDeep}"/>` +
        `<path d="M418 22 L470 22 L478 70 L462 66 L460 92 L428 92 L426 66 L410 70 Z" fill="none" ${ink(4)}/>` +
        `<path d="M434 22 L444 34 L454 22" fill="none" stroke="${P.white}" stroke-width="4" stroke-linecap="round"/>`
      : "";
  const body =
    `<defs>${clip}</defs>` +
    `<g clip-path="url(#mesh)">${mesh(30, 26, 540, 216, 24, 0.32, 2.2)}</g>` +
    `<path d="M30 214 L540 214" stroke="${P.ink}" stroke-opacity="0.5" stroke-width="2.5"/>` +
    `<rect x="-10" y="214" width="556" height="36" fill="${P.cream2}" ${ink(4)}/>` +
    `<rect x="-8" y="238" width="552" height="10" fill="${P.cream3}"/>` +
    `<rect x="-10" y="214" width="556" height="36" fill="none" ${ink(4)}/>` +
    `<rect x="12" y="16" width="530" height="10" rx="3" fill="${POST}" ${ink(3.5)}/>` +
    `<rect x="12" y="6" width="18" height="212" rx="4" fill="${POST}" ${ink(4)}/>` +
    `<rect x="22" y="10" width="6" height="204" fill="${POST_SHADE}"/>` +
    `<rect x="12" y="6" width="18" height="212" rx="4" fill="none" ${ink(4)}/>` +
    torn;
  return framed(FENCE_W, FENCE_H, body);
}

function ball(x: number, y: number, r: number) {
  const k = r / 14;
  const pent = (cx: number, cy: number, s: number) => {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return `${r1(cx + Math.cos(a) * s)} ${r1(cy + Math.sin(a) * s)}`;
    });
    return `<path d="M${pts.join(" L")} Z" fill="${P.ink}"/>`;
  };
  return (
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.white}" ${ink(4)}/>` +
    pent(x, y, 4.6 * k) +
    `<path d="M${r1(x - r * 0.95)} ${r1(y - 3 * k)} L${r1(x - r * 0.62)} ${r1(y - 1 * k)} L${r1(x - r * 0.72)} ${r1(y + 6 * k)} L${r1(x - r * 0.93)} ${r1(y + 5 * k)} Z" fill="${P.ink}"/>` +
    `<path d="M${r1(x + r * 0.95)} ${r1(y - 3 * k)} L${r1(x + r * 0.62)} ${r1(y - 1 * k)} L${r1(x + r * 0.72)} ${r1(y + 6 * k)} L${r1(x + r * 0.93)} ${r1(y + 5 * k)} Z" fill="${P.ink}"/>` +
    `<path d="M${r1(x - 4 * k)} ${r1(y + r * 0.95)} L${r1(x - 3 * k)} ${r1(y + r * 0.66)} L${r1(x + 3 * k)} ${r1(y + r * 0.66)} L${r1(x + 4 * k)} ${r1(y + r * 0.95)} Z" fill="${P.ink}"/>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${ink(4)}/>`
  );
}

export { ball };

const FIELD_W = 2200;
const FIELD_H = 400;
const GOAL_LINE = 256;

function campinho() {
  const rnd = seeded(404);
  const cx = 1100;
  const parts: string[] = [];
  const farTop = 150;
  const farBase = GOAL_LINE - 4;
  parts.push(`<defs><clipPath id="far"><rect x="0" y="${farTop + 8}" width="${FIELD_W}" height="${farBase - farTop - 8}"/></clipPath></defs>`);
  parts.push(`<g clip-path="url(#far)">${mesh(0, farTop + 8, FIELD_W, farBase, 15, 0.2, 1.6)}</g>`);
  parts.push(`<rect x="-20" y="${farTop + 2}" width="${FIELD_W + 40}" height="7" rx="2" fill="${POST}" ${ink(2.5)}/>`);
  for (let x = 40; x < FIELD_W; x += 170) parts.push(`<rect x="${x}" y="${farTop - 4}" width="9" height="${farBase - farTop + 6}" rx="2" fill="${POST}" ${ink(2.5)}/>`);

  parts.push(`<path d="M-20 ${GOAL_LINE - 8} L${FIELD_W + 20} ${GOAL_LINE - 8} L${FIELD_W + 20} ${FIELD_H} L-20 ${FIELD_H} Z" fill="${DIRT}"/>`);
  parts.push(`<rect x="-20" y="${GOAL_LINE - 8}" width="${FIELD_W + 40}" height="12" fill="${DIRT_DARK}" opacity="0.55"/>`);
  for (let i = 0; i < 46; i += 1) {
    const x = rnd() * FIELD_W;
    const y = GOAL_LINE + 14 + rnd() * (FIELD_H - GOAL_LINE - 20);
    const t = (y - GOAL_LINE) / (FIELD_H - GOAL_LINE);
    const rx = 20 + rnd() * 70 * (0.5 + t);
    const ry = rx * (0.12 + t * 0.06);
    parts.push(`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${rnd() < 0.55 ? DIRT_LIGHT : DIRT_DARK}" opacity="${r1(0.45 + rnd() * 0.3)}"/>`);
  }
  parts.push(`<ellipse cx="${cx}" cy="${GOAL_LINE + 34}" rx="230" ry="26" fill="${DIRT_DARK}" opacity="0.5"/>`);
  parts.push(`<ellipse cx="${cx}" cy="${GOAL_LINE + 30}" rx="150" ry="14" fill="#b56f3f" opacity="0.45"/>`);
  for (let i = 0; i < 26; i += 1) {
    const edge = rnd() < 0.5;
    const x = edge ? rnd() * FIELD_W : rnd() < 0.5 ? rnd() * 380 : FIELD_W - rnd() * 380;
    const y = edge ? GOAL_LINE - 4 + rnd() * 10 : GOAL_LINE + 20 + rnd() * 120;
    const s = 0.7 + rnd() * 0.6;
    parts.push(`<path d="M${r1(x - 7 * s)} ${r1(y)} L${r1(x - 10 * s)} ${r1(y - 12 * s)} M${r1(x)} ${r1(y)} L${r1(x)} ${r1(y - 16 * s)} M${r1(x + 7 * s)} ${r1(y)} L${r1(x + 11 * s)} ${r1(y - 11 * s)}" stroke="${P.limeDeep}" stroke-width="${r1(3.5 * s)}" stroke-linecap="round" fill="none"/>`);
  }
  for (let i = 0; i < 30; i += 1) {
    const x = rnd() * FIELD_W;
    const y = GOAL_LINE + 16 + rnd() * 120;
    parts.push(`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(2 + rnd() * 3)}" ry="${r1(1.5 + rnd() * 1.5)}" fill="#a8683b" opacity="0.7"/>`);
  }

  const chalk = (d: string, w = 5) => `<path d="${d}" fill="none" stroke="${CHALK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  parts.push(chalk(`M40 ${GOAL_LINE} L${FIELD_W - 40} ${GOAL_LINE}`));
  parts.push(chalk(`M${cx - 300} ${GOAL_LINE} L${cx - 336} 318 L${cx + 336} 318 L${cx + 300} ${GOAL_LINE}`));
  parts.push(chalk(`M${cx - 640} ${GOAL_LINE} L${cx - 720} 404 M${cx + 640} ${GOAL_LINE} L${cx + 720} 404`));
  parts.push(`<ellipse cx="${cx}" cy="370" rx="8" ry="4" fill="${CHALK}" opacity="0.85"/>`);
  parts.push(chalk(`M60 ${GOAL_LINE} Q72 ${GOAL_LINE + 30} 54 ${GOAL_LINE + 52}`, 4));
  parts.push(chalk(`M${FIELD_W - 60} ${GOAL_LINE} Q${FIELD_W - 72} ${GOAL_LINE + 30} ${FIELD_W - 54} ${GOAL_LINE + 52}`, 4));

  const gl = cx - 220;
  const gr = cx + 220;
  const top = 104;
  const bl = gl + 30;
  const br = gr - 30;
  const bt = 122;
  const bb = 232;
  const netArea = `M${gl} ${top} L${gr} ${top} L${gr} ${GOAL_LINE} L${br} ${bb} L${bl} ${bb} L${gl} ${GOAL_LINE} Z`;
  parts.push(`<ellipse cx="${cx}" cy="${GOAL_LINE + 6}" rx="240" ry="10" fill="${P.ink}" opacity="0.18"/>`);
  parts.push(`<path d="${netArea}" fill="${P.white}" opacity="0.16"/>`);
  parts.push(`<clipPath id="net"><path d="${netArea}"/></clipPath>`);
  const net: string[] = [];
  for (let x = gl; x <= gr; x += 16) net.push(`M${x} ${top} L${x} ${GOAL_LINE}`);
  for (let y = top; y <= GOAL_LINE; y += 16) net.push(`M${gl} ${y} L${gr} ${y}`);
  parts.push(`<g clip-path="url(#net)"><path d="${net.join(" ")}" stroke="${P.white}" stroke-opacity="0.75" stroke-width="1.8" fill="none"/></g>`);
  parts.push(`<path d="M${bl} ${bt} L${br} ${bt} L${br} ${bb} L${bl} ${bb} Z M${gl} ${top} L${bl} ${bt} M${gr} ${top} L${br} ${bt} M${gl} ${GOAL_LINE} L${bl} ${bb} M${gr} ${GOAL_LINE} L${br} ${bb}" fill="none" stroke="${P.white}" stroke-width="3" stroke-opacity="0.9"/>`);
  parts.push(`<rect x="${gl - 8}" y="${top - 6}" width="16" height="${GOAL_LINE - top + 8}" rx="4" fill="${P.white}" ${ink(4.5)}/>`);
  parts.push(`<rect x="${gr - 8}" y="${top - 6}" width="16" height="${GOAL_LINE - top + 8}" rx="4" fill="${P.white}" ${ink(4.5)}/>`);
  parts.push(`<rect x="${gl - 8}" y="${top - 6}" width="${gr - gl + 16}" height="15" rx="4" fill="${P.white}" ${ink(4.5)}/>`);
  parts.push(`<rect x="${gl - 2}" y="${top + 1}" width="${gr - gl + 4}" height="3" fill="#dcd6e8"/>`);
  for (const x of [gl, gr]) parts.push(`<path d="M${x - 5} ${top + 30} L${x + 5} ${top + 36} M${x - 5} ${top + 80} L${x + 5} ${top + 86} M${x - 5} ${top + 130} L${x + 5} ${top + 136}" stroke="${P.tomato}" stroke-width="4" stroke-linecap="round"/>`);

  parts.push(`<ellipse cx="${cx - 96}" cy="${GOAL_LINE + 52}" rx="18" ry="5" fill="${P.ink}" opacity="0.25"/>`);
  parts.push(ball(cx - 96, GOAL_LINE + 36, 15));

  const bench = (x: number) =>
    `<rect x="${x}" y="${GOAL_LINE - 34}" width="150" height="10" rx="3" fill="${P.wood}" ${ink(3)}/>` +
    `<rect x="${x + 10}" y="${GOAL_LINE - 24}" width="8" height="24" fill="${P.woodDeep}" ${ink(2.5)}/>` +
    `<rect x="${x + 132}" y="${GOAL_LINE - 24}" width="8" height="24" fill="${P.woodDeep}" ${ink(2.5)}/>` +
    `<path d="M${x + 30} ${GOAL_LINE - 34} L${x + 30} ${GOAL_LINE - 46} Q${x + 44} ${GOAL_LINE - 54} ${x + 58} ${GOAL_LINE - 46} L${x + 58} ${GOAL_LINE - 34} Z" fill="${P.skyDeep}" ${ink(2.5)}/>` +
    `<path d="M${x + 84} ${GOAL_LINE - 34} L${x + 90} ${GOAL_LINE - 50} L${x + 106} ${GOAL_LINE - 50} L${x + 112} ${GOAL_LINE - 34} Z" fill="${P.sun}" ${ink(2.5)}/>`;
  parts.push(bench(1660));
  parts.push(bench(380));

  for (const [x, flip] of [[70, 1], [FIELD_W - 70, -1]] as const) {
    parts.push(`<rect x="${x - 3}" y="${GOAL_LINE - 70}" width="6" height="72" rx="2" fill="${P.sun}" ${ink(2.5)}/>`);
    parts.push(`<path d="M${x} ${GOAL_LINE - 70} L${x + 34 * flip} ${GOAL_LINE - 60} L${x} ${GOAL_LINE - 48} Z" fill="${P.tomato}" ${ink(2.5)}/>`);
  }
  return framed(FIELD_W, FIELD_H, parts.join(""));
}

const TOWER_W = 220;
const TOWER_H = 780;
const LAMPS = [56, 110, 164].flatMap((x) => [62, 106].map((y) => [x, y] as const));

function refletor() {
  const rungs: string[] = [];
  for (let y = 200; y < 720; y += 44) rungs.push(`M98 ${y} L88 ${y + 2} M122 ${y + 22} L132 ${y + 24}`);
  const body =
    `<rect x="74" y="742" width="72" height="38" rx="4" fill="${P.cream2}" ${ink(5)}/>` +
    `<rect x="76" y="768" width="68" height="10" fill="${P.cream3}"/>` +
    `<rect x="74" y="742" width="72" height="38" rx="4" fill="none" ${ink(5)}/>` +
    `<path d="M96 744 L124 744 L118 146 L102 146 Z" fill="${POST}" ${ink(5)}/>` +
    `<path d="M112 744 L122 744 L116 150 L110 150 Z" fill="${POST_SHADE}"/>` +
    `<path d="M96 744 L124 744 L118 146 L102 146 Z" fill="none" ${ink(5)}/>` +
    `<path d="${rungs.join(" ")}" stroke="${P.ink}" stroke-width="4" stroke-linecap="round" fill="none"/>` +
    `<path d="M70 148 L110 190 L150 148" fill="none" ${ink(4)}/>` +
    `<rect x="28" y="134" width="164" height="14" rx="3" fill="${P.plum700}" ${ink(4)}/>` +
    `<path d="M36 134 L36 118 M184 134 L184 118" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="18" y="28" width="184" height="110" rx="12" fill="${P.plum800}" ${ink(5)}/>` +
    `<rect x="24" y="34" width="172" height="10" rx="4" fill="${P.plum600}" opacity="0.7"/>` +
    LAMPS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="${LAMP_OFF}" ${ink(3)}/><circle cx="${x}" cy="${y}" r="12" fill="${LAMP_OFF_IN}"/><path d="M${x - 9} ${y - 6} Q${x - 5} ${y - 12} ${x + 2} ${y - 13}" stroke="${P.white}" stroke-opacity="0.45" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("");
  return framed(TOWER_W, TOWER_H, body);
}

function refletorLuz() {
  const body = LAMPS.map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="30" fill="#fff1b8" opacity="0.5"/>` +
      `<circle cx="${x}" cy="${y}" r="20" fill="#fffbe6" ${ink(3)}/>` +
      `<circle cx="${x}" cy="${y}" r="12" fill="${P.sunPale}"/>` +
      `<circle cx="${x}" cy="${y}" r="5" fill="${P.white}"/>`,
  ).join("");
  return framed(TOWER_W, TOWER_H, body);
}

function facho() {
  return plain(
    1000,
    760,
    `<defs><linearGradient id="beam" x1="0" y1="0" x2="0.55" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity="0.75"/><stop offset="0.55" stop-color="#ffe9a8" stop-opacity="0.28"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>` +
      `<path d="M30 0 L190 0 L1000 760 L260 760 Z" fill="url(#beam)"/>`,
  );
}

function muro() {
  const w = 660;
  const h = 210;
  const rnd = seeded(77);
  const bricks: string[] = [];
  for (let row = 0; row < 3; row += 1) {
    for (let k = 0; k < 3 - row; k += 1) {
      const x = 570 + k * 30 - (row % 2) * 15 + row * 12;
      const y = 150 + row * 16;
      bricks.push(`<rect x="${x}" y="${y}" width="28" height="14" fill="#c9764f" stroke="${P.ink}" stroke-width="2"/>`);
    }
  }
  const dots: string[] = [];
  for (let i = 0; i < 9; i += 1) dots.push(`<circle cx="${r1(30 + rnd() * 600)}" cy="${r1(40 + rnd() * 90)}" r="${r1(1.5 + rnd() * 2)}" fill="${P.cream3}"/>`);
  const body =
    `<rect x="0" y="22" width="${w}" height="${h - 22}" fill="${P.paper}" ${ink(5)}/>` +
    `<rect x="-8" y="10" width="${w + 16}" height="18" rx="3" fill="${P.cream2}" ${ink(5)}/>` +
    dots.join("") +
    `<rect x="0" y="140" width="${w}" height="${h - 140}" fill="${P.leaf}"/>` +
    `<path d="M0 140 L${w} 140" stroke="${P.ink}" stroke-width="4"/>` +
    `<path d="M562 140 Q570 132 586 138 Q608 128 630 140 L640 200 Q600 206 570 196 Q556 170 562 140 Z" fill="#e7d2a6"/>` +
    bricks.join("") +
    `<path d="M562 140 Q570 132 586 138 Q608 128 630 140 L640 200 Q600 206 570 196 Q556 170 562 140 Z" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>` +
    ball(52, 170, 16) +
    ball(110, 176, 12) +
    `<path d="M150 160 L170 160 M156 172 L178 172 M150 184 L170 184" stroke="${P.white}" stroke-width="5" stroke-linecap="round" opacity="0.9"/>` +
    `<rect x="0" y="22" width="${w}" height="${h - 22}" fill="none" ${ink(5)}/>` +
    `<rect x="-8" y="10" width="${w + 16}" height="18" rx="3" fill="${P.cream2}" ${ink(5)}/>`;
  return framed(w, h, body);
}

export function campinhoSheet(): Sheet {
  return {
    "alambrado-a": alambrado("a"),
    "alambrado-b": alambrado("b"),
    campinho: campinho(),
    refletor: refletor(),
    "refletor-luz": refletorLuz(),
    "refletor-facho": facho(),
    "muro-campinho": muro(),
  };
}

export const CAMPINHO = { fenceW: FENCE_W, fieldW: FIELD_W, towerW: TOWER_W, towerH: TOWER_H, lamps: LAMPS };
