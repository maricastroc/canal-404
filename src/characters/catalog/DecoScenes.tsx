import { OffAirVacationCoverArt, OffAirVacationDecoBust, OffAirVacationHowToPanel, OffAirVacationResult } from "@/components/art/OffAirVacationArt";
import { DECO } from "../deco/model";
import { THROW_WINDUP } from "../deco/poses";
import { Figure } from "../canon/Figure";
import { turnAround } from "../canon/mirror";
import { solve } from "../canon/skeleton";
import type { Pose } from "../canon/types";
import type { Look } from "./Stage";

function GripZoom({ pose, look, label, outfit }: { pose: Pose; look: Look; label: string; outfit: string }) {
  const sk = solve(DECO.body, pose);
  const side = pose.hold?.[0]?.side ?? "near";
  const [gx, gy] = sk.arms[side].grip;
  const r = 40;
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg viewBox={`${gx - r} ${gy - r} ${r * 2} ${r * 2}`} width={300} height={300} className="rounded-xl border-[3px] border-ink bg-white">
        <Figure model={DECO} pose={pose} outfit={outfit} expression={look.expression} overlay={look.overlay} />
      </svg>
      <figcaption className="text-sm">{label}</figcaption>
    </figure>
  );
}

export function DecoScenes({ look }: { look: Look }) {
  return (
    <div>
      <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
        <h3 className="font-display text-lg uppercase">Férias Fora do Ar · capa, como jogar e elenco</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">Adotado no jogo: Déco chegando com a mala e o mapa na capa, apontando o pôster e apoiado no balcão nos cards, e as mesmas poses e caras do jogo no busto da abertura e na comemoração do resultado.</p>
        <div className="flex flex-wrap gap-4" data-scene="Férias">
          <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
            <OffAirVacationCoverArt />
          </svg>
          {([0, 1] as const).map((step) => (
            <div key={step} className="w-[300px] overflow-hidden rounded-xl border-[3px] border-ink">
              <OffAirVacationHowToPanel step={step} />
            </div>
          ))}
          <div className="flex w-[300px] items-end justify-center rounded-xl border-[3px] border-ink bg-cream p-4">
            <OffAirVacationDecoBust className="w-28" />
          </div>
          {(["on", "off"] as const).map((ending) => (
            <div key={ending} className="w-[300px] rounded-xl border-[3px] border-ink bg-cream p-4">
              <OffAirVacationResult ending={ending} />
            </div>
          ))}
        </div>
      </div>
      <div className="mb-8">
        <h3 className="font-display text-lg uppercase">Travesseiro · pegada</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">O canto do travesseiro passa pelo punho fechado: o tecido aparece dos dois lados da mão, como no card de início do Pijama.</p>
        <div className="flex flex-wrap gap-4">
          <GripZoom pose={THROW_WINDUP} look={look} label="Preparando o arremesso" outfit="pajama" />
          <GripZoom pose={turnAround(THROW_WINDUP)} look={look} label="Preparando · virado (mesma mão)" outfit="pajama" />
        </div>
      </div>
    </div>
  );
}
