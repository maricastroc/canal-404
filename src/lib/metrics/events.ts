export type MetricEvent =
  | { type: "visit"; daily: boolean; first: boolean }
  | { type: "start"; ticket: string; first: boolean; firstInGame: boolean; daily: boolean }
  | { type: "finish"; ticket: string };

export type MetricBatch = { batch: string; events: MetricEvent[] };

export const MAX_BATCH_EVENTS = 10;

export const METRIC_NAMES = ["daily_visitors", "new_visitors", "daily_players", "new_players", "new_game_players", "starts", "finishes"] as const;

export type MetricName = (typeof METRIC_NAMES)[number];

export type MetricRow = { metric: MetricName; game: string; count: number };

export type CountedEvent =
  | { type: "visit"; daily: boolean; first: boolean }
  | { type: "start"; game: string; first: boolean; firstInGame: boolean; daily: boolean }
  | { type: "finish"; game: string };

export function metricRows(events: readonly CountedEvent[]): MetricRow[] {
  const totals = new Map<string, MetricRow>();
  const add = (metric: MetricName, game = "") => {
    const key = `${metric}|${game}`;
    const row = totals.get(key);
    if (row) row.count += 1;
    else totals.set(key, { metric, game, count: 1 });
  };
  for (const event of events) {
    if (event.type === "visit") {
      if (event.daily) add("daily_visitors");
      if (event.first) add("new_visitors");
    } else if (event.type === "start") {
      add("starts", event.game);
      if (event.daily) add("daily_players");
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
