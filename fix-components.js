const fs = require('fs');

// 1. ContentCard
const contentCard = `import Link from 'next/link';

type Item = {
  id: string;
  titleAr: string;
  poster: string | null;
  rating: number | null;
  year: number | null;
  quality?: string | null;
};

export default function ContentCard({ item, fluid = false }: { item: Item; fluid?: boolean }) {
  return (
    <Link
      href={\`/watch/\${item.id}\`}
      className={\`group \${fluid ? '' : 'shrink-0 w-[130px] md:w-[160px] snap-start'}\`}
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-800 border border-zinc-800 group-hover:border-[#e50914] group-active:scale-95 transition">
        {item.poster && (
          <img src={item.poster} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute top-2 inset-x-2 flex justify-between items-start">
          {item.rating ? (
            <div className="bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-yellow-500">★ {item.rating.toFixed(1)}</div>
          ) : <div />}
          {item.year && (
            <div className="bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-white">{item.year}</div>
          )}
        </div>
        {item.quality && (
          <div className="absolute top-10 right-2 bg-[#e50914] px-1.5 py-0.5 rounded text-[10px] font-bold text-white">{item.quality}</div>
        )}
      </div>
      <h3 className="text-sm font-semibold text-zinc-200 mt-2 truncate group-hover:text-[#e50914] transition">{item.titleAr}</h3>
    </Link>
  );
}
`;
fs.writeFileSync('src/components/ContentCard.tsx', contentCard);

// 2. HeroSection
const heroSection = `'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Play, Info } from 'lucide-react';

export default function HeroSection({ hero }: { hero: any }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="relative w-full h-[400px] md:h-[500px] bg-zinc-900 overflow-hidden">
      <img src={hero.backdrop || hero.poster || ''} alt="" className="w-full h-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent" />
      <div className="absolute bottom-8 inset-x-0 px-4 md:px-8 max-w-4xl">
        <div className="flex items-center flex-wrap gap-3 text-xs md:text-sm text-zinc-300 mb-3 font-medium">
          {hero.rating && <span className="text-yellow-500 font-bold">★ {hero.rating.toFixed(1)}</span>}
          {hero.year && <span>{hero.year}</span>}
          {hero.quality && <span className="bg-zinc-800/80 border border-zinc-700 px-2 py-0.5 rounded">{hero.quality}</span>}
          {hero.genres && <span className="text-zinc-400">{hero.genres}</span>}
        </div>
        <h1 className="text-3xl md:text-6xl font-black text-white mb-4 shadow-sm">{hero.titleAr}</h1>
        <div className="mb-6">
          <p className={\`text-zinc-300 text-sm md:text-base leading-relaxed \${isExpanded ? '' : 'line-clamp-2 md:line-clamp-3'}\`}>
            {hero.description}
          </p>
          {hero.description && hero.description.length > 100 && (
            <button onClick={() => setIsExpanded(!isExpanded)} className="text-[#e50914] text-sm font-bold mt-2 hover:underline">
              {isExpanded ? 'أقل' : 'المزيد'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link href={\`/watch/\${hero.id}\`} className="bg-[#e50914] hover:bg-red-700 text-white font-bold px-8 py-3 rounded-lg flex items-center gap-2 transition shadow-lg shadow-red-900/20">
            <Play className="w-5 h-5 fill-current" /> مشاهدة الآن
          </Link>
          <Link href={\`/watch/\${hero.id}\`} className="bg-zinc-800/80 hover:bg-zinc-700 backdrop-blur-md text-white font-bold px-6 py-3 rounded-lg flex items-center gap-2 transition">
            <Info className="w-5 h-5" /> التفاصيل
          </Link>
        </div>
      </div>
    </div>
  );
}
`;
fs.writeFileSync('src/components/HeroSection.tsx', heroSection);

// 3. ContentRow
const contentRow = `'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import ContentCard from './ContentCard';

export default function ContentRow({ title, items, link }: { title: string; items: any[]; link?: string }) {
  const rowRef = useRef<HTMLDivElement>(null);
  if (items.length === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative group/row">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
        {link && <Link href={link} className="text-sm text-zinc-400 hover:text-white transition">عرض الكل</Link>}
      </div>
      <div className="relative">
        <button onClick={() => scroll('left')} className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-black/60 hover:bg-[#e50914] p-2 rounded-full opacity-0 group-hover/row:opacity-100 transition hidden md:block">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <div ref={rowRef} className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 scroll-smooth">
          {items.map((item) => <ContentCard key={item.id} item={item} />)}
        </div>
        <button onClick={() => scroll('right')} className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-black/60 hover:bg-[#e50914] p-2 rounded-full opacity-0 group-hover/row:opacity-100 transition hidden md:block">
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      </div>
    </section>
  );
}
`;
fs.writeFileSync('src/components/ContentRow.tsx', contentRow);

// 4. Footer
const footer = `import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 mt-16 py-8 text-center text-sm text-zinc-500 mb-16 md:mb-0">
      <p>© {new Date().getFullYear()} Oskar TV — كل الحقوق محفوظة</p>
      <div className="flex justify-center gap-4 mt-2">
        <Link href="/" className="hover:text-white">اتصل بنا</Link>
        <Link href="/" className="hover:text-white">سياسة الخصوصية</Link>
      </div>
    </footer>
  );
}
`;
fs.writeFileSync('src/components/Footer.tsx', footer);

// 5. Layout Update
const layout = `import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

export const metadata: Metadata = {
  title: "Oskar TV | أوسكار تيفي",
  description: "مسلسلات، أفلام، أنمي، مصارعة، مباريات، وقنوات مباشرة",
};

export const viewport: Viewport = {
  themeColor: "#0f0f11",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={\`\${cairo.variable} antialiased\`}>
        <Header />
        <main className="pt-14">{children}</main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
`;
fs.writeFileSync('src/app/layout.tsx', layout);

// 6. Home Page Update
const homePage = `import { prisma } from '@/lib/db';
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
`;
fs.writeFileSync('src/app/page.tsx', homePage);

console.log('✅ All components and pages created successfully!');