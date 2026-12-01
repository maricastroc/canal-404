UPDATE "runs"
SET "rank1" = "rank3", "rank2" = "rank1", "rank3" = "rank2"
WHERE "game" = 'operation-recess'
  AND "rank3" >= 0;

UPDATE "personal_bests"
SET "rank1" = "rank3", "rank2" = "rank1", "rank3" = "rank2"
WHERE "board" LIKE 'operation-recess/%'
  AND "rank3" >= 0;

UPDATE "personal_bests" pb
SET "run_id" = best."id",
  "rank1" = best."rank1",
  "rank2" = best."rank2",
  "rank3" = best."rank3",
  "score" = best."score",
  "stars" = best."stars",
  "stats" = best."stats",
  "achieved_at" = best."created_at",
  "updated_at" = CURRENT_TIMESTAMP
FROM (
  SELECT DISTINCT ON (r."player_id", r."board")
    r."player_id", r."board", r."id", r."rank1", r."rank2", r."rank3", r."score", r."stars", r."stats", r."created_at"
  FROM "runs" r
  WHERE r."game" = 'operation-recess'
    AND r."eligible"
    AND r."board" IS NOT NULL
  ORDER BY r."player_id", r."board", r."rank1" DESC, r."rank2" DESC, r."rank3" DESC, r."created_at" ASC, r."id" ASC
) best
WHERE pb."player_id" = best."player_id"
  AND pb."board" = best."board"
  AND (best."rank1", best."rank2", best."rank3") > (pb."rank1", pb."rank2", pb."rank3");
