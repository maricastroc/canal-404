import { describe, expect, it } from "vitest";
import type { LevelMeta } from "@/games/registry";
import { computeLevelProgress } from "./levelProgress";

const levels: LevelMeta[] = [
  { id: "a", title: "A", goal: "" },
  { id: "b", title: "B", goal: "" },
  { id: "c", title: "C", goal: "" },
  { id: "x", title: "X", goal: "", season: { from: "12-01", until: "01-06" } },
];

describe("level unlocking", () => {
  it("opens the next level after a win only, by default", () => {
    expect(computeLevelProgress(levels, { a: { stars: 0, done: true } })?.unlocked).toBe(0);
    expect(computeLevelProgress(levels, { a: { stars: 1 } })?.unlocked).toBe(1);
  });

  it("opens the next level after any finish when the game unlocks on finish", () => {
    const progress = computeLevelProgress(levels, { a: { stars: 0, done: true }, b: { stars: 0, done: true } }, true);
    expect(progress?.unlocked).toBe(2);
    expect(progress?.suggested).toBe(2);
    expect(computeLevelProgress(levels, { x: { stars: 0, done: true } }, true)?.unlocked).toBe(0);
  });

  it("suggests the level a link names when the player can open it", () => {
    expect(computeLevelProgress(levels, undefined, false, "x")?.suggested).toBe(3);
    expect(computeLevelProgress(levels, undefined, false, "c")?.suggested).toBe(0);
    expect(computeLevelProgress(levels, undefined, false, "nope")?.suggested).toBe(0);
  });
});
