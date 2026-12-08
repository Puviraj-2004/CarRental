ALTER TABLE "BookingDriver" ADD COLUMN "licenseDocumentId" TEXT;
CREATE INDEX "BookingDriver_licenseDocumentId_idx" ON "BookingDriver"("licenseDocumentId");
