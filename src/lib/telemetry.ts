import type { ResultTelemetry } from "@/games/types";
import { inAppBrowser } from "@/lib/platform";
import { pageSeen } from "@/lib/seen";

type Value = string | number | boolean;
type Props = Record<string, Value>;

export type LoadPhase = "fonts" | "code" | "art" | "scene";

export type CardSource = "result" | "levels" | "records" | "extras";

export type RunDetails = { cause?: string; cause_hits?: number; reach?: number; boss_hp?: number; bell?: boolean; falls?: number; hits?: number; fps?: number; inputs?: number; crouch?: number; jumps?: number; tricks?: number; race_s?: number; race?: number; quality?: number; phase?: string; rivals?: string; gap_ds?: number; section?: string; mishap?: string; mishap_s?: number; feats?: string };

export type TelemetryEvent =
  | { name: "game_start"; game: string; level: string; attempt: number; fresh: boolean }
  | ({ name: "game_finish"; game: string; level: string; attempt: number; won: boolean; score: number; stars: number; seconds: number; variant?: string; returned?: boolean } & RunDetails)
  | ({ name: "game_abandon"; game: string; level: string; attempt: number; seconds: number; paused: boolean; variant?: string; hidden?: boolean } & RunDetails)
  | { name: "result_leave"; game: string; level: string; won: boolean; stars: number; seconds: number; via: "next" | "special" | "first" | "restart" | "alt" | "levels" | "away" | "close" }
  | { name: "game_load_error"; game: string; message: string }
  | { name: "home_ready"; ms: number; paint: number; hidden: number; app: string }
  | { name: "home_touch"; on: string; ms: number; ready: boolean }
  | { name: "home_leave"; ms: number; ready: boolean; touched: boolean }
  | { name: "game_pick"; game: string; from: string }
  | { name: "game_ready"; game: string; ms: number; kb: number; away: boolean; retry: number; app: string }
  | { name: "game_load_leave"; game: string; ms: number; phase: LoadPhase; progress: number; retry: number; app: string }
  | { name: "game_load_stall"; game: string; phase: LoadPhase; progress: number; retry: number; app: string }
  | { name: "webgl_lost"; game: string; stage: string; view: string; seconds: number; app: string }
  | { name: "return_visit"; days: number; played: boolean }
  | { name: "app_install"; step: "invite" | "guide" | "accepted" | "dismissed" | "installed" | "restore" | "fresh"; platform: "ios" | "android" | "other"; in_app: boolean; from?: "menu" | "invite" }
  | { name: "room_arcade"; via: "tab" | "pan"; first: boolean }
  | { name: "author_link"; to: "linkedin" | "portfolio"; from: "about" | "footer" }
  | { name: "board_submit"; game: string; outcome: "record" | "accepted" | "ineligible" | "rejected" | "queued" | "unranked" | "not_joined"; invite?: "top" | "form" | "none" }
  | { name: "board_join"; game: string; from: "top" | "form" }
  | { name: "card_action"; action: "open" | "share" | "save" | "copy"; from: CardSource; tier: "gift" | "small" | "sock"; touch: boolean }
  | { name: "client_error"; source: string; message: string; script: string; line?: number; col?: number; app: string; view: string; age: number };

declare global {
  interface Window {
    umami?: { track: (name: string, data?: Props) => void };
  }
}

const MAX_TEXT = 120;
const MAX_ERRORS = 8;
const reported = new Set<string>();

function clean(props: Record<string, unknown>): Props {
  const out: Props = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "string") out[key] = value.slice(0, MAX_TEXT);
    else if (typeof value === "number" && Number.isFinite(value)) out[key] = Math.round(value);
    else if (typeof value === "boolean") out[key] = value;
  }
  return out;
}

const WAIT_MS = 500;
const MAX_WAITS = 20;
const pending: [string, Props][] = [];
let waits = 0;
let gaveUp = false;

function flush() {
  const umami = window.umami;
  if (!umami) {
    if (pageSeen()) waits += 1;
    if (waits < MAX_WAITS) {
      window.setTimeout(flush, WAIT_MS);
    } else {
      gaveUp = true;
      pending.length = 0;
    }
    return;
  }
  for (const [name, props] of pending.splice(0)) {
    try {
      umami.track(name, props);
    } catch {}
  }
}

export function track(event: TelemetryEvent) {
  if (typeof window === "undefined") return;
  if (gaveUp && !window.umami) return;
  const { name, ...rest } = event;
  pending.push([name, clean(rest)]);
  if (pending.length === 1) flush();
}

export function runDetails(insight: ResultTelemetry | null | undefined): RunDetails {
  if (!insight) return {};
  return {
    cause: insight.cause,
    cause_hits: insight.causeHits,
    reach: insight.reach,
    boss_hp: insight.bossHp,
    bell: insight.bell,
    falls: insight.falls,
    hits: insight.hits,
    fps: insight.fps,
    inputs: insight.inputs,
    crouch: insight.crouch,
    jumps: insight.jumps,
    tricks: insight.tricks,
    race_s: insight.raceSeconds,
    race: insight.race,
    quality: insight.quality,
    phase: insight.phase,
    rivals: insight.rivals,
    gap_ds: insight.gapTenths,
    section: insight.section,
    mishap: insight.mishap,
    mishap_s: insight.mishapSeconds,
    feats: insight.feats,
  };
}

export function errorMessage(error: unknown) {
  if (error instanceof Error) return `${error.name}: ${error.message}`;
  if (typeof error === "string") return error;
  return "Erro desconhecido";
}

function firstReport(key: string) {
  if (reported.has(key) || reported.size >= MAX_ERRORS) return false;
  reported.add(key);
  return true;
}

export type ErrorSpot = { file?: string; line?: number; col?: number };

const OWN_SCRIPTS = "/_next/";
const STACK_FILE = /([a-z][a-z0-9+.-]*:\/\/[^\s()]+?):\d+:\d+/i;

function stackFile(error: unknown) {
  if (!(error instanceof Error) || typeof error.stack !== "string") return "";
  return STACK_FILE.exec(error.stack)?.[1] ?? "";
}

export function scriptOrigin(file: string) {
  if (!file) return "none";
  try {
    const url = new URL(file, window.location.href);
    if (url.origin === window.location.origin) return url.pathname.startsWith(OWN_SCRIPTS) ? "self" : "page";
    return /^https?:$/.test(url.protocol) ? url.hostname : url.protocol.slice(0, -1);
  } catch {
    return "unknown";
  }
}

export function errorOrigin(file: string | undefined, error: unknown) {
  return scriptOrigin(file || stackFile(error));
}

export function isOwnScriptError(file: string | undefined, error: unknown) {
  return errorOrigin(file, error) === "self";
}

function pageContext() {
  const doc = document as Document & { prerendering?: boolean };
  return {
    app: inAppBrowser(navigator.userAgent) ?? "none",
    view: doc.prerendering ? "prerender" : document.visibilityState,
    age: performance.now() / 1000,
  };
}

export function reportError(source: string, error: unknown, spot: ErrorSpot = {}) {
  const message = errorMessage(error).slice(0, MAX_TEXT);
  if (!firstReport(`${source}|${message}`)) return;
  const position = spot.line ? { line: spot.line, col: spot.col ?? 0 } : {};
  track({ name: "client_error", source, message, script: errorOrigin(spot.file, error), ...position, ...pageContext() });
}

export function reportLoadError(game: string, error: unknown) {
  const message = errorMessage(error).slice(0, MAX_TEXT);
  if (firstReport(`load:${game}|${message}`)) track({ name: "game_load_error", game, message });
}

export function isStaleChunkError(error: unknown) {
  return /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed/i.test(errorMessage(error));
}
