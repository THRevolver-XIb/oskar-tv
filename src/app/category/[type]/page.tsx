import { prisma } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: { params: Promise<{ type: string }> }) {
  const resolvedParams = await params;
  const typeMap: Record<string, { dbType: string, title: string }> = {
    movies: { dbType: 'MOVIE', title: 'أفلام' },
    series: { dbType: 'SERIES', title: 'مسلسلات' },
    anime: { dbType: 'ANIME', title: 'أنمي' },
  };

  const currentType = typeMap[resolvedParams.type];
  if (!currentType) notFound();

  const items = await prisma.content.findMany({
    where: { type: currentType.dbType },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-white mb-8">{currentType.title}</h1>
      
      {items.length === 0 ? (
        <p className="text-zinc-500">لا يوجد محتوى في هذا القسم حالياً.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => (
            <Link key={item.id} href={`/watch/${item.id}`} className="group">
              <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-800 border border-zinc-800 group-hover:border-[#e50914] transition">
                <img src={item.poster || ''} alt={item.titleAr} className="w-full h-full object-cover" />
                {item.rating && (
                  <div className="absolute top-2 left-2 bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-yellow-500">
                    ★ {item.rating}
                  </div>
                )}
              </div>
              <h3 className="text-sm font-semibold text-zinc-200 mt-2 truncate group-hover:text-[#e50914] transition">
                {item.titleAr}
              </h3>
              <p className="text-xs text-zinc-500">{item.year}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}