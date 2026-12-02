import { arm, CELEBRATE, CROUCH, FALL, ground, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, STAND, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";

export const THROW_WINDUP: Pose = {
  id: "throw-windup",
  label: "Preparando o arremesso",
  view: "threeQuarter",
  lean: -8,
  pelvis: STAND,
  head: { tilt: -4 },
  near: { arm: arm(-130, -60, "grip"), leg: leg(-16, -26, 0) },
  far: { arm: arm(52, 92, "open"), leg: leg(24, 6, 0) },
  hold: [{ prop: "pillow", side: "near", angle: 37 }],
  contact: ground,
  frame: "wide",
  notes: "Déco é destro: o travesseiro fica na mão direita, armado para trás na altura do ombro, fora da silhueta da cabeça nas duas direções.",
};

export const THROW_RELEASE: Pose = {
  id: "throw-release",
  label: "Arremessando",
  view: "threeQuarter",
  lean: 18,
  pelvis: STAND,
  head: { tilt: -8 },
  near: { arm: arm(108, 118, "release"), leg: leg(-42, -38, 12) },
  far: { arm: arm(-56, -24, "open"), leg: leg(44, 8, -2) },
  layers: ["farArm", "farLeg", "nearLeg", "torso", "head", "collar", "nearArm"],
  contact: ground,
  frame: "wide",
};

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
  ARRIVE,
  POINT,
  CELEBRATE,
  FALL,
  LYING,
];
