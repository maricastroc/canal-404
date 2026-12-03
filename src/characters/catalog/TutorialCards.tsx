import { OperationRecessHowToPanel } from "@/components/art/OperationRecessArt";
import { getGame } from "@/games/registry";

export function TutorialCards() {
  const game = getGame("operation-recess", "pt-BR");
  const steps = game?.howTo ?? [];
  return (
    <ol className="grid max-w-5xl gap-6 md:grid-cols-3" data-cards="Recreio">
      {steps.map((step, i) => (
        <li key={step.title} className={`paper border-[3px] border-ink p-3 shadow-[var(--shadow-ink)] wobbly-sm ${i === 1 ? "md:translate-y-3 md:rotate-1" : "md:-rotate-1"}`}>
          <div className="aspect-[200/130] overflow-hidden rounded-lg border-[3px] border-ink">
            <OperationRecessHowToPanel step={i as 0 | 1 | 2} locale="pt-BR" />
          </div>
          <p className="mt-3 font-display text-2xl uppercase text-ink">
            <span className="mr-2 inline-grid size-9 place-items-center rounded-full border-[3px] border-ink bg-sun text-lg">{i + 1}</span>
            {step.title}
          </p>
          <p className="mt-1 leading-snug text-ink-soft">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
