export type CompetitionConfig = { ok: true; databaseUrl: string; secret: string } | { ok: false; missing: string[] };

type Env = Record<string, string | undefined>;

const MIN_SECRET = 32;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export const REMOTE_DATABASE_REFUSED =
  "DATABASE_URL points to a remote database outside Vercel. Use the local database, or set ALLOW_REMOTE_DATABASE=1 if you really mean to reach that one.";

export function isLocalDatabase(url: string) {
  try {
    const host = new URL(url).hostname;
    return LOCAL_HOSTS.has(host) || host.endsWith(".localhost");
  } catch {
    return false;
  }
}

export function databaseAllowed(url: string, env: Env = process.env) {
  if (isLocalDatabase(url)) return true;
  if (env.VITEST || env.NODE_ENV === "test") return false;
  return env.VERCEL === "1" || env.ALLOW_REMOTE_DATABASE === "1";
}

let warned = false;

export function competitionConfig(env: Env = process.env): CompetitionConfig {
  const databaseUrl = env.DATABASE_URL?.trim() ?? "";
  const secret = env.COMPETITION_SECRET?.trim() ?? "";
  const missing: string[] = [];
  if (!databaseUrl) missing.push("DATABASE_URL");
  else if (!databaseAllowed(databaseUrl, env)) {
    missing.push("DATABASE_URL");
    if (!warned) console.warn(REMOTE_DATABASE_REFUSED);
    warned = true;
  }
  if (secret.length < MIN_SECRET) missing.push("COMPETITION_SECRET");
  return missing.length ? { ok: false, missing } : { ok: true, databaseUrl, secret };
}
