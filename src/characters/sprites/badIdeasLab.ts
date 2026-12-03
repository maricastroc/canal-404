import { BRUNO } from "../bruno/model";
import { HOLD_NOTEBOOK } from "../bruno/poses";
import { arm, CELEBRATE, ground, IDLE_FRONT, leg, STAND } from "../canon/poses";
import type { ArmPose, CharacterModel, Expression, Hold, Item, Pose } from "../canon/types";
import { LINA } from "../lina/model";

export type LabKid = "lina" | "bruno";
export type LabSprite = { key: string; kid: LabKid; pose: Pose; expression: Expression };

export const LAB_KIDS: Record<LabKid, CharacterModel> = { lina: LINA, bruno: BRUNO };
export const LAB_OUTFIT: Record<LabKid, string> = { lina: "lab", bruno: "school" };

const STANCE = leg(5, 0);
const REST = arm(8, 4);
const WRENCH_ARM = arm(12, 28, "grip");
const wrench = (angle: number): Hold[] => [{ prop: "wrench", side: "near", angle }];
const DROPPED: Item[] = [{ prop: "wrench", at: [34, -14], angle: -6, depth: "front" }];
const cheeks = (x: number, y: number): Pick<Pose, "near" | "far"> => ({
  near: { arm: { reach: [x, y], bend: 1, hand: "open" }, leg: STANCE },
  far: { arm: { reach: [-x, y], bend: -1, hand: "open" }, leg: STANCE },
});
const both = (near: ArmPose, far: ArmPose, legs = STANCE): Pick<Pose, "near" | "far"> => ({ near: { arm: near, leg: legs }, far: { arm: far, leg: legs } });

const lab = (id: string, body: Partial<Pose> & Pick<Pose, "near" | "far">): Pose => ({
  id: `lab-${id}`,
  label: `Laboratório · ${id}`,
  view: "front",
  pelvis: STAND,
  contact: ground,
  frame: "wide",
  ...body,
});

const IDLE = lab("idle", { ...both(WRENCH_ARM, REST), hold: wrench(-45) });
const WATCH = lab("watch", { ...both(WRENCH_ARM, arm(14, -70, "fist")), hold: wrench(-45) });

export const LAB_SPRITES: LabSprite[] = [
  { key: "lina-lab", kid: "lina", expression: "happy", pose: IDLE },
  { key: "lina-yay", kid: "lina", expression: "celebrating", pose: { ...CELEBRATE, id: "lab-yay", frame: "wide", near: { arm: arm(128, 152, "grip"), leg: leg(8, 2) }, hold: wrench(-112) } },
  { key: "lina-oops", kid: "lina", expression: "surprised", pose: lab("oops", { ...cheeks(36, -118), items: DROPPED }) },
  { key: "lina-watch", kid: "lina", expression: "surprised", pose: WATCH },
  { key: "lina-watch-eyes", kid: "lina", expression: "watching", pose: WATCH },
  { key: "lina-flinch", kid: "lina", expression: "hurt", pose: lab("flinch", { head: { tilt: 6 }, ...both(arm(30, 165, "grip"), arm(30, 165, "fist")), hold: wrench(12) }) },
  { key: "lina-cover", kid: "lina", expression: "grimace", pose: lab("cover", { head: { tilt: 4 }, ...cheeks(27, -128), items: DROPPED }) },
  { key: "lina-close", kid: "lina", expression: "grimace", pose: lab("close", { ...both(arm(60, 140, "grip"), arm(60, 140, "fist")), hold: wrench(0) }) },
  { key: "lina-wow", kid: "lina", expression: "surprised", pose: lab("wow", { ...both(arm(80, 140, "grip"), arm(80, 140, "open"), leg(12, 0)), hold: wrench(20) }) },
  { key: "bruno-lab", kid: "bruno", expression: "neutral", pose: { ...HOLD_NOTEBOOK, id: "lab-bruno", frame: "wide" } },
  {
    key: "bruno-lab-shock",
    kid: "bruno",
    expression: "scared",
    pose: lab("bruno-shock", { ...both(arm(135, 160, "open"), arm(135, 160, "open")), items: [{ prop: "notebook", at: [40, -19], angle: 10, depth: "front" }] }),
  },
];

export const LAB_WATCH_EYES = "lina-watch-eyes";
export const LAB_FACE_FROM = "lina-lab";

export type LabScene = { kid: LabKid; pose: Pose; outfit: string; expression: Expression };

const sprite = (key: string): LabScene => {
  const spec = LAB_SPRITES.find((s) => s.key === key)!;
  return { kid: spec.kid, pose: spec.pose, outfit: LAB_OUTFIT[spec.kid], expression: spec.expression };
};

const BENCH = -70;
const onBench = (id: string, near: ArmPose, far: ArmPose, hold?: Hold[]): Pose => lab(`cast-${id}`, { ...both(near, far, leg(3, 0)), hold });
const benchHand = (x: number, bend: 1 | -1): ArmPose => ({ reach: [x, BENCH], bend, hand: "hold" });

const CAST_LINA = onBench("lina", benchHand(30, -1), benchHand(-30, 1));
const CAST_BRUNO = onBench("bruno", benchHand(30, -1), benchHand(-30, 1));

export const LAB_SCENES = {
  cover: { kid: "lina", pose: IDLE_FRONT, outfit: "everyday", expression: "surprised" },
  cardBuild: sprite("lina-lab"),
  cardYay: sprite("lina-yay"),
} satisfies Record<string, LabScene>;

export const LAB_CAST: Record<"intro" | "win" | "lose", Record<LabKid, LabScene>> = {
  intro: {
    lina: { kid: "lina", pose: CAST_LINA, outfit: "everyday", expression: "happy" },
    bruno: { kid: "bruno", pose: CAST_BRUNO, outfit: "school", expression: "surprised" },
  },
  win: {
    lina: { kid: "lina", pose: onBench("lina-win", benchHand(30, -1), arm(128, 152, "grip"), [{ prop: "wrench", side: "far", angle: -112 }]), outfit: "everyday", expression: "celebrating" },
    bruno: { kid: "bruno", pose: onBench("bruno-win", arm(128, 152, "fist"), benchHand(-30, 1)), outfit: "school", expression: "celebrating" },
  },
  lose: {
    lina: { kid: "lina", pose: CAST_LINA, outfit: "everyday", expression: "neutral" },
    bruno: { kid: "bruno", pose: CAST_BRUNO, outfit: "school", expression: "surprised" },
  },
};
