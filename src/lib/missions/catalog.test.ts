import { describe, expect, it } from "vitest";
import type { PlacedPart } from "@/games/bad-ideas-lab/geometry";
import { attemptBonus, LEVELS } from "@/games/bad-ideas-lab/levels";
import { SOLUTIONS } from "@/games/bad-ideas-lab/solutions";
import { LEVELS as RECESS_LEVELS } from "@/games/operation-recess/levels";
import { recessStars } from "@/games/operation-recess/score";
import { traceFor } from "@/games/operation-recess/testing";
import { KIDS } from "@/games/pajama-war/config";
import { simulateLab } from "@/games/bad-ideas-lab/sim";
import { replayStreet, type Launch } from "@/games/dead-end-street/sim";
import { CART_IDS } from "@/games/downhill-derby/sim/carts";
import { replayDownhill } from "@/games/downhill-derby/sim/judge";
import { MISSION_TAPES } from "@/games/downhill-derby/sim/mission-tapes";
import { pickFitas } from "@/games/downhill-derby/sim/pick";
import { RIVALS as ANTENA_RIVALS } from "@/games/downhill-derby/sim/rivals-antena";
import { RIVALS as ARLINDO_RIVALS } from "@/games/downhill-derby/sim/rivals-arlindo";
import { RIVALS as ARRAIA_RIVALS } from "@/games/downhill-derby/sim/rivals-arraia";
import { RIVALS as CHRISTMAS_RIVALS } from "@/games/downhill-derby/sim/rivals-christmas";
import { RIVALS as FEIRA_RIVALS } from "@/games/downhill-derby/sim/rivals-feira";
import { RACE_SLOTS, slotDef } from "@/games/downhill-derby/sim/score";
import { SOLUTIONS as STREET } from "@/games/dead-end-street/solutions";
import { replayNight } from "@/games/past-bedtime/sim/judge";
import { partScore, partStars } from "@/games/past-bedtime/sim/score";
import { replay as replayTalent, runScore, runStats, type TapLog } from "@/games/talent-show/sim/judge";
import type { SongId } from "@/games/talent-show/song/notation";
import { compiledSong } from "@/games/talent-show/song/songs";
import { hasLevel, judgeRun, type RunClaim } from "@/lib/competition/rules";
import { CATALOG, MISSION_GAMES, type MissionDef } from "./catalog";
import { checkGoal, isCondition } from "./goals";

const LAB_PROOFS: Record<string, PlacedPart[]> = {
  "lab-finale-every-part": [
    { type: "spring", x: 580, y: 400, rot: 3 },
    { type: "belt", x: 1380, y: 540, rot: 0 },
    { type: "fan", x: 1020, y: 340, rot: 0 },
    { type: "ramp", x: 460, y: 240, rot: 1 },
    { type: "ramp", x: 740, y: 300, rot: 6 },
  ],
  "lab-finale-two-parts": SOLUTIONS.finale,
  "lab-pixel-two-ramps": [...SOLUTIONS.pixel, { type: "ramp", x: 740, y: 520, rot: 4 }],
  "lab-pixel-fast": [{ type: "ramp", x: 720, y: 560, rot: 4 }],
  "lab-juice-fast": [{ type: "fan", x: 220, y: 580, rot: 0 }],
  "lab-juice-fan-and-ramp": [...SOLUTIONS.juice, { type: "ramp", x: 280, y: 560, rot: 6 }],
  "lab-remote-three-parts": [...SOLUTIONS.remote, { type: "ramp", x: 1260, y: 480, rot: 1 }],
  "lab-strike-every-part": [...SOLUTIONS.strike, { type: "ramp", x: 860, y: 640, rot: 4 }],
  "lab-chain-every-part": [...SOLUTIONS.chain, { type: "ramp", x: 1040, y: 300, rot: 0 }],
};

function labClaim(level: string, parts: PlacedPart[]): RunClaim {
  const def = LEVELS.find((l) => l.id === level)!;
  const total = Object.values(def.inventory).reduce((a, b) => a + (b ?? 0), 0);
  return {
    won: true,
    score: 1000 + (total - parts.length) * 150 + attemptBonus(2),
    stars: parts.length <= def.par ? 3 : parts.length === def.par + 1 ? 2 : 1,
    stats: { parts: parts.length, inventory: total, par: def.par, runs: 2, steps: simulateLab(def, parts).steps },
    replay: { kind: "lab-placements", version: 1, parts },
  };
}

function lunch(overrides: Record<string, number> = {}): RunClaim {
  const s = { hits: 30, hitPoints: 4800, interrupts: 2, interruptPoints: 400, comboPoints: 900, lives: 1, hitsTaken: 2, lunchLadyHits: 1, bestStreak: 6, throws: 44, timeMs: 75_000, ...overrides };
  const won = s.lives > 0;
  const score = Math.max(0, s.hitPoints + s.interruptPoints + s.comboPoints + (won ? s.lives * 300 : 0) + (won && s.hitsTaken === 0 && s.hits >= 20 ? 500 : 0) - s.lunchLadyHits * 200);
  return { won, score, stars: won ? (score >= 12500 ? 3 : score >= 9500 ? 2 : 1) : 0, stats: s };
}

const LUNCH_PROOFS: Record<string, RunClaim> = {
  "food-streak-eight": lunch({ bestStreak: 8, comboPoints: 1200 }),
  "food-spotless": lunch({ lives: 3, hitsTaken: 0 }),
  "food-two-stars": lunch({ hits: 48, hitPoints: 7800, comboPoints: 1600, throws: 60 }),
  "food-lunch-lady": lunch({ lunchLadyHits: 0 }),
  "food-right-on-time": lunch({ interrupts: 12, interruptPoints: 2400 }),
  "food-steady-hand": lunch({ throws: 38 }),
};

function streetClaim(level: string, launches: Launch[]): RunClaim {
  const replay = replayStreet(level, launches);
  if (!replay.ok) throw new Error(replay.problem);
  const { won, score, stars, stats } = replay.tally;
  return { won, score, stars, stats: { ...stats, timeMs: 30_000 }, replay: { kind: "street-launches", version: 2, launches } };
}

const STREET_PROOFS: Record<string, Launch[]> = {
  "street-domino-one-launch": STREET.domino,
  "street-bath-plumber": STREET["surprise-bath"],
  "street-path-three": STREET["blocked-path"],
  "street-giant-two": STREET["grand-mess"],
  "street-grand-gadgets": [
    { at: 30, angle: 7104, power: 1000, ammo: "duck" },
    { at: 383, angle: 1135, power: 535, ammo: "tire" },
  ],
};

const RIVALS = { arlindo: ARLINDO_RIVALS, feira: FEIRA_RIVALS, antena: ANTENA_RIVALS, arraia: ARRAIA_RIVALS, christmas: CHRISTMAS_RIVALS };

function derbyClaim(key: string): RunClaim {
  const proof = MISSION_TAPES[key];
  const ladder = (slot: (typeof RACE_SLOTS)[number]) => slotDef(RIVALS[proof.course], slot, proof.cart)!.fitas;
  const picks = pickFitas(proof.course, proof.cart, { lina: ladder("lina"), bruno: ladder("bruno"), mila: ladder("mila") }, { lina: 50, bruno: 52, mila: 51 });
  const rivals = [picks.lina, picks.bruno, picks.mila];
  const replay = replayDownhill(proof.course, proof.cart, proof.tape, rivals);
  if (!replay.ok) throw new Error(`${key}: ${replay.problem}`);
  const t = replay.tally;
  const s = t.stats;
  return {
    won: t.won,
    score: t.score,
    stars: t.stars,
    stats: { place: t.place, crashes: s.crashes, show: s.show, hits: s.hits, perfect: s.perfect, bestSeq: s.bestSeq, timeMs: t.timeMs },
    replay: { kind: "downhill-run", version: 1, cart: proof.cart, tape: proof.tape, rivals },
  };
}

const LIVE = CATALOG.filter((m) => !m.retired);

function recess(level: string, stats: Record<string, number>, won = true): RunClaim {
  const s = { kills: 0, killPoints: 0, stickers: 0, extras: 0, hits: 0, hearts: 5, resumed: 0, boss: 0, timeMs: 120_000, ...stats };
  const score = s.killPoints + s.stickers * 50 + s.extras * 10 + (won ? 500 + (s.resumed ? 0 : s.hearts * 100) + (s.boss ? 1500 : 0) : 0);
  return { won, score, stars: recessStars({ won, hits: s.hits, kills: s.kills, monitors: RECESS_LEVELS.find((l) => l.id === level)!.enemies.length }), stats: s };
}

const RECESS_PROOFS: Record<string, RunClaim> = {
  "recess-corridor-spotless": { won: true, score: 1600, stars: 3, stats: { kills: 6, killPoints: 600, stickers: 0, extras: 0, hits: 0, hearts: 5, resumed: 0, boss: 0, timeMs: 15_000 } },
  "recess-yard-stickers": recess("yard", { kills: 6, killPoints: 750, stickers: 4, extras: 2, hits: 2, hearts: 4, timeMs: 34_000 }),
  "recess-yard-monitors": { won: true, score: 2060, stars: 3, stats: { kills: 9, killPoints: 1150, stickers: 0, extras: 1, hits: 3, hearts: 4, resumed: 0, boss: 0, timeMs: 20_500 } },
  "recess-office-boss": recess("office", { kills: 6, killPoints: 800, stickers: 1, hits: 3, hearts: 3, boss: 1, timeMs: 150_000 }),
  "recess-corridor-dash": recess("corridor", { kills: 6, killPoints: 600, timeMs: 23_500 }),
  "recess-library-tiptoe": recess("library", { kills: 1, killPoints: 100, hits: 2, hearts: 3, timeMs: 41_000 }),
  "recess-office-express": recess("office", { kills: 6, killPoints: 800, hits: 3, hearts: 3, boss: 1, timeMs: 58_000 }),
};

function pajama(won: boolean, score: number, stars: number, stats: Record<string, number>): RunClaim {
  return { won, score, stars, stats };
}

const PAJAMA_PROOFS: Record<string, RunClaim> = {
  "pajama-bedroom-few-pillows": pajama(true, 5300, 3, { hits: 33, kos: 2, throws: 132, hp: 10, damageTaken: 4, place: 1, timeMs: 81_900, kid: 1 }),
  "pajama-living-double-ko": pajama(true, 4650, 1, { hits: 31, kos: 2, throws: 123, hp: 1, damageTaken: 15, place: 1, timeMs: 96_633, kid: 2 }),
  "pajama-living-full-energy": pajama(true, 4300, 3, { hits: 27, kos: 1, throws: 101, hp: 7, damageTaken: 8, place: 1, timeMs: 90_967, kid: 0 }),
  "pajama-yard-lia": pajama(true, 4350, 2, { hits: 26, kos: 2, throws: 84, hp: 5, damageTaken: 10, place: 1, timeMs: 76_167, kid: 0 }),
  "pajama-attic-nico": pajama(true, 3050, 2, { hits: 16, kos: 1, throws: 61, hp: 4, damageTaken: 10, place: 1, timeMs: 68_733, kid: 1 }),
  "pajama-bedroom-sharp": pajama(true, 5300, 3, { hits: 33, kos: 2, throws: 50, hp: 10, damageTaken: 4, place: 1, timeMs: 81_900, kid: 1 }),
};

function talentClaim(song: SongId): RunClaim {
  const notes = compiledSong(song).notes;
  const taps = notes.map((n, i) => Math.round(n.at + (((i * 37) % 41) - 18)));
  const ups = notes.map((n, i) => (n.kind === "hold" ? Math.round(n.end - 20) : taps[i] + 40));
  const log: TapLog = { kind: "talent-taps", version: 2, song, offset: 0, assist: false, taps, ups };
  const verdict = replayTalent(compiledSong(song), log)!;
  return { won: verdict.stars > 0, score: runScore(verdict), stars: verdict.stars, stats: runStats(verdict), replay: log };
}

const NIGHT_PROOFS: Record<string, string> = {
  "bedtime-hallway-cuckoo": "rrrwwrrwrwwrrrrr",
  "bedtime-return-silent": "udulrllllwwluuwdlluudwddwwlldll",
};

function nightClaim(level: string, moves: string): RunClaim {
  const replay = replayNight(level, moves);
  if (!replay.ok) throw new Error(replay.problem);
  const t = replay.tally;
  return { won: true, score: partScore(t.par, t.turns), stars: partStars(t.par, t.turns, 0), stats: { turns: t.turns, hints: 0, wakes: t.wakes, creaks: t.creaks, covered: t.covered }, replay: { kind: "bedtime-moves", version: 1, moves } };
}

function evidenceOf(mission: MissionDef, claim: RunClaim) {
  const verdict = judgeRun(mission.game, mission.level, claim);
  if (!verdict.ok) throw new Error(`${mission.key}: ${verdict.reason} (${verdict.detail})`);
  return verdict.evidence;
}

function proofOf(mission: MissionDef) {
  if (mission.game === "bad-ideas-lab") return labClaim(mission.level!, LAB_PROOFS[mission.key]);
  if (mission.game === "dead-end-street") return streetClaim(mission.level!, STREET_PROOFS[mission.key]);
  if (mission.game === "operation-recess") {
    const proof = RECESS_PROOFS[mission.key];
    return proof && { ...proof, replay: traceFor(mission.level!, proof.stats, proof.won) };
  }
  if (mission.game === "pajama-war") return PAJAMA_PROOFS[mission.key];
  if (mission.game === "downhill-derby") return derbyClaim(mission.key);
  if (mission.game === "talent-show") return talentClaim(mission.level as SongId);
  if (mission.game === "past-bedtime") return nightClaim(mission.level!, NIGHT_PROOFS[mission.key]);
  return LUNCH_PROOFS[mission.key];
}

describe("mission catalog", () => {
  it("uses unique keys, real levels and well-formed goals", () => {
    expect(new Set(CATALOG.map((m) => m.key)).size).toBe(CATALOG.length);
    for (const mission of LIVE) {
      expect(mission.key).toMatch(/^[a-z0-9-]{3,48}$/);
      expect(MISSION_GAMES).toContain(mission.game);
      expect(hasLevel(mission.game, mission.level), mission.key).toBe(true);
      expect(mission.goal.length).toBeGreaterThan(0);
      expect(mission.goal.every(isCondition), mission.key).toBe(true);
      expect(mission.version).toBeGreaterThanOrEqual(1);
      expect(mission.title.length).toBeLessThanOrEqual(32);
      expect(mission.objective.length).toBeLessThanOrEqual(140);
    }
  });

  it("can be completed: every mission has a run that the server accepts and that meets the goal", () => {
    for (const mission of LIVE) {
      const claim = proofOf(mission);
      expect(claim, `proof for ${mission.key}`).toBeDefined();
      expect(checkGoal(mission.goal, evidenceOf(mission, claim)), mission.key).toEqual({ passed: true });
      expect(judgeRun(mission.game, mission.level, claim), mission.key).toMatchObject({ eligible: true });
    }
  });

  it("only uses stats the game's evidence provides", () => {
    for (const mission of LIVE) {
      const evidence = evidenceOf(mission, proofOf(mission));
      for (const condition of mission.goal) expect(evidence[condition.stat], `${mission.key}.${condition.stat}`).toEqual(expect.any(Number));
      if (mission.measure) expect(evidence[mission.measure], `${mission.key} measure`).toEqual(expect.any(Number));
    }
  });

  it("never counts a Recreio run that came back from a bell", () => {
    for (const mission of LIVE.filter((m) => m.game === "operation-recess")) {
      const proof = proofOf(mission);
      const resumed = { ...proof, score: proof.score - (proof.stats.hearts as number) * 100, stats: { ...proof.stats, resumed: 1 } };
      expect(checkGoal(mission.goal, evidenceOf(mission, resumed)), mission.key).toMatchObject({ passed: false, condition: { stat: "resumed" } });
    }
  });

  it("only forces a kid or a cart that exists, and checks on the server that the run used it", () => {
    const forcing: Partial<Record<string, { stat: "kid" | "cart"; ids: readonly string[] }>> = {
      "pajama-war": { stat: "kid", ids: KIDS },
      "downhill-derby": { stat: "cart", ids: CART_IDS },
    };
    for (const mission of CATALOG.filter((m) => m.setup?.character)) {
      const forced = forcing[mission.game];
      expect(forced, mission.key).toBeDefined();
      const { stat, ids } = forced!;
      const index = ids.indexOf(mission.setup!.character!);
      expect(index, mission.key).toBeGreaterThanOrEqual(0);
      expect(mission.goal, mission.key).toEqual(expect.arrayContaining([{ stat, op: "min", value: index }, { stat, op: "max", value: index }]));
      const evidence = evidenceOf(mission, proofOf(mission));
      expect(evidence[stat], mission.key).toBe(index);
      expect(checkGoal(mission.goal, { ...evidence, [stat]: (index + 1) % ids.length }), mission.key).toMatchObject({ passed: false, condition: { stat } });
    }
    for (const mission of CATALOG.filter((m) => m.goal.some((c) => c.stat === "kid" || c.stat === "cart"))) expect(mission.setup?.character, mission.key).toBeDefined();
  });
});
