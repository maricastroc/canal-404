import type { BodyModel, CharacterModel } from "../canon/types";
import { GRANDMA_HAIR, GRANDMA_HEADS, GRANDMA_SKIN } from "./heads";

export const GRANDMA_HEIGHT = 248;

export const GRANDMA_BODY: BodyModel = {
  pelvisHeight: 86,
  torso: 70,
  neckToChin: 9,
  arm: { upper: 30, fore: 27, w: [7, 6.2, 5.4], hand: 15 },
  leg: { thigh: 42, shin: 37, w: [8.6, 7.6, 6.6], ankle: 7, foot: 26 },
  views: {
    front: { shoulder: { near: [23, 5], far: [-23, 5] }, hip: { near: [10, 0], far: [-10, 0] }, chest: [-29, 29], hem: [-31, 31], neck: 0 },
    threeQuarter: { shoulder: { near: [-18, 5], far: [17, 4] }, hip: { near: [-8, 0], far: [7, -1] }, chest: [-24, 23], hem: [-26, 24], neck: 2 },
    profile: { shoulder: { near: [-1, 6], far: [-3, 5] }, hip: { near: [0, 0], far: [-2, -1] }, chest: [-16, 19], hem: [-17, 19], neck: 3 },
    back: { shoulder: { near: [23, 5], far: [-23, 5] }, hip: { near: [10, 0], far: [-10, 0] }, chest: [-29, 29], hem: [-31, 31], neck: 0 },
  },
};

export const GRANDMA: CharacterModel = {
  id: "grandma",
  name: "Vó",
  height: GRANDMA_HEIGHT,
  skin: GRANDMA_SKIN,
  hair: GRANDMA_HAIR,
  body: GRANDMA_BODY,
  heads: GRANDMA_HEADS,
  outfits: {
    nightgown: {
      id: "nightgown",
      label: "Camisola",
      shirt: { main: "#f06ba8", shade: "#c94785", trim: "#fbf5e6" },
      collar: "vee",
      buttons: "#fbf5e6",
      belt: { fill: "#fbf5e6", buckle: "#fbf5e6" },
      cuff: "#fbf5e6",
      pants: { main: "#f06ba8", shade: "#c94785", length: "bare" },
      gown: { main: "#f06ba8", shade: "#c94785", trim: "#fbf5e6", dots: "#f9b6d4", length: 0.9, flare: 8 },
      shoe: { kind: "slipper", main: "#a58fd8", shade: "#7f6bb5", sole: "#a58fd8", band: "#fbf5e6" },
    },
  },
  defaultOutfit: "nightgown",
};
