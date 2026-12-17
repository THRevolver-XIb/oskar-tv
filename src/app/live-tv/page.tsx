import { prisma } from '@/lib/db';
import Link from 'next/link';
import { getServerLang } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const CATEGORY_TRANSLATIONS: Record<string, Record<string, string>> = {
  sports: { ar: 'رياضة', en: 'Sports', fr: 'Sports', es: 'Deportes', tr: 'Spor' },
  movies: { ar: 'أفلام', en: 'Movies', fr: 'Films', es: 'Películas', tr: 'Filmler' },
  news: { ar: 'أخبار', en: 'News', fr: 'Actualités', es: 'Noticias', tr: 'Haberler' },
  kids: { ar: 'أطفال', en: 'Kids', fr: 'Enfants', es: 'Niños', tr: 'Çocuk' },
  general: { ar: 'عام', en: 'General', fr: 'Général', es: 'General', tr: 'Genel' },
};

const PAGE_TITLES: Record<string, string> = {
  ar: 'قنوات مباشرة', en: 'Live TV', fr: 'TV en direct', es: 'TV en vivo', tr: 'Canlı TV'
};

export default async function LiveTVPage() {
  const lang = await getServerLang();
  const channels = await prisma.channel.findMany({
    where: { isActive: true },
    orderBy: { nameAr: 'asc' },
  });

  const byCategory = channels.reduce<Record<string, typeof channels>>((acc, c) => {
    (acc[c.category] ??= []).push(c);
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-white mb-8">{PAGE_TITLES[lang] || PAGE_TITLES.ar}</h1>
      {channels.length === 0 && <p className="text-zinc-500">—</p>}
      {Object.entries(byCategory).map(([cat, list]) => (
        <section key={cat} className="mb-10">
          <h2 className="text-xl font-semibold text-white mb-4">
            {CATEGORY_TRANSLATIONS[cat]?.[lang] || cat}
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
            {list.map((ch) => {
              const chName = lang === 'ar' ? ch.nameAr : (ch.nameEn || ch.nameAr);
              return (
                <Link key={ch.id} href={"/live-tv/" + ch.slug} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-[#e50914] transition group aspect-square">
                  {ch.logo ? (
                    <img src={ch.logo} alt={chName} className="w-12 h-12 object-contain" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500 font-bold">{chName.charAt(0)}</div>
                  )}
                  <span className="text-xs font-semibold text-zinc-300 text-center group-hover:text-white transition">{chName}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}