import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Link from "@/i18n/Link";
import { Sparkle } from "@/components/art/Badges";
import { GameCover } from "@/components/art/Covers";
import { GAME_LOGOS } from "@/components/art/GameLogos";
import { PlayButton } from "@/components/catalog/PlayButton";
import { getGame } from "@/games/registry";
import { localized } from "@/i18n/copy";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/locales";
import { dareCard } from "@/lib/dares/copy";
import { darePath, isDareId } from "@/lib/dares/dare";
import { OG_SIZE, pageMetadata } from "@/lib/site";
import { findDare } from "@/server/dares";

const COPY = localized({
  "pt-BR": {
    fallbackTitle: "Desafio",
    accept: "Aceitar desafio",
    about: "Conhecer o jogo",
    pitch: (game: string) => `Bata essa marca em ${game}. É de graça, direto no navegador.`,
    description: (mark: string, game: string) => `${mark} em ${game}. Consegue bater? Jogue de graça no navegador.`,
  },
  en: {
    fallbackTitle: "Dare",
    accept: "Take the dare",
    about: "About the game",
    pitch: (game: string) => `Beat this mark in ${game}. It's free, right in your browser.`,
    description: (mark: string, game: string) => `${mark} in ${game}. Can you beat it? Play free in your browser.`,
  },
});

const loadDare = cache(async (id: string) => (isDareId(id) ? findDare(id) : null));

async function dareFor(lang: string, id: string) {
  const locale: Locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const dare = await loadDare(id);
  const game = dare ? getGame(dare.game, locale) : undefined;
  return dare && game ? { locale, dare, game, card: dareCard(dare, game, locale) } : { locale, dare: null, game: null, card: null };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/dare/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const { locale, dare, game, card } = await dareFor(lang, id);
  if (!dare || !game || !card) return { title: COPY[locale].fallbackTitle };
  const title = `${card.kicker}: ${card.mark}`;
  return pageMetadata({
    title,
    description: COPY[locale].description(card.mark, game.title),
    path: darePath(dare.id),
    locale,
    image: { url: `/api/dares/image?id=${dare.id}${locale === "en" ? "&locale=en" : ""}`, ...OG_SIZE, alt: `${title} · ${game.title}` },
    index: false,
  });
}

export default async function DarePage({ params }: PageProps<"/[lang]/dare/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const { locale, dare, game, card } = await dareFor(lang, id);
  if (!dare || !game || !card) notFound();
  const copy = COPY[locale];
  const Logo = GAME_LOGOS[game.slug];
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-6 sm:gap-8 lg:grid-cols-[1fr_1.05fr]">
      <div className="relative max-lg:mx-auto max-lg:w-full max-lg:max-w-md">
        <div className="-rotate-2 overflow-hidden rounded-2xl border-[3px] border-ink bg-ink shadow-[var(--shadow-ink-lg)]">
          <div className="aspect-[4/3]">
            <GameCover slug={game.slug} locale={locale} decorative />
          </div>
        </div>
        <Sparkle className="absolute -left-4 -top-4 w-12" />
      </div>
      <section aria-labelledby="dare-mark" className="paper relative mt-4 rounded-2xl border-[3px] border-ink p-5 pt-9 shadow-[var(--shadow-ink-lg)] sm:p-7 sm:pt-10">
        <p className="absolute -top-5 left-5 max-w-[calc(100%-2.5rem)] -rotate-2 truncate rounded-xl border-[3px] border-ink bg-tomato px-4 py-1.5 font-display text-lg uppercase tracking-wide text-cream shadow-[var(--shadow-ink-sm)]">
          {card.kicker}
        </p>
        {Logo ? <Logo className="w-full max-w-[10rem] sm:max-w-[13rem]" /> : <p className="font-display text-2xl uppercase text-ink">{game.title}</p>}
        <h1 id="dare-mark" className="mt-4 font-display text-[clamp(3rem,11vw,5rem)] uppercase leading-none tracking-wide text-sun [-webkit-text-stroke:3px_var(--color-ink)] [paint-order:stroke_fill] [text-shadow:3px_5px_0_var(--color-ink)]">
          {card.mark}
        </h1>
        {card.place ? <p className="mt-2 font-display text-xl uppercase tracking-wide text-ink">{card.place}</p> : null}
        <p className="mt-3 text-lg font-semibold leading-snug text-ink">{copy.pitch(game.title)}</p>
        <div className="mt-5 flex flex-col items-start gap-4">
          <PlayButton href={`/play/${game.slug}?dare=${dare.id}`} label={copy.accept} />
          <Link href={`/games/${game.slug}`} className="font-display text-sm uppercase tracking-wide text-ink underline decoration-2 underline-offset-4 max-sm:self-center">
            {copy.about}
          </Link>
        </div>
      </section>
    </div>
  );
}
