import { isDareId } from "@/lib/dares/dare";
import { createDare, readDare } from "@/server/dares";
import { addressKey, assertWritable, HttpError, json, OUTDATED_MESSAGE, readJson } from "@/server/http";
import { currentPlayer } from "@/server/identity";
import { LIMITS, enforce } from "@/server/rate-limit";
import { competitionRoute } from "@/server/route";
import { outdatedReplay, submitSchema } from "@/server/schemas";
import { readTicket } from "@/server/tickets";

export const dynamic = "force-dynamic";

export const GET = competitionRoute(async ({ request, db, secret, now }) => {
  const id = new URL(request.url).searchParams.get("id");
  if (!isDareId(id)) throw new HttpError("not_found", "Esse desafio não existe.");
  await enforce(db, LIMITS.dareRead, addressKey(request, secret), now);
  const dare = await readDare(db, id);
  if (!dare) throw new HttpError("not_found", "Esse desafio não existe.");
  return json(dare);
});

export const POST = competitionRoute(async ({ request, db, secret, now }) => {
  assertWritable(request);
  const body = await readJson(request, 16 * 1024);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    if (outdatedReplay(body)) throw new HttpError("outdated", OUTDATED_MESSAGE);
    throw new HttpError("bad_request", "Resultado em formato inválido.");
  }
  const check = readTicket(secret, parsed.data.ticket, now.getTime());
  if (!check.ok) {
    if (check.problem === "expired") throw new HttpError("expired_ticket", "Esse desafio demorou demais para ser criado.");
    throw new HttpError("bad_ticket", "Ingresso inválido.");
  }
  await enforce(db, LIMITS.dare, addressKey(request, secret), now);
  const player = await currentPlayer(db, request, now);
  const dare = await createDare(db, { player, ticket: check.ticket, claim: parsed.data.result, now });
  return json(dare, { status: 201 });
});
