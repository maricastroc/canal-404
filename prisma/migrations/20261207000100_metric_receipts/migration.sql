-- CreateTable
CREATE TABLE "metric_receipts" (
    "key" VARCHAR(48) NOT NULL,
    "received_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "metric_receipts_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "metric_receipts_received_at_idx" ON "metric_receipts"("received_at");
