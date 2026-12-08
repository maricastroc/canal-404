import type { CSSProperties } from "react";

const BULBS = ["#e2453c", "#ffc83d", "#63d6c1", "#5cb9f0", "#f06ba8"];

export type GarlandMode = "lit" | "light-up" | "chase" | "flash";

export function Garland({ count, size = 22, sag = 8, mode = "lit", start = 0.15, className = "" }: { count: number; size?: number; sag?: number; mode?: GarlandMode; start?: number; className?: string }) {
  const wire = sag * 2 + 4;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 garland-${mode} ${className}`} style={{ height: wire + size * 1.4, "--start": `${start}s` } as CSSProperties}>
      <svg className="absolute inset-x-0 top-0 w-full overflow-visible" style={{ height: wire }} viewBox={`0 0 100 ${wire}`} preserveAspectRatio="none">
        <path d={`M-2 2 Q50 ${2 + 2 * sag} 102 2`} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const color = BULBS[i % BULBS.length];
        return (
          <svg
            key={i}
            viewBox="-12 0 24 34"
            className="garland-bulb absolute"
            style={{ "--i": i, left: `calc(${(t * 100).toFixed(2)}% - ${size / 2}px)`, top: 2 + 4 * sag * t * (1 - t) - 2, width: size, height: size * 1.42, rotate: `${i % 2 ? 7 : -7}deg` } as CSSProperties}
          >
            <circle className="garland-glow" cy={20} r={12} fill={color} />
            <rect x={-4} y={1} width={8} height={6} rx={1.5} fill="#9aa3b8" stroke="var(--color-ink)" strokeWidth={2} />
            <path d="M0 6 C8 9 9 21 0 27 C-9 21 -8 9 0 6Z" fill={color} stroke="var(--color-ink)" strokeWidth={2.2} />
            <path d="M-3 11 Q-4 16 -2 20" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" opacity={0.75} />
          </svg>
        );
      })}
    </div>
  );
}
