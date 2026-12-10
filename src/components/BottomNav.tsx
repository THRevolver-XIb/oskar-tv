'use client';
import Link from 'next/link';
import { Home, Film, Tv, PlaySquare, Trophy } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { name: 'الرئيسية', href: '/', icon: Home },
    { name: 'المسلسلات', href: '/category/series', icon: PlaySquare },
    { name: 'الأفلام', href: '/category/movies', icon: Film },
    { name: 'القنوات', href: '/live-tv', icon: Tv },
    { name: 'مباريات', href: '/football', icon: Trophy }, // NEW FOOTBALL LINK
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#0f0f11] border-t border-zinc-800 flex justify-around items-center h-16 z-50 px-2">
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
              isActive ? 'text-[#e50914]' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Icon className="w-6 h-6" />
            <span className="text-[10px] font-medium">{item.name}</span>
          </Link>
        );
      })}
    </div>
  );
}