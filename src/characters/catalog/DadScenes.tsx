import { PastBedtimeHowToPanel } from "@/components/art/PastBedtimeArt";
import type { Look } from "./Stage";

const SPRITES = ["dad-bed-sleep", "dad-bed-startled-down", "dad-bed-angry", "dad-seat-sleep", "dad-seat-suspicious-left", "dad-seat-sleepy"];

export function DadScenes({ look }: { look: Look }) {
  return (
    <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <h3 className="font-display text-lg uppercase">Madrugada · cama, sofá e card</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">O pai dormindo na cama, sentado sob a coberta quando acorda e cochilando no sofá, na mesma escala do Bruno. No card “Não acorde ninguém” só a cabeça aparece no travesseiro.</p>
      <div className="flex flex-wrap items-end gap-4" data-scene="Pai">
        {SPRITES.map((name) => (
          <svg key={name} viewBox="0 0 120 180" width={120} height={180} className="rounded-xl border-[3px] border-ink bg-[#3d4b6e]">
            <image href={`/assets/past-bedtime/${name}.svg`} x={6} y={6} width={108} height={168} />
          </svg>
        ))}
        <div className="aspect-[200/130] w-[420px] overflow-hidden rounded-xl border-[3px] border-ink">
          <PastBedtimeHowToPanel step={1} locale="pt-BR" />
        </div>
      </div>
    </div>
  );
}
