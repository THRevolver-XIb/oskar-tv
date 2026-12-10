import { prisma } from '@/lib/db';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  // Next.js 15+ requires us to await the params
  const resolvedParams = await params;
  
  const content = await prisma.content.findUnique({
    where: { id: resolvedParams.id },
    include: {
      sources: { where: { isWorking: true } },
    },
  });

  if (!content) notFound();

  const sources = content.sources.map((s) => ({
    id: s.id,
    provider: s.provider,
    url: s.url,
    type: s.type as 'hls' | 'embed' | 'mp4',
    quality: s.quality,
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/" className="text-zinc-400 hover:text-white transition">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-white">{content.titleAr}</h1>
      </div>

      <VideoPlayer sources={sources} poster={content.backdrop ?? undefined} />

      <div className="mt-8 space-y-4">
        <h2 className="text-3xl font-bold text-white">{content.titleAr}</h2>
        {content.titleEn && <p className="text-zinc-400 text-lg">{content.titleEn}</p>}
        
        <div className="flex items-center gap-4 text-sm text-zinc-400">
          {content.year && <span>{content.year}</span>}
          {content.rating && <span className="text-yellow-500 font-bold">★ {content.rating}</span>}
          <span className="bg-zinc-800 px-2 py-0.5 rounded text-xs">{content.type}</span>
        </div>
        
        <p className="text-zinc-300 leading-7">{content.description}</p>
      </div>
    </div>
  );
}