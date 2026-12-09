import { app } from "electron";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type DesktopConfig = { apiOrigin: string | null; webRoot: string };

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function checkApiOrigin(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.pathname !== "/" || url.search || url.hash || url.username || url.password) return null;
  if (url.protocol === "https:") return url.origin;
  if (url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname)) return url.origin;
  return null;
}

function fromFile(path: string): unknown {
  try {
    return (JSON.parse(readFileSync(path, "utf8")) as { apiOrigin?: unknown }).apiOrigin;
  } catch {
    return null;
  }
}

export function loadConfig(): DesktopConfig {
  const root = app.getAppPath();
  const packaged = fromFile(join(root, "desktop-config.json"));
  const chosen = app.isPackaged ? packaged : (process.env.CANAL404_API_ORIGIN ?? packaged);
  return { apiOrigin: checkApiOrigin(chosen), webRoot: join(root, "web") };
}
