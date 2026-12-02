import { P } from "@/lib/palette";
import { KID_BODY } from "../canon/body";
import { KID_HEIGHT } from "../canon/units";
import type { CharacterModel, Outfit } from "../canon/types";
import { LINA_HAIR, LINA_HEADS, LINA_SKIN } from "./heads";

const EVERYDAY: Outfit = {
  id: "everyday",
  label: "Dia a dia",
  shirt: { main: P.tangerine, shade: P.tangerineDeep, trim: P.tangerine },
  collar: "crew",
  cuff: P.tangerineDeep,
  pants: { main: P.skinBrown, shade: P.skinBrownShade, length: "bare" },
  pinafore: { main: P.mint, shade: P.mintDeep, strap: P.mint, button: P.sun },
  shoe: { kind: "sneaker", main: P.plum500, shade: P.plum600, sole: P.white },
};

export const LINA: CharacterModel = {
  id: "lina",
  name: "Lina",
  height: KID_HEIGHT,
  skin: LINA_SKIN,
  hair: LINA_HAIR,
  body: KID_BODY,
  heads: LINA_HEADS,
  outfits: {
    everyday: EVERYDAY,
    lab: {
      ...EVERYDAY,
      id: "lab",
      label: "Laboratório",
      coat: { main: P.paper, shade: P.cream2 },
      cuff: P.cream2,
      pocket: { side: "left", fill: P.cream, pens: [P.tomato, P.skyPale] },
    },
  },
  defaultOutfit: "everyday",
};
