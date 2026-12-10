"use client";

import type { ReactNode } from "react";
import { ExternalLinkIcon } from "@/components/art/Icons";
import { AUTHOR } from "@/lib/site";
import { track } from "@/lib/telemetry";

export function AuthorLink({
  to,
  from,
  className = "",
  children,
}: {
  to: "linkedin" | "portfolio";
  from: "about" | "footer";
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={AUTHOR[to]}
      target="_blank"
      rel="noopener"
      onClick={() => track({ name: "author_link", to, from })}
      className={`inline-flex items-center gap-0.5 underline decoration-[3px] underline-offset-4 ${className}`}
    >
      {children}
      <ExternalLinkIcon className="size-[0.85em]" />
    </a>
  );
}
