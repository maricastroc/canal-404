import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import { figureBounds } from "@/characters/canon/validate";
import { add, rotate, type V } from "@/characters/canon/vec";
import { weighInk } from "@/characters/canon/weight";
import { STREET_FACE_FROM, STREET_KIDS, STREET_LINE, STREET_OUTFIT, STREET_SPRITES, type StreetKid } from "@/characters/sprites/deadEndStreet";

type Frame = readonly [number, number, number, number];
export type StreetSheet = { files: Record<string, string>; frames: Record<StreetKid, Frame>; faces: Record<StreetKid, Frame> };

const MARGIN = 4;
const FACE_FILL = 0.92;
const r1 = (v: number) => Math.round(v * 10) / 10;

function headBox(kid: StreetKid, key: string) {
  const spec = STREET_SPRITES.find((s) => s.key === key)!;
  const model = STREET_KIDS[kid];
  const sk = solve(model.body, spec.pose);
  const art = model.heads[sk.head.view];
  const [bx, by, bw, bh] = art.bounds;
  const corners = ([[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]] as V[]).map(([x, y]) =>
    add(sk.head.at, rotate([(sk.head.flip ? -1 : 1) * art.box.scale * (x - art.box.anchor[0]), art.box.scale * (y - art.box.anchor[1])], sk.head.rotate)),
  );
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

export function deadEndStreetSheet(): StreetSheet {
  const box = {} as Record<StreetKid, [number, number, number, number]>;
  for (const { kid, pose } of STREET_SPRITES) {
    const model = STREET_KIDS[kid];
    const b = figureBounds(model, pose, solve(model.body, pose));
    const f = box[kid] ?? [Infinity, Infinity, -Infinity, -Infinity];
    box[kid] = [Math.min(f[0], b.x0), Math.min(f[1], b.y0), Math.max(f[2], b.x1), Math.max(f[3], b.y1)];
  }
  const frames = {} as Record<StreetKid, Frame>;
  const faces = {} as Record<StreetKid, Frame>;
  for (const kid of Object.keys(box) as StreetKid[]) {
    const [x0, y0, x1, y1] = box[kid];
    const x = Math.floor(x0 - MARGIN);
    const y = Math.floor(y0 - MARGIN);
    frames[kid] = [x, y, Math.ceil(x1 + MARGIN) - x, Math.ceil(y1 + MARGIN) - y];
    const head = headBox(kid, STREET_FACE_FROM[kid]);
    const side = Math.max(head.x1 - head.x0, head.y1 - head.y0) * FACE_FILL;
    const top = Math.max(y, (head.y0 + head.y1 - side) / 2);
    faces[kid] = [r1((head.x0 + head.x1 - side) / 2 - x), r1(top - y), r1(side), r1(side)];
  }
  const files: Record<string, string> = {};
  for (const { key, kid, pose, expression } of STREET_SPRITES) {
    const frame = frames[kid];
    const body = toMarkup(weighInk(<Figure model={STREET_KIDS[kid]} pose={pose} outfit={STREET_OUTFIT} expression={expression} />, STREET_LINE));
    files[key] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.join(" ")}" width="${frame[2]}" height="${frame[3]}">${body}</svg>\n`;
  }
  return { files, frames, faces };
}

export function deadEndStreetManifest(sheet: StreetSheet) {
  const rows = (list: Record<StreetKid, Frame>) => (Object.entries(list) as [StreetKid, Frame][]).map(([k, f]) => `  ${k}: [${f.join(", ")}],`);
  return ["export const KID_FRAMES = {", ...rows(sheet.frames), "} as const;", "", "export const KID_FACES = {", ...rows(sheet.faces), "} as const;", ""].join("\n");
}
