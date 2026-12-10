import type { GameSlug } from "./boards";

export const COMPATIBLE_JUDGES: Readonly<Partial<Record<GameSlug, readonly string[]>>> = {
  "past-bedtime": ["544b6c89cf95"],
};
