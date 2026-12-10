import { BRUNO } from "../bruno/model";
import { arm, ground, leg, STAND } from "../canon/poses";
import type { CharacterModel, Expression, Item, Layer, Pose } from "../canon/types";
import { add, type V } from "../canon/vec";
import { DECO } from "../deco/model";
import { LINA } from "../lina/model";
import { MILA } from "../mila/model";

export type BandKid = "deco" | "lina" | "bruno" | "mila";
export type BandPose = "ready" | "hit" | "finish";
export type BandFace = "normal" | "happy" | "wow" | "worried";
export type BandGaze = "left" | "right" | "up";
export type BandLayer = "hair" | "body" | "head" | "front";

export const BAND_KIDS: Record<BandKid, CharacterModel> = { deco: DECO, lina: LINA, bruno: BRUNO, mila: MILA };
export const BAND_OUTFIT: Record<BandKid, string> = { deco: "everyday", lina: "everyday", bruno: "school", mila: "everyday" };
export const LEAD_LINE = 0.78;
export const BAND_FACES: Record<BandFace, Expression> = { normal: "neutral", happy: "happy", wow: "surprised", worried: "worried" };
export const BAND_GAZE: Record<BandGaze, V> = { left: [-6, 1], right: [6, 1], up: [1, -6] };
export const GAZE_FACES: readonly BandFace[] = ["normal"];
export const BAND_LAYERS: Record<BandLayer, Layer[]> = { hair: ["hairBack"], body: ["legs", "torso"], head: ["head"], front: ["collar", "arms"] };

const band = (id: string, body: Pick<Pose, "near" | "far" | "hold" | "items">): Pose => ({
  id: `band-${id}`,
  label: `Banda · ${id}`,
  view: "front",
  pelvis: STAND,
  contact: ground,
  frame: "wide",
  ...body,
});

const STANCE = leg(6, 0);
const DRUM: Item = { prop: "bucketDrum", at: [0, 6], depth: "hands" };
const KEYS: Item = { prop: "keyboard", at: [0, -66], depth: "hands" };
const TAPE: V = [0, -78];
const TAPE_UP: V = [0, -81];
const CHEER = leg(9, 2);

export const BAND_POSES: Record<BandKid, Record<BandPose, Pose>> = {
  deco: {
    ready: band("deco-ready", {
      near: { arm: arm(40, 150, "fist"), leg: STANCE },
      far: { arm: arm(40, 150, "fist"), leg: STANCE },
      hold: [
        { prop: "spoon", side: "near", angle: -64 },
        { prop: "spoon", side: "far", angle: -116 },
      ],
      items: [DRUM],
    }),
    hit: band("deco-hit", {
      near: { arm: { deg: [30, -12], len: [1, 0.78], hand: "fist" }, leg: STANCE },
      far: { arm: { deg: [30, -12], len: [1, 0.78], hand: "fist" }, leg: STANCE },
      hold: [
        { prop: "spoon", side: "near", angle: 140 },
        { prop: "spoon", side: "far", angle: 40 },
      ],
      items: [DRUM, { prop: "drumHit", at: [0, -46], depth: "hands" }],
    }),
    finish: band("deco-finish", {
      near: { arm: arm(132, 156, "fist"), leg: CHEER },
      far: { arm: arm(132, 156, "fist"), leg: CHEER },
      hold: [
        { prop: "spoon", side: "near", angle: -84 },
        { prop: "spoon", side: "far", angle: -96 },
      ],
      items: [DRUM],
    }),
  },
  lina: {
    ready: band("lina-ready", {
      near: { arm: { deg: [24, -4], len: [1, 0.65], hand: "open" }, leg: STANCE },
      far: { arm: { deg: [24, -4], len: [1, 0.65], hand: "open" }, leg: STANCE },
      items: [KEYS],
    }),
    hit: band("lina-hit", {
      near: { arm: { deg: [26, -4], len: [1, 0.9], hand: "open" }, leg: STANCE },
      far: { arm: { deg: [26, -4], len: [1, 0.9], hand: "open" }, leg: STANCE },
      items: [KEYS],
    }),
    finish: band("lina-finish", {
      near: { arm: arm(136, 160, "open"), leg: STANCE },
      far: { arm: arm(136, 160, "open"), leg: STANCE },
      items: [KEYS],
    }),
  },
  bruno: {
    ready: band("bruno-ready", {
      near: { arm: arm(128, 172, "fist"), leg: STANCE },
      far: { arm: arm(12, -98, "hold"), leg: STANCE },
      hold: [
        { prop: "shaker", side: "near", angle: 0 },
        { prop: "notebook", side: "far", angle: 0 },
      ],
    }),
    hit: band("bruno-hit", {
      near: { arm: arm(66, 96, "fist"), leg: STANCE },
      far: { arm: arm(12, -98, "hold"), leg: STANCE },
      hold: [
        { prop: "shaker", side: "near", angle: -80 },
        { prop: "notebook", side: "far", angle: 0 },
      ],
    }),
    finish: band("bruno-finish", {
      near: { arm: arm(138, 158, "fist"), leg: CHEER },
      far: { arm: arm(138, 158, "hold"), leg: CHEER },
      hold: [
        { prop: "shaker", side: "near", angle: -70 },
        { prop: "notebook", side: "far", angle: 0 },
      ],
    }),
  },
  mila: {
    ready: band("mila-ready", {
      near: { arm: { deg: [44, -24], len: [1, 0.6], hand: "hold" }, leg: STANCE },
      far: { arm: { deg: [44, -24], len: [1, 0.6], hand: "hold" }, leg: STANCE },
      items: [{ prop: "recorder", at: TAPE, depth: "hands" }],
    }),
    hit: band("mila-hit", {
      near: { arm: { deg: [50, -36], len: [1, 0.6], hand: "hold" }, leg: STANCE },
      far: { arm: { deg: [50, -36], len: [1, 0.6], hand: "hold" }, leg: STANCE },
      items: [
        { prop: "recorderPressed", at: TAPE_UP, depth: "hands" },
        { prop: "soundWaves", at: add(TAPE_UP, [33, -2]), depth: "hands" },
        { prop: "soundWaves", at: add(TAPE_UP, [-33, -2]), angle: 180, depth: "hands" },
      ],
    }),
    finish: band("mila-finish", {
      near: { arm: arm(116, 148, "hold"), leg: CHEER },
      far: { arm: arm(132, 156, "open"), leg: CHEER },
      hold: [{ prop: "recorderPressed", side: "near", angle: -48 }],
    }),
  },
};
