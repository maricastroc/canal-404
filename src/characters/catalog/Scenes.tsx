import type React from "react";
import { OperationRecessCoverArt } from "@/components/art/OperationRecessArt";
import { PajamaWarCoverArt } from "@/components/art/PajamaWarCover";
import { P } from "@/lib/palette";
import { BRUNO } from "../bruno/model";
import { ATTACK, CHARGE_THREE_QUARTER, HOLD_SWORD, SIT_IN_BED } from "../bruno/poses";
import { Figure } from "../canon/Figure";
import { solve } from "../canon/skeleton";
import type { Pose } from "../canon/types";
import type { Look } from "./Stage";

const RECESS_HERO = { x: 84, feet: 234, h: 134 };
const BED_SEAT = { x: 52, y: 176, h: 128 };

function Pair({ title, note, before, after }: { title: string; note: string; before: React.ReactNode; after: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h3 className="font-display text-lg uppercase">{title}</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">{note}</p>
      <div className="flex flex-wrap gap-4" data-scene={title}>
        {[
          ["Atual", before],
          ["Canônico", after],
        ].map(([label, art]) => (
          <figure key={label as string} className="flex flex-col items-center gap-1" data-variant={label as string}>
            <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
              {art}
            </svg>
            <figcaption className="text-sm font-semibold">{label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function Canon({ pose, x, y, h, outfit, expression, look }: { pose: Pose; x: number; y: number; h: number; outfit?: string; expression: Look["expression"]; look: Look }) {
  return (
    <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <Figure model={BRUNO} pose={pose} x={x} y={y} height={h} outfit={outfit} expression={expression} maskFace={look.mask} overlay={look.overlay} />
    </g>
  );
}

function GripZoom({ pose, look, label }: { pose: Pose; look: Look; label: string }) {
  const sk = solve(BRUNO.body, pose);
  const side = pose.hold?.[0]?.side ?? "near";
  const [gx, gy] = sk.arms[side].grip;
  const r = 34;
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg viewBox={`${gx - r} ${gy - r} ${r * 2} ${r * 2}`} width={300} height={300} className="rounded-xl border-[3px] border-ink bg-white">
        <Figure model={BRUNO} pose={pose} expression={look.expression} overlay={look.overlay} />
      </svg>
      <figcaption className="text-sm">{label}</figcaption>
    </figure>
  );
}

export function Scenes({ look, xray }: { look: Look; xray: boolean }) {
  const shadow = <ellipse cx={RECESS_HERO.x + 4} cy={RECESS_HERO.feet} rx={RECESS_HERO.h * 0.3} ry={RECESS_HERO.h * 0.05} fill={P.ink} opacity={0.26} />;
  const sitter = (ghost: boolean) => <Canon pose={SIT_IN_BED} x={BED_SEAT.x} y={BED_SEAT.y} h={BED_SEAT.h} outfit="pajama" expression={look.expression === "neutral" ? "surprised" : look.expression} look={ghost ? { ...look, overlay: false } : look} />;
  return (
    <div>
      <Pair
        title="Operação: Recreio · capa"
        note="Mesma capa, só o Bruno trocado. O atual é a cabeça frontal escalada sobre um corpo de tubos com mãos-círculo na cor de pele da Mila. O canônico usa o corpo oficial em três quartos, a espada presa no punho e o pé de apoio no chão."
        before={<OperationRecessCoverArt />}
        after={
          <OperationRecessCoverArt
            hero={
              <g>
                {shadow}
                <Canon pose={CHARGE_THREE_QUARTER} x={RECESS_HERO.x} y={RECESS_HERO.feet} h={RECESS_HERO.h} expression={look.expression === "neutral" ? "angry" : look.expression} look={look} />
              </g>
            }
          />
        }
      />
      <Pair
        title="Guerra do Pijama · capa"
        note="Mesma capa, só o Bruno trocado. No atual ele não tem pernas: o tronco termina sob a coberta. O canônico está sentado no colchão com as pernas esticadas por baixo da coberta. Ligue o raio-x para conferir quadril, coxas e pés sob o tecido."
        before={<PajamaWarCoverArt locale="pt-BR" />}
        after={
          <PajamaWarCoverArt
            locale="pt-BR"
            bruno={
              <g>
                {sitter(false)}
              </g>
            }
          />
        }
      />
      {xray && (
        <div className="mb-8">
          <h3 className="font-display text-lg uppercase">Raio-x da cama</h3>
          <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
            <PajamaWarCoverArt locale="pt-BR" bruno={sitter(false)} />
            <g opacity={0.45}>{sitter(true)}</g>
          </svg>
        </div>
      )}
      <div className="mb-8">
        <h3 className="font-display text-lg uppercase">Espada de papelão · pegada</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">A mão é desenhada em duas camadas: palma atrás do cabo, dedos por cima. O cabo aparece dos dois lados do punho e atravessa a palma (o validador cobra entre 50° e 130° em relação ao antebraço).</p>
        <div className="flex flex-wrap gap-4">
          <GripZoom pose={HOLD_SWORD} look={look} label="Segurando · três quartos" />
          <GripZoom pose={CHARGE_THREE_QUARTER} look={look} label="Investida · três quartos" />
          <GripZoom pose={ATTACK} look={look} label="Atacando · perfil" />
        </div>
      </div>
    </div>
  );
}
