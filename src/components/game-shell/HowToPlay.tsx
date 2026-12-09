"use client";

import dynamic from "next/dynamic";
import { type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/art/Icons";
import { ControlCards, HowToCard, MoreControls } from "@/components/ui/HowTo";
import type { GameMeta } from "@/games/registry";
import type { StageGuide } from "@/games/types";
import { useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { scrollMotion, useNarrowScreen, useTouchScreen } from "@/lib/device";
import { useInputDevice } from "@/lib/input-device";

type Step = 0 | 1 | 2;

const ART: Record<string, ComponentType<{ step: Step; locale: Locale }>> = {
  "bad-ideas-lab": dynamic(() => import("@/components/art/BadIdeasLabArt").then((m) => m.BadIdeasLabHowToPanel)),
  "dead-end-street": dynamic(() => import("@/components/art/DeadEndStreetArt").then((m) => m.DeadEndStreetHowToPanel)),
  "downhill-derby": dynamic(() => import("@/components/art/DownhillDerbyArt").then((m) => m.DownhillDerbyHowToPanel)),
  "food-fight": dynamic(() => import("@/components/art/FoodFightArt").then((m) => m.FoodFightHowToPanel)),
  "off-air-vacation": dynamic(() => import("@/components/art/OffAirVacationArt").then((m) => m.OffAirVacationHowToPanel)),
  "operation-recess": dynamic(() => import("@/components/art/OperationRecessArt").then((m) => m.OperationRecessHowToPanel)),
  "pajama-war": dynamic(() => import("@/components/art/PajamaWarArt").then((m) => m.PajamaWarHowToPanel)),
  "past-bedtime": dynamic(() => import("@/components/art/PastBedtimeArt").then((m) => m.PastBedtimeHowToPanel)),
  "talent-show": dynamic(() => import("@/components/art/TalentShowArt").then((m) => m.TalentShowHowToPanel)),
};

const COPY = localized({
  "pt-BR": { stage: "Nesta etapa", steps: "Passos", keys: "Ver controles de teclado e mouse", touch: "Ver controles de toque", prev: "Passo anterior", next: "Próximo passo", goTo: (n: number) => `Ir para o passo ${n}`, swipe: "Arraste para o lado" },
  en: { stage: "This stage", steps: "Steps", keys: "See keyboard and mouse controls", touch: "See touch controls", prev: "Previous step", next: "Next step", goTo: (n: number) => `Go to step ${n}`, swipe: "Swipe sideways" },
});

export function HowToPlay({ game, guide }: { game: GameMeta; guide?: StageGuide | null }) {
  const locale = useLocale();
  const copy = COPY[locale];
  const touch = useTouchScreen();
  const narrow = useNarrowScreen();
  const Art = ART[game.slug];
  const last = useInputDevice();
  const controls = game.controls ?? [];
  const device = last === "pad" && controls.some((c) => c.on === "pad") ? "pad" : touch ? "touch" : "keys";
  const alternate = device === "keys" ? "touch" : "keys";
  const mine = controls.filter((c) => !c.on || c.on === device);
  const other = controls.filter((c) => c.on === alternate);
  return (
    <div>
      {guide ? <StageGuideCard guide={guide} label={copy.stage} /> : null}
      {game.howTo?.length ? (
        <StepCarousel narrow={narrow} copy={copy} count={game.howTo.length}>
          {game.howTo.map((step, i) => (
            <HowToCard key={step.title} compact index={i} title={step.title} text={step.text} art={Art ? <Art step={i as Step} locale={locale} /> : null} className="snap-start" />
          ))}
        </StepCarousel>
      ) : null}
      {mine.length ? (
        <div className="mt-3">
          <ControlCards items={mine} />
          {other.length ? <MoreControls label={alternate === "keys" ? copy.keys : copy.touch} items={other} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function StepCarousel({ narrow, copy, count, children }: { narrow: boolean; copy: (typeof COPY)[Locale]; count: number; children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!narrow || !list) return;
    const update = () => {
      const items = Array.from(list.children) as HTMLElement[];
      if (list.scrollLeft >= list.scrollWidth - list.clientWidth - 4) return setActive(items.length - 1);
      const gaps = items.map((item) => Math.abs(item.offsetLeft - items[0].offsetLeft - list.scrollLeft));
      setActive(gaps.indexOf(Math.min(...gaps)));
    };
    update();
    list.addEventListener("scroll", update, { passive: true });
    return () => list.removeEventListener("scroll", update);
  }, [narrow]);

  useEffect(() => {
    const list = listRef.current;
    if (!narrow || !list) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (list.scrollLeft < 4) setNudge(true);
      },
      { threshold: 0.6 },
    );
    seen.observe(list);
    return () => seen.disconnect();
  }, [narrow]);

  const go = (index: number) => {
    const list = listRef.current;
    const items = list ? (Array.from(list.children) as HTMLElement[]) : [];
    if (!list || !items[index]) return;
    setNudge(false);
    list.scrollTo({ left: items[index].offsetLeft - items[0].offsetLeft, behavior: scrollMotion() });
  };

  const arrow = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-[3px] border-ink bg-cream text-ink shadow-[var(--shadow-ink-sm)] transition active:translate-y-0.5 active:shadow-none disabled:cursor-default disabled:opacity-35 disabled:shadow-none";

  return (
    <div>
      <ol
        ref={listRef}
        tabIndex={narrow ? 0 : undefined}
        aria-label={copy.steps}
        onPointerDown={() => setNudge(false)}
        onAnimationEnd={() => setNudge(false)}
        className={`-mx-1 grid snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 outline-none focus-visible:ring-4 focus-visible:ring-sun max-sm:auto-cols-[78%] max-sm:grid-flow-col max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden sm:grid-cols-3 sm:overflow-visible ${nudge ? "[&>li]:animate-[swipe-nudge_1.4s_ease-in-out_0.4s_2]" : ""}`}
      >
        {children}
      </ol>
      {narrow && count > 1 ? (
        <div className="mt-1 flex items-center justify-between gap-3">
          <button type="button" aria-label={copy.prev} disabled={active === 0} onClick={() => go(active - 1)} className={arrow}>
            <ChevronLeftIcon className="size-6" />
          </button>
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              {Array.from({ length: count }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={copy.goTo(i + 1)}
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => go(i)}
                  className="grid size-7 cursor-pointer place-items-center"
                >
                  <span className={`block h-3 rounded-full border-2 border-ink transition-all ${i === active ? "w-7 bg-sun" : "w-3 bg-cream"}`} />
                </button>
              ))}
            </div>
            {active === 0 ? <p className="font-display text-xs uppercase tracking-wide text-ink-soft">{copy.swipe}</p> : null}
          </div>
          <button type="button" aria-label={copy.next} disabled={active === count - 1} onClick={() => go(active + 1)} className={`${arrow} ${active === 0 ? "bg-sun" : ""}`}>
            <ChevronRightIcon className="size-6" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function StageGuideCard({ guide, label }: { guide: StageGuide; label: string }) {
  return (
    <section aria-label={`${label}: ${guide.title}`} className="mb-4 rounded-xl border-[3px] border-ink bg-cream-2 px-4 py-3 sm:px-5 sm:py-4">
      <p className="font-display text-sm uppercase tracking-wider text-ink-soft">{label}</p>
      <h3 className="font-display text-xl leading-tight text-ink sm:text-2xl">{guide.title}</h3>
      <p className="mt-1 text-base font-bold leading-snug text-ink sm:text-lg">{guide.goal}</p>
      {guide.rules.length ? (
        <ul className="mt-2 space-y-1.5 text-base leading-snug text-ink sm:text-lg">
          {guide.rules.map((rule) => (
            <li key={rule} className="flex gap-2">
              <span aria-hidden="true">–</span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {guide.legend.length ? (
        <>
          <h4 className="mt-4 font-display text-sm uppercase tracking-wider text-ink-soft">{guide.legendTitle}</h4>
          <ul className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
            {guide.legend.map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-base leading-snug text-ink">
                <span aria-hidden="true" className="size-10 shrink-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${item.icon})` }} />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
