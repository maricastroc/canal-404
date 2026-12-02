import { P } from "@/lib/palette";
import { KID_BODY } from "../canon/body";
import { KID_HEIGHT } from "../canon/units";
import type { CharacterModel } from "../canon/types";
import { MILA_HAIR, MILA_HEADS, MILA_SKIN } from "./heads";

export const MILA: CharacterModel = {
  id: "mila",
  name: "Mila",
  height: KID_HEIGHT,
  skin: MILA_SKIN,
  hair: MILA_HAIR,
  body: KID_BODY,
  heads: MILA_HEADS,
  outfits: {
    everyday: {
      id: "everyday",
      label: "Dia a dia",
      shirt: { main: P.plum800, shade: P.plum950, trim: P.mint, band: { color: P.mint, shade: P.mintDeep, at: 0.24, width: 3, count: 2, gap: 0.12 } },
      collar: "crew",
      cuff: P.mint,
      pants: { main: P.plum900, shade: P.plum950 },
      shoe: { kind: "sneaker", main: P.mint, shade: P.mintDeep, sole: P.white },
    },
    pajama: {
      id: "pajama",
      label: "Pijama",
      shirt: { main: P.plum500, shade: P.plum600, trim: "#e8e0ff" },
      collar: "vee",
      emblem: { kind: "dots", fill: P.mint, side: "left" },
      buttons: "#e8e0ff",
      cuff: "#e8e0ff",
      pants: { main: P.plum600, shade: "#46377a" },
      shoe: { kind: "slipper", main: P.white, shade: "#e3dccb", sole: P.white, band: P.mint },
    },
  },
  defaultOutfit: "everyday",
};
