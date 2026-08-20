import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';

function dateFilter(startDate?: Date, endDate?: Date) {
  const conditions: Record<string, unknown>[] = [];
  if (startDate) conditions.push({ date: { gte: startDate } });
  if (endDate) conditions.push({ date: { lte: endDate } });
  return conditions;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const role = session.user?.role;
    if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const contextId = role === 'REGIONAL_ADMIN' ? session.user?.regionId : session.user?.churchId;

    const scopeFilter = role === 'LOCAL_ADMIN'
      ? { churchId: contextId || 'none' }
      : { church: { regionId: contextId || 'none' } };

    const churchScopeFilter = role === 'LOCAL_ADMIN'
      ? { id: contextId || 'none' }
      : { regionId: contextId || 'none' };

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '12m';
    const yearParam = searchParams.get('year');
    let startDate: Date | undefined;
    let endDate: Date | undefined;

    if (yearParam) {
      const y = parseInt(yearParam);
      startDate = new Date(y, 0, 1);
      endDate = new Date(y, 11, 31, 23, 59, 59);
    } else if (range === '6m') {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 6);
    } else if (range === '12m') {
      startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const df = dateFilter(startDate, endDate);

    const categoryStats = await db.transaction.groupBy({
      by: ['category', 'type'],
      where: {
        AND: [
          scopeFilter,
          ...df
        ]
      },
      _sum: { amount: true },
    });

    const churchStats = await db.church.findMany({
      where: churchScopeFilter,
      select: {
        name: true,
        _count: {
          select: {
            members: true
          }
        }
      }
    });

    const transactions = await db.transaction.findMany({
      where: {
        AND: [
          scopeFilter,
          ...df
        ]
      },
      orderBy: { date: 'asc' }
    });

    // Group transactions by actual year-month so multi-year ranges don't merge months.
    const monthLabel = (d: Date) =>
      d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });

    const buckets = new Map<string, { amount: number; expense: number }>();
    for (const t of transactions) {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bucket = buckets.get(key) || { amount: 0, expense: 0 };
      if (t.type === 'INCOME') bucket.amount += t.amount || 0;
      if (t.type === 'EXPENSE') bucket.expense += t.amount || 0;
      buckets.set(key, bucket);
    }

    let keys: string[];
    if (yearParam) {
      const y = parseInt(yearParam);
      keys = Array.from({ length: 12 }, (_, i) => `${y}-${i}`);
    } else if (range === '6m') {
      keys = Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (5 - i));
        return `${d.getFullYear()}-${d.getMonth()}`;
      });
    } else if (range === '12m') {
      keys = Array.from({ length: 12 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (11 - i));
        return `${d.getFullYear()}-${d.getMonth()}`;
      });
    } else {
      keys = Array.from(buckets.keys()).sort((a, b) => {
        const [ya, ma] = a.split('-').map(Number);
        const [yb, mb] = b.split('-').map(Number);
        return ya - yb || ma - mb;
      });
    }

    const monthlyData = keys.map((key) => {
      const [y, m] = key.split('-').map(Number);
      const bucket = buckets.get(key) || { amount: 0, expense: 0 };
      return {
        month: monthLabel(new Date(y, m, 1)),
        amount: bucket.amount,
        expense: bucket.expense,
        balance: bucket.amount - bucket.expense,
      };
    });

    return NextResponse.json({
      categoryStats: categoryStats.map(s => ({
        name: s.category,
        value: s._sum.amount || 0,
        type: s.type
      })),
      churchStats: churchStats.map(ch => ({
        name: ch.name,
        value: ch._count.members || 0
      })),
      monthlyData,
    });

  } catch (error) {
    console.error('Reports error:', error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
