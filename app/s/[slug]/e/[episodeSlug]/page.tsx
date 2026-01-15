import Link from 'next/link';
import { notFound } from 'next/navigation';
import EpisodeReader from './EpisodeReader';

interface EpisodePageProps {
  params: Promise<{ slug: string; episodeSlug: string }>;
}

async function getEpisode(serialSlug: string, episodeSlug: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // First get the serial
    const { data: serial, error: serialError } = await supabase
      .from('serials')
      .select('*')
      .eq('slug', serialSlug)
      .single();

    if (serialError || !serial) {
      return null;
    }

    // Then get the episode
    const now = new Date().toISOString();
    const { data: episode, error: episodeError } = await supabase
      .from('episodes')
      .select('*')
      .eq('serial_id', serial.id)
      .eq('slug', episodeSlug)
      .eq('status', 'published')
      .or(`publish_at.is.null,publish_at.lte.${now}`)
      .single();

    if (episodeError || !episode) {
      return null;
    }

    // Get all episodes for navigation
    const { data: allEpisodes } = await supabase
      .from('episodes')
      .select('id, slug, title, order_index')
      .eq('serial_id', serial.id)
      .eq('status', 'published')
      .or(`publish_at.is.null,publish_at.lte.${now}`)
      .order('order_index', { ascending: true });

    return {
      serial,
      episode,
      allEpisodes: allEpisodes || [],
    };
  } catch {
    return null;
  }
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const { slug, episodeSlug } = await params;
  const data = await getEpisode(slug, episodeSlug);

  if (!data) {
    notFound();
  }

  const { serial, episode, allEpisodes } = data;
  const currentIndex = allEpisodes.findIndex((e: { id: string }) => e.id === episode.id);
  const prevEpisode = currentIndex > 0 ? allEpisodes[currentIndex - 1] : null;
  const nextEpisode = currentIndex < allEpisodes.length - 1 ? allEpisodes[currentIndex + 1] : null;

  // Check if this is members-only content
  const stripeConfigured = !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  const showPaywall = episode.is_members_only;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </Link>
            <Link href={`/s/${slug}`} className="text-gray-600 hover:text-gray-900 text-sm">
              {serial.title}
            </Link>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/sign-in" className="text-gray-600 hover:text-gray-900 text-sm">
              Sign in
            </Link>
            <Link
              href="/auth/sign-up"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors"
            >
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {showPaywall ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{episode.title}</h2>
            <p className="text-gray-600 mb-6">This episode is available to members only.</p>
            {stripeConfigured ? (
              <Link
                href="/auth/sign-up"
                className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Become a member
              </Link>
            ) : (
              <p className="text-sm text-gray-500">
                Members-only content (billing not configured)
              </p>
            )}
          </div>
        ) : (
          <EpisodeReader
            serial={serial}
            episode={episode}
            prevEpisode={prevEpisode}
            nextEpisode={nextEpisode}
            serialSlug={slug}
          />
        )}
      </main>
    </div>
  );
}
