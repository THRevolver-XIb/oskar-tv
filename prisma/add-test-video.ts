import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const content = await prisma.content.findFirst({ where: { slug: 'breaking-bad' } });
  
  if (content) {
    await prisma.source.create({
      data: {
        contentId: content.id,
        provider: 'Oskar Server 1',
        url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        type: 'hls',
        quality: '1080p',
        isVip: true
      }
    });
    console.log('✅ Test video added!');
  } else {
    console.log('❌ Breaking Bad not found in database.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });