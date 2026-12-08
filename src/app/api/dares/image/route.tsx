import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getGame } from "@/games/registry";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { CARD_SIZE, dareCardSvg } from "@/lib/dares/card";
import { dareCard } from "@/lib/dares/copy";
import { isDareId } from "@/lib/dares/dare";
import { findDare } from "@/server/dares";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const locale = url.searchParams.get("locale") === "en" ? "en" : DEFAULT_LOCALE;
  const dare = isDareId(id) ? await findDare(id) : null;
  const game = dare ? getGame(dare.game, locale) : null;
  const template = dare && game ? await readFile(join(process.cwd(), "public/og/dare", locale === "en" ? "en" : "", `${dare.game}.png`)).catch(() => null) : null;
  if (!dare || !game || !template) return Response.redirect(new URL(locale === "en" ? "/og/en/canal-404.png" : "/og/canal-404.png", url), 302);
  const card = Buffer.from(dareCardSvg(dareCard(dare, game, locale))).toString("base64");
  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%" }}>
        <img alt="" src={`data:image/png;base64,${template.toString("base64")}`} width={CARD_SIZE.width} height={CARD_SIZE.height} style={{ position: "absolute", left: 0, top: 0 }} />
        <img alt="" src={`data:image/svg+xml;base64,${card}`} width={CARD_SIZE.width} height={CARD_SIZE.height} style={{ position: "absolute", left: 0, top: 0 }} />
      </div>
    ),
    { ...CARD_SIZE, headers: { "Cache-Control": "public, max-age=600, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}
