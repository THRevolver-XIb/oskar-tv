import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const ch = await prisma.channel.findFirst({ where: { slug: 'aljazeera' } });
  if (ch) {
    await prisma.channelSource.updateMany({
      where: { channelId: ch.id },
      data: {
        url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        quality: '1080p'
      }
    });
    console.log('✅ Al Jazeera stream updated to the test video!');
  } else {
    console.log('❌ Channel not found.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });