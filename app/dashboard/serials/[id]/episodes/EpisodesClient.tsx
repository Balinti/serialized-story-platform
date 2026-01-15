'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { generateSlug } from '@/lib/slug';
import MarkdownEditor from '@/components/MarkdownEditor';

interface Serial {
  id: string;
  title: string;
  slug: string;
}

interface Season {
  id: string;
  title: string;
  order_index: number;
}

interface Episode {
  id: string;
  slug: string;
  title: string;
  status: string;
  publish_at: string | null;
  is_members_only: boolean;
  order_index: number;
  season_id: string | null;
  created_at: string;
  body_md?: string;
}

interface EpisodesClientProps {
  serial: Serial;
  seasons: Season[];
  episodes: Episode[];
}

export default function EpisodesClient({ serial, seasons, episodes: initialEpisodes }: EpisodesClientProps) {
  const [episodes, setEpisodes] = useState(initialEpisodes);
  const [showEditor, setShowEditor] = useState(false);
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    body_md: '',
    status: 'draft' as 'draft' | 'published',
    publish_at: '',
    is_members_only: false,
    season_id: '',
  });
  const [saving, setSaving] = useState(false);

  const handleCreateEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const maxOrder = episodes.reduce((max, ep) => Math.max(max, ep.order_index), -1);
      const slug = generateSlug(formData.title);

      const { data, error } = await supabase
        .from('episodes')
        .insert({
          serial_id: serial.id,
          title: formData.title,
          slug,
          body_md: formData.body_md,
          status: formData.status,
          publish_at: formData.publish_at || null,
          is_members_only: formData.is_members_only,
          season_id: formData.season_id || null,
          order_index: maxOrder + 1,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating episode:', error);
        alert('Failed to create episode');
        return;
      }

      setEpisodes([...episodes, data]);
      setShowEditor(false);
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEpisode || !formData.title.trim()) return;

    setSaving(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('episodes')
        .update({
          title: formData.title,
          body_md: formData.body_md,
          status: formData.status,
          publish_at: formData.publish_at || null,
          is_members_only: formData.is_members_only,
          season_id: formData.season_id || null,
        })
        .eq('id', editingEpisode.id);

      if (error) {
        console.error('Error updating episode:', error);
        alert('Failed to update episode');
        return;
      }

      setEpisodes(episodes.map(ep =>
        ep.id === editingEpisode.id
          ? { ...ep, ...formData, publish_at: formData.publish_at || null, season_id: formData.season_id || null }
          : ep
      ));
      setEditingEpisode(null);
      setShowEditor(false);
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEpisode = async (episodeId: string) => {
    if (!confirm('Are you sure you want to delete this episode?')) {
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.from('episodes').delete().eq('id', episodeId);

      if (error) {
        console.error('Error deleting episode:', error);
        alert('Failed to delete episode');
        return;
      }

      setEpisodes(episodes.filter(ep => ep.id !== episodeId));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const startEditing = async (episode: Episode) => {
    // Fetch full episode data including body_md
    const supabase = createClient();
    const { data } = await supabase
      .from('episodes')
      .select('*')
      .eq('id', episode.id)
      .single();

    if (data) {
      setEditingEpisode(data);
      setFormData({
        title: data.title,
        body_md: data.body_md || '',
        status: data.status,
        publish_at: data.publish_at ? data.publish_at.slice(0, 16) : '',
        is_members_only: data.is_members_only,
        season_id: data.season_id || '',
      });
      setShowEditor(true);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      body_md: '',
      status: 'draft',
      publish_at: '',
      is_members_only: false,
      season_id: '',
    });
    setEditingEpisode(null);
  };

  const getStatusBadge = (episode: Episode) => {
    if (episode.status === 'draft') {
      return <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">Draft</span>;
    }
    if (episode.publish_at && new Date(episode.publish_at) > new Date()) {
      return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">Scheduled</span>;
    }
    return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Published</span>;
  };

  if (showEditor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="border-b bg-white">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setShowEditor(false);
                  resetForm();
                }}
                className="text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="font-medium text-gray-900">
                {editingEpisode ? 'Edit Episode' : 'New Episode'}
              </span>
            </div>
            <button
              onClick={editingEpisode ? handleUpdateEpisode : handleCreateEpisode}
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          <form onSubmit={editingEpisode ? handleUpdateEpisode : handleCreateEpisode} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Episode Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <MarkdownEditor
                value={formData.body_md}
                onChange={(value) => setFormData({ ...formData, body_md: value })}
                placeholder="Write your episode content in Markdown..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Season (optional)
                </label>
                <select
                  value={formData.season_id}
                  onChange={(e) => setFormData({ ...formData, season_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">No season</option>
                  {seasons.map((season) => (
                    <option key={season.id} value={season.id}>
                      {season.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            {formData.status === 'published' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Schedule publish date (optional)
                </label>
                <input
                  type="datetime-local"
                  value={formData.publish_at}
                  onChange={(e) => setFormData({ ...formData, publish_at: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Leave empty to publish immediately
                </p>
              </div>
            )}

            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_members_only}
                  onChange={(e) => setFormData({ ...formData, is_members_only: e.target.checked })}
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div>
                  <span className="font-medium text-gray-900">Members only</span>
                  <p className="text-sm text-gray-500">
                    Only paying members can read this episode
                  </p>
                </div>
              </label>
            </div>
          </form>
        </main>
      </div>
    );
  }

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
              <span className="text-gray-900 font-medium">Episodes</span>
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
          <Link
            href={`/dashboard/serials/${serial.id}/seasons`}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Seasons
          </Link>
          <span className="px-4 py-2 border-b-2 border-indigo-600 text-indigo-600 font-medium">
            Episodes
          </span>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Episodes</h2>
          <button
            onClick={() => setShowEditor(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Episode
          </button>
        </div>

        {episodes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-600 mb-4">No episodes yet. Start writing your first episode!</p>
            <button
              onClick={() => setShowEditor(true)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Write first episode
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
            {episodes.map((episode, index) => (
              <div key={episode.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-sm">
                    {index + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{episode.title}</span>
                      {getStatusBadge(episode)}
                      {episode.is_members_only && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          Members
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      /s/{serial.slug}/e/{episode.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/s/${serial.slug}/e/${episode.slug}`}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    target="_blank"
                    title="View"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </Link>
                  <button
                    onClick={() => startEditing(episode)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Edit"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteEpisode(episode.id)}
                    className="p-2 text-gray-400 hover:text-red-600"
                    title="Delete"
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
    </div>
  );
}
