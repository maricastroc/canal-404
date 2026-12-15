import type { Locale } from "@/i18n/locales";

const SHIELD_POSES = ["bash", "block", "open", "walk-a", "walk-b", "face-lost-a", "face-lost-b", "face-spot-a", "face-spot-b", "face-watch-a", "face-watch-b"];

const SHIELDS = Object.fromEntries(SHIELD_POSES.flatMap((p) => [`operation-recess/mon-shield-${p}`, `operation-recess/mon-shield-${p}-l`]).map((name) => [name, ["STOP"]]));

export const ENGLISH_ART_TEXT: Record<string, string[]> = {
  ...SHIELDS,
  "operation-recess/order-pare": ["STOP"],
  "operation-recess/order-siga": ["GO"],
  "operation-recess/banner-discipline": ["DISCIPLINE ALWAYS!"],
  "operation-recess/banner-obey": ["RULES", "ARE RULES", "ALWAYS"],
  "operation-recess/banner-order": ["ORDER", "&", "SILENCE"],
  "operation-recess/banner-protest": ["MORE RECESS,", "FEWER RULES!"],
  "operation-recess/banner-silence": ["SILENCE IS A VIRTUE!"],
  "operation-recess/big-desk": ["INSPECTOR"],
  "operation-recess/board": ["SILENCE!", "NO RUNNING", "NO BALLS"],
  "operation-recess/board-hours": ["SCHEDULE", "READING", "8am", "STUDY", "10am", "RECESS", "12pm", "SILENCE", "1pm"],
  "operation-recess/board-notices": ["NOTICES", "READ", "FRIDAY", "RECESS", "CANCELED"],
  "operation-recess/bookcase-mid": ["COMICS"],
  "operation-recess/bookcase-tall-a": ["FICTION"],
  "operation-recess/bookcase-tall-c": ["SCIENCE"],
  "operation-recess/bookcase-tall-d": ["ARCHIVE", "ARCHIVE"],
  "operation-recess/bookcase-tall-e": ["CONFISCATED", "CONFISCATED"],
  "operation-recess/boxes": ["BALLS"],
  "operation-recess/building": ["SCHOOL 404"],
  "operation-recess/building-b": ["GYM"],
  "operation-recess/bust": ["DISCIPLINE"],
  "operation-recess/door": ["GRADE 5"],
  "operation-recess/door-admin-a": ["FRONT OFFICE"],
  "operation-recess/door-admin-b": ["VICE PRINCIPAL"],
  "operation-recess/door-class-a": ["GRADE 4"],
  "operation-recess/door-class-b": ["ROOM 12", "DO NOT DISTURB"],
  "operation-recess/door-class-c": ["ART"],
  "operation-recess/frame-reader": ["TOP READER"],
  "operation-recess/honor-roll": ["HONOR ROLL"],
  "operation-recess/kiosk": ["SNACKS", "CLOSED"],
  "operation-recess/librarian-desk": ["CHECKOUT", "SHHH!"],
  "operation-recess/office-door": ["PRINCIPAL"],
  "operation-recess/portrait": ["THE INSPECTOR"],
  "operation-recess/poster-laugh": ["LAUGH ONLY", "WITH PERMISSION"],
  "operation-recess/poster-norun": ["NO", "RUNNING!"],
  "operation-recess/poster-obey": ["STUDY.", "OBEY.", "REPEAT.", "1 → 2 → 3"],
  "operation-recess/poster-quiet": ["SILENCE", "PRINCIPAL'S ORDERS"],
  "operation-recess/poster-read": ["READ!", "HAPPY READING"],
  "operation-recess/poster-recess": ["RECESS", "CANCELED"],
  "operation-recess/poster-run": ["NO RUNNING"],
  "operation-recess/poster-virtue": ["SILENCE", "IS A VIRTUE!", "PRINCIPAL'S ORDERS"],
  "operation-recess/principal-a": ["MRS. ORDER"],
  "operation-recess/principal-b": ["MR. RULES"],
  "operation-recess/principal-c": ["DR. DEADLINE"],
  "operation-recess/protest-sign": ["BRING BACK", "RECESS!"],
  "operation-recess/recess-clock": ["RECESS", "10:15"],
  "operation-recess/returns-door": ["RETURNS"],
  "operation-recess/rules-board": ["RULES", "1. SILENCE.", "2. SILENCE.", "3. SEE RULE 1."],
  "operation-recess/sign-library": ["LIBRARY"],
  "operation-recess/signpost": ["LIBRARY", "LAB", "PRINCIPAL"],
  "pajama-war/cat-alert": ["MEOW!"],
  "pajama-war/gift-ball": ["NOT A BALL"],
  "pajama-war/santa-snack": ["FOR", "SANTA"],
  "pajama-war/santa-snack-done": ["FOR", "SANTA"],
  "past-bedtime/laundryShelf-92x50": ["SOAP"],
  "past-bedtime/pennant": ["CHAMPION"],
  "past-bedtime/poster404": ["404", "STATIC", "MATINEE"],
  "past-bedtime/vhsStack": ["SAVE!", "SOAPS", "CUP '94"],
};

const HAND_MADE = ["pajama-war/poster-rocket"];

const TWINS = new Set([...Object.keys(ENGLISH_ART_TEXT), ...HAND_MADE]);

export function englishArtName(name: string) {
  return TWINS.has(name) ? `${name}-en` : name;
}

export function artUrl(url: string, locale: Locale) {
  if (locale !== "en") return url;
  const m = /^\/assets\/(.+)\.svg$/.exec(url);
  return m && TWINS.has(m[1]) ? `/assets/${englishArtName(m[1])}.svg` : url;
}
