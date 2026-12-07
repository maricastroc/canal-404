import type { Metadata } from "next";
import { AudienceRoom } from "@/components/audience/AudienceRoom";
import type { GameNames } from "@/components/audience/Lineup";
import { gamesIn } from "@/games/registry";
import { localized } from "@/i18n/copy";
import { getLocale } from "@/i18n/server";
import { pageMetadata } from "@/lib/site";

const COPY = localized({
  "pt-BR": {
    meta: {
      title: "Audiência do canal",
      description: "Quantas pessoas visitam e jogam no Canal 404, contadas pelo próprio canal: visitantes, jogadores, partidas, o dia a dia e os jogos mais jogados.",
    },
    kicker: "Sala de controle",
    title: "Audiência do canal",
    lede: "Quantas pessoas acharam o canal, quantas apertaram jogar e quais programas seguram a audiência. Contado pelo próprio canal.",
  },
  en: {
    meta: {
      title: "Channel ratings",
      description: "How many people visit and play Canal 404, counted by the channel itself: visitors, players, matches, day by day and the most played games.",
    },
    kicker: "Control room",
    title: "Channel ratings",
    lede: "How many people found the channel, how many pressed play and which shows hold the audience. Counted by the channel itself.",
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ ...COPY[locale].meta, path: "/audience", locale });
}

export default async function AudiencePage() {
  const locale = await getLocale();
  const copy = COPY[locale];
  const names: GameNames = Object.fromEntries(gamesIn(locale).map((game) => [game.slug, game.title]));
  return (
    <div>
      <div className="mb-8 text-center">
        <p className="inline-block -rotate-2 rounded-md border-[3px] border-ink bg-sun px-3 py-0.5 font-display text-sm uppercase tracking-wider text-ink shadow-[var(--shadow-ink-sm)]">
          {copy.kicker}
        </p>
        <h1 className="mt-2 font-display text-[clamp(2.4rem,7vw,4.6rem)] uppercase leading-[0.95] tracking-wide text-cream [text-shadow:4px_5px_0_var(--color-ink)]">
          {copy.title}
        </h1>
        <p className="mx-auto copy-lede mt-3 max-w-2xl text-cream-2">{copy.lede}</p>
      </div>
      <AudienceRoom names={names} />
    </div>
  );
}
