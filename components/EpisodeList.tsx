'use client';

import { useState, useEffect } from 'react';
import { getProgress } from '@/lib/localProgress';
import { DemoEpisode } from '@/lib/types';

interface EpisodeListProps {
  episodes: DemoEpisode[];
  currentEpisodeId: string;
  onSelectEpisode: (episode: DemoEpisode) => void;
  serialTitle: string;
}

export default function EpisodeList({
  episodes,
  currentEpisodeId,
  onSelectEpisode,
  serialTitle
}: EpisodeListProps) {
  const [progress, setProgress] = useState<Record<string, { finishedAt: string | null }>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProgress(getProgress());
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      setProgress(getProgress());
    };
    window.addEventListener('storage', handleStorageChange);

    // Also listen for custom events
    const handleProgressUpdate = () => {
      setProgress(getProgress());
    };
    window.addEventListener('progressUpdate', handleProgressUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('progressUpdate', handleProgressUpdate);
    };
  }, []);

  const sortedEpisodes = [...episodes].sort((a, b) => a.order_index - b.order_index);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-gray-900">{serialTitle}</h2>
        <p className="text-sm text-gray-500 mt-1">{episodes.length} episodes</p>
      </div>
      <nav className="divide-y divide-gray-100">
        {sortedEpisodes.map((episode) => {
          const isActive = episode.id === currentEpisodeId;
          const isFinished = mounted && progress[episode.id]?.finishedAt;

          return (
            <button
              key={episode.id}
              onClick={() => onSelectEpisode(episode)}
              className={`w-full text-left p-4 hover:bg-gray-50 transition-colors flex items-center gap-3 ${
                isActive ? 'bg-indigo-50' : ''
              }`}
            >
              <div className="flex-shrink-0">
                {isFinished ? (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ) : (
                  <div className={`w-6 h-6 rounded-full border-2 ${
                    isActive ? 'border-indigo-600' : 'border-gray-300'
                  }`} />
                )}
              </div>
              <div className="flex-grow min-w-0">
                <p className={`font-medium truncate ${
                  isActive ? 'text-indigo-600' : 'text-gray-900'
                }`}>
                  {episode.title}
                </p>
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
