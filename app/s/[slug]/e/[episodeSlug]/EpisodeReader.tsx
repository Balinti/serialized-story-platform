'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Reader from '@/components/Reader';
import EpisodeActions from '@/components/EpisodeActions';
import ReaderNotes from '@/components/ReaderNotes';
import SoftSignupPrompt from '@/components/SoftSignupPrompt';
import AgeGateModal from '@/components/AgeGateModal';
import { markEpisodeRead, hasAcceptedAgeGate } from '@/lib/localProgress';

interface Episode {
  id: string;
  slug: string;
  title: string;
  body_md: string;
  order_index: number;
}

interface Serial {
  id: string;
  title: string;
  is_18_plus: boolean;
}

interface EpisodeReaderProps {
  serial: Serial;
  episode: Episode;
  prevEpisode: { slug: string; title: string } | null;
  nextEpisode: { slug: string; title: string } | null;
  serialSlug: string;
}

export default function EpisodeReader({
  serial,
  episode,
  prevEpisode,
  nextEpisode,
  serialSlug,
}: EpisodeReaderProps) {
  const router = useRouter();
  const [showAgeGate, setShowAgeGate] = useState(false);
  const [ageGateAccepted, setAgeGateAccepted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (serial.is_18_plus) {
      const accepted = hasAcceptedAgeGate(serial.id);
      if (!accepted) {
        setShowAgeGate(true);
      } else {
        setAgeGateAccepted(true);
      }
    } else {
      setAgeGateAccepted(true);
    }
  }, [serial.id, serial.is_18_plus]);

  useEffect(() => {
    if (mounted && ageGateAccepted) {
      markEpisodeRead(episode.id);
    }
  }, [episode.id, mounted, ageGateAccepted]);

  const handleAgeGateAccept = () => {
    setShowAgeGate(false);
    setAgeGateAccepted(true);
  };

  const handleAgeGateDecline = () => {
    router.push(`/s/${serialSlug}`);
  };

  if (!mounted) {
    return (
      <div className="animate-pulse bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (showAgeGate && !ageGateAccepted) {
    return (
      <AgeGateModal
        serialId={serial.id}
        serialTitle={serial.title}
        onAccept={handleAgeGateAccept}
        onDecline={handleAgeGateDecline}
      />
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
        <Reader content={episode.body_md} title={episode.title} />
        <EpisodeActions episodeId={episode.id} />
        <ReaderNotes episodeId={episode.id} />
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        {prevEpisode ? (
          <Link
            href={`/s/${serialSlug}/e/${prevEpisode.slug}`}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </Link>
        ) : (
          <div />
        )}
        {nextEpisode ? (
          <Link
            href={`/s/${serialSlug}/e/${nextEpisode.slug}`}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            Next
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ) : (
          <Link
            href={`/s/${serialSlug}`}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            Back to serial
          </Link>
        )}
      </div>

      <SoftSignupPrompt />
    </>
  );
}
