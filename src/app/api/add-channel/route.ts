import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { nameAr, logo, category, url, quality } = body;

    const baseSlug = nameAr.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = `${baseSlug}-${Date.now()}`;

    await prisma.channel.create({
      data: {
        slug,
        nameAr,
        logo: logo || null,
        category: category || 'general',
        country: 'عربي',
        isActive: true,
        sources: {
          create: {
            url: url,
            quality: quality || '1080p'
            // REMOVED the 'type' field here because it doesn't exist in the ChannelSource table
          }
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Add Channel Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}