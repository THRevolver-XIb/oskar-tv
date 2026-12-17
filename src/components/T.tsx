'use client';
import { useLanguage } from './LanguageProvider';

export default function T({ k }: { k: string }) {
  const { t } = useLanguage();
  return <>{t(k)}</>;
}
