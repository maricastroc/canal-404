import * as Phaser from "phaser";
import { CSS } from "@/games/kit/colors";
import { createGame, destroyGame } from "../../kit/game";
import { ONLINE_LEVEL } from "../core/online";
import { ArenaScene } from "../scenes/ArenaScene";
import { BootScene } from "../scenes/BootScene";
import { measureFrame } from "../scenes/frame";
import type { OnlineGameModule, OnlineSession, RoomState } from "./protocol";
import { ONLINE_SCENE, OnlineArenaScene } from "./scene";

const ATTRACT = { key: "arena", data: { mode: "attract" } };
const MATCH = { key: ONLINE_SCENE, data: {} };

const live = (state: RoomState | null) => Boolean(state && state.phase !== "lobby");

const pajamaOnline: OnlineGameModule = {
  mount(ctx, session: OnlineSession) {
    ctx.onProgress(0, "art");
    const frame = measureFrame(ctx.parent);
    let round = live(session.state) ? session.state!.round : -1;
    const game = createGame({
      type: Phaser.AUTO,
      parent: ctx.parent,
      width: frame.width,
      height: frame.height,
      backgroundColor: CSS.ink,
      transparent: false,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { antialias: true, roundPixels: false, powerPreference: "high-performance" },
      input: { keyboard: { target: ctx.keyboardTarget }, touch: { capture: true }, activePointers: 4 },
      banner: false,
      audio: { noAudio: true },
      disableContextMenu: true,
      scene: [BootScene, ArenaScene, OnlineArenaScene],
      callbacks: {
        preBoot: (g) => {
          g.registry.set("ctx", ctx);
          g.registry.set("frame", frame);
          g.registry.set("level", ONLINE_LEVEL);
          g.registry.set("kid", null);
          g.registry.set("forcedKid", false);
          g.registry.set("session", session);
          g.registry.set("boot", round >= 0 ? MATCH : ATTRACT);
        },
        postBoot: () => ctx.onProgress(0.05, "art"),
      },
    });

    const show = (next: { key: string; data: object }) => {
      for (const key of [ATTRACT.key, MATCH.key]) if (key !== next.key && game.scene.isActive(key)) game.scene.stop(key);
      if (game.scene.isActive(next.key)) game.scene.getScene(next.key).scene.restart(next.data);
      else game.scene.start(next.key, next.data);
    };

    const off = session.onRoom((state) => {
      if (!game.registry.get("booted")) {
        round = live(state) ? state.round : -1;
        game.registry.set("boot", round >= 0 ? MATCH : ATTRACT);
        return;
      }
      if (live(state) && state.round !== round) {
        round = state.round;
        show(MATCH);
      } else if (!live(state) && round >= 0) {
        round = -1;
        show(ATTRACT);
      }
    });

    return {
      destroy() {
        off();
        destroyGame(game);
      },
    };
  },
};

export default pajamaOnline;
