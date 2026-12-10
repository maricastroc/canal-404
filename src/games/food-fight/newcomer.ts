import { getGameRecord } from "@/lib/progress/store";

export const NEWCOMER = { flight: 1.25 };

export function puddingFlightScale() {
  return getGameRecord("food-fight").wins > 0 ? 1 : NEWCOMER.flight;
}
