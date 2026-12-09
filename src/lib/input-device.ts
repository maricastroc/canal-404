import { useSyncExternalStore } from "react";

export type InputDevice = "keys" | "touch" | "pad";

let device: InputDevice = "keys";
const listeners = new Set<() => void>();
let watching = false;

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

export function watchDevice() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("keydown", (event) => event.isTrusted && noteDevice("keys"), { capture: true, passive: true });
  window.addEventListener("pointerdown", (event) => event.isTrusted && noteDevice(event.pointerType === "mouse" ? "keys" : "touch"), { capture: true, passive: true });
}

export function useInputDevice(): InputDevice {
  return useSyncExternalStore(subscribeDevice, currentDevice, () => "keys");
}
