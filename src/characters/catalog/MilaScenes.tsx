import { FoodFightCover } from "@/components/art/Covers";
import { FoodFightHowToPanel } from "@/components/art/FoodFightArt";
import type { Look } from "./Stage";

export function MilaScenes({ look }: { look: Look }) {
  return (
    <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <h3 className="font-display text-lg uppercase">Guerra de Lanche · capa e card “Recarregue”</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">Adotado no jogo: a Mila da capa segura a bandeja pelas duas bordas, e a do card fica atrás da mesa com uma mão sobre o sanduíche e a outra apoiada na beirada.</p>
      <div className="flex flex-wrap gap-4" data-scene="Guerra de Lanche">
        <div className="w-[560px] overflow-hidden rounded-xl border-[3px] border-ink">
          <FoodFightCover decorative />
        </div>
        <div className="h-[364px] w-[560px] overflow-hidden rounded-xl border-[3px] border-ink">
          <FoodFightHowToPanel step={2} locale="pt-BR" />
        </div>
      </div>
    </div>
  );
}
