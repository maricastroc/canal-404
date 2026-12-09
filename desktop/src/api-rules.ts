export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiRule = { readonly method: ApiMethod; readonly path: string; readonly query?: readonly string[]; readonly maxBody?: number };

export const API_RULES: readonly ApiRule[] = [
  { method: "GET", path: "/api/status" },
  { method: "GET", path: "/api/players/me" },
  { method: "PATCH", path: "/api/players/me", maxBody: 1024 },
  { method: "DELETE", path: "/api/players/me" },
  { method: "POST", path: "/api/players", maxBody: 1024 },
  { method: "GET", path: "/api/players/me/copy" },
  { method: "PUT", path: "/api/players/me/copy", maxBody: 48_000 },
  { method: "POST", path: "/api/players/me/recovery", maxBody: 64 },
  { method: "POST", path: "/api/players/recover", maxBody: 256 },
  { method: "POST", path: "/api/runs/tickets", maxBody: 512 },
  { method: "POST", path: "/api/runs", maxBody: 16 * 1024 },
  { method: "GET", path: "/api/leaderboards", query: ["game", "level", "limit"] },
  { method: "GET", path: "/api/missions/today" },
  { method: "GET", path: "/api/missions/board", query: ["day", "page"] },
  { method: "GET", path: "/api/missions/history", query: ["before", "limit"] },
  { method: "GET", path: "/api/metrics" },
  { method: "POST", path: "/api/metrics", maxBody: 8192 },
];

const QUERY_VALUE = /^[A-Za-z0-9_.:-]{0,64}$/;

export type ApiVerdict = { ok: true; rule: ApiRule } | { ok: false; status: 403 | 405 | 400 | 413; reason: string };

export function checkApiRequest(method: string, url: URL, contentType: string | null, bodyBytes: number): ApiVerdict {
  const byPath = API_RULES.filter((rule) => rule.path === url.pathname);
  if (!byPath.length) return { ok: false, status: 403, reason: "path" };
  const rule = byPath.find((candidate) => candidate.method === method);
  if (!rule) return { ok: false, status: 405, reason: "method" };
  const allowed = new Set(rule.query ?? []);
  const seen = new Set<string>();
  for (const [key, value] of url.searchParams) {
    if (!allowed.has(key) || seen.has(key) || !QUERY_VALUE.test(value)) return { ok: false, status: 400, reason: "query" };
    seen.add(key);
  }
  if (url.hash || url.username || url.password) return { ok: false, status: 400, reason: "url" };
  if (rule.maxBody === undefined) {
    if (bodyBytes > 0) return { ok: false, status: 400, reason: "body" };
    return { ok: true, rule };
  }
  if (bodyBytes > rule.maxBody) return { ok: false, status: 413, reason: "size" };
  if (bodyBytes > 0 && !(contentType ?? "").toLowerCase().startsWith("application/json")) return { ok: false, status: 400, reason: "type" };
  return { ok: true, rule };
}
