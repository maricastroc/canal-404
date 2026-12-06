import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MetricBatch } from "./events";

type Client = typeof import("./client");

const NOON = new Date("2026-12-08T15:00:00Z").getTime();
const DAY = 86_400_000;
const FLUSH = 1500;

const grant = (token: string) => Promise.resolve({ token, mission: null });

async function loadClient(): Promise<Client> {
  vi.resetModules();
  return import("./client");
}

let fetchMock: ReturnType<typeof vi.fn>;
let beaconMock: ReturnType<typeof vi.fn>;

const sent = () => fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string) as MetricBatch);
const events = () => sent().flatMap((batch) => batch.events);

function answer(status: number) {
  return new Response(JSON.stringify(status < 300 ? { ok: true } : { error: { code: "unavailable" } }), { status, headers: { "content-type": "application/json" } });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(NOON);
  fetchMock = vi.fn(async () => answer(202));
  beaconMock = vi.fn(() => true);
  vi.stubGlobal("fetch", fetchMock);
  Object.defineProperty(navigator, "sendBeacon", { value: beaconMock, configurable: true });
  Object.defineProperty(navigator, "doNotTrack", { value: null, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("usage metrics in the browser", () => {
  it("counts the day's visit once per device, and a new visitor apart from it", async () => {
    let client = await loadClient();
    client.countVisit(true);
    client.countVisit(false);
    await vi.advanceTimersByTimeAsync(FLUSH);
    expect(events()).toEqual([{ type: "visit", daily: true, first: true }]);

    client = await loadClient();
    client.countVisit(false);
    client.countVisit(true);
    await vi.advanceTimersByTimeAsync(FLUSH);
    expect(events().slice(1)).toEqual([{ type: "visit", daily: false, first: true }]);

    vi.setSystemTime(NOON + DAY);
    client.countVisit(false);
    await vi.advanceTimersByTimeAsync(FLUSH);
    expect(events().slice(2)).toEqual([{ type: "visit", daily: true, first: false }]);
  });

  it("sends a match only with its ticket and marks the first match of the day once", async () => {
    const client = await loadClient();
    client.countStart({ first: true, firstInGame: true }, grant("ticket-1"));
    client.countStart({ first: false, firstInGame: true }, Promise.resolve(null));
    client.countStart({ first: false, firstInGame: false }, null);
    client.countStart({ first: false, firstInGame: false }, grant("ticket-2"));
    client.countFinish(grant("ticket-1"));
    client.countFinish(null);
    await vi.advanceTimersByTimeAsync(FLUSH);
    expect(events()).toEqual([
      { type: "visit", daily: true, first: false },
      { type: "start", ticket: "ticket-1", first: true, firstInGame: true, daily: true },
      { type: "start", ticket: "ticket-2", first: false, firstInGame: false, daily: false },
      { type: "finish", ticket: "ticket-1" },
    ]);
  });

  it("tries a failed batch once more with the same id, and no more", async () => {
    const client = await loadClient();
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(answer(503));
    client.countVisit(true);
    await vi.advanceTimersByTimeAsync(FLUSH);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(client.RETRY_MS);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent()[1]).toEqual(sent()[0]);
    await vi.advanceTimersByTimeAsync(client.RETRY_MS * 5);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry a batch the server refused", async () => {
    const client = await loadClient();
    fetchMock.mockResolvedValueOnce(answer(400));
    client.countVisit(true);
    await vi.advanceTimersByTimeAsync(FLUSH + client.RETRY_MS * 2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("hands queued events and a pending retry to sendBeacon when the page is hidden", async () => {
    const client = await loadClient();
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    client.countVisit(true);
    await vi.advanceTimersByTimeAsync(FLUSH);
    client.countStart({ first: true, firstInGame: true }, grant("ticket-1"));
    await vi.advanceTimersByTimeAsync(0);
    window.dispatchEvent(new Event("pagehide"));
    const beacons = await Promise.all(beaconMock.mock.calls.map(async ([, blob]) => JSON.parse(await (blob as Blob).text()) as MetricBatch));
    expect(beacons.map((batch) => batch.events.map((event) => event.type))).toEqual([["start"], ["visit"]]);
    expect(beacons[1].batch).toBe(sent()[0].batch);
    await vi.advanceTimersByTimeAsync(client.RETRY_MS * 2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps a second tab from counting the day's visit again", async () => {
    const first = await loadClient();
    first.countVisit(true);
    const second = await loadClient();
    second.countVisit(false);
    await vi.advanceTimersByTimeAsync(FLUSH);
    expect(events()).toEqual([{ type: "visit", daily: true, first: true }]);
  });

  it("sends nothing when the browser asks not to be tracked", async () => {
    Object.defineProperty(navigator, "doNotTrack", { value: "1", configurable: true });
    const client = await loadClient();
    client.countVisit(true);
    client.countStart({ first: true, firstInGame: true }, grant("ticket-1"));
    await vi.advanceTimersByTimeAsync(FLUSH * 2);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
