import type { GameSlug } from "./boards";

export const COMPATIBLE_JUDGES: Readonly<Partial<Record<GameSlug, readonly string[]>>> = {
  "downhill-derby": ["45a0369d009d"],
  "past-bedtime": ["544b6c89cf95"],
};
