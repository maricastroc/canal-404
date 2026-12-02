import { CELEBRATE, CROUCH, FALL, HOLD_PILLOW, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, LEAN_TABLE, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, THROW_RELEASE, THROW_WINDUP, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";

export const LYING_HAIR: Pose = { ...LYING, id: "lying", head: { tilt: -2 }, notes: "Com o cabelo comprido, o queixo fica mais encolhido para o cabelo, e não a nuca, encostar no chão." };

export const MILA_POSES: Pose[] = [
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
  HOLD_PILLOW,
  LEAN_TABLE,
  THROW_WINDUP,
  THROW_RELEASE,
  POINT,
  CELEBRATE,
  FALL,
  LYING_HAIR,
];
