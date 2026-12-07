import { P } from "@/lib/palette";

const ink = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const display = { fontFamily: "var(--font-luckiest)" };

export const MONITOR_SCREEN = { left: "11%", top: "13.2%", width: "63.4%", height: "61.6%" };

export function StudioMonitorArt({ label, live, blink = 0 }: { label: string; live: boolean; blink?: number }) {
  return (
    <svg viewBox="0 0 300 250" className="absolute inset-0 h-full w-full" overflow="visible" aria-hidden>
      <path d="M112 214 L188 214 L200 244 L100 244 Z" fill={P.steelDeep} {...ink} strokeWidth="4.5" />
      <rect x="10" y="8" width="280" height="210" rx="24" fill={P.steel} {...ink} strokeWidth="5.5" />
      <path d="M262 16 Q284 22 284 60 L284 190 Q284 212 260 212 L120 212 Q268 196 270 150 Z" fill={P.steelDeep} opacity="0.55" />
      <path d="M30 18 Q40 14 90 14 L200 14" stroke={P.white} strokeWidth="4" strokeLinecap="round" opacity="0.55" fill="none" />
      <rect x="24" y="24" width="208" height="172" rx="20" fill={P.plum900} {...ink} strokeWidth="4.5" />
      <rect x="33" y="33" width="190" height="154" rx="15" fill={P.plum950} />
      <circle cx="259" cy="58" r="13" fill={P.cream2} {...ink} strokeWidth="3.5" />
      <path d="M259 58 L266 50" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="259" cy="98" r="13" fill={P.cream2} {...ink} strokeWidth="3.5" />
      <path d="M259 98 L251 91" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="259" cy="134" r="6" fill={live ? P.lime : P.tomato} {...ink} strokeWidth="2.5" style={live ? { animation: `antenna-blink 3.4s ease-in-out ${blink}s infinite` } : undefined} />
      <rect x="241" y="158" width="36" height="20" rx="5" fill={P.cream} {...ink} strokeWidth="3" />
      <text x="259" y="173" textAnchor="middle" fontSize="12" fill={P.ink} style={display}>
        {label}
      </text>
    </svg>
  );
}

const VU = { cx: 150, cy: 148, r: 90, from: -152, to: -28 };

function onArc(value: number, radius: number) {
  const angle = ((VU.from + (VU.to - VU.from) * value) * Math.PI) / 180;
  return [Math.round((VU.cx + Math.cos(angle) * radius) * 10) / 10, Math.round((VU.cy + Math.sin(angle) * radius) * 10) / 10];
}

export function VuMeterArt({ value, label }: { value: number; label: string }) {
  const clamped = Math.min(1, Math.max(0, value));
  const [sx, sy] = onArc(0, VU.r);
  const [ex, ey] = onArc(clamped, VU.r);
  const [nx, ny] = onArc(0, VU.r - 6);
  return (
    <svg viewBox="0 0 300 186" className="block h-auto w-full" overflow="visible" aria-hidden>
      <rect x="6" y="6" width="288" height="174" rx="18" fill={P.inkSoft} {...ink} strokeWidth="5" />
      <rect x="20" y="20" width="260" height="124" rx="12" fill={P.sunPale} {...ink} strokeWidth="3.5" />
      {clamped > 0 && <path d={`M${sx} ${sy} A${VU.r} ${VU.r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={P.tomato} strokeWidth="9" strokeLinecap="round" opacity="0.9" />}
      {Array.from({ length: 11 }, (_, i) => {
        const major = i % 5 === 0;
        const [x1, y1] = onArc(i / 10, major ? VU.r - 16 : VU.r - 10);
        const [x2, y2] = onArc(i / 10, VU.r - 2);
        const [lx, ly] = onArc(i / 10, VU.r - 28);
        return (
          <g key={i}>
            <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={P.ink} strokeWidth={major ? 3.5 : 2} strokeLinecap="round" />
            {major && (
              <text x={lx} y={ly + 5} textAnchor="middle" fontSize="14" fill={P.ink} style={display}>
                {i * 10}
              </text>
            )}
          </g>
        );
      })}
      <text x="150" y="42" textAnchor="middle" fontSize="15" letterSpacing="2" fill={P.inkSoft} style={display}>
        {label}
      </text>
      <g
        className="transition-transform duration-[1100ms] ease-[cubic-bezier(.3,1.5,.5,1)]"
        style={{ transformBox: "view-box", transformOrigin: `${VU.cx}px ${VU.cy}px`, transform: `rotate(${(VU.to - VU.from) * clamped}deg)` }}
      >
        <g style={clamped > 0 ? { transformBox: "view-box", transformOrigin: `${VU.cx}px ${VU.cy}px`, animation: "needle-wobble 2.6s ease-in-out 1.2s infinite" } : undefined}>
          <path d={`M${VU.cx} ${VU.cy} L${nx} ${ny}`} stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
          <path d={`M${VU.cx} ${VU.cy} L${nx} ${ny}`} stroke={P.tomato} strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
      <path d="M124 144 A26 26 0 0 1 176 144 Z" fill={P.plum800} {...ink} strokeWidth="4" />
      <circle cx="40" cy="162" r="6" fill={clamped > 0 ? P.lime : "#3a5a2a"} {...ink} strokeWidth="2.5" />
      <circle cx="260" cy="162" r="6" fill={P.tomato} {...ink} strokeWidth="2.5" opacity="0.5" />
    </svg>
  );
}

const BARS = [P.cream, P.sun, P.mint, P.bubblegum, P.sky, P.tomato, P.plum300];

export function ColorBars() {
  return (
    <div className="absolute inset-0 flex" aria-hidden>
      {BARS.map((color) => (
        <div key={color} className="flex-1" style={{ background: color }} />
      ))}
    </div>
  );
}

export function Static({ className = "" }: { className?: string }) {
  return <div className={`absolute inset-0 animate-[static-shift_0.35s_steps(4)_infinite] [background-image:var(--static)] [background-size:160px] ${className}`} aria-hidden />;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i);

export function WallClockArt({ minutes, seconds }: { minutes: number | null; seconds: number | null }) {
  const shown = minutes ?? 10 * 60 + 10;
  const hour = ((shown / 60) % 12) * 30;
  const minute = (shown % 60) * 6;
  return (
    <svg viewBox="0 0 120 120" className="block h-auto w-full" overflow="visible" aria-hidden>
      <path d="M60 -40 L60 6" stroke={P.ink} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="60" cy="62" r="55" fill={P.woodDark} {...ink} strokeWidth="5" />
      <circle cx="60" cy="62" r="55" fill="none" stroke={P.wood} strokeWidth="5" strokeDasharray="70 18" opacity="0.7" transform="rotate(-120 60 62)" />
      <circle cx="60" cy="62" r="45" fill={P.paper} {...ink} strokeWidth="4" />
      <path d="M28 40 Q40 24 60 22" stroke={P.white} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.9" />
      {HOURS.map((h) => {
        const major = h % 3 === 0;
        return <path key={h} d={`M60 ${major ? 22 : 23} L60 ${major ? 31 : 27}`} stroke={P.ink} strokeWidth={major ? 4 : 2.5} strokeLinecap="round" transform={`rotate(${h * 30} 60 62)`} />;
      })}
      <text x="60" y="84" textAnchor="middle" fontSize="10" letterSpacing="1" fill={P.tomato} style={display}>
        404
      </text>
      <path d="M60 62 L60 38" stroke={P.ink} strokeWidth="6" strokeLinecap="round" transform={`rotate(${hour} 60 62)`} />
      <path d="M60 62 L60 26" stroke={P.ink} strokeWidth="4" strokeLinecap="round" transform={`rotate(${minute} 60 62)`} />
      {seconds !== null && (
        <g style={{ transformBox: "view-box", transformOrigin: "60px 62px", animation: `spin-slow 60s linear -${seconds}s infinite` }}>
          <path d="M60 72 L60 24" stroke={P.tomato} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      <circle cx="60" cy="62" r="4.5" fill={P.tomato} {...ink} strokeWidth="2.5" />
    </svg>
  );
}

const PLAQUE_TONES = [
  { disc: P.tangerine, shine: P.sunPale },
  { disc: P.steel, shine: P.white },
  { disc: P.sun, shine: P.white },
  { disc: P.screen, shine: P.white },
  { disc: P.bubblegum, shine: P.white },
  { disc: P.plum300, shine: P.white },
];

export function PlaqueArt({ value, tier }: { value: string; tier: number }) {
  const tone = PLAQUE_TONES[tier % PLAQUE_TONES.length];
  return (
    <svg viewBox="0 0 80 104" className="block h-auto w-full" overflow="visible" aria-hidden>
      <path d="M40 -6 L18 8 M40 -6 L62 8" stroke={P.ink} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="-6" r="3" fill={P.steel} stroke={P.ink} strokeWidth="2" />
      <rect x="4" y="6" width="72" height="94" rx="6" fill={P.woodDeep} {...ink} strokeWidth="4" />
      <rect x="11" y="13" width="58" height="62" rx="3" fill={P.plum800} {...ink} strokeWidth="2.5" />
      <circle cx="40" cy="44" r="24" fill={tone.disc} {...ink} strokeWidth="3" />
      <circle cx="40" cy="44" r="16" fill="none" stroke={P.ink} strokeWidth="1.5" opacity="0.35" />
      <path d="M24 34 Q30 24 42 22" stroke={tone.shine} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
      <circle cx="40" cy="44" r="7" fill={P.paper} {...ink} strokeWidth="2" />
      <circle cx="40" cy="44" r="1.8" fill={P.ink} />
      <rect x="11" y="78" width="58" height="18" rx="3" fill={P.sunPale} {...ink} strokeWidth="2.5" />
      <text x="40" y="92.5" textAnchor="middle" fontSize="14" fill={P.ink} style={display}>
        {value}
      </text>
    </svg>
  );
}

export function CableTrayArt() {
  const loose = { fill: "none", vectorEffect: "non-scaling-stroke" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 1000 60" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <path d="M60 10 Q170 58 300 10" stroke={P.ink} strokeWidth="7" {...loose} />
      <path d="M60 10 Q170 58 300 10" stroke={P.plum600} strokeWidth="3" {...loose} />
      <path d="M520 10 Q610 44 700 10" stroke={P.ink} strokeWidth="7" {...loose} />
      <path d="M520 10 Q610 44 700 10" stroke={P.tangerineDeep} strokeWidth="3" {...loose} />
      <path d="M640 10 Q800 62 940 10" stroke={P.ink} strokeWidth="7" {...loose} />
      <path d="M640 10 Q800 62 940 10" stroke={P.inkSoft} strokeWidth="3" {...loose} />
      <rect x="-10" y="-10" width="1020" height="20" fill={P.inkSoft} stroke={P.ink} strokeWidth="4" vectorEffect="non-scaling-stroke" />
      {[90, 270, 450, 630, 810].map((x) => (
        <rect key={x} x={x} y="-10" width="26" height="20" fill={P.steelDeep} stroke={P.ink} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
