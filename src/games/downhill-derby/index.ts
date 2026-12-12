import * as Phaser from "phaser";
import type { GameHostContext, GameInstance, GameModule, IntroMilestone, LevelGoal, StartOptions } from "@/games/types";
import { RACE_COPY } from "./copy";
import { DEFAULT_CAMERA, InputState } from "./input";
import { earnFeat, firstWin, openFeats, settleGoals, trackGoals } from "./goals";
import type { FeatId } from "./save";
import { goalOf, raceResult } from "./result";
import { addWin, christmasKeepsake, isMaster, isUnlocked, loadSave, MASTER_TOTAL, masterCount, settleCard, updateSave, wonWith, writeSave } from "./save";
import { BootScene } from "./scenes/BootScene";
import { CourseArtScene, releaseCourseArt } from "./scenes/CourseArtScene";
import { measureFrame } from "./scenes/frame";
import { GarageScene, type GarageData, type GarageHost } from "./scenes/GarageScene";
import { RaceScene, type RaceFinish, type RaceForm, type SceneBridge } from "./scenes/RaceScene";
import { CART_IDS, isCart, UNLOCKS, type CartId } from "./sim/carts";
import type { CourseId } from "./sim/course";
import { DEFAULT_PARAMS, cloneParams } from "./sim/params";
import { formPace, recordSkill, skillOf } from "./sim/pick";
import { CAMPAIGN_COURSES, MASTER_COURSES, RACE_COURSES } from "./sim/score";
import { loadRivals, type RivalDef } from "./sim/tapes";
import { createGame, destroyGame } from "../kit/game";
import { PadPoller, stageFocused, type PadButton, type PadEdge } from "../kit/gamepad";
import { shedUploadedImages } from "../kit/textures";

const GARAGE_PAD: Partial<Record<PadButton, string>> = { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", south: "Enter", north: "KeyG" };

const RACE_KEYS = new Set(["Space", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "KeyS", "KeyA", "KeyD", "KeyW"]);

function newForm(): RaceForm {
  return { best: Infinity, recent: [], runs: 0, ghost: null, coach: -1 };
}

function mount(ctx: GameHostContext): GameInstance {
  ctx.onProgress(0, "art");
  const input = new InputState();
  const forms = new Map<string, RaceForm>();
  const earned = new Map<CourseId, Set<FeatId>>();
  const rivals = new Map<CourseId, Promise<readonly RivalDef[]>>();
  const initial = loadSave();
  let level = 0;
  let cart: CartId = initial.cart;
  let ghost = initial.ghost;
  let chosen = false;
  let forced = false;
  let unlockedNow: CartId | null = null;
  let token = 0;
  let destroyed = false;
  let paused = false;
  let held: (() => void) | null = null;
  let skill: number | null = null;

  const course = () => RACE_COURSES[level];

  const rivalsFor = (id: CourseId) => {
    let pending = rivals.get(id);
    if (!pending) {
      pending = loadRivals(id);
      pending.catch(() => rivals.delete(id));
      rivals.set(id, pending);
    }
    return pending;
  };

  const formFor = (id: CourseId, rider: CartId) => {
    const key = `${id}:${rider}`;
    let form = forms.get(key);
    if (!form) {
      form = newForm();
      forms.set(key, form);
    }
    return form;
  };

  const skillHint = (id: CourseId, rider: CartId) => {
    if (skill !== null) return skill;
    const tracks = loadSave().tracks;
    const times: Partial<Record<CourseId, number>> = {};
    for (const course of RACE_COURSES) {
      const record = tracks[course];
      if (record) times[course] = record.time;
    }
    return recordSkill(times, id, rider);
  };

  const bridge: SceneBridge = {
    locale: ctx.locale,
    fonts: { display: ctx.fonts.display, body: ctx.fonts.body },
    reducedMotion: ctx.reducedMotion,
    params: cloneParams(DEFAULT_PARAMS),
    camera: { ...DEFAULT_CAMERA },
    input,
    course: course(),
    cart,
    ghost,
    rivalDefs: [],
    form: newForm(),
    skill: null,
    pennant: isMaster(initial),
    records: {
      load: (id) => loadSave().tracks[id] ?? null,
      save: (id, record) => {
        updateSave((save) => {
          save.tracks[id] = record;
        });
      },
      win: (id, rider) => {
        updateSave((save) => addWin(save, id, rider));
      },
      won: (id, rider) => wonWith(loadSave(), id, rider),
    },
    onBeat: (id, rival) => {
      const target = CART_IDS.find((c) => UNLOCKS[c]?.course === id && UNLOCKS[c]?.beat === rival);
      if (!target || isUnlocked(loadSave(), target)) return;
      updateSave((save) => {
        save.unlocked.push(target);
        save.reveal = target;
      });
      unlockedNow = target;
    },
    challenges: {
      open: (id) => openFeats(loadSave(), id),
      earn: (id, feat) => {
        updateSave((save) => earnFeat(save, id, feat));
        earned.set(id, (earned.get(id) ?? new Set<FeatId>()).add(feat));
      },
    },
    onShow: (points) => ctx.onEvent({ type: "score", score: points }),
    announce: (message) => ctx.onEvent({ type: "announce", message }),
    onFinish: (finish: RaceFinish) => {
      const recent = formFor(finish.course, finish.cart).recent;
      if (recent.length > 0) skill = skillOf(formPace(recent), finish.course, finish.cart);
      const save = loadSave();
      const goals = settleGoals(save, finish.course, finish.cart, finish.stats, finish.place, earned.get(finish.course));
      earned.delete(finish.course);
      const status = finish.course === "christmas" ? settleCard(save, { time: finish.time, place: finish.place, cart: finish.cart, at: Date.now() }) : null;
      const card = status && save.christmasCard ? { status, race: save.christmasCard } : null;
      writeSave(save);
      const master = isMaster(save);
      const won = (ids: readonly CourseId[]) => ids.every((id) => Object.keys(save.wins[id] ?? {}).length > 0);
      const crown = { sweep: won(MASTER_COURSES), every: won(CAMPAIGN_COURSES), master, fresh: master && MASTER_COURSES.includes(finish.course) && firstWin(save, finish.course, finish.cart, finish.place) };
      const result = raceResult(finish, ctx.locale, unlockedNow, crown, goals, card);
      unlockedNow = null;
      ctx.onEvent({ type: "score", score: result.score });
      ctx.onEvent({ type: "finished", result });
    },
  };

  const garageHost: GarageHost = {
    locale: ctx.locale,
    fonts: bridge.fonts,
    reducedMotion: ctx.reducedMotion,
    pick: (picked) => {
      cart = picked;
      chosen = true;
      updateSave((save) => {
        save.cart = picked;
      });
      void race();
    },
    announce: (message) => ctx.onEvent({ type: "announce", message, fresh: true }),
    toggleGhost: () => {
      ghost = !ghost;
      updateSave((save) => {
        save.ghost = ghost;
      });
      return ghost;
    },
  };

  const frame = measureFrame(ctx.parent);
  const game = createGame({
    type: Phaser.AUTO,
    parent: ctx.parent,
    width: frame.width,
    height: frame.height,
    backgroundColor: "#8fd4f7",
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { antialias: true, roundPixels: false, powerPreference: "high-performance" },
    input: { keyboard: false, touch: { capture: true }, activePointers: 4 },
    banner: false,
    audio: { noAudio: true },
    disableContextMenu: true,
    scene: [BootScene, GarageScene, CourseArtScene],
    callbacks: {
      preBoot: (g) => {
        g.registry.set("ctx", ctx);
        g.registry.set("frame", frame);
        g.registry.set("bridge", bridge);
        g.registry.set("garage", garageHost);
        g.registry.set("attract", { attract: true, course: course(), index: level, cart, ghost, ghosts: [], unlocked: initial.unlocked, wins: initial.wins[course()] ?? {}, pennant: isMaster(initial), fresh: null } satisfies GarageData);
      },
      postBoot: () => ctx.onProgress(0.05, "art"),
    },
  });

  shedUploadedImages(game, () => ctx.onRemount());

  const courseArt = (id: CourseId) => {
    const scene = game.scene.getScene("course-art") as CourseArtScene | null;
    return scene && game.scene.isActive("course-art") ? scene.prepare(id) : Promise.resolve();
  };

  const raceScene = () => (game.scene.getScene("race") as RaceScene | null) ?? null;
  const garageScene = () => (game.scene.isActive("garage") || game.scene.isPaused("garage") ? (game.scene.getScene("garage") as GarageScene) : null);
  const racing = () => game.scene.isActive("race") || game.scene.isPaused("race");

  const resumeAll = () => {
    for (const key of ["garage", "race"]) if (game.scene.isPaused(key)) game.scene.resume(key);
  };

  const showGarage = (data: GarageData) => {
    if (game.scene.isActive("garage")) game.scene.getScene("garage").scene.restart(data);
    else game.scene.start("garage", data);
  };

  const garage = () => {
    token += 1;
    input.releaseAll();
    resumeAll();
    if (game.scene.getScene("race")) game.scene.remove("race");
    releaseCourseArt(game.textures, course());
    void courseArt(course()).catch(() => undefined);
    const save = loadSave();
    const fresh = save.reveal ?? null;
    if (fresh) {
      updateSave((next) => {
        delete next.reveal;
      });
    }
    const ghosts = CART_IDS.filter((id) => forms.get(`${course()}:${id}`)?.ghost);
    showGarage({ attract: false, course: course(), index: level, cart, ghost, ghosts, unlocked: save.unlocked, wins: save.wins[course()] ?? {}, pennant: isMaster(save), fresh: fresh ? { cart: fresh, played: false } : null });
  };

  const race = async () => {
    const ticket = (token += 1);
    const id = course();
    if (game.scene.getScene("race") && bridge.course !== id) {
      game.scene.remove("race");
      const save = loadSave();
      showGarage({ attract: true, course: id, index: level, cart, ghost, ghosts: [], unlocked: save.unlocked, wins: save.wins[id] ?? {}, pennant: isMaster(save), fresh: null });
    }
    releaseCourseArt(game.textures, id);
    let defs: readonly RivalDef[];
    try {
      [defs] = await Promise.all([rivalsFor(id), courseArt(id)]);
    } catch (error) {
      if (!destroyed && ticket === token) ctx.onError(error);
      return;
    }
    if (destroyed || ticket !== token) return;
    if (paused) {
      held = () => {
        if (!destroyed && ticket === token) launch(id, defs);
      };
      return;
    }
    launch(id, defs);
  };

  const launch = (id: CourseId, defs: readonly RivalDef[]) => {
    input.releaseAll();
    resumeAll();
    bridge.course = id;
    bridge.cart = cart;
    bridge.ghost = ghost;
    bridge.rivalDefs = defs;
    bridge.form = formFor(id, cart);
    bridge.skill = skillHint(id, cart);
    bridge.pennant = isMaster(loadSave());
    const current = raceScene();
    if (current && racing() && current.matches(id, cart)) {
      current.restartRace();
      return;
    }
    if (game.scene.isActive("garage")) game.scene.stop("garage");
    if (current) game.scene.remove("race");
    game.scene.add("race", new RaceScene(), true);
  };

  const onKey = (event: KeyboardEvent, down: boolean) => {
    const code = event.code;
    if (down && !event.repeat && (code === "Escape" || code === "KeyP")) {
      event.preventDefault();
      ctx.onEvent({ type: "pause-request" });
      return;
    }
    const shed = garageScene();
    if (shed && game.scene.isActive("garage")) {
      if (down && !event.repeat && shed.key(code)) event.preventDefault();
      return;
    }
    if (!racing() || !RACE_KEYS.has(code)) return;
    event.preventDefault();
    if (code === "Space") input.setSpace(down, "key", !event.repeat);
    else if (code === "ArrowDown" || code === "KeyS") input.setDown(down, "key");
    else if (code === "ArrowLeft" || code === "KeyA") input.setLeft(down, "key");
    else if (code === "ArrowRight" || code === "KeyD") input.setRight(down, "key");
  };
  const keydown = (event: KeyboardEvent) => onKey(event, true);
  const keyup = (event: KeyboardEvent) => onKey(event, false);
  const blur = () => {
    input.releaseAll();
    raceScene()?.releaseInput();
  };
  const onPad = (edges: PadEdge[]) => {
    for (const { button, down } of edges) {
      if (paused) continue;
      if (down && !stageFocused(ctx.keyboardTarget)) continue;
      if (down && button === "start") {
        ctx.onEvent({ type: "pause-request" });
        continue;
      }
      const shed = garageScene();
      if (shed && game.scene.isActive("garage")) {
        const code = GARAGE_PAD[button];
        if (down && code) shed.key(code);
        continue;
      }
      if (!racing()) continue;
      if (button === "south" || button === "rt") input.setSpace(down, "pad");
      else if (button === "east" || button === "down" || button === "lt") input.setDown(down, "pad");
      else if (button === "left") input.setLeft(down, "pad");
      else if (button === "right") input.setRight(down, "pad");
    }
  };
  const pad = new PadPoller(onPad);
  pad.start();
  const target = ctx.keyboardTarget;
  target.addEventListener("keydown", keydown);
  target.addEventListener("keyup", keyup);
  window.addEventListener("blur", blur);
  const observer = new ResizeObserver(() => {
    game.scale.getParentBounds();
    game.scale.refresh();
  });
  observer.observe(ctx.parent);

  return {
    start(options?: StartOptions) {
      paused = false;
      held = null;
      level = Phaser.Math.Clamp(options?.level ?? 0, 0, RACE_COURSES.length - 1);
      void rivalsFor(course());
      const rider = options?.setup?.character;
      if (isCart(rider)) {
        cart = rider;
        chosen = true;
        forced = true;
        void race();
        return;
      }
      if (forced) {
        forced = false;
        chosen = false;
        cart = loadSave().cart;
      }
      if (options?.next && chosen && !loadSave().reveal) void race();
      else garage();
    },
    pause() {
      paused = true;
      blur();
      for (const key of ["garage", "race"]) if (game.scene.isActive(key)) game.scene.pause(key);
    },
    resume() {
      paused = false;
      input.releaseAll();
      resumeAll();
      const next = held;
      held = null;
      next?.();
    },
    settle() {
      raceScene()?.settleFinish();
    },
    restart() {
      paused = false;
      held = null;
      if (chosen) void race();
      else garage();
    },
    alt() {
      paused = false;
      held = null;
      garage();
    },
    setHighScore() {},
    levelGoals(): LevelGoal[][] {
      const save = loadSave();
      const copy = RACE_COPY[ctx.locale];
      return RACE_COURSES.map((id) => trackGoals(save, id).map((g) => goalOf(g, copy)));
    },
    keepsakes() {
      return { christmas: christmasKeepsake(loadSave()) };
    },
    insight() {
      const scene = raceScene();
      if (scene && racing() && scene.matches(course(), cart)) return scene.insight();
      const inGarage = game.scene.isActive("garage") || game.scene.isPaused("garage");
      return { phase: inGarage ? "garage" : "loading", variant: cart, race: formFor(course(), cart).runs + 1, reach: 0 };
    },
    milestone(): IntroMilestone {
      const save = loadSave();
      const copy = RACE_COPY[ctx.locale];
      const done = isMaster(save);
      return { title: copy.mastery.title, count: copy.mastery.count(masterCount(save), MASTER_TOTAL), note: done ? copy.mastery.done : copy.mastery.todo, done };
    },
    destroy() {
      destroyed = true;
      pad.stop();
      target.removeEventListener("keydown", keydown);
      target.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", blur);
      observer.disconnect();
      destroyGame(game);
    },
  };
}

const downhillDerby: GameModule = { mount };

export default downhillDerby;
