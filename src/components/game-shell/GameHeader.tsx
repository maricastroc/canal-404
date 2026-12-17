"use client";

import type { ReactNode } from "react";
import Link from "@/i18n/Link";
import { ArrowLeftIcon, QuestionIcon } from "@/components/art/Icons";
import { SoundToggle } from "@/components/layout/SoundToggle";
import type { GameMeta } from "@/games/registry";
import { useCopy } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { useSound } from "@/lib/audio/hooks";
import { HeaderToast, useHeaderToast } from "./HeaderToast";

const COPY = localized({
  "pt-BR": { back: "Voltar", howTo: "Como jogar" },
  en: { back: "Back", howTo: "How to play" },
});

export function GameHeader({
  game,
  rail,
  onHelp,
  helpDisabled,
  before,
  after,
}: {
  game: GameMeta;
  rail: boolean;
  onHelp: () => void;
  helpDisabled: boolean;
  before?: ReactNode;
  after?: ReactNode;
}) {
  const copy = useCopy(COPY);
  const { play } = useSound();
  const headerToast = useHeaderToast();
  return (
    <header className={`${rail ? "flex w-auto shrink-0 flex-col items-center gap-2 overflow-y-auto border-r-[3px] border-ink bg-plum-800 py-2 pr-2 pl-[max(0.5rem,env(safe-area-inset-left))] [&>*]:!ml-0" : "flex h-14 shrink-0 items-center gap-1.5 border-b-[3px] border-ink bg-plum-800 safe-inline [--pad-inline:0.5rem] max-[359px]:gap-1 max-[359px]:[--pad-inline:0.375rem] sm:gap-3 sm:[--pad-inline:1rem]"} [&_.press]:relative [&_.press]:after:absolute [&_.press]:after:-inset-[5px] [&_.press]:after:content-['']`}>
      <Link
        href={`/games/${game.slug}`}
        onClick={() => play("back")}
        className={`press flex min-h-10 items-center gap-1.5 rounded-lg border-[3px] border-ink bg-cream font-display text-sm uppercase tracking-wide text-ink shadow-[var(--shadow-ink-sm)] ${rail ? "size-10 shrink-0 justify-center px-0" : "px-2.5"}`}
      >
        <ArrowLeftIcon className="size-4" />
        <span className={rail ? "sr-only" : "max-sm:sr-only"}>{copy.back}</span>
      </Link>
      <div className={rail ? "hidden" : "relative min-w-0 flex-1 self-stretch sm:flex-initial sm:self-auto"}>
        <p className={`line-clamp-2 flex h-full items-center font-display text-[15px] uppercase leading-[1.05] text-sun max-[359px]:text-[13px] sm:line-clamp-1 sm:block sm:h-auto sm:text-2xl sm:leading-normal sm:tracking-wide ${headerToast ? "max-lg:invisible" : ""}`}>
          {game.shortTitle ? (
            <>
              <span className="max-[419px]:hidden">{game.title}</span>
              <span className="hidden max-[419px]:inline max-[339px]:hidden">{game.shortTitle}</span>
            </>
          ) : (
            game.title
          )}
        </p>
        <HeaderToast />
      </div>
      {before}
      <button
        type="button"
        onClick={onHelp}
        disabled={helpDisabled}
        aria-label={copy.howTo}
        className={`press grid size-10 place-items-center rounded-lg border-[3px] border-ink bg-cream shadow-[var(--shadow-ink-sm)] disabled:opacity-40 ${game.album ? "" : game.headerScore ? "ml-auto sm:ml-0" : "ml-auto"} ${game.leanPhoneHeader ? "max-sm:hidden" : ""}`}
      >
        <QuestionIcon className="size-6" />
      </button>
      {after}
      <SoundToggle compact square />
    </header>
  );
}
