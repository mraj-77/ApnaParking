-- Optional PostgreSQL-level protection against overlapping active reservations.
-- Run this AFTER the first Prisma migration has created the Booking table:
--   psql -d findmyspot -f backend/prisma/constraints.sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE "Booking"
ADD CONSTRAINT "booking_no_overlapping_active_slot"
EXCLUDE USING gist (
  "slotId" WITH =,
  tstzrange("startTime", "endTime", '[)') WITH &&
)
WHERE ("status" IN ('PENDING_PAYMENT', 'CONFIRMED'));
