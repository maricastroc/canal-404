import { BRUNO } from "../bruno/model";
import { CHARGE_THREE_QUARTER, JUMP_SWORD, RUN_SWORD_CYCLE } from "../bruno/poses";
import { arm, ground, leg, STAND } from "../canon/poses";
import { solve } from "../canon/skeleton";
import type { ArmPose, CharacterModel, Expression, Hold, LegPose, Pose } from "../canon/types";
import { add, rotate, type V } from "../canon/vec";
import { DECO } from "../deco/model";
import { LINA } from "../lina/model";
import { MILA } from "../mila/model";

export type RecessKid = "bruno" | "deco" | "lina" | "mila";
export type RecessSprite = { key: string; kid: RecessKid; pose: Pose; expression: Expression };

export const RECESS_KIDS: Record<RecessKid, CharacterModel> = { bruno: BRUNO, deco: DECO, lina: LINA, mila: MILA };
export const RECESS_OUTFIT: Record<RecessKid, string> = { bruno: "school", deco: "everyday", lina: "everyday", mila: "everyday" };

export const HERO_FRAME = { w: 300, h: 214, ground: [150, 206] as const, unit: 0.955 };
export const KID_FRAME = { x: -75, y: -222, w: 150, h: 224 };
export const KID_HAND_POINTS = { raised: [45, -132], kite: [44, -127], rope: [45, -132] } as const;

const sword = (angle: number): Hold[] => [{ prop: "sword", side: "near", angle }];
const air = (min: number) => ({ kind: "air", min }) as const;

const hero = (id: string, body: Omit<Pose, "id" | "label" | "view" | "contact"> & Partial<Pick<Pose, "view" | "contact">>): Pose => ({
  id: `recess-${id}`,
  label: `Recreio · ${id}`,
  view: "profile",
  contact: ground,
  frame: "wide",
  ...body,
});

const IDLE = hero("idle", {
  pelvis: STAND,
  lean: 2,
  near: { arm: arm(18, 74, "grip"), leg: leg(6, -2) },
  far: { arm: arm(10, 30, "fist"), leg: leg(-8, -4) },
  hold: sword(-52),
});

const RUN = RUN_SWORD_CYCLE.map((p, i) => ({ ...p, id: `recess-run-${"abcd"[i]}` }));

const JUMP = { ...JUMP_SWORD, id: "recess-jump" };

const FALL = hero("fall", {
  pelvis: [0, -63],
  lean: -4,
  head: { tilt: -6 },
  near: { arm: arm(40, 62, "grip"), leg: leg(38, 2, 10) },
  far: { arm: arm(-112, -100, "open"), leg: leg(-14, -52, 14) },
  hold: sword(-44),
  contact: air(4),
});

const WINDUP = hero("attack-a", {
  pelvis: STAND,
  lean: -6,
  head: { tilt: -2 },
  near: { arm: arm(-80, -70, "grip"), leg: leg(22, 4, -2) },
  far: { arm: arm(50, 80, "fist"), leg: leg(-18, -22, 6) },
  hold: sword(-115),
});

const STRIKE = hero("attack-b", {
  pelvis: STAND,
  lean: 6,
  head: { tilt: -4 },
  near: { arm: arm(60, 70, "grip"), leg: leg(40, 6, -4) },
  far: { arm: arm(-44, -14, "fist"), leg: leg(-32, -40, 12) },
  hold: sword(-32),
});

const FOLLOW = hero("attack-c", {
  pelvis: STAND,
  lean: 14,
  head: { tilt: -2 },
  near: { arm: arm(46, 100, "grip"), leg: leg(46, 10, -6) },
  far: { arm: arm(-40, -6, "fist"), leg: leg(-34, -46, 14) },
  hold: sword(44),
});

const HURT = hero("hurt", {
  pelvis: STAND,
  lean: -14,
  head: { tilt: -12 },
  near: { arm: arm(-40, -24, "grip"), leg: leg(36, 18, -10) },
  far: { arm: arm(60, 84, "open"), leg: leg(-4, -2) },
  hold: sword(-148),
});

const CHEER = hero("cheer", {
  view: "front",
  pelvis: STAND,
  head: { tilt: -4 },
  near: { arm: arm(128, 152, "fist"), leg: leg(8, 2) },
  far: { arm: arm(114, 166, "grip"), leg: { deg: [20, -64], len: [0.9, 1], foot: 10 } as LegPose },
  hold: [{ prop: "sword", side: "far", angle: -158 }],
});

export const HERO_SPRITES: RecessSprite[] = [
  { key: "idle", kid: "bruno", expression: "neutral", pose: IDLE },
  ...RUN.map((pose, i) => ({ key: `run-${"abcd"[i]}`, kid: "bruno" as const, expression: "neutral" as const, pose })),
  { key: "jump", kid: "bruno", expression: "happy", pose: JUMP },
  { key: "fall", kid: "bruno", expression: "surprised", pose: FALL },
  { key: "attack-a", kid: "bruno", expression: "angry", pose: WINDUP },
  { key: "attack-b", kid: "bruno", expression: "angry", pose: STRIKE },
  { key: "attack-c", kid: "bruno", expression: "angry", pose: FOLLOW },
  { key: "hurt", kid: "bruno", expression: "hurt", pose: HURT },
  { key: "cheer", kid: "bruno", expression: "celebrating", pose: CHEER },
];

const front = (id: string, body: Omit<Pose, "id" | "label" | "view" | "contact"> & Partial<Pick<Pose, "contact">>): Pose => ({
  id: `recess-${id}`,
  label: `Recreio · ${id}`,
  view: "front",
  contact: ground,
  ...body,
});

const STANCE = leg(5, 0);
const UP = arm(132, 156, "fist");
const raised = (x: number, y: number, bend: 1 | -1, hand: ArmPose["hand"] = "fist"): ArmPose => ({ reach: [x, y], bend, hand });

const cheer = (id: string): Pose => front(`${id}-a`, { pelvis: STAND, head: { tilt: -4 }, near: { arm: UP, leg: STANCE }, far: { arm: UP, leg: STANCE } });
const pump = (id: string, [x, y]: readonly [number, number], hand: ArmPose["hand"] = "fist"): Pose =>
  front(`${id}-b`, { pelvis: STAND, head: { tilt: 3 }, near: { arm: raised(x, y, 1, hand), leg: STANCE }, far: { arm: arm(10, 4), leg: STANCE } });

const rope = (id: string, side: "near" | "far", flick: number): Pose => {
  const [x, y] = KID_HAND_POINTS.rope;
  const hand = raised(side === "near" ? x : -x, y, side === "near" ? 1 : -1, "grip");
  const free = arm(14 + flick * 6, 10 + flick * 30, "relaxed");
  return front(`${id}`, {
    pelvis: STAND,
    head: { tilt: side === "near" ? 4 : -4 },
    near: { arm: side === "near" ? hand : free, leg: leg(6 + flick * 2, 0) },
    far: { arm: side === "near" ? free : hand, leg: leg(6 + flick * 2, 0) },
  });
};

const BRUNO_UP = front("bruno-up", { pelvis: STAND, near: { arm: arm(132, 154, "open"), leg: leg(3, 0, 14) }, far: { arm: arm(132, 154, "open"), leg: leg(3, 0, 14) } });
const BRUNO_STAR = front("bruno-star", { pelvis: STAND, near: { arm: arm(114, 136, "open"), leg: leg(26, 28, 12) }, far: { arm: arm(114, 136, "open"), leg: leg(26, 28, 12) } });
const BRUNO_SQUAT = front("bruno-squat", { pelvis: STAND, near: { arm: arm(52, 128, "open"), leg: leg(44, -14) }, far: { arm: arm(52, 128, "open"), leg: leg(44, -14) } });

export const KID_SPRITES: RecessSprite[] = [
  { key: "deco-a", kid: "deco", expression: "celebrating", pose: cheer("deco") },
  { key: "deco-b", kid: "deco", expression: "happy", pose: pump("deco", KID_HAND_POINTS.raised) },
  { key: "lina-a", kid: "lina", expression: "celebrating", pose: cheer("lina") },
  { key: "lina-b", kid: "lina", expression: "happy", pose: pump("lina", KID_HAND_POINTS.raised, "grip") },
  { key: "mila-a", kid: "mila", expression: "celebrating", pose: cheer("mila") },
  { key: "mila-b", kid: "mila", expression: "neutral", pose: pump("mila", KID_HAND_POINTS.kite, "grip") },
  { key: "lina-rope-a", kid: "lina", expression: "happy", pose: rope("lina-rope-a", "near", 0) },
  { key: "lina-rope-b", kid: "lina", expression: "celebrating", pose: rope("lina-rope-b", "near", 1) },
  { key: "mila-rope-a", kid: "mila", expression: "neutral", pose: rope("mila-rope-a", "far", 0) },
  { key: "mila-rope-b", kid: "mila", expression: "happy", pose: rope("mila-rope-b", "far", 1) },
  { key: "bruno-up", kid: "bruno", expression: "happy", pose: BRUNO_UP },
  { key: "bruno-star", kid: "bruno", expression: "celebrating", pose: BRUNO_STAR },
  { key: "bruno-squat", kid: "bruno", expression: "happy", pose: BRUNO_SQUAT },
];

export type RecessScene = { kid: RecessKid; pose: Pose; expression: Expression };

const sprite = (key: string): RecessScene => {
  const spec = HERO_SPRITES.find((s) => s.key === key)!;
  return { kid: spec.kid, pose: spec.pose, expression: spec.expression };
};

const SWORD_TIP = 109;

export function swordTip({ kid, pose }: RecessScene): V {
  const hold = pose.hold?.find((h) => h.prop === "sword");
  if (!hold) return [0, 0];
  const sk = solve(RECESS_KIDS[kid].body, pose);
  const angle = sk.facing === 1 ? hold.angle : 180 - hold.angle;
  return add(sk.arms[hold.side].grip, rotate([SWORD_TIP, 0], angle));
}

const THRUST = hero("card-thrust", {
  pelvis: STAND,
  lean: 10,
  head: { tilt: -4 },
  near: { arm: arm(44, 52, "grip"), leg: leg(40, 6, -4) },
  far: { arm: arm(-44, -14, "fist"), leg: leg(-32, -40, 12) },
  hold: sword(-14),
});

const VICTORY = front("cast-win", {
  pelvis: [0, -62],
  frame: "wide",
  head: { tilt: -4 },
  near: { arm: arm(128, 152, "fist"), leg: { deg: [52, -18], len: [0.92, 1], foot: 14 } },
  far: { arm: arm(80, 100, "grip"), leg: { deg: [40, -30], len: [0.92, 1], foot: 14 } },
  hold: [{ prop: "sword", side: "far", angle: -120 }],
  contact: air(8),
});

export const RECESS_SCENES = {
  cover: { kid: "bruno", expression: "angry", pose: { ...CHARGE_THREE_QUARTER, id: "recess-cover", near: { ...CHARGE_THREE_QUARTER.near, arm: arm(56, 66, "grip") }, hold: sword(-68) } },
  cardRun: sprite("jump"),
  cardAttack: { kid: "bruno", expression: "angry", pose: THRUST },
  cardAdvance: sprite("run-a"),
  castIntro: sprite("run-a"),
  castWin: { kid: "bruno", expression: "celebrating", pose: VICTORY },
  castLose: sprite("hurt"),
} satisfies Record<string, RecessScene>;
