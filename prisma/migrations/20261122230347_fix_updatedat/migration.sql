-- AlterTable
ALTER TABLE "Embedding" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "MediaJob" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Submission" ALTER COLUMN "updatedAt" DROP DEFAULT;
