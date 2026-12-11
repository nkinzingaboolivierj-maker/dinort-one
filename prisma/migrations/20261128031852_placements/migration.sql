-- CreateEnum
CREATE TYPE "PlacementStatus" AS ENUM ('PENDING_REVIEW', 'REVIEWED', 'NEEDS_MORE_EVIDENCE', 'DECLINED');

-- CreateTable
CREATE TABLE "Placement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "level" TEXT,
    "score" DOUBLE PRECISION NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "detail" JSONB NOT NULL DEFAULT '{}',
    "status" "PlacementStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "intent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Placement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Placement_userId_createdAt_idx" ON "Placement"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Placement_status_createdAt_idx" ON "Placement"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Placement_kind_subject_idx" ON "Placement"("kind", "subject");

-- AddForeignKey
ALTER TABLE "Placement" ADD CONSTRAINT "Placement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
