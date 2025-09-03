/*
  Warnings:

  - Added the required column `sequence` to the `UserPerformance` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."UserPerformance" ADD COLUMN     "sequence" INTEGER NOT NULL;
