import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { matchId, stadium, referee, broadcaster } = body;

    if (!matchId) throw new Error('Match ID is missing');

    await prisma.match.update({
      where: { id: matchId },
      data: {
        stadium: stadium || 'غير محدد',
        referee: referee || 'غير محدد',
        broadcaster: broadcaster || 'غير محدد',
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Edit Match Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}