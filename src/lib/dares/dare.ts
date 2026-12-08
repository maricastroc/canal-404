import type { Locale } from "@/i18n/locales";
import { BOARD_META, boardMeta, isGameSlug, metricValues, type GameSlug, type RankKey } from "@/lib/competition/boards";
import { formatMetric } from "@/lib/competition/format";

export type DareView = { id: string; game: GameSlug; level: string | null; rank: RankKey; nickname: string | null };

export type DareGrant = { id: string; rank: RankKey };

export const DARE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

const DARE_ID = /^[a-hjkmnp-z2-9]{8}$/;

export function isDareId(value: unknown): value is string {
  return typeof value === "string" && DARE_ID.test(value);
}

export function dareable(game: string): game is GameSlug {
  return isGameSlug(game) && !BOARD_META[game].finishers;
}

export function dareMark(game: GameSlug, rank: RankKey, locale: Locale) {
  return formatMetric(boardMeta(game, locale).metrics[0], metricValues(game, rank)[0], locale);
}

export function darePath(id: string) {
  return `/dare/${id}`;
}
