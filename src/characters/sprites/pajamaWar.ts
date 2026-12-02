import type { KidId, Pose as SpriteKey } from "@/games/pajama-war/config";
import { BRUNO } from "../bruno/model";
import { arm, ground, leg, STAND } from "../canon/poses";
import { solve } from "../canon/skeleton";
import { GRIP_POINT } from "../canon/Hand";
import type { ArmPose, CharacterModel, Expression, LegPose, Pose, Side } from "../canon/types";
import { add, dir, mul, type V } from "../canon/vec";
import { DECO } from "../deco/model";
import { MILA } from "../mila/model";

export const PAJAMA_KIDS: Record<KidId, CharacterModel> = { deco: DECO, bruno: BRUNO, mila: MILA };
export const PAJAMA_OUTFIT = "pajama";

export type PillowSpec = { side: Side; toward: number; layer: "front" | "back"; reach?: number };
export type SpriteSpec = { key: SpriteKey; pose: Pose; expression: Expression; pillow?: PillowSpec; stars?: boolean };
export type HudFace = "normal" | "happy" | "ouch" | "dizzy";

export const PILLOW_SIZE = { w: 60, h: 44 };
export const PAJAMA_BUST = { x: -52.7, y: -212, w: 105.4, h: 117 };
const CORNER = (Math.atan2(PILLOW_SIZE.h / 2, PILLOW_SIZE.w / 2) * 180) / Math.PI;
const REACH = 30;

const fore = (a: number, b: number, k: [number, number], hand: ArmPose["hand"] = "fist"): ArmPose => ({ deg: [a, b], len: k, hand });
const lift = (a: number, b: number, k: [number, number], foot = 0): LegPose => ({ deg: [a, b], len: k, foot });

const sprite = (key: SpriteKey, view: Pose["view"], expression: Expression, body: Omit<Pose, "id" | "label" | "view">, pillow?: PillowSpec, extra: Partial<SpriteSpec> = {}): SpriteSpec => ({
  key,
  expression,
  pose: { id: `pajama-${key}`, label: `Pijama · ${key}`, view, ...body },
  pillow,
  ...extra,
});

const air = { kind: "air", min: 2 } as const;

const frontish = (dir: "f" | "k"): SpriteSpec[] => {
  const view = dir === "f" ? "front" : "back";
  const layer = dir === "f" ? "front" : "back";
  const tuck = -120;
  return [
    sprite(`idle-${dir}`, view, "neutral", { pelvis: STAND, near: { arm: arm(16, 8, "fist"), leg: leg(6, 0) }, far: { arm: arm(10, 4), leg: leg(6, 0) }, contact: ground }, { side: "near", toward: 74, layer }),
    sprite(`run-a-${dir}`, view, "neutral", { pelvis: [0, -58], near: { arm: arm(22, 14, "fist"), leg: leg(7, 0) }, far: { arm: fore(14, tuck, [0.7, 0.85]), leg: lift(-4, -2, [0.55, 0.95]) }, contact: ground }, { side: "near", toward: 70, layer }),
    sprite(`run-b-${dir}`, view, "neutral", { pelvis: [0, -64], near: { arm: arm(18, 10, "fist"), leg: lift(3, -6, [0.82, 1]) }, far: { arm: fore(12, 40, [0.85, 0.9]), leg: lift(4, 6, [0.88, 0.96]) }, contact: air }, { side: "near", toward: 78, layer }),
    sprite(`run-c-${dir}`, view, "neutral", { pelvis: [0, -58], near: { arm: fore(10, -30, [0.75, 0.9]), leg: lift(-4, -2, [0.55, 0.95]) }, far: { arm: arm(20, 14, "fist"), leg: leg(7, 0) }, contact: ground }, { side: "near", toward: 96, layer }),
    sprite(`run-d-${dir}`, view, "neutral", { pelvis: [0, -64], near: { arm: arm(14, 2, "fist"), leg: lift(4, 6, [0.88, 0.96]) }, far: { arm: fore(12, 40, [0.85, 0.9]), leg: lift(3, -6, [0.82, 1]) }, contact: air }, { side: "near", toward: 84, layer }),
    sprite(`windup-${dir}`, view, "angry", { pelvis: STAND, head: { tilt: -4 }, near: { arm: arm(120, 170, "fist"), leg: leg(10, 4) }, far: { arm: arm(44, 70, "open"), leg: leg(10, 4) }, contact: ground }, { side: "near", toward: dir === "f" ? -80 : -100, layer: dir === "f" ? "back" : "front" }),
    sprite(`throw-${dir}`, view, "happy", { pelvis: STAND, near: { arm: dir === "f" ? fore(-10, -30, [0.95, 1], "release") : fore(148, 162, [0.8, 0.7], "release"), leg: leg(8, 2) }, far: { arm: arm(34, 56, "open"), leg: leg(8, 2) }, contact: ground }),
  ];
};

const RUN_LEGS: { near: LegPose; far: LegPose; pelvis: V; contact: Pose["contact"] }[] = [
  { pelvis: [0, -58], contact: ground, near: leg(32, 12, -8), far: leg(-34, -100, 20) },
  { pelvis: [0, -66], contact: air, near: leg(58, -8, 14), far: leg(-10, -16, 0) },
  { pelvis: [0, -58], contact: ground, near: leg(-34, -100, 20), far: leg(32, 12, -8) },
  { pelvis: [0, -66], contact: air, near: leg(-10, -16, 0), far: leg(58, -8, 14) },
];

const RUN_ARMS: { near: ArmPose; far: ArmPose; toward: number }[] = [
  { near: arm(-34, -8, "fist"), far: arm(42, 118, "fist"), toward: 172 },
  { near: arm(-22, 2, "fist"), far: arm(-26, 34, "fist"), toward: 160 },
  { near: arm(-16, 6, "fist"), far: arm(-42, 22, "fist"), toward: 166 },
  { near: arm(-22, 2, "fist"), far: arm(24, 100, "fist"), toward: 160 },
];

const side: SpriteSpec[] = [
  sprite("idle-s", "profile", "neutral", { pelvis: STAND, near: { arm: arm(-4, 16, "fist"), leg: leg(4, 0) }, far: { arm: arm(10, 18), leg: leg(-6, -2) }, contact: ground }, { side: "near", toward: 84, layer: "front" }),
  ...(["a", "b", "c", "d"] as const).map((f, i) =>
    sprite(
      `run-${f}-s`,
      "profile",
      "neutral",
      { pelvis: RUN_LEGS[i].pelvis, lean: 13, head: { tilt: -6 }, near: { arm: RUN_ARMS[i].near, leg: RUN_LEGS[i].near }, far: { arm: RUN_ARMS[i].far, leg: RUN_LEGS[i].far }, contact: RUN_LEGS[i].contact },
      { side: "near", toward: RUN_ARMS[i].toward, layer: "back" },
    ),
  ),
  sprite("windup-s", "profile", "angry", { pelvis: STAND, lean: -8, head: { tilt: -4 }, near: { arm: arm(-130, -60, "fist"), leg: leg(-16, -26) }, far: { arm: arm(52, 92, "open"), leg: leg(24, 6) }, contact: ground }, { side: "near", toward: -150, layer: "back" }),
  sprite("throw-s", "profile", "happy", { pelvis: STAND, lean: 18, head: { tilt: -8 }, near: { arm: arm(108, 118, "release"), leg: leg(-42, -38, 12) }, far: { arm: arm(-56, -24, "open"), leg: leg(44, 8, -2) }, layers: ["farArm", "farLeg", "nearLeg", "torso", "head", "collar", "nearArm"], contact: ground }),
];

const solo: SpriteSpec[] = [
  sprite("hurt", "front", "hurt", { pelvis: STAND, head: { tilt: -6 }, near: { arm: arm(112, 150, "open"), leg: leg(12, 4) }, far: { arm: arm(104, 146, "open"), leg: leg(12, 4) }, contact: ground }),
  sprite("ko", "front", "dizzy", { pelvis: [0, -8], head: { tilt: 8 }, near: { arm: arm(34, 22, "open"), leg: lift(80, 100, [0.8, 0.86], -78) }, far: { arm: arm(30, 18, "open"), leg: lift(80, 100, [0.8, 0.86], -78) }, contact: { kind: "seat", y: 0 } }, undefined, { stars: true }),
  sprite("cheer", "front", "celebrating", { pelvis: STAND, near: { arm: arm(140, 168, "fist"), leg: leg(8, 2) }, far: { arm: arm(128, 152, "fist"), leg: leg(8, 2) }, contact: ground }, { side: "near", toward: -64, layer: "front" }),
];

export const PAJAMA_SPRITES: SpriteSpec[] = [...frontish("f"), ...frontish("k"), ...side, ...solo];

export const PAJAMA_FACES: Record<HudFace, Expression> = { normal: "neutral", happy: "celebrating", ouch: "hurt", dizzy: "dizzy" };

export type PillowAnchor = { x: number; y: number; angle: number; layer: "front" | "back" };

const r = (n: number) => Math.round(n * 10) / 10;

function grip(model: CharacterModel, pose: Pose, side: Side): V {
  const a = solve(model.body, pose).arms[side];
  return add(a.w, mul(dir(a.dir), GRIP_POINT[0]));
}

export function gripOf(model: CharacterModel, pose: Pose, side: Side): readonly [number, number] {
  const [x, y] = grip(model, pose, side);
  return [r(x), r(y)];
}

export function pillowAnchor(model: CharacterModel, pose: Pose, pillow: PillowSpec): PillowAnchor {
  const [x, y] = add(grip(model, pose, pillow.side), mul(dir(pillow.toward), pillow.reach ?? REACH));
  return { x: r(x), y: r(y), angle: r(pillow.toward - CORNER), layer: pillow.layer };
}
