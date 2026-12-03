import { P } from "@/lib/palette";
import type { FrameName } from "./types";

export const KID_HEIGHT = 200;
export const HEAD_RATIO = 0.38;
export const HEAD_UNIT = KID_HEIGHT * HEAD_RATIO;

export const INK = P.ink;

export const LINE = { outline: 3, inner: 2.4, fine: 1.5 } as const;

export const FRAMES: Record<FrameName, { x: number; y: number; w: number; h: number }> = {
  standard: { x: -110, y: -222, w: 220, h: 232 },
  wide: { x: -170, y: -222, w: 340, h: 232 },
  low: { x: -170, y: -160, w: 340, h: 176 },
  bust: { x: -62, y: -222, w: 124, h: 120 },
  tall: { x: -140, y: -292, w: 280, h: 302 },
  tallBust: { x: -70, y: -284, w: 140, h: 136 },
};

export const GUIDES = [
  { y: -200, label: "topo do cabelo" },
  { y: -157, label: "linha dos olhos" },
  { y: -124, label: "queixo" },
  { y: -62, label: "quadril" },
  { y: -34, label: "joelho" },
  { y: 0, label: "chão" },
] as const;

export function scaleFor(height: number) {
  return height / KID_HEIGHT;
}
