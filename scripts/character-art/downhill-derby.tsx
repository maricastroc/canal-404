import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { HAND_SIZE } from "@/characters/canon/Hand";
import { solve, type Skeleton } from "@/characters/canon/skeleton";
import type { CharacterModel, Layer, Pose } from "@/characters/canon/types";
import { figureBounds, type Box } from "@/characters/canon/validate";
import { add, dir, mul, type V } from "@/characters/canon/vec";
import { DERBY_FACE_IDS, DERBY_FACES, DERBY_KID_IDS, DERBY_KIDS, DERBY_OUTFIT, DERBY_PARTS, PADDLE_LEG, RIDER_UNIT, riderPose, riderShift, type DerbyBody, type DerbyKid } from "@/characters/sprites/downhillDerby";

type Frame = readonly [number, number, number, number];
export type DerbySheet = {
  files: Record<string, string>;
  frames: Record<string, Frame>;
  necks: Record<DerbyKid, Partial<Record<DerbyBody, readonly [number, number, number]>>>;
  hands: Record<string, V>;
  hips: Record<DerbyKid, V>;
  hair: Partial<Record<DerbyKid, Frame>>;
};

export const HEAD_FRAME: Frame = [10, 0, 186, 190];
const HAIR_MARGIN = 4;
const MARGIN = 2;
const r1 = (v: number) => Math.round(v * 10) / 10;

function grow(box: Box, p: V, r = 0): Box {
  return { x0: Math.min(box.x0, p[0] - r), y0: Math.min(box.y0, p[1] - r), x1: Math.max(box.x1, p[0] + r), y1: Math.max(box.y1, p[1] + r) };
}

const EMPTY: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };

function partBounds(model: CharacterModel, pose: Pose, sk: Skeleton, layers: Layer[] | null): Box {
  if (!layers) return figureBounds(model, pose, sk);
  let box = EMPTY;
  const { arm, leg } = model.body;
  const armBox = (side: "near" | "far") => {
    const a = sk.arms[side];
    box = grow(box, a.s, arm.w[0] + 1.5);
    box = grow(box, a.e, arm.w[1] + 1.5);
    box = grow(box, add(a.w, mul(dir(a.dir), 7 * HAND_SIZE)), 9 * HAND_SIZE);
  };
  const legBox = (side: "near" | "far") => {
    const l = sk.legs[side];
    box = grow(box, l.h, leg.w[0] + 6);
    box = grow(box, l.k, leg.w[1] + 1.5);
    box = grow(box, l.a, 9);
    box = grow(box, [l.a[0] + l.toe * 18, l.sole + 2]);
    box = grow(box, [l.a[0] - l.toe * 10, l.sole + 2]);
  };
  if (layers.includes("farArm")) armBox("far");
  if (layers.includes("nearArm")) armBox("near");
  if (layers.includes("farLeg")) legBox("far");
  if (layers.includes("nearLeg")) legBox("near");
  if (layers.includes("torso")) for (const p of [sk.chest.back, sk.chest.front, sk.hem.back, sk.hem.front, sk.neck]) box = grow(box, p, 8);
  if (layers.includes("collar")) box = grow(box, sk.neck, 16);
  return box;
}

function toPx(box: Box, shift: number): Frame {
  const x = Math.floor((box.x0 - MARGIN) * RIDER_UNIT);
  const y = Math.floor((box.y0 - MARGIN) * RIDER_UNIT + shift);
  const x1 = Math.ceil((box.x1 + MARGIN) * RIDER_UNIT);
  const y1 = Math.ceil((box.y1 + MARGIN) * RIDER_UNIT + shift);
  return [x, y, x1 - x, y1 - y];
}

const px = (p: V, shift: number): V => [r1(p[0] * RIDER_UNIT), r1(p[1] * RIDER_UNIT + shift)];

function svg(frame: Frame, body: string, scale = 1) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.join(" ")}" width="${r1(frame[2] * scale)}" height="${r1(frame[3] * scale)}">${body}</svg>\n`;
}

function headArt(kid: DerbyKid) {
  return DERBY_KIDS[kid].heads.profile;
}

export function downhillDerbySheet(): DerbySheet {
  const files: Record<string, string> = {};
  const frames: Record<string, Frame> = {};
  const necks = {} as DerbySheet["necks"];
  const hands: Record<string, V> = {};
  const hips = {} as Record<DerbyKid, V>;
  const hair: DerbySheet["hair"] = {};
  const height = 200 * RIDER_UNIT;
  for (const part of DERBY_PARTS) {
    const model = DERBY_KIDS[part.kid];
    const sk = solve(model.body, part.pose);
    const shift = riderShift(part.body);
    const frame = toPx(partBounds(model, part.pose, sk, part.layers), shift);
    frames[part.key] = frame;
    const expression = part.body === "cheer" ? DERBY_FACES.happy : "neutral";
    files[part.key] = svg(frame, toMarkup(<Figure model={model} pose={part.pose} outfit={DERBY_OUTFIT[part.kid]} expression={expression} height={height} y={shift} only={part.layers ?? undefined} />));
    if (part.arm && part.layers) hands[part.key] = px(sk.arms.near.grip, shift);
    if (!part.arm) {
      const neck = px(sk.head.at, shift);
      (necks[part.kid] ??= {})[part.body] = [neck[0], neck[1], Math.round(((sk.head.rotate * Math.PI) / 180) * 1000) / 1000];
    }
  }
  for (const kid of DERBY_KID_IDS) {
    const model = DERBY_KIDS[kid];
    const art = headArt(kid);
    for (const face of DERBY_FACE_IDS) {
      const expression = DERBY_FACES[face];
      const front = toMarkup(art.draw({ expression, facing: 1 }));
      const back = art.drawBack ? toMarkup(art.drawBack({ facing: 1 })) : "";
      files[`${kid}-head-${face}`] = svg(HEAD_FRAME, `${back}${front}`);
      if (back) files[`${kid}-face-${face}`] = svg(HEAD_FRAME, front);
    }
    if (art.drawBack) {
      const frame: Frame = [30 - HAIR_MARGIN, 144 - HAIR_MARGIN, 82 + 2 * HAIR_MARGIN, 80 + 2 * HAIR_MARGIN];
      hair[kid] = frame;
      files[`${kid}-hair`] = svg(frame, toMarkup(art.drawBack({ facing: 1 })));
    }
    const seat = riderPose(kid, "seat", null);
    const paddle: Pose = { ...seat, near: { ...seat.near, leg: PADDLE_LEG } };
    const sk = solve(model.body, paddle);
    const shift = riderShift("seat");
    const hip = px(sk.legs.near.h, shift);
    hips[kid] = hip;
    const legFrame = toPx(partBounds(model, paddle, sk, ["nearLeg"]), shift);
    const local: Frame = [r1(legFrame[0] - hip[0]), r1(legFrame[1] - hip[1]), legFrame[2], legFrame[3]];
    frames[`${kid}-leg`] = local;
    const leg = toMarkup(<Figure model={model} pose={paddle} outfit={DERBY_OUTFIT[kid]} height={height} y={shift} only={["nearLeg"]} />);
    files[`${kid}-leg`] = svg(legFrame, leg);
  }
  return { files, frames, necks, hands, hips, hair };
}

export function downhillDerbyManifest(sheet: DerbySheet) {
  const tuple = (t: readonly number[]) => `[${t.join(", ")}]`;
  const rows = <T extends readonly number[]>(list: Record<string, T>) => Object.entries(list).map(([k, v]) => `  ${JSON.stringify(k)}: ${tuple(v)},`);
  const nested = Object.entries(sheet.necks).map(([kid, bodies]) => `  ${kid}: { ${Object.entries(bodies).map(([b, v]) => `${b}: ${tuple(v)}`).join(", ")} },`);
  return [
    `export const HEAD_FRAME = ${tuple(HEAD_FRAME)} as const;`,
    `export const HEAD_ANCHOR = ${tuple(headArt("deco").box.anchor)} as const;`,
    "",
    "export const RIDER_FRAMES: Record<string, readonly [number, number, number, number]> = {",
    ...rows(sheet.frames),
    "};",
    "",
    "export const RIDER_NECKS = {",
    ...nested,
    "} as const;",
    "",
    "export const RIDER_HANDS: Record<string, readonly [number, number]> = {",
    ...rows(sheet.hands),
    "};",
    "",
    "export const RIDER_HIPS = {",
    ...rows(sheet.hips),
    "} as const;",
    "",
    "export const RIDER_HAIR: Partial<Record<string, readonly [number, number, number, number]>> = {",
    ...rows(sheet.hair as Record<string, Frame>),
    "};",
    "",
  ].join("\n");
}
