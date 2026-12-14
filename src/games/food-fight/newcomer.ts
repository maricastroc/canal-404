import { getGameRecord } from "@/lib/progress/store";
import { OPENING_ORDER, RUNNING_ORDERS, type RunningOrder } from "./config";

export const FLIGHT_BY_WINS = [1.5, 1.3, 1.2, 1.1];

const wins = () => getGameRecord("food-fight").wins;

export function puddingFlightScale() {
  return FLIGHT_BY_WINS[wins()] ?? 1;
}

export function drawOrder(last: RunningOrder | undefined): RunningOrder {
  if (wins() === 0) return OPENING_ORDER;
  const fresh = RUNNING_ORDERS.filter((order) => order !== last);
  return fresh[Math.floor(Math.random() * fresh.length)];
}
