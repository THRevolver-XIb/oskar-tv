import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { SeriesPlayer } from '@/components/player/SeriesPlayer';
import ContentRow from '@/components/ContentRow';
import T from '@/components/T';
import { getServerLang, getLocalizedContent, localizeContentList } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const lang = await getServerLang();

  const rawContent = await prisma.content.findUnique({
    where: { id: resolvedParams.id },
    include: {
      translations: true,
      sources: { where: { isWorking: true } },
      episodes: {
        include: { sources: { where: { isWorking: true } } },
        orderBy: [{ seasonNum: 'asc' }, { episodeNum: 'asc' }],
      },
    },
  });

  if (!rawContent) notFound();

  const content = await getLocalizedContent(rawContent, lang);
  const isSeries = content.type === 'SERIES' || content.type === 'ANIME';

  const relatedRaw = await prisma.content.findMany({
    where: { type: content.type, id: { not: content.id } },
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: { translations: true },
  });
  const related = await localizeContentList(relatedRaw, lang);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-24">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/" className="text-zinc-400 hover:text-white transition">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-white">{content.title}</h1>
      </div>

      {isSeries ? (
        <SeriesPlayer content={content} />
      ) : (
        <VideoPlayer
          sources={content.sources.map((s: any) => ({
            id: s.id, provider: s.provider, url: s.url, type: s.type as 'hls'|'embed'|'mp4', quality: s.quality
          }))}
          poster={content.displayBackdrop || content.backdrop || undefined}
        />
      )}

      <div className="mt-8 space-y-4">
        <h2 className="text-3xl font-bold text-white">{content.title}</h2>
        {lang !== 'ar' && content.titleEn && <p className="text-zinc-400 text-lg">{content.titleEn}</p>}
        <div className="flex items-center gap-4 text-sm text-zinc-400">
          {content.year && <span>{content.year}</span>}
          {content.rating && <span className="text-yellow-500 font-bold">★ {content.rating}</span>}
          <span className="bg-zinc-800 px-2 py-0.5 rounded text-xs">{content.type}</span>
          {content.displayGenres && <span>{content.displayGenres}</span>}
        </div>
        <p className="text-zinc-300 leading-7">{content.description}</p>
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <ContentRow title={<T k="series" />} items={related} />
        </div>
      )}
    </div>
  );
}