import type { MetadataRoute } from "next";
import { localized } from "@/i18n/copy";
import { isLocale, LOCALES, localePath } from "@/i18n/locales";
import { APP_NAME, THEME_COLOR } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const COPY = localized({
  "pt-BR": { description: "Os jogos do Canal 404 na tela do celular." },
  en: { description: "The Canal 404 games on your home screen." },
});

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/manifest.webmanifest">) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response(null, { status: 404 });
  const home = localePath(lang, "/");
  const manifest = {
    id: home,
    name: APP_NAME,
    short_name: APP_NAME,
    description: COPY[lang].description,
    lang,
    dir: "ltr",
    start_url: localePath(lang, "/?utm_source=app"),
    scope: "/",
    display: "standalone",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    categories: ["games", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  } satisfies MetadataRoute.Manifest;
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
}
