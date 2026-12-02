import { BRUNO } from "./bruno/model";
import { BRUNO_POSES } from "./bruno/poses";
import type { CharacterModel, Pose } from "./canon/types";
import { DECO } from "./deco/model";
import { DECO_POSES } from "./deco/poses";

export type CharacterEntry = { model: CharacterModel; poses: Pose[] };

export const CHARACTERS: CharacterEntry[] = [
  { model: BRUNO, poses: BRUNO_POSES },
  { model: DECO, poses: DECO_POSES },
];
