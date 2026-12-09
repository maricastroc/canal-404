import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const LOCALES = new Set(["pt-BR", "en"]);

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export const PAGE_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-src 'none'",
  "form-action 'none'",
].join("; ");

async function isFile(path: string) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

function inside(root: string, path: string) {
  const full = resolve(root, path);
  return full === root || full.startsWith(root + sep) ? full : null;
}

async function find(root: string, segments: readonly string[]) {
  const base = segments.join("/");
  for (const candidate of [base, `${base}/index.html`, `${base}.html`]) {
    const full = inside(root, candidate);
    if (full && (await isFile(full))) return full;
  }
  return null;
}

function respond(body: Buffer, path: string, status = 200) {
  const type = TYPES[extname(path).toLowerCase()] ?? "application/octet-stream";
  const headers: Record<string, string> = { "content-type": type, "x-content-type-options": "nosniff" };
  if (type.startsWith("text/html")) headers["content-security-policy"] = PAGE_POLICY;
  return new Response(new Uint8Array(body), { status, headers });
}

export async function serveStatic(url: URL, webRoot: string): Promise<Response> {
  const root = resolve(webRoot);
  let segments: string[];
  try {
    segments = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (segments.some((s) => s === "." || s === ".." || s.includes("\0") || s.includes("/") || s.includes("\\"))) return new Response("Bad request", { status: 400 });
  const localized = segments.length && LOCALES.has(segments[0]) ? segments : ["pt-BR", ...segments];
  const path = (segments.length ? await find(root, segments) : null) ?? (await find(root, localized));
  if (path) return respond(await readFile(path), path);
  const missing = join(root, "404.html");
  return (await isFile(missing)) ? respond(await readFile(missing), missing, 404) : new Response("Not found", { status: 404 });
}
