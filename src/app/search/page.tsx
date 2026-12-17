import { prisma } from '@/lib/db';
import ContentCard from '@/components/ContentCard';
import { getServerLang, localizeContentList } from '@/lib/i18n';
import SearchForm from '@/components/SearchForm';

export const dynamic = 'force-dynamic';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams;
  const query = q.trim();
  const lang = await getServerLang();

  const rawResults = query
    ? await prisma.content.findMany({
        where: {
          OR: [
            { titleAr: { contains: query, mode: 'insensitive' } },
            { titleEn: { contains: query, mode: 'insensitive' } },
          ],
        },
        orderBy: { createdAt: 'desc' },
        take: 60,
        include: { translations: true },
      })
    : [];

  const results = await localizeContentList(rawResults, lang);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <SearchForm defaultQuery={query} />
      {results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-6">
          {results.map((item) => (
            <ContentCard key={item.id} item={item} fluid />
          ))}
        </div>
      )}
    </div>
  );
}
