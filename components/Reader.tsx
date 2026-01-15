'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getSettings, setSettings, LocalSettings } from '@/lib/localProgress';

interface ReaderProps {
  content: string;
  title: string;
}

const fontSizeClasses = {
  small: 'text-sm leading-relaxed',
  medium: 'text-base leading-relaxed',
  large: 'text-lg leading-loose',
};

export default function Reader({ content, title }: ReaderProps) {
  const [settings, setLocalSettings] = useState<LocalSettings>({ fontSize: 'medium' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLocalSettings(getSettings());
  }, []);

  const handleFontSizeChange = (size: LocalSettings['fontSize']) => {
    const newSettings = { ...settings, fontSize: size };
    setLocalSettings(newSettings);
    setSettings(newSettings);
  };

  if (!mounted) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-none">
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 mr-2">Font size:</span>
          {(['small', 'medium', 'large'] as const).map((size) => (
            <button
              key={size}
              onClick={() => handleFontSizeChange(size)}
              className={`px-3 py-1 rounded text-sm ${
                settings.fontSize === size
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {size.charAt(0).toUpperCase() + size.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <article className={`prose prose-gray max-w-none ${fontSizeClasses[settings.fontSize]}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </article>
    </div>
  );
}
