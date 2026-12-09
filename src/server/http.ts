import { createHmac } from "node:crypto";

export type ErrorCode =
  | "unconfigured"
  | "unavailable"
  | "bad_origin"
  | "bad_request"
  | "too_large"
  | "bad_nickname"
  | "bad_ticket"
  | "expired_ticket"
  | "not_joined"
  | "wrong_player"
  | "rate_limited"
  | "rejected"
  | "conflict"
  | "not_found"
  | "unauthorized"
  | "outdated";

const STATUS: Record<ErrorCode, number> = {
  unconfigured: 503,
  unavailable: 503,
  bad_origin: 403,
  bad_request: 400,
  too_large: 413,
  bad_nickname: 422,
  bad_ticket: 400,
  expired_ticket: 410,
  not_joined: 401,
  wrong_player: 403,
  rate_limited: 429,
  rejected: 422,
  conflict: 409,
  not_found: 404,
  unauthorized: 401,
  outdated: 409,
};

export const OUTDATED_MESSAGE = "O jogo foi atualizado enquanto esta página estava aberta. Recarregue a página para jogar a versão nova.";

export const APP_OUTDATED_MESSAGE = "Este jogo mudou desde a sua versão do app. Atualize o app para voltar ao placar dele.";

const NO_STORE = { "Cache-Control": "no-store" };

export function json(data: unknown, init: { status?: number; headers?: Record<string, string> } = {}) {
  return Response.json(data, { status: init.status ?? 200, headers: { ...NO_STORE, ...init.headers } });
}

export function fail(code: ErrorCode, message: string, extra: Record<string, unknown> = {}, headers: Record<string, string> = {}) {
  return json({ error: { code, message, ...extra } }, { status: STATUS[code], headers });
}

export class HttpError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly extra: Record<string, unknown> = {},
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
  }

  toResponse() {
    return fail(this.code, this.message, this.extra, this.headers);
  }
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function assertWritable(request: Request) {
  if (!sameOrigin(request)) throw new HttpError("bad_origin", "Pedido de outro site.");
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) throw new HttpError("bad_request", "Envie JSON.");
}

export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) throw new HttpError("too_large", "Pedido grande demais.");
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) throw new HttpError("too_large", "Pedido grande demais.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError("bad_request", "JSON inválido.");
  }
}

export function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip")?.trim() || "local";
}

const HEXTET = /^[0-9a-f]{1,4}$/i;

export function networkOf(address: string) {
  const ip = address.replace(/^\[|\]$/g, "").split("%")[0].toLowerCase();
  if (!ip.includes(":")) return ip;
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip);
  if (mapped) return mapped[1];
  const halves = ip.split("::");
  if (halves.length > 2) return ip;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const groups = halves.length === 2 ? [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  if (groups.length !== 8 || !groups.every((g) => HEXTET.test(g))) return ip;
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":")}::/64`;
}

export function addressKey(request: Request, secret: string) {
  return createHmac("sha256", secret).update(`address:${networkOf(clientAddress(request))}`).digest("hex").slice(0, 32);
}
