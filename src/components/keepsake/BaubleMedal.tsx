import { P } from "@/lib/palette";

const FILL = ["#ffc83d", "#d5d9e6", "#e0905a"];

export function BaubleMedal({ place, className }: { place: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 76" className={className} aria-hidden>
      <path d="M32 1 C26 1 26 9 32 9 C38 9 38 1 32 1" fill="none" stroke={P.ink} strokeWidth="3" />
      <rect x="24" y="8" width="16" height="10" rx="2.5" fill="#c9ccd6" stroke={P.ink} strokeWidth="3" />
      <circle cx="32" cy="46" r="26" fill={FILL[place - 1] ?? FILL[2]} stroke={P.ink} strokeWidth="3.5" />
      <text x="32" y="59" textAnchor="middle" fontSize="32" fill={P.ink} style={{ fontFamily: "var(--font-luckiest)" }}>
        {place}
      </text>
      <path d="M16 32 Q21 25 29 24" fill="none" stroke={P.white} strokeWidth="3.4" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}
