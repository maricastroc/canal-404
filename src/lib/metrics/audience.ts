import { addDays, isDayKey, missionDay } from "@/lib/missions/calendar";

export const METHODOLOGY_URL = "https://github.com/maricastroc/canal-404/blob/main/docs/metrics.md";

export type AudienceDay = { day: string; visitors: number; players: number; starts: number; finishes: number; newVisitors: number; newPlayers: number };

export type AudienceGame = { game: string; players: number; starts: number; finishes: number };

export type Audience = {
  cutover: string;
  updatedAt: Date;
  totals: { visitors: number; players: number; starts: number; finishes: number; conversion: number | null };
  games: AudienceGame[];
  days: AudienceDay[];
};

export type Counted = "visitors" | "players" | "matches";

export type Milestone = { day: string; kind: "first-visitor" | "first-match" | Counted | "best-day"; value: number };

export type NextMilestone = { kind: Counted; value: number; left: number };

const THRESHOLDS = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
const PLAQUE_FROM = 100;
const RECENT_DAYS = 3;

const COUNTED: Record<Counted, (d: AudienceDay) => number> = {
  visitors: (d) => d.newVisitors,
  players: (d) => d.newPlayers,
  matches: (d) => d.starts,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function readDay(value: unknown): AudienceDay | null {
  if (!isRecord(value) || !isDayKey(value.day)) return null;
  const { visitors, players, starts, finishes, newVisitors, newPlayers } = value;
  if (![visitors, players, starts, finishes, newVisitors, newPlayers].every(isCount)) return null;
  return { day: value.day, visitors, players, starts, finishes, newVisitors, newPlayers } as AudienceDay;
}

function readGame(value: unknown): AudienceGame | null {
  if (!isRecord(value) || typeof value.game !== "string") return null;
  const { players, starts, finishes } = value;
  if (![players, starts, finishes].every(isCount)) return null;
  return { game: value.game, players, starts, finishes } as AudienceGame;
}

export function readAudience(data: unknown): Audience | null {
  if (!isRecord(data) || !isRecord(data.totals) || !Array.isArray(data.games) || !Array.isArray(data.daily)) return null;
  const { from, cutover, updatedAt, totals } = data;
  if (!isDayKey(from) || !isDayKey(cutover) || typeof updatedAt !== "string") return null;
  const updated = new Date(updatedAt);
  if (Number.isNaN(updated.getTime())) return null;
  const { visitors, players, starts, finishes, conversion } = totals;
  if (![visitors, players, starts, finishes].every(isCount)) return null;
  if (conversion !== null && (typeof conversion !== "number" || !(conversion >= 0 && conversion <= 1))) return null;
  const listed = new Map(data.daily.map(readDay).filter((d): d is AudienceDay => d !== null).map((d) => [d.day, d]));
  const last = missionDay(updated);
  const days: AudienceDay[] = [];
  for (let day = from; day <= last; day = addDays(day, 1)) {
    days.push(listed.get(day) ?? { day, visitors: 0, players: 0, starts: 0, finishes: 0, newVisitors: 0, newPlayers: 0 });
  }
  return {
    cutover,
    updatedAt: updated,
    totals: { visitors, players, starts, finishes, conversion } as Audience["totals"],
    games: data.games.map(readGame).filter((g): g is AudienceGame => g !== null),
    days,
  };
}

export function peakDay(days: readonly AudienceDay[]) {
  return days.reduce<AudienceDay | null>((best, d) => (d.visitors > 0 && (!best || d.visitors > best.visitors) ? d : best), null);
}

function crossings(days: readonly AudienceDay[], kind: Counted): Milestone[] {
  const found: Milestone[] = [];
  let total = 0;
  let next = 0;
  for (const d of days) {
    total += COUNTED[kind](d);
    while (next < THRESHOLDS.length && THRESHOLDS[next] <= total) found.push({ day: d.day, kind, value: THRESHOLDS[next++] });
  }
  return found;
}

export function milestones(days: readonly AudienceDay[]): Milestone[] {
  const found: Milestone[] = [];
  const firstVisit = days.find((d) => d.newVisitors > 0 || d.visitors > 0);
  if (firstVisit) found.push({ day: firstVisit.day, kind: "first-visitor", value: 1 });
  const firstMatch = days.find((d) => d.starts > 0);
  if (firstMatch) found.push({ day: firstMatch.day, kind: "first-match", value: 1 });
  for (const kind of ["visitors", "players", "matches"] as const) {
    const reached = crossings(days, kind).pop();
    if (reached) found.push(reached);
  }
  const peak = peakDay(days);
  if (peak) found.push({ day: peak.day, kind: "best-day", value: peak.visitors });
  return found.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}

export function plaques(days: readonly AudienceDay[]) {
  return crossings(days, "visitors").filter((m) => m.value >= PLAQUE_FROM);
}

export function nextMilestone(totals: Audience["totals"]): NextMilestone | null {
  const counts: Record<Counted, number> = { visitors: totals.visitors, players: totals.players, matches: totals.starts };
  let best: (NextMilestone & { ratio: number }) | null = null;
  for (const kind of ["visitors", "players", "matches"] as const) {
    const value = THRESHOLDS.find((n) => n > counts[kind]);
    if (!value) continue;
    const ratio = counts[kind] / value;
    if (!best || ratio > best.ratio) best = { kind, value, left: value - counts[kind], ratio };
  }
  return best && { kind: best.kind, value: best.value, left: best.left };
}

export function isRecent(milestone: Milestone, days: readonly AudienceDay[]) {
  const last = days[days.length - 1]?.day;
  return Boolean(last) && milestone.day > addDays(last, -RECENT_DAYS);
}
