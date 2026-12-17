import { getAudio } from "@/lib/audio/engine";
import type { GameHostContext } from "@/games/types";

export const FONT_WAIT_MS = 4000;

export function cssFont(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value ? `${value}, ${fallback}` : fallback;
}

export function gameFonts(): GameHostContext["fonts"] {
  return {
    display: cssFont("--font-luckiest", "Arial Black, sans-serif"),
    body: cssFont("--font-baloo", "Trebuchet MS, sans-serif"),
    hand: cssFont("--font-patrick", "Comic Sans MS, sans-serif"),
    round: cssFont("--font-fredoka", "Trebuchet MS, sans-serif"),
  };
}

export function settleWithin(work: Promise<unknown>, ms: number) {
  return new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, ms);
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    work.then(done, done);
  });
}

export function waitForFonts(fonts: GameHostContext["fonts"]) {
  return settleWithin(
    document.fonts.ready.then(() =>
      Promise.all([
        document.fonts.load(`48px ${fonts.display}`),
        document.fonts.load(`700 24px ${fonts.body}`),
        document.fonts.load(`600 32px ${fonts.round}`),
        document.fonts.load(`700 32px ${fonts.round}`),
      ]),
    ),
    FONT_WAIT_MS,
  );
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const gameAudio: GameHostContext["audio"] = { play: (recipe, options) => getAudio().play(recipe, options) };
