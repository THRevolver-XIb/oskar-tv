import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Clear existing data so we don't get duplicates
  await prisma.content.deleteMany();

  // 1. Add Breaking Bad
  await prisma.content.create({
    data: {
      slug: 'breaking-bad',
      titleAr: 'بريكنغ باد',
      titleEn: 'Breaking Bad',
      description: 'مدرس كيمياء يتحول إلى صانع مخدرات بعد تشخيصه بالسرطان.',
      poster: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
      backdrop: 'https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
      year: 2008,
      rating: 9.5,
      type: 'SERIES',
      category: 'FOREIGN',
      isFeatured: true,
    },
  });

  // 2. Add The Dark Knight (Movie)
  await prisma.content.create({
    data: {
      slug: 'the-dark-knight',
      titleAr: 'فارس الظلام',
      titleEn: 'The Dark Knight',
      description: 'باتمان يواجه الجوكر في مدينة جوثام.',
      poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
      backdrop: 'https://image.tmdb.org/t/p/original/hqkIcbrOHL86UncnHIsHVcVmzue.jpg',
      year: 2008,
      rating: 8.5,
      type: 'MOVIE',
      category: 'FOREIGN',
      isFeatured: false,
    },
  });

  // 3. Add Attack on Titan (Anime)
  await prisma.content.create({
    data: {
      slug: 'attack-on-titan',
      titleAr: 'هجوم العمالقة',
      titleEn: 'Attack on Titan',
      description: 'البشر يحاربون عمالقة يلتهمون الناس.',
      poster: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
      year: 2013,
      rating: 9.0,
      type: 'ANIME',
      category: 'GENERAL',
    },
  });

  // 4. Add a Live TV Channel
  await prisma.channel.create({
    data: {
      slug: 'aljazeera',
      nameAr: 'الجزيرة',
      nameEn: 'Al Jazeera',
      category: 'news',
      country: 'Qatar',
    },
  });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });