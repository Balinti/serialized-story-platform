'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

interface Serial {
  id: string;
  title: string;
}

interface Season {
  id: string;
  title: string;
  order_index: number;
  created_at: string;
}

interface SeasonsClientProps {
  serial: Serial;
  seasons: Season[];
}

export default function SeasonsClient({ serial, seasons: initialSeasons }: SeasonsClientProps) {
  const [seasons, setSeasons] = useState(initialSeasons);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreateSeason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const maxOrder = seasons.reduce((max, s) => Math.max(max, s.order_index), -1);

      const { data, error } = await supabase
        .from('seasons')
        .insert({
          serial_id: serial.id,
          title: newTitle,
          order_index: maxOrder + 1,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating season:', error);
        alert('Failed to create season');
        return;
      }

      setSeasons([...seasons, data]);
      setShowCreateModal(false);
      setNewTitle('');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSeason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSeason || !newTitle.trim()) return;

    setSaving(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('seasons')
        .update({ title: newTitle })
        .eq('id', editingSeason.id);

      if (error) {
        console.error('Error updating season:', error);
        alert('Failed to update season');
        return;
      }

      setSeasons(seasons.map(s => s.id === editingSeason.id ? { ...s, title: newTitle } : s));
      setEditingSeason(null);
      setNewTitle('');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSeason = async (seasonId: string) => {
    if (!confirm('Are you sure you want to delete this season? Episodes will be moved to no season.')) {
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.from('seasons').delete().eq('id', seasonId);

      if (error) {
        console.error('Error deleting season:', error);
        alert('Failed to delete season');
        return;
      }

      setSeasons(seasons.filter(s => s.id !== seasonId));
    } catch (error) {
      console.error('Error:', error);
    }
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
              <Link href={`/dashboard/serials/${serial.id}`} className="text-gray-600 hover:text-gray-900">
                {serial.title}
              </Link>
              <span className="text-gray-400">/</span>
              <span className="text-gray-900 font-medium">Seasons</span>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <Link
            href={`/dashboard/serials/${serial.id}`}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Settings
          </Link>
          <span className="px-4 py-2 border-b-2 border-indigo-600 text-indigo-600 font-medium">
            Seasons
          </span>
          <Link
            href={`/dashboard/serials/${serial.id}/episodes`}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Episodes
          </Link>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Seasons</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Season
          </button>
        </div>

        {seasons.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-600 mb-4">No seasons yet. Seasons help organize your episodes.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Create first season
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
            {seasons.map((season, index) => (
              <div key={season.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold">
                    {index + 1}
                  </span>
                  <span className="font-medium text-gray-900">{season.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingSeason(season);
                      setNewTitle(season.title);
                    }}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteSeason(season.id)}
                    className="p-2 text-gray-400 hover:text-red-600"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create/Edit Modal */}
      {(showCreateModal || editingSeason) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingSeason ? 'Edit Season' : 'Create New Season'}
            </h2>
            <form onSubmit={editingSeason ? handleUpdateSeason : handleCreateSeason}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Season Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Season 1: The Beginning"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingSeason(null);
                    setNewTitle('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingSeason ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
