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
    const { tmdbId } = await req.json();
    if (!tmdbId) return NextResponse.json({ error: 'TMDB ID is required' }, { status: 400 });

    const apiKey = process.env.TMDB_API_KEY;

    // 1. Fetch TV Show Details
    const tvRes = await fetch(`https://api.themoviedb.org/3/tv/${tmdbId}?api_key=${apiKey}&language=ar`);
    if (!tvRes.ok) return NextResponse.json({ error: 'TV Show not found on TMDB' }, { status: 404 });
    const tvData = await tvRes.json();

    // 2. Prepare Episodes and Servers
    const episodesToCreate = [];
    
    // Loop through seasons (ignoring Season 0 which is usually Specials)
    for (const season of tvData.seasons) {
      if (season.season_number === 0) continue;

      const seasonRes = await fetch(`https://api.themoviedb.org/3/tv/${tmdbId}/season/${season.season_number}?api_key=${apiKey}&language=ar`);
      const seasonData = await seasonRes.json();

      for (const ep of seasonData.episodes) {
        // Generate Servers for this specific episode
        const serverLinks = [
          { provider: 'Oskar Server 1', url: `https://vidsrc.net/embed/tv?tmdb=${tmdbId}&season=${season.season_number}&episode=${ep.episode_number}` },
          { provider: 'Oskar Server 2', url: `https://vidlink.pro/tv/${tmdbId}/${season.season_number}/${ep.episode_number}` },
          { provider: 'Oskar Server 3', url: `https://www.2embed.cc/embedtv/${tmdbId}&s=${season.season_number}&e=${ep.episode_number}` },
          { provider: 'Oskar Server 4', url: `https://embed.su/embed/tv/${tmdbId}/${season.season_number}/${ep.episode_number}` },
        ];

        episodesToCreate.push({
          seasonNum: season.season_number,
          episodeNum: ep.episode_number,
          titleAr: ep.name || `الحلقة ${ep.episode_number}`,
          runtime: ep.runtime,
          thumbnail: ep.still_path ? `https://image.tmdb.org/t/p/w300${ep.still_path}` : null,
          sources: {
            create: serverLinks.map((s) => ({
              provider: s.provider,
              url: s.url,
              type: 'embed',
              quality: '1080p',
              language: 'ar',
            })),
          },
        });
      }
    }

    // 3. Save to Database
    const titleAr = tvData.name;
    const titleEn = tvData.original_name;
    const slug = `${(titleEn || titleAr).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;

    const newContent = await prisma.content.create({
      data: {
        slug,
        tmdbId: Number(tmdbId),
        titleAr: titleAr,
        titleEn: titleEn,
        description: tvData.overview || 'لا يوجد وصف.',
        poster: tvData.poster_path ? `https://image.tmdb.org/t/p/w500${tvData.poster_path}` : null,
        backdrop: tvData.backdrop_path ? `https://image.tmdb.org/t/p/original${tvData.backdrop_path}` : null,
        year: tvData.first_air_date ? Number(tvData.first_air_date.split('-')[0]) : null,
        rating: tvData.vote_average,
        type: 'SERIES',
        category: 'FOREIGN',
        isTranslated: true,
        episodes: {
          create: episodesToCreate,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `تم إضافة مسلسل ${titleAr} مع ${episodesToCreate.length} حلقة بنجاح!`,
    });

  } catch (error: any) {
    console.error('TV Import Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}