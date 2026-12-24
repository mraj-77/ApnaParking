/*
  Warnings:

  - You are about to drop the column `idempotencyKey` on the `Refund` table. All the data in the column will be lost.
  - You are about to drop the column `providerRefundId` on the `Refund` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Refund_idempotencyKey_key";

-- DropIndex
DROP INDEX "Refund_providerRefundId_key";

-- AlterTable
ALTER TABLE "Refund" DROP COLUMN "idempotencyKey",
DROP COLUMN "providerRefundId";

-- CreateTable
CREATE TABLE "RefundAttempt" (
    "id" TEXT NOT NULL,
    "refundId" TEXT NOT NULL,
    "providerRefundId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "status" "RefundStatus" NOT NULL DEFAULT 'PENDING',
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RefundAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RefundAttempt_providerRefundId_key" ON "RefundAttempt"("providerRefundId");

-- CreateIndex
CREATE UNIQUE INDEX "RefundAttempt_idempotencyKey_key" ON "RefundAttempt"("idempotencyKey");

-- CreateIndex
CREATE INDEX "RefundAttempt_refundId_createdAt_idx" ON "RefundAttempt"("refundId", "createdAt");

-- CreateIndex
CREATE INDEX "RefundAttempt_status_createdAt_idx" ON "RefundAttempt"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "RefundAttempt" ADD CONSTRAINT "RefundAttempt_refundId_fkey" FOREIGN KEY ("refundId") REFERENCES "Refund"("id") ON DELETE CASCADE ON UPDATE CASCADE;
