import { describe, expect, it } from "vitest";
import type { LevelMeta } from "@/games/registry";
import { computeLevelProgress } from "./levelProgress";

const levels: LevelMeta[] = [
  { id: "a", title: "A", goal: "" },
  { id: "b", title: "B", goal: "" },
  { id: "c", title: "C", goal: "" },
  { id: "x", title: "X", goal: "", season: { from: "12-01", until: "01-06" } },
];

const now = new Date("2026-12-08T12:00:00");

describe("level unlocking", () => {
  it("opens the next level after a win only, by default", () => {
    expect(computeLevelProgress(levels, { a: { stars: 0, done: true } }, now)?.unlocked).toBe(0);
    expect(computeLevelProgress(levels, { a: { stars: 1 } }, now)?.unlocked).toBe(1);
  });

  it("opens the next level after any finish when the game unlocks on finish", () => {
    const progress = computeLevelProgress(levels, { a: { stars: 0, done: true }, b: { stars: 0, done: true } }, now, true);
    expect(progress?.unlocked).toBe(2);
    expect(progress?.suggested).toBe(2);
    expect(computeLevelProgress(levels, { x: { stars: 0, done: true } }, now, true)?.unlocked).toBe(0);
  });
});
