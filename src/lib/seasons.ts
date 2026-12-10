import type { LevelMeta, LevelSeason } from "@/games/registry";
import { missionDay } from "@/lib/missions/calendar";

export function inSeason(season: LevelSeason, now = new Date()) {
  const day = missionDay(now).slice(5);
  return season.from <= season.until ? day >= season.from && day <= season.until : day >= season.from || day <= season.until;
}

export function seasonalLevel(levels: readonly LevelMeta[] | undefined, now = new Date()) {
  return levels?.findIndex((level) => level.season && inSeason(level.season, now)) ?? -1;
}

export function campaignLevels(levels: readonly LevelMeta[]) {
  return levels.filter((level) => !level.season);
}

export function isSpecialLevel(levels: readonly LevelMeta[] | undefined, index: number) {
  return Boolean(levels?.[index]?.season);
}
