import { P } from "@/lib/palette";
import { KID_BODY } from "../canon/body";
import { KID_HEIGHT } from "../canon/units";
import type { CharacterModel } from "../canon/types";
import { BRUNO_HAIR, BRUNO_HEADS, BRUNO_SKIN } from "./heads";

export const BRUNO: CharacterModel = {
  id: "bruno",
  name: "Bruno",
  height: KID_HEIGHT,
  skin: BRUNO_SKIN,
  hair: BRUNO_HAIR,
  body: KID_BODY,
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
      emblem: { kind: "star", fill: P.sun, side: "right" },
      buttons: "#e6f4ff",
      cuff: "#e6f4ff",
      pants: { main: P.skyDeep, shade: "#25679f" },
      shoe: { kind: "slipper", main: "#e6f4ff", shade: "#b9d9f2", sole: "#e6f4ff", band: P.sun },
    },
  },
  defaultOutfit: "school",
};
