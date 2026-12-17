'use client';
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
