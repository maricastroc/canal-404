import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import { BEDTIME_BRUNO, BEDTIME_FRAME, BEDTIME_OUTFIT, BEDTIME_SPRITES, BEDTIME_TAPE_HOLDERS } from "@/characters/sprites/pastBedtime";
import type { Sheet } from "../past-bedtime-art/kit";

const F = BEDTIME_FRAME;
const r3 = (v: number) => Math.round(v * 1000) / 1000;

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
