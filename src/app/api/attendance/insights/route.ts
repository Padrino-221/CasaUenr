import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const role = session.user?.role;
  if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const serviceType = searchParams.get('serviceType');

    const where: Record<string, unknown> = {
      AND: [
        role === 'LOCAL_ADMIN' ? { churchId: session.user?.churchId || 'none' } : {},
        role === 'REGIONAL_ADMIN' ? { regionId: session.user?.regionId || 'none' } : {},
        { category: { not: null } },
        { totalAttendance: { not: null } },
      ],
    };

    if (dateFrom) {
      (where.AND as Record<string, unknown>[]).push({ date: { gte: new Date(`${dateFrom}T00:00:00`) } });
    }
    if (dateTo) {
      (where.AND as Record<string, unknown>[]).push({ date: { lte: new Date(`${dateTo}T23:59:59.999`) } });
    }
    if (serviceType) {
      (where.AND as Record<string, unknown>[]).push({ category: serviceType });
    }

    const sessions = await db.event.findMany({
      where,
      select: { date: true, totalAttendance: true },
      orderBy: { date: 'asc' },
    });

    const withAttendance = sessions.filter((s) => s.totalAttendance !== null) as Array<{ date: Date; totalAttendance: number }>;

    const totalSessions = withAttendance.length;
    const totalAttendance = withAttendance.reduce((sum, s) => sum + (s.totalAttendance || 0), 0);
    const avgAttendance = totalSessions > 0 ? totalAttendance / totalSessions : 0;

    const monthlyMap = new Map<string, { sum: number; count: number }>();
    for (const s of withAttendance) {
      const d = new Date(s.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const entry = monthlyMap.get(key) || { sum: 0, count: 0 };
      entry.sum += s.totalAttendance;
      entry.count += 1;
      monthlyMap.set(key, entry);
    }

    const trends = Array.from(monthlyMap.entries())
      .sort((a, b) => {
        const [ya, ma] = a[0].split('-').map(Number);
        const [yb, mb] = b[0].split('-').map(Number);
        return ya - yb || ma - mb;
      })
      .map(([key, { sum, count }]) => {
        const [y, m] = key.split('-').map(Number);
        return {
          month: new Date(y, m, 1).toLocaleDateString(undefined, { month: 'short', year: '2-digit' }),
          avg: count > 0 ? Math.round(sum / count) : 0,
        };
      });

    return NextResponse.json({
      summary: { totalSessions, avgAttendance, totalAttendance },
      trends,
    });
  } catch (err) {
    console.error('Attendance insights error:', err);
    return NextResponse.json({ error: 'Failed to load insights' }, { status: 500 });
  }
}