import type { LevelMeta } from "@/games/registry";
import { inSeason } from "@/lib/seasons";
import type { LevelProgress } from "./Panels";

export function computeLevelProgress(levels: LevelMeta[] | undefined, records: Record<string, { stars: number; done?: boolean }> | undefined, now = new Date(), unlockOnFinish = false): LevelProgress | undefined {
  if (!levels) return undefined;
  const stars = levels.map((l) => records?.[l.id]?.stars ?? 0);
  const cleared = levels.map((l, i) => stars[i] > 0 || (unlockOnFinish && records?.[l.id]?.done === true));
  const special = levels.map((l) => Boolean(l.season));
  const hidden = levels.map((l) => Boolean(l.season && !inSeason(l.season, now)));
  const last = special.lastIndexOf(false);
  const furthest = cleared.reduce((acc, done, i) => (done && !special[i] ? i : acc), -1);
  const unlocked = Math.min(furthest + 1, last);
  const firstOpen = cleared.findIndex((done, i) => !done && !special[i]);
  return { stars, special, hidden, unlocked, suggested: firstOpen === -1 ? last : Math.min(firstOpen, unlocked) };
}
