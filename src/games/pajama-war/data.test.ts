import { describe, expect, it } from "vitest";
import { loadStats, saveStats } from "./storage";

const KEY = "canal404:pajama-war:v1";

describe("Guerra do Pijama stats", () => {
  it("save and load wins per kid and arena challenges", () => {
    const stats = { wins: { deco: 2, bruno: 0, mila: 1 }, matches: 5, lastKid: "mila" as const, hints: ["ricochet" as const], feats: { living: ["bank" as const] }, wonWith: { bedroom: ["deco" as const, "mila" as const] } };
    saveStats(stats);
    expect(loadStats()).toEqual(stats);
  });

  it("drop challenges that do not belong to their arena", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ version: 2, feats: { bedroom: ["dodges", "bank", "nope"], living: "bank", moon: ["streak"] }, wonWith: { attic: ["bruno", "zed", "bruno"], yard: [] } }));
    const stats = loadStats();
    expect(stats.feats).toEqual({ bedroom: ["dodges"] });
    expect(stats.wonWith).toEqual({ attic: ["bruno"] });
  });

  it("fill missing fields from older saves", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ wins: { nico: 3 } }));
    expect(loadStats()).toEqual({ wins: { deco: 0, bruno: 3, mila: 0 }, matches: 0, lastKid: null, hints: [], feats: {}, wonWith: {} });
  });

  it("upgrade a save written before versions existed", () => {
    const old = JSON.stringify({ wins: { lia: 4 }, matches: 6, lastKid: "lia" });
    window.localStorage.setItem(KEY, old);
    expect(loadStats()).toEqual({ wins: { deco: 4, bruno: 0, mila: 0 }, matches: 6, lastKid: "deco", hints: [], feats: {}, wonWith: {} });
    expect(JSON.parse(window.localStorage.getItem(KEY)!)).toMatchObject({ version: 2, matches: 6 });
    const backups = Object.keys(window.localStorage).filter((k) => k.startsWith(`${KEY}:backup:v0:`));
    expect(backups.map((k) => window.localStorage.getItem(k))).toEqual([old]);
  });

  it("hand the old guest kids' wins to the cast member in the same slot", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ version: 1, wins: { lia: 39, nico: 5, bia: 4 }, matches: 60, lastKid: "nico", wonWith: { attic: ["lia", "bia"], yard: ["nico"] } }));
    expect(loadStats()).toMatchObject({ wins: { deco: 39, bruno: 5, mila: 4 }, matches: 60, lastKid: "bruno", wonWith: { attic: ["deco", "mila"], yard: ["bruno"] } });
  });

  it("recover from a corrupted save", () => {
    window.localStorage.setItem(KEY, "oops");
    expect(loadStats().matches).toBe(0);
  });

  it("never share the empty record between loads", () => {
    loadStats().wins.deco = 9;
    expect(loadStats().wins.deco).toBe(0);
  });

  it("never share challenge lists between loads", () => {
    saveStats({ ...loadStats(), feats: { yard: ["grabs"] } });
    loadStats().feats.yard!.push("giantKo");
    expect(loadStats().feats.yard).toEqual(["grabs"]);
  });
});
