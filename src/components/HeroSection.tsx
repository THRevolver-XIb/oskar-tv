'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Play, Info } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export default function HeroSection({ hero }: { hero: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useLanguage();
  const title = hero.title || hero.titleAr;
  const backdrop = hero.displayBackdrop || hero.backdrop || hero.displayPoster || hero.poster || '';

  return (
    <div className="relative w-full h-[400px] md:h-[500px] bg-zinc-900 overflow-hidden">
      <img src={backdrop} alt="" className="w-full h-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent" />
      <div className="absolute bottom-8 inset-x-0 px-4 md:px-8 max-w-4xl">
        <div className="flex items-center flex-wrap gap-3 text-xs md:text-sm text-zinc-300 mb-3 font-medium">
          {hero.rating && <span className="text-yellow-500 font-bold">★ {hero.rating.toFixed(1)}</span>}
          {hero.year && <span>{hero.year}</span>}
          {hero.quality && <span className="bg-zinc-800/80 border border-zinc-700 px-2 py-0.5 rounded">{hero.quality}</span>}
          {hero.displayGenres && <span className="text-zinc-400">{hero.displayGenres}</span>}
        </div>
        <h1 className="text-3xl md:text-6xl font-black text-white mb-4 shadow-sm">{title}</h1>
        <div className="mb-6">
          <p className={"text-zinc-300 text-sm md:text-base leading-relaxed " + (isExpanded ? "" : "line-clamp-2 md:line-clamp-3")}>{hero.description}</p>
          {hero.description && hero.description.length > 100 && (
            <button onClick={() => setIsExpanded(!isExpanded)} className="text-[#e50914] text-sm font-bold mt-2 hover:underline">
              {isExpanded ? t('less') : t('more')}
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link href={"/watch/" + hero.id} className="bg-[#e50914] hover:bg-red-700 text-white font-bold px-8 py-3 rounded-lg flex items-center gap-2 transition shadow-lg shadow-red-900/20">
            <Play className="w-5 h-5 fill-current" /> {t('watch_now')}
          </Link>
          <Link href={"/watch/" + hero.id} className="bg-zinc-800/80 hover:bg-zinc-700 backdrop-blur-md text-white font-bold px-6 py-3 rounded-lg flex items-center gap-2 transition">
            <Info className="w-5 h-5" /> {t('details')}
          </Link>
        </div>
      </div>
    </div>
  );
}