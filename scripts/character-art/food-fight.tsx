import { toMarkup } from "@/characters/canon/export";
import { weighInk } from "@/characters/canon/weight";
import { Figure } from "@/characters/canon/Figure";
import { turnAround } from "@/characters/canon/mirror";
import { solve } from "@/characters/canon/skeleton";
import type { Pose } from "@/characters/canon/types";
import { figureBounds } from "@/characters/canon/validate";
import { HAND_ANCHORS, LUNCH_KIDS, LUNCH_LINE, LUNCH_OUTFIT, LUNCH_SPRITES, MIRRORED, type LunchSprite } from "@/characters/sprites/foodFight";

type Frame = readonly [number, number, number, number];
type Hands = { near: readonly [number, number]; far: readonly [number, number] };
export type LunchSheet = { files: Record<string, string>; frames: Record<string, Frame>; hands: Record<string, Hands> };

const MARGIN = 4;

const r = (n: number) => Math.round(n * 10) / 10;

function handsOf({ kid }: LunchSprite, pose: Pose): Hands {
  const sk = solve(LUNCH_KIDS[kid].body, pose);
  return { near: [r(sk.arms.near.grip[0]), r(sk.arms.near.grip[1])], far: [r(sk.arms.far.grip[0]), r(sk.arms.far.grip[1])] };
}

function render({ kid, expression, look, pad = 0 }: LunchSprite, pose: Pose) {
  const model = LUNCH_KIDS[kid];
  const b = figureBounds(model, pose, solve(model.body, pose));
  const x = Math.floor(b.x0 - MARGIN);
  const y = Math.floor(b.y0 - MARGIN - pad);
  const frame: Frame = [x, y, Math.ceil(b.x1 + MARGIN) - x, Math.ceil(b.y1 + MARGIN) - y];
  const body = toMarkup(weighInk(<Figure model={model} pose={pose} outfit={LUNCH_OUTFIT} expression={expression} look={look} />, LUNCH_LINE));
  return { frame, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.join(" ")}" width="${frame[2]}" height="${frame[3]}">${body}</svg>\n` };
}

export function foodFightSheet(): LunchSheet {
  const sheet: LunchSheet = { files: {}, frames: {}, hands: {} };
  for (const spec of LUNCH_SPRITES) {
    const sides: [string, Pose][] = [[spec.key, spec.pose]];
    if (MIRRORED.includes(spec.key)) sides.push([`${spec.key}-l`, turnAround(spec.pose)]);
    for (const [name, pose] of sides) {
      const { frame, svg } = render(spec, pose);
      sheet.files[name] = svg;
      sheet.frames[name] = frame;
      if (HAND_ANCHORS.includes(name)) sheet.hands[name] = handsOf(spec, pose);
    }
  }
  return sheet;
}

export function foodFightManifest(sheet: LunchSheet) {
  const frames = Object.entries(sheet.frames)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, f]) => `  "${k}": [${f.join(", ")}],`);
  const hands = Object.entries(sheet.hands)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, h]) => `  "${k}": { near: [${h.near.join(", ")}], far: [${h.far.join(", ")}] },`);
  return [
    "export const KID_FRAMES: Record<string, readonly [number, number, number, number]> = {",
    ...frames,
    "};",
    "",
    "export const KID_HANDS: Record<string, { near: readonly [number, number]; far: readonly [number, number] }> = {",
    ...hands,
    "};",
    "",
  ].join("\n");
}
