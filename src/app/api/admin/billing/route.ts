import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { logAuditEvent } from '@/lib/security';
import { checkBackendHealth, getBackendBillingOverview } from '@/lib/suAiBackend';
import { getMongoDb } from '@/lib/mongo';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const health = await checkBackendHealth();
  if (health.connected) {
    const billingOverview = await getBackendBillingOverview().catch(() => null);
    if (billingOverview && billingOverview.metrics) {
      return NextResponse.json({
        plans: billingOverview.plans || [],
        transactions: billingOverview.transactions || [],
        backendConnected: true,
        metrics: {
          ...billingOverview.metrics,
          churnRate: `${(100 - (billingOverview.metrics.paymentSuccessRate || 100)).toFixed(1)}%`
        }
      });
    }
  }

  // Fallback directly to MongoDB payment_transactions & subscriptions
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const [txDocs, aggDocs, activePaidSubs] = await Promise.all([
        mongoDb.collection('payment_transactions').find({}).sort({ _id: -1 }).limit(150).toArray(),
        mongoDb
          .collection('payment_transactions')
          .aggregate([
            { $match: { status: 'success' } },
            {
              $group: {
                _id: null,
                gross: { $sum: { $ifNull: ['$amount', 0] } },
                gst: { $sum: { $ifNull: ['$gst_amount', 0] } },
                count: { $sum: 1 },
              },
            },
          ])
          .toArray(),
        mongoDb.collection('subscriptions').countDocuments({
          status: 'active',
          plan_id: { $nin: [null, '', 'FREE', 'free'] },
        }),
      ]);

      const agg = aggDocs[0] || { gross: 0, gst: 0, count: 0 };
      const totalRevenue = Number(agg.gross || 0);
      const totalTax = Number(agg.gst || 0);

      const transactions = txDocs.map((t: any) => ({
        id: String(t._id),
        invoiceNumber: t.invoice_number || t.order_id || `ORD-${String(t._id).slice(-6).toUpperCase()}`,
        userName: t.user_name || 'DhandaGrow Merchant',
        userEmail: t.user_email || t.invoice_email_recipient || 'billing@dhandagrow.com',
        planName: t.plan_name || t.plan_id || 'Pro',
        amount: Number(t.amount || 0),
        tax: Number(t.gst_amount || 0),
        status: (t.status === 'success' ? 'paid' : t.status === 'refunded' ? 'refunded' : t.status === 'failed' ? 'failed' : 'pending') as any,
        paymentMethod: t.payment_mode || t.payment_gateway || 'Cashfree / PG',
        date: t.created_at ? new Date(t.created_at).toISOString() : '',
      }));

      return NextResponse.json({
        plans: db.getPlans(),
        transactions,
        backendConnected: false,
        metrics: {
          monthlyRecurringRevenue: totalRevenue,
          totalRevenue,
          totalTax,
          activePaidSubscribers: activePaidSubs,
          successfulTransactions: Number(agg.count || 0),
          averageRevenuePerUser: activePaidSubs > 0 ? Math.round((totalRevenue / activePaidSubs) * 100) / 100 : 0,
        },
      });
    }
  } catch (err) {
    console.error('Billing MongoDB fallback error:', err);
  }

  return NextResponse.json({
    plans: db.getPlans(),
    transactions: [],
    backendConnected: false,
    metrics: {
      monthlyRecurringRevenue: 0,
      totalRevenue: 0,
      totalTax: 0,
      activePaidSubscribers: 0,
      averageRevenuePerUser: 0,
    },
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
    'SETTINGS',
    'INFO',
    request.headers.get('x-forwarded-for') || '127.0.0.1',
    request.headers.get('user-agent') || 'Browser',
    `New price: ${updated.price}`
  );

  return NextResponse.json({ success: true, plan: updated });
}
