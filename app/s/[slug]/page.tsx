import Link from 'next/link';
import { notFound } from 'next/navigation';

interface SerialPageProps {
  params: Promise<{ slug: string }>;
}

async function getSerial(slug: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: serial, error } = await supabase
      .from('serials')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !serial) {
      return null;
    }

    const now = new Date().toISOString();
    const { data: episodes } = await supabase
      .from('episodes')
      .select('*')
      .eq('serial_id', serial.id)
      .eq('status', 'published')
      .or(`publish_at.is.null,publish_at.lte.${now}`)
      .order('order_index', { ascending: true });

    return {
      ...serial,
      episodes: episodes || [],
    };
  } catch {
    return null;
  }
}

export default async function SerialPage({ params }: SerialPageProps) {
  const { slug } = await params;
  const serial = await getSerial(slug);

  if (!serial) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="font-bold text-xl text-gray-900">Serialized</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/auth/sign-in" className="text-gray-600 hover:text-gray-900">
              Sign in
            </Link>
            <Link
              href="/auth/sign-up"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Serial Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            {serial.cover_path ? (
              <img
                src={serial.cover_path}
                alt={serial.title}
                className="w-40 h-56 object-cover rounded-lg shadow-md"
              />
            ) : (
              <div className="w-40 h-56 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-md flex-shrink-0" />
            )}
            <div className="flex-grow">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{serial.title}</h1>
              <p className="text-gray-600 mb-4">{serial.description}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {serial.content_labels?.map((label: string) => (
                  <span key={label} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    {label}
                  </span>
                ))}
                {serial.ai_disclosure && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    AI-Assisted
                  </span>
                )}
                {serial.is_18_plus && (
                  <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                    18+
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-500">
                {serial.episodes?.length || 0} episodes
              </p>
            </div>
          </div>
        </div>

        {/* Episodes List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Episodes</h2>
          </div>
          {serial.episodes && serial.episodes.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {serial.episodes.map((episode: { id: string; slug: string; title: string; is_members_only: boolean; created_at: string }, index: number) => (
                <Link
                  key={episode.id}
                  href={`/s/${slug}/e/${episode.slug}`}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-semibold">{index + 1}</span>
                  </div>
                  <div className="flex-grow min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{episode.title}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(episode.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {episode.is_members_only && (
                    <span className="flex-shrink-0 px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">
                      Members only
                    </span>
                  )}
                  <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              No episodes published yet.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
