import { useId } from "react";
import type { Layer } from "@/characters/canon/types";
import { FENCE_KIDS, STREET_CAST, type StreetKid } from "@/characters/sprites/deadEndStreet";
import { P } from "@/lib/palette";
import { castInk as ink } from "./castParts";
import { Gnome } from "./DeadEndStreetArt";
import { StreetFigure } from "./StreetFigure";

type Mood = "intro" | "win" | "lose";

const LINE = 2.2;
const TIP = FENCE_KIDS.tip;
const BASE = 196;
const GROUND = 186;
const PICKET = { x0: 44, w: 22, step: 26, count: 9 };
const tip = (i: number) => PICKET.x0 + i * PICKET.step + PICKET.w / 2;

function Kid({ who, mood, only }: { who: StreetKid; mood: Mood; only?: Layer[] }) {
  return <StreetFigure scene={STREET_CAST[mood][who]} x={FENCE_KIDS[who]} y={FENCE_KIDS.ground} unit={FENCE_KIDS.unit} only={only} />;
}

function Fence() {
  const { x0, w, step, count } = PICKET;
  const rails = [TIP + 16, TIP + 40];
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = x0 + i * step;
        const outline = `M${x} ${BASE} L${x} ${TIP + 8} L${x + w / 2} ${TIP} L${x + w} ${TIP + 8} L${x + w} ${BASE} Z`;
        return (
          <g key={x}>
            <path d={outline} fill={P.cream} />
            <path d={`M${x + w / 2 + 1} ${TIP + 1.5} L${x + w} ${TIP + 8} L${x + w} ${BASE} L${x + w / 2 + 1} ${BASE} Z`} fill={P.cream2} />
            {i % 3 === 1 ? <path d={`M${x + 5} ${TIP + 22} L${x + 5} ${TIP + 34}`} stroke={P.cream3} strokeWidth={1.6} strokeLinecap="round" /> : null}
            <path d={outline} fill="none" {...ink} strokeWidth={LINE} />
          </g>
        );
      })}
      {rails.map((y) => (
        <g key={y}>
          <rect x={x0 - 6} y={y} width={count * step + 6} height={7.5} rx={1.5} fill={P.wood} {...ink} strokeWidth={LINE} />
          <path d={`M${x0 - 2} ${y + 2.4} L${x0 + count * step - 6} ${y + 2.4}`} stroke="#c98a5c" strokeWidth={1.4} strokeLinecap="round" />
          {Array.from({ length: count }, (_, i) => (
            <circle key={i} cx={tip(i)} cy={y + 4} r={0.9} fill={P.ink} />
          ))}
        </g>
      ))}
    </g>
  );
}

function Grass() {
  const left = 10;
  const right = 292;
  const top = GROUND;
  const bumps = Array.from({ length: Math.floor((right - left - 16) / 14) }, (_, i) => left + 8 + i * 14);
  const edge = bumps.map((x) => `Q${x + 7} ${top - 6} ${x + 14} ${top}`).join(" ");
  const end = bumps[bumps.length - 1] + 14;
  const d = `M${left} ${top + 8} Q${left} ${top} ${left + 8} ${top} ${edge} L${end} ${top} Q${right} ${top} ${right} ${top + 8} Q${right} ${top + 15} ${right - 9} ${top + 15} L${left + 9} ${top + 15} Q${left} ${top + 15} ${left} ${top + 8} Z`;
  return (
    <g>
      <path d={d} fill={P.lime} />
      <path d={`M${left + 2} ${top + 10} L${right - 2} ${top + 10} L${right - 4} ${top + 13} Q${right - 9} ${top + 15} ${right - 12} ${top + 15} L${left + 12} ${top + 15} Q${left + 4} ${top + 15} ${left + 2} ${top + 10} Z`} fill={P.limeDeep} opacity={0.5} />
      <path d={d} fill="none" {...ink} strokeWidth={LINE} />
      <path d={`M92 ${top + 6} l-2 -4 M96 ${top + 6} l1 -5 M206 ${top + 7} l-2 -4 M210 ${top + 7} l1 -5 M262 ${top + 6} l2 -4`} {...ink} strokeWidth={1.2} />
    </g>
  );
}

export function DeadEndStreetCast({ mood, className }: { mood: Mood; className?: string }) {
  const id = useId().replace(/:/g, "");
  const kids = ["deco", "lina"] as const;
  return (
    <svg viewBox="0 0 300 210" className={className} aria-hidden overflow="visible">
      <defs>
        <clipPath id={`${id}-behind`}>
          <rect x={-40} y={-80} width={380} height={BASE + 80} />
        </clipPath>
        <clipPath id={`${id}-top`}>
          <rect x={-40} y={-80} width={380} height={TIP + 92} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-behind)`}>
        {kids.map((who) => (
          <Kid key={who} who={who} mood={mood} />
        ))}
      </g>
      <Fence />
      <g clipPath={`url(#${id}-top)`}>
        {kids.map((who) => (
          <Kid key={who} who={who} mood={mood} only={["arms"]} />
        ))}
      </g>
      {mood === "win" ? <Gnome x={26} y={GROUND - 9} s={0.74} rotate={84} shock /> : <Gnome x={38} y={GROUND + 7} s={0.78} />}
      <Grass />
    </svg>
  );
}
