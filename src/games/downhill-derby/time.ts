import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";

export function formatTime(seconds: number, locale: Locale) {
  if (!Number.isFinite(seconds)) return "--:--";
  const hundredths = Math.round(seconds * 100);
  const m = Math.floor(hundredths / 6000);
  const sec = formatNumber((hundredths - m * 6000) / 100, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, minimumIntegerDigits: 2 });
  return `${m}:${sec}`;
}
