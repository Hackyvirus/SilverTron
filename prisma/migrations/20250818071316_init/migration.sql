/*
  Warnings:

  - You are about to drop the column `accountType` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the `EquityPerformance` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `IntradayPerformance` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OptionsPerformance` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."EquityPerformance" DROP CONSTRAINT "EquityPerformance_profileId_fkey";

-- DropForeignKey
ALTER TABLE "public"."IntradayPerformance" DROP CONSTRAINT "IntradayPerformance_profileId_fkey";

-- DropForeignKey
ALTER TABLE "public"."OptionsPerformance" DROP CONSTRAINT "OptionsPerformance_profileId_fkey";

-- AlterTable
ALTER TABLE "public"."TotalPerformance" DROP COLUMN "accountType";

-- DropTable
DROP TABLE "public"."EquityPerformance";

-- DropTable
DROP TABLE "public"."IntradayPerformance";

-- DropTable
DROP TABLE "public"."OptionsPerformance";

-- DropEnum
DROP TYPE "public"."AccountType";
