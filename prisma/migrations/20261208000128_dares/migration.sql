-- CreateTable
CREATE TABLE "dares" (
    "id" VARCHAR(12) NOT NULL,
    "ticket_id" UUID NOT NULL,
    "player_id" UUID,
    "game" VARCHAR(32) NOT NULL,
    "level" VARCHAR(32) NOT NULL,
    "rank1" INTEGER NOT NULL,
    "rank2" INTEGER NOT NULL,
    "rank3" INTEGER NOT NULL,
    "replay" JSONB,
    "rules_version" SMALLINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dares_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dares_ticket_id_key" ON "dares"("ticket_id");

-- CreateIndex
CREATE INDEX "dares_created_at_idx" ON "dares"("created_at");

-- AddForeignKey
ALTER TABLE "dares" ADD CONSTRAINT "dares_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "players"("id") ON DELETE SET NULL ON UPDATE CASCADE;
