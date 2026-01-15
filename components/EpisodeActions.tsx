'use client';

import { useState, useEffect } from 'react';
import { getProgress, markEpisodeFinished } from '@/lib/localProgress';

interface EpisodeActionsProps {
  episodeId: string;
}

export default function EpisodeActions({ episodeId }: EpisodeActionsProps) {
  const [isFinished, setIsFinished] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const progress = getProgress();
    setIsFinished(!!progress[episodeId]?.finishedAt);
  }, [episodeId]);

  const handleMarkFinished = () => {
    markEpisodeFinished(episodeId);
    setIsFinished(true);
    // Dispatch custom event for other components to react
    window.dispatchEvent(new Event('progressUpdate'));
  };

  if (!mounted) {
    return <div className="h-12" />;
  }

  return (
    <div className="flex items-center gap-4 py-4 border-t border-gray-200 mt-8">
      {isFinished ? (
        <div className="flex items-center gap-2 text-green-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-medium">Episode finished!</span>
        </div>
      ) : (
        <button
          onClick={handleMarkFinished}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Mark as finished
        </button>
      )}
    </div>
  );
}
