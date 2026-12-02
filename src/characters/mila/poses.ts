import { CELEBRATE, CROUCH, FALL, ground, HOLD_PILLOW, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LEAN_TABLE, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, STAND, THROW_RELEASE, THROW_WINDUP, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";
import { add, rotate, type V } from "../canon/vec";

const STANCE_PILLOW: V = [0, -70];
const STANCE_TILT = -14;
const stanceEnd = (x: number): V => add(STANCE_PILLOW, rotate([x, -4], STANCE_TILT));

export const PILLOW_STANCE: Pose = {
  id: "pillow-stance",
  label: "Base aberta, travesseiro nas duas mãos",
  view: "front",
  lean: 3,
  pelvis: STAND,
  head: { view: "threeQuarter", tilt: -6 },
  near: { arm: { reach: stanceEnd(33), bend: -1, hand: "hold" }, leg: leg(50, 14, -8) },
  far: { arm: { reach: stanceEnd(-33), bend: 1, hand: "hold" }, leg: leg(50, 14, -8) },
  items: [{ prop: "pillowWide", at: STANCE_PILLOW, angle: STANCE_TILT, depth: "hands" }],
  contact: ground,
  frame: "wide",
  notes: "Joelhos bem abertos e dobrados, uma mão em cada ponta do travesseiro na altura da barriga, cotovelos para fora e a cabeça virada para o adversário: pronta para o próximo golpe.",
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
  FALL,
  LYING_HAIR,
];
