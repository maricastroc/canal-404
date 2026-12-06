import * as Phaser from "phaser";
import type { GameHostContext, GameInstance, GameModule, StartOptions } from "@/games/types";
import { GRAVITY } from "./config";
import { COPY } from "./copy";
import { LEVELS } from "./levels";
import { loadSave } from "./save";
import { BootScene } from "./scenes/BootScene";
import { EpilogueScene } from "./scenes/EpilogueScene";
import { measureFrame } from "./scenes/frame";
import { StageScene } from "./scenes/StageScene";
import { destroyGame } from "../kit/game";
import { CSS } from "@/games/kit/colors";

function mount(ctx: GameHostContext): GameInstance {
  ctx.onProgress(0, "art");
  const frame = measureFrame(ctx.parent);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: ctx.parent,
    width: frame.width,
    height: frame.height,
    backgroundColor: CSS.ink,
    transparent: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: { antialias: true, roundPixels: false, powerPreference: "high-performance" },
    input: {
      keyboard: { target: ctx.keyboardTarget },
      touch: { capture: true },
      activePointers: 4,
    },
    physics: {
      default: "arcade",
      arcade: { gravity: { x: 0, y: GRAVITY }, fps: 120, debug: false },
    },
    banner: false,
    audio: { noAudio: true },
    disableContextMenu: true,
    scene: [BootScene, StageScene, EpilogueScene],
    callbacks: {
      preBoot: (g) => {
        g.registry.set("ctx", ctx);
        g.registry.set("frame", frame);
        g.registry.set("level", 0);
        g.registry.set("checkpoint", null);
        g.registry.set("checkpoints", true);
        g.registry.set("resume", false);
      },
      postBoot: () => {
        ctx.onProgress(0.05, "art");
      },
    },
  });

  const stage = () => game.scene.getScene("stage") as StageScene | null;

  let frozen = false;
  const thaw = () => {
    if (!frozen) return;
    game.resume();
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      if (frozen) game.pause();
    }));
  };
  const freeze = () => {
    if (frozen) return;
    frozen = true;
    game.pause();
    window.addEventListener("resize", thaw);
  };
  const unfreeze = () => {
    if (!frozen) return;
    frozen = false;
    window.removeEventListener("resize", thaw);
    game.resume();
  };

  const restartScene = (resume: boolean) => {
    unfreeze();
    game.registry.set("autostart", true);
    game.registry.set("resume", resume);
    if (game.scene.isPaused("stage")) game.scene.resume("stage");
    stage()?.scene.restart();
  };

  return {
    start(options?: StartOptions) {
      unfreeze();
      const level = Phaser.Math.Clamp(options?.level ?? 0, 0, LEVELS.length - 1);
      const scene = stage();
      game.registry.set("resume", false);
      game.registry.set("checkpoints", options?.checkpoints !== false);
      if (options?.records) game.registry.set("records", options.records);
      if (scene && scene.isAttract && scene.currentLevel === level) {
        game.registry.set("checkpoint", null);
        scene.begin();
        return;
      }
      game.registry.set("level", level);
      game.registry.set("checkpoint", null);
      restartScene(false);
    },
    pause() {
      for (const key of ["stage", "epilogue"]) if (game.scene.isActive(key)) game.scene.pause(key);
      freeze();
    },
    resume() {
      unfreeze();
      for (const key of ["stage", "epilogue"]) if (game.scene.isPaused(key)) game.scene.resume(key);
    },
    restart() {
      const fromBell = stage()?.knockedOut === true;
      if (!fromBell) game.registry.set("checkpoint", null);
      restartScene(fromBell);
    },
    alt() {
      game.registry.set("checkpoint", null);
      restartScene(false);
    },
    levelGoals() {
      const owned = loadSave().stickers;
      const text = COPY[ctx.locale].result;
      return LEVELS.map((level) => {
        const ids = level.items.flatMap((item) => (item.kind === "sticker" ? [item.id] : []));
        const got = ids.filter((id) => owned.includes(id)).length;
        return [{ label: text.levelStickers(got, ids.length), done: got === ids.length }];
      });
    },
    setHighScore() {},
    destroy() {
      window.removeEventListener("resize", thaw);
      destroyGame(game);
    },
  };
}

const operationRecess: GameModule = { mount };

export default operationRecess;
