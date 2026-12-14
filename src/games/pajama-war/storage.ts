import { finite, isRecord, readVersioned, type Json, type MigrationSpec } from "@/lib/progress/migrate";
import { ARENAS } from "./arenas";
import type { ChallengeBook } from "./challenges";
import { KIDS, LEGACY_KIDS, type KidId } from "./config";

const KEY = "canal404:pajama-war:v1";

export const HINTS = ["ricochet", "special", "fort", "gift", "breath"] as const;
export type HintId = (typeof HINTS)[number];

export type PajamaStats = ChallengeBook & { wins: Record<KidId, number>; matches: number; lastKid: KidId | null; hints: HintId[] };

function empty(): PajamaStats {
  return { wins: { deco: 0, bruno: 0, mila: 0 }, matches: 0, lastKid: null, hints: [], feats: {}, wonWith: {} };
}

function normalizeStats(value: Json): PajamaStats {
  const stats = empty();
  if (isRecord(value.wins)) for (const kid of KIDS) stats.wins[kid] = Math.max(0, finite(value.wins[kid], 0));
  stats.matches = Math.max(0, finite(value.matches, 0));
  stats.lastKid = KIDS.includes(value.lastKid as KidId) ? (value.lastKid as KidId) : null;
  if (Array.isArray(value.hints)) stats.hints = HINTS.filter((h) => (value.hints as unknown[]).includes(h));
  for (const arena of ARENAS) {
    const feats = isRecord(value.feats) ? value.feats[arena.id] : null;
    const got = Array.isArray(feats) ? arena.feats.filter((f) => feats.includes(f)) : [];
    if (got.length > 0) stats.feats[arena.id] = got;
    const kids = isRecord(value.wonWith) ? value.wonWith[arena.id] : null;
    const won = Array.isArray(kids) ? KIDS.filter((k) => kids.includes(k)) : [];
    if (won.length > 0) stats.wonWith[arena.id] = won;
  }
  return stats;
}

const renameKid = (kid: unknown) => (typeof kid === "string" ? (LEGACY_KIDS[kid] ?? kid) : kid);

function renameKids(value: Json): Json {
  const wins = isRecord(value.wins) ? Object.fromEntries(Object.entries(value.wins).map(([k, v]) => [renameKid(k), v])) : value.wins;
  const wonWith = isRecord(value.wonWith)
    ? Object.fromEntries(Object.entries(value.wonWith).map(([arena, kids]) => [arena, Array.isArray(kids) ? kids.map(renameKid) : kids]))
    : value.wonWith;
  return { ...value, wins, wonWith, lastKid: renameKid(value.lastKid) };
}

export const STATS_SPEC: MigrationSpec<PajamaStats> = {
  version: 2,
  unversioned: 0,
  migrations: { 0: (value) => value, 1: renameKids },
  normalize: normalizeStats,
};

const copyLists = <T>(lists: Partial<Record<string, T[]>>) => Object.fromEntries(Object.entries(lists).map(([k, v]) => [k, [...(v ?? [])]]));

export function loadStats(): PajamaStats {
  const loaded = readVersioned(KEY, STATS_SPEC);
  if (loaded.status !== "ok") return empty();
  const { wins, matches, lastKid, hints, feats, wonWith } = loaded.value;
  return { wins: { ...wins }, matches, lastKid, hints: [...hints], feats: copyLists(feats), wonWith: copyLists(wonWith) };
}

export function saveStats(stats: PajamaStats) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ version: STATS_SPEC.version, ...stats }));
  } catch {
    return;
  }
}

export function markHint(id: HintId) {
  const stats = loadStats();
  if (stats.hints.includes(id)) return false;
  stats.hints.push(id);
  saveStats(stats);
  return true;
}
