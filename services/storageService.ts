import { KnowledgeItem, MeetingSummary } from '../types';

const API_URL = '/api';

// --- Knowledge Base Operations ---

export const getKnowledgeBase = async (): Promise<KnowledgeItem[]> => {
  const response = await fetch(`${API_URL}/knowledge-base`);
  if (!response.ok) throw new Error('Failed to fetch knowledge base');
  return response.json();
};

export const getKnowledgeItemById = async (id: string): Promise<KnowledgeItem | undefined> => {
  const response = await fetch(`${API_URL}/knowledge-base/${id}`);
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error('Failed to fetch item');
  return response.json();
};

export const saveKnowledgeItem = async (item: KnowledgeItem): Promise<void> => {
  const response = await fetch(`${API_URL}/knowledge-base`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  if (!response.ok) throw new Error('Failed to save item');
};

export const deleteKnowledgeItem = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/knowledge-base/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete item');
};

// --- Meeting Notes Operations ---

export const getMeetingNotes = async (): Promise<MeetingSummary[]> => {
  const response = await fetch(`${API_URL}/meetings`);
  if (!response.ok) throw new Error('Failed to fetch meetings');
  return response.json();
};

export const saveMeetingNote = async (note: MeetingSummary): Promise<void> => {
  const response = await fetch(`${API_URL}/meetings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(note),
  });
  if (!response.ok) throw new Error('Failed to save meeting');
};

export const deleteMeetingNote = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/meetings/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete meeting');
};

// --- Export ---

export const exportData = async (): Promise<string> => {
  const kb = await getKnowledgeBase();
  const meetings = await getMeetingNotes();
  return JSON.stringify({ knowledgeBase: kb, meetings: meetings }, null, 2);
};