import type * as Phaser from "phaser";
import { KID_UNIT } from "./config";
import { HAT_FRAME, KID_CROWNS, KID_FRAMES, KID_HANDS } from "./kidArt";

export const KID_RES = 1.5;

export type Squash = readonly [number, number, number, string?];

export function kidSize(key: string) {
  const [, , w, h] = KID_FRAMES[key];
  return { width: Math.round(w * KID_UNIT * KID_RES), height: Math.round(h * KID_UNIT * KID_RES) };
}

export function wearKid(img: Phaser.GameObjects.Image, key: string, feet: number) {
  const [x, y, w, h] = KID_FRAMES[key];
  return img.setTexture(key).setOrigin(-x / w, (-feet / KID_UNIT - y) / h).setScale(1 / KID_RES);
}

export function kidHand(img: Phaser.GameObjects.Image, key: string, feet: number, side: "near" | "far") {
  const [x, y] = KID_HANDS[key][side];
  return { x: img.x + x * KID_UNIT * (img.flipX ? -1 : 1), y: img.y + y * KID_UNIT + feet };
}

export function hatSize() {
  return { width: Math.round(HAT_FRAME[2] * KID_UNIT * KID_RES), height: Math.round(HAT_FRAME[3] * KID_UNIT * KID_RES) };
}

export const HAT_ORIGIN = { x: -HAT_FRAME[0] / HAT_FRAME[2], y: -HAT_FRAME[1] / HAT_FRAME[3] };

export function wearHat(hat: Phaser.GameObjects.Image, kid: Phaser.GameObjects.Image, feet: number) {
  const [x, y, tilt] = KID_CROWNS[kid.texture.key];
  const lean = (kid.angle * Math.PI) / 180;
  const dx = x * KID_UNIT * kid.scaleX * KID_RES;
  const dy = (y * KID_UNIT + feet) * kid.scaleY * KID_RES;
  hat.setPosition(kid.x + dx * Math.cos(lean) - dy * Math.sin(lean), kid.y + dx * Math.sin(lean) + dy * Math.cos(lean)).setAngle(tilt + kid.angle).setScale(kid.scaleX, kid.scaleY);
}

export class KidRig {
  private motion?: Phaser.Tweens.Tween | Phaser.Tweens.TweenChain;

  constructor(
    private scene: Phaser.Scene,
    readonly img: Phaser.GameObjects.Image,
    private reduced: boolean,
    private period: number,
  ) {}

  private halt() {
    if (this.motion && !this.motion.isDestroyed()) this.motion.stop();
    this.motion = undefined;
  }

  breathe() {
    this.halt();
    const base = 1 / KID_RES;
    this.img.setScale(base);
    if (this.reduced) return;
    this.motion = this.scene.tweens.add({ targets: this.img, scaleX: base * 0.994, scaleY: base * 1.016, duration: this.period, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  shape(steps: readonly Squash[]) {
    this.halt();
    const base = 1 / KID_RES;
    if (this.reduced) {
      this.img.setScale(base);
      return;
    }
    this.motion = this.scene.tweens.chain({
      targets: this.img,
      tweens: steps.map(([x, y, duration, ease]) => ({ scaleX: base * x, scaleY: base * y, duration, ease: ease ?? "Sine.easeOut" })),
      onComplete: () => this.breathe(),
    });
  }
}
