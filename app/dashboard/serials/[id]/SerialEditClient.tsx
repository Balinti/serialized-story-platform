'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface Serial {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_path: string | null;
  ai_disclosure: boolean;
  content_labels: string[];
  is_18_plus: boolean;
}

interface SerialEditClientProps {
  serial: Serial;
}

const CONTENT_LABEL_OPTIONS = [
  'Drama', 'Fantasy', 'Romance', 'Sci-Fi', 'Horror', 'Mystery',
  'Thriller', 'Comedy', 'Action', 'Adventure', 'Literary Fiction'
];

export default function SerialEditClient({ serial: initialSerial }: SerialEditClientProps) {
  const router = useRouter();
  const [serial, setSerial] = useState(initialSerial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('serials')
        .update({
          title: serial.title,
          description: serial.description,
          ai_disclosure: serial.ai_disclosure,
          content_labels: serial.content_labels,
          is_18_plus: serial.is_18_plus,
        })
        .eq('id', serial.id);

      if (error) {
        console.error('Error updating serial:', error);
        alert('Failed to save changes');
        return;
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  const toggleLabel = (label: string) => {
    setSerial(prev => ({
      ...prev,
      content_labels: prev.content_labels.includes(label)
        ? prev.content_labels.filter(l => l !== label)
        : [...prev.content_labels, label]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                Dashboard
              </Link>
              <span className="text-gray-400">/</span>
              <span className="text-gray-900 font-medium">{serial.title}</span>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href={`/s/${serial.slug}`}
              className="text-sm text-gray-600 hover:text-gray-900"
              target="_blank"
            >
              View public page
            </Link>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save changes'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <span className="px-4 py-2 border-b-2 border-indigo-600 text-indigo-600 font-medium">
            Settings
          </span>
          <Link
            href={`/dashboard/serials/${serial.id}/seasons`}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Seasons
          </Link>
          <Link
            href={`/dashboard/serials/${serial.id}/episodes`}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Episodes
          </Link>
        </div>

        <div className="space-y-8">
          {/* Basic Info */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={serial.title}
                  onChange={(e) => setSerial({ ...serial, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={serial.description || ''}
                  onChange={(e) => setSerial({ ...serial, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slug (URL)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">/s/</span>
                  <input
                    type="text"
                    value={serial.slug}
                    disabled
                    className="flex-grow px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Content Labels */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Content Labels</h2>
            <div className="flex flex-wrap gap-2">
              {CONTENT_LABEL_OPTIONS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleLabel(label)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    serial.content_labels.includes(label)
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* Trust & Safety */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Trust & Safety</h2>
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={serial.ai_disclosure}
                  onChange={(e) => setSerial({ ...serial, ai_disclosure: e.target.checked })}
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div>
                  <span className="font-medium text-gray-900">AI-Assisted Content</span>
                  <p className="text-sm text-gray-500">
                    This serial includes content created with AI assistance
                  </p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={serial.is_18_plus}
                  onChange={(e) => setSerial({ ...serial, is_18_plus: e.target.checked })}
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div>
                  <span className="font-medium text-gray-900">Mature Content (18+)</span>
                  <p className="text-sm text-gray-500">
                    This serial contains adult themes and requires age verification
                  </p>
                </div>
              </label>
            </div>
          </section>

          {/* Danger Zone */}
          <section className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
            <h2 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h2>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this serial? This action cannot be undone.')) {
                  const supabase = createClient();
                  supabase.from('serials').delete().eq('id', serial.id).then(() => {
                    router.push('/dashboard');
                  });
                }
              }}
              className="px-4 py-2 border border-red-300 text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors"
            >
              Delete serial
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
