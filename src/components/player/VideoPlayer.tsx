'use client';
import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

export type PlayerSource = {
  id: string;
  provider: string;
  url: string;
  type: 'hls' | 'embed' | 'mp4';
  quality?: string | null;
};

export function VideoPlayer({ sources, poster }: { sources: PlayerSource[]; poster?: string }) {
  const [active, setActive] = useState<PlayerSource | undefined>(sources[0]);
  const videoRef = useRef<HTMLVideoElement>(null);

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
        لا توجد روابط مشاهدة متاحة لهذا المحتوى حالياً.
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
        <div className="flex flex-wrap gap-2">
          {sources.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                s.id === active.id
                  ? 'bg-[#e50914] text-white'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {s.provider} {s.quality ? `· ${s.quality}` : ''}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}