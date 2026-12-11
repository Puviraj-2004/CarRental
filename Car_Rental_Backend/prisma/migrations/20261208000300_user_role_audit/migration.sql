CREATE TABLE "UserRoleAuditEvent" (
  "id" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "targetUserId" TEXT NOT NULL,
  "fromRole" "Role" NOT NULL,
  "toRole" "Role" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserRoleAuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "UserRoleAuditEvent_targetUserId_createdAt_idx" ON "UserRoleAuditEvent"("targetUserId", "createdAt");
CREATE INDEX "UserRoleAuditEvent_actorId_createdAt_idx" ON "UserRoleAuditEvent"("actorId", "createdAt");
