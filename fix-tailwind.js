const fs = require('fs');
const path = require('path');

// 1. Create postcss.config.mjs
const postcssConfig = `const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
`;

// 2. Clean globals.css with Tailwind v4 import + @source
const globalsCss = `@import "tailwindcss";
@source "../";

:root {
  color-scheme: dark;
}

html,
body {
  background-color: #09090b;
  color: #fafafa;
  font-family: var(--font-cairo), system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
  -webkit-tap-highlight-color: transparent;
  overflow-x: hidden;
}

body {
  padding-bottom: 80px;
}

@media (min-width: 768px) {
  body {
    padding-bottom: 0;
  }
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
`;

// 3. Clean Header.tsx (with whitespace-nowrap so links never mash)
const header = `'use client';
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
`;

fs.writeFileSync('postcss.config.mjs', postcssConfig, 'utf8');
console.log('✅ Created: postcss.config.mjs');

fs.writeFileSync('src/app/globals.css', globalsCss, 'utf8');
console.log('✅ Fixed: src/app/globals.css');

fs.writeFileSync('src/components/Header.tsx', header, 'utf8');
console.log('✅ Fixed: src/components/Header.tsx');

console.log('\n🎉 Tailwind CSS production config fixed!');