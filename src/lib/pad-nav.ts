import { readPad, type PadButton } from "@/games/kit/gamepad";
import { noteDevice, subscribeDevice, currentDevice } from "./input-device";

type Direction = "up" | "down" | "left" | "right";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const DIRECTIONS: readonly Direction[] = ["up", "down", "left", "right"];
const REPEAT_DELAY_MS = 420;
const REPEAT_EVERY_MS = 130;
const SCROLL_DEAD = 0.3;
const SCROLL_SPEED = 22;

let watching = false;
let frame = 0;
let held = new Set<PadButton>();
const repeatAt = new Map<Direction, number>();

function shown(element: Element) {
  if (element.closest("[inert], [aria-hidden='true']")) return false;
  const box = element.getBoundingClientRect();
  if (box.width <= 0 || box.height <= 0) return false;
  const style = getComputedStyle(element);
  return style.visibility !== "hidden" && style.display !== "none";
}

function scope(): HTMLElement {
  const dialogs = [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].filter(shown);
  return dialogs.at(-1) ?? document.body;
}

function inStage(element: Element | null) {
  return Boolean(element?.closest("[data-pad-stage]"));
}

function targets(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => shown(element) && !inStage(element));
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focus(element: HTMLElement) {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
}

function ahead(from: DOMRect, to: DOMRect, direction: Direction) {
  const slack = 4;
  if (direction === "right") return to.left >= from.right - slack;
  if (direction === "left") return to.right <= from.left + slack;
  if (direction === "down") return to.top >= from.bottom - slack;
  return to.bottom <= from.top + slack;
}

function distance(from: DOMRect, to: DOMRect, direction: Direction) {
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const along = direction === "right" ? dx : direction === "left" ? -dx : direction === "down" ? dy : -dy;
  const across = direction === "left" || direction === "right" ? Math.abs(dy) : Math.abs(dx);
  return along <= 0 ? Infinity : along + across * 2;
}

export function moveFocus(direction: Direction) {
  const root = scope();
  const list = targets(root);
  if (!list.length) return;
  const current = document.activeElement as HTMLElement | null;
  if (!current || current === document.body || !root.contains(current) || inStage(current)) {
    focus(list.find((element) => element.matches("[data-pad-default]")) ?? list[0]);
    return;
  }
  const from = current.getBoundingClientRect();
  let best: HTMLElement | null = null;
  let score = Infinity;
  for (const element of list) {
    if (element === current || element.contains(current) || current.contains(element)) continue;
    const to = element.getBoundingClientRect();
    if (!ahead(from, to, direction)) continue;
    const value = distance(from, to, direction);
    if (value < score) {
      score = value;
      best = element;
    }
  }
  if (best) focus(best);
}

function escape() {
  const target = (document.activeElement as HTMLElement | null) ?? document.body;
  target.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }));
}

function activate() {
  const current = document.activeElement;
  if (current instanceof HTMLElement && current !== document.body) current.click();
}

function scrollable(element: HTMLElement | null): HTMLElement | null {
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return node;
  }
  return document.scrollingElement as HTMLElement | null;
}

function scrollBy(axis: number) {
  if (Math.abs(axis) < SCROLL_DEAD) return;
  const current = document.activeElement as HTMLElement | null;
  const box = scrollable(current && current !== document.body ? current : scope());
  box?.scrollBy({ top: axis * SCROLL_SPEED });
}

function rightStick() {
  for (const pad of navigator.getGamepads?.() ?? []) if (pad?.connected) return pad.axes[3] ?? 0;
  return 0;
}

function act(button: PadButton) {
  if (button === "south") activate();
  else if (button === "east" || button === "start") escape();
}

function tick(now: number) {
  const next = readPad(held);
  const pressed = [...next].filter((button) => !held.has(button));
  held = next;
  if (pressed.length) noteDevice("pad");
  const active = !inStage(document.activeElement);
  if (active) {
    for (const button of pressed) {
      if ((DIRECTIONS as readonly string[]).includes(button)) {
        moveFocus(button as Direction);
        repeatAt.set(button as Direction, now + REPEAT_DELAY_MS);
      } else act(button);
    }
    for (const direction of DIRECTIONS) {
      if (!next.has(direction)) {
        repeatAt.delete(direction);
        continue;
      }
      const at = repeatAt.get(direction);
      if (at !== undefined && now >= at) {
        moveFocus(direction);
        repeatAt.set(direction, now + REPEAT_EVERY_MS);
      }
    }
    scrollBy(rightStick());
  }
  frame = navigator.getGamepads?.().some((pad) => pad?.connected) ? window.requestAnimationFrame(tick) : 0;
}

function run() {
  if (!frame) frame = window.requestAnimationFrame(tick);
}

export function watchPadNavigation() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("gamepadconnected", run);
  if (navigator.getGamepads?.().some((pad) => pad?.connected)) run();
  const mark = () => document.documentElement.toggleAttribute("data-pad", currentDevice() === "pad");
  subscribeDevice(mark);
  mark();
}
