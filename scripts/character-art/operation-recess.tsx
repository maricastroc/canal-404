import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { turnAround } from "@/characters/canon/mirror";
import { solve } from "@/characters/canon/skeleton";
import type { Pose, Side } from "@/characters/canon/types";
import { add, rotate, type V } from "@/characters/canon/vec";
import { HERO_FRAME, HERO_SPRITES, KID_FRAME, KID_SPRITES, RECESS_KIDS, RECESS_OUTFIT, type RecessSprite } from "@/characters/sprites/operationRecess";

type Frame = readonly [number, number, number, number];
export type RecessSheet = { files: Record<string, string>; hands: Record<"raised" | "kite" | "rope", V> };

const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;
const FACE_SIDE = 96;
const FACE_PX = 128;

export const HERO_VIEW: Frame = [r2(-HERO_FRAME.ground[0] / HERO_FRAME.unit), r2(-HERO_FRAME.ground[1] / HERO_FRAME.unit), r2(HERO_FRAME.w / HERO_FRAME.unit), r2(HERO_FRAME.h / HERO_FRAME.unit)];
const KID_VIEW: Frame = [KID_FRAME.x, KID_FRAME.y, KID_FRAME.w, KID_FRAME.h];

function svg(view: Frame, size: readonly [number, number], { kid, expression }: RecessSprite, pose: Pose) {
  const body = toMarkup(<Figure model={RECESS_KIDS[kid]} pose={pose} outfit={RECESS_OUTFIT[kid]} expression={expression} />);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${size[0]}" height="${size[1]}">${body}</svg>\n`;
}

const spec = (list: RecessSprite[], key: string) => list.find((s) => s.key === key)!;

function grip(key: string, side: Side): V {
  const s = spec(KID_SPRITES, key);
  const [x, y] = solve(RECESS_KIDS[s.kid].body, s.pose).arms[side].grip;
  return [r1(x), r1(y)];
}

function heroFace() {
  const idle = spec(HERO_SPRITES, "idle");
  const { kid, pose } = idle;
  const model = RECESS_KIDS[kid];
  const sk = solve(model.body, pose);
  const art = model.heads[sk.head.view];
  const [bx, by, bw, bh] = art.bounds;
  const corners = ([[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]] as V[]).map(([x, y]) =>
    add(sk.head.at, rotate([(sk.head.flip ? -1 : 1) * art.box.scale * (x - art.box.anchor[0]), art.box.scale * (y - art.box.anchor[1])], sk.head.rotate)),
  );
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const view: Frame = [r1(cx - FACE_SIDE / 2), r1(cy - FACE_SIDE / 2), FACE_SIDE, FACE_SIDE];
  const body = toMarkup(<Figure model={model} pose={pose} outfit={RECESS_OUTFIT[kid]} expression={idle.expression} only={["torso", "head", "collar"]} />);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${FACE_PX}" height="${FACE_PX}">${body}</svg>\n`;
}

export function operationRecessSheet(): RecessSheet {
  const files: Record<string, string> = {};
  const size = [HERO_FRAME.w, HERO_FRAME.h] as const;
  for (const s of HERO_SPRITES) {
    files[`hero-${s.key}`] = svg(HERO_VIEW, size, s, s.pose);
    files[`hero-${s.key}-l`] = svg(HERO_VIEW, size, s, s.pose.view === "front" ? s.pose : turnAround(s.pose));
  }
  for (const s of KID_SPRITES) files[`kid-${s.key}`] = svg(KID_VIEW, [KID_FRAME.w, KID_FRAME.h], s, s.pose);
  files["hero-face"] = heroFace();
  const rope = grip("lina-rope-a", "near");
  for (const [key, side, x] of [["lina-rope-b", "near", 1], ["mila-rope-a", "far", -1], ["mila-rope-b", "far", -1]] as const) {
    const [gx, gy] = grip(key, side);
    if (gx !== rope[0] * x || gy !== rope[1]) throw new Error(`${key} does not hold the rope where lina-rope-a does`);
  }
  return { files, hands: { raised: grip("lina-b", "near"), kite: grip("mila-b", "near"), rope } };
}

export function operationRecessManifest(sheet: RecessSheet) {
  const hands = Object.entries(sheet.hands).map(([k, [x, y]]) => `  ${k}: { x: ${x}, y: ${-y} },`);
  return [
    `export const HERO_FACE_SIZE = ${FACE_PX};`,
    "",
    `export const KID_FRAME = { w: ${KID_FRAME.w}, h: ${KID_FRAME.h} } as const;`,
    "",
    "export const KID_HANDS = {",
    ...hands,
    "} as const;",
    "",
  ].join("\n");
}
