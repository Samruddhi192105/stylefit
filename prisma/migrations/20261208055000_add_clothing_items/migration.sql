CREATE TYPE "ClothingCategory" AS ENUM ('TOPS', 'BOTTOMS', 'DRESSES', 'SHOES', 'ACCESSORIES', 'OTHER');

CREATE TABLE "ClothingItem" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "category" "ClothingCategory" NOT NULL DEFAULT 'OTHER',
    "imageUrl" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "ClothingItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ClothingItem_publicId_key" ON "ClothingItem"("publicId");
CREATE INDEX "ClothingItem_userId_category_createdAt_idx" ON "ClothingItem"("userId", "category", "createdAt");

ALTER TABLE "ClothingItem"
ADD CONSTRAINT "ClothingItem_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
