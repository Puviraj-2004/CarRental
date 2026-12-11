CREATE TYPE "TransferStatus" AS ENUM ('REQUESTED', 'IN_TRANSIT', 'RECEIVED', 'CANCELLED');
CREATE TABLE "Branch" (
 "id" TEXT PRIMARY KEY, "name" TEXT NOT NULL UNIQUE, "address" TEXT NOT NULL,
 "phone" TEXT NOT NULL, "hours" TEXT NOT NULL, "active" BOOLEAN NOT NULL DEFAULT true
);
ALTER TABLE "Car" ADD COLUMN "branchId" TEXT REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TABLE "VehicleTransfer" (
 "id" TEXT PRIMARY KEY, "carId" TEXT NOT NULL REFERENCES "Car"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "fromBranchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "toBranchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "status" "TransferStatus" NOT NULL DEFAULT 'REQUESTED', "requestedBy" TEXT NOT NULL,
 "dispatchedBy" TEXT, "receivedBy" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "VehicleTransfer_carId_status_idx" ON "VehicleTransfer"("carId", "status");
CREATE UNIQUE INDEX "VehicleTransfer_one_open_per_car" ON "VehicleTransfer"("carId") WHERE "status" IN ('REQUESTED', 'IN_TRANSIT');
CREATE TABLE "FleetMovementEvent" (
 "id" TEXT PRIMARY KEY, "carId" TEXT NOT NULL, "transferId" TEXT, "actorId" TEXT NOT NULL,
 "action" TEXT NOT NULL, "fromBranchId" TEXT, "toBranchId" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "FleetMovementEvent_carId_createdAt_idx" ON "FleetMovementEvent"("carId", "createdAt");
ALTER TABLE "Booking" ADD COLUMN "pickupBranchId" TEXT REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD COLUMN "returnBranchId" TEXT REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD COLUMN "dropFee" DECIMAL(10,2) NOT NULL DEFAULT 0;
CREATE TABLE "DropRule" (
 "id" TEXT PRIMARY KEY,
 "fromBranchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "toBranchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "fee" DECIMAL(10,2) NOT NULL CHECK ("fee" >= 0), "enabled" BOOLEAN NOT NULL DEFAULT false,
 CONSTRAINT "DropRule_fromBranchId_toBranchId_key" UNIQUE ("fromBranchId", "toBranchId")
);
