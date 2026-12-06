import { isGameSlug } from "@/lib/competition/boards";
import { apiCall } from "@/lib/competition/client";
import { missionDay } from "@/lib/missions/calendar";
import { pushToast, toastText, type StartFacts } from "@/lib/progress/store";
import { MAX_BATCH_EVENTS, type MetricEvent } from "./events";

const DAY_KEY = "canal404-metrics:v1";
const OWNER_KEY = "canal404-owner";
const OWNER_PING_KEY = "canal404-owner-ping";
const OWNER_HASH = /^#dono=([A-Za-z0-9_-]{24,128})$/;
const FLUSH_MS = 1500;
const ENDPOINT = "/api/metrics";

const queue: MetricEvent[] = [];
let timer: number | null = null;
let listening = false;

function read(storage: Storage, key: string) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function write(storage: Storage, key: string, value: string | null) {
  try {
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  } catch {}
}

function optedOut() {
  if (read(window.localStorage, OWNER_KEY)) return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

function batchId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function send(viaBeacon: boolean) {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
  while (queue.length) {
    const body = { batch: batchId(), events: queue.splice(0, MAX_BATCH_EVENTS) };
    if (viaBeacon && typeof navigator.sendBeacon === "function") {
      try {
        if (navigator.sendBeacon(ENDPOINT, new Blob([JSON.stringify(body)], { type: "application/json" }))) continue;
      } catch {}
    }
    void apiCall(ENDPOINT, { method: "POST", body, keepalive: true });
  }
}

function enqueue(event: MetricEvent) {
  if (typeof window === "undefined" || optedOut()) return;
  queue.push(event);
  if (!listening) {
    listening = true;
    window.addEventListener("pagehide", () => send(true));
  }
  if (timer === null) timer = window.setTimeout(() => send(false), FLUSH_MS);
}

export function countVisit(first: boolean) {
  if (typeof window === "undefined") return;
  const today = missionDay(new Date());
  if (!first && read(window.localStorage, DAY_KEY) === today) return;
  write(window.localStorage, DAY_KEY, today);
  enqueue({ type: "visit", first });
}

export function countStart(game: string, facts: StartFacts) {
  countVisit(false);
  if (isGameSlug(game)) enqueue({ type: "start", game, ...facts });
}

export function countFinish(game: string) {
  if (isGameSlug(game)) enqueue({ type: "finish", game });
}

async function ping(key: string, announce: boolean) {
  const result = await apiCall<{ ok: true }>("/api/metrics/owner", { method: "POST", body: { key } });
  if (result.ok) {
    write(window.sessionStorage, OWNER_PING_KEY, "1");
    if (announce) {
      pushToast({
        kind: "info",
        ...toastText((locale) =>
          locale === "en"
            ? { title: "Metrics off here", description: "This browser and its network no longer count in the channel's numbers." }
            : { title: "Métricas desligadas aqui", description: "Este navegador e a rede dele não entram mais nos números do canal." },
        ),
      });
    }
  } else if (result.status === 401) {
    write(window.localStorage, OWNER_KEY, null);
  }
}

export function claimOwner() {
  if (typeof window === "undefined") return;
  const match = OWNER_HASH.exec(window.location.hash);
  if (match) {
    write(window.localStorage, OWNER_KEY, match[1]);
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    void ping(match[1], true);
    return;
  }
  const key = read(window.localStorage, OWNER_KEY);
  if (key && !read(window.sessionStorage, OWNER_PING_KEY)) void ping(key, false);
}
