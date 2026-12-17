import { randomBytes, randomInt } from "node:crypto";
import { KIDS, type KidId } from "@/games/pajama-war/config";
import type { RoomPhase, RoomState, ServerMessage } from "@/games/pajama-war/online/protocol";
import { HUMANS_PER_ROOM, TIMING } from "./config";
import type { MatchFactory, MatchRunner } from "./match";

export type Peer = { send(message: ServerMessage): void; close(code: number, reason: string): void };

type Seat = { kid: KidId | null; human: boolean; token: string | null; peer: Peer | null; hidden: boolean; absentSince: number; waiting: boolean; ready: boolean };

export class Room {
  readonly createdAt: number;
  readonly expiresAt: number;
  private phase: RoomPhase = "lobby";
  private readonly seats: Seat[] = KIDS.map(() => ({ kid: null, human: false, token: null, peer: null, hidden: false, absentSince: 0, waiting: false, ready: false }));
  private host = 0;
  private round = 0;
  private startsAt = 0;
  private places: number[] = [];
  private placed: (KidId | null)[] = [];
  private runner: MatchRunner | null = null;
  private emptySince: number;

  constructor(
    readonly code: string,
    private readonly now: () => number,
    private readonly runners: MatchFactory,
  ) {
    this.createdAt = now();
    this.emptySince = this.createdAt;
    this.expiresAt = Date.now() + TIMING.maxRoomMs;
  }

  get connected() {
    return this.seats.some((seat) => seat.peer);
  }

  join(peer: Peer, token: string | null): number | null {
    const now = this.now();
    const back = token ? this.seats.findIndex((seat) => seat.human && seat.token === token) : -1;
    if (back >= 0) {
      const seat = this.seats[back];
      if (seat.peer && seat.peer !== peer) seat.peer.close(4000, "replaced");
      this.attach(back, peer, seat.token!, now);
      return back;
    }
    const humans = this.seats.filter((seat) => seat.human).length;
    let index = humans < HUMANS_PER_ROOM ? this.seats.findIndex((seat) => !seat.human) : -1;
    if (index < 0) index = this.seats.findIndex((seat) => seat.human && !this.present(seat) && now - seat.absentSince > TIMING.claimAfterMs);
    if (index < 0) return null;
    const seat = this.seats[index];
    seat.peer?.close(4001, "claimed");
    seat.human = true;
    seat.ready = false;
    seat.waiting = this.phase === "playing" || this.phase === "result";
    if (seat.waiting) this.runner?.presence(index, false, now);
    if (!this.seats[this.host].human) this.host = index;
    this.attach(index, peer, randomBytes(16).toString("hex"), now);
    return index;
  }

  private attach(index: number, peer: Peer, token: string, now: number) {
    const seat = this.seats[index];
    seat.token = token;
    seat.peer = peer;
    seat.hidden = false;
    seat.absentSince = 0;
    if (!seat.waiting) this.runner?.presence(index, true, now);
    peer.send({ k: "welcome", room: this.code, seat: index, token, expiresAt: this.expiresAt });
    this.broadcastRoom();
    if (this.phase === "lobby") this.autoStart();
    else if (this.phase === "result") this.again();
  }

  private seatOf(peer: Peer) {
    return this.seats.findIndex((seat) => seat.peer === peer);
  }

  private present(seat: Seat) {
    return seat.human && seat.peer !== null && !seat.hidden;
  }

  pick(peer: Peer, kid: KidId) {
    const index = this.seatOf(peer);
    if (index < 0 || !KIDS.includes(kid) || (this.phase !== "lobby" && this.phase !== "result")) return;
    const holder = this.seats.findIndex((seat) => seat.kid === kid);
    if (holder === index) return;
    if (holder >= 0) {
      if (this.seats[holder].human) return;
      this.seats[holder].kid = this.phase === "lobby" ? null : this.seats[index].kid;
    }
    this.seats[index].kid = kid;
    this.broadcastRoom();
    if (this.phase === "lobby") this.autoStart();
  }

  start(peer: Peer) {
    if ((this.phase !== "lobby" && this.phase !== "result") || this.seatOf(peer) !== this.host) return;
    this.countdown();
  }

  ready(peer: Peer) {
    const index = this.seatOf(peer);
    if (index < 0 || this.phase !== "result" || this.seats[index].ready) return;
    this.seats[index].ready = true;
    this.broadcastRoom();
    this.again();
  }

  away(peer: Peer, on: boolean) {
    const index = this.seatOf(peer);
    if (index < 0) return;
    const seat = this.seats[index];
    if (seat.hidden === on) return;
    const now = this.now();
    seat.hidden = on;
    seat.absentSince = on ? now : 0;
    if (!seat.waiting) this.runner?.presence(index, !on, now);
    this.broadcastRoom();
    if (!on && this.phase === "lobby") this.autoStart();
    else if (!on && this.phase === "result") this.again();
  }

  input(peer: Peer, payload: unknown) {
    const index = this.seatOf(peer);
    if (index < 0 || this.phase !== "playing" || this.seats[index].waiting) return;
    this.runner?.input(index, payload, this.now());
  }

  drop(peer: Peer) {
    const index = this.seatOf(peer);
    if (index < 0) return;
    const seat = this.seats[index];
    const now = this.now();
    seat.peer = null;
    if (!seat.hidden) seat.absentSince = now;
    seat.hidden = false;
    if (!seat.waiting) this.runner?.presence(index, false, now);
    this.broadcastRoom();
  }

  leave(peer: Peer) {
    const index = this.seatOf(peer);
    if (index < 0) return;
    this.release(index);
    this.settle();
    this.broadcastRoom();
    if (this.phase === "result") this.again();
  }

  private release(index: number) {
    const seat = this.seats[index];
    if (this.phase === "playing" && !seat.waiting) this.runner?.release(index);
    seat.human = false;
    seat.token = null;
    seat.peer = null;
    seat.hidden = false;
    seat.waiting = false;
    seat.ready = false;
    seat.absentSince = 0;
    if (this.phase === "lobby") seat.kid = null;
    if (index === this.host) {
      const next = this.seats.findIndex((other) => other.human);
      if (next >= 0) this.host = next;
    }
  }

  tick() {
    const now = this.now();
    let changed = false;
    this.seats.forEach((seat, index) => {
      if (seat.human && !seat.peer && now - seat.absentSince > TIMING.seatHoldMs) {
        this.release(index);
        changed = true;
      }
    });
    if (changed) {
      this.settle();
      this.broadcastRoom();
      if (this.phase === "result") this.again();
    }
    if (this.phase === "countdown" && now >= this.startsAt) this.begin(now);
    else if (this.phase === "playing") this.advance(now);
  }

  expired() {
    const now = this.now();
    if (this.connected) this.emptySince = now;
    return now - this.emptySince > TIMING.emptyRoomMs || now - this.createdAt > TIMING.maxRoomMs;
  }

  close() {
    for (const seat of this.seats) {
      seat.peer?.send({ k: "gone" });
      seat.peer?.close(1000, "gone");
      seat.peer = null;
    }
  }

  private again() {
    const humans = this.seats.filter((seat) => seat.human);
    if (humans.length > 0 && humans.every((seat) => seat.ready && this.present(seat))) this.countdown();
  }

  private autoStart() {
    const humans = this.seats.filter((seat) => seat.human);
    if (humans.length === HUMANS_PER_ROOM && humans.every((seat) => this.present(seat) && seat.kid)) this.countdown();
  }

  private countdown() {
    const now = this.now();
    this.phase = "countdown";
    this.round += 1;
    this.startsAt = now + TIMING.countdownMs;
    for (const seat of this.seats) {
      seat.waiting = false;
      seat.ready = false;
    }
    const taken = new Set(this.seats.map((seat) => seat.kid).filter((kid) => kid !== null));
    const free = KIDS.filter((kid) => !taken.has(kid));
    for (const seat of this.seats) if (!seat.kid) seat.kid = free.shift() ?? null;
    this.broadcastRoom();
  }

  private begin(now: number) {
    this.phase = "playing";
    this.places = [];
    this.placed = [];
    this.runner = this.runners({
      broadcast: (payload) => this.broadcast({ k: "m", d: payload }),
      send: (index, payload) => this.seats[index]?.peer?.send({ k: "m", d: payload }),
    });
    this.broadcastRoom();
    this.runner.start(
      this.seats.map((seat) => ({ kid: seat.kid!, human: seat.human })),
      randomInt(1, 2 ** 31),
      now,
    );
    this.seats.forEach((seat, index) => {
      if (seat.human && !this.present(seat)) this.runner?.presence(index, false, now);
    });
  }

  private advance(now: number) {
    const runner = this.runner!;
    runner.tick(now);
    if (!runner.over()) return;
    this.places = runner.places();
    this.placed = this.places.map((index) => this.seats[index]?.kid ?? null);
    this.runner = null;
    this.phase = "result";
    this.startsAt = 0;
    this.broadcastRoom();
  }

  private settle() {
    if (this.phase === "lobby") return;
    if (this.seats.some((seat) => seat.human && !seat.waiting)) return;
    this.runner = null;
    this.reset();
  }

  private reset() {
    this.phase = "lobby";
    this.startsAt = 0;
    for (const seat of this.seats) {
      seat.waiting = false;
      seat.ready = false;
      if (!seat.human) seat.kid = null;
    }
  }

  private state(): RoomState {
    return {
      k: "room",
      phase: this.phase,
      seats: this.seats.map((seat) => ({ kid: seat.kid, human: seat.human, present: this.present(seat), waiting: seat.waiting, ready: seat.ready })),
      host: this.host,
      round: this.round,
      startsAt: Math.round(this.startsAt),
      places: this.places,
      placed: this.placed,
    };
  }

  private broadcastRoom() {
    this.broadcast(this.state());
  }

  private broadcast(message: ServerMessage) {
    for (const seat of this.seats) seat.peer?.send(message);
  }
}
