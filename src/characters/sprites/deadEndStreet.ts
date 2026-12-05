import { arm, ground, leg, STAND } from "../canon/poses";
import type { ArmPose, CharacterModel, Expression, Hold, Pose } from "../canon/types";
import { DECO } from "../deco/model";
import { LINA } from "../lina/model";

export type StreetKid = "deco" | "lina";
export type StreetSprite = { key: string; kid: StreetKid; pose: Pose; expression: Expression };

export const STREET_KIDS: Record<StreetKid, CharacterModel> = { deco: DECO, lina: LINA };
export const STREET_OUTFIT = "everyday";
export const STREET_LINE = 1.2;

const STANCE = leg(5, 0);
const RELAXED = arm(9, 3);
const UP = arm(132, 156, "fist");

const street = (id: string, body: Pick<Pose, "near" | "far"> & Partial<Pick<Pose, "hold" | "head" | "lean">>): Pose => ({
  id: `street-${id}`,
  label: `Rua · ${id}`,
  view: "front",
  pelvis: STAND,
  contact: ground,
  frame: "wide",
  ...body,
});

const wrench = (angle: number): Hold[] => [{ prop: "wrench", side: "near", angle }];
const WRENCH_ARM: ArmPose = arm(12, 28, "grip");

const DECO_IDLE = street("deco", { near: { arm: { reach: [45, -132], bend: 1, hand: "fist" }, leg: STANCE }, far: { arm: RELAXED, leg: STANCE } });
const DECO_WORRIED = street("deco-worried", { head: { tilt: 4 }, near: { arm: RELAXED, leg: STANCE }, far: { arm: { reach: [-27, -128], bend: -1, hand: "open" }, leg: STANCE } });
const DECO_CHEER = street("deco-cheer", { head: { tilt: -4 }, near: { arm: UP, leg: STANCE }, far: { arm: UP, leg: STANCE } });

const LINA_IDLE = street("lina", { near: { arm: WRENCH_ARM, leg: STANCE }, far: { arm: RELAXED, leg: STANCE }, hold: wrench(-45) });
const LINA_CHEER = street("lina-cheer", { head: { tilt: -4 }, near: { arm: WRENCH_ARM, leg: STANCE }, far: { arm: arm(128, 152, "open"), leg: STANCE }, hold: wrench(-45) });

export const STREET_SPRITES: StreetSprite[] = [
  { key: "deco", kid: "deco", expression: "neutral", pose: DECO_IDLE },
  { key: "deco-cheer", kid: "deco", expression: "celebrating", pose: DECO_CHEER },
  { key: "deco-worried", kid: "deco", expression: "worried", pose: DECO_WORRIED },
  { key: "lina", kid: "lina", expression: "happy", pose: LINA_IDLE },
  { key: "lina-cheer", kid: "lina", expression: "celebrating", pose: LINA_CHEER },
  { key: "lina-worried", kid: "lina", expression: "worried", pose: { ...LINA_IDLE, id: "street-lina-worried" } },
];

export const STREET_FACE_FROM: Record<StreetKid, string> = { deco: "deco", lina: "lina" };

export type StreetScene = { kid: StreetKid; pose: Pose; expression: Expression };

export const RIM = -70;
const rim = (x: number, bend: 1 | -1): ArmPose => ({ reach: [x, RIM], bend, hand: "hold" });
const onRim = (id: string, near: ArmPose = rim(30, -1), far: ArmPose = rim(-30, 1), head?: Pose["head"]): Pose => street(id, { head, near: { arm: near, leg: STANCE }, far: { arm: far, leg: STANCE } });

export const FENCE_KIDS = { unit: 0.95, tip: 136, deco: 107, lina: 211, ground: 142 + 70 * 0.95 };

const fence = (dx: number, bend: 1 | -1): ArmPose => rim(dx / FENCE_KIDS.unit, bend);
const slingshot = (angle: number): Hold[] => [{ prop: "slingshot", side: "far", angle }];
const behindFence = (id: string, near: ArmPose, far: ArmPose, hold?: Hold[], head?: Pose["head"]): Pose => street(id, { head, near: { arm: near, leg: STANCE }, far: { arm: far, leg: STANCE }, hold });

export const STREET_CAST: Record<"intro" | "win" | "lose", Record<StreetKid, StreetScene>> = {
  intro: {
    deco: { kid: "deco", expression: "happy", pose: behindFence("cast-deco", fence(26, -1), arm(110, 125, "grip"), slingshot(-90), { tilt: -3 }) },
    lina: { kid: "lina", expression: "surprised", pose: behindFence("cast-lina", fence(26, -1), fence(-26, 1)) },
  },
  win: {
    deco: { kid: "deco", expression: "happy", pose: behindFence("cast-deco-win", fence(26, -1), arm(128, 140, "grip"), slingshot(-80), { tilt: -4 }) },
    lina: { kid: "lina", expression: "happy", pose: behindFence("cast-lina-win", UP, fence(-26, 1), undefined, { tilt: 4 }) },
  },
  lose: {
    deco: { kid: "deco", expression: "sad", pose: behindFence("cast-deco-lose", fence(26, -1), fence(-26, 1), undefined, { tilt: 5 }) },
    lina: { kid: "lina", expression: "worried", pose: behindFence("cast-lina-lose", fence(26, -1), fence(-26, 1), undefined, { tilt: -4 }) },
  },
};

export const WAGON_KIDS = { unit: 0.37, ground: 72 * 0.37, deco: 27, lina: 63, pull: [84, -20] as const };

const toWagon = (kid: StreetKid, [x, y]: readonly [number, number]): [number, number] => [(x - WAGON_KIDS[kid]) / WAGON_KIDS.unit, (y - WAGON_KIDS.ground) / WAGON_KIDS.unit];

export const STREET_SCENES = {
  coverDeco: { kid: "deco", expression: "happy", pose: onRim("cover-deco", rim(30, -1), rim(-30, 1), { tilt: -4 }) },
  coverLina: { kid: "lina", expression: "surprised", pose: onRim("cover-lina", rim(30, -1), rim(-30, 1), { tilt: 4 }) },
  chooseDeco: { kid: "deco", expression: "happy", pose: onRim("choose-deco") },
  chooseLina: { kid: "lina", expression: "neutral", pose: onRim("choose-lina", { reach: toWagon("lina", WAGON_KIDS.pull), bend: 1, hand: "fist" }, rim(-30, 1), { tilt: 4 }) },
  observeDeco: { kid: "deco", expression: "surprised", pose: onRim("observe-deco", rim(30, -1), UP) },
  observeLina: { kid: "lina", expression: "happy", pose: onRim("observe-lina") },
  saveDeco: { kid: "deco", expression: "happy", pose: onRim("save-deco", rim(30, -1), UP, { tilt: -4 }) },
  saveLina: { kid: "lina", expression: "happy", pose: onRim("save-lina", UP, rim(-30, 1), { tilt: 4 }) },
} satisfies Record<string, StreetScene>;
