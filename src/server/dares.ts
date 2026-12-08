import { randomInt } from "node:crypto";
import type { Player } from "@/generated/prisma/client";
import { isGameSlug, judgeRun, keptReplay, RULES, type RankKey, type RunClaim } from "@/lib/competition/rules";
import { DARE_ALPHABET, dareable, downhillReplay, type DareGrant, type DareView } from "@/lib/dares/dare";
import { competitionConfig } from "./config";
import { getDb, isUniqueViolation, type Db } from "./db";
import { HttpError } from "./http";
import { REJECTION_TEXT, tooFast } from "./runs";
import type { Ticket } from "./tickets";

const DARE_LENGTH = 8;
const NOT_DAREABLE = "Essa partida não vale como desafio.";

export function newDareId() {
  return Array.from({ length: DARE_LENGTH }, () => DARE_ALPHABET[randomInt(DARE_ALPHABET.length)]).join("");
}

function refuse(reason: string): never {
  throw new HttpError("rejected", REJECTION_TEXT[reason] ?? NOT_DAREABLE, { reason });
}

function grantOf(dare: { id: string; rank1: number; rank2: number; rank3: number }): DareGrant {
  return { id: dare.id, rank: [dare.rank1, dare.rank2, dare.rank3] };
}

type DareInput = { player: Player | null; ticket: Ticket; claim: RunClaim; now: Date };

export async function createDare(db: Db, { player, ticket, claim, now }: DareInput): Promise<DareGrant> {
  if (ticket.playerId && ticket.playerId !== player?.id) throw new HttpError("wrong_player", "Esse ingresso é de outra pessoa.");
  const existing = await db.dare.findUnique({ where: { ticketId: ticket.id } });
  if (existing) return grantOf(existing);
  if (!dareable(ticket.game)) refuse("not_dareable");
  const verdict = judgeRun(ticket.game, ticket.level, claim);
  if (!verdict.ok) refuse(verdict.reason);
  if (!verdict.eligible) refuse("not_dareable");
  if (tooFast(ticket, verdict.minElapsedMs, now)) refuse("too_fast");
  const rank: RankKey = verdict.rank;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const dare = await db.dare.create({
        data: {
          id: newDareId(),
          ticketId: ticket.id,
          playerId: player?.id ?? null,
          game: ticket.game,
          level: ticket.level ?? "-",
          rank1: rank[0],
          rank2: rank[1],
          rank3: rank[2],
          replay: ticket.game === "downhill-derby" ? keptReplay(ticket.game, claim.replay) : undefined,
          rulesVersion: RULES[ticket.game].version,
          createdAt: now,
        },
      });
      return grantOf(dare);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const raced = await db.dare.findUnique({ where: { ticketId: ticket.id } });
      if (raced) return grantOf(raced);
    }
  }
  throw new Error("no free dare id");
}

export async function readDare(db: Db, id: string): Promise<DareView | null> {
  const dare = await db.dare.findUnique({ where: { id }, include: { player: { select: { nickname: true, status: true } } } });
  if (!dare || !isGameSlug(dare.game)) return null;
  const replay = dare.game === "downhill-derby" ? downhillReplay(dare.replay) : null;
  return {
    id: dare.id,
    game: dare.game,
    level: dare.level === "-" ? null : dare.level,
    rank: [dare.rank1, dare.rank2, dare.rank3],
    nickname: dare.player?.status === "active" ? dare.player.nickname : null,
    ...(replay ? { replay } : {}),
  };
}

export async function findDare(id: string) {
  const config = competitionConfig();
  if (!config.ok) return null;
  try {
    return await readDare(getDb(config.databaseUrl), id);
  } catch {
    return null;
  }
}
