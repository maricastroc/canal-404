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

type Run = { from: number; to: number | null; t: number };

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const at = (run: Run) => (run.to === null ? 0 : Math.round(run.from + (run.to - run.from) * ease(run.t)));

export function useCountUp(target: number | null, ms = 1000) {
  const reduced = useReducedMotion();
  const [run, setRun] = useState<Run>({ from: 0, to: null, t: 0 });
  useEffect(() => {
    if (target === null || reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setRun((current) => (current.to === target ? { ...current, t } : { from: at(current), to: target, t }));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduced, ms]);
  if (target === null) return null;
  if (reduced) return target;
  return at(run);
}

function subscribeClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(timer);
}

export function useWallClock() {
  const minute = useSyncExternalStore(subscribeClock, () => Math.floor(Date.now() / 60_000), () => null);
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSeconds((Date.now() / 1000) % 60));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (minute === null) return { minutes: null, seconds: null };
  const parts = dateFormat("en", { hour: "numeric", minute: "numeric", hourCycle: "h23", timeZone: MISSION_TIME_ZONE }).formatToParts(new Date(minute * 60_000));
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { minutes: read("hour") * 60 + read("minute"), seconds };
}

const GLANCES = [
  { x: 0, y: 0 },
  { x: -0.9, y: 0.25 },
  { x: -1, y: -0.35 },
  { x: 0, y: 0 },
  { x: 0.5, y: -0.9 },
];

export function useGlance(active: boolean) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active || reduced) return;
    const timer = window.setInterval(() => setStep((n) => n + 1), 2800);
    return () => window.clearInterval(timer);
  }, [active, reduced]);
  return active && !reduced ? GLANCES[step % GLANCES.length] : GLANCES[0];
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
