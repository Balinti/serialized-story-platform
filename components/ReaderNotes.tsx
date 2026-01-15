'use client';

import { useState, useEffect } from 'react';
import { getNotes, addNote, deleteNote, ReaderNote } from '@/lib/localProgress';

interface ReaderNotesProps {
  episodeId: string;
}

export default function ReaderNotes({ episodeId }: ReaderNotesProps) {
  const [notes, setNotes] = useState<ReaderNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [mounted, setMounted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    setMounted(true);
    loadNotes();
  }, [episodeId]);

  const loadNotes = () => {
    const allNotes = getNotes();
    setNotes(allNotes[episodeId] || []);
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    addNote(episodeId, newNote.trim());
    setNewNote('');
    loadNotes();
    // Dispatch custom event for progress tracking
    window.dispatchEvent(new Event('progressUpdate'));
  };

  const handleDeleteNote = (noteId: string) => {
    deleteNote(episodeId, noteId);
    loadNotes();
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="bg-gray-50 rounded-lg border border-gray-200 mt-8">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <span className="font-medium text-gray-900">Your Notes</span>
          {notes.length > 0 && (
            <span className="text-sm text-gray-500">({notes.length})</span>
          )}
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4">
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
              placeholder="Add a note about this episode..."
              className="flex-grow px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
            <button
              onClick={handleAddNote}
              disabled={!newNote.trim()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Add
            </button>
          </div>

          {notes.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No notes yet. Add one to save your thoughts!</p>
          ) : (
            <ul className="space-y-2">
              {notes.map((note) => (
                <li key={note.id} className="bg-white p-3 rounded-lg border border-gray-200 flex items-start gap-3">
                  <p className="flex-grow text-sm text-gray-700">{note.text}</p>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                    title="Delete note"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
