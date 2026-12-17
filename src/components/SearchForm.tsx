'use client';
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
