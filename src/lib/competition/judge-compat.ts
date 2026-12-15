import type { GameSlug } from "./boards";

export const COMPATIBLE_JUDGES: Readonly<Partial<Record<GameSlug, readonly string[]>>> = {
  "downhill-derby": ["45a0369d009d", "2416af39bddf"],
  "food-fight": ["57a632ffd634", "baf6ba91eb84"],
  "operation-recess": ["9f9884fadfbf"],
  "pajama-war": ["9c3539d82eed"],
  "past-bedtime": ["544b6c89cf95"],
};
