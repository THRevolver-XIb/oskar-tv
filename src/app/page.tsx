import Link from 'next/link';
import { Play } from 'lucide-react';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const allContent = await prisma.content.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const hero = allContent.find(c => c.isFeatured) || allContent[0];

  const series = allContent.filter(c => c.type === 'SERIES');
  const movies = allContent.filter(c => c.type === 'MOVIE');
  const anime = allContent.filter(c => c.type === 'ANIME');

  return (
    <div className="max-w-7xl mx-auto pb-10">
      {hero && (
        <div className="relative w-full h-[300px] md:h-[400px] bg-zinc-900 overflow-hidden">
          <img 
            src={hero.backdrop || hero.poster || ''} 
            alt={hero.titleAr} 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/40 to-transparent" />
          <div className="absolute bottom-6 left-0 right-0 px-4 md:px-8">
            <h1 className="text-3xl md:text-5xl font-black text-white mb-2 shadow-sm">{hero.titleAr}</h1>
            <p className="text-zinc-300 text-sm md:text-base max-w-lg mb-4 line-clamp-2">{hero.description}</p>
            <div className="flex items-center gap-3">
              <Link href={`/watch/${hero.id}`} className="bg-[#e50914] hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-lg flex items-center gap-2 transition">
                <Play className="w-5 h-5 fill-current" />
                مشاهدة الآن
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 px-4 md:px-8 space-y-8">
        <ContentRow title="مسلسلات" items={series} link="/series" />
        <ContentRow title="أفلام" items={movies} link="/movies" />
        <ContentRow title="أنمي" items={anime} link="/anime" />
      </div>
    </div>
  );
}

function ContentRow({ title, items, link }: { title: string, items: any[], link: string }) {
  if (items.length === 0) return null;
  
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <Link href={link} className="text-sm text-zinc-400 hover:text-white">عرض الكل</Link>
      </div>
      
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
        {items.map((item) => (
          <Link key={item.id} href={`/watch/${item.id}`} className="shrink-0 w-[130px] md:w-[160px] group">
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
    </div>
  );
}