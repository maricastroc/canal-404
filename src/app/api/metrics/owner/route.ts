import { addressKey, assertWritable, HttpError, json, readJson } from "@/server/http";
import { excludeOwner, ownerKeyMatches } from "@/server/metrics";
import { LIMITS, enforce } from "@/server/rate-limit";
import { competitionRoute } from "@/server/route";

export const dynamic = "force-dynamic";

export const POST = competitionRoute(async ({ request, db, secret, now }) => {
  assertWritable(request);
  const body = (await readJson(request, 256)) as { key?: unknown } | null;
  const address = addressKey(request, secret);
  await enforce(db, LIMITS.metricsOwner, address, now);
  if (!ownerKeyMatches(body?.key)) throw new HttpError("unauthorized", "Chave inválida.");
  const until = await excludeOwner(db, address, now);
  return json({ ok: true, until: until.toISOString() });
});
