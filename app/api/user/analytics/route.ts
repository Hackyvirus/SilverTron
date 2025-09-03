import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    // 1. Get current user from token
    const user = await getCurrentUser(req)
    if (!user || !user.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Get the user's profile
    const profile = await prisma.profile.findFirst({
      where: { userId: user.userId },
      select: { 
        id: true, 
        share: true, 
        accountNumber: true, 
        fullName: true,
        email: true,
        phoneNumber: true,
        role: true,
        onboarded: true,
        passportNumber: true,
        currentAddress: true,
        permanentAddress: true,
        alternateContactNumber: true,
        dateOfBirth: true,
        panNumber: true,
        aadhaarNumber: true,
        educationDetails: true,
        bloodGroup: true,
        photoFileName: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    const profileId = profile.id

    // 3. Fetch UserPerformance data (no relation, so separate query)
    const userPerformanceData = await prisma.userPerformance.findMany({
      where: { profileId },
      orderBy: { recordedAt: 'desc' },
    })

    // 4. Fetch detailed performance data from the actual performance tables
    // const [equityPerformances, optionsPerformances, intradayPerformances, totalPerformances] = await Promise.all([
    //   prisma.equityPerformance.findMany({
    //     where: { profileId },
    //     include: { profile: true },
    //     orderBy: { recordedAt: 'desc' },
    //   }),
    //   prisma.optionsPerformance.findMany({
    //     where: { profileId },
    //     include: { profile: true },
    //     orderBy: { recordedAt: 'desc' },
    //   }),
    //   prisma.intradayPerformance.findMany({
    //     where: { profileId },
    //     include: { profile: true },
    //     orderBy: { recordedAt: 'desc' },
    //   }),
    //   prisma.totalPerformance.findMany({
    //     where: { profileId },
    //     include: { profile: true },
    //     orderBy: { recordedAt: 'desc' },
    //   }),
    // ])

    // 5. Fetch withdrawal data
    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: { profileId },
      include: { profile: true },
      orderBy: { createdAt: 'desc' },
    })

    // 6. Transform UserPerformance data to match frontend interface
    // const transformUserPerformanceData = (data: any[]) => {
    //   return data.map(item => ({
    //     id: item.id,
    //     profileId: item.profileId,
    //     recordedAt: item.recordedAt.toISOString(),
    //     accountNumber: item.accountNumber,
    //     accountType: 'UserPerformance',
    //     sequence: item.sequence,
    //     totalWork: item.totalWork,
    //     share: item.share,
    //     income: item.income,
    //     withdrawal: item.withdrawal,
    //     endBalance: item.endBalance,
    //     // Calculated fields for compatibility
    //     startBalance: item.endBalance - item.income + item.withdrawal,
    //     stockLocate: 0,
    //     techFees: 0,
    //     adjFees: 0,
    //     unrealizedDelta: item.income,
    //     total: item.income,
    //     cashInOut: item.withdrawal,
    //     Transfer: 0,
    //     endUnrealized: item.income,
    //     orders: [item.totalWork],
    //     fills: [Math.floor(item.totalWork * 0.8)],
    //     qty: [item.totalWork],
    //     gross: [item.income],
    //     tradeFees: [Math.floor(item.income * 0.01)],
    //     adjNet: [item.income - Math.floor(item.income * 0.01)],
    //     profile: profile // Use the profile we fetched separately
    //   }))
    // }

    // 7. Transform detailed performance data
    // const transformDetailedPerformanceData = (data: any[]) => {
    //   return data.map(item => ({
    //     id: item.id,
    //     profileId: item.profileId,
    //     recordedAt: item.recordedAt.toISOString(),
    //     accountNumber: item.accountNumber,
    //     accountType: item.accountType,
    //     sequence: 0, // Not available in detailed performance
    //     totalWork: item.orders || 0,
    //     share: item.percentage || 0,
    //     income: item.total || 0,
    //     withdrawal: Math.abs(item.cashInOut || 0),
    //     endBalance: item.endBalance || 0,
    //     // Original detailed fields
    //     startBalance: item.startBalance || 0,
    //     stockLocate: item.stockLocate || 0,
    //     techFees: item.techFees || 0,
    //     adjFees: item.adjFees || 0,
    //     unrealizedDelta: item.unrealizedDelta || 0,
    //     total: item.total || 0,
    //     cashInOut: item.cashInOut || 0,
    //     Transfer: item.transfer || 0,
    //     endUnrealized: item.endUnrealized || 0,
    //     orders: [item.orders || 0],
    //     fills: [item.fills || 0],
    //     qty: [item.qty || 0],
    //     gross: [item.gross || 0],
    //     tradeFees: [item.tradeFees || 0],
    //     adjNet: [item.adjNet || 0],
    //     profile: item.profile
    //   }))
    // }

    // 8. Combine UserPerformance with detailed performance data or use UserPerformance as fallback
    // const equityData = equityPerformances.length > 0 
    //   ? transformDetailedPerformanceData(equityPerformances)
    //   : transformUserPerformanceData(userPerformanceData)

    // const optionsData = transformDetailedPerformanceData(optionsPerformances)
    // const intradayData = transformDetailedPerformanceData(intradayPerformances)
    // const totalData = totalPerformances.length > 0
    //   ? transformDetailedPerformanceData(totalPerformances)
    //   : transformUserPerformanceData(userPerformanceData)

    // 9. Return structured data
    return NextResponse.json({
      userPerformance: userPerformanceData,
      withdrawals: withdrawals.map(w => ({
        id: w.id,
        profileId: w.profileId,
        amount: w.amount,
        reason: w.reason,
        status: w.status,
        reviewedAt: w.reviewedAt?.toISOString() || null,
        createdAt: w.createdAt.toISOString(),
      })),
      profile: {
        id: profile.id,
        share: profile.share,
        accountNumber: profile.accountNumber,
        fullName: profile.fullName,
        email: profile.email,
      }
    })

  } catch (error) {
    console.error('❌ Error fetching user analytics:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' }, 
      { status: 500 }
    )
  }
}