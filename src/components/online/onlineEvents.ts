import type { RoomFailure } from "./roomClient";

export type OnlineEvent =
  | { name: "online_room_create" }
  | { name: "online_room_join" }
  | { name: "online_match_start"; humans: number }
  | { name: "online_match_end"; humans: number }
  | { name: "online_error"; kind: RoomFailure | "invalid" | "broken" };

const WAIT_MS = 500;
const MAX_WAITS = 20;
const sent = new Set<OnlineEvent["name"]>();

function deliver(name: string, data: Record<string, string | number>, waits: number) {
  const umami = window.umami;
  if (umami) {
    try {
      umami.track(name, data);
    } catch {}
    return;
  }
  if (waits < MAX_WAITS) window.setTimeout(() => deliver(name, data, waits + 1), WAIT_MS);
}

export function onlineEvent(event: OnlineEvent) {
  if (typeof window === "undefined" || sent.has(event.name)) return;
  sent.add(event.name);
  const { name, ...data } = event;
  deliver(name, data, 0);
}
