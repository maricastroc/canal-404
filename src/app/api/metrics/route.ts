import { summarize } from "@/lib/metrics/summary";
import { addressKey, assertWritable, HttpError, json, readJson } from "@/server/http";
import { batchSchema, collect } from "@/server/metrics";
import { LIMITS, enforce } from "@/server/rate-limit";
import { competitionRoute } from "@/server/route";

export const dynamic = "force-dynamic";

const PUBLIC = {
  "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=3600",
  "Access-Control-Allow-Origin": "*",
};

export const GET = competitionRoute(async ({ request, db, secret, now }) => {
  await enforce(db, LIMITS.metricsRead, addressKey(request, secret), now);
  const rows = await db.metricDay.findMany();
  const stored = rows.map((row) => ({ day: row.day.toISOString().slice(0, 10), metric: row.metric, game: row.game, count: row.count }));
  return Response.json(summarize(stored, now), { headers: PUBLIC });
});

export const POST = competitionRoute(async ({ request, db, secret, now }) => {
  assertWritable(request);
  const parsed = batchSchema.safeParse(await readJson(request, 8192));
  if (!parsed.success) throw new HttpError("bad_request", "Pedido inválido.");
  await collect(db, { batch: parsed.data, request, secret, now });
  return json({ ok: true }, { status: 202 });
});
