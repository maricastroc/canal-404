const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function socketUrl(raw: string | undefined) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "wss:" || (url.protocol === "ws:" && LOCAL_HOSTS.has(url.hostname))) return url.href;
  } catch {}
  return null;
}

export const ONLINE_WS_URL = socketUrl(process.env.NEXT_PUBLIC_ONLINE_WS_URL);

const ONLINE_GAMES = new Set(["pajama-war"]);

export function onlineHref(slug: string) {
  return ONLINE_WS_URL && ONLINE_GAMES.has(slug) ? `/play/${slug}/online` : null;
}
