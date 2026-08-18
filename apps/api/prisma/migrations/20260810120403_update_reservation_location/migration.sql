/*
  Warnings:

  - You are about to drop the column `pickupLocationId` on the `Reservation` table. All the data in the column will be lost.
  - You are about to drop the `Location` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `pickupCity` to the `Reservation` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Reservation" DROP CONSTRAINT "Reservation_pickupLocationId_fkey";

-- DropIndex
DROP INDEX "Reservation_pickupLocationId_idx";

-- AlterTable
ALTER TABLE "Reservation" DROP COLUMN "pickupLocationId",
ADD COLUMN     "pickupAddress" TEXT,
ADD COLUMN     "pickupCity" TEXT NOT NULL;

-- DropTable
DROP TABLE "Location";
