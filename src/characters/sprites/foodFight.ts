import { arm, CELEBRATE, ground, leg, STAND } from "../canon/poses";
import { solve } from "../canon/skeleton";
import type { ArmPose, CharacterModel, Expression, Item, Pose } from "../canon/types";
import { add, rotate, type V } from "../canon/vec";
import { DECO } from "../deco/model";
import { MILA } from "../mila/model";

export type LunchKid = "deco" | "mila";
export type LunchSprite = { key: string; kid: LunchKid; pose: Pose; expression: Expression; look?: V; pad?: number };

export const LUNCH_KIDS: Record<LunchKid, CharacterModel> = { deco: DECO, mila: MILA };
export const LUNCH_OUTFIT = "everyday";
export const LUNCH_LINE = 0.84;

const STANCE = leg(5, 0);
const RELAXED = arm(9, 3);
const READY: ArmPose = { deg: [26, 150], len: [1, 0.75], hand: "grip" };
const GUARD: ArmPose = { deg: [24, 150], len: [1, 0.75], hand: "fist" };
const COVER = arm(120, 190, "open");
const PHEW = arm(104, 176, "open");
const UP: V = [0, -1];
export const CROWN: V = [0, -46];

const lunch = (id: string, body: Pick<Pose, "near" | "far" | "hold" | "items" | "head" | "lean">): Pose => ({
  id: `lunch-${id}`,
  label: `Lanche · ${id}`,
  view: "front",
  pelvis: STAND,
  contact: ground,
  frame: "wide",
  ...body,
});

function onHead(model: CharacterModel, pose: Pose, prop: string): Item {
  const sk = solve(model.body, pose);
  return { prop, at: add(sk.head.at, rotate(CROWN, sk.head.rotate)), angle: sk.head.rotate, depth: "hands" };
}

const SPLAT = lunch("deco-splat", {
  near: { arm: arm(30, 160, "open"), leg: STANCE },
  far: { arm: arm(30, 160, "open"), leg: STANCE },
});

export const LUNCH_SPRITES: LunchSprite[] = [
  {
    key: "deco-idle",
    kid: "deco",
    expression: "neutral",
    pose: lunch("deco-idle", {
      near: { arm: READY, leg: STANCE },
      far: { arm: GUARD, leg: STANCE },
      hold: [{ prop: "sandwich", side: "near", angle: 0 }],
    }),
  },
  {
    key: "deco-throw",
    kid: "deco",
    expression: "happy",
    pose: lunch("deco-throw", {
      head: { tilt: -6 },
      near: { arm: arm(112, 140, "release"), leg: STANCE },
      far: { arm: arm(58, 96, "open"), leg: STANCE },
    }),
  },
  { key: "deco-splat", kid: "deco", expression: "surprised", pose: { ...SPLAT, items: [onHead(DECO, SPLAT, "puddingHead")] } },
  { key: "deco-cheer", kid: "deco", expression: "celebrating", pose: { ...CELEBRATE, id: "lunch-deco-cheer", frame: "wide" } },
  { key: "deco-duck", kid: "deco", expression: "scared", look: UP, pad: 16, pose: lunch("deco-duck", { near: { arm: COVER, leg: STANCE }, far: { arm: COVER, leg: STANCE } }) },
  { key: "deco-phew", kid: "deco", expression: "relieved", pose: lunch("deco-phew", { near: { arm: PHEW, leg: STANCE }, far: { arm: PHEW, leg: STANCE } }) },
  {
    key: "mila-peek",
    kid: "mila",
    expression: "neutral",
    pose: lunch("mila-peek", { near: { arm: RELAXED, leg: STANCE }, far: { arm: RELAXED, leg: STANCE } }),
  },
  {
    key: "mila-shout",
    kid: "mila",
    expression: "surprised",
    pose: lunch("mila-shout", {
      near: { arm: RELAXED, leg: STANCE },
      far: { arm: RELAXED, leg: STANCE },
      items: [{ prop: "soundWaves", at: [44, -140], angle: -14, depth: "hands" }],
    }),
  },
  { key: "mila-cheer", kid: "mila", expression: "celebrating", pose: { ...CELEBRATE, id: "lunch-mila-cheer", frame: "wide" } },
  { key: "mila-duck", kid: "mila", expression: "worried", look: UP, pose: lunch("mila-duck", { near: { arm: COVER, leg: STANCE }, far: { arm: COVER, leg: STANCE } }) },
  { key: "mila-toss", kid: "mila", expression: "happy", pose: lunch("mila-toss", { head: { tilt: 5 }, near: { arm: RELAXED, leg: STANCE }, far: { arm: arm(150, 172, "release"), leg: STANCE } }) },
  {
    key: "mila-wipe",
    kid: "mila",
    expression: "happy",
    pose: lunch("mila-wipe", {
      head: { tilt: -5 },
      near: { arm: RELAXED, leg: STANCE },
      far: { arm: arm(100, 138, "hold"), leg: STANCE },
      hold: [{ prop: "napkin", side: "far", angle: 0 }],
    }),
  },
];

export const HEAD_ANCHORS = LUNCH_SPRITES.filter((s) => s.kid === "deco").map((s) => s.key);
export const HEAD_PROP = "puddingHead";

export const HAND_ANCHORS = ["mila-toss"];

export const MIRRORED = ["deco-throw"];

export type LunchScene = { kid: LunchKid; pose: Pose; expression: Expression };

const peek = (id: string, head: Pose["head"]): Pose => lunch(id, { head, near: { arm: RELAXED, leg: STANCE }, far: { arm: RELAXED, leg: STANCE } });

export const LUNCH_SCENES = {
  aim: {
    kid: "deco",
    expression: "neutral",
    pose: lunch("deco-aim", {
      head: { tilt: -3 },
      near: { arm: arm(98, 148, "grip"), leg: STANCE },
      far: { arm: RELAXED, leg: STANCE },
      hold: [{ prop: "sandwich", side: "near", angle: 16 }],
    }),
  },
  coverDeco: {
    kid: "deco",
    expression: "neutral",
    pose: lunch("deco-cover", {
      head: { tilt: -4 },
      near: { arm: RELAXED, leg: STANCE },
      far: { arm: arm(105, 160, "grip"), leg: STANCE },
      hold: [{ prop: "sandwich", side: "far", angle: -10 }],
    }),
  },
  coverMila: {
    kid: "mila",
    expression: "scared",
    pose: lunch("mila-cover", {
      head: { tilt: -8 },
      near: { arm: arm(62, 160, "grip"), leg: STANCE },
      far: { arm: RELAXED, leg: STANCE },
      hold: [{ prop: "pudding", side: "near", angle: 6 }],
    }),
  },
  duck: { kid: "deco", expression: "surprised", pose: peek("deco-duck", undefined) },
  watch: { kid: "deco", expression: "neutral", pose: peek("deco-watch", { view: "threeQuarter" }) },
  reload: {
    kid: "mila",
    expression: "happy",
    pose: {
      ...lunch("mila-reload", {
        lean: 6,
        near: { arm: arm(20, 65, "grip"), leg: leg(3, 0) },
        far: { arm: { reach: [31, -62], bend: -1, hand: "hold" }, leg: leg(3, 0) },
        hold: [{ prop: "sandwichSide", side: "near", angle: -6 }],
      }),
      facing: -1,
    },
  },
} satisfies Record<string, LunchScene>;
