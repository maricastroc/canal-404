import { arm, CELEBRATE, CROUCH, FALL, ground, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, leg, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_IN_BED, SIT_FLOOR_DAZED, SIT_PROFILE, SIT_THREE_QUARTER, STAND, WALK_PROFILE } from "../canon/poses";
import type { Pose } from "../canon/types";

export { CELEBRATE, CROUCH, FALL, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, JUMP, LYING, POINT, RUN_CYCLE, RUN_THREE_QUARTER, SIT_IN_BED, SIT_PROFILE, SIT_THREE_QUARTER, WALK_PROFILE };

const SWORD_ARM = [arm(26, 66, "grip"), arm(30, 70, "grip"), arm(24, 62, "grip"), arm(30, 68, "grip")];

const SWORD_FAR = [arm(-34, 12, "fist"), arm(-22, 30, "fist"), arm(-34, 12, "fist"), arm(-22, 30, "fist")];

export const RUN_SWORD_CYCLE: Pose[] = RUN_CYCLE.map((p, i) => ({
  ...p,
  id: `run-sword-${"abcd"[i]}`,
  label: `Correndo com espada · quadro ${"ABCD"[i]}`,
  near: { ...p.near, arm: SWORD_ARM[i] },
  far: { ...p.far, arm: SWORD_FAR[i] },
  hold: [{ prop: "sword", side: "near", angle: -38 + (i % 2) * 4 }],
  frame: "wide",
}));

export const HOLD_SWORD: Pose = {
  id: "hold-sword",
  label: "Segurando a espada",
  view: "threeQuarter",
  pelvis: STAND,
  lean: 2,
  near: { arm: arm(30, 72, "grip"), leg: leg(-6, 0) },
  far: { arm: arm(8, 10, "relaxed"), leg: leg(8, 2) },
  hold: [{ prop: "sword", side: "near", angle: -50 }],
  contact: ground,
  frame: "wide",
  notes: "Bruno é destro: a espada fica sempre na mão direita (lado de perto quando ele olha para a direita).",
};

export const ATTACK: Pose = {
  id: "attack",
  label: "Atacando",
  view: "profile",
  lean: 16,
  pelvis: STAND,
  head: { tilt: -4 },
  near: { arm: arm(70, 74, "grip"), leg: leg(36, 4, -4) },
  far: { arm: arm(-30, 20, "fist"), leg: leg(-28, -40, 8) },
  hold: [{ prop: "sword", side: "near", angle: -38 }],
  contact: ground,
  frame: "wide",
};

export const HOLD_NOTEBOOK: Pose = {
  id: "hold-notebook",
  label: "Segurando o caderno",
  view: "front",
  pelvis: STAND,
  near: { arm: arm(12, -98, "hold"), leg: leg(2, 0) },
  far: { arm: arm(6, 2), leg: leg(2, 0) },
  hold: [{ prop: "notebook", side: "near", angle: 180 }],
  contact: ground,
};

export const JUMP_SWORD: Pose = {
  ...JUMP,
  id: "jump-sword",
  label: "Pulando com espada",
  near: { arm: arm(40, 64, "grip"), leg: JUMP.near.leg },
  far: { arm: arm(-64, -28, "open"), leg: JUMP.far.leg },
  hold: [{ prop: "sword", side: "near", angle: -50 }],
  frame: "wide",
};

export const CHARGE_THREE_QUARTER: Pose = {
  id: "charge-3q",
  label: "Investida com espada · três quartos",
  view: "threeQuarter",
  lean: 14,
  pelvis: [0, -60],
  head: { tilt: -6 },
  near: { arm: arm(72, 82, "grip"), leg: leg(-30, -96, 18) },
  far: { arm: arm(-36, 14, "fist"), leg: leg(36, 10, -6) },
  hold: [{ prop: "sword", side: "near", angle: -56 }],
  contact: ground,
  frame: "wide",
};

export const BRUNO_POSES: Pose[] = [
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
  HOLD_SWORD,
  ...RUN_SWORD_CYCLE,
  ATTACK,
  JUMP_SWORD,
  CHARGE_THREE_QUARTER,
  SIT_IN_BED,
  HOLD_NOTEBOOK,
  POINT,
  CELEBRATE,
  SIT_FLOOR_DAZED,
  FALL,
  LYING,
];
