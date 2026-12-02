import { arm, CELEBRATE, CROUCH, FALL, ground, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, LEAN_TABLE, leg, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, STAND, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";

export const HOLD_WRENCH: Pose = {
  id: "hold-wrench",
  label: "Com a chave inglesa",
  view: "threeQuarter",
  pelvis: STAND,
  lean: 0,
  near: { arm: arm(-4, 6), leg: leg(-4, 0) },
  far: { arm: arm(14, 30, "grip"), leg: leg(6, 1) },
  hold: [{ prop: "wrench", side: "far", angle: -70 }],
  layers: ["farLeg", "nearLeg", "torso", "head", "collar", "farArm", "nearArm"],
  contact: ground,
  frame: "wide",
  notes: "A chave fica na mão esquerda, em pé ao lado do corpo, como nos sprites da Rua Sem Saída e do Laboratório.",
};

export const HANDS_ON_CHEEKS: Pose = {
  id: "hands-on-cheeks",
  label: "Mãos nas bochechas",
  view: "front",
  pelvis: STAND,
  head: { tilt: 4 },
  near: { arm: { reach: [27, -128], bend: 1, hand: "open" }, leg: leg(6, -2) },
  far: { arm: { reach: [-27, -128], bend: -1, hand: "open" }, leg: leg(6, -2) },
  contact: ground,
  notes: "O susto do Laboratório. Com a cabeça grande, a mão alcança a bochecha, não os óculos: tapar os olhos exige braços mais longos que os do modelo.",
};

export const LINA_POSES: Pose[] = [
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
  HOLD_WRENCH,
  HANDS_ON_CHEEKS,
  LEAN_TABLE,
  POINT,
  CELEBRATE,
  FALL,
  LYING,
];
