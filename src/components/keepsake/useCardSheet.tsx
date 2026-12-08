"use client";

import { useCallback, useRef, useState, type ComponentType } from "react";
import type { ChristmasCardData } from "./ChristmasCardArt";

type Sheet = ComponentType<{ card: ChristmasCardData; onClose: () => void }>;

export function useCardSheet() {
  const [sheet, setSheet] = useState<{ Component: Sheet; card: ChristmasCardData } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback(async (card: ChristmasCardData, from?: HTMLElement | null) => {
    opener.current = from ?? (document.activeElement as HTMLElement | null);
    const { CardSheet } = await import("./CardSheet");
    setSheet({ Component: CardSheet, card });
  }, []);
  const close = useCallback(() => {
    setSheet(null);
    window.setTimeout(() => opener.current?.focus(), 0);
  }, []);
  const node = sheet ? <sheet.Component card={sheet.card} onClose={close} /> : null;
  return { open, node };
}
