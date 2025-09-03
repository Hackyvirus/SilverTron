/*
  Warnings:

  - You are about to drop the column `acc` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `adjFees` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `adjNet` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `cashInOut` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `cat` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `clr` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `comm` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `ecnFee` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `empShare` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `endCash` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `endUnrealized` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `feeDailyInterest` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `feeDividends` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `feeMisc` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `feeShortInterest` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `fills` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `gross` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `misc` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `net` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `nfa` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `nscc` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `orders` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `orf` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `percentage` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `qty` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `sec` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `startBalance` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `startCash` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `startUnrealized` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `stockLocate` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `taf` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `techFees` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `total` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `tradeFees` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `tranAmount` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `transfer` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `unrealizedDelta` on the `TotalPerformance` table. All the data in the column will be lost.
  - The `endBalance` column on the `TotalPerformance` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."AccountType" AS ENUM ('Eq', 'Op', 'In', 'Total');

-- AlterTable
ALTER TABLE "public"."TotalPerformance" DROP COLUMN "acc",
DROP COLUMN "adjFees",
DROP COLUMN "adjNet",
DROP COLUMN "cashInOut",
DROP COLUMN "cat",
DROP COLUMN "clr",
DROP COLUMN "comm",
DROP COLUMN "ecnFee",
DROP COLUMN "empShare",
DROP COLUMN "endCash",
DROP COLUMN "endUnrealized",
DROP COLUMN "feeDailyInterest",
DROP COLUMN "feeDividends",
DROP COLUMN "feeMisc",
DROP COLUMN "feeShortInterest",
DROP COLUMN "fills",
DROP COLUMN "gross",
DROP COLUMN "misc",
DROP COLUMN "net",
DROP COLUMN "nfa",
DROP COLUMN "nscc",
DROP COLUMN "orders",
DROP COLUMN "orf",
DROP COLUMN "percentage",
DROP COLUMN "qty",
DROP COLUMN "sec",
DROP COLUMN "startBalance",
DROP COLUMN "startCash",
DROP COLUMN "startUnrealized",
DROP COLUMN "stockLocate",
DROP COLUMN "taf",
DROP COLUMN "techFees",
DROP COLUMN "total",
DROP COLUMN "tradeFees",
DROP COLUMN "tranAmount",
DROP COLUMN "transfer",
DROP COLUMN "unrealizedDelta",
ADD COLUMN     "share" INTEGER[],
ADD COLUMN     "totalIncome" INTEGER[],
ADD COLUMN     "totalPerformance" INTEGER[],
ADD COLUMN     "withdra" INTEGER[],
DROP COLUMN "endBalance",
ADD COLUMN     "endBalance" INTEGER[];
