import { BRUNO } from "../bruno/model";
import { arm, leg, SIT_FLOOR_DAZED } from "../canon/poses";
import { SEAT_DROP } from "../canon/skeleton";
import type { ArmPose, CharacterModel, Expression, Layer, LegPose, Pose, View } from "../canon/types";
import { DECO } from "../deco/model";
import { LINA } from "../lina/model";
import { MILA } from "../mila/model";

export type DerbyKid = "deco" | "lina" | "bruno" | "mila";
export type DerbyFace = "normal" | "strain" | "wow" | "happy" | "panic" | "dizzy" | "smug" | "sad";
export type DerbyArm = "steer" | "up" | "flail" | "grip";
export type DerbyBody = "seat" | "open" | "paddle" | "tuck" | "stand" | "fly" | "tumble" | "cheer";

export const DERBY_KIDS: Record<DerbyKid, CharacterModel> = { deco: DECO, lina: LINA, bruno: BRUNO, mila: MILA };
export const DERBY_OUTFIT: Record<DerbyKid, string> = { deco: "everyday", lina: "everyday", bruno: "school", mila: "everyday" };
export const DERBY_KID_IDS: DerbyKid[] = ["deco", "lina", "bruno", "mila"];
export const DERBY_FACE_IDS: DerbyFace[] = ["normal", "strain", "wow", "happy", "panic", "dizzy", "smug", "sad"];
export const DERBY_ARM_IDS: DerbyArm[] = ["steer", "up", "flail", "grip"];

export const DERBY_FACES: Record<DerbyFace, Expression> = {
  normal: "neutral",
  strain: "grimace",
  wow: "surprised",
  happy: "celebrating",
  panic: "scared",
  dizzy: "dizzy",
  smug: "smug",
  sad: "sad",
};

export const DERBY_HEAD_SCALE = 0.42;
export const RIDER_UNIT = DERBY_HEAD_SCALE / DECO.heads.profile.box.scale;
export const SEAT_HEIGHT = 15;
export const STAND_DROP = 50;

type BodySpec = { view?: View; lean: number; tilt: number; near?: LegPose; nearArm?: ArmPose; far: { arm: ArmPose; leg: LegPose }; drop?: number; contact: "seat" | "stand" | "air" };

const SEAT_LEGS = { near: leg(88, 66, -18), far: leg(84, 62, -16) };
const GRIP_FAR = arm(34, 70, "fist");
const WING_FAR = arm(-100, -96, "open");
const WING_NEAR = arm(96, 100, "open");

export const DERBY_BODIES: Record<DerbyBody, BodySpec> = {
  seat: { lean: -6, tilt: 0, near: SEAT_LEGS.near, far: { arm: GRIP_FAR, leg: SEAT_LEGS.far }, contact: "seat" },
  open: { lean: -6, tilt: 0, near: SEAT_LEGS.near, far: { arm: WING_FAR, leg: SEAT_LEGS.far }, contact: "seat" },
  paddle: { lean: -6, tilt: 0, far: { arm: GRIP_FAR, leg: SEAT_LEGS.far }, contact: "seat" },
  tuck: { lean: 26, tilt: -22, near: leg(100, 52, -10), far: { arm: arm(52, 96, "fist"), leg: leg(96, 50, -10) }, contact: "seat" },
  stand: { lean: -4, tilt: -4, near: leg(10, -8, 0), far: { arm: WING_FAR, leg: leg(-6, -10, 0) }, drop: STAND_DROP, contact: "stand" },
  fly: { lean: 0, tilt: -58, near: leg(-4, -10, 40), far: { arm: arm(-6, 6, "fist"), leg: leg(-12, -14, 44) }, drop: STAND_DROP + 26, contact: "stand" },
  tumble: { lean: -20, tilt: -10, near: leg(60, 20, 10), far: { arm: arm(130, 160, "open"), leg: leg(20, -40, 6) }, contact: "air" },
  cheer: { view: "threeQuarter", lean: -4, tilt: -6, near: leg(86, 58), nearArm: arm(-152, -134, "open"), far: { arm: arm(140, 160, "open"), leg: leg(84, 56) }, contact: "seat" },
};

export const DERBY_ARMS: Partial<Record<DerbyBody, Partial<Record<DerbyArm, ArmPose>>>> = {
  seat: { steer: arm(40, 84, "fist"), grip: arm(24, 54, "fist"), flail: arm(-120, -88, "open") },
  open: { up: WING_NEAR },
  tuck: { steer: arm(78, 116, "fist"), grip: arm(74, 108, "fist"), up: arm(104, 110, "open"), flail: arm(-112, -80, "open") },
  stand: { up: WING_NEAR },
  fly: { up: arm(176, 182, "fist") },
  tumble: { flail: arm(-130, -100, "open") },
};

export const BODY_LAYERS: Layer[] = ["farArm", "farLeg", "nearLeg", "torso"];
export const FRONT_LAYERS: Layer[] = ["collar", "nearArm"];

export type DerbyPart = { key: string; kid: DerbyKid; body: DerbyBody; arm: DerbyArm | null; layers: Layer[] | null; pose: Pose };

export function riderPose(kid: DerbyKid, body: DerbyBody, armPose: DerbyArm | null, reach = 0): Pose {
  const spec = DERBY_BODIES[body];
  const base = (armPose && DERBY_ARMS[body]?.[armPose]) || spec.nearArm || DERBY_ARMS.seat!.steer!;
  const near = reach && "deg" in base ? { ...base, deg: [base.deg[0] + reach, base.deg[1] + reach] as const } : base;
  return {
    id: `derby-${kid}-${body}-${armPose ?? "body"}`,
    label: `Ladeira · ${kid} · ${body}${armPose ? ` · ${armPose}` : ""}`,
    view: spec.view ?? "profile",
    lean: spec.lean,
    pelvis: [0, -62],
    head: { tilt: spec.tilt },
    near: { arm: near, leg: spec.near ?? SEAT_LEGS.near },
    far: spec.far,
    contact: spec.contact === "seat" ? { kind: "seat", y: -SEAT_HEIGHT } : spec.contact === "air" ? { kind: "air", min: 0 } : { kind: "ground" },
    frame: "wide",
  };
}

export function riderShift(body: DerbyBody): number {
  const spec = DERBY_BODIES[body];
  if (spec.contact === "seat") return SEAT_HEIGHT * RIDER_UNIT;
  if (spec.contact === "air") return (62 - SEAT_DROP) * RIDER_UNIT;
  return spec.drop ?? 0;
}

export const bodyKey = (kid: DerbyKid, body: DerbyBody) => (body === "seat" ? `${kid}-body` : `${kid}-body-${body}`);
export const frontKey = (kid: DerbyKid, body: DerbyBody, a: DerbyArm) => (body === "seat" || body === "open" ? `${kid}-arm-${a}` : `${kid}-arm-${a}-${body}`);

const FRONT_BODIES: DerbyBody[] = ["seat", "open", "tuck", "stand", "fly", "tumble"];

export const DERBY_PARTS: DerbyPart[] = DERBY_KID_IDS.flatMap((kid) => [
  ...(["seat", "open", "paddle", "tuck", "stand", "fly", "tumble"] as DerbyBody[]).map((body): DerbyPart => ({
    key: bodyKey(kid, body),
    kid,
    body,
    arm: null,
    layers: body === "paddle" ? BODY_LAYERS.filter((l) => l !== "nearLeg") : BODY_LAYERS,
    pose: riderPose(kid, body, null),
  })),
  ...FRONT_BODIES.flatMap((body) =>
    DERBY_ARM_IDS.filter((a) => DERBY_ARMS[body]?.[a]).map((a): DerbyPart => ({ key: frontKey(kid, body, a), kid, body, arm: a, layers: FRONT_LAYERS, pose: riderPose(kid, body, a) })),
  ),
  { key: `${kid}-cheer`, kid, body: "cheer", arm: "up", layers: null, pose: riderPose(kid, "cheer", "up") },
]);

export const PADDLE_LEG: LegPose = leg(0, 0, -10);

export const DAZED: Pose = { ...SIT_FLOOR_DAZED, id: "derby-dazed", label: "Ladeira · tonto no chão" };

type SceneRider = { kid: DerbyKid; body: DerbyBody; arm: DerbyArm; reach?: number };

const SCENE_RIDERS: SceneRider[] = [
  { kid: "bruno", body: "seat", arm: "grip" },
  { kid: "lina", body: "seat", arm: "steer", reach: -30 },
  { kid: "mila", body: "seat", arm: "steer", reach: 18 },
  { kid: "deco", body: "seat", arm: "steer", reach: -4 },
  { kid: "deco", body: "tuck", arm: "steer" },
  { kid: "deco", body: "tuck", arm: "grip" },
  { kid: "bruno", body: "tuck", arm: "grip" },
];

export const DERBY_SCENES: { kid: DerbyKid; pose: Pose }[] = [
  ...SCENE_RIDERS.map(({ kid, body, arm: a, reach }) => ({ kid, pose: riderPose(kid, body, a, reach) })),
  ...DERBY_KID_IDS.flatMap((kid) => [
    { kid, pose: riderPose(kid, "cheer", "up") },
    { kid, pose: DAZED },
  ]),
];
