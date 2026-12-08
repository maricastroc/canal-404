import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";

export function formatTime(seconds: number, locale: Locale) {
  if (!Number.isFinite(seconds)) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  const sec = formatNumber(s, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, minimumIntegerDigits: 2 });
  return `${m}:${sec}`;
}
