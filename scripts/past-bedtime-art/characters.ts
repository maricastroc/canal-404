import { ink, limb, P, svg, type Sheet } from "./kit";

const DAD_HAIR = "#2a1d1a";

type Look = "down" | "left" | "right" | "up";

export function dadHead(mood: string, look: Look) {
  const lx = look === "left" ? -7 : look === "right" ? 7 : 0;
  const ly = look === "down" ? 4 : look === "up" ? -4 : 0;
  let eyesSvg: string;
  if (mood === "sleep") eyesSvg = `<path d="M64 108 Q77 116 90 108 M110 108 Q123 116 136 108" fill="none" ${ink(5)}/>`;
  else if (mood === "stir") eyesSvg = `<path d="M64 108 Q77 116 90 108" fill="none" ${ink(5)}/><ellipse cx="123" cy="110" rx="12" ry="6" fill="${P.white}" ${ink(4)}/><circle cx="125" cy="111" r="4" fill="${P.ink}"/><path d="M110 104 L136 104" ${ink(5)}/>`;
  else if (mood === "sleepy") eyesSvg = `<ellipse cx="77" cy="110" rx="12" ry="7" fill="${P.white}" ${ink(4)}/><ellipse cx="123" cy="110" rx="12" ry="7" fill="${P.white}" ${ink(4)}/><circle cx="77" cy="112" r="4" fill="${P.ink}"/><circle cx="123" cy="112" r="4" fill="${P.ink}"/><path d="M62 106 L92 106 M108 106 L138 106" ${ink(5)}/>`;
  else if (mood === "suspicious") eyesSvg = [77, 123].map((x) => `<ellipse cx="${x}" cy="110" rx="12" ry="7" fill="${P.white}" ${ink(4)}/><circle cx="${x + lx}" cy="${110 + ly * 0.5}" r="4.5" fill="${P.ink}"/>`).join("") + `<path d="M64 106 L90 104 M110 104 L136 106" ${ink(4.5)}/>`;
  else {
    const ry = mood === "angry" ? 11 : 16;
    const pr = mood === "startled" ? 3.5 : 5;
    eyesSvg = [77, 123].map((x) => `<ellipse cx="${x}" cy="108" rx="13" ry="${ry}" fill="${P.white}" ${ink(4)}/><circle cx="${x + lx}" cy="${108 + ly}" r="${pr}" fill="${P.ink}"/><circle cx="${x + lx + 2}" cy="${105 + ly}" r="1.6" fill="${P.white}"/>`).join("");
  }
  const browD: Record<string, string> = {
    sleep: "M60 92 Q76 88 92 92 M108 92 Q124 88 140 92",
    stir: "M60 94 Q76 90 92 94 M108 90 Q124 80 140 88",
    sleepy: "M60 96 Q76 92 92 96 M108 96 Q124 92 140 96",
    suspicious: "M58 90 L94 96 M106 82 Q124 70 142 80",
    startled: "M56 76 Q76 60 94 74 M106 74 Q124 60 144 76",
    angry: "M58 84 L94 100 M106 100 L142 84",
  };
  const mouthSvg: Record<string, string> = {
    sleep: `<ellipse cx="100" cy="150" rx="11" ry="8" fill="${P.ink}"/><ellipse cx="100" cy="153" rx="6" ry="3" fill="${P.bubblegum}"/>`,
    stir: `<path d="M90 150 Q100 146 110 151" fill="none" ${ink(4)}/>`,
    sleepy: `<ellipse cx="100" cy="152" rx="13" ry="15" fill="${P.ink}"/><ellipse cx="100" cy="159" rx="8" ry="5" fill="${P.bubblegum}"/>`,
    suspicious: `<path d="M86 152 Q100 148 116 144" fill="none" ${ink(4.5)}/>`,
    startled: `<ellipse cx="100" cy="153" rx="10" ry="13" fill="${P.ink}"/>`,
    angry: `<path d="M74 142 Q100 136 126 142 Q122 174 100 176 Q78 174 74 142 Z" fill="${P.ink}" ${ink(4)}/><path d="M80 143 Q100 139 120 143 L118 149 Q100 146 82 149 Z" fill="${P.white}"/><path d="M88 165 Q100 157 112 165 Q100 171 88 165 Z" fill="${P.bubblegum}"/>`,
  };
  const spiky = mood === "startled" || mood === "angry";
  const hair = spiky
    ? "M44 100 Q36 52 66 40 L64 16 L84 34 L96 8 L108 34 L126 12 L130 40 Q164 52 156 100 Q150 80 134 74 Q118 84 100 74 Q82 84 66 74 Q52 82 50 104 Z"
    : "M44 100 Q36 52 70 40 L76 26 L88 38 L100 20 L110 38 L126 26 L128 42 Q162 52 156 100 Q150 80 134 74 Q118 84 100 74 Q82 84 66 74 Q52 82 50 104 Z";
  return `
    <ellipse cx="48" cy="112" rx="11" ry="14" fill="${P.skinTan}" ${ink(4)}/>
    <ellipse cx="152" cy="112" rx="11" ry="14" fill="${P.skinTan}" ${ink(4)}/>
    <path d="M48 106 Q46 50 100 46 Q154 50 152 106 Q154 166 100 168 Q46 166 48 106 Z" fill="${mood === "angry" ? "#e98a6e" : P.skinTan}" ${ink(5)}/>
    <path d="M140 82 Q158 120 136 156 Q122 166 104 166 Q140 144 140 82 Z" fill="${P.skinTanShade}" opacity="0.6"/>
    <path d="${hair}" fill="${DAD_HAIR}" ${ink(5)}/>
    <path d="M44 100 L44 124 Q50 124 52 112 Z M156 100 L156 124 Q150 124 148 112 Z" fill="${DAD_HAIR}" ${ink(3)}/>
    ${eyesSvg}
    <path d="${browD[mood]}" fill="none" ${ink(7)}/>
    <path d="M96 112 Q92 130 104 130 Q112 128 106 118" fill="${P.skinTanShade}" ${ink(4)}/>
    <path d="M100 134 Q86 128 70 138 Q78 146 92 142 Q98 140 100 137 Q102 140 108 142 Q122 146 130 138 Q114 128 100 134 Z" fill="${DAD_HAIR}" ${ink(3.5)}/>
    ${mouthSvg[mood]}
    ${mood === "angry" ? `<g transform="translate(150 50)" fill="none" stroke="${P.tomato}" stroke-width="6" stroke-linecap="round"><path d="M-12 -4 Q-4 -4 -4 -12 M4 -12 Q4 -4 12 -4 M12 4 Q4 4 4 12 M-4 12 Q-4 4 -12 4"/></g>` : ""}
    ${mood === "startled" ? `<path d="M30 70 L14 62 M28 92 L10 92 M170 70 L186 62 M172 92 L190 92" fill="none" ${ink(5)}/>` : ""}
    ${mood === "suspicious" ? `<path d="M158 88 Q170 84 174 92" fill="none" ${ink(3)}/>` : ""}`;
}

const blanket = (top: number) => `
  <path d="M10 ${top + 8} Q12 ${top} 50 ${top} Q88 ${top} 90 ${top + 8} L92 186 Q50 194 8 186 Z" fill="#5d7cb0" ${ink(3.5)}/>
  <path d="M22 ${top + 12} L22 184 M36 ${top + 8} L36 188 M50 ${top + 8} L50 189 M64 ${top + 8} L64 188 M78 ${top + 12} L78 184" stroke="#7d98c6" stroke-width="3"/>
  <path d="M9 124 L91 124 M9 156 L91 156" stroke="#7d98c6" stroke-width="3"/>`;

function dadLying(mood: string) {
  return svg("0 -10 100 210", `
    <g transform="translate(50 34) scale(0.32) translate(-100 -104)">${dadHead(mood, "down")}</g>
    ${blanket(56)}
    <path d="M10 92 L90 92" stroke="#7d98c6" stroke-width="3"/>
    <path d="M30 96 Q50 84 70 96 Q74 150 50 160 Q26 150 30 96 Z" fill="#4a68a0" opacity="0.5"/>
    <path d="M10 64 Q12 56 50 56 Q88 56 90 64 L90 76 Q50 70 10 76 Z" fill="#f6f1e4" ${ink(3)}/>`);
}

function dadSitting(mood: string, look: Look) {
  return svg("0 -16 100 216", `
    <path d="M22 62 Q24 42 50 40 Q76 42 78 62 L80 104 L20 104 Z" fill="#7d98c6" ${ink(3.5)}/>
    <path d="M34 46 L34 104 M50 42 L50 104 M66 46 L66 104" stroke="#a9bfe0" stroke-width="3"/>
    <path d="M40 42 L50 54 L60 42" fill="#f6f1e4" ${ink(2.5)}/>
    <g transform="translate(50 18) scale(0.34) translate(-100 -104)">${dadHead(mood, look)}</g>
    ${blanket(84)}
    ${mood === "angry" ? limb("M24 70 Q10 58 14 40", "#7d98c6", 14) + `<circle cx="14" cy="38" r="7" fill="${P.skinTan}" ${ink(3)}/>` : limb("M24 70 Q16 92 24 104", "#7d98c6", 14) + `<circle cx="24" cy="106" r="6.5" fill="${P.skinTan}" ${ink(3)}/>`}
    ${mood === "sleepy" ? limb("M76 70 Q88 56 70 38", "#7d98c6", 14) + `<circle cx="68" cy="36" r="6.5" fill="${P.skinTan}" ${ink(3)}/>` : limb("M76 70 Q84 92 76 104", "#7d98c6", 14) + `<circle cx="76" cy="106" r="6.5" fill="${P.skinTan}" ${ink(3)}/>`}`);
}

export function characters(): Sheet {
  const out: Sheet = {};
  out["dad-bed-sleep"] = { svg: dadLying("sleep") };
  out["dad-head-sleep"] = { svg: svg("30 14 140 160", dadHead("sleep", "down")) };
  out["dad-bed-stir"] = { svg: dadLying("stir") };
  for (const look of ["down", "left", "right", "up"] as const) {
    out[`dad-bed-startled-${look}`] = { svg: dadSitting("startled", look) };
    out[`dad-bed-suspicious-${look}`] = { svg: dadSitting("suspicious", look) };
  }
  out["dad-bed-sleepy"] = { svg: dadSitting("sleepy", "down") };
  out["dad-bed-angry"] = { svg: dadSitting("angry", "down") };
  return out;
}
