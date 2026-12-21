import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/auth';
import { getMongoDb } from '@/lib/mongo';
import { fetchFromBackend } from '@/lib/suAiBackend';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const mongoDb = await getMongoDb();
    const [totalUsers, openTickets, leadsRes] = await Promise.all([
      mongoDb ? mongoDb.collection('users').countDocuments({}) : Promise.resolve(0),
      mongoDb
        ? mongoDb.collection('support_tickets').countDocuments({ status: 'Open' })
        : Promise.resolve(0),
      fetchFromBackend<{ summary?: { newLeads?: number } }>('/api/v1/admin/leads'),
    ]);

    const newLeads =
      typeof leadsRes.data?.summary?.newLeads === 'number' ? leadsRes.data.summary.newLeads : 0;

    return NextResponse.json({
      users: totalUsers,
      newLeads,
      openTickets,
    });
  } catch (err) {
    console.error('sidebar-counts error:', err);
    return NextResponse.json({ users: 0, newLeads: 0, openTickets: 0 });
  }
}
