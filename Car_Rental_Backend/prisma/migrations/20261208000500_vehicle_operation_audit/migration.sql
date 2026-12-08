CREATE TABLE "VehicleOperationAuditEvent" (
  "id" TEXT NOT NULL,
  "carId" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VehicleOperationAuditEvent_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VehicleOperationAuditEvent_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "VehicleOperationAuditEvent_carId_createdAt_idx" ON "VehicleOperationAuditEvent"("carId", "createdAt");
CREATE INDEX "VehicleOperationAuditEvent_actorId_createdAt_idx" ON "VehicleOperationAuditEvent"("actorId", "createdAt");
