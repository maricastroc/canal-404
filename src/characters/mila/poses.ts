import { arm, CELEBRATE, CROUCH, FALL, ground, HOLD_PILLOW, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LEAN_TABLE, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_PROFILE, SIT_THREE_QUARTER, STAND, THROW_RELEASE, THROW_WINDUP, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";

export const PILLOW_TAUNT: Pose = {
  id: "pillow-taunt",
  label: "Provocando com o travesseiro",
  view: "threeQuarter",
  lean: -6,
  pelvis: STAND,
  head: { tilt: 10 },
  near: { arm: { reach: [-20, -66], bend: 1, hand: "hold" }, leg: leg(-3, 0) },
  far: { arm: arm(52, 96, "fist"), leg: leg(20, 8, -6) },
  hold: [{ prop: "pillow", side: "far", angle: -14, tint: "#e6ddff" }],
  layers: ["farLeg", "nearLeg", "hairBack", "torso", "head", "collar", "farArm", "nearArm"],
  contact: ground,
  frame: "wide",
  notes: "Mão na cintura com o cotovelo para fora, peso na perna de trás, cabeça inclinada e o travesseiro pendurado pela ponta no braço estendido para o adversário. O braço de longe passa na frente do corpo. Travesseiro mole pendurado: o aviso de cabo paralelo não se aplica.",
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
  PILLOW_TAUNT,
  LEAN_TABLE,
  THROW_WINDUP,
  THROW_RELEASE,
  POINT,
  CELEBRATE,
  FALL,
  LYING_HAIR,
];
