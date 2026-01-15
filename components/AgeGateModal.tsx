'use client';

import { useState, useEffect } from 'react';
import { hasAcceptedAgeGate, setAgeGateAccepted } from '@/lib/localProgress';

interface AgeGateModalProps {
  serialId: string;
  serialTitle: string;
  onAccept: () => void;
  onDecline: () => void;
}

export default function AgeGateModal({ serialId, serialTitle, onAccept, onDecline }: AgeGateModalProps) {
  const [mounted, setMounted] = useState(false);
  const [alreadyAccepted, setAlreadyAccepted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (hasAcceptedAgeGate(serialId)) {
      setAlreadyAccepted(true);
      onAccept();
    }
  }, [serialId, onAccept]);

  const handleAccept = () => {
    setAgeGateAccepted(serialId);
    onAccept();
  };

  if (!mounted || alreadyAccepted) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
          <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-center text-gray-900 mb-2">Age Verification Required</h2>
        <p className="text-center text-gray-600 mb-6">
          &quot;{serialTitle}&quot; is marked as containing mature content (18+).
          Please confirm that you are at least 18 years old to continue.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onDecline}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Go Back
          </button>
          <button
            onClick={handleAccept}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            I am 18+
          </button>
        </div>
      </div>
    </div>
  );
}
