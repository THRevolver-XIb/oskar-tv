'use client';
import { useState } from 'react';
import { VideoPlayer } from './VideoPlayer';

export function SeriesPlayer({ content }: { content: any }) {
  // Group episodes by season
  const seasons = content.episodes.reduce((acc: any, ep: any) => {
    if (!acc[ep.seasonNum]) acc[ep.seasonNum] = [];
    acc[ep.seasonNum].push(ep);
    return acc;
  }, {});

  const seasonNumbers = Object.keys(seasons).sort((a, b) => Number(a) - Number(b));
  const [activeSeason, setActiveSeason] = useState(seasonNumbers[0] || '1');
  
  const episodesInSeason = seasons[activeSeason] || [];
  const [activeEpisode, setActiveEpisode] = useState(episodesInSeason[0]);

  // Map episode sources to the format VideoPlayer expects
  const sources = activeEpisode?.sources.map((s: any) => ({
    id: s.id,
    provider: s.provider,
    url: s.url,
    type: s.type,
    quality: s.quality,
  })) || [];

  return (
    <div className="space-y-6">
      <VideoPlayer sources={sources} poster={activeEpisode?.thumbnail || content.backdrop} />

      <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
        <h3 className="text-xl font-bold text-white mb-4">الحلقات</h3>
        
        {/* Season Selector */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6 pb-2">
          {seasonNumbers.map((season: any) => (
            <button
              key={season}
              onClick={() => {
                setActiveSeason(season);
                setActiveEpisode(seasons[season][0]);
              }}
              className={`px-4 py-2 rounded-lg font-bold whitespace-nowrap transition ${
                activeSeason === season ? 'bg-[#e50914] text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              الموسم {season}
            </button>
          ))}
        </div>

        {/* Episodes Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {episodesInSeason.map((ep: any) => (
            <button
              key={ep.id}
              onClick={() => setActiveEpisode(ep)}
              className={`p-3 rounded-lg text-right border transition ${
                activeEpisode?.id === ep.id
                  ? 'border-[#e50914] bg-[#e50914]/10'
                  : 'border-zinc-800 bg-zinc-800/50 hover:border-zinc-600'
              }`}
            >
              <div className="font-bold text-sm text-white mb-1">الحلقة {ep.episodeNum}</div>
              <div className="text-xs text-zinc-400 truncate">{ep.titleAr}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}