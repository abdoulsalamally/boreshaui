/*
  Warnings:

  - You are about to drop the `RoastedDesign` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "RoastedDesign" DROP CONSTRAINT "RoastedDesign_userId_fkey";

-- DropTable
DROP TABLE "RoastedDesign";

-- CreateTable
CREATE TABLE "RoastedDesigns" (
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

    CONSTRAINT "RoastedDesigns_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoastedDesigns_userId_idx" ON "RoastedDesigns"("userId");

-- AddForeignKey
ALTER TABLE "RoastedDesigns" ADD CONSTRAINT "RoastedDesigns_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
