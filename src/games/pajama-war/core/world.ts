import type { ArenaDef } from "../arenas";
import { GiftFloor } from "../gifts";
import { arenaBoxes, NavGrid, solidBoxes, type Box, type Fort } from "../nav";

export class ArenaWorld {
  readonly boxes: Box[];
  readonly solid: Box[];
  readonly gifts: GiftFloor | null;
  readonly nav: NavGrid;

  constructor(readonly def: ArenaDef) {
    this.boxes = arenaBoxes(def);
    this.solid = solidBoxes(this.boxes);
    this.gifts = def.mechanic === "gift" ? new GiftFloor(this.solid, def.bounds) : null;
    this.nav = new NavGrid(def.bounds, this.solid);
  }
}

export function fortStage(f: Fort) {
  return f.hp <= 0 ? 2 : f.hp <= f.max / 2 ? 1 : 0;
}
