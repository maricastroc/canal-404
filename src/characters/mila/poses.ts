import { CELEBRATE, CROUCH, FALL, ground, HOLD_PILLOW, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LEAN_TABLE, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, STAND, THROW_RELEASE, THROW_WINDUP, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";
import { add, type V } from "../canon/vec";

const STANCE_PILLOW: V = [2, -60];
const stanceGrip = (x: number): V => add(STANCE_PILLOW, [x, 2.4]);

export const PILLOW_STANCE: Pose = {
  id: "pillow-stance",
  label: "Base aberta, travesseiro nas duas mãos",
  view: "front",
  lean: 3,
  pelvis: STAND,
  head: { view: "threeQuarter", tilt: -6 },
  near: { arm: { reach: stanceGrip(36.7), bend: 1, len: [1, 0.69], hand: "hold", turn: 70 }, leg: leg(50, 14, -8) },
  far: { arm: { reach: stanceGrip(-36.7), bend: -1, len: [1, 0.79], hand: "hold", turn: -70 }, leg: leg(50, 14, -8) },
  items: [{ prop: "pillowHeld", at: STANCE_PILLOW, depth: "grip" }],
  contact: ground,
  frame: "wide",
  notes: "Joelhos abertos e dobrados, travesseiro na frente da cintura. Os braços descem rentes ao corpo, os antebraços abrem até as laterais do travesseiro e as mãos apertam as bordas por fora, com os dedos sobre o tecido. A cabeça fica virada para o adversário.",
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
