import { arm, CELEBRATE, CROUCH, FALL, ground, HOLD_PILLOW, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LEAN_TABLE, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_FLOOR_DAZED, SIT_PROFILE, SIT_THREE_QUARTER, STAND, THROW_RELEASE, THROW_WINDUP, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";
import type { V } from "../canon/vec";

const STANCE_PILLOW: V = [2, -66];

export const PILLOW_STANCE: Pose = {
  id: "pillow-stance",
  label: "Base aberta, travesseiro nas duas mãos",
  view: "front",
  lean: 4,
  pelvis: STAND,
  head: { view: "threeQuarter", tilt: -5 },
  near: { arm: arm(24, 22.5, "hold", { len: [0.93, 0.54], turn: 100 }), leg: leg(45, 24, -8) },
  far: { arm: arm(33.5, 28, "hold", { len: [0.89, 0.3], turn: -106 }), leg: leg(50, 6, -8) },
  items: [{ prop: "pillowHeld", at: STANCE_PILLOW, angle: 6, depth: "grip" }],
  contact: ground,
  frame: "wide",
  notes: "Travesseiro na altura da barriga, com a ponta de trás um pouco mais alta. Os cotovelos abrem só o bastante para os antebraços chegarem às laterais por fora, e as mãos agarram a metade de cima das bordas. O tronco inclina de leve para o adversário, o ombro de trás sobe um pouco e a perna da frente abre mais que a de trás, com os dois pés no chão.",
};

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
  PILLOW_STANCE,
  LEAN_TABLE,
  THROW_WINDUP,
  THROW_RELEASE,
  POINT,
  CELEBRATE,
  SIT_FLOOR_DAZED,
  FALL,
  LYING_HAIR,
];
