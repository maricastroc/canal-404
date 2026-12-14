import { finite, readVersioned, type Json, type MigrationSpec } from "@/lib/progress/migrate";
import { FEATS, type ChallengeBook } from "./challenges";
import { RIVAL_KINDS } from "./config";

const KEY = "canal404:food-fight:v1";

export const LESSONS = ["tray", "block", "rush", "peel", "slip", "splash", "knock", "big", "early", "stray", "stop", "lob", "accident", "double"] as const;
export type LessonId = (typeof LESSONS)[number];

export type FoodFightSave = ChallengeBook & { tutorialDone: boolean; catchDone: boolean; catchLessons: number; heard: Partial<Record<LessonId, number>>; help: number | null };

function empty(): FoodFightSave {
  return { tutorialDone: false, catchDone: false, catchLessons: 0, heard: {}, help: null, feats: [], returned: [] };
}

const count = (value: unknown) => Math.max(0, Math.floor(finite(value, 0)));

function normalizeSave(value: Json): FoodFightSave {
  const save = empty();
  save.tutorialDone = value.tutorialDone === true;
  save.catchDone = value.catchDone === true;
  save.catchLessons = count(value.catchLessons);
  const heard = (typeof value.heard === "object" && value.heard !== null ? value.heard : {}) as Json;
  for (const id of LESSONS) if (count(heard[id])) save.heard[id] = count(heard[id]);
  save.help = typeof value.help === "number" && Number.isFinite(value.help) ? value.help : null;
  const feats = Array.isArray(value.feats) ? value.feats : [];
  save.feats = FEATS.filter((f) => feats.includes(f));
  const returned = Array.isArray(value.returned) ? value.returned : [];
  save.returned = RIVAL_KINDS.filter((k) => returned.includes(k));
  return save;
}

export const SAVE_SPEC: MigrationSpec<FoodFightSave> = {
  version: 1,
  field: "v",
  unversioned: 1,
  normalize: normalizeSave,
};

export function loadSave(): FoodFightSave {
  const loaded = readVersioned(KEY, SAVE_SPEC);
  if (loaded.status !== "ok") return empty();
  const { feats, returned, heard, ...flags } = loaded.value;
  return { ...flags, heard: { ...heard }, feats: [...feats], returned: [...returned] };
}

export function writeSave(patch: Partial<FoodFightSave>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...loadSave(), ...patch, v: 1 }));
  } catch {
    return;
  }
}
