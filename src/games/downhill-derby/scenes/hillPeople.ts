import type { RaceCopy } from "../copy";
import type { AntenaSet, Course } from "../sim/course";
import type { Extra } from "./cast";
import { FACADE_SPOTS } from "./facadeSpots";
import { spotOf, type Lot } from "./hillStreet";
import { KITE_HAND, MORADORES_BOX as BOX } from "./residentBoxes";
import type { KiteSpot, Resident, ResidentAct, ResidentReact } from "./sample";
import type { Builder } from "./terrain";

type Kind = keyof typeof BOX;

const KID_K = 142 / BOX.kid.figure;
const ADULT_K = 170 / BOX.adult.figure;
const SCALE: Record<Kind, number> = { kid: KID_K, adult: ADULT_K, bust: KID_K, group: ADULT_K, dog: KID_K };

const CAST = {
  "menina-corda": "kid",
  "menino-bola": "kid",
  "menina-sacole": "kid",
  "menino-carrinho": "kid",
  "menino-pipa-laje": "kid",
  "menina-bolhas": "kid",
  "dono-mercearia": "adult",
  borracheiro: "adult",
  "moca-celular": "adult",
  "senhor-radio": "adult",
  "mae-bebe": "adult",
  churrasqueiro: "adult",
  dancarina: "adult",
  "mestre-obras": "adult",
  servente: "adult",
  "jovem-fone": "adult",
  "vo-janela": "bust",
  "menino-janela": "bust",
  "mesa-domino": "group",
  caramelo: "dog",
} as const satisfies Record<string, Kind>;

type Id = keyof typeof CAST;

export const RESIDENT_NAMES = Object.keys(CAST).flatMap((id) => [`${id}-a`, `${id}-b`]);

function extra(id: Id): Extra {
  const kind = CAST[id];
  return { id: `morador-${id}`, kind: "full", idle: `a-${id}-a`, cheer: `a-${id}-b`, height: BOX[kind].h * SCALE[kind] };
}

function drop(kind: Kind) {
  const b = BOX[kind];
  const line = "feet" in b ? b.feet : b.sill;
  return (b.y + b.h - line) * SCALE[kind];
}

export type Scenes = Record<"sobrado" | "gate" | "porch" | "market" | "snack" | "tv" | "tyres" | "filming" | "tower" | "site" | "site2" | "party" | "kiteRoof", Lot>;

export function hillResidents(b: Builder, course: Course, copy: RaceCopy, at: Scenes, extras: { yard: number; head: number }) {
  const set = course.set as AntenaSet;
  const loop = course.loops![0];
  const out: Resident[] = [];
  const kites: KiteSpot[] = [];
  const walk = (x: number) => b.backY(x) + 8;
  const add = (id: Id, x: number, line: number, depth: number, act: ResidentAct, react: ResidentReact, more: Partial<Resident> = {}) => {
    out.push({ who: extra(id), x, y: line + drop(CAST[id]), depth, act, react, ...more });
  };
  const door = (lot: Lot, k = 0) => {
    const d = FACADE_SPOTS[lot.name].doors![k];
    return spotOf(lot, (d[0] + d[1]) / 2, 0).x;
  };
  const roof = (lot: Lot, u: number) => spotOf(lot, u, FACADE_SPOTS[lot.name].terrace!.y);
  const sill = (lot: Lot, k: number) => {
    const s = FACADE_SPOTS[lot.name].sill![k];
    return spotOf(lot, (s.x0 + s.x1) / 2, s.y);
  };

  add("menina-corda", extras.yard, walk(extras.yard), -4, "hop", "cheer");
  const balcony = sill(at.sobrado, 0);
  add("vo-janela", balcony.x, balcony.y, -19.9, "bob", "look");
  const gate = door(at.gate);
  add("caramelo", gate, walk(gate), -4.5, "still", "look", { follow: true, call: copy.bark });
  const porch = door(at.porch) + 30;
  add("mae-bebe", porch, walk(porch), -4, "sway", "startle");
  const counter = spotOf(at.market, 120, 0).x;
  add("dono-mercearia", counter, walk(counter), -4, "bob", "look");
  const freezer = spotOf(at.market, 392, 0).x;
  add("menina-sacole", freezer, walk(freezer), -4.1, "bob", "cheer");
  const table = spotOf(at.snack, 200, 0).x;
  add("mesa-domino", table, walk(table), -4.3, "still", "look");
  const radio = spotOf(at.tv, 120, 0).x;
  add("senhor-radio", radio, walk(radio), -4, "dance", "cheer");
  const tyres = door(at.tyres) - 40;
  add("borracheiro", tyres, walk(tyres), -4, "bob", "startle", { call: copy.residents.startle });
  const filming = roof(at.filming, 300);
  add("moca-celular", filming.x, filming.y, -19.9, "bob", "film", { call: copy.residents.filming });
  const pane = sill(at.tower, 0);
  add("menino-janela", pane.x, pane.y, -19.9, "still", "look");
  const boss = at.site.x + at.site.w + 120;
  add("mestre-obras", boss, walk(boss), -4, "bob", "look");
  const helper = at.site2.x + at.site2.w + 110;
  add("servente", helper, walk(helper), -4, "bob", "startle");
  for (const [id, dx, act] of [["menino-bola", 1050, "hop"], ["menina-bolhas", 1170, "bob"]] as const) add(id, loop.x + dx, walk(loop.x + dx), -4, act, "cheer");
  const grill = roof(at.party, 176);
  add("churrasqueiro", grill.x, grill.y, -19.9, "sway", "cheer");
  const dance = roof(at.party, 292);
  add("dancarina", dance.x, dance.y, -19.9, "dance", "cheer");
  const flyer = roof(at.kiteRoof, 210);
  add("menino-pipa-laje", flyer.x, flyer.y, -19.9, "bob", "none");
  const box = flyer.y + drop("kid");
  const handX = flyer.x + (KITE_HAND.idle.x - (BOX.kid.x + BOX.kid.w / 2)) * KID_K;
  const handY = box - (BOX.kid.y + BOX.kid.h - KITE_HAND.idle.y) * KID_K;
  kites.push({ x: handX + 300, y: handY - 250, handX, handY, key: "a-pipa-morro" });
  const toy = set.exit + 8500;
  add("menino-carrinho", toy, walk(toy), -4, "bob", "cheer");
  add("jovem-fone", extras.head, walk(extras.head), -4, "bob", "cheer");
  for (const [dx, lift] of [[1500, 560], [4300, 470]]) {
    const x = extras.head + dx;
    kites.push({ x: x + 240, y: b.backY(x) - lift, handX: x, handY: b.backY(x) - 20, key: "a-pipa-morro", depth: -8.5 });
  }
  return { residents: out, kites };
}
