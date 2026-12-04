import * as Phaser from "phaser";
import type { IconNode } from "lucide";
import { CSS } from "./colors";

export type IconSpec = {
  key: string;
  icon: IconNode;
  size: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
};

function attributes(attrs: Record<string, string | number | undefined>) {
  return Object.entries(attrs)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `${name}="${String(value)}"`)
    .join(" ");
}

export function iconSvg({ icon, size, color = CSS.ink, strokeWidth = 2.6, fill = "none" }: Omit<IconSpec, "key">) {
  const body = icon.map(([tag, attrs]) => `<${tag} ${attributes(attrs as Record<string, string | number | undefined>)}/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export function loadIcons(scene: Phaser.Scene, specs: IconSpec[]) {
  const urls: string[] = [];
  for (const spec of specs) {
    const url = URL.createObjectURL(new Blob([iconSvg(spec)], { type: "image/svg+xml" }));
    urls.push(url);
    scene.load.svg(spec.key, url, { width: spec.size, height: spec.size });
  }
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => urls.forEach((url) => URL.revokeObjectURL(url)));
}

const origins = new Map<string, [number, number]>();

export function iconOrigin(scene: Phaser.Scene, key: string): [number, number] {
  const known = origins.get(key);
  if (known) return known;
  const src = scene.textures.get(key).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const canvas = document.createElement("canvas");
  canvas.width = src.width;
  canvas.height = src.height;
  const g = canvas.getContext("2d");
  if (!g || !canvas.width || !canvas.height) return [0.5, 0.5];
  g.drawImage(src, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, canvas.height).data;
  let x0 = canvas.width;
  let y0 = canvas.height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      if (data[(y * canvas.width + x) * 4 + 3] < 40) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  const origin: [number, number] = x1 < 0 ? [0.5, 0.5] : [(x0 + x1 + 1) / 2 / canvas.width, (y0 + y1 + 1) / 2 / canvas.height];
  origins.set(key, origin);
  return origin;
}
