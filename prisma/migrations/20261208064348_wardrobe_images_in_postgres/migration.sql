-- AlterTable
ALTER TABLE "ClothingItem" ADD COLUMN     "imageData" BYTEA,
ALTER COLUMN "imageUrl" DROP NOT NULL,
ALTER COLUMN "publicId" DROP NOT NULL;
