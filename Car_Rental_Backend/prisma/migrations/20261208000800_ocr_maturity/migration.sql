ALTER TABLE "Documents" ADD COLUMN "ocrFieldConfidence" JSONB;
ALTER TABLE "Documents" ADD COLUMN "ocrReviewRequired" BOOLEAN NOT NULL DEFAULT true;
