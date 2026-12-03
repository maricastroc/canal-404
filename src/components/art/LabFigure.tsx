import { Figure } from "@/characters/canon/Figure";
import type { Layer } from "@/characters/canon/types";
import { LAB_KIDS, type LabScene } from "@/characters/sprites/badIdeasLab";

export function LabFigure({ scene, x, y, unit, only }: { scene: LabScene; x: number; y: number; unit: number; only?: Layer[] }) {
  return <Figure model={LAB_KIDS[scene.kid]} pose={scene.pose} outfit={scene.outfit} expression={scene.expression} x={x} y={y} height={200 * unit} only={only} />;
}
