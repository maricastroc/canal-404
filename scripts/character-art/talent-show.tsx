import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import type { Layer, Pose } from "@/characters/canon/types";
import { arm } from "@/characters/canon/poses";
import { figureBounds } from "@/characters/canon/validate";
import { BAND_FACES, BAND_KIDS, BAND_LAYERS, BAND_OUTFIT, BAND_POSES, type BandKid } from "@/characters/sprites/talentShow";

export type BandSheet = Record<string, { svg: string; res: number }>;

const MARGIN = 4;
const RES = 4;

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

function layer(kid: BandKid, pose: Pose, only: Layer[], frame: Frame, expression = BAND_FACES.normal) {
  const [x, y, w, h] = frame;
  const body = toMarkup(<Figure model={BAND_KIDS[kid]} pose={pose} outfit={BAND_OUTFIT[kid]} expression={expression} only={only} />);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`, res: RES };
}

export function bandSheet(): BandSheet {
  const sheet: BandSheet = {};
  for (const kid of Object.keys(BAND_KIDS) as BandKid[]) {
    const poses = BAND_POSES[kid];
    for (const [name, pose] of Object.entries(poses)) {
      const frame = frameOf(kid, pose);
      sheet[`body-${kid}-${name}`] = layer(kid, pose, BAND_LAYERS.body, frameOf(kid, pose, "body"));
      sheet[`front-${kid}-${name}`] = layer(kid, pose, BAND_LAYERS.front, frame);
    }
    const headFrame = frameOf(kid, poses.ready, "head");
    for (const [face, expression] of Object.entries(BAND_FACES)) sheet[`head-${kid}-${face}`] = layer(kid, poses.ready, BAND_LAYERS.head, headFrame, expression);
    if (BAND_KIDS[kid].heads.front.drawBack) sheet[`hair-${kid}`] = layer(kid, poses.ready, BAND_LAYERS.hair, frameOf(kid, poses.ready, "head"));
  }
  return sheet;
}
