import { P } from "@/lib/palette";
import { KID_BODY } from "../canon/body";
import { KID_HEIGHT } from "../canon/units";
import type { CharacterModel } from "../canon/types";
import { DECO_HAIR, DECO_HEADS, DECO_SKIN } from "./heads";

export const DECO: CharacterModel = {
  id: "deco",
  name: "Déco",
  height: KID_HEIGHT,
  skin: DECO_SKIN,
  hair: DECO_HAIR,
  body: KID_BODY,
  heads: DECO_HEADS,
  outfits: {
    everyday: {
      id: "everyday",
      label: "Dia a dia",
      shirt: { main: P.sun, shade: P.sunDeep, trim: P.sun, band: { color: P.tomato, shade: P.tomatoDeep, at: 0.48, width: 6 } },
      collar: "crew",
      backPrint: { text: "404", fill: P.tomato },
      cuff: P.sunDeep,
      pants: { main: "#3f6fd8", shade: "#2d50a8", length: "shorts" },
      shoe: { kind: "sneaker", main: P.tomato, shade: P.tomatoDeep, sole: P.white },
    },
    pajama: {
      id: "pajama",
      label: "Pijama",
      shirt: { main: P.tomato, shade: P.tomatoDeep, trim: "#fff3c4" },
      collar: "vee",
      emblem: { kind: "bolt", fill: P.sun, side: "right" },
      buttons: "#fff3c4",
      cuff: "#fff3c4",
      pants: { main: P.tomatoDeep, shade: "#a8382a" },
      shoe: { kind: "slipper", main: "#fff3c4", shade: "#f2dc9a", sole: "#fff3c4", band: P.sun },
    },
  },
  defaultOutfit: "everyday",
};
