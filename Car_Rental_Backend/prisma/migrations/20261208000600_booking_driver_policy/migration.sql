CREATE TYPE "DriverRole" AS ENUM ('PRIMARY', 'ADDITIONAL');
CREATE TYPE "DriverEligibilityStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "BookingDriver" (
  "id" TEXT NOT NULL,
  "bookingId" TEXT NOT NULL,
  "role" "DriverRole" NOT NULL,
  "fullName" TEXT NOT NULL,
  "email" TEXT,
  "phone" TEXT,
  "dateOfBirth" TIMESTAMP(3) NOT NULL,
  "licenseNumber" TEXT NOT NULL,
  "licenseExpiry" TIMESTAMP(3) NOT NULL,
  "licenseCountry" TEXT NOT NULL,
  "consentAt" TIMESTAMP(3),
  "status" "DriverEligibilityStatus" NOT NULL DEFAULT 'PENDING',
  "rejectionReason" TEXT,
  "reviewedBy" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "BookingDriver_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "BookingDriver_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "BookingDriver_bookingId_role_key" ON "BookingDriver"("bookingId", "role");
CREATE INDEX "BookingDriver_bookingId_status_idx" ON "BookingDriver"("bookingId", "status");
CREATE INDEX "BookingDriver_licenseNumber_idx" ON "BookingDriver"("licenseNumber");
