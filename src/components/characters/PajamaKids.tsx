import type React from "react";
import { P } from "@/lib/palette";

export type PajamaFace = "normal" | "happy" | "wow" | "fierce" | "ouch" | "dizzy" | "sly";
export type PajamaKidId = "deco" | "bruno" | "mila";
export type HeadView = "front" | "side" | "back";

const ink = { stroke: P.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const ink4 = { stroke: P.ink, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const PAJAMA_COLORS: Record<PajamaKidId, { main: string; shade: string; trim: string; accent: string }> = {
  deco: { main: P.tomato, shade: P.tomatoDeep, trim: "#fff3c4", accent: P.sun },
  bruno: { main: P.sky, shade: P.skyDeep, trim: "#e6f4ff", accent: P.sun },
  mila: { main: P.plum500, shade: P.plum600, trim: "#e8e0ff", accent: P.mint },
};

function Eyes({ face, y = 108, gap = 22, look = 2 }: { face: PajamaFace; y?: number; gap?: number; look?: number }) {
  const lx = 100 - gap;
  const rx = 100 + gap;
  if (face === "happy") {
    return (
      <g fill="none" {...ink} strokeWidth={5.5}>
        <path d={`M${lx - 11} ${y + 3} Q${lx} ${y - 10} ${lx + 11} ${y + 3}`} />
        <path d={`M${rx - 11} ${y + 3} Q${rx} ${y - 10} ${rx + 11} ${y + 3}`} />
      </g>
    );
  }
  if (face === "ouch") {
    return (
      <g fill="none" {...ink} strokeWidth={5.5}>
        <path d={`M${lx - 11} ${y - 8} L${lx + 9} ${y} L${lx - 11} ${y + 8}`} />
        <path d={`M${rx + 11} ${y - 8} L${rx - 9} ${y} L${rx + 11} ${y + 8}`} />
      </g>
    );
  }
  if (face === "dizzy") {
    const spiral = (cx: number) => `M${cx} ${y} m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -9 0 a8 8 0 1 1 15 1 a11 11 0 1 1 -20 0`;
    return (
      <g>
        <ellipse cx={lx} cy={y} rx="13" ry="14" fill={P.white} {...ink4} />
        <ellipse cx={rx} cy={y} rx="13" ry="14" fill={P.white} {...ink4} />
        <path d={spiral(lx)} fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinecap="round" />
        <path d={spiral(rx)} fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    );
  }
  const ry = face === "wow" ? 16 : 13.5;
  const pupil = face === "wow" ? 5 : 6;
  return (
    <g>
      <ellipse cx={lx} cy={y} rx="12" ry={ry} fill={P.white} {...ink4} />
      <ellipse cx={rx} cy={y} rx="12" ry={ry} fill={P.white} {...ink4} />
      <circle cx={lx + look} cy={y + 1} r={pupil} fill={P.ink} />
      <circle cx={rx + look} cy={y + 1} r={pupil} fill={P.ink} />
      <circle cx={lx + 2 + look} cy={y - 2} r="1.8" fill={P.white} />
      <circle cx={rx + 2 + look} cy={y - 2} r="1.8" fill={P.white} />
      {face === "fierce" && (
        <g>
          <path d={`M${lx - 14} ${y - 15} L${lx + 14} ${y - 4} L${lx + 14} ${y - 18} Z`} fill={P.ink} />
          <path d={`M${rx + 14} ${y - 15} L${rx - 14} ${y - 4} L${rx - 14} ${y - 18} Z`} fill={P.ink} />
        </g>
      )}
    </g>
  );
}

function Mouth({ face, x = 100, y = 142, teeth = false }: { face: PajamaFace; x?: number; y?: number; teeth?: boolean }) {
  if (face === "wow") return <ellipse cx={x} cy={y + 2} rx="9" ry="11" fill={P.ink} />;
  if (face === "ouch") {
    return (
      <g>
        <path d={`M${x - 16} ${y + 6} Q${x - 8} ${y - 6} ${x} ${y + 4} Q${x + 8} ${y - 6} ${x + 16} ${y + 6} Q${x} ${y + 16} ${x - 16} ${y + 6} Z`} fill={P.ink} {...ink4} />
        <path d={`M${x - 6} ${y + 9} Q${x} ${y + 6} ${x + 6} ${y + 9}`} stroke={P.bubblegum} strokeWidth="3" fill="none" />
      </g>
    );
  }
  if (face === "dizzy") return <path d={`M${x - 16} ${y + 4} Q${x - 8} ${y - 4} ${x} ${y + 4} Q${x + 8} ${y + 12} ${x + 16} ${y + 2}`} fill="none" {...ink} />;
  if (face === "fierce") {
    return (
      <g>
        <path d={`M${x - 20} ${y - 4} Q${x} ${y + 8} ${x + 22} ${y - 6} L${x + 18} ${y + 8} Q${x} ${y + 18} ${x - 16} ${y + 8} Z`} fill={P.ink} {...ink4} />
        <path d={`M${x - 15} ${y - 1} Q${x} ${y + 7} ${x + 17} ${y - 2} L${x + 15} ${y + 4} Q${x} ${y + 10} ${x - 13} ${y + 4} Z`} fill={P.white} />
      </g>
    );
  }
  if (face === "happy") {
    return (
      <g>
        <path d={`M${x - 21} ${y - 4} Q${x} ${y + 24} ${x + 21} ${y - 4} Z`} fill={P.ink} {...ink4} />
        <path d={`M${x - 15} ${y - 2} L${x + 15} ${y - 2} L${x + 13} ${y + 3} L${x - 13} ${y + 3} Z`} fill={P.white} />
        {teeth && <rect x={x - 3} y={y - 3} width="6" height="7" fill={P.ink} />}
        <path d={`M${x - 8} ${y + 11} Q${x} ${y + 6} ${x + 8} ${y + 11} Q${x} ${y + 16} ${x - 8} ${y + 11} Z`} fill={P.bubblegum} />
      </g>
    );
  }
  return <path d={`M${x - 14} ${y} Q${x + 2} ${y + 11} ${x + 16} ${y - 3}`} fill="none" {...ink} />;
}

const PROFILE_SKULL =
  "M112 167 Q70 165 50 132 Q36 100 50 70 Q70 40 104 40 Q146 42 156 80 Q160 94 159 102 Q164 110 171 114 Q177 121 168 126 Q163 127 160 129 Q164 135 161 139 Q158 144 162 150 Q160 162 141 166 Q127 169 112 167 Z";

function ProfileBase({ skin, shade, children }: { skin: string; shade: string; children: React.ReactNode }) {
  return (
    <g transform="translate(8 12) scale(0.9)">
      <path d="M90 146 L90 190 L116 190 L116 146 Z" fill={skin} {...ink} />
      <path d="M93 150 L113 150 L113 162 Q102 168 93 160 Z" fill={shade} opacity="0.7" />
      <path d={PROFILE_SKULL} fill={skin} {...ink} strokeWidth={5.5} />
      <path d="M58 126 Q78 158 118 162 Q82 150 66 124 Z" fill={shade} opacity="0.55" />
      <path d="M161 117 Q166 119 164 123" fill="none" stroke={shade} strokeWidth="3" strokeLinecap="round" />
      {children}
    </g>
  );
}

function ProfileEar({ skin }: { skin: string }) {
  return (
    <g>
      <ellipse cx="87" cy="114" rx="11" ry="15" fill={skin} {...ink4} strokeWidth={4.5} />
      <path d="M83 107 Q92 105 92 114 Q92 121 85 121" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function ProfileEye({ face }: { face: PajamaFace }) {
  if (face === "happy") return <path d="M131 113 Q143 97 155 113" fill="none" {...ink} strokeWidth={5.5} />;
  if (face === "ouch") return <path d="M132 98 L153 108 L132 118" fill="none" {...ink} strokeWidth={5.5} />;
  if (face === "dizzy") {
    return (
      <g>
        <ellipse cx="143" cy="108" rx="11" ry="14" fill={P.white} {...ink4} />
        <path d="M143 108 m-2 0 a2 2 0 1 1 4 0 a4.5 4.5 0 1 1 -8 0 a7 7 0 1 1 13 1" fill="none" stroke={P.ink} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    );
  }
  const wow = face === "wow";
  return (
    <g>
      <ellipse cx="143" cy="108" rx="9" ry={wow ? 15.5 : 13} fill={P.white} {...ink4} />
      <circle cx="146.5" cy="109" r={wow ? 4.6 : 5.6} fill={P.ink} />
      <circle cx="148.2" cy="105.5" r="1.8" fill={P.white} />
      {face === "fierce" && <path d="M131 93 L153 103 L153 91 Z" fill={P.ink} />}
    </g>
  );
}

function ProfileBrow({ face }: { face: PajamaFace }) {
  if (face === "ouch" || face === "dizzy") return null;
  return <path d={face === "fierce" ? "M127 85 L153 95" : "M129 88 Q141 81 153 87"} fill="none" {...ink4} strokeWidth={5} />;
}

function ProfileMouth({ face, tongue = false, gap = false }: { face: PajamaFace; tongue?: boolean; gap?: boolean }) {
  if (face === "wow") return <ellipse cx="156" cy="146" rx="5.5" ry="8" fill={P.ink} />;
  if (face === "dizzy") return <path d="M140 147 Q146 140 151 147 Q156 154 162 145" fill="none" {...ink} />;
  if (face === "ouch") {
    return (
      <g>
        <path d="M163 138 Q151 134 141 142 Q144 156 160 154 Z" fill={P.ink} {...ink4} />
        <path d="M148 150 Q153 146 158 150" stroke={P.bubblegum} strokeWidth="3" fill="none" />
      </g>
    );
  }
  if (face === "fierce") {
    return (
      <g>
        <path d="M164 135 Q151 146 137 138 L140 149 Q152 157 162 150 Z" fill={P.ink} {...ink4} />
        <path d="M160 139 Q151 147 142 142 L143 146 Q152 152 160 147 Z" fill={P.white} />
      </g>
    );
  }
  if (face === "normal" && tongue) {
    return (
      <g>
        <path d="M141 144 Q152 151 162 141" fill="none" {...ink} />
        <path d="M156 146 Q163 153 157 157 Q150 154 152 147 Z" fill={P.bubblegum} {...ink4} strokeWidth={3} />
      </g>
    );
  }
  const deep = face === "happy" ? 4 : 0;
  return (
    <g>
      <path d={`M164 137 Q150 142 138 136 Q139 ${155 + deep} 157 ${156 + deep} Q165 ${151 + deep} 164 137 Z`} fill={P.ink} {...ink4} />
      <path d="M161 139 Q151 143 142 140 L143 145 Q152 148 161 145 Z" fill={P.white} />
      {gap && <path d="M151 141 L151 147" stroke={P.ink} strokeWidth="4" />}
      <path d={`M145 ${151 + deep} Q151 ${147 + deep} 158 ${151 + deep} Q152 ${156 + deep} 145 ${151 + deep} Z`} fill={P.bubblegum} />
    </g>
  );
}

function Neck({ skin, shade }: { skin: string; shade: string }) {
  return (
    <g>
      <path d="M84 150 L84 180 Q100 188 116 180 L116 150 Z" fill={skin} {...ink4} />
      <path d="M84 158 Q100 170 116 158 L116 168 Q100 178 84 168 Z" fill={shade} />
    </g>
  );
}

function Pajama({ id }: { id: PajamaKidId }) {
  const c = PAJAMA_COLORS[id];
  return (
    <g>
      <path d="M18 222 Q22 184 64 174 L136 174 Q178 184 182 222 Z" fill={c.main} {...ink} />
      <path d="M150 182 Q176 192 178 222 L150 222 Z" fill={c.shade} />
      <path d="M70 172 L100 200 L130 172" fill="none" stroke={P.ink} strokeWidth="11" strokeLinejoin="round" />
      <path d="M70 172 L100 200 L130 172" fill="none" stroke={c.trim} strokeWidth="5" strokeLinejoin="round" />
      {id === "deco" && <path d="M46 196 L58 184 L56 196 L68 192 L54 212 L56 200 Z" fill={c.accent} {...ink4} strokeWidth={3} />}
      {id === "bruno" && (
        <g fill={c.accent} stroke={P.ink} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M48 200 l3 6 l7 1 l-5 4 l1 7 l-6 -4 l-6 4 l1 -7 l-5 -4 l7 -1 z" />
          <path d="M150 196 l2.5 5 l6 1 l-4.5 3.5 l1 6 l-5 -3 l-5 3 l1 -6 l-4.5 -3.5 l6 -1 z" />
        </g>
      )}
      {id === "mila" && (
        <g fill={c.accent} opacity="0.9">
          <circle cx="44" cy="206" r="4.5" />
          <circle cx="62" cy="192" r="4" />
          <circle cx="146" cy="196" r="4.5" />
          <circle cx="160" cy="212" r="4" />
          <circle cx="78" cy="214" r="3.5" />
        </g>
      )}
    </g>
  );
}

type HeadProps = { face?: PajamaFace; bare?: boolean; view?: HeadView };

export function DecoPajamaHead({ face = "normal", bare = false, view = "front" }: HeadProps) {
  const skin = P.skinTan;
  const shade = P.skinTanShade;
  const hair = P.tangerineDeep;
  const streak = P.tangerine;
  const grin = face === "normal" ? "happy" : face;
  if (view === "back") {
    return (
      <g>
        {!bare && <Pajama id="deco" />}
        <Neck skin={skin} shade={shade} />
        <ellipse cx="50" cy="114" rx="12" ry="15" fill={skin} {...ink4} />
        <ellipse cx="150" cy="114" rx="12" ry="15" fill={skin} {...ink4} />
        <path d="M50 106 Q48 54 100 52 Q152 54 150 106 Q152 162 100 164 Q48 162 50 106 Z" fill={skin} {...ink} />
        <path
          d="M44 120 L28 96 L50 92 L34 62 L64 70 L62 34 L90 54 L100 18 L114 52 L140 32 L138 68 L170 60 L154 94 L174 100 L152 124 Q150 150 130 156 L118 142 L106 158 L94 142 L82 158 L70 142 Q50 146 44 120 Z"
          fill={hair}
          {...ink}
        />
        <path d="M70 70 L84 92 M100 40 L102 70 M130 62 L118 90 M60 110 L80 120 M140 108 L120 120" stroke={streak} strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }
  if (view === "side") {
    return (
      <ProfileBase skin={skin} shade={shade}>
        <path
          d="M60 142 Q36 112 44 80 L18 70 L48 60 L34 30 L68 42 L70 8 L96 34 L114 2 L124 36 L150 18 L148 48 L176 46 L160 72 Q152 64 142 70 Q132 62 120 68 Q110 60 100 70 Q86 66 80 80 Q72 96 78 116 Q74 134 60 142 Z"
          fill={hair}
          {...ink}
          strokeWidth={5.5}
        />
        <path d="M62 44 L76 62 M98 30 L102 54 M128 34 L122 58 M40 70 L60 76" stroke={streak} strokeWidth="4.5" strokeLinecap="round" />
        <ProfileEar skin={skin} />
        <ProfileEye face={face} />
        {face !== "ouch" && face !== "dizzy" && <path d={face === "fierce" ? "M126 84 L154 96" : "M127 87 Q140 81 154 88"} fill="none" {...ink} strokeWidth={6} />}
        <g fill={shade}>
          <circle cx="122" cy="132" r="2.6" />
          <circle cx="116" cy="138" r="2.6" />
          <circle cx="128" cy="139" r="2.6" />
        </g>
        <g transform="rotate(-18 136 128)">
          <rect x="122" y="120" width="28" height="13" rx="5" fill={P.cream} {...ink4} strokeWidth={3} />
          <path d="M130 122 L130 131 M136 122 L136 131 M142 122 L142 131" stroke={P.cream3} strokeWidth="2" />
        </g>
        <ProfileMouth face={grin} gap />
      </ProfileBase>
    );
  }
  return (
    <g>
      {!bare && <Pajama id="deco" />}
      <Neck skin={skin} shade={shade} />
      <ellipse cx="50" cy="114" rx="12" ry="15" fill={skin} {...ink4} />
      <ellipse cx="150" cy="114" rx="12" ry="15" fill={skin} {...ink4} />
      <path d="M50 106 Q48 54 100 52 Q152 54 150 106 Q152 162 100 164 Q48 162 50 106 Z" fill={skin} {...ink} />
      <path d="M140 84 Q156 118 136 152 Q122 162 104 162 Q140 142 140 84 Z" fill={shade} opacity="0.65" />
      <path
        d="M44 96 L30 70 L54 72 L44 40 L74 56 L80 20 L100 48 L118 16 L126 52 L156 34 L148 66 L176 66 L156 92 Q150 76 132 74 Q118 84 100 74 Q82 86 66 76 Q52 82 44 96 Z"
        fill={hair}
        {...ink}
      />
      <path d="M78 40 L90 56 M120 34 L118 54 M58 60 L70 68" stroke={streak} strokeWidth="4" strokeLinecap="round" />
      <Eyes face={face} y={110} gap={23} look={face === "fierce" ? 3 : 1} />
      {face !== "ouch" && face !== "dizzy" && <path d={face === "fierce" ? "M62 86 L92 98 M108 98 L138 86" : "M64 88 L90 94 M110 94 L136 86"} fill="none" {...ink} strokeWidth={6} />}
      <g fill={shade}>
        <circle cx="68" cy="132" r="2.4" />
        <circle cx="62" cy="138" r="2.4" />
        <circle cx="132" cy="134" r="2.4" />
      </g>
      <g transform="rotate(-24 136 136)">
        <rect x="122" y="128" width="30" height="14" rx="5" fill={P.cream} {...ink4} strokeWidth={3} />
        <path d="M130 130 L130 140 M136 130 L136 140 M142 130 L142 140" stroke={P.cream3} strokeWidth="2" />
      </g>
      <path d="M100 118 Q94 128 104 130" fill="none" {...ink4} strokeWidth={3.5} />
      <Mouth face={grin} y={146} teeth />
    </g>
  );
}

export function BrunoPajamaHead({ face = "normal", bare = false, view = "front" }: HeadProps) {
  const skin = P.skinLight;
  const shade = P.skinLightShade;
  const hair = "#4a2c1c";
  const hairLight = "#6b4430";
  const brow = face === "fierce";
  if (view === "back") {
    return (
      <g>
        {!bare && <Pajama id="bruno" />}
        <Neck skin={skin} shade={shade} />
        <path d="M44 100 L60 104 M156 100 L140 104" stroke={P.ink} strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="50" cy="112" rx="11" ry="14" fill={skin} {...ink4} />
        <ellipse cx="150" cy="112" rx="11" ry="14" fill={skin} {...ink4} />
        <path d="M46 108 Q40 46 100 42 Q160 46 154 108 Q154 142 136 150 Q118 144 100 152 Q82 144 64 150 Q46 142 46 108 Z" fill={hair} {...ink} />
        <path d="M70 66 Q80 104 76 136 M100 56 Q106 100 100 140 M130 66 Q122 104 126 136" fill="none" stroke={hairLight} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M96 44 Q104 24 118 28 Q108 32 108 44" fill={hair} {...ink4} />
      </g>
    );
  }
  if (view === "side") {
    return (
      <ProfileBase skin={skin} shade={shade}>
        <path
          d="M56 140 Q34 108 42 74 Q54 36 100 31 Q150 29 167 70 Q172 86 163 93 Q158 80 148 78 Q143 89 132 86 Q126 78 117 80 Q108 84 103 92 L103 112 Q99 116 95 110 L95 98 Q85 94 76 100 Q70 114 76 134 Q68 145 56 140 Z"
          fill={hair}
          {...ink}
          strokeWidth={5.5}
        />
        <path d="M91 34 Q97 13 116 16 Q104 22 104 34" fill={hair} {...ink4} />
        <path d="M66 54 Q92 40 126 44" fill="none" stroke={hairLight} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M50 88 Q56 72 68 66" fill="none" stroke={hairLight} strokeWidth="3.5" strokeLinecap="round" />
        <ProfileEar skin={skin} />
        <ProfileEye face={face} />
        <path d="M128 101 L92 105" fill="none" stroke={P.ink} strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="144" cy="107" rx="15.5" ry="20.5" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <path d="M159 101 L165 103" stroke={P.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M136 95 Q140 90 146 91" fill="none" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" />
        {face !== "ouch" && face !== "dizzy" && <path d={brow ? "M128 78 L156 90" : "M130 81 Q143 75 157 82"} fill="none" {...ink4} strokeWidth={4.5} />}
        {face === "normal" ? <path d="M143 147 Q153 150 161 141" fill="none" {...ink} /> : <ProfileMouth face={face} />}
      </ProfileBase>
    );
  }
  return (
    <g>
      {!bare && <Pajama id="bruno" />}
      <Neck skin={skin} shade={shade} />
      <ellipse cx="50" cy="112" rx="11" ry="14" fill={skin} {...ink4} />
      <ellipse cx="150" cy="112" rx="11" ry="14" fill={skin} {...ink4} />
      <path d="M50 104 Q48 50 100 48 Q152 50 150 104 Q152 160 100 162 Q48 160 50 104 Z" fill={skin} {...ink} />
      <path d="M140 80 Q156 116 136 150 Q122 160 104 160 Q140 140 140 80 Z" fill={shade} opacity="0.6" />
      <path d="M46 100 Q38 50 92 38 Q146 30 158 80 Q160 96 152 100 Q148 72 118 70 Q98 82 70 74 Q58 84 56 104 Z" fill={hair} {...ink} />
      <path d="M96 40 Q104 22 118 26 Q108 30 106 42" fill={hair} {...ink4} />
      <path d="M70 60 Q92 52 118 58" fill="none" stroke={hairLight} strokeWidth="4" strokeLinecap="round" />
      <Eyes face={face} y={108} gap={23} look={brow ? 4 : 2} />
      <g fill="none">
        <circle cx="77" cy="108" r="21" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <circle cx="123" cy="108" r="21" fill={P.skyPale} fillOpacity="0.35" {...ink} />
        <path d="M98 106 Q100 102 102 106" {...ink4} />
        <path d="M56 104 L50 100 M144 104 L150 100" {...ink4} />
        <path d="M64 96 Q70 90 78 92" stroke={P.white} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      {face !== "ouch" && face !== "dizzy" && (
        <path d={brow ? "M60 76 L92 88 M108 88 L140 76" : "M62 80 Q76 74 90 80 M110 82 Q124 76 138 82"} fill="none" {...ink4} strokeWidth={4.5} />
      )}
      <path d="M100 116 Q96 128 104 129" fill="none" {...ink4} strokeWidth={3.5} />
      {face === "normal" ? <path d="M86 144 Q100 148 116 138" fill="none" {...ink} /> : <Mouth face={face} y={143} />}
    </g>
  );
}

export function MilaPajamaHead({ face = "normal", bare = false, view = "front" }: HeadProps) {
  const skin = "#f6dcc4";
  const shade = "#ddb498";
  const hair = "#2a1f3d";
  const hairLight = P.plum700;
  const sleepy = face === "normal";
  const eyeball = (x: number, y: number, turn: number) => (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle r="13" fill={P.white} {...ink4} />
      <circle r="6" fill={P.mint} stroke={P.ink} strokeWidth="2.5" />
      <circle r="2.6" fill={P.ink} />
      <path d="M-13 0 L-20 -6 M-13 4 L-21 4" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
  if (view === "back") {
    return (
      <g>
        {!bare && <Pajama id="mila" />}
        <Neck skin={skin} shade={shade} />
        <path d="M40 106 Q34 44 100 40 Q166 44 160 106 L166 172 Q100 180 34 172 Z" fill={hair} {...ink} />
        <path d="M62 64 Q56 116 62 164 M100 50 Q104 110 100 170 M138 64 Q144 116 138 164" fill="none" stroke={hairLight} strokeWidth="4" strokeLinecap="round" />
        {eyeball(62, 64, -18)}
      </g>
    );
  }
  if (view === "side") {
    return (
      <ProfileBase skin={skin} shade={shade}>
        <path
          d="M168 92 L160 80 L153 93 L145 80 L138 93 L130 80 L123 93 L115 80 L108 92 L101 86 Q95 116 100 150 Q103 168 98 180 L42 180 Q30 146 34 108 Q38 50 90 33 Q142 22 162 52 Q170 70 168 92 Z"
          fill={hair}
          {...ink}
          strokeWidth={5.5}
        />
        <path d="M82 46 Q110 32 140 38" fill="none" stroke={hairLight} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M50 104 Q46 140 52 172 M66 96 Q62 136 68 172 M84 104 Q80 140 86 172" fill="none" stroke={hairLight} strokeWidth="3.5" strokeLinecap="round" />
        {eyeball(112, 48, 14)}
        <ProfileEye face={face} />
        {sleepy && <path d="M133 106 Q143 91 153 105 L153 112 Q143 109 133 113 Z" fill={skin} {...ink4} />}
        {sleepy ? <path d="M131 97 L156 96" fill="none" {...ink4} strokeWidth={4.5} /> : <ProfileBrow face={face} />}
        <ellipse cx="128" cy="134" rx="8" ry="4.5" fill={P.bubblegum} opacity="0.4" />
        {face === "normal" ? (
          <path d="M145 148 L162 147" fill="none" {...ink4} strokeWidth={4.5} />
        ) : face === "happy" ? (
          <path d="M143 144 Q153 152 163 142" fill="none" {...ink} />
        ) : (
          <ProfileMouth face={face} />
        )}
      </ProfileBase>
    );
  }
  const sly = face === "sly";
  const lid = (x: number) => <path d={`M${x - 13} ${111} Q${x} ${94} ${x + 13} ${111} Z`} fill={skin} {...ink4} />;
  const slyLid = (x: number, inner: 1 | -1) => <path d={`M${x - 13} ${110 - inner * 2} Q${x} ${92} ${x + 13} ${110 + inner * 2} Z`} fill={skin} {...ink4} />;
  return (
    <g>
      <path d="M36 110 Q30 40 100 36 Q170 40 164 110 L168 172 Q100 180 32 172 Z" fill={hair} {...ink} />
      {!bare && <Pajama id="mila" />}
      <Neck skin={skin} shade={shade} />
      <path d="M52 104 Q50 54 100 52 Q150 54 148 104 Q150 160 100 162 Q50 160 52 104 Z" fill={skin} {...ink} />
      <path d="M138 82 Q154 116 134 150 Q122 160 104 160 Q138 140 138 82 Z" fill={shade} opacity="0.6" />
      <path d="M46 96 Q46 44 100 44 Q154 44 154 96 L140 98 L136 82 L124 96 L118 80 L106 96 L100 80 L92 96 L84 80 L76 96 L66 82 L60 98 Z" fill={hair} {...ink} />
      <path d="M50 100 Q44 140 54 170 L42 172 Q34 140 42 100 Z M150 100 Q156 140 146 170 L158 172 Q166 140 158 100 Z" fill={hair} {...ink4} />
      {eyeball(138, 64, 18)}
      <Eyes face={face} y={112} gap={22} look={sleepy ? 1 : sly ? 3 : 2} />
      {sleepy && (
        <g>
          {lid(78)}
          {lid(122)}
        </g>
      )}
      {sly && (
        <g>
          {slyLid(78, 1)}
          {slyLid(122, -1)}
        </g>
      )}
      {face === "wow" && <path d="M66 90 Q78 84 90 90 M110 90 Q122 84 134 90" fill="none" {...ink4} strokeWidth={4} />}
      <g fill={P.bubblegum} opacity="0.4">
        <ellipse cx="70" cy="132" rx="9" ry="5" />
        <ellipse cx="130" cy="132" rx="9" ry="5" />
      </g>
      <path d="M100 120 Q97 128 103 129" fill="none" {...ink4} strokeWidth={3} />
      {face === "normal" ? (
        <path d="M90 144 L110 143" fill="none" {...ink4} strokeWidth={4.5} />
      ) : face === "happy" ? (
        <path d="M86 140 Q100 154 114 138" fill="none" {...ink} />
      ) : sly ? (
        <path d="M89 144 Q101 148 111 139" fill="none" {...ink4} strokeWidth={4.5} />
      ) : (
        <Mouth face={face} y={144} />
      )}
    </g>
  );
}

export const PAJAMA_HEADS = { deco: DecoPajamaHead, bruno: BrunoPajamaHead, mila: MilaPajamaHead };
