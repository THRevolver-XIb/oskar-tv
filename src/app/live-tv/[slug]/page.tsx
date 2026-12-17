import { prisma } from '@/lib/db';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getServerLang } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function ChannelPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const lang = await getServerLang();
  const channel = await prisma.channel.findUnique({
    where: { slug: resolvedParams.slug },
    include: { sources: true },
  });
  if (!channel) notFound();

  const sources = channel.sources.map((s) => ({ id: s.id, provider: channel.nameAr, url: s.url, type: 'hls' as const, quality: s.quality }));
  const chName = lang === 'ar' ? channel.nameAr : (channel.nameEn || channel.nameAr);
  const liveLabel = lang === 'ar' ? 'مباشر' : lang === 'fr' ? 'DIRECT' : lang === 'es' ? 'EN VIVO' : lang === 'tr' ? 'CANLI' : 'LIVE';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/live-tv" className="text-zinc-400 hover:text-white transition"><ArrowRight className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold text-white">{chName}</h1>
        <span className="bg-[#e50914] text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">{liveLabel}</span>
      </div>
      <VideoPlayer sources={sources} />
    </div>
  );
}