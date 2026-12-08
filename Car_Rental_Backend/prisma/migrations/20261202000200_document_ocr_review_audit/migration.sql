-- OCR output is advisory only. These audit records contain no document text,
-- URLs, storage keys, or extracted identity values.
CREATE TABLE "DocumentReviewAuditEvent" (
  "id" TEXT NOT NULL,
  "documentId" TEXT NOT NULL,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "fromStatus" "VerificationStatus",
  "toStatus" "VerificationStatus",
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DocumentReviewAuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "DocumentReviewAuditEvent_documentId_createdAt_idx"
  ON "DocumentReviewAuditEvent"("documentId", "createdAt");
CREATE INDEX "DocumentReviewAuditEvent_actorId_createdAt_idx"
  ON "DocumentReviewAuditEvent"("actorId", "createdAt");
