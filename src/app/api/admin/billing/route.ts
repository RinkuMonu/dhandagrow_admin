import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const plans = db.getPlans();
  const transactions = db.getTransactions();

  const totalRevenue = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalTax = transactions.reduce((acc, curr) => acc + curr.tax, 0);

  return NextResponse.json({
    plans,
    transactions,
    metrics: {
      monthlyRecurringRevenue: 184500,
      totalRevenue,
      totalTax,
      activePaidSubscribers: 1842,
      averageRevenuePerUser: 100.16,
      churnRate: '1.2%'
    }
  });
}

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const admin = await verifyAdminToken(token);

  const body = await request.json();
  const { id, price, description, features } = body;

  if (!id) return NextResponse.json({ error: 'Plan ID is required' }, { status: 400 });

  const updated = db.updatePlan(id, {
    ...(price !== undefined ? { price: Number(price) } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(features !== undefined ? { features } : {})
  });

  if (!updated) return NextResponse.json({ error: 'Plan not found' }, { status: 404 });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Updated Pricing Plan: ${updated.name}`,
    'BILLING',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `Updated pricing to ₹${updated.price}`
  );

  return NextResponse.json({ success: true, plan: updated });
}

