-- AlterTable
ALTER TABLE "Provider" ADD COLUMN     "businessAddress" TEXT,
ADD COLUMN     "businessCity" TEXT,
ADD COLUMN     "businessDescription" TEXT,
ADD COLUMN     "businessPincode" TEXT,
ADD COLUMN     "businessState" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "pincode" TEXT,
ADD COLUMN     "profilePhoto" TEXT,
ADD COLUMN     "state" TEXT,
ADD COLUMN     "vehicleNumber" TEXT,
ADD COLUMN     "vehicleType" TEXT;
