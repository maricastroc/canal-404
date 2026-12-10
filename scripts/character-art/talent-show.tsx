import { toMarkup } from "@/characters/canon/export";
import { weighInk } from "@/characters/canon/weight";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import type { Layer, Pose } from "@/characters/canon/types";
import { arm } from "@/characters/canon/poses";
import { figureBounds } from "@/characters/canon/validate";
import { BAND_FACES, BAND_GAZE, BAND_KIDS, BAND_LAYERS, BAND_OUTFIT, BAND_POSES, GAZE_FACES, LEAD_LINE, type BandKid } from "@/characters/sprites/talentShow";
import type { V } from "@/characters/canon/vec";

export type BandSheet = Record<string, { svg: string; res: number }>;

const MARGIN = 4;
const RES = { band: 2, lead: 4 } as const;

type Frame = readonly [number, number, number, number];

const bare = (pose: Pose): Pose => ({ ...pose, hold: [], items: [], near: { ...pose.near, arm: arm(6, 2) }, far: { ...pose.far, arm: arm(6, 2) } });

function frameOf(kid: BandKid, full: Pose, part: "all" | "head" | "body" = "all"): Frame {
  const model = BAND_KIDS[kid];
  const pose = part === "all" ? full : bare(full);
  const sk = solve(model.body, pose);
  const b = figureBounds(model, pose, sk);
  const y1 = part === "head" ? sk.neck[1] + 16 : b.y1;
  const x0 = Math.floor(b.x0 - MARGIN);
  const y0 = Math.floor((part === "body" ? sk.neck[1] - 14 : b.y0) - MARGIN);
  return [x0, y0, Math.ceil(b.x1 + MARGIN) - x0, Math.ceil(y1 + MARGIN) - y0];
}

function layer(kid: BandKid, pose: Pose, only: Layer[], frame: Frame, expression = BAND_FACES.normal, lead = false, look?: V) {
  const [x, y, w, h] = frame;
  const figure = <Figure model={BAND_KIDS[kid]} pose={pose} outfit={BAND_OUTFIT[kid]} expression={expression} only={only} look={look} />;
  const body = toMarkup(lead ? weighInk(figure, LEAD_LINE) : figure);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`, res: lead ? RES.lead : RES.band };
}

export function bandSheet(): BandSheet {
  const sheet: BandSheet = {};
  for (const lead of [false, true]) {
    const tag = lead ? "-lead" : "";
    for (const kid of Object.keys(BAND_KIDS) as BandKid[]) {
      const poses = BAND_POSES[kid];
      for (const [name, pose] of Object.entries(poses)) {
        sheet[`body-${kid}-${name}${tag}`] = layer(kid, pose, BAND_LAYERS.body, frameOf(kid, pose, "body"), BAND_FACES.normal, lead);
        sheet[`front-${kid}-${name}${tag}`] = layer(kid, pose, BAND_LAYERS.front, frameOf(kid, pose), BAND_FACES.normal, lead);
      }
      const headFrame = frameOf(kid, poses.ready, "head");
      for (const [face, expression] of Object.entries(BAND_FACES)) sheet[`head-${kid}-${face}${tag}`] = layer(kid, poses.ready, BAND_LAYERS.head, headFrame, expression, lead);
      if (!lead) for (const face of GAZE_FACES) for (const [gaze, look] of Object.entries(BAND_GAZE)) sheet[`head-${kid}-${face}-${gaze}`] = layer(kid, poses.ready, BAND_LAYERS.head, headFrame, BAND_FACES[face], false, look);
      if (BAND_KIDS[kid].heads.front.drawBack) sheet[`hair-${kid}${tag}`] = layer(kid, poses.ready, BAND_LAYERS.hair, frameOf(kid, poses.ready, "head"), BAND_FACES.normal, lead);
    }
  }
  return sheet;
}
