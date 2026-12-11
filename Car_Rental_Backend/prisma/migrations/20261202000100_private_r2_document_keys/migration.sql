-- Additive migration: legacy URL fields remain temporarily for a controlled
-- cutover. New writes use only private R2 object-key fields.
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'UPLOADED';
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'OCR_PROCESSING';
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'MANUAL_REVIEW';
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'EXPIRED';

ALTER TABLE "Documents"
  ADD COLUMN "licenseFrontKey" TEXT,
  ADD COLUMN "licenseBackKey" TEXT,
  ADD COLUMN "idCardFrontKey" TEXT,
  ADD COLUMN "idCardBackKey" TEXT,
  ADD COLUMN "addressProofKey" TEXT,
  ADD COLUMN "ocrConfidence" DECIMAL(5,4),
  ADD COLUMN "ocrProcessedAt" TIMESTAMP(3),
  ADD COLUMN "ocrProcessorVersion" TEXT;

CREATE INDEX "Documents_status_createdAt_idx" ON "Documents"("status", "createdAt");
