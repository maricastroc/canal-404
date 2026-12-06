import { useEffect, useRef } from "react";
import { scrollMotion } from "@/lib/device";

const GAP = 12;
const SETTLE_MS = 700;

function dockCover(el: HTMLElement) {
  const dock = el.closest("[role=dialog]")?.querySelector<HTMLElement>("[data-dock]");
  if (!dock || dock.contains(el) || getComputedStyle(dock).position !== "sticky") return 0;
  return dock.offsetHeight;
}

export function reveal(el: HTMLElement, behavior: ScrollBehavior = scrollMotion()) {
  el.style.scrollMargin = `${GAP}px 0 ${dockCover(el) + GAP}px`;
  el.scrollIntoView({ block: "nearest", behavior });
}

export function useRevealWhen<T extends HTMLElement>(when: boolean) {
  const ref = useRef<T>(null);
  const born = useRef(0);
  useEffect(() => {
    born.current = performance.now();
  }, []);
  useEffect(() => {
    if (!when) return;
    const wait = Math.max(120, SETTLE_MS - (performance.now() - born.current));
    const id = window.setTimeout(() => {
      if (ref.current) reveal(ref.current);
    }, wait);
    return () => window.clearTimeout(id);
  }, [when]);
  return ref;
}

export function useFollowKeyboard<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    const follow = () => {
      if (ref.current) reveal(ref.current, "auto");
    };
    viewport.addEventListener("resize", follow);
    return () => viewport.removeEventListener("resize", follow);
  }, [active]);
  return ref;
}
