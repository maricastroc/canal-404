"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { dateFormat } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { MISSION_TIME_ZONE } from "@/lib/missions/calendar";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const media = window.matchMedia(REDUCED);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
}

export function useCountUp(target: number | null, ms = 1000) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (target === null || reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduced, ms]);
  if (target === null) return null;
  if (reduced) return target;
  return Math.round(target * (1 - Math.pow(1 - progress, 3)));
}

function clean(text: string) {
  return text.replace(/\./g, "").replace(/,/g, "");
}

export function dayLabel(day: string, locale: Locale, weekday = false) {
  const date = new Date(`${day}T12:00:00Z`);
  const short = locale === "en" ? dateFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }) : dateFormat(locale, { day: "2-digit", month: "2-digit", timeZone: "UTC" });
  const text = short.format(date);
  if (!weekday) return text;
  return `${clean(dateFormat(locale, { weekday: "short", timeZone: "UTC" }).format(date))} ${text}`;
}

export function clockLabel(at: Date, locale: Locale) {
  const time = dateFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: MISSION_TIME_ZONE }).format(at);
  const day = clean(dateFormat(locale, { weekday: "short", timeZone: MISSION_TIME_ZONE }).format(at));
  const date = (locale === "en" ? dateFormat(locale, { month: "short", day: "numeric", timeZone: MISSION_TIME_ZONE }) : dateFormat(locale, { day: "2-digit", month: "2-digit", timeZone: MISSION_TIME_ZONE })).format(at);
  return { time, date: `${day} ${date}` };
}
