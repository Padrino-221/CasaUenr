import { NextResponse } from 'next/server';
import { db } from '@/lib/prisma';
import { auth } from '@/auth';
import { recordAudit } from '@/lib/audit';

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const role = session.user?.role;
  const churchId = session.user?.churchId;
  const regionId = session.user?.regionId;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');
  const filterChurchId = searchParams.get('churchId');
  const filterStatus = searchParams.get('status');
  const filterLevel = searchParams.get('level');
  const filterDept = searchParams.get('dept');

  if (!role || (role !== 'LOCAL_ADMIN' && role !== 'REGIONAL_ADMIN')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const where: Record<string, unknown> = {};

    if (role === 'LOCAL_ADMIN' && churchId) {
      where.churchId = churchId;
    } else if (role === 'REGIONAL_ADMIN' && regionId) {
      where.church = { regionId };
    }

    if (filterChurchId) {
      if (role === 'LOCAL_ADMIN' && filterChurchId !== churchId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (role === 'REGIONAL_ADMIN' && regionId) {
        where.church = { regionId, id: filterChurchId };
      } else {
        where.churchId = filterChurchId;
      }
    }
    if (filterStatus) where.status = filterStatus;
    if (filterLevel) {
      where.levelYear = filterLevel;
    }
    if (filterDept) {
      where.department = { contains: filterDept, mode: 'insensitive' };
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [members, churches] = await Promise.all([
      db.member.findMany({
        where,
        include: { church: { include: { region: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      db.church.findMany({
        where: role === 'LOCAL_ADMIN' ? { id: churchId || '' } : { regionId: regionId || '' },
        select: { id: true, name: true }
      })
    ]);

    return NextResponse.json({ members, churches });
  } catch (err) {
    console.error('Members fetch error:', err);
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
    const { name, email, phone, studentId, department, levelYear, status, isLeader, position, address, nextOfKinName, nextOfKinPhone } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    if (!session.user.churchId) {
      return NextResponse.json({ error: 'Missing church context' }, { status: 400 });
    }

    const member = await db.member.create({
      data: {
        name,
        email: email || null,
        phone: phone || null,
        studentId: studentId || null,
        department: department || null,
        levelYear: levelYear || null,
        status: status || 'ACTIVE',
        isLeader: isLeader || false,
        position: position || null,
        address: address || null,
        nextOfKinName: nextOfKinName || null,
        nextOfKinPhone: nextOfKinPhone || null,
        churchId: session.user.churchId,
      }
    });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'MEMBER_CREATE',
      entity: 'MEMBER',
      entityId: member.id,
      metadata: { name },
    });

    return NextResponse.json(member, { status: 201 });
  } catch (err) {
    console.error('Member creation error:', err);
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
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing member ID' }, { status: 400 });
    }

    const existing = await db.member.findUnique({ where: { id } });
    if (!existing || existing.churchId !== session.user.churchId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const member = await db.member.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
        studentId: data.studentId || null,
        department: data.department || null,
        levelYear: data.levelYear || null,
        status: data.status || 'ACTIVE',
        isLeader: data.isLeader || false,
        position: data.position || null,
        address: data.address || null,
        nextOfKinName: data.nextOfKinName || null,
        nextOfKinPhone: data.nextOfKinPhone || null,
      }
    });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'MEMBER_UPDATE',
      entity: 'MEMBER',
      entityId: id,
      metadata: { name: data.name },
    });

    return NextResponse.json(member);
  } catch (err) {
    console.error('Member update error:', err);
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
      return NextResponse.json({ error: 'Missing member ID' }, { status: 400 });
    }

    const existing = await db.member.findUnique({ where: { id } });
    if (!existing || existing.churchId !== session.user.churchId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await db.member.delete({ where: { id } });

    await recordAudit({
      userId: session.user.id ?? '',
      action: 'MEMBER_DELETE',
      entity: 'MEMBER',
      entityId: id,
      metadata: { name: existing.name },
    });

    return NextResponse.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Member delete error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
