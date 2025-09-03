import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import { PrismaClient, AccountType } from '@prisma/client'

export const config = {
  api: {
    bodyParser: false,
  },
}

const prisma = new PrismaClient()

async function parseFormData(req: NextRequest): Promise<{ file: Buffer }> {
  const formData = await req.formData()
  const file = formData.get('file') as File
  if (!file) throw new Error('No file found in form data')
  const arrayBuffer = await file.arrayBuffer()
  return { file: Buffer.from(arrayBuffer) }
}

function parseExcel(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  return XLSX.utils.sheet_to_json<Record<string, any>>(sheet, {
    defval: '',
    raw: false,
  })
}

function parseCurrency(value: any): number {
  if (typeof value !== 'string') return Number(value) || 0
  const normalized = value.replace(/,/g, '').replace(/\((.*)\)/, '-$1')
  const parsed = parseFloat(normalized)
  return isNaN(parsed) ? 0 : parsed
}

function parseAccountType(raw: string): AccountType {
  const val = (raw || '').trim()
  if (['Eq', 'Op', 'In', 'Total'].includes(val)) return val as AccountType
  return 'Total'
}

function getModelByType(type: string) {
  const normalizedType = type?.trim() || 'Total'
  switch (normalizedType) {
    case 'Eq': return prisma.equityPerformance
    case 'Op': return prisma.optionsPerformance
    case 'In': return prisma.intradayPerformance
    default: return prisma.totalPerformance
  }
}

const COLUMN_MAPPING: Record<string, string> = {
  'Account': 'accountNumber',
  'Type': 'accountType',
  'Orders': 'orders',
  'Fills': 'fills',
  'Qty': 'qty',
  'Start Cash': 'startCash',
  'Start Unrealized': 'startUnrealized',
  'Start Balance': 'startBalance',
  'Trade Fees': 'tradeFees',
  'Net': 'net',
  'Adj Fees': 'adjFees',
  'Adj Net': 'adjNet',
  'Unrealized Δ': 'unrealizedDelta',
  'Total Δ': 'totalWork',
  'Transfers': 'transfer',
  'End Cash': 'endCash',
  'End Unrealized': 'endUnrealized',
  'End Balance': 'endBalance',
  'Gross': 'gross',
  'Comm': 'comm',
  'Ecn Fee': 'ecnFee',
  'SEC': 'sec',
  'ORF': 'orf',
  'CAT': 'cat',
  'TAF': 'taf',
  'NFA': 'nfa',
  'NSCC': 'nscc',
  'Acc': 'acc',
  'Clr': 'clr',
  'Misc': 'misc',
  'Fee: DailyInterest': 'feeDailyInterest',
  'Fee: Dividends': 'feeDividends',
  'Fee: Misc': 'feeMisc',
  'Fee: Short Interest': 'feeShortInterest',
  'Fee: Stock Locate': 'stockLocate',
  'Fee: Technology': 'techFees',
  'Transfer: Cash In/Out': 'cashInOut',
}

function cleanAndValidateRow(row: Record<string, any>) {
  const cleanRow: Record<string, any> = {}
  for (const [key, value] of Object.entries(row)) {
    if (key.includes('----') || key.includes('boundary') || key.startsWith('__EMPTY')) continue
    if (typeof value === 'string' && (value.includes('\x00') || value.includes('PK\x01\x02'))) continue

    const cleanKey = key.trim()
    const cleanValue = typeof value === 'string' ? value.trim() : value
    const mappedKey = COLUMN_MAPPING[cleanKey] || cleanKey
    cleanRow[mappedKey] = cleanValue
  }
  return cleanRow
}

export async function POST(req: NextRequest) {
  try {
    const { file } = await parseFormData(req)
    const rawData = parseExcel(file)

    let successCount = 0
    let skipCount = 0

    const adminUser = await prisma.user.findFirst({
      where: { profile: { role: 'admin' } },
    })

    // 👉 Track balances in memory
    const balances: Record<string, number> = {}

    // 👉 Group rows by accountNumber
    const grouped: Record<string, any[]> = {}
    for (const rawRow of rawData) {
      const row = cleanAndValidateRow(rawRow)
      const accountNumber = Number(row.accountNumber)
      if (!accountNumber || isNaN(accountNumber)) continue

      if (!grouped[accountNumber]) grouped[accountNumber] = []
      grouped[accountNumber].push(row)
    }

    // 👉 Process each account only once
    for (const [accountNumberStr, rows] of Object.entries(grouped)) {
      const accountNumber = Number(accountNumberStr)

      let rowToUse: any
      if (rows.length === 1) {
        rowToUse = rows[0]
      } else {
        // pick the blank type row if exists
        rowToUse = rows.find(r => !r.accountType || r.accountType.trim() === '') || rows[rows.length - 1]
      }

      if (!rowToUse) {
        skipCount++
        continue
      }

      const profile = await prisma.profile.findFirst({
        where: { accountNumber: String(accountNumber) },
      })
      if (!profile) {
        skipCount++
        continue
      }

      const accountType = parseAccountType(rowToUse.accountType)
      const model = getModelByType(accountType)

      // ---- Save detailed performance ----
      const dataToInsert = {
        profileId: profile.id,
        recordedAt: new Date(),
        accountNumber,
        accountType,
        orders: parseCurrency(rowToUse.orders),
        fills: parseCurrency(rowToUse.fills),
        qty: parseCurrency(rowToUse.qty),
        startBalance: parseCurrency(rowToUse.startBalance),
        startCash: parseCurrency(rowToUse.startCash),
        startUnrealized: parseCurrency(rowToUse.startUnrealized),
        stockLocate: parseCurrency(rowToUse.stockLocate),
        techFees: parseCurrency(rowToUse.techFees),
        adjFees: parseCurrency(rowToUse.adjFees),
        unrealizedDelta: parseCurrency(rowToUse.unrealizedDelta),
        total: parseCurrency(rowToUse.totalWork),
        cashInOut: parseCurrency(rowToUse.cashInOut),
        transfer: parseCurrency(rowToUse.transfer),
        endUnrealized: parseCurrency(rowToUse.endUnrealized),
        endBalance: parseCurrency(rowToUse.endBalance),
        endCash: parseCurrency(rowToUse.endCash),
        net: parseCurrency(rowToUse.net),
        tradeFees: parseCurrency(rowToUse.tradeFees),
        adjNet: parseCurrency(rowToUse.adjNet),
        gross: parseCurrency(rowToUse.gross),
        comm: parseCurrency(rowToUse.comm),
        ecnFee: parseCurrency(rowToUse.ecnFee),
        sec: parseCurrency(rowToUse.sec),
        orf: parseCurrency(rowToUse.orf),
        cat: parseCurrency(rowToUse.cat),
        taf: parseCurrency(rowToUse.taf),
        nfa: parseCurrency(rowToUse.nfa),
        nscc: parseCurrency(rowToUse.nscc),
        acc: parseCurrency(rowToUse.acc),
        clr: parseCurrency(rowToUse.clr),
        misc: parseCurrency(rowToUse.misc),
        feeDailyInterest: parseCurrency(rowToUse.feeDailyInterest),
        feeDividends: parseCurrency(rowToUse.feeDividends),
        feeMisc: parseCurrency(rowToUse.feeMisc),
        feeShortInterest: parseCurrency(rowToUse.feeShortInterest),
      }

      await (model as any).create({ data: dataToInsert })
      successCount++

      // ---- UserPerformance Ledger Calculation ----
      const lastPerf = await prisma.userPerformance.findFirst({
        where: { profileId: profile.id, accountNumber },
        orderBy: { sequence: 'desc' },
      })

      const withdrawalRequest = await prisma.withdrawalRequest.findFirst({
        where: {
          profileId: profile.id,
          status: "approved",
        },
        orderBy: { createdAt: "desc" },
      })

      let startSequence = lastPerf?.sequence ?? -1
      const prevEndBalance = balances[profile.id] ?? 0
      const totalWork = parseCurrency(rowToUse.totalWork || 0)
      const share = profile.share ?? 0
      const withdrawal = withdrawalRequest?.amount ? Math.floor(withdrawalRequest.amount) : 0

      let income = 0
      let endBalance = prevEndBalance

      if (totalWork >= 0) {
        income = Math.floor((totalWork * share) / 100)
        endBalance = prevEndBalance + income - withdrawal
      } else {
        income = 0
        endBalance = prevEndBalance + totalWork - withdrawal
      }

      startSequence++ // increment
      await prisma.userPerformance.create({
        data: {
          profileId: profile.id,
          accountNumber,
          sequence: startSequence,
          totalWork,
          share,
          income,
          withdrawal,
          endBalance,
          recordedAt: new Date(),
        },
      })

      balances[profile.id] = endBalance // update running balance

      // ---- Send notification ----
      if (adminUser && profile.userId) {
        await prisma.notification.create({
          data: {
            type: 'performance_upload',
            message: `📊 Performance data has been uploaded for account ${accountNumber}.`,
            senderId: adminUser.id,
            recipientId: profile.userId,
          },
        })
      }
    }

    return NextResponse.json({
      message: '✅ Upload completed',
      summary: {
        total: rawData.length,
        successful: successCount,
        skipped: skipCount,
      },
    })
  } catch (error) {
    console.error('❌ Upload failed:', error)
    return NextResponse.json(
      { error: `Upload failed: ${(error as Error).message}` },
      { status: 500 }
    )
  }
}
