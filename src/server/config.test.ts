import { describe, expect, it, vi } from "vitest";
import { competitionConfig, databaseAllowed, isLocalDatabase } from "./config";
import { getDb } from "./db";

const NEON = "postgresql://user:pass@ep-example-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require";
const LOCAL = "postgresql://canal404:canal404@localhost:54404/canal404";
const SECRET = "x".repeat(40);

describe("database guard", () => {
  it("tells local databases from remote ones", () => {
    expect(isLocalDatabase(LOCAL)).toBe(true);
    expect(isLocalDatabase("postgresql://u:p@127.0.0.1:5432/db")).toBe(true);
    expect(isLocalDatabase("postgresql://u:p@[::1]:5432/db")).toBe(true);
    expect(isLocalDatabase(NEON)).toBe(false);
    expect(isLocalDatabase("not a url")).toBe(false);
  });

  it("refuses a remote database outside Vercel unless it is allowed on purpose, and never in tests", () => {
    expect(databaseAllowed(NEON, {})).toBe(false);
    expect(databaseAllowed(NEON, { VERCEL: "1" })).toBe(true);
    expect(databaseAllowed(NEON, { ALLOW_REMOTE_DATABASE: "1" })).toBe(true);
    expect(databaseAllowed(NEON, { VERCEL: "1", VITEST: "true" })).toBe(false);
    expect(databaseAllowed(NEON, { ALLOW_REMOTE_DATABASE: "1", NODE_ENV: "test" })).toBe(false);
    expect(databaseAllowed(LOCAL, {})).toBe(true);
  });

  it("keeps the board unconfigured and getDb closed for a remote database", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(competitionConfig({ DATABASE_URL: NEON, COMPETITION_SECRET: SECRET })).toEqual({ ok: false, missing: ["DATABASE_URL"] });
    expect(competitionConfig({ DATABASE_URL: LOCAL, COMPETITION_SECRET: SECRET })).toMatchObject({ ok: true });
    expect(() => getDb(NEON)).toThrow(/remote database/);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
