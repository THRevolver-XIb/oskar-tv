'use client';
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
      <div className="flex items-center gap-6 min-w-0">
        <Link href="/" className="text-xl font-black text-[#e50914] tracking-tight whitespace-nowrap shrink-0">
          Oskar <span className="text-white">TV</span>
        </Link>

        <nav className="hidden md:flex items-center gap-5">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                'text-sm font-bold whitespace-nowrap transition ' +
                (pathname.startsWith(l.href)
                  ? 'text-[#e50914]'
                  : 'text-zinc-300 hover:text-white')
              }
            >
              {l.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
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
