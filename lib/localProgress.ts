'use client';

export interface EpisodeProgress {
  finishedAt: string | null;
  lastReadAt: string;
}

export interface ReaderNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface LocalProgress {
  [episodeId: string]: EpisodeProgress;
}

export interface LocalNotes {
  [episodeId: string]: ReaderNote[];
}

export interface LocalFollows {
  serialIds: string[];
}

export interface LocalSettings {
  fontSize: 'small' | 'medium' | 'large';
}

export interface LocalEngagement {
  hasMeaningfulAction: boolean;
}

export interface AgeGateAcceptance {
  [serialId: string]: boolean;
}

const PROGRESS_KEY = 'ssp_progress_v1';
const NOTES_KEY = 'ssp_notes_v1';
const FOLLOWS_KEY = 'ssp_follows_v1';
const SETTINGS_KEY = 'ssp_settings_v1';
const ENGAGEMENT_KEY = 'ssp_engagement_v1';
const AGE_GATE_KEY = 'ssp_age_gate_v1';

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

export function getProgress(): LocalProgress {
  const storage = getStorage();
  if (!storage) return {};
  try {
    const data = storage.getItem(PROGRESS_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export function setProgress(progress: LocalProgress): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function markEpisodeRead(episodeId: string): void {
  const progress = getProgress();
  progress[episodeId] = {
    ...progress[episodeId],
    lastReadAt: new Date().toISOString(),
    finishedAt: progress[episodeId]?.finishedAt || null,
  };
  setProgress(progress);
}

export function markEpisodeFinished(episodeId: string): void {
  const progress = getProgress();
  progress[episodeId] = {
    ...progress[episodeId],
    lastReadAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
  };
  setProgress(progress);
  markMeaningfulAction();
}

export function getNotes(): LocalNotes {
  const storage = getStorage();
  if (!storage) return {};
  try {
    const data = storage.getItem(NOTES_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export function setNotes(notes: LocalNotes): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(NOTES_KEY, JSON.stringify(notes));
}

export function addNote(episodeId: string, text: string): ReaderNote {
  const notes = getNotes();
  const newNote: ReaderNote = {
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  };
  notes[episodeId] = [...(notes[episodeId] || []), newNote];
  setNotes(notes);
  markMeaningfulAction();
  return newNote;
}

export function deleteNote(episodeId: string, noteId: string): void {
  const notes = getNotes();
  if (notes[episodeId]) {
    notes[episodeId] = notes[episodeId].filter(n => n.id !== noteId);
    setNotes(notes);
  }
}

export function getFollows(): LocalFollows {
  const storage = getStorage();
  if (!storage) return { serialIds: [] };
  try {
    const data = storage.getItem(FOLLOWS_KEY);
    return data ? JSON.parse(data) : { serialIds: [] };
  } catch {
    return { serialIds: [] };
  }
}

export function setFollows(follows: LocalFollows): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(FOLLOWS_KEY, JSON.stringify(follows));
}

export function toggleFollow(serialId: string): boolean {
  const follows = getFollows();
  const isFollowing = follows.serialIds.includes(serialId);
  if (isFollowing) {
    follows.serialIds = follows.serialIds.filter(id => id !== serialId);
  } else {
    follows.serialIds.push(serialId);
  }
  setFollows(follows);
  return !isFollowing;
}

export function getSettings(): LocalSettings {
  const storage = getStorage();
  if (!storage) return { fontSize: 'medium' };
  try {
    const data = storage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : { fontSize: 'medium' };
  } catch {
    return { fontSize: 'medium' };
  }
}

export function setSettings(settings: LocalSettings): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function getEngagement(): LocalEngagement {
  const storage = getStorage();
  if (!storage) return { hasMeaningfulAction: false };
  try {
    const data = storage.getItem(ENGAGEMENT_KEY);
    return data ? JSON.parse(data) : { hasMeaningfulAction: false };
  } catch {
    return { hasMeaningfulAction: false };
  }
}

export function setEngagement(engagement: LocalEngagement): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(ENGAGEMENT_KEY, JSON.stringify(engagement));
}

export function markMeaningfulAction(): void {
  setEngagement({ hasMeaningfulAction: true });
}

export function hasMeaningfulAction(): boolean {
  return getEngagement().hasMeaningfulAction;
}

export function getAgeGateAcceptance(): AgeGateAcceptance {
  const storage = getStorage();
  if (!storage) return {};
  try {
    const data = storage.getItem(AGE_GATE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export function setAgeGateAccepted(serialId: string): void {
  const storage = getStorage();
  if (!storage) return;
  const acceptance = getAgeGateAcceptance();
  acceptance[serialId] = true;
  storage.setItem(AGE_GATE_KEY, JSON.stringify(acceptance));
}

export function hasAcceptedAgeGate(serialId: string): boolean {
  const acceptance = getAgeGateAcceptance();
  return !!acceptance[serialId];
}

export function getAllLocalData() {
  return {
    progress: getProgress(),
    notes: getNotes(),
    follows: getFollows(),
    settings: getSettings(),
    engagement: getEngagement(),
  };
}

export function clearAllLocalData(): void {
  const storage = getStorage();
  if (!storage) return;
  storage.removeItem(PROGRESS_KEY);
  storage.removeItem(NOTES_KEY);
  storage.removeItem(FOLLOWS_KEY);
  storage.removeItem(ENGAGEMENT_KEY);
}
