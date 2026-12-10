import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  // Auth check
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { tmdbId } = await req.json();
    if (!tmdbId) return NextResponse.json({ error: 'TMDB ID is required' }, { status: 400 });

    const apiKey = process.env.TMDB_API_KEY;

    // 1. Fetch movie details from TMDB
    const tmdbRes = await fetch(
      `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${apiKey}&language=ar`
    );
    
    if (!tmdbRes.ok) return NextResponse.json({ error: 'Movie not found on TMDB' }, { status: 404 });
    const movieData = await tmdbRes.json();

    // 2. Generate Server Links automatically
    const serverLinks = [
      { provider: 'Oskar Server 1', url: `https://vidsrc.net/embed/movie?tmdb=${tmdbId}` },
      { provider: 'Oskar Server 2', url: `https://vidlink.pro/movie/${tmdbId}` },
      { provider: 'Oskar Server 3', url: `https://www.2embed.cc/embed/${tmdbId}` },
      { provider: 'Oskar Server 4', url: `https://embed.su/embed/movie/${tmdbId}` },
    ];

    // 3. Save to Database
    const titleAr = movieData.title;
    const titleEn = movieData.original_title;
    const slug = `${(titleEn || titleAr).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;

    const newContent = await prisma.content.create({
      data: {
        slug,
        tmdbId: Number(tmdbId),
        titleAr: titleAr,
        titleEn: titleEn,
        description: movieData.overview || 'لا يوجد وصف.',
        poster: movieData.poster_path ? `https://image.tmdb.org/t/p/w500${movieData.poster_path}` : null,
        backdrop: movieData.backdrop_path ? `https://image.tmdb.org/t/p/original${movieData.backdrop_path}` : null,
        year: movieData.release_date ? Number(movieData.release_date.split('-')[0]) : null,
        rating: movieData.vote_average,
        type: 'MOVIE',
        category: 'FOREIGN',
        isTranslated: true,
        sources: {
          create: serverLinks.map((server) => ({
            provider: server.provider,
            url: server.url,
            type: 'embed',
            quality: '1080p',
            language: 'ar',
          })),
        },
      },
      include: { sources: true },
    });

    return NextResponse.json({
      success: true,
      message: `تم إضافة ${titleAr} مع ${newContent.sources.length} سيرفرات تلقائياً!`,
    });

  } catch (error: any) {
    console.error('Magic Import Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}