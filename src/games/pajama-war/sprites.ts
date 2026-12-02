import type { KidId, Pose } from "./config";
import { KID_FRAMES } from "./kidArt";

export type KidTexture = { key: string; ox: number; oy: number; w: number; h: number };

export function kidTexture(kid: KidId, pose: Pose, facing: number): KidTexture {
  const key = `kid-${kid}-${pose}${facing < 0 ? "-l" : ""}`;
  const [x, y, w, h] = KID_FRAMES[key];
  return { key, ox: -x / w, oy: -y / h, w, h };
}
