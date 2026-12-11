import * as Phaser from "phaser";

const SHARED: Phaser.Types.Core.GameConfig = {
  loader: { maxParallelDownloads: 32, timeout: 20000, maxRetries: 2 },
  disablePreFX: true,
  disablePostFX: true,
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
