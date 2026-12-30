import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { fetchFromBackend } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { db } from '@/lib/db';
import { Transaction } from '@/lib/types';
import { createAdminNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

function getDateRangeBounds(
  range: string | null,
  startDateParam: string | null,
  endDateParam: string | null
): {
  start: Date;
  end: Date;
  prevStart: Date | null;
  prevEnd: Date | null;
  comparisonLabel: string;
} | null {
  const now = new Date();
  const normalized = (range || '').trim().toLowerCase();

  if (!normalized || normalized === 'all') return null;

  if (normalized === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const prevStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 0, 0, 0, 0);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
    return { start, end, prevStart, prevEnd, comparisonLabel: 'from yesterday' };
  }

  if (normalized === 'this week') {
    const day = now.getDay();
    const diffToMonday = day === 0 ? 6 : day - 1;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 7);
    const prevEnd = new Date(start);
    prevEnd.setMilliseconds(-1);
    return { start, end, prevStart, prevEnd, comparisonLabel: 'from last week' };
  }

  if (normalized === 'this month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    return { start, end, prevStart, prevEnd, comparisonLabel: 'from last month' };
  }

  if (normalized === 'this year') {
    const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    const prevStart = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    const prevEnd = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
    return { start, end, prevStart, prevEnd, comparisonLabel: 'from last year' };
  }

  if (normalized === 'custom') {
    const start = startDateParam
      ? new Date(`${startDateParam}T00:00:00.000`)
      : new Date(0);
    const end = endDateParam
      ? new Date(`${endDateParam}T23:59:59.999`)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
    return { start, end, prevStart: null, prevEnd: null, comparisonLabel: 'in selected range' };
  }

  return null;
}

function formatPctChange(current: number, previous: number): { text: string; isPositive: boolean } {
  if (previous === 0) {
    if (current === 0) return { text: '0%', isPositive: true };
    return { text: '+100%', isPositive: true };
  }
  const pct = Math.round(((current - previous) / previous) * 1000) / 10;
  return {
    text: `${pct >= 0 ? '+' : ''}${pct}%`,
    isPositive: pct >= 0
  };
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const backendRes = await fetchFromBackend<Record<string, unknown>>(`/api/v1/admin/billing${url.search}`);
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data);
  }

  const range = url.searchParams.get('range');
  const startDate = url.searchParams.get('startDate');
  const endDate = url.searchParams.get('endDate');

  let plans = db.getPlans();
  let transactions: Transaction[] = [];
  let activePaidSubscribers = 0;

  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const [txDocs, activeSubsCount, planDocs, userPlanDocs] = await Promise.all([
        mongoDb.collection('payment_transactions').find({}).sort({ _id: -1 }).limit(500).toArray(),
        mongoDb.collection('subscriptions').countDocuments({
          status: 'active',
          plan_id: { $nin: [null, '', 'FREE', 'free'] },
        }),
        mongoDb.collection('billing_plans').find({}).limit(20).toArray(),
        mongoDb.collection('users').find({}, { projection: { plan: 1, subscription_plan: 1 } }).limit(5000).toArray(),
      ]);

      const planCounts = new Map<string, number>();
      for (const u of userPlanDocs) {
        const planKey = String(u.plan || u.subscription_plan || 'Free').trim() || 'Free';
        planCounts.set(planKey, (planCounts.get(planKey) || 0) + 1);
      }

      activePaidSubscribers = activeSubsCount;
      if (planDocs.length > 0) {
        plans = planDocs.map((p: any) => {
          const { _id, ...rest } = p;
          const pName = String(p.name || '');
          return {
            ...rest,
            id: String(p.id || _id),
            activeSubscribers: p.activeSubscribers ?? planCounts.get(pName) ?? 0,
          };
        });
      } else {
        plans = plans.map((p) => ({
          ...p,
          activeSubscribers: planCounts.get(p.name) ?? p.activeSubscribers ?? 0,
        }));
      }

      transactions = txDocs.map((t: any, idx: number) => ({
        id: String(t.transaction_id || t.id || t._id || `tx-${idx}`),
        invoiceNumber: t.invoice_number || t.order_id || `ORD-${String(t._id).slice(-6).toUpperCase()}`,
        userName: t.user_name || t.business_name || 'DhandaGrow Merchant',
        userEmail: t.user_email || t.email || t.invoice_email_recipient || 'billing@dhandagrow.com',
        planName: t.plan_name || t.plan || t.plan_id || 'Pro',
        amount: Number(t.amount || 0),
        tax: Number(t.gst_amount ?? t.tax ?? t.gst ?? Math.round(Number(t.amount || 0) * 0.18)),
        status: (
          t.status === 'success' || t.status === 'paid' || t.status === 'captured' || t.status === 'completed'
            ? 'paid'
            : t.status === 'refunded' || t.status === 'refund'
              ? 'refunded'
              : t.status === 'failed' || t.status === 'failure' || t.status === 'error'
                ? 'failed'
                : 'pending'
        ) as Transaction['status'],
        paymentMethod: (t.payment_method || t.payment_mode || t.payment_gateway || 'Razorpay') as Transaction['paymentMethod'],
        date: t.created_at ? new Date(t.created_at).toISOString() : '',
      }));
    }
  } catch (err) {
    console.error('Billing MongoDB fallback error:', err);
  }

  const bounds = getDateRangeBounds(range, startDate, endDate);
  const filterByBounds = (txs: Transaction[], start: Date, end: Date) =>
    txs.filter((t) => {
      const txDate = new Date(t.date);
      if (Number.isNaN(txDate.getTime())) return false;
      return txDate >= start && txDate <= end;
    });

  const filteredTransactions = (
    bounds ? filterByBounds(transactions, bounds.start, bounds.end) : transactions
  ).sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

  const prevTransactions =
    bounds && bounds.prevStart && bounds.prevEnd
      ? filterByBounds(transactions, bounds.prevStart, bounds.prevEnd)
      : [];

  const paidTransactions = filteredTransactions.filter((t) => t.status === 'paid');
  const totalRevenue = paidTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalTax = paidTransactions.reduce((acc, curr) => acc + curr.tax, 0);
  const successfulPayments = paidTransactions.length;
  const failedPayments = filteredTransactions.filter((t) => t.status === 'failed').length;
  const pendingPayments = filteredTransactions.filter((t) => t.status === 'pending').length;
  const refundedPayments = filteredTransactions.filter((t) => t.status === 'refunded').length;
  const totalCount = filteredTransactions.length;
  const successRate =
    totalCount > 0 ? Math.round((successfulPayments / totalCount) * 1000) / 10 : 0;

  const prevPaid = prevTransactions.filter((t) => t.status === 'paid');
  const prevRevenue = prevPaid.reduce((acc, curr) => acc + curr.amount, 0);
  const prevSuccess = prevPaid.length;
  const prevFailed = prevTransactions.filter((t) => t.status === 'failed').length;
  const prevPending = prevTransactions.filter((t) => t.status === 'pending').length;

  const hasComparison = Boolean(bounds && bounds.prevStart && bounds.prevEnd);
  const revenueDelta = hasComparison ? formatPctChange(totalRevenue, prevRevenue) : null;
  const successDelta = hasComparison ? formatPctChange(successfulPayments, prevSuccess) : null;
  const failedDelta = hasComparison ? formatPctChange(failedPayments, prevFailed) : null;
  const pendingDelta = hasComparison ? formatPctChange(pendingPayments, prevPending) : null;

  return NextResponse.json({
    plans,
    transactions: filteredTransactions,
    backendConnected: false,
    range: range || 'All',
    metrics: {
      monthlyRecurringRevenue: totalRevenue,
      totalRevenue,
      totalTax,
      successfulPayments,
      failedPayments,
      pendingPayments,
      refundedPayments,
      totalTransactions: totalCount,
      successRate,
      comparisonLabel: bounds?.comparisonLabel || 'overall',
      revenueChangePct: revenueDelta?.text ?? null,
      revenuePositive: revenueDelta?.isPositive ?? true,
      successChangePct: successDelta?.text ?? null,
      successPositive: successDelta?.isPositive ?? true,
      failedChangePct: failedDelta?.text ?? null,
      failedPositive: failedDelta?.isPositive ?? false,
      pendingChangePct: pendingDelta?.text ?? null,
      pendingPositive: pendingDelta?.isPositive ?? true,
      activePaidSubscribers,
      averageRevenuePerUser: activePaidSubscribers > 0 ? Math.round((totalRevenue / activePaidSubscribers) * 100) / 100 : 0,
      churnRate: `${totalCount > 0 ? Math.max(0, Math.round((100 - successRate) * 10) / 10) : 0}%`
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

  const backendRes = await fetchFromBackend<Record<string, unknown>>('/api/v1/admin/billing', {
    method: 'PATCH',
    body: JSON.stringify(body)
  });
  if (!backendRes.error && backendRes.data) {
    return NextResponse.json(backendRes.data);
  }

  let updated = db.updatePlan(id, {
    ...(price !== undefined ? { price: Number(price) } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(features !== undefined ? { features } : {})
  });

  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const updateSet: Record<string, unknown> = { updated_at: new Date() };
      if (price !== undefined) updateSet.price = Number(price);
      if (description !== undefined) updateSet.description = String(description);
      if (features !== undefined) updateSet.features = features;
      await mongoDb.collection('billing_plans').updateOne({ id }, { $set: updateSet });
      const mongoUpdated = await mongoDb.collection('billing_plans').findOne({ id });
      if (mongoUpdated) {
        const { _id, ...rest } = mongoUpdated;
        updated = { ...rest, id: String(mongoUpdated.id || _id) } as typeof updated;
      }
    }
  } catch (err) {
    console.error('Billing PATCH MongoDB fallback error:', err);
  }

  if (!updated) return NextResponse.json({ error: 'Plan not found' }, { status: 404 });

  logAuditEvent(
    admin?.name || 'Admin',
    admin?.email || 'admin@dhandagrow.com',
    `Updated Pricing Plan: ${updated.name}`,
    'SETTINGS',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `New price: ${updated.price}`
  );

  await createAdminNotification({
    title: `Pricing Plan Updated: ${updated.name}`,
    message: `Plan price updated to ₹${updated.price} by ${admin?.name || 'Admin'}.`,
    type: 'info',
    category: 'Billing',
    actionUrl: '/dashboard/billing'
  });

  return NextResponse.json({ success: true, plan: updated });
}
