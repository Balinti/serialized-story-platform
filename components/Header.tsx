'use client';

import Link from 'next/link';
import GoogleAuth from './GoogleAuth';

interface HeaderProps {
  showTryButton?: boolean;
  serialTitle?: string;
  serialSlug?: string;
}

export default function Header({ showTryButton = false, serialTitle, serialSlug }: HeaderProps) {
  return (
    <header className="border-b bg-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            {!serialTitle && <span className="font-bold text-xl text-gray-900">Serialized</span>}
          </Link>
          {serialTitle && serialSlug && (
            <Link href={`/s/${serialSlug}`} className="text-gray-600 hover:text-gray-900 text-sm">
              {serialTitle}
            </Link>
          )}
        </div>
        <nav className="flex items-center gap-4">
          <GoogleAuth />
          {showTryButton && (
            <Link
              href="/app/try"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Try it now
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
