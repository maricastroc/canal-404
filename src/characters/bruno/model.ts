import { P } from "@/lib/palette";
import { KID_HEIGHT } from "../canon/units";
import type { CharacterModel } from "../canon/types";
import { BRUNO_HAIR, BRUNO_HEADS, BRUNO_SKIN } from "./heads";

export const BRUNO: CharacterModel = {
  id: "bruno",
  name: "Bruno",
  height: KID_HEIGHT,
  skin: BRUNO_SKIN,
  hair: BRUNO_HAIR,
  body: {
    pelvisHeight: 62,
    torso: 51,
    neckToChin: 11.6,
    arm: { upper: 23, fore: 21, w: [6.4, 5.6, 5], hand: 15 },
    leg: { thigh: 30, shin: 25, w: [8, 7, 6.2], ankle: 7, foot: 24 },
    views: {
      front: { shoulder: { near: [19, 4], far: [-19, 4] }, hip: { near: [9, 0], far: [-9, 0] }, chest: [-24, 24], hem: [-24, 24], neck: 0 },
      threeQuarter: { shoulder: { near: [-15, 4], far: [14, 3] }, hip: { near: [-7, 0], far: [6, -1] }, chest: [-20, 19], hem: [-20, 19], neck: 2 },
      profile: { shoulder: { near: [-1, 5], far: [-3, 4] }, hip: { near: [0, 0], far: [-2, -1] }, chest: [-13, 15], hem: [-13, 14], neck: 2 },
      back: { shoulder: { near: [19, 4], far: [-19, 4] }, hip: { near: [9, 0], far: [-9, 0] }, chest: [-24, 24], hem: [-24, 24], neck: 0 },
    },
  },
  heads: BRUNO_HEADS,
  outfits: {
    school: {
      id: "school",
      label: "Escola",
      shirt: { main: P.sky, shade: P.skyDeep, trim: P.white },
      collar: "point",
      pocket: { side: "left", fill: P.skyDeep, pens: [P.tomato, P.sun] },
      buttons: P.white,
      belt: { fill: P.plum700, buckle: P.sun },
      cuff: P.skyDeep,
      pants: { main: P.plum800, shade: P.plum900 },
      shoe: { kind: "sneaker", main: P.tomato, shade: P.tomatoDeep, sole: P.white },
    },
    pajama: {
      id: "pajama",
      label: "Pijama",
      shirt: { main: P.sky, shade: P.skyDeep, trim: "#e6f4ff" },
      collar: "vee",
      emblem: { kind: "star", fill: P.sun, side: "left" },
      buttons: "#e6f4ff",
      cuff: "#e6f4ff",
      pants: { main: P.skyDeep, shade: "#25679f" },
      shoe: { kind: "slipper", main: "#e6f4ff", shade: "#b9d9f2", sole: "#e6f4ff", band: P.sun },
    },
  },
  defaultOutfit: "school",
};
