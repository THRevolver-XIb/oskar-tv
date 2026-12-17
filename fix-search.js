const fs = require('fs');
const path = require('path');

const files = {

  // 1. Search Page
  'src/app/search/page.tsx': `import { prisma } from '@/lib/db';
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
`,

  // 2. Search Form
  'src/components/SearchForm.tsx': `'use client';
import { Search } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export default function SearchForm({ defaultQuery }: { defaultQuery: string }) {
  const { t } = useLanguage();

  return (
    <div>
      <form action="/search" className="relative mb-6">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
        <input
          name="q"
          defaultValue={defaultQuery}
          autoFocus
          placeholder={t('search_placeholder')}
          className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#e50914] outline-none rounded-xl py-3 pr-10 pl-4 text-white placeholder:text-zinc-500"
        />
      </form>
      {!defaultQuery && <p className="text-zinc-500">{t('search_hint')}</p>}
    </div>
  );
}
`,

  // 3. Header with LanguageSwitcher + Search
  'src/components/Header.tsx': `'use client';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const links = [
    { name: t('nav_series'), href: '/category/series' },
    { name: t('nav_movies'), href: '/category/movies' },
    { name: t('nav_anime'), href: '/category/anime' },
    { name: t('nav_live'), href: '/live-tv' },
    { name: t('nav_matches'), href: '/football' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 bg-[#0f0f11]/90 backdrop-blur-md border-b border-zinc-800 z-50 h-14 flex items-center justify-between px-4">
      <div className="flex items-center gap-6">
        <Link href="/" className="text-xl font-black text-[#e50914] tracking-tight">
          Oskar <span className="text-white">TV</span>
        </Link>

        <nav className="hidden md:flex items-center gap-5">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={'text-sm font-bold transition ' + (pathname.startsWith(l.href) ? 'text-[#e50914]' : 'text-zinc-300 hover:text-white')}
            >
              {l.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <LanguageSwitcher />

        <Link
          href="/search"
          aria-label={t('nav_search')}
          className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 hover:text-white hover:border-[#e50914] transition"
        >
          <Search className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
}
`,

  // 4. BottomNav
  'src/components/BottomNav.tsx': `'use client';
import Link from 'next/link';
import { Home, Film, Tv, PlaySquare, Search, Trophy } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { name: t('nav_home'), href: '/', icon: Home },
    { name: t('nav_series'), href: '/category/series', icon: PlaySquare },
    { name: t('nav_movies'), href: '/category/movies', icon: Film },
    { name: t('nav_matches'), href: '/football', icon: Trophy },
    { name: t('nav_live'), href: '/live-tv', icon: Tv },
    { name: t('nav_search'), href: '/search', icon: Search },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#0f0f11]/95 backdrop-blur-md border-t border-zinc-800 flex justify-around items-center h-16 z-50 px-1 pb-[env(safe-area-inset-bottom)]">
      {navItems.map((item) => {
        const isActive =
          item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={'flex flex-col items-center justify-center flex-1 h-full gap-1 transition ' + (isActive ? 'text-[#e50914]' : 'text-zinc-500 active:text-zinc-300')}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
`,

  // 5. Layout with LanguageProvider
  'src/app/layout.tsx': `import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

export const metadata: Metadata = {
  title: "Oskar TV | أوسكار تيفي",
  description: "مسلسلات، أفلام، أنمي، مصارعة، مباريات، وقنوات مباشرة",
};

export const viewport: Viewport = {
  themeColor: "#0f0f11",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={cairo.variable + " antialiased"}>
        <LanguageProvider>
          <Header />
          <main className="pt-14">{children}</main>
          <Footer />
          <BottomNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
`
};

Object.entries(files).forEach(([filePath, content]) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Updated: ' + filePath);
});

console.log('\n🎉 Search page + Header + Layout fixed!');