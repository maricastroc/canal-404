import { KIDS } from "@/games/pajama-war/config";
import { P } from "@/lib/palette";
import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { turnAround } from "@/characters/canon/mirror";
import { IDLE_FRONT } from "@/characters/canon/poses";
import { solve } from "@/characters/canon/skeleton";
import type { CharacterModel, Pose } from "@/characters/canon/types";
import { figureBounds } from "@/characters/canon/validate";
import { PAJAMA_BUST, PAJAMA_FACES, PAJAMA_HUSH, PAJAMA_KIDS, PAJAMA_OUTFIT, PAJAMA_REACTIONS, PAJAMA_SLEEP, PAJAMA_SPRITES, PILLOW_SIZE, gripOf, pillowAnchor, type SpriteSpec } from "@/characters/sprites/pajamaWar";

type Frame = readonly [number, number, number, number];
export type Sheet = { files: Record<string, string>; frames: Record<string, Frame>; anchors: Record<string, ReturnType<typeof pillowAnchor>>; hands: Record<string, readonly [number, number]> };

const MARGIN = 4;
const STAR = "M0 -10 L2.9 -3.9 L9.5 -3.1 L4.6 1.5 L5.9 8.1 L0 4.8 L-5.9 8.1 L-4.6 1.5 L-9.5 -3.1 L-2.9 -3.9 Z";
const FACE_BOX: Frame = [PAJAMA_BUST.x, PAJAMA_BUST.y, PAJAMA_BUST.w, PAJAMA_BUST.h];

function stars(cx: number, top: number) {
  const at: [number, number, number, number][] = [
    [cx - 36, top + 6, 0.8, -12],
    [cx, top - 8, 1, 8],
    [cx + 36, top + 2, 0.85, 20],
  ];
  return at.map(([x, y, s, r]) => `<path d="${STAR}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${P.sun}" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>`).join("");
}

function render(model: CharacterModel, spec: SpriteSpec, pose: Pose): { svg: string; frame: Frame } {
  const sk = solve(model.body, pose);
  const b = figureBounds(model, pose, sk);
  let body = toMarkup(<Figure model={model} pose={pose} outfit={PAJAMA_OUTFIT} expression={spec.expression} />);
  let y0 = b.y0;
  if (spec.stars) {
    body += stars(sk.head.at[0], b.y0);
    y0 = b.y0 - 18;
  }
  const x = Math.floor(b.x0 - MARGIN);
  const y = Math.floor(y0 - MARGIN);
  const frame: Frame = [x, y, Math.ceil(b.x1 + MARGIN) - x, Math.ceil(b.y1 + MARGIN) - y];
  return { svg: wrap(frame, body), frame };
}

function wrap([x, y, w, h]: Frame, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;
}

export function pajamaWarSheet(): Sheet {
  const files: Record<string, string> = {};
  const frames: Record<string, Frame> = {};
  const anchors: Sheet["anchors"] = {};
  const hands: Sheet["hands"] = {};
  for (const kid of KIDS) {
    const model = PAJAMA_KIDS[kid];
    for (const spec of [...PAJAMA_SPRITES, PAJAMA_REACTIONS[kid], PAJAMA_SLEEP, PAJAMA_HUSH[kid]]) {
      for (const [suffix, pose] of [
        ["", spec.pose],
        ["-l", turnAround(spec.pose)],
      ] as const) {
        const name = `kid-${kid}-${spec.key}${suffix}`;
        const { svg, frame } = render(model, spec, pose);
        files[name] = svg;
        frames[name] = frame;
      }
      if (spec === PAJAMA_REACTIONS[kid] || spec === PAJAMA_SLEEP || spec === PAJAMA_HUSH[kid]) continue;
      if (spec.pillow) anchors[spec.key] = pillowAnchor(model, spec.pose, spec.pillow);
      hands[spec.key] = gripOf(model, spec.pose, "near");
    }
    for (const [face, expression] of Object.entries(PAJAMA_FACES)) {
      files[`face-${kid}-${face}`] = wrap(FACE_BOX, toMarkup(<Figure model={model} pose={IDLE_FRONT} outfit={PAJAMA_OUTFIT} expression={expression} />)).replace(/width="[^"]+" height="[^"]+"/, 'width="200" height="222"');
    }
  }
  return { files, frames, anchors, hands };
}

export function pajamaWarManifest(sheet: Sheet) {
  const frames = Object.entries(sheet.frames)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, f]) => `  "${k}": [${f.join(", ")}],`);
  const anchors = Object.entries(sheet.anchors).map(([k, a]) => `  "${k}": { x: ${a.x}, y: ${a.y}, angle: ${a.angle}, layer: "${a.layer}" },`);
  const hands = Object.entries(sheet.hands).map(([k, [x, y]]) => `  "${k}": { x: ${x}, y: ${y} },`);
  return [
    "export type KidFrame = readonly [number, number, number, number];",
    "export type PillowAnchor = { x: number; y: number; angle: number; layer: \"front\" | \"back\" };",
    "",
    `export const PILLOW_WIDTH = ${PILLOW_SIZE.w};`,
    "",
    "export const KID_FRAMES: Record<string, KidFrame> = {",
    ...frames,
    "};",
    "",
    "export const PILLOW_ANCHORS: Record<string, PillowAnchor> = {",
    ...anchors,
    "};",
    "",
    "export const KID_HANDS: Record<string, { x: number; y: number }> = {",
    ...hands,
    "};",
    "",
  ].join("\n");
}
