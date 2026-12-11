ALTER TABLE "User" ADD COLUMN "branchId" TEXT;

CREATE INDEX "User_branchId_role_idx" ON "User"("branchId", "role");

ALTER TABLE "User" ADD CONSTRAINT "User_branchId_fkey"
  FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
