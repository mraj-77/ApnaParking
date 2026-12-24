CREATE TABLE "pending_users" (
  "email" TEXT PRIMARY KEY,
  "data" JSONB NOT NULL,
  "otpHash" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "expiresAt" TIMESTAMP(3) NOT NULL
);
