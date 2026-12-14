"use client";

import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LocaleProvider } from "@/i18n/client";
import type { Locale } from "@/i18n/locales";
import { getAudio } from "@/lib/audio/engine";
import { useProgress } from "@/lib/progress/hooks";
import { countVisit } from "@/lib/metrics/client";
import { hasVisited, registerVisit, welcomeLater } from "@/lib/progress/store";
import { markReturning, watchInstall } from "@/lib/install";
import { reportError, track } from "@/lib/telemetry";
import { whenSeen } from "@/lib/seen";
import { watchGamePicks } from "@/lib/funnel";
import { InstallGuide, InstallInvite, RestoreOffer } from "./InstallApp";
import { ToastStack } from "./ToastStack";
import { isDesktopApp } from "@/lib/platform";
import { watchDevice } from "@/lib/input-device";
import { watchPadNavigation } from "@/lib/pad-nav";

const GAME_PAGE = /^\/(?:en\/|pt-BR\/)?(?:games|play)\/[^/]+/;

export function AppProviders({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const progress = useProgress();
  const pathname = usePathname();

  useEffect(
    () =>
      whenSeen(() => {
        const first = !hasVisited();
        const back = registerVisit(GAME_PAGE.test(window.location.pathname));
        countVisit(first);
        watchInstall();
        if (back) {
          track({ name: "return_visit", ...back });
          markReturning(back.played);
        }
        void import("@/lib/progress/backfill").then(({ backfillAchievements }) => backfillAchievements()).catch(() => {});
      }),
    [],
  );

  useEffect(() => {
    if (!GAME_PAGE.test(pathname)) welcomeLater();
  }, [pathname]);

  useEffect(() => {
    watchDevice();
    watchPadNavigation();
  }, []);

  useEffect(() => watchGamePicks(), []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || isDesktopApp() || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);

  useEffect(() => {
    const onError = (event: ErrorEvent) => reportError("window", event.error ?? event.message, { file: event.filename, line: event.lineno, col: event.colno });
    const onRejection = (event: PromiseRejectionEvent) => reportError("promise", event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  useEffect(() => {
    getAudio().setSfxEnabled(progress.settings.sfx);
  }, [progress.settings.sfx]);

  useEffect(() => {
    const unlock = () => {
      getAudio().unlock();
    };
    const events = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, unlock, { capture: true, passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, unlock, { capture: true }));
    };
  }, []);

  return (
    <LocaleProvider locale={locale}>
      <MotionConfig reducedMotion="user">
        {children}
        <ToastStack />
        <InstallInvite hidden={GAME_PAGE.test(pathname)} />
        <RestoreOffer hidden={GAME_PAGE.test(pathname)} />
        <InstallGuide />
      </MotionConfig>
    </LocaleProvider>
  );
}
