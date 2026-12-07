import { useSyncExternalStore } from "react";
import { track } from "@/lib/telemetry";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallPlatform = "ios" | "android" | "other";

export type InstallSource = "menu" | "invite";

export type InstallBrowser = "safari" | "chrome" | "samsung" | "other";

export type InstallContext = { platform: InstallPlatform; browser: InstallBrowser; inApp: boolean };

export type InstallState = { installed: boolean; canPrompt: boolean; invite: boolean; guide: InstallSource | null };

export const INVITE_KEY = "canal404:install-invite:v1";

const STANDALONE = "(display-mode: standalone)";
const HANDOFF = "install";
const IN_APP = /LinkedInApp|Instagram|FBAN|FBAV|FB_IAB/i;
const SERVER_STATE: InstallState = { installed: false, canPrompt: false, invite: false, guide: null };

let deferred: InstallPromptEvent | null = null;
let installedHere = false;
let returning = false;
let inviteSeen = false;
let guide: InstallSource | null = null;
let snapshot = SERVER_STATE;
const listeners = new Set<() => void>();

function standalone() {
  return window.matchMedia(STANDALONE).matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function refresh() {
  const installed = installedHere || standalone();
  const next: InstallState = { installed, canPrompt: deferred !== null && !installed, invite: returning && !inviteSeen && !installed, guide };
  if (next.installed === snapshot.installed && next.canPrompt === snapshot.canPrompt && next.invite === snapshot.invite && next.guide === snapshot.guide) return;
  snapshot = next;
  listeners.forEach((listener) => listener());
}

export function installContext(): InstallContext {
  const agent = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const platform: InstallPlatform = ios ? "ios" : /Android/.test(agent) ? "android" : "other";
  return { platform, browser: browserOf(agent, platform), inApp: IN_APP.test(agent) };
}

function browserOf(agent: string, platform: InstallPlatform): InstallBrowser {
  if (platform === "ios") {
    if (/CriOS/.test(agent)) return "chrome";
    return /FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA\//.test(agent) ? "other" : "safari";
  }
  if (platform !== "android") return "other";
  if (/SamsungBrowser/.test(agent)) return "samsung";
  if (/Firefox|EdgA|OPR|Opera|YaBrowser|MiuiBrowser|HuaweiBrowser|UCBrowser/.test(agent)) return "other";
  return /Chrome\//.test(agent) ? "chrome" : "other";
}

function report(step: "invite" | "guide" | "accepted" | "dismissed" | "installed", from?: InstallSource) {
  const { platform, inApp } = installContext();
  track({ name: "app_install", step, platform, in_app: inApp, ...(from ? { from } : {}) });
}

let watching = false;

export function watchInstall() {
  if (watching) {
    refresh();
    return;
  }
  watching = true;
  try {
    inviteSeen = window.localStorage.getItem(INVITE_KEY) !== null;
  } catch {
    inviteSeen = true;
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    refresh();
  });
  window.addEventListener("appinstalled", () => {
    installedHere = true;
    deferred = null;
    guide = null;
    refresh();
    report("installed");
  });
  window.matchMedia(STANDALONE).addEventListener("change", refresh);
  const url = new URL(window.location.href);
  if (url.searchParams.get(HANDOFF) === "1") {
    url.searchParams.delete(HANDOFF);
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    guide = "menu";
  }
  refresh();
}

export function markReturning(played: boolean) {
  if (!played) return;
  returning = true;
  refresh();
}

export function markInviteShown() {
  try {
    if (window.localStorage.getItem(INVITE_KEY) !== null) return;
    window.localStorage.setItem(INVITE_KEY, String(Date.now()));
  } catch {
    return;
  }
  report("invite", "invite");
}

export function dismissInvite() {
  inviteSeen = true;
  try {
    window.localStorage.setItem(INVITE_KEY, String(Date.now()));
  } catch {}
  refresh();
}

export async function startInstall(from: InstallSource) {
  if (from === "invite") dismissInvite();
  const event = deferred;
  if (!event) {
    guide = from;
    refresh();
    report("guide", from);
    return;
  }
  deferred = null;
  guide = null;
  refresh();
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    report(outcome, from);
  } catch {
    guide = from;
    refresh();
    report("guide", from);
  }
}

export function closeGuide() {
  guide = null;
  refresh();
}

export function chromeIntent() {
  const url = new URL(window.location.href);
  url.hash = "";
  url.searchParams.set(HANDOFF, "1");
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.href)};end`;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstall() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_STATE,
  );
}
