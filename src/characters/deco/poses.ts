import { arm, CELEBRATE, CROUCH, FALL, ground, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, STAND, THROW_FOLLOW, THROW_RELEASE, THROW_WINDUP, WALK_PROFILE } from "../canon/poses";

export { THROW_RELEASE, THROW_WINDUP };
import type { Pose } from "../canon/types";



export const ARRIVE: Pose = {
  id: "arrive",
  label: "Chegando com mala e mapa",
  view: "threeQuarter",
  lean: 0,
  pelvis: STAND,
  head: { tilt: 6 },
  near: { arm: { reach: [-30, -70], bend: 1, hand: "grip" }, leg: leg(-4, 0) },
  far: { arm: arm(40, 126, "hold"), leg: leg(6, 1) },
  hold: [{ prop: "map", side: "far", angle: -10 }],
  items: [{ prop: "suitcase", at: [-30, -71] }],
  layers: ["farLeg", "nearLeg", "torso", "head", "collar", "farArm", "nearArm"],
  contact: ground,
  frame: "wide",
};

export const DECO_POSES: Pose[] = [
  IDLE_FRONT,
  IDLE_THREE_QUARTER,
  IDLE_PROFILE,
  IDLE_BACK,
  WALK_PROFILE,
  ...RUN_CYCLE,
  RUN_THREE_QUARTER,
  JUMP,
  CROUCH,
  SIT_PROFILE,
  SIT_THREE_QUARTER,
  THROW_WINDUP,
  THROW_RELEASE,
  THROW_FOLLOW,
  ARRIVE,
  POINT,
  CELEBRATE,
  FALL,
  LYING,
];
