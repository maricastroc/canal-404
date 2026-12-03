import type { ArmPose, LegPose, Pose } from "./types";
import { add, rotate, type V } from "./vec";

export const STAND: [number, number] = [0, -62];

export const ground = { kind: "ground" } as const;

export const arm = (a: number, b: number, hand: ArmPose["hand"] = "relaxed", extra: Partial<Extract<ArmPose, { deg: unknown }>> = {}): ArmPose => ({ deg: [a, b], hand, ...extra });

export const leg = (a: number, b: number, foot = 0): LegPose => ({ deg: [a, b], foot });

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
  pelvis: [0, -13],
  head: { tilt: -29 },
  near: { arm: arm(86, 92, "relaxed"), leg: leg(84, 82, -90) },
  far: { arm: arm(82, 88, "relaxed"), leg: leg(90, 86, -90) },
  contact: { kind: "lying", y: 0 },
  frame: "low",
};

export const SIT_IN_BED: Pose = {
  id: "sit-in-bed",
  label: "Sentado na cama, pernas esticadas",
  view: "threeQuarter",
  lean: -10,
  pelvis: [0, -8],
  head: { tilt: -16 },
  near: { arm: arm(66, 136, "open"), leg: leg(88, 95, -78) },
  far: { arm: arm(66, 178, "open"), leg: leg(86, 93, -80) },
  contact: { kind: "seat", y: 0 },
  frame: "wide",
  notes: "Assento = topo do colchão. As pernas continuam sob a coberta (use o raio-x).",
};

export const SIT_FLOOR_DAZED: Pose = {
  id: "sit-floor-dazed",
  label: "Sentado no chão, tonto",
  view: "threeQuarter",
  lean: -14,
  pelvis: [0, -8],
  head: { tilt: 12 },
  near: { arm: arm(-22, -20, "open", { turn: 40 }), leg: leg(88, 93, -82) },
  far: { arm: arm(-6, 8, "open"), leg: leg(85, 91, -82) },
  contact: { kind: "seat", y: 0 },
  frame: "wide",
  notes: "Caiu sentado: quadril no chão, pernas esticadas para a frente com os calcanhares apoiados, uma mão espalmada no chão atrás do quadril segurando o tronco inclinado para trás, cabeça tombada para o lado.",
};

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
  notes: "Travesseiro na mão direita, armado para trás na altura do ombro, fora da silhueta da cabeça nas duas direções.",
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

export const THROW_FOLLOW: Pose = {
  id: "throw-follow",
  label: "Arremesso com continuação",
  view: "threeQuarter",
  lean: 24,
  pelvis: STAND,
  head: { tilt: -14 },
  near: { arm: arm(100, 106, "release"), leg: leg(-50, -76, 28) },
  far: { arm: arm(-112, -80, "open"), leg: leg(54, 16, -6) },
  layers: ["farArm", "farLeg", "nearLeg", "torso", "head", "collar", "nearArm"],
  contact: ground,
  frame: "wide",
  notes: "Logo depois de soltar: corpo projetado, braço do arremesso esticado para o alvo abaixo do queixo, braço de trás para cima como contrapeso e o pé de trás na ponta.",
};

const PILLOW_AT: V = [0, -80];
const PILLOW_TILT = -16;
const pillowEnd = (x: number): V => add(PILLOW_AT, rotate([x, -4], PILLOW_TILT));

export const HOLD_PILLOW: Pose = {
  id: "hold-pillow",
  label: "Travesseiro com as duas mãos",
  view: "front",
  pelvis: STAND,
  head: { tilt: -4 },
  near: { arm: { reach: pillowEnd(33), bend: -1, hand: "hold" }, leg: leg(20, -6) },
  far: { arm: { reach: pillowEnd(-33), bend: 1, hand: "hold" }, leg: leg(20, -6) },
  items: [{ prop: "pillowWide", at: PILLOW_AT, angle: PILLOW_TILT, depth: "hands" }],
  contact: ground,
  notes: "Uma mão em cada ponta, por cima do tecido, cotovelos para fora, joelhos abertos e dobrados prontos para o golpe.",
};

export const LEAN_TABLE: Pose = {
  id: "lean-table",
  label: "Mãos na beirada da mesa",
  view: "front",
  pelvis: STAND,
  lean: 0,
  near: { arm: { reach: [24, -64], bend: -1, hand: "hold" }, leg: leg(3, 0) },
  far: { arm: { reach: [-26, -64], bend: 1, hand: "hold" }, leg: leg(3, 0) },
  contact: ground,
  notes: "A beirada da mesa fica na altura do quadril (64 u).",
};
