"use client";

import { useEffect, useId, useState } from "react";
import { P } from "@/lib/palette";

export type MascotExpression =
  | "neutral"
  | "happy"
  | "excited"
  | "surprised"
  | "wink"
  | "sleepy"
  | "confused"
  | "sad"
  | "dizzy"
  | "love"
  | "static";

export type MascotPose = "head" | "peek" | "full" | "controller" | "wave";

type Props = {
  expression?: MascotExpression;
  pose?: MascotPose;
  look?: { x: number; y: number };
  className?: string;
  title?: string;
  wiggle?: number;
  frame?: { x: number; y: number; width: number; height: number };
  hat?: boolean;
};

const S = 5;

function useBlink(enabled: boolean) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    let open: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setClosed(true);
        open = setTimeout(() => {
          setClosed(false);
          schedule();
        }, 130);
      }, 2200 + Math.random() * 3800);
    };
    schedule();
    return () => {
      clearTimeout(timer);
      clearTimeout(open);
    };
  }, [enabled]);
  return closed;
}

function Eyes({ expression, closed }: { expression: MascotExpression; closed: boolean }) {
  if (expression === "static") return null;
  if (expression === "dizzy") {
    return (
      <g fill="none" stroke={P.ink} strokeWidth="3.6" strokeLinecap="round">
        <path d="M74 88 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a8 8 0 1 1 16 0 a11 11 0 1 1 -22 0" />
        <path d="M112 88 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a8 8 0 1 1 16 0 a11 11 0 1 1 -22 0" />
      </g>
    );
  }
  if (expression === "love") {
    const heart = "M0 4 C-10 -6 -18 6 0 16 C18 6 10 -6 0 4 Z";
    return (
      <g fill={P.tomato} stroke={P.ink} strokeWidth="3" strokeLinejoin="round">
        <path d={heart} transform="translate(73 80)" />
        <path d={heart} transform="translate(111 80)" />
      </g>
    );
  }
  if (closed || expression === "sleepy") {
    return (
      <g fill="none" stroke={P.ink} strokeWidth="4.5" strokeLinecap="round">
        <path d={expression === "sleepy" ? "M64 92 Q74 97 84 92" : "M64 90 Q74 95 84 90"} />
        <path d={expression === "sleepy" ? "M102 92 Q112 97 122 92" : "M102 90 Q112 95 122 90"} />
      </g>
    );
  }
  if (expression === "wink") {
    return (
      <g>
        <path d="M64 92 Q74 82 84 92" fill="none" stroke={P.ink} strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="112" cy="88" rx="9" ry="14" fill={P.ink} />
        <ellipse cx="115" cy="82" rx="3.2" ry="4.2" fill={P.white} />
      </g>
    );
  }
  if (expression === "happy" || expression === "excited") {
    if (expression === "happy") {
      return (
        <g fill="none" stroke={P.ink} strokeWidth="4.8" strokeLinecap="round">
          <path d="M63 93 Q74 78 85 93" />
          <path d="M101 93 Q112 78 123 93" />
        </g>
      );
    }
  }
  const big = expression === "surprised" || expression === "excited";
  const confused = expression === "confused";
  const sad = expression === "sad";
  return (
    <g>
      <ellipse cx="74" cy="88" rx={big ? 11 : 9} ry={big ? 17 : confused ? 10 : 14} fill={P.ink} />
      <ellipse cx="112" cy="88" rx={big ? 11 : 9} ry={big ? 17 : 14} fill={P.ink} />
      <ellipse cx={big ? 78 : 77} cy={big ? 80 : 82} rx="3.4" ry="4.4" fill={P.white} />
      <ellipse cx={big ? 116 : 115} cy={big ? 80 : 82} rx="3.4" ry="4.4" fill={P.white} />
      {expression === "excited" && (
        <g fill={P.white}>
          <circle cx="70" cy="95" r="1.8" />
          <circle cx="108" cy="95" r="1.8" />
        </g>
      )}
      {sad && (
        <g fill="none" stroke={P.ink} strokeWidth="4" strokeLinecap="round">
          <path d="M62 70 L84 66" />
          <path d="M102 66 L124 70" />
        </g>
      )}
      {confused && <path d="M100 68 L124 63" fill="none" stroke={P.ink} strokeWidth="4" strokeLinecap="round" />}
    </g>
  );
}

function Mouth({ expression }: { expression: MascotExpression }) {
  const common = { stroke: P.ink, strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (expression) {
    case "happy":
    case "excited":
    case "love":
      return (
        <g>
          <path d="M78 112 Q93 134 108 112 Z" fill={P.ink} {...common} />
          <path d="M86 122 Q93 128 100 122 Q94 118 86 122 Z" fill={P.bubblegum} />
        </g>
      );
    case "wink":
      return <path d="M80 114 Q93 128 106 113" fill="none" {...common} />;
    case "surprised":
      return <ellipse cx="93" cy="120" rx="7" ry="9" fill={P.ink} />;
    case "sleepy":
      return <ellipse cx="93" cy="119" rx="4.5" ry="5" fill={P.ink} />;
    case "confused":
      return <path d="M80 120 Q86 114 92 120 T104 120" fill="none" {...common} />;
    case "sad":
      return <path d="M82 124 Q93 112 104 124" fill="none" {...common} />;
    case "dizzy":
      return <path d="M78 120 Q83 114 88 120 T98 120 T108 120" fill="none" {...common} />;
    case "static":
      return null;
    default:
      return <path d="M84 116 Q93 123 102 116" fill="none" {...common} />;
  }
}

function StaticScreen({ id }: { id: string }) {
  return (
    <g>
      <rect x="40" y="48" width="104" height="92" rx="20" fill={P.steel} />
      <g clipPath={`url(#${id}-screen)`}>
        <rect x="40" y="48" width="104" height="92" fill={`url(#${id}-static)`} />
        <text
          x="92"
          y="112"
          textAnchor="middle"
          fontSize="44"
          fill={P.plum800}
          style={{ fontFamily: "var(--font-luckiest)" }}
          opacity="0.7"
        >
          ??
        </text>
      </g>
    </g>
  );
}

function Head({
  expression,
  look,
  closed,
  id,
  wiggle,
  feet,
  hat,
}: {
  expression: MascotExpression;
  look: { x: number; y: number };
  closed: boolean;
  id: string;
  wiggle: number;
  feet: boolean;
  hat: boolean;
}) {
  const lx = Math.max(-1, Math.min(1, look.x)) * 7;
  const ly = Math.max(-1, Math.min(1, look.y)) * 5;
  const isStatic = expression === "static";
  return (
    <g>
      <defs>
        <clipPath id={`${id}-screen`}>
          <rect x="40" y="48" width="104" height="92" rx="20" />
        </clipPath>
        <pattern id={`${id}-static`} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={P.steel} />
          <rect x="1" y="2" width="3" height="2" fill={P.white} />
          <rect x="7" y="6" width="4" height="2" fill={P.steelDeep} />
          <rect x="3" y="9" width="2" height="2" fill={P.white} opacity="0.7" />
          <rect x="9" y="1" width="2" height="2" fill={P.ink} opacity="0.4" />
        </pattern>
      </defs>
      {!hat && <Antennae wiggle={wiggle} base={36} />}
      <path d="M22 92 Q20 20 100 18 Q180 20 178 92" fill="none" stroke={P.ink} strokeWidth="17" strokeLinecap="round" />
      <path d="M22 92 Q20 20 100 18 Q180 20 178 92" fill="none" stroke={P.plum500} strokeWidth="9" strokeLinecap="round" />
      <path
        d="M52 36 Q58 31 100 31 Q146 31 151 36 Q174 40 174 66 L174 128 Q174 158 146 160 L56 161 Q27 160 26 130 L26 66 Q26 40 52 36 Z"
        fill={P.cream}
        stroke={P.ink}
        strokeWidth={S}
        strokeLinejoin="round"
      />
      <path d="M160 46 Q170 52 170 70 L170 128 Q170 152 146 155 L70 156 Q140 150 158 132 Q164 100 160 46 Z" fill={P.cream3} opacity="0.75" />
      <path d="M38 50 Q40 42 60 41" fill="none" stroke={P.white} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      {isStatic ? (
        <StaticScreen id={id} />
      ) : (
        <g>
          <rect x="40" y="48" width="104" height="92" rx="20" fill={P.screen} />
          <path d="M144 70 L144 118 Q144 140 122 140 L64 140 Q128 132 136 110 Q142 90 144 70 Z" fill={P.screenDeep} opacity="0.55" />
        </g>
      )}
      <rect x="40" y="48" width="104" height="92" rx="20" fill="none" stroke={P.ink} strokeWidth="4.5" />
      {!isStatic && (
        <g
          style={{
            transform: `translate(${lx}px, ${ly}px)`,
            transition: "transform 140ms ease-out",
          }}
        >
          {(expression === "happy" || expression === "excited" || expression === "love" || expression === "wink") && (
            <g fill={P.bubblegum} opacity="0.55">
              <ellipse cx="62" cy="108" rx="8" ry="5" />
              <ellipse cx="124" cy="108" rx="8" ry="5" />
            </g>
          )}
          <Eyes expression={expression} closed={closed} />
          <Mouth expression={expression} />
          {expression === "confused" && (
            <text
              x="128"
              y="72"
              fontSize="22"
              fill={P.plum600}
              style={{ fontFamily: "var(--font-luckiest)" }}
            >
              ?
            </text>
          )}
        </g>
      )}
      <path d="M50 58 Q52 52 62 52" fill="none" stroke={P.white} strokeWidth="5" strokeLinecap="round" opacity="0.75" />
      <rect x="40" y="48" width="104" height="92" rx="20" fill={`url(#${id}-scan)`} opacity="0.35" />
      <circle cx="160" cy="62" r="5.5" fill={P.tangerine} stroke={P.ink} strokeWidth="3" />
      <circle cx="160" cy="82" r="5.5" fill={P.mint} stroke={P.ink} strokeWidth="3" />
      <path d="M155 100 L165 100 M155 108 L165 108 M155 116 L165 116" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      {feet && <path d="M60 161 L56 170 M140 161 L144 170" stroke={P.ink} strokeWidth="5" strokeLinecap="round" />}
      <ellipse cx="22" cy="100" rx="15" ry="26" fill={P.plum500} stroke={P.ink} strokeWidth={S} />
      <ellipse cx="25" cy="100" rx="7" ry="16" fill={P.plum300} />
      <ellipse cx="178" cy="100" rx="15" ry="26" fill={P.plum500} stroke={P.ink} strokeWidth={S} />
      <ellipse cx="175" cy="100" rx="7" ry="16" fill={P.plum600} />
      {hat && <SantaHat wiggle={wiggle} fallen={expression === "dizzy"} />}
      {hat && <Antennae wiggle={wiggle} base={32} />}
    </g>
  );
}

function Antennae({ wiggle, base }: { wiggle: number; base: number }) {
  return (
    <g
      style={{
        transformOrigin: "100px 34px",
        transformBox: "view-box",
        animation: wiggle ? `wobble 0.5s ease-in-out 2` : undefined,
      }}
      key={wiggle}
    >
      <path d={`M100 ${base} L72 6`} stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
      <path d={`M102 ${base} L136 8`} stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
      <circle cx="71" cy="6" r="7.5" fill={P.tomato} stroke={P.ink} strokeWidth="4" />
      <circle cx="137" cy="7" r="7.5" fill={P.sun} stroke={P.ink} strokeWidth="4" />
      <circle cx="69" cy="4" r="2" fill={P.white} />
      <circle cx="135" cy="5" r="2" fill={P.white} />
    </g>
  );
}

function SantaHat({ wiggle, fallen }: { wiggle: number; fallen: boolean }) {
  return (
    <g
      style={{
        transform: fallen ? "translate(123px, 80px) rotate(-18deg) scale(1.14)" : "translate(140px, 31px) rotate(11deg) scale(1.14)",
        transition: fallen ? "transform 380ms cubic-bezier(0.5, 1.7, 0.6, 1)" : "transform 520ms ease-in-out",
      }}
    >
      <g
        key={wiggle}
        style={{ transformBox: "fill-box", transformOrigin: "18% 92%", animation: wiggle ? "hat-bounce 0.8s ease-out" : undefined }}
      >
        <path
          d="M-28 -5 Q-25 -36 -3 -49 Q22 -62 42 -40 Q49 -31 49 -20 Q36 -33 19 -30 Q25 -18 26 -5 Z"
          fill={P.tomato}
          stroke={P.ink}
          strokeWidth="4.4"
          strokeLinejoin="round"
        />
        <path d="M19 -30 Q25 -18 26 -5 L11 -5 Q17 -16 19 -30 Z" fill={P.tomatoDeep} />
        <path d="M-19 -14 Q-16 -30 -5 -39" fill="none" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
        <rect x="-35" y="-9" width="70" height="17" rx="8.5" fill={P.white} stroke={P.ink} strokeWidth="4" />
        <path d="M-28 4 Q0 7 28 4" fill="none" stroke={P.cream3} strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="-17" r="9.5" fill={P.white} stroke={P.ink} strokeWidth="4" />
        <path d="M44 -11 Q50 -8 56 -13" fill="none" stroke={P.cream3} strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Glove({ x, y, flip = false, rotate = 0 }: { x: number; y: number; flip?: boolean; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -1 : 1} 1)`}>
      <path
        d="M-18 6 Q-22 -10 -10 -14 Q-6 -24 4 -20 Q12 -24 16 -14 Q26 -12 22 0 Q22 14 6 16 L-8 16 Q-18 16 -18 6 Z"
        fill={P.sun}
        stroke={P.ink}
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M-6 -12 L-4 2 M6 -14 L6 2" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M-14 8 Q2 12 18 6" fill="none" stroke={P.sunDeep} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

type FreeArm = "hip" | "tummy" | "up" | "wave" | "smack";

function freeArmFor(pose: MascotPose, expression: MascotExpression): FreeArm {
  if (pose === "wave") return "wave";
  if (expression === "excited") return "up";
  if (expression === "static") return "smack";
  if (expression === "sad" || expression === "sleepy" || expression === "dizzy") return "tummy";
  return "hip";
}

function Arm({ d }: { d: string }) {
  return (
    <g>
      <path d={d} fill="none" stroke={P.ink} strokeWidth="13" strokeLinecap="round" />
      <path d={d} fill="none" stroke={P.plum500} strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

function Fist() {
  return (
    <g>
      <path
        d="M-14 -9 Q-15 -16 -8 -16 L8 -16 Q16 -16 16 -8 L16 8 Q16 16 8 16 L-8 16 Q-15 16 -14 9 Z"
        fill={P.sun}
        stroke={P.ink}
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M-14 -5 L4 -5 M-14 4 L4 4" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M-10 12 Q2 14 13 9" fill="none" stroke={P.sunDeep} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Mic() {
  return (
    <g transform="translate(142 214) rotate(-24)">
      <path d="M-5 30 L-7 -18 L7 -18 L5 30 Q5 34 0 34 Q-5 34 -5 30 Z" fill={P.inkSoft} stroke={P.ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-2.5 26 L-3.5 18" stroke={P.white} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      <rect x="-9" y="-25" width="18" height="8" rx="2.5" fill={P.tomato} stroke={P.ink} strokeWidth="4" />
      <circle cx="0" cy="-38" r="14" fill={P.steel} stroke={P.ink} strokeWidth="4.5" />
      <path d="M14 -38 A14 14 0 0 1 -6 -25.3 Q8 -28 11 -42 Z" fill={P.steelDeep} opacity="0.7" />
      <path
        d="M-12 -38 Q0 -33 12 -38 M-9 -47 Q0 -44 9 -47 M-9 -29 Q0 -26 9 -29 M0 -51 L0 -25 M-7 -50 Q-10 -38 -7 -26 M7 -50 Q10 -38 7 -26"
        fill="none"
        stroke={P.ink}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path d="M-9 -44 Q-6 -49 -1 -50" fill="none" stroke={P.white} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      <Fist />
    </g>
  );
}

function MicArms({ free }: { free: FreeArm }) {
  return (
    <g>
      {free === "hip" ? (
        <g>
          <Arm d="M61 180 Q12 206 48 234" />
          <Glove x={52} y={238} rotate={118} flip />
        </g>
      ) : free === "tummy" ? (
        <g>
          <Arm d="M61 180 Q18 214 66 232" />
          <Glove x={74} y={232} rotate={96} flip />
        </g>
      ) : free === "smack" ? (
        <Arm d="M61 180 Q8 200 18 168" />
      ) : (
        <Arm d="M61 180 Q18 186 4 156" />
      )}
      <Arm d="M139 180 Q186 224 158 220" />
      <Mic />
    </g>
  );
}

function FreeHand({ free }: { free: FreeArm }) {
  if (free === "up") return <Glove x={0} y={146} rotate={-22} />;
  if (free === "wave") {
    return (
      <g style={{ transformOrigin: "4px 156px", animation: "wobble 0.9s ease-in-out infinite" }}>
        <Glove x={0} y={146} rotate={10} />
      </g>
    );
  }
  if (free === "smack") {
    return (
      <g>
        <Glove x={22} y={152} rotate={24} />
        <path d="M-6 128 Q-14 142 -8 156 M-15 134 Q-20 142 -16 150" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}

function Body({ pose, free }: { pose: MascotPose; free: FreeArm }) {
  return (
    <g>
      <path d="M78 262 L74 284" stroke={P.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M122 262 L126 284" stroke={P.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M50 286 Q50 272 72 272 L82 272 Q90 274 88 290 L54 292 Q48 292 50 286 Z" fill={P.tomato} stroke={P.ink} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M150 286 Q150 272 128 272 L118 272 Q110 274 112 290 L146 292 Q152 292 150 286 Z" fill={P.tomato} stroke={P.ink} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M54 286 L86 285 M114 285 L146 286" stroke={P.white} strokeWidth="3" />
      <rect x="82" y="150" width="36" height="30" rx="5" fill={P.steelDeep} stroke={P.ink} strokeWidth="4.5" />
      <path d="M84 166 L116 166" stroke={P.ink} strokeWidth="3" />
      <path
        d="M60 156 Q100 146 140 156 Q155 212 136 262 Q100 272 64 262 Q45 212 60 156 Z"
        fill={P.plum500}
        stroke={P.ink}
        strokeWidth={S}
        strokeLinejoin="round"
      />
      <path d="M128 186 Q140 222 130 256 Q112 262 96 262 Q124 240 128 186 Z" fill={P.plum600} />
      <path d="M86 214 L114 214 L112 236 L88 236 Z" fill={P.plum600} stroke={P.ink} strokeWidth="3.5" strokeLinejoin="round" />
      <text x="100" y="208" textAnchor="middle" fontSize="20" fill={P.sun} stroke={P.ink} strokeWidth="3" paintOrder="stroke" style={{ fontFamily: "var(--font-luckiest)" }}>
        404
      </text>
      {pose === "controller" ? (
        <g>
          <Arm d="M62 186 Q36 210 46 238" />
          <Arm d="M138 186 Q164 210 154 238" />
          <path
            d="M62 212 L138 212 Q156 212 158 228 L162 252 Q164 266 150 266 Q140 266 136 254 L132 244 L68 244 L64 254 Q60 266 50 266 Q36 266 38 252 L42 228 Q44 212 62 212 Z"
            fill={P.steel}
            stroke={P.ink}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path d="M60 218 L140 218" stroke={P.white} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          <path
            d="M76 218 L84 218 L84 224 L90 224 L90 232 L84 232 L84 238 L76 238 L76 232 L70 232 L70 224 L76 224 Z"
            fill={P.inkSoft}
            stroke={P.ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M93 230 L96 230 M100 230 L103 230" stroke={P.ink} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="112" cy="231" r="5" fill={P.mint} stroke={P.ink} strokeWidth="2.5" />
          <circle cx="121" cy="222" r="5" fill={P.tomato} stroke={P.ink} strokeWidth="2.5" />
          <circle cx="129" cy="231" r="5" fill={P.sun} stroke={P.ink} strokeWidth="2.5" />
          <Glove x={48} y={250} rotate={-12} />
          <Glove x={152} y={250} flip rotate={12} />
        </g>
      ) : (
        <MicArms free={free} />
      )}
    </g>
  );
}

export function Mascot404({
  expression = "neutral",
  pose = "head",
  look = { x: 0, y: 0 },
  className,
  title,
  wiggle = 0,
  frame,
  hat = false,
}: Props) {
  const raw = useId();
  const id = `m${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const closed = useBlink(expression !== "sleepy" && expression !== "static" && expression !== "dizzy");
  const hasBody = pose === "full" || pose === "controller" || pose === "wave";
  const free = freeArmFor(pose, expression);
  const viewBox =
    pose === "head" ? "0 -6 200 182" : pose === "peek" ? "0 -6 200 200" : "0 -6 200 304";
  return (
    <svg
      viewBox={viewBox}
      className={className}
      {...frame}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      overflow="visible"
    >
      <defs>
        <pattern id={`${id}-scan`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1.3" fill={P.ink} opacity="0.25" />
        </pattern>
      </defs>
      {hasBody && <Body pose={pose} free={free} />}
      <Head expression={expression} look={look} closed={closed} id={id} wiggle={wiggle} feet={!hasBody} hat={hat} />
      {hasBody && pose !== "controller" && <FreeHand free={free} />}
      {pose === "peek" && (
        <g>
          <Glove x={44} y={176} rotate={-8} />
          <Glove x={156} y={176} flip rotate={8} />
        </g>
      )}
    </svg>
  );
}
