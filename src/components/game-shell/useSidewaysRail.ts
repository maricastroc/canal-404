import { useSyncExternalStore } from "react";

const PHONE_SIDEWAYS = "(orientation: landscape) and (pointer: coarse) and (max-height: 500px)";

const noopSubscribe = () => () => {};

const never = () => false;

function subscribeSideways(onChange: () => void) {
  const media = window.matchMedia(PHONE_SIDEWAYS);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function phoneSideways() {
  return window.matchMedia(PHONE_SIDEWAYS).matches;
}

export function useSidewaysRail(enabled: boolean) {
  return useSyncExternalStore(enabled ? subscribeSideways : noopSubscribe, enabled ? phoneSideways : never, never);
}
