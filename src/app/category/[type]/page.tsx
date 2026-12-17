import { prisma } from '@/lib/db';
import ContentCard from '@/components/ContentCard';
import { notFound } from 'next/navigation';
import { getServerLang, localizeContentList } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: { params: Promise<{ type: string }> }) {
  const resolvedParams = await params;
  const lang = await getServerLang();

  const typeMap: Record<string, { dbType: string; titleAr: string; titleEn: string }> = {
    movies: { dbType: 'MOVIE', titleAr: 'أفلام', titleEn: 'Movies' },
    series: { dbType: 'SERIES', titleAr: 'مسلسلات', titleEn: 'Series' },
    anime: { dbType: 'ANIME', titleAr: 'أنمي', titleEn: 'Anime' },
  };

  const currentType = typeMap[resolvedParams.type];
  if (!currentType) notFound();

  const rawItems = await prisma.content.findMany({
    where: { type: currentType.dbType },
    orderBy: { createdAt: 'desc' },
    include: { translations: true },
  });
  const items = await localizeContentList(rawItems, lang);

  const heading = lang === 'ar' ? currentType.titleAr : currentType.titleEn;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-white mb-8">{heading}</h1>
      {items.length === 0 ? (
        <p className="text-zinc-500">—</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => (
            <ContentCard key={item.id} item={item} fluid />
          ))}
        </div>
      )}
    </div>
  );
}