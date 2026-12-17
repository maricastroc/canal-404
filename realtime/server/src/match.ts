import type { KidId } from "@/games/pajama-war/config";

export type MatchSeat = { kid: KidId; human: boolean };

export type MatchOutput = {
  broadcast(payload: unknown): void;
  send(seat: number, payload: unknown): void;
};

export type MatchRunner = {
  start(seats: MatchSeat[], seed: number, now: number): void;
  input(seat: number, payload: unknown, now: number): void;
  presence(seat: number, present: boolean, now: number): void;
  release(seat: number): void;
  tick(now: number): void;
  over(): boolean;
  places(): number[];
};

export type MatchFactory = (output: MatchOutput) => MatchRunner;
