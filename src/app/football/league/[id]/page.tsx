import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LeaguePage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ name: string }> }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const leagueId = resolvedParams.id;
  const leagueName = resolvedSearch.name || 'League';
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  // Fetch Standings and Top Scorers simultaneously
  const [standingsRes, scorersRes] = await Promise.all([
    fetch(`https://api.football-data.org/v4/competitions/${leagueId}/standings`, {
      headers: { 'X-Auth-Token': apiKey! },
      next: { revalidate: 3600 } // Cache for 1 hour to save API requests
    }),
    fetch(`https://api.football-data.org/v4/competitions/${leagueId}/scorers`, {
      headers: { 'X-Auth-Token': apiKey! },
      next: { revalidate: 3600 }
    })
  ]);

  const standingsData = await standingsRes.json();
  const scorersData = await scorersRes.json();

  const standings = standingsData.standings?.[0]?.table || [];
  const topScorers = scorersData.scorers || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/football" className="text-zinc-400 hover:text-white"><ArrowRight className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold text-white">{leagueName}</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Standings Table */}
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <h2 className="text-lg font-bold text-white p-4 bg-zinc-800/50">جدول الترتيب</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-zinc-300">
              <thead className="text-xs text-zinc-500 bg-zinc-900 border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-2">#</th>
                  <th className="px-4 py-2">الفريق</th>
                  <th className="px-4 py-2 text-center">لعب</th>
                  <th className="px-4 py-2 text-center">نقاط</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((team: any) => (
                  <tr key={team.team.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    <td className="px-4 py-2 font-bold">{team.position}</td>
                    <td className="px-4 py-2 flex items-center gap-2">
                      <img src={team.team.crest} className="w-5 h-5" alt="" />
                      <span className="truncate max-w-[120px]">{team.team.name}</span>
                    </td>
                    <td className="px-4 py-2 text-center">{team.playedGames}</td>
                    <td className="px-4 py-2 text-center font-bold text-white">{team.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Scorers */}
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <h2 className="text-lg font-bold text-white p-4 bg-zinc-800/50">الهدافين</h2>
          <div className="space-y-2 p-4">
            {topScorers.map((scorer: any, index: number) => (
              <div key={scorer.player.id} className="flex items-center justify-between bg-zinc-800/50 p-2 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500 font-bold w-4">{index + 1}</span>
                  <img src={scorer.player.photo} className="w-8 h-8 rounded-full bg-zinc-700" alt="" />
                  <div>
                    <p className="text-white text-sm font-bold">{scorer.player.name}</p>
                    <img src={scorer.team.crest} className="w-4 h-4 inline mt-1" alt="" />
                  </div>
                </div>
                <div className="text-[#e50914] font-black text-lg">{scorer.goals}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}