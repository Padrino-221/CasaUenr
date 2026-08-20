import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';
import { recordAudit } from '@/lib/audit';

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const role = session.user?.role;
  const churchId = session.user?.churchId;
  const regionId = session.user?.regionId;

  if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const transactions = await db.transaction.findMany({
      where: role === 'LOCAL_ADMIN'
        ? { churchId: churchId || 'none' }
        : { church: { regionId: regionId || 'none' } },
      include: { member: true, church: true },
      orderBy: { date: 'desc' }
    });

    return NextResponse.json(transactions);
  } catch (err) {
    console.error('Finance fetch error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session || session.user?.role !== 'LOCAL_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { amount, type, category, description, date, memberId } = body;

    if (!session.user.churchId) {
      return NextResponse.json({ error: 'Missing church context' }, { status: 400 });
    }

    const parsedAmount = Number(amount);
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0 || !type || !category) {
      return NextResponse.json({ error: 'Missing or invalid required fields' }, { status: 400 });
    }

    if (!['INCOME', 'EXPENSE'].includes(type)) {
      return NextResponse.json({ error: 'Invalid transaction type' }, { status: 400 });
    }

    const transaction = await db.transaction.create({
      data: {
        amount: parsedAmount,
        type,
        category,
        description: description || null,
        date: date ? new Date(date) : new Date(),
        churchId: session.user.churchId,
        memberId: memberId || null,
      }
    });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'TRANSACTION_CREATE',
      entity: 'TRANSACTION',
      entityId: transaction.id,
      metadata: { amount: parsedAmount, type, category },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (err) {
    console.error('Transaction creation error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session || session.user?.role !== 'LOCAL_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { id, amount, category, date } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing transaction ID' }, { status: 400 });
    }

    const existing = await db.transaction.findUnique({ where: { id } });
    if (!existing || existing.churchId !== session.user.churchId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const transaction = await db.transaction.update({
      where: { id },
      data: {
        amount: amount ? parseFloat(amount) : undefined,
        category: category || undefined,
        date: date ? new Date(date) : undefined,
      }
    });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'TRANSACTION_UPDATE',
      entity: 'TRANSACTION',
      entityId: id,
      metadata: { amount: amount ? parseFloat(amount) : undefined, category },
    });

    return NextResponse.json(transaction);
  } catch (err) {
    console.error('Transaction update error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session || session.user?.role !== 'LOCAL_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing transaction ID' }, { status: 400 });
    }

    const existing = await db.transaction.findUnique({ where: { id } });
    if (!existing || existing.churchId !== session.user.churchId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await db.transaction.delete({ where: { id } });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'TRANSACTION_DELETE',
      entity: 'TRANSACTION',
      entityId: id,
    });

    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Transaction delete error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
