import type { DownhillReplay } from "@/games/types";
import type { Locale } from "@/i18n/locales";
import { BOARD_META, boardMeta, isGameSlug, metricValues, type GameSlug, type RankKey } from "@/lib/competition/boards";
import { formatMetric } from "@/lib/competition/format";

export type DareView = { id: string; game: GameSlug; level: string | null; rank: RankKey; nickname: string | null; replay?: DownhillReplay };

export type DareGrant = { id: string; rank: RankKey };

export type DareOutcome = { kind: "granted"; grant: DareGrant } | { kind: "refused" } | { kind: "unavailable" };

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

export function compareRank(a: RankKey, b: RankKey) {
  const i = a.findIndex((value, k) => value !== b[k]);
  return i < 0 ? 0 : a[i] > b[i] ? 1 : -1;
}

export function dareGap(game: GameSlug, mine: RankKey, theirs: RankKey, locale: Locale) {
  const [a] = metricValues(game, mine);
  const [b] = metricValues(game, theirs);
  return a === b ? null : formatMetric(boardMeta(game, locale).metrics[0], Math.abs(a - b), locale);
}

export function downhillReplay(value: unknown): DownhillReplay | null {
  if (!value || typeof value !== "object") return null;
  const replay = value as Partial<DownhillReplay>;
  return replay.kind === "downhill-run" && replay.version === 1 && typeof replay.cart === "string" && typeof replay.tape === "string" && Array.isArray(replay.rivals) ? (replay as DownhillReplay) : null;
}

export function darePath(id: string) {
  return `/dare/${id}`;
}
