import { describe, expect, test } from "vitest";
import { CHARACTERS } from ".";
import { EXPRESSION_LABELS } from "./canon/face";
import { figureSvg } from "./canon/export";
import { turnAround } from "./canon/mirror";
import type { Expression } from "./canon/types";
import { FRAMES } from "./canon/units";
import { failing, validatePose } from "./canon/validate";

const EXPRESSIONS = Object.keys(EXPRESSION_LABELS) as Expression[];

describe.each(CHARACTERS.map((c) => [c.model.name, c] as const))("%s canonical model", (_, { model, poses }) => {
  test.each(poses.map((p) => [p.id, p] as const))("pose %s keeps anatomy, contact and frame in both facings", (_, pose) => {
    expect(failing(validatePose(model, pose)).map((c) => c.message)).toEqual([]);
    expect(failing(validatePose(model, turnAround(pose))).map((c) => c.message)).toEqual([]);
  });

  test("every pose, outfit and expression exports a clean SVG", () => {
    const parser = new DOMParser();
    for (const pose of poses) {
      for (const outfit of Object.keys(model.outfits)) {
        for (const expression of EXPRESSIONS) {
          const markup = figureSvg({ model, pose, outfit, expression });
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
