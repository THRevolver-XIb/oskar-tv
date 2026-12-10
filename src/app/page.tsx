import { prisma } from '@/lib/db';
import HeroSection from '@/components/HeroSection';
import ContentRow from '@/components/ContentRow';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const allContent = await prisma.content.findMany({ orderBy: { createdAt: 'desc' } });
  const hero = allContent.find((c) => c.isFeatured) || allContent[0];
  const latest = allContent.slice(0, 12);
  const topRated = [...allContent].filter((c) => c.rating).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 12);
  const series = allContent.filter((c) => c.type === 'SERIES');
  const movies = allContent.filter((c) => c.type === 'MOVIE');
  const anime = allContent.filter((c) => c.type === 'ANIME');

  return (
    <div className="max-w-[1600px] mx-auto pb-10">
      {hero && <HeroSection hero={hero} />}
      <div className="mt-8 px-4 md:px-8 space-y-10">
        <ContentRow title="أضيف حديثًا" items={latest} />
        <ContentRow title="الأعلى تقييمًا" items={topRated} />
        <ContentRow title="مسلسلات" items={series} link="/category/series" />
        <ContentRow title="أفلام" items={movies} link="/category/movies" />
        <ContentRow title="أنمي" items={anime} link="/category/anime" />
      </div>
    </div>
  );
}
