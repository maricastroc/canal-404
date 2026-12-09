import { useSyncExternalStore } from "react";

export type InputDevice = "keys" | "touch" | "pad";

let device: InputDevice = "keys";
const listeners = new Set<() => void>();
let watching = false;
let polling = 0;

export function currentDevice() {
  return device;
}

export function noteDevice(next: InputDevice) {
  if (next === device) return;
  device = next;
  listeners.forEach((listener) => listener());
}

export function subscribeDevice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function anyPadPressed() {
  for (const pad of navigator.getGamepads?.() ?? []) {
    if (!pad?.connected) continue;
    if (pad.buttons.some((button) => button.pressed || button.value > 0.5)) return true;
    if (pad.axes.slice(0, 4).some((axis) => Math.abs(axis) > 0.55)) return true;
  }
  return false;
}

function hasPad() {
  return [...(navigator.getGamepads?.() ?? [])].some((pad) => pad?.connected);
}

function pollPads() {
  if (polling) return;
  const tick = () => {
    if (!hasPad()) {
      polling = 0;
      return;
    }
    if (anyPadPressed()) noteDevice("pad");
    polling = window.requestAnimationFrame(tick);
  };
  polling = window.requestAnimationFrame(tick);
}

export function watchDevice() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("keydown", (event) => event.isTrusted && noteDevice("keys"), { capture: true, passive: true });
  window.addEventListener("pointerdown", (event) => event.isTrusted && noteDevice(event.pointerType === "mouse" ? "keys" : "touch"), { capture: true, passive: true });
  window.addEventListener("gamepadconnected", pollPads);
  if (hasPad()) pollPads();
}

export function useInputDevice(): InputDevice {
  return useSyncExternalStore(subscribeDevice, currentDevice, () => "keys");
}
