import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import { figureBounds, skullOf } from "@/characters/canon/validate";
import { BEDTIME_BRUNO, BEDTIME_FRAME, BEDTIME_GRANDMA, BEDTIME_OUTFIT, BEDTIME_SPRITES, BEDTIME_TAPE_HOLDERS, flashlightLens, GRAN_LENS_POSES, GRAN_SPRITES, GRAN_UNIT } from "@/characters/sprites/pastBedtime";
import type { Sheet } from "../past-bedtime-art/kit";

const F = BEDTIME_FRAME;
const r1 = (v: number) => Math.round(v * 10) / 10;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const MARGIN = 10;

export function brunoSheet(): Sheet {
  const sheet: Sheet = {};
  for (const { key, pose, expression, blink } of BEDTIME_SPRITES) {
    const body = toMarkup(<Figure model={BEDTIME_BRUNO} pose={pose} outfit={BEDTIME_OUTFIT} expression={expression} blink={blink} />);
    sheet[key] = { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${F.x} ${F.y} ${F.w} ${F.h}"><g transform="translate(${F.ground[0]} ${F.ground[1]}) scale(${F.unit})">${body}</g></svg>` };
  }
  return sheet;
}

export function brunoTapeHands() {
  const lines = BEDTIME_TAPE_HOLDERS.map((key) => {
    const { pose } = BEDTIME_SPRITES.find((s) => s.key === key)!;
    const [x, y] = solve(BEDTIME_BRUNO.body, pose).arms.far.grip;
    return `  "${key}": [${r3((F.ground[0] + x * F.unit - F.x) / F.w)}, ${r3((F.ground[1] + y * F.unit - F.y) / F.h)}],`;
  });
  return ["export const BRUNO_TAPE_HANDS: Record<string, readonly [number, number]> = {", ...lines, "};", ""].join("\n");
}

function granFrame() {
  const boxes = GRAN_SPRITES.map(({ pose }) => figureBounds(BEDTIME_GRANDMA, pose, solve(BEDTIME_GRANDMA.body, pose)));
  const x = Math.max(...boxes.map((b) => Math.max(-b.x0, b.x1))) + MARGIN;
  const y0 = Math.min(...boxes.map((b) => b.y0)) - MARGIN;
  const y1 = Math.max(...boxes.map((b) => b.y1)) + MARGIN;
  return [r1(-x * GRAN_UNIT), r1(y0 * GRAN_UNIT), r1(2 * x * GRAN_UNIT), r1((y1 - y0) * GRAN_UNIT)] as const;
}

export function grandmaSheet(): Sheet {
  const view = granFrame().join(" ");
  const sheet: Sheet = {};
  for (const { key, pose, expression } of GRAN_SPRITES) {
    const body = toMarkup(<Figure model={BEDTIME_GRANDMA} pose={pose} expression={expression} />);
    sheet[key] = { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"><g transform="scale(${GRAN_UNIT})">${body}</g></svg>` };
  }
  return sheet;
}

export function grandmaPoints() {
  const at = ([x, y]: readonly [number, number]) => `[${r1(x * GRAN_UNIT)}, ${r1(y * GRAN_UNIT)}]`;
  const lens = (mood: keyof typeof GRAN_LENS_POSES) => {
    const front = flashlightLens(GRAN_LENS_POSES[mood].front);
    return `{ front: ${at(front)}, side: ${at(flashlightLens(GRAN_LENS_POSES[mood].side))}, back: ${at([-front[0], front[1]])} }`;
  };
  const sk = solve(BEDTIME_GRANDMA.body, GRAN_LENS_POSES.walk.front);
  const face = skullOf(BEDTIME_GRANDMA, sk).at;
  const top = figureBounds(BEDTIME_GRANDMA, GRAN_LENS_POSES.walk.front, sk).y0;
  return [
    "export const GRAN_POINTS = {",
    `  lens: { walk: ${lens("walk")}, shock: ${lens("shock")} },`,
    `  face: ${at(face)},`,
    `  top: ${r1(top * GRAN_UNIT)},`,
    "} as const;",
    "",
  ].join("\n");
}
