import { P } from "@/lib/palette";

const r1 = (n: number) => Math.round(n * 10) / 10;

type Gesture = "tap" | "hold" | "none";

function TapMarks({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g stroke={P.sunPale} strokeWidth={r1(r * 0.16)} strokeLinecap="round">
      {[-150, -110, -70, -30].map((a) => {
        const rad = (a * Math.PI) / 180;
        return <path key={a} d={`M${r1(x + Math.cos(rad) * r * 0.55)} ${r1(y + Math.sin(rad) * r * 0.55)} L${r1(x + Math.cos(rad) * r)} ${r1(y + Math.sin(rad) * r)}`} />;
      })}
    </g>
  );
}

export function PointingHand({ x, y, s, rotate = 0, gesture = "tap", line = 2.2 }: { x: number; y: number; s: number; rotate?: number; gesture?: Gesture; line?: number }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})${rotate ? ` rotate(${rotate})` : ""} scale(${s})`} stroke={P.ink} strokeLinejoin="round" strokeLinecap="round">
      {gesture === "hold" && <circle cx={0} cy={0} r={11} fill="none" stroke={P.sun} strokeWidth={3} strokeDasharray="46 24" transform="rotate(-90)" />}
      {gesture === "tap" && <TapMarks x={0} y={-1} r={13} />}
      <rect x={-8} y={35} width={27} height={12} rx={3} fill={P.sky} strokeWidth={line} />
      <path d="M-4.5 16 L-4.5 4 Q-4.5 -1 0 -1 Q4.5 -1 4.5 4 L4.5 12 Q8 9 11 12 Q14 10 17 13 Q20 13 20 18 L20 28 Q20 38 10 38 L0 38 Q-8 38 -10 30 L-14 20 Q-15 15 -11 15 Q-8 15 -6 19 Z" fill={P.skinLight} strokeWidth={line} />
      <path d="M11 12 L11 19 M17 13 L17 19" strokeWidth={r1(line * 0.73)} />
      <path d="M-2 2 Q0 1 2 2" stroke={P.white} strokeWidth={1.4} opacity={0.8} />
    </g>
  );
}
