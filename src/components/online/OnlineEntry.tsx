"use client";

import dynamic from "next/dynamic";
import { GameHeader } from "@/components/game-shell/GameHeader";
import { LoadingScreen, pickTip } from "@/components/game-shell/LoadingScreen";
import { useSidewaysRail } from "@/components/game-shell/useSidewaysRail";
import { getGame } from "@/games/registry";
import { useLocale, useLocalPathname } from "@/i18n/client";

function OnlineLoading() {
  const locale = useLocale();
  const slug = useLocalPathname().split("/")[2] ?? "";
  const game = getGame(slug, locale);
  const rail = useSidewaysRail(Boolean(game?.sidewaysRail));
  return (
    <div className={`on-dark flex h-dvh overflow-clip bg-plum-900 ${rail ? "flex-row" : "flex-col"}`} style={{ backgroundImage: "var(--dots-dark)", backgroundSize: "18px 18px" }}>
      {game ? <GameHeader game={game} rail={rail} onHelp={() => {}} helpDisabled /> : null}
      <div className="relative min-h-0 min-w-0 flex-1">
        <LoadingScreen progress={0.04} tip={pickTip(0, game?.tips, locale)} leaving={false} />
      </div>
    </div>
  );
}

const OnlineShell = dynamic(() => import("./OnlineShell").then((m) => m.OnlineShell), { ssr: false, loading: () => <OnlineLoading /> });

export function OnlineEntry({ slug }: { slug: string }) {
  return <OnlineShell slug={slug} />;
}
