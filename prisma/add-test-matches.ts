import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Add a scheduled match
  await prisma.match.create({
    data: {
      slug: 'real-madrid-barcelona',
      league: 'الدوري الإسباني',
      homeTeam: 'ريال مدريد',
      awayTeam: 'برشلونة',
      kickoff: new Date(new Date().getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
      status: 'scheduled',
      stadium: 'سانتياغو برنابيو',
      broadcaster: 'beIN Sports 1',
    },
  });

  // Add a live match
  await prisma.match.create({
    data: {
      slug: 'man-city-arsenal',
      league: 'الدوري الإنجليزي',
      homeTeam: 'مانشستر سيتي',
      awayTeam: 'أرسنال',
      kickoff: new Date(new Date().getTime() - 30 * 60 * 1000), // 30 mins ago
      status: 'live',
      homeScore: 1,
      awayScore: 1,
      stadium: 'الاتحاد',
    },
  });

  // Add a finished match
  await prisma.match.create({
    data: {
      slug: 'alahly-zamalek',
      league: 'الدوري المصري',
      homeTeam: 'الأهلي',
      awayTeam: 'الزمالك',
      kickoff: new Date(new Date().getTime() - 24 * 60 * 60 * 1000), // Yesterday
      status: 'finished',
      homeScore: 2,
      awayScore: 0,
      stadium: 'استاد القاهرة',
    },
  });

  console.log('✅ Test matches added!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });