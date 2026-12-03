import { toMarkup } from "@/characters/canon/export";
import { Figure } from "@/characters/canon/Figure";
import { BIKE, PatrolBike } from "@/characters/canon/bike";
import { turnAround } from "@/characters/canon/mirror";
import type { Expression, Facing, Layer, Pose } from "@/characters/canon/types";
import { P } from "@/lib/palette";
import { BIKE_FRAME, FACE_POSE, FACE_SIZE, faceView, PARKED_FRAME, VACATION_DECO, VACATION_FACES, VACATION_OUTFIT, VACATION_SPRITES, WALK_FRAME, type VacationSprite } from "@/characters/sprites/offAirVacation";

type Frame = { x: number; y: number; w: number; h: number; ground: readonly [number, number]; unit: number };

function wrap(frame: Frame, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.x} ${frame.y} ${frame.w} ${frame.h}" width="${frame.w}" height="${frame.h}"><g transform="translate(${frame.ground[0]} ${frame.ground[1]}) scale(${frame.unit})">${body}</g></svg>\n`;
}

const figure = (pose: Pose, expression: Expression, only?: Layer[]) => <Figure model={VACATION_DECO} pose={pose} outfit={VACATION_OUTFIT} expression={expression} only={only} />;

export function Rider({ spec, facing }: { spec: VacationSprite; facing: Facing }) {
  const bike = spec.bike!;
  const pose = facing === 1 ? spec.pose : turnAround(spec.pose);
  const e = spec.expression;
  if (bike.view === "profile") {
    const part = (p: "back" | "mid") => (
      <g transform={`translate(${-BIKE.pelvisX * facing} 0) scale(${facing} 1)`}>
        <PatrolBike view="profile" part={p} crank={bike.crank} facing={facing} />
      </g>
    );
    return (
      <g transform={`translate(${BIKE.pelvisX * facing} 0)`}>
        {figure(pose, e, ["farArm"])}
        {part("back")}
        {figure(pose, e, ["farLeg"])}
        {part("mid")}
        {figure(pose, e, ["nearLeg", "hairBack", "torso", "head", "collar"])}
        {figure(pose, e, ["nearArm"])}
      </g>
    );
  }
  const bikePart = (p: "back" | "mid" | "front") => <PatrolBike view={bike.view} part={p} crank={bike.crank} />;
  if (bike.view === "front") {
    return (
      <g>
        {bikePart("back")}
        {figure(pose, e, ["legs"])}
        {figure(pose, e, ["hairBack", "torso", "head", "collar"])}
        {bikePart("front")}
        {figure(pose, e, ["arms"])}
      </g>
    );
  }
  return (
    <g>
      {bikePart("back")}
      {figure(pose, e, ["arms"])}
      {bikePart("mid")}
      {figure(pose, e, ["legs"])}
      {bikePart("front")}
      {figure(pose, e, ["hairBack", "torso", "head", "collar"])}
    </g>
  );
}

export function ParkedBike() {
  return (
    <g>
      <ellipse cx={0} cy={-1} rx={74} ry={6} fill={P.ink} opacity={0.16} />
      <PatrolBike view="profile" part="back" crank={0} />
      <PatrolBike view="profile" part="mid" crank={0} kickstand />
    </g>
  );
}

function faceFile(expression: Expression) {
  const view = faceView();
  const body = toMarkup(figure(FACE_POSE, expression));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${FACE_SIZE.w}" height="${FACE_SIZE.h}">${body}</svg>\n`;
}

export function offAirVacationSheet() {
  const files: Record<string, string> = {};
  for (const spec of VACATION_SPRITES) {
    const name = `deco-${spec.key}`;
    if (spec.bike) {
      files[name] = wrap(BIKE_FRAME, toMarkup(<Rider spec={spec} facing={1} />));
      if (spec.bike.view === "profile") files[`${name}-l`] = wrap(BIKE_FRAME, toMarkup(<Rider spec={spec} facing={-1} />));
      continue;
    }
    files[name] = wrap(WALK_FRAME, toMarkup(figure(spec.pose, spec.expression)));
    if (spec.key.endsWith("-s")) files[`${name}-l`] = wrap(WALK_FRAME, toMarkup(figure(turnAround(spec.pose), spec.expression)));
  }
  for (const [mood, expression] of Object.entries(VACATION_FACES)) files[`face-deco-${mood}`] = faceFile(expression);
  files["bike-parked"] = wrap(PARKED_FRAME, toMarkup(<ParkedBike />));
  return { files };
}
