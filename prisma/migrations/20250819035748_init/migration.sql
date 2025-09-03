/*
  Warnings:

  - You are about to drop the column `share` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `totalIncome` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `totalPerformance` on the `TotalPerformance` table. All the data in the column will be lost.
  - You are about to drop the column `withdra` on the `TotalPerformance` table. All the data in the column will be lost.
  - Added the required column `acc` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `accountType` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `adjFees` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `adjNet` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cashInOut` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cat` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `clr` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `comm` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ecnFee` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `endCash` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `endUnrealized` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `feeDailyInterest` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `feeDividends` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `feeMisc` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `feeShortInterest` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fills` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gross` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `misc` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `net` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nfa` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nscc` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orders` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orf` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `qty` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sec` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startBalance` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startCash` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startUnrealized` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `stockLocate` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `taf` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `techFees` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tradeFees` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `transfer` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unrealizedDelta` to the `TotalPerformance` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `endBalance` on the `TotalPerformance` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "public"."TotalPerformance" DROP COLUMN "share",
DROP COLUMN "totalIncome",
DROP COLUMN "totalPerformance",
DROP COLUMN "withdra",
ADD COLUMN     "acc" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "accountType" "public"."AccountType" NOT NULL,
ADD COLUMN     "adjFees" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "adjNet" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "cashInOut" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "cat" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "clr" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "comm" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "ecnFee" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "empShare" DOUBLE PRECISION,
ADD COLUMN     "endCash" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "endUnrealized" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "feeDailyInterest" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "feeDividends" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "feeMisc" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "feeShortInterest" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "fills" INTEGER NOT NULL,
ADD COLUMN     "gross" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "misc" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "net" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "nfa" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "nscc" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "orders" INTEGER NOT NULL,
ADD COLUMN     "orf" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "percentage" DOUBLE PRECISION,
ADD COLUMN     "qty" INTEGER NOT NULL,
ADD COLUMN     "sec" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "startBalance" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "startCash" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "startUnrealized" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "stockLocate" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "taf" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "techFees" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "total" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "tradeFees" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "tranAmount" DOUBLE PRECISION,
ADD COLUMN     "transfer" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "unrealizedDelta" DOUBLE PRECISION NOT NULL,
DROP COLUMN "endBalance",
ADD COLUMN     "endBalance" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "public"."EquityPerformance" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accountNumber" INTEGER NOT NULL,
    "accountType" "public"."AccountType" NOT NULL,
    "orders" INTEGER NOT NULL,
    "fills" INTEGER NOT NULL,
    "qty" INTEGER NOT NULL,
    "startCash" DOUBLE PRECISION NOT NULL,
    "startUnrealized" DOUBLE PRECISION NOT NULL,
    "startBalance" DOUBLE PRECISION NOT NULL,
    "gross" DOUBLE PRECISION NOT NULL,
    "comm" DOUBLE PRECISION NOT NULL,
    "ecnFee" DOUBLE PRECISION NOT NULL,
    "sec" DOUBLE PRECISION NOT NULL,
    "orf" DOUBLE PRECISION NOT NULL,
    "cat" DOUBLE PRECISION NOT NULL,
    "taf" DOUBLE PRECISION NOT NULL,
    "nfa" DOUBLE PRECISION NOT NULL,
    "nscc" DOUBLE PRECISION NOT NULL,
    "acc" DOUBLE PRECISION NOT NULL,
    "clr" DOUBLE PRECISION NOT NULL,
    "misc" DOUBLE PRECISION NOT NULL,
    "tradeFees" DOUBLE PRECISION NOT NULL,
    "net" DOUBLE PRECISION NOT NULL,
    "feeDailyInterest" DOUBLE PRECISION NOT NULL,
    "feeDividends" DOUBLE PRECISION NOT NULL,
    "feeMisc" DOUBLE PRECISION NOT NULL,
    "feeShortInterest" DOUBLE PRECISION NOT NULL,
    "stockLocate" DOUBLE PRECISION NOT NULL,
    "techFees" DOUBLE PRECISION NOT NULL,
    "adjFees" DOUBLE PRECISION NOT NULL,
    "adjNet" DOUBLE PRECISION NOT NULL,
    "unrealizedDelta" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "cashInOut" DOUBLE PRECISION NOT NULL,
    "transfer" DOUBLE PRECISION NOT NULL,
    "endCash" DOUBLE PRECISION NOT NULL,
    "endUnrealized" DOUBLE PRECISION NOT NULL,
    "endBalance" DOUBLE PRECISION NOT NULL,
    "percentage" DOUBLE PRECISION,
    "empShare" DOUBLE PRECISION,
    "tranAmount" DOUBLE PRECISION,

    CONSTRAINT "EquityPerformance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."OptionsPerformance" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accountNumber" INTEGER NOT NULL,
    "accountType" "public"."AccountType" NOT NULL,
    "orders" INTEGER NOT NULL,
    "fills" INTEGER NOT NULL,
    "qty" INTEGER NOT NULL,
    "startCash" DOUBLE PRECISION NOT NULL,
    "startUnrealized" DOUBLE PRECISION NOT NULL,
    "startBalance" DOUBLE PRECISION NOT NULL,
    "gross" DOUBLE PRECISION NOT NULL,
    "comm" DOUBLE PRECISION NOT NULL,
    "ecnFee" DOUBLE PRECISION NOT NULL,
    "sec" DOUBLE PRECISION NOT NULL,
    "orf" DOUBLE PRECISION NOT NULL,
    "cat" DOUBLE PRECISION NOT NULL,
    "taf" DOUBLE PRECISION NOT NULL,
    "nfa" DOUBLE PRECISION NOT NULL,
    "nscc" DOUBLE PRECISION NOT NULL,
    "acc" DOUBLE PRECISION NOT NULL,
    "clr" DOUBLE PRECISION NOT NULL,
    "misc" DOUBLE PRECISION NOT NULL,
    "tradeFees" DOUBLE PRECISION NOT NULL,
    "net" DOUBLE PRECISION NOT NULL,
    "feeDailyInterest" DOUBLE PRECISION NOT NULL,
    "feeDividends" DOUBLE PRECISION NOT NULL,
    "feeMisc" DOUBLE PRECISION NOT NULL,
    "feeShortInterest" DOUBLE PRECISION NOT NULL,
    "stockLocate" DOUBLE PRECISION NOT NULL,
    "techFees" DOUBLE PRECISION NOT NULL,
    "adjFees" DOUBLE PRECISION NOT NULL,
    "adjNet" DOUBLE PRECISION NOT NULL,
    "unrealizedDelta" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "cashInOut" DOUBLE PRECISION NOT NULL,
    "transfer" DOUBLE PRECISION NOT NULL,
    "endCash" DOUBLE PRECISION NOT NULL,
    "endUnrealized" DOUBLE PRECISION NOT NULL,
    "endBalance" DOUBLE PRECISION NOT NULL,
    "percentage" DOUBLE PRECISION,
    "empShare" DOUBLE PRECISION,
    "tranAmount" DOUBLE PRECISION,

    CONSTRAINT "OptionsPerformance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."IntradayPerformance" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accountNumber" INTEGER NOT NULL,
    "accountType" "public"."AccountType" NOT NULL,
    "orders" INTEGER NOT NULL,
    "fills" INTEGER NOT NULL,
    "qty" INTEGER NOT NULL,
    "startCash" DOUBLE PRECISION NOT NULL,
    "startUnrealized" DOUBLE PRECISION NOT NULL,
    "startBalance" DOUBLE PRECISION NOT NULL,
    "gross" DOUBLE PRECISION NOT NULL,
    "comm" DOUBLE PRECISION NOT NULL,
    "ecnFee" DOUBLE PRECISION NOT NULL,
    "sec" DOUBLE PRECISION NOT NULL,
    "orf" DOUBLE PRECISION NOT NULL,
    "cat" DOUBLE PRECISION NOT NULL,
    "taf" DOUBLE PRECISION NOT NULL,
    "nfa" DOUBLE PRECISION NOT NULL,
    "nscc" DOUBLE PRECISION NOT NULL,
    "acc" DOUBLE PRECISION NOT NULL,
    "clr" DOUBLE PRECISION NOT NULL,
    "misc" DOUBLE PRECISION NOT NULL,
    "tradeFees" DOUBLE PRECISION NOT NULL,
    "net" DOUBLE PRECISION NOT NULL,
    "feeDailyInterest" DOUBLE PRECISION NOT NULL,
    "feeDividends" DOUBLE PRECISION NOT NULL,
    "feeMisc" DOUBLE PRECISION NOT NULL,
    "feeShortInterest" DOUBLE PRECISION NOT NULL,
    "stockLocate" DOUBLE PRECISION NOT NULL,
    "techFees" DOUBLE PRECISION NOT NULL,
    "adjFees" DOUBLE PRECISION NOT NULL,
    "adjNet" DOUBLE PRECISION NOT NULL,
    "unrealizedDelta" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "cashInOut" DOUBLE PRECISION NOT NULL,
    "transfer" DOUBLE PRECISION NOT NULL,
    "endCash" DOUBLE PRECISION NOT NULL,
    "endUnrealized" DOUBLE PRECISION NOT NULL,
    "endBalance" DOUBLE PRECISION NOT NULL,
    "percentage" DOUBLE PRECISION,
    "empShare" DOUBLE PRECISION,
    "tranAmount" DOUBLE PRECISION,

    CONSTRAINT "IntradayPerformance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserPerformance" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accountNumber" INTEGER NOT NULL,
    "totalWork" INTEGER NOT NULL,
    "share" INTEGER NOT NULL,
    "income" INTEGER NOT NULL,
    "withdrawal" INTEGER NOT NULL,
    "endBalance" INTEGER NOT NULL,

    CONSTRAINT "UserPerformance_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."EquityPerformance" ADD CONSTRAINT "EquityPerformance_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OptionsPerformance" ADD CONSTRAINT "OptionsPerformance_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."IntradayPerformance" ADD CONSTRAINT "IntradayPerformance_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
