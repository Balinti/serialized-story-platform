import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import EpisodesClient from './EpisodesClient';

interface EpisodesPageProps {
  params: Promise<{ id: string }>;
}

export default async function EpisodesPage({ params }: EpisodesPageProps) {
  const { id } = await params;
  let serial = null;
  let seasons: Array<{ id: string; title: string; order_index: number }> = [];
  let episodes: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    publish_at: string | null;
    is_members_only: boolean;
    order_index: number;
    season_id: string | null;
    created_at: string;
  }> = [];
  let isConfigured = true;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      redirect('/auth/sign-in');
    }

    const { data: serialData, error: serialError } = await supabase
      .from('serials')
      .select('*')
      .eq('id', id)
      .eq('creator_id', user.id)
      .single();

    if (serialError || !serialData) {
      notFound();
    }

    serial = serialData;

    const { data: seasonsData } = await supabase
      .from('seasons')
      .select('id, title, order_index')
      .eq('serial_id', id)
      .order('order_index', { ascending: true });

    seasons = seasonsData || [];

    const { data: episodesData } = await supabase
      .from('episodes')
      .select('id, slug, title, status, publish_at, is_members_only, order_index, season_id, created_at')
      .eq('serial_id', id)
      .order('order_index', { ascending: true });

    episodes = episodesData || [];
  } catch {
    isConfigured = false;
  }

  if (!isConfigured || !serial) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="border-b bg-white">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="font-bold text-xl text-gray-900">Serialized</span>
            </Link>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-12">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
            <h2 className="text-lg font-semibold text-amber-800 mb-2">Database Not Configured</h2>
            <p className="text-amber-700">
              Please set up Supabase environment variables to access this page.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return <EpisodesClient serial={serial} seasons={seasons} episodes={episodes} />;
}
