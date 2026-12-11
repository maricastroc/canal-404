import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AppProviders } from "@/components/layout/AppProviders";
import { PLAYABLE } from "@/games/registry";
import { localized } from "@/i18n/copy";
import { DEFAULT_LOCALE, isLocale, LOCALES } from "@/i18n/locales";
import { APP_NAME, SITE_NAME, SITE_TITLE, SITE_URL, THEME_COLOR, manifestPath, pageMetadata } from "@/lib/site";
import { FONT_CLASSES } from "../fonts";
import "../globals.css";

const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC ?? "https://cloud.umami.is/script.js";

const KEEP_CHANNEL = `window.umamiBeforeSend=function(type,payload){
function keep(value){
if(typeof value!=="string"||value.indexOf("?")<0)return value;
try{
var url=new URL(value,location.origin);
var channel=url.searchParams.get("utm_source");
url.search=channel&&/^[a-z0-9-]{1,24}$/.test(channel)?"utm_source="+channel:"";
return /^[a-z][a-z0-9+.-]*:/i.test(value)?url.href:url.pathname+url.search+url.hash;
}catch(error){return value.split("?")[0]}
}
if(payload&&typeof payload==="object"){payload.url=keep(payload.url);payload.referrer=keep(payload.referrer)}
return payload;
};`;

const COPY = localized({
  "pt-BR": {
    description: "O canal saiu do ar, mas o portal de jogos continua funcionando. Explore a sala de transmissão, descubra segredos e jogue os jogos do canal.",
    skip: "Pular para o conteúdo",
  },
  en: {
    description: `The TV channel went off the air, but its games live on. Explore the broadcast room, discover secrets and play ${PLAYABLE.length} free browser games.`,
    skip: "Skip to content",
  },
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    ...pageMetadata({ description: COPY[lang].description, path: "/", locale: lang }),
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_TITLE[lang], template: `%s · ${SITE_NAME}` },
    applicationName: SITE_NAME,
    manifest: manifestPath(lang),
    appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black" },
  };
}

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang: param } = await params;
  const lang = isLocale(param) ? param : DEFAULT_LOCALE;
  return (
    <html lang={lang} className={FONT_CLASSES} data-scroll-behavior="smooth">
      <body className="min-h-svh">
        <a
          href="#content"
          className="sr-only-focusable left-4 top-4 z-[100] rounded-xl border-[3px] border-ink bg-sun px-4 py-2 font-display text-lg text-ink shadow-[var(--shadow-ink)]"
        >
          {COPY[lang].skip}
        </a>
        <AppProviders locale={lang}>{children}</AppProviders>
        {UMAMI_ID && <script dangerouslySetInnerHTML={{ __html: KEEP_CHANNEL }} />}
        {UMAMI_ID && <Script src={UMAMI_SRC} crossOrigin="anonymous" data-website-id={UMAMI_ID} data-do-not-track="true" data-before-send="umamiBeforeSend" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
