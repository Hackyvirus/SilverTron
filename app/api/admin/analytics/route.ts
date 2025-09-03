// /api/admin/analytics/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(req: NextRequest) {
    try {
        // --- Auth ---
        const me = await getCurrentUser(req);
        if (!me?.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const myProfile = await prisma.profile.findFirst({
            where: { userId: me.userId },
            select: { id: true, role: true },
        });

        if (!myProfile) {
            return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
        }
        if (myProfile.role !== 'admin') {
            return NextResponse.json({ error: 'Admin Request Only' }, { status: 403 });
        }

        // --- Query params ---
        const url = req.nextUrl;
        const page = Math.max(parseInt(url.searchParams.get('page') || '1', 10), 1);
        const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '100', 10), 1), 500);
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const startDateParam = url.searchParams.get('startDate');
        const endDateParam = url.searchParams.get('endDate');

        const startDate = startDateParam ? new Date(startDateParam) : null;
        const endDate = endDateParam ? new Date(endDateParam) : null;

        // --- Pull all profiles (you can scope this if needed) ---
        const whereProfile = search
            ? {
                OR: [
                    { fullName: { contains: search, mode: Prisma.QueryMode.insensitive } },
                    { email: { contains: search, mode: Prisma.QueryMode.insensitive } },
                    { accountNumber: { contains: search } },
                ],
            }
            : {};

        const totalProfiles = await prisma.profile.count({ where: whereProfile });

        const profiles = await prisma.profile.findMany({
            where: whereProfile,
            orderBy: { createdAt: 'asc' },
            skip: (page - 1) * limit,
            take: limit,
            select: {
                id: true,
                share: true,
                accountNumber: true,
                fullName: true,
                email: true,
            },
        });

        if (profiles.length === 0) {
            return NextResponse.json(
                {
                    users: [],
                    totalUsers: 0,
                    totalActiveUsers: 0,
                    meta: { page, limit, total: 0 },
                },
                { headers: { 'Cache-Control': 'private, max-age=30' } }
            );
        }

        const profileIds = profiles.map((p) => p.id);

        // --- Pull UserPerformance for these profiles (batched) ---
        const perfWhere: any = { profileId: { in: profileIds } };
        if (startDate || endDate) {
            perfWhere.recordedAt = {};
            if (startDate) perfWhere.recordedAt.gte = startDate;
            if (endDate) perfWhere.recordedAt.lte = endDate;
        }

        const performances = await prisma.userPerformance.findMany({
            where: perfWhere,
            orderBy: [
                // keep canonical ordering: sequence asc; if null, fall back to recordedAt asc
                { sequence: 'asc' as const },
                { recordedAt: 'asc' as const },
            ],
        });

        // --- Pull Withdrawals for these profiles (batched) ---
        const withdrawals = await prisma.withdrawalRequest.findMany({
            where: { profileId: { in: profileIds } },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                profileId: true,
                amount: true,
                reason: true,
                status: true,
                reviewedAt: true,
                createdAt: true,
            },
        });

        // --- Group by profileId ---
        const perfByProfile = new Map<string, typeof performances>();
        const wdByProfile = new Map<string, typeof withdrawals>();

        for (const p of profileIds) {
            perfByProfile.set(p, []);
            wdByProfile.set(p, []);
        }
        for (const r of performances) {
            perfByProfile.get(r.profileId)?.push(r);
        }
        for (const w of withdrawals) {
            wdByProfile.get(w.profileId)?.push(w);
        }

        // --- Compose users array in the shape your dashboard expects ---
        const users = profiles.map((profile) => {
            const userPerformance = (perfByProfile.get(profile.id) || []).map((r) => ({
                id: r.id,
                profileId: r.profileId,
                recordedAt: r.recordedAt.toISOString(),
                sequence: r.sequence ?? 0,
                accountNumber: r.accountNumber,
                totalWork: r.totalWork ?? 0,
                share: r.share ?? profile.share ?? 0,
                income: r.income ?? 0,
                withdrawal: r.withdrawal ?? 0,
                endBalance: r.endBalance ?? 0,
            }));

            const userWithdrawals = (wdByProfile.get(profile.id) || []).map((w) => ({
                id: w.id,
                profileId: w.profileId,
                amount: Number(w.amount),
                reason: w.reason ?? '',
                status: w.status,
                reviewedAt: w.reviewedAt ? w.reviewedAt.toISOString() : null,
                createdAt: w.createdAt.toISOString(),
            }));

            return {
                profile,
                userPerformance,
                withdrawals: userWithdrawals,
            };
        });

        // --- Active users: last activity within 7 days ---
        const now = Date.now();
        const sevenDays = 7 * 24 * 60 * 60 * 1000;
        const totalActiveUsers = users.reduce((acc, u) => {
            const last = u.userPerformance.at(-1);
            if (!last) return acc;
            const lastTs = new Date(last.recordedAt).getTime();
            return acc + (now - lastTs <= sevenDays ? 1 : 0);
        }, 0);

        return NextResponse.json(
            {
                users,
                totalUsers: totalProfiles,
                totalActiveUsers,
                meta: { page, limit, total: totalProfiles },
            },
            {
                headers: { 'Cache-Control': 'private, max-age=30' },
            }
        );
    } catch (err) {
        console.error('❌ Error fetching admin analytics:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
