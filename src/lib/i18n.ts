import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';

export type LangCode = 'ar' | 'en' | 'fr' | 'es' | 'tr';

export async function getServerLang(): Promise<LangCode> {
  const cookieStore = await cookies();
  const val = cookieStore.get('oskar_lang')?.value as LangCode | undefined;
  return val && ['ar','en','fr','es','tr'].includes(val) ? val : 'ar';
}

const TMDB_LANG_MAP: Record<LangCode, string> = {
  ar: 'ar-SA',
  en: 'en-US',
  fr: 'fr-FR',
  es: 'es-ES',
  tr: 'tr-TR',
};

const GENRE_TRANSLATIONS: Record<string, Record<LangCode, string>> = {
  'Action': { ar: 'أكشن', en: 'Action', fr: 'Action', es: 'Acción', tr: 'Aksiyon' },
  'Adventure': { ar: 'مغامرة', en: 'Adventure', fr: 'Aventure', es: 'Aventura', tr: 'Macera' },
  'Animation': { ar: 'أنيميشن', en: 'Animation', fr: 'Animation', es: 'Animación', tr: 'Animasyon' },
  'Comedy': { ar: 'كوميدي', en: 'Comedy', fr: 'Comédie', es: 'Comedia', tr: 'Komedi' },
  'Crime': { ar: 'جريمة', en: 'Crime', fr: 'Crime', es: 'Crimen', tr: 'Suç' },
  'Documentary': { ar: 'وثائقي', en: 'Documentary', fr: 'Documentaire', es: 'Documental', tr: 'Belgesel' },
  'Drama': { ar: 'دراما', en: 'Drama', fr: 'Drame', es: 'Drama', tr: 'Dram' },
  'Family': { ar: 'عائلي', en: 'Family', fr: 'Familial', es: 'Familia', tr: 'Aile' },
  'Fantasy': { ar: 'فانتازيا', en: 'Fantasy', fr: 'Fantastique', es: 'Fantasía', tr: 'Fantastik' },
  'History': { ar: 'تاريخي', en: 'History', fr: 'Histoire', es: 'Historia', tr: 'Tarih' },
  'Horror': { ar: 'رعب', en: 'Horror', fr: 'Horreur', es: 'Terror', tr: 'Korku' },
  'Music': { ar: 'موسيقى', en: 'Music', fr: 'Musique', es: 'Música', tr: 'Müzik' },
  'Mystery': { ar: 'غموض', en: 'Mystery', fr: 'Mystère', es: 'Misterio', tr: 'Gizem' },
  'Romance': { ar: 'رومانسي', en: 'Romance', fr: 'Romance', es: 'Romance', tr: 'Romantik' },
  'Science Fiction': { ar: 'خيال علمي', en: 'Sci-Fi', fr: 'Science-fiction', es: 'Ciencia ficción', tr: 'Bilim Kurgu' },
  'Sci-Fi': { ar: 'خيال علمي', en: 'Sci-Fi', fr: 'Science-fiction', es: 'Ciencia ficción', tr: 'Bilim Kurgu' },
  'TV Movie': { ar: 'فيلم تلفزيوني', en: 'TV Movie', fr: 'Téléfilm', es: 'Película de TV', tr: 'TV Filmi' },
  'Thriller': { ar: 'إثارة', en: 'Thriller', fr: 'Thriller', es: 'Suspense', tr: 'Gerilim' },
  'War': { ar: 'حرب', en: 'War', fr: 'Guerre', es: 'Guerra', tr: 'Savaş' },
  'Western': { ar: 'غربي', en: 'Western', fr: 'Western', es: 'Western', tr: 'Western' },
  'أكشن': { ar: 'أكشن', en: 'Action', fr: 'Action', es: 'Acción', tr: 'Aksiyon' },
  'دراما': { ar: 'دراما', en: 'Drama', fr: 'Drame', es: 'Drama', tr: 'Dram' },
  'جريمة': { ar: 'جريمة', en: 'Crime', fr: 'Crime', es: 'Crimen', tr: 'Suç' },
  'رعب': { ar: 'رعب', en: 'Horror', fr: 'Horreur', es: 'Terror', tr: 'Korku' },
  'كوميدي': { ar: 'كوميدي', en: 'Comedy', fr: 'Comédie', es: 'Comedia', tr: 'Komedi' },
  'خيال علمي': { ar: 'خيال علمي', en: 'Sci-Fi', fr: 'Science-fiction', es: 'Ciencia ficción', tr: 'Bilim Kurgu' },
  'فانتازيا': { ar: 'فانتازيا', en: 'Fantasy', fr: 'Fantastique', es: 'Fantasía', tr: 'Fantastik' },
  'مغامرة': { ar: 'مغامرة', en: 'Adventure', fr: 'Aventure', es: 'Aventura', tr: 'Macera' },
  'غموض': { ar: 'غموض', en: 'Mystery', fr: 'Mystère', es: 'Misterio', tr: 'Gizem' },
  'رومانسي': { ar: 'رومانسي', en: 'Romance', fr: 'Romance', es: 'Romance', tr: 'Romantik' },
  'تاريخي': { ar: 'تاريخي', en: 'History', fr: 'Histoire', es: 'Historia', tr: 'Tarih' },
};

export function translateGenres(genreStr: string | null | undefined, lang: LangCode): string {
  if (!genreStr) return '';
  return genreStr.split(',').map(g => {
    const trimmed = g.trim();
    if (!trimmed) return null;
    const found = GENRE_TRANSLATIONS[trimmed];
    if (found) return found[lang];
    // case-insensitive match
    const key = Object.keys(GENRE_TRANSLATIONS).find(k => k.toLowerCase() === trimmed.toLowerCase());
    return key ? GENRE_TRANSLATIONS[key][lang] : trimmed;
  }).filter(Boolean).join(' • ');
}

// Football league & team name translations
const LEAGUE_TRANSLATIONS: Record<string, Record<LangCode, string>> = {
  'Premier League': { ar: 'الدوري الإنجليزي الممتاز', en: 'Premier League', fr: 'Premier League', es: 'Premier League', tr: 'Premier Lig' },
  'Primera Division': { ar: 'الدوري الإسباني', en: 'La Liga', fr: 'Liga', es: 'La Liga', tr: 'La Liga' },
  'La Liga': { ar: 'الدوري الإسباني', en: 'La Liga', fr: 'Liga', es: 'La Liga', tr: 'La Liga' },
  'Serie A': { ar: 'الدوري الإيطالي', en: 'Serie A', fr: 'Serie A', es: 'Serie A', tr: 'Serie A' },
  'Bundesliga': { ar: 'الدوري الألماني', en: 'Bundesliga', fr: 'Bundesliga', es: 'Bundesliga', tr: 'Bundesliga' },
  'Ligue 1': { ar: 'الدوري الفرنسي', en: 'Ligue 1', fr: 'Ligue 1', es: 'Ligue 1', tr: 'Ligue 1' },
  'UEFA Champions League': { ar: 'دوري أبطال أوروبا', en: 'UEFA Champions League', fr: 'Ligue des champions UEFA', es: 'Liga de Campeones UEFA', tr: 'UEFA Şampiyonlar Ligi' },
  'Champions League': { ar: 'دوري أبطال أوروبا', en: 'UEFA Champions League', fr: 'Ligue des champions', es: 'Liga de Campeones', tr: 'Şampiyonlar Ligi' },
  'UEFA Europa League': { ar: 'الدوري الأوروبي', en: 'UEFA Europa League', fr: 'Ligue Europa UEFA', es: 'Liga Europa UEFA', tr: 'UEFA Avrupa Ligi' },
};

const TEAM_TRANSLATIONS: Record<string, Record<LangCode, string>> = {
  'FC Barcelona': { ar: 'برشلونة', en: 'FC Barcelona', fr: 'FC Barcelone', es: 'FC Barcelona', tr: 'FC Barcelona' },
  'Real Madrid CF': { ar: 'ريال مدريد', en: 'Real Madrid', fr: 'Real Madrid', es: 'Real Madrid', tr: 'Real Madrid' },
  'Real Madrid': { ar: 'ريال مدريد', en: 'Real Madrid', fr: 'Real Madrid', es: 'Real Madrid', tr: 'Real Madrid' },
  'CA Osasuna': { ar: 'أوساسونا', en: 'Osasuna', fr: 'Osasuna', es: 'Osasuna', tr: 'Osasuna' },
  'Manchester City FC': { ar: 'مانشستر سيتي', en: 'Manchester City', fr: 'Manchester City', es: 'Manchester City', tr: 'Manchester City' },
  'Arsenal FC': { ar: 'أرسنال', en: 'Arsenal', fr: 'Arsenal', es: 'Arsenal', tr: 'Arsenal' },
  'Liverpool FC': { ar: 'ليفربول', en: 'Liverpool', fr: 'Liverpool', es: 'Liverpool', tr: 'Liverpool' },
  'Manchester United FC': { ar: 'مانشستر يونايتد', en: 'Manchester United', fr: 'Manchester United', es: 'Manchester United', tr: 'Manchester United' },
  'Chelsea FC': { ar: 'تشيلسي', en: 'Chelsea', fr: 'Chelsea', es: 'Chelsea', tr: 'Chelsea' },
  'Tottenham Hotspur FC': { ar: 'توتنهام', en: 'Tottenham', fr: 'Tottenham', es: 'Tottenham', tr: 'Tottenham' },
  'Newcastle United FC': { ar: 'نيوكاسل يونايتد', en: 'Newcastle United', fr: 'Newcastle United', es: 'Newcastle United', tr: 'Newcastle United' },
  'Aston Villa FC': { ar: 'أستون فيلا', en: 'Aston Villa', fr: 'Aston Villa', es: 'Aston Villa', tr: 'Aston Villa' },
  'FC Bayern München': { ar: 'بايرن ميونخ', en: 'Bayern Munich', fr: 'Bayern Munich', es: 'Bayern de Múnich', tr: 'Bayern Münih' },
  'Borussia Dortmund': { ar: 'بوروسيا دورتموند', en: 'Borussia Dortmund', fr: 'Borussia Dortmund', es: 'Borussia Dortmund', tr: 'Borussia Dortmund' },
  'Bayer 04 Leverkusen': { ar: 'باير ليفركوزن', en: 'Bayer Leverkusen', fr: 'Bayer Leverkusen', es: 'Bayer Leverkusen', tr: 'Bayer Leverkusen' },
  'FC Schalke 04': { ar: 'شالكه 04', en: 'FC Schalke 04', fr: 'FC Schalke 04', es: 'FC Schalke 04', tr: 'FC Schalke 04' },
  'Hamburger SV': { ar: 'هامبورغ', en: 'Hamburger SV', fr: 'Hambourg SV', es: 'Hamburgo SV', tr: 'Hamburg SV' },
  'AC Milan': { ar: 'ميلان', en: 'AC Milan', fr: 'AC Milan', es: 'AC Milan', tr: 'AC Milan' },
  'SSC Napoli': { ar: 'نابولي', en: 'Napoli', fr: 'Naples', es: 'Nápoles', tr: 'Napoli' },
  'Juventus FC': { ar: 'يوفنتوس', en: 'Juventus', fr: 'Juventus', es: 'Juventus', tr: 'Juventus' },
  'FC Internazionale Milano': { ar: 'إنتر ميلان', en: 'Inter Milan', fr: 'Inter Milan', es: 'Inter de Milán', tr: 'Inter Milan' },
  'Paris Saint-Germain FC': { ar: 'باريس سان جيرمان', en: 'Paris Saint-Germain', fr: 'Paris Saint-Germain', es: 'Paris Saint-Germain', tr: 'Paris Saint-Germain' },
  'Paris FC': { ar: 'باريس إف سي', en: 'Paris FC', fr: 'Paris FC', es: 'Paris FC', tr: 'Paris FC' },
  'Olympique de Marseille': { ar: 'مارسيليا', en: 'Marseille', fr: 'Marseille', es: 'Marsella', tr: 'Marsilya' },
};

export function translateLeague(name: string, lang: LangCode): string {
  return LEAGUE_TRANSLATIONS[name]?.[lang] || name;
}

export function translateTeam(name: string, lang: LangCode): string {
  if (TEAM_TRANSLATIONS[name]) return TEAM_TRANSLATIONS[name][lang];
  const found = Object.keys(TEAM_TRANSLATIONS).find(k => k.toLowerCase() === name.toLowerCase());
  return found ? TEAM_TRANSLATIONS[found][lang] : name;
}

export function translateServerName(provider: string, lang: LangCode): string {
  const match = provider.match(/^(Oskar|B2)\s*Server\s*(\d+)/i);
  if (match) {
    const num = match[2];
    switch (lang) {
      case 'ar': return 'سيرفر أوسكار ' + num;
      case 'en': return 'Oskar Server ' + num;
      case 'fr': return 'Serveur Oskar ' + num;
      case 'es': return 'Servidor Oskar ' + num;
      case 'tr': return 'Oskar Sunucu ' + num;
      default: return provider;
    }
  }
  if (provider.toLowerCase().includes('vip')) {
    switch (lang) {
      case 'ar': return 'سيرفر VIP';
      case 'en': return 'VIP Server';
      case 'fr': return 'Serveur VIP';
      case 'es': return 'Servidor VIP';
      case 'tr': return 'VIP Sunucu';
      default: return provider;
    }
  }
  return provider;
}

const langCache = new Map<string, any>();

export async function getLocalizedContent(content: any, lang: LangCode) {
  if (!content) return content;
  let localized = {
    ...content,
    title: lang === 'ar' ? content.titleAr : (content.titleEn || content.titleAr),
    description: content.description || '',
    displayPoster: content.poster || '',
    displayBackdrop: content.backdrop || content.poster || '',
    displayGenres: translateGenres(content.genres, lang),
  };

  // 1. Check DB ContentTranslation first
  if (Array.isArray(content.translations)) {
    const tr = content.translations.find((t: any) => t.lang === lang);
    if (tr) {
      localized.title = tr.title || localized.title;
      localized.description = tr.description || localized.description;
      localized.displayPoster = tr.poster || localized.displayPoster;
      localized.displayBackdrop = tr.backdrop || localized.displayBackdrop;
      if (tr.genres) localized.displayGenres = translateGenres(tr.genres, lang);
      return localized;
    }
  }

  // 2. Fallback: fetch live from TMDB if tmdbId exists
  if (content.tmdbId) {
    const mediaType = (content.type === 'SERIES' || content.type === 'ANIME') ? 'tv' : 'movie';
    const tmdbLang = TMDB_LANG_MAP[lang] || 'en-US';
    const apiKey = process.env.TMDB_API_KEY;
    if (apiKey) {
      try {
        const cacheKey = mediaType + ':' + content.tmdbId + ':' + lang;
        let details = langCache.get(cacheKey);
        if (!details) {
          const [dRes, imgRes] = await Promise.all([
            fetch('https://api.themoviedb.org/3/' + mediaType + '/' + content.tmdbId + '?api_key=' + apiKey + '&language=' + tmdbLang, { next: { revalidate: 86400 } }),
            fetch('https://api.themoviedb.org/3/' + mediaType + '/' + content.tmdbId + '/images?api_key=' + apiKey + '&include_image_language=' + lang + ',en,null', { next: { revalidate: 86400 } })
          ]);
          details = dRes.ok ? await dRes.json() : null;
          const images = imgRes.ok ? await imgRes.json() : null;
          if (details && images) details._images = images;
          if (details) langCache.set(cacheKey, details);
        }
        if (details) {
          const title = details.title || details.name;
          const overview = details.overview;
          if (title) localized.title = title;
          if (overview) localized.description = overview;

          // Localized poster & backdrop
          const posters = details._images?.posters || [];
          const backdrops = details._images?.backdrops || [];
          const bestPoster = posters.find((p: any) => p.iso_639_1 === lang) || posters.find((p: any) => p.iso_639_1 === "en") || posters[0];
          const bestBackdrop = backdrops.find((b: any) => b.iso_639_1 === lang) || backdrops.find((b: any) => b.iso_639_1 === "en") || backdrops[0];
          if (bestPoster?.file_path) localized.displayPoster = 'https://image.tmdb.org/t/p/w500' + bestPoster.file_path;
          else if (details.poster_path) localized.displayPoster = 'https://image.tmdb.org/t/p/w500' + details.poster_path;
          if (bestBackdrop?.file_path) localized.displayBackdrop = 'https://image.tmdb.org/t/p/original' + bestBackdrop.file_path;
          else if (details.backdrop_path) localized.displayBackdrop = 'https://image.tmdb.org/t/p/original' + details.backdrop_path;

          // Localized genres from TMDB
          if (Array.isArray(details.genres) && details.genres.length > 0) {
            localized.displayGenres = details.genres.map((g: any) => g.name).join(' • ');
          }

          // Localized TV episodes
          if (mediaType === 'tv' && Array.isArray(content.episodes)) {
            const seasonsNeeded = Array.from(new Set(content.episodes.map((e: any) => e.seasonNum)));
            const seasonMaps: Record<number, Record<number, any>> = {};
            await Promise.all(seasonsNeeded.map(async (sNum: any) => {
              const sKey = 'season:' + content.tmdbId + ':' + sNum + ':' + lang;
              let sData = langCache.get(sKey);
              if (!sData) {
                const sr = await fetch('https://api.themoviedb.org/3/tv/' + content.tmdbId + '/season/' + sNum + '?api_key=' + apiKey + '&language=' + tmdbLang, { next: { revalidate: 86400 } });
                sData = sr.ok ? await sr.json() : null;
                if (sData) langCache.set(sKey, sData);
              }
              if (sData && Array.isArray(sData.episodes)) {
                seasonMaps[sNum] = {};
                sData.episodes.forEach((ep: any) => { seasonMaps[sNum][ep.episode_number] = ep; });
              }
            }));
            localized.episodes = content.episodes.map((ep: any) => {
              const tmdbEp = seasonMaps[ep.seasonNum]?.[ep.episodeNum];
              return {
                ...ep,
                localizedTitle: tmdbEp?.name || ep.titleAr,
                localizedThumbnail: tmdbEp?.still_path ? ('https://image.tmdb.org/t/p/w300' + tmdbEp.still_path) : ep.thumbnail,
              };
            });
          }
        }
      } catch (e) {
        // ignore fallback errors
      }
    }
  }

  return localized;
}

export async function localizeContentList(items: any[], lang: LangCode) {
  return Promise.all(items.map(item => getLocalizedContent(item, lang)));
}