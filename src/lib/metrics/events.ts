import type { GameSlug } from "@/lib/competition/boards";

export type MetricEvent =
  | { type: "visit"; first: boolean }
  | { type: "start"; game: GameSlug; first: boolean; firstInGame: boolean; firstToday: boolean }
  | { type: "finish"; game: GameSlug };

export type MetricBatch = { batch: string; events: MetricEvent[] };

export const MAX_BATCH_EVENTS = 10;

export const METRIC_NAMES = ["visitors", "new_visitors", "players", "new_players", "new_game_players", "starts", "finishes"] as const;

export type MetricName = (typeof METRIC_NAMES)[number];

export type MetricRow = { metric: MetricName; game: string; count: number };

export function metricRows(events: readonly MetricEvent[]): MetricRow[] {
  const totals = new Map<string, MetricRow>();
  const add = (metric: MetricName, game = "") => {
    const key = `${metric}|${game}`;
    const row = totals.get(key);
    if (row) row.count += 1;
    else totals.set(key, { metric, game, count: 1 });
  };
  for (const event of events) {
    if (event.type === "visit") {
      add("visitors");
      if (event.first) add("new_visitors");
    } else if (event.type === "start") {
      add("starts", event.game);
      if (event.firstToday) add("players");
      if (event.first) add("new_players");
      if (event.firstInGame) add("new_game_players", event.game);
    } else {
      add("finishes", event.game);
    }
  }
  return [...totals.values()];
}

export function firstsIn(events: readonly MetricEvent[]) {
  return events.filter((event) => event.type !== "finish" && event.first).length;
}
