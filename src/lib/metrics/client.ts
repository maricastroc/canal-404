import { apiCall, type TicketGrant } from "@/lib/competition/client";
import { missionDay } from "@/lib/missions/calendar";
import type { StartFacts } from "@/lib/progress/store";
import { MAX_BATCH_EVENTS, type MetricBatch, type MetricEvent } from "./events";

const MARKS_KEY = "canal404-metrics:v1";
const ENDPOINT = "/api/metrics";
const FLUSH_MS = 1500;
export const RETRY_MS = 4000;

type Marks = { visit?: string; play?: string };
type Ticket = Promise<TicketGrant | null> | null;

const queue: MetricEvent[] = [];
const retries = new Map<string, { batch: MetricBatch; timer: number }>();
let timer: number | null = null;
let listening = false;

function readMarks(): Marks {
  try {
    const value = JSON.parse(window.localStorage.getItem(MARKS_KEY) ?? "{}") as unknown;
    return value && typeof value === "object" ? (value as Marks) : {};
  } catch {
    return {};
  }
}

function mark(kind: keyof Marks) {
  const today = missionDay(new Date());
  const marks = readMarks();
  if (marks[kind] === today) return false;
  try {
    window.localStorage.setItem(MARKS_KEY, JSON.stringify({ ...marks, [kind]: today }));
  } catch {}
  return true;
}

function optedOut() {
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

function beacon(batch: MetricBatch) {
  try {
    if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon(ENDPOINT, new Blob([JSON.stringify(batch)], { type: "application/json" }))) return;
  } catch {}
  void apiCall(ENDPOINT, { method: "POST", body: batch, keepalive: true });
}

async function post(batch: MetricBatch, retry: boolean) {
  const result = await apiCall(ENDPOINT, { method: "POST", body: batch, keepalive: true });
  if (result.ok || !retry || (result.status > 0 && result.status < 500)) return;
  const pending = { batch, timer: window.setTimeout(() => {
    retries.delete(batch.batch);
    void post(batch, false);
  }, RETRY_MS) };
  retries.set(batch.batch, pending);
}

function flush(leaving: boolean) {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
  while (queue.length) {
    const batch = { batch: batchId(), events: queue.splice(0, MAX_BATCH_EVENTS) };
    if (leaving) beacon(batch);
    else void post(batch, true);
  }
  if (!leaving) return;
  for (const { batch, timer: wait } of retries.values()) {
    window.clearTimeout(wait);
    beacon(batch);
  }
  retries.clear();
}

function enqueue(event: MetricEvent) {
  queue.push(event);
  if (!listening) {
    listening = true;
    window.addEventListener("pagehide", () => flush(true));
  }
  if (timer === null) timer = window.setTimeout(() => flush(false), FLUSH_MS);
}

export function countVisit(first: boolean) {
  if (typeof window === "undefined" || optedOut()) return;
  const daily = mark("visit");
  if (daily || first) enqueue({ type: "visit", daily, first });
}

export function countStart(facts: StartFacts, ticket: Ticket) {
  if (typeof window === "undefined" || optedOut()) return;
  countVisit(false);
  void ticket?.then((grant) => {
    if (grant) enqueue({ type: "start", ticket: grant.token, ...facts, daily: mark("play") });
  });
}

export function countFinish(ticket: Ticket) {
  if (typeof window === "undefined" || optedOut()) return;
  void ticket?.then((grant) => {
    if (grant) enqueue({ type: "finish", ticket: grant.token });
  });
}
