import * as Phaser from "phaser";

const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";
const kept = new Set<string>();

export function keepSourceImages(keys: string[]) {
  for (const key of keys) kept.add(key);
}

export function shedUploadedImages(game: Phaser.Game, onRestore: () => void) {
  game.textures.on(Phaser.Textures.Events.ADD, (key: string, texture: Phaser.Textures.Texture) => {
    if (key.startsWith("__") || kept.has(key)) return;
    for (const source of texture.source) {
      const image = source.image;
      if (!source.glTexture || !(image instanceof HTMLImageElement)) continue;
      image.onload = null;
      image.onerror = null;
      image.width = source.width;
      image.height = source.height;
      image.src = BLANK;
    }
  });
  const watch = () => game.renderer?.on(Phaser.Renderer.Events.RESTORE_WEBGL, onRestore);
  if (game.renderer) watch();
  else game.events.once(Phaser.Core.Events.BOOT, watch);
}
