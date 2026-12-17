import { prisma } from '@/lib/db';
import HeroSection from '@/components/HeroSection';
import ContentRow from '@/components/ContentRow';
import T from '@/components/T';
import { getServerLang, getLocalizedContent, localizeContentList } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const lang = await getServerLang();
  const allContent = await prisma.content.findMany({
    orderBy: { createdAt: 'desc' },
    include: { translations: true },
  });

  const rawHero = allContent.find((c) => c.isFeatured) || allContent[0];
  const hero = rawHero ? await getLocalizedContent(rawHero, lang) : null;

  const localizedAll = await localizeContentList(allContent, lang);
  const latest = localizedAll.slice(0, 12);
  const topRated = [...localizedAll]
    .filter((c) => c.rating)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 12);
  const series = localizedAll.filter((c) => c.type === 'SERIES');
  const movies = localizedAll.filter((c) => c.type === 'MOVIE');
  const anime = localizedAll.filter((c) => c.type === 'ANIME');

  return (
    <div className="max-w-[1600px] mx-auto pb-10">
      {hero && <HeroSection hero={hero} />}
      <div className="mt-8 px-4 md:px-8 space-y-10">
        <ContentRow title={<T k="added_recently" />} items={latest} />
        <ContentRow title={<T k="top_rated" />} items={topRated} />
        <ContentRow title={<T k="series" />} items={series} link="/category/series" />
        <ContentRow title={<T k="movies" />} items={movies} link="/category/movies" />
        <ContentRow title={<T k="anime" />} items={anime} link="/category/anime" />
      </div>
    </div>
  );
}