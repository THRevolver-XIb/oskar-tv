import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { date } = await req.json();
    const apiKey = process.env.FOOTBALL_DATA_API_KEY;

    const res = await fetch(`https://api.football-data.org/v4/matches?date=${date}`, {
      headers: { 'X-Auth-Token': apiKey! },
    });

    const data = await res.json();
    if (!data.matches) throw new Error('Invalid API response or no matches found for this date.');

    let imported = 0;
    
    for (const item of data.matches) {
      // Filter for top-tier competitions
      const topCompetitions = [2021, 2014, 2019, 2002, 2015, 2001]; 
      if (!topCompetitions.includes(item.competition.id)) continue;

      // Try to extract stadium and referee directly from the main response
      const stadiumName = item.venue || 'غير محدد';
      const refereeName = item.referees && item.referees.length > 0 ? item.referees[0].name : 'غير محدد';

      const matchData = {
        league: item.competition.name,
        leagueId: item.competition.id,
        homeTeam: item.homeTeam.name,
        awayTeam: item.awayTeam.name,
        homeLogo: item.homeTeam.crest,
        awayLogo: item.awayTeam.crest,
        kickoff: new Date(item.utcDate),
        status: item.status === 'FINISHED' ? 'finished' : item.status === 'IN_PLAY' || item.status === 'PAUSED' ? 'live' : 'scheduled',
        homeScore: item.score.fullTime.home,
        awayScore: item.score.fullTime.away,
        stadium: stadiumName,
        referee: refereeName,
        broadcaster: 'غير محدد', // Still manual (API doesn't provide this)
      };

      const slug = `${item.homeTeam.name}-${item.awayTeam.name}-${item.id}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      await prisma.match.upsert({
        where: { slug },
        update: matchData,
        create: { ...matchData, slug },
      });
      imported++;
    }

    return NextResponse.json({ success: true, message: `تم استيراد ${imported} مباراة بنجاح!` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}