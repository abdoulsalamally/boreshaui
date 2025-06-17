/*
  Warnings:

  - You are about to drop the `RoastedDesigns` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "RoastedDesigns" DROP CONSTRAINT "RoastedDesigns_userId_fkey";

-- DropTable
DROP TABLE "RoastedDesigns";

-- CreateTable
CREATE TABLE "RoastedDesign" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "originalImageUrl" TEXT NOT NULL,
    "improvedHtml" TEXT,
    "internalImprovedHtml" TEXT,
    "improvedReact" TEXT,
    "internalImprovedReact" TEXT,
    "improvements" TEXT,
    "whatsWrong" TEXT,
    "uiHighlights" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoastedDesign_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoastedDesign_userId_idx" ON "RoastedDesign"("userId");

-- AddForeignKey
ALTER TABLE "RoastedDesign" ADD CONSTRAINT "RoastedDesign_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
