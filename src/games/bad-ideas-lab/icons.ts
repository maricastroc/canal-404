import type * as Phaser from "phaser";
import { ArrowBigDown, Crosshair, Info, Lightbulb, Maximize2, Minimize2, Play, RotateCcwSquare, RotateCwSquare, Square, Star, Trash, Undo2, X } from "lucide";
import type { IconSpec } from "../kit/icons";
import { CSS } from "@/games/kit/colors";

const RESOLUTION = 2;

const ICONS = {
  play: { icon: Play, size: 44, strokeWidth: 2.2, fill: CSS.paper },
  stop: { icon: Square, size: 36, strokeWidth: 2.7, fill: CSS.paper },
  trash: { icon: Trash, size: 38, strokeWidth: 2.5, fill: CSS.steel },
  hint: { icon: Lightbulb, size: 40, strokeWidth: 2.4, fill: CSS.sun },
  rotate: { icon: RotateCwSquare, size: 52, strokeWidth: 3.2 },
  "rotate-back": { icon: RotateCcwSquare, size: 52, strokeWidth: 3.2 },
  undo: { icon: Undo2, size: 40, strokeWidth: 2.8 },
  info: { icon: Info, size: 32, strokeWidth: 2.6, color: CSS.screen },
  overview: { icon: Maximize2, size: 36, strokeWidth: 2.8 },
  closeup: { icon: Minimize2, size: 36, strokeWidth: 2.8 },
  recenter: { icon: Crosshair, size: 36, strokeWidth: 2.8 },
  remove: { icon: X, size: 56, strokeWidth: 3.4 },
  "remove-inner": { icon: X, size: 56, strokeWidth: 1.3, color: CSS.paper },
  "arrow-down": { icon: ArrowBigDown, size: 84, strokeWidth: 2, fill: CSS.sun },
  star: { icon: Star, size: 76, strokeWidth: 2.4, fill: CSS.sun },
} satisfies Record<string, Omit<IconSpec, "key">>;

export type IconName = keyof typeof ICONS;

function iconKey(name: IconName) {
  return `icon-${name}`;
}

export const ICON_SPECS: IconSpec[] = (Object.keys(ICONS) as IconName[]).map((name) => {
  const spec: Omit<IconSpec, "key"> = ICONS[name];
  return { color: CSS.ink, ...spec, key: iconKey(name), size: spec.size * RESOLUTION };
});

export function setIcon(image: Phaser.GameObjects.Image, name: IconName, size: number = ICONS[name].size) {
  return image.setTexture(iconKey(name)).setDisplaySize(size, size);
}

export function addIcon(scene: Phaser.Scene, x: number, y: number, name: IconName, size?: number) {
  return setIcon(scene.add.image(x, y, iconKey(name)), name, size);
}
