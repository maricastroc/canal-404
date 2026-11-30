import { missionDay } from "@/lib/missions/calendar";
import { MENU_ORDER, MENU_SHIFT, MENUS, type Food, type MenuId } from "./config";

export type DayMenu = { id: MenuId; bag: readonly Food[]; ladyShift: number; cookShift: number };

function dayIndex(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

function shift(n: number) {
  const steps = (2 * MENU_SHIFT.max) / MENU_SHIFT.step + 1;
  return (((n % steps) + steps) % steps) * MENU_SHIFT.step - MENU_SHIFT.max;
}

export function menuFor(day: string): DayMenu {
  const i = dayIndex(day);
  const id = MENU_ORDER[((i % MENU_ORDER.length) + MENU_ORDER.length) % MENU_ORDER.length];
  return { id, bag: MENUS[id], ladyShift: shift(i * 7), cookShift: shift(i * 3 + 1) };
}

export function todayMenu(now = new Date()) {
  return menuFor(missionDay(now));
}
