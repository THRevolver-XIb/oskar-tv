import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function MatchPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  
  const match = await prisma.match.findUnique({
    where: { slug: resolvedParams.slug },
    include: {
      events: { orderBy: { minute: 'asc' } },
    },
  });

  if (!match) notFound();

  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-24">
      {/* Back Button */}
      <div className="flex items-center gap-2 mb-6">
        <Link href="/football" className="text-zinc-400 hover:text-white transition">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <span className="text-zinc-400 text-sm">العودة للمباريات</span>
      </div>

      {/* Scoreboard */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 text-center mb-6">
        <p className="text-[#e50914] text-sm font-bold mb-6">{match.league}</p>
        
        <div className="flex items-center justify-between gap-4">
          {/* Home Team */}
          <div className="flex-1 flex flex-col items-center">
            {match.homeLogo ? (
              <img src={match.homeLogo} alt={match.homeTeam} className="w-20 h-20 md:w-24 md:h-24 object-contain mb-3" />
            ) : (
              <div className="w-20 h-20 md:w-24 md:h-24 bg-zinc-800 rounded-full mb-3 flex items-center justify-center text-3xl">🛡️</div>
            )}
            <h2 className="text-lg md:text-xl font-bold text-white">{match.homeTeam}</h2>
          </div>
          
          {/* Score / Time */}
          <div className="px-4 flex flex-col items-center">
            {isLive && (
              <span className="text-xs bg-red-600 text-white px-3 py-1 rounded-full font-bold animate-pulse block mb-3">مباشر الآن</span>
            )}
            {isFinished && (
              <span className="text-xs bg-zinc-700 text-white px-3 py-1 rounded-full font-bold block mb-3">انتهت</span>
            )}
            {match.status === 'scheduled' && (
              <span className="text-xs bg-zinc-700 text-white px-3 py-1 rounded-full font-bold block mb-3">
                {new Date(match.kickoff).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </span>
            )}
            
            <div className="text-5xl font-black text-white" dir="ltr">
              {match.homeScore !== null ? match.homeScore : 0} - {match.awayScore !== null ? match.awayScore : 0}
            </div>
          </div>

          {/* Away Team */}
          <div className="flex-1 flex flex-col items-center">
            {match.awayLogo ? (
              <img src={match.awayLogo} alt={match.awayTeam} className="w-20 h-20 md:w-24 md:h-24 object-contain mb-3" />
            ) : (
              <div className="w-20 h-20 md:w-24 md:h-24 bg-zinc-800 rounded-full mb-3 flex items-center justify-center text-3xl">🛡️</div>
            )}
            <h2 className="text-lg md:text-xl font-bold text-white">{match.awayTeam}</h2>
          </div>
        </div>
      </div>

      {/* Match Info Card */}
      <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800 mb-6">
        <div className="grid grid-cols-2 gap-6 text-sm text-right">
          <div>
            <p className="text-zinc-500 mb-1">الملعب</p>
            <p className="text-white font-medium">{match.stadium && match.stadium !== 'غير محدد' ? match.stadium : 'غير محدد'}</p>
          </div>
          <div>
            <p className="text-zinc-500 mb-1">القناة الناقلة</p>
            <p className="text-white font-medium">{match.broadcaster && match.broadcaster !== 'غير محدد' ? match.broadcaster : 'غير محدد'}</p>
          </div>
          <div>
            <p className="text-zinc-500 mb-1">التاريخ</p>
            <p className="text-white font-medium" dir="ltr">
              {new Date(match.kickoff).toLocaleDateString('en-GB')}
            </p>
          </div>
          <div>
            <p className="text-zinc-500 mb-1">الحكم</p>
            <p className="text-white font-medium">{match.referee && match.referee !== 'غير محدد' ? match.referee : 'غير محدد'}</p>
          </div>
        </div>
      </div>

      {/* Events Timeline */}
      {match.events.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xl font-bold text-white mb-4">أحداث المباراة</h3>
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800 space-y-4">
            {match.events.map((event) => (
              <div key={event.id} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-sm text-zinc-300" dir="ltr">
                  {event.minute}'
                </div>
                <div>
                  <p className="text-white font-bold">{event.player}</p>
                  <p className="text-xs text-zinc-400">
                    {event.type === 'goal' ? '⚽ هدف' : event.type === 'yellow' ? '🟨 إنذار' : '🟥 طرد'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Watch Button */}
      <button className="w-full bg-[#e50914] hover:bg-red-700 text-white font-bold py-4 rounded-xl transition text-lg shadow-lg">
        مشاهدة المباراة
      </button>
    </div>
  );
}