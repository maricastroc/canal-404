import type { GameResult } from "@/games/types";
import { apiCall, claimOf, type TicketGrant } from "@/lib/competition/client";
import { dareable, isDareId, type DareGrant, type DareOutcome, type DareView } from "./dare";

const UNAVAILABLE: DareOutcome = { kind: "unavailable" };

export async function requestDare(game: string, ticket: Promise<TicketGrant | null> | null, result: GameResult): Promise<DareOutcome> {
  const claim = claimOf(result);
  if (!claim || !ticket || !dareable(game)) return UNAVAILABLE;
  const token = (await ticket)?.token;
  if (!token) return UNAVAILABLE;
  const response = await apiCall<DareGrant>("/api/dares", { method: "POST", body: { ticket: token, result: claim } });
  if (response.ok) return isDareId(response.data.id) ? { kind: "granted", grant: response.data } : UNAVAILABLE;
  return response.error?.code === "rejected" ? { kind: "refused" } : UNAVAILABLE;
}

export async function fetchDare(id: string): Promise<DareView | null> {
  const response = await apiCall<DareView>(`/api/dares?id=${id}`);
  return response.ok ? response.data : null;
}

export function dareParam() {
  const id = new URLSearchParams(window.location.search).get("dare");
  return isDareId(id) ? id : "";
}
