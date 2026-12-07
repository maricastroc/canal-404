"use client";

import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  AddToHomeIcon,
  CardIcon,
  ChevronRightIcon,
  CloseIcon,
  EllipsisIcon,
  HamburgerIcon,
  MenuDotsIcon,
  PageMenuIcon,
  PhoneIcon,
  PlusIcon,
  ShareSheetIcon,
} from "@/components/art/Icons";
import { InkButton, InkLink } from "@/components/ui/Primitives";
import { useLocalPathname, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import Link from "@/i18n/Link";
import { useSound } from "@/lib/audio/hooks";
import { useTouchScreen } from "@/lib/device";
import {
  chromeIntent,
  closeGuide,
  dismissInvite,
  installContext,
  markInviteShown,
  requestRecover,
  startFresh,
  startInstall,
  useInstall,
  type InstallContext,
} from "@/lib/install";
import { useProgress } from "@/lib/progress/hooks";

type IconKey = "share" | "dots" | "menu" | "add" | "page" | "list" | "plus";

type Step = { text: string; icon?: IconKey };

type Hint = { title: string; text: string };

type Guide = { steps: readonly Step[]; hint?: Hint };

type GuideCopy = {
  ios: Record<"safari" | "chrome" | "other", Guide>;
  android: Record<"chrome" | "samsung" | "other", Guide>;
  other: Guide;
};

type Copy = GuideCopy & {
  menu: string;
  inviteTitle: string;
  inviteText: string;
  install: string;
  later: string;
  close: string;
  title: string;
  intro: string;
  follow: string;
  ready: string;
  done: string;
  outro: string;
  iosNote: string;
  iosNoteLink: string;
  inAppLead: string;
  inAppIos: readonly Step[];
  inAppOther: readonly Step[];
  openChrome: string;
  inAppAndroid: string;
  restoreTitle: string;
  restoreText: string;
  restore: string;
  fresh: string;
};

const COPY = localized<Copy>({
  "pt-BR": {
    menu: "Instalar o app",
    inviteTitle: "O Canal 404 na tela do celular",
    inviteText: "Abre direto, em tela cheia, sem procurar o link.",
    install: "Instalar",
    later: "Agora não",
    close: "Fechar",
    title: "Instalar o Canal 404",
    intro: "Tenha o Canal 404 na tela inicial do seu celular e acesse seus jogos favoritos sem precisar digitar o endereço do site!",
    follow: "Feche esta janela e siga os passos abaixo:",
    ready: "Toque em **Instalar** e confirme. Prontinho!",
    done: "Beleza!",
    outro: "Seus jogos favoritos, a um toque de distância!",
    ios: {
      safari: {
        steps: [
          { text: "Na barra do Safari, toque no ícone de menu.", icon: "page" },
          { text: "Toque em **Compartilhar**.", icon: "share" },
          { text: "Role a lista e selecione **Adicionar à Tela de Início**.", icon: "add" },
          { text: "Toque em **Adicionar**. Prontinho!" },
        ],
        hint: { title: "Não encontrou o menu?", text: "O botão **Compartilhar** também pode aparecer direto na barra do Safari ou no menu de três pontinhos." },
      },
      chrome: {
        steps: [
          { text: "Na barra de endereço do Chrome, toque em **Compartilhar**.", icon: "share" },
          { text: "Role a lista e selecione **Adicionar à Tela de Início**.", icon: "add" },
          { text: "Toque em **Adicionar**. Prontinho!" },
        ],
        hint: { title: "Não encontrou o Compartilhar?", text: "Ele também fica no menu de três pontinhos do Chrome." },
      },
      other: {
        steps: [
          { text: "Abra o menu do navegador e toque em **Compartilhar**.", icon: "share" },
          { text: "Role a lista e selecione **Adicionar à Tela de Início**.", icon: "add" },
          { text: "Toque em **Adicionar**. Prontinho!" },
        ],
      },
    },
    android: {
      chrome: {
        steps: [
          { text: "Toque no menu do Chrome.", icon: "menu" },
          { text: "Selecione **Instalar app** ou **Adicionar à tela inicial**." },
          { text: "Toque em **Instalar**. Prontinho!" },
        ],
      },
      samsung: {
        steps: [
          { text: "Toque no menu do navegador.", icon: "list" },
          { text: "Selecione **Adicionar página a** e depois **Tela inicial**.", icon: "plus" },
          { text: "Toque em **Adicionar**. Prontinho!" },
        ],
      },
      other: {
        steps: [
          { text: "Toque no menu do navegador.", icon: "menu" },
          { text: "Selecione **Instalar app** ou **Adicionar à tela inicial**." },
          { text: "Confirme a instalação. Prontinho!" },
        ],
      },
    },
    other: {
      steps: [{ text: "Abra o menu do navegador e procure **Instalar** ou **Adicionar à tela inicial**." }],
    },
    iosNote: "Já jogou pelo navegador? O progresso não passa para o app sozinho, mas você pode levá-lo com o código de recuperação da sua carteirinha.",
    iosNoteLink: "Ver minha carteirinha",
    inAppLead: "Por dentro do LinkedIn, do Instagram e de outros apps não dá para instalar. Primeiro, abra o Canal 404 no navegador:",
    inAppIos: [
      { text: "Toque no menu do app.", icon: "dots" },
      { text: "Escolha **Abrir no navegador** (em alguns apps, **Abrir no Safari**)." },
      { text: "No navegador, toque no menu do Canal 404 e em **Instalar o app**.", icon: "list" },
    ],
    inAppOther: [
      { text: "Toque no menu do app.", icon: "dots" },
      { text: "Escolha **Abrir no navegador**." },
      { text: "No navegador, toque no menu do Canal 404 e em **Instalar o app**.", icon: "list" },
    ],
    openChrome: "Abrir no Chrome",
    inAppAndroid: "Não abriu? Toque no menu do app, escolha **Abrir no navegador** e depois toque em **Instalar o app** de novo.",
    restoreTitle: "Já jogou o Canal 404 antes?",
    restoreText: "Se você tem carteirinha do placar, dá para trazer seu progresso para cá com o código de recuperação.",
    restore: "Recuperar meu progresso",
    fresh: "Começar do zero",
  },
  en: {
    menu: "Install the app",
    inviteTitle: "Canal 404 on your home screen",
    inviteText: "Opens straight away, full screen, no link to look for.",
    install: "Install",
    later: "Not now",
    close: "Close",
    title: "Install Canal 404",
    intro: "Keep Canal 404 on your phone's home screen and jump into your favorite games without typing the site address!",
    follow: "Close this window, then follow along:",
    ready: "Tap **Install** and confirm. All set!",
    done: "Got it!",
    outro: "Your favorite games, one tap away!",
    ios: {
      safari: {
        steps: [
          { text: "In Safari's bar, tap the menu icon.", icon: "page" },
          { text: "Tap **Share**.", icon: "share" },
          { text: "Scroll down and select **Add to Home Screen**.", icon: "add" },
          { text: "Tap **Add**. All set!" },
        ],
        hint: { title: "Can't find the menu?", text: "The **Share** button may also show up right in Safari's bar or in the three-dot menu." },
      },
      chrome: {
        steps: [
          { text: "In Chrome's address bar, tap **Share**.", icon: "share" },
          { text: "Scroll down and select **Add to Home Screen**.", icon: "add" },
          { text: "Tap **Add**. All set!" },
        ],
        hint: { title: "Can't find Share?", text: "It's also in Chrome's three-dot menu." },
      },
      other: {
        steps: [
          { text: "Open the browser menu and tap **Share**.", icon: "share" },
          { text: "Scroll down and select **Add to Home Screen**.", icon: "add" },
          { text: "Tap **Add**. All set!" },
        ],
      },
    },
    android: {
      chrome: {
        steps: [
          { text: "Tap Chrome's menu.", icon: "menu" },
          { text: "Select **Install app** or **Add to Home screen**." },
          { text: "Tap **Install**. All set!" },
        ],
      },
      samsung: {
        steps: [
          { text: "Tap the browser menu.", icon: "list" },
          { text: "Select **Add page to**, then **Home screen**.", icon: "plus" },
          { text: "Tap **Add**. All set!" },
        ],
      },
      other: {
        steps: [
          { text: "Tap the browser menu.", icon: "menu" },
          { text: "Select **Install app** or **Add to Home screen**." },
          { text: "Confirm the install. All set!" },
        ],
      },
    },
    other: {
      steps: [{ text: "Open the browser menu and look for **Install** or **Add to Home screen**." }],
    },
    iosNote: "Played in the browser before? Your progress won't move over on its own, but your card's recovery code brings it along.",
    iosNoteLink: "See my card",
    inAppLead: "You can't install from inside LinkedIn, Instagram or other apps. First, open Canal 404 in your browser:",
    inAppIos: [
      { text: "Tap the app's menu.", icon: "dots" },
      { text: "Choose **Open in browser** (in some apps, **Open in Safari**)." },
      { text: "In the browser, tap the Canal 404 menu and then **Install the app**.", icon: "list" },
    ],
    inAppOther: [
      { text: "Tap the app's menu.", icon: "dots" },
      { text: "Choose **Open in browser**." },
      { text: "In the browser, tap the Canal 404 menu and then **Install the app**.", icon: "list" },
    ],
    openChrome: "Open in Chrome",
    inAppAndroid: "Didn't open? Tap the app's menu, choose **Open in browser** and then tap **Install the app** again.",
    restoreTitle: "Played Canal 404 before?",
    restoreText: "If you have a scoreboard card, you can bring your progress here with your recovery code.",
    restore: "Recover my progress",
    fresh: "Start fresh",
  },
});

const STEP_ICONS: Record<IconKey, ComponentType<{ className?: string }>> = {
  share: ShareSheetIcon,
  dots: EllipsisIcon,
  menu: MenuDotsIcon,
  add: AddToHomeIcon,
  page: PageMenuIcon,
  list: HamburgerIcon,
  plus: PlusIcon,
};

function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-extrabold text-ink">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="mt-3 grid gap-2">
      {steps.map((step, i) => {
        const Icon = step.icon ? STEP_ICONS[step.icon] : null;
        return (
          <li key={step.text} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun font-display text-lg leading-none text-ink">{i + 1}</span>
            <span className="copy min-w-0 flex-1 text-pretty text-ink-soft">
              <Rich text={step.text} />
            </span>
            {Icon ? (
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-cream shadow-[var(--shadow-ink-sm)]">
                <Icon className="size-5 text-ink" />
              </span>
            ) : null}
          </li>
        );
      })}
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
  if (context.inApp) {
    return (
      <>
        <p className="copy mt-3 font-bold text-ink">{copy.inAppLead}</p>
        {context.platform === "android" ? (
          <>
            <a
              href={chromeIntent()}
              className="press mt-4 flex min-h-12 items-center justify-center gap-2 border-[3px] border-ink bg-sun px-5 py-2 font-display text-lg uppercase tracking-wide text-ink shadow-[var(--shadow-ink)] wobbly-sm"
            >
              {copy.openChrome}
            </a>
            <p className="copy-sm mt-3 text-ink-soft">
              <Rich text={copy.inAppAndroid} />
            </p>
          </>
        ) : (
          <StepList steps={context.platform === "ios" ? copy.inAppIos : copy.inAppOther} />
        )}
      </>
    );
  }
  const guide = pickGuide(copy, context);
  return (
    <>
      <p className="copy mt-3 font-bold text-ink">{copy.follow}</p>
      <StepList steps={guide.steps} />
      {guide.hint ? (
        <details className="group mt-3">
          <summary className="copy-sm inline-flex cursor-pointer list-none items-center gap-1 font-bold text-ink underline decoration-2 underline-offset-4 [&::-webkit-details-marker]:hidden">
            <ChevronRightIcon className="size-4 transition-transform group-open:rotate-90" />
            {guide.hint.title}
          </summary>
          <p className="copy-sm mt-1 pl-5 text-ink-soft">
            <Rich text={guide.hint.text} />
          </p>
        </details>
      ) : null}
      {context.platform === "ios" ? (
        <p className="copy-sm mt-3 rounded-lg border-2 border-dashed border-ink/30 px-3 py-2 text-ink-soft">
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
      className="paper m-auto max-h-[calc(100dvh-1.5rem)] w-[min(26rem,calc(100vw-1.5rem))] overflow-hidden border-[3px] border-ink p-0 text-ink shadow-[var(--shadow-ink-lg)] wobbly backdrop:bg-plum-950/75 open:flex open:flex-col"
    >
      {open ? (
        <>
          <div className="flex items-center justify-between gap-3 px-5 pt-4">
            <h2 id="install-guide-title" className="text-balance font-display text-[1.4rem] uppercase leading-none tracking-wide text-ink">
              {copy.title}
            </h2>
            <button type="button" onClick={done} aria-label={copy.close} className="press -mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-cream">
              <CloseIcon className="size-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-1">
            <p className="copy mt-2 text-pretty text-ink-soft">{copy.intro}</p>
            {canPrompt ? (
              <p className="copy mt-3 font-bold text-ink">
                <Rich text={copy.ready} />
              </p>
            ) : (
              <GuideBody context={installContext()} onDone={closeGuide} />
            )}
          </div>
          <div className="px-5 pb-4 pt-3">
            <p className="mb-2 text-center font-hand text-lg leading-tight text-ink-soft [@media(max-height:650px)]:hidden">{copy.outro}</p>
            {canPrompt ? (
              <InkButton
                onClick={() => {
                  play("click");
                  void startInstall(guide);
                }}
                className="w-full"
              >
                {copy.install}
              </InkButton>
            ) : (
              <InkButton tone="cream" onClick={done} className="w-full">
                {copy.done}
              </InkButton>
            )}
          </div>
        </>
      ) : null}
    </dialog>
  );
}

const CARD_DELAY_MS = 1200;
const ROOM_GREETING_MS = 9800;

function useDelayed(show: boolean, ms: number) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!show || ready) return;
    const id = window.setTimeout(() => setReady(true), ms);
    return () => window.clearTimeout(id);
  }, [show, ready, ms]);
  return show && ready;
}

function FloatingCard({ id, title, text, icon, iconTone, onClose, closeLabel, children }: { id: string; title: string; text: string; icon: ReactNode; iconTone: string; onClose?: () => void; closeLabel?: string; children: ReactNode }) {
  const inRoom = useLocalPathname() === "/";
  const { play } = useSound();
  return (
    <motion.aside
      key={id}
      aria-labelledby={`${id}-title`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 380, damping: 28 } }}
      exit={{ opacity: 0, y: 24 }}
      className={`paper fixed inset-x-3 z-[76] mx-auto max-w-md border-[3px] border-ink p-3 shadow-[var(--shadow-ink-lg)] wobbly ${
        inRoom ? "bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.25rem)] flat:bottom-[max(0.75rem,env(safe-area-inset-bottom))] xl:bottom-[max(0.75rem,env(safe-area-inset-bottom))]" : "bottom-[max(0.75rem,env(safe-area-inset-bottom))]"
      }`}
    >
      <div className="flex items-start gap-3">
        <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink ${iconTone}`}>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p id={`${id}-title`} className="text-balance font-display text-lg uppercase leading-tight tracking-wide text-ink">
            {title}
          </p>
          <p className="copy-sm mt-0.5 text-ink-soft">{text}</p>
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => {
              play("click");
              onClose();
            }}
            className="press -mr-1 -mt-1 grid size-9 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink bg-cream"
          >
            <CloseIcon className="size-4" />
          </button>
        ) : null}
      </div>
      {children}
    </motion.aside>
  );
}

export function InstallInvite({ hidden }: { hidden: boolean }) {
  const copy = COPY[useLocale()];
  const { invite } = useInstall();
  const touch = useTouchScreen();
  const { play } = useSound();
  const show = useDelayed(invite && touch && !hidden, CARD_DELAY_MS);
  useEffect(() => {
    if (show) markInviteShown();
  }, [show]);
  return (
    <AnimatePresence>
      {show ? (
        <FloatingCard id="install-invite" title={copy.inviteTitle} text={copy.inviteText} icon={<PhoneIcon className="size-7 text-ink" />} iconTone="bg-mint" onClose={dismissInvite} closeLabel={copy.close}>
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
        </FloatingCard>
      ) : null}
    </AnimatePresence>
  );
}

export function RestoreOffer({ hidden }: { hidden: boolean }) {
  const copy = COPY[useLocale()];
  const { restore } = useInstall();
  const progress = useProgress();
  const path = useLocalPathname();
  const { play } = useSound();
  const empty = Object.keys(progress.games).length === 0 && Object.keys(progress.secrets).length === 0 && Object.keys(progress.achievements).every((id) => id === "first-visit");
  const show = useDelayed(restore && empty && !hidden && !path.startsWith("/extras"), path === "/" ? ROOM_GREETING_MS : CARD_DELAY_MS);
  return (
    <AnimatePresence>
      {show ? (
        <FloatingCard id="restore-offer" title={copy.restoreTitle} text={copy.restoreText} icon={<CardIcon className="size-7 text-ink" />} iconTone="bg-sun">
          <div className="mt-3 grid gap-2">
            <InkLink
              href="/extras#membership"
              size="sm"
              onClick={() => {
                play("click");
                requestRecover();
              }}
            >
              {copy.restore}
            </InkLink>
            <InkButton
              tone="cream"
              size="sm"
              onClick={() => {
                play("click");
                startFresh();
              }}
            >
              {copy.fresh}
            </InkButton>
          </div>
        </FloatingCard>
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
