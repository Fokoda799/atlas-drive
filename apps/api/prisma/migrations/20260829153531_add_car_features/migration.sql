/*
  Warnings:

  - You are about to drop the column `airConditioning` on the `Car` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "CarFeature" AS ENUM ('AIR_CONDITIONING', 'BACKUP_CAMERA', 'CRUISE_CONTROL', 'BLUETOOTH', 'START_STOP', 'GPS', 'PARKING_SENSORS', 'USB', 'APPLE_CARPLAY', 'ANDROID_AUTO', 'CHILD_SEAT', 'KEYLESS_ENTRY', 'AUTOMATIC_CLIMATE_CONTROL');

-- AlterTable
ALTER TABLE "Car" DROP COLUMN "airConditioning",
ADD COLUMN     "features" "CarFeature"[] DEFAULT ARRAY[]::"CarFeature"[];
