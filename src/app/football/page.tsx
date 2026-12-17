import { prisma } from '@/lib/db';
import Link from 'next/link';
import { getServerLang, translateLeague, translateTeam } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const leagueLogos: Record<string, string> = {
  'Premier League': 'https://crests.football-data.org/PL.png',
  'Primera Division': 'https://crests.football-data.org/PD.png',
  'Serie A': 'https://crests.football-data.org/SA.png',
  'Bundesliga': 'https://crests.football-data.org/BL1.png',
  'Ligue 1': 'https://crests.football-data.org/FL1.png',
  'UEFA Champions League': 'https://crests.football-data.org/CL.png',
};

const UI: Record<string, Record<string, string>> = {
  ar: { title: 'جدول المباريات', standings: 'جدول الترتيب', live: 'مباشر', finished: 'انتهت' },
  en: { title: 'Match Schedule', standings: 'Standings', live: 'LIVE', finished: 'FT' },
  fr: { title: 'Calendrier des matchs', standings: 'Classement', live: 'DIRECT', finished: 'TERMINÉ' },
  es: { title: 'Calendario de partidos', standings: 'Clasificación', live: 'EN VIVO', finished: 'FINAL' },
  tr: { title: 'Maç Takvimi', standings: 'Puan Durumu', live: 'CANLI', finished: 'BİTTİ' },
};

export default async function FootballPage() {
  const lang = await getServerLang();
  const ui = UI[lang] || UI.ar;
  const matches = await prisma.match.findMany({ orderBy: { kickoff: 'asc' } });

  const groupedMatches = matches.reduce((acc, match) => {
    const dateObj = new Date(match.kickoff);
    const dateKey = dateObj.toISOString().split('T')[0];
    if (!acc[dateKey]) acc[dateKey] = {};
    if (!acc[dateKey][match.league]) acc[dateKey][match.league] = [];
    acc[dateKey][match.league].push(match);
    return acc;
  }, {} as Record<string, Record<string, typeof matches>>);

  const sortedDates = Object.keys(groupedMatches).sort();
  const localeMap: Record<string, string> = { ar: 'ar-EG-u-nu-latn', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', tr: 'tr-TR' };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-white mb-8">{ui.title}</h1>
      {matches.length === 0 && <p className="text-zinc-500 text-center py-10">—</p>}
      {sortedDates.map((dateKey) => {
        const dateObj = new Date(dateKey);
        const formattedDate = dateObj.toLocaleDateString(localeMap[lang] || 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
        return (
          <div key={dateKey} className="mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-zinc-800 text-white px-6 py-2 rounded-full font-bold text-sm border border-zinc-700 shadow-lg">📅 {formattedDate}</div>
            </div>
            {Object.entries(groupedMatches[dateKey]).map(([leagueName, leagueMatches]) => {
              const localizedLeague = translateLeague(leagueName, lang);
              return (
                <section key={leagueName} className="mb-8">
                  <div className="flex items-center gap-3 mb-4 border-b border-zinc-800 pb-2">
                    {leagueLogos[leagueName] ? <img src={leagueLogos[leagueName]} alt={leagueName} className="w-8 h-8 object-contain" /> : <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-xs">⚽</div>}
                    <h2 className="text-xl font-bold text-white">{localizedLeague}</h2>
                    {leagueMatches[0].leagueId && (
                      <Link href={"/football/league/" + leagueMatches[0].leagueId + "?name=" + encodeURIComponent(leagueName)} className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1 rounded-full mr-auto transition">
                        {ui.standings}
                      </Link>
                    )}
                  </div>
                  <div className="grid gap-2">
                    {leagueMatches.map((m) => (
                      <Link key={m.id} href={"/football/" + m.slug} className="flex items-center justify-between bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl p-3 transition">
                        <div className="flex items-center gap-3 w-5/12">
                          {m.homeLogo && <img src={m.homeLogo} className="w-6 h-6 object-contain" alt={m.homeTeam} />}
                          <span className="text-sm font-bold text-white truncate">{translateTeam(m.homeTeam, lang)}</span>
                        </div>
                        <div className="text-center bg-black/50 px-3 py-1 rounded-lg border border-zinc-700 min-w-[80px]">
                          {m.status === 'live' ? (
                            <span className="text-[#e50914] font-bold text-sm animate-pulse">{ui.live}</span>
                          ) : m.status === 'finished' ? (
                            <span className="text-white font-bold text-sm">{m.homeScore} - {m.awayScore}</span>
                          ) : (
                            <span className="text-zinc-300 font-bold text-sm">{new Date(m.kickoff).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                          )}
                        </div>
                        <div className="flex items-center justify-end gap-3 w-5/12 text-left">
                          <span className="text-sm font-bold text-white truncate">{translateTeam(m.awayTeam, lang)}</span>
                          {m.awayLogo && <img src={m.awayLogo} className="w-6 h-6 object-contain" alt={m.awayTeam} />}
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}