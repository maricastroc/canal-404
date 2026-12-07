"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { AddToHomeIcon, CloseIcon, EllipsisIcon, MenuDotsIcon, PageMenuIcon, PhoneIcon, ShareSheetIcon } from "@/components/art/Icons";
import { InkButton } from "@/components/ui/Primitives";
import { useLocalPathname, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import Link from "@/i18n/Link";
import { useSound } from "@/lib/audio/hooks";
import { useTouchScreen } from "@/lib/device";
import { chromeIntent, closeGuide, dismissInvite, installContext, markInviteShown, startInstall, useInstall, type InstallContext } from "@/lib/install";

const COPY = localized({
  "pt-BR": {
    menu: "Instalar o app",
    inviteTitle: "O Canal 404 na tela do celular",
    inviteText: "Abre direto, em tela cheia, sem procurar o link.",
    install: "Instalar",
    later: "Agora não",
    close: "Fechar",
    title: "Instalar o Canal 404",
    ready: "Toque em Instalar e confirme. O ícone aparece na tela inicial.",
    done: "Entendi",
    iosLead: "Quem instala é o próprio Safari, pelos botões da barra dele. Feche esta janela e:",
    ios: [
      "Na barra do Safari, toque em {page} (à esquerda do endereço) ou em {dots}, e depois em {share} Compartilhar. Se {share} já aparece na barra, toque direto nele.",
      "Role a lista e toque em {add} Adicionar à Tela de Início.",
      "Toque em Adicionar. O Canal 404 aparece na tela inicial.",
    ],
    iosNote: "No iPhone, o app guarda o progresso separado do Safari. Se você tem carteirinha do placar, use o código de recuperação para levar tudo junto.",
    iosNoteLink: "Ver carteirinha",
    android: ["Toque no menu {menu} do navegador.", "Escolha Instalar app ou Adicionar à tela inicial."],
    other: ["Procure Instalar ou Adicionar à tela inicial no menu do navegador."],
    inAppLead: "Você está no navegador de outro app. Para instalar, abra o Canal 404 no navegador do celular.",
    inAppIos: ["Toque em {dots} e escolha abrir no Safari.", "No Safari, toque em {page} ou {dots}, depois em {share} Compartilhar e em {add} Adicionar à Tela de Início."],
    openChrome: "Abrir no Chrome",
    inAppAndroid: "Se não abrir, toque em {menu} e escolha abrir no navegador.",
  },
  en: {
    menu: "Install the app",
    inviteTitle: "Canal 404 on your home screen",
    inviteText: "Opens straight away, full screen, no link to look for.",
    install: "Install",
    later: "Not now",
    close: "Close",
    title: "Install Canal 404",
    ready: "Tap Install and confirm. The icon shows up on your home screen.",
    done: "Got it",
    iosLead: "Safari does the installing, from its own bar. Close this window and:",
    ios: [
      "In Safari's bar, tap {page} (left of the address) or {dots}, then {share} Share. If {share} is already in the bar, tap it directly.",
      "Scroll the list and tap {add} Add to Home Screen.",
      "Tap Add. Canal 404 shows up on your home screen.",
    ],
    iosNote: "On iPhone, the app keeps its progress apart from Safari. If you have a scoreboard card, use its recovery code to bring everything along.",
    iosNoteLink: "See my card",
    android: ["Tap the browser menu {menu}.", "Choose Install app or Add to Home screen."],
    other: ["Look for Install or Add to Home screen in your browser menu."],
    inAppLead: "You're in another app's browser. To install, open Canal 404 in your phone's browser.",
    inAppIos: ["Tap {dots} and choose to open in Safari.", "In Safari, tap {page} or {dots}, then {share} Share and {add} Add to Home Screen."],
    openChrome: "Open in Chrome",
    inAppAndroid: "If it doesn't open, tap {menu} and choose to open in the browser.",
  },
});

const STEP_ICONS = { share: ShareSheetIcon, dots: EllipsisIcon, menu: MenuDotsIcon, add: AddToHomeIcon, page: PageMenuIcon } as const;

function withIcons(text: string): ReactNode[] {
  return text.split(/(\{[a-z]+\})/).map((part, i) => {
    const Icon = STEP_ICONS[part.slice(1, -1) as keyof typeof STEP_ICONS];
    if (!part.startsWith("{") || !Icon) return part;
    return (
      <span key={i} className="mx-0.5 inline-grid size-7 place-items-center rounded-md border-2 border-ink bg-cream align-middle">
        <Icon className="size-4 text-ink" />
      </span>
    );
  });
}

function Steps({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="mt-4 grid gap-3">
      {steps.map((step, i) => (
        <li key={step} className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun font-display text-lg leading-none text-ink">{i + 1}</span>
          <span className="copy pt-0.5 text-ink">{withIcons(step)}</span>
        </li>
      ))}
    </ol>
  );
}

function GuideBody({ context, onDone }: { context: InstallContext; onDone: () => void }) {
  const copy = COPY[useLocale()];
  if (context.inApp && context.platform === "android") {
    return (
      <>
        <p className="copy mt-3 text-ink-soft">{copy.inAppLead}</p>
        <a href={chromeIntent()} className="press mt-4 flex min-h-12 items-center justify-center gap-2 border-[3px] border-ink bg-sun px-5 py-2 font-display text-lg uppercase tracking-wide text-ink shadow-[var(--shadow-ink)] wobbly-sm">
          {copy.openChrome}
        </a>
        <p className="copy-sm mt-3 text-ink-soft">{withIcons(copy.inAppAndroid)}</p>
      </>
    );
  }
  if (context.inApp) {
    return (
      <>
        <p className="copy mt-3 text-ink-soft">{copy.inAppLead}</p>
        <Steps steps={context.platform === "ios" ? copy.inAppIos : copy.android} />
      </>
    );
  }
  if (context.platform === "ios") {
    return (
      <>
        <p className="copy mt-3 text-ink-soft">{copy.iosLead}</p>
        <Steps steps={copy.ios} />
        <p className="copy-sm mt-4 rounded-lg border-2 border-dashed border-ink/30 px-3 py-2 text-ink-soft">
          {copy.iosNote}{" "}
          <Link href="/extras#membership" onClick={onDone} className="font-bold text-ink underline decoration-2 underline-offset-2">
            {copy.iosNoteLink}
          </Link>
        </p>
      </>
    );
  }
  return <Steps steps={context.platform === "android" ? copy.android : copy.other} />;
}

export function InstallGuide() {
  const copy = COPY[useLocale()];
  const { guide, canPrompt } = useInstall();
  const { play } = useSound();
  const dialog = useRef<HTMLDialogElement>(null);
  const open = guide !== null;

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  const done = () => {
    play("click");
    closeGuide();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="install-guide-title"
      onClose={closeGuide}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeGuide();
      }}
      className="paper m-auto w-[min(26rem,calc(100vw-1.5rem))] max-h-[calc(100svh-2rem)] overflow-y-auto border-[3px] border-ink p-5 text-ink shadow-[var(--shadow-ink-lg)] wobbly backdrop:bg-plum-950/75"
    >
      {open ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <h2 id="install-guide-title" className="text-balance font-display text-[1.7rem] uppercase leading-none tracking-wide text-ink">
              {copy.title}
            </h2>
            <button type="button" onClick={done} aria-label={copy.close} className="press -mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-cream">
              <CloseIcon className="size-5" />
            </button>
          </div>
          {canPrompt ? (
            <>
              <p className="copy mt-3 text-ink-soft">{copy.ready}</p>
              <InkButton
                onClick={() => {
                  play("click");
                  void startInstall(guide);
                }}
                className="mt-5 w-full"
              >
                {copy.install}
              </InkButton>
            </>
          ) : (
            <>
              <GuideBody context={installContext()} onDone={closeGuide} />
              <InkButton tone="cream" onClick={done} className="mt-5 w-full">
                {copy.done}
              </InkButton>
            </>
          )}
        </>
      ) : null}
    </dialog>
  );
}

export function InstallInvite({ hidden }: { hidden: boolean }) {
  const copy = COPY[useLocale()];
  const { invite } = useInstall();
  const touch = useTouchScreen();
  const inRoom = useLocalPathname() === "/";
  const { play } = useSound();
  const show = invite && touch && !hidden;
  useEffect(() => {
    if (show) markInviteShown();
  }, [show]);
  return (
    <AnimatePresence>
      {show ? (
        <motion.aside
          key="install-invite"
          aria-labelledby="install-invite-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 1.2, type: "spring", stiffness: 380, damping: 28 } }}
          exit={{ opacity: 0, y: 24 }}
          className={`paper fixed inset-x-3 z-[76] mx-auto max-w-md border-[3px] border-ink p-3 shadow-[var(--shadow-ink-lg)] wobbly ${
            inRoom ? "bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.25rem)] flat:bottom-[max(0.75rem,env(safe-area-inset-bottom))] xl:bottom-[max(0.75rem,env(safe-area-inset-bottom))]" : "bottom-[max(0.75rem,env(safe-area-inset-bottom))]"
          }`}
        >
          <div className="flex items-start gap-3">
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-mint">
              <PhoneIcon className="size-7 text-ink" />
            </span>
            <div className="min-w-0 flex-1">
              <p id="install-invite-title" className="text-balance font-display text-lg uppercase leading-tight tracking-wide text-ink">
                {copy.inviteTitle}
              </p>
              <p className="copy-sm mt-0.5 text-ink-soft">{copy.inviteText}</p>
            </div>
            <button
              type="button"
              aria-label={copy.close}
              onClick={() => {
                play("click");
                dismissInvite();
              }}
              className="press -mr-1 -mt-1 grid size-9 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-cream"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <InkButton
              tone="cream"
              size="sm"
              onClick={() => {
                play("click");
                dismissInvite();
              }}
            >
              {copy.later}
            </InkButton>
            <InkButton
              size="sm"
              onClick={() => {
                play("click");
                void startInstall("invite");
              }}
            >
              {copy.install}
            </InkButton>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}

export function InstallMenuItem({ onPick, className = "" }: { onPick: () => void; className?: string }) {
  const copy = COPY[useLocale()];
  const { installed } = useInstall();
  const { play } = useSound();
  if (installed) return null;
  return (
    <button
      type="button"
      onClick={() => {
        play("click");
        onPick();
        void startInstall("menu");
      }}
      className={`press flex min-h-14 w-full items-center gap-3 border-[3px] border-ink bg-cream py-1.5 pl-2 pr-4 text-left font-display text-lg uppercase tracking-wide text-ink shadow-[var(--shadow-ink)] wobbly-sm ${className}`}
    >
      <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-mint">
        <PhoneIcon className="size-8" />
      </span>
      {copy.menu}
    </button>
  );
}
