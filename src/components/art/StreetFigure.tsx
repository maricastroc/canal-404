import { Figure } from "@/characters/canon/Figure";
import type { Layer } from "@/characters/canon/types";
import { STREET_KIDS, STREET_OUTFIT, type StreetScene } from "@/characters/sprites/deadEndStreet";

export function StreetFigure({ scene, x, y, unit, only }: { scene: StreetScene; x: number; y: number; unit: number; only?: Layer[] }) {
  return <Figure model={STREET_KIDS[scene.kid]} pose={scene.pose} outfit={STREET_OUTFIT} expression={scene.expression} x={x} y={y} height={200 * unit} only={only} />;
}
