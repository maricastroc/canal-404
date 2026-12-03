import type * as Phaser from "phaser";
import { KID_UNIT } from "./config";
import { KID_FRAMES } from "./kidArt";

export const KID_RES = 1.5;

export function kidSize(key: string) {
  const [, , w, h] = KID_FRAMES[key];
  return { width: Math.round(w * KID_UNIT * KID_RES), height: Math.round(h * KID_UNIT * KID_RES) };
}

export function wearKid(img: Phaser.GameObjects.Image, key: string, feet: number) {
  const [x, y, w, h] = KID_FRAMES[key];
  return img.setTexture(key).setOrigin(-x / w, (-feet / KID_UNIT - y) / h).setScale(1 / KID_RES);
}
