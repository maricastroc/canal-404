import { BIKE, pedalAt, pedalHeight, type BikeSide, type BikeView } from "../canon/bike";
import { arm, CELEBRATE, ground, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, leg, SIT_THREE_QUARTER, STAND, WALK_PROFILE } from "../canon/poses";
import { SEAT_DROP, solve } from "../canon/skeleton";
import type { ArmPose, Expression, Facing, LegPose, Pose, Side, View } from "../canon/types";
import { validatePose, failing } from "../canon/validate";
import { add, dist, mul, rotate, sub, unit, type V } from "../canon/vec";
import { DECO } from "../deco/model";
import { ARRIVE } from "../deco/poses";

export const VACATION_DECO = DECO;
export const VACATION_OUTFIT = "everyday";

export const WALK_FRAME = { x: 0, y: 0, w: 300, h: 224, ground: [150, 212] as const, unit: 0.94 };
export const BIKE_FRAME = { x: 0, y: -36, w: 300, h: 260, ground: [150, 212] as const, unit: 0.94 };
export const PARKED_FRAME = { x: -4, y: 112, w: 160, h: 104, ground: [76, 214] as const, unit: 0.94 };
export const FACE_SIZE = { w: 200, h: 222 };

export type Dir = "f" | "k" | "s";
export type VacationSprite = { key: string; pose: Pose; expression: Expression; bike?: { view: BikeView; crank: number; facing: Facing } };

const DIRS: Dir[] = ["f", "k", "s"];
const STEPS = ["a", "b", "c", "d"] as const;
const CRANKS = [0, 90, 180, 270];

const fore = (a: number, b: number, k: readonly [number, number], hand: ArmPose["hand"] = "relaxed"): ArmPose => ({ deg: [a, b], len: k, hand });
const lift = (a: number, b: number, k: readonly [number, number], foot = 0): LegPose => ({ deg: [a, b], len: k, foot });

const pose = (id: string, view: View, body: Omit<Pose, "id" | "label" | "view">): Pose => ({ id: `vacation-${id}`, label: `Férias · ${id}`, view, ...body });

const STEP_UP = lift(3, 2, [0.72, 0.9], 6);
const STEP_DOWN = leg(3, 1);

function frontWalk(view: "front" | "back", step: number): Pose {
  const sway = [0, 1.5, 0, -1.5][step];
  const swingForward = view === "front" ? fore(8, -12, [0.88, 0.82]) : fore(8, 2, [0.92, 0.9]);
  const swingBack = arm(13, 9);
  const relaxed = arm(9, 4);
  if (step === 0) return pose(`walk-a-${view}`, view, { pelvis: STAND, lean: sway, near: { arm: swingForward, leg: STEP_DOWN }, far: { arm: swingBack, leg: STEP_UP }, contact: ground });
  if (step === 2) return pose(`walk-c-${view}`, view, { pelvis: STAND, lean: sway, near: { arm: swingBack, leg: STEP_UP }, far: { arm: swingForward, leg: STEP_DOWN }, contact: ground });
  return pose(`walk-${STEPS[step]}-${view}`, view, { pelvis: STAND, lean: sway, near: { arm: relaxed, leg: leg(2, 0) }, far: { arm: relaxed, leg: leg(2, 0) }, contact: ground });
}

const PASS = { support: leg(-2, -2), swing: leg(18, -26, 8) };

function sideWalk(step: number): Pose {
  if (step === 0) return { ...WALK_PROFILE, id: "vacation-walk-a-profile", label: "Férias · walk-a-profile" };
  if (step === 2) return pose("walk-c-profile", "profile", { pelvis: STAND, lean: 3, near: { arm: arm(22, 34), leg: leg(-18, -30, 6) }, far: { arm: arm(-22, -6), leg: leg(20, 4, -4) }, contact: ground });
  const nearSwing = step === 3;
  return pose(`walk-${STEPS[step]}-profile`, "profile", {
    pelvis: STAND,
    lean: 3,
    near: { arm: nearSwing ? arm(8, 18) : arm(-6, 6), leg: nearSwing ? PASS.swing : PASS.support },
    far: { arm: nearSwing ? arm(-6, 6) : arm(8, 18), leg: nearSwing ? PASS.support : PASS.swing },
    contact: ground,
  });
}

const ACT: Record<Dir, Pose> = {
  f: pose("act-front", "front", { pelvis: STAND, near: { arm: fore(14, -34, [0.74, 0.7], "open"), leg: leg(3, 0) }, far: { arm: arm(9, 3), leg: leg(3, 0) }, contact: ground }),
  k: pose("act-back", "back", { pelvis: STAND, near: { arm: arm(118, 150, "open"), leg: leg(3, 0) }, far: { arm: arm(9, 3), leg: leg(3, 0) }, contact: ground }),
  s: pose("act-profile", "profile", { pelvis: STAND, lean: 2, near: { arm: arm(80, 92, "open"), leg: leg(4, 0) }, far: { arm: arm(10, 18), leg: leg(-5, -2) }, contact: ground }),
};

const IDLE: Record<Dir, Pose> = {
  f: { ...IDLE_FRONT, id: "vacation-idle-front" },
  k: { ...IDLE_BACK, id: "vacation-idle-back" },
  s: { ...IDLE_PROFILE, id: "vacation-idle-profile" },
};

const WALK: Record<Dir, Pose[]> = {
  f: STEPS.map((_, i) => frontWalk("front", i)),
  k: STEPS.map((_, i) => frontWalk("back", i)),
  s: STEPS.map((_, i) => sideWalk(i)),
};

const CHEER: Pose = { ...CELEBRATE, id: "vacation-cheer", near: { arm: arm(128, 152, "fist"), leg: leg(8, 2) }, far: { arm: arm(128, 152, "fist"), leg: leg(8, 2) } };
const SIT: Pose = { ...SIT_THREE_QUARTER, id: "vacation-sit" };

const RIDE_LEAN = 12;
const SEAT: Pose["contact"] = { kind: "seat", y: BIKE.saddle };
const PELVIS: V = [0, BIKE.saddle - SEAT_DROP];
const toRider = ([x, y]: V): V => [x - BIKE.pelvisX, y];

function footAngle(crank: number) {
  return 10 + 8 * Math.sin((crank * Math.PI) / 180);
}

function degFrom(v: V, facing: Facing) {
  return (Math.atan2(facing * v[0], v[1]) * 180) / Math.PI;
}

function profileLeg(hip: V, crank: number, facing: Facing) {
  const foot = footAngle(crank);
  const pedal = toRider(pedalAt(crank));
  const ankle = sub(add(pedal, [0, -2.4]), rotate([6, 7], foot));
  const { thigh, shin } = DECO.body.leg;
  const d = Math.min(dist(hip, ankle), thigh + shin - 0.05);
  const a = (Math.acos((thigh * thigh + d * d - shin * shin) / (2 * thigh * d)) * 180) / Math.PI;
  const knee = add(hip, mul(rotate(unit(sub(ankle, hip)), -a * facing), thigh));
  const end = add(knee, mul(unit(sub(ankle, knee)), shin));
  return { knee, ankle: end, foot };
}

function legPose(hip: V, knee: V, ankle: V, facing: Facing, foot = 0): LegPose {
  const { thigh, shin } = DECO.body.leg;
  const v1 = sub(knee, hip);
  const v2 = sub(ankle, knee);
  const k1 = Math.min(1, Math.hypot(...v1) / thigh);
  const k2 = Math.min(1, Math.hypot(...v2) / shin);
  return { deg: [degFrom(v1, facing), degFrom(v2, facing)], len: k1 > 0.999 && k2 > 0.999 ? undefined : [k1, k2], foot };
}

function withReach(base: Pose, side: Side, target: V, len?: readonly [number, number]): Pose {
  const options = ([1, -1] as const).map((bend): Pose => ({ ...base, [side]: { ...base[side], arm: { reach: target, bend, hand: "fist", len } } }));
  return options.find((p) => !failing(validatePose(DECO, p)).some((c) => c.message.includes("Cotovelo"))) ?? options[0];
}

const FRONT_GRIP = (sign: number): V => [sign * BIKE.front3.grip, BIKE.front3.gripY];
const FRONT_ARM: readonly [number, number] = [0.76, 0.62];

function profileRide(crank: number): Pose {
  const base: Pose = pose(`ride-profile-${crank}`, "profile", {
    pelvis: PELVIS,
    lean: RIDE_LEAN,
    head: { tilt: -8 },
    near: { arm: arm(40, 80, "fist"), leg: leg(60, 0) },
    far: { arm: arm(40, 80, "fist"), leg: leg(60, 0) },
    contact: SEAT,
    frame: "tall",
  });
  const sk = solve(DECO.body, base);
  const legs = (["near", "far"] as Side[]).map((side) => {
    const c = side === "near" ? crank : crank + 180;
    const hip = sk.legs[side].h;
    const { knee, ankle, foot } = profileLeg(hip, c, 1);
    return legPose(hip, knee, ankle, 1, foot);
  });
  const grip = toRider(BIKE.grip);
  let p: Pose = { ...base, near: { ...base.near, leg: legs[0] }, far: { ...base.far, leg: legs[1] } };
  p = withReach(p, "near", grip);
  p = withReach(p, "far", add(grip, [-1.5, -0.8]));
  return p;
}

function squareRide(view: "front" | "back", crank: number): Pose {
  const base: Pose = pose(`ride-${view}-${crank}`, view, {
    pelvis: PELVIS,
    near: { arm: arm(20, 20, "fist"), leg: leg(0, 0) },
    far: { arm: arm(20, 20, "fist"), leg: leg(0, 0) },
    contact: SEAT,
    frame: "tall",
  });
  const sk = solve(DECO.body, base);
  const side = (s: Side): LegPose => {
    const hip = sk.legs[s].h;
    const sign = Math.sign(hip[0]);
    const c = s === "near" ? crank : crank + 180;
    const flatHip: V = [0, hip[1]];
    const profile = profileLeg(flatHip, c, 1);
    const ankleY = pedalHeight(crank, s as BikeSide) - 2.4 - 7;
    const kneeDrop = Math.max(4, profile.knee[1] - hip[1]);
    const knee: V = [hip[0] + sign * 3.5, hip[1] + kneeDrop];
    const ankle: V = [sign * BIKE.front3.pedal, ankleY];
    const facing = (s === "near" ? 1 : -1) as Facing;
    return legPose(hip, knee, ankle, facing);
  };
  let p: Pose = { ...base, near: { ...base.near, leg: side("near") }, far: { ...base.far, leg: side("far") } };
  p = withReach(p, "near", FRONT_GRIP(1), FRONT_ARM);
  p = withReach(p, "far", FRONT_GRIP(-1), FRONT_ARM);
  return p;
}

export function ridePose(dir: Dir, crank: number): Pose {
  if (dir === "s") return profileRide(crank);
  return squareRide(dir === "f" ? "front" : "back", crank);
}

const BIKE_VIEW: Record<Dir, BikeView> = { f: "front", k: "back", s: "profile" };

export const VACATION_SPRITES: VacationSprite[] = [
  ...DIRS.map((d) => ({ key: `idle-${d}`, pose: IDLE[d], expression: "neutral" as Expression })),
  ...DIRS.map((d) => ({ key: `act-${d}`, pose: ACT[d], expression: "surprised" as Expression })),
  { key: "cheer", pose: CHEER, expression: "celebrating" },
  { key: "sit", pose: SIT, expression: "happy" },
  ...DIRS.flatMap((d) => STEPS.map((s, i) => ({ key: `walk-${s}-${d}`, pose: WALK[d][i], expression: "neutral" as Expression }))),
  ...DIRS.flatMap((d) =>
    ["idle", ...STEPS].map((step, i) => {
      const crank = i === 0 ? 0 : CRANKS[i - 1];
      return { key: `bike-${step}-${d}`, pose: ridePose(d, crank), expression: "neutral" as Expression, bike: { view: BIKE_VIEW[d], crank, facing: 1 as Facing } };
    }),
  ),
];

export const SIDE_KEYS = VACATION_SPRITES.filter((s) => s.key.endsWith("-s")).map((s) => s.key);

export const VACATION_FACES: Record<"normal" | "happy" | "wow", Expression> = { normal: "neutral", happy: "happy", wow: "surprised" };

export const FACE_POSE = IDLE_FRONT;

export function faceView(): readonly [number, number, number, number] {
  const sk = solve(DECO.body, FACE_POSE);
  const art = DECO.heads.front;
  const k = art.box.scale;
  const [ax, ay] = art.box.anchor;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return [r2(sk.head.at[0] - k * ax), r2(sk.head.at[1] - k * ay), r2(FACE_SIZE.w * k), r2(FACE_SIZE.h * k)];
}

const EXPLORE: Pose = pose("explore", "profile", {
  pelvis: STAND,
  lean: 9,
  head: { tilt: -12 },
  near: { arm: arm(58, 96, "open"), leg: leg(-16, -30, 10) },
  far: { arm: arm(-18, 2), leg: leg(18, 6, -4) },
  contact: ground,
});

export const TALK_REACH: V = [44, -107];

const TALK: Pose = pose("talk", "profile", {
  pelvis: STAND,
  lean: 7,
  head: { tilt: -12 },
  near: { arm: { reach: TALK_REACH, bend: 1, hand: "hold" }, leg: leg(6, 2) },
  far: { arm: arm(8, 16), leg: leg(-10, -26, 8) },
  contact: ground,
});

const ARRIVE_COVER: Pose = {
  ...ARRIVE,
  id: "vacation-cover",
  label: "Férias · chegando, consultando o mapa",
  lean: -2,
  head: { tilt: -9 },
  far: { arm: arm(52, 128, "hold"), leg: leg(6, 1) },
  hold: [{ prop: "map", side: "far", angle: -22 }],
};

export type VacationScene = { pose: Pose; expression: Expression };

const spriteScene = (key: string): VacationScene => {
  const s = VACATION_SPRITES.find((v) => v.key === key)!;
  return { pose: s.pose, expression: s.expression };
};

export const VACATION_SCENES = {
  cover: { pose: ARRIVE_COVER, expression: "puzzled" },
  cardExplore: { pose: EXPLORE, expression: "curious" },
  cardTalk: { pose: TALK, expression: "curious" },
  castIntro: { pose: FACE_POSE, expression: "surprised" },
  castWin: spriteScene("cheer"),
} satisfies Record<string, VacationScene>;
