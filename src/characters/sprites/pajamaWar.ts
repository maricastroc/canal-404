import type { KidId, Pose as SpriteKey } from "@/games/pajama-war/config";
import { BRUNO } from "../bruno/model";
import { arm, ground, leg, STAND, THROW_FOLLOW } from "../canon/poses";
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
const PILLOW_CORNER: V = [42, 24];
const CORNER = (Math.atan2(PILLOW_CORNER[1], PILLOW_CORNER[0]) * 180) / Math.PI;
const REACH = Math.hypot(...PILLOW_CORNER) * (PILLOW_SIZE.w / 104) - 2;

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

const bodyOf = ({ pelvis, lean, head, near, far, layers, contact }: Pose): Omit<Pose, "id" | "label" | "view"> => ({ pelvis, lean, head, near, far, layers, contact });

const frontish = (dir: "f" | "k"): SpriteSpec[] => {
  const view = dir === "f" ? "front" : "back";
  const layer = dir === "f" ? "front" : "back";
  const pump = fore(16, -116, [0.68, 0.85]);
  const knee = lift(-6, 2, [0.42, 0.9], 10);
  return [
    sprite(`idle-${dir}`, view, "neutral", { pelvis: STAND, near: { arm: arm(16, 8, "fist"), leg: leg(6, 0) }, far: { arm: arm(10, 4), leg: leg(6, 0) }, contact: ground }, { side: "near", toward: 74, layer }),
    sprite(`run-a-${dir}`, view, "neutral", { pelvis: [0, -56], lean: -4, head: { tilt: 3 }, near: { arm: arm(26, 22, "fist"), leg: leg(9, 2) }, far: { arm: pump, leg: knee }, contact: ground }, { side: "near", toward: 64, layer }),
    sprite(`run-b-${dir}`, view, "neutral", { pelvis: [0, -66], near: { arm: arm(18, 10, "fist"), leg: lift(3, -8, [0.8, 1]) }, far: { arm: fore(14, 36, [0.85, 0.9]), leg: lift(4, 8, [0.86, 0.96]) }, contact: air }, { side: "near", toward: 78, layer }),
    sprite(`run-c-${dir}`, view, "neutral", { pelvis: [0, -56], lean: 4, head: { tilt: -3 }, near: { arm: dir === "f" ? fore(12, -44, [0.72, 0.88]) : arm(24, 18, "fist"), leg: knee }, far: { arm: arm(26, 22, "fist"), leg: leg(9, 2) }, contact: ground }, { side: "near", toward: dir === "f" ? 100 : 80, layer }),
    sprite(`run-d-${dir}`, view, "neutral", { pelvis: [0, -66], near: { arm: arm(14, 2, "fist"), leg: lift(4, 8, [0.86, 0.96]) }, far: { arm: fore(14, 36, [0.85, 0.9]), leg: lift(3, -8, [0.8, 1]) }, contact: air }, { side: "near", toward: 86, layer }),
    sprite(`windup-${dir}`, view, "angry", { pelvis: STAND, lean: -5, head: { tilt: -8 }, near: { arm: arm(124, 172, "fist"), leg: leg(14, 6) }, far: { arm: arm(52, 84, "open"), leg: leg(14, 6) }, contact: ground }, { side: "near", toward: dir === "f" ? -64 : -100, layer: dir === "f" ? "back" : "front" }),
    sprite(`throw-${dir}`, view, "happy", { pelvis: STAND, lean: 5, head: { tilt: 6 }, near: { arm: dir === "f" ? fore(-12, -36, [0.95, 1], "release") : fore(150, 166, [0.82, 0.72], "release"), leg: leg(10, 2) }, far: { arm: arm(58, 96, "open"), leg: lift(12, 26, [0.9, 0.92], 6) }, contact: ground }),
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
      { pelvis: RUN_LEGS[i].pelvis, lean: 15, head: { tilt: -6 }, near: { arm: RUN_ARMS[i].near, leg: RUN_LEGS[i].near }, far: { arm: RUN_ARMS[i].far, leg: RUN_LEGS[i].far }, contact: RUN_LEGS[i].contact },
      { side: "near", toward: RUN_ARMS[i].toward, layer: "back" },
    ),
  ),
  sprite("windup-s", "profile", "angry", { pelvis: STAND, lean: -14, head: { tilt: -2 }, near: { arm: arm(-142, -84, "fist"), leg: leg(-22, -44, 6) }, far: { arm: arm(82, 94, "open"), leg: leg(32, 10, -2) }, contact: ground }, { side: "near", toward: -158, layer: "back" }),
  sprite("throw-s", "profile", "happy", bodyOf(THROW_FOLLOW)),
];

const solo: SpriteSpec[] = [
  sprite("hurt", "front", "hurt", { pelvis: STAND, lean: -7, head: { tilt: -14 }, near: { arm: arm(126, 168, "open"), leg: leg(14, 2) }, far: { arm: arm(98, 132, "open"), leg: lift(10, -24, [0.84, 0.92], 8) }, contact: ground }),
  sprite("ko", "front", "dizzy", { pelvis: [0, -8], lean: 6, head: { tilt: 16 }, near: { arm: arm(34, 22, "open"), leg: lift(80, 100, [0.8, 0.86], -78) }, far: { arm: arm(14, -6, "relaxed"), leg: lift(80, 106, [0.8, 0.86], -78) }, contact: { kind: "seat", y: 0 } }, undefined, { stars: true }),
  sprite("cheer", "front", "celebrating", { pelvis: STAND, head: { tilt: -6 }, near: { arm: arm(140, 168, "fist"), leg: leg(8, 2) }, far: { arm: arm(132, 158, "fist"), leg: lift(20, -64, [0.9, 1], 10) }, contact: ground }, { side: "near", toward: -64, layer: "front" }),
];

export const PAJAMA_SPRITES: SpriteSpec[] = [...frontish("f"), ...frontish("k"), ...side, ...solo];

export const PAJAMA_REACTIONS: Record<KidId, SpriteSpec> = {
  deco: sprite("react", "front", "smug", { pelvis: STAND, lean: -3, head: { tilt: -4 }, near: { arm: arm(96, 166, "fist"), leg: leg(10, 2) }, far: { arm: arm(14, 6, "relaxed"), leg: leg(10, 2) }, contact: ground }),
  bruno: sprite("react", "front", "smug", { pelvis: STAND, head: { tilt: -4 }, near: { arm: { reach: [4, -150], bend: -1, hand: "point" }, leg: leg(6, 2) }, far: { arm: arm(34, -24, "fist"), leg: leg(6, 2) }, contact: ground }),
  mila: sprite("react", "front", "tired", { pelvis: STAND, head: { tilt: 10 }, near: { arm: arm(26, 104, "open"), leg: leg(6, 2) }, far: { arm: arm(26, 104, "open"), leg: leg(6, 2) }, contact: ground }),
};

export const PAJAMA_SLEEP: SpriteSpec = sprite("sleep", "front", "asleep", {
  pelvis: [0, -8],
  lean: 5,
  head: { tilt: 22 },
  near: { arm: arm(20, 8, "relaxed"), leg: lift(80, 100, [0.8, 0.86], -78) },
  far: { arm: arm(14, -6, "relaxed"), leg: lift(80, 106, [0.8, 0.86], -78) },
  contact: { kind: "seat", y: 0 },
});

export const PAJAMA_HUSH: Record<KidId, SpriteSpec> = {
  deco: sprite("hush", "front", "sneaky", { pelvis: STAND, lean: 4, head: { tilt: 8 }, near: { arm: { reach: [6, -129], bend: -1, hand: "point" }, leg: leg(10, 2) }, far: { arm: arm(48, 84, "open"), leg: leg(10, 2) }, contact: ground }),
  bruno: sprite("hush", "front", "surprised", { pelvis: STAND, lean: 3, head: { tilt: 5 }, near: { arm: { reach: [6, -129], bend: -1, hand: "point" }, leg: leg(6, 2) }, far: { arm: arm(44, 80, "open"), leg: leg(6, 2) }, contact: ground }),
  mila: sprite("hush", "front", "suspicious", { pelvis: STAND, head: { tilt: 6 }, near: { arm: { reach: [6, -129], bend: -1, hand: "point" }, leg: leg(6, 2) }, far: { arm: arm(14, 4, "relaxed"), leg: leg(6, 2) }, contact: ground }),
};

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
