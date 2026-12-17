'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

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
    servers_title: 'سيرفرات المشاهدة',
    no_sources: 'لا توجد روابط مشاهدة متاحة لهذا المحتوى حالياً.',
    episodes: 'الحلقات',
    season: 'الموسم',
    episode: 'الحلقة',
    no_channels: 'لا توجد قنوات مضافة حالياً.',
    live_tv: 'قنوات مباشرة',
    matches_title: 'جدول المباريات',
    live_now: 'مباشر الآن',
    finished: 'انتهت',
    not_started: 'لم تبدأ',
    back_to_matches: 'العودة للمباريات',
    stadium: 'الملعب',
    broadcaster: 'القناة الناقلة',
    date: 'التاريخ',
    referee: 'الحكم',
    not_specified: 'غير محدد',
    standings: 'جدول الترتيب',
    top_scorers: 'الهدافين',
    played: 'لعب',
    points: 'نقاط',
    watch_match: 'مشاهدة المباراة',
    no_match_sources: 'لا توجد سيرفرات متاحة حالياً',
    search_placeholder: 'ابحث عن مسلسل أو فيلم أو أنمي...',
    search_hint: 'اكتب اسم العمل الذي تبحث عنه.',
    no_results: 'لا توجد نتائج',
    team: 'الفريق',
    live_badge: 'مباشر',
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
    servers_title: 'Watch Servers',
    no_sources: 'No watch links available for this content currently.',
    episodes: 'Episodes',
    season: 'Season',
    episode: 'Episode',
    no_channels: 'No channels added yet.',
    live_tv: 'Live TV',
    matches_title: 'Match Schedule',
    live_now: 'Live Now',
    finished: 'Finished',
    not_started: 'Not Started',
    back_to_matches: 'Back to Matches',
    stadium: 'Stadium',
    broadcaster: 'Broadcaster',
    date: 'Date',
    referee: 'Referee',
    not_specified: 'Not specified',
    standings: 'Standings',
    top_scorers: 'Top Scorers',
    played: 'Played',
    points: 'Points',
    watch_match: 'Watch Match',
    no_match_sources: 'No servers available currently',
    search_placeholder: 'Search for a series, movie or anime...',
    search_hint: 'Type the title you are looking for.',
    no_results: 'No results found',
    team: 'Team',
    live_badge: 'LIVE',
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
    servers_title: 'Serveurs de lecture',
    no_sources: 'Aucun lien de lecture disponible actuellement.',
    episodes: 'Épisodes',
    season: 'Saison',
    episode: 'Épisode',
    no_channels: 'Aucune chaîne ajoutée.',
    live_tv: 'TV en direct',
    matches_title: 'Calendrier des matchs',
    live_now: 'En direct',
    finished: 'Terminé',
    not_started: 'Pas commencé',
    back_to_matches: 'Retour aux matchs',
    stadium: 'Stade',
    broadcaster: 'Diffuseur',
    date: 'Date',
    referee: 'Arbitre',
    not_specified: 'Non spécifié',
    standings: 'Classement',
    top_scorers: 'Meilleurs buteurs',
    played: 'Joués',
    points: 'Points',
    watch_match: 'Regarder le match',
    no_match_sources: 'Aucun serveur disponible actuellement',
    search_placeholder: 'Rechercher une série, un film ou un anime...',
    search_hint: 'Tapez le titre que vous recherchez.',
    no_results: 'Aucun résultat',
    team: 'Équipe',
    live_badge: 'DIRECT',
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
    servers_title: 'Servidores de reproducción',
    no_sources: 'No hay enlaces de reproducción disponibles actualmente.',
    episodes: 'Episodios',
    season: 'Temporada',
    episode: 'Episodio',
    no_channels: 'No hay canales añadidos.',
    live_tv: 'TV en vivo',
    matches_title: 'Calendario de partidos',
    live_now: 'En vivo ahora',
    finished: 'Finalizado',
    not_started: 'No iniciado',
    back_to_matches: 'Volver a partidos',
    stadium: 'Estadio',
    broadcaster: 'Canal',
    date: 'Fecha',
    referee: 'Árbitro',
    not_specified: 'No especificado',
    standings: 'Clasificación',
    top_scorers: 'Máximos goleadores',
    played: 'Jugados',
    points: 'Puntos',
    watch_match: 'Ver partido',
    no_match_sources: 'No hay servidores disponibles actualmente',
    search_placeholder: 'Buscar serie, película o anime...',
    search_hint: 'Escribe el título que buscas.',
    no_results: 'Sin resultados',
    team: 'Equipo',
    live_badge: 'EN VIVO',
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
    servers_title: 'İzleme Sunucuları',
    no_sources: 'Bu içerik için şu anda izleme bağlantısı yok.',
    episodes: 'Bölümler',
    season: 'Sezon',
    episode: 'Bölüm',
    no_channels: 'Henüz kanal eklenmedi.',
    live_tv: 'Canlı TV',
    matches_title: 'Maç Takvimi',
    live_now: 'Canlı',
    finished: 'Bitti',
    not_started: 'Başlamadı',
    back_to_matches: 'Maçlara Dön',
    stadium: 'Stadyum',
    broadcaster: 'Yayıncı',
    date: 'Tarih',
    referee: 'Hakem',
    not_specified: 'Belirtilmedi',
    standings: 'Puan Durumu',
    top_scorers: 'Gol Krallığı',
    played: 'Oynanan',
    points: 'Puan',
    watch_match: 'Maçı İzle',
    no_match_sources: 'Şu anda sunucu yok',
    search_placeholder: 'Dizi, film veya anime ara...',
    search_hint: 'Aramak istediğiniz başlığı yazın.',
    no_results: 'Sonuç bulunamadı',
    team: 'Takım',
    live_badge: 'CANLI',
  },
};

type LanguageContextType = {
  lang: LangCode;
  dir: 'rtl' | 'ltr';
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
  translateServer: (provider: string) => string;
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'ar',
  dir: 'rtl',
  setLang: () => {},
  t: (k) => translations.ar[k] || k,
  translateServer: (p) => p,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>('ar');
  const router = useRouter();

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
    document.cookie = 'oskar_lang=' + code + '; path=/; max-age=31536000';
  }

  function setLang(code: LangCode) {
    setLangState(code);
    localStorage.setItem('oskar_lang', code);
    applyDom(code);
    router.refresh();
  }

  function t(key: string) {
    return translations[lang]?.[key] || translations.ar[key] || key;
  }

  function translateServer(provider: string) {
    const match = provider.match(/^(Oskar|B2)\s*Server\s*(\d+)/i);
    if (match) {
      const num = match[2];
      if (lang === 'ar') return 'سيرفر أوسكار ' + num;
      if (lang === 'en') return 'Oskar Server ' + num;
      if (lang === 'fr') return 'Serveur Oskar ' + num;
      if (lang === 'es') return 'Servidor Oskar ' + num;
      if (lang === 'tr') return 'Oskar Sunucu ' + num;
    }
    return provider;
  }

  const dir = LANGUAGES.find((l) => l.code === lang)?.dir || 'rtl';

  return (
    <LanguageContext.Provider value={{ lang, dir, setLang, t, translateServer }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}