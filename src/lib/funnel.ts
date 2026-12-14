import { inAppBrowser } from "@/lib/platform";
import { pageSeen, whenSeen } from "@/lib/seen";
import { track } from "@/lib/telemetry";

type Visit = { seenAt: number | null; paintedAt: number | null; tunedAt: number | null; reported: boolean; touched: boolean; left: boolean };

const GAME_LINK = /^\/(?:en\/|pt-BR\/)?play\/([a-z0-9-]+)\/?$/;
const LOCALE = /^\/(?:en|pt-BR)(?=\/|$)/;

let landed = false;
let visit: Visit | null = null;

function navigation() {
  return performance.getEntriesByType("navigation")[0] as (PerformanceNavigationTiming & { activationStart?: number }) | undefined;
}

function landedHere() {
  const entry = navigation();
  if (!entry) return false;
  try {
    return new URL(entry.name).pathname === window.location.pathname;
  } catch {
    return false;
  }
}

function firstSeen() {
  const shown = performance.getEntriesByType("visibility-state").find((entry) => entry.name === "visible");
  return Math.max(navigation()?.activationStart ?? 0, shown?.startTime ?? 0);
}

function readyAt({ paintedAt, tunedAt }: Visit) {
  return paintedAt === null || tunedAt === null ? null : Math.max(paintedAt, tunedAt);
}

function reportReady() {
  if (!visit || visit.reported || visit.seenAt === null || visit.paintedAt === null || !pageSeen()) return;
  const ready = readyAt(visit);
  if (ready === null) return;
  visit.reported = true;
  track({
    name: "home_ready",
    ms: Math.max(0, ready - visit.seenAt),
    paint: Math.max(0, visit.paintedAt - visit.seenAt),
    hidden: visit.seenAt,
    app: inAppBrowser(navigator.userAgent) ?? "none",
  });
}

function watchPaint(current: Visit) {
  const paints = typeof PerformanceObserver !== "undefined" && PerformanceObserver.supportedEntryTypes?.includes("paint");
  if (!paints) {
    current.paintedAt = performance.now();
    return () => {};
  }
  const observer = new PerformanceObserver((list) => {
    const paint = list.getEntriesByName("first-contentful-paint")[0];
    if (!paint) return;
    observer.disconnect();
    current.paintedAt = paint.startTime;
    reportReady();
  });
  observer.observe({ type: "paint", buffered: true });
  return () => observer.disconnect();
}

function touchedPart(target: EventTarget | null) {
  if (!(target instanceof Element)) return "other";
  const spot = target.closest("[data-spot]")?.getAttribute("data-spot");
  if (spot) return spot;
  if (!target.closest(".room-stage")) return target.closest("header, nav") ? "menu" : "other";
  return target.closest("nav") ? "tabs" : "room";
}

export function homeReady() {
  if (!visit || visit.tunedAt !== null) return;
  visit.tunedAt = performance.now();
  reportReady();
}

export function watchHome() {
  if (landed || !landedHere()) return;
  landed = true;
  const current: Visit = { seenAt: null, paintedAt: null, tunedAt: null, reported: false, touched: false, left: false };
  visit = current;
  const shownFromStart = pageSeen();

  const onTouch = (event: Event) => {
    if (current.touched || current.seenAt === null) return;
    current.touched = true;
    track({ name: "home_touch", on: touchedPart(event.target), ms: performance.now() - current.seenAt, ready: readyAt(current) !== null });
  };
  const leave = () => {
    if (current.left || current.seenAt === null) return;
    current.left = true;
    track({ name: "home_leave", ms: performance.now() - current.seenAt, ready: readyAt(current) !== null, touched: current.touched });
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") leave();
    else reportReady();
  };

  const stopPaint = watchPaint(current);
  const stopWaiting = whenSeen(() => {
    current.seenAt = shownFromStart ? firstSeen() : performance.now();
    reportReady();
  });
  window.addEventListener("pointerdown", onTouch, { capture: true, passive: true });
  window.addEventListener("keydown", onTouch, { capture: true, passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", leave);

  return () => {
    stopWaiting();
    stopPaint();
    window.removeEventListener("pointerdown", onTouch, { capture: true });
    window.removeEventListener("keydown", onTouch, { capture: true });
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", leave);
    if (visit === current) visit = null;
  };
}

function currentPage() {
  const [section, item] = window.location.pathname.replace(LOCALE, "").split("/").filter(Boolean);
  if (!section) return "home";
  return section === "games" && item ? "game" : section;
}

export function watchGamePicks() {
  const onClick = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    const game = link && link.origin === window.location.origin ? GAME_LINK.exec(link.pathname)?.[1] : undefined;
    if (game) track({ name: "game_pick", game, from: currentPage() });
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
