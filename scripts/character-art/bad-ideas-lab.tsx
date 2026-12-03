import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { solve, type Skeleton } from "@/characters/canon/skeleton";
import type { CharacterModel } from "@/characters/canon/types";
import { figureBounds } from "@/characters/canon/validate";
import { add, rotate, type V } from "@/characters/canon/vec";
import { LINA_FRONT_FACE } from "@/characters/lina/heads";
import { LAB_FACE_FROM, LAB_KIDS, LAB_OUTFIT, LAB_SPRITES, LAB_WATCH_EYES, type LabKid } from "@/characters/sprites/badIdeasLab";

type Frame = readonly [number, number, number, number];
export type LabSheet = { files: Record<string, string>; frames: Record<LabKid, Frame>; eyes: V[]; eyeScale: number; face: Frame };

const MARGIN = 4;
const FACE_FILL = 0.86;
const r1 = (v: number) => Math.round(v * 10) / 10;

function headPoint(model: CharacterModel, sk: Skeleton, p: V): V {
  const art = model.heads[sk.head.view];
  const k = art.box.scale;
  const [ax, ay] = art.box.anchor;
  return add(sk.head.at, rotate([(p[0] - ax) * k * (sk.head.flip ? -1 : 1), (p[1] - ay) * k], sk.head.rotate));
}

export function badIdeasLabSheet(): LabSheet {
  const box: Record<LabKid, [number, number, number, number]> = { lina: [Infinity, Infinity, -Infinity, -Infinity], bruno: [Infinity, Infinity, -Infinity, -Infinity] };
  const head = [Infinity, Infinity, -Infinity, -Infinity];
  let eyes: V[] = [];
  let eyeScale = 1;
  for (const { kid, pose, key } of LAB_SPRITES) {
    const model = LAB_KIDS[kid];
    const sk = solve(model.body, pose);
    const b = figureBounds(model, pose, sk);
    const f = box[kid];
    box[kid] = [Math.min(f[0], b.x0), Math.min(f[1], b.y0), Math.max(f[2], b.x1), Math.max(f[3], b.y1)];
    if (key !== LAB_FACE_FROM && key !== LAB_WATCH_EYES) continue;
    const [bx, by, bw, bh] = model.heads[sk.head.view].bounds;
    for (const c of (key === LAB_FACE_FROM ? [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]] : []) as V[]) {
      const [x, y] = headPoint(model, sk, c);
      head[0] = Math.min(head[0], x);
      head[1] = Math.min(head[1], y);
      head[2] = Math.max(head[2], x);
      head[3] = Math.max(head[3], y);
    }
    if (key === LAB_WATCH_EYES) {
      eyes = LINA_FRONT_FACE.eyes.map((e) => {
        const [x, y] = headPoint(model, sk, e.at);
        return [r1(x), r1(y)] as V;
      });
      eyeScale = model.heads[sk.head.view].box.scale;
    }
  }
  const frames = {} as Record<LabKid, Frame>;
  for (const kid of Object.keys(box) as LabKid[]) {
    const [x0, y0, x1, y1] = box[kid];
    const x = Math.floor(x0 - MARGIN);
    const y = Math.floor(y0 - MARGIN);
    frames[kid] = [x, y, Math.ceil(x1 + MARGIN) - x, Math.ceil(y1 + MARGIN) - y];
  }
  const side = (head[2] - head[0]) * FACE_FILL;
  const top = Math.max(frames.lina[1], head[1]);
  const face: Frame = [r1((head[0] + head[2] - side) / 2), r1(top), r1(side), r1(side)];
  const files: Record<string, string> = {};
  for (const { key, kid, pose, expression } of LAB_SPRITES) {
    const frame = frames[kid];
    const body = toMarkup(<Figure model={LAB_KIDS[kid]} pose={pose} outfit={LAB_OUTFIT[kid]} expression={expression} />);
    files[key] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.join(" ")}" width="${frame[2]}" height="${frame[3]}">${body}</svg>\n`;
  }
  return { files, frames, eyes, eyeScale: r1(eyeScale * 1000) / 1000, face };
}

export function badIdeasLabManifest(sheet: LabSheet) {
  const frames = (Object.entries(sheet.frames) as [LabKid, Frame][]).map(([k, f]) => `  ${k}: [${f.join(", ")}],`);
  return [
    "export const KID_FRAMES = {",
    ...frames,
    "} as const;",
    "",
    `export const LINA_EYES = { at: [${sheet.eyes.map((e) => `[${e.join(", ")}]`).join(", ")}], scale: ${sheet.eyeScale} } as const;`,
    "",
    `export const LINA_FACE = [${sheet.face.join(", ")}] as const;`,
    "",
  ].join("\n");
}
