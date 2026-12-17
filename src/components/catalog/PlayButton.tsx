"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon, UsersIcon } from "@/components/art/Icons";
import { inkStyle } from "@/components/ui/Primitives";
import { IntentLink } from "@/components/ui/IntentLink";

export function PlayButton({ href, label, friends }: { href: string; label: string; friends?: { href: string; label: string } }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    const node = anchor.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setDocked(entry.intersectionRatio < 0.95), { threshold: [0, 0.95] });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {friends ? (
        <div ref={anchor} className="grid gap-3 self-stretch sm:self-start">
          <IntentLink href={href} className={inkStyle("sun", "lg", "w-full")}>
            <PlayIcon className="size-7 text-ink" /> {label}
          </IntentLink>
          <IntentLink href={friends.href} className={inkStyle("cream", "lg", "w-full max-sm:px-4 max-sm:text-xl max-[400px]:text-lg")}>
            <UsersIcon className="size-7 text-ink" /> {friends.label}
          </IntentLink>
        </div>
      ) : (
        <div ref={anchor} className="flex self-stretch sm:self-start">
          <IntentLink href={href} className={inkStyle("sun", "lg", "flex-1 sm:flex-initial")}>
            <PlayIcon className="size-7 text-ink" /> {label}
          </IntentLink>
        </div>
      )}
      <div
        aria-hidden={!docked}
        inert={!docked}
        className={`fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-ink bg-plum-900/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none sm:hidden ${docked ? "translate-y-0" : "translate-y-full"}`}
      >
        <IntentLink href={href} tabIndex={docked ? undefined : -1} className={inkStyle("sun", "lg", "w-full")}>
          <PlayIcon className="size-7 text-ink" /> {label}
        </IntentLink>
      </div>
    </>
  );
}
