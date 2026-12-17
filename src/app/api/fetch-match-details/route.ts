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
    const { matchId } = await req.json();
    
    const localMatch = await prisma.match.findUnique({ where: { id: matchId } });
    if (!localMatch) throw new Error('Match not found in your DB');

    const dateStr = new Date(localMatch.kickoff).toISOString().split('T')[0];
    const apiKey = process.env.API_FOOTBALL_KEY;

    if (!apiKey) throw new Error('API_FOOTBALL_KEY is missing in .env');

    // 1. Search for the fixture on API-Football by date
    const res = await fetch(`https://v3.football.api-sports.io/fixtures?date=${dateStr}`, {
      headers: { 'x-apisports-key': apiKey },
    });
    
    const data = await res.json();
    if (!data.response || data.response.length === 0) {
      throw new Error(`مزود البيانات لا يملك أي مباريات في تاريخ ${dateStr}`);
    }

    // 2. Helper function to clean team names (removes CF, FC, CA, etc. and spaces)
    const cleanName = (name: string) => name.toLowerCase().replace(/(cf|fc|ca|ac|club|de|futbol)/g, '').replace(/[^a-z0-9]/g, '');

    const localHomeClean = cleanName(localMatch.homeTeam);
    const localAwayClean = cleanName(localMatch.awayTeam);

    // 3. Find the match using the clean names
    const apiMatch = data.response.find((f: any) => {
      const apiHome = cleanName(f.teams.home.name);
      const apiAway = cleanName(f.teams.away.name);
      
      const homeMatches = apiHome.includes(localHomeClean) || localHomeClean.includes(apiHome);
      const awayMatches = apiAway.includes(localAwayClean) || localAwayClean.includes(apiAway);
      
      return homeMatches && awayMatches;
    });

    if (!apiMatch) {
      throw new Error('تم العثور على مباريات في هذا اليوم، لكن لم نجد تطابقاً لأسماء الفريقين.');
    }

    // 4. Extract data safely (API sometimes returns null)
    const stadiumName = apiMatch.fixture.venue?.name || 'غير محدد';
    const refereeName = apiMatch.fixture.referee || 'غير محدد';
    
    // 5. Update database
    await prisma.match.update({
      where: { id: matchId },
      data: {
        stadium: stadiumName,
        referee: refereeName,
      },
    });

    return NextResponse.json({ success: true, message: `تم جلب البيانات: ${stadiumName}` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}