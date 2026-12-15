"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon, ShareIcon } from "@/components/art/Icons";
import { CART_NAMES } from "@/games/downhill-derby/cartNames";
import { useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { ordinal } from "@/i18n/format";
import { localePath } from "@/i18n/locales";
import { svgToPng } from "@/lib/art/exportPng";
import { useSound } from "@/lib/audio/hooks";
import { SITE_URL } from "@/lib/site";
import { track, type CardSource } from "@/lib/telemetry";
import { CARD_SIZE, ChristmasCardArt, tierOf, type CardTier, type ChristmasCardData } from "./ChristmasCardArt";
import { KEEPSAKE_SFX } from "./sounds";

const FONTS = ["--font-luckiest", "--font-patrick", "--font-baloo"];

const COPY = localized({
  "pt-BR": {
    stamp: "Trenó Sem Freio",
    title: "Seu cartão de Natal",
    tier: { gift: "Presentão", small: "Lembrancinha", sock: "Meia de novo" } satisfies Record<CardTier, string>,
    summary: (tier: string, place: string, time: string, cart: string) => `${tier}, ${place} lugar em ${time} · ${cart}`,
    label: (tier: string, place: string, time: string) => `Cartão de Natal: ${tier}, ${place} lugar em ${time}.`,
    share: "Compartilhar",
    save: "Salvar imagem",
    download: "Baixar imagem",
    copy: "Copiar imagem",
    preparing: "Preparando…",
    shared: "Pronto!",
    saved: "Salva!",
    copied: "Copiada!",
    savedStamp: "Salvo!",
    savedStatus: "Imagem salva.",
    copiedStatus: "Imagem copiada. É só colar.",
    failed: "Não deu certo. Tente de novo.",
    touchHint: "A imagem fica no seu aparelho. Se o botão não funcionar, toque e segure o cartão para salvar.",
    deskNote: "A imagem fica com você. Nada é enviado.",
    close: "Fechar",
    shareText: "Desci a Rua Enfeitada no Canal 404.",
    file: "canal404-cartao-de-natal.png",
  },
  en: {
    stamp: "No-Brakes Sleigh",
    title: "Your Christmas card",
    tier: { gift: "Big present", small: "Little gift", sock: "Socks again" } satisfies Record<CardTier, string>,
    summary: (tier: string, place: string, time: string, cart: string) => `${tier}, ${place} place in ${time} · ${cart}`,
    label: (tier: string, place: string, time: string) => `Christmas card: ${tier}, ${place} place in ${time}.`,
    share: "Share",
    save: "Save image",
    download: "Download image",
    copy: "Copy image",
    preparing: "Getting ready…",
    shared: "Done!",
    saved: "Saved!",
    copied: "Copied!",
    savedStamp: "Saved!",
    savedStatus: "Image saved.",
    copiedStatus: "Image copied. Just paste it.",
    failed: "That didn't work. Try again.",
    touchHint: "The image stays on your device. If the button doesn't work, press and hold the card to save it.",
    deskNote: "The image stays with you. Nothing is uploaded.",
    close: "Close",
    shareText: "I raced down Twinkle Street on Canal 404.",
    file: "canal404-christmas-card.png",
  },
});

type Action = "share" | "save" | "copy";

const BUTTON = "press inline-flex min-h-12 items-center whitespace-nowrap justify-center gap-2 rounded-xl border-[3px] border-ink px-4 font-display text-base uppercase tracking-wide text-ink shadow-[var(--shadow-ink)] disabled:cursor-wait disabled:opacity-70";

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function capabilities() {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  let share = false;
  try {
    share = touch && typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([""], "card.png", { type: "image/png" })] });
  } catch {
    share = false;
  }
  const copy = !touch && typeof ClipboardItem !== "undefined" && typeof navigator.clipboard?.write === "function";
  return { touch, share, copy };
}

export function CardSheet({ card, from, onClose }: { card: ChristmasCardData; from: CardSource; onClose: () => void }) {
  const locale = useLocale();
  const copy = COPY[locale];
  const { playRecipe } = useSound();
  const titleId = useId();
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const pending = useRef<Promise<Blob> | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [done, setDone] = useState<Action | null>(null);
  const [status, setStatus] = useState("");
  const [can] = useState(capabilities);
  const imageUrl = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  const tier = tierOf(card.place);
  const place = ordinal(card.place, locale);
  const cart = CART_NAMES[locale][card.who];

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const ready = useCallback(() => {
    if (!pending.current && svgRef.current) {
      pending.current = svgToPng(svgRef.current, CARD_SIZE, FONTS);
      pending.current.then(setBlob, () => {
        pending.current = null;
      });
    }
    return pending.current;
  }, []);

  useEffect(() => {
    playRecipe(KEEPSAKE_SFX.reveal);
    closeRef.current?.focus();
    const id = window.setTimeout(() => void ready(), 80);
    return () => window.clearTimeout(id);
  }, [playRecipe, ready]);

  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(null), 2400);
    return () => window.clearTimeout(id);
  }, [done]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !root.current) return;
      const items = Array.from(root.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const succeed = (action: Action, message: string) => {
    track({ name: "card_action", action, from, tier, touch: can.touch });
    setDone(action);
    setStatus(message);
    playRecipe(KEEPSAKE_SFX.saved);
  };

  const download = async () => {
    const image = blob ?? (await ready());
    if (!image) return;
    const url = URL.createObjectURL(image);
    const a = document.createElement("a");
    a.href = url;
    a.download = copy.file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    succeed("save", copy.savedStatus);
  };

  const share = async () => {
    try {
      const image = blob ?? (await ready());
      if (!image) return;
      const url = `${SITE_URL}${localePath(locale, "/games/downhill-derby")}?utm_source=card`;
      await navigator.share({ files: [new File([image], copy.file, { type: "image/png" })], text: `${copy.shareText} ${url}` });
      succeed("share", "");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await download();
    }
  };

  const copyImage = async () => {
    try {
      const image = blob ?? ready();
      if (!image) return;
      await navigator.clipboard.write([new ClipboardItem({ "image/png": image })]);
      succeed("copy", copy.copiedStatus);
    } catch {
      setStatus(copy.failed);
    }
  };

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el || event.pointerType !== "mouse" || reducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    el.style.transform = `rotateY(${((x - 0.5) * 10).toFixed(1)}deg) rotateX(${((0.5 - y) * 8).toFixed(1)}deg)`;
    el.style.setProperty("--gx", `${Math.round(x * 100)}%`);
    el.style.setProperty("--gy", `${Math.round(y * 100)}%`);
  };

  const run = (key: Action) => void (key === "share" ? share() : key === "copy" ? copyImage() : download());

  const actions: { key: Action; label: string; doneLabel: string; icon: ReactNode; tone: string }[] = can.touch
    ? [
        ...(can.share ? [{ key: "share" as const, label: copy.share, doneLabel: copy.shared, icon: <ShareIcon className="size-5" />, tone: "bg-sun" }] : []),
        { key: "save", label: copy.save, doneLabel: copy.saved, icon: <DownloadIcon className="size-5" />, tone: can.share ? "bg-cream" : "bg-sun" },
      ]
    : [
        { key: "save", label: copy.download, doneLabel: copy.saved, icon: <DownloadIcon className="size-5" />, tone: "bg-sun" },
        ...(can.copy ? [{ key: "copy" as const, label: copy.copy, doneLabel: copy.copied, icon: <CopyIcon className="size-5" />, tone: "bg-cream" }] : []),
      ];

  const buttons = (
    <div className={`mt-4 grid w-full gap-2.5 ${actions.length > 1 ? "grid-cols-2" : "grid-cols-1"} sm:flex sm:flex-wrap`}>
      {actions.map((action) => (
        <button key={action.key} type="button" onClick={() => run(action.key)} className={`${BUTTON} ${action.tone} max-[440px]:gap-1.5 max-[440px]:px-2.5 max-[440px]:tracking-normal max-[380px]:text-sm max-[350px]:[&>svg]:hidden`}>
          {done === action.key ? <CheckIcon className="size-5" /> : action.icon}
          {done === action.key ? action.doneLabel : blob || action.key === "share" ? action.label : copy.preparing}
        </button>
      ))}
    </div>
  );

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[80] flex flex-col items-center overflow-y-auto overscroll-contain bg-plum-950/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-cream sm:flex-row sm:justify-center sm:gap-10 sm:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,200,61,.16) 0, rgba(20,15,38,0) 55%)" }} />
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="press absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 flex min-h-11 items-center gap-2 rounded-xl border-[3px] border-ink bg-cream px-3 py-1.5 font-display text-sm uppercase tracking-wide text-ink shadow-[var(--shadow-ink-sm)] sm:right-5 sm:top-5"
      >
        <CloseIcon className="size-5" />
        {copy.close}
      </button>
      <div className="relative mt-14 w-full max-w-[26rem] text-center sm:hidden">
        <span className="inline-block -rotate-2 rounded-md border-2 border-ink bg-sun px-2 font-display text-xs uppercase leading-5 tracking-wider text-ink">{copy.stamp}</span>
      </div>
      <div className="relative mt-3 w-[min(78vw,calc(62svh*0.5625))] shrink-0 [perspective:900px] sm:mt-0 sm:w-[min(22rem,calc(82svh*0.5625))]" onPointerMove={tilt} onPointerLeave={() => tiltRef.current?.style.removeProperty("transform")}>
        <div className="card-enter">
          <div ref={tiltRef} className="group relative overflow-hidden rounded-2xl border-[3px] border-ink bg-plum-950 shadow-[6px_8px_0_#000] transition-transform duration-150 ease-out [transform-style:preserve-3d]">
            <ChristmasCardArt card={card} locale={locale} svgRef={svgRef} className="card-reveal card-live block h-auto w-full" label={copy.label(copy.tier[tier], place, card.time)} />
            {can.touch && imageUrl ? <Image src={imageUrl} alt="" fill unoptimized sizes="100vw" className="opacity-[0.01]" /> : null}
            <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "radial-gradient(circle at var(--gx,30%) var(--gy,20%), rgba(255,255,255,.28), rgba(255,255,255,0) 45%)" }} />
            <span aria-hidden className={`absolute right-2 top-[10%] rotate-[8deg] rounded-lg border-[3px] border-ink bg-mint px-2.5 font-display text-base text-ink transition-transform duration-200 ${done === "save" || done === "copy" ? "scale-100" : "scale-0"}`}>
              {copy.savedStamp}
            </span>
          </div>
        </div>
      </div>
      <div className="relative w-full max-w-[26rem] sm:max-w-xs">
        <span className="hidden -rotate-2 rounded-md border-2 border-ink bg-sun px-2 font-display text-xs uppercase leading-5 tracking-wider text-ink sm:inline-block">{copy.stamp}</span>
        <h2 id={titleId} className="mt-3 text-center font-display text-2xl uppercase leading-none tracking-wide text-cream sm:mt-2 sm:text-left sm:text-3xl">
          {copy.title}
        </h2>
        <p className="mt-1.5 text-center text-sm text-cream-2 sm:text-left sm:text-base">{copy.summary(copy.tier[tier], place, card.time, cart)}</p>
        {buttons}
        <p role="status" className="mt-2 min-h-5 text-center text-sm font-semibold text-mint sm:text-left">
          {status}
        </p>
        <p className="mt-1 text-center font-hand text-base leading-snug text-plum-300 sm:text-left">{can.touch ? copy.touchHint : copy.deskNote}</p>
      </div>
    </div>,
    document.body,
  );
}
