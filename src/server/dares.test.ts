import { beforeEach, describe, expect, it } from "vitest";
import { createDare, readDare } from "./dares";
import { HttpError } from "./http";
import { hasTestDb, lunchClaim, makePlayer, resetDb, testDb, ticketFor } from "./testing";

const START = Date.UTC(2026, 11, 8, 15, 0, 0);

async function reasonOf(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    if (error instanceof HttpError) return { code: error.code, ...error.extra };
    throw error;
  }
  throw new Error("expected a rejection");
}

describe.skipIf(!hasTestDb)("dares", () => {
  const db = testDb();

  beforeEach(async () => {
    await resetDb(db);
  });

  it("turns a judged anonymous match into a dare and keeps one dare per ticket", async () => {
    const { ticket } = ticketFor("food-fight", null, null, START);
    const now = new Date(START + 90_000);
    const first = await createDare(db, { player: null, ticket, claim: lunchClaim(), now });
    const again = await createDare(db, { player: null, ticket, claim: lunchClaim({ hits: 31, hitPoints: 4960 }), now });
    expect(again).toEqual(first);
    expect(await readDare(db, first.id)).toEqual({ id: first.id, game: "food-fight", level: null, rank: first.rank, nickname: null });
  });

  it("names the dare only while its player stays visible", async () => {
    const { player } = await makePlayer(db, "Pato Veloz");
    const { ticket } = ticketFor("food-fight", null, player.id, START);
    const { id } = await createDare(db, { player, ticket, claim: lunchClaim(), now: new Date(START + 90_000) });
    expect((await readDare(db, id))?.nickname).toBe("Pato Veloz");
    await db.player.update({ where: { id: player.id }, data: { status: "hidden" } });
    expect((await readDare(db, id))?.nickname).toBeNull();
  });

  it("refuses finisher lists, rushed matches and other people's tickets", async () => {
    const { player } = await makePlayer(db, "Pato Veloz");
    const finishers = ticketFor("off-air-vacation", null, null, START).ticket;
    expect(await reasonOf(createDare(db, { player: null, ticket: finishers, claim: lunchClaim(), now: new Date(START + 90_000) }))).toMatchObject({ code: "rejected", reason: "not_dareable" });
    const rushed = ticketFor("food-fight", null, null, START).ticket;
    expect(await reasonOf(createDare(db, { player: null, ticket: rushed, claim: lunchClaim(), now: new Date(START + 2_000) }))).toMatchObject({ code: "rejected", reason: "too_fast" });
    const theirs = ticketFor("food-fight", null, player.id, START).ticket;
    expect(await reasonOf(createDare(db, { player: null, ticket: theirs, claim: lunchClaim(), now: new Date(START + 90_000) }))).toMatchObject({ code: "wrong_player" });
    expect(await db.dare.count()).toBe(0);
  });
});
