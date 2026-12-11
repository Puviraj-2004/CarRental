-- Replace the customer-facing USER name while preserving existing assignments,
-- then add the operational and governance roles.
ALTER TYPE "Role" RENAME VALUE 'USER' TO 'CUSTOMER';
ALTER TYPE "Role" ADD VALUE 'STAFF';
ALTER TYPE "Role" ADD VALUE 'SUPER_ADMIN';

CREATE TYPE "ConfigurationPolicyCategory" AS ENUM ('BOOKING', 'BRANCH', 'DOCUMENT', 'NOTIFICATION');
CREATE TYPE "ConfigurationPolicyStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

CREATE TABLE "ConfigurationPolicy" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "category" "ConfigurationPolicyCategory" NOT NULL,
  "description" TEXT NOT NULL,
  "activeVersion" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ConfigurationPolicy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ConfigurationPolicyVersion" (
  "id" TEXT NOT NULL,
  "policyId" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "status" "ConfigurationPolicyStatus" NOT NULL DEFAULT 'DRAFT',
  "value" JSONB NOT NULL,
  "effectiveFrom" TIMESTAMP(3),
  "publishedAt" TIMESTAMP(3),
  "createdById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ConfigurationPolicyVersion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ConfigurationAuditEvent" (
  "id" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "policyId" TEXT,
  "action" TEXT NOT NULL,
  "beforeValue" JSONB,
  "afterValue" JSONB,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ConfigurationAuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ConfigurationPolicy_key_key" ON "ConfigurationPolicy"("key");
CREATE UNIQUE INDEX "ConfigurationPolicyVersion_policyId_version_key" ON "ConfigurationPolicyVersion"("policyId", "version");
CREATE INDEX "ConfigurationPolicy_category_idx" ON "ConfigurationPolicy"("category");
CREATE INDEX "ConfigurationPolicyVersion_policyId_status_idx" ON "ConfigurationPolicyVersion"("policyId", "status");
CREATE INDEX "ConfigurationPolicyVersion_effectiveFrom_idx" ON "ConfigurationPolicyVersion"("effectiveFrom");
CREATE INDEX "ConfigurationAuditEvent_policyId_createdAt_idx" ON "ConfigurationAuditEvent"("policyId", "createdAt");
CREATE INDEX "ConfigurationAuditEvent_actorId_createdAt_idx" ON "ConfigurationAuditEvent"("actorId", "createdAt");

ALTER TABLE "ConfigurationPolicyVersion"
  ADD CONSTRAINT "ConfigurationPolicyVersion_policyId_fkey"
  FOREIGN KEY ("policyId") REFERENCES "ConfigurationPolicy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ConfigurationPolicyVersion"
  ADD CONSTRAINT "ConfigurationPolicyVersion_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ConfigurationAuditEvent"
  ADD CONSTRAINT "ConfigurationAuditEvent_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
