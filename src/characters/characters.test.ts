import { describe, expect, test } from "vitest";
import { BRUNO } from "./bruno/model";
import { BRUNO_POSES } from "./bruno/poses";
import { EXPRESSION_LABELS } from "./canon/face";
import { figureSvg } from "./canon/export";
import type { Expression } from "./canon/types";
import { FRAMES } from "./canon/units";
import { failing, validatePose } from "./canon/validate";

const EXPRESSIONS = Object.keys(EXPRESSION_LABELS) as Expression[];

describe("Bruno canonical model", () => {
  test.each(BRUNO_POSES.map((p) => [p.id, p] as const))("pose %s keeps anatomy, contact and frame", (_, pose) => {
    expect(failing(validatePose(BRUNO, pose)).map((c) => c.message)).toEqual([]);
  });

  test("every pose, outfit and expression exports a clean SVG", () => {
    const parser = new DOMParser();
    for (const pose of BRUNO_POSES) {
      for (const outfit of Object.keys(BRUNO.outfits)) {
        for (const expression of EXPRESSIONS) {
          const markup = figureSvg({ model: BRUNO, pose, outfit, expression });
          expect(markup).not.toMatch(/NaN|undefined|Infinity|url\(#/);
          const doc = parser.parseFromString(markup, "image/svg+xml");
          expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
          const f = FRAMES[pose.frame ?? "standard"];
          expect(doc.documentElement.getAttribute("viewBox")).toBe(`${f.x} ${f.y} ${f.w} ${f.h}`);
        }
      }
    }
  });
});
