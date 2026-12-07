import { describe, expect, it } from "vitest";
import { BASELINE, summarize, type Baseline } from "./summary";

const NOW = new Date("2026-12-09T12:00:00Z");

const day = (overrides: Partial<Baseline["days"][string]> = {}) => ({
  daily_visitors: 0,
  new_visitors: 0,
  daily_players: 0,
  new_players: 0,
  new_game_players: {},
  starts: {},
  finishes: {},
  ...overrides,
});

const baseline: Baseline = {
  from: "2026-12-01",
  cutover: "2026-12-07",
  days: {
    "2026-11-30": day({ daily_visitors: 50, new_visitors: 50 }),
    "2026-12-05": day({ daily_visitors: 10, new_visitors: 8, daily_players: 4, new_players: 3, new_game_players: { "food-fight": 3 }, starts: { "food-fight": 6 }, finishes: { "food-fight": 5 } }),
    "2026-12-06": day({ daily_visitors: 5, new_visitors: 4, daily_players: 2, new_players: 1, new_game_players: { "pajama-war": 1 }, starts: { "pajama-war": 2 } }),
    "2026-12-07": day({ daily_visitors: 99, new_visitors: 99 }),
  },
};

describe("public usage summary", () => {
  it("takes Umami before the cutover day and the channel's own totals from it on, never both", () => {
    const summary = summarize(
      [
        { day: "2026-12-06", metric: "new_visitors", game: "", count: 7 },
        { day: "2026-12-07", metric: "daily_visitors", game: "", count: 6 },
        { day: "2026-12-07", metric: "new_visitors", game: "", count: 2 },
        { day: "2026-12-07", metric: "daily_players", game: "", count: 3 },
        { day: "2026-12-07", metric: "new_players", game: "", count: 1 },
        { day: "2026-12-07", metric: "new_game_players", game: "pajama-war", count: 1 },
        { day: "2026-12-07", metric: "starts", game: "pajama-war", count: 4 },
        { day: "2026-12-07", metric: "starts", game: "not-a-game", count: 40 },
        { day: "2026-12-07", metric: "made_up", game: "", count: 40 },
        { day: "2026-12-08", metric: "finishes", game: "food-fight", count: 2 },
      ],
      NOW,
      baseline,
    );
    expect(summary.daily).toEqual([
      { day: "2026-12-05", source: "umami", visitors: 10, newVisitors: 8, players: 4, newPlayers: 3, starts: 6, finishes: 5 },
      { day: "2026-12-06", source: "umami", visitors: 5, newVisitors: 4, players: 2, newPlayers: 1, starts: 2, finishes: 0 },
      { day: "2026-12-07", source: "site", visitors: 6, newVisitors: 2, players: 3, newPlayers: 1, starts: 4, finishes: 0 },
      { day: "2026-12-08", source: "site", visitors: 0, newVisitors: 0, players: 0, newPlayers: 0, starts: 0, finishes: 2 },
    ]);
    expect(summary.totals).toEqual({ visitors: 14, players: 5, starts: 12, finishes: 7, conversion: 0.357 });
    expect(summary.games.slice(0, 2)).toEqual([
      { game: "food-fight", players: 3, starts: 6, finishes: 7 },
      { game: "pajama-war", players: 2, starts: 6, finishes: 0 },
    ]);
    expect(summary.games).toHaveLength(9);
  });

  it("ships an Umami baseline that ends before its cutover day", () => {
    expect(Object.keys(BASELINE.days).every((d) => d >= BASELINE.from && d < BASELINE.cutover)).toBe(true);
    const summary = summarize([], NOW);
    expect(summary.totals.players).toBe(Object.values(BASELINE.days).reduce((total, d) => total + d.new_players, 0));
    expect(summary.totals.players).toBeLessThanOrEqual(summary.totals.visitors);
  });
});
