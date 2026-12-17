'use client';
import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { useLanguage } from '@/components/LanguageProvider';

export type PlayerSource = {
  id: string;
  provider: string;
  url: string;
  type: 'hls' | 'embed' | 'mp4';
  quality?: string | null;
  language?: string | null;
};

export function VideoPlayer({ sources, poster }: { sources: PlayerSource[]; poster?: string }) {
  const [active, setActive] = useState<PlayerSource | undefined>(sources[0]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { t, translateServer } = useLanguage();

  useEffect(() => {
    if (!active) return;
    if (active.type === 'embed') return;
    const video = videoRef.current;
    if (!video) return;

    if (active.type === 'hls' && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(active.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      return () => hls.destroy();
    } else {
      video.src = active.url;
      video.play().catch(() => {});
    }
  }, [active]);

  if (!active) {
    return (
      <div className="aspect-video w-full bg-zinc-900 rounded-xl grid place-items-center text-zinc-400">
        {t('no_sources')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="aspect-video w-full bg-black rounded-xl overflow-hidden border border-zinc-800">
        {active.type === 'embed' ? (
          <iframe
            key={active.id}
            src={active.url}
            className="w-full h-full"
            allowFullScreen
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            referrerPolicy="no-referrer"
          />
        ) : (
          <video ref={videoRef} controls poster={poster} className="w-full h-full" playsInline />
        )}
      </div>

      {sources.length > 0 && (
        <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
          <h3 className="text-white font-bold mb-3 text-sm">{t('servers_title')}</h3>
          <div className="space-y-2">
            {sources.map((s) => (
              <button
                key={s.id}
                onClick={() => setActive(s)}
                className={"w-full flex items-center justify-between p-3 rounded-lg border transition " + (s.id === active.id ? "border-[#e50914] bg-[#e50914]/10" : "border-zinc-700 bg-zinc-800 hover:border-zinc-500")}
              >
                <div className="flex items-center gap-3">
                  <div className={"w-8 h-8 rounded-full flex items-center justify-center " + (s.id === active.id ? "bg-[#e50914] text-white" : "bg-zinc-700 text-zinc-400")}>
                    ▶
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{translateServer(s.provider)}</p>
                    <p className="text-xs text-zinc-400">{t('live_badge')}</p>
                  </div>
                </div>
                <div className="text-xs font-bold text-yellow-500 border border-yellow-500 px-2 py-1 rounded">
                  {s.quality || 'HD'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}