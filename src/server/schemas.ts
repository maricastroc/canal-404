import { z } from "zod";
import { PROJECTILE_ORDER } from "@/games/dead-end-street/config";
import { MAX_AMMO } from "@/games/dead-end-street/phases";
import { ANGLE_STEPS, MAX_STEPS, POWER_STEPS } from "@/games/dead-end-street/sim";
import { CART_IDS } from "@/games/downhill-derby/sim/carts";
import { TAPE_MAX, TAPE_PATTERN } from "@/games/downhill-derby/sim/judge";
import { MOVES_MAX, MOVES_PATTERN } from "@/games/past-bedtime/sim/judge";
import { MAX_OFFSET, TAPS_MAX } from "@/games/talent-show/sim/judge";
import { SONG_ORDER } from "@/games/talent-show/song/songs";
import { TRACE_MAX, TRACE_TIME_MAX } from "@/games/operation-recess/trace";
import { isSyncableKey, SNAPSHOT_MAX_BYTES, SNAPSHOT_MAX_KEYS } from "@/lib/competition/recovery";
import { JUDGE_PATTERN } from "@/lib/competition/judge";
import { GAME_SLUGS } from "@/lib/competition/rules";
import { isDayKey } from "@/lib/missions/calendar";

const dayKey = z.string().refine(isDayKey, "dia inválido");

const INT = 2_000_000_000;

const statKey = z.string().regex(/^[a-zA-Z]{1,24}$/);

export const statsSchema = z
  .record(statKey, z.number().int().min(-INT).max(INT))
  .refine((stats) => Object.keys(stats).length <= 24, "estatísticas demais");

const REPLAY_VERSIONS = { "lab-placements": 1, "street-launches": 2, "downhill-run": 1, "bedtime-moves": 1, "talent-taps": 2, "recess-trace": 1 } as const;

export function outdatedReplay(body: unknown) {
  const replay = (body as { result?: { replay?: { kind?: unknown; version?: unknown } } } | null)?.result?.replay;
  if (!replay || typeof replay.kind !== "string" || typeof replay.version !== "number" || !Object.hasOwn(REPLAY_VERSIONS, replay.kind)) return false;
  return replay.version < REPLAY_VERSIONS[replay.kind as keyof typeof REPLAY_VERSIONS];
}

const labReplaySchema = z
  .object({
    kind: z.literal("lab-placements"),
    version: z.literal(REPLAY_VERSIONS["lab-placements"]),
    parts: z
      .array(
        z
          .object({
            type: z.string().max(16),
            x: z.number().int().min(-10_000).max(10_000),
            y: z.number().int().min(-10_000).max(10_000),
            rot: z.number().int().min(0).max(32),
          })
          .strict(),
      )
      .max(16),
  })
  .strict();

const streetReplaySchema = z
  .object({
    kind: z.literal("street-launches"),
    version: z.literal(REPLAY_VERSIONS["street-launches"]),
    launches: z
      .array(
        z
          .object({
            at: z.number().int().min(0).max(MAX_STEPS),
            angle: z.number().int().min(ANGLE_STEPS.min).max(ANGLE_STEPS.max),
            power: z.number().int().min(POWER_STEPS.min).max(POWER_STEPS.max),
            ammo: z.enum(PROJECTILE_ORDER),
          })
          .strict(),
      )
      .max(MAX_AMMO),
  })
  .strict();

const downhillReplaySchema = z
  .object({
    kind: z.literal("downhill-run"),
    version: z.literal(REPLAY_VERSIONS["downhill-run"]),
    cart: z.enum(CART_IDS as [string, ...string[]]),
    tape: z.string().max(TAPE_MAX).regex(TAPE_PATTERN),
    rivals: z.array(z.number().int().min(0).max(255)).length(3),
  })
  .strict();

const bedtimeReplaySchema = z
  .object({
    kind: z.literal("bedtime-moves"),
    version: z.literal(REPLAY_VERSIONS["bedtime-moves"]),
    moves: z.string().max(MOVES_MAX).regex(MOVES_PATTERN),
  })
  .strict();

const talentReplaySchema = z
  .object({
    kind: z.literal("talent-taps"),
    version: z.literal(REPLAY_VERSIONS["talent-taps"]),
    song: z.enum(SONG_ORDER as [string, ...string[]]),
    offset: z.number().int().min(-MAX_OFFSET).max(MAX_OFFSET),
    assist: z.boolean(),
    taps: z.array(z.number().int().min(-10_000).max(600_000)).max(TAPS_MAX),
    ups: z.array(z.number().int().min(-10_000).max(700_000).nullable()).max(TAPS_MAX),
  })
  .strict();

const traceTime = z.number().int().min(0).max(TRACE_TIME_MAX);
const traceEvent = z.tuple([traceTime, z.number().int().min(0).max(255)]);

const recessReplaySchema = z
  .object({
    kind: z.literal("recess-trace"),
    version: z.literal(REPLAY_VERSIONS["recess-trace"]),
    kills: z.array(traceEvent).max(TRACE_MAX),
    items: z.array(traceEvent).max(TRACE_MAX),
    hits: z.array(traceTime).max(TRACE_MAX),
    bells: z.array(traceTime).max(TRACE_MAX),
    arena: traceTime.nullable(),
  })
  .strict();

export const replaySchema = z.discriminatedUnion("kind", [labReplaySchema, streetReplaySchema, downhillReplaySchema, bedtimeReplaySchema, talentReplaySchema, recessReplaySchema]);

export const submitSchema = z
  .object({
    ticket: z.string().min(1).max(1024),
    result: z
      .object({
        won: z.boolean(),
        score: z.number().int().min(0).max(10_000_000),
        stars: z.number().int().min(0).max(3),
        stats: statsSchema,
        replay: replaySchema.optional(),
      })
      .strict(),
  })
  .strict();

export const ticketSchema = z
  .object({
    game: z.enum(GAME_SLUGS),
    level: z.string().regex(/^[a-z0-9-]{1,32}$/).nullable().optional(),
    mission: dayKey.nullable().optional(),
    judge: z.string().regex(JUDGE_PATTERN).optional(),
  })
  .strict();

export const missionBoardSchema = z.object({
  day: dayKey.nullable(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export const missionHistorySchema = z.object({
  before: dayKey.nullable(),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});

export const nicknameSchema = z.object({ nickname: z.string().max(64) }).strict();

export const recoverSchema = z.object({ code: z.string().max(64) }).strict();

export const snapshotSchema = z
  .object({
    version: z.literal(1),
    keys: z
      .record(z.string().refine(isSyncableKey, "chave do aparelho"), z.string().max(SNAPSHOT_MAX_BYTES))
      .refine((keys) => Object.keys(keys).length <= SNAPSHOT_MAX_KEYS, "chaves demais"),
  })
  .strict();

export const boardQuerySchema = z.object({
  game: z.enum(GAME_SLUGS),
  level: z
    .string()
    .regex(/^[a-z0-9-]{1,32}$/)
    .nullable(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
