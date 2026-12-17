'use client';
import { useRef, ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import ContentCard from './ContentCard';
import { useLanguage } from './LanguageProvider';

export default function ContentRow({
  title,
  items,
  link,
}: {
  title: ReactNode;
  items: any[];
  link?: string;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  if (items.length === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo =
        direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative group/row">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
        {link && (
          <Link href={link} className="text-sm text-zinc-400 hover:text-white transition">
            {t('see_all')}
          </Link>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => scroll('left')}
          className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-black/60 hover:bg-[#e50914] p-2 rounded-full opacity-0 group-hover/row:opacity-100 transition hidden md:block"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>

        <div
          ref={rowRef}
          className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 scroll-smooth"
        >
          {items.map((item) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>

        <button
          onClick={() => scroll('right')}
          className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-black/60 hover:bg-[#e50914] p-2 rounded-full opacity-0 group-hover/row:opacity-100 transition hidden md:block"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      </div>
    </section>
  );
}
