const fs = require('fs');
const path = require('path');

const files = {

  // 1. LanguageProvider.tsx
  'src/components/LanguageProvider.tsx': `'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type LangCode = 'ar' | 'en' | 'fr' | 'es' | 'tr';

export const LANGUAGES: { code: LangCode; label: string; flag: string; dir: 'rtl' | 'ltr' }[] = [
  { code: 'ar', label: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { code: 'es', label: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
];

const translations: Record<LangCode, Record<string, string>> = {
  ar: {
    nav_home: 'الرئيسية',
    nav_series: 'المسلسلات',
    nav_movies: 'الأفلام',
    nav_anime: 'الأنمي',
    nav_live: 'القنوات',
    nav_matches: 'مباريات',
    nav_search: 'بحث',
    watch_now: 'مشاهدة الآن',
    details: 'التفاصيل',
    more: 'المزيد',
    less: 'أقل',
    added_recently: 'أضيف حديثًا',
    top_rated: 'الأعلى تقييمًا',
    series: 'مسلسلات',
    movies: 'أفلام',
    anime: 'أنمي',
    see_all: 'عرض الكل',
    footer_rights: 'كل الحقوق محفوظة',
    footer_contact: 'اتصل بنا',
    footer_privacy: 'سياسة الخصوصية',
    choose_language: 'اختر اللغة',
  },
  en: {
    nav_home: 'Home',
    nav_series: 'Series',
    nav_movies: 'Movies',
    nav_anime: 'Anime',
    nav_live: 'Live TV',
    nav_matches: 'Matches',
    nav_search: 'Search',
    watch_now: 'Watch Now',
    details: 'Details',
    more: 'More',
    less: 'Less',
    added_recently: 'Recently Added',
    top_rated: 'Top Rated',
    series: 'Series',
    movies: 'Movies',
    anime: 'Anime',
    see_all: 'See All',
    footer_rights: 'All rights reserved',
    footer_contact: 'Contact Us',
    footer_privacy: 'Privacy Policy',
    choose_language: 'Choose Language',
  },
  fr: {
    nav_home: 'Accueil',
    nav_series: 'Séries',
    nav_movies: 'Films',
    nav_anime: 'Anime',
    nav_live: 'TV en direct',
    nav_matches: 'Matchs',
    nav_search: 'Recherche',
    watch_now: 'Regarder',
    details: 'Détails',
    more: 'Plus',
    less: 'Moins',
    added_recently: 'Ajoutés récemment',
    top_rated: 'Mieux notés',
    series: 'Séries',
    movies: 'Films',
    anime: 'Anime',
    see_all: 'Voir tout',
    footer_rights: 'Tous droits réservés',
    footer_contact: 'Contactez-nous',
    footer_privacy: 'Confidentialité',
    choose_language: 'Choisir la langue',
  },
  es: {
    nav_home: 'Inicio',
    nav_series: 'Series',
    nav_movies: 'Películas',
    nav_anime: 'Anime',
    nav_live: 'TV en vivo',
    nav_matches: 'Partidos',
    nav_search: 'Buscar',
    watch_now: 'Ver ahora',
    details: 'Detalles',
    more: 'Más',
    less: 'Menos',
    added_recently: 'Añadido recientemente',
    top_rated: 'Mejor valorados',
    series: 'Series',
    movies: 'Películas',
    anime: 'Anime',
    see_all: 'Ver todo',
    footer_rights: 'Todos los derechos reservados',
    footer_contact: 'Contáctanos',
    footer_privacy: 'Privacidad',
    choose_language: 'Elegir idioma',
  },
  tr: {
    nav_home: 'Ana Sayfa',
    nav_series: 'Diziler',
    nav_movies: 'Filmler',
    nav_anime: 'Anime',
    nav_live: 'Canlı TV',
    nav_matches: 'Maçlar',
    nav_search: 'Ara',
    watch_now: 'Şimdi İzle',
    details: 'Detaylar',
    more: 'Daha Fazla',
    less: 'Daha Az',
    added_recently: 'Son Eklenenler',
    top_rated: 'En Yüksek Puanlı',
    series: 'Diziler',
    movies: 'Filmler',
    anime: 'Anime',
    see_all: 'Tümünü Gör',
    footer_rights: 'Tüm hakları saklıdır',
    footer_contact: 'İletişim',
    footer_privacy: 'Gizlilik Politikası',
    choose_language: 'Dil Seç',
  },
};

type LanguageContextType = {
  lang: LangCode;
  dir: 'rtl' | 'ltr';
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'ar',
  dir: 'rtl',
  setLang: () => {},
  t: (k) => translations.ar[k] || k,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>('ar');

  useEffect(() => {
    const saved = localStorage.getItem('oskar_lang') as LangCode | null;
    if (saved && translations[saved]) {
      setLangState(saved);
      applyDom(saved);
    } else {
      applyDom('ar');
    }
  }, []);

  function applyDom(code: LangCode) {
    const info = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    document.documentElement.lang = code;
    document.documentElement.dir = info.dir;
  }

  function setLang(code: LangCode) {
    setLangState(code);
    localStorage.setItem('oskar_lang', code);
    applyDom(code);
  }

  function t(key: string) {
    return translations[lang]?.[key] || translations.ar[key] || key;
  }

  const dir = LANGUAGES.find((l) => l.code === lang)?.dir || 'rtl';

  return (
    <LanguageContext.Provider value={{ lang, dir, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
`,

  // 2. LanguageSwitcher.tsx
  'src/components/LanguageSwitcher.tsx': `'use client';
import { useEffect, useRef, useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useLanguage, LANGUAGES, LangCode } from './LanguageProvider';

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        aria-label={t('choose_language')}
        className="h-9 px-2.5 rounded-full bg-zinc-800 border border-zinc-700 flex items-center gap-1.5 text-zinc-200 hover:border-[#e50914] hover:text-white transition"
      >
        <Globe className="w-4 h-4 text-[#e50914]" />
        <span className="text-xs font-bold hidden sm:inline">{current.flag} {current.code.toUpperCase()}</span>
        <ChevronDown className={\`w-3.5 h-3.5 transition \${open ? 'rotate-180' : ''}\`} />
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-44 bg-[#0f0f11] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="px-3 py-2 text-[11px] font-bold text-zinc-500 border-b border-zinc-800">
            {t('choose_language')}
          </div>
          {LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                onClick={() => {
                  setLang(item.code as LangCode);
                  setOpen(false);
                }}
                className={\`w-full flex items-center justify-between px-3 py-2.5 text-sm transition \${
                  active
                    ? 'bg-[#e50914]/15 text-[#e50914] font-bold'
                    : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                }\`}
              >
                <span className="flex items-center gap-2">
                  <span>{item.flag}</span>
                  <span>{item.label}</span>
                </span>
                {active && <Check className="w-4 h-4" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
`,

  // 3. T.tsx
  'src/components/T.tsx': `'use client';
import { useLanguage } from './LanguageProvider';

export default function T({ k }: { k: string }) {
  const { t } = useLanguage();
  return <>{t(k)}</>;
}
`,

  // 4. Header.tsx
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
              className={\`text-sm font-bold transition \${
                pathname.startsWith(l.href) ? 'text-[#e50914]' : 'text-zinc-300 hover:text-white'
              }\`}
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

  // 5. BottomNav.tsx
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
            className={\`flex flex-col items-center justify-center flex-1 h-full gap-1 transition \${
              isActive ? 'text-[#e50914]' : 'text-zinc-500 active:text-zinc-300'
            }\`}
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

  // 6. HeroSection.tsx
  'src/components/HeroSection.tsx': `'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Play, Info } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export default function HeroSection({ hero }: { hero: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="relative w-full h-[400px] md:h-[500px] bg-zinc-900 overflow-hidden">
      <img
        src={hero.backdrop || hero.poster || ''}
        alt=""
        className="w-full h-full object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent" />

      <div className="absolute bottom-8 inset-x-0 px-4 md:px-8 max-w-4xl">
        <div className="flex items-center flex-wrap gap-3 text-xs md:text-sm text-zinc-300 mb-3 font-medium">
          {hero.rating && <span className="text-yellow-500 font-bold">★ {hero.rating.toFixed(1)}</span>}
          {hero.year && <span>{hero.year}</span>}
          {hero.quality && (
            <span className="bg-zinc-800/80 border border-zinc-700 px-2 py-0.5 rounded">
              {hero.quality}
            </span>
          )}
          {hero.genres && <span className="text-zinc-400">{hero.genres}</span>}
        </div>

        <h1 className="text-3xl md:text-6xl font-black text-white mb-4 shadow-sm">
          {hero.titleAr}
        </h1>

        <div className="mb-6">
          <p
            className={\`text-zinc-300 text-sm md:text-base leading-relaxed \${
              isExpanded ? '' : 'line-clamp-2 md:line-clamp-3'
            }\`}
          >
            {hero.description}
          </p>
          {hero.description && hero.description.length > 100 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[#e50914] text-sm font-bold mt-2 hover:underline"
            >
              {isExpanded ? t('less') : t('more')}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={\`/watch/\${hero.id}\`}
            className="bg-[#e50914] hover:bg-red-700 text-white font-bold px-8 py-3 rounded-lg flex items-center gap-2 transition shadow-lg shadow-red-900/20"
          >
            <Play className="w-5 h-5 fill-current" />
            {t('watch_now')}
          </Link>
          <Link
            href={\`/watch/\${hero.id}\`}
            className="bg-zinc-800/80 hover:bg-zinc-700 backdrop-blur-md text-white font-bold px-6 py-3 rounded-lg flex items-center gap-2 transition"
          >
            <Info className="w-5 h-5" />
            {t('details')}
          </Link>
        </div>
      </div>
    </div>
  );
}
`,

  // 7. ContentRow.tsx
  'src/components/ContentRow.tsx': `'use client';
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
`,

  // 8. Footer.tsx
  'src/components/Footer.tsx': `'use client';
import Link from 'next/link';
import { useLanguage } from './LanguageProvider';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-zinc-800 mt-16 py-8 text-center text-sm text-zinc-500 mb-16 md:mb-0">
      <p>
        © {new Date().getFullYear()} Oskar TV — {t('footer_rights')}
      </p>
      <div className="flex justify-center gap-4 mt-2">
        <Link href="/" className="hover:text-white">
          {t('footer_contact')}
        </Link>
        <Link href="/" className="hover:text-white">
          {t('footer_privacy')}
        </Link>
      </div>
    </footer>
  );
}
`,

  // 9. Home Page
  'src/app/page.tsx': `import { prisma } from '@/lib/db';
import HeroSection from '@/components/HeroSection';
import ContentRow from '@/components/ContentRow';
import T from '@/components/T';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const allContent = await prisma.content.findMany({ orderBy: { createdAt: 'desc' } });
  const hero = allContent.find((c) => c.isFeatured) || allContent[0];

  const latest = allContent.slice(0, 12);
  const topRated = [...allContent]
    .filter((c) => c.rating)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 12);
  const series = allContent.filter((c) => c.type === 'SERIES');
  const movies = allContent.filter((c) => c.type === 'MOVIE');
  const anime = allContent.filter((c) => c.type === 'ANIME');

  return (
    <div className="max-w-[1600px] mx-auto pb-10">
      {hero && <HeroSection hero={hero} />}

      <div className="mt-8 px-4 md:px-8 space-y-10">
        <ContentRow title={<T k="added_recently" />} items={latest} />
        <ContentRow title={<T k="top_rated" />} items={topRated} />
        <ContentRow title={<T k="series" />} items={series} link="/category/series" />
        <ContentRow title={<T k="movies" />} items={movies} link="/category/movies" />
        <ContentRow title={<T k="anime" />} items={anime} link="/category/anime" />
      </div>
    </div>
  );
}
`,

  // 10. Root Layout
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
      <body className={\`\${cairo.variable} antialiased\`}>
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

console.log('\n🎉 All language files applied successfully!');