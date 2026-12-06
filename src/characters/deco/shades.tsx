import type { ReactNode } from "react";
import { P } from "@/lib/palette";
import type { CharacterModel, HeadArt, View } from "../canon/types";
import { pt, type V } from "../canon/vec";
import { DECO_HEADS } from "./heads";
import { DECO } from "./model";

const ink = { stroke: P.ink, strokeWidth: 4.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const LENS = P.plum800;
const SHINE = P.plum600;

const OUTLINE: V[] = [
  [-19, -13],
  [19, -13],
  [21, -13],
  [20, -8],
  [17, 12],
  [2, 14],
  [-13, 14],
  [-17, 0],
  [-20, -11],
  [-19, -13],
];

function Lens({ at, sx = 1, sy = 1, flip = 1 }: { at: V; sx?: number; sy?: number; flip?: 1 | -1 }) {
  const m = ([x, y]: V): V => [at[0] + x * sx * flip, at[1] + y * sy];
  const p = OUTLINE.map(m);
  const d = `M${pt(p[0])} L${pt(p[1])} Q${pt(p[2])} ${pt(p[3])} Q${pt(p[4])} ${pt(p[5])} Q${pt(p[6])} ${pt(p[7])} Q${pt(p[8])} ${pt(p[9])} Z`;
  const band = [m([-18, -11]), m([-4, -11]), m([-15, 6])];
  return (
    <g>
      <path d={d} fill={LENS} {...ink} />
      <path d={`M${pt(band[0])} L${pt(band[1])} L${pt(band[2])} Z`} fill={SHINE} />
      <path d={`M${pt(m([-12, -7]))} L${pt(m([-5, -10]))}`} stroke={P.white} strokeWidth={3.4} strokeLinecap="round" />
      <path d={d} fill="none" {...ink} />
    </g>
  );
}

function FrontShades() {
  return (
    <g>
      <path d="M58 101 L43 104 M142 101 L157 104" fill="none" {...ink} />
      <path d="M95 104 Q100 99 105 104" fill="none" {...ink} />
      <Lens at={[77, 112]} />
      <Lens at={[123, 112]} flip={-1} />
    </g>
  );
}

function ThreeQuarterShades() {
  return (
    <g>
      <path d="M78 101 L61 104" fill="none" {...ink} />
      <path d="M115 104 Q120 99 126 104" fill="none" {...ink} />
      <Lens at={[139, 111]} sx={0.72} flip={-1} />
      <Lens at={[97, 112]} />
    </g>
  );
}

const PROFILE_LENS = "M133 97 L160 96 Q163 97 162 103 Q159 121 147 123 Q136 124 134 113 Q132 100 133 97 Z";

function ProfileShades() {
  return (
    <g>
      <path d="M135 100 L93 104" fill="none" {...ink} />
      <path d={PROFILE_LENS} fill={LENS} {...ink} />
      <path d="M136 99 L151 98 L139 114 Z" fill={SHINE} />
      <path d="M141 104 L149 99" stroke={P.white} strokeWidth={3.4} strokeLinecap="round" />
      <path d={PROFILE_LENS} fill="none" {...ink} />
    </g>
  );
}

function LiftedShades() {
  return (
    <g>
      <path d="M59 50 Q51 57 47 72 M141 50 Q149 57 153 72" fill="none" {...ink} />
      <path d="M95 52 Q100 47 105 52" fill="none" {...ink} />
      <Lens at={[77, 58]} sy={0.78} />
      <Lens at={[123, 58]} sy={0.78} flip={-1} />
    </g>
  );
}

const OVERLAY: Partial<Record<View, () => ReactNode>> = {
  front: FrontShades,
  threeQuarter: ThreeQuarterShades,
  profile: ProfileShades,
};

function wear(heads: Record<View, HeadArt>, overlay: Partial<Record<View, () => ReactNode>>): Record<View, HeadArt> {
  const out = { ...heads };
  for (const view of Object.keys(overlay) as View[]) {
    const base = heads[view];
    const Extra = overlay[view]!;
    out[view] = {
      ...base,
      draw: (props) => (
        <g>
          {base.draw(props)}
          <Extra />
        </g>
      ),
    };
  }
  return out;
}

export const DECO_SHADES: CharacterModel = { ...DECO, heads: wear(DECO_HEADS, OVERLAY) };
export const DECO_SHADES_UP: CharacterModel = { ...DECO, heads: wear(DECO_HEADS, { front: LiftedShades }) };
