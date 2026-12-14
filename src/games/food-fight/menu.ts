import { missionDay } from "@/lib/missions/calendar";
import { MENU_ORDER, MENUS, type Food, type MenuId } from "./config";

export type DayMenu = { id: MenuId; bag: readonly Food[] };

function dayIndex(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function menuFor(day: string): DayMenu {
  const i = dayIndex(day);
  const id = MENU_ORDER[((i % MENU_ORDER.length) + MENU_ORDER.length) % MENU_ORDER.length];
  return { id, bag: MENUS[id] };
}

export function todayMenu(now = new Date()) {
  return menuFor(missionDay(now));
}
