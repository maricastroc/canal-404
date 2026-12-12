import { useSyncExternalStore } from "react";

const TOUCH_SCREEN = "(pointer: coarse)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(TOUCH_SCREEN);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function touchScreen() {
  return window.matchMedia(TOUCH_SCREEN).matches;
}

export function useTouchScreen() {
  return useSyncExternalStore(subscribe, touchScreen, () => false);
}

export function scrollMotion(): ScrollBehavior {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

const NARROW = "(max-width: 639px)";

function subscribeNarrow(onChange: () => void) {
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function isNarrowScreen() {
  return typeof window !== "undefined" && window.matchMedia(NARROW).matches;
}

export function useNarrowScreen() {
  return useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
}

const FLAT = "(min-width: 640px) and (max-height: 540px)";

function subscribeFlat(onChange: () => void) {
  const media = window.matchMedia(FLAT);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useFlatScreen() {
  return useSyncExternalStore(subscribeFlat, () => window.matchMedia(FLAT).matches, () => false);
}

const WIDE_SHORT = "(min-width: 1024px) and (max-height: 1099px)";

function subscribeWideShort(onChange: () => void) {
  const media = window.matchMedia(WIDE_SHORT);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useWideShortScreen() {
  return useSyncExternalStore(subscribeWideShort, () => window.matchMedia(WIDE_SHORT).matches, () => false);
}

const WIDE = "(min-width: 80rem)";

function subscribeWide(onChange: () => void) {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useWideScreen() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
}
