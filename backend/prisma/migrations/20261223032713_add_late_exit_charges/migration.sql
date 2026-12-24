-- CreateEnum
CREATE TYPE "PaymentPurpose" AS ENUM ('BOOKING', 'LATE_EXIT');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "lateExitFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "lateExitPaidAt" TIMESTAMP(3),
ADD COLUMN     "lateExitRequestedAt" TIMESTAMP(3),
ADD COLUMN     "vehicleExitedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "purpose" "PaymentPurpose" NOT NULL DEFAULT 'BOOKING';
