import type React from "react";
import { Bigodes, Marisa, type FolkMood } from "@/components/characters/ResortFolks";
import { localized } from "@/i18n/copy";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { Figure } from "@/characters/canon/Figure";
import { faceView, TALK_REACH, VACATION_DECO, VACATION_OUTFIT, VACATION_SCENES, type VacationScene } from "@/characters/sprites/offAirVacation";

const display = { fontFamily: "var(--font-luckiest)" };
const ART = "/assets/off-air-vacation";
const SAND = "#f3d38f";
const SAND_WET = "#e6bf75";

const C = {
  wall: "#ffb36b",
  wallShade: "#f39b6d",
  plinth: "#e0784d",
  shutter: "#2fb5a8",
  pave: "#f4dcb4",
  paveStone: "#e9c79a",
  paveJoint: "#dcc092",
  lobby: "#e8a25f",
  lobbyLight: "#f0b876",
  floorA: "#f4dcb4",
  floorB: "#e9c79a",
  counterTop: "#e3a874",
  counterPanel: "#9c5f37",
  table: "#c97a4a",
  tableGrain: "#b06c3f",
  tableEdge: "#e3a874",
  water: P.mint,
  waterDeep: P.mintDeep,
  chrome: "#c9d0de",
};

type Pt = { x: number; y: number };

function f(n: number) {
  return Number(n.toFixed(2));
}

function Sprite({ name, x, bottom, h, w0, h0, flip = false, rotate = 0, opacity }: { name: string; x: number; bottom: number; h: number; w0: number; h0: number; flip?: boolean; rotate?: number; opacity?: number }) {
  const w = (h * w0) / h0;
  const t = [flip ? `translate(${2 * x} 0) scale(-1 1)` : "", rotate ? `rotate(${rotate} ${x} ${bottom - h / 2})` : ""].join(" ").trim();
  return (
    <g transform={t || undefined} opacity={opacity}>
      <image href={`${ART}/${name}.svg`} x={x - w / 2} y={bottom - h} width={w} height={h} />
    </g>
  );
}

function Shadow({ x, y, rx, ry, opacity = 0.22 }: { x: number; y: number; rx: number; ry: number; opacity?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={P.ink} opacity={opacity} />;
}

const SPIKES = 217;

function Deco({ scene, x, feet, h, squash = 0.25 }: { scene: VacationScene; x: number; feet: number; h: number; squash?: number }) {
  const rx = h * 0.24;
  return (
    <g>
      <Shadow x={x - h * 0.04} y={feet - h * 0.004} rx={rx} ry={rx * squash} />
      <Figure model={VACATION_DECO} pose={scene.pose} outfit={VACATION_OUTFIT} expression={scene.expression} x={x} y={feet} height={(h * 200) / SPIKES} />
    </g>
  );
}

export function OffAirVacationDecoBust({ className }: { className?: string }) {
  const scene = VACATION_SCENES.castIntro;
  return (
    <svg viewBox={faceView().join(" ")} className={className} aria-hidden overflow="hidden">
      <Figure model={VACATION_DECO} pose={scene.pose} outfit={VACATION_OUTFIT} expression={scene.expression} />
    </svg>
  );
}

function Cat({ x, line, s, gaze = -7, base = 214, mood = "normal" }: { x: number; line: number; s: number; gaze?: number; base?: number; mood?: FolkMood }) {
  return (
    <g transform={`translate(${x} ${line}) scale(${s}) translate(-120 ${-base})`}>
      <Bigodes mood={mood} gaze={gaze} />
    </g>
  );
}

function Gull({ x, feet, h }: { x: number; feet: number; h: number }) {
  const s = h / 224;
  return (
    <g>
      <Shadow x={x} y={feet} rx={h * 0.22} ry={h * 0.04} />
      <g transform={`translate(${x} ${feet}) scale(${s}) translate(-100 -226)`}>
        <Marisa mood="normal" />
      </g>
    </g>
  );
}

function polar(cx: number, cy: number, deg: number, len: number): Pt {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + Math.cos(a) * len, y: cy + Math.sin(a) * len };
}

function taperedHand(cx: number, cy: number, deg: number, len: number, width: number) {
  const tip = polar(cx, cy, deg, len);
  const l = polar(cx, cy, deg - 90, width / 2);
  const r = polar(cx, cy, deg + 90, width / 2);
  const tail = polar(cx, cy, deg + 180, width * 0.6);
  return `M${f(l.x)} ${f(l.y)} L${f(tip.x)} ${f(tip.y)} L${f(r.x)} ${f(r.y)} L${f(tail.x)} ${f(tail.y)} Z`;
}

function StoppedClock({ cx, cy, r, sw }: { cx: number; cy: number; r: number; sw: number }) {
  const second = 228;
  const tip = polar(cx, cy, second, r * 0.84);
  const tail = polar(cx, cy, second + 180, r * 0.22);
  const near = polar(cx, cy, second - 14, r * 0.72);
  const far = polar(cx, cy, second - 24, r * 0.66);
  return (
    <g>
      <circle cx={cx + sw * 0.5} cy={cy + sw * 0.9} r={r * 1.24} fill={P.ink} opacity="0.18" />
      <circle cx={cx} cy={cy} r={r * 1.22} fill={P.wood} stroke={P.ink} strokeWidth={sw} />
      <path d={`M${f(cx - r * 0.98)} ${f(cy - r * 0.42)} A${r * 1.08} ${r * 1.08} 0 0 1 ${f(cx + r * 0.42)} ${f(cy - r * 1.02)}`} fill="none" stroke="#d08c58" strokeWidth={sw * 0.6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill={P.paper} stroke={P.ink} strokeWidth={sw * 0.7} />
      {Array.from({ length: 12 }, (_, i) => {
        const major = i % 3 === 0;
        const a = polar(cx, cy, i * 30, r * (major ? 0.66 : 0.76));
        const b = polar(cx, cy, i * 30, r * 0.86);
        return <path key={i} d={`M${f(a.x)} ${f(a.y)} L${f(b.x)} ${f(b.y)}`} stroke={P.ink} strokeWidth={sw * (major ? 0.55 : 0.32)} strokeLinecap="round" />;
      })}
      <path d={taperedHand(cx, cy, 122, r * 0.5, r * 0.2)} fill={P.ink} stroke={P.ink} strokeWidth={sw * 0.25} strokeLinejoin="round" />
      <path d={taperedHand(cx, cy, 24, r * 0.78, r * 0.15)} fill={P.ink} stroke={P.ink} strokeWidth={sw * 0.25} strokeLinejoin="round" />
      <path d={`M${f(tail.x)} ${f(tail.y)} L${f(tip.x)} ${f(tip.y)}`} stroke={P.tomato} strokeWidth={sw * 0.32} strokeLinecap="round" />
      <path d={`M${f(near.x)} ${f(near.y)} l${f(-r * 0.04)} ${f(r * 0.12)} M${f(far.x)} ${f(far.y)} l${f(-r * 0.03)} ${f(r * 0.09)}`} stroke={P.tomato} strokeWidth={sw * 0.24} strokeLinecap="round" opacity="0.75" />
      <circle cx={cx} cy={cy} r={r * 0.12} fill={P.tomato} stroke={P.ink} strokeWidth={sw * 0.25} />
    </g>
  );
}

function StaticScreen({ x, y, w, h, sw }: { x: number; y: number; w: number; h: number; sw: number }) {
  const dots = [];
  const rows = 6;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const k = (r * 5 + c * 3) % 7;
      const dw = w * (0.14 + (k % 3) * 0.08);
      const dx = ((c * 0.33 + ((r * 37) % 10) * 0.029) % 0.8) * w;
      dots.push(<rect key={`${r}-${c}`} x={x + dx} y={y + h * 0.08 + (r * h * 0.86) / rows} width={Math.min(dw, w - dx)} height={h * 0.08} rx={h * 0.03} fill={k % 2 ? P.ink : P.white} opacity={k % 2 ? 0.45 : 1} />);
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={sw} fill="#c9d0de" />
      {dots}
      <rect x={x} y={y + h * 0.56} width={w} height={h * 0.16} fill={P.white} opacity="0.55" />
      <rect x={x} y={y} width={w} height={h} rx={sw} fill="none" stroke={P.ink} strokeWidth={sw * 0.8} />
    </g>
  );
}

function OldTv({ x, bottom, w, sw, ghost = false }: { x: number; bottom: number; w: number; sw: number; ghost?: boolean }) {
  const h = w * 0.8;
  const cab = w * 1.05;
  const top = bottom - cab - h;
  const left = x - w / 2;
  return (
    <g>
      <Shadow x={x + sw} y={bottom} rx={w * 0.62} ry={w * 0.1} />
      <path d={`M${x} ${top + 1} L${f(x - w * 0.3)} ${f(top - w * 0.4)} M${x} ${top + 1} L${f(x + w * 0.26)} ${f(top - w * 0.44)}`} stroke={P.ink} strokeWidth={sw * 0.7} strokeLinecap="round" />
      <circle cx={f(x - w * 0.3)} cy={f(top - w * 0.4)} r={sw * 0.9} fill={P.tomato} stroke={P.ink} strokeWidth={sw * 0.5} />
      <circle cx={f(x + w * 0.26)} cy={f(top - w * 0.44)} r={sw * 0.9} fill={P.tomato} stroke={P.ink} strokeWidth={sw * 0.5} />
      <rect x={left - w * 0.06} y={bottom - cab} width={w * 1.12} height={cab} rx={sw * 0.8} fill={P.wood} stroke={P.ink} strokeWidth={sw} />
      <path d={`M${x} ${f(bottom - cab * 0.84)} L${x} ${f(bottom - cab * 0.16)}`} stroke={P.woodDeep} strokeWidth={sw * 0.55} />
      <circle cx={f(x - w * 0.1)} cy={f(bottom - cab * 0.5)} r={sw * 0.45} fill={P.ink} />
      <circle cx={f(x + w * 0.1)} cy={f(bottom - cab * 0.5)} r={sw * 0.45} fill={P.ink} />
      <rect x={left} y={top} width={w} height={h} rx={sw * 1.6} fill={P.plum600} stroke={P.ink} strokeWidth={sw} />
      <StaticScreen x={left + w * 0.09} y={top + h * 0.13} w={w * 0.64} h={h * 0.74} sw={sw} />
      {ghost && <image href={`${ART}/face-mascot-normal.svg`} x={left + w * 0.09} y={top + h * 0.13} width={w * 0.64} height={h * 0.74} preserveAspectRatio="xMidYMid meet" opacity="0.62" />}
      <circle cx={left + w * 0.86} cy={top + h * 0.3} r={w * 0.065} fill={P.sun} stroke={P.ink} strokeWidth={sw * 0.5} />
      <circle cx={left + w * 0.86} cy={top + h * 0.56} r={w * 0.065} fill={P.tomato} stroke={P.ink} strokeWidth={sw * 0.5} />
      <path d={`M${left + w * 0.8} ${top + h * 0.8} L${left + w * 0.92} ${top + h * 0.8}`} stroke={P.ink} strokeWidth={sw * 0.45} strokeLinecap="round" />
    </g>
  );
}

function Sparkle({ x, y, s }: { x: number; y: number; s: number }) {
  const star = (k: number) => `M0 ${-k} L${k * 0.24} ${-k * 0.24} L${k} 0 L${k * 0.24} ${k * 0.24} L0 ${k} L${-k * 0.24} ${k * 0.24} L${-k} 0 L${-k * 0.24} ${-k * 0.24} Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={s * 1.5} fill={P.sunPale} opacity="0.55" />
      <path d={star(s)} fill={P.white} stroke={P.ink} strokeWidth={s * 0.16} strokeLinejoin="round" />
      <path d={star(s * 0.42)} transform={`translate(${s * 1.15} ${s * 0.9})`} fill={P.white} stroke={P.ink} strokeWidth={s * 0.12} strokeLinejoin="round" />
    </g>
  );
}

function Bang({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x + r * 0.16} cy={y + r * 0.22} r={r} fill={P.ink} />
      <circle cx={x} cy={y} r={r} fill={P.sun} stroke={P.ink} strokeWidth={r * 0.2} />
      <text x={x} y={y + r * 0.5} textAnchor="middle" fontSize={r * 1.45} fill={P.ink} style={display}>
        !
      </text>
    </g>
  );
}

const QUESTION = "M-3.8 -3.6 Q-3.8 -8 0.2 -8 Q4.2 -8 4.2 -4.2 Q4.2 -1.6 1.6 -0.4 Q0.2 0.4 0.2 2.6";

function QuestionMark({ x, y, s, color = P.plum500, outline = false }: { x: number; y: number; s: number; color?: string; outline?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {outline && (
        <g>
          <path d={QUESTION} fill="none" stroke={P.ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="0.2" cy="6.6" r="3.4" fill={P.ink} />
        </g>
      )}
      <path d={QUESTION} fill="none" stroke={color} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="0.2" cy="6.6" r="2" fill={color} />
    </g>
  );
}

function Balloon({ x, y, w, h, r, tail, sw }: { x: number; y: number; w: number; h: number; r: number; tail: { from: number; to: number; tip: Pt }; sw: number }) {
  const b = y + h;
  const from = Math.max(x + r, Math.min(tail.from, tail.to));
  const to = Math.min(x + w - r, Math.max(tail.from, tail.to));
  const d = [
    `M${x + r} ${y}`,
    `L${x + w - r} ${y}`,
    `Q${x + w} ${y} ${x + w} ${y + r}`,
    `L${x + w} ${b - r}`,
    `Q${x + w} ${b} ${x + w - r} ${b}`,
    `L${to} ${b}`,
    `L${tail.tip.x} ${tail.tip.y}`,
    `L${from} ${b}`,
    `L${x + r} ${b}`,
    `Q${x} ${b} ${x} ${b - r}`,
    `L${x} ${y + r}`,
    `Q${x} ${y} ${x + r} ${y}`,
    "Z",
  ].join(" ");
  return <path d={d} fill={P.white} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />;
}

function Window({ x, y, w, h, sw, box = true }: { x: number; y: number; w: number; h: number; sw: number; box?: boolean }) {
  const sh = w * 0.32;
  const louvers = [0.2, 0.35, 0.5, 0.65, 0.8];
  return (
    <g>
      <rect x={x - sh - sw * 0.6} y={y - h * 0.14} width={w + sh * 2 + sw * 1.2} height={h * 0.14} rx={sw * 0.4} fill={P.paper} stroke={P.ink} strokeWidth={sw * 0.75} />
      {[x - sh, x + w].map((sx) => (
        <g key={sx}>
          <rect x={sx} y={y} width={sh} height={h} fill={C.shutter} stroke={P.ink} strokeWidth={sw * 0.85} />
          <path d={louvers.map((k) => `M${f(sx + sh * 0.18)} ${f(y + h * k)} L${f(sx + sh * 0.82)} ${f(y + h * k)}`).join(" ")} stroke={P.mintDeep} strokeWidth={sw * 0.55} strokeLinecap="round" />
        </g>
      ))}
      <rect x={x} y={y} width={w} height={h} fill={P.skyPale} stroke={P.ink} strokeWidth={sw} />
      <path d={`M${x} ${f(y + h * 0.62)} L${f(x + w * 0.62)} ${y} L${f(x + w * 0.84)} ${y} L${x} ${f(y + h * 0.86)} Z`} fill={P.white} opacity="0.55" />
      <path d={`M${f(x + w / 2)} ${y} L${f(x + w / 2)} ${y + h} M${x} ${f(y + h * 0.42)} L${x + w} ${f(y + h * 0.42)}`} stroke={P.paper} strokeWidth={sw * 0.9} />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={P.ink} strokeWidth={sw} />
      <rect x={x - sw * 1.2} y={y + h} width={w + sw * 2.4} height={h * 0.1} rx={sw * 0.4} fill={P.paper} stroke={P.ink} strokeWidth={sw * 0.75} />
      {box && (
        <g>
          {[0.08, 0.3, 0.52, 0.74, 0.94].map((k) => (
            <ellipse key={k} cx={f(x + w * k)} cy={f(y + h * 1.13)} rx={h * 0.09} ry={h * 0.06} fill={P.leaf} stroke={P.ink} strokeWidth={sw * 0.4} />
          ))}
          {[0.2, 0.5, 0.82].map((k, i) => (
            <circle key={k} cx={f(x + w * k)} cy={f(y + h * 1.08)} r={h * 0.065} fill={i === 1 ? P.sun : P.bubblegum} stroke={P.ink} strokeWidth={sw * 0.4} />
          ))}
          <rect x={x - sw * 0.6} y={y + h * 1.14} width={w + sw * 1.2} height={h * 0.18} rx={sw * 0.4} fill={P.wood} stroke={P.ink} strokeWidth={sw * 0.75} />
        </g>
      )}
    </g>
  );
}

function WaveLines({ y, from, to, gap = 30, size = 10, color = P.white }: { y: number; from: number; to: number; gap?: number; size?: number; color?: string }) {
  const parts = [];
  for (let x = from; x < to; x += gap) parts.push(<path key={x} d={`M${x} ${y} q${size / 4} ${-size / 5} ${size / 2} 0 q${size / 4} ${size / 5} ${size / 2} 0`} fill="none" stroke={color} strokeWidth={size / 5} strokeLinecap="round" opacity="0.8" />);
  return <g>{parts}</g>;
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g fill={P.white} opacity="0.95" transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="20" ry="7" />
      <ellipse cx="-8" cy="-5" rx="10" ry="7" />
      <ellipse cx="6" cy="-7" rx="11" ry="8" />
    </g>
  );
}

function ResortSign({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const bulbs: Pt[] = [];
  const nx = 12;
  for (let i = 0; i < nx; i += 1) {
    const bx = x + 6 + (i * (w - 12)) / (nx - 1);
    bulbs.push({ x: bx, y: y + 3.4 }, { x: bx, y: y + h - 3.4 });
  }
  bulbs.push({ x: x + 3.4, y: y + h / 2 }, { x: x + w - 3.4, y: y + h / 2 });
  return (
    <g>
      <path d={`M${x + 18} ${y + h} L${x + 18} ${y + h + 9} M${x + w - 18} ${y + h} L${x + w - 18} ${y + h + 9}`} stroke={P.ink} strokeWidth="3.6" strokeLinecap="round" />
      <path d={`M${x + 18} ${y + h} L${x + 18} ${y + h + 9} M${x + w - 18} ${y + h} L${x + w - 18} ${y + h + 9}`} stroke={P.plum600} strokeWidth="1.4" strokeLinecap="round" />
      <rect x={x + 2.5} y={y + 3} width={w} height={h} rx="6" fill={P.ink} />
      <rect x={x} y={y} width={w} height={h} rx="6" fill={P.plum800} stroke={P.ink} strokeWidth="3" />
      <rect x={x + 6.5} y={y + 6.5} width={w - 13} height={h - 13} rx="3" fill="none" stroke={P.sun} strokeWidth="0.9" opacity="0.45" />
      {bulbs.map((b, i) => (
        <circle key={i} cx={f(b.x)} cy={b.y} r="1.6" fill={i === 15 ? P.plum600 : P.sunPale} />
      ))}
      <text x={x + w / 2} y={y + h / 2 + 5.6} textAnchor="middle" fontSize="15.5" fill={P.sun} stroke={P.ink} strokeWidth="1.1" paintOrder="stroke" style={display} letterSpacing="1">
        RESORT 404
      </text>
    </g>
  );
}

function Awning({ x, y, w, h, sw }: { x: number; y: number; w: number; h: number; sw: number }) {
  const n = 8;
  const step = w / n;
  const flare = step / 2;
  const at = (i: number, yy: number) => x + i * step + ((yy - y) / h) * ((i * step - w / 2) / (w / 2)) * flare;
  const stripes = [];
  for (let i = 0; i < n; i += 2) stripes.push(<path key={i} d={`M${f(at(i, y))} ${y} L${f(at(i + 1, y))} ${y} L${f(at(i + 1, y + h))} ${y + h} L${f(at(i, y + h))} ${y + h} Z`} fill={P.mint} />);
  const scallop = [];
  for (let i = 0; i < n; i += 1) {
    const a = at(i, y + h);
    const b = at(i + 1, y + h);
    scallop.push(<path key={i} d={`M${f(a)} ${y + h} Q${f((a + b) / 2)} ${f(y + h + h * 0.55)} ${f(b)} ${y + h} Z`} fill={i % 2 ? P.white : P.mint} stroke={P.ink} strokeWidth={sw * 0.75} strokeLinejoin="round" />);
  }
  const outline = `M${x} ${y} L${x + w} ${y} L${f(at(n, y + h))} ${y + h} L${f(at(0, y + h))} ${y + h} Z`;
  return (
    <g>
      <path d={outline} fill={P.white} />
      {stripes}
      {scallop}
      <path d={outline} fill="none" stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={x - sw} y={y - sw * 1.2} width={w + sw * 2} height={sw * 1.6} rx={sw * 0.8} fill={P.plum700} stroke={P.ink} strokeWidth={sw * 0.6} />
    </g>
  );
}

function CounterBox({ x, base, w, h, vp, depth, sw }: { x: number; base: number; w: number; h: number; vp: Pt; depth: number; sw: number }) {
  const back = (p: Pt): Pt => ({ x: p.x + (vp.x - p.x) * depth, y: p.y + (vp.y - p.y) * depth });
  const flt = { x, y: base - h };
  const frt = { x: x + w, y: base - h };
  const flb = { x, y: base };
  const blt = back(flt);
  const brt = back(frt);
  const blb = back(flb);
  const pt = (p: Pt) => `${f(p.x)} ${f(p.y)}`;
  const slab = h * 0.14;
  const panels = Math.max(2, Math.round(w / (h * 1.25)));
  const gap = sw * 2;
  const pw = (w - gap * (panels + 1)) / panels;
  return (
    <g>
      <path d={`M${x - sw} ${base + sw * 0.6} L${x + w + sw} ${base + sw * 0.6}`} stroke={P.ink} strokeWidth={sw * 2.4} opacity="0.16" />
      {x > vp.x && <path d={`M${pt(flt)} L${pt(blt)} L${pt(blb)} L${pt(flb)} Z`} fill={P.woodDeep} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />}
      <rect x={x} y={base - h} width={w} height={h} fill={P.wood} stroke={P.ink} strokeWidth={sw} />
      <rect x={x} y={base - h + slab} width={w} height={h * 0.13} fill={P.mint} stroke={P.ink} strokeWidth={sw * 0.6} />
      {Array.from({ length: panels }, (_, i) => (
        <rect key={i} x={f(x + gap + i * (pw + gap))} y={f(base - h + slab + h * 0.22)} width={f(pw)} height={f(h * 0.5)} rx={sw * 0.8} fill={C.counterPanel} stroke={P.ink} strokeWidth={sw * 0.65} />
      ))}
      <rect x={x} y={base - h * 0.1} width={w} height={h * 0.1} fill={P.woodDark} />
      <rect x={x} y={base - h} width={w} height={h} fill="none" stroke={P.ink} strokeWidth={sw} />
      <path d={`M${pt(flt)} L${pt(blt)} L${pt(brt)} L${pt(frt)} Z`} fill={C.counterTop} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={x - sw * 0.5} y={base - h} width={w + sw} height={slab} fill="#d39663" stroke={P.ink} strokeWidth={sw * 0.8} />
    </g>
  );
}

function Poster({ x, y, w, rotate = 0, sw }: { x: number; y: number; w: number; rotate?: number; sw: number }) {
  const h = w * 1.3;
  return (
    <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={sw * 0.4} fill={P.paper} stroke={P.ink} strokeWidth={sw} />
      <rect x={x + w * 0.1} y={y + w * 0.1} width={w * 0.8} height={h * 0.56} fill={P.mint} stroke={P.ink} strokeWidth={sw * 0.5} />
      <circle cx={x + w / 2} cy={y + h * 0.36} r={w * 0.28} fill={P.paper} stroke={P.ink} strokeWidth={sw * 0.6} />
      <rect x={x + w * 0.32} y={y + h * 0.28} width={w * 0.36} height={w * 0.24} rx={sw * 0.5} fill={P.sky} stroke={P.ink} strokeWidth={sw * 0.5} />
      <path d={`M${x + w * 0.42} ${y + h * 0.27} L${x + w * 0.36} ${y + h * 0.2} M${x + w * 0.58} ${y + h * 0.27} L${x + w * 0.64} ${y + h * 0.2}`} stroke={P.ink} strokeWidth={sw * 0.45} strokeLinecap="round" />
      <rect x={x + w * 0.14} y={y + h * 0.73} width={w * 0.72} height={h * 0.08} rx={sw * 0.3} fill={P.tomato} />
      <rect x={x + w * 0.26} y={y + h * 0.85} width={w * 0.48} height={h * 0.05} rx={sw * 0.3} fill={P.plum500} opacity="0.7" />
      <path d={`M${x + w} ${y + h * 0.82} L${x + w * 0.8} ${y + h} L${x + w} ${y + h} Z`} fill={P.cream2} stroke={P.ink} strokeWidth={sw * 0.6} strokeLinejoin="round" />
    </g>
  );
}

function SignArrow({ x, y, w, dir, color, icon, sw }: { x: number; y: number; w: number; dir: 1 | -1; color: string; icon: "wave" | "bell"; sw: number }) {
  const h = w * 0.36;
  const tip = h * 0.5;
  const d = dir > 0 ? `M${x} ${y} L${x + w - tip} ${y} L${x + w} ${y + h / 2} L${x + w - tip} ${y + h} L${x} ${y + h} Z` : `M${x + w} ${y} L${x + tip} ${y} L${x} ${y + h / 2} L${x + tip} ${y + h} L${x + w} ${y + h} Z`;
  const cx = x + w / 2 + (dir > 0 ? -tip * 0.3 : tip * 0.3);
  const cy = y + h / 2;
  return (
    <g>
      <path d={d} transform={`translate(${sw * 0.6} ${sw * 0.7})`} fill={P.ink} />
      <path d={d} fill={color} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M${dir > 0 ? x + sw * 1.4 : x + tip + sw * 0.6} ${y + h * 0.22} L${dir > 0 ? x + w - tip - sw * 0.6 : x + w - sw * 1.4} ${y + h * 0.22}`} stroke={P.white} strokeWidth={sw * 0.5} strokeLinecap="round" opacity="0.6" />
      {icon === "wave" ? (
        <path d={`M${cx - h * 0.9} ${cy + h * 0.06} q${h * 0.22} ${-h * 0.3} ${h * 0.45} 0 q${h * 0.22} ${h * 0.3} ${h * 0.45} 0 q${h * 0.22} ${-h * 0.3} ${h * 0.45} 0 q${h * 0.22} ${h * 0.3} ${h * 0.45} 0`} fill="none" stroke={P.ink} strokeWidth={sw * 0.8} strokeLinecap="round" />
      ) : (
        <g>
          <path d={`M${cx - h * 0.4} ${cy + h * 0.22} Q${cx - h * 0.4} ${cy - h * 0.3} ${cx} ${cy - h * 0.3} Q${cx + h * 0.4} ${cy - h * 0.3} ${cx + h * 0.4} ${cy + h * 0.22} Z`} fill={P.paper} stroke={P.ink} strokeWidth={sw * 0.6} strokeLinejoin="round" />
          <path d={`M${cx - h * 0.5} ${cy + h * 0.24} L${cx + h * 0.5} ${cy + h * 0.24}`} stroke={P.ink} strokeWidth={sw * 0.8} strokeLinecap="round" />
          <circle cx={cx} cy={cy - h * 0.36} r={h * 0.07} fill={P.ink} />
        </g>
      )}
    </g>
  );
}

function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

function quadTangent(a: Pt, c: Pt, b: Pt, t: number): Pt {
  return { x: 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x), y: 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y) };
}

function Palm({ x, y, h, lean, sw }: { x: number; y: number; h: number; lean: number; sw: number }) {
  const a = { x, y };
  const top = { x: x + lean, y: y - h * 0.7 };
  const c = { x: x + lean * 0.08, y: y - h * 0.4 };
  const left: Pt[] = [];
  const right: Pt[] = [];
  const rings: string[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const p = quad(a, c, top, t);
    const d = quadTangent(a, c, top, t);
    const len = Math.hypot(d.x, d.y);
    const n = { x: -d.y / len, y: d.x / len };
    const w = h * (0.078 - 0.034 * t);
    left.push({ x: p.x + (n.x * w) / 2, y: p.y + (n.y * w) / 2 });
    right.push({ x: p.x - (n.x * w) / 2, y: p.y - (n.y * w) / 2 });
    if (i > 0 && i < 10) rings.push(`M${f(left[i].x)} ${f(left[i].y)} Q${f(p.x - d.y * 0.02)} ${f(p.y + h * 0.012)} ${f(right[i].x)} ${f(right[i].y)}`);
  }
  const trunk = `M${left.map((p) => `${f(p.x)} ${f(p.y)}`).join(" L")} L${right.reverse().map((p) => `${f(p.x)} ${f(p.y)}`).join(" L")} Z`;
  const frond = (deg: number, len: number, fill: string, rib: string, key: string) => {
    const r = (deg * Math.PI) / 180;
    const tip = { x: top.x + Math.cos(r) * len, y: top.y + Math.sin(r) * len * 0.75 + len * 0.32 };
    const ctrl = { x: top.x + Math.cos(r) * len * 0.55, y: top.y + Math.sin(r) * len * 0.55 - len * 0.2 };
    const upper: Pt[] = [];
    const lower: Pt[] = [];
    const steps = 10;
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      const p = quad(top, ctrl, tip, t);
      const d = quadTangent(top, ctrl, tip, t);
      const l = Math.hypot(d.x, d.y);
      const n = { x: -d.y / l, y: d.x / l };
      const w = len * 0.13 * Math.pow(Math.sin(Math.PI * t), 0.8) * (1 - t * 0.25);
      upper.push({ x: p.x + n.x * w, y: p.y + n.y * w });
      const k = i % 2 ? 1 : 0.35;
      lower.push({ x: p.x - n.x * w * k, y: p.y - n.y * w * k });
    }
    const d = `M${f(top.x)} ${f(top.y)} L${upper.map((p) => `${f(p.x)} ${f(p.y)}`).join(" L")} L${f(tip.x)} ${f(tip.y)} L${lower.reverse().map((p) => `${f(p.x)} ${f(p.y)}`).join(" L")} Z`;
    return (
      <g key={key}>
        <path d={d} fill={fill} stroke={P.ink} strokeWidth={sw * 0.8} strokeLinejoin="round" />
        <path d={`M${f(top.x)} ${f(top.y)} Q${f(ctrl.x)} ${f(ctrl.y)} ${f(tip.x)} ${f(tip.y)}`} fill="none" stroke={rib} strokeWidth={sw * 0.55} strokeLinecap="round" />
      </g>
    );
  };
  const L = h * 0.36;
  return (
    <g>
      {[-150, -92, -36, 172, 8].map((deg, i) => frond(deg, L * (i % 2 ? 0.9 : 1), P.leafDeep, P.leaf, `b${deg}`))}
      <path d={trunk} fill={P.wood} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d={rings.join(" ")} fill="none" stroke={P.woodDeep} strokeWidth={sw * 0.6} strokeLinecap="round" />
      {[
        [-0.035, 0.04],
        [0.03, 0.045],
        [-0.002, 0.07],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={f(top.x + dx * h)} cy={f(top.y + dy * h)} r={h * 0.036} fill={P.woodDark} stroke={P.ink} strokeWidth={sw * 0.7} />
      ))}
      {[-172, -122, -64, -12, 150, 32].map((deg, i) => frond(deg, L * (i % 2 ? 0.94 : 0.86), P.leaf, P.lime, `f${deg}`))}
    </g>
  );
}

function Umbrella({ x, bottom, h, sw, color = P.bubblegum }: { x: number; bottom: number; h: number; sw: number; color?: string }) {
  const W = h * 0.98;
  const apex = { x, y: bottom - h };
  const rimY = apex.y + h * 0.3;
  const n = 5;
  const e = Array.from({ length: n + 1 }, (_, i) => ({ x: x - W / 2 + (i * W) / n, y: rimY }));
  const sc = (i: number) => `Q${f((e[i].x + e[i + 1].x) / 2)} ${f(rimY + h * 0.07)} ${f(e[i + 1].x)} ${f(rimY)}`;
  const domeL = `C${f(x - W * 0.2)} ${f(apex.y)} ${f(x - W * 0.46)} ${f(apex.y + h * 0.05)} ${f(e[0].x)} ${f(rimY)}`;
  const domeR = `C${f(x + W * 0.46)} ${f(apex.y + h * 0.05)} ${f(x + W * 0.2)} ${f(apex.y)} ${f(apex.x)} ${f(apex.y)}`;
  const outline = `M${apex.x} ${f(apex.y)} ${domeL} ${Array.from({ length: n }, (_, i) => sc(i)).join(" ")} ${domeR} Z`;
  return (
    <g>
      <Shadow x={x} y={bottom} rx={W * 0.36} ry={W * 0.05} />
      <path d={`M${x} ${f(apex.y)} L${x} ${bottom}`} stroke={P.ink} strokeWidth={sw * 1.7} strokeLinecap="round" />
      <path d={`M${x} ${f(apex.y)} L${x} ${bottom}`} stroke={C.chrome} strokeWidth={sw * 0.6} strokeLinecap="round" />
      <path d={outline} fill={P.white} />
      <path d={`M${apex.x} ${f(apex.y)} ${domeL} ${sc(0)} Z`} fill={color} />
      <path d={`M${apex.x} ${f(apex.y)} L${f(e[2].x)} ${f(rimY)} ${sc(2)} Z`} fill={color} />
      <path d={`M${apex.x} ${f(apex.y)} L${f(e[4].x)} ${f(rimY)} ${sc(4)} ${domeR} Z`} fill={color} />
      <path d={outline} fill="none" stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
      <circle cx={x} cy={f(apex.y - sw * 0.3)} r={sw * 0.9} fill={P.sun} stroke={P.ink} strokeWidth={sw * 0.5} />
    </g>
  );
}

function Lounge({ x, bottom, w, sw, color = P.mint }: { x: number; bottom: number; w: number; sw: number; color?: string }) {
  const x0 = x - w / 2;
  const x1 = x + w * 0.2;
  const xb = x + w / 2;
  const ys = bottom - w * 0.2;
  const yb = bottom - w * 0.52;
  const t = w * 0.08;
  const seat = `M${f(x0 + t / 2)} ${f(ys - t / 2)} L${f(x1)} ${f(ys - t / 2)} L${f(xb - t / 2)} ${f(yb)}`;
  return (
    <g>
      <Shadow x={x} y={bottom} rx={w * 0.52} ry={w * 0.06} />
      <path d={`M${f(x0 + w * 0.08)} ${f(ys)} L${f(x0 + w * 0.06)} ${bottom} M${f(x1 - w * 0.02)} ${f(ys)} L${f(x1)} ${bottom} M${f(xb - w * 0.14)} ${f(ys - w * 0.06)} L${f(xb - w * 0.06)} ${bottom}`} stroke={P.ink} strokeWidth={sw * 0.9} strokeLinecap="round" />
      <path d={seat} fill="none" stroke={P.ink} strokeWidth={t + sw * 1.6} strokeLinecap="round" strokeLinejoin="round" />
      <path d={seat} fill="none" stroke={P.white} strokeWidth={t} strokeLinecap="round" strokeLinejoin="round" />
      <path d={seat} fill="none" stroke={color} strokeWidth={t} strokeLinejoin="round" strokeDasharray={`${f(w * 0.07)} ${f(w * 0.07)}`} />
    </g>
  );
}

function Tufts({ spots, color = P.limeDeep }: { spots: [number, number, number][]; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {spots.map(([x, y, s]) => (
        <path key={`${x}-${y}`} d={`M${x - s} ${y} L${x - s * 0.4} ${y - s * 1.1} L${x} ${y} L${x + s * 0.5} ${y - s * 1.3} L${x + s} ${y}`} strokeWidth={Math.max(0.9, s * 0.32)} />
      ))}
    </g>
  );
}

const HZ = 100;
const VPX = 110;

function gp(x: number, s: number): Pt {
  return { x: VPX + x * s, y: HZ + 100 * s };
}

function poly(pts: Pt[]) {
  return `M${pts.map((p) => `${f(p.x)} ${f(p.y)}`).join(" L")} Z`;
}

function AntennaHill() {
  return (
    <g transform="translate(-24 0)">
      <path d="M78 101 Q98 86 118 87 Q136 88 152 101 Z" fill={P.leaf} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M92 96 Q102 91 112 93" fill="none" stroke={P.leafDeep} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M124 88 L127 66 L130 88 M125 81 L129 81 M125.6 75 L128.4 75 M124.6 84 L129.4 78 M125.2 78 L128.8 72" fill="none" stroke={P.ink} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="127" cy="64.6" r="4.6" fill={P.tomato} opacity="0.22" />
      <circle cx="127" cy="64.6" r="1.8" fill={P.tomato} stroke={P.ink} strokeWidth="0.9" />
    </g>
  );
}

const DIGITS: Record<string, string> = {
  "0": "M0 -4.6 Q2.6 -4.6 2.6 0 Q2.6 4.6 0 4.6 Q-2.6 4.6 -2.6 0 Q-2.6 -4.6 0 -4.6 Z",
  "4": "M1.4 4.6 L1.4 -4.6 L-2.8 1.6 L3 1.6",
};

function Clock404({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={DIGITS["4"]} transform="translate(-10.5 0)" />
      <circle cx="-5" cy="-2" r="0.9" fill={color} stroke="none" />
      <circle cx="-5" cy="2.2" r="0.9" fill={color} stroke="none" />
      <path d={DIGITS["0"]} transform="translate(0.5 0)" />
      <path d={DIGITS["4"]} transform="translate(8.5 0)" />
    </g>
  );
}

function WaveSign({ x, bottom, h }: { x: number; bottom: number; h: number }) {
  const w = h * 0.95;
  const top = bottom - h;
  const board = h * 0.56;
  return (
    <g>
      <Shadow x={x + 1} y={bottom} rx={w * 0.22} ry={h * 0.04} />
      <path d={`M${x} ${bottom} L${x} ${top + board}`} stroke={P.ink} strokeWidth={h * 0.13} strokeLinecap="round" />
      <path d={`M${x} ${bottom} L${x} ${top + board}`} stroke={P.wood} strokeWidth={h * 0.06} strokeLinecap="round" />
      <rect x={x - w / 2} y={top} width={w} height={board} rx={h * 0.06} fill={P.paper} stroke={P.ink} strokeWidth={h * 0.075} />
      <path d={`M${f(x - w * 0.34)} ${f(top + board * 0.36)} q${f(w * 0.09)} ${f(-board * 0.16)} ${f(w * 0.17)} 0 t${f(w * 0.17)} 0 t${f(w * 0.17)} 0 t${f(w * 0.17)} 0`} fill="none" stroke={P.skyDeep} strokeWidth={h * 0.06} strokeLinecap="round" />
      <Clock404 x={x} y={top + board * 0.68} s={board * 0.034} color={P.tomato} />
    </g>
  );
}

function CoverPool() {
  const coping = [gp(-108, 0.6), gp(-18, 0.6), gp(-18, 0.9), gp(-108, 0.9)];
  const water = [gp(-100, 0.63), gp(-26, 0.63), gp(-26, 0.86), gp(-100, 0.86)];
  const deep = [gp(-100, 0.63), gp(-26, 0.63), gp(-26, 0.68), gp(-100, 0.68)];
  const ladder = [gp(-36, 0.61), gp(-30, 0.61)];
  return (
    <g>
      <path d={poly(coping)} fill={P.paper} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d={poly(water)} fill={C.water} stroke={P.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={poly(deep)} fill={C.waterDeep} opacity="0.6" />
      <WaveLines y={176} from={40} to={86} gap={14} size={7} />
      <WaveLines y={169} from={52} to={88} gap={15} size={6} />
      {ladder.map((p) => (
        <g key={p.x} fill="none" strokeLinecap="round">
          <path d={`M${f(p.x)} ${f(p.y - 9)} L${f(p.x)} ${f(p.y + 6)}`} stroke={P.ink} strokeWidth="3" />
          <path d={`M${f(p.x)} ${f(p.y - 9)} L${f(p.x)} ${f(p.y + 6)}`} stroke={C.chrome} strokeWidth="1.2" />
        </g>
      ))}
    </g>
  );
}

function CoverPathway() {
  const l0 = { x: 98, y: 240 };
  const r0 = { x: 202, y: 240 };
  const l1 = { x: 226, y: 168 };
  const r1 = { x: 270, y: 168 };
  const at = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const rows = [0.2, 0.42, 0.6, 0.75, 0.87].map((t) => `M${f(at(l0, l1, t).x)} ${f(at(l0, l1, t).y)} L${f(at(r0, r1, t).x)} ${f(at(r0, r1, t).y)}`);
  const mid = `M${f((l0.x + r0.x) / 2)} 240 L${f((l1.x + r1.x) / 2)} 163`;
  return (
    <g>
      <path d={poly([l0, r0, r1, l1])} fill={C.pave} />
      <path d={[...rows, mid].join(" ")} stroke={C.paveJoint} strokeWidth="1.2" />
      <path d={`M${l0.x} ${l0.y} L${l1.x} ${l1.y} M${r0.x} ${r0.y} L${r1.x} ${r1.y}`} stroke={P.ink} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

const LOBBY = { x0: 200, x1: 292, top: 86, base: 160, back: 154, backRight: 274 };

function LobbyInside() {
  const L = LOBBY;
  const floor = [{ x: L.x0, y: L.back }, { x: L.backRight, y: L.back }, { x: L.x1, y: L.base }, { x: L.x0, y: L.base }];
  const reveal = [{ x: L.backRight, y: L.top }, { x: L.x1, y: L.top - 2 }, { x: L.x1, y: L.base }, { x: L.backRight, y: L.back }];
  return (
    <g>
      <rect x={L.x0} y={L.top - 4} width={L.backRight - L.x0} height={L.back - L.top + 4} fill={C.lobby} />
      {[206, 218, 230, 242, 254, 266].map((x) => (
        <rect key={x} x={x} y={L.top - 4} width="5" height={L.back - L.top + 4} fill={C.lobbyLight} opacity="0.5" />
      ))}
      <rect x={L.x0} y={L.back - 7} width={L.backRight - L.x0} height="7" fill={P.woodDeep} />
      <path d={poly(reveal)} fill={C.wallShade} />
      <path d={poly(floor)} fill={C.floorA} />
      <path d={`M${L.x0} ${L.back} L${L.backRight} ${L.back} M${L.backRight} ${L.back} L${L.backRight} ${L.top - 2}`} stroke={P.ink} strokeWidth="1.2" opacity="0.6" />
      <Sprite name="key-rack" x={262} bottom={112} h={11} w0={300} h0={200} />
      <Cat x={243} line={133} s={0.12} gaze={-8} mood="sly" />
      <CounterBox x={226} base={158} w={48} h={30} vp={{ x: VPX, y: HZ }} depth={0.05} sw={1.5} />
      <Sprite name="desk-bell" x={266} bottom={128.4} h={5} w0={80} h0={64} />
      <Sprite name="guest-book" x={236} bottom={128.6} h={5.4} w0={124} h0={96} />
      <OldTv x={212} bottom={159} w={17} sw={1.4} ghost />
      <rect x={L.x0} y={L.top - 4} width={L.x1 - L.x0} height="12" fill={P.ink} opacity="0.14" />
    </g>
  );
}

function CoverHotel() {
  const L = LOBBY;
  const arch = `M${L.x0} ${L.base} L${L.x0} ${L.top + 8} Q${L.x0} ${L.top - 6} ${(L.x0 + L.x1) / 2} ${L.top - 7} Q${L.x1} ${L.top - 6} ${L.x1} ${L.top + 8} L${L.x1} ${L.base} Z`;
  const facade = `M162 30 L336 30 L336 ${L.base} L162 ${L.base} Z`;
  return (
    <g>
      <path d="M153 41 L162 30 L162 160 L153 151 Z" fill={C.wallShade} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <LobbyInside />
      <path d={`${facade} ${arch}`} fill={C.wall} fillRule="evenodd" />
      <rect x="163.5" y="31.5" width="6" height="127" fill={C.wallShade} opacity="0.7" />
      <path d={`${facade} ${arch}`} fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={arch} fill="none" stroke={P.paper} strokeWidth="4.4" />
      <rect x="162" y="78" width="174" height="5" fill={P.paper} stroke={P.ink} strokeWidth="1.8" />
      <path d="M150 34 L170 14 L336 14 L336 34 Z" fill={P.tomato} stroke={P.ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M160 22 L336 22 M154 28.5 L336 28.5" stroke={P.tomatoDeep} strokeWidth="1.6" />
      <rect x="148" y="31" width="190" height="5" fill={P.paper} stroke={P.ink} strokeWidth="2.2" />
      <Window x={176} y={44} w={15} h={20} sw={2} />
      <Window x={304} y={44} w={15} h={20} sw={2} />
      <StoppedClock cx={246} cy={56} r={11.5} sw={2.2} />
      <Window x={172} y={100} w={15} h={22} sw={2} box={false} />
      <Window x={306} y={100} w={15} h={22} sw={2} />
      <Awning x={194} y={84} w={104} h={9} sw={2.1} />
      <rect x="162" y={L.base - 4} width="174" height="4" fill={C.plinth} />
      <path d={`M162 ${L.base} L336 ${L.base}`} stroke={P.ink} strokeWidth="2.2" />
      <ResortSign x={188} y={0} w={116} h={22} />
      <path d={`M${L.x0 - 6} ${L.base} L${L.x1 + 6} ${L.base} L${L.x1 + 9} ${L.base + 4} L${L.x0 - 9} ${L.base + 4} Z`} fill={P.paper} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={`M${L.x0 - 9} ${L.base + 4} L${L.x1 + 9} ${L.base + 4} L${L.x1 + 12} ${L.base + 8} L${L.x0 - 12} ${L.base + 8} Z`} fill={C.paveStone} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={`M${L.x0 - 12} ${L.base + 9.4} L${L.x1 + 12} ${L.base + 9.4}`} stroke={P.ink} strokeWidth="2.4" opacity="0.14" />
      <Sprite name="plant-tall" x={179} bottom={L.base + 4} h={30} w0={276} h0={348} />
      <Sprite name="plant-tall" x={318} bottom={L.base + 4} h={30} w0={276} h0={348} />
    </g>
  );
}

export function OffAirVacationCoverArt({ deco }: { deco?: React.ReactNode }) {
  return (
    <>
      <rect width="320" height="240" fill={P.sky} />
      <path d="M0 62 Q90 54 180 62 Q260 68 320 58 L320 101 L0 101 Z" fill={P.skyPale} opacity="0.75" />
      <circle cx="96" cy="32" r="28" fill={P.sunPale} opacity="0.4" />
      <circle cx="96" cy="32" r="16" fill={P.sunPale} stroke={P.sun} strokeWidth="5" />
      <Cloud x={20} y={18} s={0.78} />
      <AntennaHill />
      <rect y={HZ} width="320" height="20" fill={P.skyDeep} />
      <rect y={HZ} width="320" height="4" fill={P.sky} opacity="0.7" />
      <path d={`M0 ${HZ} L320 ${HZ}`} stroke={P.ink} strokeWidth="2.2" />
      <WaveLines y={107} from={6} to={150} gap={30} size={9} />
      <path d="M0 113 Q80 109 160 114 L160 140 L0 140 Z" fill={SAND} />
      <path d="M0 115.5 Q80 111.5 160 116.5" fill="none" stroke={SAND_WET} strokeWidth="2.6" />
      <path d="M0 113 Q80 109 160 114" fill="none" stroke={P.ink} strokeWidth="2" />
      <Umbrella x={46} bottom={124} h={30} sw={1.6} />
      <Lounge x={50} bottom={127} w={26} sw={1.4} />
      <Gull x={78} feet={125} h={19} />
      <WaveSign x={143} bottom={127} h={18} />
      <path d="M0 130 Q80 125 160 129 L160 240 L0 240 Z M160 138 L320 138 L320 240 L160 240 Z" fill={P.lime} />
      <path d="M0 130 Q80 125 160 129" fill="none" stroke={P.ink} strokeWidth="2" />
      <path d={poly([gp(-124, 0.56), gp(24, 0.56), gp(24, 0.96), gp(-124, 0.96)])} fill={C.pave} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <CoverPool />
      <Palm x={20} y={160} h={118} lean={14} sw={2.2} />
      <CoverHotel />
      <CoverPathway />
      <Shadow x={146} y={186} rx={10} ry={1.8} opacity={0.16} />
      <Sprite name="hibiscus" x={142} bottom={186} h={18} w0={296} h0={178} />
      <Tufts
        spots={[
          [150, 200, 2.6],
          [292, 190, 2.8],
          [264, 214, 3.2],
          [30, 214, 3.4],
          [14, 234, 4],
          [244, 234, 4],
          [306, 222, 3.4],
        ]}
      />
      <Sprite name="fern" x={14} bottom={246} h={32} w0={220} h0={150} />
      <Sprite name="hibiscus" x={302} bottom={250} h={44} w0={296} h0={178} />
      {deco ?? <Deco scene={VACATION_SCENES.cover} x={104} feet={230} h={128} />}
      <QuestionMark x={131} y={96} s={1.1} color={P.sun} outline />
    </>
  );
}

function Panel({ children, bg = P.sky }: { children: React.ReactNode; bg?: string }) {
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden>
      <rect width="200" height="130" fill={bg} />
      {children}
    </svg>
  );
}

function towards(vp: Pt, x: number, y0: number, y1: number) {
  return f(vp.x + ((x - vp.x) * (y1 - vp.y)) / (y0 - vp.y));
}

const CARD_HZ = 44;
const CARD_VP = 100;

function cp(x: number, s: number): Pt {
  return { x: CARD_VP + x * s, y: CARD_HZ + 86 * s };
}

function ExplorePanel() {
  const walk = [cp(-200, 0.63), cp(200, 0.63), cp(200, 1), cp(-200, 1)];
  const joints = [-150, -100, -50, 0, 50, 100, 150].map((x) => `M${f(cp(x, 0.63).x)} ${f(cp(x, 0.63).y)} L${f(cp(x, 1).x)} 130`).join(" ") + ` M0 ${f(cp(0, 0.8).y)} L200 ${f(cp(0, 0.8).y)}`;
  const coping = [cp(-24, 0.29), cp(84, 0.29), cp(84, 0.5), cp(-24, 0.5)];
  const water = [cp(-18, 0.31), cp(78, 0.31), cp(78, 0.47), cp(-18, 0.47)];
  const glow = { x: 150.5, y: 74 };
  return (
    <Panel>
      <path d="M0 26 Q100 20 200 28 L200 45 L0 45 Z" fill={P.skyPale} opacity="0.75" />
      <Cloud x={112} y={12} s={0.66} />
      <rect y={CARD_HZ} width="200" height="13" fill={P.skyDeep} />
      <rect y={CARD_HZ} width="200" height="3.5" fill={P.sky} opacity="0.7" />
      <path d={`M0 ${CARD_HZ} L200 ${CARD_HZ}`} stroke={P.ink} strokeWidth="2" />
      <WaveLines y={51} from={84} to={200} gap={26} size={8} />
      <path d="M70 55 Q135 51 200 57 L200 70 L70 70 Z" fill={SAND} />
      <path d="M70 57 Q135 53 200 59" fill="none" stroke={SAND_WET} strokeWidth="2.2" />
      <path d="M70 55 Q135 51 200 57" fill="none" stroke={P.ink} strokeWidth="1.8" />
      <path d="M0 66 L200 64 L200 130 L0 130 Z" fill={P.lime} />
      <path d="M70 66 L200 64" stroke={P.ink} strokeWidth="1.6" opacity="0.5" />
      <path d={poly(coping)} fill={P.paper} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={poly(water)} fill={C.water} stroke={P.ink} strokeWidth="1.3" strokeLinejoin="round" />
      <WaveLines y={78} from={98} to={150} gap={14} size={6} />
      <Umbrella x={168} bottom={66} h={26} sw={1.5} color={P.tangerine} />
      <Palm x={192} y={86} h={88} lean={-12} sw={1.8} />
      <path d="M74 28 L78.5 33 L78.5 88 L74 92 Z" fill={C.wallShade} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="-4" y="26" width="78" height="66" fill={C.wall} stroke={P.ink} strokeWidth="2.4" />
      <rect x="65" y="27.5" width="7.5" height="63" fill={C.wallShade} />
      <rect x="-4" y="26" width="78" height="3.5" fill={P.ink} opacity="0.16" />
      <path d="M-4 14 L82 14 L82 26 L-4 26 Z" fill={P.tomato} stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d={Array.from({ length: 9 }, (_, i) => `M${-4 + i * 9.5} 26 q4.75 -5 9.5 0`).join(" ")} fill="none" stroke={P.tomatoDeep} strokeWidth="1.4" />
      <path d="M-4 20 L82 20" stroke={P.tomatoDeep} strokeWidth="1.2" />
      <rect x="7" y="31" width="28" height="61" rx="1.5" fill={P.paper} stroke={P.ink} strokeWidth="1.8" />
      <rect x="10" y="34" width="22" height="58" fill={C.shutter} stroke={P.ink} strokeWidth="2" />
      <rect x="13.5" y="48" width="15" height="17" rx="1.5" fill={P.mintDeep} stroke={P.ink} strokeWidth="1.2" />
      <rect x="13.5" y="69" width="15" height="17" rx="1.5" fill={P.mintDeep} stroke={P.ink} strokeWidth="1.2" />
      <rect x="15.5" y="38" width="11" height="6" rx="1.2" fill={P.sun} stroke={P.ink} strokeWidth="1.2" />
      <circle cx="28.5" cy="68" r="1.6" fill={P.sun} stroke={P.ink} strokeWidth="1" />
      <Window x={46} y={50} w={14} h={19} sw={1.7} />
      <rect x="-4" y="88" width="78" height="5" fill={C.plinth} stroke={P.ink} strokeWidth="1.8" />
      <path d={poly(walk)} fill={C.pave} />
      <path d={joints} stroke={C.paveJoint} strokeWidth="1.1" />
      <path d={`M0 ${f(cp(0, 0.63).y)} L200 ${f(cp(0, 0.63).y)}`} stroke={P.ink} strokeWidth="2" />
      <g>
        <Shadow x={68} y={98} rx={6} ry={1.3} />
        <path d="M67 98 L67 40" stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
        <path d="M67 98 L67 40" stroke={P.wood} strokeWidth="2.4" strokeLinecap="round" />
        <SignArrow x={61} y={43} w={28} dir={1} color={P.mint} icon="wave" sw={1.6} />
        <SignArrow x={45} y={57} w={28} dir={-1} color={P.sun} icon="bell" sw={1.6} />
      </g>
      <Shadow x={168} y={99} rx={28} ry={2.2} />
      <Sprite name="shed" x={168} bottom={99.5} h={66} w0={380} h0={430} />
      <circle cx={glow.x} cy={glow.y} r="11" fill={P.sunPale} opacity="0.55" />
      <circle cx={glow.x} cy={glow.y} r="7" fill={P.white} opacity="0.5" />
      <Poster x={146} y={67} w={9} rotate={-4} sw={1.1} />
      <path d="M150.5 66.4 L150.5 68.4" stroke={P.tomato} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M139 64 L142 66.5 M162 64 L159 66.5 M140 84 L143 81.5 M161 84 L158 81.5" stroke={P.sun} strokeWidth="1.4" strokeLinecap="round" />
      <Sparkle x={157} y={66} s={3.8} />
      <Sprite name="hibiscus" x={88} bottom={99} h={12} w0={296} h0={178} />
      <Tufts spots={[[132, 98, 1.8], [192, 100, 2], [8, 97, 2]]} />
      <Deco scene={VACATION_SCENES.cardExplore} x={104} feet={124} h={66} squash={0.3} />
    </Panel>
  );
}

function LobbyRoom({ wall, vp }: { wall: number; vp: Pt }) {
  const rows = [wall, 106.5, 112.5, 120.5, 130.5];
  const xs = Array.from({ length: 16 }, (_, i) => -60 + i * 20);
  const at = (x: number, y: number) => towards(vp, x, wall, y);
  const tiles = [];
  for (let r = 0; r < rows.length - 1; r += 1) {
    for (let c = 0; c < xs.length - 1; c += 1) {
      if ((r + c) % 2) continue;
      const [y0, y1] = [rows[r], rows[r + 1]];
      const [a, b] = [xs[c], xs[c + 1]];
      tiles.push(<path key={`${r}-${c}`} d={`M${at(a, y0)} ${y0} L${at(b, y0)} ${y0} L${at(b, y1)} ${y1} L${at(a, y1)} ${y1} Z`} fill={C.floorB} />);
    }
  }
  return (
    <g>
      <rect width="200" height={wall} fill={C.lobby} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={i * 24 + 6} y="0" width="10" height={wall} fill={C.lobbyLight} opacity="0.55" />
      ))}
      <rect y={wall - 14} width="200" height="14" fill={P.woodDeep} />
      <rect y={wall - 14} width="200" height="2.4" fill={P.wood} />
      <path d={`M0 ${wall - 14} L200 ${wall - 14}`} stroke={P.ink} strokeWidth="1.6" />
      <rect y={wall} width="200" height={130 - wall} fill={C.floorA} />
      {tiles}
      <path d={`M0 ${wall} L200 ${wall}`} stroke={P.ink} strokeWidth="1.8" />
    </g>
  );
}

const TALK_COUNTER = { x: 84, base: 120, top: 84 };
const TALK_DECO = { feet: 127, h: 86, x: TALK_COUNTER.x + 10 - (TALK_REACH[0] * 86) / SPIKES };
const TALK_CAT = { x: 148, line: 80, s: 0.21 };
const TALK_BUBBLE = { x: 96, y: 10, w: 26, h: 23 };

function TalkPanel() {
  const vp = { x: 40, y: 69 };
  const b = TALK_BUBBLE;
  const k = TALK_COUNTER;
  return (
    <Panel bg={C.lobby}>
      <LobbyRoom wall={102} vp={vp} />
      <Sprite name="lobby-window-a" x={18} bottom={88} h={52} w0={220} h0={320} />
      <StoppedClock cx={184} cy={20} r={8} sw={1.8} />
      <Sprite name="key-rack" x={184} bottom={58} h={22} w0={300} h0={200} />
      <g transform={`rotate(-6 ${TALK_CAT.x} ${TALK_CAT.line})`}>
        <Cat x={TALK_CAT.x} line={TALK_CAT.line} s={TALK_CAT.s} gaze={-9} mood="sly" />
      </g>
      <CounterBox x={k.x} base={k.base} w={220} h={k.base - k.top} vp={vp} depth={0.15} sw={2} />
      <Sprite name="guest-book" x={128} bottom={k.top - 0.6} h={8} w0={124} h0={96} />
      <Sprite name="desk-bell" x={170} bottom={k.top - 0.4} h={7} w0={80} h0={64} />
      <g transform={`translate(190 ${k.top - 7})`}>
        <path d="M-8 7 L8 7 L6.4 -1 L-6.4 -1 Z" fill={P.plum600} stroke={P.ink} strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="-7" y="-10" width="6" height="10" rx="1" transform="rotate(-8)" fill={P.mint} stroke={P.ink} strokeWidth="1.3" />
        <rect x="-2.6" y="-12" width="6" height="11" rx="1" fill={P.sun} stroke={P.ink} strokeWidth="1.3" />
        <rect x="1.8" y="-10" width="6" height="10" rx="1" transform="rotate(8)" fill={P.bubblegum} stroke={P.ink} strokeWidth="1.3" />
      </g>
      <Bang x={TALK_CAT.x + 6} y={24} r={6.5} />
      <Deco scene={VACATION_SCENES.cardTalk} x={TALK_DECO.x} feet={TALK_DECO.feet} h={TALK_DECO.h} squash={0.3} />
      <Balloon x={b.x} y={b.y} w={b.w} h={b.h} r={8} tail={{ from: b.x + 8, to: b.x + 17, tip: { x: b.x - 3, y: b.y + b.h + 8 } }} sw={2} />
      <QuestionMark x={b.x + b.w / 2} y={b.y + b.h / 2 + 0.5} s={1.05} />
    </Panel>
  );
}

function Pencil({ x, y, len, t, rotate }: { x: number; y: number; len: number; t: number; rotate: number }) {
  const cone = t * 1.6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x={1} y={t * 0.45} width={len} height={t} rx={t / 2} fill={P.ink} opacity="0.2" />
      <path d={`M0 0 L${len - cone} 0 L${len} ${t / 2} L${len - cone} ${t} L0 ${t} Z`} fill={P.sun} stroke={P.ink} strokeWidth="1.2" strokeLinejoin="round" />
      <path d={`M${len - cone} 0 L${len} ${t / 2} L${len - cone} ${t} Z`} fill={C.counterTop} stroke={P.ink} strokeWidth="1.1" strokeLinejoin="round" />
      <path d={`M${len - cone * 0.35} ${t * 0.33} L${len} ${t / 2} L${len - cone * 0.35} ${t * 0.67} Z`} fill={P.ink} />
      <rect x={-t * 0.9} y={0} width={t * 0.9} height={t} rx={t * 0.25} fill={C.chrome} stroke={P.ink} strokeWidth="1" />
      <rect x={-t * 1.9} y={0} width={t * 1.1} height={t} rx={t * 0.4} fill={P.bubblegum} stroke={P.ink} strokeWidth="1.1" />
      <path d={`M2 ${t / 2} L${len - cone - 2} ${t / 2}`} stroke={P.sunDeep} strokeWidth={t * 0.22} />
    </g>
  );
}

function Diary() {
  const tabs = [P.sun, P.mint, P.bubblegum, P.sky, P.lime];
  const rule = (x1: number, x2: number, y: number) => <path key={`${x1}-${y}`} d={`M${x1} ${y} L${x2} ${y}`} stroke="#e2d0ab" strokeWidth="0.9" />;
  return (
    <g transform="translate(100 82) rotate(-3)">
      <rect x="-80" y="-41" width="164" height="90" rx="6" fill={P.ink} opacity="0.28" />
      {tabs.map((c, i) => (
        <rect key={c} x={8 + i * 14} y={i === 0 ? -53 : -50} width="12" height="14" rx="2.4" fill={c} stroke={P.ink} strokeWidth="1.5" />
      ))}
      <rect x="-80" y="-44" width="160" height="88" rx="6" fill={P.woodDeep} stroke={P.ink} strokeWidth="2.2" />
      <path d="M-75 -40 L-2 -38 L-2 40 L-75 41 Z" fill={P.paper} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M2 -38 L75 -40 L75 41 L2 40 Z" fill={P.paper} stroke={P.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M-10 -38 L-2 -38 L-2 40 L-10 40 Z M2 -38 L10 -38 L10 40 L2 40 Z" fill={P.ink} opacity="0.08" />
      {[11, 23.5, 36].map((y) => rule(-66, -8, y))}
      <path d="M-64 -36 L-64 38" stroke="#ef8f86" strokeWidth="1" />
      {[-26, -4, 18].map((y) => (
        <ellipse key={y} cx="0" cy={y} rx="3.4" ry="1.8" fill="none" stroke="#9aa6b8" strokeWidth="1.6" />
      ))}
      <path d="M-58 -30 L-26 -30" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      <rect x="-60" y="-23" width="50" height="17" rx="3.5" fill={P.sunPale} stroke={P.ink} strokeWidth="1.5" />
      <path d="M-51.5 -19.5 L-49.9 -16 L-46.1 -15.6 L-49 -13.1 L-48.1 -9.4 L-51.5 -11.3 L-54.9 -9.4 L-54 -13.1 L-56.9 -15.6 L-53.1 -16 Z" fill={P.sun} stroke={P.ink} strokeWidth="1" strokeLinejoin="round" />
      <path d="M-42 -17 L-16 -17 M-42 -11.5 L-24 -11.5" stroke={P.inkSoft} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M-58 -2.6 L-34 -2.6" stroke={P.ink} strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
      <g transform="translate(-53 7)">
        <circle r="4.6" fill={P.paper} stroke={P.ink} strokeWidth="1.2" />
        <path d="M0 0 L1.6 1 M0 0 L0.5 -3.4" stroke={P.ink} strokeWidth="1" strokeLinecap="round" />
        <path d="M-7.8 -1 Q-7.4 -7.6 0 -7.4 Q7.8 -7 7.6 0.4 Q7.2 7.4 -0.4 7.2 Q-7.6 6.8 -8.2 -2.4" fill="none" stroke={P.tomato} strokeWidth="1.3" strokeLinecap="round" />
      </g>
      <g transform="translate(-53 19)">
        <rect x="-4.6" y="-3.6" width="9.2" height="7.2" rx="1.6" fill={P.plum600} stroke={P.ink} strokeWidth="1" />
        <rect x="-3.2" y="-2.4" width="5.4" height="4.8" rx="0.8" fill="#c9d0de" />
        <path d="M-2.6 -1 L0 -1 M-1.4 0.8 L1.6 0.8" stroke={P.white} strokeWidth="0.9" />
      </g>
      <path d="M-57.5 31 q2 -2.6 4 0 t4 0 M-57.5 34.4 q2 -2.6 4 0 t4 0" fill="none" stroke={P.skyDeep} strokeWidth="1.3" strokeLinecap="round" />
      {[7, 19, 32].map((y, i) => (
        <path key={y} d={`M-44 ${y} L${i === 0 ? -14 : i === 1 ? -20 : -24} ${y}`} stroke={P.inkSoft} strokeWidth="1.9" strokeLinecap="round" opacity="0.85" />
      ))}
      <g>
        <rect x="8" y="-35" width="62" height="46" rx="2" fill={P.sky} stroke={P.ink} strokeWidth="1.5" />
        <image href={`${ART}/map-island.svg`} x="8" y="-35" width="62" height="46" preserveAspectRatio="xMidYMid slice" />
        <rect x="8" y="-35" width="62" height="46" rx="2" fill="none" stroke={P.ink} strokeWidth="1.5" />
        <g transform="translate(28 -12) scale(1.3)">
          <path d="M0 0 C-4 -1 -5 -7 0 -8 C5 -7 4 -1 0 0 Z" transform="translate(0 2)" fill={P.tomato} stroke={P.ink} strokeWidth="1.1" />
          <circle cx="0" cy="-4" r="1.4" fill={P.white} />
        </g>
        <g transform="translate(54 -22)">
          <circle r="4.6" fill={P.white} stroke={P.tomato} strokeWidth="1.8" />
          <circle r="1.8" fill={P.tomato} />
        </g>
        <ellipse cx="25" cy="-11" rx="12" ry="9" fill="none" stroke={P.tomato} strokeWidth="1.4" strokeDasharray="3 2.2" strokeLinecap="round" />
        <QuestionMark x={12} y={-22} s={0.62} color={P.tomato} />
      </g>
      <g transform="translate(26 17) rotate(-5)">
        <Poster x={0} y={0} w={16} sw={1.3} />
        <rect x="-3" y="-3" width="9" height="5" fill={P.white} opacity="0.75" transform="rotate(-30 1 -1)" />
        <rect x="11" y="-3" width="9" height="5" fill={P.white} opacity="0.75" transform="rotate(30 15 -1)" />
      </g>
      <path d="M48 22 L66 22 M48 29 L60 29" stroke={P.inkSoft} strokeWidth="1.9" strokeLinecap="round" opacity="0.85" />
    </g>
  );
}

function NotePanel() {
  return (
    <Panel bg={C.table}>
      <rect width="200" height="30" fill={C.lobby} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={i * 24 + 6} y="0" width="10" height="30" fill={C.lobbyLight} opacity="0.55" />
      ))}
      <Sprite name="lobby-window-b" x={26} bottom={26} h={24} w0={220} h0={320} />
      <StoppedClock cx={176} cy={13} r={6.6} sw={1.6} />
      <rect y="24" width="200" height="6" fill={P.woodDeep} />
      <path d="M0 24 L200 24" stroke={P.ink} strokeWidth="1.4" />
      <rect y="30" width="200" height="100" fill={C.table} />
      <rect y="30" width="200" height="4" fill={C.tableEdge} />
      <path d="M0 34 L200 34" stroke={P.ink} strokeWidth="1.8" />
      <path d="M0 50 Q60 46 120 52 T200 48 M0 74 Q50 70 110 76 T200 72 M0 100 Q70 96 130 102 T200 98 M0 122 Q60 118 120 124 T200 120" fill="none" stroke={C.tableGrain} strokeWidth="1.3" opacity="0.8" />
      <g transform="translate(100 83) scale(1 0.88) translate(-100 -83)">
        <g transform="translate(-16 27) rotate(-12)">
          <rect x="1.6" y="2" width="44" height="52" rx="1.6" fill={P.ink} opacity="0.22" />
          <rect x="0" y="0" width="44" height="52" rx="1.6" fill={P.white} stroke={P.ink} strokeWidth="1.5" />
          <rect x="4" y="4" width="36" height="33" fill={P.sky} />
          <rect x="4" y="21" width="36" height="16" fill={P.skyDeep} />
          <path d="M4 26 Q12 14 22 20 Q16 22 18 27 Q26 18 34 24 L40 24 L40 37 L4 37 Z" fill={P.mint} stroke={P.ink} strokeWidth="1" strokeLinejoin="round" />
          <path d="M8 29 q3 -2 6 0 t6 0 M22 32 q3 -2 6 0 t6 0" fill="none" stroke={P.white} strokeWidth="1.2" strokeLinecap="round" />
          <rect x="4" y="4" width="36" height="33" fill="none" stroke={P.ink} strokeWidth="1" />
          <Clock404 x={19} y={44.6} s={0.66} color={P.ink} />
        </g>
        <g transform="translate(166 34) rotate(9)">
          <rect x="1.4" y="1.8" width="40" height="48" rx="1.6" fill={P.ink} opacity="0.22" />
          <rect x="0" y="0" width="40" height="48" rx="1.6" fill={P.white} stroke={P.ink} strokeWidth="1.5" />
          <rect x="4" y="4" width="32" height="32" fill={P.tomato} />
          <image href={`${ART}/face-bigodes-normal.svg`} x="4" y="4" width="32" height="32" preserveAspectRatio="xMidYMid slice" />
          <rect x="4" y="4" width="32" height="32" fill="none" stroke={P.ink} strokeWidth="1" />
        </g>
        <Diary />
        <g transform="translate(20 121) rotate(-26)">
          <ellipse cx="2" cy="4" rx="14" ry="4" fill={P.ink} opacity="0.2" />
          <image href={`${ART}/item-key.svg`} x="-17" y="-17" width="34" height="34" />
        </g>
        <Pencil x={120} y={130} len={84} t={4.2} rotate={-13} />
      </g>
    </Panel>
  );
}

export function OffAirVacationHowToPanel({ step }: { step: 0 | 1 | 2 }) {
  if (step === 0) return <ExplorePanel />;
  if (step === 1) return <TalkPanel />;
  return <NotePanel />;
}

const CAST = { feet: 176, x: 110, height: 143.7 };

const ON_AIR = localized({ "pt-BR": { on: "NO AR", off: "FORA DO AR" }, en: { on: "ON AIR", off: "OFF AIR" } });

function OnAirSign({ lit, locale }: { lit: boolean; locale: Locale }) {
  const w = lit ? 76 : 98;
  return (
    <g transform={`translate(${lit ? 44 : 54} 40) rotate(-9)`}>
      {lit && <path d="M-38 -26 L-45 -33 M0 -27 L0 -37 M38 -26 L45 -33" stroke={P.ink} strokeWidth={2.6} strokeLinecap="round" />}
      <rect x={-w / 2} y={-16} width={w} height={32} rx={8} transform="translate(2 3)" fill={P.ink} />
      <rect x={-w / 2} y={-16} width={w} height={32} rx={8} fill={lit ? P.tomato : P.plum700} stroke={P.ink} strokeWidth={2.6} />
      <rect x={-w / 2 + 5} y={-11} width={w - 10} height={22} rx={5} fill="none" stroke={lit ? "#ffb0a8" : P.plum500} strokeWidth={1.4} />
      <text x={0} y={lit ? 7.5 : 6.5} textAnchor="middle" fontSize={lit ? 21 : 17} fill={lit ? P.white : P.cream3} style={display}>
        {lit ? ON_AIR[locale].on : ON_AIR[locale].off}
      </text>
    </g>
  );
}

export function OffAirVacationResult({ ending, className, locale = DEFAULT_LOCALE }: { ending: "on" | "off"; className?: string; locale?: Locale }) {
  const on = ending === "on";
  return (
    <svg viewBox="0 0 200 190" className={className} aria-hidden overflow="visible">
      <circle cx={100} cy={96} r={80} fill={on ? P.skyPale : "#c9eee3"} stroke={P.ink} strokeWidth={2.4} />
      <ellipse cx={104} cy={176} rx={46} ry={6} fill={P.ink} opacity={0.22} />
      <Figure model={VACATION_DECO} pose={VACATION_SCENES.castWin.pose} outfit={VACATION_OUTFIT} expression={VACATION_SCENES.castWin.expression} x={CAST.x} y={CAST.feet} height={CAST.height} />
      <OnAirSign lit={on} locale={locale} />
      <g fill={P.sun} stroke={P.ink} strokeWidth={1.8} strokeLinejoin="round">
        <path d="M178 66 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 z" />
        <path d="M24 136 l2.4 5.4 l5.6 0.8 l-4 4 l1 5.6 l-5 -2.6 l-5 2.6 l1 -5.6 l-4 -4 l5.6 -0.8 z" />
      </g>
    </svg>
  );
}
