import { prisma } from '@/lib/db';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function FootballPage() {
  const matches = await prisma.match.findMany({
    orderBy: { kickoff: 'asc' },
    take: 50,
  });

  const live = matches.filter(m => m.status === 'live');
  const upcoming = matches.filter(m => m.status === 'scheduled');
  const finished = matches.filter(m => m.status === 'finished');

  const MatchCard = ({ m }: { m: any }) => (
    <Link
      href={'/football/' + m.slug}
      className="block bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl p-4 transition"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 text-center">
          <p className="font-bold text-white text-lg">{m.homeTeam}</p>
        </div>
        
        <div className="text-center min-w-[100px] bg-black/40 px-3 py-2 rounded-lg border border-zinc-700">
          {m.status === 'live' && (
            <>
              <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full font-bold animate-pulse block mb-1">مباشر</span>
              <p className="text-2xl font-black text-white">{m.homeScore} - {m.awayScore}</p>
            </>
          )}
          {m.status === 'finished' && (
            <>
              <span className="text-[10px] text-zinc-400 block mb-1">انتهت</span>
              <p className="text-2xl font-black text-zinc-300">{m.homeScore} - {m.awayScore}</p>
            </>
          )}
          {m.status === 'scheduled' && (
            <>
              <span className="text-[10px] text-zinc-400 block mb-1">لم تبدأ</span>
              <p className="text-lg font-bold text-[#e50914]">
                {new Date(m.kickoff).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </p>
            </>
          )}
        </div>

        <div className="flex-1 text-center">
          <p className="font-bold text-white text-lg">{m.awayTeam}</p>
        </div>
      </div>
      <div className="mt-3 text-center text-xs text-zinc-500 border-t border-zinc-800/50 pt-2">
        {m.league} • {m.stadium}
      </div>
    </Link>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold text-white mb-8">جدول المباريات</h1>

      {live.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" /> مباشر الآن
          </h2>
          <div className="space-y-3">{live.map(m => <MatchCard key={m.id} m={m} />)}</div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4">المباريات القادمة</h2>
          <div className="space-y-3">{upcoming.map(m => <MatchCard key={m.id} m={m} />)}</div>
        </section>
      )}

      {finished.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4">مباريات منتهية</h2>
          <div className="space-y-3">{finished.map(m => <MatchCard key={m.id} m={m} />)}</div>
        </section>
      )}

      {matches.length === 0 && (
        <p className="text-zinc-500 text-center py-10">لا توجد مباريات حالياً.</p>
      )}
    </div>
  );
}