import { JUDGE_FINGERPRINTS } from "@/generated/judge-fingerprints";
import type { GameSlug } from "./boards";
import { COMPATIBLE_JUDGES } from "./judge-compat";

export const JUDGE_PATTERN = /^[a-f0-9]{12}$/;

export function judgeOf(game: GameSlug): string | null {
  return JUDGE_FINGERPRINTS[game] ?? null;
}

export function judgeAccepts(game: GameSlug, judge: string | null | undefined) {
  if (!judge) return true;
  const current = judgeOf(game);
  if (!current || judge === current) return true;
  return COMPATIBLE_JUDGES[game]?.includes(judge) ?? false;
}
