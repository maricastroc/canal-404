import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OnlineEntry } from "@/components/online/OnlineEntry";
import { getGame } from "@/games/registry";
import { localized } from "@/i18n/copy";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/locales";
import { onlineHref } from "@/lib/online";
import { ogImage, pageMetadata } from "@/lib/site";

const META = localized({
  "pt-BR": { title: (game: string) => `${game} com amigos` },
  en: { title: (game: string) => `${game} with friends` },
});

type OnlineParams = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return [{ slug: "pajama-war" }];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: OnlineParams): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const game = getGame(slug, locale);
  if (!game) return {};
  return pageMetadata({
    title: META[locale].title(game.title),
    description: game.tagline,
    path: `/play/${game.slug}/online`,
    locale,
    canonical: `/games/${game.slug}`,
    image: ogImage(game.slug, `${game.title}: ${game.tagline}`, locale),
    index: false,
  });
}

export default async function OnlinePlayPage({ params }: OnlineParams) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const game = getGame(slug, lang);
  if (!game || game.status !== "available" || !onlineHref(slug)) notFound();
  return (
    <main id="content">
      <OnlineEntry slug={slug} />
    </main>
  );
}
