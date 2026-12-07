import { GAME_SLUGS, isGameSlug } from "@/lib/competition/boards";
import umami from "./umami-baseline.json";

export const METHODOLOGY_URL = "https://github.com/maricastroc/canal-404/blob/main/docs/metrics.md";

type Counts = Record<string, number>;

type DayTotals = {
  daily_visitors: number;
  new_visitors: number;
  daily_players: number;
  new_players: number;
  new_game_players: Counts;
  starts: Counts;
  finishes: Counts;
};

export type Baseline = { from: string; cutover: string; days: Record<string, DayTotals> };

export type StoredRow = { day: string; metric: string; game: string; count: number };

export type DailyMetrics = {
  day: string;
  source: "umami" | "site";
  visitors: number;
  newVisitors: number;
  players: number;
  newPlayers: number;
  starts: number;
  finishes: number;
};

export type GameMetrics = { game: string; players: number; starts: number; finishes: number };

export type MetricsSummary = {
  from: string;
  cutover: string;
  updatedAt: string;
  methodology: string;
  totals: { visitors: number; players: number; starts: number; finishes: number; conversion: number | null };
  games: GameMetrics[];
  daily: DailyMetrics[];
};

export const BASELINE: Baseline = umami;

const sum = (counts: Counts) => Object.values(counts).reduce((total, n) => total + n, 0);

function emptyDay(): DayTotals {
  return { daily_visitors: 0, new_visitors: 0, daily_players: 0, new_players: 0, new_game_players: {}, starts: {}, finishes: {} };
}

function addRow(day: DayTotals, row: StoredRow) {
  if (row.metric === "new_game_players" || row.metric === "starts" || row.metric === "finishes") {
    if (isGameSlug(row.game)) day[row.metric][row.game] = (day[row.metric][row.game] ?? 0) + row.count;
  } else if (row.metric === "daily_visitors" || row.metric === "new_visitors" || row.metric === "daily_players" || row.metric === "new_players") {
    day[row.metric] += row.count;
  }
}

export function summarize(rows: readonly StoredRow[], now: Date, baseline: Baseline = BASELINE): MetricsSummary {
  const days = new Map<string, { source: DailyMetrics["source"]; totals: DayTotals }>();
  for (const [day, totals] of Object.entries(baseline.days)) {
    if (day >= baseline.from && day < baseline.cutover) days.set(day, { source: "umami", totals });
  }
  for (const row of rows) {
    if (row.day < baseline.cutover) continue;
    const entry = days.get(row.day) ?? { source: "site" as const, totals: emptyDay() };
    addRow(entry.totals, row);
    days.set(row.day, entry);
  }

  const daily: DailyMetrics[] = [...days.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, { source, totals }]) => ({
      day,
      source,
      visitors: totals.daily_visitors,
      newVisitors: totals.new_visitors,
      players: totals.daily_players,
      newPlayers: totals.new_players,
      starts: sum(totals.starts),
      finishes: sum(totals.finishes),
    }));

  const games: GameMetrics[] = GAME_SLUGS.map((game) => {
    let players = 0;
    let starts = 0;
    let finishes = 0;
    for (const { totals } of days.values()) {
      players += totals.new_game_players[game] ?? 0;
      starts += totals.starts[game] ?? 0;
      finishes += totals.finishes[game] ?? 0;
    }
    return { game, players, starts, finishes };
  }).sort((a, b) => b.players - a.players || b.starts - a.starts || a.game.localeCompare(b.game));

  const visitors = daily.reduce((total, d) => total + d.newVisitors, 0);
  const players = daily.reduce((total, d) => total + d.newPlayers, 0);
  return {
    from: baseline.from,
    cutover: baseline.cutover,
    updatedAt: now.toISOString(),
    methodology: METHODOLOGY_URL,
    totals: {
      visitors,
      players,
      starts: daily.reduce((total, d) => total + d.starts, 0),
      finishes: daily.reduce((total, d) => total + d.finishes, 0),
      conversion: visitors > 0 ? Math.round((players / visitors) * 1000) / 1000 : null,
    },
    games,
    daily,
  };
}
