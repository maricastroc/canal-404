import { z } from "zod";
import type { Db } from "@/server/db";
import { addressKey, assertWritable, HttpError, json, readJson } from "@/server/http";
import { clearedOwnerCookie, excludeNetwork, includeNetwork, isOwner, networkExclusion, ownerCookie, ownerKeyMatches } from "@/server/metrics";
import { LIMITS, enforce } from "@/server/rate-limit";
import { competitionRoute } from "@/server/route";

export const dynamic = "force-dynamic";

const claimSchema = z.object({ key: z.string().max(256).optional(), network: z.boolean() }).strict();

async function state(db: Db, address: string, now: Date) {
  const until = await networkExclusion(db, address, now);
  return { owner: true, network: until ? until.toISOString() : null };
}

export const GET = competitionRoute(async ({ request, db, secret, now }) => {
  if (!isOwner(request, secret, now)) return json({ owner: false, network: null });
  return json(await state(db, addressKey(request, secret), now));
});

export const POST = competitionRoute(async ({ request, db, secret, now }) => {
  assertWritable(request);
  const parsed = claimSchema.safeParse(await readJson(request, 512));
  if (!parsed.success) throw new HttpError("bad_request", "Pedido inválido.");
  const address = addressKey(request, secret);
  const already = isOwner(request, secret, now);
  if (!already) {
    await enforce(db, LIMITS.metricsOwner, address, now);
    if (!ownerKeyMatches(parsed.data.key)) throw new HttpError("unauthorized", "Chave inválida.");
  }
  if (parsed.data.network) await excludeNetwork(db, address, now);
  else await includeNetwork(db, address);
  return json(await state(db, address, now), { headers: already ? {} : { "Set-Cookie": ownerCookie(secret, now) } });
});

export const DELETE = competitionRoute(async ({ request, db, secret, now }) => {
  assertWritable(request);
  if (!isOwner(request, secret, now)) throw new HttpError("unauthorized", "Este navegador não está fora das métricas.");
  await includeNetwork(db, addressKey(request, secret));
  return json({ owner: false, network: null }, { headers: { "Set-Cookie": clearedOwnerCookie() } });
});
