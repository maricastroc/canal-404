import { localized, type Localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import {
  ACHIEVEMENTS,
  SECRETS,
  achievementText,
  secretText,
  type AchievementId,
  type SecretId,
} from "./definitions";
import { SYNC_MARK_KEY } from "@/lib/competition/recovery";
import { finite, isRecord, readVersioned, type Json, type MigrationSpec } from "./migrate";

export type LevelRecord = { stars: number; score: number };

export type GameRecord = {
  highScore: number;
  bestStars: number;
  plays: number;
  wins: number;
  lastScore: number;
  levels?: Record<string, LevelRecord>;
  lastPlayedAt?: number;
};

export type Settings = {
  sfx: boolean;
  music: boolean;
  track: string;
};

export type ProgressState = {
  version: 1;
  visitorNumber: number;
  visits: number;
  firstVisitAt: number | null;
  lastVisitAt: number | null;
  settings: Settings;
  secrets: Partial<Record<SecretId, number>>;
  achievements: Partial<Record<AchievementId, number>>;
  games: Record<string, GameRecord>;
  counters: Record<string, number>;
};

export type ToastText = string | Localized<string>;

export type Toast = {
  id: number;
  kind: "secret" | "achievement" | "info";
  title: ToastText;
  description: ToastText;
};

export function toastText(read: (locale: Locale) => { title: string; description: string }) {
  return {
    title: localized({ "pt-BR": read("pt-BR").title, en: read("en").title }),
    description: localized({ "pt-BR": read("pt-BR").description, en: read("en").description }),
  };
}

export const STORAGE_KEY = "canal404:progress:v1";
const DATA_PREFIX = "canal404:";
const SECRET_SET = new Set<string>(SECRETS.map((s) => s.id));
const ACHIEVEMENT_SET = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

export const DEFAULT_STATE: ProgressState = {
  version: 1,
  visitorNumber: 84201,
  visits: 0,
  firstVisitAt: null,
  lastVisitAt: null,
  settings: { sfx: true, music: false, track: "theme" },
  secrets: {},
  achievements: {},
  games: {},
  counters: {},
};

const EMPTY_RECORD: GameRecord = {
  highScore: 0,
  bestStars: 0,
  plays: 0,
  wins: 0,
  lastScore: 0,
};

let state: ProgressState = DEFAULT_STATE;
let loaded = false;
let seen: string | null = null;
const listeners = new Set<() => void>();

let toasts: Toast[] = [];
let toastSeq = 0;
const toastListeners = new Set<() => void>();

function numbers(value: unknown, keep: (key: string) => boolean = () => true) {
  const out: Record<string, number> = {};
  if (!isRecord(value)) return out;
  for (const [key, v] of Object.entries(value)) if (keep(key) && typeof v === "number" && Number.isFinite(v)) out[key] = v;
  return out;
}

function normalizeRecord(value: unknown): GameRecord | null {
  if (!isRecord(value)) return null;
  const record: GameRecord = {
    highScore: finite(value.highScore, 0),
    bestStars: finite(value.bestStars, 0),
    plays: finite(value.plays, 0),
    wins: finite(value.wins, 0),
    lastScore: finite(value.lastScore, 0),
  };
  if (isRecord(value.levels)) {
    const levels: Record<string, LevelRecord> = {};
    for (const [id, level] of Object.entries(value.levels)) {
      if (isRecord(level)) levels[id] = { stars: finite(level.stars, 0), score: finite(level.score, 0) };
    }
    record.levels = levels;
  }
  if (typeof value.lastPlayedAt === "number" && Number.isFinite(value.lastPlayedAt)) record.lastPlayedAt = value.lastPlayedAt;
  return record;
}

function normalizeProgress(value: Json): ProgressState {
  const settings = isRecord(value.settings) ? value.settings : {};
  const games: Record<string, GameRecord> = {};
  if (isRecord(value.games)) {
    for (const [slug, record] of Object.entries(value.games)) {
      const normalized = normalizeRecord(record);
      if (normalized) games[slug] = normalized;
    }
  }
  const time = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    version: 1,
    visitorNumber: finite(value.visitorNumber, DEFAULT_STATE.visitorNumber),
    visits: finite(value.visits, 0),
    firstVisitAt: time(value.firstVisitAt),
    lastVisitAt: time(value.lastVisitAt),
    settings: {
      sfx: typeof settings.sfx === "boolean" ? settings.sfx : DEFAULT_STATE.settings.sfx,
      music: typeof settings.music === "boolean" ? settings.music : DEFAULT_STATE.settings.music,
      track: typeof settings.track === "string" ? settings.track : DEFAULT_STATE.settings.track,
    },
    secrets: numbers(value.secrets, (id) => SECRET_SET.has(id)),
    achievements: numbers(value.achievements, (id) => ACHIEVEMENT_SET.has(id)),
    games,
    counters: numbers(value.counters),
  };
}

export const PROGRESS_SPEC: MigrationSpec<ProgressState> = {
  version: 1,
  normalize: normalizeProgress,
};

function readStorage(): ProgressState {
  const loaded = readVersioned(STORAGE_KEY, PROGRESS_SPEC);
  return loaded.status === "ok" ? loaded.value : DEFAULT_STATE;
}

function clearGameData() {
  try {
    const storage = window.localStorage;
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key && key.startsWith(DATA_PREFIX) && key !== STORAGE_KEY && key !== SYNC_MARK_KEY) keys.push(key);
    }
    for (const key of keys) storage.removeItem(key);
  } catch {
    return;
  }
}

function storedRaw() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorage() {
  try {
    const raw = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, raw);
    seen = raw;
  } catch {}
}

function reload() {
  state = readStorage();
  seen = storedRaw();
}

function catchUp() {
  if (storedRaw() === seen) return false;
  reload();
  return true;
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  reload();
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    if (catchUp()) emit();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && catchUp()) emit();
  });
}

function fresh() {
  ensureLoaded();
  if (typeof window !== "undefined" && catchUp()) emit();
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: ProgressState) {
  state = next;
  writeStorage();
  emit();
}

export function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot() {
  ensureLoaded();
  return state;
}

export function getServerSnapshot() {
  return DEFAULT_STATE;
}

export function subscribeToasts(listener: () => void) {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

export function getToasts() {
  return toasts;
}

const NO_TOASTS: Toast[] = [];
export function getServerToasts() {
  return NO_TOASTS;
}

export function pushToast(toast: Omit<Toast, "id">) {
  toastSeq += 1;
  toasts = [...toasts, { ...toast, id: toastSeq }];
  toastListeners.forEach((l) => l());
}

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  toastListeners.forEach((l) => l());
}

export type ReturnVisit = { days: number; played: boolean };

function localDay(at: number) {
  const date = new Date(at);
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

function returnVisit(previous: ProgressState, now: number): ReturnVisit | null {
  if (previous.firstVisitAt === null || previous.lastVisitAt === null) return null;
  const today = localDay(now);
  if (localDay(previous.lastVisitAt) >= today) return null;
  return {
    days: Math.min(365, Math.max(1, today - localDay(previous.firstVisitAt))),
    played: Object.values(previous.games).some((record) => record.plays > 0),
  };
}

const WELCOME_KEY = "canal404:welcome";

export function registerVisit(quiet = false): ReturnVisit | null {
  fresh();
  let isNewSession = true;
  try {
    isNewSession = !window.sessionStorage.getItem("canal404:session");
    window.sessionStorage.setItem("canal404:session", "1");
  } catch {}
  if (!isNewSession) return null;
  const now = Date.now();
  const back = returnVisit(state, now);
  const first = state.firstVisitAt === null;
  commit({
    ...state,
    visitorNumber: first
      ? 84201 + Math.floor(Math.random() * 380)
      : state.visitorNumber,
    visits: state.visits + 1,
    firstVisitAt: state.firstVisitAt ?? now,
    lastVisitAt: now,
  });
  if (first) unlockAchievement("first-visit", quiet);
  if (first && quiet) {
    try {
      window.sessionStorage.setItem(WELCOME_KEY, "1");
    } catch {}
  }
  return back;
}

export function welcomeLater() {
  try {
    if (!window.sessionStorage.getItem(WELCOME_KEY)) return;
    window.sessionStorage.removeItem(WELCOME_KEY);
  } catch {
    return;
  }
  announceAchievement("first-visit");
}

export function unlockAchievement(id: AchievementId, quiet = false) {
  fresh();
  if (state.achievements[id]) return false;
  commit({ ...state, achievements: { ...state.achievements, [id]: Date.now() } });
  if (!quiet) announceAchievement(id);
  return true;
}

function announceAchievement(id: AchievementId) {
  if (ACHIEVEMENT_SET.has(id)) pushToast({ kind: "achievement", ...toastText((locale) => achievementText(id, locale)) });
}

export function unlockSecret(id: SecretId) {
  fresh();
  if (state.secrets[id]) return false;
  commit({ ...state, secrets: { ...state.secrets, [id]: Date.now() } });
  if (SECRET_SET.has(id)) pushToast({ kind: "secret", ...toastText((locale) => secretText(id, locale)) });
  const found = Object.keys(state.secrets).length;
  if (found >= 3) unlockAchievement("explorer");
  if (found >= SECRETS.length) unlockAchievement("secret-hunter");
  return true;
}

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  fresh();
  commit({ ...state, settings: { ...state.settings, [key]: value } });
}

export function getGameRecord(slug: string): GameRecord {
  fresh();
  return state.games[slug] ?? EMPTY_RECORD;
}

export type StartFacts = { first: boolean; firstInGame: boolean; firstToday: boolean };

export function recordGameStart(slug: string): StartFacts {
  fresh();
  const now = Date.now();
  const records = Object.values(state.games);
  const current = state.games[slug] ?? EMPTY_RECORD;
  const facts = {
    first: !records.some((record) => record.plays > 0),
    firstInGame: current.plays === 0,
    firstToday: !records.some((record) => record.lastPlayedAt !== undefined && localDay(record.lastPlayedAt) === localDay(now)),
  };
  commit({
    ...state,
    games: { ...state.games, [slug]: { ...current, plays: current.plays + 1, lastPlayedAt: now } },
  });
  return facts;
}

export function hasVisited() {
  fresh();
  return state.firstVisitAt !== null;
}

export function recordGameResult(
  slug: string,
  result: { score: number; stars: number; won: boolean },
) {
  fresh();
  const current = state.games[slug] ?? EMPTY_RECORD;
  const isRecord = result.score > current.highScore;
  const next: GameRecord = {
    ...current,
    highScore: Math.max(current.highScore, result.score),
    bestStars: Math.max(current.bestStars, result.won ? result.stars : 0),
    wins: current.wins + (result.won ? 1 : 0),
    lastScore: result.score,
  };
  commit({ ...state, games: { ...state.games, [slug]: next } });
  return { isRecord: isRecord && result.score > 0, previousBest: current.highScore, record: next };
}

export function raiseGameRecord(slug: string, result: { score: number; stars: number }) {
  fresh();
  const current = state.games[slug] ?? EMPTY_RECORD;
  if (result.score <= current.highScore && result.stars <= current.bestStars) return { record: current, raised: false };
  const next: GameRecord = { ...current, highScore: Math.max(current.highScore, result.score), bestStars: Math.max(current.bestStars, result.stars) };
  commit({ ...state, games: { ...state.games, [slug]: next } });
  return { record: next, raised: true };
}

export function recordLevelResult(
  slug: string,
  levelId: string,
  result: { score: number; stars: number; won: boolean },
) {
  fresh();
  const current = state.games[slug] ?? EMPTY_RECORD;
  const levels = { ...current.levels };
  const before = levels[levelId] ?? { stars: 0, score: 0 };
  const improved = result.won && (result.stars > before.stars || result.score > before.score);
  if (result.won) {
    levels[levelId] = { stars: Math.max(before.stars, result.stars), score: Math.max(before.score, result.score) };
  }
  const totals = Object.values(levels).reduce(
    (acc, l) => ({ score: acc.score + l.score, stars: acc.stars + l.stars }),
    { score: 0, stars: 0 },
  );
  const next: GameRecord = {
    ...current,
    levels,
    highScore: totals.score,
    bestStars: totals.stars,
    wins: current.wins + (result.won ? 1 : 0),
    lastScore: result.score,
  };
  commit({ ...state, games: { ...state.games, [slug]: next } });
  return { isRecord: improved, previous: before, record: next };
}

export function resetProgress() {
  fresh();
  clearGameData();
  commit({
    ...DEFAULT_STATE,
    visitorNumber: state.visitorNumber,
    visits: state.visits,
    firstVisitAt: state.firstVisitAt,
    lastVisitAt: state.lastVisitAt,
    settings: state.settings,
    achievements: state.achievements["first-visit"]
      ? { "first-visit": state.achievements["first-visit"] }
      : {},
  });
}
