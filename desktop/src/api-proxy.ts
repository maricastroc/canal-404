import { checkApiRequest } from "./api-rules";
import type { CookieJar } from "./cookie-jar";

const TIMEOUT_MS = 15_000;
const BODY_METHODS = new Set(["POST", "PUT", "PATCH"]);

export type ProxyLog = (entry: { method: string; path: string; status: number; reason?: string }) => void;

function failure(status: number, code: string, message: string) {
  return new Response(JSON.stringify({ error: { code, message } }), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

export async function proxyApi(request: Request, apiOrigin: string | null, jar: CookieJar, client: string, log: ProxyLog): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const body = BODY_METHODS.has(method) ? new Uint8Array(await request.arrayBuffer()) : new Uint8Array(0);
  if (!BODY_METHODS.has(method) && request.body) {
    log({ method, path: url.pathname, status: 400, reason: "body" });
    return failure(400, "bad_request", "Pedido inválido.");
  }
  const verdict = checkApiRequest(method, url, request.headers.get("content-type"), body.byteLength);
  if (!verdict.ok) {
    log({ method, path: url.pathname, status: verdict.status, reason: verdict.reason });
    return failure(verdict.status, "bad_request", "Pedido bloqueado pelo aplicativo.");
  }
  if (!apiOrigin) return failure(503, "unconfigured", "O placar do canal não está disponível neste aplicativo.");
  const headers: Record<string, string> = { accept: "application/json", "x-canal404-client": client };
  if (body.byteLength) headers["content-type"] = "application/json";
  const cookie = jar.header();
  if (cookie) headers.cookie = cookie;
  try {
    const upstream = await fetch(new URL(url.pathname + url.search, apiOrigin), {
      method,
      headers,
      body: body.byteLength ? body : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    jar.absorb(upstream.headers.getSetCookie());
    const payload = await upstream.arrayBuffer();
    log({ method, path: url.pathname, status: upstream.status });
    return new Response(payload, { status: upstream.status, headers: { "content-type": upstream.headers.get("content-type") ?? "application/json", "cache-control": "no-store" } });
  } catch {
    log({ method, path: url.pathname, status: 503, reason: "network" });
    return failure(503, "unavailable", "Sem conexão com o placar do canal.");
  }
}
