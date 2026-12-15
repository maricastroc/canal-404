import * as Phaser from "phaser";

const ART_BASE = process.env.ART_BASE ?? "";

function withTimeout(_key: string, _type: string, loader: Phaser.Loader.LoaderPlugin, file: Phaser.Loader.File) {
  if (file.xhrSettings && !file.xhrSettings.timeout) file.xhrSettings.timeout = loader.xhr.timeout;
}

function versioned(loader: Phaser.Loader.LoaderPlugin) {
  for (const file of loader.list.getArray()) {
    if (typeof file.url === "string" && file.url.startsWith("/assets/")) file.url = ART_BASE + file.url;
  }
}

class ArtLoader extends Phaser.Plugins.ScenePlugin {
  boot() {
    this.attach();
    this.systems?.events.on(Phaser.Scenes.Events.START, this.attach, this);
  }

  private attach() {
    const load = this.scene?.load;
    if (!load) return;
    load.off(Phaser.Loader.Events.ADD, withTimeout);
    load.on(Phaser.Loader.Events.ADD, withTimeout);
    if (!ART_BASE) return;
    load.off(Phaser.Loader.Events.START, versioned);
    load.on(Phaser.Loader.Events.START, versioned);
  }
}

const SHARED: Phaser.Types.Core.GameConfig = {
  loader: { maxParallelDownloads: 32, timeout: 20000, maxRetries: 2 },
  disablePreFX: true,
  disablePostFX: true,
  plugins: { scene: [{ key: "artLoader", plugin: ArtLoader }] },
};

export function createGame(config: Phaser.Types.Core.GameConfig) {
  return new Phaser.Game({ ...config, ...SHARED });
}

export function destroyGame(game: Phaser.Game) {
  const renderer = game.renderer;
  const gl = renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer ? renderer.gl : null;
  if (gl) game.events.once(Phaser.Core.Events.DESTROY, () => setTimeout(() => gl.getExtension("WEBGL_lose_context")?.loseContext(), 0));
  game.destroy(true);
}
