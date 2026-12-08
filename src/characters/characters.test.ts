import { describe, expect, test } from "vitest";
import { KIDS, POSES } from "@/games/pajama-war/config";
import { CHARACTERS } from ".";
import { EXPRESSION_LABELS } from "./canon/face";
import { figureSvg } from "./canon/export";
import { turnAround } from "./canon/mirror";
import type { Expression } from "./canon/types";
import { FRAMES } from "./canon/units";
import { solve } from "./canon/skeleton";
import { failing, figureBounds, validatePose } from "./canon/validate";
import { PAJAMA_KIDS, PAJAMA_REACTIONS, PAJAMA_SPRITES } from "./sprites/pajamaWar";
import { BAND_KIDS, BAND_POSES, type BandKid } from "./sprites/talentShow";
import { LAB_CAST, LAB_KIDS, LAB_SCENES, LAB_SPRITES } from "./sprites/badIdeasLab";
import { LUNCH_KIDS, LUNCH_SCENES, LUNCH_SPRITES, MIRRORED } from "./sprites/foodFight";
import { HERO_SPRITES, KID_SPRITES, RECESS_KIDS, RECESS_SCENES } from "./sprites/operationRecess";
import { STREET_CAST, STREET_KIDS, STREET_SCENES, STREET_SPRITES } from "./sprites/deadEndStreet";
import { DERBY_KIDS, DERBY_PARTS, DERBY_SCENES } from "./sprites/downhillDerby";
import { BEDTIME_BRUNO, BEDTIME_DAD, BEDTIME_FRAME, BEDTIME_GRANDMA, BEDTIME_SCENES, BEDTIME_SPRITES, DAD_SPRITES, GRAN_SPRITES, GRANDMA_SCENES } from "./sprites/pastBedtime";
import { VACATION_DECO, VACATION_SCENES, VACATION_SPRITES } from "./sprites/offAirVacation";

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
  }, 30_000);
});

describe("Guerra do Pijama sprite set", () => {
  test.each(KIDS)("%s covers every pose key the game loads", (kid) => {
    expect([...PAJAMA_SPRITES, PAJAMA_REACTIONS[kid]].map((s) => s.key).sort()).toEqual([...POSES].sort());
  });

  test.each(KIDS)("%s keeps anatomy, contact and frame in every sprite pose, both facings", (kid) => {
    const model = PAJAMA_KIDS[kid];
    for (const { key, pose } of [...PAJAMA_SPRITES, PAJAMA_REACTIONS[kid]]) {
      for (const p of [pose, turnAround(pose)]) expect([key, failing(validatePose(model, p)).map((c) => c.message)]).toEqual([key, []]);
    }
  });
});

describe("Ao Vivo no 404 band set", () => {
  test.each(Object.keys(BAND_KIDS) as BandKid[])("%s keeps anatomy, contact and frame in both band poses", (kid) => {
    for (const [name, pose] of Object.entries(BAND_POSES[kid])) expect([name, failing(validatePose(BAND_KIDS[kid], pose)).map((c) => c.message)]).toEqual([name, []]);
  });
});

describe("Guerra de Lanche set", () => {
  test("keeps anatomy, contact and frame in every sprite, mirrored throw and scene pose", () => {
    const poses = [...LUNCH_SPRITES.flatMap((s) => (MIRRORED.includes(s.key) ? [s, { ...s, pose: turnAround(s.pose) }] : [s])), ...Object.values(LUNCH_SCENES)];
    for (const { kid, pose } of poses) expect([pose.id, failing(validatePose(LUNCH_KIDS[kid], pose)).map((c) => c.message)]).toEqual([pose.id, []]);
  });
});

describe("Laboratório set", () => {
  test("keeps anatomy, contact and frame in every sprite, card and cast pose", () => {
    const poses = [...LAB_SPRITES, ...Object.values(LAB_SCENES), ...Object.values(LAB_CAST).flatMap((m) => Object.values(m))];
    for (const { kid, pose } of poses) expect([pose.id, failing(validatePose(LAB_KIDS[kid], pose)).map((c) => c.message)]).toEqual([pose.id, []]);
  });
});

describe("Operação: Recreio set", () => {
  test("keeps anatomy, contact and frame in every sprite, both hero facings and scene pose", () => {
    const poses = [...HERO_SPRITES.flatMap((s) => [s, { ...s, pose: turnAround(s.pose) }]), ...KID_SPRITES, ...Object.values(RECESS_SCENES)];
    for (const { kid, pose } of poses) expect([pose.id, failing(validatePose(RECESS_KIDS[kid], pose)).map((c) => c.message)]).toEqual([pose.id, []]);
  });
});

describe("Rua Sem Saída set", () => {
  test("keeps anatomy, contact, grip and frame in every sprite, wagon scene and cast pose", () => {
    const poses = [...STREET_SPRITES, ...Object.values(STREET_SCENES), ...Object.values(STREET_CAST).flatMap((m) => Object.values(m))];
    for (const { kid, pose } of poses) expect([pose.id, failing(validatePose(STREET_KIDS[kid], pose)).map((c) => c.message)]).toEqual([pose.id, []]);
  });
});

describe("Ladeira Abaixo set", () => {
  test("keeps anatomy, contact and frame in every rider part, cheer, dazed and page pose", () => {
    for (const { kid, pose } of [...DERBY_PARTS, ...DERBY_SCENES]) expect([pose.id, failing(validatePose(DERBY_KIDS[kid], pose)).map((c) => c.message)]).toEqual([pose.id, []]);
  });
});

describe("Madrugada set", () => {
  test("keeps anatomy and contact in every Bruno, Vó and Dad sprite and scene pose, and every Bruno sprite inside the game frame", () => {
    const f = BEDTIME_FRAME;
    const inside = { x0: (f.x - f.ground[0]) / f.unit, y0: (f.y - f.ground[1]) / f.unit, x1: (f.x + f.w - f.ground[0]) / f.unit, y1: (f.y + f.h - f.ground[1]) / f.unit };
    const sprites = new Set(BEDTIME_SPRITES.map((s) => s.pose));
    for (const pose of new Set([...sprites, ...Object.values(BEDTIME_SCENES).map((s) => s.pose)])) {
      expect([pose.id, failing(validatePose(BEDTIME_BRUNO, pose)).map((c) => c.message)]).toEqual([pose.id, []]);
    }
    for (const pose of sprites) {
      const b = figureBounds(BEDTIME_BRUNO, pose, solve(BEDTIME_BRUNO.body, pose));
      expect([pose.id, b.x0 >= inside.x0 && b.x1 <= inside.x1 && b.y0 >= inside.y0 && b.y1 <= inside.y1]).toEqual([pose.id, true]);
    }
    for (const pose of new Set([...GRAN_SPRITES, ...Object.values(GRANDMA_SCENES)].map((s) => s.pose))) {
      expect([pose.id, failing(validatePose(BEDTIME_GRANDMA, pose)).map((c) => c.message)]).toEqual([pose.id, []]);
    }
    for (const pose of new Set(DAD_SPRITES.map((s) => s.pose))) {
      expect([pose.id, failing(validatePose(BEDTIME_DAD, pose)).map((c) => c.message)]).toEqual([pose.id, []]);
    }
  });
});

describe("Férias Fora do Ar set", () => {
  test("keeps anatomy, contact and frame in every sprite, both side facings, rider and scene pose", () => {
    const poses = [...VACATION_SPRITES.flatMap((s) => (s.key.endsWith("-s") ? [s.pose, turnAround(s.pose)] : [s.pose])), ...Object.values(VACATION_SCENES).map((s) => s.pose)];
    for (const pose of poses) expect([pose.id, failing(validatePose(VACATION_DECO, pose)).map((c) => c.message)]).toEqual([pose.id, []]);
  });
});
