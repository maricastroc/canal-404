import type { BodyModel, CharacterModel } from "../canon/types";
import { DAD_HAIR, DAD_HEADS, DAD_SKIN } from "./heads";

export const DAD_HEIGHT = 272;

export const DAD_BODY: BodyModel = {
  pelvisHeight: 90,
  torso: 84,
  neckToChin: 10,
  arm: { upper: 35, fore: 31, w: [9.6, 8.6, 7.4], hand: 16 },
  leg: { thigh: 43, shin: 39, w: [12, 10.8, 9.4], ankle: 8, foot: 28 },
  views: {
    front: { shoulder: { near: [29, 6], far: [-29, 6] }, hip: { near: [13, 0], far: [-13, 0] }, chest: [-35, 35], hem: [-35, 35], neck: 0 },
    threeQuarter: { shoulder: { near: [-23, 6], far: [22, 5] }, hip: { near: [-11, 0], far: [10, -1] }, chest: [-30, 28], hem: [-30, 29], neck: 2 },
    profile: { shoulder: { near: [-1, 7], far: [-3, 6] }, hip: { near: [0, 0], far: [-2, -1] }, chest: [-20, 23], hem: [-20, 26], neck: 3 },
    back: { shoulder: { near: [29, 6], far: [-29, 6] }, hip: { near: [13, 0], far: [-13, 0] }, chest: [-35, 35], hem: [-35, 35], neck: 0 },
  },
};

export const DAD: CharacterModel = {
  id: "dad",
  name: "Pai",
  height: DAD_HEIGHT,
  skin: DAD_SKIN,
  hair: DAD_HAIR,
  body: DAD_BODY,
  heads: DAD_HEADS,
  outfits: {
    pajama: {
      id: "pajama",
      label: "Pijama listrado",
      shirt: { main: "#7d98c6", shade: "#6582b4", trim: "#f6f1e4", stripes: { color: "#a9bfe0", at: [0.2, 0.4, 0.62, 0.82], width: 3 } },
      collar: "vee",
      buttons: "#f6f1e4",
      cuff: "#a9bfe0",
      pants: { main: "#5d7cb0", shade: "#4a68a0" },
      shoe: { kind: "slipper", main: "#7a4a32", shade: "#5e3826", sole: "#7a4a32", band: "#a9bfe0" },
    },
  },
  defaultOutfit: "pajama",
};
