import type { ArmPose, LegPose, Pose } from "../canon/types";

const STAND: [number, number] = [0, -62];
const ground = { kind: "ground" } as const;

const arm = (a: number, b: number, hand: ArmPose["hand"] = "relaxed", extra: Partial<Extract<ArmPose, { deg: unknown }>> = {}): ArmPose => ({ deg: [a, b], hand, ...extra });
const leg = (a: number, b: number, foot = 0): LegPose => ({ deg: [a, b], foot });

export const IDLE_FRONT: Pose = {
  id: "idle-front",
  label: "Parado · frente",
  view: "front",
  pelvis: STAND,
  near: { arm: arm(9, 3), leg: leg(2, 0) },
  far: { arm: arm(9, 3), leg: leg(2, 0) },
  contact: ground,
};

export const IDLE_THREE_QUARTER: Pose = {
  id: "idle-3q",
  label: "Parado · três quartos",
  view: "threeQuarter",
  pelvis: STAND,
  near: { arm: arm(-8, 4), leg: leg(-3, 0) },
  far: { arm: arm(10, 14), leg: leg(4, 1) },
  contact: ground,
};

export const IDLE_PROFILE: Pose = {
  id: "idle-profile",
  label: "Parado · perfil",
  view: "profile",
  pelvis: STAND,
  near: { arm: arm(-6, 8), leg: leg(3, 0) },
  far: { arm: arm(10, 18), leg: leg(-5, -2) },
  contact: ground,
};

export const IDLE_BACK: Pose = {
  id: "idle-back",
  label: "Parado · costas",
  view: "back",
  pelvis: STAND,
  near: { arm: arm(9, 3), leg: leg(2, 0) },
  far: { arm: arm(9, 3), leg: leg(2, 0) },
  contact: ground,
};

type RunKey = { near: { arm: ArmPose; leg: LegPose }; far: { arm: ArmPose; leg: LegPose }; contact: Pose["contact"]; pelvis: [number, number] };

const RUN_CONTACT = {
  front: leg(32, 12, -8),
  back: leg(-34, -100, 20),
  armBack: arm(-42, 22, "fist"),
  armFront: arm(42, 118, "fist"),
};

const RUN_PASS = {
  support: leg(-10, -16, 0),
  swing: leg(58, -8, 14),
  armBack: arm(-26, 34, "fist"),
  armFront: arm(24, 100, "fist"),
};

const RUN_KEYS: RunKey[] = [
  { pelvis: [0, -58], contact: ground, near: { arm: RUN_CONTACT.armBack, leg: RUN_CONTACT.front }, far: { arm: RUN_CONTACT.armFront, leg: RUN_CONTACT.back } },
  { pelvis: [0, -66], contact: { kind: "air", min: 2 }, near: { arm: RUN_PASS.armFront, leg: RUN_PASS.swing }, far: { arm: RUN_PASS.armBack, leg: RUN_PASS.support } },
  { pelvis: [0, -58], contact: ground, near: { arm: RUN_CONTACT.armFront, leg: RUN_CONTACT.back }, far: { arm: RUN_CONTACT.armBack, leg: RUN_CONTACT.front } },
  { pelvis: [0, -66], contact: { kind: "air", min: 2 }, near: { arm: RUN_PASS.armBack, leg: RUN_PASS.support }, far: { arm: RUN_PASS.armFront, leg: RUN_PASS.swing } },
];

export const RUN_CYCLE: Pose[] = RUN_KEYS.map((k, i) => ({
  id: `run-${"abcd"[i]}`,
  label: `Correndo · quadro ${"ABCD"[i]}`,
  view: "profile",
  lean: 13,
  pelvis: k.pelvis,
  head: { tilt: -6 },
  near: k.near,
  far: k.far,
  contact: k.contact,
}));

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

export const RUN_THREE_QUARTER: Pose = {
  id: "run-3q",
  label: "Correndo · três quartos",
  view: "threeQuarter",
  lean: 10,
  pelvis: [0, -60],
  head: { tilt: -4 },
  near: { arm: arm(-44, 18, "fist"), leg: leg(-30, -96, 18) },
  far: { arm: arm(40, 112, "fist"), leg: leg(34, 10, -6) },
  contact: ground,
};

export const WALK_PROFILE: Pose = {
  id: "walk",
  label: "Andando · perfil",
  view: "profile",
  lean: 3,
  pelvis: STAND,
  near: { arm: arm(-22, -6), leg: leg(20, 4, -4) },
  far: { arm: arm(22, 34), leg: leg(-18, -30, 6) },
  contact: ground,
};

export const JUMP: Pose = {
  id: "jump",
  label: "Pulando",
  view: "profile",
  lean: 6,
  pelvis: [0, -64],
  head: { tilt: -10 },
  near: { arm: arm(66, 108, "open"), leg: leg(74, -12, 16) },
  far: { arm: arm(150, 172, "open"), leg: leg(22, -60, 24) },
  contact: { kind: "air", min: 6 },
};

export const CROUCH: Pose = {
  id: "crouch",
  label: "Abaixado",
  view: "profile",
  lean: 34,
  pelvis: STAND,
  head: { tilt: -22 },
  near: { arm: arm(28, 92, "relaxed"), leg: leg(98, -28, 0) },
  far: { arm: arm(20, 84, "relaxed"), leg: leg(90, -34, 0) },
  contact: ground,
};

export const SIT_PROFILE: Pose = {
  id: "sit",
  label: "Sentado · perfil",
  view: "profile",
  lean: -2,
  pelvis: [0, -32],
  near: { arm: arm(18, 62, "relaxed"), leg: leg(82, 0, 0) },
  far: { arm: arm(12, 56, "relaxed"), leg: leg(84, 4, 0) },
  contact: { kind: "seat", y: -28 },
  notes: "Assento canônico a 28 u do chão: coxa quase horizontal, canela vertical, pés no chão.",
};

export const SIT_THREE_QUARTER: Pose = {
  id: "sit-3q",
  label: "Sentado · três quartos",
  view: "threeQuarter",
  lean: 4,
  pelvis: [0, -30],
  near: { arm: arm(30, 74, "relaxed"), leg: leg(84, 6, 0) },
  far: { arm: arm(22, 70, "relaxed"), leg: leg(82, 4, 0) },
  contact: { kind: "seat", y: -28 },
};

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

export const POINT: Pose = {
  id: "point",
  label: "Apontando",
  view: "threeQuarter",
  pelvis: STAND,
  lean: 3,
  near: { arm: arm(-6, 8), leg: leg(-4, 0) },
  far: { arm: arm(96, 104, "point"), leg: leg(6, 1) },
  layers: ["farLeg", "nearLeg", "torso", "head", "collar", "farArm", "nearArm"],
  contact: ground,
};

export const CELEBRATE: Pose = {
  id: "celebrate",
  label: "Comemorando",
  view: "front",
  pelvis: STAND,
  near: { arm: arm(128, 152, "fist"), leg: leg(8, 2) },
  far: { arm: arm(128, 152, "fist"), leg: leg(8, 2) },
  contact: ground,
};

export const FALL: Pose = {
  id: "fall",
  label: "Caindo",
  view: "profile",
  lean: -24,
  pelvis: [10, -63],
  head: { tilt: -8 },
  near: { arm: arm(84, 124, "open"), leg: leg(60, 30, 10) },
  far: { arm: arm(140, 168, "open"), leg: leg(20, -30, 6) },
  contact: { kind: "air", min: 4 },
};

export const LYING: Pose = {
  id: "lying",
  label: "Deitado",
  view: "profile",
  lean: -90,
  pelvis: [10, -13],
  head: { tilt: -29 },
  near: { arm: arm(86, 92, "relaxed"), leg: leg(84, 82, -90) },
  far: { arm: arm(82, 88, "relaxed"), leg: leg(90, 86, -90) },
  contact: { kind: "lying", y: 0 },
  frame: "low",
};

export const JUMP_SWORD: Pose = {
  ...JUMP,
  id: "jump-sword",
  label: "Pulando com espada",
  near: { arm: arm(40, 64, "grip"), leg: JUMP.near.leg },
  far: { arm: arm(150, 172, "open"), leg: JUMP.far.leg },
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

export const SIT_IN_BED: Pose = {
  id: "sit-in-bed",
  label: "Sentado na cama, pernas esticadas",
  view: "threeQuarter",
  lean: -10,
  pelvis: [0, -8],
  head: { tilt: -16 },
  near: { arm: arm(66, 136, "open"), leg: leg(88, 92, -78) },
  far: { arm: arm(66, 178, "open"), leg: leg(86, 90, -80) },
  contact: { kind: "seat", y: 0 },
  frame: "wide",
  notes: "Assento = topo do colchão. As pernas continuam sob a coberta (use o raio-x).",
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
  FALL,
  LYING,
];
