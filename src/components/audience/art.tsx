import { P } from "@/lib/palette";

const ink = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const display = { fontFamily: "var(--font-luckiest)" };

export const MONITOR_SCREEN = { left: "11%", top: "13.2%", width: "63.4%", height: "61.6%" };

export function StudioMonitorArt({ label, live }: { label: string; live: boolean }) {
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
      <circle cx="259" cy="134" r="6" fill={live ? P.lime : P.tomato} {...ink} strokeWidth="2.5" />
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
        <path d={`M${VU.cx} ${VU.cy} L${nx} ${ny}`} stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
        <path d={`M${VU.cx} ${VU.cy} L${nx} ${ny}`} stroke={P.tomato} strokeWidth="2" strokeLinecap="round" />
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
