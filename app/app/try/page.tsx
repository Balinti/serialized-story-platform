'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { demoSerial } from '@/lib/demoData';
import { DemoEpisode } from '@/lib/types';
import { markEpisodeRead } from '@/lib/localProgress';
import Reader from '@/components/Reader';
import EpisodeList from '@/components/EpisodeList';
import EpisodeActions from '@/components/EpisodeActions';
import ReaderNotes from '@/components/ReaderNotes';
import SoftSignupPrompt from '@/components/SoftSignupPrompt';

export default function TryPage() {
  const [currentEpisode, setCurrentEpisode] = useState<DemoEpisode>(demoSerial.episodes[0]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && currentEpisode) {
      markEpisodeRead(currentEpisode.id);
    }
  }, [currentEpisode, mounted]);

  const handleSelectEpisode = (episode: DemoEpisode) => {
    setCurrentEpisode(episode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="font-bold text-xl text-gray-900">Serialized</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 hidden sm:block">Demo Mode</span>
            <Link
              href="/auth/sign-up"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Serial Header */}
        <div className="mb-8">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-20 h-28 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-md" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{demoSerial.title}</h1>
              <p className="text-gray-600 mt-1">{demoSerial.description}</p>
              <div className="flex items-center gap-2 mt-3">
                {demoSerial.content_labels.map((label) => (
                  <span key={label} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Episode List */}
          <aside className="lg:w-80 flex-shrink-0 order-2 lg:order-1">
            <div className="lg:sticky lg:top-24">
              <EpisodeList
                episodes={demoSerial.episodes}
                currentEpisodeId={currentEpisode.id}
                onSelectEpisode={handleSelectEpisode}
                serialTitle={demoSerial.title}
              />
            </div>
          </aside>

          {/* Main Reader */}
          <main className="flex-grow order-1 lg:order-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:p-8">
              <Reader
                content={currentEpisode.body_md}
                title={currentEpisode.title}
              />
              <EpisodeActions episodeId={currentEpisode.id} />
              <ReaderNotes episodeId={currentEpisode.id} />
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-6">
              {currentEpisode.order_index > 0 ? (
                <button
                  onClick={() => {
                    const prevEpisode = demoSerial.episodes.find(
                      e => e.order_index === currentEpisode.order_index - 1
                    );
                    if (prevEpisode) handleSelectEpisode(prevEpisode);
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous
                </button>
              ) : (
                <div />
              )}
              {currentEpisode.order_index < demoSerial.episodes.length - 1 ? (
                <button
                  onClick={() => {
                    const nextEpisode = demoSerial.episodes.find(
                      e => e.order_index === currentEpisode.order_index + 1
                    );
                    if (nextEpisode) handleSelectEpisode(nextEpisode);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Next
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <div className="text-gray-500 text-sm py-2">End of demo</div>
              )}
            </div>
          </main>
        </div>
      </div>

      <SoftSignupPrompt />
    </div>
  );
}
