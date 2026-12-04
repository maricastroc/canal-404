import { BRUNO } from "./bruno/model";
import { BRUNO_POSES } from "./bruno/poses";
import type { CharacterModel, Pose } from "./canon/types";
import { DECO } from "./deco/model";
import { DECO_POSES } from "./deco/poses";
import { GRANDMA } from "./grandma/model";
import { GRANDMA_POSES } from "./grandma/poses";
import { DAD } from "./dad/model";
import { DAD_POSES } from "./dad/poses";
import { LINA } from "./lina/model";
import { LINA_POSES } from "./lina/poses";
import { MILA } from "./mila/model";
import { MILA_POSES } from "./mila/poses";

export type CharacterEntry = { model: CharacterModel; poses: Pose[] };

export const CHARACTERS: CharacterEntry[] = [
  { model: BRUNO, poses: BRUNO_POSES },
  { model: DECO, poses: DECO_POSES },
  { model: MILA, poses: MILA_POSES },
  { model: LINA, poses: LINA_POSES },
  { model: GRANDMA, poses: GRANDMA_POSES },
  { model: DAD, poses: DAD_POSES },
];
