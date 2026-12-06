import { assertWritable, HttpError, json, readJson } from "@/server/http";
import { batchSchema, collect } from "@/server/metrics";
import { competitionRoute } from "@/server/route";

export const dynamic = "force-dynamic";

export const POST = competitionRoute(async ({ request, db, secret, now }) => {
  assertWritable(request);
  const parsed = batchSchema.safeParse(await readJson(request, 8192));
  if (!parsed.success) throw new HttpError("bad_request", "Pedido inválido.");
  await collect(db, { batch: parsed.data, request, secret, now });
  return json({ ok: true }, { status: 202 });
});
