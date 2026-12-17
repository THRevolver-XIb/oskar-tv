import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

const TMDB_LANGS = ['ar-SA', 'en-US', 'fr-FR', 'es-ES', 'tr-TR'];
const LANG_CODES = ['ar', 'en', 'fr', 'es', 'tr'];

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { tmdbId } = await req.json();
    if (!tmdbId) return NextResponse.json({ error: 'TMDB ID is required' }, { status: 400 });
    const apiKey = process.env.TMDB_API_KEY;

    const movieRes = await fetch('https://api.themoviedb.org/3/movie/' + tmdbId + '?api_key=' + apiKey + '&language=ar-SA');
    if (!movieRes.ok) return NextResponse.json({ error: 'Movie not found on TMDB' }, { status: 404 });
    const movieData = await movieRes.json();

    const translationPromises = TMDB_LANGS.map(async (l: string, idx: number) => {
      const [res, imgRes] = await Promise.all([
        fetch('https://api.themoviedb.org/3/movie/' + tmdbId + '?api_key=' + apiKey + '&language=' + l),
        fetch('https://api.themoviedb.org/3/movie/' + tmdbId + '/images?api_key=' + apiKey + '&include_image_language=' + LANG_CODES[idx] + ',en,null')
      ]);
      const d: any = res.ok ? await res.json() : null;
      const im: any = imgRes.ok ? await imgRes.json() : null;
      return { code: LANG_CODES[idx], d, im };
    });
    const translationsRaw = await Promise.all(translationPromises);

    const serverLinks = [
      { provider: 'Oskar Server 1', url: 'https://vidsrc.net/embed/movie?tmdb=' + tmdbId },
      { provider: 'Oskar Server 2', url: 'https://vidlink.pro/movie/' + tmdbId },
      { provider: 'Oskar Server 3', url: 'https://www.2embed.cc/embed/' + tmdbId },
      { provider: 'Oskar Server 4', url: 'https://embed.su/embed/movie/' + tmdbId },
    ];

    const titleAr = movieData.title;
    const titleEn = movieData.original_title;
    const slug = ((titleEn || titleAr).toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '-' + Date.now();

    const translationsCreate = translationsRaw.filter((t: any) => t.d).map((t: any) => {
      const posters: any[] = t.im?.posters || [];
      const backdrops: any[] = t.im?.backdrops || [];
      const bestPoster = posters.find((p: any) => p.iso_639_1 === t.code) || posters.find((p: any) => p.iso_639_1 === 'en') || posters[0];
      const bestBackdrop = backdrops.find((b: any) => b.iso_639_1 === t.code) || backdrops.find((b: any) => b.iso_639_1 === 'en') || backdrops[0];
      return {
        lang: t.code,
        title: t.d.title || titleAr,
        description: t.d.overview || '',
        poster: bestPoster?.file_path ? ('https://image.tmdb.org/t/p/w500' + bestPoster.file_path) : (t.d.poster_path ? 'https://image.tmdb.org/t/p/w500' + t.d.poster_path : null),
        backdrop: bestBackdrop?.file_path ? ('https://image.tmdb.org/t/p/original' + bestBackdrop.file_path) : (t.d.backdrop_path ? 'https://image.tmdb.org/t/p/original' + t.d.backdrop_path : null),
        genres: Array.isArray(t.d.genres) ? t.d.genres.map((g: any) => g.name).join(',') : '',
      };
    });

    await prisma.content.create({
      data: {
        slug,
        tmdbId: Number(tmdbId),
        titleAr,
        titleEn,
        description: movieData.overview || 'لا يوجد وصف.',
        poster: movieData.poster_path ? ('https://image.tmdb.org/t/p/w500' + movieData.poster_path) : null,
        backdrop: movieData.backdrop_path ? ('https://image.tmdb.org/t/p/original' + movieData.backdrop_path) : null,
        year: movieData.release_date ? Number(movieData.release_date.split('-')[0]) : null,
        rating: movieData.vote_average,
        type: 'MOVIE',
        category: 'FOREIGN',
        isTranslated: true,
        sources: {
          create: serverLinks.map((server) => ({ provider: server.provider, url: server.url, type: 'embed', quality: '1080p', language: 'ar' })),
        },
        translations: { create: translationsCreate },
      },
    });

    return NextResponse.json({ success: true, message: 'تم إضافة ' + titleAr + ' مع 4 سيرفرات وجميع اللغات!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
