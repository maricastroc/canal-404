-- CreateTable
CREATE TABLE "metric_days" (
    "day" DATE NOT NULL,
    "metric" VARCHAR(24) NOT NULL,
    "game" VARCHAR(32) NOT NULL DEFAULT '',
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "metric_days_pkey" PRIMARY KEY ("day","metric","game")
);

-- CreateTable
CREATE TABLE "metric_exclusions" (
    "address_key" CHAR(32) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "metric_exclusions_pkey" PRIMARY KEY ("address_key")
);

-- CreateIndex
CREATE INDEX "metric_exclusions_expires_at_idx" ON "metric_exclusions"("expires_at");

ALTER TABLE "metric_days" ADD CONSTRAINT "metric_days_count_check" CHECK ("count" >= 0);
