import type React from "react";
import type { V } from "./vec";

export type View = "front" | "threeQuarter" | "profile" | "back";
export type Facing = 1 | -1;
export type Side = "near" | "far";
export type BodySide = "left" | "right";
export type HandKind = "open" | "relaxed" | "grip" | "hold" | "point" | "fist" | "release";
export type Expression = "neutral" | "happy" | "angry" | "scared" | "sad" | "tired" | "surprised" | "celebrating" | "hurt" | "dizzy" | "defiant" | "grimace" | "watching" | "worried" | "smug" | "sneaky" | "holdingBreath" | "relieved" | "curious" | "puzzled" | "suspicious" | "satisfied" | "asleep" | "yawning";
export type Layer = "farArm" | "farLeg" | "nearLeg" | "legs" | "hairBack" | "torso" | "head" | "collar" | "nearArm" | "arms";

export type ArmPose =
  | { deg: readonly [number, number]; len?: readonly [number, number]; hand: HandKind; turn?: number; flipThumb?: boolean }
  | { reach: V; bend: 1 | -1; len?: readonly [number, number]; hand: HandKind; turn?: number; flipThumb?: boolean };

export type LegPose = { deg: readonly [number, number]; len?: readonly [number, number]; foot?: number };

export type Hold = { prop: string; side: Side; angle: number; slide?: number; tint?: string };

export type Item = { prop: string; at: V; angle?: number; depth?: "behind" | "hands" | "grip" | "front"; tint?: string };

export type Contact = { kind: "ground" } | { kind: "air"; min: number } | { kind: "seat"; y: number } | { kind: "lying"; y: number };

export type Pose = {
  id: string;
  label: string;
  view: View;
  facing?: Facing;
  pelvis: V;
  lean?: number;
  head?: { view?: View; tilt?: number; nod?: number; back?: boolean };
  near: { arm: ArmPose; leg: LegPose };
  far: { arm: ArmPose; leg: LegPose };
  hold?: Hold[];
  items?: Item[];
  contact: Contact;
  layers?: Layer[];
  frame?: FrameName;
  notes?: string;
};

export type FrameName = "standard" | "wide" | "low" | "bust" | "tall" | "tallBust";

export type Palette = { main: string; shade: string };

export type Outfit = {
  id: string;
  label: string;
  shirt: Palette & { trim: string; band?: { color: string; shade: string; at: number; width: number; count?: number; gap?: number }; stripes?: { color: string; at: readonly number[]; width: number } };
  collar: "point" | "vee" | "crew";
  pocket?: { side: BodySide; fill: string; pens: string[] };
  buttons?: string;
  emblem?: { kind: "star" | "bolt" | "dots"; fill: string; side: BodySide };
  backPrint?: { text: string; fill: string };
  belt?: { fill: string; buckle: string };
  cuff: string;
  pants: Palette & { length?: "long" | "shorts" | "bare" };
  pinafore?: Palette & { strap: string; button: string };
  coat?: Palette;
  gown?: Palette & { trim: string; dots?: string; length: number; flare: number };
  shoe: { kind: "sneaker" | "slipper"; main: string; shade: string; sole: string; band?: string };
};

export type HeadArt = {
  box: { scale: number; anchor: V };
  mask: readonly [number, number, number, number];
  bounds: readonly [number, number, number, number];
  skull: readonly [number, number, number];
  hull?: readonly string[];
  draw: (props: { expression: Expression; facing: Facing; blink?: boolean; look?: V }) => React.ReactNode;
  drawBack?: (props: { facing: Facing }) => React.ReactNode;
  coversCollar?: boolean;
  native: Facing;
};

export type BodyModel = {
  pelvisHeight: number;
  torso: number;
  neckToChin: number;
  arm: { upper: number; fore: number; w: readonly [number, number, number]; hand: number };
  leg: { thigh: number; shin: number; w: readonly [number, number, number]; ankle: number; foot: number };
  views: Record<View, ViewShape>;
};

export type ViewShape = {
  shoulder: { near: V; far: V };
  hip: { near: V; far: V };
  chest: readonly [number, number];
  hem: readonly [number, number];
  neck: number;
};

export type CharacterModel = {
  id: string;
  name: string;
  height: number;
  skin: Palette;
  hair: Palette;
  body: BodyModel;
  heads: Record<View, HeadArt>;
  outfits: Record<string, Outfit>;
  defaultOutfit: string;
};
