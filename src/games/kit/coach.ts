import type * as Phaser from "phaser";
import { HEX } from "./colors";

const RING = { under: 7, line: 4, underAlpha: 0.6, low: 0.3, ms: 560 };

export type RingShape = { x: number; y: number; r: number } | { x: number; y: number; w: number; h: number; radius: number };

export function attentionRing(g: Phaser.GameObjects.Graphics, shape: RingShape, k = 1, alpha = 1, color: number = HEX.sun) {
  const stroke = () => ("r" in shape ? g.strokeCircle(shape.x, shape.y, shape.r) : g.strokeRoundedRect(shape.x, shape.y, shape.w, shape.h, shape.radius));
  g.lineStyle(RING.under * k, HEX.ink, RING.underAlpha * alpha);
  stroke();
  g.lineStyle(RING.line * k, color, alpha);
  stroke();
}

export function attentionPulse(scene: Phaser.Scene, target: Phaser.GameObjects.Components.AlphaSingle & Phaser.GameObjects.GameObject, reduced: boolean) {
  target.setAlpha(1);
  if (reduced) return undefined;
  return scene.tweens.add({ targets: target, alpha: RING.low, duration: RING.ms, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
}

export function attentionAlpha(ms: number, reduced: boolean) {
  if (reduced) return 1;
  return RING.low + (1 - RING.low) * (0.5 + 0.5 * Math.cos((Math.PI * ms) / RING.ms));
}
