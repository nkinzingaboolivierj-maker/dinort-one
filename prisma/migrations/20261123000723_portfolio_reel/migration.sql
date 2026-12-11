-- CreateTable
CREATE TABLE "PortfolioReel" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'Showreel',
    "status" "MediaJobStatus" NOT NULL DEFAULT 'QUEUED',
    "plan" JSONB NOT NULL DEFAULT '{}',
    "targetSec" INTEGER NOT NULL DEFAULT 60,
    "durationSec" DOUBLE PRECISION,
    "storageKey" TEXT,
    "sizeBytes" INTEGER,
    "error" TEXT,
    "renderMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortfolioReel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PortfolioReel_userId_createdAt_idx" ON "PortfolioReel"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "PortfolioReel" ADD CONSTRAINT "PortfolioReel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
