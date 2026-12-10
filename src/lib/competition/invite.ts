import type { GameResult } from "@/games/types";
import { BOARD_META, isFinishersBoard, type GameSlug, type RankKey } from "./boards";
import type { BoardEntry } from "./types";

export type Stake = { place: number } | { empty: true };

type Claim = Pick<GameResult, "won" | "score" | "stats" | "replay">;

export function projectedRank(game: GameSlug, level: string | null, result: Claim): RankKey | null {
  const stats = result.stats;
  if (!stats) return null;
  const v = (key: string) => stats[key] ?? 0;
  switch (game) {
    case "dead-end-street":
      return result.won ? [result.score, -v("launches"), 0] : null;
    case "bad-ideas-lab":
      return level && BOARD_META[game].practice?.includes(level) ? null : [-v("parts"), -v("steps"), 0];
    case "food-fight":
      return result.score > 0 ? [result.score, -v("hitsTaken"), v("bestStreak")] : null;
    case "operation-recess":
      return result.won && !v("resumed") ? [result.score, -v("hits"), -v("timeMs")] : null;
    case "pajama-war":
      return result.won ? [v("hp"), -v("timeMs"), v("hits")] : null;
    case "off-air-vacation":
      return [result.score, -v("timeMs"), v("discoveries")];
    case "downhill-derby":
      return [-v("timeMs"), -v("crashes"), v("show")];
    case "past-bedtime":
      return v("hints") ? null : [-v("turns"), -v("wakes"), -v("creaks")];
    case "talent-show":
      return result.won && !(result.replay?.kind === "talent-taps" && result.replay.assist) ? [result.score, v("perfect"), -v("noise")] : null;
  }
}

function rankOfEntry(game: GameSlug, metrics: number[]): RankKey {
  const meta = BOARD_META[game].metrics;
  const at = (i: number) => (meta[i] ? (meta[i].lowerIsBetter ? -(metrics[i] ?? 0) : (metrics[i] ?? 0)) : 0);
  return [at(0), at(1), at(2)];
}

function atLeast(a: RankKey, b: RankKey) {
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

export function stakeOf(game: GameSlug, rank: RankKey, entries: Pick<BoardEntry, "metrics">[], total: number): Stake | null {
  if (isFinishersBoard(game)) return null;
  if (total === 0) return { empty: true };
  const place = entries.filter((entry) => atLeast(rankOfEntry(game, entry.metrics), rank)).length + 1;
  return place <= (total >= 10 ? 10 : 3) ? { place } : null;
}

const KEY = "canal404:board-invite:v1";
const SHOWS = 3;
const REST_MS = 7 * 24 * 60 * 60 * 1000;

export function takeInviteTurn(now = Date.now()) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as { shown?: unknown; at?: unknown } | null;
    const at = typeof saved?.at === "number" ? saved.at : 0;
    let shown = typeof saved?.shown === "number" ? saved.shown : 0;
    if (shown >= SHOWS && now - at < REST_MS) return false;
    if (shown >= SHOWS) shown = 0;
    window.localStorage.setItem(KEY, JSON.stringify({ shown: shown + 1, at: now }));
    return true;
  } catch {
    return true;
  }
}
