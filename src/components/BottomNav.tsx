'use client';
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
