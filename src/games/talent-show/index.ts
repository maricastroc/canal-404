import * as Phaser from "phaser";
import type { GameHostContext, GameInstance, GameModule, StartOptions } from "@/games/types";
import { songResult } from "./result";
import { sameShape, shapeFor, type Shape } from "./scenes/layout";
import { StageScene, type Carry, type TalentBridge } from "./scenes/StageScene";
import type { RoundId } from "./song/notation";
import { SONG_ORDER } from "./song/songs";
import { createGame, destroyGame } from "../kit/game";
import { CSS } from "@/games/kit/colors";
import { coarsePointer } from "@/games/kit/touch";

const TUTORIAL_KEY = "canal404:talent-show:tutorial:v1";
const OLD_CALIBRATION_KEY = "canal404:talent-show:calibration:v1";
const OLD_ASSIST_KEY = "canal404:talent-show:assist:v1";
const FINALE_ACHIEVEMENT = "talent-finale";
const RESULT_HOLD_MS = 1800;
const SHOW_HOLD_MS = 2800;
const FINALE_HOLD_MS = 5200;
const CUT_HOLD_MS = 4400;
const IGNORED_KEYS = new Set(["Tab", "MetaLeft", "MetaRight", "AltLeft", "AltRight", "ControlLeft", "ControlRight", "ShiftLeft", "ShiftRight", "CapsLock", "F5", "F12"]);

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

function forget(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
}

function tutorialSeen() {
  if (read(OLD_CALIBRATION_KEY) !== null) {
    write(TUTORIAL_KEY, "1");
    forget(OLD_CALIBRATION_KEY);
  }
  return read(TUTORIAL_KEY) === "1";
}

function shapeOf(parent: HTMLElement): Shape {
  const { width, height } = parent.getBoundingClientRect();
  return shapeFor(width, height, coarsePointer());
}

function inlineScore(parent: HTMLElement) {
  return parent.getBoundingClientRect().width < 640;
}

function mount(ctx: GameHostContext): GameInstance {
  ctx.onProgress(0, "art");
  let game: Phaser.Game | null = null;
  let ready = false;
  let level = 0;
  let started = false;
  let idle = true;
  let pending: number | null = null;
  let revealDue = 0;
  let revealLeft: number | null = null;
  let reveal: (() => void) | null = null;
  let shape = shapeOf(ctx.parent);
  let stale = false;
  let carried: Carry | null = null;
  let afterRestore: "resume" | "restart" | null = null;
  const pointers = new Set<number>();
  const opened = new Set<RoundId>();

  const scene = () => (game && game.scene.isActive("stage") ? (game.scene.getScene("stage") as StageScene) : null);

  const clearPending = () => {
    if (pending !== null) window.clearTimeout(pending);
    pending = null;
    revealLeft = null;
    reveal = null;
  };

  const boot = () => {
    forget(OLD_ASSIST_KEY);
    const bridge: TalentBridge = {
      locale: ctx.locale,
      fonts: { display: ctx.fonts.display, body: ctx.fonts.body },
      shape,
      touch: coarsePointer(),
      inlineScore: inlineScore(ctx.parent),
      reducedMotion: ctx.reducedMotion,
      tutorial: { seen: tutorialSeen, done: () => write(TUTORIAL_KEY, "1") },
      rounds: { due: (round) => !opened.has(round), done: (round) => opened.add(round) },
      onLoad: (value) => {
        if (!ready) ctx.onProgress(value, "art");
      },
      onError: (error) => ctx.onError(error),
      onReady: () => {
        if (ready) {
          const kept = carried;
          const then = afterRestore;
          carried = null;
          afterRestore = null;
          const current = scene();
          if (kept && current) {
            current.restore(kept);
            if (then === "resume") current.resume();
            else if (then === "restart") current.restartSong();
          } else if (started) {
            current?.prepare(SONG_ORDER[level]);
            if (then === "restart") current?.restartSong();
          }
          if (stale) reshape();
          return;
        }
        ready = true;
        ctx.onProgress(1, "scene");
        ctx.onReady();
      },
      onRun: (report) => {
        clearPending();
        idle = true;
        const result = songResult(report, ctx.locale);
        ctx.onEvent({ type: "score", score: result.score });
        const finale = report.song === "medley" && result.won;
        if (finale) ctx.onEvent({ type: "achievement", id: FINALE_ACHIEVEMENT });
        const show = () => {
          clearPending();
          ctx.onEvent({ type: "finished", result });
        };
        reveal = show;
        const cut = report.verdict.cutAt !== null;
        const wait = ctx.reducedMotion ? 400 : finale ? FINALE_HOLD_MS : cut ? CUT_HOLD_MS : result.won ? SHOW_HOLD_MS : RESULT_HOLD_MS;
        revealDue = performance.now() + wait;
        pending = window.setTimeout(show, wait);
      },
      onSkip: () => reveal?.(),
      announce: (message) => ctx.onEvent({ type: "announce", message }),
      onPauseRequest: () => ctx.onEvent({ type: "pause-request" }),
      onScore: (score) => ctx.onEvent({ type: "score", score }),
    };
    game = createGame({
      type: Phaser.AUTO,
      parent: ctx.parent,
      width: shape.W,
      height: shape.H,
      backgroundColor: CSS.plum900,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { antialias: true, roundPixels: false },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      banner: false,
      audio: { noAudio: true },
      disableContextMenu: true,
      scene: [StageScene],
      callbacks: {
        preBoot: (g) => {
          g.registry.set("bridge", bridge);
        },
      },
    });
  };

  const down = (event: PointerEvent) => {
    if (event.button > 0) return;
    event.preventDefault();
    pointers.add(event.pointerId);
    try {
      ctx.parent.setPointerCapture(event.pointerId);
    } catch {}
    scene()?.press(event.timeStamp, `p${event.pointerId}`, event.pageX, event.pageY);
  };

  const up = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId)) return;
    event.preventDefault();
    scene()?.release(event.timeStamp, `p${event.pointerId}`, event.pageX, event.pageY);
    hover(event);
  };

  const hover = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    ctx.parent.style.cursor = scene()?.overButton(event.pageX, event.pageY) ? "pointer" : "";
  };

  const keydown = (event: KeyboardEvent) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || IGNORED_KEYS.has(event.code)) return;
    event.preventDefault();
    scene()?.key(event.code, event.timeStamp);
  };

  const keyup = (event: KeyboardEvent) => {
    if (IGNORED_KEYS.has(event.code)) return;
    scene()?.keyUp(event.code, event.timeStamp);
  };

  const target = ctx.keyboardTarget;
  ctx.parent.addEventListener("pointerdown", down);
  ctx.parent.addEventListener("pointerup", up);
  ctx.parent.addEventListener("pointercancel", up);
  ctx.parent.addEventListener("pointermove", hover);
  target.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);

  const reshape = () => {
    if (!game) return false;
    const next = shapeOf(ctx.parent);
    if (sameShape(next, shape)) {
      stale = false;
      return false;
    }
    const current = scene();
    if (!ready || !current || (current.live() ? next.kind === shape.kind : idle)) {
      stale = true;
      return false;
    }
    if (current.live()) {
      carried = current.carry() ?? carried;
      ctx.onEvent({ type: "pause-request" });
    }
    shape = next;
    stale = false;
    current.quit();
    destroyGame(game);
    boot();
    return true;
  };

  const observer = new ResizeObserver(() => {
    if (!game || reshape()) return;
    game.scale.getParentBounds();
    game.scale.refresh();
  });
  observer.observe(ctx.parent);

  boot();

  return {
    start(options?: StartOptions) {
      clearPending();
      started = true;
      idle = false;
      carried = null;
      afterRestore = null;
      level = Math.max(0, Math.min(SONG_ORDER.length - 1, options?.level ?? 0));
      if (stale && reshape()) return;
      scene()?.prepare(SONG_ORDER[level]);
    },
    pause() {
      scene()?.pause();
      if (pending === null) return;
      window.clearTimeout(pending);
      pending = null;
      revealLeft = Math.max(0, revealDue - performance.now());
    },
    resume() {
      if (carried) afterRestore = "resume";
      else scene()?.resume();
      const show = reveal;
      if (revealLeft === null || !show) return;
      revealDue = performance.now() + revealLeft;
      pending = window.setTimeout(show, revealLeft);
      revealLeft = null;
    },
    restart() {
      clearPending();
      idle = false;
      if (carried) afterRestore = "restart";
      else if (stale && reshape()) afterRestore = "restart";
      else scene()?.restartSong();
    },
    setHighScore() {},
    destroy() {
      clearPending();
      ctx.parent.removeEventListener("pointerdown", down);
      ctx.parent.removeEventListener("pointerup", up);
      ctx.parent.removeEventListener("pointercancel", up);
      ctx.parent.removeEventListener("pointermove", hover);
      ctx.parent.style.cursor = "";
      target.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      observer.disconnect();
      scene()?.quit();
      if (game) destroyGame(game);
      game = null;
    },
  };
}

const talentShow: GameModule = { mount };

export default talentShow;
