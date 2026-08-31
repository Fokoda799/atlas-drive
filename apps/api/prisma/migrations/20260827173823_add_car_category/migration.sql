/*
  Warnings:

  - Added the required column `category` to the `Car` table without a default value. This is not possible if the table is not empty.
  - Added the required column `doors` to the `Car` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CarCategory" AS ENUM ('ECONOMY', 'COMPACT', 'SEDAN', 'SUV', 'FAMILY', 'LUXURY');

-- AlterEnum
ALTER TYPE "CarStatus" ADD VALUE 'UNAVAILABLE';

-- AlterTable
ALTER TABLE "Car" ADD COLUMN     "category" "CarCategory" NOT NULL,
ADD COLUMN     "doors" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "Car_category_idx" ON "Car"("category");
