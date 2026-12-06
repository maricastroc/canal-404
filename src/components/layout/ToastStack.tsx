"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useLocalPathname } from "@/i18n/client";
import { useFlatScreen, useNarrowScreen, useWideScreen } from "@/lib/device";
import { useToasts } from "@/lib/progress/hooks";

const ToastList = dynamic(() => import("./ToastList").then((m) => m.ToastList), { ssr: false });

export function ToastStack() {
  const toasts = useToasts();
  const pathname = useLocalPathname();
  const inGame = pathname.startsWith("/play");
  const inRoom = pathname === "/";
  const wide = useWideScreen();
  const narrow = useNarrowScreen();
  const flat = useFlatScreen();
  const compact = inGame || (inRoom && !wide);
  const room = compact || narrow || flat ? 1 : 3;
  const [shown, setShown] = useState(false);
  if (toasts.length > 0 && !shown) setShown(true);
  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className={`pointer-events-none fixed z-[80] ${
        inGame
          ? "left-1/2 top-2.5 w-max max-w-[min(34vw,22rem)] -translate-x-1/2 max-lg:opacity-0"
          : inRoom
            ? "left-1/2 top-20 w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flat:bottom-3 flat:left-3 flat:top-auto flat:translate-x-0 xl:inset-x-auto xl:bottom-5 xl:right-5 xl:top-auto xl:w-96 xl:max-w-none xl:translate-x-0"
            : "inset-x-3 top-20 sm:inset-x-auto sm:right-5 sm:w-96 [@media(max-height:520px)]:top-16 [@media(max-height:520px)]:w-72"
      }`}
    >
      <ul className={`flex flex-col gap-3 ${compact ? "items-center" : "items-end"}`}>{shown && <ToastList toasts={toasts.slice(0, room)} waiting={room === 1 && toasts.length > 1} compact={compact} />}</ul>
    </div>
  );
}
