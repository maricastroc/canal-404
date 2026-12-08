import type { GameResult } from "@/games/types";
import { apiCall, claimOf, type TicketGrant } from "@/lib/competition/client";
import { dareable, isDareId, type DareGrant, type DareView } from "./dare";

export async function requestDare(game: string, ticket: Promise<TicketGrant | null> | null, result: GameResult): Promise<DareGrant | null> {
  const claim = claimOf(result);
  if (!claim || !ticket || !dareable(game)) return null;
  const token = (await ticket)?.token;
  if (!token) return null;
  const response = await apiCall<DareGrant>("/api/dares", { method: "POST", body: { ticket: token, result: claim } });
  return response.ok && isDareId(response.data.id) ? response.data : null;
}

export async function fetchDare(id: string): Promise<DareView | null> {
  const response = await apiCall<DareView>(`/api/dares?id=${id}`);
  return response.ok ? response.data : null;
}

export function dareParam() {
  const id = new URLSearchParams(window.location.search).get("dare");
  return isDareId(id) ? id : "";
}
