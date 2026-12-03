import { Figure } from "@/characters/canon/Figure";
import { RECESS_KIDS, RECESS_OUTFIT, type RecessScene } from "@/characters/sprites/operationRecess";

export function RecessFigure({ scene, x, y, height }: { scene: RecessScene; x: number; y: number; height: number }) {
  return <Figure model={RECESS_KIDS[scene.kid]} pose={scene.pose} outfit={RECESS_OUTFIT[scene.kid]} expression={scene.expression} x={x} y={y} height={height} />;
}
