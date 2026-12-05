import * as Phaser from "phaser";
import type { Locale } from "@/i18n/locales";
import { artUrl } from "@/lib/art/englishArt";

export function reportFailedLoads(scene: Phaser.Scene, onError: (error: unknown) => void) {
  if (scene.load.list.size === 0) return;
  scene.load.once(Phaser.Loader.Events.COMPLETE, (_loader: Phaser.Loader.LoaderPlugin, _loaded: number, failed: number) => {
    if (failed > 0) onError(new Error(`${failed} game files failed to load`));
  });
}

const localizedLoaders = new WeakSet<Phaser.Loader.LoaderPlugin>();

export function localizeArt(scene: Phaser.Scene, locale: Locale) {
  if (locale !== "en" || localizedLoaders.has(scene.load)) return;
  localizedLoaders.add(scene.load);
  scene.load.on(Phaser.Loader.Events.ADD, (_key: string, _type: string, _loader: Phaser.Loader.LoaderPlugin, file: Phaser.Loader.File) => {
    if (typeof file.url === "string") file.url = artUrl(file.url, locale);
  });
}
