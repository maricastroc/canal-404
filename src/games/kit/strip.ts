import type * as Phaser from "phaser";

export function tileStrip(scene: Phaser.Scene, x: number, y: number, width: number, height: number, key: string) {
  const strip = scene.add.tileSprite(x, y, 2, 2, key).setSize(width, height);
  strip.updateDisplayOrigin();
  return strip;
}
