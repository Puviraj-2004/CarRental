ALTER TYPE "CarStatus" ADD VALUE IF NOT EXISTS 'MAINTENANCE';

CREATE TYPE "MaintenanceStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TYPE "InspectionType" AS ENUM ('PICKUP', 'RETURN');

ALTER TABLE "Car" ADD COLUMN "odometerKm" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Car" ADD COLUMN "fuelLevelPercent" INTEGER;

CREATE TABLE "MaintenanceRecord" (
  "id" TEXT NOT NULL,
  "carId" TEXT NOT NULL,
  "status" "MaintenanceStatus" NOT NULL DEFAULT 'SCHEDULED',
  "reason" TEXT NOT NULL,
  "notes" TEXT,
  "scheduledAt" TIMESTAMP(3),
  "startedAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdBy" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MaintenanceRecord_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MaintenanceRecord_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "MaintenanceRecord_carId_status_idx" ON "MaintenanceRecord"("carId", "status");

CREATE TABLE "VehicleInspection" (
  "id" TEXT NOT NULL,
  "carId" TEXT NOT NULL,
  "bookingId" TEXT,
  "type" "InspectionType" NOT NULL,
  "odometerKm" INTEGER NOT NULL,
  "fuelLevelPercent" INTEGER,
  "notes" TEXT,
  "createdBy" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VehicleInspection_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VehicleInspection_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "VehicleInspection_carId_createdAt_idx" ON "VehicleInspection"("carId", "createdAt");
CREATE INDEX "VehicleInspection_bookingId_idx" ON "VehicleInspection"("bookingId");

CREATE TABLE "InspectionPhoto" (
  "id" TEXT NOT NULL,
  "inspectionId" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "publicId" TEXT,
  "label" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InspectionPhoto_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "InspectionPhoto_inspectionId_fkey" FOREIGN KEY ("inspectionId") REFERENCES "VehicleInspection"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "InspectionPhoto_inspectionId_idx" ON "InspectionPhoto"("inspectionId");
