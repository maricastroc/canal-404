"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { preload } from "react-dom";
import { whenSeen } from "@/lib/seen";

export function UmamiScript({ id, src }: { id: string; src: string }) {
  const [seen, setSeen] = useState(false);
  useEffect(() => whenSeen(() => setSeen(true)), []);
  preload(src, { as: "script", crossOrigin: "anonymous" });
  if (!seen) return null;
  return <Script src={src} crossOrigin="anonymous" data-website-id={id} data-do-not-track="true" data-before-send="umamiBeforeSend" strategy="afterInteractive" />;
}
