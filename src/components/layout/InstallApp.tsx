"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { AddToHomeIcon, CloseIcon, EllipsisIcon, HamburgerIcon, MenuDotsIcon, PageMenuIcon, PhoneIcon, ShareSheetIcon } from "@/components/art/Icons";
import { InkButton } from "@/components/ui/Primitives";
import { useLocalPathname, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import Link from "@/i18n/Link";
import { useSound } from "@/lib/audio/hooks";
import { useTouchScreen } from "@/lib/device";
import { chromeIntent, closeGuide, dismissInvite, installContext, markInviteShown, startInstall, useInstall, type InstallContext } from "@/lib/install";

type Guide = { lead: string; steps: readonly string[]; hint?: string };

type GuideCopy = {
  ios: Record<"safari" | "chrome" | "other", Guide>;
  android: Record<"chrome" | "samsung" | "other", Guide>;
  other: Guide;
};

const COPY = localized<
  {
    menu: string;
    inviteTitle: string;
    inviteText: string;
    install: string;
    later: string;
    close: string;
    title: string;
    ready: string;
    done: string;
    iosNote: string;
    iosNoteLink: string;
    inAppLead: string;
    inAppIos: readonly string[];
    inAppOther: readonly string[];
    openChrome: string;
    inAppAndroid: string;
  } & GuideCopy
>({
  "pt-BR": {
    menu: "Instalar o app",
    inviteTitle: "O Canal 404 na tela do celular",
    inviteText: "Abre direto, em tela cheia, sem procurar o link.",
    install: "Instalar",
    later: "Agora não",
    close: "Fechar",
    title: "Instalar o Canal 404",
    ready: "Tudo pronto. Toque em Instalar e confirme: o Canal 404 vai aparecer na sua tela inicial, como qualquer outro app.",
    done: "Entendi",
    ios: {
      safari: {
        lead: "Quem faz a instalação é o próprio Safari, então primeiro feche esta janela. Depois é só seguir:",
        steps: [
          "Lá embaixo, na barra do Safari, toque no botão {page}, ao lado do endereço do site.",
          "No menu que abrir, toque em {share} Compartilhar.",
          "Desça a lista e toque em {add} Adicionar à Tela de Início.",
          "Toque em Adicionar, no canto de cima. Pronto: o Canal 404 aparece na sua tela inicial.",
        ],
        hint: "Não achou o botão {page}? Em alguns iPhones, o {share} Compartilhar fica direto na barra ou dentro do botão {dots}. Toque nele e continue a partir do passo 3.",
      },
      chrome: {
        lead: "Quem faz a instalação é o próprio Chrome, então primeiro feche esta janela. Depois é só seguir:",
        steps: [
          "Na barra de endereço do Chrome, toque no botão {share} Compartilhar.",
          "Desça a lista e toque em {add} Adicionar à Tela de Início.",
          "Toque em Adicionar, no canto de cima. Pronto: o Canal 404 aparece na sua tela inicial.",
        ],
        hint: "Não achou o {share}? Toque no botão {dots} do Chrome e procure Compartilhar lá dentro.",
      },
      other: {
        lead: "Quem faz a instalação é o próprio navegador, então primeiro feche esta janela. Depois é só seguir:",
        steps: [
          "Abra o menu do navegador e toque em {share} Compartilhar.",
          "Desça a lista e toque em {add} Adicionar à Tela de Início.",
          "Toque em Adicionar. Pronto: o Canal 404 aparece na sua tela inicial.",
        ],
      },
    },
    android: {
      chrome: {
        lead: "Quem faz a instalação é o próprio Chrome, então primeiro feche esta janela. Depois é só seguir:",
        steps: [
          "No canto de cima do Chrome, toque nos três pontinhos {menu}.",
          "Toque em Instalar app. Se essa opção não aparecer, procure Adicionar à tela inicial.",
          "Confirme em Instalar. Pronto: o Canal 404 aparece na sua tela inicial.",
        ],
      },
      samsung: {
        lead: "Quem faz a instalação é o próprio Samsung Internet, então primeiro feche esta janela. Depois é só seguir:",
        steps: [
          "Na barra de baixo do Samsung Internet, toque no menu {list}.",
          "Toque em Adicionar página a e escolha Tela inicial.",
          "Confirme em Adicionar. Pronto: o Canal 404 aparece na sua tela inicial.",
        ],
      },
      other: {
        lead: "Quem faz a instalação é o próprio navegador, então primeiro feche esta janela. Depois é só seguir:",
        steps: [
          "Abra o menu do navegador.",
          "Procure a opção Instalar ou Adicionar à tela inicial.",
          "Confirme. Pronto: o Canal 404 aparece na sua tela inicial.",
        ],
      },
    },
    other: {
      lead: "Quem faz a instalação é o próprio navegador.",
      steps: ["Abra o menu do navegador e procure a opção Instalar ou Adicionar à tela inicial."],
    },
    iosNote: "Um detalhe do iPhone: o app instalado começa do zero, porque guarda o progresso separado do navegador. Se você tem carteirinha do placar, dá para levar tudo com o código de recuperação.",
    iosNoteLink: "Ver minha carteirinha",
    inAppLead: "Você abriu o Canal 404 por dentro de outro app, como o LinkedIn ou o Instagram, e por ali não dá para instalar. Primeiro abra o site no navegador do celular:",
    inAppIos: [
      "Toque no botão {dots} do app, no canto da tela, e escolha abrir no navegador.",
      "Com o site aberto no Safari, toque no menu do Canal 404 ({list}, no canto de cima) e em Instalar o app de novo. Os próximos passos aparecem lá.",
    ],
    inAppOther: [
      "Abra o menu do app e escolha abrir no navegador.",
      "Com o site aberto no navegador, toque no menu do Canal 404 ({list}, no canto de cima) e em Instalar o app de novo.",
    ],
    openChrome: "Abrir no Chrome",
    inAppAndroid: "Se nada acontecer, toque nos três pontinhos {menu} do app e escolha abrir no navegador. Lá, é só tocar em Instalar o app de novo.",
  },
  en: {
    menu: "Install the app",
    inviteTitle: "Canal 404 on your home screen",
    inviteText: "Opens straight away, full screen, no link to look for.",
    install: "Install",
    later: "Not now",
    close: "Close",
    title: "Install Canal 404",
    ready: "All set. Tap Install and confirm: Canal 404 will show up on your home screen like any other app.",
    done: "Got it",
    ios: {
      safari: {
        lead: "Safari does the installing itself, so close this window first. Then just follow along:",
        steps: [
          "At the bottom, in Safari's bar, tap the {page} button next to the site address.",
          "In the menu that opens, tap {share} Share.",
          "Scroll down the list and tap {add} Add to Home Screen.",
          "Tap Add at the top. That's it: Canal 404 shows up on your home screen.",
        ],
        hint: "Can't find the {page} button? On some iPhones, {share} Share sits right in the bar or inside the {dots} button. Tap it and pick up from step 3.",
      },
      chrome: {
        lead: "Chrome does the installing itself, so close this window first. Then just follow along:",
        steps: [
          "In Chrome's address bar, tap the {share} Share button.",
          "Scroll down the list and tap {add} Add to Home Screen.",
          "Tap Add at the top. That's it: Canal 404 shows up on your home screen.",
        ],
        hint: "Can't find {share}? Tap Chrome's {dots} button and look for Share inside.",
      },
      other: {
        lead: "Your browser does the installing itself, so close this window first. Then just follow along:",
        steps: [
          "Open your browser's menu and tap {share} Share.",
          "Scroll down the list and tap {add} Add to Home Screen.",
          "Tap Add. That's it: Canal 404 shows up on your home screen.",
        ],
      },
    },
    android: {
      chrome: {
        lead: "Chrome does the installing itself, so close this window first. Then just follow along:",
        steps: [
          "At the top of Chrome, tap the three dots {menu}.",
          "Tap Install app. If it isn't there, look for Add to Home screen.",
          "Confirm with Install. That's it: Canal 404 shows up on your home screen.",
        ],
      },
      samsung: {
        lead: "Samsung Internet does the installing itself, so close this window first. Then just follow along:",
        steps: [
          "In Samsung Internet's bottom bar, tap the menu {list}.",
          "Tap Add page to and choose Home screen.",
          "Confirm with Add. That's it: Canal 404 shows up on your home screen.",
        ],
      },
      other: {
        lead: "Your browser does the installing itself, so close this window first. Then just follow along:",
        steps: ["Open your browser's menu.", "Look for Install or Add to Home screen.", "Confirm. That's it: Canal 404 shows up on your home screen."],
      },
    },
    other: {
      lead: "Your browser does the installing itself.",
      steps: ["Open the browser menu and look for Install or Add to Home screen."],
    },
    iosNote: "One thing about iPhone: the installed app starts from zero, because it keeps its progress apart from the browser. If you have a scoreboard card, you can bring everything along with the recovery code.",
    iosNoteLink: "See my card",
    inAppLead: "You opened Canal 404 inside another app, like LinkedIn or Instagram, and you can't install from there. First open the site in your phone's browser:",
    inAppIos: [
      "Tap the app's {dots} button in the corner and choose to open in the browser.",
      "With the site open in Safari, tap the Canal 404 menu ({list} at the top) and then Install the app again. The next steps show up there.",
    ],
    inAppOther: [
      "Open the app's menu and choose to open in the browser.",
      "With the site open in the browser, tap the Canal 404 menu ({list} at the top) and then Install the app again.",
    ],
    openChrome: "Open in Chrome",
    inAppAndroid: "If nothing happens, tap the app's three dots {menu} and choose to open in the browser. There, just tap Install the app again.",
  },
});

const STEP_ICONS = { share: ShareSheetIcon, dots: EllipsisIcon, menu: MenuDotsIcon, add: AddToHomeIcon, page: PageMenuIcon, list: HamburgerIcon } as const;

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

function pickGuide(copy: GuideCopy, context: InstallContext): Guide {
  if (context.platform === "ios") return copy.ios[context.browser === "safari" || context.browser === "chrome" ? context.browser : "other"];
  if (context.platform === "android") return copy.android[context.browser === "chrome" || context.browser === "samsung" ? context.browser : "other"];
  return copy.other;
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
        <Steps steps={context.platform === "ios" ? copy.inAppIos : copy.inAppOther} />
      </>
    );
  }
  const guide = pickGuide(copy, context);
  return (
    <>
      <p className="copy mt-3 text-ink-soft">{guide.lead}</p>
      <Steps steps={guide.steps} />
      {guide.hint ? <p className="copy-sm mt-3 text-ink-soft">{withIcons(guide.hint)}</p> : null}
      {context.platform === "ios" ? (
        <p className="copy-sm mt-4 rounded-lg border-2 border-dashed border-ink/30 px-3 py-2 text-ink-soft">
          {copy.iosNote}{" "}
          <Link href="/extras#membership" onClick={onDone} className="font-bold text-ink underline decoration-2 underline-offset-2">
            {copy.iosNoteLink}
          </Link>
        </p>
      ) : null}
    </>
  );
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
