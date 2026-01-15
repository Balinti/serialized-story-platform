'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { hasMeaningfulAction } from '@/lib/localProgress';

export default function SoftSignupPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check if user has taken meaningful action
    const checkEngagement = () => {
      if (hasMeaningfulAction()) {
        setShowPrompt(true);
      }
    };

    // Check initially
    checkEngagement();

    // Listen for updates
    const handleProgressUpdate = () => {
      checkEngagement();
    };
    window.addEventListener('progressUpdate', handleProgressUpdate);
    window.addEventListener('storage', handleProgressUpdate);

    return () => {
      window.removeEventListener('progressUpdate', handleProgressUpdate);
      window.removeEventListener('storage', handleProgressUpdate);
    };
  }, []);

  if (!mounted || !showPrompt || dismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 shadow-lg z-50">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
        <div className="flex-grow">
          <p className="font-semibold">Save your progress!</p>
          <p className="text-sm text-indigo-100">Create a free account to keep your reading progress, notes, and follows.</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setDismissed(true)}
            className="text-sm text-indigo-200 hover:text-white transition-colors"
          >
            Not now
          </button>
          <Link
            href="/auth/sign-up"
            className="px-4 py-2 bg-white text-indigo-600 rounded-lg font-medium hover:bg-indigo-50 transition-colors"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
