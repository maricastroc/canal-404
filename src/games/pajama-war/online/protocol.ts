import type { GameHostContext } from "@/games/types";
import type { KidId } from "../config";

export const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const ROOM_CODE = /^[A-HJ-NP-Z2-9]{5}$/;
export const SEAT_KEY_PREFIX = "c404-online:pajama-war:";
export const HUMANS_PER_ROOM = 3;

export function parseRoomCode(raw: string | null | undefined) {
  const code = (raw ?? "").trim().toUpperCase();
  return ROOM_CODE.test(code) ? code : null;
}

export type RoomPhase = "lobby" | "countdown" | "playing" | "result";

export type SeatState = { kid: KidId | null; human: boolean; present: boolean; waiting: boolean; ready: boolean };

export type RoomState = { k: "room"; phase: RoomPhase; seats: SeatState[]; host: number; round: number; startsAt: number; places: number[]; placed: (KidId | null)[] };

export type ClientMessage =
  | { k: "create"; token: string | null }
  | { k: "join"; room: string; token: string | null }
  | { k: "start" }
  | { k: "ready" }
  | { k: "pick"; kid: KidId }
  | { k: "away"; on: boolean }
  | { k: "leave" }
  | { k: "ping"; t: number }
  | { k: "m"; d: unknown };

export type ServerMessage =
  | { k: "welcome"; room: string; seat: number; token: string; expiresAt: number }
  | { k: "full" }
  | { k: "gone" }
  | { k: "busy" }
  | RoomState
  | { k: "pong"; t: number; s: number }
  | { k: "m"; d: unknown };

export type OnlineSession = {
  readonly room: string;
  readonly seat: number;
  readonly state: RoomState | null;
  send(payload: unknown): void;
  start(): void;
  onMatch(listener: (payload: unknown) => void): () => void;
  onRoom(listener: (state: RoomState) => void): () => void;
  serverNow(): number;
  rtt(): number;
};

export type OnlineGameInstance = { destroy(): void };

export type OnlineGameModule = { mount(ctx: GameHostContext, session: OnlineSession): OnlineGameInstance };
