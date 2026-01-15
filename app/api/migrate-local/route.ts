import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface LocalProgress {
  [episodeId: string]: {
    finishedAt: string | null;
    lastReadAt: string;
  };
}

interface LocalNote {
  id: string;
  text: string;
  createdAt: string;
}

interface LocalNotes {
  [episodeId: string]: LocalNote[];
}

interface LocalFollows {
  serialIds: string[];
}

interface MigrationData {
  progress: LocalProgress;
  notes: LocalNotes;
  follows: LocalFollows;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data: MigrationData = await request.json();

    // Migrate reading progress
    if (data.progress && Object.keys(data.progress).length > 0) {
      const progressEntries = Object.entries(data.progress).map(([episodeId, progress]) => ({
        user_id: user.id,
        episode_id: episodeId,
        finished_at: progress.finishedAt,
        last_read_at: progress.lastReadAt,
      }));

      // Filter out invalid episode IDs (demo IDs)
      const validProgressEntries = progressEntries.filter(entry => {
        // Check if it's a valid UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(entry.episode_id);
      });

      if (validProgressEntries.length > 0) {
        const { error } = await supabase
          .from('reading_progress')
          .upsert(validProgressEntries, {
            onConflict: 'user_id,episode_id',
          });

        if (error) {
          console.error('Error migrating progress:', error);
        }
      }
    }

    // Migrate notes
    if (data.notes && Object.keys(data.notes).length > 0) {
      const noteEntries: Array<{
        user_id: string;
        episode_id: string;
        body: string;
      }> = [];

      for (const [episodeId, notes] of Object.entries(data.notes)) {
        // Check if it's a valid UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(episodeId)) continue;

        for (const note of notes) {
          noteEntries.push({
            user_id: user.id,
            episode_id: episodeId,
            body: note.text,
          });
        }
      }

      if (noteEntries.length > 0) {
        const { error } = await supabase
          .from('reader_notes')
          .insert(noteEntries);

        if (error) {
          console.error('Error migrating notes:', error);
        }
      }
    }

    // Migrate follows
    if (data.follows && data.follows.serialIds && data.follows.serialIds.length > 0) {
      const followEntries = data.follows.serialIds
        .filter(serialId => {
          // Check if it's a valid UUID format
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          return uuidRegex.test(serialId);
        })
        .map(serialId => ({
          user_id: user.id,
          serial_id: serialId,
        }));

      if (followEntries.length > 0) {
        const { error } = await supabase
          .from('follows')
          .upsert(followEntries, {
            onConflict: 'user_id,serial_id',
          });

        if (error) {
          console.error('Error migrating follows:', error);
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in migration:', error);
    return NextResponse.json(
      { error: 'Migration failed' },
      { status: 500 }
    );
  }
}
