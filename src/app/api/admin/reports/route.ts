import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { db } from '@/lib/db';
import { checkBackendHealth, getBackendTransactions, fetchFromBackend } from '@/lib/suAiBackend';
import { Transaction, PLAN_PRICING } from '@/lib/types';

export const dynamic = 'force-dynamic';

function getRangeBounds(rangeParam: string | null): {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
  label: string;
} {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const label = (rangeParam || 'Last 30 Days').trim();
  const normalized = label.toLowerCase();

  if (normalized === 'last 7 days') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 7);
    const prevEnd = new Date(start);
    prevEnd.setMilliseconds(-1);
    return { start, end, prevStart, prevEnd, label };
  }

  if (normalized === 'last 90 days') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89, 0, 0, 0, 0);
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 90);
    const prevEnd = new Date(start);
    prevEnd.setMilliseconds(-1);
    return { start, end, prevStart, prevEnd, label };
  }

  if (normalized === 'this financial year') {
    const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const start = new Date(fyStartYear, 3, 1, 0, 0, 0, 0);
    const prevStart = new Date(fyStartYear - 1, 3, 1, 0, 0, 0, 0);
    const prevEnd = new Date(start);
    prevEnd.setMilliseconds(-1);
    return { start, end, prevStart, prevEnd, label };
  }

  // Default: Last 30 Days
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
  const prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - 30);
  const prevEnd = new Date(start);
  prevEnd.setMilliseconds(-1);
  return { start, end, prevStart, prevEnd, label: 'Last 30 Days' };
}

function formatTrend(current: number, previous: number, fallback: string): string {
  if (previous <= 0) {
    if (current <= 0) return '0%';
    return fallback;
  }
  const pct = Math.round(((current - previous) / previous) * 1000) / 10;
  return `${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct)}%`;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(request.url);
  const backendRes = await fetchFromBackend<any>(`/api/v1/admin/reports${url.search}`);
  if (!backendRes.error && backendRes.data && !url.searchParams.get('download')) {
    return NextResponse.json(backendRes.data);
  }
  const category = (url.searchParams.get('category') || 'Overview').trim();
  const startDateParam = url.searchParams.get('startDate');
  const endDateParam = url.searchParams.get('endDate');
  const focusParam = (url.searchParams.get('focus') || 'revenue').trim().toLowerCase();
  const roleParam = (url.searchParams.get('role') || 'all').trim().toLowerCase();
  const planParam = (url.searchParams.get('plan') || 'all').trim();
  const downloadParam = url.searchParams.get('download');

  let bounds = getRangeBounds(url.searchParams.get('range'));
  if (category === 'Custom Reports' && (startDateParam || endDateParam)) {
    const cStart = startDateParam ? new Date(`${startDateParam}T00:00:00.000`) : bounds.start;
    const cEnd = endDateParam ? new Date(`${endDateParam}T23:59:59.999`) : bounds.end;
    if (!Number.isNaN(cStart.getTime()) && !Number.isNaN(cEnd.getTime())) {
      bounds = {
        ...bounds,
        start: cStart,
        end: cEnd,
        label: `${startDateParam || '...'} to ${endDateParam || '...'}`
      };
    }
  }

  let totalUsersCount = 0;
  let activeSubscriptionsCount = 0;
  let rangeUsersCount = 0;
  let prevUsersCount = 0;
  let businessmenCount = 0;
  let influencersCount = 0;
  const planCounts: Record<string, number> = {};
  const dynamicPlanPricing: Record<string, number> = {};
  const canonicalPlanNames: Record<string, string> = {};
  for (const [k, v] of Object.entries(PLAN_PRICING)) {
    dynamicPlanPricing[k] = v?.Monthly ?? 0;
    canonicalPlanNames[k.toLowerCase()] = k;
  }

  const normalizePlanName = (raw: any): string => {
    const s = String(raw || 'Free').trim();
    if (!s) return 'Free';
    const low = s.toLowerCase();
    if (canonicalPlanNames[low]) return canonicalPlanNames[low];
    const stripped = low.endsWith(' plan') ? low.slice(0, -5).trim() : low;
    if (canonicalPlanNames[stripped]) return canonicalPlanNames[stripped];
    return s
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
      .join(' ');
  };

  let newSubsInRange = 0;
  let mongoUsers: any[] = [];
  let transactions: Transaction[] = [];

  // 1. Fetch plans, users & transactions from MongoDB
  try {
    const mongoDb = await getMongoDb();
    if (mongoDb) {
      const planDocs = await mongoDb
        .collection('billing_plans')
        .find({}, { projection: { name: 1, price: 1 } })
        .toArray();
      for (const pd of planDocs as any[]) {
        const pName = String(pd.name || '').trim();
        if (pName) {
          dynamicPlanPricing[pName] = Math.round(Number(pd.price) || 0);
          canonicalPlanNames[pName.toLowerCase()] = pName;
        }
      }

      const users = await mongoDb
        .collection('users')
        .find(
          {},
          {
            projection: {
              plan: 1,
              subscription_plan: 1,
              role: 1,
              accountType: 1,
              status: 1,
              is_active: 1,
              created_at: 1
            }
          }
        )
        .toArray();

      const filteredUsers =
        category === 'Custom Reports' || roleParam !== 'all' || planParam.toLowerCase() !== 'all'
          ? users.filter((u: any) => {
              if (roleParam !== 'all') {
                const rawRole = String(u.role || u.accountType || '').toLowerCase();
                const normalizedRole =
                  rawRole === 'influencer' || rawRole === 'creator' ? 'influencer' : 'businessman';
                if (normalizedRole !== roleParam) return false;
              }
              if (planParam.toLowerCase() !== 'all') {
                const userPlan = normalizePlanName(u.plan || u.subscription_plan || 'Free').toLowerCase();
                if (userPlan !== planParam.toLowerCase()) return false;
              }
              return true;
            })
          : users;

      mongoUsers = filteredUsers;
      totalUsersCount = filteredUsers.length;
      for (const u of filteredUsers as any[]) {
        const planRaw = normalizePlanName(u.plan || u.subscription_plan || 'Free');
        const isActive = u.status !== 'suspended' && u.is_active !== false;
        const isPaid = isActive && planRaw.toLowerCase() !== 'free';
        if (isPaid) {
          activeSubscriptionsCount += 1;
          if (u.created_at) {
            const d = new Date(u.created_at);
            if (!Number.isNaN(d.getTime()) && d >= bounds.start && d <= bounds.end) {
              newSubsInRange += 1;
            }
          }
        }
        planCounts[planRaw] = (planCounts[planRaw] || 0) + 1;

        const roleRaw = String(u.role || u.accountType || '').toLowerCase();
        if (roleRaw === 'influencer' || roleRaw === 'creator') {
          influencersCount += 1;
        } else {
          businessmenCount += 1;
        }
      }

      rangeUsersCount = filteredUsers.filter((u: any) => {
        if (!u.created_at) return false;
        const d = new Date(u.created_at);
        return !Number.isNaN(d.getTime()) && d >= bounds.start && d <= bounds.end;
      }).length;

      prevUsersCount = filteredUsers.filter((u: any) => {
        if (!u.created_at) return false;
        const d = new Date(u.created_at);
        return !Number.isNaN(d.getTime()) && d >= bounds.prevStart && d <= bounds.prevEnd;
      }).length;

      const rawTxs = await mongoDb.collection('payment_transactions').find({}).toArray();
      transactions = rawTxs.map((t: any, idx: number) => ({
        id: String(t.transaction_id || t._id || `tx-${idx}`),
        invoiceNumber: t.order_id || `INV-${idx + 1}`,
        userName: t.user_name || 'Merchant',
        userEmail: t.user_email || '',
        planName: t.plan_name || t.plan || 'Pro',
        amount: Number(t.amount) || 0,
        tax: Number(t.gst_amount) || 0,
        status: (
          ['paid', 'success', 'captured', 'completed'].includes(String(t.status || '').toLowerCase())
            ? 'paid'
            : String(t.status || '').toLowerCase() === 'failed'
            ? 'failed'
            : String(t.status || '').toLowerCase() === 'refunded'
            ? 'refunded'
            : 'pending'
        ) as 'paid' | 'pending' | 'failed' | 'refunded',
        paymentMethod: 'Razorpay' as const,
        date: t.created_at ? new Date(t.created_at).toISOString() : new Date().toISOString()
      }));
    }
  } catch (err) {
    console.error('Reports MongoDB fetch error:', err);
  }

  // 2. Merge backend transactions if available and local list empty
  if (transactions.length === 0) {
    try {
      const health = await checkBackendHealth();
      if (health.connected) {
        const remoteTx = await getBackendTransactions().catch(() => null);
        if (Array.isArray(remoteTx) && remoteTx.length > 0) {
          transactions = remoteTx.map((t: any, idx: number) => ({
            id: String(t.id || t._id || `tx-backend-${idx}`),
            invoiceNumber: t.invoice_number || `INV-2026-${String(idx + 1).padStart(4, '0')}`,
            userName: t.user_name || t.business_name || 'Active Merchant',
            userEmail: t.user_email || t.email || 'billing@dhandagrow.com',
            planName: t.plan || t.plan_name || 'Pro',
            amount: Number(t.amount) || 0,
            tax: Number(t.tax || t.gst) || 0,
            status: (
              t.status === 'failed' || t.status === 'refunded' || t.status === 'pending'
                ? t.status
                : 'paid'
            ) as 'paid' | 'pending' | 'failed' | 'refunded',
            paymentMethod: 'Razorpay' as const,
            date: t.created_at ? new Date(t.created_at).toISOString() : new Date().toISOString()
          }));
        }
      }
    } catch {
      // Graceful fallback
    }
  }

  if (planParam.toLowerCase() !== 'all') {
    const targetPlan = planParam.toLowerCase();
    transactions = transactions.filter((t) => {
      const norm = normalizePlanName(t.planName).toLowerCase();
      return norm === targetPlan || String(t.planName || '').toLowerCase().includes(targetPlan);
    });
  }

  const paidInRange = transactions.filter((t) => {
    if (t.status !== 'paid') return false;
    const d = new Date(t.date);
    return !Number.isNaN(d.getTime()) && d >= bounds.start && d <= bounds.end;
  });

  const paidInPrev = transactions.filter((t) => {
    if (t.status !== 'paid') return false;
    const d = new Date(t.date);
    return !Number.isNaN(d.getTime()) && d >= bounds.prevStart && d <= bounds.prevEnd;
  });

  const totalRevenue = Math.round(paidInRange.reduce((sum, t) => sum + (Number(t.amount) || 0), 0));
  const prevRevenue = Math.round(paidInPrev.reduce((sum, t) => sum + (Number(t.amount) || 0), 0));

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const prevMonthEnd = new Date(monthStart.getTime() - 1);
  const prevMonthStart = new Date(prevMonthEnd.getFullYear(), prevMonthEnd.getMonth(), 1, 0, 0, 0, 0);

  const monthlyRevenue = Math.round(
    transactions
      .filter((t) => {
        if (t.status !== 'paid') return false;
        const d = new Date(t.date);
        return !Number.isNaN(d.getTime()) && d >= monthStart && d <= bounds.end;
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
  );
  const prevMonthRevenue = Math.round(
    transactions
      .filter((t) => {
        if (t.status !== 'paid') return false;
        const d = new Date(t.date);
        return !Number.isNaN(d.getTime()) && d >= prevMonthStart && d <= prevMonthEnd;
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
  );

  // Build 6 evenly spaced timeline points across [bounds.start, bounds.end] tailored to category
  const bucketCount = 6;
  const totalMs = Math.max(bounds.end.getTime() - bounds.start.getTime(), 1);
  const stepMs = totalMs / bucketCount;

  const buildCategoryChartView = (targetCat: string) => {
    const isUserCategory =
      targetCat === 'User Reports' || (targetCat === 'Custom Reports' && focusParam === 'users');
    const isSubCategory =
      targetCat === 'Subscription Reports' ||
      (targetCat === 'Custom Reports' && focusParam === 'subscriptions');
    const isCurrency = !isUserCategory && !isSubCategory;

    const meta = isUserCategory
      ? {
          title: targetCat === 'Custom Reports' ? 'Custom User Report' : 'User Growth Overview',
          primaryLabel: 'Total Users',
          secondaryLabel: 'New Signups',
          isCurrency: false
        }
      : isSubCategory
      ? {
          title:
            targetCat === 'Custom Reports' ? 'Custom Subscription Report' : 'Subscriptions Overview',
          primaryLabel: 'Paid Subscribers',
          secondaryLabel: 'New Paid',
          isCurrency: false
        }
      : {
          title:
            targetCat === 'Revenue Reports'
              ? 'Revenue & Settlement Overview'
              : targetCat === 'Custom Reports'
              ? 'Custom Revenue Report'
              : 'Revenue Overview',
          primaryLabel: 'Cumulative Revenue',
          secondaryLabel: 'Period Revenue',
          isCurrency: true
        };

    let cumulativeRev = 0;
    const series = Array.from({ length: bucketCount }, (_, idx) => {
      const bStart = new Date(bounds.start.getTime() + idx * stepMs);
      const bEnd = new Date(bounds.start.getTime() + (idx + 1) * stepMs);
      const dateLabel = bEnd.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

      if (isUserCategory) {
        const cumUsers = mongoUsers.filter((u: any) => {
          if (!u.created_at) return true;
          const d = new Date(u.created_at).getTime();
          return Number.isNaN(d) || d <= bEnd.getTime();
        }).length;
        const newInBucket = mongoUsers.filter((u: any) => {
          if (!u.created_at) return false;
          const d = new Date(u.created_at).getTime();
          return !Number.isNaN(d) && d >= bStart.getTime() && d <= bEnd.getTime();
        }).length;

        return {
          date: dateLabel,
          revenue: cumUsers,
          mrr: newInBucket,
          revenueFormatted: `${cumUsers.toLocaleString('en-IN')} users`,
          mrrFormatted: `${newInBucket.toLocaleString('en-IN')} new`
        };
      }

      if (isSubCategory) {
        const isPaidSub = (u: any) => {
          const plan = String(u.plan || u.subscription_plan || 'Free').toLowerCase();
          const isActive = u.status !== 'suspended' && u.is_active !== false;
          return isActive && plan !== 'free';
        };
        const cumSubs = mongoUsers.filter((u: any) => {
          if (!isPaidSub(u)) return false;
          if (!u.created_at) return true;
          const d = new Date(u.created_at).getTime();
          return Number.isNaN(d) || d <= bEnd.getTime();
        }).length;
        const newSubsInBucket = mongoUsers.filter((u: any) => {
          if (!isPaidSub(u) || !u.created_at) return false;
          const d = new Date(u.created_at).getTime();
          return !Number.isNaN(d) && d >= bStart.getTime() && d <= bEnd.getTime();
        }).length;

        return {
          date: dateLabel,
          revenue: cumSubs,
          mrr: newSubsInBucket,
          revenueFormatted: `${cumSubs.toLocaleString('en-IN')} active`,
          mrrFormatted: `${newSubsInBucket.toLocaleString('en-IN')} new`
        };
      }

      const bucketSum = paidInRange
        .filter((t) => {
          const d = new Date(t.date).getTime();
          return d >= bStart.getTime() && d <= bEnd.getTime();
        })
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

      cumulativeRev += bucketSum;
      const cumInt = Math.round(cumulativeRev);
      const periodInt = Math.round(bucketSum);

      return {
        date: dateLabel,
        revenue: cumInt,
        mrr: periodInt,
        revenueFormatted: `₹${cumInt.toLocaleString('en-IN')}`,
        mrrFormatted: `₹${periodInt.toLocaleString('en-IN')}`
      };
    });

    const rawPeak = Math.max(...series.map((p) => Math.max(p.revenue, p.mrr)), isCurrency ? 1000 : 4);
    const maxVal = isCurrency
      ? Math.ceil((rawPeak * 1.25) / 1000) * 1000
      : Math.max(4, Math.ceil((rawPeak * 1.25) / 4) * 4);

    return { chartMeta: meta, chartData: series, maxRevenueVal: maxVal };
  };

  const activeView = buildCategoryChartView(category);
  const { chartMeta, chartData, maxRevenueVal } = activeView;

  const txRevByPlan: Record<string, number> = {};
  for (const t of paidInRange) {
    const pNorm = normalizePlanName(t.planName || 'Other');
    txRevByPlan[pNorm] = (txRevByPlan[pNorm] || 0) + (Number(t.amount) || 0);
  }
  const hasTxRev = Object.values(txRevByPlan).reduce((s, v) => s + v, 0) > 0;
  const allPlanKeys = Array.from(
    new Set([
      ...Object.keys(dynamicPlanPricing).map((k) => normalizePlanName(k)),
      ...Object.keys(planCounts),
      ...Object.keys(txRevByPlan)
    ])
  );
  const rawPlanItems = allPlanKeys.map((planName) => {
    const count = planCounts[planName] || 0;
    const txRev = Math.round(txRevByPlan[planName] || 0);
    const unitPrice = dynamicPlanPricing[planName] ?? dynamicPlanPricing[normalizePlanName(planName)] ?? 0;
    const estRev = count * unitPrice;
    const revVal = hasTxRev ? txRev : estRev;
    return { planName, count, revVal, unitPrice };
  });
  const totalPlansRevBasis = Math.max(
    1,
    rawPlanItems.reduce((s, x) => s + x.revVal, 0)
  );
  const allPlans = rawPlanItems
    .map(({ planName, count, revVal, unitPrice }) => ({
      title:
        planName.toLowerCase().endsWith('plan') || planName.toLowerCase().includes('fee')
          ? planName
          : `${planName} Plan`,
      price: unitPrice,
      revenue: `₹${revVal.toLocaleString('en-IN')}`,
      growth: `${Math.round((revVal / totalPlansRevBasis) * 1000) / 10}% share`,
      users: `${count.toLocaleString('en-IN')} subscribers`,
      rawCount: count,
      rawRevenue: revVal
    }))
    .sort((a, b) => b.rawRevenue - a.rawRevenue || b.rawCount - a.rawCount || a.price - b.price);

  const activePlanItems = allPlans.filter((p) => p.rawCount > 0 || p.rawRevenue > 0);
  const topPlans = (activePlanItems.length > 0 ? activePlanItems : allPlans).slice(0, 5);

  const failedInRange = transactions.filter((t) => {
    if (t.status !== 'failed') return false;
    const d = new Date(t.date);
    return !Number.isNaN(d.getTime()) && d >= bounds.start && d <= bounds.end;
  }).length;

  const pendingInRange = transactions.filter((t) => {
    if (t.status !== 'pending') return false;
    const d = new Date(t.date);
    return !Number.isNaN(d.getTime()) && d >= bounds.start && d <= bounds.end;
  }).length;

  const allCategoryReports = [
    {
      id: 'rep-rev-summary',
      title: `Revenue & GST Settlement (${bounds.label})`,
      description: `Paid transactions: ${paidInRange.length} | Total Revenue: ₹${totalRevenue.toLocaleString('en-IN')}`,
      category: 'Revenue Reports',
      period: bounds.label,
      format: 'CSV',
      metricValue: `₹${totalRevenue.toLocaleString('en-IN')}`
    },
    {
      id: 'rep-rev-failures',
      title: `Failed & Pending Payments Audit`,
      description: `Failed: ${failedInRange} | Pending: ${pendingInRange} in ${bounds.label}`,
      category: 'Revenue Reports',
      period: bounds.label,
      format: 'CSV',
      metricValue: `${failedInRange + pendingInRange} txns`
    },
    {
      id: 'rep-usr-growth',
      title: `User Acquisition & Role Breakdown`,
      description: `Businessmen: ${businessmenCount} | Influencers: ${influencersCount} | Total: ${totalUsersCount}`,
      category: 'User Reports',
      period: bounds.label,
      format: 'CSV',
      metricValue: `${totalUsersCount} users`
    },
    {
      id: 'rep-usr-new',
      title: `New Signups in ${bounds.label}`,
      description: `${rangeUsersCount} new accounts registered vs ${prevUsersCount} in previous period`,
      category: 'User Reports',
      period: bounds.label,
      format: 'CSV',
      metricValue: `${rangeUsersCount} new`
    },
    {
      id: 'rep-sub-plans',
      title: `Active Subscription Tiers Breakdown`,
      description: `Paid Active: ${activeSubscriptionsCount} across ${Object.keys(planCounts).length || 1} plan tiers`,
      category: 'Subscription Reports',
      period: bounds.label,
      format: 'CSV',
      metricValue: `${activeSubscriptionsCount} active`
    },
    {
      id: 'rep-custom-exec',
      title: `Custom Executive Analytics (${bounds.label})`,
      description: `Combined Users (${totalUsersCount}), Revenue (₹${totalRevenue.toLocaleString('en-IN')}), Active Plans (${activeSubscriptionsCount})`,
      category: 'Custom Reports',
      period: bounds.label,
      format: 'CSV',
      metricValue: `₹${monthlyRevenue.toLocaleString('en-IN')} MRR`
    }
  ];

  const categoryReports =
    category === 'Overview'
      ? allCategoryReports
      : allCategoryReports.filter((r) => r.category === category);

  if (downloadParam) {
    const targetReports =
      downloadParam === 'all'
        ? categoryReports
        : categoryReports.filter((r) => r.id === downloadParam);
    const rowsToExport = targetReports.length > 0 ? targetReports : categoryReports;

    const csvLines = [
      'Report ID,Category,Title,Period,Metric,Summary',
      ...rowsToExport.map(
        (r) =>
          `"${r.id}","${r.category}","${r.title}","${r.period}","${r.metricValue}","${r.description}"`
      )
    ];

    return new NextResponse(csvLines.join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="DhandaGrow_${category.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv"`
      }
    });
  }

  const categoryViews = {
    Overview: {
      ...buildCategoryChartView('Overview'),
      categoryReports: allCategoryReports
    },
    'Revenue Reports': {
      ...buildCategoryChartView('Revenue Reports'),
      categoryReports: allCategoryReports.filter((r) => r.category === 'Revenue Reports')
    },
    'User Reports': {
      ...buildCategoryChartView('User Reports'),
      categoryReports: allCategoryReports.filter((r) => r.category === 'User Reports')
    },
    'Subscription Reports': {
      ...buildCategoryChartView('Subscription Reports'),
      categoryReports: allCategoryReports.filter((r) => r.category === 'Subscription Reports')
    },
    'Custom Reports': {
      ...buildCategoryChartView('Custom Reports'),
      categoryReports: allCategoryReports.filter((r) => r.category === 'Custom Reports')
    }
  };

  const prevActiveSubs = Math.max(0, activeSubscriptionsCount - newSubsInRange);

  return NextResponse.json({
    range: bounds.label,
    category,
    kpis: {
      totalUsers: totalUsersCount.toLocaleString('en-IN'),
      usersTrend: formatTrend(rangeUsersCount, prevUsersCount, '0%'),
      totalRevenue: `₹${totalRevenue.toLocaleString('en-IN')}`,
      revenueTrend: formatTrend(totalRevenue, prevRevenue, totalRevenue > 0 ? '↑ 100%' : '0%'),
      activeSubscriptions: activeSubscriptionsCount.toLocaleString('en-IN'),
      subsTrend: formatTrend(activeSubscriptionsCount, prevActiveSubs, activeSubscriptionsCount > 0 ? '↑ 100%' : '0%'),
      monthlyRevenue: `₹${monthlyRevenue.toLocaleString('en-IN')}`,
      mrrTrend: formatTrend(monthlyRevenue, prevMonthRevenue, monthlyRevenue > 0 ? '↑ 100%' : '0%')
    },
    maxRevenueVal,
    chartMeta,
    chartData,
    topPlans,
    allPlans,
    categoryReports,
    categoryViews,
    availablePlans: Array.from(new Set(Object.keys(dynamicPlanPricing).filter(Boolean))).sort(),
    metaStats: {
      paidCount: paidInRange.length,
      failedCount: failedInRange,
      pendingCount: pendingInRange,
      newUsers: rangeUsersCount
    }
  });
}
