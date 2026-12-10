import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  // FIXED: Added await before cookies()
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { titleAr, titleEn, type, poster } = body;

    const baseSlug = (titleEn || titleAr || 'movie').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = `${baseSlug}-${Date.now()}`;

    const newContent = await prisma.content.create({
      data: {
        slug: slug,
        titleAr: titleAr,
        titleEn: titleEn || null,
        type: type,
        poster: poster,
        backdrop: poster,
        description: 'سيتم إضافة القصة قريباً...',
        category: 'GENERAL',
        isTranslated: true,
        genres: '',
        cast: '',
        isFeatured: false,
      },
    });

    return NextResponse.json({ success: true, data: newContent });
  } catch (error: any) {
    console.error("Database Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}