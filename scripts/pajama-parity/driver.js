(() => {
  const stream = (start) => {
    let state = start | 0;
    const next = () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.reset = (value) => {
      state = value | 0;
    };
    return next;
  };
  const gameRandom = stream(1);
  const pageRandom = stream(977);
  Math.random = pageRandom;
  const inGame = (fn) => {
    Math.random = gameRandom;
    try {
      return fn();
    } finally {
      Math.random = pageRandom;
    }
  };

  const realNow = Date.now.bind(Date);
  const clock = { virtual: false, now: 0 };
  Date.now = () => (clock.virtual ? clock.now : realNow());

  const parity = { game: null, frame: 0, time: 0, events: [], result: null, finished: false, keys: new Set() };
  window.__parity = parity;
  const ruleRandom = stream(4049);
  parity.seed = (value) => {
    gameRandom.reset(value);
  };

  const bind = Function.prototype.bind;
  Function.prototype.bind = function (thisArg, ...rest) {
    try {
      if (!parity.game && thisArg && typeof thisArg === "object" && thisArg.registry && thisArg.scene && thisArg.loop && thisArg.renderer !== undefined && thisArg.config) parity.game = thisArg;
    } catch {
      return bind.call(this, thisArg, ...rest);
    }
    return bind.call(this, thisArg, ...rest);
  };

  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (target, ...rest) {
    if (typeof AudioDestinationNode !== "undefined" && target instanceof AudioDestinationNode) {
      const context = this.context;
      if (!context.__parityMute) {
        context.__parityMute = context.createGain();
        context.__parityMute.gain.value = 0;
        connect.call(context.__parityMute, context.destination);
      }
      return connect.call(this, context.__parityMute, ...rest);
    }
    return connect.call(this, target, ...rest);
  };

  const hashString = (text) => {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i += 1) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };

  const SKIP = new Set(["scene", "sys", "sprite", "held", "shadow", "contact", "ring", "img", "halo", "ghosts", "trail", "fx", "room", "world", "view", "prop", "def", "grid", "cells", "seen", "slidesSeen", "nav", "body", "parent", "game"]);

  const isFighter = (value) => value && typeof value === "object" && typeof value.kid === "string" && "hp" in value && "readyAt" in value;
  const isBox = (value) => value && typeof value === "object" && "x0" in value && "y1" in value && "index" in value && "solid" in value;
  const isDisplay = (value) => value && typeof value === "object" && (typeof value.setPosition === "function" || typeof value.setVisible === "function");

  const plain = (value, depth) => {
    if (value === null || value === undefined) return value ?? null;
    const kind = typeof value;
    if (kind === "number") return Number.isFinite(value) ? value : String(value);
    if (kind === "string" || kind === "boolean") return value;
    if (kind === "function" || kind === "symbol" || kind === "bigint") return undefined;
    if (isDisplay(value)) return undefined;
    if (depth > 0 && isFighter(value)) return `F:${value.kid}`;
    if (depth > 0 && isBox(value)) return `B:${value.index}:${value.solid ? 1 : 0}:${value.tall ? 1 : 0}`;
    if (depth > 6) return "~";
    if (value instanceof WeakSet || value instanceof WeakMap) return undefined;
    if (value instanceof Map) return [...value.entries()].map(([k, v]) => [plain(k, depth + 1), plain(v, depth + 1)]);
    if (value instanceof Set) return [...value.values()].map((v) => plain(v, depth + 1));
    if (Array.isArray(value)) return value.map((v) => plain(v, depth + 1));
    const out = {};
    for (const key of Object.keys(value)) {
      if (SKIP.has(key)) continue;
      const next = plain(value[key], depth + 1);
      if (next !== undefined) out[key] = next;
    }
    return out;
  };

  const FIGHTER_RULES = ["kid", "isPlayer", "x", "y", "vx", "vy", "facing", "hp", "alive", "hits", "throws", "kos", "lastHurtAt", "stunUntil", "gloatUntil", "tripSafeUntil", "invulnUntil", "readyAt", "regenScale", "rest", "depthFloor", "lastThrowAt", "koAt", "special", "tossed", "windupUntil", "aim", "throwPoseUntil", "regenAt", "locked", "windupMs"];
  const FIGHTER_VIEW = ["pose", "texture", "dir", "throwDir", "runClock", "lift", "wasReady", "squash", "lean", "prevVx", "twirlAt", "heldSpecial"];
  const PILLOW_RULES = ["x", "y", "z", "vx", "vy", "alive", "flying", "dist", "nearPlayer", "hitSomeone", "bounces", "range", "lift", "special"];
  const SCENE_RULES = ["t", "matchTime", "mode", "heatStage", "playerSafeUntil", "engagedAt", "truce", "damageTaken", "freezeUntil", "feats", "camp", "aiWindup", "aiSpeed", "aiGap", "throwQueued", "aimMode", "endAt", "breathTaught", "levelIndex"];

  const pick = (source, keys) => {
    const out = {};
    for (const key of keys) out[key] = plain(source.match ? field(source, key) : source[key], 1);
    return out;
  };

  const sceneOf = () => parity.game && parity.game.scene.getScene("arena");

  const field = (s, key) => (s[key] !== undefined || !s.match ? s[key] : s.match[key]);

  const read = (s) => ({
    fighters: s.fighters,
    pillows: field(s, "pillows"),
    player: s.player,
    mode: s.mode,
    boxes: s.room ? s.room.boxes : [],
    gifts: s.room ? s.room.gifts : null,
    spawner: field(s, "spawner"),
    brains: field(s, "brains"),
    targets: field(s, "targets"),
  });

  const rulesState = (s) => {
    const v = read(s);
    return {
      scene: pick(s, SCENE_RULES),
      fighters: v.fighters.map((f) => ({ ...pick(f, FIGHTER_RULES), hurtBy: f.hurtBy ? f.hurtBy.kid : null })),
      pillows: v.pillows.map((p) => ({ owner: p.owner.kid, nearFoe: p.nearFoe ? p.nearFoe.kid : null, ...pick(p, PILLOW_RULES) })),
      boxes: v.boxes.map((b) => plain(b, 0)),
      gifts: v.gifts ? plain(v.gifts, 0) : null,
      spawner: v.spawner ? plain(v.spawner, 0) : null,
      brains: [...v.brains.entries()].map(([f, b]) => [f.kid, plain(b, 0)]),
      targets: [...v.targets.entries()].map(([a, b]) => [a.kid, b ? b.kid : null]),
    };
  };

  const objectView = (o) => (o ? [o.x, o.y, o.angle, o.scaleX, o.scaleY, o.alpha, o.depth, o.visible, o.texture ? o.texture.key : null, o.flipX] : null);

  const visualState = (s) => {
    const v = read(s);
    const cam = s.cameras.main;
    const types = {};
    for (const child of s.children.list) {
      const key = `${child.type}:${child.texture ? child.texture.key : ""}`;
      types[key] = (types[key] || 0) + 1;
    }
    return {
      camera: [cam.scrollX, cam.scrollY, cam.zoom],
      fighters: v.fighters.map((f) => ({ ...pick(f, FIGHTER_VIEW), sprite: objectView(f.sprite), held: objectView(f.held), shadow: objectView(f.shadow) })),
      pillows: v.pillows.map((p) => [objectView(p.img), objectView(p.shadow)]),
      children: Object.keys(types).sort().map((k) => [k, types[k]]),
    };
  };

  const KEYS = {
    up: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
    down: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
    left: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
    right: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
    space: { key: " ", code: "Space", keyCode: 32 },
  };

  const fire = (type, name) => {
    const k = KEYS[name];
    const target = parity.game.registry.get("ctx").keyboardTarget || window;
    const event = new KeyboardEvent(type, { key: k.key, code: k.code, bubbles: true, cancelable: true });
    Object.defineProperty(event, "keyCode", { get: () => k.keyCode });
    Object.defineProperty(event, "which", { get: () => k.keyCode });
    target.dispatchEvent(event);
  };

  const applyKeys = (wanted) => {
    const next = new Set(wanted);
    for (const name of [...parity.keys]) if (!next.has(name)) fire("keyup", name);
    for (const name of next) if (!parity.keys.has(name)) fire("keydown", name);
    parity.keys = next;
  };

  const nearestFoe = (view) => {
    let best = null;
    let bestD = Infinity;
    for (const f of view.foes) {
      const d = Math.hypot(f.x - view.me.x, f.y - view.me.y);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    return { foe: best, d: bestD };
  };

  const approach = (view, foe, d, want, keys) => {
    const dx = foe.x - view.me.x;
    const dy = foe.y - view.me.y;
    if (d > want + 60) {
      if (dx > 30) keys.push("right");
      if (dx < -30) keys.push("left");
      if (dy > 30) keys.push("down");
      if (dy < -30) keys.push("up");
    } else if (d < want - 160) {
      keys.push(dx > 0 ? "left" : "right");
      keys.push(dy > 0 ? "up" : "down");
    }
  };

  const POLICIES = {
    aggressive(view, frame) {
      const keys = [];
      const { foe, d } = nearestFoe(view);
      if (!foe) return keys;
      approach(view, foe, d, 480, keys);
      if (d <= 540 && !keys.includes("up") && !keys.includes("down")) keys.push(Math.floor(frame / 70) % 2 ? "up" : "down");
      if (d < 820 && frame % 40 < 6) keys.push("space");
      return keys;
    },
    kiter(view, frame) {
      const keys = [];
      const { foe, d } = nearestFoe(view);
      if (!foe) return keys;
      approach(view, foe, d, 700, keys);
      if (!keys.length) keys.push(Math.floor(frame / 50) % 2 ? "up" : "down");
      if (d < 860 && frame % 90 < 4) keys.push("space");
      return keys;
    },
    holder(view, frame) {
      const keys = [];
      const { foe, d } = nearestFoe(view);
      if (!foe) return keys;
      if (frame < 720) return keys;
      approach(view, foe, d, 560, keys);
      if (d < 860) keys.push("space");
      if (Math.floor(frame / 120) % 3 === 0) keys.push(frame % 240 < 120 ? "left" : "right");
      return keys;
    },
  };

  parity.policies = POLICIES;
  parity.applyKeys = applyKeys;

  const policyView = (s) => {
    const v = read(s);
    const me = v.player;
    if (!me || !me.alive || v.mode !== "play") return null;
    return { me: { x: me.x, y: me.y }, foes: v.fighters.filter((f) => f !== me && f.alive).map((f) => ({ x: f.x, y: f.y })) };
  };

  const live = (key) => {
    const status = parity.game.scene.getScene(key).sys.settings.status;
    return status >= 1 && status <= 7;
  };

  parity.ready = () => {
    const g = parity.game;
    if (!g) return false;
    return Boolean(g.scene.getScene("arena") && (g.scene.isActive("arena") || g.scene.isActive("select")));
  };

  parity.begin = async ({ level, kid, seed, t0, ruleSeed = null }) => {
    const g = parity.game;
    g.loop.sleep();
    const ctx = g.registry.get("ctx");
    parity.events = [];
    parity.result = null;
    parity.finished = false;
    parity.frame = 0;
    if (!ctx.__parityWrapped) {
      const original = ctx.onEvent;
      ctx.onEvent = (event) => {
        if (event.type === "finished") {
          parity.result = JSON.parse(JSON.stringify(event.result));
          parity.finished = true;
          parity.events.push([parity.frame, "finished"]);
        } else parity.events.push([parity.frame, event.type, event.message ?? event.score ?? event.id ?? null]);
        return original(event);
      };
      ctx.__parityWrapped = true;
    }
    applyKeys([]);
    g.registry.set("level", level);
    g.registry.set("kid", kid);
    g.registry.set("forcedKid", true);
    if (ruleSeed === null) g.registry.remove("rng");
    else {
      ruleRandom.reset(ruleSeed);
      g.registry.set("rng", ruleRandom);
    }
    parity.time = t0;
    clock.virtual = true;
    clock.now = 1_700_000_000_000;
    g.step(parity.time, 0);
    const arena = g.scene.getScene("arena");
    const proto = Object.getPrototypeOf(arena);
    parity.created = false;
    arena.create = function (...args) {
      delete arena.create;
      parity.seed(seed);
      const out = inGame(() => proto.create.apply(this, args));
      parity.created = true;
      return out;
    };
    for (const key of ["arena", "select"]) {
      if (g.scene.isPaused(key)) g.scene.resume(key);
      if (key !== "arena" && live(key)) g.scene.stop(key);
    }
    if (g.scene.isActive("arena")) arena.scene.restart({ mode: "play" });
    else {
      if (live("arena")) g.scene.stop("arena");
      g.scene.start("arena", { mode: "play" });
    }
    for (let i = 0; i < 800 && !parity.created; i += 1) {
      g.step(parity.time, 0);
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    if (!parity.created) throw new Error("arena scene was not created");
    return true;
  };

  parity.idleLoads = async () => {
    const s = sceneOf();
    for (let i = 0; i < 400 && s.load.isLoading(); i += 1) await new Promise((resolve) => setTimeout(resolve, 25));
    return !s.load.isLoading();
  };

  parity.run = ({ frames, policy, fullEvery, dt, cap }) => {
    const g = parity.game;
    const s = sceneOf();
    const out = { rules: [], visual: [], fulls: {} };
    const chooser = parity.policies[policy];
    Math.random = gameRandom;
    try {
    for (let i = 0; i < frames; i += 1) {
      if (parity.frame >= cap) break;
      const view = policyView(s);
      const picked = view ? chooser(view, parity.frame, s) : [];
      if (Array.isArray(picked)) applyKeys(picked);
      else {
        applyKeys(picked.keys || []);
        if (picked.act) picked.act(parity, s);
      }
      parity.time += dt;
      clock.now += dt;
      g.step(parity.time, dt);
      parity.frame += 1;
      const rules = rulesState(s);
      const text = JSON.stringify(rules);
      out.rules.push(hashString(text));
      out.visual.push(hashString(JSON.stringify(visualState(s))));
      if (parity.frame % fullEvery === 0) out.fulls[parity.frame] = rules;
      if (parity.finished) break;
    }
    } finally {
      Math.random = pageRandom;
    }
    return { ...out, frame: parity.frame, finished: parity.finished };
  };

  parity.setRender = (on) => {
    const renderer = parity.game.renderer;
    if (!renderer.__parityOriginal) renderer.__parityOriginal = { render: renderer.render, preRender: renderer.preRender, postRender: renderer.postRender };
    const original = renderer.__parityOriginal;
    renderer.render = on ? original.render : () => {};
    renderer.preRender = on ? original.preRender : () => {};
    renderer.postRender = on ? original.postRender : () => {};
  };
  parity.headless = () => parity.setRender(false);

  parity.full = () => rulesState(sceneOf());
  parity.visual = () => visualState(sceneOf());
  parity.report = () => ({ events: parity.events, result: parity.result, frame: parity.frame });
})();
