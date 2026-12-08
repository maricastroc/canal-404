import type * as Phaser from "phaser";
import { FACADE_SPOTS } from "./facadeSpots";
import { placed } from "./sample";
import type { Builder } from "./terrain";

export const STREET_SCALE = 0.72;

type Kind = "house" | "low" | "shop";

const POOL: Record<string, { count: number; kind: Kind }> = {
  "casa-laje": { count: 6, kind: "house" },
  "casa-varanda": { count: 7, kind: "house" },
  "sobrado-azulejo": { count: 7, kind: "house" },
  "casa-terraco": { count: 6, kind: "house" },
  predinho: { count: 5, kind: "house" },
  "casa-loja": { count: 6, kind: "house" },
  puxadinho: { count: 5, kind: "house" },
  "obra-inacabada": { count: 1, kind: "house" },
  "muro-pipas": { count: 5, kind: "low" },
  "muro-portao": { count: 5, kind: "low" },
  "muro-grafite": { count: 3, kind: "low" },
  beco: { count: 5, kind: "low" },
  bananeira: { count: 5, kind: "low" },
  mercearia: { count: 1, kind: "shop" },
  borracharia: { count: 1, kind: "shop" },
};

const KEYS: Record<string, string> = { puxadinho: "s-facade-puxadinho-ceu", "muro-grafite": "a-muro-grafite-a" };

const BODY: Record<string, { w: number; h: number }> = { puxadinho: { w: 270, h: 720 }, "muro-grafite": { w: 300, h: 260 } };

export const STREET_NAMES = Object.keys(FACADE_SPOTS);

const SPACING = 4200;

export type Lot = { name: string; x: number; w: number; base: number; flip: boolean; img: Phaser.GameObjects.Image };

export type Open = { x: number; w: number; feature: "line" | "tree" | "view" };

export type Anchor = { name: string; flip?: boolean } | { gap: number; feature?: Open["feature"] };

function keyOf(name: string) {
  return KEYS[name] ?? `a-${name}`;
}

function bodyOf(name: string) {
  return BODY[name] ?? FACADE_SPOTS[name];
}

export function spotOf(lot: Lot, u: number, v: number) {
  const body = bodyOf(lot.name);
  const x = lot.flip ? lot.x + (body.w - u) * STREET_SCALE : lot.x + u * STREET_SCALE;
  return { x, y: lot.base - (body.h - v) * STREET_SCALE };
}

export class HillStreet {
  readonly lots: Lot[] = [];
  readonly opens: Open[] = [];
  private readonly uses = new Map<string, number[]>();
  private readonly left = new Map<string, number>();
  private readonly taken: [number, number][] = [];
  private seed = 4041;

  constructor(private readonly b: Builder, private readonly blocked: [number, number][]) {
    for (const [name, p] of Object.entries(POOL)) this.left.set(name, p.count);
  }

  private rnd() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  private widthOf(name: string) {
    return bodyOf(name).w * STREET_SCALE;
  }

  private place(name: string, x: number, flip: boolean, depth = -20) {
    const w = this.widthOf(name);
    const { img, y } = placed(this.b, keyOf(name), x, STREET_SCALE, depth);
    if (flip) img.setFlipX(true);
    const lot: Lot = { name, x, w, base: y, flip, img };
    this.lots.push(lot);
    this.uses.set(name, [...(this.uses.get(name) ?? []), x]);
    this.left.set(name, (this.left.get(name) ?? 1) - 1);
    this.taken.push([x - 10, x + w + 10]);
    this.b.taken.push([x - 10, x + w + 10]);
    return lot;
  }

  anchor(x0: number, items: Anchor[], depth = -20) {
    let x = x0;
    const out: Lot[] = [];
    for (const item of items) {
      if ("gap" in item) {
        if (item.feature) this.opens.push({ x, w: item.gap, feature: item.feature });
        this.taken.push([x, x + item.gap]);
        x += item.gap;
        continue;
      }
      const lot = this.place(item.name, x, !!item.flip, depth);
      out.push(lot);
      x += lot.w + 30;
    }
    return out;
  }

  private near(name: string, x: number, spacing: number) {
    return (this.uses.get(name) ?? []).some((u) => Math.abs(u - x) < spacing);
  }

  private pick(x: number, prev: Kind | null) {
    for (const spacing of [SPACING, 3000]) {
      const options = Object.entries(POOL).filter(([name, p]) => p.kind !== "shop" && (this.left.get(name) ?? 0) > 0 && !(prev === "low" && p.kind === "low") && !this.near(name, x, spacing));
      if (!options.length) continue;
      const total = options.reduce((sum, [name]) => sum + (this.left.get(name) ?? 0), 0);
      let roll = this.rnd() * total;
      for (const [name] of options) {
        roll -= this.left.get(name) ?? 0;
        if (roll <= 0) return name;
      }
      return options[options.length - 1][0];
    }
    return null;
  }

  private open(x: number, w: number, x1: number) {
    const hit = [...this.blocked, ...this.taken].find(([a, c]) => x + w > a && x < c);
    if (hit || x + w > x1) return false;
    const feature: Open["feature"] = (["line", "view", "tree", "view"] as const)[this.opens.length % 4];
    this.opens.push({ x, w, feature });
    this.taken.push([x, x + w]);
    return true;
  }

  fill(x0: number, x1: number) {
    let x = x0;
    let prev: Kind | null = null;
    let run = 0;
    let breakAt = 3 + Math.floor(this.rnd() * 3);
    while (x < x1) {
      if (run >= breakAt) {
        const w = 400 + Math.floor(this.rnd() * 280);
        if (this.open(x, w, x1)) x += w;
        run = 0;
        breakAt = 3 + Math.floor(this.rnd() * 3);
        prev = null;
        continue;
      }
      const name = this.pick(x, prev);
      if (!name) {
        if (!this.open(x, 520, x1)) x += 120;
        else x += 520;
        continue;
      }
      const w = this.widthOf(name);
      if (x + w > x1) break;
      const hit = [...this.blocked, ...this.taken].find(([a, c]) => x + w + 30 > a && x - 30 < c);
      if (hit) {
        x = Math.max(x + 40, hit[1] + 40);
        continue;
      }
      const flip = (this.uses.get(name)?.length ?? 0) % 2 === 1;
      this.place(name, x, flip);
      prev = POOL[name].kind;
      run += 1;
      x += w + 36 + Math.floor(this.rnd() * 96);
    }
  }
}
