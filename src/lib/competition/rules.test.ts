import { describe, expect, it } from "vitest";
import type { PlacedPart } from "@/games/bad-ideas-lab/geometry";
import { attemptBonus, labScore, LEVELS as LAB_LEVELS, starsFor } from "@/games/bad-ideas-lab/levels";
import { resortResult } from "@/games/off-air-vacation/config";
import { SOLUTIONS, GOLDEN_STEPS } from "@/games/bad-ideas-lab/solutions";
import { LEVELS as RECESS_LEVELS } from "@/games/operation-recess/levels";
import { traceFor } from "@/games/operation-recess/testing";
import type { RecessReplay } from "@/games/types";
import { recessStars } from "@/games/operation-recess/score";
import { STEP_MS, type ProjectileId } from "@/games/dead-end-street/config";
import { SOLUTIONS as STREET } from "@/games/dead-end-street/solutions";
import { replayStreet, StreetSim, type Launch } from "@/games/dead-end-street/sim";
import { CART_IDS, RIVAL_RULES } from "@/games/downhill-derby/sim/carts";
import { buildCourse } from "@/games/downhill-derby/sim/courses";
import { RIVAL_PARAMS, cloneParams } from "@/games/downhill-derby/sim/params";
import { simulateLog } from "@/games/downhill-derby/sim/replay";
import { STEP_HZ } from "@/games/downhill-derby/sim/sim";
import { replayDownhill, rivalTimes } from "@/games/downhill-derby/sim/judge";
import { pickFitas } from "@/games/downhill-derby/sim/pick";
import { RIVALS as ANTENA_RIVALS } from "@/games/downhill-derby/sim/rivals-antena";
import { RIVALS as ARLINDO_RIVALS } from "@/games/downhill-derby/sim/rivals-arlindo";
import { RIVALS as ARRAIA_RIVALS } from "@/games/downhill-derby/sim/rivals-arraia";
import { RIVALS as CHRISTMAS_RIVALS } from "@/games/downhill-derby/sim/rivals-christmas";
import { RIVALS as FEIRA_RIVALS } from "@/games/downhill-derby/sim/rivals-feira";
import { RACE_COURSES, RACE_SLOTS, slotDef } from "@/games/downhill-derby/sim/score";
import { KNOWN_RUNS, type KnownRun } from "@/games/downhill-derby/sim/solutions";
import { encodeTape, decodeTape } from "@/games/downhill-derby/sim/tapes";
import { encodeMoves, replayNight } from "@/games/past-bedtime/sim/judge";
import { LEVELS as NIGHT_LEVELS } from "@/games/past-bedtime/sim/levels";
import { partScore, partStars } from "@/games/past-bedtime/sim/score";
import { canMove, createSim } from "@/games/past-bedtime/sim/sim";
import { solve } from "@/games/past-bedtime/sim/solver";
import type { Dir } from "@/games/past-bedtime/sim/types";
import { judge as judgeTalent, replay as replayTalent, runScore, runStats, type TapLog } from "@/games/talent-show/sim/judge";
import type { SongId } from "@/games/talent-show/song/notation";
import { compiledSong, SONG_ORDER } from "@/games/talent-show/song/songs";
import { EVENTS as LUNCH_EVENTS, LUNCH_LADY, OPENING_ORDER, RUNNING_ORDERS } from "@/games/food-fight/config";
import { PLAYABLE } from "@/games/registry";
import { boardId, judgeRun, metricValues, RULES, type RankKey, type RunClaim } from "./rules";

const RECESS_MONITORS = Object.fromEntries(RECESS_LEVELS.map((l) => [l.id, l.enemies.length]));

function compare(a: RankKey, b: RankKey) {
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return b[i] - a[i];
  return 0;
}

function ok(verdict: ReturnType<typeof judgeRun>) {
  if (!verdict.ok) throw new Error(`${verdict.reason}: ${verdict.detail}`);
  return verdict;
}

function street(level: keyof typeof STREET, launches: Launch[] = STREET[level], claim: Partial<RunClaim> = {}): RunClaim {
  const replay = replayStreet(level, launches);
  if (!replay.ok) throw new Error(replay.problem);
  const { won, score, stars, stats } = replay.tally;
  return { won, score, stars, stats: { ...stats, timeMs: 30_000 }, replay: { kind: "street-launches", version: 2, launches }, ...claim };
}

function streetLog(level: string, shots: [ProjectileId, number, number][]) {
  const sim = new StreetSim(level);
  sim.start();
  for (const [ammo, angle, power] of shots) {
    while (sim.step());
    sim.launch(angle, power, ammo);
  }
  const launches = sim.launches.map((l) => ({ ...l }));
  sim.destroy();
  return launches;
}

function derby(run: KnownRun, rivals = [0, 0, 0], tape = run.tape, claim: Partial<RunClaim> = {}): RunClaim {
  const replay = replayDownhill(run.course, run.cart, run.tape, rivals);
  if (!replay.ok) throw new Error(replay.problem);
  const t = replay.tally;
  const { crashes, show, hits, perfect, bestSeq } = t.stats;
  return { won: t.won, score: t.score, stars: t.stars, stats: { timeMs: t.timeMs, place: t.place, crashes, show, hits, perfect, bestSeq }, replay: { kind: "downhill-run", version: 1, cart: run.cart, tape, rivals }, ...claim };
}

function racedAt(course: KnownRun["course"], cart: KnownRun["cart"], pace: number) {
  const rivals = { arlindo: ARLINDO_RIVALS, feira: FEIRA_RIVALS, antena: ANTENA_RIVALS, arraia: ARRAIA_RIVALS, christmas: CHRISTMAS_RIVALS }[course];
  const ladder = (slot: (typeof RACE_SLOTS)[number]) => slotDef(rivals, slot, cart)!.fitas;
  const picks = pickFitas(course, cart, { lina: ladder("lina"), bruno: ladder("bruno"), mila: ladder("mila") }, { lina: pace - 1.2, bruno: pace + 0.8, mila: pace - 0.3 });
  return [picks.lina, picks.bruno, picks.mila];
}

function lab(level: string, parts: { type: string; x: number; y: number; rot: number }[], steps: number, runs = 2): RunClaim {
  const def = LAB_LEVELS.find((l) => l.id === level)!;
  const inventory = Object.values(def.inventory).reduce((a, b) => a + (b ?? 0), 0);
  return {
    won: true,
    score: labScore(inventory, parts.length, runs),
    stars: starsFor(parts.length, def.par),
    stats: { parts: parts.length, inventory, par: def.par, runs, steps },
    replay: { kind: "lab-placements", version: 1, parts },
  };
}

function lunch(overrides: Partial<Record<string, number>> = {}): RunClaim {
  const s = {
    hits: 30,
    hitPoints: 4800,
    interrupts: 5,
    interruptPoints: 1000,
    comboPoints: 1200,
    lives: 2,
    hitsTaken: 1,
    lunchLadyHits: 0,
    bestStreak: 9,
    throws: 44,
    timeMs: 75_000,
    ...overrides,
  } as Record<string, number>;
  const won = s.lives > 0;
  const score = Math.max(0, s.hitPoints + s.interruptPoints + s.comboPoints + (won ? s.lives * 300 : 0) + (won && s.hitsTaken === 0 && s.hits >= 20 ? 500 : 0) - s.lunchLadyHits * 200);
  return { won, score, stars: won ? (score >= 12500 ? 3 : score >= 9500 ? 2 : 1) : 0, stats: s };
}

function recess(level: string, overrides: Partial<Record<string, number>> = {}, won = true): RunClaim {
  const hits = overrides.hits ?? 1;
  const s = { kills: 3, killPoints: 300, stickers: 2, extras: 0, hits, hearts: won ? Math.max(1, 5 - hits) : 0, resumed: 0, boss: 0, timeMs: 95_000, ...overrides } as Record<string, number>;
  const score = s.killPoints + s.stickers * 50 + s.extras * 10 + (won ? 500 + (s.resumed ? 0 : s.hearts * 100) + (s.boss ? 1500 : 0) : 0);
  return { won, score, stars: recessStars({ won, hits: s.hits, kills: s.kills, monitors: RECESS_MONITORS[level] }), stats: s, replay: traceFor(level, s, won) };
}

function pajama(overrides: Partial<Record<string, number>> = {}): RunClaim {
  const s = { hits: 14, kos: 1, throws: 30, hp: 8, damageTaken: 2, place: 1, timeMs: 52_000, kid: 1, ...overrides } as Record<string, number>;
  const won = s.place === 1;
  const score = s.hits * 100 + s.kos * 250 + (won ? 1000 + s.hp * 50 : s.place === 2 ? 300 : 0);
  return { won, score, stars: won ? (s.hp >= 7 ? 3 : s.hp >= 4 ? 2 : 1) : 0, stats: s };
}

function resort(overrides: Partial<Record<string, number>> = {}): RunClaim {
  const s = { posters: 4, tokens: 3, secrets: 2, discoveries: 11, met: 10, ending: 1, timeMs: 1_900_000, ...overrides } as Record<string, number>;
  const { score, stars } = resortResult({ posters: s.posters, tokens: s.tokens, secrets: s.secrets });
  return { won: true, score, stars, stats: s };
}

describe("boards", () => {
  it("names one board per game or per level, with the rules version", () => {
    expect(boardId("dead-end-street", "domino")).toBe("dead-end-street/domino/v4");
    expect(boardId("bad-ideas-lab", "pixel")).toBe("bad-ideas-lab/pixel/v1");
  });

  it("knows every level the catalog asks tickets for, and no other", () => {
    for (const game of PLAYABLE) {
      const rule = RULES[game.slug as keyof typeof RULES];
      expect(rule.levels ? [...rule.levels] : null, game.slug).toEqual(game.levels?.map((l) => l.id) ?? null);
    }
  });
});

describe("Rua Sem Saída", () => {
  it("replays the launches of a level and ranks by the replayed score, then fewer launches", () => {
    const v = ok(judgeRun("dead-end-street", "surprise-bath", street("surprise-bath")));
    expect(v).toMatchObject({ won: true, score: 1775, stars: 3, eligible: true, verification: "replayed", flags: [] });
    expect(v.rank).toEqual([1775, -2, 0]);
    expect(metricValues("dead-end-street", v.rank)).toEqual([1775, 2]);
    expect(v.evidence).toEqual({ launches: 2, combos: 1, mess: 1, gadgets: 3, won: 1, score: 1775 });
  });

  it("accepts every level's known solution", () => {
    for (const level of Object.keys(STREET) as (keyof typeof STREET)[]) {
      expect(ok(judgeRun("dead-end-street", level, street(level))), level).toMatchObject({ won: true, stars: 3, flags: [] });
    }
  });

  it("needs a level and the launch log format of the campaign", () => {
    expect(judgeRun("dead-end-street", null, street("warm-up"))).toMatchObject({ ok: false, reason: "unknown_level" });
    expect(judgeRun("dead-end-street", "all", street("warm-up"))).toMatchObject({ ok: false, reason: "unknown_level" });
    const old = { ...street("warm-up"), replay: { kind: "street-launches", version: 1, launches: STREET["warm-up"].map(({ at, angle, power }) => ({ at, angle, power })) } } as unknown as RunClaim;
    expect(judgeRun("dead-end-street", "warm-up", old)).toMatchObject({ ok: false, reason: "bad_launches" });
  });

  it("rejects a score the launches did not make and flags stats that do not match", () => {
    expect(judgeRun("dead-end-street", "domino", street("domino", STREET.domino, { score: 9999 }))).toMatchObject({ ok: false, reason: "score_mismatch" });
    expect(judgeRun("dead-end-street", "warm-up", { ...street("domino"), replay: street("warm-up").replay })).toMatchObject({ ok: false, reason: "score_mismatch" });
    const tampered = street("domino");
    expect(ok(judgeRun("dead-end-street", "domino", { ...tampered, stats: { ...tampered.stats, mess: 1 } })).flags).toEqual(["stats_mismatch"]);
  });

  it("rejects missing, malformed and impossible launch logs", () => {
    const claim = street("blocked-path");
    const withLaunches = (launches: unknown[]) => ({ ...claim, replay: { kind: "street-launches" as const, version: 2 as const, launches: launches as Launch[] } });
    const log = STREET["blocked-path"];
    expect(judgeRun("dead-end-street", "blocked-path", { ...claim, replay: undefined })).toMatchObject({ ok: false, reason: "bad_launches" });
    expect(judgeRun("dead-end-street", "blocked-path", withLaunches([{ ...log[0], angle: 9000 }]))).toMatchObject({ ok: false, reason: "bad_launches" });
    expect(judgeRun("dead-end-street", "blocked-path", withLaunches([{ ...log[0], ammo: "tire" }]))).toMatchObject({ ok: false, reason: "bad_launches" });
    expect(judgeRun("dead-end-street", "blocked-path", withLaunches([{ ...log[0], ammo: "rock" }]))).toMatchObject({ ok: false, reason: "bad_launches" });
    expect(judgeRun("dead-end-street", "blocked-path", withLaunches([...log, ...log.map((l) => ({ ...l, at: l.at + 2000 }))]))).toMatchObject({ ok: false, reason: "bad_launches" });
    expect(judgeRun("dead-end-street", "blocked-path", withLaunches([log[0], { ...log[1], at: 40 }]))).toMatchObject({ ok: false, reason: "launches_failed" });
    expect(judgeRun("dead-end-street", "blocked-path", withLaunches(log.slice(0, 2)))).toMatchObject({ ok: false, reason: "launches_failed" });
  });

  it("keeps lost levels off the board", () => {
    const launches = streetLog("warm-up", [
      ["shoe", 8000, 200],
      ["shoe", 8000, 200],
      ["shoe", 8000, 200],
      ["shoe", 8000, 200],
    ]);
    expect(ok(judgeRun("dead-end-street", "warm-up", street("warm-up", launches)))).toMatchObject({ won: false, stars: 0, eligible: false, ineligible: "not_won" });
  });

  it("needs the replayed match time as the minimum time since the ticket", () => {
    const replay = replayStreet("free-for-all", STREET["free-for-all"]);
    if (!replay.ok) throw new Error(replay.problem);
    expect(ok(judgeRun("dead-end-street", "free-for-all", street("free-for-all"))).minElapsedMs).toBe(Math.round(replay.steps * STEP_MS));
  });
});

describe("Laboratório", () => {
  const TWO_RAMPS: PlacedPart[] = [...SOLUTIONS.pixel, { type: "ramp", x: 660, y: 320, rot: 3 }];
  const QUICKER: PlacedPart[] = [{ type: "ramp", x: 680, y: 480, rot: 4 }];

  it("replays the known solution of every level on the server", () => {
    for (const [level, parts] of Object.entries(SOLUTIONS)) {
      const verdict = ok(judgeRun("bad-ideas-lab", level, lab(level, parts, GOLDEN_STEPS[level])));
      expect(verdict).toMatchObject({ verification: "replayed", flags: [] });
      expect(verdict.rank[1]).toBe(-GOLDEN_STEPS[level]);
    }
  });

  it("ranks fewer parts first, then the machine that reaches the goal in fewer steps", () => {
    const one = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", SOLUTIONS.pixel, 256)));
    const two = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", TWO_RAMPS, 256)));
    const faster = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", QUICKER, 248)));
    expect(compare(one.rank, two.rank)).toBeLessThan(0);
    expect(compare(faster.rank, one.rank)).toBeLessThan(0);
    expect(metricValues("bad-ideas-lab", one.rank)).toEqual([1, 256]);
  });

  it("ranks by the steps the server counted, not the steps the browser sent", () => {
    const claimed = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", SOLUTIONS.pixel, 1)));
    expect(metricValues("bad-ideas-lab", claimed.rank)).toEqual([1, 256]);
    expect(claimed.flags).toEqual(["steps_mismatch"]);
    expect(claimed.minElapsedMs).toBe(Math.round(256 * (1000 / 60)));
  });

  it("hands the server's steps and the parts the ball never touched as mission evidence", () => {
    const idle = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", TWO_RAMPS, 1)));
    expect(idle.evidence).toEqual({ won: 1, score: idle.score, parts: 2, steps: 256, untouched: 1 });
    const both: PlacedPart[] = [...SOLUTIONS.pixel, { type: "ramp", x: 740, y: 520, rot: 4 }];
    expect(ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", both, 237))).evidence).toMatchObject({ parts: 2, steps: 237, untouched: 0 });
  });

  it("rejects a machine that can be built but does not reach the goal", () => {
    expect(judgeRun("bad-ideas-lab", "pixel", lab("pixel", [{ type: "ramp", x: 620, y: 420, rot: 0 }], 300))).toMatchObject({ ok: false, reason: "replay_failed" });
  });

  it("leaves the attempt bonus out of the ranking", () => {
    const first = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", SOLUTIONS.pixel, 400, 1)));
    const later = ok(judgeRun("bad-ideas-lab", "pixel", lab("pixel", SOLUTIONS.pixel, 400, 7)));
    expect(first.score).toBe(later.score + attemptBonus(1));
    expect(first.rank).toEqual(later.rank);
  });

  it("keeps the practice level off the board", () => {
    expect(ok(judgeRun("bad-ideas-lab", "test", lab("test", SOLUTIONS.test, 200)))).toMatchObject({ eligible: false, ineligible: "practice" });
  });

  it("rejects machines that could not be built in the level", () => {
    const outside = lab("pixel", [{ type: "ramp", x: 40, y: 40, rot: 4 }], 300);
    expect(judgeRun("bad-ideas-lab", "pixel", outside)).toMatchObject({ ok: false, reason: "bad_replay" });
    const offGrid = lab("pixel", [{ type: "ramp", x: 621, y: 420, rot: 4 }], 300);
    expect(judgeRun("bad-ideas-lab", "pixel", offGrid)).toMatchObject({ ok: false, reason: "bad_replay" });
    const notInStock = lab("pixel", [{ type: "fan", x: 620, y: 420, rot: 0 }], 300);
    expect(judgeRun("bad-ideas-lab", "pixel", notInStock)).toMatchObject({ ok: false, reason: "bad_replay" });
    const stacked = lab("pixel", [SOLUTIONS.pixel[0], SOLUTIONS.pixel[0]], 300);
    expect(judgeRun("bad-ideas-lab", "pixel", stacked)).toMatchObject({ ok: false, reason: "bad_replay" });
    const missing = { ...lab("pixel", SOLUTIONS.pixel, 300), replay: undefined };
    expect(judgeRun("bad-ideas-lab", "pixel", missing)).toMatchObject({ ok: false, reason: "bad_replay" });
  });

  it("rejects runs longer than the machine timeout and unknown levels", () => {
    expect(judgeRun("bad-ideas-lab", "pixel", lab("pixel", SOLUTIONS.pixel, 900))).toMatchObject({ ok: false, reason: "bad_stats" });
    expect(judgeRun("bad-ideas-lab", "attic", lab("pixel", SOLUTIONS.pixel, 300))).toMatchObject({ ok: false, reason: "unknown_level" });
  });

  it("needs the replayed time as the minimum time since the ticket", () => {
    expect(ok(judgeRun("bad-ideas-lab", "juice", lab("juice", SOLUTIONS.juice, 112))).minElapsedMs).toBe(Math.round(112 * (1000 / 60)));
  });
});

describe("Guerra de Lanche", () => {
  it("recomputes the score and breaks ties by puddings taken, then the streak", () => {
    const v = ok(judgeRun("food-fight", null, lunch()));
    expect(v.score).toBe(4800 + 1000 + 1200 + 600);
    const clean = ok(judgeRun("food-fight", null, lunch({ hitsTaken: 0, lives: 3, hitPoints: 3800 })));
    const messy = ok(judgeRun("food-fight", null, lunch({ hitsTaken: 1, lives: 2, hitPoints: 4600 })));
    expect(clean.score).toBe(messy.score);
    expect(compare(clean.rank, messy.rank)).toBeLessThan(0);
    const streak = ok(judgeRun("food-fight", null, lunch({ bestStreak: 10 })));
    expect(compare(streak.rank, v.rank)).toBeLessThan(0);
    const ducked = { hits: 0, hitPoints: 0, interrupts: 0, interruptPoints: 0, comboPoints: 0, bestStreak: 0, throws: 0, lives: 3, hitsTaken: 0 };
    expect(ok(judgeRun("food-fight", null, lunch(ducked))).score).toBe(900);
  });

  it("subtracts the lunch lady and never goes below zero", () => {
    const v = ok(judgeRun("food-fight", null, lunch({ hits: 1, hitPoints: 100, interrupts: 0, interruptPoints: 0, comboPoints: 0, lives: 0, hitsTaken: 3, lunchLadyHits: 3, bestStreak: 1, throws: 5, timeMs: 30_000 })));
    expect(v.score).toBe(0);
    expect(v).toMatchObject({ eligible: false, ineligible: "no_points" });
  });

  it("rejects a round that ends before the bell and impossible numbers", () => {
    expect(judgeRun("food-fight", null, lunch({ timeMs: 40_000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ throws: 10 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ hitPoints: 60_000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ interruptPoints: 900 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ lives: 3, hitsTaken: 0, comboPoints: 30 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("refuses a best streak that its combo points could not pay for", () => {
    expect(judgeRun("food-fight", null, lunch({ bestStreak: 13 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(ok(judgeRun("food-fight", null, lunch({ bestStreak: 12 }))).evidence).toMatchObject({ bestStreak: 12 });
  });

  it("hands the mission evidence from the checked stats", () => {
    expect(ok(judgeRun("food-fight", null, lunch())).evidence).toEqual({ won: 1, score: 7600, bestStreak: 9, hitsTaken: 1, lunchLadyHits: 0, interrupts: 5, misses: 14 });
  });

  it("accepts a real bot round and rejects what its limits cannot produce", () => {
    const real = { hits: 49, hitPoints: 7150, interrupts: 4, interruptPoints: 800, comboPoints: 1860, lives: 1, hitsTaken: 3, napkins: 1, lunchLadyHits: 2, bestStreak: 7, throws: 67, timeMs: 75_015 };
    expect(ok(judgeRun("food-fight", null, lunch(real))).score).toBe(9710);
    expect(judgeRun("food-fight", null, lunch({ ...real, napkins: 0 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ ...real, napkins: 2 }))).toMatchObject({ ok: false, reason: "bad_stats" });
    expect(judgeRun("food-fight", null, lunch({ ...real, throws: 400 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ ...real, comboPoints: 3000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ ...real, hits: 200, hitPoints: 20_000, throws: 300 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("knows what an early loss could not have had yet", () => {
    const lost = { hits: 11, hitPoints: 1100, interrupts: 7, interruptPoints: 1400, comboPoints: 0, lives: 0, hitsTaken: 3, lunchLadyHits: 1, bestStreak: 1, throws: 29, timeMs: 19_349 };
    expect(ok(judgeRun("food-fight", null, lunch(lost))).score).toBe(2300);
    expect(judgeRun("food-fight", null, lunch({ ...lost, hitPoints: 1700 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ ...lost, napkins: 1, hitsTaken: 4 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    const early = { hits: 6, hitPoints: 600, interrupts: 2, interruptPoints: 400, comboPoints: 60, lives: 0, hitsTaken: 3, lunchLadyHits: 0, bestStreak: 3, throws: 12, timeMs: 4_500 };
    ok(judgeRun("food-fight", null, lunch(early)));
    expect(judgeRun("food-fight", null, lunch({ ...early, hitPoints: 650 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ ...early, lunchLadyHits: 1, throws: 13 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("food-fight", null, lunch({ ...early, hits: 20, hitPoints: 2000, throws: 30, interrupts: 0, interruptPoints: 0 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("accepts the early brawl and its napkin in every running order", () => {
    for (const { brawl, lady } of [OPENING_ORDER, ...RUNNING_ORDERS]) {
      expect(brawl).toBeGreaterThanOrEqual(LUNCH_EVENTS.brawlFrom);
      expect(lady[0]).toBeGreaterThanOrEqual(LUNCH_LADY.from);
    }
    const helped = { hits: 14, hitPoints: 2900, interrupts: 1, interruptPoints: 200, comboPoints: 60, lives: 0, hitsTaken: 4, napkins: 1, lunchLadyHits: 0, bestStreak: 3, throws: 30, timeMs: 30_000 };
    ok(judgeRun("food-fight", null, lunch(helped)));
    expect(judgeRun("food-fight", null, lunch({ ...helped, timeMs: 26_000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("counts the big rival's first hit even without a knockout", () => {
    ok(judgeRun("food-fight", null, lunch({ hits: 0, hitPoints: 50, interrupts: 0, interruptPoints: 0, comboPoints: 0, bestStreak: 0, throws: 3, lives: 0, hitsTaken: 3, timeMs: 40_000 })));
  });
});

describe("Operação: Recreio", () => {
  it("ranks the score first, then fewer hits, then the fastest clear", () => {
    const clean = ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 0, timeMs: 120_000 })));
    const quick = ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 2, timeMs: 60_000 })));
    const quicker = ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 0, timeMs: 90_000 })));
    const runner = ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 0, kills: 0, killPoints: 0, timeMs: 60_000 })));
    const fighter = ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 1, timeMs: 120_000 })));
    expect(compare(clean.rank, quick.rank)).toBeLessThan(0);
    expect(compare(quicker.rank, clean.rank)).toBeLessThan(0);
    expect(compare(fighter.rank, runner.rank)).toBeLessThan(0);
    expect(metricValues("operation-recess", clean.rank)).toEqual([clean.score, 0, 120_000]);
    expect(Object.is(metricValues("operation-recess", clean.rank)[1], 0)).toBe(true);
  });

  it("keeps resumed and lost runs off the board", () => {
    expect(ok(judgeRun("operation-recess", "corridor", recess("corridor", { resumed: 1 })))).toMatchObject({ eligible: false, ineligible: "resumed" });
    expect(ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 5 }, false)))).toMatchObject({ eligible: false, ineligible: "not_won" });
  });

  it("checks hearts against bumps and the level's snacks", () => {
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 0, hearts: 3 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 3, hearts: 3 })));
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 3, hearts: 4 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    ok(judgeRun("operation-recess", "yard", recess("yard", { hits: 3, hearts: 4 })));
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 4 }, false))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 5, hearts: 1 }, false))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("counts waves returned to the lookout, and a monitor twice only after the bell", () => {
    ok(judgeRun("operation-recess", "corridor", recess("corridor", { extras: 2 })));
    ok(judgeRun("operation-recess", "yard", recess("yard", { extras: 3 })));
    ok(judgeRun("operation-recess", "corridor", recess("corridor", { kills: 7, killPoints: 700, resumed: 1, hearts: 5 })));
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { kills: 7, killPoints: 700 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("reports bumps, the bell and what was left behind as mission evidence", () => {
    const v = ok(judgeRun("operation-recess", "yard", recess("yard", { kills: 9, killPoints: 4 * 100 + 5 * 150, stickers: 4, hits: 0 })));
    expect(v.evidence).toEqual({ bumps: 0, resumed: 0, timeMs: 95_000, stickersLeft: 0, monitorsLeft: 0, won: 1, score: v.score });
    const left = ok(judgeRun("operation-recess", "corridor", recess("corridor")));
    expect(left.evidence).toMatchObject({ bumps: 1, stickersLeft: 2, monitorsLeft: 3 });
  });

  it("needs a timeline of the run that fits the level", () => {
    const run = recess("corridor", { kills: 6, killPoints: 600, hits: 0, hearts: 5 });
    ok(judgeRun("operation-recess", "corridor", run));
    const trace = run.replay as RecessReplay;
    const rejected = (replay: Partial<RecessReplay> | undefined) => judgeRun("operation-recess", "corridor", { ...run, replay: replay && { ...trace, ...replay } });
    expect(rejected(undefined)).toMatchObject({ ok: false, reason: "bad_trace" });
    expect(rejected({ kills: [[1000, 5], ...trace.kills.slice(0, 5)] })).toMatchObject({ ok: false, reason: "bad_trace", detail: "monitor cedo demais" });
    expect(rejected({ kills: trace.kills.map(([t]) => [t, 0] as [number, number]) })).toMatchObject({ ok: false, reason: "bad_trace" });
    expect(rejected({ hits: [3000] })).toMatchObject({ ok: false, reason: "bad_trace", detail: "batidas não conferem" });
    expect(rejected({ bells: [] })).toMatchObject({ ok: false, reason: "bad_trace", detail: "sino pulado" });
    const boss = recess("office", { kills: 6, killPoints: 800, stickers: 1, hits: 3, hearts: 3, boss: 1, timeMs: 150_000 });
    ok(judgeRun("operation-recess", "office", boss));
    expect(judgeRun("operation-recess", "office", { ...boss, replay: { ...(boss.replay as RecessReplay), arena: 148_000 } })).toMatchObject({ ok: false, reason: "bad_trace", detail: "chefe vencido rápido demais" });
  });

  it("gives the third star only for knocking out every monitor of the level", () => {
    expect(RECESS_MONITORS).toEqual({ corridor: 6, yard: 9, library: 8, office: 9 });
    const runner = recess("corridor", { hits: 0, kills: 0, killPoints: 0 });
    expect(ok(judgeRun("operation-recess", "corridor", runner)).stars).toBe(2);
    expect(judgeRun("operation-recess", "corridor", { ...runner, stars: 3 })).toMatchObject({ ok: false, reason: "score_mismatch" });
    expect(ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 3, hearts: 2, kills: 6, killPoints: 600 }))).stars).toBe(3);
    expect(ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 0, kills: 5, killPoints: 500 }))).stars).toBe(2);
    expect(ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 4, hearts: 1, kills: 6, killPoints: 600 }))).stars).toBe(2);
    expect(ok(judgeRun("operation-recess", "corridor", recess("corridor", { hits: 4, hearts: 1 }))).stars).toBe(1);
    expect(ok(judgeRun("operation-recess", "yard", recess("yard", { kills: 9, killPoints: 4 * 100 + 5 * 150, hits: 2, hearts: 3 }))).stars).toBe(3);
  });

  it("checks the boss flag, kill points and the shortest possible run", () => {
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { boss: 1 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    ok(judgeRun("operation-recess", "office", recess("office", { boss: 1 })));
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { killPoints: 310 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("operation-recess", "corridor", recess("corridor", { timeMs: 3000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });
});

describe("Guerra do Pijama", () => {
  it("ranks more energy first, then the fastest win", () => {
    const strong = ok(judgeRun("pajama-war", "living", pajama({ hp: 9, timeMs: 80_000 })));
    const fast = ok(judgeRun("pajama-war", "living", pajama({ hp: 8, timeMs: 40_000 })));
    const faster = ok(judgeRun("pajama-war", "living", pajama({ hp: 9, timeMs: 60_000 })));
    expect(compare(strong.rank, fast.rank)).toBeLessThan(0);
    expect(compare(faster.rank, strong.rank)).toBeLessThan(0);
  });

  it("only ranks wins and checks the throw rhythm of the chosen kid", () => {
    expect(ok(judgeRun("pajama-war", "bedroom", pajama({ place: 2, hp: 0, damageTaken: 10 })))).toMatchObject({ eligible: false, ineligible: "not_won" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ place: 2, hp: 3 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ throws: 200, timeMs: 30_000, kid: 0 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ hits: 40, throws: 30 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("checks energy against the pillows taken and knockouts against the final place", () => {
    expect(judgeRun("pajama-war", "bedroom", pajama({ hp: 6, damageTaken: 2 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ hp: 9, damageTaken: 0 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    ok(judgeRun("pajama-war", "bedroom", pajama({ hp: 10, damageTaken: 0 })));
    ok(judgeRun("pajama-war", "bedroom", pajama({ hp: 9, damageTaken: 6 })));
    expect(judgeRun("pajama-war", "bedroom", pajama({ place: 3, hp: 0, damageTaken: 10, kos: 1 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ place: 2, hp: 0, damageTaken: 10, kos: 2, hits: 20 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("needs the time that the pillows, the windup and the safety after each hit take", () => {
    expect(judgeRun("pajama-war", "bedroom", pajama({ place: 2, hp: 0, damageTaken: 30, timeMs: 10_000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ throws: 5, hits: 5, timeMs: 4_000 }))).toMatchObject({ ok: false, reason: "inconsistent" });
    expect(judgeRun("pajama-war", "bedroom", pajama({ throws: 12, hits: 10, timeMs: 5_500, kid: 1 }))).toMatchObject({ ok: false, reason: "inconsistent" });
  });

  it("reports pillows taken, knockouts, energy and the kid as mission evidence", () => {
    const v = ok(judgeRun("pajama-war", "living", pajama()));
    expect(v.evidence).toEqual({ damageTaken: 2, kos: 1, hp: 8, kid: 1, timeMs: 52_000, misses: 16, won: 1, score: v.score });
  });
});

describe("Férias Fora do Ar", () => {
  it("ranks discoveries, then the shortest playtime", () => {
    const curious = ok(judgeRun("off-air-vacation", null, resort({ secrets: 3, timeMs: 3_000_000 })));
    const quick = ok(judgeRun("off-air-vacation", null, resort({ secrets: 2, timeMs: 900_000 })));
    expect(compare(curious.rank, quick.rank)).toBeLessThan(0);
    expect(curious.minElapsedMs).toBe(0);
  });

  it("rejects an adventure finished in under a minute", () => {
    expect(judgeRun("off-air-vacation", null, resort({ timeMs: 20_000 }))).toMatchObject({ ok: false, reason: "bad_stats" });
  });
});

describe("Ladeira Abaixo", () => {
  const roof = KNOWN_RUNS.arlindoRoof;
  const sewer = KNOWN_RUNS.antenaSewer;

  it("replays the run and ranks the fastest time first, then fewer wipeouts, then show points", () => {
    const v = ok(judgeRun("downhill-derby", "arlindo", derby(roof)));
    expect(v).toMatchObject({ won: true, score: 6875, stars: 3, eligible: true, verification: "replayed", flags: [], minElapsedMs: 33453 });
    expect(v.rank).toEqual([-33453, -0, 5875]);
    expect(metricValues("downhill-derby", v.rank)).toEqual([33453, 0, 5875]);
    expect(boardId("downhill-derby", "arlindo")).toBe("downhill-derby/arlindo/v1");
    expect(ok(judgeRun("downhill-derby", "antena", derby(sewer, racedAt("antena", "mila", 45))))).toMatchObject({ won: true, score: 12750, stars: 3, flags: [] });
  });

  it("places the run against the rival tapes it raced", () => {
    const raced = racedAt("antena", "mila", 45);
    const lina = slotDef(ANTENA_RIVALS, "lina", "mila")!.fitas;
    const quicker = [lina.reduce((best, f, i) => (f.time < lina[best].time ? i : best), 0), raced[1], raced[2]];
    expect(ok(judgeRun("downhill-derby", "antena", derby(sewer, quicker)))).toMatchObject({ stars: 2, score: 12350 });
    expect(judgeRun("downhill-derby", "antena", { ...derby(sewer, quicker), replay: derby(sewer, raced).replay })).toMatchObject({ ok: false, reason: "score_mismatch" });
    expect(judgeRun("downhill-derby", "arlindo", derby(roof, [0, 0, 0], roof.tape, { replay: { kind: "downhill-run", version: 1, cart: "bruno", tape: roof.tape, rivals: [99, 0, 0] } }))).toMatchObject({ ok: false, reason: "bad_run" });
  });

  it("accepts every rival pick a race can make, from the slowest recorded tapes to the fastest Lina", () => {
    const rivals = { arlindo: ARLINDO_RIVALS, feira: FEIRA_RIVALS, antena: ANTENA_RIVALS, arraia: ARRAIA_RIVALS, christmas: CHRISTMAS_RIVALS };
    for (const course of RACE_COURSES) {
      for (const cart of CART_IDS) {
        const ladder = (slot: (typeof RACE_SLOTS)[number]) => slotDef(rivals[course], slot, cart)!.fitas;
        const ladders = { lina: ladder("lina"), bruno: ladder("bruno"), mila: ladder("mila") };
        for (let pace = 25; pace <= 140; pace += 0.1) {
          const picks = pickFitas(course, cart, ladders, { lina: pace - 1.2, bruno: pace + 0.8, mila: pace - 0.3 });
          expect(rivalTimes(course, cart, [picks.lina, picks.bruno, picks.mila])).not.toBeNull();
        }
        const slowest = RACE_SLOTS.map((slot) => ladders[slot].reduce((best, f, i) => (f.time > ladders[slot][best].time ? i : best), 0));
        expect(rivalTimes(course, cart, slowest)).not.toBeNull();
      }
    }
    const fitas = (slot: (typeof RACE_SLOTS)[number]) => slotDef(ARLINDO_RIVALS, slot, "bruno")!.fitas;
    const fastestLina = fitas("lina").reduce((best, f, i, all) => (f.time < all[best].time ? i : best), 0);
    const ok = pickFitas("arlindo", "bruno", { lina: fitas("lina"), bruno: fitas("bruno"), mila: fitas("mila") }, { lina: 50, bruno: 52, mila: 51 });
    expect(rivalTimes("arlindo", "bruno", [fastestLina, ok.bruno, ok.mila])).not.toBeNull();
  });

  it("replays every rival tape to its stored time with the rules it was recorded with", () => {
    const rivals = { arlindo: ARLINDO_RIVALS, feira: FEIRA_RIVALS, antena: ANTENA_RIVALS, arraia: ARRAIA_RIVALS, christmas: CHRISTMAS_RIVALS };
    for (const course of RACE_COURSES) {
      const track = buildCourse(course);
      for (const def of rivals[course]) {
        for (const fita of def.fitas) {
          const frames = simulateLog(track, cloneParams(RIVAL_PARAMS), decodeTape(fita.tape), 0, STEP_HZ * 240, def.start, def.id, RIVAL_RULES[def.id]);
          expect(frames.finishTime).toBe(fita.time);
        }
      }
    }
  }, 60_000);

  it("rejects a score the run did not make and flags stats that do not match", () => {
    expect(judgeRun("downhill-derby", "arlindo", derby(roof, [0, 0, 0], roof.tape, { score: 9999 }))).toMatchObject({ ok: false, reason: "score_mismatch" });
    const claim = derby(roof);
    const v = ok(judgeRun("downhill-derby", "arlindo", { ...claim, stats: { ...claim.stats, timeMs: 30000 } }));
    expect(v.flags).toEqual(["stats_mismatch"]);
    expect(v.rank[0]).toBe(-33453);
  });

  it("rejects missing, malformed and impossible input logs", () => {
    const claim = derby(roof);
    const log = decodeTape(roof.tape);
    const withTape = (tape: string, cart = "bruno") => ({ ...claim, replay: { kind: "downhill-run" as const, version: 1 as const, cart, tape, rivals: [0, 0, 0] } });
    const jump = log.findIndex((v, i) => i % 2 === 1 && (v & 2) !== 0);
    const held = [...log];
    held.splice(jump + 1, 2);
    const late = [...log, log[log.length - 2] + 500, 1];
    expect(judgeRun("downhill-derby", "arlindo", { ...claim, replay: undefined })).toMatchObject({ ok: false, reason: "bad_run" });
    expect(judgeRun("downhill-derby", "arlindo", withTape(roof.tape, "skate"))).toMatchObject({ ok: false, reason: "bad_run" });
    expect(judgeRun("downhill-derby", "arlindo", withTape(`${roof.tape}~`))).toMatchObject({ ok: false, reason: "bad_run" });
    expect(judgeRun("downhill-derby", "arlindo", withTape(encodeTape(held)))).toMatchObject({ ok: false, reason: "bad_run" });
    expect(judgeRun("downhill-derby", "arlindo", withTape(encodeTape(late)))).toMatchObject({ ok: false, reason: "bad_run" });
    expect(judgeRun("downhill-derby", "arlindo", withTape(encodeTape([1, 12, 2, 0])))).toMatchObject({ ok: false, reason: "bad_run" });
  });

  it("needs one of the race tracks", () => {
    expect(judgeRun("downhill-derby", null, derby(roof))).toMatchObject({ ok: false, reason: "unknown_level" });
    expect(judgeRun("downhill-derby", "test", derby(roof))).toMatchObject({ ok: false, reason: "unknown_level" });
  });
});

describe("Madrugada", () => {
  const plans = Object.fromEntries(NIGHT_LEVELS.map((l) => [l.id, encodeMoves(solve(createSim(l))!.actions)]));

  function night(level: string, moves = plans[level], hints = 0, claim: Partial<RunClaim> = {}): RunClaim {
    const replay = replayNight(level, plans[level]);
    if (!replay.ok) throw new Error(replay.problem);
    const t = replay.tally;
    return { won: true, score: partScore(t.par, t.turns), stars: partStars(t.par, t.turns, hints), stats: { turns: t.turns, hints, wakes: t.wakes, creaks: t.creaks, covered: t.covered }, replay: { kind: "bedtime-moves", version: 1, moves }, ...claim };
  }

  it("replays every part's best plan at par and ranks fewer moves, then fewer wake-ups, then fewer creaks", () => {
    for (const level of NIGHT_LEVELS) {
      const v = ok(judgeRun("past-bedtime", level.id, night(level.id)));
      expect(v).toMatchObject({ won: true, stars: 3, score: 2000, eligible: true, verification: "replayed", flags: [] });
      expect(v.rank[0]).toBe(-level.par);
    }
    const v = ok(judgeRun("past-bedtime", "return", night("return")));
    expect(metricValues("past-bedtime", v.rank)).toEqual([23, 2, 2]);
    expect(boardId("past-bedtime", "return")).toBe("past-bedtime/return/v3");
  });

  it("caps a hinted run at 2 stars and keeps it off the board", () => {
    expect(ok(judgeRun("past-bedtime", "kitchen", night("kitchen", plans.kitchen, 1)))).toMatchObject({ stars: 2, score: 2000, eligible: false, ineligible: "hinted" });
    expect(judgeRun("past-bedtime", "kitchen", night("kitchen", plans.kitchen, 1, { stars: 3 }))).toMatchObject({ ok: false, reason: "score_mismatch" });
  });

  it("scores the moves the replay took, not the ones claimed", () => {
    expect(judgeRun("past-bedtime", "doorway", night("doorway", plans.doorway, 0, { score: 2100 }))).toMatchObject({ ok: false, reason: "score_mismatch" });
    const claim = night("doorway");
    const v = ok(judgeRun("past-bedtime", "doorway", { ...claim, stats: { ...claim.stats, turns: 3 } }));
    expect(v.flags).toEqual(["stats_mismatch"]);
    expect(v.rank[0]).toBe(-NIGHT_LEVELS[0].par);
  });

  it("rejects missing, malformed, impossible and unfinished move lists", () => {
    const sim = createSim(NIGHT_LEVELS[0]);
    const wall = ([0, 1, 2, 3] as Dir[]).find((d) => !canMove(sim, sim.initial, d))!;
    const plan = plans.doorway;
    expect(judgeRun("past-bedtime", "doorway", { ...night("doorway"), replay: undefined })).toMatchObject({ ok: false, reason: "bad_moves" });
    expect(judgeRun("past-bedtime", "doorway", night("doorway", `${plan}x`))).toMatchObject({ ok: false, reason: "bad_moves" });
    expect(judgeRun("past-bedtime", "doorway", night("doorway", `${encodeMoves([wall])}${plan}`))).toMatchObject({ ok: false, reason: "bad_moves" });
    expect(judgeRun("past-bedtime", "doorway", night("doorway", plan.slice(0, -1)))).toMatchObject({ ok: false, reason: "moves_failed" });
    expect(judgeRun("past-bedtime", "doorway", night("doorway", `${plan}w`))).toMatchObject({ ok: false, reason: "moves_failed" });
    expect(judgeRun("past-bedtime", "doorway", night("doorway", plans.hallway))).toMatchObject({ ok: false });
  });

  it("needs one of the ten parts", () => {
    expect(judgeRun("past-bedtime", null, night("doorway"))).toMatchObject({ ok: false, reason: "unknown_level" });
    expect(judgeRun("past-bedtime", "attic", night("doorway"))).toMatchObject({ ok: false, reason: "unknown_level" });
  });
});

describe("Ao Vivo no 404", () => {
  function taps(song: SongId, jitter: (i: number) => number, extra: Partial<TapLog> = {}): TapLog {
    const notes = compiledSong(song).notes;
    const down = notes.map((n, i) => Math.round(n.at + jitter(i)));
    const ups = notes.map((n, i) => (n.kind === "hold" ? Math.round(n.end - 20) : down[i] + 40));
    return { kind: "talent-taps", version: 2, song, offset: 0, assist: false, taps: down, ups, ...extra };
  }

  const human = (i: number) => ((i * 37) % 41) - 18;

  function claimFor(log: TapLog, claim: Partial<RunClaim> = {}): RunClaim {
    const verdict = replayTalent(compiledSong(log.song), log);
    if (!verdict) throw new Error("bad log");
    return { won: verdict.stars > 0, score: runScore(verdict), stars: verdict.stars, stats: runStats(verdict), replay: log, ...claim };
  }

  it("replays a human run on every song and ranks points, then bullseye notes, then less noise", () => {
    for (const song of SONG_ORDER) {
      const v = ok(judgeRun("talent-show", song, claimFor(taps(song, human))));
      expect(v).toMatchObject({ won: true, stars: 3, eligible: true, verification: "replayed", flags: [] });
      expect(v.minElapsedMs).toBe(Math.round(compiledSong(song).endMs));
    }
    const v = ok(judgeRun("talent-show", "theme", claimFor(taps("theme", human))));
    expect(metricValues("talent-show", v.rank)).toEqual([v.score, compiledSong("theme").notes.length, 0]);
    expect(boardId("talent-show", "theme")).toBe("talent-show/theme/v4");
  });

  it("keeps assist mode and inhumanly precise taps off the board", () => {
    expect(ok(judgeRun("talent-show", "recess", claimFor(taps("recess", human, { assist: true }))))).toMatchObject({ eligible: false, ineligible: "assisted" });
    const exact = ok(judgeRun("talent-show", "recess", claimFor(taps("recess", () => 0))));
    expect(exact).toMatchObject({ stars: 3, eligible: false, ineligible: "inhuman" });
    expect(exact.flags).toContain("inhuman");
  });

  it("scores the replayed taps, not the claimed numbers", () => {
    const log = taps("street", human);
    expect(judgeRun("talent-show", "street", claimFor(log, { score: 99999 }))).toMatchObject({ ok: false, reason: "score_mismatch" });
    const claim = claimFor(log);
    expect(ok(judgeRun("talent-show", "street", { ...claim, stats: { ...claim.stats, perfect: 1 } })).flags).toEqual(["stats_mismatch"]);
  });

  it("refuses logs that don't fit the song", () => {
    const log = taps("static", human);
    expect(judgeRun("talent-show", "theme", claimFor(log))).toMatchObject({ ok: false, reason: "bad_taps" });
    expect(judgeRun("talent-show", "static", { ...claimFor(log), replay: { ...log, taps: [...log.taps].reverse() } })).toMatchObject({ ok: false, reason: "bad_taps" });
    expect(judgeRun("talent-show", "static", { ...claimFor(log), replay: { ...log, offset: 400 } })).toMatchObject({ ok: false, reason: "bad_taps" });
    expect(judgeRun("talent-show", "karaoke", claimFor(log))).toMatchObject({ ok: false, reason: "unknown_level" });
  });

  it("counts a run cut to commercials as a loss that ends when the crowd left", () => {
    const silent: TapLog = { kind: "talent-taps", version: 2, song: "theme", offset: 0, assist: false, taps: [], ups: [] };
    const v = ok(judgeRun("talent-show", "theme", claimFor(silent)));
    expect(v).toMatchObject({ won: false, stars: 0, score: 0, eligible: false, ineligible: "not_won" });
    expect(v.minElapsedMs).toBeLessThan(compiledSong("theme").endMs);
  });

  it("keeps the crowd through the first song's warm-up and cuts after it", () => {
    const theme = compiledSong("theme");
    const silent = { taps: [], ups: [], offset: 0, assist: false };
    expect(judgeTalent(theme, silent, theme.graceEnd)).toMatchObject({ cutAt: null, crowd: 1 });
    expect(judgeTalent(theme, silent).cutAt).toBeGreaterThan(theme.graceEnd);
    expect(judgeTalent(compiledSong("signoff"), silent).cutAt).toBeLessThan(theme.graceEnd);
  });

  it("drops held notes released too early", () => {
    const log = taps("signoff", human);
    const early = { ...log, ups: log.ups.map((up, i) => (compiledSong("signoff").notes[i].kind === "hold" ? log.taps[i] + 100 : up)) };
    const v = ok(judgeRun("talent-show", "signoff", claimFor(early)));
    expect(v.stars).toBeLessThan(3);
    expect(v.score).toBeLessThan(ok(judgeRun("talent-show", "signoff", claimFor(log))).score);
  });
});
